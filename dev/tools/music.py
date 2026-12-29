# 만든 곡(art/mus/*.src.mp3)에서 이음매가 티 나지 않는 되풀이 구간을 찾아 audio/<이름>.mp3 와 meta.json 을 만든다
import librosa, numpy as np, pyloudnorm as pl, json, subprocess, os, sys, soundfile as sf
R='/home/claude/temenos/'; S=R+'art/mus/'; O=R+'audio/'; SR=44100; H=512
#      이름: (LUFS, kbps, 방식)  loop 는 비슷한 두 자리를 이어 붙이고, whole 은 곡이 끝난 뒤 처음부터
T={'title':(-14,112,'whole'),'field':(-14.5,112,'loop'),'athena':(-12.8,112,'loop'),'poseidon':(-12.8,112,'loop'),'hades':(-12.6,112,'loop'),'jupiter':(-12.8,112,'loop'),'boss':(-12.4,112,'loop'),'final':(-12,128,'loop'),'tale':(-18.5,96,'loop'),'sneak':(-16,96,'loop'),'dawn':(-15,112,'whole')}
def feat(m):
    M=librosa.power_to_db(librosa.feature.melspectrogram(y=m,sr=SR,hop_length=H,n_mels=48)+1e-6); C=librosa.feature.chroma_stft(y=m,sr=SR,hop_length=H); o=librosa.onset.onset_strength(y=m,sr=SR,hop_length=H)
    M=(M-M.mean(1,keepdims=True))/(M.std(1,keepdims=True)+1e-6); C=C-C.mean(0); C/=np.linalg.norm(C,axis=0)+1e-6; o=(o-o.mean())/o.std(); return np.vstack([M*.35,C*2.2,o[None]*1.6]),o
def find(m):
    F,o=feat(m); n=F.shape[1]; r=librosa.feature.rms(y=m,hop_length=H)[0]; med=np.median(r); ok=np.where(r>med*.45)[0]; lo,hi=ok[0]+4,ok[-1]-4; W=int(2.6*SR/H); f=SR/H; best=None
    G=F; pk=np.array([o[max(0,i-1):i+2].max() for i in range(n)]); I=[i for i in range(max(lo+int(.45*f),W//3),hi-W+W//3) if pk[i]>1.1]; V=np.array([F[:,i-W//3:i+W-W//3].ravel() for i in I],dtype=np.float32); V/=np.linalg.norm(V,axis=1,keepdims=True); Q=V@V.T; span=hi-lo
    for x,a in enumerate(I):
        if a>lo+span*.45: break
        for y_,b in enumerate(I):
            if b-a<span*.5: continue
            s=float(Q[x,y_])+.4*(b-a)/span   # 긴 쪽을 조금 더 좋아한다
            if best is None or s>best[0]: best=(s,a,b)
    s,a,b=best; a*=H; b*=H; w=int(.25*SR); q=int(.02*SR); x=m[a-w//2:a+w//2]; c=[float(np.dot(x,m[b+d-w//2:b+d+w//2])/(np.linalg.norm(x)*np.linalg.norm(m[b+d-w//2:b+d+w//2])+1e-9)) for d in range(-q,q,2)]; d=int(np.argmax(c))*2-q; return s,a,b+d,max(c)
def lufs(y): return pl.Meter(SR).integrated_loudness(y.T)
P=json.load(open(O+'meta.json')); only=sys.argv[1:]
for k,(L,kb,mode) in T.items():
    if only and k not in only: continue
    y,_=librosa.load(S+k+'.src.mp3',sr=SR,mono=False); y=np.vstack([y,y]) if y.ndim==1 else y; m=y.mean(0)
    if mode=='loop':
        s,a,b,c=find(m); X=int(.12*SR); u=np.sin(np.linspace(0,np.pi/2,X)); h=max(0,int(np.where(librosa.feature.rms(y=m,hop_length=H)[0]>.004)[0][0])*H-300); z=y[:,h:b].copy(); z[:,-X:]=z[:,-X:]*np.cos(np.linspace(0,np.pi/2,X))+y[:,a-X:a]*u; a-=h; b-=h; info=f'닮음 {s:.2f} 파형 {c:.2f} 자리 {a/SR:.2f}~{b/SR:.2f}'
    else:
        r=librosa.feature.rms(y=m,hop_length=H)[0]; i=np.where(r>r.max()*.012)[0]; a,b=max(0,i[0]*H-400),min(len(m),i[-1]*H+int(.5*SR)); z=y[:,a:b].copy(); e=int(.9*SR); z[:,-e:]*=np.linspace(1,0,e)**1.5; z[:,:300]*=np.linspace(0,1,300); b-=a; a=0; info=f'통째 {a/SR:.2f}~{b/SR:.2f}'
    z*=10**((L-lufs(z))/20); pk=np.abs(z).max()
    if pk>.93: g=np.abs(z).max(0); z=np.sign(z)*np.where(np.abs(z)>.7,.7+.25*np.tanh((np.abs(z)-.7)/.25),np.abs(z))
    # 처음부터 한 번 틀고, 그다음부터 a~b 를 되풀이한다. 뒤에 a 뒤쪽을 조금 붙여 압축 때문에 밀려도 이음매가 맞게 한다
    n=z.shape[1]; q=int(.3*SR); w=np.concatenate([z,z[:,a:a+q]],1); sf.write('/tmp/mus/t.wav',w.T,SR); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/mus/t.wav','-c:a','libmp3lame','-b:a',f'{kb}k','-ar','44100','-map_metadata','-1',O+k+'.mp3'],check=True)
    P[k]=[round(a/SR+.05,5),round(n/SR+.05,5),0]
    # 이음매가 튀는지: 곡 안의 보통 순간들과 견준다
    t=np.concatenate([z,z[:,a:a+4*SR]],1).mean(0); os_=librosa.onset.onset_strength(y=t[n-3*SR:n+3*SR],sr=SR,hop_length=H); j=int(3*SR/H); seam=os_[j-3:j+4].max(); allo=librosa.onset.onset_strength(y=z.mean(0),sr=SR,hop_length=H); print(f'{k:9s} 전체 {n/SR:5.1f}초 되풀이 {(n-a)/SR:5.1f}초 {info}  이음매 {seam:.1f} (곡의 95% {np.percentile(allo,95):.1f} 최대 {allo.max():.1f}) 최고치 {pk:.2f} {os.path.getsize(O+k+".mp3")//1024}KB')
json.dump(P,open(O+'meta.json','w'))
