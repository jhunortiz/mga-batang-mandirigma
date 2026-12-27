import cv2,numpy as np
im=cv2.imread('/tmp/title.png')
C=np.array([(668,172),(690,142),(718,116),(752,99),(784,108),(799,142),(792,182),(757,214),(700,240),(640,266),(592,296),(576,336),(600,370),(645,374),(686,346),(728,322),(764,330),(768,360),(735,384),(690,402)],float)
from scipy.interpolate import CubicSpline
d=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))];cs=CubicSpline(d,C);s=np.linspace(0,d[-1],400);P=cs(s)
W=np.interp(s/d[-1],[0,.1,.2,.35,.5,.62,.75,.88,1],[20,22,26,27,27,26,22,17,10])
o=im.copy()
for i in range(0,400,8):
    t=cs(s[i],1);t/=np.hypot(*t);n=np.array([-t[1],t[0]]);a=P[i]+n*W[i];b=P[i]-n*W[i];cv2.line(o,tuple(a.astype(int)),tuple(b.astype(int)),(0,255,0),1)
cv2.imwrite('/tmp/cc.png',cv2.resize(o[60:430,500:850],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC))
