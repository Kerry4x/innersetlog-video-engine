# Every room is built like the palace

Kerry (26 December), about the kitchen: "we will need to treat these rooms the same way we treat the palace because rn I see basic shapes and everything is soft which is the basic when it comes to code."

The palace works because it is CONSTRUCTED: slabs with joints, panels in frames, pillars with base and capital, beams that carry the roof. The kitchen was one painted box per thing, all edges equally round. Modern rooms get the same treatment.

## Order
1. **Layout:** decide it yourself, sensibly (doors, paths, who uses what, cameras). Kerry does not need to approve it: "the layout itself doesn't matter, everything looks basic and they didn't get enough effort put into them." The effort goes into HOW things are made.
2. **Who lives here:** two sentences. Every thing in the room follows from them.
3. **Pieces**, one file each, each looked at alone from two sides, then the room put together from the pieces.
4. Real characters in it, all cameras, then the checks.

## Built, not boxed
A thing is made of the parts a carpenter would make it from. One box is never a finished object.
- **Cabinets:** carcass, separate doors and drawer fronts with a 4 mm gap, frame and recessed panel, handle, toe kick set back. Worktop overhangs 3 cm.
- **Walls:** skirting board, tiles or panelling where people work, a top line at the ceiling, frame around every opening. Switches and sockets where you would reach for them.
- **Floor:** boards or tiles with joints, laid in one direction, small colour differences from board to board.
- **Windows and doors:** frame, sash, glass set back, sill, handle; curtain or blind with real thickness.
- **Table and chairs:** top of joined boards, apron, legs set in from the edge, rails between legs, slats in the back.
- **Appliances:** door seams, hinges, feet, knobs, a grille.

## Hard and soft
"Everything is soft" comes from one radius for everything. Each material has its own edge (at our scale):

| Material | Edge radius |
|---|---|
| metal, glass, tile | 1-2 mm |
| painted wood, worktop, plaster corners | 2-4 mm |
| old table, worn wood | 4-8 mm, uneven |
| cloth, cushions, dough-like things | 15 mm and more |

Our people stay soft clay. A crisp room around them makes them look softer and better.

## Surfaces
At least four clearly different materials per picture (for example painted wood, tile, metal, cloth): different roughness, not only different colour. Wood has grain along the board. Metal reflects.

## Three sizes of detail
Large (the silhouette), medium (doors, boards, tiles), small (handles, hinges, joints). A picture that has only large shapes looks like a blockout. The medium size was missing in the kitchen.
Quiet behind heads: detail sits beside and below faces, never directly behind them.

## Never in a finished set
- `grey_blockout.js` is for blockouts only.
- One mesh for one object bigger than 40 cm.
- The same radius on two different materials.

# The baseline: what a FIRST version must already be

Kerry (26 December): the level should be passed on, so that a good baseline arrives "instead of something basic you gotta work through". A blockout is a working step for the builder, never something that is handed over.

**Reference:** the cafe (`world/cafe_room.js`, picture `production/for_kerry/44_cafe_lighter.jpg`). Kerry: "Thats better."

## Measure it before you push
`node look_tests/tools/room_level.mjs "<page>?<query>" OUT 1,2` (people are not counted)

| What the camera sees | Old kitchen (rejected) | Cafe | First version at least |
|---|---|---|---|
| parts, wide view | 54 | 659 | 300 |
| single boards and tiles | 0 | 3587 | floor and one wall really laid |
| different surfaces (roughness) | 8 | 13 | 11 |
| brightness, middle of the picture | 131 | 116 | 105 to 135 |
| darkest tenth | 64 | 32 | 28 to 60 |

The numbers only catch a blockout. Do not add parts to reach a number: every part has a job.

## Light
Kerry: "the room feels a little dark with all the tones that are used."
- **Dark wood needs light walls.** At most ONE of floor, walls, ceiling, furniture is dark.
- The room itself is light (soft, warm light everywhere). The lamp only makes the place where people sit the brightest.
- Evening is told by the window and warm lamps, not by a dark room. Dark is kept for scenes that mean something dark.
- The face is the brightest large area after the lamp. No glare on the floor in front of the camera: face light comes from far back and hits faces only.
- Metal and glaze reflect the room, wood and plaster do not.

## Before handing over, answer these five in the comment
1. Which three things did you build that nobody asked for, because somebody who lives there would have them?
2. Which thing is still the simplest shape in the picture, and why may it stay?
3. What did you see when you zoomed in on each picture, and what did you repair?
4. The numbers from `room_level.mjs`.
5. Side by side with the cafe: which of the two looks simpler? If it is yours, keep going.
