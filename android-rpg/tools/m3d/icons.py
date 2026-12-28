"""Bag and shop pictures of the weapons and armor, made from the same drawings as the solid models: icons.py   reads /tmp/m3/w_<hero><0-3>.png and <hero><2,3>_f.png"""
from PIL import Image,ImageFilter,ImageEnhance
import numpy as np,os
H='yohann sophia zaina rayleigh angelica chloe henzo amirah'.split();O='www/art/i/';S=176
def lay(t,n,big=1.):
    t=t.crop(t.getchannel('A').point(lambda v:255*(v>40)).getbbox());k=(S-10)*big/max(t.size);t=t.resize((round(t.width*k),round(t.height*k)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
    o=Image.new('RGBA',(S,S));p=((S-t.width)//2,(S-t.height)//2);sh=Image.new('RGBA',(S,S));sh.paste((10,8,16,255),(p[0]+2,p[1]+3),t.getchannel('A'));o=sh.filter(ImageFilter.GaussianBlur(2.2));o.alpha_composite(t,(max(0,p[0]),max(0,p[1])));o.save(O+n+'.webp',quality=86,method=6)
for h in H:
    for q in range(4):
        t=Image.open(f'/tmp/m3/w_{h}{q}.png').convert('RGBA');a=0 if h=='angelica' else 16 if h=='rayleigh' else -42
        if a:t=t.rotate(a,Image.BICUBIC,expand=True)
        lay(t,f'{h}{q}')
    for q in (2,3):
        f=f'/tmp/m3/{h}{q}_f.png'
        if not os.path.exists(f):continue
# armor: two sheets of eight, four rooms of a sheet with two pieces each
import glob,sys
from scipy import ndimage as nd
A={2:'15c7a031 aa1d22f0 cf1ab155 176f9a5a',3:'f6bf2217 d2d4c1a3 7dc3319f 5f90ef9d'}
for q,hs in A.items():
    for k,x in enumerate(hs.split()):
        a=np.asarray(Image.open(glob.glob('/tmp/claude-tool-results/*/*-'+x+'.png')[0]).convert('RGB')).astype(int)
        for s in (0,1):
            b=a[:,s*336:s*336+336];w=b.min(2)>240;l,c=nd.label(w);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};m=~np.isin(l,list(e));l,c=nd.label(nd.binary_opening(m));z=nd.sum(m,l,range(1,c+1));m=np.isin(l,[i+1 for i in range(c) if z[i]>900]);m=nd.gaussian_filter(nd.binary_erosion(m).astype(float),.6)*255
            lay(Image.fromarray(np.dstack([b,m]).astype(np.uint8)),f'armor_{H[(k//2)*4+(k%2)*2+s]}{q}')
