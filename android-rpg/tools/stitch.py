"""Join four enlarged quarter pictures of one sheet. usage: stitch.py out.png q0 q1 q2 q3 [width height of the drawing]"""
import sys
from PIL import Image
import numpy as np,cv2
def clean(p): # the browser paints its own pointer over the middle of the picture
    a=np.array(Image.open(p).convert('RGB'));c=a[316:348,506:532];m=np.zeros(a.shape[:2],np.uint8)
    if (c.max(2)<25).sum()>70:m[317:346,509:530]=255;a=cv2.inpaint(a,m,5,cv2.INPAINT_TELEA)
    return Image.fromarray(a)
o,*q=sys.argv[1:5+1];W,H=(int(x) for x in(sys.argv[6:8] or(1248,832)));im=[clean(x) for x in q];w,h=im[0].size;s=min(w/(W/2),h/(H/2));a,b=round(W/2*s),round(H/2*s)
r=Image.new('RGB',(a*2,b*2),'white')
for i,m in enumerate(im):r.paste(m.crop((0,0,a,b)),((i%2)*a,(i>>1)*b))
r.save(o)
