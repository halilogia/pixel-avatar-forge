(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  const EXPRESSIONS = ['neutral', 'happy', 'skeptical', 'angry', 'shocked'];

  const LAYER_ORDER = [
    { key: 'background', label: 'Arka Plan', traitList: 'backgrounds' },
    { key: 'backHair', label: 'Arka Saç', traitList: 'backHair' },
    { key: 'clothes', label: 'Kıyafet', traitList: 'clothes' },
    { key: 'headShape', label: 'Yüz Şekli', traitList: 'headShapes' },
    { key: 'faceDetails', label: 'Yüz Detayı', traitList: 'faceDetails' },
    { key: 'eyes', label: 'Gözler', traitList: 'eyes' },
    { key: 'eyebrows', label: 'Kaşlar', traitList: 'eyebrows' },
    { key: 'nose', label: 'Burun', traitList: 'noses' },
    { key: 'mouth', label: 'Ağız', traitList: 'mouths' },
    { key: 'beard', label: 'Sakal', traitList: 'beards' },
    { key: 'mustache', label: 'Bıyık', traitList: 'mustaches' },
    { key: 'frontHair', label: 'Ön Saç', traitList: 'frontHair' },
    { key: 'glasses', label: 'Gözlük', traitList: 'glasses' },
    { key: 'hairAccessory', label: 'Toka / Bant', traitList: 'hairAccessories' },
    { key: 'earAccessory', label: 'Küpe / Kulaklık', traitList: 'earAccessories' },
    { key: 'headwear', label: 'Şapka / Taç', traitList: 'headwear' }
  ];

  const PALETTE_KEYS = [
    'skinColor',
    'hairColor',
    'beardColor',
    'eyeColor',
    'clothesColor',
    'accentColor',
    'glassesColor',
    'bgColor'
  ];

  /**
   * Deterministic seeded PRNG (Mulberry32).
   * Returns a function yielding floats in [0, 1).
   */
  function mulberry32(seed) {
    let a = (Number(seed) >>> 0);
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createDefaultConfig() {
    return {
      background: 0,
      bgColor: 0,
      headShape: 0,
      skinColor: 1,
      faceDetails: 0,
      eyes: 0,
      eyeColor: 0,
      eyebrows: 0,
      nose: 0,
      mouth: 0,
      beard: 0,
      mustache: 0,
      beardColor: 1,
      syncBeardColor: true,
      backHair: 0,
      frontHair: 2,
      hairColor: 1,
      glasses: 0,
      glassesColor: 0,
      hairAccessory: 0,
      earAccessory: 0,
      headwear: 0,
      clothes: 1,
      clothesColor: 1,
      accentColor: 0
    };
  }

  function resolveContext(config) {
    const P = PixelForge.Palettes;
    const T = PixelForge.Traits;
    const hairIdx = clampIdx(config.hairColor, P.hair);
    const beardIdx = config.syncBeardColor ? hairIdx : clampIdx(config.beardColor, P.hair);
    const headShapeObj = T.headShapes[clampIdx(config.headShape, T.headShapes)];
    return {
      headShapeId: headShapeObj ? headShapeObj.id : 'oval',
      skin: P.skin[clampIdx(config.skinColor, P.skin)],
      hair: P.hair[hairIdx],
      beard: P.hair[beardIdx],
      eyes: P.eyes[clampIdx(config.eyeColor, P.eyes)],
      clothes: P.clothes[clampIdx(config.clothesColor, P.clothes)],
      accent: P.accent[clampIdx(config.accentColor, P.accent)],
      glasses: P.glasses[clampIdx(config.glassesColor, P.glasses)],
      bg: P.bg[clampIdx(config.bgColor, P.bg)]
    };
  }

  function clampIdx(val, arr) {
    const n = Number(val) || 0;
    if (n < 0) return 0;
    if (n >= arr.length) return arr.length - 1;
    return n;
  }

  function drawExpressionBrows(g, ctx, expr) {
    const h = ctx.hair.d0;
    if (expr === 'happy') {
      g.px(17, 19, h); g.px(18, 18, h); g.px(19, 18, h); g.px(20, 19, h);
      g.px(27, 19, h); g.px(28, 18, h); g.px(29, 18, h); g.px(30, 19, h);
      return true;
    }
    if (expr === 'skeptical') {
      // Left brow lowered & flat, right brow raised high with arch
      g.hline(17, 20, 4, h);
      g.px(27, 19, h); g.px(28, 18, h); g.px(29, 18, h); g.px(30, 19, h);
      return true;
    }
    if (expr === 'angry') {
      // Sharply furrowed brows
      g.px(17, 18, h); g.px(18, 19, h); g.px(19, 20, h); g.px(20, 20, h);
      g.px(27, 20, h); g.px(28, 20, h); g.px(29, 19, h); g.px(30, 18, h);
      return true;
    }
    if (expr === 'shocked') {
      // High raised brows
      g.hline(17, 17, 4, h);
      g.hline(27, 17, 4, h);
      return true;
    }
    return false;
  }

  function drawExpressionMouth(g, ctx, expr) {
    const c = ctx.skin.d0;
    if (expr === 'happy') {
      // Warm wide open smile
      g.hline(21, 30, 6, c);
      g.hline(22, 31, 4, '#ffffff');
      g.px(21, 31, c); g.px(26, 31, c);
      g.hline(22, 32, 4, c);
      return true;
    }
    if (expr === 'skeptical') {
      // Crooked sideways line
      g.px(21, 31, c);
      g.hline(22, 30, 3, c);
      g.px(25, 30, c);
      g.px(26, 29, c);
      return true;
    }
    if (expr === 'angry') {
      // Tight grimace / frown
      g.px(21, 31, c);
      g.hline(22, 30, 4, c);
      g.px(26, 31, c);
      g.hline(22, 31, 4, '#f0e6e6');
      g.hline(22, 32, 4, c);
      return true;
    }
    if (expr === 'shocked') {
      // Open O mouth
      g.hline(23, 29, 2, c);
      g.rect(22, 30, 4, 3, c);
      g.rect(23, 30, 2, 2, '#4a1d2a');
      g.hline(23, 33, 2, c);
      return true;
    }
    return false;
  }

  function drawExpressionOverlayMarks(g, expr) {
    if (expr === 'happy') {
      // Soft cheek blush
      g.rect(16, 26, 3, 2, '#f08fa0');
      g.rect(29, 26, 3, 2, '#f08fa0');
    } else if (expr === 'angry') {
      // Small stylized anger cross mark on upper right forehead
      const r = '#e64257';
      const w = '#ff99a8';
      g.px(32, 16, r); g.px(34, 16, r);
      g.px(33, 17, w);
      g.px(31, 17, r); g.px(35, 17, r);
      g.px(32, 18, r); g.px(34, 18, r);
    } else if (expr === 'skeptical') {
      // Subtle sweat/doubt drop near temple
      g.px(33, 19, '#8fd8ff');
      g.rect(32, 20, 2, 2, '#4da6e8');
      g.px(32, 20, '#d9f4ff');
    } else if (expr === 'shocked') {
      // Two crisp exclamation sparks near right temple
      g.vline(34, 14, 3, '#ffd95e');
      g.px(34, 18, '#ffd95e');
      g.px(36, 15, '#fff3b8');
      g.px(36, 16, '#ffd95e');
    }
  }

  function compose(config, options) {
    const opts = Object.assign(
      { transparentBg: false, outline: true, expression: 'neutral' },
      options
    );
    const expr = EXPRESSIONS.includes(opts.expression) ? opts.expression : 'neutral';
    const grid = new PixelForge.PixelGrid(48, 48);
    const ctx = resolveContext(config);
    const activeLayers = [];

    for (let i = 0; i < LAYER_ORDER.length; i++) {
      const layer = LAYER_ORDER[i];
      if (layer.key === 'background' && opts.transparentBg) {
        continue;
      }

      grid.markForeground = layer.key !== 'background';

      // Expression override for eyebrows & mouth so layering stays clean under hair/beard
      if (expr !== 'neutral' && layer.key === 'eyebrows') {
        if (drawExpressionBrows(grid, ctx, expr)) {
          activeLayers.push({
            key: layer.key,
            label: layer.label,
            traitName: `İfade: ${expr}`,
            traitId: `expr_${expr}`
          });
          continue;
        }
      }
      if (expr !== 'neutral' && layer.key === 'mouth') {
        if (drawExpressionMouth(grid, ctx, expr)) {
          activeLayers.push({
            key: layer.key,
            label: layer.label,
            traitName: `İfade: ${expr}`,
            traitId: `expr_${expr}`
          });
          continue;
        }
      }

      const list = PixelForge.Traits[layer.traitList] || [];
      const idx = clampIdx(config[layer.key], list);
      const trait = list[idx];
      if (!trait) continue;

      trait.draw(grid, ctx);
      if (trait.id !== 'none') {
        activeLayers.push({
          key: layer.key,
          label: layer.label,
          traitName: trait.name,
          traitId: trait.id
        });
      }
    }

    if (expr !== 'neutral') {
      grid.markForeground = true;
      drawExpressionOverlayMarks(grid, expr);
      activeLayers.push({
        key: 'expression',
        label: 'İfade',
        traitName: expr,
        traitId: `expr_${expr}`
      });
    }

    if (opts.outline) {
      grid.applyOutline('#11111a');
    }

    return { grid, activeLayers, expression: expr };
  }

  function pickIndex(arr, allowFantasy, zeroBias, rng) {
    const rand = rng || Math.random;
    if (zeroBias !== undefined && rand() < zeroBias) {
      return 0;
    }
    const candidates = [];
    for (let i = 0; i < arr.length; i++) {
      if (zeroBias !== undefined && i === 0) continue;
      if (arr[i].fantasy && !allowFantasy) continue;
      candidates.push(i);
    }
    if (!candidates.length) return 0;
    return candidates[Math.floor(rand() * candidates.length)];
  }

  function randomize(mode, currentConfig, locks, seed) {
    // A non-finite seed (NaN/Infinity) must never be treated as a real seed:
    // mulberry32(NaN) collapses to a fixed start, so every call would return
    // the exact same avatar. Fall back to unseeded randomness instead.
    const seedNum = seed === undefined || seed === null || seed === '' ? NaN : Number(seed);
    const hasSeed = Number.isFinite(seedNum);
    const rand = hasSeed ? mulberry32(seedNum) : Math.random;

    const base = Object.assign({}, createDefaultConfig(), currentConfig || {});
    const locked = locks || {};
    const T = PixelForge.Traits;
    const P = PixelForge.Palettes;
    const allowFantasy = mode === 'fantasy' || mode === 'full';

    function setIfUnlocked(key, val) {
      if (!locked[key]) base[key] = val;
    }

    if (mode === 'full') {
      LAYER_ORDER.forEach((l) => {
        setIfUnlocked(l.key, Math.floor(rand() * T[l.traitList].length));
      });
      setIfUnlocked('skinColor', Math.floor(rand() * P.skin.length));
      setIfUnlocked('hairColor', Math.floor(rand() * P.hair.length));
      setIfUnlocked('beardColor', Math.floor(rand() * P.hair.length));
      setIfUnlocked('eyeColor', Math.floor(rand() * P.eyes.length));
      setIfUnlocked('clothesColor', Math.floor(rand() * P.clothes.length));
      setIfUnlocked('accentColor', Math.floor(rand() * P.accent.length));
      setIfUnlocked('glassesColor', Math.floor(rand() * P.glasses.length));
      setIfUnlocked('bgColor', Math.floor(rand() * P.bg.length));
      return base;
    }

    // Natural or Fantasy curated randomization
    setIfUnlocked('background', Math.floor(rand() * T.backgrounds.length));
    setIfUnlocked('bgColor', pickIndex(P.bg, allowFantasy, undefined, rand));
    setIfUnlocked('headShape', Math.floor(rand() * T.headShapes.length));
    setIfUnlocked('skinColor', pickIndex(P.skin, allowFantasy, undefined, rand));
    setIfUnlocked('faceDetails', pickIndex(T.faceDetails, true, mode === 'fantasy' ? 0.45 : 0.65, rand));
    setIfUnlocked('eyes', pickIndex(T.eyes, true, undefined, rand));
    setIfUnlocked('eyeColor', pickIndex(P.eyes, allowFantasy, undefined, rand));
    setIfUnlocked('eyebrows', Math.floor(rand() * T.eyebrows.length));
    setIfUnlocked('nose', Math.floor(rand() * T.noses.length));
    setIfUnlocked('mouth', Math.floor(rand() * T.mouths.length));

    setIfUnlocked('hairColor', pickIndex(P.hair, allowFantasy, undefined, rand));
    setIfUnlocked('frontHair', Math.floor(rand() * T.frontHair.length));
    if (base.frontHair === 0) {
      setIfUnlocked('backHair', 0);
      setIfUnlocked('hairAccessory', 0);
    } else {
      setIfUnlocked('backHair', pickIndex(T.backHair, true, 0.52, rand));
      setIfUnlocked('hairAccessory', pickIndex(T.hairAccessories, true, 0.65, rand));
    }

    setIfUnlocked('beard', pickIndex(T.beards, true, 0.65, rand));
    setIfUnlocked('mustache', pickIndex(T.mustaches, true, 0.72, rand));
    if (base.syncBeardColor) {
      setIfUnlocked('beardColor', base.hairColor);
    } else {
      setIfUnlocked('beardColor', pickIndex(P.hair, allowFantasy, undefined, rand));
    }

    setIfUnlocked('glasses', pickIndex(T.glasses, true, 0.68, rand));
    setIfUnlocked('glassesColor', pickIndex(P.glasses, allowFantasy, undefined, rand));
    setIfUnlocked('earAccessory', pickIndex(T.earAccessories, true, 0.65, rand));
    setIfUnlocked('headwear', pickIndex(T.headwear, true, mode === 'fantasy' ? 0.55 : 0.78, rand));

    setIfUnlocked('clothes', Math.floor(rand() * T.clothes.length));
    setIfUnlocked('clothesColor', pickIndex(P.clothes, allowFantasy, undefined, rand));
    setIfUnlocked('accentColor', pickIndex(P.accent, allowFantasy, undefined, rand));

    return base;
  }

  const DNA_ORDER = [
    'background', 'bgColor', 'headShape', 'skinColor', 'faceDetails',
    'eyes', 'eyeColor', 'eyebrows', 'nose', 'mouth',
    'beard', 'mustache', 'beardColor', 'syncBeardColor',
    'backHair', 'frontHair', 'hairColor',
    'glasses', 'glassesColor', 'hairAccessory', 'earAccessory', 'headwear',
    'clothes', 'clothesColor', 'accentColor'
  ];

  function encodeDNA(config) {
    return DNA_ORDER.map((k) => {
      if (k === 'syncBeardColor') return config[k] ? '1' : '0';
      return Number(config[k] || 0).toString(36);
    }).join('-');
  }

  function decodeDNA(dnaStr) {
    if (!dnaStr || typeof dnaStr !== 'string') return null;
    const parts = dnaStr.trim().split('-');
    if (parts.length !== DNA_ORDER.length) return null;
    const cfg = createDefaultConfig();
    for (let i = 0; i < DNA_ORDER.length; i++) {
      const k = DNA_ORDER[i];
      if (k === 'syncBeardColor') {
        cfg[k] = parts[i] === '1';
      } else {
        const val = parseInt(parts[i], 36);
        if (Number.isNaN(val) || val < 0) return null;
        cfg[k] = val;
      }
    }
    return cfg;
  }

  function countCombinations() {
    const T = PixelForge.Traits;
    const P = PixelForge.Palettes;
    let total = BigInt(1);
    LAYER_ORDER.forEach((l) => {
      total *= BigInt(T[l.traitList].length);
    });
    total *= BigInt(P.skin.length);
    total *= BigInt(P.hair.length);
    total *= BigInt(P.eyes.length);
    total *= BigInt(P.clothes.length);
    total *= BigInt(P.accent.length);
    total *= BigInt(P.glasses.length);
    total *= BigInt(P.bg.length);
    return total;
  }

  function generateBatchSheet(count, mode, scale, options) {
    const n = Math.max(1, Math.min(200, Number(count) || 24));
    const s = Math.max(1, Math.min(8, Number(scale) || 2));
    const opts = Object.assign(
      { transparentBg: false, outline: true, expression: 'neutral', baseSeed: null },
      options
    );
    const expression = EXPRESSIONS.includes(opts.expression) ? opts.expression : 'neutral';

    const hasBaseSeed = opts.baseSeed !== null && opts.baseSeed !== undefined;
    const rawSeed = opts.baseSeed;
    if (
      hasBaseSeed &&
      (typeof rawSeed === 'boolean' || rawSeed === '' || !Number.isFinite(Number(rawSeed)))
    ) {
      throw new RangeError(
        `generateBatchSheet: baseSeed must be a finite number (received ${String(rawSeed)})`
      );
    }

    // Drawing options are captured now so callers can re-render an individual
    // tile later (e.g. the collection card -> editor hand-off) and get exactly
    // the same portrait that ended up in the sheet.
    const drawOptions = {
      transparentBg: Boolean(opts.transparentBg),
      outline: Boolean(opts.outline),
      expression
    };

    const seen = new Set();
    const configs = [];
    let attempts = 0;
    while (configs.length < n && attempts < n * 10) {
      attempts++;
      const seed = hasBaseSeed ? Number(opts.baseSeed) + attempts : undefined;
      const cfg = randomize(mode, null, null, seed);
      const dna = encodeDNA(cfg);
      if (seen.has(dna)) continue;
      seen.add(dna);
      configs.push({ cfg, dna, seed: seed !== undefined ? seed : null });
    }

    const cols = Math.ceil(Math.sqrt(configs.length));
    const rows = Math.ceil(configs.length / cols);
    const cellSize = 48 * s;

    const sheetGrid = new PixelForge.PixelGrid(cols * cellSize, rows * cellSize);
    const hasDOM = typeof document !== 'undefined' && typeof document.createElement === 'function';
    const sheetCanvas = hasDOM ? document.createElement('canvas') : null;
    let sheetCtx = null;
    let tileCanvas = null;
    if (sheetCanvas) {
      sheetCanvas.width = cols * cellSize;
      sheetCanvas.height = rows * cellSize;
      sheetCtx = sheetCanvas.getContext('2d');
      sheetCtx.imageSmoothingEnabled = false;
      tileCanvas = document.createElement('canvas');
    }

    const metadata = [];

    configs.forEach((item, idx) => {
      const { grid, activeLayers } = compose(item.cfg, drawOptions);
      const col = idx % cols;
      const row = Math.floor(idx / cols);

      const scaled = s > 1 ? grid.scaleNearest(s) : grid;
      sheetGrid.blit(scaled, col * cellSize, row * cellSize);

      if (sheetCtx && tileCanvas) {
        grid.renderToCanvas(tileCanvas, s);
        sheetCtx.drawImage(tileCanvas, col * cellSize, row * cellSize);
      }

      metadata.push({
        id: idx + 1,
        seed: item.seed,
        dna: item.dna,
        x: col * cellSize,
        y: row * cellSize,
        size: cellSize,
        traits: activeLayers.reduce((acc, l) => {
          acc[l.key] = l.traitName;
          return acc;
        }, {})
      });
    });

    return {
      grid: sheetGrid,
      canvas: sheetCanvas,
      configs,
      options: drawOptions,
      metadataJson: JSON.stringify(
        {
          generator: 'Pixel Avatar Forge',
          version: '2.0.0',
          resolution: 48,
          scale: s,
          cols,
          rows,
          count: configs.length,
          expression,
          transparentBg: drawOptions.transparentBg,
          outline: drawOptions.outline,
          items: metadata
        },
        null,
        2
      )
    };
  }

  PixelForge.Composer = {
    EXPRESSIONS,
    LAYER_ORDER,
    PALETTE_KEYS,
    mulberry32,
    createDefaultConfig,
    compose,
    randomize,
    encodeDNA,
    decodeDNA,
    countCombinations,
    generateBatchSheet
  };
})(typeof window !== 'undefined' ? window : globalThis);
