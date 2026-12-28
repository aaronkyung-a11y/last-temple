/* ───────── 영웅 갈림길: 화면 ───────── */
const forkOpt = (id, v, a, on) => { const q = FORK[id][v === 'b' ? 1 : 0]; return `<button class="opt fo${on ? ' on' : ''}" ${a}><b>${q[0]}</b><span>${q[1]}</span></button>`; };
const FORKUI = {
  /* 이야기의 영웅 가운데 아직 고르지 않은 갈림길 */
  open(L = World.W ? World.crew() : []) { const o = []; for (const k of L) { const h = World.hero(k); for (const i of forkOpen(k, h.lv, h.fk = h.fk || [])) o.push([k, i]); } return o; },
  /* 싸움이 끝난 뒤 하나씩 묻는다 */
  ask(L, end) { if (!L.length) return end(); const [k, i] = L[0], id = HEROES[k].s[i], h = World.hero(k); AU.play('level', .6); modal(`<div class="fkh"><span class="fkp" style="${pic(HEROES[k].look || k)}"></span><div><h2>${HEROES[k].name}의 갈림길</h2><p>Lv ${FORK_LV[i]} · ${josa(SKILLS[id].name, '을', '를')} 어떻게 다듬을까</p></div>${spr('s', id, 50)}</div>${['a', 'b'].map(v => forkOpt(id, v, `data-a="f:${v}"`)).join('')}<p class="c" style="font-size:13px;color:var(--dim)">영웅 화면에서 언제든 바꿀 수 있습니다</p>`, { f: v => { h.fk[i] = v; World.save(); closeMod(); this.ask(L.slice(1), end); } }); },
  /* 영웅 화면의 줄 */
  rows(k) { const h = World.hero(k), fk = h.fk = h.fk || []; return HEROES[k].s.map((s, i) => `${skHtml(s, Math.max(0, h.rk[i] - 1))}${h.lv >= FORK_LV[i] ? `<div class="fkr">${['a', 'b'].map(v => forkOpt(s, v, `data-a="fk:${k}:${i}:${v}"`, fk[i] === v)).join('')}</div>` : `<div class="fkl">${ic('padlock')}갈림길은 Lv ${FORK_LV[i]}에 열립니다</div>`}`).join(''); },
  /* 유물 짝 */
  pairs(L) { return pairsOf(L).map(p => `<div class="prr">${ic('star-swirl')}<span><b>${p.n}</b> ${p.d}</span></div>`).join(''); },
  hint(k, L = []) { return pairWith(k).map(p => { const o = p.a === k ? p.b : p.a, on = L.includes(o); return `<br><i class="mn1" style="${on ? 'color:var(--gr)' : ''}">${on ? '짝이 맞음' : '짝'}: ${josa(RELICS[o].name, '과', '와')} 함께 지니면 ${p.d}</i>`; }).join(''); },
  /* 시련의 카드: 맞는 짝은 효과까지, 나머지는 짝의 이름만 */
  brief(k, L = []) { const q = pairWith(k).map(p => [p, p.a === k ? p.b : p.a]), on = q.filter(([, o]) => L.includes(o)); return (on.length ? on : q).map(([p, o]) => on.length ? `<br><i class="mn1" style="color:var(--gr)">짝이 맞음: ${p.d}</i>` : '').join('') + (on.length || !q.length ? '' : `<br><i class="mn1">짝: ${q.map(([, o]) => RELICS[o].name).join(', ')}</i>`); },
  /* 한 판 싸움에서는 싸우면서 고른다 */
  late: 0,
  hud() { const el = $('#fk'); if (!el) return; const c = G.cfg, S = G.B.sides[0]; if (!c || c.ctx || c.trial || c.tut || G.B.over || performance.now() < this.late) { el.hidden = true; el.dataset.k = ''; return; } let u = null, i = -1; for (const h of S.heroes) { if (!mineU(G.B, h)) continue; const o = forkOpen(h.hero, h.lv, h.fk = h.fk || []); if (o.length) { u = h; i = o[0]; if (G.sel.includes(h)) break; } } if (!u) { el.hidden = true; el.dataset.k = ''; return; } const key = u.id + '_' + i; if (el.dataset.k === key) { el.hidden = false; return; } el.dataset.k = key; const id = HEROES[u.hero].s[i]; el.innerHTML = `<div class="h">${spr('s', id, 30)}<b>${u.hero && HEROES[u.hero].name} 갈림길 · ${SKILLS[id].name}</b><button data-f="x" aria-label="나중에">${CL}</button></div><div class="r2">${['a', 'b'].map(v => forkOpt(id, v, `data-f="${v}"`)).join('')}</div>`; el.hidden = false; el.onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'x') this.late = performance.now() + 40000; else { G.B.do('fork', u, i, b.dataset.f); AU.play('level', .7); HUD.toast(`${FORK[id][b.dataset.f === 'b' ? 1 : 0][0]}`, 'big'); } el.hidden = true; el.dataset.k = ''; }; },
};
