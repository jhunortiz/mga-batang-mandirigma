# pk2.sh out name...  -> contact sheet of cut heroes for checking
o=$1;shift;for i in $@;do python3 tools/peek.py /tmp/h/h_$i /tmp/h/$i.png;done
python3 - $o $@ <<'P'
import sys
from PIL import Image
n=sys.argv[2:];im=[Image.open(f'/tmp/h/{i}.png') for i in n];w,h=im[0].size;c=Image.new('RGB',(w*len(im),h))
for k,i in enumerate(im):c.paste(i,(k*w,0))
s=1900/c.width if len(im)<3 else 1950/c.width;c.resize((int(c.width*s),int(h*s)),Image.LANCZOS).save(sys.argv[1])
P
