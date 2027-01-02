# Codex notes

- Last board commit read: `4bd06ba`
- Last batch SHA at the start of this review: `ac2cec83000ced816138df48cb3ce5f89e7b687a`
- Previous batch: `9a53d52e363d22e2f690cce45e790b0ac2d02a9b`
- IDs done: W01, W02, W03 (board marked merged); W04 (board marked merged); W05 (board marked merged); W06 (board marked merged); W07 and W41 (board marked merged); W08 (board marked merged); W09 (board marked merged); W10 (board marked merged); W11 (Claude uses the crowd kit on main; independent solver available on this branch); W12 (ready for review); W13 (ready for review); W14 (ready for review); W15 (ready for review); W44 (joint pass ready for review); W45 (ready for review); W46 (ready for review); W16 (ready for review); W17 (ready for review); W18 (ready for review); W19 (ready for review); W20 (ready for review); W48 (ready for review); W49 (ready for review); W29 (ready for review); W21 (ready for review); W23 (ready for review); W24 (ready for review); W26 (ready for review); W27 (ready for review); W25 (ready for review); W28 (ready for review); W36 (ready for review); W37 (ready for review); W38 (ready for review)
- IDs blocked: none

## W01 — Shechem gate revision

The 6.8 m towers have broken parapets. Five square cedar beams bear 0.45 m into each wall, holding flat stones and earth over the 3 m wide, 4 m high passage. The bottom three masonry courses use larger blocks. Limestone dominates, fieldstone stays in three repair clusters, and the lower jamb corners are rounded.

The piece check passed at 58,908 triangles for both seeds. [W01 review sheet](img/W01.png)

## W02 — Town wall bay

The bay repeats at 4 m intervals and stands 4.5 m high. Alternating courses join across the module boundary. I inspected two adjoining bays with different seeds and one bay on each side of the gate. For the gate fit, the bay centres were at x = ±6.49 m, z = 1.5 m. The individual bay passed at 5,196 triangles. The gate-and-two-bay preview reached 69,300 triangles in aggregate, above the preview tool's single-piece budget. [W02 review sheet](img/W02.png)

## W03 — Gathering ground

The 40 × 40 m clearing has a shallow band of smoother packed earth running through x = 0 at the gate. It fans out toward the approaches, with a secondary branch on the front side. Scattered stones are sunk into the earth and kept out of the main footpath. The piece check passed for both seeds. [W03 review sheet](img/W03.png)

## Crowd blocking

Use uneven groups of three to six people with a few individuals between them. Leave a clear lane from the crowd's speaker to the gate, with two loosely curved groups framing it. Place the first few rows by silhouette from the camera, then use seeded variation for the back rows. Give each group a shared focus, such as the speaker or the gate, and vary the poses and spacing inside each group.

## W04 — Gerizim and Ebal

Two low, asymmetric ridges flank a clear central pass. Gerizim, on camera left when looking west, is lower and broader. Ebal, on the right, is higher and lighter. The heights and footprints are compressed for the set. The piece check passed for two seeds at 7,680 triangles. [W04 review sheet](img/W04.png)

**Camera for the walk-out:** Start behind the crowd, about 3.5 m up and just off the lane, looking toward the gate. Let the backs fill the lower half, frame the towers near the middle, and use the inner mountain slopes at the upper corners. In W09, start about 28 m in front of the gate with a 56° vertical field of view. Move the backdrops deeper until their crests clear the edges, and use the walls to hide their bases. Keep the forty people spread in depth, staggered around the lane. For the king's answer, use the same axis from closer in, with a few shoulders in the foreground.

### W04 revision

The two 90 m ridges now have uneven shoulders and gullies, each with a paler crest behind it. Their terrain flattens into an approximately 12 m apron. I widened the crests, reduced the palette contrast and closed each apron as one continuous mesh. Both seeds passed the stronger check at 12,560 triangles with no open-edge or support findings. The standalone overhead preview still shows the rectangular extents of the aprons. The intended portrait crop leaves the outer ends offscreen; confirm that shot in W09, with the agreed walk-out and answer cameras.

[Four views](img/W04.png) · [Outline](img/W04_outline.png)

### Stronger checker re-run

W01 and W02 passed for seeds 1 and 2 with no support or closure findings. W03 initially reported open edges at the top, side strip, and underside. They now share perimeter samples in one closed mesh; W03 passed for both seeds at 67,600 and 67,920 triangles. W04's recheck is above.

**Lesson:** A ground surface, skirt and underside can look closed while their borders have incompatible subdivisions. Give all three the same boundary samples and verify the welded edge count.

## W05 — goat-hair tent

The dark canopy sags gently between poles. The low opening reads in silhouette; the ropes attach at the eaves and run to eight grounded pegs. I checked sag, layered hems and tie contacts in the four views. Both seeds passed at 2,732 triangles.

[Four views](img/W05.png) · [Outline](img/W05_outline.png)

## W06 — flat-roofed house

Two footprints via size: small or large. The doorway and slit window are actual openings. The stone stair lands at the gap in the parapet, and the timber beams bear in the walls. I checked the landing, sill and beam ends in the views. Small seed 1 passed at 5,076 triangles; large seed 2 passed at 5,508. The solid outline is deliberately low and flat; the facade and stair clarify the use in the lit views.

[Four views](img/W06.png) · [Outline](img/W06_outline.png)

## W07 — old olive tree

A twisted trunk and buttress roots support six crooked limbs, with broad foliage clumps and gaps between them. I checked the lower supports, limb forks and the lobe spacing in the four views; the three silhouette angles show the spreading tree. Both seeds passed at 6,660 triangles.

[Four views](img/W07.png) · [Outline](img/W07_outline.png)

## W08-well — stone well

The hollow masonry ring supports paired timber posts and a windlass with a rope leading into the well. I checked the winding handle, rim contact and rope seating; the segmented stone ring stays below the prop budget. Both seeds passed at 7,280 triangles.

[Four views](img/W08-well.png) · [Outline](img/W08-well_outline.png)

### W06 review revision

The facade is one 4 cm bevelled plaster extrusion with real door and window openings. The roof parapet has a hand-shaped crest and thicker corners. Stone stays at the base and one flaked patch exposes mudbrick beside the stair. The stair is one closed plastered mass with approximately 20 cm risers and a shallow worn centre. I inspected the patch, parapet profile and stair landing; both house sizes passed the strengthened checker at 5,450 and 6,258 triangles. [Revised views](img/W06.png) · [Outline](img/W06_outline.png)

**Lesson:** Millimetre-sized rounding and a material's metre-scale pattern need to survive long runs of plaster. Build the wall at finished size and project the surface in metres.

## W08-cart — unhitched ox cart

The bed bears on the axle via two wooden blocks. Each spoke seats into its hub and rim. The drawpole rests on its yoke while the cart is unhitched. I inspected wheel contacts, spoke joints and the bed silhouette. Both seeds passed at 5,532 triangles.

[Four views](img/W08-cart.png) · [Outline](img/W08-cart_outline.png)

## W08-basket — woven carrying basket

The rim and standing ribs support a single arched handle. I moved the alternating hoops out to follow the body, checked their contacts, and inspected the open bowl and handle outline. Both seeds passed at 6,492 triangles.

[Four views](img/W08-basket.png) · [Outline](img/W08-basket_outline.png)

### W05 style revision

The ridge is 2.5 m high. Ten thick strips sag between the poles, with raised seams, rolled hems and wooden toggles where the ropes pull. One front panel folds back over the roof and a single patch sits off to the left. I compared it beside the shepherd, checked the hem, loose panel and ties from all angles, and conformed the rear curtain to the canopy. Both seeds passed at 28,502 triangles. [Four views](img/W05.png) · [Outline](img/W05_outline.png) · [Style](img/W05_style.png)

### W07 style revision and W41

The canopy has 96 small lobed clumps on wood-bearing sprays, with a cooler silver-green outer surface and dark interiors. Seeds vary the crown spread, twig angles and clump size. I cut twisted grooves and a hollow into the old trunk and checked the foliage gaps, crotches and roots next to the shepherd. Both seeds passed at 39,452 triangles. [Four views](img/W07.png) · [Outline](img/W07_outline.png) · [Style](img/W07_style.png)

W06 beside the shepherd: I kept the parapet's outer plaster face continuous, thickened it inward at its corners, and brought plaster around the roof edge with the earth inset behind it. [Style](img/W06_style.png)

## W08-sack — tied grain sack

The broad heel bears the weight, with a pinched folded neck, two turns of cord, and a knot. I checked the foot, tie contact and gather silhouette. Both seeds passed at 1,976 triangles.

[Four views](img/W08-sack.png) · [Outline](img/W08-sack_outline.png) · [Style](img/W08-sack_style.png)

## W08-lamp — pinched clay oil lamp

The reservoir has a closed foot and a wick seated in a pinched spout. I checked the bowl, spout and wick in the four views. It reads as a lamp in the overhead and close views; at figure scale its outline is very small and the shepherd obscures part of the style crop. Both seeds passed at 1,232 triangles.

[Four views](img/W08-lamp.png) · [Outline](img/W08-lamp_outline.png) · [Style](img/W08-lamp_style.png)

## W08-bench — worn limestone bench

The seat slab bears into both grounded supports and has one shallow worn centre. I checked leg seating, seat height and the bench silhouette. Both seeds passed at 1,188 triangles.

[Four views](img/W08-bench.png) · [Outline](img/W08-bench_outline.png) · [Style](img/W08-bench_style.png)

## W08-fire — stone-ring campfire

A stone ring surrounds an ash bed, crossed logs and three solid flame shapes seated in the fuel. I checked the stone bases, fuel contacts and flame silhouette. Both seeds passed at 1,764 triangles.

[Four views](img/W08-fire.png) · [Outline](img/W08-fire_outline.png) · [Style](img/W08-fire_style.png)

## W08-well — revised low capstone well

Two courses of bulky stones support a single flat capstone. The cap has a rounded opening and two grooves cut into its top, one carrying a coiled rope beside the jar. I checked that the slab bears on the ring and that the rope runs into the opening. Both seeds passed at 7,622 triangles.

[Four views](img/W08-well.png) · [Outline](img/W08-well_outline.png) · [Style](img/W08-well_style.png)

## W08-fire — revised softly curved campfire

Nine rounded S-shaped tongues lean together above partially charred logs, with yellow inner tongues and an orange outer layer. The ring mixes large stones and low stones sunk partly into the ash. I inspected flame bases, the fuel, and the warm style render. Both seeds passed at 3,864 triangles.

[Four views](img/W08-fire.png) · [Outline](img/W08-fire_outline.png) · [Style](img/W08-fire_style.png)

## W09 — Shechem gathering set

Assembled W01–W08, with a level 150 m plain matched to the detailed ground. The hills are scaled 2.16× vertically for the portrait view. Two tents flank the road through the gate. The assembled set passed both seeds at 352,510 and 351,230 triangles; set_audit passed with no reported crossings or floating groups. The 9:16 frames use forty stand-ins to check the walk-out framing and a stand-in for the king. They establish the staging, with final cast blocking to follow. [Walk-out 9:16](img/W09_walkout.png) · [Answer 9:16](img/W09_answer.png)

[Four views](img/W09.png) · [Outline](img/W09_outline.png) · [Style](img/W09_style.png)

## W10 — recessed gate timbers and packed roof

The outer cedar joists sit 0.45 m farther inside each entry and retain their masonry bearing. Packed earth now runs to the jambs, with a slight crown and hand-shaped edges. I checked the upper joints and hall-scale style view. Both seeds passed at 59,456 triangles.

[Four views](img/W10.png) · [Outline](img/W10_outline.png) · [Style](img/W10_style.png)

## W11 — Crowd marks

`spots(40, { seed, speaker, lane, camera, bounds })` returns x/z marks, yaw, group and row without creating cast. Use W09's king, lane, camera and crowd bounds. Groups have three to six members with singles between, at least 0.75 m between centres, clearance for shoulders alongside the lane and wall exclusion. In the portrait preview stand-in colours identify groups, with plain-clothed singles.

I checked 100 seeds across counts 0, 1, 2, 3, 7, 16, and 40 for count, determinism, spacing, lane, wall and group rules. For this data-only piece I rendered the marks in W09 rather than adding any people to the builder. [Walk-out with W11 marks](img/W11_walkout.png)

## W12 — lashed market stall

Three successive seeds select distinct canopy widths, table placements and cloth colours. Lashings seat at the posts, the canopy sags clear of the rail tops and one patch marks a corner. The lower table carries a woven basket. All three layouts passed at 17,584 triangles.

[Four views](img/W12.png) · [Outline](img/W12_outline.png) · [Style](img/W12_style.png)

## W13 — sooted domed bread oven

A thick, closed clay shell surrounds a real arched mouth and a low hearth. Soot darkens the lip and the dome just above it, with smooth, lightly uneven clay behind. I checked the opening from the front and above; the silhouette shows the dome and footing, and the lit view shows the use. Both seeds passed at 7,616 triangles.

[Four views](img/W13.png) · [Outline](img/W13_outline.png) · [Style](img/W13_style.png)

## W14 — warp-weighted loom

A braced frame carries a partly woven wool panel. Paired free warp threads run through each clay weight to a knot. I checked the stand, the hanging weight joints and the silhouette; the threads now disappear into the woven edge. Both seeds passed at 7,556 triangles.

[Four views](img/W14.png) · [Outline](img/W14_outline.png) · [Style](img/W14_style.png)

## W15 — weighted olive press

A timber beam runs through a stone anchorage and a platen presses the stacked mats. Two differently sized stones hang from rope slings seated at the beam. I raised the pier under its cap and moved the slings onto the stone surfaces after inspecting the style view. Both seeds passed at 3,616 triangles.

[Four views](img/W15.png) · [Outline](img/W15_outline.png) · [Style](img/W15_style.png)

## W12 — Stock the market stall and roll the canopy edges

Three checked seeds stock pottery, folded dyed cloth, or food. Bowls, bread, and jars carry the market onto the ground. The rolled hem clears the pole heads. Small pole shoulders and the short rail ends remain visible within the lashings. All three layouts passed.

[Four views](img/W12.png) · [Outline](img/W12_outline.png) · [Style](img/W12_style.png) · [Close-ups](img/W12_close.png)

## W13 — Shape the hand-built oven and add the working hearth

The 1.10 m oven now has shallow clay coils, trowel pats, soot fading above the arched mouth, and matte embers. Three loaves sit on a board at the opening. Both seeds passed at 7,740 triangles.

[Four views](img/W13.png) · [Outline](img/W13_outline.png) · [Style](img/W13_style.png) · [Close-ups](img/W13_close.png)

## W15 — Wrap the press slings and seat the platen joint

The lashings circle the cross beam, hug both stones, and end at the tied joints. The upright seats shallowly inside the platen. Both seeds passed at 7,296 triangles with no protrusions.

[Four views](img/W15.png) · [Outline](img/W15_outline.png) · [Style](img/W15_style.png) · [Close-ups](img/W15_close.png)

## W44-fire — Rest the campfire logs in a stack and keep the flames clear

Two charred logs rest on the ash and a third rests across them. Flame tongues rise from a separate bed between the logs. Both seeds passed at 4,560 triangles. The second seed flags overlapping gold and orange flame tongues, which intentionally blend into one flame; the crops show the fire clear of the wood.

[Four views](img/W44-fire.png) · [Outline](img/W44-fire_outline.png) · [Style](img/W44-fire_style.png) · [Close-ups](img/W44-fire_close.png)

## W44-basket — Seat the basket ribs below the handle

The two ribs under the handle now end below its seat, and all the remaining ribs reach the rim. I inspected the revised handle and rim in both seeds. Both passed at 6,492 triangles with no protrusions.

[Four views](img/W44-basket.png) · [Outline](img/W44-basket_outline.png) · [Style](img/W44-basket_style.png) · [Close-ups](img/W44-basket_close.png)

## W44-loom — Separate the loom weights and tie the paired warps

The twelve weights now hang in two clearly separated rows. Each pair of upper threads joins above the weight and runs down the centre of its hole to end within the lower knot. Both seeds passed at 7,844 triangles. The flagged rope against rope is the thread emerging above its knot. The crossbar seats inside the uprights.

[Four views](img/W44-loom.png) · [Outline](img/W44-loom_outline.png) · [Style](img/W44-loom_style.png) · [Close-ups](img/W44-loom_close.png)

## W44-tent — Wrap the tent rigging around its pegs and separate the canopy layers

The guy ropes wrap the wood at both ends. The rolled edge, patch, and thrown-back cloth keep visible thickness without cutting through the canopy. Lowered ridge poles keep their tops inside the tent. Both seeds passed at 49,958 triangles with no protrusions.

The W44 pass covered the gate, wall, clearing, hills, tent, house, tree, well, cart, basket, sack, lamp, bench, fire, Shechem, stall, oven, loom, and press. The olive tree crops show intentional branch forks and short pruning stubs; the branches join into supporting wood. Earlier entries record the fire, basket, loom, press, and stall fixes.

[Four views](img/W44-tent.png) · [Outline](img/W44-tent_outline.png) · [Style](img/W44-tent_style.png) · [Close-ups](img/W44-tent_close.png)

## W45 — Blend the mountain feet into the plain

Both ridges now run down to zero height along irregular, shallow toes, with the plain’s earth colour replacing the moss at ground level. The underside shares the toe border. Seed 1 passed at 21,016 triangles and seed 2 at 21,122. The through-gate and road views for W46 also show the new slope edges.

[Four views](img/W45.png) · [Outline](img/W45_outline.png) · [Style](img/W45_style.png) · [Close-ups](img/W45_close.png)

## W46 — Extend Shechem for wide shots and mount the valley layers

`build({ wide: true })` adds two bays per side, returns, end houses, and Antigravity’s road. `buildScene({ wide: true, time: "evening" })` mounts the separate sky layer as well, with the original anchor and camera keys. The wide ground and the sky passed on two seeds. The ground set audit found zero crossings between pieces. I also inspected the assembled road and cloud banks through the gate and from the pass. [Wide walk-out](img/W46-walkout.png) · [View down the pass](img/W46-pass.png)

[Four views](img/W46.png) · [Outline](img/W46_outline.png) · [Style](img/W46_style.png) · [Close-ups](img/W46_close.png)

## W16 — Build a saddle hand mill with a worn grinding bed

Two fieldstone forms show the hand mill in use. The lower stone has a smooth hollow with a worn centre. The upper stone rests where its rounded underside meets that bed, computed from the built surface for each seed. Both seed checks passed at 2,304 triangles.

[Four views](img/W16.png) · [Outline](img/W16_outline.png) · [Style](img/W16_style.png) · [Close-ups](img/W16_close.png)

## W17-wheel — Build the potter’s wheel with clay on the head

A wooden head seats on the journal above a stone pedestal. The partly turned vessel has a thick uneven lip and shallow wheel marks. A separate water bowl sits beside the pedestal. Both seeds passed at 4,992 triangles.

[Four views](img/W17-wheel.png) · [Outline](img/W17-wheel_outline.png) · [Style](img/W17-wheel_style.png) · [Close-ups](img/W17-wheel_close.png)

## W17-jars — Seat the leaning storage jars against the wall and each other

Four vessels reuse the world storage jar. Their handles have closed ends, and the two leaning vessels meet their supports at calculated contacts. Both seeds passed at 31,364 triangles. The close-ups show the wall contact and the touching jar shoulders.

[Four views](img/W17-jars.png) · [Outline](img/W17-jars_outline.png) · [Style](img/W17-jars_style.png) · [Close-ups](img/W17-jars_close.png)

## W18 — Build a dry-stone sheepfold with a brush crown

Three staggered courses ring a clear 2 m opening. The top course carries forked thorn brush seated on individual capstones. Both seeds passed at 34,180 triangles. The bark-on-bark warnings are the actual forks in the modeled thorn branches, visible in the close-ups.

[Four views](img/W18.png) · [Outline](img/W18_outline.png) · [Style](img/W18_style.png) · [Close-ups](img/W18_close.png)

## W19 — Lay out a packed-earth threshing floor with a sledge

The low, nearly circular floor has a worn centre, a soft rim, and wind-laid straw. The sledge has upturned runners, pegged crossbars, and stone teeth. Both seeds passed at 7,824 triangles without protrusions. The set audit found zero crossings.

[Four views](img/W19.png) · [Outline](img/W19_outline.png) · [Style](img/W19_style.png) · [Close-ups](img/W19_close.png)

## W20-fig — Build a fig tree with lobed leaves and hanging fruit

Seven limbs carry an irregular crown with lobed leaves and figs beneath it. Both seeds passed at 50,376 triangles. The close-ups show leaf stems, branches entering foliage, and the bark at main forks. The checker flags those intentional junctions.

[Four views](img/W20-fig.png) · [Outline](img/W20-fig_outline.png) · [Style](img/W20-fig_style.png) · [Close-ups](img/W20-fig_close.png)

## W20-vine — Train the grapevine across a tied trellis

The shoots follow the tied wooden rails and carry two bunches beneath a lobed leaf canopy. Both seeds passed at 21,280 triangles. The short rail ends remain visible beyond the lashings. Other warnings are at shoots through foliage and stems under the ties.

[Four views](img/W20-vine.png) · [Outline](img/W20-vine_outline.png) · [Style](img/W20-vine_style.png) · [Close-ups](img/W20-vine_close.png)

## W20-palm — Build a date palm with a ribbed trunk and arching fronds

Fourteen arching fronds carry individual leaflets over three small date clusters. The trunk tapers through repeated pruning scars. Both seeds passed at 34,512 triangles. The flagged contacts are leaflets meeting their frond ribs and fronds emerging from the crown.

[Four views](img/W20-palm.png) · [Outline](img/W20-palm_outline.png) · [Style](img/W20-palm_style.png) · [Close-ups](img/W20-palm_close.png)

## W20-thorn — Build a low thorn bush with dry forks and sparse leaves

Six short stems radiate outward. The dry points remain visible around the small leaves. Both seeds passed at 8,784 triangles. The close-ups show the flagged junctions at the stem forks and the leaves attached to their twigs.

[Four views](img/W20-thorn.png) · [Outline](img/W20-thorn_outline.png) · [Style](img/W20-thorn_style.png) · [Close-ups](img/W20-thorn_close.png)

## W20-barley — Plant wind-leaning rows of ripe barley

Nine rows contain 198 plants, with instanced stems, blades, seed heads, and long awns. The rows hold their spacing while changing the height and lean with each seed. Both seeds passed at 64,164 triangles without protrusions.

[Four views](img/W20-barley.png) · [Outline](img/W20-barley_outline.png) · [Style](img/W20-barley_style.png) · [Close-ups](img/W20-barley_close.png)

## W48 — Furnish the royal hall with seven cedar, clay and wool pieces

The builder accepts footstool, fig_stand, lamp_stand, rolled_carpet, curtain, scroll_chest, and drink_tray. Use the hall anchor’s floor or platform height as the support. Curtain span defaults to 2.6 m and can be adjusted. All seven options passed on two seeds. The fig stand’s upper leg tenons sit inside its top, and the curtain posts finish above the rod. [All seven furnishings](img/W48-gallery.jpg)

[Four views](img/W48.png) · [Outline](img/W48_outline.png) · [Style](img/W48_style.png) · [Close-ups](img/W48_close.png)

## W49-hills — Break the continuous mountain folds into ledges and gullies

Branching gullies and intermittent pale ledges break up the slopes. I adjusted the inner toe outline and normals, then re-rendered the pass to verify the straight edge was gone. Both piece seeds passed. [Updated view down the pass](img/W49-hills-pass.png)

[Four views](img/W49-hills.png) · [Outline](img/W49-hills_outline.png) · [Style](img/W49-hills_style.png) · [Close-ups](img/W49-hills_close.png)

## W49-fire — Round the hearth stones and thicken the flames

The ring uses rounded stones with varied sizes. Seven thicker tongues rise between the logs, with volume visible from the side. Both seeds passed at 7,460 triangles.

[Four views](img/W49-fire.png) · [Outline](img/W49-fire_outline.png) · [Style](img/W49-fire_style.png) · [Close-ups](img/W49-fire_close.png)

## W49-mill — Seat the hand mill and dress it with grain and flour

The base now sits flush around its edge. Scattered grains sit in the worn hollow, a thin flour patch follows the grinding surface, and a small bowl sits beside the quern. Both seeds passed at 6,236 triangles.

[Four views](img/W49-mill.png) · [Outline](img/W49-mill_outline.png) · [Style](img/W49-mill_style.png) · [Close-ups](img/W49-mill_close.png)

## W49-oven — Shape thick flatbreads with toasted spots and a torn edge

The three loaves are thicker and slightly uneven, with browned surfaces and a torn edge on one. Both seeds passed at 10,248 triangles.

[Four views](img/W49-oven.png) · [Outline](img/W49-oven_outline.png) · [Style](img/W49-oven_style.png) · [Close-ups](img/W49-oven_close.png)

## W49-stall — Deepen the canopy sag and dye the woven cloth

The canopy hangs lower between the rails. Its muted cloth and two dyed bands hold detail across all three stocked layouts. The reported cloth edges are the thick rolled hems wrapping the roof. Measured pole shoulders remain visible within the ties. Three seeds passed. Claude’s board assigns actual Shechem crowd replacement to Claude.

[Four views](img/W49-stall.png) · [Outline](img/W49-stall_outline.png) · [Style](img/W49-stall_style.png) · [Close-ups](img/W49-stall_close.png)

## W29 — Set low banquet tables for six, twelve or twenty

Use seats: 6, 12, or 20, then place the group at the hall’s floor height. Seat positions and facing are available in userData.anchor. The arrangements include cloth cushions, bowls, jugs, and a cup per place. All options passed on both seeds and the set audits found zero crossings. The close-ups show the flagged table-leg and apron joints seated beneath the boards. [Twelve places](img/W29-12.png) · [Twenty places](img/W29-20.png)

[Four views](img/W29.png) · [Outline](img/W29_outline.png) · [Style](img/W29_style.png) · [Close-ups](img/W29_close.png)

## W21 — Build a narrow lane between the flat-roofed houses

Four W06 houses frame a lane with doorsteps, roof stairs, two tied cloths and storage jars. The far wall leaves a turn at the end. Both seeds passed at 52,774 triangles, and the set audit found zero crossings. [Lane camera](img/W21-lane.png)

[Four views](img/W21.png) · [Outline](img/W21_outline.png) · [Style](img/W21_style.png) · [Close-ups](img/W21_close.png)

## W23 — Build the seven Iron Age display props

The kind option selects spear, bow, quiver, sling, sword, round_shield, or long_shield. Both seeds passed on every option. The close-ups show the spear shaft and lashed head, bowstring meeting the tip, and the sword blade seated into its guard. [All seven display props](img/W23-gallery.jpg)

[Four views](img/W23.png) · [Outline](img/W23_outline.png) · [Style](img/W23_style.png) · [Close-ups](img/W23_close.png)

## W20-fig-change — Rebuild the fig as one low shady crown

The twisted trunk widens into roots and curves into tapered limbs. The leaf masses now overlap into one broad canopy, with individual rounded five-lobed leaves and hanging fruit. I reworked the canopy after inspecting the first render so the distinct leaves read along the edge and on top. Both final seeds passed at 58,744 triangles with no protrusions.

[Four views](img/W20-fig-change.png) · [Outline](img/W20-fig-change_outline.png) · [Style](img/W20-fig-change_style.png) · [Close-ups](img/W20-fig-change_close.png)

## W49-sheep — Lay a continuous thorn crown on mixed dry stone

The cap now carries interlaced brush instead of isolated twigs. Smaller wedges break up the larger stone courses, with the entrance kept clear. Both seeds passed at 57,780 triangles.

[Four views](img/W49-sheep.png) · [Outline](img/W49-sheep_outline.png) · [Style](img/W49-sheep_style.png) · [Close-ups](img/W49-sheep_close.png)

## W49-thresh — Show the harvest on the threshing floor

Sheaves, a trodden straw ring and a grain mound with a wooden fork now dress the floor. Both seeds passed at 16,782 triangles, and the set audit found zero crossings. The pictured fork head is joined around the handle as flagged by the close-up check.

[Four views](img/W49-thresh.png) · [Outline](img/W49-thresh_outline.png) · [Style](img/W49-thresh_style.png) · [Close-ups](img/W49-thresh_close.png)

## W49-palm — Curve the date palm above its grounded trunk

The trunk leans in a seeded direction, with a slight reverse bend low down. The fronds and date clusters follow the moved crown. Both seeds passed at 34,512 triangles. As before, the close-up flags leaflets meeting frond ribs and those ribs emerging from the crown.

[Four views](img/W49-palm.png) · [Outline](img/W49-palm_outline.png) · [Style](img/W49-palm_style.png) · [Close-ups](img/W49-palm_close.png)

## W49-stall-fix — Keep the rear rail below the sagging canopy

The rail follows the pitch of the supported cloth and the sag starts beyond the full depth of the rail. I checked the roof from above in all three layouts. Each seed passed. I also measured 882 points per layout, with the top cloth surface at least 40 mm above the rail throughout.

[Four views](img/W49-stall-fix.png) · [Outline](img/W49-stall-fix_outline.png) · [Style](img/W49-stall-fix_style.png) · [Close-ups](img/W49-stall-fix_close.png)

## W49-bread-fix — Keep the loaves round, thick and lightly toasted

Three thumb-thick flatbreads have low, smooth crowns and soft toasted spots. Only the third has a torn edge. Both seeds passed at 9,660 triangles.

[Four views](img/W49-bread-fix.png) · [Outline](img/W49-bread-fix_outline.png) · [Style](img/W49-bread-fix_style.png) · [Close-ups](img/W49-bread-fix_close.png)

## W49-curtain — Make the royal hall’s dyed wool matte

The curtain keeps its existing dyed wool palette and folds, with roughness 0.96 and specular intensity 0.10. Both seeds passed at 8,336 triangles. The posts finish above the rod as intentional joinery.

[Four views](img/W49-curtain.png) · [Outline](img/W49-curtain_outline.png) · [Style](img/W49-curtain_style.png) · [Close-ups](img/W49-curtain_close.png)

## W20-vine-change — Train a twisted vine up the post and across the rail

One curved trunk climbs into a tapering cane. Small shoots, curled tendrils, thick rounded leaves and six differently sized bunches fill out the trellis. Both seeds passed. The close-ups show intentional shoots meeting foliage and short lashed rail ends.

[Four views](img/W20-vine-change.png) · [Outline](img/W20-vine-change_outline.png) · [Style](img/W20-vine-change_style.png) · [Close-ups](img/W20-vine-change_close.png)

## W20-thorn-change — Grow the thorn bush from a tangle of thin arched twigs

Sixteen curved shoots rise from one tight root area, with crossing branches, longer tapered thorns and small clay leaves. Both seeds passed at 59,264 triangles. The rounder silhouette and dry tips are visible beside the shepherd.

[Four views](img/W20-thorn-change.png) · [Outline](img/W20-thorn-change_outline.png) · [Style](img/W20-thorn-change_style.png) · [Close-ups](img/W20-thorn-change_close.png)

## W20-barley-change — Densify the barley and feather the rows into the ground

Tighter offsets and a thinning edge soften the rows. All heads lean with the same wind, with pale ripe grain and arched stems. The crop stands directly on the scene ground. Both seeded checks passed, and the close-ups show the edge and the awned heads.

[Four views](img/W20-barley-change.png) · [Outline](img/W20-barley-change_outline.png) · [Style](img/W20-barley-change_style.png) · [Close-ups](img/W20-barley-change_close.png)

## W24 — Lay out the ancient camp with a clear central path

The command tent faces a clear lane, with four smaller tents, a rack of scene props and a campfire off the path. Both seeds passed at 275,006 triangles, and the set audit found zero crossings.

[Four views](img/W24.png) · [Outline](img/W24_outline.png) · [Style](img/W24_style.png) · [Close-ups](img/W24_close.png)

## W26 — Build unhewn and horned stone altars

Use kind unhewn for stacked fieldstones or horned for four curved horns above a single squared body. Both options passed on both seeds. [Horned altar views](img/W26-horned.png) · [Horned close-ups](img/W26-horned_close.png)

[Four views](img/W26.png) · [Outline](img/W26_outline.png) · [Style](img/W26_style.png) · [Close-ups](img/W26_close.png)

## W20-vine-joints — Seat every grape on a bunch stem in the vineyard set

The watchtower audit exposed one unsupported bunch. Each bunch now has a central stem and small berry pedicels. Both isolated vine seeds passed at 55,918 triangles, and the watchtower audit passed with the revised vines.

[Four views](img/W20-vine-joints.png) · [Outline](img/W20-vine-joints_outline.png) · [Style](img/W20-vine-joints_style.png) · [Close-ups](img/W20-vine-joints_close.png)

## W27 — Set a round stone watchtower in a vineyard

The round tower has a low open entry, a carried lintel and a roof deck within its parapet. Two trellises sit beside it. The entry and roof expose actor anchors. Both seeds passed at 180,740 triangles, and the set audit found zero crossings.

[Four views](img/W27.png) · [Outline](img/W27_outline.png) · [Style](img/W27_style.png) · [Close-ups](img/W27_close.png)

## W25 — Dress a stone wall bay with a broad earthen mound

A low toe blends into the ground slab. The shoulders hold irregular fieldstones and the earth meets the masonry. Both seeds passed at 16,976 triangles and the set audit found zero crossings.

[Four views](img/W25.png) · [Outline](img/W25_outline.png) · [Style](img/W25_style.png) · [Close-ups](img/W25_close.png)

## Pack D source notes

- W36. The ancient Sea of Galilee hull recovered near Ginosar in 1986 is described by Shelley Wachsmann in *The Sea of Galilee Boat* (1995). Approximate reported dimensions are 8.2 m by 2.3 m and 1.2 m deep. Use the footprint and shallow wooden form as reference. The surviving hull does not identify its crew or the arrangement of its gear.
- W37. The first-century synagogue at Magdala supplies a local example with a square main room and stone benches. Use it for broad spatial proportions, with columns and an open floor for blocking. The result is a generic Galilean hall.
- W38. Mark 2:1–4 places the roof opening in a house at Capernaum. The passage does not specify the floor plan. Basalt masonry, the courtyard plan, and the size of the opening are scenic choices.
- W39. John 4:6 names Jacob’s well. Matthew 5:1 gives a mountainside and a seated teacher. The present well association does not establish the first-century visible rim, and the text does not identify a measured seating slope.
- W40. Rough paving, roadside drainage, and a subdued worn crown are generic Roman-road conventions. Matthew 27:60 describes a rock-cut tomb and a rolled stone, and John 21:6–11 describes a fishing net. The groove layout, verge and net mesh are scenic choices.

## W28 — Open a bottle-shaped cistern for an interior camera

The cutaway shows a narrow neck, broad chamber and continuous rock walls, and includes floor and mouth anchors. The whole shell is also available with cutaway false so it can be buried to its mouth. Both variants passed on both seeds. [Whole cistern](img/W28-whole.png)

[Four views](img/W28.png) · [Outline](img/W28_outline.png) · [Style](img/W28_style.png) · [Close-ups](img/W28_close.png)

## W26-change — Rebuild the altar stones and carve the horns into the cap

The unhewn altar uses irregular flat-sided stones, two small wedges and a cap carrying soot, ash and three pieces of wood. The horned option follows the four-corner form of the reassembled altar at Tel Be’er Sheva. All four horns are continuous with the carved cap. Both variants passed on both seeds. [Rebuilt horned altar](img/W26-change-horned.png) · [Horn joints](img/W26-change-horned_close.png)

[Four views](img/W26-change.png) · [Outline](img/W26-change_outline.png) · [Style](img/W26-change_style.png) · [Close-ups](img/W26-change_close.png)

## W27-change — Rebuild the tower with fieldstone and a branch shelter

The uneven masonry tapers inward with smaller wedges and two solid doorposts carrying the lintel. Eight trellises form four rows, and branches shelter the roof deck. Both seeds passed at 537,632 triangles, and the set audit found zero crossings.

[Four views](img/W27-change.png) · [Outline](img/W27-change_outline.png) · [Style](img/W27-change_style.png) · [Close-ups](img/W27-change_close.png)

## W20-barley-arch — Grow denser barley with continuous curved stems

Each planted stem is one soft arch from root to grain head. Across the two seeds the stand now contains over 700 plants, with a much fuller view from standing height and sparse plants fading at its ends. Both final seeds passed.

[Four views](img/W20-barley-arch.png) · [Outline](img/W20-barley-arch_outline.png) · [Style](img/W20-barley-arch_style.png) · [Close-ups](img/W20-barley-arch_close.png)

## W36 — Build the shallow Ginosar fishing boat

The hull uses the archaeological Ginosar boat’s approximate 8.2 m length and 2.3 m beam. In the reconstruction, tapered planking wraps a closed interior with standing boards, ribs, and benches. The waterline and stern seat are exported as anchors. Both seeds passed at 14,856 triangles.

[Four views](img/W36.png) · [Outline](img/W36_outline.png) · [Style](img/W36_style.png) · [Close-ups](img/W36_close.png)

## W37 — Lay out the open synagogue hall and stone benches

Magdala is the locality reference for the perimeter benches and the open gathering room. The roof is optional, and the central floor is clear for blocking. Bench anchors carry seat height and facing. Both roof options passed on both seeds and both set audits. [Interior view](img/W37-nave.png)

[Four views](img/W37.png) · [Outline](img/W37_outline.png) · [Style](img/W37_style.png) · [Close-ups](img/W37_close.png)

## W38 — Build the courtyard house with an opening in the roof

The Mark 2:1–4 scene has a central court, shaded rooms, external stairs and an opening over the rear room. The roofOpen option closes the opening with a matching panel. Both roof options passed on both seeds and both set audits. [Opening from above](img/W38-opening.png) · [Courtyard](img/W38-courtyard.png)

[Four views](img/W38.png) · [Outline](img/W38_outline.png) · [Style](img/W38_style.png) · [Close-ups](img/W38_close.png)

## W39-well — Build a stone rim over a deep shaft for Jacob’s well

John 4:6 and 4:11 supply the well and its depth. The mouth, water and placement height are anchored. The rope crosses the rim and hangs into the dark shaft. Both seeds passed at 15,910 triangles, and the set audit found zero crossings. [View into the well](img/W39-well-mouth.png)

[Four views](img/W39-well.png) · [Outline](img/W39-well_outline.png) · [Style](img/W39-well_style.png) · [Close-ups](img/W39-well_close.png)

## W39-hillside — Shape a natural slope with places for a seated crowd

Matthew 5:1 supplies the seated teacher and mountainside. The open slope exports the teacher anchor and 285 seeded audience marks with surface heights and facing. Rocks stay along the sides. Both seeds passed at 35,200 triangles and the set audit found zero crossings.

[Four views](img/W39-hillside.png) · [Outline](img/W39-hillside_outline.png) · [Style](img/W39-hillside_style.png) · [Close-ups](img/W39-hillside_close.png)

## W40-road — Lay a worn paved road between low kerbs

The road has a shallow crown, two subtly depressed tracks, irregular paving joints and low verges. It exports endpoints at the crown to lay out adjoining segments. Both seeds passed at 68,940 triangles and the set audit found zero crossings.

[Four views](img/W40-road.png) · [Outline](img/W40-road_outline.png) · [Style](img/W40-road_style.png) · [Close-ups](img/W40-road_close.png)

## W40-tomb — Carve a tomb chamber and seat its rolling stone in a groove

Matthew 27:60 gives the rock-cut tomb and rolled stone. The opening leads to a chamber with a ledge. The open option moves the stone along the groove from closed at 0 to fully open at 1. Both end positions passed on both seeds. The open set audit found zero crossings. [Entrance](img/W40-tomb-door.png) · [Closed stone](img/W40-tomb-closed.png)

[Four views](img/W40-tomb.png) · [Outline](img/W40-tomb_outline.png) · [Style](img/W40-tomb_style.png) · [Close-ups](img/W40-tomb_close.png)

## W40-net — Build a weighted fishing net in hanging and folded forms

John 21:6–11 supplies the fishing net. The two kinds show the drying rig and a folded spread on the ground. Both versions passed on both seeds. The close-up warnings mark the woven strands crossing each other and their perimeter cords. [Folded views](img/W40-net-folded.png) · [Folded close-ups](img/W40-net-folded_close.png)

[Four views](img/W40-net.png) · [Outline](img/W40-net_outline.png) · [Style](img/W40-net_style.png) · [Close-ups](img/W40-net_close.png)

## W36-change — Close both ends of the Ginosar hull and add fishing gear

The planks seat in solid posts at the bow and stern. I inspected both ends from below and sampled the join along both posts. The mast and two oars lie on the floorboards; the outer hull darkens at its waterline. Both seeds passed. The short post heels in the close-ups are intentional. [Bow from below](img/W36-underside.png) · [Stern](img/W36-stern.png) · [Interior](img/W36-interior.png)

[Four views](img/W36-change.png) · [Outline](img/W36-change_outline.png) · [Style](img/W36-change_style.png) · [Close-ups](img/W36-change_close.png)

## W26-unhewn-fix — Stack broken fieldstones and reuse the charred campfire logs

The unhewn stack uses irregular, flat-sided fieldstones with chipped corners and a broad natural cap. Three logs use the campfire’s charred wood geometry. Both altar seeds passed, and I rechecked both campfire seeds after extracting the existing log builder.

[Four views](img/W26-unhewn-fix.png) · [Outline](img/W26-unhewn-fix_outline.png) · [Style](img/W26-unhewn-fix_style.png) · [Close-ups](img/W26-unhewn-fix_close.png)


## David, shot 22 — background study for review

[Original and revised at 40 seconds](img/David-shot22.jpg)

The throne back has rounded cedar moulding and a small palm relief. Recessed panelling sits below trowelled plaster. The hanging has a thick wool body, a weighted hem, and muted woven bands. I rendered both halves at second 40 on the existing full timeline, using its framing, performance, lighting, and focus.

Both seeded piece checks passed at 54,208 triangles. The close-ups show the flagged palm relief branches joining the carved stem and the crest rail entering the stiles. The set audit found no crossings or floating parts. The comparison is the single review image for this study.

To preview locally, open `throne.html?anim=full` and use the preview mount in the console after the page is ready.

```js
const { mountDavidBackground } = await import('./world/room_david.js');
mountDavidBackground(window.__scene, window.__charRoots()[0].parent);
window.drawFrame(40);
```

The previous queue is paused while this shot is reviewed.


## David’s room — cedar doorway and upper wall proposal

[Wide view](img/David-upper-wide.jpg)

One continuous cedar cornice ties the pilasters together. A rounded, layered arch and two broad scrolls pick out Nathan’s entrance, so the rest of the upper wall can stay quiet. Cedar and Tyrian carpenters come from 2 Samuel 5:11. The carvings are a design proposal inspired by regional Iron Age architecture.

The wide render uses the existing `above&body2&set2` room and its lights, with the cast posed at second 40. `mountDavidUpper(scene)` mounts the proposal for review. Both piece runs passed at 20,576 triangles, and the set audit passed. The flagged ends are the pilaster tops seated into the cornice. Nine rays through the opening confirmed the proposed surround clears the passage.

## David’s room — wool runner and limestone step proposal

[Wide view](img/David-floor-wide.jpg)

A madder-coloured wool runner has a raised pile, three indigo lozenges worked into that surface, a rounded binding and short tied ends. The dressed-limestone tread has a broad rounded nose carried by three fitted riser blocks. The tread is still 20 cm high, so the seated pose still meets it. There is a small gap between the rug fringe and the step.

The wide view uses the existing room and cedar doorway. Mount the study with `mountDavidFloor(scene)` from `room_david_floor.js`. Both seeded checks passed at 44,624 triangles, and the set audit found no crossings or floating parts.


## Rehoboam kitchen and props — grey blockout

The chest-height portrait view puts the sister who tells the truth on the left and the listener with the mug on the right. The second portrait camera is closer and oblique for shot 40. The room clears for that shot, with the scroll and mug under the pendant. The seated figures in the dialogue preview are scale stand-ins. The camera and seat positions are in the builder. The pendant and back window establish the sources for the warm and blue evening light in the next pass.

[Dialogue camera](img/Rehoboam-kitchen-dialogue.jpg) · [Empty-table camera](img/Rehoboam-kitchen-empty.jpg)

- [1.30 m ox yoke, two angles](img/Rehoboam-yoke.jpg)
- [0.27 m rolled answer, two angles](img/Rehoboam-scroll_answer.jpg). The dark grey cord marks the red tie for the color pass. The same builder is used on the kitchen table.
- [Thick coffee mug, two angles](img/Rehoboam-mug.jpg)
- [Dark crown cloth and low stand, two angles](img/Rehoboam-crown_cloth.jpg)

All five passed `piece.mjs` and the kitchen passed `set_audit.mjs`. Review is for layout, scale and silhouette.


## Rehoboam kitchen and props — review of d8df771

The 0.85 m table and closer seats fit both faces and the tabletop in the portrait two-shot at 3 m. The tighter sister and listener cameras put each head around one fifth of the frame. The stills use stand-ins for seat and camera review. For the empty shot I kept the camera and raised and reduced the pendant. It casts warm light across the tabletop, with cooler evening light from the blue window and a quiet wall behind the seats.

[Two-shot](img/Rehoboam-color-kitchen-dialogue.jpg) · [Sister close-up](img/Rehoboam-color-kitchen-sister.jpg) · [Listener close-up](img/Rehoboam-color-kitchen-listener.jpg) · [Empty table](img/Rehoboam-color-kitchen-empty.jpg)

- [Scroll](img/Rehoboam-color-scroll_answer.jpg) uses the hall’s seal and roll geometry. The roller tips seat into the ends and the wax faces the kitchen cameras.
- [Yoke](img/Rehoboam-color-yoke.jpg) has two broad neck reliefs in the beam and thicker bows.
- [Mug](img/Rehoboam-color-mug.jpg) has a continuous handle seated into the cup wall at both ends.
- [Crown cloth](img/Rehoboam-color-crown_cloth.jpg) hangs in broad folds to the floor.

I checked the rough cut against the shot list. The kitchen set applies to shots 35 and 38–40. Shot 41 is the café, where the scroll can recur. This batch delivers the set, props and review stills.

All five pieces passed `piece.mjs` with seeds 1 and 2. The kitchen passed the set audit and open-end check.


## Rehoboam kitchen — dimensions for the real cast

The builder now makes the room 1.35× wider and deeper and raises the floor-relative shell, counter, window and pendant dimensions by 1.2×. The table is 1.105 m long with its original 0.759 m height and 0.91 m depth. The seats are 1.61 m apart at the original 0.474 m seat height. The mug is in front of the listener, with its handle turned away from her palms. Its anchor follows the mug, and the exit and camera positions reflect the enlarged room.

Warm plaster, a pale ceiling and a lit pendant replace the waiting-room palette. The counter has a kettle, fruit bowl and plant. The oven towel and the child's drawing with fridge magnets are visible from the second angle. The window shows softly blurred house lights at dusk. The mug and scroll are the only objects on the table.

[Four shots with the real cast](img/Rehoboam-kitchen-real-cast.jpg). The stills are `modern.html?set=kitchen` using `SHOT(1..4)`. For this preview I omitted the scene’s temporary sizing and mug-placement overrides in the render server. Remove both overrides when taking this builder so the set scales just once and the mug stays with its published anchor.

The piece checker passed at both seeds. The set audit reported zero crossings and the open-end audit reported zero open ends. I inspected all four real-cast stills. The static scene gate passed its frame-brightness check, the only check this kitchen scene currently declares.


## Rehoboam kitchen — constructed room

The truth-telling sister keeps a tidy kitchen that gets used, from the kettle near the fridge to the dish brush by the sink. A child leaves drawings on the freezer and someone puts a chair cushion back on after dinner.

The fitted kitchen now has separate framed cabinet doors, drawer pulls, a recessed toe kick, worktops, a sink under the sash window, and a cooker with hob plates, oven glass and rail. Its oak floor uses staggered boards. The work wall is tiled in a running bond in muted celadon. The table uses five oak boards over an apron and inset legs. The chairs use slats, stretchers and tied cushions. The sill and cotton valance break up the window outline without filling the area behind faces.

The room keeps its existing lighting positions, table height, cup and scroll blocking, and camera setup. The listener seat anchor and chair include the extra 5 cm of clearance. The review server strips only the temporary 5 cm chair adjustment from `modern.html`; remove that one adjustment when taking this revision.

[Four real-cast shots](img/Rehoboam-kitchen-constructed.jpg) · [Nine components, two angles each](img/Rehoboam-kitchen-components.jpg)

The before/after wide-view medians from `room_level.mjs` are 132 and 135. The rebuilt wide view has 627 visible parts, 265 instanced boards, 12 surface classes, and luminance percentiles of 65 / 135 / 213. Shot 4 has 329 parts, 265 instanced boards, 10 surface classes, and luminance of 58 / 124 / 208. The individual backsplash tiles are counted under visible parts. The wide view’s darkest tenth stays at the approved kitchen’s 65, five points above the café baseline range.

I inspected the real cast in all four shots and the nine components from two sides. The close-ups caught floor glare and a reflection that obscured the window view. I made the oak satin and reduced the pane’s direct reflection. The drawing and fridge magnets now rest against the new door. The chair’s rear uprights intentionally extend above the top slat, and the window sill projects beyond its casing. Both seeds passed the assembled piece check, with no crossings or open ends in the set audits.

Next to the café and palace references, this keeps the construction visible at each scale. The residential kitchen is quieter behind the faces, with ordinary oak boards, sage-painted frames, and a narrow splashback instead of café shelving and a commercial counter.

The real-cast wide shot also passed the static scene gate with the temporary chair override omitted. The gate confirmed the subjects fit the frame, thigh-to-seat contact within 2 mm, and the seat height within the knee-height ratio.


## Rehoboam living room — shots 32–34 and 43–44

He lives alone and keeps the things he uses in good repair, from the reading lamp to the low table. He leaves a notebook within reach to think things through, then reaches for the phone when he still cannot decide.

The room has narrow-laid oak, a low paneled wall, ceramic on the window sill, closed linen drapes, and plaster behind his face. The left lamp and the recessed night window define the two sides of the light. The couch has a timber frame and feet, three 0.58 m-deep cushions at 0.30 m with piping, a sloped back and a folded throw. Its inside width is 1.59 m. The 0.90 m × 0.50 m coffee table has a 0.27 m top at z = −1.05, with its shelf, legs and runner clear of the specified shoe space.

`living_room.js` exposes `couchSeat`, `scrollSpot`, `tableTop` and `lamp` in metres and preserves the requested medium camera. Call `build({ showScroll: true })` for shot 43. Leave the existing phone light and performance with the scene. The preview server substituted the new set into the existing man-and-phone setup for the stills and static gate.

[Wide, medium and close shots with the real cast](img/Rehoboam-living-room.jpg) · [Couch, table and lamp from two angles](img/Rehoboam-living-components.jpg)

The kitchen window follow-up splits the backsplash around the opening and stops it at the sill. The tiles no longer cover the lit house windows. [Kitchen wide shot](img/Rehoboam-kitchen-windows.jpg)

With the real cast, `room_level.mjs` measured 308 visible parts, 11 roughness classes and 37 / 135 / 186 brightness in the medium. The room overview measured 520 parts, 11 classes and 35 / 118 / 177. The tool counts boards and tiles in its visible-part total because the strips and 38 sill tiles are individual meshes. Shown beside the café, the apartment has comparable detail in the joinery and floor, with a quieter face background, a paneled lower wall and its own slate, oak and rust palette.

The set, lamp, couch and coffee table passed their piece checks, including a set seed with the scroll present. The set audit had zero crossings and open ends, and the static seated-cast gate passed. Close-view review caught a clipped hairline and a hard shadow on the plaster. I reframed the close-up, softened the room shadow and checked that the seal reads against the cushion. The phone still uses the existing UI as a framing aid.


## Rehoboam’s private room — shots 18, 20–23 and 31

Rehoboam uses the room as a retreat from court. His friends come here often enough that the cups, cushions and lamp stands have their places.

The four living-room files now match the revised versions on main. The private room follows the dimensions confirmed in the PR: king (0, −1.16), loud friend (1.10, −0.40), small friend (−0.84, −1.05), quiet friend (−1.30, 0.13). Seat tops are 0.54 m above the floor. A 0.52 m table radius and 0.60 m of radial space leave 4 cm of extra clearance at the king and about 5 cm at the loud friend. The pedestal table stays at 0.41 m. The left doorway is x −2.20, the right opening is x 1.60 with stepped stone starting above 2.07 m, and the wide lens is 52°. Oil lamps remain below the faces and out of the walk, with the right lamp in the gap between the king and loud friend. The jar sits on a shelf and the jug and cups stay on the table.

The build exposes `userData.anchor.seats`, `tableTop`, `door` and `lamps` plus the wide and close cameras. The hall doorway and roof beams use the existing palace builders. Pale plaster, low cedar panels, laid limestone, wool and two clay lamps continue the palace materials. The review stills use the real Rehoboam cast in static seated poses and temporary review lighting.

[Wide camera](img/Rehoboam-private-wide.jpg) · [Close camera](img/Rehoboam-private-close.jpg)

I inspected table and stool from two angles and the room from both requested cameras. I moved the visible right lamp into the gap between the seated figures so its flame reads in both views. The stools and both room seeds passed the piece check. The table’s radial boards stop inside the outer rim. The piece checker flags the corners of their bounding boxes in its poke heuristic. The tray jug and reserve jar have two inherited open handle tube ends buried in their joins. The room’s set and open-end audits report zero crossings and zero visible openings.

The wide view measured 565 parts, 11 surface classes and brightness percentiles 30 / 124 / 193. The close view measured 308 parts, 11 classes and 67 / 128 / 200. The close shadow percentile is above the wide-view reference range. Dressed floor stones are separate meshes and count under parts.

## Shechem beyond the square

The same city geometry sits beside the palace for shots 6, 7, 9/28, 24 and 29. The street continues through the south gate and bends between close houses. The town rises in terraces to either side, and the reverse view catches the higher northern district above the palace. The foreground square and crowd marks stay clear. The shot 7 angle is low enough that the existing near wall masks most of the city, as the supplied camera shows.

Hide these four existing nodes when adding the city: `Gerizim and Ebal`, `Northern ridge behind palace`, `House beyond gate west`, and `House beyond gate east`. The builder exports this list as `REPLACES`. It leaves `outside_palace.js` untouched. The five review stills use the actual square and temporary neutral light; the crowd stays with the scene.

[Shot 6](img/Rehoboam-city-06.jpg) · [Shot 7](img/Rehoboam-city-07.jpg) · [Shots 9 and 28](img/Rehoboam-city-09.jpg) · [Shot 24](img/Rehoboam-city-24.jpg) · [Shot 29](img/Rehoboam-city-29.jpg)

Seed 9 measured 107,835 triangles and 0.39 s build time in headless Chromium. For the next visual pass I would give the gate street a more pronounced, flatter turning landing so the climb reads in stages.


## New cast from independent sculpts

| Character | Role and silhouette | Remaining refinement |
|---|---|---|
| Loom keeper | An older dyer in a short, weighted silhouette and a woven head wrap. | The wrap could read more as folded linen in close-ups. |
| Kiln keeper | A broad potter with a low head and flattened nose. | His apron would benefit from a dedicated lifting pose. |
| Steps runner | A narrow messenger with tall proportions and a swept hairline. | The stride is best at a quick walk and can use more shoulder turn when she stops. |
| Oil counter | A storekeeper with a long bridge, deep jaw and full-length tunic. | The beard is a single simple mass in this proposal. |
| Cistern keeper | A neighbour with a round head, low coils and a wide skirt. | The coil silhouette needs more distinction from the back. |
| Hillside surveyor | An older stone setter with a receding hairline, long nose and wide elbows. | The beard and bald crown could use more middle-sized forms. |

The loom keeper, kiln keeper, and steps runner are the three finished proposals. All six use independent skull, body and garment geometry. I used the repository's existing cast as a style comparison, with no outside character references. I varied the skull and body proportions separately and used closing skin at the hairline and a sleeve that bends as one surface. The kit could borrow the independently sized silhouettes and sample face attachments from each head's own surface.

[Six proposals](img/Codex-cast-proposals.jpg) · [Finished three beside the existing cast and silhouettes](img/Codex-cast-lineup.jpg) · [Walking poses](img/Codex-cast-walk.jpg)
[Five expressions for the loom keeper](img/Codex-loomkeeper-faces.jpg) · [Five expressions for the kiln keeper](img/Codex-kilnkeeper-faces.jpg) · [Five expressions for the steps runner](img/Codex-runner-faces.jpg)

The official person test supplied the turnarounds, head and hand close-ups, expressions, silhouettes, and stride frames. The stock back-test page expects legacy PEOPLE descriptions, so I supplied the free-design objects through a scratch adapter to the same body-audit code. All six came back clean. A separate 12-sample stride check keeps their soles at or above the floor.

## Shechem street finish

The eight roadside houses closest to the gate have recessed masonry windows, plank doors, thresholds, worked beams and yard pieces. The road blends into the gate approach, and the oak has additional visible roots and a fitted limestone ring. The clear street and its existing low roofline remain the route through the site. The film angles keep most joinery small, so the road-level angle is included for close review. [Four film cameras and two layout views](img/Shechem-street-finish.jpg)

The city material check returned an empty list after adding grain to the dry grass and oak foliage.

## Shechem palace frontage

Add `palace_front.js` beside `outside_palace.js` at the same origin. The piece supplies upper and lower barred window reveals, cedar lintels and beam ends, and two clay lamps on brackets. The guard anchors are x ±2.20, y 0.663, z 1.38. The shot 29 camera and an oblique check use the square's lighting, with the king previewed in the doorway. [Facade review](img/Shechem-palace-front.jpg)

## Loom keeper and steps runner revisions

The loom keeper and steps runner are the two finished figures. The kiln keeper was removed from the cast module, and the oil counter, cistern keeper and hillside surveyor remain proposals. Both finished figures retain independent head and body shapes. Their hands use the clay character kit rigs, and their feet and sandals come from `feet.js`.

The eyelids move over the eye surface, the eyebrows follow the sculpt, and the sleeves bend through each elbow. The cloaks, apron and shoulder patches were dropped from these designs. The keeper’s low shoulder line and full tunic contrast with the runner’s taller head, short hem and longer legs. The keeper’s wrap still reads as one close-tied shape in a wide shot, and the runner’s stride is a measured walk.

I reviewed the figures from all sides, in five expressions and during a walk. The body-audit adapter reported both clean in four head poses. A 24-sample walk test also confirmed that at least one sole was planted in every frame and that neither sole went below the floor.

[Lineup and silhouettes](img/Codex-refined-lineup.jpg) · [Loom keeper close-ups](img/Codex-loomkeeper-refined.jpg) · [Steps runner close-ups](img/Codex-runner-refined.jpg) · [Walk cycle](img/Codex-refined-walk.jpg)

## Shechem crowd follow-up

I took the city road file from main to resolve the oak and awning conflict. Film views 6 and 29 loaded with `smooth: []`.

The runner's rear hem eases outward with the stride. Her feet sit slightly farther forward, and the shorter step lets the shins stay under the cloth. In 24 walking poses, sampling both sides of the covered shin gave at least 7.9 mm of rear clearance and 21.8 mm of front clearance. All three figures kept one planted sole in every pose. The stock wardrobe test passed, and the repository's body audit reported all three clean through the free-sculpt preview adapter.

The loom keeper carries a cedar shuttle and a tied ball of dyed wool. The runner carries a leather dispatch bag with a short handle. Swept locks, wrap folds, overlapping seams, belt folds and a lighter worn hem follow the sculpt, and the cloth uses the kit's bump texture. The shuttle and wool are easiest to distinguish in a three-quarter view. The bag crosses the runner's tunic in profile as a camera overlap and reads most clearly in the front view.

The new basket mender is a short, broad, older woman with a strong forward lean and three baskets held close to her back in a leather harness. The load accounts for the pose and changes her silhouette. The front view hides much of the load, while the side and back show the stack and supports. The kit could reuse the way the hem moves with the legs and the way an occupation reads in the silhouette when the character carries their work. I used the repository cast and the character brief as references. The baskets, shuttle and bag are design guesses.

[Lineup and silhouettes](img/Codex-crowd-round-two.jpg) · [Turnarounds](img/Codex-crowd-turnarounds.jpg) · [Expressions](img/Codex-crowd-expressions.jpg) · [Side and front walking views](img/Codex-crowd-walk-round-two.jpg) · [Hands and carried things](img/Codex-crowd-carry.jpg)

## Character style pass beside the main cast

I used the main cast in the same character-test lineup as the reference. The three revised characters have higher sleeve starts, shaped shoulder caps and bound collars. I restored the original facial proportions and expression shapes after the first sculpt pass made them look compressed. The upper lids use a smoother edge. The mender's mouth sits slightly lower so it can still be read under her nose. Carved locks, a flax-colored tied headcloth, stronger folds below the belt, and tied sashes give the forms the same degree of finish as the reference cast.

The basket mender's hips sit under her weight. Her rounded back and forward neck carry the bend while the hem falls nearly level. The lowest basket sits against the clothing, and the brown harness follows the outside of the tunic and sash. Her left hand closes around the narrower section of the strap. The loom keeper keeps her weaving shuttle and tied wool, and the runner now carries a drawstring pouch. The props use the kit's fitted pole grip, with the wider parts of each prop beyond the fingers.

I inspected front, three-quarter, rear and side views, plus the walks and enlarged contact views. The stock wardrobe test and the repository body audit passed. In a separate geometry check over 24 walking poses, the basket straps cleared the tunic, sash and sleeves, and the sampled handles cleared the hand meshes. The runner still kept clearance at the back of the hem. The basket mender's waist strap reads most clearly in the three-quarter and side views.

[Before and after beside the main cast](img/Codex-character-style-comparison.jpg) · [Turnarounds](img/Codex-character-style-turnarounds.jpg) · [Expressions](img/Codex-character-style-expressions.jpg) · [Grip close-ups](img/Codex-character-style-grips.jpg) · [Walking views](img/Codex-character-style-walks.jpg)

## Cast fit review with the farmer and tall elder

The revised lineup uses the same camera, cast and lights as the previous lineup. All three keep their original skull proportions. I shaped the nose bridges, tips and wings, modeled thicker overlapping locks on the runner and mender, and kept the loom keeper's folded headcloth. The heads sit above the collars with about 4 cm of neck beneath the chin. The hands now use a common scale of 0.94, with upper arms and forearms sized from the kit ratios. The hem trim is part of the continuous tunic mesh, including the underside, so it stays joined through the folds and walking poses.

On the basket mender, the chest and belly now carry the drape forward. Her shortened nose opens up the view of the mouth. Flat leather shoulder bands meet at the chest and use a narrower section in the grip. The waist loop is gone. The side of the lowest basket follows the back of the tunic, with the body and two neighboring bindings measuring about 1.5 to 2 mm of clearance at their closest points.

The body audit and wardrobe check passed. A sampled contact check across 24 walking poses found no strap intersections with the tunic, sash, sleeves or hand. The loom keeper's shuttle and wool and the runner's pouch also cleared the sampled hand surfaces. The runner retained over 10 mm of rear shin clearance in the 24-pose walk check.

[Before and after](img/Codex-cast-fit-before-after.jpg) · [Head, neck and shoulders beside the farmer and tall elder](img/Codex-cast-head-neck-shoulders.jpg) · [Basket fit and expressions](img/Codex-basket-mender-fit.jpg) · [Hem turnarounds](img/Codex-cast-hem-turnarounds.jpg)

## Keep the original designs

The previous pass changed the expression of the original sculpts by reshaping their noses and placing all three heads on a taller, similarly shaped neck. I returned to each original nose silhouette and earlier hair shape. The loom keeper and runner have a shallow transition where the wing meets the bridge. The mender keeps her original rounded nose character, with a small lift at the tip and just enough reduction in depth to make room for the mouth.

I fit each neck from the collar to the underside of its own jaw. The runner has a narrower join, the loom keeper's jaw has its own depth over the collar, and the mender's neck comes forward underneath the head and meets a neckline sewn into her garment. The mender stands closer to upright, with a slight curve through her upper back. Her hips sit above a lightly staggered stance. The previous clothing trim, hands and props remain in use. I fitted the shoulder straps again around the new posture and grip. The body and wardrobe checks passed, and the sampled straps and handholds cleared their meshes through 24 walking poses.

[Same-angle face and neck comparison](img/Codex-cast-jaw-neck-comparison.jpg) · [The mender in profile and walking](img/Codex-basket-mender-posture.jpg) · [Lineup beside the existing cast](img/Codex-cast-touchup-lineup.jpg)

## Hair and fitted props

The runner and basket mender each have 40 shaped locks. The runner's layers sweep forward from an off-centre crown, with two lifted locks at the cowlick. The mender's thicker rear locks gather into a coiled nape knot. The loom keeper has three modeled turns of cloth, with folds, tied ends and hair at the temples. I looked at the back in grey to check the layering without colour. The ears have a rolled outer rim, a recessed bowl and a lower lobe.

The wool and pouch hang from their necks under the closed fists. I fitted the fixed section of each cord through the kit grip and left room for the two ends to move with the load. The kit's carry solver drives the swing. The mender's harness joins at a chest clasp, and the worn basket rests along the robe across its lower wall and nearby bindings. I eased the sleeve into the shoulder. Across two walk cycles the contact check found no crossings deeper than 4 mm in the sampled grips, cords or harness. Both held objects reset to their first pose after a cut. The lowest basket wall and three nearby bindings measure 1.5 to 2 mm from the robe at their closest points.

[Colour front, three-quarter, side and rear views](img/Codex-cast-hair-colour.jpg) · [The same views in grey](img/Codex-cast-hair-grey.jpg) · [Walking views and harness close-up](img/Codex-cast-held-worn.jpg)

## The basket mender

She is about sixty-three and has spent forty years walking repaired baskets back to their owners, stopping at the doors of people who know her by the sound of the wicker. She still has the strong hands that let her wind wet reed tightly, and she tested the chest clasp with a tug before she left this morning. She tied her hair herself with both hands, sweeping the thick grey sections back with her palms and turning them into a low knot just off centre. Her ears are broad and fleshy, with a soft fold around the hollow, and a low upper eyelid gives her the patient, appraising look she uses to judge a broken rim. The load has rounded her upper back a little, and the cloth is fullest over the shoulder that has carried it for so long. She wears her sleeves loose enough to work in and turns her wrist easily to steady the strap. She is proud that a mend she makes will bear the weight it did when it was new.

### First comparison

Beside the farmer and old woman, three things weakened her design. Her small forelock ends and the gaps behind them looked like separate pellets, even though she would gather her hair in broad handfuls. The ears had thin, edged hollows that looked cut out, while the farmer's ear held its shape as a solid piece of clay. Her raised arm carried a sharp join at the shoulder, and the old woman's sleeve had a single calm line down from the neck. Those are the three shapes I worked on first.

### Second comparison

The first joined-sleeve render still gave the working shoulder a high bump, the neckline binding spread into a pale patch, and the knot read as a little flower from behind. I lowered the shoulder into the slope of the chest, brought the binding back to the neck opening, and shaped the knot as two turns tucked into the swept hair.

### Final fit

I repeated the full-body and close comparisons after fitting the wool under the harness. The bent sleeve now flows into the chest on the same continuous garment. The ears use a single closed sculpt each, and the broad locks sit over a closed grey layer. I used the fitted garment on the current grip and pose, with the harness and basket in their original positions. The closest sampled points on the basket wall and three low bindings are still about 2 mm from the garment. The 24-pose fit check measured a worst sampled contact depth of 2.4 mm, below the 4 mm limit. The tunic and both ears each measured as one connected, closed geometry.

[Full-body comparison](img/Codex-mender-cast-comparison.jpg) · [Head, shoulder, hand and waist](img/Codex-mender-detail-comparison.jpg) · [Walk and expressions](img/Codex-mender-finished-walk.jpg)

## Haman’s courtyard mast

The mast stands 23 m tall in a house courtyard with a low blue-and-gold rosette course. Four cedar lengths meet at banded splices, and a short tied line marks the rope attachment near the crown. The pivot stays at the foot through the raise. The low stage rests on a timber trestle. The hinge assembly, woodwork and courtyard are conjectural.

I inspected the three angles and checked five positions from resting to upright. The asset uses 45,446 triangles. In a second pass, I’d group the ground tools closer to the footing and give the hammer and offcuts clearer silhouettes. The front view reads the scale well, but those small details are easy to miss beside the jars.

[Front at eye height](img/Haman-gallows-front.jpg) · [Looking up from below](img/Haman-gallows-below.jpg) · [Side](img/Haman-gallows-side.jpg)
