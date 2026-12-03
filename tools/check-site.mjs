import fs from 'node:fs'; import path from 'node:path';
const root = 'public'; const files = []; const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : files.push(p); } }; walk(root);
const exists = u => { const clean = u.split('#')[0].split('?')[0]; if (!clean) return true; const p = path.join(root, clean); return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html'))); };
let bad = 0, pages = 0, noH1 = 0, dupTitle = new Map(), longDesc = 0, ld = 0;
for (const f of files.filter(f => f.endsWith('.html'))) {
  const h = fs.readFileSync(f, 'utf8'); pages++;
  for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { if (m[1].startsWith('//') || m[1].startsWith('/api/')) continue; if (!exists(m[1])) { bad++; if (bad < 15) console.log('BROKEN', f, m[1]); } }
  if ((h.match(/<h1[\s>]/g) || []).length !== 1 && !/report|my|og\\card/.test(f)) { noH1++; if (noH1 < 6) console.log('H1 count', (h.match(/<h1[\s>]/g) || []).length, f); }
  const t = (h.match(/<title>([^<]*)/) || [])[1]; dupTitle.set(t, (dupTitle.get(t) || 0) + 1);
  const d = (h.match(/name="description" content="([^"]*)/) || [])[1] || ''; if (d.length > 165 || d.length < 50) { longDesc++; if (longDesc < 6) console.log('DESC len', d.length, f); }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); ld++; } catch { console.log('BAD LD', f); } }
}
console.log({ pages, bad, noH1, dupTitles: [...dupTitle].filter(x => x[1] > 1).length, longDesc, ld });
