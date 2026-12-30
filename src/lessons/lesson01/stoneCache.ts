import * as T from 'three';
import { wallMask } from './openingMaterials';

type Stone = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
const lighting = '#include <lights_physical_fragment>';

// The camera is fixed. Bake the visible stone in screen space at the actual
// drawing-buffer resolution, so UV overlap, derivatives and mip choice match.
// Two RGBA16F targets + depth cost ~20 bytes/pixel. Retain the procedural
// path on large displays or devices without renderable half floats.
export function cacheStone(gl: T.WebGLRenderer, camera: T.Camera, base: Stone) {
  const { x, y } = gl.getDrawingBufferSize(new T.Vector2());
  if (!x || !y || x * y > 1_100_000 || !gl.extensions.has('EXT_color_buffer_float')) return;
  const target = new T.WebGLRenderTarget(x, y, {
    count: 2,
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(x, y),
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter
  });
  const source = base.material;
  const writer = source.clone();
  writer.customProgramCacheKey = () => 'o1-stone-write';
  writer.onBeforeCompile = (shader, renderer) => {
    source.onBeforeCompile(shader, renderer);
    shader.fragmentShader =
      'layout(location=1) out highp vec4 stoneNormal;\n' +
      shader.fragmentShader.split(lighting)[0] +
      `
        gl_FragColor = vec4(diffuseColor.rgb, ${wallMask});
        stoneNormal = vec4(normal, roughnessFactor);
      }`;
  };
  const proxy = new T.Mesh(base.geometry, writer);
  proxy.matrixAutoUpdate = false;
  proxy.matrix.copy(base.matrixWorld);
  const previous = gl.getRenderTarget();
  try {
    gl.setRenderTarget(target);
    gl.render(new T.Scene().add(proxy), camera);
  } finally {
    gl.setRenderTarget(previous);
    writer.dispose();
  }
  const reader = source.clone();
  reader.customProgramCacheKey = () => 'o1-stone-read';
  reader.onBeforeCompile = (shader, renderer) => {
    source.onBeforeCompile(shader, renderer);
    Object.assign(shader.uniforms, {
      stoneColor: { value: target.textures[0] },
      stoneNormal: { value: target.textures[1] },
      stoneDepth: { value: target.depthTexture }
    });
    // The default framebuffer has MSAA. At silhouettes the center sample
    // can belong to another face. Shade those fragments with the original
    // material instead of stretching the cached texel across the edge.
    shader.fragmentShader =
      'uniform highp sampler2D stoneColor, stoneNormal, stoneDepth;\n' +
      shader.fragmentShader
        .replace(wallMask, 'stoneWall')
        .replace('#include <normal_fragment_begin>', '')
        .replace('#include <metalnessmap_fragment>', '')
        .replace(
          '#include <map_fragment>',
          `
        #include <normal_fragment_begin>
        #include <metalnessmap_fragment>
        float stoneWall, stoneRoughness;
        ivec2 coord = ivec2(gl_FragCoord.xy);
        float depth = texelFetch(stoneDepth,coord,0).x;
        // Extend the fallback to immediate neighbors of depth mismatches.
        float miss = float(depth >= 1. || abs(depth-gl_FragCoord.z) >= .00000025);
        if(miss + fwidth(miss) < .5){
          vec4 colorMask = texelFetch(stoneColor,coord,0);
          vec4 surface = texelFetch(stoneNormal,coord,0);
          diffuseColor.rgb = colorMask.rgb;
          stoneWall = colorMask.a;
          normal = normalize(surface.xyz);
          stoneRoughness = surface.w;
        } else {
          #include <map_fragment>`
        )
        .replace(
          lighting,
          `
          stoneRoughness = roughnessFactor;
          stoneWall = ${wallMask};
        }
        float roughnessFactor = stoneRoughness;
        ${lighting}`
        );
  };
  base.material = reader;
  return () => {
    if (base.material === reader) base.material = source;
    reader.dispose();
    target.dispose();
  };
}
