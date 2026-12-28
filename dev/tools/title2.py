# 타이틀 영상(v1.2): 첫 장면과 끝 장면이 같은 영상에서 가장 닮은 두 장면을 골라 짧게 겹쳐 이어 붙인다
import cv2,numpy as np,subprocess
T='/home/claude/temenos/'
def rd(p):
    c=cv2.VideoCapture(p); F=[]
    while 1:
        ok,f=c.read()
        if not ok: return F
        F.append(f)
for n in 'pl':
    F=rd(T+f'art/title/{n}2.src.mp4'); N=len(F); s=[cv2.resize(f,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA).astype(np.int16) for f in F]; K=8
    b=min(((sum(np.abs(s[i+k]-s[j+k]).mean() for k in range(0,K,2)),i,j) for i in range(0,16) for j in range(N-26,N-K+1)),key=lambda q:q[0]); _,i,j=b
    out=F[i+K:j]+[cv2.addWeighted(F[j+k],1-(k+1)/(K+1),F[i+k],(k+1)/(K+1),0) for k in range(K)]; h,w=out[0].shape[:2]; print(n,N,'이음새',i,j,round(b[0]/4,2),'길이',len(out)/24)
    q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-an','-c:v','libx264','-profile:v','main','-level','3.1','-pix_fmt','yuv420p','-preset','slower','-crf','26','-g','48','-movflags','+faststart',T+f'title/{n}.mp4'],stdin=subprocess.PIPE)
    for f in out: q.stdin.write(f.tobytes())
    q.stdin.close(); q.wait(); cv2.imwrite(T+f'title/{n}.webp',out[0],[cv2.IMWRITE_WEBP_QUALITY,82])
