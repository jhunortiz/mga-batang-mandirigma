// Ads exist only where the app puts window.Ads in the page (the Google Play build). Without it every function here says no and the game
// is the same as before. The app gives: ready(kind) at once, show(kind) as a promise that is true only for an earned reward,
// needsPrivacy and privacy(). Kinds: 'reward' (the player asks for it) and 'break' (after a finished mission).
import {G} from './game.js';
import * as A from './audio.js';
const GAP=5*60e3,LIMIT=180e3;let last=Date.now(),busy=0;
const has=k=>{try{return!busy&&!G.co&&!!window.Ads&&window.Ads.ready(k)===true}catch(e){return false}};
async function show(k){busy=1;G.atk=false;G.joy.x=G.joy.y=0;window.HOLD=1;A.stopVoice();A.suspend();let ok=false,t;
 try{ok=await Promise.race([window.Ads.show(k),new Promise(r=>t=setTimeout(r,LIMIT))])===true}catch(e){}
 clearTimeout(t);busy=0;window.HOLD=0;last=Date.now();A.resume();return ok}
export const offer=()=>has('reward');
export const reward=()=>has('reward')?show('reward'):Promise.resolve(false);
// one full-screen ad between two missions: not for new players, not with friends, never twice within five minutes
export const pause=async n=>{if(n>=3&&Date.now()-last>GAP&&has('break'))await show('break')};
export const privacy=()=>{try{return window.Ads&&window.Ads.needsPrivacy?()=>{try{window.Ads.privacy()}catch(e){}}:null}catch(e){return null}};
