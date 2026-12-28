/* ───────── 전투 깊이: 언덕과 숲, 대형의 버팀과 붕괴, 옆치기 ───────── */
/* 싸움터마다 언덕 hi [x, z, 반지름], 숲 fo. 한 판 싸움터는 맞은편에 저절로 하나씩 더 생긴다. 한 화면에 하나를 넘지 않게 놓는다 */
const GROUND = {
  plain: { hi: [[-20, 3, 4.8]], fo: [[4, 23, 4.6]] }, gorge: { hi: [[-23, 3, 4.6]], fo: [[3, 23, 4.6]] }, strait: { hi: [[-21, 0, 4.4]], fo: [[-13, 25, 4.6]] },
  beach: { hi: [[1, 12, 4.8]] }, camp: { hi: [[-14, 17, 4.4], [14, 17, 4.4]] }, ships: { hi: [[-15, 19, 4.4], [15, 19, 4.4]] }, night: { fo: [[-14, 9, 4.6], [24, -16, 4.6]] }, gate: { hi: [[-24, 12, 4.8], [24, 12, 4.8]] }, garden: { hi: [[-17, 6, 4.8], [17, 6, 4.8]] }, thrace: { fo: [[8, 20, 4.6]] },
  tr_hill: { hi: [[1, -8, 5]], fo: [[12, 20, 4.6]] }, tr_ruin: { hi: [[-22, 9, 4.6]], fo: [[21, 9, 4.6]] }, tr_ford: { hi: [[0, -18, 4.6]] }, tr_shore: { hi: [[8, 8, 4.8]], fo: [[-14, -16, 4.6]] }, tr_isle: { hi: [[-9, -16, 4.8]], fo: [[14, 14, 4.6]] }, tr_ash: { hi: [[2, -2, 4.6]] }, tr_styx: { hi: [[-15, 16, 4.6], [15, 16, 4.6]] },
};
const HILL_H = 3;
const DEP = { far: 3, down: 1.15, up: .75, amb: 1.6, ambT: 2.6, side: 1.12, rear: 1.3, brk: 5, again: 9, weak: 1.22 };
/* 처음 만났을 때 한 번 알려 주는 말 */
const LORE = {
  hill: ['언덕', '', '언덕 위의 궁수는 더 멀리, 더 아프게 쏜다. 아래에서 날아온 화살은 덜 아프다'],
  wood: ['숲', '', '숲에 든 병사는 적이 가까이 올 때까지 보이지 않는다. 숨어 있다 덮치면 첫 공격이 60% 더 아프다'],
  flank: ['옆치기', '', '대형 앞의 빛나는 줄이 버티는 힘이다. 앞은 단단하고 옆과 뒤가 약하다. 옆치기를 누르면 본대가 앞을 붙잡는 사이 기병이 돌아가 옆을 친다'],
  rout: ['대형 붕괴', '', '버티는 힘이 다하면 대형이 무너진다. 무너진 병사는 잠시 느려지고 피해를 더 받는다'],
};
{
  const P = Battle.prototype, hurt0 = P.hurt, step0 = P.stepSquads, swing0 = P.swing, vis0 = P.visible, form0 = P.formOf, squad0 = P.squad, stat0 = P.heroStat, cmd0 = P.cmd, army0 = P.aiArmy;
  Object.assign(P, {
    visible(s, u) { return u.side === s || (vis0.call(this, s, u) && (!u.hid || !!this.over)); },
    formOf(u) { return u.nosq > this.t ? '' : form0.call(this, u); },
    squad(us, f, d, a) { const q = squad0.call(this, us, f, d, a); if (q.mor === undefined) { q.mor = 100; q.morT = -9; } return q; },
    heroStat(u) { const r0 = u.range; stat0.call(this, u); if (u.hiR && u.range !== r0) { u.range += u.hiR; } },
    /* 땅 살피기: 언덕 위인지, 숲에 숨었는지 */
    stepGround(dt) {
      const { hi, fo } = this.map; this.gdT = (this.gdT || 0) - dt; if (this.gdT > 0) return; this.gdT = .2;
      if (hi.length || fo.length) for (const u of this.units) { if (u.dead || u.still || u.fly || u.watch) continue; let h = 0, f = 0; for (const a of hi) if (Math.abs(u.x - a[0]) < 7 && hyp(u.x - a[0], u.z - a[1]) < a[2] + .3) h = 1; for (const a of fo) if (Math.abs(u.x - a[0]) < 7 && hyp(u.x - a[0], u.z - a[1]) < a[2] + .3) f = 1;
        if (h !== (u.hi || 0)) { u.hi = h; const n = h && u.range > 5 ? DEP.far : 0; u.range = Math.max(.1, u.range + n - (u.hiR || 0)); u.hiR = n; u.sight += h ? 4 : -4; if (h && n) this.mark_('hill', u); }
        let hid = 0; if (f && !u.d.big && u.kind !== 'wrk' && !u.sleep && this.t - (u.hurtT ?? -9) > 2.2 && u.atkT > 2.2 && !(u.busy > 0)) { hid = 1; this.each(u.x, u.z, 4, v => { if (v.side >= 0 && v.side !== u.side && !v.still && !v.hid && !v.watch && !v.d.civ) hid = 0; }); }
        if (hid && !u.hid) this.mark_('wood', u); if (u.hid && !hid) u.amb = this.t + DEP.ambT; u.hid = hid; u.fo = f; }
      for (const q of this.squads) if (q.mor < 100 && this.t - q.morT > 2.5) q.mor = Math.min(100, q.mor + 1.8);
      this.stepFlank();
    },
    /* 같은 편이 한꺼번에 들어오면 한 번만 알린다 */
    mark_(k, u) { const K = k + u.side, M = this.mkT = this.mkT || {}; if (this.t - (M[K] ?? -9) < 6) { M[K] = this.t; return; } M[K] = this.t; this.ev.push({ k: 'ground', n: k, side: u.side, x: u.x, z: u.z }); },
    stepSquads(dt) { this.stepGround(dt); step0.call(this, dt); },
    swing(u, T, hs, am, cl) { if (u.hid) { u.hid = 0; u.amb = this.t + DEP.ambT; } if (u.brk > this.t) hs *= .8; swing0.call(this, u, T, hs, am, cl); },
    hurt(v, n, src, o = {}) {
      if (v.dead || v.inv || v.still || this.over || !src || src.x === undefined || src.kind === 'god') { if (v.brk > this.t && !v.dead) n *= DEP.weak; return hurt0.call(this, v, n, src, o); }
      const raw = !o.sk && !o.rf && !o.bl; let amb = 0, a = 0; if (v.brk > this.t) n *= DEP.weak;
      if (raw) { if (src.proj && !src.still) { if (src.hi && !v.hi) n *= DEP.down; else if (v.hi && !src.hi) n *= DEP.up; } if (src.amb > this.t) { src.amb = 0; n *= DEP.amb; amb = 1; const q = v.sq || v; if (this.t - (q.ambE ?? -9) > 3) { q.ambE = this.t; this.ev.push({ k: 'ambush', x: v.x, z: v.z, side: src.side }); } } }
      const q = v.sq; if (!q || q.free || q.mor === undefined || o.rf) return hurt0.call(this, v, n, src, o);
      a = Math.abs(angD(Math.atan2(src.x - v.x, src.z - v.z), q.fa)); const sd = a < 1.05 ? 0 : a < 2.1 ? 1 : 2; if (raw && sd) n *= sd > 1 ? DEP.rear : DEP.side;
      const d = hurt0.call(this, v, n, src, o); if (d) this.wear(q, v, d, sd, o, amb); return d; },
    /* 대형의 버팀이 닳는다. 앞은 천천히, 옆과 뒤는 빨리 */
    wear(q, v, d, sd, o, amb) {
      if (q.gone || !q.us.length) return; const k = Math.max([.5, 1.7, 2.4][sd], o.sk ? .9 : 0) * ({ phalanx: .75, testudo: .8, volley: 1.3 }[q.f] || 1), N = Math.max(q.n0 || 0, q.us.length, 6); q.mor -= Math.min(d, v.max) / (v.max * N) * 100 * k + (v.dead ? 52 / N * Math.min(k, 1.6) : 0) + (o.ch ? sd ? 10 : q.f === 'phalanx' ? 0 : 4 : 0) + (amb ? 7 : 0); q.morT = this.t; if (sd) { if (this.t - (q.sdT ?? -9) > 5) this.ev.push({ k: 'side', q, x: v.x, z: v.z, sd }); q.sdT = this.t; } if (q.mor <= 0) this.rout(q); },
    rout(q) { const L = q.us.slice(), S = this.sides[q.s]; let x = 0, z = 0; for (const u of L) { x += u.x / L.length; z += u.z / L.length; this.leave(u); u.brk = this.t + DEP.brk; u.nosq = this.t + DEP.again; if (!u.dead) { this.buff(u, 'stun', 1, .55); this.buff(u, 'slow', .22, DEP.brk); } } q.gone = 1; q.us = []; if (S) S.stat.rout = (S.stat.rout || 0) + 1; this.ev.push({ k: 'rout', side: q.s, f: q.f, x, z, us: L }); },
    /* ── 옆치기 ── */
    /* 고른 병사로 칠 수 있는 적의 대형 */
    flankable(us, s, R = 27) {
      const M = us.filter(u => !u.dead && !u.still && u.side === s && !u.down && !u.watch && !u.d.civ && u.kind !== 'wrk'); if (M.length < 5) return null; const F = M.filter(u => u.range < 5 && !u.d.big && !u.hero); if (F.length < 3) return null; let cx = 0, cz = 0; for (const u of M) { cx += u.x / M.length; cz += u.z / M.length; }
      let b = null, bd = R; for (const q of this.squads) { if (q.s === s || q.s > 1 || q.gone || q.free || q.f !== 'phalanx' && q.f !== 'testudo' || q.us.length < 4 || q.us.every(u => u.hid)) continue; const d = hyp(q.x - cx, q.z - cz); if (d >= bd) continue; /* 궁수가 더 많은 무리는 돌아갈 것 없이 바로 덮치는 편이 낫다 */ let nb = 0; for (const p of this.squads) if (p.s === q.s && p.f === 'volley' && !p.gone && hyp(p.x - q.x, p.z - q.z) < 14) nb += p.us.length; if (nb > q.us.length * 1.2) continue; if (d < bd && this.sides[s].vis[this.cell(q.x, q.z)] | (this.sides[s].ai ? 1 : 0)) { bd = d; b = q; } } if (!b) return null;
      let C = F.filter(u => u.kind === 'cav'); if (C.length < 3) { const I = F.filter(u => u.kind !== 'cav').sort((p, q) => q.spd - p.spd); C = C.concat(I.slice(0, Math.max(3, Math.min(8, Math.round(F.length * .45))) - C.length)); } return { q: b, run: C, main: M.filter(u => !C.includes(u)), d: bd }; },
    flank(us, s) {
      const K = this.flankable(us, s, 34); if (!K) return null; const { q, run, main } = K, c = Math.cos(q.fa), sn = Math.sin(q.fa); let cx = 0, cz = 0; for (const u of run) { cx += u.x / run.length; cz += u.z / run.length; } let g = (cx - q.x) * c - (cz - q.z) * sn >= 0 ? 1 : -1; const free = g => { let n = 0; for (const [a, b] of [[10, 3], [8, -4], [10, 0]]) n += this.ok(q.x + c * a * g + sn * b, q.z - sn * a * g + c * b) ? 1 : 0; return n; }; if (free(g) < free(-g)) g = -g;
      this.flkIn = 1; if (main.length) this.cmd(main, { k: 'amove', x: q.x, z: q.z }); const e = { q, us: run, s, g, leg: 0, t: 0, id: this.id++ }; for (const u of run) { this.drop(u); u.tgt = null; u.flk = e.id; } this.flkIn = 0; (this.flks = this.flks || []).push(e); this.flankGo(e); this.ev.push({ k: 'flank', side: s, us: run, q }); return e; },
    /* 돌아가는 길목 둘을 지나 덮친다 */
    flankGo(e) { const q = e.q, c = Math.cos(q.fa), s = Math.sin(q.fa), [a, b] = e.leg ? [6.5, -5] : [11, 2], x = q.x + c * a * e.g + s * b, z = q.z - s * a * e.g + c * b; [e.x, e.z] = this.near(clamp(x, -46, 46), clamp(z, -70, 70)); e.us.forEach((u, i) => { const k = i - (e.us.length - 1) / 2; u.ord = { k: 'move', x: e.x + s * k * .9, z: e.z + c * k * .9, gx: e.x, gz: e.z, t: 0, spd: 0 }; if (!u.fly && !this.ok(u.ord.x, u.ord.z)) { u.ord.x = e.x; u.ord.z = e.z; } }); },
    stepFlank() {
      if (!this.flks || !this.flks.length) return; for (const e of this.flks) { e.t += .2; e.us = e.us.filter(u => !u.dead && u.flk === e.id && u.side === e.s); if (!e.us.length) { e.end = 1; continue; } const q = e.q, dead = q.gone || !q.us.length, n = e.us.length; let d = 0; for (const u of e.us) d += hyp(u.x - e.x, u.z - e.z) / n;
        if (!dead && !q.free && e.leg < 2) { if (d < 3.6 || e.t > (e.leg ? 4.5 : 7)) { e.leg++; e.t = 0; if (e.leg < 2) this.flankGo(e); } else if ((e.rt = (e.rt || 0) + 1) % 4 === 0) this.flankGo(e); if (e.leg < 2) continue; }
        /* 덮치기: 뒤에 궁수 무리가 있으면 그쪽부터 */ const V = this.squads.find(p => p.s === q.s && p !== q && p.f === 'volley' && !p.gone && p.us.length > 4 && hyp(p.x - e.x, p.z - e.z) < 12 && e.us.some(u => u.kind === 'cav')), L = (V || q).us.filter(u => !u.dead), T = L.length ? L : this.foes(e.s, q.x, q.z, 12, { nobld: 1 }), H = []; for (const u of e.us) { u.flk = 0; let b = null, bd = 1e9; for (const v of T) { const k = hyp(v.x - u.x, v.z - u.z) + H.filter(w => w === v).length * 1.6; if (k < bd) { bd = k; b = v; } } if (b) { H.push(b); u.tgt = b; u.chg = this.t + 4; u.scan = 1; } u.ord = { k: 'amove', x: q.x, z: q.z, gx: q.x, gz: q.z, t: 0, spd: 0 }; u.ax = q.x; u.az = q.z; } this.ev.push({ k: 'charge', q: { us: e.us, x: e.us[0].x, z: e.us[0].z, f: 'wedge' }, side: e.s }); e.end = 1; } this.flks = this.flks.filter(e => !e.end); },
    cmd(us, o) { if (!this.flkIn && this.flks && this.flks.length) for (const u of us) if (u) u.flk = 0; return cmd0.call(this, us, o); },
    /* 상대 지휘관도 옆을 치고, 어려움부터는 숲에 숨어 기다린다 */
    aiArmy(S, army, foes, my, main, near) {
      const m = S.m, A = S.ai; foes = foes.filter(u => !u.hid); if (A.think < 2 && this.t > (m.flkT || 0)) { const L = army.filter(u => !u.flk && (u.tgt || this.t - (u.hurtT ?? -9) < 3 || u.ord && u.ord.k !== 'move')), K = L.length > 6 && this.flankable(L, S.i, 17); if (K && (A.think < 1 || K.run.some(u => u.kind === 'cav'))) { this.flank(L, S.i); m.flkT = this.t + rand(14, 24); } else m.flkT = this.t + 2; }
      army0.call(this, S, army.filter(u => !u.flk), foes, my, main, near); },
  });
}
