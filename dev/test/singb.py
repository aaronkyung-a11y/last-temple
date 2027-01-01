# 왕좌 앞의 노래: 신전을 모두 넘겨 노래 장면까지 화면으로 본다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(n): pg.screenshot(path=f'/tmp/sg_{n}.png',timeout=120000); S.append(f'/tmp/sg_{n}.png')
    K,I,js,wait=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4])
    E("i=>{ SET.snd=0; AU.on=0; SET.q='low'; SET.spd=2; World.start('%s','easy'); World.W.st['%s']=i; World.save(); G.lastPick='a'; startCh(i,1); }"%(K,K),I-1); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(2); shot(0)
    E(js); t=time.time(); n=1; cut=0
    while time.time()-t<wait:
        time.sleep(1.2); q=E("()=>[G.st,G.B.t,!!CUT.on,!!document.querySelector('.cut video,#cut video')]")
        if q[2] and cut<3: cut+=1; shot(n); n+=1; continue
        if (time.time()-t)>n*wait/9: shot(n); n+=1
        if q[0]!='battle': break
    shot(n); print(E("()=>[G.st,G.B&&G.B.t,G.B&&G.B.st&&G.B.st.now().map(g=>g.t).join(),G.B&&G.B.over&&G.B.over.win]"),er[:4])
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S][:12]; w=260; L=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in L]; o=Image.new('RGB',(6*(w+4),((len(L)+5)//6)*(L[0].height+4)))
for i,a in enumerate(L): o.paste(a,(i%6*(w+4),i//6*(L[0].height+4)))
o.save('/tmp/sg.png')
