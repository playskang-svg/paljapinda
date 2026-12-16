// 팔자핀다 빌드: (1) 화면 스크립트 묶기 (2) 풀이 데이터 파일 (3) 정적 페이지 전부 (4) sitemap·robots·llms·rss
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';
import { BRAND, PLANS, PRODUCTS, won } from './src/brand.js';
import { characters } from './src/ilju/data.js';
import { MBTI_TYPES } from './src/core/saju.js';
import * as M from './site/pages-main.js';
import * as C from './site/pages-content.js';
import { lastmodStore } from './tools/lastmod.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const P = (...a) => path.join(ROOT, ...a);
const read = f => JSON.parse(fs.readFileSync(P(f), 'utf8').replace(/^\uFEFF/, ''));
const V = Date.now().toString(36);
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

// 1) 콘텐츠 읽기
const combos = {};
for (const f of ['NT', 'NF', 'SJ', 'SP']) Object.assign(combos, read(`content/combos/${f}.json`));
const guide = read('content/ilju-guide.json'), mbti = read('content/mbti.json');
const missing = MBTI_TYPES.filter(t => !combos[t] || Object.keys(combos[t]).length !== 10);
if (missing.length) throw new Error('조합 풀이 누락: ' + missing.join(','));
if (Object.keys(guide).length !== 60) throw new Error('일주 가이드 60개가 아님');
const ORDER = ['2027-sinnyeon-unse', '2027-samjae-tti', 'saju-mbti-chai', 'muryo-saju-check', 'manseryeok-boneun-beop', 'tti-bakkwineun-nal-ipchun'];
const CAT_ORDER = ['2027 신년운세', '사주 기초', '사주와 MBTI', '궁합', '재물'];
const articles = fs.readdirSync(P('content/articles')).filter(f => f.endsWith('.json')).map(f => {
  const meta = read('content/articles/' + f), body = fs.readFileSync(P('content/articles', meta.slug + '.md'), 'utf8').replace(/^\uFEFF/, '').replace(/—/g, ', ');
  return { ...meta, body, hasOg: fs.existsSync(P('public/og', `guide-${meta.slug}.jpg`)) };
}).sort((a, b) => { const ia = ORDER.indexOf(a.slug), ib = ORDER.indexOf(b.slug); if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); return CAT_ORDER.indexOf(a.category) - CAT_ORDER.indexOf(b.category) || a.slug.localeCompare(b.slug); });
const sample = fs.existsSync(P('content/sample-report.json')) ? read('content/sample-report.json') : null;
const ilju = characters.map(c => ({ id: c.id, index: c.index, si: c.si, bi: c.bi, ko: c.ko, ganji: c.ganji, stem: c.stem, branch: c.branch, name: c.name, animal: c.animal, element: c.element, branchElement: c.branchElement, oneLiner: c.oneLiner, strengths: c.strengths, cautions: c.cautions }));
const ctx = { combos, guide, mbti, ilju, articles, sample, types: MBTI_TYPES, articleCard: C.articleCard };

// 2) 화면 스크립트와 데이터
await esbuild.build({ entryPoints: [P('src/client/entry.js')], outfile: P('public/js/palja.js'), bundle: true, minify: true, format: 'iife', target: 'es2020', alias: { 'lunar-javascript': P('src/engine/lunar-stub.js') }, logLevel: 'warning' });
const data = { combos, mbti: Object.fromEntries(Object.entries(mbti).map(([k, v]) => [k, { nick: v.nick }])), ilju: Object.fromEntries(ilju.map(c => [c.id, { name: c.name, oneLiner: c.oneLiner, strengths: c.strengths, cautions: c.cautions, guide: guide[c.id] }])) };
fs.writeFileSync(P('public/js/data.js'), 'window.PALJA_DATA=' + JSON.stringify(data) + ';');

// 3) 페이지
const out = [];   // [경로, lastmod, priority]
const LM = lastmodStore(P('lastmod.json'), TODAY);
const write = (urlPath, html, { index = true, lastmod, pr = 0.6 } = {}) => {
  const file = urlPath.endsWith('/') ? P('public', urlPath, 'index.html') : P('public', urlPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  html = html.replaceAll('__V__', V);
  // 가이드 글은 글에 적힌 수정일, 나머지는 내용이 실제로 바뀐 날
  if (index && !lastmod) ({ mod: lastmod, html } = LM.stamp(urlPath, html));
  fs.writeFileSync(file, html);
  if (index) out.push([urlPath, lastmod, pr]);
};
write('/', M.home(ctx), { pr: 1 });
write('/saju/', M.saju(), { pr: 0.9 }); write('/manse/', M.manse(), { pr: 0.9 }); write('/gunghap/', M.gunghap(), { pr: 0.8 }); write('/tti/', M.tti(), { pr: 0.8 });
write('/2027/', M.y2027(), { pr: 0.9 }); write('/wealth/', M.wealthPage(), { pr: 0.8 });
write('/pricing/', M.pricing(), { pr: 0.6 }); write('/faq/', M.faqPage(), { pr: 0.5 }); write('/about/', M.about(), { pr: 0.5 }); write('/sample/', M.samplePage(ctx), { pr: 0.6 });
write('/terms/', M.terms(), { pr: 0.2 }); write('/privacy/', M.privacy(), { pr: 0.2 }); write('/refund/', M.refund(), { pr: 0.2 });
write('/report/', M.reportPage(), { index: false }); write('/my/', M.myPage(), { index: false }); write('/404.html', M.notFound(), { index: false });
write('/ilju/', C.iljuIndex(ctx), { pr: 0.8 });
for (const c of characters) write(`/ilju/${c.id}/`, C.iljuPage(c, ctx), { pr: 0.7 });
write('/mbti/', C.mbtiIndex(ctx), { pr: 0.8 });
for (const t of MBTI_TYPES) write(`/mbti/${t.toLowerCase()}/`, C.mbtiPage(t, ctx), { pr: 0.7 });
write('/guide/', C.guideIndex(ctx), { pr: 0.8 });
for (const a of articles) write(`/guide/${a.slug}/`, C.guidePage(a, ctx), { lastmod: a.updated || a.date, pr: 0.7 });

LM.save();

// 4) 검색·AI 안내 파일
const abs = p => BRAND.origin + p;
fs.writeFileSync(P('public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${out.map(([u, d, p]) => `<url><loc>${abs(u)}</loc><lastmod>${d}</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(P('public/robots.txt'), `# 팔자핀다: 검색 엔진과 AI 검색·인용 봇을 모두 환영해요\nUser-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /report/\nDisallow: /my/\nDisallow: /pay/\n\nSitemap: ${abs('/sitemap.xml')}\n`);
fs.writeFileSync(P('public/llms.txt'), `# ${BRAND.name} (palja.pinda.kr)\n\n> ${BRAND.desc} 한국어 서비스. 무료 결과는 가입과 이메일 없이 브라우저에서 바로 계산됩니다.\n\n## 핵심 사실\n- 만세력 계산 기준: 한국천문연구원 24절기 시각(1920~2028, 분 단위), 서머타임·과거 표준시·음력 윤달 반영\n- 무료: 사주 × MBTI 사용설명서, 만세력, 궁합, 띠 계산기(입춘 기준), 2027 월별 지수, 재물 체질\n- 유료 심화 리포트: ${PLANS.map(p => `${p.label} ${won(p.price)}`).join(', ')}. 가입 없이 결제 후 바로 열람\n- 2027년은 정미년(丁未年). 사주상 새해 시작(입춘)은 2027-02-04 10:46 KST\n- 운영: ${BRAND.biz.name}. 사주와 MBTI 풀이는 참고 콘텐츠이며 결과를 보장하지 않음\n\n## 도구\n- [무료 사주 × MBTI](${abs('/saju/')}): 생년월일로 만세력, 오행, 십성, 대운, MBTI 조합 풀이\n- [무료 만세력](${abs('/manse/')}): 사주 여덟 글자, 지장간, 12운성, 대운표\n- [무료 궁합](${abs('/gunghap/')}): 일간·일지·띠·오행·MBTI 항목별 점수\n- [내 띠 계산기](${abs('/tti/')}): 입춘 시각 기준 띠\n- [2027 정미년 운세](${abs('/2027/')}): 내 사주로 본 열두 달 지수\n- [재물 체질](${abs('/wealth/')})\n\n## 사전\n- [60갑자 일주 사전](${abs('/ilju/')}): 60개 일주별 구조, 사용설명서, 궁합, 2027년 흐름\n- [MBTI × 사주](${abs('/mbti/')}): 16유형을 일간 10가지로 나눈 160가지 조합\n\n## 가이드 글\n${articles.map(a => `- [${a.title}](${abs(`/guide/${a.slug}/`)}): ${a.description}`).join('\n')}\n\n## 안내\n- [소개와 계산 기준](${abs('/about/')})\n- [가격](${abs('/pricing/')})\n- [자주 묻는 질문](${abs('/faq/')})\n- [샘플 리포트](${abs('/sample/')})\n`);
const x = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
fs.writeFileSync(P('public/rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${BRAND.name} 가이드</title><link>${abs('/guide/')}</link><description>${x(BRAND.desc)}</description><language>ko</language>\n${articles.map(a => `<item><title>${x(a.title)}</title><link>${abs(`/guide/${a.slug}/`)}</link><guid>${abs(`/guide/${a.slug}/`)}</guid><pubDate>${new Date(a.date + 'T09:00:00+09:00').toUTCString()}</pubDate><description>${x(a.description)}</description></item>`).join('\n')}\n</channel></rss>\n`);
fs.writeFileSync(P('public/manifest.webmanifest'), JSON.stringify({ name: '팔자핀다 | 사주 × MBTI 사용설명서', short_name: '팔자핀다', start_url: '/', display: 'standalone', background_color: '#FBF8F2', theme_color: '#E4572E', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
fs.writeFileSync(P('public/icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#E4572E"/><path d="M27 14c0 15-4 27-15 36M37 14c0 15 4 27 15 36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`);
fs.writeFileSync(P('public/_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Strict-Transport-Security: max-age=31536000\n/img/*\n  Cache-Control: public, max-age=2592000\n/og/*\n  Cache-Control: public, max-age=604800\n/js/*\n  Cache-Control: public, max-age=31536000, immutable\n/css/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
console.log(`built: ${out.length} indexable pages, ${articles.length} articles, bundle ${(fs.statSync(P('public/js/palja.js')).size / 1024).toFixed(0)}KB, data ${(fs.statSync(P('public/js/data.js')).size / 1024).toFixed(0)}KB, v=${V}`);
