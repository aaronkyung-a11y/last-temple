# 받은 목소리(/tmp/vo2/<이름>.wav)를 앞뒤를 자르고 크기를 맞춰 voice/<이름>.mp3 로. 길이는 voice/meta.json
import subprocess,glob,os,json,sys,re
import numpy as np
R='/home/claude/temenos/voice/'; SRC=sys.argv[1] if len(sys.argv)>1 else '/tmp/vo2/'; M=json.load(open(R+'meta.json')) if os.path.exists(R+'meta.json') else {}
# 괴물과 티탄은 목을 더 낮고 크게
LOW={'typhon':.76,'cronus':.9}; REV={'typhon':'aecho=.8:.5:55|110:.35|.2','cronus':'aecho=.8:.5:60:.25'}
for f in sorted(glob.glob(SRC+'*.wav')):
    k=os.path.basename(f)[:-4]; a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
    w=882; r=np.sqrt(np.array([(a[i:i+w]**2).mean() for i in range(0,len(a)-w,w)])); on=np.where(r>max(.006,r.max()*.035))[0]; s=max(0,on[0]*w-1300); e=min(len(a),(on[-1]+1)*w+5200); a=a[s:e].copy()
    # 말 앞의 숨소리는 떼고, 말 사이의 긴 빈 곳은 줄인다
    th=max(.006,r.max()*.05); w=441; q=np.array([np.sqrt((a[i:i+w*2]**2).mean()) for i in range(0,len(a)-w*2,w)])>th; run=[]; i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]: j+=1
        run.append([bool(q[i]),i,j]); i=j
    L=[x for x in run if x[0] or x[2]-x[1]>=18]; M_=[]
    for x in L:
        if M_ and M_[-1][0]==x[0]: M_[-1][2]=x[2]
        else: M_.append(x[:])
    if M_ and not M_[0][0]: M_=M_[1:]
    while len(M_)>2 and M_[0][2]-M_[0][1]<32 and M_[1][2]-M_[1][1]>=18: M_=M_[2:]
    gap=60 if k.startswith('s_') else 36; P=[]; s0=max(0,M_[0][1]*w-1200)
    for v,i,j in M_:
        if not v and j-i>gap: P.append(a[s0:(i+gap//2)*w]); s0=(j-gap//2)*w
    P.append(a[s0:]); X=800; o=P[0].copy()
    for c in P[1:]: t=np.linspace(0,1,X); o=np.concatenate([o[:-X],o[-X:]*(1-t)+c[:X]*t,c[X:]])
    a=o.astype(np.float32).copy(); n=2200; a[-n:]*=np.linspace(1,0,n); a[:200]*=np.linspace(0,1,200)
    q=LOW.get(k); fx=(f'asetrate={int(44100*q)},aresample=44100,atempo={min(1.12,1/q):.3f},{REV[k]},' if q else '')
    raw=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',fx+'highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=120,loudnorm=I=-15:TP=-1.2:LRA=9,aresample=32000','-ac','1','-sample_fmt','s16p','-b:a','64k',R+k+'.mp3'],input=a.astype(np.float32).tobytes(),capture_output=True); assert not raw.returncode,raw.stderr
    M[k]=round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',R+k+'.mp3'],capture_output=True,text=True).stdout),2)
json.dump(M,open(R+'meta.json','w'),indent=0); print(len(M),M,sum(os.path.getsize(p) for p in glob.glob(R+'*.mp3'))//1024,'KB')
