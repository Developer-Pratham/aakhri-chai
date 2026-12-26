"""Chapter 0 villagers. One general builder for village men (and a boy),
with options for clothes, hair and small things like a gamchha or a cap."""
import math
import numpy as np
from PIL import Image, ImageDraw
from build_chars import *          # body shaping, clothes shells, faces, packing helpers
import build_chars as bc

def check_texture(c1, c2, c3=None, size=256, cell=16):
    """Checked cloth (lungi): stripes of c2 across and down over c1; where they cross it's darker."""
    x = np.arange(size)
    col = ((x // cell) % 2 == 0).astype(float)
    m = 0.5 * col[None, :] + 0.5 * col[:, None]               # 0, 0.5 or 1
    a, b2 = np.array(bc.hexrgb_i(c1), float), np.array(bc.hexrgb_i(c2), float)
    img = a[None, None, :] * (1 - m[..., None]) + b2[None, None, :] * m[..., None]
    if c3:
        line = ((x % (cell * 2)) == cell * 2 - 1)
        img[line[None, :] | line[:, None]] = bc.hexrgb_i(c3)
    return bc.png_b64(Image.fromarray(img.astype(np.uint8)))

def cloth_ring(part, c, rx, rz, r, color, bone_w, tilt=(0, 1, 0)):
    """A smooth roll of cloth (a torus squashed to fit an oval head or neck)."""
    p, cc, w, t = torus(c, tilt, rx, r, color, bone_w, seg=(28, 8))
    p[:, 2] = c[2] + (p[:, 2] - c[2]) * (rz / rx)
    part.add(p, cc, np.zeros(len(p), int), t, weights=w)

def head_ring(V, J, eyes, y_off, extra):
    """Centre and radius of the head at a height (for a gamchha or cap)."""
    head = BODY_V[WV[BODY_V, BI['head']] > 0.8]
    yy = eyes[0][1] + y_off
    near = head[np.abs(V[head, 1] - yy) < 0.12]
    c = np.array([V[near, 0].mean(), yy, (V[near, 2].max() + V[near, 2].min()) / 2])
    rx = (V[near, 0].max() - V[near, 0].min()) / 2
    rz = (V[near, 2].max() - V[near, 2].min()) / 2
    return c, rx + extra, rz + extra

def ring_of_spheres(part, c, rx, rz, r, color, bone_w, n=22, tilt=0.0, seg=(6, 5)):
    for k in range(n):
        a = k / n * 2 * math.pi
        p = c + np.array([math.cos(a) * rx, tilt * math.sin(a), math.sin(a) * rz])
        pp, cc, w, t = sphere(p, r, color, bone_w, seg=seg)
        part.add(pp, cc, np.zeros(len(pp), int), t, weights=w)

def build_man(cfg):
    V = shape_body(gender=1.0, age=cfg['age'], muscle=cfg.get('muscle', 0.45), weight=cfg.get('weight', 0.45),
                   height=cfg.get('height', 0.5), proportions=cfg.get('prop', 0.5),
                   race=cfg.get('race', {'african': 0.3, 'asian': 0.3, 'caucasian': 0.4}), face=cfg.get('face'))
    J = joints(V)
    Nrm = vertex_normals(V, BODY_T)
    (er, rr), (el, rl) = landmarks(V)[0]
    eyes = [(er[0], er[1], rr), (el[0], el[1], rl)]
    mouth = landmarks(V)[1]
    skin = cfg['skin']
    tex = face_texture(V, skin, cfg.get('brow_col', (28, 20, 16)), cfg.get('lip_col', (130, 74, 58)), eyes, mouth,
                       brow=cfg.get('brow', 1.1), lips=0.75, stubble=cfg.get('stubble'))
    parts = {k: Part(k) for k in ['cloth', 'hair', 'eyes', 'saree']}
    extra_tex = {}
    y = V[:, 1]
    ankle = (J['foot.L'][1] + J['foot.R'][1]) / 2
    waist = J['spine04'][1]
    neck_base = J['neck01'][1]
    armL, armR = arm_param(V, J, 'L'), arm_param(V, J, 'R')
    armw = arm_bones_mask('L') + arm_bones_mask('R')
    armt = np.where(V[:, 0] > 0, armL, armR)
    knee = J['lowerleg01.L'][1]

    # ---------- top ----------
    top = cfg['top']
    tcol, tcol2 = top['color'], top.get('color2', top['color'])
    def pattern(ids):
        c = np.tile(hexrgb(tcol), (len(ids), 1))
        p = V[ids]
        if top.get('pattern') == 'check':
            # wide flannel checks: dark bands down and across; darkest where they cross
            bx = (np.floor(p[:, 0] / 0.5) % 2 == 0).astype(float)
            by = (np.floor(p[:, 1] / 0.5) % 2 == 0).astype(float)
            m = (0.5 * bx + 0.5 * by)[:, None]
            c = hexrgb(tcol)[None, :] * (1 - m) + hexrgb(tcol2)[None, :] * m
        elif top.get('pattern') == 'stripe':
            c[(np.floor(p[:, 0] / 0.12) % 3) == 0] = hexrgb(tcol2)
        if top['kind'] in ('shirt', 'kurta'):
            plack = (np.abs(p[:, 0]) < 0.08) & (p[:, 2] > 0.3) & (p[:, 1] > neck_base - 1.8)
            c[plack] = c[plack] * 0.9
        return c
    if top['kind'] == 'vest':          # sleeveless baniyan
        torso = (y > waist - 0.9) & (y < neck_base - 0.05) & (armw < 0.3)
        scoop = (np.abs(V[:, 0]) < 0.45) & (y > neck_base - 0.65)
        sel = BODY_V[(torso & ~scoop)[BODY_V]]
        shell(V, Nrm, sel, 0.07, pattern, parts['cloth'])
    else:
        sleeve_len = top.get('sleeve', 1.45)
        torso = (y > waist - 1.2) & (y < neck_base + 0.12) & (armw < 0.5)
        sleeve = (armw >= 0.5) & (armt < sleeve_len)
        sel = BODY_V[(torso | sleeve)[BODY_V]]
        def toff(ids):
            o = np.full(len(ids), top.get('loose', 0.11))
            o[armw[ids] >= 0.5] = 0.12
            return o
        shell(V, Nrm, sel, toff, pattern, parts['cloth'])
        collar = BODY_V[((y > neck_base - 0.15) & (y < neck_base + 0.3) & (np.abs(V[:, 0]) < 0.62) & (WV[:, BI['head']] < 0.3))[BODY_V]]
        shell(V, Nrm, collar, 0.09, hexrgb(tcol2) * 0.92 if top['kind'] == 'shirt' else tcol, parts['cloth'])
        # the lower part (over the hips): kurta down to the knee, shirt to the upper thigh
        sk = group_tris('helper-skirt'); skv = np.unique(sk)
        hem = {'hip': J['upperleg01.L'][1] - 0.15, 'thigh': J['upperleg01.L'][1] + (knee - J['upperleg01.L'][1]) * 0.42,
               'knee': knee + 0.3}[top.get('hem', 'hip')]
        SN = vertex_normals(V, sk)
        shell(V, SN, skv[V[skv, 1] > hem], 0.17 + top.get('loose', 0.11) - 0.11, pattern, parts['cloth'], tris_src=sk)

    # ---------- waistcoat (Nehru jacket) ----------
    if cfg.get('waistcoat'):
        wc = cfg['waistcoat']
        torso = (y > waist - 1.0) & (y < neck_base + 0.05) & (armw < 0.35)
        opening = (V[:, 2] > 0.2) & (np.abs(V[:, 0]) < 0.06 + 0.25 * np.clip((y - (neck_base - 1.1)) / 1.0, 0, 1))
        sel = BODY_V[(torso & ~opening)[BODY_V]]
        def wcol(ids):
            c = np.tile(hexrgb(wc), (len(ids), 1))
            p = V[ids]
            c *= (0.95 + 0.05 * np.sin(p[:, 1] * 20))[:, None]
            return c
        shell(V, Nrm, sel, 0.2, wcol, parts['cloth'])
        sk = group_tris('helper-skirt'); skv = np.unique(sk)
        SN = vertex_normals(V, sk)
        wsel = skv[(V[skv, 1] > J['upperleg01.L'][1] - 0.2) & ~((V[skv, 2] > 0.2) & (np.abs(V[skv, 0]) < 0.3))]
        shell(V, SN, wsel, 0.26, wc, parts['cloth'], tris_src=sk)
        # gold buttons
        for k in range(4):
            vid = front_point(V, 0.12, neck_base - 0.35 - k * 0.35, BODY_V[(V[BODY_V, 2] > 0.3)])
            p, c, w, t = sphere(V[vid] + Nrm[vid] * 0.24, 0.03, '#d8a920', WV[vid], seg=(6, 4))
            parts['cloth'].add(p, c, np.zeros(len(p), int), t, weights=w)

    # ---------- bottom ----------
    bot = cfg['bottom']
    tt = group_tris('helper-tights'); tv = np.unique(tt)
    TN = vertex_normals(V, tt)
    if bot['kind'] in ('pants', 'pyjama', 'shorts'):
        low = {'pants': ankle + 0.25, 'pyjama': ankle + 0.2, 'shorts': knee + 0.35}[bot['kind']]
        jsel = tv[(V[tv, 1] < waist + 0.1) & (V[tv, 1] > low)]
        def boff(ids):
            if bot['kind'] == 'pyjama':
                return 0.1 + 0.1 * np.clip((knee - V[ids, 1]) / 2.5, 0, 1)
            if bot['kind'] == 'shorts':
                return np.full(len(ids), 0.12)
            return np.full(len(ids), 0.08)
        def bcol(ids):
            c = np.tile(hexrgb(bot['color']), (len(ids), 1))
            c *= (0.94 + 0.06 * np.sin(V[ids, 1] * 3))[:, None]
            return c
        shell(V, TN, jsel, boff, bcol, parts['cloth'], tris_src=tt)
    else:   # lungi / dhoti: a cloth tube from the waist to the ankles, with a check texture
        sk = group_tris('helper-skirt'); skv = np.unique(sk)
        top_y = waist - 0.2
        keep = skv[V[skv, 1] < top_y + 0.05]
        SN = vertex_normals(V, sk)
        bottom_old = V[skv, 1].min()
        bottom_new = ankle - (0.2 if bot['kind'] == 'lungi' else 0.9)
        remap = -np.ones(N, int); remap[keep] = np.arange(len(keep))
        t_keep = sk[(remap[sk] >= 0).all(1)]
        cx, cz = V[keep, 0].mean(), V[keep, 2].mean()
        P = V[keep] + SN[keep] * 0.12
        t = np.clip((top_y - P[:, 1]) / (top_y - bottom_old), 0, 1)
        P[:, 1] = top_y - t * (top_y - bottom_new)
        fl = 1 + 0.24 * t ** 1.2          # wider at the bottom, so the legs have room to move inside
        P[:, 0] = cx + (P[:, 0] - cx) * fl; P[:, 2] = cz + (P[:, 2] - cz) * fl
        ang = np.arctan2(P[:, 0] - cx, P[:, 2] - cz)
        uv = np.stack([(ang / (2 * np.pi)) % 1.0, 1 - t], 1)
        sw = np.zeros((len(keep), len(KEEP)))
        sw[:, BI['root']] = 1 - 0.72 * t
        leg = np.where(P[:, 0] > cx, BI['upperleg01.L'], BI['upperleg01.R'])
        sw[np.arange(len(keep)), leg] += 0.72 * t     # the bottom of the lungi moves with the legs
        parts['saree'].add(P, np.ones((len(keep), 3)), keep, remap[t_keep], uv=uv, weights=sw)
        extra_tex['saree'] = check_texture(bot['color'], bot.get('color2', '#ffffff'), bot.get('color3'), size=512, cell=14)

    # ---------- feet ----------
    foot = BODY_V[(y[BODY_V] < ankle + (0.3 if cfg.get('feet') == 'shoes' else 0.1))]
    fcol = cfg.get('feet_col', '#5a3b26')
    shell(V, Nrm, foot, 0.13 if cfg.get('feet') == 'shoes' else 0.06, fcol, parts['cloth'])
    smooth_part_last(parts['cloth'], iters=6, amount=0.6)

    # ---------- hair ----------
    h = cfg['hair']
    hair_shell(V, Nrm, J, eyes, parts['hair'], h['color'], thick=h.get('thick', 0.12), mess=h.get('mess', 0.08),
               fringe=h.get('fringe', 0), back_y=-0.95, front_extra=h.get('front', 0.05), temple=h.get('temple', 0.0))
    smooth_part_last(parts['hair'], iters=2, amount=0.4)
    if h.get('tufts'):
        top_ids = BODY_V[(WV[BODY_V, BI['head']] > 0.7) & (y[BODY_V] > eyes[0][1] + 0.8)]
        rng = np.random.default_rng(5)
        for vid in rng.choice(top_ids, h['tufts'], replace=False):
            p, col, w, t = sphere(V[vid] + Nrm[vid] * 0.25, rng.uniform(0.12, 0.17), h['color'], onebone('head'), seg=(7, 5), scale=(1.1, 0.7, 1.0))
            parts['hair'].add(p, col, np.zeros(len(p), int), t, weights=w)

    # ---------- moustache ----------
    head = BODY_V[(WV[BODY_V, BI['head']] > 0.8)]
    if cfg.get('moustache'):
        m = cfg['moustache']
        mx, my, mw = mouth
        wide = m.get('wide', 1.25)
        must = head[(V[head, 2] > V[head, 2].max() - 0.6) & (np.abs(V[head, 0]) < mw * wide) &
                    (V[head, 1] > my + 0.04) & (V[head, 1] < my + 0.22 - 0.12 * (np.abs(V[head, 0]) / (mw * wide)) ** 2)]
        used = shell(V, Nrm, must, m.get('thick', 0.05), m['color'], parts['hair'])
        if m.get('curl'):       # handlebar: the ends curl up
            hp = parts['hair'].pos[-1]
            k = np.clip((np.abs(V[used, 0]) - mw * 0.8) / (mw * 0.5), 0, 1)
            hp[:, 1] += k * m['curl']
            hp[:, 0] += np.sign(V[used, 0]) * k * 0.08
        smooth_part_last(parts['hair'], iters=2, amount=0.4)

    # ---------- extras ----------
    ex = cfg.get('extras', {})
    if 'head_gamchha' in ex:          # cloth wrapped round the head like a small turban: two smooth rolls and a top
        c, rx, rz = head_ring(V, J, eyes, 0.5, 0.06)
        cols = ex['head_gamchha']
        cloth_ring(parts['cloth'], c, rx, rz, 0.1, cols[0], onebone('head'))
        cloth_ring(parts['cloth'], c + np.array([0, 0.15, -0.02]), rx * 0.95, rz * 0.95, 0.1, cols[1], onebone('head'), tilt=(0, 1, -0.12))
        p, cc, w, t = sphere(c + np.array([0, 0.27, -0.04]), 1.0, cols[0], onebone('head'), seg=(14, 8), scale=(rx * 0.92, 0.28, rz * 0.92))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
        p, cc, w, t = sphere(c + np.array([rx * 0.55, 0.12, -rz * 0.85]), 0.12, cols[-1], onebone('head'), seg=(8, 6), scale=(1, 0.8, 1))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    if 'neck_gamchha' in ex:          # a gamchha round the neck, its two ends hanging down the chest
        nb = np.zeros(len(KEEP)); nb[BI['spine01']] = 0.5; nb[BI['neck01']] = 0.5
        nc = J['neck01'] + np.array([0, -0.08, 0])
        near = BODY_V[(np.abs(V[BODY_V, 1] - nc[1]) < 0.15) & (np.abs(V[BODY_V, 0]) < 0.9)]
        rx = (V[near, 0].max() - V[near, 0].min()) / 2 + 0.16
        rz = (V[near, 2].max() - V[near, 2].min()) / 2 + 0.16
        cz = (V[near, 2].max() + V[near, 2].min()) / 2
        cloth_ring(parts['cloth'], np.array([0, nc[1], cz]), rx, rz, 0.13, ex['neck_gamchha'], nb, tilt=(0, 1, 0.25))
        chest = BODY_V[(V[BODY_V, 2] > 0.2)]
        for side in (-1, 1):
            vid = front_point(V, side * 0.4, nc[1] - 0.75, chest)
            p, cc, w, t = sphere(V[vid] + Nrm[vid] * 0.2, 1.0, ex['neck_gamchha'], WV[vid], seg=(10, 6), scale=(0.17, 0.62, 0.07))
            parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    if 'cap' in ex:                   # postman's khaki cap with a short visor
        c, rx, rz = head_ring(V, J, eyes, 0.62, 0.08)
        p, cc, w, t = sphere(c + np.array([0, 0.12, 0]), 1.0, ex['cap'], onebone('head'), seg=(16, 10), scale=(rx, 0.42, rz))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
        ring_of_spheres(parts['cloth'], c - np.array([0, 0.05, 0]), rx, rz, 0.07, ex['cap'], onebone('head'), n=28)
        p, cc, w, t = sphere(c + np.array([0, -0.06, rz + 0.12]), 1.0, '#4a4430', onebone('head'), seg=(12, 4), scale=(rx * 0.75, 0.03, 0.28))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    if 'chain' in ex:                 # gold chain
        chest = BODY_V[(V[BODY_V, 2] > 0.3) & (y[BODY_V] < neck_base + 0.2)]
        nb = np.zeros(len(KEEP)); nb[BI['spine01']] = 0.6; nb[BI['spine02']] = 0.4
        for tt_ in np.linspace(-1, 1, 21):
            vid = front_point(V, tt_ * 0.5, neck_base - (1 - abs(tt_) ** 1.5) * 0.7, chest)
            p, cc, w, t = sphere(V[vid] + Nrm[vid] * 0.17, 0.035, '#e3b51e', nb, seg=(5, 4))
            parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
    if 'bag' in ex:                   # postman's satchel on the right hip, strap across the chest
        hip = J['upperleg01.R'] + np.array([-0.35, 0.2, 0.1])
        bw_ = np.zeros(len(KEEP)); bw_[BI['root']] = 1
        p, cc, w, t = sphere(hip, 1.0, ex['bag'], bw_, seg=(6, 4), scale=(0.18, 0.5, 0.55))
        parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)
        body_ids = BODY_V[(armw[BODY_V] < 0.3)]
        for tt_ in np.linspace(0, 1, 18):
            xx = 0.55 - tt_ * 1.0; yy = neck_base - 0.1 - tt_ * 2.0
            vid = front_point(V, xx, yy, body_ids[V[body_ids, 2] > 0])
            p, cc, w, t = sphere(V[vid] + Nrm[vid] * 0.17, 0.045, ex['bag'], WV[vid], seg=(5, 3))
            parts['cloth'].add(p, cc, np.zeros(len(p), int), t, weights=w)

    # ---------- eyes ----------
    for (c, r) in [(er, rr), (el, rl)]:
        eye_mesh(c, r * 0.96, cfg.get('iris', '#3a2418'), parts['eyes'], iris_size=0.5)
    for g in ['helper-l-eyelashes-1', 'helper-r-eyelashes-1']:
        t = group_tris(g); u = np.unique(t)
        remap = -np.ones(N, int); remap[u] = np.arange(len(u))
        parts['eyes'].add(V[u] + np.array([0, 0.005, 0.01]), np.tile(hexrgb('#1a1310'), (len(u), 1)), u, remap[t])

    hide = np.zeros(N, bool)
    if cfg.get('feet') == 'shoes':
        hide[foot] = True
    ground = V[foot, 1].min() - (0.1 if cfg.get('feet') == 'shoes' else 0.06)
    return finish(cfg['name'], V, J, parts.values(), tex, extra_tex=extra_tex or None, skip_skin=hide, ground=ground,
                  outline_mask=mouth_outline_mask(V, mouth))

VILLAGERS = [
    # Jaggi: the truck driver. Big, strong, a checked shirt, gamchha on his neck, thick moustache, stubble
    dict(name='jaggi', age=36, muscle=0.62, weight=0.62, height=0.6, prop=0.4, skin=(156, 96, 62),
         face={'head/head-fat-incr': 0.25, 'chin/chin-width-incr': 0.35, 'neck/neck-scale-horiz-incr': 0.3},
         stubble=((40, 30, 26), 0.45),
         top=dict(kind='shirt', color='#8e2a2a', color2='#2a2226', pattern='check', sleeve=0.75, hem='hip'),
         bottom=dict(kind='pants', color='#3e3a36'), feet='shoes', feet_col='#2a2422',
         hair=dict(color='#151010', thick=0.12, mess=0.12, front=0.05),
         moustache=dict(color='#151010', thick=0.07, wide=1.35), extras={'neck_gamchha': '#c8541e'}),
    # Bhola: the milkman. Vest, checked lungi, gamchha on his head
    dict(name='bhola', age=46, muscle=0.5, weight=0.52, height=0.45, prop=0.3, skin=(146, 90, 58),
         face={'head/head-round': 0.3, 'cheek/l-cheek-volume-incr': 0.25, 'cheek/r-cheek-volume-incr': 0.25},
         top=dict(kind='vest', color='#efeae0'), bottom=dict(kind='lungi', color='#2c5f8a', color2='#e8e4dc', color3='#1d3e5c'),
         feet='chappal', hair=dict(color='#1a1514', thick=0.1, front=0.1),
         moustache=dict(color='#1a1514', thick=0.05), extras={'head_gamchha': ['#e9e4d6', '#3f7d4a', '#e9e4d6']}),
    # Ramdeen: thin old farmer. Short kurta, dhoti-like pyjama, red checked gamchha as a turban
    dict(name='ramdeen', age=56, muscle=0.35, weight=0.22, height=0.42, prop=0.3, skin=(134, 82, 52),
         face={'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4, 'cheek/l-cheek-bones-incr': 0.3,
               'cheek/r-cheek-bones-incr': 0.3, 'eyes/l-eye-bag-incr': 0.5, 'eyes/r-eye-bag-incr': 0.5, 'head/head-age-incr': 0.4},
         brow_col=(80, 72, 66), stubble=((150, 140, 130), 0.35),
         top=dict(kind='kurta', color='#e6dfcf', sleeve=1.6, hem='thigh', loose=0.13), bottom=dict(kind='pyjama', color='#ebe6da'),
         feet='chappal', feet_col='#4a3020', hair=dict(color='#5a5550', thick=0.08, front=0.15),
         moustache=dict(color='#6a645e', thick=0.045), extras={'head_gamchha': ['#b5302a', '#e8e0d0', '#b5302a']}),
    # Chhotu: Ramdeen's grandson, about 10. School shirt and shorts, messy hair
    dict(name='chhotu', age=10, muscle=0.4, weight=0.4, height=0.45, prop=0.2, skin=(168, 106, 68),
         face={'eyes/l-eye-scale-incr': 0.3, 'eyes/r-eye-scale-incr': 0.3},
         top=dict(kind='shirt', color='#f2f0ea', color2='#dedbd3', sleeve=0.6, hem='hip'),
         bottom=dict(kind='shorts', color='#27324a'), feet='chappal', feet_col='#2f4f8a',
         hair=dict(color='#120e0c', thick=0.14, mess=0.25, fringe=0.12, front=0.0, tufts=12)),
    # Dinesh: the postman. Khaki uniform and cap, a brown bag
    dict(name='dinesh', age=42, muscle=0.42, weight=0.46, height=0.5, prop=0.5, skin=(164, 104, 68),
         face={'head/head-oval': 0.3, 'nose/nose-scale-vert-incr': 0.2},
         top=dict(kind='shirt', color='#b4a275', color2='#a2915f', sleeve=1.85, hem='hip'),
         bottom=dict(kind='pants', color='#a8966a'), feet='shoes', feet_col='#2b2119',
         hair=dict(color='#191312', thick=0.1, front=0.05),
         moustache=dict(color='#191312', thick=0.035, wide=1.1), extras={'cap': '#a8966a', 'bag': '#6b4426'}),
    # Bhairav Singh, the Sarpanch: heavy, white kurta, maroon waistcoat, gold chain, big curled moustache
    dict(name='sarpanch', age=58, muscle=0.45, weight=0.85, height=0.55, prop=0.3, skin=(176, 116, 80),
         face={'head/head-fat-incr': 0.45, 'chin/chin-width-incr': 0.3, 'cheek/l-cheek-volume-incr': 0.4,
               'cheek/r-cheek-volume-incr': 0.4, 'neck/neck-scale-horiz-incr': 0.4},
         brow_col=(60, 55, 52), brow=1.3,
         top=dict(kind='kurta', color='#f4f1e8', sleeve=1.85, hem='knee', loose=0.14), bottom=dict(kind='pyjama', color='#f6f3ec'),
         waistcoat='#5a1f1f', feet='shoes', feet_col='#6a3a1e',
         hair=dict(color='#3a3634', thick=0.11, front=0.12, temple=-0.1),
         moustache=dict(color='#2e2a28', thick=0.08, wide=1.5, curl=0.18), extras={'chain': True}),
    # Munshi: the Sarpanch's clerk (seen in 2006). Thin, grey half-sleeve shirt tucked into dark trousers, oiled hair, thin moustache
    dict(name='munshi', age=34, muscle=0.35, weight=0.3, height=0.5, prop=0.45, skin=(150, 94, 60),
         face={'cheek/l-cheek-volume-decr': 0.3, 'cheek/r-cheek-volume-decr': 0.3, 'nose/nose-scale-vert-incr': 0.25, 'head/head-oval': 0.3},
         top=dict(kind='shirt', color='#8a8f94', color2='#7a7f84', sleeve=0.65, hem='hip'),
         bottom=dict(kind='pants', color='#3a3026'), feet='shoes', feet_col='#2a1e16',
         hair=dict(color='#100c0b', thick=0.09, front=0.0),
         moustache=dict(color='#100c0b', thick=0.03, wide=1.0)),
]

if __name__ == '__main__':
    import sys, pack
    names = sys.argv[1:] or [v['name'] for v in VILLAGERS]
    for v in VILLAGERS:
        if v['name'] not in names: continue
        d = build_man(v)
        print(v['name'], [(m['kind'], m['count']) for m in d['meshes']], pack.pack(d, f'{bc.OUT}{v["name"]}.js', tex_size=512))
