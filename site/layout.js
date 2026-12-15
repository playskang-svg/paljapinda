// 공통 틀(head, 머리, 꼬리)과 작은 도구
import { BRAND } from '../src/brand.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const abs = p => BRAND.origin + p;
export const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const NAV = [['/saju/', '무료 사주'], ['/manse/', '만세력'], ['/gunghap/', '궁합'], ['/2027/', '2027 운세'], ['/wealth/', '재물'], ['/ilju/', '일주 사전'], ['/mbti/', 'MBTI'], ['/guide/', '가이드']];
export const ORG = { '@type': 'Organization', '@id': abs('/#org'), name: BRAND.name, url: abs('/'), logo: abs('/icon-512.png'), description: BRAND.desc, email: BRAND.biz.email, sameAs: ['https://fortune.pinda.kr/', 'https://saju.pinda.kr/', 'https://insang.pinda.kr/', 'https://taro.pinda.kr/', 'https://pinda.kr/'] };

// 핀다 운세 패밀리: 사이트끼리 서로 잇는 링크. data-family 로 클릭을 GA4 family_click 이벤트로 남긴다.
export const FAMILY = [
  ['fortune', 'https://fortune.pinda.kr/', '운세핀다', '어디서 볼지 고르는 운세 모음'],
  ['palja', 'https://palja.pinda.kr/', '팔자핀다', '사주×MBTI 무료 풀이·2027 신년운세'],
  ['saju', 'https://saju.pinda.kr/', '사주핀다AI', 'AI 사주 선생님 1:1 상담·심화 풀이'],
  ['insang', 'https://insang.pinda.kr/', '인생핀다', '만세력·대운표·오늘의 운세 앱'],
  ['taro', 'https://taro.pinda.kr/', '타로핀다', '고민을 떠올리며 고르는 타로'],
];
export const fam = (to, href, text, place = 'body') => `<a href="${href}" data-family="${to}" data-place="${place}" rel="noopener">${text}</a>`;
const ANALYTICS = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-V0SNJ0D0Y9"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-V0SNJ0D0Y9');gtag('config','G-28GVTGP3JM');</script><script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zc1l5z2vah");</script>`;
// 예전 공유 링크(#b=19900515&...)의 생년월일을 분석 도구가 읽기 전에 주소창에서 빼고, 화면 스크립트에는 window.PALJA_IN 으로 넘긴다
const HASH_IN = `<script>(function(){var h=location.hash;if(/(^#|&)[ab]?b=\\d{8}/.test(h)){window.PALJA_IN=h.slice(1);history.replaceState(null,'',location.pathname+location.search)}})()</script>`;
const FAMILY_TRACK =`<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-family]');if(a&&window.gtag)gtag('event','family_click',{to:a.dataset.family,from:'palja',placement:a.dataset.place||'body',transport_type:'beacon'})});</script>`;
const familyBlock = () => `<div class="family"><h4>핀다 운세 패밀리</h4><ul>${FAMILY.map(([id, href, name, role]) => id === 'palja' ? `<li class="on"><a href="${href}" aria-current="page"><b>${name}</b><span>${role}</span></a></li>` : `<li><a href="${href}" data-family="${id}" data-place="footer" rel="noopener"><b>${name}</b><span>${role}</span></a></li>`).join('')}</ul></div>`;

export const crumbs = list => ({ html: `<nav class="crumb wrap" aria-label="현재 위치">${list.map((c, i) => i < list.length - 1 ? `<a href="${c[0]}">${esc(c[1])}</a> › ` : `<span>${esc(c[1])}</span>`).join('')}</nav>`,
  ld: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[1], item: abs(c[0]) })) } });
export const faqLd = faqs => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
export const faqHtml = (faqs, open = 0) => `<div class="faq">${faqs.map((f, i) => `<details${i < open ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;

export function page({ path, title, desc, body, og = '/og/default.jpg', jsonld = [], noindex = false, type = 'website', scripts = true, data = false, extraHead = '' }) {
  const url = abs(path), nav = NAV.map(([h, t]) => `<a href="${h}"${path.startsWith(h) ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="naver-site-verification" content="7e6759c40cb9bd9c423c82c87921f03a0422e747">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${HASH_IN}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">`}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${BRAND.name}">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${abs(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FBF8F2">
<meta name="msvalidate.01" content="86415BFFA0E8468FBD1D2BF2EEAB94C2">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${BRAND.name} 가이드" href="/rss.xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700;900&display=swap">
<link rel="stylesheet" href="/css/site.css?v=__V__">
${ANALYTICS}
${extraHead}${jsonld.map(ld).join('\n')}
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="/" aria-label="${BRAND.name} 홈"><i>八</i>${BRAND.name}</a>
<button class="nav-toggle" aria-label="메뉴 열기" aria-expanded="false">☰</button>
<nav class="nav" aria-label="주 메뉴">${nav}<a class="my" href="/my/">내 리포트</a></nav>
</div></header>
<main>
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div><a class="brand" href="/" style="color:#fff"><i>八</i>${BRAND.name}</a><p style="margin-top:10px">${BRAND.slogan}.<br>사주와 MBTI로 읽는 나 사용설명서.</p><p data-today></p></div>
<div><h4>무료 도구</h4><ul><li><a href="/saju/">무료 사주 × MBTI</a></li><li><a href="/manse/">만세력 조회</a></li><li><a href="/gunghap/">궁합</a></li><li><a href="/tti/">내 띠 계산기</a></li><li><a href="/2027/">2027 정미년 운세</a></li><li><a href="/wealth/">재물 체질</a></li></ul></div>
<div><h4>읽을거리</h4><ul><li><a href="/ilju/">60갑자 일주 사전</a></li><li><a href="/mbti/">MBTI × 사주</a></li><li><a href="/guide/">가이드 글</a></li><li><a href="/guide/2027-sinnyeon-unse/">2027 신년운세</a></li><li><a href="/sample/">샘플 리포트</a></li></ul></div>
<div><h4>안내</h4><ul><li><a href="/about/">소개와 계산 기준</a></li><li><a href="/pricing/">가격</a></li><li><a href="/faq/">자주 묻는 질문</a></li><li><a href="/terms/">이용약관</a></li><li><a href="/privacy/">개인정보처리방침</a></li><li><a href="/refund/">환불 안내</a></li></ul></div>
</div>
${familyBlock()}
<p class="biz">상호 ${BRAND.biz.name} · 대표 ${BRAND.biz.ceo} · 사업자등록번호 ${BRAND.biz.regNo}<br>주소 ${BRAND.biz.address}<br>문의 ${BRAND.biz.email} · 카카오톡 ${BRAND.biz.kakao}<br>사주와 MBTI 풀이는 자기이해를 돕는 참고 콘텐츠이며 의료·법률·투자 조언이 아니에요. © 2026 ${BRAND.name}</p>
</div></footer>
${FAMILY_TRACK}
${scripts ? (data ? '<script src="/js/data.js?v=__V__" defer></script>\n' : '') + '<script src="/js/palja.js?v=__V__" defer></script>' : ''}
</body>
</html>`;
}

// 가이드 글용 마크다운: ##, ###, 문단, 목록, 표, 인용, 굵게, 링크
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
export function renderMd(mdText, toc = []) {
  const out = []; let para = [], list = null, table = null, n = 0;
  const flush = () => {
    if (para.length) { out.push('<p>' + para.map(inline).join(' ') + '</p>'); para = []; }
    if (list) { out.push(`<${list.t}>` + list.items.map(x => '<li>' + inline(x) + '</li>').join('') + `</${list.t}>`); list = null; }
    if (table) { const [h, ...rows] = table; out.push('<div class="tbl-wrap"><table><thead><tr>' + h.map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>'); table = null; }
  };
  for (const raw of String(mdText || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const l = raw.trim(); let m;
    if (!l) { flush(); continue; }
    if (/^\|.*\|$/.test(l)) { if (para.length || list) flush(); const cells = l.slice(1, -1).split('|').map(c => c.trim()); if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue; (table ||= []).push(cells); continue; }
    if (table) flush();
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { flush(); const lv = Math.min(4, Math.max(2, m[1].length)); let id = ''; if (lv === 2) { id = `s${++n}`; toc.push({ id, text: m[2].replace(/\*\*/g, '') }); } out.push(`<h${lv}${id ? ` id="${id}"` : ''}>${inline(m[2])}</h${lv}>`); }
    else if ((m = l.match(/^[-*]\s+(.*)$/))) { if (para.length || (list && list.t !== 'ul')) flush(); (list ||= { t: 'ul', items: [] }).items.push(m[1]); }
    else if ((m = l.match(/^\d+[.)]\s+(.*)$/))) { if (para.length || (list && list.t !== 'ol')) flush(); (list ||= { t: 'ol', items: [] }).items.push(m[1]); }
    else if ((m = l.match(/^>\s?(.*)$/))) { flush(); out.push('<blockquote>' + inline(m[1]) + '</blockquote>'); }
    else { if (list) flush(); para.push(l); }
  }
  flush();
  return out.join('\n');
}
