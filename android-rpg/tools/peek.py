import json,sys,math
from PIL import Image,ImageDraw
n=sys.argv[1];a=Image.open(n+'.webp').convert('RGBA');b=Image.new('RGB',a.size,(90,110,90));b.paste(a,(0,0),a);d=ImageDraw.Draw(b);J=json.load(open(n+'.json'))
for i,f in enumerate(J['f']):
    X,Y=i%6*320,i//6*320
    if 'x' in f:
        x,y=X+f['x'],Y+f['y'];d.line([x,y,x+math.cos(f['a'])*f['l'],y+math.sin(f['a'])*f['l']],fill=(255,0,255),width=4);d.text((X+5,Y+5),str(f['v']))
    if 'h' in f:h=f['h'];d.line([X+h[0]-h[2]/2,Y+h[1],X+h[0]+h[2]/2,Y+h[1]],fill=(255,255,0),width=3)
b.save(sys.argv[2])
