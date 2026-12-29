/* ───────── 이야기의 진행과 저장 ───────── */
const UPS = { inf: ['근접 훈련', 'spartan', '체력 +7%, 공격 +6%'], rng: ['원거리 훈련', 'bowman', '체력 +7%, 공격 +6%'], cav: ['돌격대 훈련', 'cavalry', '체력 +7%, 공격 +6%'], myth: ['신수 길들이기', 'minotaur', '체력 +7%, 공격 +6%'], hero: ['영웅 단련', 'laurel-crown', '체력·기술 +5%, 공격 +4%'], miracle: ['깊은 신심', 'prayer', '기적의 위력 +12%'], temple: ['견고한 신전', 'greek-temple', '신전 체력 +10%'] };
const UP_COST = [80, 140, 220, 320, 440];
const World = {
  W: null, key: 'temenos.world.v1',
  load() { try { const s = localStorage.getItem(this.key); if (s) { this.W = JSON.parse(s); if (this.W && !this.W.v) this.W = this.move(this.W); } } catch (e) {} return this.W; },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.W)); } catch (e) {} },
  start(f, diff) { this.W = { v: 2, f, diff, gold: 120, h: {}, store: [], up: {}, st: {}, tut: 0, won: 0, lost: 0 }; this.save(); },
  /* 옛 원정 기록: 금, 영웅, 유물, 강화는 그대로 두고 이야기는 처음부터 */
  move(o) { const W = { v: 2, f: 'athena', diff: o.diff || 'easy', gold: o.gold || 120, h: o.h || {}, store: o.store || [], up: o.up || {}, st: {}, tut: o.tut || 0, won: o.won || 0, lost: o.lost || 0 }; for (const k in W.h) if (!HEROES[k]) delete W.h[k]; for (const k in W.h) if (!['odysseus', 'diomedes'].includes(k)) W.store.push(...(W.h[k].rel || []).splice(0)); if (W.tut) W.st.athena = 1; return W; },
  hero(k) { return this.W.h[k] = this.W.h[k] || { lv: 1, xp: 0, rel: [], rk: [1, 0, 0], fk: [] }; },
  /* 이 이야기에서 지금까지 만난 영웅 */
  crew(f = this.W.f) { const L = [], n = this.step(f); if (f === 'athena') return ['odysseus', 'diomedes', ...(n > 1 ? ['achilles'] : [])]; STORY[f].ch.forEach((c, i) => { if (i <= n) for (const k of [...CH[c.id].heroes, ...(i < n ? CH[c.id].add || [] : [])]) if (!L.includes(k) && HEROES[k] && !(c.nw === k && i === n)) L.push(k); }); return L; },
  step(f = this.W.f) { return this.W.st[f] || 0; },
  /* 쉬움에서 같은 장을 진 횟수 (셋까지) */
  ez(id) { return this.W.diff === 'easy' && this.W.fl ? Math.min(3, this.W.fl[id] || 0) : 0; },
  /* 이번 장의 싸움 준비 */
  cfg(f, i, pk) { const W = this.W, C = STORY[f].ch[i], d = CH[C.id], hs = [...d.heroes, ...(d.add || [])], o = fn => Object.fromEntries(hs.filter(k => k !== 'patroclus' && HEROES[k]).map(k => [k, fn(this.hero(k))])); return { map: d.map, seed: 5 + i, mood: d.mood, name: C.n, story: { id: C.id, diff: W.diff, pick: pk, ez: this.ez(C.id) }, ctx: { f, i }, sides: [{ f: d.mf || f, heroes: d.heroes.slice(), lv: o(h => h.lv), relics: o(h => h.rel.slice()), ranks: o(h => h.rk.slice()), forks: o(h => (h.fk || []).slice()), up: W.up, b: {} }, { f: d.ff || 'troy', ai: W.diff, heroes: d.foe.slice(), lv: Object.fromEntries(d.foe.map(k => [k, d.lv])) }] }; },
  finish(B, ctx, win) { const W = this.W, out = { got: [], up: [] }, S = B.sides[0], C = STORY[ctx.f].ch[ctx.i], first = win && this.step(ctx.f) <= ctx.i;
    for (const u of S.heroes) { if (u.hero === 'patroclus') continue; const h = this.hero(u.hero), l0 = h.lv; h.rk = u.sk.slice(); h.rel = u.relics.slice(0, 3); h.lv = Math.max(h.lv, u.rk0 || 1); h.xp += (u.tx || 0) * .13 + (win ? 50 : 30); while (h.lv < 20 && h.xp >= B.need(h.lv)) { h.xp -= B.need(h.lv); h.lv++; } if (h.lv > l0) out.up.push([u.hero, h.lv]); }
    for (const id of S.found || []) { const held = Object.values(W.h).some(h => h.rel.includes(id)); if (!held && !W.store.includes(id)) W.store.push(id); out.got.push(id); }
    if (win) { W.won++; const g = first ? C.gold : Math.round(C.gold / 3); W.gold += g; out.gold = g; if (first) { W.st[ctx.f] = ctx.i + 1; out.first = 1; if (C.rel && !W.store.includes(C.rel) && !Object.values(W.h).some(h => h.rel.includes(C.rel))) { W.store.push(C.rel); out.got.push(C.rel); } } delete (W.fl || {})[C.id]; } else { W.lost++; if (W.diff === 'easy' && B.t > 40) { W.fl = W.fl || {}; W.fl[C.id] = (W.fl[C.id] || 0) + 1; if (W.fl[C.id] <= 3) out.ez = 1; } } this.save(); return out; },
};
