"""Builds the sound effects: recorded CC0 hits, steps and coins from Kenney, a few BSD-3 recordings from Freedoom, and layers made here.
usage: snd.py <kenney impact Audio dir> <kenney rpg OGG dir> <freedoom2.wad> <out dir>"""
import sys,os,struct,subprocess,numpy as np
from scipy import signal as sg
from concurrent.futures import ThreadPoolExecutor
KI,KR,WAD,OUT=sys.argv[1:5];SR=44100;R=np.random.default_rng(7);D={}
W=open(WAD,'rb').read();_n,_o=struct.unpack('<ii',W[4:12])
def fd(name,rate=1.):
    for i in range(_n):
        p,s,nm=struct.unpack('<ii8s',W[_o+i*16:_o+i*16+16])
        if nm.rstrip(b'\0').decode()=='DS'+name:
            r=struct.unpack('<HHI',W[p:p+8])[1];x=(np.frombuffer(W[p+24:p+s-16],np.uint8).astype(float)-128)/128;return res(x,r*rate)
    raise KeyError(name)
def res(x,sr):n=int(len(x)*SR/sr);return sg.resample(x,n) if n<4e5 else np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
def ff(f,rate=1.):x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);return res(x,SR*rate) if rate!=1 else x
ki=lambda n,i,r=1.:ff(f'{KI}/{n}_00{i}.ogg',r)
kr=lambda n,r=1.:ff(f'{KR}/{n}.ogg',r)
def nm(x):return x/(np.abs(x).max()+1e-9)
def mix(*a): # (signal, gain, start seconds)
    a=[(x,g,int(t*SR)) for x,g,t in a];y=np.zeros(max(len(x)+t for x,g,t in a))
    for x,g,t in a:y[t:t+len(x)]+=nm(x)*g
    return y
def f(x,lo=None,hi=None,o=2):
    if lo:x=sg.sosfilt(sg.butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sg.sosfilt(sg.butter(o,min(hi,20000),'lp',fs=SR,output='sos'),x)
    return x
t_=lambda d:np.arange(int(d*SR))/SR
noise=lambda d:R.standard_normal(int(d*SR))
def env(d,a,k):t=t_(d);return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)*k)
def sweep(d,f0,f1,q=1.2,peak=.4,pw=2.): # air being cut: noise through a moving band
    n=noise(d);N=512;F,T,Z=sg.stft(n,SR,nperseg=N,noverlap=N-128);u=T/d;c=f0+(f1-f0)*np.exp(-((u-peak)/.22)**2);g=np.exp(-(np.log(np.maximum(F,30)[:,None]/c[None])**2)*q*2);y=sg.istft(Z*g,SR,nperseg=N,noverlap=N-128)[1];y=y[:len(n)];u=np.arange(len(y))/len(y);return y*np.exp(-((u-peak)/.2)**pw)
def ring(d,base,k=6,modes=(1,2.32,3.86,5.4,7.1,9.3,11.7),det=.004): # steel blade
    t=t_(d);return sum(np.sin(2*np.pi*base*m*(1+R.uniform(-det,det))*t+R.uniform(0,6))*np.exp(-t*k*(.6+.35*i))*R.uniform(.5,1)/(1+.25*i) for i,m in enumerate(modes))
def boomy(d,f0,f1,k):t=t_(d);p=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*14))/SR;return np.tanh(np.sin(p)*2.2)*np.exp(-t*k)
def room(x,s=.35,m=.16): # short room tail, baked in so the phone does not have to calculate it
    n=int(s*SR);ir=R.standard_normal(n)*np.exp(-np.arange(n)/n*6);ir=f(ir,250,5200);ir/=np.sqrt((ir**2).sum());w=np.convolve(x,ir) if len(x)<3e4 else sg.fftconvolve(x,ir);y=np.pad(x,(0,n-1))+w*m;return y
def out(name,x,peak=.9,drive=1.,tail=.35,wet=.16,lo=70):
    x=room(nm(f(x,lo)),tail,wet) if wet else nm(f(x,lo))
    # presence: a phone speaker mostly plays 500 Hz to 6 kHz
    x=nm(x+.6*sg.sosfilt(sg.butter(1,[700,5500],'bp',fs=SR,output='sos'),x));S=np.abs(np.fft.rfft(x))**2;q=S[np.fft.rfftfreq(len(x),1/SR)>500].sum()/S.sum()
    if q<.5:h=f(x,500);l=x-h;x=nm(h*np.sqrt(.5/max(q,.02))+l*np.sqrt(.5/(1-q)))
    x=np.tanh(x*drive*1.4);x=nm(x)*peak
    a=np.abs(x)>.004;e=len(a)-a[::-1].argmax();b=max(0,a.argmax()-20);x=x[b:e];n=min(len(x),int(.02*SR));x[-n:]*=np.linspace(1,0,n);D[name]=x
def var(name,g,n=3,**k):
    for i in range(n):out(f'{name}{i+1}',g(i),**k)
crack=lambda d=.03:f(noise(d),1500,9000)*env(d,.0006,170)
wet=lambda i,d=.35:f(noise(d),300,3200)*np.repeat(R.uniform(0,1,int(d*SR/420)+1)**2.2,420)[:int(d*SR)]*env(d,.004,9) # torn, dripping flesh
# steps on earth and leaves, stone, water, cinders
# The player hears these three times a second: a soft, dark pat with a slow start, no clicks, no distortion, nothing sharp above 1 kHz.
def soft(name,g,n=5,hi=900,d=.17):
    for i in range(n):
        x=g(i);x=np.pad(x,(0,max(0,int(d*SR)-len(x))))[:int(d*SR)];p=max(0,int(np.abs(x).argmax())-int(.03*SR));x=np.pad(x[p:],(0,p))
        x=f(f(x,110,hi,2),None,hi*1.3,2);t=t_(d)[:len(x)];x=x*np.sin(np.minimum(t/.022,1)*np.pi/2)**2*np.exp(-t*15)*np.minimum((d-t)/.04,1);D[f'{name}{i+1}']=nm(x)*.5
pad_=lambda:boomy(.12,170,105,30)
soft('s_grass',lambda i:mix((ki('footstep_snow',i),1,0),(ki('footstep_grass',i),.4,0),(pad_(),.3,.004)))
soft('s_stone',lambda i:mix((ki('footstep_snow',i),.8,0),(ki('footstep_concrete',i),.35,0),(pad_(),.45,.004)),hi=800)
soft('s_water',lambda i:mix((sweep(.2,350,900,1.,.35),1,0),(ki('footstep_snow',i),.4,0)),4,hi=1100,d=.2)
soft('s_ash',lambda i:mix((ki('footstep_snow',i),1,0),(pad_(),.3,.004)),hi=850)
# blades
var('swing',lambda i:mix((sweep(.3,500,[3300,4100,2900][i],1.1,.42),1,0),(sweep(.24,1800,7800,1.6,.45),.45,.02),(ring(.4,[1180,1420,990][i],11),.07,.08)),3,wet=.08)
var('swingbig',lambda i:mix((sweep(.46,300,[2500,2900][i],1.,.45),1,0),(sweep(.36,1500,6500,1.5,.5),.5,.04),(ring(.7,[820,930][i],6),.13,.14),(kr('drawKnife2'),.25,.05)),2,wet=.14)
var('cut',lambda i:mix((crack(),.8,0),(ki('impactPunch_medium',i),.9,0),(wet(i,.3),.8,.01),(ring(.3,[2100,2500,1900,2300][i],16),.16,0),(kr(['knifeSlice','knifeSlice2'][i%2]),.6,0)),4,drive=1.4,wet=.08)
var('thud',lambda i:mix((ki('impactPunch_heavy',i),1,0),(crack(),.45,0),(ki('impactSoft_heavy',i),.6,0),(wet(i,.2),.35,.02)),4,drive=1.5,wet=.08)
var('crit',lambda i:mix((ki('impactPunch_heavy',i+1),1,0),(ki('impactWood_heavy',i,1.3),.55,.012),(wet(i,.5),1,.02),(boomy(.3,170,60,12),.8,0),(crack(),.8,0)),3,drive=1.6,wet=.12)
var('gore',lambda i:mix((fd('SLOP',[1,.86,1.15][i]),1,0),(wet(i,.7),.9,.02),(ki('impactSoft_heavy',i),.7,0),(boomy(.25,140,55,14),.6,0),(f(noise(.5),500,2600)*np.repeat(R.uniform(0,1,60)**4,368)[:int(.5*SR)]*env(.5,.05,5),.5,.25)),3,drive=1.4,wet=.12)
var('bonehit',lambda i:mix((ki('impactWood_heavy',i,1.35),1,0),(ki('impactPlank_medium',i,1.6),.7,.02),(ki('impactWood_light',i,1.2),.5,.07),(crack(),.5,0)),3,wet=.14)
var('clash',lambda i:mix((ki('impactMetal_heavy',i),.8,0),(ki('impactPlate_light',i),.35,0),(ring(1.0,[1240,1510,1090][i],5),.8,0),(crack(),1,0),(ring(.5,[3300,3900,2900][i],12),.4,.005)),3,tail=.6,wet=.2)
# bows, slings and blasters
var('arrow',lambda i:mix((f(ki('impactPlank_medium',i,1.7),300),.7,0),(np.sin(2*np.pi*(210+20*i)*t_(.18)+3*np.sin(2*np.pi*38*t_(.18)))*env(.18,.002,22),.5,0),(sweep(.26,1300,6200,1.8,.3),1,.02)),3,wet=.06)
var('sling',lambda i:mix((ki('impactGeneric_light',i,1.1),.8,0),(sweep(.22,700,3800,1.3,.35),.9,.01),(crack(),.4,0),(f(noise(.18),2500)*env(.18,.002,24),.3,0)),3,wet=.06)
var('gun',lambda i:mix((fd('PISTOL',[1,1.08,.94][i]),1,0),(crack(.05),1,0),(boomy(.22,230,70,18),.7,0),(fd('PLASMA',1.2),.45,.01),(f(noise(.35),400,3500)*env(.35,.004,13),.5,.01)),3,drive=1.7,tail=.6,wet=.2)
var('spell',lambda i:mix((sweep(.5,600,5200,1.6,.3),1,0),(fd('FIRSHT',1.25)[:int(.7*SR)],.55,0),(sum(np.sin(2*np.pi*h*t_(.6))*env(.6,.01,8+j*2) for j,h in enumerate([660+60*i,990+90*i,1650,2320])),.4,.02)),3,tail=.7,wet=.25)
# magic and blasts
var('boom',lambda i:mix((fd('RXPLOD',[1.1,1.3,1.][i])[:int(1.5*SR)],1,0),(boomy(.8,150,42,5),.9,0),(f(noise(1.1),120,2600)*env(1.1,.004,4.5),.9,0),(crack(.05),1,0),(ki('impactMining',i),.6,.03)),3,drive=1.8,tail=.8,wet=.18)
var('blast',lambda i:mix((fd('FIRXPL',[1,1.2,.88][i]),1,0),(fd('BAREXP',[1.1,.95,1.25][i]),.7,0),(boomy(.4,190,60,9),.8,0),(crack(.04),.8,0),(f(noise(.5),500,4200)*env(.5,.003,9),.6,.01)),3,drive=1.6,tail=.6,wet=.15)
var('bolt',lambda i:mix((f(noise(.12),1200)*np.repeat(R.uniform(0,1,60)**2,89)[:int(.12*SR)],1,0),(crack(.08),1.2,0),(f(noise(1.3),150,1900)*env(1.3,.02,3.4)*(1+.5*np.sin(t_(1.3)*30+3*np.sin(t_(1.3)*9))),.9,.04),(boomy(.9,120,45,4),.6,.05)),3,drive=1.7,tail=.9,wet=.2)
bell=lambda fs,d,k,s=.06:mix(*[(sum(np.sin(2*np.pi*h*m*t_(d))*env(d,.004,k*(1+.6*q))/(1+q) for q,m in enumerate([1,2.01,3.02,5.4])),1,j*s) for j,h in enumerate(fs)])
out('shield',mix((bell([392,587,784,1175],1.2,4),1,0),(sweep(.7,400,3600,1.4,.35),.8,0),(ki('impactBell_heavy',2),.5,.02)),tail=1.,wet=.3)
out('heal',mix((bell([523,659,784,1047,1319],1.1,3.6,.08),1,0),(sweep(1.,2500,8000,2.,.5),.35,0)),tail=1.,wet=.35)
out('cast',mix((sweep(.5,350,5200,1.3,.55),1,0),(bell([330,495,660],.7,6,.04),.6,.05),(fd('FIRSHT',.9)[:int(.8*SR)],.4,.02)),tail=.7,wet=.25)
out('dash',mix((sweep(.36,350,3400,1.,.35),1,0),(kr('cloth1'),.5,0),(boomy(.2,160,70,16),.5,0)),wet=.08)
out('meteor',mix((sweep(.8,4200,700,1.1,.75),1,0),(fd('FIRSHT',.8)[:int(.9*SR)],.7,0)),tail=.5)
out('orb',mix((bell([880,1320,1760],.5,8,.05),1,0),(sweep(.3,1500,6000,2.,.3),.3,0)),tail=.6,wet=.3)
out('portal',mix((sweep(1.5,250,3000,1.2,.5),1,0),(bell([220,330,440,660],1.6,2,.12),.6,0),(fd('TELEPT',.8),.5,.1)),tail=1.2,wet=.35)
# things
out('coin',mix((kr('handleCoins2'),.7,0),(ring(.5,2640,9,(1,1.51,2.4,3.3)),.45,.02)),wet=.08)
out('coins',mix((kr('handleCoins'),1,0),(kr('handleCoins2'),.8,.18),(ring(.6,2900,8,(1,1.5,2.3)),.3,.1)),wet=.1)
out('equip',mix((kr('beltHandle1'),.7,0),(ki('impactPlate_medium',1),.7,.12),(kr('metalLatch'),.8,.2),(kr('cloth2'),.5,0)),wet=.12)
out('chest',mix((kr('creak1'),1,0),(kr('metalLatch'),.9,0),(ki('impactWood_medium',2,.8),.8,.45)),tail=.6)
out('click',mix((kr('metalClick'),1,0),(ki('impactGeneric_light',2),.4,0)),wet=0,peak=.7)
out('glass1',mix((ki('impactGlass_light',1),1,0),(sweep(.4,500,1500,2,.6),.4,.1)),wet=.1)
out('glass2',mix((ki('impactGlass_heavy',0),1,0),(ki('impactGlass_medium',3),.7,.05),(ki('impactGlass_light',2),.5,.14)),wet=.12)
var('smash',lambda i:mix((ki('impactPunch_heavy',i),1,0),(ki('impactMining',i),.8,0),(boomy(.4,130,48,9),.9,0),(crack(),.5,0)),2,drive=1.6,wet=.14)
# monsters
for n,s,r in [('d_small','PODTH3',1.15),('d_beast','SGTDTH',1.),('d_big','BRSDTH',.9),('d_ghost','VILDTH',.95),('d_zombie','PODTH1',.85),('d_boss','CYBDTH',.85),('a_beast','SGTATK',1.05),('a_big','BRSSIT',1.15),('a_small','BGSIT1',1.35),('a_zombie','POSACT',.85),('a_ghost','PEPAIN',.9),('p_beast','DMPAIN',1.1),('p_zombie','POPAIN',.9)]:out(n,fd(s,r)[:int(2.6*SR)],drive=1.3,wet=.18,tail=.6)
os.makedirs(OUT,exist_ok=True)
def save(k):
    x=(D[k]*32767).astype(np.int16).tobytes();subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-c:a','libvorbis','-q:a','2.5',f'{OUT}/{k}.ogg'],input=x,check=True);return os.path.getsize(f'{OUT}/{k}.ogg')
with ThreadPoolExecutor(4) as p:s=list(p.map(save,D))
for k in D:
    x=D[k];S=np.abs(np.fft.rfft(x))**2;F=np.fft.rfftfreq(len(x),1/SR);print(f'{k}:{len(x)/SR:.2f}s/{S[F>500].sum()/S.sum():.0%}',end='  ')
print('\n',len(D),'sounds',sum(s)//1024,'KB')
