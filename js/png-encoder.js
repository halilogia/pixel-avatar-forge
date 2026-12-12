(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  // Lazy-load Node zlib only when running in Node.js (keeps browser compatibility).
  let _zlib = null;
  function getZlib() {
    if (_zlib) return _zlib;
    if (typeof require === 'function') {
      _zlib = require('zlib');
      return _zlib;
    }
    return null;
  }

  // Precomputed CRC32 lookup table (IEEE 802.3 polynomial)
  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[n] = c >>> 0;
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function writeUInt32BE(arr, offset, value) {
    arr[offset] = (value >>> 24) & 0xff;
    arr[offset + 1] = (value >>> 16) & 0xff;
    arr[offset + 2] = (value >>> 8) & 0xff;
    arr[offset + 3] = value & 0xff;
  }

  function makeChunk(type, data) {
    const typeBytes = Buffer.from(type, 'ascii');
    const len = data.length;
    const chunk = Buffer.allocUnsafe(4 + 4 + len + 4);
    writeUInt32BE(chunk, 0, len);
    typeBytes.copy(chunk, 4);
    if (len > 0) {
      Buffer.from(data).copy(chunk, 8);
    }
    const crc = crc32(chunk.subarray(4, 8 + len));
    writeUInt32BE(chunk, 8 + len, crc);
    return chunk;
  }

  /**
   * Encode an RGBA 8-bit pixel buffer into a valid PNG Buffer.
   * Zero npm dependencies — uses Node's built-in `zlib.deflateSync`.
   *
   * @param {number} width
   * @param {number} height
   * @param {Uint8Array|Uint8ClampedArray|Buffer} rgba
   * @returns {Buffer}
   */
  function encodeRGBA(width, height, rgba) {
    const zlib = getZlib();
    if (!zlib) {
      throw new Error('PNGEncoder.encodeRGBA requires Node.js zlib module.');
    }
    const w = Math.max(1, width | 0);
    const h = Math.max(1, height | 0);
    const expected = w * h * 4;
    if (!rgba || rgba.length < expected) {
      throw new Error(`Invalid RGBA buffer length: expected >= ${expected}, got ${rgba ? rgba.length : 0}`);
    }

    // PNG signature
    const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    // IHDR chunk: width, height, bit depth (8), color type (6 = RGBA), compression (0), filter (0), interlace (0)
    const ihdr = Buffer.allocUnsafe(13);
    writeUInt32BE(ihdr, 0, w);
    writeUInt32BE(ihdr, 4, h);
    ihdr[8] = 8;
    ihdr[9] = 6;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    // Build scanlines with filter byte 0 (None) at start of each row
    const rowLen = w * 4;
    const raw = Buffer.allocUnsafe(h * (1 + rowLen));
    const src = rgba instanceof Uint8Array || rgba instanceof Uint8ClampedArray || Buffer.isBuffer(rgba)
      ? rgba
      : new Uint8Array(rgba);

    for (let y = 0; y < h; y++) {
      const dstOff = y * (1 + rowLen);
      raw[dstOff] = 0; // filter: None
      const srcOff = y * rowLen;
      raw.set(src.subarray(srcOff, srcOff + rowLen), dstOff + 1);
    }

    const compressed = zlib.deflateSync(raw, { level: 6 });

    return Buffer.concat([
      signature,
      makeChunk('IHDR', ihdr),
      makeChunk('IDAT', compressed),
      makeChunk('IEND', Buffer.alloc(0))
    ]);
  }

  /**
   * Nearest-neighbor integer scaling for RGBA buffers.
   */
  function scaleRGBA(width, height, rgba, scale = 1) {
    const s = Math.max(1, Math.round(Number(scale) || 1));
    if (s === 1) {
      return { width, height, rgba: new Uint8Array(rgba) };
    }
    const outW = width * s;
    const outH = height * s;
    const out = new Uint8Array(outW * outH * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const si = (y * width + x) * 4;
        const r = rgba[si];
        const g = rgba[si + 1];
        const b = rgba[si + 2];
        const a = rgba[si + 3];
        for (let dy = 0; dy < s; dy++) {
          const oy = y * s + dy;
          for (let dx = 0; dx < s; dx++) {
            const ox = x * s + dx;
            const di = (oy * outW + ox) * 4;
            out[di] = r;
            out[di + 1] = g;
            out[di + 2] = b;
            out[di + 3] = a;
          }
        }
      }
    }
    return { width: outW, height: outH, rgba: out };
  }

  /**
   * Encode an RGBA buffer scaled with nearest-neighbor directly to PNG Buffer.
   */
  function encodeScaledRGBA(width, height, rgba, scale = 1) {
    const scaled = scaleRGBA(width, height, rgba, scale);
    return encodeRGBA(scaled.width, scaled.height, scaled.rgba);
  }

  PixelForge.PNGEncoder = {
    crc32,
    encodeRGBA,
    scaleRGBA,
    encodeScaledRGBA
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PixelForge.PNGEncoder;
  }
})(typeof window !== 'undefined' ? window : globalThis);
