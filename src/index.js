'use strict';

// Load browser/UMD modules into globalThis.PixelForge in exact dependency order.
require('../js/png-encoder.js');
require('../js/palettes.js');
require('../js/pixel-grid.js');
require('../js/traits-base.js');
require('../js/traits-face.js');
require('../js/traits-hair-acc.js');
require('../js/composer.js');
require('../js/item-forge.js');

const PF = globalThis.PixelForge;

module.exports = {
  PixelForge: PF,
  PNGEncoder: PF.PNGEncoder,
  PixelGrid: PF.PixelGrid,
  Palettes: PF.Palettes,
  Traits: PF.Traits,
  Composer: PF.Composer,
  ItemForge: PF.ItemForge,
  EXPRESSIONS: PF.Composer.EXPRESSIONS,
  ITEM_IDS: PF.ItemForge.ITEM_IDS,
  composeAvatar(config, opts) {
    return PF.Composer.compose(config || PF.Composer.createDefaultConfig(), opts);
  },
  randomizeAvatar(mode, seed, locks, currentConfig) {
    return PF.Composer.randomize(mode || 'natural', currentConfig || null, locks || null, seed);
  },
  renderItem(id, opts) {
    return PF.ItemForge.renderItem(id, opts);
  },
  generateBatchSheet(count, mode, scale, opts) {
    return PF.Composer.generateBatchSheet(count, mode, scale, opts);
  },
  generateItemsSheet(opts) {
    return PF.ItemForge.generateItemsSheet(opts);
  }
};
