/* ───────── 신의 축복: 시련에서 고르는 힘 (그림과 무관, node 에서도 돈다) ───────── */
const GODS = {
  zeus:    { name: '제우스', img: 'jupiter', w: '하늘과 벼락의 왕', kw: '벼락', c: '#ffd257', c2: '#7a1c24', say: '벼락을 견딜 수 있다면, 던질 수도 있겠지.' },
  posei:   { name: '포세이돈', img: 'poseidon', w: '바다와 지진의 신', kw: '물결', c: '#6ee7dc', c2: '#0b4a5c', say: '파도는 막는 것이 아니라 타는 것이다.' },
  hades:   { name: '하데스', img: 'hades', w: '저승의 왕', kw: '죽음', c: '#c79bff', c2: '#2a1552', say: '쓰러진 자도 쓸 데가 있지.' },
  athena:  { name: '아테나', img: 'athena', w: '지혜와 방패의 여신', kw: '방패', c: '#a9c4ff', c2: '#16296e', say: '이기는 싸움은 시작하기 전에 정해진다.' },
  ares:    { name: '아레스', img: 'ares', w: '전쟁의 신', kw: '피', c: '#ff8a6a', c2: '#5a1210', say: '생각은 이기고 나서 해라!' },
  artemis: { name: '아르테미스', img: 'artemis', w: '사냥과 달의 여신', kw: '화살', c: '#c9f0b8', c2: '#1c4030', say: '숨을 참고, 가장 약한 곳을 보아라.' },
  hermes:  { name: '헤르메스', img: 'hermes', w: '길과 장사와 도둑의 신', kw: '속도', c: '#8fe6ff', c2: '#0e4a66', say: '빠르면 맞을 일도 없어. 간단하지?' },
  heph:    { name: '헤파이스토스', img: 'hephaestus', w: '대장장이 신', kw: '불과 청동', c: '#ffb35c', c2: '#4a2010', say: '말은 필요 없다. 이걸 가져가라.' },
};
const GKEYS = Object.keys(GODS), RANK = ['보통', '귀한', '신화'], RCOL = ['#b9c6e8', '#ffd27a', '#ff9af0'];
const pc = x => Math.round(x * 100);
/* v 등급마다 세기. hit 때리기 전 피해 배수, on 평타가 맞은 뒤, def 맞을 때 배수, kill, cast, start, tick(1초마다), unit 능력치 */
const BLESS = {
  /* 제우스 */
  chain:  { g: 'zeus', n: '번지는 벼락', ic: 'lightning-tree', v: [.12, .17, .23], d: x => `평타가 ${pc(x)}% 확률로 벼락을 불러, 맞은 적과 곁의 둘을 때린다`, on(B, S, u, v, x) { if (Math.random() < x) { const L = B.foes(u.side, v.x, v.z, 5.5, { nobld: 1 }).filter(w => w !== v).slice(0, 2); B.blBolt(S, v, 34, u); for (const w of L) B.blBolt(S, w, 24, u); } } },
  skybolt:{ g: 'zeus', n: '천둥의 기술', ic: 'lightning-storm', v: [2, 3, 4], d: x => `영웅이 기술을 쓸 때마다 가까운 적 ${x}명에게 벼락이 떨어진다`, cast(B, S, u, i, x) { const L = B.foes(u.side, u.x, u.z, 13, { nobld: 1 }); for (let k = 0; k < x && L.length; k++) { const v = L.splice(Math.random() * L.length | 0, 1)[0]; B.zone({ dur: .15 + k * .14, end: B => { if (!v.dead) { B.blBolt(S, v, 62, u); B.buff(v, 'stun', 1, .4); } } }); } } },
  judge:  { g: 'zeus', n: '하늘의 심판', ic: 'thunder-struck', v: [.1, .14, .19], d: x => `체력이 ${pc(x)}% 아래로 떨어진 적은 벼락에 바로 쓰러진다. 우두머리는 빼고`, on(B, S, u, v, x) { if (!v.dead && !v.still && !v.d.boss && !v.hero && v.hp < v.max * x) { B.ev.push({ k: 'fx', n: 'bolt', x: v.x, z: v.z }); B.kill(v, u); } } },
  comrade:{ g: 'zeus', n: '전우의 함성', ic: 'thunderball', v: [.1, .16, .23], d: x => `모두의 공격 속도가 ${pc(x)}% 빨라진다`, unit(u, S, x) { u.cd /= 1 + x; } },
  cloud:  { g: 'zeus', n: '구름 갑옷', ic: 'lightning-shield', v: [.2, .3, .42], d: x => `싸움이 시작되면 모두가 체력의 ${pc(x)}%만큼 보호막을 25초 동안 두른다`, start(B, S, x) { for (const u of B.army(S.i)) B.buff(u, 'shield', u.max * x, 25); } },
  shock:  { g: 'zeus', n: '남은 전기', ic: 'electric', v: [.22, .34, .48], d: x => `벼락을 맞은 적은 5초 동안 피해를 ${pc(x)}% 더 받는다`, want: ['chain', 'skybolt'], hit: (B, S, u, v, x) => v.shock > B.t ? 1 + x : 1 },
  /* 포세이돈 */
  surf:   { g: 'posei', n: '밀려오는 파도', ic: 'big-wave', v: [13, 10, 7.5], d: x => `싸우는 동안 ${x}초마다 파도가 적을 덮쳐 다치게 하고 밀어낸다`, tick(B, S, x) { S.wv = (S.wv ?? 5) - 1; if (S.wv > 0) return; const H = B.blLead(S); if (!H) return; const a = B.aim(H, 14, 6, { nobld: 1 }); if (!a) return; S.wv = x; const l = Math.atan2(a.x - H.x, a.z - H.z); B.ev.push({ k: 'fx', n: 'tsunami', x: a.x - Math.sin(l) * 7, z: a.z - Math.cos(l) * 7, a: l, w: 4, L: 13, dur: 1, s: S.i }); B.zone({ dur: .5, end: B => { for (const v of B.foes(S.i, a.x, a.z, 6.5, { nobld: 1 })) { B.hurt(v, 58 * S.blK, H, { sk: 1, bl: 1 }); B.push(v, Math.sin(l), Math.cos(l), 1.6); B.buff(v, 'slow', .35, 3); } } }); } },
  wet:    { g: 'posei', n: '젖은 발목', ic: 'water-splash', v: [.22, .32, .42], d: x => `평타에 맞은 적이 1.8초 동안 ${pc(x)}% 느려진다`, on(B, S, u, v, x) { if (!v.still) B.buff(v, 'slow', x, 1.8); } },
  under:  { g: 'posei', n: '거센 물살', ic: 'wave-strike', v: [.2, .32, .45], d: x => `느려지거나 밀려난 적에게 주는 피해가 ${pc(x)}% 늘어난다`, want: ['wet', 'surf', 'quakec'], hit: (B, S, u, v, x) => v.sl0 < .99 || v.kt > 0 ? 1 + x : 1 },
  fount:  { g: 'posei', n: '샘솟는 물', ic: 'water-fountain', v: [3, 5, 8], d: x => `모두가 초당 체력 ${x}와 최대 체력의 ${(x * .12).toFixed(1)}%를 되찾는다`, tick(B, S, x) { for (const u of B.army(S.i)) if (u.hp < u.max) B.heal(u, x + u.max * x * .0012); } },
  quakec: { g: 'posei', n: '땅을 울리는 기술', ic: 'earth-crack', v: [52, 82, 118], d: x => `영웅이 기술을 쓰면 둘레 땅이 흔들려 ${x} 피해를 주고 느리게 한다`, cast(B, S, u, i, x) { B.ev.push({ k: 'fx', n: 'quake', x: u.x, z: u.z, r: 6.5 }); for (const v of B.foes(u.side, u.x, u.z, 6.5)) { B.hurt(v, x * S.blK, u, { sk: 1, bl: 1 }); B.buff(v, 'slow', .4, 2.5); } } },
  tide:   { g: 'posei', n: '바위 같은 바다', ic: 'trident', v: [.16, .24, .34], d: x => `곁에 적이 셋 넘게 몰린 아군은 받는 피해가 ${pc(x)}% 줄어든다`, def(B, S, v, src, x) { let n = 0; B.each(v.x, v.z, 4.5, w => { if (w.side !== v.side && w.side >= 0 && !w.still) n++; }); return n >= 3 ? 1 - x : 1; } },
  /* 하데스 */
  risen:  { g: 'hades', n: '일어나는 망자', ic: 'raise-zombie', v: [.18, .27, .38], d: x => `적이 쓰러지면 ${pc(x)}% 확률로 망자가 되어 30초 동안 우리 편에서 싸운다`, kill(B, S, u, v, x) { if (v.still || v.summoned || Math.random() > x || B.units.filter(q => q.blr && !q.dead).length > 9) return; const q = B.summon(S.i, 'shade', v.x, v.z, u && u.hero ? u : null, 30); q.blr = 1; q.max = q.hp *= S.blK; q.atk *= Math.sqrt(S.blK); } },
  pact:   { g: 'hades', n: '피의 계약', ic: 'bleeding-heart', v: [.06, .09, .13], d: x => `모두가 준 피해의 ${pc(x)}%만큼 체력을 되찾는다`, unit(u, S, x) { u.leech = (u.leech || 0) + x; } },
  scythe: { g: 'hades', n: '죽음의 낫', ic: 'scythe', v: [.25, .4, .58], d: x => `체력이 40% 아래인 적에게 주는 피해가 ${pc(x)}% 늘어난다`, hit: (B, S, u, v, x) => v.hp < v.max * .4 ? 1 + x : 1 },
  again:  { g: 'hades', n: '한 번 더', ic: 'life-in-the-balance', v: [.35, .55, .8], d: x => `싸움마다 한 번, 쓰러질 영웅이 체력 ${pc(x)}%로 버틴다`, save: 1 },
  shroud: { g: 'hades', n: '저승의 안개', ic: 'fog', v: [.12, .18, .26], d: x => `영웅 가까이 있는 적은 주는 피해가 ${pc(x)}% 줄어든다`, def(B, S, v, src, x) { return src && S.heroes.some(h => !h.dead && hyp(h.x - src.x, h.z - src.z) < 9) ? 1 - x : 1; } },
  toll:   { g: 'hades', n: '뱃삯', ic: 'coins', v: [4, 7, 11], d: x => `적 열을 쓰러뜨릴 때마다 은화 ${x}닢을 얻는다`, kill(B, S, u, v, x) { if (v.summoned) return; S.tl = (S.tl || 0) + 1; if (S.tl % 10 === 0) S.coin = (S.coin || 0) + x; } },
  /* 아테나 */
  aegis2: { g: 'athena', n: '아이기스의 그늘', ic: 'checked-shield', v: [.08, .13, .19], d: x => `모두가 받는 피해가 ${pc(x)}% 줄어든다`, def: (B, S, v, src, x) => 1 - x },
  ranks:  { g: 'athena', n: '흐트러지지 않는 줄', ic: 'shield-echoes', v: [.18, .28, .4], d: x => `대형을 이룬 병사가 주는 피해가 ${pc(x)}% 늘어난다`, hit: (B, S, u, v, x) => u.sq ? 1 + x : 1 },
  owlc:   { g: 'athena', n: '올빼미의 눈', ic: 'owl', v: [.12, .19, .27], d: x => `영웅 기술의 재사용 시간이 ${pc(x)}% 짧아진다`, unit(u, S, x) { if (u.hero) u.cdr = Math.max(.35, (u.cdr || 1) - x); } },
  ripos:  { g: 'athena', n: '되받아치기', ic: 'shield-reflect', v: [.3, .5, .75], d: x => `가까이서 맞으면 받은 피해의 ${pc(x)}%를 되돌려준다`, def(B, S, v, src, x, o, d) { if (src && !o.sk && !o.bl && !src.proj && !src.dead && src.hp && hyp(src.x - v.x, src.z - v.z) < 5) B.blLater.push([src, d * x * .6, v]); return 1; } },
  first:  { g: 'athena', n: '첫 수', ic: 'spears', v: [.4, .65, .95], d: x => `아직 다치지 않은 적에게 주는 피해가 ${pc(x)}% 늘어난다`, hit: (B, S, u, v, x) => v.hp > v.max * .92 ? 1 + x : 1 },
  guardn: { g: 'athena', n: '여신의 손길', ic: 'heart-shield', v: [40, 66, 100], d: x => `8초마다 가장 많이 다친 다섯이 ${x}의 보호막을 얻는다`, tick(B, S, x) { S.gd = (S.gd ?? 4) - 1; if (S.gd > 0) return; const L = B.army(S.i).filter(u => u.hp < u.max * .85).sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 5); if (!L.length) return; S.gd = 8; for (const u of L) { B.buff(u, 'shield', x * S.blK, 7); B.ev.push({ k: 'fx', n: 'heal', x: u.x, z: u.z, r: 1.6, c: '#a9c4ff' }); } } },
  /* 아레스 */
  bleed:  { g: 'ares', n: '피 냄새', ic: 'bloody-sword', v: [5, 8, 12], d: x => `평타에 맞은 적이 3초 동안 초당 ${x}씩 피를 흘린다`, on(B, S, u, v, x) { if (!v.still) B.buff(v, 'burn', x * S.blK, 3, u); } },
  frenzy: { g: 'ares', n: '전쟁의 광기', ic: 'angry-eyes', v: [.25, .4, .6], d: x => `체력이 절반 아래인 아군이 주는 피해가 ${pc(x)}% 늘어난다`, hit: (B, S, u, v, x) => u.max && u.hp < u.max * .5 ? 1 + x : 1 },
  slaught:{ g: 'ares', n: '멈추지 않는 학살', ic: 'skull-crossed-bones', v: [.01, .016, .024], d: x => `적을 쓰러뜨릴 때마다 그 싸움 동안 모두의 피해가 ${(x * 100).toFixed(1)}%씩 늘어난다. 서른 번까지`, hit: (B, S, u, v, x) => 1 + Math.min(30, S.stat.kill) * x },
  onrush: { g: 'ares', n: '돌격 명령', ic: 'sprint', v: [.3, .45, .65], d: x => `싸움이 시작되고 20초 동안 모두의 공격력이 ${pc(x)}% 늘어난다`, start(B, S, x) { for (const u of B.army(S.i)) { B.buff(u, 'atk', x, 20); B.buff(u, 'glow', 1, 6); } } },
  axed:   { g: 'ares', n: '도끼의 춤', ic: 'battered-axe', v: [.28, .42, .6], d: x => `가까이서 싸우는 모두의 평타가 둘레 적에게도 ${pc(x)}%만큼 들어간다`, unit(u, S, x) { if (!u.proj) u.cleave = Math.max(u.cleave || 0, x); } },
  champ:  { g: 'ares', n: '싸움꾼의 몸', ic: 'mailed-fist', v: [.14, .22, .33], d: x => `영웅의 체력과 공격력이 ${pc(x)}% 늘어난다`, unit(u, S, x) { if (u.hero) { u.max *= 1 + x; u.hp *= 1 + x; u.atk *= 1 + x; } } },
  /* 아르테미스 */
  crit:   { g: 'artemis', n: '급소', ic: 'bullseye', v: [.1, .15, .21], d: x => `평타가 ${pc(x)}% 확률로 급소를 찔러 두 배 반의 피해를 준다`, hit(B, S, u, v, x, o) { if (o.sk || Math.random() > x) return 1; B.ev.push({ k: 'crit', x: v.x, z: v.z }); return 2.5; } },
  twin:   { g: 'artemis', n: '은빛 두 발', ic: 'split-arrows', v: [.35, .55, .8], d: x => `멀리서 쏘는 병사와 영웅이 ${pc(x)}% 확률로 다른 적에게 한 발 더 쏜다`, on(B, S, u, v, x) { if (!u.proj || u.dead || Math.random() > x) return; const L = B.foes(u.side, u.x, u.z, u.range + 3).filter(w => w !== v); if (L.length) B.shoot(u, pick(L), 0, u.proj, { hit: (B, p) => { if (p.v && !p.v.dead) B.hurt(p.v, u.atk * .8, u, { bl: 1 }); } }); } },
  pack:   { g: 'artemis', n: '여신의 사냥개', ic: 'sniffing-dog', v: [2, 3, 4], d: x => `싸움마다 사냥개 ${x}마리가 함께한다`, start(B, S, x) { const H = B.army(S.i)[0]; if (H) for (let i = 0; i < x; i++) { const q = B.summon(S.i, 'hound', H.x + rand(-4, 4), H.z + 2 + rand(0, 3), null, 999); q.max = q.hp *= S.blK; q.atk *= Math.sqrt(S.blK); } } },
  prey2:  { g: 'artemis', n: '사냥꾼의 표적', ic: 'target-poster', v: [.18, .28, .4], d: x => `영웅에게 맞은 적은 6초 동안 모두에게서 피해를 ${pc(x)}% 더 받는다`, on(B, S, u, v) { if (u.hero) v.mrk = B.t + 6; }, hit: (B, S, u, v, x) => v.mrk > B.t ? 1 + x : 1 },
  moonb:  { g: 'artemis', n: '달빛 시위', ic: 'moon', v: [.12, .2, .3], d: x => `멀리서 쏘는 모두의 피해가 ${pc(x)}% 늘고 더 멀리 닿는다`, unit(u, S, x) { if (u.proj) { u.atk *= 1 + x; u.range += 1 + x * 4; } } },
  snaret: { g: 'artemis', n: '올무', ic: 'wolf-trap', v: [1.2, 1.7, 2.3], d: x => `6초마다 다가오는 적 셋의 발이 ${x}초 동안 묶인다`, tick(B, S, x) { S.sn = (S.sn ?? 3) - 1; if (S.sn > 0) return; const H = B.blLead(S); if (!H) return; const L = B.foes(S.i, H.x, H.z, 14, { nobld: 1 }).filter(v => !v.d.boss).sort((a, b) => hyp(a.x - H.x, a.z - H.z) - hyp(b.x - H.x, b.z - H.z)).slice(0, 3); if (!L.length) return; S.sn = 6; for (const v of L) { B.buff(v, 'stun', 1, x); B.ev.push({ k: 'fx', n: 'ring', x: v.x, z: v.z, r: 1.6, c: '#c9f0b8' }); } } },
  /* 헤르메스 */
  wings:  { g: 'hermes', n: '날개 달린 신', ic: 'winged-leg', v: [.12, .19, .28], d: x => `모두의 이동 속도가 ${pc(x)}% 빨라진다`, unit(u, S, x) { u.spd *= 1 + x; } },
  quick:  { g: 'hermes', n: '빠른 손', ic: 'feathered-wing', v: [.2, .32, .48], d: x => `영웅의 공격 속도가 ${pc(x)}% 빨라진다`, unit(u, S, x) { if (u.hero) u.cd /= 1 + x; } },
  purse:  { g: 'hermes', n: '두둑한 주머니', ic: 'knapsack', v: [.35, .55, .85], d: x => `싸움에서 이겨 얻는 은화가 ${pc(x)}% 늘어난다`, coin: 1 },
  dodge2: { g: 'hermes', n: '잽싼 몸', ic: 'dodging', v: [.08, .12, .18], d: x => `모두가 ${pc(x)}% 확률로 공격을 피한다`, def(B, S, v, src, x, o) { return src && !o.bl && Math.random() < x ? 0 : 1; } },
  herald: { g: 'hermes', n: '전령', ic: 'hunting-horn', v: [3, 4, 6], d: x => `싸움이 시작되고 15초 뒤 지원군 ${x}명이 달려와 그 싸움을 돕는다`, start(B, S, x) { B.zone({ dur: 15, end: B => { const H = B.blLead(S); if (!H || B.over) return; const k = START_ARMY[S.f] ? Object.keys(START_ARMY[S.f])[0] : 'hoplite', [hx, hz] = B.st ? B.near(...B.st.home) : [H.x, H.z + 6]; for (let i = 0; i < x; i++) { const q = B.summon(S.i, k, hx + rand(-3, 3), hz + rand(-2, 2), null, 999); q.ord = { k: 'amove', x: H.x, z: H.z, gx: H.x, gz: H.z, t: 0, spd: 0 }; } B.ev.push({ k: 'aid', t: '헤르메스의 전령이 지원군을 데려왔다' }); } }); } },
  echo2:  { g: 'hermes', n: '두 번 걸기', ic: 'infinity', v: [.2, .3, .43], d: x => `영웅이 기술을 쓸 때 ${pc(x)}% 확률로 바로 다시 쓸 수 있다`, cast(B, S, u, i, x) { if (Math.random() < x) { u.scd[i] = .5; B.ev.push({ k: 'fx', n: 'ring', x: u.x, z: u.z, r: 2.4, c: '#8fe6ff' }); } } },
  /* 헤파이스토스 */
  edge2:  { g: 'heph', n: '달군 날', ic: 'sword-smithing', v: [.1, .16, .24], d: x => `모두의 공격력이 ${pc(x)}% 늘어난다`, unit(u, S, x) { u.atk *= 1 + x; } },
  plate:  { g: 'heph', n: '청동 갑옷', ic: 'breastplate', v: [1.5, 2.5, 4], d: x => `모두의 방어가 ${x} 늘어난다`, unit(u, S, x) { u.arm += x; } },
  hammer2:{ g: 'heph', n: '망치질', ic: 'flat-hammer', v: [42, 68, 100], d: x => `영웅의 네 번째 평타마다 땅을 내리쳐 둘레에 ${x} 피해를 준다`, on(B, S, u, v, x) { if (!u.hero) return; u.hmr = (u.hmr || 0) + 1; if (u.hmr % 4) return; B.ev.push({ k: 'fx', n: 'slam', x: v.x, z: v.z, r: 3.8, c: '#ffb35c' }); for (const w of B.foes(u.side, v.x, v.z, 3.8)) B.hurt(w, x * S.blK, u, { sk: 1, bl: 1 }); } },
  colos:  { g: 'heph', n: '살아 있는 청동', ic: 'robot-golem', v: [.45, .65, .95], d: x => `싸움마다 청동 거인 탈로스가 함께한다. 본디 힘의 ${pc(x)}%로 싸운다`, start(B, S, x) { const H = B.army(S.i)[0]; if (!H) return; const q = B.summon(S.i, 'talos', H.x, H.z + 3, null, 999); q.max = q.hp *= x * S.blK; q.atk *= x * Math.sqrt(S.blK); } },
  embers: { g: 'heph', n: '불타는 자리', ic: 'fire-zone', v: [18, 28, 42], d: x => `영웅이 기술을 쓴 자리에 불이 남아 5초 동안 초당 ${x} 피해를 준다`, cast(B, S, u, i, x) { const a = B.aim(u, 9, 3.6, { nobld: 1 }) || u, X = a.x, Z = a.z; B.zone({ x: X, z: Z, dur: 5, every: .5, pulse: (B, z) => { if ((z.n = (z.n || 0) + 1) % 2) B.ev.push({ k: 'fx', n: 'fire', x: X, z: Z, r: 3.4 }); for (const v of B.foes(S.i, X, Z, 3.8)) B.hurt(v, x * .5 * S.blK, u, { sk: 1, bl: 1 }); } }); } },
  temper: { g: 'heph', n: '담금질', ic: 'anvil-impact', v: [.12, .19, .28], d: x => `모두의 체력이 ${pc(x)}% 늘어난다`, unit(u, S, x) { u.max *= 1 + x; u.hp *= 1 + x; } },
  /* 두 신이 함께 내리는 축복 */
  tempest:{ g: 'zeus', g2: 'posei', n: '폭풍우', ic: 'lightning-helix', v: [1], d: () => '벼락을 맞은 적이 밀려나고, 느려진 적에게 떨어지는 벼락은 피해가 두 배가 된다', want: ['chain', 'skybolt'] },
  sunken: { g: 'posei', g2: 'hades', n: '가라앉은 자들', ic: 'drowning', v: [70], d: x => `느려진 적이 쓰러지면 물기둥이 솟아 둘레에 ${x} 피해를 준다`, kill(B, S, u, v, x) { if (v.still || !(v.sl0 < .99)) return; B.ev.push({ k: 'fx', n: 'slam', x: v.x, z: v.z, r: 4, c: '#6ee7dc' }); for (const w of B.foes(S.i, v.x, v.z, 4)) B.blLater.push([w, x * S.blK, u]); } },
  coldh:  { g: 'hades', g2: 'artemis', n: '저승의 사냥', ic: 'wolf-howl', v: [.16], d: x => `적이 쓰러지면 ${pc(x)}% 확률로 저승의 늑대가 나타나 30초 동안 사냥한다`, kill(B, S, u, v, x) { if (v.still || v.summoned || Math.random() > x || B.units.filter(q => q.blw && !q.dead).length > 5) return; const q = B.summon(S.i, 'wolf', v.x, v.z, null, 30); q.blw = 1; q.max = q.hp *= S.blK; q.atk *= Math.sqrt(S.blK); } },
  bulw2:  { g: 'athena', g2: 'heph', n: '무너지지 않는 벽', ic: 'stone-wall', v: [.38], d: x => `체력이 절반 아래인 아군은 받는 피해가 ${pc(x)}% 줄어든다`, def: (B, S, v, src, x) => v.hp < v.max * .5 ? 1 - x : 1 },
  bloodr: { g: 'ares', g2: 'hermes', n: '피의 질주', ic: 'run', v: [.6], d: x => `적을 쓰러뜨린 이는 6초 동안 공격 속도가 ${pc(x)}% 빨라진다`, kill(B, S, u, v, x) { if (u && !u.dead && u.buffs) { B.buff(u, 'haste', x, 6); B.buff(u, 'glow', 1, 2); } } },
  olymp:  { g: 'zeus', g2: 'athena', n: '올림포스의 왕관', ic: 'laurel-crown', v: [.3], d: x => `영웅의 기술 피해가 ${pc(x)}% 늘고 재사용 시간이 15% 짧아진다`, unit(u, S, x) { if (u.hero) { u.sp *= 1 + x; u.cdr = Math.max(.35, (u.cdr || 1) - .15); } } },
  warfire:{ g: 'ares', g2: 'heph', n: '전쟁의 화로', ic: 'flame-spin', v: [.35], d: x => `피 흘리거나 불타는 적에게 주는 피해가 ${pc(x)}% 늘어난다`, want: ['bleed', 'embers'], hit: (B, S, u, v, x) => v.buffs && v.buffs.some(b => b.k === 'burn') ? 1 + x : 1 },
  moonrun:{ g: 'artemis', g2: 'hermes', n: '달빛 사냥길', ic: 'arrow-flights', v: [1], d: () => '적을 쓰러뜨리면 그 자리에서 바로 다음 공격을 하고, 체력을 40 되찾는다', kill(B, S, u) { if (u && !u.dead && u.cdT !== undefined) { u.cdT = 0; B.heal(u, 40); } } },
};
const BLKEYS = Object.keys(BLESS), DUO = BLKEYS.filter(k => BLESS[k].g2);
/* 처음 거느리는 병사 */
const START_ARMY = { athena: { hoplite: 6, toxotes: 4 }, poseidon: { triton: 7, harpooner: 4 }, hades: { shade: 7, bonebow: 5 }, jupiter: { legion: 6, pilum: 4 }, troy: { tspear: 6, tbow: 4 }, amazon: { zaxe: 6, zbow: 4 } };
/* 고른 축복을 쓰임새별로 묶는다 */
function blessBook(o, k = 1) { const L = { hit: [], on: [], def: [], kill: [], cast: [], start: [], tick: [], unit: [], ids: o, k }; for (const id in o) { const b = BLESS[id]; if (!b) continue; const x = b.v[Math.min(o[id], b.v.length) - 1]; for (const h of ['hit', 'on', 'def', 'kill', 'cast', 'start', 'tick', 'unit']) if (b[h]) L[h].push([b[h], x]); if (b.save) L.save = x; if (b.coin) L.coin = x; } return L; }
Object.assign(Battle.prototype, {
  blLater: null,
  blLead(S) { return S.heroes.find(h => !h.dead) || this.army(S.i)[0]; },
  blBolt(S, v, n, u) { if (v.dead) return; const T = S.bl.ids; let d = n * S.blK; this.ev.push({ k: 'fx', n: 'bolt', x: v.x, z: v.z }); if (T.tempest) { if (v.sl0 < .99) d *= 2; if (u) this.push(v, v.x - u.x, v.z - u.z, 1); } if (T.shock) v.shock = this.t + 5; this.hurt(v, d, u, { sk: 1, bl: 1 }); },
  blHit(S, u, v, d, o) { for (const [f, x] of S.bl.hit) d *= f(this, S, u, v, x, o); return d; },
  blDef(S, v, src, d, o) { for (const [f, x] of S.bl.def) d *= f(this, S, v, src, x, o, d); return d; },
  blOn(S, u, v) { for (const [f, x] of S.bl.on) { if (v.dead) return; f(this, S, u, v, x); } },
  blKill(S, u, v) { for (const [f, x] of S.bl.kill) f(this, S, u, v, x); },
  blCast(S, u, i) { for (const [f, x] of S.bl.cast) f(this, S, u, i, x); },
  blUnit(u, S) { for (const [f, x] of S.bl.unit) f(u, S, x); },
  blStart(S) { this.hash(); for (const [f, x] of S.bl.start) f(this, S, x); },
  blStep(S, dt) { S.blT = (S.blT ?? 1) - dt; const Q = this.blLater; if (Q.length) { this.blLater = []; for (const [w, n, u] of Q) if (!w.dead) this.hurt(w, n, u, { sk: 1, bl: 1 }); } if (S.blT > 0) return; S.blT += 1; for (const [f, x] of S.bl.tick) f(this, S, x); },
});
