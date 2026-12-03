import fs from 'node:fs';
const arts = fs.readdirSync('content/articles').filter(f => f.endsWith('.md'));
let rep = [];
for (const f of arts) { const t = fs.readFileSync('content/articles/' + f, 'utf8'); const j = JSON.parse(fs.readFileSync('content/articles/' + f.replace('.md', '.json'), 'utf8'));
  const issues = [];
  const n1 = (t.match(/가 아니라|이 아니라/g) || []).length; if (n1 > 3) issues.push('아니라x' + n1);
  for (const w of ['대박', '반드시', '100%', '무조건', '상담해 보니', '제가 본']) if (t.includes(w)) issues.push(w);
  if (/[\u{1F300}-\u{1FAFF}]/u.test(t)) issues.push('emoji');
  // 사실 점검: 입춘 시각과 날짜 표기
  for (const m of t.matchAll(/2027년 2월 (\d+)일/g)) if (!['4', '7'].includes(m[1])) issues.push('2027-02-' + m[1]);
  for (const m of t.matchAll(/(\d{1,2})시 (\d{1,2})분/g)) if (!['10시 46분', '5시 2분', '05시 02분', '16시 31분', '5시 02분'].includes(m[0])) issues.push('time ' + m[0]);
  if (/2027[^\n]{0,30}(무신|병오)년(?!생|과|의 |은 |에는|이었|,| 뒤| 다음)/.test(t) && /2027년은 (무신|병오)/.test(t)) issues.push('wrong year gz');
  if (j.title.length > 44 || j.title.length < 20) issues.push('title len ' + j.title.length);
  if (j.description.length > 130 || j.description.length < 70) issues.push('desc len ' + j.description.length);
  if (issues.length) rep.push(f + ': ' + issues.join(', '));
}
console.log(rep.join('\n') || 'articles clean');
const combos = {}; for (const f of ['NT', 'NF', 'SJ', 'SP']) Object.assign(combos, JSON.parse(fs.readFileSync(`content/combos/${f}.json`, 'utf8')));
const all = JSON.stringify(combos) + fs.readFileSync('content/ilju-guide.json', 'utf8') + fs.readFileSync('content/mbti.json', 'utf8');
console.log('combo banned:', ['대박', '반드시', '100%', '무조건', '—'].filter(w => all.includes(w)), 'len', all.length);
console.log(JSON.stringify(combos.ENFP.byeong, null, 1));
