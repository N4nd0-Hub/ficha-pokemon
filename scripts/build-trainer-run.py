#!/usr/bin/env python3
"""Corrida dos treinadores: ciclo de 8 quadros × frente/lado/costas, no molde de build-trainer-sprites.py.
Quadros: contato, apoio, passagem, impulso (e os mesmos quatro com a outra perna).
Saída: assets/chalet/trainer-run.png"""
import importlib.util, math, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN = t.Lay, t.SKIN; N = 8; F0 = 14
last = {}; now = {"d": "d"}
def far(r): return [r[1], r[2], r[3], r[3], r[4]]
# uma perna de lado (virado para a esquerda): joelho, tornozelo, sapato
LEG = [((10.5, 36.5), (8, 41), 6, 40), ((11.5, 37.5), (12, 42.5), 10, 42), ((14.5, 38), (16, 43), 14, 42), ((17.5, 38), (20.5, 42), 19, 41),
       ((19.5, 37), (24, 39.5), 22, 38), ((18, 37.5), (22.5, 36.5), 21, 35), ((13.5, 37), (17, 39), 15, 38), ((10.5, 35.5), (10.5, 39.5), 8, 39)]
UP = [1, 0, 0, 1, 4, 7, 6, 3]      # quanto o pé sobe, visto de frente
IN = [0, 1, 1, 1, 0, 0, 0, 0]      # o pé de apoio vai para o meio

def legs_side(F, c, f):
    k = f - F0; hip = (15.5, 33)
    if last: arm(F, c, last["dy"], k + 4, last["r"], last["long"], True)
    for i, back in ((k + 4, True), (k, False)):
        kn, an, sx, sy = LEG[i % N]; P = far(c["pants"]) if back else c["pants"]
        F.add(Lay(P).limb([hip, kn, an], 5, P))
        if c["split"] < 42: lo = far(c["lower"]) if back else c["lower"]; F.add(Lay(lo).limb([kn, an], 4, lo))
        F.add(t.shoe_side(sx, sy, far(c["shoe"]) if back else c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, sx, sy, "s")

def legs_front(F, c, f):
    k = f - F0; L2 = [(0, 11, k), (1, 17, k + 4)]
    for i, x, q in sorted(L2, key=lambda a: -UP[a[2] % N]):   # a perna erguida fica atrás
        up = UP[q % N]; bot = 42 - up; x += IN[q % N] * (1 if i == 0 else -1)
        P = far(c["pants"]) if up > 3 else c["pants"]; L = Lay(P).box(x, 32, x + 3, bot, P, base=False)
        if c["split"] < 42: lo = far(c["lower"]) if up > 3 else c["lower"]; L.box(x, min(c["split"], bot), x + 3, bot, lo, base=False)
        F.add(L); F.add(t.shoe_front(x, bot, far(c["shoe"]) if up > 3 else c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, x, bot, "f")

def limb(F, c, pts, r, long, dark=False):
    s = SKIN[c.get("hand", c["skin"])]; s = far(s) if dark else s; r = far(r) if dark else r; e, q = pts[-1], pts[-2]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - q[0]) * .22, e[1] + (e[1] - q[1]) * .22)], 4, s))
    if long: F.add(Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], 4, r))
def arm(F, c, dy, k, r, long, dark=False):
    """braço dobrado que balança ao contrário da perna do mesmo lado"""
    a = math.radians(6 + 50 * math.cos(k * math.pi / 4)); b = a - math.radians(92); y = 25 + dy
    el = (16 + 4.6 * math.sin(a), y + 4.6 * math.cos(a)); limb(F, c, [(16, y), el, (el[0] + 4.4 * math.sin(b), el[1] + 4.4 * math.cos(b))], r, long, dark)
def arm_side(F, c, dy, f, r=None, long=8):
    last.update(r=r or c["sleeve"], long=long, dy=dy); arm(F, c, dy, f - F0, r or c["sleeve"], long)
def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    r = r or c["sleeve"]; y = 25 + dy; q = math.cos((f - F0) * math.pi / 4); last.update(r=r, long=long, dy=dy)
    if now["d"] == "u": q = -q
    for sx, m, s in ((8, -1, q), (23.5, 1, -q)):   # s>0: braço para trás
        limb(F, c, [(sx, y), (sx + m * (2.2 - .5 * abs(s)), y + 4), (sx + m * (.6 - .9 * max(0, -s)), y + 5.5 + 2.6 * s)], r, long)
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

def render(cid, d, k):
    c = t.CH[cid]; dy = 1 if k % 4 == 1 else 0; now["d"] = d; last.clear()
    for _ in range(2): F = t.Fig(); c["fn"](F, d, F0 + k, c, dy, False)   # a 1ª passada só descobre a manga
    if c.get("post"): c["post"](F)
    im = Image.new("RGBA", (t.W, t.H))
    for (x, y), col in F.g.items():
        if d == "l": x -= round(2.6 * max(0, 34 - y) / 26)
        if 0 <= x < t.W and 0 <= y < t.H: im.putpixel((x, y), tuple(col) + (255,))
    return im

out = Image.new("RGBA", (t.W * N * 3, t.H * len(t.ORDER)))
for r, cid in enumerate(t.ORDER):
    for q, d in enumerate("dlu"):
        for k in range(N): out.paste(render(cid, d, k), ((q * N + k) * t.W, r * t.H))
out.save("assets/chalet/trainer-run.png")
if len(sys.argv) > 1: p = Image.new("RGBA", out.size, (140, 196, 116, 255)); p.alpha_composite(out); p.resize((p.width * 2, p.height * 2), 0).save(sys.argv[1])
