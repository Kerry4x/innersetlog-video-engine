// No paper piece may have opaque pixels touching the border of its own canvas (a clipped hand, a cut-off beard).
//   node look_tests/tools/paper_clipped.mjs [page=paper_v2.html]
// Loads the page, builds every pose card it will use (one POSE per 1/12 s), then reports every card the kit flagged. Exit 1 if any.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PAGE = process.argv[2] || 'paper_v2.html';
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}?ss=1`, { timeout: 0, waitUntil: 'commit' }); await p.waitForFunction(() => window.READY, null, { timeout: 300000 });
const list = await p.evaluate(() => { for (const [a, b] of window.RANGES) for (let i = Math.round(a * 12); i < Math.round(b * 12); i++) window.POSE(i / 12 + 0.001); return window.CLIPPED; });
for (const c of list) console.log('CLIPPED', JSON.stringify(c));
console.log(PAGE, list.length ? `FAIL: ${list.length} piece(s) touch their canvas border` : 'PASS: no piece touches its canvas border');
await b.close(); srv.close(); process.exit(list.length ? 1 : 0);
