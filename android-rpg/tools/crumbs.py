"""Remove leftover white paper between hair, neck and wings. usage: crumbs.py original.webp sheet.webp"""
import sys,cv2,numpy as np
o=cv2.imread(sys.argv[1],-1);s=cv2.imread(sys.argv[2],-1)
c=o[...,:3];w=((c.min(2)>int(sys.argv[3]))&(c.max(2).astype(int)-c.min(2)<16)&(o[...,3]>60)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(w,connectivity=8);k=np.isin(l,[i for i in range(1,n) if st[i,4]>=14]).astype(np.uint8)
k=cv2.dilate(k,np.ones((3,3),np.uint8));k=cv2.GaussianBlur(k.astype(np.float32),(3,3),0)
s[...,3]=(s[...,3]*(1-k)).astype(np.uint8);cv2.imwrite(sys.argv[2],s,[cv2.IMWRITE_WEBP_QUALITY,90]);print(n,int(k.sum()))
