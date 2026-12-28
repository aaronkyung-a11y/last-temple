# 두 화면으로 신전 지키기: python3 test/net_hold.py [nortc]  (먼저 node broker.js 9001)
import sys,json; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
W,H=390,844; S=[]; NR=len(sys.argv)>1 and sys.argv[1]=='nortc'
with sync_playwright() as p:
    br,c,A=open_page(p,W,H,1,url=''); c2=br.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); B=c2.new_page(); B.errs=[]; B.on('pageerror',lambda e: B.errs.append('PAGEERR '+str(e)+str(e.stack)[:400])); P=[A,B]
    for x,n in ((A,'민수'),(B,'지우')):
        x.add_init_script("window.LT_RELAY=[{u:'ws://127.0.0.1:9001/mqtt'}];"+('window.LT_NORTC=1;' if NR else '')); x.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(4); x.evaluate("n=>{SET.snd=0;AU.on=0;SET.q='low';SET.tut=99;SET.nick=n;SET.hh=n==='민수'?['perseus','orion']:['achilles','charon'];SET.hfk={achilles:'bab'};HUNT.load().b=n==='민수'?{lion:{},bull:{},boar:{},hydra:{}}:{};SET.hb=4;TIT.open()}",n)
    def sh(i): f=f'/tmp/nk{len(S)}.png'; P[i].screenshot(path=f,timeout=120000); S.append(f)
    A.tap('[data-a="hold"]'); time.sleep(.5); A.tap('.hol [data-a="fri"]'); time.sleep(1); A.tap('[data-a="mk"]'); time.sleep(.6); A.tap('[data-a="god:poseidon"]'); time.sleep(.6); sh(0); B.tap('[data-a="fri"]'); B.wait_for_selector('.rm'); time.sleep(.5); sh(1); B.tap('.rm'); B.wait_for_function("NETUI.sc==='room'"); time.sleep(1.2); sh(1); A.tap('[data-a="go"]')
    for x in P: x.wait_for_function("G.st==='battle'",timeout=200000); x.evaluate("vw.setQuality(.35,false)")
    B.wait_for_function("G.B.on",timeout=60000); time.sleep(5); sh(0); sh(1); st="JSON.stringify([+G.B.t.toFixed(1),$('#obj').innerText,G.B.sides[0].heroes.map(h=>[h.hero,h.own===NET.me]),G.B.sides[0].gold|0,G.B.units.filter(u=>u.side===1&&!u.dead).length,$('#clw').hidden])"
    for x in P: print(x.evaluate(st))
    B.tap('#clw'); time.sleep(4); sh(0); sh(1)
    for x in P: print(x.evaluate(st))
    kill="(()=>{for(const u of G.B.units)if(u.side===1&&!u.dead)G.B.kill(u,null)})()"
    for w in (4,9):
        A.evaluate(f"G.B.st.vars.wv={w}"); A.evaluate(kill); time.sleep(2.5); A.evaluate("G.B.st.end=G.B.t"); time.sleep(2.5); A.evaluate(kill); time.sleep(3); sh(0); sh(1); q=P[0 if w==4 else 1]; q.tap('#bls [data-i="0"]'); time.sleep(2); print([x.evaluate("JSON.stringify([HOLDUI.v(G.B).bl,$('#bls').hidden])") for x in P])
    A.evaluate("G.B.flip(G.B.temples[0],1)")
    for x in P: x.wait_for_function("G.st==='result'",timeout=90000)
    time.sleep(1); sh(0); sh(1); print([x.evaluate("JSON.stringify(HOLD.load().b)") for x in P]); P[0].tap('[data-a="ok"]'); P[1].tap('[data-a="ok"]'); time.sleep(1); sh(1); print([x.evaluate("NETUI.sc+NET.room.s") for x in P])
    for x in P: print([e for e in x.errs if 'deprecated' not in e and 'GPU' not in e][:5])
    br.close()
L=[Image.open(f).convert('RGB') for f in S]; L=[i.resize((285,int(i.height*285/i.width)),Image.LANCZOS) for i in L]; w,h=L[0].size; n=8; o=Image.new('RGB',(n*(w+4),((len(L)+n-1)//n)*(h+4)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+4),i//n*(h+4)))
o.save('/tmp/x.jpg',quality=88); print(o.size)
