"""Adds acrobatic motions of the CMU motion capture library (mocap.cs.cmu.edu, free to use, NSF EIA-0196217) to moves.bin.
python -I cmu.py <folder with <id>.glb skeletons> <moves.bin>   (run clips.py first; running this again replaces the same clips)"""
import sys,json,struct,os,numpy as np
from scipy.spatial.transform import Rotation as Ro,Slerp
from scipy.ndimage import gaussian_filter1d
HERE=os.path.dirname(os.path.abspath(__file__));D=sys.argv[1];OUT=sys.argv[2]
B=['hips','spine','chest','head','upperarm.l','lowerarm.l','hand.l','upperarm.r','lowerarm.r','hand.r','upperleg.l','lowerleg.l','foot.l','toes.l','upperleg.r','lowerleg.r','foot.r','toes.r']
PA=[-1,0,1,2,2,4,5,2,7,8,0,10,11,12,0,14,15,16]
SRC=['root','lowerback','thorax','head','lhumerus','lradius','lwrist','rhumerus','rradius','rwrist','lfemur','ltibia','lfoot','ltoes','rfemur','rtibia','rfoot','rtoes']
KID=[None,None,None,None,'lradius','lwrist','lhand','rradius','rwrist','rhand','ltibia','lfoot','ltoes','ltoes_end','rtibia','rfoot','rtoes','rtoes_end']
CH=[None]*4+[5,6,None,8,9,None,11,12,13,None,15,16,17,None]
# name: file, start, end, way of travel (1 forward, -1 backward), seconds in the file
USE={'bflip':('88_01',.44,1.82,-1),'fflip':('88_01',1.62,.5,1),'sflip':('90_08',1.36,2.26,1),'kick':('88_06',.72,1.8,1)}
bj=json.load(open(HERE+'/bones.json'));RT=[Ro.from_matrix(r) for r in bj['R']];PT=np.array(bj['P'])
class Clip:
    def __init__(s,f):
        d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);b=d[28+n:]
        def acc(i):
            a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];ty={5126:np.float32,5122:np.int16}[a['componentType']];r=np.frombuffer(b,ty,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c);return r/32767 if ty==np.int16 else r
        N=s.N=g['nodes'];s.id={x.get('name'):i for i,x in enumerate(N)};s.pa={c:i for i,x in enumerate(N) for c in x.get('children',[])};s.ch={};a=g['animations'][0]
        for c in a['channels']:q=a['samplers'][c['sampler']];s.ch[(c['target']['node'],c['target']['path'])]=(acc(q['input'])[:,0],acc(q['output']))
    def world(s,ts,rest=False):
        R={};P={}
        def go(i):
            if i in R:return
            x=s.N[i];q=np.repeat([x.get('rotation',[0,0,0,1])],len(ts),0);p=np.repeat([x.get('translation',[0,0,0])],len(ts),0).astype(float)
            if not rest and (i,'rotation') in s.ch:t,v=s.ch[(i,'rotation')];q=Slerp(t,Ro.from_quat(v))(np.clip(ts,t[0],t[-1])).as_quat() if len(t)>1 else np.repeat(v,len(ts),0)
            if not rest and (i,'translation') in s.ch:t,v=s.ch[(i,'translation')];p=np.stack([np.interp(ts,t,v[:,c]) for c in range(3)],1)
            r=Ro.from_quat(q)
            if i in s.pa:k=s.pa[i];go(k);R[i]=R[k]*r;P[i]=P[k]+R[k].apply(p)
            else:R[i]=r;P[i]=p
        for i in range(len(s.N)):go(i)
        return R,P
def least(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);return Ro.identity() if s<1e-6 else Ro.from_rotvec(c/s*np.arctan2(s,a@b))
raw=open(OUT,'rb').read();n=struct.unpack('<I',raw[:4])[0];hd=json.loads(raw[4:4+n]);data=raw[4+n:]
cut=min([h[3] for h in hd if h[0] in USE]+[len(data)]);hd=[h for h in hd if h[0] not in USE];data=data[:cut]
for nm,(f,t0,t1,way) in USE.items():
    c=Clip(f'{D}/{f}.glb');k=round(abs(t1-t0)*24);ts=np.linspace(t0,t1,k+1);R,P=c.world(ts);R0,P0=c.world(np.zeros(1),True);I=c.id
    trav=P[I['root']][-1]-P[I['root']][0];yaw=Ro.from_euler('y',np.arctan2(trav[0]*way,trav[2]*way)).inv()
    if way>0 and t0>t1 or way<0:pass
    W=[]
    for j,b in enumerate(B):
        d=R[I[SRC[j]]]*R0[I[SRC[j]]][0].inv()
        if KID[j] and CH[j]:A=least(PT[CH[j]]-PT[j],P0[I[KID[j]]][0]-P0[I[SRC[j]]][0])
        elif j in(6,9):A=least(np.array([1. if j==6 else -1.,0,0]),P0[I[KID[j]]][0]-P0[I[SRC[j]]][0])
        else:A=Ro.identity()
        if j in(12,13,16,17):A=Ro.identity()
        W.append(yaw*d*A*RT[j])
    out=np.zeros((k+1,18,4),np.int16)
    for j in range(18):
        q=(W[j] if PA[j]<0 else W[PA[j]].inv()*W[j]).as_quat()
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]*=-1
        out[:,j]=np.round(q*32767)
    foot=min(P0[I['ltoes']][0][1],P0[I['rtoes']][0][1]);y=P[I['root']][:,1]/P0[I['root']][0][1];root=np.stack([y*0,gaussian_filter1d(y,.6),y*0],1)
    hd.append([nm,k,round(abs(t1-t0),3),len(data)]);data+=out.tobytes()+np.round(root*8192).clip(-32767,32767).astype(np.int16).tobytes();data+=b'\0'*((4-len(data)%4)%4)
    print(nm,k,yaw.as_euler('yxz',degrees=True).round(),y.round(2)[::4])
h=json.dumps(hd,separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4);open(OUT,'wb').write(struct.pack('<I',len(h))+h+data);print(len(data))
