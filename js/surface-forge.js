(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  function hash2(x, y, seed) {
    let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  const SURFACES = {
    wood_planks: {
      width: 64,
      height: 64,
      draw(g) {
        const w = 64;
        const h = 64;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const plank = Math.floor(y / 16);
            const py = y % 16;
            const seamOffset = (plank % 2) * 32;
            const px = (x + seamOffset) % w;
            let col = '#4a2e1c';
            if (py === 0 || px === 0) {
              col = '#22130b';
            } else if (py === 1) {
              col = '#5c3a24';
            } else if (py === 15) {
              col = '#382214';
            } else {
              const grain = Math.sin(x * 0.25 + plank * 2.1 + Math.sin(y * 0.5) * 0.6);
              const n = hash2(x, y, 17);
              if (grain > 0.65 || n > 0.88) col = '#533420';
              else if (grain < -0.65 || n < 0.12) col = '#3d2516';
            }
            g.px(x, y, col);
          }
        }
        // Subtle wood knots
        g.circle(18, 8, 1.5, '#2b180e');
        g.px(18, 8, '#3d2415');
        g.circle(48, 24, 1.5, '#2b180e');
        g.px(48, 24, '#3d2415');
        g.circle(26, 40, 1.5, '#2b180e');
      }
    },

    stone_tile: {
      width: 64,
      height: 64,
      draw(g) {
        const w = 64;
        const h = 64;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const tx = Math.floor(x / 32);
            const ty = Math.floor(y / 32);
            const lx = x % 32;
            const ly = y % 32;
            const isLight = (tx + ty) % 2 === 0;
            let col = isLight ? '#6b4730' : '#4a3020';
            if (lx === 0 || ly === 0) {
              col = '#2a1910';
            } else if (lx === 1 || ly === 1) {
              col = isLight ? '#7a5238' : '#573927';
            } else {
              const n = hash2(x, y, 42);
              if (n > 0.86) col = isLight ? '#785037' : '#543725';
              else if (n < 0.14) col = isLight ? '#5e3d28' : '#3d271a';
            }
            g.px(x, y, col);
          }
        }
      }
    },

    velvet: {
      width: 32,
      height: 32,
      draw(g) {
        for (let y = 0; y < 32; y++) {
          for (let x = 0; x < 32; x++) {
            const weave = (x + y) % 2 === 0;
            const n = hash2(x, y, 99);
            let col = '#61192a';
            if (weave && n > 0.6) col = '#6e1e31';
            else if (!weave && n < 0.4) col = '#521422';
            g.px(x, y, col);
          }
        }
      }
    },

    kilim_rug: {
      width: 64,
      height: 32,
      draw(g) {
        g.rect(0, 0, 64, 32, '#7d2424');
        // Outer gold border
        g.strokeRect(2, 2, 60, 28, '#d4a44d');
        g.strokeRect(4, 4, 56, 24, '#243054');
        // Inner diamond medallions
        g.diamond(16, 16, 6, '#d4a44d');
        g.diamond(16, 16, 4, '#243054');
        g.diamond(16, 16, 2, '#f0d8a8');

        g.diamond(32, 16, 7, '#f0d8a8');
        g.diamond(32, 16, 5, '#b8372e');
        g.diamond(32, 16, 2, '#d4a44d');

        g.diamond(48, 16, 6, '#d4a44d');
        g.diamond(48, 16, 4, '#243054');
        g.diamond(48, 16, 2, '#f0d8a8');
      }
    },

    landscape_painting: {
      width: 64,
      height: 48,
      draw(g) {
        // Sky gradient
        g.rect(0, 0, 64, 10, '#6ba4cf');
        g.rect(0, 10, 64, 10, '#96c4e0');
        g.rect(0, 20, 64, 8, '#d6e6c8');
        // Warm sun
        g.circle(48, 11, 5, '#fae089');
        g.circle(48, 11, 3, '#fff6cc');
        // Distant mountains (parametric triangles via horizontal spans)
        for (let dy = 0; dy < 14; dy++) {
          const y = 16 + dy;
          g.hline(4, y, Math.min(28, dy * 2 + 2), '#4e6b78');
          g.hline(22, y, Math.min(30, dy * 2 + 4), '#5e7e8c');
        }
        // Rolling green hills
        g.rect(0, 28, 64, 20, '#4a7a42');
        g.rect(0, 36, 64, 12, '#3a6334');
        // Winding river
        for (let y = 28; y < 48; y++) {
          const rx = Math.round(28 + Math.sin((y - 28) * 0.35) * 6);
          const rw = Math.round(2 + (y - 28) * 0.35);
          g.hline(rx, y, rw, '#6ba4cf');
        }
        // Foreground pine trees
        for (const tx of [10, 52]) {
          g.rect(tx, 34, 2, 6, '#3d2415');
          g.hline(tx - 2, 33, 6, '#234721');
          g.hline(tx - 1, 30, 4, '#2b5729');
          g.hline(tx, 28, 2, '#366e33');
        }
      }
    },

    counter_grain: {
      width: 64,
      height: 64,
      draw(g) {
        for (let y = 0; y < 64; y++) {
          for (let x = 0; x < 64; x++) {
            const wave = Math.sin(x * 0.14 + Math.sin(y * 0.28) * 1.4);
            const n = hash2(x, y, 73);
            let col = '#6b4128';
            if (wave > 0.55 || n > 0.87) col = '#784a2d';
            else if (wave < -0.55 || n < 0.13) col = '#57341f';
            g.px(x, y, col);
          }
        }
      }
    }
  };

  const SURFACE_IDS = Object.keys(SURFACES);

  function renderSurface(id) {
    const def = SURFACES[id];
    if (!def) {
      throw new Error(`Unknown surface ID: "${id}". Valid IDs: ${SURFACE_IDS.join(', ')}`);
    }
    const g = new PixelForge.PixelGrid(def.width, def.height);
    g.markForeground = false;
    def.draw(g);
    return g;
  }

  PixelForge.SurfaceForge = {
    SURFACE_IDS,
    SURFACES,
    renderSurface
  };
})(typeof window !== 'undefined' ? window : globalThis);
