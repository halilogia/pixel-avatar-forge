# Contributing to Pixel Avatar Forge

Thank you for your interest in contributing! Pixel Avatar Forge is designed to stay **zero-dependency**, **deterministic**, and **parametric**.

## Core Principles

1. **Zero npm dependencies** — Keep the engine, PNG encoder, CLI, and studio running purely on Node.js 18+ built-ins and standard browser APIs.
2. **Parametric PixelGrid primitives** — Never hand-code raw 32×32 or 48×48 pixel matrices. Compose sprites using `PixelGrid` primitives (`px`, `hline`, `vline`, `line`, `rect`, `strokeRect`, `ellipse`, `circle`, `diamond`, `withMirrorX`, `ditherRect`, `ditherMask`, `applyOutline`, `paletteSwap`).
3. **Deterministic outputs** — Same seed or DNA code must always produce byte-identical RGBA PNG output across runs.
4. **Cross-runtime compatibility** — Modules in `js/` attach to `globalThis.PixelForge` so they work directly in both browsers and Node.js (via `src/index.js`).

## Local Setup & Testing

No install step is needed:

```bash
# Run the test suite
npm test

# Launch the interactive browser studio
npm run serve

# Try the CLI
node bin/paf.js help
```

## Making Changes

- **Avatars / Traits:** Edit `js/traits-base.js`, `js/traits-face.js`, `js/traits-hair-acc.js`, `js/palettes.js`, or `js/composer.js`.
- **Procedural Items:** Add or refine item definitions in `js/item-forge.js` using the existing `MAT` material ramps and `g.withMirrorX(...)` helpers.
- **CLI & Exports:** Extend `bin/paf.js` and `src/index.js`.
- **Tests:** Add assertions to `tests/forge.test.mjs` covering any new traits, expressions, items, or CLI behavior.

## Pull Request Checklist

- [ ] `npm test` passes with zero failures.
- [ ] No external packages added to `package.json`.
- [ ] New traits/items follow the parametric `PixelGrid` style and render cleanly with `outline: true`.
- [ ] Documentation (`README.md`, `SKILL.md`, `CHANGELOG.md`) updated if public API or CLI flags changed.
