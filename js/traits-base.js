(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});
  const Traits = (PixelForge.Traits = PixelForge.Traits || {});

  // 1. BACKGROUNDS
  Traits.backgrounds = [
    {
      id: 'solid',
      name: 'Düz Fon',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 48, bg.base);
        g.rect(0, 0, 48, 3, bg.l1);
        g.rect(0, 45, 48, 3, bg.d1);
      }
    },
    {
      id: 'dither_sunset',
      name: 'Dither Geçiş',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 12, bg.l2);
        g.ditherRect(0, 12, 48, 8, bg.l2, bg.l1, 0.5);
        g.rect(0, 20, 48, 8, bg.l1);
        g.ditherRect(0, 28, 48, 8, bg.l1, bg.base, 0.5);
        g.rect(0, 36, 48, 6, bg.base);
        g.ditherRect(0, 42, 48, 6, bg.base, bg.d1, 0.5);
      }
    },
    {
      id: 'starry',
      name: 'Yıldızlı Gece',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 48, bg.d0);
        g.ditherRect(0, 28, 48, 20, bg.d1, bg.d0, 0.5);
        const stars = [
          [5, 6], [12, 4], [38, 7], [43, 14], [7, 18], [41, 24],
          [3, 31], [44, 34], [10, 11], [35, 16]
        ];
        stars.forEach(([sx, sy], i) => {
          g.px(sx, sy, i % 2 === 0 ? bg.l2 : bg.l1);
        });
        // Sparkle star
        g.px(8, 7, bg.l2);
        g.px(7, 7, bg.l1);
        g.px(9, 7, bg.l1);
        g.px(8, 6, bg.l1);
        g.px(8, 8, bg.l1);
      }
    },
    {
      id: 'checker',
      name: 'Dama Tahtası',
      draw(g, ctx) {
        const bg = ctx.bg;
        for (let y = 0; y < 48; y += 6) {
          for (let x = 0; x < 48; x += 6) {
            const odd = ((x / 6 + y / 6) & 1) === 1;
            g.rect(x, y, 6, 6, odd ? bg.base : bg.d1);
          }
        }
      }
    },
    {
      id: 'diagonal',
      name: 'Çapraz Şerit',
      draw(g, ctx) {
        const bg = ctx.bg;
        for (let y = 0; y < 48; y++) {
          for (let x = 0; x < 48; x++) {
            const band = Math.floor((x + y) / 4) % 3;
            g.px(x, y, band === 0 ? bg.base : band === 1 ? bg.d1 : bg.l1);
          }
        }
      }
    },
    {
      id: 'halftone',
      name: 'Halftone Nokta',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 48, bg.d1);
        for (let y = 2; y < 48; y += 4) {
          for (let x = 2; x < 48; x += 4) {
            g.px(x, y, bg.base);
            if (y < 24) g.px(x + 1, y, bg.l1);
          }
        }
      }
    },
    {
      id: 'radial',
      name: 'Radyal Işık',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 48, bg.d0);
        g.ellipse(24, 24, 22, 22, bg.d1);
        g.ellipse(24, 24, 16, 16, bg.base);
        g.ellipse(24, 24, 10, 10, bg.l1);
      }
    },
    {
      id: 'clouds',
      name: 'Gökyüzü & Bulut',
      draw(g, ctx) {
        const bg = ctx.bg;
        g.rect(0, 0, 48, 48, bg.base);
        g.ditherRect(0, 0, 48, 16, bg.l1, bg.base, 0.5);
        // Left cloud
        g.ellipse(8, 13, 6, 3, bg.l2);
        g.ellipse(12, 14, 4, 2, bg.l2);
        g.hline(4, 15, 11, bg.l1);
        // Right cloud
        g.ellipse(39, 9, 6, 3, bg.l2);
        g.ellipse(35, 10, 4, 2, bg.l2);
        g.hline(32, 11, 12, bg.l1);
      }
    }
  ];

  // Helper to draw ears cleanly on head
  function drawEars(g, skin, yTop) {
    // Left ear: x=13..15
    g.vline(13, yTop + 1, 4, skin.d0);
    g.rect(14, yTop, 2, 6, skin.base);
    g.px(14, yTop + 2, skin.d1);
    g.px(14, yTop + 3, skin.d1);
    g.px(15, yTop + 1, skin.l1);

    // Right ear: x=32..34
    g.vline(34, yTop + 1, 4, skin.d0);
    g.rect(32, yTop, 2, 6, skin.base);
    g.px(33, yTop + 2, skin.d1);
    g.px(33, yTop + 3, skin.d1);
    g.px(32, yTop + 1, skin.l1);
  }

  // 2. HEAD SHAPES (Anchors: CX=24, x=15..32, y=12..34)
  Traits.headShapes = [
    {
      id: 'oval',
      name: 'Oval Yüz',
      draw(g, ctx) {
        const s = ctx.skin;
        drawEars(g, s, 22);
        // Main head silhouette
        g.rect(17, 12, 14, 21, s.base);
        g.rect(16, 14, 16, 17, s.base);
        g.rect(15, 16, 18, 12, s.base);
        // Rounded chin
        g.hline(18, 33, 12, s.base);
        g.hline(20, 34, 8, s.base);
        // Forehead & cheek highlights
        g.rect(19, 13, 10, 3, s.l1);
        g.hline(20, 13, 7, s.l2);
        g.rect(17, 25, 2, 3, s.l1);
        g.rect(29, 25, 2, 3, s.l1);
        // Jaw shadow
        g.hline(18, 32, 12, s.d1);
        g.hline(20, 33, 8, s.d1);
        g.vline(15, 22, 5, s.d1);
        g.vline(32, 22, 5, s.d1);
      }
    },
    {
      id: 'round',
      name: 'Yuvarlak Yüz',
      draw(g, ctx) {
        const s = ctx.skin;
        drawEars(g, s, 22);
        g.rect(16, 12, 16, 20, s.base);
        g.rect(15, 14, 18, 17, s.base);
        g.rect(14, 17, 20, 12, s.base);
        g.hline(17, 32, 14, s.base);
        g.hline(19, 33, 10, s.base);
        // Highlights
        g.rect(18, 13, 12, 3, s.l1);
        g.hline(20, 13, 8, s.l2);
        g.rect(16, 25, 3, 3, s.l1);
        g.rect(29, 25, 3, 3, s.l1);
        // Shadow
        g.hline(17, 31, 14, s.d1);
        g.hline(19, 32, 10, s.d1);
      }
    },
    {
      id: 'square',
      name: 'Köşeli Çene',
      draw(g, ctx) {
        const s = ctx.skin;
        drawEars(g, s, 22);
        g.rect(16, 12, 16, 21, s.base);
        g.rect(15, 14, 18, 18, s.base);
        g.hline(17, 33, 14, s.base);
        g.hline(19, 34, 10, s.base);
        // Strong jaw shadow
        g.rect(16, 30, 2, 3, s.d1);
        g.rect(30, 30, 2, 3, s.d1);
        g.hline(18, 33, 12, s.d1);
        g.vline(15, 21, 9, s.d1);
        g.vline(32, 21, 9, s.d1);
        // Forehead highlight
        g.rect(18, 13, 12, 3, s.l1);
        g.hline(19, 13, 9, s.l2);
      }
    },
    {
      id: 'slim',
      name: 'İnce Yüz',
      draw(g, ctx) {
        const s = ctx.skin;
        drawEars(g, s, 22);
        g.rect(17, 12, 14, 21, s.base);
        g.rect(16, 14, 16, 15, s.base);
        g.hline(18, 33, 12, s.base);
        g.hline(21, 34, 6, s.base);
        // Highlights
        g.rect(19, 13, 10, 3, s.l1);
        g.hline(20, 13, 7, s.l2);
        // Tapered shadow
        g.hline(18, 32, 12, s.d1);
        g.hline(21, 33, 6, s.d1);
        g.px(16, 29, s.d1);
        g.px(31, 29, s.d1);
      }
    }
  ];

  // Helper: Neck + shoulders base
  function drawNeck(g, skin) {
    g.rect(21, 33, 6, 6, skin.base);
    // Chin cast shadow
    g.rect(21, 34, 6, 2, skin.d1);
    g.hline(22, 34, 4, skin.d0);
  }

  // 3. CLOTHES (Neck y=34..38, Shoulders x=9..38, y=37..47)
  Traits.clothes = [
    {
      id: 'tshirt',
      name: 'Bisiklet Yaka',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        drawNeck(g, s);
        // Shoulders & torso
        g.rect(12, 39, 24, 9, c.base);
        g.rect(10, 41, 28, 7, c.base);
        g.rect(9, 43, 30, 5, c.base);
        // Collar rim
        g.hline(19, 38, 10, c.d1);
        g.hline(20, 39, 8, c.d0);
        g.hline(20, 40, 8, c.l1);
        // Shoulder highlights & folds
        g.hline(12, 40, 7, c.l1);
        g.hline(29, 40, 7, c.l1);
        g.vline(14, 43, 5, c.d1);
        g.vline(33, 43, 5, c.d1);
      }
    },
    {
      id: 'hoodie',
      name: 'Kapüşonlu',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        const a = ctx.accent;
        drawNeck(g, s);
        // Hoodie body
        g.rect(11, 39, 26, 9, c.base);
        g.rect(9, 42, 30, 6, c.base);
        // Hood collar behind neck
        g.rect(16, 36, 16, 5, c.d1);
        g.rect(18, 38, 12, 3, c.base);
        g.hline(17, 36, 14, c.l1);
        // Drawstrings
        g.vline(21, 40, 5, a.l2);
        g.vline(26, 40, 5, a.l2);
        g.px(21, 45, a.base);
        g.px(26, 45, a.base);
        // Shading
        g.hline(11, 40, 5, c.l1);
        g.hline(32, 40, 5, c.l1);
        g.vline(13, 43, 5, c.d1);
        g.vline(34, 43, 5, c.d1);
      }
    },
    {
      id: 'suit_tie',
      name: 'Gömlek & Kravat',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        const a = ctx.accent;
        drawNeck(g, s);
        // Jacket
        g.rect(11, 39, 26, 9, c.base);
        g.rect(9, 42, 30, 6, c.base);
        // White shirt V
        g.rect(20, 38, 8, 9, '#eef2f7');
        g.rect(21, 39, 6, 9, '#ffffff');
        // Tie
        g.rect(23, 39, 2, 2, a.d1);
        g.rect(23, 41, 2, 7, a.base);
        g.px(23, 42, a.l1);
        // Lapels
        g.vline(19, 39, 6, c.l1);
        g.vline(28, 39, 6, c.l1);
        g.vline(20, 41, 5, c.d1);
        g.vline(27, 41, 5, c.d1);
        g.hline(11, 40, 7, c.l1);
        g.hline(30, 40, 7, c.l1);
      }
    },
    {
      id: 'turtleneck',
      name: 'Balıkçı Yaka',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        drawNeck(g, s);
        // High collar
        g.rect(20, 35, 8, 5, c.base);
        g.hline(20, 35, 8, c.l1);
        g.hline(20, 37, 8, c.d1);
        // Body
        g.rect(11, 39, 26, 9, c.base);
        g.rect(9, 42, 30, 6, c.base);
        // Ribbed vertical lines
        for (let x = 13; x <= 34; x += 3) {
          g.vline(x, 40, 8, c.d1);
        }
        g.hline(12, 40, 8, c.l1);
        g.hline(28, 40, 8, c.l1);
      }
    },
    {
      id: 'jacket',
      name: 'Ceket & Tişört',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        const a = ctx.accent;
        drawNeck(g, s);
        // Inner shirt
        g.rect(19, 39, 10, 9, a.l2);
        g.hline(20, 39, 8, a.l1);
        // Open jacket sides
        g.rect(10, 39, 10, 9, c.base);
        g.rect(28, 39, 10, 9, c.base);
        g.rect(9, 42, 3, 6, c.base);
        g.rect(36, 42, 3, 6, c.base);
        // Jacket lapels & zipper
        g.vline(19, 39, 9, c.d1);
        g.vline(28, 39, 9, c.d1);
        g.rect(17, 39, 2, 4, c.l1);
        g.rect(29, 39, 2, 4, c.l1);
        g.px(18, 44, '#cfd7e6');
        g.px(29, 44, '#cfd7e6');
      }
    },
    {
      id: 'overalls',
      name: 'Tulum',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        const a = ctx.accent;
        drawNeck(g, s);
        // Inner shirt
        g.rect(10, 39, 28, 9, a.base);
        g.rect(9, 42, 30, 6, a.base);
        g.hline(11, 40, 6, a.l1);
        g.hline(31, 40, 6, a.l1);
        // Overall straps & bib
        g.rect(17, 39, 3, 9, c.base);
        g.rect(28, 39, 3, 9, c.base);
        g.rect(17, 43, 14, 5, c.base);
        g.hline(17, 43, 14, c.l1);
        // Brass buttons
        g.px(18, 44, '#f0ba46');
        g.px(29, 44, '#f0ba46');
      }
    },
    {
      id: 'cloak',
      name: 'Pelerin Yaka',
      draw(g, ctx) {
        const s = ctx.skin;
        const c = ctx.clothes;
        const a = ctx.accent;
        drawNeck(g, s);
        // Inner tunic
        g.rect(13, 39, 22, 9, c.d1);
        // Cloak drapes
        g.rect(9, 38, 10, 10, c.base);
        g.rect(29, 38, 10, 10, c.base);
        g.hline(10, 38, 8, c.l1);
        g.hline(30, 38, 8, c.l1);
        // Gold clasp & chain
        g.hline(20, 41, 8, a.l1);
        g.rect(18, 40, 2, 2, a.base);
        g.rect(28, 40, 2, 2, a.base);
        g.px(18, 40, a.l2);
        g.px(28, 40, a.l2);
      }
    }
  ];

  // 4. FACE DETAILS (Drawn on cheeks/eyes/forehead before eyes/hair)
  Traits.faceDetails = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'blush',
      name: 'Allık',
      draw(g) {
        g.rect(16, 26, 3, 2, '#f28b9c');
        g.px(17, 26, '#ffb5c2');
        g.rect(29, 26, 3, 2, '#f28b9c');
        g.px(30, 26, '#ffb5c2');
      }
    },
    {
      id: 'freckles',
      name: 'Çiller',
      draw(g, ctx) {
        const c = ctx.skin.d1;
        g.px(17, 26, c); g.px(19, 27, c); g.px(18, 28, c);
        g.px(29, 26, c); g.px(30, 27, c); g.px(28, 28, c);
      }
    },
    {
      id: 'scar',
      name: 'Yara İzi',
      draw(g, ctx) {
        const d0 = ctx.skin.d0;
        const l2 = ctx.skin.l2;
        g.px(28, 19, d0);
        g.px(29, 20, d0);
        g.px(29, 21, d0);
        g.px(29, 25, d0);
        g.px(30, 26, d0);
        g.px(30, 27, l2);
      }
    },
    {
      id: 'bandaid',
      name: 'Yara Bandı',
      draw(g) {
        g.rect(16, 25, 4, 2, '#f2d3b3');
        g.px(17, 25, '#ffffff');
        g.px(18, 26, '#d9a77e');
      }
    },
    {
      id: 'mole',
      name: 'Güzellik Beni',
      draw(g, ctx) {
        g.px(29, 27, ctx.skin.d0);
      }
    },
    {
      id: 'tired',
      name: 'Göz Altı',
      draw(g, ctx) {
        const d1 = ctx.skin.d1;
        g.hline(18, 26, 3, d1);
        g.hline(27, 26, 3, d1);
      }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
