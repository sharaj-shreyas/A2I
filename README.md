# Cipher Paper

A zero-text, tactile visual-cipher puzzle game: 300 levels in 30 chapters, every one answered on the same 3×3 A–I keypad.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/ (relative paths, ready for Capacitor/Electron)
```

## Online (optional, free)

Google sign-in, cloud save and a casual leaderboard run on Firebase's free Spark plan.
Follow [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md); without that config the game simply runs offline.

## Dev URL flags

| Flag | Effect |
|---|---|
| `?dev` | Unlock every level (the level grid shows all 100). |
| `?level=37` | Start on a level (combine with `?dev`). |
| `?gallery&from=1&to=20&cols=5` | Review sheet: renders levels side by side. |
| `?verify` | Re-solves every generated level (101–300) in the browser and reports any mismatch. |

Answers and design notes: [`LEVELS.md`](LEVELS.md) for 1–100 and [`LEVELS-2.md`](LEVELS-2.md) for 101–300 (spoilers).

## Levels 101–300 (generated)

Chapters 11–30 are built by `scripts/generate-levels.mjs`: each chapter is one puzzle family
(seesaws, cipher wheel, code breaker, sum grids, …) whose difficulty rises over its ten levels.
Every puzzle is brute-force checked to have exactly one answer. The output is
`src/levels/gen/levels.json`; rerun the script after changing a generator (same seeds → same levels).

## Structure

```
src/
  engine/      GameShell, Keypad (incl. Ch.10 rules), RewardTree, SoundManager, progress, Gallery
  primitives/  Draggable, Rotatable, MaskReveal (Lens, HoleSheet), ScratchCanvas, useFrame
  levels/
    kit.tsx        shared drawing helpers (stroke font, pips, tallies, grids, icons)
    chapter1..10/  hand-made levels 1–100, ten per file, each with a design comment
    book2/         levels 101–300: boards for the 20 generated families, sims, self-check
    gen/           generated level data (levels.json)
    registry.ts    the ordered list of all levels
```

A level is a React component that draws into a 1000×1000 SVG (`<Scene>`), plus an entry
`{ id, chapter, title, solution: seq('ABC'), component }` in its chapter's export.
Chapter 10 levels may also set `keypad: { blank | rotated | draggable }` and a `panel` component.
