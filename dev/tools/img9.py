# v0.8 그림 덧붙이기: 새 영웅과 괴물의 얼굴, 다른 도시 병사, 초상, 이야기 그림. art/img_v8 이 바탕이라 몇 번 돌려도 같다
import sys,json,os,cv2,numpy as np; sys.path.insert(0,'/home/claude/temenos/tools'); import img
from PIL import Image
R='/home/claude/temenos/'; V=R+'art/v9/'; O=R+'img/'; BK=R+'art/img_v8/'; s=open(BK+'atlas.js').read(); T=json.loads(s[s.index('{'):s.rindex('}')+1]); U=Image.open(BK+'units.webp').convert('RGBA'); S=144
cell=lambda k: U.crop((T['u'][0][k]%8*S,T['u'][0][k]//8*S,T['u'][0][k]%8*S+S,T['u'][0][k]//8*S+S))
def recol(im,hue,sat=.98,lum=1.04):
    a=np.asarray(im.convert('RGBA')).copy(); h=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2HLS).astype(np.float32); H,L,Sx=h[...,0]*2,h[...,1]/255,h[...,2]/255; m=(H>187)&(H<260)&(Sx>.16); k=np.clip((Sx-.16)/.16,0,1)*m; n=h.copy(); n[...,0]=np.where(m,hue*180,h[...,0]); n[...,1]=np.where(m,np.clip(L*lum,0,1)*255,h[...,1]); n[...,2]=np.where(m,np.clip(Sx*sat,0,1)*255,h[...,2]); c=cv2.cvtColor(n.astype(np.uint8),cv2.COLOR_HLS2RGB); a[:,:,:3]=(a[:,:,:3]*(1-k[...,None])+c*k[...,None]).astype(np.uint8); return Image.fromarray(a)
def face(k,z,dx=0,y=0):
    c=img.cut(V+f't_{k}.png'); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); y0=ys.min(); H=ys.max()-y0; s_=H*z; r=(ys>y0+H*.05)&(ys<y0+H*.14); cx=np.median(xs[r])+dx*H; return img.sq(c,(cx-s_/2,y0+H*(y-.02),cx+s_/2,y0+H*(y-.02)+s_),S)
new=[('orpheus',face('orpheus',.3)),('ariadne',face('ariadne',.31)),('hippolyta',face('hippolyta',.31)),('geryon',face('geryon',.42)),('eurydice',face('eurydice',.31))]+[(k,face(k,z,dx,y)) for k,z,dx,y in (('bull',.95,.05,-.02),('lion',.72,0,0),('hind',.62,-.05,0),('boar',1.0,.0,0),('mare',.55,-.02,0))]
for p,h in (('k_',.93),('r_',.118),('z_',.36),('h_',.003)): new+=[(p+k,recol(cell(k),h)) for k in ('hoplite','toxotes','spartan','hippeus')]
new+=[('p_hoplite',recol(cell('hoplite'),.487)),('p_toxotes',recol(cell('toxotes'),.487))]
def port(k,x,y,w): im=Image.open(V+f'p_{k}.png').convert('RGB'); a,b=im.size; return im.crop((int(x*a),int(y*b),int((x+w)*a),int(y*b+w*a))).resize((S,S),Image.LANCZOS)
new+=[('iolaus',port('iolaus',.24,.2,.4)),('procrustes',port('procrustes',.22,.05,.5)),('periph',port('periph',.32,.1,.44)),('sinis',port('sinis',.36,.02,.42)),('boulder_',port('sisyphus',.35,.03,.6))]
# v1.1 시련: 크로노스 얼굴
V11=R+'art/v11/'; V0=V; V=V11; new+=[('cronus',port('cronus',.33,.07,.36))]; V=V0
idx,C,Rw=T['u']; n=max(idx.values())+1; rows=(n+len(new)+C-1)//C; o=Image.new('RGBA',(S*C,S*rows)); o.paste(U,(0,0))
for k,c in new: idx[k]=n; o.paste(c.resize((S,S),Image.LANCZOS),(n%C*S,n//C*S)); n+=1
T['u']=[idx,C,rows]; o.save(O+'units.webp',quality=86,method=6)
if os.path.exists(V+'icons.png'):
    im=Image.open(V+'icons.png').convert('RGB'); w,h=im.size; idx,C,Rw=T['s']; B=Image.open(BK+'skills.webp').convert('RGB'); Z=B.width//C; n=max(idx.values())+1; K=['snare','guide','corona','lullaby','charm','lament']; rows=(n+len(K)+C-1)//C; o=Image.new('RGB',(Z*C,Z*rows)); o.paste(B,(0,0))
    for i,k in enumerate(K): x,y=i%3,i//3; q=im.crop((int((x+.035)*w/3),int((y+.035)*h/2),int((x+.965)*w/3),int((y+.965)*h/2))).resize((Z,Z),Image.LANCZOS); idx[k]=n; o.paste(q,(n%C*Z,n//C*Z)); n+=1
    idx['axewhirl']=idx['warcry']; idx['torchfire']=idx['vulcan']; idx['cheer']=idx['guide']; idx['firering']=idx['comet']; T['s']=[idx,C,rows]; o.save(O+'skills.webp',quality=86,method=6)
j=s.index('{'); open(R+'src/atlas.js','w').write(s[:j]+json.dumps(T,separators=(',',':'),ensure_ascii=False)+s[s.rindex('}')+1:])
def sv(src,dst,W,crop=None):
    im=Image.open(V+src+'.png').convert('RGB')
    if crop: w,h=im.size; im=im.crop((int(crop[0]*w),int(crop[1]*h),int(crop[2]*w),int(crop[3]*h))); W=int(W*(crop[2]-crop[0]))
    w,h=im.size; im.resize((W,int(h*W/w)),Image.LANCZOS).save(R+dst,quality=80,method=6)
for k in 'orpheus ariadne eurydice hippolyta geryon minos daedalus aegeus eurystheus iolaus atlas hera minotaur procrustes sisyphus periph sinis aethra pallas augeas thrax'.split(): sv('p_'+k,f'img/{k}.webp',600)
for k in 'rock maze sail wedding throne look lyra jar olympus'.split(): sv('s_'+k,f'story/{k}.webp',960)
V=V11
for k in 'ares artemis hermes hephaestus cronus'.split(): sv('p_'+k,f'img/{k}.webp',600)
sv('s_trial','story/trial.webp',900); V=V0
for k in ('sea','dead','labor'): sv('map_'+k,f'story/map_{k}.webp',900)
print(len(new),'칸',rows)
