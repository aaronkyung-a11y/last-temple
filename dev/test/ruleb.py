# 큰 싸움의 규칙과 등장 장면을 화면으로 본다: ruleb.py <신> <장번호> <시작할 때 JS> <초> [W H]
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
K,I,js,wait=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4]); W,H=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>6 else (360,740); S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    def shot(n): pg.screenshot(path=f'/tmp/rb_{n}.png',timeout=120000); S.append(f'/tmp/rb_{n}.png')
    E("i=>{ SET.snd=0; AU.on=0; SET.q='low'; SET.spd=1; World.start('%s','easy'); World.W.st['%s']=i; World.save(); G.lastPick='a'; startCh(i,1); }"%(K,K),I-1); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(1.5); E("()=>{ window.FF=n=>{ const k=[]; for(let i=0;i<n*20;i++){ G.B.step(.05); k.push(...G.B.ev.filter(e=>!'fx,dmg,hit,snd,say'.split(',').includes(e.k))); G.B.ev.length=0; } G.B.ev.push(...k); }; }"); E(js); t=time.time(); n=0; cut=0
    while time.time()-t<wait:
        time.sleep(1); q=E("()=>[G.st,!!CUT.on]")
        if q[1] and cut<2: cut+=1; shot(n); n+=1; continue
        if time.time()-t>n*wait/7: shot(n); n+=1
    E("()=>TALE.ruleTip()"); time.sleep(.5); shot(n); print(E("()=>[G.B.t.toFixed(1),document.querySelector('#obj').innerText,G.B.st.rule&&G.B.st.rule.tx(),(e=>e&&[e.scrollWidth,e.clientWidth])(document.querySelector('.rl'))]"),er[:4])
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S][:9]; w=250; L=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in L]; o=Image.new('RGB',(len(L)*(w+4),L[0].height))
for i,a in enumerate(L): o.paste(a,(i*(w+4),0))
o.save(f'/tmp/rb_{K}{I}.png')
