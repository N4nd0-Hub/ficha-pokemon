#!/usr/bin/env python3
"""Treinadores de bicicleta e de patins, no mesmo molde de build-trainer-poses.py, em quadros de 48 x 60.
Colunas: (pedalada 1-4, patinada 1-4) × frente/lado/costas. A bicicleta e os patins usam a cor de cada personagem.
Saída: assets/chalet/trainer-wheels.png"""
import importlib.util, math, os
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN, ramp, hx = t.Lay, t.SKIN, t.ramp, t.hx
CW, CH_, OX, OY = 48, 60, 8, 7      # o corpo normal (32 x 48) fica em (8,7); o chão é a linha 49 dele
COR = dict(virgil=t.ORANGE, faye=t.LILAC, juniper=t.MAG, owen=t.REDO, adson=t.PURA, kiichi=t.TEALK, ranger=ramp("#a8dc8c", "#5cae5c", "#3c8248", "#285c38", "#10301c"), scout=ramp("#8cf0e4", "#3fb8b8", "#2a8894", "#1e626e", "#0b2c38"), lyra=t.BLUL, kleon=t.GRK, adrien=t.NAVA, haruto=t.AQUA)
TYRE = ramp("#5c5a68", "#3c3a46", "#2a2832", "#1e1c26", "#0e0d13"); STEEL = ramp("#ffffff", "#dce2ee", "#aab4c8", "#7a849c", "#2c3244"); SEAT = ramp("#a87850", "#7c5236", "#5a3a28", "#40281c", "#1c100c"); CREAM = ramp("#fffaf0", "#f0e6d0", "#d0c0a0", "#a08c70", "#40342c")
o_lf, o_ls, o_af, o_as = t.legs_front, t.legs_side, t.arms_front, t.arm_side
last = {}; view = {}
def far(r): return [r[1], r[2], r[3], r[3], r[4]]
def leg(F, c, a, k, b, back=False, w=5):
    P = far(c["pants"]) if back else c["pants"]; lo = far(c["lower"]) if back else c["lower"]
    if c["split"] >= 42: F.add(Lay(P).limb([a, k, b], w, P))
    else: F.add(Lay(lo).limb([k, b], w, lo)); q = P if c["split"] >= 36 else lo; F.add(Lay(q).limb([a, k], w, q))
def knee(h, f, L=6.4, s=-1):
    """joelho entre quadril e pé, dobrando para a frente (esquerda)"""
    dx, dy = f[0] - h[0], f[1] - h[1]; d = max(.1, math.hypot(dx, dy)); q = math.sqrt(max(0, L * L - d * d / 4)); return ((h[0] + f[0]) / 2 + s * dy / d * q, (h[1] + f[1]) / 2 - s * dx / d * q)
def wheel(F, cx, cy, a):
    L = Lay(TYRE); L2 = Lay(STEEL)
    for y in range(int(cy) - 8, int(cy) + 9):
        for x in range(int(cx) - 8, int(cx) + 9):
            d = math.hypot(x - cx, y - cy)
            if 5.4 < d <= 7.3: L.p[(x, y)] = TYRE[0] if (y < cy - 3 and x < cx) else TYRE[1]
            elif 4.6 < d <= 5.4: L2.p[(x, y)] = STEEL[2]
    F.add(L); F.add(L2, False); S = Lay(STEEL)
    for i in range(3):
        for r in range(-5, 6): S.dot(round(cx + math.cos(a + i * math.pi / 3) * r), round(cy + math.sin(a + i * math.pi / 3) * r), STEEL[3])
    F.add(S, False); F.add(Lay(STEEL).ell(cx, cy, 1.3, 1.3, STEEL), False)
def tube(F, a, b, r, w=2): F.add(Lay(r).limb([a, b], w, r))
def bike_side(F, cor, k):
    a = -k * math.pi / 2 / 3; wheel(F, 27, 42, a); wheel(F, 3, 42, a)
    tube(F, (27, 42), (16, 42), STEEL, 1); tube(F, (16, 42), (19, 34), cor); tube(F, (16, 42), (7, 34), cor); tube(F, (19, 35), (7, 33), cor); tube(F, (27, 42), (19, 35), cor); tube(F, (3, 42), (7, 30), cor)
    F.add(Lay(SEAT).spans(32, [(16, 23), (17, 22)], SEAT)); F.add(Lay(STEEL).ell(16, 42, 2, 2, STEEL))
def cesta(F):   # cestinha na frente do guidão
    B = Lay(SEAT).spans(29, [(-3, 4), (-3, 4), (-2, 4), (-2, 3), (-2, 3)], SEAT); B.dots([(x, y) for x in range(-2, 4, 2) for y in (30, 32)], SEAT[0]); F.add(B)

def boots(F, x, y, cor, d, back=False):
    r = far(cor) if back else cor
    if d == "l": F.add(Lay(r).spans(y - 4, [(x - 1, x + 3), (x - 1, x + 3), (x - 3, x + 3), (x - 4, x + 3)], r)); F.add(Lay(CREAM).flat(x - 4, y, x + 3, y, CREAM[2]), False); w = (x - 3, x + 2)
    else: F.add(Lay(r).spans(y - 4, [(x, x + 3), (x - 1, x + 4), (x - 1, x + 4), (x - 1, x + 4)], r)); F.add(Lay(CREAM).flat(x - 1, y, x + 4, y, CREAM[2]).dots([(x + 1, y - 3), (x + 2, y - 2)] if d == "d" else [], CREAM[0]), False); w = (x, x + 3)
    for q in w: F.add(Lay(TYRE).ell(q, y + 2, 1.5, 1.5, [CREAM[0], CREAM[0], CREAM[1], CREAM[2], TYRE[4]]))

def legs_side(F, c, f):
    k = f % 4; cor = view["cor"]
    if f < 4:
        a = -k * math.pi / 2; h = (18, 33); c0 = (15.5, 42); n = (c0[0] + 3 * math.cos(a), c0[1] + 2.6 * math.sin(a)); m = (c0[0] - 3 * math.cos(a), c0[1] - 2.6 * math.sin(a))
        leg(F, c, h, knee(h, m), (m[0], m[1] - 1), True); F.add(t.shoe_side(round(m[0]), round(m[1]) - 1, far(c["shoe"]), c["sole"]))
        bike_side(F, cor, k); leg(F, c, h, knee(h, n), (n[0], n[1] - 1)); F.add(t.shoe_side(round(n[0]), round(n[1]) - 1, c["shoe"], c["sole"])); return
    # patins: empurra com uma perna, desliza com as duas
    h = (16, 33); A, B = [((13, 41), (24, 38)), ((14, 41), (19, 41)), ((24, 38), (13, 41)), ((19, 41), (14, 41))][k]
    for p, back in ((B, 1), (A, 0)):
        lift = p[1] < 40; leg(F, c, h, knee(h, p, 5.6), p, back); boots(F, round(p[0]), 46 - (4 if lift else 0), cor, "l", back)

def legs_front(F, c, f):
    k = f % 4; cor = view["cor"]; d = view["d"]
    if f < 4:
        F.add(Lay(TYRE).ell(15.5, 42, 2.6, 7.4, TYRE)); F.add(Lay(cor).box(14, 34, 17, 38, cor, base=False))
        if d == "u": F.add(Lay(STEEL).dots([], STEEL[0])); F.add(Lay(ramp("#ff9a8a", "#f0483c", "#b82c30", "#7c1c28", "#3a0c14")).box(14, 37, 17, 39, ramp("#ff9a8a", "#f0483c", "#b82c30", "#7c1c28", "#3a0c14"), base=False))
        up = [2, 0, -2, 0][k]
        for s, x in ((-1, 12), (1, 19)):
            y = 42 + s * up; kn = (x + s * 3.6, 36.5 + s * up * .6); leg(F, c, (x + .5, 33), kn, (x + s * 1.6, y)); F.add(t.shoe_front(x + s * 2 - (1 if s < 0 else 1), round(y), c["shoe"], c["sole"]))
        return
    out = [(-4, 0, 2), (0, 0, 0), (0, 4, 2), (0, 0, 0)][k]
    for i, x in enumerate((11, 17)):
        o = out[i]; lift = out[2] if o else 0; leg(F, c, (x + 1.5, 33), (x + 1.5 + o * .6, 37), (x + 1.5 + o, 41 - lift)); boots(F, x + o, 46 - lift, cor, d)

def limb(F, c, pts, r, long):
    s = SKIN[c.get("hand", c["skin"])]; e, p = pts[-1], pts[-2]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - p[0]) * .2, e[1] + (e[1] - p[1]) * .2)], 4, s))
    if long: F.add(Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], 4, r))
def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy); r = r or c["sleeve"]; y = 25 + dy; k = f % 4
    if f < 4:
        if view["d"] == "u":
            for m in (0, 1): limb(F, c, [((31.5 - x) if m else x, q) for x, q in ((8, y), (6, y + 3), (7.5, y + 6))], r, long)
        return
    for m in (0, 1):
        o = {0: (2, 6), 2: (6, 2)}.get(k, (4, 4))[m]; P = [(8, y), (7 - o * .5, y + 4), (6.5 - o, y + 8 - o * .5)]; limb(F, c, [((31.5 - x) if m else x, q) for x, q in P], r, long)
def arm_side(F, c, dy, f, r=None, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy); r = r or c["sleeve"]; y = 25 + dy; k = f % 4
    if f < 4: return
    P = [[(16, y), (21, y + 3), (24, y + 7)], [(16, y), (16, y + 5), (14, y + 9)], [(16, y), (11, y + 3), (6, y + 4)], [(16, y), (16, y + 5), (14, y + 9)]][k]; limb(F, c, P, r, long)
def over(F, d, f, c):
    if f >= 4: return
    r, lg, dy, cor = last["r"], last["long"], last["dy"], view["cor"]; y = 25 + dy
    if d == "l":
        cesta(F); tube(F, (7, 31), (8, 28), STEEL, 1); F.add(Lay(TYRE).box(7, 27, 11, 28, TYRE, base=False)); limb(F, c, [(16, y), (14, y + 4), (9.5, y + 3)], r, lg); return
    if d == "d":
        F.add(Lay(STEEL).flat(4, 31, 27, 32, STEEL[1])); F.add(Lay(cor).box(14, 32, 17, 36, cor, base=False))
        for m in (0, 1): limb(F, c, [((31.5 - x) if m else x, q) for x, q in ((8, y), (4.6, y + 3), (5.4, y + 6))], r, lg)
        B = Lay(SEAT).spans(28, [(10, 21), (10, 21), (10, 21), (11, 20), (11, 20), (12, 19)], SEAT); B.dots([(x, q) for x in range(11, 21, 2) for q in (29, 31)], SEAT[0]); F.add(B); F.add(Lay(ramp("#fffbe0", "#fff0a8", "#ffd86a", "#e8a83c", "#5c4420")).ell(15.5, 35.5, 1.8, 1.8, ramp("#fffbe0", "#fff0a8", "#ffd86a", "#e8a83c", "#5c4420")))
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

def render(cid, d, f):
    F = t.Fig(); c = t.CH[cid]; view.update(d=d, cor=COR[cid.split(":")[0]]); dy = 0
    c = {**c, "boot": None} if f >= 4 or True else c; c = {k: v for k, v in c.items() if k != "boot"}
    c["fn"](F, d, f, c, dy, False); over(F, d, f, c)
    if c.get("post"): c["post"](F)
    im = Image.new("RGBA", (CW, CH_)); up = 1 if f in (5, 7) else 0
    for (x, y), col in F.g.items():
        s = 0 if d != "l" or y > 30 else -2 if f < 4 and y < 24 else -1 if f < 4 else -2 if y < 24 else -1
        X, Y = x + OX + s, y + OY + (up if y < 34 else 0)
        if 0 <= X < CW and 0 <= Y < CH_: im.putpixel((X, Y), col + (255,))
    return im
out = Image.new("RGBA", (CW * 24, CH_ * len(t.ORDER)))
for r, cid in enumerate(t.ORDER):
    for k, d in enumerate("dlu"):
        for i in range(8): out.paste(render(cid, d, i), ((k * 8 + i) * CW, r * CH_))
out.save("assets/chalet/trainer-wheels.png")
