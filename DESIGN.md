# Design Specification — Pixel Avatar Forge

This document describes the visual and parametric design rules of **Pixel Avatar Forge**: the **48×48 Paper Doll** avatar architecture, **16-layer Z-order**, **5-tone palette swapping**, and **4×4 Bayer dithering**.

---

## 1. 48×48 Paper Doll Architecture

All avatars are composed onto a `48×48` `PixelGrid` using parametric primitives (`px`, `hline`, `vline`, `line`, `rect`, `strokeRect`, `ellipse`, `circle`, `diamond`, `stamp`) and bilateral symmetry (`withMirrorX`), never raw hand-typed 48×48 pixel matrices.

### Coordinate Conventions
- **Canvas:** `48×48` logical pixels (upscaled via nearest-neighbor `scaleNearest` for export, e.g. `4×` → `192×192`, `8×` → `384×384` in the studio).
- **Foreground vs. Background Mask:** `PixelGrid` maintains a parallel `fgMask` (`Uint8Array`). Background layers set `grid.markForeground = false`; character layers set `grid.markForeground = true`.
- **Automatic Silhouette Outline:** When `outline: true` (the default), `grid.applyOutline('#11111a')` scans every non-foreground pixel and paints `#11111a` if any of its 4 cardinal neighbors (`N, E, S, W`) is marked foreground.

---

## 2. Layer Order (Paper Doll Z-Stack)

`Composer.LAYER_ORDER` (`js/composer.js`) renders **16 layers** strictly from back to front:

| Z | Key | Label | Trait List | Notes |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `background` | Arka Plan | `backgrounds` | Skipped when `transparentBg: true`; `markForeground = false` |
| 2 | `backHair` | Arka Saç | `backHair` | Long/flowing hair behind shoulders and head |
| 3 | `clothes` | Kıyafet | `clothes` | Torso, collar, and shoulder silhouettes |
| 4 | `headShape` | Yüz Şekli | `headShapes` | Skull, jaw, ears, and neck |
| 5 | `faceDetails` | Yüz Detayı | `faceDetails` | Blush, freckles, scars, markings |
| 6 | `eyes` | Gözler | `eyes` | Sclera, iris, pupil, specular glint |
| 7 | `eyebrows` | Kaşlar | `eyebrows` | Overridden by `drawExpressionBrows` when `expression !== 'neutral'` |
| 8 | `nose` | Burun | `noses` | Shadow & bridge highlights |
| 9 | `mouth` | Ağız | `mouths` | Overridden by `drawExpressionMouth` when `expression !== 'neutral'` |
| 10 | `beard` | Sakal | `beards` | Uses `ctx.beard` (synced to `hairColor` if `syncBeardColor: true`) |
| 11 | `mustache` | Bıyık | `mustaches` | Layered over mouth/beard |
| 12 | `frontHair` | Ön Saç | `frontHair` | Bangs, curls, and top volume |
| 13 | `glasses` | Gözlük | `glasses` | Frames & lens tints |
| 14 | `hairAccessory` | Toka / Bant | `hairAccessories` | Clips, ribbons, headbands |
| 15 | `earAccessory` | Küpe / Kulaklık | `earAccessories` | Earrings, headphones |
| 16 | `headwear` | Şapka / Taç | `headwear` | Hats, crowns, hoods |

After layer 16, if `expression !== 'neutral'`, `drawExpressionOverlayMarks` adds stylized reaction cues (happy cheek blush, angry forehead cross, skeptical sweat drop, shocked exclamation sparks) before `applyOutline('#11111a')`.

---

## 3. 5-Tone Palette Swapping

Every material and avatar color group in `js/palettes.js` (and `MAT` in `js/item-forge.js`) uses a standardized **5-tone ramp**:

| Slot | Role | Typical Usage |
| :--- | :--- | :--- |
| `d0` | Deepest shadow | Inner creases, brows, mouth lines, darkest hair/cloth folds |
| `d1` | Mid shadow | Side planes, jaw/neck shadow, underside shading |
| `base` | Primary midtone | Main fill color for skin, hair, clothing, or material |
| `l1` | Primary highlight | Upper planes, brow bone, nose bridge, lit edges |
| `l2` | Specular / brightest | Hair sheen, metallic glints, sclera/highlight accents |

Each ramp also carries a `fantasy` boolean flag so `Composer.randomize('natural', ...)` filters out fantasy skin/hair/eye/cloth/accent/glasses/bg palettes while `fantasy` and `full` modes include them.

`PixelGrid.prototype.paletteSwap(map)` normalizes hex keys case-insensitively and remaps pixel colors in-place (setting `fgMask[i] = 0` if mapped to `null`), enabling template stamps or traits to be recolored cleanly.

---

## 4. 4×4 Bayer Ordered Dithering

To create smooth pixel-art gradients and textured shading without introducing extra colors or anti-aliasing blur, `PixelGrid` implements a **4×4 Bayer matrix** (`BAYER_4X4` in `js/pixel-grid.js`):

```text
[  0,  8,  2, 10 ]
[ 12,  4, 14,  6 ]
[  3, 11,  1,  9 ]
[ 15,  7, 13,  5 ]
```

For each pixel `(x, y)`:
- The threshold value is computed as `bayerVal = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16` (ranging across 16 evenly spaced steps in `(0, 1)`).
- `ditherRect(x, y, w, h, hexA, hexB, threshold = 0.5)` and `ditherMask(x, y, rows, hexA, hexB, threshold = 0.5)` pick `hexA` when `bayerVal < threshold`, otherwise `hexB`.
- Because `x & 3` and `y & 3` use world/grid coordinates, adjacent dithered regions tile seamlessly without visible seams.

---

## 5. Procedural Items (`ItemForge`)

`js/item-forge.js` renders **24 items** on a `32×32` `PixelGrid` across 6 categories (`Antiques`, `Jewelry`, `Retro Tech`, `Art`, `Instruments`, `Relics`) using 16 `MAT` 5-tone ramps:
- **Condition Wear (`0–100`):** Below `85`, `applyCondition` shifts RGB channels toward muted/aged tones; below `45`, it introduces deterministic coordinate-hashed patina/dust pixels.
- **Rarity Glow:** `rare` (blue), `epic` (purple), and `legendary` (gold) add non-foreground corner sparkles (`markForeground = false`) so the dark outline hugs the item silhouette rather than the sparkles.
