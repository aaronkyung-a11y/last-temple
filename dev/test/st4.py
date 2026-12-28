# 화면이 가리키는 곳만 진짜 터치로 눌러 임무를 끝까지: st4.py W H 장번호
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
F=os.environ.get('F','athena')
W,H,ch=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(): f=f'/tmp/s4_{F}{ch}_{len(S)}.png'; pg.screenshot(path=f,timeout=120000); S.append(f)
    E("i=>{ SET.snd=0; AU.on=0; SET.q='low'; SET.spd=2; World.start('%s','easy'); World.W.st['%s']=i; World.save(); G.lastPick='a'; startCh(i,1); }"%(F,F),ch-1); pg.wait_for_function("G.st==='battle'",timeout=180000); E("vw.setQuality(.35,false)"); t0=time.time(); taps=0; cuts=set(); last=0
    while time.time()-t0<int(os.environ.get('LIM','500')):
        st=E('''()=>{ if(G.st!=='battle')return {end:G.st}; if(document.querySelector('#talk'))return {talk:1}; if(CUT.on)return {cut:document.querySelector('.nm2 b')?.textContent}; G.sel.forEach(u=>{if(u.hero)u.autoC=2}); G.tapT=0; TUT.tick(); const h=TUT.h; if(!h)return {t:G.B.t}; const w=h.sel||h.p?TUT.where(h):TUT.where({p:h.arrow}); return {t:G.B.t,w,cov:w&&!h.sel&&TUT.cov(w),sel:h.sel,p:h.p||null,arrow:h.arrow||null,lead:!!G.B.st.d.lead}; }''')
        if st.get('end'): break
        if st.get('talk'): shot(); pg.tap('.skip'); time.sleep(.5); continue
        if st.get('cut'):
            if st['cut'] not in cuts: cuts.add(st['cut']); time.sleep(.5); shot()
            time.sleep(.3); continue
        w=st.get('w')
        if w and not st.get('arrow'):
            if st.get('sel') or not st.get('cov'): pg.touchscreen.tap(w['x'],w['y']); taps+=1
            elif st.get('lead'): pg.touchscreen.tap(min(W-40,max(40,w['x'])),min(H-300,max(250 if w['x']>70 else 250,w['y']))); taps+=1
            else: # 화살표 쪽으로 화면을 끈다
                E("p=>{ const dx=p[0]-vw.c.x,dz=p[1]-vw.c.z+G.pad()/vw.h*vw.c.d*.42,l=Math.hypot(dx,dz)||1,k=Math.min(1,14/l); vw.c.x+=dx*k; vw.c.z+=dz*k; }",st['p'])
        if st['t']-last>25: last=st['t']; shot()
        time.sleep(.5)
    time.sleep(1); shot(); print(ch,'걸린 시간',round(time.time()-t0),E("[G.st,G.B.t.toFixed(0),G.B.over&&G.B.over.win,G.B.st.why||'',G.B.st.now().map(g=>g.t).join()]"),'터치',taps,'컷인',cuts,[e for e in pg.errs if 'deprecated' not in e][:4]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S][:16]; n=8; k=240/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+4),((len(L)+n-1)//n)*(h+4)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+4),i//n*(h+4)))
o.save(f'/tmp/s4_{F}{ch}.png'); print(o.size)
