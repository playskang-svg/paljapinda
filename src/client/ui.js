// 화면 공통 도구와 결과 조각(표·그래프·카드). 모든 조각은 문자열 HTML 을 돌려준다.
import { GK, ZK, EL, EL_H, EL_COLOR, GROUP_WORD, SIJIN, MBTI_TYPES } from '../core/saju.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const D = () => window.PALJA_DATA || { combos: {}, ilju: {}, mbti: {} };
export const toast = msg => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = ''; }, 2400); };
const elc = i => `var(--el${i})`;

/* ---------- 입력 상태 <-> 주소 ---------- */
export const emptyPerson = () => ({ cal: 'solar', date: '', time: 'x', h: null, mi: 0, gender: '', mbti: '', name: '', zi: 'yaja', solar: false });
export function toInput(p) {
  const m = String(p.date || '').replace(/\D/g, '').match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!m) return null;
  return { cal: p.cal, y: +m[1], mo: +m[2], d: +m[3], h: p.time === 'x' ? null : p.h, mi: p.time === 'x' ? 0 : p.mi, gender: p.gender, zi: p.zi, solar: p.solar, mbti: p.mbti, name: p.name };
}
export function encode(p, pre = '') {
  const q = new URLSearchParams();
  q.set(pre + 'b', String(p.date).replace(/\D/g, '')); if (p.cal !== 'solar') q.set(pre + 'c', p.cal === 'leap' ? 'p' : 'l');
  q.set(pre + 't', p.time === 'x' ? 'x' : String(p.h).padStart(2, '0') + String(p.mi).padStart(2, '0'));
  if (p.gender) q.set(pre + 'g', p.gender); if (p.mbti) q.set(pre + 'm', p.mbti);
  if (p.zi === 'unified') q.set(pre + 'z', '1'); if (p.solar) q.set(pre + 's', '1');
  return q.toString();
}
export function decode(str, pre = '') {
  const q = new URLSearchParams(String(str || '').replace(/^#/, '')), b = q.get(pre + 'b');
  if (!b || !/^\d{8}$/.test(b)) return null;
  const p = emptyPerson(); p.date = `${b.slice(0, 4)}.${b.slice(4, 6)}.${b.slice(6)}`;
  p.cal = q.get(pre + 'c') === 'p' ? 'leap' : q.get(pre + 'c') === 'l' ? 'lunar' : 'solar';
  const t = q.get(pre + 't'); if (t && /^\d{4}$/.test(t)) { p.time = 't'; p.h = +t.slice(0, 2); p.mi = +t.slice(2); }
  p.gender = ['M', 'F'].includes(q.get(pre + 'g')) ? q.get(pre + 'g') : ''; const m = (q.get(pre + 'm') || '').toUpperCase(); p.mbti = MBTI_TYPES.includes(m) ? m : '';
  p.zi = q.get(pre + 'z') ? 'unified' : 'yaja'; p.solar = !!q.get(pre + 's');
  return p;
}
export const remember = p => { try { localStorage.setItem('palja.me', JSON.stringify(p)); } catch {} };
export const recall = () => { try { const p = JSON.parse(localStorage.getItem('palja.me') || 'null'); return p && p.date ? { ...emptyPerson(), ...p } : null; } catch { return null; } };

/* ---------- 입력 폼 ---------- */
const QUIZ = [
  ['주말에 에너지가 차는 쪽은?', ['E', '사람들을 만나 떠들 때'], ['I', '혼자 조용히 쉴 때']],
  ['설명을 들을 때 편한 쪽은?', ['S', '구체적인 사실과 예시'], ['N', '큰 그림과 가능성']],
  ['친구가 고민을 말하면?', ['T', '해결 방법부터 떠올린다'], ['F', '마음부터 헤아린다']],
  ['여행을 간다면?', ['J', '일정을 정해 두어야 편하다'], ['P', '가서 정하는 게 편하다']],
];
// lite: 생년월일 + 제출 버튼만 먼저 보이고, 이름·시간·성별·MBTI·계산 옵션은 '더 정확하게(선택)' 접기 안으로. 성별 기본값은 '선택 안 함'.
export function formHTML(id, { title = '', mbti = true, name = false, compact = false, button = '결과 보기', note = '', lite = false } = {}) {
  const nameRow = name ? `<label class="pf-row"><span class="pf-lab">이름 또는 별명 <i>선택</i></span><input class="pf-in" name="name" maxlength="12" autocomplete="off" placeholder="리포트에 쓸 호칭"></label>` : '';
  const dateRow = `<div class="pf-row"><span class="pf-lab"><b class="pf-step">1</b>생년월일</span>
    <div class="pf-date"><div class="seg" data-k="cal"><button type="button" data-v="solar" class="on">양력</button><button type="button" data-v="lunar">음력</button><button type="button" data-v="leap">음력 윤달</button></div>
    <input class="pf-in pf-big" name="date" inputmode="numeric" autocomplete="off" placeholder="예: 1990.05.15" maxlength="10" aria-label="생년월일 8자리"></div></div>`;
  const timeRow = `<div class="pf-row"><span class="pf-lab"><b class="pf-step">2</b>태어난 시간 <i>몰라도 볼 수 있어요</i></span>
    <div class="chips sijin" data-k="time"><button type="button" data-v="x" class="on">모름</button>${SIJIN.map(s => `<button type="button" data-v="${s.i}"><b>${s.name}</b><small>${s.range}</small></button>`).join('')}<button type="button" data-v="t">직접 입력</button></div>
    <input class="pf-in pf-time" name="clock" inputmode="numeric" placeholder="예: 14:30" maxlength="5" hidden aria-label="태어난 시각"></div>`;
  const genderRow = `<div class="pf-row"><span class="pf-lab"><b class="pf-step">3</b>성별 <i>${lite ? '대운 계산에만 써요' : '대운 계산에 써요'}</i></span><div class="seg" data-k="gender">${lite ? '<button type="button" data-v="">선택 안 함</button>' : ''}<button type="button" data-v="F">여성</button><button type="button" data-v="M">남성</button></div></div>`;
  const mbtiRow = mbti ? `<div class="pf-row"><span class="pf-lab"><b class="pf-step">4</b>MBTI <i>선택</i></span>
    <div class="chips mbti" data-k="mbti">${MBTI_TYPES.map(t => `<button type="button" data-v="${t}">${t}</button>`).join('')}<button type="button" data-v="?" class="wide">모르겠어요 (4문항으로 찾기)</button></div>
    <div class="quiz" hidden>${QUIZ.map((q, i) => `<div class="quiz-q"><p>${i + 1}. ${q[0]}</p><div class="seg" data-q="${i}"><button type="button" data-v="${q[1][0]}">${q[1][1]}</button><button type="button" data-v="${q[2][0]}">${q[2][1]}</button></div></div>`).join('')}<p class="quiz-out"></p></div></div>` : '';
  const adv = `<details class="pf-adv"><summary>계산 옵션</summary>
    <label class="check"><input type="checkbox" name="solar"> 서울 기준 시차 보정(약 32분 앞당김)</label>
    <label class="check"><input type="checkbox" name="zi"> 밤 11시대 출생을 다음 날 일주로 계산(야자시를 나누지 않음)</label>
    <p class="hint">기본값은 한국 표준시 그대로, 밤 11시대는 야자시(일주는 당일)로 계산해요.</p></details>`;
  const submit = `<p class="pf-err" role="alert"></p>
  <button class="btn btn-primary btn-block" type="submit">${esc(button)}</button>
  ${note ? `<p class="pf-note">${note}</p>` : ''}`;
  if (lite) return `<form class="pf pf-lite${compact ? ' pf-compact' : ''}" id="${id}" novalidate>
  ${title ? `<h3 class="pf-title">${esc(title)}</h3>` : ''}
  <p class="pf-lite-note">이름·태어난 시간·MBTI는 비워도 나와요.</p>
  <div class="pf-row"><div class="pf-lab-line"><span class="pf-lab"><b class="pf-step">1</b>생년월일</span><div class="seg" data-k="cal"><button type="button" data-v="solar" class="on">양력</button><button type="button" data-v="lunar">음력</button><button type="button" data-v="leap">윤달</button></div></div>
    <input class="pf-in pf-big" name="date" inputmode="numeric" autocomplete="off" placeholder="예: 1990.05.15" maxlength="10" aria-label="생년월일 8자리"></div>
  ${submit}
  <details class="pf-more"><summary>더 정확하게(선택)</summary><div class="pf-more-in">${nameRow}${timeRow}${genderRow}${mbtiRow}${adv}</div></details>
</form>`;
  return `<form class="pf${compact ? ' pf-compact' : ''}" id="${id}" novalidate>
  ${title ? `<h3 class="pf-title">${esc(title)}</h3>` : ''}
  ${nameRow}
  <div class="pf-row"><span class="pf-lab"><b class="pf-step">1</b>생년월일</span>
    <div class="pf-date"><div class="seg" data-k="cal"><button type="button" data-v="solar" class="on">양력</button><button type="button" data-v="lunar">음력</button><button type="button" data-v="leap">음력 윤달</button></div>
    <input class="pf-in pf-big" name="date" inputmode="numeric" autocomplete="off" placeholder="예: 1990.05.15" maxlength="10" aria-label="생년월일 8자리"></div></div>
  <div class="pf-row"><span class="pf-lab"><b class="pf-step">2</b>태어난 시간 <i>몰라도 볼 수 있어요</i></span>
    <div class="chips sijin" data-k="time"><button type="button" data-v="x" class="on">모름</button>${SIJIN.map(s => `<button type="button" data-v="${s.i}"><b>${s.name}</b><small>${s.range}</small></button>`).join('')}<button type="button" data-v="t">직접 입력</button></div>
    <input class="pf-in pf-time" name="clock" inputmode="numeric" placeholder="예: 14:30" maxlength="5" hidden aria-label="태어난 시각"></div>
  <div class="pf-row"><span class="pf-lab"><b class="pf-step">3</b>성별 <i>대운 계산에 써요</i></span><div class="seg" data-k="gender"><button type="button" data-v="F">여성</button><button type="button" data-v="M">남성</button></div></div>
  ${mbti ? `<div class="pf-row"><span class="pf-lab"><b class="pf-step">4</b>MBTI <i>선택</i></span>
    <div class="chips mbti" data-k="mbti">${MBTI_TYPES.map(t => `<button type="button" data-v="${t}">${t}</button>`).join('')}<button type="button" data-v="?" class="wide">모르겠어요 (4문항으로 찾기)</button></div>
    <div class="quiz" hidden>${QUIZ.map((q, i) => `<div class="quiz-q"><p>${i + 1}. ${q[0]}</p><div class="seg" data-q="${i}"><button type="button" data-v="${q[1][0]}">${q[1][1]}</button><button type="button" data-v="${q[2][0]}">${q[2][1]}</button></div></div>`).join('')}<p class="quiz-out"></p></div></div>` : ''}
  <details class="pf-adv"><summary>계산 옵션</summary>
    <label class="check"><input type="checkbox" name="solar"> 서울 기준 시차 보정(약 32분 앞당김)</label>
    <label class="check"><input type="checkbox" name="zi"> 밤 11시대 출생을 다음 날 일주로 계산(야자시를 나누지 않음)</label>
    <p class="hint">기본값은 한국 표준시 그대로, 밤 11시대는 야자시(일주는 당일)로 계산해요.</p></details>
  <p class="pf-err" role="alert"></p>
  <button class="btn btn-primary btn-block" type="submit">${esc(button)}</button>
  ${note ? `<p class="pf-note">${note}</p>` : ''}
</form>`;
}
export function bindForm(form, init, onSubmit) {
  const p = { ...emptyPerson(), ...(init || {}) };
  const err = $('.pf-err', form), date = form.elements.date, clock = form.elements.clock;
  const pick = (k, v) => { const box = $(`[data-k="${k}"]`, form); if (box) $$('button', box).forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); };
  const fmt = v => { const d = v.replace(/\D/g, '').slice(0, 8); return d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d; };
  date.value = p.date || ''; date.addEventListener('input', () => { date.value = fmt(date.value); p.date = date.value; err.textContent = ''; });
  if (form.elements.name) { form.elements.name.value = p.name || ''; form.elements.name.addEventListener('input', e => { p.name = e.target.value.trim(); }); }
  pick('cal', p.cal); pick('gender', p.gender); pick('mbti', p.mbti);
  if (p.time === 'x') pick('time', 'x'); else { const s = SIJIN.find(x => x.h === p.h && p.mi === 0 && p.sj); if (s) pick('time', s.i); else { pick('time', 't'); clock.hidden = false; clock.value = `${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}`; } }
  form.elements.solar.checked = !!p.solar; form.elements.zi.checked = p.zi === 'unified';
  form.elements.solar.addEventListener('change', e => { p.solar = e.target.checked; }); form.elements.zi.addEventListener('change', e => { p.zi = e.target.checked ? 'unified' : 'yaja'; });
  clock.addEventListener('input', () => { const d = clock.value.replace(/\D/g, '').slice(0, 4); clock.value = d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d; if (d.length === 4) { p.h = +d.slice(0, 2); p.mi = +d.slice(2); } });
  form.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    const box = b.parentElement, k = box.dataset.k, v = b.dataset.v;
    if (box.dataset.q != null) {   // MBTI 간이 문항
      $$('button', box).forEach(x => x.classList.toggle('on', x === b));
      const picks = $$('.quiz [data-q]', form).map(s => $('button.on', s)?.dataset.v || '');
      if (picks.every(Boolean)) { p.mbti = picks.join(''); pick('mbti', p.mbti); $('.quiz-out', form).textContent = `간이 추정: ${p.mbti}. 정식 검사 결과와 다를 수 있어요.`; }
      return;
    }
    if (!k) return;
    if (k === 'time') { pick('time', v); clock.hidden = v !== 't'; if (v === 'x') p.time = 'x'; else if (v === 't') { p.time = 't'; p.sj = false; clock.focus(); } else { const s = SIJIN[+v]; p.time = 't'; p.h = s.h; p.mi = s.mi; p.sj = true; } }
    else if (k === 'mbti') { if (v === '?') { $('.quiz', form).hidden = !$('.quiz', form).hidden; return; } p.mbti = p.mbti === v ? '' : v; pick('mbti', p.mbti); }
    else { p[k] = k === 'gender' && p[k] === v ? '' : v; pick(k, p[k]); }
    err.textContent = '';
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const digits = String(p.date).replace(/\D/g, '');
    if (digits.length !== 8) { err.textContent = '생년월일 8자리를 입력해 주세요. 예: 1990.05.15'; date.focus(); return; }
    if (p.time === 't' && !p.sj) { const d = clock.value.replace(/\D/g, ''); if (d.length !== 4 || +d.slice(0, 2) > 23 || +d.slice(2) > 59) { err.textContent = '태어난 시각을 네 자리로 입력해 주세요. 예: 14:30'; clock.focus(); return; } p.h = +d.slice(0, 2); p.mi = +d.slice(2); }
    const out = onSubmit({ ...p });
    if (out && out.error) err.textContent = out.error;
  });
  return p;
}

/* ---------- 결과 조각 ---------- */
export const manseTable = c => `<div class="manse"><div class="manse-grid cols${c.pillars.length}">
${[...c.pillars].reverse().map(p => `<div class="mp${p.label === '일주' ? ' me' : ''}"><span class="mp-lab">${p.label}</span><span class="mp-sip">${p.stemSip}</span>
<b class="mp-ch" style="--c:${elc(p.stemEl)}">${p.hanja[0]}<small>${p.ko[0]} · ${EL[p.stemEl]}</small></b>
<b class="mp-ch" style="--c:${elc(p.brEl)}">${p.hanja[1]}<small>${p.ko[1]} · ${EL[p.brEl]}</small></b>
<span class="mp-sip">${p.brSip}</span><span class="mp-sub">지장간 ${p.hidden.map(h => h.ko).join('')}</span><span class="mp-sub">${p.unseong} · ${p.animal}</span></div>`).join('')}
${c.hasTime ? '' : '<div class="mp none"><span class="mp-lab">시주</span><p>태어난 시간을 넣으면 시주까지 볼 수 있어요</p></div>'}</div></div>`;

export const elementBars = c => `<div class="elbars">${c.elements.map((e, i) => `<div class="elbar"><span class="el-name" style="--c:${elc(i)}">${e.hanja}<small>${e.el}</small></span><div class="el-track"><i style="width:${Math.max(3, e.pct)}%;--c:${elc(i)}"></i></div><b>${e.pct}%</b><em>${e.n}자</em></div>`).join('')}</div>`;

export const strengthGauge = c => `<div class="gauge"><div class="gauge-track"><i style="left:${Math.min(96, Math.max(4, c.support))}%"></i></div><div class="gauge-lab"><span>신약</span><span>중화</span><span>신강</span></div>
<p>나를 돕는 기운(같은 오행과 나를 낳는 오행)이 <b>${c.support}%</b>예요. <b>${c.strength}</b> 쪽으로 봐요. ${c.strength === '신강' ? '내 힘이 넉넉해서 쓰고, 벌이고, 책임지는 일에서 살아나요.' : c.strength === '신약' ? '주변의 도움과 배움이 붙을 때 힘이 살아나요. 혼자 다 떠안지 않는 게 요령이에요.' : '어느 한쪽으로 치우치지 않아 상황에 맞춰 힘을 조절하기 좋아요.'}</p></div>`;

export const groupBars = c => `<div class="gbars">${c.groups.map(g => `<div class="gbar${g.g === c.topGroup ? ' top' : ''}"><span>${g.g}</span><div class="el-track"><i style="width:${Math.max(3, g.pct)}%"></i></div><b>${g.pct}%</b></div>`).join('')}</div>
<p class="note-line"><b>${c.topGroup}</b>이 가장 강해요. ${GROUP_WORD[c.topGroup]}이 삶의 중심 주제가 되기 쉬워요.</p>`;

export const daeunLine = c => c.daeun ? `<div class="daeun">${c.daeun.list.map(d => `<div class="dae${d.now ? ' now' : ''}"><small>만 ${d.age}세</small><b>${d.gz}</b><span>${d.ko}</span><em>${d.sip}</em><small>${d.startYear}~</small></div>`).join('')}</div>
<p class="note-line">대운은 10년마다 바뀌는 큰 흐름이에요. ${c.daeun.forward ? '순행' : '역행'}, 대운수 ${c.daeun.startAge}. ${(() => { const n = c.daeun.list.find(d => d.now); return n ? `지금은 <b>${n.ko} 대운</b>(${n.sip}의 시기)이에요.` : ''; })()}</p>` : `<p class="note-line">성별을 넣으면 10년 단위 대운 흐름을 보여 드려요.</p>`;

export const flowChart = yf => `<div class="flow"><div class="flow-bars">${yf.months.map(m => `<div class="fb ${m.mark || ''}" title="${m.ko}월 ${m.theme}"><i style="height:${m.score}%"></i><b>${m.label}</b><small>${m.mark === 'go' ? '★' : m.mark === 'rest' ? '◇' : ''}</small></div>`).join('')}</div>
<p class="flow-legend"><span>★ 밀어도 좋은 달</span><span>◇ 쉬어 가는 달</span><span>막대 높이는 내 사주와 그달 기운의 어울림 지수</span></p></div>`;

// lock.note·lock.cta: 잠금 블록 안에 보조 문구와 구매 버튼(없으면 기존 문구만)
export const flowList = (yf, lockedFrom = 99, lock = {}) => `<ol class="flow-list">${yf.months.slice(0, lockedFrom).map(m => `<li class="${m.mark || ''}"><b>${m.label} <small>${m.ko}월 · ${m.from.mo}/${m.from.d}~${m.to.mo}/${m.to.d}</small></b><span>${m.theme}: ${m.themeText}${m.marks.length ? ' (' + m.marks.join(', ') + ')' : ''}</span><em>${m.score}</em></li>`).join('')}${lockedFrom < yf.months.length ? `<li class="locked"><b>${yf.months[lockedFrom].label}부터 ${yf.months.at(-1).label}까지 <small>${yf.months.length - lockedFrom}개 달</small></b><span>${lock.note || '지수는 위 그래프에 모두 공개했어요. 달마다 한 문단씩의 풀이는 심화 리포트에 담겨요.'}</span><em></em>${lock.cta ? `<div class="lock-cta">${lock.cta}</div>` : ''}</li>` : ''}</ol>`;

export const wealthCard = w => `<div class="wealth"><p class="kicker">내 재물 체질</p><h3>${w.name}</h3><p>${w.text}</p>
<div class="gbars">${w.gauge.map(g => `<div class="gbar"><span>${g.k}</span><div class="el-track"><i style="width:${Math.max(3, Math.min(100, g.v * 2))}%"></i></div><b>${g.v}%</b></div>`).join('')}</div></div>`;

export const syncView = s => s.type ? `<div class="sync"><div class="sync-head"><div><small>사주가 가리키는 쪽</small><b>${s.sajuType}</b></div><span>${s.match}/4 일치</span><div><small>내 MBTI</small><b>${s.type}</b></div></div>
${s.axes.map(x => `<div class="sync-row ${x.same ? 'same' : 'diff'}"><b>${x.pick}</b><div><p>${x.same ? `타고난 기운도 ${x.mine} 쪽이에요. 힘들이지 않고 쓰는 선호예요.` : `타고난 기운은 ${x.pick} 쪽인데 지금의 나는 ${x.mine}를 골랐어요. 겉과 속의 온도 차가 있는 지점이에요.`}</p><small>${x.why}</small></div><b>${x.mine}</b></div>`).join('')}
<p class="hint">사주가 가리키는 쪽은 오행과 십성 분포로 계산한 참고 지표예요. MBTI 검사를 대신하지 않아요.</p></div>`
  : `<div class="sync"><div class="sync-head"><div><small>사주가 가리키는 쪽</small><b>${s.sajuType}</b></div></div>${s.lean.map(x => `<div class="sync-row same"><b>${x.pick}</b><div><p>${x.why}</p></div><b></b></div>`).join('')}<p class="hint">MBTI를 넣으면 타고난 기운과 지금의 내가 어디서 같고 다른지 비교해 드려요.</p></div>`;

export const md = t => {   // 리포트 본문: ##, -, **굵게** 만
  const out = []; let list = [];
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const flush = () => { if (list.length) { out.push('<ul>' + list.map(x => `<li>${inl(x)}</li>`).join('') + '</ul>'); list = []; } };
  for (const raw of String(t || '').split(/\n/)) {
    const l = raw.trim(); let m;
    if (!l) { flush(); continue; }
    if ((m = l.match(/^##\s+(.*)$/))) { flush(); out.push(`<h4>${inl(m[1])}</h4>`); }
    else if ((m = l.match(/^[-•]\s+(.*)$/))) list.push(m[1]);
    else { flush(); out.push(`<p>${inl(l)}</p>`); }
  }
  flush(); return out.join('');
};
