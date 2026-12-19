#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const {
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

const ARCHETYPE_HINTS = ['collector', 'desperate', 'shrewd', 'naive', 'shady', 'vip'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

function parseArgs(argv) {
  const args = argv.slice(2);
  const cmd = args[0] && !args[0].startsWith('--') ? args.shift() : 'help';
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (!token.startsWith('--')) continue;
    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
    } else {
      const key = token.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    }
  }
  return { cmd, flags };
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/**
 * Resolve an explicitly provided --seed flag to a finite number.
 *
 * A bare `--seed` (parsed as `true`) or an unparsable value (`--seed abc`)
 * would otherwise reach the PRNG as NaN, which collapses every attempt onto
 * the same starting state and silently shrinks the output. Reject it before
 * anything is written to disk.
 */
function resolveSeed(flags, fallback, commandLabel) {
  if (flags.seed === undefined) return fallback;
  const raw = flags.seed;
  const value = raw === true || raw === '' ? NaN : Number(raw);
  if (!Number.isFinite(value)) {
    const shown = raw === true ? '(no value given)' : `"${String(raw)}"`;
    console.error(
      `Error: invalid --seed value ${shown} for "${commandLabel}". Provide a finite number, e.g. --seed 1337.`
    );
    process.exit(1);
  }
  return value;
}

function writePNG(filePath, grid, scale) {
  ensureDir(path.dirname(filePath));
  const buf = grid.toPNGBuffer(scale);
  fs.writeFileSync(filePath, buf);
  return buf.length;
}

function printHelp() {
  console.log(`Pixel Avatar Forge v2.1.0 — Zero-dependency procedural pixel art CLI

Usage:
  paf avatar [--seed N] [--dna CODE] [--expr neutral|happy|skeptical|angry|shocked] [--scale 4] [--transparent] [--no-outline] [--out file.png]
  paf expressions [--seed N] [--dna CODE] [--scale 4] [--transparent] [--out-dir dir]
  paf batch [--count 24] [--mode natural|fantasy|full] [--scale 2] [--seed N] [--transparent] [--out sheet.png]
  paf item [--id pocket_watch] [--scale 4] [--condition 100] [--rarity common|rare|epic|legendary] [--out file.png]
  paf ui-pack [--out-dir path] [--scale 2]
  paf surfaces [--out-dir path] [--scale 1]
  paf godot-pack [--out-dir path] [--avatars 24] [--scale 4]
  paf serve [--port 4173]
`);
}

function cmdAvatar(flags) {
  const scale = Number(flags.scale) || 4;
  const expr = flags.expr || 'neutral';
  const transparentBg = Boolean(flags.transparent);
  const outline = !flags['no-outline'];
  const out = flags.out || 'avatar.png';

  let cfg;
  if (flags.dna) {
    cfg = Composer.decodeDNA(flags.dna);
    if (!cfg) {
      console.error(`Error: invalid DNA code "${flags.dna}"`);
      process.exit(1);
    }
  } else {
    const seed = resolveSeed(flags, 1337, 'avatar');
    cfg = Composer.randomize(flags.mode || 'natural', null, null, seed);
  }

  const { grid } = Composer.compose(cfg, { transparentBg, outline, expression: expr });
  const bytes = writePNG(path.resolve(out), grid, scale);
  console.log(`Generated ${out} (${48 * scale}x${48 * scale}, ${expr}, ${bytes} bytes) DNA=${Composer.encodeDNA(cfg)}`);
}

function cmdExpressions(flags) {
  const scale = Number(flags.scale) || 4;
  const transparentBg = Boolean(flags.transparent);
  const outDir = path.resolve(flags['out-dir'] || './expressions');
  ensureDir(outDir);

  let cfg;
  if (flags.dna) {
    cfg = Composer.decodeDNA(flags.dna);
    if (!cfg) {
      console.error(`Error: invalid DNA code "${flags.dna}"`);
      process.exit(1);
    }
  } else {
    const seed = resolveSeed(flags, 42, 'expressions');
    cfg = Composer.randomize(flags.mode || 'natural', null, null, seed);
  }

  const dna = Composer.encodeDNA(cfg);
  EXPRESSIONS.forEach((expr) => {
    const { grid } = Composer.compose(cfg, { transparentBg, outline: true, expression: expr });
    const file = path.join(outDir, `avatar_${expr}.png`);
    const bytes = writePNG(file, grid, scale);
    console.log(`  ${file} (${48 * scale}x${48 * scale}, ${bytes} bytes)`);
  });
  console.log(`Exported ${EXPRESSIONS.length} expressions to ${outDir} (DNA=${dna})`);
}

function cmdBatch(flags) {
  // Validate the seed before any PNG is written: a NaN seed makes every attempt
  // reuse the same PRNG start, so the DNA dedupe loop collapses the collection.
  const baseSeed = resolveSeed(flags, 1000, 'batch');
  const count = Number(flags.count) || 24;
  const mode = flags.mode || 'natural';
  const scale = Number(flags.scale) || 2;
  const transparentBg = Boolean(flags.transparent);
  const out = path.resolve(flags.out || 'sheet.png');

  const result = Composer.generateBatchSheet(count, mode, scale, {
    transparentBg,
    outline: true,
    baseSeed
  });
  const bytes = writePNG(out, result.grid, 1);
  console.log(`Generated batch sheet ${out} (${result.grid.width}x${result.grid.height}, ${result.configs.length} avatars, ${bytes} bytes)`);
}

function cmdItem(flags) {
  const id = flags.id || 'pocket_watch';
  if (!ITEM_IDS.includes(id)) {
    console.error(`Error: unknown item "${id}". Valid IDs: ${ITEM_IDS.join(', ')}`);
    process.exit(1);
  }
  const scale = Number(flags.scale) || 4;
  const condition = flags.condition !== undefined ? Number(flags.condition) : 100;
  const rarity = flags.rarity || 'common';
  const out = path.resolve(flags.out || `${id}.png`);

  const grid = ItemForge.renderItem(id, { outline: true, condition, rarity });
  const bytes = writePNG(out, grid, scale);
  console.log(`Generated item ${out} (${32 * scale}x${32 * scale}, ${id}, ${bytes} bytes)`);
}

function cmdGodotPack(flags) {
  const outDir = path.resolve(flags['out-dir'] || './godot-assets');
  const avatarCount = Math.max(1, Math.min(200, Number(flags.avatars) || 24));
  const scale = Math.max(1, Math.min(8, Number(flags.scale) || 4));
  const exprs = ['neutral', 'happy', 'skeptical', 'angry'];

  const avatarsDir = path.join(outDir, 'avatars');
  const itemsDir = path.join(outDir, 'items');
  ensureDir(avatarsDir);
  ensureDir(itemsDir);

  // Generate unique customer avatars with 4 expressions each
  const seenDna = new Set();
  const avatars = [];
  let seedCursor = 202601;

  for (let i = 0; i < avatarCount; i++) {
    let cfg;
    let dna;
    let usedSeed = seedCursor;
    let guard = 0;
    do {
      usedSeed = seedCursor++;
      const mode = i % 6 === 5 ? 'fantasy' : 'natural';
      cfg = Composer.randomize(mode, null, null, usedSeed);
      dna = Composer.encodeDNA(cfg);
      guard++;
    } while (seenDna.has(dna) && guard < 100);
    seenDna.add(dna);

    const num = String(i + 1).padStart(2, '0');
    const id = `cust_${num}`;
    const files = {};

    exprs.forEach((expr) => {
      const { grid } = Composer.compose(cfg, {
        transparentBg: true,
        outline: true,
        expression: expr
      });
      const filename = `${id}_${expr}.png`;
      writePNG(path.join(avatarsDir, filename), grid, scale);
      files[expr] = `res://assets/avatars/${filename}`;
    });

    avatars.push({
      id,
      seed: usedSeed,
      dna,
      archetypeHint: ARCHETYPE_HINTS[i % ARCHETYPE_HINTS.length],
      files
    });
  }

  // Shopkeeper portrait (warm friendly default look)
  const shopCfg = Object.assign(Composer.createDefaultConfig(), {
    headShape: 0,
    skinColor: 2,
    eyes: 0,
    eyeColor: 0,
    eyebrows: 0,
    nose: 1,
    mouth: 0,
    frontHair: 3,
    hairColor: 1,
    beard: 2,
    mustache: 1,
    glasses: 1,
    glassesColor: 2,
    clothes: 1,
    clothesColor: 3,
    accentColor: 0
  });
  const shopkeeper = {};
  ['neutral', 'happy'].forEach((expr) => {
    const { grid } = Composer.compose(shopCfg, {
      transparentBg: true,
      outline: true,
      expression: expr
    });
    const filename = `shopkeeper_${expr}.png`;
    writePNG(path.join(avatarsDir, filename), grid, scale);
    shopkeeper[expr] = `res://assets/avatars/${filename}`;
  });

  const avatarsManifest = {
    generator: 'pixel-avatar-forge',
    version: '2.0.0',
    size: 48,
    scale,
    expressions: exprs,
    avatars,
    shopkeeper
  };
  fs.writeFileSync(
    path.join(avatarsDir, 'manifest.json'),
    JSON.stringify(avatarsManifest, null, 2),
    'utf8'
  );

  // Generate all 24 items (transparent bg + crisp outline)
  const items = [];
  ItemForge.ITEMS.forEach((def) => {
    const grid = ItemForge.renderItem(def.id, {
      outline: true,
      condition: 100,
      rarity: 'common'
    });
    const filename = `${def.id}.png`;
    writePNG(path.join(itemsDir, filename), grid, scale);
    items.push({
      id: def.id,
      category: def.category,
      name: def.name,
      file: `res://assets/items/${filename}`
    });
  });

  const itemsManifest = {
    generator: 'pixel-avatar-forge',
    version: '2.0.0',
    size: 32,
    scale,
    items
  };
  fs.writeFileSync(
    path.join(itemsDir, 'manifest.json'),
    JSON.stringify(itemsManifest, null, 2),
    'utf8'
  );

  const totalAvatarPngs = avatars.length * exprs.length + Object.keys(shopkeeper).length;
  console.log(`Godot pack exported to ${outDir}`);
  console.log(`  Avatars: ${avatars.length} customers x ${exprs.length} exprs + shopkeeper (2) = ${totalAvatarPngs} PNGs (${48 * scale}x${48 * scale})`);
  console.log(`  Items:   ${items.length} PNGs (${32 * scale}x${32 * scale})`);
}

function cmdUiPack(flags) {
  const outDir = path.resolve(flags['out-dir'] || './ui-kit');
  const scale = Math.max(1, Math.min(6, Number(flags.scale) || 2));
  const framesDir = outDir;
  const iconsDir = path.join(outDir, 'icons');
  ensureDir(framesDir);
  ensureDir(iconsDir);

  const frames = {};
  UI_FRAME_IDS.forEach((id) => {
    const grid = UIForge.renderUIFrame(id);
    const filename = `${id}.png`;
    writePNG(path.join(framesDir, filename), grid, scale);
    frames[id] = Object.assign(UIForge.getUIFrameMeta(id, scale), { file: filename });
  });

  const icons = {};
  UI_ICON_IDS.forEach((id) => {
    const grid = UIForge.renderUIIcon(id, { outline: true });
    const filename = `${id}.png`;
    writePNG(path.join(iconsDir, filename), grid, scale);
    icons[id] = { file: `icons/${filename}`, size: 16 * scale };
  });

  fs.writeFileSync(
    path.join(outDir, 'manifest.json'),
    JSON.stringify({
      generator: 'pixel-avatar-forge',
      version: '2.1.0',
      scale,
      frames,
      icons
    }, null, 2),
    'utf8'
  );
  console.log(`Exported UI kit to ${outDir}: ${UI_FRAME_IDS.length} 9-slice frames + ${UI_ICON_IDS.length} icons (scale ${scale}x)`);
}

function cmdSurfaces(flags) {
  const outDir = path.resolve(flags['out-dir'] || './surfaces');
  const scale = Math.max(1, Math.min(4, Number(flags.scale) || 1));
  ensureDir(outDir);

  const surfaces = {};
  SURFACE_IDS.forEach((id) => {
    const grid = SurfaceForge.renderSurface(id);
    const filename = `${id}.png`;
    writePNG(path.join(outDir, filename), grid, scale);
    surfaces[id] = {
      file: filename,
      width: grid.width * scale,
      height: grid.height * scale
    };
  });

  fs.writeFileSync(
    path.join(outDir, 'manifest.json'),
    JSON.stringify({
      generator: 'pixel-avatar-forge',
      version: '2.1.0',
      scale,
      surfaces
    }, null, 2),
    'utf8'
  );
  console.log(`Exported ${SURFACE_IDS.length} surface textures to ${outDir} (scale ${scale}x)`);
}

function cmdServe(flags) {
  const port = Number(flags.port) || 4173;
  const rootDir = path.resolve(__dirname, '..');

  const server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];
    const relPath = reqUrl === '/' ? 'index.html' : reqUrl.replace(/^\/+/, '');
    const filePath = path.resolve(rootDir, relPath);

    // Prevent directory traversal outside studio root
    if (!filePath.startsWith(rootDir + path.sep) && filePath !== rootDir) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
        res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Pixel Avatar Forge Studio running at http://127.0.0.1:${port}/`);
  });
}

function main() {
  const { cmd, flags } = parseArgs(process.argv);
  switch (cmd) {
    case 'avatar': return cmdAvatar(flags);
    case 'expressions': return cmdExpressions(flags);
    case 'batch': return cmdBatch(flags);
    case 'item': return cmdItem(flags);
    case 'ui-pack': return cmdUiPack(flags);
    case 'surfaces': return cmdSurfaces(flags);
    case 'godot-pack': return cmdGodotPack(flags);
    case 'serve': return cmdServe(flags);
    case 'help':
    case '--help':
    case '-h':
      return printHelp();
    default:
      console.error(`Unknown command: "${cmd}"`);
      printHelp();
      process.exit(1);
  }
}

main();
