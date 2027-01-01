// Heroes and people as real three-dimensional bodies with bones. A Body answers to the same calls as a drawn Card, so the game treats both alike.
import * as T from 'three';
import {TONE,HAZE,U,RX,RZ,UX,UZ,TALL,loadImg} from './world.js';
import {HI,FINISH,hole,cut} from './post.js';
const NB=18,PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,12,0,14,15,16],HANDR=9,HEAD=3;
const got={},bin=s=>got[s]||(got[s]=fetch(s).then(r=>{if(!r.ok)throw Error('missing '+s);return r.arrayBuffer()}));
let moves=null;
export async function loadMoves(){if(moves)return moves;const b=await bin('art/b/moves.bin'),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));moves={};for(const [k,f,t,o] of h){const p=4+n+o;moves[k]={f,t,q:new Int16Array(b,p,(f+1)*NB*4),r:new Int16Array(b,p+(f+1)*NB*8,(f+1)*3)}}return moves}
const shapes={},skins={};
// the shapes in the app are packed (tools/pack.py): differences between neighbours, low and high bytes apart
function unpack(b,p,h){const N=h.n,[z0,z1,z2,z3]=h.z,B=new Uint8Array(b),o=new ArrayBuffer(N*24+(h.t*3+h.l1+h.l2)*2),I16=new Int16Array(o,0,N*4),I8=new Int8Array(o,N*8,N*4),U2=new Uint16Array(o,N*12,N*2),U8=new Uint8Array(o,N*16,N*8),X=new Uint16Array(o,N*24);
 const get=c=>{const r=new Int16Array(c);for(let i=0;i<c;i++){const v=B[p+i]|B[p+c+i]<<8;r[i]=(v>>>1)^-(v&1)}p+=c*2;return r};
 let d=get(N*3);for(let j=0;j<3;j++)for(let i=0,s=0;i<N;i++){s+=d[j*N+i];I16[i*4+j]=(s<<z0)+(1<<z0-1)}
 for(let j=0;j<3;j++)for(let i=0;i<N;i++)I8[i*4+j]=((B[p++]<<24>>24)<<z1)+(1<<z1-1);
 d=get(N*2);for(let j=0;j<2;j++)for(let i=0,s=0;i<N;i++){s=(s+d[j*N+i])&65535;U2[i*2+j]=(s<<z2)+(1<<z2-1)}
 for(let j=0;j<4;j++)for(let i=0;i<N;i++)U8[i*4+j]=B[p++];for(let i=0;i<N;i++){let s=0;for(let j=1;j<4;j++){const w=B[p+j*N+i],v=w?(w<<z3)+(1<<z3-1):0;s+=v;U8[N*4+i*4+j]=v}U8[N*4+i*4]=255-Math.min(255,s)}p+=N*4;
 d=get(h.t*3);let m=0;for(let i=0;i<d.length;i++){const v=m-d[i];X[i]=v;if(v>=m)m=v+1}let at=d.length;for(const c of [h.l1,h.l2]){if(at>h.t*3&&h.same){X.copyWithin(at,h.t*3,h.t*3+c);break}d=get(c);for(let i=0,s=0;i<c;i++){s+=d[i];X[at++]=s}}return o}
export function shape(n){return shapes[n]||(shapes[n]=bin('art/b/'+n+'.m3').then(b=>{const k=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k)));let p=4+k;if(h.z){b=unpack(b,p,h);p=0}const N=h.n,g=new T.BufferGeometry(),a=(name,C,s,norm)=>{const v=new C(b,p,N*s);p+=v.byteLength;g.setAttribute(name,new T.BufferAttribute(v,s,norm))};
 a('position',Int16Array,4,true);a('normal',Int8Array,4,true);a('uv',Uint16Array,2,true);a('bi',Uint8Array,4,false);a('bw',Uint8Array,4,true);g.setIndex(new T.BufferAttribute(new Uint16Array(b,p,h.t*3),1));p+=h.t*6;const lo=c=>{const q=new T.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(new T.BufferAttribute(new Uint16Array(b,p,c),1));p+=c*2;return q};h.g1=h.l1?lo(h.l1):g;h.g2=h.l2?lo(h.l2):g;g.boundingSphere=h.g1.boundingSphere=h.g2.boundingSphere=new T.Sphere(new T.Vector3(0,.5,0),1.7);h.g=g;
 if(h.inv){h.iv=h.inv.map(m=>new T.Matrix4().fromArray(m));h.of=h.off.map(v=>new T.Vector3(...v))}return h}))}
export function skin(n){return skins[n]||(skins[n]=loadImg('art/b/'+n+'.webp').then(i=>{const t=new T.Texture(i);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true;return t}))}
const SKIN=`attribute vec4 bi,bw;uniform vec4 bo[${NB*3}];mat4 bone(float i){int k=int(i+.5)*3;vec4 a=bo[k],b=bo[k+1],c=bo[k+2];return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}mat4 skinM(){return bone(bi.x)*bw.x+bone(bi.y)*bw.y+bone(bi.z)*bw.z+bone(bi.w)*bw.w;}`;
/* who is drawn again in full sharpness (sp) only leaves a plain shape in the small picture */const QUICK='if(sp>.5&&uHi.x<.5&&ds<=0.&&al>.99){gl_FragColor=vec4(texture2D(map,vU).rgb*(am*.5+lt*.5),1.);return;}';
const LIT=`uniform float sp;uniform vec3 lt,am,ld,rim;uniform vec4 tint;uniform float fl,al,ds;varying vec2 vU;varying vec3 vN,vP;varying float vZ;${TONE}${FINISH}
 float hh(vec3 p){return fract(sin(dot(floor(p*14.),vec3(12.9,78.2,37.7)))*437.5);}
 vec4 lit(vec3 c){float d=ds>0.?hh(vP)-ds*1.1:1.;if(d<0.)discard;float g=dot(c,vec3(.33));vec3 b=mix(c,g*tint.rgb*1.7,tint.a),n=normalize(vN);
  float k=max(0.,dot(n,ld)*.82+.18),s=pow(max(0.,dot(n,normalize(ld+vec3(0.,.55,.83)))),22.),r=pow(1.-clamp(dot(n,vec3(0.,.55,.83)),0.,1.),2.6);
  b=mix(b,b*b*1.25,.38);vec3 o=b*(am*(.42+.24*n.y+.1*n.z)+lt*(.12+.64*k))+(b*.55+.05)*lt*s*.3+(b*.6+.03)*r*(am*.35+lt*.25);
  {/* light that goes a little way into skin: a warm edge where light turns to shade */float e=dot(n,ld);o+=b*lt*vec3(.34,.11,.06)*smoothstep(-.45,.05,e)*smoothstep(.6,.05,e)*smoothstep(.02,.25,b.r-b.b);}
  o=tone(o*1.12);o=mix(o,tone((am+lt)*vec3(.34,.37,.43)),vZ);o+=rim*r*.5;o=mix(o,vec3(1.,.93,.85),fl*.62);if(d<.09&&ds>0.)o=mix(vec3(1.6,.55,.12),rim*2.4,step(.55,rim.b));return vec4(o,al);}`;
const RAMP={cloth:[[46,32,24],[142,108,76],[226,200,160]],0:[[30,14,7],[112,64,32],[206,146,88]],1:[[17,20,27],[92,101,116],[236,243,252]],2:[[20,24,40],[112,124,156],[242,247,255]],3:[[44,8,5],[164,48,16],[255,196,104]]};
const v3=(n=0)=>new T.Vector3(n,n,n),ramp=()=>[v3(),v3(),v3()],fill=(u,r)=>u.value.forEach((v,i)=>v.set(...r[i]).multiplyScalar(1/255));
const D0=new T.Vector3(),D1=new T.Vector3(),D2=new T.Vector3(),D3=new T.Vector3();
const Q=Array.from({length:NB},()=>new T.Quaternion()),q0=new T.Quaternion(),q1=new T.Quaternion(),V0=new T.Vector3(),ONE=new T.Vector3(1,1,1),ZX=new T.Vector3(0,0,1),XX=new T.Vector3(1,0,0),UP=new T.Vector3(0,1,0),WQ=Array.from({length:NB},()=>new T.Quaternion()),WP=Array.from({length:NB},()=>new T.Vector3()),M0=new T.Matrix4(),M1=new T.Matrix4(),M2=new T.Matrix4(),GT=new T.Matrix4().makeTranslation(0,.062,-.012),GI=GT.clone().invert();
const at=(c,t,loop)=>{let f=t/c.t*c.f;f=loop?((f%c.f)+c.f)%c.f:Math.max(0,Math.min(c.f-1e-4,f));return f};
// the camera looks steeply down; like the drawn figures, bodies stand a little taller so that faces and armor show
// where the middle of the head is, above the neck and to the front, and how high above it the band lies
const HEADS={_:[.105,.005,.012],rayleigh:[.105,-.002,.012]};
// helmets are slim bands and small crowns: the rank shows, and the hair and the face stay free
const CAP=[0,1,2,3].map(()=>new T.Matrix4().makeTranslation(0,.117,.004).multiply(new T.Matrix4().makeRotationX(-.2)).multiply(new T.Matrix4().makeScale(.392,.17,.392)));export const CAPS=CAP;
// the eight heroes are children: a slightly larger head on a narrow body, so that the armor does not look thick and the face is seen
const kv=(x,y,z)=>new T.Vector3(x,y,z),KID=[kv(.92,1,.88),kv(.9,1,.84),kv(.9,1,.84),0,kv(.92,.92,.92),kv(.92,.92,.92),0,kv(.92,.92,.92),kv(.92,.92,.92)],KHEAD=kv(1.16,1.16,1.16);
export class Body{
 constructor(scene,h){this.b3=1;this.scene=scene;this.h=h;this.k=1;this.G=new T.Group();this.m=this.G;const u=this.u={map:{value:null},bo:{value:Array.from({length:NB*3},()=>new T.Vector4())},lt:{value:v3(1)},am:{value:v3(1)},ld:{value:new T.Vector3(-.4,.6,.7)},tint:{value:new T.Vector4(1,1,1,0)},fl:{value:0},al:{value:1},sw:{value:new T.Vector4()},cp:{value:0},sp:{value:0},ds:{value:0},rim:{value:v3()},sd:{value:new T.Vector4(.5,-.5,.6,1)},gl:{value:ramp()},bt:{value:ramp()},hb:{value:ramp()},ky:{value:1},gq:{value:new T.Vector2()},el:{value:v3()},wr:{value:v3(1)},ft:{value:v3()},hm:{value:0},hc:{value:new T.Vector4(0,.85,0,.12)},uMist:U.uMist,uT:U.uT,uV:U.uV,fy:{value:0},nr:{value:0},...HI};
  const vs=`varying vec2 vU;varying vec3 vN,vP;varying float vZ,vG,vB,vH,vA;varying vec3 vF;uniform float uT,hm,nr,cp;uniform vec4 uV,sw;uniform vec4 hc;uniform vec3 el,wr,ft;${HAZE}${SKIN}void main(){vU=uv;mat4 s=skinM();vec3 p=position;
   vG=0.;vB=0.;vH=0.;for(int i=0;i<4;i++){float b=bi[i],w=bw[i];vG+=(abs(b-5.)<1.5||abs(b-8.)<1.5)&&abs(b-4.)>.5&&abs(b-7.)>.5?w:0.;vB+=b>10.5&&abs(b-14.)>.5?w:0.;vH+=abs(b-3.)<.5?w:0.;}
   {vec3 q=vec3(abs(p.x),p.yz),d=wr-el;vA=dot(q-el,d)/dot(d,d);vF=vec3(q.x-ft.x,p.y,p.z-ft.z);}if(hm>0.&&vH>.4){vec3 d=p-hc.xyz;float l=length(d.xz*vec2(10.6,10.1));/* the band holds the hair together where it lies */if(l>.99){d.xz*=mix(1.,.99/l,smoothstep(.06,.022,abs(d.y-hc.w-.2*d.z)));p=hc.xyz+d;}}vP=p;vec4 w=modelMatrix*(s*vec4(p,1.));
   /* capes and long hair hang behind the body: they trail after it, swing on when it stops, and ripple */if(cp>0.){float b=smoothstep(.055,.14,-p.z)*smoothstep(.12,.24,p.y)*(1.-.72*smoothstep(.3,.78,p.y))*(1.-smoothstep(.86,.95,p.y))*cp;if(b>0.){float l=length(sw.xyz),q=sin(sw.w+p.y*15.-p.x*7.);w.xyz+=sw.xyz*b*(1.+.22*q)+vec3(uV.x*q*.35,abs(q)*.3,uV.y*q*.35)*b*(.05+l*.34);}}vec3 n=normalize(mat3(modelMatrix)*(mat3(s)*normal));vN=vec3(n.x*uV.x+n.z*uV.y,n.y,-(n.x*uV.z+n.z*uV.w));vZ=haze(w.xyz,uT)*.8;gl_Position=projectionMatrix*viewMatrix*w;if(nr>0.)gl_Position.z=(gl_Position.z+gl_Position.w)*.02-gl_Position.w;}`;
  const fs=`precision highp float;uniform sampler2D map;uniform vec3 gl[3],bt[3],hb[3];uniform float ky;uniform vec2 gq;varying float vG,vB,vH,vA;varying vec3 vF;${LIT}
   float bd(float v,float c,float w){return smoothstep(w,w*.72,abs(v-c));}
   vec3 rmp(vec3 r[3],float v){v=clamp(v,0.,1.);return v<.5?mix(r[0],r[1],v*2.):mix(r[1],r[2],v*2.-1.);}
   void main(){${QUICK}vec3 c=texture2D(map,vU,-.45).rgb;c=clamp(c+(c-texture2D(map,vU,3.).rgb)*(ky<-.5?.4:.25),0.,1.);if(ky<-.5){c=mix(vec3(dot(c,vec3(.33))),c,1.18)*1.45;c/=1.+.3*c;}if(ky>.5){float l=max(c.r,max(c.g,c.b));
    float g=smoothstep(1.05,1.25,c.g/(max(c.r,c.b)+.01))*smoothstep(.35,.6,vG),b=smoothstep(1.25,1.6,min(c.g,c.b)/(c.r+.01))*smoothstep(.3,.5,vB),h=smoothstep(1.35,1.75,c.b/(c.r+.02))*smoothstep(1.08,1.25,c.b/(c.g+.02))*smoothstep(.16,.26,c.b)*smoothstep(.12,.4,vH);
    vec3 gold0=vec3(.24,.11,.02),gold1=vec3(.86,.58,.17),gold2=vec3(1.,.95,.68);
    // gloves and boots: straps and metal rims lie on them, the better ones carry a stone
    if(g>0.){float v=l*1.3-.16,t=max(bd(vA,.42,.075),bd(vA,.98,.06)),e=max(bd(vA,.42,.115),bd(vA,.98,.095));vec3 k=rmp(gl,v)*(1.-.62*(e-t));vec3 m=gq.x>1.5?(v<.45?mix(gold0,gold1,v*2.2):mix(gold1,gold2,v*1.5-.67)):rmp(gl,v)*(gq.x>.5?1.35:.62);k=mix(k,m,t);c=mix(c,k,g);}
    if(b>0.){float v=l*1.12-.17,t=max(max(bd(vF.y,.163,.011),bd(vF.y,.088,.009)),smoothstep(.052,.062,vF.z)*step(vF.y,.07)*step(.5,gq.y)),e=max(max(bd(vF.y,.163,.018),bd(vF.y,.088,.015)),smoothstep(.042,.052,vF.z)*step(vF.y,.077)*step(.5,gq.y)),n=smoothstep(.024,.018,vF.y);
     vec3 k=rmp(bt,v)*(1.-.62*(e-t));vec3 m=gq.y>1.5?(v<.45?mix(gold0,gold1,v*2.2):mix(gold1,gold2,v*1.5-.67)):rmp(bt,v)*(gq.y>.5?1.35:.62);k=mix(k,m,t);
     if(gq.y>1.5){float r=abs(vF.x)/.021+abs(vF.y-.124)/.031,f=smoothstep(.0,.02,vF.z);vec3 j=gq.y>2.5?mix(vec3(1.,.86,.4),vec3(.95,.22,.02),r*1.3):mix(vec3(.75,.92,1.),vec3(.06,.24,.85),r*1.3);k=mix(k,r<.72?j:m*1.1,f*smoothstep(1.04,.98,r));k*=1.-.6*f*smoothstep(1.,1.04,r)*smoothstep(1.3,1.1,r);}
     k=mix(k,vec3(.075,.05,.04)*(1.+l),n);c=mix(c,k,b);}
    if(h>0.)c=mix(c,rmp(hb,l*.85),h);}gl_FragColor=lit(c);
    if(ky<-.5&&ds<=0.){float a=max(c.r,max(c.g,c.b)),i=min(c.r,min(c.g,c.b));gl_FragColor.rgb+=c*c*1.15*smoothstep(.42,.72,a-i)*smoothstep(.72,.95,a);}finish();}`;
  this.mat=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,side:T.DoubleSide});
  this.shm=new T.ShaderMaterial({uniforms:{bo:u.bo,sd:u.sd,ds:u.ds,fy:u.fy},transparent:true,depthWrite:true,depthFunc:T.LessDepth,side:T.DoubleSide,vertexShader:`uniform vec4 sd;uniform float fy;${SKIN}void main(){vec4 w=modelMatrix*(skinM()*vec4(position,1.));float y=max(0.,w.y-.02);gl_Position=projectionMatrix*viewMatrix*vec4(w.x+sd.x*y*.8,.075,w.z+sd.y*y*.8,1.);}`,fragmentShader:'precision highp float;uniform vec4 sd;uniform float ds;void main(){if(ds>.5)discard;gl_FragColor=vec4(0.,0.,.015,sd.w*.36);}'});
  scene.add(this.G);this.s={};this.cur=null;this.was=null;this.fd=0;this.fl=1;this.ct=0;this.yaw=0;this.up=0;this.tw=0;this.meta={idle:1,h:1,w:1,r:1,c:1}}
 // what the body looks like: the shape and its colours, what the hands hold, the helmet
 async wear(o){const [s,t,ws,wt,hs,ht]=await Promise.all([shape(o.body),skin(o.body),o.weapon&&shape(o.weapon),o.weapon&&skin(o.weapon),o.helm&&shape(o.helm),o.helm&&skin(o.helm),loadMoves()]);if(this.dead)return;
  if(this.mesh){this.G.remove(this.mesh);this.sh.removeFromParent()}this.s=s;this.u.map.value=t;const m=this.mesh=new T.Mesh(s.g,this.mat);m.renderOrder=6;m.layers.enable(1);hole(this.scene,m);this.G.add(m);const sh=this.sh=new T.Mesh(s.g2,this.shm);sh.renderOrder=2;this.G.add(sh);
  fill(this.u.gl,RAMP[o.gloves<0||o.gloves===undefined?'cloth':o.gloves]);fill(this.u.bt,RAMP[o.boots<0||o.boots===undefined?'cloth':o.boots]);this.u.gq.value.set(o.gloves||0,o.boots||0);if(s.iv){const at=j=>new T.Vector3().setFromMatrixPosition(M0.copy(s.iv[j]).invert());this.u.el.value.copy(at(5));this.u.wr.value.copy(at(6));this.u.ft.value.copy(at(12))}if(o.band)fill(this.u.hb,o.band);this.u.ky.value=o.key===undefined?1:o.key;
  this.kd=!!o.kid;if(o.kid)this.hz=KHEAD;this.part('wp',ws,wt,o.hold);this.part('hl',hs,ht,o.cap);this.u.hm.value=0;if(this.scene.userData.fine){const on=this.shp!==false;this.u.sp.value=on?1:0;for(const m of [this.mesh,this.wp,this.hl])if(m)cut(m,on)}{const y=s.of[0].y+s.of[1].y+s.of[2].y+s.of[3].y,q=o.head||HEADS._;this.u.hc.value.set(0,y+q[0],s.of[0].z+q[1],q[2])}return this}
 part(k,s,t,o){const old=this[k];if(old){old.removeFromParent();old.material.dispose();this[k]=null}if(!s)return;const u={...this.u,map:{value:t}},m=this[k]=new T.Mesh(s.g,new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,vertexShader:`varying vec2 vU;varying vec3 vN,vP;varying float vZ;uniform float uT,nr;uniform vec4 uV;${HAZE}void main(){vU=uv;vP=position;vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);vN=vec3(n.x*uV.x+n.z*uV.y,n.y,-(n.x*uV.z+n.z*uV.w));vZ=haze(w.xyz,uT)*.8;gl_Position=projectionMatrix*viewMatrix*w;if(nr>0.)gl_Position.z=(gl_Position.z+gl_Position.w)*.02-gl_Position.w;}`,fragmentShader:`precision highp float;uniform sampler2D map;${LIT}void main(){${QUICK}gl_FragColor=lit(texture2D(map,vU,-.45).rgb);finish();}`}));m.o=o;m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=6;m.layers.enable(1);hole(this.scene,m);this.G.add(m)}
 // which motion, how fast, and how long the change from the last one takes
 play(n,{t,loop=true,sp=1,fade=.14,re=false}={}){if(this.cur!==n||re){if(this.cur){this.was=this.pose0?this.pose0.map(q=>q.clone()):null;this.wasR=this.root0&&this.root0.clone();this.fd=0;this.fz=fade}this.cur=n;this.ct=0}this.loop=loop;this.sp=sp;if(t!==undefined)this.ct=t*moves[n].t}
 tick(dt){this.ldt=dt;if(this.eh)this.fade(dt);if(!this.mesh||!moves||!this.cur)return;const c=moves[this.cur];if(!c)return;this.ct+=dt*this.sp;this.fd+=dt;const f=at(c,this.ct,this.loop),i=f|0,k=f-i,q=c.q,a=i*NB*4,b=Math.min(i+1,c.f)*NB*4,P=this.pose0||(this.pose0=Array.from({length:NB},()=>new T.Quaternion())),R=this.root0||(this.root0=v3());
  const w=this.was?Math.min(1,this.fd/this.fz):1,e=w*w*(3-2*w);if(w>=1)this.was=null;
  for(let j=0;j<NB;j++){const x=a+j*4,y=b+j*4;q0.set(q[x],q[x+1],q[x+2],q[x+3]).normalize();q1.set(q[y],q[y+1],q[y+2],q[y+3]).normalize();q0.slerp(q1,k);if(w<1)P[j].copy(this.was[j]).slerp(q0,e);else P[j].copy(q0)}
  const r=c.r,x=i*3,y=Math.min(i+1,c.f)*3;V0.set(r[x]+(r[y]-r[x])*k,r[x+1]+(r[y+1]-r[x+1])*k,r[x+2]+(r[y+2]-r[x+2])*k).multiplyScalar(1/8192);if(w<1&&this.wasR)R.copy(this.wasR).lerp(V0,e);else R.copy(V0);
  if(this.live)this.alive(P,dt);if(this.twist)this.twist(P);const s=this.s,L=s.leg,A=this.u.bo.value;
  if(s.wing){q0.setFromAxisAngle(ZX,this.flap||0);P[13].copy(q0);P[17].copy(q0).invert()}
  for(let j=0;j<NB;j++){const p=s.wing&&(j===13||j===17)?2:PAR[j];if(p<0){WQ[0].copy(P[0]);WP[0].set(R.x*L,s.of[0].y+(R.y-1)*L,s.of[0].z+R.z*L)}else{WQ[j].copy(WQ[p]).multiply(P[j]);WP[j].copy(s.of[j]).applyQuaternion(WQ[p]).add(WP[p]);if(this.job&&j>3&&j<10)this.reach(j,dt)}
   M0.compose(WP[j],WQ[j],j===HEAD&&this.hz||this.kd&&KID[j]||ONE);if(j===HANDR&&this.wp){if(this.aim&&this.ak>0){this.hang(this.wp,M1.copy(M0).multiply(GT).multiply(M2.makeRotationFromQuaternion(q0.identity().slerp(this.aim,this.ak))).multiply(GI))}else{this.tw+=((this.up||0)-this.tw)*Math.min(1,dt*12);this.hang(this.wp,this.tw?M1.copy(M0).multiply(GT).multiply(M2.makeRotationZ(this.tw)).multiply(GI):M0)}}if(j===HEAD&&this.hl)this.hang(this.hl,M0);M1.multiplyMatrices(M0,s.iv[j]);const m=M1.elements;for(let n=0;n<3;n++)A[j*3+n].set(m[n],m[4+n],m[8+n],m[12+n])}this.foot=Math.min(WP[12].y,WP[16].y);if(this.after)this.after(WP,WQ)}
 // An arm that reaches for a place (town.js): two bones, the elbow a little out and down. It lets go of the danced motion softly.
 reach(j,dt){const L=j<7,o=L?4:7,S=this.arm||(this.arm={}),a=S[o]||(S[o]={k:0,t:v3(),q:[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()]}),g=L?this.job.L:this.job.R,s=this.s;
  if(j===o){a.k+=((g?1:0)-a.k)*Math.min(1,dt*9);if(g){if(a.k<.05||!a.on)a.t.set(...g);else a.t.lerp(V0.set(...g),Math.min(1,dt*24));a.on=1}else if(a.k<.02)a.on=0;if(a.k<.01)return;const p=WP[j],A=s.of[j+1].length(),B=s.of[j+2].length()+.02;D0.copy(a.t).sub(p);let d=D0.length();const m=(A+B)*.985;if(d>m){D0.multiplyScalar(m/d);d=m}const c=Math.max(-1,Math.min(1,(A*A+d*d-B*B)/(2*A*d)));D0.multiplyScalar(1/d);D1.set(L?.75:-.75,-.8,-.55);D1.addScaledVector(D0,-D1.dot(D0)).normalize();D2.copy(D0).multiplyScalar(c*A).addScaledVector(D1,Math.sqrt(1-c*c)*A);D3.copy(a.t).sub(p);if(D3.length()>m)D3.setLength(m);D3.sub(D2).normalize();D2.normalize();
   const B0=s.bq||(s.bq=s.iv.map(q=>new T.Quaternion().setFromRotationMatrix(M2.copy(q).invert())));for(let i=0;i<3;i++){V0.set(0,1,0).applyQuaternion(B0[j+i]);a.q[i].setFromUnitVectors(V0,i?D3:D2).multiply(B0[j+i])}}
  if(a.k<.01)return;WQ[j].slerp(a.q[j-o],a.k<.999?a.k*a.k*(3-2*a.k):1)}
 // the lighter surface, for small figures in a crowd
 // on: 0 full, 1 lighter, 2 lightest and without its own long shadow (a round one stays)
 light(on){if(!this.mesh)return;const s=this.s,g=on>1?s.g2:on?s.g1:s.g;if(this.mesh.geometry!==g)this.mesh.geometry=g;this.sh.visible=on<2}
 sharp(on){if(this.shp===on||!this.mesh)return;this.shp=on;this.u.sp.value=on?1:0;for(const m of [this.mesh,this.wp,this.hl])if(m)cut(m,on)}
 // a shadow of light that stays behind for a moment (leaps)
 echo(c){if(!this.mesh)return;const E=this.eh||(this.eh=[]);let e=E.find(e=>!e.m.visible);if(!e){if(E.length>6)return;const u={bo:{value:this.u.bo.value.map(v=>v.clone())},c:{value:v3()},a:{value:0}};e={m:new T.Mesh(this.s.g1,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:u,vertexShader:`varying float f;${SKIN}void main(){mat4 s=skinM();vec4 w=modelMatrix*(s*vec4(position,1.));vec3 n=normalize(mat3(modelMatrix)*(mat3(s)*normal));f=1.-abs(dot(n,normalize(cameraPosition-w.xyz)));gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:'precision mediump float;uniform vec3 c;uniform float a;varying float f;void main(){float k=(.14+f*f*.95)*a;gl_FragColor=vec4(mix(c,vec3(1.),f*f*.45)*k,k*.35);}'})),u};e.m.frustumCulled=false;e.m.renderOrder=5.9;e.m.matrixAutoUpdate=false;this.scene.add(e.m);E.push(e)}
  e.m.geometry=this.s.g1;this.u.bo.value.forEach((v,i)=>e.u.bo.value[i].copy(v));this.G.updateMatrixWorld();e.m.matrix.copy(this.G.matrixWorld);e.m.matrixWorldNeedsUpdate=true;e.u.c.value.set(...c);e.u.a.value=.85;e.m.visible=true}
 fade(dt){for(const e of this.eh)if(e.m.visible&&(e.u.a.value-=dt*2.3)<=0)e.m.visible=false}
 hang(m,M){m.matrix.copy(M);if(m.o)m.matrix.multiply(m.o)}
 // small things that make a hero look alive: leaning into turns, eyes on the nearest danger (look: a direction or null)
 alive(P,dt){const S=this.al1||(this.al1={y:this.yaw,b:0,h:0,n:0});let d=this.yaw-S.y;d=Math.atan2(Math.sin(d),Math.cos(d));S.y=this.yaw;const k=Math.min(1,dt*7),run=this.cur==='run',cl=(v,m)=>Math.max(-m,Math.min(m,v));if(dt>0)S.b+=((run?cl(-d/dt*.05,.3):0)-S.b)*k;let h=0;if(this.look&&(run||this.cur==='rest'||this.cur==='idle')){h=Math.atan2(this.look[0],this.look[1])-this.yaw;h=Math.atan2(Math.sin(h),Math.cos(h));h=Math.abs(h)>2.1?0:cl(h,.85)}S.h+=(h-S.h)*Math.min(1,dt*6);P[0].multiply(q0.setFromAxisAngle(ZX,S.b));P[2].multiply(q0.setFromAxisAngle(UP,S.h*.3));P[3].multiply(q0.setFromAxisAngle(UP,S.h*.7))}
 // the cape is a weight on a spring
 cloth(x,y,z){const S=this.cs,dt=this.ldt||0;if(!S){this.cs={x,y,z,v:v3(),w:0};return}if(dt<=0)return;const s=this.u.sw.value,vx=(x-S.x)/dt,vy=(y-S.y)/dt,vz=(z-S.z)/dt,sp=Math.hypot(vx,vy,vz);S.x=x;S.y=y;S.z=z;if(sp>45){S.v.set(0,0,0);return}const m=Math.min(1,11/(sp+.01))*.062;V0.set(-vx*m,-vy*m*.8+Math.min(.3,sp*.022),-vz*m);const n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(let i=0;i<n;i++){S.v.x+=((V0.x-s.x)*110-S.v.x*9)*h;S.v.y+=((V0.y-s.y)*110-S.v.y*9)*h;S.v.z+=((V0.z-s.z)*110-S.v.z*9)*h;s.x+=S.v.x*h;s.y+=S.v.y*h;s.z+=S.v.z*h}s.w=(s.w+dt*(2.2+Math.min(9,sp)*1.25))%6283.185}
 // the same calls as a drawn figure
 place(x,y,z,sx=1,sy=1){if(this.live)this.cloth(x,y,z);const H=this.h*this.k;this.G.position.set(x,y,z);this.G.scale.set(H*sx,H*sy*TALL,H*sx);this.G.rotation.set(0,this.yaw,0);this.u.fy.value=y}
 face(x,z,k=1){const a=Math.atan2(x,z);let d=a-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*k}
 frame(){}flow(){}ghost(){return this}set(){}
 through(){this.u.nr.value=1;return this} // this phone's own hero is never hidden by trees, walls or effects
 kill(){this.dead=1;if(this.tr)this.tr.kill();if(this.eh)for(const e of this.eh){e.m.removeFromParent();e.m.material.dispose()}this.G.removeFromParent();this.mat.dispose();this.shm.dispose();for(const k of ['wp','hl','ex'])if(this[k])this[k].material.dispose()}}
Body.prototype.len=function(){return moves&&moves[this.cur]?moves[this.cur].t:1};
// what each hero holds: how long it is and where the hand grips it (parts of its length)
const HOLD={sword:[.66,.1],staff:[.84,.42],flask:[.24,.45],sling:[.36,.2],bow:[.85,.5],gun:[.52,.18]},ROT={bow:[0,Math.PI/2,0]};
const hexRamp=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16));return[c.map(v=>v*.22),c.map(v=>v*.72),c.map(v=>v*.6+100)]};
const tier=it=>it?Math.min(3,it.q):-1,holds={};
export const grip=w=>holds[w]||(holds[w]=(([L,g],r)=>new T.Matrix4().makeTranslation(0,.062,-.012).multiply(new T.Matrix4().makeRotationZ(Math.PI/2)).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r))).multiply(new T.Matrix4().makeScale(L,L,L)).multiply(new T.Matrix4().makeScale(1,1,w==='gun'||w==='flask'?.8:.6)).multiply(new T.Matrix4().makeTranslation(0,-g,0)))(HOLD[w],ROT[w]||[0,0,0]));
// a proud stance for pictures: the knees nearly straight, the feet as flat as before
const I0=new T.Quaternion(),K0=new T.Quaternion(),K1=new T.Quaternion();export const proud=(P,a=1)=>{for(const j of [11,15]){K0.copy(I0).slerp(P[j],1-.7*a);K1.copy(P[j]).multiply(P[j].copy(K0).invert());P[j].copy(K0);K1.slerp(I0,.5);P[j-1].multiply(K1);P[j+1].premultiply(K1)}};
export function look(h,eq){const q=tier(eq.weapon);return{kid:1,body:h.id+Math.max(0,tier(eq.armor)),weapon:q>=0?'w_'+h.id+q:null,hold:grip(h.wi),helm:null,cap:CAP[tier(eq.helm)],head:HEADS[h.id],gloves:tier(eq.gloves),boots:tier(eq.boots),band:hexRamp(h.col)}}
// People of the land. They look around, walk where the story takes them and turn as they go, without being told: place() sees that they moved.
export const FOLK=new Set(['n0','n1','n2','n3','n4','r0','r1','r10','r11','r12','r13','r14','r15','r17','r18','r19','r2','r20','r21','r22','r23','r24','r26','r3','r4','r5','r6','r7','r8','r9']);
// lo: 1 on Low and Medium, where people and heroes use their lighter surface
export const DETAIL={lo:0};
export class Folk extends Body{
 constructor(scene,id,h){super(scene,h*1.27);this.want=0;this.yaw=Math.atan2(-UX,-UZ);this.lt0=U.uT.value;this.px=1e9;this.pz=0;this.v=0;this.ph=Math.random()*3;this.wear({body:id,key:0}).then(()=>{if(!this.dead){this.play('rest',{t:Math.random()});this.tick(.01)}}).catch(e=>console.error(e))}
 frame(f,dir=1){this.dir=dir}
 after(P,Q){if(this.job&&this.hands)this.hands(this,P,Q)}
 twist(P){const j=this.job;if(!j)return;const k=Math.min(1,.12);this.bow=(this.bow||0)+((j.bow||0)-(this.bow||0))*k;this.sp1=(this.sp1||0)+((j.spin||0)-(this.sp1||0))*k;bend(P,1,this.bow*.6);bend(P,2,this.bow*.4);P[1].multiply(QX.setFromAxisAngle(YX,this.sp1));this.nd=(this.nd||0)+((j.nod||0)-(this.nd||0))*k;P[3].multiply(QX.setFromAxisAngle(YX,this.hd1||0));bend(P,3,this.nd-this.bow*.35)}
 place(x,y,z,sx=1,sy=1){const t=U.uT.value,dt=Math.min(.1,Math.max(0,t-this.lt0));this.lt0=t;const dx=x-this.px,dz=z-this.pz,d=Math.hypot(dx,dz),far=d>3;this.px=x;this.pz=z;if(dt>0){this.v+=((far?0:d/dt)-this.v)*Math.min(1,dt*9);
  const go=this.v>.5;if(go&&d>.002)this.face(dx,dz,Math.min(1,dt*9));else if(!go&&this.yawTo!==undefined)this.face(Math.sin(this.yawTo),Math.cos(this.yawTo),Math.min(1,dt*6));else if(!go){const a=this.dir<0?-.55:.55;this.face(-UX*Math.cos(a)+RX*Math.sin(a),-UZ*Math.cos(a)+RZ*Math.sin(a),Math.min(1,dt*4))}
  if(this.mesh){if(go)this.play(this.v>5?'run':'walk',{sp:this.v/(this.v>5?7.2:3.1)*(3.6/this.h)});else this.play(this.act||'rest',{sp:.9});this.tick(dt)}}
  this.light(DETAIL.lo);super.place(x,0,z,sx,sx<1?sx:1)}}

// Monsters. w walk, i stand, a the ways to strike (the blow lands at 42% of the motion), b how far the back is bent, wp what the hand holds
const claws=['claw','claw2'];
const FI={bangkay:{w:'zwalk',i:'zidle',a:claws,b:.16},busaw:{w:'zwalk',i:'zidle',a:claws,b:.3},aswang:{a:['leap','claw2'],b:.42},tiyanak:{a:['leap','claw2'],b:.22},tiktik:{a:['leap','claw2'],b:.3},
 tikbalang:{a:['claw2','smash'],b:.14},siyokoy:{a:claws,b:.24},kapre:{w:'zwalk',a:['smash'],b:.2},higante:{w:'zwalk',a:['smash'],b:.16},bungisngis:{w:'zwalk',a:['smash'],b:.18},batibat:{w:'zwalk',a:['smash'],b:.1},pugot:{w:'zwalk',a:['smash','claw'],b:.08},
 kalansay:{i:'idle',a:['a1','a2','a3'],b:.08,wp:'w_yohann0'},kapitan:{i:'idle',a:['a1','a2','stab'],b:.04,wp:'w_yohann0'},whitelady:{a:['cast'],b:.05},mangkukulam:{a:['cast'],b:.18,wp:'w_zaina0',up:1.35},nuno:{a:['cast'],b:.1,wp:'w_amirah0',up:1.35},
 manananggal:{a:['leap','claw2'],b:.12},laugher:{w:'zwalk',a:['smash','claw2'],b:.2},bellman:{w:'zwalk',i:'zidle',a:['smash'],b:.24},sarangay:{a:['smash','claw2'],b:.12},nameless:{a:['cast'],b:.06},suneater:{w:'zwalk',a:['smash','claw2'],b:.16},needle:{a:['cast','claw2'],b:.2}};
export const FIENDS=new Set(['aswang','bakunawa','bangkay','batibat','bellman','bungisngis','busaw','centaur','higante','hunger','kalansay','kapitan','kapre','laugher','manananggal','mangkukulam','nameless','needle','nuno','pugot','santelmo','sarangay','sigbin','siyokoy','suneater','tikbalang','tiktik','tiyanak','whitelady']),FIEND=FI;
const wpk=n=>n&&n.startsWith('w_yohann')?'sword':'staff',ready0={};
// true when the monster can be shown; the first call starts to fetch it
export function fiendReady(k){const r=ready0[k];if(r!==undefined)return r===1;ready0[k]=0;const n='m_'+k,w=FI[k].wp;Promise.all([shape(n),skin(n),w&&shape(w),w&&skin(w),loadMoves()]).then(()=>ready0[k]=1).catch(e=>{console.error(e);delete ready0[k]});return false}
const cl1=v=>Math.max(0,Math.min(1,v)),QX=new T.Quaternion(),YX=new T.Vector3(0,1,0),bend=(P,j,a)=>P[j].multiply(QX.setFromAxisAngle(XX,a));
const lance=([L,g])=>new T.Matrix4().makeTranslation(0,-.05,.01).multiply(new T.Matrix4().makeScale(L,L,L)).multiply(new T.Matrix4().makeTranslation(0,-g,0));
export class Fiend extends Body{
 constructor(scene,k,h,fly){super(scene,h*1.16);this.f=FI[k];this.hz=new T.Vector3().setScalar(h<4?1.2:1.1);this.fly=fly;this.u.rim.value.set(.1,.08,.11);this.n=Math.random()*9|0;this.bk=this.f.b;this.ph=Math.random()*6;const w=this.f.wp;this.wear({body:'m_'+k,key:-1,weapon:w||null,hold:w?this.f.hold?lance(this.f.hold):grip(wpk(w)):null}).then(()=>{if(!this.dead&&!this.cur){this.play('rest',{t:Math.random()});this.tick(.01)}}).catch(e=>console.error(e))}
 twist(P){const b=this.bk;bend(P,1,b);bend(P,2,b*.4);bend(P,3,-b*1.3-.38+(this.hd||0));if(this.fly){bend(P,0,this.tl||0);bend(P,10,.15);bend(P,14,.15)}}
 // a little wider, so that small ones do not look thin from above
 place(x,y,z,sx=1,sy=1){super.place(x,y,z,sx*1.13,sy)}
 // e: the monster of the game, mv: how fast it goes (0..1), ds: seconds since the last picture, t: the clock
 act(e,dt,mv,t){const f=this.f,st=e.st,L=()=>this.len();let want=f.b,hd=0,tl=0,sp=0;
  if(st==='wind'||st==='hit'&&!this.at0){if(this.st0!=='wind')this.at0=f.a[this.n++%f.a.length]}
  if(st==='wind'){const q=cl1(e.t/e.wt);this.play(this.at0,{loop:false,sp:0,fade:.12});this.ct=(1-(1-q)*(1-q))*.36*L()+Math.sin(t*46)*.006*q;want*=.75;hd=-.12*q}
  else if(st==='hit'){const q=cl1(e.t/e.ht);if(e.go&&e.m.ai==='charge'){this.play('run2',{sp:2.1,fade:.06});want=f.b+.45}else{this.play(this.at0,{loop:false,sp:0,fade:.05});this.ct=(.36+.5*(1-(1-q)*(1-q)))*L()}want+=.12;tl=.3}
  else if(st==='hurt'){this.play('hit',{loop:false,sp:0,fade:.04});this.ct=cl1(e.t/.24)*.8*L();want*=.3}
  else if(mv&&!this.fly){const v=e.sp*mv*(e.slow>0?.45:1),k=3.6/this.h;if(v*k>3.6)this.play('run2',{sp:v/6.6*k,fade:.16});else this.play(f.w||'walk',{sp:Math.max(.55,v/(f.w?2.1:2.9)*k),fade:.16})}
  else{this.play(this.fly?'zidle':e.agro?f.i||'idle':f.i||'rest',{sp:.9,fade:.22});if(mv)tl=.38}
  this.at1=st;if(st!=='wind'&&st!=='hit')this.at0=null;this.st0=st;const k=Math.min(1,dt*10);this.bk+=(want-this.bk)*k;this.hd=(this.hd||0)+(hd-(this.hd||0))*k;this.tl=(this.tl||0)+(tl-(this.tl||0))*k;
  this.wave(t,mv||st==='hit'?1:.55);this.up=f.up&&st!=='wind'&&st!=='hit'?f.up:0;this.face(e.fx,e.fz,1);this.tick(dt)}
 wave(t,k){this.flap=this.s&&this.s.wing?.12+Math.sin(t*(this.fly?9:5)+this.ph)*(this.fly?.42:.2)*k:0}
 // pulled up by its own spirit (up), then thrown down; the body stays lying
 end(e,dt,up,t){const k=Math.min(1,dt*8);if(up){this.play('hit',{loop:false,sp:0,fade:.2});this.ct=.42*this.len();this.bk+=(-.42-this.bk)*k;this.hd=(this.hd||0)+(-.35-(this.hd||0))*k}
  else{if(this.cur!=='die'&&this.cur!=='die2'){const n=this.n%2?'die':'die2';this.play(n,{loop:false,fade:.1,sp:n==='die'?1.5:2.6})}this.bk+=(0-this.bk)*k;this.hd=(this.hd||0)*(1-k)}
  this.tl=(this.tl||0)*(1-k);this.up=0;this.flap=(this.flap||0)*(1-k*.4);this.tick(dt)}}
// Monsters that are not shaped like people: four legs, coils, a tail of fire. Their bones (tools/m3d/beasts.json) are moved here by sums, not by recorded motions.
// o: what the body is doing right now, every number runs softly between 0 and 1: g walks, w gathers for a blow, h strikes, u is hurt, d is dead, l is lifted; ph is the clock of the steps
const EU=new T.Euler(),PI=Math.PI,sn=Math.sin,cs=Math.cos,pos=v=>v>0?v:0;
const four=(E,o,f,h,A,B)=>{const g=o.g,s=o.ph;for(const [j,a] of [[10,0],[12,f]]){E[j][0]+=g*(.08-A*sn(s+a));E[j+1][0]+=g*1.15*pos(cs(s+a))}for(const [j,a] of [[14,h],[16,h+f]]){E[j][0]+=g*(-.04-B*sn(s+a));E[j+1][0]+=g*.75*pos(cs(s+a))}};
// lying on the side: d turns it over, y how high the hips stand, r half as thick as the body
const fall=(E,o,R,y,r)=>{const d=o.d;if(d<=0)return;E[0][2]+=1.5*d*o.sd;R[1]-=(y-r)*d;const k=sn(Math.min(1,d)*PI)*.25;E[10][0]+=-.5*d-k;E[11][0]+=.9*d;E[12][0]+=.25*d+k;E[13][0]+=.5*d;E[14][0]+=.45*d+k;E[15][0]+=.3*d;E[16][0]+=-.35*d-k;E[17][0]+=.55*d};
const POSE={
 centaur(E,o,t,R){const {g,w,h,u,l}=o,b=sn(t*1.7+o.p0),s=o.ph;R[1]+=.02*g*sn(s*2+.6)+.003*b;E[0][0]+=.07*g*sn(s+.5)-.66*w+.1*h-.3*l;E[1][0]+=-.05*g*sn(s+.5);four(E,o,.6,2.9,.62,.55);
  E[10][0]-=.95*w+.3*l;E[11][0]+=1.6*w+.5*l;E[12][0]-=.6*w+.15*l*sn(t*9);E[13][0]+=1.25*w+.4*l;E[14][0]+=.66*w+.2*l*sn(t*8);E[16][0]+=.62*w-.2*l*sn(t*8);E[15][0]-=.08*w;E[17][0]-=.08*w;
  E[2][0]+=.1*g+.02*b+.3*w+.34*h-.35*u;E[2][1]+=.1*sn(t*.7+o.p0)*(1-g)-.35*w+.35*h;E[3][0]+=.12*w-.1*h-.25*u+.05;E[3][1]+=.25*sn(t*.5+o.p0)*(1-g)*(1-w)+.3*w-.3*h;
  E[4][0]+=-.25-.35*g-.5*w+.7*h;E[4][2]+=.16+.25*w;E[5][0]+=-.55-.5*g;E[7][0]+=-.28-1.15*w-1.05*h-.35*o.c;E[7][2]+=-.18-.2*w;E[8][0]+=-1.05+.25*w+.85*h;
  E[6][0]+=.2+.65*g+.5*w+.05*sn(t*2);E[6][2]+=.13*sn(t*1.5+o.p0);fall(E,o,R,.5,.13);E[2][0]+=.25*o.d;E[3][0]+=.2*o.d;
  E[9][0]+=.12+.5*g+.9*w+1.45*h+1.0*o.c-(E[0][0]+E[1][0]+E[2][0]+E[7][0]+E[8][0])*(1-.7*o.d)},
 sigbin(E,o,t,R){const {g,w,h,u,l}=o,b=sn(t*2.3+o.p0),s=o.ph,sh=sn(t*44)*w;R[1]+=.05*g*sn(s+.9)-.1*w+.004*b;E[0][0]+=.14*g*sn(s)+.06*w-.25*l-.12*h;E[1][0]+=-.24*g*sn(s)+.03*b+.12*w;four(E,o,.35,3.0,.8,.75);
  E[10][0]-=.35*w+.95*h+.3*l;E[12][0]-=.35*w+1.05*h+.3*l;E[11][0]+=.42*w+.15*h+.5*l;E[13][0]+=.42*w+.15*h+.5*l;E[14][0]+=-.34*w+.8*h+.35*l*sn(t*8);E[16][0]+=-.34*w+.9*h-.35*l*sn(t*8);E[15][0]+=.42*w+.1*h;E[17][0]+=.42*w+.1*h;
  E[2][0]+=.16+.05*b-.1*g+.22*w-.55*h-.4*u-.2*l;E[2][1]+=.3*sn(t*.8+o.p0)*(1-g)*(1-w)+.03*sh;E[3][0]+=-.2-.2*w+.22*h-.2*u;E[3][2]+=.12*sn(t*1.1+o.p0)*(1-g)+.05*sh;
  E[4][0]+=.1+.45*g+.3*w+.4*h;E[4][1]+=.3*sn(t*(3+5*g)+o.p0);E[5][0]+=.1+.2*g;E[5][1]+=.4*sn(t*(3+5*g)+o.p0-.9);fall(E,o,R,.63,.13);E[2][0]+=.1*o.d},
 // the great serpent: the coil stays, the neck (1 to 4), the head (5) and the jaw (6) do the work; 7 is the end of the tail
 bakunawa(E,o,t,R){const {g,w,h,u,l,d}=o,a=1-d,p=o.p0,s=o.ph,q=(k,f=1.15)=>sn(t*f+p-k)*a;R[1]+=.006*q(0);E[0][1]+=.13*g*sn(s*.5)-.10*w*o.sd+.12*h*o.sd;E[7][1]+=.16*sn(t*1.7+p)*a+.25*g*sn(s*.5-1)-.5*u;
  E[1][0]+=-.03+.03*q(0)+.14*g-.34*w+.78*h-.3*u-.18*l;E[1][2]+=.06*q(.4)+.08*g*sn(s*.5);E[2][0]+=.05*q(.8)-.26*w+.42*h-.2*u-.1*l;E[2][2]+=.08*q(1.1)-.1*g*sn(s*.5-.6);E[3][0]+=.05*q(1.6)+.12*w-.1*h-.12*u;E[3][2]+=.08*q(1.8)+.1*l*sn(t*9);E[4][0]+=.04*q(2.2)+.3*w-.42*h+.1*u;E[4][1]+=.12*q(1,.6);
  E[5][0]+=.05*q(2.6)+.2*w-.42*h-.3*u-.25*l;E[5][1]+=.16*q(1.4,.6)+.05*sn(t*38)*w;E[5][2]+=.05*q(2)+.08*sn(t*30)*u;E[6][0]+=.06+.05*q(3,2.1)+.34*w+.3*h*(1-h)*4+.4*u+.45*l+.4*d;
  if(d>0){const z=o.sd,k=sn(Math.min(1,d)*PI)*.2;E[1][2]+=.95*d*z;E[1][0]+=.3*d-k;E[2][2]+=.42*d*z;E[3][2]+=.1*d*z;E[3][0]+=.15*d;E[4][2]+=.05*d*z;E[4][0]+=.2*d;E[5][2]+=-.35*d*z;E[5][0]+=.1*d;R[1]-=.015*d}},
 // three heads on one body: every neck (3-4, 6-7, 9-10) goes its own way; 12 to 15 are the wings
 hunger(E,o,t,R){const {g,w,h,u,l,d}=o,a=1-d,p=o.p0,s=o.ph,q=(k,f=1.1)=>sn(t*f+p-k)*a,fl=sn(t*(1.9+2.6*g+3*l)+p)*a;R[1]+=.008*q(0);E[0][1]+=.1*g*sn(s*.5)+.09*h*o.sd-.08*w*o.sd;
  E[1][0]+=.02*q(0)+.12*g-.2*w+.42*h-.2*u-.1*l;E[1][2]+=.04*q(.5)+.05*g*sn(s*.5);E[2][0]+=.02*q(.7)-.16*w+.3*h-.15*u;
  for(const [j,k,sd,b] of [[3,0,0,0],[6,1.9,1,.12],[9,3.7,-1,.22]]){const H=Math.max(0,h*(1.25-b)-b*.4),W=w*(1-b*.4);E[j][0]+=.07*q(k)-.3*W+.5*H-.25*u+.12*l*sn(t*8+k);E[j][2]+=.09*q(k+.8,.9)-.10*sd*w+.08*sd*h;E[j+1][0]+=.08*q(k+1)+.1*W+.1*H-.15*u;E[j+1][1]+=.14*q(k+.5,.7);E[j+2][0]+=.08*q(k+1.6)+.26*W-.5*H+.2*u-.3*l;E[j+2][1]+=.2*q(k+1.2,.65)+.06*sn(t*36+k)*w;
   E[j][0]+=.5*d;E[j+1][0]+=.35*d;E[j+2][0]+=.35*d;E[j][2]-=.35*sd*d}
  for(const [j,z] of [[12,1],[14,-1]]){E[j][2]+=z*(.05+.17*fl+.42*w-.35*h+.3*l-.75*d);E[j][1]+=z*(.1*fl+.3*w-.45*h+.5*d);E[j+1][2]+=z*(.1*sn(t*(1.9+2.6*g+3*l)+p-.9)*a+.3*w-.15*h-.5*d);E[j+1][1]+=z*(.2*h+.4*d)}
  if(d>0){const z=o.sd,k=sn(Math.min(1,d)*PI)*.2;E[1][0]+=.85*d-k;E[1][2]+=.35*d*z;E[2][0]+=.35*d;R[1]-=.01*d}},
 // a soul of fire: arms like a man, below the waist only a tail of flame (10 to 13); 14 is the tip of the fire on its head
 santelmo(E,o,t,R){const {g,w,h,u,l,d}=o,p=o.p0,b=sn(t*1.9+p),f=(k,v=5.2)=>sn(t*v+p-k);R[1]+=.02*b*(1-d);E[0][0]+=.1+.34*g-.25*w+.35*h-.3*u;E[0][2]+=.05*sn(t*1.1+p);E[1][0]+=.06*b-.2*w+.3*h-.2*u-.25*l;E[1][1]+=-.3*w*o.sd+.35*h*o.sd;E[2][0]+=-.1*g;E[3][0]+=-.1-.2*g+.1*w-.3*h-.25*l;E[3][1]+=.2*sn(t*.7+p)*(1-g);E[3][2]+=.1*sn(t*1.3+p)+.06*f(0,31)*w;
  for(const [j,z] of [[4,1],[7,-1]]){E[j][0]+=.1*sn(t*1.6+p+z)+.35*g-.9*w-1.0*h-.4*l;E[j][2]+=z*(.18+.08*b+.75*w-.45*h+.7*l);E[j+1][0]+=-.35-.2*g-.7*w+.35*h-.3*l;E[j+2][0]+=-.2-.3*w+.4*h+.1*f(z,3)}
  const a=1-.6*d;E[10][0]+=.12+.55*g-.2*w+.25*h;E[10][2]+=.12*f(0)*a;E[11][0]+=.06+.25*g+.08*f(1,3.7)*a;E[11][2]+=.24*f(.9)*a;E[12][0]+=.2*g+.1*f(2,3.7)*a;E[12][2]+=.34*f(1.8)*a;E[13][2]+=.45*f(2.7)*a;E[14][2]+=.3*f(.5,7)*a;E[14][0]+=-.1-.5*g+.2*f(1.4,8.3)*a;
  if(d>0){const z=o.sd;E[0][0]+=1.35*d;R[1]-=.36*d;E[1][0]+=.1*d;E[1][2]+=.15*d*z;E[4][0]-=1.1*d;E[7][0]-=1.4*d;E[4][2]+=.5*d;E[7][2]-=.3*d;E[3][1]+=.7*d*z;E[10][0]-=.1*d}}};
FI.centaur={z:.95,a:claws,b:0,wp:'w_spear',hold:[1.12,.4],st:.95};FI.sigbin={z:.7,a:claws,b:0,st:.95};FI.bakunawa={z:1,a:claws,b:0,st:1.4,hd:5};FI.santelmo={z:1,a:claws,b:0,st:1};FI.hunger={z:1,a:claws,b:0,st:1.4,hd:5};
export class Beast extends Fiend{
 constructor(scene,k,h,fly){super(scene,k,h*FI[k].z,fly);this.k0=k;this.jh=FI[k].hd||HEAD;this.hz.setScalar(1.08);this.o={g:0,w:0,h:0,u:0,d:0,l:0,c:0,ph:Math.random()*6,p0:Math.random()*6,sd:Math.random()<.5?1:-1};this.E=Array.from({length:NB},()=>[0,0,0]);this.R0=[0,0,0]}
 play(){}
 tick(dt){const s=this.s;if(!this.mesh||!s.par)return;const E=this.E,R=this.R0,A=this.u.bo.value;for(const e of E)e[0]=e[1]=e[2]=0;R[0]=R[1]=R[2]=0;POSE[this.k0](E,this.o,this.tm||0,R);
  for(let j=0;j<NB;j++){const p=s.par[j];q0.setFromEuler(EU.set(E[j][0],E[j][1],E[j][2],'YXZ'));if(p<0){WQ[j].copy(q0);WP[j].copy(s.of[j]);WP[j].x+=R[0];WP[j].y+=R[1];WP[j].z+=R[2]}else{WQ[j].copy(WQ[p]).multiply(q0);WP[j].copy(s.of[j]).applyQuaternion(WQ[p]).add(WP[p])}
   M0.compose(WP[j],WQ[j],j===this.jh&&this.hz||ONE);if(j===HANDR&&this.wp)this.hang(this.wp,M0);M1.multiplyMatrices(M0,s.iv[j]);const m=M1.elements;for(let n=0;n<3;n++)A[j*3+n].set(m[n],m[4+n],m[8+n],m[12+n])}}
 act(e,dt,mv,t){const o=this.o,st=e.st,k=v=>Math.min(1,dt*v),q=cl1(e.t/(st==='wind'?e.wt:e.ht)),v=st==='hit'&&e.go?Math.hypot(e.go[0],e.go[1]):mv?e.sp*mv*(e.slow>0?.45:1):0;this.tm=t+this.ph;
  const w=st==='wind'?1-(1-q)*(1-q):0,h=st==='hit'?q<.16?q/.16:1-Math.pow((q-.16)/.84,2):0;o.w+=(w-o.w)*k(st==='wind'?18:13);o.h+=(h-o.h)*k(24);o.u+=((st==='hurt'?1-q:0)-o.u)*k(22);o.c+=((e.go?1:0)-o.c)*k(14);o.g+=(Math.min(1,v/3.4)-o.g)*k(9);o.l*=1-k(8);o.d*=1-k(8);
  o.ph+=dt*Math.min(21,PI*2*v/(this.h*(FI[this.k0].st||.9)));this.face(e.fx,e.fz,1);this.tick(dt)}
 end(e,dt,up,t){const o=this.o,k=v=>Math.min(1,dt*v);this.tm=(this.tm||0)+dt;for(const n of ['g','w','h','u','c'])o[n]*=1-k(7);if(up){o.l+=(1-o.l)*k(6)}else{o.l*=1-k(9);o.dv=Math.min(5,(o.dv||.4)+dt*11);o.d=Math.min(1,o.d+o.dv*dt);if(o.d>=1&&!o.b1){o.b1=1}}this.tick(dt)}}
export const fiend=(s,k,h,f)=>new(FI[k].z?Beast:Fiend)(s,k,h,f);
