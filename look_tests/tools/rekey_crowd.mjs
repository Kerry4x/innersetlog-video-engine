#!/usr/bin/env node
// After a kit edit that PROVABLY does not change a baked person (bake one person again and cmp the two files first!): give the saved people their new names instead of baking all of them again.
// node tools/rekey_crowd.mjs <page?query> <kit file, e.g. cloth> <its old text> [<next kit file> <its old text> ...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [pg, ...pairs] = process.argv.slice(2), SWAP = []; for (let i = 0; i < pairs.length; i += 2) SWAP.push([fs.readFileSync(path.join(ROOT, 'kit', pairs[i] + '.js'), 'utf8'), fs.readFileSync(pairs[i + 1], 'utf8')]);
const T = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
let crowd = fs.readFileSync(path.join(ROOT, 'kit/crowd.js'), 'utf8'), hits = 0;
/* every name is print(src + ...): the page asks for the OLD name and tells us both */
crowd = crowd.replace(/crowd_\$\{print\(src \+/g, () => { hits++; return 'crowd_${__two(print, src, '; }).replace(/\)\}\.bin`/g, ')}.bin`');
if (hits !== 2) { console.log('crowd.js names its files in a new way, look first'); process.exit(1); }
crowd = `const __S = ${JSON.stringify(SWAP)}; const __two = (print, src, x) => { let was = src; for (const [n, o] of __S) { if (!was.includes(n)) throw new Error('kit text not found'); was = was.split(n).join(o); } const o = print(was + x), n = print(src + x); (window.__names ||= []).push([o, n]); return o; };\n` + crowd;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u); if (u === '/kit/crowd.js') { r.writeHead(200, { 'Content-Type': T['.js'] }); return r.end(crowd); } if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('PAGE ERROR', e.message); process.exit(1); });
await p.goto(`http://127.0.0.1:${srv.address().port}/${pg}`, { timeout: 0, waitUntil: 'commit' }); while (!(await p.evaluate(() => window.READY === true))) await new Promise(r => setTimeout(r, 500));
let ok = 0; for (const [o, n] of await p.evaluate(() => window.__names || [])) { const a = path.join(ROOT, 'cache', `crowd_${o}.bin`), c = path.join(ROOT, 'cache', `crowd_${n}.bin`); if (!fs.existsSync(a)) { console.log('not saved before:', o); continue; } if (!fs.existsSync(c)) fs.linkSync(a, c); ok++; } console.log(ok, 'people renamed'); await b.close(); process.exit(0);
