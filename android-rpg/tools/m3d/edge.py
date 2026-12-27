"""Weapon skins: the black drawn outline would lie on the sides of the solid weapon, so the colour inside it is pulled over it.  edge.py www/art/w www/art/b"""
import sys,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
for f in glob.glob(sys.argv[2]+'/w_*.webp'):
    n=os.path.basename(f)[2:];im=Image.open(sys.argv[1]+'/'+n).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>90)).getbbox());a=np.asarray(im).astype(np.float32);on=a[...,3]>200;d=nd.distance_transform_edt(np.pad(on,1))[1:-1,1:-1];w=a.shape[0]/75
    bad=~on|((d<w)&(a[...,:3].max(2)<95))|(d<2.5);j=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);c=a[...,:3][j[0],j[1]];s=nd.gaussian_filter(c,(1.2,1.2,0));c[bad]=s[bad]*.86;Image.fromarray(c.clip(0,255).astype(np.uint8)).save(f,quality=90)
