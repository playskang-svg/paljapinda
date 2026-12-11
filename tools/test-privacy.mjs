// 공유 주소의 생년월일 제거와 주문 유입 경로 저장 점검: node tools/test-privacy.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { source } from '../src/pay.js';

// 1) 주문 유입 경로: 정해진 칸만, 짧게, 빈 값은 null
assert.equal(source(null), null);
assert.equal(source('x'), null);
assert.equal(source({}), null);
assert.deepEqual(source({ source: 'naver', medium: 'blog', campaign: 'c1', evil: 'x', ref: 'https://search.naver.com/' }),
  { source: 'naver', medium: 'blog', campaign: 'c1', ref: 'https://search.naver.com/' });
assert.equal(source({ source: 'a'.repeat(500) }).source.length, 100);
assert.equal(source({ ref: 'b'.repeat(900) }).ref.length, 300);
assert.equal(source({ source: 'x\u0000y\n' }).source, 'xy');

// 2) head 스크립트: 예전 공유 링크(#b=, 궁합 #ab=&bb=)만 주소에서 빼고, 쪽 안 이동(#form, #manse)은 그대로 둔다
const layout = fs.readFileSync(new URL('../site/layout.js', import.meta.url), 'utf8');
assert.ok(layout.includes(String.raw`/(^#|&)[ab]?b=\\d{8}/.test(h)`), 'head 스크립트 정규식이 바뀜');
const legacy = /(^#|&)[ab]?b=\d{8}/;
for (const h of ['#b=19900515&t=x', '#b=19900515&t=1430&g=F&m=INFP', '#ab=19900515&at=x&bb=19911231&bt=x']) assert.ok(legacy.test(h), h);
for (const h of ['', '#form', '#manse', '#y2027', '#gyeong', '#me-0']) assert.ok(!legacy.test(h), h);

// 3) 빌드된 페이지: 모든 html 의 head 에 스크립트가 분석 도구보다 먼저 있다
const pub = new URL('../public/', import.meta.url);
const pages = fs.readdirSync(pub, { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('og'));
let n = 0;
for (const f of pages) {
  const html = fs.readFileSync(new URL(f.replace(/\\/g, '/'), pub), 'utf8');
  if (!html.includes('googletagmanager')) continue;
  n++;
  assert.ok(html.indexOf('PALJA_IN') > -1 && html.indexOf('PALJA_IN') < html.indexOf('googletagmanager'), f);
}
assert.ok(n > 50, 'pages ' + n);

// 4) 화면 스크립트: 결과 주소·공유 주소에 생년월일을 쓰지 않는다
const js = fs.readFileSync(new URL('../src/client/entry.js', import.meta.url), 'utf8');
assert.ok(!/replaceState\(null, '', '#'/.test(js), '주소창 해시에 입력값을 쓰는 곳이 남아 있음');
assert.ok(!/share\([^)]*encode\(/.test(js), '공유 주소에 입력값을 넣는 곳이 남아 있음');
console.log('ok', n, 'pages');

// 5) 주문 API: 받은 유입 경로가 주문 data.src 에 남는다(가짜 DB, 테스트 열쇠 주문, 결제 없음)
const { handlePay } = await import('../src/pay.js');
const rows = new Map();
const db = { prepare: sql => ({ bind: (...v) => ({
  first: async () => rows.get(v[0]) || null,
  all: async () => ({ results: [...rows.values()].filter(r => r.user_id === v[0]) }),
  run: async () => { if (sql.startsWith('INSERT')) rows.set(v[0], { id: v[0], plan_id: v[1], state: v[2], price: v[3], mul_no: v[4], user_id: v[5], test: v[6], created_at: v[7], paid_at: v[8], data: v[9] }); },
}) }) };
const c = { secret: 's', testKey: 'k', payOn: false, origin: 'http://x', payapp: {} };
const order = async body => { const url = new URL('http://x/api/order?test=k'); const r = await handlePay(new Request(url, { method: 'POST', body: JSON.stringify(body) }), url, c, { DB: db }); return { status: r.status, j: await r.json() }; };
const a = { cal: 'solar', y: 1990, mo: 5, d: 15, h: null, mi: 0, gender: 'F', mbti: 'INFP' };
const r1 = await order({ plan: 'me', a, src: { source: 'naver', medium: 'blog', ref: 'https://search.naver.com/', land: '/saju/', evil: 'x' } });
assert.equal(r1.status, 201);
assert.deepEqual(JSON.parse(rows.get(r1.j.id).data).src, { source: 'naver', medium: 'blog', ref: 'https://search.naver.com/', land: '/saju/' });
const r2 = await order({ plan: 'y27', a });
assert.equal(JSON.parse(rows.get(r2.j.id).data).src, null);
console.log('ok order src');
