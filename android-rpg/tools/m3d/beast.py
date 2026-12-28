"""Bones for monsters that are not shaped like people. beast.py <name> <out dir>   reads /tmp/m3/<name>.npz, _t.png and the line of the kind in beasts.json.
A bone: [parent, x,y,z where it turns, x,y,z where it ends, how thick, room it may touch or 0: [x0,x1,y0,y1,z0,z1]]. Height = 1, feet at 0, the face looks along z, left of the body is +x."""
import sys,json,struct,numpy as np,os
from scipy.sparse import coo_matrix
from PIL import Image
n,out=sys.argv[1:3];here=os.path.dirname(os.path.abspath(__file__));d=np.load('/tmp/m3/'+n+'.npz');V,T,N,UV=d['V'].astype(float),d['T'],d['N'].astype(float),d['UV']
K=json.load(open(here+'/beasts.json'))[n];B=K['bones'];h=V[:,1].max()-V[:,1].min();V=V/h;V-=[(V[:,0].max()+V[:,0].min())/2,V[:,1].min(),(V[:,2].max()+V[:,2].min())/2]
nb=len(B);assert nb<=18;P=np.array([b[1:4] for b in B],float);W=np.zeros((len(V),18));sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
for i,b in enumerate(B):
    a,e=np.array(b[1:4],float),np.array(b[4:7],float);ab=e-a;t=np.clip(((V-a)@ab)/max(ab@ab,1e-9),0,1);dd=np.linalg.norm(V-a-t[:,None]*ab,axis=1);W[:,i]=1/(np.maximum(dd-b[7]*.8,.004)+.012)**4
    if b[8]:
        for k in range(3):
            lo,hi=b[8][k*2:k*2+2]
            if lo>-8:W[:,i]*=sm(lo-.02,lo+.02,V[:,k])
            if hi<8:W[:,i]*=sm(hi+.02,hi-.02,V[:,k]) if 0 else 1-sm(hi-.02,hi+.02,V[:,k])
W+=1e-9*np.eye(18)[0];W/=W.sum(1,keepdims=True)
_,g=np.unique(np.round(V*1e4).astype(int),axis=0,return_inverse=True);g=g.ravel();m=g.max()+1;Wm=np.zeros((m,18));c=np.bincount(g,minlength=m);np.add.at(Wm,g,W);Wm/=c[:,None]
e=g[np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]];e=np.r_[e,e[:,::-1]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr();A.data[:]=1;A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
for _ in range(K.get('soft',6)):Wm=Wm*.45+(A@Wm)*.55
W=Wm[g];I=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,I,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
off=[];inv=[];par=[]
for i in range(18):
    if i<nb:p,q=B[i][0],P[i]
    else:p,q=0,P[0]
    par.append(p);off.append((q if p<0 else q-P[p]).round(5).tolist());M=np.eye(4);M[:3,3]=-q;inv.append(M.T.ravel().round(5).tolist())
S=max(abs(V).max(),1);o=np.unique(T.ravel(),return_index=True);od=o[0][np.argsort(o[1])];new=np.zeros(len(V),int);new[od]=range(len(od));T=new[T]
hd=json.dumps({'n':len(od),'t':len(T),'s':S,'off':off,'inv':inv,'par':par,'leg':float(P[0,1])},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
pos=np.zeros((len(V),4),np.int16);pos[:,:3]=np.round(V/S*32767);nr=np.zeros((len(V),4),np.int8);nr[:,:3]=np.round(N*127).clip(-127,127);uv=np.round(UV.clip(0,1)*65535).astype(np.uint16)
open(f'{out}/{n}.m3','wb').write(struct.pack('<I',len(hd))+hd+pos[od].tobytes()+nr[od].tobytes()+uv[od].tobytes()+I[od].astype(np.uint8).tobytes()+w[od].astype(np.uint8).tobytes()+T.astype(np.uint16).tobytes())
z=K.get('tex',512);tx=np.asarray(Image.open('/tmp/m3/'+n+'_t.png').convert('RGB')).astype(float);g_,s_=K.get('tone',[1,1]);l_=tx.mean(2,keepdims=True);tx=((l_+(tx-l_)*np.where(tx.max(2,keepdims=True)-tx.min(2,keepdims=True)>110,1,s_))*g_).clip(0,255).astype(np.uint8) # tone: how bright, how colourful; glowing eyes keep their colour
Image.fromarray(tx).resize((z,z),Image.LANCZOS).save(f'{out}/{n}.webp',quality=86);print(n,len(od),len(T),'reach',abs(V).max(0).round(2),os.path.getsize(f'{out}/{n}.m3'),os.path.getsize(f'{out}/{n}.webp'))
