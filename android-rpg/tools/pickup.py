"""Pack the Blender pictures of the pickups (tools/blender/pickup.py) into www/art/m/pick.webp and the two potion icons and the coin.
usage: pickup.py rendered_dir www/art"""
import sys,json
import numpy as np
from PIL import Image,ImageFilter
D,O=sys.argv[1:3];S=132;sh=Image.new('RGBA',(S*12,S*5))
for r,n in enumerate(['heart','drop','hp','mp','coin']):
    for i in range(12):
        im=Image.open(f'{D}/{n}_{i:02d}.png').convert('RGBA')
        im=Image.merge('RGBA',[*im.convert('RGB').filter(ImageFilter.MedianFilter(3)).split(),im.getchannel('A')])  # single bright specks of the renderer
        a=np.asarray(im).astype(np.float32)/255;a[...,:3]=np.clip(a[...,:3]**(1.5 if r<4 else 1.25)*1.04,0,1);im=Image.fromarray((a*255).astype(np.uint8))
        if n in('hp','mp'):q=im.resize((int(im.width*.80),im.height),Image.LANCZOS);im=Image.new('RGBA',im.size);im.paste(q,((im.width-q.width)//2,0))
        sh.paste(im.resize((S,S),Image.LANCZOS),(i*S,r*S))
        if i==(1 if n in('hp','mp') else 0) and n in('hp','mp','coin'):
            c=im.crop(im.getbbox());c.save(f"{O}/i/{'coins' if n=='coin' else n}.webp",quality=92)
sh.save(f'{O}/m/pick.webp',quality=90);json.dump(dict(w=S,h=S,r=5,c=12,idle=108,foot=12),open(f'{O}/m/pick.json','w'))
