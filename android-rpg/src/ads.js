// Ads exist only where the app puts window.Ads in the page (the Google Play build). Without it every function here says no and the game
// is the same as before. The app gives: ready(kind) at once, show(kind) as a promise that is true only for an earned reward,
// needsPrivacy and privacy(). Kinds: 'reward' (the player asks for it), 'break' (after a finished mission) and 'side', a still box of
// 300 by 250 that lies above the page: side(x,y) shows it, hideSide() takes it away.
import {G} from './game.js';
import * as A from './audio.js';
const GAP=5*60e3,CALM=10*60e3,LIMIT=180e3;let last=Date.now(),busy=0;
const has=k=>{try{return!busy&&!G.co&&!!window.Ads&&window.Ads.ready(k)===true}catch(e){return false}};
async function show(k){hide();busy=1;G.atk=false;G.joy.x=G.joy.y=0;window.HOLD=1;A.stopVoice();A.suspend();let ok=false,t;
 try{ok=await Promise.race([window.Ads.show(k),new Promise(r=>t=setTimeout(r,LIMIT))])===true}catch(e){}
 clearTimeout(t);busy=0;window.HOLD=0;last=Date.now();A.resume();return ok}
export const offer=()=>has('reward');
export const reward=()=>has('reward')?show('reward'):Promise.resolve(false);
// one full-screen ad between two missions: not for new players, not with friends, never twice within five minutes
// (ten where the small box brings something in as well)
export const pause=async n=>{if(n>=3&&Date.now()-last>(has('side')?CALM:GAP)&&has('break'))await show('break')};
export const privacy=()=>{try{return window.Ads&&window.Ads.needsPrivacy?()=>{try{window.Ads.privacy()}catch(e){}}:null}catch(e){return null}};
// the small box: only on a screen where the game stands still (pause, finished mission). The room for it is there from the first moment,
// so nothing moves under a finger, and it goes away with its screen, whatever closed that
let on=null;const gone=()=>{if(on&&!on.isConnected)hide()};
function hide(){if(!on)return;on=null;try{window.Ads.hideSide()}catch(e){}}
export function side(pan){gone();if(innerWidth<700||innerHeight<290||!has('side'))return;const d=document.createElement('div');d.className='adbox';d.innerHTML='<small>Advertisement</small><i></i>';pan.classList.add('ad');pan.append(d);
 const r=d.lastChild.getBoundingClientRect();try{window.Ads.side(Math.round(r.left),Math.round(r.top));on=pan}catch(e){pan.classList.remove('ad');d.remove()}}
new MutationObserver(gone).observe(document.body,{childList:true,subtree:true});
