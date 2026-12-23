"""Angelica's curly buns fool the head finder in hero.py, so her helmets sat too low from the side and the back and slid off in raised-arm poses.
Finds the head of one marked calm pose per view in every pose and armor tier, and writes the helmet spot. Run after fit.py: headfit.py base320 www/art/h"""
import sys,json,numpy as np,cv2
from PIL import Image
B,O=sys.argv[1:3];S=320
MARK=[(156,93,82),(159,97,82),(161,97,80),(150,101,82),(158,99,82)] # brow of the helmet on tier 1, first pose: x, y, width
BOX=[(102,66,210,150),(102,70,212,156),(108,70,212,156),(108,72,204,150),(108,64,212,146)]
def load(t):
    a=Image.open(f'{B}/h_angelica{t}.webp').convert('RGBA');b=Image.new('RGBA',a.size,(128,128,128,255));b.alpha_composite(a);return np.array(b.convert('RGB'))[...,::-1].copy()
T=[load(t) for t in range(4)]
for t in range(4):
    p=f'{B}/h_angelica{t}.json';j=json.load(open(p));low=[]
    for i,f in enumerate(j['f']):
        r=i//6;c=i%6;x0,y0,x1,y1=BOX[r];src=T[1][r*S:r*S+S,:S];im=T[t][r*S:r*S+S,c*S:c*S+S];mx,my,mw=MARK[r];best=None
        for ang in range(-24,25,4):
            M=cv2.getRotationMatrix2D(((x0+x1)/2,(y0+y1)/2),ang,1);w=cv2.warpAffine(src,M,(S,S),borderValue=(128,128,128));q=w[y0:y1,x0:x1];m=cv2.matchTemplate(im,q,cv2.TM_CCOEFF_NORMED);m[125:]=-1;_,v,_,l=cv2.minMaxLoc(m)
            if best is None or v>best[0]+.004*0:best=(v,ang,l,M)
        v,ang,l,M=best;px,py=M@np.array([mx,my,1]);h=[round(float(l[0]+px-x0),1),round(float(l[1]+py-y0),1),mw,round(float(np.tan(np.radians(-ang))),3)];f['h']=h;low.append(round(v,2))
    json.dump(j,open(p,'w'),separators=(',',':'));print(t,low)
    g=f'{O}/h_angelica{t}.json';k=json.load(open(g))
    for a,b in zip(k['f'],j['f']):
        a['h']=b['h']
        if 'v' in a:a['v']=1  # the flask is always in front of the hand
    json.dump(k,open(g,'w'),separators=(',',':'))
