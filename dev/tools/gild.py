# 탁한 청동을 금빛으로, 천 색을 밝게 (작은 화면에서 병사와 구별되게). gild.py 이름 청동밝기 천밝기
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np, cv2
from PIL import Image
n=sys.argv[1]; gb=float(sys.argv[2]) if len(sys.argv)>2 else 1; cb=float(sys.argv[3]) if len(sys.argv)>3 else 1.4
P,N,UV,I,A,out,im=conv.model(n,768); a=np.asarray(im); h=cv2.cvtColor(a,cv2.COLOR_RGB2HSV).astype(np.float32); H,S,V=h[...,0]*2,h[...,1]/255,h[...,2]/255
k=np.clip((1-np.abs(H-36)/18)*2.4,0,1)*np.clip((S-.16)/.1,0,1)*np.clip((.62-V)/.1,0,1)*np.clip((V-.12)/.05,0,1); k=cv2.GaussianBlur(k.astype(np.float32),(3,3),0)
v2=np.clip(((V-.12)*2.35+.1)*gb,0,1); g=cv2.cvtColor(np.stack([np.full_like(H,39/2),np.clip(.74-(v2-.55)*.35,.35,.85)*255,v2*255],2).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
b=((H>200)&(H<235)&(S>.45)).astype(np.float32); b=cv2.GaussianBlur(b,(3,3),0)[...,None]; c=np.clip(a*cb+np.array([10,14,22]),0,255); o=a*(1-b)+c*b; o=o*(1-k[...,None])+g*k[...,None]
conv.pack(n,P,N,UV,I,A,out,Image.fromarray(o.astype(np.uint8)))
