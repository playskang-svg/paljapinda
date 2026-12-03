-- 팔자핀다 D1(paljapinda) 스키마. 모두 IF NOT EXISTS 라 여러 번 실행해도 된다.
CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, plan_id TEXT NOT NULL, state TEXT NOT NULL, price INTEGER NOT NULL, mul_no TEXT, user_id TEXT, test INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, paid_at TEXT, data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS orders_mul_no ON orders (mul_no);
CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id);
-- 리포트 본문: 주문·리포트 종류·장 번호마다 한 줄. 한 번 쓴 글은 다시 만들지 않는다.
CREATE TABLE IF NOT EXISTS sections (order_id TEXT NOT NULL, product TEXT NOT NULL, idx INTEGER NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (order_id, product, idx));
