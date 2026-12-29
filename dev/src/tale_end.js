/* ───────── 이야기 글: 마지막 이야기, 티폰의 밤 ───────── */
Object.assign(FCOL, { olymp: '--c1:#d8a63a;--c2:#4a3010', olymp3: '--c1:#d8a63a;--c2:#4a3010', gaia: '--c1:#8a8a4a;--c2:#2a2a14' });
Object.assign(WHOM, { poseidon: '포세이돈', gaia: '가이아', typhon: '티폰', alky: '알키오네우스' });
Object.assign(WHAT, { poseidon: '바다의 신', gaia: '땅의 어머니', typhon: '신들이 가장 두려워한 괴물', alky: '땅에서 힘을 얻는 거인', hermes: '신들의 심부름꾼' });
CUT.X.typhon = { name: '티폰', sub: '별에 머리가 닿는 가이아의 막내아들', f: 'gaia' }; CUT.X.etna = { name: '에트나', sub: '제우스가 산을 뽑아 던진다', f: 'olymp' };
STORY.olymp = { t: '티폰의 밤', sub: '네 신이 처음으로 한편이 되는 마지막 이야기', map: 'story/map_end.webp', fin: ['story/after.webp', '티폰은 지금도 시칠리아의 에트나 산 아래에서 뒤척이고, 그때마다 산이 불을 뿜는다고 합니다.'], ch: [
  { id: 'end1', n: '산을 쌓는 거인들', kd: '산꼭대기 지키기', ic: 'mountaintop', at: [35, 84], d: '바위를 인 거인을 쓰러뜨려 산을 쌓지 못하게 한다. 그다음은 거인 형제 차례다.', gold: 300, rel: 'pelionrock',
    pre: [['gaia', '내 아이들을 땅 밑에 가둔 신들아. 이번에는 땅이 하늘로 올라간다.', 'p:gaia'], ['', '거인 형제 오토스와 에피알테스가 오사 산 위에 펠리온 산을 얹었다. 하늘까지 몇 층 남지 않았다.', 'pelion'], ['perseus', '산을 뽑아서 계단을 만든다고? 배짱 하나는 신보다 낫네.', 'pelion'], ['hercules', '올라오기 전에 무너뜨리면 된다. 바위를 인 놈부터 친다.']],
    post: [['', '형제가 쓰러지자 쌓은 산이 무너졌다. 신들이 잔을 들었다. 그때 바다 끝에서 별을 가리는 그림자가 일어섰다.', 'typhon'], ['typhon', '형들은 산을 쌓아야 했지. 나는 서 있기만 해도 하늘에 닿는다.', 'typhon'], ['', '제우스가 번개를 들고 홀로 맞섰다. 티폰은 뱀의 몸으로 그를 휘감고, 손과 발의 힘줄을 뽑아 갔다.', 'sinew'], ['jupiter', '번개가… 손에 잡히지 않는다.', 'sinew'], ['', '네 신전의 불이 하나씩 꺼졌다.', 'sinew']] },
  { id: 'end2', n: '훔쳐 간 힘줄', kd: '몰래 되찾기', ic: 'dragon-spiral', at: [71, 74], d: '오르페우스가 노래하는 동안에만 용이 잠든다. 그 틈에 오디세우스가 힘줄을 꺼내 온다.', gold: 320, rel: 'sinew',
    pre: [['athena', '힘줄은 코리코스 동굴에 있다. 용 델피네가 곰 가죽에 싸서 품고 있지.', 'corycos'], ['hermes', '내가 엿보고 왔는데, 그 용은 잠이 아주 얕아.'], ['orpheus', '머리 셋 달린 개도 재웠소. 용이라고 다르겠소?'], ['odysseus', '훔치는 일이라면 내 차례로군. 시인 양반, 노래를 멈추지만 마시오.']],
    post: [['odysseus', '아직 따뜻하군. 천둥 냄새가 난다.', 'corycos'], ['hermes', '이리 줘. 배달은 내가 제일 빨라.'], ['jupiter', '손끝이 돌아온다. 하지만 번개를 들려면 시간이 필요하다. 그때까지 버텨 다오.'], ['', '티폰은 빈 곰 가죽을 움켜쥐고 울부짖었다. 그리고 신들의 마지막 언덕을 향해 걷기 시작했다.', 'typhon']] },
  { id: 'end3', n: '네 신의 불', kd: '신전 되찾기', ic: 'fire-bowl', at: [37, 56], d: '꺼진 네 신전을 되찾는다. 불이 켜질 때마다 그 신의 영웅과 군대가 온다.', gold: 360, rel: 'fourfire',
    pre: [['athena', '우리는 신전 하나를 두고 천 년을 다투었다. 오늘은 그 신전이 모두 꺼졌다.', 'council'], ['poseidon', '바다를 걸고 말한다. 이번 한 번만이다.', 'council'], ['hades', '죽은 자가 너무 많이 내려온다. 나도 곤란하군. 저승의 문을 하룻밤 열어 두지.', 'council'], ['jupiter', '네 신의 불이 함께 타면 티폰도 끄지 못한다.', 'council'], ['achilles', '저승에서 불려 나왔더니, 옆자리가 너로군.'], ['hector', '나도 달갑지 않다. 하지만 오늘 지킬 도시는 온 세상이다.']],
    post: [['', '금빛, 바다빛, 보랏빛, 붉은빛이 한 하늘에 올랐다. 처음 있는 일이었다.', 'council'], ['achilles', '트로이에서 만나지 않았다면, 우리는 친구가 되었을까.', 'p:achilles'], ['hector', '날이 밝으면 돌아가야 한다. 그 전까지는 친구라고 해 두지.', 'p:hector']] },
  { id: 'end4', n: '죽지 않는 거인', kd: '끌어내기', ic: 'giant', at: [74, 34], d: '고향 땅 위에서는 죽지 않는 거인. 쓰러뜨린 뒤 헤라클레스가 땅 밖으로 끌어낸다.', gold: 380, rel: 'gaiaclay',
    pre: [['', '티폰의 앞길을 여는 거인이 있었다. 알키오네우스. 제 고향 땅 위에서는 죽지 않는 자였다.', 'p:alky'], ['athena', '쓰러뜨려도 땅이 다시 일으킨다. 힘만으로는 끝나지 않는다.'], ['hercules', '그럼 땅에서 떼어 놓으면 되겠군.'], ['hippolyta', '여전히 단순하군. 좋아, 길은 우리 아마존이 열어 주지.']],
    post: [['alky', '흙이… 멀다….', 'p:alky'], ['hippolyta', '저기 봐. 바다가 끓고 있다.'], ['hercules', '온다. 모두 불러 모아라. 신들도, 옛 적들도.']] },
  { id: 'end5', n: '티폰', kd: '마지막 싸움', ic: 'smoking-volcano', at: [50, 11.500], d: '네 신의 제단을 차례로 쓰며 티폰을 묶는다. 제우스가 산을 들어 올릴 때까지 버틴다.', gold: 600, rel: 'keraunos',
    pre: [['typhon', '작은 신들아. 누가 하늘의 왕이냐.', 'typhon'], ['perseus', '머리가 별에 닿네. 메두사 머리를 가져올 걸 그랬나.', 'typhon'], ['theseus', '미궁보다 넓고 괴물은 하나다. 할 만하다.', 'typhon'], ['charon', '저것까지 태울 배는 없다. 땅 위에서 끝내라.', 'typhon'], ['hercules', '아버지가 산을 들 때까지만 버티면 된다. 가자!', 'typhon']], ask: ['마지막 싸움을 어떻게 준비할까?', ['네 신의 병사를 더 모은다', '네 신의 군대가 두 배로 모이고 여사제가 하나 더 온다'], ['네 영웅의 힘을 키운다', '영웅의 공격력과 체력이 25% 늘어난다']],
    post: [['', '제우스가 시칠리아의 산을 뽑아 던졌다. 백 번의 벼락이 함께 떨어졌다. 티폰은 에트나 산 아래 묻혔다.', 'etna'], ['typhon', '산이… 무겁구나….', 'etna'], ['theseus', '끝난 건가?', 'after'], ['perseus', '저 산이 연기를 뿜는 걸 보면, 잠이 든 정도겠지.', 'after'], ['charon', '손님이 줄겠군. 오랜만에 쉬겠다.', 'after'], ['athena', '내일이면 우리는 또 다투겠지.', 'council'], ['poseidon', '당연한 소리. 아테네는 아직도 아깝다.', 'council'], ['hades', '그래도 이 불만은 끄지 말자.', 'council'], ['jupiter', '좋다. 신전 하나는 우리 모두의 것으로 남겨 두지.', 'council'], ['', '언덕 위의 작은 신전에 네 불이 함께 타올랐다. 사람들은 그곳을 마지막 신전이라 불렀다.', 'after'], ['', '티폰의 밤, 끝.', 'after']] },
] };
/* 마지막 이야기에서 얻는 유물 */
Object.assign(RELICS, {
  pelionrock: { name: '펠리온 산의 돌', icon: 'rock', d: '체력 +260, 방어 +2', hp: 260, arm: 2 },
  sinew: { name: '제우스의 힘줄', icon: 'bow-string', d: '공격력 +12, 이동 속도 +8%', atk: 12, spd: .08 },
  fourfire: { name: '네 신의 불씨', icon: 'fire-bowl', d: '초당 체력 9 회복, 기술 재사용 12% 단축', regen: 9, cdr: .12 },
  gaiaclay: { name: '가이아의 흙', icon: 'powder', d: '체력 +200, 초당 체력 10 회복', hp: 200, regen: 10 },
  keraunos: { name: '번개 케라우노스', icon: 'lightning-trio', d: '공격력 +16, 기술 재사용 15% 단축, 체력 +150', atk: 16, cdr: .15, hp: 150 },
});
/* 네 이야기를 모두 마치면 열린다. 먼저 볼 수도 있다 */
const LAST = {
  left() { return World.W || World.load() ? FKEYS.filter(f => World.step(f) < STORY[f].ch.length) : FKEYS.slice(); }, open() { return !this.left().length || World.W && World.step('olymp') > 0; }, done() { return !!(World.W || World.load()) && World.step('olymp') >= STORY.olymp.ch.length; },
  card() { const T = STORY.olymp, L = this.left(), ok = this.open(), n = World.W ? World.step('olymp') : 0; return `<section class="god last" style="--c:#b8862a" data-f="olymp"><div class="pic" style="background-image:url(${ASSET('story/council.webp')})"></div><div class="bd"><div><div class="ln">마지막 이야기</div><h3>${T.t}</h3><div class="ln">${T.sub}</div></div>${ok ? `<p>${T.ch.length}장 · ${n ? n >= T.ch.length ? '끝까지 보았습니다' : `${n}장까지 마쳤습니다` : '네 이야기의 영웅이 모두 모입니다'}</p><button class="btn" data-a="pick:olymp">${n ? '이어 하기' : '시작하기'}</button>` : `<div class="fr4">${FKEYS.map(f => `<span class="${L.includes(f) ? '' : 'on'}" style="--c:${FACTIONS[f].fire}">${ic(FACTIONS[f].icon)}<i>${FACTIONS[f].god}</i></span>`).join('')}</div><p>네 신의 이야기를 모두 마치면 열립니다. ${4 - L.length}/4</p><button class="btn q" data-a="early">먼저 보기</button>`}</div></section>`; },
  /* 맺음: 다섯 이야기에 나온 영웅이 모두 모인다 */
  fin() { const T = STORY.olymp, L = [...new Set(['odysseus', 'diomedes', 'achilles', 'patroclus', 'hector', 'theseus', 'ariadne', 'orpheus', 'charon', 'persephone', 'hercules', 'iolaus', 'hippolyta', 'perseus'])].filter(k => HEROES[k]); page(`<div class="pg" id="fin" style="background:#0a1030"><div class="finp fit" style="background-image:url(${ASSET(T.fin[0])})"></div><div class="bx_ endc"><h2>라스트 템플</h2><p>${T.fin[1]}</p><div class="all">${L.map(k => mug(k, HEROES[k].f, 40)).join('')}</div><p>거인 사냥에 티폰이 나타났습니다.</p><div class="r2_"><button class="btn q" data-a="t">처음 화면으로</button><button class="btn" data-a="h">티폰 사냥</button></div></div></div>`, { t: () => showTitle(), h: () => HUNTUI.open(HUNTS.findIndex(h => h.id === 'typhon')) }); },
  early(go) { modal(`<h2>먼저 볼까요?</h2><p>네 이야기의 결말을 조금 알게 됩니다. 영웅은 이 이야기에 맞는 레벨로 나옵니다.</p><button class="btn" data-a="go">먼저 보기</button><button class="btn q" data-a="no">나중에</button>`, { go: () => { mod.hidden = true; go(); }, no: () => { mod.hidden = true; } }); },
};
