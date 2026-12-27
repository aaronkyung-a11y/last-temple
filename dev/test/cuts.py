# 열두 영웅 컷인을 한 번씩 튼다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.4); E=pg.evaluate
    def s(n): f=f'/tmp/cc_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
    E("World.start('poseidon','easy'); World.W.tut=1; showHeroes()"); time.sleep(.6); E("()=>{const q=[...document.querySelectorAll('.card.hero')][1]; q.scrollIntoView()}"); time.sleep(.5); s('h')
    pg.evaluate("CUT.load(Object.keys(HEROES))"); print(E("Object.entries(CUT.V).map(([k,o])=>k+':'+(o.v?o.v.readyState:'없음')).join(' ')"))
    for h in E("Object.keys(HEROES)"):
        E("h=>CUT.play(h)",h); time.sleep(1.25); s(h); r=E("(()=>{const v=document.querySelector('#cut video');return v?[+v.currentTime.toFixed(2),v.paused,document.querySelector('#cut .im').className]:null})()"); print(h,r); pg.tap('#cut'); time.sleep(.5); assert E("CUT.on")==0
    # 영상을 못 받을 때
    E("()=>{ CUT.V={}; CUT.play('orion',1); }"); time.sleep(.5); s('fallback'); time.sleep(1.6); print('남은 컷인',E("[CUT.on,document.querySelector('#cut').hidden]")); print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
L=[Image.open(f).convert('RGB').resize((250,541)) for f in S]; o=Image.new('RGB',(7*256,2*547)); [o.paste(a,(i%7*256,i//7*547)) for i,a in enumerate(L)]; o.save('/tmp/cc.png')
