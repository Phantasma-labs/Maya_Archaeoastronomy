import * as T from 'three';

export const wallMask = 'wall * (1. - capMask) * (1. - trMask)';

// O.1 opening. All coordinates are in v003 scene units. Keep
// standard PBR lighting, shadow reception, tone mapping and output conversion.
export const skyVertex = `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`;
export const skyFragment = `varying vec3 ray;uniform sampler2D plate;
void main(){
vec3 r=normalize(ray);
vec2 st=vec2(.5+(.565-atan(r.x,r.z))/2.42,.237+asin(r.y)/.997);
vec3 col=texture2D(plate,st).rgb;
float y=dot(col,vec3(.2126,.7152,.0722));
col=mix(vec3(y),col,.76)*vec3(.87,.86,.88);
float air=1.-smoothstep(.27,.59,st.y);
col=mix(col,vec3(.63,.54,.42),air*.079);
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`;

const plaza = `
diffuseColor.rgb*=vec3(.44,.7,.67);
float r=min(length(wp.xz),length(wp.xz-cameraPosition.xz)*1.16);
float t=smoothstep(40.,82.,r);
diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.85,1.06,.7),vec3(.255,.158,.075),.15+.75*t);
vec2 p=wp.xz;
float occ=texture2D(uContact,p/102.4+.5).r;
vec3 g0=texture2D(uNoise,p*.00064).rgb-.5;
vec3 g1=texture2D(uNoise,p*.0043).rgb-.5;
vec3 g2=texture2D(uNoise,p*.021).rgb-.5;
vec3 g3=texture2D(uNoise,p*.145).rgb-.5;
vec3 g4=texture2D(uNoise,p*.51).rgb-.5;
float grass=smoothstep(-.31,.44,g0.x+.46*g1.x+.28*g2.x+.22*g3.y-.14);
float speck=clamp(.95+g0.y*.18+g1.r*.26+g2.g*.43+g3.x*.54+g4.x*.56,.32,1.7);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.214,.135),.3+.2*g0.r);
diffuseColor.rgb*=mix(vec3(1.05,.99,.86),vec3(.42,.81,.4),grass)*speck;
diffuseColor.rgb*=1.-.88*occ;

diffuseColor.a=1.-smoothstep(42.,83.,r);
vec2 uv1=p*.248+g0.xy*.073;
vec3 gr=texture2D(detailMap,uv1).rgb;
vec3 gr2=texture2D(detailMap,mat2(.88,.48,-.48,.88)*p*.119).rgb;
vec3 turf=mix(gr,gr2,.33+.24*g0.z);
turf*=mix(vec3(.98,.99,.88),vec3(.46,.78,.55),smoothstep(-.26,.38,g0.z+.36*g1.y));
diffuseColor.rgb=mix(diffuseColor.rgb,turf*(1.-.89*occ),.59*(1.-.6*t));
float fringe=smoothstep(.002,.22,occ+.006*g1.r+.008*g2.y);
float tufts=smoothstep(-.24,.36,g1.y+.67*g2.x+.58*g3.g+.32*g4.x);
vec3 edgeSoil=mix(vec3(.185,.119,.062),vec3(.068,.106,.029),tufts)*(.86+g2.r*.52+g3.b*.72+g4.g*.63);
diffuseColor.rgb=mix(diffuseColor.rgb,edgeSoil*(1.-.92*occ),fringe*.82);
diffuseColor.rgb*=1.-.39*smoothstep(.06,.5,occ);
float relief=dot(turf,vec3(.26,.59,.15));
`;

function limestone(base: boolean, head: boolean) {
  return `
// Rotate from world space into the staircase axes.
vec2 loc=mat2(.957826,-.287348,.287348,.957826)*wp.xz;
float wall=${base ? '1.' : '0.'}*(1.-smoothstep(.115,.22,abs(loc.x+6.45)))*(1.-smoothstep(-10.,-8.,loc.y));
vec2 uv=vec2(loc.y+loc.x*.52,wp.y+loc.x*.29);
vec3 s0=texture2D(uNoise,uv*.006).rgb-.5;
vec3 s1=texture2D(uNoise,uv*.039).rgb-.5;
vec3 s2=texture2D(uNoise,uv*.15).rgb-.5;
vec3 s3=texture2D(uNoise,uv*.52).rgb-.5;
vec2 p=vec2(loc.y,wp.y)+s0.xy*.055+s1.xy*.028+s2.xy*.009;
float row=floor(p.y/.34);
float rw=fract(sin(row*12.22)*988.42);
float width=.59+.29*rw;
vec2 grid=vec2((p.x+rw*1.9)/width,p.y/.34);
vec2 e=(.5-abs(fract(grid)-.5))*vec2(width,.34);
float seamdist=min(e.x,e.y);
float w=max(fwidth(loc.y),fwidth(wp.y));
float inside=smoothstep(.002-w*.5,.012+w*.55,seamdist);
float joints=wall*(1.-smoothstep(.012,.042,w));
float tile=fract(sin(dot(floor(grid),vec2(27.64,91.3)))*3141.59);
float grain=s0.x*.23+s1.y*.26+s2.x*.41+s3.g*.44;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.319,.27),wall*.51);
diffuseColor.rgb*=1.+grain*${head ? '.24' : '(.18+.48*wall)'}+joints*((tile-.5)*.12-(1.-inside)*.132);
diffuseColor.rgb*=mix(.66,1.,smoothstep(1.04,1.58,wp.y));
float bevel=joints*(1.-smoothstep(.006,.025+w,seamdist));

vec3 axis=pow(abs(normalize(wn)),vec3(5.));
axis/=max(dot(axis,vec3(1.)),.001);
vec3 rp=wp*.48;
vec3 lime=texture2D(detailMap,rp.zy).rgb*axis.x+texture2D(detailMap,rp.xz).rgb*axis.y+texture2D(detailMap,rp.xy).rgb*axis.z;
float relief=dot(lime,vec3(.26,.59,.15));
vec3 orig=diffuseColor.rgb;
// One linear limestone palette in world space across all v003 stone meshes.
const vec3 limestoneTint=vec3(.465,.492,.555);
vec3 stone=max(vec3(.038),lime*1.6-.26)*limestoneTint;
${
  head
    ? `
// Keep carved relief and staining from the GLB without its orange color cast.
float patina=dot(orig,vec3(.26,.59,.15));
diffuseColor.rgb=stone*clamp(.62+patina*1.18,.55,1.22);
`
    : `
diffuseColor.rgb=mix(orig,stone*(1.-joints*(.074+.152*smoothstep(-.23,.3,s0.z+.48*s1.y))*(1.-inside)),.17+.58*wall);
`
}
diffuseColor.rgb*=clamp(.70+relief*.56,.58,1.21)*mix(.58,1.,smoothstep(.91,1.4,wp.y));

`;
}

// The northern flight is a ramp. Filter the lip in screen space. The
// projection correction is calibrated to the authored close-view eye.
const stairs = `float stMask=(1.-smoothstep(4.395,4.47,abs(loc.x+.52-.003*(loc.y+33.))))*smoothstep(-33.1,-32.95,loc.y)*(1.-smoothstep(-8.,-7.9,loc.y))*(1.-smoothstep(.14,.32,abs(wp.y-.256-.971*(loc.y+32.97-.004*loc.x))));
vec2 stuv=vec2(loc.x-.003*(loc.y+33.),wp.y);
vec3 sn=texture2D(uNoise,stuv*.027).rgb-.5;
vec3 rock=texture2D(detailMap,stuv*.66).rgb;
float stCoord=(wp.y-.256+ .023*sn.x+.008*s2.g+.029*(rock.g-.45))/.271;
float band=fract(stCoord),sid=floor(stCoord);
float aa=clamp(fwidth(stCoord)*.55,.009,.11);
vec2 seed=fract(sin(vec2(sid+13.,sid+4.)*vec2(31.1,11.2))*1389.52);
float su=stuv.x+(.79-band)*.279*(loc.x+13.41)/max(.1,loc.y+36.17);float col=(su+.022*sn.y+.009*s2.x)/(.68+.44*seed.y)+seed.x;
float block=fract(sin(sid*52.3+floor(col)*85.9)*857.31);
float gap=abs(fract(col+.5)-.5);
float lip=smoothstep(.68-aa,.84+aa,band)*(1.-smoothstep(.96-aa,1.,band));
float joint=1.-smoothstep(.003,.026+aa*.24,gap);
float shade=.38+.62*smoothstep(0.,.42,band);
shade*=1.-.34*exp(-abs(band-.735)*20.);
shade*=1.-.18*joint*(1.-lip*.85);
shade*=.86+block*.19+seed.x*.08;
// Match the terrace stone in linear space. Upward treads see more cool sky
// than the terrace faces, so temper their sky-facing highlight separately.
vec3 stAlbedo=max(vec3(.038),mix(rock,lime,.32)*1.6-.26)*limestoneTint*shade*(1.+sn.y*.25+s2.r*.32+s3.b*.23);
stAlbedo*=mix(vec3(1.),vec3(.77,.67,.61),lip);
diffuseColor.rgb=mix(diffuseColor.rgb,stAlbedo*mix(.60,1.,smoothstep(.86,1.56,wp.y)),stMask);

// Continue the capstone joints around the beveled return.
float bx=abs(loc.x+.52-.003*(loc.y+33.));
float by=wp.y-.971*(loc.y+32.97-.004*loc.x);
float capPlane=mix(.75-.056*(bx-4.5),.766,step(0.,loc.x));
float depthB=(capPlane-by)*.717;
float capRange=smoothstep(4.46,4.53,bx)*(1.-smoothstep(5.98,6.06,bx))*smoothstep(-33.6,-33.1,loc.y)*(1.-smoothstep(-10.,-9.,loc.y));
float capMask=smoothstep(.63,1.72,wp.y)*capRange*(1.-smoothstep(.206,.232,depthB))*smoothstep(-.12,-.035,depthB);
float uphill=(loc.y+33.)*.717+(wp.y-.7)*.697;
vec2 buv=vec2(bx-4.5+depthB*sign(bx-5.23),uphill);
vec3 b0=texture2D(uNoise,buv*.009).rgb-.5;
vec3 b1=texture2D(uNoise,buv*.044).rgb-.5;
vec3 b2=texture2D(uNoise,buv*.19).rgb-.5;
vec3 b3=texture2D(uNoise,buv*.61).rgb-.5;
vec3 slab=texture2D(detailMap,buv*.68).rgb;
vec2 cut=buv+.029*b0.xy+.02*b1.xy+.012*b2.xy+.012*(slab.rg-.5);
float bRow=(cut.y+.074*sin(3.8*uphill)+.11)/.77;
float bRand=fract(sin(12.12*floor(bRow)+3.3)*921.12);
float splitB=cut.x-.37-.74*bRand;
float bDist=min(min(.77*(.5-abs(fract(bRow)-.5)),abs(splitB)),abs(depthB-.205+.012*b1.g+.009*b2.x));
float bEdge=1.-smoothstep(.004,.020,bDist);
float bWear=1.-smoothstep(.009,.046,bDist);
float bVar=fract(19.19*bRand+step(0.,splitB)*.47);
float bTone=.95+.12*(bVar-.5)+b0.r*.23+b1.g*.28+b2.b*.30+b3.x*.34;
vec3 bStone=(mix(slab,lime,.18)*1.44-.193)*limestoneTint*vec3(.91,.84,.78)*bTone*(1.-(.113+.184*smoothstep(-.28,.34,b0.b+b1.r*.45))*bEdge-.045*bWear);
diffuseColor.rgb=mix(diffuseColor.rgb,bStone*mix(.52,1.,smoothstep(.89,1.64,wp.y)),capMask);
float bHeight=.0024*slab.g+.001*b1.g+.00087*b2.b-.00081*bEdge-.00068*bWear;`;

// Follow the actual tier heights to localize wear to the stone lips.
const terraces = `float trMask=smoothstep(5.97,6.055,abs(loc.x+.52-.003*(loc.y+33.)));
vec2 tp=vec2(loc.x+loc.y*.75,wp.y+.12*loc.y);
vec3 t0=texture2D(uNoise,tp*.0017).rgb-.5;
vec3 t1=texture2D(uNoise,tp*.013).rgb-.5;
vec3 t2=texture2D(uNoise,tp*.056).rgb-.5;
vec3 t3=texture2D(uNoise,tp*.28).rgb-.5;
vec3 tFace=normalize(cross(dFdx(wp),dFdy(wp)));
float upT=smoothstep(.49,.91,abs(tFace.y));
float sideT=smoothstep(.47,.89,abs(dot(tFace,vec3(.958,0.,.287))));
vec2 ts=mix(vec2(mix(loc.x,loc.y,sideT),wp.y),loc,upT);
vec3 tsamp=texture2D(detailMap,ts*.50+t0.rg*.085).rgb;
vec2 tb=ts+.057*t1.rg+.033*t2.bg+.014*t3.gr;
float ty=tb.y/.345+.08*sin(tb.y*5.)+.2;
float rr=fract(sin(floor(ty)*19.347)*773.91);
float tx=tb.x/(.51+rr*.38)+rr*4.+.082*sin(3.*tb.x);
float td=min((.5-abs(fract(ty)-.5))*.345,(.5-abs(fract(tx)-.5))*(.51+rr*.38));
float hashT=fract(sin(dot(floor(vec2(tx,ty)),vec2(38.2,3.7)))*771.3);
float jointT=(1.-smoothstep(.003,.026,td))*(.52+.48*smoothstep(-.4,.4,t1.r+t2.b));
float wash=smoothstep(-.17,.52,t0.b+.48*t1.r+.32*t2.x);
float co=1.+t0.g*.23+t1.b*.27+t2.g*.36+t3.r*.42+.22*(hashT-.5)-jointT*.26;
vec3 trStone=max(vec3(.038),mix(tsamp,lime,.32)*1.6-.26)*limestoneTint*co*mix(vec3(1.),vec3(.67,.665,.645),wash);
float tierY=wp.y<3.3?.75:wp.y<5.8?3.65:wp.y<8.4?6.:wp.y<11.?8.62:wp.y<13.8?11.41:wp.y<16.6?14.:wp.y<19.4?16.81:wp.y<22.3?19.58:22.48;
trStone*=.59+.41*smoothstep(.0,.47,abs(wp.y-tierY)+.10*t1.r);
float lowT=1.-smoothstep(.70,1.58,wp.y+.5*t0.r+.34*t1.r+.15*t2.r);
trStone*=mix(vec3(1.),vec3(.54,.54,.49),lowT);
float baseT=1.-smoothstep(.59,.83,wp.y+.16*t1.y+.08*t2.g);
trStone*=mix(vec3(1.),vec3(.87,.87,.74),baseT);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,trStone,.72),trMask);

float rimY=wp.y<4.2?3.23:wp.y<6.9?5.68:wp.y<9.?8.26:wp.y<12.?10.88:wp.y<15.?13.64:wp.y<17.8?16.45:wp.y<20.5?19.13:wp.y<23.4?22.08:25.04;
vec2 ep=vec2(loc.x+loc.y*.89,wp.y*1.48);
vec3 ec=texture2D(uNoise,ep*.005).rgb-.5;
vec3 ef=texture2D(uNoise,ep*.028).rgb-.5;
float erosion=smoothstep(-.19,.34,ec.x+.73*ef.r+.49*t2.b+.27*t3.g);
float deltaE=wp.y-rimY;
float crest=trMask*(1.-smoothstep(.02,.18,abs(deltaE+.067+.085*ef.g+.042*t2.r)));
float chip=erosion*crest;
float coarseE=smoothstep(.09,.44,ec.g+.8*ef.b+.35*t2.r);
diffuseColor.rgb*=1.+crest*(.09+.43*ef.r+.25*t3.g)-chip*(.33+.28*coarseE);
`;

// Divergence of the existing tangent normals isolates the carved recesses.
const carving = `vec3 baseH=diffuseColor.rgb;
vec2 hUV=vNormalMapUv;
float curveH=0.;
for(int h=0;h<3;h++){
vec2 dd=vec2((h==0?1.4:h==1?3.5:7.)/1024.,0.);
vec2 xx=texture2D(normalMap,hUV+dd).rg-texture2D(normalMap,hUV-dd).rg;
vec2 yy=texture2D(normalMap,hUV+dd.yx).rg-texture2D(normalMap,hUV-dd.yx).rg;
curveH+=(xx.x-yy.y)*(h==0?.95:h==1?.72:.42);
}
float hiH=texture2D(map,vMapUv).g-texture2D(map,vMapUv,3.3).g;
float recess=smoothstep(.02,.48,-curveH);
float ridge=smoothstep(.026,.46,curveH);
vec2 hP=vec2(loc.y+loc.x*.58,wp.y+loc.x*.44);
vec3 hn=texture2D(uNoise,hP*.019).rgb-.5;
vec3 hf=texture2D(uNoise,hP*.127).rgb-.5;
vec3 hp=texture2D(uNoise,hP*.42).rgb-.5;
float pits=smoothstep(.21,.47,hf.y*.69+hp.z*.51+hn.g*.23);
float erode=clamp(.55+hn.r*.8+hf.r*.68+hp.x*.36,.02,1.);
float hRange=1.+.18*hn.b+.24*hf.r+.25*hp.b+clamp(hiH*1.38,-.21,.19);
diffuseColor.rgb*=hRange*(1.-.296*recess)*(1.+.31*ridge*erode)*(1.-pits*(.325+.36*ridge));
diffuseColor.rgb=mix(diffuseColor.rgb,limestoneTint*.64,.12*ridge*erode);
float keepH=1.-smoothstep(1.98,2.095,wp.y);
diffuseColor.rgb=mix(baseH,diffuseColor.rgb,keepH);`;

export function openingMaterial(
  source: T.MeshStandardMaterial,
  noise: T.Texture,
  detail: T.Texture,
  contact: T.Texture
) {
  const material = source.clone();
  const floor = source.name === 'Material.Floor',
    head = source.name === 'Snake',
    base = source.name === 'Piramyd_Base';
  material.roughness = floor ? 0.97 : 0.82;
  if (head) material.normalScale.set(1.055, -1.055);
  else material.normalScale.multiplyScalar(0.56);
  material.transparent = floor;
  material.forceSinglePass = floor;
  material.customProgramCacheKey = () => 'o1-' + source.name;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uNoise: { value: noise },
      detailMap: { value: detail },
      uContact: { value: contact }
    });
    const varyings = 'varying vec3 wp; varying vec3 wn;\n';
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 wp=(modelMatrix*vec4(position,1.)).xyz;
 wn=normal;`
      );
    // Mask the v003 normal-map streaks on the side wall only. Keep the
    // cap and the directional shadow untouched.
    const scale = base
      ? '1.-wall*(1.-capMask)*smoothstep(-31.4,-29.7,loc.y-wp.y*.96)'
      : head
        ? '1.-.185*smoothstep(1.98,2.095,wp.y)'
        : '1.';
    const normals = T.ShaderChunk.normal_fragment_maps.replace(
      'mapN.xy *= normalScale;',
      `mapN.xy *= normalScale * (${scale});`
    );
    const grain = floor
      ? 'normal=normalize(normal+mat3(viewMatrix)*(g3*.065+g4*.04+g2*.042));'
      : `vec2 bn=sign(fract(grid)-.5)*step(e,e.yx);
normal=normalize(normal+mat3(viewMatrix)*(vec3(0.,bn.y,bn.x)*bevel*.071+(s1*.082+s2*.12+s3*.22)*${head ? '.25' : '(.15+.5*wall)'}));
`;
    shader.fragmentShader =
      varyings +
      'uniform sampler2D uNoise,detailMap,uContact;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
 ${floor ? plaza : `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.306,.269),${head ? '.08' : '.36'});` + limestone(base, head)}
 ${base ? stairs + terraces : head ? carving : ''}
 #include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+.16*(.53-relief),.69,1.);`
        )
        .replace('#include <normal_fragment_maps>', normals + '\n' + grain)
        .replace(
          '#include <lights_physical_fragment>',
          `
 vec3 cdx=dFdx(-vViewPosition),cdy=dFdy(-vViewPosition);
vec3 px=cross(cdy,normal),py=cross(normal,cdx);
float det=dot(cdx,px);
vec3 slope=sign(det)*(dFdx(relief)*px+dFdy(relief)*py);
normal=normalize(normal-slope*${floor ? '.00135' : '.00088'}/max(abs(det),.0000001));

 ${
   base
     ? `vec3 ns=normalize(mix(vec3(.29,.28,-.957),vec3(.02,1.,-.07),lip*.76)+sn*.21+s2*.15);
normal=normalize(mix(normal,mat3(viewMatrix)*ns,stMask));vec3 bN=normalize(cross(cdx,cdy));
vec3 bSlope=sign(det)*(dFdx(bHeight)*px+dFdy(bHeight)*py);
vec3 bFinal=normalize(mix(bN,normal,.33)-clamp(bSlope/max(abs(det),.0000001),vec3(-.112),vec3(.112))+b1*.075+b2*.098+b3*.08);
normal=normalize(mix(normal,bFinal,capMask));normal=normalize(mix(normal,normalize(mat3(viewMatrix)*(tFace+t2*.16+t3*.14+t1*.083)),trMask*.76));
vec3 worn=normalize(vec3(.27,.27,-.91)+ec*.27+ef*.43+t2*.42+t3*.29);
normal=normalize(mix(normal,mat3(viewMatrix)*worn,chip*.76));`
     : head
       ? `normal=normalize(normal+mat3(viewMatrix)*(hf*.095+hp*.093+hn*.05)*keepH*(1.+ridge*1.42+pits*2.1));`
       : ''
 }
 #include <lights_physical_fragment>`
        )
        .replace(
          '#include <opaque_fragment>',
          `
 ${
   base
     ? `
 // Deepen the shaded stair wall before atmospheric haze. Use the live
 // shadowed sun contribution to preserve the moving triangles and penumbra.
 float sunlight = dot(reflectedLight.directDiffuse, vec3(.2126, .7152, .0722));
 float shadedWall = ${wallMask} * (1. - smoothstep(0., .08, sunlight));
 // Cool the warm wall toward the adjacent gray-green terrace stone.
 const vec3 wallTint = vec3(.86, 1.04, 1.15);
 outgoingLight *= mix(vec3(1.), (1. - .275) * wallTint, shadedWall);
 `
     : ''
 }
 ${floor ? 'outgoingLight=mix(outgoingLight,vec3(.38,.22,.11),.47*t);' : ''}
 float d=max(0.,length(vViewPosition)-7.);
 outgoingLight=mix(outgoingLight,vec3(.405,.377,.34),1.-exp(-d*d*.0000065));
 #include <opaque_fragment>`
        );
  };
  return material;
}
