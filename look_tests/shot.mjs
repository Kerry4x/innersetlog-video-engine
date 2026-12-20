#!/usr/bin/env node
// Render modern_sets shots to PNG:  node look_tests/shot.mjs OUTDIR SS shot[,shot...] [extraQuery]
// (shot ids: cafe_ws cafe_ms_him cafe_ins_cups apt_ms apt_cu phone_feed phone_dark phone_message)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [out, ss = '1', shots = '', extra = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const SET = { cafe: 'cafe', apt: 'apartment', phone: 'phone' };
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((rq, rs) => { const f = path.join(ROOT, decodeURIComponent(rq.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end(); } rs.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rs); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all(shots.split(',').map(async (sh) => { const t0 = Date.now(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); page.on('pageerror', e => console.log('PAGE ERROR', sh, e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/modern_sets.html?set=${SET[sh.split('_')[0]]}&shot=${sh}&ss=${ss}${extra ? '&' + extra : ''}`); await page.waitForFunction(() => window.READY, null, { timeout: 1800000 });
  const d = await page.evaluate(() => window.drawFrame(0)); fs.writeFileSync(path.join(out, `${sh}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log(sh, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await page.close(); }));
await browser.close(); server.close();
