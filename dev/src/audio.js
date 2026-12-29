/* ───────── 소리 ───────── */
const AU = {
  ctx: null, buf: {}, ld: {}, last: {}, vol: 1, mv: .55, cur: null, want: null, on: true,
  start() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); } catch (e) { return; } const c = this.ctx; this.out = c.createDynamicsCompressor(); this.out.threshold.value = -10; this.out.ratio.value = 4; this.out.connect(c.destination); this.sg = c.createGain(); this.sg.gain.value = .8; this.sg.connect(this.out); this.mg = c.createGain(); this.mg.gain.value = this.mv; this.mg.connect(this.out); this.apply(); this.get('sfx'); this.get(this.want || 'map'); },
  /* 소리 파일은 쓸 때 받는다. 받은 그대로 두었다가 틀 때만 풀어서, 곡이 많아도 자리를 적게 쓴다 */
  raw: {}, dc: {}, pos: {},
  get(k) { if (!this.ctx || this.ld[k] || !AUDIO.meta[k]) return; this.ld[k] = 1; fetch(ASSET(`audio/${k}.mp3`)).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(b => { this.raw[k] = b; if (k === 'sfx' || this.want === k) this.dec(k); }).catch(() => { this.ld[k] = 0; }); },
  dec(k) { if (this.buf[k] || this.dc[k] || !this.raw[k]) return; this.dc[k] = 1; const sfx = k === 'sfx', b = sfx ? this.raw[k] : this.raw[k].slice(0); if (sfx) delete this.raw[k]; new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no)).then(d => { this.dc[k] = 0; if (!sfx && this.want !== k) return; this.buf[k] = d; if (!sfx) this.music(k); }).catch(() => { this.dc[k] = 0; }); },
  apply() { if (this.ctx) { VO.stop(); this.mg.gain.cancelScheduledValues(0); this.sg.gain.value = this.on ? .8 * this.vol : 0; this.mg.gain.value = this.on ? this.mv : 0; } },
  /* 지금 곡이 몇 바퀴째인지 */
  played() { const o = this.cur; if (!o || !this.ctx || o.k !== this.want) return 0; const [a, b] = AUDIO.meta[o.k]; return (this.ctx.currentTime - o.t) / (b - a); },
  music(k) {
    this.want = k; if (!this.ctx) return; const o = this.cur; if (o && o.k === k) return; if (!this.buf[k]) { if (this.raw[k]) this.dec(k); else this.get(k); return; }
    const c = this.ctx, t = c.currentTime, m = AUDIO.meta[k]; if (o) { const [a, b] = AUDIO.meta[o.k]; let p = o.p + (t - o.t); if (p > b) p = a + (p - a) % (b - a); this.pos[o.k] = p; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .45); setTimeout(() => { try { o.s.stop(); o.s.disconnect(); o.g.disconnect(); } catch (e) {} if (!(this.cur && this.cur.k === o.k) && this.want !== o.k) delete this.buf[o.k]; }, 2600); }
    /* 평온한 곡은 멈춘 데서 이어 튼다 */
    const s = c.createBufferSource(), g = c.createGain(), res = (k === 'field' || k === 'sneak' || k === 'map') && this.pos[k], p = res || (m[2] ?? m[0]); s.buffer = this.buf[k]; s.loop = true; [s.loopStart, s.loopEnd] = m; g.gain.value = 0; g.gain.setTargetAtTime(1, t, res ? .9 : .25); s.connect(g); g.connect(this.mg); s.start(0, p); this.cur = { k, s, g, t, p };
  },
  play(n, v = 1, r = 1, pan = 0) { const c = this.ctx, b = this.buf.sfx, m = AUDIO.meta.sfx[n]; if (!c || !b || !m || !this.on || v < .02) return; const t = c.currentTime; if (t - (this.last[n] || -9) < (n.startsWith('clang') || n === 'stick' || n === 'shot' ? .055 : .09)) return; this.last[n] = t; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r * (1 + (Math.random() - .5) * .1); g.gain.value = v; let o = g; if (c.createStereoPanner && pan) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.8, .8); g.connect(p); o = p; } s.connect(g); o.connect(this.sg); s.start(t, m[0] + .025, m[1]); },
  at(n, x, z, v = 1, r = 1) { if (!vw || !vw.B) return; const dx = x - vw.c.x, dz = z - vw.c.z, d = hyp(dx, dz), R = vw.c.d * .62; if (d > R * 1.5) return; this.play(n, v * clamp(1.25 - d / R, .05, 1), r, dx / R * .8); },
};
