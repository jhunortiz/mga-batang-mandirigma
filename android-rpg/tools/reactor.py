"""The glowing bottle on Angelica's legendary armor is the green of the key gloves: turn it to amber fire before hero.py. usage: reactor.py raw2"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
import colorsys
src=open(__file__.rsplit('/',1)[0]+'/hero.py').read();ns={};exec(src.split('def seam')[0],ns)
for n in 'ab':
    p=f'{sys.argv[1]}/h_angelica3{n}.png';a=np.array(Image.open(p).convert('RGB'));h,s,v=ns['hsv'](a);l,k=nd.label(nd.binary_opening((h>62)&(h<135)&(s>.55)&(v>.45)));c=0
    for i in range(1,k+1):
        q=l==i
        if q.sum()<150 or np.percentile(h[q],25)>82:continue
        c+=1;g=nd.binary_dilation(q,iterations=6)&(h>52)&(h<150)&(s>.25);H=(20+(135-h[g]).clip(0,75)*.42)/60;V=(v[g]*1.12).clip(0,1);S=s[g]
        f=H;r=V;gg=V*(1-S*(1-f));b=V*(1-S);a[g]=(np.dstack([r,gg,b])[0]*255).clip(0,255).astype(np.uint8)
    print(n,c);Image.fromarray(a).save(p)
