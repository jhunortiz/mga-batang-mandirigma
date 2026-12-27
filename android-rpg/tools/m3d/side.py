import sys,trimesh,numpy as np
from PIL import Image
O=[]
for n in sys.argv[2:]:
    m=trimesh.load(n,force='mesh');V=m.vertices;T=m.faces
    for ang in (0,60,90):
        a=np.radians(ang);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);v=V@R.T;fn=m.face_normals@R.T;c=v[T].mean(1);S=520;y1=V[:,1].max();h=V[:,1].max()-V[:,1].min()
        px=((c[:,0]/h+.5)*S).astype(int).clip(0,S-1);py=((y1-c[:,1])/h*S).astype(int).clip(0,S-1);o=np.argsort(c[:,2]);im=np.zeros((S,S),np.uint8)+30;im[py[o],px[o]]=(60+190*np.clip(fn[o]@[.3,.5,.8],0,1)).astype(np.uint8);O.append(im)
W=np.hstack(O);Image.fromarray(W).save(sys.argv[1])
