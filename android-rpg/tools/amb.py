"""Ambience and small extras from Meta Open Sound, oculus-audio-pack (CC0-1.0). usage: amb.py <ogg folder>"""
import sys,subprocess as sp,numpy as np,os
S=sys.argv[1]+'/';O='www/snd/';SR=32000
def rd(f,ch=1):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',S+f+'.ogg','-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
def wr(a,n,db,q=1):
    r=np.sqrt((a**2).mean());a=a*(10**(db/20)/max(r,1e-6));p=np.abs(a).max();a=a if p<.9 else a*.9/p
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(a.shape[1]),'-i','-','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],input=a.astype(np.float32).tobytes(),check=True);print(n,round(len(a)/SR,1),os.path.getsize(O+n+'.ogg'))
def loop(f,n,a,l,db): # a seamless piece: the end is faded into the start
    x=rd(f);x=x[int(a*SR):int((a+l+2)*SR)];k=2*SR;t=np.linspace(0,1,k)[:,None];y=x[:-k].copy();y[:k]=y[:k]*np.sqrt(t)+x[-k:]*np.sqrt(1-t);wr(y,n,db,0)
loop('RAINVege_ForestRain_LOOP_01','amb_rain',2,20,-24);loop('WATRWave_OceanWaves_LOOP_01','amb_sea',1,28,-24);loop('DSGNDron_DroneCreepy_OS_02','amb_deep',6,30,-26)
for i,f in enumerate(['WOODFric_CreaksCreepyReverb_OS_01','CREAMnstr_CreatureCreepyReverb_OS_02','CREAMnstr_CreatureCreepyReverb_OS_03','METLFric_ScratchCreepyReverb_OS_02','VOXWhsp_WhispersCreepy_OS_01']):wr(rd(f),f'eerie{i+1}',-24,0)
wr(rd('METLImpt_HammerAnvil_OS_01'),'anvil',-18,2)
a=rd('WHSH_WhooshMedium_OS_03');b=rd('CLOTHMvmt_MovementWithGear_OS_01')[:len(a)*2];m=np.zeros((max(len(a),len(b)),1),np.float32);m[:len(a)]+=a*.9;m[:len(b)]+=b*.6;wr(m,'roll',-22,1)
# thunder: noise that gets darker while it rolls away
g=np.random.default_rng(5);n=int(4.2*SR);t=np.arange(n)/SR;out=np.zeros(n)
from scipy.signal import butter,lfilter
for fc,dec,v,at in((900,.16,.9,0),(260,.7,1.,.03),(95,1.5,1.5,.1),(150,.9,.8,.75),(80,1.2,1.,1.5)):
    w=lfilter(*butter(2,fc/(SR/2)),g.standard_normal(n));w/=w.std();u=np.maximum(0,t-at);out+=v*w*np.where(t>at,np.minimum(1,u/.02)*np.exp(-u/dec),0)*(1+.5*np.interp(t,np.arange(0,4.4,.11),g.standard_normal(40)))
out*=np.minimum(1,(4.2-t)/.6);wr(out[:,None],'thunder',-20,0)
