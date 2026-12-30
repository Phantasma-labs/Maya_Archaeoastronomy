import { cacheStone } from './stoneCache';
import { memo, useEffect, useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as T from 'three';
import { ModelLoader } from '../../core/components/ModelLoader';
import { lesson01Config, openingConfig } from './config';
import { makeNoise, makeGrass } from './plaza';
import { openingMaterial, skyVertex, skyFragment } from './openingMaterials';
import type { MobileFrame } from './mobileFrame';

const urls = Object.values(openingConfig.textures);

function requireMesh(root: T.Group, name: string) {
  const mesh = root.getObjectByName(name);
  if (!(mesh instanceof T.Mesh) || !(mesh.material instanceof T.MeshStandardMaterial))
    throw new Error('Missing v003 mesh: ' + name);
  return mesh as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
}

// Keep expensive setup independent of slider and camera updates.
const Landscape = memo(function Landscape({ crop }: { crop?: MobileFrame['crop'] }) {
  const root = useRef<T.Group>(null);
  const { scene, gl, invalidate, camera, size, viewport } = useThree();
  const [horizon, fill, grass, stone, contact] = useTexture(urls);
  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    const [floor, base, top, near, far] = [
      'Floor',
      'PyramidBase',
      'PyramidTop',
      'Snake',
      'Snake001'
    ].map((name) => requireMesh(group, name));
    for (const tex of [horizon, fill, grass, stone]) {
      tex.colorSpace = T.SRGBColorSpace;
      if (tex === grass || tex === stone) {
        tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping;
        tex.anisotropy = 8;
      }
      tex.needsUpdate = true;
    }
    const generator = new T.PMREMGenerator(gl);
    const light = generator.fromEquirectangular(fill);
    const previous = scene.environment,
      intensity = scene.environmentIntensity;
    const rotation = scene.environmentRotation.clone();
    scene.environmentRotation.set(...lesson01Config.assets.environment.rotation);
    scene.environment = light.texture;
    scene.environmentIntensity = 0.94;
    const noise = makeNoise();
    contact.colorSpace = T.NoColorSpace;
    contact.flipY = false;
    contact.anisotropy = 8;
    contact.needsUpdate = true;
    const originals = [floor, base, top, near, far].map((mesh) => {
      const source = mesh.material;
      const mat = openingMaterial(source, noise, mesh === floor ? grass : stone, contact);
      mesh.material = mat;
      return () => {
        mesh.material = source;
        mat.dispose();
      };
    });
    // O.1 seating offsets apply only to the cloned GLB nodes.
    const a = near.position.y,
      b = far.position.y,
      order = floor.renderOrder;
    near.position.y -= 0.09;
    far.position.y -= 0.075;
    floor.renderOrder = -998;
    group.updateWorldMatrix(true, true);
    const tufts = makeGrass();
    group.add(tufts);
    invalidate();
    return () => {
      group.remove(tufts);
      tufts.geometry.dispose();
      tufts.material.dispose();
      originals.forEach((revert) => revert());
      near.position.y = a;
      far.position.y = b;
      floor.renderOrder = order;
      scene.environment = previous;
      scene.environmentRotation.copy(rotation);
      scene.environmentIntensity = intensity;
      light.dispose();
      generator.dispose();
      noise.dispose();
    };
  }, [scene, gl, invalidate, horizon, fill, grass, stone, contact]);
  useLayoutEffect(() => {
    if (!(camera instanceof T.PerspectiveCamera)) return;
    const pose = openingConfig.camera;
    camera.position.fromArray(pose.eye);
    camera.lookAt(new T.Vector3().fromArray(pose.target));
    camera.fov = pose.fov;
    // Render only the visible strip on portrait screens. Apply the offset
    // before baking the screen-space stone so lighting and texels stay aligned.
    if (crop) {
      camera.setViewOffset(crop.fullWidth, size.height, crop.offset, 0, size.width, size.height);
    } else {
      camera.aspect = size.width / size.height;
      camera.clearViewOffset();
    }
    const group = root.current;
    if (!group) return;
    const base = requireMesh(group, 'PyramidBase');
    let dispose = cacheStone(gl, camera, base);
    const restore = () => {
      dispose?.();
      dispose = cacheStone(gl, camera, base);
      invalidate();
    };
    gl.domElement.addEventListener('webglcontextrestored', restore);
    invalidate();
    return () => {
      gl.domElement.removeEventListener('webglcontextrestored', restore);
      dispose?.();
    };
  }, [
    crop,
    camera,
    size,
    viewport.dpr,
    gl,
    invalidate,
    scene,
    horizon,
    fill,
    grass,
    stone,
    contact
  ]);
  return (
    <>
      <mesh renderOrder={1000} frustumCulled={false}>
        <sphereGeometry args={[500, 64, 32]} />
        <shaderMaterial
          side={T.BackSide}
          depthWrite={false}
          toneMapped={false}
          uniforms={{ plate: { value: horizon } }}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </mesh>
      <group ref={root} name="Lesson01_Root">
        {lesson01Config.assets.models.map((asset) => (
          <ModelLoader key={asset.id} asset={asset} />
        ))}
      </group>
    </>
  );
});

export function OpeningScene({
  crop,
  progress,
  snapshot,
  setReady
}: {
  crop?: MobileFrame['crop'];
  progress: number;
  snapshot: MutableRefObject<((canvas: HTMLCanvasElement) => void) | null>;
  setReady: (ready: boolean) => void;
}) {
  // Capture the actual current sun position before unmounting. Reading the
  // canvas immediately after rendering avoids preserveDrawingBuffer on every frame.
  const { gl, scene, camera } = useThree();
  useLayoutEffect(() => {
    snapshot.current = (canvas) => {
      canvas.width = gl.domElement.width;
      canvas.height = gl.domElement.height;
      gl.render(scene, camera);
      canvas.getContext('2d')?.drawImage(gl.domElement, 0, 0);
    };
    return () => {
      snapshot.current = null;
    };
  }, [gl, scene, camera, snapshot]);
  // A Play request during Suspense must start at the first visible glint.
  useEffect(() => {
    setReady(true);
    return () => setReady(false);
  }, [setReady]);
  const [a, b] = openingConfig.sun;
  // Move quickly through the first glint, then give the longer descent
  // most of the track. Scrubbing and playback use the same curve.
  const t = progress + 0.38 * (1 - Math.exp(-22 * progress)) * (1 - progress);
  const sun = new T.Vector3()
    .fromArray(a.direction)
    .lerp(new T.Vector3().fromArray(b.direction), t)
    .setLength(120);
  return (
    <>
      <directionalLight
        position={sun}
        color={new T.Color(a.color).lerp(new T.Color(b.color), t)}
        intensity={T.MathUtils.lerp(a.intensity, b.intensity, t)}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-46}
        shadow-camera-right={46}
        shadow-camera-top={46}
        shadow-camera-bottom={-46}
        shadow-camera-near={0.5}
        shadow-camera-far={400}
        shadow-bias={-0.00024}
        shadow-normalBias={0.02}
      />
      <Landscape crop={crop} />
    </>
  );
}
