'use strict';

// Load browser/UMD modules into globalThis.PixelForge in exact dependency order.
require('../js/png-encoder.js');
require('../js/palettes.js');
require('../js/pixel-grid.js');
require('../js/traits-base.js');
require('../js/traits-face.js');
require('../js/traits-hair-acc.js');
require('../js/composer.js');
require('../js/clipboard.js');
require('../js/item-forge.js');
require('../js/ui-forge.js');
require('../js/surface-forge.js');

const PF = globalThis.PixelForge;

module.exports = {
  PixelForge: PF,
  PNGEncoder: PF.PNGEncoder,
  PixelGrid: PF.PixelGrid,
  Palettes: PF.Palettes,
  Traits: PF.Traits,
  Composer: PF.Composer,
  Clipboard: PF.Clipboard,
  ItemForge: PF.ItemForge,
  UIForge: PF.UIForge,
  SurfaceForge: PF.SurfaceForge,
  EXPRESSIONS: PF.Composer.EXPRESSIONS,
  ITEM_IDS: PF.ItemForge.ITEM_IDS,
  UI_FRAME_IDS: PF.UIForge.UI_FRAME_IDS,
  UI_ICON_IDS: PF.UIForge.UI_ICON_IDS,
  SURFACE_IDS: PF.SurfaceForge.SURFACE_IDS,
  composeAvatar(config, opts) {
    return PF.Composer.compose(config || PF.Composer.createDefaultConfig(), opts);
  },
  randomizeAvatar(mode, seed, locks, currentConfig) {
    return PF.Composer.randomize(mode || 'natural', currentConfig || null, locks || null, seed);
  },
  renderItem(id, opts) {
    return PF.ItemForge.renderItem(id, opts);
  },
  renderUIFrame(id, opts) {
    return PF.UIForge.renderUIFrame(id, opts);
  },
  renderUIIcon(id, opts) {
    return PF.UIForge.renderUIIcon(id, opts);
  },
  renderSurface(id) {
    return PF.SurfaceForge.renderSurface(id);
  },
  generateBatchSheet(count, mode, scale, opts) {
    return PF.Composer.generateBatchSheet(count, mode, scale, opts);
  },
  generateItemsSheet(opts) {
    return PF.ItemForge.generateItemsSheet(opts);
  }
};
