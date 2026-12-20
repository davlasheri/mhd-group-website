/* Walk-through viewer for the Mtskheta house.
   Uses MtskhetaHouse6.build (scene.js) for the house and site, then adds:
   first-person walking with collision and stairs, a floor-plan minimap, room jumps,
   a cut-away overview, and a heating / cooling / ventilation layer you can click.
   Coordinates: plan x from the gate-end outer face, plan y from the uphill outer face (metres).
   Site px = 9.9 + x, py = 4.0 + y. three.js: X = px, Y = z - 552.3, Z = py. */
(function () {
  'use strict';
  const PX0 = 9.9, PY0 = 4.0, E0 = 552.3;
  const Z0 = 552.5, Z1 = 555.6, Z2 = 558.8, ZR = 562.0;
  const EYE = 1.62, RAD = 0.22, STEP = 0.32, HEAD = 1.8;
  const LEVELS = [
    { name: 'Lower floor', z: Z0, ceil: Z1 - 0.3 },
    { name: 'First floor', z: Z1, ceil: Z2 - 0.3 },
    { name: 'Second floor', z: Z2, ceil: ZR - 0.3 }
  ];
  // rooms: level, name, plan rect, where to stand (x, y, facing dx, dy)
  const ROOMS = [
    [0, 'Parking', 0.3, 0.3, 6.75, 7.3], [0, 'Stair hall', 6.9, 0.3, 9.5, 3.4], [0, 'Covered dining', 9.8, 0.3, 16.7, 7.3],
    [0, 'Back corridor', 16.85, 0.3, 21.8, 1.4], [0, 'Storage', 16.85, 1.55, 19.3, 7.3], [0, 'Technical room', 19.45, 1.55, 21.8, 7.3], [0, 'Work space', 21.95, 0.3, 28.6, 7.3],
    [1, 'Entry hall', 0.3, 0.3, 6.75, 1.7], [1, 'Bathroom', 0.3, 1.85, 3.2, 4.15], [1, 'WC', 3.35, 1.85, 5.2, 4.15], [1, 'Bedroom', 0.3, 4.3, 6.75, 7.3],
    [1, 'Hall', 6.9, 0.3, 16.15, 2.4], [1, 'Terrace', 9.8, 2.55, 15.0, 7.3], [1, 'Common room', 16.3, 0.3, 23.6, 7.3], [1, 'Kitchen', 23.75, 1.95, 28.6, 7.3],
    [1, 'Pantry', 25.15, 0.3, 28.6, 1.95], [1, 'Back terrace', 14.5, -1.9, 28.6, 0],
    [2, 'Bedroom 1', 0.3, 0.3, 3.25, 7.3], [2, 'Bedroom 2', 3.4, 1.75, 6.75, 7.3], [2, 'Corridor', 3.4, 0.3, 22.9, 1.6], [2, 'Laundry', 9.8, 1.75, 11.55, 3.4],
    [2, 'Bathroom', 11.7, 1.75, 16.3, 3.4], [2, 'Bedroom 3', 16.6, 1.75, 22.9, 4.75], [2, 'Roof terrace', 16.3, 4.9, 22.9, 8.8], [2, 'Bedroom 4', 23.2, 0.3, 26.7, 7.3],
    [2, 'Wardrobe', 26.85, 0.3, 28.6, 2.95], [2, 'Bath', 26.85, 3.1, 28.6, 7.3]
  ];
  const PLACES = [
    { n: 'Gate yard', x: -4.5, y: 3.6, z: 552.45, dx: 1, dy: 0 },
    { n: 'Parking', x: 3.0, y: 1.0, z: Z0, dx: 1, dy: 0.15 },
    { n: 'Stair hall, lower', x: 8.0, y: 1.0, z: Z0, dx: 0, dy: 1 },
    { n: 'Covered dining', x: 10.6, y: 5.5, z: Z0, dx: 1, dy: -0.4 },
    { n: 'Technical room', x: 20.6, y: 2.2, z: Z0, dx: 0, dy: 1 },
    { n: 'Work space', x: 22.6, y: 6.6, z: Z0, dx: 1, dy: -0.6 },
    { n: 'Front door porch', x: 1.0, y: -0.7, z: Z1, dx: 0, dy: 1 },
    { n: 'Entry hall', x: 1.2, y: 1.0, z: Z1, dx: 1, dy: 0 },
    { n: 'Bedroom, first floor', x: 5.8, y: 4.8, z: Z1, dx: -1, dy: 0.5 },
    { n: 'Hall', x: 7.4, y: 1.2, z: Z1, dx: 1, dy: 0 },
    { n: 'Terrace', x: 10.4, y: 3.2, z: Z1, dx: 0.7, dy: 1 },
    { n: 'Common room', x: 16.9, y: 1.2, z: Z1, dx: 1, dy: 0.7 },
    { n: 'Kitchen', x: 24.2, y: 6.6, z: Z1, dx: 1, dy: -0.7 },
    { n: 'Corridor, second floor', x: 4.0, y: 0.9, z: Z2, dx: 1, dy: 0 },
    { n: 'Bedroom 1', x: 2.6, y: 1.0, z: Z2, dx: -0.3, dy: 1 },
    { n: 'Bedroom 3', x: 21.9, y: 2.2, z: Z2, dx: -1, dy: 0.5 },
    { n: 'Bedroom 4', x: 25.9, y: 1.0, z: Z2, dx: -0.4, dy: 1 },
    { n: 'Roof terrace', x: 17.0, y: 5.6, z: Z2, dx: 1, dy: 0.6 },
    { n: 'Garden by the pool', x: 2.0, y: 15.5, z: 552.45, dx: 0.5, dy: -1 }
  ];

  // ------------------------------------------------------------------ heating, cooling and ventilation (from the H-01..H-03 drawings)
  const HV_INFO = {
    hp: ['Heat pump, outdoor unit (16 kW)', 'This is where all heating and cooling starts. It pulls heat out of the outside air (even at -7°C) and puts it into water. In winter it makes water at about 35°C for the warm floors, in summer it makes cold water (7 to 18°C) for the fan coils, and all year it heats the tap water. It stands on a 30 cm plinth on the front terrace, with 1 m free in front. Two insulated pipes go straight through the wall into the technical room behind it.'],
    tank: ['Hot water tank, 300 litres', 'Tap and shower water, heated by the heat pump. A circulation loop keeps hot water close to every bathroom so it comes out warm quickly.'],
    buffer: ['Buffer tank, 100 litres', 'A small store of heating or cooling water. It lets the heat pump run in long calm cycles instead of switching on and off, and keeps enough water moving when only one or two rooms ask for heat.'],
    pumps: ['Pumps and valves', 'Circulation pumps, the 3-way valve that sends heat pump water either to the house or to the hot water tank, an expansion vessel and the safety valves. The floor drain below catches any drips.'],
    hrv: ['Heat recovery ventilation unit', 'Brings in fresh filtered air and takes stale air out of the bathrooms, kitchen and laundry. Inside, the two air streams pass each other so about 85% of the heat stays in the house in winter. With good windows this keeps the air fresh without opening them.'],
    inv: ['Inverter and battery (electrical)', 'Not part of heating, but it shares the room: the inverter for the roof solar panels and the home battery. Solar power makes the heat pump much cheaper to run.'],
    shaft: ['Service shaft, 40 x 80 cm', 'A vertical duct through all three floors, beside the stair. Heating and cooling flow and return pipes, hot and cold water, and the fan coil condensate drain all rise here from the technical room to each floor.'],
    box: ['Pipe box in the dining ceiling', 'A 30 x 40 cm insulated box under the ceiling of the covered dining area, along the back wall. It carries the pipes 9 m from the technical room to the shaft. The dining area is open to the outside, so these pipes are insulated and frost-protected.'],
    man: ['Underfloor heating manifold', 'A cupboard set into the wall (80 x 11 cm). Each warm-floor loop of a room starts and ends here, with its own valve. The room thermostat opens or closes that valve, so every room can have its own temperature.'],
    fc: ['Ducted fan coil (cooling)', 'Hidden above a lowered ceiling. In summer, cold water from the heat pump runs through it and a quiet fan blows cool, dried air into the room through a slot grille toward the windows. Water that condenses on it drains to the shaft. It can also add quick heat in spring and autumn.'],
    cas: ['Ceiling cassette (cooling)', 'A fan coil set flush in the hall ceiling, blowing cool air four ways.'],
    ufh: ['Warm floor', 'Plastic pipes (16 mm, 15 cm apart) in the floor screed carry 30 to 35°C water. The whole floor becomes a gentle radiator, so rooms feel warm at 23°C without hot spots. The floor can also take the edge off summer heat.'],
    main: ['Flow and return mains', 'Red is water going out to the rooms, blue is water coming back to the heat pump. On the upper floors they run in the floor build-up from the shaft to the manifolds.'],
    vent: ['Fresh air and exhaust grilles', 'Where the ventilation unit takes in outside air and blows stale air out, above the ground at the back.']
  };
  const FF_ZONES = [[0.05, 1.85, 3.0, 4.15, 'Bathroom', 290], [3.35, 1.85, 5.0, 4.15, 'WC', 200], [5.35, 2.0, 6.7, 4.15, 'Corridor', 130], [0.35, 4.3, 6.7, 7.25, 'Bedroom', 860],
    [0.35, 0.35, 6.7, 1.65, 'Entry hall', 450], [6.95, 0.35, 16.1, 2.35, 'Hall', 870], [16.35, 0.35, 23.55, 7.25, 'Common room', 3040], [23.8, 2.0, 28.55, 7.25, 'Kitchen', 1510], [25.2, 0.35, 28.55, 1.9, 'Pantry', 110]];
  const SF_ZONES = [[0.35, 0.35, 3.2, 7.25, 'Bedroom 1', 1010], [3.45, 1.8, 6.7, 7.25, 'Bedroom 2', 1010], [3.45, 0.35, 22.85, 1.55, 'Corridor', 1180], [9.85, 1.8, 11.5, 3.35, 'Laundry', 90],
    [11.75, 1.8, 16.25, 3.35, 'Bathroom', 400], [16.65, 1.8, 22.85, 4.7, 'Bedroom 3', 1010], [23.25, 0.35, 26.65, 7.25, 'Bedroom 4', 1010], [26.9, 0.35, 28.55, 2.9, 'Wardrobe', 140], [26.9, 3.15, 28.55, 7.25, 'Bath', 360]];
  const SB_ZONES = [[6.95, 0.35, 9.45, 3.35, 'Stair hall', 280], [16.9, 1.6, 19.25, 7.25, 'Storage (16°C)', 210], [16.9, 0.35, 21.75, 1.35, 'Back corridor', 150], [22.0, 0.35, 28.55, 7.25, 'Work space', 2080]];

  // ------------------------------------------------------------------ small helpers
  const $ = id => document.getElementById(id);
  const site = (x, y) => [PX0 + x, PY0 + y];
  function v3(px, py, z) { return new THREE.Vector3(px, z - E0, py); }

  function start(spec, opts) {
    const box = opts.box;
    const W0 = box.clientWidth, H0 = box.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.setSize(W0, H0);
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    box.insertBefore(r.domElement, box.firstChild);
    const B = MtskhetaHouse6.build(spec, { shadow: 2048, sun: [-52, 44, 36] });
    const scene = B.scene;
    scene.add(new THREE.AmbientLight(0xfff4e6, 0.18));
    const cam = new THREE.PerspectiveCamera(70, W0 / H0, 0.05, 3000); cam.rotation.order = 'YXZ';

    // meshes of the house, for the cut-away view and for clicking
    const houseMeshes = [];
    scene.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); o.userData.minY = bb.min.y; houseMeshes.push(o); } });
    scene.updateMatrixWorld(true);
    houseMeshes.forEach(o => { const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); o.userData.minY = bb.min.y; o.userData.maxY = bb.max.y; });

    // ---------------------------------------------------------------- colliders
    const C = [];        // [x1, y1, z1, x2, y2, z2] site coords, absolute z
    spec.blocks.forEach(b => { if (b[6] === 'rug') return; C.push([b[0], b[1], b[2], b[3], b[4], b[5]]); });
    spec.glaz.forEach(g => { if (g.o === 'h') C.push([g.a, g.c - 0.04, g.z1, g.b, g.c + 0.04, g.z2]); else C.push([g.c - 0.04, g.a, g.z1, g.c + 0.04, g.b, g.z2]); });
    spec.rails.forEach(q => C.push([Math.min(q[0], q[2]) - 0.03, Math.min(q[1], q[3]) - 0.03, q[4], Math.max(q[0], q[2]) + 0.03, Math.max(q[1], q[3]) + 0.03, q[5]]));
    spec.hexas.forEach(h => { const P = h[0]; C.push([Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.min(...P.map(p => p[2])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1])), Math.max(...P.map(p => p[2]))]); });
    const CY = spec.cyls.map(c => ({ x: c[0], y: c[1], r: c[2], z1: c[3], z2: c[4] }));
    const GX0 = -45, GY0 = -30, GS = 1, GN = 160; const grid = new Map();
    C.forEach((c, i) => { for (let gx = Math.floor((c[0] - GX0) / GS); gx <= Math.floor((c[3] - GX0) / GS); gx++) for (let gy = Math.floor((c[1] - GY0) / GS); gy <= Math.floor((c[4] - GY0) / GS); gy++) { const k = gx * 1000 + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); } });
    function near(x, y, rr) {
      const out = new Set();
      for (let gx = Math.floor((x - rr - GX0) / GS); gx <= Math.floor((x + rr - GX0) / GS); gx++) for (let gy = Math.floor((y - rr - GY0) / GS); gy <= Math.floor((y + rr - GY0) / GS); gy++) { const a = grid.get(gx * 1000 + gy); if (a) a.forEach(i => out.add(i)); }
      return out;
    }
    const T = spec.terrain;
    function terrain(x, y) {
      const fx = Math.max(0, Math.min(T.nx - 1.001, (x - T.x0) / T.step)), fy = Math.max(0, Math.min(T.ny - 1.001, (y - T.y0) / T.step));
      const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, h = (a, b) => T.h[b * T.nx + a] / 100 + 540;
      return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
    }
    function pip(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
    function ground(x, y, f) {
      let g = terrain(x, y);
      spec.pads.forEach(p => { if (p.top <= f + STEP && p.top > g && pip(x, y, p.poly)) g = p.top; });
      near(x, y, 0.15).forEach(i => { const c = C[i]; if (c[5] <= f + STEP && c[5] > g && x >= c[0] - 0.12 && x <= c[3] + 0.12 && y >= c[1] - 0.12 && y <= c[4] + 0.12) g = c[5]; });
      return g;
    }
    function blocked(x, y, f) {
      const lo = f + STEP, hi = f + HEAD;
      for (const i of near(x, y, RAD + 0.05)) { const c = C[i]; if (c[5] > lo && c[2] < hi && x > c[0] - RAD && x < c[3] + RAD && y > c[1] - RAD && y < c[4] + RAD) return true; }
      for (const c of CY) if (c.z2 > lo && c.z1 < hi && Math.hypot(x - c.x, y - c.y) < c.r + RAD) return true;
      for (const p of spec.pads) if (p.top > lo && pip(x, y, p.poly)) return true;
      if (terrain(x, y) > lo) return true;
      return false;
    }

    // ---------------------------------------------------------------- services layer
    const lvOf = z => z >= Z2 - 0.3 ? 2 : z >= Z1 - 0.3 ? 1 : 0;
    const HV = new THREE.Group(); HV.visible = false; scene.add(HV);
    const clickables = [];
    const hvLabels = [];
    const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.1 }, o || {}));
    const RED = 0xd1342f, BLUE = 0x1f6fd1, GRN = 0x2a8f3c, ORG = 0xe08a1e;
    function hbox(x1, y1, z1, x2, y2, z2, m, key, label) {
      const [a, b] = site(x1, y1), [c, d] = site(x2, y2);
      const g = new THREE.BoxGeometry(c - a, z2 - z1, d - b); const me = new THREE.Mesh(g, m);
      me.position.set((a + c) / 2, (z1 + z2) / 2 - E0, (b + d) / 2); me.userData.hv = key; HV.add(me); clickables.push(me);
      if (label) { const low = key === 'fc' || key === 'cas'; const zl = low ? z1 - 0.12 : z2 + 0.15; hvLabels.push({ t: label, p: v3((a + c) / 2, (b + d) / 2, zl), key: key, lv: undefined, hl: lvOf(zl - 0.7) }); }
      return me;
    }
    function hcyl(x, y, rr, z1, z2, m, key, label) {
      const [a, b] = site(x, y); const me = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, z2 - z1, 28), m);
      me.position.set(a, (z1 + z2) / 2 - E0, b); me.userData.hv = key; HV.add(me); clickables.push(me);
      if (label) hvLabels.push({ t: label, p: v3(a, b, z2 + 0.15), key: key, hl: lvOf(z2 - 0.5) });
      return me;
    }
    function pipe(pts, rr, m, key) {     // pts: [x, y, z] plan coords
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1, z1] = pts[i - 1], [x2, y2, z2] = pts[i]; const A = v3(...site(x1, y1), z1), Bv = v3(...site(x2, y2), z2);
        const len = A.distanceTo(Bv); if (len < 1e-3) continue;
        const me = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, len, 10), m);
        me.position.copy(A).add(Bv).multiplyScalar(0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), Bv.clone().sub(A).normalize());
        me.userData.hv = key; HV.add(me); clickables.push(me);
      }
    }
    function pair(pts, z, key) { pipe(pts.map(p => [p[0], p[1], z]), 0.03, mRed, key); pipe(pts.map(p => [p[0], p[1] + 0.09, z]), 0.03, mBlue, key); }
    function arrow(x, y, z, dx, dy, m) {
      const [a, b] = site(x, y); const me = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 12), m);
      me.position.set(a + dx * 0.25, z - E0, b + dy * 0.25); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, -0.35, dy).normalize()); HV.add(me);
    }
    const mRed = mat(RED, { emissive: RED, emissiveIntensity: 0.25 }), mBlue = mat(BLUE, { emissive: BLUE, emissiveIntensity: 0.25 }), mGrn = mat(GRN), mOrg = mat(ORG);
    const mUnit = mat(0xeceff1, { roughness: 0.35 }), mHP = mat(0xd9dcde, { roughness: 0.4 }), mFC = mat(0xa9cdf5, { emissive: 0x1f6fd1, emissiveIntensity: 0.15 }), mDark = mat(0x3b4046);
    const mShaft = new THREE.MeshStandardMaterial({ color: 0x777777, transparent: true, opacity: 0.25, depthWrite: false });
    const mMan = mat(0xc62e28, { metalness: 0.3 });
    // warm-floor overlay texture: a red serpentine loop
    const tc = document.createElement('canvas'); tc.width = tc.height = 256; const tg = tc.getContext('2d');
    tg.strokeStyle = 'rgba(220,40,30,0.95)'; tg.lineWidth = 7; tg.lineCap = 'round'; tg.beginPath();
    for (let i = 0; i < 4; i++) { const x = 16 + i * 64; tg.moveTo(x, 8); tg.lineTo(x, 248); if (i < 3) { tg.moveTo(x, i % 2 ? 8 : 248); tg.arc(x + 32, i % 2 ? 8 : 248, 32, Math.PI, 0, i % 2 === 0); } }
    tg.stroke();
    const tex = new THREE.CanvasTexture(tc); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.encoding = THREE.sRGBEncoding;
    function ufh(zones, z) {
      zones.forEach(q => {
        const [x1, y1, x2, y2, name, w] = q; const [a, b] = site(x1, y1), [c, d] = site(x2, y2);
        const t = tex.clone(); t.needsUpdate = true; t.repeat.set((c - a) / 0.6, (d - b) / 0.6);
        const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.6, depthWrite: false });
        const me = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b), m); me.rotation.x = -Math.PI / 2; me.position.set((a + c) / 2, z + 0.03 - E0, (b + d) / 2);
        me.userData.hv = 'ufh'; me.userData.extra = name + ': about ' + w + ' W of heat at -7°C outside.'; me.renderOrder = 3; HV.add(me); clickables.push(me);
      });
    }
    // plant room and heat pump
    hbox(19.7, 7.95, 552.45, 20.8, 8.45, 552.75, mat(0x9a9a96), 'hp');
    const hp = hbox(19.75, 7.98, 552.75, 20.75, 8.42, 553.85, mHP, 'hp', 'Heat pump 16 kW');
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 32), mDark); const [hx, hy] = site(20.25, 8.43); fan.rotation.x = Math.PI / 2; fan.position.set(hx, 553.3 - E0, hy + 0.005); fan.userData.hv = 'hp'; HV.add(fan); clickables.push(fan);
    pipe([[20.6, 8.0, 553.0], [20.6, 7.0, 553.0], [20.6, 6.9, 553.0]], 0.035, mRed, 'main'); pipe([[20.72, 8.0, 552.95], [20.72, 7.0, 552.95]], 0.035, mBlue, 'main');
    hcyl(20.0, 6.55, 0.34, Z0, Z0 + 1.9, mUnit, 'tank', 'Hot water 300 L');
    hcyl(20.0, 5.6, 0.27, Z0, Z0 + 1.15, mat(0xe9d5cf), 'buffer', 'Buffer 100 L');
    hbox(19.5, 3.9, Z0 + 0.4, 19.85, 5.0, Z0 + 1.6, mat(0xd55b48), 'pumps', 'Pumps + valves');
    hbox(19.5, 1.65, Z0 + 1.75, 20.7, 2.4, Z0 + 2.45, mat(0xd8e8d9), 'hrv', 'Ventilation unit');
    hbox(21.62, 5.0, Z0 + 0.3, 21.8, 5.8, Z0 + 0.9, mMan, 'man', 'Manifold M0');
    hbox(21.4, 2.6, Z0 + 0.2, 21.78, 4.4, Z0 + 1.8, mat(0x8a8f96), 'inv', 'Inverter + battery');
    hbox(19.45, -0.3, 553.9, 19.8, 0.0, 554.25, mGrn, 'vent'); hbox(20.95, -0.3, 553.9, 21.3, 0.0, 554.25, mGrn, 'vent');
    pipe([[19.62, 0.0, 554.1], [19.62, 1.65, 554.1]], 0.06, mGrn, 'hrv'); pipe([[21.12, 0.0, 554.1], [21.12, 0.9, 554.1], [20.4, 1.65, 554.1]], 0.06, mGrn, 'hrv');
    // pipe box and mains in the dining ceiling, then down into the plant room
    hbox(10.3, 0.35, 554.9, 16.65, 0.75, 555.28, new THREE.MeshStandardMaterial({ color: 0xc9a77a, transparent: true, opacity: 0.35, depthWrite: false }), 'box', 'Pipe box');
    pair([[10.05, 0.55], [16.0, 0.55], [19.9, 0.55], [19.9, 1.7]], 555.05, 'main');
    pipe([[19.9, 1.7, 555.05], [19.9, 1.7, Z0 + 1.6]], 0.03, mRed, 'main'); pipe([[19.9, 1.79, 555.05], [19.9, 1.79, Z0 + 1.6]], 0.03, mBlue, 'main');
    // shaft through all floors with its risers
    hbox(9.85, 0.45, Z0, 10.25, 1.25, ZR - 0.3, mShaft, 'shaft', 'Service shaft');
    pipe([[9.95, 0.6, Z0 + 0.2], [9.95, 0.6, ZR - 0.4]], 0.03, mRed, 'shaft'); pipe([[10.08, 0.6, Z0 + 0.2], [10.08, 0.6, ZR - 0.4]], 0.03, mBlue, 'shaft');
    pipe([[9.95, 0.85, Z0 + 0.2], [9.95, 0.85, ZR - 0.4]], 0.022, mOrg, 'shaft'); pipe([[10.12, 0.95, Z0 + 0.2], [10.12, 0.95, ZR - 0.4]], 0.02, mGrn, 'shaft');
    pipe([[10.05, 0.55, 555.05], [10.0, 0.6, 555.05]], 0.03, mRed, 'main');
    // first floor
    pair([[9.85, 0.75], [6.25, 0.75]], Z1 + 0.04, 'main'); pair([[10.25, 0.75], [16.75, 0.75]], Z1 + 0.04, 'main');
    hbox(5.45, 0.3, Z1 + 0.3, 6.25, 0.42, Z1 + 0.9, mMan, 'man', 'Manifold M1-W'); hbox(16.35, 0.3, Z1 + 0.3, 17.15, 0.42, Z1 + 0.9, mMan, 'man', 'Manifold M1-E');
    [[17.0, 0.35, 2.4, 'FC-1 2.0 kW'], [20.4, 0.35, 2.4, 'FC-2 2.0 kW'], [24.0, 2.05, 1.6, 'FC-3 2.2 kW'], [5.15, 4.4, 1.1, 'FC-4 1.2 kW']].forEach(f => {
      hbox(f[0], f[1], Z2 - 0.62, f[0] + f[2], f[1] + 0.5, Z2 - 0.32, mFC, 'fc', f[3]); arrow(f[0] + f[2] / 2, f[1] + 0.55, Z2 - 0.6, 0, 1, mBlue);
    });
    hbox(12.1, 0.85, Z2 - 0.6, 12.7, 1.45, Z2 - 0.32, mFC, 'cas', 'FC-5 cassette 1.0 kW');
    ufh(FF_ZONES, Z1 + 0.015);
    // second floor
    pair([[10.25, 0.75], [10.55, 0.75]], Z2 + 0.04, 'main'); pair([[11.35, 0.75], [21.75, 0.75]], Z2 + 0.04, 'main');
    hbox(10.55, 0.3, Z2 + 0.3, 11.35, 0.42, Z2 + 0.9, mMan, 'man', 'Manifold M2-W'); hbox(21.75, 0.3, Z2 + 0.3, 22.55, 0.42, Z2 + 0.9, mMan, 'man', 'Manifold M2-E');
    [[0.5, 0.4, 'FC-6 1.3 kW'], [3.8, 1.85, 'FC-7 1.3 kW'], [17.5, 1.9, 'FC-8 1.3 kW'], [23.8, 0.4, 'FC-9 1.3 kW']].forEach(f => {
      hbox(f[0], f[1], ZR - 0.62, f[0] + 2.0, f[1] + 0.5, ZR - 0.32, mFC, 'fc', f[2]); arrow(f[0] + 1.0, f[1] + 0.55, ZR - 0.6, 0, 1, mBlue);
    });
    ufh(SF_ZONES, Z2 + 0.015);
    // lower floor
    hbox(23.2, 0.4, Z1 - 0.62, 25.4, 0.9, Z1 - 0.32, mFC, 'fc', 'FC-10 2.3 kW'); arrow(24.3, 0.95, Z1 - 0.6, 0, 1, mBlue);
    pair([[19.9, 0.55], [21.0, 0.55]], 555.05, 'main');
    ufh(SB_ZONES, Z0 + 0.015);

    // ---------------------------------------------------------------- room labels
    const roomLabels = ROOMS.map(q => { const [a, b] = site((q[2] + q[4]) / 2, (q[3] + q[5]) / 2); return { t: q[1], p: v3(a, b, LEVELS[q[0]].z + 2.0), lv: q[0] }; });
    const labelBox = document.createElement('div'); labelBox.className = 'labels'; r.domElement.after(labelBox);
    const L = [];
    function mkLabels(arr, cls) { arr.forEach(o => { const e = document.createElement('div'); e.className = 'lab ' + cls; e.textContent = o.t; labelBox.appendChild(e); o.el = e; L.push(o); }); }
    mkLabels(roomLabels, 'room'); mkLabels(hvLabels, 'hv');
    hvLabels.forEach(o => { o.el.addEventListener('click', () => info(o.key)); });

    // ---------------------------------------------------------------- state
    const vis = new Map();
    const S = { x: 0, y: 0, f: Z0, vz: 0, yaw: 0, pitch: 0, mode: 'walk', goal: null, keys: {}, eyeF: Z0, cut: 3, showRooms: true };
    function face(dx, dy) { S.yaw = Math.atan2(-dx, -dy); }
    function place(p) { vis.clear(); const [a, b] = site(p.x, p.y); S.x = a; S.y = b; S.f = p.z; S.eyeF = p.z; S.vz = 0; face(p.dx, p.dy); S.pitch = -0.05; S.goal = null; setMode('walk'); }
    function level() { if (S.mode === 'over') return Math.min(S.cut, 2); const f = S.f; return f >= Z2 - 0.5 ? 2 : f >= Z1 - 0.5 ? 1 : 0; }

    // orbit camera for the cut-away view
    const O = { tx: 24.3, ty: 1.5, tz: 7.8, r: 38, th: -0.85, ph: 0.9 };
    function setCut(n) {
      S.cut = n; const top = n >= 3 ? 1e9 : LEVELS[n].ceil + 0.01;
      houseMeshes.forEach(o => { if (o.userData.maxY === undefined) return; o.visible = !(o.userData.minY > top - E0 - 0.2 && o.userData.minY < 30); });
      HV.children.forEach(o => { if (!o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const y = o.position.y; o.visible = n >= 3 || y < top - E0; });
      document.querySelectorAll('[data-cut]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cut === n)));
    }
    function setMode(m) {
      const lv0 = level(); S.mode = m; $('modeWalk').setAttribute('aria-pressed', String(m === 'walk')); $('modeOver').setAttribute('aria-pressed', String(m === 'over'));
      $('cutRow').hidden = m !== 'over'; box.classList.toggle('over', m === 'over');
      if (m === 'walk') setCut(3); else setCut(Math.min(2, lv0));
    }

    // ---------------------------------------------------------------- input
    const el = r.domElement; el.tabIndex = 0;
    let drag = null;
    el.addEventListener('pointerdown', e => { el.focus(); drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, moved: false }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (S.mode === 'walk') { S.yaw += dx * 0.004; S.pitch = Math.max(-1.3, Math.min(1.3, S.pitch + dy * 0.004)); S.goal = null; }
      else { O.th -= dx * 0.006; O.ph = Math.max(0.15, Math.min(1.45, O.ph - dy * 0.006)); }
    });
    el.addEventListener('pointerup', e => { if (drag && !drag.moved) pick(e); drag = null; });
    el.addEventListener('pointercancel', () => { drag = null; });
    el.addEventListener('wheel', e => { e.preventDefault(); if (S.mode === 'over') O.r = Math.max(8, Math.min(90, O.r * (1 + Math.sign(e.deltaY) * 0.1))); else { cam.fov = Math.max(35, Math.min(90, cam.fov + Math.sign(e.deltaY) * 4)); cam.updateProjectionMatrix(); } }, { passive: false });
    const KM = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run', KeyQ: 'tl', KeyE: 'tr' };
    el.addEventListener('keydown', e => { const k = KM[e.code]; if (k) { S.keys[k] = true; S.goal = null; e.preventDefault(); } });
    el.addEventListener('keyup', e => { const k = KM[e.code]; if (k) { S.keys[k] = false; e.preventDefault(); } });
    el.addEventListener('blur', () => { S.keys = {}; });
    // touch pad: hold buttons
    document.querySelectorAll('[data-hold]').forEach(b => {
      const k = b.dataset.hold;
      const on = e => { e.preventDefault(); S.keys[k] = true; S.goal = null; }, off = () => { S.keys[k] = false; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    });

    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    function pick(e) {
      const rc = el.getBoundingClientRect(); mouse.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(mouse, cam);
      if (HV.visible) { const h = ray.intersectObjects(clickables.filter(o => o.visible), false)[0]; const w = ray.intersectObjects(houseMeshes.filter(o => o.visible), false)[0];
        if (h && (!w || h.distance <= w.distance + 0.3)) { info(h.object.userData.hv, h.object.userData.extra); return; } }
      const w = ray.intersectObjects(houseMeshes.filter(o => o.visible), false).find(i => i.face && Math.abs(i.face.normal.clone().transformDirection(i.object.matrixWorld).y) > 0.7);
      if (!w) return;
      const px = w.point.x, py = w.point.z, z = w.point.y + E0;
      if (S.mode === 'over') { S.x = px; S.y = py; S.f = z; S.eyeF = z; S.vz = 0; S.yaw = O.th + Math.PI; S.pitch = -0.05; setMode('walk'); return; }
      if (Math.abs(z - S.f) < 1.2) S.goal = [px, py];
    }

    // ---------------------------------------------------------------- info card
    function info(key, extra) {
      const d = HV_INFO[key]; if (!d) return;
      $('infoT').textContent = d[0]; $('infoB').textContent = d[1] + (extra ? ' ' + extra : ''); $('info').hidden = false;
    }
    $('infoX').addEventListener('click', () => { $('info').hidden = true; });

    // ---------------------------------------------------------------- minimap
    const mm = $('mini'), mg = mm.getContext('2d');
    const MX0 = PX0 - 1.2, MY0 = PY0 - 2.4, MW = 31.3, MH = 13.2;
    function drawMini() {
      const lv = level(), z = LEVELS[lv].z; const W = mm.width = mm.clientWidth * 2, H = mm.height = mm.clientHeight * 2; const s = Math.min(W / MW, H / MH);
      const X = px => (px - MX0) * s, Y = py => (py - MY0) * s;
      mg.fillStyle = '#f4f1ec'; mg.fillRect(0, 0, W, H);
      mg.fillStyle = '#e4ddd2'; spec.blocks.forEach(b => { if (b[5] > z - 0.05 && b[5] < z + 0.1 && b[2] < z) mg.fillRect(X(b[0]), Y(b[1]), (b[3] - b[0]) * s, (b[4] - b[1]) * s); });
      if (HV.visible) { const zs = [SB_ZONES, FF_ZONES, SF_ZONES][lv]; mg.fillStyle = 'rgba(209,52,47,.18)'; zs.forEach(q => { const [a, b] = site(q[0], q[1]), [c, d] = site(q[2], q[3]); mg.fillRect(X(a), Y(b), (c - a) * s, (d - b) * s); }); }
      mg.fillStyle = '#26221e'; spec.blocks.forEach(b => { if (b[2] <= z + 0.4 && b[5] >= z + 1.9 && b[6] !== 'curtain' && (b[3] - b[0] < 0.45 || b[4] - b[1] < 0.45)) mg.fillRect(X(b[0]), Y(b[1]), Math.max(1.5, (b[3] - b[0]) * s), Math.max(1.5, (b[4] - b[1]) * s)); });
      spec.cyls.forEach(c => { if (c[3] <= z + 0.4 && c[4] >= z + 1.9) { mg.beginPath(); mg.arc(X(c[0]), Y(c[1]), c[2] * s, 0, 7); mg.fill(); } });
      mg.strokeStyle = '#4b8cc9'; mg.lineWidth = 3; spec.glaz.forEach(g => { if (g.z1 <= z + 1.2 && g.z2 >= z + 1.5) { mg.beginPath(); if (g.o === 'h') { mg.moveTo(X(g.a), Y(g.c)); mg.lineTo(X(g.b), Y(g.c)); } else { mg.moveTo(X(g.c), Y(g.a)); mg.lineTo(X(g.c), Y(g.b)); } mg.stroke(); } });
      mg.fillStyle = '#5b544c'; mg.font = `${Math.round(s * 0.55)}px "Schibsted Grotesk", sans-serif`; mg.textAlign = 'center';
      ROOMS.forEach(q => { if (q[0] !== lv) return; const [a, b] = site((q[2] + q[4]) / 2, (q[3] + q[5]) / 2); mg.fillText(q[1], X(a), Y(b)); });
      // player
      const fx = -Math.sin(S.yaw), fy = -Math.cos(S.yaw); const cx = X(S.x), cy = Y(S.y);
      mg.fillStyle = 'rgba(200,55,30,.22)'; mg.beginPath(); mg.moveTo(cx, cy); const a0 = Math.atan2(fy, fx); mg.arc(cx, cy, s * 3, a0 - 0.6, a0 + 0.6); mg.closePath(); mg.fill();
      mg.fillStyle = '#c8371e'; mg.beginPath(); mg.arc(cx, cy, s * 0.32, 0, 7); mg.fill();
      $('lvName').textContent = LEVELS[lv].name + ' · ' + LEVELS[lv].z.toFixed(2);
    }
    mm.addEventListener('click', e => {
      const rc = mm.getBoundingClientRect(); const s = Math.min(rc.width / MW, rc.height / MH);
      const px = (e.clientX - rc.left) / s + MX0, py = (e.clientY - rc.top) / s + MY0; const z = LEVELS[level()].z;
      const g = ground(px, py, z + 0.05); if (Math.abs(g - z) > 0.6 || blocked(px, py, g)) return;
      S.x = px; S.y = py; S.f = g; S.eyeF = g; S.vz = 0; S.goal = null; setMode('walk');
    });

    // ---------------------------------------------------------------- UI wiring
    $('places').innerHTML = PLACES.map((p, i) => `<option value="${i}">${p.n}</option>`).join('');
    $('places').addEventListener('change', e => { place(PLACES[+e.target.value]); el.focus(); });
    $('modeWalk').addEventListener('click', () => setMode('walk'));
    $('modeOver').addEventListener('click', () => { O.tx = PX0 + 14.45; O.tz = PY0 + 3.8; O.ty = LEVELS[Math.min(2, level())].z - E0; O.r = 22; O.th = -0.45; O.ph = 0.7; setMode('over'); });
    document.querySelectorAll('[data-cut]').forEach(b => b.addEventListener('click', () => { setCut(+b.dataset.cut); O.ty = LEVELS[Math.min(2, +b.dataset.cut)].z - E0; }));
    $('hvac').addEventListener('change', e => { HV.visible = e.target.checked; $('tour').hidden = !e.target.checked; if (!e.target.checked) $('info').hidden = true; });
    $('rooms').addEventListener('change', e => { S.showRooms = e.target.checked; });
    document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
      const t = TOUR[+b.dataset.go]; HV.visible = true; $('hvac').checked = true; $('tour').hidden = false; place(t); if (t.p) S.pitch = t.p; info(t.k); el.focus();
    }));
    const TOUR = [
      { x: 18.4, y: 10.2, z: 552.45, dx: 0.5, dy: -1, k: 'hp' },
      { x: 20.9, y: 2.0, z: Z0, dx: -0.4, dy: 1, k: 'tank' },
      { x: 12.0, y: 4.6, z: Z0, dx: -0.3, dy: -1, k: 'box' },
      { x: 11.0, y: 1.9, z: Z1, dx: -0.5, dy: -1, k: 'shaft' },
      { x: 15.2, y: 1.9, z: Z1, dx: 1.4, dy: -1.3, k: 'man' },
      { x: 19.0, y: 5.5, z: Z1, dx: -0.2, dy: -1, k: 'ufh' },
      { x: 20.2, y: 3.7, z: Z1, dx: -0.2, dy: -1, k: 'fc', p: 0.3 },
      { x: 25.0, y: 5.8, z: Z2, dx: -0.1, dy: -1, k: 'fc', p: 0.25 }
    ];

    function resize() { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) { const ro = new ResizeObserver(resize); ro.observe(box); }

    // ---------------------------------------------------------------- loop
    let last = performance.now(), frame = 0;
        function tryMove(dx, dy) {
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.08)); let moved = false;
      for (let i = 0; i < n; i++) {
        const sx = dx / n, sy = dy / n;
        if (!blocked(S.x + sx, S.y, S.f)) { S.x += sx; moved = true; }
        if (!blocked(S.x, S.y + sy, S.f)) { S.y += sy; moved = true; }
        const g = ground(S.x, S.y, S.f); if (g > S.f) S.f = g;
      }
      return moved;
    }
    function walk(dt) {
        const K = S.keys, sp = (K.run ? 3.2 : 1.6) * dt;
        if (K.tl) S.yaw += 1.8 * dt; if (K.tr) S.yaw -= 1.8 * dt;
        let mx = 0, my = 0; const fx = -Math.sin(S.yaw), fy = -Math.cos(S.yaw);
        if (K.f) { mx += fx; my += fy; } if (K.b) { mx -= fx; my -= fy; } if (K.l) { mx += fy; my -= fx; } if (K.r) { mx -= fy; my += fx; }
        if (S.goal) {
          const gx = S.goal[0] - S.x, gy = S.goal[1] - S.y, d = Math.hypot(gx, gy);
          if (d < 0.15) S.goal = null; else { mx = gx / d; my = gy / d; const want = Math.atan2(-mx, -my); let da = want - S.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); S.yaw += da * Math.min(1, dt * 4); }
        }
        const m = Math.hypot(mx, my); if (m > 0) { if (!tryMove(mx / m * sp, my / m * sp) && S.goal) S.goal = null; }
        const g = ground(S.x, S.y, S.f);
        if (g < S.f - 0.01) { S.vz -= 9.8 * dt; S.f = Math.max(g, S.f + S.vz * dt); } else { S.vz = 0; S.f = g; }
        S.eyeF += (S.f - S.eyeF) * Math.min(1, dt * 12);
    }
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; frame++;
      if (S.mode === 'walk') {
        walk(dt);
        cam.position.set(S.x, S.eyeF + EYE - E0, S.y); cam.rotation.set(S.pitch, S.yaw, 0);
      } else {
        cam.position.set(O.tx + O.r * Math.sin(O.ph) * Math.sin(O.th), O.ty + O.r * Math.cos(O.ph), O.tz + O.r * Math.sin(O.ph) * Math.cos(O.th));
        cam.lookAt(O.tx, O.ty, O.tz);
      }
      r.render(scene, cam);
      // labels
      const w = box.clientWidth, h = box.clientHeight, lv = level();
      const doOcc = frame % 12 === 0;
      L.forEach(o => {
        let show = o.lv !== undefined ? (S.showRooms && o.lv === lv) : (HV.visible && (S.mode === 'walk' || (o.hl === lv && !S.showRooms)));
        let p = null;
        if (show) {
          p = o.p.clone().project(cam);
          const dist = cam.position.distanceTo(o.p);
          if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05 || (S.mode === 'walk' && dist > (o.lv !== undefined ? 14 : 12))) show = false;
          if (show && S.mode === 'walk' && (doOcc || !vis.has(o))) {
            const dir = o.p.clone().sub(cam.position).normalize(); ray.set(cam.position, dir); ray.far = dist - 0.4;
            const hit = ray.intersectObjects(houseMeshes, false).find(i => i.object.visible && !(i.object.material && i.object.material.transparent));
            vis.set(o, !hit); ray.far = Infinity;
          }
          if (show && S.mode === 'walk' && vis.get(o) === false) show = false;
        }
        o.el.style.display = show ? '' : 'none';
        if (show) o.el.style.transform = `translate(${(p.x * 0.5 + 0.5) * w}px, ${(-p.y * 0.5 + 0.5) * h}px) translate(-50%, -100%)`;
      });
      if (frame % 3 === 0) drawMini();
      requestAnimationFrame(tick);
    }
    place(PLACES[0]);
    requestAnimationFrame(tick);
    return { S, walk, place, setMode, setCut, cam, r, scene, HV, PLACES, TOUR, info, ground, blocked };
  }
  window.MtskhetaWalk = { start };
})();
