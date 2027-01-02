# Two Finished Crowd Characters — `boaz_old` & `naomi_child` (`look_tests/cast_new/antigravity.js`)

- **Branch:** `antigravity/doc` (merged `origin/main` `28ac5bf`, kept `main`'s `world/sky_days.js`)
- **Character module:** [`look_tests/cast_new/antigravity.js`](../../cast_new/antigravity.js) — exports `WHO = ['boaz_old', 'naomi_child']` and `build(who, { THREE, clay, M, lathe })`
- **Proof sheets (rendered through `look_tests/person_test.html?file=antigravity&who=boaz_old,naomi_child`):**
  - **Lineup between our cast + black shapes:** [BOAZ_NAOMI_LINEUP.png](img/BOAZ_NAOMI_LINEUP.png)
  - **Five faces (`quiet`, `sad`, `smug`, `afraid`, `angry`, front & 3/4):** [BOAZ_NAOMI_FACES.png](img/BOAZ_NAOMI_FACES.png)
  - **Four sides, zoomed close-ups & walking:** [BOAZ_NAOMI_SIDES_CLOSE.png](img/BOAZ_NAOMI_SIDES_CLOSE.png)

---

## All 5 Review Points Fixed for `boaz_old` & `naomi_child`

1. **Zero polygon corners on heads:** Both skulls use dense `64 × 64` Catmull-Rom `SplineCurve` lathes + `smoothSeams()` — silky-smooth silhouette against the sky from every angle.
2. **One continuous skin from shoulder to cuff (zero plugged-on shoulder balls):** Replaced separate cylinder/sphere arm parts with `buildContinuousArm()` — a single smooth 3D spline-swept tubular sleeve that flares softly into the torso shoulder and runs continuously across the elbow bend to the cuff, mounting genuine kit hands (`kit/claychar.js`).
3. **Weighted, pleated woven clothes with real grain (no smooth cones):** Both garments use `knit()` woven wool/linen bump + `buildWeightedGarment()` (6–7 broad vertical drape falls deepening toward a thick rolled hem rim, subtle waist blousing above the belt, and dynamic front-hem kick over the advancing foot during `stride()`).
4. **Five unmistakable faces (`quiet`, `sad`, `smug`, `afraid`, `angry`):**
   - `naomi_child` uses a dynamic 3D curved clay mouth (`TubeGeometry` rebuilt per expression) + asymmetrical smug brow lift + flush angry brows so all 5 expressions read at a glance.
   - `boaz_old` pairs his continuous sculpted white hair-fringe (single curved clay ridge, not separate balls) with expressive brows, moustache lift on `smug`, and open dark mouth on `afraid`.
5. **Genuine kit hands & feet (`MAKING_STANDARD.md` #7):** Both characters use real `kit/claychar.js` hands and `kit/feet.js` (`sandalFoot`) scaled to their stature, grounded cleanly on `y = 0`, with zero belt or sleeve clipping.

---

## Honest Line Per Person (What Is Still Weak)

- **`boaz_old`:** His upper hunched mantle meets the lower robe cleanly at the back, though from a tight side angle (`50.png`) the lower edge of the mantle sits slightly crisp over the hip transition — softening that overlap by a centimetre would make the wool hang even more heavily.
- **`naomi_child`:** Her hair curls read warmly and cohesively in silhouette, though at very close zoom (`51.png`) the individual spherical curl lobes on her crown still show a faint crease where they meet the base cap.
