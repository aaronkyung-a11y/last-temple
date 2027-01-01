# 싸움 중 대사에 목소리가 실제로 붙는지: 장을 열고 대사를 띄워 어느 파일의 어디를 트는지 적는다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
import json
L=json.load(open('/tmp/say.json')); CH={}
for l in L: CH.setdefault(l['c'],[]).append(l)
with sync_playwright() as p:
    b,c,pg=open_page(p,360,740,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    for g,i,ch in [('athena',2,'troy3'),('hades',3,'dead4'),('jupiter',4,'lab5')]:
        E("([g,i])=>{ SET.snd=1; AU.on=1; SET.vo=1; SET.q='low'; SET.spd=1; AU.init&&AU.init(); World.start(g,'easy'); World.W.st[g]=i; World.save(); G.lastPick='a'; startCh(i,1); window.PL=[]; if(!window.op){ window.op=VO.play; VO.play=function(k,v,o){ PL.push([k,o&&o.cut]); return op.apply(this,arguments); }; } }",[g,i]); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(8)
        r=E("L=>L.map(l=>VO.battle(l.t))",CH[ch]); print(ch,E("()=>G.B.st.o.id"),len(CH[ch]),'붙음',sum(1 for x in r if x),E("()=>PL.slice(0,2)"),E("k=>!!(VO.b&&VO.b[k]||VO.buf&&VO.buf[k])",f't_{ch}s')); pg.screenshot(path=f'/tmp/sv_{ch}.png',timeout=120000); E("()=>{ G.toMap?G.toMap():G.home&&G.home(); }"); time.sleep(2)
    print(er[:4])
