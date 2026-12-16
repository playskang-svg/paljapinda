// 홈, 도구, 가격, FAQ, 소개, 약관 등 고정 페이지
import { BRAND, PLANS, PRODUCTS, planById, won } from '../src/brand.js';
import { page, esc, abs, crumbs, faqLd, faqHtml, ORG, fam } from './layout.js';
import { chart, yearFlow, wealth, mbtiSync } from '../src/core/saju.js';
import { manseTable, elementBars, flowChart, wealthCard, syncView, md } from '../src/client/ui.js';

const UPDATED = '2026-12-03';
const totalSections = PLANS.find(p => p.id === 'all3').products.reduce((n, k) => n + PRODUCTS[k].sections.length, 0);
const app = (name, attrs = '') => `<div data-app="${name}"${attrs}></div>`;
const toolLd = (name, path, desc) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: abs(path), description: desc, applicationCategory: 'LifestyleApplication', operatingSystem: 'All', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, provider: { '@id': abs('/#org') } });
const productLd = (id, path) => { const p = planById(id), P = PRODUCTS[p.products[0]]; return { '@context': 'https://schema.org', '@type': 'Product', name: `${BRAND.name} ${p.label}`, description: p.products.map(k => PRODUCTS[k].lead).join(' / '), image: abs('/og/default.jpg'), brand: { '@type': 'Brand', name: BRAND.name }, offers: { '@type': 'Offer', url: abs(path), price: String(p.price), priceCurrency: 'KRW', availability: 'https://schema.org/InStock' } }; };

export const FAQ = [
  { q: '정말 가입이나 이메일 없이 바로 볼 수 있나요?', a: '네. 생년월일을 넣으면 그 자리에서 만세력, 오행, 십성, 대운, 사주 × MBTI 풀이, 2027년 월별 흐름까지 나와요. 무료 결과는 전부 내 기기에서 계산해서 서버로 생년월일을 보내지 않아요.' },
  { q: '태어난 시간을 모르면 볼 수 없나요?', a: '볼 수 있어요. 시간을 모르면 연주, 월주, 일주 여섯 글자로 풀어요. 나를 뜻하는 일간과 일주는 시간과 상관없이 정해지기 때문에 성향과 큰 흐름은 충분히 읽을 수 있어요. 시간을 알게 되면 다시 넣어 시주까지 확인하면 돼요.' },
  { q: '만세력은 어떤 기준으로 계산하나요?', a: '연주와 월주는 한국천문연구원의 24절기 시각(1920~2028년, 분 단위)을 기준으로 절입 순간에 바뀌게 계산해요. 일주는 율리우스 적일 기반 60갑자로 세우고, 서머타임 시행 기간과 과거 표준시 변경도 반영해요. 음력 생일은 천문연 기준 음양력 표로 양력으로 바꿔요.' },
  { q: '사주와 MBTI를 왜 같이 보나요?', a: '사주는 태어난 순간으로 정해지는 기질의 재료이고, MBTI는 지금의 내가 고른 선호예요. 둘을 겹쳐 보면 타고난 대로 쓰는 힘과, 겉과 속의 온도 차가 나는 지점이 드러나요. 같은 일주라도 MBTI에 따라, 같은 MBTI라도 일간에 따라 쓰는 방식이 달라요.' },
  { q: '"사주가 가리키는 MBTI"는 어떻게 나온 건가요?', a: '오행 세력과 십성 분포를 네 가지 선호 축에 대응시켜 계산한 참고 지표예요. 정식 MBTI 검사를 대신하지 않아요. 실제 MBTI와 다른 축은 틀렸다는 뜻이 아니라 타고난 기운과 지금의 선택이 다른 지점으로 읽어요.' },
  { q: '무료 결과의 풀이는 AI가 그때그때 쓰나요?', a: '아니요. 무료 결과는 규칙 계산과 미리 준비해 둔 풀이 데이터(일간 × MBTI 160가지, 일주 60가지)로 만들어요. 그래서 같은 입력이면 언제나 같은 결과가 나오고 기다릴 필요가 없어요. 유료 심화 리포트만 계산값을 근거로 AI가 한 사람을 위해 새로 써요.' },
  { q: '심화 리포트는 무엇이 다른가요?', a: `무료 결과의 계산값을 바탕으로 장마다 1,800자 이상씩 풀어 쓴 글이에요. 팔자 사용설명서 12장, 2027 연간 리포트 12장, 재물 사용설명서 10장이고, 세 가지를 묶으면 ${totalSections}장이에요. 목차는 결제 전에 모두 공개하고 샘플 리포트도 볼 수 있어요.` },
  { q: '결제하면 얼마나 기다려야 하나요?', a: '결제가 확인되면 바로 리포트 화면이 열리고, 첫 장부터 차례로 채워져요. 한 장이 완성되는 데 보통 1분 안팎이고, 완성된 장부터 읽을 수 있어요. 이메일로 따로 기다릴 필요가 없어요.' },
  { q: '한 번 산 리포트는 다시 볼 수 있나요?', a: '네. 결제 뒤 열린 리포트 주소를 저장해 두면 언제든 다시 볼 수 있고, 같은 기기에서는 "내 리포트"에도 남아요. 인쇄 기능으로 PDF 저장도 할 수 있어요.' },
  { q: '환불은 어떻게 되나요?', a: '결제 후 리포트 작성이 시작되기 전이라면 7일 안에 전액 환불해 드려요. 작성이 시작된 디지털 콘텐츠는 원칙적으로 환불이 어렵지만, 오류로 리포트를 보지 못했다면 전액 환불해요. 자세한 내용은 환불 안내에 있어요.' },
  { q: '음력 생일이나 윤달 생일도 되나요?', a: '돼요. 입력 칸에서 음력 또는 음력 윤달을 고르면 천문연 기준 음양력 표로 양력 날짜를 찾아 계산해요. 그 해에 없는 윤달을 고르면 알려 드려요.' },
  { q: '밤 11시대에 태어났는데 일주가 사이트마다 달라요.', a: '밤 11시부터 자정 사이(야자시)를 당일로 볼지 다음 날로 볼지 학파마다 달라서 그래요. 팔자핀다는 기본값으로 당일 일주를 쓰고, 계산 옵션에서 다음 날 일주 방식도 고를 수 있어요. 두 결과를 모두 보고 판단하시길 권해요.' },
  { q: '사주 풀이를 얼마나 믿어야 하나요?', a: '사주는 과학적으로 검증된 예측 도구가 아니라 오래 이어진 해석 체계예요. 팔자핀다는 운명을 맞히려 하지 않고, 나를 돌아보는 질문과 실천 거리를 드리는 데 초점을 둬요. 건강, 법률, 투자 같은 결정은 전문가와 상의해 주세요.' },
  { q: '내 정보는 어떻게 다뤄지나요?', a: '무료 결과는 기기 안에서만 계산하고 편의를 위해 브라우저에만 기억해요. 유료 리포트를 살 때만 리포트를 다시 열 수 있도록 생년월일, 성별, MBTI, 별명이 주문에 저장돼요. AI에는 간지와 계산값, 별명만 전달하고 생년월일 숫자는 보내지 않아요.' },
];

const sample = () => { const c = chart({ cal: 'solar', y: 1990, mo: 5, d: 15, h: 14, mi: 30, gender: 'F' }, 2026); c.mbti = 'INFP'; return c; };

export function home(ctx) {
  const c = sample(), yf = yearFlow(c, 2027), combo = ctx.combos.INFP?.[c.day.stemId];
  const faqs = FAQ.slice(0, 6);
  const picks = ['gapja', 'eulmyo', 'byeongo', 'jeongmi', 'mujin', 'gisa', 'gyeongsin', 'sinyu', 'imja', 'gyehae', 'gapo', 'byeongin', 'gyeongjin', 'imsul'];
  const body = `
<section class="hero"><div class="wrap hero-grid">
  <div><p class="kicker">사주 × MBTI</p>
  <h1>팔자, 알고 쓰면 <em>핀다.</em></h1>
  <p class="lead">생년월일만 넣으면 만세력, 오행, 대운, 2027년 흐름, 그리고 내 MBTI와 겹쳐 읽은 사용설명서가 그 자리에서 나와요.</p>
  <ul class="chips-line"><li>가입·이메일 없이 바로</li><li>천문연 절기 기준 만세력</li><li>일간 × MBTI 160가지 풀이</li><li>60갑자 캐릭터</li></ul><p class="avatars"><span>${["gapja","byeongo","mujin","gyeongsin","imja","eulmyo"].map(id => `<img src="/img/t/${id}.webp" alt="" width="44" height="44">`).join("")}</span>예순 가지 일주 캐릭터가 기다려요</p></div>
  <div class="hero-card"><h2>내 사용설명서 바로 보기</h2>${app('mini')}</div>
</div></section>

<section class="blk"><div class="wrap">
  <p class="kicker">실제 결과 화면</p><h2>꾸민 예시 대신 실제 결과를 보여 드려요</h2>
  <p class="sub">1990년 5월 15일 14시 30분에 태어난 INFP 여성의 무료 결과 일부예요. 꾸민 그림이 아니라 실제 계산값이에요.</p>
  <div class="grid2">
    <div class="card"><p class="kicker">만세력</p><h3>경오 · 신사 · 경진 · 계미</h3>${manseTable(c)}</div>
    <div class="card"><p class="kicker">오행 균형</p><h3>금 기운이 중심, 목이 비어 있어요</h3>${elementBars(c)}
      <p class="kicker" style="margin-top:18px">사주 × MBTI</p><h3>${combo ? esc(combo.title) : '경금 × INFP'}</h3><p>${combo ? esc(combo.summary) : ''}</p></div>
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="card"><p class="kicker">2027 정미년</p><h3>열두 달 흐름</h3>${flowChart(yf)}</div>
    <div class="card"><p class="kicker">겉과 속</p><h3>타고난 기운 vs 내 MBTI</h3>${syncView(mbtiSync(c, 'INFP'))}</div>
  </div>
  <p class="center" style="margin-top:22px"><a class="btn btn-primary" href="/saju/">내 결과 무료로 보기</a> <a class="btn btn-ghost" href="/sample/">심화 리포트 샘플</a></p>
</div></section>

<section class="blk dark"><div class="wrap">
  <p class="kicker">왜 팔자핀다인가</p><h2>맞히는 사주 말고, 쓰는 사주</h2>
  <p class="sub">같은 날 태어나도 사는 모습은 달라요. 타고난 재료(사주)와 지금의 선택(MBTI)을 겹쳐 봐야 내가 보여요.</p>
  <div class="grid3">
    <div class="card"><div class="num">518,400</div><h3>계산은 정확하게</h3><p>연·월·일·시 기둥의 경우의 수예요. 한국천문연구원 절기 시각을 분 단위로 써서 절입 순간에 달이 바뀌게 계산하고, 서머타임과 음력 윤달까지 반영해요.</p></div>
    <div class="card"><div class="num">160</div><h3>해석은 쉽게</h3><p>일간 10가지와 MBTI 16유형을 하나하나 맞춰 쓴 160가지 조합 풀이예요. 어려운 한자 대신 회의, 단톡방, 월급날 같은 장면으로 말해요.</p></div>
    <div class="card"><div class="num">0</div><h3>기다림은 없이</h3><p>가입도 이메일도 0번이에요. 무료 결과는 내 기기에서 바로 계산해서 생년월일이 서버로 가지 않아요.</p></div>
  </div>
</div></section>

<section class="blk"><div class="wrap">
  <p class="kicker">무료 도구</p><h2>궁금한 것부터 골라 보세요</h2>
  <div class="grid3" style="margin-top:22px">
    <a class="card" href="/saju/"><span class="tag free">무료</span><h3>사주 × MBTI 사용설명서</h3><p>만세력부터 일주, 십성, 대운, MBTI 조합 풀이까지 한 번에.</p></a>
    <a class="card" href="/manse/"><span class="tag free">무료</span><h3>만세력 조회</h3><p>사주 여덟 글자, 지장간, 12운성, 대운표를 절기 기준으로.</p></a>
    <a class="card" href="/gunghap/"><span class="tag free">무료</span><h3>궁합</h3><p>두 사람의 일주, 띠, 오행, MBTI 소통 방식까지 항목별 점수로.</p></a>
    <a class="card" href="/2027/"><span class="tag free">무료 미리보기</span><h3>2027 정미년 운세</h3><p>내 사주로 본 열두 달 흐름. 밀어도 좋은 달과 쉬어 갈 달.</p></a>
    <a class="card" href="/wealth/"><span class="tag free">무료 미리보기</span><h3>재물 체질</h3><p>버는 힘, 만드는 힘, 지키는 힘, 나가는 힘으로 본 내 돈 습관.</p></a>
    <a class="card" href="/tti/"><span class="tag free">무료</span><h3>내 띠 계산기</h3><p>1~2월생이라면 꼭. 입춘 시각 기준으로 진짜 내 띠를 확인해요.</p></a>
  </div>
</div></section>

<section class="blk soft"><div class="wrap">
  <p class="kicker">60갑자 일주 사전</p><h2>내 일주는 어떤 캐릭터일까</h2>
  <p class="sub">예순 가지 일주마다 캐릭터와 사용설명서를 준비했어요. 일주를 누르면 성격, 궁합, 2027년 흐름, MBTI별 차이까지 볼 수 있어요.</p>
  <div class="strip">${picks.map(id => { const x = ctx.ilju.find(i => i.id === id); return `<a href="/ilju/${id}/"><img src="/img/t/${id}.webp" alt="${x.ko}일주 캐릭터" width="108" height="108" loading="lazy">${x.ko}일주</a>`; }).join('')}</div>
  <p><a class="link" href="/ilju/">60갑자 일주 전체 보기</a></p>
</div></section>

<section class="blk"><div class="wrap">
  <p class="kicker">MBTI × 사주</p><h2>같은 유형인데 왜 이렇게 다를까</h2>
  <p class="sub">같은 INFP라도 일간이 큰 나무인지, 촛불인지, 바다인지에 따라 전혀 다른 사람이에요. 유형을 누르면 일간 10가지로 나눠 읽을 수 있어요.</p>
  <div class="mbti-grid">${ctx.types.map(t => `<a href="/mbti/${t.toLowerCase()}/"><b>${t}</b><span>${esc(ctx.mbti[t]?.nick || '')}</span></a>`).join('')}</div>
</div></section>

<section class="blk soft"><div class="wrap">
  <p class="kicker">심화 리포트</p><h2>더 깊이 읽고 싶을 때만, 가격은 처음부터 공개해요</h2>
  <p class="sub">무료 결과만으로도 충분해요. 한 사람을 위해 장마다 새로 쓰는 긴 글이 필요할 때 여세요. 목차와 샘플을 먼저 보고 결정할 수 있어요.</p>
  <div class="price-grid">
    ${['me', 'y27'].map(id => { const p = planById(id), P = PRODUCTS[id]; return `<div class="price"><h3>${p.label}</h3><div class="won">${won(p.price)}</div><p>${P.lead}</p><ul>${P.sections.slice(0, 4).map(s => `<li>${s[0]}</li>`).join('')}<li>외 ${P.sections.length - 4}장</li></ul></div>`; }).join('')}
    <div class="price best"><h3>3종 묶음</h3><div class="won"><s>${won(planById('all3').list)}</s>${won(planById('all3').price)}</div><p>사용설명서 + 2027 연간 + 재물, 모두 ${totalSections}장</p><ul><li>가입 없이 결제 후 바로 열람</li><li>주소만 있으면 언제든 다시 보기</li><li>PDF 저장</li></ul></div>
  </div>
  <p class="center" style="margin-top:20px"><a class="btn btn-dark" href="/pricing/">가격과 목차 전체 보기</a> <a class="btn btn-ghost" href="/sample/">샘플 리포트</a></p>
</div></section>

<section class="blk"><div class="wrap">
  <p class="kicker">가이드</p><h2>2027 신년운세, 글로 먼저 읽기</h2>
  <div class="a-list" style="margin-top:20px">${ctx.articles.slice(0, 6).map(ctx.articleCard).join('')}</div>
  <p style="margin-top:16px"><a class="link" href="/guide/">가이드 글 ${ctx.articles.length}편 모두 보기</a></p>
</div></section>

<section class="blk soft"><div class="narrow">
  <p class="kicker">자주 묻는 질문</p><h2>시작하기 전에</h2>
  <div style="margin-top:20px">${faqHtml(faqs, 1)}</div>
  <p><a class="link" href="/faq/">질문 전체 보기</a></p>
</div></section>

<section class="blk"><div class="narrow center">
  <h2>왜 나는 항상 이럴까, 그 답을 10초 만에</h2>
  <p class="sub" style="margin:10px auto 22px">타고난 대로 살라는 말이 아니에요. 알고 쓰자는 말이에요.</p>
  <a class="btn btn-primary" href="/saju/">무료로 내 사용설명서 보기</a>
</div></section>`;
  const homeDesc = '사주와 MBTI로 읽는 나 사용설명서, 팔자핀다예요. 생년월일만 넣으면 천문연 절기 기준 만세력, 오행, 대운, 2027년 흐름과 MBTI 조합 풀이까지 가입 없이 무료로 보여 드려요.';
  return page({ path: '/', title: '팔자핀다 | 무료 사주 × MBTI 사용설명서, 가입 없이 바로', desc: homeDesc, body,
    jsonld: [{ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', '@id': abs('/#site'), url: abs('/'), name: BRAND.name, alternateName: ['팔자핀다 사주', 'palja.pinda.kr'], description: homeDesc, inLanguage: 'ko', publisher: { '@id': abs('/#org') } }, ORG] }, faqLd(faqs)] });
}

const toolPage = ({ path, title, desc, h1, lead, appName, name, sections, faqs, extraLd = [], kicker = '무료 도구', data = false }) => {
  const cr = crumbs([['/', '홈'], [path, name]]);
  return page({ path, title, desc, data, body: `${cr.html}
<section class="page-head"><div class="narrow"><p class="kicker">${kicker}</p><h1>${h1}</h1><p class="lead">${lead}</p></div></section>
<section style="padding:18px 0 10px"><div class="wrap" id="form">${app(appName)}</div></section>
<section class="blk"><div class="narrow prose">${sections}</div></section>
<section class="blk soft"><div class="narrow"><h2>자주 묻는 질문</h2><div style="margin-top:18px">${faqHtml(faqs)}</div></div></section>`,
    jsonld: [cr.ld, toolLd(name, path, desc), faqLd(faqs), ...extraLd] });
};

export const saju = () => toolPage({ path: '/saju/', name: '무료 사주 × MBTI', appName: 'saju', data: true,
  title: '무료 사주풀이 × MBTI | 생년월일만 넣으면 바로 보는 사용설명서', desc: '가입과 이메일 없이 생년월일만 넣으면 천문연 절기 기준 만세력, 오행, 십성, 대운, 2027년 흐름과 일간×MBTI 160가지 조합 풀이가 바로 나오는 무료 사주예요.',
  h1: '무료 사주 × MBTI 사용설명서', lead: '왜 나는 항상 이럴까. 타고난 여덟 글자와 지금의 MBTI를 겹쳐 읽어 드려요. 입력하면 이 화면에서 바로 결과가 나와요.',
  sections: `<h2 id="what">무료 결과에 들어 있는 것</h2>
<ul><li><strong>만세력</strong>: 연·월·일·시 네 기둥, 십성, 지장간, 12운성</li><li><strong>오행 균형</strong>: 글자 수와 세력 비율, 신강·신약 참고 지표</li><li><strong>사주 × MBTI</strong>: 일간과 유형을 맞춘 조합 풀이, 타고난 기운과 실제 MBTI 비교</li><li><strong>일주 사용설명서</strong>: 작동 방식, 과열 신호, 충전법, 일·관계·돈</li><li><strong>대운</strong>: 10년 단위 흐름과 지금 위치</li><li><strong>2027 정미년</strong>: 내 사주로 본 열두 달 지수와 올해 주제</li><li><strong>재물 체질</strong>: 버는 힘, 만드는 힘, 지키는 힘, 나가는 힘</li></ul>
<h2 id="how">무료 사주 볼 때 확인할 세 가지</h2>
<p>첫째, <strong>절기 기준</strong>인지 보세요. 사주의 달은 음력 초하루가 아니라 입춘, 경칩 같은 절기에 바뀌어요. 팔자핀다는 한국천문연구원 절기 시각을 분 단위로 써요.</p>
<p>둘째, <strong>태어난 시간 처리</strong>를 보세요. 시간을 몰라도 여섯 글자로 볼 수 있어야 하고, 밤 11시대 출생(야자시)을 어떻게 처리하는지 밝혀야 해요. 계산 옵션에서 두 방식을 모두 고를 수 있어요.</p>
<p>셋째, <strong>결과를 바로 주는지</strong> 보세요. 팔자핀다의 무료 결과는 내 기기에서 계산하기 때문에 가입, 이메일, 대기 시간이 없어요. 자세한 점검 목록은 <a href="/guide/muryo-saju-check/">무료 사주 볼 때 확인할 5가지</a>에 정리했어요.</p>
<h2 id="mbti">사주에 MBTI를 더하면 달라지는 점</h2>
<p>사주만 보면 "이런 기질을 타고났다"에서 끝나기 쉬워요. MBTI를 겹치면 그 기질을 지금 어떻게 쓰고 있는지가 보여요. 예를 들어 밖으로 뻗는 병화(태양) 일간이 내향형이라면, 사람들 앞에서는 조용하지만 속에서는 늘 드러내고 싶은 마음이 끓는 식이에요.</p>
<p>팔자핀다는 일간 10가지와 MBTI 16유형을 하나씩 맞춘 160가지 조합 풀이를 준비했어요. 유형별 풀이는 <a href="/mbti/">MBTI × 사주</a>에서, 일주별 풀이는 <a href="/ilju/">60갑자 일주 사전</a>에서 미리 읽을 수 있어요.</p>
<h2 id="next">결과를 본 뒤 더 묻고 싶을 때</h2>
<p>무료 결과는 타고난 구조를 보여 드려요. "그럼 지금 이 사람과는?", "이직해도 될까?"처럼 내 상황을 두고 대화로 묻고 싶다면 ${fam('saju', 'https://saju.pinda.kr/t', 'AI 사주 선생님', 'tool')}에게 이어서 물어보세요. 고민 주제별로 선생님이 따로 있어요.</p>`,
  faqs: [FAQ[0], FAQ[1], FAQ[2], FAQ[4], FAQ[5], FAQ[11]] });

export const manse = () => toolPage({ path: '/manse/', name: '무료 만세력', appName: 'manse',
  title: '무료 만세력 조회 | 천문연 절기 기준 사주 여덟 글자와 대운표', desc: '생년월일을 넣으면 사주 여덟 글자, 십성, 지장간, 12운성, 대운표를 바로 보여 주는 무료 만세력이에요. 한국천문연구원 절기 시각 기준, 음력·윤달·서머타임 반영.',
  h1: '무료 만세력 조회', lead: '사주 여덟 글자를 절기 시각 기준으로 정확하게. 음력 생일, 윤달, 서머타임 기간 출생도 그대로 넣으면 돼요.',
  sections: `<h2>만세력 읽는 순서</h2>
<ol><li><strong>일간부터 찾아요.</strong> 일주의 위 글자가 나 자신이에요. 표에서 색이 다른 기둥이에요.</li><li><strong>월지를 봐요.</strong> 월주의 아래 글자는 태어난 계절이고, 사주에서 가장 무게가 실리는 자리예요.</li><li><strong>십성을 읽어요.</strong> 나머지 글자가 일간에게 무엇인지(비견, 식신, 정재, 정관, 정인 등)로 역할을 읽어요.</li><li><strong>오행 분포를 봐요.</strong> 넘치는 기운과 비어 있는 기운을 확인해요.</li><li><strong>대운을 봐요.</strong> 10년마다 바뀌는 큰 흐름에서 지금 어디쯤인지 봐요.</li></ol>
<p>하나씩 따라 하는 설명은 <a href="/guide/manseryeok-boneun-beop/">만세력 보는 법</a>에 있어요.</p>
<h2>이 만세력의 계산 기준</h2>
<div class="tbl-wrap"><table><thead><tr><th>항목</th><th>기준</th></tr></thead><tbody>
<tr><td>연주·월주</td><td>한국천문연구원 24절기 시각(1920~2028년, 분 단위). 입춘에 해가 바뀌고 절입 순간에 달이 바뀜</td></tr>
<tr><td>일주</td><td>율리우스 적일 기반 60갑자</td></tr>
<tr><td>시주</td><td>일간 기준 오자둔. 2시간 단위 12시진</td></tr>
<tr><td>음력 변환</td><td>천문연 기준 음양력 표, 윤달 구분</td></tr>
<tr><td>표준시</td><td>서머타임 시행 기간과 과거 표준시 변경(1954~1961년 등) 반영</td></tr>
<tr><td>야자시</td><td>기본값은 당일 일주. 옵션으로 다음 날 일주 방식 선택</td></tr>
<tr><td>지역 시차</td><td>기본값은 한국 표준시 그대로. 옵션으로 서울 기준 약 32분 보정</td></tr></tbody></table></div>
<h2>태어난 날에 절기가 걸려 있다면</h2>
<p>입춘이나 경칩 같은 절기 당일에 태어났다면 시간에 따라 월주(입춘이면 연주까지)가 달라져요. 이런 날짜에는 결과 위에 안내가 떠요. 태어난 시각을 넣어 다시 확인해 보세요. 띠가 헷갈리는 1~2월생은 <a href="/tti/">내 띠 계산기</a>가 빨라요.</p>
<h2>만세력을 자주 본다면</h2>
<p>내 만세력과 대운표를 매일 열어 본다면 앱처럼 저장해 두고 쓰는 ${fam('insang', 'https://insang.pinda.kr/', '인생핀다', 'tool')}가 편해요. 오늘의 운세와 타로도 같은 화면에서 볼 수 있어요.</p>`,
  faqs: [FAQ[2], FAQ[10], FAQ[11], FAQ[1]] });

export const gunghap = () => toolPage({ path: '/gunghap/', name: '무료 궁합', appName: 'gunghap',
  title: '무료 궁합 | 두 사람의 사주와 MBTI로 바로 보는 궁합 점수', desc: '두 사람의 생년월일을 넣으면 일간, 일지, 띠, 오행 보완, MBTI 소통 방식까지 항목별 궁합 점수와 대화 조율 포인트를 가입 없이 무료로 바로 보여 드려요.',
  h1: '무료 궁합, 사주와 MBTI를 함께', lead: '띠만 보는 궁합은 여덟 글자 중 한 글자만 보는 셈이에요. 두 사람의 일주와 오행, MBTI 소통 방식까지 항목별로 나눠 보여 드려요.',
  sections: `<h2>궁합 점수는 이렇게 계산해요</h2>
<div class="tbl-wrap"><table><thead><tr><th>항목</th><th>보는 것</th><th>비중</th></tr></thead><tbody>
<tr><td>타고난 기질(일간)</td><td>천간합, 상생, 상극, 같은 오행</td><td>30%</td></tr><tr><td>생활 호흡(일지)</td><td>육합, 삼합, 충, 원진, 형·해·파</td><td>27%</td></tr><tr><td>띠 궁합(연지)</td><td>삼합, 육합, 충, 원진</td><td>10%</td></tr><tr><td>오행 보완</td><td>한 사람에게 없는 기운을 상대가 가졌는지</td><td>13%</td></tr><tr><td>MBTI 소통 방식</td><td>네 가지 선호의 같고 다름</td><td>20%</td></tr></tbody></table></div>
<p>MBTI를 넣지 않으면 나머지 네 항목으로 계산해요. 점수는 정해진 규칙으로 더한 참고 지표이고, 낮다고 나쁜 인연이라는 뜻이 아니에요. 어디를 맞춰 가면 되는지 알려 주는 지도에 가까워요.</p>
<h2>띠 궁합과 무엇이 다른가요</h2>
<p>띠 궁합은 태어난 해의 지지끼리만 봐요. 같은 해에 태어난 수십만 명이 같은 결과를 받죠. 일주 궁합은 태어난 날까지 내려가서 보기 때문에 훨씬 개인적이에요. 띠별 합과 충은 <a href="/guide/tti-gunghap-pyo/">띠 궁합 표</a>에 정리해 두었어요.</p>
<h2>상대방 정보를 넣을 때</h2>
<p>궁합도 내 기기 안에서만 계산하고 서버로 보내지 않아요. 그래도 상대방의 생년월일은 민감한 정보이니 동의를 구하고 넣어 주세요. 결과를 공유할 때는 이름이 빠진 주소가 만들어져요.</p>
<h2>궁합을 본 뒤 마음이 더 복잡하다면</h2>
<p>점수보다 지금 상황이 더 궁금할 때가 있어요. 두 사람 이야기를 적고 대화로 물어보려면 ${fam('saju', 'https://saju.pinda.kr/t/gunghap', 'AI 궁합 선생님', 'tool')}이, 그 사람의 요즘 속마음이 궁금하다면 ${fam('taro', 'https://taro.pinda.kr/', '연애 타로', 'tool')}가 가볍게 볼 만해요.</p>`,
  faqs: [{ q: '궁합 점수가 낮으면 헤어져야 하나요?', a: '아니요. 점수는 일간, 일지, 띠, 오행, MBTI를 규칙으로 더한 참고 지표예요. 낮은 항목은 조율이 필요한 지점을 알려 줄 뿐이고, 관계는 두 사람이 어떻게 맞춰 가느냐에 달려 있어요.' }, { q: '상대방의 태어난 시간을 몰라도 되나요?', a: '돼요. 궁합의 중심인 일주와 띠는 시간과 상관없이 정해져요. 시간을 알면 오행 보완 항목이 조금 더 정확해져요.' }, { q: '재회운도 볼 수 있나요?', a: '무료 궁합은 두 사람의 기질과 호흡을 보여 드려요. 재회 여부를 맞히지는 않아요. 궁합 심화 리포트에서는 다툼의 패턴과 푸는 법, 2027년 두 사람의 흐름을 풀어 드려요.' }, FAQ[13]],
  extraLd: [productLd('pair', '/gunghap/')] });

export const tti = () => toolPage({ path: '/tti/', name: '내 띠 계산기', appName: 'tti',
  title: '내 띠 계산기 | 1~2월생 띠, 입춘 기준으로 정확히 확인', desc: '사주에서 띠는 설날이 아니라 입춘 시각에 바뀌어요. 생년월일을 넣으면 그해 입춘 시각과 함께 사주 기준 띠, 설날 기준 띠를 한눈에 무료로 비교해 드려요.',
  h1: '내 띠 계산기', lead: '1월이나 2월 초에 태어났다면 띠가 헷갈리기 쉬워요. 그해 입춘 시각을 기준으로 사주에서 쓰는 띠를 바로 확인해 드려요.',
  sections: `<h2>띠는 언제 바뀔까요</h2>
<p>달력은 1월 1일에, 음력은 설날에 해가 바뀌지만 사주 명리에서는 <strong>입춘</strong>에 해가 바뀌어요. 입춘은 해마다 2월 3일에서 5일 사이에 들고, 시각까지 정해져 있어요. 2027년 입춘은 2월 4일 10시 46분이에요. 이 시각 전에 태어난 아이는 사주로는 말띠, 이후에 태어나면 양띠예요.</p>
<div class="tbl-wrap"><table><thead><tr><th>해</th><th>입춘(한국 시간)</th><th>설날</th><th>입춘 뒤의 띠</th></tr></thead><tbody><tr><td>2026년</td><td>2월 4일 05:02</td><td>2월 17일</td><td>말띠(병오년)</td></tr><tr><td>2027년</td><td>2월 4일 10:46</td><td>2월 7일</td><td>양띠(정미년)</td></tr><tr><td>2028년</td><td>2월 4일 16:31</td><td>1월 27일</td><td>원숭이띠(무신년)</td></tr></tbody></table></div>
<p>민간에서는 설날을 기준으로 띠를 말하기도 해요. 어느 쪽이 틀렸다기보다 쓰는 자리가 달라요. 사주를 볼 때는 입춘 기준을 써요. 더 자세한 설명은 <a href="/guide/tti-bakkwineun-nal-ipchun/">띠 바뀌는 날은 설날일까 입춘일까</a>에 있어요.</p>`,
  faqs: [{ q: '1월생인데 저는 무슨 띠인가요?', a: '사주 기준으로는 전해 띠예요. 입춘(2월 3~5일)이 지나야 새해 띠가 되기 때문이에요. 위 계산기에 생년월일을 넣으면 그해 입춘 시각과 함께 바로 확인할 수 있어요.' }, { q: '입춘 당일에 태어났으면 어떻게 되나요?', a: '입춘 시각 전이면 전해 띠, 후면 새해 띠예요. 태어난 시각을 함께 넣으면 분 단위로 가려 드려요.' }, { q: '설날 기준 띠와 입춘 기준 띠 중 무엇이 맞나요?', a: '사주 명리는 입춘 기준이 원칙이에요. 설날 기준은 민간에서 널리 쓰여 온 관습이에요. 계산기는 두 기준의 결과를 모두 보여 드려요.' }] });

const landing = ({ id, path, name, appName, title, desc, h1, lead, sections, faqs }) => {
  const P = PRODUCTS[id], p = planById(id), cr = crumbs([['/', '홈'], [path, name]]);
  return page({ path, title, desc, body: `${cr.html}
<section class="page-head${id === 'y27' ? ' ph-tight' : ''}"><div class="narrow"><p class="kicker">무료 미리보기 + 심화 리포트</p><h1>${h1}</h1><p class="lead">${lead}</p>
<ul class="chips-line" style="margin-top:14px"><li>무료 미리보기 즉시</li><li>심화 ${P.sections.length}장 ${won(p.price)}</li><li>목차·샘플 공개</li></ul></div></section>
<section style="padding:18px 0 10px"><div class="wrap" id="form">${app(appName)}</div></section>
<section class="blk"><div class="narrow prose">${sections}
<h2>심화 리포트 목차 (${P.sections.length}장)</h2><p>${P.lead}. 장마다 1,800자 이상, 내 계산값을 근거로 새로 써요.</p><ol>${P.sections.map(s => `<li><strong>${s[0]}</strong></li>`).join('')}</ol>
<p><a class="btn btn-primary" href="#form" data-buy-static="${id}">${won(p.price)}에 열기</a> <a class="btn btn-ghost" href="/sample/">샘플 리포트 보기</a> <a class="btn btn-ghost" href="/pricing/">3종 묶음 ${won(planById('all3').price)}</a></p></div></section>
<section class="blk soft"><div class="narrow"><h2>자주 묻는 질문</h2><div style="margin-top:18px">${faqHtml(faqs)}</div></div></section>`,
    jsonld: [cr.ld, productLd(id, path), faqLd(faqs)] });
};

export const y2027 = () => landing({ id: 'y27', path: '/2027/', name: '2027 정미년 운세', appName: 'y27',
  title: '2027 신년운세 | 내 사주로 보는 정미년 월별 흐름 무료', desc: '2027년 정미년(丁未年), 띠가 아니라 내 사주 일간과 일지로 보는 열두 달 흐름 지수를 무료로 바로 확인하세요. 밀어도 좋은 달과 쉬어 갈 달, 올해의 주제까지 정리했어요.',
  h1: '2027 정미년, 내 사주로 보는 열두 달', lead: '띠별 운세는 열두 명 중 한 명의 이야기예요. 내 일간과 일지가 2027년의 달마다 어떻게 만나는지, 무료로 바로 보여 드려요.',
  sections: `<h2>2027년은 어떤 해인가요</h2>
<p>2027년은 <strong>정미년(丁未年)</strong>, 붉은 양의 해예요. 천간 정(丁)은 촛불 같은 음의 불이고, 지지 미(未)는 여름 끝의 마른 흙이에요. 사주에서는 2027년 2월 4일 10시 46분 입춘부터 정미년이 시작돼요.</p>
<p>같은 정미년이라도 내 일간이 무엇이냐에 따라 뜻이 달라요. 갑목에게 정화는 재능을 드러내는 상관이고, 경금에게는 나를 다듬는 정관이에요. 그래서 팔자핀다는 띠가 아니라 <strong>일간과 일지</strong>로 계산해요.</p>
<h2>월별 지수는 어떻게 계산하나요</h2>
<p>2027년 열두 달의 간지(임인월부터 계축월까지)가 내 일간에게 어떤 십성인지, 내 일지·월지와 합이나 충이 되는지를 규칙으로 점수화해요. 신강한 사주는 쓰는 기운이 오는 달에, 신약한 사주는 돕는 기운이 오는 달에 점수가 올라가요. 가장 높은 세 달은 ★, 가장 낮은 두 달은 ◇로 표시해요.</p>
<p>달은 절기에 바뀌어요. 2월은 입춘(2월 4일), 3월은 경칩(3월 6일)부터예요. 띠별 큰 흐름은 <a href="/guide/2027-sinnyeon-unse/">2027 신년운세 글</a>에서 먼저 읽어 보세요.</p>
<p>새해마다 토정비결도 챙겨 본다면 사주핀다AI의 ${fam('saju', 'https://saju.pinda.kr/tojeong/2027', '2027 토정비결', 'tool')}에서 전통 방식의 월별 풀이를 따로 볼 수 있어요. 두 결과를 나란히 놓고 비교해 보셔도 좋아요.</p>`,
  faqs: [{ q: '띠별 운세와 무엇이 다른가요?', a: '띠는 태어난 해의 지지 한 글자만 봐요. 팔자핀다의 2027 흐름은 나를 뜻하는 일간과 일지, 월지까지 써서 달마다 계산해요. 같은 띠라도 결과가 다르게 나와요.' }, { q: '무료 미리보기에는 무엇이 나오나요?', a: '올해의 주제, 열두 달 지수 그래프, 밀어도 좋은 달과 쉬어 갈 달 표시, 앞쪽 넉 달의 한 줄 풀이가 나와요. 심화 리포트는 열두 달 전체를 달마다 한 문단씩, 일·돈·관계·건강으로 나눠 12장으로 풀어요.' }, { q: '지수가 낮은 달은 나쁜 달인가요?', a: '아니요. 낮은 달은 새로 벌이기보다 정리하고 쉬기에 맞는 달이라는 뜻이에요. 결과를 보장하거나 겁주려는 지표가 아니에요.' }, FAQ[7], FAQ[9]] });

export const wealthPage = () => landing({ id: 'money', path: '/wealth/', name: '재물 체질', appName: 'wealth',
  title: '사주 재물운 | 내 재물 체질 무료로 보기, 돈이 새는 구멍까지', desc: '사주의 재성, 식상, 관성, 인성, 비겁 분포로 내 재물 체질을 무료로 바로 확인하세요. 버는 힘, 만드는 힘, 지키는 힘, 나가는 힘을 네 가지 게이지로 보여 드려요.',
  h1: '내 돈 체질, 사주로 먼저 확인해요', lead: '연봉은 올랐는데 통장은 그대로라면, 버는 힘보다 나가는 길을 봐야 할 수도 있어요. 사주가 말하는 내 재물 체질을 무료로 보여 드려요.',
  sections: `<h2>재물 체질은 무엇으로 보나요</h2>
<p>사주에서 돈은 <strong>재성</strong>(내가 다스리는 기운)으로 봐요. 꾸준히 들어오는 돈인 정재와 흐르는 돈인 편재로 나뉘어요. 하지만 재성만 보면 반쪽이에요. 재능으로 돈을 만드는 <strong>식상</strong>, 돈을 지키는 <strong>관성과 인성</strong>, 사람에게 나가는 <strong>비겁</strong>까지 함께 봐야 해요.</p>
<div class="tbl-wrap"><table><thead><tr><th>체질</th><th>이런 구성일 때</th><th>핵심</th></tr></thead><tbody>
<tr><td>차곡차곡 적립형</td><td>정재 중심의 재성</td><td>자동이체와 고정 비율</td></tr><tr><td>기회 포착 유통형</td><td>편재 중심의 재성</td><td>회전 관리</td></tr><tr><td>재능으로 버는 생산형</td><td>식상이 강하고 재성으로 이어짐</td><td>실력을 상품으로</td></tr><tr><td>조직과 직함으로 버는 안정형</td><td>관성이 강함</td><td>역할과 평가</td></tr><tr><td>자격과 지식으로 버는 전문가형</td><td>인성이 강함</td><td>깊이가 자산</td></tr><tr><td>사람에게 쓰는 의리형</td><td>비겁이 강하고 재성이 약함</td><td>내 돈과 같이 쓰는 돈의 선</td></tr><tr><td>일과 명분이 먼저인 몰입형</td><td>재성이 드러나지 않음</td><td>저절로 모이는 장치</td></tr></tbody></table></div>
<p>원리는 <a href="/guide/jaemulun-saju-boneun-beop/">사주로 재물운 보는 법</a>에 풀어 두었어요. 팔자핀다는 투자 종목이나 수익을 말하지 않아요. 습관과 구조만 다뤄요.</p>`,
  faqs: [{ q: '재성이 없으면 돈복이 없는 건가요?', a: '아니요. 재성이 겉으로 드러나지 않았다는 뜻이지 돈을 못 번다는 뜻이 아니에요. 이런 사주는 돈 자체보다 일과 명분을 따라갈 때 수입이 붙는 경우가 많아, 신경 쓰지 않아도 모이는 구조를 만드는 것이 핵심이에요.' }, { q: '투자 시기나 종목도 알려 주나요?', a: '알려 드리지 않아요. 사주는 투자 판단의 근거가 될 수 없어요. 재물 사용설명서는 버는 방식, 쓰는 패턴, 지키는 구조 같은 습관을 다뤄요.' }, { q: '무료와 심화의 차이는요?', a: '무료는 재물 체질 유형과 네 가지 게이지, 십성 분포를 보여 드려요. 심화는 새는 구멍, 사람과 돈, 대운별 흐름, 2027년부터 5년, MBTI와 돈 습관, 해야 할 것과 하지 말 것까지 10장으로 풀어요.' }, FAQ[9]] });

export function pricing() {
  const cr = crumbs([['/', '홈'], ['/pricing/', '가격']]);
  const row = id => { const p = planById(id); return `<div class="price${id === 'all3' ? ' best' : ''}"><h3>${p.label}</h3><div class="won">${p.list ? `<s>${won(p.list)}</s>` : ''}${won(p.price)}</div>${p.products.map(k => `<p><strong>${PRODUCTS[k].title}</strong> · ${PRODUCTS[k].sections.length}장<br>${PRODUCTS[k].lead}</p>`).join('')}<a class="btn ${id === 'all3' ? 'btn-primary' : 'btn-dark'}" href="${{ y27: '/2027/', money: '/wealth/', pair: '/gunghap/' }[id] || '/saju/'}#form" data-buy-static="${id}">${won(p.price)}에 열기</a></div>`; };
  const body = `${cr.html}
<section class="page-head"><div class="narrow"><p class="kicker">가격</p><h1>가격은 처음부터, 목차는 끝까지 공개해요</h1><p class="lead">무료 결과는 가입 없이 전부 무료예요. 한 사람을 위해 새로 쓰는 긴 글이 필요할 때만 심화 리포트를 여세요.</p></div></section>
<section class="blk"><div class="wrap"><div class="price-grid">${row('all3')}${row('me')}${row('y27')}${row('money')}${row('pair')}
<div class="price"><h3>무료로 볼 수 있는 것</h3><div class="won">0원</div><ul><li>사주 × MBTI 사용설명서</li><li>만세력, 오행, 십성, 대운</li><li>2027 열두 달 지수</li><li>재물 체질</li><li>궁합 항목별 점수</li><li>60갑자 일주 사전, MBTI × 사주</li></ul><a class="btn btn-ghost" href="/saju/">무료로 시작</a></div></div></div></section>
<section class="blk soft"><div class="narrow prose"><h2>모든 심화 리포트에 공통인 것</h2>
<ul class="checks"><li>가입 없이 결제하고 그 화면에서 바로 열려요. 이메일을 기다리지 않아요.</li><li>장마다 1,800자 이상, 내 만세력 계산값을 근거로 새로 써요.</li><li>리포트 주소만 있으면 언제든 다시 볼 수 있고 PDF로 저장할 수 있어요.</li><li>궁금한 것 한 줄을 적으면 관련된 장에서 답해요.</li><li>결제는 카드, 계좌이체, 간편결제(페이앱)로 해요.</li><li>작성 시작 전에는 7일 안에 전액 환불, 오류로 못 봤다면 전액 환불해요.</li></ul>
<h2>리포트별 목차</h2>${Object.entries(PRODUCTS).map(([k, P]) => `<h3>${P.title} · ${P.sections.length}장</h3><ol>${P.sections.map(s => `<li>${s[0]}</li>`).join('')}</ol>`).join('')}
<p><a class="btn btn-ghost" href="/sample/">실제 샘플 리포트 보기</a> <a class="btn btn-ghost" href="/refund/">환불 안내</a></p></div></section>`;
  return page({ path: '/pricing/', title: '가격 | 팔자핀다 심화 리포트 6,900원부터, 목차 전체 공개', desc: `팔자핀다 심화 리포트 가격과 목차예요. 한 종 ${won(6900)}, 3종 묶음 ${won(12900)}. 가입 없이 결제 후 바로 열람, 샘플 공개, 환불 기준 안내.`, body,
    jsonld: [cr.ld, ...['me', 'y27', 'money', 'pair', 'all3'].map(id => productLd(id, '/pricing/'))] });
}

export function faqPage() {
  const cr = crumbs([['/', '홈'], ['/faq/', '자주 묻는 질문']]);
  return page({ path: '/faq/', title: '자주 묻는 질문 | 팔자핀다', desc: '팔자핀다 무료 사주와 심화 리포트에 대해 자주 묻는 질문 모음이에요. 만세력 계산 기준, 태어난 시간, 야자시, 결제와 환불, 개인정보 처리까지 자세히 답해 드려요.',
    body: `${cr.html}<section class="page-head"><div class="narrow"><p class="kicker">FAQ</p><h1>자주 묻는 질문</h1><p class="lead">계산 기준부터 결제, 환불, 개인정보까지. 더 궁금한 점은 하단 문의처로 보내 주세요.</p></div></section>
<section class="blk"><div class="narrow"><h2>계산 기준·결제·개인정보 질문과 답</h2>${faqHtml(FAQ, 2)}</div></section>`, jsonld: [cr.ld, faqLd(FAQ)] });
}

export function about() {
  const cr = crumbs([['/', '홈'], ['/about/', '소개와 계산 기준']]);
  return page({ path: '/about/', title: '소개와 계산 기준 | 팔자핀다는 이렇게 계산하고 풀어요', desc: '팔자핀다가 만세력을 계산하는 기준(한국천문연구원 절기 시각, 서머타임, 음력 변환)과 사주×MBTI 풀이를 만드는 방식, AI를 쓰는 범위와 한계를 투명하게 공개해요.',
    body: `${cr.html}<section class="page-head"><div class="narrow"><p class="kicker">소개</p><h1>팔자, 알고 쓰면 핀다</h1><p class="lead">팔자핀다는 운명을 맞히는 곳이 아니에요. 타고난 재료를 알고, 지금의 나에 맞게 쓰도록 돕는 사용설명서예요.</p></div></section>
<section class="blk"><div class="narrow prose">
<h2>우리가 하려는 일</h2>
<p>사주를 보면 "그래서 어쩌라고"가 남을 때가 많아요. MBTI만 보면 같은 유형끼리의 차이가 설명되지 않아요. 팔자핀다는 둘을 겹쳐서 타고난 대로 쓰는 힘과, 겉과 속의 온도 차가 나는 지점을 보여 드려요. 그리고 풀이마다 오늘 해 볼 수 있는 행동을 붙여요.</p>
<h2>계산 기준</h2>
<ul><li><strong>절기</strong>: 한국천문연구원 24절기 시각(1920~2028년)을 분 단위로 써요. 연주는 입춘, 월주는 각 절기의 절입 순간에 바뀌어요.</li><li><strong>일주</strong>: 율리우스 적일 기반 60갑자로 세워요.</li><li><strong>시간</strong>: 서머타임 시행 기간, 과거 표준시(동경 127.5도 시기) 이력을 반영해요. 야자시 처리와 지역 시차 보정은 옵션으로 고를 수 있어요.</li><li><strong>음력</strong>: 천문연 기준 음양력 표로 변환하고 윤달을 구분해요.</li><li><strong>오행 세력</strong>: 여덟 글자 개수에 더해 월지에 2.5배, 일지에 1.5배 무게를 주고 지장간을 반영한 참고 비율이에요.</li><li><strong>월별 지수와 궁합 점수</strong>: 십성과 합·충 관계를 정해진 규칙으로 더한 참고 지표예요. 계산식은 각 도구 페이지에 적어 두었어요.</li></ul>
<h2>풀이를 만드는 방식과 AI를 쓰는 범위</h2>
<ul><li><strong>무료 결과</strong>: 규칙 계산 + 미리 준비한 풀이 데이터(일간 × MBTI 160가지, 일주 60가지). 같은 입력이면 항상 같은 결과가 나와요.</li><li><strong>심화 리포트</strong>: 서버에서 다시 계산한 값을 근거 자료로 주고, 장마다 AI가 한 사람을 위한 글을 써요. AI에는 간지와 계산값, 별명만 전달하고 생년월일 숫자는 보내지 않아요.</li><li><strong>가이드 글과 풀이 데이터</strong>: AI의 도움을 받아 쓰고, 절기 시각과 간지 같은 사실은 엔진 계산값과 대조해요.</li></ul>
<h2>한계</h2>
<p>사주 명리는 과학적으로 검증된 예측 도구가 아니라 오래 이어진 해석 체계예요. MBTI도 자기이해를 돕는 참고 도구예요. 팔자핀다의 모든 풀이는 참고 콘텐츠이고 결과를 보장하지 않아요. 건강, 법률, 투자 같은 결정은 전문가와 상의해 주세요.</p>
<h2>운영</h2>
<p>팔자핀다는 ${BRAND.biz.name}(대표 ${BRAND.biz.ceo})가 운영해요. 사주핀다 AI, 인생핀다 사주, 타로핀다를 함께 운영하며 같은 만세력 엔진을 써요. 문의는 ${BRAND.biz.email} 또는 카카오톡 ${BRAND.biz.kakao}로 보내 주세요. 최종 수정 ${UPDATED}.</p>
<p><a class="btn btn-primary" href="/saju/">무료로 내 사용설명서 보기</a></p></div></section>`,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'AboutPage', url: abs('/about/'), name: '팔자핀다 소개와 계산 기준', mainEntity: ORG }] });
}

const legal = (path, title, desc, html) => { const cr = crumbs([['/', '홈'], [path, title]]); return page({ path, title: `${title} | 팔자핀다`, desc, body: `${cr.html}<section class="page-head"><div class="narrow"><h1>${title}</h1><p class="lead">시행일 2026년 12월 3일</p></div></section><section class="blk"><div class="narrow legal">${html}</div></section>`, jsonld: [cr.ld] }); };
const REFUND = `<p>심화 리포트는 결제 즉시 작성이 시작되는 디지털 콘텐츠예요. 환불은 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라 다음과 같이 처리해요.</p>
<h2>전액 환불되는 경우</h2><p>결제 후 리포트의 어느 장도 작성되지 않은 상태(리포트 화면을 열지 않은 경우)라면 결제일로부터 7일 이내 전액 환불해요.<br>서비스 오류로 리포트가 열리지 않거나 장이 작성되지 않아 이용하지 못한 경우 전액 환불해요.<br>같은 주문이 두 번 결제된 경우 중복된 결제를 전액 환불해요.</p>
<h2>환불이 제한되는 경우</h2><p>리포트 작성이 시작되어 한 장이라도 제공된 뒤에는 디지털 콘텐츠의 특성상 단순 변심에 의한 환불이 제한돼요. 결제 전에 무료 결과, 리포트 목차, 샘플 리포트로 내용을 확인할 수 있어요.<br>생년월일을 잘못 입력해 결제한 경우에는 문의처로 알려 주세요. 올바른 정보로 다시 열 수 있게 도와 드려요.</p>
<h2>환불 방법</h2><p>${BRAND.biz.email} 또는 카카오톡 ${BRAND.biz.kakao}로 결제 일시와 결제 수단을 알려 주세요. 접수일로부터 3영업일 이내에 처리해요. 환불되면 해당 리포트는 열리지 않아요.</p>`;
export const refund = () => legal('/refund/', '환불 안내', '팔자핀다 유료 심화 리포트의 환불 기준과 신청 방법 안내예요. 작성 시작 전 7일 이내 전액 환불, 시스템 오류 환불 및 중복 결제 처리 절차를 자세히 안내합니다.', REFUND);
export const terms = () => legal('/terms/', '이용약관', '팔자핀다 서비스 이용약관입니다. 무료 사주·만세력·궁합 도구와 유료 심화 리포트의 이용 조건, 결제와 환불, 지식재산권 및 책임의 한계를 안내합니다.', `
<h2>제1조 (목적)</h2><p>이 약관은 ${BRAND.biz.name}(이하 "회사")가 제공하는 팔자핀다 서비스(${BRAND.origin}, 이하 "서비스")의 이용 조건과 절차, 회사와 이용자의 권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.</p>
<h2>제2조 (정의)</h2><p><strong>서비스</strong>: 회사가 제공하는 사주·MBTI 관련 무료 도구, 콘텐츠, 유료 심화 리포트를 말합니다.<br><strong>이용자</strong>: 이 약관에 따라 서비스를 이용하는 사람을 말합니다. 서비스는 회원 가입 없이 이용합니다.<br><strong>심화 리포트</strong>: 이용자가 입력한 정보로 계산한 값을 근거로 AI가 작성해 제공하는 유료 디지털 콘텐츠를 말합니다.</p>
<h2>제3조 (약관의 효력과 변경)</h2><p>이 약관은 서비스 화면에 게시함으로써 효력이 발생합니다. 회사는 관련 법령을 위반하지 않는 범위에서 약관을 변경할 수 있으며, 변경 시 적용일과 변경 사유를 적용일 7일 전부터 서비스 화면에 공지합니다. 이용자에게 불리한 변경은 30일 전에 공지합니다.</p>
<h2>제4조 (서비스의 제공)</h2><p>회사는 만세력 조회, 사주 × MBTI 풀이, 궁합, 띠 계산, 2027년 흐름, 재물 체질 등의 무료 도구와 가이드 콘텐츠, 유료 심화 리포트를 제공합니다. 서비스는 연중무휴 24시간 제공함을 원칙으로 하되, 시스템 점검, 설비 장애, 통신 두절, 천재지변 등 불가피한 사유가 있으면 일시 중단될 수 있습니다.</p>
<h2>제5조 (심화 리포트의 구매와 이용)</h2><p>심화 리포트의 종류, 구성, 가격은 서비스 화면(가격 페이지)에 표시합니다. 결제가 확인되면 리포트 화면이 열리고 장별로 본문이 작성됩니다. 작성된 리포트는 결제 뒤 안내되는 리포트 주소로 다시 볼 수 있으며, 회사는 서비스를 운영하는 동안 리포트를 보관합니다. 리포트 주소는 이용자가 관리해야 하며, 주소를 아는 사람은 리포트를 볼 수 있습니다. 주소를 잃어버린 경우 결제 내역을 확인한 뒤 다시 안내합니다.</p>
<h2>제6조 (결제와 환불)</h2><p>결제는 페이앱(PayApp)을 통한 신용카드, 계좌이체, 간편결제 등으로 이루어집니다.</p>${REFUND}
<h2>제7조 (이용자의 의무)</h2><p>이용자는 서비스를 자동화된 수단으로 과도하게 호출하거나 시스템에 부하를 주는 행위, 서비스의 콘텐츠를 무단으로 복제·배포하거나 상업적으로 이용하는 행위, 타인의 정보를 동의 없이 입력하거나 불법적인 목적으로 서비스를 이용하는 행위를 해서는 안 됩니다.</p>
<h2>제8조 (서비스 내용의 성격과 책임의 한계)</h2><p>서비스가 제공하는 모든 해석과 조언은 전통 명리 이론과 성격 유형론에 기반한 참고 정보이며, 미래를 확정적으로 예측하거나 보증하지 않습니다. 서비스는 의료·법률·세무·투자 등 전문 자격을 요하는 조언을 제공하지 않으며 이를 대체할 수 없습니다. 이용자가 서비스의 해석을 근거로 내린 결정과 그 결과에 대한 책임은 이용자 본인에게 있습니다. 회사는 천재지변, 불가항력, 이용자의 귀책사유로 인한 서비스 이용 장애에 대해 책임을 지지 않습니다.</p>
<h2>제9조 (지식재산권)</h2><p>서비스의 콘텐츠, 디자인, 캐릭터 그림, 프로그램에 대한 권리는 회사에 있습니다. 이용자는 자신의 결과와 리포트를 개인적인 용도로 저장하고 공유할 수 있습니다.</p>
<h2>제10조 (분쟁 해결)</h2><p>서비스 이용과 관련한 분쟁은 대한민국 법을 따르며, 회사와 이용자는 분쟁을 원만히 해결하기 위해 성실히 협의합니다. 협의가 이루어지지 않으면 민사소송법상 관할 법원에 소를 제기할 수 있습니다.</p>
<h2>사업자 정보</h2><p>상호 ${BRAND.biz.name} · 대표 ${BRAND.biz.ceo} · 사업자등록번호 ${BRAND.biz.regNo}<br>주소 ${BRAND.biz.address}<br>문의 ${BRAND.biz.email} · 카카오톡 ${BRAND.biz.kakao}</p>`);
export const privacy = () => legal('/privacy/', '개인정보처리방침', '팔자핀다 개인정보처리방침입니다. 무료 도구의 브라우저 내 계산(서버 비저장) 원칙과 심화 리포트 결제 시 수집 항목, 이용 목적, 보관 기간 및 삭제 권리를 안내합니다.', `
<h2>1. 무료 도구는 서버에 정보를 보내지 않아요</h2><p>무료 사주, 만세력, 궁합, 띠 계산, 2027 흐름, 재물 체질은 이용자의 기기(브라우저) 안에서 계산합니다. 입력한 생년월일, 태어난 시간, 성별, MBTI는 서버로 전송되지 않으며, 다시 입력하지 않도록 브라우저 저장소에만 기억됩니다. 브라우저 기록을 지우면 함께 지워집니다.</p>
<h2>2. 심화 리포트를 살 때 수집하는 정보</h2><p><strong>수집 항목</strong>: 생년월일, 태어난 시간(입력한 경우), 음력 여부, 성별, MBTI, 이름 또는 별명(입력한 경우), 고민 한 줄(입력한 경우), 궁합 리포트의 경우 상대방의 같은 항목, 결제 관련 정보(주문번호, 결제 금액, 결제 수단 종류, 결제 상태), 유입 경로(광고·링크의 캠페인 표시값, 들어오기 전 사이트 주소, 처음 연 페이지).<br><strong>이용 목적</strong>: 리포트 작성과 재열람 제공, 결제 확인과 환불 처리, 문의 응대, 유입 경로별 주문 통계.<br><strong>보유 기간</strong>: 서비스를 운영하는 동안 리포트 재열람을 위해 보관하며, 이용자가 삭제를 요청하면 지체 없이 삭제합니다. 전자상거래법에 따른 결제 기록은 5년간 보관합니다.<br>카드번호 등 결제 수단의 상세 정보와 휴대전화 번호는 회사가 저장하지 않습니다.</p>
<h2>3. 처리 위탁과 국외 이전</h2><p><strong>결제</strong>: 페이앱(주식회사 유디아이디)에 결제 처리를 위탁합니다.<br><strong>호스팅과 데이터 저장</strong>: Cloudflare, Inc.의 서버를 이용합니다.<br><strong>리포트 작성(AI)</strong>: Anthropic, PBC의 AI 모델에 리포트 작성을 맡깁니다. 이때 전달되는 것은 사주 간지와 계산값, 성별, 나이대, MBTI, 별명, 고민 한 줄이며 생년월일 숫자는 전달하지 않습니다.</p>
<h2>4. 쿠키와 기기 식별</h2><p>결제한 기기에서 "내 리포트" 목록을 보여 드리기 위해 서명된 기기 식별 쿠키(pdid)를 사용합니다. 광고 목적의 추적 쿠키는 사용하지 않습니다.</p>
<h2>5. 이용자의 권리</h2><p>이용자는 언제든 자신의 주문 정보와 리포트의 열람, 정정, 삭제를 요청할 수 있습니다. 궁합 리포트에 입력된 상대방도 같은 권리를 가집니다. 요청은 아래 문의처로 보내 주세요.</p>
<h2>6. 만 14세 미만</h2><p>회사는 만 14세 미만 아동의 개인정보를 수집하는 유료 서비스를 제공하지 않습니다.</p>
<h2>7. 개인정보 보호책임자</h2><p>${BRAND.biz.ceo} (${BRAND.biz.name}) · ${BRAND.biz.email} · 카카오톡 ${BRAND.biz.kakao}</p>`);

export function samplePage(ctx) {
  const cr = crumbs([['/', '홈'], ['/sample/', '샘플 리포트']]), s = ctx.sample;
  const c = sample(), yf = yearFlow(c, 2027), w = wealth(c);
  const vis = { me: manseTable(c) + elementBars(c), y27: flowChart(yf), money: wealthCard(w) };
  const full = s?.products?.length ? s.products.map(p => `<section class="rp-prod"><h2>${p.title}</h2><p class="rp-lead">${p.lead}</p><div class="rp-vis">${vis[p.id] || ''}</div>${p.sections.map((x, i) => x.body ? `<section class="rp-sec"><p class="kicker">${i + 1} / ${p.sections.length}</p><h3>${x.title}</h3><div class="rp-body">${md(x.body)}</div></section>` : `<section class="rp-sec"><p class="kicker">${i + 1} / ${p.sections.length}</p><h3>${x.title}</h3><p class="hint">샘플에서는 제목만 보여 드려요. 실제 리포트에서는 이 장도 1,800자 이상으로 작성돼요.</p></section>`).join('')}</section>`).join('')
    : `<section class="rp-prod"><h2>${PRODUCTS.me.title}</h2><div class="rp-vis">${vis.me}</div><p class="hint">샘플 본문을 준비하고 있어요. 목차는 아래와 같아요.</p><ol>${PRODUCTS.me.sections.map(x => `<li>${x[0]}</li>`).join('')}</ol></section>`;
  return page({ path: '/sample/', title: '샘플 리포트 | 팔자핀다 심화 리포트 실제 본문 공개', desc: '1990년 5월 15일생 INFP 여성(경진일주)의 팔자 사용설명서 심화 리포트 실제 본문이에요. 결제 전에 리포트 분량과 만세력 시각화, 문체를 미리 직접 확인해 보세요.',
    body: `${cr.html}<article class="report" style="padding:0 20px"><header class="rp-head"><p class="kicker">샘플 리포트</p><h1>경진일주 × INFP의 팔자 사용설명서</h1><p>1990년 5월 15일 14시 30분 출생 여성을 가정한 실제 리포트예요. 꾸미거나 고치지 않고 생성된 그대로 실었어요.</p><div class="r-act"><a class="btn btn-primary" href="/saju/">내 무료 결과 먼저 보기</a><a class="btn btn-ghost" href="/pricing/">가격 보기</a></div></header>${full}
<div class="cta-box"><h2>내 사주로 쓰면 전혀 다른 글이 나와요</h2><p>무료 결과를 먼저 보고, 더 깊이 읽고 싶을 때 여세요.</p><a class="btn btn-primary" href="/saju/">무료로 시작하기</a></div></article>`, jsonld: [cr.ld] });
}

export const reportPage = () => page({ path: '/report/', title: '내 리포트 | 팔자핀다', desc: '팔자핀다 심화 리포트 열람 화면이에요.', noindex: true, body: `<div class="wrap" style="padding-top:20px">${app('report')}</div>` });
export const myPage = () => page({ path: '/my/', title: '내 리포트 목록 | 팔자핀다', desc: '이 기기에서 연 팔자핀다 리포트 목록이에요.', noindex: true, body: `<div class="narrow" style="padding-top:28px">${app('my')}</div>` });
export const notFound = () => page({ path: '/404', title: '페이지를 찾지 못했어요 | 팔자핀다', desc: '찾으시는 페이지가 없어요.', noindex: true, body: `<div class="cta-box" style="margin-top:60px"><h1 style="font-size:30px">페이지를 찾지 못했어요</h1><p>주소가 바뀌었거나 없는 페이지예요.</p><a class="btn btn-primary" href="/">홈으로</a> <a class="btn btn-ghost" href="/saju/">무료 사주 보기</a></div>` });
