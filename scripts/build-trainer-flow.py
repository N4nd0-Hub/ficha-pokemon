#!/usr/bin/env python3
"""Animações com mais quadros, no molde de build-trainer-sprites.py: andar (8), respirar (4), nadar (6), acenar (4), palma (4), chorar (2) e piscar (1).
O cabelo comprido e as pontas soltas balançam com um atraso em relação ao corpo.
Colunas: 29 quadros × frente/lado/costas. Saída: assets/chalet/trainer-flow.png. Quadros 32 a 60 no jogo.
Os moradores ganham o mesmo andar de 8 quadros em assets/world/npcs-walk.png (8 × frente/lado/costas, linhas na ordem de npcs.png)."""
import importlib.util, math, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN = t.Lay, t.SKIN; F0 = 32
SEQ = [("walk", 8), ("idle", 4), ("swim", 6), ("wave", 4), ("clap", 4), ("cry", 2), ("blink", 1)]
FR = [(n, i, q) for n, q in SEQ for i in range(q)]; N = len(FR)
last = {}; now = {}
TAU = 2 * math.pi
def far(r): return [r[1], r[2], r[3], r[3], r[4]]
def kind(f): return FR[f - F0]
o_ls, o_lf = t.legs_side, t.legs_front

# passo de lado: joelho, tornozelo, sapato (x, y). 0 calcanhar toca · 2 apoio · 4 impulso · 5 a 7 a perna volta pelo ar
STEP = [((12.5, 37.5), (10, 42.5), 8, 42), ((13, 37.8), (12, 43), 10, 42), ((14.6, 38), (14.5, 43), 12, 42), ((16.6, 38), (17.5, 43), 15, 42),
        ((18.6, 37.8), (21, 41.6), 19, 41), ((18.2, 37.6), (21.5, 40), 20, 39), ((15.6, 37), (17.5, 40.4), 15, 39), ((13, 36.8), (12.6, 41), 10, 40)]
UP = [0, 0, 0, 0, 1, 3, 3, 1]

def shin(F, c, pts, back):
    P = far(c["pants"]) if back else c["pants"]; hip, kn, an = pts
    if c["split"] < 42:
        lo = far(c["lower"]) if back else c["lower"]
        F.add(Lay(lo).limb(pts, 4, lo).cut(lambda x, y: y < c["split"])); F.add(Lay(P).limb(pts, 5, P).cut(lambda x, y: y >= c["split"]))
    else: F.add(Lay(P).limb(pts, 5, P))
def legs_side(F, c, f):
    n, i, q = kind(f)
    if n == "swim":
        if last: arm_swim(F, c, last["dy"], i + 3, last["r"], last["long"], True)
        k = math.sin(TAU * i / q) * 2.2
        for s, back in ((-1, True), (1, False)):
            kn, an = (19, 37 + s * k * .4), (24, 38.4 + s * k); shin(F, c, [(15.5, 33), kn, an], back); F.add(t.shoe_side(22, round(37.4 + s * k), far(c["shoe"]) if back else c["shoe"], c["sole"]))
        return
    if n != "walk": return o_ls(F, c, 0)
    if last: arm_walk(F, c, last["dy"], i + 4, last["r"], last["long"], True)
    for j, back in ((i + 4, True), (i, False)):
        kn, an, sx, sy = STEP[j % 8]; shin(F, c, [(15.5, 33), kn, an], back)
        F.add(t.shoe_side(sx, sy, far(c["shoe"]) if back else c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, sx, sy, "s")
def legs_front(F, c, f):
    n, i, q = kind(f)
    if n not in ("walk", "swim"): return o_lf(F, c, 0)
    L2 = []
    for m, x in ((0, 11), (1, 17)):
        if n == "walk": up = UP[(i + 4 * m) % 8]; dx = 0
        else: up = round(3 + 2 * math.sin(TAU * i / q + math.pi * m)); dx = -1 if m == 0 else 1
        L2.append((up, x + dx))
    for up, x in sorted(L2, key=lambda a: -a[0]):
        bot = 42 - up; P = c["pants"]; L = Lay(P).box(x, 32, x + 3, bot, P, base=False)
        if c["split"] < 42: L.box(x, min(c["split"], bot), x + 3, bot, c["lower"], base=False)
        F.add(L); F.add(t.shoe_front(x, bot, c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, x, bot, "f")

def limb(F, c, pts, r, long, dark=False):
    s = SKIN[c.get("hand", c["skin"])]; s = far(s) if dark else s; r = far(r) if dark else r; e, p = pts[-1], pts[-2]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - p[0]) * .2, e[1] + (e[1] - p[1]) * .2)], 4, s))
    if long: F.add(Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], 4, r))
def both(F, c, a, r, lg): limb(F, c, a, r, lg); limb(F, c, [(31.5 - x, y) for x, y in a], r, lg)
def arm_walk(F, c, dy, i, r, long, dark=False):
    a = .5 * math.cos(TAU * i / 8); y = 25 + dy; b = a - .22 - .16 * max(0, -math.cos(TAU * i / 8))
    el = (16 + 4.3 * math.sin(a), y + 4.3 * math.cos(a)); limb(F, c, [(16, y), el, (el[0] + 4 * math.sin(b), el[1] + 4 * math.cos(b))], r, long, dark)
def arm_swim(F, c, dy, i, r, long, dark=False):
    a = TAU * i / 6; y = 25 + dy; limb(F, c, [(16, y), (14.5 - 3.6 * math.cos(a), y + 2 - 2.6 * math.sin(a)), (13 - 8 * math.cos(a), y + 3 - 5.4 * math.sin(a))], r, long, dark)
def arm_side(F, c, dy, f, r=None, long=8):
    r = r or c["sleeve"]; n, i, q = kind(f); last.update(r=r, long=long, dy=dy); y = 25 + dy
    if n == "walk": arm_walk(F, c, dy, i, r, long)
    elif n == "swim": arm_swim(F, c, dy, i, r, long)
    elif n in ("idle", "blink"): b = y + now["arm"]; limb(F, c, [(16, b), (16, b + 4), (15.6, b + 7.4)], r, long)
def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    r = r or c["sleeve"]; n, i, q = kind(f); last.update(r=r, long=long, dy=dy); y = 25 + dy; u = now["d"] == "u"
    if n == "walk":
        s = math.cos(TAU * i / 8) * (-1 if u else 1)
        for x, m, k in ((8, -1, s), (23.5, 1, -s)): limb(F, c, [(x, y), (x + m * .7, y + 4), (x - m * .9 * max(0, -k), y + 7.4 - 1.5 * max(0, -k) + .5 * max(0, k))], r, long)
    elif n in ("idle", "blink"): b = y + now["arm"]; both(F, c, [(8, b), (7.6, b + 4), (7.8, b + 7.4)], r, long)
    elif n == "swim": a = TAU * i / q; both(F, c, [(8, y), (4.2 - .6 * math.cos(a), y + 2 + 1.4 * math.sin(a)), (2.6 + 1.4 * math.cos(a), y + 4 - 3 * math.sin(a))], r, long)
    elif n == "wave": limb(F, c, [(8, y), (7.5, y + 4), (7.6, y + 7.4)], r, long)
    elif u: both(F, c, [(8, y), (6, y + 3), (8, y + 6)], r, long)
def over(F, d, f, c):
    n, i, q = kind(f); r, lg, dy = last["r"], last["long"], last["dy"]; y = 25 + dy
    if n == "wave":
        k = 2.6 * math.sin(TAU * i / q); e = .5 * math.sin(TAU * i / q)
        limb(F, c, [(16, y), (12 + e, y - 5), (7 + k, y - 13)] if d == "l" else [(24.5, y), (28 + e, y - 5), (27.5 + k, y - 13.6)], r, lg)
    if d == "u": return
    if n == "clap":
        k = [0, .55, 1, .55][i]
        limb(F, c, [(16, y), (12 + k, y + 3 + k), (6 + 2 * k, y + 1 + 3.4 * k)], r, lg) if d == "l" else both(F, c, [(8, y), (7.5 - 2.5 * k, y + 4 - k), (13.6 - 5.4 * k, y + 2 - k)], r, lg)
    if n == "cry":
        k = i * .9; limb(F, c, [(16, y), (12, y + 1 + k * .4), (8 + k * .4, y - 7 + k)], r, lg) if d == "l" else both(F, c, [(7, y), (4.5, y - 1 + k * .4), (10 - k * .5, y - 8 + k)], r, lg)
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

class Sway(t.Fig):
    """as camadas de cabelo deslizam de lado abaixo do rosto, mais quanto mais longe da cabeça"""
    def __init__(s, hair, a): super().__init__(); s.hair, s.a = hair, a
    def add(s, lay, line=True):
        if s.a and lay.line in s.hair and lay.p:
            top = min(y for _, y in lay.p); base = 17
            if top < 24:
                q = Lay([lay.line] * 5); q.p = {(x + (round(s.a * min(1.6, (y - base) / 9)) if y > base else 0), y): v for (x, y), v in lay.p.items()}; lay = q
        return super().add(lay, line)

def render(cid, d, k, ch=None):
    c = (ch or t.CH)[cid]; f = F0 + k; n, i, q = FR[k]; last.clear(); now.update(d=d, arm=0); dy = 0; a = 0
    if n == "walk": dy = 1 if i % 4 in (0, 1) else 0; a = (.55 + 1.05 * math.sin(TAU * (i - 1) / 4)) if d == "l" else 1.1 * math.sin(TAU * (i - 1) / 8)
    if n == "idle": dy, now["arm"] = [(0, 0), (0, 1), (1, 0), (0, 1)][i]
    if n == "wave": a = .7 * math.sin(TAU * i / q)
    if n == "swim": a = 1.1 * math.sin(TAU * i / q)
    hair = [t.hx(v) for v in t.HAIR.get(cid.split(":")[0], [])] if not ch else [c["hair"][4]] if c.get("st") == "long" and not c.get("cloak") and c.get("hair") else []
    for _ in range(2 if d == "l" and n in ("walk", "swim") else 1): F = Sway(hair, a); c["fn"](F, d, f, c, dy, n in ("cry", "blink"))   # a 1ª passada só descobre a manga do braço de trás
    over(F, d, f, c)
    if c.get("post"): c["post"](F)
    im = Image.new("RGBA", (t.W, t.H)); lean = {"walk": .7, "swim": 3}.get(n, 0) if d == "l" else 0
    for (x, y), col in F.g.items():
        x -= round(lean * max(0, 34 - y) / 26) if lean else 0
        if 0 <= x < t.W and 0 <= y < t.H: im.putpixel((x, y), tuple(col) + (255,))
    return im

if __name__ == "__main__":
    rows = sys.argv[2].split(",") if len(sys.argv) > 2 else t.ORDER
    out = Image.new("RGBA", (t.W * N * 3, t.H * len(rows)))
    for r, cid in enumerate(rows):
        for z, d in enumerate("dlu"):
            for k in range(N): out.paste(render(cid, d, k), ((z * N + k) * t.W, r * t.H))
    if len(sys.argv) > 1: p = Image.new("RGBA", out.size, (140, 196, 116, 255)); p.alpha_composite(out); p.resize((p.width * 2, p.height * 2), 0).save(sys.argv[1])
    else:
        out.save("assets/chalet/trainer-flow.png")
        sq = importlib.util.spec_from_file_location("np", os.path.join(os.path.dirname(__file__), "build-npc-sprites.py")); n = importlib.util.module_from_spec(sq); sq.loader.exec_module(n)
        SKIN.update(n.SKIN); fns = dict(legs_front=legs_front, legs_side=legs_side, arms_front=arms_front, arm_side=arm_side)
        for m in (n, n.t):
            for k, v in fns.items(): setattr(m, k, v)
        ids = list(n.NPC); out = Image.new("RGBA", (t.W * 24, t.H * len(ids)))
        for r, cid in enumerate(ids):
            for z, d in enumerate("dlu"):
                for k in range(8): out.paste(render(cid, d, k, n.NPC), ((z * 8 + k) * t.W, r * t.H))
        out.save("assets/world/npcs-walk.png")
