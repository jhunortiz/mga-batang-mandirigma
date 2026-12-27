// The village lives: everybody has work to do, looks up when the hero comes near, waves and says something, and goes back to work.
// All measures of hands and tools are parts of the body's height: x to the person's own left, y up, z forward.
import * as T from 'three';
import {Body,Folk} from './body.js';
import * as F from './fx.js';
import * as A from './audio.js';
import {addObst} from './world.js';
const R=Math.random,rr=(a,b)=>a+R()*(b-a),sin=Math.sin,cos=Math.cos,PI=Math.PI,cl=v=>v<0?0:v>1?1:v,ease=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// ---------- tools and work places, built from simple shapes with one small sheet of colours ----------
const INK=['3a2415','7d5230','c79b56','353b45','a9b4c2','ff9a30','a4522d','5c2c1a','d9b974','4c8a3a','a2261c','f0b83a','ece4d4','58c98a','64402a','6d4a8c'];
let pal=null;function palette(){if(pal)return pal;const D=new Uint8Array(16*16*4);for(let c=0;c<16;c++)for(let y=0;y<16;y++){const k=.5+.62*y/15,i=(y*16+c)*4;for(let j=0;j<3;j++)D[i+j]=Math.min(255,parseInt(INK[c].substr(j*2,2),16)*k);D[i+3]=255}pal=new T.DataTexture(D,16,16);pal.minFilter=pal.magFilter=T.NearestFilter;pal.needsUpdate=true;return pal}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=12,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),ball=(r,n=10)=>new T.SphereGeometry(r,n,n*.7|0),ring=(r,t)=>new T.TorusGeometry(r,t,6,16),bowl=(r,k=.5)=>new T.SphereGeometry(r,14,7,0,PI*2,PI*(1-k),PI*k);
// one shape out of many: [geometry, colour, x, y, z, turn x, turn y, turn z]
function make(list){const P=[],N=[],V=[];for(const [g0,c,x=0,y=0,z=0,a=0,b=0,d=0] of list){const g=g0.toNonIndexed();g.computeBoundingBox();const y0=g.boundingBox.min.y,yh=Math.max(1e-4,g.boundingBox.max.y-y0),u=g.attributes.position.clone();g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d)).setPosition(x,y,z));const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));V.push((c+.5)/16,.06+.88*(u.getY(i)-y0)/yh)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.computeBoundingSphere();return{g}}
const H=PI/2,TOOL={
 hammer:()=>make([[cyl(.009,.011,.24,8),1,0,.08],[box(.05,.05,.1),3,0,.205],[box(.056,.056,.014),4,0,.205,.052]]),
 axe:()=>make([[cyl(.01,.012,.42,8),1,0,.12],[box(.018,.07,.05),3,0,.31],[box(.008,.12,.06),4,0,.31,.05]]),
 hoe:()=>make([[cyl(.009,.011,.56,8),2,0,.16],[box(.075,.012,.09),3,0,.435,.04,.35]]),
 broom:()=>make([[cyl(.008,.009,.46,8),2,0,.12],[cyl(.014,.05,.19,12),8,0,.42,0,PI],[cyl(.02,.02,.03,10),10,0,.33]]),
 ladle:()=>make([[cyl(.007,.008,.34,8),1,0,.12],[ball(.03),1,0,.3]]),
 pestle:()=>make([[cyl(.017,.017,.5,10),1,0,.05],[cyl(.028,.032,.14,10),0,0,.3],[cyl(.028,.028,.1,10),0,0,-.16]]),
 staff:()=>make([[cyl(.011,.009,.98,8),1,0,-.08],[ring(.035,.009),11,0,.43],[ball(.02),13,0,.43],[cyl(.017,.017,.03,8),11,0,.37]]),
 spear:()=>make([[cyl(.009,.01,1,8),1,0,-.02],[new T.ConeGeometry(.026,.13,6),4,0,.54],[cyl(.015,.015,.04,8),10,0,.46]]),
 bolo:()=>make([[cyl(.012,.012,.08,8),0,0,0],[box(.008,.27,.042),4,0,.17],[box(.01,.02,.05),11,0,.045]]),
 fan:()=>make([[new T.CircleGeometry(.085,14,.35,PI-.7),10,0,.02],[new T.CircleGeometry(.05,12,.35,PI-.7),11,0,.02,.002],[new T.CircleGeometry(.05,12,.35,PI-.7),11,0,.02,-.002]]),
 pouch:()=>make([[ball(.045),14,0,-.02],[cyl(.026,.014,.03,10),14,0,.03],[ring(.018,.005),11,0,.018,0,H]]),
 seeds:()=>make([[bowl(.07),1,0,.03],[cyl(.062,.062,.008,12),8,0,.022]]),
 tray:()=>make([[cyl(.15,.14,.014,18),2],[ring(.15,.011),1,0,.008,0,H],[cyl(.1,.12,.02,14),12,0,.012]]),
 jar:()=>make([[ball(.09,14),6,0,.02],[cyl(.045,.06,.05,14),6,0,.1],[ring(.05,.01),7,0,.125,0,H],[ring(.088,.006),7,0,.03,0,H]]),
 book:()=>make([[box(.16,.012,.11),10],[box(.07,.012,.1),12,.037,.009,0,0,0,.12],[box(.07,.012,.1),12,-.037,.009,0,0,0,-.12]]),
 coin:()=>make([[cyl(.019,.019,.006,12),11]]),
 rag:()=>make([[box(.06,.012,.05),12]])};
const legs=(w,d,h,c=0)=>[[-w,-d],[w,-d],[-w,d],[w,d]].map(([x,z])=>[box(.022,h,.022),c,x,h/2,z]);
const PLACE={
 anvil:()=>make([[cyl(.095,.11,.25,12),0,0,.125,.42],[cyl(.1,.1,.018,12),14,0,.2,.42],[box(.12,.035,.09),3,0,.268,.42],[box(.07,.05,.06),3,0,.305,.42],[box(.21,.055,.1),3,.0,.355,.42],[box(.212,.008,.102),4,0,.385,.42],[new T.ConeGeometry(.045,.13,10),3,-.165,.36,.42,0,0,H],[box(.13,.018,.03),5,.05,.397,.42],
  [cyl(.07,.055,.13,12,true),1,.27,.065,.36],[cyl(.066,.066,.005,12),4,.27,.11,.36],[box(.2,.04,.05),1,-.3,.02,.35,0,.5],[box(.014,.2,.02),3,-.27,.1,.35,.5,.3]]),
 table:()=>make([...legs(.17,.09,.32).map(a=>[a[0],a[1],a[2],a[3],a[4]+.38]),[box(.42,.02,.25),1,0,.33,.38],[box(.44,.012,.12),10,0,.341,.38],...[[-.13,.03],[-.1,-.03],[-.16,-.02]].map(([x,z],i)=>[cyl(.02,.02,.02+.014*i,10),11,x,.352+.007*i,.38+z]),[ball(.032),15,.13,.37,.35],[box(.07,.045,.05),14,.05,.365,.42],[cyl(.006,.006,.12,6),11,.14,.4,.43],[box(.12,.006,.008),11,.14,.455,.43],[bowl(.028),4,.085,.44,.43],[bowl(.028),4,.195,.43,.43]]),
 cauldron:()=>make([...[0,1,2,3,4,5].map(i=>[ball(.04,7),3,cos(i*1.05)*.12,.03,.42+sin(i*1.05)*.12]),[box(.2,.02,.03),0,0,.02,.42,0,.6],[box(.2,.02,.03),0,0,.03,.42,0,2],[ball(.03,6),5,.02,.05,.42],[ball(.026,6),5,-.03,.05,.44],[bowl(.13,.72),3,0,.22,.42],[ring(.108,.014),3,0,.295,.42,H],[cyl(.104,.104,.006,16),13,0,.28,.42],
  [ball(.03),13,.28,.03,.36],[cyl(.01,.012,.04,8),12,.28,.07,.36],[ball(.027),10,.34,.027,.42],[cyl(.009,.011,.035,8),12,.34,.06,.42],[bowl(.06),1,-.27,.06,.4],[ball(.03,7),9,-.27,.06,.4],[ball(.022,7),9,-.25,.07,.42]]),
 block:()=>make([[cyl(.1,.115,.17,12),0,0,.085,.44],[cyl(.097,.097,.006,12),2,0,.173,.44],[cyl(.028,.028,.13,9),1,.0,.24,.44],[cyl(.026,.026,.004,9),2,0,.306,.44],...[0,1,2,3,4].map(i=>[cyl(.026,.026,.2,9),1,.3+(i%3)*.055-(i>2?-.027:0),.027+(i>2?.047:0),.32,H]),...[0,1,2,3,4].map(i=>[cyl(.024,.024,.202,9),2,.3+(i%3)*.055-(i>2?-.027:0),.027+(i>2?.047:0),.32,H]),[box(.03,.09,.035),2,-.16,.015,.5,H,.6],[box(.03,.09,.035),2,-.13,.015,.36,H,2]]),
 mortar:()=>make([[cyl(.095,.06,.13,14),0,0,.17,.3],[cyl(.06,.1,.1,14),0,0,.05,.3],[ring(.085,.014),1,0,.235,.3,H],[cyl(.078,.078,.006,14),12,0,.228,.3],[bowl(.09),2,.27,.085,.3],[cyl(.08,.08,.008,14),8,.27,.08,.3]]),
 stone:()=>make([[box(.12,.2,.1),0,0,.1,.3],[box(.2,.05,.09),3,0,.225,.3],[box(.19,.006,.08),4,0,.252,.3],[bowl(.05),6,.2,.05,.32],[cyl(.045,.045,.005,12),4,.2,.045,.32]]),
 field:()=>make([...[-.16,0,.16].flatMap(x=>[[box(.07,.035,.42),7,x,.012,.46]]),...[-.16,.16].flatMap(x=>[.3,.42,.54,.64].flatMap((z,i)=>[[new T.ConeGeometry(.022,.08,5),9,x,.06,z,.25,i],[new T.ConeGeometry(.016,.07,5),9,x+.018,.055,z,-.3,i,.4]]))]),
 mat:()=>make([[box(.46,.012,.36),8,0,.008,.06],[box(.46,.013,.03),10,0,.009,-.09],[box(.46,.013,.03),10,0,.009,.21],[box(.1,.03,.08),15,.17,.03,.14],[box(.09,.025,.075),9,.172,.058,.14,0,.3]])};
const geo={},shape=(L,k)=>geo[k]||(geo[k]=L[k]());
class Stand extends Body{constructor(scene,k,h){super(scene,h);this.part('wp',shape(PLACE,k),palette());this.wp.matrix.identity();this.b3=1}}
// ---------- the work ----------
// each gives the hands (r, l), the tool in the right hand (which way it points) and how far the back bends
const swing=(t,T0,up,hit)=>{const u=t%T0/T0;return u<up?ease(u/up):u<hit?1-((u-up)/(hit-up))**2:0};
const every=(n,t,T0,at)=>{const k=Math.floor(t/T0-at);if(n.beat===k)return false;const f=n.beat!==undefined;n.beat=k;return f};
const JOB={
 smith(n,t,b){const k=swing(t,1.25,.5,.62);b.R=mix([-.05,.485,.25],[-.2,.9,.1],k);b.dir=mix([.05,-.22,1],[-.1,.9,-.55],k);b.L=[.13,.46,.27];b.bow=.3-.2*k;if(every(n,t,1.25,.62)){const [x,y,z]=at(n,0,.41,.42);F.burst(x,y,z,[1,.6,.18],9,6,.24);if(n.d2<20)A.play('anvil',.11*(1-n.d2/20),rr(.92,1.04))}},
 trader(n,t,b){const u=t%2.6/2.6,k=u<.12?ease(u/.12):u<.24?1-ease((u-.12)/.12):0;b.R=[-.13,.5+.07*k,.25];b.L=[.12,.47,.24];b.dir=[0,1,0];b.bow=.06;const f=cl((u-.1)/.42),y=.54+.62*4*f*(1-f)*.6;b.coin=[-.13,f>0&&f<1?y:.535+.07*k,.27,f*19]},
 healer(n,t,b){const a=t*2.1;b.R=[-.03+.045*cos(a),.5,.31+.04*sin(a)];b.dir=[.05-.18*cos(a),-1,.28-.15*sin(a)];b.L=[.17,.45,.12];b.bow=.2+.03*sin(a);if(every(n,t,.42,0)&&n.d2<30){const [x,y,z]=at(n,rr(-.05,.05),.31,.42);F.dust.add({x,y,z,vx:rr(-.2,.2),vz:rr(-.2,.2),vy:rr(.9,1.5),w:rr(.7,1.1),gw:1.5,c:[.4,.75,.5],a:.24,t:F.FX.SMOKE,l:rr(1.2,2),fi:.3,vr:rr(-.6,.6),thru:1})}},
 beast(n,t,b){const u=t%2.8/2.8,k=u<.35?0:u<.5?ease((u-.35)/.15):1-ease((u-.5)/.3);b.R=mix([-.02,.49,.2],[-.2,.55,.34],k);b.L=[.09,.46,.2];b.bow=.12+.18*k;if(every(n,t,2.8,.48)){const [x,y,z]=at(n,-.2,.5,.4);for(let i=0;i<7;i++)F.dust.add({x,y,z,vx:rr(-1,1)+n.fx*rr(1,3),vz:rr(-1,1)+n.fz*rr(1,3),vy:rr(1,3),gr:16,w:.17,h:.12,c:[.85,.65,.3],t:F.FX.SHARD,l:rr(1.2,2.2),hold:.8});n.fed=1}},
 chief(n,t,b,go){b.R=[-.2,.53+(go?.035*Math.max(0,sin(t*5.2)):0),.17];b.dir=[-.03,1,.05];if(!go){const s=t%9;if(s<4.5)b.L=[.03,.735+.035*sin(t*3),.135];b.bow=.02}},
 sweep(n,t,b){const s=sin(t*2.5);b.R=[-.09+.05*s,.58,.16];b.L=[.05+.09*s,.44,.25];b.dir=[.16*s+.3,-1,.62];b.bow=.17;b.spin=.16*s;if(every(n,t,1.257,.2)&&n.d2<26){const [x,y,z]=at(n,.25,.04,.42);for(let i=0;i<3;i++)F.dust.add({x,y,z,vx:rr(-1,1),vz:rr(-1,1),vy:rr(.3,.9),dr:2,w:rr(.5,.8),gw:1.3,c:[.5,.38,.26],a:.3,t:F.FX.SMOKE,l:rr(.5,.9),thru:1})}},
 water(n,t,b,go){const k=go?0:.5+.5*sin(t*1.4);b.R=[-.105,.5-.12*k,.22];b.L=[.105,.5-.12*k,.22];b.both=[0,.5-.12*k,.25];b.bow=.05+.45*k},
 chop(n,t,b){const k=swing(t,2.3,.55,.66);b.R=mix([-.03,.45,.27],[-.1,.98,.02],k);b.L=mix([.03,.42,.2],[.03,.9,.06],k);b.dir=mix([.02,-.25,1],[0,.75,-.8],k);b.bow=.38-.34*k;if(every(n,t,2.3,.655)){const [x,y,z]=at(n,0,.28,.44);for(let i=0;i<8;i++)F.dust.add({x,y,z,vx:rr(-3,3),vz:rr(-3,3),vy:rr(2,5),gr:18,w:.3,h:.14,c:[.8,.58,.3],t:F.FX.SHARD,vr:rr(-9,9),l:rr(.7,1.3)});if(n.d2<18)A.play('thud2',.13*(1-n.d2/18),1.25)}},
 dig(n,t,b){const k=swing(t,1.9,.5,.64);b.R=mix([-.06,.5,.2],[-.13,.8,.12],k);b.L=mix([.05,.38,.29],[.03,.86,.22],k);b.dir=mix([.02,-.72,.8],[0,.8,.55],k);b.bow=.42-.34*k;if(every(n,t,1.9,.64)&&n.d2<26){const [x,y,z]=at(n,0,.03,.5);for(let i=0;i<5;i++)F.dust.add({x,y,z,vx:rr(-1.5,1.5),vz:rr(-1.5,1.5),vy:rr(1.5,3.4),gr:16,w:.26,h:.2,c:[.3,.19,.11],t:F.FX.SHARD,vr:rr(-6,6),l:rr(.6,1)})}},
 pound(n,t,b){const k=swing(t,1.35,.5,.66);b.R=[-.035,.5+.17*k,.29];b.L=[.035,.4+.17*k,.29];b.dir=[0,-1,.02];b.bow=.2-.12*k;if(every(n,t,1.35,.66)&&n.d2<18)A.play('thud1',.1*(1-n.d2/18),1.1)},
 hone(n,t,b){const s=sin(t*5);b.R=[-.12+.0*s,.4,.2+.05*s];b.dir=[1,.02,.32];b.L=[.13,.38,.27+.05*s];b.bow=.36;if(every(n,t,1.257,.3)){const [x,y,z]=at(n,.02,.27,.33);F.burst(x,y,z,[1,.8,.45],3,3,.14)}},
 dance(n,t,b){const s=sin(t*2.6),c=cos(t*2.6);b.R=[-.26-.03*c,.72+.17*s,.1+.05*c];b.L=[.26+.03*c,.72-.17*s,.1+.05*c];b.dir=[-.7,.8+.4*s,.1];b.spin=.22*s;b.turn=t*.55;b.bow=-.03},
 winnow(n,t,b){const u=t%1.1/1.1,k=u<.4?sin(u/.4*PI):0;b.R=[-.15,.5+.06*k,.22];b.L=[.15,.5+.06*k,.22];b.both=[0,.5+.06*k,.27];b.tip=-.25*k;b.bow=.08;if(every(n,t,1.1,.2)&&n.d2<26){const [x,y,z]=at(n,0,.56,.29);for(let i=0;i<9;i++)F.dust.add({x:x+rr(-.4,.4),y,z:z+rr(-.4,.4),vx:0,vz:0,vy:rr(1.6,2.8),gr:9,w:.1,h:.1,c:[.95,.88,.66],t:F.FX.SHARD,l:.5})}},
 guard(n,t,b,go){b.R=[-.19,.52,.15];b.dir=[0,1,go?.12:.02];if(!go)b.turnHead=sin(t*.7)*.8},
 read(n,t,b){b.clip='sit';b.R=[-.085,.27,.24];b.L=[.085,.27+(t%6<.5?.05*sin(t%6*2*PI):0),.24];b.both=[0,.275,.26];b.tip=.45;b.nod=.3},
 play(n,t,b,go){if(!go)b.clip='cheer'}};
// id: what they do, where they look (degrees), the tool, the work place, a path (then they walk), what they say
const ROLE={
 chief:{j:'chief',a:45,tool:'staff',path:[[-3.4,-7.4],[1.6,-6.2]],v:1.5,wait:7,hi:['Stand tall, {n}. The village watches you with hope.','{n}! Come, sit by the fire when you are done.','The moon is quiet tonight. That is what worries me.']},
 smith:{j:'smith',a:75,tool:'hammer',at:'anvil',hi:['{n}! Mind the sparks.','Hot iron, good evening! Need a sharper edge?','This one will bite, {n}. Come and see.']},
 healer:{j:'healer',a:15,tool:'ladle',at:'cauldron',hi:['Ay, {n}! You look thin. Drink something.','Careful, it is hot. And a little alive.','Come here, child. Let me see those wounds.']},
 beast:{j:'beast',a:20,tool:0,l:'seeds',hi:['Shh, {n}. They just woke up.','They like you, {n}. They can smell courage.','Hello, {n}! One more bite and they are yours.']},
 trader:{j:'trader',a:40,at:'table',l:'pouch',hi:['{n}, my favourite customer!','Heads you sell, tails you sell. Hello, {n}!','I saw that shine from here. Show me.']},
 res0:{j:'play',run:1,v:5.2,hi:['{n}! {n}! Did you see how fast I am?','Diwa cannot catch me! Hello, {n}!']},
 res1:{j:'sweep',a:60,tool:'broom',hi:['Good evening, {n}. A clean yard keeps ghosts away.','My back is old, but the broom is older. Hello!']},
 res2:{j:'water',tool:0,both:'jar',path:[[-7,-1.6],[4.6,3.8]],v:2.1,wait:3.4,hi:['Hello, {n}! Fresh water, still cold.','{n}! I can walk home at night again. Thank you.']},
 res3:{j:'chop',a:30,tool:'axe',at:'block',hi:['Stand back, {n}! Wood is flying.','Hey, {n}! Wood for the whole winter.']},
 res4:{j:'dig',a:60,tool:'hoe',at:'field',hi:['{n}! The first leaves are up. Look!','Good soil, no bones in it. Hello, {n}!']},
 res5:{j:'play',run:1,off:.93,v:5,hi:['Tag! You are it, {n}!','{n}! Come and play with us!']},
 res6:{j:'pound',a:55,tool:'pestle',at:'mortar',hi:['{n}, my dear! Rice cakes tonight, do not be late.','You saved us, so you eat first, {n}.']},
 res7:{j:'hone',a:95,tool:'bolo',at:'stone',hi:['{n}. When they come back, I will be ready.','Sharp enough to split a shadow. Evening, {n}.']},
 res8:{j:'dance',a:45,tool:'fan',hi:['Dance with us, {n}!','This one is for you, {n}!']},
 res10:{j:'winnow',a:45,tool:0,both:'tray',hi:['{n}! Look, not one bad grain.','Good evening, {n}. The wind is kind today.']},
 res11:{j:'guard',tool:'spear',path:[[-3.2,8.6],[-10.6,11.4],[-3.4,12.4]],v:2.2,wait:4,hi:['All quiet at the gate, {n}.','I keep watch, {n}. You rest.']},
 res12:{j:'read',a:50,tool:0,both:'book',at:'mat',hi:['Ah, {n}! You are in the next chapter.','Sit, {n}. Every scar is a story.']}};
const run=(s,o=[])=>{const a=s*PI*2;o[0]=-.3+cos(a)*6.4+cos(a*3)*.5;o[1]=-.2+sin(a)*5.5;return o};
const at=(n,x,y,z)=>{const S=n.H,s=sin(n.yaw),c=cos(n.yaw);return[n.x+(x*c+z*s)*S,y*S*1.28,n.z+(-x*s+z*c)*S]};
let gap=0;const V=new T.Vector3(),Y=new T.Vector3(0,1,0),QA=new T.Quaternion(),QB=new T.Quaternion(),MA=new T.Matrix4(),ONE=new T.Vector3(1,1,1);
export function settle(scene,n){const r=n.role=ROLE[n.id];if(!r||!(n.c instanceof Folk))return n.role=null;n.H=(n.h||3.9)*1.27;n.yaw=(r.a??45)*PI/180;n.fx=sin(n.yaw);n.fz=cos(n.yaw);n.t0=R()*20;n.x0=n.x;n.z0=n.z;n.k=0;n.s=r.off||0;n.pi=0;n.rest=R()*4;n.arm=1;n.wave=0;n.sayT=0;
 const b=n.c;b.hands=hands;b.kit=()=>{const P=palette();if(r.tool)b.part('wp',shape(TOOL,r.tool),P);if(r.l||r.both||n.id==='trader')b.part('hl',shape(TOOL,r.l||r.both||'coin'),P);if(n.id==='trader')b.part('ex',shape(TOOL,'coin'),P)};
 if(r.at){n.st=new Stand(scene,r.at,n.H);n.st.yaw=n.yaw;const [x,,z]=at(n,0,0,.42);if(n.res===undefined)addObst(x,z,.75)}
 if(n.id==='beast'&&settle.pet)n.pets=[0,1].map(i=>{const [x,,z]=at(n,i?-.42:.2,0,i?.55:.68);return{x,z,x0:x,z0:z,t:R()*3,c:settle.pet(i)}})}
// the arms reach for what the work asks; called by the body when it has worked out its bones
const aimTool=(b,m,p,dir,tip=0,spin=0)=>{V.set(...dir).normalize();QA.setFromUnitVectors(Y,V);if(tip)QA.multiply(QB.setFromAxisAngle(V.set(1,0,0),tip));if(spin)QA.multiply(QB.setFromAxisAngle(V.set(1,0,0),spin));m.matrix.compose(V.set(...p),QA,ONE)};
export function live(n,p,dt,time,hero,light){const r=n.role,b=n.c;n.d2=p?Math.hypot(p.x-n.x,p.z-n.z):0;const see=n.d2<34;b.G.visible=see;if(n.st)n.st.G.visible=see;if(n.pets)for(const q of n.pets)q.c.m.visible=see;if(!see)return false;
 if(b.kit&&b.mesh){b.kit();b.kit=null}n.t0+=dt;const t=n.t0,near=n.d2<5.6,j=b.job||(b.job={});j.R=j.L=j.dir=j.both=j.coin=null;j.bow=0;j.spin=0;j.tip=0;j.nod=0;j.turnHead=0;j.clip=null;j.turn=undefined;
 // a greeting: once when the hero comes, and again only after they have been away
 if(p&&!p.dead&&near&&n.arm&&time>gap&&b.mesh){n.arm=0;n.wave=2.5;n.sayT=4.2;gap=time+3.4;n.q=((n.q??(R()*3|0))+1)%r.hi.length;n.sayS=r.hi[n.q].replaceAll('{n}',hero);}
 if(n.d2>11)n.arm=1;n.wave=Math.max(0,n.wave-dt);n.sayT=Math.max(0,n.sayT-dt);const greet=n.wave>0;let go=false;
 if(!greet&&!(near&&n.d2<3.4&&(r.path||r.run))){if(r.run){n.lap=(n.lap||0)+dt;const stop=n.lap%17>14;if(!stop){n.s+=dt*r.v/38;const [x,z]=run(n.s);const d=Math.hypot(x-n.x,z-n.z),m=Math.min(1,dt*r.v*1.25/Math.max(.001,d));n.x+=(x-n.x)*m;n.z+=(z-n.z)*m;go=true}}
  else if(r.path){if(n.rest>0)n.rest-=dt;else{const [x,z]=r.path[n.pi],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz);if(d<.15){n.pi=(n.pi+1)%r.path.length;n.rest=r.wait*rr(.7,1.3)}else{const m=Math.min(1,dt*r.v/d);n.x+=dx*m;n.z+=dz*m;go=true}}}}
 JOB[r.j](n,t,j,go);const toHero=Math.atan2(p?p.x-n.x:0,p?p.z-n.z:1);
 let want=j.turn!==undefined?j.turn:r.path||r.run?undefined:n.yaw;if(greet||(near&&(r.path||r.run)&&!go))want=toHero;if(want===undefined)want=n.yw??PI/4;n.yw=want;b.yawTo=want;
 if(greet){const s=sin(t*11);j.L=[.23+.05*s,.99,.1];j.waveL=1;j.bow=0;j.spin=0;j.turnHead=0;j.nod=0;if(j.R&&!r.path)j.R=mix(j.R,[-.2,.45,.12],.8);j.both=j.both&&[-.12,.47,.2];if(r.both)j.R=[-.14,.45,.17];j.coin=null;if(j.clip==='sit');else j.clip=null}
 // even while they work they follow the hero with their eyes
 let hd=j.turnHead;if(near&&!greet){hd=toHero-b.yaw;hd=Math.max(-.95,Math.min(.95,Math.atan2(sin(hd),cos(hd))));j.nod*=.3}b.hd1=(b.hd1||0)+(hd-(b.hd1||0))*Math.min(1,dt*6);
 b.act=j.clip;b.place(n.x,0,n.z);n.vy=b.yaw;if(n.st){n.st.place(n.x0,0,n.z0);light({x:n.x0,z:n.z0,c:n.st})}
 if(n.pets)for(const q of n.pets){q.t-=dt;if(q.t<0){q.t=n.fed?rr(.5,1):rr(1,2.6);q.h=.45;q.d=R()*6.28;if(q===n.pets[1])n.fed=0}q.h=Math.max(0,(q.h||0)-dt);const hop=q.h>0?sin(q.h/.45*PI):0;if(q.h>0){q.x+=cos(q.d)*dt*1.6+(q.x0-q.x)*dt*1.5;q.z+=sin(q.d)*dt*1.6+(q.z0-q.z)*dt*1.5}q.c.place(q.x,hop*.55,q.z,1+(1-hop)*.03*sin(t*6),1-(1-hop)*.05*Math.abs(sin(t*4.4)));light({x:q.x,z:q.z,c:q.c})}
 return true}
// after the bones: put the tools where the hands are
export function hands(b,P,Q){const j=b.job;if(!j)return;const g=(k,o=.035)=>{V.set(0,o,0).applyQuaternion(Q[k]).add(P[k]);return[V.x,V.y,V.z]};
 if(b.wp){const p=g(9);aimTool(b,b.wp,p,j.dir||[0,.3,1]);b.wp.visible=true}
 if(b.hl){if(j.both){const a=g(9),c=g(6);aimTool(b,b.hl,j.waveL?[a[0]+.06,a[1]+.02,a[2]+.03]:[(a[0]+c[0])/2,(a[1]+c[1])/2+.012,(a[2]+c[2])/2+.03],[0,1,0],j.tip)}else aimTool(b,b.hl,j.waveL?[.11,.45,.13]:g(6),[0,1,0])}
 if(b.ex){b.ex.visible=!!j.coin;if(j.coin)aimTool(b,b.ex,j.coin,[0,1,0],0,j.coin[3])}j.waveL=0}
export const leave=n=>{if(n.st)n.st.kill();if(n.pets)for(const q of n.pets)q.c.kill()};
