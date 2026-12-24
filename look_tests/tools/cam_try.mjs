#!/usr/bin/env node
// Try camera angles on a page as quick stills, before anything is rendered.  node look_tests/tools/cam_try.mjs "throne.html?anim=full" OUT cams.json [ss=0.5]
//   cams.json: [{ "id": "low", "t": 3.9, "pos": [x,y,z], "look": [x,y,z], "fov": 35 }, ...]. The page reads window.CAM in setupShot().
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [pg, out, cams, ss = '0.5'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/${pg}&ss=${ss}`, { timeout: 0, waitUntil: 'commit' }); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
let k = 0; for (const c of JSON.parse(fs.readFileSync(cams))) { const t0 = Date.now(), d = await p.evaluate(([c, k]) => { window.CAM = { name: 'try' + k, ...c }; window.RESETCAM && window.RESETCAM(); return window.drawFrame(c.t); }, [c, k++]); fs.writeFileSync(path.join(out, c.id + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(c.id, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
await b.close(); process.exit(0);
