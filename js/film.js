/* =========================================================
   AAKHRI CHAI - THE NIGHT LOOK
   At night the finished picture goes through one small last step before you see it, the way a film is
   colour graded: blacks a little deeper, everything drained of colour except reds and flames, a soft
   glow round bright things, dark corners, film grain. By day it does nothing (and costs nothing).
   Also here: the living flame inside every lantern, and the low fog that drifts at night.
   On a slow computer Game.watchSpeed() lowers it by itself: level 2 full, 1 without the glow and fog, 0 off.
   ========================================================= */
"use strict";

const Film = {
  level: 2, k: 0, t: 0, off: false, gain: 1,      // (gain: a scene seen through dark glass can ask for a brighter picture)

  init() {
    const R = World.renderer;
    if (!R.capabilities.isWebGL2) this.level = Math.min(this.level, 1);
    this.uni = { tex: { value: null }, k: { value: 0 }, glow: { value: 1 }, gain: { value: 1 }, t: { value: 0 }, size: { value: new THREE.Vector2(1, 1) } };
    this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, toneMapped: false, uniforms: this.uni,
      vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D tex; uniform float k, glow, t, gain; uniform vec2 size; varying vec2 v;
        float rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        void main() {
          vec3 o = texture2D(tex, v).rgb, c = o * gain;
          if (glow > 0.0) {                       // the glow: small, already blurred copies of the picture (its mipmaps), only their bright part
            vec2 a = 14.0 / size, b = 46.0 / size; vec3 g = vec3(0.0);
            for (int i = 0; i < 6; i++) { float an = float(i) * 1.0472; vec2 d = vec2(cos(an), sin(an));
              g += max(textureLod(tex, v + d * a, 3.5).rgb - 0.34, 0.0) * 0.45 + max(textureLod(tex, v + d.yx * b, 5.0).rgb - 0.30, 0.0) * 0.75; }
            c += g / 6.0 * vec3(1.15, 0.80, 0.55) * glow;
          }
          float y = dot(c, vec3(0.299, 0.587, 0.114));
          float warm = max(clamp((c.r - c.b) * 4.2, 0.0, 1.0), smoothstep(0.45, 0.8, (c.r - max(c.g, c.b)) / (c.r + 0.02)));      // (even a dim red stays red)
          c = mix(vec3(y), c, mix(0.72, 1.06, warm));
          vec2 q = v * 2.0 - 1.0; float d = sqrt(q.x * q.x * 0.8 + q.y * q.y * 0.55);
          c *= 1.0 - 0.55 * pow(clamp(d - 0.35, 0.0, 1.0), 1.6);
          c = pow(clamp((c - 0.010) / 0.990, 0.0, 1.0), vec3(1.05)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
          c *= vec3(1.05, 0.985, 0.94);
          float lum = dot(c, vec3(0.333)), n = rnd(gl_FragCoord.xy + floor(t * 24.0) * 17.31) + rnd(gl_FragCoord.xy * 1.7 + floor(t * 24.0) * 9.7) - 1.0;
          c += n * 0.034 * (0.45 + 0.55 * min(1.0, lum * 2.8));
          gl_FragColor = vec4(mix(o, c, k), 1.0);
        }` });
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera();
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.scene.add(q);
    this.buf = new THREE.Vector2(); this.zero = new THREE.Vector2(0, 0);
    R.compile(this.scene, this.cam);
    this.makeFog();
  },

  // the copy of the picture the last step reads from (made again when the window or resolution changes)
  copyTex(w, h) {
    if (this.tex && this.tex.image.width === w && this.tex.image.height === h && this.mips === this.level > 1) return this.tex;
    if (this.tex) this.tex.dispose();
    const x = (this.tex = new THREE.FramebufferTexture(w, h, THREE.RGBAFormat)); this.mips = this.level > 1;
    x.magFilter = THREE.LinearFilter; x.generateMipmaps = this.mips; x.minFilter = this.mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    x.wrapS = x.wrapT = THREE.ClampToEdgeWrapping; this.uni.tex.value = x; this.uni.size.value.set(w, h);
    return x;
  },

  // how strong: nothing by day, full at night; the 2006 film keeps its own old-photo colours
  want() { return this.off || this.level < 1 || (typeof Chapter4 !== "undefined" && Chapter4.inVision) ? 0 : THREE.MathUtils.smoothstep(World.time, 0.92, 1.12); },

  draw() {
    const R = World.renderer; R.render(World.scene, World.camera);
    if (this.k < 0.01) return;
    R.getDrawingBufferSize(this.buf);
    const w = Math.floor(this.buf.x), h = Math.floor(this.buf.y), tex = this.copyTex(w, h);
    this.uni.k.value = this.k; this.uni.gain.value = this.gain; this.uni.glow.value = this.level > 1 ? 1 : 0; this.uni.t.value = this.t % 100;
    R.copyFramebufferToTexture(this.zero, tex);
    R.render(this.scene, this.cam);
  },

  /* ---------- the flame: 16 drawings of a small fire, shown one after another in every lantern ---------- */
  flameTex() {
    if (this.fx) return this.fx;
    const c = document.createElement("canvas"); c.width = 256; c.height = 384; const x = c.getContext("2d"), n = (t, k) => { const i = Math.floor(t) % 16, j = (i + 1) % 16, f = t - Math.floor(t), h = (a) => { const s = Math.sin((a + k * 57.3) * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; return h(i) + (h(j) - h(i)) * f * f * (3 - 2 * f); };
    for (let i = 0; i < 16; i++) {
      const X = (i % 4) * 64 + 32, Y = Math.floor(i / 4) * 96 + 88, H = 0.86 + 0.22 * n(i, 1), sway = (n(i, 2) - 0.5) * 9;
      x.save(); x.beginPath(); x.rect((i % 4) * 64, Math.floor(i / 4) * 96, 64, 96); x.clip();
      // (soft edges: the same shape painted a few times, smaller and brighter - works in every browser)
      [[17, 78, "255,80,10", .10], [15, 74, "255,96,16", .16], [13, 69, "255,120,26", .24], [11, 63, "255,160,46", .34], [8.5, 55, "255,196,90", .5], [6, 44, "255,232,170", .7], [3.6, 32, "255,250,226", .9]].forEach(([w, hh, col, a]) => {
        const top = Y - hh * H; x.fillStyle = `rgba(${col},${a})`; x.beginPath(); x.moveTo(X, Y);
        x.bezierCurveTo(X - w * 1.25, Y - 4, X - w * .9 + sway * .3, Y + (top - Y) * .55, X + sway, top); x.bezierCurveTo(X + w * .9 + sway * .3, Y + (top - Y) * .55, X + w * 1.25, Y - 4, X, Y); x.fill();
      });
      x.fillStyle = "rgba(60,90,255,.22)"; x.beginPath(); x.ellipse(X, Y - 3, 8, 5, 0, 0, 7); x.fill(); x.restore();
    }
    const t = (this.fx = new THREE.CanvasTexture(c)); t.encoding = THREE.sRGBEncoding; t.repeat.set(1 / 4, 1 / 4); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    return t;
  },

  /* ---------- low fog at night: big soft sheets that stay where they are as you walk through ---------- */
  makeFog() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), h = Ghost.h;
    for (let i = 0; i < 46; i++) { const X = 30 + h(i) * 68, Y = 42 + h(i + 60) * 44, r = 13 + h(i + 90) * 23, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, "rgba(255,255,255,.11)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
    const tex = new THREE.CanvasTexture(c); this.fog = new THREE.Group(); this.fog.userData.noBake = true;
    for (let i = 0; i < 24; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x6f86ae, transparent: true, opacity: 0, depthWrite: false, fog: false, rotation: (h(i) - 0.5) * 0.16 })), k = 4.6 * (0.6 + h(i + 30) * 0.8);
      s.scale.set(k * 1.8, k * 0.46, 1); s.raycast = () => {}; s.userData = { x: h(i + 70) * 26, z: h(i + 41) * 26, y: k * 0.46 * 0.40 + h(i + 11) * 0.35, v: h(i + 3) - 0.5, a: 0.5 + h(i + 5) }; this.fog.add(s);
    }
    this.fog.visible = false; World.scene.add(this.fog);
  },

  tick(dt) {
    this.t += dt; const w = this.want(); this.k = Math.abs(w - this.k) < 0.02 ? w : this.k + (w - this.k) * Math.min(1, dt * 5);
    // the flame's next drawing, about 14 a second; it burns lower when its light does
    if (this.fx) { const i = Math.floor(this.t * 14) % 16; this.fx.offset.set((i % 4) / 4, 0.75 - Math.floor(i / 4) / 4); }
    const size = (l, light, full) => { if (l && l.userData.flame.visible) { const s = THREE.MathUtils.clamp(0.45 + 0.55 * light.intensity / full, 0.45, 1.25); l.userData.flame.scale.set(0.8 + 0.2 * s, s, 1); } };
    if (Chai.lamp) size(Chai.lamp, Chai.lampLight, 1.4);
    if (Player.lantern) size(Player.lantern.l, Player.lantern.light, 1.25);
    // her edges catch more of the cold light among the trees (or she would be lost in the dark there)
    const gp = Ghost.G && Ghost.G.p.root.position; if (gp) {
      // (at the thela the cold light goes with the lantern: when that dies, so does she)
      const lamp = Player.lantern && Player.lantern.l.visible ? 1 : Chai.lampLit ? Math.min(1, Chai.lampLight.intensity / 1.2) : 0.06, woods = THREE.MathUtils.smoothstep(-gp.z, 5.5, 9), home = gp.z > 9 ? 1 : 0;
      Ghost.rim.value = 0.45 * Math.max(lamp, woods, home) + 1.15 * Math.max(woods, this.rimUp || 0);
    }
    // fog
    const on = this.k > 0.05 && this.level > 1, C = World.camera.position, inside = World.insideHouse(C.x, C.z), F = this.fog;
    this.fk = (this.fk || 0) + ((on ? 1 : 0) - (this.fk || 0)) * Math.min(1, dt * 1.5);
    F.visible = this.fk > 0.02; if (!F.visible) return;
    F.children.forEach((s) => {
      const u = s.userData, wrap = (a, c) => { let d = (a - c) % 26; if (d < -13) d += 26; if (d > 13) d -= 26; return c + d; };
      const x = wrap(u.x + u.v * this.t * 0.5, C.x), z = wrap(u.z + this.t * 0.06, C.z), d = Math.hypot(x - C.x, z - C.z);
      s.position.set(x, u.y + World.groundY(x, z) + Math.sin(this.t * 0.3 + u.v * 9) * 0.08, z);
      const near = THREE.MathUtils.smoothstep(d, 2.2, 5), far = 1 - THREE.MathUtils.smoothstep(d, 9.5, 12.8), woods = THREE.MathUtils.smoothstep(-z, 4, 9);
      const house = x > HOUSE.x - HOUSE.w / 2 - 4 && x < HOUSE.x + HOUSE.w / 2 + 4 && z > HOUSE.z - HOUSE.d / 2 - (inside ? 0.5 : 2.5) && z < HOUSE.z + HOUSE.d / 2 + 3 ? 0 : 1;      // (never inside the house)
      s.material.opacity = this.fk * this.k * near * far * house * u.a * (0.07 + 0.12 * woods); s.visible = s.material.opacity > 0.003;
    });
  },
};

/* ---------- the lantern (lalten): tank, glass, wire cage, chimney, handle - and the flame ----------
   All its iron is one mesh, so the detail costs one draw call. */
function makeLantern() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), l = new THREE.Group();
  if (!makeLantern.geo) {
    const parts = [], add = (g, f) => { if (f) f(g); parts.push(g.index ? g.toNonIndexed() : g); };
    const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n), tube = (pts, r, n = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 6);
    add(lathe([[0, 0], [.082, 0], [.09, .008], [.09, .05], [.08, .062], [.05, .07], [.036, .074], [.036, .09], [.05, .094], [.05, .102], [.02, .104], [0, .104]]));
    add(lathe([[.09, .02], [.0935, .022], [.0935, .03], [.09, .032]]));
    add(lathe([[.052, .246], [.056, .25], [.05, .262], [.034, .27], [.034, .292], [.05, .296], [.046, .31], [.02, .322], [0, .324]]));
    [1, -1].forEach((s) => add(tube([V(s * .085, .05, 0), V(s * .105, .09, 0), V(s * .107, .18, 0), V(s * .095, .27, 0), V(s * .05, .305, 0)], .0055)));
    [.13, .2].forEach((y) => add(new THREE.TorusGeometry(.071 - (y > .15 ? .004 : 0), .0018, 4, 28), (g) => g.rotateX(Math.PI / 2).translate(0, y, 0)));
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); add(tube([V(c * .052, .102, s * .052), V(c * .072, .15, s * .072), V(c * .07, .19, s * .07), V(c * .052, .25, s * .052)], .0016, 8)); }
    add(new THREE.TorusGeometry(.1, .0034, 5, 20, Math.PI), (g) => g.translate(0, .27, 0));
    let n = 0; parts.forEach((g) => (n += g.attributes.position.count));
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    parts.forEach((g) => { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; });
    const iron = new THREE.BufferGeometry(); iron.setAttribute("position", new THREE.BufferAttribute(P, 3)); iron.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    const glass = lathe([[.046, .1], [.058, .12], [.066, .15], [.066, .175], [.058, .205], [.05, .235], [.05, .25]], 20);
    // the metal is lit a little by the flame inside it
    makeLantern.geo = { iron, glass, ironM: new THREE.MeshStandardMaterial({ color: 0x565650, metalness: 0.45, roughness: 0.45, side: THREE.DoubleSide }),
      glassM: new THREE.MeshStandardMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }) };
  }
  const G = makeLantern.geo, body = new THREE.Mesh(G.iron, G.ironM), glass = new THREE.Mesh(G.glass, G.glassM);
  body.castShadow = true; l.add(body, glass);
  const flame = new THREE.Group(); flame.position.y = 0.106;
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: Film.flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fl.center.set(0.5, 0.08); fl.scale.set(0.052, 0.078, 1);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: World.steamTex || (World.steamTex = circleTexture()), color: 0xff8a30, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.position.y = 0.04; halo.scale.set(0.42, 0.42, 1);
  [fl, halo].forEach((s) => { s.raycast = () => {}; flame.add(s); });
  flame.visible = false; l.add(flame); l.userData.flame = flame;
  return l;
}
