import { useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as T from 'three';
import { flight, type MotionFrame } from './architectureMotion';
import { openingConfig } from './config';
import { views, featureAt, type Exploration, type Picker } from './architecture';
import {
  stoneVertex,
  stoneFragment,
  screenVertex,
  cavityFragment,
  inkFragment
} from './architectureShaders';

const urls = Object.values(openingConfig.textures);
const displayFragment =
  'varying vec2 v; uniform sampler2D image; void main(){gl_FragColor=texture2D(image,v);}';

function build(root: T.Group, limestone: T.Texture) {
  const scene = new T.Scene();
  // The presentation shader samples the original image values. Never change
  // the color space of the opening's cached sRGB texture.
  const lime = limestone.clone();
  lime.colorSpace = T.NoColorSpace;
  lime.wrapS = lime.wrapT = T.MirroredRepeatWrapping;
  lime.anisotropy = 8;
  lime.needsUpdate = true;
  const weights = { value: new T.Vector4() },
    count = { value: 0 },
    stairs = { value: new T.Vector4() },
    part = { value: -1 };
  const cleanup: (() => void)[] = [];
  const bodies = ['PyramidBase', 'PyramidTop', 'Snake', 'Snake001'].map((name, i) => {
    const source = root.getObjectByName(name);
    if (!(source instanceof T.Mesh) || !(source.material instanceof T.MeshStandardMaterial))
      throw new Error('Missing layout mesh ' + name);
    const material = new T.ShaderMaterial({
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      side: T.DoubleSide,
      uniforms: {
        lime: { value: lime },
        baseMap: { value: source.material.map ?? lime },
        weights,
        kind: { value: Math.min(i, 2) },
        part,
        stairs,
        count
      },
      vertexShader: stoneVertex,
      fragmentShader: stoneFragment
    });
    const mesh = new T.Mesh(source.geometry, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(source.matrixWorld);
    if (i >= 2) mesh.matrix.elements[13] -= i === 2 ? 0.09 : 0.075;
    const edges = new T.EdgesGeometry(mesh.geometry, i >= 2 ? 62 : 35);
    const ink = new T.LineBasicMaterial({
      color: 0xeac677,
      transparent: true,
      opacity: i >= 2 ? 0.14 : 0.58,
      depthWrite: false
    });
    const line = new T.LineSegments(edges, ink);
    line.matrixAutoUpdate = false;
    line.matrix.copy(mesh.matrix);
    scene.add(mesh, line);
    cleanup.push(() => {
      material.dispose();
      edges.dispose();
      ink.dispose();
    });
    return mesh;
  });
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter
  });
  const finish = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  // One byte per sample per visited view. Keep the exact same sample
  // pattern as the approved render even when selecting multiple stairways.
  const masks = new Map<number, T.WebGLRenderTarget>();
  const shade: { value: T.Texture | null } = { value: null };
  const cavity = new T.ShaderMaterial({
    uniforms: { depth: { value: target.depthTexture } },
    vertexShader: screenVertex,
    fragmentShader: cavityFragment,
    depthTest: false,
    depthWrite: false
  });
  function clearMasks() {
    masks.forEach((mask) => mask.dispose());
    masks.clear();
    shade.value = null;
  }
  const inkScene = new T.Scene();
  const pixel = { value: new T.Vector2() };
  const shared = {
    shade,
    pixel,
    beauty: { value: target.texture },
    depth: { value: target.depthTexture }
  };
  const depthFit = { value: new T.Vector4() };
  const movingInk = new T.ShaderMaterial({
    defines: { TRAVELLING: 1 },
    uniforms: { ...shared, depthFit },
    vertexShader: screenVertex,
    fragmentShader: inkFragment,
    depthTest: false,
    depthWrite: false
  });
  const ink = new T.ShaderMaterial({
    uniforms: shared,
    vertexShader: screenVertex,
    fragmentShader: inkFragment,
    depthTest: false,
    depthWrite: false
  });
  const plane = new T.PlaneGeometry(2, 2);
  const screen = new T.Mesh(plane, ink);
  screen.frustumCulled = false;
  inkScene.add(screen);
  const ray = new T.Raycaster();
  function pick(stop: number, x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x, y), views[stop].camera);
    const hit = ray.intersectObjects(bodies, false)[0];
    if (hit) return featureAt(stop, hit.object.name, hit.point);
  }
  // Only the initial pullback needs the entire frame. For the other views
  // confine the expensive passes to the same 1300 x 860 region as B.
  const area = { value: new T.Vector4() };
  function draw(gl: T.WebGLRenderer, stop: number, state: Exploration, frame?: MotionFrame) {
    if (frame) {
      weights.value.copy(frame.weights);
      depthFit.value.copy(frame.depthFit);
    } else weights.value.set(0, 0, 0, 0).setComponent(stop, 1);
    count.value = state.count;
    part.value = state.part;
    stairs.value.fromArray(state.stairs.map(Number));
    const camera = frame?.camera ?? views[stop].camera;
    const size = gl.getDrawingBufferSize(new T.Vector2());
    const full = frame?.intro;
    const w = full ? 1920 : 1300,
      h = full ? 1080 : 860;
    if (full) area.value.set(1, 1, 0, 0);
    else area.value.set(w / 1920, h / 1080, 300 / 960, 28 / 540);
    pixel.value.set(0.5 / w, 0.5 / h);
    const scale = Math.min(frame ? 1.5 : 2, (size.x / 1920) * (frame ? (full ? 1.5 : 1.85) : 2));
    const width = Math.max(1, Math.round(w * scale)),
      height = Math.max(1, Math.round(h * scale));
    const cached = masks.values().next().value;
    if (!frame && cached && (cached.width !== width || cached.height !== height)) clearMasks();
    target.setSize(width, height);
    finish.setSize(width, height);
    const previous = gl.getRenderTarget();
    try {
      gl.setRenderTarget(target);
      gl.render(scene, camera);
      if (frame) {
        screen.material = movingInk;
      } else {
        let mask = masks.get(stop);
        if (!mask) {
          mask = new T.WebGLRenderTarget(width, height, {
            depthBuffer: false,
            format: T.RedFormat,
            minFilter: T.NearestFilter,
            magFilter: T.NearestFilter
          });
          masks.set(stop, mask);
          gl.setRenderTarget(mask);
          screen.material = cavity;
          gl.render(inkScene, camera);
        }
        shade.value = mask.texture;
        screen.material = ink;
      }
      gl.setRenderTarget(finish);
      gl.render(inkScene, camera);
    } finally {
      gl.setRenderTarget(previous);
    }
  }
  return {
    draw,
    clearMasks,
    pick,
    area,
    image: finish.texture,
    dispose() {
      cleanup.forEach((f) => f());
      lime.dispose();
      target.dispose();
      finish.dispose();
      plane.dispose();
      clearMasks();
      movingInk.dispose();
      cavity.dispose();
      ink.dispose();
    }
  };
}

// Subscribe only for the lifetime of a flight. Demand mode stops after
// the final frame, including when a user leaves with Escape mid-flight.
interface Move {
  from: number;
  root: MutableRefObject<HTMLDivElement | null>;
  finish: () => void;
}

function CameraMove({
  move,
  stop,
  model,
  state
}: {
  move: Move;
  stop: number;
  model: MutableRefObject<ReturnType<typeof build> | null>;
  state: Exploration;
}) {
  const active = useRef<ReturnType<typeof flight> | null>(null);
  const start = useRef<number | null>(null);
  useLayoutEffect(() => {
    active.current = flight(move.from, stop);
    start.current = null;
  }, [move.from, stop]);
  useFrame(({ gl, invalidate }) => {
    const path = active.current,
      renderer = model.current,
      root = move.root.current;
    if (!path || !renderer || !root) return;
    const now = performance.now();
    const t = start.current === null ? 0 : (now - start.current) / 1000;
    if (t >= path.duration) {
      active.current = null;
      move.finish();
      return;
    }
    const frame = path.sample(t);
    // Hold the aligned drawing during the dissolve; the geometry is static.
    if (!frame.intro || t === 0 || frame.pull > 0) renderer.draw(gl, stop, state, frame);
    if (start.current === null) start.current = performance.now();
    const style = root.style;
    if (frame.intro) style.setProperty('--pull', String(frame.pull));
    style.setProperty('--in', String(frame.enter));
    style.setProperty('--out', String(frame.exit));
    style.setProperty('--tabs', String(frame.tabs));
    style.setProperty('--plate', String(frame.plate));
    style.setProperty('--drawing', String(frame.drawing));
    const polygon = root.querySelector('.arch-shadow polygon');
    if (polygon) {
      polygon.setAttribute('points', frame.shadow);
      polygon.setAttribute('opacity', String(frame.pull));
    }
    invalidate();
  });
  return null;
}
interface Props {
  move: Move | null;
  url: string;
  stop: number;
  state: Exploration;
  picker: MutableRefObject<Picker | null>;
}
export default function ArchitectureScene({ url, stop, state, picker, move }: Props) {
  const { scene } = useGLTF(url);
  const [, , , limestone] = useTexture(urls);
  const { gl, size, viewport, invalidate } = useThree();
  const model = useRef<ReturnType<typeof build> | null>(null);
  const display = useRef<T.ShaderMaterial>(null);
  useLayoutEffect(() => {
    const resource = build(scene, limestone);
    model.current = resource;
    picker.current = resource.pick;
    if (display.current) {
      display.current.uniforms.image = { value: resource.image };
      display.current.uniforms.area = resource.area;
    }
    return () => {
      model.current = null;
      picker.current = null;
      resource.dispose();
    };
  }, [scene, limestone, picker]);
  const moving = move !== null;
  // All passes are demand driven. A language change only updates the DOM.
  useLayoutEffect(() => {
    const paint = () => {
      if (!moving) model.current?.draw(gl, stop, state);
      invalidate();
    };
    paint();
    const restore = () => {
      model.current?.clearMasks();
      paint();
    };
    gl.domElement.addEventListener('webglcontextrestored', restore);
    return () => gl.domElement.removeEventListener('webglcontextrestored', restore);
  }, [scene, limestone, gl, stop, state, size, viewport.dpr, invalidate, moving]);
  return (
    <>
      {' '}
      {move && <CameraMove key={stop} move={move} state={state} model={model} stop={stop} />}
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={display}
          vertexShader={`uniform vec4 area;varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*area.xy+area.zw,0.,1.);}`}
          fragmentShader={displayFragment}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
    </>
  );
}
