/* ───────── 세 이야기에 나오는 진영, 병사, 영웅, 건물 ───────── */
/* 같은 몸에 옷 색만 다른 병사. 첫 글자로 구별한다. as 는 건물을 빌려 쓰는 신 */
const TINT = { t_: 'troy', k_: 'crete', r_: 'rebel', z_: 'amazon', h_: 'thebes', p_: 'poseidon', e_: 'gaia' };
const mdl = n => (TINT[n.slice(0, 2)] ? n.slice(2) : n).split('~')[0]; /* ~ 뒤는 같은 몸에 다른 무기 */
FACTIONS.troy.as = 'athena';
const mkF = (id, o) => { FACTIONS[id] = { id, wk: 'worker', as: 'athena', form: 'phalanx', units: [], powers: ['hymn', 'plague', 'sunfall'], heroes: [], temple: 'greek', trait: '', traitDesc: '', line: '', fire: '#ffb04a', gold: '#ffd98a', ...o }; };
mkF('crete', { god: '미노스', name: '크레타', land: '크레타', col: '#a02c5c', hi: '#ff9ec4', icon: 'battered-axe' });
mkF('rebel', { god: '팔라스의 아들들', name: '반란군', land: '아티카', col: '#b8862a', hi: '#ffe09a', icon: 'crossed-swords' });
mkF('bandit', { god: '산적', name: '산적', land: '산길', col: '#a8603a', hi: '#ffc9a0', icon: 'wood-club' });
mkF('amazon', { god: '아레스', name: '아마존', land: '테르모돈', col: '#2f8f4e', hi: '#a8f0b4', icon: 'battered-axe', heroes: ['hippolyta'] });
mkF('thebes', { god: '제우스', name: '테바이 사람들', land: '테바이', col: '#c42f2a', hi: '#ffb199', fire: '#ff9a3c', gold: '#ffd257', icon: 'eagle-emblem', line: '벼락을 쥔 하늘의 왕', trait: '전우', traitDesc: '여섯이 모이면 팔랑크스 대형', powers: ['bolt', 'victoria', 'storm'], heroes: ['hercules'] });
mkF('beast', { god: '괴물', name: '괴물', land: '들판', col: '#a33b2f', hi: '#ffb0a0', icon: 'lion' });
mkF('dead', { god: '저승', name: '죽은 자들', land: '저승', as: 'hades', wk: 'gravekeeper', col: '#a33b5c', hi: '#ff9ec0', fire: '#7dffb4', icon: 'crowned-skull', form: 'swarm', temple: 'dark' });
/* 트로이 병종을 본으로 다른 도시의 병종을 만든다 */
const CITY = { k: ['크레타', 'crete'], r: ['반란군', 'rebel'], h: ['테바이', 'thebes'] };
for (const c in CITY) { const [n, f] = CITY[c], L = []; for (const [k, a, b, m] of [['spear', '창병', 'tspear', 'hoplite'], ['bow', '궁수', 'tbow', 'toxotes'], ['guard', '정예병', 'tguard', 'spartan'], ['horse', '기병', 'thorse', 'hippeus'], ['stone', '투석기', 'tstone', 'catapult'], ['talos', '청동 거인', 'ttalos', 'talos']]) { UNITS[c + k] = { ...UNITS[b], name: `${n} ${a}`, sn: a, model: `${c}_${m}`, d: UNITS[b].d.replace(/트로이|헥토르가 가려 뽑은 |성벽 위에서 /g, '').replace(/^를 지키는/, '도시를 지키는').trim() }; L.push(c + k); } FACTIONS[f].units = L; }
UNITS.kspear.d = '크레타 왕을 섬기는 창병'; UNITS.rspear.d = '왕의 자리를 노리는 창병'; UNITS.hspear.d = '헤라클레스의 고향 테바이에서 온 창병'; UNITS.kbow.d = '활 솜씨로 이름난 크레타 궁수'; UNITS.rbow.d = '반란군의 궁수'; UNITS.hbow.d = '테바이의 궁수'; UNITS.khorse.d = UNITS.rhorse.d = UNITS.hhorse.d = '말을 탄 창병'; UNITS.kguard.d = UNITS.rguard.d = UNITS.hguard.d = '가장 단단한 보병'; UNITS.ktalos.d = '크레타 섬을 도는 청동 거인'; UNITS.htalos.d = '대장장이 신이 빌려준 청동 거인';
FACTIONS.thebes.units = ['hspear', 'hbow', 'hguard', 'hhorse', 'hstone', 'htalos'];
Object.assign(UNITS, {
  zaxe:   { ...UNITS.tspear, name: '아마존 전사', sn: '전사', model: 'z_spartan', hp: 262, atk: 20, spd: 4.1, d: '창과 반달 방패를 든 아마존의 전사' },
  zbow:   { ...UNITS.tbow, name: '아마존 궁수', sn: '궁수', model: 'z_toxotes', hp: 134, atk: 20, d: '어려서부터 활을 익힌 전사' },
  zguard: { ...UNITS.tguard, name: '여왕의 친위대', sn: '친위대', model: 'z_spartan', d: '여왕을 지키는 정예' },
  zhorse: { ...UNITS.thorse, name: '아마존 기병', sn: '기병', model: 'z_hippeus', spd: 6.3, d: '말 위에서 태어났다고 할 만큼 말을 잘 탄다' },
  youth:  { ...UNITS.hoplite, name: '아테네의 젊은이', sn: '젊은이', model: 'p_hoplite', d: '테세우스를 따르는 아테네 사람' },
  pbow:   { ...UNITS.toxotes, name: '아테네 궁수', sn: '궁수', model: 'p_toxotes', d: '테세우스를 따르는 아테네 궁수' },
  bandit: { ...UNITS.gladiator, name: '산적', model: 'r_gladiator', hp: 170, atk: 15, killheal: 0, d: '산길에서 나그네를 터는 도둑' },
  bbow:   { ...UNITS.tbow, name: '산적 궁수', sn: '궁수', model: 'r_toxotes', hp: 104, atk: 13, d: '바위 뒤에서 활을 쏜다' },
  /* 우두머리 */
  periph: { name: '페리페테스', kind: 'myth', hp: 1100, atk: 30, arm: 3, cd: 1.6, range: 2.4, spd: 3.6, model: 'robber', r: 1, big: 1, boss: 1 },
  sinis:  { name: '시니스', kind: 'myth', hp: 1250, atk: 28, arm: 2, cd: 1.6, range: 9, spd: 3.4, proj: 'javelin', model: 'robber~pine', sc: 1.04, r: 1, big: 1, boss: 1 },
  procr:  { name: '프로크루스테스', kind: 'myth', hp: 1900, atk: 38, arm: 4, cd: 1.7, range: 2.6, spd: 3.8, model: 'robber~mallet', sc: 1.16, r: 1.1, big: 1, boss: 1 },
  bull:   { name: '마라톤의 황소', kind: 'myth', hp: 2600, atk: 40, arm: 4, cd: 1.6, range: 2.6, spd: 4.4, model: 'bull', r: 1.5, big: 1, boss: 1 },
  aster:  { name: '미노타우로스', kind: 'myth', hp: 5200, atk: 46, arm: 5, cd: 1.6, range: 3, spd: 4, model: 'minotaur', sc: 1.22, r: 1.4, splash: 1.6, big: 1, boss: 1 },
  giant:  { name: '청동 거인 탈로스', sn: '탈로스', kind: 'myth', hp: 6000, atk: 70, arm: 8, cd: 2.2, range: 3.2, spd: 3, model: 'talos', sc: 1.55, r: 1.9, splash: 2.6, big: 1, boss: 1 },
  lionN:  { name: '네메아의 사자', kind: 'myth', hp: 3000, atk: 44, arm: 4, cd: 1.3, range: 2.6, spd: 5, model: 'lion', r: 1.4, big: 1, boss: 1 },
  hydraL: { name: '레르나의 히드라', sn: '히드라', kind: 'myth', hp: 6400, atk: 40, arm: 4, cd: 1.6, range: 6, spd: 1.6, model: 'hydra', proj: 'venom', sc: 1.15, r: 2, splash: 2.4, big: 1, boss: 1 },
  geryon: { name: '게리온', kind: 'myth', hp: 7200, atk: 62, arm: 6, cd: 1.7, range: 3, spd: 3.6, model: 'geryon', r: 1.6, splash: 2.4, big: 1, boss: 1 },
  ladon:  { name: '용 라돈', kind: 'myth', hp: 4200, atk: 44, arm: 4, cd: 1.6, range: 6.5, spd: 1.8, model: 'hydra', proj: 'spark', sc: 1.05, r: 1.9, splash: 2.4, big: 1, boss: 1 },
  cerbK:  { name: '케르베로스', kind: 'myth', hp: 5400, atk: 50, arm: 5, cd: 1.3, range: 3, spd: 4.2, model: 'cerberus', sc: 1.5, r: 2, splash: 2.4, big: 1, boss: 1 },
  thrax:  { name: '트라키아의 왕', kind: 'myth', hp: 3400, atk: 46, arm: 5, cd: 1.5, range: 2.6, spd: 4, model: 'robber', sc: 1.14, r: 1.1, splash: 1.4, big: 1, boss: 1 },
  /* 짐승 */
  hind:   { name: '황금 뿔의 사슴', sn: '사슴', kind: 'cav', hp: 900, atk: 0, arm: 9, cd: 9, range: .1, spd: 7.2, model: 'hind', r: .8, civ: 1 },
  boar:   { name: '에리만토스의 멧돼지', sn: '멧돼지', kind: 'myth', hp: 2600, atk: 42, arm: 5, cd: 1.5, range: 2.4, spd: 4.6, model: 'boar', r: 1.4, big: 1, boss: 1 },
  mare:   { name: '사나운 말', kind: 'cav', hp: 520, atk: 30, arm: 2, cd: 1.1, range: 2, spd: 6.2, model: 'mare', r: .9, d: '사람을 무는 트라키아의 말' },
  cow:    { name: '붉은 소', kind: 'cav', hp: 420, atk: 0, arm: 2, cd: 9, range: .1, spd: 2.5, model: 'bull', sc: .52, r: .7, civ: 1 },
  stymph: { name: '청동 깃털의 새', sn: '새', kind: 'cav', hp: 120, atk: 11, arm: 1, cd: 1.5, range: 4.5, spd: 5.4, model: 'aquila', proj: 'javelin', sc: .55, r: .6, fly: 1 },
  /* 싸우지 않는 사람 */
  eury:   { name: '에우리디케', kind: 'inf', hp: 500, atk: 0, arm: 0, cd: 9, range: .1, spd: 4.4, model: 'eurydice', civ: 1 },
  sisy:   { name: '벌 받는 사람', kind: 'inf', hp: 300, atk: 0, arm: 0, cd: 9, range: .1, spd: 1, model: 'harpooner~0', civ: 1 },
});
FACTIONS.amazon.units = ['zaxe', 'zbow', 'zguard', 'zhorse', 'tstone', 'ttalos'];
for (const k of ['wolf', 'satyr', 'kentaur']) UNITS[k].d = UNITS[k].d || WHO[k] || '숲의 짐승';
/* 이야기에만 나오는 건물. m 은 모양 */
Object.assign(BLD, {
  chest:  { name: '바다 밑의 상자', n: 1, hp: 160, arm: 0, sight: 5, st: 1, m: 'b_gold', d: '반지가 들어 있을지도 모른다' },
  kship:  { name: '크레타의 배', n: 3, hp: 900, arm: 1, sight: 9, st: 1, m: 'b_ship', d: '뒤쫓지 못하게 구멍을 낸다' },
  dam:    { name: '둑', n: 3, hp: 900, arm: 2, sight: 6, st: 1, m: 'b_wall', d: '무너뜨리면 강물이 쏟아진다' },
  dung:   { name: '삼십 년 묵은 소똥', n: 2, hp: 900, arm: 3, sight: 3, st: 1, m: 'b_gold~dung', d: '삽으로는 백 년이 걸린다. 강물로 씻어 낸다' },
  pen:    { name: '짐승 우리', n: 3, hp: 700, arm: 1, sight: 7, st: 1, m: 'b_pen', d: '짐승이 갇혀 있다. 부수면 풀려난다' },
  stall:  { name: '마구간', n: 3, hp: 700, arm: 1, sight: 7, st: 1, m: 'b_house', d: '사나운 말이 갇혀 있다' },
});
for (const k of ['gate', 'store', 'ship']) BLD[k].m = { gate: 'b_gate', store: 'b_house', ship: 'b_ship' }[k];
Object.assign(BNAME, { crete: { temple: '크노소스 궁전' }, rebel: { temple: '팔라스의 성채' }, amazon: { temple: '아레스의 신전', beast: '말 조련장' }, thebes: { temple: '제우스의 신전', uniq: '테바이의 훈련장' }, dead: { gate: '저승의 문', temple: '하데스의 궁전' } });
Object.assign(UNIQ_D, { crete: UNIQ_D.troy, rebel: UNIQ_D.troy, amazon: UNIQ_D.troy, thebes: UNIQ_D.troy, dead: UNIQ_D.troy });
/* 이야기에서만 얻는 유물 */
Object.assign(RELICS, {
  ironclub: { name: '페리페테스의 쇠몽둥이', icon: 'wood-club', d: '공격력 +8, 체력 +120', atk: 8, hp: 120 },
  redthread: { name: '아리아드네의 실', icon: 'yarn', d: '이동 속도 +10%, 초당 체력 5 회복', spd: .1, regen: 5 },
  obol: { name: '카론의 동전', icon: 'coins', d: '방어 +2, 초당 체력 5 회복', arm: 2, regen: 5 },
  belt: { name: '히폴리타의 허리띠', icon: 'belt', d: '공격력 +9, 방어 +2', atk: 9, arm: 2 },
  rattle: { name: '헤파이스토스의 딱딱이', icon: 'gong', d: '기술 재사용 15% 단축, 체력 +100', cdr: .15, hp: 100 },
});
Object.assign(MEAN, { ironclub: '산적에게서 빼앗은 쇠몽둥이', redthread: '미궁에서 길을 찾게 해 준 실', obol: '저승의 뱃삯으로 입에 물려 보내던 동전', belt: '아레스가 딸에게 준 황금 허리띠', rattle: '새를 쫓으라고 대장장이 신이 만들어 준 청동 악기' });
/* 새 영웅 */
Object.assign(HEROES, {
  ariadne:  { name: '아리아드네', f: 'poseidon', sub: '실타래를 쥔 크레타의 공주', story: 1, hp: 620, atk: 27, arm: 1.5, range: 8.5, cd: 1.25, spd: 4.6, proj: 'petal', s: ['snare', 'guide', 'corona'] },
  orpheus:  { name: '오르페우스', f: 'hades', sub: '돌까지 울린 노래꾼', story: 1, hp: 600, atk: 24, arm: 1.5, range: 9, cd: 1.3, spd: 4.4, proj: 'holy', s: ['lullaby', 'charm', 'lament'] },
  hippolyta:{ name: '히폴리타', f: 'amazon', sub: '황금 허리띠의 아마존 여왕', story: 1, hp: 880, atk: 34, arm: 4, range: 2.4, cd: 1.05, spd: 4.8, s: ['axewhirl', 'warcry', 'aristeia'] },
});
HEROES.iolaus = { name: '이올라오스', f: 'jupiter', sub: '횃불을 든 헤라클레스의 조카', story: 1, hp: 610, atk: 27, arm: 2, range: 2.4, cd: 1, spd: 4.9, s: ['torchfire', 'cheer', 'firering'] };
HKEYS.push('ariadne', 'orpheus', 'hippolyta', 'iolaus');
Object.assign(SKILLS, {
  snare:   { name: '붉은 실', icon: 'yarn', cd: 11, d: r => `먼 적을 실로 감아 끌어와 ${[80, 130, 180][r]} 피해와 1.5초 기절` },
  guide:   { name: '길잡이', icon: 'healing-shield', cd: 12, d: r => `주변 아군 ${[55, 90, 130][r]} 회복, 보호막 생성` },
  corona:  { name: '별의 관', icon: 'falling-star', cd: 50, ult: 1, d: r => `머리 위의 별 관이 넓은 땅에 별 ${[12, 18][r]}개로 쏟아진다` },
  lullaby: { name: '자장가', icon: 'lyre', cd: 11, d: r => `노래를 들은 적이 ${[2.6, 3.4, 4.2][r]}초 동안 잠든다. 때리면 깬다` },
  charm:   { name: '홀리는 노래', icon: 'glass-heart', cd: 15, d: r => `적 ${[1, 2, 3][r]}명이 노래에 홀려 끝까지 내 편이 된다. 큰 괴물과 영웅은 홀리지 않는다` },
  lament:  { name: '돌을 울린 노래', sn: '애가', icon: 'sonic-shout', cd: 48, ult: 1, d: r => `주변 적 모두에게 ${[150, 240][r]} 피해를 주고 달아나게 하며, 아군을 ${[120, 200][r]} 회복시킨다` },
  axewhirl:{ name: '도끼 돌리기', icon: 'battered-axe', cd: 8, d: r => `도끼를 크게 돌려 ${[70, 112, 158][r]} 피해` },
});
Object.assign(SKILLS, {
  torchfire: { name: '횃불 휘두르기', sn: '횃불', icon: 'torch', cd: 8, d: r => `앞을 불길로 휩쓸어 ${[80, 125, 175][r]} 피해와 화상` },
  cheer:   { name: '힘내요 삼촌', icon: 'rally-the-troops', cd: 13, d: r => `주변 아군 ${[55, 90, 130][r]} 회복, 보호막 생성` },
  firering:{ name: '불의 고리', icon: 'fire-ring', cd: 46, ult: 1, d: r => `둘레에 불의 고리를 터뜨려 ${[190, 300][r]} 피해와 화상, 밀어낸다` },
});
Object.assign(MEAN, { torchfire: '히드라의 목을 지진 그 불', cheer: '힘든 일마다 곁을 지킨 조카의 응원', firering: '횃불 하나로 늪을 밝혔다', snare: '미궁을 빠져나오게 해 준 그 실', guide: '아리아드네가 길을 일러 주었다', corona: '아리아드네의 관은 하늘에 올라 별자리가 되었다', lullaby: '세 머리 달린 개도 잠들게 한 노래', charm: '짐승과 나무까지 따라왔다는 노래', lament: '저승의 왕도 눈물을 흘렸다는 노래' });
Object.assign(WHO, { thrax: '사람을 먹는 말을 기르던 왕. 이름이 디오메데스지만 트로이의 디오메데스와 다른 사람', cow: '저녁노을처럼 붉은 게리온의 소', bull: '포세이돈이 크레타에 보낸 흰 황소', aster: '크레타 왕비가 낳은, 황소 머리를 한 거인', giant: '크레타 섬을 하루 세 바퀴 도는 청동 거인', lionN: '칼도 화살도 들지 않는 가죽을 가진 사자', hydraL: '머리를 자르면 둘이 돋는 물뱀', geryon: '몸 하나에 머리 셋인 거인', ladon: '황금 사과를 지키는 잠들지 않는 용', cerbK: '죽은 자를 내보내지 않는 저승의 개', hind: '사냥의 여신 아르테미스가 아끼는 사슴', boar: '에리만토스 산의 멧돼지', stymph: '청동 깃털을 화살처럼 쏘는 새', mare: '트라키아 왕이 기르던, 사람을 무는 말', periph: '쇠몽둥이로 나그네를 때려눕히던 산적', sinis: '소나무를 휘어 나그네를 튕겨 날리던 산적', procr: '나그네를 침대에 눕혀 키가 크면 자르고 작으면 늘이던 산적' });
