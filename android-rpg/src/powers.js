// Legendary powers and sets as plain data: names, words, and which item has what. What they do is in legend.js.
const R=Math.random;
// id, name, words
const P=(id,n,d)=>({id,n,d});
export const POWERS={
 weapon:[P('ember','Rain of Embers','Every third blow makes fire fall on your enemy.'),P('thunder','Thunder Oath','Every fifth blow calls lightning on three enemies.'),P('harvest','Red Harvest','Enemies you defeat burst and wound the others.'),P('frost','Winter Bite','Your blows slow. Slowed enemies take 25% more damage.')],
 helm:[P('storm','Eye of the Storm','A critical hit brings all your skills back half a second sooner.'),P('well','Moon Well','One skill out of four costs no mana.'),P('fury','Lone Wolf','The fewer enemies, the harder you hit: 35% more against a single one.')],
 armor:[P('thorn','Thorn Coat','Whoever hits you is struck back hard.'),P('breath','Last Breath','A deadly blow leaves you alive with a third of your life. Once in 90 seconds.'),P('shell','Moon Shell','Every 12 seconds a shield grows around you.')],
 gloves:[P('twin','Twin Hands','Every fourth blow strikes a second time.'),P('grip','Iron Grip','Every sixth blow holds the enemy to the ground.'),P('drain','Hungry Hands','Every tenth blow gives back 4% of your life.')],
 boots:[P('trail','Burning Trail','Your roll leaves fire behind you.'),P('ambush','Ambush','The first blow after a roll is three times as strong.'),P('gale','Gale Step','Your roll pushes enemies away and is ready again sooner.')],
 amulet:[P('feast','Feast of Light','Drinking a potion strikes everything around you with light.'),P('choir','Choir of Stars','Every skill sends out three hunting stars.'),P('wrath','Quiet Wrath','Below 40% life you hit 45% harder.')],
 ring:[P('crowd','Ring of the Crowd','Each enemy close to you makes you 5% stronger, up to 40%.'),P('hunt','King Hunter','Kings and elite enemies take 25% more damage.'),P('gold','Golden Hand','Every coin you pick up gives a little life. You find 30% more coins.')]};
export const SETSLOT=['weapon','helm','armor','gloves','boots'];
// a set for each hero: name, and what four pieces do
export const SETS={
 yohann:{n:'Dawnkeeper',o:'Every eighth blow sends a wave of fire through the ground.',f:'wave'},sophia:{n:'Rosethorn Court',o:'Every eighth blow opens a rose. It wounds enemies and heals your team.',f:'rose'},
 zaina:{n:'Fallen Constellation',o:'Every eighth blow pulls five stars from the sky.',f:'stars'},rayleigh:{n:'Laughing Storm',o:'Every eighth blow lets lightning jump between six enemies.',f:'jump'},
 angelica:{n:'Bubbling Cauldron',o:'Every eighth blow throws four burning flasks.',f:'flasks'},chloe:{n:'Silent Hunt',o:'Every eighth blow lets arrows rain on your enemy.',f:'arrows'},
 henzo:{n:'Clockwork Heart',o:'Every eighth blow fires a ring of plasma in all directions.',f:'ring'},amirah:{n:'First Forest',o:'Every eighth blow lets roots rise. They wound and hold enemies.',f:'roots'}};
export const TWO='12% more damage and 12% more life';
// ---------- which power an item has ----------
export const power=it=>{if(!it||it.q!==3)return null;const l=POWERS[it.s];if(!l)return null;return l.find(p=>p.id===it.p)||l[Math.abs(Math.floor((+it.u||0)*7+(it.lv|0)))%l.length]};
export const inSet=it=>!!(it&&it.q===3&&it.st&&SETSLOT.includes(it.s));
export const pieces=eq=>SETSLOT.reduce((a,k)=>a+(inSet(eq[k])?1:0),0);
// called for each new legendary item
export function bless(it,h){if(it.q!==3||!POWERS[it.s])return it;const l=POWERS[it.s];it.p=l[R()*l.length|0].id;if(SETSLOT.includes(it.s)&&R()<.45)return join(it,h);return it}
export function join(it,h){it.st=1;it.n=SETS[h.id].n+' '+({weapon:h.wpn,helm:'Helm',armor:'Armor',gloves:'Gauntlets',boots:'Boots'})[it.s];return it}
// ---------- words for the bag, the shop and the loot card ----------
export function words(it,h,eq){const p=power(it);if(!p)return '';let s=`<p class="pw"><b>${p.n}</b><br>${p.d}</p>`;if(inSet(it)){const S=SETS[h.id],n=eq?pieces(eq):0;s+=`<p class="pw st"><b>${S.n}, set of five (${n} worn)</b><br><span class="${n>1?'on':''}">2 pieces: ${TWO}.</span><br><span class="${n>3?'on':''}">4 pieces: ${S.o}</span></p>`}return s}
