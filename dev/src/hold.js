/* ───────── 신전 지키기: 끝없이 몰려오는 물결을 막으며 몇 번째까지 버티는지 겨룬다. 혼자서도, 친구와 한 나라를 함께 이끌어도 된다 (규칙) ───────── */
Object.assign(LAYOUT, {
  keep: { free: 1, eg: { b: ['mt', 3], t: ['no', 0], l: ['mt', 2], r: ['mt', 2] }, T: [{ x: 0, z: 36, main: 1, own: 0, nm: '지켜야 할 신전' }, { x: -28, z: 3, own: 0, dry: 1, nm: '왼쪽 신전' }, { x: 28, z: 3, own: 0, dry: 1, nm: '오른쪽 신전' }],
    mt: [[-14, -8, -13, -22, 3, 9], [14, -8, 13, -22, 3, 9], [-40, -22, -34, -26, 3, 8], [34, -26, 40, -22, 3, 8], [-32, 26, -27, 24, 2.6, 7], [27, 24, 32, 26, 2.6, 7]], road: [[0, 36, 0, -72], [0, 20, -28, 4], [0, 20, 28, 4], [-28, 4, -24, -72], [28, 4, 24, -72]], pave: [[0, 36, 9], [-28, 3, 5], [28, 3, 5]], pr: [], fires: [[-9, 22], [9, 22], [-22, -4], [22, -4]] },
});
GROUND.keep = { hi: [[-13, 11, 4.8], [13, 11, 4.8]], fo: [[0, -30, 4.6]] };
/* 다섯 물결마다 무리가 바뀐다. a 여느 병사, f 빠른 병사, b 큰 병사, x 우두머리 */
const HWAVE = [
  { n: '산적과 들짐승', a: { bandit: 5, bbow: 3, satyr: 2 }, f: { wolf: 1 }, b: { kentaur: 1 }, x: 'boar' }, { n: '바다의 무리', a: { triton: 5, harpooner: 3 }, f: { hippocamp: 1 }, b: { crab: 1 }, x: 'hydraL' },
  { n: '크레타의 군대', a: { kspear: 5, kbow: 3 }, f: { khorse: 1 }, b: { kguard: 3, tstone: 1 }, x: 'aster' }, { n: '망자의 군대', a: { shade: 6, bonebow: 3 }, f: { harpy: 1 }, b: { empusa: 3, gorgon: 1 }, x: 'geryon' },
  { n: '아마존', a: { zaxe: 5, zbow: 4 }, f: { zhorse: 1 }, b: { zguard: 1 }, x: 'giant' }, { n: '타르타로스', a: { shade: 4, kguard: 2, bonebow: 3 }, f: { harpy: 1, empusa: 1 }, b: { cerberus: 1, gorgon: 2, cyclops: 1 }, x: 'cronus' },
];
const HKD = { easy: .6, normal: 1, hard: 1.5, god: 2.1 };
const HOLD = {
  key: 'temenos.hold.v1', M: null, P: { a: 34, b: 22, c: 7.4, n: 24 },
  load() { if (this.M) return this.M; let m = null; try { m = JSON.parse(localStorage.getItem(this.key)); } catch (e) {} this.M = { v: 1, b: {}, n: 0, ...(m || {}) }; return this.M; },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.M)); } catch (e) {} },
  best(d, co) { const q = this.load().b[d]; return q && q[co ? 'c' : 's'] || 0; },
  /* 기록. 막아 낸 물결 셋마다 별자리의 별 하나, 난이도가 높으면 더 */
  record(d, co, w) { const M = this.load(), q = M.b[d] = M.b[d] || {}, k = co ? 'c' : 's', o = q[k] || 0, top = Math.max(q.s || 0, q.c || 0), add = Math.max(0, (w / 3 | 0) - (top / 3 | 0)) * (1 + Object.keys(HKD).indexOf(d)); q[k] = Math.max(o, w); M.n++; this.save(); return { best: w > o, add, old: o }; },
  th(w) { return HWAVE[((w - 1) / 5 | 0) % HWAVE.length]; },
  data(f, T) { const need = new Set(); for (const q of HWAVE) { for (const g of ['a', 'f', 'b']) for (const k in q[g]) need.add(k); need.add(q.x); } return { mf: f, ff: 'titan', map: 'keep', lv: 1, base: 1, need: [...need], cam: [0, 26], heroes: [...T.map(q => q.h), ...FACTIONS[f].heroes.filter(h => !T.some(q => q.h === h))], foe: [], fi: 1, hold: 1, setup: (st, B, S, E) => this.setup(st, B, S, E, T) }; },
  /* c: {f 신, T [{h, p}], d, seed} */
  cfg(c) { const d = this.data(c.f, c.T); return { map: 'keep', seed: c.seed || 5, mood: c.mood || 'dusk', name: '신전 지키기', sp: 'hold', hold: c, ctx: null, story: { id: 'hold', diff: c.d, d }, sides: [{ f: c.f, heroes: [...c.T.map(q => q.h), ...FACTIONS[c.f].heroes.filter(h => !c.T.some(q => q.h === h))], up: {}, b: {}, bl: {}, ...(c.bot ? { ai: c.bot } : {}) }, { f: 'titan', ai: 'normal', heroes: [] }] }; },
  setup(st, B, S, E, T) {
    const V = st.vars, M = S.main, kd = HKD[st.o.diff] || 1, R = rng((B.o.seed || 5) * 131 + 7); V.wv = 0; V.dn = 0; st.home = [0, 30]; B.start(S, 8); S.gold = 330; S.faith = 40; S.popX = 8; S.autoWork = true; st.bld('barracks', 0, -14, 32); st.bld('altar', 0, 14, 32); st.bld('house', 0, -17, 42); st.bld('house', 0, 17, 42); st.bld('tower', 0, -7, 22); st.bld('tower', 0, 7, 22);
    S.order.slice(0, 2).forEach((h, k) => { const u = B.addHero(S, h, k ? 5 : -5, 24), q = T[k % T.length]; u.a = Math.PI; if (q && q.p !== undefined) u.own = q.p; }); B.ev.length = 0; st.band(0, HAID[S.f] || HAID.athena, 0, 26).forEach((u, k) => { const q = T[k % T.length]; if (q.p !== undefined) u.own = q.p; }); st.see(0, 20, 30); for (const t of B.temples) st.see(t.x, t.z, 12); st.end = B.t + 45; V.rs = 1;
    /* 한 물결 */
    const LN = { l: [-24, -64], m: [0, -66], r: [24, -64] }, to = { l: [-28, 0], m: [0, 24], r: [28, 0] }; let foes = [];
    const wave = () => { if (B.over) return; const w = ++V.wv, Q = this.th(w), i = (w - 1) % 5, P = (this.P.a + this.P.b * w + this.P.c * w * w) * kd, boss = i === 4; V.rs = 0; st.end = undefined; V.t0 = B.t; const L = [], put = (o, n, l, k = 1) => { const A = {}, K = Object.keys(o); let p = 0, c = 0; while (c < n && (p < k * P || !c)) { const u = wpick(o, R); A[u] = (A[u] || 0) + 1; p += uPow(u); c++; } if (!c) return; const g = st.band(1, A, LN[l][0], LN[l][1] + 4, { w: 6 }), f = Math.sqrt(Math.max(.75, k * P / p)); for (const u of g) { u.max *= f; u.hp = u.max; u.atk *= f; u.ln = l; } B.cmd(g, { k: 'amove', x: to[l][0], z: to[l][1] }); L.push(...g); };
      const N = this.P.n, sd = R() < .5 ? 'l' : 'r', os = sd === 'l' ? 'r' : 'l'; let d = '가운데'; if (i === 0) put(Q.a, N, 'm'); else if (i === 1) { put(Q.a, 14, sd, .55); put(Q.a, 14, 'm', .5); d = sd === 'l' ? '왼쪽과 가운데' : '오른쪽과 가운데'; } else if (i === 2) { put(Q.f, 12, sd, .55); put(Q.f, 12, os, .45); d = '양쪽에서 빠른 적'; } else if (i === 3) { put(Q.b, 12, 'm', .6); put(Q.a, 14, sd, .5); d = `가운데에 큰 적, ${sd === 'l' ? '왼쪽' : '오른쪽'}`; }
      else { const id = Q.x, u = st.band(1, { [id]: 1 }, 0, -62)[0], K = (.5 + .035 * w) * (.7 + .3 * kd); u.max = u.hp = P * 21; u.atk = u.d.atk * (.5 + .03 * w) * (.7 + .3 * kd); st.boss(u, [q => Trial.slam(st, u, 6.5, 110 * K), q => st.rush(u, q.x, q.z, { n: 115 * K, w: 2, L: 18 }), q => Trial.fan(st, u, q, 3, 14, 1.5, 90 * K)], 5, 6, 24); u.ln = 'm'; L.push(u); B.cmd([u], { k: 'amove', x: 0, z: 26 }); V.bs = u; put(Q.a, 14, sd, .4); put(Q.a, 14, os, .4); d = `우두머리 ${u.d.sn || u.d.name}`; }
      foes = L; V.tot = L.length; B.ev.push({ k: 'wave', x: i === 1 || i === 3 ? LN[sd][0] : 0, z: -50, i: w, d, nm: i ? 0 : Q.n }); };
    /* 다 막았다: 금과 신앙, 다섯 번째마다 축복 */
    const clear = () => { const w = V.wv, i = w % 5; V.dn = w; V.rs = 1; V.bs = null; const h = B.temples.filter(t => t !== M && t.owner === 0).length, g = 60 + w * 9 + h * (30 + w * 3); S.gold += g; S.faith += 8 + w * .6 + h * 4; st.end = B.t + (i ? 14 : 30); B.ev.push({ k: 'aid', t: `${w}번째 물결을 막았다 · 금 ${g}` }); if (!i) { V.pk = [w / 5 - 1, this.offer(S, R)]; const k = V.pk; st.at(28, () => { if (V.pk === k) take(R() * 3 | 0); }); } if (w === 20) B.ev.push({ k: 'tipx', t: '스무 물결을 막았다. 신들도 놀랐다', c: 1 }); };
    const take = i => { const [id, r] = V.pk[1][i], b = BLESS[id], o = S.bl.ids[id] || 0, x = b.v[Math.min(r, b.v.length) - 1], x0 = o ? b.v[Math.min(o, b.v.length) - 1] : 0; V.pk = null; S.bl = blessBook({ ...S.bl.ids, [id]: r }); if (b.unit) for (const u of B.units) if (u.side === 0 && !u.dead && !u.still && u.kind !== 'wrk') b.unit(u, S, x - x0); if (b.start && !o) b.start(B, S, x); B.ev.push({ k: 'aid', t: `${GODS[b.g].name}의 축복 · ${b.n}` }); };
    st.pick = (p, i) => { if (!V.pk || ![0, 1, 2].includes(i)) return 'no'; if (p !== undefined && S.pl && S.pl.length > 1 && S.pl[V.pk[0] % S.pl.length] !== p) return 'no'; take(i); return ''; };
    /* 쉬는 동안 다음 물결을 먼저 부르면 남은 때만큼 금을 준다 */
    st.call = () => { if (!V.rs || V.pk || st.end - B.t < 4) return 'no'; S.gold += Math.round((st.end - B.t) * 2.5); st.end = B.t; return ''; };
    st.d.tick = () => { if (V.rs) { if (B.t >= st.end) wave(); return; } const L = foes.filter(u => !u.dead && u.side === 1); V.al = L.length; if (!L.length && !B.units.some(u => u.side === 1 && !u.dead && !u.still && !u.summoned)) return clear(); /* 오래 끌면 다음 물결이 겹쳐 온다 */ if (B.t - V.t0 > 100 + V.wv * 2 && !V.bs) { V.dn = Math.max(V.dn, V.wv - 1); wave(); return; } if ((V.ps = (V.ps || 0) + .25) >= 5) { V.ps = 0; const I = B.units.filter(u => u.side === 1 && !u.dead && !u.still && !u.tgt && !(u.busy > 0) && (!u.ord || u.ord.k !== 'amove' && u.ord.k !== 'att')); if (I.length) B.cmd(I, { k: 'amove', x: M.x + rand(-4, 4), z: M.z - 5 }); } };
    st.flipped = (t, s) => { if (t === M && s === 1) st.lose('신전을 빼앗겼다'); };
    st.goal({ get t() { return V.rs ? V.wv ? `${V.wv + 1}번째 물결이 온다` : '적이 온다. 지킬 준비를 하라' : `${V.wv}번째 물결을 막아라`; }, get time() { return V.rs; }, get n() { return V.rs ? null : () => [V.tot - (V.al ?? V.tot), V.tot]; }, get bar() { return V.bs && !V.rs ? () => [V.bs.d.sn || V.bs.d.name, Math.max(0, V.bs.hp / V.bs.max)] : null; }, ok: () => false, at: () => null });
    V.net = { get dn() { return V.dn; }, get pk() { return V.pk || 0; }, get rs() { return V.rs; }, get bl() { return S.bl.ids; } };
  },
  /* 축복 셋: 가진 것은 등급이 오른다 */
  offer(S, R) { const o = S.bl.ids, own = new Set(Object.keys(o).map(k => BLESS[k].g)), F = BLKEYS.filter(k => { const b = BLESS[k]; if (b.coin || b.start || (o[k] || 0) >= b.v.length) return false; if (b.g2) return own.has(b.g) && own.has(b.g2) && !(b.want && !b.want.some(w => o[w])); return !(b.want && !b.want.some(w => o[w])); }), L = shuf(F, R), out = L.filter(k => o[k]).slice(0, 1); for (const k of L) { if (out.length > 2) break; if (!out.includes(k) && !out.some(q => BLESS[q].g === BLESS[k].g)) out.push(k); } return shuf(out, R).map(k => [k, Math.min(BLESS[k].v.length, (o[k] || 0) + 1)]); },
};
