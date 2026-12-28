# 임무 화면: st2.py W H 장번호(2~9) [초,초,..] [pick]  — 봇이 목표로 가게 하고 그때그때 찍는다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
F=os.environ.get('F','athena')
W,H,ch=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); TS=[float(x) for x in sys.argv[4].split(',')]; pk=sys.argv[5] if len(sys.argv)>5 else 'a'; S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(w=.5): time.sleep(w); f=f'/tmp/s2_{ch}_{len(S)}.png'; pg.screenshot(path=f,timeout=120000); S.append(f)
    E("([i,k])=>{ SET.cut=0; SET.snd=0; AU.on=0; World.start('%s','easy'); World.W.st['%s']=i; G.lastPick=k; startCh(i,1); }"%(F,F),[ch-1,pk]); shot(.5); pg.wait_for_function("G.st==='battle'",timeout=180000); E("SET.q='low'"); time.sleep(1.5); shot(.6); t=0
    for T in TS:
        E('''T=>{ const B=G.B,st=B.st; let k=0; while(B.t<T&&!B.over&&!G.paused){ B.step(.05); G.events(); if(G.st!=='battle')return; for(const h of B.sides[0].heroes)h.autoC=2; if(k++%40===0){ const g=st.now()[0],p=g&&g.at&&g.at(),M=st.mine().filter(u=>!u.tgt); if(p&&M.length&&!st.d.dodge)B.cmd(M,{k:'amove',x:p[0],z:p[1]}); } } vw.fogUp(1); const M=st.mine(); if(M.length&&!st.d.dodge){ const h=M.find(u=>u.hero)||M[0]; G.cam(h.x,h.z);} HUD.up(1); }''',T); shot(1.2)
        if E("!!document.querySelector('#talk')"): pg.tap('.skip'); time.sleep(.5)
    print(ch,E("[G.st,G.B.t.toFixed(0),G.B.over&&G.B.over.why,G.B.st.now().map(g=>g.t)]"),[e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=len(L) if H>W else 3; k=(390 if H>W else 660)/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+6),((len(L)+n-1)//n)*(h+6)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+6),i//n*(h+6)))
o.save(f'/tmp/s2_{ch}.png'); print(o.size)
