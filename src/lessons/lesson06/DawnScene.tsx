import { memo, useLayoutEffect, useMemo, useRef, Suspense } from 'react';
import { observer, tourUniforms, travel } from './templeCamera';
import { useGLTF, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as T from 'three';
import { sunDirection } from '../../core/utils/sunrise';
import { dawn, models, textures, tourTextures } from './config';
import { BUILDINGS } from './site';
import { positionToAzimuthDeg } from './sunPath';

// Project the fixed observer's Cycles lighting onto the site, not the GLB UVs.
// The top 40% of the bake was transparent and is omitted from the textures.
const vertexShader = `
varying vec4 clip;
varying vec4 localClip;
varying vec3 ray;
uniform mat4 overview, detail;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 ray=world.xyz-cameraPosition;
 clip=overview*world;
 localClip=detail*world;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fragmentShader = `
varying vec4 clip;
varying vec4 localClip;
varying vec3 ray;
uniform sampler2D closeMap;
uniform sampler2D canopy;
uniform float visit;
uniform vec3 sunlit;
uniform sampler2D morningA, morningB, horizon, forest;
uniform float fade;
uniform vec3 sun;
void main(){
 vec2 p=clip.xy/clip.w*.5+.5;
 vec2 uv=vec2(p.x,p.y/.6);
 #ifdef SKY
 // Same panorama projection, low-altitude color ramp and three glow radii as C.
 vec3 v=normalize(ray);
 vec3 light=normalize(mix(sun,vec3(.919,.208,.335),visit));
 float z=v.y;
 vec3 plate=texture2D(horizon,vec2(.52+.37*atan(v.z,v.x),.345+1.43*z)).rgb;
 vec3 tint=mix(vec3(.041,.083,.115),vec3(.19,.24,.32),clamp((z+.04)/.06,0.,1.));
 tint=mix(tint,vec3(1.45,.59,.265),clamp((z-.02)/.055,0.,1.));
 tint=mix(tint,vec3(.63,.397,.47),clamp((z-.075)/.105,0.,1.));
 tint=mix(tint,vec3(.054,.178,.39),clamp((z-.18)/.18,0.,1.));
 float d=distance(v,light);
 vec3 glow=vec3(1.03,.33,.054)*exp(-d/.205)+vec3(4.,1.75,.38)*exp(-d/.056)+vec3(13.,6.,1.)*exp(-d/.023);
 vec3 sky=plate*tint+glow*vec3(1.37,1.23,1.31)*mix(.025,1.,clamp((z+.041)/.091,0.,1.));
 vec3 color=AgXToneMapping(sky*1.12);
 color=pow(color,vec3(1.08));
 gl_FragColor=linearToOutputTexel(vec4(color,1.));
 float aa=fwidth(d);
 gl_FragColor.rgb=mix(vec3(1.),gl_FragColor.rgb,smoothstep(.021-aa*.5,.021+aa*.5,d));
 // The canopy matte excludes the buildings. Only the sky plane carries it.
 if(p.y<.6 && visit<1.){
  float mask=max(texture2D(forest,vec2(p.x,(p.y-.3)/.3)).a,1.-smoothstep(.38,.42,p.y));
  vec4 foliage=mix(texture2D(morningA,uv),texture2D(morningB,uv),fade);
  if(visit>0.)foliage.rgb=mix(foliage.rgb,texture2D(forest,vec2(p.x,(p.y-.3)/.3)).rgb,smoothstep(0.,.12,visit));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,foliage.rgb,mask*(1.-smoothstep(.05,.55,visit)));
 }
 #else
 // Maps already contain the display transform, including the AgX contrast look.
 gl_FragColor=vec4(mix(texture2D(morningA,uv),texture2D(morningB,uv),fade).rgb,1.);
 if(visit>0. && visit<1.){
  // When a surface turns out from behind the stairs, the original view has
  // no texture for that face. Use the live face normal during the orbit.
  vec3 n=normalize(cross(dFdx(ray),dFdy(ray)));
  float key=max(0.,dot(n,vec3(.919,.208,.335)));
  vec3 fill=vec3(.235,.235,.22)+sunlit*(key*.88+.08*max(n.y,0.));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fill,smoothstep(.25,.84,visit)*.69);
 }
 #endif
 if(visit>.5){
  vec2 closeUV=localClip.xy/max(localClip.w,.01)*.5+.5;
  vec2 edge=min(closeUV,1.-closeUV);
  float mask=smoothstep(-.002,.78*(1.-visit),min(edge.x,edge.y));
  #ifdef SKY
   vec3 layer=texture2D(canopy,closeUV).rgb;
  #else
   vec3 layer=texture2D(closeMap,closeUV).rgb;
  #endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,layer,smoothstep(.5,1.,visit)*mask);
 }
}`;

const Geometry = memo(function Geometry({ stone, sky }: { stone: T.Material; sky: T.Material }) {
  const [site, temple, terraces] = useGLTF(models, '/draco/');
  const scene = useMemo(() => {
    function project(source: T.Group, plaza = false) {
      const clone = source.clone();
      clone.traverse((o) => {
        if (o instanceof T.Camera) o.visible = false;
        if (o instanceof T.Mesh) {
          // Original tree instances overlap the three sight lines. Their replacements
          // are in the forest pass. The west pyramid is behind the fixed observer.
          o.visible = !plaza || o.name.startsWith('Plaza_Floor');
          o.material = stone;
        }
      });
      return clone;
    }
    const group = new T.Group();
    group.add(project(site.scene, true), project(terraces.scene));
    for (const { xz } of BUILDINGS) {
      const model = project(temple.scene);
      model.position.set(xz[0], 4.5, xz[1]);
      group.add(model);
    }
    return group;
  }, [site, temple, terraces, stone]);
  return (
    <>
      <primitive object={scene} dispose={null} />
      <mesh position={[54, 10, 0]} rotation={[0, -Math.PI / 2, 0]} material={sky} renderOrder={1}>
        <planeGeometry args={[260, 90]} />
      </mesh>
    </>
  );
});

function CameraMove({
  temple,
  uniforms
}: {
  temple: number | null;
  uniforms: ReturnType<typeof tourUniforms>;
}) {
  const maps = useTexture(tourTextures);
  const { camera, invalidate, size } = useThree();
  const view = useRef(observer);
  useLayoutEffect(() => {
    if (camera instanceof T.PerspectiveCamera)
      return travel(camera, view, temple, maps, uniforms, invalidate);
  }, [camera, temple, maps, uniforms, invalidate, size.width, size.height]);
  return null;
}

export function DawnScene({
  position,
  onReady,
  temple,
  tourLoaded
}: {
  position: number;
  onReady: () => void;
  temple: number | null;
  tourLoaded: boolean;
}) {
  const maps = useTexture(textures);
  const { camera, invalidate, gl } = useThree();
  const [horizon, forest] = maps;
  const materials = useMemo(() => {
    const uniforms = {
      ...tourUniforms(),
      morningA: { value: null as T.Texture | null },
      morningB: { value: null as T.Texture | null },
      fade: { value: 0 },
      sun: { value: new T.Vector3() },
      horizon: { value: horizon },
      forest: { value: forest }
    };
    const opts = { uniforms, vertexShader, fragmentShader };
    return {
      uniforms,
      stone: new T.ShaderMaterial({ ...opts, toneMapped: false }),
      sky: new T.ShaderMaterial({ ...opts, defines: { SKY: 1 } })
    };
  }, [horizon, forest]);
  useLayoutEffect(() => {
    camera.lookAt(35, 10.4, 0);
    gl.toneMapping = T.AgXToneMapping;
    horizon.colorSpace = T.SRGBColorSpace;
    horizon.needsUpdate = true;
    // Fixed projection stays near 1:1. Avoid a second low-resolution
    // mip sample blurring the carved edges on Chromebook-sized displays.
    for (const map of maps.slice(1)) {
      map.minFilter = T.LinearFilter;
      map.generateMipmaps = false;
      map.needsUpdate = true;
    }
    onReady();
    return () => {
      materials.sky.dispose();
      materials.stone.dispose();
    };
  }, [camera, gl, horizon, materials, onReady, maps]);
  useLayoutEffect(() => {
    const az = positionToAzimuthDeg(position);
    const key = T.MathUtils.clamp((az - 65.36) / 12.32, 0, 4);
    const index = Math.min(3, Math.floor(key));
    const u = materials.uniforms;
    u.sun.value.fromArray(sunDirection(az, dawn.elevation));
    u.morningA.value = maps[index + 2];
    u.morningB.value = maps[index + 3];
    u.fade.value = key - index;
    invalidate();
  }, [position, materials, maps, invalidate]);
  return (
    <>
      <Geometry stone={materials.stone} sky={materials.sky} />
      {tourLoaded && (
        <Suspense fallback={null}>
          <CameraMove temple={temple} uniforms={materials.uniforms} />
        </Suspense>
      )}
    </>
  );
}
