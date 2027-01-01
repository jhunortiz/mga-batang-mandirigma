// The camera of the player. A finger on the free part of the screen turns it all the way round and tilts it, two fingers bring it nearer,
// and the eye button goes through four ready views. "Behind" follows the hero's back by itself.
import {turn,YAW0,PITCH0} from './world.js';
export const MODES=[{n:'Classic',p:PITCH0,d:1},{n:'Behind',p:.56,d:.74},{n:'Front',p:.56,d:.62},{n:'From above',p:1.3,d:.95}];
const LO=.46,HI=1.34;
export const VIEW={yaw:YAW0,pitch:PITCH0,zoom:1,ty:YAW0,tp:PITCH0,tz:1,mode:0,d:1,low:0,hold:0,free:0};
const near=(a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b)),cl=(v,a,b)=>v<a?a:v>b?b:v;let dyaw=0;
// where the camera must stand to see the back of somebody who looks to fx, fz
const back=(fx,fz)=>Math.atan2(-fx,-fz);
export function setMode(i,p){const m=MODES[i];VIEW.mode=i;VIEW.free=0;VIEW.tp=m.p;VIEW.tz=m.d;VIEW.hold=0;if(i===0||i===3)VIEW.ty=near(YAW0,VIEW.yaw);else if(p)VIEW.ty=near(back(p.fx,p.fz)+(i===2?Math.PI:0),VIEW.yaw);return m.n}
export function drag(dx,dy){VIEW.ty-=dx;VIEW.tp=cl(VIEW.tp+dy,LO,HI);VIEW.hold=2.5;VIEW.free=1;dyaw=dx}
export function pinch(k){VIEW.tz=cl(VIEW.tz/k,.5,1.15);VIEW.free=1}
export const keep=()=>({m:VIEW.mode,y:+VIEW.ty.toFixed(3),p:+VIEW.tp.toFixed(3),z:+VIEW.tz.toFixed(3),f:VIEW.free});
export function load(v){if(!v)return;VIEW.mode=v.m|0;VIEW.yaw=VIEW.ty=v.y;VIEW.pitch=VIEW.tp=cl(v.p,LO,HI);VIEW.zoom=VIEW.tz=cl(v.z,.5,1.15);VIEW.free=v.f}
export function aim(dt,p,joy,busy){const l=Math.hypot(joy.x,joy.y);VIEW.hold=Math.max(0,VIEW.hold-dt);
 // behind the hero: turn slowly toward the way they walk, but not while they come toward the camera
 if(VIEW.mode===1&&!VIEW.hold&&!busy&&l>.3&&joy.y>-.35*l)VIEW.ty+=-joy.x/l*Math.min(1,l)*1.25*dt;
 const k=Math.min(1,dt*(VIEW.hold>2.2?18:6));VIEW.yaw+=(VIEW.ty-VIEW.yaw)*k;VIEW.pitch+=(VIEW.tp-VIEW.pitch)*k;VIEW.zoom+=(VIEW.tz-VIEW.zoom)*k;VIEW.d=VIEW.zoom;VIEW.low=cl((PITCH0-VIEW.pitch)/.4,0,1);
 if(Math.abs(VIEW.yaw-VIEW.was)>1e-5||Math.abs(VIEW.pitch-VIEW.wasp)>1e-5||VIEW.was===undefined){turn(VIEW.yaw,VIEW.pitch);VIEW.was=VIEW.yaw;VIEW.wasp=VIEW.pitch}}
