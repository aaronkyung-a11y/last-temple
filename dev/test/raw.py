# raw.py 이름들 out : 뼈대 없는 모델을 앞/옆/뒤/위에서 (정적)
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
from PIL import Image, ImageDraw
names=sys.argv[1].split(','); S=230; o=Image.new('RGB',(S*4,S*len(names)),'#9fc3d6')
for r,n in enumerate(names):
    P,N,UV,I,A,out,im=conv.model(n,512,rigid=True); T=np.asarray(im); u=(UV%1*511).astype(int); col=T[u[:,1],u[:,0]]; F=I.reshape(-1,3)
    ext=max(P.max(0)-P.min(0)); print(n,'크기',np.round(P.max(0)-P.min(0),2),out['t'])
    for c,(ax,sx,az,sz) in enumerate([(0,1,2,1),(2,-1,0,1),(0,-1,2,-1),(0,1,1,1)]):   # 앞(+z가 카메라), 옆(+x에서), 뒤, 위
        X=P[:,ax]*sx; Z=P[:,az]*sz; Y=P[:,1] if c<3 else -P[:,2]; d=ImageDraw.Draw(o); order=np.argsort(Z[F].mean(1)); L=np.clip(.55+.45*(N[F].mean(1)@np.array([-.3,.7,.6])),.3,1)
        for f in order:
            q=[(c*S+S/2+X[k]/ext*S*.9, r*S+(S*.95-Y[k]/ext*S*.9 if c<3 else S/2-Y[k]/ext*S*.9)) for k in F[f]]; k=col[F[f]].mean(0)*L[f]; d.polygon(q,fill=tuple(int(x) for x in k))
o.save(sys.argv[2])
