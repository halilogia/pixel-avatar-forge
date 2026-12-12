# Architecture — Pixel Avatar Forge

**Pixel Avatar Forge** is a zero-dependency, cross-runtime (Node.js 18+ and browser) procedural pixel-art engine. Every module in `js/` uses an IIFE/UMD-style attachment to `globalThis.PixelForge` so the exact same rendering code runs in `<script>` tags inside `index.html` and in Node.js via `src/index.js`.

---

## System Overview

```mermaid
flowchart TD
    subgraph Entrypoints
        CLI["bin/paf.js (CLI & HTTP Server)"]
        API["src/index.js (Node.js CommonJS API)"]
        UI["index.html + js/app.js (Browser Studio)"]
    end

    subgraph Composition["Composition & Generators"]
        COMP["js/composer.js<br/>(48×48 Paper Doll, DNA, Expressions, Batch)"]
        ITEM["js/item-forge.js<br/>(32×32 Parametric Items, Condition, Rarity)"]
    end

    subgraph Traits["Modular Trait Libraries"]
        TB["js/traits-base.js<br/>(Backgrounds, Head Shapes, Clothes)"]
        TF["js/traits-face.js<br/>(Face Details, Eyes, Brows, Nose, Mouth)"]
        TH["js/traits-hair-acc.js<br/>(Hair, Facial Hair, Glasses, Accessories, Headwear)"]
    end

    subgraph Core["Core Engine & Encoding"]
        PG["js/pixel-grid.js<br/>(PixelGrid DSL, Bayer 4×4 Dithering, Outline)"]
        PAL["js/palettes.js<br/>(5-Tone Color Ramps)"]
        PNG["js/png-encoder.js<br/>(Pure-JS RGBA PNG + CRC32 + zlib)"]
    end

    CLI --> API
    API --> COMP
    API --> ITEM
    UI --> COMP

    COMP --> TB
    COMP --> TF
    COMP --> TH
    COMP --> PG
    COMP --> PAL

    ITEM --> PG
    TB --> PG
    TF --> PG
    TH --> PG
    PG --> PNG
```

---

## Module Dependency Order

Because `js/` modules attach to `globalThis.PixelForge` without a bundler, load order matters. Both `src/index.js` and `index.html` load them in this order:

1. `js/png-encoder.js` — IEEE 802.3 CRC32 table, PNG chunk builder (`IHDR`, `IDAT`, `IEND`), `zlib.deflateSync` (Node.js), and `scaleRGBA`.
2. `js/palettes.js` — Curated 5-tone ramps (`d0`, `d1`, `base`, `l1`, `l2`, `fantasy`) for `skin`, `hair`, `eyes`, `clothes`, `accent`, `glasses`, and `bg`, plus `rampMap`.
3. `js/pixel-grid.js` — `PixelGrid` canvas abstraction (`pixels` + `fgMask`), geometric primitives, `withMirrorX`, `BAYER_4X4` dithering, `paletteSwap`, `applyOutline`, `scaleNearest`, `blit`, `toPNGBuffer`, and `renderToCanvas`.
4. `js/traits-base.js` — `backgrounds`, `headShapes`, and `clothes` trait definitions.
5. `js/traits-face.js` — `faceDetails`, `eyes`, `eyebrows`, `noses`, and `mouths` trait definitions.
6. `js/traits-hair-acc.js` — `backHair`, `frontHair`, `beards`, `mustaches`, `glasses`, `hairAccessories`, `earAccessories`, and `headwear` trait definitions.
7. `js/composer.js` — `LAYER_ORDER` (16 layers), `EXPRESSIONS` (5 states), `mulberry32` seeded PRNG, `encodeDNA` / `decodeDNA` (25-field base-36 DNA), `compose`, `randomize`, and `generateBatchSheet`.
8. `js/item-forge.js` — 16 `MAT` material ramps, 24 `ITEM_DEFS` (32×32), `applyCondition`, `applyRarityGlow`, `renderItem`, and `generateItemsSheet`.
9. `js/app.js` *(browser only)* — Interactive studio controller binding DOM controls, `384×384` preview canvas, pixel grid overlay, DNA/seed inputs, and batch export.

---

## Runtime Boundaries

| Surface | Entrypoint | Output Targets |
| :--- | :--- | :--- |
| **CLI** | `bin/paf.js` (`paf`) | Single avatar PNG, 5-expression directory, batch sprite sheet PNG, single item PNG, Godot 4 asset pack (`avatars/` + `items/` + `manifest.json`), local HTTP studio (`127.0.0.1:4173`) |
| **Node.js API** | `src/index.js` | `PixelGrid` instances, `Buffer` PNGs via `grid.toPNGBuffer(scale)`, batch metadata JSON |
| **Browser Studio** | `index.html` | Live `<canvas>` rendering via `grid.renderToCanvas(canvas, scale)` and client-side PNG/JSON downloads |
| **Tests** | `tests/forge.test.mjs` | `node --test` verification of PNG encoding, `PixelGrid` primitives, deterministic DNA, expressions, all 24 items, and batch sheets |

---

## Key Architectural Decisions

- **Zero npm dependencies:** PNG compression uses Node's built-in `zlib.deflateSync` in `js/png-encoder.js`; the HTTP server in `bin/paf.js` uses Node's built-in `http` module with path-traversal protection.
- **Separate `fgMask` buffer:** `PixelGrid` tracks foreground pixels separately from background pixels (`grid.markForeground = layer.key !== 'background'`), allowing `applyOutline('#11111a')` to trace silhouettes accurately even when a non-transparent background is rendered.
- **Deterministic PRNG & DNA:** `Composer.mulberry32(seed)` guarantees identical configurations across Node.js and browsers, and `Composer.encodeDNA` serializes all 25 config fields into a compact `-`-delimited base-36 string.
