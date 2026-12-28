# 언덕과 숲이 놓인 자리를 한눈에: ground.py 임무,... 
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,420,640,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate; E("()=>{ SET.snd=0; SET.cut=0; AU.on=0; SET.q='low'; SET.lore={hill:1,wood:1,flank:1,rout:1}; SET.tut=99; }")
    for id in sys.argv[1].split(','):
        E('''id=>{ if(CH[id]){ for(const f in STORY){ const i=STORY[f].ch.findIndex(c=>c.id===id); if(i>=0){ World.start(f,'normal'); World.W.st[f]=i; World.save(); startCh(i,1); } } } else { if(Trial.M)Trial.M.run=null; Trial.load(); Trial.begin('theseus',{seed:'s'}); const R=Trial.R; R.q=[]; const q=id.split(':'); R.room=+(q[2]||2); R.door={t:'bl',g:'zeus',kind:q[1],map:+q[0],pool:0}; TR.fight(); } }''',id)
        try: pg.wait_for_function("G.st==='battle'",timeout=60000)
        except Exception as e: print(id,'못 엶',[x for x in pg.errs if 'deprec' not in x][-3:]); continue
        E("()=>{ G.B.sides[0].exp.fill(1); G.B.sides[0].vis.fill(1); G.B.seeFor=()=>{}; Object.assign(vw.c,{d:100}); G.cam(0,8); vw.c.d=118; hud.style.visibility='hidden'; }"); time.sleep(2.2); f=f'/tmp/gr_{len(S)}.png'; pg.screenshot(path=f,timeout=90000); S.append((id,f)); print(id,E("[G.B.map.kind,G.B.map.hi.length,G.B.map.fo.length].join()")); E("()=>{ G.st='menu'; hud.hidden=true; hud.style.visibility=''; clearTimeout(TALE.T); }")
    print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
n=6; w,h=330,503; o=Image.new('RGB',(n*(w+4),((len(S)+n-1)//n)*(h+4)))
for i,(k,f) in enumerate(S): o.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),(i%n*(w+4),i//n*(h+4)))
o.save('/tmp/x.jpg',quality=86); print(o.size)
