# 단추에 들어가는 모든 이름이 잘리지 않는지 본다
from shot import *
with sync_playwright() as p:
    for W,H in ((360,740),(390,844),(844,390)):
        b,c,pg=open_page(p,W,H,2,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(4); E=pg.evaluate
        E("()=>{SET.snd=0;AU.on=0;SET.cut=0;SET.tut=99;World.start('poseidon','easy');G.battle({map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:'poseidon',heroes:FACTIONS.poseidon.heroes},{f:'hades',heroes:FACTIONS.hades.heroes}]})}"); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(1)
        r=E("""()=>{ G.paused=1; G.st='x'; const el=document.querySelector('#cmd'), N=new Map(), add=(n,cost)=>{ if(n) N.set(n+(cost?'|c':''),cost); }; for(const k in HEROES) for(const s of HEROES[k].sk||HEROES[k].skills||[]) { const K=typeof s==='string'?SKILLS[s]:s; K&&add(K.sn||K.name); } for(const k in SKILLS) add(SKILLS[k].sn||SKILLS[k].name); for(const k in UNITS) if(!UNITS[k].boss) add(UNITS[k].sn||UNITS[k].name,1); for(const f of FKEYS) for(const k in BLD) add(bname(f,k),1); for(const k in FORMS) add(FORMS[k].name);
          const bad=[], two=[], small=[]; const L=[...N]; for(let i=0;i<L.length;i+=8){ el.innerHTML=L.slice(i,i+8).map(([n,c])=>`<button class="cb"><b>${n.replace('|c','')}</b>${c?'<em><span>120</span></em>':''}</button>`).join(''); HUD.fit(el); for(const q of el.querySelectorAll('.cb b')){ const w=q.parentNode.clientWidth, cut=q.scrollWidth>w; const fs=parseFloat(q.style.fontSize||11.5); if(cut) bad.push(q.textContent); if(fs<11.5) small.push(q.textContent+' '+fs); } } window.L_=L; return {n:L.length,bad,two,small}; }"""); print(W,H,r)
        E("()=>{ const T=['미궁 돌파','아리아드네의 실','황소 사냥','자동: 기본'], el=document.querySelector('#cmd'); G.st='battle'; HUD.key={}; const h=G.B.sides[0].heroes[0]||G.B.hero&&0; }")
        b.close()
