// Everything is a finished recording played through three plain volume knobs and one limiter. Nothing is synthesised or
// reverberated while playing: that work starved the audio thread of phones and made music and effects drop out.
let C,master,sfx,mus,vox,buf={},wait={},last={},live=[],vo=null,duck=1,amb=null,track=null,war=null,want='';
export const vol={sfx:1,mus:.8,on:true};
// name -> [file stem, how many versions, loudness]
const V={swing:['swing',3,.75],swingbig:['swingbig',2,.85],cut:['cut',4,.9],thud:['thud',4,.9],crit:['crit',3,1],gore:['gore',3,.95],bonehit:['bonehit',3,1],clash:['clash',3,.8],arrow:['arrow',3,.8],sling:['sling',3,.8],gun:['gun',3,.85],spell:['spell',3,.6],boom:['boom',3,.9],blast:['blast',3,.75],bolt:['bolt',3,.85],smash:['smash',2,1],
 soul:['soul',4,.75],
 s_grass:['s_grass',5,.2],s_stone:['s_stone',5,.2],s_water:['s_water',4,.18],s_ash:['s_ash',5,.2]};
const ONE=['shield','heal','cast','dash','meteor','orb','portal','coin','coins','equip','chest','click','glass1','glass2','d_small','d_beast','d_big','d_ghost','d_zombie','d_boss','a_beast','a_big','a_small','a_zombie','a_ghost','p_beast','p_zombie','gatk','ghurt','gdie','growl1','growl2','growl3','fgroan','zgroan','scream','whisper','laugh','power','legend','levelup','victory','loss','chains','organ','soulbig','roll','thunder','anvil','eerie1','eerie2','eerie3','eerie4','eerie5'];
const LOUD={gatk:1.6,ghurt:1.6,gdie:1.5,growl2:1.3,zgroan:1.2,power:1.2,levelup:1.3,chains:1.4,organ:1.4,scream:.6,shield:.8,heal:.7,meteor:.7,portal:.7,orb:.6,cast:.65,dash:.7,roll:.5,thunder:.8,anvil:.8};
const AMB=[null,['amb_forest',.55],['amb_rain',.5],['amb_deep',.4],['amb_deep',.4],['amb_rain',.4],['amb_deep',.3],['amb_forest',.55],['amb_sea',.55],['amb_forest',.55],['amb_rain',.32],['amb_forest',.45],['amb_deep',.4]];let eer=20;
const files=()=>[...Object.values(V).flatMap(([s,n])=>Array.from({length:n},(_,i)=>s+(i+1))),...ONE];
export function initAudio(){if(C){wake();return}
 C=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});
 master=C.createDynamicsCompressor();master.threshold.value=-9;master.knee.value=8;master.ratio.value=5;master.attack.value=.004;master.release.value=.14;const top=C.createGain();top.gain.value=.58;master.connect(top);top.connect(C.destination);
 [sfx,mus,vox]=[0,0,0].map(()=>{const g=C.createGain();g.connect(master);return g});setVol();
 C.onstatechange=()=>setTimeout(wake,60);setInterval(tend,500);
 // four at a time, the ones needed first: the phone decodes them without holding up the game
 const q=files();const next=async()=>{while(q.length)await load(q.shift())};for(let i=0;i<4;i++)next()}
const wake=()=>{if(C&&C.state!=='running'&&!document.hidden)C.resume().catch(()=>{})};
async function load(n,t=0){if(buf[n])return buf[n];if(wait[n])return wait[n];return wait[n]=(async()=>{for(let k=0;k<4;k++){try{const r=await fetch('snd/'+n+'.ogg');if(!r.ok)throw Error(r.status);const b=await C.decodeAudioData(await r.arrayBuffer());buf[n]=b;break}catch(e){console.warn('sound',n,e.message);await new Promise(f=>setTimeout(f,250*(k+1)))}}delete wait[n];return buf[n]})()}
const num=(v,d)=>Number.isFinite(v)?v:d;
export const stats={asked:0,played:0,late:0,cut:0};
function start(b,v,rate,pan){const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);let o=g;if(Math.abs(pan)>.08&&C.createStereoPanner){o=C.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(sfx);
 const e={s,g,v,t:C.currentTime};live.push(e);s.onended=()=>{live=live.filter(x=>x!==e);o.disconnect()};s.start();stats.played++;
 // no more than 26 at once: the quietest old one fades out
 if(live.length>26){let q=live[0];for(const x of live)if(x!==e&&!x.end&&(q.end||x.v/(1+C.currentTime-x.t)<q.v/(1+C.currentTime-q.t)))q=x;if(!q.end){q.end=1;stats.cut++;q.g.gain.setTargetAtTime(0,C.currentTime,.02);q.s.stop(C.currentTime+.1)}}}
export function play(n,v=1,rate=1,pan=0,gap=.045){if(!C||!vol.on)return;stats.asked++;const t=C.currentTime;if(last[n]!==undefined&&t-last[n]<gap)return;last[n]=t;
 let f=n,k=LOUD[n]||1;const m=V[n];if(m){let i;do i=1+(Math.random()*m[1]|0);while(m[1]>1&&i===m.l);m.l=i;f=m[0]+i;k=m[2]}
 v=num(v,1)*k;rate=num(rate,1)*(.95+Math.random()*.1);pan=Math.max(-.7,Math.min(.7,num(pan,0)));if(buf[f])start(buf[f],v,rate,pan);else load(f).then(b=>{if(b&&C.currentTime-t<.35){stats.late++;start(b,v,rate,pan)}})}
// what the hero and the monsters do, by name
const S={swing:()=>play('swing'),blast:()=>play('blast'),cast:()=>play('cast'),bolt:()=>play('bolt',1,1,0,.07),shield:()=>play('shield'),heal:()=>play('heal'),dash:()=>play('dash'),shoot:()=>play('spell'),arrow:()=>play('arrow'),sling:()=>play('sling'),plasma:()=>play('gun'),meteor:()=>play('meteor',1,1,0,.09),roar(){play('gatk',1,.75);play('growl3',.8,.7)},orb:()=>play('orb'),portal:()=>play('portal')};
// one soft bell tone of the singing stones
export function note(f){if(!C||!vol.on)return;const t=C.currentTime,g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+1.1);g.connect(sfx);[1,2.01,3.02].forEach((m,i)=>{const o=C.createOscillator(),k=C.createGain();o.frequency.value=f*m;k.gain.value=[.7,.22,.1][i];o.connect(k);k.connect(g);o.start(t);o.stop(t+1.15);if(!i)o.onended=()=>g.disconnect()})}
export const syn=n=>{if(S[n])S[n]()};
// lines from the characters: the music steps back while they talk
export async function voice(n){if(!C||!vol.on)return;const b=await load('v_'+n);if(!b)return;stopVoice();const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=1.7;s.connect(g);g.connect(vox);const e=vo={s};duck=.45;ramp();s.onended=()=>{g.disconnect();if(vo===e){vo=null;duck=1;ramp()}};s.start();return b.duration}
export const stopVoice=()=>{if(vo){try{vo.s.stop()}catch(e){}vo=null;duck=1;if(mus)ramp()}};
const level=()=>vol.on?vol.mus*.62*duck:0,ramp=()=>mus.gain.setTargetAtTime(level(),C.currentTime,.25);
export function setVol(){if(!C)return;sfx.gain.value=vox.gain.value=vol.on?vol.sfx:0;ramp()}
// ---------- music: one tune for the land, one for the fight on top of it. Both loop without a seam and only their volume changes.
const LAND=['m_village','m_wild','m_wild','m_dark','m_dark','m_wild','m_ember','m_wild','m_wild','m_dark','m_dark','m_wild','m_dark'];
function loop(n,g){const o={n,g:0,node:null,s:null};o.to=v=>{o.g=v;if(o.node)o.node.gain.setTargetAtTime(v,C.currentTime,v?.5:.9)};load(n).then(b=>{if(!b||o.dead)return;const s=o.s=C.createBufferSource();o.node=C.createGain();o.node.gain.value=0;s.buffer=b;s.loop=true;if(n[1]==='_'){s.loopStart=.25;s.loopEnd=b.duration-.25}s.connect(o.node);o.node.connect(mus);s.start(0,s.loopStart);o.to(o.g)});o.to(g);
 o.end=()=>{o.dead=1;if(!o.s)return;o.node.gain.setTargetAtTime(0,C.currentTime,.7);const s=o.s,k=o.node;s.stop(C.currentTime+4);s.onended=()=>k.disconnect()};return o}
let fight=0;
export function musicTick(inFight,boss,region){if(!C)return;const n=LAND[region]||'m_wild',w=boss?'m_boss':'m_fight';fight=inFight||boss?1:Math.max(0,fight-.025); // the drums stay for four seconds after the last blow
 if(!track||track.n!==n){track&&track.end();track=loop(n,1);for(const k of Object.keys(buf))if(k.startsWith('m_')&&k!==n&&k!=='m_fight')delete buf[k]}
 if(fight>.02&&(!war||war.n!==w)){war&&war.end();war=loop(w,0)}
 const m=AMB[region];if((amb&&amb.n)!==(m?m[0]:null)){if(amb)amb.end();amb=m?loop(m[0],m[1]):null}
 // now and then something moves far away
 if(region>0&&!fight&&(eer-=.1)<0){eer=20+Math.random()*28;play('eerie'+(1+(Math.random()*5|0)),.22,.95,Math.random()*1.4-.7)}
 const a=fight>.02?1:0;if(war&&war.g!==a)war.to(a);const b=a?.12:1;if(track.g!==b)track.to(b);if(!a&&war&&war.n==='m_boss'){war.end();war=null}}
export function titleMusic(){if(C)musicTick(false,false,1)}
function tend(){wake()}
export const suspend=()=>C&&C.suspend(),resume=()=>wake();
export const report=()=>C?`${C.state}, ${C.sampleRate} Hz, ${Math.round((C.outputLatency||C.baseLatency||0)*1000)} ms, ${Object.keys(buf).length} loaded, ${stats.played} played`:'off';
if(typeof window!=='undefined')window.AUD={get C(){return C},get master(){return master},stats,buf,report};
