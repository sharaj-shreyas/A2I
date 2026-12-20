# Cipher Paper

A zero-text, tactile visual-cipher puzzle game: 100 levels in 10 chapters, every one answered on the same 3×3 A–I keypad.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/ (relative paths, ready for Capacitor/Electron)
```

## Dev URL flags

| Flag | Effect |
|---|---|
| `?dev` | Unlock every level (the level grid shows all 100). |
| `?level=37` | Start on a level (combine with `?dev`). |
| `?gallery&from=1&to=20&cols=5` | Review sheet: renders levels side by side. |

Answers and design notes for every level: [`LEVELS.md`](LEVELS.md) (spoilers).

## Structure

```
src/
  engine/      GameShell, Keypad (incl. Ch.10 rules), RewardTree, SoundManager, progress, Gallery
  primitives/  Draggable, Rotatable, MaskReveal (Lens, HoleSheet), ScratchCanvas, useFrame
  levels/
    kit.tsx        shared drawing helpers (stroke font, pips, tallies, grids, icons)
    chapter1..10/  ten levels per file, each with a design comment
    registry.ts    the ordered list of all levels
```

A level is a React component that draws into a 1000×1000 SVG (`<Scene>`), plus an entry
`{ id, chapter, title, solution: seq('ABC'), component }` in its chapter's export.
Chapter 10 levels may also set `keypad: { blank | rotated | draggable }` and a `panel` component.
