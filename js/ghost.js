/* =========================================================
   AAKHRI CHAI - HOW SHE LOOKS
   The woman in the red shawl: her body comes from assets/savitri_ghost.js, and this
   file dresses it: a heavy torn shawl (a sheet of points that bends with her head,
   sways, and folds over her lap when she sits), wet hair hanging over her face,
   long bony hands, a face lost in the dark... and, for one moment, the dead face.
   Everything is made once while the title screen is up. Nothing is built mid-game.
     p.look.roll    her head tipped to one side (radians)
     p.look.red     two red eyes (the window)
     p.look.dead    the dead face, p.look.jaw 0..1 how far the mouth hangs open
     p.look.wind    how much the cloth moves
   ========================================================= */
"use strict";

const Ghost = {
  rim: { value: 0.45 },            // the thin cold light on her edges (one number for all her materials)
  G: null,

  /* small repeatable random numbers, so she looks the same every time */
  h(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); },
  sm(x, a, b) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); },

  // a cold edge light, added inside the material: it costs almost nothing (no extra lamp in the scene)
  edge(m, extra = "") {
    m.onBeforeCompile = (s) => {
      s.uniforms.uRim = Ghost.rim;
      s.fragmentShader = "uniform float uRim;\n" + s.fragmentShader.replace("#include <output_fragment>",
        `{ vec3 vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, vd), 0.0, 1.0), 3.0);
           float side = smoothstep(-0.25, 0.9, dot(normal, normalize(vec3(0.85, 0.45, -0.25))));
           ${extra} outgoingLight += vec3(0.20, 0.26, 0.40) * fr * side * uRim; }
         #include <output_fragment>`);
    };
    m.customProgramCacheKey = () => "ghostEdge" + extra.length;
    return m;
  },

  cloth() {
    const h = this.h, N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d");
    let q = 0; const r = () => h(++q * 1.37);
    x.fillStyle = "#7d1013"; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "30,2,4" : "150,28,28"},${r() * 0.12})`; x.fillRect(r() * N, r() * N, 1 + r() * 2, 8 + r() * 60); }
    for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(20,2,2,${r() * 0.14})`; x.fillRect(r() * N, r() * N, 6 + r() * 50, 1); }
    for (let i = 0; i < 70; i++) { const X = r() * N, Y = 300 + r() * 724, R = 20 + r() * 120, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, "rgba(22,10,6,.42)"); g.addColorStop(1, "rgba(22,10,6,0)"); x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); }
    const g = x.createLinearGradient(0, 520, 0, N); g.addColorStop(0, "rgba(16,9,5,0)"); g.addColorStop(1, "rgba(16,9,5,.88)"); x.fillStyle = g; x.fillRect(0, 0, N, N);   // (mud, from the hem up)
    x.globalCompositeOperation = "destination-out";                      // the torn hem, and holes
    x.beginPath(); x.moveTo(0, N);
    for (let i = 0; i <= 128; i++) { const n = h(i % 128) * 0.5 + h(Math.floor((i % 128) / 5) + 90) * 0.5; x.lineTo(i * 8, N - n * 150 - (h((i % 128) + 300) > 0.9 ? 90 : 0)); }
    x.lineTo(N, N); x.fill();
    for (let i = 0; i < 16; i++) { x.beginPath(); x.ellipse(r() * N, 760 + r() * 180, 3 + r() * 8, 8 + r() * 34, r() * 0.5, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  },
  wrinkles() {
    const h = this.h, N = 512, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d");
    let q = 9000; const r = () => h(++q * 1.37);
    x.fillStyle = "#808080"; x.fillRect(0, 0, N, N); x.lineCap = "round";
    for (let i = 0; i < 260; i++) {
      const X = r() * N, top = r() < 0.45, Y = top ? r() * 165 : r() * N, L = 40 + r() * (top ? 80 : 210), w = 2 + r() * (top ? 8 : 13), d = r() < 0.5, dx = (r() - 0.5) * (top ? 130 : 45);
      [1, 0.55, 0.25].forEach((k) => { x.strokeStyle = d ? "rgba(20,20,20,.1)" : "rgba(235,235,235,.1)"; x.lineWidth = w * k; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + dx * 0.2, Y + L * 0.3, X + dx * 0.9, Y + L * 0.6, X + dx, Y + L); x.stroke(); });
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.flipY = false; return t;
  },

  /* ---------- the bony hands: one mesh per hand, each finger bone moves its own piece ---------- */
  hand(p, side) {
    const k = side === "L" ? 1 : -1, wrist = p.bones["wrist." + side], H = new THREE.Group(), fingers = [], bones = [], parts = [];
    const grey = [0.268, 0.275, 0.264], dark = [0.012, 0.01, 0.008];
    const root = new THREE.Bone(); H.add(root); bones.push(root);
    const piece = (geo, bi, mx, col) => parts.push([geo.index ? geo.toNonIndexed() : geo, bi, mx, col]);
    const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(sx, sy, sz));
    piece(new THREE.SphereGeometry(1, 12, 8), 0, M(0, -0.05, 0, 0.034, 0.052, 0.017), grey);
    piece(new THREE.CylinderGeometry(0.019, 0.022, 0.09, 8), 0, M(0, 0.03, 0), grey);
    [-0.027, -0.010, 0.008, 0.025, 0.034].forEach((x, i) => {
      const th = i === 4, seg = th ? [0.05, 0.045] : [0.06 + 0.012 * (i === 1 || i === 2), 0.05, 0.045];
      let par = root, X = x, y = th ? -0.03 : -0.095, wx = 0, wy = 0; const js = [];
      seg.forEach((L, j) => {
        const b = new THREE.Bone(); b.position.set(X, y, 0); par.add(b); bones.push(b); const bi = bones.length - 1;
        wx += X; wy += y; const rad = 0.0088 - 0.0017 * j;
        piece(new THREE.CylinderGeometry(rad, rad * 0.82, L, 7), bi, M(wx, wy - L / 2, 0), grey);
        piece(new THREE.SphereGeometry(rad * 1.16, 7, 5), bi, M(wx, wy, 0), grey);
        if (j === seg.length - 1) piece(new THREE.ConeGeometry(0.0062, 0.034, 6), bi, M(wx, wy - L - 0.013, 0, 1, 1, 1, Math.PI), dark);
        par = b; X = 0; y = -L; js.push(b);
      });
      fingers.push({ js, spread: th ? 1.0 : (x / 0.03) * 0.22, i });
    });
    let n = 0; parts.forEach(([g]) => (n += g.attributes.position.count));
    const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3), SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let o = 0;
    parts.forEach(([g, bi, m, col]) => { nm.getNormalMatrix(m); for (let i = 0; i < g.attributes.position.count; i++, o++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); P.set([v.x, v.y, v.z], o * 3);
      v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize(); Nn.set([v.x, v.y, v.z], o * 3);
      C.set(col, o * 3); SI[o * 4] = bi; SW[o * 4] = 1; } });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(Nn, 3)); geo.setAttribute("color", new THREE.BufferAttribute(C, 3));
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
    const mesh = new THREE.SkinnedMesh(geo, this.handMat = this.handMat || this.edge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x060606 })));
    mesh.castShadow = true; mesh.frustumCulled = false; H.add(mesh); H.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones));
    // the fingers carry on along the forearm; the palm faces her body, the thumb is in front
    const Y = p.armRest[side].fore.clone().negate(), Z = new THREE.Vector3(-k, 0, 0.3); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z);
    H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); H.scale.x = k; H.userData.q0 = H.quaternion.clone();
    wrist.add(H);
    H.userData.curl = (c, T) => fingers.forEach((f) => f.js.forEach((b, j) => { b.rotation.x = -(c * (j ? 1.05 : 0.55) + 0.05 * Math.sin(T * 1.9 + f.i * 1.7 + j)); if (j === 0) b.rotation.z = f.spread * (1 - 0.5 * c); }));
    return H;
  },

  /* ---------- dressing her ---------- */
  dress(p) {
    const h = this.h, sm = this.sm, G = (this.G = { p }), kinds = {};
    p.root.children.slice().forEach((o) => {
      if (!o.isMesh) return;
      const k = o.userData.kind;
      if (!k || k === "shawl" || k === "hair") { p.root.remove(o); return; }          // (her old hood, hair and the cartoon outlines are not needed)
      kinds[k] = o;
    });
    p.meshes = p.meshes.filter((m) => m.parent);
    const std = (o, col, ex) => { const m = o.material; o.material = this.edge(new THREE.MeshStandardMaterial(Object.assign({ map: m.map || null, vertexColors: m.vertexColors, color: col, roughness: 0.85, side: THREE.DoubleSide }, ex))); };
    if (kinds.cloth) std(kinds.cloth, 0x100e0d);
    if (kinds.saree) std(kinds.saree, 0x0e0807, { map: null, vertexColors: false });
    if (kinds.eyes) {
      G.eyes = kinds.eyes;
      const g = (kinds.eyes.geometry = kinds.eyes.geometry.clone()), A = g.attributes.position; for (let i = 0; i < A.count; i++) A.setZ(i, A.getZ(i) - 0.009);   // (sunk a little into her head)
      kinds.eyes.material = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.22, emissive: 0x15110d });
    }
    /* the dead face: her own head, sockets sunken, blotched and grey. A second skin, hidden until it's needed. */
    const skin = kinds.skin, dg = skin.geometry.clone(), A = dg.attributes.position, N = A.count, col = new Float32Array(N * 3), mY = 1.397;
    dg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    for (let i = 0; i < N; i++) {
      const x = A.array[i * 3], y = A.array[i * 3 + 1], z = A.array[i * 3 + 2]; let c = [0.62, 0.63, 0.60];
      if (y > 1.31 && z > 0) {
        const ax = Math.abs(x), de = Math.hypot((ax - 0.031) / 1.15, (y - 1.466) / 0.95), s = 1 - sm(de, 0.012, 0.036), ch = 1 - sm(Math.hypot((ax - 0.045) / 0.8, (y - 1.412) / 1.3), 0, 0.03);
        const vein = Math.pow(Math.abs(Math.sin(x * 210 + Math.sin(y * 160) * 2.2) * Math.sin(y * 150 + x * 90)), 9) * 0.5;
        const lip = z > 0.07 ? 1 - sm(Math.hypot((y - mY) / 0.9, Math.max(0, ax - 0.02) * 0.8), 0.0135, 0.024) : 0;
        c = c.map((q) => q * (1 - 0.985 * s) * (1 - 0.55 * ch) * (1 - vein) * (1 - 0.99 * lip));
      }
      if (y < 1.33) { const d = 0.16 + 0.84 * sm(y, 1.25, 1.33); c = c.map((q) => q * d); }              // (only the face is pale)
      col.set(c, i * 3);
    }
    dg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    // (everything on it that isn't well lit drops to pure black: the sockets and the open mouth are holes)
    const dead = (G.dead = new THREE.SkinnedMesh(dg, this.edge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }),
      "float lum = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); outgoingLight *= mix(0.03, 1.0, smoothstep(0.07, 0.34, lum)); fr *= 0.4;")));
    dead.bind(skin.skeleton, skin.bindMatrix); dead.frustumCulled = false; dead.visible = false; p.root.add(dead);
    G.jawBase = A.array.slice(); G.jaw = -1; this.setJaw(0);
    skin.material = this.edge(new THREE.MeshLambertMaterial({ color: 0x010101 })); G.skin = skin;      // otherwise: her skin is only darkness

    /* the shawl: rows from the top of her head down to the torn hem  [height, half-width, half-depth, centre, gap at the front] */
    const ROWS = [[1.652, 0, 0, .03, 0], [1.642, .045, .055, .032, 0], [1.62, .082, .098, .036, 0], [1.585, .112, .138, .046, 0], [1.55, .127, .162, .056, 0], [1.534, .130, .169, .058, 0], [1.529, .131, .171, .058, .105], [1.51, .134, .176, .060, .165], [1.48, .136, .176, .056, .215], [1.43, .137, .165, .044, .24], [1.38, .138, .152, .03, .225], [1.33, .148, .148, .016, .18], [1.28, .180, .156, .012, .12], [1.23, .230, .170, .012, .06], [1.15, .264, .192, .02, .025], [1.02, .284, .214, .03, .015], [.86, .298, .232, .032, .02], [.70, .312, .246, .028, .03], [.54, .328, .262, .02, .045], [.36, .348, .28, .012, .07]];
    const NV = (G.NV = 56), NU = (G.NU = 80), W = NU + 1, cnt = (NV + 1) * W;
    const B = (G.B = new Float32Array(cnt * 3)), F = (G.F = new Float32Array(cnt)), uv = new Float32Array(cnt * 2), idx = []; G.rowK = []; G.rowL = [];
    let q = 0, r = 0, n = 0;
    for (let j = 0; j <= NV; j++) {
      const v = Math.pow(j / NV, 0.92), f = v * (ROWS.length - 1), i0 = Math.min(ROWS.length - 2, Math.floor(f)), kk = f - i0, [y, rx, rz, cz, gap] = ROWS[i0].map((a, m) => a + (ROWS[i0 + 1][m] - a) * kk);
      G.rowK.push(sm(y, 1.27, 1.42)); G.rowL.push(sm(1.25 - y, 0, 0.8));
      for (let i = 0; i <= NU; i++) {
        const u = (i / NU) * 2 - 1, th = Math.PI * u * (1 - gap), low = sm(1.32 - y, 0, 0.7), a = 0.0065 + 0.0315 * low;
        const fold = Math.sin(th * 6.3 + 1.1 + y * 1.6) * 0.55 + Math.abs(Math.sin(th * 4.6 + 2.3 - y * 0.9)) * 0.6 + Math.sin(th * 14 + y * 5) * 0.22 - 0.2;
        const brow = sm(y, 1.44, 1.52) * sm(1.60 - y, 0, 0.05) * Math.max(0, -Math.cos(th)) ** 3 * 0.035;               // (the edge hangs forward over her face)
        const R = a * fold + (1 - low) * 0.0024 * Math.sin(y * 78 + Math.sin(th * 2.1) * 2.4 + th * 1.7) * sm(1.64 - y, 0, 0.05);
        B[q] = (rx + R) * Math.sin(th); B[q + 1] = y - 0.012 * low * Math.sin(th * 5 + 1) - brow * 0.6; B[q + 2] = cz - (rz + R) * Math.cos(th) + brow; q += 3;
        F[n++] = sm(-Math.cos(th), -0.35, 0.45);                                                                     // (1 = front, 0 = back: for sitting)
        uv[r++] = u + 1; uv[r++] = v;
      }
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, c = a + W; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cnt * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(cnt * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const tex = this.cloth(), sh = (G.shawl = new THREE.Mesh(g, this.edge(new THREE.MeshStandardMaterial({ map: tex, bumpMap: this.wrinkles(), bumpScale: 0.018, alphaTest: 0.5, roughness: 1, emissive: 0x030000, side: THREE.DoubleSide }))));
    sh.castShadow = true; sh.frustumCulled = false; sh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); p.root.add(sh);

    /* wet black hair hanging in front of her face: thin ribbons */
    const NS = 170, SEG = (G.SEG = 8), HI = []; G.hs = [];
    for (let s = 0; s < NS; s++) { const a = h(s) * 2 - 1, b = s * (SEG + 1) * 2; G.hs.push({ x0: a * .085, z0: .165 - .055 * a * a + h(s + 50) * .02, y0: 1.555 - .03 * a * a, y1: 1.06 + h(s + 99) * .26 - Math.abs(a) * .06, w: .0011 + h(s + 7) * .0022, ph: h(s + 13) * 6, a }); for (let k = 0; k < SEG; k++) { const o = b + k * 2; HI.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
    const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NS * (SEG + 1) * 6), 3)); hg.setIndex(HI);
    const hair = (G.hair = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }))); hair.frustumCulled = false; p.root.add(hair);
    // under the hair: nothing. Just black.
    const vo = (G.none = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }))); vo.scale.set(.098, .135, .115); p.root.add(vo);
    // two red eyes (only at the window)
    const gl = canvasTexture(64, 64, (c, w, H) => { const gr = c.createRadialGradient(w / 2, H / 2, 0, w / 2, H / 2, w / 2); gr.addColorStop(0, "rgba(255,120,90,1)"); gr.addColorStop(0.25, "rgba(230,30,10,.65)"); gr.addColorStop(1, "rgba(120,0,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, H); });
    G.red = [-.031, .031].map((x) => { const o = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(.12, .062, 1); s.raycast = () => {};
      const e = new THREE.Mesh(new THREE.SphereGeometry(.0105, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff5a3a, fog: false })); o.add(s, e); o.userData.x = x; o.visible = false; p.root.add(o); return o; });

    Object.keys(p.bones).forEach((b) => { if (/^finger/.test(b)) p.bones[b].scale.setScalar(0.01); });                 // (the bony hands replace the small cartoon ones)
    G.hand = { L: this.hand(p, "L"), R: this.hand(p, "R") };
    p.look = { roll: 0, red: false, dead: false, jaw: 0, wind: 0.6, curl: null };
    p.after = (dt) => this.update(dt);
    G.T = 0; this.update(0);
    return p;
  },

  // back to normal: called whenever she comes into a scene
  reset(p) { Object.assign(p.look, { roll: 0, red: false, dead: false, jaw: 0, wind: 0.6, curl: null }); ["L", "R"].forEach((s) => this.G.hand[s].quaternion.copy(this.G.hand[s].userData.q0)); p.lookPitch = 0.4; p.lookYaw = 0; p.sip = 0; },

  setJaw(o) {
    const G = this.G; if (Math.abs(o - G.jaw) < 0.03) return; G.jaw = o;
    const sm = this.sm, A = G.dead.geometry.attributes.position, B = G.jawBase, mY = 1.397;
    for (let i = 0; i < A.count; i++) {
      let x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2];
      if (y > 1.30 && z > -0.02) {
        const ax = Math.abs(x), s = 1 - sm(Math.hypot(ax - .031, y - 1.466), .008, .03), ch = 1 - sm(Math.hypot(ax - .047, y - 1.41), 0, .03);
        z -= s * .02 + ch * .009; x -= Math.sign(x) * ch * .005;                                                         // sunken sockets and cheeks
        if (y < mY) { const f = sm(z, .02, .10) * (1 - sm(1.345 - y, 0, .05) * .55); y -= o * .075 * f * (1 - sm(ax, .02, .06) * .45); z -= o * .022 * f; x *= 1 - o * .10 * f; }   // the jaw drops: far too far
      }
      A.array[i * 3] = x; A.array[i * 3 + 1] = y; A.array[i * 3 + 2] = z;
    }
    A.needsUpdate = true; G.dead.geometry.computeVertexNormals();
  },

  /* ---------- every frame she is on screen (called at the end of People.pose) ---------- */
  e: new THREE.Euler(), qt: new THREE.Quaternion(), m4: new THREE.Matrix4(),
  update(dt) {
    const G = this.G, p = G.p, L = p.look, sm = this.sm; if (!p.root.visible && dt) return;
    const T = (G.T += dt), hb = p.bones.head;
    hb.rotation.z += L.roll;
    const pitch = hb.rotation.x * 1.2, yaw = hb.rotation.y, roll = hb.rotation.z, lean = p.bones.spine03.rotation.x;
    const drop = p.bones.root.position.y - (p.bones.root.userData.y0 ?? p.bones.root.position.y), sit = p.sit ? Math.min(1, (p.sitDrop || 0) / 0.4) : 0, w = p.blend || 0;
    G.lift = 1 - sm(Math.abs(pitch), 0.12, 0.34);                                       // (head up: her hair falls apart a little and the dark under it opens)
    const part = L.dead ? 1.1 : 0.85 * G.lift, wind = L.wind + 0.5 * w, E = this.m4.elements, PY = 1.32;
    const rot = (k) => { this.e.set(pitch * k, yaw * k, roll * k); this.m4.makeRotationFromQuaternion(this.qt.setFromEuler(this.e)); };
    // ---- shawl ----
    const B = G.B, F = G.F, P = G.shawl.geometry.attributes.position.array, W = G.NU + 1, SH = 0.93;
    let q = 0, n = 0;
    for (let j = 0; j <= G.NV; j++) {
      const k = G.rowK[j], low = G.rowL[j]; if (k > 0) rot(k);
      for (let i = 0; i < W; i++, q += 3, n++) {
        let x = B[q], y = B[q + 1], z = B[q + 2];
        if (k > 0) { const dy = y - PY, X = E[0] * x + E[4] * dy + E[8] * z, Y = E[1] * x + E[5] * dy + E[9] * z, Z = E[2] * x + E[6] * dy + E[10] * z; x = X; y = Y + PY; z = Z; }
        if (low > 0) { const a = x * 7 + z * 5, s = wind * low; x += s * 0.045 * Math.sin(T * 1.7 + a * 0.5 + y * 3); z += s * (0.05 * Math.sin(T * 1.3 + a * 0.4 + y * 4) + 0.02 * Math.sin(T * 3.7 + a)); }
        if (sit > 0 && y < SH) {                                                              // sitting: over her lap and down in front; gathered on the seat behind
          const d = SH - y, f = F[n], out = Math.max(0, 0.47 - z), yf = d < out ? SH + 0.05 - d * 0.1 : SH + 0.03 - (d - out), zf = z + Math.min(d, out), yb = SH - d * 0.22, zb = z - d * 0.05;
          y += (yb + (yf - yb) * f - y) * sit; z += (zb + (zf - zb) * f - z) * sit;
        }
        if (lean && y > 1.05) { z += lean * (y - 1.05); }
        P[q] = x; P[q + 1] = y + drop; P[q + 2] = z;
      }
    }
    G.shawl.geometry.attributes.position.needsUpdate = true; this.normals(P, G.shawl.geometry.attributes.normal.array, W, G.NV); G.shawl.geometry.attributes.normal.needsUpdate = true;
    // ---- hair ----
    rot(1);
    const Hp = G.hair.geometry.attributes.position.array, SEG = G.SEG; let o = 0;
    for (const S of G.hs) {
      let rx = 0, ry = 0, rz = 0; const c = part * (1 - sm(Math.abs(S.a), .35, .95)), sg = S.a < 0 ? -1 : 1;
      for (let k = 0; k <= SEG; k++) {
        const f = k / SEG, x0 = S.x0 * (1 + .25 * f) + Math.sin(f * 7 + S.ph) * .006, dy = S.y0 + (S.y1 - S.y0) * f - PY, bulge = Math.sin(Math.min(1, f * 2.2) * Math.PI / 2) * .03, z0 = S.z0 + bulge - .03 * f;
        let x = E[0] * x0 + E[4] * dy + E[8] * z0, y = E[1] * x0 + E[5] * dy + E[9] * z0 + PY, z = E[2] * x0 + E[6] * dy + E[10] * z0;
        if (k === 0) { rx = x; ry = y; rz = z; }
        const hang = sm(f, .25, 1) * .75;                                                      // the loose part hangs straight down under its own weight
        x += (rx + (x0 - S.x0) - x) * hang; y += (ry + (S.y1 - S.y0) * f - y) * hang; z += (rz + bulge - .02 * f - z) * hang;
        x += wind * f * f * .02 * Math.sin(T * 2.1 + S.ph); z += wind * f * f * .02 * Math.sin(T * 1.6 + S.ph * 2) + lean * Math.max(0, y - 1.05);
        if (k > 0 && c > 0) { x += sg * c * .062 * sm(f, 0, .18); z -= c * .02; }
        const wd = S.w * (1 - .7 * f); y += drop;
        Hp[o] = x - wd; Hp[o + 1] = y; Hp[o + 2] = z; Hp[o + 3] = x + wd; Hp[o + 4] = y; Hp[o + 5] = z + .001; o += 6;
      }
    }
    G.hair.geometry.attributes.position.needsUpdate = true;
    // ---- the dark under the shawl, her eyes, her hands ----
    const put = (obj, x, y, z) => { const dy = y - PY; obj.position.set(E[0] * x + E[4] * dy + E[8] * z, E[1] * x + E[5] * dy + E[9] * z + PY + drop, E[2] * x + E[6] * dy + E[10] * z + lean * (y - 1.05)); };
    G.none.visible = !L.dead && !(G.lift > 0.6); put(G.none, 0, 1.455, .055); G.none.rotation.set(pitch, yaw, roll);
    if (L.red) G.none.visible = true;
    G.red.forEach((r) => { r.visible = !!L.red; if (L.red) put(r, r.userData.x, 1.474, .182); });
    if (G.dead.visible !== !!L.dead) { G.dead.visible = !!L.dead; G.skin.visible = !L.dead; if (G.eyes) G.eyes.visible = !L.dead; }
    if (L.dead) this.setJaw(L.jaw);
    ["L", "R"].forEach((s) => { const F_ = p.fingers[s]; G.hand[s].userData.curl(L.curl != null ? L.curl : F_ ? Math.max(0.22, F_.cur || 0) : 0.25, T); });
  },
  // smooth normals of the cloth grid (from each point's neighbours: quicker than going over every triangle)
  normals(P, Nn, W, NV) {
    for (let j = 0, q = 0; j <= NV; j++) { const up = j ? -W * 3 : 0, dn = j < NV ? W * 3 : 0; for (let i = 0; i < W; i++, q += 3) {
      const l = i ? -3 : 0, r = i < W - 1 ? 3 : 0;
      const ax = P[q + r] - P[q + l], ay = P[q + r + 1] - P[q + l + 1], az = P[q + r + 2] - P[q + l + 2], bx = P[q + dn] - P[q + up], by = P[q + dn + 1] - P[q + up + 1], bz = P[q + dn + 2] - P[q + up + 2];
      const nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax, d = Math.hypot(nx, ny, nz);
      if (d > 1e-9) { Nn[q] = nx / d; Nn[q + 1] = ny / d; Nn[q + 2] = nz / d; } else { Nn[q] = 0; Nn[q + 1] = 1; Nn[q + 2] = 0; }
    } }
  },
};
