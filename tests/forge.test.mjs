import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  PNGEncoder,
  PixelGrid,
  Composer,
  ItemForge,
  UIForge,
  SurfaceForge,
  EXPRESSIONS,
  ITEM_IDS,
  UI_FRAME_IDS,
  UI_ICON_IDS,
  SURFACE_IDS
} = require('../src/index.js');

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function readPngDims(buf) {
  assert.ok(Buffer.isBuffer(buf), 'output should be a Buffer');
  assert.deepEqual(buf.subarray(0, 8), PNG_SIGNATURE, 'valid PNG signature');
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', 'IHDR chunk first');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25]
  };
}

test('PNGEncoder produces valid RGBA 8-bit PNG with nearest scaling', () => {
  const g = new PixelGrid(8, 8);
  g.rect(1, 1, 6, 6, '#ff5500');
  const buf = g.toPNGBuffer(4);
  const dims = readPngDims(buf);
  assert.equal(dims.width, 32);
  assert.equal(dims.height, 32);
  assert.equal(dims.bitDepth, 8);
  assert.equal(dims.colorType, 6);
  // CRC32 sanity check
  assert.equal(PNGEncoder.crc32(Buffer.from('123456789')), 0xcbf43926);
});

test('PixelGrid DSL primitives: mirrorX, strokeRect, line, circle, diamond, paletteSwap, scaleNearest', () => {
  const g = new PixelGrid(16, 16);
  g.withMirrorX(() => {
    g.px(2, 3, '#112233');
  });
  assert.equal(g.get(2, 3), '#112233');
  assert.equal(g.get(13, 3), '#112233');

  g.strokeRect(4, 4, 4, 4, '#aa0000');
  assert.equal(g.get(4, 4), '#aa0000');
  assert.equal(g.get(7, 7), '#aa0000');
  assert.equal(g.get(5, 5), null);

  g.line(0, 0, 3, 3, '#00ff00');
  assert.equal(g.get(0, 0), '#00ff00');
  assert.equal(g.get(3, 3), '#00ff00');

  g.circle(8, 8, 2, '#0000ff');
  assert.equal(g.get(8, 8), '#0000ff');

  g.diamond(12, 12, 1, '#ffff00');
  assert.equal(g.get(12, 11), '#ffff00');

  g.paletteSwap({ '#0000ff': '#00ffff' });
  assert.equal(g.get(8, 8), '#00ffff');

  const scaled = g.scaleNearest(2);
  assert.equal(scaled.width, 32);
  assert.equal(scaled.height, 32);
  assert.equal(scaled.get(16, 16), '#00ffff');
  assert.equal(scaled.get(17, 17), '#00ffff');
});

test('Composer seeded randomization is deterministic and DNA round-trips', () => {
  const a = Composer.randomize('natural', null, null, 1337);
  const b = Composer.randomize('natural', null, null, 1337);
  const c = Composer.randomize('natural', null, null, 9999);

  assert.equal(Composer.encodeDNA(a), Composer.encodeDNA(b));
  assert.notEqual(Composer.encodeDNA(a), Composer.encodeDNA(c));

  const decoded = Composer.decodeDNA(Composer.encodeDNA(a));
  assert.equal(Composer.encodeDNA(decoded), Composer.encodeDNA(a));
});

test('Composer expression overlay supports all 5 expressions and modifies pixels', () => {
  assert.deepEqual(EXPRESSIONS, ['neutral', 'happy', 'skeptical', 'angry', 'shocked']);
  const cfg = Composer.randomize('natural', null, null, 4242);
  const basePng = Composer.compose(cfg, { transparentBg: true, outline: true, expression: 'neutral' }).grid.toPNGBuffer(1);

  for (const expr of ['happy', 'skeptical', 'angry', 'shocked']) {
    const res = Composer.compose(cfg, { transparentBg: true, outline: true, expression: expr });
    assert.equal(res.expression, expr);
    const png = res.grid.toPNGBuffer(4);
    const dims = readPngDims(png);
    assert.equal(dims.width, 192);
    assert.equal(dims.height, 192);
    assert.notDeepEqual(res.grid.toPNGBuffer(1), basePng, `${expr} should differ visually from neutral`);
  }
});

test('ItemForge renders all 24 required item IDs cleanly as 128x128 PNGs at scale 4', () => {
  const expected = [
    'pocket_watch', 'brass_compass', 'antique_vase', 'oil_lamp',
    'ruby_ring', 'gold_crown', 'emerald_brooch', 'pearl_necklace',
    'handheld_console', 'vintage_camera', 'crt_monitor', 'cassette_deck',
    'oil_painting', 'marble_bust', 'porcelain_doll', 'framed_map',
    'vintage_guitar', 'brass_trumpet', 'violin', 'music_box',
    'crystal_orb', 'ancient_coin', 'knight_helm', 'golden_chalice'
  ];
  assert.equal(ITEM_IDS.length, 24);
  for (const id of expected) {
    assert.ok(ITEM_IDS.includes(id), `missing item ID: ${id}`);
    const grid = ItemForge.renderItem(id, { outline: true, condition: 95, rarity: 'rare' });
    assert.equal(grid.width, 32);
    assert.equal(grid.height, 32);
    const fgCount = grid.fgMask.reduce((acc, v) => acc + v, 0);
    assert.ok(fgCount > 40, `item ${id} should have substantial foreground pixels (got ${fgCount})`);
    const dims = readPngDims(grid.toPNGBuffer(4));
    assert.equal(dims.width, 128);
    assert.equal(dims.height, 128);
  }
});

test('ItemForge generateItemsSheet and Composer generateBatchSheet work headless in Node', () => {
  const itemSheet = ItemForge.generateItemsSheet({ scale: 2, cols: 6 });
  assert.equal(itemSheet.items.length, 24);
  assert.equal(itemSheet.grid.width, 6 * 64);
  assert.equal(itemSheet.grid.height, 4 * 64);
  const itemPng = itemSheet.grid.toPNGBuffer(1);
  assert.equal(readPngDims(itemPng).width, 384);

  const avatarSheet = Composer.generateBatchSheet(6, 'natural', 2, { baseSeed: 700 });
  assert.equal(avatarSheet.configs.length, 6);
  const avatarPng = avatarSheet.grid.toPNGBuffer(1);
  const dims = readPngDims(avatarPng);
  assert.equal(dims.width, 3 * 96);
  assert.equal(dims.height, 2 * 96);
});

test('UIForge renders all 9-slice frames and 12 UI icons as valid PNGs', () => {
  assert.ok(UI_FRAME_IDS.includes('hud_medallion'));
  assert.ok(UI_FRAME_IDS.includes('museum_plaque'));
  assert.ok(UI_FRAME_IDS.includes('icon_btn_normal'));
  assert.equal(UI_ICON_IDS.length, 12);

  for (const id of UI_FRAME_IDS) {
    const grid = UIForge.renderUIFrame(id);
    const meta = UIForge.getUIFrameMeta(id, 2);
    const dims = readPngDims(grid.toPNGBuffer(2));
    assert.equal(dims.width, meta.width);
    assert.equal(dims.height, meta.height);
  }
  for (const id of UI_ICON_IDS) {
    const grid = UIForge.renderUIIcon(id);
    const dims = readPngDims(grid.toPNGBuffer(2));
    assert.equal(dims.width, 32);
    assert.equal(dims.height, 32);
  }
});

test('SurfaceForge renders all 6 parametric tileable surface textures', () => {
  assert.equal(SURFACE_IDS.length, 6);
  for (const id of SURFACE_IDS) {
    const grid = SurfaceForge.renderSurface(id);
    const dims = readPngDims(grid.toPNGBuffer(1));
    assert.equal(dims.width, grid.width);
    assert.equal(dims.height, grid.height);
  }
});
