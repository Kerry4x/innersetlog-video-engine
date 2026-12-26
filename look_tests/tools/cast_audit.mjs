#!/usr/bin/env node
// Does anybody still carry something Kerry already had fixed on somebody else (L119)?  node look_tests/tools/cast_audit.mjs   Exit 1 = yes. Add a line to RULES with every correction that is about how people are built.
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/* the casts are read as text: they import three.js, which node does not need here */
const people = []; for (const [f, kind] of [['kit/cast_rehoboam.js', 'robed'], ['kit/cast_modern.js', 'modern']]) for (const l of rd(f).split('\n')) { const m = l.match(/^\s{2}(\w+): \{(.*)/); if (m) people.push({ who: m[1], kind, t: m[2], f }); }
for (const l of rd('modern.html').split('\n')) { const m = l.match(/^\s*\{ \.\.\.LOOK,(.*)/); if (m) people.push({ who: 'modern.html ' + (m[1].match(/name: '(\w+)'/) || [])[1], kind: 'modern', t: m[1], f: 'modern.html' }); }
const RULES = [
  ['L119 loose strand hair', p => p.who !== 'modern.html friend' /* the woman in green stays as she is: Kerry, 26 December */ && /hairStyle: [^,]*'(swept|wavy|long)'/.test(p.t)],
  ['L116 glasses with a strand in front of the ear', p => /glasses:/.test(p.t) && !/tucked: true|crop: true|curl:/.test(p.t)],
  ['L119 bald without a reason', p => /bald: 'shaved'/.test(p.t)],
  ['L117 swollen lower lids (squint above 0.2)', p => (p.t.match(/squint: ([\d.]+)/g) || []).some(q => +q.slice(8) > 0.2)],
  ['L119 beard length that ripples at the collar (narrow head)', p => /headShape: 'narrow'/.test(p.t) && (b => b && +b[1] > -0.01 && +b[1] < 0.05)([...p.t.matchAll(/beardLen: (-?[\d.]+)/g)].pop())],
];
let bad = 0; for (const [n, f] of RULES) { const L = people.filter(f).map(p => p.who); if (L.length) bad++; console.log((L.length ? 'STILL ' : 'ok    ') + n + (L.length ? ': ' + L.join(', ') : '')); }
for (const [n, file, re] of [['L118 crowd in the new build', 'kit/crowd.js', /sculpted: true/], ['L118 people outside in the new build', 'film_shechem.html', /sculpted: true/], ['L118 people in the hall in the new build', 'film_hall.html', /sculpted: true/], ['L115 broken pixels healed outside', 'film_shechem.html', /healPass/], ['L115 broken pixels healed in the hall', 'film_hall.html', /healPass/]]) { const ok = re.test(rd(file)); if (!ok) bad++; console.log((ok ? 'ok    ' : 'STILL missing ') + n); }
console.log(`${people.length} people looked at, ${bad} open`); process.exit(bad ? 1 : 0);
