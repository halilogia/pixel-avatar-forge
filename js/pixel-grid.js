(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function parseHexRGBA(hex) {
    if (!hex || typeof hex !== 'string') return [0, 0, 0, 0];
    let h = hex.charAt(0) === '#' ? hex.slice(1) : hex;
    if (h.length === 3) {
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    }
    const r = parseInt(h.slice(0, 2), 16) || 0;
    const g = parseInt(h.slice(2, 4), 16) || 0;
    const b = parseInt(h.slice(4, 6), 16) || 0;
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255;
    return [r & 255, g & 255, b & 255, a & 255];
  }

  function hexToRgba(hex) {
    if (!hex) return 0;
    const [r, g, b, a] = parseHexRGBA(hex);
    return (a << 24) | (b << 16) | (g << 8) | r;
  }

  function normalizeHex(hex) {
    if (!hex || typeof hex !== 'string') return null;
    return hex.toLowerCase();
  }

  class PixelGrid {
    constructor(width = 48, height = 48) {
      this.width = width;
      this.height = height;
      this.pixels = new Array(width * height).fill(null);
      this.fgMask = new Uint8Array(width * height);
      this.markForeground = true;
      this.mirrorX = false;
    }

    inBounds(x, y) {
      return x >= 0 && y >= 0 && x < this.width && y < this.height;
    }

    _writeRaw(ix, iy, hex) {
      if (!this.inBounds(ix, iy)) return;
      const idx = iy * this.width + ix;
      this.pixels[idx] = hex;
      if (this.markForeground) {
        this.fgMask[idx] = 1;
      }
    }

    px(x, y, hex) {
      if (!hex) return;
      const ix = Math.round(x);
      const iy = Math.round(y);
      this._writeRaw(ix, iy, hex);
      if (this.mirrorX) {
        const mx = this.width - 1 - ix;
        if (mx !== ix) {
          this._writeRaw(mx, iy, hex);
        }
      }
    }

    clearPx(x, y) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const erase = (ex, ey) => {
        if (!this.inBounds(ex, ey)) return;
        const idx = ey * this.width + ex;
        this.pixels[idx] = null;
        this.fgMask[idx] = 0;
      };
      erase(ix, iy);
      if (this.mirrorX) {
        const mx = this.width - 1 - ix;
        if (mx !== ix) erase(mx, iy);
      }
    }

    withMirrorX(fn) {
      const prev = this.mirrorX;
      this.mirrorX = true;
      try {
        fn(this);
      } finally {
        this.mirrorX = prev;
      }
      return this;
    }

    get(x, y) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (!this.inBounds(ix, iy)) return null;
      return this.pixels[iy * this.width + ix];
    }

    isFg(x, y) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (!this.inBounds(ix, iy)) return false;
      return this.fgMask[iy * this.width + ix] === 1;
    }

    rect(x, y, w, h, hex) {
      if (!hex) return;
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          this.px(x + dx, y + dy, hex);
        }
      }
    }

    strokeRect(x, y, w, h, hex) {
      if (!hex || w <= 0 || h <= 0) return;
      this.hline(x, y, w, hex);
      this.hline(x, y + h - 1, w, hex);
      this.vline(x, y, h, hex);
      this.vline(x + w - 1, y, h, hex);
    }

    hline(x, y, len, hex) {
      if (!hex) return;
      const step = len >= 0 ? 1 : -1;
      const count = Math.abs(len);
      for (let i = 0; i < count; i++) {
        this.px(x + i * step, y, hex);
      }
    }

    vline(x, y, len, hex) {
      if (!hex) return;
      const step = len >= 0 ? 1 : -1;
      const count = Math.abs(len);
      for (let i = 0; i < count; i++) {
        this.px(x, y + i * step, hex);
      }
    }

    // Bresenham line primitive
    line(x0, y0, x1, y1, hex) {
      if (!hex) return;
      let ix0 = Math.round(x0);
      let iy0 = Math.round(y0);
      const ix1 = Math.round(x1);
      const iy1 = Math.round(y1);
      const dx = Math.abs(ix1 - ix0);
      const dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1;
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;

      while (true) {
        this.px(ix0, iy0, hex);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          ix0 += sx;
        }
        if (e2 < dx) {
          err += dx;
          iy0 += sy;
        }
      }
    }

    ellipse(cx, cy, rx, ry, hex) {
      if (!hex || rx <= 0 || ry <= 0) return;
      const minX = Math.floor(cx - rx);
      const maxX = Math.ceil(cx + rx);
      const minY = Math.floor(cy - ry);
      const maxY = Math.ceil(cy + ry);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          if (nx * nx + ny * ny <= 1.0) {
            this.px(x, y, hex);
          }
        }
      }
    }

    circle(cx, cy, r, hex) {
      if (!hex || r < 0) return;
      if (r === 0) {
        this.px(cx, cy, hex);
        return;
      }
      this.ellipse(cx, cy, r, r, hex);
    }

    diamond(cx, cy, r, hex) {
      if (!hex || r < 0) return;
      const ir = Math.round(r);
      const icx = Math.round(cx);
      const icy = Math.round(cy);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= ir) {
            this.px(icx + dx, icy + dy, hex);
          }
        }
      }
    }

    paletteSwap(map) {
      if (!map || typeof map !== 'object') return this;
      const normalized = {};
      Object.keys(map).forEach((k) => {
        normalized[normalizeHex(k)] = map[k];
      });
      for (let i = 0; i < this.pixels.length; i++) {
        const cur = this.pixels[i];
        if (!cur) continue;
        const replacement = normalized[normalizeHex(cur)];
        if (replacement !== undefined) {
          this.pixels[i] = replacement;
          if (replacement === null) {
            this.fgMask[i] = 0;
          }
        }
      }
      return this;
    }

    stamp(x, y, rows, colorMap, flipX = false) {
      if (!rows || !rows.length) return;
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const len = row.length;
        for (let c = 0; c < len; c++) {
          const ch = row[c];
          if (ch === '.' || ch === ' ') continue;
          const color = colorMap[ch];
          if (!color) continue;
          const pxX = flipX ? x + (len - 1 - c) : x + c;
          this.px(pxX, y + r, color);
        }
      }
    }

    ditherRect(x, y, w, h, hexA, hexB, threshold = 0.5) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const pxX = x + dx;
          const pxY = y + dy;
          const bayerVal = (BAYER_4X4[pxY & 3][pxX & 3] + 0.5) / 16;
          const chosen = bayerVal < threshold ? hexA : hexB;
          if (chosen) {
            this.px(pxX, pxY, chosen);
          }
        }
      }
    }

    ditherMask(x, y, rows, hexA, hexB, threshold = 0.5) {
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === '.' || ch === ' ') continue;
          const pxX = x + c;
          const pxY = y + r;
          const bayerVal = (BAYER_4X4[pxY & 3][pxX & 3] + 0.5) / 16;
          const chosen = bayerVal < threshold ? hexA : hexB;
          if (chosen) {
            this.px(pxX, pxY, chosen);
          }
        }
      }
    }

    applyOutline(outlineHex = '#11111a') {
      const toOutline = [];
      const dirs = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ];
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          if (this.isFg(x, y)) continue;
          let touchesFg = false;
          for (let d = 0; d < 4; d++) {
            const nx = x + dirs[d][0];
            const ny = y + dirs[d][1];
            if (this.inBounds(nx, ny) && this.isFg(nx, ny)) {
              touchesFg = true;
              break;
            }
          }
          if (touchesFg) {
            toOutline.push([x, y]);
          }
        }
      }
      const prevFg = this.markForeground;
      const prevMirror = this.mirrorX;
      this.markForeground = false;
      this.mirrorX = false;
      for (let i = 0; i < toOutline.length; i++) {
        this.px(toOutline[i][0], toOutline[i][1], outlineHex);
      }
      this.markForeground = prevFg;
      this.mirrorX = prevMirror;
    }

    clone() {
      const copy = new PixelGrid(this.width, this.height);
      copy.pixels = this.pixels.slice();
      copy.fgMask = new Uint8Array(this.fgMask);
      copy.markForeground = this.markForeground;
      copy.mirrorX = this.mirrorX;
      return copy;
    }

    blit(src, dstX = 0, dstY = 0) {
      if (!src) return this;
      const prevMirror = this.mirrorX;
      this.mirrorX = false;
      for (let y = 0; y < src.height; y++) {
        for (let x = 0; x < src.width; x++) {
          const hex = src.get(x, y);
          if (!hex) continue;
          const prevFg = this.markForeground;
          this.markForeground = src.isFg(x, y);
          this.px(dstX + x, dstY + y, hex);
          this.markForeground = prevFg;
        }
      }
      this.mirrorX = prevMirror;
      return this;
    }

    scaleNearest(scale = 1) {
      const s = Math.max(1, Math.round(Number(scale) || 1));
      if (s === 1) return this.clone();
      const out = new PixelGrid(this.width * s, this.height * s);
      out.mirrorX = false;
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          const idx = y * this.width + x;
          const hex = this.pixels[idx];
          if (!hex) continue;
          const isFg = this.fgMask[idx];
          for (let dy = 0; dy < s; dy++) {
            const oy = y * s + dy;
            for (let dx = 0; dx < s; dx++) {
              const ox = x * s + dx;
              const oidx = oy * out.width + ox;
              out.pixels[oidx] = hex;
              out.fgMask[oidx] = isFg;
            }
          }
        }
      }
      return out;
    }

    toRGBA() {
      const rgba = new Uint8Array(this.width * this.height * 4);
      for (let i = 0; i < this.pixels.length; i++) {
        const hex = this.pixels[i];
        if (!hex) continue;
        const [r, g, b, a] = parseHexRGBA(hex);
        const off = i * 4;
        rgba[off] = r;
        rgba[off + 1] = g;
        rgba[off + 2] = b;
        rgba[off + 3] = a;
      }
      return rgba;
    }

    toPNGBuffer(scale = 1) {
      const encoder = PixelForge.PNGEncoder;
      if (!encoder || typeof encoder.encodeRGBA !== 'function') {
        throw new Error('PixelForge.PNGEncoder is not loaded.');
      }
      const scaled = scale > 1 ? this.scaleNearest(scale) : this;
      return encoder.encodeRGBA(scaled.width, scaled.height, scaled.toRGBA());
    }

    renderToCanvas(canvas, scale = 1) {
      const targetW = this.width * scale;
      const targetH = this.height * scale;
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;

      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      if (scale === 1) {
        const imgData = ctx.createImageData(this.width, this.height);
        const buf32 = new Uint32Array(imgData.data.buffer);
        for (let i = 0; i < this.pixels.length; i++) {
          buf32[i] = this.pixels[i] ? hexToRgba(this.pixels[i]) : 0;
        }
        ctx.putImageData(imgData, 0, 0);
        return canvas;
      }

      const off =
        typeof document !== 'undefined'
          ? document.createElement('canvas')
          : null;
      if (!off) return canvas;
      off.width = this.width;
      off.height = this.height;
      const offCtx = off.getContext('2d');
      const imgData = offCtx.createImageData(this.width, this.height);
      const buf32 = new Uint32Array(imgData.data.buffer);
      for (let i = 0; i < this.pixels.length; i++) {
        buf32[i] = this.pixels[i] ? hexToRgba(this.pixels[i]) : 0;
      }
      offCtx.putImageData(imgData, 0, 0);

      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(off, 0, 0, targetW, targetH);
      return canvas;
    }

    toDataURL(scale = 1) {
      const canvas = document.createElement('canvas');
      this.renderToCanvas(canvas, scale);
      return canvas.toDataURL('image/png');
    }
  }

  PixelForge.PixelGrid = PixelGrid;
  PixelForge.BAYER_4X4 = BAYER_4X4;
  PixelForge.parseHexRGBA = parseHexRGBA;
  PixelForge.hexToRgba = hexToRgba;
})(typeof window !== 'undefined' ? window : globalThis);
