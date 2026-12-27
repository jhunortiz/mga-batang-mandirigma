import sys
from PIL import Image,ImageDraw
K=sys.argv[2:];C=6;o=Image.new('RGB',(C*330,((len(K)+C-1)//C)*400),(100,130,100));d=ImageDraw.Draw(o)
for i,k in enumerate(K):
    s=Image.open(f'/tmp/m3/{k}_f.png');z=360/s.height;s=s.resize((int(s.width*z),360));x0=i%C*330+165;y0=i//C*400+20;o.paste(s,(x0-s.width//2,y0),s)
    for j in range(11):d.line((x0-150,y0+360-36*j,x0+150,y0+360-36*j),fill=(255,255,0) if j%5==0 else (190,190,60))
    for j in range(-4,5):d.line((x0+36*j,y0,x0+36*j,y0+360),fill=(255,120,0) if j==0 else (180,90,40))
    d.text((x0-150,y0-14),k)
o.save(sys.argv[1])
