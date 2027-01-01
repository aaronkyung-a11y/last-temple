# 이야기 장면의 말: 한 줄씩 받은 /tmp/vs/raw/NNN.wav 를 앞뒤를 자르고 크기를 맞춰 장마다 한 파일로 잇는다
#   voice/t_<장>.mp3, 자리는 voice/scene.json = {t_<장><a 앞|b 뒤|c d 싸움 속>: [[시작, 길이] | null, …]}. 아티팩트는 파일을 512개까지만 담으므로 장면마다 나누지 않는다
import subprocess,os,json,glob
import numpy as np
R='/home/claude/temenos/voice/'; SR=32000; L=json.load(open('/tmp/story_lines2.json')); M=json.load(open('/tmp/vs/map.json')); src={(m['f'],m['i']):f'/tmp/vs/raw/{n:03d}.wav' for n,m in enumerate(M)}
M2=json.load(open('/tmp/vs/map2.json')); L+=[{'f':m['f'],'i':m['i'],'w':m['w'],'t':m['t']} for m in M2]; src.update({(m['f'],m['i']):f"/tmp/vs/raw/{m['n']:03d}.wav" for m in M2})   # 싸움 중의 대사
def key(t):
    h=5381
    for c in t: h=((h*33)&0xffffffff)^ord(c)
    return np.base_repr(h,36).lower()
HAVE={'아킬레우스, 성문 앞에서 그대의 운명이 기다린다.':'/tmp/vo2/s_athena.wav','산 자가 내 궁전에 걸어 들어왔군. 이유를 말해라.':'/tmp/vo2/s_hades.wav'}
LOW={'typhon':(.76,'aecho=.8:.5:55|110:.35|.2'),'alky':(.84,'aecho=.8:.5:70:.3'),'gaia':(.92,'aecho=.8:.45:60:.22')}
def raw(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def trim(a,gap=60):
    w=441; r=np.array([np.sqrt((a[i:i+w*2]**2).mean()) for i in range(0,len(a)-w*2,w)]); th=max(.006,r.max()*.045); q=r>th; run=[]; i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]: j+=1
        run.append([bool(q[i]),i,j]); i=j
    X=[x for x in run if x[0] or x[2]-x[1]>=18]; G=[]
    for x in X:
        if G and G[-1][0]==x[0]: G[-1][2]=x[2]
        else: G.append(x[:])
    if G and not G[0][0]: G=G[1:]
    if G and not G[-1][0]: G=G[:-1]
    while len(G)>2 and G[0][2]-G[0][1]<14 and G[1][2]-G[1][1]>=30: G=G[2:]   # 말 앞의 숨소리
    P=[]; s0=max(0,G[0][1]*w-1300)
    for v,i,j in G:
        if not v and j-i>gap: P.append(a[s0:(i+gap//2)*w]); s0=(j-gap//2)*w
    P.append(a[s0:min(len(a),G[-1][2]*w+5200)]); o=P[0].copy(); X=800
    for c in P[1:]: t=np.linspace(0,1,X); o=np.concatenate([o[:-X],o[-X:]*(1-t)+c[:X]*t,c[X:]])
    o=o.astype(np.float32).copy(); o[-2200:]*=np.linspace(1,0,2200); o[:200]*=np.linspace(0,1,200); return o
def norm(a,w):
    fx=''
    if w in LOW: q,e=LOW[w]; fx=f'asetrate={int(44100*q)},aresample=44100,atempo={min(1.12,1/q):.3f},{e},'
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af',fx+f'highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=120,loudnorm=I=-15.5:TP=-1.2:LRA=9,aresample={SR}','-ac','1','-f','f32le','-'],input=a.tobytes(),capture_output=True); assert not r.returncode,r.stderr; return np.frombuffer(r.stdout,np.float32)
for f in glob.glob(R+'t_*.mp3'): os.remove(f)
S={}; miss=[]; F={}
for l in L: F.setdefault(l['f'],[]).append(l)
pad=np.zeros(int(SR*.12),np.float32)
file=lambda f: 't_fin' if f.startswith('t_fin') else f[:-1]
W={}
for f in F: W.setdefault(file(f),[]).append(f)
for name,fs in W.items():
    o=[]; n=0
    for f in fs:
        pos=S[f]=[]
        for l in F[f]:
            p=HAVE.get(l['t']) or src.get((f,l['i']))
            if not p or not os.path.exists(p): pos.append(None); miss.append((f,l['i'],l['t'][:16])); continue
            a=norm(trim(raw(p)),l['w']); o+=[pad,a,pad]; pos.append([round((n+len(pad)*.55)/SR,2),round((len(a)+len(pad)*.9)/SR,2)]); n+=len(a)+2*len(pad)
    x=np.concatenate(o); r=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-sample_fmt','s16p','-b:a','48k',R+name+'.mp3'],input=x.tobytes(),capture_output=True); assert not r.returncode,r.stderr
cnt=[p for v in S.values() for p in v]; S={f:({key(l['t']):p for l,p in zip(F[f],v) if p} if f.endswith('s') else v) for f,v in S.items()}
json.dump(S,open(R+'scene.json','w'),separators=(',',':')); print(len(S),'장면',sum(p is not None for p in cnt),'마디',round(sum(p[1] for p in cnt if p)/60,1),'분',sum(os.path.getsize(p) for p in glob.glob(R+'t_*.mp3'))//1024,'KB'); print('없음',miss)
