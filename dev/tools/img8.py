# v0.7.2: 옛 칸을 새 얼굴로 바꾼다 (img7.py 다음에 돌린다). img8.py 이름..
import sys,json; sys.path.insert(0,'/home/claude/temenos/tools'); import img
import numpy as np
from PIL import Image
R='/home/claude/temenos/'; A=R+'art/raw/'; O=R+'img/'; s=open(R+'src/atlas.js').read(); T=json.loads(s[s.index('{'):s.rindex('}')+1]); idx,C,_=T['u']; U=Image.open(O+'units.webp').convert('RGBA'); S=144
def face(k,z=.36,dy=.04):
    c=img.cut(A+f't_{k}.png'); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); w=c.width; m=np.abs(xs-w/2)<w*.12; y0=ys[m].min(); H=ys.max()-y0; q=H*z; r=m&(ys>y0+H*.05)&(ys<y0+H*.14); cx=np.median(xs[r]); return img.sq(c,(cx-q/2,y0-q*dy,cx+q/2,y0+q*(1-dy)),S)
Z={'achilles':(.25,-.12)}  # 투구 깃이 높아서 얼굴을 당겨 자른다
CR={'odysseus':.77}  # 뻗은 손이 휴대폰 화면에서 잘리지 않게 오른쪽을 덜어 낸다
for k in sys.argv[1:]:
    n=idx[k]; f=face(k,*Z.get(k,())); U.paste(Image.new('RGBA',(S,S)),(n%C*S,n//C*S)); U.paste(f,(n%C*S,n//C*S)); im=Image.open(A+f'p_{k}.png').convert('RGB'); w,h=im.size; im=im.crop((0,0,int(w*CR.get(k,1)),h)); w=im.width; W=int(600*CR.get(k,1)); im.resize((W,int(h*W/w)),Image.LANCZOS).save(O+f'{k}.webp',quality=80,method=6); print(k,n)
U.save(O+'units.webp',quality=86,method=6)
