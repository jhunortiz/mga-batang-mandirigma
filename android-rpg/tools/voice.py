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
}
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data'),num_threads=4)))
FX={'b_siyo':'asetrate=17760,aresample=24000,aecho=.8:.8:30|60|120:.5|.4|.3,lowpass=f=2600,bass=g=6','b_higa':'asetrate=15120,aresample=24000,aecho=.8:.8:70|140:.5|.35,bass=g=10','b_kapre':'asetrate=17280,aresample=24000,aecho=.8:.7:60|110:.4|.25,bass=g=8','b_baku':'asetrate=15840,aresample=24000,aecho=.8:.8:50|90|170:.5|.35|.2,bass=g=9','b_batibat':'asetrate=17760,aresample=24000,aecho=.8:.7:70|130:.4|.3,bass=g=5','b_lady':'aecho=.8:.85:90|180|320:.5|.35|.25,highpass=f=220','b_mana':'asetrate=20640,aresample=24000,aecho=.8:.8:40|75:.5|.35'}
for k,(s,v,x) in L.items():
    if os.path.exists(O+'v_'+k+'.ogg') and os.path.getsize(O+'v_'+k+'.ogg')>3000: continue
    a=t.generate(x,sid=s,speed=v);w=f'/tmp/k/{k}.wav';sf.write(w,a.samples,a.sample_rate)
    f=FX.get(k,'aecho=.8:.6:45:.16' if s==9 else 'anull')
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',f+',loudnorm=I=-16','-ar','32000','-c:a','libvorbis','-q:a','3',O+'v_'+k+'.ogg'],check=True)
    print(k,round(len(a.samples)/a.sample_rate,1),flush=True)
