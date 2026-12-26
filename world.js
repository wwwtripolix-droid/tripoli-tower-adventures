/* Tripoli Tower Adventures — بناء المكان: البهو، صالة السلالم، الممرات، الطابق العلوي، الساحة والبركيجو */
const World = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const raw = {}, solids = [], cyls = [], rails = [], spots = [], wet = [], outline = [];
  const UP = 5.2, CEIL = 9.4, LOW = 4.2;
  /* المقياس: المعمار يتمدد K مرة، والأشياء تحافظ على حجمها الحقيقي حول مركزها */
  const K = 1.3, RG = { x: 53.3, z0: -89.7, d: 130 }; let MP = { k: 1, x: 0, z: 0 };
  const mx = x => x * MP.k + MP.x, mz = z => z * MP.k + MP.z, ident = f => { const o = MP; MP = { k: 1, x: 0, z: 0 }; try { return f(); } finally { MP = o; } };
  const prop = (x, z, f) => { if (MP.k === 1) return f(); const o = MP; MP = { k: 1, x: x * (K - 1), z: z * (K - 1) }; try { return f(); } finally { MP = o; } }, mv = p => V(mx(p.x), p.y, mz(p.z));
  const at2 = f => (B, x, z, ...r) => { const X = mx(x), Z = mz(z); return ident(() => f(B, X, Z, ...r)); }, at3 = f => (B, x, y, z, ...r) => { const X = mx(x), Z = mz(z); return ident(() => f(B, X, y, Z, ...r)); };
  const addCyl = c => { c.x = mx(c.x); c.z = mz(c.z); cyls.push(c); }, addLine = l => outline.push([mx(l[0]), mz(l[1]), mx(l[2]), mz(l[3])]), addWet = w => { w.x = mx(w.x); w.z = mz(w.z); wet.push(w); };
  const lin = c => new THREE.Color(c).convertSRGBToLinear();

  /* ---------- تجميع الأشكال: شبكة واحدة لكل خامة ---------- */
  const FINE = { paint: 2.4, gloss: 2.4, rp: 1.7, rg: 3, fu: 3, fg: 3, back: 1.15, chrome: 3, wood: 1.5, red: .8, ceil: 1.6, floorUp: .55, marble: 1, dark: 1, pave: 2.4, asphalt: 3, stone: 3, tower: 6, planks: .6, gran: 2.4, twin: 9, imad: 14, hotel: 14, city: 14, old: 5 }, FLATLM = /^(floor|redF|green|cream|water)$/, NOTESS = /^(floor|redF|green|cream|water|glow|ads|sky|twr|glassShop|glassRail|leaf|frost|sign|brand)$/;
  const uniq = k => { const m = new Map(), id = new Uint32Array(k.p.length / 3), P = k.p, N = k.n; let n = 0; for (let i = 0; i < id.length; i++) { const a = i * 3, h = Math.round(P[a] * 100) + '_' + Math.round(P[a + 1] * 100) + '_' + Math.round(P[a + 2] * 100) + '_' + (Math.round(N[a] * 6) * 169 + Math.round(N[a + 1] * 6) * 13 + Math.round(N[a + 2] * 6)); let v = m.get(h); if (v === undefined) { v = n++; m.set(h, v); } id[i] = v; } return { id, n }; };
  class Builder {
    constructor(t) { this.b = {}; this.t = t; }
    bucket(m) { return this.b[m] || (this.b[m] = { p: [], n: [], u: [], c: [] }); }
    tri(m, pts, n, uvs, col) {
      const k = this.bucket(m);
      for (let i = 0; i < 3; i++) { k.p.push(pts[i].x, pts[i].y, pts[i].z); k.n.push(n.x, n.y, n.z); k.u.push(uvs[i][0], uvs[i][1]); k.c.push(col.r, col.g, col.b); }
    }
    quad4(m, a, b, c, d, uv, col) { this.q4(m, mv(a), mv(b), mv(c), mv(d), uv, col); }
    q4(m, a, b, c, d, uv, col = '#fff') {
      const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), C = lin(col);
      uv = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
      if (this.t && !NOTESS.test(m)) { const st = (FINE[m] || 1.1) * (this.sc && /^(gloss|paint|chrome|glow)$/.test(m) ? 4 : 1), nu = Math.min(22, Math.ceil(a.distanceTo(b) / st - .05)) || 1, nv = Math.min(22, Math.ceil(a.distanceTo(d) / st - .05)) || 1; if (nu * nv > 1) { const pt = (u, v) => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v), q = (u, v) => [0, 1].map(i => (uv[0][i] * (1 - u) + uv[1][i] * u) * (1 - v) + (uv[3][i] * (1 - u) + uv[2][i] * u) * v); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, A = pt(u0, v0), Bq = pt(u1, v0), Cq = pt(u1, v1), D = pt(u0, v1), x = q(u0, v0), y = q(u1, v0), z = q(u1, v1), w = q(u0, v1); this.tri(m, [A, Bq, Cq], n, [x, y, z], C); this.tri(m, [A, Cq, D], n, [x, z, w], C); } return; } }
      this.tri(m, [a, b, c], n, [uv[0], uv[1], uv[2]], C); this.tri(m, [a, c, d], n, [uv[0], uv[2], uv[3]], C);
    }
    /* لوحة عمودية مواجهة للاتجاه n */
    panel(m, x, y, z, nx, nz, w, h, r = [0, 0, 1, 1], col) {
      if (MP.k !== 1 && m !== 'ads') { w *= MP.k; if (/^(marble|dark|red)$/.test(m)) r = [r[0], r[1], r[0] + (r[2] - r[0]) * MP.k, r[3]]; } x = mx(x); z = mz(z);
      const rx = nz, rz = -nx, X = rx * w / 2, Z = rz * w / 2, H = h / 2;
      this.q4(m, V(x - X, y - H, z - Z), V(x + X, y - H, z + Z), V(x + X, y + H, z + Z), V(x - X, y + H, z - Z),
        [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], col);
    }
    flat(m, x0, z0, x1, z1, y, down, s = 2, col) {
      x0 = mx(x0); x1 = mx(x1); z0 = mz(z0); z1 = mz(z1); const U = (x, z) => [x / s, z / s];
      if (down) this.q4(m, V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1), [U(x0, z0), U(x1, z0), U(x1, z1), U(x0, z1)], col);
      else this.q4(m, V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), [U(x0, z1), U(x1, z1), U(x1, z0), U(x0, z0)], col);
    }
    box(m, x0, y0, z0, x1, y1, z1, col, s = 1.6) {
      x0 = mx(x0); x1 = mx(x1); z0 = mz(z0); z1 = mz(z1); const q = (a, b, c, d, u) => this.q4(m, a, b, c, d, u.map(t => [t[0] / s, t[1] / s]), col);
      q(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      q(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), [[x1, y0], [x0, y0], [x0, y1], [x1, y1]]);
      q(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), [[z1, y0], [z0, y0], [z0, y1], [z1, y1]]);
      q(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
      q(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
      if (y0 > .02) q(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    }
    geo(m, g, x, y, z, o = {}) {
      const M = new THREE.Matrix4().compose(V(mx(x), y, mz(z)), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), V(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
      if (this.sc && MP.k !== 1) { const a = mx(x), b = mz(z); M.premultiply(new THREE.Matrix4().makeTranslation(-a, 0, -b)).premultiply(new THREE.Matrix4().makeScale(MP.k, 1, MP.k)).premultiply(new THREE.Matrix4().makeTranslation(a, 0, b)); }
      this.geoM(m, g, M, o.col);
    }
    geoM(m, g, M, col = '#fff') {
      const t = g.index ? g.toNonIndexed() : g.clone(); t.applyMatrix4(M);
      const k = this.bucket(m), C = lin(col), P = t.attributes.position, N = t.attributes.normal, U = t.attributes.uv;
      for (let i = 0; i < P.count; i++) { k.p.push(P.getX(i), P.getY(i), P.getZ(i)); k.n.push(N.getX(i), N.getY(i), N.getZ(i)); k.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); k.c.push(C.r, C.g, C.b); }
    }
    build(mats, light) {
      const G = new THREE.Group();
      for (const m in this.b) {
        const k = this.b[m], N = k.p.length / 3, li = light && light(m, k), L = li && li.o, cells = {};
        for (let t = 0; t < N; t += 3) { const x = (k.p[t * 3] + k.p[t * 3 + 3] + k.p[t * 3 + 6]) / 3, z = (k.p[t * 3 + 2] + k.p[t * 3 + 5] + k.p[t * 3 + 8]) / 3, c = this.t ? (this.sc ? Math.round(x / 60) + '_' + Math.floor(z / 60) : /^(fu|fg|leaf|chrome)$/.test(m) ? Math.round(x / 22) + '_' + Math.floor((z + 23.4) / 22) : Math.round(x / 38) + '_' + Math.floor((z + 23.4) / 40)) : 0; (cells[c] || (cells[c] = [])).push(t); }
        const vc = mats[m].vertexColors, head = li && new Int32Array(li.n).fill(-1);
        for (const c in cells) {
          const T = cells[c], n = T.length * 3, g = new THREE.BufferGeometry(), me = new THREE.Mesh(g, mats[m]);
          /* دمج الرؤوس المتطابقة: يخفف العمل على معالج الرسوم في الهاتف */
          const src = [], ix = n > 65535 ? new Uint32Array(n) : new Uint16Array(n), nx = []; let w = 0; for (const t of T) for (let q = 0; q < 3; q++) { const v = t + q; let e = -1; if (li) for (e = head[li.id[v]]; e >= 0; e = nx[e]) { const a = src[e]; if (Math.abs(k.u[a * 2] - k.u[v * 2]) < 1e-4 && Math.abs(k.u[a * 2 + 1] - k.u[v * 2 + 1]) < 1e-4 && (!vc || (k.c[a * 3] === k.c[v * 3] && k.c[a * 3 + 1] === k.c[v * 3 + 1] && k.c[a * 3 + 2] === k.c[v * 3 + 2]))) break; } if (e < 0) { e = src.length; src.push(v); if (li) { nx.push(head[li.id[v]]); head[li.id[v]] = e; } } ix[w++] = e; }
          if (li) for (const v of src) head[li.id[v]] = -1;
          const at = (a, w) => { const o = new Float32Array(src.length * w); for (let i = 0; i < src.length; i++) for (let q = 0; q < w; q++) o[i * w + q] = a[src[i] * w + q]; return new THREE.BufferAttribute(o, w); };
          g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setAttribute('position', at(k.p, 3)); g.setAttribute('normal', at(k.n, 3)); g.setAttribute('uv', at(k.u, 2)); if (vc) g.setAttribute('color', at(k.c, 3)); if (L) g.setAttribute('bk', at(L, 3));
          g.computeBoundingSphere(); me.name = m; me.receiveShadow = !/glow|ads|sky|leaf/.test(m); G.add(me);
        }
      }
      return G;
    }
  }

  const cyl = (rt, rb, h, n = 14) => new THREE.CylinderGeometry(rt, rb, h, n);
  const sph = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);

  /* ---------- التصادم ---------- */
  const solid = (x0, x1, z0, z1, y0, y1, o) => { x0 = mx(x0); x1 = mx(x1); z0 = mz(z0); z1 = mz(z1); const s = Object.assign({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1 }, o); solids.push(s); return s; };
  /* منحدر: ya الارتفاع عند الإحداثي الأصغر و yb عند الأكبر */
  const ramp = (x0, x1, z0, z1, axis, ya, yb, thick, o) => solid(x0, x1, z0, z1, 0, Math.max(ya, yb), Object.assign({ axis, ya, yb, thick }, o));
  const topAt = (s, x, z) => s.axis ? s.ya + (s.yb - s.ya) * Math.min(1, Math.max(0, s.axis === 'z' ? (z - s.z0) / (s.z1 - s.z0) : (x - s.x0) / (s.x1 - s.x0))) : s.y1;
  const botAt = (s, x, z) => s.axis ? (s.thick ? topAt(s, x, z) - s.thick : 0) : s.y0;
  const rail = (a, b, kind) => rails.push({ a: mv(V(...a)), b: mv(V(...b)), kind });

  function ground(x, z, y, step = .24) {
    let h = 0, hit = null;
    for (const s of solids) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || s.wall) continue;
      const t = topAt(s, x, z);
      if (t <= y + step && t > h) { h = t; hit = s; }
    }
    return { h, s: hit };
  }
  /* يدفع الدائرة خارج الجدران ويعيد اتجاه الصدمة */
  function collide(p, r, height, step = .24) {
    let nx = 0, nz = 0;
    for (const s of solids) {
      if (p.x < s.x0 - r || p.x > s.x1 + r || p.z < s.z0 - r || p.z > s.z1 + r) continue;
      const cx = Math.min(s.x1, Math.max(s.x0, p.x)), cz = Math.min(s.z1, Math.max(s.z0, p.z));
      if (topAt(s, cx, cz) <= p.y + step || botAt(s, cx, cz) >= p.y + height) continue;
      let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-4) { dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; }
      else {
        const e = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        dx = e[1]; dz = e[2]; p.x += dx * (e[0] + r); p.z += dz * (e[0] + r);
      }
      nx += dx; nz += dz;
    }
    for (const c of cyls) {
      if (p.y + .1 > c.y1 || p.y + height < c.y0) continue;
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), R = r + c.r;
      if (d < R && d > 1e-4) { p.x = c.x + dx / d * R; p.z = c.z + dz / d * R; nx += dx / d; nz += dz / d; }
    }
    const l = Math.hypot(nx, nz); return l > 0 ? { x: nx / l, z: nz / l } : null;
  }
  function blocked(x, y, z) {
    for (const s of solids) if (x > s.x0 - .12 && x < s.x1 + .12 && z > s.z0 - .12 && z < s.z1 + .12 && y < topAt(s, x, z) + .1 && y > botAt(s, x, z) - .1) return true;
    for (const c of cyls) if (c.r > .3 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r + .1) return true;
    return false;
  }
  /* سقف المكان الذي تقف فيه الكاميرا */
  function roof(x, z, y) {
    x /= K; z /= K; if (z < -68.3 || z > 30.2) return 60; if (z > 18) return LOW - .25;
    const ax = Math.abs(x);
    if ((z > -18 ? ax > 18 : ax > 11)) return LOW - .25;
    if (y < 4.4) {
      if (z > -18 && (ax > 12.6 || z > 12.6 || z < -12.6)) return 4.35;
      if (z <= -18 && (ax > 6.3 || (z < -37.6 && z > -45.4))) return 4.35;
    }
    return 9.1;
  }

  /* ---------- رسم اللوحات على Canvas ---------- */
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const F = (s, w = 700) => `${w} ${s}px "Readex Pro", Tahoma, sans-serif`;
  const SHOPS = [
    ['نسمة للسفر والسياحة', 'NASMA TRAVEL', '#f4f6f8', '#0c5e8a'], ['أفق الصحراء للطيران', 'SAHARA HORIZON AIR', '#ffffff', '#c8401c'],
    ['مصرف المرسى', 'AL MARSA BANK', '#131a22', '#e24a3a'], ['النخبة للحاسبات', 'ELITE COMPUTERS', '#eef2f4', '#0a7a6c'],
    ['رفيق لتأجير السيارات', 'RAFIQ RENT A CAR', '#c4161f', '#ffffff'], ['مكتب البيان للترجمة', 'AL BAYAN TRANSLATION', '#1b3f86', '#ffe08a'],
    ['واحة للتأمين', 'WAHA INSURANCE', '#0f7f45', '#ffffff'], ['تذكرة إكسبريس', 'TICKET EXPRESS', '#ffcf2e', '#22222a']
  ];
  function signAtlas() {
    const [c, g] = canvas(2048, 1024);
    SHOPS.forEach((s, i) => { const x = (i % 2) * 1024, y = (i >> 1) * 256; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 1024, 256); g.clip(); g.fillStyle = s[2]; g.fillRect(0, 0, 1024, 256); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 256);
      g.fillStyle = s[3]; g.strokeStyle = s[3]; g.lineWidth = 9; g.translate(904, 128); const k = i % 4; if (k === 0) { g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-34, 22); g.lineTo(44, -34); g.lineTo(14, 40); g.lineTo(2, 10); g.fill(); } else if (k === 1) { g.beginPath(); g.moveTo(-60, 26); g.quadraticCurveTo(0, -60, 62, -34); g.quadraticCurveTo(10, -14, -10, 34); g.fill(); g.fillRect(-50, 42, 96, 8); } else if (k === 2) { g.rotate(Math.PI / 4); g.strokeRect(-36, -36, 72, 72); g.rotate(Math.PI / 4); g.strokeRect(-36, -36, 72, 72); } else { for (let a = 0; a < 3; a++) g.fillRect(-46 + a * 34, 40 - a * 34, 24, 14 + a * 34); }
      g.translate(-904, -128); g.textAlign = 'right'; g.textBaseline = 'middle'; g.direction = 'rtl'; let z = 104; do { g.font = F(z, 700); z -= 3; } while (g.measureText(s[0]).width > 760); g.fillText(s[0], 810, 106); g.direction = 'ltr'; g.font = F(38, 600); g.fillText(s[1], 810, 200); g.restore(); });
    return tex(c);
  }
  /* لوحة ماردين من صورة المكتب نفسها، ولوحة إير كايرو بالاسم فقط */
  function brandAtlas() {
    const [c, g] = canvas(1024, 1024); g.fillStyle = '#f7f9fa'; g.fillRect(0, 0, 1024, 1024); const t = tex(c), im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, 1024, 256); t.needsUpdate = true; }; im.src = 'img/mardin.jpg';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#1d2f5c'; g.font = F(104, 800); g.fillText('إير كايرو للطيران', 512, 350); g.direction = 'ltr'; g.font = F(58, 700); g.fillStyle = '#e2562c'; g.fillText('AIR CAIRO', 512, 456);
    g.fillStyle = '#3d4852'; g.fillRect(0, 512, 1024, 256); g.fillStyle = '#c9b67e'; g.font = F(110, 700); g.fillText('WELCOME', 512, 646);
    return t;
  }
  const BR = i => [.003, 1 - (i + 1) * .25 + .003, .997, 1 - i * .25 - .003];
  function backAtlas() {
    const [c, g] = canvas(2048, 1024); const W0 = ['#d8d2c6', '#c9d3da', '#2a2f36', '#e2e2de', '#e8dfd2', '#cbb893', '#d5dfd6', '#ece4cf'];
    for (let i = 0; i < 8; i++) { const x = (i % 4) * 512, y = (i >> 2) * 512; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); g.fillStyle = W0[i]; g.fillRect(0, 0, 512, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,.1)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
      const fr = (a, b, w, h, f) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(a + 5, b + 7, w, h); g.fillStyle = '#23211f'; g.fillRect(a, b, w, h); g.save(); g.beginPath(); g.rect(a + 5, b + 5, w - 10, h - 10); g.clip(); f(a + 5, b + 5, w - 10, h - 10); g.restore(); };
      const land = (h1, h2, k) => (a, b, w, h) => { const q = g.createLinearGradient(0, b, 0, b + h); q.addColorStop(0, h1); q.addColorStop(1, h2); g.fillStyle = q; g.fillRect(a, b, w, h); g.fillStyle = k; for (let m = 0; m < 5; m++) { g.beginPath(); g.moveTo(a + m * w / 4 - 40, b + h); g.lineTo(a + m * w / 4 + 6, b + h * (.45 + (m % 2) * .18)); g.lineTo(a + m * w / 4 + 60, b + h); g.fill(); } };
      if (i === 0 || i === 7) { fr(40, 90, 190, 130, land('#ff9d5c', '#5b2a55', '#2a1636')); fr(262, 90, 90, 130, land('#63b6ea', '#e8dcb8', '#8a6b42')); fr(376, 90, 96, 130, land('#0c3f6e', '#49a6c8', '#0d2b3e')); g.fillStyle = 'rgba(70,60,50,.8)'; g.fillRect(40, 270, 432, 9); for (let k = 0; k < 24; k++) { g.fillStyle = ['#8f2f22', '#2b5c86', '#d9c9a6', '#3a3f44', '#5b7a4a'][k % 5]; g.fillRect(48 + k * 17, 270 - 34 - (k * 7) % 16, 13, 34 + (k * 7) % 16); } }
      else if (i === 1 || i === 5) { fr(70, 80, 372, 190, (a, b, w, h) => { g.fillStyle = '#16456b'; g.fillRect(a, b, w, h); g.fillStyle = '#d9c79c'; for (const [u, z, r] of [[.2, .35, 40], [.27, .7, 26], [.5, .3, 30], [.53, .62, 42], [.75, .35, 52], [.87, .78, 22]]) { g.beginPath(); g.ellipse(a + w * u, b + h * z, r, r * .7, u * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([5, 5]); g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(a + w * .53, b + h * .42); g.quadraticCurveTo(a + w * (.2 + k * .16), b - 20 + k * 30, a + w * (.15 + k * .18), b + h * (.3 + (k % 3) * .2)); g.stroke(); } g.setLineDash([]); }); }
      else if (i === 2) { g.fillStyle = '#6d4630'; g.fillRect(0, 150, 512, 130); g.strokeStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * 46, 150); g.lineTo(k * 46, 280); g.stroke(); } g.save(); g.translate(256, 214); g.strokeStyle = '#e24a3a'; g.lineWidth = 9; for (let r = 0; r < 2; r++) { g.strokeRect(-34, -34, 68, 68); g.rotate(Math.PI / 4); } g.restore(); }
      else { for (let r = 0; r < 4; r++) { g.fillStyle = '#6f675c'; g.fillRect(30, 130 + r * 72, 452, 8); for (let k = 0; k < 13; k++) { g.fillStyle = ['#22262b', '#c9ccd0', '#2f6fb0', '#a8332a', '#e9e4d8'][(k * 3 + r + i) % 5]; const h = 26 + (k * 11 + r * 5) % 26; g.fillRect(38 + k * 34, 130 + r * 72 - h, 27, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(38 + k * 34, 130 + r * 72 - h, 5, h); } } } g.restore(); }
    return tex(c);
  }
  /* بلاط من صور البرج: كل بلاطة قطعة مختلفة مع فاصل رفيع وميلان بسيط يكسر الانعكاس */
  function tiles(file, cols, rows, o) {
    const S = 1024, [c, g] = canvas(S, S), [cn, gn] = canvas(512, 512); g.fillStyle = o.col; g.fillRect(0, 0, S, S); gn.fillStyle = 'rgb(128,128,255)'; gn.fillRect(0, 0, 512, 512); const T = tex(c, 1), Nn = new THREE.CanvasTexture(cn); Nn.wrapS = Nn.wrapT = THREE.RepeatWrapping; T.repeat.set(o.rx, o.ry); Nn.repeat.set(o.rx, o.ry); T.anisotropy = 8;
    let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, w = S / cols, h = S / rows, im = new Image();
    im.onload = () => { for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const z = o.zoom || 1, sw = Math.min(512, w * z), sh = Math.min(512, h * z); g.save(); g.translate((x + .5) * w, (y + .5) * h); if (r() > .5) g.scale(-1, 1); if (r() > .5) g.scale(1, -1); g.filter = `brightness(${o.br})`; g.drawImage(im, r() * (512 - sw), r() * (512 - sh), sw, sh, -w / 2, -h / 2, w, h); g.filter = 'none'; const v = (r() - .5) * o.vary; g.fillStyle = v > 0 ? `rgba(255,214,190,${v})` : `rgba(12,4,2,${-v})`; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); g.strokeStyle = o.joint; g.lineWidth = o.jw; g.strokeRect(x * w, y * h, w, h); const k = 512 / S, a = (r() - .5) * 5, b = (r() - .5) * 5; gn.fillStyle = `rgb(${128 + a | 0},${128 + b | 0},255)`; gn.fillRect(x * w * k, y * h * k, w * k, h * k); gn.fillStyle = 'rgb(88,128,238)'; gn.fillRect(x * w * k, y * h * k, 1.4, h * k); gn.fillStyle = 'rgb(128,88,238)'; gn.fillRect(x * w * k, y * h * k, w * k, 1.4); } T.needsUpdate = Nn.needsUpdate = true; }; im.src = 'img/' + file; return { map: T, normalMap: Nn, normalScale: new THREE.Vector2(.8, .8) };
  }
  function adAtlas() {
    const [c, g] = canvas(1024, 1024), cell = (i, f) => { g.save(); g.beginPath(); g.rect((i % 2) * 512, (i >> 1) * 256, 512, 256); g.clip(); g.translate((i % 2) * 512, (i >> 1) * 256); f(); g.restore(); };
    const T = (s, x, y, z, col, al = 'right', w) => { g.font = F(z, w); g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(s, x, y); };
    const grad = (a, b) => { const q = g.createLinearGradient(0, 0, 512, 256); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 512, 256); };
    cell(0, () => { grad('#17b6e0', '#0877ae'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(150, 140, 110, 15, -.18, 0, 7); g.fill(); g.beginPath(); g.moveTo(140, 142); g.lineTo(40, 206); g.lineTo(82, 206); g.lineTo(190, 136); g.fill(); g.beginPath(); g.moveTo(46, 160); g.lineTo(18, 104); g.lineTo(48, 104); g.lineTo(86, 150); g.fill(); T('في الموعد', 482, 92, 58, '#fff'); T('أفق الصحراء للطيران', 482, 156, 26, '#eafaff', 'right', 500); });
    cell(1, () => { grad('#1d0f3a', '#d4442f'); g.fillStyle = '#ffd23e'; g.beginPath(); g.arc(120, 150, 60, 0, 7); g.fill(); g.fillStyle = '#140a22'; g.fillRect(0, 196, 512, 60); g.beginPath(); g.moveTo(40, 196); g.lineTo(60, 164); g.lineTo(98, 160); g.lineTo(122, 134); g.lineTo(190, 134); g.lineTo(222, 162); g.lineTo(262, 170); g.lineTo(268, 196); g.fill(); g.fillStyle = '#333'; for (const q of [92, 220]) { g.beginPath(); g.arc(q, 196, 19, 0, 7); g.fill(); } T('سباق طرابلس', 490, 80, 48, '#fff'); T('قريباً على الشط', 490, 140, 26, '#ffd9a0', 'right', 500); });
    cell(2, () => { grad('#ff8a1c', '#e8352c'); const cup = (x, c, h) => { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x - 32, 60); g.lineTo(x + 32, 60); g.lineTo(x + 24, 226); g.lineTo(x - 24, 226); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 30, h); g.lineTo(x + 30, h); g.lineTo(x + 23, 222); g.lineTo(x - 23, 222); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 2, 120); g.lineTo(x + 20, 26); g.stroke(); g.fillStyle = '#ffd23e'; g.beginPath(); g.arc(x - 28, 60, 18, 0, 7); g.fill(); g.fillStyle = '#ff9d2e'; g.beginPath(); g.arc(x - 28, 60, 13, 0, 7); g.fill(); }; cup(66, '#ffb01f', 84); cup(150, '#7fc93f', 96); T('عصائر هافانا', 492, 92, 50, '#fff', 'right', 800); T('طاقة وحلويات للمتسابقين', 492, 152, 24, '#fff3d6', 'right', 600); });
    cell(3, () => { grad('#0e9c50', '#056b38'); for (let i = 0; i < 26; i++) { g.fillStyle = ['#7ee06a', '#b5f09a', '#ffffff33'][i % 3]; g.fillRect((i * 97) % 220, (i * 61) % 250, 24, 24); } T('كن على اتصال', 484, 100, 50, '#fff'); T('باقات البيان للأعمال', 484, 162, 28, '#d8ffe0', 'right', 500); });
    cell(4, () => { grad('#0a1a5c', '#1f6fe0'); T('سوق المركبات', 484, 82, 50, '#fff'); T('سكيت، سكوتر، دراجة، هوفر', 484, 146, 28, '#bfe0ff', 'right', 500); g.strokeStyle = '#ffd23e'; g.lineWidth = 9; g.beginPath(); g.arc(70, 182, 34, 0, 7); g.moveTo(224, 182); g.arc(190, 182, 34, 0, 7); g.moveTo(70, 182); g.lineTo(110, 122); g.lineTo(170, 122); g.lineTo(130, 182); g.lineTo(70, 182); g.moveTo(190, 182); g.lineTo(164, 98); g.lineTo(188, 94); g.stroke(); });
    cell(5, () => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#8e1f22'; for (const y of [0, 86, 172]) { g.fillRect(8, y + 8, 60, 70); } [['الخروج إلى الساحة', 44], ['السلالم المتحركة', 130], ['عصائر هافانا', 214]].forEach(([s, y]) => T(s, 440, y, 40, '#222', 'right', 600)); g.fillStyle = '#fff'; for (const y of [44, 130, 214]) { g.beginPath(); g.moveTo(38, y - 24); g.lineTo(58, y); g.lineTo(18, y); g.fill(); } });
    cell(6, () => { g.fillStyle = '#121212'; g.fillRect(0, 0, 512, 256); T('عصائر هافانا', 256, 92, 82, '#fff', 'center', 800); g.direction = 'ltr'; g.font = F(46, 700); g.fillStyle = '#ffd98c'; g.fillText('HAVANA JUICE', 256, 186); });
    cell(7, () => { g.fillStyle = '#4b1516'; g.fillRect(0, 0, 512, 256); T('برج طرابلس', 256, 100, 78, '#ffe9c8', 'center', 800); g.direction = 'ltr'; g.font = F(40, 600); g.fillText('TRIPOLI TOWER', 256, 186); });
    return tex(c);
  }
  const AD = i => [(i % 2) * .5 + .002, 1 - ((i >> 1) + 1) * .25 + .003, (i % 2) * .5 + .498, 1 - (i >> 1) * .25 - .003];
  const SH = i => [(i % 4) * .25, 1 - ((i >> 2) + 1) * .5, (i % 4) * .25 + .25, 1 - (i >> 2) * .5];
  function gridTex(bg, line, n, sz = 256, lw = 3, noise = 0) {
    const [c, g] = canvas(sz, sz); g.fillStyle = bg; g.fillRect(0, 0, sz, sz);
    if (noise) for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '0,0,0'},${Math.random() * noise})`; g.fillRect(Math.random() * sz, Math.random() * sz, 2, 2); }
    g.strokeStyle = line; g.lineWidth = lw; for (let i = 0; i <= n; i++) { const q = i * sz / n; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, sz); g.moveTo(0, q); g.lineTo(sz, q); g.stroke(); } return tex(c, 1);
  }
  /* بلاط الجرانيت كما في الباركيجو: ألواح متداخلة بينها قطع داكنة */
  function granTex() { const [c, g] = canvas(1024, 1024), t = r => Math.random() * r; g.fillStyle = '#a9b2bd'; g.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) { const w = 512, h = 256, X = x * w + (y % 2) * 210, Y = y * h, v = 165 + t(22) | 0; g.fillStyle = `rgb(${v - 8},${v},${v + 12})`; g.fillRect(X, Y, w, h); g.strokeStyle = 'rgba(70,78,90,.55)'; g.lineWidth = 3; g.strokeRect(X, Y, w, h); g.fillStyle = '#5b6470'; g.fillRect(X + w - 200, Y + h - 34, 200, 34); } const d = g.getImageData(0, 0, 1024, 1024), q = d.data; for (let i = 0; i < q.length; i += 4) { const n = (Math.random() - .5) * 62; q[i] += n; q[i + 1] += n; q[i + 2] += n * 1.05; } g.putImageData(d, 0, 0); return tex(c, 1); }
  function roadTex() { const [c, g] = canvas(1024, 1024); g.fillStyle = '#5d5753'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 70; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, q = 50 + Math.random() * 190; for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { const h = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q); h.addColorStop(0, i % 3 ? 'rgba(48,45,45,.34)' : 'rgba(128,113,101,.26)'); h.addColorStop(1, 'rgba(60,56,54,0)'); g.fillStyle = h; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2); } } g.strokeStyle = 'rgba(28,27,28,.55)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = 100 + Math.random() * 800, y = 100 + Math.random() * 500; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += (Math.random() - .5) * 34, y += 26 * Math.random()); g.stroke(); } const d = g.getImageData(0, 0, 1024, 1024), q = d.data; for (let i = 0; i < q.length; i += 4) { const n = (Math.random() - .5) * 46; q[i] += n; q[i + 1] += n; q[i + 2] += n; } g.putImageData(d, 0, 0); return tex(c, 1); }
  function twinTex() { const [c, g] = canvas(512, 1024); g.fillStyle = '#ecd3a8'; g.fillRect(0, 0, 512, 1024); g.strokeStyle = 'rgba(150,120,80,.28)'; for (let i = 0; i < 1024; i += 16) { g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } for (let i = 0; i < 512; i += 26) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); } for (let y = 0; y < 25; y++) for (let x = 0; x < 9; x++) { const big = y < 2; g.fillStyle = Math.random() > .2 ? '#2c2f35' : '#4d5157'; g.fillRect(30 + x * 52, 50 + y * 37 + (y > 1 ? 14 : 0), big ? 36 : 24, big ? 28 : 20); } const p = (x, y, w, h) => { g.fillStyle = '#33363c'; g.fillRect(x, y, w, h); g.strokeStyle = '#6a6e75'; g.lineWidth = 3; for (let i = 0; i <= w; i += w / 4) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = 0; i <= h; i += 26) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); } }; p(150, 250, 190, 330); for (const x of [40, 200, 360]) p(x, 700, 110, 150); return tex(c, 1); }
  function imadTex() { const [c, g] = canvas(512, 1024); g.fillStyle = '#d9c6a0'; g.fillRect(0, 0, 512, 1024); g.fillStyle = '#b79c6c'; g.fillRect(0, 26, 512, 80); g.strokeStyle = '#8d7449'; for (let i = 0; i < 512; i += 14) { g.beginPath(); g.moveTo(i, 26); g.lineTo(i, 106); g.stroke(); } for (let y = 0; y < 17; y++) { const Y = 128 + y * 52; g.fillStyle = 'rgba(120,95,55,.25)'; g.fillRect(0, Y - 5, 512, 5); for (const [x, w] of [[14, 150], [176, 160], [348, 150]]) { g.fillStyle = Math.random() > .15 ? '#4a4038' : '#6d6052'; g.fillRect(x, Y, w, 24); g.fillStyle = '#d9c6a0'; for (let i = x + 24; i < x + w; i += 26) g.fillRect(i, Y, 3, 24); } } const t = tex(c, 1); t.repeat.set(4, 1); return t; }
  function cityTex() { const [c, g] = canvas(512, 512); g.fillStyle = '#d8ccb6'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) { g.fillStyle = 'rgba(120,104,84,.35)'; g.fillRect(0, y * 64, 512, 5); for (let x = 0; x < 8; x++) { const v = Math.random(); g.fillStyle = v < .6 ? '#4a4f56' : v < .85 ? '#7d6f5f' : '#9a9184'; g.fillRect(x * 64 + 16, y * 64 + 18, 32, 30); g.fillStyle = 'rgba(255,250,235,.5)'; g.fillRect(x * 64 + 13, y * 64 + 48, 38, 4); if (v > .9) { g.fillStyle = '#e9e9e4'; g.fillRect(x * 64 + 50, y * 64 + 36, 11, 9); } } } return tex(c, 1); }
  function hotelTex() { const [c, g] = canvas(1024, 512); g.fillStyle = '#d8b57c'; g.fillRect(0, 0, 1024, 512); for (let i = 60; i < 964; i += 60) { g.fillStyle = '#6f6454'; g.fillRect(i, 90, 44, 400); g.fillStyle = '#f3ead7'; g.fillRect(i + 44, 70, 16, 420); for (let y = 104; y < 480; y += 24) { g.fillStyle = '#efe3cb'; g.fillRect(i, y, 44, 7); } } g.fillStyle = '#b8935a'; g.fillRect(0, 30, 1024, 14); return tex(c, 1); }
  function oldTex() { const [c, g] = canvas(1024, 512); g.fillStyle = '#94877a'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 90; i++) { g.fillStyle = ['rgba(70,72,62,.22)', 'rgba(170,140,118,.25)', 'rgba(50,50,46,.2)'][i % 3]; const w = 20 + Math.random() * 120; g.fillRect(Math.random() * 1024, Math.random() * 512, w, 20 + Math.random() * 160); } for (let y = 0; y < 4; y++) { g.fillStyle = '#6f675b'; g.fillRect(0, 8 + y * 126, 1024, 12); for (let x = 0; x < 9; x++) { const X = 26 + x * 112, Y = 44 + y * 126; g.fillStyle = (x * 3 + y) % 4 ? '#6b4e3a' : '#22252a'; g.fillRect(X, Y, 58, 58); g.strokeStyle = '#4a3a2e'; g.lineWidth = 2; for (let k = 6; k < 58; k += 7) { g.beginPath(); g.moveTo(X, Y + k); g.lineTo(X + 58, Y + k); g.stroke(); } g.strokeStyle = '#c9bfae'; g.lineWidth = 4; g.strokeRect(X, Y, 58, 58); if ((x + y * 2) % 5 === 1) { g.fillStyle = '#e6e6e0'; g.fillRect(X + 66, Y + 36, 34, 24); g.fillStyle = '#55585c'; g.beginPath(); g.arc(X + 83, Y + 48, 9, 0, 7); g.fill(); } } } g.fillStyle = '#e9e6df'; for (const x of [180, 520, 860]) g.fillRect(x, 20, 9, 492); return tex(c, 1); }
  function towerTex() {
    const [c, g] = canvas(256, 1024); g.fillStyle = '#e6ddd0'; g.fillRect(0, 0, 256, 1024);
    g.fillStyle = '#1c2836'; for (let y = 30; y < 1000; y += 28) g.fillRect(100, y, 56, 18); g.fillStyle = '#5b554c'; for (const x of [28, 62, 186, 220]) g.fillRect(x, 20, 7, 990);
    g.strokeStyle = 'rgba(120,105,90,.35)'; for (let y = 0; y < 1024; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } return tex(c);
  }
  function leafTex() {
    const [c, g] = canvas(128, 256); g.clearRect(0, 0, 128, 256); g.lineCap = 'round';
    for (let i = 0; i < 25; i++) { const y = 250 - i * 9.6, w = 60 * Math.sin(Math.PI * Math.min(1, .16 + i / 27)); for (const s of [-1, 1]) { g.strokeStyle = i % 2 ? '#ffffff' : '#c9d6c0'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * w * .6, y - 10, 64 + s * w, y - 4 - 12); g.stroke(); } }
    g.strokeStyle = '#b9b489'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 256); g.lineTo(64, 8); g.stroke(); return tex(c);
  }
  function flagTex() {
    const [c, g] = canvas(192, 96); g.fillStyle = '#e70013'; g.fillRect(0, 0, 192, 24); g.fillStyle = '#000'; g.fillRect(0, 24, 192, 48); g.fillStyle = '#239e46'; g.fillRect(0, 72, 192, 24);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(92, 48, 13, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(96, 48, 11, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.7 : 7, a = Math.PI + i * Math.PI / 5; g.lineTo(108 + r * Math.cos(a), 48 + r * Math.sin(a)); } g.fill(); return tex(c);
  }

  /* ---------- نباتات ---------- */
  const palm = (...a) => palm_(...a), palm_ = at3((...a) => palm0(...a));
  function palm0(B, x, y, z, h, s = 1) {
    const G = cyl(.06 * s, .1 * s, h, 7);
    B.geo('paint', G, x, y + h / 2, z, { rz: .06, col: '#6a4630' });
    for (let i = 0; i < 14; i++) { const a = i * 2.4, L = (.95 + (i % 3) * .22) * s; frond(B, x - .06 * h / 2, y + h, z, a, L, .75 - (i % 4) * .3, i % 2 ? '#24562a' : '#3a6f33'); }
  }
  const frond = (...a) => frond_(...a), frond_ = at3((...a) => frond0(...a));
  function frond0(B, x, y, z, a, L, lift, col) {
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, w = L * .3; let p = V(x, y, z), up = lift;
    for (let k = 0; k < 4; k++) {
      const q = V(p.x + dx * L / 4, p.y + up * L / 4, p.z + dz * L / 4), w0 = w * [.8, 1, 1, .85][k], w1 = w * [1, 1, .85, .6][k];
      B.quad4('leaf', V(p.x - px * w0, p.y - .04, p.z - pz * w0), V(p.x + px * w0, p.y - .04, p.z + pz * w0), V(q.x + px * w1, q.y - .04, q.z + pz * w1), V(q.x - px * w1, q.y - .04, q.z - pz * w1), [[0, k / 4], [1, k / 4], [1, (k + 1) / 4], [0, (k + 1) / 4]], col);
      p = q; up -= .55;
    }
  }
  const pot = (...a) => pot_(...a), pot_ = at2((...a) => pot0(...a));
  function pot0(B, x, z, r = .55, plant = 1.6, col = '#eef0ee') {
    B.geo('gloss', cyl(r, r * .55, r * 1.5, 20), x, r * .75, z, { col }); B.geo('paint', cyl(r * .9, r * .9, .04, 16), x, r * 1.5, z, { col: '#4a3626' });
    addCyl({ x, z, r: r * .95, y0: 0, y1: r * 1.5 + .8 });
    if (plant) { palm(B, x, r * 1.4, z, plant); palm(B, x + r * .4, r * 1.4, z + r * .2, plant * .6, .8); for (let i = 0; i < 7; i++) frond(B, x, r * 1.5, z, i * .9, r * .9, .9, '#3f7a34'); }
  }
  const bush = (...a) => bush_(...a), bush_ = at3((...a) => bush0(...a));
  function bush0(B, x, y, z, s, i = 0) { for (let k = 0; k < 6; k++) frond(B, x, y, z, k * 1.05 + i, s * (.8 + (k % 3) * .2), 1.1 - (k % 2) * .5, ['#33702f', '#25542a', '#5c8a38', '#6a3a58'][(k + i) % (i % 3 ? 3 : 4)]); }

  /* ---------- جدار محلات ---------- */
  let shopN = 0;
  function wall(B, ax, f, a, b, ...r) { const m = ax === 'x' ? [mx(f), mz(a), mz(b)] : [mz(f), mx(a), mx(b)]; ident(() => wall0(B, ax, ...m, ...r)); }
  function wall0(B, ax, f, a, b, dir, y0, y1, kind = 'shop') {
    const L = Math.abs(b - a), lo = Math.min(a, b), n = Math.max(1, Math.round(L / 6.9)), w = L / n, H = y1 - y0;
    const nx = ax === 'x' ? dir : 0, nz = ax === 'z' ? dir : 0, P = (t, off) => ax === 'x' ? [f + dir * off, t] : [t, f + dir * off];
    if (ax === 'x') solid(f, f - dir * .5, lo, lo + L, y0, y1); else solid(lo, lo + L, f, f - dir * .5, y0, y1);
    if (y0 === 0) addLine(ax === 'x' ? [f, lo, f, lo + L] : [lo, f, lo + L, f]);
    for (let i = 0; i <= n; i++) {
      const t = lo + i * w, [px, pz] = P(t, .06), h = .24;
      if (kind !== 'plain' && kind !== 'bare') { if (ax === 'x') B.box('red', px - .1, y0, Math.max(lo, t - h), px + .1, y1, Math.min(lo + L, t + h)); else B.box('red', Math.max(lo, t - h), y0, pz - .1, Math.min(lo + L, t + h), y1, pz + .1); }
      if (i === n) break;
      const [x, z] = P(t + w / 2, .02), [lx, lz] = P(t + w / 2, .3);
      if (kind === 'plain' || kind === 'bare') { const r = [x, z]; B.panel('red', r[0], y0 + H / 2, r[1], nx, nz, w, H, [t / 1.6, 0, (t + w) / 1.6, H / 1.6]); if (i % 2 && kind === 'plain') B.panel('ads', lx, y0 + H * .55, lz, nx, nz, Math.min(3.4, w * .7), 1.7, AD([0, 2, 3, 4, 1][(shopN++) % 5])); }
      else { const id = kind === 'shop' ? shopN++ % 8 : (shopN++ * 3) % 8; room(B, x, z, nx, nz, w, y0, H, id, kind === 'shop'); if (kind === 'shop') { const [sx, sz] = P(t + w / 2, 1.5); spots.push({ x: sx, z: sz, name: SHOPS[id][0] }); } }
    }
  }
  /* مكتبان معروفان وراء هافانا: ماردين ثم إير كايرو */
  function office(B, f, a, b, who) { const F = mx(f), z0 = mz(a), z1 = mz(b); ident(() => office0(B, F, z0, z1, who)); }
  function office0(B, f, z0, z1, who) {
    const M = who === 'mardin', H = 4.6, D = 3.5, W = (z1 - z0) / 2, zc = (z0 + z1) / 2, x = f + .02, FR = '#0c0d0f', pt = (a, h, d) => V(x - d, h, zc - a), bx = (m, a0, h0, d0, a1, h1, d1, col, s) => { const p = pt(a0, h0, d0), q = pt(a1, h1, d1); B.box(m, Math.min(p.x, q.x), p.y, Math.min(p.z, q.z), Math.max(p.x, q.x), q.y, Math.max(p.z, q.z), col, s); }, pn = (m, a, h, d, w, hh, r, col) => { const p = pt(a, h, d); B.panel(m, p.x, p.y, p.z, 1, 0, w, hh, r, col); };
    solid(f, f - .5, z0, z1, 0, H); addLine([f, z0, f, z1]); for (const z of [z0, z1]) B.box('red', f - .1, 0, Math.max(z0, z - .28), f + .2, H, Math.min(z1, z + .28));
    const wall = M ? '#e6e0d4' : '#dfe5ea', acc = M ? '#b3271f' : '#1d2f5c', E = W - 3.9; /* E: حدّ المدخل */
    bx('rp', -W, 0, D, W, H, D + .05, wall); for (const s of [-1, 1]) bx('rp', s * W, 0, 0, s * (W - .05), H, D, wall); bx('rp', -W, 0, 0, W, .03, D, M ? '#cfc3b2' : '#a9b0b6'); bx('rp', -W, H - .05, 0, W, H, D, M ? '#efe9dd' : '#e4e6e8');
    const slat = M ? ['#7d4b2b', '#6a3d22'] : ['#8fa3b5', '#8297aa']; for (let i = 0; i < 26; i++) { const a = -W + .1 + i * .19; bx('rp', a, 0, D - .1, a + .11, H - .1, D, slat[i % 2]); } if (M) { for (let i = 0; i < 17; i++) bx('rp', -W + .05, H - .16, .1 + i * .2, E - .2, H - .06, .21 + i * .2, slat[i % 2]); for (let i = 0; i < 4; i++) bx('rp', W - 3.4 + i * .8, .03, D - .04, W - 2.64 + i * .8, H - .6, D - .01, i % 2 ? '#efebe3' : '#e3ddd1'); }
    /* مصابيح طولية وثريا */
    for (const [a, h0, h1, d] of M ? [[-3.6, 1.95, 4.4, 1], [-2.4, 1.75, 3.6, 1.6], [-.6, 1.9, 3.7, 1.2]] : [[-3.4, 3, 4.4, 1], [-2.1, 2.7, 4.2, 1.5], [-.8, 3, 4.4, 1.1], [1.2, 2.8, 4.3, 1.4], [2.8, 3, 4.4, 1]]) { bx('glow', a - .028, h0, d - .028, a + .028, h1, d + .028, M ? '#ffd8a0' : '#eaf2ff'); if (M) bar(B, pt(a, h0, d), pt(a - .28, h0 - .5, d), .02, '#d8b070'); bx('rp', a - .006, h1, d - .006, a + .006, H, d + .006, '#111'); }
    for (const a of [E + .8, E + 2.6]) { const p = pt(a, H - .07, 1.6); B.flat('glow', p.x - .35, p.z - .35, p.x + .35, p.z + .35, p.y, true, 1, M ? '#ffe2b4' : '#f2f6ff'); }
    if (M) { const c = pt(-1.6, H - .22, 1.7); B.geo('gloss', cyl(.5, .5, .05, 28), c.x, c.y, c.z, { col: '#b98a3a' }); for (let i = 0; i < 6; i++) { const q = i * 1.05, r = i ? .34 : 0, y = 3.45 - (i % 3) * .2; B.geo('glow', sph(.085, 10, 8), c.x + Math.cos(q) * r, y, c.z + Math.sin(q) * r, { col: '#ffc977' }); B.geo('paint', cyl(.008, .008, c.y - y, 5), c.x + Math.cos(q) * r, (c.y + y) / 2, c.z + Math.sin(q) * r, { col: '#1a1410' }); } }
    /* مكاتب بيضاء وكراسي وشاشات */
    const chair = (a, d, dir) => { bx('fu', a - .25, .45, d - .24, a + .25, .53, d + .24, acc); bx('fu', a - .25, .6, d + dir * .24, a + .25, 1.0, d + dir * .3, acc); for (const s of [-.25, .25]) { bar(B, pt(a + s, .02, d - .22), pt(a + s, .02, d + .22), .014, '#c8ccd0'); bar(B, pt(a + s, .02, d - .22), pt(a + s, .66, d - .22), .014, '#c8ccd0'); bar(B, pt(a + s, .66, d - .22), pt(a + s, .66, d + .24), .014, '#c8ccd0'); } };
    for (const a of M ? [-2.7, -.4, 2.5] : [-2.9, 0, 2.8]) { bx('fg', a - .85, .72, 1.75, a + .85, .78, 2.45, '#f4f2ed'); for (let i = 0; i < 15; i++) bx('fu', a - .8 + i * .108, .04, 1.8, a - .73 + i * .108, .72, 1.84, i % 2 ? '#e9e5dc' : '#dcd7cc'); bx('fu', a - .3, .92, 2.05, a + .3, 1.28, 2.08, '#eceef0'); bx('fu', a - .04, .78, 2.05, a + .04, .94, 2.12, '#cfd3d6'); chair(a - .35, 1.2, -1); chair(a, 2.85, 1); }
    if (M) { pn('brand', E + 1.9, 2.6, D - .16, 2.2, .55, BR(0)); /* كنبة رمادية خلف الزجاج */ bx('fu', -W + 1, .1, .35, -W + 3.2, .42, 1.05, '#59636c'); bx('fu', -W + .85, .1, .2, -W + 3.35, .82, .38, '#4d565e'); for (const q of [-W + .85, -W + 3.1]) bx('fu', q, .1, .3, q + .25, .62, 1.05, '#4d565e'); }
    for (const a of M ? [-W + .5, E - .45] : [-W + .5, W - .5]) { const p = pt(a, 0, .55); B.geo('fg', cyl(.2, .16, .5, 14), p.x, .27, p.z, { col: '#5a6168' }); for (let k = 0; k < 9; k++) frond(B, p.x, .5, p.z, k * .75, .8, 1.5, k % 2 ? '#3d7a38' : '#2c5f2c'); }
    /* الواجهة */
    const vline = (a, h0, h1, w = .05) => bx('gloss', a - w, h0, -.08, a + w, h1, .06, FR), hline = (a0, a1, h, w = .05) => bx('rg', a0, h - w, -.07, a1, h + w, .05, FR), sg = 3.7;
    if (M) { for (let i = 0; i <= 4; i++) vline(-W + .3 + (E - W * -1 - .3) * i / 4, 0, H, i === 4 ? .12 : .045); for (const h of [.05, 1.95, 2.85, 3.7, H - .05]) hline(-W, E, h); pn('glassShop', (E - W) / 2, H / 2, 0, E + W, H);
      bx('red', E + .1, 3.32, -.1, W, H, .1); bx('rp', E + .1, 2.38, -.1, W - .1, 3.32, -.02, '#eef2f4'); pn('brand', E + 2, 2.85, -.17, sg, sg / 4, BR(0)); hline(E, W, 2.36, .04); hline(E, W, .05); pn('glassShop', E + 1.95, 1.18, 0, 3.7, 2.36); for (const a of [E + .3, E + 1.3, E + 2.5, E + 3.5]) vline(a, 0, 2.36, .055); for (const a of [E + .8, E + 3]) hline(a - .5, a + .5, 1.05, .06); for (const a of [E + 1.42, E + 2.38]) { const p = pt(a, 1.1, -.14); B.geo('chrome', cyl(.015, .015, .6, 6), p.x, p.y, p.z); }
      const m = pt(E + 1.9, 0, -.75); B.box('rp', m.x - .45, 0, m.z - .8, m.x + .45, .022, m.z + .8, '#3d4852'); B.q4('brand', V(m.x + .42, .026, m.z + .76), V(m.x + .42, .026, m.z - .76), V(m.x - .42, .026, m.z - .76), V(m.x - .42, .026, m.z + .76), [[.003, .26], [.997, .26], [.997, .49], [.003, .49]]);
      /* الزهرية البيضاء الكبيرة أمام الباب */
      const p = pt(E - .15, 0, -.95); B.geo('gloss', new THREE.LatheGeometry([[.3, 0], [.5, .12], [.6, .4], [.58, .65], [.44, .92], [.4, .92], [.4, .84], [0, .84]].map(q => new THREE.Vector2(...q)), 30), p.x, 0, p.z, { col: '#f3f4f3' }); addCyl({ x: p.x, z: p.z, r: .58, y0: 0, y1: 1.6 }); for (let k = 0; k < 9; k++) frond(B, p.x + Math.cos(k * 2.4) * .08, .85 + (k % 3) * .28, p.z + Math.sin(k * 2.4) * .08, k * 2.4, .95 + (k % 3) * .16, 1.9 - (k % 3) * .3, k % 2 ? '#2f6b34' : '#23522a'); }
    else { for (let i = 0; i <= 6; i++) vline(-W + .3 + (2 * W - .6) * i / 6, 0, H, .045); for (const h of [.05, 2.36, 3.42, H - .05]) hline(-W, W, h); pn('glassShop', 0, H / 2, 0, 2 * W, H); bx('rp', -W + .2, 2.42, -.1, W - .2, 3.36, -.04, '#f7f9fa'); pn('brand', 0, 2.89, -.17, sg, sg / 4, BR(1)); for (const a of [-.1, .1]) { const p = pt(a, 1.1, -.14); B.geo('chrome', cyl(.015, .015, .6, 6), p.x, p.y, p.z); } }
    spots.push({ x: f + 1.7, z: M ? zc - (E + 1.9) : zc, name: M ? 'ماردين للسفر والسياحة' : 'إير كايرو للطيران' });
  }
  /* محل مجسّم: غرفة خلف واجهة زجاجية بإطارات سوداء ولافتة ومكاتب */
  function room(B, x, z, nx, nz, w, y0, H, id, tall) {
    const rx = nz, rz = -nx, D = 2.1, pt = (a, h, d) => V(x + rx * a - nx * d, y0 + h, z + rz * a - nz * d), bx = (m, a0, h0, d0, a1, h1, d1, col, s) => { const p = pt(a0, h0, d0), q = pt(a1, h1, d1); B.box(m, Math.min(p.x, q.x), p.y, Math.min(p.z, q.z), Math.max(p.x, q.x), q.y, Math.max(p.z, q.z), col, s); }, pn = (m, a, h, d, ww, hh, r, col) => { const p = pt(a, h, d); B.panel(m, p.x, p.y, p.z, nx, nz, ww, hh, r, col); };
    const W = w / 2, wc = ['#d9d3c7', '#c4cfd6', '#3a3f47', '#dcdcd8', '#e6ddd0', '#c8b590', '#d2dcd3', '#e8e0cc'][id], on = [1, 0, 1, 1, 1, 0, 1, 1][(id * 5 + (x + z) * 3 | 0) & 7];
    pn('back', 0, H / 2, D, w, H, SH(id)); bx('rp', -W, 0, 0, -W + .04, H, D, wc); bx('rp', W - .04, 0, 0, W, H, D, wc); bx('rp', -W, H - .05, 0, W, H, D, '#d8d4cc'); bx('rp', -W, 0, 0, W, .03, D, '#6f6156');
    { const p = pt(-1.1, H - .07, 1.3), q = pt(-.3, H - .07, .7), u = pt(.3, H - .07, 1.3), v = pt(1.1, H - .07, .7), cl = on ? '#fff0d6' : '#5a564e'; B.flat('glow', Math.min(p.x, q.x), Math.min(p.z, q.z), Math.max(p.x, q.x), Math.max(p.z, q.z), p.y, true, 1, cl); B.flat('glow', Math.min(u.x, v.x), Math.min(u.z, v.z), Math.max(u.x, v.x), Math.max(u.z, v.z), u.y, true, 1, cl); }
    for (const s of tall || H > 4.19 && y0 === 0 ? [-1, 1] : [id % 2 ? 1 : -1]) { const a = s * W * .52, wd = id % 3 === 1 ? '#5a3a26' : '#ece9e2'; bx('fg', a - .7, .72, .95, a + .7, .76, 1.55, wd); bx('fu', a - .68, .03, 1.0, a - .62, .72, 1.5, wd); bx('fu', a + .62, .03, 1.0, a + .68, .72, 1.5, wd); bx('fu', a - .62, .3, 1.02, a + .62, .72, 1.05, wd); bx('fu', a - .26, .9, 1.2, a + .26, 1.24, 1.23, '#15171a'); bx('fu', a - .04, .76, 1.18, a + .04, .92, 1.26, '#15171a'); bx('fu', a + .36, .76, 1.1, a + .56, .8, 1.36, '#f4f1ea');
      const cc = ['#a8231c', '#23272c', '#2b4d78', '#3a3a3a'][id % 4]; bx('fu', a - .24, .44, .42, a + .24, .5, .86, cc); bx('fu', a - .23, .5, .4, a + .23, .98, .45, cc); bx('fu', a - .03, .06, .62, a + .03, .44, .68, '#1a1b1d'); bx('fu', a - .22, .03, .61, a + .22, .07, .69, '#1a1b1d'); bx('fu', a - .24, .44, 1.62, a + .24, .5, 2.0, '#23272c'); bx('fu', a - .23, .5, 1.96, a + .23, 1.1, 2.0, '#23272c'); }
    if (id % 2) { const p = pt(W - .45, 0, .5); B.geo('fg', cyl(.16, .12, .32, 12), p.x, y0 + .19, p.z, { col: '#e8e6e0' }); for (let k = 0; k < 7; k++) frond(B, p.x, y0 + .34, p.z, k * .9, .55, 1.3, k % 2 ? '#3d7a38' : '#2c5f2c'); }
    const F0 = '#0c0d0f', h1 = tall ? H * .46 : H - .72, h2 = tall ? H * .66 : H - .12; for (let k = 0; k <= 4; k++) { const a = -W + k * w / 4; bx('gloss', a - .035, 0, -.07, a + .035, H, .05, F0); } for (const h of [0, h1 - .06, h2, H - .08]) bx('rg', -W, h, -.06, W, h + .07, .05, F0); if (tall) bx('rg', -W, H * .84, -.05, W, H * .84 + .05, .04, F0); bx('rg', -.03, 0, -.08, .03, h1, .06, F0); for (const s of [-1, 1]) { const p = pt(s * .11, 1.08, -.12); B.geo('chrome', cyl(.014, .014, .5, 5), p.x, p.y, p.z); }
    const sw = Math.min(w - .5, (h2 - h1 - .06) * 4); bx('rp', -W + .04, h1, -.05, W - .04, h2, 0, SHOPS[id][2]); pn('sign', 0, (h1 + h2) / 2, -.11, sw, sw / 4, [(id % 2) * .5, 1 - ((id >> 1) + 1) * .25, (id % 2) * .5 + .5, 1 - (id >> 1) * .25]);
    pn('glassShop', 0, H / 2, 0, w, H); pn('frost', 0, 1.12, -.012, w - .1, .17); if (tall) for (const q of [0, Math.PI / 4]) { const p = pt(0, H * .83, -.02), g = new THREE.TorusGeometry(.42, .018, 4, 4); g.rotateZ(q); B.geo('chrome', g, p.x, p.y, p.z, { ry: Math.atan2(nx, nz) }); }
  }
  const band = (B, pts, w, ...r) => { const q = pts.map(p => [mx(p[0]), mz(p[1])]); ident(() => band0(B, q, w * 1.12, ...r)); };
  function band0(B, pts, w, mat, y = .012, closed = true) {
    const n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, e = w / 2; const p = (x, z, s) => V(x - uz * s * e, y, z + ux * s * e); const A = [x0 - ux * e, z0 - uz * e], C = [x1 + ux * e, z1 + uz * e]; B.quad4(mat, p(A[0], A[1], 1), p(C[0], C[1], 1), p(C[0], C[1], -1), p(A[0], A[1], -1), [[0, 0], [L / 2, 0], [L / 2, w / 2], [0, w / 2]]); }
  }
  const star = (...a) => star_(...a), star_ = at2((...a) => star0(...a));
  function star0(B, x, z, r, y = .014) {
    const P = (k, q) => [x + Math.cos(k * Math.PI / 8) * q, z + Math.sin(k * Math.PI / 8) * q], pts = q => Array.from({ length: 16 }, (_, k) => P(k, k % 2 ? q * .76 : q));
    const fill = (q, m, yy) => { const p = pts(q); for (let i = 0; i < 16; i++) { const a = p[i], b = p[(i + 1) % 16]; B.tri(m, [V(x, yy, z), V(b[0], yy, b[1]), V(a[0], yy, a[1])], V(0, 1, 0), [[x / 2, z / 2], [b[0] / 2, b[1] / 2], [a[0] / 2, a[1] / 2]], lin('#fff')); } };
    fill(r, 'green', y); fill(r * .93, 'redF', y + .003); fill(r * .62, 'cream', y + .006); fill(r * .56, 'redF', y + .009); fill(r * .34, 'cream', y + .012);
  }
  function lights(B, x0, x1, z0, z1, ...r) { const a = [mx(x0), mx(x1), mz(z0), mz(z1)]; ident(() => lights0(B, ...a, ...r)); }
  function lights0(B, x0, x1, z0, z1, y, sx = 4, sz = 4) { for (let x = x0 + sx / 2; x < x1; x += sx) for (let z = z0 + sz / 2; z < z1; z += sz) B.flat('glow', x - .45, z - .3, x + .45, z + .3, y - .02, true, 1, '#fffdf2'); }
  function parapet(B, x0, x1, z0, z1) {
    x0 > x1 && ([x0, x1] = [x1, x0]); z0 > z1 && ([z0, z1] = [z1, z0]);
    B.box('red', x0, 4.1, z0, x1, UP + .9, z1); const e = .02; B.box('pink', x0 - e, 5.0, z0 - e, x1 + e, 5.45, z1 + e);
    solid(x0, x1, z0, z1, 4.1, UP + .9);
    const h = UP + .92; if (x1 - x0 > z1 - z0) rail([x0, h, (z0 + z1) / 2], [x1, h, (z0 + z1) / 2]); else rail([(x0 + x1) / 2, h, z0], [(x0 + x1) / 2, h, z1]);
  }
  /* شجيرة مكتلة: سطح غير منتظم وأوراق بحجم واقعي */
  const bushG = (sx, sy, sz, n = 11, seed = 0, amp = .16) => { const g = sph(1, n, Math.max(6, n * .7 | 0)), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amp * (Math.sin(x * 5.1 + seed) * Math.cos(z * 4.7 + seed * 1.7) + .6 * Math.sin(y * 7.3 + x * 3 + seed * 2.3)); p.setXYZ(i, x * k * sx, y * k * sy, z * k * sz); u.setXY(i, u.getX(i) * Math.max(1, Math.round(5 * Math.max(sx, sz))), u.getY(i) * 2.6 * sy); } g.computeVertexNormals(); return g; };
  const lamp = (...a) => lamp_(...a), lamp_ = at3((...a) => lamp0(...a));
  function lamp0(B, x, y, z, nx, nz) { for (const s of [-.16, .16]) B.geo('glow', sph(.13, 10, 8), x + nx * .2 + nz * s, y, z + nz * .2 + nx * s, { col: '#fff3d2' }); B.geo('gloss', cyl(.05, .05, .4, 8), x + nx * .12, y, z + nz * .12, { col: '#c79a3a', rz: nz ? Math.PI / 2 : 0, rx: nx ? Math.PI / 2 : 0 }); }
  const column = (...a) => column_(...a), column_ = at2((...a) => column0(...a));
  function column0(B, x, z, y1 = CEIL) { B.geo('red', new THREE.CylinderGeometry(.42, .42, y1, 8, 1), x, y1 / 2, z, { ry: Math.PI / 8 }); B.box('green', x - .55, 0, z - .55, x + .55, .05, z + .55); addCyl({ x, z, r: .44, y0: 0, y1 }); }
  const kiosk = (...a) => kiosk_(...a), kiosk_ = at2((...a) => kiosk0(...a));
  function kiosk0(B, x, z, nx, nz, i) { const w = nx ? .16 : .5, d = nx ? .5 : .16; B.box('paint', x - w, 0, z - d, x + w, 2.3, z + d, '#101114'); B.panel('ads', x + nx * .17, 1.25, z + nz * .17, nx, nz, .84, 1.75, [AD(i)[0] + .24, AD(i)[1], AD(i)[2] - .02, AD(i)[3]]); B.panel('ads', x - nx * .17, 1.25, z - nz * .17, -nx, -nz, .84, 1.75, [AD(i)[0] + .24, AD(i)[1], AD(i)[2] - .02, AD(i)[3]]); solid(x - w, x + w, z - d, z + d, 0, 2.3); }
  const glass = (...a) => glass_(...a), glass_ = at3((...a) => glass0(...a));
  function glass0(B, x, y, z, c, i = 0, mat = 'gloss') { B.geo(mat, cyl(.052, .038, .15, 16), x, y + .078, z, { col: c }); B.geo(mat, cyl(.056, .053, .04, 16), x, y + .172, z, { col: '#eef4f6' }); B.geo(mat, cyl(.006, .006, .2, 6), x + .015, y + .2, z, { rz: -.25, col: i % 2 ? '#d8262e' : '#2a7fd0' }); B.geo(mat, cyl(.036, .036, .009, 16), x - .05, y + .19, z, { rx: Math.PI / 2, col: '#ffb01f' }); }
  function kicker(B, x0, x1, z0, z1, ...r) { if (B.sc) return kicker0(B, x0, x1, z0, z1, ...r); prop((x0 + x1) / 2, (z0 + z1) / 2, () => kicker0(B, x0, x1, z0, z1, ...r)); }
  function kicker0(B, x0, x1, z0, z1, axis, ya, yb, base = 0) {
    const g = (x, z) => base + ya + (yb - ya) * (axis === 'z' ? (z - z0) / (z1 - z0) : (x - x0) / (x1 - x0)) + .01, W = V;
    const a = W(x0, g(x0, z1), z1), b = W(x1, g(x1, z1), z1), c = W(x1, g(x1, z0), z0), d = W(x0, g(x0, z0), z0), A = W(x0, base, z1), Bb = W(x1, base, z1), C = W(x1, base, z0), D = W(x0, base, z0);
    B.quad4('wood', a, b, c, d, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]); for (const q of [[A, Bb, b, a], [C, D, d, c], [Bb, C, c, b], [D, A, a, d]]) B.quad4('paint', ...q, null, '#2a2420');
    ramp(x0, x1, z0, z1, axis, base + ya, base + yb, base ? Math.max(ya, yb) : 0);
    /* حافة صفراء عند القمة */
    const hi = yb > ya; if (axis === 'z') { const z = hi ? z1 : z0, s = hi ? -.18 : .18, t = g(x0, z) + .008; B.quad4('paint', W(x0, t, Math.max(z, z + s)), W(x1, t, Math.max(z, z + s)), W(x1, t, Math.min(z, z + s)), W(x0, t, Math.min(z, z + s)), null, '#ffc91f'); } else { const x = hi ? x1 : x0, s = hi ? -.18 : .18, t = g(x, z0) + .008; B.quad4('paint', W(Math.min(x, x + s), t, z1), W(Math.max(x, x + s), t, z1), W(Math.max(x, x + s), t, z0), W(Math.min(x, x + s), t, z0), null, '#ffc91f'); }
  }
  const sedan = (...a) => sedan_(...a), sedan_ = at2((...a) => sedan0(...a));
  function sedan0(B, x, z, ry, col, roof) {
    const g = new THREE.Shape(); g.moveTo(-2.35, .35); g.lineTo(-2.4, .85); g.quadraticCurveTo(-2.3, .98, -1.5, 1.02); g.lineTo(1.25, 1.02); g.quadraticCurveTo(2.2, .98, 2.35, .75); g.lineTo(2.35, .35); g.lineTo(-2.35, .35);
    const t = new THREE.Shape(); t.moveTo(-1.55, 1); t.quadraticCurveTo(-1.2, 1.5, -.85, 1.52); t.lineTo(.35, 1.52); t.quadraticCurveTo(.8, 1.45, 1.2, 1); t.lineTo(-1.55, 1);
    const E = (s, w) => { const q = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .07, bevelThickness: .08, bevelSegments: 2, curveSegments: 8 }); q.translate(0, 0, -w / 2); return q; };
    const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), put = (m, q, c, l) => { const N = M.clone(); if (l) N.multiply(l); B.geoM(m, q, N, c); }, T = (a, b, c) => new THREE.Matrix4().makeTranslation(a, b, c);
    put('gloss', E(g, 1.6), col); put('gloss', E(t, 1.32), '#10161c'); put('gloss', new THREE.BoxGeometry(1.62, .09, 1.52), roof || col, T(-.25, 1.6, 0)); 
    for (const s of [-1, 1]) for (const q of [[-1.2, .42], [.02, 0], [.92, -.5]]) put('gloss', new THREE.BoxGeometry(.09, .62, .05), roof || col, T(q[0], 1.3, s * .74).multiply(new THREE.Matrix4().makeRotationZ(-q[1] - (q[1] ? .15 * Math.sign(q[1]) * -1 : 0))));
    for (const s of [-1, 1]) { for (const q of [-1.45, 1.45]) { put('paint', cyl(.34, .34, .22, 18), '#15161a', T(q, .34, s * .8).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); put('gloss', cyl(.22, .22, .24, 14), roof ? '#f4f0e4' : '#b9bec4', T(q, .34, s * .8).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); } put('glow', sph(.12, 10, 8), '#fff4d0', T(2.36, .74, s * .62)); put('glow', new THREE.BoxGeometry(.06, .14, .3), '#c8101a', T(-2.42, .78, s * .62)); if (roof) put('gloss', new THREE.BoxGeometry(4.3, .05, .05), '#f4f4f4', T(0, .76, s * .9)); }
    put('gloss', new THREE.BoxGeometry(.14, .14, 1.8), roof ? '#e8eaee' : '#2a2c30', T(2.42, .45, 0)); put('gloss', new THREE.BoxGeometry(.14, .14, 1.8), roof ? '#e8eaee' : '#2a2c30', T(-2.46, .45, 0));
    const s = Math.abs(Math.sin(ry)) > .7, hx = s ? .9 : 2.45, hz = s ? 2.45 : .9; solid(x - hx, x + hx, z - hz, z + hz, 0, 1.02); const rx = s ? .7 : 1.1, rz = s ? 1.1 : .7; solid(x - rx, x + rx, z - rz, z + rz, 0, 1.64);
  }

  /* السيارة الكلاسيكية أمام هافانا: سيدان من الخمسينيات بتصميم أصلي، سطوح ملساء */
  const classic = at2((B, x, z, ry) => {
    const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), put = (m, g, c, l) => B.geoM(c === CR ? 'chrome' : m, g, l ? M.clone().multiply(l) : M, c), T = (a, b, c) => new THREE.Matrix4().makeTranslation(a, b, c), RX = a => new THREE.Matrix4().makeRotationX(a), SC = (a, b, c) => new THREE.Matrix4().makeScale(a, b, c), TQ = '#1fa59c', WH = '#efeee6', CR = '#cfd3d6';
    const loft = rows => { const n = rows[0].length, P = [], U = [], I = []; for (const r of rows) for (const q of r) { P.push(...q); U.push(0, 0); } for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const tube = (p, r, c, m = 'gloss', cl = false, n = 0) => put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q)), cl, 'catmullrom', .3), n || p.length * 5, r, 8, cl), c), sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    /* البدن: مقاطع عرضية على طول السيارة */
    const rows = [], N = 44; for (let i = 0; i <= N; i++) { const u = i / N, X = -2.42 + u * 4.84, e = Math.pow(Math.max(0, Math.abs(X) - 1.5) / .92, 2.6), w = .9 - e * (X > 0 ? .13 : .17), bt = .3 + e * .16, bl = .93 + (X < -.6 ? .035 * sm(-.6, -2.2, X) : -.015 * sm(.8, 2.4, X)), cen = X > 1 ? .985 - .06 * sm(1.7, 2.42, X) : X < -1.3 ? .985 - .02 * sm(-1.8, -2.42, X) : .985, cl = Math.pow(e, 5) * .12, half = [[bt, w * .9], [bt + .05, w * .965], [.5, w * .995], [.64, w], [.76, w * .985], [bl - .06, w * .965], [bl - .015, w * .93], [bl + .012, w * .85], [bl - .012 - .02 * (X > 1 ? 1 : 0), w * .73], [cen - .005, w * .55], [cen + .012, w * .28], [cen + .016, 0]].map(q => [X, q[0] - cl * (q[0] > .8 ? 1 : 0), q[1]]); half.unshift([X, bt, 0]); const row = half.map(q => [q[0], q[1], q[2]]); for (let k = half.length - 2; k >= 0; k--) row.push([X, half[k][1], -half[k][2]]); rows.push(row); }
    put('gloss', loft(rows), TQ); for (const s of [-1, 1]) { const r = rows[s > 0 ? N : 0], c = r.map(q => [q[0] + s * .012, .66 + (q[1] - .66) * .02, q[2] * .02]), md = r.map(q => [q[0] + s * .02, .66 + (q[1] - .66) * .8, q[2] * .86]); put('gloss', loft(s > 0 ? [r, md, c] : [c, md, r]), TQ); }
    put('paint', new THREE.BoxGeometry(4.2, .22, 1.5), '#0c0d0e', T(0, .32, 0));
    /* المقصورة: زجاج داكن وسقف أبيض */
    const ring = (y, lx, wz, cx, e = 2.9, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [cx + lx * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), y, wz * Math.sign(s) * Math.pow(Math.abs(s), 2 / e)]; }), up = (...r) => loft(r);
    put('gloss', up(ring(.95, 1.36, .77, -.28), ring(1.14, 1.17, .745, -.28), ring(1.34, .96, .7, -.28), ring(1.42, .885, .68, -.28)), '#141d21'); put('gloss', up(ring(1.4, .925, .7, -.28), ring(1.435, .94, .705, -.28), ring(1.495, .88, .67, -.28), ring(1.545, .74, .58, -.28), ring(1.58, .5, .4, -.28), ring(1.595, .22, .18, -.28), ring(1.598, .01, .01, -.28)), WH);
    tube(ring(.985, 1.345, .772, -.28).slice(0, -1), .016, CR, 'gloss', true, 90); tube(ring(1.395, .915, .695, -.28).slice(0, -1), .013, CR, 'gloss', true, 90);
    const R0 = ring(.95, 1.365, .775, -.28), R1 = ring(1.14, 1.175, .75, -.28), R2 = ring(1.34, .965, .705, -.28), R3 = ring(1.42, .89, .685, -.28); for (const [k, r, c] of [[3, .02, CR], [4, .032, TQ], [9, .034, TQ], [16, .05, TQ], [15, .05, TQ], [17, .016, CR]]) for (const q of [k, 40 - k]) tube([R0[q], R1[q], R2[q], R3[q]], r, c);
    /* العجلات البيضاء الجنب وفتحات الرفارف */
    for (const s of [-1, 1]) for (const X of [-1.42, 1.48]) { put('paint', new THREE.CylinderGeometry(.42, .42, .06, 32, 1, false, 0, Math.PI * 2), '#090a0a', T(X, .41, s * .885).multiply(RX(Math.PI / 2))); put('gloss', new THREE.TorusGeometry(.425, .022, 8, 30, Math.PI * 1.06), TQ, T(X, .4, s * .912).multiply(new THREE.Matrix4().makeRotationZ(-.09)));
      const L = q => T(X, .345, s * q).multiply(RX(Math.PI / 2)); put('paint', cyl(.345, .345, .2, 30), '#141516', L(.84)); put('paint', cyl(.272, .272, .012, 30), '#ddd8c9', L(.944)); put('paint', cyl(.24, .24, .014, 28), '#1b1c1e', L(.947)); put('gloss', cyl(.215, .225, .03, 28), CR, L(.95)); put('gloss', sph(.12, 18, 12), CR, T(X, .345, s * .96).multiply(SC(1, 1, .4))); }
    /* الكروم: شريط الجنب والصدامات والشبك والمصابيح */
    for (const s of [-1, 1]) { tube([[2.05, .755, s * .872], [1.2, .775, s * .898], [.2, .78, s * .9], [-.35, .782, s * .9]], .019, CR); tube([[-.5, .74, s * .902], [-1.4, .7, s * .9], [-2.1, .655, s * .845]], .019, CR); tube([[-.5, .74, s * .902], [-.42, .86, s * .886], [-.36, .945, s * .84]], .013, CR);
      const h = T(2.33, .775, s * .62).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)); put('gloss', cyl(.135, .15, .16, 26), TQ, h); put('gloss', new THREE.TorusGeometry(.122, .018, 10, 28), CR, T(2.42, .775, s * .62).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))); put('gloss', sph(.115, 20, 14), '#f5f3e6', T(2.4, .775, s * .62).multiply(SC(.45, 1, 1))); put('gloss', sph(.05, 14, 10), CR, T(2.38, .56, s * .68).multiply(SC(1, .8, 1.9)));
      put('gloss', sph(.07, 16, 12), '#c01218', T(-2.36, .77, s * .69).multiply(SC(.7, 1.7, 1))); put('gloss', sph(.05, 14, 10), '#f0ece4', T(-2.38, .61, s * .69).multiply(SC(.6, .8, 1.1))); for (const X of [.52, -.62]) tube([[X, .885, s * .888], [X - .13, .885, s * .892]], .012, CR); }
    put('paint', new THREE.BoxGeometry(.05, .2, .92), '#0e1012', T(2.415, .605, 0)); for (let i = 0; i < 11; i++) put('gloss', new THREE.BoxGeometry(.03, .19, .012), CR, T(2.445, .605, -.42 + i * .084)); for (let i = 0; i < 4; i++) put('gloss', new THREE.BoxGeometry(.03, .012, .9), CR, T(2.447, .53 + i * .05, 0)); tube([[2.43, .49, -.48], [2.44, .49, .48], [2.44, .72, .48], [2.43, .72, -.48]], .02, CR, 'gloss', true, 40);
    for (const s of [-1, 1]) { const e = s * 2.5; tube([[s * 2.02, .42, -.95], [s * 2.38, .42, -.84], [e, .42, -.5], [e + s * .02, .42, 0], [e, .42, .5], [s * 2.38, .42, .84], [s * 2.02, .42, .95]], .07, CR, 'gloss', false, 60); for (const q of [-.5, .5]) put('gloss', sph(.09, 14, 12), CR, T(e + s * .05, .47, q).multiply(SC(.8, 1.35, .8))); }
    tube([[2.1, 1.0, 0], [1.75, 1.045, 0], [1.4, 1.015, 0]], .016, CR); solid(x - .92, x + .92, z - 2.5, z + 2.5, 0, 1.0); solid(x - .7, x + .7, z - 1.0, z + 1.4, 0, 1.6);
  });

  /* إضاءة محسوبة مسبقاً بدل أضواء اللحظة: لكل رأس لونه، وللأرضية خريطة ضوء فيها بقع الشمس */
  function bakeMat(m, U, lm, fr) {
    m.customProgramCacheKey = () => 'bk' + lm + fr;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute vec3 bk;varying vec3 vBk;varying vec3 vWP;varying float vUpN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBk=bk;vWP=(modelMatrix*vec4(position,1.)).xyz;vUpN=normal.y;');
      sh.fragmentShader = 'uniform vec3 bkS;uniform sampler2D lm;uniform vec3 plP;uniform vec3 plC;varying vec3 vBk;varying vec3 vWP;varying float vUpN;\n' + sh.fragmentShader.replace('#include <lights_fragment_begin>', `
        GeometricContext geometry;geometry.position=-vViewPosition;geometry.normal=normal;geometry.viewDir=normalize(vViewPosition);
        vec3 bL=vBk;` + (lm ? `if(abs(vWP.y)<.4&&vWP.z>${RG.z0.toFixed(2)}&&abs(vWP.x)<${RG.x.toFixed(2)}){vec3 t=texture2D(lm,vec2((vWP.x+${RG.x.toFixed(2)})/${(RG.x*2).toFixed(2)},1.-(vWP.z-(${RG.z0.toFixed(2)}))/${RG.d.toFixed(2)})).rgb;bL=t*t*5.;}` : '') + `
        #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
        if(vUpN>.3&&vWP.y>-.02){bL*=mix(.38,1.,getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]));}
        #endif
        bL*=bkS;float bO=clamp(dot(bL,vec3(.4))*1.5+.06,0.,1.25);vec3 pd=vWP-plP;bL+=plC/(.25+dot(pd,pd)*1.4);
        vec3 iblIrradiance=vec3(0.);vec3 irradiance=bL*PI;vec3 radiance=vec3(0.);vec3 clearcoatRadiance=vec3(0.);`).replace('#include <lights_fragment_maps>', `
        #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
        radiance+=getLightProbeIndirectRadiance(geometry.viewDir,geometry.normal,material.specularRoughness,maxMipLevel)*bO;
        #endif`).replace('#include <tonemapping_fragment>', (fr ? 'gl_FragColor.a=mix(.96,.52,pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.2));' : '') + 'if(vWP.y<-.03)gl_FragColor.rgb*=exp(vWP.y*.2)*.92;\n#include <tonemapping_fragment>');
    };
  }

  function make() {
    const L = new THREE.TextureLoader(), img = (n, r) => { const t = L.load('img/' + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
    const S = o => new THREE.MeshStandardMaterial(o), ft = tiles('floor.jpg', 4, 4, { col: '#c9ab93', rx: 2 / 2.4, ry: 2 / 2.4, zoom: 1.6, br: 1.0, vary: .11, joint: 'rgba(70,48,36,.55)', jw: 2 }), rt = tiles('red.jpg', 4, 2, { col: '#6e3a30', rx: 1.6 / 2.4, ry: 1.6 / 2.4, zoom: 1.5, br: 1.5, vary: .34, joint: 'rgba(24,8,5,.75)', jw: 3 }), floorT = ft.map, redT = rt.map, woodT = img('wood.jpg'), stepT = gridTex('#3a3b3e', '#17181a', 1, 64, 10);
    const steps = (() => { const [c, g] = canvas(64, 64); g.fillStyle = '#4c4e52'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1b1c1e'; g.fillRect(0, 0, 64, 20); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 64; i += 6) g.fillRect(i, 20, 2, 44); g.fillStyle = '#c8b23a'; g.fillRect(0, 20, 64, 3); return tex(c, 1); })();
    const signT = signAtlas(), backT = backAtlas(), adT = adAtlas(), brT = brandAtlas();
    const PO = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    const mats = {
      floor: S(Object.assign({}, ft, { color: '#efcbb0', roughness: .2, transparent: true, envMapIntensity: .22 })), floorUp: S(Object.assign({}, ft, { color: '#efcbb0', roughness: .22, envMapIntensity: .9 })),
      red: S(Object.assign({}, rt, { color: '#d99a86', roughness: .2, metalness: 0, envMapIntensity: .95 })), redF: S(Object.assign({ map: redT, roughness: .2, color: '#d08e7c', transparent: true, envMapIntensity: .22 }, PO)), pink: S({ map: floorT, roughness: .22, color: '#c9a596', envMapIntensity: .9 }),
      green: S(Object.assign({ color: '#070b0b', roughness: .4, transparent: true, opacity: .93, envMapIntensity: .05 }, PO)), cream: S(Object.assign({ map: floorT, color: '#f0dcc2', roughness: .2, envMapIntensity: .22 }, PO)),
      marble: S({ map: gridTex('#aab0b2', '#858c90', 4, 256, 2, .09), roughness: .3 }), dark: S({ map: gridTex('#39454a', '#262f33', 4, 256, 2, .16), roughness: .2 }), ceil: S({ map: gridTex('#cfc8bd', '#8f887c', 4, 256, 3, .05), roughness: .95 }),
      rp: S({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }), rg: S({ vertexColors: true, roughness: .25 }), fu: S({ vertexColors: true, roughness: .7 }), fg: S({ vertexColors: true, roughness: .25 }), wood: S({ map: woodT, roughness: .42 }), hedge: S({ map: (() => { const t = img('hedge.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), roughness: .95 }), twr: new THREE.MeshBasicMaterial({ map: img('tower-up.webp'), transparent: true, depthWrite: false, opacity: .8 }), gran: S({ map: granTex(), color: '#d9dde2', roughness: .16, envMapIntensity: .7 }), twin: S({ map: twinTex(), roughness: .6 }), imad: S({ map: imadTex(), color: new THREE.Color(1.55, 1.5, 1.42), roughness: .7 }), hotel: S({ map: hotelTex(), roughness: .7 }), city: S({ map: cityTex(), roughness: .85 }), old: S({ map: oldTex(), roughness: .95 }), planks: S({ map: woodT, roughness: .5, color: '#d9c3a4' }), paint: S({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }), gloss: S({ vertexColors: true, roughness: .16, metalness: .12 }), leaf: S({ vertexColors: true, map: leafTex(), alphaTest: .4, color: '#b4bd9c', roughness: .62, side: THREE.DoubleSide }),
      glow: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), ads: new THREE.MeshBasicMaterial({ map: adT }), sky: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .5, depthWrite: false }),
      sign: S({ map: signT, roughness: .35, emissive: '#fff', emissiveMap: signT, emissiveIntensity: .32 }), brand: S({ map: brT, roughness: .4, emissive: '#fff', emissiveMap: brT, emissiveIntensity: .3 }), back: S({ map: backT, roughness: .8 }), glassShop: S({ color: '#0b1014', roughness: .03, metalness: 0, transparent: true, opacity: .34, depthWrite: false, envMapIntensity: 2.2 }), frost: S({ color: '#e4e8ea', roughness: .6, transparent: true, opacity: .55, depthWrite: false }),
      glassRail: S({ color: '#cfe0d2', roughness: .05, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }), chrome: S({ color: '#c9cdd1', roughness: .2, metalness: .92, side: THREE.DoubleSide }),
      water: S({ color: '#1f4a58', roughness: .04, metalness: .1, transparent: true, opacity: .86 }), asphalt: S({ map: roadTex(), roughness: .82, envMapIntensity: .5 }), pud: S({ color: '#8296aa', roughness: .03, metalness: .2, transparent: true, opacity: .5, depthWrite: false, envMapIntensity: 1.5 }), stone: S({ map: gridTex('#c4b7a2', '#9d907a', 3, 512, 3, .1), roughness: .85 }), pave: S({ map: gridTex('#bfb09a', '#94866f', 4, 512, 3, .13), roughness: .85 }), tower: S({ map: towerTex(), color: '#b9b0a2', roughness: .6 }), flag: S({ map: flagTex(), side: THREE.DoubleSide, roughness: .8 })
    };
    const dyn = { gloss: S({ vertexColors: true, roughness: .16, metalness: .12 }), paint: S({ vertexColors: true, roughness: .62 }) }, stepM = S({ map: steps, roughness: .5, metalness: .3 });
    const U = { bkS: { value: new THREE.Color(1, 1, 1) }, lm: { value: L.load('img/light.jpg') }, plP: { value: new THREE.Vector3(0, -99, 0) }, plC: { value: new THREE.Color(0, 0, 0) } }; U.lm.value.anisotropy = 4;
    for (const m in mats) if (mats[m].isMeshStandardMaterial && m !== 'flag') bakeMat(mats[m], U, FLATLM.test(m), /^(floor|redF|cream)$/.test(m));
    const B = new Builder(1), X = new Builder(1), escal = []; X.sc = 1; MP = { k: K, x: 0, z: 0 };

    /* ===== الأرضية ===== */
    B.flat('floor', -18, -18, 18, 18, 0); B.flat('floor', -11, -68, 11, -18, 0);
    for (const s of [-1, 1]) { const f = (a, b, c, d) => B.flat('floor', Math.min(a * s, c * s), b, Math.max(a * s, c * s), d, 0); f(18, -4, 40, 4); f(33, -62, 40, -4); f(11, -62, 33, -55); f(33, 4, 40, 22); f(0, 18, 6, 22); f(0, 22, 40, 30); }
    band(B, [[-11.8, -11.8], [11.8, -11.8], [11.8, 11.8], [-11.8, 11.8]], .5, 'green'); band(B, [[0, -16.6], [16.6, 0], [0, 16.6], [-16.6, 0]], .45, 'green', .016); band(B, [[-9.5, -9.5], [9.5, -9.5], [9.5, 9.5], [-9.5, 9.5]], .8, 'redF', .012);
    band(B, [[-3.6, -23], [0, -19.4], [3.6, -23], [3.6, -25], [-3.6, -25]], .4, 'green'); band(B, [[-2.8, -23], [0, -20.3], [2.8, -23], [2.8, -24.4], [-2.8, -24.4]], .5, 'redF', .014);
    star(B, 0, -56, 6); for (const x of [-8.6, 8.6]) star(B, x, -56, 2); star(B, 0, 26, 3.4); band(B, [[-39, 23], [39, 23], [39, 29], [-39, 29]], .3, 'redF'); band(B, [[-38, 24], [38, 24], [38, 28], [-38, 28]], .16, 'green');
    for (const s of [-1, 1]) { band(B, [[s * 34, -3], [s * 34, -61], [s * 39, -61], [s * 39, 22.4], [s * 34, 22.4], [s * 34, 3], [s * 19, 3], [s * 19, -3]], .3, 'redF'); }

    /* ===== البهو ===== */
    wall(B, 'x', -18, -18, -4, 1, 0, 4.6); office(B, -18, 4, 11, 'mardin'); office(B, -18, 11, 18, 'cairo'); wall(B, 'x', 18, -18, -4, -1, 0, 4.6); wall(B, 'x', 18, 4, 18, -1, 0, 4.6);
    wall(B, 'z', 18, -18, -6, -1, 0, 4.6); wall(B, 'z', 18, 6, 18, -1, 0, 4.6); wall(B, 'z', -18, -18, -11, 1, 0, 4.6); wall(B, 'z', -18, 11, 18, 1, 0, 4.6);
    for (const s of [-1, 1]) { B.box('red', s * 18 - .25, LOW, -4, s * 18 + .25, 4.6, 4); solid(s * 18 - .25, s * 18 + .25, -4, 4, LOW, 4.6); }
    /* الممر الخلفي: يصل البهو بالممرين الجانبيين من الجنوب كما من الشمال */
    B.box('red', -6, LOW, 17.8, 6, 4.6, 18.2); solid(-6, 6, 17.8, 18.2, LOW, 4.6); B.flat('ceil', -6, 18, 6, 22, LOW, true, 2.4); lights(B, -6, 6, 18, 22, LOW, 3.6, 4); B.flat('ceil', -40, 22, 40, 30, LOW, true, 2.4); lights(B, -40, 40, 22, 30, LOW, 4, 4.4);
    B.panel('ads', -3.4, 3.72, 17.6, 0, -1, 2, .8, AD(5)); B.panel('ads', 0, 3.6, 22.3, 0, 1, 2, .8, AD(5));
    for (const s of [-1, 1]) { wall(B, 'x', s * 6, 18, 22, -s, 0, LOW, 'bare'); wall(B, 'z', 22, Math.min(s * 6, s * 33), Math.max(s * 6, s * 33), 1, 0, LOW); wall(B, 'z', 30, Math.min(s * 5, s * 40), Math.max(s * 5, s * 40), -1, 0, LOW);
      B.flat('ceil', Math.min(s * 33, s * 40), 4, Math.max(s * 33, s * 40), 22, LOW, true, 2.4); lights(B, Math.min(s * 33, s * 40), Math.max(s * 33, s * 40), 4, 22, LOW, 3.6, 4); wall(B, 'x', s * 33, 4, 5.8, s, 0, LOW, 'bare'); wall(B, 'x', s * 33, 5.8, 20.2, s, 0, LOW); wall(B, 'x', s * 33, 20.2, 22, s, 0, LOW, 'bare');
      kiosk(B, s * 39.5, 13, 0, 1, s > 0 ? 2 : 4); pot(B, s * 6.8, 22.9, .5, 1.5); pot(B, s * 6.6, 29.1, .5, 1.5, '#23262a'); pot(B, s * 34, 21, .4, .9, '#23262a'); pot(B, s * 39, 29, .55, 1.5);
      B.box('marble', s * 20 - 1.9, 0, 25.75, s * 20 + 1.9, .45, 26.25); solid(s * 20 - 1.9, s * 20 + 1.9, 25.75, 26.25, 0, .45); for (const z of [25.75, 26.25]) rail([s * 20 - 1.9, .47, z], [s * 20 + 1.9, .47, z]); }
    for (const s of [-1, 1]) { B.panel('glassShop', s * 4, 1.35, 29.95, 0, -1, 2, 2.7); solid(s * 3, s * 5, 29.9, 30.4, 0, LOW); addLine([s * 3, 30, s * 5, 30]); for (const x of [3, 4, 5]) B.box('paint', s * x - .06, 0, 29.85, s * x + .06, LOW, 30.05, '#15171a'); B.panel('glassRail', s * 2.5, 1.25, 30.08, 0, -1, 1, 2.5); } B.box('paint', -5, 2.7, 29.85, 5, 2.84, 30.05, '#15171a'); B.panel('sky', 0, (LOW + 2.84) / 2, 29.95, 0, -1, 10, LOW - 2.84, undefined, '#e9f3fb'); solid(-5, 5, 29.9, 30.4, 2.7, LOW); B.panel('ads', 0, LOW - .42, 29.6, 0, -1, 2.2, .62, AD(7));
    /* الطابق العلوي حول البهو */
    const slab = (x0, z0, x1, z1, s = 4) => { B.flat('floorUp', x0, z0, x1, z1, UP); B.flat('ceil', x0, z0, x1, z1, 4.6, true, 2.4); solid(x0, x1, z0, z1, 4.6, UP); lights(B, x0, x1, z0, z1, 4.6, s, s); };
    slab(-18, 13, 18, 18); slab(-18, -18, 18, -13); slab(-18, -13, -13, 13); slab(13, -13, 18, 13);
    parapet(B, -13, 13, 12.6, 13); parapet(B, -13, 13, -13, -12.6); parapet(B, -13, -12.6, -13, 13); parapet(B, 12.6, 13, -13, 13); parapet(B, -6.5, 6.5, -18.4, -18);
    wall(B, 'x', -18, -18, 18, 1, UP, CEIL, 'office'); wall(B, 'x', 18, -18, 18, -1, UP, CEIL, 'office'); wall(B, 'z', 18, -18, 18, -1, UP, CEIL, 'office'); wall(B, 'z', -18, -18, -11, 1, UP, CEIL, 'office'); wall(B, 'z', -18, 11, 18, 1, UP, CEIL, 'office');
    B.panel('ads', 0, 5, -12.55, 0, 1, 7.4, 1.75, AD(3)); B.panel('ads', 0, 5, 12.55, 0, -1, 7.4, 1.75, AD(1)); B.panel('ads', 0, 5, -18.45, 0, -1, 6, 1.7, AD(0)); B.panel('ads', -12.55, 5, 0, 1, 0, 6, 1.7, AD(2)); B.panel('ads', 12.55, 5, 0, -1, 0, 6, 1.7, AD(4));
    for (const q of [-9, -5.5, 5.5, 9]) { lamp(B, q, 5.2, -12.6, 0, 1); lamp(B, q, 5.2, 12.6, 0, -1); lamp(B, -12.6, 5.2, q, 1, 0); lamp(B, 12.6, 5.2, q, -1, 0); }
    for (const x of [-14, 14]) for (const z of [-14, -6, 6, 14]) column(B, x, z); for (const x of [-6.8, 6.8]) column(B, x, 14);
    /* السقف والقبة الهرمية */
    for (const r of [[-18, -18, 18, -8], [-18, 8, 18, 18], [-18, -8, -8, 8], [8, -8, 18, 8]]) { B.flat('ceil', ...r, CEIL, true, 2.4); lights(B, r[0], r[2], r[1], r[3], CEIL, 5, 5); }
    for (const s of [-1, 1]) { B.panel('dark', 0, 10.5, s * 8, 0, -s, 16, 2.2, [0, 0, 8, 1]); B.panel('dark', s * 8, 10.5, 0, -s, 0, 16, 2.2, [0, 0, 8, 1]); }
    { const a = 11.6, t = V(0, 15.2, 0), c = [V(-8, a, -8), V(8, a, -8), V(8, a, 8), V(-8, a, 8)]; for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; B.quad4('sky', p, q, t, t, null, ['#d8ecfa', '#c5e0f5', '#e6f3fc', '#cfe7f8'][i]); for (let k = 0; k <= 4; k++) bar(B, p.clone().lerp(q, k / 4), t, .09); for (const k of [.35, .68]) bar(B, p.clone().lerp(t, k), q.clone().lerp(t, k), .06); } const L = (k, u) => c[3].clone().lerp(c[2], u).lerp(t, k).add(V(0, -.05, -.05)); B.quad4('twr', L(.01, .2), L(.01, .8), L(.72, 1.35), L(.72, -.35), null); }

    /* ===== صالة السلالم ===== */
    for (const s of [-1, 1]) {
      wall(B, 'x', s * 11, -55, -18, -s, 0, 4.6); wall(B, 'x', s * 11, -68, -62, -s, 0, 4.6); B.box('red', s * 11 - .25, LOW, -62, s * 11 + .25, 4.6, -55); wall(B, 'x', s * 11, -68, -18, -s, UP, CEIL, 'office');
      slab(Math.min(s * 11, s * 6.5), -68, Math.max(s * 11, s * 6.5), -18, 4.2); parapet(B, s * 6.9, s * 6.5, -68, -45); parapet(B, s * 6.9, s * 6.5, -38, -18.4);
      for (let z = -22; z > -67; z -= 7.4) { column(B, s * 7.6, z); lamp(B, s * 6.5, 5.2, z + 3.6, -s, 0); }
      for (let z = -21; z > -67; z -= 5) if (z > -37 || z < -47) bush(B, s * 6.7, UP + .85, z, .55, Math.abs(z | 0));
      B.flat('ceil', Math.min(s * 11, s * 5), -68, Math.max(s * 11, s * 5), -18, CEIL, true, 2.4); lights(B, Math.min(s * 11, s * 5), Math.max(s * 11, s * 5), -68, -18, CEIL, 6, 6);
      B.panel('marble', s * 5, 10.2, -43, -s, 0, 50, 1.7, [0, 0, 25, .85]);
    }
    B.panel('marble', 0, 10.2, -18.02, 0, -1, 10, 1.7, [0, 0, 5, .85]);
    /* القبو الزجاجي */
    { const N = 10, R = 5, y = 11, arc = k => { const a = Math.PI * k / N; return [Math.cos(a) * R, y + Math.sin(a) * R]; };
      for (let k = 0; k < N; k++) { const [x0, y0] = arc(k), [x1, y1] = arc(k + 1); B.quad4('sky', V(x0, y0, -18), V(x1, y1, -18), V(x1, y1, -68), V(x0, y0, -68), null, ['#b9d8f0', '#c6e0f4', '#d5e9f8', '#e4f1fb', '#eef7fd'][Math.min(k, N - 1 - k)]); bar(B, V(x0, y0, -18), V(x0, y0, -68), .07); }
      for (let z = -18; z >= -68; z -= 2.5) for (let k = 0; k < N; k++) { const p = arc(k), q = arc(k + 1); bar(B, V(p[0], p[1], z), V(q[0], q[1], z), .07); } }
    /* الجسر والسلالم المتحركة */
    slab(-6.5, -45, 6.5, -38, 3.4); parapet(B, -6.5, -1.75, -38, -37.6); parapet(B, 1.75, 6.5, -38, -37.6); parapet(B, -6.5, 6.5, -45, -44.6);
    B.panel('ads', -4.2, 5, -37.55, 0, 1, 4.1, 1.8, AD(4)); B.panel('ads', 4.2, 5, -37.55, 0, 1, 4.1, 1.8, AD(2)); B.panel('ads', 0, 5, -45.05, 0, -1, 8, 1.8, AD(1));
    { const z0 = -38, z1 = -26, sl = z => UP * (z1 - z) / (z1 - z0);
      for (const [m, a, b, dir] of [['steps', .12, 1.48, 1], ['stepsD', -1.48, -.12, -1]]) { B.quad4('paint', V(a, -.12, z1), V(b, -.12, z1), V(b, UP - .14, z0), V(a, UP - .14, z0), null, '#1a1b1d'); escal.push([a * K, b * K, dir]); ramp(a - .1, b + .1, z0, z1, 'z', UP, 0, .7, { belt: dir }); }
      B.quad4('paint', V(-1.7, -.6, z1), V(-1.7, UP - .75, z0), V(1.7, UP - .75, z0), V(1.7, -.6, z1), null, '#26282b');
      for (const x of [-1.6, 0, 1.6]) { const w = .1, p = (y, z) => V(x, y, z); ramp(x - w, x + w, z0, z1, 'z', UP + .95, .95, 1.6, { wall: 1 });
        for (const s of [-w, w]) B.quad4('chrome', V(x + s, -.3, z1), V(x + s, UP - .3, z0), V(x + s, UP + .22, z0), V(x + s, .22, z1)); B.quad4('chrome', V(x - w, .22, z1), V(x + w, .22, z1), V(x + w, UP + .22, z0), V(x - w, UP + .22, z0));
        B.quad4('chrome', V(x + w, -.3, z1), V(x - w, -.3, z1), V(x - w, UP - .3, z0), V(x + w, UP - .3, z0)); B.quad4('glassRail', p(.2, z1), p(UP + .2, z0), p(UP + .95, z0), p(.95, z1)); bar(B, p(1, z1 + .1), p(UP + 1, z0 - .1), .1, '#111'); B.geo('paint', new THREE.TorusGeometry(.4, .06, 8, 12, Math.PI), x, .6, z1 + .1, { ry: -Math.PI / 2, rz: 0, col: '#111' }); rail([x, 1.06, z1], [x, UP + 1.06, z0], 'esc'); } }
    /* نهاية الصالة: القوس الزجاجي والخروج */
    for (const s of [-1, 1]) { B.box('red', Math.min(s * 3, s * 11), 0, -68.3, Math.max(s * 3, s * 11), CEIL, -68); solid(s * 3, s * 11, -68.6, -68, 0, 14); addLine([s * 3, -68, s * 11, -68]); }
    solid(-3, 3, -68.6, -68, LOW, 14); B.panel('sky', 0, 7.6, -67.98, 0, 1, 10, 6.8, undefined, '#f3e6c8'); for (let i = -5; i <= 5; i++) B.box('paint', i - .05, LOW, -67.95, i + .05, 15.6, -67.85, '#16181b'); for (let y = 4.4; y < 15; y += 1.5) B.box('paint', -5, y - .05, -67.95, 5, y + .05, -67.85, '#16181b');
    B.panel('sky', 0, 13, -67.98, 0, 1, 10, 5, undefined, '#dcecf8'); B.box('red', -3, LOW, -68, 3, LOW + .5, -67.7);

    /* ===== الممرات الجانبية ===== */
    for (const s of [-1, 1]) {
      wall(B, 'z', 4, Math.min(s * 21, s * 33), Math.max(s * 21, s * 33), -1, 0, LOW); wall(B, 'z', 4, Math.min(s * 18, s * 21), Math.max(s * 18, s * 21), -1, 0, LOW, 'bare'); wall(B, 'z', -4, Math.min(s * 21, s * 33), Math.max(s * 21, s * 33), 1, 0, LOW); wall(B, 'z', -4, Math.min(s * 18, s * 21), Math.max(s * 18, s * 21), 1, 0, LOW, 'bare');
      wall(B, 'x', s * 40, -62, 30, -s, 0, LOW); wall(B, 'x', s * 33, -55, -4, s, 0, LOW); wall(B, 'z', -55, Math.min(s * 11, s * 33), Math.max(s * 11, s * 33), -1, 0, LOW, 'plain'); wall(B, 'z', -62, Math.min(s * 11, s * 40), Math.max(s * 11, s * 40), 1, 0, LOW);
      const c = (a, b, q, d) => { const x0 = Math.min(a * s, q * s), x1 = Math.max(a * s, q * s); B.flat('ceil', x0, b, x1, d, LOW, true, 2.4); lights(B, x0, x1, b, d, LOW, 3.6, 4); };
      c(18, -4, 40, 4); c(33, -62, 40, -4); c(11, -62, 33, -55);
      for (const z of [-14, -26, -38, -50]) kiosk(B, s * 39.5, z, 0, 1, (Math.abs(z) / 2) % 5 | 0); pot(B, s * 34, -9, .4, .9, '#23262a'); pot(B, s * 34, -44, .4, .9, '#23262a'); pot(B, s * 20, 3.1, .4, 1);
      kicker(B, Math.min(s * 34.2, s * 37.1), Math.max(s * 34.2, s * 37.1), -31, -29, 'z', .7, 0); kicker(B, Math.min(s * 34.2, s * 37.1), Math.max(s * 34.2, s * 37.1), -35.5, -33.5, 'z', 0, .7);
      B.box('chrome', s * 36.5 - .04, .5, -24, s * 36.5 + .04, .56, -17); for (const z of [-24, -20.5, -17]) B.box('chrome', s * 36.5 - .03, 0, z - .03, s * 36.5 + .03, .5, z + .03); rail([s * 36.5, .58, -24], [s * 36.5, .58, -17]);
      addWet({ x: s * 25, z: 0, r: 2.2 }); B.geo('water', new THREE.CircleGeometry(2.2, 24), s * 25, .02, 0, { rx: -Math.PI / 2 }); for (const q of [-.12, .12]) B.geo('paint', new THREE.BoxGeometry(.4, .7, .03), s * 25, .33, -2.6 + q, { rx: q * 2.4, col: '#ffd21c' }); addCyl({ x: s * 25, z: -2.6, r: .25, y0: 0, y1: .7 });
    }

      /* حروف HAVANA المضيئة بإطار أسود */
      const LT = { H: [[0, 0], [.3, 0], [.3, .33], [.62, .33], [.62, 0], [.92, 0], [.92, .95], [.62, .95], [.62, .58], [.3, .58], [.3, .95], [0, .95]], A: [[0, 0], [.28, 0], [.28, .2], [.64, .2], [.64, 0], [.92, 0], [.92, .68], [.87, .83], [.76, .92], [.62, .95], [.3, .95], [.16, .92], [.05, .83], [0, .68]], V: [[.28, 0], [.64, 0], [.92, .95], [.62, .95], [.46, .4], [.3, .95], [0, .95]], N: [[0, 0], [.28, 0], [.28, .5], [.6, 0], [.92, 0], [.92, .95], [.64, .95], [.64, .46], [.32, .95], [0, .95]] };
      const LM = []; const letters = (xs, y, z, k, ry, face = '#f6f8f8') => 'HAVANA'.split('').forEach((c, n) => { const sh = new THREE.Shape(LT[c].map(q => new THREE.Vector2(q[0] * k, q[1] * k))); if (c === 'A') sh.holes.push(new THREE.Path([[.35, .42], [.35, .68], [.57, .68], [.57, .42]].map(q => new THREE.Vector2(q[0] * k, q[1] * k)))); const s = ry ? -1 : 1, x = xs + s * n * 1.17 * k; B.geo('paint', new THREE.ExtrudeGeometry(sh, { depth: .2 * k, bevelEnabled: true, bevelSize: .055 * k, bevelThickness: .012 * k, bevelSegments: 1, curveSegments: 4 }), x, y, z, { ry, col: '#0b0c0d' }); B.geo('gloss', new THREE.ShapeGeometry(sh, 4), x, y, z + (ry ? -1 : 1) * .222 * k, { ry, col: face }); if (k === 1) { const g = new THREE.ShapeGeometry(sh, 4); g.translate(x, y, z + .226); LM.push(g); } });
    /* ===== عصائر هافانا: مبنية من صور المقهى الحقيقي ===== */
    ident(() => { const x0 = -4, x1 = 4, z0 = -3, z1 = 3, D = .7; solid(x0, x1, z0, z1, 0, 1.15); solid(x0 + .2, x1 - .2, z0 + .2, z1 - .2, 0, 3.6); B.flat('planks', x0, z0, x1, z1, .025, false, 1.4);
      for (const r of [[x0, z0, x1, z0 + D], [x0, z1 - D, x1, z1], [x0, z0 + D, x0 + D, z1 - D], [x1 - D, z0 + D, x1, z1 - D]]) { B.box('paint', r[0], 0, r[1], r[2], 1.05, r[3], '#141516'); B.box('gloss', r[0] - .06, 1.05, r[1] - .06, r[2] + .06, 1.13, r[3] + .06, '#0c0c0e'); }
      for (const a of [[x0, -1.3], [1.3, x1]]) B.box('wood', a[0], .42, -3.07, a[1], 1.0, -3); B.box('wood', x0, .42, 3, x1, 1.0, 3.07); for (const s of [-1, 1]) B.box('wood', s * 4.035 - .035, .42, z0, s * 4.035 + .035, 1.0, z1); B.panel('ads', 0, .56, -3.03, 0, -1, 2.5, .92, AD(6));
      for (const x of [x0, x1]) for (const z of [z0, z1]) B.box('paint', x - .1, 0, z - .1, x + .1, 3.6, z + .1, '#101112'); for (const z of [z0, z1]) B.box('paint', x0, 3.4, z - .1, x1, 3.62, z + .1, '#101112'); for (const x of [x0, x1]) B.box('paint', x - .1, 3.4, z0, x + .1, 3.62, z1, '#101112');
      bar(B, V(x0, 3.55, z0), V(x1, 3.55, z1), .07); bar(B, V(x0, 3.55, z1), V(x1, 3.55, z0), .07);
      /* السقف المزروع: سياج كثيف وفوقه أوراق متدلية وزهور */
      { const hd = (a, b, c, d) => { const L = c - a, M = d - b, n = Math.round(Math.max(L, M) / .5); for (let i = 0; i < n; i++) { const f = i / n, g = (i + 1) / n, o = ((i * 37) % 11) / 11 * .1, h = ((i * 23) % 7) / 7 * .12; if (L > M) B.box('hedge', a + L * f, 3.3 - h, b - o * .6, a + L * g, 3.76 + o, d + o * .6, '#fff', 1.15); else B.box('hedge', a - o * .6, 3.3 - h, b + M * f, c + o * .6, 3.76 + o, b + M * g, '#fff', 1.15); } }; hd(-4.3, -3.3, 4.3, -2.72); hd(-4.3, 2.72, 4.3, 3.3); hd(-4.3, -2.72, -3.72, 2.72); hd(3.72, -2.72, 4.3, 2.72); const lump = (x, z, i, q) => B.geo('hedge', bushG(.4 + (i * 7 % 5) * .03, .3 + (i * 5 % 4) * .04, .4, 9, i * 1.9, .2), x, 3.52 + ((i * 3) % 5) * .035, z + q, { ry: i }); for (let i = 0; i < 15; i++) { const x = -4.2 + i * .6; lump(x, -3.12, i, 0); lump(x, 3.12, i + 20, 0); } for (let i = 0; i < 9; i++) { const z = -2.5 + i * .62; lump(-4.1, z, i + 40, 0); lump(4.1, z, i + 60, 0); } }
      for (let i = 0; i < 60; i++) { const t = i / 60 * 28; let x, z; if (t < 8) { x = x0 + t; z = z0 - .22; } else if (t < 14) { x = x1 + .22; z = z0 + t - 8; } else if (t < 22) { x = x1 - (t - 14); z = z1 + .22; } else { x = x0 - .22; z = z1 - (t - 22); } bush(B, x, 3.62 - (i % 4) * .13, z, .42, i); for (let q = 0; q < 3; q++) if ((i + q) % 3 === 0) B.geo('paint', sph(.05, 6, 5), x + Math.sin(i * 3 + q) * .22, 3.42 + ((i * 13 + q * 7) % 10) * .035, z + (z < 0 ? -.13 : .13), { col: ['#f2c21d', '#7a2f86', '#e9b414', '#c23a6a'][(i / 3 | 0) % 4] }); }
      /* الرف الخلفي: زرع في الأسفل وقوارير الشراب فوقه */
      B.box('paint', -2.9, 0, -.3, 2.9, 2.78, .3, '#17181a'); const K = ['#c4202a', '#e8b21d', '#3f8f3e', '#efe9da', '#d2662a', '#5a2414', '#3b5fae', '#e87f9c'];
      for (const s of [-1, 1]) { B.box('hedge', -2.7, .5, s > 0 ? .3 : -.42, 2.7, 1.26, s > 0 ? .42 : -.3, '#fff', 1); for (let r = 0; r < 3; r++) { const y = 1.3 + r * .46; B.box('paint', -2.9, y, s > 0 ? .3 : -.6, 2.9, y + .035, s > 0 ? .6 : -.3, '#101113'); B.box('glow', -2.8, y - .012, s * .57 - .01, 2.8, y - .002, s * .57 + .01, '#ffd9a0'); for (const x of [-2.9, -.97, .97, 2.9]) B.box('paint', x - .02, y, s * .45 - .15, x + .02, y + .46, s * .45 + .15, '#101113');
        for (let i = 0; i < 34; i++) { const x = -2.76 + i * .1672, c = K[(i * 5 + r * 3) % 8], k = (i * 3 + r * 5) % 13, Y = y + .035; if (Math.abs(Math.abs(x) - .97) < .06) continue; if (k < 10) { B.geo('gloss', cyl(.036, .036, .17, 9), x, Y + .085, s * .47, { col: c }); B.geo('paint', cyl(.0372, .0372, .075, 9), x, Y + .08, s * .47, { col: '#f3efe4' }); B.geo('gloss', cyl(.013, .035, .07, 8), x, Y + .205, s * .47, { col: c }); B.geo('gloss', cyl(.0125, .0125, .05, 7), x, Y + .262, s * .47, { col: c }); B.geo('paint', cyl(.015, .015, .025, 7), x, Y + .295, s * .47, { col: '#1b1c1e' }); } else if (k < 12) { B.geo('gloss', cyl(.05, .055, .2, 10), x, Y + .1, s * .47, { col: k > 10 ? '#6b3a1e' : '#e7d3ae' }); B.geo('paint', cyl(.02, .02, .06, 8), x, Y + .23, s * .47, { col: '#17181a' }); B.box('paint', x - .045, Y + .25, s * .47 - .012, x + .012, Y + .268, s * .47 + .012, '#17181a'); } else B.box('paint', x - .055, Y, s * .47 - .04, x + .055, Y + .2, s * .47 + .04, ['#3aa6b5', '#d8453a', '#8fcf9a'][i % 3]); } } }
      for (const uz of [-1.9, 1.9]) for (const x of [-1.9, 1.9]) { B.geo('glow', new THREE.TorusGeometry(.42, .03, 8, 20, Math.PI), x, 3.02, uz, { rz: Math.PI, col: '#ffe0a0' }); for (const e of [-.42, .42]) B.geo('glow', cyl(.03, .03, .3, 8), x + e, 3.17, uz, { col: '#ffe0a0' }); }
      const donut = (X, YY, Z, c) => { B.geo('paint', new THREE.TorusGeometry(.055, .03, 8, 16), X, YY + .03, Z, { rx: Math.PI / 2, col: '#c98a45' }); B.geo('gloss', new THREE.TorusGeometry(.055, .026, 8, 16), X, YY + .045, Z, { rx: Math.PI / 2, col: c }); }, cake = (X, YY, Z) => { B.box('paint', X - .07, YY, Z - .05, X + .07, YY + .05, Z + .05, '#4a2413'); B.box('paint', X - .07, YY + .05, Z - .05, X + .07, YY + .065, Z + .05, '#fff1df'); B.box('paint', X - .07, YY + .065, Z - .05, X + .07, YY + .11, Z + .05, '#5c2d18'); B.geo('gloss', sph(.02, 8, 6), X, YY + .125, Z, { col: '#d8162a' }); }, crois = (X, YY, Z) => { for (let q = -2; q <= 2; q++) B.geo('paint', sph(.04, 9, 7), X + q * .03, YY + .035, Z - Math.abs(q) * .014, { sy: .9 - Math.abs(q) * .14, sx: .8, col: q % 2 ? '#d9923c' : '#c67c2c' }); };
      const sand = (X, YY, Z, k) => { B.geo('paint', sph(.05, 12, 8), X, YY + .035, Z, { sx: 2.3, sy: .55, col: '#c98f4a' }); B.box('paint', X - .1, YY + .04, Z - .052, X + .1, YY + .052, Z + .052, '#5da23a'); B.box('paint', X - .095, YY + .052, Z - .048, X + .095, YY + .062, Z + .048, k ? '#d2392c' : '#f2c74a'); B.geo('paint', sph(.05, 12, 8), X, YY + .07, Z, { sx: 2.3, sy: .75, col: '#dba45c' }); };
      const vitrine = (x, cz, w, Y = 1.13) => { B.box('paint', x - w, Y, cz - .26, x + w, Y + .04, cz + .26, '#d9dcdf'); B.box('paint', x - w, Y + .48, cz - .26, x + w, Y + .51, cz + .26, '#17181a'); for (const e of [-w + .01, w - .01]) for (const q of [-.25, .25]) B.box('paint', x + e - .012, Y, cz + q - .012, x + e + .012, Y + .5, cz + q + .012, '#17181a'); B.box('glassRail', x - w + .02, Y + .04, cz - .25, x + w - .02, Y + .48, cz + .25); B.box('glassRail', x - w + .02, Y + .25, cz - .24, x + w - .02, Y + .262, cz + .24); B.box('glow', x - w + .04, Y + .465, cz - .2, x + w - .04, Y + .478, cz + .2, '#fff1cf'); const n = Math.round(w * 7.5); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const X = x - w + .16 + i * (2 * w - .32) / (n - 1), Z = cz - .11 + k * .22, YY = Y + .045 + r * .22, t = (i + r) % 3; t === 0 ? donut(X, YY, Z, ['#5a2a16', '#f07fa8', '#f6efe2'][(i + k) % 3]) : t === 1 ? cake(X, YY, Z) : crois(X, YY, Z); } };
      const fruit = (x, cz) => { const Y = 1.13; B.geo('wood', new THREE.CylinderGeometry(.27, .2, .08, 20), x, Y + .04, cz); for (let i = 0; i < 9; i++) B.geo('gloss', sph(.07, 12, 9), x - .13 + (i % 3) * .13 + (i > 5 ? .03 : 0), Y + .09 + (i > 5 ? .1 : 0), cz + ((i / 3 | 0) % 2) * .13 - .06, { col: ['#ff8a1c', '#ff9d2e', '#ffc21f', '#d8262e'][i % 4] }); }, JC = ['#ff9a1f', '#e8352c', '#8fca3a', '#ffd23e', '#b3307a'];
      /* الواجهة: الكاشير، ركن السندوتشات، العصائر، الحلويات، ماكينة القهوة */
      { const Y = 1.13, Z = -2.62; JC.slice(0, 4).forEach((c, i) => glass(B, .42 + i * .17, Y, Z, c, i)); vitrine(-1.35, Z, .5);
        { const X = -.62; B.geo('gloss', cyl(.1, .13, .2, 16), X, Y + .1, Z, { col: '#e8eaec' }); B.geo('gloss', cyl(.045, .045, .02, 12), X, Y + .1, Z - .12, { rx: Math.PI / 2, col: '#c4202a' }); B.geo('gloss', cyl(.1, .07, .24, 16), X, Y + .33, Z, { col: '#ff9a1f' }); B.geo('gloss', cyl(.1, .1, .03, 16), X, Y + .465, Z, { col: '#17181a' }); }
        /* كاشير: شاشة ودرج نقود وجهاز بطاقات وطابعة */
        { const X = 2.72; B.box('paint', X - .2, Y, Z - .16, X + .2, Y + .09, Z + .18, '#1a1c1f'); B.box('chrome', X - .05, Y + .09, Z - .02, X + .05, Y + .2, Z + .02); B.geo('gloss', new THREE.BoxGeometry(.4, .27, .025), X, Y + .33, Z, { rx: .22, col: '#101214' }); B.geo('glow', new THREE.PlaneGeometry(.37, .24), X, Y + .333, Z + .016, { rx: .22, col: '#2d6fb0' }); B.geo('gloss', new THREE.BoxGeometry(.16, .07, .02), X, Y + .53, Z - .05, { col: '#101214' }); B.geo('glow', new THREE.PlaneGeometry(.14, .045), X, Y + .53, Z - .062, { ry: Math.PI, col: '#1f9c8e' }); B.box('paint', X + .28, Y, Z - .08, X + .42, Y + .12, Z + .1, '#2a2d31'); B.box('paint', X + .3, Y + .12, Z - .02, X + .4, Y + .19, Z, '#f7f7f2'); B.geo('gloss', new THREE.BoxGeometry(.085, .035, .16), X - .34, Y + .03, Z - .1, { rx: .15, col: '#23262a' }); B.geo('glow', new THREE.PlaneGeometry(.065, .05), X - .34, Y + .056, Z - .125, { rx: -1.42, ry: Math.PI, col: '#4fae6a' }); }
        /* السندوتشات */
        { const X = 1.62; B.box('wood', X - .42, Y, Z - .2, X + .42, Y + .035, Z + .22); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) sand(X - .27 + i * .27, Y + .035, Z - .09 + k * .15, (i + k) % 2); B.box('glassRail', X - .44, Y, Z - .25, X + .44, Y + .32, Z - .235); B.box('chrome', X - .45, Y + .32, Z - .26, X + .45, Y + .335, Z - .1); for (const e of [-.44, .44]) B.box('chrome', X + e - .008, Y, Z - .25, X + e + .008, Y + .33, Z - .234); }
        /* عربة الصواني المعدنية خلفه */
        { const X = 2.1, q = -.95; for (const a of [-.28, .28]) for (const b of [-.2, .2]) B.box('chrome', X + a - .014, .1, q + b - .014, X + a + .014, 1.86, q + b + .014); for (let r = 0; r < 9; r++) { const y = .3 + r * .185; B.box('chrome', X - .27, y, q - .19, X + .27, y + .02, q + .19); if (r % 3 === 1) for (let k = -1; k < 2; k++) crois(X + k * .16, y + .02, q); } }
        /* ماكينة القهوة: ذراعان، مقاييس، أنبوبا بخار، أكواب دافئة فوقها، وطاحونة */
        { const X = -2.78, W = .46, a = Z - .27, b = Z + .2; for (const e of [-W + .06, W - .06]) for (const q of [a + .05, b - .05]) B.geo('chrome', cyl(.022, .03, .06, 10), X + e, Y + .03, q); B.box('gloss', X - W, Y + .06, a, X + W, Y + .13, b + .06, '#c9ced2'); B.box('paint', X - W + .05, Y + .131, Z + .02, X + W - .05, Y + .137, b + .05, '#24272a');
          B.box('gloss', X - W + .03, Y + .13, a, X + W - .03, Y + .44, Z - .02, '#a81c22'); B.box('gloss', X - W, Y + .3, a - .01, X + W, Y + .45, b + .02, '#a81c22'); B.box('chrome', X - W - .005, Y + .29, a - .015, X + W + .005, Y + .302, b + .025); B.box('chrome', X - W - .005, Y + .45, a - .015, X + W + .005, Y + .464, b + .025); for (const e of [-W, W]) B.box('chrome', X + e - .012, Y + .06, a, X + e + .012, Y + .46, a + .05);
          letters(X + .27, Y + .175, a + .012, .082, Math.PI); for (const e of [-.22, .22]) { B.geo('chrome', cyl(.045, .05, .07, 16), X + e, Y + .27, Z + .1); B.geo('chrome', cyl(.047, .04, .035, 16), X + e, Y + .215, Z + .1); B.geo('paint', cyl(.014, .018, .16, 10), X + e, Y + .21, Z + .24, { rx: Math.PI / 2 - .15, col: '#1b1512' }); B.geo('gloss', cyl(.03, .022, .05, 14), X + e, Y + .165, Z + .1, { col: '#fafaf6' }); B.geo('paint', cyl(.026, .026, .004, 14), X + e, Y + .188, Z + .1, { col: '#4a2412' }); }
          for (const e of [-.41, .41]) { B.geo('chrome', cyl(.007, .007, .24, 8), X + e, Y + .22, b + .05, { rx: .25 }); B.geo('paint', sph(.02, 8, 6), X + e, Y + .38, b + .04, { col: '#16181a' }); } for (const e of [-.05, .05]) { B.geo('chrome', cyl(.036, .036, .012, 18), X + e, Y + .38, b + .026, { rx: Math.PI / 2 }); B.geo('gloss', cyl(.03, .03, .014, 18), X + e, Y + .38, b + .027, { rx: Math.PI / 2, col: '#f8f8f4' }); }
          for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) for (let h = 0; h < (k === 1 ? 2 : 1); h++) B.geo('gloss', cyl(.034, .025, .05, 12), X - .36 + i * .12, Y + .49 + h * .045, a + .09 + k * .12, { col: '#f7f6f1' }); for (const y of [.5, .55]) B.box('chrome', X - W, Y + y, a - .006, X + W, Y + y + .008, a);
          const gx = X + .66; B.box('gloss', gx - .085, Y, Z - .14, gx + .085, Y + .3, Z + .08, '#1a1c1f'); B.geo('glassRail', cyl(.095, .05, .17, 14), gx, Y + .385, Z - .03); B.geo('paint', cyl(.08, .045, .11, 14), gx, Y + .36, Z - .03, { col: '#3a1d10' }); B.geo('paint', cyl(.097, .097, .018, 14), gx, Y + .478, Z - .03, { col: '#17181a' }); B.box('chrome', gx - .045, Y + .1, Z + .08, gx + .045, Y + .115, Z + .17); }
        /* نبتة اليوكا فوق الخشب */
        { const X = 1.05, z = 13.3; B.box('paint', X - .13, 1.225, z - .13, X + .13, 1.42, z + .13, '#17181a'); for (let i = 0; i < 14; i++) frond(B, X, 1.42, z, i * 2.4, .42 + (i % 3) * .08, 1.5 - (i % 5) * .3, i % 2 ? '#6f9a3c' : '#4a7d33'); } }
      pot(B, -4.8, 3.6, .42, 1.7, '#f3f3ef'); pot(B, 4.8, 3.6, .36, 1.5, '#f3f3ef');
      B.box('paint', 4.5, 0, -2.6, 5.26, 2.2, -.9, '#0e1012'); B.panel('glow', 5.27, 1.2, -1.75, 1, 0, 1.56, 1.86, undefined, '#5f8fb8'); for (const z of [-2.56, -1.75, -.94]) { B.box('paint', 5.26, .24, z - .035, 5.42, 2.16, z + .035, '#15181b'); B.box('glow', 5.28, .3, z + (z < -1 ? .04 : -.055), 5.3, 2.1, z + (z < -1 ? .055 : -.04), '#dff2ff'); }
      for (let r = 0; r < 5; r++) { const y = .3 + r * .36; B.box('paint', 5.27, y - .02, -2.54, 5.4, y, -.96, '#cfe2ee'); for (let i = 0; i < 15; i++) { if (Math.abs(i - 7) < 1) continue; const z = -2.47 + i * .1, c = r < 3 ? '#cfe8f6' : ['#2f8f4e', '#c4352a', '#d98a1f'][(i >> 2) % 3], c2 = r < 3 ? '#2a66b8' : '#f1ead8'; B.geo('gloss', cyl(.034, .036, .17, 8), 5.34, y + .085, z, { col: c }); B.geo('gloss', cyl(.014, .034, .06, 8), 5.34, y + .2, z, { col: c }); B.geo('gloss', cyl(.0365, .0365, .06, 8), 5.34, y + .09, z, { col: c2 }); B.geo('paint', cyl(.015, .015, .02, 7), 5.34, y + .24, z, { col: c2 }); } } solid(4.5, 5.4, -2.6, -.9, 0, 2.2); });
    /* كرسي أسامة بجانب المقهى */
    ident(() => { const x = -5.55, z = -.7; B.box('paint', x - .25, .42, z - .25, x + .25, .48, z + .24, '#141517'); B.box('paint', x - .23, .55, z + .22, x + .23, 1.02, z + .27, '#141517'); for (const e of [-.27, .27]) { B.box('paint', x + e - .02, .66, z - .2, x + e + .02, .69, z + .25, '#1b1c1f'); for (const q of [-.2, .22]) B.box('paint', x + e - .015, 0, z + q - .015, x + e + .015, .67, z + q + .015, '#1b1c1f'); } solid(x - .3, x + .3, z - .55, z + .3, 0, 1.1); });
    /* النافورة */
    ident(() => { 
      /* لافتة HAVANA قائمة وحدها أمام النافورة كما في الصورة */
      letters(-3.39, .12, 13.20, 1, 0); for (const y of [.42, .8]) B.box('paint', -3.7, y, 13.26, 3.7, y + .04, 13.30, '#15171a'); for (const x of [-3.62, 0, 3.62]) { B.box('paint', x - .03, 0, 13.40, x + .03, 1.12, 13.46, '#15171a'); B.box('paint', x - .03, .0, 13.10, x + .03, .04, 13.65, '#15171a'); }
      { const N = 54, zz = i => 13.60 - Math.sin(i * 1.7) * .022 - Math.sin(i * .63 + 1) * .03; B.box('wood', -3.95, 1.135, 13.02, 3.95, 1.225, 13.54, '#fff', 1.9); for (let i = 0; i < N; i++) { const a = -3.95 + i * 7.9 / N, b = a + 7.9 / N, za = zz(i), zb = zz(i + 1), c = ['#4b3423', '#5d432d', '#3b291c', '#6c5038'][(i * 7) % 4]; B.quad4('paint', V(a, 1.105, za - .03), V(b, 1.105, zb - .03), V(b, 1.222, zb), V(a, 1.222, za), null, c); B.quad4('wood', V(a, 1.2255, za), V(b, 1.2255, zb), V(b, 1.2255, 13.52), V(a, 1.2255, 13.52), [[a / 1.9, .05], [b / 1.9, .05], [b / 1.9, 0], [a / 1.9, 0]]); } B.box('paint', -3.95, 1.1, 13.05, 3.95, 1.136, 13.56, '#3a2719'); }
      solid(-3.95, 3.95, 13.1, 13.6, 0, 1.23); rail([-3.95, 1.25, 13.35], [3.95, 1.25, 13.35]);
      /* شجرة الموز يمين اللافتة */
      { const X = 5, Z = 13.3; B.geo('gloss', cyl(.46, .36, .62, 22), X, .31, Z, { col: '#f3f3ef' }); B.geo('gloss', cyl(.49, .49, .07, 22), X, .6, Z, { col: '#ffffff' }); B.geo('paint', cyl(.43, .43, .02, 18), X, .635, Z, { col: '#4d6b2b' }); addCyl({ x: X, z: Z, r: .5, y0: 0, y1: 1.9 }); B.geo('paint', cyl(.055, .1, 1.35, 9), X, 1.28, Z, { col: '#b39a5e', rz: .05 }); B.geo('paint', cyl(.09, .06, .5, 9), X - .04, 1.95, Z, { col: '#a8bd5c' }); for (let i = 0; i < 6; i++) bush(B, X + Math.cos(i * 1.05) * .26, .68, Z + Math.sin(i * 1.05) * .26, .26, i);
        for (let i = 0; i < 9; i++) { const a = i * 2.4 + .3, L = 1.05 + (i % 3) * .22, up = 1.25 - (i % 4) * .27, w = .23 + (i % 2) * .04, n = 9, at = t => { const h = L * t; return [h * Math.cos(up) + .32 * t * t, h * Math.sin(up) - .62 * t * t * L]; }; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, W = t => w * Math.pow(Math.sin(Math.PI * Math.min(.985, .1 + t * .9)), .6) * (t < .12 ? t * 5 : 1), P = (t, sd) => { const [d, y] = at(t), q = W(t) * sd; return V(X + Math.cos(a) * d - Math.sin(a) * q, 2.08 + y + Math.abs(sd) * W(t) * .38, Z + Math.sin(a) * d + Math.cos(a) * q); }; for (const sd of [-1, 1]) B.quad4('paint', P(t0, 0), P(t1, 0), P(t1, sd), P(t0, sd), null, sd > 0 ? ['#5f9a38', '#74ad45', '#4f8a34'][i % 3] : ['#558f33', '#69a33e', '#487f30'][i % 3]); } } }
      /* الحوض الأبيض البيضوي والنخلة يسارها */
      B.geo('gloss', sph(.62, 20, 14), -5.15, .4, 13.2, { sx: 1.25, sy: .68, col: '#f6f6f2' }); pot(B, -4.95, 13.05, .3, 2.6, '#f3f3ef'); solid(-5.8, -4.5, 12.7, 13.7, 0, .8);
    B.flat('planks', -5.4, 5, 5.4, 12.2, .02, false, 1.5); for (let q = 0; q < 3; q++) { const zf = 12.2 - q * .42, h = .16 * (q + 1); B.box('planks', -4.7, h - .16, 10.8, 4.7, h, zf, '#fff', 1.5); B.box('cream', -4.7, h - .035, zf, 4.7, h, zf + .012); solid(-4.7, 4.7, 10.8, zf, 0, h); } const x0 = -2.6, x1 = 2.6, z0 = 6.8, z1 = 10.8, t = .45; for (const r of [[x0, z0, x1, z0 + t], [x0, z1 - t, x1, z1], [x0, z0, x0 + t, z1], [x1 - t, z0, x1, z1]]) { B.box('marble', r[0], 0, r[1], r[2], .5, r[3]); solid(r[0], r[2], r[1], r[3], 0, .5); } B.flat('water', x0, z0, x1, z1, .36); solid(x0 + t, x1 - t, z0 + t, z1 - t, 0, .3);
      B.box('paint', -2, 0, 8.2, 2, 1.02, 9.4, '#0d1012'); B.box('gloss', -2.06, 1.02, 8.14, 2.06, 1.1, 9.46, '#17191c'); solid(-2.06, 2.06, 8.14, 9.46, 0, 1.1); for (const x of [-1.5, -.75, 0, .75, 1.5]) { B.geo('chrome', cyl(.05, .06, .2, 12), x, 1.2, 8.8, { col: '#a88a4a' }); B.geo('paint', cyl(.053, .053, .05, 12), x, 1.17, 8.8, { col: '#8a6a2c' }); }
      const y = .52; rail([x0, y, z0 + .2], [x1, y, z0 + .2]); rail([x0, y, z1 - .2], [x1, y, z1 - .2]); rail([x0 + .2, y, z0], [x0 + .2, y, z1]); rail([x1 - .2, y, z0], [x1 - .2, y, z1]); });
    for (const s of [-1, 1]) ident(() => { const x = s * 5.9; B.box('paint', x - .35, 0, 5, x + .35, .42, 12, '#121314'); B.box('wood', x - .38, .3, 5, x + .38, .6, 12); solid(x - .38, x + .38, 5, 12, 0, .6); for (let i = 0; i < 8; i++) bush(B, x + s * -.1, .55, 5.5 + i * .85, .42, i); rail([x + s * .3, .62, 5], [x + s * .3, .62, 12]); });
    /* السيارة الكلاسيكية والبيانو والبراميل والكشك */
    classic(B, -9.6, -7.2, Math.PI / 2); 
    prop(-9.6, 4.6, () => { const s = new THREE.Shape(); s.moveTo(-.8, -1); s.lineTo(.8, -1); s.lineTo(.8, .1); s.bezierCurveTo(.8, 1.1, 0, .5, -.1, 1.2); s.bezierCurveTo(-.3, 1.6, -.8, 1.4, -.8, .8); const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); B.geo('gloss', g, -9.6, 1.0, 4.6, { rx: Math.PI / 2, col: '#f7f7f5' }); for (const q of [[-10.2, 3.8], [-9, 3.8], [-10, 5.6]]) B.geo('gloss', cyl(.05, .04, .72, 8), q[0], .36, q[1], { col: '#f7f7f5' }); B.box('paint', -10.35, .82, 3.35, -8.85, .88, 3.62, '#161616'); solid(-10.4, -8.8, 3.4, 6, 0, 1); });
    const barrel = (x, z) => prop(x, z, () => { const p = [[.38, 0], [.47, .3], [.5, .55], [.47, .85], [.4, 1.1], [0, 1.1]].map(q => new THREE.Vector2(...q)); B.geo('wood', new THREE.LatheGeometry(p, 18), x, 0, z); for (const y of [.22, .88]) B.geo('paint', new THREE.CylinderGeometry(.475, .475, .05, 18, 1, true), x, y, z, { col: '#3a2a1c' }); B.geo('gloss', cyl(.09, .06, .14, 10), x + .1, 1.17, z, { col: '#c8623a' }); bush(B, x + .1, 1.24, z, .22, 1); addCyl({ x, z, r: .48, y0: 0, y1: 1.1 }); });
    barrel(-6.4, -5); barrel(5.8, -6.4); barrel(7.6, -4.6);
    prop(-4.6, -9.2, () => { const x = -4.6, z = -9.2; for (const a of [-1, 1]) for (const b of [-.6, .6]) B.geo('paint', cyl(.04, .04, 2, 6), x + a, 1, z + b, { col: '#c99a55' }); for (const s of [-1, 1]) B.quad4('paint', V(x - 1.4, 2, z + s * 1), V(x + 1.4, 2, z + s * 1), V(x + 1.4, 2.6, z), V(x - 1.4, 2.6, z), null, '#cfa75c'); B.box('wood', x - 1, .8, z - .6, x + 1, .9, z + .6); for (let i = 0; i < 16; i++) B.geo('gloss', sph(.09, 7, 6), x - .8 + (i % 8) * .22, .98, z - .2 + (i >> 3) * .35, { col: ['#e0762a', '#d9b23a', '#a8332a'][i % 3] }); solid(x - 1.1, x + 1.1, z - .7, z + .7, 0, 2); });
    pot(B, 0, -21.6, .6, 2.1); pot(B, -9.4, -21, .5, 1.5); pot(B, 9.4, -21, .5, 1.5); pot(B, 0, -48.4, .6, 2.1, '#b9bdc0');  pot(B, 16.4, 16.4, .6, 1.7); pot(B, -16.4, -16.4, .6, 1.7); pot(B, 16.4, -16.4, .6, 1.7);
    kiosk(B, -12, -12, 0, 1, 0); kiosk(B, 12, -12, 0, 1, 3); kiosk(B, -8.8, -47, 0, 1, 2); kiosk(B, 8.8, -47, 0, 1, 1);
    { B.panel('ads', 0, 3.72, -12.4, 0, 1, 2, .8, AD(5)); B.panel('ads', 0, 3.72, -12.42, 0, -1, 2, .8, AD(5)); }
    for (const [x, z] of [[-17.6, -4.6], [17.6, -4.6], [10.6, -54.4], [-10.6, -54.4], [-17.6, 4.35]]) prop(x, z, () => { B.geo('gloss', cyl(.1, .1, .5, 10), x, .3, z, { col: '#d3141c' }); B.box('gloss', x - .25, 1.2, z - .12, x + .25, 1.7, z + .12, '#c8161d'); });
    /* مزالج: منصات وقضبان */
    kicker(B, 8.4, 11, 3, 5.2, 'z', 0, .85); kicker(B, 8.4, 11, 8.4, 10.6, 'z', .85, 0); kicker(B, -9.2, -6.8, 8, 10, 'z', 0, .8); kicker(B, 2.1, 4.4, -30, -28, 'z', 1, 0); kicker(B, -5.4, -2.6, -53, -51, 'z', .9, 0);
    for (const x of [-4.4, 4.4]) { B.box('marble', x - .4, 0, -65.5, x + .4, .45, -61.5); solid(x - .4, x + .4, -65.5, -61.5, 0, .45); rail([x, .47, -65.5], [x, .47, -61.5]); }
    kicker(B, -1.4, 1.4, -44.6, -42.4, 'z', .95, 0, UP); kicker(B, -1.4, 1.4, 10.6 + 2.4, 15.2, 'z', .95, 0, UP); 

    /* ===== واجهة البرج: أقواس مدببة وأعمدة وباب «برج طرابلس» المقوّس ===== */
    const uvk = (g, k) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / k, u.getY(i) / k); return g; }, arch = (a, h) => { const p = new THREE.Shape(); p.moveTo(-a, 0); p.lineTo(-a, h); p.quadraticCurveTo(-a, h + a * .95, 0, h + a * 1.35); p.quadraticCurveTo(a, h + a * .95, a, h); p.lineTo(a, 0); return p; };
    const facade = (z0, d) => { const ry = d > 0 ? 0 : Math.PI, q = v => z0 + d * v, bx = (m, x0, y0, a, x1, y1, b, c, u) => X.box(m, Math.min(x0, x1), y0, Math.min(q(a), q(b)), Math.max(x0, x1), y1, Math.max(q(a), q(b)), c, u);
      for (const s of [-1, 1]) { bx('stone', s * 5, LOW + .6, 0, s * 46, 13.6, .6, '#fff', 3); bx('dark', s * 5, 0, 0, s * 46, LOW + .6, .25); solid(s * 3, s * 46, Math.min(q(0), q(.6)), Math.max(q(0), q(.6)), 0, 14); addLine([s * 5, q(.3), s * 46, q(.3)]);
        for (let i = 0; i < 5; i++) { const x = s * (9.4 + i * 7.3); bx('stone', x - 2.9, 8, .6, x + 2.9, 14.4, 1.9, '#fff', 3); bx('stone', x - 2.9, 4.6, .6, x + 2.9, 8, 1.3, '#fff', 3); for (const e of [-2.65, 2.65]) bx('paint', x + e - .2, 6.9, 1.9, x + e + .2, 14.4, 2.12, '#b7c3cd'); X.geo('gloss', new THREE.ShapeGeometry(arch(1.6, 1.3), 8), x, 9.6, q(1.98), { ry, col: '#141c26' }); for (const e of [-.55, .55]) bx('paint', x + e - .03, 9.6, 1.98, x + e + .03, 12, 2.08, '#3a4048'); bx('paint', x - 1.6, 10.9, 1.98, x + 1.6, 10.96, 2.08, '#3a4048'); bx('gloss', x - .22, 5.6, 1.2, x + .22, 7.6, 1.4, '#141c26'); X.geo('stone', cyl(.75, .75, 5.2, 12), x, 4.7, q(1.2), { rz: Math.PI / 2 });
          for (const e of [-2.7, 2.7]) { bx('gloss', x + e - .24, 0, 1.1, x + e + .24, LOW + .7, 1.6, '#4a1a16'); addCyl({ x: x + e, z: q(1.35), r: .34, y0: 0, y1: 4 }); } bx('gloss', x - 2.2, .5, .25, x + 2.2, LOW - .5, .32, ['#22303c', '#31424c', '#1d2a33'][i % 3]); bx('paint', x - 2.2, LOW - .5, .25, x + 2.2, LOW + .1, .4, ['#eef0ee', '#1d5fae', '#f2f2ee', '#7a1f1f', '#e9ecec'][(i + (s > 0 ? 2 : 0)) % 5]); } }
      /* البوابة */
      const p = new THREE.Shape(); p.moveTo(-5.2, 0); p.lineTo(-5.2, 11.6); p.lineTo(5.2, 11.6); p.lineTo(5.2, 0); p.lineTo(3.7, 0); p.lineTo(3.7, 5.2); p.absarc(0, 5.2, 3.7, 0, Math.PI, false); p.lineTo(-3.7, 0); X.geo('stone', uvk(new THREE.ExtrudeGeometry(p, { depth: 1.8, bevelEnabled: false, curveSegments: 14 }), 3), 0, 0, q(.2), { ry }); for (const s of [-1, 1]) solid(s * 3.7, s * 5.2, Math.min(q(.2), q(2)), Math.max(q(.2), q(2)), 0, 11.6);
      { const g = new THREE.Shape(); g.moveTo(-3.7, LOW - .2); g.lineTo(-3.7, 5.2); g.absarc(0, 5.2, 3.7, Math.PI, 0, true); g.lineTo(3.7, LOW - .2); X.geo('gloss', new THREE.ShapeGeometry(g, 14), 0, 0, q(.62), { ry, col: '#101822' }); } for (let i = -3; i <= 3; i++) bx('paint', i - .035, LOW, .64, i + .035, 5.2 + Math.sqrt(Math.max(0, 13.4 - i * i)), .7, '#2c343e'); for (const y of [5.2, 6.6, 8]) { const w = y > 5.2 ? Math.sqrt(13.5 - (y - 5.2) ** 2) : 3.65; bx('paint', -w, y - .035, .64, w, y + .035, .7, '#2c343e'); } for (const s of [-1, 1]) bx('gloss', s * 3, 0, .62, s * 3.7, LOW, .7, '#101822');
      bx('paint', -2.9, LOW + .02, .75, 2.9, LOW + 1.42, .95, '#d9d6cf'); X.panel('ads', 0, LOW + .72, q(.97), 0, d, 5.4 * K, 1.24, AD(7)); };
    facade(-68.3, -1); facade(30.4, 1);
    for (const s of [-1, 1]) {
      X.box('tower', 0, 0, 0, .01, .01, .01); const a = Math.min(s * 9, s * 25), b = Math.max(s * 9, s * 25), T = 98; for (const [x, y, z, nx, nz, w] of [[(a + b) / 2, 0, -58, 0, -1, 16], [a, 0, -48, -1, 0, 20], [b, 0, -48, 1, 0, 20], [(a + b) / 2, 0, -38, 0, 1, 16]]) X.panel('tower', x, 14 + (T - 14) / 2, z, nx, nz, w, T - 14); X.box('stone', a, T, -58, b, T + 3, -38, '#fff', 3);
      X.box('gloss', Math.min(s * 5, s * 9), 14, -56, Math.max(s * 5, s * 9), 78, -42, '#24324a'); X.box('stone', Math.min(s * 5, s * 9) - .2, 78, -57, Math.max(s * 5, s * 9) + .2, 92, -41, '#fff', 3); }
    X.box('gloss', -5, 72, -56, 5, 92, -42, '#4f6a4a'); X.geo('gloss', cyl(11, 11, 5, 40), 0, 99, -48, { col: '#17212c' }); X.geo('stone', cyl(11.6, 11.6, 2, 40), 0, 102.5, -48); X.geo('stone', cyl(11.6, 11, 1.4, 40), 0, 96, -48);
    /* ===== الساحة الأمامية: بلاط جرانيت وقناتا نوافير وأحواض شجر ===== */
    X.flat('gran', -46, -104, 46, -68.3, 0, false, 5); X.flat('asphalt', -46, -170, 46, -104, 0, false, 6); X.flat('asphalt', -160, -330, 160, -170, -.02, false, 6); X.flat('pave', -160, -170, -46, -40, -.02, false, 8); X.flat('pave', 46, -170, 160, -40, -.02, false, 8);
    for (let i = 0; i < 8; i++) { const x = -31.5 + i * 9; X.geo('chrome', cyl(.05, .07, 8, 8), x, 4, -76); addCyl({ x, z: -76, r: .12, y0: 0, y1: 8 }); }
    const jets = [], tree = (B, x, z, k = 1) => { B.geo('paint', cyl(.07, .09, .5, 7), x, .4, z, { col: '#4d3a2a' }); for (const [y, r, h] of [[1.0, .66, .62], [1.5, .56, .66], [2.02, .42, .62], [2.5, .24, .55]]) B.geo('hedge', bushG(r * k, h * k, r * k, 10, x + y * 3, .13), x, y * k, z, { ry: x + y * 2 }); addCyl({ x, z, r: .55, y0: 0, y1: 2.6 }); };
    const curb = (x, z, a, b, soil = '#5a4431') => { for (const r of [[x - a, z - b, x + a, z - b + .22], [x - a, z + b - .22, x + a, z + b], [x - a, z - b + .22, x - a + .22, z + b - .22], [x + a - .22, z - b + .22, x + a, z + b - .22]]) X.box('gran', r[0], 0, r[1], r[2], .26, r[3], '#fff', 5); X.flat('paint', x - a, z - b, x + a, z + b, .2, false, 1, soil); solid(x - a, x + a, z - b, z + b, 0, .26); };
    for (const s of [-1, 1]) { const x0 = Math.min(s * 7, s * 43), x1 = Math.max(s * 7, s * 43), z0 = -82.4, z1 = -79.2, t = .55;
      for (const r of [[x0, z0, x1, z0 + t], [x0, z1 - t, x1, z1], [x0, z0 + t, x0 + t, z1 - t], [x1 - t, z0 + t, x1, z1 - t]]) { X.box('gloss', r[0], 0, r[1], r[2], .5, r[3], '#3b3130'); solid(r[0], r[2], r[1], r[3], 0, .5); } for (const z of [z0 + t, z1 - t]) X.box('gloss', x0 + t, .3, z - .015, x1 - t, .44, z + .015, '#5fc4c4'); X.flat('water', x0 + t, z0 + t, x1 - t, z1 - t, .32); solid(x0 + t, x1 - t, z0 + t, z1 - t, 0, .28); for (const z of [z0 + .1, z1 - .1]) rail([x0, .52, z], [x1, .52, z]);
      for (let i = 0; i < 9; i++) { const x = s * (9.6 + i * 3.85); jets.push([x * K, .3, (z0 + z1) / 2 * K]); X.geo('chrome', cyl(.07, .1, .16, 8), x, .36, (z0 + z1) / 2); }
      for (let i = 0; i < 6; i++) { const x = s * (16 + i * 5.4); curb(x, -99, 1.5, 1.3); tree(X, x, -99, 1 + (i % 3) * .12); } for (let i = 0; i < 4; i++) { const x = s * (13 + i * 8.6); curb(x, -73, 1.1, 1.1); palm(X, x, .2, -73, 3.4, 1.6); addCyl({ x, z: -73, r: .22, y0: 0, y1: 4 }); }
      for (const x of [s * 22, s * 33]) { X.box('gran', x - 1.1, .36, -89.3, x + 1.1, .48, -88.6, '#fff', 5); for (const e of [-.8, .8]) X.box('gran', x + e - .12, 0, -89.2, x + e + .12, .36, -88.7, '#fff', 5); solid(x - 1.1, x + 1.1, -89.3, -88.6, 0, .48); rail([x - 1.1, .5, -88.95], [x + 1.1, .5, -88.95]); }
      { const x = s * 40, z = -90; X.box('gloss', x - .6, 0, z - .6, x + .6, .3, z + .6, '#23252a'); solid(x - .6, x + .6, z - .6, z + .6, 0, .3); X.geo('stone', cyl(.17, .3, 22, 10), x, 11, z); addCyl({ x, z, r: .34, y0: 0, y1: 22 }); X.geo('paint', new THREE.TorusGeometry(1.1, .08, 6, 16), x, 21.8, z, { rx: Math.PI / 2, col: '#2b2e33' }); for (let i = 0; i < 8; i++) { const a = i * .785; X.geo('paint', new THREE.BoxGeometry(.4, .34, .3), x + Math.cos(a) * 1.15, 21.6, z + Math.sin(a) * 1.15, { ry: -a, col: '#3a3f45' }); } } }
    /* الأفق: أبراج ذات العماد والفندق */
    for (const [x, z, h] of [[-78, -232, 62], [-48, -240, 64], [-14, -228, 63], [4, -252, 58]]) { X.geo('imad', new THREE.CylinderGeometry(9, 9, h, 8, 1, true, Math.PI / 8), x, 12 + h / 2, z); X.geo('stone', new THREE.CylinderGeometry(9, 4, 6, 8, 1, false, Math.PI / 8), x, 9, z); X.geo('stone', new THREE.CylinderGeometry(4, 4, 7, 8), x, 3, z); X.geo('stone', new THREE.CylinderGeometry(9.2, 9.2, 1, 8, 1, false, Math.PI / 8), x, 12.4 + h, z); }
X.geo('hotel', new THREE.CylinderGeometry(19, 19, 46, 28, 1, true), 60, 23, -246, { sz: .6 }); X.geo('stone', new THREE.CylinderGeometry(19.3, 19.3, 1.4, 28), 60, 46.4, -246, { sz: .6 });

    /* ===== باركينج شارع المعري خلف البرج ===== */
    X.flat('pave', -46, 30.3, 46, 36, 0, false, 4); X.flat('asphalt', -46, 36, 46, 112, 0, false, 6); X.flat('asphalt', -160, 112, 160, 240, -.02, false, 6); X.flat('pave', -160, -40, -46, 112, -.02, false, 8); X.flat('pave', 46, -40, 160, 112, -.02, false, 8);
    { const Y = '#d9a41e', W_ = '#e6e6e0', ln = (x0, z0, x1, z1, c = Y) => X.flat('paint', x0, z0, x1, z1, .018, false, 1, c); const C = ['#e9ecee', '#6f747a', '#4a4f55', '#a32428', '#2a4f8f', '#d8d3c6', '#1f2226', '#b9bec3']; let k = 0;
      for (const [z, a] of [[44, 1], [60, 1], [73, -1], [90, 1], [104, -1]]) for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) { const x = s * (8 + i * 3.7); ln(x - .06, z - 2.8, x + .06, z + 2.8); if (i < 9 && (i * 7 + z + (s > 0 ? 3 : 0)) % 5 < (z < 50 ? 3 : 1.5)) sedan(X, x + s * 1.85, z, a * Math.PI / 2 * (k % 3 ? 1 : -1), C[k++ % 8]); } } sedan(X, -35, 82, .1, '#f0a81c'); for (const z of [52, 66.5, 97]) for (const x of [-20, 20]) { ln(x - 1.6, z - .1, x + .7, z + .1, W_); for (const e of [-1, 1]) X.quad4('paint', V(x + .6, .018, z - .45), V(x + .6, .018, z + .45), V(x + 1.7, .018, z), V(x + 1.7, .018, z), null, W_); } for (let i = 0; i < 9; i++) ln(-.08, 40 + i * 8, .08, 44 + i * 8, W_); }
    for (const [x, z, q] of [[-9, 54, 1.7], [14, 80, 2.1], [-22, 97, 1.5], [3, 101, 1.3]]) { { const g = new THREE.CircleGeometry(q, 30), a = g.attributes.position; for (let i = 1; i < a.count; i++) { const h = (i - 1) / 30 * 6.2832, w = 1 + .22 * Math.sin(h * 3 + x) + .13 * Math.sin(h * 5 + z); a.setXY(i, a.getX(i) * w, a.getY(i) * w); } X.geo('pud', g, x, .022, z, { rx: -Math.PI / 2, sx: 1.7 }); } addWet({ x, z, r: q }); }
    for (const x of [-28, -19, -11.5, 11.5, 19, 28]) { curb(x, 34.4, 2, .8); if (Math.abs(x) === 11.5) palm(X, x, .2, 34.4, 5.2, 2.1); else for (const e of [-1.2, 0, 1.2]) X.geo('hedge', bushG(.72, .62, .62, 10, x + e), x + e, .72, 34.4); }
    for (const x of [-34, -23.5, -7, 7, 23.5, 34]) { X.geo('paint', cyl(.05, .07, 3.2, 8), x, 1.6, 36.4, { col: '#e9e9e4' }); X.geo('glow', sph(.24, 12, 8), x, 3.35, 36.4, { col: '#fff6e0' }); addCyl({ x, z: 36.4, r: .14, y0: 0, y1: 3.4 }); }
    /* العمارتان على الجانبين والسور */
    for (let i = 0; i < 37; i++) for (const s of [-1, 1]) X.box('paint', s * 45.2 - .2, 0, 37 + i * 2, s * 45.2 + .2, .2, 39 + i * 2, i % 2 ? '#e2ad1f' : '#1a1b1d');
    X.box('stone', 45.8, 0, 37, 46.3, 2.4, 112, '#f1e6cc', 3); for (let i = 0; i < 12; i++) X.geo('glow', sph(.16, 8, 6), 45.78, 1.7, 40 + i * 6, { sx: .4, col: '#fff3d6' }); X.box('stone', -46.3, 0, 37, -45.8, 1.4, 112, '#e8e2d4', 3); for (const s of [-1, 1]) { solid(s * 45.8, s * 46.3, 30.4, 112, 0, 6); addLine([s * 46, 30.4, s * 46, 112]); }
    X.panel('old', 48, 9.5, 74, -1, 0, 66, 19); X.panel('old', 60, 9.5, 41, 0, -1, 24, 19, [0, 0, .4, 1]); X.box('stone', 48, 19, 41, 72, 19.6, 107, '#8b8074', 3); for (let k = 0; k < 4; k++) for (const z of [52, 66, 80, 94]) { X.box('stone', 46.6, 3.2 + k * 4.6, z - 3, 48, 3.5 + k * 4.6, z + 3, '#8f8578', 3); X.box('stone', 46.6, 3.5 + k * 4.6, z - 3, 46.75, 4.4 + k * 4.6, z + 3, '#a89a88', 3); }
    X.box('stone', -66, 0, 40, -48, 14, 108, '#efe9dc', 3); X.box('paint', -67, 14, 39, -46.8, 14.7, 109, '#7f9a86'); for (let k = 0; k < 3; k++) for (let i = 0; i < 22; i++) X.box('gloss', -48.1, 2.2 + k * 3.7, 42 + i * 3, -47.8, 4.4 + k * 3.7, 43 + i * 3, '#2a2f33'); for (let i = 0; i < 16; i++) X.box('gloss', -48.1, 12.1, 41.5 + i * 4.1, -47.8, 13.7, 44.6 + i * 4.1, '#23282c'); for (const z of [46, 58, 70, 84, 98]) palm(X, -47, 0, z, 4.8, 2);
    X.box('stone', -46, 0, 111.7, 46, 1.4, 112.3, '#e8e2d4', 3); solid(-46, 46, 111.7, 112.3, 0, 6); addLine([-46, 112, 46, 112]);
    /* البرجان التوأمان */
    for (const [x, z, h, s] of [[-74, 2, 104, 1], [-106, 10, 88, -1]]) { const w = 20; for (const [a, b, nx, nz] of [[x, z + w / 2, 0, 1], [x, z - w / 2, 0, -1], [x + w / 2, z, 1, 0], [x - w / 2, z, -1, 0]]) X.panel('twin', a, h / 2, b, nx, nz, w, h); X.box('stone', x - w / 2, h, z - w / 2, x + w / 2, h + 1, z + w / 2, '#f3dcb4', 3); X.box('gloss', x - s * w / 2 - 3, 0, z - 9, x - s * w / 2 + 3, h + (s > 0 ? -4 : 5), z + 9, '#174a96'); for (let i = 0; i < 20; i++) X.box('gloss', x - s * w / 2 - 3.4, 6 + i * h / 22, z - 9.4, x - s * w / 2 + 3.4, 7.4 + i * h / 22, z + 9.4, '#3f86c9'); } X.geo('paint', new THREE.TorusGeometry(8, .7, 6, 28), -82, 109, -2, { rx: Math.PI / 2, col: '#3a3d42' }); X.geo('paint', cyl(7.6, 5, 2, 24), -82, 107.6, -2, { col: '#55585d' });
    for (let i = 0; i < 18; i++) { const x = -150 + i * 18, z = 130 + (i * 53) % 70, h = 12 + (i * 37) % 26; X.box('city', x - 8, 0, z - 8, x + 8, h, z + 8, '#fff', 22 + i % 3 * 3); X.box('stone', x - 8.3, h, z - 8.3, x + 8.3, h + .8, z + 8.3, '#fff', 5); if (i % 2) X.box('stone', x - 3, h, z - 2, x + 2, h + 3.4, z + 3, '#fff', 5); }
    /* منصة التزلج في الساحة */
    X.box('marble', -3, 0, -92, 3, 1, -87); solid(-3, 3, -92, -87, 0, 1); kicker(X, -3, 3, -87, -83.4, 'z', 1, 0); kicker(X, -3, 3, -95.6, -92, 'z', 0, 1); X.box('chrome', -.05, 1.5, -92, .05, 1.56, -87); for (const z of [-91.8, -89.5, -87.2]) X.box('chrome', -.04, 1, z - .04, .04, 1.5, z + .04); rail([0, 1.58, -92], [0, 1.58, -87]);
    kicker(X, -12, -8, -94, -91, 'z', 0, 1.3); kicker(X, 8, 12, -94, -91, 'z', 0, 1.3); kicker(X, -12, -8, -86, -83, 'z', 1.3, 0); kicker(X, 8, 12, -86, -83, 'z', 1.3, 0);
    for (let i = 0; i < 46; i++) if (Math.abs(i - 22.5) > 3) X.box('paint', -46 + i * 2, 0, -104.2, -44 + i * 2, .2, -103.8, i % 2 ? '#f0b51c' : '#17181a');
    { const C = ['#e8ebee', '#8f959c', '#b3272b', '#1d3e78', '#30343a', '#c9c2b0', '#f1f2f2', '#5a6b74']; let k = 0; for (const z of [-116, -132, -148]) for (let i = 0; i < 12; i++) { const x = -34 + i * 6.2; X.flat('glow', x - 1.62, z - 3, x - 1.5, z + 3, .015, false, 1, '#d8d8d2'); if ((i * 7 + z * 3) % 5 !== 0 && Math.abs(x) > 4) sedan(X, x + 1.5, z, Math.PI / 2 * (k % 2 ? 1 : 3), C[k % 8]); k++; } }
    kicker(X, -2, 2, -124, -121, 'z', 0, 1.1); kicker(X, -2, 2, -142, -139, 'z', 1.1, 0);
    for (const x of [-20, 20]) for (const z of [-124, -140]) { X.geo('chrome', cyl(.1, .16, 11, 8), x, 5.5, z); X.geo('paint', cyl(1.3, 1, .3, 12), x, 11, z, { col: '#2b2e33' }); addCyl({ x, z, r: .2, y0: 0, y1: 11 }); }
    for (const s of [-1, 1]) { X.box('stone', s * 46 - .3, 0, -170, s * 46 + .3, 1.6, -68.5, '#fff', 3); solid(s * 46 - .3, s * 46 + .3, -170, -68.5, 0, 6); addLine([s * 46, -160, s * 46, -68.4]); addLine([s * 11, -68.4, s * 46, -68.4]); }
    X.box('stone', -46, 0, -170.3, 46, 1.6, -169.7, '#fff', 3); solid(-46, 46, -170.3, -169.7, 0, 6);
    for (let i = 0; i < 26; i++) { const a = -1.5 + i / 25 * 6.1, x = Math.sin(a) * 150, z = -90 - Math.cos(a) * 170 * .9, h = 12 + (i * 37) % 34; if (z > -60 && Math.abs(x) < 60) continue; X.box('city', x - 9, 0, z - 9, x + 9, h, z + 9, '#fff', 22 + i % 3 * 3); X.box('stone', x - 9.3, h, z - 9.3, x + 9.3, h + .8, z + 9.3, '#fff', 5); if (i % 2) X.box('stone', x - 3, h, z - 2, x + 2, h + 3.4, z + 3, '#fff', 5); }

    MP = { k: 1, x: 0, z: 0 }; raw.B = B.b; raw.X = X.b;
    const BK = window.BAKE; let off = 0, dat = null; if (BK) { const t = atob(BK.d); dat = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) dat[i] = t.charCodeAt(i); }
    const light = (m, k) => { if (!mats[m].isMeshStandardMaterial) return null; const u = uniq(k), o = new Float32Array(k.p.length); if (dat) for (let i = 0; i < u.id.length; i++) for (let q = 0; q < 3; q++) { const v = dat[off + u.id[i] * 3 + q] / 255; o[i * 3 + q] = v * v * 5; } else o.fill(.7); off += u.n * 3; return { o, id: u.id, n: u.n }; };
    const inside = B.build(mats, light), outside = X.build(mats, light), all = new THREE.Group(); all.add(inside, outside); if (dat && off !== dat.length) console.error('bake mismatch', off, dat.length);
    /* انعكاس الجرانيت المصقول: نسخة مقلوبة تحت أرضية شبه شفافة */
    const mirror = new THREE.Group(); inside.children.forEach(m => { if (!/^(floor|redF|green|cream|water|glassRail|frost|rp|rg|fu|fg|back|leaf|chrome)$/.test(m.name)) mirror.add(new THREE.Mesh(m.geometry, m.material)); }); mirror.scale.y = -1; const FINEM = /^(rp|rg|back|chrome|paint|gloss|leaf|wood|glow|sign|frost|glassShop|fu|fg)$/, cull = c => { inside.children.forEach(o => { if (!FINEM.test(o.name)) return; const b = o.geometry.boundingSphere; o.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) - b.radius < (/^f[ug]$/.test(o.name) ? 9 : /leaf|chrome/.test(o.name) ? 26 : 40); }); mirror.children.forEach(o => { const b = o.geometry.boundingSphere; o.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) - b.radius < 13; }); }; mirror.position.y = -.01; all.add(mirror);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(107, 131), new THREE.MeshBasicMaterial({ color: '#3a302a' })); under.rotation.x = -Math.PI / 2; under.position.set(0, -.05, -24.6); under.visible = false; all.add(under);
    /* درجات السلالم المتحركة مجسمة */
    const SN = 27, stepI = escal.map(([a, b, dir]) => { const g = new THREE.BoxGeometry(b - a, .26, .62); const im = new THREE.InstancedMesh(g, stepM, SN); im.userData = { x: (a + b) / 2, dir }; im.frustumCulled = false; all.add(im); return im; }), M4 = new THREE.Matrix4();
    const flags = []; for (let i = 0; i < 8; i++) { const g = new THREE.PlaneGeometry(2, 1.05, 8, 1); g.translate(1, 0, 0); const m = new THREE.Mesh(g, mats.flag); m.position.set((-31.5 + i * 9) * K, 7.3, -76 * K); m.rotation.y = -.35; all.add(m); flags.push(m); }
    const drops = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(180), 3)), new THREE.PointsMaterial({ color: '#bfe6ff', size: .06, transparent: true, opacity: .8 })); drops.frustumCulled = false; all.add(drops);
    const jetG = new THREE.LatheGeometry([[.02, 0], [.05, .3], [.07, .7], [.13, 1.05], [.15, 1.25], [.09, 1.42], [0, 1.48]].map(q => new THREE.Vector2(...q)), 9), jetM = new THREE.InstancedMesh(jetG, new THREE.MeshBasicMaterial({ color: '#eef6fb', transparent: true, opacity: .62, depthWrite: false }), jets.length); jetM.frustumCulled = false; all.add(jetM); const jd = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(jets.length * 36), 3)), new THREE.PointsMaterial({ color: '#f4fbff', size: .07, transparent: true, opacity: .85 })); jd.frustumCulled = false; all.add(jd); const JS = new THREE.Vector3(), JQ = new THREE.Quaternion(), JP = new THREE.Vector3();
    /* ماء القناة: فيروزي متموج يتحرك */
    const poolT = (() => { const [c, g] = canvas(512, 512); g.fillStyle = '#2f9c98'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const x = Math.random() * 512, y = Math.random() * 512, q = 60 + Math.random() * 90; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const h = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q); h.addColorStop(0, i % 2 ? 'rgba(20,92,112,.5)' : 'rgba(126,208,184,.42)'); h.addColorStop(1, 'rgba(47,156,152,0)'); g.fillStyle = h; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2); } } g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const x = Math.random() * 512, y = Math.random() * 512, l = 14 + Math.random() * 46, b = (Math.random() - .5) * 18; g.strokeStyle = `rgba(226,255,248,${.1 + Math.random() * .3})`; g.lineWidth = 1 + Math.random() * 2; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + l / 2, y + oy + b, x + ox + l, y + oy + b * .3); g.stroke(); } } return tex(c, 1); })(), poolT2 = poolT.clone(); poolT2.needsUpdate = true;
    const poolM = new THREE.MeshBasicMaterial({ map: poolT, color: '#dcefee' }), poolN = new THREE.MeshBasicMaterial({ map: poolT2, transparent: true, opacity: .42, depthWrite: false }); for (const s of [-1, 1]) for (const [m, y] of [[poolM, .33], [poolN, .345]]) { const w = 34.9 * K, h = 2.1 * K, g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 3.4, u.getY(i) * h / 3.4); const q = new THREE.Mesh(g, m); q.rotation.x = -Math.PI / 2; q.position.set(s * 25 * K, y, -80.8 * K); all.add(q); }
    const litM = new THREE.MeshBasicMaterial({ color: '#f4f6f6' }); LM.forEach(g => all.add(new THREE.Mesh(g, litM)));
    const tickJets = t => { poolT.offset.set(t * .03, Math.sin(t * .4) * .06); poolT2.offset.set(-t * .045, t * .02); const a = jd.geometry.attributes.position; jets.forEach((j, i) => { const h = .85 + .3 * Math.sin(t * 2.1 + i * 1.3) + .1 * Math.sin(t * 13 + i * 5); jetM.setMatrixAt(i, M4.compose(JP.set(...j), JQ.setFromAxisAngle(JP.clone().set(0, 1, 0), t * 3 + i), JS.set(1 + .12 * Math.sin(t * 9 + i), h, 1 + .12 * Math.cos(t * 8 + i)))); for (let k = 0; k < 12; k++) { const q = (t * 1.05 + k * .083 + i * .31) % 1, b = k * 2.4 + i; a.setXYZ(i * 12 + k, j[0] + Math.cos(b) * q * .5, j[1] + h * 1.35 + q * .5 - q * q * (h * 1.35 + .5), j[2] + Math.sin(b) * q * .5); } }); jetM.instanceMatrix.needsUpdate = true; a.needsUpdate = true; };
    const tick = t => { tickJets(t); for (const im of stepI) { const o = im.userData; for (let i = 0; i < SN; i++) { let q = ((i + t * .92 * o.dir) % SN + SN) % SN / SN; const z = (-26.1 - q * 11.8) * K, y = UP * q + .02; M4.makeTranslation(o.x, y - .13 + .1, z); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; } for (const f of flags) { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 5 + p.getX(i) * 3 + f.position.x) * .12 * p.getX(i)); p.needsUpdate = true; }
      const d = drops.geometry.attributes.position; for (let i = 0; i < 60; i++) { const q = (t * 1.1 + i * .137) % 1, a = i * 2.4; d.setXYZ(i, -1.5 + (i % 5) * .75 + Math.cos(a) * q * .55, 1.3 + q * 1.5 - q * q * 2.4, 8.8 + Math.sin(a) * q * .55); } d.needsUpdate = true; };
    return { group: all, pool: [poolM, poolN, jetM.material, jd.material, litM], cull, mats, dyn, U, mirror, under, tick, setMirror(on) { mirror.visible = on; under.visible = !on;  } };
  }
  function bar(B, a, b, w, col = '#15181c') { a = mv(a); b = mv(b); const d = b.clone().sub(a), L = d.length(); if (L < .01) return; const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); B.geoM('paint', new THREE.BoxGeometry(w * 1.6, L, w * 1.6), new THREE.Matrix4().compose(a.clone().lerp(b, .5), q, V(1, 1, 1)), col); }

  return { K, RG, raw, uniq, make, ground, collide, blocked, roof, topAt, solids, cyls, rails, spots, wet, outline, UP, Builder, cyl, sph, lin, glass };
})();
