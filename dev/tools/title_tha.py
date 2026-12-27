# 타이틀 영상의 타나토스 옷만 새 그림으로 덮는다: 첫 장면에 맞춘 뒤 장면마다 움직임(광학 흐름)을 따라 옮긴다
import cv2, numpy as np, subprocess, sys
T='/home/claude/temenos/'; O=T+'art/v7old/'
P={'p':((720,1280),[(290,448),(316,446),(322,474),(338,492),(362,492),(378,472),(383,440),(415,452),(432,488),(470,498),(508,515),(512,560),(462,588),(436,600),(410,640),(385,690),(330,700),(296,650),(262,640),(200,632),(176,600),(196,566),(246,536),(278,498)]),
   'l':((1280,720),[(822,118),(850,118),(862,150),(912,148),(922,100),(968,108),(985,168),(1010,195),(1050,225),(1035,262),(985,300),(960,330),(900,345),(850,330),(790,300),(735,270),(725,235),(770,205),(806,168)])}
def rd(p):
    c=cv2.VideoCapture(p); F=[]
    while 1:
        ok,f=c.read()
        if not ok: return F
        F.append(f)
def grid(h,w): return np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
for f in sys.argv[1:] or 'pl':
    (w,h),poly=P[f]; F=rd(O+f'title_{f}.mp4'); f0=F[0]; e=cv2.resize(cv2.imread(T+f'art/title/{f}_tha.png'),(w,h),interpolation=cv2.INTER_AREA); gx,gy=grid(h,w)
    m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(poly)],255); big=cv2.dilate(m,np.ones((31,31),np.uint8))
    # 1) 새 그림을 첫 장면에 맞춘다: 옷 바깥의 흐름만 써서 매끈하게 메운다
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); g=lambda a: cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); fl=d.calc(g(f0),g(e),None); wt=(big==0).astype(np.float32); S=(0,0)
    for s in (40,): num=cv2.GaussianBlur(fl*wt[...,None],S,s); den=cv2.GaussianBlur(wt,S,s)[...,None]+1e-4; sm=num/den
    e1=cv2.remap(e,gx+sm[...,0],gy+sm[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); print(f,len(F),'맞춤',np.abs(sm[m>0]).mean(0))
    M=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5),np.uint8)).astype(np.float32)/255,S,4)
    out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-an','-c:v','libx264','-profile:v','main','-level','3.1','-pix_fmt','yuv420p','-preset','slower','-crf','25','-g','48','-movflags','+faststart',T+f'title/{f}.mp4'],stdin=subprocess.PIPE)
    y0,y1,x0,x1=max(0,min(b for _,b in poly)-60),min(h,max(b for _,b in poly)+60),max(0,min(a for a,_ in poly)-60),min(w,max(a for a,_ in poly)+60); R=np.s_[y0:y1,x0:x1]; hx,hy=grid(y1-y0,x1-x0); G0=g(f0)[R].copy(); dm=cv2.GaussianBlur(f0[R].astype(np.float32),S,25)
    for i,a in enumerate(F):
        r=a[R].copy(); b=d.calc(g(r),G0,None); b=cv2.GaussianBlur(b,S,3); mx,my=hx+b[...,0],hy+b[...,1]; q=cv2.remap(e1[R],mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); k=cv2.remap(M[R],mx,my,cv2.INTER_LINEAR)[...,None]
        o=a.copy(); o[R]=np.clip(r*(1-k)+q*k,0,255).astype(np.uint8); out.stdin.write(o.tobytes())
        if i==0: cv2.imwrite(f'/tmp/tt_{f}.png',o)
    out.stdin.close(); out.wait(); im=cv2.imread(f'/tmp/tt_{f}.png'); cv2.imwrite(T+f'title/{f}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82])
