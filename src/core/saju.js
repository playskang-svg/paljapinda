// 팔자핀다 분석 코어: 만세력 엔진(src/engine) 위에서 명식 표·오행·십성·대운·2027 월별 흐름·재물 체질·궁합을 계산한다.
// 브라우저(무료 결과)와 Worker(유료 리포트의 근거 자료)에서 같은 코드를 쓴다. 모든 값은 규칙 계산이며 AI를 쓰지 않는다.
import { fourPillars, daeun, dayPillar, yearMonthPillars } from '../engine/pillars.js';
import { lunarToSolar, solarToLunar, kasiTermsUtc, TERM_NAMES } from '../engine/kasi-lunar.js';

export const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
export const GK = '갑을병정무기경신임계', ZK = '자축인묘진사오미신유술해';
export const EL = ['목', '화', '토', '금', '수'], EL_H = ['木', '火', '土', '金', '水'];
export const EL_COLOR = ['#2E9E6B', '#E5533D', '#C99A2E', '#8A93A6', '#2F6FB5'];
export const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
export const STEM_ID = ['gap', 'eul', 'byeong', 'jeong', 'mu', 'gi', 'gyeong', 'sin', 'im', 'gye'];
const BR_ID = ['ja', 'chuk', 'in', 'myo', 'jin', 'sa', 'o', 'mi', 'sin', 'yu', 'sul', 'hae'];
export const STEM_IMG = ['큰 나무', '덩굴과 꽃', '태양', '촛불', '큰 산', '논밭', '원석과 쇠', '보석', '큰 강과 바다', '이슬과 샘물'];
const ST_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], BR_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
// 지장간(여기·중기·본기 순, 마지막이 본기)
const HIDDEN = [[8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2], [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8]];
const SIP = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];
export const GROUPS = ['비겁', '식상', '재성', '관성', '인성'];
export const GROUP_WORD = { 비겁: '나와 같은 기운(자존, 동료, 경쟁)', 식상: '내가 낳는 기운(표현, 재능, 결과물)', 재성: '내가 다스리는 기운(돈, 현실 감각)', 관성: '나를 다스리는 기운(책임, 규칙, 평가)', 인성: '나를 낳는 기운(배움, 보살핌, 생각)' };
const UNSEONG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
const UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];   // 각 천간의 장생지(갑 亥, 을 午, 병 寅, 정 酉, 무 寅, 기 酉, 경 巳, 신 子, 임 申, 계 卯)
const mod = (a, n) => ((a % n) + n) % n;

export const ko = g => GK[GAN.indexOf(g[0])] + ZK[ZHI.indexOf(g[1])];
export const iljuId = g => STEM_ID[GAN.indexOf(g[0])] + BR_ID[ZHI.indexOf(g[1])];
export const sipsin = (self, other) => { const rel = mod(ST_EL[other] - ST_EL[self], 5); return SIP[rel][self % 2 === other % 2 ? 0 : 1]; };
export const groupOf = s => GROUPS[SIP.findIndex(p => p.includes(s))];
const unseong = (stem, branch) => UNSEONG[stem % 2 === 0 ? mod(branch - UNSEONG_START[stem], 12) : mod(UNSEONG_START[stem] - branch, 12)];

// 지지 관계
const PAIR = list => list.map(s => [ZHI.indexOf(s[0]), ZHI.indexOf(s[1])]);
const has = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const HYUNG = PAIR(['子卯', '寅巳', '巳申', '寅申', '丑戌', '戌未', '丑未']), PA = PAIR(['子酉', '丑辰', '寅亥', '卯午', '巳申', '未戌']);
const WONJIN = PAIR(['子未', '丑午', '寅酉', '卯申', '辰亥', '巳戌']);
export function branchRel(a, b) {
  const r = [];
  if (a === b) r.push('같은 글자');
  if (mod(a - b, 12) === 6) r.push('충');
  if (mod(a + b, 12) === 1) r.push('육합');
  if (a !== b && mod(a - b, 4) === 0) r.push('삼합');
  if (has(HYUNG, a, b)) r.push('형');
  if (mod(a + b, 12) === 7) r.push('해');
  if (has(PA, a, b)) r.push('파');
  if (has(WONJIN, a, b)) r.push('원진');
  return r;
}
const STEM_HAP = [[0, 5, '토'], [1, 6, '금'], [2, 7, '수'], [3, 8, '목'], [4, 9, '화']];
export const stemHap = (a, b) => { const h = STEM_HAP.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); return h ? h[2] : null; };
export const stemChung = (a, b) => Math.abs(a - b) === 6 && Math.min(a, b) < 4;   // 갑경 을신 병임 정계

// 12시진(시계 시각 기준 2시간 단위. 30분 보정은 옵션 solar 로 따로 적용)
export const SIJIN = ZK.split('').map((z, i) => { const s = mod(23 + i * 2, 24), p = n => String(n).padStart(2, '0'); return { i, name: z + '시', range: p(s) + ':00~' + p(mod(s + 1, 24)) + ':59', h: mod(s + 1, 24), mi: 0 }; });

/** 입력 정리: 음력이면 양력으로 바꾼다. 실패하면 { error } */
export function normalize(input) {
  let { y, mo, d } = input;
  y = +y; mo = +mo; d = +d;
  if (!(y >= 1920 && y <= 2030) || !(mo >= 1 && mo <= 12) || !(d >= 1 && d <= 31)) return { error: '생년월일을 다시 확인해 주세요. 1920년부터 2030년까지 볼 수 있어요.' };
  let lunar = null;
  if (input.cal === 'lunar' || input.cal === 'leap') {
    const s = lunarToSolar(y, mo, d, input.cal === 'leap');
    if (!s) return { error: input.cal === 'leap' ? '그 해에는 해당 윤달이 없어요. 음력(평달)인지 확인해 주세요.' : '없는 음력 날짜예요. 날짜를 다시 확인해 주세요.' };
    lunar = { y, mo, d, leap: input.cal === 'leap' };
    ({ y, m: mo, d } = s);
  } else {
    const t = new Date(Date.UTC(y, mo - 1, d));
    if (t.getUTCMonth() !== mo - 1) return { error: '없는 날짜예요. 날짜를 다시 확인해 주세요.' };
    const l = solarToLunar(y, mo, d); if (l) lunar = { y: l.year, mo: l.month, d: l.day, leap: l.leap };
  }
  const hasTime = Number.isInteger(input.h) && input.h >= 0 && input.h <= 23;
  return { y, mo, d, h: hasTime ? input.h : null, mi: hasTime ? (+input.mi || 0) : 0, hasTime, gender: input.gender === 'M' || input.gender === 'F' ? input.gender : '', lunar, zi: input.zi === 'unified' ? 'unified' : 'yaja', solar: !!input.solar };
}

const pillarInfo = (gz, dayStem, label, isDay) => {
  const s = GAN.indexOf(gz[0]), b = ZHI.indexOf(gz[1]), main = HIDDEN[b][HIDDEN[b].length - 1];
  return { label, hanja: gz, ko: ko(gz), stem: s, branch: b, stemEl: ST_EL[s], brEl: BR_EL[b], stemSip: isDay ? '일간' : sipsin(dayStem, s), brSip: sipsin(dayStem, main),
    hidden: HIDDEN[b].map(h => ({ ko: GK[h], hanja: GAN[h], sip: sipsin(dayStem, h) })), unseong: unseong(dayStem, b), animal: ANIMALS[b] };
};

/** 명식 전체 분석. nowYear = 올해(대운 위치 표시용) */
export function chart(input, nowYear = new Date().getFullYear()) {
  const n = normalize(input);
  if (n.error) return n;
  const fp = fourPillars({ y: n.y, mo: n.mo, d: n.d, h: n.h, mi: n.mi, hasTime: n.hasTime }, { ziMode: n.zi, solarTime: n.solar ? 'mean' : 'off' });
  const ds = GAN.indexOf(fp.day[0]), db = ZHI.indexOf(fp.day[1]);
  const labels = ['연주', '월주', '일주', '시주'];
  const pillars = fp.pillars.map((p, i) => pillarInfo(p, ds, labels[i], i === 2));
  // 오행: 글자 수(천간·지지 본기)와 세력(월지 2.5배, 일지 1.5배, 지장간 반영)
  const count = [0, 0, 0, 0, 0], power = [0, 0, 0, 0, 0];
  pillars.forEach((p, i) => {
    count[p.stemEl]++; count[p.brEl]++;
    if (i !== 2) power[p.stemEl] += 1; else power[p.stemEl] += 1;
    const w = i === 1 ? 2.5 : i === 2 ? 1.5 : 1, hs = HIDDEN[p.branch];
    hs.forEach((h, k) => { power[ST_EL[h]] += w * (k === hs.length - 1 ? (hs.length === 1 ? 1 : hs.length === 2 ? 0.7 : 0.6) : (hs.length === 2 ? 0.3 : 0.2)); });
  });
  const total = power.reduce((a, b) => a + b, 0);
  const myEl = ST_EL[ds], inEl = mod(myEl - 1, 5);
  const support = (power[myEl] + power[inEl]) / total;                // 나를 돕는 기운 비율
  const strength = support >= 0.55 ? '신강' : support <= 0.42 ? '신약' : '중화';
  // 십성 분포(일간 제외 천간 + 지지 본기)
  const groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 }, sips = {};
  pillars.forEach((p, i) => {
    if (i !== 2) { groups[groupOf(p.stemSip)]++; sips[p.stemSip] = (sips[p.stemSip] || 0) + 1; }
    groups[groupOf(p.brSip)]++; sips[p.brSip] = (sips[p.brSip] || 0) + 1;
  });
  const groupPower = GROUPS.map((g, k) => ({ g, n: groups[g], pct: Math.round(power[mod(myEl + k, 5)] / total * 100) }));
  const topGroup = [...groupPower].sort((a, b) => b.pct - a.pct)[0].g;
  const lacks = EL.filter((_, i) => count[i] === 0), most = EL[power.indexOf(Math.max(...power))];
  // 대운
  let dae = null;
  if (n.gender) {
    try {
      const x = daeun(fp.time.utcMs, n.gender, { count: 9 });
      if (x) dae = { forward: x.forward, startAge: x.daeunsu, list: x.list.map(e => ({ gz: e.ganzhi, ko: ko(e.ganzhi), startYear: e.startYear, age: e.fullAge, sip: sipsin(ds, GAN.indexOf(e.ganzhi[0])), brSip: sipsin(ds, HIDDEN[ZHI.indexOf(e.ganzhi[1])].at(-1)), now: nowYear >= e.startYear && nowYear < e.startYear + 10 })) };
    } catch { /* 절기 정보 없음 */ }
  }
  const yb = ZHI.indexOf(fp.year[1]);
  return {
    input: n, pillars, hasTime: fp.hasTime, day: { gz: fp.day, ko: ko(fp.day), id: iljuId(fp.day), stem: ds, branch: db, stemId: STEM_ID[ds], el: myEl, yin: ds % 2 === 1, image: STEM_IMG[ds] },
    tti: { animal: ANIMALS[yb], branch: yb, year: ko(fp.year) },
    elements: EL.map((e, i) => ({ el: e, hanja: EL_H[i], n: count[i], pct: Math.round(power[i] / total * 100), color: EL_COLOR[i] })),
    strength, support: Math.round(support * 100), groups: groupPower, topGroup, sips, lacks, most,
    daeun: dae, notes: fp.notes || [], boundary: fp.boundary?.uncertain ? fp.boundary.alternatives.map(a => ({ when: a.when, year: ko(a.year), month: ko(a.month) })) : null,
    lateZi: !!fp.time?.lateZi,
  };
}

const THEME = { 비겁: ['내 힘 쓰기', '주도권, 독립, 경쟁이 화두가 돼요'], 식상: ['표현과 결과물', '말하고 만들고 내놓는 일이 늘어요'], 재성: ['돈과 기회', '거래, 수입, 현실적인 선택이 많아져요'], 관성: ['책임과 평가', '맡는 일과 지켜야 할 약속이 늘어요'], 인성: ['배움과 재정비', '공부, 문서, 쉬어 가며 채우는 흐름이에요'] };
const helps = (c, g) => c.strength === '신약' ? (g === '인성' || g === '비겁') : c.strength === '신강' ? (g === '식상' || g === '재성' || g === '관성') : null;

/** 한 간지(세운·월운)가 내 명식과 맺는 관계와 점수 */
export function flowOf(c, gz) {
  const s = GAN.indexOf(gz[0]), b = ZHI.indexOf(gz[1]);
  const sSip = sipsin(c.day.stem, s), bSip = sipsin(c.day.stem, HIDDEN[b].at(-1));
  const g1 = groupOf(sSip), g2 = groupOf(bSip);
  let score = 58; const marks = [];
  const h1 = helps(c, g1), h2 = helps(c, g2);
  score += h1 === null ? 2 : h1 ? 9 : -7; score += h2 === null ? 3 : h2 ? 13 : -10;
  const dayRel = branchRel(c.day.branch, b);
  if (dayRel.includes('육합')) { score += 9; marks.push(`일지와 ${ZK[c.day.branch]}${ZK[b]} 육합`); }
  if (dayRel.includes('삼합')) { score += 7; marks.push(`일지와 삼합`); }
  if (dayRel.includes('충')) { score -= 13; marks.push(`일지와 ${ZK[c.day.branch]}${ZK[b]} 충`); }
  if (dayRel.includes('형')) { score -= 5; marks.push('일지와 형'); }
  if (dayRel.includes('원진') || dayRel.includes('해')) { score -= 4; marks.push('일지와 원진·해'); }
  if (dayRel.includes('같은 글자')) marks.push('일지와 같은 글자');
  const hap = stemHap(c.day.stem, s); if (hap) { score += 5; marks.push(`일간과 ${GK[c.day.stem]}${GK[s]} 합`); }
  if (stemChung(c.day.stem, s)) { score -= 5; marks.push(`일간과 ${GK[c.day.stem]}${GK[s]} 충`); }
  const mb = c.pillars[1].branch; if (mod(mb - b, 12) === 6) { score -= 4; marks.push('월지와 충'); }
  return { gz, ko: ko(gz), stemSip: sSip, brSip: bSip, group: g2, theme: THEME[g2][0], themeText: THEME[g2][1], score: Math.max(22, Math.min(96, Math.round(score))), marks };
}

/** 그해의 월별 흐름(입춘~다음 해 소한 달까지 12개) */
export function yearFlow(c, year = 2027) {
  const t = kasiTermsUtc(year), t2 = kasiTermsUtc(year + 1);
  if (!t || !t2) return null;
  const kst = ms => { const x = new Date(ms + 9 * 3600e3); return { y: x.getUTCFullYear(), mo: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
  const starts = []; for (let i = 2; i < 24; i += 2) starts.push({ term: TERM_NAMES[i], ms: t[i] }); starts.push({ term: '소한', ms: t2[0] }, { term: '입춘', ms: t2[2] });
  const yp = yearMonthPillars(t[2] + 3600e3);
  const months = starts.slice(0, 12).map((s, k) => { const p = yearMonthPillars(s.ms + 3600e3), a = kst(s.ms), e = kst(starts[k + 1].ms - 86400e3); return { ...flowOf(c, p.month), term: s.term, from: a, to: e, label: `${a.mo}월` }; });
  const sorted = [...months].sort((a, b) => b.score - a.score);
  sorted.slice(0, 3).forEach(m => { m.mark = 'go'; }); sorted.slice(-2).forEach(m => { m.mark = 'rest'; });
  return { year, gz: yp.year, ko: ko(yp.year), flow: flowOf(c, yp.year), months };
}

const WEALTH = {
  system: ['차곡차곡 적립형', '정해진 수입을 규칙대로 쌓을 때 가장 안정돼요. 자동이체와 고정 비율이 잘 맞아요.'],
  chance: ['기회 포착 유통형', '사람과 정보가 오가는 곳에서 돈의 길을 잘 봐요. 한 번에 크게보다 회전을 관리하는 쪽이 맞아요.'],
  maker: ['재능으로 버는 생산형', '내가 만든 결과물이 돈이 되는 구조예요. 실력을 상품으로 바꾸는 통로를 하나 정해 두면 좋아요.'],
  org: ['조직과 직함으로 버는 안정형', '역할과 책임이 커질수록 수입이 따라오는 구조예요. 평가 기준이 분명한 곳에서 힘을 써요.'],
  expert: ['자격과 지식으로 버는 전문가형', '배운 것, 문서, 자격이 수입의 뿌리가 돼요. 깊이를 쌓는 시간이 곧 자산이에요.'],
  people: ['사람에게 쓰는 의리형', '버는 힘보다 나가는 길을 먼저 봐야 해요. 같이 쓰는 돈과 내 돈의 선을 정해 두면 달라져요.'],
  flow: ['일과 명분이 먼저인 몰입형', '돈 자체보다 하는 일의 의미를 따라가요. 신경 쓰지 않아도 모이는 장치를 만들어 두는 게 핵심이에요.'],
};
/** 재물 체질 */
export function wealth(c) {
  const p = Object.fromEntries(c.groups.map(g => [g.g, g.pct])), n = Object.fromEntries(c.groups.map(g => [g.g, g.n]));
  const jeong = c.sips['정재'] || 0, pyeon = c.sips['편재'] || 0;
  let key;
  if (n.재성 === 0) key = p.식상 >= 22 ? 'maker' : p.비겁 >= 30 ? 'people' : 'flow';
  else if (p.비겁 >= 34 && p.재성 < 18) key = 'people';
  else if (p.식상 >= 24 && p.재성 >= 12) key = 'maker';
  else if (p.재성 >= 20) key = pyeon > jeong ? 'chance' : 'system';
  else if (p.관성 >= 24) key = 'org';
  else if (p.인성 >= 26) key = 'expert';
  else key = pyeon > jeong ? 'chance' : jeong > 0 ? 'system' : 'flow';
  return { key, name: WEALTH[key][0], text: WEALTH[key][1], gauge: [{ k: '버는 힘(재성)', v: p.재성 }, { k: '만드는 힘(식상)', v: p.식상 }, { k: '지키는 힘(관성·인성)', v: Math.round((p.관성 + p.인성) / 2) }, { k: '나가는 힘(비겁)', v: p.비겁 }], jeong, pyeon };
}

// MBTI: 사주가 가리키는 쪽(재미로 보는 참고 지표)
export const MBTI_TYPES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
const LEAN_MID = [-3.85,-4.9,4.65,-0.4], LEAN_SPREAD = [10.68,9.8,9.73,10.85];   // tools/calibrate.mjs 로 구한 중앙값·사분위 폭
export function lean(c) {
  const e = Object.fromEntries(c.elements.map(x => [x.el, x.pct])), g = Object.fromEntries(c.groups.map(x => [x.g, x.pct])), yang = !c.day.yin;
  const s = c.sips, v = k => s[k] || 0;
  const ax = [
    { a: 'E', b: 'I', v: (yang ? 8 : -8) + (e.화 - e.수) * 0.5 + (e.목 - e.금) * 0.25 + (g.식상 - g.인성) * 0.45 + (g.비겁 - 20) * 0.15, why: ['밖으로 뻗는 기운(양간, 불, 식상)', '안으로 모으는 기운(음간, 물, 인성)'] },
    { a: 'N', b: 'S', v: (e.수 + e.목 - e.토 - e.금) * 0.35 + (v('편인') + v('상관') - v('정재') - v('정관')) * 7, why: ['가능성을 보는 기운(물, 나무, 편인, 상관)', '현실을 다지는 기운(흙, 쇠, 정재, 정관)'] },
    { a: 'T', b: 'F', v: (e.금 - e.화) * 0.4 + (e.수 - e.목) * 0.15 + (g.관성 - 20) * 0.3 + (v('편재') + v('편관') - v('식신') - v('정인')) * 6, why: ['기준으로 가르는 기운(쇠, 관성, 편재)', '마음을 살피는 기운(불, 나무, 식신, 정인)'] },
    { a: 'J', b: 'P', v: (e.토 - e.수) * 0.3 + (v('정관') + v('정재') + v('정인') - v('상관') - v('편재') - v('편인')) * 7 + (g.관성 - 20) * 0.2, why: ['틀을 세우는 기운(정관, 정재, 정인, 흙)', '흐름을 타는 기운(상관, 편재, 편인, 물)'] },
  ];
  return ax.map((x, i) => { const v = (x.v - LEAN_MID[i]) / LEAN_SPREAD[i]; return { a: x.a, b: x.b, raw: x.v, pick: v >= 0 ? x.a : x.b, gap: Math.min(95, 50 + Math.round(Math.abs(v) * 30)), why: v >= 0 ? x.why[0] : x.why[1] }; });
}
export function mbtiSync(c, type) {
  const L = lean(c), t = String(type || '').toUpperCase();
  if (!MBTI_TYPES.includes(t)) return { type: null, lean: L, sajuType: L.map(x => x.pick).join('') };
  const axes = L.map((x, i) => ({ ...x, mine: t[i], same: t[i] === x.pick }));
  return { type: t, lean: L, axes, match: axes.filter(x => x.same).length, sajuType: L.map(x => x.pick).join('') };
}

/** 궁합: 두 명식 + MBTI */
export function match(a, b, ma, mb) {
  const parts = [];
  // 1) 일간
  const hap = stemHap(a.day.stem, b.day.stem), dd = mod(b.day.el - a.day.el, 5);
  let s1, t1;
  if (hap) [s1, t1] = [95, `${GK[a.day.stem]}과 ${GK[b.day.stem]}은 천간합이에요. 서로에게 자연스럽게 끌리고 호흡을 맞추기 쉬워요.`];
  else if (stemChung(a.day.stem, b.day.stem)) [s1, t1] = [48, '일간끼리 정면으로 마주 보는 관계예요. 자극이 큰 만큼 기준이 다를 때 부딪혀요.'];
  else if (dd === 0) [s1, t1] = [72, '일간 오행이 같아요. 말이 잘 통하지만 같은 지점에서 함께 막힐 수 있어요.'];
  else if (dd === 1) [s1, t1] = [84, `${a.name}의 기운이 ${b.name}을 살려 주는 상생이에요. 주는 쪽이 지치지 않게 살피면 좋아요.`];
  else if (dd === 4) [s1, t1] = [84, `${b.name}의 기운이 ${a.name}을 살려 주는 상생이에요. 받는 쪽이 고마움을 표현하면 오래가요.`];
  else if (dd === 2) [s1, t1] = [62, `${a.name}이 ${b.name}을 다듬는 관계예요. 조언이 간섭으로 들리지 않게 부탁하는 말투가 필요해요.`];
  else [s1, t1] = [62, `${b.name}이 ${a.name}을 다듬는 관계예요. 조언이 간섭으로 들리지 않게 부탁하는 말투가 필요해요.`];
  parts.push({ k: '타고난 기질(일간)', score: s1, text: t1 });
  // 2) 일지
  const r = branchRel(a.day.branch, b.day.branch); let s2 = 70, t2 = '일지끼리 큰 합이나 충이 없어요. 생활 리듬은 서로 맞춰 가기 나름이에요.';
  if (r.includes('육합')) [s2, t2] = [94, '일지끼리 육합이에요. 함께 있을 때 편안하고 생활 호흡이 잘 맞아요.'];
  else if (r.includes('삼합')) [s2, t2] = [88, '일지끼리 삼합이에요. 같은 방향을 볼 때 힘이 커지는 팀 같은 사이예요.'];
  else if (r.includes('충')) [s2, t2] = [46, '일지끼리 충이에요. 생활 방식과 속도가 달라 조율할 일이 많지만 서로를 움직이게 하는 힘도 커요.'];
  else if (r.includes('원진')) [s2, t2] = [54, '일지끼리 원진이에요. 사소한 말에 서운함이 쌓이기 쉬워 그때그때 푸는 습관이 필요해요.'];
  else if (r.includes('형') || r.includes('해') || r.includes('파')) [s2, t2] = [58, '일지끼리 형·해·파가 있어요. 가까울수록 예의를 지키면 문제없이 지낼 수 있어요.'];
  else if (r.includes('같은 글자')) [s2, t2] = [76, '일지가 같아요. 생활 감각이 닮아 편하지만 단점도 닮아 있어요.'];
  parts.push({ k: '생활 호흡(일지)', score: s2, text: t2 });
  // 3) 띠
  const ry = branchRel(a.tti.branch, b.tti.branch); let s3 = 70, t3 = `${a.tti.animal}띠와 ${b.tti.animal}띠는 무난한 사이예요.`;
  if (ry.includes('육합') || ry.includes('삼합')) [s3, t3] = [90, `${a.tti.animal}띠와 ${b.tti.animal}띠는 ${ry.includes('육합') ? '육합' : '삼합'}으로 잘 맞는 띠예요.`];
  else if (ry.includes('충')) [s3, t3] = [50, `${a.tti.animal}띠와 ${b.tti.animal}띠는 충이 있는 띠예요. 띠는 큰 흐름일 뿐이라 일주 궁합을 더 크게 봐요.`];
  else if (ry.includes('원진')) [s3, t3] = [56, `${a.tti.animal}띠와 ${b.tti.animal}띠는 원진이에요. 띠는 큰 흐름일 뿐이라 일주 궁합을 더 크게 봐요.`];
  parts.push({ k: '띠 궁합(연지)', score: s3, text: t3 });
  // 4) 오행 보완
  const fill = a.lacks.filter(e => b.elements.find(x => x.el === e).n > 0).concat(b.lacks.filter(e => a.elements.find(x => x.el === e).n > 0));
  const s4 = Math.min(95, 66 + fill.length * 12);
  parts.push({ k: '오행 보완', score: s4, text: fill.length ? `한 사람에게 없는 ${[...new Set(fill)].join('·')} 기운을 상대가 가지고 있어요. 서로의 빈 곳을 채워 주는 조합이에요.` : '오행 구성이 비슷해요. 닮은 만큼 편하고, 부족한 면도 함께 살펴야 해요.' });
  // 5) MBTI
  let mbti = null;
  if (MBTI_TYPES.includes(ma) && MBTI_TYPES.includes(mb)) {
    const same = [0, 1, 2, 3].filter(i => ma[i] === mb[i]);
    const notes = [
      ma[0] === mb[0] ? '에너지를 쓰는 방향이 같아 쉬는 방식이 맞아요.' : '한 사람은 밖에서, 한 사람은 혼자서 충전해요. 주말 계획을 미리 나누면 좋아요.',
      ma[1] === mb[1] ? '세상을 보는 눈높이가 같아 대화가 술술 이어져요.' : '한 사람은 사실을, 한 사람은 가능성을 먼저 봐요. 같은 일을 다르게 기억할 수 있어요.',
      ma[2] === mb[2] ? '결정하는 기준이 비슷해 다툼이 길어지지 않아요.' : '한 사람은 해결책을, 한 사람은 공감을 먼저 찾아요. 무엇이 필요한지 먼저 물어보세요.',
      ma[3] === mb[3] ? '생활 리듬과 계획 방식이 닮았어요.' : '한 사람은 정해 두고, 한 사람은 열어 둬요. 큰 일정만 정하고 나머지는 비워 두세요.',
    ];
    const s5 = 58 + same.length * 8 + (ma[1] === mb[1] ? 6 : 0);
    mbti = { same: same.length, notes };
    parts.push({ k: 'MBTI 소통 방식', score: Math.min(95, s5), text: `네 가지 선호 중 ${same.length}개가 같아요. ${notes[1]}` });
  }
  const w = mbti ? [0.3, 0.27, 0.1, 0.13, 0.2] : [0.36, 0.34, 0.13, 0.17];
  const total = Math.round(parts.reduce((s, p, i) => s + p.score * w[i], 0));
  const grade = total >= 85 ? '찰떡 케미' : total >= 75 ? '든든한 케미' : total >= 65 ? '맞춰 가는 케미' : '불꽃 케미';
  return { total, grade, parts, mbti };
}

export const todayGz = (y, mo, d) => dayPillar(y, mo, d);
export { solarToLunar, lunarToSolar };
