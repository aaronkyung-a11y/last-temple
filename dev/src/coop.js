/* ───────── 여럿이 함께: 규칙과 받아 그리기 (통신과 무관. node 에서도 돈다) ───────── */
/* 한 편을 둘이 함께 이끈다. 신전, 일꾼, 건물은 함께 쓰고, 금과 신앙은 반씩 나누어 각자 쓰며, 병사와 영웅은 뽑은 사람의 것이다.
   방장의 휴대폰이 싸움을 계산하고(Battle), 다른 휴대폰은 그 결과를 받아 그린다(Mirror). 화면의 명령은 모두 B.do(이름, ...) 하나로 지나간다 */
/* 친구 대전은 모두 영웅 둘과 함께 시작한다. 병사로 싸우는 두 신은 몇 명을 더 데리고 시작해 처음 힘을 맞춘다 */
var WITH = { hades: { shade: 3 }, jupiter: { legion: 2 } };
const num = (v, a, b) => Number.isFinite(+v) ? clamp(+v, a, b) : null;
const mineU = (B, u) => u.own === undefined || u.own === B.me_;
const OPS = {
  cmd(B, S, p, us, o) { us = (us || []).filter(u => u && !u.dead && !u.still && u.side === S.i && !u.watch && (u.own === undefined || u.own === p)); if (!us.length || !o || !['smart', 'move', 'amove', 'patrol', 'stop', 'hold'].includes(o.k)) return; const q = { k: o.k }, x = num(o.x, -47, 47), z = num(o.z, -71, 71); if (o.u && o.u.hp !== undefined) q.u = o.u; else if (o.ore && o.ore.left !== undefined) q.ore = o.ore; if (x !== null && z !== null) { q.x = x; q.z = z; } else if (!q.u && !q.ore && o.k !== 'stop' && o.k !== 'hold') return; B.cmd(us, q); },
  train(B, S, p, b, t) { if (!own_(b, S) || !UNITS[t] || !(b.temple ? t === S.F.wk : b.bld === 'altar' ? S.order.includes(String(t).slice(5)) : UNITS[t].at === b.bld)) return 'no'; const w = B.train(b, t); if (!w) b.q[b.q.length - 1].p = p; return w; },
  cancel(B, S, p, b, i) { if (!own_(b, S)) return; const q = b.q[i]; if (!q) return; if (S.pl && S.pl.length > 1 && q.p !== undefined && S.pl.includes(q.p)) S.cur = S.pl.indexOf(q.p); B.cancel(b, i); },
  tierUp(B, S, p, b) { if (!own_(b, S) || !b.temple) return 'no'; const w = B.tierUp(b); if (!w) b.q[b.q.length - 1].p = p; return w; },
  research(B, S, p, b, k) { if (!own_(b, S) || b.bld !== 'forge' || !TECH[k]) return 'no'; const w = B.research(b, k); if (!w) b.q[b.q.length - 1].p = p; return w; },
  build(B, S, p, k, ci, cj, w) { if (!BKEYS.includes(k) || !Number.isInteger(ci) || !Number.isInteger(cj)) return 'no'; return B.build(S.i, k, ci, cj, w && w.side === S.i && w.kind === 'wrk' ? w : null); },
  unbuild(B, S, p, b) { if (!own_(b, S) || b.prog >= 1 || b.temple) return; S.gold += b.d.cost * .75; S.faith += (b.d.f || 0) * .75; B.kill(b, null); },
  cast(B, S, p, u, i) { return hero_(u, S, p) && B.cast(u, i) ? '' : 'miss'; },
  learn(B, S, p, u, i) { return hero_(u, S, p) && [0, 1, 2].includes(i) && B.learn(u, i) ? '' : 'no'; },
  fork(B, S, p, u, i, v) { if (hero_(u, S, p) && [0, 1, 2].includes(i) && 'ab'.includes(v)) B.setFork(u, i, v); },
  auto(B, S, p, u, v) { if (hero_(u, S, p)) u.autoC = v | 0; },
  power(B, S, p, i, x, z) { x = num(x, -47, 47); z = num(z, -71, 71); if (x === null || z === null || !S.F.powers[i]) return 'no'; if (!S.vis[B.cell(x, z)]) return 'dark'; const w = B.canPow(S.i, i); return w || (B.power_(S.i, i, x, z) ? '' : 'no'); },
  prayers(B, S, p, T, n) { if (T && T.owner === S.i) B.setPray(S.i, T, clamp(n | 0, 0, 3)); },
  mineGo(B, S, p, us) { for (const w of us || []) if (w && w.kind === 'wrk' && w.side === S.i && !w.dead) B.gather(w, B.pickOre(w, w.x, w.z)); },
  prayGo(B, S, p, us) { let no = 0; for (const w of us || []) { if (!w || w.kind !== 'wrk' || w.side !== S.i || w.dead) continue; const T = B.mine(S.i).filter(t => t.u.pray.length < 3).sort((a, b) => hyp(a.x - w.x, a.z - w.z) - hyp(b.x - w.x, b.z - w.z))[0]; if (T) B.pray(w, T); else no = 1; } return no ? 'seat' : ''; },
  rally(B, S, p, b, r) { if (!own_(b, S) || !r) return; const x = num(r.x, -47, 47), z = num(r.z, -71, 71); if (x !== null && z !== null) b.rally = { x, z, ...(r.ore ? { ore: r.ore } : {}) }; },
  repeat(B, S, p, b, t) { if (!own_(b, S)) return; b.rep = t && UNITS[t] && UNITS[t].at === b.bld ? t : null; b.repP = p; },
  autoWork(B, S, p, v) { S.autoWork = !!v; },
  form(B, S, p, v) { S.form = v ? 1 : 0; },
  bless(B, S, p, i) { return B.st && B.st.pick ? B.st.pick(p, i) : 'no'; },
  callw(B, S, p) { return B.st && B.st.call ? B.st.call() : 'no'; },
};
function own_(b, S) { return b && b.still && !b.dead && b.side === S.i; }
function hero_(u, S, p) { return u && u.hero && !u.dead && u.side === S.i && (u.own === undefined || u.own === p); }
REASON.seat = '기도할 자리가 없습니다'; REASON.dark = '보이지 않는 곳에는 내릴 수 없습니다'; REASON.miss = '가까이에 대상이 없습니다';
{
  const P = Battle.prototype, step0 = P.step, sum0 = P.summon;
  Object.assign(P, {
    /* 화면에서 온 명령. 혼자 할 때는 0번 편의 것이다 */
    do(n, ...a) { return this.mp ? this.act(this.me_, n, a) : OPS[n](this, this.sides[0], undefined, ...a) ?? ''; },
    act(p, n, a) { const S = this.sides.find(S => S.pl && S.pl.includes(p)); if (!S || this.over || !Object.prototype.hasOwnProperty.call(OPS, n)) return 'no'; const c = S.cur; S.cur = S.pl.length > 1 ? S.pl.indexOf(p) : -1; let r; try { r = OPS[n](this, S, p, ...a); } catch (e) { r = 'no'; } S.cur = c; return r ?? ''; },
    /* mp: 편마다 [{p, hero}]. 비어 있으면 컴퓨터가 이끈다. 누구나 영웅 둘과 함께 시작한다 */
    mpSetup(mp, me) {
      this.mp = 1; this.me_ = me; this.sides.forEach((S, i) => { S.pl = (mp[i] || []).map(q => q.p); S.cur = -1; if (S.pl.length > 1) this.purse(S); const T = S.main, d = T.z > 0 ? 1 : -1, H = (mp[i] || []).map(q => q.hero); for (const h of S.F.heroes) if (H.length < 2 && !H.includes(h)) H.push(h); S.order = [...H, ...S.F.heroes.filter(h => !H.includes(h))]; H.forEach((h, k) => { const u = this.addHero(S, h, T.x + (k ? 7 : -7), T.z - d * 5); u.a = d > 0 ? Math.PI : 0; if (S.pl.length) u.own = S.pl[k % S.pl.length]; }); S.popX = 8; S.gold += 90; const X = WITH[S.f]; if (X) { let i = 0; for (const k in X) for (let n = 0; n < X[k]; n++, i++) { const u = this.mk(k, S.i, T.x + (i - 1.5) * 1.8, T.z - d * 8); u.a = d > 0 ? Math.PI : 0; if (S.pl.length) u.own = S.pl[i % S.pl.length]; } } }); this.ev.length = 0; this.hash(); this.tally(); for (const S of this.sides) this.seeFor(S, 1); this.viewAs(me); },
    /* 할 일이 정해진 싸움(거인 사냥, 신전 지키기)을 함께 할 때 */
    mpStory(mp, me) { this.mp = 1; this.me_ = me; this.sides.forEach((S, i) => { S.pl = (mp[i] || []).map(q => q.p); S.cur = -1; if (S.pl.length > 1) this.purse(S); }); this.viewAs(me); },
    /* 화면을 보는 사람의 주머니를 쓴다 */
    viewAs(p) { for (const S of this.sides) S.cur = S.pl && S.pl.length > 1 ? S.pl.indexOf(p) : -1; },
    purse(S) { for (const k of ['gold', 'faith']) { const a = [S[k] / 2, S[k] / 2]; Object.defineProperty(S, k, { configurable: true, enumerable: true, get: () => S.cur < 0 ? a[0] + a[1] : a[S.cur], set: v => { if (S.cur >= 0) { a[S.cur] = v; return; } const d = v - a[0] - a[1]; if (d >= 0) { a[0] += d / 2; a[1] += d / 2; return; } let need = -d; const h = Math.min(need / 2, a[0], a[1]); a[0] -= h; a[1] -= h; need -= h * 2; const i = a[0] > a[1] ? 0 : 1; a[i] -= need; } }); (S.pur = S.pur || {})[k] = a; } },
    /* 떠난 사람의 것은 같은 편이 이어받는다. 아무도 없으면 컴퓨터가 이끈다 */
    quitP(p, diff) { const S = this.sides.find(S => S.pl && S.pl.includes(p)); if (!S || this.over) return; S.cur = -1; if (S.pl.length > 1) for (const k of ['gold', 'faith']) { const v = S[k]; Object.defineProperty(S, k, { configurable: true, enumerable: true, writable: true, value: v }); } S.pl = S.pl.filter(q => q !== p); const to = S.pl[0]; for (const u of this.units) { if (u.side !== S.i) continue; if (u.own === p) u.own = to; if (u.still) { if (u.repP === p) u.repP = to; for (const q of u.q) if (q.p === p) q.p = to; } } if (!S.pl.length) { S.ai = DIFF[diff] || DIFF.normal; S.autoWork = true; S.m = {}; S.jobs = []; for (const u of this.units) if (u.side === S.i) { u.own = undefined; if (u.still) u.rep = null; } } this.ev.push({ k: 'left', p, side: S.i }); },
    step(dt) { if (!this.mp) return step0.call(this, dt); const c = this.sides.map(S => S.cur); for (const S of this.sides) S.cur = -1; step0.call(this, dt); this.ownT = (this.ownT || 0) - dt; if (this.ownT <= 0) { this.ownT = .4; for (const u of this.units) if (u.own === undefined && !u.still && !u.dead && u.kind !== 'wrk' && u.side >= 0 && u.side < 2) { const S = this.sides[u.side]; if (S.pl.length) u.own = S.pl[S.ownN = ((S.ownN || 0) + 1) % S.pl.length]; } } this.sides.forEach((S, i) => { S.cur = c[i]; }); },
    /* '계속 훈련'은 건 사람의 주머니에서 낸다 */
    repeat(b) { const S = this.sides[b.side], c = S.cur; if (S.pl && S.pl.length > 1 && S.pl.includes(b.repP)) S.cur = S.pl.indexOf(b.repP); const ok = !this.canTrain(b, b.rep); if (ok && !this.train(b, b.rep)) b.q[b.q.length - 1].p = b.repP; S.cur = c; return ok; },
    summon(side, type, x, z, by, life) { const u = sum0.call(this, side, type, x, z, by, life); if (by && by.own !== undefined) u.own = by.own; return u; },
  });
}

/* ── 보내는 쪽: 바뀐 것만 짧게 담는다 ── */
const BUFK = { burn: 1, stun: 2, slow: 4, glow: 8, giant: 8, atk: 16, haste: 16, dr: 32, shield: 64 };
const SQF = ['', 'phalanx', 'testudo', 'crescent', 'swarm', 'wedge', 'volley'];
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
class Pack {
  constructor() { this.a = new Uint8Array(8192); this.v = new DataView(this.a.buffer); this.n = 0; }
  need(k) { if (this.n + k <= this.a.length) return; const b = new Uint8Array(this.a.length * 2 + k); b.set(this.a); this.a = b; this.v = new DataView(b.buffer); }
  u8(x) { this.need(1); this.a[this.n++] = x; } u16(x) { this.need(2); this.v.setUint16(this.n, x); this.n += 2; } i16(x) { this.need(2); this.v.setInt16(this.n, x); this.n += 2; } u24(x) { this.u8(x >> 16 & 255); this.u16(x & 65535); } f32(x) { this.need(4); this.v.setFloat32(this.n, x); this.n += 4; } raw(b) { this.need(b.length); this.a.set(b, this.n); this.n += b.length; }
  out() { return this.a.slice(0, this.n); }
}
class SnapOut {
  constructor(B) { this.B = B; this.seq = 0; this.L = new Map(); this.ev = []; this.hits = []; this.sd = [{}, {}]; this.tp = []; this.or = []; this.fr = 0; }
  /* 처음이거나 놓친 사람이 있을 때: 다음 묶음에 모두 담는다 */
  full() { this.L.clear(); this.sd = [{}, {}]; this.tp = []; this.or = []; this.all = 1; }
  st(u) { let s = 0; const f = (b, i) => { if (b) s |= 1 << i; }; f(u.move > .3, 0); f(u.work, 1); f(u.praying, 2); f(u.carry, 3); f(u.dead, 4); f(u.down, 5); f(u.sleep, 6); f(u.petr, 7); f(u.giant, 8); f(u.fmd, 9); f(u.frow > 0, 10); f(u.hid, 11); f(u.hi, 12); f(u.ord, 13); f(u.ord && u.ord.k === 'gather', 14); f(u.ord && u.ord.k === 'hold', 15); s |= (u.sq ? Math.max(0, SQF.indexOf(u.sq.f)) : 0) << 16; f(u.ord && u.ord.k === 'build', 19); f(u.ord && u.ord.k === 'pray', 20); f(u.inv, 21); return s; }
  bf(u) { let b = 0; for (const q of u.buffs) if (BUFK[q.k] && !(q.k === 'dr' && q.v <= .5) && !(q.k === 'haste' && q.v <= .3)) b |= BUFK[q.k]; if (u.chg > this.B.t) b |= 128; return b; }
  /* 자주 바뀌지 않는 것 */
  meta(u) {
    const m = { s: u.side, mx: r1(u.max), at: r1(u.atk), ar: r1(u.arm), si: r1(u.sight) }; if (u.own !== undefined) m.o = u.own;
    if (u.still) { if (u.q.length) m.q = u.q.map((q, i) => [q.up ? '#up' : q.tech ? '#' + q.tech : q.type, i ? r1(q.t) : 0, r1(q.T), q.p ?? 0, q.rev ? 1 : 0, i ? 0 : r1(this.B.t + q.t)]); if (u.rep) m.rp = u.rep; if (u.rally) m.ra = [r1(u.rally.x), r1(u.rally.z), u.rally.ore ? 1 : 0]; if (u.wait && u.prog < 1) m.w = u.wait; if (u.pray) m.pr = u.pray.length; if (u.seen) m.sn = 1; return m; }
    m.sp = r2(u.spd); m.cd = r2(u.cd); m.rg = r1(u.range);
    if (u.hero) { m.lv = u.lv; m.xp = u.xp | 0; m.pt = u.pts; m.sk = u.sk; m.fk = u.fk.map(x => x || 0); m.rl = u.relics; if (u.autoC) m.ac = u.autoC; m.sc = u.scd.map((c, i) => c > 0 ? [r1(this.B.t + c), r1(u.scdM[i])] : 0); }
    return m; }
  birth(u) { const n = { t: u.type, b: r2(this.B.t - u.born) }; if (u.still) { n.c = [u.ci, u.cj]; if (u.temple) n.T = u.temple.i; } if (u.summoned) n.u = 1; if (u.hero) n.h = u.hero; return n; }
  ref(v, d = 0) {
    if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'string') return v; if (typeof v === 'number') return Number.isFinite(v) ? r2(v) : 0; if (typeof v !== 'object') return undefined;
    if (v.buffs) return { $u: v.id }; if (v.cap !== undefined && v.u) return { $t: v.i }; if (v.left !== undefined && v.temple !== undefined) return { $o: v.i }; if (v.us && v.f) return { $q: { f: v.f, x: r1(v.x), z: r1(v.z), us: v.us.slice(0, 12).map(u => u.id) } }; if (d > 3) return undefined; if (Array.isArray(v)) return v.slice(0, 40).map(x => this.ref(x, d + 1)); const o = {}; for (const k in v) { const r = this.ref(v[k], d + 1); if (r !== undefined) o[k] = r; } return o; }
  event(e) {
    if (e.k === 'phit') return; if (e.k === 'hit') { if (this.hits.length < 60) this.hits.push(e); return; }
    if (e.k === 'shot') { const p = e.p; this.ev.push({ k: 'shot', p: [p.id, p.src ? p.src.id : 0, p.v ? p.v.id : 0, p.kind, p.spd, r1(p.sx), r1(p.sz), r1(p.tx), r1(p.tz), p.side, p.splash ? r1(p.splash) : 0, p.o.line || 0] }); return; }
    if (this.ev.length < 160) this.ev.push(this.ref(e)); }
  take(ev) { for (const e of ev) this.event(e); }
  /* 할 일 판: 글, 셈, 힘 막대, 남은 때, 사람마다 갈 곳 */
  sto() { const B = this.B, st = B.st; if (!st) return null; const g = st.now()[0], P = B.sides[0].pl || [], V = st.vars, q = p => p ? [r1(p[0]), r1(p[1])] : 0; return { t: g ? g.t : '', n: g && g.n ? g.n() : 0, b: g && g.bar ? (([a, b, c]) => [a, Math.round(b * 500) / 500, c || 0])(g.bar()) : 0, tm: g && g.time ? 1 : 0, e: st.end === undefined ? 0 : r1(st.end), a: g && g.at ? P.map((_, k) => q(g.at(k))) : 0, hr: g && g.hr || 0, v: { f: V.f || 0, sky: V.sky ? 1 : 0, wv: V.wv || 0, ...(V.net || {}) }, y: st.why || 0 }; }
  frame() {
    const B = this.B, w = new Pack(), J = {}, all = this.all; this.all = 0; this.fr++; w.u8(0xF1); w.u16(this.seq = this.seq + 1 & 65535); w.f32(B.t); const at = w.n; w.u16(0); let n = 0; const seen = new Set();
    for (const u of B.units) {
      seen.add(u.id); let l = this.L.get(u.id), nw = 0; if (!l) { l = { x: 1e9, z: 1e9, a: -1, hp: -1, sh: 0, st: -1, an: -1, ct: -9, bf: 0, v: -1, m: {} }; this.L.set(u.id, l); nw = 1; const b = this.birth(u); b.m = l.m = this.meta(u); (J.n = J.n || []).push([u.id, b]); }
      else if ((this.fr + u.id) % (u.still || u.hero ? 2 : 8) === 0 || l.sd !== u.side) { const m = this.meta(u); let d = null; for (const k in m) if (JSON.stringify(m[k]) !== JSON.stringify(l.m[k])) (d = d || {})[k] = m[k]; for (const k in l.m) if (!(k in m)) (d = d || {})[k] = null; if (d) { (J.m = J.m || []).push([u.id, d]); l.m = m; } } l.sd = u.side;
      const x = Math.round(u.x * 600), z = Math.round(u.z * 400), a = Math.round((u.a % TAU + TAU) % TAU / TAU * 256) & 255, hp = clamp(Math.ceil(u.hp), 0, 65535), sh = u.sh > 0 ? clamp(Math.ceil(u.sh / u.max * 100), 1, 255) : 0, st = this.st(u), bf = this.bf(u), v = u.still ? Math.round(u.prog * 1000) : Math.round((u.hop || 0) * 100); let k = 0;
      if (nw || !u.still && !u.dead && (Math.abs(x - l.x) > 14 || Math.abs(z - l.z) > 10 || Math.abs((a - l.a + 384) % 256 - 128) > 5)) k |= 1; if (hp !== l.hp || sh !== l.sh) k |= 2; if (st !== l.st) k |= 4; if (!u.still && (u.atkN || 0) !== l.an) k |= 8; if (u.castT !== undefined && u.castT !== l.ct) k |= 16; if (bf !== l.bf) k |= 32; if (v !== l.v) k |= 64; if (!k) continue;
      n++; w.u24(u.id); w.u8(k); if (k & 1) { w.i16(l.x = x); w.i16(l.z = z); w.u8(l.a = a); } if (k & 2) { w.u16(l.hp = hp); w.u8(l.sh = sh); } if (k & 4) w.u24(l.st = st); if (k & 8) { l.an = u.atkN || 0; w.u8(l.an & 255); w.u8(clamp(Math.round(Math.min(u.atkT, 5) * 50), 0, 255)); w.u8(clamp(Math.round((u.atkS || 1) * 50), 0, 255)); } if (k & 16) { l.ct = u.castT; w.u8(u.castK === 'ult' ? 2 : 1); w.u8(clamp(Math.round((B.t - u.castT) * 50), 0, 255)); } if (k & 32) w.u8(l.bf = bf); if (k & 64) w.u16(l.v = v); }
    w.v.setUint16(at, n); for (const id of this.L.keys()) if (!seen.has(id)) { this.L.delete(id); (J.d = J.d || []).push(id); }
    w.u8(Math.min(60, this.hits.length)); for (const e of this.hits) { w.i16(clamp(e.x, -50, 50) * 600); w.i16(clamp(e.z, -76, 76) * 400); w.u8(clamp((e.y + 2) * 20, 0, 255)); w.u8((e.big ? 1 : 0) | (e.stone ? 2 : 0)); } this.hits.length = 0;
    if (all || this.fr % 2 === 0) { B.sides.forEach((S, i) => { const o = this.side(S), l = this.sd[i], d = {}; let c = 0; for (const k in o) { const s = JSON.stringify(o[k]); if (l[k] !== s) { l[k] = s; d[k] = o[k]; c = 1; } } if (c) (J.s = J.s || {})[i] = d; }); B.temples.forEach((T, i) => { const s = [T.owner, T.cap | 0, T.capSide, T.guard ? 1 : 0].join(); if (this.tp[i] !== s) { this.tp[i] = s; (J.t = J.t || {})[i] = [T.owner, T.cap | 0, T.capSide, T.guard ? 1 : 0]; } }); B.ores.forEach((o, i) => { const s = Math.ceil(o.left / o.max * 12); if (this.or[i] !== s) { this.or[i] = s; (J.o = J.o || {})[i] = o.left | 0; } }); }
    if (B.st && (all || B.over || this.fr % 3 === 0)) { const g = this.sto(), k = JSON.stringify(g); if (all || k !== this.gk) { this.gk = k; J.g = g; } }
    if (all) J.full = 1; if (this.ev.length) { J.e = this.ev; this.ev = []; } if (B.over && !this.ov) { this.ov = 1; } if (B.over) J.over = B.over.win; if (Object.keys(J).length) w.raw(new TextEncoder().encode(JSON.stringify(J))); return w.out(); }
  side(S) { const P = S.pur && S.pl.length > 1 ? S.pur : null, t = this.B.t; return { g: P ? P.gold.map(Math.floor) : [S.gold | 0], f: P ? P.faith.map(Math.floor) : [S.faith | 0], pl: S.pl, ti: S.tier, pn: S.popN, pc: S.popC, pd: S.pcd.map(c => c > 0 ? r1(t + c) : 0), h: S.heroes.map(h => h.id), od: S.order, te: [S.tech.atk, S.tech.arm, S.tech.myst], bt: [S.busyTech.atk || 0, S.busyTech.arm || 0, S.busyTech.myst || 0], up: S.upT || 0, aw: S.autoWork ? 1 : 0, fm: S.form, ss: [S.stat.kill, S.stat.lost, S.stat.cap, S.stat.gold | 0], ai: S.ai ? 1 : 0 }; }
}

/* ── 받는 쪽: 받은 것을 조금 늦춰 매끄럽게 이어 그린다. 자기 편이 늘 아래쪽(0번)에 오게 뒤집는다 ── */
class Mirror extends Battle {
  constructor(o) {
    super({ ...o, story: undefined, blank: o.story ? 1 : 0, sides: (o.flip ? [o.sides[1], o.sides[0]] : o.sides).map(s => ({ ...s, ai: null })) }); this.flip = o.flip ? 1 : 0; this.mp = 1; this.me_ = o.me; this.send = o.send || (() => {}); this.units = []; this.squads = []; this.by = new Map(); this.trk = new Map(); this.Q = []; this.lag = .22; this.gap = .13; this.on = 0; this.seq = -1; if (o.story) this.st = new StView(this, o.story);
    const near = (L, q) => { let b = 0, bd = 1e9; L.forEach((p, i) => { const d = hyp(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; b = i; } }); return b; }; const s = this.flip ? -1 : 1; this.tm = this.map.temples.map(T => near(this.map.temples, { x: s * T.x, z: s * T.z })); this.om = this.ores.map(q => near(this.ores, { x: s * q.x, z: s * q.z })); this.sides.forEach(S => { S.pl = []; S.cur = -1; S.popN = S.popC = 0; S.jobs = []; }); this.hash(); }
  sd(i) { return this.flip && (i === 0 || i === 1) ? 1 - i : i; }
  /* 명령: 안 되는 까닭은 여기서 먼저 알려 주고, 되면 방장에게 보낸다 */
  do(n, ...a) {
    if (this.over || !this.on) return ''; let w = ''; if (n === 'train') w = this.canTrain(a[0], a[1]); else if (n === 'tierUp') w = this.canTier(a[0]); else if (n === 'research') w = this.canTech(a[0], a[1]); else if (n === 'build') w = this.canBuild(0, a[0]) || this.spot(0, a[0], a[1], a[2]); else if (n === 'power') w = !this.sides[0].vis[this.cell(a[1], a[2])] ? 'dark' : this.canPow(0, a[0]); if (w) return w;
    if (n === 'build') { const d = BLD[a[0]].n; if (this.flip) { a[1] = GX - d - a[1]; a[2] = GZ - d - a[2]; } } if (n === 'power' && this.flip) { a[1] = -a[1]; a[2] = -a[2]; }
    if (n === 'learn') { if (!this.learn(a[0], a[1])) return 'no'; } else if (n === 'auto') a[0].autoC = a[1]; else if (n === 'repeat') a[0].rep = a[1]; else if (n === 'form') this.sides[0].form = a[0]; else if (n === 'autoWork') this.sides[0].autoWork = a[0]; else if (n === 'fork') a[0].fk[a[1]] = a[2]; else if (n === 'rally') a[0].rally = { ...a[1] };
    this.send({ k: 'op', n, a: a.map(v => this.enc(v)) }); return ''; }
  enc(v) { if (v === null || v === undefined || typeof v !== 'object') return v ?? null; if (v.buffs) return { $u: v.id }; if (v.cap !== undefined && v.u !== undefined) return { $t: this.tm[v.i] }; if (v.left !== undefined && v.max !== undefined) return { $o: this.om[v.i] }; if (Array.isArray(v)) return v.map(x => this.enc(x)); const o = {}; for (const k in v) { if (v[k] === undefined || typeof v[k] === 'function') continue; o[k] = this.flip && (k === 'x' || k === 'z') ? r2(-v[k]) : typeof v[k] === 'number' ? r2(v[k]) : this.enc(v[k]); } return o; }
  /* 묶음 풀기 */
  feed(buf) {
    const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf), v = new DataView(a.buffer, a.byteOffset, a.byteLength); if (a[0] !== 0xF1) return; let p = 1; const u8 = () => a[p++], u16 = () => (p += 2, v.getUint16(p - 2)), i16 = () => (p += 2, v.getInt16(p - 2)), u24 = () => u8() << 16 | u16(); const F = { q: u16(), t: (p += 4, v.getFloat32(p - 4)), R: [], H: [], J: null }; const n = u16(), s = this.flip ? -1 : 1;
    for (let i = 0; i < n; i++) { const r = { id: u24(), k: u8() }; if (r.k & 1) { r.x = s * i16() / 600; r.z = s * i16() / 400; r.a = u8() / 256 * TAU + (this.flip ? Math.PI : 0); } if (r.k & 2) { r.hp = u16(); r.sh = u8(); } if (r.k & 4) r.st = u24(); if (r.k & 8) { r.an = u8(); r.at = u8() / 50; r.as = u8() / 50; } if (r.k & 16) { r.ck = u8(); r.ct = u8() / 50; } if (r.k & 32) r.bf = u8(); if (r.k & 64) r.v = u16(); F.R.push(r); }
    for (let i = u8(); i > 0; i--) { const x = s * i16() / 600, z = s * i16() / 400, y = u8() / 20 - 2, f = u8(); F.H.push({ k: 'hit', x, z, y, big: f & 1, stone: f & 2 }); } if (p < a.length) F.J = JSON.parse(new TextDecoder().decode(a.subarray(p)));
    const full = F.J && F.J.full; if (!full && (!this.on || F.q !== (this.seq + 1 & 65535))) { if (!this.ask || Date.now() - this.ask > 1500) { this.ask = Date.now(); this.send({ k: 'sync' }); } if (!this.on) return; } if (full) { this.ask = 0; this.trk.clear(); } this.seq = F.q;
    const now = Date.now(); if (this.last) this.gap = lerp(this.gap, clamp((now - this.last) / 1000, .05, .6), .08); this.last = now; this.ht = F.t; this.lag = lerp(this.lag, clamp(this.gap * 1.9, .2, .7), .05); if (!this.on || full && Math.abs(this.t - F.t) > 2) { this.on = 1; this.t = F.t - this.lag; }
    for (const r of F.R) if (r.k & 1) { let l = this.trk.get(r.id); if (!l) this.trk.set(r.id, l = []); const e = l[l.length - 1]; if (e && F.t - e.t > .3) l.push({ ...e, t: F.t - .125 }); l.push({ t: F.t, x: r.x, z: r.z, a: r.a }); if (l.length > 9) l.shift(); } this.Q.push(F); if (this.Q.length > 60) this.t = F.t - this.lag; }
  un(v) { if (v === null || typeof v !== 'object') return v; if ('$u' in v) return this.by.get(v.$u) || null; if ('$t' in v) return this.temples[this.tm[v.$t]]; if ('$o' in v) return this.ores[this.om[v.$o]]; if ('$q' in v) { const q = v.$q, s = this.flip ? -1 : 1; return { f: q.f, x: s * q.x, z: s * q.z, us: q.us.map(i => this.by.get(i)).filter(Boolean) }; } if (Array.isArray(v)) return v.map(x => this.un(x)); const o = {}; for (const k in v) { let x = this.un(v[k]); if (this.flip && typeof x === 'number') { if (/^(x|z|tx|tz|sx|sz)\d?$/.test(k)) x = -x; else if (k === 'a') x += Math.PI; else if (k === 'side' || k === 'old' || k === 'win') x = this.sd(x); } o[k] = x; } return o; }
  born(id, b, F) {
    const m = b.m, sd = this.sd(m.s); let u; if (b.c) { const n = BLD[b.t].n, ci = this.flip ? GX - n - b.c[0] : b.c[0], cj = this.flip ? GZ - n - b.c[1] : b.c[1]; u = this.mkBld(b.t, sd, ci, cj, 1); u.pray = b.T !== undefined ? [] : undefined; if (b.T !== undefined) { const T = this.temples[this.tm[b.T]]; T.u = u; u.temple = T; u.x = T.x; u.z = T.z; } }
    else { u = this.mk(b.t, sd, 0, 0); if (b.h) Object.assign(u, { hero: b.h, lv: 1, xp: 0, pts: 0, sk: [0, 0, 0], scd: [0, 0, 0], scdM: [1, 1, 1], relics: [], fk: [], busy: 0 }); } u.id = id; u.born = F.t - b.b; if (b.u) u.summoned = 1; this.by.set(id, u); this.setMeta(u, m); const l = this.trk.get(id); if (l && l.length && !u.still) { u.x = l[0].x; u.z = l[0].z; u.a = l[0].a; } return u; }
  setMeta(u, m) {
    for (const k in m) { const v = m[k]; switch (k) { case 's': u.side = this.sd(v); break; case 'o': u.own = v ?? undefined; break; case 'mx': u.max = v; break; case 'at': u.atk = v; break; case 'ar': u.arm = v; break; case 'si': u.sight = v; break; case 'sp': u.spd = v; break; case 'cd': u.cd = v; break; case 'rg': u.range = v; break; case 'lv': u.lv = v; break; case 'xp': u.xp = v; break; case 'pt': u.pts = v; break; case 'sk': u.sk = v.slice(); break; case 'fk': u.fk = v.map(x => x || undefined); break; case 'rl': u.relics = v; break; case 'ac': u.autoC = v || 0; break; case 'sc': u.scR = v; break;
      case 'q': u.q = (v || []).map(q => ({ type: q[0][0] === '#' ? undefined : q[0], up: q[0] === '#up' ? 1 : 0, tech: q[0][0] === '#' && q[0] !== '#up' ? q[0].slice(1) : undefined, hero: q[0].startsWith('hero_'), t: q[1], T: q[2], p: q[3], rev: q[4], fin: q[5] })); break; case 'rp': u.rep = v; break; case 'ra': u.rally = v ? { x: this.flip ? -v[0] : v[0], z: this.flip ? -v[1] : v[1] } : null; break; case 'w': u.wait = v || ''; break; case 'pr': u.pray = Array.from({ length: v || 0 }, () => 0); break; case 'sn': u.seenH = v; break; } } }
  apply(F) {
    const J = F.J || {}; if (J.full) { const keep = new Set(J.n.map(n => n[0])); for (const u of this.units) if (!keep.has(u.id)) this.gone(u); this.units = this.units.filter(u => keep.has(u.id)); for (const [id, b] of J.n) { const u = this.by.get(id); if (u) { this.setMeta(u, b.m); for (const k of ['o', 'rp', 'ra', 'q', 'ac']) if (!(k in b.m)) this.setMeta(u, { [k]: null }); } } }
    if (J.n) for (const [id, b] of J.n) if (!this.by.has(id)) this.born(id, b, F); if (J.m) for (const [id, m] of J.m) { const u = this.by.get(id); if (u) this.setMeta(u, m); }
    for (const r of F.R) { const u = this.by.get(r.id); if (!u) continue; if (r.k & 2) { if (r.hp < u.hp - .5 && !(J.full)) { u.flash = 1; u.hurtT = F.t; } u.hp = r.hp; u.sh = r.sh / 100 * u.max; }
      if (r.k & 4) { const s = r.st, b = i => s >> i & 1; u.mvB = b(0); u.work = b(1); u.praying = b(2); u.carry = b(3); if (b(4) && !u.dead) { u.dead = 1; u.deadT = 0; u.hp = 0; if (u.still) this.clear(u); } else if (!b(4) && u.dead) { u.dead = 0; u.deadT = 0; u.born = this.t; if (!this.units.includes(u)) this.units.push(u); } if (b(5) && !u.down) u.down = this.t; else if (!b(5)) u.down = 0; u.sleep = b(6); u.petr = b(7); u.giant = b(8); u.fmd = b(9); u.frow = b(10); u.hid = b(11); u.hi = b(12); u.ord = b(13) ? { k: b(14) ? 'gather' : b(15) ? 'hold' : b(19) ? 'build' : b(20) ? 'pray' : 'go' } : null; u.sq = s >> 16 & 7 ? { f: SQF[s >> 16 & 7] } : null; u.inv = b(21); }
      if (r.k & 8) { if (r.an !== (u.atkN || 0) % 256 || !u.atkN) u.atkT = r.at; u.atkN = r.an; u.atkS = r.as; } if (r.k & 16) { u.castK = r.ck > 1 ? 'ult' : 'cast'; u.castT = F.t - r.ct; } if (r.k & 32) u.buffs = Object.entries({ burn: 1, stun: 2, slow: 4, glow: 8, atk: 16, dr: 32 }).filter(([, b]) => r.bf & b).map(([k]) => ({ k, v: 1, t: 9 })); if (r.k & 32) u.chg = r.bf & 128 ? 1e9 : 0; if (r.k & 64) { if (u.still) u.pgT = r.v / 1000; else u.hop = r.v / 100; if (u.still && u.prog === 1 && u.pgT < 1 && F.t - u.born < 1.5) u.prog = u.pgT; if (J.full && u.still) u.prog = u.pgT; } }
    if (J.d) for (const id of J.d) { const u = this.by.get(id); if (u && !u.hero) { this.gone(u); this.units = this.units.filter(q => q !== u); } }
    if (J.s) for (const i in J.s) { const S = this.sides[this.sd(+i)], d = J.s[i]; if (d.pl) S.pl = d.pl; if (d.g) S.gR = d.g; if (d.f) S.fR = d.f; const k = S.pl.length > 1 ? Math.max(0, S.pl.indexOf(this.me_)) : 0; S.gold = (S.gR || [0])[k] ?? 0; S.faith = (S.fR || [0])[k] ?? 0; if (d.ti) S.tier = d.ti; if (d.pn !== undefined) S.popN = d.pn; if (d.pc !== undefined) S.popC = d.pc; if (d.pd) S.pdR = d.pd; if (d.od) S.order = d.od; if (d.h) S.hR = d.h; if (d.te) [S.tech.atk, S.tech.arm, S.tech.myst] = d.te; if (d.bt) [S.busyTech.atk, S.busyTech.arm, S.busyTech.myst] = d.bt; if (d.up !== undefined) S.upT = d.up; if (d.aw !== undefined) S.autoWork = !!d.aw; if (d.fm !== undefined) S.form = d.fm; if (d.ss) [S.stat.kill, S.stat.lost, S.stat.cap, S.stat.gold] = d.ss; } for (const S of this.sides) if (S.hR) S.heroes = S.hR.map(i => this.by.get(i)).filter(Boolean);
    if (J.t) for (const i in J.t) { const T = this.temples[this.tm[i]], [o, c, s, g] = J.t[i]; T.owner = this.sd(o); T.cap = c; T.capSide = this.sd(s); T.guard = g; } if (J.o) for (const i in J.o) { const o = this.ores[this.om[i]]; o.left = J.o[i]; if (o.left <= 0) this.map.pass[this.cell(o.x, o.z)] = this.map.base[this.cell(o.x, o.z)]; }
    if (J.g && this.st) this.st.set(J.g); for (const h of F.H) this.ev.push(h); if (J.e && !J.full) for (const e of J.e) { if (e.k === 'shot') { this.shotIn(e.p); continue; } const q = this.un(e); if (('u' in q && !q.u && e.u) || ('p' in q && !q.p)) continue; if (q.k === 'bank' && q.side !== 0) continue; this.ev.push(q); } if (J.over !== undefined && !this.over) this.over = { win: this.sd(J.over), t: this.t }; }
  shotIn([id, s, v, kind, spd, sx, sz, tx, tz, side, splash, line]) { const f = this.flip ? -1 : 1, src = this.by.get(s) || null, w = this.by.get(v) || null, p = { id, x: f * sx, z: f * sz, sx: f * sx, sz: f * sz, tx: f * tx, tz: f * tz, v: w, src, side: this.sd(side), kind, spd, splash, o: { line }, t: 0 }; p.sy = this.y(p.x, p.z) + (src && src.still ? src.bld === 'tower' ? 5.4 : 5 : src && src.fly ? 2.6 : src && src.d.big ? 2.8 : 1.3); p.D = Math.max(.5, hyp(p.tx - p.x, p.tz - p.z)); if (line) { p.tx = p.x + (p.tx - p.x) / p.D * line; p.tz = p.z + (p.tz - p.z) / p.D * line; p.D = line; p.v = null; } this.proj.push(p); this.ev.push({ k: 'shot', p }); }
  clear(u) { for (let j = u.cj; j < u.cj + u.n; j++) for (let i = u.ci; i < u.ci + u.n; i++) this.map.pass[j * GX + i] = this.map.base[j * GX + i]; }
  gone(u) { if (u.still && !u.dead) this.clear(u); if (!u.hero) { this.by.delete(u.id); this.trk.delete(u.id); } }
  step(dt) {
    if (!this.on) return; const want = this.ht - this.lag, d = want - this.t; this.t += d > 1.5 || d < -1.5 ? d : dt * clamp(1 + d * 1.2, .5, 1.6); while (this.Q.length && this.Q[0].t <= this.t + .001) { const F = this.Q.shift(); try { this.apply(F); } catch (e) { this.err = String(e && e.stack || e).slice(0, 400); this.send({ k: 'sync' }); } } const t = this.t;
    for (const u of this.units) { u.flash = Math.max(0, u.flash - dt * 6); u.atkT += dt; if (u.dead) { u.deadT = (u.deadT || 0) + dt; continue; } if (u.still) { if (u.pgT !== undefined) u.prog = u.pgT > u.prog ? Math.min(u.pgT, u.prog + dt * .6 + (u.pgT - u.prog) * dt * 4) : u.pgT; if (u.q[0]) u.q[0].t = clamp(u.q[0].fin - t, 0, u.q[0].T); continue; }
      u.move = lerp(u.move, u.mvB ? 1 : 0, Math.min(1, dt * 10)); const l = this.trk.get(u.id); if (l && l.length) { while (l.length > 1 && l[1].t <= t) l.shift(); const a = l[0], b = l[1]; if (!b || a.t >= t) { u.x = a.x; u.z = a.z; u.a = a.a; } else { const k = clamp((t - a.t) / (b.t - a.t || 1), 0, 1); if (hyp(b.x - a.x, b.z - a.z) > 12) { u.x = k < .5 ? a.x : b.x; u.z = k < .5 ? a.z : b.z; } else { u.x = lerp(a.x, b.x, k); u.z = lerp(a.z, b.z, k); } u.a = a.a + angD(b.a, a.a) * k; } }
      if (u.hero && u.scR) for (let i = 0; i < 3; i++) { const c = u.scR[i]; u.scd[i] = c ? Math.max(0, c[0] - t) : 0; if (c) u.scdM[i] = c[1]; } }
    this.units = this.units.filter(u => !u.dead || u.deadT <= (u.still ? 1.2 : 3)); for (const S of this.sides) if (S.pdR) for (let i = 0; i < 3; i++) S.pcd[i] = S.pdR[i] ? Math.max(0, S.pdR[i] - t) : 0;
    for (const p of this.proj) { p.t += dt; if (p.v && !p.v.dead) { p.tx = p.v.x; p.tz = p.v.z; } const dx = p.tx - p.x, dz = p.tz - p.z, q = hyp(dx, dz), s = p.spd * dt; if (q <= s + .25 || p.t > 4) { p.x = p.tx; p.z = p.tz; p.gone = 1; if (!p.o.line) this.ev.push({ k: 'phit', p }); } else { p.x += dx / q * s; p.z += dz / q * s; } } this.proj = this.proj.filter(p => !p.gone);
    this.hash(); const S = this.sides[0]; S.visT -= dt; if (S.visT <= 0) { S.visT = .25; this.seeFor(S); } }
}
/* 받는 쪽의 할 일 판 */
class StView {
  constructor(B, o) { this.B = B; this.o = o; this.d = o.d; this.vars = {}; this.holds = []; this.obj = []; this.g = null; }
  set(g) { this.g = g; Object.assign(this.vars, g.v); this.why = g.y || undefined; this.end = g.e || undefined; }
  now() { const g = this.g, B = this.B; if (!g || !g.t) return []; const k = Math.max(0, (B.sides[0].pl || []).indexOf(B.me_)); return [{ t: g.t, n: g.n ? () => g.n : null, bar: g.b ? () => g.b : null, time: g.tm, hr: g.hr || undefined, at: () => g.a && g.a[k] || null }]; }
  left() { return this.end === undefined ? null : Math.max(0, this.end - this.B.t); } mine() { return this.B.army(0).filter(u => !u.down); } resume() {} step() {} woke() {} died() {}
}
/* 방장 쪽: 친구가 보낸 명령의 표시를 진짜 병사와 신전으로 바꾼다 */
function opArgs(B, v, d = 0) { if (v === null || typeof v !== 'object') return v; if (d > 3) return null; if ('$u' in v) return B.units.find(u => u.id === v.$u) || null; if ('$t' in v) return B.temples[v.$t] || null; if ('$o' in v) return B.ores[v.$o] || null; if (Array.isArray(v)) return v.slice(0, 120).map(x => opArgs(B, x, d + 1)); const o = {}; for (const k of Object.keys(v).slice(0, 8)) if (k !== '__proto__') o[k] = opArgs(B, v[k], d + 1); return o; }
