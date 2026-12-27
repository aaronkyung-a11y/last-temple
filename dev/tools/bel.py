# 벨레로폰: 얼굴 칸과 초상을 사람이 크게 보이는 그림으로 바꾼다
import sys; sys.argv=['x']; import importlib.util,json
from PIL import Image
src=open('/home/claude/temenos/tools/img.py').read().rsplit('\nmain()',1)[0]; exec(src)
import numpy as np
S=144; C=8; idx=json.loads(open(R+'src/atlas.js').read().split('const ATL = ')[1].rstrip().rstrip(';'))['u'][0]; at=Image.open(O+'units.webp').convert('RGBA'); i=idx['bellerophon']
c=cut(A+'t_bellerophon.png',1800); w,h=c.size; s=h*.2; cx,cy=w*.468,h*.255; cell=sq(c,(cx-s*.5,cy,cx+s*.5,cy+s),S)
at.paste(Image.new('RGBA',(S,S)),(i%C*S,i//C*S)); at.paste(cell,(i%C*S,i//C*S)); at.save(O+'units.webp',quality=86,method=6)
im=Image.open(A+'p2_a.png').convert('RGB'); w,h=im.size; im.resize((600,int(h*600/w)),Image.LANCZOS).save(O+'bellerophon.webp',quality=80,method=6)
o=Image.new('RGB',(4*160,160),(60,120,140)); 
for k,n in enumerate(['theseus','bellerophon','orion','perseus']):
    j=idx[n]; q=at.crop((j%C*S,j//C*S,j%C*S+S,j//C*S+S)); o.paste(q,(k*160,0),q)
o.save('/tmp/mug.png')
