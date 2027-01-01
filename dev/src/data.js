/* ───────── 라스트 템플 : 데이터 ───────── */
const VER = '3.0.1';

/* 진영 = 믿는 신 */
const FACTIONS = {
  athena: { id:'athena', wk:'worker', god:'아테나', name:'아테나의 백성', land:'아티카', col:'#2c6bd6', hi:'#8fc0ff', fire:'#ffd25a', gold:'#f2c14e', icon:'owl',
    line:'지혜와 방패의 여신', trait:'방진', traitDesc:'근접 병사 넷 이상이 뭉치면 받는 피해 20% 감소. 여섯이 모이면 팔랑크스 대형',
    heroes:['perseus','odysseus','diomedes'], form:'phalanx', units:['hoplite','toxotes','priestess','spartan','hippeus','catapult','talos'], powers:['aegis','wisdom','spears'], temple:'greek' },
  poseidon: { id:'poseidon', wk:'worker', god:'포세이돈', name:'포세이돈의 백성', land:'코린토스', col:'#0f9f9a', hi:'#8ff3ea', fire:'#6ef0ff', gold:'#e9d9a0', icon:'trident',
    line:'바다와 지진의 신', trait:'밀물', traitDesc:'이동 속도 8% 증가, 얕은 물에서 체력 회복. 여섯이 모이면 초승달 대형',
    heroes:['theseus','bellerophon','orion'], form:'crescent', units:['triton','nereid','harpooner','siren','hippocamp','crab','cyclops'], powers:['spring','quake','tsunami'], temple:'sea' },
  hades: { id:'hades', wk:'gravekeeper', god:'하데스', name:'저승의 군세', land:'에레보스', col:'#7a3fc4', hi:'#d3a6ff', fire:'#7dffb4', gold:'#b9c7a8', icon:'crowned-skull',
    line:'죽은 자들의 왕', trait:'망자', traitDesc:'쓰러뜨린 적이 8% 확률로 망자가 되어 싸운다. 여섯이 모이면 망자의 물결',
    heroes:['thanatos','persephone','charon'], form:'swarm', units:['shade','bonebow','erinys','necro','empusa','harpy','cerberus'], powers:['raise','styx','tartarus'], temple:'dark' },
  jupiter: { id:'jupiter', wk:'worker', god:'제우스', name:'로마 군단', land:'라티움', col:'#c42f2a', hi:'#ffb199', fire:'#ff9a3c', gold:'#ffd257', icon:'eagle-emblem',
    line:'벼락을 쥔 하늘의 왕', trait:'군율', traitDesc:'병사 훈련 시간 12% 단축, 공격 속도 5% 증가. 여섯이 모이면 거북 대형',
    heroes:['hercules','romulus','aeneas'], form:'testudo', units:['legion','pilum','gladiator','centurion','equites','ballista','aquila'], powers:['bolt','victoria','storm'], temple:'rome' },
};
const FKEYS = Object.keys(FACTIONS);
/* 이야기에만 나오는 상대. 고르는 신 목록에는 없다 */
FACTIONS.troy = { id:'troy', wk:'worker', god:'트로이', name:'트로이', land:'일리오스', col:'#d9702a', hi:'#ffc48a', fire:'#ffb04a', gold:'#ffd98a', icon:'horse-head',
  line:'아폴론이 지키는 도시', trait:'성벽', traitDesc:'말을 길들이는 사람들의 도시', heroes:['hector','paris','aeneas'], form:'phalanx', units:['tspear','tbow','tguard','thorse','tstone','ttalos'], powers:['hymn','plague','sunfall'], temple:'greek' };
const NEUTRAL = { col:'#b9a67c', hi:'#fff2cf', fire:'#ffcf87', gold:'#c9b78a', god:'주인 없는 신', name:'중립' };

/* 병종. kind: inf 근접 / rng 원거리 / cav 돌격 / myth 신수 — 상성: 근접 > 돌격 > 원거리 > 신수 > 근접 */
/* cost 금, f 신앙, pop 인구, t 훈련 시간, at 만드는 건물, tier 신전 단계 */
const UNITS = {
  worker:  { name:'일꾼', kind:'wrk', cost:50, pop:1, t:10, at:'temple', hp:90, atk:6, arm:0, cd:1.3, range:1.4, spd:4.1, model:'worker', r:.45, sight:9, d:'금을 캐고, 건물을 짓고, 신전에서 기도한다' },
  gravekeeper:{ name:'무덤지기', kind:'wrk', cost:50, pop:1, t:10, at:'temple', hp:90, atk:6, arm:0, cd:1.3, range:1.4, spd:4.1, model:'gravekeeper', r:.45, sight:9, d:'금을 캐고, 건물을 짓고, 신전에서 기도한다' },

  hoplite: { name:'호플리테스', kind:'inf', cost:70, pop:1, t:12, at:'barracks', hp:272, atk:18.3, arm:3, cd:1.25, range:1.7, spd:3.7, model:'hoplite', d:'창과 둥근 방패의 보병. 여섯이 모이면 팔랑크스 대형을 짠다', shield:1 },
  toxotes: { name:'톡소타이', kind:'rng', cost:95, pop:1, t:13, at:'barracks', hp:144, atk:20, arm:0, cd:1.5, range:9, spd:3.9, proj:'arrow', model:'toxotes', d:'멀리서 활을 쏜다. 신수에게 강하다' },
  hippeus: { name:'히페이스', kind:'cav', cost:140, f:20, pop:2, t:16, at:'beast', tier:2, hp:390, atk:28, arm:2, cd:1.3, range:2.2, spd:5.9, model:'hippeus', r:.8, d:'빠른 기병. 원거리 병사를 짓밟는다' },
  priestess:{ name:'여사제', kind:'rng', cost:110, f:15, pop:1, t:14, at:'barracks', hp:132, atk:11, arm:0, cd:1.5, range:8, spd:3.9, proj:'holy', model:'priestess', heal:6, sp:'ward', lim:3, d:'아테나를 섬기는 사제. 다친 아군을 회복시키고 보호막을 씌운다' },
  spartan: { name:'스파르타 전사', sn:'스파르타', kind:'inf', cost:135, f:25, pop:2, t:18, at:'barracks', tier:2, hp:450, atk:31, arm:4, cd:1.15, range:1.8, spd:3.9, model:'spartan', fr:2, shield:1, rage:.45, r:.55, d:'가장 센 보병. 다칠수록 더 세게 때린다. 대형에서는 맨 앞에 선다' },
  catapult:{ name:'투석기', kind:'rng', cost:220, f:30, pop:3, t:24, at:'beast', tier:2, hp:330, atk:58, arm:1, cd:4.4, range:14.5, minR:4.5, spd:2.7, proj:'boulder', model:'catapult', r:1.1, splash:2.6, siege:3, mach:1, lim:2, d:'아주 멀리 바위를 던진다. 건물에 세 배로 아프다. 가까이 붙은 적은 못 쏜다' },
  talos:   { name:'청동 거인 탈로스', sn:'탈로스', kind:'myth', cost:280, f:90, pop:5, t:30, at:'beast', tier:3, hp:1880, atk:68, arm:6, cd:2, range:2.6, spd:3.2, model:'talos', r:1.3, splash:2.4, big:1, d:'헤파이스토스가 만든 청동 거인. 주먹이 땅을 울린다' },

  triton:  { name:'트리톤 전사', sn:'트리톤', kind:'inf', cost:75, pop:1, t:12, at:'barracks', hp:220, atk:16, arm:2, cd:1.25, range:1.9, spd:3.8, model:'triton', d:'삼지창을 든 바다의 전사. 얕은 물에서 회복한다' },
  nereid:  { name:'네레이스', kind:'rng', cost:100, pop:1, t:13, at:'barracks', hp:120, atk:14, arm:0, cd:1.5, range:8.5, spd:3.9, proj:'water', model:'nereid', heal:4, d:'바다의 요정. 싸우면서 다친 아군을 회복시킨다' },
  hippocamp:{ name:'히포캄포스', kind:'cav', cost:140, f:20, pop:2, t:16, at:'beast', tier:2, hp:350, atk:26, arm:2, cd:1.25, range:2.2, spd:6.1, model:'hippocamp', r:.8, d:'앞은 말, 뒤는 물고기인 바다 말을 탄 기수. 가장 빠르다' },
  harpooner:{ name:'작살꾼', kind:'rng', cost:115, pop:1, t:14, at:'barracks', hp:176, atk:21, arm:.5, cd:1.9, range:7.5, spd:3.9, proj:'harpoon', model:'harpooner', hook:1, vs:{ cav:1.4 }, d:'작살로 찍어 적을 끌어온다. 돌격 병사에게 강하다' },
  siren:   { name:'세이렌', kind:'rng', cost:145, f:35, pop:2, t:17, at:'barracks', tier:2, hp:168, atk:17, arm:0, cd:1.6, range:8.5, spd:3.9, proj:'water', model:'siren', sp:'lull', lim:3, d:'노래로 뱃사람을 홀리던 바다 괴물. 가까운 적 셋을 잠깐 재운다' },
  crab:    { name:'거대 게', kind:'myth', cost:200, f:35, pop:3, t:20, at:'beast', tier:2, hp:980, atk:31, arm:6, cd:1.6, range:2.2, spd:3.1, model:'crab', r:1.15, splash:1.8, shell:1, d:'단단한 껍데기로 앞을 막는다. 날아오는 것에 맞는 피해가 절반이다' },
  cyclops: { name:'키클롭스', kind:'myth', cost:280, f:90, pop:5, t:30, at:'beast', tier:3, hp:1450, atk:68, arm:3, cd:2.3, range:9, spd:3, proj:'boulder', model:'cyclops', r:1.3, splash:2.6, big:1, d:'외눈 거인. 바위를 던져 한꺼번에 뭉갠다' },

  shade:   { name:'망자', kind:'inf', cost:60, pop:1, t:9, at:'barracks', hp:188, atk:14.6, arm:1.5, cd:1.15, range:1.6, spd:3.9, model:'shade', d:'값싸고 빨리 모이는 해골 병사' },
  erinys:  { name:'에리니스', kind:'rng', cost:100, pop:1, t:13, at:'barracks', hp:142, atk:16, arm:0, cd:1.45, range:7.5, spd:4.3, proj:'curse', model:'erinys', fly:1, d:'날아다니는 복수의 여신. 지형을 넘는다' },
  empusa:  { name:'엠푸사', kind:'cav', cost:135, f:20, pop:2, t:15, at:'beast', tier:2, hp:352, atk:27, arm:1.5, cd:1.1, range:1.8, spd:6, model:'empusa', leech:.25, r:.6, d:'불꽃 머리의 흡혈귀. 준 피해만큼 회복한다' },
  bonebow: { name:'해골 궁수', kind:'rng', cost:75, pop:1, t:10, at:'barracks', hp:122, atk:17.2, arm:0, cd:1.45, range:9.5, spd:3.9, proj:'arrow', model:'bonebow', d:'값싸고 멀리 쏘지만 약하다' },
  necro:   { name:'저승 사제', kind:'rng', cost:140, f:35, pop:2, t:17, at:'barracks', tier:2, hp:172, atk:19, arm:0, cd:1.6, range:8, spd:3.8, proj:'curse', model:'necro', sp:'raise', heal:1.2, lim:3, d:'싸움이 벌어지면 땅에서 망자를 일으켜 세운다. 다친 아군도 회복시킨다' },
  harpy:   { name:'하피', kind:'cav', cost:115, f:20, pop:2, t:14, at:'beast', tier:2, hp:236, atk:23, arm:0, cd:.95, range:1.7, spd:6.7, model:'harpy', fly:1, r:.6, vs:{ wrk:1.6 }, steal:3, nf:1, d:'얼굴은 사람, 몸은 새. 날아가 일꾼을 덮치고 때릴 때마다 금을 훔친다' },
  cerberus:{ name:'케르베로스', kind:'myth', cost:280, f:90, pop:5, t:30, at:'beast', tier:3, hp:1720, atk:52, arm:4, cd:1.35, range:2.6, spd:4, model:'cerberus', r:1.4, splash:2.3, big:1, d:'머리 셋 달린 저승의 개' },

  legion:  { name:'레기오나리', kind:'inf', cost:75, pop:1, t:12, at:'barracks', hp:218, atk:15.3, arm:3.5, cd:1.2, range:1.6, spd:3.6, model:'legion', d:'큰 방패와 짧은 칼을 든 로마 군단병. 여섯이 모이면 거북 대형을 짠다', shield:1 },
  pilum:   { name:'벨리테스', kind:'rng', cost:95, pop:1, t:13, at:'barracks', hp:124, atk:18.8, arm:.5, cd:1.8, range:8, spd:4, proj:'javelin', model:'pilum', d:'투창을 던지는 늑대 가죽의 경보병' },
  equites: { name:'에퀴테스', kind:'cav', cost:140, f:20, pop:2, t:16, at:'beast', tier:2, hp:360, atk:27, arm:2.5, cd:1.3, range:2.2, spd:5.9, model:'equites', r:.8, d:'로마의 기병' },
  gladiator:{ name:'검투사', kind:'inf', cost:90, pop:1, t:12, at:'barracks', hp:196, atk:23, arm:1, cd:.98, range:1.7, spd:4.2, model:'gladiator', killheal:45, nf:1, d:'경기장에서 싸우던 전사. 빠르고 세지만 방어가 약하다. 적을 쓰러뜨리면 체력을 되찾는다' },
  centurion:{ name:'백인대장', kind:'inf', cost:160, f:30, pop:2, t:18, at:'barracks', tier:2, hp:450, atk:27, arm:5, cd:1.15, range:1.7, spd:3.8, model:'centurion', fr:2, shield:1, r:.55, sp:'lead', heal:1.5, lim:2, d:'병사 백 명을 이끄는 지휘관. 가까운 보병의 공격과 방어를 올리고 다친 아군을 돌본다' },
  ballista:{ name:'발리스타', kind:'rng', cost:210, f:30, pop:3, t:24, at:'beast', tier:2, hp:320, atk:66, arm:1, cd:4, range:13.5, minR:3, spd:2.7, proj:'bolt', model:'ballista', r:1.1, siege:1.6, mach:1, lim:2, d:'바퀴 달린 거대한 석궁. 굵은 화살이 줄지어 선 적을 한꺼번에 꿰뚫는다' },
  aquila:  { name:'제우스의 독수리', sn:'독수리', kind:'myth', cost:280, f:90, pop:5, t:30, at:'beast', tier:3, hp:1200, atk:54, arm:2, cd:1.7, range:6, spd:5.2, proj:'spark', model:'aquila', r:1.2, splash:2.2, fly:1, big:1, d:'벼락을 쏘는 거대한 독수리' },

  /* 트로이 */
  tspear:  { name:'트로이 창병', sn:'창병', kind:'inf', cost:70, pop:1, t:12, at:'barracks', hp:246, atk:16.5, arm:3, cd:1.25, range:1.7, spd:3.7, model:'t_hoplite', shield:1, d:'트로이를 지키는 창병. 여섯이 모이면 방패를 맞댄다' },
  tbow:    { name:'트로이 궁수', sn:'궁수', kind:'rng', cost:95, pop:1, t:13, at:'barracks', hp:128, atk:18, arm:0, cd:1.5, range:9, spd:3.9, proj:'arrow', model:'t_toxotes', d:'성벽 위에서 활을 익힌 궁수' },
  tguard:  { name:'성벽 수비대', sn:'수비대', kind:'inf', cost:135, f:25, pop:2, t:18, at:'barracks', tier:2, hp:440, atk:27, arm:4.5, cd:1.15, range:1.8, spd:3.8, model:'t_spartan', fr:2, shield:1, r:.55, d:'헥토르가 가려 뽑은 정예' },
  thorse:  { name:'트로이 기병', sn:'기병', kind:'cav', cost:140, f:20, pop:2, t:16, at:'beast', tier:2, hp:390, atk:28, arm:2, cd:1.3, range:2.2, spd:6, model:'t_hippeus', r:.8, d:'트로이 사람은 말을 잘 길들이기로 이름났다' },
  tstone:  { name:'트로이 투석기', sn:'투석기', kind:'rng', cost:220, f:30, pop:3, t:24, at:'beast', tier:2, hp:330, atk:54, arm:1, cd:4.4, range:14, minR:4.5, spd:2.7, proj:'boulder', model:'t_catapult', r:1.1, splash:2.6, siege:3, mach:1, lim:2, d:'멀리 바위를 던진다' },
  ttalos:  { name:'청동 거인', kind:'myth', cost:280, f:90, pop:5, t:30, at:'beast', tier:3, hp:1800, atk:66, arm:6, cd:2, range:2.6, spd:3.2, model:'t_talos', r:1.3, splash:2.4, big:1, d:'성문을 지키는 청동 거인' },
  myrmidon:{ name:'미르미돈', kind:'inf', cost:150, pop:2, t:18, at:'barracks', tier:3, hp:470, atk:32, arm:4, cd:1.05, range:1.8, spd:4.2, model:'spartan', fr:2, shield:1, rage:.35, r:.55, d:'아킬레우스가 고향에서 데려온 정예 병사' },

  /* 소환되는 것 */
  hound:   { name:'별의 사냥개', kind:'cav', hp:284, atk:20, arm:1, cd:1, range:1.6, spd:6.05, model:'hound', r:.6, summon:1 },
  wolf:    { name:'늑대', kind:'cav', hp:310, atk:21, arm:1, cd:1, range:1.6, spd:5.9, model:'wolf', r:.6, summon:1 },

  /* 신전을 지키는 중립 괴물 */
  satyr:   { name:'사티로스', kind:'inf', hp:230, atk:11, arm:1, cd:1.2, range:1.6, spd:3.86, model:'satyr', xp:26, gold:15 },
  kentaur: { name:'켄타우로스', kind:'rng', hp:320, atk:16, arm:1, cd:1.6, range:8.5, spd:4.7, model:'kentaur', proj:'arrow', r:.8, xp:40, gold:24 },
  gorgon:  { name:'고르곤', kind:'rng', hp:540, atk:20, arm:2, cd:1.7, range:7.5, spd:3.36, model:'gorgon', proj:'curse', r:.7, xp:58, gold:34, slow:1 },
  minotaur:{ name:'미노타우로스', kind:'myth', hp:1650, atk:42, arm:4, cd:1.7, range:2.4, spd:3.7, model:'minotaur', r:1.2, xp:130, gold:70, splash:2, big:1 },
  hydra:   { name:'히드라', kind:'myth', hp:3000, atk:44, arm:5, cd:1.5, range:4.6, spd:2.35, model:'hydra', proj:'venom', r:1.9, xp:260, gold:160, splash:2.6, big:1 },
};

/* 건물. n=칸 수(한 칸 2), g=금 f=신앙 t=짓는 시간 */
const BLD = {
  temple:  { name:'본신전', n:5, hp:3600, arm:5, sight:14, pop:12, atk:28, range:11.5, cd:1.15, proj:'holy' },
  shrine:  { name:'신전', n:4, hp:1500, arm:4, sight:12, pop:6, atk:15, range:10, cd:1.4, proj:'holy' },
  house:   { name:'집', n:2, cost:80, t:14, hp:520, arm:1, sight:8, pop:8, d:'인구 한도 +8' },
  barracks:{ name:'병영', n:3, cost:140, t:24, hp:1100, arm:3, sight:9, d:'근접 병사와 원거리 병사를 훈련한다' },
  altar:   { name:'영웅의 제단', n:3, cost:120, t:20, hp:900, arm:3, sight:9, max:1, d:'영웅을 부르고 되살린다' },
  forge:   { name:'대장간', n:3, cost:130, t:22, hp:900, arm:3, sight:8, max:1, req:'barracks', d:'병사의 무기와 갑옷을 강화한다' },
  tower:   { name:'망루', n:2, cost:110, t:18, hp:800, arm:4, sight:12, atk:22, range:11, cd:1.1, proj:'arrow', req:'barracks', d:'다가오는 적을 쏜다' },
  uniq:    { name:'성소', n:3, cost:150, f:30, t:24, hp:900, arm:2, sight:9, max:2, req:'barracks', d:'' },
  beast:   { name:'신수 우리', n:3, cost:180, f:40, t:28, hp:1200, arm:3, sight:9, tier:2, req:'barracks', d:'돌격 병사와 거대한 신수를 부른다' },
};
/* 이야기 싸움에만 나오는 것 */
Object.assign(BLD, {
  gate:   { name:'트로이의 성문', n:4, hp:5200, arm:7, sight:12, st:1, d:'신들이 쌓았다는 성벽의 하나뿐인 문. 안에서만 열린다' },
  store:  { name:'군량 창고', n:2, hp:520, arm:1, sight:8, st:1, d:'트로이군의 먹을 것이 쌓여 있다' },
  ship:   { name:'그리스의 배', n:3, hp:1500, arm:2, sight:10, st:1, d:'불타면 고향으로 돌아갈 수 없다' },
});
const BKEYS = ['house','barracks','altar','forge','tower','uniq','beast'];
const BNAME = {
  troy: { temple:'프리아모스의 궁전', uniq:'성벽 병참소', beast:'말 조련장' },
  athena:  { temple:'아크로폴리스', beast:'헤파이스토스 공방', uniq:'아카데메이아' }, poseidon:{ temple:'바다의 신전', beast:'괴물의 해식굴', uniq:'성스러운 샘' },
  hades:   { temple:'저승의 궁전', barracks:'해골 납골당', house:'망자의 오두막', beast:'지옥견의 굴', uniq:'묘지', forge:'영혼 대장간', tower:'영혼의 탑' }, jupiter: { temple:'카피톨리움', barracks:'군단 병영', beast:'독수리 둥지', uniq:'군단 본영' },
};
const UNIQ_D = { troy:'가까운 아군을 회복시킨다', athena:'병사 값이 12% 싸지고 훈련이 25% 빨라지며, 영웅 경험치가 25% 늘어난다', poseidon:'가까운 아군을 끊임없이 회복시킨다', hades:'22초마다 망자가 한 명씩 공짜로 일어난다(묘지마다 넷까지)', jupiter:'넓은 둘레의 아군 공격 속도 +15%, 방어 +2' };
const bname = (f, k) => (BNAME[f] && BNAME[f][k]) || BLD[k].name;
/* 강화 */
const TECH = {
  atk: { name:'무기 단련', d:'모든 병사 공격력 +12%', cost:[110,180,260], f:[20,60,110], t:[32,42,52] },
  arm: { name:'갑옷 단련', d:'모든 병사 방어 +2', cost:[110,180,260], f:[20,60,110], t:[32,42,52] },
  myst:{ name:'신비', d:'영웅 기술과 기적의 위력 +12%', cost:[90,150,220], f:[40,80,130], t:[32,42,52] },
};
const HERO_COST = [[100,0,14],[200,50,20],[300,100,24]];
const POP_MAX = 70;
const SUMMON_LIFE = 28;
const COUNTER = { inf:'cav', cav:'rng', rng:'myth', myth:'inf' };
const KIND_NAME = { wrk:'일꾼', hero:'영웅', inf:'근접', rng:'원거리', cav:'돌격', myth:'신수' };

/* 영웅. s=[기술1, 기술2, 궁극기] */
const HEROES = {
  perseus:  { name:'페르세우스', f:'athena', sub:'메두사를 벤 자', hp:730, atk:31.5, arm:3.8, range:2.2, cd:1.15, spd:4.47, s:['harpe','gorgon','talaria'] },
  odysseus: { name:'오디세우스', f:'athena', sub:'꾀 많은 이타카의 왕', hp:602, atk:31, arm:1.5, range:10.5, cd:1.35, spd:4.21, proj:'arrow', s:['axes','siren','horse'] },
  diomedes: { name:'디오메데스', f:'athena', sub:'신을 찌른 전사', hp:790, atk:32.5, arm:3.8, range:2.3, cd:1.1, spd:4.3, s:['hurl','warcry','aristeia'] },
  theseus:  { name:'테세우스', f:'poseidon', sub:'미궁을 나온 왕자', hp:768, atk:28, arm:4, range:2.2, cd:1.15, spd:4.39, s:['labyrinth','thread','bullrage'] },
  bellerophon:{ name:'벨레로폰', f:'poseidon', sub:'페가수스의 기수', hp:678, atk:30, arm:2, range:3, cd:1.2, spd:5.68, fly:1, mount:1, s:['dive','leadspear','gale'] },
  orion:    { name:'오리온', f:'poseidon', sub:'별이 된 사냥꾼', hp:640, atk:31, arm:1.5, range:10.5, cd:1.3, spd:4.3, proj:'star', s:['multishot','hounds','starfall'] },
  thanatos: { name:'타나토스', f:'hades', sub:'조용한 죽음', hp:850, atk:36, arm:2.5, range:2.5, cd:1.2, spd:4.47, fly:1, s:['reap','deathkiss','dread'] },
  persephone:{ name:'페르세포네', f:'hades', sub:'저승의 왕비', hp:710, atk:31, arm:1.5, range:9.5, cd:1.35, spd:4.21, proj:'petal', s:['seeds','winter','spring2'] },
  charon:   { name:'카론', f:'hades', sub:'스틱스의 뱃사공', hp:945, atk:33, arm:4, range:2.6, cd:1.3, spd:4.13, s:['oar','fare','ferry'] },
  hercules: { name:'헤라클레스', f:'jupiter', sub:'열두 과업의 영웅', hp:860, atk:33, arm:4, range:2.4, cd:1.3, spd:4.21, s:['club','lionskin','labors'] },
  romulus:  { name:'로물루스', f:'jupiter', sub:'늑대 젖을 먹은 왕', hp:765, atk:31, arm:3, range:2.2, cd:1.1, spd:4.47, s:['wolfrush','shewolf','founding'] },
  aeneas:   { name:'아이네이아스', f:'jupiter', sub:'불타는 트로이를 나온 자', hp:785, atk:30, arm:3.5, range:2.2, cd:1.15, spd:4.3, s:['venus','vulcan','comet'] },
};
Object.assign(HEROES, {
  achilles: { name:'아킬레우스', f:'athena', sub:'발뒤꿈치 말고는 다치지 않는 전사', story:1, hp:820, atk:35, arm:4.5, range:2.5, cd:1.06, spd:4.7, s:['pelion','styxskin','wrath'] },
  patroclus:{ name:'파트로클로스', f:'athena', sub:'아킬레우스의 갑옷을 입은 벗', story:1, look:'achilles', hp:760, atk:31, arm:4, range:2.5, cd:1.1, spd:4.6, s:['pelion','warcry','wrath'] },
  hector:   { name:'헥토르', f:'troy', sub:'트로이를 떠받치는 왕자', story:1, hp:900, atk:33, arm:5, range:2.2, cd:1.15, spd:4.3, s:['bulwark','rally','lastwall'] },
  paris:    { name:'파리스', f:'troy', sub:'헬레네를 데려온 왕자', story:1, hp:620, atk:32, arm:1.5, range:10.5, cd:1.25, spd:4.4, proj:'arrow', s:['venomshot','arrowrain','heelshot'] },
});
const HKEYS = Object.keys(HEROES);

/* 기술 설명. v=등급별 수치 */
const SKILLS = {
  pelion:   { name:'펠리온의 창', icon:'barbed-spear', cd:8, d:r=>`번개처럼 파고들며 지나간 적에게 ${[85,130,180][r]} 피해` },
  styxskin: { name:'스틱스의 몸', icon:'breastplate', cd:20, d:r=>`${[4,4.5,5][r]}초 동안 받는 피해 ${[55,63,70][r]}% 감소, 적의 공격을 끌어온다` },
  wrath:    { name:'아킬레우스의 분노', sn:'분노', icon:'sun-spear', cd:50, ult:1, d:r=>`10초 동안 공격 속도 ${[70,100][r]}%, 이동 속도가 오르고 휩쓸어 벤다. 쓰러뜨릴 때마다 회복` },
  bulwark:  { name:'방패 돌진', icon:'shield-reflect', cd:9, d:r=>`방패로 들이받아 ${[75,120,170][r]} 피해와 1.1초 기절` },
  rally:    { name:'성벽의 깃발', icon:'flying-flag', cd:18, d:r=>`8초 동안 주변 아군 공격 ${[20,30,40][r]}%, 방어 증가` },
  lastwall: { name:'최후의 성벽', icon:'flaming-claw', cd:46, ult:1, d:r=>`불타는 칼을 크게 휘둘러 넓게 ${[240,370][r]} 피해와 화상` },
  venomshot:{ name:'독화살', icon:'poison-bottle', cd:8, d:r=>`${[60,95,135][r]} 피해와 5초 동안 독` },
  arrowrain:{ name:'화살비', icon:'arrow-cluster', cd:14, d:r=>`넓은 땅에 화살을 퍼부어 한 발에 ${[34,46,60][r]} 피해` },
  heelshot: { name:'아폴론의 화살', sn:'아폴론 화살', icon:'broadhead-arrow', cd:46, ult:1, d:r=>`아폴론이 이끄는 화살. 한 명에게 ${[340,520][r]} 피해와 기절` },
  harpe:    { name:'하르페 질주', icon:'scythe', cd:8,  d:r=>`적 사이를 꿰뚫고 달리며 ${[70,115,165][r]} 피해` },
  gorgon:   { name:'메두사의 눈', icon:'medusa-head', cd:15, d:r=>`앞쪽 부채꼴의 적을 ${[1.8,2.4,3][r]}초 동안 돌로 만든다` },
  talaria:  { name:'날개 샌들', icon:'feathered-wing', cd:42, ult:1, d:r=>`솟구쳤다 내려찍어 넓게 ${[260,400][r]} 피해와 기절` },
  axes:     { name:'열두 도끼', icon:'broadhead-arrow', cd:9, d:r=>`일직선의 적을 모두 꿰뚫어 ${[75,105,135][r]} 피해` },
  siren:    { name:'세이렌의 노래', sn:'세이렌', icon:'lyre', cd:14, d:r=>`${[3.5,4,4.5][r]}초 동안 노래가 흐르는 땅의 적을 느리게 하고 피해` },
  horse:    { name:'트로이의 목마', sn:'목마', icon:'trojan-horse', cd:55, ult:1, d:r=>`목마를 떨어뜨려 ${[180,250][r]} 피해, 안에서 병사 ${[4,5][r]}명이 쏟아진다` },
  hurl:     { name:'청동 창 투척', sn:'청동 창', icon:'thrown-spear', cd:7, d:r=>`한 명에게 ${[120,190,270][r]} 피해, 영웅은 잠시 기절` },
  warcry:   { name:'전우의 함성', icon:'sonic-shout', cd:16, d:r=>`8초 동안 주변 아군 공격력 ${[20,30,40][r]}% 증가` },
  aristeia: { name:'신을 찌른 창', sn:'신의 창', icon:'sun-spear', cd:50, ult:1, d:r=>`10초 동안 공격 속도 ${[70,110][r]}% 증가, 주변까지 베고 피를 흡수` },
  labyrinth:{ name:'미궁 돌파', icon:'maze', cd:9, d:r=>`돌진해 부딪힌 적을 1.2초 기절, ${[65,105,150][r]} 피해` },
  thread:   { name:'아리아드네의 실', sn:'붉은 실', icon:'yarn', cd:12, d:r=>`먼 적을 끌어와 ${[80,130,180][r]} 피해와 1.5초 기절` },
  bullrage: { name:'황소 사냥', icon:'charging-bull', cd:45, ult:1, d:r=>`땅을 세 번 울려 매번 ${[110,170][r]} 피해와 밀어내기` },
  dive:     { name:'급강하', icon:'pegasus', cd:9, d:r=>`내리꽂혀 넓게 ${[75,120,170][r]} 피해` },
  leadspear:{ name:'납 창', icon:'flaming-trident', cd:12, d:r=>`키마이라를 녹인 창. 5초에 걸쳐 ${[140,220,310][r]} 피해` },
  gale:     { name:'하늘의 질주', icon:'wind-slap', cd:48, ult:1, d:r=>`전장을 가로지르며 지나간 자리의 적에게 ${[230,350][r]} 피해와 밀어내기` },
  multishot:{ name:'갈래 화살', icon:'arrow-cluster', cd:8, d:r=>`부채꼴로 화살 ${[5,7,9][r]}발, 한 발에 ${[42,56,70][r]} 피해` },
  hounds:   { name:'시리우스', icon:'hound', cd:26, d:r=>`사냥개 ${[1,2,3][r]}마리를 부른다` },
  starfall: { name:'별자리 낙하', icon:'falling-star', cd:50, ult:1, d:r=>`넓은 땅에 별 ${[12,18][r]}개가 떨어진다` },
  reap:     { name:'영혼 수확', icon:'reaper-scythe', cd:8, d:r=>`낫을 크게 돌려 ${[70,112,158][r]} 피해, 준 피해의 30% 회복` },
  deathkiss:{ name:'죽음의 입맞춤', sn:'입맞춤', icon:'death-skull', cd:13, d:r=>`${[110,170,240][r]} 피해. 체력 30% 아래면 두 배` },
  dread:    { name:'조종', icon:'ringing-bell', cd:48, ult:1, d:r=>`주변 적이 ${[2.5,3.5][r]}초 달아나고 ${[150,240][r]} 피해` },
  seeds:    { name:'석류 씨앗', icon:'apple-seeds', cd:8, d:r=>`한 명에게 ${[85,135,190][r]} 피해, 주변 아군 ${[45,70,100][r]} 회복` },
  winter:   { name:'겨울의 숨', icon:'snowflake-2', cd:13, d:r=>`서리를 내려 ${[60,95,135][r]} 피해와 4초 둔화` },
  spring2:  { name:'봄의 귀환', icon:'flowers', cd:55, ult:1, d:r=>`주변 아군을 크게 회복하고 망자 ${[4,7][r]}명을 일으킨다` },
  oar:      { name:'노 후려치기', icon:'paddles', cd:8, d:r=>`${[65,105,150][r]} 피해와 밀어내기` },
  fare:     { name:'뱃삯', icon:'two-coins', cd:15, d:r=>`${[90,145,205][r]} 피해. 이 기술로 쓰러뜨리면 금 ${[25,40,60][r]}` },
  ferry:    { name:'저승의 나룻배', sn:'저승 나룻배', icon:'drakkar', cd:55, ult:1, d:r=>`나룻배가 지나가며 ${[200,320][r]} 피해, 망자 ${[4,6][r]}명이 내린다` },
  club:     { name:'곤봉 강타', icon:'wood-club', cd:9, d:r=>`땅을 내리쳐 ${[80,130,185][r]} 피해와 1.2초 기절` },
  lionskin: { name:'네메아의 가죽', sn:'사자 가죽', icon:'lion', cd:16, d:r=>`6초 동안 받는 피해 ${[40,50,60][r]}% 감소, 적의 공격을 끌어온다` },
  labors:   { name:'열두 과업', icon:'strong', cd:52, ult:1, d:r=>`12초 동안 거인이 되어 체력 ${[500,900][r]}과 휩쓸기 공격을 얻는다` },
  wolfrush: { name:'늑대의 돌격', icon:'wolf-head', cd:8, d:r=>`달려들어 ${[80,125,175][r]} 피해, 잠시 공격 속도 증가` },
  shewolf:  { name:'암늑대의 부름', sn:'늑대 부름', icon:'wolf-howl', cd:26, d:r=>`늑대 ${[1,2,3][r]}마리를 부른다` },
  founding: { name:'로마 건국', icon:'flying-flag', cd:55, ult:1, d:r=>`군기를 꽂아 12초 동안 주변 아군 공격과 방어 증가, 병사 ${[3,5][r]}명 합류` },
  venus:    { name:'베누스의 가호', sn:'베누스 가호', icon:'healing-shield', cd:12, d:r=>`주변 아군 ${[55,90,130][r]} 회복, 보호막 생성` },
  vulcan:   { name:'불카누스의 검', sn:'불카누스 검', icon:'flaming-claw', cd:9, d:r=>`앞을 불길로 베어 ${[80,125,175][r]} 피해와 화상` },
  comet:    { name:'율리우스의 별', sn:'율리우스 별', icon:'burning-meteor', cd:50, ult:1, d:r=>`혜성을 떨어뜨려 ${[270,400][r]} 피해와 화상` },
};

/* 신의 기적 (신앙으로 쓴다) */
const POWERS = {
  hymn:    { name:'아폴론의 노래', icon:'lyre', cost:40, cd:22, r:7, ally:1, as:'spring', d:'아군을 회복시킨다' },
  plague:  { name:'아폴론의 역병', icon:'fog', cost:65, cd:30, r:8, as:'styx', d:'적을 병들게 해 느리게 하고 생명을 깎는다' },
  sunfall: { name:'태양의 화살', icon:'sun-spear', cost:130, cd:55, r:8, as:'spears', d:'빛의 화살이 쏟아진다' },
  aegis:   { name:'아이기스', icon:'shield-reflect', cost:40, cd:22, r:7, ally:1, d:'8초 동안 아군이 받는 피해 65% 감소' },
  wisdom:  { name:'올빼미의 지혜', icon:'owl', cost:65, cd:30, r:8, ally:1, d:'아군을 회복하고 영웅 기술을 즉시 준비시킨다' },
  spears:  { name:'팔라스의 창비', icon:'spears', cost:130, cd:55, r:8, d:'황금 창이 5초 동안 쏟아진다' },
  spring:  { name:'솟는 샘', icon:'water-fountain', cost:40, cd:22, r:7, ally:1, d:'6초 동안 아군을 회복시키는 샘' },
  quake:   { name:'대지 흔들기', icon:'earth-crack', cost:70, cd:32, r:8, d:'피해와 2초 기절. 건물에 세 배 피해' },
  tsunami: { name:'해일', icon:'big-wave', cost:130, cd:55, r:7, d:'파도가 앞으로 밀려가며 모두 휩쓴다' },
  raise:   { name:'망자의 부름', icon:'raise-zombie', cost:45, cd:24, r:7, ally:1, d:'망자 5명을 일으킨다' },
  styx:    { name:'스틱스의 안개', icon:'fog', cost:65, cd:30, r:8, d:'7초 동안 적을 느리게 하고, 빨아들인 생명으로 아군을 회복한다' },
  tartarus:{ name:'타르타로스의 문', icon:'vortex', cost:130, cd:55, r:8, d:'적을 빨아들인 뒤 터진다' },
  bolt:    { name:'벼락', icon:'lightning-trio', cost:40, cd:16, r:3.5, d:'한 곳에 강한 피해와 기절' },
  victoria:{ name:'승리의 여신', icon:'laurels-trophy', cost:65, cd:32, r:8, ally:1, d:'아군을 회복하고 10초 동안 공격 속도를 45% 올린다' },
  storm:   { name:'천둥 폭풍', icon:'lightning-storm', cost:130, cd:55, r:9, d:'6초 동안 벼락이 연달아 떨어진다' },
};

/* 대형: 같은 갈래의 병사가 min 명 모이면 저절로 짠다 */
const FORMS = {
  phalanx: { name:'팔랑크스', w:'그리스 보병의 밀집 대형', kind:'inf', min:6, max:15, bound:1, icon:'shield-reflect', row:1, sp:.82, d:'방패를 맞대고 창을 내민다. 앞에서 오는 피해 절반, 뒷줄 창도 닿고, 앞으로 달려든 기병은 되레 다친다. 공격력 20% 증가. 걸음이 느려지고 옆과 뒤가 약하다' },
  testudo: { name:'거북 대형', w:'로마 군단의 방패 지붕', kind:'inf', min:6, max:16, bound:1, icon:'breastplate', row:0, sp:.88, d:'앞과 머리 위를 방패로 덮고 다가간다. 화살과 망루, 마법 피해 70% 감소. 적에게 붙으면 대형을 풀고 6초 동안 30% 빠르게 벤다' },
  crescent:{ name:'초승달 대형', w:'파도처럼 감싸 안는 대형', kind:'inf', min:6, max:15, bound:0, icon:'trident', sp:1, eng:9, d:'둥글게 다가가 적을 에워싼다. 공격 속도 20% 증가, 맞은 적이 느려진다' },
  swarm:   { name:'망자의 물결', w:'한 덩어리로 밀려드는 떼', kind:'inf', min:6, max:18, bound:0, icon:'raise-zombie', sp:1.12, eng:10, d:'한꺼번에 달려든다. 이동 속도 15% 증가, 한 적을 여럿이 때릴수록 더 아프다(30%까지)' },
  wedge:   { name:'쐐기 대형', w:'세모꼴로 꿰뚫는 기병 대형', kind:'cav', min:4, max:10, bound:0, icon:'cavalry', sp:1.05, eng:13, d:'달려가 처음 부딪힐 때 피해가 두 배가 되고 적을 밀어낸다' },
  volley:  { name:'일제 사격', w:'줄을 맞춰 한꺼번에 쏘기', kind:'rng', min:5, max:12, bound:1, icon:'arrow-cluster', row:0, sp:1, d:'모두 함께 쏜다. 피해 10% 증가, 맞은 적 곁의 한 명도 다친다' },
};

/* 이름만 봐서는 모를 말의 뜻. 단추를 한 번 누르면 이름 옆에 작게 뜬다 */
const MEAN = {
  pelion:'스승 케이론이 펠리온 산의 나무로 깎아 준 창', styxskin:'어머니가 저승의 강 스틱스에 담가 다치지 않는 몸이 되었다. 손에 쥔 발뒤꿈치만 빼고', wrath:'서사시 《일리아스》는 이 분노의 노래로 시작한다',
  bulwark:'헥토르의 방패', rally:'성벽에 걸린 트로이의 깃발', lastwall:'헥토르가 버티는 한 트로이는 무너지지 않는다', heelshot:'활의 신 아폴론은 트로이 편이었다',
  aegis:'아테나가 드는 신의 방패', wisdom:'올빼미는 아테나의 새', spears:'팔라스는 아테나의 다른 이름', spring:'포세이돈이 땅을 찔러 솟게 한 물', quake:'포세이돈은 지진의 신이기도 하다',
  raise:'망자는 죽은 사람', styx:'스틱스는 저승을 흐르는 강', tartarus:'저승에서 가장 깊은 감옥', bolt:'제우스의 무기', victoria:'빅토리아, 그리스 이름은 니케',
  harpe:'하르페는 메두사를 벤 굽은 칼', gorgon:'메두사는 눈이 마주친 사람을 돌로 만든다', talaria:'헤르메스 신의 날개 달린 신발', axes:'도끼 열두 자루를 화살 하나로 꿰뚫은 솜씨', siren:'세이렌은 노래로 뱃사람을 홀리는 괴물', horse:'병사를 숨겨 트로이를 무너뜨린 나무 말', aristeia:'전쟁의 신 아레스까지 찌른 창',
  labyrinth:'미노타우로스가 갇혀 있던 미로', thread:'미궁을 빠져나오게 해 준 실타래', bullrage:'사나운 마라톤의 황소를 잡은 힘', dive:'날개 달린 말 페가수스로 내리꽂힌다', leadspear:'키마이라는 불을 뿜는 괴물', hounds:'별이 된 오리온의 사냥개',
  dread:'죽음을 알리는 종소리', seeds:'페르세포네를 저승에 묶어 둔 열매', winter:'페르세포네가 저승에 가면 겨울이 온다', spring2:'페르세포네가 돌아오면 봄이 온다', fare:'저승의 강을 건널 때 내는 돈', ferry:'죽은 사람을 저승으로 건네주는 배',
  lionskin:'칼이 들지 않는 네메아 사자의 가죽', labors:'헤라클레스가 해낸 열두 가지 어려운 일', shewolf:'로물루스를 젖 먹여 키운 늑대', founding:'로물루스는 로마를 세운 왕', venus:'베누스는 사랑의 여신 비너스', vulcan:'불카누스는 대장장이 신', comet:'율리우스 카이사르가 죽은 뒤 나타난 혜성',
  achspear:'아킬레우스가 쓰던 창', lionhide:'칼이 들지 않는 사자의 가죽', sandals:'날개 달린 신발', ambrosia:'신들이 먹는 음식', golden:'신들의 정원에서 자라는 황금 사과', harmonia:'여신 하르모니아가 결혼 선물로 받은 목걸이', hydrablood:'머리 여럿 달린 뱀의 독', prometheus:'신에게서 훔쳐 사람에게 준 불', helmhades:'쓰면 모습이 사라지는 투구', lyre:'짐승까지 홀린 음악가의 악기', labrys:'크레타 왕의 양날 도끼',
};
/* 건물 이름의 뜻 */
const BMEAN = { troy:{ temple:'트로이의 늙은 왕 프리아모스가 사는 곳' }, athena:{ temple:'도시에서 가장 높은 언덕의 신전', beast:'대장장이 신의 작업장', uniq:'철학자 플라톤이 가르치던 학교' }, poseidon:{ beast:'파도가 깎아 만든 동굴' }, hades:{ barracks:'뼈를 모셔 둔 곳', beast:'저승 문을 지키는 개의 굴' }, jupiter:{ temple:'로마의 언덕에 선 제우스의 신전' } };
/* 싸움터에서 만나는 것들 */
const WHO = { satyr:'염소 다리를 한 숲의 괴물', kentaur:'반은 사람, 반은 말', gorgon:'머리카락이 뱀인 괴물. 쏘아 맞힌 상대를 느리게 한다', minotaur:'황소 머리를 한 거인', hydra:'머리가 여럿 달린 뱀', hound:'오리온을 따르는 사냥개', wolf:'로물루스를 따르는 늑대' };

const TIER_COST = [0,240,400], TIER_FAITH = [0,60,150], TIER_TIME = [0,40,55];

/* 유물 */
const RELICS = {
  achspear: { name:'펠리온의 창', icon:'barbed-spear', d:'공격력 +14', atk:14 },
  lionhide: { name:'네메아의 가죽', icon:'lion', d:'방어 +4', arm:4 },
  sandals:  { name:'헤르메스의 샌들', icon:'winged-leg', d:'이동 속도 +18%', spd:.18 },
  ambrosia: { name:'암브로시아', icon:'honey-jar', d:'초당 체력 7 회복', regen:7 },
  golden:   { name:'헤스페리데스의 사과', icon:'shiny-apple', d:'체력 +260', hp:260 },
  harmonia: { name:'하르모니아의 목걸이', icon:'gem-necklace', d:'기술 재사용 22% 단축', cdr:.22 },
  hydrablood:{ name:'히드라의 독', icon:'poison-bottle', d:'공격에 독 피해가 더해진다', poison:26 },
  fleece:   { name:'황금 양털', icon:'ram-profile', d:'금 +1.6/초', gold:1.6 },
  prometheus:{ name:'프로메테우스의 불', icon:'torch', d:'기술 피해 +25%', sp:.25 },
  helmhades:{ name:'하데스의 투구', icon:'visored-helm', d:'적을 쓰러뜨릴 때 체력 25 회복', killheal:25 },
  lyre:     { name:'오르페우스의 리라', icon:'lyre', d:'주변 아군 초당 3 회복', aura:3 },
  labrys:   { name:'미노스의 도끼', icon:'battered-axe', d:'공격이 주변까지 닿는다', cleave:.35 },
};
const RKEYS = Object.keys(RELICS);

/* 영웅이 레벨마다 자라는 정도. up: 한 싸움에서 오를 수 있는 레벨, heal: 레벨이 오를 때 회복 */
const GROW = { hp: 46, atk: 2.4, arm: .3, sp: .036, up: 4, heal: .15, need: 90 };
/* 모든 영웅의 타고난 힘: 공격 배, 방어 더하기, 기술 배. 대신 영웅은 저절로 회복하지 않는다 */
const MIGHT = { atk: 1.12, arm: .8, sp: 1.12 };
/* 영웅의 기술 한 번이 온전히 닿는 수. 그보다 많으면 뒤로 갈수록 약해진다 */
const CROWD = 5;
/* 곁에 병사가 없는 영웅: r 안에 near 보다 적으면 병사에게 hit 배로 다친다 */
const LONE = { r: 10, near: 3, hit: 2.8, heal: .3 };
const MAPS = { plain:'들판', gorge:'협곡', strait:'해협', isles:'군도', ridge:'설산', grove:'숲' };
const DIFF = { easy:{name:'쉬움',inc:.62,think:2.4,wk:9,str:.8,wave:300,first:330,cap:26}, normal:{name:'보통',inc:.84,think:1.5,wk:13,str:.92,wave:200,first:250,cap:40}, hard:{name:'어려움',inc:1.05,think:.8,wk:18,str:1.05,wave:140,first:170,cap:56}, god:{name:'신의 시험',inc:1.35,think:.6,wk:20,str:1.15,wave:110,first:140,cap:70} };
