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
  /* 이야기 속 대사 가운데 목소리가 있는 것 */
  S: { '비켜라. 트로이 땅은 내가 먼저 밟는다!': 's_achilles', '아킬레우스, 성문 앞에서 그대의 운명이 기다린다.': 's_athena', '산 자가 내 궁전에 걸어 들어왔군. 이유를 말해라.': 's_hades' },
  buf: {}, n: 0, cur: null,
  len(k) { return AUDIO.vo[k] || 0; },
  get(k) {
    if (!AU.ctx || !AUDIO.vo[k]) return Promise.resolve(null);
    return this.buf[k] = this.buf[k] || fetch(ASSET(`voice/${k}.mp3`)).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AU.ctx.decodeAudioData(b, ok, no))).catch(() => { delete this.buf[k]; return null; });
  },
  /* 늦게 받아지면 때를 놓친 것이니 틀지 않는다. 말하는 동안 음악을 낮춘다 */
  play(k, wait = 0) {
    if (!SET.vo || !AU.on || !AU.ctx || !AUDIO.vo[k]) return; this.stop(); const n = this.n, t0 = performance.now(); this.want = [k, t0];
    this.get(k).then(b => {
      if (!b || n !== this.n || !AU.on || !SET.vo || performance.now() - t0 > 1600) return; const c = AU.ctx, t = c.currentTime + Math.max(0, wait - (performance.now() - t0) / 1000), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g); g.connect(AU.out); s.start(t);
      const m = AU.mg.gain; m.cancelScheduledValues(c.currentTime); m.setTargetAtTime(AU.mv * .4, t, .07); m.setTargetAtTime(AU.mv, t + b.duration, .35); this.cur = { s, k }; s.onended = () => { if (this.cur && this.cur.s === s) this.cur = null; };
    });
  },
  stop() { this.n++; const o = this.cur; this.cur = null; if (o) try { o.s.stop(); } catch (e) {} if (AU.ctx) { const m = AU.mg.gain; m.cancelScheduledValues(AU.ctx.currentTime); m.setTargetAtTime(AU.on ? AU.mv : 0, AU.ctx.currentTime, .15); } },
  /* 방금 이 영웅의 이야기 대사가 시작됐으면 그 대사. 등장 한마디 대신 쓴다 */
  said(h) { const w = this.want; return w && w[0] === 's_' + h && performance.now() - w[1] < 1500 ? Object.keys(this.S).find(t => this.S[t] === w[0]) : ''; },
  /* 대사가 화면에 나올 때 */
  line(t) { const k = this.S[t]; if (k) this.play(k); else if (this.cur && this.cur.k.startsWith('s_')) this.stop(); },
  /* 신의 이야기 고르기: 가운데 온 신이 한 번 말한다. 그림을 누르면 다시 말한다 */
  gods() {
    const H = $('.gods'); if (!H) return; const C = [...H.querySelectorAll('.god')], said = new Set(); let was = null, T = 0; Object.keys(this.G).forEach(f => this.get('g_' + f));
    const say = c => { const f = c.dataset.f; H.querySelectorAll('.vq').forEach(q => q.remove()); if (!this.G[f] || !SET.vo || !AU.on) { this.stop(); return; } const q = document.createElement('div'); q.className = 'vq'; q.innerHTML = `<span>${this.G[f]}</span>`; c.appendChild(q); fit(q.firstChild); this.play('g_' + f); setTimeout(() => q.classList.add('off'), this.len('g_' + f) * 1000 + 900); };
    const tick = () => { clearTimeout(T); T = setTimeout(() => { if (!H.isConnected) return; const m = H.scrollLeft + H.clientWidth / 2, c = C.reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - m) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - m) ? b : a), f = c.dataset.f; if (f === was) return; was = f; if (said.has(f)) { this.stop(); return; } said.add(f); say(c); }, 240); };
    H.addEventListener('scroll', tick, { passive: true }); C.forEach(c => { const p = c.querySelector('.pic'); if (p && this.G[c.dataset.f]) p.onclick = () => say(c); }); tick();
  },
};
