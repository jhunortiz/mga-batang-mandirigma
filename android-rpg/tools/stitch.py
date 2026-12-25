"""Join four enlarged quarter pictures of one sheet. usage: stitch.py out.png q0 q1 q2 q3 [width height of the drawing]"""
import sys
from PIL import Image
o,*q=sys.argv[1:5+1];W,H=(int(x) for x in(sys.argv[6:8] or(1248,832)));im=[Image.open(x).convert('RGB') for x in q];w,h=im[0].size;s=min(w/(W/2),h/(H/2));a,b=round(W/2*s),round(H/2*s)
r=Image.new('RGB',(a*2,b*2),'white')
for i,m in enumerate(im):r.paste(m.crop((0,0,a,b)),((i%2)*a,(i>>1)*b))
r.save(o)
