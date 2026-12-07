// 팔자핀다 Worker: 결제(/api/order, /api/pay)와 유료 리포트(/api/report)만 처리하고 나머지는 미리 만들어 둔 정적 페이지.
// 무료 결과는 전부 브라우저에서 계산하므로 서버로 생년월일이 오지 않는다(결제할 때만 주문에 저장).
import { BRAND } from './brand.js';
import { json } from './http.js';
import { handlePay } from './pay.js';
import { handleReport } from './report.js';

const trim = (v) => (typeof v === 'string' ? v.trim() : v) || '';
export function config(env, url) {
  const local = url.hostname !== BRAND.host;
  return {
    origin: local ? url.origin : BRAND.origin,
    secret: trim(env.ASK_SECRET),
    payOn: env.PAYMENT_ENABLED === '1',
    testKey: trim(env.REPORT_TEST_KEY),
    payapp: { userid: trim(env.PAYAPP_USER_ID), linkkey: trim(env.PAYAPP_LINK_KEY), linkval: trim(env.PAYAPP_LINK_VAL), apiKey: trim(env.PAYAPP_API_KEY) },
  };
}

const FEEDBACK = '/api/pay/feedback';
const SECURITY = { 'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/naver07ff658ccbff30589c81bdd5101bb861.html') return new Response('naver-site-verification: naver07ff658ccbff30589c81bdd5101bb861.html', { headers: { 'content-type': 'text/html; charset=utf-8' } });
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    // PayApp 결제 통보는 http 로 와도 받아야 한다(리다이렉트하면 통보가 사라짐)
    if (url.protocol === 'http:' && !local && url.pathname !== FEEDBACK) { url.protocol = 'https:'; return new Response(null, { status: 301, headers: { location: url.toString() } }); }
    const p = url.pathname;
    if (p.startsWith('/api/')) {
      const c = config(env, url);
      let res = null;
      if (p.startsWith('/api/report')) res = await handleReport(req, url, c, env);
      else if (p === '/api/plans' || p === '/api/my' || p.startsWith('/api/order') || p.startsWith('/api/pay/')) res = await handlePay(req, url, c, env);
      return res || json({ error: 'not_found' }, 404);
    }
    // 결제창이 돌아오는 주소: PayApp 이 POST 로 와도 되게 303 으로 리포트 화면에 넘긴다
    if (p === '/pay/done') return new Response(null, { status: 303, headers: { location: `/report/?id=${encodeURIComponent(url.searchParams.get('id') || '')}&k=${encodeURIComponent(url.searchParams.get('k') || '')}` } });
    const res = await env.ASSETS.fetch(req);
    if (local) return res;
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
    const ct = out.headers.get('content-type') || '';
    if (ct.includes('text/html')) out.headers.set('cache-control', 'public, max-age=300, must-revalidate');
    else if (/\.(webp|png|jpg|svg|woff2)$/.test(p)) out.headers.set('cache-control', 'public, max-age=2592000');
    else if (/\.(js|css)$/.test(p)) out.headers.set('cache-control', 'public, max-age=3600, must-revalidate');
    return out;
  },
};
