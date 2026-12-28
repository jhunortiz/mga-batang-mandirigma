import {bless} from './powers.js';
import {KINGS,KBOSS} from './kings.js';
// Everything that describes the game: heroes, skills, monsters, items, world layout and story.
export const HEROES=[
 {id:'yohann',name:'Yohann',title:'The Lightbringer',cls:'Sword fighter',col:'#ffb62e',melee:1,range:3.4,rate:.44,hp:130,mp:60,dmg:13,wpn:'Sword',wi:'sword',bio:'He carried the last torch out of a burning village. He never put it down.',
  sk:[['Dawn Cleave','arc','A wide blade of burning light.',10,3],['Sun Ward','shield','A golden shell that swallows damage.',18,12],['Sunburst Leap','dash','Leap forward and land in fire.',16,6],['Falling Sun','rain','Burning suns crash from the sky.',40,28]]},
 {id:'sophia',name:'Sophia',title:'The Rose Princess',cls:'Light mage and healer',col:'#ff5f9e',range:12,rate:.5,hp:95,mp:95,dmg:11,wpn:'Wand',wi:'staff',bio:'Her crown is bent and her castle is ash. Her pride survived both.',
  sk:[['Heart Volley','fan','Seven homing sparks of rose light.',12,3],['Royal Mending','heal','Restore a large part of your life.',26,10],['Rose Barrier','shield','A ring of petals that blocks harm.',18,13],['Crown of Light','bignova','A great blast that wounds foes and heals you.',42,28]]},
 {id:'zaina',name:'Zaina',title:'The Arcane Princess',cls:'Storm sorceress',col:'#a45cff',range:12,rate:.5,hp:88,mp:110,dmg:13,wpn:'Staff',wi:'staff',bio:'She does not smile. The stars told her how the story ends.',
  sk:[['Star Orbs','orbs','Burning stars circle you and cut enemies.',16,9],['Violet Chain','chain','Lightning jumps between enemies.',13,3.5],['Starlight Blink','blink','Vanish and reappear with a blast.',14,5],['Fallen Stars','rain','A whole constellation falls.',44,28]]},
 {id:'rayleigh',name:'Rayleigh',title:'The Storm Prankster',cls:'Slingshot scout',col:'#42d7ff',range:13,rate:.36,hp:98,mp:75,dmg:11,wpn:'Slingshot',wi:'sling',bio:'Every monster in the forest knows his laugh. Few hear it twice.',
  sk:[['Scatter Stones','fan','A burst of charged stones.',10,2.6],['Thunder Shot','chain','A stone that turns into lightning.',14,4],['Tumble','dash','Roll through enemies.',10,4],['Storm Caller','bolt','Call lightning on everything near.',40,26]]},
 {id:'angelica',name:'Angelica',title:'The Potion Brewer',cls:'Alchemist',col:'#7dff4d',range:10,rate:.62,hp:112,mp:85,dmg:14,lob:1,wpn:'Flask',wi:'flask',bio:'If it bubbles, she can throw it.',
  sk:[['Fire Flask','lob','A flask that bursts into green flame.',14,3.5],['Smoke Bomb','nova','A choking cloud that slows enemies.',16,8],['Brew of Life','heal','Drink deep and restore life.',24,10],['Potion Storm','rain','Every bottle she owns, all at once.',42,27]]},
 {id:'chloe',name:'Chloe',title:'The Star Huntress',cls:'Archer',col:'#3df29a',range:14,rate:.46,hp:96,mp:75,dmg:14,wpn:'Bow',wi:'bow',bio:'She hunts what hunted her family.',
  sk:[['Arrow Fan','fan','Seven arrows at once.',11,3],['Thorn Snare','nova','Roots burst up and hold enemies.',16,8],['Wind Step','dash','Ride the wind out of danger.',10,4],['Moon Volley','rain','Arrows of moonlight cover the ground.',42,26]]},
 {id:'henzo',name:'Henzo',title:'The Master Tinkerer',cls:'Gunner and inventor',col:'#2ff0cf',range:12,rate:.3,hp:104,mp:80,dmg:9,wpn:'Blaster',wi:'gun',bio:'He built his first weapon from a broken clock.',
  sk:[['Plasma Burst','fan','A spread of hot plasma.',11,2.8],['Turret','turret','A little machine that shoots for you.',20,12],['Rocket Punch','dash','Fly fist first through enemies.',14,5],['Overload','bignova','The core goes critical.',42,27]]},
 {id:'amirah',name:'Amira',title:'The Wildheart',cls:'Druid',col:'#b7e83a',melee:1,range:3.4,rate:.46,hp:108,mp:90,dmg:12,wpn:'Staff',wi:'staff',bio:'The smallest of them. The forest answers when she talks, and she never stops talking.',
  sk:[['Thorn Wave','arc','A wave of thorns tears the ground.',11,3],['Bloom','heal','Flowers open and close your wounds.',24,10],['Root Guardian','turret','A spirit of wood fights beside you.',20,12],['Wrath of the Grove','rain','The forest itself falls on them.',42,28]]}];

// size = height in world units, ai decides the attack pattern
export const MON={
 tiyanak:{n:'Tiyanak',h:2.1,hp:26,dmg:7,sp:5.2,ai:'leap',r:.6,xp:8,snd:'growl2',blood:'#8e0b0b'},
 bangkay:{n:'Bangkay',h:4.1,hp:44,dmg:9,sp:2.3,ai:'melee',r:.7,xp:10,snd:'zgroan',blood:'#7a0808'},
 aswang:{n:'Aswang',h:3,hp:52,dmg:12,sp:6,ai:'leap',r:.9,xp:15,snd:'growl1',blood:'#960a0a'},
 tikbalang:{n:'Tikbalang',h:4.6,hp:88,dmg:16,sp:4.4,ai:'charge',r:.9,xp:24,snd:'growl3',blood:'#960a0a'},
 kalansay:{n:'Kalansay',h:4.2,hp:64,dmg:13,sp:3.2,ai:'melee',r:.8,xp:17,snd:'bonehit',blood:'#b9b29a'},
 whitelady:{n:'White Lady',h:4.4,hp:58,dmg:14,sp:2.8,ai:'cast',r:.8,xp:21,snd:'fgroan',blood:'#7a0614',fly:.35},
 manananggal:{n:'Manananggal',h:4.4,hp:78,dmg:17,sp:5.6,ai:'leap',r:1,xp:28,snd:'scream',blood:'#a00505',fly:1},
 kapre:{n:'Kapre',h:5.6,hp:190,dmg:24,sp:2.6,ai:'slam',r:1.5,xp:48,snd:'gatk',blood:'#8a0c06'},
 batibat:{n:'Batibat',h:5,hp:210,dmg:26,sp:2.2,ai:'slam',r:1.6,xp:55,snd:'ghurt',blood:'#7e0616'},
 siyokoy:{n:'Siyokoy',h:4.4,hp:92,dmg:18,sp:4.2,ai:'charge',r:1,xp:32,snd:'growl2',blood:'#800a12'},
 sigbin:{n:'Sigbin',h:2.9,hp:66,dmg:17,sp:6.2,ai:'leap',r:.9,xp:26,snd:'growl1',blood:'#8a0808'},
 santelmo:{n:'Santelmo',h:2.9,hp:60,dmg:19,sp:3.4,ai:'cast',r:.8,xp:30,snd:'scream',blood:'#ff7a1a',fly:.6},
 higante:{n:'Higante',h:6.6,hp:260,dmg:30,sp:2.4,ai:'slam',r:1.8,xp:75,snd:'gatk',blood:'#ff5a10'},
 bungisngis:{n:'Bungisngis',h:5,hp:150,dmg:22,sp:2.9,ai:'slam',r:1.4,xp:40,snd:'laugh',blood:'#6a0c0c'},
 kapitan:{n:'Drowned Captain',h:4.4,hp:200,dmg:22,sp:3.2,ai:'melee',r:1,xp:60,snd:'bonehit',blood:'#7a1010'},
 mangkukulam:{n:'Mangkukulam',h:4.6,hp:190,dmg:21,sp:2.8,ai:'cast',r:1.1,xp:60,snd:'laugh',blood:'#5a0a4a'},
 tiktik:{n:'Tiktik',h:4.2,hp:86,dmg:18,sp:5.4,ai:'leap',r:1,xp:30,snd:'scream',blood:'#8a0610'},
 busaw:{n:'Busaw',h:4.2,hp:98,dmg:17,sp:3.8,ai:'melee',r:.9,xp:27,snd:'zgroan',blood:'#5a1408'},
 centaur:{n:'Centaur',h:5.1,hp:135,dmg:22,sp:5.2,ai:'charge',r:1.3,xp:44,snd:'growl3',blood:'#960a0a'},
 nuno:{n:'Nuno sa Punso',h:2.5,hp:78,dmg:20,sp:2.8,ai:'cast',r:.7,xp:36,snd:'laugh',blood:'#6a1010'},
 pugot:{n:'Pugot',h:5.2,hp:240,dmg:28,sp:2.7,ai:'slam',r:1.5,xp:66,snd:'gatk',blood:'#8e0606'},
 bakunawa:{n:'Bakunawa',h:7.5,hp:900,dmg:34,sp:2.8,ai:'boss',r:2,xp:500,snd:'gdie',blood:'#96061c'},...KINGS};

// World: rooms joined by paths. s:'c' = organic clearing, 'r' = built stone hall
export const REG=[
 {n:'Last Light Village',amb:[.46,.47,.50],fog:[.075,.055,.10],lv:1,mus:0,pr:['bush','palm','bush','rock']},
 {n:'Balete Forest',amb:[.32,.40,.42],fog:[.03,.075,.085],lv:1,mus:1,m:['tiyanak','bangkay','tiyanak','aswang'],pr:['balete','palm','bush','bush','rock','dead','log'],el:'tikbalang'},
 {n:'Graves of the Weeping Bride',amb:[.33,.34,.50],fog:[.055,.06,.13],lv:5,mus:1,m:['bangkay','bangkay','kalansay','whitelady','aswang'],pr:['graves','dead','angel','rock','skulls','graves','fence','tomb'],el:'whitelady'},
 {n:'The Hollow Crypt',amb:[.27,.30,.43],fog:[.025,.035,.08],lv:9,mus:2,m:['kalansay','kalansay','whitelady','tiyanak','kapre'],pr:['pillar','broken','coffin','skulls','crystal','idol'],el:'kalansay'},
 {n:'Temple of the Blood Moon',amb:[.44,.27,.32],fog:[.14,.03,.06],lv:19,mus:2,m:['manananggal','tikbalang','santelmo','aswang','manananggal'],pr:['idol','pillar','broken','crystal','skulls','pillar'],el:'manananggal'},
 {n:'The Drowned Swamp',amb:[.28,.42,.42],fog:[.02,.10,.10],lv:12,mus:1,m:['siyokoy','sigbin','siyokoy','bangkay','sigbin'],pr:['mangrove','reeds','lotus','ribs','boat','reeds','coral','reeds'],el:'siyokoy'},
 {n:'Mount of Embers',amb:[.46,.32,.28],fog:[.17,.05,.02],lv:15,mus:2,m:['santelmo','sigbin','santelmo','tikbalang','kapre'],pr:['spire','burnt','obsidian','vent','spire','burnt'],el:'santelmo'},
 {n:'The Weeping Terraces',amb:[.47,.42,.34],fog:[.12,.09,.045],lv:3,mus:1,m:['bangkay','tiyanak','aswang','bungisngis','bangkay'],pr:['rice','scare','rice','wall','bush','rice','bale','dead'],el:'bungisngis'},
 {n:'Coast of Broken Ships',amb:[.33,.42,.47],fog:[.035,.085,.11],lv:7,mus:1,m:['kalansay','siyokoy','bangkay','sigbin','kalansay'],pr:['cpalm','anchor','wreck','coral','ribs','cpalm','boat','crates'],el:'siyokoy'},
 {n:'Grove of the Engkanto',amb:[.36,.36,.52],fog:[.07,.04,.15],lv:10,mus:1,m:['tiyanak','whitelady','sigbin','bungisngis','aswang'],pr:['etree','shroom','bloom','shroom','arch','bloom','rock'],el:'whitelady'},
 {n:'Barrio of the Tiktik',amb:[.33,.36,.46],fog:[.05,.055,.10],lv:11,mus:2,m:['tiktik','busaw','busaw','tiktik','whitelady'],pr:['nipa','bamboo','bamboo','altar','dead','fence','jars','bush'],el:'tiktik'},
 {n:'Plains of the Centaur Kings',amb:[.50,.42,.33],fog:[.15,.085,.04],lv:14,mus:1,m:['centaur','centaur','busaw','centaur','tikbalang'],pr:['acacia','stakes','wtent','skullpole','rock','acacia','ribs','bush'],el:'centaur'},
 {n:'Mounds of the Old Ones',amb:[.32,.42,.36],fog:[.03,.09,.055],lv:17,mus:2,m:['nuno','pugot','nuno','busaw','sigbin'],pr:['punso','rootarch','toad','jars','punso','toad','dead','rock'],el:'pugot'}];
export const ROOMS=[ // x,z,rx,rz,region,shape,role
 [0,0,17,16,0,'c','town'],
 [-4,-36,12,11,1,'c'],[-34,-46,11,10,1,'c'],[28,-40,11,11,1,'c'],[-6,-68,13,12,1,'c','shrine'],[-42,-78,9,9,1,'c','cache'],[30,-78,14,13,1,'c','kapre'],[58,-30,8,8,1,'c','cache'],
 [68,-78,12,12,2,'c','shrine'],[92,-54,11,10,2,'c'],[98,-94,12,11,2,'c'],[70,-112,10,9,2,'c','cache'],[126,-72,14,13,2,'c','whitelady'],[122,-40,8,8,2,'c','cache'],
 [128,-112,12,9,3,'r','shrine'],[128,-140,10,11,3,'r'],[98,-134,11,9,3,'r'],[154,-128,8,8,3,'r','cache'],[98,-164,11,9,3,'r'],[128,-168,8,8,3,'r','cache'],[62,-150,15,13,3,'r','batibat'],
 [28,-146,11,10,4,'r','shrine'],[0,-128,10,9,4,'r'],[4,-170,11,10,4,'r'],[-30,-150,13,12,4,'r','manananggal'],[-24,-112,8,8,4,'r','cache'],[36,-180,8,8,4,'r','cache'],[-34,-194,18,16,4,'r','bakunawa'],
 [-74,-70,12,11,5,'c'],[-104,-52,12,11,5,'c','shrine'],[-108,-86,11,11,5,'c'],[-76,-102,9,9,5,'c','cache'],[-138,-66,15,13,5,'c','siyokoy'],[-134,-34,8,8,5,'c','cache'],
 [-138,-104,12,11,6,'c','shrine'],[-112,-122,11,10,6,'c'],[-146,-140,11,11,6,'c'],[-116,-154,12,11,6,'c'],[-150,-170,8,8,6,'c','cache'],[-84,-140,8,8,6,'c','cache'],[-112,-188,16,14,6,'c','higante'],
 [-34,30,12,11,7,'c','shrine'],[-64,22,11,10,7,'c'],[-60,52,12,11,7,'c'],[-92,38,12,11,7,'c'],[-34,60,9,9,7,'c','cache'],[-102,8,9,9,7,'c','cache'],[-126,46,10,10,7,'c'],[-92,74,15,13,7,'c','tikbalang'],
 [-58,104,12,10,8,'c','shrine'],[-26,96,12,11,8,'c'],[-34,128,12,10,8,'c'],[4,112,12,11,8,'c'],[-66,132,9,8,8,'c','cache'],[4,82,8,8,8,'c','cache'],[38,124,16,13,8,'c','kapitan'],
 [66,98,12,11,9,'c','shrine'],[88,74,12,11,9,'c'],[58,62,11,10,9,'c'],[96,104,11,10,9,'c'],[32,60,8,8,9,'c','cache'],[120,92,10,10,9,'c'],[126,64,8,8,9,'c','cache'],[94,40,15,13,9,'c','mangkukulam'],
 [-30,166,12,11,10,'c','shrine'],[-2,182,12,11,10,'c'],[-38,196,11,10,10,'c'],[-8,214,12,11,10,'c'],[26,168,9,9,10,'c','cache'],[28,204,11,11,10,'c'],[-38,226,9,8,10,'c','cache'],[18,238,15,13,10,'c','tiktik'],
 [-78,186,14,13,11,'c','shrine'],[-110,168,15,13,11,'c'],[-112,204,16,14,11,'c'],[-78,220,14,12,11,'c'],[-146,184,14,13,11,'c'],[-70,248,10,9,11,'c','cache'],[-108,238,12,10,11,'c'],[-148,150,10,9,11,'c','cache'],[-148,224,17,15,11,'c','centaur'],
 [60,218,11,10,12,'c','shrine'],[88,204,12,11,12,'c'],[86,236,12,10,12,'c'],[114,220,12,11,12,'c'],[112,190,10,9,12,'c','cache'],[116,248,9,8,12,'c','cache'],[142,202,11,10,12,'c'],[148,236,15,13,12,'c','pugot']];
export const PATHS=[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[4,6],[3,6],[3,7],[6,8,'kapre'],[8,9],[8,10],[10,11],[9,12],[10,12],[9,13],[12,14,'whitelady'],[14,15],[15,16],[15,17],[16,18],[18,19],[16,20],[18,20],[20,21,'higante'],[21,22],[21,23],[22,24],[23,24],[22,25],[23,26],[24,27,'manananggal'],[5,28,'batibat'],[28,29],[28,30],[29,30],[30,31],[29,32],[30,32],[29,33],[32,34,'siyokoy'],[34,35],[34,36],[35,37],[36,37],[36,38],[35,39],[37,40],[40,27,'manananggal'],
 [0,41],[41,42],[41,45],[42,43],[45,43],[42,44],[42,46],[43,44],[44,47],[47,48],[43,48],[48,49,'tikbalang'],
 [49,50],[49,51],[50,51],[50,52],[51,52],[51,53],[50,54],[52,55],[51,55],[55,56,'kapitan'],
 [56,57],[56,58],[56,59],[57,58],[58,60],[57,59],[59,61],[57,61],[61,62],[57,63],[58,63],
 [51,64],[64,65],[64,66],[65,66],[65,67],[66,67],[65,68],[67,69],[65,69],[66,70],[67,71],[69,71],
 [66,72,'tiktik'],[72,73],[72,74],[73,74],[72,75],[74,75],[73,76],[74,76],[75,77],[75,78],[74,78],[73,79],[76,80],[74,80],
 [71,81,'centaur'],[81,82],[81,83],[82,83],[82,84],[83,84],[82,85],[83,86],[84,87],[87,88],[84,88]];
export const BIG=['tikbalang','kapitan','mangkukulam','kapre','whitelady','batibat','siyokoy','higante','manananggal','bakunawa','tiktik','centaur','pugot'];

export const BOSS={tikbalang:{n:'Haring Tikbalang, the Night Rider',mul:7.5,sz:1.4,v:'b_tikb',lv:6},kapitan:{n:'Captain Baltazar, the Drowned',mul:5,sz:1.45,v:'b_kapi',lv:10},mangkukulam:{n:'Inang Dilim, the Mangkukulam',mul:6,sz:1.4,v:'b_mang',lv:13},tiktik:{n:'Inang Tiktik, Eater of the Unborn',mul:9.5,sz:1.55,v:'b_tikt',lv:13},centaur:{n:'Sandugo, Lord of the Centaurs',mul:8,sz:1.4,v:'b_cent',lv:16},pugot:{n:'Pugot Mamu, the Headless King',mul:6.2,sz:1.5,v:'b_pugo',lv:18},kapre:{n:'Old Smoke, the Kapre',mul:3.2,sz:1.35,v:'b_kapre',lv:4},whitelady:{n:'The Weeping Bride',mul:13,sz:1.5,v:'b_lady',lv:8},batibat:{n:'Batibat, Mother of Nightmares',mul:5.4,sz:1.4,v:'b_batibat',lv:12},siyokoy:{n:'Haring Siyokoy, King of the Drowned',mul:13,sz:1.6,v:'b_siyo',lv:14},higante:{n:'Higante, Heart of the Mountain',mul:5.2,sz:1.35,v:'b_higa',lv:17},manananggal:{n:'Salome, the Severed',mul:18,sz:1.5,v:'b_mana',lv:20},bakunawa:{n:'Bakunawa, the Moon Eater',mul:3.4,sz:1.25,v:'b_baku',lv:23},...KBOSS};

// One mission for every map: a story, monsters to kill, three objects to deal with, a king to defeat and somebody to bring home.
// kill = how many, obj = [picture, how many, text of the goal, text on the button, what happens], who = the captive, cell = their picture
export const MISSION=[
 {r:1,t:'Smoke in the Balete',v:'m0',say:'On the night the moon turned red, the Bakunawa sent its kings to our village. They took our people away in cages. The first cage is close. Kiko, the grandson of the chief, is calling from the great balete tree.',
  kill:12,obj:[0,3,'Destroy the cursed roots','Destroy the root','The root screams and dies'],boss:'kapre',who:'Kiko',cell:0,h:2.7,v2:'r0',thx:'I was not scared! Well, a little. They took the others farther than I could see. Please find them.',give:[150,'hp']},
 {r:7,t:'The Harvest of the Dead',v:'m1',say:'The rice still grows on the terraces, but the dead are the ones who harvest it. Apo Lakay stayed behind so the children could run. The Night Rider keeps him now.',
  kill:14,obj:[1,3,'Wake the rice guardians','Wake the guardian','The guardian opens its eyes'],boss:'tikbalang',who:'Apo Lakay',cell:1,h:3.7,v2:'r1',thx:'Eighty harvests, and I never saw a child fight like that. The old guardians are awake again. The fields will heal.',give:[220,'egg']},
 {r:2,t:'The Bride and the Song',v:'m2',say:'Ligaya sang at every funeral in the islands. Now a bride who cannot rest forces her to sing all night, so that no grave will ever be quiet again.',
  kill:15,obj:[2,3,'Light the grave lanterns','Light the lantern','A cold flame wakes'],boss:'whitelady',who:'Ligaya',cell:2,h:3.7,v2:'r2',thx:'She only wanted her child back. I will sing for her tonight, by my own choice. Thank you, little warrior.',give:[300,'it']},
 {r:8,t:'The Ship That Never Landed',v:'m3',say:'Captain Baltazar sold his crew to the sea and still did not escape it. Old Isko, our ferryman, is chained in the wreck. He is the only one who knows the way to the hidden grove.',
  kill:16,obj:[3,3,'Break the soul bottles','Break the bottle','A sailor is free at last'],boss:'kapitan',who:'Isko',cell:3,h:3.9,v2:'r3',thx:'Forty years at sea, and I am saved by somebody who reaches my belt. The dead crew salutes you. So do I.',give:[380,'it']},
 {r:3,t:'The Dream Below',v:'m4',say:'Andoy the teacher went down to read the oldest walls in the islands. Batibat fell asleep on top of the only door. Whoever dreams near her never wakes.',
  kill:16,obj:[4,3,'Put out the nightmare altars','Put out the candles','The nightmare fades'],boss:'batibat',who:'Andoy',cell:4,h:3.7,v2:'r4',thx:'I read it on the wall. The serpent does not eat the moons. It keeps them. They can still be saved!',give:[450,'egg']},
 {r:9,t:'The Witch in the Grove',v:'m5',say:'The engkanto kept this grove bright for a thousand years. Then Inang Dilim came with a crown of thorns, and locked up Diwa, the last spirit child of the forest.',
  kill:18,obj:[5,3,'Free the spirit crystals','Free the crystal','Light runs back into the trees'],boss:'mangkukulam',who:'Diwa',cell:5,h:2.7,v2:'r5',thx:'The trees remember your name now. When you are lost, listen. They will tell you where to go.',give:[520,'it']},
 {r:5,t:'The King Below the Water',v:'m6',say:'Nanay Luz carried a newborn through the swamp to hide it. Haring Siyokoy smelled them both. His eggs are about to hatch, and they will be hungry.',
  kill:18,obj:[6,3,'Crush the siyokoy nests','Crush the nest','Nothing will hatch here'],boss:'siyokoy',who:'Nanay Luz',cell:6,h:3.6,v2:'r6',thx:'Shh. The baby slept through all of it. When this child is grown, I will tell them who came for us.',give:[600,'it']},
 {r:6,t:'Heart of the Mountain',v:'m7',say:'Goryo the miner is stronger than three men, so the giant made him dig. He digs toward the heart of the mountain. If he reaches it, the whole island burns.',
  kill:20,obj:[7,3,'Break the fire totems','Break the totem','The mountain grows quiet'],boss:'higante',who:'Goryo',cell:7,h:4.2,v2:'r7',thx:'Ha! I dug slowly on purpose. Here. I found this in the deepest rock. It was waiting for you.',give:[750,'leg']},
 {r:4,t:'The Voice of the Moon',v:'m8',say:'Tala is the last priestess who knows the song that calls the moons. Salome cut her own body in half to serve the serpent. She guards Tala, and she never sleeps.',
  kill:20,obj:[8,3,'Silence the blood bells','Silence the bell','The bell will never ring again'],boss:'manananggal',who:'Tala',cell:8,h:3.4,v2:'r8',thx:'The song is not finished. The moon herself is in the last cage, behind that door. Go. I will sing while you fight.',give:[900,'leg']},
 {r:4,t:'The Moon Eater',v:'m9',say:'Every cage was bait, and every king was a lock. Behind the last door waits the Bakunawa, and in its coils is Mayari, the moon herself. Bring her home.',
  boss:'bakunawa',who:'Mayari',cell:9,h:4.4,v2:'r9',thx:'You were called the forgotten children. No one will ever forget you again. Look up. The moons are coming home.',give:[1500,'leg']},
 {r:10,t:'The Night of the Tiktik',v:'m10',say:'Listen. Tik, tik, tik. When the sound is far, the monster is close. It emptied a whole barrio in one night. Aling Sela, the midwife, stayed behind to hide the babies, and now they keep her for their mother.',
  kill:18,obj:[13,3,'Smash the tiktik eggs','Smash the eggs','The eggs burst open'],boss:'tiktik',who:'Aling Sela',cell:10,h:3.6,v2:'r10',thx:'I have brought four hundred children into this world. You are the first one who carried me out of a cage. Bless you, little one.',give:[560,'it']},
 {r:11,t:'Drums of the Centaur Kings',v:'m11',say:'The centaurs were once the guards of these plains. Then the red moon spoke to Sandugo, and he turned his spears against us. Elias kept the horses of our village. He ran with them for three days before the riders caught him.',
  kill:20,obj:[12,3,'Break the war drums','Break the drum','The drum will never call them again'],boss:'centaur',who:'Elias',cell:11,h:3.8,v2:'r11',thx:'They made me clean their spears. I counted every one of them, so I could tell you. I never thought that you would beat them all.',give:[680,'it']},
 {r:12,t:'The Old Ones Below',v:'m12',say:'Say excuse me when you walk past a mound. The nuno were here before the first of us, and they never forget an insult. But something without a head sits on their throne now, and Mang Tasyo, the mushroom healer, went to ask it for peace.',
  kill:20,obj:[14,3,'Break the cursed jars','Break the jar','The curse blows away'],boss:'pugot',who:'Mang Tasyo',cell:12,h:3.7,v2:'r12',thx:'I asked it nicely. It had no ears. You asked with your fists, and that it understood. Come, I will make you a soup.',give:[820,'leg']}];
// the order in which the story is told; the last one is always the Moon Eater
export const ORDER=[0,1,2,3,4,5,10,6,11,7,12,8,9];
export const INTRO=[['intro1','Long ago, seven moons lit the islands. The great serpent Bakunawa devoured six of them.'],['intro2','Now the last moon bleeds red. The dead walk, and the old monsters are hungry again.'],['intro3','The warriors are gone. Only the forgotten children remain.'],['intro4','Thirteen of our people sit in iron cages, one in every cursed land. Find them. Bring them home.']];
export const NPC=[{id:'chief',n:'Datu Amang',x:-1,z:-7},{id:'smith',n:'Berto the Smith',x:-10,z:-4,say:'Good steel. Fair price. Try not to die in it.'},{id:'healer',n:'Lola Ising, Healer',x:8,z:-8,say:'Red for blood, blue for magic. Drink before you need it.'},{id:'beast',n:'Mira the Beastkeeper',x:11,z:2,say:'Every egg chooses its own friend. Which one is calling you?'},{id:'trader',n:'One-Eye Pido',x:-9,z:7,say:'Got something shiny? I buy everything. I ask nothing.'}];
export const PETS=[
 {id:'lumi',n:'Lumi',k:'Golden dragon',col:'#ffc23d',a:'fire',d:'Spits fire at enemies.'},{id:'pip',n:'Pip',k:'Emerald fox',col:'#3df29a',a:'bite',d:'Bites fast and finds more coins.'},
 {id:'mochi',n:'Mochi',k:'Moon owl',col:'#b07cff',a:'fire',d:'Shoots moonlight and restores mana.'},{id:'boulder',n:'Boulder',k:'Armored bear',col:'#5aa8ff',a:'bite',d:'Heavy bites. You take less damage.'},
 {id:'nyx',n:'Nyx',k:'Shadow kitten',col:'#c05cff',a:'bite',d:'Raises your critical chance.'},{id:'cotton',n:'Cotton',k:'Rose bunny',col:'#ff8fc0',a:'heal',d:'Heals you every few seconds.'},
 {id:'bleep',n:'Bleep',k:'Clockwork dragon',col:'#2ff0cf',a:'fire',d:'Fires rapid sparks.'},{id:'fern',n:'Fern',k:'Grove deer',col:'#b7e83a',a:'heal',d:'Heals you and raises maximum life.'}];
export const RAR=[{n:'Common',c:'#c9c2b4',m:1},{n:'Magic',c:'#5a9dff',m:1.35},{n:'Rare',c:'#ffd23d',m:1.8},{n:'Legendary',c:'#ff7a1f',m:2.6}];
export const SLOTS=['weapon','helm','armor','gloves','boots','amulet','ring'];
const PRE=[['Worn','Rusty','Old','Plain'],['Glowing','Cunning','Swift','Blessed'],['Bloodmoon','Ancestral','Stormbound','Ghostwalker'],['Dawnbreaker','Moonwarden','Serpentbane','Kingslayer']];
const MAT=[['Leather','Leather','Hide'],['Iron','Steel','Iron'],['Silver','Winged','Runed'],['Emberforged','Dragonfire','Sunfire']];
const BASE={helm:'Circlet',armor:'Armor',gloves:'Gauntlets',boots:'Boots',amulet:'Amulet',ring:'Ring'};
export const AFF={hp:['Life',10],mp:['Mana',8],dmgp:['% damage',4],crit:['% critical',2.5],leech:['% life on hit',1],mreg:['mana per second',.6],spd:['% move speed',2.5],def:['Defense',4]};
let uid=Date.now()%1e7;
const R=Math.random,pick=a=>a[R()*a.length|0];
export function makeItem(h,lv,min=0,slot,luck=0){
 const r=R()+luck*.03;let q=r>.965?3:r>.82?2:r>.45?1:0;q=Math.max(q,min);slot=slot||pick(SLOTS);const m=RAR[q].m*(1+lv*.16),it={u:++uid,s:slot,q,lv,a:{}};
 if(slot==='weapon')it.dmg=Math.round((4+R()*3)*m);else if(slot!=='amulet'&&slot!=='ring')it.def=Math.round((slot==='armor'?6:3)*m*(0.9+R()*.3));
 const ks=Object.keys(AFF).filter(k=>slot!=='weapon'||k!=='def');let n=q+(slot==='amulet'||slot==='ring'?1:0);while(n-->0&&ks.length){const k=ks.splice(R()*ks.length|0,1)[0];it.a[k]=Math.max(1,Math.round(AFF[k][1]*(k==='hp'||k==='mp'||k==='def'?m*.8:RAR[q].m)*(0.8+R()*.4)*10)/10);if(k!=='mreg')it.a[k]=Math.round(it.a[k])||1}
 it.n=pick(PRE[q])+' '+(slot==='helm'||slot==='gloves'||slot==='boots'?MAT[q][slot==='helm'?0:slot==='boots'?1:2]+' ':'')+(slot==='weapon'?h.wpn:BASE[slot]);it.v=Math.round((12+lv*7)*RAR[q].m*RAR[q].m);return q>2?bless(it,h):it}
export const iconOf=(it,h)=>it.s==='egg'?'egg':(it.s==='weapon'?h.id:it.s==='armor'?'armor_'+h.id:it.s)+Math.min(3,it.q);
