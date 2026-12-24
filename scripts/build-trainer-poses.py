#!/usr/bin/env python3
"""Poses extras dos treinadores no mundo: correr, erguer, pescar, montar, nadar, dormir, acenar.
Mesmo molde de build-trainer-sprites.py, trocando só pernas e braços.
Colunas: 10 poses × frente/lado/costas, na ordem de POSES. Saída: assets/chalet/trainer-poses.png"""
import importlib.util, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN = t.Lay, t.SKIN
POSES = ["run1", "run2", "up", "rod", "ride", "swim1", "swim2", "sleep", "wave1", "wave2"]; N0 = 4
RUN1, RUN2, UP, ROD, RIDE, SW1, SW2, SLEEP, WV1, WV2 = range(N0, N0 + 10)
RUN = (RUN1, RUN2); SWIM = (SW1, SW2); SIT = (RIDE, SLEEP); WAVE = (WV1, WV2)
o_lf, o_ls, o_af, o_as = t.legs_front, t.legs_side, t.arms_front, t.arm_side
last = {}
def far(r): return [r[1], r[2], r[3], r[3], r[4]]

def legs_front(F, c, f):
    if f < N0 or f in (UP, ROD) or f in WAVE: return o_lf(F, c, 0 if f >= N0 else f)
    for i, x in enumerate((11, 17)):
        s = -1 if i == 0 else 1
        if f in RUN: up = 6 if (f == RUN1) == (i == 0) else 0; bot, dx = 42 - up, 0
        elif f in SIT: bot, dx = 38, 2 * s
        else: bot, dx = (41 if (f == SW1) == (i == 0) else 37), s
        L = Lay(c["pants"]).box(x + dx, 32, x + 3 + dx, bot, c["pants"], base=False)
        if c["split"] < 42: L.box(x + dx, min(c["split"], bot), x + 3 + dx, bot, c["lower"], base=False)
        F.add(L); F.add(t.shoe_front(x + dx, bot, c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, x + dx, bot, "f")

def legs_side(F, c, f):
    if f < N0 or f in (UP, ROD) or f in WAVE: return o_ls(F, c, 0 if f >= N0 else f)
    hip = (15.5, 33)
    if f == RUN1: sets = [((19.5, 37), (24.5, 38.5), 22, 38, 1), ((10.5, 37), (7.5, 41.5), 6, 41, 0)]
    elif f == RUN2: sets = [((11.5, 36.5), (10.5, 41), 9, 40, 1), ((18, 38.5), (20.5, 42), 19, 42, 0)]
    elif f in SIT: sets = [((11, 35), (10, 39), 9, 38, 1), ((10, 36), (8.5, 40), 7, 39, 0)]
    else:
        k = 2 if f == SW1 else -2
        sets = [((19, 36 - k * .4), (24, 38 - k), 22, 37 - k, 1), ((19, 37 + k * .4), (24, 39 + k), 22, 38 + k, 0)]
    for k, an, sx, sy, back in sets:
        P = far(c["pants"]) if back else c["pants"]; L = Lay(P).limb([hip, k, an], 5, P)
        if c["split"] < 42:
            lo = far(c["lower"]) if back else c["lower"]; d = 3 if c["split"] < 36 else 5
            T = Lay(lo).limb([k, an], 4, lo); F.add(L.cut(lambda x, y: False)); F.add(T)
        else: F.add(L)
        F.add(t.shoe_side(int(sx), int(sy), far(c["shoe"]) if back else c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, int(sx), int(sy), "s")

def limb(F, c, pts, r, long, hand=True):
    s = SKIN[c.get("hand", c["skin"])]; e = pts[-1]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - pts[-2][0]) * .18, e[1] + (e[1] - pts[-2][1]) * .18)], 4, s))
    if long: L = Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], 4, r); F.add(L)

def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy)
    if f < N0: return o_af(F, c, dy, f, r, hand, long)
    r = r or c["sleeve"]; y = 25 + dy
    if f in SIT: return limb(F, c, [(8, y), (7.5, y + 4), (11, y + 8)], r, long) or limb(F, c, [(23.5, y), (24, y + 4), (20.5, y + 8)], r, long)
    if f in RUN:
        k = 1 if f == RUN1 else -1
        limb(F, c, [(8, y), (6, y + 4), (8, y + 5 - 3 * k)], r, long); limb(F, c, [(23.5, y), (25.5, y + 4), (23.5, y + 5 + 3 * k)], r, long)
    elif f in SWIM:
        k = 2 if f == SW1 else -1
        limb(F, c, [(8, y), (4, y + 2 + k * .5), (2.5, y + 4 - k)], r, long); limb(F, c, [(23.5, y), (27.5, y + 2 + k * .5), (29, y + 4 - k)], r, long)
    elif f == ROD: limb(F, c, [(8, y), (8, y + 4), (13, y + 6)], r, long); limb(F, c, [(23.5, y), (23.5, y + 4), (18.5, y + 6)], r, long)
    elif f in WAVE: limb(F, c, [(8, y), (7.5, y + 4), (7.5, y + 8)], r, long)

def arm_side(F, c, dy, f, r=None, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy)
    if f < N0: return o_as(F, c, dy, f, r, long)
    r = r or c["sleeve"]; y = 25 + dy
    P = {RUN1: [(16, y), (20, y + 3), (17, y + 6)], RUN2: [(16, y), (12, y + 4), (9, y + 1)], ROD: [(16, y), (12, y + 4), (7.5, y + 3)], RIDE: [(16, y), (13, y + 4), (9, y + 6)], SLEEP: [(16, y), (15, y + 5), (11, y + 8)],
         SW1: [(16, y), (11, y + 1), (5, y - 1)], SW2: [(16, y), (14, y + 5), (19, y + 8)]}.get(f)
    if P: limb(F, c, P, r, long)

def over(F, d, f, c):
    """braços erguidos ficam por cima do cabelo"""
    r, lg, dy = last["r"], last["long"], last["dy"]; y = 25 + dy
    if f == UP:
        if d == "l": limb(F, c, [(16, y), (13, y - 9), (12, y - 19)], r, lg)
        else: limb(F, c, [(7, y), (4, y - 8), (6, y - 19)], r, lg); limb(F, c, [(24.5, y), (27.5, y - 8), (25.5, y - 19)], r, lg)
    if f in WAVE:
        k = -1.5 if f == WV1 else 1.5
        if d == "l": limb(F, c, [(16, y), (12, y - 5), (7 + k, y - 13)], r, lg)
        else: limb(F, c, [(24.5, y), (28, y - 5), (27.5 + k, y - 14)], r, lg)
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

def render(cid, d, f):
    F = t.Fig(); c = t.CH[cid]; dy = {RUN1: 1, RUN2: 0, RIDE: 0, SLEEP: 1, SW1: 0, SW2: 0}.get(f, 0)
    c["fn"](F, d, f, c, dy, f == SLEEP); over(F, d, f, c)
    if c.get("post"): c["post"](F)
    lean = (3 if f in SWIM else 2 if f in RUN else 0) if d == "l" else 0
    im = Image.new("RGBA", (t.W, t.H))
    for (x, y), col in F.g.items():
        if lean: x -= round(lean * max(0, 34 - y) / 26)
        if 0 <= x < t.W and 0 <= y < t.H: im.putpixel((x, y), col + (255,))
    return im

out = Image.new("RGBA", (t.W * len(POSES) * 3, t.H * len(t.ORDER)))
for r, cid in enumerate(t.ORDER):
    for k, d in enumerate("dlu"):
        for i in range(len(POSES)): out.paste(render(cid, d, N0 + i), ((k * len(POSES) + i) * t.W, r * t.H))
out.save("assets/chalet/trainer-poses.png")
if len(sys.argv) > 1: p = Image.new("RGBA", out.size, (112, 176, 104, 255)); p.alpha_composite(out); p.resize((p.width * 2, p.height * 2), 0).save(sys.argv[1])
