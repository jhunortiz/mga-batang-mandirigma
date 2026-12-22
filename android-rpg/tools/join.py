"""Join two screen captures (top, bottom) of a 1024px wide picture into one 1536x1024 sheet."""
import sys
from PIL import Image
a,b,o=sys.argv[1:4];a=Image.open(a).convert('RGB');b=Image.open(b).convert('RGB');c=Image.new('RGB',(1536,1024),'white');c.paste(b.resize((1536,768)) if b.width!=1536 else b,(0,1024-(768 if b.height==768 else b.height)));c.paste(a,(0,0));c.save(o);print(a.size,b.size)
