import fs from 'node:fs';
const rep = (f, pairs) => { let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!t.includes(a)) throw new Error('not found in ' + f + ': ' + a.slice(0, 60)); t = t.replace(a, b); } fs.writeFileSync(f, t); };
rep('public/css/site.css', [
  ['.crumb{font-size:13.5px;color:var(--mute);padding:18px 0 0}', '[hidden]{display:none!important}.crumb{font-size:13.5px;color:var(--mute);padding-top:18px}'],
  ['.quiz p{margin:0 0 6px', '.quiz .seg{display:flex}.quiz .seg button{flex:1}.chips.sijin button small{font-size:10.5px;letter-spacing:-.03em;white-space:nowrap}.quiz p{margin:0 0 6px'],
]);
// 카드 목록(대표 이미지 만들 때 씀)
const { characters } = await import('../src/ilju/data.js');
const { MBTI_TYPES } = await import('../src/core/saju.js');
const mbti = JSON.parse(fs.readFileSync('content/mbti.json', 'utf8'));
const TINT = { 목: '#CFEBDC', 화: '#FBD9C8', 토: '#F3E3B8', 금: '#DDE2EA', 수: '#CFE0F3' };
const animals = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'];
const cards = [{ file: 'default', k: '사주 × MBTI', t: '팔자, 알고 쓰면 핀다', img: '/img/ilju/gapjin.webp' }];
for (const c of characters) cards.push({ file: 'ilju-' + c.id, k: '60갑자 일주 사전', t: `${c.ko}일주 성격과 궁합, 사용설명서`, img: `/img/ilju/${c.id}.webp`, tint: TINT[c.element] });
for (const t of MBTI_TYPES) cards.push({ file: 'mbti-' + t.toLowerCase(), k: 'MBTI × 사주', t: `같은 ${t}도 일간에 따라 이렇게 달라요`, big: t });
let h = 0;
for (const f of fs.readdirSync('content/articles').filter(x => x.endsWith('.json'))) {
  const a = JSON.parse(fs.readFileSync('content/articles/' + f, 'utf8')); const m = a.slug.match(/^2027-(\w+)-tti-unse$/);
  let img; if (m && animals.includes(m[1])) { const bi = animals.indexOf(m[1]); img = characters.find(c => c.bi === bi && c.si === (bi % 2 === 0 ? 2 : 3)) || characters.find(c => c.bi === bi); } else { img = characters[(h += 7) % 60]; }
  cards.push({ file: 'guide-' + a.slug, k: a.category, t: a.title, img: `/img/ilju/${img.id}.webp`, tint: TINT[img.element] });
}
fs.writeFileSync('tools/og-cards.json', JSON.stringify(cards));
console.log(cards.length);
