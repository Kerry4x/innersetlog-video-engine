# Found Models & Animal Study (`look_tests/found/SOURCES.md`)

Policy (`look_tests/doc/BOARD.md`): only **CC0 / Public Domain** assets may enter this repository, always stripped of original materials and rebuilt/matched to `world/materials.js`, real metres, bottom at `y = 0`, under 60k tris and 3 MB. For animals, our strategy (Topic T1) is **clay-first**: build every animal in our own sculpted clay with clean articulated joints, using public-domain/CC0 references solely to verify proportions in head lengths and walk leg-order.

## F01 — Horse (done for Rehoboam chariot flee, 1 Kings 12:18)

- **Archaeological / historical context:** Ancient Near Eastern / Iron Age chariot horses (e.g. Egyptian New Kingdom & Assyrian/Levantine reliefs; osteological Eastern/Byzantine studies) were smaller and more compact than modern warmbloods — typically ~135–145 cm at the withers (13.3–14.2 hh). Target rider back height here: **1.42–1.48 m** (matches our 1.8 m adult cast).
- **Proportions in head lengths (`H ≈ 0.56 m`, poll to muzzle tip):**
  - Withers height (ground → top of shoulder ridge): **2.55 H** (`~1.43 m`)
  - Back / saddle seat height: **2.50 H** (`~1.40 m`) — crest of croup slightly higher/rounded
  - Body length (point of shoulder → buttock): **2.60 H** (`~1.46 m`) — compact square frame
  - Chest / barrel depth (withers → girth bottom): **1.02 H** (`~0.57 m`)
  - Leg clearance (elbow/belly → ground): **1.53 H** (`~0.86 m`) — real length, never stubby pony legs
  - Neck length (withers → poll): **1.05 H** (`~0.59 m`), thick muscular base tapering cleanly to throatlatch
  - Foreleg vs hindleg joint direction:
    - **Foreleg:** shoulder slopes down-forward → upper arm angles back → vertical forearm → **carpus/knee bends BACKWARD** → cannon bone → forward-angled pastern → hoof flat at `y = 0`.
    - **Hindleg:** wide muscular haunch/croup → femur angles forward-down → gaskin angles back-down → **hock points BACK & bends FORWARD** → vertical cannon bone → forward-angled pastern → hoof flat at `y = 0`.
- **4-beat walk leg order (0 → 1 phase):**
  - `Left Hind (0.00)` → `Left Fore (0.25)` → `Right Hind (0.50)` → `Right Fore (0.75)`
- **Audited CC0 references (used for proportion/silhouette study only, NOT imported raw):**
  - `https://polyhaven.com/a/horse_statue_01` — Author: Poly Haven; Licence: **CC0 1.0**; Checked: 2026-12-24 (22,388 tris, decorative scan — proportion check only, not used raw).
  - `https://polyhaven.com/a/horse_head` — Author: Poly Haven; Licence: **CC0 1.0**; Checked: 2026-12-24 (12,068 tris, bust scan — muzzle/cheek/jowl taper study only).

## Remaining Animals (to be studied in full F01 / F03 pass)
- **Donkey:** pending (target ~1.0–1.15 m withers, longer ears, flatter croup, finer hooves; same 4-beat walk order).
- **Ox:** pending (must fit a yoke pair for Codex's `cart_ox.js`; target ~1.25–1.35 m withers, heavy dewlap & shoulders).
- **Camel:** pending (dromedary, single hump, long curved neck, padded feet, pacing gait — ipsilateral legs move together).
- **Sheep:** pending (3 seeded variations, chunky wool mass hiding upper legs just like the paper lamb rule).
- **Dove & Big Fish:** pending (Jonah & Noah).
