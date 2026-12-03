import fs from 'node:fs';
const f = 'src/client/entry.js'; let t = fs.readFileSync(f, 'utf8');
const a = "function common() {\n"; if (!t.includes(a)) throw new Error('x');
t = t.replace(a, a + "  document.addEventListener('focusin', e => { if (e.target.matches?.('input[name=date],input[name=clock]') && e.target.value) setTimeout(() => e.target.select(), 0); });\n");
fs.writeFileSync(f, t);
