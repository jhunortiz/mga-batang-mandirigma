// Sampled sounds plus synthesised magic, everything goes through a small cave reverb.
let C,master,wet,sfx,mus,buf={},last={},amb=[],vo=null,fight=0,beat=0,nextT=0;
export const vol={sfx:1,mus:.7,on:true};
const N=['sword','slice','slice2','clash','hit1','hit2','hit3','gore','bone','magic1','magic2','boom','gdie','gatk','ghurt','growl1','growl2','growl3','fgroan','scream','zgroan','whisper','laugh','coin','coins','click','equip','power','legend','levelup','victory','loss','amb_forest','amb_drone','strings','organ','step1','step2','glass1','glass2','laser','chest','chains'];
export function initAudio(){if(C){C.resume();return}
 C=new (window.AudioContext||window.webkitAudioContext)();master=C.createDynamicsCompressor();master.threshold.value=-14;master.connect(C.destination);
 sfx=C.createGain();mus=C.createGain();sfx.connect(master);mus.connect(master);mus.gain.value=vol.mus;
 const L=C.sampleRate*2.2,ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}
 const cv=C.createConvolver();cv.buffer=ir;wet=C.createGain();wet.gain.value=.32;wet.connect(cv);cv.connect(master);sfx.connect(wet);
 for(const n of N)load(n)}
async function load(n){if(buf[n])return buf[n];try{const r=await fetch('snd/'+n+'.ogg');buf[n]=await C.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('sound',n,e.message)}return buf[n]}
export function play(n,v=1,rate=1,pan=0,gap=.045){if(!C||!vol.on||!buf[n])return;const t=C.currentTime;if(last[n]&&t-last[n]<gap)return;last[n]=t;
 const s=C.createBufferSource(),g=C.createGain();s.buffer=buf[n];s.playbackRate.value=rate*(.94+Math.random()*.12);g.gain.value=v*vol.sfx;s.connect(g);if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p);p.connect(sfx)}else g.connect(sfx);s.start()}
export async function voice(n){if(!C||!vol.on)return;const b=await load('v_'+n);if(!b)return;if(vo)try{vo.stop()}catch(e){}const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=1.25*vol.sfx;s.connect(g);g.connect(master);g.connect(wet);mus.gain.setTargetAtTime(vol.mus*.35,C.currentTime,.2);s.onended=()=>mus.gain.setTargetAtTime(vol.mus,C.currentTime,.6);s.start();vo=s;return b.duration}
export const stopVoice=()=>{if(vo)try{vo.stop()}catch(e){}};
function tone(type,f0,f1,t,v,d=0,q){const T=C.currentTime+d,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v*vol.sfx,T+Math.min(.03,t*.2));g.gain.exponentialRampToValueAtTime(.0001,T+t);o.connect(g);g.connect(sfx);o.start(T);o.stop(T+t+.02)}
let nb;function noise(f0,f1,t,v,q=1,d=0,type='bandpass'){if(!nb){nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const T=C.currentTime+d,s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(f1,T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v*vol.sfx,T+t*.12);g.gain.exponentialRampToValueAtTime(.0001,T+t);s.connect(b);b.connect(g);g.connect(sfx);s.start(T,Math.random());s.stop(T+t+.02)}
const S={
 swing(){noise(900,3800,.16,.5,1.4);play('slice',.45,1)},
 blast(){tone('sine',150,34,.7,.8);noise(1800,90,.8,.9,.7,0,'lowpass');play('boom',.5,1.2)},
 cast(){tone('triangle',330,1320,.35,.13);tone('sine',495,1980,.4,.1,.04);noise(600,5200,.4,.16,3);play('magic1',.5)},
 bolt(){noise(7000,900,.22,.55,.8);tone('sawtooth',1900,70,.25,.16);tone('square',2600,120,.12,.07,.05);noise(300,60,.7,.6,.8,.05,'lowpass')},
 shield(){[392,587,784,1175].forEach((f,i)=>tone('sine',f,f*1.01,1.1,.1,i*.05));play('magic2',.4,.8)},
 heal(){[523,659,784,1047,1319].forEach((f,i)=>tone('sine',f,f,.7,.09,i*.07));noise(3000,9000,.9,.05,4)},
 dash(){noise(400,4200,.28,.7,.9);tone('sine',90,240,.25,.3)},
 shoot(){tone('triangle',880,240,.16,.16);noise(3000,800,.12,.25,1.6)},
 arrow(){noise(1500,5200,.13,.45,2.6);tone('triangle',190,90,.12,.35)},
 plasma(){tone('sawtooth',1300,210,.15,.11);tone('square',650,100,.13,.07)},
 meteor(){noise(5200,220,.5,.35,1.4);tone('sine',900,60,.5,.18)},
 roar(){play('gatk',1,.75);play('growl3',.8,.7)},
 orb(){tone('sine',420,840,.18,.2);tone('sine',630,1260,.22,.12,.05)},
 portal(){tone('sine',110,440,1.2,.3);noise(300,3000,1.2,.2,3)}};
export const syn=n=>{if(C&&vol.on&&S[n])S[n]()};
export async function ambience(k){for(const a of amb){a.g.gain.setTargetAtTime(0,C.currentTime,.8);const s=a.s;setTimeout(()=>{try{s.stop()}catch(e){}},4000)}amb=[];if(!C)return;
 for(const [n,v] of [[['amb_forest',.5]],[['amb_forest',.6],['amb_drone',.22]],[['amb_drone',.55],['whisper',.1]]][k]){const b=await load(n);if(!b)continue;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(v,C.currentTime,1.5);s.connect(g);g.connect(mus);s.start();amb.push({s,g})}}
// Kulintang-like gongs and war drums that grow with the fight.
const SC=[0,1,5,7,8];let mood=1,step=0;
export function musicTick(inFight,boss,region){if(!C||!vol.on)return;fight+=((inFight?1:0)-fight)*.03;const T=C.currentTime;if(nextT<T)nextT=T+.05;
 while(nextT<T+.25){const sp=boss?.17:.21,b=step%16,V=vol.mus;
  if(fight>.12){if([0,3,6,8,11,14].includes(b))drum(nextT,b%8?92:62,.55*fight*V);if(boss&&b%2)drum(nextT,180,.13*V);if(b===4||b===12)hit(nextT,.22*fight*V)}
  if(b%(fight>.3?2:8)===0&&Math.random()<(fight>.3?.6:.5)){const o=region>2?-12:0;gong(nextT,196*Math.pow(2,(SC[Math.random()*5|0]+o+(Math.random()<.25?12:0))/12),(.05+.06*fight)*V)}
  if(step%64===0)pad(nextT,sp*64,region);nextT+=sp;step++}}
function env(T,v,t){const g=C.createGain();g.gain.setValueAtTime(Math.max(v,.0002),T);g.gain.exponentialRampToValueAtTime(.0001,T+t);g.connect(mus);return g}
function drum(T,f,v){const o=C.createOscillator(),g=env(T,v,.38);o.frequency.setValueAtTime(f*1.9,T);o.frequency.exponentialRampToValueAtTime(f*.6,T+.2);o.connect(g);g.connect(wet);o.start(T);o.stop(T+.4)}
function hit(T,v){const o=C.createOscillator(),g=env(T,v,.12);o.type='square';o.frequency.setValueAtTime(320,T);o.frequency.exponentialRampToValueAtTime(90,T+.1);o.connect(g);o.start(T);o.stop(T+.13)}
function gong(T,f,v){for(const [m,a] of [[1,1],[2.76,.45],[5.4,.2],[1.005,.7]]){const o=C.createOscillator(),g=env(T,v*a,1.7/m+.3);o.frequency.value=f*m;o.connect(g);g.connect(wet);o.start(T);o.stop(T+2)}}
function pad(T,d,r){const f=[98,87,73.4,65.4,61.7][r]||82;for(const m of [1,1.5,2.003]){const o=C.createOscillator(),g=C.createGain(),l=C.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*m;l.type='lowpass';l.frequency.value=260;g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(.045*vol.mus,T+d*.4);g.gain.linearRampToValueAtTime(.0001,T+d*1.05);o.connect(l);l.connect(g);g.connect(mus);o.start(T);o.stop(T+d*1.1)}}
export function setVol(){if(mus)mus.gain.value=vol.on?vol.mus:0}
export const suspend=()=>C&&C.suspend(),resume=()=>C&&C.resume();
