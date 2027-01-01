/* ───────── 전투 깊이: 화면 ───────── */
/* 숲에 숨은 우리 병사: 잎이 흔들린다 */
View.prototype.woods = function () { const B = this.B, me = this.me; if (this.frame % 14 || !B.map.fo.length) return; for (const u of B.units) if (u.hid && u.side === me && !u.dead && Math.random() < .3) this.part(u.x + rand(-.5, .5), this.hAt(u.x, u.z) + 1.7, u.z + rand(-.3, .3), rand(-.5, .5), -.7, rand(-.2, .2), 1, .2, .12, '#9ad86a', { i: 3, add: 0 }); };
/* 신마다 다친 영웅을 회복시키는 방법 */
const HEALBY = { athena: '여사제와 올빼미의 지혜', poseidon: '네레이스와 솟는 샘', hades: '저승 사제와 스틱스의 안개', jupiter: '백인대장과 승리의 여신', thebes: '이올라오스와 승리의 여신' };
const DEPUI = {
  /* 처음 한 번만 알려 준다 */
  once(k, o) { if (TUT.on || G.tut === undefined || !G.B || G.B.over || G.B.demo) return; SET.lore = SET.lore || {}; if (SET.lore[k] || performance.now() < (this.lk || 0)) return; SET.lore[k] = 1; saveSet(); this.lk = performance.now() + 9000; this.say(k, 7600); },
  say(k, T = 4200) { HUD.tip(LORE[k]); clearTimeout(HUD.tipT); HUD.tipT = setTimeout(() => HUD.tip(), T); },
  /* 아무것도 고르지 않고 언덕이나 숲을 누르면 무엇인지 알려 준다 */
  ground(x, z) { const M = G.B.map; for (const [L, k] of [[M.hi, 'hill'], [M.fo, 'wood']]) if (L.some(s => hyp(s[0] - x, s[1] - z) < s[2] + 1)) { AU.play('tap', .4); this.say(k); return; } },
  event(e, see) {
    switch (e.k) {
      case 'hplow': if (e.side === vw.me) { const w = HEALBY[G.B.sides[vw.me].f]; if (w) LORE.heal[2] = `영웅은 저절로 회복하지 않는다. ${w}, 유물로 채운다`; this.once('heal'); } return 1;
      case 'ground': if (e.side === 0) { HUD.float(e.x, e.z, e.n === 'hill' ? '언덕 위 · 사거리 +' + DEP.far : '숨음', e.n === 'hill' ? '#ffe9a0' : '#a8e88a'); this.once(e.n); } return 1;
      case 'ambush': if (e.side === 0 || see(e.x, e.z)) { HUD.float(e.x, e.z, '매복!', e.side === 0 ? '#a8ff7a' : '#ff8a6a'); AU.at('dash', e.x, e.z, .5, .9); vw.burst(e.x, vw.hAt(e.x, e.z) + 1.2, e.z, 12, ['#8cc45a', '#4f8a3c', '#d6f0a0'], { sp: 5, s: .32, life: .6, add: 0, i: 3 }); } return 1;
    } return 0; },
};
