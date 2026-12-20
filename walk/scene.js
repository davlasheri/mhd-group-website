// Mtskheta house concept 06 - spec-driven three.js scene (r128).
// x = px (to the north-west), z = py (downhill, north-east), y = elevation - 552.3 (gate level).
(function () {
  const E0 = 552.3;
  function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function canvasTex(w, h, draw, srgb) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.encoding = THREE.sRGBEncoding; return t;
  }
  function noise(g, w, h, n, a, r, light) { for (let i = 0; i < n; i++) { const v = light ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } }
  function blotches(g, w, h, n, r, a) { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 40 + r() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, s); const v = r() > 0.5 ? 255 : 0; gr.addColorStop(0, `rgba(${v},${v},${v},${a * r()})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); } }
  function boardConcrete(base, seed, bump) {
    return canvasTex(1024, 1024, (g, w, h) => {
      const r = rnd(seed); const bh = h / 16;
      for (let i = 0; i < 16; i++) {
        const d = (r() - 0.5) * 14; const c = bump ? 150 + d * 2 : `rgb(${base[0] + d},${base[1] + d},${base[2] + d * 0.9})`;
        g.fillStyle = bump ? `rgb(${c},${c},${c})` : c; g.fillRect(0, i * bh, w, bh);
        for (let k = 0; k < 14; k++) { const y = i * bh + r() * bh; g.strokeStyle = bump ? 'rgba(90,90,90,.35)' : 'rgba(60,60,60,.07)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 90 + k) * 2.5 * r()); g.stroke(); }
        g.fillStyle = bump ? 'rgb(70,70,70)' : 'rgba(40,40,40,.16)'; g.fillRect(0, i * bh, w, 2);
      }
      if (!bump) blotches(g, w, h, 26, r, 0.07);
      noise(g, w, h, 9000, bump ? 0.25 : 0.06, r, false); noise(g, w, h, 5000, bump ? 0.2 : 0.05, r, true);
      for (let x = w / 8; x < w; x += w / 4) for (let y = h / 8; y < h; y += h / 4) { g.fillStyle = bump ? 'rgb(40,40,40)' : 'rgba(55,55,55,.5)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    }, !bump);
  }
  function solid(col, seed, amt, bl) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rnd(seed); if (bl) blotches(g, w, h, 8, r, bl); noise(g, w, h, 3000, amt, r, false); noise(g, w, h, 2000, amt, r, true); }, true); }
  function grass(seed) { return canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#5b6d40'; g.fillRect(0, 0, w, h); const r = rnd(seed); blotches(g, w, h, 60, r, 0.13); for (let i = 0; i < 90000; i++) { const t = r(); g.fillStyle = `rgba(${74 + t * 62},${92 + t * 50},${44 + t * 30},.5)`; g.fillRect(r() * w, r() * h, 1, 2 + r() * 4); } }, true); }
  function pavers(seed) {
    return canvasTex(512, 512, (g, w, h) => {
      const r = rnd(seed); g.fillStyle = '#86837b'; g.fillRect(0, 0, w, h); const cw = w / 2, ch = h / 4;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = i * cw - (j % 2) * cw / 2, d = (r() - 0.5) * 16; g.fillStyle = `rgb(${196 + d},${191 + d},${180 + d})`; g.fillRect(x + 1.5, j * ch + 1.5, cw - 3, ch - 3); }
      noise(g, w, h, 6000, 0.08, r, false);
    }, true);
  }
  function planks(seed, base, n, gap, vert) {
    return canvasTex(512, 512, (g, w, h) => {
      const r = rnd(seed); const ph = h / n; g.fillStyle = gap; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const off = r() * w;
        for (let k = -2; k < 3; k++) { const d = (r() - 0.5) * 13; g.fillStyle = `rgb(${base[0] + d},${base[1] + d * 0.9},${base[2] + d * 0.8})`; if (vert) g.fillRect(i * ph + 1, off + k * w / 2 + 1, ph - 1.5, w / 2 - 2); else g.fillRect(off + k * w / 2 + 1, i * ph + 1, w / 2 - 2, ph - 1.5); }
        for (let k = 0; k < 8; k++) { g.strokeStyle = 'rgba(60,40,20,.10)'; g.beginPath(); const y = i * ph + 2 + r() * (ph - 4); if (vert) { g.moveTo(y, 0); g.lineTo(y + (r() - 0.5) * 3, h); } else { g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 3); } g.stroke(); }
      }
      noise(g, w, h, 3000, 0.06, r, false);
    }, true);
  }
  function tiles(seed, col) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8f8d88'; g.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const d = (r() - 0.5) * 8; g.fillStyle = `rgb(${col[0] + d},${col[1] + d},${col[2] + d})`; g.fillRect(i * w / 2 + 1, j * h / 2 + 1, w / 2 - 2, h / 2 - 2); } noise(g, w, h, 1500, 0.05, r, false); }, true); }
  function leafTex(seed, cols) {
    const t = canvasTex(256, 256, (g, w, h) => {
      const r = rnd(seed); g.clearRect(0, 0, w, h);
      for (let i = 0; i < 150; i++) {
        const x = 22 + r() * (w - 44), y = 22 + r() * (h - 44), a = r() * Math.PI, l = 9 + r() * 9, c = cols[Math.floor(r() * cols.length)], d = (r() - 0.5) * 24;
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${c[0] + d},${c[1] + d},${c[2] + d * 0.6})`; g.beginPath(); g.ellipse(0, 0, l, l * 0.36, 0, 0, 7); g.fill(); g.restore();
      }
    }, true);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  }
  let _cube = {};
  function skyCube(dusk) {
    const key = dusk ? 'd' : 'n'; if (_cube[key]) return _cube[key]; const faces = [];
    const top = dusk ? '#22324d' : '#6f9cc8', hor = dusk ? '#e8b58c' : '#dbe6ec', gnd = dusk ? '#2a2c2a' : '#7c8468';
    for (let f = 0; f < 6; f++) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      if (f === 2) { g.fillStyle = top; g.fillRect(0, 0, 128, 128); } else if (f === 3) { g.fillStyle = gnd; g.fillRect(0, 0, 128, 128); }
      else { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, top); gr.addColorStop(0.48, hor); gr.addColorStop(0.53, gnd); gr.addColorStop(1, gnd); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
      faces.push(c);
    }
    const t = new THREE.CubeTexture(faces); t.needsUpdate = true; t.encoding = THREE.sRGBEncoding; _cube[key] = t; return t;
  }
  function scaleBoxUV(geo, w, h, d, tm) {
    const uv = geo.attributes.uv; const spans = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * spans[f][0] / tm, uv.getY(i) * spans[f][1] / tm); }
    uv.needsUpdate = true;
  }

  function panelConcrete(seed, bump) {
    return canvasTex(1024, 1024, (g, w, h) => {
      const r = rnd(seed); const nx = 2, ny = 3, pw = w / nx, ph = h / ny;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const d = (r() - 0.5) * 12; g.fillStyle = bump ? 'rgb(160,160,160)' : `rgb(${203 + d},${200 + d},${193 + d})`; g.fillRect(i * pw, j * ph, pw, ph);
        g.strokeStyle = bump ? 'rgb(60,60,60)' : 'rgba(70,68,64,.55)'; g.lineWidth = 3; g.strokeRect(i * pw + 1.5, j * ph + 1.5, pw - 3, ph - 3);
        [[0.14, 0.2], [0.86, 0.2], [0.14, 0.8], [0.86, 0.8]].forEach(q => { g.fillStyle = bump ? 'rgb(30,30,30)' : 'rgba(90,88,84,.75)'; g.beginPath(); g.arc(i * pw + q[0] * pw, j * ph + q[1] * ph, 9, 0, 7); g.fill(); });
      }
      if (!bump) blotches(g, w, h, 30, r, 0.05);
      noise(g, w, h, 9000, bump ? 0.2 : 0.05, r, false); noise(g, w, h, 5000, bump ? 0.15 : 0.04, r, true);
    }, !bump);
  }
  function brickTex(seed, bump) {
    return canvasTex(512, 512, (g, w, h) => {
      const r = rnd(seed); const rows = 12, bh = h / rows, bw = w / 4; g.fillStyle = bump ? 'rgb(70,70,70)' : '#b9b2a6'; g.fillRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) {
        const x = i * bw + (j % 2) * bw / 2, d = (r() - 0.5) * 34, e = (r() - 0.5) * 14;
        g.fillStyle = bump ? 'rgb(170,170,170)' : `rgb(${158 + d},${88 + d * 0.55 + e},${66 + d * 0.4})`; g.fillRect(x + 2, j * bh + 2, bw - 4, bh - 4);
      }
      noise(g, w, h, 5000, bump ? 0.2 : 0.09, r, false);
    }, !bump);
  }
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    TEX = {
      conc: boardConcrete([170, 167, 160], 7), concB: boardConcrete(0, 7, true), plinth: boardConcrete([140, 138, 132], 11), plinthB: boardConcrete(0, 11, true),
      pconc: panelConcrete(61), pconcB: panelConcrete(61, true), brick: brickTex(67), brickB: brickTex(67, true), rib: planks(51, [172, 169, 162], 12, '#8f8d87', true),
      grass: grass(5), pav: pavers(9), deck: planks(4, [158, 118, 82], 14, '#3a2a1c'), oak: planks(21, [196, 164, 122], 10, '#8a6a48'), tile: tiles(31, [205, 203, 198]),
      screed: solid('#9c9a95', 17, 0.12, 0.08), plaster: solid('#efece6', 23, 0.03), gravel: solid('#a8a59c', 29, 0.3), timb: planks(41, [92, 64, 44], 8, '#1e140e', true),
      leafOlive: leafTex(3, [[118, 134, 92], [96, 116, 78], [140, 150, 110], [84, 102, 66]]), leafDark: leafTex(5, [[44, 70, 40], [36, 58, 34], [58, 84, 48]]), leafGreen: leafTex(8, [[84, 120, 58], [70, 104, 50], [104, 136, 70]]), leafDry: leafTex(13, [[170, 160, 104], [150, 150, 96], [128, 140, 84]])
    };
    return TEX;
  }
  function materials(dusk) {
    const T = textures(); const S = (o) => new THREE.MeshStandardMaterial(o);
    const warm = new THREE.Color(0xffc27a).convertSRGBToLinear();
    const em = (k) => dusk ? { emissive: warm, emissiveIntensity: k } : {};
    const M = {
      conc: [S({ map: T.conc, bumpMap: T.concB, bumpScale: 0.012, roughness: 0.93 }), 2.4],
      plinth: [S({ map: T.plinth, bumpMap: T.plinthB, bumpScale: 0.012, roughness: 0.95 }), 2.4],
      plinthm: [S({ map: T.plinth, roughness: 0.95 }), 2.4],
      smooth: [S({ color: 0xa5a29b, roughness: 0.85 }), 1],
      pconc: [S({ map: T.pconc, bumpMap: T.pconcB, bumpScale: 0.01, roughness: 0.9 }), 2.4],
      brick: [S({ map: T.brick, bumpMap: T.brickB, bumpScale: 0.012, roughness: 0.95 }), 1.0],
      rib: [S({ map: T.rib, roughness: 0.95 }), 1.2],
      slabc: [S({ color: 0xc9c6bf, roughness: 0.9 }), 1],
      fin: [S({ color: 0x8a5b3a, roughness: 0.7 }), 1],
      water: [S({ color: 0x2c8fa6, roughness: 0.06, metalness: 0.35 }), 1],
      curtain: [S(Object.assign({ color: 0xe9dcc4, roughness: 1 }, em(0.55))), 1],
      white: [S({ color: 0xd2d0ca, roughness: 0.95 }), 1],
      tube: [S({ color: 0x3b3e44, roughness: 0.6, metalness: 0.3 }), 1],
      mglass: [S({ color: 0x4a6478, roughness: 0.2, metalness: 0.25 }), 1],
      plaster: [S(Object.assign({ map: T.plaster, roughness: 0.95 }, em(0.42))), 2],
      ceil: [S(Object.assign({ color: 0xf4f2ec, roughness: 0.95 }, em(0.75))), 1],
      oak: [S(Object.assign({ map: T.oak, roughness: 0.6 }, em(0.16))), 1.6],
      tile: [S(Object.assign({ map: T.tile, roughness: 0.5 }, em(0.16))), 1.2],
      stone: [S(Object.assign({ color: 0xd9d6cf, roughness: 0.35 }, em(0.14))), 1],
      screed: [S({ map: T.screed, roughness: 0.8 }), 3],
      gravel: [S({ map: T.gravel, roughness: 1 }), 1.5],
      timwall: [S({ color: 0x1d1714, roughness: 0.95 }), 1],
      frame: [S({ color: 0x161616, roughness: 0.45, metalness: 0.5 }), 1],
      grass: [S({ map: T.grass, roughness: 1 }), 6],
      pav: [S({ map: T.pav, roughness: 0.9 }), 2.4],
      deck: [S({ map: T.deck, roughness: 0.75 }), 2.0],
      pv: [S({ color: 0x232d44, roughness: 0.25, metalness: 0.4 }), 1],
      steel: [S({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.5 }), 1],
      alu: [S({ color: 0x4a4e52, roughness: 0.45, metalness: 0.45 }), 1],
      doorm: [S({ map: T.timb, roughness: 0.7 }), 1.0],
      wood: [S(Object.assign({ color: 0x9a7650, roughness: 0.6 }, em(0.1))), 1], cab: [S(Object.assign({ color: 0xe6e1d6, roughness: 0.7 }, em(0.25))), 1], shelf: [S({ color: 0xc9c2b4, roughness: 0.8 }), 1],
      kit: [S(Object.assign({ color: 0x3e4a48, roughness: 0.55 }, em(0.04))), 1], kit2: [S({ color: 0xd9d5cc, roughness: 0.6 }), 1],
      sofa: [S(Object.assign({ color: 0xb9b2a3, roughness: 0.95 }, em(0.1))), 1], sofa2: [S(Object.assign({ color: 0x8c5f44, roughness: 0.9 }, em(0.08))), 1],
      linen: [S(Object.assign({ color: 0xf1eee8, roughness: 0.95 }, em(0.2))), 1], pillow: [S(Object.assign({ color: 0xffffff, roughness: 0.95 }, em(0.2))), 1], throw: [S({ color: 0x7d8f86, roughness: 0.95 }), 1],
      rug: [S(Object.assign({ color: 0xcfc6b4, roughness: 1 }, em(0.12))), 1], chair: [S({ color: 0x2b2b2b, roughness: 0.7 }), 1], dark: [S({ color: 0x202020, roughness: 0.5 }), 1],
      san: [S({ color: 0xf5f5f3, roughness: 0.3 }), 1], mirror: [S({ color: 0xc8d4d8, roughness: 0.1, metalness: 0.6 }), 1],
      car: [S({ color: 0x8c9296, roughness: 0.3, metalness: 0.6 }), 1], carglass: [S({ color: 0x1b2226, roughness: 0.15, metalness: 0.5 }), 1], tyre: [S({ color: 0x151515, roughness: 0.9 }), 1],
      pot: [S({ color: 0x77736c, roughness: 0.9 }), 1], leafbox: [S({ color: 0x5f8048, roughness: 0.9 }), 1],
      figure: [S({ color: 0x4a4744, roughness: 0.9 }), 1],
      glass: [new THREE.MeshPhongMaterial({ color: dusk ? 0x0a0c0e : 0x070c10, specular: 0x8899aa, shininess: 180, envMap: skyCube(dusk), reflectivity: dusk ? 0.10 : 0.30, combine: THREE.AddOperation, transparent: true, opacity: dusk ? 0.12 : 0.40, depthWrite: false }), 1],
      rail: [new THREE.MeshPhongMaterial({ color: 0x9fc0c8, specular: 0xffffff, shininess: 200, envMap: skyCube(dusk), reflectivity: 0.35, transparent: true, opacity: 0.22, depthWrite: false }), 1],
      batten: [S({ color: 0xffffff, roughness: 0.78 }), 1],
    };
    Object.values(M).forEach(([m]) => { if (m.color && !m.map) m.color.convertSRGBToLinear(); });
    return M;
  }

  function build(spec, opts) {
    opts = opts || {}; const dusk = opts.mode === 'dusk'; const cut = opts.cut == null ? null : opts.cut;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(dusk ? 0x2a3024 : 0x7f8a58).convertSRGBToLinear(); const M = materials(dusk); const hide = [];
    function box(x1, y1, z1, x2, y2, z2, m, cast) {
      if (cut != null) { if (z1 >= cut - 1e-6) return; z2 = Math.min(z2, cut); }
      const w = x2 - x1, d = y2 - y1, h = z2 - z1; if (w <= 0 || d <= 0 || h <= 0) return;
      const mm = M[m] || M.smooth;
      const g = new THREE.BoxGeometry(w, h, d); if (mm[0].map) scaleBoxUV(g, w, h, d, mm[1]);
      const mesh = new THREE.Mesh(g, mm[0]); mesh.position.set((x1 + x2) / 2, (z1 + z2) / 2 - E0, (y1 + y2) / 2);
      mesh.castShadow = cast !== false; mesh.receiveShadow = true; scene.add(mesh); return mesh;
    }
    function pane(o, c, a, b, z1, z2, m, t) {
      const mesh = o === 'h' ? box(a, c - t, z1, b, c + t, z2, m, false) : box(c - t, a, z1, c + t, b, z2, m, false);
      if (mesh) { mesh.receiveShadow = false; mesh.renderOrder = 5; hide.push(mesh); }
    }
    function bar(o, c, a, b, z1, z2, dep) { if (o === 'h') box(a, c - dep, z1, b, c + dep, z2, 'frame', false); else box(c - dep, a, z1, c + dep, b, z2, 'frame', false); }
    function pad(p) {
      const sh = new THREE.Shape(p.poly.map(q => new THREE.Vector2(q[0], q[1])));
      const depth = p.top - (spec.base - 1.5);
      const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, steps: 1 });
      g.rotateX(Math.PI / 2); g.translate(0, p.top - E0, 0);
      const uv = g.attributes.uv; const tmc = M[p.cap][1], tms = M[p.side][1];
      g.groups.forEach((gr, gi) => { const tm = gi === 0 ? tmc : tms; for (let i = gr.start; i < gr.start + gr.count; i++) uv.setXY(i, uv.getX(i) / tm, uv.getY(i) / tm); });
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(g, [M[p.cap][0], M[p.side][0]]); mesh.receiveShadow = true; mesh.castShadow = true; scene.add(mesh);
    }

    // ---------- surveyed ground with the finished levels pressed in
    spec.pads.forEach(pad);
    const T = spec.terrain;
    const hAt = (i, j) => T.h[j * T.nx + i] / 100 + 540;
    const tH = (x, y) => {
      const fi = (x - T.x0) / T.step, fj = (y - T.y0) / T.step;
      let i = Math.floor(fi), j = Math.floor(fj); i = Math.max(0, Math.min(T.nx - 2, i)); j = Math.max(0, Math.min(T.ny - 2, j));
      const fx = Math.max(0, Math.min(1, fi - i)), fy = Math.max(0, Math.min(1, fj - j));
      return hAt(i, j) * (1 - fx) * (1 - fy) + hAt(i + 1, j) * fx * (1 - fy) + hAt(i, j + 1) * (1 - fx) * fy + hAt(i + 1, j + 1) * fx * fy;
    };
    const xa = T.x0, xb = T.x0 + (T.nx - 1) * T.step, ya = T.y0, yb = T.y0 + (T.ny - 1) * T.step;
    const farH = (x, y) => { const cx = Math.max(xa, Math.min(xb, x)), cy = Math.max(ya, Math.min(yb, y)); return tH(cx, cy) + (cy - y) * 0.16 - Math.abs(cx - x) * 0.01; };
    function gridMesh(x0, y0, x1, y1, st, hf, mat, tm) {
      const nx = Math.round((x1 - x0) / st) + 1, ny = Math.round((y1 - y0) / st) + 1;
      const pos = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), idx = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, y = y0 + j * st, k = j * nx + i; pos.set([x, hf(x, y) - E0, y], k * 3); uv.set([x / tm, y / tm], k * 2); }
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
    }
    const meadow = new THREE.MeshStandardMaterial({ map: TEX.grass, color: new THREE.Color(0xcfc79a).convertSRGBToLinear(), roughness: 1 });
    const tm = gridMesh(xa, ya, xb, yb, T.step, tH, meadow, 7); tm.castShadow = true;
    gridMesh(-420, -360, 460, ya, 8, (x, y) => y >= ya - 1e-6 && x >= xa && x <= xb ? tH(x, y) : farH(x, y), meadow, 9);
    gridMesh(-420, yb, 460, 440, 8, (x, y) => y <= yb + 1e-6 && x >= xa && x <= xb ? tH(x, y) : farH(x, y), meadow, 9);
    gridMesh(-420, ya, xa, yb, 2, (x, y) => x >= xa - 1e-6 ? tH(x, y) : farH(x, y), meadow, 9);
    gridMesh(xb, ya, 460, yb, 2, (x, y) => x <= xb + 1e-6 ? tH(x, y) : farH(x, y), meadow, 9);
    (spec.drapes || []).forEach(dp => {
      const xs = dp.poly.map(p => p[0]), ys = dp.poly.map(p => p[1]);
      gridMesh(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 0.5, (x, y) => tH(x, y) + 0.06, M[dp.cap][0], M[dp.cap][1]);
    });

    // ---------- building
    (spec.cyls || []).forEach(c => {
      let [x, y, rad, z1, z2, m] = c; if (cut != null) { if (z1 >= cut) return; z2 = Math.min(z2, cut); }
      const mm = M[m] || M.pconc; const g = new THREE.CylinderGeometry(rad, rad, z2 - z1, 40);
      if (mm[0].map) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * rad / mm[1], uv.getY(i) * (z2 - z1) / mm[1]); }
      const mesh = new THREE.Mesh(g, mm[0]); mesh.position.set(x, (z1 + z2) / 2 - E0, y); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    });
    (spec.hexas || []).forEach(hx => {
      // a six-sided solid with free corners: 4 bottom points then 4 top points, each [px, py, elevation]
      let P = hx[0].map(p => p.slice()); if (cut != null) { if (Math.min(...P.map(p => p[2])) >= cut - 1e-6) return; P.forEach(p => { p[2] = Math.min(p[2], cut); }); }
      const Q = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], pos = [];
      const cx = P.reduce((a, p) => a + p[0], 0) / 8, cy = P.reduce((a, p) => a + p[2], 0) / 8 - E0, cz = P.reduce((a, p) => a + p[1], 0) / 8;
      Q.forEach(q => { [[q[0], q[1], q[2]], [q[0], q[2], q[3]]].forEach(tr => {
        const v = tr.map(i => new THREE.Vector3(P[i][0], P[i][2] - E0, P[i][1]));
        const n = new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[2], v[0])); if (n.lengthSq() < 1e-10) return;
        const c = new THREE.Vector3().addVectors(v[0], v[1]).add(v[2]).multiplyScalar(1 / 3).sub(new THREE.Vector3(cx, cy, cz));
        if (n.dot(c) < 0) v.reverse(); v.forEach(p => pos.push(p.x, p.y, p.z)); }); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, (M[hx[1]] || M.white)[0]); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    });
    spec.blocks.forEach(b => box(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7] === 1));
    spec.glaz.forEach(g => {
      const fw = 0.045, dep = 0.04, o = g.o;
      pane(o, g.c, g.a + fw, g.b - fw, g.z1 + (g.z1 - Math.floor(g.z1 * 10) / 10 > 0.5 ? fw : 0.02), g.z2 - fw, 'glass', 0.012);
      bar(o, g.c, g.a, g.a + fw, g.z1, g.z2, dep); bar(o, g.c, g.b - fw, g.b, g.z1, g.z2, dep); bar(o, g.c, g.a, g.b, g.z2 - fw, g.z2, dep); bar(o, g.c, g.a, g.b, g.z1, g.z1 + 0.03, dep);
      for (let i = 1; i < g.n; i++) { const t = g.a + i * (g.b - g.a) / g.n; bar(o, g.c, t - 0.028, t + 0.028, g.z1, g.z2, dep + 0.012); }
    });
    spec.doors.forEach(d => {
      if (d.k === 'garage') { const n = Math.round((d.z2 - d.z1) / 0.16); for (let i = 0; i < n; i++) box(d.c - 0.05, d.a, d.z1 + i * (d.z2 - d.z1) / n + 0.008, d.c, d.b, d.z1 + (i + 1) * (d.z2 - d.z1) / n - 0.008, 'doorm', false); box(d.c - 0.02, d.a, d.z1, d.c + 0.02, d.b, d.z2, 'timwall', false); }
      else if (d.o === 'h') { box(d.a, d.c - 0.02, d.z1, d.b, d.c + 0.05, d.z2, 'doorm'); box(d.a + 0.12, d.c + 0.05, d.z1 + 0.9, d.a + 0.16, d.c + 0.09, d.z1 + 1.9, 'frame', false); }
      else { box(d.c - 0.05, d.a, d.z1, d.c + 0.02, d.b, d.z2, 'doorm'); box(d.c - 0.09, d.a + 0.12, d.z1 + 0.9, d.c - 0.05, d.a + 0.16, d.z1 + 1.9, 'frame', false); }
    });
    spec.rails.forEach(r => {
      const [x1, y1, x2, y2, z1, z2] = r; let m;
      if (r[6]) { // sloped stair rail: a thin glass sheet following the stair
        const len = Math.abs(x2 - x1), g = new THREE.BufferGeometry(); const zb = z1 - E0, zt = z2 - E0;
        const v = new Float32Array([x1, zb - 1.0, y1, x2, zt - 1.0, y1, x2, zt, y1, x1, zb, y1]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
        if (cut != null) return; m = new THREE.Mesh(g, M.rail[0]); m.material = M.rail[0].clone(); m.material.side = THREE.DoubleSide; scene.add(m);
      } else if (Math.abs(y1 - y2) < 1e-3) m = box(Math.min(x1, x2), y1 - 0.012, z1, Math.max(x1, x2), y1 + 0.012, z2, 'rail', false);
      else m = box(x1 - 0.012, Math.min(y1, y2), z1, x1 + 0.012, Math.max(y1, y2), z2, 'rail', false);
      if (m) { m.receiveShadow = false; m.renderOrder = 6; hide.push(m); }
    });
    // timber battens over the first floor (instanced)
    {
      const H = spec.house, bw = 0.045, bd = 0.045; const list = spec.battens.filter(b => cut == null || b[2] < cut);
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.batten[0], list.length); const mat = new THREE.Matrix4(), col = new THREE.Color(); const r = rnd(77);
      list.forEach((b, i) => {
        const sd = b[0], t = b[1], z1 = b[2], z2 = cut == null ? b[3] : Math.min(b[3], cut); let x, z, sx, sz;
        if (sd === 'up') { x = t; z = H[1] - bd / 2; sx = bw; sz = bd; } else if (sd === 'down') { x = t; z = H[3] + bd / 2; sx = bw; sz = bd; }
        else if (sd === 'se') { x = H[0] - bd / 2; z = t; sx = bd; sz = bw; } else { x = H[2] + bd / 2; z = t; sx = bd; sz = bw; }
        mat.makeScale(sx, z2 - z1, sz); mat.setPosition(x, (z1 + z2) / 2 - E0, z); im.setMatrixAt(i, mat);
        const v = 0.82 + r() * 0.36; col.setRGB(0.33 * v, 0.215 * v, 0.145 * v).convertSRGBToLinear(); im.setColorAt(i, col);
      });
      im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; scene.add(im); hide.push(im);
    }

    // ---------- planting: trunks plus crowns made of many small leaf cards
    const bark = new THREE.MeshStandardMaterial({ color: 0x5a4a3c, roughness: 1 }); bark.color.convertSRGBToLinear();
    const r = rnd(42);
    function leafMat(tex, tint) {
      const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(tint || 0xffffff).convertSRGBToLinear() });
      const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 }); return [m, d];
    }
    const LM = { olive: leafMat(TEX.leafOlive), dark: leafMat(TEX.leafDark), green: leafMat(TEX.leafGreen), dry: leafMat(TEX.leafDry), far: leafMat(TEX.leafGreen, 0xb9c4a0) };
    function crown(blobs, n, size, lm, upBias) {
      const pos = [], uv = [], nor = [], idx = []; let k = 0;
      blobs.forEach(b => {
        const [cx, cy, cz, rx, ry, rz] = b; const cnt = Math.round(n * rx * ry * rz / (blobs[0][3] * blobs[0][4] * blobs[0][5]));
        for (let i = 0; i < Math.max(8, cnt); i++) {
          let u = r() * 2 - 1, th = r() * Math.PI * 2, rad = Math.pow(r(), 0.45), s = Math.sqrt(1 - u * u);
          const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
          const px = cx + dx * rx * rad, py = cy + dy * ry * rad, pz = cz + dz * rz * rad;
          const a1 = r() * Math.PI * 2, a2 = (r() - 0.5) * 1.6, sz = size * (0.7 + r() * 0.6);
          const ux = Math.cos(a1) * sz, uz = Math.sin(a1) * sz, uy = Math.sin(a2) * sz * 0.4;
          const vx = -Math.sin(a1) * Math.sin(a2) * sz, vy = Math.cos(a2) * sz, vz = Math.cos(a1) * Math.sin(a2) * sz;
          pos.push(px - ux - vx, py - uy - vy, pz - uz - vz, px + ux - vx, py + uy - vy, pz + uz - vz, px + ux + vx, py + uy + vy, pz + uz + vz, px - ux + vx, py - uy + vy, pz - uz + vz);
          uv.push(0, 0, 1, 0, 1, 1, 0, 1);
          let nx = dx, ny = dy * 0.8 + (upBias || 0.45), nz = dz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          for (let q = 0; q < 4; q++) nor.push(nx, ny, nz);
          idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4;
        }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, lm[0]); m.customDepthMaterial = lm[1]; m.castShadow = true; m.receiveShadow = false; scene.add(m); hide.push(m); return m;
    }
    function limb(x1, y1, z1, x2, y2, z2, r1, r2) {
      const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a), len = d.length();
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, 7), bark); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; scene.add(m);
    }
    spec.trees.forEach(t => {
      const [kind, x, y, z, s] = t; const z0 = z - E0;
      if (cut != null && kind !== 'shrub' && kind !== 'grassy') { if (Math.hypot(x - 29, y - 9) < 22) return; }
      if (kind === 'olive') {
        const lx = (r() - 0.5) * 0.5 * s, lz = (r() - 0.5) * 0.5 * s; limb(x, z0 - 0.1, y, x + lx, z0 + 1.5 * s, y + lz, 0.17 * s, 0.11 * s);
        const blobs = [[x + lx, z0 + 3.0 * s, y + lz, 1.5 * s, 1.15 * s, 1.5 * s]];
        for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(), bx = x + lx + Math.cos(a) * 1.0 * s, bz = y + lz + Math.sin(a) * 1.0 * s, by = z0 + (2.4 + r() * 0.8) * s; limb(x + lx, z0 + 1.45 * s, y + lz, bx, by, bz, 0.09 * s, 0.04 * s); blobs.push([bx + Math.cos(a) * 0.5 * s, by + 0.2 * s, bz + Math.sin(a) * 0.5 * s, 1.05 * s, 0.85 * s, 1.05 * s]); }
        crown(blobs, 620, 0.36 * s, LM.olive, 0.5);
      } else if (kind === 'cypress') {
        limb(x, z0 - 0.1, y, x, z0 + 0.8, y, 0.12, 0.1);
        crown([[x, z0 + 0.5 + s * 0.5, y, 0.62, s * 0.52, 0.62], [x, z0 + 0.5 + s * 0.3, y, 0.75, s * 0.3, 0.75]], 760, 0.3, LM.dark, 0.25);
      } else if (kind === 'shrub') {
        crown([[x, z0 + 0.42 * s, y, 0.62 * s, 0.45 * s, 0.62 * s]], 220, 0.2 * s, r() > 0.5 ? LM.green : LM.dark, 0.6);
      } else if (kind === 'grassy') {
        crown([[x, z0 + 0.4, y, 0.45, 0.5, 0.4]], 90, 0.2, LM.dry, 0.9);
      } else if (kind === 'far') {
        limb(x, z0 - 0.3, y, x, z0 + 2.2 * s, y, 0.2 * s, 0.12 * s);
        crown([[x, z0 + 4.4 * s, y, 2.4 * s, 2.6 * s, 2.4 * s], [x + 0.8 * s, z0 + 3.4 * s, y + 0.5 * s, 1.8 * s, 1.5 * s, 1.8 * s]], 260, 0.62 * s, r() > 0.4 ? LM.far : LM.dark, 0.5);
      }
    });
    // people as plain scale figures
    if (cut == null) (spec.people || []).forEach(p => {
      const [x, y, z, h] = p; const z0 = z - E0; const fm = M.figure[0]; const g = new THREE.Group(); const k = h / 1.75;
      const add = (geo, px, py, pz, sx, sz) => { const m = new THREE.Mesh(geo, fm); m.position.set(px, py, pz); if (sx) m.scale.set(sx, 1, sz); m.castShadow = true; g.add(m); return m; };
      [-1, 1].forEach(sg => { add(new THREE.CylinderGeometry(0.075 * k, 0.055 * k, 0.86 * k, 8), sg * 0.085 * k, 0.43 * k, 0); const arm = add(new THREE.CylinderGeometry(0.045 * k, 0.035 * k, 0.62 * k, 6), sg * 0.225 * k, 1.12 * k, 0); arm.rotation.z = sg * 0.07; });
      add(new THREE.CylinderGeometry(0.2 * k, 0.15 * k, 0.6 * k, 10), 0, 1.14 * k, 0, 1, 0.55);
      add(new THREE.SphereGeometry(0.105 * k, 12, 10), 0, 1.63 * k, 0); add(new THREE.CylinderGeometry(0.045 * k, 0.05 * k, 0.1 * k, 6), 0, 1.49 * k, 0);
      g.position.set(x, z0, y); g.rotation.y = p[4] || 0; scene.add(g);
    });

    // ---------- distant ridges, sky, light
    const sd = opts.sun || [-52, 44, 36];
    const sunDir = new THREE.Vector3(sd[0], sd[1], sd[2]).normalize();
    const C = (h) => new THREE.Color(h);
    const skyTop = dusk ? C(0x1c2b47) : C(0x5f93c9), skyMid = dusk ? C(0x9a8f9c) : C(0xcfe0ec), skyHor = dusk ? C(0xf0b78a) : C(0xe6eef0);
    for (let L = 0; L < 3; L++) {
      const R = [520, 800, 1150][L], base = [14, 30, 55][L], amp = [26, 48, 80][L]; const seg = 180, pos = [], idx = []; const rr = rnd(100 + L * 7); const ph = [rr() * 6, rr() * 6, rr() * 6];
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2; const val = Math.max(0, Math.sin(a + 0.6));  // lower towards the valley (+z)
        const h = base + amp * (0.5 + 0.28 * Math.sin(a * 3 + ph[0]) + 0.16 * Math.sin(a * 7 + ph[1]) + 0.08 * Math.sin(a * 17 + ph[2])) * (1 - 0.45 * val);
        pos.push(22 + Math.cos(a) * R, -60, 10 + Math.sin(a) * R, 22 + Math.cos(a) * R, h, 10 + Math.sin(a) * R);
        if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const near = dusk ? C(0x3b4a52) : C(0x8d9e8e), far = dusk ? C(0x6f7890) : C(0xb7c6d2); const c = near.clone().lerp(far, L / 2).convertSRGBToLinear();
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false })); scene.add(m); hide.push(m);
    }
    scene.fog = new THREE.Fog(dusk ? 0x7f8796 : 0xd3dde2, 140, 900);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: skyTop }, mid: { value: skyMid }, hor: { value: skyHor }, sun: { value: sunDir }, dusk: { value: dusk ? 1 : 0 } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sun; uniform float dusk; varying vec3 vp;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*vn(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }
        void main(){ vec3 d = normalize(vp); float h = d.y;
          vec3 c = h > 0.0 ? mix(mix(hor, mid, smoothstep(0.0, 0.16, h)), top, pow(clamp((h-0.1)*1.5, 0.0, 1.0), 0.75)) : hor;
          float sd = max(dot(d, normalize(sun)), 0.0); c += vec3(1.0, 0.85, 0.6) * (pow(sd, 6.0) * 0.18 + pow(sd, 60.0) * 0.5) * (1.0 + dusk);
          if (h > 0.0) { vec2 q = d.xz / (h + 0.22) * 1.6; float n = fbm(q + vec2(3.0, 1.0)); float cl = smoothstep(0.52, 0.78, n) * smoothstep(0.02, 0.22, h) * 0.75;
            vec3 cc = mix(vec3(1.0), vec3(1.0, 0.78, 0.62), dusk * 0.8) * (0.86 + 0.14 * sd); c = mix(c, cc, cl * (1.0 - 0.35 * dusk)); }
          gl_FragColor = vec4(c, 1.0); }`
    }));
    scene.add(sky); hide.push(sky);
    scene.add(new THREE.HemisphereLight(dusk ? 0x6f86b4 : 0xd5e4f5, dusk ? 0x3a3630 : 0x8d8470, dusk ? 0.34 : 0.52));
    const sun = new THREE.DirectionalLight(dusk ? 0xffb37a : 0xfff0da, dusk ? 0.5 : 1.55);
    sun.target.position.set(22, 0, 9); sun.position.set(22 + sunDir.x * 90, sunDir.y * 90, 9 + sunDir.z * 90);
    sun.castShadow = true; sun.shadow.mapSize.set(opts.shadow || 4096, opts.shadow || 4096);
    const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 220;
    sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.5;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(dusk ? 0x7f95c0 : 0xcfe0ff, dusk ? 0.12 : 0.22); fill.position.set(22 - sunDir.x * 60, 40, 9 - sunDir.z * 60); fill.target.position.set(22, 0, 9); scene.add(fill); scene.add(fill.target);
    if (dusk) (spec.lights || []).forEach((l, i) => { if (opts.maxLights && i >= opts.maxLights) return; const p = new THREE.PointLight(0xffc68a, 0.9 * l[3] + 0.35, 11, 2); p.position.set(l[0], l[2] - E0, l[1]); scene.add(p); });
    return { scene, hide, sun };
  }

  async function shot(spec, vname, W, H, mode) {
    const v = spec.views[vname];
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; document.body.appendChild(canvas);
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = v.mode === 'dusk' ? 1.05 : 0.92;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const B = build(spec, { sun: v.sun, mode: v.mode || 'day', cut: v.cut, shadow: 8192, maxLights: 24 });
    const cam = new THREE.PerspectiveCamera(v.fov, W / H, 0.3, 4000); cam.position.set(v.pos[0], v.pos[1], v.pos[2]); cam.lookAt(v.target[0], v.target[1], v.target[2]);
    r.render(B.scene, cam);
    const out = { beauty: canvas.toDataURL('image/png') };
    if (mode !== 'noao') {
      B.hide.forEach(m => { m.visible = false; }); B.scene.fog = null; B.scene.background = null;
      const cam2 = new THREE.PerspectiveCamera(v.fov, W / H, 1.0, 400); cam2.position.copy(cam.position); cam2.quaternion.copy(cam.quaternion); cam2.updateMatrixWorld();
      r.toneMapping = THREE.NoToneMapping; r.outputEncoding = THREE.LinearEncoding; r.shadowMap.autoUpdate = false;
      const comp = new THREE.EffectComposer(r); const ssao = new THREE.SSAOPass(B.scene, cam2, W, H);
      ssao.kernelRadius = 0.85; ssao.minDistance = 0.00008; ssao.maxDistance = 0.0045; ssao.output = THREE.SSAOPass.OUTPUT.Blur; comp.addPass(ssao); comp.render();
      out.ao = canvas.toDataURL('image/png');
    }
    r.dispose(); canvas.remove();
    return out;
  }
  window.MtskhetaHouse6 = { build, shot };
})();
