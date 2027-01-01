# 우두머리 등장 장면을 하나씩 튼다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
I=sys.argv[1].split(','); S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,360,740,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    E("()=>{ SET.snd=0; AU.on=0; SET.q='low'; World.start('athena','easy'); World.W.st.athena=1; World.save(); G.lastPick='a'; startCh(1,1); }"); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(3)
    for n in I:
        E("n=>{ CUT.pre&&CUT.pre([n]); }",n); time.sleep(2); E("n=>G.B.ev.push({k:'cut',id:n})",n); t=time.time(); k=0
        while time.time()-t<9:
            time.sleep(.5); q=E("()=>[!!CUT.on,(v=>v?[v.currentTime,v.readyState]:0)(document.querySelector('#cut video,.cut video')),(e=>e&&e.innerText)(document.querySelector('#cut,.cut'))]")
            if q[0]: k+=1
            if k==4: pg.screenshot(path=f'/tmp/ct_{n}.png',timeout=120000); S.append(f'/tmp/ct_{n}.png'); print(n,q); break
        while E("()=>!!CUT.on") and time.time()-t<20: time.sleep(.5)
    print(er[:4])
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; w=200; L=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in L]; o=Image.new('RGB',(len(L)*(w+4),L[0].height))
for i,a in enumerate(L): o.paste(a,(i*(w+4),0))
o.save('/tmp/ct.png')
