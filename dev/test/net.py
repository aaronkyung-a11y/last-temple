# 두(또는 네) 휴대폰이 한 방에서: python3 test/net.py W H 모드(coop|duel) 초 [norTC]  (먼저 node broker.js 9001)
import sys,json; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
W,H,mode,sec=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]); NR=len(sys.argv)>5 and sys.argv[5]=='nortc'; N=int(os.environ.get('N','2')); S=[]
with sync_playwright() as p:
    P=[]; br=None
    for i in range(N):
        if br is None: br,c,pg=open_page(p,W,H,1,url='')
        else:
            c=br.new_context(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True,is_mobile=True); pg=c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e,pg=pg: pg.errs.append('PAGEERR '+str(e)+' '+str(e.stack)[:500])); pg.on('console',lambda m,pg=pg: pg.errs.append(m.type+': '+m.text[:200]) if m.type in('error','warning') else None)
        pg.add_init_script("window.LT_RELAY=[{u:'ws://127.0.0.1:9001/mqtt'}];"+('window.LT_NORTC=1;' if NR else '')); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); P.append(pg)
    time.sleep(6)
    def shot(i): f=f'/tmp/nt_{len(S)}.png'; P[i].screenshot(path=f,timeout=120000); S.append(f)
    for i,pg in enumerate(P): pg.evaluate("n=>{ SET.snd=0; AU.on=0; SET.q='low'; SET.tut=99; SET.nick=n; saveSet(); SET.lore={hill:1,wood:1}; TIT.open(); }",['민수','지우','하늘','보라'][i])
    P[0].tap('[data-a="fri"]'); P[1].tap('[data-a="fri"]'); time.sleep(1.5); shot(1); P[0].tap('[data-a="mk"]'); time.sleep(1.2)
    if mode=='duel': P[0].tap('[data-a="mode:duel"]'); time.sleep(.6)
    shot(0); shot(1); t0=time.time()
    for i in range(1,N):
        if i>1: P[i].tap('[data-a="fri"]'); time.sleep(1.5)
        P[i].tap('.rm'); P[i].wait_for_function("NETUI.sc==='room'",timeout=15000)
    time.sleep(1.5); print('방',P[0].evaluate("JSON.stringify([NET.room.seat,NET.room.P])"),'바로 잇기',[P[0].evaluate("[...NET.peers.values()].map(q=>q.dcOk?1:0).join()"),P[1].evaluate("NET.dcOk")]); shot(0); shot(1)
    h=P[1].evaluate("(()=>{const b=[...document.querySelectorAll('[data-a^=\"hero:\"]')].filter(b=>!b.disabled&&b.style.opacity!=1)[0];return b&&b.dataset.a})()"); P[1].tap(f'[data-a="{h}"]'); time.sleep(.5); print('영웅',h,P[0].evaluate("Object.values(NET.room.P).map(p=>p.n+':'+p.h).join()"))
    P[0].tap('[data-a="go"]')
    for pg in P: pg.wait_for_function("G.st==='battle'",timeout=200000); pg.evaluate("vw.setQuality(.35,false)")
    P[0].wait_for_function("!NETUI.hold",timeout=60000); P[1].wait_for_function("G.B.on",timeout=60000); time.sleep(3); shot(0); shot(1)
    st="JSON.stringify({t:+G.B.t.toFixed(1),me:G.B.army(0).filter(u=>mineU(G.B,u)).length,all:G.B.army(0).length,gold:G.B.sides[0].gold|0,n:G.B.units.length,lag:G.B.lag&&+G.B.lag.toFixed(2),gap:G.B.gap&&+G.B.gap.toFixed(2),ms:NET.ms,q:NETUI.qd})"
    for pg in P: print(pg.evaluate(st),pg.evaluate("JSON.stringify([vw.c,vw.shake,U.flash.value,vw.sun.intensity,vw.mood.si,innerWidth,innerHeight])"))
    # 친구 쪽에서 진짜로 누르기: 전군 → 땅
    P[1].tap('[data-g="all"]'); time.sleep(.6); print('고른 병사',P[1].evaluate("G.sel.map(u=>u.d.name+(u.own===NET.me?'':'!')).join()")); P[1].touchscreen.tap(W*.62,H*.3); time.sleep(3); shot(1); shot(0); print('방장이 본 친구 영웅',P[0].evaluate("(()=>{const h=G.B.sides.flatMap(S=>S.heroes).find(h=>h.own!==undefined&&h.own!==NET.me);return JSON.stringify([h.hero,+h.x.toFixed(1),+h.z.toFixed(1),h.ord&&h.ord.k])})()"),P[1].evaluate("(()=>{const h=G.B.sides[0].heroes.find(h=>h.own===NET.me);return JSON.stringify([h.hero,+h.x.toFixed(1),+h.z.toFixed(1),h.ord&&h.ord.k])})()"))
    P[1].evaluate("document.querySelector('#qs').click()"); shot(1); P[1].evaluate("(document.querySelector('#tbx2')||(document.querySelector('#qs').click(),document.querySelector('#tbx2'))).querySelector('[data-i=\"1\"]').click()"); time.sleep(.7); shot(0)
    # 친구가 짓고 뽑는다
    print('짓기',P[1].evaluate("(()=>{const B=G.B,T=B.mine(0)[0];for(let g=0;g<200;g++){const a=Math.random()*7,r=8+Math.random()*10,[i,j]=B.snap('barracks',T.x+Math.cos(a)*r,T.z+Math.sin(a)*r);if(!B.spot(0,'barracks',i,j))return B.do('build','barracks',i,j,null)||'됨'}})()"),'일꾼',P[1].evaluate("G.B.do('train',G.B.mine(0)[0].u,G.B.sides[0].F.wk)||'됨'"))
    t1=time.time()
    while time.time()-t1<sec: time.sleep(3)
    for pg in P: print(pg.evaluate(st))
    shot(0); shot(1); print('건물',[pg.evaluate("G.B.blds(0).map(b=>b.bld+Math.round(b.prog*100)).join()") for pg in P])
    if os.environ.get('LEAVE')=='guest':
        P[1].evaluate("NETUI.exit()"); time.sleep(1.5); shot(0); print('남은 쪽',P[0].evaluate("JSON.stringify([G.B.sides.map(S=>S.pl),G.B.sides[0].gold|0,G.B.army(0).filter(u=>mineU(G.B,u)).length])")); shot(1)
    elif os.environ.get('LEAVE')=='host': P[0].evaluate("NETUI.exit()"); time.sleep(1.5); shot(1)
    elif os.environ.get('LEAVE')=='reload':
        P[1].reload(); time.sleep(7); P[1].evaluate("()=>{ SET.snd=0; AU.on=0; SET.q='low'; TIT.open(); }"); P[1].tap('[data-a="fri"]'); time.sleep(2.5); shot(1); P[1].tap('.rm'); P[1].wait_for_function("G.st==='battle'&&G.B.on",timeout=120000); time.sleep(2); shot(1); print('다시 들어옴',P[1].evaluate(st),P[0].evaluate(st))
    else:
        P[0].evaluate("G.B.end(0,'temples')"); time.sleep(9); shot(0); shot(1); print('끝',[pg.evaluate("G.st") for pg in P]); P[0].tap('[data-a="ok"]'); P[1].tap('[data-a="ok"]'); time.sleep(1); shot(0); shot(1); print('방으로',[pg.evaluate("NETUI.sc+NET.room.s") for pg in P])
    for i,pg in enumerate(P): print(i,[e for e in pg.errs if 'deprecated' not in e and 'GPU stall' not in e and 'GL Driver' not in e][:6])
    br.close()
L=[Image.open(f).convert('RGB') for f in S]; n=7 if W<H else 3; k=285/W if W<H else 660/W; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+4),((len(L)+n-1)//n)*(h+4)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+4),i//n*(h+4)))
o.save('/tmp/x.jpg',quality=88); print(o.size)
