// node look_tests/tools/probe.mjs "<page>?<q>" "<js expression returning JSON>"
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pg, expr] = process.argv.slice(2); const MIME = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
const server = http.createServer((rq, rs) => { const f = path.join(ROOT, decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end(); } rs.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rs); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/${pg}`, { timeout: 0, waitUntil: 'commit' }); await p.waitForFunction(() => window.READY, null, { timeout: 900000 });
console.log(JSON.stringify(await p.evaluate(new Function('return (' + expr + ')')), null, 0)); await b.close(); server.close();
