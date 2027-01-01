"""Writes a model without bones (a helmet) for the game: width 1, centred, y up.
thing.py <name> <out dir>   reads /tmp/m3/<name>.npz and _t.png"""
import sys,json,struct,numpy as np
from PIL import Image
n,out=sys.argv[1:3];d=np.load('/tmp/m3/'+n+'.npz');V,T,N,UV=d['V'],d['T'],d['N'],d['UV'];V=V*[1,1,json.load(open(__file__.replace('thing.py','joints.json'))).get(n,{}).get('sz',1)];lo,hi=V.min(0),V.max(0);P=(V-(lo+hi)/2)/max(hi-lo)
hd=json.dumps({'n':len(P),'t':len(T),'s':1,'box':[round(float(v),3) for v in (hi-lo)/max(hi-lo)]},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
pos=np.zeros((len(P),4),np.int16);pos[:,:3]=np.round(P*32767);nr=np.zeros((len(P),4),np.int8);nr[:,:3]=np.round(N*127)
open(f'{out}/{n}.m3','wb').write(struct.pack('<I',len(hd))+hd+pos.tobytes()+nr.tobytes()+np.round(UV.clip(0,1)*65535).astype(np.uint16).tobytes()+np.zeros((len(P),4),np.uint8).tobytes()*2+T.astype(np.uint16).tobytes())
Image.open('/tmp/m3/'+n+'_t.png').convert('RGB').resize((512,512),Image.LANCZOS).save(f'{out}/{n}.webp',quality=86);print(n,len(P),len(T),(hi-lo)/max(hi-lo))
