"""Takes the motions the game uses out of the KayKit packs (CC0) and packs them small.  clips.py <folder with the packs> <out file>"""
import sys,json,struct,glob,numpy as np,os
from scipy.spatial.transform import Rotation as Ro,Slerp
B=['hips','spine','chest','head','upperarm.l','lowerarm.l','hand.l','upperarm.r','lowerarm.r','hand.r','upperleg.l','lowerleg.l','foot.l','toes.l','upperleg.r','lowerleg.r','foot.r','toes.r']
FPS=20
USE=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/clips.json'))
def load(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);b=d[28+n:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];return np.frombuffer(b,np.float32,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
    return g,acc
F={k:load(glob.glob(sys.argv[1]+'/**/'+k+'.glb',recursive=True)[0]) for k in ('Barbarian','Skeleton_Minion')}
g,_=F['Barbarian'];N=g['nodes'];ID={x['name']:i for i,x in enumerate(N)};PA={c:i for i,x in enumerate(N) for c in x.get('children',[])}
def world(i):
    x=N[i];R=Ro.from_quat(x.get('rotation',[0,0,0,1]));t=np.array(x.get('translation',[0,0,0]),float)
    if i in PA:
        r,p=world(PA[i]);return r*R,r.apply(t)+p
    return R,t
W=[world(ID[b]) for b in B];json.dump({'R':[w[0].as_matrix().round(6).tolist() for w in W],'P':[w[1].round(6).tolist() for w in W]},open(os.path.dirname(os.path.abspath(__file__))+'/bones.json','w'))
hd=[];data=b''
for nm,(src,clip,*o) in USE.items():
    g,acc=F[src];nodes=g['nodes'];a=[x for x in g['animations'] if x['name']==clip][0];ch={}
    for c in a['channels']:s=a['samplers'][c['sampler']];ch[(nodes[c['target']['node']]['name'],c['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']))
    T=max(t[-1] for t,_ in ch.values());t0,t1=(o+[0,None])[:2] if len(o)>1 else (0,None);t1=t1 or T;k=max(1,round((t1-t0)*FPS));ts=np.linspace(t0,t1,k+1)
    rest={x['name']:x for x in nodes}
    def quat(b):
        if (b,'rotation') not in ch:return Ro.from_quat(np.repeat([rest[b].get('rotation',[0,0,0,1])],len(ts),0))
        t,q=ch[(b,'rotation')];return Ro.from_quat(np.repeat(q,len(ts),0)) if len(t)<2 else Slerp(t,Ro.from_quat(q))(ts.clip(t[0],t[-1]))
    out=np.zeros((k+1,18,4),np.int16)
    for i,b in enumerate(B):
        q=quat(b)
        if b.startswith('hand'):q=quat('wrist'+b[4:])*q
        q=q.as_quat();
        for j in range(1,len(q)):
            if q[j]@q[j-1]<0:q[j]*=-1
        out[:,i]=np.round(q*32767)
    root=np.zeros((k+1,3))
    t,v=ch.get(('hips','translation'),(np.array([0.]),np.array([rest['hips']['translation']])));root=np.stack([np.interp(ts,t,v[:,c]) for c in range(3)],1)/rest['hips']['translation'][1]
    hd.append([nm,k,round(float(t1-t0),3),len(data)]);data+=out.tobytes()+np.round(root*8192).clip(-32767,32767).astype(np.int16).tobytes();data+=b'\0'*((4-len(data)%4)%4)
h=json.dumps(hd,separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4);open(sys.argv[2],'wb').write(struct.pack('<I',len(h))+h+data);print([(x[0],x[1],x[2]) for x in hd],len(data))
