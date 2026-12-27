# 아킬레우스: 탁한 청동을 밝은 금빛 청동으로 (작은 화면에서 병사와 구별되게)
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np, cv2
from PIL import Image
P,N,UV,I,A,out,im=conv.model('achilles',768); a=np.asarray(im); h=cv2.cvtColor(a,cv2.COLOR_RGB2HSV).astype(np.float32); H,S,V=h[...,0]*2,h[...,1]/255,h[...,2]/255
k=np.clip(1-np.abs(H-38)/16,0,1)*2; k=np.clip(k,0,1)*np.clip((S-.2)/.12,0,1)*np.clip((.62-V)/.1,0,1)*np.clip((V-.13)/.06,0,1); k=cv2.GaussianBlur(k,(3,3),0)
v2=np.clip((V-.12)*2.35+.1,0,1); g=cv2.cvtColor(np.stack([np.full_like(H,41/2),np.clip(.74-(v2-.55)*.35,.35,.85)*255,v2*255],2).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
r=np.clip((S-.75)/.1,0,1)*((H<12)|(H>345)); b=np.clip(a*(1+.38*r[...,None])+np.array([0,8,8])*r[...,None],0,255); o=b*(1-k[...,None])+g*k[...,None]
conv.pack('achilles',P,N,UV,I,A,out,Image.fromarray(o.astype(np.uint8)))
