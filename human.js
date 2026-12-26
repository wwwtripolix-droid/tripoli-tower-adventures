/* Tripoli Tower Adventures — بشر واقعيون: تحميل النماذج، تحريك الهيكل العظمي، وتشغيل تسجيلات الحركة
   النماذج والتسجيلات من Microsoft Rocketbox (رخصة MIT، انظر people/LICENSE-Rocketbox.txt) */
const Human = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UPV = V(0, 1, 0), RX = V(1, 0, 0);
  const protos = {}, wait = {}; let clipsP, clips;
  const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const bytes = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const TL = new THREE.TextureLoader(), tex = (f, srgb) => { const t = TL.load('people/' + f); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; return t; };
  const loadClips = () => clipsP || (clipsP = script('people/clips.js').then(() => { clips = window.CLIPS; for (const k in clips) { const c = clips[k], s = new Int16Array(bytes(c.q)); c.f = new Float32Array(s.length); for (let i = 0; i < s.length; i++) c.f[i] = s[i] / 32767; } }));
  function load(key) {
    return wait[key] || (wait[key] = Promise.all([loadClips(), script(`people/${key}.js`)]).then(() => {
      const d = window.PEOPLE[key], n = d.n, g = new THREE.BufferGeometry(), un = (b, c, lo, hi) => { const s = new Uint16Array(bytes(b)), a = new Float32Array(s.length); for (let i = 0; i < s.length; i++) a[i] = lo[i % c] + s[i] / 65535 * (hi[i % c] - lo[i % c]); return a; };
      g.setAttribute('position', new THREE.BufferAttribute(un(d.p, 3, d.lo, d.hi), 3)); g.setAttribute('uv', new THREE.BufferAttribute(un(d.u, 2, d.ul, d.uh), 2));
      const nr = new Int8Array(bytes(d.nr)), nf = new Float32Array(nr.length); for (let i = 0; i < nr.length; i++) nf[i] = nr[i] / 127; g.setAttribute('normal', new THREE.BufferAttribute(nf, 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(d.j)), 4)); const w = new Uint8Array(bytes(d.w)), wf = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 4; k++) s += w[i * 4 + k]; for (let k = 0; k < 4; k++) wf[i * 4 + k] = w[i * 4 + k] / (s || 1); } g.setAttribute('skinWeight', new THREE.BufferAttribute(wf, 4));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)), 1)); g.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.7);
      const mats = d.groups.map(([a, b, kind, f, nm], i) => { g.addGroup(a, b, i); const hair = kind === 'hair', m = new THREE.MeshStandardMaterial({ map: tex(f, 1), roughness: kind === 'head' ? .58 : hair ? .5 : .86, metalness: 0, skinning: true, envMapIntensity: .75 }); if (nm) { m.normalMap = tex(nm); m.normalScale.set(.9, .9); } if (hair) { m.alphaTest = .32; m.side = THREE.DoubleSide; m.alphaToCoverage = true; } return m; });
      /* نسخة أخف للبعيدين: دمج الرؤوس المتجاورة مع بقاء الهيكل والخامة */
      const lo = new THREE.BufferGeometry(), P = g.attributes.position.array, UV = g.attributes.uv.array, I = g.index.array, rep = new Uint16Array(n), out = []; for (const a in g.attributes) lo.setAttribute(a, g.attributes[a]);
      const cell = new Map(); for (let i = 0; i < n; i++) { const c = P[i * 3 + 1] > 1.45 ? 45 : 27, h = Math.round(P[i * 3] * c) + ',' + Math.round(P[i * 3 + 1] * c) + ',' + Math.round(P[i * 3 + 2] * c) + ',' + Math.round(UV[i * 2] * 9) + ',' + Math.round(UV[i * 2 + 1] * 9); let r = cell.get(h); if (r === undefined) cell.set(h, r = i); rep[i] = r; }
      for (const G of g.groups) { const st = out.length; for (let i = G.start; i < G.start + G.count; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } lo.addGroup(st, out.length - st, G.materialIndex); } lo.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); lo.boundingSphere = g.boundingSphere;
      return protos[key] = { d, g, lo, mats };
    }));
  }
  /* محورا العضو: اتجاهه الأساسي واتجاه الثني */
  const basis = (dir, pole) => { const x = dir.clone().normalize(), z = pole.clone().addScaledVector(x, -pole.dot(x)); if (z.lengthSq() < 1e-6) z.set(x.y, x.z, x.x); z.normalize(); const y = z.clone().cross(x); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };

  function make(key) {
    const { d, g, lo, mats } = protos[key], root = new THREE.Group(), bones = [], by = {};
    d.bones.forEach(([name, par, p, q]) => { const b = new THREE.Bone(); b.name = name; b.position.fromArray(p); b.quaternion.fromArray(q); b.r0 = b.quaternion.clone(); b.mq = Q(); b.mp = V(); b.par = par < 0 ? null : bones[par]; if (b.par) b.par.add(b); bones.push(b); by[name] = b; });
    const mesh = new THREE.SkinnedMesh(g, mats); mesh.castShadow = true; mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4()); root.add(mesh);
    let isLo = false; const lod = on => { if (on !== isLo) { isLo = on; mesh.geometry = on ? lo : g; } };
    const fk = b => { if (b.par) { b.mq.copy(b.par.mq).multiply(b.quaternion); b.mp.copy(b.position).applyQuaternion(b.par.mq).add(b.par.mp); } else { b.mq.copy(b.quaternion); b.mp.copy(b.position); } };
    bones.forEach(b => { fk(b); b.rq = b.mq.clone(); b.rp = b.mp.clone(); });
    const H = { root, mesh, bones, by, key, lod }, limb = {}, inv = Q();
    for (const s of ['R', 'L']) {
      const sg = s === 'L' ? 1 : -1, P = n => by[s + ' ' + n], dir = (a, b) => b.rp.clone().sub(a.rp).normalize(), th = P('Thigh'), ca = P('Calf'), ft = P('Foot'), ua = P('UpperArm'), fa = P('Forearm'), ha = P('Hand'), hd = dir(fa, ha), palm = V(-sg * Math.abs(hd.y), -Math.abs(hd.x), 0);
      limb[s] = { th, ca, ft, ua, fa, ha, toe: P('Toe0'), cl: P('Clavicle'), l1: th.rp.distanceTo(ca.rp), l2: ca.rp.distanceTo(ft.rp), a1: ua.rp.distanceTo(fa.rp), a2: fa.rp.distanceTo(ha.rp), bt: basis(dir(th, ca), V(0, 0, 1)).invert(), bc: basis(dir(ca, ft), V(0, 0, 1)).invert(), bu: basis(dir(ua, fa), V(0, 0, -1)).invert(), bf: basis(hd, V(0, 0, -1)).invert(), bh: basis(hd, palm).invert(), ah: ft.rp.y, fing: [] };
      const ax = hd.clone().cross(palm).normalize(); for (const b of bones) { const m = b.name.match(new RegExp('^' + s + ' Finger(\\d)(\\d?)$')); if (m) limb[s].fing.push({ b, ax: ax.clone().applyQuaternion(b.rq.clone().invert()), k: m[1] === '0' ? .28 : m[2] ? 1.05 : .8 }); }
    }
    /* نظارة طبية تُركَّب على عظمة الرأس حسب موضع العينين */
    H.glasses = (tint = '#1b1a1c') => { const [r, l] = d.eye.map(e => V(...e)), hb = by.Head, G = new THREE.Group(), fr = new THREE.MeshStandardMaterial({ color: tint, roughness: .3, metalness: .4 }), gl = new THREE.MeshStandardMaterial({ color: '#cfe4f2', roughness: .04, metalness: .3, transparent: true, opacity: .2, depthWrite: false }), add = (g, m, x, y, z, rx = 0, ry = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); G.add(q); return q; }, cy = (r.y + l.y) / 2 - .003, zf = (r.z + l.z) / 2 + .031, w = .0265;
      for (const e of [r, l]) { const sg = Math.sign(e.x), sh = new THREE.Shape(), rr = .011, h = .0185, W = w; sh.moveTo(-W + rr, -h); sh.lineTo(W - rr, -h); sh.quadraticCurveTo(W, -h, W, -h + rr); sh.lineTo(W, h - rr); sh.quadraticCurveTo(W, h, W - rr, h); sh.lineTo(-W + rr, h); sh.quadraticCurveTo(-W, h, -W, h - rr); sh.lineTo(-W, -h + rr); sh.quadraticCurveTo(-W, -h, -W + rr, -h); const pts = sh.getPoints(8).map(p => V(p.x, p.y, 0)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, -1), true, 'catmullrom', .1), 48, .0021, 7, true), fr, e.x * 1.02, cy, zf, -.06, sg * .1); add(new THREE.ShapeGeometry(sh), gl, e.x * 1.02, cy, zf, -.06, sg * .1); const x0 = Math.abs(e.x) * 1.02 + w, tl = .105, tp = add(new THREE.BoxGeometry(.0028, .0052, tl), fr, sg * (x0 + .0035), cy + .008, zf - tl / 2 - .002, .03, sg * -.04); }
      const br = add(new THREE.TorusGeometry(.0095, .0019, 6, 12, Math.PI), fr, (r.x + l.x) / 2, cy + .002, zf + .001); br.scale.y = .6; const inv0 = new THREE.Matrix4().compose(hb.rp, hb.rq, V(1, 1, 1)).invert(); G.applyMatrix4(inv0); hb.add(G); return G; };
    const setM = (b, q, k) => { const l = inv.copy(b.par ? b.par.mq : Q()).invert().multiply(q); if (k < 1) b.quaternion.slerp(l, k); else b.quaternion.copy(l); fk(b); };
    const ik = (a, target, l1, l2, pole) => { const v = target.clone().sub(a); let L = v.length(); v.normalize(); L = Math.max(.12, Math.min(L, (l1 + l2) * .997)); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(v, -pole.dot(v)).normalize(), kn = a.clone().addScaledVector(v, x).addScaledVector(p, h), e = a.clone().addScaledVector(v, L); return [kn.clone().sub(a), e.sub(kn), p]; };
    const yx = (y, x, z = 0) => Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
    const TZ = { Root: 1, Pelvis: 1, Spine: .92, Spine1: .74, Spine2: .5, Neck: .24, Head: .08 }, tzq = Q(), ZA = V(0, 0, 1);
    /* وضعية الركوب بالحركة العكسية */
    H.ride = (o, dt) => {
      const kA = 1 - Math.exp(-dt * (o.fast ? 26 : 34)), kL = 1 - Math.exp(-dt * 45), kS = 1 - Math.exp(-dt * 26), ty = o.twist === undefined ? o.yaw : o.twist, sp = { Root: yx(o.yaw, o.lean * .3, o.roll), Pelvis: yx(o.yaw, o.lean * .3, o.roll), Spine: yx(o.yaw, o.lean * .45, o.roll), Spine1: yx(o.yaw * .55 + ty * .45, o.lean * .75, o.roll * .6), Spine2: yx(ty, o.lean * 1.05 + (o.breath || 0), o.roll * .3), Neck: yx(ty * .7 + o.look * .3, o.lean * .8, 0), Head: yx(o.look, o.lean * .18 + (o.nod || 0), 0) }; if (o.tz) for (const k in TZ) sp[k].premultiply(tzq.setFromAxisAngle(ZA, o.tz * TZ[k]));
      by.Root.position.copy(o.hip);
      for (const b of bones) {
        const n = b.name; if (sp[n]) { setM(b, sp[n].multiply(b.rq), n === 'Root' ? 1 : kS); continue; }
        const s = n[0], L = limb[s], i = s === 'R' ? 0 : 1; if (!L || n[1] !== ' ') { b.quaternion.copy(b.r0); fk(b); continue; }
        if (b === L.th) { b.quaternion.copy(b.quaternion); fk(b); const t = o.feet[i].clone(); t.y += L.ah - .082; const r = ik(b.mp, t, L.l1, L.l2, o.poles ? o.poles[i] : o.pole); L.r = r; setM(b, basis(r[0], r[2]).multiply(L.bt).multiply(b.rq), kL); }
        else if (b === L.ca) setM(b, basis(L.r[1], L.r[2]).multiply(L.bc).multiply(b.rq), kL);
        else if (b === L.ft) setM(b, yx(o.footYaw[i], (o.footPitch || [0, 0])[i]).multiply(b.rq), kL);
        else if (b === L.cl) { const up = Math.max(0, o.hands[i].y - 1.35) * .5, sg = s === 'L' ? 1 : -1; setM(b, yx(ty, o.lean * .95).multiply(Q().setFromAxisAngle(V(0, 0, 1), sg * up)).multiply(b.rq), kS); }
        else if (b === L.ua) { fk(b); const r = ik(b.mp, o.hands[i], L.a1, L.a2, o.apoles ? o.apoles[i] : o.apole); L.q = r; setM(b, basis(r[0], r[2]).multiply(L.bu).multiply(b.rq), o.grip ? 1 : kA); }
        else if (b === L.fa) setM(b, basis(L.q[1], L.q[2]).multiply(L.bf).multiply(b.rq), o.grip ? 1 : kA);
        else if (b === L.ha) { if (o.grip) setM(b, basis(o.gdir || V(0, -.25, 1), o.gpalm || V(0, -1, -.25)).multiply(L.bh).multiply(b.rq), 1); else { b.quaternion.slerp(b.r0, kA); fk(b); } }
        else { b.quaternion.copy(b.r0); }
      }
      const cu = o.grip ? 1.12 : o.fist === undefined ? .34 : .16 + o.fist; for (const s in limb) for (const f of limb[s].fing) f.b.quaternion.copy(f.b.r0).multiply(inv.setFromAxisAngle(f.ax, cu * f.k));
    };
    /* تسجيلات الحركة مع مزج بين حركتين */
    const qa = Q(), qb = Q(), cur = { a: null, ta: 0, b: null, tb: 0, w: 1 };
    const samp = (c, t, i, out) => { const f = (t / c.d % 1) * c.n, k = f | 0, m = c.b.length * 4, u = k * m + i * 4, v = ((k + 1) % c.n) * m + i * 4; out.set(c.f[u], c.f[u + 1], c.f[u + 2], c.f[u + 3]); qb.set(c.f[v], c.f[v + 1], c.f[v + 2], c.f[v + 3]); return out.slerp(qb, f - k); };
    const py = (c, t) => { const f = (t / c.d % 1) * c.n, k = f | 0, a = c.p[k], b = c.p[(k + 1) % c.n], u = f - k; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
    const rootY = by.Root.position.y, q1 = Q(), q2 = Q();
    H.play = (name, dt, rate = 1, look) => {
      if (cur.a !== name) { cur.b = cur.a; cur.tb = cur.ta; cur.a = name; cur.ta = name === 'wave' ? 0 : Math.random() * clips[name].d; cur.w = cur.b ? 0 : 1; } cur.ta += dt * rate; cur.w = Math.min(1, cur.w + dt * 3.5); const A = clips[cur.a], Bc = cur.w < 1 ? clips[cur.b] : null;
      A.b.forEach((n, i) => { const b = by[n]; if (!b) return; samp(A, cur.ta, i, q1); if (Bc) { samp(Bc, cur.tb, i, q2); q1.copy(q2.slerp(q1, cur.w)); } b.quaternion.copy(q1); });
      const p = py(A, cur.ta), y0 = A.p[0][1]; by.Root.position.set(p[0], rootY + p[1] - (name === 'run' ? .895 : y0 > .905 ? .917 : .896), 0); if (look) by.Head.quaternion.multiply(qa.setFromAxisAngle(RX, look));
    };
    return H;
  }
  return { load, make, loadClips, protos };
})();
