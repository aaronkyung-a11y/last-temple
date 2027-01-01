/* ───────── 이야기의 마무리: 그 뒤의 이야기 → 들려주던 신의 마지막 말 → 닫는 장면 ───────── */
const EPI = {
  athena: { bg: 'dawn', end: 'e_troy', line: ['성은 무너졌고,', '이름은 남았다.'], legend: '이 전쟁의 노래는 약 이천칠백 해 동안 이어지고 있습니다.',
    after: [['achilles', '파트로클로스와 한 항아리에 묻혔다. 바닷가의 높은 무덤은 먼 배에서도 보였다고 한다.'], ['agamemnon', '가장 큰 승리를 안고 돌아갔지만, 집에서 맞은 첫날을 넘기지 못했다.'], ['aeneas', '아버지를 업고 불타는 성을 나와 일곱 해 동안 바다를 떠돌았다. 로마는 그의 후손이 세운다.'], ['odysseus', '열 해를 더 헤맨 끝에 거지 차림으로 고향에 닿았다. 늙은 개 아르고스가 한눈에 그를 알아보았다.']],
    say: [['athena', '사람들은 누가 더 강했는지를 두고 오래 다투겠지. 나는 누가 끝까지 집을 잊지 않았는지를 기억한다.', 'dawn'], ['athena', '불타는 성을 보고도 기뻐하지 않은 자들이 있었다. 나는 그들을 더 아낀다.', 'dawn'], ['athena', '내 이야기는 여기까지다. 끝까지 들어 주어 고맙구나.', 'dawn']] },
  poseidon: { bg: 'maze', end: 'e_sea', line: ['실은 길을 찾았고,', '바다는 이름을 얻었다.'], legend: '에게해는 지금도 그 늙은 왕의 이름으로 불립니다.',
    after: [['ariadne', '술의 신 디오니소스와 결혼했다. 그날 쓴 관은 하늘에 걸려 별자리가 되었다.'], ['daedalus', '깃털과 밀랍으로 날개를 지어 미궁에서 날아올랐다. 아들 이카로스는 해에 너무 가까이 갔다.'], ['minos', '달아난 다이달로스를 뒤쫓다 먼 섬에서 죽었다. 지금은 저승에서 죽은 이들을 심판한다.'], ['theseus', '모두가 모여 정하는 도시를 남겼다. 세월이 흐른 뒤 아테네 사람들은 그의 뼈를 찾아 모셔 왔다.']],
    say: [['poseidon', '내 아들은 괴물을 이기고도 흰 돛 하나를 잊었다. 사람의 이야기는 대개 그런 데서 갈린다.', 'sail'], ['poseidon', '그 뒤로 그 바다에는 큰 파도를 자주 보내지 않는다. 늙은 왕이 자고 있으니까.', 'sail'], ['poseidon', '내 이야기는 여기까지다. 바닷가에 가거든 그 이름을 한번 불러 주어라.', 'sail']] },
  hades: { bg: 'lyra', end: 'e_dead', line: ['한 번 돌아보았고,', '이제는 함께 걷는다.'], legend: '밤하늘의 거문고자리가 오르페우스의 리라입니다. 밝은 별 베가가 그 자리에 있습니다.',
    after: [['sisyphus', '노래가 들리던 동안 바위에 걸터앉아 쉬었다. 그날 하루뿐이었다.'], ['persephone', '해마다 봄이면 땅 위로 올라간다. 그해 봄에는 그 노래를 흥얼거렸다.'], ['charon', '산 사람은 다시 태우지 않겠다고 했다. 몇 해 뒤 몽둥이를 든 사내가 찾아왔다.'], ['orpheus', '그의 노래가 바다를 건너 닿은 레스보스섬에서는 유난히 시인이 많이 났다고 한다.']],
    say: [['hades', '나는 규칙을 딱 한 번 굽혔다. 후회는 하지 않는다.', 'throne'], ['hades', '그는 돌아보았다. 약속을 어긴 것이지. 그래도 나는 그를 어리석다고 부르지 못하겠다.', 'throne'], ['hades', '내 이야기는 여기까지다. 너는 아주 늦게 오너라. 들려줄 이야기를 많이 안고.', 'throne']] },
  jupiter: { bg: 'olympus', end: 'e_labor', line: ['열두 번 떠났고,', '열두 번 돌아왔다.'], legend: '로마 사람들은 그를 헤르쿨레스라 불렀고, 밤하늘에는 지금도 헤라클레스자리가 있습니다.',
    after: [['eurystheus', '케르베로스가 돌아간 뒤에도 한동안 항아리에서 나오지 못했다.'], ['atlas', '지금도 하늘을 들고 있다. 아프리카 북쪽의 아틀라스산맥이 그의 이름을 땄다.'], ['iolaus', '올림피아에서 열린 첫 경기에서 삼촌의 말을 몰아 전차 경주를 이겼다고 전한다.'], ['hercules', '올림포스에서 젊음의 여신 헤베와 결혼했다. 헤라와도 마침내 화해했다.']],
    say: [['jupiter', '과업을 내린 왕은 겁쟁이였지만, 열두 번 모두 대답한 것은 그 아이였다. 다녀오겠습니다, 하고.', 'olympus'], ['jupiter', '지은 죄는 지워지지 않는다. 갚을 수 있을 뿐이다. 그는 다 갚았다.', 'olympus'], ['jupiter', '내 이야기는 여기까지다. 맑은 밤에 무릎 꿇은 사내의 별자리가 보이거든 인사해 주어라.', 'olympus']] },
  olymp: { bg: 'after', end: 'after', line: ['마지막 신전의 불은', '아직 타고 있다.'], legend: '티폰은 지금도 시칠리아의 에트나 산 아래에서 뒤척이고, 그때마다 산이 불을 뿜는다고 합니다.',
    after: [['gaia', '아이들을 잃은 땅 위에 그해 가장 많은 꽃을 피웠다.'], ['hermes', '힘줄을 되찾은 이야기를 잔치마다 되풀이했다. 들을 때마다 용이 커졌다.'], ['perseus', '별이 되었다. 바로 곁에 안드로메다의 별자리가 있다.'], ['charon', '사흘을 쉬고 다시 노를 잡았다.']],
    say: [['poseidon', '바다는 오늘 잔잔하다. 하루쯤은 괜찮겠지.', 'after'], ['hades', '저승도 조용하다. 오랜만에 둘이 산책이나 해야겠다.', 'after'], ['jupiter', '하늘은 무너지지 않았다. 신들만의 힘은 아니었지.', 'after'], ['athena', '우리가 들려준 다섯 이야기는 이제 그대의 것이다. 이 불이 꺼지지 않게 지켜 다오.', 'after']] },
};
const ENDING = {
  T: 0,
  play(f) {
    const E = EPI[f]; G.st = 'menu'; AU.music('dawn'); clearTimeout(this.T); for (const k of [E.bg, E.end]) { const im = new Image(); im.src = ASSET(`story/${k}.webp`); }
    const go = () => { clearTimeout(this.T); TALK.play(E.say, () => this.close(f), 'dawn', `t_fin_${f}`); };
    page(`<div class="pg" id="epi"><div class="eb" style="background-image:url(${ASSET(`story/${E.bg}.webp`)})"></div><button class="skip" data-a="skip">건너뛰기</button><div class="ec"><h2>그 뒤의 이야기</h2>${E.after.map(([k, t]) => `<div class="er"><span class="fa" style="${face_(k)}"></span><div><b>${whom(k)}</b><p>${t}</p></div></div>`).join('')}<button class="btn" data-a="n">신의 마지막 말 듣기</button></div></div>`, { skip: () => { clearTimeout(this.T); this.close(f); }, n: go });
    /* 한 사람씩 천천히 나타난다. 누르면 바로 다음 사람 */
    const el = $('#epi'), R = [...el.querySelectorAll('.er'), el.querySelector('.ec .btn')]; let i = 0; const nx = () => { clearTimeout(this.T); if (!el.isConnected || i >= R.length) return; R[i++].classList.add('on'); if (i < R.length) this.T = setTimeout(nx, i < E.after.length ? 1500 + E.after[i - 1][1].length * 62 : 1700); }; this.T = setTimeout(nx, 900); el.onclick = e => { if (!e.target.closest('button')) nx(); };
  },
  /* 닫는 장면: 그림 한 장과 두 줄 */
  close(f) {
    const E = EPI[f], T = STORY[f], op = f !== 'olymp' && LAST.open() && !World.step('olymp'), L = f === 'olymp' ? LAST.all() : null; G.st = 'menu'; G.ms = undefined; G.mk = 0; AU.music('dawn');
    page(`<div class="pg endp" id="fin" style="background:#070c22"><div class="finp" style="background-image:url(${ASSET(`story/${E.end}.webp`)})"></div><div class="bx_"><span class="et">${f === 'olymp' ? '라스트 템플' : T.t}</span><h2><i>${E.line[0]}</i><i>${E.line[1]}</i></h2><div class="el"><p>${E.legend}</p>${L ? `<div class="all">${L.map(k => mug(k, HEROES[k].f, 38)).join('')}</div>` : ''}${op ? `<p class="nwl">네 이야기를 모두 마쳐 마지막 이야기가 열렸습니다</p><button class="btn" data-a="l">${STORY.olymp.t} 보기</button>` : ''}${L ? '<button class="btn" data-a="h">티폰 사냥</button><button class="btn q s" data-a="t">처음 화면으로</button>' : `<div class="r2"><button class="btn q" data-a="m">이야기 지도</button><button class="btn${op ? ' q' : ''}" data-a="g">다른 이야기</button></div>`}</div></div></div>`,
      { m: () => showStory(), g: () => showGods(), l: () => showGods(1), t: () => showTitle(), h: () => HUNTUI.open(HUNTS.findIndex(h => h.id === 'typhon')) });
  },
};
