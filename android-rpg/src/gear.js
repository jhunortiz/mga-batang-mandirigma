// What a hero wears, and standing pictures of the dressed hero for the bag, the shops and the hero select screen.
import * as T from 'three';
import {Body,look,CAPS,proud} from './body.js';
import {AIM} from './parade.js';
import {B0} from './world.js';
const UX=B0.z,UZ=B0.w;
const cache={};
export const pic=s=>cache[s]||(cache[s]=new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+s));i.src=s}));
export const js=s=>cache[s]||(cache[s]=fetch(s).then(r=>r.json()));
export const tier=it=>it?Math.min(3,it.q):-1;
export const lookKey=(h,eq)=>[h.id,...['armor','weapon','helm','gloves','boots'].map(k=>tier(eq[k]))].join();
let ren=null,stage=null;export const studio=r=>{ren=r};
// twelve standing views all the way round, one under the other. The body is the same one that walks in the game.
const W=600,H=560,FOOT=46,TALL=430,TURN=Array.from({length:12},(_,i)=>i*Math.PI/6+.3);
async function shoot(h,eq){
 if(!stage){const s=new T.Scene(),k=H/TALL,c=new T.OrthographicCamera(-W/TALL/2,W/TALL/2,k-FOOT/TALL,-FOOT/TALL,-6,6);c.position.set(-UX*.2*3,.06*3,-UZ*.2*3);c.lookAt(0,0,0);stage={s,c,t:new T.WebGLRenderTarget(W,H,{samples:4})}}
 const b=new Body(stage.s,1);b.G.removeFromParent();b.u.uMist={value:0};b.u.uV={value:B0};await b.wear({...look(h,eq),cap:CAPS[tier(eq.helm)]});
 const u=b.u;u.am.value.set(1,.98,1.04);u.lt.value.set(1.25,1.16,1);u.ld.value.set(-.45,.55,.7);b.sh.visible=false;b.aim=AIM[h.wi]||null;b.ak=1;b.twist=P=>proud(P);b.play('rest');b.tick(.4);
 const o=document.createElement('canvas');o.width=W;o.height=H*TURN.length;const x=o.getContext('2d'),px=new Uint8Array(W*H*4),im=x.createImageData(W,H),was=ren.getRenderTarget(),cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),au=ren.autoClear;
 stage.s.add(b.G);ren.autoClear=true;ren.setClearColor(0,0);
 TURN.forEach((a,i)=>{b.yaw=Math.atan2(-UX,-UZ)+a;b.G.position.set(0,.07-b.foot,0);b.G.scale.setScalar(1);b.G.rotation.set(0,b.yaw,0);ren.setRenderTarget(stage.t);ren.clear();ren.render(stage.s,stage.c);ren.readRenderTargetPixels(stage.t,0,0,W,H,px);
  for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(im,0,i*H)});
 ren.setRenderTarget(was);ren.setClearColor(cc,ca);ren.autoClear=au;b.kill();
 return{canvas:o,cell:[W,H],meta:{w:W,h:H,foot:FOOT,idle:TALL}}}
const five=new Map();export function stand(h,eq){const k=lookKey(h,eq);let v=five.get(k);if(v)five.delete(k);else v=shoot(h,eq);five.set(k,v);if(five.size>8)five.delete(five.keys().next().value);return v}
