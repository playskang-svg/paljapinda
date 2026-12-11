// 주문 만들기와 PayApp 결제 통보 검증. 인생핀다·타로핀다와 같은 검증·상태표·멱등 처리를 쓰고,
// 주문이 이용권 대신 "리포트 묶음"에 바로 묶이도록 바꿨다. 결제가 확인되면 /report/ 에서 본문이 열린다.
import crypto from 'node:crypto';
import { BRAND, PLANS, planById, planView } from './brand.js';
import { json, text } from './http.js';
import { orderStore, newOrderId, orderKey, keyOk, ORDER_ID, deviceFromCookie, deviceCookie, newDeviceId } from './orders.js';
import { normalize, MBTI_TYPES } from './core/saju.js';

export const doneUrl = (id, key) => `/report/?id=${id}&k=${key}`;

function orderReply(c, order) {
  const key = orderKey(c.secret, order.id), base = { id: order.id, key, url: doneUrl(order.id, key) };
  if (order.state === 'paid') return { ...base, paid: true };
  return order.test ? { ...base, test: true } : { ...base, test: false, pay: payParams(c, order, key) };
}

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const CANCEL = ['8', '9', '16', '31', '32', '64'];

export const payParams = (c, order, key) => ({
  userid: c.payapp.userid, shopname: BRAND.name, goodname: `${BRAND.name} ${planById(order.planId).label}`, price: String(order.price), recvphone: '',
  feedbackurl: `${c.origin}/api/pay/feedback`, returnurl: `${c.origin}/pay/done?id=${order.id}&k=${key}`, var1: order.id, var2: key,
  smsuse: 'n', redirectpay: '1', skip_cstpage: 'y', checkretry: 'y',
});

export function verifyFeedback(c, f, order) {
  const P = c.payapp;
  if (!P.userid || !P.linkkey || !P.linkval) return 'config';   // 설정 누락은 무조건 거절(빈 값끼리 같아져 위조 통보가 통과하는 것을 막는다)
  if (f.userid !== P.userid) return 'userid';
  if (f.linkkey !== P.linkkey) return 'linkkey';
  if (f.linkval !== P.linkval) return 'linkval';
  if (P.apiKey && f.hash && f.hash.toLowerCase() !== sha256(f.userid + f.responsedate + P.apiKey)) return 'hash';
  if (!order) return 'order';
  if (Number(f.price) !== order.price) return 'price';
  if (!keyOk(c.secret, order.id, f.var2)) return 'sign';
  return null;
}

const isTest = (c, url) => !!(c.testKey && url.searchParams.get('test') === c.testKey);

// PayApp 통보는 여러 번 올 수 있다: 멱등하게 처리하고 SUCCESS/FAIL 로만 답한다.
export async function handleFeedback(req, c, db) {
  const f = Object.fromEntries(new URLSearchParams(await req.text()));
  if (!c.secret || !ORDER_ID.test(String(f.var1 || ''))) return text('FAIL');
  const store = orderStore(db), order = await store.get(f.var1);
  const bad = verifyFeedback(c, f, order);
  if (bad) { console.error('[pay] feedback rejected:', bad, f.mul_no); return text('FAIL'); }
  const state = String(f.pay_state), now = new Date().toISOString(), mul = String(f.mul_no || '');
  const other = !!(order.mulNo && mul && order.mulNo !== mul);
  if (state === '1' && (order.state === 'paid' || order.state === 'canceled')) return text('FAIL');   // 끝난 주문에 새 결제 요청 → 중복 결제 방지
  if (order.state === 'paid' && other) {
    if (state === '4') { order.data.extraPaid = [...new Set([...(order.data.extraPaid || []), mul])]; await store.save(order); console.error('[pay] duplicate payment, check:', order.id, mul); }
    return text('SUCCESS');
  }
  Object.assign(order.data, { payType: f.pay_type, lastState: state, lastFeedbackAt: now });
  if (state === '4') { if (order.state !== 'paid') { order.state = 'paid'; order.paidAt = now; } order.mulNo = mul || order.mulNo; }
  else if (CANCEL.includes(state)) { if (order.state === 'paid') { order.state = 'canceled'; order.data.canceledAt = now; order.data.cancelMemo = f.cancelmemo || ''; } }
  else if (['70', '71'].includes(state)) order.data.partialCancel = true;
  else if (state === '10' && order.state !== 'paid') { order.state = 'pending'; order.mulNo = mul || order.mulNo; }
  else if (!order.mulNo) order.mulNo = mul || null;
  await store.save(order);
  return text('SUCCESS');
}

// 화면에서 온 한 사람의 입력을 검증해 저장용으로 정리한다. 틀리면 { error }
const clean = s => [...String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim()].slice(0, 12).join('');
export function person(raw) {
  if (!raw || typeof raw !== 'object') return { error: '생년월일을 입력해 주세요.' };
  const input = { cal: ['solar', 'lunar', 'leap'].includes(raw.cal) ? raw.cal : 'solar', y: +raw.y, mo: +raw.mo, d: +raw.d, h: Number.isInteger(raw.h) ? raw.h : null, mi: +raw.mi || 0, gender: raw.gender, zi: raw.zi, solar: !!raw.solar };
  const n = normalize(input);
  if (n.error) return n;
  const mbti = MBTI_TYPES.includes(String(raw.mbti || '').toUpperCase()) ? String(raw.mbti).toUpperCase() : '';
  return { input, mbti, name: clean(raw.name) };
}

// 유입 경로: 화면이 이 기기에 적어 둔 마지막 utm·referrer. 정해진 칸만 짧게 남긴다. 없으면 null(직접 방문)
const SRC_KEYS = ['source', 'medium', 'campaign', 'term', 'content', 'ref', 'land', 'at'];
export function source(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const o = {};
  for (const k of SRC_KEYS) { const v = String(raw[k] ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, k === 'ref' ? 300 : 100); if (v) o[k] = v; }
  return Object.keys(o).length ? o : null;
}

export async function handlePay(req, url, c, env) {
  const p = url.pathname, m = req.method, db = env.DB;
  if (!db) return json({ error: '결제를 잠시 준비하고 있어요.' }, 503);
  if (m === 'POST' && p === '/api/pay/feedback') return handleFeedback(req, c, db);
  if (m === 'GET' && p === '/api/plans') return json({ payOn: !!(c.payOn && c.secret), plans: PLANS.map(planView) }, 200, { 'cache-control': 'public, max-age=300' });

  if (m === 'POST' && p === '/api/order') {
    if (!c.secret) return json({ error: '결제를 잠시 준비하고 있어요.' }, 500);
    let body = {};
    try { body = JSON.parse((await req.text()).slice(0, 4000)); } catch {}
    const plan = planById(body?.plan);
    if (!plan) return json({ error: '상품을 다시 골라 주세요.' }, 400);
    const test = isTest(c, url);
    if (!c.payOn && !test) return json({ error: '결제를 잠시 준비하고 있어요. 조금 뒤에 다시 시도해 주세요.' }, 503);
    const a = person(body.a); if (a.error) return json({ error: a.error }, 400);
    let b = null;
    if (plan.pair) { b = person(body.b); if (b.error) return json({ error: '상대방 ' + b.error }, 400); }
    const concern = [...String(body.concern || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim()].slice(0, 140).join('');
    const store = orderStore(db);
    const had = deviceFromCookie(c.secret, req), did = had || newDeviceId();
    const headers = { 'set-cookie': deviceCookie(c.secret, did) };
    const data = { a, b, concern }, fp = sha256(JSON.stringify(data));
    // 같은 상품·같은 입력의 결제 전 주문이 있으면 그 주문으로 결제창을 다시 연다(중복 결제 방지)
    const open = had ? (await store.byUser(did)).find(o => o.state === 'pending' && o.planId === plan.id && o.test === test && o.data.fp === fp && Date.now() - Date.parse(o.createdAt) < 86400e3) : null;
    if (open) return json(orderReply(c, open), 200, headers);
    const order = { id: newOrderId(), planId: plan.id, state: 'pending', price: plan.price, userId: did, test, createdAt: new Date().toISOString(), data: { ...data, fp, src: source(body.src) } };
    await store.save(order);
    return json(orderReply(c, order), 201, headers);
  }

  if (m === 'GET' && p === '/api/order/pay') {
    const id = url.searchParams.get('id') || '';
    const order = c.secret && ORDER_ID.test(id) && keyOk(c.secret, id, url.searchParams.get('k')) ? await orderStore(db).get(id) : null;
    if (!order) return json({ error: 'not found' }, 404);
    if (order.state === 'canceled') return json({ error: '환불된 주문이에요.' }, 409);
    return json(orderReply(c, order));
  }

  if (m === 'GET' && p === '/api/order/status') {
    const id = url.searchParams.get('id') || '';
    const order = ORDER_ID.test(id) && keyOk(c.secret, id, url.searchParams.get('k')) ? await orderStore(db).get(id) : null;
    if (!order) return json({ error: 'not found' }, 404);
    return json({ state: order.state, plan: planById(order.planId)?.label, test: order.test }, 200, { 'cache-control': 'no-store' });
  }

  // 이 기기에서 산 리포트 목록
  if (m === 'GET' && p === '/api/my') {
    const did = c.secret ? deviceFromCookie(c.secret, req) : null;
    const list = did ? (await orderStore(db).byUser(did)).filter(o => o.state === 'paid') : [];
    return json({ orders: list.map(o => ({ id: o.id, k: orderKey(c.secret, o.id), plan: planById(o.planId)?.label, at: o.paidAt, name: o.data?.a?.name || '', test: o.test })) }, 200, { 'cache-control': 'no-store' });
  }

  const mock = p.match(/^\/api\/order\/(P[A-Za-z0-9]{21})\/mockpay$/);
  if (m === 'POST' && mock) {
    const store = orderStore(db), order = keyOk(c.secret, mock[1], url.searchParams.get('k')) ? await store.get(mock[1]) : null;
    if (!order?.test) return json({ error: 'not found' }, 404);   // 테스트 주문만 가짜 결제
    if (order.state !== 'paid') { order.state = 'paid'; order.paidAt = new Date().toISOString(); order.data.mock = true; await store.save(order); }
    return json({ state: order.state });
  }
  return null;
}
