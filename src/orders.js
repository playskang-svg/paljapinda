// 주문 저장과 주문 열쇠. 주문 하나 = 리포트 묶음 하나. user_id 칸에는 기기 id(D...)를 넣는다.
import crypto from 'node:crypto';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const rid = (p) => p + Array.from(crypto.randomBytes(21), x => ABC[x % ABC.length]).join('');
export const newOrderId = () => rid('P');
export const ORDER_ID = /^P[A-Za-z0-9]{21}$/;
export const orderKey = (secret, id) => crypto.createHmac('sha256', String(secret)).update('palja-order:' + id).digest('base64url').slice(0, 16);
export function keyOk(secret, id, k) {
  if (!secret) return false;
  const good = Buffer.from(orderKey(secret, id)), got = Buffer.from(String(k || ''));
  return got.length === good.length && crypto.timingSafeEqual(got, good);
}

// 기기 id: 로그인 없이 "내 리포트" 목록을 보여 주기 위한 서명 쿠키
export const newDeviceId = () => rid('D');
const DEVICE_ID = /^D[A-Za-z0-9]{21}$/;
const sig = (secret, id) => crypto.createHmac('sha256', String(secret)).update('palja-device:' + id).digest('base64url').slice(0, 22);
export function deviceFromCookie(secret, req) {
  if (!secret) return null;
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)pdid=(D[A-Za-z0-9]{21})\.([\w-]{22})/);
  if (!m || !DEVICE_ID.test(m[1])) return null;
  const good = Buffer.from(sig(secret, m[1])), got = Buffer.from(m[2]);
  return got.length === good.length && crypto.timingSafeEqual(got, good) ? m[1] : null;
}
export const deviceCookie = (secret, id) => `pdid=${id}.${sig(secret, id)}; Path=/; Max-Age=63072000; HttpOnly; Secure; SameSite=Lax`;

const fromRow = (r) => r && ({ id: r.id, planId: r.plan_id, state: r.state, price: r.price, mulNo: r.mul_no, userId: r.user_id, test: !!r.test, createdAt: r.created_at, paidAt: r.paid_at, data: JSON.parse(r.data) });
export const orderStore = (db) => ({
  get: async (id) => fromRow(await db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first()),
  byUser: async (uid) => (await db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(uid).all()).results.map(fromRow),
  save: (o) => db.prepare(`INSERT INTO orders (id, plan_id, state, price, mul_no, user_id, test, created_at, paid_at, data)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET state = excluded.state, mul_no = excluded.mul_no, paid_at = excluded.paid_at, data = excluded.data`)
    .bind(o.id, o.planId, o.state, o.price, o.mulNo || null, o.userId || null, o.test ? 1 : 0, o.createdAt, o.paidAt || null, JSON.stringify(o.data)).run(),
});
