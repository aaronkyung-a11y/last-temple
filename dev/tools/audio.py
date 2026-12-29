# 배경음악 두 곡과 효과음을 계산해서 만든다 (외부 음원 없음)
import numpy as np, subprocess, json, os
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
SR=44100; OUT='/home/claude/temenos/audio/'; R=np.random.default_rng(7)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def mid(m): return 440*2**((m-69)/12)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nt(s): 
    k=N[s[0]]; i=1
    if s[1]=='b': k-=1;i=2
    elif s[1]=='#': k+=1;i=2
    return 12*(int(s[i:])+1)+k
_pl={}
def pluck(m,d=2.2,br=.5,dec=.996):
    key=(m,d,br,dec)
    if key in _pl: return _pl[key]
    f=mid(m); n=int(SR*d); P=SR/f-.5; I=int(P); fr=P-I; x=np.zeros(n); L=int(SR/f)
    e=R.uniform(-1,1,L); e=lfilter([1-br],[1,-br],e); pos=int(L*.13)+1; e=e-np.roll(e,pos)*.9; x[:L]=e/np.max(np.abs(e))
    g=dec**(1.0*(220/f)**.35); a=np.zeros(I+3); a[0]=1; a[I]=-g*(1-fr)*.5; a[I+1]=-g*.5; a[I+2]=-g*fr*.5
    y=lfilter([1.],a,x); y*=np.exp(-np.arange(n)/SR*1.1); y=y+.35*bp(y,180,420); y[-800:]*=np.linspace(1,0,800); y/=np.max(np.abs(y)); _pl[key]=y; return y
def drum(f=62,d=.9,tone=.7,snap=.25,bend=1.9):
    n=int(SR*d); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f*(1+(bend-1)*np.exp(-t*26)))/SR; y=np.sin(ph)*np.exp(-t*5.2)*tone+np.sin(ph*1.59)*np.exp(-t*9)*.3+np.sin(ph*2.14)*np.exp(-t*13)*.18
    z=R.normal(0,1,n); y+=lp(z,900)*np.exp(-t*38)*snap*2.4+hp(z,1800)*np.exp(-t*120)*snap*.5; return np.tanh(y*1.5)
def tek(d=.22,f=430):
    n=int(SR*d); t=np.arange(n)/SR; z=R.normal(0,1,n); return bp(z,f*1.4,5200)*np.exp(-t*42)*.7+np.sin(2*np.pi*f*t)*np.exp(-t*34)*.5
def jingle(d=.16):
    n=int(SR*d); t=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*t+R.uniform(0,6))*np.exp(-t*r) for f,r in((5230,40),(6120,34),(7340,46),(8420,50))); return y*.22+hp(R.normal(0,1,n),6000)*np.exp(-t*50)*.18
def env(n,a,r): e=np.ones(n); A=int(a*SR); Q=int(r*SR); e[:A]=np.linspace(0,1,A)**1.3; e[-Q:]*=np.linspace(1,0,Q)**1.4; return e
def choir(m,d,vow='a',a=.5,r=.8,v=5):
    n=int(SR*(d+r)); t=np.arange(n)/SR; y=np.zeros(n); f=mid(m)
    for k in range(v):
        dt=2**(R.normal(0,5.5)/1200); vb=1+.0045*np.sin(2*np.pi*(4.6+R.uniform(-.5,.5))*t+R.uniform(0,6))*np.clip(t*1.2,0,1); ph=np.cumsum(f*dt*vb)/SR+R.uniform(); y+=2*(ph%1)-1
    y=lp(y,3600)+R.normal(0,.12,n); F={'a':((640,90,1),(1080,110,.55),(2450,160,.2)),'o':((430,80,1),(820,100,.5),(2400,150,.12)),'u':((330,70,1),(700,90,.3),(2200,150,.06))}[vow]
    return sum(bp(y,c-w,c+w,1)*g for c,w,g in F)*env(n,a,r)/v*2.2
def horn(m,d,a=.07,r=.25,br=1.):
    n=int(SR*(d+r)); t=np.arange(n)/SR; f=mid(m); vb=1+.004*np.sin(2*np.pi*5*t)*np.clip((t-.3)*2,0,1)-.02*np.exp(-t*24); ph=2*np.pi*np.cumsum(f*vb)/SR; e=env(n,a,r); b=np.clip(e*1.2,0,1)*br; y=sum(np.sin(ph*k)*(b**(k*.45))/k**.95 for k in range(1,13)); y+=sum(np.sin(ph*1.004*k)*(b**(k*.45))/k for k in range(1,9))*.6; return np.tanh(y*.7)*e*.6
def aulos(m,d,a=.06,r=.18):
    n=int(SR*(d+r)); t=np.arange(n)/SR; f=mid(m); vb=1+.007*np.sin(2*np.pi*5.4*t)*np.clip((t-.15)*3,0,1); ph=np.cumsum(f*vb)/SR; y=np.sign(np.sin(2*np.pi*ph)+.25)*.5+(2*(ph%1)-1)*.5; y=bp(y,300,2600,1)+.5*bp(y,900,1500,1); y+=bp(R.normal(0,1,n),900,4000)*.03; return y*env(n,a,r)*.6
def bass(m,d):
    n=int(SR*(d+.2)); t=np.arange(n)/SR; f=mid(m); y=np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.25*np.sin(6*np.pi*f*t); return np.tanh(y)*env(n,.02,.25)*.6
class Mix:
    def __init__(s,L): s.L=int(L*SR); s.d=np.zeros((s.L,2)); s.w=np.zeros((s.L,2))
    def add(s,y,t,g=1,pan=0,send=.3):
        i=int(t*SR)%s.L; p=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*g; idx=(i+np.arange(len(y)))%s.L; st=y[:,None]*p; np.add.at(s.d,idx,st) if len(y)>s.L else s._a(idx,st,send,i,len(y))
    def _a(s,idx,st,send,i,n):
        k=min(n,s.L-i); s.d[i:i+k]+=st[:k]; s.w[i:i+k]+=st[:k]*send
        if n>k: s.d[:n-k]+=st[k:]; s.w[:n-k]+=st[k:]*send
    def out(s,rt=2.4,wet=1.,lim=.92):
        n=int(SR*rt); t=np.arange(n)/SR; ir=R.normal(0,1,(n,2))*np.exp(-t*6.9/rt)[:,None]; ir[:int(.012*SR)]*=.2; ir=np.stack([lp(ir[:,c],5200,1) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); w=np.concatenate([s.w,s.w,s.w[:SR]]) ; o=np.stack([fftconvolve(hp(w[:,c],140),ir[:,c])[s.L:2*s.L] for c in(0,1)],1)
        y=s.d+o*wet; y/=np.percentile(np.abs(y),99.7)/.62; y=np.tanh(y*1.05); return y/np.max(np.abs(y))*lim
def save(y,name,br,mono=False,loop=False):
    if loop: pre=int(.15*SR); y=np.concatenate([y[-pre:],y,y[:int(.3*SR)]])
    (y.astype(np.float32)).tofile('/tmp/a.f32'); ch=1 if y.ndim==1 else 2
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','/tmp/a.f32','-c:a','libmp3lame','-b:a',br,'-ar','44100' if ch==2 else '32000',OUT+name+'.mp3'],check=True); print(name,len(y)/SR,os.path.getsize(OUT+name+'.mp3')//1024,'KB')
meta={}
# ── 전투: 7/8 (3+2+2), E 프리지아 — 전쟁북 + 리라 + 남성 합창 + 나팔
e=.158; bar=7*e; B=48; m=Mix(B*bar)
prog=['E2','E2','F2','E2','C2','D2','E2','E2']; tri={'E2':('E3','B3','E4'),'F2':('F3','C4','F4'),'C2':('C3','G3','E4'),'D2':('D3','A3','F4'),'A2':('A3','E4','A4'),'G2':('G3','D4','B4')}; prog2=['A2','A2','G2','F2','C2','D2','F2','E2']
for b in range(B):
    T=b*bar; sec=b//8; pr=prog2 if sec in(2,5) else prog; r=pr[b%8]; c=tri[r]; full=sec not in(0,) ; hu=lambda: R.normal(0,.004)
    ost=[0,2,1,2,0,2,1] if b%2==0 else [2,1,0,2,1,2,0]
    for i,k in enumerate(ost): m.add(pluck(nt(c[k]),1.6,.35),T+i*e+hu(),.34*(1.25 if i in(0,3,5) else .8),-.35,.35)
    for i in (0,3,5): m.add(pluck(nt(r)+12,2.,.6),T+i*e+hu(),.4,.3,.25)
    if sec>=1 or b%8>=4:
        for i,g in ((0,1),(3,.62),(5,.72)): m.add(drum(58 if i==0 else 74),T+i*e+hu(),.95*g,0,.22)
        for i in (1,2,4,6): m.add(tek(),T+i*e+hu(),.2*(1.5 if i==6 else 1),.4,.25)
        if b%8==7:
            for i in range(7): m.add(drum(84+i*3,.4),T+i*e,.35+.06*i,-.3+.1*i,.3)
    if sec>=1:
        for i in (0,3,5): m.add(jingle(),T+i*e,.16,-.5,.3)
    m.add(bass(nt(r)-0,bar*.95),T,.42,0,.05)
    if sec in(1,2,4,5): 
        for q,p in((0,-.4),(7,.4),(12,0)): m.add(choir(nt(r)+12+q-(1 if (r=='E2' and q==4) else 0),bar,'a' if sec in(2,5) else 'o',.12,.5,4),T,.5 if q<12 else .36,p,.6)
    if sec==3: m.add(choir(nt(r)+12,bar,'u',.3,.8,5),T,.55,0,.7)
mel=[('E4',0,5),('F4',5,2),('G4',7,3),('F4',10,2),('E4',12,2),('D4',14,5),('E4',19,2),('F4',21,7),('E4',28,3),('D4',31,2),('C4',33,2),('D4',35,5),('F4',40,2),('E4',42,14)]
mel2=[('A4',0,5),('B4',5,2),('C5',7,5),('B4',12,2),('B4',14,3),('A4',17,2),('G4',19,2),('A4',21,7),('G4',28,3),('A4',31,2),('G4',33,2),('F4',35,3),('G4',38,2),('F4',40,2),('A4',42,3),('G4',45,2),('F4',47,2),('E4',49,7)]
for s,M in((2,mel2),(5,mel2)):
    for n,t,d in M: m.add(horn(nt(n),d*e*.92),(s*8*7+t)*e,.5,.15,.45); m.add(horn(nt(n)-12,d*e*.92),(s*8*7+t)*e,.34,-.25,.4)
for s in(1,4):
    for n,t,d in mel: m.add(aulos(nt(n)+12,d*e*.9),(s*8*7+t)*e,.26,.35,.5)
for n,t,d in mel: m.add(pluck(nt(n)+12,2.6,.3),(3*8*7+t)*e,.5,.1,.55); 
y=m.out(2.1,.9); save(y,'war','96k',loop=True); meta['war']=[.15,.15+B*bar]
# ── 지도: 느린 6/8, D 도리아 — 리라와 아울로스
e=.265; bar=6*e; B=32; m=Mix(B*bar); P=['D3','D3','C3','D3','F3','C3','A2','D3','Bb2','F3','C3','D3','G2','A2','D3','D3']; Q={'D3':(0,7,12,14,17,12),'C3':(0,7,12,14,16,12),'F3':(0,7,12,16,19,12),'A2':(0,7,12,15,19,12),'Bb2':(0,7,12,16,19,14),'G2':(0,7,12,16,19,14)}
for b in range(B):
    T=b*bar; r=nt(P[b%16]); 
    for i,q in enumerate(Q[P[b%16]]): m.add(pluck(r+q,3.2,.55,.997),T+i*e+R.normal(0,.008),.46*(1.2 if i==0 else .8)*R.uniform(.85,1.1),-.25+.08*i,.5)
    m.add(bass(r-12 if r>45 else r,bar),T,.16,0,.1); m.add(choir(r+12 if r<50 else r,bar,'u',.9,1.2,5),T,.5,-.3,.8); m.add(choir((r+19) if r<50 else r+7,bar,'u',.9,1.2,5),T,.36,.3,.8)
    if b%2==0: m.add(drum(50,1.2,.6,.08),T,.3,0,.5)
    if b%4==3: m.add(drum(66,.6,.5,.1),T+4*e,.16,.3,.5)
mel=[('A4',0,4),('B4',4,2),('C5',6,5),('B4',11,1),('G4',12,3),('A4',15,3),('D4',18,6),('F4',24,3),('G4',27,3),('E4',30,3),('G4',33,3),('A4',36,3),('C5',39,3),('A4',42,6),('D5',48,4),('C5',52,2),('A4',54,3),('C5',57,3),('G4',60,4),('E4',64,2),('F4',66,3),('E4',69,3),('G4',72,3),('Bb4',75,3),('A4',78,3),('E4',81,3),('F4',84,2),('E4',86,2),('D4',88,8)]
for n,t,d in mel: m.add(aulos(nt(n),d*e*.94,.09,.3),(96+t)*e,.3,.2,.75)
for n,t,d in mel[:14]: m.add(pluck(nt(n)+12,2.8,.25),t*e,.3,.35,.7)
wv=lp(R.normal(0,1,m.L),700); lfo=(np.sin(2*np.pi*np.arange(m.L)/m.L*7-1.5)*.5+.5)**2; m.d+=(wv*lfo*.16)[:,None]
y=m.out(3.2,1.); save(y,'map','88k',loop=True); meta['map']=[.15,.15+B*bar]
# ── 효과음 한 줄
S={}; T=lambda d: np.arange(int(SR*d))/SR
def clang(f,d=.5): t=T(d); y=sum(np.sin(2*np.pi*f*k*t+R.uniform(0,6))*np.exp(-t*(9+k*3.2))*g for k,g in((1,.5),(1.51,.6),(2.13,.7),(2.87,.5),(3.63,.45),(4.9,.35),(6.3,.2))); return np.tanh(y*.8)+hp(R.normal(0,1,len(t)),2500)*np.exp(-t*90)*.6
def verb(y,rt=.9,w=.3): n=int(SR*rt); ir=R.normal(0,1,n)*np.exp(-np.arange(n)/SR*6.9/rt); ir=lp(ir,4500,1); ir/=np.sqrt((ir**2).sum()); z=np.zeros(len(y)+n); z[:len(y)]=y; return z+fftconvolve(np.pad(y,(0,1)),ir)[:len(z)]*w
S['clang1']=verb(clang(820),.5,.25); S['clang2']=verb(clang(1040),.5,.25); S['clang3']=verb(clang(680),.5,.25)
t=T(.3); S['thud']=np.tanh(np.sin(2*np.pi*(95+120*np.exp(-t*40))*t)*np.exp(-t*16)*1.4+lp(R.normal(0,1,len(t)),700)*np.exp(-t*30)*1.6)
t=T(.26); S['shot']=bp(R.normal(0,1,len(t)),900,4200)*np.exp(-((t-.05)/.045)**2)*.9+np.sin(2*np.pi*(260-300*t)*t)*np.exp(-t*30)*.6
t=T(.2); S['stick']=lp(R.normal(0,1,len(t)),1800)*np.exp(-t*50)*1.2+np.sin(2*np.pi*180*t)*np.exp(-t*34)*.7
t=T(2.2); z=R.normal(0,1,len(t)); S['bolt']=verb(np.tanh(hp(z,900)*np.exp(-t*20)*2.2+lp(z,240)*np.exp(-t*2.6)*5+bp(z,60,160)*np.exp(-t*1.7)*3*(1+.6*np.sin(2*np.pi*7*t))),1.4,.3)
t=T(1.1); z=R.normal(0,1,len(t)); S['boom']=np.tanh(np.sin(2*np.pi*np.cumsum(34+95*np.exp(-t*13))/SR)*np.exp(-t*3.6)*1.7+lp(z,420)*np.exp(-t*7)*2.4+bp(z,900,2600)*np.exp(-t*24)*.6)
t=T(1.2); S['magic']=verb(sum(np.sin(2*np.pi*f*t*(1+.002*np.sin(30*t)))*np.exp(-np.clip(t-i*.045,0,9)*4.5)*(t>i*.045)*.3 for i,f in enumerate((587,880,1174,1760,2349)))+bp(R.normal(0,1,len(t)),3000,8000)*np.exp(-t*6)*.12,1.2,.45)
def seq(ns,dt,d=1.6,br=.35): 
    y=np.zeros(int(SR*(dt*len(ns)+d))); 
    for i,n in enumerate(ns): p=pluck(nt(n),d,br); k=int(i*dt*SR); y[k:k+len(p)]+=p*.6
    return y
S['heal']=verb(seq(['D4','A4','D5','F5','A5','D6'],.05,1.1),1.2,.5); S['coin']=clang(2100,.3)*.5; S['tap']=tek(.1,520)*.9; S['build']=np.concatenate([S['thud'],S['stick'],S['thud']])
t=T(1.9); z=R.normal(0,1,len(t)); S['wave']=(lp(z,900)*np.sin(np.pi*np.clip(t/1.9,0,1))**1.5*1.8+hp(z,2400)*np.exp(-((t-1.0)/.4)**2)*.5)
def hs(ns): 
    L=sum(d for _,d in ns)+1.; y=np.zeros(int(SR*L)); k=0
    for n,d in ns:
        for o in(0,7,12) if d>.5 else (0,12): h=horn(nt(n)+o,d*.95,.03,.3); q=int(k*SR); y[q:q+len(h)]+=h[:len(y)-q]*.5
        k+=d
    return verb(np.tanh(y),1.6,.45)
S['capture']=hs([('D3',.16),('D3',.16),('A3',.9)]); S['warn']=hs([('E3',.22),('F3',.7)]); S['win']=hs([('D3',.2),('D3',.2),('D3',.2),('F3',.45),('E3',.22),('G3',.22),('A3',1.7)]); S['lose']=hs([('D3',.5),('C3',.5),('Bb2',.5),('A2',1.7)]); S['horn']=hs([('A2',.9)])
t=T(1.5); z=R.normal(0,1,len(t)); S['crumble']=np.tanh(sum(lp(z,500)*np.exp(-np.clip(t-d,0,9)*13)*(t>d)*g for d,g in((0,2.2),(.12,1.5),(.27,1.8),(.45,1.1),(.7,.8)))+bp(z,1200,3200)*np.exp(-t*4)*.25)
t=T(.9); z=R.normal(0,1,len(t)); S['fire']=lp(z,1500)*np.sin(np.pi*np.clip(t/.9,0,1))**.7*1.4*np.exp(-t*2.2)+hp(z,3000)*(R.random(len(t))>.997)*2
t=T(2.4); S['bell']=sum(np.sin(2*np.pi*f*t)*np.exp(-t*r)*g for f,r,g in((146,1.4,.7),(293,2,.5),(349,2.4,.45),(440,2.8,.3),(587,3.6,.3),(880,5,.2))); S['level']=verb(seq(['A4','D5','F5','A5'],.07,1.),1.,.5)+0; t=T(.5); S['dash']=bp(R.normal(0,1,len(t)),500,3000)*np.exp(-((t-.12)/.09)**2)*1.3
t=T(.55); f=np.interp(t,[0,.12,.4,.55],[150,185,120,95]); ph=np.cumsum(f)/SR; g=(2*(ph%1)-1); S['fall']=(bp(g,500,900)+bp(g,1000,1500)*.5+bp(R.normal(0,1,len(t)),600,2500)*.15)*env(len(t),.02,.3)*1.4
sp={}; o=[]; k=0
for n,y in S.items(): y=y/np.max(np.abs(y))*.9; y[-200:]*=np.linspace(1,0,200); y=np.pad(y,(0,int(.06*SR))); sp[n]=[round(k/SR,4),round(len(y)/SR,4)]; o.append(y); k+=len(y)
save(np.concatenate(o),'sfx','72k'); meta['sfx']=sp; old=json.load(open(OUT+'meta.json')) if os.path.exists(OUT+'meta.json') else {}; json.dump({**old,**meta},open(OUT+'meta.json','w')); 
