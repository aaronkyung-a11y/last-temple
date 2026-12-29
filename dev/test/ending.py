# 이야기의 마무리를 처음부터 끝까지 터치로 넘기며 찍는다: ending.py W H 이야기...
from shot import *
from PIL import Image
W,H=int(sys.argv[1]),int(sys.argv[2]); FS=sys.argv[3:] or ['athena','poseidon','hades','jupiter','olymp']
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5 if W<700 else 1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(4); E=pg.evaluate; rows=[]
    E("()=>{SET.snd=0;AU.on=0;SET.cut=0;SET.tut=99;World.start('athena','easy')}")
    for f in FS:
        S=[]; shot=lambda: (pg.screenshot(path='/tmp/en.png'), S.append(Image.open('/tmp/en.png').convert('RGB')))
        E("f=>{World.W.f=f;World.W.st[f]=STORY[f].ch.length;afterCh({f,i:STORY[f].ch.length-1},1)}",f); n=0
        while E("!!document.querySelector('#talk')") and n<30: pg.wait_for_timeout(260); pg.touchscreen.tap(W*.5,H*.5); n+=1; pg.wait_for_timeout(60)
        assert E("!!document.querySelector('#epi')"),f; pg.wait_for_timeout(1300); a=E("document.querySelectorAll('.er.on').length")
        for _ in range(5): pg.touchscreen.tap(W*.5,30); pg.wait_for_timeout(120)
        pg.wait_for_timeout(1000); shot(); q=E("(()=>{const e=document.querySelector('.ec');return [e.scrollHeight-e.clientHeight,document.querySelector('.ec .btn').getBoundingClientRect().bottom]})()")
        pg.tap('[data-a="n"]'); pg.wait_for_timeout(500); shot(); m=0
        while E("!!document.querySelector('#talk')") and m<9: pg.wait_for_timeout(260); pg.touchscreen.tap(W*.5,H*.5); m+=1; pg.wait_for_timeout(60)
        pg.wait_for_timeout(5400); shot(); r=E("(()=>{const h=document.querySelector('#fin h2'),b=document.querySelector('#fin .bx_').getBoundingClientRect();return [document.querySelector('#fin .et').textContent,[...h.children].every(i=>i.scrollWidth<=h.clientWidth),Math.round(b.top),Math.round(b.bottom)]})()")
        print(f,'대화',n,'처음에 나온 사람',a,'넘침',q,'신의 말',m,r); rows.append(S)
    E("()=>{World.W.f='poseidon';World.W.st.poseidon=7;showStory(6)}"); pg.wait_for_timeout(600); pg.screenshot(path='/tmp/en_map.png'); pg.tap('[data-a="end"]'); pg.wait_for_timeout(300); print('지도에서 다시 보기',E("!!document.querySelector('#epi')")); pg.tap('[data-a="skip"]'); pg.wait_for_timeout(200); print('건너뛰기',E("!!document.querySelector('#fin.endp')"))
    for i,S in enumerate(rows):
        o=Image.new('RGB',(sum(x.width+6 for x in S),S[0].height)); x=0
        for s in S: o.paste(s,(x,0)); x+=s.width+6
        o.save(f'/tmp/en_{FS[i]}_{W}.jpg',quality=85)
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
