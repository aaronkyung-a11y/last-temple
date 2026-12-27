# 튜토리얼을 화면에 나온 손가락 표시만 따라 진짜 터치로 끝까지: tut.py W H tag 신
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H,tag=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; god=sys.argv[4] if len(sys.argv)>4 else 'athena'; SH=[]; LOW=len(sys.argv)>5
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5 if not LOW else 1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.4); E=pg.evaluate
    if LOW: E("SET.q='low'")
    cdp=c.new_cdp_session(pg)
    def touch(t,x,y): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':1}]})
    def s(n): f=f'/tmp/{tag}_{len(SH)}.png'; pg.screenshot(path=f,timeout=60000); SH.append(f)
    SK=len(sys.argv)>6
    if SK: E("SET.tut=0; G.sk={a:'%s',b:'jupiter',m:'plain',d:'easy',h:0}; showSkirmish()"%god); time.sleep(.3); pg.tap('[data-a="go"]')
    else: s('title'); pg.touchscreen.tap(W*.25,H*.52); time.sleep(.6); s('menu'); pg.tap('[data-a="new"]'); 
    if not SK:
        time.sleep(.5); pg.evaluate(f"document.querySelector('[data-a=\"pick:{god}\"]').scrollIntoView()"); time.sleep(.4); pg.tap(f'[data-a="pick:{god}"]'); time.sleep(1); s('map'); pg.tap('[data-a="go"]'); time.sleep(.8); s('talk'); pg.tap('.skip')
    pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(1.2); s('intro')
    print('첫 화면', E("[G.cfg.name,TUT.on,TUT.i,World.W&&World.W.tut]"))
    if not SK: pg.tap('[data-t="next"]')
    last=0; t0=time.time(); ts=time.time(); log=[]; shot=set(); n=0; cut=0
    while time.time()-t0<560:
        st=E("(()=>{ if(G.st!=='battle') return {end:G.st}; const h=TUT.h; if(CUT.on) return {cut:1,mv:!!document.querySelector('#cut .mv')}; TUT.tick(); const q=TUT.h, w=q&&(q.sel||q.u||q.p)?TUT.where(q):null; return {i:TUT.i,h:q?Object.keys(q).filter(k=>k!=='say').join():'',w,pan:!!TUT.pan,t:G.B.t,sel:q&&q.sel,say:(document.querySelector('#ty')||{}).textContent,over:!!G.B.over,box:q&&q.box?[...document.querySelectorAll('#tbx')].map(e=>1).length:0} })()")
        if st.get('end'): break
        if st.get('cut'):
            if not cut: cut=1; time.sleep(.5); s('cut'); print('컷인 영상', st, E("(()=>{const v=document.querySelector('#cut video');return v&&[v.currentTime,v.videoWidth,v.paused]})()")); time.sleep(.8); s('cut2')
            time.sleep(.3); continue
        i=st['i']
        if SK and i>=8: break
        if i!=last: log.append((last,round(time.time()-ts,1))); last=i; ts=time.time(); n=0
        if st['pan'] or st['over']: time.sleep(.25); continue
        if (i,st['h'],st.get('sel')) not in shot and (st['h'] or i in(6,)): 
            time.sleep(.35); s(f'{i}'); shot.add((i,st['h'],st.get('sel'))); print(i,st['h'],st.get('sel'),st['say']); continue
        if st['h']=='swipe':
            touch('touchStart',W*.7,H*.35)
            for k in range(8): touch('touchMove',W*.7-k*18,H*.35+k*8); time.sleep(.03)
            touch('touchEnd',0,0); time.sleep(.3); continue
        if st['h']=='box':
            r=E("(()=>{const L=TUT.h.box.filter(u=>!u.dead).map(u=>vw.project(u.x,vw.uy(u)+1,u.z)); return [Math.min(...L.map(p=>p[0]))-40,Math.min(...L.map(p=>p[1]))-44,Math.max(...L.map(p=>p[0]))+40,Math.max(...L.map(p=>p[1]))+40]})()")
            r=[max(8,r[0]),max(66,r[1]),min(W-8,r[2]),r[3]]; touch('touchStart',r[0],r[1]); time.sleep(.6)
            for k in range(1,9): touch('touchMove',r[0]+(r[2]-r[0])*k/8,r[1]+(r[3]-r[1])*k/8); time.sleep(.03)
            touch('touchEnd',0,0); time.sleep(.4); continue
        w=st['w']
        if SK and w and not w.get('b') and not (12<w['x']<W-12 and 70<w['y']<H-240): E("()=>{const q=TUT.where(TUT.h); G.look({x:q.wx,z:q.wz})}"); time.sleep(.3); continue
        if w and 0<w['x']<W and 0<w['y']<H: pg.touchscreen.tap(w['x'],w['y']); n+=1; time.sleep(.45)
        else: E("()=>{ if(!CUT.on&&G.st==='battle'&&!(TUT.h&&(TUT.h.sel||TUT.h.u))) for(let k=0;k<24&&!G.B.over;k++) G.B.step(.05); }") if st['h']=='' and (i>5 or SK) else 0; time.sleep(.3)
        if time.time()-ts>90: print('막힘',i,st); s('stuck'); break
    print('단계별 초',log,'전체',round(time.time()-t0),'게임시간',E("G.B&&G.B.t")); time.sleep(1.2); s('end'); print(E("[G.st,World.W&&World.W.tut,World.W&&World.W.gold]"))
    if E("!!document.querySelector('#mod [data-a=ok]')"): pg.tap('#mod [data-a="ok"]'); time.sleep(.8); s('map')
    print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in SH]; n=8 if H>W else 4; w,h=L[0].size; k=250/w if H>W else 480/w; w2,h2=int(w*k),int(h*k)
for q in range(0,len(L),n*2):
    G=L[q:q+n*2]; o=Image.new('RGB',(n*(w2+6),((len(G)+n-1)//n)*(h2+6)))
    for i,a in enumerate(G): o.paste(a.resize((w2,h2)),(i%n*(w2+6),i//n*(h2+6)))
    o.save(f'/tmp/{tag}_sheet{q//(n*2)}.png')
print(len(L))
