# v2.0 마지막 이야기 그림 덧붙이기. 지금의 아틀라스에 이름이 있으면 그 칸에 다시 그린다(몇 번 돌려도 같다)
import json, numpy as np
from PIL import Image, ImageFilter
R='/home/claude/temenos/'; V=R+'art/v20/'; O=R+'img/'; s=open(R+'src/atlas.js').read(); T=json.loads(s[s.index('{'):s.rindex('}')+1]); U=Image.open(O+'units.webp').convert('RGBA'); S=144
idx,C,Rw=T['u']; cell=lambda k:U.crop((idx[k]%C*S,idx[k]//C*S,idx[k]%C*S+S,idx[k]//C*S+S))
def port(k,x,y,w): im=Image.open(V+f'p_{k}.png').convert('RGB'); a,b=im.size; return im.crop((int(x*a),int(y*b),int((x+w)*a),int(y*b+w*a))).resize((S,S),Image.LANCZOS).convert('RGBA')
def earth(im):  # 흙과 돌로 빚은 몸. gfx.js 의 er 과 같은 셈
    a=np.asarray(im).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; l=(r*.3+g*.5+b*.2)/255; w=(b>r+14)&(b>g-6); o=a.copy()
    o[...,0]=np.where(w,54+l*118,58+l*150); o[...,1]=np.where(w,64+l*122,48+l*136); o[...,2]=np.where(w,38+l*66,36+l*112); return Image.fromarray(np.clip(o,0,255).astype(np.uint8),'RGBA')
new=[('typhon',port('typhon',.27,.05,.46)),('alky',port('alky',.27,.06,.46))]+[('e_'+k,earth(cell(k))) for k in ('spartan','toxotes','gladiator','cyclops')]
n=max(idx.values())+1; add=[k for k,_ in new if k not in idx]
for k in add: idx[k]=n; n+=1
rows=(n+C-1)//C; o=Image.new('RGBA',(S*C,S*rows)); o.paste(U,(0,0))
for k,c in new: o.paste(c,(idx[k]%C*S,idx[k]//C*S))
T['u']=[idx,C,rows]; o.save(O+'units.webp',quality=86,method=6); j=s.index('{'); open(R+'src/atlas.js','w').write(s[:j]+json.dumps(T,separators=(',',':'),ensure_ascii=False)+s[s.rindex('}')+1:])
def sv(src,dst,W): im=Image.open(V+src+'.png').convert('RGB'); w,h=im.size; im.resize((W,int(h*W/w)),Image.LANCZOS).save(R+dst,quality=80,method=6)
for k in ('typhon','alky','gaia'): sv('p_'+k,f'img/{k}.webp',600)
for a,b in (('stack','pelion'),('sinew','sinew'),('cave','corycos'),('council','council'),('rise','typhon'),('etna','etna'),('dawn','after')): sv('s_'+a,f'story/{b}.webp',960)
sv('map_end','story/map_end.webp',900)
# 거인 사냥의 아홉째 그림
im=Image.open(V+'s_rise.png').convert('RGB'); print(im.size, Image.open(R+'hunt/cronus.webp').size); print(len(new),rows)
o.crop((0,(rows-2)*S,S*C,rows*S)).convert('RGB').save('/tmp/cells.png')
