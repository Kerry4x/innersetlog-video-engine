#!/usr/bin/env node
// The production gate (library/PRODUCTION_LOOP.md): every scene passes it before Kerry sees it.
//
//   node look_tests/gate.mjs "<page>?<query>" [--out DIR] [--fps 2] [--ss 1] [--no-flicker] [--no-acting] [--times 1.5,3,9] [--max N]
//
// Serves look_tests over a local http server, loads the page headless (SwiftShader), reads window.SCENE(), samples times (every 1/fps s inside a shot,
// plus each shot's first frame, midpoint and last frame), and for each sample calls window.seek(t), runs the checks (kit/gate.js) and renders the frame.
// Writes DIR/gate_report.json (per check: pass/fail, worst value, frames and objects involved), DIR/evidence.jpg (contact sheet of the sampled frames,
// failing frames outlined red and labelled, plus 4x zoom crops at every failure location) and DIR/crops/*.jpg. Exit code 0 = all pass, 1 = any fail.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { saveCrowd } from './tools/save_crowd.mjs'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.dirname(fileURLToPath(import.meta.url));

/* ---------------- args ---------------- */
const argv = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2); if (['no-flicker', 'no-acting', 'no-crops'].includes(k)) opt[k] = true; else opt[k] = argv[++i]; } else pos.push(a); }
if (!pos.length) { console.error('usage: node look_tests/gate.mjs "<page>?<query>" [--out DIR] [--fps 2] [--ss 1] [--times a,b,c] [--max N] [--no-flicker] [--no-acting]'); process.exit(2); }
const [pageFile, queryRaw = ''] = pos[0].split('?'), FPS = +(opt.fps || 2), SS = opt.ss || '1';
const q = new URLSearchParams(queryRaw); if (!q.has('ss')) q.set('ss', SS);
const pageName = path.basename(pageFile, '.html') + (queryRaw ? '_' + queryRaw.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') : '');
const OUT = path.resolve(opt.out || `/tmp/claude-0/s/121443400068/scratchpad/gate/${pageName}`); fs.mkdirSync(path.join(OUT, 'crops'), { recursive: true });

/* ---------------- serve + launch ---------------- */
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((rq, rs) => { const f = path.join(ROOT, decodeURIComponent(rq.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end(); } rs.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rs); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); let pageErrors = [];
page.on('pageerror', e => { pageErrors.push(e.message); console.log('PAGE ERROR', e.message); });
const t00 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t00) / 1000).toFixed(0)}s]`, ...a);
await page.goto(`http://127.0.0.1:${server.address().port}/${pageFile}?${q}`, { timeout: 0, waitUntil: 'commit' }); await page.waitForFunction(() => window.READY, null, { timeout: 1800000 }); await saveCrowd(page, ROOT);
if (!(await page.evaluate(() => !!window.GATE && !!window.SCENE && !!window.seek))) { console.error(`${pageFile} does not expose window.SCENE / window.seek / window.GATE (see library/PRODUCTION_LOOP.md "Scene API")`); process.exit(2); }
const meta = await page.evaluate(() => window.GATE.meta()); log(`loaded ${meta.name} (${meta.kind}), ${meta.shots.length} shots, duration ${meta.duration}s`);

/* ---------------- sampling ---------------- */
const r3 = v => Math.round(v * 1000) / 1000, grid = v => Math.round(v * 24) / 24; let times = [], mids = new Map();
if (opt.times) times = opt.times.split(',').map(Number);
else if (!meta.shots.length || !meta.duration) times = [0];
else { const S = new Set(); const step = 1 / FPS;
  meta.shots.forEach((s, i) => { const first = r3(s.t0), last = r3(Math.max(s.t0, s.t1 - 1 / 24)), mid = r3(grid((s.t0 + s.t1) / 2 - 1 / 24)); S.add(first); S.add(last); S.add(mid); mids.set(mid, i);
    for (let t = Math.ceil(s.t0 * FPS) / FPS; t < s.t1 - 1e-6; t += step) S.add(r3(t)); });
  times = [...S].sort((a, b) => a - b); }
if (opt.max) times = times.slice(0, +opt.max);
log(`${times.length} sample times`);

/* ---------------- run ---------------- */
const frames = [], all = []; const crops = [];
for (let i = 0; i < times.length; i++) { const t = times[i]; let r;
  try { r = await page.evaluate(([t, c]) => window.GATE.run(t, { crops: c }), [t, !opt['no-crops']]); } catch (e) { log(`t=${t} FAILED TO RUN: ${e.message.split('\n')[0]}`); frames.push({ t, error: e.message.split('\n')[0] }); continue; }
  const fails = r.rows.filter(x => x.fail && !x.warn); frames.push({ t, shot: r.shot, ms: r.ms, thumb: r.thumb, fails: fails.map(x => ({ check: x.check, key: x.key, value: x.value, unit: x.unit })), na: r.na, stats: r.stats });
  for (const x of r.rows) all.push({ ...x, t, shot: r.shot }); for (const c of r.crops || []) crops.push({ ...c, t, shot: r.shot, allowed: undefined }); if (r.allowed?.length) frames[frames.length - 1].allowed = r.allowed;
  log(`t=${t} [${r.shot}] ${r.ms}ms ${fails.length ? 'FAIL ' + [...new Set(fails.map(f => f.check))].join(',') : 'ok'}  (${i + 1}/${times.length})`);
}

/* G8: flicker inside a shot: three consecutive frames (1/24 s apart) at each shot's midpoint */
const g8 = [];
if (!opt['no-flicker'] && meta.duration && !opt.times) for (const [tm, si] of mids) { const L = [frames.find(f => f.t === tm)?.stats?.mean]; const ok = L[0] != null;
  for (const k of [1, 2]) { const r = await page.evaluate(t => window.GATE.lum(t), r3(tm + k / 24)); L.push(r.mean); }
  if (!ok) continue; const d = Math.max(Math.abs(L[1] - L[0]), Math.abs(L[2] - L[1])), s = meta.shots[si];
  const row = { check: 'G8', key: `${s.name}: luminance across 3 frames`, value: +d.toFixed(4), limit: 0.03, unit: 'luma', sev: +(d / 0.03).toFixed(3), fail: d > 0.03, warn: false, note: L.map(v => v.toFixed(3)).join(' ') }; all.push({ ...row, t: tm, shot: s.name }); g8.push(row);
  if (row.fail) log(`G8 flicker in ${s.name}: ${row.value}`); }

/* G12: acting per voiceover line (report only) */
if (!opt['no-acting'] && meta.lines.length && meta.duration) { for (let i = 0; i < meta.lines.length; i++) { const r = await page.evaluate(i => window.GATE.acting(i), i); if (!r) continue; for (const x of r.rows) all.push({ ...x, t: r.t0, shot: 'line ' + i }); } log(`acting: ${meta.lines.length} lines`); }

/* ---------------- report ---------------- */
const CHECKS = { G1: 'interpenetration', G2: 'attachment', G3: 'floating / contact', G4: 'scale', G5: 'framing', G6: 'face light', G7: 'empty / broken frames', G8: 'flicker in a shot', G9: 'gaze / aim', G9b: 'natural eyes (no rolled eyes)', G10: 'garments', G11: 'camera inside geometry', G12: 'acting per line (warn only)', G13: 'closed lids', G14: 'no particles / bright specks', G15: 'grip anatomy', G16: 'mouth (opening inside the lips)' };
const summary = {}; let anyFail = !frames.length || frames.some(f => f.error); /* L95: a moment that crashed or was cut off is a FAIL, never a pass */
for (const id of Object.keys(CHECKS)) { const rows = all.filter(r => r.check === id), f = rows.filter(r => r.fail), hard = f.filter(r => !r.warn);
  if (!rows.length) { summary[id] = { name: CHECKS[id], status: 'n/a (no data declared)' }; continue; }
  const worst = [...rows].sort((a, b) => b.sev - a.sev)[0], status = hard.length ? 'FAIL' : f.length ? 'warn' : 'pass'; if (hard.length) anyFail = true;
  const byKey = {}; for (const r of f) (byKey[r.key] ||= { key: r.key, frames: [], worst: 0, unit: r.unit, limit: r.limit, note: r.note }).frames.push(r.t); for (const k of Object.values(byKey)) { const rs = f.filter(r => r.key === k.key); const w = rs.sort((a, b) => b.sev - a.sev)[0]; k.worst = w.value; k.worstAt = w.t; k.frames = [...new Set(k.frames)]; }
  summary[id] = { name: CHECKS[id], status, worst: { key: worst.key, value: worst.value, unit: worst.unit, limit: worst.limit, t: worst.t, shot: worst.shot }, checked: rows.length, failingRows: f.length, failingFrames: [...new Set(f.map(r => r.t))].length, failures: Object.values(byKey).sort((a, b) => b.frames.length - a.frames.length).slice(0, 40) }; }
if (meta.kind === '3d' && !all.some(r => ['G1', 'G2', 'G3', 'G5'].includes(r.check))) { anyFail = true; summary.G1 = { name: CHECKS.G1, status: 'FAIL', failures: [{ key: 'the page declared nobody and nothing to check (window.SCENE is empty): nothing was measured', frames: [], worst: 0, limit: 0 }], checked: 0 }; console.log('NOTHING DECLARED: this is a FAIL, not a pass (L113)'); }
const allowances = [...(meta.allowances || []), ...[...new Map(frames.flatMap(f => f.allowed || []).map(a => [a.key, a])).values()]];
const report = { page: pos[0], url: `${pageFile}?${q}`, kind: meta.kind, fps: FPS, ss: +q.get('ss'), samples: times.length, pass: !anyFail, ranFully: !frames.some(f => f.error), seconds: Math.round((Date.now() - t00) / 1000), pageErrors, summary, allowances,
  frames: frames.map(f => ({ t: f.t, shot: f.shot, ms: f.ms, error: f.error, fails: f.fails, stats: f.stats })) };
fs.writeFileSync(path.join(OUT, 'gate_report.json'), JSON.stringify(report, null, 1));

/* ---------------- evidence sheet (composed in the browser: no native image libraries needed) ---------------- */
const pickedUniq = []; const cnt = {}; for (const c of crops.sort((a, b) => b.sev - a.sev)) { const k = c.check + c.key; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] <= 2 && pickedUniq.length < 24) pickedUniq.push(c); }
pickedUniq.forEach((c, i) => fs.writeFileSync(path.join(OUT, 'crops', `${String(i).padStart(2, '0')}_t${c.t}_${c.check}.jpg`), Buffer.from(c.img.split(',')[1], 'base64')));
const sheet = await browser.newPage({ viewport: { width: 800, height: 600 } }); await sheet.setContent('<canvas id=c></canvas>');
const dataURL = await sheet.evaluate(async ({ frames, crops, title }) => {
  const load = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
  const ok = frames.filter(f => f.thumb), n = ok.length, cw = n <= 24 ? 216 : n <= 60 ? 162 : 120, ch = Math.round(cw * 16 / 9), cols = Math.min(n, n <= 24 ? 8 : n <= 60 ? 12 : 16), rows = Math.ceil(n / cols), lab = 16, pad = 4;
  const crop = 384, ccols = Math.max(cols * cw / (crop + pad) | 0, 1), crows = Math.ceil(crops.length / Math.max(1, ccols));
  const W = Math.max(cols * (cw + pad), 800), Hh = 30 + rows * (ch + lab + pad) + (crops.length ? 30 + crows * (crop + 34 + pad) : 0);
  const c = document.getElementById('c'); c.width = W; c.height = Hh; const g = c.getContext('2d'); g.fillStyle = '#16161a'; g.fillRect(0, 0, W, Hh); g.font = 'bold 15px sans-serif'; g.fillStyle = '#eee'; g.fillText(title, 8, 20);
  for (let i = 0; i < n; i++) { const f = ok[i], x = (i % cols) * (cw + pad), y = 30 + Math.floor(i / cols) * (ch + lab + pad), im = await load(f.thumb); if (im) g.drawImage(im, x, y + lab, cw, ch);
    const bad = f.fails.length > 0; g.fillStyle = bad ? '#7a1010' : '#222'; g.fillRect(x, y, cw, lab); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(`${f.t}s ${f.shot || ''}`.slice(0, Math.floor(cw / 6)), x + 3, y + 12);
    if (bad) { g.strokeStyle = '#ff2020'; g.lineWidth = 4; g.strokeRect(x + 2, y + lab + 2, cw - 4, ch - 4); const seen = [...new Set(f.fails.map(q => q.check + ' ' + (q.unit === 'px' || q.unit === 'm' ? Math.round(q.value * (q.unit === 'm' ? 1000 : 1)) + (q.unit === 'm' ? 'mm' : 'px') : q.value)))].slice(0, 4);
      g.font = 'bold 12px sans-serif'; seen.forEach((s, k) => { g.fillStyle = 'rgba(160,0,0,0.88)'; const w = g.measureText(s).width + 8; g.fillRect(x + 4, y + lab + 4 + k * 16, w, 15); g.fillStyle = '#fff'; g.fillText(s, x + 8, y + lab + 16 + k * 16); }); } }
  if (crops.length) { const y0 = 30 + rows * (ch + lab + pad); g.fillStyle = '#eee'; g.font = 'bold 15px sans-serif'; g.fillText('Zoom 4x at the failure locations (red ring = the measured point)', 8, y0 + 20);
    for (let i = 0; i < crops.length; i++) { const cr = crops[i], x = (i % ccols) * (crop + pad), y = y0 + 30 + Math.floor(i / ccols) * (crop + 34 + pad), im = await load(cr.img); if (im) g.drawImage(im, x, y, crop, crop);
      g.fillStyle = '#222'; g.fillRect(x, y + crop, crop, 30); g.fillStyle = '#ffb0b0'; g.font = '12px sans-serif'; g.fillText(`t=${cr.t}s ${cr.check} ${cr.value}${cr.unit}`, x + 4, y + crop + 12); g.fillStyle = '#ddd'; g.fillText(cr.key.slice(0, 62), x + 4, y + crop + 25); } }
  return c.toDataURL('image/jpeg', 0.82); },
  { frames, crops: pickedUniq.map(({ check, key, value, unit, t, img }) => ({ check, key, value, unit, t, img })), title: `GATE ${pos[0]}  (${times.length} frames, ${anyFail ? 'FAIL' : 'PASS'})` });
fs.writeFileSync(path.join(OUT, 'evidence.jpg'), Buffer.from(dataURL.split(',')[1], 'base64'));

/* ---------------- console summary ---------------- */
console.log(`\nGATE ${pos[0]}  samples ${times.length}  ${report.seconds}s  ->  ${anyFail ? 'FAIL' : 'PASS'}\n`);
console.log('check'.padEnd(6) + 'name'.padEnd(28) + 'status'.padEnd(10) + 'worst');
for (const [id, s] of Object.entries(summary)) { const w = s.worst ? `${s.worst.key.slice(0, 60)} = ${s.worst.value}${s.worst.unit} @${s.worst.t}s${s.failingFrames ? `  (${s.failingFrames} frames fail)` : ''}` : ''; console.log(id.padEnd(6) + s.name.padEnd(28) + String(s.status).padEnd(10) + w); }
console.log(`\nreport   ${path.join(OUT, 'gate_report.json')}\nevidence ${path.join(OUT, 'evidence.jpg')}`);
await browser.close(); server.close(); process.exit(anyFail ? 1 : 0);
