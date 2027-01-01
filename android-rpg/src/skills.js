// Three more skills for every hero, the four buttons they can be put on, two choices for each skill, and what a skill costs.
// A skill: name, kind (see cast in game.js), words, mana at level 1, seconds until it is ready again
export const MORE={
 yohann:[['Blade Storm','spin','Spin with the sword and cut everything around you. You can walk while you spin.',22,9],['Road of Fire','road','Fire breaks out of the ground in a long line.',20,7],['Oath of Dawn','rage','For 8 seconds you hit harder and run faster.',24,20]],
 sophia:[['Rose Wisps','wisps','Six wisps look for enemies by themselves.',22,9],['Garden of Rest','garden','Roses bloom for 7 seconds. They heal your team and slow enemies.',30,16],['Ray of Dawn','beam','A long ray of light burns through everything in front of you.',26,9]],
 zaina:[['Black Star','vortex','A dark star pulls enemies together and bursts.',26,12],['Ray of Dusk','beam','A long violet ray burns through everything in front of you.',24,8],['Star Wisps','wisps','Six small stars look for enemies by themselves.',20,9]],
 rayleigh:[['Firecrackers','trap','Five firecrackers that go off when an enemy steps on them.',16,9],['Thunderclap','stun','A clap of thunder. Enemies around you cannot move.',20,12],['Storm in the Blood','rage','For 8 seconds you hit harder and run faster.',22,20]],
 angelica:[['Bitter Swamp','swamp','A green swamp burns and slows enemies for 7 seconds.',22,11],['Glass Traps','trap','Five bottles that burst when an enemy steps on them.',18,10],['Whirlpool in a Jar','vortex','Pulls enemies together and bursts.',26,13]],
 chloe:[['Hidden Snares','trap','Five snares that burst when an enemy steps on them.',16,9],['Road of Arrows','road','Arrows rise out of the ground in a long line.',18,7],['Eyes of the Hunter','rage','For 8 seconds you hit harder and run faster.',22,20]],
 henzo:[['Cutting Light','beam','A long hot ray burns through everything in front of you.',22,8],['Ticking Mines','trap','Five mines that go off when an enemy steps on them.',18,10],['Magnet Engine','vortex','Pulls enemies together and bursts.',26,13]],
 amirah:[['Fireflies','wisps','Six fireflies look for enemies by themselves.',20,9],['Dance of Leaves','spin','Spin and cut everything around you. You can walk while you spin.',20,9],['Holy Grove','garden','Flowers bloom for 7 seconds. They heal your team and slow enemies.',28,16]]};
export const UL=[1,3,5,7,10,14,18],TOP=6;
// at rank 3 and at rank 5 the player chooses one of two
export const RUNE=[{at:3,o:[['Light Hand','Costs 30% less mana'],['Quick Hand','Ready again 25% sooner']]},{at:5,o:[['Heavy Hand','Much stronger, like two more ranks'],['Echo','Three times out of ten it happens twice']]}];
export const rune=(s,i,k)=>{const r=s.ru&&s.ru[i];return r?r[k]:undefined};
// an old save knows only four skills
export function fix(s){while(s.sk.length<7)s.sk.push(1);if(!Array.isArray(s.on)||s.on.length!==4||new Set(s.on).size!==4||s.on.some(i=>!(i>=0&&i<7)))s.on=[0,1,2,3];s.ru=s.ru||{};s.bag=s.bag||0;s.belt=s.belt||0;s.vig=Math.max(0,Math.min(VIG.length,s.vig|0));s.box=s.box||{hp:0,mp:0};
 // the belt holds only a few potions; the others wait in the chest at home and nothing is lost
 for(const k of ['hp','mp']){const m=belt(s);if(s.pot[k]>m){s.box[k]+=s.pot[k]-m;s.pot[k]=m}}return s}
// A skill always takes the same part of the mana a hero of this level has without gear. Amulets and rings with mana help on top.
export const grown=(h,lv)=>(h.mp+(lv-1)*6)/h.mp;
export const cost=(h,s,i)=>Math.round(h.sk[i][3]*grown(h,s.lv)*(rune(s,i,0)===0?.7:1));
export const wait=(s,h,i)=>h.sk[i][4]*(rune(s,i,0)===1?.75:1);
export const power=(s,i)=>s.sk[i]+(rune(s,i,1)===0?2:0);
export const echo=(s,i)=>rune(s,i,1)===1&&Math.random()<.3;
// the bag and the belt can be made bigger
export const BAG=30,room=s=>BAG+(s.bag||0)*10,BAGS=[400,1200,3000,6500,12000,20000],belt=s=>6+(s.belt||0)*2,BELTS=[500,1800,5000];
// the healer's training: more life for good, and stronger healing of every kind
export const VIG=[300,600,1000,1600,2400,3500,5000,7000,9500,13000],life=s=>1.3*(1+.1*(s.vig||0)),mend=s=>1+.05*(s.vig||0),drink=s=>.45+.02*(s.vig||0);
export const DRINK=9; // seconds between two potions of one kind
// how hard the enemies hit and how much they can take
export const HARD=[{n:'Easy',d:.6,h:.95,c:1,at:2},{n:'Normal',d:1.25,h:1.4,c:1,at:3},{n:'Hard',d:1.9,h:2,c:1.5,at:6}];
