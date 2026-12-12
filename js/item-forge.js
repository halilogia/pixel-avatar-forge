(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  // Parametric color ramps for materials
  const MAT = {
    gold:    { d0: '#4a2e08', d1: '#8c5c12', base: '#cfa028', l1: '#f0ca54', l2: '#fff1a8' },
    brass:   { d0: '#3f2c12', d1: '#755524', base: '#ab813d', l1: '#d4ac61', l2: '#f2d99b' },
    silver:  { d0: '#2d3340', d1: '#596378', base: '#8c97ad', l1: '#c0cadb', l2: '#eef3fa' },
    steel:   { d0: '#202630', d1: '#3e4859', base: '#64728a', l1: '#97a6bd', l2: '#cfd9e8' },
    wood:    { d0: '#2b160d', d1: '#522c1b', base: '#7d462b', l1: '#a86540', l2: '#cc8d64' },
    darkWood:{ d0: '#1c0f09', d1: '#381e12', base: '#593320', l1: '#7d4d32', l2: '#a16e4c' },
    ruby:    { d0: '#3d0914', d1: '#7d1227', base: '#c4213f', l1: '#f0546e', l2: '#ffb0bd' },
    emerald: { d0: '#0a3320', d1: '#146941', base: '#24a363', l1: '#5cd492', l2: '#b8f7d3' },
    sapphire:{ d0: '#0c2047', d1: '#19408a', base: '#2d6ad4', l1: '#69a2f5', l2: '#c2ddff' },
    crystal: { d0: '#1c3b52', d1: '#377399', base: '#5cb0d9', l1: '#9be0f7', l2: '#e8fbff' },
    ceramic: { d0: '#1c3b66', d1: '#325f99', base: '#6190c7', l1: '#c9d7e8', l2: '#f5f8fc' },
    marble:  { d0: '#4a4e57', d1: '#7d828c', base: '#b0b5bf', l1: '#d8dce3', l2: '#f5f7fa' },
    parch:   { d0: '#594225', d1: '#8f6f42', base: '#c7a46d', l1: '#e6cb99', l2: '#f7ead0' },
    plastic: { d0: '#3d3e42', d1: '#66686e', base: '#96989e', l1: '#c2c4c9', l2: '#e6e8eb' },
    screen:  { d0: '#1a2e20', d1: '#2d5236', base: '#4a8052', l1: '#79b37b', l2: '#b8e0b4' },
    leather: { d0: '#24140e', d1: '#4a291c', base: '#70412d', l1: '#965d43', l2: '#ba8266' }
  };

  function adjustHex(hex, deltaR, deltaG, deltaB) {
    if (!hex || typeof hex !== 'string' || hex.charAt(0) !== '#') return hex;
    const h = hex.slice(1);
    const r = Math.max(0, Math.min(255, parseInt(h.slice(0, 2), 16) + deltaR));
    const g = Math.max(0, Math.min(255, parseInt(h.slice(2, 4), 16) + deltaG));
    const b = Math.max(0, Math.min(255, parseInt(h.slice(4, 6), 16) + deltaB));
    const to2 = (n) => n.toString(16).padStart(2, '0');
    return `#${to2(r)}${to2(g)}${to2(b)}`;
  }

  function applyCondition(grid, condition) {
    const cond = Math.max(0, Math.min(100, condition === undefined ? 100 : Number(condition)));
    if (cond >= 85) return;
    const factor = (85 - cond) / 85; // 0..1 wear
    const dR = Math.round(-18 * factor);
    const dG = Math.round(-22 * factor);
    const dB = Math.round(-28 * factor);
    for (let i = 0; i < grid.pixels.length; i++) {
      const p = grid.pixels[i];
      if (!p) continue;
      // Add subtle deterministic patina/dust on worn items
      const y = Math.floor(i / grid.width);
      const x = i % grid.width;
      const hash = ((x * 37 + y * 91) & 15) / 15;
      if (cond < 45 && hash < factor * 0.22) {
        grid.pixels[i] = adjustHex(p, dR - 14, dG - 8, dB - 12);
      } else {
        grid.pixels[i] = adjustHex(p, dR, dG, dB);
      }
    }
  }

  function applyRarityGlow(grid, rarity) {
    const glowMap = {
      rare: '#4f9eff',
      epic: '#b85cff',
      legendary: '#ffd452'
    };
    const glow = glowMap[rarity];
    if (!glow) return;
    const prevFg = grid.markForeground;
    grid.markForeground = false;
    // Subtle corner sparkles (non-foreground so outline hugs the item, not sparkles)
    const pts = rarity === 'legendary'
      ? [[4, 5], [27, 4], [26, 26], [5, 25]]
      : rarity === 'epic'
        ? [[5, 6], [26, 5], [26, 25]]
        : [[5, 6], [26, 25]];
    pts.forEach(([x, y]) => {
      if (!grid.get(x, y)) grid.px(x, y, glow);
    });
    grid.markForeground = prevFg;
  }

  function drawSparkle(g, x, y, hex) {
    g.px(x, y, hex);
    g.px(x - 1, y, hex);
    g.px(x + 1, y, hex);
    g.px(x, y - 1, hex);
    g.px(x, y + 1, hex);
  }

  const ITEM_DEFS = [
    // === ANTIQUES ===
    {
      id: 'pocket_watch',
      category: 'Antiques',
      name: 'Pocket Watch',
      draw(g) {
        const m = MAT.gold;
        // Chain loop & crown knob
        g.withMirrorX(() => {
          g.px(14, 4, m.base);
          g.px(13, 5, m.d1);
          g.px(13, 6, m.l1);
        });
        g.rect(14, 6, 4, 2, m.l1);
        g.rect(14, 8, 4, 2, m.d1);
        // Watch body
        g.circle(16, 19, 10, m.d1);
        g.circle(16, 19, 9, m.base);
        g.circle(15, 18, 7, m.l1);
        // Porcelain face
        g.circle(16, 19, 7, MAT.parch.l2);
        g.circle(16, 19, 6, '#fdfaf0');
        // Hour tick marks
        [[16,13],[22,19],[16,25],[10,19]].forEach(([x,y]) => g.px(x, y, m.d0));
        // Hands
        g.line(16, 19, 16, 14, '#1b1d26');
        g.line(16, 19, 20, 21, '#1b1d26');
        g.px(16, 19, MAT.ruby.base);
        // Glass glint
        g.line(11, 16, 14, 13, '#ffffff');
      }
    },
    {
      id: 'brass_compass',
      category: 'Antiques',
      name: 'Brass Compass',
      draw(g) {
        const b = MAT.brass;
        g.circle(16, 17, 10, b.d0);
        g.circle(16, 17, 9, b.base);
        g.circle(16, 17, 7, b.l1);
        g.circle(16, 17, 6, MAT.parch.l2);
        // Cardinal ticks
        g.vline(16, 11, 2, b.d0);
        g.vline(16, 22, 2, b.d0);
        g.hline(10, 17, 2, b.d0);
        g.hline(21, 17, 2, b.d0);
        // Compass needle (red north, steel south)
        g.line(16, 17, 20, 12, MAT.ruby.base);
        g.line(16, 17, 19, 13, MAT.ruby.l1);
        g.line(16, 17, 12, 22, MAT.steel.d1);
        g.px(16, 17, b.l2);
        // Top hanging ring
        g.strokeRect(14, 4, 4, 3, b.l1);
      }
    },
    {
      id: 'antique_vase',
      category: 'Antiques',
      name: 'Antique Vase',
      draw(g) {
        const c = MAT.ceramic;
        g.withMirrorX(() => {
          // Rim & neck
          g.hline(12, 5, 4, c.l1);
          g.hline(12, 6, 4, c.d1);
          g.rect(13, 7, 3, 5, c.l2);
          g.vline(13, 7, 5, c.base);
          // Body curve
          g.rect(10, 12, 6, 3, c.l1);
          g.rect(8, 15, 8, 7, c.l2);
          g.rect(9, 22, 7, 3, c.l1);
          g.rect(11, 25, 5, 2, c.base);
          // Base foot
          g.rect(11, 27, 5, 2, c.d1);
          // Cobalt decorative bands
          g.hline(13, 9, 3, c.d0);
          g.hline(8, 15, 8, c.d1);
          g.hline(9, 21, 7, c.d1);
          // Floral motif
          g.diamond(12, 18, 2, c.d1);
          g.px(12, 18, c.base);
        });
        // Specular highlight strip
        g.vline(11, 14, 6, '#ffffff');
      }
    },
    {
      id: 'oil_lamp',
      category: 'Antiques',
      name: 'Oil Lamp',
      draw(g) {
        const gld = MAT.gold;
        // Base pedestal
        g.rect(9, 24, 14, 2, gld.d1);
        g.rect(11, 22, 10, 2, gld.base);
        g.rect(13, 20, 6, 2, gld.l1);
        // Lamp bowl
        g.ellipse(15, 19, 8, 4, gld.base);
        g.ellipse(14, 18, 6, 2, gld.l1);
        // Spout (right)
        g.line(21, 17, 27, 13, gld.base);
        g.line(21, 18, 26, 15, gld.d1);
        // Lid finial
        g.rect(13, 13, 4, 2, gld.l1);
        g.px(15, 11, gld.l2);
        // Handle (left)
        g.strokeRect(5, 15, 4, 5, gld.d1);
        // Tiny flame at spout
        g.diamond(27, 10, 2, '#ff8f2e');
        g.px(27, 10, '#fff4a3');
        g.px(27, 9, '#ffd24d');
      }
    },

    // === JEWELRY ===
    {
      id: 'ruby_ring',
      category: 'Jewelry',
      name: 'Ruby Ring',
      draw(g) {
        const gld = MAT.gold;
        const r = MAT.ruby;
        // Gold band
        g.withMirrorX(() => {
          g.rect(9, 17, 3, 6, gld.base);
          g.rect(11, 22, 5, 3, gld.d1);
          g.rect(10, 14, 4, 3, gld.l1);
          g.px(10, 18, gld.l2);
          g.px(12, 23, gld.base);
        });
        g.rect(13, 22, 6, 3, gld.base);
        g.hline(13, 24, 6, gld.d0);
        // Ruby gem setting
        g.rect(12, 11, 8, 4, gld.l1);
        g.diamond(16, 11, 5, r.d1);
        g.diamond(16, 11, 4, r.base);
        g.diamond(15, 10, 2, r.l1);
        g.px(14, 9, r.l2);
        g.px(15, 9, '#ffffff');
      }
    },
    {
      id: 'gold_crown',
      category: 'Jewelry',
      name: 'Gold Crown',
      draw(g) {
        const gld = MAT.gold;
        g.withMirrorX(() => {
          // Base band
          g.rect(5, 19, 11, 5, gld.base);
          g.hline(5, 22, 11, gld.d1);
          g.hline(5, 23, 11, gld.d0);
          g.hline(5, 19, 11, gld.l1);
          // Outer & mid spikes
          g.rect(5, 12, 3, 7, gld.base);
          g.px(6, 10, gld.l2);
          g.rect(10, 13, 4, 6, gld.l1);
          g.px(11, 11, gld.l2);
        });
        // Center tall spike
        g.rect(14, 9, 4, 10, gld.l1);
        g.rect(15, 7, 2, 3, gld.l2);
        // Embedded gems
        g.diamond(16, 20, 2, MAT.ruby.base);
        g.px(16, 19, MAT.ruby.l2);
        g.px(9, 20, MAT.sapphire.l1);
        g.px(22, 20, MAT.sapphire.l1);
        g.px(6, 20, MAT.emerald.l1);
        g.px(25, 20, MAT.emerald.l1);
      }
    },
    {
      id: 'emerald_brooch',
      category: 'Jewelry',
      name: 'Emerald Brooch',
      draw(g) {
        const gld = MAT.gold;
        const em = MAT.emerald;
        g.ellipse(16, 16, 9, 11, gld.d1);
        g.ellipse(16, 16, 8, 10, gld.base);
        g.ellipse(16, 16, 7, 9, gld.l1);
        // Inner emerald cabochon
        g.ellipse(16, 16, 5, 7, em.d0);
        g.ellipse(16, 16, 4, 6, em.base);
        g.ellipse(15, 14, 2, 3, em.l1);
        g.px(14, 13, '#ffffff');
        // Ornate gold studs around rim
        [[16,6],[16,26],[8,16],[24,16],[10,9],[22,9],[10,23],[22,23]].forEach(([x,y]) => {
          g.px(x, y, gld.l2);
        });
      }
    },
    {
      id: 'pearl_necklace',
      category: 'Jewelry',
      name: 'Pearl Necklace',
      draw(g) {
        const p = MAT.marble;
        // Arrange luminous pearls along a catenary arc
        const count = 13;
        for (let i = 0; i < count; i++) {
          const t = (i / (count - 1)) * 2 - 1; // -1..1
          const x = Math.round(16 + t * 10);
          const y = Math.round(24 - (1 - t * t) * 16);
          g.circle(x, y, 2, p.d1);
          g.circle(x, y, 1, p.l2);
          g.px(x - 1, y - 1, '#ffffff');
        }
        // Reverse arc at top (clasp side)
        g.line(8, 9, 24, 9, MAT.silver.base);
        g.rect(14, 7, 4, 3, MAT.gold.l1);
        // Bottom teardrop pendant pearl
        g.circle(16, 25, 3, p.d1);
        g.circle(16, 24, 2, p.l2);
        g.px(15, 23, '#ffffff');
      }
    },

    // === RETRO TECH ===
    {
      id: 'handheld_console',
      category: 'Retro Tech',
      name: 'Handheld Console',
      draw(g) {
        const pl = MAT.plastic;
        const sc = MAT.screen;
        // Outer shell
        g.rect(7, 4, 18, 24, pl.base);
        g.strokeRect(7, 4, 18, 24, pl.d1);
        g.hline(8, 4, 16, pl.l2);
        g.vline(7, 5, 22, pl.l1);
        // Screen bezel
        g.rect(9, 6, 14, 10, '#2c303a');
        g.rect(10, 7, 12, 8, sc.base);
        g.rect(11, 8, 5, 2, sc.l1);
        g.rect(17, 11, 3, 2, sc.d1);
        g.px(9, 7, MAT.ruby.base); // power LED
        // D-pad
        g.rect(10, 19, 5, 2, '#1f2129');
        g.rect(11, 18, 2, 5, '#1f2129');
        // A / B buttons
        g.circle(21, 19, 1, MAT.ruby.base);
        g.circle(18, 21, 1, MAT.ruby.base);
        // Start / Select & speaker grille
        g.hline(12, 24, 2, '#4a4e59');
        g.hline(15, 24, 2, '#4a4e59');
        for (let i = 0; i < 3; i++) {
          g.line(20 + i, 25, 22 + i, 23, pl.d0);
        }
      }
    },
    {
      id: 'vintage_camera',
      category: 'Retro Tech',
      name: 'Vintage Camera',
      draw(g) {
        const s = MAT.silver;
        const l = MAT.leather;
        // Top metal plate & knobs
        g.rect(5, 10, 22, 4, s.l1);
        g.rect(8, 8, 4, 2, s.base);
        g.rect(20, 8, 3, 2, MAT.ruby.base);
        g.rect(13, 7, 6, 3, s.d1);
        // Leatherette body
        g.rect(4, 14, 24, 12, l.d1);
        g.rect(5, 15, 22, 10, l.base);
        // Bottom metal trim
        g.hline(4, 25, 24, s.d1);
        // Viewfinder window
        g.rect(7, 11, 4, 2, '#5cc8ff');
        // Flash window
        g.rect(21, 11, 4, 2, '#fff0b3');
        // Central lens barrel
        g.circle(16, 20, 6, s.d0);
        g.circle(16, 20, 5, s.l1);
        g.circle(16, 20, 4, '#1b2230');
        g.circle(16, 20, 3, '#2d5285');
        g.px(14, 18, '#a8ecff');
        g.px(15, 19, '#ffffff');
      }
    },
    {
      id: 'crt_monitor',
      category: 'Retro Tech',
      name: 'CRT Monitor',
      draw(g) {
        const pl = MAT.plastic;
        const sc = MAT.screen;
        // Outer CRT shell
        g.rect(4, 5, 24, 18, pl.base);
        g.hline(4, 5, 24, pl.l2);
        g.vline(4, 5, 18, pl.l1);
        g.strokeRect(4, 5, 24, 18, pl.d1);
        // Recessed CRT screen
        g.rect(6, 7, 20, 13, '#18241d');
        g.rect(7, 8, 18, 11, sc.d1);
        // Scanline dither texture
        g.ditherRect(8, 9, 16, 9, sc.base, sc.d1, 0.55);
        // Tiny terminal prompt lines
        g.hline(9, 11, 6, sc.l2);
        g.hline(9, 13, 9, sc.l1);
        g.hline(9, 15, 4, sc.l2);
        // Power LED
        g.px(24, 21, '#45e67a');
        g.hline(7, 21, 5, pl.d0);
        // Stand neck & base
        g.rect(12, 23, 8, 2, pl.d1);
        g.rect(9, 25, 14, 3, pl.base);
        g.hline(9, 27, 14, pl.d0);
      }
    },
    {
      id: 'cassette_deck',
      category: 'Retro Tech',
      name: 'Cassette Tape',
      draw(g) {
        const d = MAT.steel;
        // Cassette shell
        g.rect(3, 8, 26, 16, d.d0);
        g.rect(4, 9, 24, 14, d.d1);
        // Retro label band
        g.rect(5, 10, 22, 8, MAT.parch.l2);
        g.hline(5, 10, 22, '#e85d3c');
        g.hline(5, 11, 22, '#f5a631');
        // Central tape window
        g.rect(9, 13, 14, 5, '#1d222e');
        // Two reels
        g.circle(12, 15, 2, '#eef2f7');
        g.px(12, 15, '#1d222e');
        g.circle(20, 15, 2, '#eef2f7');
        g.px(20, 15, '#1d222e');
        // Bottom trapezoid notch
        g.rect(8, 20, 16, 3, d.d0);
        g.px(11, 21, '#ffffff');
        g.px(20, 21, '#ffffff');
        g.px(15, 21, '#9ca8bd');
        g.px(16, 21, '#9ca8bd');
      }
    },

    // === ART ===
    {
      id: 'oil_painting',
      category: 'Art',
      name: 'Oil Painting',
      draw(g) {
        const gld = MAT.gold;
        // Ornate frame
        g.rect(4, 5, 24, 22, gld.d1);
        g.rect(5, 6, 22, 20, gld.base);
        g.strokeRect(4, 5, 24, 22, gld.d0);
        g.hline(5, 6, 22, gld.l2);
        // Inner canvas — dusk landscape
        g.rect(7, 8, 18, 16, '#2e4e85');
        g.ditherRect(7, 11, 18, 6, '#e68c5c', '#5e4c85', 0.5);
        // Golden sun
        g.circle(19, 12, 2, '#ffdf6b');
        // Rolling hills
        g.ellipse(11, 21, 7, 5, '#2b5e42');
        g.ellipse(20, 22, 7, 5, '#1d402f');
        g.rect(7, 21, 18, 3, '#1a382b');
      }
    },
    {
      id: 'marble_bust',
      category: 'Art',
      name: 'Marble Bust',
      draw(g) {
        const m = MAT.marble;
        g.withMirrorX(() => {
          // Pedestal base
          g.rect(10, 25, 6, 3, m.d1);
          g.rect(12, 22, 4, 3, m.base);
          // Draped shoulders
          g.rect(8, 18, 8, 4, m.l1);
          g.rect(9, 17, 7, 2, m.l2);
          g.line(9, 21, 15, 19, m.d1);
          // Neck
          g.rect(13, 14, 3, 4, m.base);
          // Head
          g.ellipse(16, 10, 5, 6, m.l1);
          // Curly hair crest
          g.circle(13, 6, 2, m.d1);
          g.circle(11, 9, 2, m.d1);
        });
        // Sculpted brow & nose shadow
        g.hline(13, 9, 2, m.d0);
        g.hline(17, 9, 2, m.d0);
        g.vline(15, 9, 3, m.d1);
        g.px(14, 7, '#ffffff');
      }
    },
    {
      id: 'porcelain_doll',
      category: 'Art',
      name: 'Porcelain Doll',
      draw(g) {
        const dress = MAT.ruby;
        const skin = { base: '#f5e1d8', d1: '#d9b8ad', l1: '#fff4ef' };
        g.withMirrorX(() => {
          // Bell dress skirt
          g.rect(10, 20, 6, 7, dress.base);
          g.rect(11, 16, 5, 5, dress.l1);
          g.hline(10, 26, 6, '#f7f2eb'); // lace hem
          // Arms
          g.line(12, 16, 8, 19, skin.base);
          // Hair curls
          g.ellipse(12, 11, 3, 4, MAT.gold.d1);
          // Bow ribbon
          g.rect(13, 4, 2, 2, dress.base);
        });
        // Porcelain head
        g.circle(16, 10, 4, skin.base);
        g.px(14, 10, '#2c3d66');
        g.px(18, 10, '#2c3d66');
        g.px(13, 12, '#f29ea9');
        g.px(19, 12, '#f29ea9');
        g.hline(15, 12, 2, '#c96f7b');
        g.px(15, 8, skin.l1);
      }
    },
    {
      id: 'framed_map',
      category: 'Art',
      name: 'Antique Map',
      draw(g) {
        const w = MAT.wood;
        const p = MAT.parch;
        // Frame
        g.rect(3, 6, 26, 20, w.d1);
        g.strokeRect(3, 6, 26, 20, w.d0);
        // Parchment surface
        g.rect(5, 8, 22, 16, p.l1);
        g.ditherRect(5, 8, 22, 16, p.l2, p.l1, 0.5);
        // Continent shapes
        g.ellipse(11, 14, 4, 3, '#7da36d');
        g.ellipse(20, 17, 4, 3, '#7da36d');
        g.px(15, 11, '#7da36d');
        // Dashed treasure route
        g.px(12, 15, MAT.ruby.base);
        g.px(14, 16, MAT.ruby.base);
        g.px(16, 16, MAT.ruby.base);
        g.px(18, 17, MAT.ruby.base);
        // X marks the spot
        g.px(20, 16, MAT.ruby.d1);
        g.px(22, 16, MAT.ruby.d1);
        g.px(21, 17, MAT.ruby.base);
        g.px(20, 18, MAT.ruby.d1);
        g.px(22, 18, MAT.ruby.d1);
        // Tiny compass rose
        g.px(23, 10, p.d0);
        g.px(23, 11, p.d0);
        g.px(22, 11, p.d0);
        g.px(24, 11, p.d0);
      }
    },

    // === INSTRUMENTS ===
    {
      id: 'vintage_guitar',
      category: 'Instruments',
      name: 'Vintage Guitar',
      draw(g) {
        const w = MAT.wood;
        // Diagonal neck
        g.line(13, 17, 24, 6, MAT.darkWood.base);
        g.line(14, 18, 25, 7, MAT.darkWood.d0);
        // Headstock
        g.rect(24, 4, 4, 4, MAT.darkWood.d1);
        g.px(24, 5, MAT.gold.l1);
        g.px(27, 4, MAT.gold.l1);
        // Guitar body (double bout)
        g.circle(14, 18, 5, w.base);
        g.circle(10, 22, 6, w.base);
        g.circle(9, 21, 4, w.l1);
        // Sound hole & bridge
        g.circle(12, 20, 2, '#1f120b');
        g.line(7, 24, 10, 26, MAT.darkWood.d0);
        // Highlight & strings
        g.line(10, 22, 24, 7, '#f0e6d2');
      }
    },
    {
      id: 'brass_trumpet',
      category: 'Instruments',
      name: 'Brass Trumpet',
      draw(g) {
        const gld = MAT.gold;
        // Main tube
        g.hline(4, 16, 17, gld.base);
        g.hline(4, 15, 17, gld.l1);
        g.hline(4, 17, 17, gld.d1);
        // Mouthpiece (left)
        g.rect(2, 15, 3, 3, gld.l2);
        // Valve block
        g.rect(12, 11, 2, 7, gld.l1);
        g.rect(15, 11, 2, 7, gld.l1);
        g.rect(18, 11, 2, 7, gld.l1);
        g.px(12, 10, gld.l2);
        g.px(15, 10, gld.l2);
        g.px(18, 10, gld.l2);
        // Lower loop
        g.strokeRect(10, 17, 9, 5, gld.base);
        // Flared bell (right)
        g.line(21, 15, 27, 10, gld.l1);
        g.line(21, 17, 27, 22, gld.d1);
        g.rect(21, 13, 6, 6, gld.base);
        g.ellipse(27, 16, 2, 6, gld.d0);
        g.ellipse(26, 16, 1, 5, gld.l2);
      }
    },
    {
      id: 'violin',
      category: 'Instruments',
      name: 'Violin',
      draw(g) {
        const w = { d0: '#36130a', d1: '#692413', base: '#9e3b1e', l1: '#cc5b31', l2: '#eb895d' };
        g.withMirrorX(() => {
          // Lower & upper bouts
          g.ellipse(16, 21, 7, 6, w.base);
          g.ellipse(16, 13, 5, 4, w.base);
          g.rect(12, 15, 4, 4, w.d1); // waist
        });
        g.ellipse(14, 20, 4, 4, w.l1);
        g.ellipse(15, 13, 3, 2, w.l1);
        // Fingerboard & scroll
        g.rect(15, 3, 2, 16, '#1a120f');
        g.rect(14, 2, 4, 2, w.d0);
        // Bridge & tailpiece
        g.hline(14, 21, 4, MAT.parch.l2);
        g.rect(15, 23, 2, 5, '#1a120f');
        // f-holes
        g.vline(12, 19, 3, '#1f0b06');
        g.vline(19, 19, 3, '#1f0b06');
      }
    },
    {
      id: 'music_box',
      category: 'Instruments',
      name: 'Music Box',
      draw(g) {
        const w = MAT.wood;
        const gld = MAT.gold;
        // Open lid
        g.rect(6, 7, 20, 9, w.d1);
        g.rect(7, 8, 18, 7, MAT.ruby.d1);
        g.strokeRect(6, 7, 20, 9, w.d0);
        // Wooden box base
        g.rect(5, 16, 22, 10, w.base);
        g.strokeRect(5, 16, 22, 10, w.d0);
        g.hline(6, 17, 20, w.l1);
        // Brass cylinder & comb inside
        g.rect(8, 16, 10, 3, gld.l1);
        g.hline(8, 18, 10, gld.d1);
        // Gold clasp
        g.rect(14, 20, 4, 2, gld.l2);
        // Winding key (right side)
        g.hline(27, 21, 3, gld.l1);
        g.vline(29, 19, 5, gld.base);
        // Musical note floating above
        g.vline(16, 3, 4, gld.l2);
        g.px(17, 3, gld.l2);
        g.px(15, 6, gld.l2);
      }
    },

    // === RELICS ===
    {
      id: 'crystal_orb',
      category: 'Relics',
      name: 'Crystal Orb',
      draw(g) {
        const c = MAT.crystal;
        const gld = MAT.gold;
        // Claw pedestal
        g.rect(10, 24, 12, 3, gld.d1);
        g.rect(12, 22, 8, 2, gld.base);
        g.line(11, 22, 10, 19, gld.l1);
        g.line(21, 22, 22, 19, gld.l1);
        // Glowing orb
        g.circle(16, 14, 8, c.d0);
        g.circle(16, 14, 7, c.base);
        g.circle(15, 13, 5, c.l1);
        g.circle(14, 11, 3, c.l2);
        g.px(13, 10, '#ffffff');
        g.px(14, 9, '#ffffff');
        // Mystical inner sparkle
        drawSparkle(g, 18, 16, '#e8fbff');
      }
    },
    {
      id: 'ancient_coin',
      category: 'Relics',
      name: 'Ancient Coin',
      draw(g) {
        const gld = MAT.gold;
        g.circle(16, 16, 11, gld.d0);
        g.circle(16, 16, 10, gld.base);
        g.circle(16, 16, 8, gld.d1);
        g.circle(16, 16, 7, gld.l1);
        // Embossed crest inside
        g.diamond(16, 16, 4, gld.d1);
        g.diamond(16, 15, 3, gld.base);
        g.vline(16, 12, 8, gld.l2);
        g.hline(13, 16, 6, gld.l2);
        // Rim glint
        g.line(9, 11, 13, 7, '#fff9cc');
      }
    },
    {
      id: 'knight_helm',
      category: 'Relics',
      name: 'Knight Helm',
      draw(g) {
        const st = MAT.steel;
        g.withMirrorX(() => {
          // Dome
          g.rect(9, 8, 7, 15, st.base);
          g.rect(10, 6, 6, 3, st.l1);
          g.rect(11, 4, 5, 3, st.l2);
          // Cheek guard / jawline
          g.rect(10, 22, 6, 4, st.d1);
          g.rect(12, 24, 4, 3, st.base);
          // Visor slit
          g.hline(11, 15, 5, '#12151c');
          // Breathing holes
          g.px(12, 19, '#12151c');
          g.px(14, 19, '#12151c');
          g.px(13, 21, '#12151c');
        });
        // Central ridge crest
        g.vline(15, 4, 23, st.l2);
        g.vline(16, 4, 23, st.d1);
        // Plume tuft on top
        g.ellipse(16, 4, 3, 2, MAT.ruby.base);
        g.px(15, 3, MAT.ruby.l1);
      }
    },
    {
      id: 'golden_chalice',
      category: 'Relics',
      name: 'Golden Chalice',
      draw(g) {
        const gld = MAT.gold;
        g.withMirrorX(() => {
          // Cup bowl
          g.rect(8, 5, 8, 9, gld.base);
          g.rect(9, 14, 7, 2, gld.d1);
          g.hline(8, 5, 8, gld.l2);
          // Stem & knot
          g.rect(14, 16, 2, 7, gld.base);
          g.circle(16, 19, 2, gld.l1);
          // Pedestal foot
          g.rect(11, 23, 5, 2, gld.base);
          g.rect(9, 25, 7, 2, gld.d1);
        });
        // Specular highlight & ruby jewel on cup
        g.vline(10, 7, 6, gld.l2);
        g.diamond(16, 10, 2, MAT.ruby.base);
        g.px(15, 9, MAT.ruby.l2);
      }
    }
  ];

  const ITEM_MAP = {};
  ITEM_DEFS.forEach((def) => {
    ITEM_MAP[def.id] = def;
  });

  const ITEM_IDS = ITEM_DEFS.map((d) => d.id);

  function renderItem(id, opts) {
    const def = ITEM_MAP[id];
    if (!def) {
      throw new Error(`Unknown item ID: "${id}". Valid IDs: ${ITEM_IDS.join(', ')}`);
    }
    const options = Object.assign(
      { outline: true, outlineHex: '#11111a', condition: 100, rarity: 'common' },
      opts
    );
    const grid = new PixelForge.PixelGrid(32, 32);
    grid.markForeground = true;
    def.draw(grid);
    applyCondition(grid, options.condition);
    if (options.outline) {
      grid.applyOutline(options.outlineHex);
    }
    applyRarityGlow(grid, options.rarity);
    return grid;
  }

  function generateItemsSheet(opts) {
    const options = Object.assign(
      { scale: 2, cols: 6, outline: true, condition: 100, rarity: 'common' },
      opts
    );
    const s = Math.max(1, Math.min(8, Number(options.scale) || 2));
    const cols = Math.max(1, Math.min(ITEM_DEFS.length, Number(options.cols) || 6));
    const rows = Math.ceil(ITEM_DEFS.length / cols);
    const cellSize = 32 * s;

    const sheet = new PixelForge.PixelGrid(cols * cellSize, rows * cellSize);
    const metadata = [];

    ITEM_DEFS.forEach((def, idx) => {
      const g = renderItem(def.id, {
        outline: options.outline,
        condition: options.condition,
        rarity: options.rarity
      });
      const scaled = s > 1 ? g.scaleNearest(s) : g;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      sheet.blit(scaled, col * cellSize, row * cellSize);
      metadata.push({
        id: def.id,
        category: def.category,
        name: def.name,
        x: col * cellSize,
        y: row * cellSize,
        size: cellSize
      });
    });

    return {
      grid: sheet,
      cols,
      rows,
      scale: s,
      items: metadata
    };
  }

  PixelForge.ItemForge = {
    ITEM_IDS,
    ITEMS: ITEM_DEFS.map(({ id, category, name }) => ({ id, category, name })),
    renderItem,
    generateItemsSheet
  };
})(typeof window !== 'undefined' ? window : globalThis);
