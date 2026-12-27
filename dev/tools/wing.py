# 날개 달린 사람: 날개 뼈 두 개를 더한다
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
from rig import ss
for n,tex,(x0,x1,z0,y0),piv in (('thanatos',768,(.1,.17,-.045,.3),(.06,.78,-.08)),('erinys',512,(.1,.17,-.03,.2),(.05,.78,-.07))):
    P,N,UV,I,A,out,im=conv.model(n,tex); x,y,z=P.T; hip=A[:,[14,15,16,17,18,19,20,21]].sum(1); w=ss(np.abs(x),x0,x1)*(1-ss(z,z0-.03,z0+.01))*(y>y0); print(n,'z',z.min().round(2),z.max().round(2),'날개점',int((w>.5).sum()),'/',len(P))
    A=np.concatenate([A*(1-w)[:,None],(w*(x>0))[:,None],(w*(x<=0))[:,None]],1); m=[np.eye(4),np.eye(4)]; m[0][:3,3]=piv; m[1][:3,3]=(-piv[0],piv[1],piv[2]); out['bind']+=m; out['par']+=[3,3]; conv.pack(n,P,N,UV,I,A,out,im,conv.B+['WingL','WingR'])
