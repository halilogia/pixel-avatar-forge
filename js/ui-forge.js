(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  const INK = '#120a07';
  const ESPRESSO_DARK = '#1b100b';
  const ESPRESSO_MID = '#291811';
  const ESPRESSO_LIGHT = '#3a2318';
  const BRASS_DARK = '#6e4d1c';
  const BRASS_MID = '#b8862e';
  const BRASS_BRIGHT = '#f2c96b';
  const BRASS_SPEC = '#fff0b3';

  function drawBevelPanel(g, w, h, opts) {
    const bg = opts.bg || ESPRESSO_MID;
    const bgTop = opts.bgTop || ESPRESSO_LIGHT;
    const bgBot = opts.bgBot || ESPRESSO_DARK;
    const rim = opts.rim || BRASS_MID;
    const rimHi = opts.rimHi || BRASS_BRIGHT;
    const rimLo = opts.rimLo || BRASS_DARK;

    g.markForeground = true;
    // Chamfered body (1px corners cut)
    g.rect(1, 0, w - 2, h, bg);
    g.rect(0, 1, w, h - 2, bg);

    // Outer dark ink frame
    g.hline(2, 0, w - 4, INK);
    g.hline(2, h - 1, w - 4, INK);
    g.vline(0, 2, h - 4, INK);
    g.vline(w - 1, 2, h - 4, INK);
    g.px(1, 1, INK);
    g.px(w - 2, 1, INK);
    g.px(1, h - 2, INK);
    g.px(w - 2, h - 2, INK);

    // Brass inner bezel
    g.hline(2, 1, w - 4, rimHi);
    g.hline(2, 2, w - 4, rim);
    g.hline(2, h - 2, w - 4, rimLo);
    g.vline(1, 2, h - 4, rim);
    g.vline(w - 2, 2, h - 4, rimLo);

    // Inner recessed bevel & top/bottom shading
    g.rect(3, 3, w - 6, h - 6, bg);
    g.hline(3, 3, w - 6, bgTop);
    g.hline(3, h - 4, w - 6, bgBot);
    g.vline(3, 4, h - 8, bgBot);
  }

  function drawRivets(g, w, h, colHi, colLo) {
    const pts = [
      [3, 3],
      [w - 4, 3],
      [3, h - 4],
      [w - 4, h - 4]
    ];
    for (const [x, y] of pts) {
      g.px(x, y, colHi || BRASS_SPEC);
      g.px(x, y + 1, colLo || BRASS_DARK);
    }
  }

  const UI_FRAMES = {
    hud_medallion: {
      width: 48,
      height: 24,
      margin: { left: 6, top: 6, right: 6, bottom: 6 },
      draw(g) {
        drawBevelPanel(g, 48, 24, {
          bg: '#21130d',
          bgTop: '#2e1b12',
          bgBot: '#150c08',
          rim: BRASS_MID,
          rimHi: BRASS_BRIGHT,
          rimLo: BRASS_DARK
        });
        // Subtle wood grain lines inside
        g.hline(6, 7, 36, '#281710');
        g.hline(8, 15, 32, '#1b0f0a');
        // Corner brass rivets
        drawRivets(g, 48, 24, BRASS_SPEC, BRASS_DARK);
        // Top center brass crest dot
        g.hline(22, 1, 4, BRASS_SPEC);
      }
    },

    icon_btn_normal: {
      width: 24,
      height: 24,
      margin: { left: 5, top: 5, right: 5, bottom: 5 },
      draw(g) {
        drawBevelPanel(g, 24, 24, {
          bg: '#2a1811',
          bgTop: '#3c2419',
          bgBot: '#180e0a',
          rim: BRASS_MID,
          rimHi: BRASS_BRIGHT,
          rimLo: BRASS_DARK
        });
        drawRivets(g, 24, 24, BRASS_SPEC, BRASS_DARK);
      }
    },

    icon_btn_hover: {
      width: 24,
      height: 24,
      margin: { left: 5, top: 5, right: 5, bottom: 5 },
      draw(g) {
        drawBevelPanel(g, 24, 24, {
          bg: '#3a2217',
          bgTop: '#4e2f20',
          bgBot: '#21130d',
          rim: BRASS_BRIGHT,
          rimHi: BRASS_SPEC,
          rimLo: BRASS_MID
        });
        drawRivets(g, 24, 24, '#ffffff', BRASS_MID);
      }
    },

    icon_btn_pressed: {
      width: 24,
      height: 24,
      margin: { left: 5, top: 5, right: 5, bottom: 5 },
      draw(g) {
        drawBevelPanel(g, 24, 24, {
          bg: '#160d09',
          bgTop: '#100906',
          bgBot: '#24150e',
          rim: BRASS_DARK,
          rimHi: BRASS_MID,
          rimLo: '#3d2910'
        });
        drawRivets(g, 24, 24, BRASS_MID, INK);
      }
    },

    museum_plaque: {
      width: 64,
      height: 28,
      margin: { left: 8, top: 7, right: 8, bottom: 7 },
      draw(g) {
        drawBevelPanel(g, 64, 28, {
          bg: '#1c110c',
          bgTop: '#281811',
          bgBot: '#120a07',
          rim: BRASS_MID,
          rimHi: BRASS_BRIGHT,
          rimLo: BRASS_DARK
        });
        // Inner hairline gold frame
        g.strokeRect(4, 4, 56, 20, '#5c3f18');
        // Ornate L-shaped brass scrollwork corners (mirrored)
        g.withMirrorX(() => {
          // Top-left corner bracket
          g.hline(2, 2, 6, BRASS_SPEC);
          g.vline(2, 2, 6, BRASS_SPEC);
          g.px(4, 4, BRASS_BRIGHT);
          // Bottom-left corner bracket
          g.hline(2, 25, 6, BRASS_BRIGHT);
          g.vline(2, 20, 6, BRASS_BRIGHT);
          g.px(4, 23, BRASS_MID);
        });
        // Center top & bottom diamond studs
        g.diamond(31, 1, 1, BRASS_SPEC);
        g.diamond(31, 26, 1, BRASS_MID);
      }
    },

    badge_gold: {
      width: 32,
      height: 14,
      margin: { left: 5, top: 4, right: 5, bottom: 4 },
      draw(g) {
        drawBevelPanel(g, 32, 14, {
          bg: '#422c10',
          bgTop: '#5e4018',
          bgBot: '#291a08',
          rim: BRASS_BRIGHT,
          rimHi: BRASS_SPEC,
          rimLo: BRASS_DARK
        });
      }
    },

    badge_green: {
      width: 32,
      height: 14,
      margin: { left: 5, top: 4, right: 5, bottom: 4 },
      draw(g) {
        drawBevelPanel(g, 32, 14, {
          bg: '#1a4a2a',
          bgTop: '#26693c',
          bgBot: '#102e1a',
          rim: '#46b86b',
          rimHi: '#8cf0aa',
          rimLo: '#153b22'
        });
      }
    },

    badge_red: {
      width: 32,
      height: 14,
      margin: { left: 5, top: 4, right: 5, bottom: 4 },
      draw(g) {
        drawBevelPanel(g, 32, 14, {
          bg: '#591a1a',
          bgTop: '#7a2525',
          bgBot: '#381010',
          rim: '#d94c4c',
          rimHi: '#ff9696',
          rimLo: '#451414'
        });
      }
    },

    bar_track: {
      width: 24,
      height: 8,
      margin: { left: 3, top: 3, right: 3, bottom: 3 },
      draw(g) {
        g.markForeground = true;
        g.rect(0, 0, 24, 8, INK);
        g.strokeRect(1, 1, 22, 6, BRASS_DARK);
        g.rect(2, 2, 20, 4, '#120b08');
        g.hline(2, 2, 20, '#0a0604');
      }
    },

    bar_fill_green: {
      width: 24,
      height: 8,
      margin: { left: 3, top: 3, right: 3, bottom: 3 },
      draw(g) {
        g.markForeground = true;
        g.rect(1, 2, 22, 4, '#3ab05e');
        g.hline(1, 2, 22, '#7ef09e');
        g.hline(1, 5, 22, '#1f6e37');
      }
    },

    bar_fill_gold: {
      width: 24,
      height: 8,
      margin: { left: 3, top: 3, right: 3, bottom: 3 },
      draw(g) {
        g.markForeground = true;
        g.rect(1, 2, 22, 4, '#d9a441');
        g.hline(1, 2, 22, '#fff0b3');
        g.hline(1, 5, 22, '#8c6018');
      }
    },

    pip_lit: {
      width: 10,
      height: 14,
      margin: { left: 2, top: 2, right: 2, bottom: 2 },
      draw(g) {
        g.markForeground = true;
        g.rect(2, 1, 6, 12, BRASS_DARK);
        g.rect(3, 2, 4, 10, '#f2c96b');
        g.rect(4, 3, 2, 8, '#fff6cc');
        g.hline(2, 1, 6, BRASS_BRIGHT);
        g.hline(2, 12, 6, BRASS_MID);
        g.applyOutline(INK);
      }
    },

    pip_dim: {
      width: 10,
      height: 14,
      margin: { left: 2, top: 2, right: 2, bottom: 2 },
      draw(g) {
        g.markForeground = true;
        g.rect(2, 1, 6, 12, '#2a1a12');
        g.rect(3, 2, 4, 10, '#170e0a');
        g.hline(2, 1, 6, BRASS_DARK);
        g.hline(2, 12, 6, '#3b2618');
        g.applyOutline(INK);
      }
    }
  };

  const UI_ICONS = {
    coin(g) {
      g.circle(7.5, 7.5, 5.5, '#d99b26');
      g.circle(7.5, 7.5, 4.0, '#f7d55c');
      g.hline(6, 4, 4, '#fff4b8');
      g.vline(7, 5, 6, '#b57614');
      g.vline(8, 5, 6, '#fff0a6');
    },
    calendar(g) {
      g.rect(2, 3, 12, 11, '#f3e5c8');
      g.rect(2, 3, 12, 4, '#b8352e');
      g.hline(2, 3, 12, '#e0564d');
      g.rect(4, 1, 2, 3, '#d4a44d');
      g.rect(10, 1, 2, 3, '#d4a44d');
      g.rect(5, 9, 2, 2, '#5c3c28');
      g.rect(9, 9, 2, 2, '#5c3c28');
    },
    star(g) {
      g.diamond(7.5, 7.5, 5, '#f2c238');
      g.rect(3, 6, 10, 3, '#f2c238');
      g.rect(5, 4, 6, 7, '#f7d969');
      g.px(7, 5, '#fff7c2');
      g.px(8, 5, '#fff7c2');
      g.px(4, 12, '#d49a1e');
      g.px(11, 12, '#d49a1e');
    },
    bag(g) {
      g.rect(4, 5, 8, 9, '#8c532b');
      g.rect(3, 7, 10, 6, '#a66638');
      g.hline(5, 3, 6, '#6b3b1c');
      g.px(5, 4, '#6b3b1c');
      g.px(10, 4, '#6b3b1c');
      g.rect(5, 8, 6, 2, '#d4a44d');
      g.rect(7, 8, 2, 3, '#f7d55c');
    },
    moon(g) {
      g.circle(7.5, 7.5, 5.2, '#f5d25d');
      g.clearPx(9, 4);
      g.clearPx(10, 5);
      g.clearPx(10, 6);
      g.clearPx(10, 7);
      g.clearPx(10, 8);
      g.clearPx(9, 9);
      g.clearPx(11, 5);
      g.clearPx(11, 6);
      g.clearPx(11, 7);
      g.clearPx(11, 8);
      g.px(12, 3, '#fff3b8');
    },
    gear(g) {
      g.circle(7.5, 7.5, 4.5, '#a8b0bd');
      g.rect(6, 1, 4, 14, '#c7ced9');
      g.rect(1, 6, 14, 4, '#c7ced9');
      g.circle(7.5, 7.5, 4.0, '#b8c0cc');
      g.clearPx(7, 7);
      g.clearPx(8, 7);
      g.clearPx(7, 8);
      g.clearPx(8, 8);
      g.px(6, 6, '#eef2f7');
    },
    magnifier(g) {
      g.circle(6.5, 6.5, 4.5, '#d4a44d');
      g.circle(6.5, 6.5, 2.8, '#8ecae6');
      g.px(5, 5, '#e0f7ff');
      g.line(10, 10, 13, 13, '#8c532b');
      g.line(10, 11, 12, 13, '#6b3b1c');
    },
    heart(g) {
      g.withMirrorX(() => {
        g.rect(3, 4, 4, 4, '#d93838');
        g.hline(4, 3, 2, '#f26363');
        g.hline(4, 8, 4, '#b82525');
        g.hline(5, 9, 3, '#b82525');
        g.hline(6, 10, 2, '#941a1a');
        g.px(7, 11, '#941a1a');
      });
      g.px(4, 4, '#ffb3b3');
    },
    wrench(g) {
      g.line(4, 12, 11, 5, '#b8c2cf');
      g.line(3, 11, 10, 4, '#d8e0eb');
      g.circle(11.5, 4.5, 2.5, '#c5cfdc');
      g.clearPx(12, 3);
      g.clearPx(13, 4);
      g.px(3, 12, '#7d8794');
    },
    bell(g) {
      g.rect(5, 4, 6, 6, '#e0ae3a');
      g.rect(4, 7, 8, 3, '#f7d55c');
      g.hline(3, 10, 10, '#f2c238');
      g.hline(6, 3, 4, '#fff0a6');
      g.rect(7, 2, 2, 1, '#b57614');
      g.rect(7, 11, 2, 2, '#b57614');
      g.hline(3, 13, 10, '#6b421c');
    },
    stamp_ok(g) {
      g.circle(7.5, 7.5, 5.5, '#2d8a47');
      g.circle(7.5, 7.5, 4.3, '#46b86b');
      g.line(4, 8, 6, 10, '#ffffff');
      g.line(6, 10, 11, 5, '#ffffff');
    },
    stamp_warn(g) {
      g.circle(7.5, 7.5, 5.5, '#a82727');
      g.circle(7.5, 7.5, 4.3, '#d94545');
      g.vline(7, 4, 5, '#ffffff');
      g.vline(8, 4, 5, '#ffffff');
      g.rect(7, 10, 2, 2, '#ffffff');
    }
  };

  const UI_FRAME_IDS = Object.keys(UI_FRAMES);
  const UI_ICON_IDS = Object.keys(UI_ICONS);

  function renderUIFrame(id, options) {
    const def = UI_FRAMES[id];
    if (!def) {
      throw new Error(`Unknown UI frame ID: "${id}". Valid IDs: ${UI_FRAME_IDS.join(', ')}`);
    }
    const g = new PixelForge.PixelGrid(def.width, def.height);
    def.draw(g, options || {});
    return g;
  }

  function renderUIIcon(id, options) {
    const drawFn = UI_ICONS[id];
    if (!drawFn) {
      throw new Error(`Unknown UI icon ID: "${id}". Valid IDs: ${UI_ICON_IDS.join(', ')}`);
    }
    const opts = Object.assign({ outline: true, outlineHex: '#140d09' }, options);
    const g = new PixelForge.PixelGrid(16, 16);
    g.markForeground = true;
    drawFn(g, opts);
    if (opts.outline) {
      g.applyOutline(opts.outlineHex);
    }
    return g;
  }

  function getUIFrameMeta(id, scale = 2) {
    const def = UI_FRAMES[id];
    if (!def) return null;
    const s = Math.max(1, Number(scale) || 2);
    return {
      id,
      width: def.width * s,
      height: def.height * s,
      margin: {
        left: def.margin.left * s,
        top: def.margin.top * s,
        right: def.margin.right * s,
        bottom: def.margin.bottom * s
      }
    };
  }

  PixelForge.UIForge = {
    UI_FRAME_IDS,
    UI_ICON_IDS,
    renderUIFrame,
    renderUIIcon,
    getUIFrameMeta
  };
})(typeof window !== 'undefined' ? window : globalThis);
