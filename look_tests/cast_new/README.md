New people, designed freely. One file per maker (`codex.js`, `antigravity.js`). Read `library/ideas/NEW_CHARACTERS_BRIEF.md` first.

    export const WHO = ['door_wide', 'question_mark'];                               // names of your own designs
    export function build(who, { THREE, clay, M, lathe }) { return { root, head }; }   // your own person, from an empty page
    // more, as soon as somebody shall act: body, setFace(face), setArm('L' | 'R', pose), stride(dist)

On our own body (quick, but it looks like us): `PEOPLE` and `dress()`, see `example.js`.

Look at them: `person_test.html?file=codex&who=door_wide,question_mark`
