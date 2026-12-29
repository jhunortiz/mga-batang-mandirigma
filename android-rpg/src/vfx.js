// Drawn by mathematics instead of pictures: blades of light that sweep, walls of energy that rise, bursts, and the trail behind a weapon.
// Everything of one kind is one draw call. All patterns come from one small tiling noise picture, so a phone reads two texels per dot.
import * as T from 'three';
const R=Math.random,rr=(a,b)=>a+R()*(b-a);let show=1,N0,scene;export const noise=()=>N0;export const setShow=k=>{show=k};
function mkNoise(){const N=128,d=new Uint8Array(N*N*4),oct=(f,s)=>{const g=[];for(let i=0;i<f*f;i++)g.push(R());return(x,y)=>{const u=x*f/N,v=y*f/N,a=u|0,b=v|0,s=t=>t*t*(3-2*t),p=s(u-a),q=s(v-b),G=(i,j)=>g[(j%f)*f+i%f];return(G(a,b)*(1-p)+G(a+1,b)*p)*(1-q)+(G(a,b+1)*(1-p)+G(a+1,b+1)*p)*q}};
 const A=[4,8,16,32].map(f=>oct(f)),B=[8,16,32,64].map(f=>oct(f));for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,f=l=>l[0](x,y)*.5+l[1](x,y)*.27+l[2](x,y)*.15+l[3](x,y)*.08,a=f(A),b=1-Math.abs(f(B)*2-1);d[i]=Math.max(0,Math.min(255,(a-.5)*430+128));d[i+1]=Math.max(0,Math.min(255,(b-.55)*560));d[i+2]=R()*255;d[i+3]=255}
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const BLEND={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
// colour of heat h: deep, the hero's colour, then nearly white; c is that colour
const HOT='vec3 hot(vec3 c,float h){vec3 d=c*c*vec3(.55,.42,.6);return mix(mix(d,c,smoothstep(.1,.55,h)),mix(c,vec3(1.),.66),smoothstep(.6,1.05,h))*(.35+h*1.05);}';
export class Many{
 constructor(scene,n,geo,vs,fs,order,noise,opt={}){this.n=n;this.a=[];const g=new T.InstancedBufferGeometry();g.index=geo.index;g.setAttribute('position',geo.attributes.position);g.setAttribute('uv',geo.attributes.uv);this.B=['iP','iA','iB','iC'].map(k=>{const b=new T.InstancedBufferAttribute(new Float32Array(n*4),4);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);return b});this.g=g;g.instanceCount=0;
  this.m=new T.Mesh(g,new T.ShaderMaterial({...BLEND,...opt,uniforms:{no:{value:noise},...opt.uniforms},vertexShader:'attribute vec4 iP,iA,iB,iC;varying vec2 vU;varying vec4 vC,vB;varying float vA;'+vs,fragmentShader:'precision highp float;uniform sampler2D no;varying vec2 vU;varying vec4 vC,vB;varying float vA;'+HOT+fs}));this.m.frustumCulled=false;this.m.renderOrder=order;this.m.layers.enable(1);scene.add(this.m)}
 add(o){o.age=0;if(this.a.length>=this.n)this.a.shift();this.a.push(o);return o}
 draw(put){const A=this.a,j=Math.min(this.n,A.length);for(let i=0;i<j;i++)put(this.B,i*4,A[i]);this.g.instanceCount=j;this.m.visible=j>0;if(j)for(const b of this.B){b.clearUpdateRanges();b.addUpdateRange(0,j*4);b.needsUpdate=true}}
 tick(dt,put){const A=this.a;let j=0;for(const o of A){o.age+=dt;if(o.age>=o.l)continue;A[j]=o;if(o.vx){o.x+=o.vx*dt;o.z+=o.vz*dt}const k=Math.max(0,o.age/o.l);put(this.B,j*4,o,k);j++}A.length=j;this.g.instanceCount=j;this.m.visible=j>0;if(j)for(const b of this.B){b.clearUpdateRanges();b.addUpdateRange(0,j*4);b.needsUpdate=true}}}
let arcs,walls,puffs;
export function init(s){scene=s;const noise=N0=mkNoise();
 // a blade: iP middle, tilt; iA inner, outer radius, direction, half sweep; iB progress, seed, side, stays (1 = whole at once)
 arcs=new Many(s,40,new T.PlaneGeometry(1,1,28,1),`void main(){float u=uv.x*2.-1.,a=u*iA.w*iB.z,r=mix(iA.x,iA.y,uv.y);float th=1.-u*u;r=mix(mix(iA.x,iA.y,.72),r,.25+.75*sqrt(max(th,0.)));vec3 q=vec3(cos(a)*r,0.,sin(a)*r);float c=cos(iP.w),s=sin(iP.w);q=vec3(q.x,-q.z*s,q.z*c);c=cos(iA.z);s=sin(iA.z);vec3 p=iP.xyz+vec3(q.x*c-q.z*s,q.y,q.x*s+q.z*c);vU=uv;vC=iC;vB=iB;vA=iA.w*(iA.x+iA.y)*.5;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 `void main(){float k=vB.x,u=vU.x,v=vU.y;float hd=vB.w>.5?1.2:min(1.2,k*2.9),tl=vB.w>.5?-.2:max(-.25,k*1.75-.62);float on=smoothstep(hd,hd-.05,u)*smoothstep(tl,tl+.42,u);
  vec2 q=vec2(u*vA*.16-k*.75+vB.y,v*.5+vB.y*3.);float n=texture2D(no,q).r,w=texture2D(no,vec2(u*vA*.05-k*.5+vB.y,v*2.2)).g;
  float edge=smoothstep(.0,.35,v)*smoothstep(1.,.93,v),rim=smoothstep(.72,.9,v)*smoothstep(1.,.95,v),lead=smoothstep(hd-.22,hd-.04,u)*step(u,hd);
  float cut=smoothstep(0.,.3,n+v*.75+.35-k*1.25-(1.-on)*1.2);float h=(rim*1.05+w*.55*edge*(.35+v)+n*.32*v+lead*.6*edge)*on*cut;h*=smoothstep(1.,.55,k);
  float a=clamp(h*1.25,0.,1.)*vC.a;if(a<.01)discard;gl_FragColor=vec4(hot(vC.rgb,h)*a*1.25,a*.5);}`,7.4,noise);
 // a wall of light around a place: iP middle; iA radius at the foot, at the top, height, turn; iB progress, seed, how torn, streaks
 walls=new Many(s,26,new T.PlaneGeometry(1,1,30,1),`void main(){float a=uv.x*6.28318+iA.w,r=mix(iA.x,iA.y,uv.y);vec3 p=iP.xyz+vec3(cos(a)*r,uv.y*iA.z,sin(a)*r);vU=uv;vC=iC;vB=iB;vA=iA.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 `void main(){float k=vB.x,v=vU.y,x=vU.x*max(2.,floor(vA*1.1+.5));float n=texture2D(no,vec2(x*.5+vB.y,v*.34-k*.8)).r,w=texture2D(no,vec2(x+vB.y,v*.12-k*.55)).g;
  float top=1.-v,h=(pow(top,2.2)*.75+w*top*.95+n*.35*top)*smoothstep(-.1,.35,n+top*.9-.45-k*.95)+smoothstep(.09,.0,v)*.6;h*=smoothstep(1.,.45,k)*smoothstep(0.,.06,k)*step(v,.995);
  float a=clamp(h*1.1,0.,1.)*vC.a;if(a<.01)discard;gl_FragColor=vec4(hot(vC.rgb,h)*a*1.15,a*.42);}`,7.3,noise);
 // a burst that faces the camera: iP middle; iA width, height, turn, kind (0 rays of a blow, 1 ball of tearing energy); iB progress, seed
 puffs=new Many(s,44,new T.PlaneGeometry(1,1),`void main(){vec2 q=position.xy*iA.xy;float c=cos(iA.z),s=sin(iA.z);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 p=iP.xyz+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*q.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*q.y;vU=uv;vC=iC;vB=iB;vA=iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 `void main(){vec2 p=vU*2.-1.;float k=vB.x,r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)*.159155,e=1.-pow(1.-k,3.),h;
  if(vA<.5){float n=texture2D(no,vec2(a*2.,vB.y)).r,m=texture2D(no,vec2(a*5.,vB.y+.37)).b,L=(.25+.75*n)*(.45+.55*e);h=smoothstep(L,L*.15,r)*smoothstep(.35,.75,n+m*.22)*smoothstep(e*.75-.3,e*.75,r)*1.3+smoothstep(.34,.0,r)*(1.-e)*1.5;h*=1.-k*k;}
  else{float n=texture2D(no,vec2(a*2.,r*.5-e*.55+vB.y)).r,w=texture2D(no,p*.32+vB.y+k*.13).g,R0=.3+.62*e;h=(smoothstep(R0,R0-.42,r)*(.3+n*.9)+w*smoothstep(R0+.05,R0-.2,r)*.8)*smoothstep(-.1,.3,n+.6-k*1.5-r*.3*k);h+=smoothstep(.3,0.,r)*(1.-k)*.8;h*=smoothstep(1.,.5,k);}
  h*=smoothstep(1.,.8,r);float A=clamp(h*1.15,0.,1.)*vC.a;if(A<.01)discard;gl_FragColor=vec4(hot(vC.rgb,h)*A*1.2,A*.45);}`,7.5,noise)}
// o: x y z, a (direction), r (reach), in (inner part of the reach), w (half sweep), tilt, side, l, vx vz, keep
export const slash=o=>arcs.add({y:1.35,w:1.35,tilt:0,side:1,l:.3,al:1,in:.42,s:R(),...o});
export const wall=o=>walls.add({y:.05,h:3,top:1.12,gw:.35,l:.6,al:.9,t:R()*6,sp:1,s:R(),...o});
export const puff=o=>puffs.add({w:2,gw:.3,k:0,l:.22,al:1,t:R()*6,s:R(),...o});
// ---------- waves that bend the picture (post.js reads them) ----------
export const waves=[];export const wave=(x,y,z,s=1)=>{if(show<.75)return;if(waves.length>2)waves.shift();waves.push({x,y,z,s,k:0})};
// ---------- the trail behind a weapon ----------
const LEN=16,P0=new T.Vector3(),P1=new T.Vector3();
export class Trail{
 constructor(){const n=LEN*2,g=this.g=new T.BufferGeometry(),I=[];this.p=new Float32Array(n*3);this.u=new Float32Array(n*2);for(let i=0;i<LEN;i++){this.u[i*4]=this.u[i*4+2]=i/(LEN-1);this.u[i*4+3]=1;if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}g.setIndex(I);g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(this.u,2));
  this.c={value:new T.Vector3(1,1,1)};this.al={value:0};this.t={value:0};this.m=new T.Mesh(g,new T.ShaderMaterial({...BLEND,uniforms:{no:{value:N0},c:this.c,al:this.al,t:this.t},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:'precision highp float;uniform sampler2D no;uniform vec3 c;uniform float al,t;varying vec2 vU;'+HOT+'void main(){float u=1.-vU.x,v=vU.y,n=texture2D(no,vec2(vU.x*.7+t*1.3,v*.6)).r,w=texture2D(no,vec2(vU.x*.35+t,v*1.7)).g;float h=(smoothstep(.75,.95,v)*.9+w*v*.7+n*.35*v)*u*smoothstep(0.,.35,n+u*1.1-.25);float a=clamp(h*1.3,0.,1.)*al;if(a<.01)discard;gl_FragColor=vec4(hot(c,h)*a*1.25,a*.4);}'}));
  this.m.frustumCulled=false;this.m.renderOrder=7.45;this.m.layers.enable(1);this.m.visible=false;scene.add(this.m);this.n=0}
 // wp: the weapon as it was placed in the picture before; on: is it being swung
 tick(wp,on,c,dt){this.t.value=(this.t.value+dt)%64;this.al.value=on?1:Math.max(0,this.al.value-dt*5);if(!wp||this.al.value<=0){this.m.visible=false;this.n=0;return}wp.updateWorldMatrix(true,false);P0.set(0,.38,0).applyMatrix4(wp.matrixWorld);P1.set(0,1.12,0).applyMatrix4(wp.matrixWorld);this.c.value.set(...c);const p=this.p;
  if(!this.n)for(let i=0;i<LEN;i++){P0.toArray(p,i*6);P1.toArray(p,i*6+3)}else if(dt>0){p.copyWithin(6,0,(LEN-1)*6);P0.toArray(p,0);P1.toArray(p,3)}this.n++;this.g.attributes.position.needsUpdate=true;this.m.visible=this.n>1}
 kill(){this.m.removeFromParent();this.g.dispose();this.m.material.dispose()}}
export function tick(dt){if(!arcs)return;const C=(b,j,c,a)=>{b.array[j]=c[0];b.array[j+1]=c[1];b.array[j+2]=c[2];b.array[j+3]=a},S=(b,j,x,y,z,w)=>{const a=b.array;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=w};
 arcs.tick(dt,([p,a,b,c],j,o,k)=>{const g=1+(o.gw||0)*k;S(p,j,o.x,o.y,o.z,o.tilt);S(a,j,o.r*o.in*g,o.r*g,o.a,o.w);S(b,j,k,o.s,o.side,o.keep?1:0);C(c,j,o.c,o.al)});
 walls.tick(dt,([p,a,b,c],j,o,k)=>{const e=1-(1-k)**3,r=o.r*(1-o.gw+o.gw*e);S(p,j,o.x,o.y,o.z,0);S(a,j,r,r*o.top,o.h*(.35+.65*e),o.t+k*o.sp);S(b,j,k,o.s,0,0);C(c,j,o.c,o.al)});
 puffs.tick(dt,([p,a,b,c],j,o,k)=>{const g=1+o.gw*k;S(p,j,o.x,o.y,o.z,0);S(a,j,o.w*g,(o.h||o.w)*g,o.t,o.k);S(b,j,k,o.s,0,0);C(c,j,o.c,o.al)});
 for(let i=waves.length;i--;)if((waves[i].k+=dt/.42)>=1)waves.splice(i,1)}
export const clear=()=>{for(const p of [arcs,walls,puffs])if(p)p.a.length=0;waves.length=0};
