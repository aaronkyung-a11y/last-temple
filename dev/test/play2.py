# 진짜 터치로 한 판: 일꾼 → 집 → 병영 → 병사 → 제단 → 영웅 → 신전
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2]); tag=sys.argv[3]; shots=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.8)
    E=pg.evaluate; cdp=c.new_cdp_session(pg)
    def shot(n): pg.screenshot(path=f'/tmp/{tag}_{n}.png'); shots.append(f'/tmp/{tag}_{n}.png')
    def tap(x,y): pg.touchscreen.tap(x,y); time.sleep(.5)
    def ff(s): E("s=>{ for(let t=0;t<s&&!G.B.over;t+=.05){ G.B.step(.05); if(G.B.ev.length>200) G.B.ev.length=100; } G.events(); vw.fogUp(1); HUD.up(1); G.goal(); G.goal(); }",s); time.sleep(.3)
    def wp(js): return E("()=>{ const u=%s; if(!u) return null; G.look(u); vw.look(0); const h=u.still?1:vw.tall(u)*.45; const v=vw.project(u.x,vw.hAt(u.x,u.z)+h+(u.still?1:0),u.z+(u.still?u.n*.6:0)); return [v[0],v[1]]; }"%js)
    def card(i): 
        r=E("id=>{ HUD.up(1); const k=HUD.cards.findIndex(c=>c.id===id); if(k<0) return null; const q=document.querySelectorAll('#cmd .cb')[k].getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2]; }",i)
        if not r: print('단추 없음',i,E("HUD.cards.map(c=>c.id)")); return
        tap(*r)
    def say(m): print(m, E("(()=>{const S=G.B.sides[0];return [G.B.t|0,'금',S.gold|0,'신앙',S.faith|0,'인구',S.popN+'/'+S.popC,'일꾼',S.wk,'목표',G.oi,(document.querySelector('#obj')||{}).textContent, '고름',G.sel.map(u=>u.type).join()].join(' ')})()"))
    pg.tap('[data-a="skir"]'); time.sleep(.4); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(1.5)
    say('시작'); q=wp('G.B.temples[0].u'); tap(*q); say('신전 누름'); card('worker'); card('worker'); shot('p1'); ff(24); say('일꾼')
    card('p+'); say('기도'); 
    q=wp("G.B.workers(0).find(u=>u.ord&&u.ord.k==='gather')"); tap(*q); say('일꾼 누름'); card('bd'); shot('p2'); ff(12); card('house'); time.sleep(.4); shot('p3'); card('ok'); say('집'); ff(24); say('집 완성?')
    q=wp("G.B.workers(0).find(u=>u.ord&&u.ord.k==='gather')"); tap(*q); ff(14); card('bd'); card('barracks'); card('ok'); say('병영'); ff(36); say('병영 완성?')
    q=wp("G.B.blds(0,'barracks')[0]"); tap(*q); say('병영 누름'); 
    for k in range(4): card('hoplite'); ff(9)
    shot('p4'); ff(20); q=wp("G.B.workers(0).find(u=>u.ord&&u.ord.k==='gather')"); tap(*q); card('bd'); card('altar'); card('ok'); ff(34); say('제단'); q=wp("G.B.blds(0,'altar')[0]"); tap(*q); card('perseus'); shot('p5'); ff(18); say('영웅')
    pg.tap('#gps [data-g="all"]'); time.sleep(.4); say('전군'); q=wp('G.B.temples[2].u'); tap(*q); shot('p6'); ff(22); E("()=>{const a=G.B.army(0)[0]; if(a) G.look(a)}"); time.sleep(.8); shot('p7'); ff(25); say('신전?'); E("G.look(G.B.temples[2])"); time.sleep(.8); shot('p8'); print('신전 주인',E("G.B.temples.map(t=>t.owner)"))
    print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in shots]; n=4 if H>W else 2; w,h=L[0].size; o=Image.new('RGB',(n*(w+8),((len(L)+n-1)//n)*(h+8)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+8),i//n*(h+8)))
o.thumbnail((2000,2200)); o.save(f'/tmp/{tag}.png'); print(o.size)
