"""Composes and renders the looping music (our own tunes) with FluidSynth and the FluidR3 sound font (MIT).
usage: music.py <FluidR3_GM.sf2> <out dir>   Each tune is played three times and the middle round is kept, so the end flows into the start."""
import sys,os,subprocess,random,mido,numpy as np
from scipy.io import wavfile
from scipy import signal as sg
from concurrent.futures import ThreadPoolExecutor
SF,OUT=sys.argv[1:3];SR=44100
N={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def ch(s): # chord name -> pitch classes
    r=N[s[:2]] if s[:2] in N else N[s[0]];q=s[2:] if s[:2] in N else s[1:];return[(r+i)%12 for i in {'':(0,4,7),'m':(0,3,7),'s':(0,5,7),'d':(0,3,6)}[q]]
def near(pc,c):return min((c+d for d in range(-6,7) if (c+d)%12==pc),key=lambda n:abs(n-c))
class T:
    def __init__(s,bpm,bars,seed=1):s.bpm,s.bars,s.ev,s.pr=bpm,bars,[],{};s.r=random.Random(seed)
    def inst(s,c,p,vol=100,pan=64,rev=60):s.pr[c]=(p,vol,pan,rev)
    def n(s,c,b,d,p,v):s.ev.append((c,b+s.r.uniform(0,.012),d,int(p),max(1,min(127,int(v+s.r.uniform(-5,5))))))
    def pad(s,c,chords,cen,v,parts=3):
        for i in range(s.bars):
            for k in range(parts):s.n(c,i*4,4.15,near(ch(chords[i%len(chords)])[k],cen+(k-1)*4),v)
    def bass(s,c,chords,cen,v,pat=((0,4),)):
        for i in range(s.bars):
            for b,d in pat:s.n(c,i*4+b,d,near(ch(chords[i%len(chords)])[0],cen),v)
    def arp(s,c,chords,cen,v,pat,step=.5,d=1.):
        for i in range(s.bars):
            q=ch(chords[i%len(chords)]);t=sorted(near(x,cen+o) for o in(0,7,14) for x in q);t=sorted(set(t))
            for j,k in enumerate(pat):
                if k is not None:s.n(c,i*4+j*step,d,t[k%len(t)],v+(8 if j%4==0 else 0))
    def tune(s,c,start,notes,v):
        b=start
        for p,d in notes:
            if p:s.n(c,b,d*.96,p,v)
            b+=d
    def drum(s,c,p,pat,v,bars=None):
        for i in bars if bars is not None else range(s.bars):
            for b,k in pat:s.n(c,i*4+b,.4,p,v*k)
    def render(s,name,peak):
        m=mido.MidiFile(ticks_per_beat=480);t=mido.MidiTrack();m.tracks.append(t);L=s.bars*4;e=[(0,0,mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)))]
        for c,(p,v,pan,rev) in s.pr.items():
            if c!=9:e.append((0,1,mido.Message('program_change',channel=c,program=p)))
            for cc,x in((7,v),(10,pan),(91,rev)):e.append((0,1,mido.Message('control_change',channel=c,control=cc,value=x)))
        for k in range(3):
            for c,b,d,p,v in s.ev:a=(b+k*L)*480;e.append((int(a),3,mido.Message('note_on',channel=c,note=p,velocity=v)));e.append((int(a+d*480),2,mido.Message('note_off',channel=c,note=p)))
        e.sort(key=lambda x:(x[0],x[1]));q=0
        for a,_,g in e:g.time=a-q;q=a;t.append(g)
        os.makedirs('/tmp/mus',exist_ok=True);f=f'/tmp/mus/{name}';m.save(f+'.mid');subprocess.run(['fluidsynth','-ni','-g','.5','-r',str(SR),'-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.7','-F',f+'.wav',SF,f+'.mid'],check=True,capture_output=True)
        x=wavfile.read(f+'.wav')[1].astype(np.float64)/32768;n=round(L*60/s.bpm*SR);x=x[n:2*n]
        # a phone speaker has no low end: keep some weight, lift the part it can play
        X=np.concatenate([x[-SR:],x,x[:SR]]);hp=sg.butter(2,70,'hp',fs=SR,output='sos');X=sg.sosfilt(hp,X,axis=0);b=sg.butter(1,[450,3800],'bp',fs=SR,output='sos');X=X+.75*sg.sosfilt(b,X,axis=0);lo=sg.butter(2,220,'lp',fs=SR,output='sos');l=sg.sosfilt(lo,X,axis=0);h=np.tanh(l*6)*.16;h=sg.sosfilt(sg.butter(2,240,'hp',fs=SR,output='sos'),h,axis=0);X=X-.25*l+h;x=X[SR:-SR]
        # even out the level over 3 s so that no part drops away, then a soft ceiling
        w=SR*3;e2=np.sqrt(np.stack([np.convolve(np.pad((x**2).mean(1)[::50],w//100,mode='wrap'),np.ones(w//50)/(w//50),'same')[w//100:-(w//100) or None]],0)[0]+1e-9);g=np.interp(np.arange(len(x)),np.arange(len(e2))*50,(np.median(e2)/e2).clip(.5,2.2)**.6);x=x*g[:,None];x/=np.sqrt((x**2).mean());x=np.tanh(x*.17*peak*1.1)/1.1
        q=SR//4;x=np.concatenate([x[-q:],x,x[:q]]) # a quarter second of the other end on both sides: the game loops between them
        wavfile.write(f+'_l.wav',SR,(x*32767).clip(-32768,32767).astype(np.int16));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'_l.wav','-ar','32000','-c:a','libvorbis','-b:a','56k',f'{OUT}/m_{name}.ogg'],check=True);print(name,round(len(x)/SR,2),'s',os.path.getsize(f'{OUT}/m_{name}.ogg')//1024,'KB rms',np.sqrt((x**2).mean()).round(3),flush=True)
def village():
    t=T(88,16,2);C=['F','C','Dm','Bb','F','Am','Bb','C','Dm','Am','Bb','F','Gm','Dm','Bb','C'];t.inst(0,24,105,50);t.inst(1,48,72,70,90);t.inst(2,73,92,80,90);t.inst(3,32,92,60);t.inst(4,108,80,96,80);t.inst(9,0,60)
    t.arp(0,C,52,74,[0,2,4,3,5,3,4,2],d=1.4);t.pad(1,C,60,50);t.bass(3,C,40,78,((0,1.8),(2,1.5),(3.5,.5)));t.arp(4,C,72,56,[None,4,None,2,None,5,3,None],d=.6)
    A=[(77,1.5),(76,.5),(74,1),(72,1),(74,1),(72,1),(69,2),(70,1.5),(72,.5),(74,1),(77,1),(76,3),(0,1)];B=[(74,1.5),(77,.5),(81,2),(79,1),(77,1),(76,2),(74,1.5),(76,.5),(77,1),(74,1),(72,3),(0,1)];t.tune(2,0,A,78);t.tune(2,32,[(p+0 if p else 0,d) for p,d in B],80)
    t.drum(9,70,[(i*.5,.6+.4*(i%2)) for i in range(8)],52);t.drum(9,64,[(0,1),(1.5,.7),(2.5,.8)],50);return t
def wild():
    t=T(78,16,3);C=['Dm','Dm','Bb','A','Dm','Gm','Eb','A','Dm','F','Gm','A','Bb','Gm','Eb','A'];t.inst(0,48,86,64,95);t.inst(1,42,104,46,80);t.inst(2,46,96,86,85);t.inst(3,11,84,100,90);t.inst(4,77,96,40,100);t.inst(5,116,96,64,80);t.inst(6,52,70,64,100);t.inst(7,14,70,30,100);t.inst(9,0,70)
    t.pad(0,C,55,62);t.bass(1,C,43,74,((0,3),(3,1)));t.arp(2,C,57,66,[0,2,3,4,5,4,3,2],d=1.5);t.arp(3,C,74,58,[4,None,3,4,None,2,4,None],d=.7);t.pad(6,C,64,44,2)
    t.tune(4,16,[(74,3),(76,.5),(77,.5),(74,2),(70,2),(69,3),(67,1),(69,3),(0,1)],74);t.tune(4,48,[(77,2),(79,1),(77,1),(74,3),(72,1),(70,2),(67,2),(69,3),(0,1)],76)
    t.drum(5,45,[(0,1),(1.5,.55),(2,.8),(3.5,.5)],74);t.drum(7,62,[(0,1)],58,range(0,16,4));t.drum(9,70,[(i*.5,.5+.5*(i%2)) for i in range(8)],40);return t
def dark():
    t=T(68,14,4);C=['Dm','Eb','Dm','Bbm','Gm','A','Dm','Dm','Eb','Gm','Bbm','A','Gm','A'];t.inst(0,52,100,64,110);t.inst(1,44,84,40,95);t.inst(2,19,62,64,110);t.inst(3,14,86,90,110);t.inst(4,47,92,64,100);t.inst(5,42,96,80,90);t.inst(6,11,82,100,100);t.inst(9,0,60)
    t.pad(0,C,60,64);t.pad(1,C,67,58);t.bass(2,C,38,60);t.arp(6,C,70,58,[0,None,3,None,4,None,2,3],d=1.6);t.bass(4,C,38,76,((0,.5),(.5,.4),(2.5,.5)));t.drum(3,74,[(0,1),(2,.6)],62,range(0,14,2));t.tune(5,0,[(50,3),(53,1),(51,4),(50,2),(57,2),(53,4),(55,3),(50,1),(49,4),(50,8),(51,3),(55,1),(55,4),(53,4),(49,4),(55,3),(58,1),(57,4)],78);t.drum(9,53,[(3,1)],26,range(1,14,4));return t
def ember():
    t=T(96,16,5);C=['Dm','Dm','Eb','Dm','Gm','Gm','Bb','A','Dm','F','Eb','Dm','Bb','Gm','A','A'];t.inst(0,48,92,60,85);t.inst(1,60,96,80,85);t.inst(2,117,98,50,75);t.inst(3,116,104,64,75);t.inst(4,45,92,44,80);t.inst(5,52,78,64,100);t.inst(6,43,90,64,60);t.inst(9,0,66)
    t.pad(0,C,55,64);t.arp(4,C,57,72,[0,0,3,0,4,0,3,2],d=.35);t.bass(6,C,40,80,((0,1.4),(1.5,.5),(2,1.8)));t.pad(5,C,65,50,2);t.tune(1,0,[(62,3),(65,1),(63,2),(62,2),(67,3),(70,1),(69,4),(62,2),(69,2),(67,2),(65,2),(65,2),(62,2),(61,4)] ,80);t.tune(1,32,[(69,3),(65,1),(67,2),(63,2),(62,4),(70,3),(69,1),(67,4),(69,8)],82)
    t.drum(3,43,[(0,1),(.75,.6),(1.5,.8),(2,.9),(3,.7),(3.5,.6)],86);t.drum(2,52,[(1,.7),(2.5,.6),(3.25,.5),(3.75,.7)],74);t.drum(9,69,[(i*.5,.6+.4*(i%2)) for i in range(8)],44);return t
def war(bpm,bars,boss):
    t=T(bpm,bars,6+boss);C=['Dm','Dm','Bb','C','Dm','Dm','Gm','A'] if not boss else ['Dm','Eb','Dm','C','Bb','Gm','Eb','A'];t.inst(0,48,104,50,60);t.inst(1,61,100,78,70);t.inst(2,116,118,64,60);t.inst(3,117,104,44,60);t.inst(4,52,96,64,90);t.inst(5,43,100,64,50);t.inst(6,47,100,70,70);t.inst(7,19,60 if boss else 0,64,90);t.inst(8,48,88,80,80);t.inst(9,0,80)
    P=[0,0,3,0,4,0,3,0,5,0,4,0,3,0,2,1];t.arp(0,C,50,84,P,.25,.2);t.arp(8,C,62,64,[0,None,None,2,None,None,3,None],.5,.4);t.bass(5,C,38,92,((0,.7),(1,.4),(1.5,.4),(2,.7),(3,.4),(3.5,.4)));t.pad(4,C,62 if not boss else 65,70)
    if boss:t.pad(7,C,50,62)
    t.drum(2,41,[(0,1),(.75,.7),(1.5,.9),(2,.85),(2.75,.7),(3,.8),(3.5,.9)],104);t.drum(3,48,[(i*.25,[.8,.35,.5,.35][i%4]) for i in range(16)],74);t.drum(9,38,[(1,1),(3,1),(3.75,.5)],58);t.drum(9,49,[(0,1)],62,range(0,bars,8));t.drum(9,42 if not boss else 51,[(i*.5,.7) for i in range(8)],40);t.drum(6,38,[(3+i*.125,.4+i*.07) for i in range(8)],86,range(3,bars,4))
    H=[(62,1.5),(62,.5),(65,2),(69,3),(67,1),(65,1.5),(62,.5),(58,2),(60,4)] if not boss else [(74,1),(0,.5),(74,.5),(75,2),(74,1),(70,1),(67,2),(65,1),(67,1),(69,2),(74,4)]
    for k in range(0,bars*4,32):t.tune(1,k,H,94);t.tune(1,k+16,[(p+(3 if p in(62,65) else 0) if p else 0,d) for p,d in H] if not boss else [(70,2),(69,2),(67,2),(70,2),(75,3),(74,1),(73,4)],96)
    return t
os.makedirs(OUT,exist_ok=True);J=[('village',village(),.95),('wild',wild(),1),('dark',dark(),1),('ember',ember(),1.05),('fight',war(132,24,0),1.2),('boss',war(146,24,1),1.25)]
with ThreadPoolExecutor(4) as p:list(p.map(lambda j:j[1].render(j[0],j[2]),J))
