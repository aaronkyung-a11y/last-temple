/* ───────── 목소리 ───────── */
/* voice/<이름>.mp3 와 길이 AUDIO.vo (tools/voice.py 가 만든다) */
const VO = {
  /* 영웅이 나올 때 한마디 */
  L: {
    achilles: '앞을 막는 자는 모두 벤다!', odysseus: '힘으로만 이기는 싸움은 없다.', diomedes: '상대가 신이라 해도 찌른다!', perseus: '메두사도 벤 칼이다. 덤벼!',
    theseus: '길은 내가 연다. 따라와!', bellerophon: '날아라, 페가수스!', orion: '내 화살보다 빠른 짐승은 없다.',
    thanatos: '이제 떠날 시간이다.', persephone: '꽃이 지면, 겨울이 와요.', charon: '뱃삯은 가져왔겠지.',
    hercules: '한꺼번에 덤벼라!', romulus: '늑대의 아들이 왔다!', aeneas: '트로이의 불은 꺼지지 않았다.',
    ariadne: '이 실을 놓지 마.', iolaus: '삼촌, 횃불은 제가 들게요!', hippolyta: '아마존은 물러서지 않는다!', orpheus: '이 노래가 끝날 때까지 들어 다오.',
    hector: '내가 서 있는 한 지나가지 못한다!', paris: '화살 하나면 충분하지.', typhon: '신들의 밤이 왔다!', cronus: '내 하늘을 돌려받겠다.',
  },
  /* 이야기를 고를 때 신의 한마디 */
  G: { athena: '열 해를 싸운 전쟁이다. 끝까지 들어라.', poseidon: '미궁에 들어간 내 아들의 이야기다.', hades: '저승에 걸어 들어온 산 자가 하나 있었지.', jupiter: '열두 과업을 해낸 내 아들의 이야기다.' },
  /* 싸우며 외치는 말: [가장 큰 기술 x_, 다른 기술 y_] */
  X: {
    achilles: ['내 분노를 받아라!', '어림없다!'], patroclus: ['내가 아킬레우스다!', '나를 따르라!'], odysseus: ['목마를 열어라!', '지금이다!'], diomedes: ['올림포스까지 밀어붙여라!', '비켜라!'],
    perseus: ['하늘에서 간다!', '받아라!'], theseus: ['땅이여, 울려라!', '간다!'], bellerophon: ['바람보다 빠르게!', '돌격!'], orion: ['별이여, 떨어져라!', '노렸다!'],
    thanatos: ['마지막 종이 울린다.', '잠들어라.'], persephone: ['봄이 돌아왔어요!', '피어나라!'], charon: ['나룻배가 들어온다!', '저리 가라!'],
    hercules: ['열두 과업의 힘이다!', '으랏차!'], romulus: ['여기에 로마를 세운다!', '물어라!'], aeneas: ['저 별이 우리를 이끈다!', '물러서라!'],
    ariadne: ['별의 관이여, 빛나라!', '이쪽이야!'], iolaus: ['불꽃아, 돌아라!', '뜨거울 걸요!'], hippolyta: ['아마존의 힘을 보아라!', '물리쳐라!'], orpheus: ['돌도 울린 노래다!', '들어 보아라.'],
    hector: ['트로이를 위하여!', '막아라!'], paris: ['아폴론의 화살이다!', '숨지 마라!'],
  },
  /* 신의 기적: 기적 → [파일, 말] */
  P: {
    spears: ['x_athena', '하늘의 창을 받아라!'], aegis: ['y_athena', '내 방패가 지킨다.'], tsunami: ['x_poseidon', '바다여, 삼켜라!'], quake: ['y_poseidon', '땅이여, 흔들려라!'],
    tartarus: ['x_hades', '타르타로스로 떨어져라.'], raise: ['y_hades', '일어나라.'], storm: ['x_jupiter', '하늘이 무너진다!'], bolt: ['y_jupiter', '벼락을 받아라!'],
  },
  /* 이야기 속 대사 가운데 목소리가 있는 것 */
  S: { '비켜라. 트로이 땅은 내가 먼저 밟는다!': 's_achilles', '아킬레우스, 성문 앞에서 그대의 운명이 기다린다.': 's_athena', '산 자가 내 궁전에 걸어 들어왔군. 이유를 말해라.': 's_hades' },
  buf: {}, n: 0, cur: null,
  /* 이야기 장면의 대사: voice/t_<장>.mp3 한 파일에 그 장의 말이 차례로 들어 있다. AUDIO.vs = {t_<장><a 앞|b 뒤>: [[시작, 길이], …]} */
  file(k) { return !this.has(k) ? k : k.startsWith('t_fin') ? 't_fin' : k.slice(0, -1); },
  has(k) { return k && AUDIO.vs && AUDIO.vs[k]; },
  len(k) { return AUDIO.vo[k] || 0; },
  get(k) {
    if (!AU.ctx || !AUDIO.vo[k] && !this.has(k)) return Promise.resolve(null);
    k = this.file(k); if (k.startsWith('t_')) for (const q in this.buf) if (q.startsWith('t_') && q !== k) delete this.buf[q]; /* 장의 목소리는 길어서 하나만 들고 있는다 */ return this.buf[k] = this.buf[k] || fetch(ASSET(`voice/${k}.mp3`)).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AU.ctx.decodeAudioData(b, ok, no))).catch(() => { delete this.buf[k]; return null; });
  },
  /* 늦게 받아지면 때를 놓친 것이니 틀지 않는다. 말하는 동안 음악을 낮춘다 */
  play(k, wait = 0, o = {}) {
    if (!SET.vo || !AU.on || !AU.ctx || !AUDIO.vo[k] && !o.cut) return; this.stop(); const n = this.n, t0 = performance.now(); this.want = [k, t0];
    this.get(k).then(b => {
      if (!b || n !== this.n || !AU.on || !SET.vo || performance.now() - t0 > (o.late || 1600)) return; const c = AU.ctx, t = c.currentTime + Math.max(0, wait - (performance.now() - t0) / 1000), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = o.vol || 1.15; s.connect(g); g.connect(AU.out); const L = o.cut ? o.cut[1] : b.duration; o.cut ? s.start(t, o.cut[0], L) : s.start(t);
      const m = AU.mg.gain; m.cancelScheduledValues(c.currentTime); m.setTargetAtTime(AU.mv * (o.duck || .4), t, .07); m.setTargetAtTime(AU.mv, t + L, .35); this.cur = { s, k }; s.onended = () => { if (this.cur && this.cur.s === s) this.cur = null; };
    });
  },
  stop() { this.n++; const o = this.cur; this.cur = null; if (o) try { o.s.stop(); } catch (e) {} if (AU.ctx) { const m = AU.mg.gain; m.cancelScheduledValues(AU.ctx.currentTime); m.setTargetAtTime(AU.on ? AU.mv : 0, AU.ctx.currentTime, .15); } },
  /* 외침: 다른 말이 나오는 중이면 하지 않고, 같은 말과 잇따른 말은 사이를 둔다. 큰 기술(x_)은 작은 외침(y_)을 끊고 나온다 */
  sh: {}, sT: -1e9,
  shout(k, x, z, gap, each) {
    const n = performance.now(), v = SET.spd || 1; if (!SET.vo || !AU.on || !AUDIO.vo[k] || (this.cur && !(k[0] === 'x' && this.cur.k.startsWith('y_'))) || CUT.on || n - this.sT < gap / v && !(k[0] === 'x' && this.sK === 'y') || n - (this.sh[k] ?? -1e9) < each / v || this.want && n - this.want[1] < 700) return false;
    this.sT = this.sh[k] = n; this.sK = k[0]; const far = vw && hyp(x - vw.c.x, z - vw.c.z) > vw.c.d * .75; this.play(k, 0, { late: 600, duck: .62, vol: far ? .5 : .95 }); return true;
  },
  /* 영웅이 기술을 쓸 때: 가장 큰 기술은 우리 편도 적도, 다른 기술은 우리 편만 가끔 */
  cast(u, ult, me) { const L = this.X[u.hero]; if (!L) return; if (ult) { if (this.shout('x_' + u.hero, u.x, u.z, 1600, 9000)) HUD.float(u.x, u.z, L[0], u.side === me ? '#ffe27a' : '#ff9d92'); } else if (u.side === me) this.shout('y_' + u.hero, u.x, u.z, 7000, 20000); },
  power(e, F) { const q = this.P[e.id]; if (q && F.powers.includes(e.id)) this.shout(q[0], e.x, e.z, 1200, 15000); },
  /* 싸움이 시작되면 나올 만한 외침을 미리 받아 둔다 */
  ready(B, more = []) { if (!SET.vo || !AU.on) return; const K = new Set(more); for (const S of B.sides) { (S.order || []).forEach(h => K.add(h)); S.heroes.forEach(h => K.add(h.hero)); } for (const h of K) { this.get('x_' + h); this.get('y_' + h); } for (const p of B.sides[0].F.powers) if (this.P[p]) this.get(this.P[p][0]); this.sh = {}; const id = this.chap(B); if (id && this.has(`t_${id}s`)) this.get(`t_${id}s`); },
  /* 방금 이 영웅의 이야기 대사가 시작됐으면 그 대사. 등장 한마디 대신 쓴다 */
  said(h) { const w = this.want; return w && w[0] === 's_' + h && performance.now() - w[1] < 1500 ? Object.keys(this.S).find(t => this.S[t] === w[0]) : ''; },
  /* 싸움 중의 대사: 그 장의 파일에 함께 들어 있다. AUDIO.vs.t_<장>s = {글의 지문: [시작, 길이]}. 말의 길이(초)를 돌려준다 */
  key(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); },
  chap(B) { return G.cfg && G.cfg.trial ? 'trial' : B && B.st && B.st.o.id; },
  battle(t) { const B = G.B, k = `t_${this.chap(B)}s`, m = this.has(k), c = m && m[this.key(t)]; if (c && SET.vo) { this.play(k, 0, { cut: c, late: 2200, duck: .55, vol: 1.05 }); return c[1]; } this.line(t); return 0; },
  /* 대사가 화면에 나올 때 */
  line(t) { const k = this.S[t]; if (k) this.play(k); else if (this.cur && /^s_|^t_.*s$/.test(this.cur.k)) this.stop(); },
  /* 이야기 장면의 i 번째 말. 처음 것은 파일이 다 오기를 조금 더 기다린다 */
  tale(k, i, t) { const L = this.has(k), c = L && L[i]; if (c && SET.vo) this.play(k, .12, { cut: c, late: i ? 2500 : 5000, duck: .5 }); else { this.stop(); this.line(t); } },
  /* 신의 이야기 고르기: 가운데 온 신이 한 번 말한다. 그림을 누르면 다시 말한다 */
  gods() {
    const H = $('.gods'); if (!H) return; const C = [...H.querySelectorAll('.god')], said = new Set(); let was = null, T = 0; Object.keys(this.G).forEach(f => this.get('g_' + f));
    const say = c => { const f = c.dataset.f; H.querySelectorAll('.vq').forEach(q => q.remove()); if (!this.G[f] || !SET.vo || !AU.on) { this.stop(); return; } const q = document.createElement('div'); q.className = 'vq'; q.innerHTML = `<span>${this.G[f]}</span>`; c.appendChild(q); fit(q.firstChild); this.play('g_' + f); setTimeout(() => q.classList.add('off'), this.len('g_' + f) * 1000 + 900); };
    const tick = () => { clearTimeout(T); T = setTimeout(() => { if (!H.isConnected) return; const m = H.scrollLeft + H.clientWidth / 2, c = C.reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - m) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - m) ? b : a), f = c.dataset.f; if (f === was) return; was = f; if (said.has(f)) { this.stop(); return; } said.add(f); say(c); }, 240); };
    H.addEventListener('scroll', tick, { passive: true }); C.forEach(c => { const p = c.querySelector('.pic'); if (p && this.G[c.dataset.f]) p.onclick = () => say(c); }); tick();
  },
};
