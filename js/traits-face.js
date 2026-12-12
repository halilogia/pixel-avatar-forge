(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});
  const Traits = (PixelForge.Traits = PixelForge.Traits || {});

  // 5. EYES (Anchor: EYE_Y = 22..25, Left x=18..21, Right x=26..29)
  Traits.eyes = [
    {
      id: 'classic',
      name: 'Klasik',
      draw(g, ctx) {
        const e = ctx.eyes;
        const map = { '0': e.d0, '1': e.d1, '2': e.base, '3': e.l1, 'W': '#ffffff' };
        const row = [
          '.000.',
          'W20W.',
          'W221.',
          '.12..'
        ];
        g.stamp(17, 22, row, map, false);
        g.stamp(26, 22, row, map, true);
      }
    },
    {
      id: 'bright',
      name: 'Büyük Parlak',
      draw(g, ctx) {
        const e = ctx.eyes;
        const map = { '0': e.d0, '1': e.d1, '2': e.base, '3': e.l1, 'W': '#ffffff' };
        const row = [
          '.000.',
          'W20W.',
          'W222.',
          'W331.'
        ];
        g.stamp(17, 22, row, map, false);
        g.stamp(26, 22, row, map, true);
      }
    },
    {
      id: 'cool',
      name: 'Kısık / Cool',
      draw(g, ctx) {
        const e = ctx.eyes;
        const s = ctx.skin;
        const map = { '0': e.d0, '2': e.base, 'W': '#ffffff', 'S': s.d1 };
        const row = [
          'SSSS.',
          '0000.',
          'W20W.',
          '.12..'
        ];
        map['1'] = e.d1;
        g.stamp(17, 22, row, map, false);
        g.stamp(26, 22, row, map, true);
      }
    },
    {
      id: 'happy',
      name: 'Mutlu ^ ^',
      draw(g, ctx) {
        const c = ctx.eyes.d0;
        // Left ^
        g.px(18, 24, c); g.px(19, 23, c); g.px(20, 23, c); g.px(21, 24, c);
        // Right ^
        g.px(26, 24, c); g.px(27, 23, c); g.px(28, 23, c); g.px(29, 24, c);
      }
    },
    {
      id: 'wink',
      name: 'Göz Kırpan',
      draw(g, ctx) {
        const e = ctx.eyes;
        const map = { '0': e.d0, '1': e.d1, '2': e.base, 'W': '#ffffff' };
        const row = [
          '.000.',
          'W20W.',
          'W221.',
          '.12..'
        ];
        g.stamp(17, 22, row, map, false);
        // Right eye winking
        g.px(26, 24, e.d0);
        g.px(27, 23, e.d0);
        g.px(28, 23, e.d0);
        g.px(29, 24, e.d0);
      }
    },
    {
      id: 'serious',
      name: 'Ciddi',
      draw(g, ctx) {
        const e = ctx.eyes;
        const map = { '0': e.d0, '1': e.d1, '2': e.base, 'W': '#ffffff' };
        const row = [
          '0000.',
          'W201.',
          'W221.'
        ];
        g.stamp(17, 23, row, map, false);
        g.stamp(26, 23, row, map, true);
      }
    },
    {
      id: 'cyber',
      name: 'Siber Vizör',
      draw(g, ctx) {
        const a = ctx.accent;
        g.rect(16, 22, 16, 4, a.d0);
        g.rect(17, 23, 14, 2, a.base);
        g.hline(18, 23, 4, a.l2);
        g.hline(26, 23, 4, a.l2);
        g.px(23, 23, a.l1);
      }
    }
  ];

  // 6. EYEBROWS (Anchor: BROW_Y = 19..20)
  Traits.eyebrows = [
    {
      id: 'natural',
      name: 'Doğal',
      draw(g, ctx) {
        const h = ctx.hair.d0;
        g.hline(17, 20, 4, h);
        g.hline(27, 20, 4, h);
      }
    },
    {
      id: 'thick',
      name: 'Kalın',
      draw(g, ctx) {
        const h = ctx.hair;
        g.rect(17, 19, 4, 2, h.d0);
        g.hline(18, 19, 3, h.d1);
        g.rect(27, 19, 4, 2, h.d0);
        g.hline(27, 19, 3, h.d1);
      }
    },
    {
      id: 'angry',
      name: 'Çatık',
      draw(g, ctx) {
        const h = ctx.hair.d0;
        g.px(17, 19, h); g.px(18, 19, h); g.px(19, 20, h); g.px(20, 20, h);
        g.px(27, 20, h); g.px(28, 20, h); g.px(29, 19, h); g.px(30, 19, h);
      }
    },
    {
      id: 'arched',
      name: 'Kavisli',
      draw(g, ctx) {
        const h = ctx.hair.d0;
        g.px(17, 20, h); g.px(18, 19, h); g.px(19, 19, h); g.px(20, 20, h);
        g.px(27, 20, h); g.px(28, 19, h); g.px(29, 19, h); g.px(30, 20, h);
      }
    },
    {
      id: 'surprised',
      name: 'Şaşkın',
      draw(g, ctx) {
        const h = ctx.hair.d0;
        g.hline(17, 18, 4, h);
        g.hline(27, 18, 4, h);
      }
    },
    {
      id: 'thin',
      name: 'İnce',
      draw(g, ctx) {
        const h = ctx.hair.d1;
        g.hline(18, 20, 3, h);
        g.hline(27, 20, 3, h);
      }
    }
  ];

  // 7. NOSES (Anchor: x=23..24, y=25..27)
  Traits.noses = [
    {
      id: 'dot',
      name: 'Nokta',
      draw(g, ctx) {
        g.px(23, 27, ctx.skin.d1);
        g.px(24, 27, ctx.skin.d0);
      }
    },
    {
      id: 'button',
      name: 'Düğme',
      draw(g, ctx) {
        const s = ctx.skin;
        g.px(23, 26, s.l1);
        g.px(23, 27, s.d1);
        g.px(24, 27, s.d1);
        g.px(24, 26, s.d0);
      }
    },
    {
      id: 'long',
      name: 'Uzun',
      draw(g, ctx) {
        const s = ctx.skin;
        g.vline(23, 24, 3, s.l1);
        g.vline(24, 24, 3, s.d1);
        g.px(23, 27, s.d1);
        g.px(24, 27, s.d0);
      }
    },
    {
      id: 'wide',
      name: 'Geniş',
      draw(g, ctx) {
        const s = ctx.skin;
        g.px(22, 27, s.d0);
        g.px(23, 27, s.d1);
        g.px(24, 27, s.d1);
        g.px(25, 27, s.d0);
        g.hline(23, 26, 2, s.l1);
      }
    },
    {
      id: 'shaded',
      name: 'Gölgeli',
      draw(g, ctx) {
        const s = ctx.skin;
        g.px(24, 25, s.d1);
        g.px(24, 26, s.d1);
        g.px(23, 27, s.d0);
        g.px(24, 27, s.d0);
      }
    }
  ];

  // 8. MOUTHS (Anchor: y=30..32, centered x=23..24)
  Traits.mouths = [
    {
      id: 'smile',
      name: 'Gülümseme',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.px(21, 30, c);
        g.hline(22, 31, 4, c);
        g.px(26, 30, c);
      }
    },
    {
      id: 'big_smile',
      name: 'Geniş Gülüş',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.hline(21, 30, 6, c);
        g.hline(22, 31, 4, '#ffffff');
        g.hline(22, 32, 4, c);
        g.px(21, 31, c);
        g.px(26, 31, c);
      }
    },
    {
      id: 'neutral',
      name: 'Nötr',
      draw(g, ctx) {
        g.hline(22, 30, 4, ctx.skin.d0);
      }
    },
    {
      id: 'smirk',
      name: 'Sırıtma',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.hline(22, 30, 3, c);
        g.px(25, 29, c);
      }
    },
    {
      id: 'surprised',
      name: 'Şaşkın',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.rect(23, 30, 2, 2, c);
      }
    },
    {
      id: 'frown',
      name: 'Somurtma',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.px(21, 31, c);
        g.hline(22, 30, 4, c);
        g.px(26, 31, c);
      }
    },
    {
      id: 'tongue',
      name: 'Dil Çıkarma',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.hline(21, 30, 6, c);
        g.rect(23, 31, 2, 2, '#eb5b78');
        g.px(23, 31, '#ff8ca3');
      }
    },
    {
      id: 'cat',
      name: 'Kedi :3',
      draw(g, ctx) {
        const c = ctx.skin.d0;
        g.px(21, 30, c);
        g.px(22, 31, c);
        g.px(23, 30, c);
        g.px(24, 30, c);
        g.px(25, 31, c);
        g.px(26, 30, c);
      }
    }
  ];

  // 9. BEARDS (Anchor: jaw/chin x=15..32, y=27..38)
  Traits.beards = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'stubble',
      name: 'Kirli Sakal',
      draw(g, ctx) {
        const b = ctx.beard;
        const mask = [
          '1...............1',
          '11.............11',
          '111...........111',
          '11111111111111111',
          '.111111111111111.',
          '..1111111111111..',
          '....111111111....'
        ];
        g.ditherMask(15, 28, mask, b.d1, null, 0.45);
      }
    },
    {
      id: 'goatee',
      name: 'Keçi Sakalı',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '.12221.',
          '0232320',
          '.02220.',
          '..010..'
        ];
        g.stamp(20, 32, rows, map);
      }
    },
    {
      id: 'circle',
      name: 'Top Sakal',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '..1222221..',
          '.12.....21.',
          '.12.....21.',
          '.023222320.',
          '..0222220..',
          '...01110...'
        ];
        g.stamp(18, 29, rows, map);
      }
    },
    {
      id: 'short_full',
      name: 'Kısa Tam Sakal',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '1...............1',
          '21.............12',
          '221...........122',
          '12221.......12221',
          '02322222222223220',
          '.022322222223220.',
          '..0122222222210..',
          '....001111100....'
        ];
        g.stamp(15, 27, rows, map);
      }
    },
    {
      id: 'long_beard',
      name: 'Uzun Sakal',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '1...............1',
          '21.............12',
          '221...........122',
          '12221.......12221',
          '02322222222223220',
          '.022322222223220.',
          '.022232222232220.',
          '..0222222222220..',
          '...02222222220...',
          '....012222210....',
          '.....0011100.....'
        ];
        g.stamp(15, 27, rows, map);
      }
    },
    {
      id: 'sideburns',
      name: 'Favoriler',
      draw(g, ctx) {
        const b = ctx.beard;
        g.rect(15, 25, 2, 5, b.base);
        g.vline(15, 25, 5, b.d0);
        g.px(16, 29, b.d1);
        g.rect(31, 25, 2, 5, b.base);
        g.vline(32, 25, 5, b.d0);
        g.px(31, 29, b.d1);
      }
    }
  ];

  // 10. MUSTACHES (Anchor: y=28..31, centered x=23..24)
  Traits.mustaches = [
    {
      id: 'none',
      name: 'Yok',
      draw() {}
    },
    {
      id: 'classic',
      name: 'Klasik Bıyık',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '2': b.base, '3': b.l1 };
        const rows = [
          '.233332.',
          '02222220'
        ];
        g.stamp(20, 28, rows, map);
      }
    },
    {
      id: 'pala',
      name: 'Pala Bıyık',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '..233332..',
          '.22222222.',
          '021....120',
          '00......00'
        ];
        g.stamp(19, 28, rows, map);
      }
    },
    {
      id: 'handlebar',
      name: 'Kaytan Kıvrık',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '2': b.base, '3': b.l1 };
        const rows = [
          '0........0',
          '20.2332.02',
          '.22222222.'
        ];
        g.stamp(19, 27, rows, map);
      }
    },
    {
      id: 'pencil',
      name: 'Kalem Bıyık',
      draw(g, ctx) {
        const b = ctx.beard;
        g.hline(20, 29, 3, b.d0);
        g.hline(25, 29, 3, b.d0);
      }
    },
    {
      id: 'walrus',
      name: 'Gür Bıyık',
      draw(g, ctx) {
        const b = ctx.beard;
        const map = { '0': b.d0, '1': b.d1, '2': b.base, '3': b.l1 };
        const rows = [
          '.23333332.',
          '0223223220',
          '0122222210',
          '.00111100.'
        ];
        g.stamp(19, 28, rows, map);
      }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
