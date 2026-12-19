(function () {
  'use strict';

  const PF = window.PixelForge;
  const Composer = PF.Composer;
  const Traits = PF.Traits;
  const Palettes = PF.Palettes;

  const state = {
    config: Composer.createDefaultConfig(),
    locks: {},
    activeCategory: 'face',
    transparentBg: false,
    outline: true,
    expression: 'neutral',
    showGrid: false,
    batchResult: null
  };

  const CATEGORIES = {
    face: [
      { key: 'headShape', label: 'Yüz Şekli', list: 'headShapes', paletteKey: 'skinColor', paletteList: 'skin', paletteLabel: 'Ten Rengi' },
      { key: 'eyes', label: 'Gözler', list: 'eyes', paletteKey: 'eyeColor', paletteList: 'eyes', paletteLabel: 'Göz Rengi' },
      { key: 'eyebrows', label: 'Kaşlar', list: 'eyebrows' },
      { key: 'nose', label: 'Burun', list: 'noses' },
      { key: 'mouth', label: 'Ağız', list: 'mouths' },
      { key: 'faceDetails', label: 'Yüz Detayı (Allık / Çil / Yara)', list: 'faceDetails' }
    ],
    hair: [
      { key: 'frontHair', label: 'Ön Saç / Kakül', list: 'frontHair', paletteKey: 'hairColor', paletteList: 'hair', paletteLabel: 'Saç Rengi' },
      { key: 'backHair', label: 'Arka Saç / Uzunluk', list: 'backHair' }
    ],
    facialHair: [
      { key: 'beard', label: 'Sakal', list: 'beards', paletteKey: 'beardColor', paletteList: 'hair', paletteLabel: 'Sakal / Bıyık Rengi', syncBeardToggle: true },
      { key: 'mustache', label: 'Bıyık', list: 'mustaches' }
    ],
    accessories: [
      { key: 'hairAccessory', label: 'Toka & Saç Bandı', list: 'hairAccessories', paletteKey: 'accentColor', paletteList: 'accent', paletteLabel: 'Aksesuar Rengi' },
      { key: 'glasses', label: 'Gözlük', list: 'glasses', paletteKey: 'glassesColor', paletteList: 'glasses', paletteLabel: 'Çerçeve Rengi' },
      { key: 'earAccessory', label: 'Küpe & Kulaklık', list: 'earAccessories' },
      { key: 'headwear', label: 'Şapka & Taç', list: 'headwear' }
    ],
    clothes: [
      { key: 'clothes', label: 'Kıyafet', list: 'clothes', paletteKey: 'clothesColor', paletteList: 'clothes', paletteLabel: 'Kıyafet Rengi' }
    ],
    background: [
      { key: 'background', label: 'Arka Plan Deseni', list: 'backgrounds', paletteKey: 'bgColor', paletteList: 'bg', paletteLabel: 'Arka Plan Paleti' }
    ]
  };

  // DOM Elements
  const previewCanvas = document.getElementById('previewCanvas');
  const gridOverlay = document.getElementById('gridOverlay');
  const dnaInput = document.getElementById('dnaInput');
  const expressionSelect = document.getElementById('expressionSelect');
  const seedInput = document.getElementById('seedInput');
  const comboCountEl = document.getElementById('comboCount');
  const layerStackList = document.getElementById('layerStackList');
  const inspectorContent = document.getElementById('inspectorContent');
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 2200);
  }

  function formatBigCount(big) {
    const num = Number(big);
    if (num >= 1e12) return (num / 1e12).toFixed(1) + ' Trilyon+';
    if (num >= 1e9) return (num / 1e9).toFixed(1) + ' Milyar+';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + ' Milyon+';
    return big.toLocaleString('tr-TR');
  }

  function drawGridOverlay() {
    const ctx = gridOverlay.getContext('2d');
    ctx.clearRect(0, 0, 384, 384);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    const step = 384 / 48;
    ctx.beginPath();
    for (let i = 1; i < 48; i++) {
      const pos = Math.floor(i * step) + 0.5;
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, 384);
      ctx.moveTo(0, pos);
      ctx.lineTo(384, pos);
    }
    ctx.stroke();
  }

  function renderMain() {
    const { grid, activeLayers } = Composer.compose(state.config, {
      transparentBg: state.transparentBg,
      outline: state.outline,
      expression: state.expression
    });
    grid.renderToCanvas(previewCanvas, 8);
    dnaInput.value = Composer.encodeDNA(state.config);

    // Update Paper Doll layer stack list
    layerStackList.innerHTML = '';
    for (let i = activeLayers.length - 1; i >= 0; i--) {
      const l = activeLayers[i];
      const li = document.createElement('li');
      li.innerHTML = `<span>${l.label}</span><strong>${l.traitName}</strong>`;
      layerStackList.appendChild(li);
    }
  }

  /**
   * Align the editor state (and the controls that show it) with the drawing
   * options a batch card was generated with, so the portrait the user opens is
   * the portrait they clicked.
   */
  function applyDrawOptions(options) {
    if (!options) return;
    const expr = options.expression;
    if (expr && Composer.EXPRESSIONS.includes(expr)) {
      state.expression = expr;
      if (expressionSelect) expressionSelect.value = expr;
    }
    if (typeof options.transparentBg === 'boolean') {
      state.transparentBg = options.transparentBg;
      const toggle = document.getElementById('toggleTransparent');
      if (toggle) toggle.checked = state.transparentBg;
    }
    if (typeof options.outline === 'boolean') {
      state.outline = options.outline;
      const toggle = document.getElementById('toggleOutline');
      if (toggle) toggle.checked = state.outline;
    }
  }

  function renderInspector() {
    const groups = CATEGORIES[state.activeCategory] || [];
    inspectorContent.innerHTML = '';

    groups.forEach((group) => {
      const box = document.createElement('div');
      box.className = 'trait-group';

      // Header with Lock Button
      const header = document.createElement('div');
      header.className = 'trait-group-header';
      const title = document.createElement('div');
      title.className = 'trait-group-title';
      title.textContent = group.label;

      const lockBtn = document.createElement('button');
      lockBtn.className = 'lock-btn' + (state.locks[group.key] ? ' locked' : '');
      lockBtn.textContent = state.locks[group.key] ? 'Kilitli' : 'Kilitle';
      lockBtn.addEventListener('click', () => {
        state.locks[group.key] = !state.locks[group.key];
        if (group.paletteKey) {
          state.locks[group.paletteKey] = state.locks[group.key];
        }
        renderInspector();
      });

      header.appendChild(title);
      header.appendChild(lockBtn);
      box.appendChild(header);

      // Palette Swatches if applicable
      if (group.paletteKey) {
        const palRow = document.createElement('div');
        palRow.className = 'palette-row';

        const swatches = document.createElement('div');
        swatches.className = 'swatches';
        const palList = Palettes[group.paletteList] || [];
        palList.forEach((ramp, idx) => {
          const sw = document.createElement('button');
          sw.className = 'swatch' + (state.config[group.paletteKey] === idx ? ' active' : '');
          sw.style.background = ramp.base;
          sw.title = ramp.name;
          sw.addEventListener('click', () => {
            state.config[group.paletteKey] = idx;
            if (group.paletteKey === 'hairColor' && state.config.syncBeardColor) {
              state.config.beardColor = idx;
            }
            renderMain();
            renderInspector();
          });
          swatches.appendChild(sw);
        });
        palRow.appendChild(swatches);

        if (group.syncBeardToggle) {
          const syncLabel = document.createElement('label');
          syncLabel.className = 'toggle-chip';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = state.config.syncBeardColor;
          cb.addEventListener('change', () => {
            state.config.syncBeardColor = cb.checked;
            if (cb.checked) state.config.beardColor = state.config.hairColor;
            renderMain();
            renderInspector();
          });
          const span = document.createElement('span');
          span.textContent = 'Saç rengiyle eşitle';
          syncLabel.appendChild(cb);
          syncLabel.appendChild(span);
          palRow.appendChild(syncLabel);
        }

        box.appendChild(palRow);
      }

      // Live Mini-Thumbnail Grid
      const thumbGrid = document.createElement('div');
      thumbGrid.className = 'thumb-grid';
      const list = Traits[group.list] || [];

      list.forEach((trait, idx) => {
        const card = document.createElement('button');
        card.className = 'thumb-card' + (state.config[group.key] === idx ? ' active' : '');
        const miniCanvas = document.createElement('canvas');
        miniCanvas.width = 48;
        miniCanvas.height = 48;

        const previewCfg = Object.assign({}, state.config, { [group.key]: idx });
        const { grid } = Composer.compose(previewCfg, {
          transparentBg: group.key !== 'background' && state.transparentBg,
          outline: state.outline,
          expression: state.expression
        });
        grid.renderToCanvas(miniCanvas, 1);

        const lbl = document.createElement('span');
        lbl.className = 'thumb-label';
        lbl.textContent = trait.name;

        card.appendChild(miniCanvas);
        card.appendChild(lbl);
        card.addEventListener('click', () => {
          state.config[group.key] = idx;
          renderMain();
          renderInspector();
        });
        thumbGrid.appendChild(card);
      });

      box.appendChild(thumbGrid);
      inspectorContent.appendChild(box);
    });
  }

  function downloadBlob(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Event Bindings
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const view = tab.dataset.view;
      document.getElementById('editorView').classList.toggle('hidden', view !== 'editor');
      document.getElementById('batchView').classList.toggle('hidden', view !== 'batch');
    });
  });

  document.querySelectorAll('.cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeCategory = tab.dataset.cat;
      renderInspector();
    });
  });

  document.getElementById('toggleGrid').addEventListener('change', (e) => {
    state.showGrid = e.target.checked;
    gridOverlay.classList.toggle('hidden', !state.showGrid);
  });

  document.getElementById('toggleTransparent').addEventListener('change', (e) => {
    state.transparentBg = e.target.checked;
    renderMain();
    renderInspector();
  });

  document.getElementById('toggleOutline').addEventListener('change', (e) => {
    state.outline = e.target.checked;
    renderMain();
    renderInspector();
  });

  if (expressionSelect) {
    expressionSelect.addEventListener('change', (e) => {
      state.expression = e.target.value || 'neutral';
      renderMain();
      renderInspector();
    });
  }

  const btnApplySeed = document.getElementById('btnApplySeed');
  if (btnApplySeed && seedInput) {
    btnApplySeed.addEventListener('click', () => {
      const raw = seedInput.value.trim();
      const seed = raw === '' ? Date.now() & 0x7fffffff : Number(raw);
      if (Number.isNaN(seed)) {
        showToast('Geçersiz seed sayısı!');
        return;
      }
      seedInput.value = String(seed);
      state.config = Composer.randomize('natural', state.config, state.locks, seed);
      renderMain();
      renderInspector();
      showToast(`Seed #${seed} uygulandı.`);
    });
  }

  document.getElementById('btnRandNatural').addEventListener('click', () => {
    state.config = Composer.randomize('natural', state.config, state.locks);
    renderMain();
    renderInspector();
  });

  document.getElementById('btnRandFull').addEventListener('click', () => {
    state.config = Composer.randomize('full', state.config, state.locks);
    renderMain();
    renderInspector();
  });

  document.getElementById('btnRandFantasy').addEventListener('click', () => {
    state.config = Composer.randomize('fantasy', state.config, state.locks);
    renderMain();
    renderInspector();
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    state.config = Composer.createDefaultConfig();
    state.locks = {};
    renderMain();
    renderInspector();
    showToast('Varsayılan karaktere sıfırlandı.');
  });

  document.querySelectorAll('[data-export-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = Number(btn.dataset.exportScale) || 8;
      const { grid } = Composer.compose(state.config, {
        transparentBg: state.transparentBg,
        outline: state.outline,
        expression: state.expression
      });
      const url = grid.toDataURL(scale);
      downloadBlob(url, `pixel-avatar-${scale}x.png`);
      showToast(`PNG (${48 * scale}×${48 * scale}) indirildi.`);
    });
  });

  document.getElementById('btnCopyDna').addEventListener('click', () => {
    PF.Clipboard.copyText(dnaInput.value, {
      // execCommand('copy') needs the text selected first.
      beforeFallback: () => {
        dnaInput.focus();
        dnaInput.select();
      }
    }).then((result) => {
      if (result.ok) {
        showToast(
          result.method === 'clipboard' ? 'DNA kodu panoya kopyalandı.' : 'DNA kodu kopyalandı.'
        );
        return;
      }
      // Neither the Clipboard API nor the legacy path worked: keep the DNA
      // selected and ask the user to copy it by hand instead of lying.
      dnaInput.focus();
      dnaInput.select();
      showToast('Kopyalama başarısız — DNA seçildi, Ctrl+C ile elle kopyalayın.');
    });
  });

  document.getElementById('btnApplyDna').addEventListener('click', () => {
    const parsed = Composer.decodeDNA(dnaInput.value);
    if (!parsed) {
      showToast('Geçersiz DNA kodu!');
      return;
    }
    state.config = parsed;
    renderMain();
    renderInspector();
    showToast('DNA kodu uygulandı.');
  });

  // Batch Generation
  document.getElementById('btnGenerateBatch').addEventListener('click', () => {
    const count = Number(document.getElementById('batchCount').value) || 24;
    const mode = document.getElementById('batchMode').value || 'natural';
    const scale = Number(document.getElementById('batchScale').value) || 2;

    const result = Composer.generateBatchSheet(count, mode, scale, {
      transparentBg: state.transparentBg,
      outline: state.outline,
      expression: state.expression
    });
    state.batchResult = result;

    // Snapshot of what the sheet was actually drawn with. Cards and the editor
    // hand-off both reuse it, so a later toggle can't desync them.
    const drawOptions = result.options || {
      transparentBg: state.transparentBg,
      outline: state.outline,
      expression: state.expression
    };

    const gridEl = document.getElementById('batchGrid');
    gridEl.innerHTML = '';

    result.configs.forEach((item, idx) => {
      const card = document.createElement('button');
      card.className = 'batch-card';
      const c = document.createElement('canvas');
      const { grid } = Composer.compose(item.cfg, drawOptions);
      grid.renderToCanvas(c, 2);

      const label = document.createElement('span');
      label.textContent = `#${idx + 1}`;
      card.appendChild(c);
      card.appendChild(label);
      card.addEventListener('click', () => {
        state.config = item.cfg;
        applyDrawOptions(drawOptions);
        renderMain();
        renderInspector();
        document.querySelector('.mode-tab[data-view="editor"]').click();
        showToast(`#${idx + 1} Editöre yüklendi.`);
      });
      gridEl.appendChild(card);
    });

    document.getElementById('btnDownloadSheet').disabled = false;
    document.getElementById('btnDownloadMeta').disabled = false;
    showToast(`${result.configs.length} benzersiz karakter üretildi.`);
  });

  document.getElementById('btnDownloadSheet').addEventListener('click', () => {
    if (!state.batchResult) return;
    downloadBlob(state.batchResult.canvas.toDataURL('image/png'), 'pixel-avatars-sheet.png');
  });

  document.getElementById('btnDownloadMeta').addEventListener('click', () => {
    if (!state.batchResult) return;
    const blob = new Blob([state.batchResult.metadataJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadBlob(url, 'pixel-avatars-metadata.json');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Init
  comboCountEl.textContent = formatBigCount(Composer.countCombinations());
  drawGridOverlay();
  renderMain();
  renderInspector();
})();
