# 하피 날개, 거대 게, 투석기, 발리스타의 뼈
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
from rig import ss, rot
def out_(n,P,N,UV,I,out,im,bones,W):
    names=[b[0] for b in bones]; A=np.stack([np.clip(W.get(k,np.zeros(len(P))),0,1) for k in names],1); A[:,0]=np.clip(1-A[:,1:].sum(1),0,1); A/=A.sum(1,keepdims=True)+1e-9; ix={k:i for i,k in enumerate(names)}; out['bind']=[]
    for _,p,v in bones: m=np.eye(4); m[:3,3]=v; out['bind'].append(m)
    out['par']=[ix[p] if p else -1 for _,p,_ in bones]; conv.pack(n,P,N,UV,I,A,out,im,names); print('  ',{k:int((A[:,i]>.5).sum()) for i,k in enumerate(names)})
def harpy():
    P,N,UV,I,A,out,im=conv.model('harpy',512); x,y,z=P.T
    arm=A[:,[7,8,9,11,12,13]].sum(1); w=np.maximum(ss(np.abs(x),.13,.19)*(y>.24)*(1-arm*(np.abs(x)<.3)*(y<.62)), ss(y,.7,.76)*ss(np.abs(x),.07,.12)*(z<.02)); w=np.maximum(w,ss(-z,.09,.13)*(y>.5)*ss(np.abs(x),.05,.09)); hand=(np.abs(x)<.31)&(y>.47)&(y<.64)&(z>-.06)&(z<.1)&(arm>.5); w=np.where(hand,0,w); w=np.where((np.abs(x)>.32)|((np.abs(x)>.2)&(y>.2)&(y<.46)),1,w)
    print('harpy 날개점',int((w>.5).sum()),'/',len(P)); m=[np.eye(4),np.eye(4)]; m[0][:3,3]=(.05,.72,-.07); m[1][:3,3]=(-.05,.72,-.07)
    A=np.concatenate([A*(1-w)[:,None],(w*(x>0))[:,None],(w*(x<=0))[:,None]],1); out['bind']+=m; out['par']+=[3,3]; conv.pack('harpy',P,N,UV,I,A,out,im,conv.B+['WingL','WingR'])
def crab():
    P,N,UV,I,A,out,im=conv.model('crab',512,rigid=True); x,y,z=P.T; W={}; bones=[('body',None,(0,.45,0))]; claw=ss(z,.42,.54)*(np.abs(x)<.95)*(np.abs(x)>.2)*(y<.56)
    for s,g in (('L',1),('R',-1)): W['claw'+s]=claw*(x*g>0); bones.append(('claw'+s,'body',(g*.62,.4,.5)))
    leg=ss(np.abs(x),.72,.84)*(1-claw)*(y<.62)
    for i,(a,b,c) in enumerate(((-9,-.42,-.62),(-.42,.09,-.2),(.09,9,.42))):
        for s,g in (('L',1),('R',-1)): W[f'leg{s}{i}']=leg*(z>=a)*(z<b)*(x*g>0); bones.append((f'leg{s}{i}','body',(g*.74,.46,c)))
    out_('crab',P,N,UV,I,out,im,bones,W)
def wheels(P,W,bones,ax,r,lat):
    x,y,z=P.T
    for n,zz in ax: d=np.hypot(z-zz,y-r); W[n]=((d<r*1.04)&(np.abs(x)>lat)).astype(float); bones.append((n,'body',(0,r,zz)))
def catapult():
    P,N,UV,I,A,out,im=conv.model('catapult',512,rigid=True); P,N=rot(P,N,-90); x,y,z=P.T; print('catapult',P.min(0).round(2),P.max(0).round(2)); W={}; bones=[('body',None,(0,.3,0))]; wheels(P,W,bones,(('whH',-.215),('whF',.385)),.17,.3)
    # 던지는 팔: 바구니(뒤 위)에서 굴대까지 이은 선 둘레
    d=np.abs((z+.55)*.415+(y-.93)*.91); a=((np.abs(x)<.1)&(d<.085)&(z<.5)&(y>.44)&((z<.1)|(np.abs(x)<.07)))|((z<-.03)&(y>.62)&(np.abs(x)<.16)); W['arm']=a.astype(float); bones.append(('arm','body',(0,.6,.17))); out_('catapult',P,N,UV,I,out,im,bones,W)
def ballista():
    P,N,UV,I,A,out,im=conv.model('ballista',512,rigid=True); P,N=rot(P,N,90); x,y,z=P.T; print('ballista',P.min(0).round(2),P.max(0).round(2)); W={}; bones=[('body',None,(0,.4,0))]; wheels(P,W,bones,(('whF',.13),('whH',-.66)),.22,.28)
    bolt=((np.abs(x)<.06)&(z>.24)&(y>.76)); W['bolt']=bolt.astype(float); bones.append(('bolt','body',(0,.85,.3)))
    for s,g in (('L',1),('R',-1)): W['bow'+s]=ss(np.abs(x),.2,.34)*(y>.55)*(x*g>0)*(1-W['whF'])*(1-W['whH']); bones.append(('bow'+s,'body',(g*.2,.9,.08)))
    out_('ballista',P,N,UV,I,out,im,bones,W)
for n in (sys.argv[1:] or ['harpy','crab','catapult','ballista']): globals()[n]()
