/* ───────── 전투 깊이: 언덕과 숲 ───────── */
/* 싸움터마다 언덕 hi [x, z, 반지름], 숲 fo. 한 판 싸움터는 맞은편에 저절로 하나씩 더 생긴다. 한 화면에 하나를 넘지 않게 놓는다 */
const GROUND = {
  plain: { hi: [[-20, 3, 4.8]], fo: [[4, 23, 4.6]] }, gorge: { hi: [[-23, 3, 4.6]], fo: [[3, 23, 4.6]] }, strait: { hi: [[-21, 0, 4.4]], fo: [[-13, 25, 4.6]] },
  isles: { hi: [[18, -2, 4.6]], fo: [[-22, 20, 4.4]] }, ridge: { hi: [[-25, 0, 5], [1, 24, 4.6]] }, grove: { hi: [[-22, -5, 4.6]], fo: [[2, 21, 5], [-17, 12, 4.8], [19, 6, 4.8], [-40, 6, 4.4]] },
  beach: { hi: [[1, 12, 4.8]] }, camp: { hi: [[-14, 17, 4.4], [14, 17, 4.4]] }, ships: { hi: [[-15, 19, 4.4], [15, 19, 4.4]] }, night: { fo: [[-14, 9, 4.6], [24, -16, 4.6]] }, gate: { hi: [[-24, 12, 4.8], [24, 12, 4.8]] }, garden: { hi: [[-17, 6, 4.8], [17, 6, 4.8]] }, thrace: { fo: [[8, 20, 4.6]] },
  tr_hill: { hi: [[1, -8, 5]], fo: [[12, 20, 4.6]] }, tr_ruin: { hi: [[-22, 9, 4.6]], fo: [[21, 9, 4.6]] }, tr_ford: { hi: [[0, -18, 4.6]] }, tr_shore: { hi: [[8, 8, 4.8]], fo: [[-14, -16, 4.6]] }, tr_isle: { hi: [[-9, -16, 4.8]], fo: [[14, 14, 4.6]] }, tr_ash: { hi: [[2, -2, 4.6]] }, tr_styx: { hi: [[-15, 16, 4.6], [15, 16, 4.6]] },
};
const HILL_H = 3;
const DEP = { far: 3, down: 1.15, up: .75, amb: 1.6, ambT: 2.6 };
/* 처음 만났을 때 한 번 알려 주는 말 */
const LORE = {
  heal: ['영웅의 체력', '', '영웅은 저절로 회복하지 않는다. 회복하는 병사와 기술, 신의 기적, 유물로 채운다'],
  hill: ['언덕', '', '언덕 위의 궁수는 더 멀리, 더 아프게 쏜다. 아래에서 날아온 화살은 덜 아프다'],
  wood: ['숲', '', '숲에 든 병사는 적이 가까이 올 때까지 보이지 않는다. 숨어 있다 덮치면 첫 공격이 60% 더 아프다'],
};
{
  const P = Battle.prototype, hurt0 = P.hurt, step0 = P.stepSquads, swing0 = P.swing, vis0 = P.visible, stat0 = P.heroStat, army0 = P.aiArmy;
  Object.assign(P, {
    visible(s, u) { return u.side === s || (vis0.call(this, s, u) && (!u.hid || !!this.over)); },
    heroStat(u) { const r0 = u.range; stat0.call(this, u); if (u.hiR && u.range !== r0) { u.range += u.hiR; } },
    /* 땅 살피기: 언덕 위인지, 숲에 숨었는지 */
    stepGround(dt) {
      const { hi, fo } = this.map; this.gdT = (this.gdT || 0) - dt; if (this.gdT > 0) return; this.gdT = .2;
      if (hi.length || fo.length) for (const u of this.units) { if (u.dead || u.still || u.fly || u.watch) continue; let h = 0, f = 0; for (const a of hi) if (Math.abs(u.x - a[0]) < 7 && hyp(u.x - a[0], u.z - a[1]) < a[2] + .3) h = 1; for (const a of fo) if (Math.abs(u.x - a[0]) < 7 && hyp(u.x - a[0], u.z - a[1]) < a[2] + .3) f = 1;
        if (h !== (u.hi || 0)) { u.hi = h; const n = h && u.range > 5 ? DEP.far : 0; u.range = Math.max(.1, u.range + n - (u.hiR || 0)); u.hiR = n; u.sight += h ? 4 : -4; if (h && n) this.mark_('hill', u); }
        let hid = 0; if (f && !u.d.big && u.kind !== 'wrk' && !u.sleep && this.t - (u.hurtT ?? -9) > 2.2 && u.atkT > 2.2 && !(u.busy > 0)) { hid = 1; this.each(u.x, u.z, 4, v => { if (v.side >= 0 && v.side !== u.side && !v.still && !v.hid && !v.watch && !v.d.civ) hid = 0; }); }
        if (hid && !u.hid) this.mark_('wood', u); if (u.hid && !hid) u.amb = this.t + DEP.ambT; u.hid = hid; u.fo = f; }
    },
    /* 같은 편이 한꺼번에 들어오면 한 번만 알린다 */
    mark_(k, u) { const K = k + u.side, M = this.mkT = this.mkT || {}; if (this.t - (M[K] ?? -9) < 6) { M[K] = this.t; return; } M[K] = this.t; this.ev.push({ k: 'ground', n: k, side: u.side, x: u.x, z: u.z }); },
    stepSquads(dt) { this.stepGround(dt); step0.call(this, dt); },
    swing(u, T, hs, am, cl) { if (u.hid) { u.hid = 0; u.amb = this.t + DEP.ambT; } swing0.call(this, u, T, hs, am, cl); },
    /* 높은 데서 쏘면 더 아프고, 숨어 있다 덮친 첫 공격은 크게 아프다 */
    hurt(v, n, src, o = {}) {
      if (!v.dead && !v.inv && !v.still && !this.over && src && src.x !== undefined && src.kind !== 'god' && !o.sk && !o.rf && !o.bl) {
        if (src.proj && !src.still) { if (src.hi && !v.hi) n *= DEP.down; else if (v.hi && !src.hi) n *= DEP.up; }
        if (src.amb > this.t) { src.amb = 0; n *= DEP.amb; const q = v.sq || v; if (this.t - (q.ambE ?? -9) > 3) { q.ambE = this.t; this.ev.push({ k: 'ambush', x: v.x, z: v.z, side: src.side }); } } }
      return hurt0.call(this, v, n, src, o); },
    /* 상대 지휘관은 숲에 숨은 병사를 보지 못한다 */
    aiArmy(S, army, foes, my, main, near) { army0.call(this, S, army, foes.filter(u => !u.hid), my, main, near); },
  });
}
