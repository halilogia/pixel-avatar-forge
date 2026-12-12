(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  function makeRamp(name, hexes, fantasy) {
    return {
      name,
      d0: hexes[0],
      d1: hexes[1],
      base: hexes[2],
      l1: hexes[3],
      l2: hexes[4],
      fantasy: Boolean(fantasy)
    };
  }

  const Palettes = {
    skin: [
      makeRamp('Porselen', ['#6b3e35', '#c88c74', '#f2baa0', '#fcd5c2', '#ffece2'], false),
      makeRamp('Açık Buğday', ['#63392e', '#b97c5e', '#e4a786', '#f4c3a6', '#fce0cf'], false),
      makeRamp('Sıcak Buğday', ['#583024', '#a46848', '#cf916c', '#e3ae8c', '#f4cdb3'], false),
      makeRamp('Zeytin', ['#4f2c1f', '#8e573b', '#b97e59', '#cfa07d', '#e4bfa1'], false),
      makeRamp('Bronz', ['#422319', '#73412b', '#995f42', '#b37b5d', '#cc997d'], false),
      makeRamp('Koyu Kahve', ['#2c150f', '#4e281b', '#6d3c2b', '#875441', '#a3715d'], false),
      makeRamp('Elf Soluk', ['#4e4866', '#9890b0', '#cbc4de', '#e2dcf0', '#f5f2fc'], true),
      makeRamp('Ork Yeşili', ['#253d28', '#4b734a', '#739e68', '#98bf88', '#bfe0af'], true),
      makeRamp('Alacakaranlık', ['#3c2652', '#6b4988', '#9571b5', '#b494cf', '#d6bee8'], true),
      makeRamp('Buz Mavisi', ['#27435e', '#527c9e', '#82aed1', '#a8cde8', '#d2ebfc'], true)
    ],

    hair: [
      makeRamp('Kuzgun Siyah', ['#11121a', '#1d202e', '#2d3245', '#464d66', '#697291'], false),
      makeRamp('Koyu Kahve', ['#1f1310', '#36211c', '#52342c', '#6e493e', '#8f6558'], false),
      makeRamp('Kestane', ['#2b1611', '#4d281e', '#733e2f', '#945643', '#b5745e'], false),
      makeRamp('Kızıl Bakır', ['#38130d', '#6b2517', '#9c3c22', '#c25734', '#e07a52'], false),
      makeRamp('Turuncu', ['#4a1b0a', '#8c3711', '#c7591a', '#e67d35', '#f7a663'], false),
      makeRamp('Bal Sarısı', ['#4d3312', '#8a6022', '#bd8e3a', '#deb55b', '#f5d98e'], false),
      makeRamp('Platin', ['#5c5247', '#96897a', '#c9beae', '#e6dfd3', '#faf6ee'], false),
      makeRamp('Gümüş Beyaz', ['#3e4454', '#747d94', '#a8b2c7', '#cfd7e6', '#eef3fa'], false),
      makeRamp('Yakut Kırmızı', ['#3d0c18', '#78172b', '#b5263e', '#db465c', '#f57889'], true),
      makeRamp('Sakura Pembe', ['#571c3a', '#963865', '#cf6192', '#eb8db6', '#fcc0da'], true),
      makeRamp('Kobalt Mavi', ['#121d4a', '#213a85', '#3460bd', '#5587e0', '#8bb5f7'], true),
      makeRamp('Zümrüt Yeşil', ['#0d3626', '#196644', '#2a9660', '#49bd7f', '#82e0ab'], true),
      makeRamp('Mor', ['#281247', '#4b2382', '#723bb8', '#9861db', '#be94f5'], true),
      makeRamp('Turkuaz', ['#0e383d', '#196970', '#299ea3', '#4ec9c9', '#8cebe6'], true)
    ],

    eyes: [
      makeRamp('Koyu Kahve', ['#170e0c', '#2e1d18', '#4d3128', '#6e493d', '#ffffff'], false),
      makeRamp('Ela', ['#1a1a0e', '#383b1c', '#63662d', '#8c8c42', '#ffffff'], false),
      makeRamp('Kehribar', ['#331a08', '#6e3a10', '#ab611b', '#d98c2b', '#ffffff'], false),
      makeRamp('Zümrüt', ['#0d261a', '#1b5236', '#2e8555', '#4cb87a', '#ffffff'], false),
      makeRamp('Gök Mavi', ['#10223d', '#1f497d', '#3375bf', '#5ca1eb', '#ffffff'], false),
      makeRamp('Menekşe', ['#22123d', '#442678', '#6d41b3', '#966be0', '#ffffff'], true),
      makeRamp('Yakut', ['#360912', '#701224', '#b02139', '#e3445c', '#ffffff'], true),
      makeRamp('Altın', ['#382607', '#755310', '#b8881f', '#ebbc38', '#ffffff'], true)
    ],

    clothes: [
      makeRamp('Antrasit', ['#14161f', '#252938', '#3a4054', '#545c75', '#737c99'], false),
      makeRamp('Lacivert', ['#101830', '#1c2b54', '#2c4480', '#4260ab', '#6182cf'], false),
      makeRamp('Bordo', ['#2e0d16', '#591828', '#87283d', '#ad3e55', '#cf5f76'], false),
      makeRamp('Orman Yeşili', ['#0f261b', '#1c4732', '#2d6b4c', '#438f68', '#63b389'], false),
      makeRamp('Hardal', ['#3b270b', '#704c17', '#a67426', '#cc963d', '#e8b964'], false),
      makeRamp('Krem', ['#544a3f', '#8c7e6d', '#bfb19d', '#ded3c3', '#f5efe6'], false),
      makeRamp('Erik Moru', ['#241130', '#442159', '#673685', '#8750a8', '#a974c9'], false),
      makeRamp('Petrol', ['#0d292e', '#184b54', '#26707a', '#3b959e', '#5cb8bf'], false),
      makeRamp('Kiremit', ['#3b1710', '#6e2d1e', '#a34832', '#c7664c', '#e38970'], false),
      makeRamp('Haki', ['#242916', '#434d28', '#65733e', '#869659', '#a9b879'], false),
      makeRamp('Kobalt', ['#11224d', '#1e3e8a', '#2e5ec4', '#4a7fe3', '#75a3f5'], true),
      makeRamp('Gül Kurusu', ['#421928', '#752e48', '#ab496c', '#cc6b8d', '#e892b0'], true)
    ],

    accent: [
      makeRamp('Altın', ['#4f3208', '#8f5d12', '#cf9023', '#f0ba46', '#fae089'], false),
      makeRamp('Yakut', ['#420b15', '#801629', '#bf2640', '#e64c64', '#ff8597'], false),
      makeRamp('Sakura', ['#591c37', '#993560', '#d65c8f', '#f28bb5', '#ffc2db'], false),
      makeRamp('Gök Mavisi', ['#122e4d', '#21588f', '#3687cf', '#61b2f2', '#9cd7ff'], false),
      makeRamp('Nane', ['#103b2c', '#1e7054', '#33a67c', '#5bd4a4', '#9bf2cd'], false),
      makeRamp('İnci', ['#484e5e', '#7b8499', '#b0b9cc', '#d7dfed', '#f5f8ff'], false),
      makeRamp('Mercan', ['#521d12', '#943824', '#d45a3d', '#f28061', '#ffb099'], false),
      makeRamp('Lavanta', ['#2d194d', '#54318a', '#7e52c2', '#a67de6', '#cfaeff'], false),
      makeRamp('Gümüş', ['#2e3440', '#545e70', '#838fa3', '#aeb8c9', '#dce3ed'], false),
      makeRamp('Neon Camgöbeği', ['#0b3640', '#136b78', '#1ea8b8', '#45e0eb', '#9efaff'], true)
    ],

    glasses: [
      makeRamp('Siyah Kemik', ['#0a0b10', '#161821', '#252936', '#3d4357', '#737d99'], false),
      makeRamp('Kaplumbağa Kabuğu', ['#29130a', '#522714', '#804122', '#ad6239', '#d48d5f'], false),
      makeRamp('Altın Çerçeve', ['#472d08', '#825512', '#bf8424', '#e3ad42', '#fae08c'], false),
      makeRamp('Gümüş Çerçeve', ['#2c323d', '#545e70', '#8692a6', '#b5c0d1', '#e8eef7'], false),
      makeRamp('Rose Gold', ['#4a2422', '#82433e', '#ba6961', '#de938b', '#f7c5be'], false),
      makeRamp('Siber Camgöbeği', ['#0a2e38', '#125c6b', '#1fa1b5', '#47dce8', '#a8f9ff'], true)
    ],

    bg: [
      makeRamp('Gece Yarısı', ['#0d101c', '#151a2e', '#1f2742', '#2d395c', '#455785'], false),
      makeRamp('Sıcak Krem', ['#9e8970', '#bfa98e', '#dfd0ba', '#efe5d5', '#faf5ec'], false),
      makeRamp('Alacakaranlık', ['#1a1026', '#2b1b40', '#412a5e', '#5d3f82', '#835eb0'], false),
      makeRamp('Adaçayı', ['#1e2e24', '#2e4737', '#446650', '#61876d', '#87ad92'], false),
      makeRamp('Gökyüzü', ['#1e3e66', '#2e5d94', '#4782c2', '#6fa8e3', '#a3cff7'], false),
      makeRamp('Gün Batımı', ['#361526', '#63243b', '#963b4d', '#c75c58', '#ed8f72'], false),
      makeRamp('Arduvaz', ['#191d24', '#262c36', '#363e4d', '#4c576b', '#6c7991'], false),
      makeRamp('Siber Karanlık', ['#080b12', '#0f1724', '#162738', '#1f455c', '#297a96'], true),
      makeRamp('Sakura Sisi', ['#4a2638', '#733e58', '#9e5c7c', '#c785a5', '#ebb7d0'], false),
      makeRamp('Stüdyo Koyu', ['#121216', '#1c1c24', '#282833', '#383847', '#4f4f63'], false)
    ]
  };

  function rampMap(ramp, keys) {
    const k = keys || ['0', '1', '2', '3', '4'];
    const map = {};
    map[k[0]] = ramp.d0;
    map[k[1]] = ramp.d1;
    map[k[2]] = ramp.base;
    map[k[3]] = ramp.l1;
    map[k[4]] = ramp.l2;
    return map;
  }

  PixelForge.Palettes = Palettes;
  PixelForge.rampMap = rampMap;
})(typeof window !== 'undefined' ? window : globalThis);
