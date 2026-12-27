# 타나토스: 날개 없는 몸(뼈대)에, 날개 달린 원본에서 떼어낸 날개를 붙인다
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
from PIL import Image
P,N,UV,I,A,out,im=conv.model('thanatos',768); p,n,uv,ii,_,_,wi=conv.model('thanatos_wings',768)
B=conv.B; bd=[b[:3,3] for b in out['bind']]; print('몸 x',P[:,0].min().round(2),P[:,0].max().round(2),'z',P[:,2].min().round(2),P[:,2].max().round(2),{k:np.round(bd[B.index(k)],2).tolist() for k in ('Head','LeftArm','LeftForeArm','LeftHand','Spine2')})
x,y,z=p.T; ax=np.abs(x); w=((ax>.1)&(z<.0)&(y>.12))|((ax>.2)&(z<.075)&(y>.12))|((ax>.115)&(y>.8)&(z<.085))|((ax>.31)&(y>.12))|((ax>.24)&(y>.64)); w&=~((ax<.36)&(y>.42)&(y<.63)&(z>.075))
t=np.asarray(wi).astype(int); T=ii.reshape(-1,3); c=uv[T].mean(1); lum=t[np.clip((c[:,1]*768).astype(int),0,767),np.clip((c[:,0]*768).astype(int),0,767)].sum(1); keep=w[T].all(1)&(lum<330); T=T[keep]; u,inv=np.unique(T,return_inverse=True); T=inv.reshape(-1,3); p,n,uv=p[u],n[u],uv[u]; print('날개',len(p),'점',len(T),'면')
# 몸 뒤로 붙이고 조금 키운다
dz=bd[B.index('Spine2')][2]-.055; p=p*[1.12,1.12,1.0]; p[:,1]-=.095; p[:,2]+=dz-p[np.abs(p[:,0])<.18][:,2].mean(); s=np.sign(p[:,0]); near=np.clip((.2-np.abs(p[:,0]))/.1,0,1); p[:,0]-=s*near*.045
W=np.zeros((len(p),len(B)+2)); W[p[:,0]>0,len(B)]=1; W[p[:,0]<=0,len(B)+1]=1
A2=np.concatenate([np.concatenate([A,np.zeros((len(P),2))],1),W]); 
# 그림: 위 768 은 몸, 아래 384 는 날개
at=Image.new('RGB',(768,1152)); at.paste(im,(0,0)); at.paste(wi.resize((768,384),Image.LANCZOS),(0,768)); U1=UV%1.0000001*[1,2/3]; U2=uv%1.0000001*[1,1/3]+[0,2/3]
for q,sx in ((0,1),(1,-1)): m=np.eye(4); m[:3,3]=(sx*.05,.77,dz); out['bind'].append(m); out['par'].append(3)
out['n']=len(P)+len(p); out['t']=(len(I)+T.size)//3
conv.pack('thanatos',np.concatenate([P,p]),np.concatenate([N,n]),np.concatenate([U1,U2]),np.concatenate([I,T.reshape(-1)+len(P)]),A2,out,at,B+['WingL','WingR'])
