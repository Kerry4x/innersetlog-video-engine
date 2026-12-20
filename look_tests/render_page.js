// Render every frame of a page that exposes READY / DURATION / drawFrame(t) (no frame reuse): node look_tests/render_page.js "palace.html?ss=2" outDir [fps=24] [startIndex=0]
// Frames are written as f%04d.png with a global index (startIndex + i), resumable (existing frames are skipped).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname, PAGE = process.argv[2], OUT = path.resolve(process.argv[3]), FPS = +(process.argv[4] || 24), START = +(process.argv[5] || 0);
const s = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.goto(`http://127.0.0.1:${s.address().port}/${PAGE}`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
  const n = Math.round((await p.evaluate(() => window.DURATION)) * FPS);
  for (let i = 0; i < n; i++) { const f = path.join(OUT, `f${String(START + i).padStart(4, '0')}.png`); if (fs.existsSync(f)) continue;
    const d = await p.evaluate(t => window.drawFrame(t), i / FPS); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log('frame', START + i); }
  await b.close(); s.close(); console.log('done', n, 'frames'); });
