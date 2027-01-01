# 이야기 장면의 목소리와 새 등장 장면을 화면에서 확인한다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,360,740,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); bad=[]; pg.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    def shot(n): pg.screenshot(path=f'/tmp/tv_{n}.png',timeout=120000); S.append(f'/tmp/tv_{n}.png')
    E("""()=>{ window.SL=[]; const o=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(t,a,d){ if(d!==undefined) SL.push([+a.toFixed(2),+d.toFixed(2),+this.buffer.duration.toFixed(1)]); return o.apply(this,arguments); }; World.start('hades','easy'); World.W.st.hades=4; World.save(); AU.start(); startCh(4); }""")
    time.sleep(3); shot('a')
    for i in range(2): pg.mouse.click(180,400); time.sleep(2.2)
    print('대사',E("()=>[SL,VO.cur&&VO.cur.k,TALK.i]"),E("()=>AUDIO.vs.t_dead5a"))
    E("()=>{ SL.length=0; const l=document.querySelector('#talk'); l&&document.querySelector('.skip').click(); }"); time.sleep(.5); print('멈춤',E("()=>VO.cur"))
    E("()=>TALK.play(STORY.athena.ch[1].pre,()=>{},'tale','t_troy2a')"); time.sleep(3); print('둘째',E("()=>[SL,VO.cur&&VO.cur.k]")); E("()=>{SET.vo=0}"); pg.mouse.click(180,400); time.sleep(1); print('끔',E("()=>[SL.length,VO.cur&&VO.cur.k]")); E("()=>{SET.vo=1; TALK.stop()}")
    E("()=>ENDING.play('hades')"); time.sleep(1); E("()=>{document.querySelector('#epi [data-a=n]').click()}"); time.sleep(3); print('마무리',E("()=>[SL,VO.cur&&VO.cur.k]")); shot('e'); E("()=>TALK.stop()")
    # 등장 장면
    E("()=>{ scr.innerHTML=''; CUT.load(['crab','fury']); }"); time.sleep(3)
    for k in ('crab','fury'):
        E("k=>CUT.play(k)",k)
        for j in range(3): time.sleep(.7); shot(k+str(j))
        time.sleep(2.5)
    print('오류',er[:4],bad[:4])
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; o=Image.new('RGB',(len(L)*244,497))
for i,a in enumerate(L): o.paste(a.resize((240,493)),(i*244,0))
o.save('/tmp/tv.png')
