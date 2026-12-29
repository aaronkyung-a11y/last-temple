# 손가락이 가리키는 곳만 눌러 준비 단계(짓기, 뽑기)를 끝낼 수 있는지: hint.py 신 장번호 [초]
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
F,ch,LIM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]) if len(sys.argv)>3 else 90; W,H=396,858; S=[]; log=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    E("([f,i])=>{SET.snd=0;AU.on=0;SET.q='low';SET.spd=2;SET.cut=0;SET.tut=0;World.start(f,'easy');World.W.st[f]=i;startCh(i,1)}",[F,ch-1]); pg.wait_for_function("G.st==='battle'",timeout=150000); E("()=>{vw.setQuality(.3,false)}"); t0=time.time(); last=''
    while time.time()-t0<LIM:
        st=E("()=>{if(G.st!=='battle')return{end:G.st};if(document.querySelector('#talk'))return{talk:1};G.tapT=0;TUT.quiet=0;TUT.tick();const h=TUT.h,w=h&&(h.sel||h.u||h.p)?TUT.where(h):null;return{g:(G.B.st.now()[0]||{}).t,say:h&&h.say,x:w&&w.x,y:w&&w.y,b:w&&w.b,t:G.B.t|0}}")
        if st.get('end'): break
        if st.get('talk'): E("document.querySelector('.skip').click()"); time.sleep(.4); continue
        k=str(st.get('g'))+' / '+str(st.get('say'))
        if k!=last: log.append(f"{st['t']}초 {k}"); last=k; f=f'/tmp/hn_{F}{ch}_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
        if len(sys.argv)<5 and '지어라' not in k and '뽑아라' not in k and '세워라' not in k and st['t']>5: break
        if st.get('x') is not None:
            if 0<st['x']<W and 40<st['y']<H: pg.touchscreen.tap(st['x'],st['y'])
            else: E("([a])=>{const h=TUT.h,u=h.u||{x:h.p[0],z:h.p[1]};G.cam(u.x,u.z)}",[0])
        time.sleep(.45)
    print(F,ch,'끝',st.get('t'),st.get('g'),[e[:200] for e in pg.errs if 'deprecated' not in e][:3]); print('\n'.join(log[:60])); b.close()
I=[Image.open(s).convert('RGB') for s in S[:10]]; o=Image.new('RGB',(len(I)*W,H)); [o.paste(i,(n*W,0)) for n,i in enumerate(I)]; o.save(f'/tmp/hint_{F}{ch}.jpg',quality=82)
