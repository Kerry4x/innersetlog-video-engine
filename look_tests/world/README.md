# world/: reusable places and things (Claude and Codex build here side by side)
**One file per thing**, for example `world/gate_shechem.js`. Each file exports `build(opts)` and `SPEC`:
```js
import * as THREE from 'three';
import { mat } from './materials.js';
export const SPEC = { name: 'clay jar', role: 'stands on', size: [0.35, 0.55, 0.35], source: 'DIG: storage jars, Iron Age II', by: 'codex' };
export function build({ seed = 1 } = {}) { const g = new THREE.Group(); /* metres; bottom at y = 0; centre at x = z = 0; front faces +z */ return g; }
```
**Rules**
1. Metres. An adult is 1.8 tall. Bottom exactly at y = 0, nothing below it.
2. `role` is one of: stands on, attached to, hangs from, leans on, held by, ground. Whatever is inside the piece must touch what holds it up: nothing floats, nothing passes through anything else.
3. Colours only from `materials.js`. Matte clay look, rounded edges (no knife-sharp boxes), no downloaded models or textures, no particles, no text.
4. Closed shapes: no open ends, no missing backs. Look at it from the front, side, back and above before you call it done.
5. Same `seed`, same result. No `Math.random()`.
6. `source` says TEXT (verse), DIG (archaeology, with the source) or GUESS. Never present a guess as fact.
7. Under 60,000 triangles for a big set piece, 8,000 for a prop. Repeat things with InstancedMesh.
8. Do not edit files you do not own. **Claude owns** `kit/`, the scene pages, `production/`, `library/`, `world/materials.js`. **Codex owns** the files it creates in `world/`.
9. Codex works on the branch `codex/world` and never pushes to `main` or `claude/*`. Claude checks each piece and merges it.
**Check every piece before committing:** `node look_tests/tools/piece.mjs OUT jar_clay` writes a picture (front, side, back, above, beside a 1.8 m person) and measures rules 1, 2, 3 and 7. It must say `ok`. Then look at the picture. Example to copy: `jar_clay.js`. Setup: `cd look_tests && npm install --no-save three@0.170.0`; the tool needs Playwright's Chromium.
