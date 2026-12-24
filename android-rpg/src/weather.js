// Rain and thunder. One mesh of thin streaks that follows the hero; everything moves on the graphics chip.
import * as T from 'three';
import * as F from './fx.js';
import {U,LIT,NL} from './world.js';
const N=1300,B=48,WET=[0,0,1,0,0,.75,0,0,.6,0,.35,0,0];let M=null,k=0,bolt=8;
export const rain=()=>k;
export function weather(scene,cam,uT,p,region,dt,amb,sound,quality){const to=quality?WET[Math.max(0,region)]||0:0;k+=(to-k)*Math.min(1,dt*.6);
 if(!M){if(k<.02)return;const P=[],A=[],I=[];for(let i=0;i<N;i++){const x=Math.random()*B,y=Math.random()*18,z=Math.random()*B,s=.75+Math.random()*.6;for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(x,y,z);A.push(a,b,s)}const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.Float32BufferAttribute(A,3));g.setIndex(I);
  M=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,t:uT,c:{value:new T.Vector2()},k:{value:0},r:{value:new T.Vector3()}},vertexShader:`attribute vec3 q;varying float a;varying vec2 v;varying vec3 l;uniform float t,k;uniform vec2 c;uniform vec3 r;${LIT}void main(){float y=mod(position.y-t*24.*q.z,18.);vec2 p=c+mod(position.xz-c+vec2(18.-y)*vec2(.16,.05),${B}.)-${B/2}.;float h=1.5*q.z*q.y;vec3 w=vec3(p.x-h*.16,y+h,p.y-h*.05)+r*q.x*.03;v=q.xy;a=k*smoothstep(${B/2}.,${B/2-6}.,length(p-c))*(.35+.65*q.z);vec3 e=vec3(0.);for(int i=1;i<${NL};i++){vec3 d=uL[i].xyz-w;float g=max(0.,1.-length(d)/uL[i].w);e+=uC[i]*g*g;}l=vec3(.50,.60,.76)+e*2.4;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'precision mediump float;varying float a;varying vec2 v;varying vec3 l;void main(){gl_FragColor=vec4(min(l,vec3(1.3)),a*.6*(1.-abs(v.x))*smoothstep(0.,.35,v.y)*smoothstep(1.,.5,v.y));}'}));M.frustumCulled=false;M.renderOrder=28;scene.add(M)}
 const u=M.material.uniforms;M.visible=k>.02;if(!M.visible)return;u.k.value=k;u.c.value.set(p.x,p.z);u.r.value.setFromMatrixColumn(cam.matrixWorld,0);
 if(Math.random()<dt*34*k)F.floor.add({x:p.x+(Math.random()-.5)*26,y:.06,z:p.z+(Math.random()-.5)*26,w:.2,gw:2.2,t:F.FX.RING,c:[.45,.55,.7],l:.35,a:.5});
 if((region===2||region===8||region===10)&&(bolt-=dt)<0){bolt=14+Math.random()*22;const f=()=>{amb.x+=.75;amb.y+=.8;amb.z+=1.05};f();setTimeout(f,130);setTimeout(sound,350+Math.random()*900)}}
export const dry=()=>{k=0;if(M)M.visible=false};
