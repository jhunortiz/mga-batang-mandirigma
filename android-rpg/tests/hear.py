"""How steady is the sound on a phone speaker (500 Hz up)? usage: hear.py file..."""
import sys,subprocess,numpy as np
from scipy import signal as sg
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    if not len(x):print(f,"empty");continue
    h=sg.sosfilt(sg.butter(3,500,'hp',fs=48000,output='sos'),x);n=len(h)//4800;r=np.sqrt((h[:n*4800].reshape(n,-1)**2).mean(1));d=20*np.log10(r+1e-7)
    hard=np.abs(np.diff(x));print(f,f'{len(x)/48000:.0f}s  median {np.median(d):.0f} dB  loud {np.percentile(d,95):.0f}  quiet {np.percentile(d,5):.0f}  time under -45 dB: {(d<-45).mean():.0%}  digital silence runs >20ms: {sum(len(s)>960 for s in np.split(np.arange(len(x)),np.where(np.abs(x)>2e-5)[0]) )}  peak {np.abs(x).max():.2f}')
