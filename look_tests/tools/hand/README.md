# A hand on a thing, from a real hand's shape (L96)
`generic_hand_right.glb`: rigged hand from @webxr-input-profiles/assets, MIT, (c) 2019 Amazon (`library/LICENSE_hand_skeleton_MIT.md`).
1. `python3 grip_scroll.py <seed>` searches the pose (contact, joint limits, where the wrist and the ball of the thumb belong). Copy it for another thing: change `box()` and the targets.
2. `python3 parts.py phone.json ../../cache/hand_lab.json` (the real shape with soft form, no lines: L99; `export.py` gives the plain smooth one), then look at `look_tests/hand_lab.html` from all six sides. **Not on a character before it is right here.**
3. `python3 pack.py phone.json ../../kit/hand_phone_data.js` writes the clay shape with nails; `kit/phone_hand.js` puts it on an arm.
