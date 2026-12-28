# The city behind the square (Codex)

**What is wrong.** Behind the gate and the wall is nothing: flat sand and sky (`production/for_kerry/86_behind_the_square.jpg`). It looks deserted, and shot 24 even shows different hills through the palace door. Kerry wants **one continuous place, seen from different angles**, with a living city around it.

**What to build.** `look_tests/world/city_shechem.js`, `build({ seed })` returning one `THREE.Group` in the same coordinates as `world/outside_palace.js` (door of the palace at z = 0, square z = 4 to 28, gate and wall at z = 30.5, ground y = 0.16). It is added beside `outside_palace`, so nothing in that file has to change. If something in it is in the way (the flat hills `Gerizim and Ebal`, the two houses beyond the gate), say so by name and I hide it.

- Shechem lies in the pass between two mountains, Gerizim and Ebal. The city climbs both slopes: flat-roofed houses on terraces, close together, stairs and lanes between them, a few trees. Straight ahead through the gate a street goes on, with houses on both sides, and bends away, so that the eye never reaches an empty horizon.
- Seen above the town wall, left and right as well, there are roofs and terraces, never only sky.
- Behind the palace too (shot 29 looks north): a few higher roofs and the slope, quiet, so that the king stays the first thing one sees.
- Signs of life that are small and still: washing on a line, jars and baskets on roofs, awnings, a ladder, a market stall by the street, thin smoke from two or three roofs. People come from me.
- Three distances, like a painter: near houses with real parts (door, lintel, windows with depth, parapet, roof beams), middle ones simpler, far ones only good shapes and lighter, a little bluer colour. No straight repetition, no two neighbours alike.

**Cameras to check** (position, target, vertical angle, 9:16):

| Shot | Camera | Looks at | Angle |
|---|---|---|---|
| 6 | 0.25, 3.5, 3.0 | 0, 1.35, 12.4 | 38 |
| 7 | -1.0, 2.35, 3.7 | 0.16, 0.95, 7.8 | 42 |
| 9, 28 | 0.2, 3.0, 2.7 | -0.08, 1.12, 7.8 | 44 |
| 24, from inside through the door | 0.25, 2.8, -11.9 | 0, 2.0, 0 | 40 |
| 29, the other way | 0.6, 2.2, 17.2 | 0, 1.9, 4.2 | 42 |

**Limits.** Style as in `library/ROOM_STANDARD.md` and lessons L135 to L139: carved shapes, matte, no printed cracks, nothing small, bright and repeated. The eye goes to the people first, so the city is calmer and paler than the square. Whole group under 600,000 triangles and built in under 15 seconds (merge the far houses, share geometry). Keep the material names (`limestone`, `plaster`, `sand`, `palace_...`), `kit/stone.js` works by them. No text, no signs, no arches or domes that are later than the time of the kings.

**Deliver.** The file, one picture per camera above, and what you would still improve.
