"""
Builds Raghu and Savitri for Aakhri Chai from the free MakeHuman body (CC0).

Steps for each character:
  1. Shape the body with MakeHuman's sliders (gender, age, weight, muscle, height).
  2. Make a smaller skeleton (about 40 bones) from MakeHuman's skeleton.
  3. Paint a skin texture with eyebrows, lips (and a bindi) on the face.
  4. Make clothes, hair and jewellery as new meshes fitted around the body.
  5. Pack everything into a small JS data file the game can load.
Units: MakeHuman uses decimetres; we scale to metres at the end.
"""
import numpy as np, json, base64, io, math
from PIL import Image, ImageDraw, ImageFilter
from objload import load_obj, D, OUT

V0, VT, F = load_obj()
N = len(V0)

# ---------------------------------------------------------------- 1. body shape
_cache = {}
def target(path):
    if path not in _cache:
        out = np.zeros((N, 3))
        for line in open(D + 'targets/macrodetails/' + path):
            if not line.strip() or line[0] == '#':
                continue
            p = line.split()
            out[int(p[0])] = [float(x) for x in p[1:4]]
        _cache[path] = out
    return _cache[path]

def three_way(v, names):
    if v < 0.5:
        return {names[0]: (0.5 - v) * 2, names[1]: 1 - (0.5 - v) * 2}
    return {names[1]: 1 - (v - 0.5) * 2, names[2]: (v - 0.5) * 2}

def detail(path):
    key = 'D:' + path
    if key not in _cache:
        out = np.zeros((N, 3))
        for line in open(D + 'targets/' + path + '.target'):
            if not line.strip() or line[0] == '#':
                continue
            p = line.split()
            out[int(p[0])] = [float(x) for x in p[1:4]]
        _cache[key] = out
    return _cache[key]

def shape_body(gender, age, muscle, weight, height, proportions, race, face=None):
    genders = {'female': 1 - gender, 'male': gender}
    if age < 25:          # children: blend the "child" shape (about 11 years) with the young adult
        c = min(max((25 - age) / 14, 0), 1)
        ages = {'child': c, 'young': 1 - c}
    else:
        a = min(max((age - 25) / 65, 0), 1)
        ages = {'young': 1 - a, 'old': a}
    mus = three_way(muscle, ['minmuscle', 'averagemuscle', 'maxmuscle'])
    wts = three_way(weight, ['minweight', 'averageweight', 'maxweight'])
    V = V0.copy()
    for gn, gw in genders.items():
        for an, aw in ages.items():
            if gw * aw < 1e-4:
                continue
            for r, rw in race.items():
                V += target(f'{r}-{gn}-{an}.target') * rw * gw * aw
            for mn, mw in mus.items():
                for wn, ww in wts.items():
                    w = gw * aw * mw * ww
                    if w < 1e-4:
                        continue
                    V += target(f'universal-{gn}-{an}-{mn}-{wn}.target') * w
                    if abs(height - 0.5) > 1e-3:
                        hn = 'maxheight' if height > 0.5 else 'minheight'
                        V += target(f'height/{gn}-{an}-{mn}-{wn}-{hn}.target') * w * abs(height - 0.5) * 2
                    if proportions > 0:
                        V += target(f'proportions/{gn}-{an}-{mn}-{wn}-idealproportions.target') * w * proportions
    for path, w in (face or {}).items():      # face / neck detail sliders
        V += detail(path) * w
    return V

# ---------------------------------------------------------------- 2. skeleton
SK = json.load(open(D + 'rigs/default.mhskel'))
WRAW = json.load(open(D + 'rigs/default_weights.mhw'))['weights']
KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head']
for s in 'LR':
    KEEP += [f'pelvis.{s}', f'clavicle.{s}', f'shoulder01.{s}', f'upperarm01.{s}', f'upperarm02.{s}',
             f'lowerarm01.{s}', f'lowerarm02.{s}', f'wrist.{s}', f'upperleg01.{s}', f'upperleg02.{s}',
             f'lowerleg01.{s}', f'lowerleg02.{s}', f'foot.{s}']
    # fingers (two joints each, the tip merges into the middle one) so hands can close around a kulhad
    KEEP += [f'finger1-2.{s}', f'finger1-3.{s}'] + [f'finger{n}-{k}.{s}' for n in range(2, 6) for k in (1, 2)]
BI = {b: i for i, b in enumerate(KEEP)}

def kept(b):
    while b not in BI:
        b = SK['bones'][b]['parent']
    return b

# per-vertex weights on the reduced skeleton (top 4 bones)
WV = np.zeros((N, len(KEEP)))
for bone, lst in WRAW.items():
    k = BI[kept(bone)]
    for vi, w in lst:
        WV[vi, k] += w

def skin_arrays(vidx, override=None):
    """4 bone indices + 4 weights (0..255) for the given original vertex ids."""
    W = WV[vidx] if override is None else override
    order = np.argsort(-W, axis=1)[:, :4]
    ws = np.take_along_axis(W, order, 1)
    ws[ws < 0] = 0
    s = ws.sum(1, keepdims=True); s[s == 0] = 1
    ws = ws / s
    wb = np.round(ws * 255).astype(int)
    wb[:, 0] += 255 - wb.sum(1)
    return order.astype(np.uint8), wb.astype(np.uint8)

def joints(V):
    J = {}
    for name in KEEP:
        head = SK['bones'][name]['head']
        J[name] = V[SK['joints'][head]].mean(0)
    return J

# ---------------------------------------------------------------- helpers
def quads_to_tris(faces):
    t = []
    for f in faces:
        t.append([f[0], f[1], f[2]])
        if len(f) == 4:
            t.append([f[0], f[2], f[3]])
    return np.array(t)

BODY_F = [[v for v, _ in f] for f in F['body']]
BODY_T = quads_to_tris(BODY_F)
BODY_V = np.unique(BODY_T)

def vertex_normals(V, tris):
    n = np.zeros_like(V)
    fn = np.cross(V[tris[:, 1]] - V[tris[:, 0]], V[tris[:, 2]] - V[tris[:, 0]])
    for k in range(3):
        np.add.at(n, tris[:, k], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1
    return n / l

def group_tris(name):
    return quads_to_tris([[v for v, _ in f] for f in F[name]])

def hexrgb(h):
    if not isinstance(h, str):
        return np.asarray(h, float)
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])

class Part:
    """A coloured mesh made of (new) vertices that are skinned like original body vertices."""
    def __init__(self, name):
        self.name = name
        self.pos, self.col, self.src, self.tris, self.uv, self.sw = [], [], [], [], [], []

    def add(self, pos, col, src, tris, uv=None, weights=None):
        base = sum(len(p) for p in self.pos)
        self.pos.append(np.asarray(pos)); self.col.append(np.asarray(col))
        self.src.append(np.asarray(src)); self.tris.append(np.asarray(tris) + base)
        self.uv.append(np.zeros((len(pos), 2)) if uv is None else np.asarray(uv))
        self.sw.append(WV[np.asarray(src)] if weights is None else np.asarray(weights))

    def arrays(self):
        return (np.concatenate(self.pos), np.concatenate(self.col), np.concatenate(self.tris),
                np.concatenate(self.uv), np.concatenate(self.sw))

def shell(V, Nrm, vsel, offset, color, part, tris_src=BODY_T):
    """Copy the body triangles whose 3 corners are all selected, pushed outward along the normal.
    offset/color can be a number/colour or a function of the original vertex id array."""
    sel = np.zeros(N, bool); sel[vsel] = True
    t = tris_src[sel[tris_src].all(1)]
    used = np.unique(t)
    remap = -np.ones(N, int); remap[used] = np.arange(len(used))
    off = offset(used) if callable(offset) else np.full(len(used), offset)
    pos = V[used] + Nrm[used] * off[:, None]
    col = color(used) if callable(color) else np.tile(hexrgb(color), (len(used), 1))
    part.add(pos, col, used, remap[t])
    return used

def smooth_part_last(part, iters=6, amount=0.6, taubin=False):
    """Laplacian smoothing of the last piece added to a part (rounds off toes, bumps, steps)."""
    pos = part.pos[-1]; base = sum(len(p) for p in part.pos[:-1])
    tris = part.tris[-1] - base
    nb = [set() for _ in range(len(pos))]
    for a, b, c in tris:
        nb[a].update((b, c)); nb[b].update((a, c)); nb[c].update((a, b))
    for it in range(iters * (2 if taubin else 1)):
        avg = np.array([pos[list(n)].mean(0) if n else pos[i] for i, n in enumerate(nb)])
        k = amount if (not taubin or it % 2 == 0) else -amount * 1.06   # Taubin: smooth without shrinking
        pos += (avg - pos) * k

def ring_distance(vsel, tris):
    """How many edges each selected vertex is from the edge of the selection (for soft edges)."""
    sel = set(vsel.tolist())
    nb = {v: set() for v in sel}
    for a, b, c in tris:
        for x, y in ((a, b), (b, c), (c, a)):
            if x in sel and y in sel:
                nb[x].add(y); nb[y].add(x)
    # boundary = vertices with a neighbour outside the selection
    outside_nb = {v: False for v in sel}
    for a, b, c in tris:
        tri = (a, b, c)
        ins = [v in sel for v in tri]
        if any(ins) and not all(ins):
            for v, i in zip(tri, ins):
                if i: outside_nb[v] = True
    dist = {v: (0 if outside_nb[v] else 99) for v in sel}
    frontier = [v for v in sel if dist[v] == 0]
    while frontier:
        nxt = []
        for v in frontier:
            for u in nb[v]:
                if dist[u] > dist[v] + 1:
                    dist[u] = dist[v] + 1; nxt.append(u)
        frontier = nxt
    return np.array([dist[v] for v in vsel])

def sphere(center, radius, color, bone_w, seg=(14, 10), scale=(1, 1, 1)):
    pos, tris = [], []
    sx, sy = seg
    for j in range(sy + 1):
        th = math.pi * j / sy
        for i in range(sx + 1):
            ph = 2 * math.pi * i / sx
            pos.append([center[0] + radius * scale[0] * math.sin(th) * math.cos(ph),
                        center[1] + radius * scale[1] * math.cos(th),
                        center[2] + radius * scale[2] * math.sin(th) * math.sin(ph)])
    for j in range(sy):
        for i in range(sx):
            a = j * (sx + 1) + i; b = a + sx + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    pos = np.array(pos)
    return pos, np.tile(hexrgb(color), (len(pos), 1)), np.tile(bone_w, (len(pos), 1)), np.array(tris)

def torus(center, axis, R, r, color, bone_w, seg=(18, 6)):
    axis = np.asarray(axis, float); axis /= np.linalg.norm(axis)
    t1 = np.cross(axis, [0, 1, 0] if abs(axis[1]) < 0.9 else [1, 0, 0]); t1 /= np.linalg.norm(t1)
    t2 = np.cross(axis, t1)
    pos, tris = [], []
    M, m = seg
    for i in range(M):
        u = 2 * math.pi * i / M
        c = np.asarray(center) + R * (math.cos(u) * t1 + math.sin(u) * t2)
        radial = math.cos(u) * t1 + math.sin(u) * t2
        for j in range(m):
            v = 2 * math.pi * j / m
            pos.append(c + r * (math.cos(v) * radial + math.sin(v) * axis))
    for i in range(M):
        for j in range(m):
            a = i * m + j; b = ((i + 1) % M) * m + j
            c2 = i * m + (j + 1) % m; d = ((i + 1) % M) * m + (j + 1) % m
            tris += [[a, b, c2], [c2, b, d]]
    pos = np.array(pos)
    return pos, np.tile(hexrgb(color), (len(pos), 1)), np.tile(bone_w, (len(pos), 1)), np.array(tris)

def onebone(name):
    w = np.zeros(len(KEEP)); w[BI[name]] = 1
    return w

# ---------------------------------------------------------------- face points + UV lookups
BODY_UV = {}
for f in F['body']:
    for v, t in f:
        BODY_UV.setdefault(v, VT[t])

def front_point(V, x, y, cand):
    """The skin point straight in front of (x, y) on the face."""
    d = np.hypot(V[cand, 0] - x, V[cand, 1] - y)
    near = cand[d < 0.14]
    if len(near) == 0:
        near = cand[np.argsort(d)[:3]]
    return near[np.argmax(V[near, 2])]

def uv_at(V, x, y, cand):
    d = np.hypot(V[cand, 0] - x, V[cand, 1] - y)
    k = np.argsort(d)[:4]
    w = 1 / (d[k] + 1e-3)
    w /= w.sum()
    # only use vertices on the front surface
    return (np.array([BODY_UV[v] for v in cand[k]]) * w[:, None]).sum(0)

def face_texture(V, skin, brow_col, lip_col, eyes, mouth, bindi=False, bindi_r=0.05, blush=None, S=1024, brow=1.0, lips=1.0, arch=1.0, void=False, nose=None, kajal=False, brow_gap=0.0, eye_balls=None, brow_lift=0.0, mouth_scale=1.0, stubble=None):
    """Paint the skin texture. Every face triangle is drawn into the texture (UV space),
    and for each pixel we work out the 3D point it belongs to, then decide its colour:
    eyebrow, lip, bindi or plain skin. This keeps every feature exactly where it is on the face."""
    img = np.zeros((S, S, 3), np.float32); img[:] = np.array(skin) / 255
    ey = eyes[0][1]
    mx, my, mw = mouth
    mw *= mouth_scale
    if void:   # the whole head is in shadow (eyelids, ears, sides too)
        head_tris = [f for f in F['body'] if all(V[v, 1] > ey - 1.45 for v, _ in f)]
    else:
        head_tris = [f for f in F['body'] if all(V[v, 1] > ey - 1.3 and V[v, 2] > 0.2 for v, _ in f)]
    brow_w, lip_s = brow, lips
    brow = np.array(brow_col) / 255; lip = np.array(lip_col) / 255
    lipdark = lip * 0.7
    face_front_z = V[np.unique([v for f in head_tris for v, _ in f]), 2].max()

    def colour(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        out = np.full((len(P), 4), np.nan)
        front = z > face_front_z - 0.75
        for ex, eyy, er in eyes:
            side = 1 if ex > 0 else -1
            t = ((x - ex) * side + 0.22 - brow_gap) / (0.55 - brow_gap * 0.6)
            yc = eyy + er + 0.2 + brow_lift + np.sin(np.clip(t, 0, 1) * np.pi * 0.9) * 0.07 * arch - np.clip(t, 0, 1) * 0.045
            half = 0.045 * brow_w * (1.15 - 0.6 * np.clip(t, 0, 1))
            inb = front & (t >= -0.05) & (t <= 1.03) & (np.abs(y - yc) < half * np.where(t > 0.85, (1.03 - t) / 0.18, 1).clip(0.2, 1))
            out[inb, :3] = brow; out[inb, 3] = 1
        if kajal and eye_balls is not None:
            # kajal: a dark line right where the eyelids touch the eyeball, thicker on top, with a small wing
            for (c, r) in eye_balls:
                side = 1 if c[0] > 0 else -1
                dd = np.sqrt(((P - c) ** 2).sum(1)) - r
                up = y > c[1] - r * 0.15
                lid = (dd < np.where(up, 0.045, 0.022)) & (dd > -0.05) & (np.abs(x - c[0]) < r * 1.55)
                ox = (x - c[0]) * side
                wing = (ox > r * 1.0) & (ox < r * 1.65) & (np.abs(y - (c[1] + r * 0.12 + (ox - r) * 0.42)) < 0.018 * (1.65 * r - ox) / (0.65 * r) + 0.004) & front
                k = (lid | wing) & front
                out[k, :3] = (0.09, 0.05, 0.04); out[k, 3] = 1
        tt = (x - mx) / mw
        inm = front & (np.abs(tt) < 1) & (z > face_front_z - 0.45)
        upper = inm & (y >= my) & (y < my + lip_s * (0.06 * (1 - tt ** 2) + 0.015 * np.cos(tt * 6) * (1 - np.abs(tt))))
        lower = inm & (y < my) & (y > my - lip_s * 0.075 * np.clip(1 - tt ** 2, 0, 1) ** 0.8)
        out[upper, :3] = lip * 0.88; out[upper, 3] = 1
        out[lower, :3] = lip; out[lower, 3] = 1
        line = inm & (np.abs(y - my) < 0.012)
        out[line, :3] = lipdark * 0.6; out[line, 3] = 1
        if stubble is not None:
            # unshaved cheeks and chin: a darker, speckled area around the mouth and jaw
            st = front & np.isnan(out[:, 3]) & (y < my + 0.16) & (y > my - 0.72) & (np.abs(x - mx) < 0.62 - 0.25 * np.clip((y - my) / 0.16, 0, 1))
            st &= ~((np.abs(y - my) < 0.1) & (np.abs(x - mx) < mw * 1.1))
            n = (np.sin(x * 97) * np.sin(y * 113) * np.sin(z * 71)) > -0.2
            k = stubble[1] * np.where(n, 1, 0.55)
            out[st, :3] = (np.array(skin) / 255)[None, :] * (1 - k[st, None]) + (np.array(stubble[0]) / 255)[None, :] * k[st, None]
            out[st, 3] = 1
        if bindi:
            bd = np.hypot(x, y - (ey + 0.36))
            b = front & (bd < bindi_r)
            out[b, :3] = (0.72, 0.06, 0.1); out[b, 3] = 1
        if blush is not None:
            for ex, eyy, er in eyes:
                bd = np.hypot((x - ex * 1.2) / 1.0, (y - (eyy - 0.42)) / 0.7)
                b = front & (bd < 0.17) & np.isnan(out[:, 3])
                out[b, :3] = np.array(skin) / 255 * 0.88 + np.array(blush) / 255 * 0.12; out[b, 3] = 1
        return out

    for f in head_tris:
        tris = [[f[0], f[1], f[2]]] + ([[f[0], f[2], f[3]]] if len(f) == 4 else [])
        for tri in tris:
            P3 = np.array([V[v] for v, _ in tri]); UV = np.array([VT[t] for _, t in tri]) * [S, S]
            UV[:, 1] = S - UV[:, 1]
            x0, y0 = np.floor(UV.min(0)).astype(int) - 1; x1, y1 = np.ceil(UV.max(0)).astype(int) + 1
            x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, S - 1), min(y1, S - 1)
            if x1 <= x0 or y1 <= y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            pts = np.stack([gx.ravel(), gy.ravel()], 1)
            a, b, c = UV
            m = np.array([[b[0] - a[0], c[0] - a[0]], [b[1] - a[1], c[1] - a[1]]])
            if abs(np.linalg.det(m)) < 1e-9: continue
            l12 = np.linalg.solve(m, (pts - a).T).T
            l0 = 1 - l12.sum(1)
            # 1.5px of margin so features don't get cut at UV seams
            ok = (l0 > -0.08) & (l12[:, 0] > -0.08) & (l12[:, 1] > -0.08)
            if not ok.any(): continue
            bary = np.stack([l0, l12[:, 0], l12[:, 1]], 1)[ok]
            P = bary @ P3
            col = colour(P)
            if void:
                # face hidden in the shadow of the shawl: darkest at the forehead, a little light on lips and chin
                miss = np.isnan(col[:, 3])
                col[miss, :3] = np.array(skin) / 255; col[miss, 3] = 1
                k = np.interp(P[:, 1], [my - 0.55, my - 0.05, nose[1], ey, ey + 0.6], [0.42, 0.3, 0.2, 0.09, 0.06])
                col[:, :3] *= k[:, None]
            hit = ~np.isnan(col[:, 3])
            if not hit.any(): continue
            px = pts[ok][hit].astype(int)
            img[px[:, 1], px[:, 0]] = col[hit, :3]
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    out = out.filter(ImageFilter.SMOOTH)
    buf = io.BytesIO(); out.save(buf, 'PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode()

def eye_mesh(c, r, iris_col, part, sclera=(0.97, 0.96, 0.93), iris_size=0.52, catch=True, pupil=(0.04, 0.03, 0.03)):
    """An eyeball: white with a big brown iris and black pupil, facing forward (+z)."""
    pos, col, tris = [], [], []
    sx, sy = 28, 18
    for j in range(sy + 1):
        th = math.pi * j / sy                  # 0 = front
        for i in range(sx + 1):
            ph = 2 * math.pi * i / sx
            p = [c[0] + r * math.sin(th) * math.cos(ph), c[1] + r * math.sin(th) * math.sin(ph), c[2] + r * math.cos(th)]
            pos.append(p)
            lx, ly = math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph)
            if catch and math.hypot(lx + 0.16, ly - 0.17) < 0.09: cc = (1, 1, 1)      # little white shine
            elif th < iris_size * 0.4: cc = pupil
            elif th < iris_size: cc = tuple(hexrgb(iris_col) * (0.75 + 0.35 * (th - 0.2) / 0.32))
            elif th < iris_size + 0.06: cc = (0.15, 0.1, 0.08)
            else: cc = sclera
            col.append(cc)
    for j in range(sy):
        for i in range(sx):
            a = j * (sx + 1) + i; b = a + sx + 1
            tris += [[a, a + 1, b], [a + 1, b + 1, b]]
    part.add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris),
             weights=np.tile(onebone('head'), (len(pos), 1)))

def hair_shell(V, Nrm, J, eyes, part, color, thick, mess, fringe, back_y, front_extra, temple=0.0):
    ey = eyes[0][1]
    headbone = BI['head']
    cand = BODY_V[(WV[BODY_V, headbone] + WV[BODY_V, BI['neck03']] > 0.5)]
    cz = (V[cand, 2].max() + V[cand, 2].min()) / 2
    hz = (V[cand, 2].max() - V[cand, 2].min()) / 2
    f = np.clip((V[cand, 2] - cz) / hz, -1, 1)
    line = np.interp(f, [-1, -0.45, 0.05, 0.45, 1], [ey + back_y, ey + back_y + 0.25, ey + 0.22, ey + 0.58 + front_extra, ey + 0.62 + front_extra])
    # rounded hairline: comes down lower at the temples than in the middle
    line -= temple * np.clip(np.abs(V[cand, 0]) / 0.65, 0, 1) ** 2 * (f > 0)
    sel = cand[V[cand, 1] > line]
    rd = ring_distance(sel, BODY_T)
    taper = dict(zip(sel.tolist(), np.clip(rd / 3.0, 0.15, 1)))
    rng = np.random.default_rng(7)
    noise_seed = rng.uniform(0, 6.28, 6)
    def offs(ids):
        p = V[ids]
        t = np.array([taper[i] for i in ids])
        n = (np.sin(p[:, 0] * 9 + noise_seed[0]) * np.sin(p[:, 2] * 8 + noise_seed[1]) +
             np.sin(p[:, 0] * 17 + p[:, 1] * 13 + noise_seed[2]) * 0.5)
        top = np.clip((p[:, 1] - ey) / 1.2, 0, 1)
        return (thick + mess * (0.5 + 0.5 * n) * top) * t
    def cols(ids):
        p = V[ids]
        base = hexrgb(color)
        shade = 1 + 0.12 * np.sin(p[:, 0] * 14) * np.sin(p[:, 1] * 11)
        return np.clip(base[None, :] * shade[:, None], 0, 1)
    used = shell(V, Nrm, sel, offs, cols, part)
    # fringe: pull the front hair edge down over the forehead
    if fringe:
        pos = part.pos[-1]
        fr = (np.clip((V[used, 2] - cz) / hz, -1, 1) > 0.3) & (np.array([taper[i] for i in used]) < 0.7)
        pos[fr, 1] -= fringe
        pos[fr, 2] += fringe * 0.4
    return cz, hz

# ---------------------------------------------------------------- packing
def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def pack_mesh(pos, nrm, idx, sw, uv=None, col=None):
    order, wts = skin_arrays(None, override=sw)
    m = {
        'count': len(pos),
        'pos': b64((pos * 0.1).astype(np.float32)),
        'nrm': b64(np.clip(np.round(nrm * 127), -127, 127).astype(np.int8)),
        'idx': b64(idx.astype(np.uint16 if len(pos) < 65536 else np.uint32).ravel()),
        'big': len(pos) >= 65536,
        'skinIndex': b64(order.ravel()),
        'skinWeight': b64(wts.ravel()),
    }
    if uv is not None:
        m['uv'] = b64(uv.astype(np.float32))
    if col is not None:   # vertex colours are used as linear light, so convert from sRGB
        m['col'] = b64(np.round(np.clip(col, 0, 1) ** 2.2 * 255).astype(np.uint8))
    return m

def body_mesh(V, Nrm, skip=None):
    """The skin mesh with its UVs (vertices are split where UVs differ)."""
    keymap, pos, uv, src, tris = {}, [], [], [], []
    for f in F['body']:
        ids = []
        for v, t in f:
            k = (v, t)
            if k not in keymap:
                keymap[k] = len(pos); pos.append(V[v]); uv.append(VT[t]); src.append(v)
            ids.append(keymap[k])
        quads = [[ids[0], ids[1], ids[2]]] + ([[ids[0], ids[2], ids[3]]] if len(ids) == 4 else [])
        for q in quads:
            if skip is not None and all(skip[src[i]] for i in q):
                continue
            tris.append(q)
    src = np.array(src)
    return np.array(pos), Nrm[src], np.array(tris), WV[src], np.array(uv), src

def finish(name, V, J, parts, skin_png, extra_tex=None, skip_skin=None, ground=None, outline_mask=None):
    Nrm = vertex_normals(V, BODY_T)
    out = {'name': name, 'bones': [], 'meshes': []}
    for b in KEEP:
        p = SK['bones'][b]['parent']
        out['bones'].append([b, BI[kept(p)] if p else -1, *(J[b] * 0.1).round(5).tolist()])
    pos, nrm, tris, sw, uv, src = body_mesh(V, Nrm, skip_skin)
    sm = {'kind': 'skin', 'tex': skin_png, **pack_mesh(pos, nrm, tris, sw, uv=uv)}
    if outline_mask is not None:   # how thick the cartoon outline is at each vertex (0 = none)
        sm['olw'] = b64(np.round(np.clip(outline_mask[src], 0, 1) * 255).astype(np.uint8))
        # around the lips and nostrils, point the normals forward so the folds don't turn into dark marks
        k = (1 - outline_mask[src])[:, None] * 0.9
        fwd = np.array([0, -0.05, 1.0]); fwd /= np.linalg.norm(fwd)
        nrm2 = nrm * (1 - k) + fwd[None, :] * k
        nrm2 /= np.linalg.norm(nrm2, axis=1, keepdims=True)
        sm['nrm'] = b64(np.clip(np.round(nrm2 * 127), -127, 127).astype(np.int8))
    out['meshes'].append(sm)
    for p in parts:
        if not p.pos:
            continue
        pos, col, tris, uv, sw = p.arrays()
        n = np.zeros_like(pos)
        fn = np.cross(pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]])
        for k in range(3): np.add.at(n, tris[:, k], fn)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        m = {'kind': p.name, **pack_mesh(pos, n, tris, sw, uv=uv if extra_tex and p.name in extra_tex else None, col=col)}
        if extra_tex and p.name in extra_tex:
            m['tex'] = extra_tex[p.name]
        out['meshes'].append(m)
    out['ground'] = float(ground * 0.1)
    return out

def png_b64(img):
    buf = io.BytesIO(); img.save(buf, 'PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode()

def mouth_outline_mask(V, mouth):
    """No outline (and soft shading) around the lips and nostrils, so their folds don't show as dark marks."""
    mx, my, mw = mouth
    head = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    tip = head[np.argmax(V[head, 2])]
    front = (V[:, 2] > V[tip, 2] - 1.0) & (V[:, 1] > my - 0.6)
    d1 = np.sqrt(((V[:, 0] - mx) / (mw * 1.9)) ** 2 + ((V[:, 1] - my) / 0.3) ** 2)
    d2 = np.sqrt(((V[:, 0] - V[tip, 0]) / 0.3) ** 2 + ((V[:, 1] - (V[tip, 1] - 0.12)) / 0.16) ** 2)
    m = np.clip((d1 - 0.8) / 0.4, 0, 1)      # lips only
    return np.where(front, m, 1.0)

def landmarks(V):
    eyes = []
    for g in ('helper-r-eye', 'helper-l-eye'):
        ids = np.unique(group_tris(g))
        c = V[ids].mean(0); r = (V[ids, 1].max() - V[ids, 1].min()) / 2
        eyes.append((c, r))
    teeth = np.unique(group_tris('helper-upper-teeth'))
    lower = np.unique(group_tris('helper-lower-teeth'))
    mouth_y = (V[teeth, 1].min() + V[lower, 1].max()) / 2
    mouth_w = (V[teeth, 0].max() - V[teeth, 0].min()) * 0.42
    return eyes, (0.0, mouth_y, mouth_w)

def arm_param(V, J, side):
    """0 at shoulder, 1 at elbow, 2 at wrist - for every vertex, along that arm."""
    s, e, w = J[f'upperarm01.{side}'], J[f'lowerarm01.{side}'], J[f'wrist.{side}']
    def proj(a, b):
        d = b - a; L = (d ** 2).sum()
        return ((V - a) @ d) / L
    t1 = proj(s, e); t2 = proj(e, w)
    return np.where(t1 <= 1, t1, 1 + t2)

def arm_bones_mask(side):
    names = [f'upperarm01.{side}', f'upperarm02.{side}', f'lowerarm01.{side}', f'lowerarm02.{side}', f'wrist.{side}', f'shoulder01.{side}']
    names += [b for b in KEEP if b.startswith('finger') and b.endswith('.' + side)]     # the hand counts as arm too
    return WV[:, [BI[n] for n in names]].sum(1)

# ================================================================== RAGHU
def build_raghu():
    V = shape_body(gender=1.0, age=23, muscle=0.42, weight=0.42, height=0.48, proportions=0.6,
                   race={'african': 0.25, 'asian': 0.3, 'caucasian': 0.45})
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    skin = (178, 112, 72)
    tex = face_texture(V, skin, (25, 17, 14), (138, 78, 60), eyes, mouth, blush=None, brow=1.05, lips=0.8)

    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes']}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    waist = J['spine04'][1]
    neck_base = J['neck01'][1]

    # --- kurta-shirt top (torso + sleeves rolled to mid forearm)
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)
    torso = (y > waist - 1.6) & (y < neck_base + 0.12) & (armw < 0.5)
    sleeve = (armw >= 0.5) & (armt < 1.45)
    sel = BODY_V[(torso | sleeve)[BODY_V]]
    kurta = '#bcd5ea'
    def kcol(ids):
        c = np.tile(hexrgb(kurta), (len(ids), 1))
        p = V[ids]
        plack = (np.abs(p[:, 0]) < 0.09) & (p[:, 2] > 0.3) & (p[:, 1] > neck_base - 1.7)
        c[plack] = hexrgb('#a3c1dc')
        cuff = (armw[ids] >= 0.5) & (armt[ids] > 1.25)
        c[cuff] = hexrgb('#a9c6e0')
        return c
    def koff(ids):
        o = np.full(len(ids), 0.11)
        o[armw[ids] >= 0.5] = 0.12
        o[(armw[ids] >= 0.5) & (armt[ids] > 1.25)] = 0.16
        return o
    shell(V, Nrm, sel, koff, kcol, parts['cloth'])
    # mandarin collar
    collar = BODY_V[((y > neck_base - 0.15) & (y < neck_base + 0.33) & (np.abs(V[:, 0]) < 0.62) & (WV[:, BI['head']] < 0.3))[BODY_V]]
    shell(V, Nrm, collar, 0.08, '#aac6e0', parts['cloth'])
    # lower kurta: MakeHuman's skirt helper, cut at upper thigh
    sk = group_tris('helper-skirt')
    skv = np.unique(sk)
    hem = J['upperleg01.L'][1] + (J['lowerleg01.L'][1] - J['upperleg01.L'][1]) * 0.42
    keep = skv[V[skv, 1] > hem]
    SN = vertex_normals(V, sk)
    def hoff(ids):   # a bit looser towards the hem
        return 0.17 + 0.1 * np.clip((V[ids, 1] - hem) / -0.8 + 1, 0, 1) ** 2 * 0 + 0.06 * np.clip((J['spine05'][1] - V[ids, 1]) / 2.0, 0, 1)
    def hcol(ids):
        c = np.tile(hexrgb(kurta), (len(ids), 1))
        c[V[ids, 1] < hem + 0.12] = hexrgb('#a9c6e0')
        return c
    shell(V, SN, keep, hoff, hcol, parts['cloth'], tris_src=sk)

    # --- jeans from the tights helper, waist to ankle
    tt = group_tris('helper-tights')
    tv = np.unique(tt)
    TN = vertex_normals(V, tt)
    jsel = tv[(V[tv, 1] < waist + 0.1) & (V[tv, 1] > ankle + 0.25)]
    def jcol(ids):
        p = V[ids]
        c = np.tile(hexrgb('#3f6fa3'), (len(ids), 1))
        fade = np.clip(np.sin(p[:, 1] * 2.2) * 0.5 + 0.5, 0, 1) * (p[:, 2] > 0)
        c = c * (1 - 0.18 * fade[:, None]) + hexrgb('#7aa3cf')[None, :] * 0.18 * fade[:, None]
        c[p[:, 1] < ankle + 0.55] = hexrgb('#5a86b8')       # rolled cuff
        return c
    def joff(ids):
        o = np.full(len(ids), 0.06)
        o[V[ids, 1] < ankle + 0.55] = 0.13
        return o
    shell(V, TN, jsel, joff, jcol, parts['cloth'], tris_src=tt)

    # --- shoes
    foot = BODY_V[(y[BODY_V] < ankle + 0.3)]
    def scol(ids):
        c = np.tile(hexrgb('#7a4a2c'), (len(ids), 1))
        c[V[ids, 1] < V[foot, 1].min() + 0.16] = hexrgb('#3b2a20')
        c[(V[ids, 1] > ankle + 0.12)] = hexrgb('#6a3f25')
        return c
    shell(V, Nrm, foot, 0.13, scol, parts['cloth'])
    smooth_part_last(parts['cloth'], iters=10, amount=0.7)

    # --- hair: black, messy, with a fringe
    hair_shell(V, Nrm, J, eyes, parts['hair'], '#141010', thick=0.16, mess=0.34, fringe=0.18, back_y=-0.95, front_extra=0.0)
    # extra tufts on top for the messy look
    top = BODY_V[(WV[BODY_V, BI['head']] > 0.7) & (y[BODY_V] > eyes[0][1] + 0.8)]
    rng = np.random.default_rng(3)
    for vid in rng.choice(top, 22, replace=False):
        c = V[vid] + Nrm[vid] * 0.32
        p, col, w, t = sphere(c, rng.uniform(0.13, 0.2), '#161111', onebone('head'), seg=(7, 5),
                             scale=(1.1, 0.7, 1.0))
        parts['hair'].add(p, col, np.zeros(len(p), int), t, weights=w)

    # --- eyes + lashes
    for (c, r) in [(er, rr), (el, rl)]:
        eye_mesh(c, r * 0.97, '#4a2c1a', parts['eyes'])
    for g in ['helper-l-eyelashes-1', 'helper-r-eyelashes-1']:
        t = group_tris(g); u = np.unique(t)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.01]), np.tile(hexrgb('#120c0a'), (len(u), 1)), u, remap[t])

    hide = np.zeros(N, bool)
    hide[foot] = True
    ground = V[foot, 1].min() - 0.1
    return finish('raghu', V, J, parts.values(), tex, skip_skin=hide, ground=ground, outline_mask=mouth_outline_mask(V, mouth))

# ================================================================== SAVITRI
def build_savitri(ghost=False):
    FACE = {
        'head/head-oval': 0.7, 'head/head-fat-decr': 0.35, 'head/head-scale-horiz-decr': 0.15,
        'eyes/l-eye-scale-incr': 0.55, 'eyes/r-eye-scale-incr': 0.55,
        'eyes/l-eye-height2-incr': 0.45, 'eyes/r-eye-height2-incr': 0.45,
        'eyes/l-eye-corner2-up': 0.35, 'eyes/r-eye-corner2-up': 0.35,
        'nose/nose-scale-horiz-decr': 0.35, 'nose/nose-point-width-decr': 0.45,
        'nose/nose-volume-decr': 0.4, 'nose/nose-flaring-decr': 0.45, 'nose/nose-scale-vert-decr': 0.15, 'nose/nose-scale-depth-decr': 0.35,
        'mouth/mouth-upperlip-volume-incr': 0.3, 'mouth/mouth-lowerlip-volume-incr': 0.45,
        'mouth/mouth-scale-horiz-decr': 0.35, 'mouth/mouth-cupidsbow-incr': 0.4, 'mouth/mouth-angles-up': 0.3,
        'chin/chin-width-decr': 0.35, 'chin/chin-height-decr': 0.1,
        'cheek/l-cheek-volume-incr': 0.25, 'cheek/r-cheek-volume-incr': 0.25,
        'cheek/l-cheek-bones-incr': 0.2, 'cheek/r-cheek-bones-incr': 0.2,
        'neck/neck-scale-horiz-decr': 0.35, 'neck/neck-scale-vert-incr': 0.15,
    }
    V = shape_body(gender=0.0, age=29, muscle=0.4, weight=0.36, height=0.45, proportions=0.9,
                   race={'african': 0.25, 'asian': 0.3, 'caucasian': 0.45}, face=FACE)
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    skin = (212, 140, 98) if not ghost else (170, 118, 92)
    head_front = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    nose_v = head_front[np.argmax(V[head_front, 2])]
    if ghost:
        tex = face_texture(V, skin, (35, 22, 18), (150, 70, 66), eyes, mouth, brow=0.62, lips=0.75, arch=1.4, void=True, nose=V[nose_v])
    else:
        tex = face_texture(V, skin, (38, 24, 20), (150, 72, 68), eyes, mouth, bindi=True, blush=(205, 100, 90),
                           brow=0.38, lips=1.05, arch=1.5, kajal=True, brow_gap=0.1, brow_lift=0.03, mouth_scale=0.8,
                           eye_balls=[(er, rr * 0.97), (el, rl * 0.97)])

    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes', 'saree', 'shawl']}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    navel = J['spine04'][1] - 0.25
    neck_base = J['neck01'][1]
    under_bust = J['spine02'][1] - 0.15
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)

    # --- blouse (green), short sleeves, scoop neck in front
    torso = (y > under_bust) & (y < neck_base + 0.05) & (armw < 0.5)
    scoop = (V[:, 2] > 0.2) & (y > neck_base - 0.75 + 0.5 * np.clip(np.abs(V[:, 0]) / 0.9, 0, 1) ** 2)
    sleeve = (armw >= 0.5) & (armt < 0.55)
    bsel = BODY_V[((torso & ~scoop) | sleeve)[BODY_V]]
    def bcol(ids):
        c = np.tile(hexrgb('#1f6b2a'), (len(ids), 1))
        c[(armw[ids] >= 0.5) & (armt[ids] > 0.42)] = hexrgb('#134a1b')
        c[(armw[ids] < 0.5) & (y[ids] < under_bust + 0.12)] = hexrgb('#134a1b')
        return c
    def boff(ids):
        o = np.full(len(ids), 0.05)
        o[armw[ids] >= 0.5] = 0.08
        return o
    shell(V, Nrm, bsel, boff, bcol, parts['cloth'])

    # --- saree skirt: MakeHuman's skirt helper, lengthened to the ankles and flared
    sk = group_tris('helper-skirt'); skv = np.unique(sk)
    top_y = navel + 0.45                      # (a bit higher: the waist of the saree covers the hips)
    keep = skv[V[skv, 1] < top_y + 0.05]
    SN = vertex_normals(V, sk)
    bottom_old = V[skv, 1].min()
    bottom_new = ankle - 0.42
    remap = -np.ones(N, int); remap[keep] = np.arange(len(keep))
    t_keep = sk[(remap[sk] >= 0).all(1)]
    cx, cz = V[keep, 0].mean(), V[keep, 2].mean()
    P = V[keep] + SN[keep] * 0.07
    top0 = min(top_y, V[keep, 1].max())
    t = np.clip((top0 - P[:, 1]) / (top0 - bottom_old), 0, 1)
    P[:, 1] = top_y - t * (top_y - bottom_new)
    flare = 1 + 0.16 * t ** 1.4
    P[:, 0] = cx + (P[:, 0] - cx) * flare
    P[:, 2] = cz + (P[:, 2] - cz) * flare
    ang = np.arctan2(P[:, 0] - cx, P[:, 2] - cz)          # 0 = straight front
    uv = np.stack([(ang / (2 * np.pi)) % 1.0, 1 - t], 1)
    # skin the skirt mostly to the hips so it doesn't split between the legs when walking
    sw = np.zeros((len(keep), len(KEEP)))
    sw[:, BI['root']] = 1 - 0.45 * t
    leg = np.where(P[:, 0] > cx, BI['upperleg01.L'], BI['upperleg01.R'])
    sw[np.arange(len(keep)), leg] += 0.45 * t
    parts['saree'].add(P, np.ones((len(keep), 3)), keep, remap[t_keep], uv=uv, weights=sw)

    # saree texture: plum with pleats in front and a dark border at the hem
    W_, H_ = 512, 256
    img = Image.new('RGB', (W_, H_), (122, 31, 92))
    d = ImageDraw.Draw(img)
    for k in range(9):                             # pleats around the front (u near 0 / 1)
        u = (-0.11 + k * 0.026) % 1.0
        x = int(u * W_)
        d.line([(x, 0), (x, H_)], fill=(92, 20, 68), width=3)
    for k in range(3):
        d.line([(int((0.2 + k * 0.03) * W_), 0), (int((0.2 + k * 0.03) * W_), H_)], fill=(104, 24, 78), width=2)
    d.rectangle([0, H_ - 22, W_, H_], fill=(74, 14, 52))
    d.rectangle([0, H_ - 28, W_, H_ - 24], fill=(92, 20, 68))
    d.rectangle([0, 0, W_, 6], fill=(92, 20, 68))     # tucked waist line
    saree_tex = png_b64(img)

    # --- pallu across the chest (from right waist up over the left shoulder)
    # A smooth strip laid on the front of the body along a diagonal.
    A = np.array([-0.95, navel - 0.05]); B = np.array([0.95, neck_base + 0.1])
    d_ab = B - A; L = np.linalg.norm(d_ab); dirv = d_ab / L
    side = np.array([-dirv[1], dirv[0]])
    torso_ids = BODY_V[(armw[BODY_V] < 0.3) & (V[BODY_V, 2] > -0.2) & (WV[BODY_V, BI['head']] < 0.2)]
    TP = V[torso_ids]
    nu, nv = 34, 9
    pos, col, wts, tris = [], [], [], []
    for i in range(nu + 1):
        u = i / nu
        for j in range(nv + 1):
            v = j / nv * 2 - 1
            half = 0.78 + 0.12 * u
            xy = A + dirv * (u * L * 1.05) + side * v * half
            dd = np.hypot(TP[:, 0] - xy[0], TP[:, 1] - xy[1])
            near = np.argsort(dd)[:10]
            near = near[dd[near] < 0.3] if (dd[near] < 0.3).any() else near[:3]
            k = near[np.argmax(TP[near, 2])]
            vid = torso_ids[k]
            z = TP[near, 2].max()
            pos.append([xy[0], xy[1], z + 0.15 + 0.03 * (1 - abs(v))])
            edge = abs(v) > 0.82
            col.append(hexrgb('#4a0e34') if edge else hexrgb('#7a1f5c') * (0.94 + 0.06 * math.sin(v * 7)))
            wts.append(WV[vid])
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j; b = a + nv + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    parts['cloth'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))
    smooth_part_last(parts['cloth'], iters=4, amount=0.5)

    # --- pallu hanging down the back from the left shoulder
    back_ids = BODY_V[(V[BODY_V, 2] < 0.2)]
    rows, cols = 22, 6
    sh = J['clavicle.L'] * 0.4 + J['upperarm01.L'] * 0.6
    pos, col, wts, tris = [], [], [], []
    for j in range(rows + 1):
        tj = j / rows
        yy = sh[1] + 0.3 - tj * (sh[1] + 0.3 - (J['lowerleg01.L'][1] + 0.3))
        for i in range(cols + 1):
            ti = i / cols
            xx = 0.35 + ti * (0.85 + 0.55 * tj) + tj * 0.25
            near = back_ids[np.abs(V[back_ids, 1] - yy) < 0.35]
            bz = V[near, 2].min() if len(near) else -1.0
            zz = min(bz, -0.6) - 0.16 - 0.25 * tj
            if tj < 0.08:
                zz = -0.35 - 0.55 * (tj / 0.08)
            pos.append([xx, yy, zz])
            edge = i == cols or j > rows - 2
            col.append(hexrgb('#4a0e34') if edge else hexrgb('#7a1f5c') * (0.92 + 0.08 * math.sin(i * 2.1)))
            w = np.zeros(len(KEEP))
            w[BI['clavicle.L']] = max(0, 1 - tj * 3)
            w[BI['spine01']] += min(1, tj * 3) * (1 - tj)
            w[BI['spine04']] += tj * 0.6
            w[BI['root']] += tj * 0.4
            wts.append(w)
    for j in range(rows):
        for i in range(cols):
            a = j * (cols + 1) + i; b = a + cols + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    parts['cloth'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))

    # --- hair: centre parting, smooth, dark brown, bun with a gajra
    cz, hz = hair_shell(V, Nrm, J, eyes, parts['hair'], '#2a1912', thick=0.15, mess=0.05, fringe=0, back_y=-1.05, front_extra=0.02, temple=0.32)
    smooth_part_last(parts['hair'], iters=3, amount=0.5)
    # centre parting: a thin lighter line on top of the head
    hp = parts['hair'].pos[-1]; hcol_ = parts['hair'].col[-1]
    part_line = (np.abs(hp[:, 0]) < 0.05) & (hp[:, 1] > eyes[0][1] + 0.45) & (hp[:, 2] > cz - 0.2)
    hcol_[part_line] = hexrgb('#5a3a2c')
    head_ids = BODY_V[WV[BODY_V, BI['head']] > 0.8]
    back_z = V[head_ids, 2].min()
    bun_c = np.array([0.0, eyes[0][1] - 0.45, back_z - 0.22])
    if not ghost:
        p, c, w, t = sphere(bun_c, 0.42, '#24150f', onebone('head'), seg=(16, 12), scale=(1.15, 0.9, 0.85))
        parts['hair'].add(p, c, np.zeros(len(p), int), t, weights=w)
    rng = np.random.default_rng(11)
    for k in (range(18) if not ghost else []):                                  # white jasmine
        a = -0.3 + k / 17 * 2.4
        q = bun_c + np.array([0.5 * math.cos(a), 0.36 * math.sin(a) + 0.05, 0.1])
        p, c, w, t = sphere(q, 0.065, '#f7f3ea', onebone('head'), seg=(6, 4))
        parts['hair'].add(p, c, np.zeros(len(p), int), t, weights=w)
    for k in (range(6) if not ghost else []):            # orange marigolds on her left side
        q = bun_c + np.array([0.4 + 0.03 * (k % 2), 0.25 - k * 0.1, -0.05])
        p, c, w, t = sphere(q, 0.075, '#f2891f' if k % 2 else '#f5a623', onebone('head'), seg=(7, 5))
        parts['hair'].add(p, c, np.zeros(len(p), int), t, weights=w)

    # --- eyes + lashes
    for (c, r) in [(er, rr), (el, rl)]:
        if ghost:   # normal eyes, but in deep shadow: barely visible
            eye_mesh(c, r * 0.97, '#1a0e08', parts['eyes'], sclera=(0.07, 0.06, 0.06), iris_size=0.56, catch=False)
        else:
            eye_mesh(c, r * 0.97, '#3d2214', parts['eyes'], iris_size=0.56)
    for g in ([] if ghost else ['helper-l-eyelashes-1', 'helper-r-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-2']):
        t = group_tris(g); u = np.unique(t)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.012]), np.tile(hexrgb('#120c0a'), (len(u), 1)), u, remap[t])

    # --- jewellery
    gold = '#e8b21f'
    for side in 'LR':                                    # 2 bangles on each wrist
        e, w_ = J[f'lowerarm01.{side}'], J[f'wrist.{side}']
        axis = w_ - e
        for k, tpos in enumerate([0.78, 0.86]):
            cpt = e + axis * tpos
            near = BODY_V[np.linalg.norm(V[BODY_V] - cpt, axis=1) < 0.5]
            rad = np.median(np.linalg.norm(np.cross(V[near] - cpt, axis / np.linalg.norm(axis)), axis=1))
            bw = np.zeros(len(KEEP)); bw[BI[f'lowerarm02.{side}']] = 0.5; bw[BI[f'wrist.{side}']] = 0.5
            p, c, w, t = torus(cpt, axis, rad + 0.07, 0.035, gold, bw)
            parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)
    # mangalsutra: black beads in a V on the chest, gold pendant
    chest = BODY_V[(V[BODY_V, 2] > 0.3) & (y[BODY_V] > under_bust) & (y[BODY_V] < neck_base + 0.2)]
    beads = []
    for tt_ in np.linspace(-1, 1, 23):
        xx = tt_ * 0.55
        yy = neck_base + 0.05 - (1 - abs(tt_)) * 1.05
        vid = front_point(V, xx, yy, chest)
        beads.append(V[vid] + Nrm[vid] * 0.1)
    nb = np.zeros(len(KEEP)); nb[BI['spine01']] = 0.6; nb[BI['spine02']] = 0.4
    for k, bp in enumerate(beads):
        p, c, w, t = sphere(bp, 0.03, '#111111' if k % 3 else gold, nb, seg=(5, 4))
        parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)
    p, c, w, t = sphere(beads[11] + np.array([0, -0.07, 0.02]), 0.06, gold, nb, seg=(8, 6), scale=(1, 1.2, 0.6))
    parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)
    # earrings and nose ring
    head_side = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    for sgn in ((1, -1) if not ghost else ()):
        cand = head_side[(np.abs(V[head_side, 1] - (eyes[0][1] - 0.6)) < 0.15) & (V[head_side, 0] * sgn > 0)]
        lobe = cand[np.argmax(np.abs(V[cand, 0]))]
        q = V[lobe] + np.array([0.02 * sgn, -0.12, 0.05])
        p, c, w, t = sphere(q, 0.055, gold, onebone('head'), seg=(8, 6))
        parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)
        p, c, w, t = sphere(q + np.array([0, -0.1, 0]), 0.07, gold, onebone('head'), seg=(8, 6), scale=(1, 0.7, 1))
        parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)
    nose = head_side[np.argmax(V[head_side, 2])]
    if not ghost:
        # small ring through her left nostril
        nos_cand = head_side[(V[head_side, 2] > V[nose, 2] - 0.35)]
        nostril = front_point(V, V[nose, 0] + 0.11, V[nose, 1] - 0.1, nos_cand)
        ring_c = V[nostril] + np.array([0.035, -0.04, -0.01])
        p, c, w, t = torus(ring_c, [1, 0, 0.25], 0.038, 0.008, gold, onebone('head'), seg=(16, 5))
        parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)

    # --- the red shawl (ghost only): a hood over the head and a wrap over the shoulders,
    #     leaving an opening for the face (which is a black void with red eyes)
    if ghost:
        hb = WV[:, BI['head']] + WV[:, BI['neck03']] + WV[:, BI['neck02']] + WV[:, BI['neck01']]
        hz_c = (V[head_front, 2].max() + V[head_front, 2].min()) / 2
        face_open = (V[:, 2] > hz_c + 0.15) & (y < eyes[0][1] + 0.42) & (y > eyes[0][1] - 1.15) & (np.abs(V[:, 0]) < 0.6)
        head_part = (hb > 0.4) & ~face_open & (y > eyes[0][1] - 1.6)
        chest_open = (np.abs(V[:, 0]) < 0.42) & (V[:, 2] > 0.0) & (y < neck_base + 0.1)
        upper = (armw < 0.5) & (y > navel + 0.25) & (y <= neck_base + 0.3) & ~chest_open
        arm_part = (armw >= 0.5) & (armt < 1.55)
        ssel = BODY_V[(head_part | upper | arm_part)[BODY_V]]
        rd = dict(zip(ssel.tolist(), ring_distance(ssel, BODY_T)))
        def soff(ids):
            o = np.full(len(ids), 0.2)
            o[(V[ids, 2] > 0.25) & (hb[ids] <= 0.4) & (armw[ids] < 0.5)] = 0.11    # lies flatter on the chest
            o[hb[ids] > 0.4] = 0.26
            # bulge at the back of the head where the hair bun is
            back = (hb[ids] > 0.4) & (V[ids, 2] < hz_c - 0.2)
            o[back] += 0.2
            return o
        def scol(ids):
            c = np.tile(hexrgb('#8e1b1b'), (len(ids), 1))
            p_ = V[ids]
            c *= (0.9 + 0.1 * np.sin(p_[:, 1] * 9 + p_[:, 0] * 5))[:, None]
            edge = np.array([rd[i] <= 1 for i in ids])
            c[edge] = hexrgb('#4d0a0a')
            return c
        used = shell(V, Nrm, ssel, soff, scol, parts['shawl'])
        smooth_part_last(parts['shawl'], iters=8, amount=0.5, taubin=True)
        # pull the hood forward like a ghoonghat, so the face sits deep inside it
        sp = parts['shawl'].pos[-1]
        rim = np.array([rd[i] for i in used])
        is_head = hb[used] > 0.4
        front_rim = is_head & (V[used, 2] > hz_c - 0.1) & (rim <= 4)
        k = np.clip(1 - rim / 5.0, 0, 1) * front_rim
        top = V[used, 1] > eyes[0][1] + 0.2
        sp[:, 2] += k * 0.42
        sp[:, 1] -= k * top * 0.18

    # skin hidden under clothes (saves triangles and stops skin poking through)
    hide = np.zeros(N, bool)
    covered = (y < navel - 0.35) & (armw < 0.5)
    hide[covered] = True
    ground = V[BODY_V, 1].min()
    d = finish('savitri_ghost' if ghost else 'savitri', V, J, parts.values(), tex, extra_tex={'saree': saree_tex}, skip_skin=hide, ground=ground,
               outline_mask=mouth_outline_mask(V, mouth))
    d['glowEyes'] = False
    return d

# ================================================================== BABUJI (Raghu's father, ~60)
def build_babuji():
    FACE = {'head/head-fat-decr': 0.45, 'cheek/l-cheek-volume-decr': 0.35, 'cheek/r-cheek-volume-decr': 0.35,
            'cheek/l-cheek-bones-incr': 0.25, 'cheek/r-cheek-bones-incr': 0.25,
            'neck/neck-scale-horiz-decr': 0.2, 'nose/nose-scale-vert-incr': 0.15, 'chin/chin-width-decr': 0.15,
            'eyes/l-eye-bag-incr': 0.4, 'eyes/r-eye-bag-incr': 0.4}
    V = shape_body(gender=1.0, age=60, muscle=0.35, weight=0.36, height=0.45, proportions=0.4,
                   race={'african': 0.25, 'asian': 0.3, 'caucasian': 0.45}, face=FACE)
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    skin = (166, 104, 70)
    tex = face_texture(V, skin, (95, 90, 86), (118, 66, 54), eyes, mouth, blush=None, brow=1.1, lips=0.7)

    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes']}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    waist = J['spine04'][1]
    neck_base = J['neck01'][1]
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)

    # --- loose off-white kurta, full sleeves, down to the knees
    kurta = '#efe9da'
    torso = (y > waist - 1.6) & (y < neck_base + 0.12) & (armw < 0.5)
    sleeve = (armw >= 0.5) & (armt < 1.85)
    sel = BODY_V[(torso | sleeve)[BODY_V]]
    def kcol(ids):
        c = np.tile(hexrgb(kurta), (len(ids), 1))
        p = V[ids]
        c[(np.abs(p[:, 0]) < 0.08) & (p[:, 2] > 0.3) & (p[:, 1] > neck_base - 1.4)] = hexrgb('#ddd5c2')
        return c
    shell(V, Nrm, sel, lambda ids: np.where(armw[ids] >= 0.5, 0.13, 0.13), kcol, parts['cloth'])
    collar = BODY_V[((y > neck_base - 0.15) & (y < neck_base + 0.28) & (np.abs(V[:, 0]) < 0.6) & (WV[:, BI['head']] < 0.3))[BODY_V]]
    shell(V, Nrm, collar, 0.09, '#e4dccb', parts['cloth'])
    sk = group_tris('helper-skirt'); skv = np.unique(sk)
    hem = J['lowerleg01.L'][1] + 0.3
    SN = vertex_normals(V, sk)
    shell(V, SN, skv[V[skv, 1] > hem], 0.2, kurta, parts['cloth'], tris_src=sk)

    # --- white dhoti-style loose pyjama
    tt = group_tris('helper-tights'); tv = np.unique(tt)
    TN = vertex_normals(V, tt)
    jsel = tv[(V[tv, 1] < waist + 0.1) & (V[tv, 1] > ankle + 0.2)]
    shell(V, TN, jsel, lambda ids: 0.1 + 0.1 * np.clip((J['lowerleg01.L'][1] - V[ids, 1]) / 2.5, 0, 1), '#f3efe4', parts['cloth'], tris_src=tt)
    smooth_part_last(parts['cloth'], iters=4, amount=0.5, taubin=True)

    # --- brown chappals
    foot = BODY_V[(y[BODY_V] < ankle + 0.12)]
    shell(V, Nrm, foot, 0.06, '#6b4a33', parts['cloth'])

    # --- grey hair, a little thin in front
    hair_shell(V, Nrm, J, eyes, parts['hair'], '#a39d96', thick=0.09, mess=0.06, fringe=0, back_y=-0.95, front_extra=0.16, temple=-0.12)
    # --- grey moustache (a small 3D shape under the nose)
    head = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    mx, my, mw = mouth
    must = head[(V[head, 2] > V[head, 2].max() - 0.6) & (np.abs(V[head, 0]) < mw * 1.25) &
                (V[head, 1] > my + 0.04) & (V[head, 1] < my + 0.2 - 0.12 * (np.abs(V[head, 0]) / (mw * 1.25)) ** 2)]
    shell(V, Nrm, must, 0.045, '#5f5953', parts['hair'])
    smooth_part_last(parts['hair'], iters=2, amount=0.4)
    # --- round spectacles
    frame = '#2a211c'
    for (c, r) in [(er, rr), (el, rl)]:
        p, cc, w, t = torus(c + np.array([0, 0.01, r * 2.5]), [0, 0, 1], r * 1.5, 0.011, frame, onebone('head'), seg=(22, 5))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    bridge_c = (er + el) / 2 + np.array([0, 0.03, rr * 2.6])
    p, cc, w, t = torus(bridge_c, [0, 0, 1], max(0.04, (el[0] - er[0]) / 2 - rr * 1.5), 0.011, frame, onebone('head'), seg=(10, 4))
    keep_top = p[:, 1] > bridge_c[1]
    parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    for (c, r), sgn in [((er, rr), -1), ((el, rl), 1)]:
        a = c + np.array([sgn * r * 1.5, 0.01, r * 2.5])
        b = c + np.array([sgn * (r * 1.45 + 0.05), 0.02, -0.9])
        n = 8
        segs = np.linspace(0, 1, n)
        ring = []
        for s_ in segs:
            ring.append(a + (b - a) * s_)
        for k in range(n - 1):
            p, cc, w, t = sphere(ring[k], 0.012, frame, onebone('head'), seg=(4, 3))
            parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)

    for (c, r) in [(er, rr), (el, rl)]:
        eye_mesh(c, r * 0.97, '#3a2418', parts['eyes'], iris_size=0.5)
    for g in ['helper-l-eyelashes-1', 'helper-r-eyelashes-1']:
        t = group_tris(g); u = np.unique(t)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.01]), np.tile(hexrgb('#2a201a'), (len(u), 1)), u, remap[t])

    hide = np.zeros(N, bool)
    ground = V[foot, 1].min() - 0.06
    return finish('babuji', V, J, parts.values(), tex, skip_skin=hide, ground=ground, outline_mask=mouth_outline_mask(V, mouth))


# ================================================================== KAMLA KAKI (neighbour, ~58)
def build_kamla():
    FACE = {
        'head/head-round': 0.45, 'head/head-fat-incr': 0.3, 'head/head-age-incr': 0.35,
        'cheek/l-cheek-volume-incr': 0.4, 'cheek/r-cheek-volume-incr': 0.4,
        'eyes/l-eye-bag-incr': 0.45, 'eyes/r-eye-bag-incr': 0.45,
        'nose/nose-scale-horiz-incr': 0.15 if False else 0.0,
        'mouth/mouth-scale-horiz-decr': 0.2, 'mouth/mouth-angles-up': 0.15,
        'neck/neck-scale-horiz-incr': 0.15,
    }
    FACE = {k: v for k, v in FACE.items() if v}
    V = shape_body(gender=0.0, age=58, muscle=0.3, weight=0.64, height=0.32, proportions=0.6,
                   race={'african': 0.3, 'asian': 0.3, 'caucasian': 0.4}, face=FACE)
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    skin = (194, 126, 88)
    tex = face_texture(V, skin, (96, 84, 76), (138, 82, 72), eyes, mouth, bindi=True, bindi_r=0.034,
                       brow=0.55, lips=0.75, arch=1.2, brow_gap=0.14, mouth_scale=0.85)

    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes', 'saree', 'shawl']}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    navel = J['spine04'][1] - 0.25
    neck_base = J['neck01'][1]
    under_bust = J['spine02'][1] - 0.2
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)
    OLIVE, OLIVE_D, MAROON, MUSTARD = '#6f7440', '#555a2f', '#6e2620', '#b8892e'

    # --- maroon blouse, elbow-length sleeves
    torso = (y > under_bust) & (y < neck_base + 0.05) & (armw < 0.5)
    scoop = (V[:, 2] > 0.2) & (y > neck_base - 0.5 + 0.4 * np.clip(np.abs(V[:, 0]) / 0.9, 0, 1) ** 2)
    sleeve = (armw >= 0.5) & (armt < 0.8)
    bsel = BODY_V[((torso & ~scoop) | sleeve)[BODY_V]]
    def bcol(ids):
        c = np.tile(hexrgb(MAROON), (len(ids), 1))
        c[(armw[ids] >= 0.5) & (armt[ids] > 0.68)] = hexrgb('#4c1914')
        return c
    shell(V, Nrm, bsel, lambda ids: np.where(armw[ids] >= 0.5, 0.08, 0.05), bcol, parts['cloth'])

    # --- saree skirt (helper-skirt, lengthened and flared)
    sk = group_tris('helper-skirt'); skv = np.unique(sk)
    top_y = navel + 0.45                      # (a bit higher: the waist of the saree covers the hips)
    keep = skv[V[skv, 1] < top_y + 0.05]
    SN = vertex_normals(V, sk)
    bottom_old = V[skv, 1].min()
    bottom_new = ankle - 0.3
    remap = -np.ones(N, int); remap[keep] = np.arange(len(keep))
    t_keep = sk[(remap[sk] >= 0).all(1)]
    cx, cz = V[keep, 0].mean(), V[keep, 2].mean()
    P = V[keep] + SN[keep] * 0.08
    top0 = min(top_y, V[keep, 1].max())
    t = np.clip((top0 - P[:, 1]) / (top0 - bottom_old), 0, 1)
    P[:, 1] = top_y - t * (top_y - bottom_new)
    flare = 1 + 0.12 * t ** 1.4
    P[:, 0] = cx + (P[:, 0] - cx) * flare
    P[:, 2] = cz + (P[:, 2] - cz) * flare
    ang = np.arctan2(P[:, 0] - cx, P[:, 2] - cz)
    uv = np.stack([(ang / (2 * np.pi)) % 1.0, 1 - t], 1)
    sw = np.zeros((len(keep), len(KEEP)))
    sw[:, BI['root']] = 1 - 0.45 * t
    leg = np.where(P[:, 0] > cx, BI['upperleg01.L'], BI['upperleg01.R'])
    sw[np.arange(len(keep)), leg] += 0.45 * t
    parts['saree'].add(P, np.ones((len(keep), 3)), keep, remap[t_keep], uv=uv, weights=sw)
    # cotton saree texture: olive with a small woven check, pleats in front, maroon + mustard border
    W_, H_ = 512, 256
    img = Image.new('RGB', (W_, H_), hexrgb_i(OLIVE))
    d = ImageDraw.Draw(img)
    for x in range(0, W_, 16):
        d.line([(x, 0), (x, H_)], fill=(102, 108, 58), width=1)
    for yy in range(0, H_, 16):
        d.line([(0, yy), (W_, yy)], fill=(102, 108, 58), width=1)
    for k in range(8):
        u = (-0.1 + k * 0.026) % 1.0
        d.line([(int(u * W_), 0), (int(u * W_), H_)], fill=hexrgb_i(OLIVE_D), width=3)
    d.rectangle([0, H_ - 26, W_, H_], fill=hexrgb_i(MAROON))
    d.rectangle([0, H_ - 32, W_, H_ - 27], fill=hexrgb_i(MUSTARD))
    d.rectangle([0, 0, W_, 6], fill=hexrgb_i(OLIVE_D))
    saree_tex = png_b64(img)

    # --- pallu across the chest
    A = np.array([-0.95, navel - 0.05]); B = np.array([0.95, neck_base + 0.1])
    d_ab = B - A; L = np.linalg.norm(d_ab); dirv = d_ab / L
    side = np.array([-dirv[1], dirv[0]])
    torso_ids = BODY_V[(armw[BODY_V] < 0.3) & (V[BODY_V, 2] > -0.2) & (WV[BODY_V, BI['head']] < 0.2)]
    TP = V[torso_ids]
    nu, nv = 34, 9
    pos, col, wts, tris = [], [], [], []
    for i in range(nu + 1):
        u = i / nu
        for j in range(nv + 1):
            v = j / nv * 2 - 1
            half = 0.85 + 0.12 * u
            xy = A + dirv * (u * L * 1.05) + side * v * half
            dd = np.hypot(TP[:, 0] - xy[0], TP[:, 1] - xy[1])
            near = np.argsort(dd)[:10]
            near = near[dd[near] < 0.3] if (dd[near] < 0.3).any() else near[:3]
            k = near[np.argmax(TP[near, 2])]
            vid = torso_ids[k]
            z = TP[near, 2].max()
            pos.append([xy[0], xy[1], z + 0.16 + 0.03 * (1 - abs(v))])
            edge = abs(v) > 0.8
            col.append(hexrgb(MAROON) if edge else hexrgb(OLIVE) * (0.94 + 0.06 * math.sin(v * 7)))
            wts.append(WV[vid])
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j; b = a + nv + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    parts['cloth'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))
    smooth_part_last(parts['cloth'], iters=4, amount=0.5)

    # --- grey hair with a centre parting (the front shows under the pallu)
    cz_, hz_ = hair_shell(V, Nrm, J, eyes, parts['hair'], '#9b958d', thick=0.12, mess=0.04, fringe=0, back_y=-1.0, front_extra=0.04, temple=0.25)
    smooth_part_last(parts['hair'], iters=3, amount=0.5)
    hp = parts['hair'].pos[-1]; hcol_ = parts['hair'].col[-1]
    hcol_[(np.abs(hp[:, 0]) < 0.05) & (hp[:, 1] > eyes[0][1] + 0.45)] = hexrgb('#6e6862')

    # --- the pallu over her head: a smooth hood (an ellipsoid around the skull, so the ears
    #     don't poke through), open at the face, plus the cloth hanging down her back
    head_ids = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    head_front = head_ids
    ey = eyes[0][1]
    skull = head_ids[V[head_ids, 1] > ey + 0.25]
    c0 = np.array([V[skull, 0].mean(), ey + 0.1, (V[head_ids, 2].max() + V[head_ids, 2].min()) / 2 - 0.05])
    ax = np.abs(V[skull, 0] - c0[0]).max() * 1.02
    ay = V[head_ids, 1].max() - c0[1]
    az = (V[head_ids, 2].max() - V[head_ids, 2].min()) / 2 * 0.98
    E = np.array([ax, ay, az])
    sel_h = head_ids[V[head_ids, 1] > ey - 1.05]
    fz = (V[:, 2] - c0[2]) / az
    face_open = (np.abs(V[:, 0]) < ax * 0.66) & (fz > 0.3) & (V[:, 1] < ey + 0.55)
    sel_h = sel_h[~face_open[sel_h]]
    rd = dict(zip(sel_h.tolist(), ring_distance(sel_h, BODY_T)))
    def hood_pos(ids):
        sv = (V[ids] - c0) / E
        r = np.linalg.norm(sv, axis=1, keepdims=True)
        dirn = sv / np.maximum(r, 1e-6)
        P = c0 + dirn * E * np.maximum(r, 1.0) + dirn * 0.22
        P[:, 1] = np.minimum(P[:, 1], np.maximum(V[ids, 1], P[:, 1]))
        return P
    used = shell(V, Nrm, sel_h, 0.0, OLIVE, parts['shawl'])
    sp = parts['shawl'].pos[-1]
    sp[:] = hood_pos(used)
    rim = np.array([rd[i] for i in used])
    front = fz[used] > -0.2
    sp[:, 2] += np.clip(1 - rim / 4.0, 0, 1) * front * 0.1      # the front edge comes forward a little
    colr = parts['shawl'].col[-1]
    colr[:] = hexrgb(OLIVE) * (0.93 + 0.07 * np.sin(sp[:, 1] * 9 + sp[:, 0] * 5))[:, None]
    colr[(rim <= 2) & front] = hexrgb(MAROON)
    smooth_part_last(parts['shawl'], iters=10, amount=0.5, taubin=True)

    # cloth hanging from the back of her head down to the waist
    back_ids = BODY_V[(V[BODY_V, 2] < 0.3)]
    rows, cols = 24, 12
    y_top, y_bot = ey - 0.55, navel + 0.1
    pos, col, wts, tris = [], [], [], []
    for j in range(rows + 1):
        tj = j / rows
        yy = y_top - tj * (y_top - y_bot)
        half = np.interp(tj, [0, 0.3, 0.5, 1], [ax * 1.05, ax * 1.25, 1.4, 1.15])
        for i in range(cols + 1):
            ti = i / cols * 2 - 1
            xx = ti * half
            if tj < 0.3:      # behind the head/neck: follows the hood
                zz = c0[2] - (az + 0.22) * np.sqrt(max(0.05, 1 - ti ** 2 * 0.85)) + tj * 0.4
            else:
                near = back_ids[(np.abs(V[back_ids, 1] - yy) < 0.3) & (np.abs(V[back_ids, 0] - xx) < 0.4)]
                bz = V[near, 2].min() if len(near) else -1.0
                zz = bz - 0.18 - 0.05 * (1 - ti ** 2)
            pos.append([xx, yy, zz])
            edge = abs(ti) > 0.9 or j == rows
            col.append(hexrgb(MAROON) if edge else hexrgb(OLIVE) * (0.93 + 0.07 * math.sin(ti * 6)))
            w = np.zeros(len(KEEP))
            w[BI['head']] = max(0, 1 - tj / 0.3)
            w[BI['neck01']] += min(1, tj / 0.3) * max(0, 1 - (tj - 0.3) / 0.3)
            w[BI['spine02']] += min(1, max(0, (tj - 0.3) / 0.3)) * (1 - tj) * 1.2
            w[BI['spine04']] += max(0, tj - 0.4)
            w /= w.sum()
            wts.append(w)
    for j in range(rows):
        for i in range(cols):
            a = j * (cols + 1) + i; b = a + cols + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    parts['shawl'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))
    smooth_part_last(parts['shawl'], iters=3, amount=0.5)

    # --- eyes + lashes
    for (c, r) in [(er, rr), (el, rl)]:
        eye_mesh(c, r * 0.95, '#2e1a10', parts['eyes'], iris_size=0.5)
    for g in ['helper-l-eyelashes-1', 'helper-r-eyelashes-1']:
        t_ = group_tris(g); u = np.unique(t_)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.01]), np.tile(hexrgb('#1c1410'), (len(u), 1)), u, remap[t_])

    # --- glass bangles (green and red), a gold nose stud
    for s_ in 'LR':
        e, w_ = J[f'lowerarm01.{s_}'], J[f'wrist.{s_}']
        axis = w_ - e
        for k, tpos in enumerate([0.72, 0.77, 0.82, 0.87]):
            cpt = e + axis * tpos
            near = BODY_V[np.linalg.norm(V[BODY_V] - cpt, axis=1) < 0.5]
            rad = np.median(np.linalg.norm(np.cross(V[near] - cpt, axis / np.linalg.norm(axis)), axis=1))
            bw = np.zeros(len(KEEP)); bw[BI[f'lowerarm02.{s_}']] = 0.5; bw[BI[f'wrist.{s_}']] = 0.5
            p, c, w, t_ = torus(cpt, axis, rad + 0.07, 0.03, '#2e8b3a' if k % 2 == 0 else '#b52a26', bw)
            parts['cloth'].add(p, c, np.zeros(len(p), int), t_, weights=w)
    # --- worn brown chappals
    foot = BODY_V[(y[BODY_V] < ankle + 0.1)]
    shell(V, Nrm, foot, 0.06, '#5a3b26', parts['cloth'])

    hide = np.zeros(N, bool)
    hide[(y < navel - 0.35) & (y > ankle + 0.2) & (armw < 0.5)] = True
    ground = V[foot, 1].min() - 0.06
    d_ = finish('kamla', V, J, parts.values(), tex, extra_tex={'saree': saree_tex}, skip_skin=hide, ground=ground,
                outline_mask=mouth_outline_mask(V, mouth))
    d_['glowEyes'] = False
    return d_

def hexrgb_i(h):
    return tuple(int(round(v * 255)) for v in hexrgb(h))

if __name__ == '__main__':
    import sys
    out = {}
    for fn in (build_raghu, build_savitri, lambda: build_savitri(ghost=True), build_babuji):
        d = fn()
        out[d['name']] = d
        print(d['name'], 'meshes', [(m['kind'], m['count']) for m in d['meshes']])
    js = 'window.CHARACTERS = ' + json.dumps(out, separators=(',', ':')) + ';\n'
    open('characters-data.js', 'w').write(js)
    print('size KB', len(js) // 1024)
