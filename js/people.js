/* =========================================================
   AAKHRI CHAI - 3D PEOPLE
   Turns the packed character data (characters-data.js) into
   animated Three.js characters.

   - Each character has a skeleton (~40 bones) and skinned meshes:
     skin, clothes, hair, eyes (+ saree for Savitri).
   - Cartoon look: "toon" shading (3 flat tones) + a dark outline.
     The outline is the same mesh drawn again, a little bigger,
     inside-out and black ("inverted hull" trick).
   - Animations are made in code by rotating bones: idle, walk, sip, wave.
   ========================================================= */
"use strict";

const People = {};

(function () {
  // ---------- read arrays out of the unzipped character buffer ----------
  // each field is [byteOffset, byteLength] inside one ArrayBuffer
  let BUF = null;
  const view = (T, f) => new T(BUF, f[0], f[1] / T.BYTES_PER_ELEMENT);

  // 3 flat tones of light = cartoon shading
  const gradients = {};
  function toonGradient(kind) {
    // skin gets softer steps so faces don't look patchy; clothes get stronger steps
    const steps = kind === "skin" ? [165, 215, 255] : [115, 190, 255];
    const key = steps.join();
    if (gradients[key]) return gradients[key];
    const g = new THREE.DataTexture(new Uint8Array(steps), 3, 1, THREE.RedFormat);
    g.minFilter = g.magFilter = THREE.NearestFilter;
    g.needsUpdate = true;
    return (gradients[key] = g);
  }

  function texFromPng(b64, repeat) {
    const img = new Image();
    const t = new THREE.Texture(img);
    img.onload = () => { t.needsUpdate = true; };
    img.src = b64.startsWith("jpeg:") ? "data:image/jpeg;base64," + b64.slice(5) : "data:image/png;base64," + b64;
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (repeat) t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function geometry(m) {
    const g = new THREE.BufferGeometry();
    // positions are stored as 16-bit numbers inside a box: turn them back into metres
    const q = view(Uint16Array, m.pos), [lo, sc] = m.posQ;
    const pos = new Float32Array(q.length);
    for (let i = 0; i < q.length; i += 3) {
      pos[i] = lo[0] + q[i] * sc[0]; pos[i + 1] = lo[1] + q[i + 1] * sc[1]; pos[i + 2] = lo[2] + q[i + 2] * sc[2];
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(view(Int8Array, m.nrm), 3, true));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(view(Uint8Array, m.skinIndex), 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(view(Uint8Array, m.skinWeight), 4, true));
    if (m.uv) g.setAttribute("uv", new THREE.BufferAttribute(view(Uint16Array, m.uv), 2, true));
    if (m.col) g.setAttribute("color", new THREE.BufferAttribute(view(Uint8Array, m.col), 3, true));
    if (m.olw) g.setAttribute("olw", new THREE.BufferAttribute(view(Uint8Array, m.olw), 1, true));
    g.setIndex(new THREE.BufferAttribute(m.big ? view(Uint32Array, m.idx) : view(Uint16Array, m.idx), 1));
    g.computeBoundingSphere();
    return g;
  }

  // outline = black, back faces only, pushed out along the normal
  // perVertex: the mesh has an "olw" value per vertex saying how thick the outline is there
  // (used to switch the outline off around the lips)
  function outlineMaterial(width, color = 0x1e120c, perVertex = false) {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
    m.onBeforeCompile = (shader) => {
      const w = width.toFixed(4) + (perVertex ? " * olw" : "");
      shader.vertexShader = (perVertex ? "attribute float olw;\n" : "") + shader.vertexShader.replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3( position ) + normalize( normal ) * ${w};`);
    };
    m.customProgramCacheKey = () => "outline" + perVertex;
    return m;
  }

  /* ---------- build one character ---------- */
  People.create = function (name, opts = {}) {
    const asset = ASSETS.ready[name];
    const d = asset.meta;
    BUF = asset.buffer;
    const root = new THREE.Group();
    root.name = name;

    // skeleton: bones are placed at their joints, with no rotation (easy to animate)
    const bones = d.bones.map(([bn]) => { const b = new THREE.Bone(); b.name = bn; return b; });
    d.bones.forEach(([bn, parent, x, y, z], i) => {
      if (parent >= 0) {
        const p = d.bones[parent];
        bones[i].position.set(x - p[2], y - p[3], z - p[4]);
        bones[parent].add(bones[i]);
      } else {
        bones[i].position.set(x, y - d.ground, z);
      }
    });
    const skeleton = new THREE.Skeleton(bones);
    const holder = new THREE.Group();
    holder.add(bones[0]);
    root.add(holder);
    holder.updateMatrixWorld(true);

    const meshes = [];
    d.meshes.forEach((m) => {
      const g = geometry(m);
      g.translate(0, -d.ground, 0);
      let material;
      const common = { gradientMap: toonGradient(m.kind) };
      if (m.kind === "skin") material = new THREE.MeshToonMaterial({ ...common, map: texFromPng(m.tex) });
      else if (m.tex) material = new THREE.MeshToonMaterial({ ...common, map: texFromPng(m.tex, true), side: THREE.DoubleSide });
      else if (m.kind === "eyes" && d.glowEyes) material = new THREE.MeshBasicMaterial({ vertexColors: true });  // unlit = glows in the dark
      else material = new THREE.MeshToonMaterial({ ...common, vertexColors: true, side: THREE.DoubleSide });
      const mesh = new THREE.SkinnedMesh(g, material);
      mesh.userData.kind = m.kind;
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      mesh.bind(skeleton);
      root.add(mesh);
      meshes.push(mesh);

      if (opts.outline !== false && m.kind !== "eyes") {
        // the ghost's face is darker than a normal outline, so her outline is pure black
        const olColor = name.endsWith("_ghost") ? 0x020101 : 0x1e120c;
        // where the outline is switched off (lips, nostrils), leave those triangles out completely
        let og = g;
        if (m.olw) {
          const olw = g.attributes.olw.array, idx = g.index.array, keep = [];
          for (let i = 0; i < idx.length; i += 3) {
            if (olw[idx[i]] > 40 || olw[idx[i + 1]] > 40 || olw[idx[i + 2]] > 40) keep.push(idx[i], idx[i + 1], idx[i + 2]);
          }
          og = g.clone();
          og.setIndex(keep);
        }
        const ol = new THREE.SkinnedMesh(og, outlineMaterial(m.kind === "skin" ? 0.0045 : 0.0055, olColor, !!m.olw));
        ol.frustumCulled = false;
        ol.bind(skeleton);
        root.add(ol);
        meshes.push(ol);
      }
    });

    const by = {};
    bones.forEach((b) => { by[b.name] = b; });

    // MakeHuman is modelled in an "A" pose (arms out at an angle). We store each arm's
    // resting directions so the animation can point the arms wherever it wants.
    const J = {};
    d.bones.forEach(([bn, , x, y, z]) => { J[bn] = new THREE.Vector3(x, y, z); });
    const armRest = {};
    ["L", "R"].forEach((s) => {
      armRest[s] = {
        upper: J["lowerarm01." + s].clone().sub(J["upperarm01." + s]).normalize(),
        fore: J["wrist." + s].clone().sub(J["lowerarm01." + s]).normalize(),
      };
    });
    const armDrop = {};
    // fingers: the axis along the knuckles; turning finger bones around it curls them into the palm
    const fingers = {};
    ["L", "R"].forEach((s) => {
      if (!J["finger2-1." + s]) return;           // (older characters without finger bones)
      const axis = J["finger2-1." + s].clone().sub(J["finger5-1." + s]).normalize();
      const f = J["finger3-2." + s].clone().sub(J["finger3-1." + s]).normalize();
      // the palm faces towards the body: pick the turning direction that moves the fingers that way
      const towardBody = new THREE.Vector3(s === "L" ? -1 : 1, 0, 0.3).normalize();
      const sign = new THREE.Vector3().crossVectors(axis, f).dot(towardBody) > 0 ? 1 : -1;
      const tAxis = J["finger1-3." + s].clone().sub(J["finger1-2." + s]).normalize().cross(towardBody).normalize();
      fingers[s] = { axis, sign, tAxis,
        bones: [2, 3, 4, 5].flatMap((n) => [by[`finger${n}-1.${s}`], by[`finger${n}-2.${s}`]]),
        thumb: [by["finger1-2." + s], by["finger1-3." + s]] };
    });
    // leg lengths (for pedalling a cycle)
    const legLen = {
      thigh: J["lowerleg01.L"].distanceTo(J["upperleg01.L"]),
      shin: J["foot.L"].distanceTo(J["lowerleg01.L"]),
      hipY: J["upperleg01.L"].y - (d.ground || 0),
    };

    // cartoon proportions: a slightly bigger head
    by.head.scale.setScalar(opts.headScale || 1.1);

    const person = {
      name, root, bones: by, skeleton, meshes,
      state: "idle", t: Math.random() * 10, speed: 0,
      armDrop, armRest, hold: null, sip: 0, blend: 0, fingers, legLen,
      grip: { L: 0, R: 0 }, point: 0, lookYaw: 0, lookPitch: 0, cycle: null,
    };
    People.pose(person, 0);
    return person;
  };

  /* ---------- procedural animation ----------
     All bones start with no rotation, so rotating one about the
     world x axis swings it forward/back, about z swings it sideways. */
  const X_AXIS = new THREE.Vector3(1, 0, 0), Z_AXIS = new THREE.Vector3(0, 0, 1);
  function set(b, x, y, z) { if (b) b.rotation.set(x, y, z, "XYZ"); }

  const tmpQ = new THREE.Quaternion();
  // put a hand (the wrist) on a point in the world: two-bone "IK" for each arm, elbows out and down.
  // targets: { L: {pos: Vector3, w: 0..1}, R: {...} } - w blends from the normal pose to the reach
  People.reach = function (p, targets) {
    const B = p.bones, root = p.root;
    root.updateMatrixWorld(true);
    ["L", "R"].forEach((side) => {
      const T0 = targets[side]; if (!T0 || !(T0.w > 0)) return;
      const k = side === "L" ? 1 : -1;
      const up0 = B["upperarm01." + side], lo0 = B["lowerarm01." + side], wr0 = B["wrist." + side];
      const S = root.worldToLocal(up0.getWorldPosition(new THREE.Vector3()));
      const Eo = root.worldToLocal(lo0.getWorldPosition(new THREE.Vector3()));
      const Wo = root.worldToLocal(wr0.getWorldPosition(new THREE.Vector3()));
      const lu = S.distanceTo(Eo), lf = Eo.distanceTo(Wo);
      // where the wrist would be now, blended toward the target
      const T = Wo.clone().lerp(root.worldToLocal(T0.pos.clone()), T0.w);
      const dir = T.clone().sub(S); let d = dir.length(); dir.normalize();
      d = THREE.MathUtils.clamp(d, Math.abs(lu - lf) + 0.01, lu + lf - 0.005);
      const a = Math.acos(THREE.MathUtils.clamp((lu * lu + d * d - lf * lf) / (2 * lu * d), -1, 1));
      // the elbow bends out to the side and a little down
      const pole = new THREE.Vector3(0.9 * k, -0.6, 0).normalize();
      const perp = pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
      const E = S.clone().addScaledVector(dir, Math.cos(a) * lu).addScaledVector(perp, Math.sin(a) * lu);
      const W = S.clone().addScaledVector(dir, d);
      const rest = p.armRest[side];
      const qUp = new THREE.Quaternion().setFromUnitVectors(rest.upper, E.clone().sub(S).normalize());
      const qFore = new THREE.Quaternion().setFromUnitVectors(rest.fore, W.clone().sub(E).normalize());
      up0.quaternion.copy(qUp);
      lo0.quaternion.copy(qUp.clone().invert().multiply(qFore));
      wr0.rotation.set(T0.bend || 0, 0, 0);
    });
  };
  People.pose = function (p, dt) {
    p.t += dt;
    const t = p.t, B = p.bones;
    const walk = p.state === "walk" && !p.cycle ? 1 : 0;
    p.blend += ((walk) - p.blend) * Math.min(1, dt * 6);
    const w = p.blend;
    const cyc = t * (p.walkRate || 7.2);
    const s = Math.sin(cyc), c = Math.cos(cyc);
    const breath = Math.sin(t * 1.6);
    const C = p.cycle;          // riding a cycle: { phase } (the pedals' angle)

    if (C) {
      // pedalling: each foot follows its pedal round the crank (two-bone "IK": hip -> knee -> foot)
      const L = p.legLen;
      ["L", "R"].forEach((side, i) => {
        const ph = C.phase + i * Math.PI;
        const fwd = 0.2 + Math.sin(ph) * 0.17, down = 0.66 - Math.cos(ph) * 0.17;   // pedal, relative to the hip
        let d = Math.min(Math.hypot(fwd, down), L.thigh + L.shin - 0.01);
        const gamma = Math.atan2(fwd, down);
        const a1 = Math.acos(THREE.MathUtils.clamp((L.thigh * L.thigh + d * d - L.shin * L.shin) / (2 * L.thigh * d), -1, 1));
        const kn = Math.acos(THREE.MathUtils.clamp((L.thigh * L.thigh + L.shin * L.shin - d * d) / (2 * L.thigh * L.shin), -1, 1));
        set(B["upperleg01." + side], -(gamma + a1), 0, side === "L" ? 0.06 : -0.06);
        set(B["lowerleg01." + side], Math.PI - kn, 0, 0);
        set(B["foot." + side], -0.15 + Math.sin(ph) * 0.15, 0, 0);
      });
    } else if (p.sit) {                 // sitting on the edge of something
      set(B["upperleg01.L"], -1.45, 0, 0.05); set(B["upperleg01.R"], -1.45, 0, -0.05);
      set(B["lowerleg01.L"], 1.45, 0, 0); set(B["lowerleg01.R"], 1.45, 0, 0);
      set(B["foot.L"], 0, 0, 0); set(B["foot.R"], 0, 0, 0);
    } else {
      // legs (people in a lungi or saree take shorter steps: stride < 1)
      const st = p.stride || 1;
      set(B["upperleg01.L"], -s * 0.45 * w * st, 0, 0);
      set(B["upperleg01.R"], s * 0.45 * w * st, 0, 0);
      set(B["lowerleg01.L"], Math.max(0, c) * 0.75 * w, 0, 0);
      set(B["lowerleg01.R"], Math.max(0, -c) * 0.75 * w, 0, 0);
      set(B["foot.L"], (-Math.max(0, -s) * 0.2) * w, 0, 0);
      set(B["foot.R"], (-Math.max(0, s) * 0.2) * w, 0, 0);
    }

    // body (leaning forward on a cycle; the shoulders turn against the hips when walking)
    set(B["spine05"], 0, s * 0.06 * w, 0);
    set(B["spine03"], 0.02 * breath * (1 - w) + 0.04 * w + (p.stoop || 0) + (C ? 0.32 : 0), -s * 0.08 * w, 0);
    set(B["spine01"], -0.015 * breath, 0, 0);
    set(B["neck01"], C ? -0.2 : 0, 0, 0);
    // head: idle look-around, plus looking at someone (lookYaw / lookPitch)
    set(B["head"], 0.03 * Math.sin(t * 0.7) * (1 - w) + p.lookPitch,
        Math.sin(t * 0.45) * 0.12 * (1 - w) * (p.lookYaw ? 0.3 : 1) + s * 0.05 * w + p.lookYaw, 0);
    B["root"].userData.y0 ??= B["root"].position.y;
    B["root"].position.y = B["root"].userData.y0 + (p.sit ? -(p.sitDrop || 0.46) : Math.abs(c) * 0.025 * w);

    // arms: point the upper arm and forearm in a chosen direction, then add swing/bend
    ["L", "R"].forEach((side) => {
      const k = side === "L" ? 1 : -1;
      const rest = p.armRest[side];
      let up, fore;
      if (C) {
        // both hands on the handlebar
        up = new THREE.Vector3(0.12 * k, -0.62, 0.78).normalize();
        fore = new THREE.Vector3(-0.05 * k, -0.35, 0.94).normalize();
      } else {
        // opposite arm to the leg: the left arm swings forward when the right leg does
        const swing = (side === "L" ? -s : s) * 0.38 * w;
        const outward = 0.1 + 0.015 * breath * (1 - w);
        const sipK = side === "R" ? p.sip : 0;
        const pt = side === "R" ? p.point : 0;
        const lap = p.sit && p.lap ? 1 : 0;              // sitting with both hands resting on the lap
        // upper arm: almost straight down, a little outward, swinging forward/back
        up = new THREE.Vector3(Math.sin(outward) * k, -Math.cos(outward), 0);
        up.applyAxisAngle(X_AXIS, -swing - 0.55 * sipK - 1.05 * pt - 0.45 * lap);
        up.applyAxisAngle(Z_AXIS, -0.25 * sipK * k);
        // forearm: hangs along the upper arm with a small bend forward (big bend for sipping)
        const bend = 0.22 + 0.25 * w * (side === "L" ? Math.max(0, s) : Math.max(0, -s)) + 1.95 * sipK + pt * (0.5 + 0.25 * Math.sin(t * 11));
        fore = up.clone().applyAxisAngle(X_AXIS, -bend);
        fore.x -= 0.25 * sipK * k;
        if (lap) { fore = up.clone().applyAxisAngle(X_AXIS, -1.25); fore.x -= 0.35 * k; }
      }
      const qUp = new THREE.Quaternion().setFromUnitVectors(rest.upper, up.normalize());
      const qFore = new THREE.Quaternion().setFromUnitVectors(rest.fore, fore.normalize());
      B["upperarm01." + side].quaternion.copy(qUp);
      B["lowerarm01." + side].quaternion.copy(qUp.clone().invert().multiply(qFore));
      set(B["clavicle." + side], 0, 0, 0);
      set(B["wrist." + side], 0, 0, 0);

      // fingers: relaxed (a little curled), or closed around a kulhad / handlebar
      const F = p.fingers[side];
      if (F) {
        const want = C ? 0.85 : Math.max(p.grip[side], side === "R" && p.sip > 0.05 ? 0.9 : 0, side === "R" && p.point > 0.05 ? 0.7 * p.point : 0);
        F.cur = (F.cur ?? 0.2) + (Math.max(0.18, want) - (F.cur ?? 0.2)) * Math.min(1, dt * 8);
        F.bones.forEach((bn, i) => {
          if (!bn) return;
          // pointing: the index finger stays straight
          const a = (side === "R" && p.point > 0.05 && i < 2 ? 0.1 : F.cur) * (i % 2 ? 1.05 : 0.95) * F.sign;
          bn.quaternion.copy(tmpQ.setFromAxisAngle(F.axis, a));
        });
        F.thumb.forEach((bn) => { if (bn) bn.quaternion.copy(tmpQ.setFromAxisAngle(F.tAxis, F.cur * 0.5)); });
      }
    });
    if (p.after) p.after(dt);                 // (her shawl, hair and hands follow: see ghost.js)
  };
})();
