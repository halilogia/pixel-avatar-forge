(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});
  const Traits = (PixelForge.Traits = PixelForge.Traits || {});

  // 11. BACK HAIR (Drawn behind head & clothes)
  Traits.backHair = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'long_straight',
      name: 'Uzun Düz',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(12, 13, 24, 28, h.d1);
        g.rect(11, 16, 26, 24, h.d1);
        g.rect(13, 14, 22, 26, h.base);
        g.vline(12, 17, 22, h.d0);
        g.vline(35, 17, 22, h.d0);
        g.vline(14, 18, 18, h.l1);
        g.vline(33, 18, 18, h.l1);
      }
    },
    {
      id: 'long_wavy',
      name: 'Uzun Dalgalı',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(11, 14, 26, 27, h.d1);
        g.rect(10, 20, 28, 16, h.base);
        g.rect(12, 15, 24, 25, h.base);
        g.rect(9, 25, 3, 7, h.d1);
        g.rect(36, 25, 3, 7, h.d1);
        g.vline(13, 18, 18, h.l1);
        g.vline(34, 18, 18, h.l1);
      }
    },
    {
      id: 'twintails',
      name: 'İkili At Kuyruğu',
      draw(g, ctx) {
        const h = ctx.hair;
        const a = ctx.accent;
        // Left tail
        g.rect(8, 19, 5, 18, h.base);
        g.rect(7, 22, 4, 13, h.d1);
        g.vline(10, 20, 12, h.l1);
        // Right tail
        g.rect(35, 19, 5, 18, h.base);
        g.rect(37, 22, 4, 13, h.d1);
        g.vline(37, 20, 12, h.l1);
        // Hair ties
        g.rect(11, 18, 3, 2, a.base);
        g.rect(34, 18, 3, 2, a.base);
      }
    },
    {
      id: 'high_bun',
      name: 'Yüksek Topuz',
      draw(g, ctx) {
        const h = ctx.hair;
        const a = ctx.accent;
        g.ellipse(24, 8, 6, 5, h.base);
        g.ellipse(24, 7, 4, 3, h.l1);
        g.hline(21, 6, 5, h.l2);
        g.hline(19, 11, 10, a.base);
        g.hline(20, 11, 8, a.l1);
      }
    },
    {
      id: 'afro',
      name: 'Kabarık Afro',
      draw(g, ctx) {
        const h = ctx.hair;
        g.ellipse(24, 18, 14, 13, h.d1);
        g.ellipse(24, 17, 13, 11, h.base);
        g.ellipse(22, 13, 8, 5, h.l1);
        g.px(19, 10, h.l2);
        g.px(21, 9, h.l2);
      }
    },
    {
      id: 'bob_back',
      name: 'Omuz Hizası Bob',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(12, 14, 24, 20, h.d1);
        g.rect(13, 15, 22, 18, h.base);
        g.vline(13, 18, 13, h.l1);
        g.vline(34, 18, 13, h.l1);
      }
    }
  ];

  // 12. FRONT HAIR (Forehead y=11..19, top of head y=9..14)
  Traits.frontHair = [
    {
      id: 'bald',
      name: 'Kel',
      draw(g, ctx) {
        // Subtle head shine
        g.hline(20, 13, 4, ctx.skin.l2);
      }
    },
    {
      id: 'short_neat',
      name: 'Kısa Düz',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(16, 10, 16, 5, h.base);
        g.rect(15, 12, 18, 4, h.base);
        g.rect(15, 15, 2, 7, h.d1);
        g.rect(31, 15, 2, 7, h.d1);
        // Bangs & shine
        g.hline(17, 15, 14, h.d1);
        g.hline(18, 11, 11, h.l1);
        g.hline(20, 11, 6, h.l2);
      }
    },
    {
      id: 'messy',
      name: 'Dağınık',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(15, 10, 18, 6, h.base);
        g.rect(14, 12, 20, 4, h.base);
        g.rect(15, 15, 2, 7, h.d1);
        g.rect(31, 15, 2, 7, h.d1);
        // Messy strands over forehead
        g.vline(17, 15, 3, h.base);
        g.vline(20, 15, 4, h.base);
        g.vline(24, 15, 3, h.d1);
        g.vline(28, 15, 4, h.base);
        g.px(19, 9, h.l1);
        g.px(25, 9, h.l1);
        g.hline(18, 11, 10, h.l1);
        g.hline(20, 11, 5, h.l2);
      }
    },
    {
      id: 'side_part',
      name: 'Yana Ayrık',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(15, 10, 18, 5, h.base);
        g.rect(15, 14, 10, 3, h.base);
        g.rect(16, 16, 5, 2, h.d1);
        g.rect(27, 14, 6, 3, h.base);
        g.rect(15, 15, 2, 7, h.d1);
        g.rect(31, 15, 2, 7, h.d1);
        // Part line & shine
        g.px(26, 12, h.d0);
        g.hline(17, 11, 8, h.l1);
        g.hline(19, 11, 4, h.l2);
      }
    },
    {
      id: 'bangs',
      name: 'Kahkül',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(15, 10, 18, 8, h.base);
        g.rect(14, 13, 20, 5, h.base);
        g.rect(14, 17, 3, 6, h.d1);
        g.rect(31, 17, 3, 6, h.d1);
        // Straight fringe with tiny gaps
        g.hline(17, 18, 14, h.d1);
        g.px(21, 18, null);
        g.px(26, 18, null);
        g.hline(18, 12, 12, h.l1);
        g.hline(20, 12, 6, h.l2);
      }
    },
    {
      id: 'spiky',
      name: 'Dik / Spiky',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(16, 11, 16, 5, h.base);
        g.rect(15, 14, 2, 7, h.d1);
        g.rect(31, 14, 2, 7, h.d1);
        // Spikes
        g.rect(16, 8, 3, 4, h.base);
        g.rect(21, 7, 3, 5, h.base);
        g.rect(26, 8, 3, 4, h.base);
        g.rect(30, 10, 3, 4, h.d1);
        g.px(17, 8, h.l2);
        g.px(22, 7, h.l2);
        g.px(27, 8, h.l2);
        g.hline(17, 15, 14, h.d1);
      }
    },
    {
      id: 'curly',
      name: 'Kıvırcık',
      draw(g, ctx) {
        const h = ctx.hair;
        g.ellipse(17, 12, 3, 3, h.base);
        g.ellipse(22, 11, 4, 3, h.base);
        g.ellipse(27, 11, 4, 3, h.base);
        g.ellipse(31, 12, 3, 3, h.base);
        g.rect(14, 14, 3, 7, h.d1);
        g.rect(31, 14, 3, 7, h.d1);
        g.px(16, 11, h.l1);
        g.px(21, 10, h.l2);
        g.px(26, 10, h.l2);
        g.px(30, 11, h.l1);
      }
    },
    {
      id: 'curtain',
      name: 'Orta Ayrık',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(15, 10, 18, 5, h.base);
        // Left & right curtain sweeps
        g.rect(14, 13, 9, 5, h.base);
        g.rect(14, 17, 4, 5, h.d1);
        g.rect(25, 13, 9, 5, h.base);
        g.rect(30, 17, 4, 5, h.d1);
        // Center part gap
        g.px(23, 14, h.d0);
        g.px(24, 14, h.d0);
        g.hline(17, 11, 5, h.l1);
        g.hline(26, 11, 5, h.l1);
      }
    },
    {
      id: 'mohawk',
      name: 'Mohawk',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(21, 6, 6, 10, h.base);
        g.rect(22, 5, 4, 2, h.l1);
        g.vline(23, 6, 8, h.l2);
        g.vline(21, 7, 8, h.d1);
        g.vline(26, 7, 8, h.d1);
      }
    },
    {
      id: 'bob_front',
      name: 'Küt Bob',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(14, 10, 20, 7, h.base);
        g.rect(13, 14, 3, 15, h.base);
        g.rect(32, 14, 3, 15, h.base);
        g.hline(17, 17, 14, h.d1);
        g.hline(18, 12, 12, h.l1);
        g.hline(20, 12, 6, h.l2);
      }
    }
  ];

  // 13. GLASSES (Anchor: bridge x=23..24 y=23, lenses x=16..22 & 25..31, y=21..26)
  Traits.glasses = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'round',
      name: 'Yuvarlak Gözlük',
      draw(g, ctx) {
        const gl = ctx.glasses;
        const map = { '0': gl.d0, '2': gl.base, '3': gl.l1 };
        const lens = [
          '.2222.',
          '2....2',
          '2....2',
          '2....2',
          '.2222.'
        ];
        g.stamp(16, 21, lens, map);
        g.stamp(26, 21, lens, map);
        g.hline(22, 23, 4, gl.base);
        g.px(18, 22, '#ffffff');
        g.px(28, 22, '#ffffff');
      }
    },
    {
      id: 'square',
      name: 'Kare Kemik',
      draw(g, ctx) {
        const gl = ctx.glasses;
        const map = { '0': gl.d0, '2': gl.base };
        const lens = [
          '222222',
          '2....2',
          '2....2',
          '2....2',
          '222222'
        ];
        g.stamp(16, 21, lens, map);
        g.stamp(26, 21, lens, map);
        g.hline(22, 22, 4, gl.base);
        g.px(15, 22, gl.d0);
        g.px(32, 22, gl.d0);
      }
    },
    {
      id: 'sunglasses',
      name: 'Güneş Gözlüğü',
      draw(g, ctx) {
        const gl = ctx.glasses;
        g.rect(16, 21, 7, 5, gl.d0);
        g.rect(25, 21, 7, 5, gl.d0);
        g.hline(23, 22, 2, gl.d0);
        g.rect(17, 22, 5, 3, gl.d1);
        g.rect(26, 22, 5, 3, gl.d1);
        // Specular reflection
        g.px(18, 22, gl.l2);
        g.px(17, 23, gl.l1);
        g.px(27, 22, gl.l2);
        g.px(26, 23, gl.l1);
      }
    },
    {
      id: 'pixel_cool',
      name: 'Piksel Cool',
      draw(g) {
        g.rect(15, 22, 8, 3, '#11111a');
        g.rect(25, 22, 8, 3, '#11111a');
        g.hline(23, 22, 2, '#11111a');
        g.rect(16, 25, 6, 1, '#11111a');
        g.rect(26, 25, 6, 1, '#11111a');
        // White glint bars
        g.px(17, 22, '#ffffff'); g.px(18, 23, '#ffffff'); g.px(19, 24, '#ffffff');
        g.px(27, 22, '#ffffff'); g.px(28, 23, '#ffffff'); g.px(29, 24, '#ffffff');
      }
    },
    {
      id: 'monocle',
      name: 'Monokl',
      draw(g, ctx) {
        const gl = ctx.glasses;
        const map = { '2': gl.base, '3': gl.l1 };
        const lens = [
          '.2222.',
          '2....2',
          '2....2',
          '2....2',
          '.2222.'
        ];
        g.stamp(26, 21, lens, map);
        g.px(28, 22, '#ffffff');
        // Gold chain
        g.vline(32, 24, 6, gl.l1);
      }
    },
    {
      id: 'cat_eye',
      name: 'Kedi Gözü',
      draw(g, ctx) {
        const gl = ctx.glasses;
        const map = { '2': gl.base, '3': gl.l1 };
        const left = [
          '32222.',
          '2....2',
          '2....2',
          '.2222.'
        ];
        g.stamp(16, 21, left, map, false);
        g.stamp(26, 21, left, map, true);
        g.hline(22, 22, 4, gl.base);
      }
    }
  ];

  // 14. HAIR ACCESSORIES / TOKA (Anchor: left side x=14..19, y=13..18 or headband y=11..15)
  Traits.hairAccessories = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'bobby_pins',
      name: 'İkili Tel Toka',
      draw(g, ctx) {
        const a = ctx.accent;
        g.hline(15, 15, 4, a.base);
        g.px(15, 15, a.l2);
        g.hline(16, 17, 4, a.l1);
        g.px(16, 17, a.l2);
      }
    },
    {
      id: 'bow',
      name: 'Fiyonk Toka',
      draw(g, ctx) {
        const a = ctx.accent;
        const map = { '0': a.d0, '1': a.d1, '2': a.base, '3': a.l1 };
        const rows = [
          '22.22',
          '23032',
          '22.22'
        ];
        g.stamp(14, 13, rows, map);
      }
    },
    {
      id: 'star_clip',
      name: 'Yıldız Toka',
      draw(g, ctx) {
        const a = ctx.accent;
        const map = { '2': a.base, '3': a.l1, '4': a.l2 };
        const rows = [
          '..4..',
          '34443',
          '.232.',
          '2...2'
        ];
        g.stamp(29, 13, rows, map);
      }
    },
    {
      id: 'heart_clip',
      name: 'Kalp Toka',
      draw(g, ctx) {
        const a = ctx.accent;
        const map = { '2': a.base, '3': a.l1, '4': a.l2 };
        const rows = [
          '32.23',
          '43232',
          '.222.',
          '..2..'
        ];
        g.stamp(14, 13, rows, map);
      }
    },
    {
      id: 'flower',
      name: 'Çiçek Toka',
      draw(g, ctx) {
        const a = ctx.accent;
        g.px(31, 13, a.l1);
        g.px(30, 14, a.base);
        g.px(32, 14, a.base);
        g.px(31, 15, a.base);
        g.px(31, 14, '#fae089');
      }
    },
    {
      id: 'headband',
      name: 'Saç Bandı',
      draw(g, ctx) {
        const a = ctx.accent;
        g.hline(17, 12, 14, a.base);
        g.hline(19, 12, 10, a.l1);
        g.px(16, 13, a.d1);
        g.px(31, 13, a.d1);
      }
    },
    {
      id: 'bandana',
      name: 'Bandana',
      draw(g, ctx) {
        const a = ctx.accent;
        g.rect(15, 13, 18, 3, a.base);
        g.hline(16, 13, 16, a.l1);
        g.hline(15, 15, 18, a.d1);
        g.px(18, 14, a.l2);
        g.px(24, 14, a.l2);
        g.px(30, 14, a.l2);
      }
    },
    {
      id: 'ribbon',
      name: 'Yan Kurdele',
      draw(g, ctx) {
        const a = ctx.accent;
        g.rect(14, 14, 3, 2, a.base);
        g.px(15, 14, a.l2);
        g.vline(14, 16, 4, a.d1);
        g.vline(16, 16, 3, a.base);
      }
    }
  ];

  // 15. EAR ACCESSORIES (Anchor: left x=13..15 y=26..28, right x=32..34 y=26..28)
  Traits.earAccessories = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'stud',
      name: 'Küçük Küpe',
      draw(g, ctx) {
        const a = ctx.accent;
        g.px(14, 27, a.l2);
        g.px(33, 27, a.l2);
      }
    },
    {
      id: 'hoop',
      name: 'Halka Küpe',
      draw(g, ctx) {
        const a = ctx.accent;
        g.px(13, 27, a.base); g.px(13, 28, a.l1); g.px(14, 29, a.base);
        g.px(34, 27, a.base); g.px(34, 28, a.l1); g.px(33, 29, a.base);
      }
    },
    {
      id: 'star_ear',
      name: 'Yıldız Küpe',
      draw(g, ctx) {
        const a = ctx.accent;
        g.px(14, 27, a.l1); g.px(14, 28, a.l2); g.px(13, 28, a.base);
        g.px(33, 27, a.l1); g.px(33, 28, a.l2); g.px(34, 28, a.base);
      }
    },
    {
      id: 'headphones',
      name: 'Kulaklık',
      draw(g, ctx) {
        const a = ctx.accent;
        // Headband over top
        g.hline(16, 10, 16, '#252938');
        g.hline(18, 9, 12, '#3a4054');
        // Ear cups
        g.rect(12, 20, 4, 8, '#252938');
        g.rect(13, 21, 2, 6, a.base);
        g.px(13, 22, a.l2);
        g.rect(32, 20, 4, 8, '#252938');
        g.rect(33, 21, 2, 6, a.base);
        g.px(34, 22, a.l2);
      }
    }
  ];

  // 16. HEADWEAR (Anchor: top of head y=5..15)
  Traits.headwear = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'beanie',
      name: 'Bere',
      draw(g, ctx) {
        const c = ctx.clothes;
        g.rect(15, 8, 18, 6, c.base);
        g.rect(17, 6, 14, 3, c.base);
        g.rect(22, 4, 4, 2, c.l1);
        g.rect(14, 13, 20, 3, c.d1);
        g.hline(15, 13, 18, c.l1);
      }
    },
    {
      id: 'cap',
      name: 'Şapka (Cap)',
      draw(g, ctx) {
        const c = ctx.clothes;
        const a = ctx.accent;
        g.rect(15, 8, 18, 6, c.base);
        g.rect(17, 7, 14, 2, c.l1);
        g.rect(21, 10, 6, 2, a.base);
        // Visor
        g.rect(14, 13, 22, 2, c.d0);
        g.hline(15, 13, 20, c.d1);
      }
    },
    {
      id: 'fedora',
      name: 'Fötr Şapka',
      draw(g, ctx) {
        const c = ctx.clothes;
        const a = ctx.accent;
        g.rect(17, 7, 14, 6, c.base);
        g.hline(18, 7, 12, c.d1);
        g.hline(17, 12, 14, a.base);
        // Wide brim
        g.hline(11, 13, 26, c.d0);
        g.hline(12, 14, 24, c.d1);
      }
    },
    {
      id: 'wizard',
      name: 'Büyücü Şapkası',
      draw(g, ctx) {
        const c = ctx.clothes;
        const a = ctx.accent;
        g.rect(21, 3, 6, 4, c.base);
        g.px(24, 2, c.l1);
        g.rect(18, 7, 12, 5, c.base);
        g.hline(17, 11, 14, a.base);
        g.px(23, 11, a.l2);
        g.hline(11, 12, 26, c.d0);
        g.hline(12, 13, 24, c.d1);
      }
    },
    {
      id: 'crown',
      name: 'Altın Taç',
      draw(g) {
        g.rect(17, 9, 14, 4, '#cf9023');
        g.rect(17, 6, 2, 3, '#f0ba46');
        g.rect(23, 5, 2, 4, '#fae089');
        g.rect(29, 6, 2, 3, '#f0ba46');
        g.px(23, 10, '#e64c64');
        g.px(19, 11, '#61b2f2');
        g.px(28, 11, '#61b2f2');
      }
    },
    {
      id: 'cat_ears',
      name: 'Kedi Kulakları',
      draw(g, ctx) {
        const a = ctx.accent;
        // Left ear
        g.rect(15, 7, 4, 5, a.d0);
        g.rect(16, 8, 2, 3, '#f28bb5');
        g.px(16, 6, a.d0);
        // Right ear
        g.rect(29, 7, 4, 5, a.d0);
        g.rect(30, 8, 2, 3, '#f28bb5');
        g.px(31, 6, a.d0);
      }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
