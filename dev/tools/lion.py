# 사자: 그림에 딸려 온 바위 받침을 떼고, 기울어진 몸을 바로 세운다
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
def fix(P,N,UV,I,im):
    T=np.asarray(im).astype(float); q=T.shape[0]-1; tr=I.reshape(-1,3); c=UV[tr].mean(1)%1; col=T[(c[:,1]*q).astype(int),(c[:,0]*q).astype(int)]; m=P[tr].mean(1)
    rock=(col.max(1)-col.min(1)<34)&(col.max(1)<100)&(m[:,1]<.30)
    keep=~rock; tr=tr[keep]; u,inv=np.unique(tr,return_inverse=True); P,N,UV=P[u],N[u],UV[u]; I=inv.reshape(-1); return P,N,UV,I
