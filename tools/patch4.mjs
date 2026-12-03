import fs from 'node:fs';
const rep = (f, pairs) => { let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!t.includes(a)) throw new Error('not found in ' + f + ': ' + a.slice(0, 60)); t = t.replace(a, b); } fs.writeFileSync(f, t); };
rep('site/layout.js', [
  ["scripts = true, extraHead = '' })", "scripts = true, data = false, extraHead = '' })"],
  ["${scripts ? '<script src=\"/js/data.js?v=__V__\" defer></script>\\n<script src=\"/js/palja.js?v=__V__\" defer></script>' : ''}", "${scripts ? (data ? '<script src=\"/js/data.js?v=__V__\" defer></script>\\n' : '') + '<script src=\"/js/palja.js?v=__V__\" defer></script>' : ''}"],
  ['<meta name="theme-color" content="#FBF8F2">', '<meta name="theme-color" content="#FBF8F2">\n<meta name="msvalidate.01" content="86415BFFA0E8468FBD1D2BF2EEAB94C2">'],
]);
rep('site/pages-main.js', [
  ["const toolPage = ({ path, title, desc, h1, lead, appName, name, sections, faqs, extraLd = [], kicker = '무료 도구' }) => {", "const toolPage = ({ path, title, desc, h1, lead, appName, name, sections, faqs, extraLd = [], kicker = '무료 도구', data = false }) => {"],
  ["return page({ path, title, desc, body: `${cr.html}\n<section class=\"page-head\"><div class=\"narrow\"><p class=\"kicker\">${kicker}</p>", "return page({ path, title, desc, data, body: `${cr.html}\n<section class=\"page-head\"><div class=\"narrow\"><p class=\"kicker\">${kicker}</p>"],
  ["export const saju = () => toolPage({ path: '/saju/', name: '무료 사주 × MBTI', appName: 'saju',", "export const saju = () => toolPage({ path: '/saju/', name: '무료 사주 × MBTI', appName: 'saju', data: true,"],
]);
fs.writeFileSync('README.md', `# 팔자핀다 (palja.pinda.kr)

사주 × MBTI 사용설명서. 60saju.com 벤치마크 대응 사이트(분석: docs/benchmark-60saju.md).

- 배포: \`npm run deploy\` (= node build.mjs && wrangler deploy). Cloudflare Workers + 정적 자산, D1 \`paljapinda\`.
- 구조: \`src/core/saju.js\`(계산, 화면·서버 공용) / \`src/client\`(화면) / \`src/worker.js, pay.js, report.js\`(결제·유료 리포트) / \`site/\`(정적 페이지 틀) / \`content/\`(조합 160, 일주 60, MBTI 16, 글 30, 샘플 리포트) / \`build.mjs\`.
- 가격·목차·사업자 정보: \`src/brand.js\` 한 곳.
- 비밀값(wrangler secret): ANTHROPIC_API_KEY, ASK_SECRET, REPORT_TEST_KEY, PAYAPP_USER_ID, PAYAPP_LINK_KEY, PAYAPP_LINK_VAL. 로컬은 .dev.vars.
- 테스트 결제: 주소 뒤에 \`?test=<REPORT_TEST_KEY>\` 를 붙여 들어가 구매하면 실제 결제 없이 리포트가 열린다.
- 대표 이미지: \`public/og/card.html\` 을 브라우저로 열어 \`tools/og-cards.json\` 목록대로 캡처(1200x630 jpg).
- 글 추가: \`content/articles/<slug>.json + .md\` 를 넣고 빌드. 작성 규칙은 content/WRITERS.md, ARTICLE-BRIEF.md.
- 무료 결과는 브라우저에서만 계산한다(서버로 생년월일을 보내지 않음). 유료 리포트만 주문에 입력값을 저장하고 AI(Claude)가 장별로 쓴다.
`);
