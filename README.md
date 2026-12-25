# Pixel Avatar Forge

**Zero-dependency parametric 48×48 pixel art avatar & 32×32 item forge with deterministic DNA/seeds, expression overlays, pure-JS PNG export, CLI, Godot 4 asset packs, and an AI agent skill.**

![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
![Node.js 18+](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![Godot 4 Ready](https://img.shields.io/badge/Godot-4.x_Ready-478cbf.svg)
![CLI Included](https://img.shields.io/badge/CLI-paf-orange.svg)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-72e0d1.svg)](https://halilogia.github.io/pixel-avatar-forge/)

**[Open the live studio in your browser](https://halilogia.github.io/pixel-avatar-forge/)** — no install required.

<p align="center">
  <img src="docs/showcase-sheet.png" alt="Pixel Avatar Forge 24-avatar natural batch sheet" width="480" />
</p>

---

## Expressions Showcase

Every avatar generated from a seed or DNA code supports **5 live expression overlays** (`neutral`, `happy`, `skeptical`, `angry`, `shocked`) without changing the character's underlying identity:

<p align="center">
  <img src="docs/expressions-strip.png" alt="Single seeded avatar across neutral, happy, skeptical, angry, and shocked expressions" width="776" />
</p>

---

## Procedural Items Showcase

`ItemForge` generates **24 crisp 32×32 procedural game items** across 6 categories (Antiques, Jewelry, Retro Tech, Art, Instruments, Relics) with optional condition wear, outline pass, and rarity glow:

<p align="center">
  <img src="docs/items-showcase.png" alt="Pixel Avatar Forge 24 procedural items showcase" width="608" />
</p>

---

## Features

Inspired by parametric pixel-art toolkits such as `claude-pxl` and `pixelfx`:

- **Parametric `PixelGrid` DSL** — Compose sprites with clean geometric primitives (`px`, `hline`, `vline`, Bresenham `line`, `rect`, `strokeRect`, `ellipse`, `circle`, `diamond`), bilateral symmetry (`withMirrorX`), 4×4 Bayer dithering (`ditherRect`, `ditherMask`), `paletteSwap`, `applyOutline`, `scaleNearest`, and `blit` — no raw hand-typed pixel matrices.
- **Zero npm Dependencies** — Pure JavaScript engine and built-in PNG encoder (`js/png-encoder.js`) running identically in Node.js 18+ and modern browsers.
- **Deterministic Seed & DNA** — Reproduce any character byte-for-byte with integer seeds or compact DNA strings across `natural`, `fantasy`, and `full` generator modes.
- **5 Expression Overlays** — Switch portraits between `neutral`, `happy`, `skeptical`, `angry`, and `shocked` for dialogue boxes, reaction states, and shopkeepers.
- **24 Parametric Items** — Ready-to-use 32×32 icons with `condition` (0–100) wear and `rarity` (`common`, `rare`, `epic`, `legendary`) highlights.
- **Godot 4 Manifest Export** — One command exports transparent PNGs for unique customers, a shopkeeper, all 24 items, and `res://`-mapped `manifest.json` files.
- **Live Browser Studio** — Built-in zero-dependency HTTP server launches the interactive visual editor (`index.html`).
- **AI Agent Skill (`SKILL.md`)** — Ready to drop into coding agents so they generate crisp procedural sprites directly via CLI or Node API.

---

## Quick Start & Installation

Clone the repository — **no `npm install` required**:

```bash
git clone https://github.com/halilogia/pixel-avatar-forge.git
cd pixel-avatar-forge

# Run the automated test suite
npm test

# Launch the interactive browser studio
npm run serve
```

Or link the `paf` CLI globally from the repo root:

```bash
npm link
paf help
```

> **Requirements:** Node.js >= 18.0.0

---

## CLI Reference

Run commands via `node bin/paf.js <command>` or `paf <command>` (if linked).

### `paf avatar`
Generate a single deterministic 48×48-base avatar PNG.

```bash
node bin/paf.js avatar \
  --seed 1337 \
  --mode natural \
  --expr happy \
  --scale 4 \
  --transparent \
  --out avatar.png
```

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--seed N` | `1337` | Deterministic integer seed |
| `--dna CODE` | — | Exact DNA string (overrides `--seed` and `--mode`) |
| `--mode` | `natural` | Generation mode: `natural`, `fantasy`, `full` |
| `--expr` | `neutral` | `neutral`, `happy`, `skeptical`, `angry`, `shocked` |
| `--scale N` | `4` | Nearest-neighbor scale multiplier (4 → 192×192 px) |
| `--transparent` | `false` | Export with transparent background |
| `--no-outline` | `false` | Disable automatic dark outline pass |
| `--out file.png` | `avatar.png` | Output PNG path |

### `paf expressions`
Export all 5 expressions for one character into a directory.

```bash
node bin/paf.js expressions --seed 42 --scale 4 --transparent --out-dir ./expressions
```

### `paf batch`
Generate a grid sprite sheet of multiple deterministic avatars.

```bash
node bin/paf.js batch --count 24 --mode natural --scale 2 --seed 1000 --out docs/showcase-sheet.png
```

### `paf item`
Render one of the 24 procedural 32×32 items.

```bash
node bin/paf.js item --id pocket_watch --scale 4 --condition 85 --rarity epic --out watch.png
```

**Available Item IDs (24):**
- **Antiques:** `pocket_watch`, `brass_compass`, `antique_vase`, `oil_lamp`
- **Jewelry:** `ruby_ring`, `gold_crown`, `emerald_brooch`, `pearl_necklace`
- **Retro Tech:** `handheld_console`, `vintage_camera`, `crt_monitor`, `cassette_deck`
- **Art:** `oil_painting`, `marble_bust`, `porcelain_doll`, `framed_map`
- **Instruments:** `vintage_guitar`, `brass_trumpet`, `violin`, `music_box`
- **Relics:** `crystal_orb`, `ancient_coin`, `knight_helm`, `golden_chalice`

### `paf godot-pack`
Generate a complete Godot 4 asset pack with transparent PNGs and `manifest.json` files.

```bash
node bin/paf.js godot-pack --out-dir ./godot-assets --avatars 24 --scale 4
```

Outputs:
- `avatars/cust_XX_{neutral,happy,skeptical,angry}.png` + `shopkeeper_{neutral,happy}.png` + `avatars/manifest.json`
- `items/<item_id>.png` (all 24 items) + `items/manifest.json`

### `paf serve`
Start the local HTTP server for the interactive browser studio.

```bash
node bin/paf.js serve --port 4173
# Open http://127.0.0.1:4173/
```

---

## JavaScript / Node.js API

```js
const fs = require('fs');
const {
  Composer,
  ItemForge,
  PixelGrid,
  composeAvatar,
  randomizeAvatar,
  renderItem,
  generateBatchSheet,
  generateItemsSheet,
  EXPRESSIONS,
  ITEM_IDS
} = require('pixel-avatar-forge');

// 1. Deterministic avatar + expression PNG buffer
const cfg = randomizeAvatar('natural', 1337);
const dna = Composer.encodeDNA(cfg);
const { grid } = composeAvatar(cfg, {
  transparentBg: true,
  outline: true,
  expression: 'skeptical'
});
fs.writeFileSync('avatar.png', grid.toPNGBuffer(4)); // 192x192 RGBA PNG

// 2. Procedural item with condition & rarity glow
const watch = renderItem('pocket_watch', {
  outline: true,
  condition: 80,
  rarity: 'epic'
});
fs.writeFileSync('watch.png', watch.toPNGBuffer(4)); // 128x128 RGBA PNG

// 3. Full 24-item sprite sheet
const itemSheet = generateItemsSheet({ scale: 2, cols: 6, outline: true });
fs.writeFileSync('items.png', itemSheet.grid.toPNGBuffer(1));

// 4. Batch avatar sheet
const avatarSheet = generateBatchSheet(24, 'natural', 2, {
  transparentBg: false,
  outline: true,
  baseSeed: 1000
});
fs.writeFileSync('avatars.png', avatarSheet.grid.toPNGBuffer(1));
```

---

## Godot 4 Integration

1. Export assets directly into your Godot project's `assets/` folder:
   ```bash
   node bin/paf.js godot-pack --out-dir ./my-godot-game/assets --avatars 24 --scale 4
   ```
2. In Godot **Project Settings → Rendering → Textures → Canvas Textures**, set **Default Texture Filter** to **Nearest** so pixel art stays razor sharp.
3. Load `res://assets/avatars/manifest.json` and `res://assets/items/manifest.json` with `JSON.parse_string(FileAccess.get_file_as_string(...))` to map character IDs, expression variants, archetype hints, DNA codes, and item icons:
   ```gdscript
   var raw := FileAccess.get_file_as_string("res://assets/avatars/manifest.json")
   var manifest: Dictionary = JSON.parse_string(raw)
   var first: Dictionary = manifest["avatars"][0]
   var tex: Texture2D = load(first["files"]["skeptical"])
   $Portrait.texture = tex
   ```

---

## AI Agent (`SKILL.md`) Usage

This repository includes a self-contained [`SKILL.md`](SKILL.md) describing the parametric `PixelGrid` workflow, CLI commands, Node.js API, expressions, and all 24 item IDs.

Point your AI coding agent (Antigravity, Claude Code, Codex, Cursor, etc.) at this repo or copy `SKILL.md` into your agent's skills directory so it generates deterministic pixel art locally instead of hand-coding raw pixel matrices.

---

## Project Structure

```text
pixel-avatar-forge/
├── bin/
│   └── paf.js              # Zero-dependency CLI & local studio server
├── docs/
│   ├── showcase-sheet.png  # 24-avatar natural batch showcase
│   ├── expressions-strip.png # 5-expression horizontal strip
│   └── items-showcase.png  # 24-item procedural showcase
├── js/
│   ├── app.js              # Interactive browser studio UI controller
│   ├── composer.js         # Layer composition, DNA encode/decode, expressions
│   ├── item-forge.js       # 24 parametric 32×32 item definitions & sheets
│   ├── palettes.js         # Curated color ramps & skin/hair/cloth palettes
│   ├── pixel-grid.js       # Parametric PixelGrid DSL & 4×4 Bayer dithering
│   ├── png-encoder.js      # Pure-JS RGBA PNG encoder (no zlib dep needed)
│   ├── traits-base.js      # Head shapes, ears, neck & shoulder layers
│   ├── traits-face.js      # Eyes, brows, nose, mouth, expressions
│   └── traits-hair-acc.js  # Hair, beards, glasses, hats & clothing
├── src/
│   └── index.js            # Node.js CommonJS entrypoint & helper exports
├── tests/
│   └── forge.test.mjs      # Automated test suite (node --test)
├── index.html              # Browser studio entry page
├── styles.css              # Browser studio styles
├── SKILL.md                # AI agent skill definition
├── CONTRIBUTING.md         # Contributor guide
├── CHANGELOG.md            # Version history (v1.0.0 & v2.0.0)
├── LICENSE                 # GNU General Public License v3.0 (GPL-3.0)
└── package.json            # Package metadata & bin mapping (0 deps)
```

---

## License

Released under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE) — Copyright © 2026 Halil Emre.
