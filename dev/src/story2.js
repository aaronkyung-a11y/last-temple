/* ───────── 이야기 싸움의 공통 장치: 우두머리의 기술, 따라오기, 자리 지키기, 붉은 땅 ───────── */
Object.defineProperties(Story.prototype, { D: { get() { return { easy: .5, normal: .72, hard: .95, god: 1.1 }[this.o.diff] || .72; } }, W: { get() { return { easy: 1.3, normal: 1.12 }[this.o.diff] || 1; } } });
Object.assign(Story.prototype, {
  /* 난이도에 따른 우두머리 피해와, 붉은 땅이 터지기까지의 여유 */
  warn(x, z, r, T, c = '#ff4a3a') { this.B.ev.push({ k: 'fx', n: 'warn', x, z, r, dur: T, c }); },
  fx(n, o) { this.B.ev.push({ k: 'fx', n, ...o }); },
  /* 붉은 원이 보이고, T 초 뒤에 터진다 */
  boom(x, z, r, T, n, src, o = {}) { const B = this.B; T *= this.W; this.warn(x, z, r, T); this.at(T, () => { if (B.over || src && src.dead) return; if (o.fx) this.fx(o.fx, { x, z, r, dur: 1 }); else this.fx('slam', { x, z, r, c: o.c || '#ff9a4a', big: r > 4 }); B.area(1, x, z, r, n * this.D, src, o); o.then && o.then(); }); },
  /* 줄지어 붉은 땅 */
  lane(x, z, a, L, w, T) { this.fx('lane', { x, z, a, L: L + w, w: w * 1.1, dur: T * this.W }); this.lanes = (this.lanes || []).filter(q => q.t > this.B.t); this.lanes.push({ x, z, a, L: L + w, w: w * 1.1, t: this.B.t + T * this.W + .5 }); },
  /* 돌진. 바위나 벽에 부딪히면 어지러워 약해진다(stun 초). */
  rush(u, x, z, o = {}) { const B = this.B, w = o.w || 1.9, n = o.n || 150, T = o.T || .95; face(u, x, z); const a = u.a, L = o.L || Math.min(22, hyp(x - u.x, z - u.z) + 7); let l = 0; while (l < L && B.ok(u.x + Math.sin(a) * (l + .8), u.z + Math.cos(a) * (l + .8))) l += .5; const crash = l < L - 1.2; this.lane(u.x, u.z, a, Math.max(l, 3), w, T); u.busy = 9; u.tgt = null;
    this.at(T * this.W, () => { if (u.dead || B.over) return; u.a = a; u.busy = 0; const x0 = u.x, z0 = u.z; B.dash(u, x0 + Math.sin(a) * l, z0 + Math.cos(a) * l, o.spd || 27, { r: w, n: n * this.D, stun: .8, push: 1.4, end: () => { if (B.over || u.dead) return; u.ax = u.x; u.az = u.z; if (crash) { this.fx('slam', { x: u.x + Math.sin(a) * 1.5, z: u.z + Math.cos(a) * 1.5, r: 4, c: '#ffe0a8', big: 1 }); { const t = this.d.dodge && this.prey(u, 70); /* 멀리 가서 부딪히면 달려갈 틈을 준다 */ this.daze(u, (o.stun || 3.6) + (t ? Math.min(4, Math.max(0, hyp(t.x - u.x, t.z - u.z) - 5) / 5) : 0)); } this.onCrash && this.onCrash(u); } else o.miss && o.miss(); } }); B.ev.push({ k: 'fx', n: 'dash', u, c: o.c || '#ffb070', x: u.x, z: u.z }); }); },
  /* 어지러워 멈춘 동안 피해가 k 배 */
  daze(u, T, k = 2.4) { const B = this.B; u.weak = B.t + T; u.weakK = u.wk || k; u.busy = 0; u.dash = null; u.buffs = u.buffs.filter(b => b.k !== 'stun'); u.buffs.push({ k: 'stun', v: 1, t: T }); B.ev.push({ k: 'daze', u, T, x: u.x, z: u.z }); if (!this.vars.dz) { this.vars.dz = 1; B.ev.push({ k: 'tipx', t: '지금이다! 어지러운 동안 피해가 두 배 넘게 들어간다', c: 1 }); } },
  /* 우두머리: 기술을 차례로 쓴다 */
  boss(u, acts, gap = 4, first = 3, R = 0) { const B = this.B; let n = 0; u.bossy = 1; u.preyR = R || (this.d.dodge ? 70 : 26); (this.bosses = this.bosses || []).push(u); const go = () => { if (B.over || u.dead || u.off) return; const g = typeof gap === 'function' ? gap() : gap; this.at(g, go); if (u.busy > 0 || u.m_stun || u.weak > B.t || u.sleep || u.down) return; const T = this.prey(u, u.preyR); if (!T) return; acts[n++ % acts.length](T, n); }; this.at(first, go); return u; },
  prey(u, r = 26) { const L = this.mine().filter(v => near2(v, u.x, u.z, r)); return L.find(v => v.hero && Math.random() < .55) || L.sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0] || null; },
  /* 따라오는 사람 */
  follow(u, L, d = 4) { (this.fol = this.fol || []).push({ u, L, d }); },
  /* 여기 서 있으면 차오른다. o: {t 초, foe 적이 있으면 멈춤, hero 영웅만, ok ()=>} */
  post(x, z, r, T, o = {}) { const q = { x, z, r, T, p: 0, ...o }; (this.holds = this.holds || []).push(q); return q; },
  drop(k, s, x, z) { return this.band(s, k, x, z); },
  more() { const B = this.B;
    for (const u of this.bosses || []) if (!u.dead) { u.ax = u.x; u.az = u.z; if (!u.tgt && !u.ord && !(u.busy > 0) && !u.off && !u.den) { const T = this.prey(u, u.preyR || 24); if (T) u.tgt = T; } }
    for (const f of this.fol || []) { const { u, L, d } = f; if (u.dead || u.still) continue; const T = typeof L === 'function' ? L() : L; if (!T || T.dead) { u.ord = null; continue; } const q = hyp(u.x - T.x, u.z - T.z); if (q > d) { u.ord = { k: 'move', x: T.x, z: T.z, gx: T.x, gz: T.z, t: 0, spd: 0 }; } else if (q < d * .8) u.ord = null; }
    for (const h of this.holds || []) { if (h.done) continue; /* 무리와 함께 와 조금 비껴 선 영웅은 자리 안으로 들어선다 */ if (h.hero && this.now()[0] && this.now()[0].hero) for (const u of B.sides[0].heroes) if (!u.dead && (!h.who || u.hero === h.who) && !u.ord && !u.tgt && !u.watch && !(u.busy > 0)) { const q = hyp(u.x - h.x, u.z - h.z); if (q > h.r * .75 && q < h.r + 6) u.ord = { k: 'move', x: h.x, z: h.z, gx: h.x, gz: h.z, t: 0, spd: 0 }; } const L = this.mine().filter(u => (!h.hero || u.hero) && (!h.who || u.hero === h.who) && near2(u, h.x, h.z, h.r)), bad = h.foe && B.foes(0, h.x, h.z, h.r + 1, { nobld: 1 }).length; h.on = L.length > 0 && !bad; if (h.on) { h.p = Math.min(1, h.p + .25 / h.T); if (h.song && B.t > (h.sg || 0)) { h.sg = B.t + 1.3; const u = L[0]; this.fx('song', { x: u.x, z: u.z, r: h.r * .9, dur: 1.6, c: h.c || '#c79bff' }); if (!u.tgt) { u.castK = 'cast'; u.castT = B.t; } } } else if (!L.length && h.fall) h.p = Math.max(0, h.p - .25 / h.T * h.fall); h.mk = (h.mk || 0) - .25; if (h.mk <= 0) { h.mk = 1; this.fx('ring', { x: h.x, z: h.z, r: h.r, c: h.on ? '#8dffb0' : h.c && !h.song ? h.c : '#ffe27a' }); } if (h.p >= 1) { h.done = 1; h.end && h.end(h); } } },
});
