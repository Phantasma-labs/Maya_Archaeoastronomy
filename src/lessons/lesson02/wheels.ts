import * as T from 'three';
import { dialState, layouts, slotName, type Calendar } from './dial';
import { tzolkinOpening } from './config';

const tau = 2 * Math.PI;
type Label = T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
type Slot = { stone: T.Mesh; label: Label; recess: Label };

// Orthographic B.3 study. Display-referred shader values match the approved preview.
export function createWheels(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  calendar: Calendar,
  onReady: () => void,
  onError: () => void
) {
  let disposed = false;
  const r = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-960, 960, 540, -540, 1, 4000);
  camera.position.set(0, -800, 1700);
  camera.lookAt(0, 0, 0);
  const tex = new T.TextureLoader().load(
    tzolkinOpening.limestone,
    () => {
      if (!disposed) {
        r.render(scene, camera);
        onReady();
      }
    },
    undefined,
    () => {
      if (!disposed) onError();
    }
  );
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const layout = layouts[calendar];
  const isYear = calendar !== 'tzolkin';
  const mats = Array.from(
    { length: 6 },
    (_, role) =>
      new T.ShaderMaterial({
        uniforms: { tx: { value: tex }, role: { value: role }, year: { value: isYear } },
        vertexShader: `varying vec3 world;varying float bigWheel;varying vec3 p,N;void main(){vec4 local=vec4(position,1.);
#ifdef USE_INSTANCING
local=instanceMatrix*local;
#endif
world=(modelMatrix*local).xyz;bigWheel=step(100.,modelMatrix[3].x);p=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*local;}`,
        fragmentShader: `varying vec3 world;varying float bigWheel;uniform sampler2D tx;uniform int role;uniform bool year;varying vec3 p,N;
// Local grain turns with the stone. The light and contact between wheels stay fixed.
void main(){vec2 uv=(p.xy+p.z*vec2(.53,.63))*.0023;
float t=texture2D(tx,uv).g; float v=texture2D(tx,uv*3.32).r;
float broad=texture2D(tx,uv*.47+.43).r;
float fleck=texture2D(tx,uv*6.8).g;
float noise=(t-.62)*.93+(v-.68)*.52+(broad-.75)*.61;
float r=length(p.xy);
float count=year?(bigWheel>.5?19.:20.):(bigWheel>.5?20.:13.);
float pitch=6.283185/count;
float ri=year?(bigWheel>.5?157.:146.):(bigWheel>.5?171.:106.);
float ro=year?(bigWheel>.5?271.:253.):(bigWheel>.5?329.:203.);
float seam=(.5-abs(fract(atan(p.x,p.y)/pitch+.5)-.5))*r*pitch;
float dist=min(seam,min(r-ri,ro-r));
float erosion=(1.-smoothstep(.0,10.,dist))*smoothstep(.1,.42,1.-fleck+noise*.45);
if(role==1)noise-=erosion*.38;
vec3 n=normalize(N+vec3(dFdx(noise),dFdy(noise),0.)*2.2);
float light=max(0.,dot(n,normalize(vec3(-.87,.82,.29))));
float edge=pow(1.-abs(n.z),2.);
vec3 base=vec3(.204,.269,.274);
if(role==0)base*=.69;
if(role==3)base=vec3(.062,.082,.119);
float shade=.41+light*.95+.00046*world.y-.00017*world.x;
vec3 col=base*(shade+noise*1.46)+edge*vec3(.055,.077,.091);
if(role==2||role==4){vec3 brass=vec3(.84,.635,.30);
float s=sin(p.x*.021+p.y*.012);
col=brass*(.38+.84*light+noise*.4+s*.11)+vec3(.95,.86,.68)*(.27*pow(light,6.)+.10*max(0.,s));
if(role==4)col=mix(col,vec3(1.,.81,.39),.25);}
float radius=length(p.xy);
if(role==1||role==4){

float t=clamp(min(radius-ri,ro-radius)/14.,0.,1.);
col*=.68+.32*t;
col*=.68+.32*smoothstep(.0,7.,seam);
if(role==4)col=mix(col,vec3(.99,.79,.39),.35);
else col+=vec3(.059,.044,.026)*smoothstep(.69,.85,broad);
col+=vec3(.18,.15,.09)*pow(light,9.);}
if(role==3)col*=.72+.28*smoothstep(0.,24.,abs(radius-ri));
if(role==2)col+=vec3(.46,.34,.18)*pow(abs(sin(p.x*.019+p.y*.011)),4.)*.34;
vec2 q=(world.xy-vec2(year?274.:168.,39.))/vec2(53.,101.);
col*=1.-.67*exp(-dot(q,q));
if(role==0)col*=.64+.36*smoothstep(0.,13.,r-ro-4.);
if(role==5)col*=.32;
gl_FragColor=vec4(col,1.);}`
      })
  );
  const wheels: { g: T.Group; P: number; sign: number; slots: Slot[] }[] = [];
  function build({ n, x: cx, dir: sign, radius: R, inner, labels }: (typeof layout)[number]) {
    const slots: Slot[] = [];
    const P = tau / n,
      outer = R - 31,
      g = new T.Group();
    g.position.set(cx - 960, 39, 0);
    scene.add(g);
    function mesh(geo: T.BufferGeometry, m: number, z: number) {
      const obj = new T.Mesh(geo, mats[m]);
      obj.position.z = z;
      g.add(obj);
      return obj;
    }
    function cut(path: T.Shape, m: number, z: number, h: number, b: number) {
      const o = mesh(
        new T.ExtrudeGeometry(path, {
          depth: h,
          bevelThickness: b,
          bevelSize: b,
          bevelSegments: 3,
          curveSegments: 12
        }),
        m,
        z
      );
      return o;
    }
    function ring(rad: number, z: number, w: number, m = 2) {
      mesh(new T.TorusGeometry(rad, w, 10, 200), m, z);
    }
    const path = new T.Shape();
    for (let i = 0; i < n; i++)
      for (const [d, dr] of [
        [-0.5, -20],
        [-0.304, -20],
        [-0.2, 10],
        [-0.158, 15],
        [-0.087, 16 + 1.8 * Math.sin(i * 43)],
        [0.11, 16 + Math.cos(i * 19)],
        [0.17, 14],
        [0.2, 10],
        [0.304, -20]
      ]) {
        const a = (i + d + (sign < 0 ? 0.5 : 0)) * P;
        path[i === 0 && d === -0.5 ? 'moveTo' : 'lineTo'](
          (R + dr) * Math.cos(a),
          (R + dr) * Math.sin(a)
        );
      }
    path.closePath();
    cut(path, 0, -41, 35, 4);
    mesh(new T.CircleGeometry(outer + 4, 180), 3, -1);
    ring(outer + 6, 0, 2.6);
    ring(inner - 6, 1, 3);
    ring(inner - 13, 1, 1);
    ring(inner - 26, 1, 1);
    ring(inner - 30, 1, 0.6);
    // Batch the minute marks instead of issuing 165 separate draw calls.
    const marks = new T.InstancedMesh(new T.BoxGeometry(), mats[2], n * 5);
    for (let i = 0; i < n * 5; i++) {
      const angle = (i * P) / 5;
      const matrix = new T.Matrix4().makeRotationZ(angle);
      matrix.scale(new T.Vector3(i % 5 ? 1 : 2, i % 5 ? 5 : 10, 1));
      matrix.setPosition(-(inner - 19) * Math.sin(angle), (inner - 19) * Math.cos(angle), 1);
      marks.setMatrixAt(i, matrix);
    }
    g.add(marks);
    for (let i = 0; i < n; i++) {
      const a = tau / 4 - sign * i * P,
        da = P / 2 - 0.004,
        sh = new T.Shape();
      sh.absarc(0, 0, outer, a - da + 0.011, a + da - 0.011, false);
      sh.absarc(0, 0, inner, a + da - 0.021, a - da + 0.021, true);
      sh.closePath();
      const stone = cut(sh, 1, 1, 5, 2.45);
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 260;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      const numeric = sign === 1 && calendar !== 'round';
      if (isYear && numeric) {
        ctx.translate(200, 130);
        ctx.scale(1, 0.81);
        ctx.translate(-200, -130);
      }
      ctx.shadowColor = 'rgba(0,0,0,.94)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = -6;
      ctx.fillStyle = 'white';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = '700 100px "Plus Jakarta Sans"';
      if (!numeric)
        ctx.fillText(
          slotName(calendar === 'round' && sign < 0 ? 'haab' : calendar, i),
          200,
          130,
          sign === 1 ? 245 : isYear ? 280 : 303
        );
      else if (isYear && i === 0) {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.ellipse(200, 130, 123, 70, 0, 0, tau);
        ctx.moveTo(83, 119);
        ctx.quadraticCurveTo(170, 118, 251, 191);
        ctx.moveTo(124, 80);
        ctx.quadraticCurveTo(202, 87, 296, 165);
        ctx.moveTo(193, 60);
        ctx.quadraticCurveTo(269, 71, 318, 140);
        ctx.stroke();
      } else {
        const value = isYear ? i : i + 1,
          bars = Math.floor(value / 5),
          dots = value % 5,
          y = 130 - (bars + (dots ? 1 : 0) - 1) * 38;
        for (let j = 0; j < dots; j++) {
          ctx.beginPath();
          ctx.arc(200 + 63 * (j - (dots - 1) / 2), y, 25, 0, tau);
          ctx.fill();
        }
        for (let j = 0; j < bars; j++) {
          ctx.beginPath();
          ctx.roundRect(72, y + 76 * (j + (dots ? 1 : 0)) - 22, 256, 44, 10);
          ctx.fill();
        }
      }
      const map = new T.CanvasTexture(c),
        label = new T.Mesh(
          new T.PlaneGeometry(isYear && numeric ? 69 : 94, isYear && numeric ? 45 : 61),
          new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
        );
      const rr = labels;
      label.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 9);
      const recess = label.clone();
      recess.material = label.material.clone();
      recess.material.color.set(0x060808);
      recess.position.y += 1.8;
      recess.position.z -= 0.5;
      recess.renderOrder = 1;
      label.renderOrder = 2;
      g.add(recess, label);
      slots.push({ stone, label, recess });
    }

    wheels.push({ g, P, sign, slots });
  }
  layout.forEach(build);
  function resize() {
    // Supersample the small lettering on 1x screens, capped at the B.3 buffer size.
    const width = Math.min(
      2560,
      Math.max(
        960,
        Math.ceil(
          canvas.getBoundingClientRect().width * Math.min(2, Math.max(1.5, window.devicePixelRatio))
        )
      )
    );
    if (width === canvas.width) return;
    r.setSize(width, Math.round((width * 9) / 16), false);
    r.render(scene, camera);
  }
  resize();
  function draw(position: number, travel?: { day: number; month: number }) {
    // On long jumps show representative turns, avoiding thousands of aliased spins.
    const state = travel ? { ...travel, wayeb: false } : dialState(calendar, position);
    // 4 Wayeb’ → 0 Pop passes several teeth. Only highlight a real date.
    const selected = dialState(calendar, Math.round(position));
    for (const { g, P, sign, slots } of wheels) {
      const pos = sign === 1 ? state.day : state.month;
      const index = sign === 1 ? selected.day : selected.month;
      g.rotation.z = sign * pos * P;
      slots.forEach(({ stone, label, recess }, i) => {
        const active = !travel && (index - i) % slots.length === 0;
        const dim = state.wayeb && sign === 1 && i >= 5;
        stone.material = mats[active ? 4 : dim ? 5 : 1];
        label.material.color.set(active ? 0x1d1b17 : dim ? 0x586566 : 0xfff3d6);
        recess.rotation.z = label.rotation.z = -g.rotation.z;
        recess.position.x = label.position.x + 1.7 * Math.sin(g.rotation.z);
        recess.position.y = label.position.y + 1.7 * Math.cos(g.rotation.z);
      });
    }
    r.render(scene, camera);
  }

  return {
    draw,
    resize,
    dispose() {
      disposed = true;
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
      });
      for (const wheel of wheels)
        for (const { label, recess } of wheel.slots) {
          label.material.map?.dispose();
          label.material.dispose();
          recess.material.dispose();
        }
      mats.forEach((m) => m.dispose());
      tex.dispose();
      r.dispose();
    }
  };
}
