// The spirit of the moon: it fills with every kill and every perfect dodge. One tap lets it fall on everything around the hero.
// When friends answer within four seconds, the light grows with each of them.
import * as F from './fx.js';
import * as A from './audio.js';
let G,X;const R=Math.random,hyp=Math.hypot,rr=(a,b)=>a+R()*(b-a);export const init=(g,x)=>{G=g;X=x};
export const add=v=>{if(!G.p||G.p.dead||G.time<(G.pwt||0))return;const o=G.pow||0;G.pow=Math.min(1,o+v*(X.has('spirit')?1+X.has('spirit'):1));if(G.pow>=1&&o<1){A.play('power',.7,1.2);G.ui.toast('The spirit of the moon is ready','leg')}};
// a friend called: for four seconds our own spirit answers already when it is half full
const call=()=>G.co&&G.tm&&G.time-G.tm.t<4?G.tm.n:0;
export const ready=()=>(G.pow||0)>=(call()?.5:1),calling=()=>call()>0;
export function use(){const p=G.p;if(!p||p.dead||G.paused||!ready())return;const n=call()+1;G.pow=0;G.pwt=G.time+2.6;G.tm={t:G.time,n};if(G.co)G.co.act('u',p.fx,p.fz,n);fall(p,n,G.c,1);if(n>1)G.ui.beast('Together!',`${n} spirits in one light`);else if(G.co&&G.co.pups.length)G.ui.beast('Spirit of the Moon','Friends: tap yours now');if(navigator.vibrate&&G.vib!==false)try{navigator.vibrate(40)}catch(e){}}
export function friend(p,n,c){n=Math.max(1,Math.min(4,n|0));G.tm={t:G.time,n:Math.max(n,call())};fall(p,n,c,0)}
function fall(p,n,c,mine){const x=p.x,z=p.z,r=9+n*1.6;p.inv=Math.max(p.inv||0,1.7);if(mine){p.act='cast';p.at=0;p.al=.9;p.do=null;p.hitDone=1}A.syn('cast');A.play('organ',.55,1.25);F.floor.add({x,y:.09,z,w:r*2,t:F.FX.RUNE,c,l:1.8,vr:1.6,a:.42});F.floor.add({x,y:.1,z,w:r*1.3,t:F.FX.RUNE,c:[1,1,1],l:1.6,vr:-2.4,a:.2});F.ring(x,z,c,r*1.1,.8);
 for(let i=0;i<26;i++){const a=i/26*6.283;F.glow.add({x:x+Math.cos(a)*r*.9,y:.2,z:z+Math.sin(a)*r*.9,vx:-Math.cos(a)*3,vz:-Math.sin(a)*3,vy:rr(5,12),w:.7,c,l:1.1,thru:1})}
 F.glow.add({x,y:7,z,w:5,h:17,c,l:1.5,a:.5,thru:1,t:0});F.flash(x,5,z,c,24,1.4,2.2);
 for(let k=0;k<5+n;k++)X.after(.45+k*.17,()=>{A.syn(k%2?'bolt':'meteor');if(mine)G.shake=Math.max(G.shake,.55);const l=G.foes.filter(e=>!e.dead&&hyp(e.x-x,e.z-z)<r+e.r);for(let j=0;j<(G.quality?4:2);j++){const e=l[R()*l.length|0],a=rr(0,6.28),q=Math.sqrt(R())*r,u=e?e.x:x+Math.cos(a)*q,v=e?e.z:z+Math.sin(a)*q;F.glow.add({x:u,y:7,z:v,w:1.3,h:15,c:j%2?[1,1,1]:c,l:.28,a:.9,thru:1});F.boom(u,v,c,2)}if(mine)for(const e of l)X.dmg(e,(1.25+n*.35)*(e.boss?.75:1),{kb:3,sp:1})});
 X.after(.6,()=>{if(mine)X.heal(p.st.max*(.18+.08*n));else X.share(.12*n)})}
