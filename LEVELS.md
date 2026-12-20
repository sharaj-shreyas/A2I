# Cipher Paper — Level Guide & Answer Key

Spoilers. Generated from the comments in `src/levels/chapter*/index.tsx`; the code is the source of truth.

Conventions the game teaches without words:

- A 3×3 arrangement maps to the keypad (top-left = A … bottom-right = I).
- A count of *n* things means the *n*-th letter (1 = A … 9 = I); level 05 shows the key.
- Dots / pips beside things give their order.
- The "stairs" icon (three growing dots and an arrow) means *order small → large*; reversed means large → small.

## Chapter 1 — Alignment & Negative Space

| # | Level | How it works | Answer |
|---|---|---|---|
| 01 | Clean Join | Left bar holds half an F. The long right bar carries three candidate right-halves (E, F, D). All three click into place, only F joins cleanly. | **F** |
| 02 | Twin Figures | A figure and its upside-down twin. Aligned, the seam shows a 3×3 map with a start dot, then moves: ↑ → →. G → D → E → F. | **G D E F** |
| 03 | Stretching Hounds | Two overlapping hounds; their legs are half-letters. Stretch the front hound until the halves pair up: B H A D. | **B H A D** |
| 04 | The Zipper | Unzip the pocket. Inside: nine buttons and a thread sewn from a knot to a needle. Follow it: C → E → G → H. | **C E G H** |
| 05 | The Key | A strip under a sliding cover pairs each letter with a count (the key for the whole game). Three ladybugs show 5, 1, 8 spots → E A H. | **E A H** |
| 06 | Stacked Stones | Each stone has one hole. Slide it along to find the dot hidden in its row. Top to bottom: C, D, H. | **C D H** |
| 07 | Two Combs | Mesh the combs. Three gaps survive under B, D and G; ordered small to large (stairs icon): G, B, D. | **G B D** |
| 08 | The Accordion | Squeezed, its inner folds hide their marks. Stretch it: the folds carry 4, 9 and 2 dots → D I B. | **D I B** |
| 09 | Sliding Screens | Three perforated screens. Only one arrangement lets light reach three marks at once; the marks number themselves 1–3: I, A, F. | **I A F** |
| 10 | The Totem | Four carved heads. Lined up, a single cut line runs over a 3×3 of dots from the big dot: A B C E G (a "7"). | **A B C E G** |

## Chapter 2 — Stencils, Cutouts & Overlays

| # | Level | How it works | Answer |
|---|---|---|---|
| 11 | Three Leaves | Nine leaf outlines on a 3×3. Each leaf fits exactly one outline; its dots give the order. Leaf 1 → H, 2 → C, 3 → D. | **H C D** |
| 12 | The Perforated Card | A card with three numbered holes. Only one spot frames a whole letter in every hole: B, G, E. | **B G E** |
| 13 | Keyhole | Look through the keyhole. Four letters carry 1–4 tally marks: D I C A. | **D I C A** |
| 14 | The Window Frame | Pin the 3×3 window to the four nail marks. Three panes hold a dot; small → large: F, A, H. | **F A H** |
| 15 | Tracing Film | Trace the left picture and lay the film on the right one. The three cells that differ, in reading order: B, F, G. | **B F G** |
| 16 | The Spiderweb | Centre the web on the fly. Thick strands cross three letters; read clockwise from the spider: E, B, I. | **E B I** |
| 17 | Transparencies | Three clear films, each with random-looking strokes. Stack all three on the frame: E I C. | **E I C** |
| 18 | The Ruler | Pivot the clear ruler on its pin until its edge touches the other pin. The letters on the edge, from the pivot outward: D H B F. | **D H B F** |
| 19 | Star Chart | Lay the chart over the sky so its stars match. Its numbered rings land on H, B, E. | **H B E** |
| 20 | The Clear Frame | A scribbled doodle hides letters. Inside the frame the scribble vanishes. Tagged 1–4: I, C, E, G. | **I C E G** |

## Chapter 3 — Rotation, Reflection & Symmetry

| # | Level | How it works | Answer |
|---|---|---|---|
| 21 | The Compass | Turn the dial until its star sits under the needle (north star above). Tail •, left ••, right ••• point to D, H, A. | **D H A** |
| 22 | The Mirror | Top halves of three letters. Slide the mirror until each reflection completes its letter: D H B. | **D H B** |
| 23 | The Record | Only a slot of the record shows through the sleeve. Spin it: three rim notches, small → large, sit by G, C, E. | **G C E** |
| 24 | Gear Train | Turn the big gear until its sun tooth is at the top. The small gear (•) and the right gear (••) then show I and B at their top markers. | **I B** |
| 25 | The Clock | The pond reflects the right time (upside down). Set the hands to it; each hand's tip lets a hidden letter through: hour • E, minute •• B. | **E B** |
| 26 | Origami | Tap a corner to fold it in. The back of each flap completes a letter. Flaps numbered • •• ••• → A, C, G (the unnumbered one is a dud). | **A C G** |
| 27 | Combination Dial | The needle starts on A. Follow the turns: ↻4 → E, ↺2 → C, ↻5 → H. | **E C H** |
| 28 | Light Rings | A lamp in the middle, three slotted rings (outer one fixed). Line the slots up: three beams light D, G, C (clockwise from the star). | **D G C** |
| 29 | Still Water | Three bats hang above a pond. Calm the water (drag the stone) and their reflections are letters: F B G. | **F B G** |
| 30 | The Windsock | Wind blows left to right. Turn the sock to fly with it; its three holes show I, D, B (hoop to tail). Any other direction shows nonsense. | **I D B** |

## Chapter 4 — Paths, Arrows & Grid Navigation

| # | Level | How it works | Answer |
|---|---|---|---|
| 31 | Snail Trail | The slime only glints under the lamp. Old slime is faint, fresh slime is bright, and the snail sits at the end: C B E H G. | **C B E H G** |
| 32 | Knight's Hoofprints | The knight only moves in L-jumps. It starts on A and left prints on B, F, G. Find its walk: A F G B. | **?** |
| 33 | The Ant's Rule | The key (top-left): an ant walks straight and turns right at a pebble. Start at G facing up, reach the anthill: G D E F I. | **?** |
| 34 | Pull It Taut | A tangle of string from a knot. Pull the end out until it is taut; it wraps the pegs in order: E B G F. | **E B G F** |
| 35 | Hedge Maze | Enter at D, leave by C. The lever swaps two gates; only one setting lets you through: D E B C. | **D E B C** |
| 36 | Bank Shot | The ball leaves D heading up-right and bounces like light off the cushions (see key) until it drops in the pocket: D B F H. | **D B F H** |
| 37 | The Torn Map | Five torn strips; the tears only fit one way. Start on the footprint (H) and stop after each move: ↑2 B, →1 C, ↓1 F, ←2 D. | **B C F D** |
| 38 | Footprints in Snow | Snow keeps falling, filling old prints. Oldest to newest: C E D G. | **C E D G** |
| 39 | Railway | Tap tiles to turn them until the line runs from the left edge to the right. The train then calls at B, D, H. | **B D H** |
| 40 | Laser & Mirrors | Tap mirrors to flip them until the beam reaches the eye. The mirrors it touches, in order: E B A G I. | **E B A G I** |

## Chapter 5 — Counting, Dots & Ordering

| # | Level | How it works | Answer |
|---|---|---|---|
| 41 | Loaded Dice | Every die shows 3 on top, so count every visible pip. Totals 6, 9, 11, 14 → B G D I. | **B G D I** |
| 42 | Tall Trees | Trees stand on hills and in hollows. Measure them with the stick; shortest to tallest: F C A H. | **F C A H** |
| 43 | Counting Petals | Bees hide some petals; shoo them away. Fewest to most petals: E(4) I(5) A(6) C(8). | **E I A C** |
| 44 | Domino Chain | Continue the chain from the 3: ends must match. Tap a domino to turn it round. In chain order: H C F A (the double four never fits). | **H C F A** |
| 45 | The Abacus | Each wire is a keypad row. Slide each bead to the count shown beside its wire: 2 birds, 3 fish, 1 stone → B F G. | **B F G** |
| 46 | Nesting Dolls | Open the dolls one by one. Each hides a letter with a number of dots; in dot order: D G B I. | **D G B I** |
| 47 | Bubbles | Pop the bubbles; only the starred ones count. Smallest to largest: C H A E. | **C H A E** |
| 48 | Glass Harp | Tap the glasses. More water, lower note (watch the wave). From the lowest note to the highest: F A I D. Widths make the levels lie. | **F A I D** |
| 49 | Tally Sheet | Notes cover the tallies; peel them away. Fewest to most: I(3) E(7) G(9) B(12). | **I E G B** |
| 50 | The Balance | Three blocks look alike. Weigh them; heaviest to lightest: H C D. | **H C D** |

## Chapter 6 — Light, Shadow & X-Ray

| # | Level | How it works | Answer |
|---|---|---|---|
| 51 | Torchlight | In the dark, moths gather round four letters: 1 G, 2 E, 3 A, 4 I. | **G E A I** |
| 52 | Shadow Play | Three hanging shapes cast shadows onto a 3×3 on the wall. Slide the candle until every shadow sits in a cell. By the shapes' dots: D C I. | **D C I** |
| 53 | Magnifying Glass | Specks of dust are tiny letters. Under the lens, four carry dots: 1 H, 2 A, 3 F, 4 B. | **H A F B** |
| 54 | X-Ray Cat | Slide the X-ray over the cat. Count, head to tail: 6 ribs, 8 fish bones in its belly, 3 tail bones → F H C. | **F H C** |
| 55 | Sundial | Swing the sun to each bird in turn (• •• •••). The gnomon's shadow points to G, then B, then E. | **G B E** |
| 56 | Negative | A, B, C are bait. Slide the negative over the paper: invisible white letters appear. Left to right: I G D. | **I G D** |
| 57 | Lighthouse | Sweep the beam over the dark sea. Three boats (• •• •••) shelter by letter-shaped islands: D, H, C. | **D H C** |
| 58 | UV Lamp | Hidden handprints on the house's 3×3 of windows, each with dots: 1 B, 2 I, 3 D, 4 F. | **B I D F** |
| 59 | Spotlight | Two layers of hanging cut-outs. Move the lamp nearer or farther: the near shadows grow faster than the far ones. When they merge: G I D. | **G I D** |
| 60 | Eclipse | Cover the sun exactly. In totality the corona shows four beaded flares; clockwise from the top: 5, 2, 9, 4 → E B I D. | **E B I D** |

## Chapter 7 — Physics, Gravity & String

| # | Level | How it works | Answer |
|---|---|---|---|
| 61 | Bell Ropes | Tangled ropes. Pull each numbered end; see which bell rings. 1 E, 2 G, 3 H, 4 C. | **E G H C** |
| 62 | Domino Run | Tap the pendulum to knock the dominoes. Some are too far apart; slide them closer. Letters show on fallen dominoes, in order: G A B E. | **G A B E** |
| 63 | Tilt Box | Tilt the box (arrows); the ball rolls until it hits a wall. Reach the hole in the fewest tilts. Where it stops: B H G D. | **B H G D** |
| 64 | Slingshot | Frosted panes hide letters. Pull back and fire to break the panes with bird stickers • •• ••• : I, G, C. | **I G C** |
| 65 | Balloon Basket | Bigger balloons lift more. Cut strings until the basket floats exactly at the line. The balloons left, left to right: C F H. | **C F H** |
| 66 | Hourglass | Tap to flip. As the sand drains, buried letters surface from the top down: D I G A (the upside-down bait gets buried). | **D I G A** |
| 67 | Iron Filings | Sweep the magnet over the filings; they snap into a hidden pattern: a 3×3 with 1, 2, 3 dots in I, B, D. | **I B D** |
| 68 | Seesaw | Drop a rock on the raised end; the bird is flung into the tree and shakes the leaves off one branch. By the rocks' dots: H F B. | **H F B** |
| 69 | Ball of Yarn | Pull the loose end to unwind the ball; the thread underneath runs from its knot around the pegs: A F G C. | **A F G C** |
| 70 | Pachinko | Each flipper knocks the marble one way. Drop a marble down each chute; only one reaches the starred cup. Its flippers, top to bottom: B F H. | **B F H** |

## Chapter 8 — Rhythm, Timing & Motion

| # | Level | How it works | Answer |
|---|---|---|---|
| 71 | Blinking Eyes | Nine eyes. Some only glance around; four blinks repeat after a pause: D I D B. | **D I D B** |
| 72 | Metronome | At each tick on the left, a letter flashes too fast to read. Raise the weight to slow it. The loop (after the silent beat): G I E C. | **G I E C** |
| 73 | Firefly | The firefly visits every flower but only blinks over three: once at E, twice at A, three times at F. | **E A F** |
| 74 | Conveyor Press | Sealed boxes ride left. Tap the press to crush one and read what was inside. Starred boxes after the flag: D A C. | **D A C** |
| 75 | Rain on the Pond | Drops hit four pads in turn, then the pond rests: H B F D. | **H B F D** |
| 76 | Hold Your Breath | At full breath the ribs part and letters show between them. Press and hold to stop the breath at the right moment: I C G. | **I C G** |
| 77 | The Fan | Hold the switch to slow the blades. From the ribboned blade, clockwise: H C E. | **H C E** |
| 78 | Heartbeat | The monitor is a 3×3. In each column the beat peaks in one row: middle, top, bottom → D B I. | **D B I** |
| 79 | Marching Ants | The ants march in a loop carrying letters. One walks backwards: start with it, then follow the march: C A G E D. | **C A G E D** |
| 80 | Signal Lamp | Count each burst of flashes; the long dark marks the start. 2, 9, 1, 7 → B I A G. Tap the lamp to restart. | **B I A G** |

## Chapter 9 — Transformation & Growth

| # | Level | How it works | Answer |
|---|---|---|---|
| 81 | Watering Can | Water every seed. Four grow into letter-plants; by their leaves (fewest first): E C A G. | **E C A G** |
| 82 | The Match | Burn off the dry leaves. Charred marks on three stones: 1 H, 2 D, 3 B. | **H D B** |
| 83 | Melting Ice | Hold the sun near each frosted cube until it melts. Each frees a fish; count its stripes, left to right: 3, 7, 1, 9 → C G A I. | **C G A I** |
| 84 | Pencil Rubbing | Someone pressed hard on the sheet above. Shade over the blank page to lift the dents: a map from the big dot: H E F C. | **H E F C** |
| 85 | Paint Roller | Roll paint across the wall: only the raised shapes catch it. I D E A. | **I D E A** |
| 86 | Hungry Caterpillar | Feed it leaves; after each it curls into a new shape. By the leaves' holes: I C D. | **I C D** |
| 87 | Tarnished Plate | Polish the plate. The engraving: start at the ring, follow the arrows (one is diagonal): E A D G. | **E A D G** |
| 88 | Fogged Window | Press and hold to breathe on the glass. Old finger-writing shows up in the fog: from the dot, G E C F. | **G E C F** |
| 89 | Lotus Day | Drag the sun from dawn to dusk. Petals open one by one; the lettered ones open in the order F I C H. | **F I C H** |
| 90 | Fossil Dig | Brush away the sand. Read the rock from the bottom (oldest) up: ammonite 7, fern 4, trilobite 5 → G D E. | **G D E** |

## Chapter 10 — Meta & UI-Breaking

| # | Level | How it works | Answer |
|---|---|---|---|
| 91 | The Missing Key | One key has lost its letter. The code starts with that key: E I B. | **E I B** |
| 92 | Behind the Keypad | Push the keypad aside: chalk counts on the panel, 8 9 4 5 → H I D E. | **H I D E** |
| 93 | Level Number | Look at the level's own number. 9 → I, 3 → C. | **I C** |
| 94 | Upside Down | The keypad has turned over. Press the keys in these places: top-left, right, bottom → I D B. | **I D B** |
| 95 | Echo | Level 2, played backwards: F E D G. | **F E D G** |
| 96 | The Sliding Picture | Each key nudges the tile at its own place into the gap. The keys that mend the picture are the answer: D E H I. | **D E H I** |
| 97 | Folded Edges | The page is folded in at every edge. Unfold the flaps: 1 D, 2 B, 3 F, 4 H (left, top, right, bottom). | **D B F H** |
| 98 | Two Halves | Left: lift the cups (one at a time). Right: the order of their marks. ▲ 1, ● 2, ■ 3 → A C G. | **A C G** |
| 99 | The Mirror | In the mirror a finger presses keys. Positions are flipped, so read the letters themselves: B F G A. | **B F G A** |
| 100 | The Tree | Shake the tree (drag the trunk side to side). Four loose fruits fall, one after another: F A D E. Then the forest blooms. | **F A D E** |

