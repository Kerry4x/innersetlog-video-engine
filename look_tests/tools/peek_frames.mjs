#!/usr/bin/env node
// Render frames of a page at given times (window.seek/POSE + drawFrame) to PNGs.
//   node look_tests/tools/peek_frames.mjs "<page>?<query>" OUTDIR t1,t2,... [--rs 0.5]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { saveCrowd } from './save_crowd.mjs'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pg, out, times, ...rest] = process.argv.slice(2); const rs = rest.includes('--rs') ? rest[rest.indexOf('--rs') + 1] : null, ss = rest.includes('--ss') ? rest[rest.indexOf('--ss') + 1] : '1';
const [file, qs = ''] = pg.split('?'); const q = new URLSearchParams(qs); if (!q.has('ss')) q.set('ss', ss); if (rs && !q.has('rs')) q.set('rs', rs);
fs.mkdirSync(out, { recursive: true });
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((rq, rs2) => { const f = path.join(ROOT, decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs2.writeHead(404); return rs2.end(); } rs2.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rs2); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
let perr = null; p.on('pageerror', e => { console.log('PAGE ERROR', e.message); perr = e; }); p.on('console', m => { if (m.type() === 'error') console.log('console error', m.text()); });
const t0 = Date.now(); await p.goto(`http://127.0.0.1:${server.address().port}/${file}?${q}`, { timeout: 0, waitUntil: 'commit' }); await Promise.race([p.waitForFunction(() => window.READY, null, { timeout: 1800000 }), new Promise((_, rj) => { const iv = setInterval(() => { if (perr) { clearInterval(iv); rj(perr); } }, 500); })]); console.log('loaded', ((Date.now() - t0) / 1000).toFixed(0) + 's');
for (const t of times.split(',').map(Number)) { const d = await p.evaluate(async t => { if (window.POSE) window.POSE(t); else if (window.seek) window.seek(t); return window.drawFrame(t); }, t); fs.writeFileSync(path.join(out, `t${t.toFixed(2)}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('t', t, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
await saveCrowd(p, ROOT);
b.close().catch(() => {}); setTimeout(() => process.exit(0), 3000);
