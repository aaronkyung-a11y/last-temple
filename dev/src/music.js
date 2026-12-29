/* ───────── 음악 고르기: 싸움터의 형편을 보고 곡을 바꾼다 ───────── */
const MUS = {
  /* 편마다의 싸움 노래 */
  TH: { athena: 'athena', poseidon: 'poseidon', hades: 'hades', jupiter: 'jupiter', olymp: 'jupiter', olymp3: 'athena', troy: 'war', crete: 'poseidon', rebel: 'war', bandit: 'war', amazon: 'war', thebes: 'war', beast: 'boss', dead: 'hades', titan: 'boss', gaia: 'hades' },
  /* 장마다 따로 정한 곡 [평온할 때, 싸울 때] */
  CH: { end1: ['title', 'jupiter'], end2: ['sneak', 'hades'], end3: ['sneak', ''], end4: ['field', 'war'], end5: ['final', 'final'], troy5: ['sneak', ''], sea3: ['sneak', ''] },
  END: ['cronus', 'g_cronus', 'typhB', 'g_typhon'], DARK: ['cave', 'gloom', 'night', 'deep'], on: 0,
  /* 싸움 화면으로 들어갈 때. 평온한 곡을 틀고 나머지는 미리 받아 둔다 */
  begin(cfg, B) {
    const st = B && B.st, id = cfg.story && cfg.story.id || st && st.id || '', C = this.CH[id] || [], h = cfg.sp === 'hunt' && st, f = i => this.TH[cfg.sides[i] && cfg.sides[i].f] || 'war', fin = h && st.d.cuts && st.d.cuts.includes('typhon');
    this.own = C[1] || (h ? fin ? 'final' : 'boss' : f(0)); this.foe = C[1] || (h ? this.own : f(1)); if (this.foe === this.own && !h && !C[1]) this.foe = 'war';
    this.calm = C[0] || (h ? this.own : this.DARK.includes(cfg.mood) ? 'sneak' : 'field'); this.calm2 = this.calm === 'field' ? 'map' : 0; this.heat = 0; this.cold = 0; this.t = 0; this.swT = 0; this.bs = 0; this.on = 1; AU.pos = {}; AU.music(this.calm); for (const k of new Set([this.own, this.foe])) AU.get(k);
  },
  /* 0.5초마다: 누가 다치고 있으면 싸움이다. 우두머리가 가까우면 우두머리 곡 */
  tick(now) {
    if (!this.on || now - this.t < 500) return; const dt = Math.min(1.5, (now - (this.t || now)) / 1000); this.t = now; const B = G.B; if (!B || B.over || G.st !== 'battle' || G.paused || TALK.L) return;
    let n = 0, x = 0, z = 0, boss = null; const hs = B.sides[0].heroes; for (const u of B.units) { const h = u._mh; u._mh = u.hp; if (u.dead) continue; const see = u.side === 0 || B.visible(0, u); if (h !== undefined && u.hp < h - .5 && see) { n++; x += u.x; z += u.z; } if (u.d && u.d.boss && u.side === 1 && see && !u.off && !u.sleep && hs.some(q => !q.dead && hyp(q.x - u.x, q.z - u.z) < 36)) boss = u; }
    if (n > 1) { this.heat += dt * Math.min(3, n / 2); this.cold = 0; } else { this.cold += dt; this.heat = Math.max(0, this.heat - dt * .5); }
    if (boss && (n || this.bs)) this.bs = 10; else this.bs = Math.max(0, this.bs - dt); const cur = AU.want, rest = cur === this.calm || cur === this.calm2, hot = !rest || this.calm === this.own; this.swT += dt;
    if (this.bs > 0) { const k = this.own === 'final' ? 'final' : boss && this.END.includes(boss.type) ? 'final' : this.bk || 'boss'; if (boss) this.bk = k; return this.to(k); } this.bk = 0;
    if (this.heat > 1.6 && n) { const cx = x / n, cz = z / n, T = B.temples.slice().sort((a, b) => hyp(a.x - cx, a.z - cz) - hyp(b.x - cx, b.z - cz))[0], near = T && hyp(T.x - cx, T.z - cz) < 24; let k = near ? T.god || (T.owner === 1 ? this.foe : this.own) : hot && cur !== 'boss' && cur !== 'final' && !rest ? cur : this.own;
      if (!near && AU.played() > 1.5 && k === cur) k = cur === this.own ? this.foe : this.own; /* 한 곡이 한 바퀴 반을 돌면 다른 곡으로 */
      if (!hot || rest || this.swT > 45) this.to(k); return; }
    if (!rest) { if (hot && this.cold > 9 && this.swT > 18) this.to(this.calm); } else if (this.calm2 && AU.played() > 1.9) this.to(cur === this.calm ? this.calm2 : this.calm); /* 평온이 길어지면 다른 평온한 곡으로 */
  },
  to(k) { if (AU.want === k) return; this.swT = 0; AU.music(k); },
  /* 이야기 장면이 끝나고 싸움으로 돌아올 때 */
  back() { AU.music(this.calm); this.heat = 0; this.swT = 0; },
  end(win) { this.on = 0; AU.music(win ? 'dawn' : 'tale'); },
  /* 이야기 그림에 붙은 곡 */
  SC: { typhon: 'boss', sinew: 'hades', etna: 'final', after: 'dawn', council: 'title' },
};
