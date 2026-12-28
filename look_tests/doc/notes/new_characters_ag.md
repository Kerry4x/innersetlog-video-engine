# New Characters — Designed Freely from an Empty Page (`look_tests/cast_new/antigravity.js`)

- **Branch:** `antigravity/doc` (merged `origin/main` `114f9f4`, compliant with `library/MAKING_STANDARD.md` — **every character's hands come from `kit/claychar.js` and every character's feet/sandals come from `kit/feet.js`**)
- **Character module:** [`look_tests/cast_new/antigravity.js`](../../cast_new/antigravity.js) — exports `WHO` and `build(who, { THREE, clay, M, lathe })` (free custom skulls, faces, hair, builds, and clothes; genuine kit hands & feet scaled to each character)
- **Proof sheets (rendered through `look_tests/person_test.html?file=antigravity`):**
  - **All 6 proposals between ours + black shapes:** [NEW_CHARS_ALL6_LINEUP.png](img/NEW_CHARS_ALL6_LINEUP.png)
  - **Top 3 (`miriam`, `tamar`, `boaz_old`) between ours + black shapes:** [NEW_CHARS_TOP3_LINEUP.png](img/NEW_CHARS_TOP3_LINEUP.png)
  - **Top 3 five faces (`quiet`, `sad`, `smug`, `afraid`, `angry`, front + 3/4):** [NEW_CHARS_TOP3_FACES.png](img/NEW_CHARS_TOP3_FACES.png)
  - **Top 3 all 4 sides + walking:** [NEW_CHARS_TOP3_SIDES_WALK.png](img/NEW_CHARS_TOP3_SIDES_WALK.png)

---

## Six Free Proposals (Built from Scratch)

| # | Name | Status | One-Sentence Pitch & Silhouette Contrast |
|---|---|---|---|
| 1 | **`miriam`** | **Top 3 Finished** | The first mother before Solomon (1 Kings 3:16–28): tall, slender teardrop gown (`1.76 m`), high-cheekbone diamond/oval skull, straight delicate nose, almond-tilted eyes, and a linen shawl & headband over sleek side-parted hair. |
| 2 | **`tamar`** | **Top 3 Finished** | The second mother before Solomon (same street, same age, unmistakably a different person): shorter, sturdy pear dress (`1.58 m`), wide round-cheeked skull, soft button nose, larger round eyes, and a big low coiled bun wrapped in a thick teal headband. |
| 3 | **`boaz_old`** | **Top 3 Finished** | A very old townsman bent like a question mark (`1.60 m` stooped): forward-hunched wool mantle, tall rectangular weathered skull, prominent hooked nose, large low-set ears, organic white side-tufts, and a massive integrated drop-beard. |
| 4 | **`gideon_wide`** | Proposal | A door-wide blacksmith/porter (`1.84 m`): broad inverted-trapezoid torso, lantern jaw, upturned snub nose, tiny high-set ears, bare muscular forearms, and leather smith's apron. |
| 5 | **`naomi_child`** | Proposal | A small street child (`1.18 m`): oversized round-cheeked head (~1:3.2 ratio), wild tufted clay curls, huge curious wide-set eyes, and a short belted tunic. |
| 6 | **`ezra_reed`** | Proposal | A reed-thin tall scribe (`1.92 m`): deliberately small narrow skull (inverting the big-head convention), long thin aquiline nose, twin wispy side-tufts, and long narrow sleeves. |

---

## Honest Line Per Person (What Is Still Weak)

- **`miriam`:** Her draped shawl ends in a clean horizontal hem at the waist; adding a slight asymmetric diagonal front fold over one shoulder would make the fabric read even more hand-sculpted.
- **`tamar`:** Her three rounded forehead curls above the brows still read slightly geometric up close — blending them into one continuous scalloped clay fringe would soften the hairline.
- **`boaz_old`:** His upper hunched mantle meets the lower robe cleanly at the rope belt, though in extreme side walking (`62`) the front robe hem is still rigid rather than kicking out slightly over his advancing sandal.
- **`gideon_wide` (proposal):** His leather apron is currently a flat bevel-free slab (`BoxGeometry`); if promoted to a full character it should be curved around the torso with a tapered lathe or bent strip.
- **`naomi_child` (proposal):** Her bare knees and sleeves are simple clay tubes without elbow/knee dimples; adding tiny tunic-hem bounce during stride would make her feel even livelier.
- **`ezra_reed` (proposal):** Because his skull is intentionally narrow, his eyes sit closer together than the rest of the cast, so close-up emotional reads (`sad`, `afraid`) need slightly larger brow travel than a wide-headed character.

---

## What We Tried & What the Kit Should Learn

- **What we tried that our cast does not have:** We broke out of the single-lathe egg skull and single wedge-nose formula by building six genuinely different skull/body/nose/ear geometries from scratch — including a forward-set neck and hunched question-mark torso (`boaz_old`), contrasting almond vs. round eye proportions and straight vs. button vs. hooked noses (`miriam`, `tamar`, `boaz_old`), an articulated 3-piece curved clay mouth that actually shifts between grief, smugness, and fear without painting lines, and extreme height/width silhouettes (`gideon_wide`, `naomi_child`, `ezra_reed`).
- **What the kit should learn from it:** Give `buildCharacter` independent **skull-shape + nose-archetype + neck-offset** recipes (not just width/length sliders on one egg and one wedge) and a **3-segment curved clay lip rig** for unbearded faces, so two women of the same age on the same street (`miriam` and `tamar`) or an elderly townsman (`boaz_old`) read as completely different human beings from their black silhouette alone.

---

## Principles & References Studied

- **Principles only (zero copying of any show or character):** Studied classic stop-motion clay character design principles (Aardman / Laika silhouette contrast: teardrop vs. pear vs. question-mark vs. trapezoid vs. reed; matte hand-pressed surfaces with zero specular sheen; keeping facial acting concentrated in clear white eyes, curved outer-corner eyelids, flush brow bars, and simple sculpted mouths; and placing the neck forward on aged characters so posture reads instantly in profile).
