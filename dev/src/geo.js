/* ───────── 모양 만들기: 작은 도형을 색칠해 이어 붙인다 ───────── */
const V3 = THREE.Vector3, M4 = THREE.Matrix4, _q = new THREE.Quaternion(), _e = new THREE.Euler(), _q2 = new THREE.Quaternion(), _v2 = new THREE.Vector3(), _c = new THREE.Color();
const mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new M4().compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz));
const C = (h, k = 1) => { _c.set(h); return [_c.r * k, _c.g * k, _c.b * k]; }; // 선형 공간
class Kit {
  constructor() { this.P = []; this.N = []; this.K = []; this.V = []; this.R = []; this.T = []; this.I = []; this.base = null; }
  /* o: c 색, m 행렬, pv 회전축, rot [걷기, 공격, 날갯짓, 찌르기], tm 팀색 섞임, em 스스로 빛남, flat 각지게, ao [y0,y1,어둡기] */
  add(g, o = {}) {
    if (o.flat && g.index) g = g.toNonIndexed(); g = g.clone(); if (o.flat) g.computeVertexNormals(); let m = o.m || new M4(); if (this.base) m = new M4().multiplyMatrices(this.base, m); g.applyMatrix4(m); const det = m.determinant();
    const p = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3, c = C(o.c || '#fff'), pv0 = new V3(...(o.pv || [0, 0, 0])); if (this.base && !o.absPv) pv0.applyMatrix4(this.base); const rot = o.rot || [0, 0, 0, 0], ao = o.ao, col2 = o.c2 ? C(o.c2) : null; let y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.count; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); this.P.push(p.getX(i), y, p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); let k = 1; const t = (y - y0) / (y1 - y0 || 1); if (ao !== 0) k = lerp(1 - (ao || .28), 1.04, Math.min(1, t * 1.3)); k *= .93 + .1 * n.getY(i); const j = o.jit ? 1 + (Math.random() - .5) * o.jit : 1; const cc = col2 ? [lerp(c[0], col2[0], t), lerp(c[1], col2[1], t), lerp(c[2], col2[2], t)] : c; this.K.push(cc[0] * k * j, cc[1] * k * j, cc[2] * k * j); this.V.push(pv0.x, pv0.y, pv0.z); this.R.push(...rot); this.T.push(o.tm || 0, o.em || 0); }
    if (g.index) for (let i = 0; i < g.index.count; i += 3) { const a = g.index.getX(i) + b, d = g.index.getX(i + 1) + b, e = g.index.getX(i + 2) + b; det < 0 ? this.I.push(a, e, d) : this.I.push(a, d, e); } else for (let i = 0; i < p.count; i += 3) det < 0 ? this.I.push(b + i, b + i + 2, b + i + 1) : this.I.push(b + i, b + i + 1, b + i + 2);
    return this;
  }
  geo(anim = true) { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.P, 3)); g.setAttribute('normal', new F(this.N, 3)); g.setAttribute('color', new F(this.K, 3)); g.setAttribute('aTm', new F(this.T, 2)); if (anim) { g.setAttribute('aPiv', new F(this.V, 3)); g.setAttribute('aRot', new F(this.R, 4)); } g.setIndex(this.P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1)); return g; }
}
const _gc = {}; const GG = (k, f) => _gc[k] || (_gc[k] = f());
const box = (w, h, d) => GG(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (a, b, h, s = 8, o = false) => GG(`c${a},${b},${h},${s},${o}`, () => new THREE.CylinderGeometry(a, b, h, s, 1, o));
const sph = (r, w = 8, h = 6) => { w = Math.min(w, 11); h = Math.min(h, 7); return GG(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h)); };
const hemi = (r, w = 12, h = 6) => GG(`h${r},${w}`, () => new THREE.SphereGeometry(r, w, h, 0, TAU, 0, Math.PI / 2));
const cone = (r, h, s = 8) => GG(`k${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
const cap = (r, h, s = 7) => GG(`p${r},${h},${s}`, () => new THREE.CapsuleGeometry(r, h, 2, s));
const tor = (r, t, a = TAU, s = 12, q = 4) => GG(`t${r},${t},${a},${s},${q}`, () => new THREE.TorusGeometry(r, t, q, s, a));
const ico = (r, d = 0) => GG(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d));
const lathe = (pts, s = 12) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s);
const shape = (pts, d = .05) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, steps: 1 }); };
const BR = '#c98a3a', GOLD = '#f0bb45', IRON = '#aeb6bf', SKIN = '#d99a6c', LEA = '#7a4a2a', WOOD = '#8a5a30', BONE = '#d9cfae', DARK = '#2a2230';

function treeGeo(kind) { const k = new Kit(), R = rng(kind.length * 77 + 3); if (kind === 'cypress') { k.add(cyl(.1, .16, .8, 6), { c: '#6a4a30', m: mx(0, .4, 0) }); k.add(lathe([[0, 0], [.62, .5], [.74, 1.4], [.5, 3.2], [.2, 4.6], [0, 5.2]], 9), { c: '#1f4a34', c2: '#3c7a4a', jit: .22, m: mx(0, .4, 0), ao: .35 }); }
  if (kind === 'olive') { k.add(cyl(.12, .26, 1.1, 7), { c: '#7d6650', m: mx(0, .5, 0, .1, 0, .16), flat: 1 }); k.add(cyl(.08, .13, .8, 6), { c: '#7d6650', m: mx(.2, 1.2, .1, .4, 0, -.5) }); for (let i = 0; i < 6; i++) k.add(ico(.62 + R() * .3, 1), { c: '#6f8a5a', c2: '#a8bb86', jit: .16, m: mx((R() - .5) * 1.5, 1.7 + R() * .7, (R() - .5) * 1.4, R(), R(), 0, 1, .72, 1), ao: .4 }); }
  if (kind === 'pine') { k.add(cyl(.12, .2, 2.7, 7), { c: '#7d5236', m: mx(0, 1.3, 0, 0, 0, .06), flat: 1 }); for (let i = 0; i < 5; i++) k.add(ico(.9, 1), { c: '#2f5f38', c2: '#6a9a50', jit: .16, m: mx(Math.cos(i * 1.26) * .75 * (i ? 1 : 0), 2.9 + (i ? 0 : .28), Math.sin(i * 1.26) * .75 * (i ? 1 : 0), 0, i, 0, 1.05, .42, 1.05), ao: .4 }); }
  if (kind === 'dead') { k.add(cyl(.07, .2, 1.8, 6), { c: '#5d5250', m: mx(0, .9, 0, 0, 0, .1), flat: 1 }); for (let i = 0; i < 6; i++) k.add(cyl(.02, .07, 1, 5), { c: '#5d5250', m: mx(Math.cos(i * 1.1) * .32, 1.5 + i * .13, Math.sin(i * 1.1) * .32, Math.sin(i * 1.1) * .8, 0, -Math.cos(i * 1.1) * .8) }); }
  if (kind === 'bush') for (let i = 0; i < 4; i++) k.add(ico(.34, 1), { c: '#4f7a3c', c2: '#8fae58', jit: .2, m: mx((R() - .5) * .8, .2 + R() * .14, (R() - .5) * .8, 0, R() * 3, 0, 1, .75, 1) });
  if (kind === 'poppy') for (let i = 0; i < 7; i++) { const x = (R() - .5) * 1.3, z = (R() - .5) * 1.3; k.add(cyl(.012, .012, .3, 3), { c: '#6a8a40', m: mx(x, .15, z) }); k.add(sph(.075, 5, 4), { c: '#fff', tm: 1, em: .15, m: mx(x, .32, z, 0, 0, 0, 1, .65, 1), ao: 0 }); }
  if (kind === 'tuft') for (let i = 0; i < 6; i++) k.add(cone(.05, .42, 3), { c: '#8a9a48', c2: '#d6cf7a', m: mx((R() - .5) * .5, .18, (R() - .5) * .5, (R() - .5) * .7, 0, (R() - .5) * .7) });
  if (kind === 'fern') for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .12 + i * .05; k.add(cone(.09, .95 + R() * .35, 4), { c: '#2f6a36', c2: '#8cc45a', jit: .18, m: mx(Math.cos(a) * r, .42, Math.sin(a) * r, Math.sin(a) * .5, 0, -Math.cos(a) * .5) }); }
  if (kind === 'rock') { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position; const h = {}; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); h[q] = h[q] || .72 + R() * .5; p.setXYZ(i, p.getX(i) * h[q], p.getY(i) * h[q] * .8, p.getZ(i) * h[q]); } k.add(g, { c: '#7d7060', c2: '#b9ab92', flat: 1, m: mx(0, .3, 0) }); }
  if (kind === 'ruin') { k.add(new THREE.CylinderGeometry(.36, .42, 1.5, 12), { c: '#e6dcc6', flat: 1, m: mx(0, .75, 0) }); k.add(new THREE.CylinderGeometry(.33, .37, 1.4, 12), { c: '#ded2ba', flat: 1, m: mx(1.4, .36, .5, Math.PI / 2, 0, 1) }); k.add(box(1, .25, 1), { c: '#e6dcc6', m: mx(0, .1, 0) }); k.add(cyl(.55, .38, .25, 12), { c: '#e6dcc6', m: mx(-.9, .2, .8, .4) }); }
  return k.geo(false); }
