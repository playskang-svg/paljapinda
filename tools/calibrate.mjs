import fs from 'node:fs';
let t = fs.readFileSync('src/core/saju.js','utf8');
t = t.replace(/export const SIJIN = [^\n]*\n/, "export const SIJIN = ZK.split('').map((z, i) => { const s = mod(23 + i * 2, 24), p = n => String(n).padStart(2, '0'); return { i, name: z + '시', range: p(s) + ':00~' + p(mod(s + 1, 24)) + ':59', h: mod(s + 1, 24), mi: 0 }; });\n");
// lean: 원시값을 밖에서 볼 수 있게 raw 추가 + 보정 상수 자리
t = t.replace("return ax.map(x => ({ a: x.a, b: x.b, pick: x.v >= 0 ? x.a : x.b, gap: Math.min(100, Math.round(Math.abs(x.v) * 3.2) + 50), why: x.v >= 0 ? x.why[0] : x.why[1] }));",
"return ax.map((x, i) => { const v = (x.v - LEAN_MID[i]) / LEAN_SPREAD[i]; return { a: x.a, b: x.b, raw: x.v, pick: v >= 0 ? x.a : x.b, gap: Math.min(95, 50 + Math.round(Math.abs(v) * 30)), why: v >= 0 ? x.why[0] : x.why[1] }; });");
t = t.replace("export function lean(c) {", "const LEAN_MID = [0, 0, 0, 0], LEAN_SPREAD = [1, 1, 1, 1];   // tools/calibrate.mjs 로 구한 중앙값·사분위 폭\nexport function lean(c) {");
fs.writeFileSync('src/core/saju.js', t);
const { chart, lean, SIJIN } = await import('../src/core/saju.js?x=' + Date.now());
console.log(SIJIN.slice(0,3).map(s=>s.name+s.range+'@'+s.h).join(' '));
let seed=11; const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff; return seed%n;};
const raws=[[],[],[],[]];
for(let i=0;i<6000;i++){ const x=chart({cal:'solar',y:1950+rnd(70),mo:1+rnd(12),d:1+rnd(28),h:rnd(24),mi:0,gender:rnd(2)?'M':'F'},2026); lean(x).forEach((a,k)=>raws[k].push(a.raw)); }
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y); return s[Math.floor(s.length*p)];};
const mid=raws.map(a=>+q(a,0.5).toFixed(2)), spread=raws.map(a=>+((q(a,0.75)-q(a,0.25))/2).toFixed(2));
console.log(mid, spread);
t = fs.readFileSync('src/core/saju.js','utf8').replace("const LEAN_MID = [0, 0, 0, 0], LEAN_SPREAD = [1, 1, 1, 1];", `const LEAN_MID = ${JSON.stringify(mid)}, LEAN_SPREAD = ${JSON.stringify(spread)};`);
fs.writeFileSync('src/core/saju.js', t);
