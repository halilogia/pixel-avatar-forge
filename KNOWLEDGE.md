# Knowledge Base — Pixel Avatar Forge

Technical reference and invariants discovered while building and maintaining **Pixel Avatar Forge**.

---

## Cross-Runtime Module Pattern
- All core modules under `js/` wrap their code in `(function (global) { ... })(typeof window !== 'undefined' ? window : globalThis);` and attach exports to `globalThis.PixelForge`.
- `src/index.js` requires the `js/` files in exact dependency order and re-exports `PixelForge` symbols as a CommonJS module.
- Avoid using browser-only APIs (`document`, `window`) unconditionally inside `js/pixel-grid.js`, `js/composer.js`, or `js/item-forge.js`. Always guard DOM access with `typeof document !== 'undefined'` (as done in `Composer.generateBatchSheet` and `PixelGrid.renderToCanvas`).

## PNG Encoding Without Dependencies
- `js/png-encoder.js` implements CRC32 (polynomial `0xedb88320`) and PNG chunk framing (`IHDR` color type `6` = 8-bit RGBA, filter `0` = None, `IDAT`, `IEND`).
- Compression uses Node's built-in `zlib.deflateSync(raw, { level: 6 })` lazy-loaded via `require('zlib')` so browser contexts that only use `<canvas>` (`renderToCanvas` / `toDataURL`) never fail on module load.
- Nearest-neighbor scaling (`scaleNearest` / `scaleRGBA`) must always be used for pixel art so edges stay crisp.

## Determinism & DNA Format
- `Composer.mulberry32(seed)` coerces `seed` via `Number(seed) >>> 0`.
- `Composer.encodeDNA(config)` serializes `DNA_ORDER` (25 keys) using base-36 integers separated by `-` (with `syncBeardColor` encoded as `'1'` or `'0'`).
- Any new trait field added to `createDefaultConfig()` or `LAYER_ORDER` must also be considered for `DNA_ORDER`—note that changing `DNA_ORDER` changes existing DNA strings.

## Layering & Outline Invariants
- `grid.markForeground` must be `false` for backgrounds and non-silhouette effects (like rarity sparkles in `ItemForge`) so `applyOutline('#11111a')` only traces the character or item silhouette.
- Expression overrides (`happy`, `skeptical`, `angry`, `shocked`) replace `eyebrows` and `mouth` *during* `LAYER_ORDER` traversal so `frontHair`, `beard`, `mustache`, and `glasses` still layer cleanly on top of them.

## CLI & Godot 4 Pack Conventions
- `bin/paf.js` `godot-pack` exports `cust_01`..`cust_N` with 4 expressions (`neutral`, `happy`, `skeptical`, `angry`), plus `shopkeeper_{neutral,happy}.png`, all 24 items, and `manifest.json` files using `res://assets/...` paths.
- `bin/paf.js serve` binds to `127.0.0.1` (default port `4173`) and enforces a `filePath.startsWith(rootDir + path.sep)` check to block directory traversal.

## Testing
- Run `npm test` (`node --test tests/forge.test.mjs`) after any change to `js/`, `src/`, or `bin/`.
- `tests/forge.test.mjs` verifies PNG headers/CRC32, `PixelGrid` primitives, deterministic DNA round-trips, all 5 expression overlays, all 24 `ItemForge` items, and headless batch sheet generation.
