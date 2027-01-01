/* ───────── 영웅 등장 컷인: 움직이는 2D 그림 ───────── */
/* cut/<영웅>.mp4 (소리 없음)와 첫 장면 cut/<영웅>.webp. 영상을 못 트는 기기에서는 첫 장면을 움직여 보인다 */
const CUT = {
  /* 영웅은 아니지만 등장 장면이 있는 것 */
  X: { minotaur: { name: '미노타우로스', sub: '미궁에 갇힌 황소 머리 거인', f: 'beast' }, lionN: { name: '네메아의 사자', sub: '칼도 화살도 들지 않는 가죽', f: 'beast' }, crab: { name: '반지를 삼킨 게', sub: '배 속에 미노스의 반지가 빛난다', f: 'poseidon' }, fury: { name: '복수의 세 자매', sub: '죄지은 자를 끝까지 쫓는 에리니스', f: 'hades' } },
  on: 0, V: {}, Q: [], T: 0,
  /* 싸움이 시작된 뒤 뒤에서 미리 받아 둔다 */
  async load(ids) { for (const h of new Set(ids.map(h => HEROES[h] && HEROES[h].look || h))) { if (this.V[h]) continue; const o = this.V[h] = {}; if (VO.L[h]) { VO.get(h); VO.get('s_' + h); } const im = new Image(); im.src = ASSET(`cut/${h}.webp`); o.im = im; try { const r = await fetch(ASSET(`cut/${h}.mp4`)); if (!r.ok) throw Error(h); const v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); v.load(); o.v = v; } catch (e) { o.v = null; } } },
  play(h, short) { if (!SET.cut || G.cfg && G.cfg.net) return false; if (this.on) { this.Q.push([h, short]); return true; }
    const H = HEROES[h] || this.X[h], F = FACTIONS[H.f], el = $('#cut'), h0 = h, o = this.V[h = H.look || h] || {}; this.on = 1; el.className = short ? 'sh' : ''; el.style.setProperty('--c', F.col); el.style.setProperty('--h', F.hi);
    const own = !short && VO.said(h0), lt = short ? '' : own || VO.L[h0] || ''; el.innerHTML = `<div class="ray"></div><div class="fr"><div class="im" style="background-image:url(${ASSET(`cut/${h}.webp`)})"></div><div class="fl2"></div></div><div class="nm2"><small>${H.sub}</small><b>${H.name}</b>${lt ? `<q>${lt}</q>` : ''}</div>`; el.hidden = false; const vl = lt ? VO.len(own ? 's_' + h0 : h0) : 0; if (lt) fit(el.querySelector('q')); if (lt && !own) VO.play(h0, .3);
    if (o.v) { const v = o.v, b = el.querySelector('.im'); try { v.currentTime = 0; } catch (e) {} v.playbackRate = short ? 1.35 : 1; b.appendChild(v); const p = v.play(); if (p) p.then(() => b.classList.add('mv')).catch(() => v.remove()); } AU.play('horn', .8); AU.play('dash', .9); clearTimeout(this.T); this.T = setTimeout(() => this.end(), short ? 1500 : Math.max(2700, Math.min(3700, vl * 1000 + 550))); el.onclick = () => { if (vl) VO.stop(); this.end(); }; return true; },
  end() { if (!this.on) return; clearTimeout(this.T); const el = $('#cut'); el.onclick = null; el.classList.add('out'); this.T = setTimeout(() => { const v = el.querySelector('video'); if (v) v.pause(); el.hidden = true; el.innerHTML = ''; this.on = 0; const n = this.Q.shift(); if (n) this.play(...n); }, 190); },
  stop() { VO.stop(); clearTimeout(this.T); this.Q = []; this.on = 0; const el = $('#cut'); el.hidden = true; el.innerHTML = ''; },
};
