New people. One file per maker (`codex.js`, `antigravity.js`):

    import * as THREE from 'three';
    export const PEOPLE = { guard_old: { label: 'Old guard', skin: '#...', headShape: 'egg', tunic: '#...', ... } };   // same fields as kit/cast_town.js
    export function dress(R, who, { THREE, clay, M, lathe }) { }   // optional: your own noses, ears, brows, hair, helmets, added to R.head / R.body

Look at them: `person_test.html?file=codex&who=guard_old,...` (see `library/ideas/NEW_CHARACTERS_BRIEF.md`).
`example.js` shows the smallest possible file.
