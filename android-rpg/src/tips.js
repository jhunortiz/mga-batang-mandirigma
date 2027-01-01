// The first steps are learned by doing: each control is shown once, at the moment it is needed, and is gone as soon as it was used.
const near=(G,r,f)=>G.foes.some(e=>!e.dead&&e.agro&&Math.hypot(e.x-G.p.x,e.z-G.p.z)<r&&(!f||f(e)));
const TIPS=[
 ['roll','#dg','A blow is coming. Tap here to roll away from it.',G=>near(G,9,e=>e.st==='wind'),G=>G.p.roll],
 ['drink','#ph','You are hurt. Tap the red bottle to drink.',G=>G.p.hp<G.p.st.max*.55&&G.S.pot.hp>0&&near(G,30),G=>G.p.pc.hp>0],
 ['atk','#a0','Hold this to strike. Your hero aims alone.',G=>near(G,12),G=>G.atk],
 ['skill','#s0','Tap a skill. It uses blue mana.',(G,d)=>d.atk&&near(G,12),G=>G.p.cd.some(c=>c>0)],
 ['walk','#base','Slide your thumb here to walk.',()=>1,G=>G.p.run>4],
 ['bag','#bbag','You found gear. Open the bag to wear it.',(G,d)=>d.walk&&!G.foes.some(e=>e.agro&&!e.dead)&&G.S.inv.some(i=>i.nw&&i.s!=='egg'),(G,p)=>p]];
let on=null,t=0,wait=1.5,box=null,mark=null;
const clear=()=>{box&&box.remove();mark&&mark.classList.remove('tipd');box=mark=on=null};
// d keeps what is known already, open tells whether a window is open; returns true when d has changed
export function tips(G,dt,d,open){if(d.all||!G.p)return false;let ch=false;if(G.S.lv>=5&&!on){d.all=1;return true}
 for(const q of TIPS)if(!d[q[0]]&&q[4](G,open)){d[q[0]]=1;ch=true;if(on===q){clear();wait=1.2}}
 if(on){t+=dt;if(open||G.p.dead||!box.isConnected)clear();else if(t>10){d[on[0]]=(d[on[0]+'n']=(d[on[0]+'n']||0)+1)>1?1:0;ch=true;clear();wait=6}return ch}
 if(open||G.p.dead||(wait-=dt)>0)return ch;const q=TIPS.find(q=>!d[q[0]]&&q[3](G,d)),e=q&&document.querySelector(q[1]);if(!e)return ch;
 on=q;t=0;mark=e;e.classList.add('tipd');box=document.createElement('div');box.id='tip';box.textContent=q[2];document.querySelector('#hud').append(box);
 const r=e.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),up=r.top>innerHeight*.4;box.style.left=x+'px';box.style.top=(up?r.top-h-14:r.bottom+14)+'px';return ch}
