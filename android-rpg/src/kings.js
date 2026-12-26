// The seven last enemies of Books Three to Nine. Every one of them fights in its own way, and each blow shows itself on the ground first.
// api: telegraph, slam, zap, shootAt, adds, after, F, A, W, ready drawings only
const TAU=6.283,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,rr=(a,b)=>a+Math.random()*(b-a);
export const KINGS={
 bellman:{n:'The Drowned Bell Ringer',h:5,hp:240,dmg:23,sp:2.6,ai:'slam',r:1.4,xp:260,snd:'zgroan',blood:'#5c1010'},
 needle:{n:'Mother Needle',h:5.2,hp:230,dmg:23,sp:4,ai:'leap',r:1.5,xp:280,snd:'scream',blood:'#8a0610'},
 suneater:{n:'The Sun Eater',h:6.2,hp:270,dmg:25,sp:2.4,ai:'slam',r:1.6,xp:300,snd:'gatk',blood:'#ff8a1a'},
 laugher:{n:'The Laughing King',h:5.8,hp:270,dmg:26,sp:3.1,ai:'slam',r:1.6,xp:320,snd:'laugh',blood:'#8a0c06'},
 nameless:{n:'The Nameless King',h:4.9,hp:240,dmg:25,sp:3.4,ai:'cast',r:1.1,xp:340,snd:'whisper',blood:'#16161c'},
 sarangay:{n:'Sarangay',h:6.1,hp:300,dmg:28,sp:4,ai:'charge',r:1.7,xp:380,snd:'growl3',blood:'#ff5a10'},
 hunger:{n:'The Hunger',h:8,hp:380,dmg:30,sp:2.6,ai:'slam',r:2.2,xp:700,snd:'gdie',blood:'#4a0c5c'}};
export const KBOSS=Object.fromEntries([['bellman',6.2,1.3,24],['needle',6.4,1.3,26],['suneater',6.2,1.25,28],['laugher',6.8,1.25,30],['nameless',7.2,1.3,32],['sarangay',6.6,1.25,34],['hunger',7.4,1.2,38]].map(([k,mul,sz,lv])=>[k,{n:KINGS[k].n,mul,sz,v:'b_'+k,lv}]));
export const KADD={bellman:['kalansay'],needle:['tiyanak'],suneater:['santelmo'],laugher:['busaw'],nameless:['bangkay'],sarangay:['santelmo'],hunger:['sigbin']};
export const KDIES={bellman:'d_zombie',needle:'d_ghost',suneater:'d_big',laugher:'d_big',nameless:'d_ghost',sarangay:'d_beast',hunger:'d_boss'},KMOAN={bellman:'p_zombie',needle:'a_ghost',laugher:'laugh',nameless:'whisper'};
export function kingMove(e,d,nx,nz,a,p,rage,X){const {telegraph:T,slam,zap,shootAt,adds,after,F,A,W}=X,n=e.n,alive=()=>!e.dead&&!e.gone,to=()=>Math.atan2(p.z-e.z,p.x-e.x),set=(w,h,f)=>{e.wt=w;e.ht=h;if(f)e.fire=f;return 1};
 // a row of blows that runs over the ground
 const row=(x,z,q,n0,n1,st,r,t0,dt,c,mul)=>{for(let i=n0;i<=n1;i++){const u=x+cos(q)*i*st,v=z+sin(q)*i*st,t=t0+Math.abs(i)*dt;T(u,v,r,t,c);after(t,()=>zap(u,v,r,e.dmg*mul,c))}},
 // a ring of shots with a gap to walk through
 ring=(m,gap,sp,c,mul,off=0)=>{for(let i=gap;i<m;i++)shootAt(e,off+i/m*TAU,sp,mul,{c,w:1.8})};
 if(e.k==='bellman'){const c=[.3,.8,1];
  if(n===1)return set(.9,.8,()=>{for(let w=0;w<(rage?4:3);w++)after(w*.75,()=>{if(!alive())return;A.play('anvil',1,.45);A.play('organ',.5,.6);F.ring(e.x,e.z,c,12,.9);ring(22,rage?4:5,6.6,c,.55,to()+rr(-1.2,1.2)-.5)})});
  if(n===2){adds(e,'kalansay',rage?4:2);return set(.8,.4)}
  if(n===3)return set(1,.6,()=>{A.play('boom',1,.6);for(const q of rage?[-.42,0,.42]:[0])row(e.x,e.z,a+q,1,7,2.4,2.1,.2,.11,c,.85)})}
 if(e.k==='needle'){const c=[1,.22,.3];
  // red threads: lines that cross where the hero stands
  if(n===1)return set(.6,.6,()=>{A.play('swingbig',.9,1.4);for(let w=0;w<(rage?4:3);w++)after(w*.5,()=>{if(alive())row(p.x,p.z,rr(0,3.14),-5,5,2,1.25,.75,0,c,.7)})});
  if(n===2)return set(.5,.4,()=>{A.play('scream',.8,1.2);for(let w=0;w<(rage?4:2);w++)after(w*.55,()=>{if(!alive())return;const x=p.x-e.x,z=p.z-e.z,l=hyp(x,z)||1;T(p.x,p.z,2.6,.34,c);after(.2,()=>{if(!alive())return;e.st='hit';e.t=0;e.ht=.34;e.did=0;e.gm=.95;const s=Math.max(5,Math.min(12,l+1))/.34;e.go=[x/l*s,z/l*s]})})});
  if(n===3){if(!rage||Math.random()<.5)return set(.6,.5,()=>{for(let w=0;w<3;w++)after(w*.28,()=>{if(!alive())return;A.play('arrow',1,.8);for(let i=-3;i<=3;i++)shootAt(e,to()+i*.16+(w%2)*.08,12.5,.5,{c,w:1.3})})});adds(e,'tiyanak',5);return set(.8,.4)}}
 if(e.k==='suneater'){const c=[1,.66,.16];
  // four rays of the swallowed sun turn around him
  if(n===1)return set(.9,1.6,()=>{A.syn('cast');const m=rage?34:24,s=Math.random()<.5?1:-1,o=rr(0,6);for(let i=0;i<m;i++)after(i*.075,()=>{if(alive())for(let k=0;k<4;k++)shootAt(e,o+k*1.571+s*i*.085,8.4,.5,{c,w:1.7})})});
  if(n===2)return set(.9,.5,()=>{A.syn('meteor');for(let i=0;i<(rage?6:4);i++){const x=p.x+rr(-5,5)*(i?1:0),z=p.z+rr(-5,5)*(i?1:0),t=1.05+i*.22;T(x,z,3.6,t,c);after(t,()=>zap(x,z,3.6,e.dmg*.95,c))}});
  if(n===3){if(rage&&Math.random()<.5){adds(e,'santelmo',3);return set(.8,.4)}
   // roots break out in a star
   return set(1,.6,()=>{A.play('smash',1,.7);for(let k=0;k<(rage?7:5);k++)row(e.x,e.z,a+k*TAU/(rage?7:5),1,6,2.3,1.6,.35,.09,[.85,.3,.1],.75)})}}
 if(e.k==='laugher'){const c=[1,.5,.2];
  // he jumps on the hero, again and again, laughing
  if(n===1)return set(.6,.5,()=>{A.play('laugh',1,.55);for(let w=0;w<(rage?4:3);w++)after(w*1.02,()=>{if(!alive())return;const x=p.x,z=p.z,x0=e.x,z0=e.z;T(x,z,4,.82);e.st='wind';e.t=0;e.wt=.82;e.fire=null;for(let i=1;i<=9;i++)after(.3+i*.055,()=>{if(!alive())return;const k=i/9,u=x0+(x-x0)*k*.9,v=z0+(z-z0)*k*.9;if(W.walk(u,v)){e.x=u;e.z=v}});after(.82,()=>{if(alive()){slam(e,x,z,4,1);e.st='hit';e.t=0;e.ht=.3}})})});
  if(n===2)return set(.7,.6,()=>{A.play('laugh',1,.7);for(let w=0;w<(rage?5:3);w++)after(w*.42,()=>{if(alive())ring(16,0,7.6,c,.5,w*.196)})});
  if(n===3){if(rage&&Math.random()<.4){adds(e,'busaw',3);return set(.8,.4)}const x=e.x,z=e.z;T(x,z,7.5,1.05);return set(1.05,.6,()=>{slam(e,x,z,7.5,1.2);for(let i=0;i<8;i++){const q=i/8*TAU,u=x+cos(q)*10.5,v=z+sin(q)*10.5;T(u,v,2.4,.75);after(.75,()=>slam(e,u,v,2.4,.8))}})}}
 if(e.k==='nameless'){const c=[.62,.6,.95];
  // he writes a great letter over the ground
  if(n===1)return set(.8,.8,()=>{A.play('whisper',1,.7);A.play('swingbig',.8,.6);const o=rr(0,3.14),x=p.x,z=p.z;for(const [q,t] of rage?[[0,.6],[1.571,.9],[.785,1.2],[2.356,1.5]]:[[0,.7],[1.571,1.05],[.785,1.4]])row(x,z,o+q,-5,5,2.1,1.3,t,.03,c,.75)});
  if(n===2)return set(.5,.7,()=>{A.play('whisper',1.2,.5);for(let i=0;i<14;i++)F.dust.add({x:e.x+rr(-1,1),y:rr(0,3),z:e.z+rr(-1,1),vx:rr(-3,3),vy:rr(0,2),vz:rr(-3,3),w:2,gw:1.4,c:[.02,.02,.05],a:.85,t:F.FX.SMOKE,l:.9});for(let w=0;w<(rage?3:2);w++)after(w*.95,()=>{if(!alive())return;const q=rr(0,TAU);let x=p.x+cos(q)*4.4,z=p.z+sin(q)*4.4;if(!W.walk(x,z)){x=p.x;z=p.z}e.x=x;e.z=z;F.burst(x,2,z,c,18,7);T(x,z,5.2,.62,c);after(.62,()=>{if(alive()){zap(x,z,5.2,e.dmg,c);A.play('swingbig',1,.6)}})})});
  if(n===3){if(Math.random()<.45){adds(e,'bangkay',rage?5:3);return set(.8,.4)}return set(.7,.6,()=>{const m=rage?14:9;for(let i=0;i<m;i++)after(i*.13,()=>{if(alive()){A.play('spell',.5,.7);shootAt(e,to()+rr(-1.4,1.4),7.2,.5,{c,w:1.7,home:1.3})}})})}}
 if(e.k==='sarangay'){const c=[1,.36,.08];
  // the charge leaves a burning road
  if(n===1)return set(.7,.5,()=>{A.play('growl3',1,.55);for(let w=0;w<(rage?4:3);w++)after(w*.85,()=>{if(!alive())return;const q=to(),x=e.x,z=e.z;for(let i=1;i<8;i++)F.floor.add({x:x+cos(q)*i*2.2,y:.07,z:z+sin(q)*i*2.2,w:2.4,c:[1,.16,.08],l:.36,t:0,a:.6});after(.34,()=>{if(!alive())return;e.st='hit';e.t=0;e.ht=.45;e.did=0;e.gm=1.1;e.go=[cos(q)*26,sin(q)*26];A.syn('dash');for(let i=1;i<6;i++){const u=x+cos(q)*i*2.3,v=z+sin(q)*i*2.3;after(.5,()=>{T(u,v,1.7,.5,c);after(.5,()=>zap(u,v,1.7,e.dmg*.6,c))})}})})});
  if(n===2)return set(.8,.6,()=>{A.play('gatk',1,.6);for(let w=0;w<(rage?4:3);w++)after(w*.24,()=>{if(alive())for(let i=-4;i<=4;i++)shootAt(e,a+i*.16+(w%2)*.08,8.6+w,.5,{c,w:2})})});
  if(n===3){if(rage&&Math.random()<.4){adds(e,'santelmo',4);return set(.8,.4)}return set(1,.6,()=>{A.syn('meteor');for(let i=0;i<(rage?12:8);i++){const x=p.x+rr(-9,9)*(i?1:0),z=p.z+rr(-9,9)*(i?1:0),t=.95+i*.13;T(x,z,2.9,t);after(t-.3,()=>F.glow.add({x:x+4,y:13,z:z-2,vx:-13,vy:-42,vz:6,w:3,h:1.6,st:.03,c:[1,.45,.1],l:.32,thru:1}));after(t,()=>slam(e,x,z,2.9,.75))}})}}
 if(e.k==='hunger'){const c=[.66,.25,1];
  // three heads breathe one after the other
  if(n===1)return set(.9,1.3,()=>{A.syn('roar');for(let h=0;h<(rage?4:3);h++)after(h*.45,()=>{if(!alive())return;const q=to(),s=h%2?1:-1;A.play('growl2',1,.6);for(let i=0;i<9;i++)after(i*.045,()=>{if(alive())shootAt(e,q+s*(i-4)*.13,10,.5,{c:[c,[.2,.9,.8],[1,.3,.4]][h%3],w:2.1})})})});
  // the sea closes in: only next to her there is dry ground
  if(n===2){const x=e.x,z=e.z;for(let k=0;k<(rage?2:1);k++)for(let i=0;i<14+k*7;i++){const q=i/(14+k*7)*TAU,r=9.5+k*4.6,u=x+cos(q)*r,v=z+sin(q)*r;T(u,v,2.7,1.5,[.25,.5,1]);after(1.5,()=>zap(u,v,2.7,e.dmg*1.05,[.2,.55,1]))}return set(1.5,.8,()=>{A.syn('blast');A.play('smash',1,.6);if(rage)after(.5,()=>{if(alive()){T(e.x,e.z,6.4,.95,c);after(.95,()=>alive()&&zap(e.x,e.z,6.4,e.dmg,c))}})})}
  if(n===3){if(Math.random()<.4){adds(e,'sigbin',rage?5:3);return set(.8,.4)}return set(.8,1.4,()=>{A.play('scream',1,.55);const m=rage?30:20,o=rr(0,6);for(let i=0;i<m;i++)after(i*.07,()=>{if(alive())for(let k=0;k<3;k++)shootAt(e,o+k*2.094+i*.12,7.4,.48,{c,w:1.8})})})}}
 return 0}
