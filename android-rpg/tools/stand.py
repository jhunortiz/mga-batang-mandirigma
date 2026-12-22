"""Stand-ins until the last sheets are drawn: manananggal from the v1 poses, Angelica's armor 2/3 recoloured from 1, a path without wheel ruts."""
import json,shutil,numpy as np
from PIL import Image
from scipy import ndimage as nd
s=Image.open('www/art/m_manananggal.webp').convert('RGBA') if __import__('os').path.exists('www/art/m_manananggal.webp') else Image.open('raw/m_manananggal_cut.webp').convert('RGBA')
w,h=s.width//4,s.height//2;o=Image.new('RGB',(6*(w+30),3*(h+30)),'white')
for r in range(3):
    for c,i in enumerate((0,1,3,4,5,7)):
        t=s.crop((i%4*w,i//4*h,i%4*w+w,i//4*h+h));o.paste(t,(c*(w+30)+15,r*(h+30)+15),t)
o.save('raw2/tmp_manananggal.png')
import colorsys
a=np.array(Image.open('www/art/h/h_angelica1.webp').convert('RGBA'));k=np.array(Image.open('www/art/h/h_angelica1_k.png').convert('RGB'))[...,0]
J=json.load(open('www/art/h/h_angelica1.json'))
rgb=a[...,:3].astype(np.float32);mx=rgb.max(2);mn=rgb.min(2);sat=(mx-mn)/np.maximum(mx,1);v=mx/255
hue=np.array(Image.fromarray(a[...,:3]).convert('HSV'))[...,0].astype(np.float32)*360/255
low=np.zeros(v.shape,bool)
for i,f in enumerate(J['f']):
    y,x=i//6*J['h'],i%6*J['w'];cut=int(f['h'][1]+46) if f.get('h') else 160;low[y+cut:y+J['h'],x:x+J['w']]=1
cloth=low&(k==0)&(hue>8)&(hue<48)&(sat>.28)&(a[...,3]>40)
trim=cloth&(v>.62)&(sat>.45);coat=cloth&~trim;l=v/.45
def ramp(l,c):
    p=np.array(c,np.float32);t=np.clip(l,0,1.6)/1.6*(len(c)-1);i=np.minimum(t.astype(int),len(c)-2);f=(t-i)[...,None];return p[i]*(1-f)+p[i+1]*f
for t,c,g in ((2,[(8,18,12),(26,58,38),(66,116,78),(170,206,160)],[(90,60,20),(214,164,60),(255,232,150)]),(3,[(12,10,8),(20,84,34),(48,176,60),(186,255,130)],[(96,50,8),(238,164,30),(255,240,150)])):
    q=rgb.copy();m=nd.gaussian_filter(coat.astype(np.float32),.6)[...,None];q=q*(1-m)+ramp(l,c)*m;m=nd.gaussian_filter(trim.astype(np.float32),.6)[...,None];q=q*(1-m)+ramp(l*.8,g)*m
    st=low&(k==0)&(sat<.2)&(v>.3)&(a[...,3]>40);G=ramp(v*1.5,g);q[st]=q[st]*.35+G[st]*.65
    Image.fromarray(np.dstack([q.clip(0,255).astype(np.uint8),a[...,3]])).save(f'www/art/h/h_angelica{t}.webp',quality=88,method=4)
    for e in('.json','_k.png','_n.webp'):shutil.copy('www/art/h/h_angelica1'+e,f'www/art/h/h_angelica{t}{e}')
# image quilting from the parts between the ruts
g=np.array(Image.open('raw2/g_path.png').convert('RGB')).astype(np.float32);yy,xx=np.mgrid[:791,:791];ok=((xx>335-yy*.17)&(xx<505-yy*.05))|(xx>668-yy*.1)
P,O=120,44;R=np.random.default_rng(4);inn=nd.minimum_filter(ok.astype(np.uint8),size=(P,P),origin=(-(P//2),-(P//2)),mode='constant');ys,xs=np.where(inn[:791-P,:791-P]>0);print('patches',len(ys))
n=10;S=n*(P-O)+O;out=np.zeros((S,S,3),np.float32)
def cutp(d):
    C=d.copy()
    for y in range(1,len(C)):z=np.pad(C[y-1],1,constant_values=1e12);C[y]+=np.minimum(np.minimum(z[:-2],z[1:-1]),z[2:])
    m=np.zeros_like(d);x=int(C[-1].argmin())
    for y in range(len(C)-1,-1,-1):
        m[y,x:]=1
        if y:lo=max(0,x-1);x=lo+int(C[y-1,lo:x+2].argmin())
    return m
for i in range(n):
    for j in range(n):
        y,x=i*(P-O),j*(P-O);best=None
        for q in R.choice(len(ys),260):
            t=g[ys[q]:ys[q]+P,xs[q]:xs[q]+P];cur=out[y:y+P,x:x+P];e=0
            if j:e+=((t[:,:O]-cur[:,:O])**2).mean()
            if i:e+=((t[:O]-cur[:O])**2).mean()
            if best is None or e<best[0]:best=(e,t)
        t=best[1];cur=out[y:y+P,x:x+P];m=np.ones((P,P),np.float32)
        if j:m[:,:O]*=cutp(((t[:,:O]-cur[:,:O])**2).sum(2))
        if i:m[:O]*=cutp(((t[:O]-cur[:O])**2).sum(2).T).T
        m=nd.gaussian_filter(m,1)[...,None] if i or j else m[...,None];out[y:y+P,x:x+P]=cur*(1-m)+t*m
import os;os.makedirs('raw2/alt',exist_ok=True);Image.fromarray(out.clip(0,255).astype(np.uint8)).resize((791,791),Image.LANCZOS).save('raw2/alt/g_path.png')
