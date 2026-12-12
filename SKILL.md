---
name: pixel-avatar-forge
description: Parametric pixel-art avatar, expression, and item generator using pure-JS PixelGrid primitives and zero-dependency PNG export.
---

# Pixel Avatar Forge (v2.0)

Use `pixel-avatar-forge` whenever you need crisp 48×48 modular portraits, expression variants, sprite sheets, or 32×32 procedural game items rendered locally by Node.js CPU with **zero npm dependencies**.

## Core Principle

Never hand-author raw 32×32 or 48×48 pixel matrices in code or chat. Build sprites parametrically with `PixelGrid` primitives:
- `px(x, y, hex)`, `hline`, `vline`, `line` (Bresenham)
- `rect`, `strokeRect`, `ellipse`, `circle`, `diamond`
- `mirrorX` / `withMirrorX(fn)` for clean bilateral symmetry
- `ditherRect` / `ditherMask` (4×4 Bayer dithering)
- `paletteSwap(map)`, `applyOutline(hex)`, `scaleNearest(scale)`
- `toRGBA()`, `toPNGBuffer(scale)`

## CLI Commands

```bash
# Single deterministic avatar
node bin/paf.js avatar --seed 1337 --expr happy --scale 4 --transparent --out avatar.png

# Export all 5 expressions for one character (neutral, happy, skeptical, angry, shocked)
node bin/paf.js expressions --seed 42 --scale 4 --out-dir ./out/exprs

# Batch sprite sheet (natural | fantasy | full)
node bin/paf.js batch --count 24 --mode natural --scale 2 --out sheet.png

# Single procedural item (32x32 base)
node bin/paf.js item --id pocket_watch --scale 4 --condition 100 --rarity rare --out watch.png

# Export Godot 4 asset pack + manifest.json files
node bin/paf.js godot-pack --out-dir ./assets --avatars 24 --scale 4

# Export 9-slice pixel-art UI kit + 12 UI icons + manifest.json
node bin/paf.js ui-pack --out-dir ./assets/ui/kit --scale 2

# Export tileable pixel-art surface textures + manifest.json
node bin/paf.js surfaces --out-dir ./assets/surfaces --scale 1

# Launch live browser studio server
node bin/paf.js serve --port 4173
```

## Programmatic Node.js API

```js
const {
  Composer,
  ItemForge,
  PixelGrid,
  composeAvatar,
  randomizeAvatar,
  renderItem,
  EXPRESSIONS,
  ITEM_IDS
} = require('pixel-avatar-forge');

const cfg = randomizeAvatar('natural', 1337);
const { grid } = composeAvatar(cfg, { transparentBg: true, outline: true, expression: 'skeptical' });
const pngBuf = grid.toPNGBuffer(4); // 192x192 RGBA PNG Buffer

const watchGrid = renderItem('pocket_watch', { condition: 80, rarity: 'epic', outline: true });
const watchPng = watchGrid.toPNGBuffer(4); // 128x128 RGBA PNG Buffer
```

## Available Item IDs (24)

- **Antiques**: `pocket_watch`, `brass_compass`, `antique_vase`, `oil_lamp`
- **Jewelry**: `ruby_ring`, `gold_crown`, `emerald_brooch`, `pearl_necklace`
- **Retro Tech**: `handheld_console`, `vintage_camera`, `crt_monitor`, `cassette_deck`
- **Art**: `oil_painting`, `marble_bust`, `porcelain_doll`, `framed_map`
- **Instruments**: `vintage_guitar`, `brass_trumpet`, `violin`, `music_box`
- **Relics**: `crystal_orb`, `ancient_coin`, `knight_helm`, `golden_chalice`

## Expressions (5)

`neutral`, `happy`, `skeptical`, `angry`, `shocked`
