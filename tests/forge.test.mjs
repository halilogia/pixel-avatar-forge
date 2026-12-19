import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const {
  PNGEncoder,
  PixelGrid,
  Composer,
  Clipboard,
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
const CLI_PATH = fileURLToPath(new URL('../bin/paf.js', import.meta.url));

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

// --- Regression controls -----------------------------------------------------

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'paf-test-'));
}

function runCli(args, cwd) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], { cwd, encoding: 'utf8' });
}

function listPngs(dir) {
  return fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.png'));
}

test('CLI batch rejects invalid or valueless --seed without writing any PNG', () => {
  const dir = makeTempDir();
  const cases = [
    { name: 'non-numeric --seed', args: ['batch', '--count', '24', '--seed', 'abc', '--out', path.join(dir, 'abc.png')] },
    { name: 'non-numeric --seed=abc', args: ['batch', '--count', '24', '--seed=abc', '--out', path.join(dir, 'eq.png')] },
    { name: 'valueless --seed', args: ['batch', '--count', '24', '--seed', '--out', path.join(dir, 'novalue.png')] },
    { name: 'empty --seed=', args: ['batch', '--count', '24', '--seed=', '--out', path.join(dir, 'empty.png')] }
  ];

  for (const c of cases) {
    const res = runCli(c.args, dir);
    assert.notEqual(res.status, 0, `${c.name}: expected a non-zero exit code`);
    assert.match(res.stderr, /invalid --seed/i, `${c.name}: expected a clear seed error`);
    assert.deepEqual(listPngs(dir), [], `${c.name}: no PNG may be written`);
  }
});

test('CLI batch is deterministic for a valid seed and defaults to 24 avatars', () => {
  const dirA = makeTempDir();
  const dirB = makeTempDir();

  const first = runCli(['batch', '--seed', '202601', '--out', path.join(dirA, 'sheet.png')], dirA);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /24 avatars/);

  const second = runCli(['batch', '--seed', '202601', '--out', path.join(dirB, 'sheet.png')], dirB);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /24 avatars/);

  const pngA = fs.readFileSync(path.join(dirA, 'sheet.png'));
  const pngB = fs.readFileSync(path.join(dirB, 'sheet.png'));
  assert.ok(pngA.equals(pngB), 'same valid seed must produce byte-identical sheets');
  const dims = readPngDims(pngA);
  assert.equal(dims.width, 480);
  assert.equal(dims.height, 480);

  // No --seed: keep the existing default behaviour (24 unique avatars).
  const dirC = makeTempDir();
  const fallback = runCli(['batch', '--out', path.join(dirC, 'default.png')], dirC);
  assert.equal(fallback.status, 0, fallback.stderr);
  assert.match(fallback.stdout, /24 avatars/);
  const defaultDims = readPngDims(fs.readFileSync(path.join(dirC, 'default.png')));
  assert.equal(defaultDims.width, 480);
  assert.equal(defaultDims.height, 480);
});

test('generateBatchSheet rejects a non-finite baseSeed instead of shrinking the collection', () => {
  for (const bad of [NaN, Infinity, -Infinity, 'abc', true]) {
    assert.throws(
      () => Composer.generateBatchSheet(4, 'natural', 1, { baseSeed: bad }),
      RangeError,
      `baseSeed ${String(bad)} should be rejected`
    );
  }
  // null / undefined mean "unseeded" and must still work.
  assert.equal(Composer.generateBatchSheet(4, 'natural', 1, { baseSeed: null }).configs.length, 4);
});

test('generateBatchSheet exposes the draw options used, and a card re-rendered with them matches the sheet', () => {
  const res = Composer.generateBatchSheet(4, 'natural', 1, {
    baseSeed: 321,
    expression: 'angry',
    transparentBg: true,
    outline: false
  });
  assert.equal(res.configs.length, 4);
  assert.deepEqual(res.options, { transparentBg: true, outline: false, expression: 'angry' });
  assert.equal(JSON.parse(res.metadataJson).expression, 'angry');

  // What the collection card (and later the editor) renders from res.options
  // must be pixel-identical to the first tile inside the sheet.
  const card = Composer.compose(res.configs[0].cfg, res.options);
  assert.equal(card.expression, 'angry');
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      assert.equal(res.grid.get(x, y), card.grid.get(x, y), `tile mismatch at ${x},${y}`);
    }
  }

  // Same seed with the default identity options must look different (angry
  // overlay + transparent background + no outline all change pixels).
  const neutral = Composer.generateBatchSheet(4, 'natural', 1, { baseSeed: 321 });
  assert.deepEqual(neutral.options, { transparentBg: false, outline: true, expression: 'neutral' });
  assert.notDeepEqual(res.grid.toPNGBuffer(1), neutral.grid.toPNGBuffer(1));
});

test('Clipboard.copyText succeeds only when a copy actually happened', async () => {
  // Clipboard API present and resolving -> reported as clipboard success.
  const written = [];
  let res = await Clipboard.copyText('dna-code', {
    clipboard: { writeText: (t) => { written.push(t); return Promise.resolve(); } }
  });
  assert.deepEqual(res, { ok: true, method: 'clipboard' });
  assert.deepEqual(written, ['dna-code']);

  // Clipboard API rejects -> legacy fallback is attempted and may succeed.
  let selected = 0;
  res = await Clipboard.copyText('dna-code', {
    clipboard: { writeText: () => Promise.reject(new Error('permission denied')) },
    execCommand: (cmd) => { assert.equal(cmd, 'copy'); return true; },
    beforeFallback: () => { selected++; }
  });
  assert.deepEqual(res, { ok: true, method: 'execCommand' });
  assert.equal(selected, 1, 'fallback should select the field before copying');

  // Clipboard API missing -> legacy fallback returning false is NOT success.
  res = await Clipboard.copyText('dna-code', { clipboard: undefined, execCommand: () => false });
  assert.deepEqual(res, { ok: false, method: null });

  // Clipboard API rejects and legacy fallback returns false -> failure, no reject.
  res = await Clipboard.copyText('dna-code', {
    clipboard: { writeText: () => Promise.reject(new Error('permission denied')) },
    execCommand: () => false
  });
  assert.deepEqual(res, { ok: false, method: null });

  // Clipboard API throws synchronously -> fallback still runs.
  res = await Clipboard.copyText('dna-code', {
    clipboard: { writeText: () => { throw new Error('insecure context'); } },
    execCommand: () => true
  });
  assert.deepEqual(res, { ok: true, method: 'execCommand' });

  // Both paths throw -> resolved failure, never an unhandled rejection.
  res = await Clipboard.copyText('dna-code', {
    clipboard: null,
    execCommand: () => { throw new Error('blocked'); }
  });
  assert.deepEqual(res, { ok: false, method: null });

  // Nothing available at all.
  res = await Clipboard.copyText('dna-code', { clipboard: undefined, execCommand: null });
  assert.deepEqual(res, { ok: false, method: null });
});

