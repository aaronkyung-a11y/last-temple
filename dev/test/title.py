# 타이틀: 누르기 전·메뉴·설치·공유 창 (여러 크기)
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
S=[]
with sync_playwright() as p:
    for W,H in ((390,844),(360,640),(844,390),(820,1180),(1180,820)):
        b,c,pg=open_page(p,W,H,1.5 if W<500 else 1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(7.2)
        def s(): f=f'/tmp/ti_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
        s(); pg.touchscreen.tap(W/2 if H>W else W*.25,H*.55); time.sleep(.9); s()
        if W==390: 
            pg.tap('[data-a="ins"]'); time.sleep(.4); s(); pg.tap('#mod [data-a="x"]'); time.sleep(.2); pg.tap('[data-a="shr"]'); time.sleep(.5); s(); pg.tap('#mod [data-a="x"]')
            print(pg.evaluate("[AU.ctx&&AU.ctx.state,Object.keys(AU.buf).join(),TIT.first,!!document.querySelector('#title video')]")); pg.tap('[data-a="help"]'); time.sleep(.4); pg.tap('[data-a="back"]'); time.sleep(.4); print('돌아오면 메뉴',pg.evaluate("document.querySelector('#title').className"))
        print(W,H,[e for e in pg.errs if 'deprecated' not in e][:4]); b.close()
L=[Image.open(f).convert('RGB') for f in S]; hh=620; L=[i.resize((int(i.width*hh/i.height),hh)) if i.height>i.width else i.resize((700,int(i.height*700/i.width))) for i in L]; rows=[[],[]]; 
for k,i in enumerate(L): rows[0 if k<6 else 1].append(i)
o=Image.new('RGB',(max(sum(i.width+6 for i in r) for r in rows),1250)); 
for j,r in enumerate(rows):
    x=0
    for i in r: o.paste(i,(x,j*626)); x+=i.width+6
o.save('/tmp/ti.png'); print(o.size)
