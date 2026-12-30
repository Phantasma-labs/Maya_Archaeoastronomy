// Version B uses display-referred drafting colors. Alpha carries the selection
// through the depth pass. Only the final outline pass emits canvas alpha.
export const stoneVertex = `varying vec3 w,N;varying vec2 st;
void main(){st=uv;N=mat3(modelMatrix)*normal;vec4 pos=modelMatrix*vec4(position,1.);w=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}`;
export const stoneFragment = `varying vec3 w,N; varying vec2 st;uniform sampler2D lime,baseMap;uniform int kind,part;
uniform vec4 weights;
uniform float count;
uniform vec4 stairs;
void main(){
vec3 n=normalize(N),a=pow(abs(n),vec3(4.));a/=max(.001,a.x+a.y+a.z);
vec3 p=w*.27;
float stone=texture2D(lime,p.xy).g*a.z+texture2D(lime,p.zy).g*a.x+texture2D(lime,p.xz).g*a.y;
float g=texture2D(baseMap,st).g;
vec2 l=mat2(.957826,-.287348,.287348,.957826)*(w.xz-vec2(-1.,1.));
vec2 q=abs(l);
float across=min(q.x,q.y),run=max(q.x,q.y);
float ramp=(1.-smoothstep(4.4,4.6,across))*step(9.,run)*step(run,35.)*float(kind==0);
float sun=max(dot(n,normalize(vec3(.68,1.04,-.92))),0.);
float f=clamp(.135+.235*n.y+.70*sun+.127*(w.y/32.),0.,1.);
float tier=w.y<3.4?1.:w.y<5.87?2.:w.y<8.46?3.:w.y<11.12?4.:w.y<13.82?5.:w.y<16.6?6.:w.y<19.33?7.:w.y<22.29?8.:9.;
float foot=tier==1.?.55:tier==2.?3.65:tier==3.?6.:tier==4.?8.62:tier==5.?11.41:tier==6.?14.:tier==7.?16.81:tier==8.?19.58:22.48;
float ao=mix(.47,1.,smoothstep(0.,1.22,abs(w.y-foot)));
if(kind>0||across<6.)ao=1.;
vec3 c=mix(vec3(.077,.118,.183),vec3(.745,.738,.69),f);
float focus=0.;
// Coordinates in the authored v003 stair axes, ordered north, west, south, east.
vec4 side = abs(l.x)>abs(l.y) ? (l.x<0.?vec4(0,1,0,0):vec4(0,0,0,1))
 : (l.y<0.?vec4(1,0,0,0):vec4(0,0,1,0));
float detail=part<0 ? (kind>0?.86:0.) :
  part==0 ? float(kind==1) :
  part==1 ? ramp*side.x :
  part==2 ? float(kind==0&&across>6.) : float(kind==2);
focus=dot(weights,vec4(detail,float(kind==0&&across>6.&&tier<=count),
    ramp*dot(stairs,side),ramp*.9+float(kind==1||w.y>25.1)));
c*=mix(vec3(.62,.727,.87),vec3(1.),weights.x);
c=mix(c,mix(vec3(.57,.293,.048),vec3(1.,.815,.36),f*.78+.21),min(1.,focus));
// The GLB has ramps. The 91 divisions illustrate the traditional count.
float lines=fract((34.8-run)*91./25.3);
c*=mix(1.,.76+.32*smoothstep(.08,.77,lines),ramp);
float grain=texture2D(lime,p.xy*2.9).r*a.z+texture2D(lime,p.zy*2.9).r*a.x+texture2D(lime,p.xz*2.9).r*a.y;
float occ=1.-.37*exp(-abs(across-4.54)*2.6)*ramp;
if(kind==0)occ*=.68+.32*smoothstep(.1,1.7,w.y);
if(kind==1)occ*=.65+.35*smoothstep(25.,26.5,w.y);
c*=occ*ao*clamp( .95+1.01*(stone-.70)+.33*(g-.36)+.47*(grain-.72),.64,1.28);
float lip=tier==1.?3.22:tier==2.?5.71:tier==3.?8.27:tier==4.?10.88:tier==5.?13.62:tier==6.?16.46:tier==7.?19.12:tier==8.?22.08:25.04;
if(kind==0 && across>6.2 && n.y<.8){
float line=1.-smoothstep(.022,.128,abs(w.y-lip+.05));
c=mix(c,vec3(.98,.81,.42),line*.96);}
float stroke=(1.-smoothstep(.015,.17,abs(across-4.35)))*ramp;
float fillet=exp(-abs(across-4.25)*2.3)*ramp;
float tread=pow(lines,5.)*ramp;
c+=focus*(vec3(.31,.245,.12)*fillet+vec3(.15,.12,.05)*tread);
c=mix(c,vec3(1.,.915,.55),stroke*(.45+.55*focus));
vec3 shoulder=max(c-vec3(.78,.61,.44),vec3(0.));c-=focus*shoulder*shoulder/(shoulder+vec3(.39,.31,.24));gl_FragColor=vec4(c,.45+.55*min(1.,focus));
}`;
export const screenVertex = `varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
// R8 stores normalized cavity shading at each fixed view. During a move,
// sample the current depth instead of dragging a cached shadow across it.
const occlusion = `
float cavity(vec2 px,float z){
float oc=0.;
float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
for(int i=0;i<SAMPLES;i++){
float u=(float(i)+.5)/float(SAMPLES);
float t=2.39996*float(i)+6.28*jitter;
vec2 off=vec2(cos(t),sin(t))*px*(3.+u*u*66.);
float d1=z-Z(v+off),d2=z-Z(v-off);
float dd=min(d1,6.)+min(d2,6.);
oc+=smoothstep(.08,.34+u,dd)*(1.-smoothstep(4.,14.,max(d1,d2)));
}
return oc/float(SAMPLES);
}`;
const flatDepth = 'float Z(vec2 uv){return textureLod(depth,uv,0.).r*499.9;}';
export const cavityFragment = `
varying vec2 v;
uniform sampler2D depth;
${flatDepth}
#define SAMPLES 36
${occlusion}
void main(){
 float z=Z(v);
 if(z>450.){gl_FragColor=vec4(0.);return;}
 gl_FragColor=vec4(cavity(1./vec2(2600.,1720.),z),0.,0.,1.);
}`;
export const inkFragment = `
varying vec2 v; uniform sampler2D beauty,depth,shade;
#ifdef TRAVELLING
uniform vec4 depthFit;
float Z(vec2 uv){
 float n=textureLod(depth,uv,0.).r*2.-1.;
 return n>.99999?500.:(depthFit.y-n*depthFit.w)/(depthFit.z*n-depthFit.x);
}
#define SAMPLES 16
${occlusion}
#else
${flatDepth}
#endif
uniform vec2 pixel;
void main(){
vec2 px=pixel;
vec4 a=texture2D(beauty,v);
float z=Z(v),outside=0.,hot=0.,fine=0.,edge=0.,rim=0.;
// Skip the 12-direction edge search on the empty background.
if(z>450. && min(min(Z(v+vec2(px.x,0.)),Z(v-vec2(px.x,0.))),
                  min(Z(v+vec2(0.,px.y)),Z(v-vec2(0.,px.y))))>=450.){
 gl_FragColor=vec4(0.);return;
}
float mask=clamp((a.a-.45)/.55,0.,1.);
for(int i=0;i<12;i++){
float t=float(i)*.523599;
vec2 dir=vec2(cos(t),sin(t))*px;
float h=Z(v+dir*3.3);float diff=h-z;
outside=max(outside,step(450.,h));
edge=max(edge,smoothstep(.6,2.,diff));
fine=max(fine,step(1.7,Z(v+dir*1.6)-z));
float m=textureLod(beauty,v+dir*3.,0.).a;
hot=max(hot,step(.72,m));
rim=max(rim,mask*float(m<.68));
}
if(z>450.){
float alpha=hot>.5?.85:.64;
gl_FragColor=vec4(vec3(.98,.79,.38)*alpha,alpha);return;}
#ifdef TRAVELLING
float ao=cavity(px,z);
#else
float ao=texture2D(shade,v).r;
#endif
vec3 c=a.rgb*(1.-.46*ao);
c+=vec3(.085,.051,.012)*mask*edge;
c=mix(c,vec3(.99,.785,.35),fine*.57);
c=mix(c,vec3(1.,.9,.54),rim*.87);
c=mix(c,mix(vec3(.87,.68,.31),vec3(1.,.94,.65),hot),outside*.93);
gl_FragColor=vec4(c,1.);
}`;
