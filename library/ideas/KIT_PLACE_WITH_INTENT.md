# Kit principle: build like a person would (Kerry, 2026-12-23)
"When someone is building stuff in 3D, everything is placed intentionally, where it should be, with boundaries, so small details can't be off because they weren't done randomly."

Nothing in a scene gets a typed-in position. Every object answers four questions when it is created, and the kit works out the position:
1. **What is it for?** (light for the corner, something David's hand rests on, tells us he is rich). No reason = not in the room.
2. **What holds it?** stands on / attached to / hangs from (and where it stops) / leans on / held by. Always a named object.
3. **How big is it, compared with a person?** Real-world size range per type (chair seat, door, cup, lamb).
4. **What space is its own?** Its boundary, plus the room it needs to be used: a chair needs legs in front, a door needs to open, a walking path stays free.

When an object moves, everything standing on or attached to it moves too. When a surface changes, what rests on it is placed again.
Enforced by the page itself: an object without these answers does not load. `set_audit.mjs` stays as the second pair of eyes (crossings, floating parts).
Same rules inside characters (crown point on the band, beard on the jaw, belt on the robe) and for paper puppets (limb inside the body, prop in the hand).
Taste is not covered: faces, charm, staging and pacing still need looking at.
Build after the first video: `kit/place.js`, then rebuild one existing room with it as the proof, and have a fresh agent build a new room from the kit alone.
