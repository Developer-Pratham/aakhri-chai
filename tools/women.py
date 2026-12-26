"""Village women for the stall (Chapter 1+). One general builder based on Kamla Kaki's:
a blouse, a cotton saree (skirt + pallu across the chest), and either the pallu over the
head (older women) or open hair in a bun (younger women). Options for colours, bangles,
glasses, bindi."""
import math
import numpy as np
from PIL import Image, ImageDraw
from build_chars import *
import build_chars as bc

def saree_texture(base, check, pleat, border, accent, W_=512, H_=256, motif=None):
    img = Image.new('RGB', (W_, H_), bc.hexrgb_i(base))
    d = ImageDraw.Draw(img)
    for x in range(0, W_, 16): d.line([(x, 0), (x, H_)], fill=bc.hexrgb_i(check), width=1)
    for yy in range(0, H_, 16): d.line([(0, yy), (W_, yy)], fill=bc.hexrgb_i(check), width=1)
    if motif:                                   # small printed buti (dots) all over
        for x in range(8, W_, 32):
            for yy in range(10, H_ - 40, 28):
                o = 16 if (yy // 28) % 2 else 0
                d.ellipse([x + o - 2, yy - 2, x + o + 2, yy + 2], fill=bc.hexrgb_i(motif))
    for k in range(8):                          # pleats in front
        u = (-0.1 + k * 0.026) % 1.0
        d.line([(int(u * W_), 0), (int(u * W_), H_)], fill=bc.hexrgb_i(pleat), width=3)
    d.rectangle([0, H_ - 26, W_, H_], fill=bc.hexrgb_i(border))
    d.rectangle([0, H_ - 32, W_, H_ - 27], fill=bc.hexrgb_i(accent))
    d.rectangle([0, 0, W_, 6], fill=bc.hexrgb_i(pleat))
    return bc.png_b64(img)

def build_woman(cfg):
    V = shape_body(gender=0.0, age=cfg['age'], muscle=cfg.get('muscle', 0.3), weight=cfg['weight'], height=cfg['height'],
                   proportions=cfg.get('prop', 0.6), race=cfg.get('race', {'african': 0.3, 'asian': 0.3, 'caucasian': 0.4}),
                   face={k: v for k, v in cfg.get('face', {}).items() if v})
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    tex = face_texture(V, cfg['skin'], cfg.get('brow_col', (60, 44, 36)), cfg.get('lip_col', (150, 84, 74)), eyes, mouth,
                       bindi=cfg.get('bindi', True), bindi_r=cfg.get('bindi_r', 0.03), brow=cfg.get('brow', 0.6),
                       lips=cfg.get('lips', 0.8), arch=cfg.get('arch', 1.2), brow_gap=0.14, mouth_scale=cfg.get('mouth_scale', 0.85),
                       kajal=cfg.get('kajal', False))
    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes', 'saree', 'shawl']}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    navel = J['spine04'][1] - 0.25
    neck_base = J['neck01'][1]
    under_bust = J['spine02'][1] - 0.2
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)
    BASE, CHECK, PLEAT, BORDER, ACCENT = cfg['saree']
    BLOUSE, BLOUSE_D = cfg['blouse']

    # --- blouse
    torso = (y > under_bust) & (y < neck_base + 0.05) & (armw < 0.5)
    scoop = (V[:, 2] > 0.2) & (y > neck_base - 0.5 + 0.4 * np.clip(np.abs(V[:, 0]) / 0.9, 0, 1) ** 2)
    sleeve = (armw >= 0.5) & (armt < cfg.get('sleeve', 0.8))
    bsel = BODY_V[((torso & ~scoop) | sleeve)[BODY_V]]
    def bcol(ids):
        c = np.tile(hexrgb(BLOUSE), (len(ids), 1))
        c[(armw[ids] >= 0.5) & (armt[ids] > cfg.get('sleeve', 0.8) - 0.12)] = hexrgb(BLOUSE_D)
        return c
    shell(V, Nrm, bsel, lambda ids: np.where(armw[ids] >= 0.5, 0.08, 0.05), bcol, parts['cloth'])

    # --- saree skirt (loose enough that the legs stay inside when walking)
    sk = group_tris('helper-skirt'); skv = np.unique(sk)
    top_y = navel + 0.45                      # (a bit higher: the waist of the saree covers the hips)
    keep = skv[V[skv, 1] < top_y + 0.05]
    SN = vertex_normals(V, sk)
    bottom_old = V[skv, 1].min()
    bottom_new = ankle - 0.3
    remap = -np.ones(N, int); remap[keep] = np.arange(len(keep))
    t_keep = sk[(remap[sk] >= 0).all(1)]
    cx, cz = V[keep, 0].mean(), V[keep, 2].mean()
    P = V[keep] + SN[keep] * 0.11
    top0 = min(top_y, V[keep, 1].max())
    t = np.clip((top0 - P[:, 1]) / (top0 - bottom_old), 0, 1)
    P[:, 1] = top_y - t * (top_y - bottom_new)
    flare = 1 + 0.2 * t ** 1.2
    P[:, 0] = cx + (P[:, 0] - cx) * flare
    P[:, 2] = cz + (P[:, 2] - cz) * flare
    ang = np.arctan2(P[:, 0] - cx, P[:, 2] - cz)
    uv = np.stack([(ang / (2 * np.pi)) % 1.0, 1 - t], 1)
    sw = np.zeros((len(keep), len(KEEP)))
    sw[:, BI['root']] = 1 - 0.55 * t
    leg = np.where(P[:, 0] > cx, BI['upperleg01.L'], BI['upperleg01.R'])
    sw[np.arange(len(keep)), leg] += 0.55 * t
    parts['saree'].add(P, np.ones((len(keep), 3)), keep, remap[t_keep], uv=uv, weights=sw)
    saree_tex = saree_texture(BASE, CHECK, PLEAT, BORDER, ACCENT, motif=cfg.get('motif'))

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
            col.append(hexrgb(BORDER) if edge else hexrgb(BASE) * (0.94 + 0.06 * math.sin(v * 7)))
            wts.append(WV[vid])
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j; b = a + nv + 1
            tris += [[a, b, a + 1], [a + 1, b, b + 1]]
    parts['cloth'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))
    smooth_part_last(parts['cloth'], iters=4, amount=0.5)

    # --- hair
    ey = eyes[0][1]
    hood = cfg.get('hood', True)
    hair_col = cfg['hair']
    hair_shell(V, Nrm, J, eyes, parts['hair'], hair_col, thick=0.12 if hood else 0.1, mess=0.03 if hood else 0.015, fringe=0,
               back_y=-1.0 if hood else -1.35, front_extra=0.04 if hood else 0.0, temple=0.25)
    smooth_part_last(parts['hair'], iters=3, amount=0.5)
    hp = parts['hair'].pos[-1]; hcol_ = parts['hair'].col[-1]
    hcol_[(np.abs(hp[:, 0]) < 0.05) & (hp[:, 1] > ey + 0.45)] = hexrgb(cfg.get('parting', '#3a2a22'))   # centre parting
    head_ids = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    if not hood:
        # a neat bun low at the back of the head
        bz = V[head_ids, 2].min()
        c = np.array([0.0, ey - 0.45, bz - 0.12])
        p, c_, w, t_ = sphere(c, 0.42, hair_col, onebone('head'), seg=(16, 12), scale=(1.0, 0.8, 0.75))
        c_ = c_ * (0.92 + 0.08 * np.sin(p[:, 0] * 30 + p[:, 1] * 20))[:, None]
        parts['hair'].add(p, c_, np.zeros(len(p), int), t_, weights=w)
        # the pallu falls back over her left shoulder (a short drape behind)
        back_ids = BODY_V[(V[BODY_V, 2] < 0.3)]
        rows, cols = 16, 8
        x0, x1 = 0.15, 1.1
        y_top, y_bot = neck_base + 0.05, navel + 0.4
        pos, col, wts, tris = [], [], [], []
        for j in range(rows + 1):
            tj = j / rows
            yy = y_top - tj * (y_top - y_bot)
            for i in range(cols + 1):
                ti = i / cols
                xx = x0 + ti * (x1 - x0)
                near = back_ids[(np.abs(V[back_ids, 1] - yy) < 0.3) & (np.abs(V[back_ids, 0] - xx) < 0.35)]
                bz2 = V[near, 2].min() if len(near) else -1.0
                ids_n = near[np.argsort(V[near, 2])[:3]] if len(near) else np.array([BI['spine02']])
                pos.append([xx, yy, bz2 - 0.12])
                edge = i in (0, cols) or j == rows
                col.append(hexrgb(BORDER) if edge else hexrgb(BASE) * (0.93 + 0.07 * math.sin(ti * 6)))
                wts.append(WV[ids_n].mean(0) if len(near) else onebone('spine02'))
        for j in range(rows):
            for i in range(cols):
                a = j * (cols + 1) + i; b = a + cols + 1
                tris += [[a, b, a + 1], [a + 1, b, b + 1]]
        parts['shawl'].add(np.array(pos), np.array(col), np.zeros(len(pos), int), np.array(tris), weights=np.array(wts))
        smooth_part_last(parts['shawl'], iters=2, amount=0.4)
    else:
        # the pallu over the head: a smooth hood, open at the face, hanging down the back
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
        used = shell(V, Nrm, sel_h, 0.0, BASE, parts['shawl'])
        sp = parts['shawl'].pos[-1]
        sp[:] = hood_pos(used)
        rim = np.array([rd[i] for i in used])
        front = fz[used] > -0.2
        sp[:, 2] += np.clip(1 - rim / 4.0, 0, 1) * front * 0.1
        colr = parts['shawl'].col[-1]
        colr[:] = hexrgb(BASE) * (0.93 + 0.07 * np.sin(sp[:, 1] * 9 + sp[:, 0] * 5))[:, None]
        colr[(rim <= 2) & front] = hexrgb(BORDER)
        smooth_part_last(parts['shawl'], iters=10, amount=0.5, taubin=True)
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
                if tj < 0.3:
                    zz = c0[2] - (az + 0.22) * np.sqrt(max(0.05, 1 - ti ** 2 * 0.85)) + tj * 0.4
                else:
                    near = back_ids[(np.abs(V[back_ids, 1] - yy) < 0.3) & (np.abs(V[back_ids, 0] - xx) < 0.4)]
                    bz = V[near, 2].min() if len(near) else -1.0
                    zz = bz - 0.18 - 0.05 * (1 - ti ** 2)
                pos.append([xx, yy, zz])
                edge = abs(ti) > 0.9 or j == rows
                col.append(hexrgb(BORDER) if edge else hexrgb(BASE) * (0.93 + 0.07 * math.sin(ti * 6)))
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
        eye_mesh(c, r * 0.95, cfg.get('iris', '#2e1a10'), parts['eyes'], iris_size=0.5)
    for g in ['helper-l-eyelashes-1', 'helper-r-eyelashes-1']:
        t_ = group_tris(g); u = np.unique(t_)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.01]), np.tile(hexrgb('#1c1410'), (len(u), 1)), u, remap[t_])

    # --- glasses (thin round frames + a bridge)
    if cfg.get('glasses'):
        hw = onebone('head')
        front_z = max(er[2], el[2]) + rr * 1.15
        for (c, r) in [(er, rr), (el, rl)]:
            p, c_, w, t_ = torus([c[0], c[1], front_z], [0, 0, 1], r * 1.45, 0.013, cfg['glasses'], hw, seg=(24, 4))
            parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)
        mid = [(er[0] + el[0]) / 2, (er[1] + el[1]) / 2 + rr * 0.3, front_z + 0.02]
        span = abs(er[0] - el[0]) - rr * 3.1
        p, c_, w, t_ = sphere(mid, 0.014, cfg['glasses'], hw, seg=(8, 4), scale=(max(1, span / 0.028), 1, 1))
        parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)
        for (c, r, sgn) in [(er, rr, np.sign(er[0])), (el, rl, np.sign(el[0]))]:     # arms to the ears
            a0 = np.array([c[0] + sgn * r * 1.45, c[1], front_z])
            p, c_, w, t_ = sphere(a0 + np.array([sgn * 0.05, 0, -0.55]), 0.013, cfg['glasses'], hw, seg=(6, 4), scale=(1, 1, 46))
            parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)

    # --- nose ring (on her left nostril) and gold earrings
    if cfg.get('nosering') or cfg.get('earrings'):
        hw = onebone('head')
        hv = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
        central = hv[(np.abs(V[hv, 0]) < 0.08) & (V[hv, 1] > ey - 0.6) & (V[hv, 1] < ey - 0.1)]   # the nose, below the eyes
        tip = V[central[np.argmax(V[central, 2])]]
        if cfg.get('nosering'):
            c = tip + np.array([0.12, -0.07, -0.1])
            p, c_, w, t_ = torus(c, [1, 0, 0], 0.095, 0.014, cfg['nosering'], hw, seg=(18, 4))
            parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)
        if cfg.get('earrings'):
            for sgn in (1, -1):
                band = hv[(np.abs(V[hv, 1] - (ey - 0.45)) < 0.15)]
                band = band[np.sign(V[band, 0]) == sgn]
                e = V[band[np.argmax(np.abs(V[band, 0]))]]
                lobe = np.array([e[0] + sgn * 0.02, ey - 0.62, e[2]])
                p, c_, w, t_ = sphere(lobe, 0.06, cfg['earrings'], hw, seg=(10, 8))
                parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)
                p, c_, w, t_ = sphere(lobe + np.array([0, -0.12, 0]), 0.075, cfg['earrings'], hw, seg=(10, 8), scale=(1, 0.8, 1))   # the jhumka bell
                parts['cloth'].add(p, c_, np.zeros(len(p), int), t_, weights=w)

    # --- bangles
    bangles = cfg.get('bangles', ['#2e8b3a', '#c9a227'])
    for s_ in 'LR':
        e, w_ = J[f'lowerarm01.{s_}'], J[f'wrist.{s_}']
        axis = w_ - e
        for k, tpos in enumerate([0.72, 0.77, 0.82, 0.87][:cfg.get('n_bangles', 4)]):
            cpt = e + axis * tpos
            near = BODY_V[np.linalg.norm(V[BODY_V] - cpt, axis=1) < 0.5]
            rad = np.median(np.linalg.norm(np.cross(V[near] - cpt, axis / np.linalg.norm(axis)), axis=1))
            bw = np.zeros(len(KEEP)); bw[BI[f'lowerarm02.{s_}']] = 0.5; bw[BI[f'wrist.{s_}']] = 0.5
            p, c, w, t_ = torus(cpt, axis, rad + 0.07, 0.03, bangles[k % len(bangles)], bw)
            parts['cloth'].add(p, c, np.zeros(len(p), int), t_, weights=w)
    # --- chappals
    foot = BODY_V[(y[BODY_V] < ankle + 0.1)]
    shell(V, Nrm, foot, 0.06, cfg.get('chappal', '#5a3b26'), parts['cloth'])

    hide = np.zeros(N, bool)
    hide[(y < navel - 0.35) & (y > ankle + 0.2) & (armw < 0.5)] = True
    ground = V[foot, 1].min() - 0.06
    d_ = finish(cfg['name'], V, J, parts.values(), tex, extra_tex={'saree': saree_tex}, skip_skin=hide, ground=ground,
                outline_mask=mouth_outline_mask(V, mouth))
    d_['glowEyes'] = False
    return d_

WOMEN = [
    # Phoolmati: the village's chief gossip. Sixties, plump, a mustard cotton saree with a dark green border,
    # the pallu over her head, grey hair, a big bindi, gold and green bangles
    dict(name='phoolmati', age=66, weight=0.95, height=0.1, prop=0.45, skin=(192, 130, 94),
         face={'head/head-round': 0.7, 'head/head-fat-incr': 0.6, 'head/head-age-incr': 0.4,
               'cheek/l-cheek-volume-incr': 0.4, 'cheek/r-cheek-volume-incr': 0.4, 'mouth/mouth-angles-up': 0.3,
               'neck/neck-scale-horiz-incr': 0.4, 'chin/chin-width-incr': 0.4, 'nose/nose-scale-horiz-incr': 0.3},
         brow_col=(120, 112, 104), lip_col=(140, 78, 70), bindi_r=0.03, brow=0.45, lips=0.8, arch=1.35,
         saree=('#9a7bb8', '#8c6eab', '#7a5c99', '#4a2a6a', '#d0a92c'), motif='#efe6f3', blouse=('#c9a032', '#a8842a'),
         hair='#dcd8d0', parting='#a8a29a', hood=False, bangles=['#c9a227', '#7a3a9a'], n_bangles=4, sleeve=0.82,
         nosering='#d4af37', earrings='#d4af37', chappal='#3a2a1c'),
    # Sunita: her bahu, the young schoolteacher. Twenties, slim, a pale blue printed saree with a navy border,
    # hair in a neat bun, small bindi, kajal, thin round glasses, a few thin gold bangles
    dict(name='sunita', age=27, weight=0.4, height=0.55, prop=0.75, skin=(196, 136, 100),
         face={'head/head-oval': 0.4, 'cheek/l-cheek-bones-incr': 0.2, 'cheek/r-cheek-bones-incr': 0.2,
               'mouth/mouth-angles-up': 0.1, 'nose/nose-scale-horiz-decr': 0.15},
         brow_col=(40, 30, 26), lip_col=(160, 82, 80), bindi_r=0.022, brow=0.75, lips=0.95, arch=1.25, kajal=True,
         saree=('#86afc8', '#78a0b8', '#5f87a0', '#24365e', '#e8e2d0'), motif='#f2efe6', blouse=('#24365e', '#1a2848'),
         hair='#1a1412', parting='#110c0a', hood=False, bangles=['#c9a227'], n_bangles=2, sleeve=0.72,
         chappal='#7a4a2a'),
]

if __name__ == '__main__':
    import sys, time, pack
    names = sys.argv[1:] or [w['name'] for w in WOMEN]
    for w in WOMEN:
        if w['name'] not in names: continue
        t = time.time()
        d = build_woman(w)
        print(w['name'], [(m['kind'], m['count']) for m in d['meshes']], pack.pack(d, f'{bc.OUT}{w["name"]}.js', tex_size=512), '%.0fs' % (time.time() - t), flush=True)
