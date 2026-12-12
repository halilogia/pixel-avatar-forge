# Changelog

All notable changes to Pixel Avatar Forge are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2026-12-12

### Changed
- Relicensed project from MIT to **GNU General Public License v3.0 (`GPL-3.0`)** in `LICENSE`, `package.json`, and `README.md`.

### Added
- Comprehensive documentation suite: `ARCHITECTURE.md` (with Mermaid system diagram), `DESIGN.md` (48×48 Paper Doll, 16-layer Z-order, 5-tone palette swapping, 4×4 Bayer dithering), `KNOWLEDGE.md`, `TASKS.md`, and `ROADMAP.md`.

## [2.0.0] - 2026-12-12

### Added
- **Parametric `PixelGrid` DSL** (`js/pixel-grid.js`) with `px`, `hline`, `vline`, Bresenham `line`, `rect`, `strokeRect`, `ellipse`, `circle`, `diamond`, `withMirrorX`, 4×4 Bayer `ditherRect` / `ditherMask`, `paletteSwap`, `applyOutline`, `scaleNearest`, `blit`, `toRGBA`, and `toPNGBuffer`.
- **Expression Overlay System** supporting 5 live expressions on any avatar seed or DNA: `neutral`, `happy`, `skeptical`, `angry`, and `shocked`.
- **Procedural Item Forge** (`js/item-forge.js`) with 24 crisp 32×32 parametric items across 6 categories (Antiques, Jewelry, Retro Tech, Art, Instruments, Relics), condition wear, rarity glow, and `generateItemsSheet`.
- **Zero-Dependency CLI** (`bin/paf.js`, exposed as `paf` / `pixel-avatar-forge`):
  - `paf avatar` — single deterministic avatar PNG
  - `paf expressions` — export all 5 expressions for one character
  - `paf batch` — multi-avatar sprite sheets (`natural`, `fantasy`, `full`)
  - `paf item` — single procedural item PNG
  - `paf godot-pack` — export customer avatars, shopkeeper, items, and `manifest.json` files for Godot 4
  - `paf serve` — built-in local HTTP server for the browser studio
- **Node.js Programmatic API** (`src/index.js`) exposing `Composer`, `ItemForge`, `PixelGrid`, `Palettes`, `Traits`, `PNGEncoder`, and convenience helpers.
- **AI Agent Skill** (`SKILL.md`) for seamless integration with coding agents.
- **Automated Test Suite** (`tests/forge.test.mjs`) using Node's built-in test runner (`node --test`).

### Changed
- Re-architected rendering pipeline around the parametric `PixelGrid` engine for deterministic CPU rendering in both Node.js and browsers.
- Upgraded pure-JS PNG encoder integration for direct `Buffer` output without external dependencies.

## [1.0.0] - 2026-01-15

### Added
- Initial browser-based 48×48 modular pixel-art avatar studio (`index.html`, `styles.css`, `js/app.js`).
- Layered trait composition (head shapes, eyes, eyebrows, nose, mouth, hair, beard, mustache, glasses, clothes, accessories).
- Deterministic DNA encode/decode and seeded randomization (`natural`, `fantasy`, `full` modes).
- Pure-JS PNG encoder (`js/png-encoder.js`) for client-side sprite and batch sheet downloads.
