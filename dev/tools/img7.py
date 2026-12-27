# v0.7 그림 덧붙이기: 이미 있는 그림 모음 뒤에 칸을 더한다 (앞의 칸은 그대로)
import json,re,sys
import numpy as np, cv2, colorsys
from PIL import Image
sys.path.insert(0,'/home/claude/temenos/tools'); import img
R='/home/claude/temenos/'; A=R+'art/raw/'; O=R+'img/'; BK=R+'art/img_v6/'
import os,shutil
os.makedirs(BK,exist_ok=True)
for f in ('units.webp','blds.webp','skills.webp'):
    if not os.path.exists(BK+f): shutil.copy(O+f,BK+f)
if not os.path.exists(BK+'atlas.js'): shutil.copy(R+'src/atlas.js',BK+'atlas.js')
s=open(BK+'atlas.js').read(); T=json.loads(s[s.index('{'):s.rindex('}')+1])
def orange(im):  # 파란 천 → 트로이의 주황
    a=np.asarray(im.convert('RGBA')).copy(); h=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2HLS).astype(np.float32); H,L,S=h[...,0]*2,h[...,1]/255,h[...,2]/255
    m=(H>187)&(H<260)&(S>.16); k=np.clip((S-.16)/.16,0,1)*m; n=h.copy(); n[...,0]=np.where(m,24/2,h[...,0]); n[...,1]=np.where(m,np.clip(L*1.06,0,1)*255,h[...,1]); n[...,2]=np.where(m,np.clip(S*.98,0,1)*255,h[...,2])
    c=cv2.cvtColor(n.astype(np.uint8),cv2.COLOR_HLS2RGB); a[:,:,:3]=(a[:,:,:3]*(1-k[...,None])+c*k[...,None]).astype(np.uint8); return Image.fromarray(a)
def grow(name,key,S,new):
    idx,C,Rw=T[key]; im=Image.open(BK+name).convert('RGBA'); n=max(idx.values())+1; rows=(n+len(new)+C-1)//C; o=Image.new('RGBA',(S*C,S*rows)); o.paste(im,(0,0))
    for k,c in new: idx[k]=n; o.paste(c.resize((S,S),Image.LANCZOS),(n%C*S,n//C*S)); n+=1
    T[key]=[idx,C,rows]; (o if key!='s' else o.convert('RGB')).save(O+name,quality=86,method=6)
def face(k,z=.36):
    c=img.cut(A+f't_{k}.png'); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); y0,H=ys.min(),ys.max()-ys.min(); s=H*z; r=(ys>y0+H*.05)&(ys<y0+H*.14); cx=np.median(xs[r]); return img.sq(c,(cx-s/2,y0-s*.04,cx+s/2,y0+s*.96),288)
U=Image.open(BK+'units.webp').convert('RGBA'); cell=lambda k: U.crop((T['u'][0][k]%8*144,T['u'][0][k]//8*144,T['u'][0][k]%8*144+144,T['u'][0][k]//8*144+144))
def port(k,x,y,w): im=Image.open(A+f'p_{k}.png').convert('RGB'); W,H=im.size; return im.crop((int(x*W),int(y*H),int((x+w)*W),int(y*H+w*W)))
grow('units.webp','u',144,[(k,face(k)) for k in ('achilles','hector','paris')]+[('patroclus',port('patroclus',.41,.03,.42))]+[('t_'+k,orange(cell(k))) for k in ('hoplite','toxotes','spartan','hippeus','catapult','talos')])
def bl(k): c=img.cut(A+k+'.png',700); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); s=max(x1-x0,y1-y0)*1.04; cx,cy=(x0+x1)/2,(y0+y1)/2; return img.sq(c,(cx-s/2,cy-s/2,cx+s/2,cy+s/2),320)
grow('blds.webp','b',160,[('gate',bl('t_gate')),('ship',bl('t_ship')),('thorse',bl('t_horse')),('wall',bl('t_wall'))])
im=Image.open(A+'p_ic_troy.png').convert('RGB'); w,h=im.size; new=[]
# 한 칸의 자리를 재서 자른다 (4x3)
for i,k in enumerate('pelion styxskin wrath heel bulwark rally lastwall tgate venomshot arrowrain leopard thorse'.split()):
    cx=(143+237.5*(i%4))/1000*w; cy=(137+237.5*(i//4))/750*h; r=101/1000*w; new.append((k,im.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r)))))
new.append(('heelshot',new[3][1])); grow('skills.webp','s',128,new)
for k in 'achilles hector paris patroclus agamemnon priam'.split():
    im=Image.open(A+f'p_{k}.png').convert('RGB'); w,h=im.size; W=600; im.resize((W,int(h*W/w)),Image.LANCZOS).save(O+f'{k}.webp',quality=80,method=6)
os.makedirs(R+'story',exist_ok=True)
for k in 'harbor tent mourn duel horse dawn'.split():
    im=Image.open(A+f's_{k}.png').convert('RGB'); w,h=im.size; W=960; im.resize((W,int(h*W/w)),Image.LANCZOS).save(R+f'story/{k}.webp',quality=80,method=6)
im=Image.open(A+'map_troy.png').convert('RGB'); w,h=im.size; W=1000; im.resize((W,int(h*W/w)),Image.LANCZOS).save(R+'story/map_troy.webp',quality=80,method=6)
open(R+'src/atlas.js','w').write('/* 그림 모음의 자리: tools/img.py, tools/img7.py 로 만든다 */\nconst ATL = '+json.dumps(T,separators=(',',':'))+';\n')
os.system(f'ls -la {R}story {O}units.webp {O}blds.webp {O}skills.webp'); 
a=Image.open(O+'units.webp').convert('RGBA'); b=Image.new('RGB',a.size,(60,70,120)); b.paste(a,(0,0),a); s=Image.open(O+'skills.webp'); q=Image.new('RGB',(a.width+s.width,max(a.height,s.height))); q.paste(b,(0,0)); q.paste(s,(a.width,0)); q.crop((0,700,q.width,q.height)).save('/tmp/at.jpg')
