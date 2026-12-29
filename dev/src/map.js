/* ───────── 공통 함수와 전장 지도 (그림과 무관, node 에서도 돈다) ───────── */
const MW = 96, MH = 144, CELL = 2, GX = MW / CELL, GZ = MH / CELL;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sst = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const hyp = (x, z) => Math.sqrt(x * x + z * z);
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeNoise(seed) {
  const R = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = R();
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const g = (a, b) => P[((a & 255) << 8) | (b & 255)]; return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v) * 2 - 1; };
  return { n, f: (x, y, o = 4) => { let a = .5, s = 0, k = 1; for (let i = 0; i < o; i++) { s += a * n(x * k, y * k); a *= .5; k *= 2.03; } return s; } };
}
function segDist(px, pz, s) { const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz || 1, t = clamp(((px - s[0]) * dx + (pz - s[1]) * dz) / l, 0, 1); return hyp(px - s[0] - dx * t, pz - s[1] - dz * t); }

/* 지도 설계: 아래쪽 반만 적고 180도 돌려 맞은편을 만든다. mt=[x1,z1,x2,z2,반지름,높이] wt=[x1,z1,x2,z2,반지름] */
const HOME = 45;
const LAYOUT = {
  plain: { tp: [[-32, 28, 'satyr'], [32, 12, 'kentaur']], mid: 'minotaur', edge: 'mix',
    mt: [[-15, 21, -7, 18, 2.6, 7], [15, 25, 25, 27, 3, 7], [-47, 6, -40, 5, 4, 9], [12, 9, 15, 3, 2.2, 5]], wt: [], ford: [] },
  gorge: { tp: [[-32, 26, 'satyr'], [32, 16, 'gorgon']], mid: 'hydra', edge: 'mt',
    mt: [[-26, 43, -21, 38, 2.4, 8], [-13, 20, -10, 12, 3, 10], [12, 22, 20, 28, 3.2, 10], [-46, 8, -36, 4, 4, 11], [15, 6, 17, 0, 2.6, 8]], wt: [], ford: [] },
  strait: { tp: [[-32, 28, 'satyr'], [32, 24, 'kentaur']], mid: 'gorgon', edge: 'sea',
    mt: [[0, 21, 4, 20, 2.6, 6]], wt: [[-60, 7, -16, 12, 3.6], [16, 12, 60, 9, 3.6]], ford: [[-31, 11, 6.5], [30, 11, 6.5]] },
  /* 군도: 섬과 섬 사이를 얕은 물로 건넌다 */
  isles: { tp: [[-31, 27, 'satyr'], [31, 21, 'kentaur']], mid: 'gorgon', edge: 'sea', gr: { k: 'sand', t: [1.05, 1.01, .92], keep: .45 }, deco: ['olive', 'pine', 'olive'],
    mt: [[12, 26, 15, 29, 2.2, 6]], wt: [[-60, 9, -14, 12, 5.2], [-14, 12, 12, 12, 4.6], [12, 12, 60, 5, 5.2], [-13, 14, -14, 36, 3.2]], ford: [[-30, 10, 7.5], [0, 12, 7.5], [29, 8.5, 7.5], [-13, 25, 6]] },
  /* 설산: 가운데 신전을 바위가 둘러싸고 네 틈으로만 들어간다 */
  ridge: { tp: [[-32, 25, 'kentaur'], [32, 19, 'gorgon']], mid: 'hydra', edge: 'mt', gr: { k: 'snow', t: [1, 1, 1], keep: 0 }, deco: ['pine', 'rock', 'pine'],
    mt: [[-17, 8, -8, 13, 2.6, 10], [8, 14, 17, 9, 2.6, 10], [-46, 9, -38, 6, 3.6, 11], [-14, 27, -9, 31, 2.4, 8], [16, 30, 22, 33, 2.8, 9]], wt: [], ford: [] },
  /* 숲: 숨을 곳이 많다 */
  grove: { tp: [[-32, 23, 'satyr'], [32, 16, 'satyr']], mid: 'minotaur', edge: 'mix', deco: ['pine', 'olive', 'pine'],
    mt: [[-16, 27, -11, 30, 2.2, 6], [13, 28, 18, 25, 2.2, 6]], wt: [], ford: [] },
};
/* 이야기 싸움터(free): 맞은편을 만들지 않고 적은 대로 놓는다. T 신전, road 길, pr 놓인 것, flat 고른 땅, eg 네 가장자리 [종류, 안으로 들어온 만큼] */
function buildMap(kind, seed) {
  const L = LAYOUT[kind], N = makeNoise(seed), FR = L.free, mir = a => FR ? a || [] : a.concat(a.map(s => s.length > 4 ? [-s[0], -s[1], -s[2], -s[3], ...s.slice(4)] : [-s[0], -s[1], s[2]]));
  const mt = mir(L.mt), wt = mir(L.wt), fd = mir(L.ford), GD = typeof GROUND !== 'undefined' && GROUND[kind] || {}, hi = mir(GD.hi || []), fo = mir(GD.fo || []);
  const temples = FR ? L.T.map(t => ({ ...t })) : [{ x: 1, z: HOME, main: 1, own: 0 }, { x: -1, z: -HOME, main: 1, own: 1 }];
  if (!FR) { L.tp.forEach(t => { temples.push({ x: t[0], z: t[1], camp: t[2], own: -1 }, { x: -t[0], z: -t[1], camp: t[2], own: -1 }); }); temples.push({ x: 0, z: 0, camp: L.mid, own: -1, mid: 1 }); }
  const props = FR ? (L.pr || []).map(p => ({ ...p })) : [], flat = L.flat || [], wl = L.wl || [];
  // 금맥: 신전 뒤쪽(가장자리 쪽)에 활처럼
  const ores = []; temples.forEach((t, k) => { if (t.dry) return; const n = t.main ? 8 : t.mid ? 6 : 5, R = t.main ? 12.5 : 10, dir = t.od !== undefined ? t.od : t.main ? Math.atan2(t.z, 0) : t.mid ? 0 : Math.atan2(t.z * .6, t.x); for (let i = 0; i < n; i++) { let a = t.mid ? (i < 3 ? -.42 + i * .42 : Math.PI - .42 + (i - 3) * .42) : dir + (i - (n - 1) / 2) * (t.main ? .33 : .36); const q = i % 2 ? .6 : 0; ores.push({ x: Math.floor((t.x + Math.cos(a) * (R + q)) / 2) * 2 + 1, z: Math.floor((t.z + Math.sin(a) * (R + q)) / 2) * 2 + 1, temple: k, rich: t.mid ? 1 : 0 }); } });
  const roads = FR ? L.road || [] : [], T = temples, add = (a, b) => FR || roads.push([T[a].x, T[a].z, T[b].x, T[b].z]);
  add(0, 2); add(0, 4); add(1, 3); add(1, 5); add(2, 6); add(4, 6); add(3, 6); add(5, 6); add(2, 5); add(4, 3);
  const sn = (x, z, s, o) => (N.f(x * s + 40, z * s + 40, o) + N.f(-x * s + 40, -z * s + 40, o)) * .7;
  function height(x, z) {
    let h = .55 + sn(x, z, .055, 3) * 1.0, m = 0, w = 0; const j = sn(x, z, .13, 3);
    const ex = 48 - Math.abs(x), ez = 72 - Math.abs(z);
    const side = L.edge === 'sea' ? 1 : L.edge === 'mt' ? 0 : (x * (z || 1) < 0 ? 1 : 0), eb = Math.min(ex, ez) + j * 2.6;
    if (FR) for (const [k, d] of [['b', 72 - z], ['t', 72 + z], ['l', 48 + x], ['r', 48 - x]]) { const e = L.eg[k], q = d - e[1] + j * 2.6; if (e[0] === 'sea') w = Math.max(w, sst(4.6, .6, q)); else if (e[0] === 'mt') m = Math.max(m, sst(4.6, .4, q) * (8 + j * 6)); }
    else if (side) w = Math.max(w, sst(4.6, .6, eb)); else m = Math.max(m, sst(4.6, .4, eb) * (8 + j * 6));
    for (const s of mt) { const d = segDist(x, z, s) + j * 2; m = Math.max(m, sst(s[4] + 1.5, s[4] - 1.8, d) * s[5] * (.85 + sn(x, z, .2, 3) * .35)); }
    for (const s of wt) { const d = segDist(x, z, s) + j * 1.6; w = Math.max(w, sst(s[4] + 1.5, s[4] - 1.6, d)); }
    let f = 0; for (const s of fd) f = Math.max(f, sst(s[2] + 1, s[2] - 2, hyp(x - s[0], z - s[1]) + j));
    h = lerp(h, -3.1, w); if (f && h < -.32) h = lerp(h, -.32, f);
    let fl = 0; for (const t of temples) { const d = hyp(x - t.x, z - t.z), R = t.main ? 21 : 13; fl = Math.max(fl, sst(R + 4, R - 1, d)); } for (const q of flat) fl = Math.max(fl, sst(q[2] + 4, q[2] - 1, hyp(x - q[0], z - q[1]))); for (const p of props) if (p.b && !p.nf) fl = Math.max(fl, sst(4, 1, Math.max(Math.abs(x - p.x) - p.b[0], Math.abs(z - p.z) - p.b[1]))); if (L.even) fl = Math.max(fl, sst(L.even[1], L.even[1] - 4, Math.abs(z - (L.even[2] || 0))) * sst(L.even[0], L.even[0] - 4, Math.abs(x))); const eg = FR ? 1 : sst(1.5, 5, Math.min(ex, ez)); fl *= eg;
    h += m * (1 - fl) * .82 * (FR ? 1 : 1 - .75 * sst(56, 66, z)); let hl = 0; for (const s of hi) if (Math.abs(x - s[0]) < 9 && Math.abs(z - s[1]) < 9) hl = Math.max(hl, sst(s[2] + 2, s[2] + .1, hyp(x - s[0], z - s[1]) + j * .5)); return { h: lerp(h, 1.1, fl) + hl * HILL_H, m: m * (1 - fl), w: w * (1 - fl), f, hl };
  }
  const pass = new Uint8Array(GX * GZ);
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const x = -MW / 2 + (i + .5) * CELL, z = -MH / 2 + (j + .5) * CELL, q = height(x, z); pass[j * GX + i] = q.h > -.75 && q.m < 1.25 ? 1 : 0; if (pass[j * GX + i]) for (const p of props) if (p.b && Math.abs(x - p.x) < p.b[0] + .1 && Math.abs(z - p.z) < p.b[1] + .1) { pass[j * GX + i] = 0; break; } if (pass[j * GX + i]) for (const w of wl) if (Math.abs(x - w[0]) < w[2] / 2 && Math.abs(z - w[1]) < w[3] / 2) { pass[j * GX + i] = 0; break; } }
  return { hi, fo, props, wl, wlc: L.wlc, gr: L.gr, deco: L.deco, ghost: L.ghost, pave: L.pave || [], free: FR || 0, sand: L.sand, fires: L.fires || [], dirt: L.dirt || 0, kind, seed, temples, ores, roads, mt, wt, fd, height, base: pass, pass: pass.slice(), cost: new Uint8Array(GX * GZ), noise: N };
}
