#!/usr/bin/env python3
"""Mais poses dos treinadores: sentar (no chão, pernas cruzadas, abraçando os joelhos, na cadeira), bater palma, chorar,
cruzar os braços, apontar e pensar. Mesmo molde de build-trainer-poses.py.
Colunas: 10 poses × frente/lado/costas. Saída: assets/chalet/trainer-rest.png. Quadros 22 a 31 no jogo."""
import importlib.util, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN = t.Lay, t.SKIN
POSES = ["floor", "cross", "hug", "chair", "clap1", "clap2", "cry", "armsx", "point", "think"]
FLOOR, CROSS, HUG, CHAIR, CLAP1, CLAP2, CRY, ARMSX, POINT, THINK = range(22, 32)
DOWN = {FLOOR: 6, CROSS: 7, HUG: 5}          # quanto o corpo desce quando senta no chão
o_lf, o_ls, o_af, o_as = t.legs_front, t.legs_side, t.arms_front, t.arm_side
last = {}; view = {"d": "d"}
def far(r): return [r[1], r[2], r[3], r[3], r[4]]
def leg(F, c, pts, back=False, w=5):
    """coxa na cor da calça e canela na cor de baixo (pele, meia, bota)"""
    P = far(c["pants"]) if back else c["pants"]; lo = far(c["lower"]) if back else c["lower"]
    if c["split"] < 42: F.add(Lay(lo).limb(pts[1:], w, lo)); F.add(Lay(P).limb(pts[:2], w, P)) if c["split"] >= 36 else F.add(Lay(lo).limb(pts[:2], w, lo))
    else: F.add(Lay(P).limb(pts, w, P))

def legs_front(F, c, f):
    if f < 22 or f >= CLAP1: return o_lf(F, c, 0 if f >= 22 else f)
    if f == HUG and view["d"] == "d": return
    if f == CROSS:
        leg(F, c, [(12.5, 34), (6.5, 36.5), (13, 38.5)]); leg(F, c, [(19, 34), (25, 36.5), (18.5, 38.5)])
        if view["d"] == "d": F.add(t.shoe_front(9, 38, c["shoe"], c["sole"])); F.add(t.shoe_front(18, 38, c["shoe"], c["sole"]))
        return
    if view["d"] == "u" and f in (FLOOR, HUG):
        F.add(Lay(c["pants"]).box(10, 32, 21, 37, c["pants"], base=False)); return
    for i, x in enumerate((11, 17)):
        s = -1 if i == 0 else 1; bot, dx = ((38, 2 * s) if f == FLOOR else (40, 0))
        L = Lay(c["pants"]).box(x + dx, 32, x + 3 + dx, bot, c["pants"], base=False)
        if c["split"] < 42: L.box(x + dx, min(c["split"], bot) if f == CHAIR else 34, x + 3 + dx, bot, c["lower"], base=False)
        F.add(L); F.add(t.shoe_front(x + dx, bot, c["shoe"], c["sole"]))
        if c.get("boot") and f == CHAIR: c["boot"](F, x + dx, bot, "f")

def legs_side(F, c, f):
    if f < 22 or f >= CLAP1: return o_ls(F, c, 0 if f >= 22 else f)
    if f == HUG: return
    if f == FLOOR: S = [((9.5, 35), (4, 36.5), 3, 36, 1), ((9.5, 36.5), (4.5, 38), 3, 38, 0)]
    elif f == CROSS: S = [((9, 35.5), (14, 38.5), 12, 38, 1), ((8.5, 36.5), (14.5, 39), 9, 39, 0)]
    else: S = [((9.5, 33.5), (9.5, 39), 8, 40, 1), ((9, 34.5), (8.5, 40), 7, 41, 0)]
    for k, an, sx, sy, back in S:
        leg(F, c, [(16, 34), k, an], back); F.add(t.shoe_side(sx, sy, far(c["shoe"]) if back else c["shoe"], c["sole"]))

def limb(F, c, pts, r, long):
    s = SKIN[c.get("hand", c["skin"])]; e, p = pts[-1], pts[-2]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - p[0]) * .2, e[1] + (e[1] - p[1]) * .2)], 4, s))
    if long: F.add(Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], 4, r))
def both(F, c, a, r, lg):
    limb(F, c, a, r, lg); limb(F, c, [(31.5 - x, y) for x, y in a], r, lg)

def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy)
    if f < 22: return o_af(F, c, dy, f, r, hand, long)
    r = r or c["sleeve"]; y = 25 + dy
    if f == FLOOR: both(F, c, [(8, y), (5, y + 5), (4.5, y + 10)], r, long)
    elif f == CROSS: both(F, c, [(8, y), (5.5, y + 4), (7.5, y + 9)], r, long)
    elif f == CHAIR: both(F, c, [(8, y), (7.5, y + 4), (11, y + 8)], r, long)
    elif f == POINT: limb(F, c, [(8, y), (6, y + 4), (8.5, y + 7)], r, long)
    elif view["d"] == "u": both(F, c, [(8, y), (6, y + 3), (8, y + 6)], r, long)

def arm_side(F, c, dy, f, r=None, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy)
    if f < 22: return o_as(F, c, dy, f, r, long)
    r = r or c["sleeve"]; y = 25 + dy
    P = {FLOOR: [(16, y), (19, y + 5), (21.5, y + 10)], CROSS: [(16, y), (13, y + 5), (9, y + 8)], CHAIR: [(16, y), (13, y + 4), (9.5, y + 7)]}.get(f)
    if P: limb(F, c, P, r, long)

def over(F, d, f, c):
    r, lg, dy = last["r"], last["long"], last["dy"]; y = 25 + dy
    if d == "u": 
        if f == POINT: limb(F, c, [(24.5, y), (28, y - 3), (30, y - 8)], r, lg)
        return
    if f == HUG:
        if d == "d":
            for x in (13, 18.5): leg(F, c, [(x, 35), (x, 30), (x - (1 if x < 15 else -1), 37)])
            F.add(t.shoe_front(10, 38, c["shoe"], c["sole"])); F.add(t.shoe_front(18, 38, c["shoe"], c["sole"]))
            limb(F, c, [(7.5, y), (7, y + 5), (17, y + 8)], r, lg); limb(F, c, [(24, y), (24.5, y + 5), (15, y + 7)], r, lg)
        else:
            leg(F, c, [(17, 36), (9.5, 30), (9.5, 37)]); F.add(t.shoe_side(7, 38, c["shoe"], c["sole"])); limb(F, c, [(16.5, y), (14, y + 5), (8, y + 7)], r, lg)
        return
    if d == "l":
        P = {CLAP1: [(16, y), (12, y + 3), (6, y + 1)], CLAP2: [(16, y), (13, y + 4), (8, y + 5)], CRY: [(16, y), (12, y + 1), (8, y - 7)], ARMSX: [(16, y + 1), (15, y + 5), (9, y + 4)], POINT: [(16, y), (10, y - 1), (3, y - 2)], THINK: [(16, y), (13, y + 5), (8, y - 1)]}.get(f)
        if P: limb(F, c, P, r, lg)
        return
    if f == CLAP1: both(F, c, [(8, y), (7.5, y + 4), (13.6, y + 2)], r, lg)
    if f == CLAP2: both(F, c, [(8, y), (5, y + 3), (8.5, y + 1)], r, lg)
    if f == CRY: both(F, c, [(7, y), (4.5, y - 1), (10, y - 8)], r, lg)
    if f == ARMSX: limb(F, c, [(8, y + 1), (7.5, y + 5), (19, y + 6)], r, lg); limb(F, c, [(23.5, y + 1), (24, y + 4), (12.5, y + 4)], r, lg)
    if f == POINT: limb(F, c, [(24, y), (27, y - 2), (29.5, y - 7)], r, lg)
    if f == THINK: limb(F, c, [(8, y + 1), (7.5, y + 5), (18, y + 6)], r, lg); limb(F, c, [(23.5, y + 1), (23, y + 5), (18, y - 1)], r, lg)
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

def render(cid, d, f):
    F = t.Fig(); c = t.CH[cid]; view["d"] = d; c["fn"](F, d, f, c, 0, f == CRY); over(F, d, f, c)
    if c.get("post"): c["post"](F)
    im = Image.new("RGBA", (t.W, t.H)); s = DOWN.get(f, 0); h = 2 if d == "l" and f == FLOOR else 0
    for (x, y), col in F.g.items():
        if 0 <= x + h < t.W and 0 <= y + s < t.H: im.putpixel((x + h, y + s), col + (255,))
    return im
out = Image.new("RGBA", (t.W * len(POSES) * 3, t.H * len(t.ORDER)))
for r, cid in enumerate(t.ORDER):
    for k, d in enumerate("dlu"):
        for i in range(len(POSES)): out.paste(render(cid, d, 22 + i), ((k * len(POSES) + i) * t.W, r * t.H))
out.save("assets/chalet/trainer-rest.png")
