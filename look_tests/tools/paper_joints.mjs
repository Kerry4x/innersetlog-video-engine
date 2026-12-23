#!/usr/bin/env node
// Lamb joint check (L55): every leg must come out of the body, at least a third of it hidden under wool drawn over it.
//   node look_tests/tools/paper_joints.mjs      measures kit/paper_puppet.js (must pass) AND the old lamb of paper.html (must fail), exit 1 otherwise.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = http.createServer((rq, rs) => { const u = rq.url.split('?')[0]; if (u === '/') { rs.writeHead(200, { 'Content-Type': 'text/html' }); return rs.end('<!doctype html><body></body>'); } const f = path.join(ROOT, u); if (!fs.existsSync(f)) { rs.writeHead(404); return rs.end(); } rs.writeHead(200, { 'Content-Type': 'text/javascript' }); fs.createReadStream(f).pipe(rs); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const old = fs.readFileSync(path.join(ROOT, 'paper.html'), 'utf8');
const grab = name => old.split('\n').filter(l => l.startsWith(`const ${name} = `)).join('\n'); /* the old helpers and the old lamb, exactly as that page draws them */
const oldSrc = ['path', 'fill', 'ell'].map(grab).join('\n') + '\n' + old.slice(old.indexOf('const sheep = '), old.indexOf('const flock = []'));
const b = await chromium.launch(); const p = await b.newPage(); await p.goto(`http://127.0.0.1:${server.address().port}/`);
const r = await p.evaluate(async src => {
  const { paperKit } = await import('/kit/paper_puppet.js'); const K = paperKit({}, {});
  const now = []; for (const kind of ['stand', 'shock', 'eat', 'eat2', 'held', 'heldShock', 'heldSleepy', 'sleep']) now.push(...K.lambJoints(kind));
  /* old lamb: record every fill / ellipse call as one layer, in draw order */
  const calls = []; const rec = new Proxy({}, { get: (_, k) => k === 'fill' ? () => {} : () => {}, set: () => true });
  const sheep = new Function(src.replace(/^const fill = .*$/m, 'const fill = (g, c, pts) => __calls.push({ c, g: x => { path(x, pts); x.fill(); } });').replace(/^const ell = .*$/m, 'const ell = (g, c, x, y, rx, ry, rot = 0) => __calls.push({ c, g: q => { q.beginPath(); q.ellipse(x, y, rx, ry, rot, 0, 6.283); q.fill(); } });') .replace(/^/, 'const __calls = arguments[0];\n') + '\nreturn sheep;')(calls);
  sheep(rec, 340, 280);
  /* canvas y is down here; flip so coveredFraction (y up) draws it upright */
  const layers = calls.map((c, i) => ({ id: c.c === '#f4efe6' ? 'wool' : (c.c === '#3a2d26' && i >= 5 && i < 9) ? 'leg' + (i - 5) : 'other' + i, draw: x => { x.translate(0, 280); x.scale(1, -1); c.g(x); } }));
  const was = layers.filter(l => l.id.startsWith('leg')).map(l => ({ id: `old paper.html lamb: ${l.id}`, hidden: K.coveredFraction(layers, l.id, ['wool'], [0, 0, 340, 280]), min: 0.33 }));
  return { now, was }; }, oldSrc);
for (const j of [...r.now, ...r.was]) console.log(`${j.hidden >= j.min ? 'pass' : 'FAIL'}  ${(j.hidden * 100).toFixed(0).padStart(3)}% hidden  ${j.id}`);
const ok = r.now.every(j => j.hidden >= j.min), oldFails = r.was.length === 4 && r.was.every(j => j.hidden < j.min);
console.log(`new lamb: ${ok ? 'PASS' : 'FAIL'}; old lamb caught by the check: ${oldFails ? 'yes' : 'NO'}`);
await b.close(); server.close(); process.exit(ok && oldFails ? 0 : 1);
