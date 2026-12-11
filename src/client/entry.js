// 팔자핀다 화면 스크립트. 페이지의 [data-app] 자리에 맞는 앱을 띄운다. 무료 결과는 모두 이 기기에서 계산한다.
import { chart, yearFlow, wealth, mbtiSync, match, GK, ZK, EL, ANIMALS, solarToLunar, MBTI_TYPES, todayGz, ko, iljuId } from '../core/saju.js';
import { kasiTermsUtc } from '../engine/kasi-lunar.js';
import { PLANS, PRODUCTS, planById, won } from '../brand.js';
import { $, $$, esc, D, toast, emptyPerson, toInput, encode, decode, remember, recall, formHTML, bindForm, manseTable, elementBars, strengthGauge, groupBars, daeunLine, flowChart, flowList, wealthCard, syncView, md } from './ui.js';

const NOW = new Date(Date.now() + 9 * 3600e3), THIS_YEAR = NOW.getUTCFullYear();
const TEST = new URLSearchParams(location.search).get('test') || '';
const compute = p => { const i = toInput(p); if (!i) return { error: '생년월일 8자리를 입력해 주세요.' }; if (i.y < 1921 || i.y > 2028) return { error: '1921년부터 2028년 출생까지 볼 수 있어요.' }; const c = chart(i, THIS_YEAR); if (!c.error) { c.mbti = p.mbti; c.name = p.name; } return c; };
const iljuOf = c => D().ilju[c.day.id] || {};
const comboOf = c => (D().combos[c.mbti] || {})[c.day.stemId] || null;
// 공유 주소에는 생년월일을 넣지 않는다. 결과 유형(일주·MBTI) 공개 페이지나 도구 첫 화면을 보낸다.
const share = async (title, path, text = '') => { const url = location.origin + path; try { if (navigator.share) await navigator.share({ title, text, url }); else { await navigator.clipboard.writeText(text ? text + ' ' + url : url); toast('주소를 복사했어요'); } } catch {} };
// 입력값은 주소창 대신 이 탭의 방문 기록(history.state)에 둔다. 새로고침·뒤로 가기에도 결과가 남는다.
// 예전 링크·페이지 사이 이동(#b=...)은 head 스크립트가 주소에서 빼서 window.PALJA_IN 으로 넘겨 준다.
const IN = window.PALJA_IN || history.state?.h || '';
const keep = h => history.replaceState({ h }, '', location.pathname + location.search);
const sec = (id, kicker, title, body) => `<section class="rs" id="${id}"><p class="kicker">${kicker}</p><h2>${title}</h2>${body}</section>`;
const who = c => `${c.day.ko}일주${c.mbti ? ' ' + c.mbti : ''}`;

/* ---------- 유입 경로 ---------- */
// utm_* 또는 바깥 사이트 referrer 로 들어오면 이 기기에 적어 두고(마지막 유입 기준) 주문할 때 함께 보낸다.
// 결제창(payapp)에서 돌아온 referrer 는 유입이 아니라서 건너뛴다.
const SRC = 'palja.src', UTM = ['source', 'medium', 'campaign', 'term', 'content'];
function trackSource() {
  const q = new URLSearchParams(location.search), o = {};
  for (const k of UTM) { const v = q.get('utm_' + k); if (v) o[k] = v.slice(0, 100); }
  let ref = ''; try { const r = new URL(document.referrer); if (r.host !== location.host && !/(^|\.)payapp\.kr$/.test(r.hostname)) ref = r.href.slice(0, 300); } catch {}
  if (!Object.keys(o).length && !ref) return;
  try { localStorage.setItem(SRC, JSON.stringify({ ...o, ref, land: location.pathname, at: new Date().toISOString() })); } catch {}
}
const source = () => { try { return JSON.parse(localStorage.getItem(SRC) || 'null'); } catch { return null; } };

/* ---------- 결제 ---------- */
const PAY_WIN = 'PayAppWindow', PAYAPP_SRC = 'https://lite.payapp.kr/public/api/v2/payapp-lite.js';
let payLoading = null;
const loadPayApp = () => window.PayApp ? Promise.resolve() : (payLoading ||= new Promise((ok, fail) => { const s = document.createElement('script'); s.src = PAYAPP_SRC; s.async = true; s.onload = () => (window.PayApp ? ok() : fail(new Error('payapp'))); s.onerror = () => { payLoading = null; fail(new Error('payapp')); }; document.head.appendChild(s); }));
function openPayApp(p) { const P = window.PayApp; P.setDefault('userid', p.userid); P.setDefault('shopname', p.shopname); for (const k of Object.keys(p)) if (k !== 'userid' && k !== 'shopname') P.setParam(k, p[k]); P.payrequest(); }
async function pay(planId, a, b, concern) {
  let pre = null;
  if (!TEST) { try { pre = window.open('', PAY_WIN, 'width=480,height=760,resizable=1,scrollbars=yes'); pre?.document?.write('<meta name="viewport" content="width=device-width,initial-scale=1"><p style="font:16px sans-serif;padding:24px">결제창을 여는 중이에요…</p>'); } catch {} }
  const close = () => { try { pre?.close(); } catch {} };
  try {
    const res = await fetch('/api/order' + (TEST ? '?test=' + encodeURIComponent(TEST) : ''), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ plan: planId, a, b, concern, src: source() }) });
    const j = await res.json(); if (!res.ok) throw new Error(j.error || '주문을 만들지 못했어요.');
    const go = () => { location.href = j.url + (TEST ? '&test=' + encodeURIComponent(TEST) : ''); };
    if (j.paid) { close(); return go(); }
    if (j.test) { close(); await fetch(`/api/order/${j.id}/mockpay?k=${j.key}`, { method: 'POST' }); return go(); }
    if (!j.pay) throw new Error('결제창을 열 수 없어요.');
    await loadPayApp(); openPayApp(j.pay); setTimeout(go, 900);
  } catch (e) { close(); throw e; }
}
// 구매 창: plans = 보여 줄 상품 id 목록, a·b = toInput 결과
export function openBuy(pick, a, b = null) {
  const list = b ? ['pair'] : ['all3', 'me', 'y27', 'money'];
  let sel = list.includes(pick) ? pick : list[0];
  const dlg = document.createElement('div'); dlg.className = 'modal';
  const draw = () => {
    const plan = planById(sel);
    dlg.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-label="리포트 열기"><button class="modal-x" aria-label="닫기">×</button>
    <h3>심화 리포트 열기</h3><p class="hint">결제하면 가입 없이 이 화면에서 바로 열려요. 한 번 연 리포트는 주소만 있으면 다시 볼 수 있어요.</p>
    <div class="plans">${list.map(id => { const p = planById(id); return `<label class="plan${id === sel ? ' on' : ''}"><input type="radio" name="plan" value="${id}"${id === sel ? ' checked' : ''}><div><b>${p.label}</b>${p.tag ? `<em>${p.tag}</em>` : ''}<small>${p.products.map(k => `${PRODUCTS[k].sections.length}장`).join(' + ')} · ${p.products.map(k => PRODUCTS[k].lead).join(' / ')}</small></div><span>${p.list ? `<s>${won(p.list)}</s>` : ''}${won(p.price)}</span></label>`; }).join('')}</div>
    <details class="toc"><summary>목차 보기 (${plan.products.reduce((n, k) => n + PRODUCTS[k].sections.length, 0)}장)</summary>${plan.products.map(k => `<h4>${PRODUCTS[k].title}</h4><ol>${PRODUCTS[k].sections.map(s => `<li>${s[0]}</li>`).join('')}</ol>`).join('')}</details>
    <label class="pf-row"><span class="pf-lab">지금 가장 궁금한 것 한 줄 <i>선택, 140자</i></span><textarea class="pf-in" id="concern" maxlength="140" rows="2" placeholder="예: 올해 이직해도 될지 고민이에요"></textarea></label>
    <label class="check"><input type="checkbox" id="agree"> <span><a href="/terms/" target="_blank">이용약관</a>과 <a href="/refund/" target="_blank">환불 안내</a>를 확인했어요. 리포트는 결제 즉시 작성이 시작되는 디지털 콘텐츠예요.</span></label>
    <p class="pf-err" role="alert"></p>
    <button class="btn btn-primary btn-block" id="paybtn">${won(plan.price)} 결제하고 바로 열기</button>
    <p class="hint center">카드, 계좌이체, 간편결제(페이앱) · 사주는 참고용 콘텐츠이며 결과를 보장하지 않아요</p></div>`;
  };
  draw(); document.body.appendChild(dlg); document.body.classList.add('lock');
  const off = () => { dlg.remove(); document.body.classList.remove('lock'); };
  dlg.addEventListener('click', async e => {
    if (e.target === dlg || e.target.closest('.modal-x')) return off();
    if (e.target.id === 'paybtn') {
      const err = $('.pf-err', dlg);
      if (!$('#agree', dlg).checked) { err.textContent = '이용약관과 환불 안내 확인에 체크해 주세요.'; return; }
      e.target.disabled = true; e.target.textContent = '결제창을 여는 중…';
      try { await pay(sel, a, b, $('#concern', dlg).value); } catch (x) { err.textContent = x.message === 'payapp' ? '결제창을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.' : x.message; e.target.disabled = false; e.target.textContent = `${won(planById(sel).price)} 결제하고 바로 열기`; }
    }
  });
  dlg.addEventListener('change', e => { if (e.target.name === 'plan') { const c = $('#concern', dlg).value, ag = $('#agree', dlg).checked; sel = e.target.value; draw(); $('#concern', dlg).value = c; $('#agree', dlg).checked = ag; } });
}
const lockCards = (ids) => `<div class="locks">${ids.map(id => { const P = PRODUCTS[id], p = planById(id); return `<article class="lock-card"><p class="kicker">심화 리포트 · ${P.sections.length}장</p><h3>${P.title}</h3><p>${P.lead}</p><ol>${P.sections.slice(0, 5).map(s => `<li>${s[0]}</li>`).join('')}<li class="more">외 ${P.sections.length - 5}장</li></ol><button class="btn btn-dark" data-buy="${id}">${won(p.price)}에 열기</button></article>`; }).join('')}
<article class="lock-card best"><p class="kicker">묶음</p><h3>3종 묶음 ${won(planById('all3').price)}</h3><p>사용설명서 12장 + 2027 연간 12장 + 재물 10장, 모두 34장. 따로 살 때보다 ${won(planById('all3').list - planById('all3').price)} 아껴요.</p><button class="btn btn-primary" data-buy="all3">묶음으로 열기</button><a class="link" href="/sample/">실제 샘플 리포트 보기</a></article></div>`;
const bindBuy = (root, getA, getB) => root.addEventListener('click', e => { const b = e.target.closest('[data-buy]'); if (b) { e.preventDefault(); openBuy(b.dataset.buy, getA(), getB ? getB() : null); } });
// 구매 의도 이어 주기: 생년월일 없이 결제 버튼을 누른 경우 상품 id만 이 탭(sessionStorage)에 잠시 적어 두고, 무료 결과가 나오면 그 상품이 선택된 기존 결제 창을 연다. 개인정보는 저장하지 않는다.
const INTENT = 'palja.intent';
const setIntent = id => { try { sessionStorage.setItem(INTENT, id); } catch {} };
const resumeIntent = (getA, getB) => { let id = null; try { id = sessionStorage.getItem(INTENT); } catch {} if (!id) return; const ok = getB ? id === 'pair' : ['all3', 'me', 'y27', 'money'].includes(id); if (!ok) return; try { sessionStorage.removeItem(INTENT); } catch {} const a = getA(), b = getB ? getB() : null; if (a && (!getB || b)) setTimeout(() => openBuy(id, a, b), 500); };

/* ---------- 무료 사주 × MBTI ---------- */
function resultHTML(c) {
  const il = iljuOf(c), combo = comboOf(c), s = mbtiSync(c, c.mbti), yf = yearFlow(c, 2027), w = wealth(c), g = il.guide || {};
  const lunar = c.input.lunar ? `음력 ${c.input.lunar.y}.${c.input.lunar.mo}.${c.input.lunar.d}${c.input.lunar.leap ? '(윤달)' : ''}` : '';
  return `<div class="result">
  <header class="r-hero" style="--c:var(--el${c.day.el})">
    <img src="/img/ilju/${c.day.id}.webp" alt="${c.day.ko}일주 캐릭터 ${esc(il.name || '')}" width="320" height="320" loading="eager">
    <div><p class="kicker">${c.name ? esc(c.name) + '님의 ' : ''}팔자 사용설명서</p>
    <h1>${c.day.ko}일주${c.mbti ? ` <span>× ${c.mbti}</span>` : ''}</h1>
    <p class="r-title">${combo ? esc(combo.title) : esc(il.name || '')}</p>
    <p class="r-sum">${combo ? esc(combo.summary) : esc(g.manual || il.oneLiner || '')}</p>
    <p class="r-meta">양력 ${c.input.y}.${c.input.mo}.${c.input.d}${lunar ? ' · ' + lunar : ''} · ${c.tti.animal}띠 · 일간 ${GK[c.day.stem]}(${c.day.yin ? '음' : '양'}${EL[c.day.el]}, ${c.day.image})</p>
    <div class="r-act"><button class="btn btn-ghost" data-share>결과 공유</button><a class="btn btn-ghost" href="#form">다시 입력</a></div></div>
  </header>
  <nav class="r-toc" aria-label="결과 목차">${[['manse', '만세력'], ['ohaeng', '오행'], ['mbti', '사주×MBTI'], ['ilju', '일주'], ['sipseong', '십성'], ['daeun', '대운'], ['y2027', '2027'], ['money', '재물']].map(x => `<a href="#${x[0]}">${x[1]}</a>`).join('')}</nav>
  ${c.boundary ? `<p class="warn">태어난 날에 절기가 바뀌어요. 시간에 따라 월주가 ${c.boundary.map(b => b.month).join(' 또는 ')}로 달라져요. 태어난 시간을 넣으면 정확해져요.</p>` : ''}
  ${sec('manse', '만세력', '내 사주 여덟 글자', manseTable(c) + `<p class="note-line">가운데 색이 다른 기둥이 나를 뜻하는 <b>일주</b>예요. 위 글자(일간) <b>${GK[c.day.stem]}</b>이 곧 나 자신이고, 나머지 글자는 일간과의 관계(십성)로 읽어요.</p>${c.notes.length ? `<p class="hint">${c.notes.map(esc).join(' · ')}</p>` : ''}`)}
  ${sec('ohaeng', '오행 균형', '어떤 기운이 많고 적을까', elementBars(c) + strengthGauge(c) + `<p class="note-line">${c.lacks.length ? `여덟 글자에 <b>${c.lacks.join('·')}</b> 기운이 겉으로 드러나 있지 않아요. 없는 기운은 약점이라기보다 일부러 챙겨야 하는 영역이에요.` : '다섯 기운이 모두 들어 있어요. 고르게 쓸 수 있는 바탕이에요.'} 퍼센트는 월지에 무게를 더 두고 지장간까지 반영한 세력이에요.</p>`)}
  ${sec('mbti', '사주 × MBTI', combo ? esc(combo.title) : '타고난 기운과 지금의 나', (combo ? `<div class="combo"><div><h4>반복되는 패턴</h4><p>${esc(combo.pattern)}</p></div><div><h4>빛나는 순간</h4><p>${esc(combo.strength)}</p></div><div><h4>과열 신호</h4><p>${esc(combo.caution)}</p></div><div class="tip"><h4>오늘의 사용법</h4><p>${esc(combo.tip)}</p></div></div>` : '') + syncView(s) + (c.mbti ? `<a class="link" href="/mbti/${c.mbti.toLowerCase()}/">${c.mbti} × 사주 더 읽기</a>` : ''))}
  ${sec('ilju', '일주', `${c.day.ko}일주 사용설명서`, `<div class="guide">${[['작동 방식', g.manual], ['과열 신호', g.overheat], ['충전법', g.recharge], ['일할 때', g.work], ['관계에서', g.love], ['돈 앞에서', g.money]].filter(x => x[1]).map(x => `<div><h4>${x[0]}</h4><p>${esc(x[1])}</p></div>`).join('')}</div>
    <div class="twocol"><div><h4>강점</h4><ul>${(il.strengths || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>조심할 점</h4><ul>${(il.cautions || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div><a class="link" href="/ilju/${c.day.id}/">${c.day.ko}일주 전체 풀이와 궁합 보기</a>`)}
  ${sec('sipseong', '십성', '내 사주의 중심 주제', groupBars(c))}
  ${sec('daeun', '대운', '10년 단위 큰 흐름', daeunLine(c))}
  ${sec('y2027', '2027 정미년 미리보기', `올해의 주제는 "${yf.flow.theme}"`, `<p class="note-line">2027년의 천간 정(丁)은 나에게 <b>${yf.flow.stemSip}</b>, 지지 미(未)는 <b>${yf.flow.brSip}</b>이에요. ${yf.flow.themeText}.${yf.flow.marks.length ? ' 올해는 ' + yf.flow.marks.join(', ') + ' 관계도 함께 들어요.' : ''}</p>` + flowChart(yf) + flowList(yf, 3) + `<div class="cta-row"><button class="btn btn-dark" data-buy="y27">열두 달 전체 풀이 열기 · ${won(planById('y27').price)}</button><a class="link" href="/2027/">2027 리포트 자세히</a></div>`)}
  ${sec('money', '재물', '돈을 대하는 타고난 방식', wealthCard(w) + `<div class="cta-row"><button class="btn btn-dark" data-buy="money">재물 사용설명서 열기 · ${won(planById('money').price)}</button><a class="link" href="/wealth/">자세히</a></div>`)}
  ${sec('more', '더 깊이', '무료 결과는 여기까지, 심화는 장 제목부터 공개해요', lockCards(['me', 'y27', 'money']))}
  <p class="fam-next">내 상황을 두고 대화로 더 묻고 싶다면 <a href="https://saju.pinda.kr/t" data-family="saju" data-place="result" rel="noopener">AI 사주 선생님</a>에게 이어서 물어보세요. 연애 고민이라면 <a href="https://taro.pinda.kr/" data-family="taro" data-place="result" rel="noopener">타로핀다</a>도 가볍게 볼 만해요.</p>
  <p class="disclaimer">만세력 계산은 한국천문연구원 절기 시각(1920~2028)을 기준으로 한 규칙 계산이에요. 풀이는 전통 명리 이론에 바탕을 둔 참고 콘텐츠이며 미래를 보장하지 않아요. 입력한 생년월일은 이 기기 안에서만 계산에 쓰이고 서버로 보내지 않아요.</p>
  <div class="sticky-cta"><span><b>${who(c)}</b> 심화 리포트 34장</span><button class="btn btn-primary" data-buy="all3">${won(planById('all3').price)}에 모두 열기</button></div>
</div>`;
}
function appSaju(root) {
  const out = document.createElement('div'); out.id = 'out'; root.after(out);
  let cur = null;
  const show = (p, scroll = true) => {
    const c = compute(p); if (c.error) return c;
    cur = p; remember(p); keep(encode(p));
    out.innerHTML = resultHTML(c); document.title = `${who(c)} 사용설명서 | 팔자핀다`;
    if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('[data-share]', out).onclick = () => share(`${who(c)} 사용설명서`, c.mbti ? `/mbti/${c.mbti.toLowerCase()}/#${c.day.stemId}` : `/ilju/${c.day.id}/`);
  };
  root.innerHTML = `<div id="form">${formHTML('f-saju', { name: true, button: '내 사용설명서 바로 보기', note: '가입, 이메일, 결제 없이 바로 나와요. 입력한 정보는 이 기기에서만 계산해요.' })}</div>`;
  const init = decode(IN) || recall();
  bindForm($('#f-saju'), init, p => { const r = show(p); if (!r) resumeIntent(() => toInput(cur)); return r; });
  bindBuy(out, () => toInput(cur));
  if (decode(IN)) { show(decode(IN), false); resumeIntent(() => toInput(cur)); }
}

/* ---------- 만세력 ---------- */
function appManse(root) {
  root.innerHTML = formHTML('f-manse', { mbti: false, button: '만세력 조회' }) + '<div id="out"></div>';
  const out = $('#out', root);
  const show = p => {
    const c = compute(p); if (c.error) return c;
    remember({ ...(recall() || {}), ...p }); keep(encode(p));
    const t = todayGz(NOW.getUTCFullYear(), NOW.getUTCMonth() + 1, NOW.getUTCDate());
    out.innerHTML = `<div class="result">${sec('manse', '만세력', `${c.pillars.map(x => x.ko).join(' ')}`, manseTable(c) + `<p class="note-line">양력 ${c.input.y}.${c.input.mo}.${c.input.d}${c.input.lunar ? ` · 음력 ${c.input.lunar.y}.${c.input.lunar.mo}.${c.input.lunar.d}${c.input.lunar.leap ? '(윤달)' : ''}` : ''} · ${c.tti.animal}띠 · 오늘 일진 ${ko(t)}(${t})</p>${c.boundary ? `<p class="warn">태어난 날에 절기가 바뀌어 시간에 따라 월주가 ${c.boundary.map(b => b.month).join(' 또는 ')}로 달라져요.</p>` : ''}${c.notes.length ? `<p class="hint">${c.notes.map(esc).join(' · ')}</p>` : ''}`)}
    ${sec('ohaeng', '오행', '오행 분포와 힘의 세기', elementBars(c) + strengthGauge(c))}${sec('sipseong', '십성', '십성 분포', groupBars(c))}${sec('daeun', '대운', '대운표', daeunLine(c))}
    <div class="cta-box"><h3>이 만세력, 쉬운 말로 풀어 볼까요?</h3><p>${c.day.ko}일주의 사용설명서와 MBTI 조합 풀이를 무료로 바로 보여 드려요.</p><a class="btn btn-primary" href="/saju/#${encode(p)}">무료 풀이 보기</a></div></div>`;
    out.scrollIntoView({ behavior: 'smooth' });
  };
  bindForm($('#f-manse'), decode(IN) || recall(), show);
  if (decode(IN)) show(decode(IN));
}

/* ---------- 궁합 ---------- */
function appGunghap(root) {
  root.innerHTML = `<div class="pair-forms"><div>${formHTML('f-a', { title: '나', name: true, compact: true, button: '다음' })}</div><div>${formHTML('f-b', { title: '상대방', name: true, compact: true, button: '궁합 바로 보기' })}</div></div><div id="out"></div>`;
  const out = $('#out', root); let A = null, B = null;
  const h = decode(IN, 'a'), hb = decode(IN, 'b');
  const run = () => {
    if (!A || !B) return;
    const ca = compute(A), cb = compute(B); if (ca.error) return ca; if (cb.error) return cb;
    ca.name = A.name || '나'; cb.name = B.name || '상대';
    const m = match(ca, cb, A.mbti, B.mbti);
    keep(encode(A, 'a') + '&' + encode(B, 'b'));
    const card = (c, p) => `<a class="pcard" href="/ilju/${c.day.id}/" style="--c:var(--el${c.day.el})"><img src="/img/t/${c.day.id}.webp" alt="${c.day.ko}일주" width="96" height="96"><b>${esc(c.name)}</b><span>${c.day.ko}일주${p.mbti ? ' · ' + p.mbti : ''}</span><small>${c.tti.animal}띠 · ${GK[c.day.stem]}${EL[c.day.el]}</small></a>`;
    out.innerHTML = `<div class="result"><header class="match-hero"><div class="pcards">${card(ca, A)}<div class="score"><b>${m.total}</b><span>${m.grade}</span></div>${card(cb, B)}</div></header>
    ${sec('parts', '항목별 궁합', '어디가 잘 맞고 어디를 맞춰 가야 할까', `<div class="parts">${m.parts.map(p => `<div class="part"><div class="part-h"><b>${p.k}</b><em>${p.score}</em></div><div class="el-track"><i style="width:${p.score}%"></i></div><p>${esc(p.text)}</p></div>`).join('')}</div>`)}
    ${m.mbti ? sec('mb', 'MBTI', `${A.mbti} × ${B.mbti} 소통 방식`, `<ul class="bul">${m.mbti.notes.map(n => `<li>${n}</li>`).join('')}</ul>`) : `<p class="note-line">두 사람의 MBTI를 넣으면 소통 방식까지 비교해 드려요.</p>`}
    ${sec('more', '더 깊이', '두 사람을 위한 궁합 심화 리포트', `<div class="locks"><article class="lock-card best"><p class="kicker">심화 리포트 · 8장</p><h3>${PRODUCTS.pair.title}</h3><p>${PRODUCTS.pair.lead}</p><ol>${PRODUCTS.pair.sections.map(s => `<li>${s[0]}</li>`).join('')}</ol><button class="btn btn-primary" data-buy="pair">${won(planById('pair').price)}에 열기</button></article></div>`)}
    <p class="fam-next">두 사람 이야기를 적고 대화로 묻고 싶다면 <a href="https://saju.pinda.kr/t/gunghap" data-family="saju" data-place="result" rel="noopener">AI 궁합 선생님</a>, 그 사람의 요즘 속마음이 궁금하다면 <a href="https://taro.pinda.kr/" data-family="taro" data-place="result" rel="noopener">연애 타로</a>를 열어 보세요.</p>
    <p class="disclaimer">점수는 일간·일지·띠·오행·MBTI를 정해진 규칙으로 더한 참고 지표예요. 관계의 좋고 나쁨을 단정하지 않아요. 상대방의 정보는 동의를 받고 넣어 주세요.</p>
    <div class="r-act center"><button class="btn btn-ghost" data-share>결과 공유</button></div></div>`;
    $('[data-share]', out).onclick = () => share('우리 궁합 결과', '/gunghap/', `${ca.day.ko}일주 × ${cb.day.ko}일주 궁합 ${m.total}점(${m.grade}), 우리 궁합도 봐 볼래?`);
    out.scrollIntoView({ behavior: 'smooth' });
    resumeIntent(() => toInput(A), () => toInput(B));
  };
  bindForm($('#f-a'), h || recall(), p => { const c = compute(p); if (c.error) return c; A = p; $('#f-b').scrollIntoView({ behavior: 'smooth', block: 'start' }); if (B) return run(); });
  bindForm($('#f-b'), hb, p => { const c = compute(p); if (c.error) return c; B = p; if (!A) { toast('먼저 내 정보를 입력해 주세요'); $('#f-a').scrollIntoView({ behavior: 'smooth' }); return; } return run(); });
  bindBuy(out, () => toInput(A), () => toInput(B));
  if (h && hb) { A = h; B = hb; run(); }
}

/* ---------- 띠 계산기 ---------- */
function appTti(root) {
  root.innerHTML = `<form class="pf" id="f-tti" novalidate><div class="pf-row"><span class="pf-lab">양력 생년월일</span><input class="pf-in pf-big" name="date" inputmode="numeric" placeholder="예: 1991.01.20" maxlength="10"></div>
  <div class="pf-row"><span class="pf-lab">태어난 시각 <i>입춘 당일 출생일 때만 필요</i></span><input class="pf-in pf-time" name="clock" inputmode="numeric" placeholder="예: 09:30" maxlength="5"></div><p class="pf-err" role="alert"></p><button class="btn btn-primary btn-block">내 띠 확인</button></form><div id="out"></div>`;
  const f = $('#f-tti'), out = $('#out', root);
  f.elements.date.addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d; });
  f.addEventListener('submit', e => {
    e.preventDefault(); const d = f.elements.date.value.replace(/\D/g, ''), err = $('.pf-err', f);
    if (d.length !== 8) { err.textContent = '생년월일 8자리를 입력해 주세요.'; return; }
    const y = +d.slice(0, 4), mo = +d.slice(4, 6), dd = +d.slice(6), t = f.elements.clock.value.replace(/\D/g, '');
    if (y < 1921 || y > 2028) { err.textContent = '1921년부터 2028년까지 볼 수 있어요.'; return; }
    err.textContent = '';
    const terms = kasiTermsUtc(y), ip = new Date(terms[2] + 9 * 3600e3);
    const hasT = t.length === 4, c = chart({ cal: 'solar', y, mo, d: dd, h: hasT ? +t.slice(0, 2) : null, mi: hasT ? +t.slice(2) : 0 }, THIS_YEAR);
    if (c.error) { err.textContent = c.error; return; }
    const l = solarToLunar(y, mo, dd), seolAnimal = ANIMALS[(((l ? l.year : y) - 4) % 12 + 12) % 12], calAnimal = ANIMALS[((y - 4) % 12 + 12) % 12];
    const onDay = mo === ip.getUTCMonth() + 1 && dd === ip.getUTCDate();
    out.innerHTML = `<div class="result"><div class="tti-card"><p class="kicker">사주 기준(입춘)</p><h2>${c.tti.animal}띠 <small>${c.tti.year}년생</small></h2>
    <p>${y}년 입춘은 <b>${ip.getUTCMonth() + 1}월 ${ip.getUTCDate()}일 ${String(ip.getUTCHours()).padStart(2, '0')}:${String(ip.getUTCMinutes()).padStart(2, '0')}</b>(한국 시간)이에요. 사주에서는 이 순간부터 새해 띠로 봐요.${onDay && !hasT ? ' <b>입춘 당일에 태어나셨어요. 태어난 시각을 넣으면 정확히 가려 드려요(지금은 정오 기준).</b>' : ''}</p>
    <table class="tbl"><tr><th>기준</th><th>내 띠</th><th>설명</th></tr><tr><td>입춘(사주 명리)</td><td><b>${c.tti.animal}띠</b></td><td>절기 입춘 시각에 해가 바뀜</td></tr><tr><td>설날(음력 1월 1일)</td><td>${seolAnimal}띠</td><td>민간에서 흔히 쓰는 기준${l ? `, 음력 ${l.year}.${l.month}.${l.day}` : ''}</td></tr><tr><td>양력 1월 1일</td><td>${calAnimal}띠</td><td>달력 연도로만 볼 때</td></tr></table>
    ${c.tti.animal !== calAnimal || seolAnimal !== c.tti.animal ? '<p class="warn">기준에 따라 띠가 달라지는 날짜예요. 사주를 볼 때는 입춘 기준 띠를 써요.</p>' : ''}</div>
    <div class="cta-box"><h3>띠는 여덟 글자 중 한 글자예요</h3><p>나머지 일곱 글자와 MBTI까지 함께 보면 훨씬 또렷해져요.</p><a class="btn btn-primary" href="/saju/#b=${d}&t=${hasT ? t : 'x'}">내 사주 × MBTI 무료로 보기</a> <a class="btn btn-ghost" href="/guide/2027-${['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'][c.tti.branch]}-tti-unse/">2027 ${c.tti.animal}띠 운세</a></div></div>`;
    out.scrollIntoView({ behavior: 'smooth' });
  });
}

/* ---------- 2027 · 재물 (무료 미리보기 + 구매) ---------- */
function appFlow(root, kind) {
  root.innerHTML = formHTML('f-flow', { name: true, lite: kind === 'y27', button: kind === 'y27' ? '내 2027년 흐름 무료로 보기' : '내 재물 체질 무료로 보기', note: '무료 미리보기는 가입 없이 바로 나와요.' }) + '<div id="out"></div>';
  const out = $('#out', root); let cur = null;
  const show = p => {
    const c = compute(p); if (c.error) return c; cur = p; remember(p); keep(encode(p));
    const yf = yearFlow(c, 2027), w = wealth(c), P = PRODUCTS[kind], plan = planById(kind);
    out.innerHTML = `<div class="result"><header class="r-hero small" style="--c:var(--el${c.day.el})"><img src="/img/t/${c.day.id}.webp" alt="${c.day.ko}일주" width="96" height="96"><div><p class="kicker">${c.name ? esc(c.name) + '님 · ' : ''}${who(c)}</p><h2>${kind === 'y27' ? `2027년의 주제는 "${yf.flow.theme}"` : w.name}</h2><p class="r-sum">${kind === 'y27' ? `정미년의 천간 정은 나에게 ${yf.flow.stemSip}, 지지 미는 ${yf.flow.brSip}이에요. ${yf.flow.themeText}.` : w.text}</p></div></header>
    ${kind === 'y27' ? sec('flow', '월별 흐름', '열두 달, 한눈에', flowChart(yf) + flowList(yf, 4, { note: '지수는 위 그래프에 다 있어요. 잠긴 건 달마다의 이유 설명이에요.', cta: `<button class="btn btn-primary" data-buy="y27">${yf.months.length - 4}개 달 풀이 ${won(plan.price)}에 열기</button>` }) + (p.gender ? '' : '<p class="note-line">성별을 비워 두셨어요. 2027 월별 지수는 일간·일지·월지로 계산해서 성별과 상관없이 같아요. 성별은 10년 단위 대운 계산에만 써요.</p>')) : sec('wealth', '재물 체질', '버는 힘, 만드는 힘, 지키는 힘, 나가는 힘', wealthCard(w) + `<p class="note-line">정재(꾸준히 들어오는 돈) ${w.jeong}자, 편재(흐르는 돈, 기회의 돈) ${w.pyeon}자가 있어요. 게이지는 십성 세력 비율이에요.</p>` + groupBars(c))}
    ${sec('buy', `심화 리포트 · ${P.sections.length}장`, P.title, `<p class="note-line">${P.lead}. 아래 목차 전체가 ${c.day.ko}일주${c.mbti ? ' ' + c.mbti : ''}에 맞춰 새로 작성돼요.</p><ol class="toc-list">${P.sections.map(s => `<li>${s[0]}</li>`).join('')}</ol><div class="cta-row"><button class="btn btn-primary" data-buy="${kind}">${won(plan.price)}에 지금 열기</button><button class="btn btn-dark" data-buy="all3">3종 묶음 ${won(planById('all3').price)}</button><a class="link" href="/sample/">샘플 보기</a></div>`)}
    <p class="disclaimer">지수는 내 사주와 그달 간지의 십성·합충 관계를 정해진 규칙으로 계산한 참고 지표예요. 결과를 보장하지 않아요.</p>
    ${kind === 'y27' ? `<div class="sticky-cta y27-bar" hidden><span>내 2027 ${yf.months.length - 4}개 달 해설 · ${won(plan.price)}</span><button class="btn btn-primary" data-buy="y27">열기</button><button class="bar-x" type="button" aria-label="닫기">×</button></div>` : ''}</div>`;
    out.scrollIntoView({ behavior: 'smooth' });
  };
  bindForm($('#f-flow'), decode(IN) || recall(), p => { const r = show(p); if (!r) resumeIntent(() => toInput(cur)); return r; }); bindBuy(out, () => toInput(cur));
  if (kind === 'y27') {   // 모바일: 결과 그래프를 지나면 하단 구매 바, 닫으면 이 탭에서는 다시 띄우지 않음
    const BAR = 'palja.y27bar.closed', closed = () => { try { return sessionStorage.getItem(BAR) === '1'; } catch { return false; } };
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => { const bar = $('.y27-bar', out), fl = $('.flow', out); if (!bar || !fl) return; const on = mq.matches && !closed() && fl.getBoundingClientRect().bottom < 0 && !document.querySelector('.modal'); bar.hidden = !on; document.body.classList.toggle('has-bar', on); };
    window.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync);
    out.addEventListener('click', e => { if (e.target.closest('.bar-x')) { try { sessionStorage.setItem(BAR, '1'); } catch {} sync(); } });
  }
  if (decode(IN)) { show(decode(IN)); resumeIntent(() => toInput(cur)); }
}

/* ---------- 홈 미니 입력 ---------- */
function appMini(root) {
  const me = recall();
  root.innerHTML = `<form class="mini" id="f-mini" novalidate><label>생년월일<input name="date" inputmode="numeric" placeholder="예: 1990.05.15" maxlength="10" value="${me ? esc(me.date) : ''}"></label>
  <div class="mini-row"><label>성별<select name="gender"><option value="">선택 안 함</option><option value="F"${me?.gender === 'F' ? ' selected' : ''}>여성</option><option value="M"${me?.gender === 'M' ? ' selected' : ''}>남성</option></select></label>
  <label>MBTI<select name="mbti"><option value="">모름</option>${MBTI_TYPES.map(t => `<option${me?.mbti === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
  <p class="pf-err" role="alert"></p><button class="btn btn-primary btn-block">내 사용설명서 바로 보기</button><p class="pf-note">가입 없음 · 이메일 없음 · 10초</p></form>`;
  const f = $('#f-mini');
  f.elements.date.addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d; });
  f.addEventListener('submit', e => { e.preventDefault(); const p = { ...(me || emptyPerson()), date: f.elements.date.value, gender: f.elements.gender.value, mbti: f.elements.mbti.value }; const c = compute(p); if (c.error) { $('.pf-err', f).textContent = c.error; return; } remember(p); location.href = '/saju/#' + encode(p); });
}

/* ---------- 유료 리포트 보기 ---------- */
function appReport(root) {
  const q = new URLSearchParams(location.search), id = q.get('id') || '', k = q.get('k') || '';
  if (!id) return appMy(root);
  const api = (p, o) => fetch(p, o).then(async r => ({ ok: r.ok, j: await r.json().catch(() => ({})) })).catch(() => ({ ok: false, j: {} }));
  let tries = 0;
  const load = async () => {
    const { ok, j } = await api(`/api/report?id=${encodeURIComponent(id)}&k=${encodeURIComponent(k)}`);
    if (!ok) { root.innerHTML = `<div class="cta-box"><h2>리포트를 찾지 못했어요</h2><p>주소가 정확한지 확인해 주세요. 결제했는데 열리지 않으면 하단 문의처로 주문 시각을 알려 주세요.</p><a class="btn btn-primary" href="/my/">내 리포트 보기</a></div>`; return; }
    if (j.state === 'canceled') { root.innerHTML = `<div class="cta-box"><h2>환불된 주문이에요</h2><a class="btn btn-primary" href="/saju/">무료 결과 보기</a></div>`; return; }
    if (j.state !== 'paid') {
      root.innerHTML = `<div class="cta-box"><div class="spin"></div><h2>결제를 확인하고 있어요</h2><p>결제창에서 결제를 마치면 이 화면이 자동으로 리포트로 바뀌어요. 창을 닫지 말고 잠시만 기다려 주세요.</p><button class="btn btn-ghost" id="repay">결제창 다시 열기</button></div>`;
      $('#repay').onclick = async () => { const r = await api(`/api/order/pay?id=${id}&k=${k}`); if (r.j.pay) { await loadPayApp(); openPayApp(r.j.pay); } else if (r.j.paid) load(); else toast(r.j.error || '결제창을 열 수 없어요'); };
      if (tries++ < 200) setTimeout(load, 3000);
      return;
    }
    draw(j);
  };
  const draw = j => {
    const pa = { ...j.a.input, mbti: j.a.mbti, name: j.a.name }, c = chart(pa, THIS_YEAR); c.mbti = j.a.mbti; c.name = j.a.name;
    const yf = yearFlow(c, 2027), w = wealth(c), total = j.products.reduce((n, p) => n + p.sections.length, 0);
    let cb = null; if (j.b) { cb = chart(j.b.input, THIS_YEAR); cb.name = j.b.name || '상대'; cb.mbti = j.b.mbti; c.name = c.name || '나'; }
    const visuals = { me: () => manseTable(c) + elementBars(c) + strengthGauge(c), y27: () => flowChart(yf) + flowList(yf), money: () => wealthCard(w), pair: () => { const m = match(c, cb, j.a.mbti, j.b.mbti); return `<div class="match-hero"><div class="pcards"><div class="pcard"><img src="/img/t/${c.day.id}.webp" alt="" width="96" height="96"><b>${esc(c.name)}</b><span>${c.day.ko}일주</span></div><div class="score"><b>${m.total}</b><span>${m.grade}</span></div><div class="pcard"><img src="/img/t/${cb.day.id}.webp" alt="" width="96" height="96"><b>${esc(cb.name)}</b><span>${cb.day.ko}일주</span></div></div></div>`; } };
    root.innerHTML = `<article class="report"><header class="rp-head"><p class="kicker">${esc(j.plan)}${j.test ? ' · 테스트' : ''}</p><h1>${j.a.name ? esc(j.a.name) + '님의 ' : ''}${j.b ? '궁합 리포트' : '팔자 사용설명서'}</h1><p>${c.day.ko}일주${j.a.mbti ? ' × ' + j.a.mbti : ''}${cb ? ` 그리고 ${cb.day.ko}일주${j.b.mbti ? ' × ' + j.b.mbti : ''}` : ''} · 모두 ${total}장</p>
    <div class="r-act"><button class="btn btn-ghost" id="cp">리포트 주소 복사</button><button class="btn btn-ghost" onclick="print()">PDF로 저장(인쇄)</button></div><p class="hint">이 주소를 저장해 두면 언제든 다시 볼 수 있어요. 같은 기기에서는 <a href="/my/">내 리포트</a>에도 남아요.</p><p class="rp-prog" id="prog"></p></header>
    <nav class="rp-toc">${j.products.map(p => `<div><b>${p.title}</b><ol>${p.sections.map((s, i) => `<li><a href="#${p.id}-${i}">${s.title}</a></li>`).join('')}</ol></div>`).join('')}</nav>
    ${j.products.map(p => `<section class="rp-prod"><h2>${p.title}</h2><p class="rp-lead">${p.lead}</p><div class="rp-vis">${visuals[p.id]()}</div>${p.sections.map((s, i) => `<section class="rp-sec" id="${p.id}-${i}"><p class="kicker">${i + 1} / ${p.sections.length}</p><h3>${s.title}</h3><div class="rp-body" data-p="${p.id}" data-i="${i}">${s.body ? md(s.body) : '<div class="sk"><i></i><i></i><i></i><span>이 장을 쓰고 있어요…</span></div>'}</div></section>`).join('')}</section>`).join('')}
    <p class="disclaimer">이 리포트의 계산값(만세력, 오행, 십성, 대운, 월별 지수)은 규칙 계산이고, 본문은 그 계산값을 근거로 AI가 작성했어요. 전통 명리 이론에 바탕을 둔 참고 콘텐츠이며 의료·법률·투자 조언이 아니고 미래를 보장하지 않아요.</p></article>`;
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('주소를 복사했어요'); } catch {} };
    const todo = []; j.products.forEach(p => p.sections.forEach((s, i) => { if (!s.body) todo.push([p.id, i]); }));
    let done = total - todo.length; const prog = $('#prog');
    const tick = () => { prog.textContent = done < total ? `${total}장 중 ${done}장 완성. 완성된 장부터 읽으셔도 돼요.` : ''; };
    tick();
    const work = async () => {
      while (todo.length) {
        const [pid, i] = todo.shift(), box = $(`.rp-body[data-p="${pid}"][data-i="${i}"]`);
        let body = null;
        for (let n = 0; n < 3 && !body; n++) { const r = await api('/api/report/section', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, k, product: pid, idx: i }) }); body = r.j.body || null; if (!body) await new Promise(z => setTimeout(z, 2500)); }
        if (body) { box.innerHTML = md(body); done++; } else box.innerHTML = `<p class="warn">이 장을 쓰지 못했어요. <button class="btn btn-ghost" onclick="location.reload()">다시 시도</button></p>`;
        tick();
      }
    };
    work(); work(); work();
  };
  load();
}
async function appMy(root) {
  root.innerHTML = '<div class="cta-box"><div class="spin"></div><p>불러오는 중…</p></div>';
  let j = { orders: [] }; try { j = await (await fetch('/api/my')).json(); } catch {}
  root.innerHTML = j.orders?.length ? `<h1>내 리포트</h1><ul class="my-list">${j.orders.map(o => `<li><a href="/report/?id=${o.id}&k=${o.k}"><b>${esc(o.plan)}${o.test ? ' (테스트)' : ''}</b><span>${o.name ? esc(o.name) + '님 · ' : ''}${String(o.at || '').slice(0, 10)}</span></a></li>`).join('')}</ul><p class="hint">이 기기의 브라우저에서 결제한 리포트만 보여요. 다른 기기에서는 결제 뒤 열린 리포트 주소로 들어오세요.</p>`
    : `<div class="cta-box"><h1>내 리포트</h1><p>이 기기에서 연 리포트가 아직 없어요. 다른 기기에서 결제하셨다면 결제 뒤 열린 리포트 주소로 들어오면 돼요.</p><a class="btn btn-primary" href="/saju/">무료 결과부터 보기</a></div>`;
}

/* ---------- 글 안 위젯·공통 ---------- */
function appInline(root) {   // 가이드 글 중간: 생년월일만 넣고 도구로 이동
  const to = root.dataset.to || 'saju';
  root.innerHTML = `<form class="inline-w"><b>${esc(root.dataset.title || '내 사주로 바로 확인해 보세요')}</b><div><input name="date" inputmode="numeric" placeholder="생년월일 예: 1990.05.15" maxlength="10" aria-label="생년월일"><button class="btn btn-primary">${esc(root.dataset.button || '무료로 보기')}</button></div><small>가입 없이 바로 나와요</small></form>`;
  const f = $('form', root);
  f.elements.date.addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d; });
  f.addEventListener('submit', e => { e.preventDefault(); const d = f.elements.date.value.replace(/\D/g, ''); location.href = `/${to}/` + (d.length === 8 ? `#b=${d}&t=x` : ''); });
}
function common() {
  trackSource();
  document.addEventListener('focusin', e => { if (e.target.matches?.('input[name=date],input[name=clock]') && e.target.value) setTimeout(() => e.target.select(), 0); });
  const t = $('.nav-toggle'), n = $('.nav');
  if (t && n) t.addEventListener('click', () => { const on = n.classList.toggle('open'); t.setAttribute('aria-expanded', on); });
  // 정적 페이지의 구매 링크: 저장된 생년월일이 있으면 해당 상품이 선택된 기존 결제 창을 바로 연다.
  // 없으면(궁합은 두 사람 정보가 필요해 항상) 상품 페이지 입력 폼으로 보내고, 결과가 나오면 같은 상품의 결제 창을 이어서 연다.
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-buy-static]'); if (!b) return;
    e.preventDefault(); const id = b.dataset.buyStatic, me = recall();
    if (id !== 'pair' && me && toInput(me)) return openBuy(id, toInput(me));
    setIntent(id); toast(id === 'pair' ? '두 사람의 생년월일을 넣으면 결제 창이 바로 열려요' : '생년월일을 넣으면 결제 창이 바로 열려요');
    const to = id === 'money' ? '/wealth/' : id === 'pair' ? '/gunghap/' : id === 'y27' ? '/2027/' : '/saju/';
    if (location.pathname === to) { const f = document.getElementById('form'); f?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => f?.querySelector('input[name=date]')?.focus({ preventScroll: true }), 400); }
    else location.href = to + '#form';
  });
  const d = $('[data-today]'); if (d) { const g = todayGz(NOW.getUTCFullYear(), NOW.getUTCMonth() + 1, NOW.getUTCDate()); d.innerHTML = `오늘의 일진 <b>${ko(g)}(${g})</b> · <a href="/ilju/${iljuId(g)}/">${ko(g)}일주 보기</a>`; }
}
const APPS = { saju: appSaju, manse: appManse, gunghap: appGunghap, tti: appTti, y27: r => appFlow(r, 'y27'), wealth: r => appFlow(r, 'money'), mini: appMini, report: appReport, my: appMy, inline: appInline };
const boot = () => { common(); $$('[data-app]').forEach(el => { try { APPS[el.dataset.app]?.(el); } catch (e) { console.error(e); el.innerHTML = '<p class="warn">화면을 불러오지 못했어요. 새로고침해 주세요.</p>'; } }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
window.Palja = { chart, yearFlow, wealth, mbtiSync, match };
