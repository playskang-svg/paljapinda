// 일주 사전 60, MBTI 16, 가이드 글
import { BRAND, planById, won } from '../src/brand.js';
import { page, esc, abs, crumbs, faqLd, faqHtml, renderMd, fam } from './layout.js';

// 가이드 글 끝에 붙는 패밀리 연결(글 주제에 맞는 것 하나만)
const TTI_KO = { rat: '쥐', ox: '소', tiger: '호랑이', rabbit: '토끼', dragon: '용', snake: '뱀', horse: '말', sheep: '양', monkey: '원숭이', rooster: '닭', dog: '개', pig: '돼지' };
const SJ = 'https://saju.pinda.kr';
function guideFamily(slug) {
  let m;
  if ((m = slug.match(/^2027-([a-z]+)-tti-unse$/)) && TTI_KO[m[1]]) return `띠와 생일로 보는 전통 토정비결도 궁금하다면 ${fam('saju', `${SJ}/tojeong/2027/${m[1]}`, `2027 ${TTI_KO[m[1]]}띠 토정비결`, 'guide')}에서 월별로 읽어 볼 수 있어요.`;
  if (/^(2027-sinnyeon-unse|2027-tojeong-vs-saju|2027-samjae-tti|1967-yangtti-hwangap-2027)$/.test(slug)) return `사주와 다른 방식으로 한 해를 보고 싶다면 사주핀다AI의 ${fam('saju', `${SJ}/tojeong/2027`, '2027 토정비결', 'guide')}도 함께 비교해 보세요.`;
  if (slug === 'tti-gunghap-pyo') return `두 사람 사이에서 막히는 지점이 따로 있다면 ${fam('saju', `${SJ}/t/gunghap`, 'AI 궁합 선생님', 'guide')}에게 상황을 적고 이어서 물어볼 수 있어요.`;
  if (slug === 'jaemulun-saju-boneun-beop') return `내 사주로 돈 흐름을 구체적으로 물어보고 싶다면 ${fam('saju', `${SJ}/t/money`, 'AI 재물운 선생님', 'guide')}과 1:1로 이야기할 수 있어요.`;
  if (/^(manseryeok-boneun-beop|daeun-boneun-beop)$/.test(slug)) return `만세력과 대운표를 매일 열어 본다면 앱처럼 쓰는 ${fam('insang', 'https://insang.pinda.kr/', '인생핀다', 'guide')}가 편해요. 오늘의 운세도 같이 나와요.`;
  return `풀이를 읽고 내 상황에 맞춰 더 묻고 싶다면 ${fam('saju', `${SJ}/t`, 'AI 사주 선생님', 'guide')}에게 이어서 물어볼 수 있어요.`;
}
import { GAN, ZHI, GK, ZK, EL, STEM_IMG, ANIMALS, STEM_ID, sipsin, groupOf, branchRel, stemHap, stemChung, GROUP_WORD, MBTI_TYPES } from '../src/core/saju.js';

const UPDATED = '2026-12-03';
const BR_SEASON = ['한겨울', '늦겨울', '초봄', '봄 한가운데', '늦봄', '초여름', '한여름', '늦여름', '초가을', '가을 한가운데', '늦가을', '초겨울'];
const SIP_MEAN = { 비견: '나와 같은 기운이 발밑을 받쳐 줘서 자기 기준이 분명하고 스스로 서려는 힘이 커요', 겁재: '나와 닮은 다른 기운이 곁에 있어 승부욕과 추진력이 강하고 사람과 얽히는 일이 많아요', 식신: '내가 낳는 기운 위에 앉아 있어 느긋하게 만들고 즐기는 재주가 타고났어요', 상관: '재치 있게 표현하는 기운 위에 앉아 있어 말과 아이디어가 빠르고 틀을 깨고 싶어 해요', 편재: '흐르는 돈과 기회의 기운 위에 앉아 있어 활동 반경이 넓고 판을 읽는 감각이 좋아요', 정재: '꾸준한 결실의 기운 위에 앉아 있어 살림 감각과 현실 판단이 탄탄해요', 편관: '나를 강하게 단련하는 기운 위에 앉아 있어 긴장 속에서 책임을 지는 힘이 커요', 정관: '반듯한 규칙의 기운 위에 앉아 있어 신뢰와 절제를 중요하게 여겨요', 편인: '남다른 생각의 기운 위에 앉아 있어 한 가지를 깊이 파고드는 직관이 있어요', 정인: '나를 보살피는 기운 위에 앉아 있어 배움과 도움의 복이 따르고 생각이 깊어요' };
const UN_MEAN = { 장생: '막 태어나 쑥쑥 자라는 자리라 새로 배우고 시작하는 힘이 좋아요', 목욕: '막 씻고 세상에 나서는 자리라 풋풋하고 멋과 호기심이 많아요', 관대: '옷을 갖춰 입고 사회에 나서는 자리라 자신감과 포부가 커요', 건록: '제 힘으로 녹을 받는 자리라 독립심과 실행력이 탄탄해요', 제왕: '기운이 정점에 오른 자리라 주도력이 강하고 물러서기를 싫어해요', 쇠: '정점을 지나 노련해지는 자리라 신중하고 안정감을 중시해요', 병: '기운을 안으로 거두는 자리라 감수성이 깊고 남의 사정을 잘 헤아려요', 사: '움직임을 멈추고 생각이 깊어지는 자리라 집중력과 탐구심이 좋아요', 묘: '기운을 창고에 저장하는 자리라 모으고 지키는 힘이 있어요', 절: '끊어진 자리에서 새로 이어지는 자리라 변화에 강하고 전환이 빨라요', 태: '새 기운이 잉태되는 자리라 구상과 가능성이 많아요', 양: '뱃속에서 자라는 자리라 보살핌 속에서 차근차근 준비하는 힘이 있어요' };
const UNSEONG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'], US = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
const unseong = (s, b) => UNSEONG[s % 2 === 0 ? ((b - US[s]) % 12 + 12) % 12 : ((US[s] - b) % 12 + 12) % 12];
const HIDDEN = [[8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2], [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8]];
const ST_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
const THEME = { 비겁: '내 힘으로 밀고 가는 해', 식상: '표현하고 내놓는 해', 재성: '돈과 기회가 움직이는 해', 관성: '책임과 평가가 커지는 해', 인성: '배우고 재정비하는 해' };
const pillarIdx = (s, b) => (((6 * s - 5 * b) % 60) + 60) % 60;

export function iljuMeta(c) {   // c = characters[i]
  const s = c.si, b = c.bi, main = HIDDEN[b].at(-1);
  const brSip = sipsin(s, main), un = unseong(s, b);
  // 2027 丁未
  const ySip = sipsin(s, 3), yBr = sipsin(s, 5), rel = branchRel(b, 7);
  // 궁합: 천간합+지지육합(천지덕합), 삼합 짝, 천극지충
  const hapS = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4][s], hapB = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2][b];
  const best = [pillarIdx(hapS, hapB)];
  const tri = [(b + 4) % 12, (b + 8) % 12];
  for (const tb of tri) { const cand = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x % 2 === tb % 2 && ((ST_EL[x] - ST_EL[s] + 5) % 5 === 4 || (ST_EL[x] - ST_EL[s] + 5) % 5 === 1)); if (cand.length) best.push(pillarIdx(cand[0], tb)); }
  const chS = s < 4 ? s + 6 : s >= 6 ? s - 6 : null, chB = (b + 6) % 12;
  const clash = [chS != null ? pillarIdx(chS, chB) : pillarIdx((s + 6) % 10, chB)];
  return { brSip, un, ySip, yBr, rel, best: [...new Set(best)].slice(0, 3), clash, hidden: HIDDEN[b].map(h => GK[h]).join('·'), hapS, hapB, chB };
}

export function iljuIndex(ctx) {
  const cr = crumbs([['/', '홈'], ['/ilju/', '60갑자 일주 사전']]);
  const groups = GK.split('').map((k, s) => ({ k, s, list: ctx.ilju.filter(c => c.si === s) }));
  const body = `${cr.html}<section class="page-head"><div class="narrow"><p class="kicker">60갑자 일주 사전</p><h1>일주로 보는 60가지 사용설명서</h1><p class="lead">일주는 태어난 날의 두 글자예요. 위 글자(일간)가 나 자신, 아래 글자(일지)가 내가 딛고 선 자리예요. 내 일주를 모르면 생년월일로 바로 찾아 드려요.</p></div></section>
<section style="padding:10px 0"><div class="narrow"><div data-app="inline" data-to="saju" data-title="내 일주는 무엇일까요?" data-button="내 일주 찾기"></div></div></section>
<section class="blk"><div class="wrap">${groups.map(g => `<h2 style="font-size:24px;margin:28px 0 12px">${g.k}${GAN[g.s]} 일간 <small style="font:600 14.5px var(--sans);color:var(--mute)">${g.s % 2 ? '음' : '양'}${EL[ST_EL[g.s]]} · ${STEM_IMG[g.s]}</small></h2><div class="ilju-grid">${g.list.map(c => `<a href="/ilju/${c.id}/"><img src="/img/t/${c.id}.webp" alt="${c.ko}일주 캐릭터" width="96" height="96" loading="lazy">${c.ko}일주<small>${c.ganji} · ${c.animal}</small></a>`).join('')}</div>`).join('')}</div></section>
<section class="blk soft"><div class="narrow prose"><h2>일주란 무엇인가요</h2><p>사주는 연주, 월주, 일주, 시주 네 기둥으로 이루어져요. 그중 일주는 나 자신과 가장 가까운 자리를 뜻해요. 열 개의 천간과 열두 개의 지지가 짝을 이뤄 60가지가 나오고, 60일마다 한 번씩 돌아와요.</p><p>일주만으로 사람을 다 알 수는 없어요. 태어난 달(월지)과 나머지 글자, MBTI 같은 지금의 선택이 더해져야 해요. 그래서 일주 풀이 끝마다 MBTI별 차이를 함께 정리했어요. 자세한 설명은 <a href="/guide/ilju-ran/">일주란 무엇인가</a>에 있어요.</p></div></section>`;
  return page({ path: '/ilju/', title: '60갑자 일주 사전 | 일주별 성격, 궁합, MBTI별 차이', desc: '갑자일주부터 계해일주까지 60갑자 일주의 사주 원국 구조, 성격, 사용설명서, 잘 맞는 일주, 2027년 흐름과 MBTI별 차이를 캐릭터와 함께 한눈에 정리했어요.', body,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: '60갑자 일주', numberOfItems: 60, itemListElement: ctx.ilju.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.ko}일주`, url: abs(`/ilju/${c.id}/`) })) }] });
}

export function iljuPage(c, ctx) {
  const m = iljuMeta(c), g = ctx.guide[c.id] || {}, path = `/ilju/${c.id}/`, s = c.si, b = c.bi;
  const cr = crumbs([['/', '홈'], ['/ilju/', '일주 사전'], [path, `${c.ko}일주`]]);
  const by = i => ctx.ilju[i], link = x => `<a href="/ilju/${x.id}/">${x.ko}일주</a>`;
  const relText = m.rel.includes('충') ? `일지 ${ZK[b]}와 미(未)가 충이라 자리와 생활에 변화가 생기기 쉬워요. 미뤄 둔 정리를 하기에 맞는 해예요.` : m.rel.includes('육합') ? `일지 ${ZK[b]}와 미(未)가 육합이라 생활 기반이 편안하게 받쳐 주는 해예요.` : m.rel.includes('삼합') ? `일지 ${ZK[b]}와 미(未)가 삼합으로 묶여 사람과 손발이 맞는 일이 늘어요.` : m.rel.includes('같은 글자') ? `일지와 같은 미(未)가 다시 와서 나를 돌아보고 기반을 다지는 해예요.` : m.rel.includes('형') || m.rel.includes('원진') || m.rel.includes('해') ? `일지 ${ZK[b]}와 미(未) 사이에 ${m.rel.filter(x => ['형', '원진', '해', '파'].includes(x)).join('·')}이 있어 가까운 관계에서 사소한 마찰을 그때그때 푸는 게 좋아요.` : `일지 ${ZK[b]}와 미(未)는 큰 합이나 충이 없어 생활 기반은 잔잔한 편이에요.`;
  const faqs = [
    { q: `내가 ${c.ko}일주인지 어떻게 확인하나요?`, a: `일주는 태어난 날로 정해져요. 무료 사주 도구에 생년월일을 넣으면 만세력에서 일주를 바로 확인할 수 있어요. ${c.ko}일주는 60일에 한 번 돌아와요.` },
    { q: `${c.ko}일주와 잘 맞는 일주는 무엇인가요?`, a: `천간과 지지가 함께 합을 이루는 ${by(m.best[0]).ko}일주가 대표적이에요.${m.best[1] != null ? ` 지지가 삼합으로 묶이는 ${m.best.slice(1).map(i => by(i).ko + '일주').join(', ')}도 호흡이 좋아요.` : ''} 다만 궁합은 일주만으로 정해지지 않아 두 사람의 사주 전체와 소통 방식을 함께 봐야 해요.` },
    { q: `${c.ko}일주의 2027년 운세는 어떤가요?`, a: `2027년 정미년의 천간 정은 ${c.stem}${EL[ST_EL[s]]} 일간에게 ${m.ySip}, 지지 미는 ${m.yBr}이에요. 일주만 놓고 보면 "${THEME[groupOf(m.yBr)]}"에 가까워요. 실제 흐름은 월주와 대운까지 봐야 해서 내 생년월일로 확인해 보시길 권해요.` },
  ];
  const body = `${cr.html}
<article><section class="page-head"><div class="wrap"><div class="r-hero" style="--c:var(--el${ST_EL[s]})"><img src="/img/ilju/${c.id}.webp" alt="${c.ko}일주 캐릭터 ${esc(c.name)}" width="320" height="320">
<div><p class="kicker">60갑자 일주 사전 · ${c.index + 1}번째</p><h1>${c.ko}일주 <span>${c.ganji}</span> 성격과 궁합, 사용설명서</h1><p class="r-title">${esc(c.name)}</p><p class="r-sum">${esc(g.manual || c.oneLiner)}</p><p class="r-meta">작성 ${UPDATED} · 팔자핀다 편집팀</p></div></div></div></section>
<section class="blk"><div class="narrow prose">
<h2 id="basic">${c.ko}일주 한눈에 보기</h2>
<div class="keyfacts"><div><b>일간</b>${c.stem}(${GAN[s]}) · ${s % 2 ? '음' : '양'}${EL[ST_EL[s]]} · ${STEM_IMG[s]}</div><div><b>일지</b>${c.branch}(${ZHI[b]}) · ${c.branchElement} · ${c.animal} · ${BR_SEASON[b]}</div><div><b>일지의 십성</b>${m.brSip}</div><div><b>12운성</b>${m.un}</div><div><b>지장간</b>${m.hidden}</div><div><b>60갑자 순서</b>${c.index + 1}번째</div></div>
<p>${c.ko}(${c.ganji})일주는 일간 ${c.stem}${EL[ST_EL[s]]}(${STEM_IMG[s]})이 일지 ${c.branch}${c.branchElement}(${BR_SEASON[b]}의 ${c.animal}) 위에 앉은 구조예요. 일지의 본기는 일간에게 <strong>${m.brSip}</strong>이라 ${SIP_MEAN[m.brSip]}.</p>
<p>12운성으로는 <strong>${m.un}</strong> 자리예요. ${UN_MEAN[m.un]}. 지장간에는 ${m.hidden}이 들어 있어 겉으로 보이는 모습 아래에 여러 기운이 함께 움직여요.</p>
<h2 id="manual">${c.ko}일주 사용설명서</h2>
<div class="guide">${[['작동 방식', g.manual], ['과열 신호', g.overheat], ['충전법', g.recharge], ['일할 때', g.work], ['관계에서', g.love], ['돈 앞에서', g.money]].filter(x => x[1]).map(x => `<div><h4>${x[0]}</h4><p>${esc(x[1])}</p></div>`).join('')}</div>
<div class="twocol"><div><h3>강점</h3><ul>${c.strengths.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>조심할 점</h3><ul>${c.cautions.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<div data-app="inline" data-to="saju" data-title="나도 ${c.ko}일주일까? 내 사주 여덟 글자 바로 보기" data-button="무료로 확인"></div>
<h2 id="mbti">${c.ko}일주는 MBTI에 따라 어떻게 달라질까</h2>
<p>같은 ${c.ko}일주라도 MBTI에 따라 쓰는 방식이 달라요. 일간 ${c.stem}${EL[ST_EL[s]]}과 16유형을 맞춘 조합 이름이에요. 유형을 누르면 풀이 전체를 볼 수 있어요.</p>
<div class="tbl-wrap"><table><thead><tr><th>MBTI</th><th>${c.stem}${EL[ST_EL[s]]} 일간과 만나면</th><th>반복되는 패턴</th></tr></thead><tbody>${MBTI_TYPES.map(t => { const x = ctx.combos[t]?.[STEM_ID[s]]; return x ? `<tr><td><a href="/mbti/${t.toLowerCase()}/#${STEM_ID[s]}"><strong>${t}</strong></a></td><td>${esc(x.title)}</td><td>${esc(x.pattern)}</td></tr>` : ''; }).join('')}</tbody></table></div>
<h2 id="match">${c.ko}일주와 잘 맞는 일주, 부딪히는 일주</h2>
<p><strong>잘 맞는 일주</strong>: ${link(by(m.best[0]))}와는 천간 ${c.stem}${GK[m.hapS]}합과 지지 ${c.branch}${ZK[m.hapB]}합이 함께 드는 천지덕합이라 끌림과 호흡이 모두 좋다고 봐요.${m.best.length > 1 ? ` ${m.best.slice(1).map(i => link(by(i))).join(', ')}와는 지지가 삼합으로 묶여 같은 방향을 볼 때 힘이 커져요.` : ''}</p>
<p><strong>조율이 필요한 일주</strong>: ${link(by(m.clash[0]))}와는 지지 ${c.branch}${ZK[m.chB]}충${s < 4 || s >= 6 ? '에 천간의 충까지 겹쳐' : '이 있어'} 속도와 방식이 엇갈리기 쉬워요. 부딪히는 만큼 서로를 움직이게 하는 사이이기도 해요.</p>
<p>두 사람의 생년월일로 보는 항목별 궁합은 <a href="/gunghap/">무료 궁합</a>에서 바로 확인할 수 있어요.</p>
<h2 id="y2027">${c.ko}일주 2027년 정미년 흐름</h2>
<p>2027년의 천간 정(丁)은 ${c.stem}${EL[ST_EL[s]]} 일간에게 <strong>${m.ySip}</strong>, 지지 미(未)는 <strong>${m.yBr}</strong>이에요. ${GROUP_WORD[groupOf(m.yBr)]}이 한 해의 바탕에 깔리고, ${GROUP_WORD[groupOf(m.ySip)]}이 겉으로 드러나요. 일주만 놓고 보면 "${THEME[groupOf(m.yBr)]}"예요.</p>
<p>${relText} 다만 이것은 일주 두 글자만 본 큰 그림이에요. 월주와 대운에 따라 실제 흐름은 달라져요. <a href="/2027/">2027 정미년 운세</a>에서 내 사주로 열두 달 지수를 무료로 확인해 보세요.</p>
<h2 id="faq">자주 묻는 질문</h2>${faqHtml(faqs)}
<h2 id="more">함께 보면 좋은 일주</h2>
<p>같은 ${c.stem}${EL[ST_EL[s]]} 일간: ${ctx.ilju.filter(x => x.si === s && x.id !== c.id).map(link).join(' · ')}</p>
<p>60갑자 앞뒤: ${link(by((c.index + 59) % 60))} ← ${c.ko}일주 → ${link(by((c.index + 1) % 60))}</p>
<p class="fam-next">같은 ${c.ko}일주를 일러스트 도감으로 보고 싶다면 사주핀다AI의 ${fam('saju', `${SJ}/ilju/${c.id}`, `${c.ko}일주 도감`, 'ilju')}도 함께 읽어 보세요. 내 일주를 두고 궁금한 점은 AI 선생님에게 바로 물어볼 수 있어요.</p>
</div></section></article>`;
  return page({ path, type: 'article', og: `/og/ilju-${c.id}.jpg`, title: `${c.ko}일주 성격, 궁합, 2027년 운세 | MBTI별 차이까지`, desc: `${c.ko}일주(${c.ganji})는 ${c.stem}${EL[ST_EL[s]]} 일간이 ${c.branch}${c.branchElement} 위에 앉은 일주예요. 일지 ${m.brSip}, 12운성 ${m.un}. 사용설명서, 잘 맞는 일주, 2027년 흐름, MBTI 16유형별 차이를 정리했어요.`, body,
    jsonld: [cr.ld, faqLd(faqs), { '@context': 'https://schema.org', '@type': 'Article', headline: `${c.ko}일주 성격과 궁합, 사용설명서`, image: abs(`/img/ilju/${c.id}.webp`), datePublished: UPDATED, dateModified: UPDATED, author: { '@type': 'Organization', name: '팔자핀다 편집팀', url: abs('/about/') }, publisher: { '@id': abs('/#org') }, mainEntityOfPage: abs(path) }] });
}

export function mbtiIndex(ctx) {
  const cr = crumbs([['/', '홈'], ['/mbti/', 'MBTI × 사주']]);
  return page({ path: '/mbti/', title: 'MBTI × 사주 | 16유형을 일간 10가지로 다시 읽기', desc: '같은 MBTI인데 왜 다를까요. INFP, ENTJ 등 16유형을 사주의 일간 10가지로 나눠 160가지 조합으로 풀었어요. 내 유형을 골라 읽어 보세요.',
    body: `${cr.html}<section class="page-head"><div class="narrow"><p class="kicker">MBTI × 사주</p><h1>같은 MBTI, 다른 사람. 일간이 갈라요</h1><p class="lead">MBTI는 지금의 내가 고른 선호이고, 사주의 일간은 타고난 재료예요. 16유형을 일간 10가지로 나누면 160가지의 서로 다른 사람이 나와요.</p></div></section>
<section class="blk"><div class="wrap"><div class="mbti-grid">${ctx.types.map(t => `<a href="/mbti/${t.toLowerCase()}/"><b>${t}</b><span>${esc(ctx.mbti[t]?.nick || '')}</span></a>`).join('')}</div>
<div style="max-width:720px;margin:28px auto 0"><div data-app="inline" data-to="saju" data-title="내 일간과 MBTI 조합, 바로 찾아보기" data-button="무료로 보기"></div></div></div></section>
<section class="blk soft"><div class="narrow prose"><h2>왜 일간으로 나눠 보나요</h2><p>일간은 태어난 날의 천간으로, 사주에서 나 자신을 뜻해요. 큰 나무(갑), 덩굴(을), 태양(병), 촛불(정), 큰 산(무), 논밭(기), 쇠(경), 보석(신), 바다(임), 샘물(계)의 열 가지예요. 같은 내향형이라도 태양 같은 병화 일간은 속에서 드러내고 싶은 마음이 끓고, 샘물 같은 계수 일간은 조용함이 편안해요.</p><p>더 자세한 이야기는 <a href="/guide/same-mbti-different-saju/">같은 MBTI인데 왜 이렇게 다를까</a>와 <a href="/guide/saju-mbti-chai/">사주와 MBTI의 차이</a>에서 읽을 수 있어요.</p></div></section>`,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: 'MBTI 16유형 × 사주', numberOfItems: 16, itemListElement: ctx.types.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t} × 사주`, url: abs(`/mbti/${t.toLowerCase()}/`) })) }] });
}

export function mbtiPage(t, ctx) {
  const M = ctx.mbti[t] || {}, path = `/mbti/${t.toLowerCase()}/`, cr = crumbs([['/', '홈'], ['/mbti/', 'MBTI × 사주'], [path, t]]);
  const faqs = (M.faq || []).concat([{ q: `${t}인데 내 일간은 어떻게 알 수 있나요?`, a: '일간은 태어난 날로 정해져요. 무료 사주 도구에 생년월일과 MBTI를 넣으면 내 일간과 이 유형의 조합 풀이가 바로 나와요.' }]);
  const others = ctx.types.filter(x => x !== t && (x.slice(1, 3) === t.slice(1, 3)));
  const body = `${cr.html}<article><section class="page-head"><div class="narrow"><p class="kicker">MBTI × 사주 · ${esc(M.nick || '')}</p><h1>${t} × 사주: 같은 ${t}도 일간에 따라 이렇게 달라요</h1><p class="lead">${esc(M.summary || '')}</p><p class="hint">작성 ${UPDATED} · 팔자핀다 편집팀</p></div></section>
<section class="blk"><div class="narrow prose">
<h2 id="base">${t}는 에너지를 이렇게 써요</h2><p>${esc(M.energy || '')}</p><p><strong>지칠 때</strong>: ${esc(M.stress || '')}</p>
<h2 id="saju">사주와 함께 볼 때</h2><p>${esc(M.sajuView || '')}</p>
<ul><li><strong>${t}다움이 더 강해지는 일간</strong>: ${esc(M.strongWith || '')}</li><li><strong>겉과 속의 온도 차가 큰 일간</strong>: ${esc(M.softWith || '')}</li></ul>
<div data-app="inline" data-to="saju" data-title="내 일간은 무엇일까? ${t}와의 조합 바로 보기" data-button="무료로 확인"></div>
<h2 id="stems">일간 10가지로 나눈 ${t}</h2>
${STEM_ID.map((id, s) => { const x = ctx.combos[t]?.[id]; if (!x) return ''; return `<section class="stem-sec" id="${id}" style="--c:var(--el${ST_EL[s]})"><h3>${GK[s]}${EL[ST_EL[s]]} ${t}: ${esc(x.title)} <small>${GAN[s]} · ${s % 2 ? '음' : '양'}${EL[ST_EL[s]]} · ${STEM_IMG[s]}</small></h3><p>${esc(x.summary)}</p><ul><li><strong>반복되는 패턴</strong>: ${esc(x.pattern)}</li><li><strong>빛나는 순간</strong>: ${esc(x.strength)}</li><li><strong>과열 신호</strong>: ${esc(x.caution)}</li><li><strong>오늘의 사용법</strong>: ${esc(x.tip)}</li></ul><p style="font-size:14.5px">${GK[s]}${EL[ST_EL[s]]} 일간의 일주: ${ctx.ilju.filter(c => c.si === s).map(c => `<a href="/ilju/${c.id}/">${c.ko}</a>`).join(' · ')}</p></section>`; }).join('')}
<h2 id="faq">자주 묻는 질문</h2>${faqHtml(faqs)}
<h2>다른 유형도 읽어 보기</h2><p>${others.map(x => `<a href="/mbti/${x.toLowerCase()}/">${x}</a>`).join(' · ')} · <a href="/mbti/">16유형 전체</a></p>
</div></section></article>`;
  return page({ path, type: 'article', og: `/og/mbti-${t.toLowerCase()}.jpg`, title: `${t} 사주로 보면? 일간 10가지로 나눈 ${t} 유형 풀이`, desc: `같은 ${t}라도 사주의 일간에 따라 달라요. 갑목부터 계수까지 일간 10가지와 ${t}의 조합을 패턴, 강점, 과열 신호, 사용법으로 풀었어요.`, body,
    jsonld: [cr.ld, faqLd(faqs), { '@context': 'https://schema.org', '@type': 'Article', headline: `${t} × 사주: 일간 10가지로 나눈 ${t}`, datePublished: UPDATED, dateModified: UPDATED, author: { '@type': 'Organization', name: '팔자핀다 편집팀', url: abs('/about/') }, publisher: { '@id': abs('/#org') }, mainEntityOfPage: abs(path) }] });
}

const CTA = {
  saju: ['saju', '내 사주 여덟 글자와 MBTI 조합, 바로 확인해 보세요', '무료로 보기', '/saju/', '무료 사주 × MBTI 사용설명서'],
  2027: ['2027', '내 사주로 보는 2027년 열두 달 지수', '무료로 보기', '/2027/', '2027 정미년 운세'],
  gunghap: ['gunghap', '두 사람의 생년월일로 보는 진짜 궁합', '궁합 보러 가기', '/gunghap/', '무료 궁합'],
  manse: ['manse', '절기 기준 만세력, 바로 조회해 보세요', '만세력 조회', '/manse/', '무료 만세력'],
  tti: ['tti', '1~2월생이라면, 입춘 기준 내 띠 확인', '내 띠 확인', '/tti/', '내 띠 계산기'],
  wealth: ['wealth', '내 재물 체질, 무료로 확인해 보세요', '무료로 보기', '/wealth/', '재물 체질'],
};
export const articleCard = a => `<a class="a-card" href="/guide/${a.slug}/">${a.hasOg ? `<img src="/og/guide-${a.slug}.jpg" alt="" width="1200" height="630" loading="lazy">` : ''}<div><small>${esc(a.category)}</small><b>${esc(a.title)}</b><p>${esc(a.description)}</p></div></a>`;

export function guideIndex(ctx) {
  const cr = crumbs([['/', '홈'], ['/guide/', '가이드']]);
  const cats = [...new Set(ctx.articles.map(a => a.category))];
  return page({ path: '/guide/', title: '사주 가이드 | 2027 신년운세, 만세력 보는 법, 사주와 MBTI', desc: `2027 정미년 12띠별 신년운세부터 삼재, 만세력 보는 법, 십성, 대운, 사주와 MBTI 차이까지. 팔자핀다 사주 가이드 글 ${ctx.articles.length}편을 주제별로 알기 쉽게 모았어요.`,
    body: `${cr.html}<section class="page-head"><div class="narrow"><p class="kicker">가이드</p><h1>쉬운 말로 읽는 사주 가이드</h1><p class="lead">2027 신년운세부터 만세력 보는 법까지. 절기 시각 같은 사실은 계산값과 대조해서 써요.</p></div></section>
<section class="blk"><div class="wrap">${cats.map(cat => `<h2 style="font-size:26px;margin:30px 0 14px" id="${encodeURIComponent(cat)}">${esc(cat)}</h2><div class="a-list">${ctx.articles.filter(a => a.category === cat).map(articleCard).join('')}</div>`).join('')}</div></section>`,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '팔자핀다 가이드', url: abs('/guide/'), hasPart: ctx.articles.map(a => ({ '@type': 'Article', headline: a.title, url: abs(`/guide/${a.slug}/`) })) }] });
}

export function guidePage(a, ctx) {
  const path = `/guide/${a.slug}/`, cr = crumbs([['/', '홈'], ['/guide/', '가이드'], [path, a.title]]);
  const toc = []; let html = renderMd(a.body, toc);
  const cta = CTA[a.cta] || CTA.saju;
  // 두 번째 소제목 앞에 입력 위젯
  const at = html.indexOf('<h2 id="s3"'); const widget = `<div data-app="inline" data-to="${cta[0]}" data-title="${esc(cta[1])}" data-button="${esc(cta[2])}"></div>`;
  html = at > 0 ? html.slice(0, at) + widget + html.slice(at) : html + widget;
  const related = [...ctx.articles.filter(x => x.slug !== a.slug && x.category === a.category), ...ctx.articles.filter(x => x.slug !== a.slug && x.category !== a.category)].slice(0, 6);
  const words = a.body.length;
  const body = `${cr.html}<article class="article"><p class="kicker" style="margin-top:22px">${esc(a.category)}</p><h1>${esc(a.title)}</h1>
<p class="a-meta"><span>작성 ${a.date}</span><span>최종 수정 ${a.updated || a.date}</span><span>팔자핀다 편집팀</span><span>읽는 시간 약 ${Math.max(3, Math.round(words / 600))}분</span></p>
${a.hasOg ? `<img class="a-hero" src="/og/guide-${a.slug}.jpg" alt="${esc(a.title)}" width="1200" height="630">` : ''}
<div class="a-sum"><b>한눈에 보기</b><ul>${(a.summary || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
<nav class="a-toc" aria-label="목차"><b>목차</b><ol>${toc.map(x => `<li><a href="#${x.id}">${esc(x.text)}</a></li>`).join('')}</ol></nav>
<div class="prose">${html}</div>
<div class="cta-box"><h3>${esc(cta[1])}</h3><p>가입도 이메일도 없이 바로 결과가 나와요.</p><a class="btn btn-primary" href="${cta[3]}">${esc(cta[4])} 열기</a></div>
<p class="fam-next">${guideFamily(a.slug)}</p>
${a.faq?.length ? `<h2 style="font-size:25px;margin:40px 0 16px">자주 묻는 질문</h2>${faqHtml(a.faq)}` : ''}
<p class="hint" style="margin-top:22px">이 글은 AI의 도움을 받아 작성했고, 절기 시각과 간지는 팔자핀다 만세력 엔진의 계산값과 대조했어요. 사주 풀이는 참고 콘텐츠이며 결과를 보장하지 않아요.</p>
<h2 style="font-size:25px;margin:44px 0 16px">이어서 읽기</h2></article>
<div class="wrap"><div class="a-list">${related.map(articleCard).join('')}</div></div>`;
  return page({ path, type: 'article', og: a.hasOg ? `/og/guide-${a.slug}.jpg` : '/og/default.jpg', title: `${a.title} | 팔자핀다`, desc: a.description, body,
    extraHead: `<meta property="article:published_time" content="${a.date}">\n<meta property="article:modified_time" content="${a.updated || a.date}">\n<meta name="keywords" content="${esc((a.keywords || []).join(', '))}">\n`,
    jsonld: [cr.ld, ...(a.faq?.length ? [faqLd(a.faq)] : []), { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, image: abs(a.hasOg ? `/og/guide-${a.slug}.jpg` : '/og/default.jpg'), datePublished: a.date, dateModified: a.updated || a.date, wordCount: words, articleSection: a.category, keywords: (a.keywords || []).join(', '), inLanguage: 'ko', author: { '@type': 'Organization', name: '팔자핀다 편집팀', url: abs('/about/') }, publisher: { '@id': abs('/#org') }, mainEntityOfPage: abs(path) }] });
}
