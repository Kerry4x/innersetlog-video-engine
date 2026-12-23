// Pack the throne room into one self-contained, interactive HTML file (no server, no internet needed):
//   node look_tests/build_viewer.mjs  ->  production/david/throne_viewer.html
// three.js, the character kit and the voiceover are all inlined. Opens in explore mode with the full throne-room timeline.
import { build } from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(DIR, '..');
const html = fs.readFileSync(path.join(DIR, 'throne.html'), 'utf8');
const src = html.split('<script type="module">')[1].split('</script>')[0].replaceAll('location.search', '(window.__SEARCH ?? location.search)');
const entry = path.join(DIR, '.viewer_entry.js'); fs.writeFileSync(entry, src);
try {
  const r = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, absWorkingDir: DIR, logLevel: 'warning' });
  const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const mp3 = fs.readFileSync(path.join(ROOT, 'assets/voice/david_vo.mp3')).toString('base64');
  const out = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Throne room viewer</title>
<style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style></head>
<body><canvas id="out" width="1080" height="1920"></canvas>
<script>window.__SEARCH = '?anim=full&explore&ss=1&shot=ws'; window.__AUDIO_SRC = 'data:audio/mpeg;base64,${mp3}';</script>
<script type="module">${js}</script></body></html>`;
  const dst = path.join(ROOT, 'production/david/throne_viewer.html'); fs.writeFileSync(dst, out);
  /* a readable copy for editing: names and layout kept, three.js from a CDN (needs internet), no voiceover */
  const r2 = await build({ entryPoints: [entry], bundle: true, minify: false, format: 'esm', target: 'es2020', write: false, absWorkingDir: DIR, logLevel: 'warning', external: ['three', 'three/*'] });
  const js2 = r2.outputFiles[0].text.replaceAll('</script', '<\\/script'), cdn = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
  const out2 = `<!doctype html>
<!-- Throne room, editable copy. Opens in explore mode. three.js r170 loads from the CDN below; all scene code is in the module script. -->
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Throne room (editable)</title>
<script type="importmap">{ "imports": { "three": "${cdn}build/three.module.js", "three/addons/": "${cdn}examples/jsm/" } }</script>
<style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style></head>
<body><canvas id="out" width="1080" height="1920"></canvas>
<script>window.__SEARCH = '?anim=full&explore&ss=1&shot=ws';</script>
<script type="module">
${js2}</script></body></html>`;
  fs.writeFileSync(path.join(ROOT, 'production/david/throne_editable.html'), out2); console.log('wrote throne_editable.html', (out2.length / 1e3).toFixed(0) + ' KB');
  console.log('wrote', dst, (out.length / 1e6).toFixed(1) + ' MB');
} finally { fs.rmSync(entry, { force: true }); }
