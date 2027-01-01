"""Generate the narration and character lines with Kokoro (Apache 2.0) through sherpa-onnx."""
import sherpa_onnx as so,soundfile as sf,subprocess,os,sys
D='/tmp/k/kokoro-en-v0_19/';O='/home/user/rpg/www/snd/';os.makedirs(O,exist_ok=True)
# speakers: 0 af 1 bella 2 nicole 3 sarah 4 sky 5 adam 6 michael 7 emma 8 isabella 9 george 10 lewis
L={
'intro1':(9,.88,"Long ago, seven moons lit the islands. The great serpent Bakunawa devoured six of them."),
'intro2':(9,.88,"Now the last moon bleeds red. The dead walk, and the old monsters are hungry again."),
'intro3':(9,.88,"The warriors are gone. Only the forgotten children remain."),
'chief1':(10,.92,"You came back alive, child. The forest road is lost. Kill the creatures at our gate, and I will tell you what I know."),
'chief2':(10,.92,"Old Smoke, the Kapre, guards the great balete tree. Bring him down, and the graveyard road will open."),
'chief3':(10,.92,"A weeping bride haunts the graves. End her sorrow. Then walk below, into the crypt."),
'chief4':(10,.92,"The temple of the blood moon is open. Finish this, little warrior. Bring back our night sky."),
'chief5':(10,.92,"The way to the temple is still shut. Two old kings hold the locks. Cross the drowned swamp beyond the forest, then climb the burning mountain."),
'b_siyo':(6,.74,"The water takes everyone. Now it takes you."),
'b_higa':(9,.62,"I was a mountain before your gods were born."),
'smith':(5,.95,"Good steel. Fair price. Try not to die in it."),
'healer':(7,.92,"Red for blood, blue for magic. Drink before you need it."),
'beast':(8,.95,"Every egg chooses its own friend. Which one is calling you?"),
'trader':(6,1.0,"Got something shiny? I buy everything. I ask nothing."),
'b_kapre':(9,.72,"Little sparks. I will put you out."),
'b_lady':(2,.78,"Where is my child? You will stay with me. Forever."),
'b_batibat':(1,.72,"Sleep. Sleep, and never wake."),
'b_mana':(3,.8,"I can smell your heartbeat."),
'b_baku':(9,.66,"Six moons I have eaten. You are only a crumb."),
'win':(9,.88,"The serpent falls, and moonlight returns to the islands. But deep below the sea, something else has opened its eyes."),
'levelup':(9,.95,"You grow stronger."),
'lowhp':(9,.95,"Your life is fading."),
'nomana':(9,.95,"Not enough mana."),
'legend':(9,.9,"A legendary treasure."),
'dead':(9,.8,"You have fallen."),
# missions: the storyteller opens each map, the captive thanks the hero (m0-m9, r0-r9 read their text from src/data.js)
'intro4':(9,.88,"Thirteen of our people sit in iron cages, one in every cursed land. Find them. Bring them home."),
'b_tikb':(5,.76,"You are lost, child. You were lost the moment you saw me."),
'b_kapi':(6,.74,"All hands on deck! We have a new sailor."),
'b_mang':(2,.74,"Such small bones. They will make a lovely crown."),
'b_tikt':(1,.74,"Tik. Tik. Tik. Do you hear me, child? Then it is already too late."),
'b_cent':(5,.74,"Run, little foal. I like it better when they run."),
'b_pugo':(9,.66,"I have no head. I will take yours."),
'done':(9,.9,"Mission complete."),
'win0':(10,.92,"Look at them. Everyone is home, and the moons are back in the sky. Eat with us tonight, little warrior."),
}
import re
src=open('/home/user/rpg/src/data.js').read();M=re.findall(r"v:'(m\d+)',say:'(.*?)',.*?v2:'(r\d+)',thx:'(.*?)',give",src,re.S);assert len(M)==13
WHO=dict(r0=(4,1.05),r1=(10,.84),r2=(3,.92),r3=(6,.86),r4=(5,1.02),r5=(8,1.02),r6=(7,.9),r7=(5,.86),r8=(1,.9),r9=(0,.84),r10=(8,.88),r11=(5,1.0),r12=(10,.94))
for a,x,b,y in M:L[a]=(9,.92,x);L[b]=(*WHO[b],y)
Q=re.findall(r"by:(\d).*?say:'(.*?)'\}",open('/home/user/rpg/src/sidedata.js').read());assert len(Q)==36
BY=[(10,.92),(5,.95),(7,.92),(8,.95),(6,1.0)]
for i,(b,x) in enumerate(Q):L[f'q{i}']=(*BY[int(b)],x)
# Book Two: the storyteller, the moons (each with a voice of its own), the two films
B=re.findall(r"v:'(n\d)',say:'(.*?)',.*?v2:'(l\d)',thx:'(.*?)',give",open('/home/user/rpg/src/book2data.js').read(),re.S);assert len(B)==7
MO=[(4,1.02),(1,.96),(2,.9),(8,.92),(3,1.04),(6,.98),(0,.84)]
for i,(a,x,b,y) in enumerate(B):L[a]=(9,.92,x);L[b]=(*MO[i],y)
for a,x in re.findall(r"\['([ef]\d)',\d+,'\w+','(.*?)'\]",open('/home/user/rpg/src/cine.js').read()):L[a]=(9,.86,x)
L['b_shade']=(9,.7,"You killed me once. A shadow cannot die twice.");L['b_laho']=(9,.6,"Six little lights. And one little child. I will put out all seven.")
# Books Three to Nine: books.json is made from src/books.js (id, who speaks, words)
import json
SP={'N':(9,.93),'F':(9,.87),'Dakila':(6,.92),'The hooded child':(4,1.0),'Alon':(4,1.04),'The Weeping Shell':(1,.88),'Ligaya':(3,.92),'Mang Kampana':(10,.8),'The Straw Heart':(9,.9),'Aling Karayom':(8,.84),'Diwa':(4,1.05),'Rosa':(0,.92),'The Cut Thread':(9,.9),'Usbong':(4,1.0),'The Sun Seed':(2,.95),'The Singing Stones':(8,.92),'Apo Baga':(8,.82),'The Old Balete':(4,1.0),'Habagat':(3,.94),'Bantay':(7,.95),'The foal and the twins':(4,1.08),'The Great Fire':(7,.95),'The Broken Banner':(3,.95),'Lakan':(10,.84),'The Book of Everyone':(10,.86),'The Black Crown':(9,.88),'Goryo':(5,.88),'Sister Amihan':(1,.9),'The River Stone':(9,.92),'The Red Jewel':(5,.9),'Tala':(1,.92),'Reyna Dagat':(0,.8)}
LOW={'b_bellman':(6,.7,"Can you hear it? It rings for you now."),'b_needle':(2,.74,"Hold still, little doll. This will only hurt forever."),'b_suneater':(9,.6,"So cold. So cold. Give me your light."),'b_laugher':(5,.8,"Ha! Ha! Ha! They sent a snack with a sword!"),'b_nameless':(9,.68,"Tell me your name, child. I will take good care of it."),'b_sarangay':(5,.66,"Who woke me? You will burn first."),'b_hunger':(1,.68,"Where is my child? Where is my child? Where is my child?")}
L.update(LOW)
KID={'The hooded child','Alon','Usbong','The Old Balete','The foal and the twins','Diwa'};FXK={}
for k,w,x in json.load(open('/tmp/k/books.json')):
    L[k]=(*SP[w],x)
    if w in KID:FXK[k]='asetrate=27400,aresample=24000,atempo=.9'
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data'),num_threads=4)))
FX={'b_shade':'asetrate=17500,aresample=24000,aecho=.8:.8:70|140:.5|.35','b_laho':'asetrate=15500,aresample=24000,aecho=.8:.85:80|170|260:.5|.4|.25,bass=g=5','b_tikt':'asetrate=19400,aresample=24000,aecho=.8:.85:60|130|240:.45|.35|.2,highpass=f=170','b_cent':'asetrate=18600,aresample=24000,aecho=.8:.7:60|120:.4|.25,bass=g=6','b_pugo':'asetrate=14900,aresample=24000,aecho=.8:.8:45|95|180:.5|.35|.25,bass=g=9','r0':'asetrate=28800,aresample=24000,atempo=.88','r5':'asetrate=27600,aresample=24000,atempo=.9,aecho=.8:.6:60:.15','r7':'asetrate=22000,aresample=24000','r9':'aecho=.8:.8:80|160:.3|.2','b_tikb':'asetrate=17760,aresample=24000,aecho=.8:.7:50|100:.4|.25,bass=g=7','b_kapi':'asetrate=18700,aresample=24000,aecho=.8:.8:35|70|130:.45|.35|.2,highpass=f=120','b_mang':'asetrate=19700,aresample=24000,aecho=.8:.8:70|150:.4|.3','b_siyo':'asetrate=17760,aresample=24000,aecho=.8:.8:30|60|120:.5|.4|.3,lowpass=f=2600,bass=g=6','b_higa':'asetrate=15120,aresample=24000,aecho=.8:.8:70|140:.5|.35,bass=g=10','b_kapre':'asetrate=17280,aresample=24000,aecho=.8:.7:60|110:.4|.25,bass=g=8','b_baku':'asetrate=15840,aresample=24000,aecho=.8:.8:50|90|170:.5|.35|.2,bass=g=9','b_batibat':'asetrate=17760,aresample=24000,aecho=.8:.7:70|130:.4|.3,bass=g=5','b_lady':'aecho=.8:.85:90|180|320:.5|.35|.25,highpass=f=220','b_mana':'asetrate=20640,aresample=24000,aecho=.8:.8:40|75:.5|.35'}
FX.update(FXK);FX.update(b_bellman='asetrate=16800,aresample=24000,aecho=.8:.85:90|190|300:.5|.4|.25,lowpass=f=2800',b_needle='asetrate=21400,aresample=24000,aecho=.8:.8:28|60:.5|.35,highpass=f=200',b_suneater='asetrate=15000,aresample=24000,aecho=.8:.8:60|130:.5|.35,bass=g=9',b_laugher='asetrate=15800,aresample=24000,aecho=.8:.7:60:.35,bass=g=8',b_nameless='asetrate=20000,aresample=24000,aecho=.8:.88:110|230|370:.55|.4|.3',b_sarangay='asetrate=14600,aresample=24000,aecho=.8:.8:45|100:.5|.35,bass=g=10',b_hunger='asetrate=17600,aresample=24000,aecho=.8:.88:33|71|140|260:.6|.5|.4|.25,bass=g=6')
for k,(s,v,x) in L.items():
    if os.path.exists(O+'v_'+k+'.ogg') and os.path.getsize(O+'v_'+k+'.ogg')>3000: continue
    a=t.generate(x,sid=s,speed=v);w=f'/tmp/k/{k}.wav';sf.write(w,a.samples,a.sample_rate)
    f=FX.get(k,'aecho=.8:.6:45:.16' if s==9 else 'anull')
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',f+',loudnorm=I=-16',*(['-ar','48000','-c:a','libopus','-b:a','20k','-application','voip'] if k[0] in 'mrqnlefsugt' and k[1:].isdigit() else ['-ar','32000','-c:a','libvorbis','-q:a','2']),O+'v_'+k+'.ogg'],check=True)
    print(k,round(len(a.samples)/a.sample_rate,1),flush=True)
