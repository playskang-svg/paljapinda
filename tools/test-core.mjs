import { chart, yearFlow, wealth, mbtiSync, match, SIJIN } from '../src/core/saju.js';
const c = chart({ cal:'solar', y:1990, mo:5, d:15, h:14, mi:30, gender:'F' }, 2026);
console.log(c.pillars.map(p=>`${p.label} ${p.ko}(${p.stemSip}/${p.brSip}/${p.unseong})`).join(' | '));
console.log(c.elements.map(e=>`${e.el}${e.n}/${e.pct}%`).join(' '), c.strength, c.support, 'top', c.topGroup, 'lacks', c.lacks);
console.log(c.groups.map(g=>`${g.g}${g.n}/${g.pct}`).join(' '));
console.log('daeun', c.daeun.startAge, c.daeun.list.map(d=>`${d.age}${d.ko}${d.now?'*':''}`).join(' '));
const yf = yearFlow(c, 2027); console.log(yf.ko, yf.flow.score, yf.flow.theme); console.log(yf.months.map(m=>`${m.label}${m.ko}:${m.score}${m.mark||''}`).join(' '));
console.log(wealth(c)); const ms = mbtiSync(c,'INFP'); console.log(ms.sajuType, ms.match, ms.axes.map(a=>`${a.pick}${a.gap}`).join(' '));
const d = chart({ cal:'lunar', y:1988, mo:8, d:15, h:null, gender:'M' }, 2026); console.log(d.pillars.map(p=>p.ko).join(' '), d.input.y, d.input.mo, d.input.d, d.notes);
c.name='나'; d.name='상대'; const m = match(c,d,'INFP','ESTJ'); console.log(m.total, m.grade, m.parts.map(p=>`${p.k}:${p.score}`).join(' | '));
console.log(SIJIN.map(s=>s.name+s.range+'@'+s.h).join(' '));
console.log(chart({cal:'leap',y:1990,mo:5,d:1}).error, chart({cal:'solar',y:1990,mo:2,d:30}).error);
// 분포 점검: 임의 2000명에 대한 사주 유형 분포와 강약 분포
const dist={}, st={}; let seed=7; const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff; return seed%n;};
for(let i=0;i<3000;i++){ const x=chart({cal:'solar',y:1950+rnd(70),mo:1+rnd(12),d:1+rnd(28),h:rnd(24),mi:0,gender:rnd(2)?'M':'F'},2026); const t=mbtiSync(x,'').sajuType; dist[t]=(dist[t]||0)+1; st[x.strength]=(st[x.strength]||0)+1; const w=wealth(x).key; st[w]=(st[w]||0)+1; }
console.log(Object.entries(dist).sort((a,b)=>b[1]-a[1]).map(e=>e.join(':')).join(' ')); console.log(st);
