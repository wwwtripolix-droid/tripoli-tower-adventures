/* Tripoli Tower Adventures — المركبات الخمس والراكب بمفاصله */
const Rider = (() => {
  const { cyl, sph, Builder } = World, V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  let mats;
  const patina = (shield, base = '#e2a51f') => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 240; i++) { g.fillStyle = ['rgba(120,62,18,.1)', 'rgba(255,214,90,.12)', 'rgba(70,34,16,.09)'][i % 3]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 60, 4 + r() * 22, r() * 3, 0, 7); g.fill(); }
    if (shield) { g.fillStyle = '#17181c'; g.fillRect(0, 26, 512, 176); g.fillStyle = '#ece9df'; for (let y = 0; y < 8; y++) for (let x = 0; x < 23; x++) if (x < 9 || x > 13) g.fillRect(14 + x * 21.4, 34 + y * 21, 12, 12); g.fillStyle = '#b98f45'; g.fillRect(0, 204, 512, 74); g.fillStyle = '#2a1c14'; g.fillRect(224, 26, 64, 470); const q = g.createLinearGradient(224, 0, 288, 0); q.addColorStop(0, '#5a3c1c'); q.addColorStop(.5, '#d9a433'); q.addColorStop(1, '#5a3c1c'); g.fillStyle = q; g.fillRect(230, 26, 52, 470); g.fillStyle = '#d8dce0'; g.beginPath(); g.arc(256, 372, 34, 0, 7); g.fill(); g.fillStyle = '#6f757b'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(256 + Math.cos(k * .785) * 20, 372 + Math.sin(k * .785) * 20, 4, 0, 7); g.fill(); } g.fillStyle = '#17181c'; g.font = '800 34px "Readex Pro",Tahoma'; g.textAlign = 'center'; g.fillText('البرج', 112, 254); g.fillText('١٠٠', 400, 254); }
    for (let i = 0; i < 170; i++) { g.strokeStyle = i % 4 ? 'rgba(66,34,18,.32)' : 'rgba(255,238,190,.3)'; g.lineWidth = .6 + r() * 1.8; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 44 - 22, y + r() * 26 - 13); g.stroke(); } const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const getMats = () => mats || (mats = {
    pat: new THREE.MeshStandardMaterial({ vertexColors: true, map: patina(), roughness: .34, metalness: .28 }), shield: new THREE.MeshStandardMaterial({ map: patina(1), roughness: .36, metalness: .25, side: THREE.DoubleSide }),
    a: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }), b: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .35 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true })
  });
  const tinted = {}, vmats = c => { const M = getMats(); if (!c) return M; return tinted[c] || (tinted[c] = Object.assign({}, M, { pat: Object.assign(M.pat.clone(), { map: patina(0, c) }), shield: Object.assign(M.shield.clone(), { map: patina(1, c) }) })); };
  let MT = null; const mesh = f => { const B = new Builder(); f(B); const g = B.build(MT || getMats()); g.children.forEach(m => { m.castShadow = true; m.receiveShadow = false; }); return g; };
  const rod = (B, m, a, b, r, col, r2) => { const d = b.clone().sub(a), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); B.geoM(m, cyl(r2 || r, r, L, 10), new THREE.Matrix4().compose(a.clone().lerp(b, .5), q, V(1, 1, 1)), col); };
  const wheel = (B, x, y, z, r, w, tyre, rim, white) => { B.geo('a', new THREE.TorusGeometry(r - w / 2, w / 2, 8, 22), x, y, z, { ry: PI / 2, col: tyre }); if (white) for (const s of [-1, 1]) B.geo('b', new THREE.RingGeometry(r * .5, r * .82, 22), x + s * w * .42, y, z, { ry: s * PI / 2, col: '#f3efe2' }); B.geo('b', cyl(r * .55, r * .55, w * .8, 16), x, y, z, { rz: PI / 2, col: rim }); };

  /* الأرقام: السرعة القصوى، التسارع، الانعطاف، الثبات، القفز */
  const TYPES = {
    skate: { name: 'سكيت بورد', note: 'أقوى الحركات والجرايند', max: 12, acc: 12.5, turn: 3.15, grip: 6, jump: 1.08, mult: 1.3, trick: 'كيك فليب', bars: [3, 4, 5] },
    scooter: { name: 'سكوتر', note: 'سهل ومتوازن للبداية', max: 13, acc: 13.5, turn: 3.35, grip: 8, jump: 1.02, mult: 1.1, trick: 'تيل ويب', bars: [4, 5, 4] },
    bike: { name: 'دراجة', note: 'الأسرع في الممرات الطويلة', max: 16, acc: 12.5, turn: 2.65, grip: 9, jump: 1.05, mult: 1.15, trick: 'لفة المقود', bars: [5, 3, 4] },
    hover: { name: 'هوفر بورد', note: 'دوران في المكان وبطارية تُشحن', max: 11.4, acc: 16, turn: 4.1, grip: 11, jump: .95, mult: 1, trick: 'لفة الإعصار', bars: [2, 5, 3], battery: true },
    vespa: { name: 'السكوتر الأصفر', note: 'تحفة البهو، ثقيل وسريع', max: 17, acc: 11, turn: 2.35, grip: 7, jump: .8, mult: 1.2, trick: 'رفعة الأصفر', bars: [5, 2, 2] }
  };

  function vehicle(type, paint, stage = 0) {
    const G = new THREE.Group(), P = { root: G, wheels: [] }, RM = stage > 1 ? '#ffc51f' : null; let steer; MT = type === 'vespa' ? vmats(paint) : null;
    if (type === 'skate') {
      G.add(mesh(B => {
        for (const [z, l, r, y] of [[0, .52, 0, .125], [.33, .17, -.35, .152], [-.33, .17, .35, .152]]) { B.geo('a', new THREE.BoxGeometry(.215, .016, l), 0, y, z, { rx: r, col: '#1a1a1c' }); B.geo('b', new THREE.BoxGeometry(.21, .014, l), 0, y - .014, z, { rx: r, col: paint || '#e8482c' }); }
        for (const s of [-1, 1]) { B.geo('a', cyl(.1075, .1075, .016, 18), 0, .181, s * .405, { rx: -s * .35, col: '#1a1a1c' }); B.box('b', -.07, .075, s * .24 - .025, .07, .1, s * .24 + .025, '#c9ccd0'); for (const x of [-.085, .085]) B.geo('b', cyl(.032, .032, .035, 12), x, .034, s * .24, { rz: PI / 2, col: RM || (stage ? '#1fd6c8' : '#f6e9c8') }); }
      }));
    } else if (type === 'scooter') {
      G.add(mesh(B => { B.box('a', -.075, .1, -.36, .075, .13, .22, '#17191c'); B.box('b', -.06, .07, -.34, .06, .1, .22, paint || '#20c3b0'); rod(B, 'b', V(0, .09, .2), V(0, .26, .36), .028, paint || '#20c3b0'); wheel(B, 0, .07, -.44, .07, .035, '#1c1c1e', RM || (stage ? '#c9ccd0' : '#ff9d2e')); B.box('b', -.03, .12, -.5, .03, .15, -.36, '#c9ccd0'); }));
      steer = new THREE.Group(); steer.position.set(0, .26, .36); steer.add(mesh(B => { rod(B, 'b', V(0, -.12, .05), V(0, .68, -.1), .02, '#c9ccd0'); wheel(B, 0, -.19, .06, .07, .035, '#1c1c1e', RM || (stage ? '#c9ccd0' : '#ff9d2e')); rod(B, 'b', V(-.27, .72, -.11), V(.27, .72, -.11), .016, '#17191c'); for (const s of [-1, 1]) rod(B, 'a', V(s * .16, .72, -.11), V(s * .28, .72, -.11), .022, '#ff9d2e'); })); P.grip = V(.22, .72, -.11);
    } else if (type === 'bike') {
      const c = paint || '#d92f2a', bb = V(0, .3, 0), seat = V(0, .72, -.2), head = V(0, .74, .36), rear = V(0, .3, -.44);
      G.add(mesh(B => { rod(B, 'b', bb, seat, .02, c); rod(B, 'b', bb, V(0, .62, .4), .024, c); rod(B, 'b', V(0, .68, -.18), head, .02, c); for (const s of [-.05, .05]) { rod(B, 'b', V(s, .3, 0), V(s, .3, -.44), .012, c); rod(B, 'b', V(s, .66, -.17), V(s, .3, -.44), .012, c); } rod(B, 'b', seat, V(0, .84, -.23), .015, '#c9ccd0'); B.geo('a', sph(.11), 0, .87, -.24, { sx: .75, sy: .35, sz: 1.25, col: '#1a1a1c' }); }));
      const bw = z => { const w = mesh(B => { B.geo('a', new THREE.TorusGeometry(.275, .028, 8, 26), 0, 0, 0, { ry: PI / 2, col: '#17181a' }); B.geo('b', new THREE.TorusGeometry(.245, .01, 6, 26), 0, 0, 0, { ry: PI / 2, col: RM || (stage ? '#1b1c20' : '#e9ebee') }); for (let i = 0; i < 9; i++) { const a = i * PI / 9; rod(B, 'b', V(0, Math.cos(a) * .24, Math.sin(a) * .24), V(0, -Math.cos(a) * .24, -Math.sin(a) * .24), .0035, '#d8dce0'); } B.geo('b', cyl(.025, .025, .08, 10), 0, 0, 0, { rz: PI / 2, col: '#30333a' }); }); w.userData.r = .3; P.wheels.push(w); return w; };
      const r = bw(); r.position.copy(rear); G.add(r); P.crank = mesh(B => { B.geo('b', cyl(.075, .075, .012, 18), .05, 0, 0, { rz: PI / 2, col: '#30333a' }); for (const s of [-1, 1]) { rod(B, 'b', V(s * .07, 0, 0), V(s * .08, s * .15, 0), .011, '#c9ccd0'); B.box('a', s * .13 - .045, s * .15 - .01, -.045, s * .13 + .045, s * .15 + .01, .045, '#1a1a1c'); } }); P.crank.position.copy(bb); G.add(P.crank);
      steer = new THREE.Group(); steer.position.copy(head); steer.add(mesh(B => { rod(B, 'b', V(0, -.12, .04), V(0, .1, -.04), .022, c); for (const s of [-.045, .045]) rod(B, 'b', V(s, -.1, .04), V(s, -.44, .16), .014, '#c9ccd0'); rod(B, 'b', V(0, .1, -.04), V(0, .24, -.04), .016, '#c9ccd0'); rod(B, 'b', V(-.3, .27, -.1), V(.3, .27, -.1), .014, '#22252a'); for (const s of [-1, 1]) rod(B, 'a', V(s * .2, .27, -.1), V(s * .32, .27, -.1), .02, '#1a1a1c'); })); const f = bw(); f.position.set(0, -.44, .16); steer.add(f); P.grip = V(.27, .27, -.1);
    } else if (type === 'hover') {
      G.add(mesh(B => { for (const s of [-1, 1]) { B.geo('b', sph(.12), s * .18, .125, 0, { sx: 1.05, sy: .42, sz: .82, col: paint || '#2a53d8' }); B.box('a', s * .18 - .09, .163, -.075, s * .18 + .09, .178, .075, '#17181a'); wheel(B, s * .32, .09, 0, .09, .06, '#1c1c1e', '#c9ccd0'); B.geo('b', new THREE.CylinderGeometry(.112, .112, .1, 20, 1, false, 0, PI), s * .32, .1, 0, { rz: PI / 2, col: paint || '#1d45c8' }); B.box('glow', s * .18 - .06, .11, .09, s * .18 + .06, .13, .1, '#8fe6ff'); } B.geo('b', cyl(.045, .045, .14, 12), 0, .125, 0, { rz: PI / 2, col: '#c9ccd0' }); }));
    } else {
      const y = '#ffffff', pod = (rx, ry, rz, tf = 0, cut = -9) => { const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 - tf * Math.max(0, c); p.setXYZ(i, a * rx * k, Math.max(cut, b * ry * (1 - tf * .5 * Math.max(0, c))), c * rz); } g.computeVertexNormals(); return g; };
      const plate = () => { const nx = 16, ny = 18, P = [], U = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, t = j / ny, w = .285 * (.86 + .14 * Math.sin(PI * Math.min(1, t * 1.1))) * (t > .84 ? Math.sqrt(Math.max(.05, 1 - Math.pow((t - .84) / .16, 2) * .55)) : 1); P.push(u * w, .27 + t * .74, .36 - u * u * .1 - t * .05 + (t < .15 ? (.15 - t) * .5 : 0)); U.push(i / nx, t); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
      const sh = new THREE.Mesh(plate(), (MT || getMats()).shield); sh.castShadow = true; G.add(sh);
      G.add(mesh(B => {
        B.geo('pat', pod(.19, .27, .43, .28, -.2), 0, .5, -.45, { col: y }); for (const q of [-1, 1]) { B.geo('pat', pod(.1, .17, .31, .3, -.13), q * .185, .43, -.47, { col: y }); B.geo('b', new THREE.TorusGeometry(.055, .006, 6, 18), q * .286, .45, -.5, { ry: PI / 2, col: '#d8dce0' }); for (let k = -2; k <= 2; k++) B.box('a', q * .285 - .004, .43 + k * .017, -.54, q * .285 + .004, .437 + k * .017, -.46, '#2a2017'); }
        B.box('pat', -.17, .25, -.2, .17, .285, .34, y); B.geo('pat', cyl(.17, .17, .035, 20), 0, .2675, .32, { col: y }); for (const x of [-.11, -.055, .055, .11]) B.box('a', x - .012, .286, -.12, x + .012, .294, .28, '#1c1c1e'); B.box('pat', -.045, .28, -.15, .045, .34, .3, y);
        B.geo('a', pod(.15, .075, .33, .15, -.04), 0, .795, -.4, { col: '#2e2019' }); B.geo('b', new THREE.TorusGeometry(.15, .008, 6, 28), 0, .762, -.4, { rx: PI / 2, sy: 2.15, col: '#d8dce0' });
        wheel(B, 0, .22, -.6, .22, .1, '#141517', '#aeb4b8', 1); B.geo('b', cyl(.05, .05, .13, 14), 0, .22, -.6, { rz: PI / 2, col: '#6b7076' }); wheel(B, 0, .93, -.93, .2, .085, '#141517', '#aeb4b8', 1); rod(B, 'b', V(-.08, .72, -.78), V(-.08, .95, -.88), .009, '#d8dce0'); rod(B, 'b', V(.08, .72, -.78), V(.08, .95, -.88), .009, '#d8dce0'); rod(B, 'b', V(-.12, .7, -.76), V(.12, .7, -.76), .009, '#d8dce0');
        B.geo('b', cyl(.045, .05, .04, 16), 0, .57, -.885, { rx: PI / 2, col: '#d8dce0' }); B.geo('glow', cyl(.034, .034, .05, 16), 0, .57, -.89, { rx: PI / 2, col: '#d8161b' }); rod(B, 'b', V(.16, .2, -.3), V(.19, .17, -.86), .028, '#8d9298', .034);
      }));
      steer = new THREE.Group(); steer.position.set(0, .78, .46); steer.add(mesh(B => { const y = '#ffffff'; rod(B, 'pat', V(0, -.5, .06), V(0, .24, -.05), .036, y); wheel(B, 0, -.56, .13, .22, .1, '#141517', '#aeb4b8', 1); B.geo('b', cyl(.05, .05, .13, 14), 0, -.56, .13, { rz: PI / 2, col: '#6b7076' }); rod(B, 'b', V(.075, -.56, .13), V(.06, -.3, .07), .018, '#8d9298'); for (let k = 0; k < 6; k++) B.geo('b', new THREE.TorusGeometry(.028, .006, 6, 12), .075, -.5 + k * .03, .11 - k * .006, { rx: PI / 2, col: '#d8dce0' });
        const f = new THREE.SphereGeometry(1, 26, 14, 0, PI * 2, 0, PI / 2), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), t = Math.max(0, z); p.setXYZ(i, p.getX(i) * .105 * (1 - .35 * t * t), p.getY(i) * .2 - t * t * .07, z * .31); } f.computeVertexNormals(); B.geo('pat', f, 0, -.5, .12, { col: y }); B.box('b', -.006, -.31, .06, .006, -.295, .3, '#d8dce0');
        B.geo('pat', new THREE.SphereGeometry(1, 22, 16), 0, .27, .0, { sx: .105, sy: .085, sz: .15, col: y }); B.geo('b', new THREE.TorusGeometry(.083, .013, 10, 28), 0, .275, .135, { col: '#e4e8ec' }); B.geo('b', new THREE.SphereGeometry(.08, 20, 10, 0, PI * 2, 0, PI / 2), 0, .275, .125, { rx: PI / 2, sy: .45, col: '#f2f5f4' }); B.geo('glow', cyl(.05, .05, .01, 20), 0, .275, .158, { rx: PI / 2, col: '#fff8e4' });
        for (const q of [-1, 1]) { rod(B, 'pat', V(q * .07, .27, -.03), V(q * .2, .27, -.085), .034, y, .024); rod(B, 'a', V(q * .2, .27, -.09), V(q * .345, .27, -.09), .021, '#17181a'); B.geo('a', cyl(.026, .026, .012, 14), q * .345, .27, -.09, { rz: PI / 2, col: '#17181a' }); rod(B, 'b', V(q * .15, .262, -.02), V(q * .33, .25, -.02), .006, '#d8dce0'); rod(B, 'b', V(q * .16, .29, -.06), V(q * .27, .47, -.03), .005, '#d8dce0'); B.geo('b', cyl(.055, .055, .014, 20), q * .29, .5, -.025, { rx: PI / 2, col: '#1a1b1d' }); B.geo('b', cyl(.048, .048, .004, 20), q * .29, .5, -.034, { rx: PI / 2, col: '#cfe0ee' }); } })); P.grip = V(.27, .27, -.09);
    }
    if (steer) { G.add(steer); P.steer = steer; } P.type = type; MT = null; return P;
  }

  /* ---------- الراكب ---------- */
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let glT; const glowTex = () => { if (glT) return glT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 63); q.addColorStop(0, '#fff'); q.addColorStop(.45, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return glT = new THREE.CanvasTexture(c); };
  function make(type, who, lk = {}) {
    const root = new THREE.Group(), tilt = new THREE.Group(), man = new THREE.Group(), veh = new THREE.Group(); root.add(tilt); tilt.add(man, veh); const v = vehicle(type, lk.paint, lk.stage || 0); veh.add(v.root);
    const hu = Human.make(who); man.add(hu.root);
    const R = { root, tilt, man, veh, v, type, who, hu, hip: V(0, .9, 0), lean: 0, yaw: 0, tw: 0, ph: 0, sq: 0, sv: 0, was: false, st: {} }, up = V(0, 1, 0);
    if (lk.stage) { /* إضاءة أسفل المركبة بعد التطوير */ const z = { skate: 1.5, hover: 1.1, scooter: 1.6, bike: 2.1, vespa: 2.6 }[type], m = R.glow = new THREE.Mesh(new THREE.PlaneGeometry(type === 'hover' ? 1.7 : 1.15, z), new THREE.MeshBasicMaterial({ map: glowTex(), color: lk.stage > 2 ? '#ff5436' : lk.stage > 1 ? '#ffb000' : '#1fd6c8', transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .02; root.add(m); }
    /* نابض مخمّد: يعطي كل مفصل زخماً وتجاوزاً خفيفاً بدل الانتقال الآلي */
    const spr = (o, k, tg, K, C, dt) => { const n = Math.ceil(dt / .017), h = dt / n; let x = o[k], v = o['_' + k] || 0; if (x === undefined) x = tg; for (let i = 0; i < n; i++) { v += ((tg - x) * K - v * C) * h; x += v * h; } o['_' + k] = v; return o[k] = x; };
    const sprV = (o, k, t, K, C, dt) => { const v = o[k] || (o[k] = { x: t.x, y: t.y, z: t.z }); spr(v, 'x', t.x, K, C, dt); spr(v, 'y', t.y, K, C, dt); spr(v, 'z', t.z, K, C, dt); return t.set(v.x, v.y, v.z); };
    const mix = (a, b, k) => a + (b - a) * k, seed = Math.random() * 50, RX = V(1, 0, 0), ZX = V(0, 0, 1);
    /* speed, steer(-1..1), air, vy, crouch, t, push, trick{kind,p,dir}, man, grind, crash(1→0) */
    R.pose = (s, dt) => {
      const sp = s.speed, K = (a, b, r = 12) => a + (b - a) * (1 - Math.exp(-dt * r)), S = R.st, t = s.t + seed; R.ph += dt * sp; if (R.glow) { R.glow.material.opacity = (s.air ? .18 : .4) + Math.sin(s.t * 3) * .08; R.glow.visible = !(s.crash > 0); }
      if (R.was && !s.air) R.sv += Math.min(5.2, 2.2 + Math.max(0, -(S.vy || 0)) * .42); R.was = s.air; if (s.air) S.vy = s.vy === undefined ? 0 : s.vy; R.sv += (-R.sq * 120 - R.sv * 13) * Math.min(dt, .04); R.sq = Math.min(.34, Math.max(-.07, R.sq + R.sv * Math.min(dt, .04))); /* امتصاص الهبوط بالركبتين */
      S.steer = K(S.steer || 0, s.steer || 0, 12); S.cr = K(S.cr || 0, s.crouch && !s.air ? 1 : 0, 14); S.air = K(S.air || 0, s.air ? 1 : 0, 14); S.grind = K(S.grind || 0, s.grind ? 1 : 0, 10); S.man = K(S.man || 0, s.man ? 1 : 0, 9); S.go = K(S.go || 0, Math.min(1, sp / 7), 5); S.bo = K(S.bo || 0, s.boost ? 1 : 0, 7); S.sl = K(S.sl || 0, s.slide ? 1 : 0, 10);
      const a0 = (sp - (S.ps === undefined ? sp : S.ps)) / Math.max(dt, .004); S.ps = sp; S.ac = K(S.ac || 0, Math.max(-1.3, Math.min(1, a0 / 10)), 9);
      const rest = S.rest = K(S.rest || 0, sp < .55 && !s.push && !s.air && !s.grind && !s.show && !(s.crash > 0) ? 1 : 0, 6);
      const st = S.steer, cr = S.cr, air = S.air, go = S.go, br = Math.sin(t * 2.1), ac = S.ac;
      /* L: ميلان المنعطف بزخم، tk: ضم الركبتين في الهواء، ex: امتداد الانطلاق والهبوط */
      const L = spr(S, 'ln', st * (.25 + .75 * go), 85, 11.5, dt), aL = Math.min(1.2, Math.abs(L)), vy = s.air ? S.vy : 0, tk = spr(S, 'tk', s.air ? Math.max(0, 1 - Math.abs(vy - .4) / 4.6) : 0, 130, 17, dt), rise = s.air ? Math.max(0, Math.min(1, (vy - 1.6) / 3)) : 0;
      const n1 = Math.sin(t * 1.31) * .6 + Math.sin(t * 2.27 + 1) * .4, n2 = Math.sin(t * 1.73 + 2) * .6 + Math.sin(t * 2.9) * .4, n3 = Math.sin(t * .83 + 4), buzz = Math.sin(R.ph * 2.6) * go;
      const hard = s.push && !s.air ? 1 : 0; S.hd = K(S.hd || 0, hard, 5);
      if ((s.push || S.pp < .62) && !s.air) { if (S.pp === undefined) S.pp = .9; S.pp = (S.pp + dt * (.86 + go * .3)) % 1; if (!s.push && S.pp > .62) S.pp = .9; } else S.pp = .9;
      let hip = V(), lean = .1, yaw = 0, twist, look = -L * .85, feet, hands, pole = V(0, 0, 1), poles, footYaw = [0, 0], footPitch = [0, 0], apole = V(0, -.5, -1), apoles, grip = false, nod = 0, roll = 0, tz = 0, tl = 0, pitch = 0, arms = null;
      const idleLook = rest * Math.sin(t * .47) * Math.max(0, Math.sin(t * .21 + 1)) * 1.0;
      if (v.steer) v.steer.rotation.y = -st * (type === 'vespa' ? .34 : .5) * (1 - go * .5) - rest * .28; for (const w of v.wheels) w.rotation.x += sp * dt / .3;
      if (type === 'skate') {
        const c = !s.air ? S.pp : 1, on = c < .62, u = c / .62, pk = on ? Math.sin(u * PI) : 0, sw = on ? Math.sin(u * PI * 2) : 0, heel = Math.max(0, -L), toe = Math.max(0, L);
        const low = .02 * go + cr * .2 + aL * .07 + S.bo * .07 + S.sl * .13 + S.grind * .1 + S.man * .05 + tk * .27 - rise * .04;
        tz = L * .4 - S.sl * L * .12; hip.set(-L * .17 + .012 - heel * .03, .95 - low - pk * .055 + n1 * .005 + br * .004, -.01 + pk * .09 - ac * .045 + n2 * .006 - S.sl * .05);
        yaw = -1.1 + pk * .85 + L * .15 + S.grind * .15; twist = -.76 + pk * .68 - L * .38 + n2 * .03 - rest * .15 - cr * .1; look = -.04 - L * .6 + idleLook;
        lean = .07 + go * .04 + cr * .4 + toe * .1 - heel * .04 + S.bo * .2 + pk * .26 + tk * .34 + ac * .06 + S.sl * .16 + n1 * .01; tl = L * .15;
        feet = [V(-.02, .215, -.225 - cr * .04), V(0, .215, .2 + cr * .02)]; footYaw = [-1.34 + pk * 1.22, -.95 + pk * .7]; poles = [V(-.7, 0, .3 + pk * 1.2 - tk * .4), V(-.5, 0, .85 + pk)];
        if (on) { const z = u < .2 ? -.225 + sm(0, .2, u) * .53 : u < .66 ? .305 - (u - .2) / .46 * .9 : -.595 + sm(.66, 1, u) * .37, y = u < .2 ? .215 - sm(0, .2, u) * .125 + Math.sin(u / .2 * PI) * .07 : u < .66 ? .09 : .09 + sm(.66, .9, u) * .15 + Math.sin(Math.min(1, (u - .66) / .3) * PI) * .1; feet[0].set(-.02 - Math.sin(Math.min(1, u * 1.2) * PI) * .17, y, z); footPitch[0] = u > .46 && u < .95 ? .75 * Math.sin((u - .46) / .49 * PI) : 0; }
        pitch = s.air && !s.trick ? -rise * .42 + Math.max(0, -vy - 1.5) * .02 : 0;
        const e = .04 * go + aL * .42 + air * .7 + S.grind * .7 + S.man * .5 + S.sl * .45; arms = [[.225 + e * .36 + n1 * .012, -.475 + e * .4 + toe * .1 + rise * .16 + cr * .05 + pk * .06 + n2 * .01, .05 + heel * .16 - cr * .2 - S.bo * .2 - toe * .08 - sw * .3 + n2 * .025 - ac * .05], [.235 + e * .4 + n2 * .012, -.455 + e * .42 + heel * .08 + rise * .22 + cr * .06 + pk * .06 + n1 * .01, .1 + heel * .12 - cr * .1 - S.bo * .16 + toe * .06 + sw * .32 + n1 * .025 - ac * .06]]; nod = -.03 - S.bo * .1;
        if (rest > .01) { hip.x = mix(hip.x, -.1 + n3 * .02, rest); hip.y = mix(hip.y, .875 + br * .004, rest); hip.z = mix(hip.z, .0 + n1 * .015, rest); lean = mix(lean, .06, rest); feet[0].lerp(V(-.27, .09, -.17), rest); footYaw[0] = mix(footYaw[0], -1.2, rest); arms = arms.map((a, q) => [mix(a[0], .215, rest), mix(a[1], -.49, rest), mix(a[2], .05 + (q ? n1 : n2) * .02, rest)]); }
      } else if (type === 'hover') {
        const low = go * .015 + cr * .2 + aL * .05 + S.bo * .05 + tk * .24; tz = L * .3; tl = L * .06; hip.set(-L * .11 + n1 * .006, 1.005 - low + br * .004, .035 * go - cr * .1 + ac * .035 + S.bo * .03 + n2 * .006); lean = .02 + go * .08 + cr * .42 + S.bo * .14 + ac * .1 + tk * .25; yaw = -L * .12; twist = -L * .34 + n1 * .03; look = -L * .6 + idleLook;
        feet = [V(-.18, .255, 0), V(.18, .255, 0)]; footYaw = [-.16, .16]; footPitch = [ac * .1, ac * .1]; poles = [V(-.2, 0, 1), V(.2, 0, 1)]; const e = go * .05 + aL * .4 + air * .65; arms = [0, 1].map(q => { const w = q ? L : -L; return [.225 + e * .36, -.48 + e * .36 + w * .12 + (q ? n1 : n2) * .014 + rise * .16 + cr * .05, .05 + go * .02 - ac * .1 - cr * .14 - S.bo * .14 + (q ? n2 : n1) * .03 + (q ? .03 : 0)]; }); roll = -L * .05;
      } else {
        const g = v.steer; grip = true; apoles = [V(-.8 - cr * .3, -.6 + cr * .3, -.4), V(.8 + cr * .3, -.6 + cr * .3, -.4)];
        if (type === 'scooter') {
          const c = !s.air ? S.pp : 1, on = c < .6, u = c / .6, pk = on ? Math.sin(u * PI) : 0, low = go * .015 + cr * .2 + aL * .05 + S.bo * .07 + S.sl * .1 + tk * .27 + S.grind * .08; hip.set(-.01 - L * .08 + pk * .05 + n1 * .006, 1.0 - low - pk * .07 + br * .003, -.115 + pk * .08 - ac * .04 - S.bo * .08 - S.sl * .06 - cr * .1); lean = .1 + go * .05 + cr * .36 + pk * .22 + S.bo * .24 + tk * .28 + ac * .06; twist = -L * .24 + pk * .1; yaw = -.16 - L * .1 - pk * .04; tz = L * .16; tl = L * .42; look = -L * .7 + idleLook; nod = -S.bo * .25 - cr * .15;
          feet = [V(-.035, .215, -.2), V(.03, .215, .08)]; footYaw = [-.5 + pk * .45, -.04]; poles = [V(-.35, 0, 1), V(.15, 0, 1)]; pitch = s.air && !s.trick ? -rise * .3 : 0;
          if (on) { const z = u < .2 ? -.2 + sm(0, .2, u) * .5 : u < .66 ? .3 - (u - .2) / .46 * .96 : -.66 + sm(.66, 1, u) * .46, y = u < .2 ? .215 - sm(0, .2, u) * .125 + Math.sin(u / .2 * PI) * .07 : u < .66 ? .09 : .09 + sm(.66, .9, u) * .15 + Math.sin(Math.min(1, (u - .66) / .3) * PI) * .1; feet[0].set(-.03 - Math.sin(Math.min(1, u * 1.2) * PI) * .16, y, z); footPitch[0] = u > .5 && u < .95 ? .85 * Math.sin((u - .5) / .45 * PI) : 0; }
          if (rest > .01) { hip.lerp(V(-.06 + n3 * .015, .935, -.13), rest); lean = mix(lean, .06, rest); feet[0].lerp(V(-.22, .09, -.12), rest); footYaw[0] = mix(footYaw[0], -.3, rest); }
        } else if (type === 'bike') {
          /* وقوف على الدواسات عند الدفع مع تمايل الدراجة يميناً ويساراً */
          const out = S.so = K(S.so || 0, s.air || s.crouch || s.man || s.boost || (s.push && ac > .12) ? 1 : 0, 6), ped = !s.air && !s.crouch && (s.push || (sp > .6 && sp < 6)); if (ped) v.crank.rotation.x += dt * Math.min(11, 2.4 + sp * .85) * Math.max(s.push ? .5 : 0, Math.min(1, sp / 2)); else { const a = v.crank.rotation.x, q = Math.round((a - PI / 2) / PI) * PI + PI / 2; v.crank.rotation.x += (q - a) * (1 - Math.exp(-dt * 7)); } const c = v.crank.rotation.x, rk = Math.sin(c) * out * S.hd * (1 - air);
          hip.set(Math.sin(c) * .016 - rk * .04 - L * .05, .975 + out * .1 - cr * .16 - tk * .14 + br * .003 + Math.abs(Math.cos(c)) * out * .02 * S.hd, -.245 - S.man * .14 + out * (.13 * (1 - cr) * S.hd - .1 * cr) - ac * .05 - tk * .08); lean = .36 + go * .08 + S.bo * .18 + cr * .2 + tk * .16 + out * S.hd * .08; twist = -L * .24 + rk * .12; tz = -rk * .16 + L * .1; tl = L * .52 + rk * .17; look = -L * .6 + idleLook; nod = -.08 - S.bo * .12;
          feet = [-1, 1].map(q => V(q * .125, .3 + Math.cos(c) * .15 * q + .09, Math.sin(c) * .15 * q - .06)); footPitch = [-1, 1].map(q => .12 + Math.sin(c) * .3 * q); poles = [V(-.12 - Math.max(0, L) * .5, 0, 1), V(.12 + Math.max(0, -L) * .5, 0, 1)]; pitch = s.air && !s.trick ? -rise * .26 : 0;
          if (rest > .01) { hip.lerp(V(-.09, .9 + br * .003, -.16), rest); lean = mix(lean, .34, rest); feet[0].lerp(V(-.3, .09, -.02), rest); footPitch[0] *= 1 - rest; tl += rest * .13; }
        } else {
          hip.set(-L * .05 + n1 * .004, .925 + air * .08 + tk * .02 - buzz * .003, -.2 - ac * .03 - S.bo * .04); lean = .1 + go * .05 + S.bo * .2 - ac * .08 + cr * .2 + n2 * .008; twist = -L * .2; tz = L * .16; tl = L * .46; look = -L * .8 + idleLook; feet = [V(-.14, .375, .14), V(.14, .375, .14)]; poles = [V(-.35 - Math.max(0, L) * .4, .8, .8), V(.35 + Math.max(0, -L) * .4, .8, .8)]; footYaw = [-.12, .12];
          if (rest > .01) { feet[0].lerp(V(-.36, .09, .06), rest); poles[0].set(-.5, .4, .8); hip.x -= rest * .05; tl += rest * .1; lean = mix(lean, .02, rest); }
        }
      }
      hip.y -= R.sq * (type === 'bike' || type === 'vespa' ? .4 : 1); lean += R.sq * 1.25;
      if (twist === undefined) twist = yaw;
      if (arms) { /* الذراعان معلّقتان من الصدر: تتبعان الجذع بزخمهما */
        const f = .47 * Math.sin(lean * .85), h = .47 * Math.cos(lean * .7) * Math.cos(tz * .8), ch = V(hip.x - Math.sin(tz * .8) * .47 + Math.sin((yaw + twist) / 2) * f, hip.y + h, hip.z + Math.cos((yaw + twist) / 2) * f); if (R.sq > .02) for (const a of arms) { a[1] += R.sq * .9; a[0] += R.sq * .5; }
        hands = arms.map((a, q) => V((q ? 1 : -1) * a[0], a[1], a[2]).applyAxisAngle(up, twist).add(ch)); sprV(S, 'h0', hands[0], 95, 15, dt); sprV(S, 'h1', hands[1], 88, 14.5, dt); apoles = [V(-.42, -.3, -.85).applyAxisAngle(up, twist), V(.42, -.3, -.85).applyAxisAngle(up, twist)];
      }
      if (pitch) for (const f of feet) f.applyAxisAngle(RX, pitch); S.pitch = pitch;
      let fall = 0; if (s.crash > 0) { const q = 1 - s.crash; fall = sm(0, .2, q) * (1 - sm(.58, .95, q)); const g = Math.max(fall, sm(0, .1, q) * (1 - sm(.85, 1, q))); if (g > .02) { grip = grip && q < .06; if (!grip) { hands = [V(-.24, 1.2, .42), V(.24, 1.24, .46)]; apoles = [V(-1, -.4, -.3), V(1, -.4, -.3)]; feet = [V(-.14, .1 + fall * .12, -.12 * fall), V(.14, .1, .12 * fall)]; footYaw = [-.1, .1]; footPitch = [fall * .6, fall * .6]; poles = null; pole = V(0, 0, 1); yaw = 0; twist = 0; look = .2; hip.set(0, .84, 0); lean = .15; tz = 0; tl = 0; } } }
      if (grip) { const g = v.steer, bar = q => V(v.grip.x * q, v.grip.y + .035, v.grip.z - .085).applyAxisAngle(up, g.rotation.y).add(g.position); hands = [bar(-1), bar(1)]; }
      if (s.crash > 0) S.h0 = S.h1 = null;
      sprV(S, 'hp', hip, 210, 25, dt); R.hip.copy(hip); R.lean = spr(S, 'le', lean, 130, 20, dt); R.yaw = K(R.yaw, yaw, 14); R.tw = spr(S, 'tw', twist, 100, 13, dt); R.lk = K(R.lk || 0, look, 9); tz = spr(S, 'tz', tz, 120, 19, dt);
      hu.ride({ hip: R.hip, lean: R.lean, yaw: R.yaw, twist: R.tw, look: R.lk, nod, roll, tz, feet, footYaw, footPitch, pole, poles, hands, apole, apoles, grip, breath: br * .012, fast: s.crash > 0 }, dt);
      tilt.rotation.z = K(tilt.rotation.z, s.air ? tl * .5 : tl, 16);
      const mt = -S.man * (type === 'vespa' ? .4 : type === 'hover' ? .2 : .42); veh.rotation.set(mt + (s.trick || s.crash > 0 ? 0 : S.pitch), 0, 0); man.rotation.set(type === 'skate' || type === 'hover' ? mt * .3 : mt, 0, 0); veh.position.set(0, S.man * .06, 0); tilt.rotation.x = 0; tilt.rotation.y = S.grind * (type === 'skate' ? .9 : .25); tilt.position.y = 0; man.position.set(0, man.position.y, 0);
      const tr = s.trick; if (tr) {
        const p = tr.p, e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, a = e * PI * 2;
        if (tr.kind === 'spin') tilt.rotation.y = a * tr.dir; else if (tr.kind === 'flip') { tilt.position.y = .85 - Math.cos(a) * .85; tilt.position.z = -Math.sin(a * tr.dir) * .85; tilt.rotation.x = a * tr.dir; }
        else { if (type === 'skate') { veh.rotation.z = a; veh.position.y = Math.sin(p * PI) * .1; man.position.y = Math.sin(p * PI) * .24; } else if (type === 'scooter') { v.root.children[0].rotation.y = a; man.position.y = Math.sin(p * PI) * .24; } else if (type === 'bike') { v.steer.rotation.y = Math.sin(p * PI) * 1.1; } else if (type === 'hover') { tilt.rotation.y = a * 2; } else { tilt.rotation.x = -Math.sin(p * PI) * .9; } }
        if (tr.kind !== 'flip') tilt.position.z = 0;
      } else { man.position.y = K(man.position.y, 0, 20); tilt.position.z = 0; if (type === 'scooter') v.root.children[0].rotation.y = 0; }
      if (s.crash > 0 && s.hard) { /* سقطة قوية: دحرجة للأمام والمركبة تطير وترتد */ const q = 1 - s.crash, u = sm(.02, .4, q), a = u * PI * 2, hp = Math.sin(u * PI) * .2, back = 1 - sm(.8, .98, q), h = .5; const A = a + fall * 1.42, e2 = sm(.5, .95, u); man.rotation.x = A; man.position.set(0, mix((1 - Math.cos(A)) * h, .1 * fall, e2) + hp, mix(-Math.sin(A) * h, 0, e2) + (.3 * u + fall * .15) * back); const e = Math.exp(-q * 4.5); veh.position.set(.7 * sm(0, .3, q) * back, Math.abs(Math.sin(q * 13)) * e * .85 + .08 * back, 1.7 * sm(0, .45, q) * back); veh.rotation.set(PI * 4 * sm(0, .5, q), 1.3 * sm(0, .5, q) * back, 1.45 * sm(.2, .5, q) * back); }
      else if (s.crash > 0) { const q = 1 - s.crash, f = sm(0, .16, q) * (1 - sm(.9, 1, q)); man.rotation.x = fall * 1.42; man.position.set(0, fall * .1, f * .35 + fall * .15); veh.rotation.z = f * 1.45; veh.position.set(.55 * f, .08 * f, -.35 * f); }
    };
    /* ---------- احتفالية الفوز: لكل راكب احتفاليته ----------
       يترك المركبة، يجري خطوات، ثم يحتفل ووجهه للكاميرا. phi اتجاه الجري، len مسافته، on إشارات المؤثرات */
    const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PV = ['hip', 'f0', 'f1', 'h0', 'h1', 'e0', 'e1'];
    R.party = (T, dt, { phi = 0, len = 0, turn = 0, on = () => {} } = {}) => {
      const run = len > .4 ? len / 3.5 : 0, a = T - run, q = R.pt || (R.pt = { did: {}, y: man.position.y }), ev = (t, n) => { if (a >= t && !q.did[n]) { q.did[n] = 1; on(n.split(':')[0]); } };
      const E = sm(0, 1, run ? cl(T / run) : 1), dist = len * (run ? cl(T / run) : 0); let x = 0, y = 0, z = dist, ry = phi, rx = 0, slide = 0;
      /* المركبة تقف مكانها مائلة على حاملها */
      veh.position.set(len ? 0 : 1.05 * sm(0, .35, T), 0, len ? 0 : -.35 * sm(0, .35, T)); veh.rotation.set(0, 0, (type === 'bike' ? .16 : type === 'vespa' ? .1 : 0) * sm(0, .5, T)); tilt.rotation.set(0, 0, 0); tilt.position.set(0, 0, 0); if (type === 'scooter') { veh.rotation.z = 1.38 * sm(.05, .5, T) ** 2; v.root.children[0].rotation.y = 0; } if (v.steer) v.steer.rotation.y *= 1 - Math.min(1, dt * 6);
      if (run && a < 0) { hu.play('run', dt, 1.22); q.p = null; y = .13 * (1 - sm(0, .22, T)); }
      else {
        const t = a, br = Math.sin(T * 5) * .006; let P = { hip: [0, .92 + br, 0], f0: [-.13, .09, 0], f1: [.13, .09, 0], h0: [-.25, .93, .06], h1: [.25, .93, .06], e0: [-.5, -.3, -.8], e1: [.5, -.3, -.8], lean: .04, nod: 0, fist: 0, tz: 0, yaw: 0, pit: 0 }, rate = 15;
        /* لفّة خفيفة نحو الكاميرا لمن لا يدور في الهواء */
        const face = s0 => { const u = cl((t - s0) / .42); ry = phi + (PI + turn) * sm(0, 1, u); y = Math.sin(u * PI) * .12; };
        if (who === 'bari') { /* جري، قفزة عالية بنصف دورة، وهبوط بساقين مفتوحتين وذراعين إلى الأسفل */
          const j0 = .2, j1 = .92, u = cl((t - j0) / (j1 - j0)); ev(.12, 'jump'); ev(j1, 'land'); ev(j1 + .5, 'roar'); y = 4 * u * (1 - u) * .74; ry = phi + (PI + turn) * sm(.1, .92, u);
          if (t < j0) Object.assign(P, { hip: [0, .76, -.05], f0: [-.14, .09, -.1], f1: [.14, .09, .16], h0: [-.34, .86, -.36], h1: [.34, .86, -.36], lean: .42 });
          else if (t < j1) { const s1 = sm(0, .45, u), s2 = sm(.62, 1, u), k = 1 - s2; rate = 20; Object.assign(P, { hip: [0, .94, 0], f0: [-.1 - .22 * s2, .16 * k + .09, -.12 * k], f1: [.1 + .22 * s2, .22 * k + .09, .05 * k], h0: [-.3 - .16 * s1, .95 + .82 * s1 * k + .1 * s2, .12], h1: [.3 + .16 * s1, .95 + .82 * s1 * k + .1 * s2, .12], e0: [-1, 0, -.3], e1: [1, 0, -.3], lean: -.05, nod: -.2, fist: .3 }); }
          else { const w = t - j1, sq = Math.exp(-w * 7) * .17, sh = Math.exp(-w * 1.1) * Math.sin(w * 34) * .012; rate = 26; Object.assign(P, { hip: [sh, .845 - sq + br, 0], f0: [-.36, .09, .02], f1: [.36, .09, .02], h0: [-.5, .8 + sh, -.16], h1: [.5, .8 + sh, -.16], e0: [-.6, .1, -.9], e1: [.6, .1, -.9], lean: -.12, nod: -.26 + sh * 2, fist: .02, fy: .42 }); }
        } else if (who === 'nouri') { /* شقلبة خلفية ثم يرفع ذراعيه ثم انحناءة شكر */
          face(0); const j0 = .72, j1 = 1.46, u = cl((t - j0) / (j1 - j0)); ev(j0, 'jump'); ev(j1, 'land'); ev(2.1, 'roar');
          if (t > .45 && t < j0) Object.assign(P, { hip: [0, .74, -.08], h0: [-.28, .8, -.4], h1: [.28, .8, -.4], lean: .4 });
          else if (t >= j0 && t < j1) { const A = -2 * PI * sm(.06, .94, u), c = .92; y = 4 * u * (1 - u) * .85 + c - Math.cos(A) * c; z = dist + Math.sin(A) * c * Math.cos(PI); rx = A; const tk = Math.sin(u * PI); rate = 22; Object.assign(P, { hip: [0, .92, 0], f0: [-.12, .09 + .42 * tk, .24 * tk], f1: [.12, .09 + .42 * tk, .24 * tk], h0: [-.24, .95 + .35 * (1 - tk), .32], h1: [.24, .95 + .35 * (1 - tk), .32], lean: .3 * tk }); }
          else if (t >= j1 && t < 3) { const w = t - j1, sq = Math.exp(-w * 7) * .2; Object.assign(P, { hip: [0, .9 - sq + br, 0], f0: [-.2, .09, 0], f1: [.2, .09, 0], h0: [-.46, 1.86, .06], h1: [.46, 1.86, .06], e0: [-1, -.1, -.2], e1: [1, -.1, -.2], lean: -.06, nod: -.12, fist: .1 }); }
          else if (t >= 3) { const b = sm(3, 3.35, t) * (1 - sm(4, 4.4, t)); Object.assign(P, { hip: [0, .92, -.12 * b], lean: .04 + .85 * b, nod: .25 * b, h0: [-.02 - .2 * (1 - b), .95 + .27 * (1 - b) * 0 + .12 * b, .1 + .34 * b], h1: [.34, .92 + .12 * b, -.12 * b + .04], fist: .05 }); }
        } else if (who === 'siraj') { /* يفتح ذراعيه كالطائرة ثم يشير إلى السماء */
          face(0); ev(.5, 'land'); ev(2.55, 'roar'); const s = Math.sin((t - .4) * 3.6), g = sm(.35, .7, t) * (1 - sm(2.4, 2.6, t)), up = sm(2.45, 2.75, t);
          Object.assign(P, { hip: [s * .1 * g, .9 - .035 * Math.abs(s) * g + br, 0], f0: [-.2, .09, 0], f1: [.2, .09, 0], tz: -s * .24 * g, h0: [-.25 - .5 * g - .1 * up, .93 + (.5 - s * .22) * g + .98 * up, .06], h1: [.25 + .5 * g + .1 * up, .93 + (.5 + s * .22) * g + .98 * up, .06], e0: [-.5, -.6, -.4], e1: [.5, -.6, -.4], nod: -.34 * up, lean: .04 - .08 * up, fist: .08 });
        } else if (who === 'hamouda') { /* يستعرض ذراعيه ثم يده على قلبه */
          face(0); ev(.5, 'land'); ev(1.1, 'roar'); const g = sm(.4, .75, t) * (1 - sm(2.7, 2.95, t)), pu = Math.abs(Math.sin((t - .6) * 3.4)) * g, he = sm(2.75, 3.1, t);
          Object.assign(P, { hip: [0, .885 - .03 * pu + br, 0], f0: [-.24, .09, 0], f1: [.24, .09, .02], h0: [-.25 - .1 * g + .2 * he, .93 + (.72 - .03 * pu) * g + .37 * he, .06 + .02 * g + .2 * he], h1: [.25 + .1 * g, .93 + (.72 - .03 * pu) * g, .06 + .02 * g], e0: [-.5 - .9 * g, -.3 + .22 * g, -.8 * (1 - g) - .3 * he], e1: [.5 + .9 * g, -.3 + .22 * g, -.8 * (1 - g)], lean: -.03 - .05 * g + .12 * he, nod: .02 + .16 * he, fist: 1.05 * g + .05 });
        } else { /* أنس: قفزات وقبضات فرح ثم ذراعان مرفوعتان */
          face(0); ev(.5, 'land'); ev(2.3, 'roar'); const c = (t - .45) / .52, on1 = c > 0 && c < 3.4, u = c - Math.floor(c), k = on1 ? Math.sin(u * PI) : 0, sd = Math.floor(c) % 2, up = sm(2.25, 2.5, t); if (on1) y = k * .16; const hi = [sd ? 0 : 1, sd ? 1 : 0].map(w => on1 ? w * k : 0);
          Object.assign(P, { hip: [0, .91 - (on1 ? (1 - k) * .07 : 0) + br, 0], f0: [-.16, .09 + .1 * hi[1], -.06 * hi[1]], f1: [.16, .09 + .1 * hi[0], -.06 * hi[0]], h0: [-.27 - .14 * up, 1.06 + .72 * hi[0] + .76 * up, .24 - .1 * hi[0] - .18 * up], h1: [.27 + .14 * up, 1.06 + .72 * hi[1] + .76 * up, .24 - .1 * hi[1] - .18 * up], e0: [-.6, -.6, -.4], e1: [.6, -.6, -.4], lean: .06 - .1 * up, nod: -.05 - .16 * up, fist: 1.05 });
        }
        const w = 1 - Math.exp(-dt * rate), p = q.p || (q.p = { hip: V(0, .92, 0), f0: V(-.13, .09, .1), f1: V(.13, .09, -.1), h0: V(-.28, 1.05, .2), h1: V(.28, 1, -.1), e0: V(-.5, -.3, -.8), e1: V(.5, -.3, -.8), lean: .15, nod: 0, fist: .2, tz: 0 }); for (const n of PV) p[n].lerp(V(...P[n]), w); for (const n of ['lean', 'nod', 'fist', 'tz']) p[n] += (P[n] - p[n]) * w;
        hu.ride({ hip: p.hip.clone(), lean: p.lean, yaw: 0, twist: 0, look: 0, nod: p.nod, roll: 0, tz: p.tz, feet: [p.f0.clone(), p.f1.clone()], footYaw: [-.12 - (P.fy || 0), .12 + (P.fy || 0)], footPitch: [0, 0], pole: V(0, 0, 1), poles: [V(-.16 - (P.fy || 0), 0, 1), V(.16 + (P.fy || 0), 0, 1)], hands: [p.h0.clone(), p.h1.clone()], apole: V(0, -.5, -1), apoles: [p.e0, p.e1], grip: false, fist: p.fist, breath: br }, dt);
        ev(who === 'nouri' ? 4.6 : 4, 'end');
      }
      man.rotation.set(rx, ry, 0, 'YXZ'); const s = Math.sin(phi), c = Math.cos(phi); man.position.set(z * s, y, z * c); return man.position;
    };
    return R;
  }

  return { TYPES, make };
})();
