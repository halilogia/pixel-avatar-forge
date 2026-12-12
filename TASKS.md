# Tasks — Pixel Avatar Forge

Current task tracking for **Pixel Avatar Forge**.

---

## Completed
- [x] **Core Engine (`v2.0.0`)**: Parametric `PixelGrid` DSL (`js/pixel-grid.js`) with geometric primitives, `withMirrorX`, 4×4 Bayer dithering, `paletteSwap`, `applyOutline`, and `scaleNearest`.
- [x] **Pure-JS PNG Encoder**: `js/png-encoder.js` with CRC32 + `zlib.deflateSync` RGBA PNG output.
- [x] **48×48 Paper Doll Composer**: `js/composer.js` with 16-layer Z-order, 5 expression overlays, Mulberry32 seeded PRNG, 25-field base-36 DNA, and batch sprite sheet generation.
- [x] **Procedural Item Forge**: `js/item-forge.js` with 24 32×32 items across 6 categories, condition wear, and rarity glow.
- [x] **CLI & Godot 4 Export**: `bin/paf.js` (`avatar`, `expressions`, `batch`, `item`, `godot-pack`, `serve`).
- [x] **Automated Test Suite**: `tests/forge.test.mjs` covering core engine, items, expressions, and batch sheets (`npm test`).
- [x] **GPL-3.0 Relicensing & Documentation Suite**: Replaced `LICENSE` with full GNU GPL v3.0, updated `package.json` & `README.md`, and added `ARCHITECTURE.md`, `DESIGN.md`, `KNOWLEDGE.md`, `TASKS.md`, and `ROADMAP.md`.

## Active / Backlog
- [ ] Add CLI integration tests in `tests/forge.test.mjs` invoking `bin/paf.js` commands (`avatar`, `item`, `godot-pack`) against a temporary directory.
- [ ] Add a `paf items-sheet` CLI subcommand exposing `ItemForge.generateItemsSheet` directly from the command line.
- [ ] Add English/Turkish UI language toggle to the browser studio (`index.html` / `js/app.js`).
- [ ] Support custom JSON palette import/export in the browser studio and CLI.
