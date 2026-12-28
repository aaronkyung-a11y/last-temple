/* ───────── 전투 깊이: 화면 ───────── */
/* 대형 앞의 빛나는 줄: 어디가 앞인지, 얼마나 더 버티는지를 한 줄로 보인다 */
View.prototype.lines = function (cx, cz, vr, sel) {
  const N = 26; if (!this.ln) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const A = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; const p = A('i_p'), q = A('i_q'), c = A('i_c');
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: U.t }, vertexShader: 'attribute vec4 i_p,i_q,i_c;varying vec2 u;varying vec4 q,c;void main(){u=vec2(position.x+.5,position.z);q=i_q;c=i_c;float s=sin(i_p.w),k=cos(i_p.w);float X=position.x*i_q.x,Z=position.z*.95-u.x*(1.-u.x)*-1.1-.25;vec3 w=i_p.xyz+vec3(X*k+Z*s,0.,-X*s+Z*k);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec2 u;varying vec4 q,c;uniform float uT;void main(){float e=abs(u.x-.5)*2.;float in_=step(e,q.y);float ed=smoothstep(.5,.4,abs(u.y));float gp=step(.12,fract(u.x*q.x*.62+.06));vec3 col=mix(vec3(.04,.05,.12),c.rgb,in_);float a=ed*mix(.42,.95,in_)*mix(.45,1.,gp);col+=in_*smoothstep(.2,.0,abs(u.y+.12))*.35;if(q.y<.38)col=mix(col,vec3(1.,.95,.6),in_*(.5+.5*sin(uT*12.)));if(q.z>.5)a*=.72+.28*sin(uT*7.);gl_FragColor=vec4(col,a*c.a);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m); this.ln = { g, m, p, q, c }; }
  const L = this.ln, B = this.B, me = this.me; let n = 0; for (const q of B.squads) {
    if (n >= N || q.gone || q.free || q.s > 1 || !FORMS[q.f].bound || !q.L || !q.us.length || Math.abs(q.x - cx) > vr || Math.abs(q.z - cz) > vr * 1.3) continue; const own = q.s === me; if (!own && !q.us.some(u => u.vz_)) continue; const on = q.hot || q.mor < 99 || q === this.flq || sel && q.us.some(u => sel.has(u)); if (!on) { q.la = 0; continue; } q.la = Math.min(1, (q.la || 0) + .08);
    if (q.lw === undefined || q.ln_ !== q.us.length) { let w = 0; for (const p of q.L) w = Math.max(w, Math.abs(p[0])); q.lw = w * 2 + 1.5; q.ln_ = q.us.length; } const f = q.front + 1.15, x = q.x + Math.sin(q.fa) * f, z = q.z + Math.cos(q.fa) * f; q.mv = lerp(q.mv ?? 1, clamp(q.mor / 100, 0, 1), .15); _c.set(q === this.flq ? '#ffd84a' : own ? '#6df0c0' : '#ff7a4a'); L.p.setXYZW(n, x, Math.max(-.1, this.hAt(x, z)) + .26, z, q.fa); L.q.setXYZW(n, q.lw, q.mv, q === this.flq ? 1 : 0, 0); L.c.setXYZW(n, _c.r, _c.g, _c.b, q.la); n++; }
  L.g.instanceCount = n; L.m.visible = n > 0; if (n) L.p.needsUpdate = L.q.needsUpdate = L.c.needsUpdate = true;
  /* 숲에 숨은 우리 병사: 잎이 흔들린다 */
  if (this.frame % 14 === 0 && B.map.fo.length) for (const u of B.units) if (u.hid && u.side === me && !u.dead && Math.random() < .3) this.part(u.x + rand(-.5, .5), this.hAt(u.x, u.z) + 1.7, u.z + rand(-.3, .3), rand(-.5, .5), -.7, rand(-.2, .2), 1, .2, .12, '#9ad86a', { i: 3, add: 0 });
};
const DEPUI = {
  q: null, t: 0,
  /* 옆치기 단추: 칠 수 있을 때만 나온다 */
  hud() { const el = $('#flb'), B = G.B; if (!el) return; const now = performance.now(); if (now - this.t > 260) { this.t = now; const M = G.movable(), K = !TUT.on && !B.over && !(B.st && B.st.d.dodge) && !G.place && !G.aim && M.length > 4 && !M.some(u => u.flk) ? B.flankable(M, 0, 24) : null; this.q = K ? K.q : null; if (K && K.d < 19) this.once('flank'); }
    vw.flq = this.q; if (!this.q) { el.hidden = true; return; } if (el.hidden) { el.hidden = false; el.innerHTML = ic('encirclement') + '옆치기'; el.onclick = () => { const M = G.movable(); if (B.flank(M, 0)) { AU.play('horn', .5); this.q = null; this.t = performance.now() + 1500; HUD.up(1); } }; } },
  /* 처음 한 번만 알려 준다 */
  once(k, o) { if (TUT.on || G.tut === undefined || !G.B || G.B.over || G.B.demo) return; SET.lore = SET.lore || {}; if (SET.lore[k] || performance.now() < (this.lk || 0)) return; SET.lore[k] = 1; saveSet(); this.lk = performance.now() + 9000; this.say(k, 7600); },
  say(k, T = 4200) { HUD.tip(LORE[k]); clearTimeout(HUD.tipT); HUD.tipT = setTimeout(() => HUD.tip(), T); },
  /* 아무것도 고르지 않고 언덕이나 숲을 누르면 무엇인지 알려 준다 */
  ground(x, z) { const M = G.B.map; for (const [L, k] of [[M.hi, 'hill'], [M.fo, 'wood']]) if (L.some(s => hyp(s[0] - x, s[1] - z) < s[2] + 1)) { AU.play('tap', .4); this.say(k); return; } },
  event(e, see) {
    switch (e.k) {
      case 'ground': if (e.side === 0) { HUD.float(e.x, e.z, e.n === 'hill' ? '언덕 위 · 사거리 +' + DEP.far : '숨음', e.n === 'hill' ? '#ffe9a0' : '#a8e88a'); this.once(e.n); } return 1;
      case 'ambush': if (e.side === 0 || see(e.x, e.z)) { this.ft = performance.now(); HUD.float(e.x, e.z, '매복!', e.side === 0 ? '#a8ff7a' : '#ff8a6a'); AU.at('dash', e.x, e.z, .5, .9); vw.burst(e.x, vw.hAt(e.x, e.z) + 1.2, e.z, 12, ['#8cc45a', '#4f8a3c', '#d6f0a0'], { sp: 5, s: .32, life: .6, add: 0, i: 3 }); } return 1;
      case 'side': if (see(e.x, e.z) && performance.now() - (this.ft || 0) > 1100) HUD.float(e.x, e.z, e.sd > 1 ? '뒤를 쳤다' : '옆을 쳤다', e.q.s === 0 ? '#ff8a6a' : '#ffe07a'); return 1;
      case 'rout': if (e.side === 0 || see(e.x, e.z)) { HUD.float(e.x, e.z, '대형 붕괴', e.side === 0 ? '#ff6a5a' : '#ffd84a'); AU.at('crumble', e.x, e.z, .7, 1.15); vw.dust(e.x, e.z, 14, 2.6); vw.decal(1, e.x, e.z, 4.2, .8, e.side === 0 ? '#ff6a5a' : '#ffd84a'); for (const u of e.us) if (!u.dead) vw.part(u.x, vw.hAt(u.x, u.z) + 1.9, u.z, 0, 1.4, 0, .8, .5, .1, '#ffe07a', { i: 1 }); if (e.side === 0) HUD.toast('우리 대형이 무너졌다', 'red'); this.once('rout'); } return 1;
      case 'flank': return 1;
    } return 0; },
};
