# Roadmap — Pixel Avatar Forge

Planned evolution for **Pixel Avatar Forge** while preserving its core invariants: **zero npm dependencies**, **deterministic outputs**, and **cross-runtime Node.js + browser execution**.

---

## v2.0.x — Hardening & Documentation *(Current)*
- Full **GPL-3.0** licensing alignment and complete project documentation (`ARCHITECTURE.md`, `DESIGN.md`, `KNOWLEDGE.md`, `TASKS.md`, `ROADMAP.md`).
- Expanded CLI test coverage for `bin/paf.js` (`godot-pack`, `expressions`, `batch`) and edge-case validation.

## v2.1.0 — CLI & Studio Ergonomics
- **`paf items-sheet` command:** Export the 24-item sprite sheet and JSON atlas directly from the CLI.
- **Studio i18n toggle:** Switch browser studio labels between Turkish and English without reloading state.
- **Item Preview Tab in Studio:** Browse all 24 `ItemForge` items interactively with live `condition` (0–100) and `rarity` sliders.

## v2.2.0 — Animation & Engine Exports
- **Idle / Blink / Talk Sprite Strips:** Generate multi-frame 48×48 character strips (e.g., 2-frame blink + 2-frame dialogue mouth open/close) compatible with Godot `AnimatedSprite2D` and `SpriteFrames`.
- **Custom Palette Packs:** Load external 5-tone JSON palette definitions in both CLI (`--palette-file`) and Node.js API.
- **Additional Item Categories:** Expand `ItemForge` with consumables, keys, and tools while keeping 32×32 parametric `MAT` ramps.
