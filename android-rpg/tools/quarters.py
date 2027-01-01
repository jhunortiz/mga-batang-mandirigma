"""Joins four quarter pictures into one sheet: quarters.py out.png q0 q1 q2 q3 (file name endings are enough, looked up in the folder of --dir)"""
import sys,glob
from PIL import Image
D='/tmp/claude-tool-results/7d0a415c-9386-5e19-a616-47cced0df3ae/'
o=Image.new('RGB',(1248,832),'white')
for i,q in enumerate(sys.argv[2:6]):o.paste(Image.open(glob.glob(D+'*-'+q+'.png')[0]).convert('RGB'),((i%2)*624,(i//2)*416))
o.save(sys.argv[1])
