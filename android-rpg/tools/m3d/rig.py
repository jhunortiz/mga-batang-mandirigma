"""Gives a model bones and writes it for the game.
rig.py <name> <kind> <out dir>     kind: a line in joints.json. Points are parts of the front picture: x from the middle, y from the feet up (height = 1)"""
import sys,json,struct,numpy as np,os
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from PIL import Image
n,kind,out=sys.argv[1:4];here=os.path.dirname(os.path.abspath(__file__));D='/tmp/m3/'
d=np.load(D+n+'.npz');V,T,N,UV=d['V'].astype(np.float64),d['T'],d['N'].astype(np.float64),d['UV']
J=json.load(open(here+'/joints.json'))[kind];K=json.load(open(here+'/bones.json'))
h=V[:,1].max()-V[:,1].min();V=(V-[0,V[:,1].min(),0])/h
_c=(V[:,0].max()+V[:,0].min())/2
if abs(_c)>.05:V[:,0]-=_c # some shapes come out beside the middle
if abs(_c)>.05:V[:,2]-=np.median(V[:,2])
B=['hips','spine','chest','head','upperarm.l','lowerarm.l','hand.l','upperarm.r','lowerarm.r','hand.r','upperleg.l','lowerleg.l','foot.l','toes.l','upperleg.r','lowerleg.r','foot.r','toes.r']
PA=[-1,0,1,2,2,4,5,2,7,8,0,10,11,12,0,14,15,16]
def mid(x,y,r=.035):
    s=V[(abs(V[:,0]-x)<r)&(abs(V[:,1]-y)<r)&(V[:,2]>ZB)];return 0. if len(s)<3 else (s[:,2].min()+s[:,2].max())/2
ZB=-9;cx=J.get('cx',0);P=np.zeros((18,3))
def put(i,x,y,z=None):P[i]=[cx+x,y,mid(cx+x,y) if z is None else z]
bz=mid(cx,(J['hip'][1]+J['neck'])/2,.05) if 'bz' not in J else J['bz']
ZB=bz-.055 if 'wx' in J else -9
put(0,0,J['hip'][1]+.02,bz);put(1,0,J['hip'][1]+.08,bz);put(2,0,J['hip'][1]+(J['neck']-J['hip'][1])*.55,bz);put(3,0,J['neck'],bz)
for s,a in ((1,4),(-1,7)):
    for k,q in enumerate(('shoulder','elbow','wrist')):put(a+k,s*J[q][0],J[q][1])
    P[a,2]=(P[a,2]+bz)/2
tip={}
for s,a in ((1,10),(-1,14)):
    put(a,s*J['hip'][0],J['hip'][1],bz);put(a+1,s*J['knee'][0],J['knee'][1]);put(a+2,s*J['ankle'][0],J['ankle'][1]);put(a+3,s*J['ankle'][0],.03,P[a+2,2]+J.get('foot',.07));P[a+1,2]+=.012
if 'wx' in J:P[13]=[cx+J['wx'],J['wy'],bz-.06];P[17]=[cx-J['wx'],J['wy'],bz-.06]
TIP={3:P[3]+[0,J.get('headh',.2),0],6:np.array([cx+J['hand'][0],J['hand'][1],P[6,2]]),9:np.array([cx-J['hand'][0],J['hand'][1],P[9,2]]),13:P[13]+[0,0,.06],17:P[17]+[0,0,.06]}
# how near every point is to every bone
seg=[(P[i],P[c]) for i,c in ((0,1),(1,2),(2,3))]+[(P[3],TIP[3]),(P[4],P[5]),(P[5],P[6]),(P[6],TIP[6]),(P[7],P[8]),(P[8],P[9]),(P[9],TIP[9]),(P[10],P[11]),(P[11],P[12]),(P[12],P[13]),(P[13],TIP[13]),(P[14],P[15]),(P[15],P[16]),(P[16],P[17]),(P[17],TIP[17])]
R=[.1,.1,.1,.12,.045,.035,.04,.045,.035,.04,.06,.05,.03,.03,.06,.05,.03,.03]
W=np.zeros((len(V),18))
for i,(a,b) in enumerate(seg):
    ab=b-a;t=np.clip(((V-a)@ab)/(ab@ab),0,1);dd=np.linalg.norm(V-a-t[:,None]*ab,axis=1);W[:,i]=1/(np.maximum(dd-R[i]*.8,.004)+.012)**4
x=V[:,0]-cx;y=V[:,1];sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
nk=J['neck'];up=sm(nk-.035,nk+.03,y)
# the head moves as one piece, hair and ribbons too; long hair on the back follows it a little
W[:,[0,1,2,4,5,6,7,8,9]]*=(1-up*(abs(x)<J.get('headw',.3)))[:,None];W[:,3]*=np.where(y<nk,sm(nk-J.get('hair',.06),nk,y)*.9+.0,1)
W[:,4:7]*=(sm(.02,.09,x)*(1-up))[:,None];W[:,7:10]*=(sm(.02,.09,-x)*(1-up))[:,None]
W[:,10:14]*=sm(-.06,.06,x)[:,None];W[:,14:18]*=sm(-.06,.06,-x)[:,None]
# a braid that hangs beside the right shoulder belongs to the head
if 'braid' in J:
    bx,by,bs=J['braid'];bq=(y>by-.02)&(x<-(bx-(y-by)*bs))&(y<nk+.05);W[bq]=0;W[bq,3]=1
low=y<J['hip'][1]-.02;arm=(abs(x)>J.get('armx',.2))&(y>J['hand'][1]-.05);W[np.ix_(low&~arm,[4,5,6,7,8,9])]=0;W[np.ix_(low&arm,range(10,18))]*=.02
# a skirt or a cape swings with both legs but keeps its shape
sk=J.get('skirt',0)
if sk:
    k=(y<J['hip'][1]+.02)&(y>sk)&~arm;q=sm(sk,J['hip'][1],y)[k];o=np.zeros((k.sum(),18));l=sm(-.09,.09,x[k]);o[:,0]=.35+.65*q;o[:,10]=(1-o[:,0])*l;o[:,14]=(1-o[:,0])*(1-l);W[k]=o
if 'wx' in J: # wings hang on the chest and beat by themselves
    W[:,12]+=W[:,13];W[:,16]+=W[:,17];W[:,[13,17]]=0;z=V[:,2];q=((z<bz-.05)&(abs(x)>.05)&(y>J['hip'][1]-.06)&(y<nk+.3))|((y>J['shoulder'][1]+.06)&(abs(x)>.12));q&=~((abs(x)<.1)&(y>nk-.12)&(z>bz-.09))
    k=sm(.05,.1,abs(x))[q];o=np.zeros((q.sum(),18));o[:,2]=1-k;o[:,13]=k*(x[q]>0);o[:,17]=k*(x[q]<=0);W[q]=o
if 'spider' in J:
    q=(y<J['spider'])&(abs(x)>.11);o=np.zeros((q.sum(),18));o[:,0]=.62;o[:,10]=.38*(x[q]>0);o[:,14]=.38*(x[q]<=0);W[q]=o
W/=W.sum(1,keepdims=True)
_,g=np.unique(np.round(V*1e4).astype(int),axis=0,return_inverse=True);g=g.ravel();m=g.max()+1;Wm=np.zeros((m,18));c=np.bincount(g,minlength=m);np.add.at(Wm,g,W);Wm/=c[:,None]
e=g[np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]];e=np.r_[e,e[:,::-1]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr();A.data[:]=1;A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
for _ in range(5):Wm=Wm*.45+(A@Wm)*.55
W=Wm[g]
I=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,I,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
# bones stand in this body, but turn the way the shared motions expect
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
KR=np.array(K['R']);KP=np.array(K['P']);BR=[]
CH={4:5,5:6,7:8,8:9,10:11,11:12,14:15,15:16}
for i in range(18):
    r=KR[i]
    if i in CH:r=rot(KP[CH[i]]-KP[i],P[CH[i]]-P[i])@r
    elif i in (6,9):r=rot(KP[i]-KP[i-1],TIP[i]-P[i])@r
    BR.append(BR[2] if 'wx' in J and i in (13,17) else r)
off=[];inv=[]
for i in range(18):
    p=2 if 'wx' in J and i in (13,17) else PA[i];off.append((P[i] if p<0 else BR[p].T@(P[i]-P[p])).round(5).tolist());M=np.eye(4);M[:3,:3]=BR[i].T;M[:3,3]=-BR[i].T@P[i];inv.append(M.T.ravel().round(5).tolist())
S=max(abs(V).max(),1);hd=json.dumps({'n':len(V),'t':len(T),'s':S,'off':off,'inv':inv,'leg':float(P[0,1]),**({'wing':1} if 'wx' in J else {})},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
pos=np.zeros((len(V),4),np.int16);pos[:,:3]=np.round(V/S*32767);nr=np.zeros((len(V),4),np.int8);nr[:,:3]=np.round(N*127).clip(-127,127)
uv=np.round(UV.clip(0,1)*65535).astype(np.uint16)
# points in the order they are used: faster to draw and it packs smaller
o=np.unique(T.ravel(),return_index=True);ordr=o[0][np.argsort(o[1])];new=np.zeros(len(V),int);new[ordr]=range(len(ordr));T=new[T];pos,nr,uv,I,w=pos[ordr],nr[ordr],uv[ordr],I[ordr],w[ordr];hd=hd.replace(b'"n":%d'%len(V),b'"n":%d'%len(ordr));hd+=b' '*((4-len(hd)%4)%4)
os.makedirs(out,exist_ok=True);open(f'{out}/{n}.m3','wb').write(struct.pack('<I',len(hd))+hd+pos.tobytes()+nr.tobytes()+uv.tobytes()+I.astype(np.uint8).tobytes()+w.astype(np.uint8).tobytes()+T.astype(np.uint16).tobytes())
im=Image.open(D+n+'_t.png');z=int(J.get('tex',1024));im.resize((z,z),Image.LANCZOS).save(f'{out}/{n}.webp',quality=90);print(n,len(ordr),len(T),os.path.getsize(f'{out}/{n}.m3'),os.path.getsize(f'{out}/{n}.webp'))
