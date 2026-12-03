import fs from 'node:fs';
const rep = (f, pairs) => { let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!t.includes(a)) throw new Error('not found in ' + f + ': ' + a.slice(0, 60)); t = t.replace(a, b); } fs.writeFileSync(f, t); };
rep('public/css/site.css', [
  ['.hint{font-size:13.5px', 'p.kicker,.kicker.kicker{color:var(--pri)}.blk.dark p.kicker,.rp-head p.kicker,.combo .tip h4{color:var(--gold)}.hint{font-size:13.5px'],
  ['.grid3{display:grid;', '.grid2{align-items:start}.avatars{display:flex;margin-top:18px;align-items:center;gap:10px;font-size:13.5px;color:var(--sub)}.avatars span{display:flex}.avatars img{width:44px;height:44px;border-radius:50%;border:2px solid #fff;margin-left:-10px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.12)}.avatars img:first-child{margin-left:0}.grid3{display:grid;'],
  ['.flow-list li.locked span{color:var(--mute);font-style:italic}.flow-list li.locked em{filter:blur(5px)}', '.flow-list li.locked{background:var(--soft);border-style:dashed}.flow-list li.locked span{color:var(--sub)}'],
]);
rep('src/client/ui.js', [
  ["export const flowList = (yf, lockedFrom = 99) => `<ol class=\"flow-list\">${yf.months.map((m, i) => `<li class=\"${m.mark || ''}${i >= lockedFrom ? ' locked' : ''}\"><b>${m.label} <small>${m.ko}월 · ${m.from.mo}/${m.from.d}~${m.to.mo}/${m.to.d}</small></b><span>${i >= lockedFrom ? '심화 리포트에서 달마다 한 문단씩 풀어 드려요' : `${m.theme}: ${m.themeText}${m.marks.length ? ' (' + m.marks.join(', ') + ')' : ''}`}</span><em>${m.score}</em></li>`).join('')}</ol>`;",
   "export const flowList = (yf, lockedFrom = 99) => `<ol class=\"flow-list\">${yf.months.slice(0, lockedFrom).map(m => `<li class=\"${m.mark || ''}\"><b>${m.label} <small>${m.ko}월 · ${m.from.mo}/${m.from.d}~${m.to.mo}/${m.to.d}</small></b><span>${m.theme}: ${m.themeText}${m.marks.length ? ' (' + m.marks.join(', ') + ')' : ''}</span><em>${m.score}</em></li>`).join('')}${lockedFrom < yf.months.length ? `<li class=\"locked\"><b>${yf.months[lockedFrom].label}부터 ${yf.months.at(-1).label}까지 <small>${yf.months.length - lockedFrom}개 달</small></b><span>지수는 위 그래프에 모두 공개했어요. 달마다 한 문단씩의 풀이는 심화 리포트에 담겨요.</span><em></em></li>` : ''}</ol>`;"],
]);
rep('src/client/entry.js', [
  ["${yf.flow.themeText}${yf.flow.marks.length ? ' ' + yf.flow.marks.join(', ') + '이 있어요.' : ''}</p>`", "${yf.flow.themeText}.${yf.flow.marks.length ? ' 올해는 ' + yf.flow.marks.join(', ') + ' 관계도 함께 들어요.' : ''}</p>`"],
  ["지지 미는 ${yf.flow.brSip}이에요. ${yf.flow.themeText}` : w.text}", "지지 미는 ${yf.flow.brSip}이에요. ${yf.flow.themeText}.` : w.text}"],
]);
rep('site/pages-main.js', [
  ['<h2>예시가 아니라, 진짜 이렇게 나와요</h2>', '<h2>꾸민 예시 대신 실제 결과를 보여 드려요</h2>'],
  ['<li>60갑자 캐릭터</li></ul></div>', '<li>60갑자 캐릭터</li></ul><p class="avatars"><span>${["gapja","byeongo","mujin","gyeongsin","imja","eulmyo"].map(id => `<img src="/img/t/${id}.webp" alt="" width="44" height="44">`).join("")}</span>예순 가지 일주 캐릭터가 기다려요</p></div>'],
]);
