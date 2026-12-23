"""Screams of the dark spirits, from Meta Open Sound, oculus-audio-pack (CC0-1.0). usage: soul.py <ogg folder>"""
import sys,subprocess as sp,os
S=sys.argv[1]+'/'
def go(n,f,p,extra='',L=2.6): # p = pitch; a second, lower voice and a long tail are baked in
    fl=f"[0]aresample=44100,silenceremove=start_periods=1:start_threshold=-45dB,asplit[a][b];[a]asetrate={int(44100*p)},aresample=44100[x];[b]asetrate={int(44100*p*.62)},aresample=44100,volume=.7[y];[x][y]amix=2:duration=longest:normalize=0,highpass=f=160,lowpass=f=4200,aecho=.8:.75:70|150|290|460:.42|.32|.24|.16,vibrato=f=5.5:d=.25{extra},atrim=0:{L},afade=t=out:st={L-1.3}:d=1.3,loudnorm=I=-20:TP=-3"
    sp.run(['ffmpeg','-v','error','-y','-i',S+f+'.ogg','-filter_complex',fl,'-ac','1','-ar','32000','-c:a','libvorbis','-q:a','0','www/snd/'+n+'.ogg'],check=True);print(n,os.path.getsize('www/snd/'+n+'.ogg'))
go('soul1','VOXFem_Female01DeathScream_OS_01',.72);go('soul2','VOXScrm_FemaleScream_OS_01',.66);go('soul3','VOXMale_Male02DeathScream_OS_01',.8);go('soul4','CREAHmn_TrollDeathScream_OS_01',1.1);go('soulbig','CREAHmn_GiantDeathScream_OS_01',.8,L=3.8)
