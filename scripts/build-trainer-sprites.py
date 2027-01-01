#!/usr/bin/env python3
"""Sprites dos treinadores (Chalé e Exploração): 32×48, 3 direções × 4 quadros.
Colunas: frente 0-3, lado (olhando para a esquerda) 4-7, costas 8-11.
Quadros: 0 parado, 1 e 2 passos, 3 piscando. Linhas na ordem de ORDER.
Saída: assets/chalet/trainers-v2.png
Cada parte é uma camada com rampa de 4 tons (luz de cima à esquerda) e contorno
da própria cor, bem escuro; as camadas se sobrepõem de trás para a frente."""
import math, sys
from PIL import Image

W, H = 32, 48

def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def ramp(hi, mid, sh, dk, line): return [hx(hi), hx(mid), hx(sh), hx(dk), hx(line)]

SKIN = {
    "light": ramp("#fff0e2", "#ffdcc4", "#f0b89c", "#cf8a74", "#6b3238"),
    "fair": ramp("#ffe6cc", "#f6cda8", "#dfa57e", "#b87858", "#5c2e2c"),
    "tan": ramp("#e2ac78", "#c98a58", "#a86a40", "#824c30", "#3e2020"),
    "deep": ramp("#ad7650", "#8c5a3c", "#6c422e", "#502f24", "#28161a"),
}
BLACK = ramp("#565264", "#3a3846", "#2a2834", "#1f1d28", "#121019")
WHITE = ramp("#ffffff", "#eef0f8", "#c8cde0", "#9aa0bc", "#3c4058")
GREY = ramp("#b4b9c8", "#8d93a6", "#6b7086", "#4e5268", "#26283a")

BRACO = {}   # cor de pele marcada -> o que vai por cima do braço (faixas, luva) em qualquer pose
class Fig:
    def __init__(self): self.g = {}
    def add(self, lay, line=True):
        px = lay.p
        if line:
            ln = lay.line
            for (x, y) in px:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    k = (x + a, y + b)
                    if k not in px: self.g[k] = ln
        self.g.update(px)
        return self

class Lay:
    """camada: pinta com rampas; line = cor do contorno"""
    def __init__(self, r): self.p = {}; self.line = r[4]
    def dot(self, x, y, c): self.p[(x, y)] = hx(c) if isinstance(c, str) else c; return self
    def dots(self, pts, c):
        for x, y in pts: self.dot(x, y, c)
        return self
    def ell(self, cx, cy, rx, ry, r, y0=-99, y1=99, x0=-99, x1=99):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if not (y0 <= y <= y1 and x0 <= x <= x1): continue
                nx, ny = (x - cx) / rx, (y - cy) / ry
                if nx * nx + ny * ny > 1: continue
                v = -.55 * nx - .8 * ny
                self.p[(x, y)] = r[0] if v > .62 else r[1] if v > -.2 else r[2] if v > -.66 else r[3]
        return self
    def spans(self, y0, rows, r, hi=1, sh=2, base=True):
        """linhas de (x0,x1): 1ª coluna clara, últimas escuras, última linha em sombra"""
        n = len(rows)
        for i, row in enumerate(rows):
            if row is None: continue
            a, b = row
            for x in range(a, b + 1):
                c = r[1]
                if x - a < hi and b - a > 2: c = r[0]
                if b - x < sh and b - a > 1: c = r[2]
                if b - x < 1 and b - a > 4: c = r[3]
                if base and i == n - 1: c = r[2] if x < b else r[3]
                self.p[(x, y0 + i)] = c
        return self
    def box(self, x0, y0, x1, y1, r, **k): return self.spans(y0, [(x0, x1)] * (y1 - y0 + 1), r, **k)
    def flat(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): self.dot(x, y, c)
        return self
    def limb(self, pts, w, r):
        """membro com espessura, de ponto a ponto"""
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(xb - xa), abs(yb - ya)) * 2))
            for i in range(n + 1):
                x, y = xa + (xb - xa) * i / n, ya + (yb - ya) * i / n
                a = int(round(x - w / 2))
                for k in range(w): self.p[(a + k, int(round(y)))] = r[0] if k == 0 and w > 3 else r[2] if k >= w - 1 else r[1]
        if tuple(r[1]) in BRACO: BRACO[tuple(r[1])](self, pts, w)
        return self
    def streak(self, pts, c):
        """mecha: só pinta onde já existe a camada"""
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(xb - xa), abs(yb - ya))))
            for i in range(n + 1):
                k = (int(round(xa + (xb - xa) * i / n)), int(round(ya + (yb - ya) * i / n)))
                if k in self.p: self.p[k] = c
        return self
    def move(self, dx=0, dy=0): self.p = {(x + dx, y + dy): c for (x, y), c in self.p.items()}; return self
    def cut(self, f): self.p = {k: c for k, c in self.p.items() if not f(*k)}; return self

# ---------------------------------------------------------------- corpo comum
def eye(L, x, y, col, blink, side=False, lash="#1a1622"):
    """olho de 3×4 (2×4 de lado) com brilho; piscando vira um risco"""
    w = 2 if side else 3
    if blink:
        for i in range(w): L.dot(x + i, y + 2, lash)
        return
    c = hx(col); lt = tuple(min(255, int(v * 1.25 + 40)) for v in c); dk = tuple(int(v * .45) for v in c)
    for i in range(w): L.dot(x + i, y, lash)
    for j in (1, 2, 3):
        for i in range(w): L.dot(x + i, y + j, dk if j == 1 else c if j == 2 else lt)
    L.dot(x, y + 1, "#ffffff")
    if not side: L.dot(x + 2, y + 3, c)

def round_face(L, s, dy):
    """rosto liso e redondo, sem nariz: sombra só no fio de baixo e na borda direita"""
    for (x, y) in list(L.p):
        if y - dy < 10: continue
        under = (x, y + 1) not in L.p
        L.p[(x, y)] = s[2] if under or (x + 1, y) not in L.p else s[1]

def head_front(F, c, dy, blink, brow=None):
    s = SKIN[c["skin"]]
    ears = Lay(s).ell(7, 17 + dy, 1.6, 2.2, s).ell(24, 17 + dy, 1.6, 2.2, s); F.add(ears)
    L = Lay(s).ell(15.5, 14.5 + dy, 8.4, 8.2, s)
    for y in range(8, 23):   # rosto mais chapado, sombra só na borda
        for x in range(8, 23):
            if (x, y + dy) in L.p and ((x - 15.5) / 7.2) ** 2 + ((y - 14.2) / 7.2) ** 2 < 1: L.p[(x, y + dy)] = s[1]
    round_face(L, s, dy)
    for x in range(9, 23):
        if (x, 9 + dy) in L.p: L.p[(x, 9 + dy)] = s[2]
    F.add(L)
    f = Lay(s)
    eye(f, 10, 15 + dy, c["eye"], blink); eye(f, 19, 15 + dy, c["eye"], blink)
    f.dots([(9, 20 + dy), (10, 20 + dy), (21, 20 + dy), (22, 20 + dy)], c.get("blush", s[2]))
    f.dots([(15, 21 + dy), (16, 21 + dy)], s[3])
    if brow: f.dots([(10, 13 + dy), (11, 13 + dy), (12, 13 + dy), (19, 13 + dy), (20, 13 + dy), (21, 13 + dy)], brow)
    F.add(f, False)

def head_side(F, c, dy, blink, brow=None):
    s = SKIN[c["skin"]]
    L = Lay(s).ell(15, 14.5 + dy, 8.2, 8.2, s)
    for y in range(8, 22):
        for x in range(7, 21):
            if (x, y + dy) in L.p and ((x - 14) / 7) ** 2 + ((y - 14.2) / 7.2) ** 2 < 1: L.p[(x, y + dy)] = s[1]
    round_face(L, s, dy)
    F.add(L)
    f = Lay(s); eye(f, 9, 15 + dy, c["eye"], blink, True)
    f.dots([(11, 19 + dy), (12, 19 + dy)], c.get("blush", s[2])); f.dots([(9, 20 + dy), (10, 20 + dy)], s[3])
    f.dots([(18, 16 + dy), (19, 16 + dy), (19, 17 + dy), (18, 18 + dy)], s[2]); f.dot(18, 17 + dy, s[3])
    if brow: f.dots([(9, 13 + dy), (10, 13 + dy)], brow)
    F.add(f, False)

def shoe_front(x, y, r, sole): return Lay(r).spans(y, [(x, x + 3), (x - 1, x + 4), (x - 1, x + 4)], r).flat(x - 1, y + 3, x + 4, y + 3, sole)
def shoe_side(x, y, r, sole): return Lay(r).spans(y, [(x, x + 3), (x - 2, x + 4), (x - 3, x + 4)], r).flat(x - 3, y + 3, x + 4, y + 3, sole)

def legs_front(F, c, f):
    """pernas com calça até `split` e outra cor (pele, meia, bota) embaixo"""
    for x, up in ((11, 3 if f == 1 else 0), (17, 3 if f == 2 else 0)):
        L = Lay(c["pants"]); bot = 42 - up
        L.box(x, 32, x + 3, bot, c["pants"], base=False)
        if c["split"] < 42:
            low = c["lower"]; L.box(x, min(c["split"], bot), x + 3, bot, low, base=False)
        F.add(L); S = shoe_front(x, 42 - up, c["shoe"], c["sole"]); F.add(S)
        if c.get("boot"): c["boot"](F, x, 42 - up, "f")

def legs_side(F, c, f):
    hip = (15.5, 33)
    if f in (0, 3): sets = [((17, 38), (17, 43), 15, 42, 0), ((15, 38), (15, 43), 13, 42, 0)]
    else:
        a = ((11.5, 38), (9.5, 42.5), 8, 42, 0); b = ((19.5, 37.5), (22.5, 40.5), 21, 40, 1)
        sets = [b, a]
    for i, (k, an, sx, sy, back) in enumerate(sets):
        far = (i == 0) if f != 2 else (i == 1)
        P = c["pants"]; dark = [P[1], P[2], P[3], P[3], P[4]] if far else P
        L = Lay(P).limb([hip, k, an], 5, dark)
        if c["split"] < 42:
            lo = c["lower"]; lo = [lo[1], lo[2], lo[3], lo[3], lo[4]] if far else lo
            T = Lay(lo).limb([hip, k, an], 4, lo).cut(lambda x, y: y < c["split"])
            L.cut(lambda x, y: y >= c["split"]); F.add(T)
        F.add(L); sr = c["shoe"]; sr = [sr[1], sr[2], sr[3], sr[3], sr[4]] if far else sr
        F.add(shoe_side(sx, sy, sr, c["sole"]))
        if c.get("boot"): c["boot"](F, sx, sy, "s")

def torso_front(F, c, dy, r=None):
    r = r or c["shirt"]
    F.add(Lay(r).spans(23 + dy, [(12, 19), (10, 21), (9, 22)] + [(10, 21)] * 7 + [(10, 21)], r))
def torso_side(F, c, dy, r=None):
    r = r or c["shirt"]
    F.add(Lay(r).spans(23 + dy, [(12, 18), (11, 19), (11, 20)] + [(11, 20)] * 6 + [(12, 20), (12, 20)], r))

def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    r = r or c["sleeve"]; s = SKIN[c.get("hand", c["skin"])]
    for x, d in ((6, -1 if f == 1 else 1 if f == 2 else 0), (22, 1 if f == 1 else -1 if f == 2 else 0)):
        y = 24 + dy; L = Lay(r); rows = [(x + 1, x + 3) if x < 10 else (x, x + 2)] + [(x, x + 3)] * (long + d)
        if long < 8:   # manga curta: pele no resto
            A = Lay(s).box(x, y + 1, x + 3, y + 9 + d, s, base=False); F.add(A)
        elif hand: F.add(Lay(s).spans(y + long + d, [(x, x + 3), (x, x + 3), (x + 1, x + 2)], s))
        if long > 0: L.spans(y, rows, r); F.add(L)

def arm_side(F, c, dy, f, r=None, long=8):
    r = r or c["sleeve"]; s = SKIN[c.get("hand", c["skin"])]; y = 25 + dy
    d = {0: 0, 3: 0, 1: 4, 2: -4}[f]; sh = (16, y); el = (16 + d * .4, y + 4); hd = (16 + d, y + 8)
    F.add(Lay(s).limb([sh, el, hd, (hd[0], hd[1] + 1)], 3, s))
    if long: F.add(Lay(r).limb([sh, el, hd], 4, r).cut(lambda a, b: b > y + long - 1))

def bang(L, pts, r):  # triângulos da franja
    for x, y, n in pts:
        for i in range(n):
            for k in range(x + i // 2, x + n - (i + 1) // 2): L.dot(k, y + i, r[1] if i < n - 1 else r[2])
    return L

# ---------------------------------------------------------------- personagens
def virgil(F, d, f, c, dy, bl):
    hr = ramp("#7a6690", "#54445f", "#3a2f46", "#291f33", "#140e1c"); hd = ramp("#6a6678", "#4c4958", "#383542", "#282530", "#121019")
    def dread(L, x, y0, y1, w=2):
        for y in range(y0, y1 + 1):
            for k in range(w): L.dot(x + k, y, hr[(1 if k == 0 else 2) if (y - y0) % 3 else (0 if k == 0 else 3)])
    if d == "d":
        B = Lay(hr)
        for i, x in enumerate((4, 6, 24, 26)): dread(B, x, 11 + dy, (27 if i in (1, 2) else 25) + dy)
        F.add(B); legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f)
        F.add(Lay(hd).spans(30 + dy, [(12, 19), (11, 20), (11, 20)], hd))   # bolso canguru
        F.add(Lay(hd).spans(22 + dy, [(8, 23), (8, 23), (10, 21), (13, 18)], hd))
        head_front(F, c, dy, bl, hr[3])
        F.add(Lay(WHITE).dots([(13, y + dy) for y in range(25, 29)] + [(18, y + dy) for y in range(25, 28)], WHITE[1]).dot(13, 29 + dy, "#9aa0bc").dot(18, 28 + dy, "#9aa0bc"), False)
        T = Lay(hr).ell(15.5, 10 + dy, 10, 8.6, hr, y1=10 + dy)
        for i, x in enumerate(range(6, 25, 2)): dread(T, x, 5 + dy + abs(i - 4) // 2, 10 + dy + (1 if i % 2 else 0) + (2 if x < 8 or x > 22 else 0))
        F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f)
        F.add(Lay(hd).ell(15.5, 26 + dy, 7.5, 5, hd)); F.add(Lay(hd).spans(22 + dy, [(9, 22), (9, 22)], hd))
        T = Lay(hr).ell(15.5, 12 + dy, 10, 10, hr)
        for i, x in enumerate(range(6, 25, 2)): dread(T, x, 6 + dy + abs(i - 4) // 2, 23 + dy + (i * 3) % 4)
        F.add(T)
    else:
        legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(hd).ell(19, 25 + dy, 4, 3.4, hd)); F.add(Lay(hd).spans(22 + dy, [(10, 20), (10, 21)], hd)); arm_side(F, c, dy, f)
        head_side(F, c, dy, bl, hr[3]); T = Lay(hr).ell(16, 10.5 + dy, 9.6, 8.8, hr, y1=9 + dy)
        for i, x in enumerate(range(9, 27, 2)): dread(T, x, 5 + dy + abs(i - 3) // 2, (10 if x < 15 else 13 if x < 18 else 24 - (x - 18) // 2) + dy + i % 2)
        F.add(T)

def faye(F, d, f, c, dy, bl):
    h = ramp("#fbeeff", "#e9d2f5", "#cba8e2", "#a583c6", "#4c3070"); pk = ramp("#ffb8e4", "#ee8ed0", "#cc62b0", "#9c4490", "#4c2058")
    band = ramp("#5a78d8", "#34489c", "#26356f", "#1c2650", "#10142e"); coat = ramp("#f6e6c4", "#e2cb9e", "#c0a274", "#96794f", "#4a3428")
    def tips(L, y):
        for (x, yy), col in list(L.p.items()):
            if yy >= y + (x % 3 == 0): L.p[(x, yy)] = pk[h.index(col)] if col in h[:4] else col
    if d == "d":
        B = Lay(h).spans(9 + dy, [(5, 26)] * 4 + [(4, 27)] * 14 + [(4, 27), (4, 26), (5, 26), (5, 25), (6, 24)], h, 1, 3); tips(B, 25 + dy)
        F.add(B); legs_front(F, c, f); torso_front(F, c, dy, WHITE)
        F.add(Lay(GREY).spans(31 + dy, [(10, 21), (10, 21), (9, 22), (9, 22), (9, 22)], GREY).dots([(12, y + dy) for y in range(32, 36)] + [(16, y + dy) for y in range(32, 36)] + [(19, y + dy) for y in range(32, 36)], GREY[2]))
        F.add(Lay(coat).spans(23 + dy, [(10, 12), (9, 12)] + [(9, 11)] * 12, coat, sh=1)); F.add(Lay(coat).spans(23 + dy, [(19, 21), (19, 22)] + [(20, 22)] * 12, coat, sh=1))
        F.add(Lay(band).dots([(13 + i, 24 + dy + i) for i in range(7)] + [(13 + i, 25 + dy + i) for i in range(7)], band[1]), False)
        F.add(Lay(band).box(18, 31 + dy, 21, 34 + dy, band).dot(19, 32 + dy, "#ffd84a").dot(20, 32 + dy, "#ffd84a"))
        arms_front(F, c, dy, f, coat); F.add(Lay(WHITE).spans(22 + dy, [(12, 19), (12, 19)], WHITE))
        head_front(F, c, dy, bl, h[3])
        T = Lay(h).ell(15.5, 9.8 + dy, 10.4, 8, h, y1=9 + dy); T.box(5, 9 + dy, 7, 24 + dy, h, sh=1).box(24, 9 + dy, 26, 24 + dy, h, sh=1)
        bang(T, [(8, 10 + dy, 4), (11, 10 + dy, 3), (14, 10 + dy, 4), (18, 10 + dy, 3), (21, 10 + dy, 3)], h)
        T.streak([(12, 4 + dy), (9, 9 + dy)], h[2]).streak([(18, 3 + dy), (20, 9 + dy)], h[2]).streak([(25, 12 + dy), (25, 22 + dy)], h[3]); tips(T, 22 + dy); F.add(T)
        F.add(Lay(band).spans(7 + dy, [(6, 25), (6, 25)], band).dots([(9, 7 + dy), (10, 7 + dy)], "#ffffff"))
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, coat); F.add(Lay(coat).spans(31 + dy, [(10, 21)] * 2 + [(9, 22)] * 3, coat)); arms_front(F, c, dy, f, coat)
        T = Lay(h).ell(15.5, 12 + dy, 10.6, 10, h).spans(12 + dy, [(5, 26)] * 6 + [(4, 27)] * 10 + [(5, 27), (5, 26), (6, 25), (7, 23)], h, 2, 4)
        for x, a, b in ((9, 8, 28), (13, 4, 31), (18, 6, 30), (22, 5, 29)): T.streak([(x, a + dy), (x - 1, 20 + dy), (x, b + dy)], h[2]).streak([(x + 1, a + 3 + dy), (x, 18 + dy)], h[0])
        tips(T, 26 + dy); F.add(T); F.add(Lay(band).spans(7 + dy, [(6, 25), (6, 25)], band))
    else:
        B = Lay(h).spans(10 + dy, [(16, 25)] * 3 + [(16, 26)] * 9 + [(17, 27)] * 6 + [(18, 27), (19, 26), (21, 25)], h, 1, 3); tips(B, 25 + dy); 
        legs_side(F, c, f); torso_side(F, c, dy, coat); F.add(Lay(GREY).spans(31 + dy, [(11, 17)] * 2 + [(10, 17)] * 2, GREY)); F.add(Lay(coat).spans(24 + dy, [(13, 20)] * 7 + [(13, 21)] * 5, coat))
        F.add(Lay(WHITE).spans(22 + dy, [(11, 18), (11, 18)], WHITE)); arm_side(F, c, dy, f, coat)
        head_side(F, c, dy, bl, h[3])
        T = Lay(h).ell(16, 10 + dy, 9.8, 8.2, h, y1=9 + dy).spans(9 + dy, [(16, 25)] * 4 + [(17, 26)] * 12 + [(18, 27)] * 4 + [(18, 26), (19, 26), (21, 24)], h, 1, 3); tips(T, 25 + dy)
        bang(T, [(7, 10 + dy, 3), (10, 10 + dy, 4), (13, 10 + dy, 5)], h); T.streak([(16, 4 + dy), (21, 12 + dy), (22, 24 + dy)], h[2]).streak([(12, 4 + dy), (10, 9 + dy)], h[2]); F.add(T)
        F.add(Lay(band).spans(7 + dy, [(7, 25), (7, 25)], band).dot(9, 7 + dy, "#ffffff"))

def juniper(F, d, f, c, dy, bl):
    h = ramp("#dcff8c", "#aee24c", "#7dba30", "#54881f", "#22400f"); s = SKIN[c["skin"]]; belt = ramp("#54505e", "#2c2a34", "#1f1d26", "#18161e", "#0c0b10")
    def waist(a, b):
        F.add(Lay(s).spans(31 + dy, [(a, b)], s), False)
        F.add(Lay(belt).spans(32 + dy, [(a, b), (a, b)], belt).dots([(a + 2, 32 + dy), (a + 5, 33 + dy), (b - 2, 32 + dy)], "#e4e8f4"), False)
    if d == "d":
        B = Lay(h).spans(9 + dy, [(5, 26)] * 5 + [(4, 27)] * 14 + [(4, 26), (5, 26), (5, 25), (6, 25)], h, 1, 3); 
        for x in (5, 25): B.streak([(x + 1, 14 + dy), (x, 30 + dy)], h[3])
        F.add(B); legs_front(F, c, f); torso_front(F, c, dy); waist(10, 21)
        sk = Lay(WHITE).spans(25 + dy, [(13, 18), (12, 19), (12, 19), (13, 18), (14, 17)], [WHITE[0], WHITE[1], WHITE[2], WHITE[2], WHITE[4]]).dots([(13, 26 + dy), (14, 26 + dy), (17, 26 + dy), (18, 26 + dy), (13, 27 + dy), (14, 27 + dy), (17, 27 + dy), (18, 27 + dy), (15, 29 + dy)], "#2c2a34"); F.add(sk, False)
        F.add(Lay(WHITE).dots([(20, 34 + dy), (21, 35 + dy), (21, 36 + dy), (20, 37 + dy), (19, 36 + dy)], WHITE[2]), False)
        arms_front(F, c, dy, f, None, True, 3)
        for x, k in ((6, -1 if f == 1 else 1 if f == 2 else 0), (22, 1 if f == 1 else -1 if f == 2 else 0)) if f < 4 else (): F.add(Lay(belt).box(x, 31 + dy + k, x + 3, 32 + dy + k, belt).dot(x + 1, 31 + dy + k, "#e4e8f4"), False)
        F.add(Lay(belt).box(12, 22 + dy, 19, 23 + dy, belt).dot(16, 23 + dy, "#e4e8f4")); head_front(F, c, dy, bl, h[3])
        T = Lay(h).ell(15.5, 10 + dy, 10.6, 8.4, h, y1=10 + dy); T.box(5, 9 + dy, 8, 22 + dy, h, sh=1).box(23, 9 + dy, 26, 22 + dy, h, sh=1)
        bang(T, [(8, 11 + dy, 3), (11, 11 + dy, 3), (14, 11 + dy, 5), (18, 11 + dy, 3), (21, 11 + dy, 3)], h)
        for p in ([(14, 3), (10, 11)], [(17, 3), (18, 12)], [(20, 5), (23, 12)], [(24, 12), (25, 20)], [(7, 12), (7, 20)]): T.streak([(x, y + dy) for x, y in p], h[2])
        T.streak([(10, 5 + dy), (8, 8 + dy)], hx("#f4ffd0")).streak([(12, 4 + dy), (11, 6 + dy)], hx("#f4ffd0")); F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); waist(10, 21); arms_front(F, c, dy, f, None, True, 3)
        T = Lay(h).ell(15.5, 12 + dy, 10.6, 10, h).spans(12 + dy, [(5, 26)] * 8 + [(4, 27)] * 7 + [(5, 26), (6, 25), (8, 24), (10, 21)], h, 2, 4)
        for x, b in ((8, 26), (12, 28), (16, 30), (20, 28), (24, 25)): T.streak([(x // 2 + 8, 5 + dy), (x, 15 + dy), (x, b + dy)], h[2])
        T.streak([(10, 5 + dy), (8, 11 + dy)], hx("#f4ffd0")).streak([(14, 4 + dy), (13, 9 + dy)], hx("#f4ffd0")); F.add(T)
    else:
        B = Lay(h).spans(10 + dy, [(16, 26)] * 12 + [(17, 27)] * 5 + [(18, 27), (19, 26), (21, 25)], h, 1, 3).streak([(21, 11 + dy), (23, 28 + dy)], h[3])
        legs_side(F, c, f); torso_side(F, c, dy); waist(12, 20); arm_side(F, c, dy, f, None, 3)
        F.add(Lay(belt).box(12, 22 + dy, 18, 23 + dy, belt)); head_side(F, c, dy, bl, h[3])
        T = Lay(h).ell(16, 10.4 + dy, 10, 8.6, h, y1=10 + dy).spans(10 + dy, [(16, 26)] * 6 + [(17, 27)] * 11 + [(18, 27), (18, 26), (19, 26), (21, 25)], h, 1, 3)
        bang(T, [(7, 11 + dy, 3), (10, 11 + dy, 3), (13, 11 + dy, 5)], h); T.streak([(16, 4 + dy), (21, 12 + dy), (22, 28 + dy)], h[2]).streak([(13, 4 + dy), (10, 11 + dy)], h[2]).streak([(12, 4 + dy), (9, 7 + dy)], hx("#f4ffd0")); F.add(T)

def owen(F, d, f, c, dy, bl):
    h = ramp("#5c5a70", "#36343f", "#26242e", "#1b1a22", "#0e0d13"); cap = ramp("#ff8474", "#dc4440", "#aa2c34", "#7c1e2a", "#3a0c18"); br = ramp("#ffeca0", "#eec04c", "#c08c2c", "#8c6020", "#442c10"); sc = ramp("#a8cdf0", "#6c98cc", "#4a72a8", "#355482", "#182848")
    def curls(L, pts):
        for x, y in pts: L.dot(x, y + dy, h[0]).dot(x + 1, y + 1 + dy, h[3])
    if d == "d":
        F.add(Lay(h).ell(15.5, 14 + dy, 11.4, 8, h)); legs_front(F, c, f); torso_front(F, c, dy)
        F.add(Lay(c["shirt"]).dots([(16, y + dy) for y in range(27, 34)], c["shirt"][3]).dots([(15, 28 + dy), (15, 31 + dy)], "#ffe08a"), False)
        F.add(Lay(c["shirt"]).box(10, 33 + dy, 21, 33 + dy, [c["shirt"][2]] * 5), False); arms_front(F, c, dy, f)
        F.add(Lay(sc).spans(27 + dy, [(17, 20)] * 5 + [(18, 20)], sc)); F.add(Lay(sc).spans(22 + dy, [(9, 22), (8, 23), (8, 23), (10, 21)], sc).dots([(11, 24 + dy), (12, 24 + dy), (16, 25 + dy), (17, 25 + dy)], sc[3]))
        head_front(F, c, dy, bl, h[3]); E = Lay(h).ell(6.5, 13 + dy, 3, 5, h).ell(24.5, 13 + dy, 3, 5, h); curls(E, [(5, 11), (6, 14), (24, 11), (25, 14)]); F.add(E)
        F.add(Lay(h).spans(9 + dy, [(8, 23), (8, 22)], h).dots([(9, 11 + dy), (12, 11 + dy), (13, 11 + dy), (18, 11 + dy), (21, 11 + dy)], h[2]), False)
        F.add(Lay(cap).ell(15.5, 8 + dy, 9.6, 7, cap, y1=8 + dy).streak([(15, 1 + dy), (15, 5 + dy)], cap[2])); F.add(Lay(br).spans(4 + dy, [(14, 17), (13, 18), (14, 17)], br, base=False), False)
        F.add(Lay(br).spans(8 + dy, [(6, 25), (5, 26), (8, 23)], br))
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f)
        E = Lay(h).ell(15.5, 13.5 + dy, 11.4, 8.6, h); curls(E, [(6, 13), (9, 16), (12, 12), (15, 17), (18, 13), (21, 17), (23, 12), (12, 19), (18, 20)]); F.add(E)
        F.add(Lay(sc).spans(26 + dy, [(12, 16)] * 6 + [(13, 16)] * 2, sc)); F.add(Lay(sc).spans(22 + dy, [(9, 22), (8, 23), (9, 22)], sc))
        F.add(Lay(cap).ell(15.5, 9 + dy, 10, 8, cap, y1=9 + dy).spans(9 + dy, [(6, 25)], cap).streak([(15, 2 + dy), (15, 8 + dy)], cap[2])); F.add(Lay(h).spans(8 + dy, [(13, 18), (14, 17)], h))
    else:
        E = Lay(h).ell(20, 14 + dy, 6.4, 7, h); curls(E, [(19, 11), (22, 13), (20, 17), (23, 17)])
        legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(sc).spans(26 + dy, [(18, 21)] * 6 + [(19, 21)], sc)); arm_side(F, c, dy, f)
        F.add(Lay(sc).spans(22 + dy, [(10, 20), (9, 21), (10, 21)], sc)); head_side(F, c, dy, bl, h[3]); F.add(E)
        F.add(Lay(h).spans(9 + dy, [(9, 20), (12, 19)], h), False)
        F.add(Lay(cap).ell(16, 8 + dy, 9.4, 7, cap, y1=8 + dy).streak([(17, 1 + dy), (18, 7 + dy)], cap[2])); F.add(Lay(br).spans(4 + dy, [(8, 11), (8, 11)], br, base=False), False); F.add(Lay(br).spans(8 + dy, [(2, 15), (1, 14)], br))

def adson(F, d, f, c, dy, bl):
    h = ramp("#fffbd2", "#f6da84", "#d8ab4c", "#a87a30", "#523210"); band = BLACK; coat = WHITE; pu = ramp("#c89cff", "#9450ea", "#6c34b8", "#4a2284", "#220e44")
    def spikes(T, pts):
        for x, y, n, lean in pts:
            for i in range(n):
                w = max(1, round((n - i) * .85))
                for k in range(w): T.dot(int(round(x + lean * i)) + k, y + dy - i, h[0] if k == 0 else h[1] if k < w - 1 else h[2])
    if d == "d":
        legs_front(F, c, f); torso_front(F, c, dy); F.add(Lay(BLACK).dots([(15, y + dy) for y in range(27, 33)], BLACK[3]), False)
        arms_front(F, c, dy, f)
        F.add(Lay(coat).spans(23 + dy, [(9, 13), (9, 13), (9, 12)] + [(9, 12)] * 8 + [(8, 12)] * 4, coat, sh=1)); F.add(Lay(coat).spans(23 + dy, [(18, 22), (18, 22), (19, 22)] + [(19, 22)] * 8 + [(19, 23)] * 4, coat, sh=2))
        F.add(Lay(pu).dots([(12, y + dy) for y in range(26, 37)] + [(19, y + dy) for y in range(26, 37)], pu[1]).dots([(13, 25 + dy), (18, 25 + dy)], pu[0]), False)
        F.add(Lay(band).spans(22 + dy, [(11, 20), (11, 20), (13, 18)], band)); head_front(F, c, dy, bl, h[3])
        T = Lay(h).ell(15.5, 9 + dy, 10, 6.6, h, y1=10 + dy); T.box(6, 10 + dy, 7, 16 + dy, h, sh=1).box(24, 10 + dy, 25, 16 + dy, h, sh=1)
        spikes(T, [(6, 10, 6, -.55), (7, 6, 6, -.35), (12, 4, 5, 0), (17, 5, 6, .45), (20, 9, 6, .75)])
        T.streak([(12, 3 + dy), (10, 8 + dy)], h[2]).streak([(18, 3 + dy), (20, 8 + dy)], h[2]); F.add(T)
        F.add(Lay(band).spans(9 + dy, [(7, 24), (7, 24), (7, 24)], band).dots([(9, 9 + dy), (10, 9 + dy)], "#8f8ba6")); F.add(bang(Lay(h), [(11, 8 + dy, 5), (17, 8 + dy, 4)], h))
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, coat); arms_front(F, c, dy, f); F.add(Lay(coat).spans(24 + dy, [(9, 22)] * 10 + [(8, 23)] * 4, coat, 1, 3).streak([(16, 28 + dy), (16, 38 + dy)], coat[2]))
        F.add(Lay(pu).box(10, 34 + dy, 21, 34 + dy, pu), False); F.add(Lay(band).spans(22 + dy, [(10, 21), (10, 21)], band))
        T = Lay(h).ell(15.5, 13 + dy, 9.8, 9, h); spikes(T, [(6, 10, 6, -.55), (7, 6, 6, -.35), (12, 4, 5, 0), (17, 5, 6, .45), (20, 9, 6, .75)])
        for x in (9, 13, 17, 21): T.streak([(x, 14 + dy), (x + 1, 21 + dy)], h[2]).streak([(x, 5 + dy), (x, 8 + dy)], h[0])
        F.add(T); F.add(Lay(band).spans(10 + dy, [(6, 25), (6, 25), (6, 25)], band)); F.add(Lay(band).spans(13 + dy, [(20, 23), (21, 24), (22, 24), (22, 25), (23, 25)], band))
    else:
        legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(coat).spans(24 + dy, [(14, 20)] * 8 + [(14, 21)] * 6, coat, 1, 2)); F.add(Lay(pu).dots([(14, y + dy) for y in range(25, 38)], pu[1]), False); arm_side(F, c, dy, f)
        F.add(Lay(band).spans(22 + dy, [(11, 19), (11, 19)], band)); head_side(F, c, dy, bl, h[3])
        T = Lay(h).ell(16.5, 9.6 + dy, 9.4, 7, h, y1=10 + dy).spans(10 + dy, [(16, 25)] * 5 + [(18, 25), (19, 24), (20, 23)], h, 1, 3)
        spikes(T, [(7, 7, 5, -.4), (11, 4, 5, 0), (16, 4, 5, .4), (20, 7, 6, .7), (22, 12, 5, .8)]); T.streak([(19, 6 + dy), (22, 16 + dy)], h[2]); F.add(T)
        F.add(Lay(band).spans(9 + dy, [(7, 25), (7, 25), (7, 25)], band).dot(9, 9 + dy, "#8f8ba6")); F.add(bang(Lay(h), [(8, 8 + dy, 5)], h)); F.add(Lay(band).spans(12 + dy, [(24, 27), (25, 28), (26, 28), (26, 29)], band))

def kiichi(F, d, f, c, dy, bl):
    pk = ramp("#ffc4d4", "#f590ac", "#cf6488", "#9c4468", "#4e1c3c"); bu = ramp("#bfeaff", "#7cc4ea", "#4f97c8", "#36709e", "#173450"); h = ramp("#ffb474", "#ee7e3c", "#c05a28", "#8c3c1e", "#401408"); jk = c["sleeve"]; belt = ramp("#c08850", "#8e5a34", "#6c4028", "#4e2e20", "#281410")
    def stripes(L):
        for (x, y), col in list(L.p.items()):
            if ((y - dy) // 3) % 2: L.p[(x, y)] = bu[pk.index(col)] if col in pk[:4] else col
        return L
    def braid(L, x, y0, n):
        for i in range(n):
            r = pk if (i // 3) % 2 else bu; o = (0, 1, 1)[i % 3]
            for k in range(3): L.dot(x + k + (o if i % 6 < 3 else -o) // 2, y0 + dy + i, r[0 if k == 0 else 1 if k == 1 else 2] if i % 3 != 2 else r[3])
        L.dots([(x, y0 + dy + n), (x + 1, y0 + dy + n), (x + 2, y0 + dy + n), (x + 1, y0 + dy + n + 1)], h[1]); return L
    def ears(xs):
        for x in xs: F.add(Lay(pk).spans(1 + dy, [(x + 1, x + 2), (x, x + 3), (x, x + 4), (x, x + 4)], pk).dots([(x + 1, 3 + dy), (x + 2, 3 + dy)], pk[2]))
    if d == "d":
        legs_front(F, c, f); torso_front(F, c, dy, WHITE)
        F.add(Lay(belt).box(10, 32 + dy, 21, 33 + dy, belt).dots([(15, 32 + dy), (16, 32 + dy)], "#ffe08a")); F.add(Lay(jk).spans(23 + dy, [(9, 13), (9, 13), (9, 12)] + [(9, 12)] * 8, jk, sh=1)); F.add(Lay(jk).spans(23 + dy, [(18, 22), (18, 22), (19, 22)] + [(19, 22)] * 8, jk))
        arms_front(F, c, dy, f); head_front(F, c, dy, bl)
        G = Lay(h).spans(9 + dy, [(7, 24), (7, 24)], h).box(6, 11 + dy, 7, 18 + dy, h, sh=1).box(24, 11 + dy, 25, 18 + dy, h, sh=1); bang(G, [(8, 11 + dy, 4), (12, 11 + dy, 3), (15, 11 + dy, 4), (19, 11 + dy, 4)], h); F.add(G)
        ears((6, 21)); F.add(stripes(Lay(pk).ell(15.5, 10 + dy, 10.6, 8, pk, y1=9 + dy).spans(8 + dy, [(5, 26), (5, 26)], pk))); F.add(stripes(Lay(pk).spans(10 + dy, [(4, 7)] * 6 + [(4, 6)] * 2, pk)))
        F.add(stripes(Lay(pk).spans(10 + dy, [(24, 27)] * 6 + [(25, 27)] * 2, pk))); F.add(braid(Lay(pk), 4, 19, 12)); F.add(braid(Lay(pk), 25, 19, 12))
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, jk); F.add(Lay(jk).dots([(x, 32 + dy) for x in range(10, 22)], jk[3]).dots([(16, y + dy) for y in range(25, 32)], jk[2]), False); arms_front(F, c, dy, f)
        G = Lay(h).ell(15.5, 14 + dy, 9.6, 8.6, h); [G.streak([(x, 14 + dy), (x, 22 + dy)], h[2]) for x in (9, 13, 17, 21)]; F.add(G)
        ears((6, 21)); F.add(stripes(Lay(pk).ell(15.5, 11 + dy, 10.6, 9, pk, y1=11 + dy).spans(11 + dy, [(5, 26), (5, 26)], pk))); F.add(braid(Lay(pk), 4, 14, 16)); F.add(braid(Lay(pk), 25, 14, 16))
    else:
        legs_side(F, c, f); torso_side(F, c, dy, jk); F.add(Lay(WHITE).spans(24 + dy, [(11, 13)] * 8, WHITE), False); F.add(Lay(belt).box(12, 32 + dy, 20, 33 + dy, belt)); arm_side(F, c, dy, f)
        head_side(F, c, dy, bl); G = Lay(h).ell(18, 13 + dy, 7, 8, h, y0=9 + dy); G.cut(lambda x, y: x < 15); bang(G, [(7, 10 + dy, 4), (10, 10 + dy, 4), (13, 10 + dy, 5)], h); F.add(G)
        ears((10, 20)); F.add(stripes(Lay(pk).ell(16, 10 + dy, 10, 8, pk, y1=9 + dy).spans(8 + dy, [(6, 26), (6, 26)], pk))); F.add(stripes(Lay(pk).spans(10 + dy, [(17, 21)] * 6 + [(17, 20), (18, 20)], pk))); F.add(braid(Lay(pk), 18, 19, 12))

def ranger(F, d, f, c, dy, bl):
    """Explorador: chapéu de feltro verde com pena, colete cáqui e mochila"""
    h = ramp("#b88458", "#8a5a3a", "#684028", "#4a2c20", "#22120e"); hat = ramp("#8ed09a", "#4f9a6a", "#357450", "#25543c", "#0f2a20"); vest = ramp("#f0d49a", "#cfa866", "#a68046", "#7a5c34", "#382614"); bag = ramp("#e89468", "#c0603c", "#94442c", "#6c3022", "#30120e"); red = ramp("#ff9a86", "#e65648", "#b63a38", "#842a2c", "#3c1016")
    def felt(side):
        F.add(Lay(hat).ell(15.5, 9 + dy, 8.6, 7.6, hat, y1=8 + dy).streak([(15, 2 + dy), (17, 5 + dy)], hat[2])); F.add(Lay(red).box(7, 7 + dy, 24, 8 + dy, red, base=False), False)
        F.add(Lay(hat).spans(9 + dy, [(3, 28), (2, 29), (5, 26)] if not side else [(2, 27), (1, 28), (4, 25)], hat))
        x = 22 if not side else 19; F.add(Lay(WHITE).dots([(x, 7 + dy), (x + 1, 6 + dy), (x + 1, 5 + dy), (x + 2, 4 + dy), (x + 2, 3 + dy), (x + 3, 2 + dy)], WHITE[0]).dots([(x + 1, 7 + dy), (x + 2, 6 + dy), (x + 2, 5 + dy), (x + 3, 4 + dy), (x + 3, 3 + dy)], WHITE[2]))
    if d == "d":
        F.add(Lay(bag).spans(24 + dy, [(7, 24)] * 8, bag)); legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f)
        for a, b in ((9, 13), (18, 22)): F.add(Lay(vest).spans(24 + dy, [(a, b)] * 9, vest, sh=1).dots([(a + 1, 29 + dy), (a + 2, 29 + dy), (a + 3, 29 + dy)], vest[3]))
        F.add(Lay(bag).dots([(11, y + dy) for y in range(24, 31)] + [(20, y + dy) for y in range(24, 31)], bag[1]), False); F.add(Lay(red).spans(22 + dy, [(11, 20), (11, 20), (13, 18), (15, 16)], red)); head_front(F, c, dy, bl, h[3])
        G = Lay(h).spans(10 + dy, [(7, 24), (7, 24)], h).box(7, 12 + dy, 8, 17 + dy, h, sh=1).box(23, 12 + dy, 24, 17 + dy, h, sh=1); bang(G, [(9, 12 + dy, 3), (12, 12 + dy, 2), (16, 12 + dy, 3), (20, 12 + dy, 3)], h); F.add(G); felt(False)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, vest); arms_front(F, c, dy, f); F.add(Lay(h).ell(15.5, 14 + dy, 8.8, 8.8, h).streak([(12, 14 + dy), (12, 22 + dy)], h[2]).streak([(19, 14 + dy), (19, 22 + dy)], h[2]))
        F.add(Lay(bag).spans(23 + dy, [(10, 21), (9, 22)] + [(8, 23)] * 9 + [(9, 22)], bag)); F.add(Lay(bag).spans(24 + dy, [(11, 20)] * 4, [bag[0], bag[0], bag[1], bag[2], bag[3]])); F.add(Lay(vest).box(8, 21 + dy, 23, 23 + dy, vest)); F.add(Lay(vest).box(14, 27 + dy, 17, 29 + dy, vest)); felt(False)
    else:
        legs_side(F, c, f); F.add(Lay(bag).spans(24 + dy, [(18, 24), (18, 25)] + [(18, 26)] * 7 + [(18, 25)], bag)); F.add(Lay(vest).box(18, 22 + dy, 25, 24 + dy, vest)); torso_side(F, c, dy, vest); F.add(Lay(c["shirt"]).spans(24 + dy, [(11, 12)] * 8, c["shirt"]), False); arm_side(F, c, dy, f)
        F.add(Lay(red).spans(22 + dy, [(10, 18), (10, 18), (10, 13)], red)); head_side(F, c, dy, bl, h[3]); G = Lay(h).ell(18.5, 13.5 + dy, 6, 7, h, y0=10 + dy).cut(lambda x, y: x < 16); bang(G, [(8, 11 + dy, 4), (11, 11 + dy, 3), (14, 11 + dy, 4)], h); F.add(G); felt(True)

def scout(F, d, f, c, dy, bl):
    """Exploradora: óculos de aviação na testa, rabo de cavalo azul-petróleo e capa curta"""
    h = ramp("#8cf0e4", "#3fb8b8", "#2a8894", "#1e626e", "#0b2c38"); cape = ramp("#ffc478", "#f0923c", "#c46a28", "#904a20", "#42200e"); gog = ramp("#d09a66", "#94603a", "#6e4428", "#50301e", "#241209"); lens = "#bff4ff"
    if d == "d":
        T = Lay(h).spans(9 + dy, [(24, 27), (24, 29)] + [(25, 30)] * 7 + [(26, 30)] * 4 + [(27, 30), (28, 29)], h); F.add(T); legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f)
        F.add(Lay(cape).spans(23 + dy, [(10, 21), (8, 23), (7, 24), (6, 25), (6, 25), (7, 14)], cape).spans(28 + dy, [(17, 24)], cape).streak([(16, 24 + dy), (16, 28 + dy)], cape[3])); F.add(Lay(gog).spans(23 + dy, [(14, 17), (14, 17)], [hx("#fff0a8"), hx("#ffd84a"), hx("#d8a020"), hx("#a87818"), gog[4]]))
        head_front(F, c, dy, bl, h[3]); T = Lay(h).ell(15.5, 10 + dy, 10, 8.2, h, y1=11 + dy).box(6, 11 + dy, 8, 21 + dy, h, sh=1).box(23, 11 + dy, 25, 19 + dy, h, sh=1); bang(T, [(8, 12 + dy, 3), (11, 12 + dy, 2), (17, 12 + dy, 2), (20, 12 + dy, 3)], h); T.streak([(17, 3 + dy), (21, 12 + dy)], h[2]).streak([(12, 4 + dy), (9, 9 + dy)], h[0]); F.add(T)
        F.add(Lay(gog).box(6, 7 + dy, 25, 8 + dy, gog)); [F.add(Lay(gog).ell(x, 7.5 + dy, 3.6, 3, gog).ell(x, 7.5 + dy, 2.4, 1.9, [hx("#ffffff"), hx(lens), hx("#7cc8e8"), hx("#4a94c0"), gog[4]])) for x in (11.5, 19.5)]
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); arms_front(F, c, dy, f); F.add(Lay(cape).spans(23 + dy, [(10, 21), (8, 23), (7, 24), (6, 25), (6, 25), (6, 25), (7, 24)], cape, 1, 3).streak([(12, 25 + dy), (11, 29 + dy)], cape[2]).streak([(19, 25 + dy), (20, 29 + dy)], cape[2]))
        F.add(Lay(h).ell(15.5, 12.5 + dy, 9.8, 9.6, h).streak([(10, 8 + dy), (14, 12 + dy)], h[2]).streak([(21, 8 + dy), (17, 12 + dy)], h[2])); F.add(Lay(gog).box(6, 7 + dy, 25, 8 + dy, gog))
        F.add(Lay(h).spans(13 + dy, [(13, 18), (12, 19), (11, 20)] + [(11, 21)] * 7 + [(12, 20)] * 3 + [(13, 19), (14, 17)], h, 1, 3).streak([(15, 15 + dy), (15, 27 + dy)], h[2]).streak([(13, 15 + dy), (13, 21 + dy)], h[0])); F.add(Lay(cape).box(13, 12 + dy, 18, 13 + dy, cape))
    else:
        T = Lay(h).spans(9 + dy, [(23, 26), (23, 28)] + [(24, 30)] * 6 + [(25, 30)] * 4 + [(26, 30)] * 2 + [(27, 29)], h, 1, 3).streak([(26, 11 + dy), (27, 21 + dy)], h[2]); F.add(T); legs_side(F, c, f); torso_side(F, c, dy); arm_side(F, c, dy, f)
        F.add(Lay(cape).spans(23 + dy, [(11, 19), (10, 21), (9, 22), (9, 23), (10, 23), (13, 23)], cape, 1, 3)); head_side(F, c, dy, bl, h[3])
        T = Lay(h).ell(16, 10.4 + dy, 9.6, 8.6, h, y1=11 + dy).spans(11 + dy, [(16, 25)] * 5 + [(17, 24), (18, 23), (19, 22)], h, 1, 3); bang(T, [(7, 12 + dy, 3), (10, 12 + dy, 3), (13, 12 + dy, 5)], h); T.streak([(14, 4 + dy), (22, 9 + dy)], h[2]); F.add(T); F.add(Lay(gog).box(7, 7 + dy, 25, 8 + dy, gog)); F.add(Lay(gog).ell(9.5, 7.5 + dy, 3.2, 3, gog).ell(9, 7.5 + dy, 2, 1.9, [hx("#ffffff"), hx(lens), hx("#7cc8e8"), hx("#4a94c0"), gog[4]]))

# ---- personagens do Mestre
def lyra(F, d, f, c, dy, bl):
    """Lyra: cabelo curto e bagunçado, azul com pontas ciano, presilhas pretas e o baixo nas costas com correia de fita amarela"""
    h = ramp("#7f9cf4", "#4f68d8", "#3a4ab0", "#2c367e", "#141a44"); mid = ramp("#8cc4ff", "#4a94f0", "#3470cc", "#285498", "#142c5c"); tip = ramp("#b4fff6", "#4ee4f0", "#2cb0dc", "#2484bc", "#14446c"); s = SKIN[c["skin"]]
    tape = ramp("#fff2a0", "#ffd23c", "#e0a028", "#a8701c", "#4a2c10"); wood = ramp("#7c8a94", "#465260", "#323c48", "#242c36", "#0e1218"); neck = ramp("#a89cb4", "#6c6078", "#4c4256", "#342c3c", "#16101c")
    def tips(L, y, k=2):
        for (x, yy), col in list(L.p.items()):
            q = y + abs(x - 15.5) * -.35 + (x * 7 % 5) * .5
            if col in h[:4] and yy - dy >= q - 4: L.p[(x, yy)] = (tip if yy - dy >= q else mid)[h.index(col)]
    def flicks(L, pts):   # pontinhas soltas
        for x, y, n, sx in pts:
            for i in range(n):
                for k in range(3 if i < n - 2 else 2 if i < n - 1 else 1): L.dot(x + sx * i, y + dy + i // 2 + k, h[1] if k < 2 else h[2])
    def clips(x): F.add(Lay(BLACK).dots([(x + i, 9 + dy - i // 2) for i in range(4)] + [(x + 1 + i, 11 + dy - i // 2) for i in range(4)], "#17141f"), False)
    def belly(a, b): F.add(Lay(s).spans(30 + dy, [(a, b), (a, b)], s), False); F.add(Lay(GREY).box(a, 32 + dy, b, 32 + dy, [GREY[0], GREY[1], GREY[2], GREY[2], GREY[4]]), False)
    if d == "d":
        F.add(Lay(neck).limb([(24, 27 + dy), (28.5, 19 + dy)], 3, neck)); F.add(Lay(wood).spans(16 + dy, [(28, 30), (28, 31), (28, 30)], wood))
        legs_front(F, c, f); torso_front(F, c, dy); belly(10, 21)
        for i in range(8): F.add(Lay(tape).dots([(20 - i, 24 + dy + i), (19 - i, 24 + dy + i), (18 - i, 24 + dy + i)], "#1d1a22" if i in (2, 5) else tape[1]).dot(20 - i, 24 + dy + i, tape[2]), False)
        arms_front(F, c, dy, f, None, True, 0); F.add(Lay(s).spans(23 + dy, [(12, 19), (12, 19), (17, 20)], [s[1]] * 5), False); F.add(Lay(BLACK).box(12, 23 + dy, 19, 23 + dy, [hx("#17141f")] * 5), False)
        head_front(F, c, dy, bl, h[3]); F.add(Lay(s).dots([(20, 19 + dy), (21, 20 + dy)], s[0]).dots([(10, 14 + dy), (12, 14 + dy), (19, 14 + dy), (21, 14 + dy)], "#d8507c"), False)
        T = Lay(h).ell(15.5, 9.4 + dy, 10.8, 8.4, h, y1=10 + dy).spans(10 + dy, [(5, 8), (4, 8), (4, 8), (4, 7), (4, 7), (5, 7), (5, 7), (6, 7)], h, 1, 1).spans(10 + dy, [(23, 26), (23, 27), (23, 27), (24, 27), (24, 27), (24, 26), (24, 26), (24, 25)], h, 1, 1)
        flicks(T, [(6, 6, 4, -1), (5, 11, 4, -1), (6, 16, 4, -1), (25, 6, 4, 1), (26, 11, 4, 1), (25, 16, 4, 1)]); T.dots([(12, 1 + dy), (13, 0 + dy), (18, 1 + dy), (19, 0 + dy), (20, 0 + dy)], h[1])
        bang(T, [(8, 11 + dy, 3), (10, 11 + dy, 5), (14, 11 + dy, 6), (18, 11 + dy, 4), (21, 11 + dy, 3)], h)
        T.streak([(13, 3 + dy), (9, 9 + dy)], h[0]).streak([(17, 3 + dy), (15, 11 + dy)], h[2]).streak([(20, 4 + dy), (23, 10 + dy)], h[2]); tips(T, 16); F.add(T); clips(19)
        F.add(Lay(BLACK).dots([(25, 19 + dy), (25, 20 + dy), (25, 21 + dy)], "#17141f").dot(25, 18 + dy, "#dfe4f2"), False)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); belly(10, 21); arms_front(F, c, dy, f, None, True, 0)
        F.add(Lay(tape).limb([(10, 24 + dy), (20, 33 + dy)], 3, tape))
        F.add(Lay(neck).limb([(17, 30 + dy), (26, 20 + dy)], 3, neck)); F.add(Lay(wood).ell(13.5, 33 + dy, 5.4, 4.6, wood).ell(17, 30.5 + dy, 3, 2.6, wood).dots([(12, 32 + dy), (13, 33 + dy), (14, 34 + dy)], "#e8ecf4"))
        T = Lay(h).ell(15.5, 11.6 + dy, 10.8, 10.4, h).spans(18 + dy, [(6, 25), (6, 25), (7, 24), (8, 23)], h, 1, 3)
        for x, n in ((7, 3), (11, 3), (15, 4), (19, 3), (23, 2)): 
            for i in range(n): T.dot(x + (i > 1), 21 + dy + i, h[2]).dot(x + 1, 21 + dy + i, h[1])
        flicks(T, [(6, 6, 4, -1), (5, 11, 4, -1), (6, 17, 4, -1), (25, 6, 4, 1), (26, 11, 4, 1), (25, 17, 4, 1)]); T.dots([(12, 1 + dy), (13, 0 + dy), (18, 1 + dy), (19, 0 + dy)], h[1])
        for a, b in (((12, 4), (8, 13)), ((16, 4), (15, 17)), ((20, 5), (22, 14))): T.streak([(a[0], a[1] + dy), (b[0], b[1] + dy)], h[2]).streak([(a[0] + 1, a[1] + dy), (b[0] + 1, b[1] - 3 + dy)], h[0])
        tips(T, 20); F.add(T)
    else:
        F.add(Lay(neck).limb([(21, 30 + dy), (26, 19 + dy)], 3, neck)); F.add(Lay(wood).spans(16 + dy, [(26, 28), (26, 29), (26, 28)], wood)); F.add(Lay(wood).ell(21, 32 + dy, 3.6, 4.6, wood))
        legs_side(F, c, f); torso_side(F, c, dy); belly(12, 20); F.add(Lay(tape).limb([(12, 25 + dy), (19, 31 + dy)], 2, tape), False); arm_side(F, c, dy, f, None, 0)
        F.add(Lay(s).box(12, 24 + dy, 15, 24 + dy, [s[1]] * 5), False); F.add(Lay(BLACK).box(12, 23 + dy, 18, 23 + dy, [hx("#17141f")] * 5), False); head_side(F, c, dy, bl, h[3]); F.add(Lay(s).dots([(9, 14 + dy), (10, 14 + dy)], "#d8507c"), False)
        T = Lay(h).ell(16, 9.8 + dy, 10.2, 8.8, h, y1=10 + dy).spans(10 + dy, [(16, 26), (17, 26), (19, 27), (20, 27), (20, 27), (20, 26), (20, 26), (20, 25), (21, 24)], h, 1, 3)
        flicks(T, [(24, 5, 4, 1), (26, 10, 4, 1), (25, 15, 4, 1), (7, 8, 2, -1)]); T.dots([(13, 1 + dy), (14, 0 + dy), (19, 1 + dy), (20, 0 + dy)], h[1]); bang(T, [(7, 11 + dy, 4), (10, 11 + dy, 3), (13, 11 + dy, 6)], h)
        T.streak([(15, 3 + dy), (11, 10 + dy)], h[0]).streak([(18, 3 + dy), (23, 14 + dy)], h[2]); tips(T, 16); F.add(T); clips(12); F.add(Lay(BLACK).dots([(19, 19 + dy), (19, 20 + dy), (19, 21 + dy)], "#17141f"), False)

KS = ramp("#fdfdff", "#e6ebf4", "#c0c9da", "#929cb4", "#3a4058")   # manga do Kleon (cor só dela: o punho é achado por ela)
def kleon_post(F):
    """punhos verde e dourado e luvas pretas, em qualquer pose: vale onde a manga encontra a mão"""
    sk = set(SKIN["light"][:4]); sl = set(KS[:4]); g = F.g; hand = [k for k, v in g.items() if v in sk and k[1] < 40 and not (6 < k[0] < 25 and k[1] < 25)]
    if not hand: return
    new = {}
    for k, v in g.items():
        if v in sl:
            q = min(abs(k[0] - a) + abs(k[1] - b) for a, b in hand)
            if q <= 1 or q == 5: new[k] = hx("#c88a3c")
            elif q <= 4: new[k] = hx("#6cc83c") if v != KS[2] and v != KS[3] else hx("#489c30")
    arm = [k for k in new]
    for k in hand:
        if arm and min(abs(k[0] - a) + abs(k[1] - b) for a, b in arm) <= 2: new[k] = hx("#2a2834") if (k[0] + k[1]) % 3 else hx("#4a4658")
    g.update(new)

def kleon(F, d, f, c, dy, bl):
    """Kleon: cabelo verde solto, casaquinho branco com fios dourados, borlas, faixa preta e bolsinha verde"""
    h = ramp("#d0f48c", "#8cd048", "#5ea836", "#3c8038", "#173c1c"); gold = ramp("#ffdc94", "#d89c48", "#ac7430", "#7c5020", "#3c2410"); gr = ramp("#c8f47c", "#7ccc3c", "#54a030", "#387828", "#143814")
    def sash(a, b): F.add(Lay(BLACK).spans(30 + dy, [(a, b)] * 4, BLACK), False); F.add(Lay(gold).box(a, 33 + dy, b, 33 + dy, [gold[1]] * 5), False)
    def pouch(x): F.add(Lay(gr).ell(x + 1.5, 35.5 + dy, 2.8, 2.8, gr).dots([(x + 1, 33 + dy), (x + 2, 33 + dy)], gold[0]))
    def flicks(L, pts):
        for x, y, n, sx in pts:
            for i in range(n): L.dot(x + sx * i, y + dy + i // 2, h[1] if i < n - 1 else h[0]).dot(x + sx * i, y + 1 + dy + i // 2, h[2])
    def ahoge(L, x): L.dots([(x, 1 + dy), (x - 1, 0 + dy), (x - 2, 0 + dy), (x - 3, 0 + dy), (x - 4, 1 + dy)], h[1]).dots([(x + 1, 1 + dy)], h[0])
    if d == "d":
        B = Lay(h).spans(13 + dy, [(5, 26)] * 6 + [(5, 26), (6, 25), (7, 24)], [h[2], h[2], h[3], h[3], h[4]]); flicks(B, [(6, 19, 3, -1), (25, 19, 3, 1)]); F.add(B)
        F.add(Lay(KS).spans(33 + dy, [(20, 23), (20, 24), (21, 25), (21, 26), (22, 26)], WHITE)); legs_front(F, c, f); torso_front(F, c, dy, WHITE); sash(10, 21)
        F.add(Lay(gold).dots([(10 + i, 29 + dy) for i in range(5)] + [(17 + i, 29 + dy) for i in range(5)] + [(14, 27 + dy), (14, 28 + dy), (17, 27 + dy), (17, 28 + dy), (15, 25 + dy), (16, 25 + dy), (15, 27 + dy), (16, 27 + dy)], gold[1]).dots([(15, 28 + dy), (16, 28 + dy), (15, 29 + dy), (16, 29 + dy)], BLACK[2]), False); pouch(9)
        arms_front(F, c, dy, f, KS); F.add(Lay(gold).spans(22 + dy, [(12, 19), (13, 18)], gold))
        for x in (11, 18): F.add(Lay(gr).dots([(x, 24 + dy), (x + 1, 24 + dy), (x + 2, 24 + dy), (x + 1, 25 + dy), (x, 26 + dy), (x + 1, 26 + dy), (x, 27 + dy), (x + 1, 27 + dy)], gr[1]).dots([(x + 1, 27 + dy), (x + 1, 26 + dy)], gr[2]), False)
        head_front(F, c, dy, bl, h[3]); F.add(Lay(h).dots([(14, 20 + dy), (15, 20 + dy), (16, 20 + dy), (17, 20 + dy), (15, 21 + dy), (16, 21 + dy)], "#a83440").dots([(15, 21 + dy), (16, 21 + dy)], "#f08078"), False)
        T = Lay(h).ell(15.5, 9.8 + dy, 10.4, 8, h, y1=10 + dy).spans(10 + dy, [(5, 8), (5, 8), (5, 7), (5, 7), (5, 7), (5, 7), (5, 6), (5, 6), (6, 6)], h, 1, 1).spans(10 + dy, [(23, 26), (23, 26), (24, 26), (24, 26), (24, 26), (24, 26), (25, 26), (25, 26), (25, 25)], h, 1, 1)
        flicks(T, [(5, 9, 2, -1), (26, 8, 3, 1)]); ahoge(T, 15); bang(T, [(8, 11 + dy, 4), (11, 11 + dy, 3), (14, 11 + dy, 6), (18, 11 + dy, 3), (21, 11 + dy, 4)], h)
        T.streak([(14, 3 + dy), (9, 9 + dy)], hx("#ecffc0")).streak([(18, 3 + dy), (16, 12 + dy)], h[2]).streak([(21, 5 + dy), (24, 13 + dy)], h[2]); F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, WHITE); sash(10, 21); F.add(Lay(gold).box(10, 29 + dy, 21, 29 + dy, [gold[1]] * 5), False)
        F.add(Lay(WHITE).spans(33 + dy, [(8, 14), (8, 14), (7, 14), (7, 13), (7, 13)], WHITE).dots([(x, 37 + dy) for x in range(7, 14)], gold[1]).dots([(10, 35 + dy), (11, 34 + dy), (11, 36 + dy), (12, 35 + dy)], BLACK[2])); F.add(Lay(BLACK).ell(16, 31.5 + dy, 2.6, 2, BLACK))
        arms_front(F, c, dy, f, KS); T = Lay(h).ell(15.5, 12 + dy, 10.4, 9.8, h).spans(16 + dy, [(5, 26)] * 4 + [(6, 25), (6, 25), (7, 24)], h, 1, 3)
        for x, n in ((7, 3), (11, 4), (15, 3), (19, 4), (22, 3)):
            for i in range(n): T.dot(x, 23 + dy + i, h[2]).dot(x + 1, 23 + dy + i, h[1])
        flicks(T, [(5, 9, 2, -1), (6, 20, 3, -1), (26, 8, 3, 1), (25, 20, 3, 1)]); ahoge(T, 17)
        for a, b in (((12, 4), (9, 20)), ((16, 4), (15, 22)), ((20, 5), (22, 19))): T.streak([(a[0], a[1] + dy), (b[0], b[1] + dy)], h[2]).streak([(a[0] + 1, a[1] + dy), (b[0] + 1, b[1] - 6 + dy)], h[0])
        F.add(T)
    else:
        F.add(Lay(WHITE).spans(33 + dy, [(19, 23), (19, 24), (20, 25), (21, 26)], WHITE).dots([(x, 36 + dy) for x in range(21, 27)], gold[1])); legs_side(F, c, f); torso_side(F, c, dy, WHITE); sash(12, 20); F.add(Lay(gold).box(11, 29 + dy, 20, 29 + dy, [gold[1]] * 5), False); pouch(12)
        F.add(Lay(gold).spans(22 + dy, [(11, 18), (12, 18)], gold)); F.add(Lay(gr).dots([(11, 25 + dy), (12, 25 + dy), (11, 26 + dy), (11, 27 + dy), (12, 27 + dy)], gr[1]), False); arm_side(F, c, dy, f, KS)
        head_side(F, c, dy, bl, h[3]); F.add(Lay(h).dots([(9, 20 + dy), (10, 20 + dy), (9, 21 + dy)], "#b83c48"), False)
        T = Lay(h).ell(16, 10.2 + dy, 9.8, 8.4, h, y1=10 + dy).spans(10 + dy, [(16, 26), (17, 26), (20, 26), (20, 26), (20, 26), (20, 26), (20, 26), (20, 26), (20, 26), (20, 25), (20, 25), (21, 24)], h, 1, 3)
        flicks(T, [(25, 8, 3, 1), (25, 15, 3, 1), (24, 20, 3, 1)]); ahoge(T, 17); bang(T, [(7, 11 + dy, 4), (10, 11 + dy, 3), (13, 11 + dy, 6)], h); T.streak([(14, 3 + dy), (10, 9 + dy)], hx("#ecffc0")).streak([(18, 3 + dy), (23, 16 + dy)], h[2]); F.add(T)

def adrien(F, d, f, c, dy, bl):
    """Adrien: cabelo azul-aço repicado na nuca, camisa branca de gola alta aberta, faixa escura com laço e avental azul"""
    h = ramp("#c4e2f8", "#7eaed6", "#5684b4", "#3c608c", "#182c48"); navy = ramp("#5470b0", "#36508a", "#283c6c", "#1e2c50", "#0e1528"); sash = ramp("#6a6058", "#443e3a", "#322d2b", "#24201f", "#121010")
    ap = ramp("#6486c4", "#4266a4", "#304c80", "#24395f", "#101c34"); s = SKIN[c["skin"]]; cam = c["shirt"]; hi = hx("#e8f6ff")
    def flicks(L, pts):
        for x, y, n, sx in pts:
            for i in range(n):
                for k in range(2 if i < n - 1 else 1): L.dot(x + sx * i, y + dy + i // 2 + k, h[1] if k < 1 else h[2])
    def top(T, x): T.dots([(x, 1 + dy), (x + 1, 1 + dy), (x + 2, 0 + dy), (x - 3, 1 + dy)], h[1])
    if d == "d":
        B = Lay(h).spans(14 + dy, [(6, 25)] * 6 + [(6, 25), (7, 24), (8, 23)], [h[2], h[2], h[3], h[3], h[4]]); flicks(B, [(7, 20, 3, -1), (8, 22, 3, -1), (24, 20, 3, 1), (23, 22, 3, 1)]); F.add(B)
        legs_front(F, c, f); torso_front(F, c, dy)
        F.add(Lay(ap).spans(33 + dy, [(10, 21), (10, 21), (9, 22), (9, 22), (9, 22), (9, 22), (9, 22)], ap, 1, 2)); F.add(Lay(navy).box(18, 35 + dy, 21, 38 + dy, navy).dots([(x, 35 + dy) for x in range(18, 22)], ap[0]), False)
        F.add(Lay(navy).spans(23 + dy, [(13, 18), (13, 18), (13, 18), (14, 17), (14, 17), (15, 16)], navy), False); F.add(Lay(s).spans(23 + dy, [(13, 18), (14, 17)], [s[1], s[1], s[2], s[2], s[4]]), False)
        F.add(Lay(GREY).dots([(14, 25 + dy), (15, 25 + dy), (16, 25 + dy), (17, 25 + dy)], "#eef4ff").dots([(15, 29 + dy)], cam[3]), False)
        F.add(Lay(sash).box(10, 31 + dy, 21, 32 + dy, sash)); F.add(Lay(sash).dots([(11, 33 + dy), (12, 32 + dy), (12, 33 + dy), (13, 32 + dy), (13, 34 + dy), (12, 35 + dy), (12, 36 + dy), (15, 34 + dy), (15, 35 + dy), (16, 35 + dy), (16, 36 + dy), (16, 32 + dy), (17, 33 + dy)], sash[1]).dots([(14, 32 + dy), (14, 33 + dy)], sash[0]))
        F.add(Lay(WHITE).dots([(20, 26 + dy), (19, 27 + dy), (20, 28 + dy), (21, 27 + dy)], "#a8c4e4").dot(20, 27 + dy, "#3f7fe0"), False)
        arms_front(F, c, dy, f, None, True, 5)
        F.add(Lay(cam).dots([(10, 21 + dy), (10, 22 + dy), (11, 22 + dy), (10, 23 + dy), (11, 23 + dy), (12, 23 + dy), (11, 24 + dy), (12, 24 + dy), (12, 25 + dy)], cam[1]).dots([(21, 21 + dy), (21, 22 + dy), (20, 22 + dy), (21, 23 + dy), (20, 23 + dy), (19, 23 + dy), (20, 24 + dy), (19, 24 + dy), (19, 25 + dy)], cam[2]))
        head_front(F, c, dy, bl, h[3])
        T = Lay(h).ell(15.5, 9.8 + dy, 10, 8.2, h, y1=10 + dy).spans(10 + dy, [(5, 8), (5, 8), (5, 7), (5, 7), (5, 7), (6, 7), (6, 7), (6, 6)], h, 1, 1).spans(10 + dy, [(23, 26), (23, 26), (24, 26), (24, 26), (24, 26), (24, 25), (24, 25), (25, 25)], h, 1, 1)
        flicks(T, [(6, 7, 3, -1), (6, 11, 2, -1), (26, 12, 2, 1)]); top(T, 16); bang(T, [(8, 11 + dy, 3), (10, 11 + dy, 4), (13, 11 + dy, 5), (16, 11 + dy, 6), (21, 11 + dy, 3)], h)
        T.streak([(17, 2 + dy), (13, 6 + dy), (11, 13 + dy)], h[2]).streak([(18, 2 + dy), (20, 7 + dy), (19, 14 + dy)], h[2]).streak([(12, 3 + dy), (8, 8 + dy)], hi).streak([(20, 4 + dy), (23, 8 + dy)], hi); F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy); F.add(Lay(cam).dots([(16, y + dy) for y in range(26, 31)], cam[2]), False)
        F.add(Lay(ap).spans(33 + dy, [(10, 13), (10, 13), (9, 12), (9, 12), (9, 12), (9, 11), (9, 11)], ap, 1, 1)); F.add(Lay(ap).spans(33 + dy, [(18, 21), (18, 21), (19, 22), (19, 22), (19, 22), (20, 22), (20, 22)], ap, 1, 1)); F.add(Lay(sash).box(10, 31 + dy, 21, 32 + dy, sash))
        arms_front(F, c, dy, f, None, True, 5); F.add(Lay(cam).spans(21 + dy, [(9, 22), (9, 22), (10, 21)], cam))
        T = Lay(h).ell(15.5, 12 + dy, 10, 9.8, h).spans(16 + dy, [(6, 25)] * 4 + [(7, 24), (8, 23)], h, 1, 3)
        for x, n in ((8, 3), (12, 4), (16, 3), (20, 4)):
            for i in range(n): T.dot(x, 21 + dy + i, h[1]).dot(x + 1, 21 + dy + i, h[2]).dot(x + 2, 21 + dy + min(i, n - 2), h[2])
        flicks(T, [(6, 7, 3, -1), (7, 18, 3, -1), (25, 8, 3, 1), (24, 18, 3, 1)]); top(T, 15)
        for a, b in (((13, 3), (9, 18)), ((16, 3), (15, 22)), ((19, 4), (22, 17))): T.streak([(a[0], a[1] + dy), (b[0], b[1] + dy)], h[2])
        T.streak([(11, 5 + dy), (8, 11 + dy)], hi).streak([(18, 4 + dy), (20, 9 + dy)], h[0]); F.add(T)
    else:
        legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(ap).spans(33 + dy, [(11, 18), (11, 18), (10, 18), (10, 18), (10, 18), (9, 18), (9, 18)], ap, 1, 2)); F.add(Lay(navy).box(14, 35 + dy, 17, 38 + dy, navy).dots([(x, 35 + dy) for x in range(14, 18)], ap[0]), False)
        F.add(Lay(navy).spans(23 + dy, [(12, 14), (11, 13), (11, 13), (11, 12), (11, 11)], navy), False); F.add(Lay(s).box(12, 23 + dy, 15, 23 + dy, [s[1]] * 5), False); F.add(Lay(sash).box(11, 31 + dy, 20, 32 + dy, sash)); F.add(Lay(sash).dots([(10, 33 + dy), (11, 33 + dy), (11, 34 + dy), (10, 35 + dy), (11, 36 + dy)], sash[1]), False)
        arm_side(F, c, dy, f, None, 5); F.add(Lay(cam).spans(21 + dy, [(16, 20), (14, 20), (14, 19)], cam)); head_side(F, c, dy, bl, h[3])
        T = Lay(h).ell(16, 10.2 + dy, 9.6, 8.6, h, y1=10 + dy).spans(10 + dy, [(16, 25), (17, 25)] + [(20, 25)] * 6 + [(20, 24), (20, 24), (21, 23)], h, 1, 3)
        flicks(T, [(24, 6, 3, 1), (25, 13, 2, 1), (23, 18, 4, 1), (21, 20, 4, 1)]); top(T, 16); bang(T, [(7, 11 + dy, 3), (9, 11 + dy, 5), (13, 11 + dy, 6)], h)
        T.streak([(17, 2 + dy), (13, 7 + dy), (12, 13 + dy)], h[2]).streak([(19, 3 + dy), (23, 14 + dy)], h[2]).streak([(12, 3 + dy), (9, 8 + dy)], hi); F.add(T)

def laces(F, x, y, k):
    if k == "f": F.add(Lay(BLACK).dots([(x + 1, y - 3), (x + 2, y - 2), (x + 1, y - 1), (x + 2, y), (x + 1, y + 1)], "#d8dcea"), False)
    else: F.add(Lay(BLACK).dots([(x, y - 1), (x - 1, y + 1)], "#d8dcea"), False)
def strap(F, x, y, k):
    r = ramp("#c08850", "#6c4028", "#50301e", "#3a2216", "#1c0e08")
    F.add(Lay(r).flat(x if k == "f" else x - 1, y, x + 3, y, r[1]), False)
def flash(F, x, y, k): F.add(Lay(BLACK).dots([(x, y + 1), (x + 1, y + 2)] if k == "f" else [(x - 1, y + 1), (x, y + 2)], "#a45cff"), False)
def toe(F, x, y, k): F.add(Lay(WHITE).dots([(x, y + 2), (x + 1, y + 2), (x + 2, y + 2)] if k == "f" else [(x - 3, y + 2), (x - 2, y + 2)], "#f4f6ff"), False)

def dots_(F, x, y, k): F.add(Lay(BLACK).dots([(x, y + 1), (x + 2, y + 2)] if k == "f" else [(x - 1, y + 1), (x + 1, y + 2)], "#4cb43c"), False)

ORANGE = ramp("#ffae5c", "#ee7a24", "#c0541a", "#8c3816", "#3c1408")
CH = {
    "virgil": dict(fn=virgil, skin="deep", eye="#3fd0e0", shirt=BLACK, sleeve=BLACK, pants=ORANGE, lower=ORANGE, split=99, shoe=GREY, sole="#e8ebf4"),
    "faye": dict(fn=faye, skin="light", eye="#e8488c", blush=hx("#ffb0b4"), shirt=WHITE, sleeve=WHITE, pants=GREY, lower=SKIN["light"], split=35, shoe=ramp("#5872c4", "#34489c", "#26356f", "#1c2650", "#10142e"), sole="#c8cde0"),
    "juniper": dict(fn=juniper, skin="fair", eye="#e83048", blush=hx("#f4a898"), shirt=BLACK, sleeve=BLACK, pants=ramp("#f06a92", "#c83a66", "#98284e", "#6c1c3a", "#300a1c"), lower=BLACK, split=37, shoe=BLACK, sole="#6b6880", boot=laces),
    "owen": dict(fn=owen, skin="tan", eye="#5cae6c", shirt=ramp("#f07864", "#c83e3c", "#9a2a32", "#701e28", "#320a14"), sleeve=ramp("#f07864", "#c83e3c", "#9a2a32", "#701e28", "#320a14"), pants=ramp("#7c8496", "#525a6c", "#3c4252", "#2c303e", "#14161f"), lower=ramp("#7c8496", "#525a6c", "#3c4252", "#2c303e", "#14161f"), split=99, shoe=ramp("#eec070", "#c08c3c", "#94682a", "#6c4a20", "#30200c"), sole="#4a3018", boot=strap),
    "adson": dict(fn=adson, skin="fair", eye="#4aa8ff", shirt=BLACK, sleeve=WHITE, pants=BLACK, lower=BLACK, split=99, shoe=BLACK, sole="#8f8ba6", boot=flash),
    "kiichi": dict(fn=kiichi, skin="light", eye="#4a68d8", blush=hx("#ffb0a8"), shirt=WHITE, sleeve=ramp("#64c8cc", "#2c8c98", "#1f6874", "#164c58", "#08242c"), pants=ramp("#5c94a8", "#38687e", "#284e62", "#1c3848", "#0c1a24"), lower=ramp("#5c94a8", "#38687e", "#284e62", "#1c3848", "#0c1a24"), split=99, shoe=BLACK, sole="#eef0f8", boot=toe),
    "ranger": dict(fn=ranger, skin="fair", eye="#5a9a4a", shirt=ramp("#ffffff", "#e8ecf0", "#c0c8d4", "#929cb0", "#3a4058"), sleeve=ramp("#ffffff", "#e8ecf0", "#c0c8d4", "#929cb0", "#3a4058"), pants=ramp("#8a9a72", "#64744e", "#4a583a", "#36422c", "#182012"), lower=ramp("#8a9a72", "#64744e", "#4a583a", "#36422c", "#182012"), split=99, shoe=ramp("#c08850", "#8e5a34", "#6c4028", "#4e2e20", "#281410"), sole="#3a2216"),
    "scout": dict(fn=scout, skin="tan", eye="#e8a02c", shirt=ramp("#ffffff", "#e8ecf0", "#c0c8d4", "#929cb0", "#3a4058"), sleeve=ramp("#5c78b4", "#3c5488", "#2c3e68", "#202e4e", "#0e1528"), pants=ramp("#5c78b4", "#3c5488", "#2c3e68", "#202e4e", "#0e1528"), lower=ramp("#c08850", "#8e5a34", "#6c4028", "#4e2e20", "#281410"), split=38, shoe=ramp("#c08850", "#8e5a34", "#6c4028", "#4e2e20", "#281410"), sole="#3a2216"),
    "lyra": dict(fn=lyra, skin="tan", eye="#ffa82c", blush=hx("#e07c74"), shirt=BLACK, sleeve=BLACK, pants=ramp("#747086", "#4c4a5c", "#363444", "#282632", "#121019"), lower=BLACK, split=38, shoe=BLACK, sole="#4ee4f0"),
    "kleon": dict(fn=kleon, skin="light", eye="#7cd42c", blush=hx("#ffb8a8"), shirt=WHITE, sleeve=KS, pants=WHITE, lower=ramp("#c8f47c", "#7ccc3c", "#54a030", "#387828", "#143814"), split=39, shoe=WHITE, sole="#2a2834", boot=dots_, post=kleon_post),
    "adrien": dict(fn=adrien, skin="fair", eye="#e8b830", shirt=ramp("#ffffff", "#f4f1ec", "#d2ccc8", "#a49ea2", "#4a4450"), sleeve=ramp("#ffffff", "#f4f1ec", "#d2ccc8", "#a49ea2", "#4a4450"), pants=ramp("#5a6688", "#3c4664", "#2c344c", "#202638", "#0f121c"), lower=ramp("#5a6688", "#3c4664", "#2c344c", "#202638", "#0f121c"), split=99, shoe=ramp("#a87850", "#744c34", "#543626", "#3c261c", "#1c100c"), sole="#2c1c16"),
}
# ---------------------------------------------------------------- roupas (frio e Natal)
# O boneco é o mesmo: o desenho original roda com um filtro que só deixa passar rosto e cabelo,
# e a roupa nova entra no lugar da antiga, com as cores de cada um. ID da linha: "faye:natal".
HAIR = {"virgil": ["#140e1c"], "faye": ["#4c3070"], "juniper": ["#22400f"], "owen": ["#0e0d13"], "adson": ["#523210"], "kiichi": ["#401408", "#4e1c3c"], "lyra": ["#141a44"], "kleon": ["#173c1c"], "adrien": ["#182c48"], "haruto": ["#4a1c0c"]}
class Veil:
    """Fig que esconde a roupa original"""
    def __init__(s, F, hair, skin): s.F, s.hair, s.skin, s.on, s.head = F, hair, skin, 0, False
    @property
    def g(s): return s.F.g
    def add(s, lay, line=True):
        if s.on or lay.line in s.hair or (s.head and lay.line == s.skin): s.F.add(lay, line)
        return s

FUR = ramp("#ffffff", "#f3f5fb", "#d2d8e8", "#a8b0c8", "#4a5070")
def fuzz(L, pts, r=FUR):
    for i, (x, y) in enumerate(pts): L.dot(x, y, r[0] if i % 3 == 0 else r[1] if i % 3 == 1 else r[2])
    return L

def coat_body(F, d, c, dy):
    o = c["out"]; r = o["coat"]; tr = o["trim"]; k = o["cut"]; end = {"puffer": 34, "santa": 36, "long": 38}[k]; n = end - 23 + 1
    if d == "l": rows = [(12, 18), (11, 19), (11, 20)] + [(11, 20)] * (n - 5) + [(10, 21)] * 2; a, b = 10, 21
    else: rows = [(12, 19), (10, 21), (9, 22)] + [(9, 22)] * (n - 5) + [(8, 23)] * 2; a, b = 8, 23
    L = Lay(r).spans(23 + dy, rows, r, 1, 3); mid = 11 if d == "l" else 15
    if k == "puffer":   # gomos
        for y in (26, 29, 32):
            for x in range(a, b + 1):
                if (x, y + dy) in L.p: L.p[(x, y + dy)] = r[3]
                if (x, y + 1 + dy) in L.p and x < b - 3: L.p[(x, y + 1 + dy)] = r[0] if x < b - 7 else r[1]
        F.add(L); F.add(Lay(tr).flat(a, end + dy, b, end + dy, tr[1]).flat(b - 2, end + dy, b, end + dy, tr[2]), False)
        if d == "d": F.add(Lay(tr).flat(15, 25 + dy, 16, end - 1 + dy, tr[2]).dots([(15, y + dy) for y in range(25, end, 2)], tr[0]), False)
        if d == "l": F.add(Lay(tr).flat(11, 25 + dy, 11, end - 1 + dy, tr[2]), False)
    elif k == "santa":  # casaco com barra de pelo, cinto e fivela
        F.add(L); be = o.get("belt", BLACK); H = Lay(FUR); fuzz(H, [(x, y + dy) for y in (end, end + 1) for x in range(a, b + 1)])
        if d == "d": fuzz(H, [(x, y + dy) for y in range(24, end) for x in (15, 16)])
        if d == "l": fuzz(H, [(x, y + dy) for y in range(24, end) for x in (11, 12)])
        F.add(H); x0, x1 = (11, 20) if d == "l" else (9, 22); F.add(Lay(be).flat(x0, 30 + dy, x1, 31 + dy, be[1]).flat(x0, 31 + dy, x1, 31 + dy, be[2]), False)
        if d == "d": F.add(Lay(tr).flat(14, 29 + dy, 17, 32 + dy, tr[1]).flat(15, 30 + dy, 16, 31 + dy, be[2]).dots([(14, 29 + dy), (15, 29 + dy)], tr[0]).dots([(17, 32 + dy), (16, 32 + dy)], tr[3]), False)
        if d == "l": F.add(Lay(tr).flat(10, 29 + dy, 12, 32 + dy, tr[1]).dot(11, 30 + dy, be[2]).dot(11, 31 + dy, be[2]).dot(10, 29 + dy, tr[0]), False)
    else:               # sobretudo com botões e barra na cor de detalhe
        F.add(L); F.add(Lay(tr).flat(a, end - 1 + dy, b, end - 1 + dy, tr[1]).flat(b - 3, end - 1 + dy, b, end - 1 + dy, tr[2]), False)
        if d == "d":
            F.add(Lay(r).dots([(16, y + dy) for y in range(26, end + 1)], r[3]), False)
            F.add(Lay(tr).dots([(x, y + dy) for x in (13, 18) for y in (27, 30, 33)], tr[0]), False); F.add(Lay(r).flat(10, 32 + dy, 12, 32 + dy, r[3]).flat(19, 32 + dy, 21, 32 + dy, r[3]), False)
        elif d == "u": F.add(Lay(r).dots([(15, y + dy) for y in range(31, end + 1)], r[3]).flat(11, 30 + dy, 20, 30 + dy, r[3]), False)
        else: F.add(Lay(tr).dots([(12, y + dy) for y in (27, 30, 33)], tr[0]).dots([(17, 32 + dy), (18, 32 + dy), (19, 32 + dy)], r[3]), False)

def collar(F, d, c, dy):
    o = c["out"]; sc = o.get("scarf")
    if o.get("fur"):
        L = Lay(FUR); rows = [(9, 20), (9, 21), (10, 20)] if d == "l" else [(9, 22), (8, 23), (8, 23), (11, 20)]
        F.add(fuzz(L, [(x, 22 + i + dy) for i, (a, b) in enumerate(rows) for x in range(a, b + 1)]))
    if not sc: return
    st = o.get("stripe"); L = Lay(sc)
    if d == "l": L.spans(26 + dy, [(17, 20)] * 6, sc).spans(22 + dy, [(10, 20), (9, 21), (9, 21), (10, 20)], sc)
    elif d == "u": L.spans(26 + dy, [(11, 14)] * 6, sc).spans(22 + dy, [(9, 22), (8, 23), (8, 23), (10, 21)], sc)
    else: L.spans(26 + dy, [(17, 20)] * 7, sc).spans(22 + dy, [(9, 22), (8, 23), (8, 23), (10, 21)], sc)
    tail = {"l": (17, 20, 31), "u": (11, 14, 31), "d": (17, 20, 32)}[d]
    if st:
        for x in range(tail[0], tail[1] + 1):
            for y in (27, 29): L.p[(x, y + dy)] = st[1] if x < tail[1] else st[2]
        for x in range(8, 24):
            if (x, 24 + dy) in L.p and x % 5 < 2:
                for y in (22, 23, 24, 25):
                    if (x, y + dy) in L.p: L.p[(x, y + dy)] = st[1]
    for x in range(tail[0], tail[1] + 1, 2): L.dot(x, tail[2] + 1 + dy, sc[1])
    F.add(L)
    if o.get("bell") and d != "u": x = 14 if d == "d" else 10; F.add(Lay(GOLDB).ell(x + 1, 27 + dy, 1.9, 1.9, GOLDB).dot(x + 1, 28 + dy, GOLDB[4]))
GOLDB = ramp("#fff0a0", "#f4c63c", "#c8902c", "#8c6020", "#442c10")

def headwear(F, d, c, dy):
    o = c["out"]; k = o.get("hat"); r = o.get("hatc"); q = o.get("hatd", FUR)
    if not k: return
    cx = 16 if d == "l" else 15.5; x0, x1 = (6, 26) if d == "l" else (5, 26)
    if k == "muffs":    # arco e protetor de orelha; o cabelo aparece
        if d == "l": F.add(Lay(q).spans(3 + dy, [(16, 18)] * 9, q)); F.add(Lay(r).ell(17.5, 15 + dy, 3.6, 4, r).ell(16.6, 14 + dy, 1.6, 1.8, [r[0]] * 5)); return
        T = Lay(q)
        for x in range(4, 28):
            v = (x - 15.5) / 12
            if abs(v) <= 1:
                y = 13 - 11 * (1 - v * v) ** .5
                for j in range(2 if abs(v) < .8 else 4): T.dot(x, int(round(y)) + dy + j, q[1] if j == 0 else q[2])
        F.add(T); [F.add(Lay(r).ell(x, 15 + dy, 3.4, 4, r)) for x in (4.6, 26.4)]; return
    for key in [p for p in F.g if p[1] < 9 + dy]: del F.F.g[key]   # nada de cabelo por cima da touca
    if k == "beanie":
        L = Lay(r).ell(cx, 9.6 + dy, 10.6, 8.2, r, y1=8 + dy)
        for x in range(x0 + 2, x1, 3): L.streak([(x, 2 + dy), (x, 8 + dy)], r[2])
        F.add(L); B = Lay(q).spans(7 + dy, [(x0, x1), (x0 - 1, x1 + 1), (x0, x1)], q)
        for x in range(x0, x1 + 1, 2): B.streak([(x, 7 + dy), (x, 9 + dy)], q[2])
        F.add(B); F.add(fuzz(Lay(FUR).ell(cx, 1.6 + dy, 2.8, 2.4, FUR), []) if not o.get("pom") else Lay(o["pom"]).ell(cx, 1.6 + dy, 2.8, 2.4, o["pom"]))
    elif k == "trapper":  # gorro de aba com pelo
        F.add(Lay(r).ell(cx, 9.4 + dy, 10.4, 8, r, y1=8 + dy).streak([(cx, 1 + dy), (cx, 5 + dy)], r[2])); L = Lay(q)
        if d == "l": fuzz(L, [(x, y + dy) for y in range(6, 10) for x in range(5, 27)] + [(x, y + dy) for y in range(10, 20) for x in range(16, 22)], q)
        else: fuzz(L, [(x, y + dy) for y in range(6, 10) for x in range(5, 27)] + [(x, y + dy) for y in range(10, 20) for x in ((3, 4, 5, 6, 25, 26, 27, 28) if y < 18 else (4, 5, 26, 27))], q)
        F.add(L)
    else:                 # gorro de Natal: ponta caída, pompom e barra de pelo
        L = Lay(r).ell(cx, 9 + dy, 10.4, 8.4, r, y1=7 + dy); s = -1 if d == "u" else 1; X = (lambda x: x) if s > 0 else (lambda x: 31 - x)
        P = [(17, 1), (21, 1), (24, 3), (26, 6), (27, 10)]; T = Lay(r)
        for (xa, ya), (xb, yb), w in zip(P, P[1:], (6, 5, 4, 3)):
            for i in range(9):
                x, y = xa + (xb - xa) * i / 8, ya + (yb - ya) * i / 8
                for a in range(-w // 2, w // 2 + 1):
                    for b in range(-w // 2, w // 2 + 1):
                        if a * a + b * b <= w * w / 4 + .3: T.dot(X(int(round(x + a))), int(round(y + b)) + dy, r[1] if a + b < 1 else r[2] if a + b < 3 else r[3])
        if o.get("hats"):
            for LL in (L, T):
                for (x, y), col in list(LL.p.items()):
                    if ((y - dy) // 3) % 2 and col in r[:4]: LL.p[(x, y)] = o["hats"][r.index(col)]
        L.streak([(12, 3 + dy), (9, 6 + dy)], r[0]); F.add(L); F.add(T); F.add(Lay(q).ell(X(27.5) if s > 0 else 3.5, 12 + dy, 2.7, 2.7, q))
        B = Lay(q); fuzz(B, [(x, y + dy) for y, (a, b) in zip((7, 8, 9), ((x0, x1), (x0 - 1, x1 + 1), (x0, x1))) for x in range(a, b + 1)], q); F.add(B)

def dressed(base):
    def fn(F0, d, f, c, dy, bl):
        G = globals(); names = ("legs_front", "legs_side", "torso_front", "torso_side", "arms_front", "arm_side", "head_front", "head_side"); old = {n: G[n] for n in names}
        F = Veil(F0, [hx(v) for v in HAIR[base]], SKIN[c["skin"]][4])
        def on(g):
            def w(*a, **k):
                F.on += 1
                try: return g(*a, **k)
                finally: F.on -= 1
            return w
        def nop(*a, **k): pass
        def arms(g):
            def w(F_, c_, dy_, f_, r=None, *a, **k):
                coat_body(F, d, c, dy_); g(F, c, dy_, f_); cuffs(F, c); collar(F, d, c, dy_)
            return on(w)
        def head(g):
            def w(*a, **k): g(*a, **k); F.head = True
            return on(w)
        G.update(legs_front=on(old["legs_front"]), legs_side=on(old["legs_side"]), torso_front=nop, torso_side=nop, arms_front=arms(old["arms_front"]), arm_side=arms(old["arm_side"]), head_front=head(old["head_front"]), head_side=head(old["head_side"]))
        try: CH[base]["fn"](F, d, f, c, dy, bl); F.on = 1; headwear(F, d, c, dy)
        finally: G.update(old)
    return fn
def cuffs(F, c):
    """punho de pelo onde a manga encontra a luva, em qualquer pose"""
    if c["out"]["cut"] == "puffer": return
    gl = set(SKIN[c["hand"]][:4]); sl = set(c["sleeve"][:4]); g = F.g; hand = [k for k, v in g.items() if v in gl and k[1] < 42]
    if not hand: return
    for k in [k for k, v in g.items() if v in sl]:
        if min(abs(k[0] - a) + abs(k[1] - b) for a, b in hand) <= 2 and any(abs(k[0] - a) <= 1 and abs(k[1] - b) <= 2 for a, b in hand): g[k] = FUR[1] if (k[0] + k[1]) % 3 else FUR[2]

def warm(base, kind, **o):
    b = CH[base]; key = f"{base}:{kind}"; SKIN["luva " + key] = [(r, g, min(255, b + 1)) for r, g, b in o["glove"]]; bt = o["boot"]
    CH[key] = {**b, "fn": dressed(base), "shirt": o["coat"], "sleeve": o.get("sleeve", o["coat"]), "pants": o.get("pants", b["pants"]), "lower": bt, "split": 39, "shoe": bt, "sole": o.get("sole", b["sole"]), "hand": "luva " + key, "boot": lambda F, x, y, k: F.add(fuzz(Lay(FUR), [(q, y - 3) for q in (range(x - 1, x + 5) if k == "f" else range(x - 1, x + 4))], FUR), False), "post": None, "out": o}
R_ = ramp
NAVY = R_("#5a78d8", "#34489c", "#26356f", "#1c2650", "#10142e"); BEIGE = R_("#f6e6c4", "#e2cb9e", "#c0a274", "#96794f", "#4a3428"); LILAC = R_("#f6dcff", "#d8b0ee", "#b488d0", "#8c62ac", "#4c3070"); PINKF = R_("#ffb8e4", "#ee8ed0", "#cc62b0", "#9c4490", "#4c2058")
MAG = R_("#f06a92", "#c83a66", "#98284e", "#6c1c3a", "#300a1c"); LIME = R_("#dcff8c", "#aee24c", "#7dba30", "#54881f", "#22400e"); REDO = R_("#f07864", "#c83e3c", "#9a2a32", "#701e28", "#320a14"); BLUO = R_("#a8cdf0", "#6c98cc", "#4a72a8", "#355482", "#182848"); TANB = R_("#eec070", "#c08c3c", "#94682a", "#6c4a20", "#30200c")
PURA = R_("#c89cff", "#9450ea", "#6c34b8", "#4a2284", "#220e44"); TEALK = R_("#64c8cc", "#2c8c98", "#1f6874", "#164c58", "#08242c"); PNKK = R_("#ffc4d4", "#f590ac", "#cf6488", "#9c4468", "#4e1c3b"); BLUK = R_("#bfeaff", "#7cc4ea", "#4f97c8", "#36709e", "#173450")
YEL = R_("#fff2a0", "#ffd23c", "#e0a028", "#a8701c", "#4a2c10"); CYA = R_("#b4fff6", "#4ee4f0", "#2cb0dc", "#2484bc", "#14446c"); BLUL = R_("#7f9cf4", "#4f68d8", "#3a4ab0", "#2c367e", "#141a45"); GRK = R_("#c8f47c", "#7ccc3c", "#54a030", "#387828", "#143814"); GOK = R_("#ffdc94", "#d89c48", "#ac7430", "#7c5020", "#3c2410")
NAVA = R_("#5470b0", "#36508a", "#283c6c", "#1e2c50", "#0e1528"); APA = R_("#8cb0e8", "#5a86c8", "#40659c", "#2e4a78", "#14243f"); BROA = R_("#a87850", "#744c34", "#543626", "#3c261c", "#1c100c"); IVO = R_("#ffffff", "#f4f1ec", "#d2ccc8", "#a49ea2", "#4a4450"); DORG = R_("#7a4a2a", "#5a3420", "#442818", "#301c12", "#180c08")
warm("virgil", "frio", cut="puffer", coat=BLACK, trim=ORANGE, scarf=GREY, hat="beanie", hatc=ORANGE, hatd=BLACK, pom=ORANGE, glove=GREY, boot=GREY)
warm("virgil", "natal", cut="santa", coat=ORANGE, trim=GREY, belt=BLACK, fur=1, hat="santa", hatc=ORANGE, glove=BLACK, boot=BLACK, pants=BLACK)
warm("faye", "frio", cut="long", coat=BEIGE, trim=NAVY, scarf=NAVY, stripe=WHITE, hat="muffs", hatc=PINKF, hatd=NAVY, glove=PINKF, boot=NAVY, pants=GREY)
warm("faye", "natal", cut="santa", coat=NAVY, trim=YEL, belt=LILAC, fur=1, hat="santa", hatc=NAVY, glove=WHITE, boot=NAVY, pants=GREY)
warm("juniper", "frio", cut="puffer", coat=BLACK, trim=MAG, scarf=MAG, stripe=BLACK, hat="beanie", hatc=BLACK, hatd=MAG, pom=MAG, glove=MAG, boot=BLACK)
warm("juniper", "natal", cut="santa", coat=MAG, trim=WHITE, belt=BLACK, fur=1, hat="santa", hatc=MAG, glove=BLACK, boot=BLACK, pants=BLACK)
warm("owen", "frio", cut="long", coat=REDO, trim=TANB, scarf=BLUO, hat="trapper", hatc=REDO, hatd=BEIGE, glove=BLUO, boot=TANB)
warm("owen", "natal", cut="santa", coat=REDO, trim=YEL, belt=BLACK, scarf=BLUO, bell=1, hat="santa", hatc=REDO, glove=BLUO, boot=TANB)
warm("adson", "frio", cut="long", coat=WHITE, trim=PURA, scarf=BLACK, stripe=PURA, hat="muffs", hatc=PURA, hatd=BLACK, glove=BLACK, boot=BLACK)
warm("adson", "natal", cut="santa", coat=PURA, trim=WHITE, belt=BLACK, fur=1, hat="santa", hatc=PURA, glove=BLACK, boot=BLACK)
warm("kiichi", "frio", cut="puffer", coat=TEALK, trim=PNKK, scarf=PNKK, stripe=BLUK, glove=PNKK, boot=BLACK)
warm("kiichi", "natal", cut="santa", coat=TEALK, trim=YEL, belt=DORG, fur=1, hat="santa", hatc=PNKK, hats=BLUK, glove=WHITE, boot=BLACK)
warm("lyra", "frio", cut="puffer", coat=BLACK, trim=CYA, scarf=YEL, stripe=BLACK, hat="muffs", hatc=YEL, hatd=BLACK, glove=CYA, boot=BLACK)
warm("lyra", "natal", cut="santa", coat=BLUL, trim=YEL, belt=BLACK, fur=1, hat="santa", hatc=BLUL, glove=BLACK, boot=BLACK)
warm("kleon", "frio", cut="long", coat=WHITE, trim=GOK, scarf=GRK, hat="muffs", hatc=GRK, hatd=GOK, glove=BLACK, boot=GRK)
warm("kleon", "natal", cut="santa", coat=GRK, trim=GOK, belt=BLACK, scarf=WHITE, bell=1, hat="santa", hatc=GRK, glove=BLACK, boot=BLACK, pants=WHITE)
warm("adrien", "frio", cut="long", coat=NAVA, trim=IVO, scarf=IVO, stripe=APA, hat="beanie", hatc=APA, hatd=NAVA, glove=BROA, boot=BROA)
warm("adrien", "natal", cut="santa", coat=APA, trim=YEL, belt=BROA, fur=1, hat="santa", hatc=APA, glove=NAVA, boot=BROA)

# ---------------------------------------------------------------- Haruto (Mestre). Fica depois das roupas dos outros para nenhuma linha antiga da folha mudar de lugar
CREAM = R_("#fffdf0", "#ece8d6", "#cdc7b0", "#a09a86", "#444034"); CHOC = R_("#6c5c58", "#463a38", "#342a2a", "#261e20", "#120e10"); ORH = R_("#ffc890", "#f79a4e", "#d8702c", "#a44c20", "#4a1c0c"); TIP = R_("#c4ece4", "#84c4bc", "#5c9c9c", "#40747c", "#4a1c0c"); AQUA = R_("#a8f0e4", "#4cc4bc", "#2f9a9c", "#24727c", "#0c343c")
def haruto(F, d, f, c, dy, bl):
    """Haruto: cabelo laranja repicado de pontas verde-água, jaqueta creme aberta, moletom branco, gola escura e mochila"""
    h = ORH; t = TIP; hi = hx("#ffe6c4"); jk = c["sleeve"]; w = WHITE
    def flicks(L, pts):   # mechas para fora; a ponta puxa para o verde-água
        for x, y, n, sx in pts:
            for i in range(n):
                for k in range(3 if i < n - 2 else 2 if i < n - 1 else 1): L.dot(x + sx * i, y + dy + i // 2 + k, (t if y > 16 else h)[1 if k < 2 else 2])
    def top(T, x):        # topete
        for y, x0, x1 in ((3, -2, 5), (2, -3, 4), (1, -4, 1), (0, -4, -2)):
            for q in range(x0, x1 + 1): T.dot(x + q, y + dy, h[0] if q == x0 else h[1] if q < x1 else h[2])
        T.dots([(x + 4, 1 + dy), (x + 5, 1 + dy)], h[2])
    def smile(): F.add(Lay(SKIN[c["skin"]]).dots([(14, 20 + dy), (17, 20 + dy)], SKIN[c["skin"]][3]), False)
    def dip(L, y0):       # pontas do cabelo
        for (x, y), col in list(L.p.items()):
            if y - dy >= y0 and col in h[:4] and ((x + y) % 2 or y - dy > y0): L.p[(x, y)] = t[h.index(col)]
        return L
    if d == "d":
        B = Lay(h).spans(13 + dy, [(6, 25)] * 7 + [(6, 25), (7, 24)], [h[2], h[2], h[3], h[3], h[4]]); flicks(B, [(7, 19, 4, -1), (24, 19, 4, 1)]); F.add(dip(B, 19))
        legs_front(F, c, f); torso_front(F, c, dy)
        F.add(Lay(w).dots([(12, 29 + dy), (13, 30 + dy), (18, 30 + dy), (19, 29 + dy), (13, 32 + dy), (16, 32 + dy)], w[2]), False)
        F.add(Lay(CHOC).spans(28 + dy, [(14, 17), (13, 18), (14, 17)], [ORH[2], CHOC[1], CHOC[1], ORH[2], CHOC[4]], 0, 0, False), False)   # estampa lisa
        F.add(Lay(jk).spans(23 + dy, [(9, 13), (9, 13), (9, 12)] + [(9, 12)] * 8 + [(8, 12)] * 3, jk, sh=1)); F.add(Lay(jk).spans(23 + dy, [(18, 22), (18, 22), (19, 22)] + [(19, 22)] * 8 + [(19, 23)] * 3, jk, sh=2))
        F.add(Lay(jk).dots([(12, y + dy) for y in range(26, 36, 2)] + [(19, y + dy) for y in range(26, 36, 2)], CHOC[1]).dots([(21, 29 + dy), (20, 29 + dy)], jk[3]).dot(21, 30 + dy, ORH[1]), False)
        arms_front(F, c, dy, f)
        F.add(Lay(CHOC).spans(23 + dy, [(10, 11)] * 10, CHOC, 1, 1).dots([(10, 30 + dy), (11, 30 + dy)], GREY[1]))      # alça da mochila
        F.add(Lay(w).spans(21 + dy, [(8, 23), (8, 23), (9, 22), (10, 21), (12, 19)], w)); F.add(Lay(CHOC).spans(21 + dy, [(12, 19), (12, 19), (13, 18), (14, 17)], CHOC), False)
        F.add(Lay(w).dots([(13, 26 + dy), (18, 26 + dy), (13, 28 + dy), (18, 28 + dy)], CHOC[1]).dots([(13, 25 + dy), (18, 25 + dy), (13, 27 + dy), (18, 27 + dy)], w[0]), False)   # cordões
        head_front(F, c, dy, bl); smile()
        T = Lay(h).ell(15.5, 10 + dy, 10, 7.8, h, y1=10 + dy).spans(10 + dy, [(5, 8), (5, 8), (5, 7), (5, 7), (5, 7), (5, 7), (6, 7), (6, 7), (6, 6)], h, 1, 1).spans(10 + dy, [(23, 26), (23, 26), (24, 26), (24, 26), (24, 26), (24, 26), (24, 25), (24, 25), (25, 25)], h, 1, 1)
        dip(T, 16); flicks(T, [(6, 6, 3, -1), (6, 12, 3, -1), (25, 7, 3, 1), (25, 13, 3, 1)]); top(T, 13); bang(T, [(8, 11 + dy, 2), (11, 11 + dy, 3), (14, 11 + dy, 5), (17, 11 + dy, 3), (21, 11 + dy, 1)], h)
        T.streak([(15, 2 + dy), (12, 7 + dy), (12, 14 + dy)], h[2]).streak([(17, 2 + dy), (19, 8 + dy), (18, 13 + dy)], h[2]).streak([(11, 4 + dy), (14, 5 + dy)], hi).streak([(18, 5 + dy), (21, 4 + dy)], hi)
        T.dots([(21, 8 + dy), (22, 8 + dy), (21, 9 + dy), (22, 9 + dy)], "#ffe066").dots([(21, 10 + dy), (22, 10 + dy)], "#c8902c"); F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, jk); arms_front(F, c, dy, f); F.add(Lay(jk).spans(24 + dy, [(9, 22)] * 9 + [(8, 23)] * 3, jk, 1, 3))
        F.add(Lay(CHOC).spans(24 + dy, [(11, 20), (10, 21)] + [(10, 21)] * 8 + [(11, 20)], CHOC, 1, 3).box(12, 30 + dy, 19, 32 + dy, CHOC).dots([(x, 29 + dy) for x in range(11, 21)], CHOC[3]).dots([(15, 31 + dy), (16, 31 + dy)], ORH[1]))
        F.add(Lay(w).spans(21 + dy, [(8, 23), (8, 23), (9, 22), (11, 20)], w))
        T = Lay(h).ell(15.5, 12 + dy, 10, 9.6, h).spans(15 + dy, [(6, 25)] * 5 + [(7, 24)], h, 1, 3)
        for x, n in ((8, 3), (12, 4), (16, 3), (20, 4)):
            for i in range(n): T.dot(x, 20 + dy + i, h[1]).dot(x + 1, 20 + dy + i, h[2]).dot(x + 2, 20 + dy + min(i, n - 2), h[2])
        dip(T, 20); flicks(T, [(6, 7, 3, -1), (6, 14, 3, -1), (7, 18, 4, -1), (25, 8, 3, 1), (25, 14, 3, 1), (24, 18, 4, 1)]); top(T, 14)
        for a, b in (((13, 3), (9, 17)), ((16, 3), (15, 20)), ((19, 4), (22, 17))): T.streak([(a[0], a[1] + dy), (b[0], b[1] + dy)], h[2])
        T.streak([(11, 5 + dy), (8, 11 + dy)], hi).streak([(18, 4 + dy), (20, 9 + dy)], h[0]); F.add(T)
    else:
        F.add(Lay(CHOC).spans(24 + dy, [(20, 24), (20, 25)] + [(20, 26)] * 7 + [(20, 25)], CHOC, 1, 2).dots([(x, 28 + dy) for x in range(21, 26)], CHOC[3]).dot(24, 30 + dy, ORH[1]))
        legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(jk).spans(24 + dy, [(13, 20)] * 9 + [(13, 21)] * 3, jk, 1, 2)); F.add(Lay(jk).dots([(13, y + dy) for y in range(25, 35, 2)], CHOC[1]), False)
        arm_side(F, c, dy, f); F.add(Lay(CHOC).spans(23 + dy, [(17, 19), (18, 20), (18, 20), (19, 20)], CHOC, 1, 1))
        F.add(Lay(w).spans(21 + dy, [(11, 21), (11, 21), (12, 21), (13, 19)], w)); F.add(Lay(CHOC).spans(21 + dy, [(11, 15), (11, 15), (12, 14)], CHOC), False); head_side(F, c, dy, bl)
        T = Lay(h).ell(16, 10 + dy, 9.6, 8.4, h, y1=10 + dy).spans(10 + dy, [(16, 25), (17, 25)] + [(20, 25)] * 6 + [(20, 24), (20, 24)], h, 1, 3)
        dip(T, 17); flicks(T, [(24, 6, 3, 1), (25, 12, 3, 1), (24, 17, 4, 1), (21, 19, 4, 1)]); top(T, 13); bang(T, [(7, 11 + dy, 2), (9, 11 + dy, 3), (13, 11 + dy, 4)], h)
        T.streak([(17, 2 + dy), (13, 7 + dy), (12, 13 + dy)], h[2]).streak([(19, 3 + dy), (23, 14 + dy)], h[2]).streak([(11, 4 + dy), (9, 7 + dy)], hi); F.add(T)

SLACK = R_("#7c7484", "#524c5c", "#3c3846", "#2a2834", "#14121a")
CH["haruto"] = dict(fn=haruto, skin="fair", eye="#e8a838", blush=hx("#f8b498"), shirt=WHITE, sleeve=CREAM, pants=SLACK, lower=SLACK, split=99, shoe=CHOC, sole="#ece8d6")
warm("haruto", "frio", cut="long", coat=CREAM, trim=ORANGE, scarf=AQUA, stripe=WHITE, hat="beanie", hatc=CHOC, hatd=ORANGE, pom=CREAM, glove=CHOC, boot=CHOC)
warm("haruto", "natal", cut="santa", coat=AQUA, trim=YEL, belt=CHOC, fur=1, hat="santa", hatc=AQUA, glove=ORANGE, boot=CHOC)

# ---------------------------------------------------------------- roupa de banho
# Mesmo filtro das roupas de inverno: ficam rosto e cabelo. top: conj (duas peças esportivo), lycra (blusa de banho),
# flor (camisa florida aberta) ou nada (só o short). De baixo: short, ou saia curta por cima dele.
def flower(L, x, y, q, z): L.dots([(x, y), (x + 2, y), (x + 1, y - 1), (x + 1, y + 1)], q).dot(x + 1, y, z)
def bath_body(F, d, c, dy):
    o = c["out"]; s = SKIN[c["skin"]]; r = o["coat"]; tr = o["trim"]; k = o["top"]; b = o["pants"]; side = d == "l"
    rows = [(12, 18), (12, 19)] + [(12, 19)] * 9 if side else [(12, 19), (10, 21), (10, 21)] + [(10, 21)] * 8
    F.add(Lay(s).spans(23 + dy, rows, s)); x0, x1 = (12, 19) if side else (10, 21)
    if k == "conj":     # regata curta de alças largas
        T = Lay(r).spans(24 + dy, [(x0, x1)] * 5, r)
        if d == "d": T.flat(14, 23 + dy, 17, 24 + dy, s[1]); T.p.update({(x, 23 + dy): r[1] for x in (11, 12, 13, 18, 19, 20)})
        F.add(T); F.add(Lay(tr).flat(x0, 28 + dy, x1, 28 + dy, tr[1]).flat(x1 - 1, 28 + dy, x1, 28 + dy, tr[2]), False)
        if d == "d": F.add(Lay(tr).dots([(15, 25 + dy), (16, 25 + dy)], tr[0]), False)
    elif k == "lycra":
        F.add(Lay(r).spans(23 + dy, rows, r)); L = Lay(tr)
        if o.get("listra"):
            for y in (25, 28, 31): L.flat(x0, y + dy, x1, y + dy, tr[1]).flat(x1 - 2, y + dy, x1, y + dy, tr[2])
        else: L.flat(x0, 26 + dy, x1, 27 + dy, tr[1]).flat(x1 - 2, 26 + dy, x1, 27 + dy, tr[2])
        F.add(L, False)
    elif k == "flor":
        T = Lay(r).spans(23 + dy, [(11, 19)] + [(11, 20)] * 10 if side else [(10, 21)] + [(9, 22)] * 10, r)
        if d == "d":
            for y in range(23, 34):
                for x in ((14, 15, 16, 17) if y < 30 else (15, 16)): T.p[(x, y + dy)] = s[1] if x < 17 else s[2]
        if side:
            for y in range(24, 34): T.p[(11, y + dy)] = s[1]
        for x, y in ({"d": [(9, 25), (11, 29), (19, 26), (18, 31)], "u": [(10, 25), (17, 26), (13, 29), (18, 31)], "l": [(13, 25), (17, 28), (13, 31)]}[d]): flower(T, x, y + dy, tr[1], o.get("miolo", YEL)[1])
        F.add(T)
    elif o.get("cordao") and d == "d": F.add(Lay(tr).dots([(12, 23 + dy), (13, 24 + dy), (14, 25 + dy), (17, 25 + dy), (18, 24 + dy), (19, 23 + dy)], tr[2]).dots([(15, 26 + dy), (16, 26 + dy)], tr[0]), False)
    a, z = (11, 20) if side else (9, 22) if o.get("saia") else (10, 21)
    if o.get("saia"): F.add(Lay(b).spans(31 + dy, [(x0, x1), (x0, x1), (a, z), (a, z), (a, z)], b)); F.add(Lay(tr).flat(a, 35 + dy, z, 35 + dy, tr[1]).flat(z - 2, 35 + dy, z, 35 + dy, tr[2]), False)
    else: F.add(Lay(b).spans(31 + dy, [(x0, x1)] * 4, b))
    F.add(Lay(tr).flat(x0, 31 + dy, x1, 31 + dy, tr[1]).flat(x1 - 2, 31 + dy, x1, 31 + dy, tr[2]), False)
    if k == "conj": F.add(Lay(s).flat(x0, 29 + dy, x1, 30 + dy, s[1]).flat(x1 - 2, 29 + dy, x1, 30 + dy, s[2]), False)
    if d == "d" and not o.get("saia"): F.add(Lay(WHITE).dots([(15, 32 + dy), (16, 32 + dy), (15, 33 + dy)], "#f4f6ff"), False)

def bath_head(F, d, c, dy):
    o = c["out"]; k = o.get("hat"); r = o.get("hatc")
    if o.get("topo"):   # quem só tem cabelo em volta do boné ganha o alto da cabeça
        h = o["topo"]; cx = 17 if d == "l" else 15.5; L = Lay(h).ell(cx, 10 + dy, 11 if d != "l" else 10.4, 9.4, h, y1=(9 if d != "u" else 11) + dy); rr = [(7, 5), (12, 3), (18, 4), (23, 6), (10, 7), (15, 6), (20, 8), (25, 9)]
        for x, y in rr:
            if (x, y + dy) in L.p: L.p[(x, y + dy)] = h[0]
        if d == "d": L.dots([(x, 10 + dy) for x in range(8, 24, 3)] + [(x + 1, 10 + dy) for x in range(8, 24, 3)], h[1])
        F.add(L); g = F.g; hs = set(h[:4])
        for _ in range(2):   # sem linha entre o alto e os lados: é um cabelo só
            for x in range(3, 29):
                for y in range(7 + dy, 16 + dy):
                    if g.get((x, y)) == h[4] and any(g.get((x, y - q)) in hs for q in (1, 2, 3)) and any(g.get((x, y + q)) in hs for q in (1, 2, 3)) and g.get((x + 1, y)) and g.get((x - 1, y)): g[(x, y)] = h[1] if x < 14 else h[2]
    if k == "flor":     # flor no cabelo
        if d == "u": return
        x, y = (22, 8) if d == "d" else (18, 9)
        L = Lay(r); [L.ell(x + a, y + b + dy, 1.7, 1.7, r) for a, b in ((-2, 0), (2, 0), (0, -2), (0, 2))]; L.ell(x, y + dy, 1.1, 1.1, [YEL[1]] * 5); F.add(L)
    if k == "oculos":   # óculos de natação na testa
        B = Lay(BLACK).flat(5 if d != "l" else 7, 8 + dy, 26, 8 + dy, BLACK[2]); F.add(B, False)
        if d == "d": [F.add(Lay(r).spans(7 + dy, [(x, x + 4), (x, x + 4), (x, x + 4)], r).dot(x + 1, 7 + dy, "#ffffff")) for x in (9, 18)]
        if d == "l": F.add(Lay(r).spans(7 + dy, [(6, 9), (6, 9), (6, 9)], r).dot(7, 7 + dy, "#ffffff"))
    if k == "sol":      # óculos de sol no alto da cabeça
        if d == "d": F.add(Lay(BLACK).spans(6 + dy, [(8, 23), (8, 14), (9, 13)], BLACK).dots([(x, y + dy) for x in range(17, 24) for y in (7,)] + [(x, 8 + dy) for x in range(18, 23)], BLACK[1]).dots([(10, 7 + dy), (19, 7 + dy)], "#ffffff"))
        if d == "l": F.add(Lay(BLACK).spans(6 + dy, [(6, 18), (6, 10), (7, 10)], BLACK).dot(7, 7 + dy, "#ffffff"))

def bathed(base):
    def fn(F0, d, f, c, dy, bl):
        G = globals(); names = ("legs_front", "legs_side", "torso_front", "torso_side", "arms_front", "arm_side", "head_front", "head_side"); old = {n: G[n] for n in names}
        F = Veil(F0, [hx(v) for v in HAIR[base]], SKIN[c["skin"]][4]); lg = {"lycra": c["out"].get("manga", 3), "flor": 4}.get(c["out"]["top"], 0)
        def on(g):
            def w(*a, **k):
                F.on += 1
                try: return g(*a, **k)
                finally: F.on -= 1
            return w
        def nop(*a, **k): pass
        def arms(g):
            def w(F_, c_, dy_, f_, r=None, *a, **k): bath_body(F, d, c, dy_); g(F, c, dy_, f_, long=lg)
            return on(w)
        def head(g):
            def w(*a, **k): g(*a, **k); F.head = True
            return on(w)
        G.update(legs_front=on(old["legs_front"]), legs_side=on(old["legs_side"]), torso_front=nop, torso_side=nop, arms_front=arms(old["arms_front"]), arm_side=arms(old["arm_side"]), head_front=head(old["head_front"]), head_side=head(old["head_side"]))
        try: CH[base]["fn"](F, d, f, c, dy, bl); F.on = 1; bath_head(F, d, c, dy)
        finally: G.update(old)
    return fn
def bath(base, **o):
    b = CH[base]; s = SKIN[b["skin"]]; CH[base + ":banho"] = {**{k: v for k, v in b.items() if k not in ("boot", "post", "hand")}, "fn": bathed(base), "shirt": o["coat"], "sleeve": o["coat"], "pants": o["pants"], "lower": s, "split": 35 if o.get("saia") else 37, "shoe": s, "sole": "#%02x%02x%02x" % tuple(s[2]), "out": o}
bath("virgil", top="lycra", manga=0, coat=BLACK, trim=ORANGE, pants=ORANGE, hat="oculos", hatc=ORANGE)
bath("faye", top="conj", coat=LILAC, trim=NAVY, pants=LILAC, saia=1, hat="flor", hatc=PINKF)
bath("juniper", top="conj", coat=BLACK, trim=MAG, pants=MAG, hat="sol")
bath("owen", top="flor", coat=REDO, trim=BEIGE, pants=TANB, hat="oculos", hatc=BLUO, topo=ramp("#5c5a70", "#36343f", "#26242e", "#1b1a22", "#0e0d13"))
bath("adson", top="nada", coat=PURA, trim=WHITE, pants=PURA, cordao=1, hat="sol")
bath("kiichi", top="lycra", manga=8, listra=1, coat=PNKK, trim=BLUK, pants=TEALK)
bath("lyra", top="conj", coat=BLUL, trim=YEL, pants=BLACK, hat="oculos", hatc=CYA)
bath("kleon", top="flor", coat=GRK, trim=WHITE, pants=WHITE, hat="sol")
bath("adrien", top="lycra", manga=3, coat=NAVA, trim=IVO, pants=APA)
bath("haruto", top="flor", coat=AQUA, trim=ORANGE, miolo=WHITE, pants=ORANGE, hat="oculos", hatc=AQUA)
# ---------------------------------------------------------------- Sylvana, Lider do Ginasio de Sylphora. Ultima linha da folha, sem roupas extras
CORAL = R_("#ffa494", "#f2525c", "#ca3450", "#962444", "#3c0c24"); ORQ = R_("#ecbcf4", "#cc88d6", "#a060b0", "#704084", "#3c0c24"); FOLHA = R_("#74e4a8", "#2eae78", "#1f8660", "#17624c", "#0a2c28"); MUSGO = R_("#34a084", "#1c7c68", "#146052", "#0f4840", "#0a2c28")
def flor_(L, x, y):
    L.dots([(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)], "#ffd84a").dot(x, y, "#fff8c8").dots([(x + 1, y + 1), (x - 1, y + 1)], "#e09a2c").dots([(x - 1, y - 1), (x + 1, y - 1)], "#ffe88a"); return L
def sylvana(F, d, f, c, dy, bl):
    """Sylvana: cabelo coral com mechas orquidea e flores amarelas, tiara verde, bolero branco e vestido-folha"""
    h, q, g, m = CORAL, ORQ, FOLHA, MUSGO; hi = hx("#ffd0c0")
    def mechas(L, L2):   # pinta uma faixa de orquidea por cima do que ja e cabelo
        for pts in L2:
            for o in (0, 1):
                for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
                    n = max(1, int(max(abs(xb - xa), abs(yb - ya))))
                    for i in range(n + 1):
                        k = (int(round(xa + (xb - xa) * i / n)) + o, int(round(ya + (yb - ya) * i / n)) + dy)
                        if L.p.get(k) in h[:4]: L.p[k] = q[h.index(L.p[k])]
        return L
    def cachos(L, pts):  # pontas arredondadas saindo do volume
        for x, y, r in pts: L.ell(x, y + dy, r, r * .9, h)
        return L
    def saia(rows, a, b, y=30):   # vestido-folha: miolo escuro e abas claras, com nervura
        F.add(Lay(m).spans(y + dy, rows, m, 1, 3))
        for A in (a, b):
            if A: F.add(Lay(g).spans(y + dy, A, g, 1, 1))
    if d == "d":
        B = Lay(h).spans(9 + dy, [(5, 26)] * 3 + [(4, 27)] * 5 + [(3, 28)] * 9 + [(4, 27), (5, 26)], h, 1, 3); cachos(B, [(4.4, 17, 2.7), (26.6, 17, 2.7), (4.6, 23, 3.2), (26.4, 23, 3.2), (6, 28, 2.6), (25, 28, 2.6)]); mechas(B, [[(3, 14), (2, 19)], [(27, 13), (28, 21)], [(6, 25), (5, 29)]]); F.add(B)
        legs_front(F, c, f); sk = SKIN[c["skin"]]; F.add(Lay(sk).spans(23 + dy, [(12, 19), (10, 21), (10, 21), (10, 21), (10, 21)], sk))
        F.add(Lay(BLACK).spans(27 + dy, [(10, 14), (10, 21), (10, 21), (11, 20)], BLACK).dots([(19, 27 + dy), (18, 27 + dy), (20, 27 + dy), (21, 27 + dy)], BLACK[1]).dots([(15, 28 + dy), (16, 28 + dy)], "#ffd84a"))
        saia([(11, 20), (10, 21), (10, 21), (9, 22), (9, 22), (9, 22), (9, 22), (9, 22), (10, 22), (10, 21), (11, 15)], [(10, 14), (9, 13), (8, 12), (8, 11), (7, 11), (7, 10), (7, 10), (7, 10), (7, 9), (7, 9), (8, 9)], [(17, 21), (18, 22), (19, 23), (20, 23), (20, 24), (21, 24), (21, 24), (21, 24), (22, 24), (22, 24), (22, 23)])
        F.add(Lay(m).dots([(15, y + dy) for y in range(33, 38)], m[3]).dots([(13, 34 + dy), (13, 35 + dy)], m[0]), False)
        arms_front(F, c, dy, f, None, True, 5); w = c["sleeve"]; F.add(Lay(w).spans(22 + dy, [(9, 13), (8, 12), (8, 11), (8, 10)], w, 1, 1)); F.add(Lay(w).spans(22 + dy, [(18, 22), (19, 23), (20, 23), (21, 23)], w, 1, 1))
        F.add(Lay(w).spans(21 + dy, [(12, 19), (12, 19)], w)); F.add(flor_(Lay(FOLHA), 15, 23 + dy), False)
        head_front(F, c, dy, bl)
        if not bl: F.add(Lay(sk).dots([(x, 14 + dy) for x in (10, 11, 12, 19, 20, 21)], "#34b884"), False)
        F.add(Lay(sk).dots([(14, 20 + dy), (17, 20 + dy)], sk[3]).dots([(15, 21 + dy), (16, 21 + dy)], "#e25a5c"), False)
        T = Lay(h).ell(15.5, 9.6 + dy, 11, 8.8, h, y1=10 + dy).spans(9 + dy, [(4, 9), (4, 9), (4, 8), (4, 8), (4, 7), (4, 7), (3, 7), (3, 7), (3, 7), (3, 7), (4, 7), (4, 8), (3, 8), (3, 8), (4, 8), (5, 7)], h, 1, 2).spans(9 + dy, [(22, 27), (22, 27), (23, 27), (23, 27), (24, 27), (24, 27), (24, 28), (24, 28), (24, 28), (24, 28), (24, 27), (23, 27), (23, 28), (23, 28), (23, 27), (24, 26)], h, 1, 2)
        bang(T, [(7, 11 + dy, 4), (10, 11 + dy, 3), (20, 11 + dy, 3), (22, 11 + dy, 3)], h); T.ell(9, 10.6 + dy, 3.4, 2, h)
        mechas(T, [[(17, 3), (20, 8), (22, 12)], [(12, 2), (9, 5)], [(5, 12), (4, 18), (6, 23)], [(26, 10), (26, 17), (24, 23)]]); T.streak([(14, 7 + dy), (9, 9 + dy), (7, 12 + dy)], h[2]).streak([(13, 8 + dy), (9, 10 + dy)], hi).streak([(17, 8 + dy), (21, 11 + dy)], h[2]); F.add(T)
        F.add(Lay(g).spans(4 + dy, [(10, 21), (7, 24), (6, 9)], g, 1, 1).dots([(22, 6 + dy), (23, 6 + dy), (24, 6 + dy), (25, 6 + dy)], g[2]).dots([(11, 4 + dy), (12, 4 + dy), (13, 4 + dy)], g[0]))
        N = Lay(FOLHA); [flor_(N, x, y + dy) for x, y in ((25, 9), (5, 16), (26, 18), (6, 23))]; F.add(N, False)
        F.add(Lay(WHITE).dots([(8, 19 + dy), (8, 20 + dy), (23, 19 + dy), (23, 20 + dy)], "#ffffff"), False)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, c["sleeve"]); saia([(11, 20), (10, 21), (9, 22), (9, 22), (8, 23), (8, 23), (8, 23), (8, 23), (9, 22), (9, 22), (10, 14)], [(10, 14), (9, 13), (8, 12), (8, 11), (7, 11), (7, 10), (7, 10), (7, 10), (7, 9), (7, 9), (8, 9)], [(17, 21), (18, 22), (19, 23), (20, 23), (20, 24), (21, 24), (21, 24), (21, 24), (22, 24), (22, 24), (22, 23)]); arms_front(F, c, dy, f, None, True, 5)
        T = Lay(h).ell(15.5, 11.6 + dy, 11.2, 10.2, h).spans(12 + dy, [(4, 27)] * 4 + [(3, 28)] * 10 + [(4, 27), (4, 27), (5, 26), (7, 24)], h, 2, 4); cachos(T, [(4.6, 17, 2.9), (26.4, 17, 2.9), (4.7, 24, 3.2), (26.3, 24, 3.2), (8, 29, 2.8), (14, 30.6, 2.8), (20, 30.4, 2.8), (24.4, 28.6, 2.6)])
        mechas(T, [[(10, 3), (7, 12), (8, 22), (6, 28)], [(16, 7), (15, 16), (17, 25), (15, 31)], [(21, 4), (24, 13), (22, 22), (24, 28)]]); 
        for a in (11, 19): T.streak([(a, 8 + dy), (a + 1, 16 + dy), (a, 28 + dy)], h[2])
        T.streak([(8, 7 + dy), (6, 12 + dy)], hi).streak([(13, 3 + dy), (12, 6 + dy)], hi); F.add(T); F.add(Lay(g).spans(5 + dy, [(8, 23), (6, 25)], g, 2, 3))
        N = Lay(FOLHA); [flor_(N, x, y + dy) for x, y in ((25, 11), (6, 15), (19, 18), (11, 24), (25, 23))]; F.add(N, False)
    else:
        B = Lay(h).spans(10 + dy, [(16, 26)] * 6 + [(17, 27)] * 8 + [(18, 27), (18, 27), (19, 26)], h, 1, 3); cachos(B, [(26, 16, 2.8), (26.4, 22, 3), (23, 27.6, 3)]); mechas(B, [[(24, 13), (26, 21), (23, 28)]]); F.add(B)
        legs_side(F, c, f); torso_side(F, c, dy, c["sleeve"]); F.add(Lay(BLACK).spans(27 + dy, [(11, 16), (11, 18), (11, 19)], BLACK))
        saia([(12, 20), (11, 20), (11, 21), (10, 21), (10, 21), (10, 22), (10, 22), (10, 22), (11, 22), (11, 21), (12, 16)], [(16, 20), (17, 21), (17, 22), (18, 23), (18, 23), (19, 24), (19, 24), (19, 24), (20, 25), (21, 25), (22, 24)], None)
        arm_side(F, c, dy, f, None, 5); w = c["sleeve"]; F.add(Lay(w).spans(21 + dy, [(12, 18), (12, 18)], w)); sk = SKIN[c["skin"]]; head_side(F, c, dy, bl)
        if not bl: F.add(Lay(sk).dots([(9, 14 + dy), (10, 14 + dy)], "#34b884"), False)
        F.add(Lay(sk).dots([(9, 20 + dy)], "#e25a5c"), False)
        T = Lay(h).ell(16, 9.8 + dy, 10.4, 8.8, h, y1=10 + dy).spans(10 + dy, [(16, 26)] * 3 + [(17, 26)] * 3 + [(18, 27)] * 6 + [(18, 27), (18, 26), (19, 26), (20, 25), (21, 24)], h, 1, 3); cachos(T, [(26.4, 15, 2.4), (26.6, 21, 2.8), (22.6, 26.4, 2.8)]); bang(T, [(6, 10 + dy, 3), (9, 11 + dy, 3), (12, 11 + dy, 4)], h); T.ell(8, 9.6 + dy, 3, 1.9, h)
        mechas(T, [[(15, 3), (12, 8), (12, 13)], [(21, 5), (23, 13), (21, 21), (23, 27)]]); T.streak([(18, 7 + dy), (20, 15 + dy), (22, 24 + dy)], h[2]).streak([(12, 4 + dy), (9, 7 + dy)], hi); F.add(T)
        F.add(Lay(g).spans(4 + dy, [(13, 18), (12, 20), (18, 22)], g, 1, 1)); N = Lay(FOLHA); [flor_(N, x, y + dy) for x, y in ((21, 9), (25, 16), (21, 22))]; F.add(N, False)

CH["sylvana"] = dict(fn=sylvana, skin="tan", eye="#4a3a3c", blush=hx("#e07c6c"), shirt=WHITE, sleeve=R_("#ffffff", "#f6eef0", "#d8c8d0", "#aa98a8", "#4a3c4c"), pants=SKIN["tan"], lower=SKIN["tan"], split=99, shoe=BLACK, sole="#1a1822")
SOL = R_("#fff8d6", "#f8e0a0", "#dcb468", "#b08444", "#5a3a26"); MENTA = R_("#d0fff0", "#8ce8cc", "#58c8ac", "#389884", "#1c5450"); FORRO = R_("#fbe8b8", "#ecd096", "#d0ac70", "#a88450", "#5a3a26")
ROSA = R_("#ffc8cc", "#fc8ca0", "#e0627e", "#b04464", "#5a1c34"); MANGA = R_("#ffd068", "#f4ac30", "#d08820", "#a06418", "#4e2c10"); LILAS = R_("#dcc8f8", "#b89ce0", "#9478c0", "#70589c", "#382850"); LIMA = R_("#c8f4a0", "#8cd46c", "#5cac4c", "#3c8040", "#184024"); CEU = R_("#d0e4ff", "#98bcf0", "#7094d0", "#4c6ca8", "#223458")
MAR = R_("#4478b0", "#285888", "#1c4068", "#142e4e", "#0a1828"); LARANJA = R_("#ffb060", "#f08030", "#c85c20", "#984018", "#481a0c")
def chinelo(F, x, y, k):   # sandalia de tiras: laranja num pe, verde no outro
    r = LIMA if x in (17, 21, 13) else LARANJA; sk = SKIN["tan"]; a, b = (x - 1, x + 4) if k == "f" else (x - 3, x + 4)
    L = Lay(r).spans(y, [(a + 1, b - 1)] * 3, r); L.flat(a, y + 3, b, y + 3, r[2]); L.dots([(a + 1 + q, y + 1) for q in range(b - a - 1)], sk[1]); L.dot(a + 2, y, "#fff4b0"); F.add(L)
def sunny(F, d, f, c, dy, bl):
    """Sunny: cabelo claro baguncado, viseira furta-cor, casacao de retalhos, camisa preta aberta, bermuda e sandalias trocadas"""
    h = SOL; sk = SKIN["tan"]
    def pontas(T, pts):
        for x, y, n, lean in pts:
            for i in range(n):
                w = max(1, round((n - i) * 1.25))
                for k in range(w): T.dot(int(round(x + lean * i)) + k, y + dy - i, h[0] if k == 0 else h[1] if k < w - 1 else h[2])
    def retalhos(L, mapa):   # troca a cor da camada por faixas de tecido, mantendo luz e sombra
        for (x, y), v in list(L.p.items()):
            for (a, b, x0, x1, R, pad) in mapa:
                if a <= y - dy <= b and x0 <= x <= x1 and v in FORRO: 
                    n = R[FORRO.index(v)]
                    if pad == "pinta" and (x * 2 + (y - dy)) % 4 == 0 and (y - dy) % 2 == 0: n = R[0]
                    if pad == "listra" and (x + y - dy) % 4 == 0: n = hx("#fff0e4")
                    if pad == "flor" and (x % 4, (y - dy) % 4) in ((1, 1), (2, 1), (1, 2)): n = hx("#ffe4dc")
                    L.p[(x, y)] = n; break
        return L
    T_ = [(23, 27, 0, 15, ROSA, "listra"), (28, 31, 0, 15, ROSA, "flor"), (32, 35, 0, 15, LIMA, ""), (36, 38, 0, 15, ROSA, "flor"), (39, 42, 0, 15, LIMA, "listra"), (23, 26, 16, 31, MANGA, ""), (27, 30, 16, 31, CEU, "listra"), (31, 34, 16, 31, LIMA, ""), (35, 37, 16, 31, MANGA, "flor"), (38, 42, 16, 31, ROSA, "listra")]
    if d == "d":
        F.add(Lay(FORRO).spans(26 + dy, [(8, 23)] * 5 + [(7, 24)] * 4 + [(6, 25)] * 4 + [(5, 26)] * 2, FORRO, 1, 2))
        legs_front(F, c, f); F.add(Lay(sk).dots([(12, 39), (13, 39)], "#fc8c8c").dots([(18, 38), (19, 38)], "#58b8a0").dots([(13, 41)], "#8cd43c").dots([(19, 41)], "#f050c0"), False)
        torso_front(F, c, dy); F.add(Lay(sk).spans(22 + dy, [(13, 18), (13, 18), (14, 18), (14, 17), (15, 17), (15, 16), (16, 16)], sk), False)
        F.add(Lay(BLACK).dots([(11, 26 + dy), (12, 28 + dy), (19, 27 + dy), (20, 29 + dy), (11, 30 + dy), (18, 30 + dy)], "#5c7ca8").dots([(14, 24 + dy), (17, 24 + dy), (16, 25 + dy)], "#eef0f8"), False)
        F.add(Lay(FORRO).spans(32 + dy, [(12, 19)], FORRO)); F.add(Lay(FORRO).dots([(15, 33 + dy), (17, 33 + dy), (14, 34 + dy), (18, 34 + dy)], FORRO[0]), False)
        A = Lay(FORRO).spans(23 + dy, [(8, 12), (8, 11), (8, 10), (7, 10), (7, 10), (7, 10), (7, 9), (6, 9), (6, 9), (5, 9), (5, 8), (5, 8), (4, 8), (4, 8), (3, 8), (3, 7), (3, 6)], FORRO, 1, 1)
        B = Lay(FORRO).spans(23 + dy, [(19, 23), (20, 23), (21, 23), (21, 24), (21, 24), (21, 24), (22, 24), (22, 25), (22, 25), (22, 26), (23, 26), (23, 26), (23, 27), (23, 27), (23, 28), (24, 28), (25, 28)], FORRO, 1, 1)
        F.add(retalhos(A, T_)); F.add(retalhos(B, T_)); arms_front(F, c, dy, f, None, True, 5)
        for x0, R, k in ((5, MANGA, -1 if f == 1 else 1 if f == 2 else 0), (22, LILAS, 1 if f == 1 else -1 if f == 2 else 0)):
            S = Lay(R).spans(24 + dy, [(x0 + 1, x0 + 4), (x0, x0 + 4), (x0 - 0, x0 + 4), (x0 - 1 if x0 < 10 else x0, x0 + 4 if x0 < 10 else x0 + 5), (x0 - 1 if x0 < 10 else x0, x0 + 4 if x0 < 10 else x0 + 5), (x0, x0 + 4)][:5 + (k > 0)], R); S.dots([(x0 + 1, 26 + dy), (x0 + 3, 27 + dy), (x0 + 1, 28 + dy)], "#fff0c0" if R is MANGA else "#f4ecff"); F.add(S)
        F.add(Lay(ROSA).spans(21 + dy, [(8, 12), (7, 12), (8, 11)], ROSA).dots([(9, 22 + dy), (11, 21 + dy)], "#ffe4dc")); F.add(Lay(MANGA).spans(21 + dy, [(19, 23), (19, 24), (20, 23)], MANGA).dots([(21, 22 + dy)], "#ffe8b0"))
        head_front(F, c, dy, bl, h[3])
        if not bl: F.add(Lay(sk).dots([(14, 20 + dy), (17, 20 + dy)], sk[3]).dots([(15, 21 + dy), (16, 21 + dy)], "#ffffff"), False)
        F.add(Lay(FOLHA).dot(24, 20 + dy, "#ffb43c"), False)
        T = Lay(h).ell(15.5, 9 + dy, 10, 7, h, y1=10 + dy); T.box(6, 10 + dy, 7, 17 + dy, h, sh=1).box(24, 10 + dy, 25, 17 + dy, h, sh=1); pontas(T, [(6, 8, 4, -.5), (8, 4, 3, -.7), (13, 3, 3, .5), (18, 4, 4, .3), (21, 9, 4, 1)])
        T.dots([(5, 17 + dy), (26, 17 + dy), (6, 18 + dy), (25, 18 + dy)], h[2]).streak([(12, 3 + dy), (9, 8 + dy)], h[2]).streak([(17, 3 + dy), (21, 8 + dy)], h[2]); F.add(T)
        F.add(bang(Lay(h), [(8, 10 + dy, 4), (12, 11 + dy, 4), (21, 11 + dy, 3)], h)); F.add(bang(Lay(MENTA), [(16, 11 + dy, 5)], MENTA))
        F.add(Lay(LARANJA).spans(7 + dy, [(6, 25), (6, 25)], [LARANJA[0], MANGA[1], LARANJA[1], LARANJA[2], LARANJA[4]]))
        V = Lay(MENTA).spans(8 + dy, [(9, 24), (8, 25), (9, 25)], MENTA); [V.dot(x, y + dy, "#fc8cb0" if x > 21 else "#ffc0d8") for y in (8, 9, 10) for x in range(20, 26) if (x, y + dy) in V.p]; V.dots([(11, 9 + dy), (12, 9 + dy), (13, 8 + dy), (14, 8 + dy)], "#f4fffa"); F.add(V)
    elif d == "u":
        legs_front(F, c, f); arms_front(F, c, dy, f, None, True, 5)
        K = Lay(FORRO).spans(23 + dy, [(10, 21), (8, 23), (8, 23), (8, 23), (8, 23), (7, 24), (7, 24), (7, 24), (6, 25), (6, 25), (5, 26), (5, 26), (4, 27), (4, 27), (3, 28), (3, 28), (4, 27)], FORRO, 1, 2); F.add(retalhos(K, T_)); F.add(Lay(FORRO).dots([(x, 39 + dy) for x in range(4, 28, 2)], "#b04464"), False)
        for x0, R in ((5, MANGA), (22, LILAS)): F.add(Lay(R).spans(24 + dy, [(x0 + 1, x0 + 4), (x0, x0 + 4), (x0, x0 + 4), (x0 - (x0 < 10), x0 + 4 + (x0 > 10)), (x0 - (x0 < 10), x0 + 4 + (x0 > 10))], R).dots([(x0 + 1, 26 + dy), (x0 + 3, 27 + dy)], "#fff0c0" if R is MANGA else "#f4ecff"))
        F.add(Lay(ROSA).spans(21 + dy, [(8, 23), (8, 23), (9, 22), (11, 20), (13, 18)], ROSA).dots([(x, 22 + dy) for x in range(10, 22, 3)], "#ffe4dc"))
        T = Lay(h).ell(15.5, 12.6 + dy, 9.8, 9, h); pontas(T, [(6, 9, 4, -.5), (8, 5, 3, -.7), (13, 4, 3, .5), (18, 5, 4, .3), (21, 10, 4, 1)])
        for x in (9, 13, 17, 21): T.streak([(x, 13 + dy), (x + 1, 21 + dy)], h[2]).streak([(x, 5 + dy), (x, 7 + dy)], h[0])
        F.add(T); F.add(Lay(LARANJA).spans(9 + dy, [(6, 25), (6, 25)], [LARANJA[0], MANGA[1], LARANJA[1], LARANJA[2], LARANJA[4]]))
    else:
        F.add(Lay(FORRO).spans(27 + dy, [(13, 21)] * 4 + [(13, 22)] * 4 + [(14, 24)] * 4, FORRO, 1, 2)); legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(sk).dots([(11, 24 + dy), (12, 24 + dy), (11, 25 + dy), (12, 25 + dy), (11, 26 + dy)], sk[1]), False); F.add(Lay(FORRO).spans(32 + dy, [(11, 16), (11, 13), (10, 12)], FORRO))
        K = Lay(FORRO).spans(23 + dy, [(13, 20), (14, 21), (14, 21), (14, 21), (14, 22), (15, 22), (15, 22), (15, 23), (15, 23), (15, 24), (16, 24), (16, 25), (17, 25), (17, 26), (18, 26), (19, 26)], FORRO, 1, 2); F.add(retalhos(K, [(a, b, 0, 31, R, q) for a, b, x0, x1, R, q in T_ if x0 == 16]))
        arm_side(F, c, dy, f, None, 5); dx = {0: 0, 3: 0, 1: 2, 2: -2}.get(f, 0); F.add(Lay(MANGA).spans(24 + dy, [(14, 18), (13 + dx // 2, 19 + dx // 2), (13 + dx // 2, 19 + dx // 2), (13 + dx, 19 + dx), (13 + dx, 19 + dx), (14 + dx, 18 + dx)], MANGA).dots([(15, 25 + dy), (17 + dx // 2, 26 + dy), (15 + dx, 27 + dy), (17 + dx, 28 + dy)], "#fff0c0"))
        F.add(Lay(ROSA).spans(21 + dy, [(11, 20), (11, 21), (13, 20)], ROSA).dots([(14, 22 + dy), (18, 22 + dy)], "#ffe4dc")); head_side(F, c, dy, bl, h[3])
        if not bl: F.add(Lay(sk).dots([(9, 20 + dy), (10, 20 + dy)], "#ffffff"), False)
        T = Lay(h).ell(16.5, 9.6 + dy, 9.4, 7.2, h, y1=10 + dy).spans(10 + dy, [(16, 25)] * 6 + [(17, 25), (18, 25), (19, 24), (20, 23)], h, 1, 3); pontas(T, [(8, 5, 3, -.7), (13, 3, 3, .4), (18, 4, 4, .4), (22, 9, 4, .9), (22, 15, 4, .8)]); T.streak([(19, 6 + dy), (22, 17 + dy)], h[2]); F.add(T)
        F.add(bang(Lay(h), [(11, 10 + dy, 4)], h)); F.add(bang(Lay(MENTA), [(8, 10 + dy, 4)], MENTA)); F.add(Lay(LARANJA).spans(7 + dy, [(7, 25), (7, 25)], [LARANJA[0], MANGA[1], LARANJA[1], LARANJA[2], LARANJA[4]]))
        V = Lay(MENTA).spans(8 + dy, [(4, 12), (3, 11), (3, 8)], MENTA); V.dots([(3, 9 + dy), (4, 9 + dy), (4, 10 + dy), (3, 10 + dy), (5, 10 + dy)], "#fc8cb0").dots([(7, 8 + dy), (8, 8 + dy)], "#f4fffa"); F.add(V)

CH["sunny"] = dict(fn=sunny, skin="tan", eye="#2cc4cc", blush=hx("#e08c6c"), shirt=BLACK, sleeve=BLACK, pants=MAR, lower=SKIN["tan"], split=37, shoe=LARANJA, sole="#7c3414", boot=chinelo)
CACAU = R_("#94705c", "#66493c", "#4a332c", "#32221f", "#170d10"); CAPOTE = R_("#7c90a8", "#4c6078", "#38485c", "#283444", "#0e141e"); COTA = R_("#8c94b0", "#5e6684", "#444b64", "#30364a", "#12141e"); COURO = R_("#7c6458", "#564440", "#403232", "#2e2426", "#141013")
def sebastian(F, d, f, c, dy, bl):
    """Sebastian: cabelo castanho ao vento, cicatriz e barba rala, casaco azul-ardosia jogado nos ombros, cota, cintos e botas"""
    h = CACAU; k = CAPOTE; sk = SKIN["fair"]; pr = "#dce4f0"
    def fios(T, pts):   # mechas ao vento: x, y, tamanho, para que lado
        for x, y, n, s_ in pts:
            for i in range(n):
                w = max(1, 3 - i * 3 // n); yy = y + dy - round(math.sin(i / n * 2.6) * 1.3)
                for q in range(w): T.dot(x + s_ * i, yy + q, h[0] if q == 0 and i < n - 1 else h[1] if q < 2 else h[2])
    if d == "d":
        F.add(Lay(k).spans(24 + dy, [(8, 23)] * 5 + [(7, 24)] * 4 + [(6, 25)] * 4 + [(5, 26)] * 3 + [(5, 8)], [k[2], k[3], k[3], k[3], k[4]], 1, 2)); F.add(Lay(k).spans(40 + dy, [(23, 26)], [k[2], k[3], k[3], k[3], k[4]]))
        B = Lay(h).spans(10 + dy, [(5, 25)] * 9 + [(6, 26), (7, 26), (7, 26), (8, 25)], h, 1, 3); fios(B, [(24, 12, 6, 1), (24, 16, 6, 1), (23, 20, 6, 1), (6, 20, 3, -1)]); F.add(B)
        legs_front(F, c, f); torso_front(F, c, dy); F.add(Lay(COTA).dots([(15, y + dy) for y in range(24, 31)] + [(16, y + dy) for y in range(24, 31)], COTA[0]).dots([(12, 26 + dy), (13, 27 + dy), (18, 27 + dy), (19, 26 + dy), (12, 29 + dy), (19, 29 + dy)], COTA[3]), False)
        F.add(Lay(COURO).spans(31 + dy, [(10, 21), (10, 21)], COURO).dots([(15, 31 + dy), (16, 31 + dy), (15, 32 + dy)], pr)); F.add(Lay(COURO).dots([(11 + i, 33 + dy + i // 4) for i in range(10)], COURO[0]), False)
        arms_front(F, c, dy, f, None, True, 0)
        A = Lay(k).spans(23 + dy, [(8, 12), (6, 12), (5, 11), (5, 9), (5, 8), (4, 7), (4, 7), (4, 6), (4, 6), (4, 6), (3, 6), (3, 6), (3, 5)], k, 1, 1).dots([(11, 24 + dy), (10, 25 + dy), (8, 26 + dy)], pr).dots([(4, 34 + dy), (5, 34 + dy)], k[0]); B2 = Lay(k).spans(23 + dy, [(19, 23), (19, 25), (20, 26), (22, 26), (23, 26), (24, 27), (24, 27), (25, 27), (25, 28), (25, 28), (25, 28), (26, 29), (26, 29)], k, 1, 1).dots([(20, 24 + dy), (21, 25 + dy), (23, 26 + dy)], pr).dots([(27, 34 + dy), (28, 34 + dy)], k[0]); F.add(A); F.add(B2)
        F.add(Lay(k).spans(20 + dy, [(8, 10), (8, 11), (9, 12)], k, 1, 1)); F.add(Lay(k).spans(20 + dy, [(21, 23), (20, 23), (19, 22)], k, 1, 1))
        head_front(F, c, dy, bl, h[3])
        F.add(Lay(sk).dots([(11, 20 + dy), (12, 21 + dy), (13, 22 + dy), (18, 22 + dy), (19, 21 + dy), (20, 20 + dy), (15, 22 + dy), (16, 22 + dy), (14, 22 + dy), (17, 22 + dy)], "#a87c64").dots([(14, 20 + dy), (15, 20 + dy), (16, 20 + dy), (17, 20 + dy)], sk[3]).dots([(15, 21 + dy), (16, 21 + dy)], sk[1]).dots([(21, 11 + dy), (20, 12 + dy), (22, 19 + dy), (21, 18 + dy)], "#c8705c"), False)
        T = Lay(h).ell(15.5, 9 + dy, 10, 7.4, h, y1=8 + dy); T.spans(8 + dy, [(5, 10), (5, 9), (5, 8), (5, 7), (5, 7), (5, 7), (5, 7), (5, 7), (6, 7)], h, 1, 1).spans(8 + dy, [(20, 26), (22, 26), (23, 26), (24, 26), (24, 26), (24, 26), (24, 25), (24, 25)], h, 1, 2)
        fios(T, [(23, 5, 5, 1), (25, 9, 5, 1), (24, 13, 5, 1)]); T.streak([(13, 2 + dy), (9, 5 + dy), (7, 9 + dy)], h[0]).streak([(16, 2 + dy), (13, 5 + dy), (11, 8 + dy)], h[2]).streak([(18, 2 + dy), (20, 5 + dy), (22, 8 + dy)], h[2]).streak([(20, 3 + dy), (23, 7 + dy)], h[0]); F.add(T); F.add(bang(Lay(h), [(8, 9 + dy, 4), (12, 9 + dy, 2), (19, 9 + dy, 3)], h))
    elif d == "u":
        legs_front(F, c, f); arms_front(F, c, dy, f, None, True, 0)
        F.add(Lay(k).spans(22 + dy, [(10, 21), (7, 24), (6, 25), (6, 25), (6, 25), (6, 25), (6, 25), (6, 25), (6, 25), (5, 26), (5, 26), (5, 26), (4, 27), (4, 27), (4, 27), (4, 27), (3, 28), (3, 28), (4, 27)], k, 1, 3).streak([(16, 26 + dy), (16, 41 + dy)], k[3]).streak([(11, 28 + dy), (9, 40 + dy)], k[2]).streak([(20, 28 + dy), (22, 40 + dy)], k[3]).dots([(7, 24 + dy), (24, 24 + dy), (13, 31 + dy), (18, 31 + dy)], pr))
        for xs in ([(4, 6)] * 9 + [(3, 6), (3, 6)], [(25, 27)] * 9 + [(25, 28), (25, 28)]): F.add(Lay(k).spans(25 + dy, xs, k, 1, 1).dots([(xs[-1][0] + 1, 34 + dy), (xs[-1][0] + 2, 34 + dy)], k[0]))
        F.add(Lay(k).spans(20 + dy, [(8, 23), (8, 23), (9, 22)], k, 1, 2))
        T = Lay(h).ell(15.5, 11.6 + dy, 10.4, 9.8, h).spans(14 + dy, [(5, 26)] * 5 + [(6, 25), (7, 25), (8, 24), (9, 22), (11, 19)], h, 1, 3); fios(T, [(24, 6, 5, 1), (25, 11, 6, 1), (24, 16, 6, 1), (23, 20, 5, 1), (7, 19, 3, -1)])
        for x in (9, 13, 17, 21): T.streak([(x, 6 + dy), (x + 1, 14 + dy), (x, 22 + dy)], h[2])
        T.streak([(11, 3 + dy), (8, 9 + dy)], h[0]).streak([(15, 3 + dy), (15, 8 + dy)], h[0]); F.add(T)
    else:
        F.add(Lay(k).spans(25 + dy, [(13, 21)] * 5 + [(13, 22)] * 4 + [(14, 24)] * 4 + [(15, 25)] * 3, [k[2], k[3], k[3], k[3], k[4]], 1, 2)); legs_side(F, c, f); torso_side(F, c, dy); F.add(Lay(COURO).spans(31 + dy, [(11, 19), (11, 19)], COURO).dots([(12, 31 + dy)], pr)); arm_side(F, c, dy, f, None, 0)
        F.add(Lay(k).spans(22 + dy, [(12, 20), (12, 21), (13, 22), (15, 22), (16, 22), (17, 22), (17, 22), (17, 23), (17, 23), (18, 23), (18, 24), (18, 24), (19, 25), (19, 25), (20, 26), (20, 26), (21, 26)], k, 1, 2).dots([(13, 23 + dy), (15, 24 + dy), (17, 27 + dy), (18, 31 + dy)], pr)); F.add(Lay(k).spans(20 + dy, [(12, 20), (11, 20)], k, 1, 1))
        head_side(F, c, dy, bl, h[3]); F.add(Lay(sk).dots([(9, 21 + dy), (10, 21 + dy), (11, 22 + dy), (12, 22 + dy), (13, 22 + dy), (14, 21 + dy)], "#a87c64").dots([(11, 12 + dy), (12, 19 + dy)], "#c8705c"), False)
        T = Lay(h).ell(16.5, 9.4 + dy, 9.6, 7.6, h, y1=8 + dy).spans(9 + dy, [(15, 26)] * 5 + [(17, 26)] * 4 + [(18, 26), (19, 26), (19, 25), (20, 25)], h, 1, 3); fios(T, [(24, 6, 5, 1), (25, 11, 5, 1), (24, 15, 6, 1), (23, 19, 5, 1)]); T.dots([(8, 7 + dy), (7, 8 + dy), (7, 9 + dy)], h[1]).streak([(12, 3 + dy), (18, 5 + dy), (22, 12 + dy)], h[0]).streak([(10, 6 + dy), (17, 8 + dy), (20, 18 + dy)], h[2]); F.add(T)

CH["sebastian"] = dict(fn=sebastian, skin="fair", eye="#7a5440", blush=hx("#d89878"), shirt=COTA, sleeve=COTA, pants=COURO, lower=R_("#6c5850", "#483a38", "#352a2b", "#261e20", "#100c0e"), split=39, shoe=COURO, sole="#1a1416")
# ---------------------------------------------------------------- Ken (jogador). Linhas no fim da folha, com as tres roupas
PRATA = R_("#ffffff", "#e6e1e8", "#bdb3c2", "#8f8498", "#4a3d50"); BREU = R_("#5a5662", "#33303a", "#25232b", "#1a181f", "#0d0b10"); RUBI = R_("#e8606a", "#c02836", "#90202e", "#681622", "#2c0810"); FAIXA = R_("#f6f0f2", "#dcd3d8", "#b4a8b2", "#8a7e8a", "#40364a")
def ken(F, d, f, c, dy, bl):
    """Ken: cabelo prateado espetado, colete preto de gola alta com chamas vermelhas, peito aberto, faixas nos punhos e saiote rasgado"""
    h = PRATA; k = BREU; r = RUBI; w = FAIXA; s = SKIN[c["skin"]]; sw = 1 if f == 1 else -1 if f == 2 else 0
    def pontas(T, pts):   # mechas espetadas: x, y, tamanho, quanto anda em x e em y por ponto
        for x, y, n, ax, ay in pts:
            for i in range(n):
                g = max(1, round((n - i) * 1.15))
                for q in range(g):
                    a, b = (q, 0) if abs(ay) > abs(ax) else (0, q)
                    T.dot(int(round(x + ax * i)) + a, int(round(y + ay * i)) + b + dy, h[0] if q == 0 and i < n - 1 else h[1] if q < g - 1 or g == 1 else h[2])
    def rasga(rows, y, flip=False, a=1, b=2):   # saiote: preto por fora, a barra rasgada em vermelho
        L = Lay(k)
        for i, xs in enumerate(rows):
            n = len(rows)
            for (x0, x1) in xs:
                for x in range(x0, x1 + 1):
                    v = n - i - ((x * 7 + 3) % 4) // 2
                    L.dot(x, y + i, r[1] if v <= 2 else r[2] if v <= 3 and x % 3 else k[1] if x - x0 >= a and x1 - x >= b else k[0] if x - x0 < a else k[2])
        return L
    def braco(x, q):      # braçadeira, faixa no antebraço e luva sem dedos
        F.add(Lay(k).flat(x, 27 + dy, x + 3, 27 + dy, k[1]).dot(x, 27 + dy, k[0]), False)
        L = Lay(w if x < 10 else GREY); R_w = w if x < 10 else GREY
        L.flat(x, 30 + dy + q, x + 3, 31 + dy + q, R_w[1]).dots([(x + 3, 30 + dy + q), (x + 1, 31 + dy + q), (x + 2, 30 + dy + q)], R_w[2]); F.add(L, False)
        F.add(Lay(k).flat(x, 32 + dy + q, x + 3, 33 + dy + q, k[1]).flat(x, 32 + dy + q, x + 3, 32 + dy + q, r[1]).dot(x, 33 + dy + q, k[0]), False)
    def if_braco():
        if f < 4: braco(6, -sw); braco(22, sw)
    if d == "d":
        for A in ([(7, 11), (6, 11), (5, 10), (5, 10), (4, 10), (4, 9), (3, 9), (3, 6), (2, 5), (3, 4)], [(20, 24), (20, 25), (21, 26), (21, 26), (21, 27), (22, 27), (22, 28), (25, 28), (26, 29), (27, 28)]):
            F.add(rasga([[a] for a in A], 32 + dy + 0))
        F.add(Lay(r).spans(33 + dy, [(9, 22)] * 5 + [(9, 11)], [r[2], r[3], r[3], r[3], r[4]]))
        legs_front(F, c, f)
        F.add(Lay(s).spans(23 + dy, [(12, 19), (10, 21), (10, 21)] + [(10, 21)] * 6, s)); F.add(Lay(s).dots([(15, 25 + dy), (14, 26 + dy), (17, 26 + dy), (15, 28 + dy), (15, 30 + dy), (13, 28 + dy), (18, 28 + dy)], s[2]), False)
        F.add(Lay(GREY).spans(32 + dy, [(10, 21)], GREY)); F.add(Lay(GREY).dots([(x, 32 + dy) for x in (10, 11, 12, 19, 20, 21)], k[1]).dots([(15, 32 + dy), (16, 32 + dy)], "#eef0f8").dots([(18, 33 + dy), (18, 34 + dy), (19, 35 + dy)], GREY[2]), False)
        F.add(Lay(k).spans(23 + dy, [(9, 13), (9, 13), (9, 12), (9, 12), (9, 12), (9, 12), (9, 12), (9, 11)], k, 1, 1)); F.add(Lay(k).spans(23 + dy, [(18, 22), (18, 22), (19, 22), (19, 22), (19, 22), (19, 22), (19, 22), (20, 22)], k, 1, 1))
        F.add(Lay(r).dots([(12, y + dy) for y in range(25, 30)] + [(19, y + dy) for y in range(25, 30)] + [(11, 27 + dy), (11, 29 + dy), (20, 26 + dy), (20, 28 + dy), (21, 29 + dy), (10, 30 + dy), (11, 30 + dy), (21, 30 + dy), (20, 30 + dy), (20, 29 + dy)], r[1]).dots([(12, 25 + dy), (19, 25 + dy)], r[0]), False)
        arms_front(F, c, dy, f, None, True, 0); if_braco()
        F.add(Lay(k).spans(20 + dy, [(7, 9), (7, 10), (8, 12), (10, 12)], k, 1, 1).dots([(10, 21 + dy), (11, 22 + dy), (12, 23 + dy), (9, 20 + dy)], r[1])); F.add(Lay(k).spans(20 + dy, [(22, 24), (21, 24), (19, 23), (19, 21)], k, 1, 1).dots([(21, 21 + dy), (20, 22 + dy), (19, 23 + dy), (22, 20 + dy)], r[1]))
        F.add(Lay(k).flat(13, 23 + dy, 18, 23 + dy, k[2]), False)
        head_front(F, c, dy, bl, h[3])
        F.add(Lay(s).dots([(13, 20 + dy), (18, 20 + dy)], s[3]).dots([(14, 21 + dy), (15, 21 + dy), (16, 21 + dy), (17, 21 + dy)], "#ffffff").dot(17, 21 + dy, s[3]), False)
        T = Lay(h).ell(15.5, 9.4 + dy, 10, 7.4, h, y1=10 + dy).spans(10 + dy, [(5, 8), (5, 8), (5, 7), (5, 7), (5, 7), (6, 7), (6, 7), (6, 6)], h, 1, 1).spans(10 + dy, [(23, 26), (23, 26), (24, 26), (24, 26), (24, 26), (24, 25), (24, 25), (25, 25)], h, 1, 1)
        pontas(T, [(8, 4, 4, -1, -.3), (6, 8, 4, -1, .15), (6, 13, 4, -.9, .6), (22, 3, 5, 1, -.25), (24, 8, 5, 1, .15), (25, 13, 4, .8, .6), (13, 3, 4, .5, -.8)])
        bang(T, [(7, 11 + dy, 3), (10, 11 + dy, 4), (13, 11 + dy, 6), (18, 11 + dy, 4), (21, 11 + dy, 3)], h)
        T.streak([(14, 3 + dy), (11, 8 + dy), (11, 13 + dy)], h[2]).streak([(17, 3 + dy), (19, 8 + dy), (19, 13 + dy)], h[2]).streak([(21, 5 + dy), (24, 11 + dy)], h[2]).streak([(10, 4 + dy), (8, 8 + dy)], h[0]).streak([(15, 5 + dy), (14, 9 + dy)], h[0]); F.add(T)
    elif d == "u":
        legs_front(F, c, f); torso_front(F, c, dy, s); arms_front(F, c, dy, f, None, True, 0); if_braco()
        F.add(Lay(k).spans(23 + dy, [(10, 21), (9, 22)] + [(9, 22)] * 6, k, 1, 3).dots([(x, 30 + dy) for x in range(9, 23)], r[1]).dots([(9, 24 + dy), (9, 25 + dy), (22, 24 + dy), (22, 25 + dy)], r[1]).streak([(15, 25 + dy), (15, 29 + dy)], k[3]))
        F.add(rasga([[(10, 21)], [(9, 22)], [(8, 23)], [(7, 24)], [(6, 25)], [(6, 25)], [(5, 26)], [(4, 9), (11, 15), (17, 20), (22, 27)], [(3, 7), (12, 14), (18, 19), (24, 28)], [(3, 5), (13, 13), (26, 28)]], 32 + dy))
        F.add(Lay(GREY).spans(31 + dy, [(10, 21)], GREY).dots([(x, 31 + dy) for x in (12, 16, 20)], k[1]))
        F.add(Lay(k).spans(20 + dy, [(8, 23), (8, 23), (9, 22), (11, 20)], k, 1, 3).dots([(x, 20 + dy) for x in range(8, 24)], r[1]))
        T = Lay(h).ell(15.5, 11.6 + dy, 10, 9, h)
        pontas(T, [(8, 4, 4, -1, -.3), (6, 8, 4, -1, .15), (6, 13, 4, -1, .5), (22, 3, 5, 1, -.25), (24, 8, 5, 1, .15), (25, 13, 4, .9, .5), (15, 3, 4, -.5, -.8), (9, 18, 5, -.3, .9), (13, 19, 5, 0, .9), (18, 18, 5, .3, .9)])
        for a, b in (((13, 4), (9, 17)), ((16, 4), (15, 20)), ((19, 5), (22, 17))): T.streak([(a[0], a[1] + dy), (b[0], b[1] + dy)], h[2])
        T.streak([(11, 5 + dy), (8, 11 + dy)], h[0]).streak([(18, 5 + dy), (19, 10 + dy)], h[0]); F.add(T)
    else:
        F.add(rasga([[(14, 20)], [(14, 21)], [(15, 22)], [(15, 23)], [(16, 24)], [(16, 25)], [(17, 26)], [(18, 22), (24, 27)], [(19, 21), (25, 28)], [(20, 20), (27, 28)]], 32 + dy))
        legs_side(F, c, f); torso_side(F, c, dy, s); F.add(Lay(s).dots([(12, 26 + dy), (13, 28 + dy), (12, 30 + dy)], s[2]), False)
        F.add(Lay(k).spans(32 + dy, [(13, 20), (15, 20), (16, 21), (17, 21)], k, 1, 2).dots([(13, 33 + dy), (15, 34 + dy)], r[1])); F.add(Lay(GREY).spans(32 + dy, [(11, 20)], GREY).dots([(11, 32 + dy), (12, 32 + dy)], "#eef0f8"))
        F.add(Lay(k).spans(23 + dy, [(13, 19), (14, 20)] + [(14, 20)] * 6, k, 1, 2).dots([(14, y + dy) for y in range(25, 31)] + [(15, 27 + dy), (15, 29 + dy), (16, 30 + dy), (18, 30 + dy), (17, 30 + dy), (19, 30 + dy), (15, 30 + dy)], r[1]))
        arm_side(F, c, dy, f, None, 0)
        F.add(Lay(k).spans(20 + dy, [(17, 21), (13, 21), (12, 20), (13, 18)], k, 1, 2).dots([(12, 22 + dy), (13, 21 + dy), (14, 21 + dy), (13, 23 + dy)], r[1]))
        head_side(F, c, dy, bl, h[3]); F.add(Lay(s).dots([(9, 21 + dy), (10, 21 + dy)], "#ffffff").dot(11, 20 + dy, s[3]), False)
        T = Lay(h).ell(16, 9.8 + dy, 9.6, 8, h, y1=10 + dy).spans(10 + dy, [(16, 25), (17, 25)] + [(20, 25)] * 5 + [(20, 24), (20, 24), (21, 23)], h, 1, 3)
        pontas(T, [(9, 4, 4, -1, -.3), (14, 3, 4, .5, -.8), (21, 3, 5, 1, -.25), (24, 7, 5, 1, .15), (24, 12, 5, .9, .45), (22, 16, 5, .6, .8)]); bang(T, [(6, 11 + dy, 4), (9, 11 + dy, 4), (12, 11 + dy, 6)], h)
        T.streak([(17, 3 + dy), (13, 7 + dy), (12, 13 + dy)], h[2]).streak([(19, 4 + dy), (23, 14 + dy)], h[2]).streak([(12, 4 + dy), (9, 8 + dy)], h[0]); F.add(T)
def ken_pe(F, x, y, k):   # tenis: risca vermelha
    F.add(Lay(RUBI).dots([(x, y + 1), (x + 1, y + 2), (x + 2, y + 1)] if k == "f" else [(x - 2, y + 2), (x - 1, y + 1), (x + 2, y + 2)], RUBI[1]), False)
HAIR["ken"] = ["#4a3d50"]
SKIN["ken"] = [(a, b, min(255, q + 1)) for a, b, q in SKIN["fair"]]
def ken_braco(L, pts, w):   # de cima para baixo: braçadeira, faixa, debrum vermelho, luva
    seg = []; 
    for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
        n = max(1, int(max(abs(xb - xa), abs(yb - ya)) * 2)); seg += [(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n) for i in range(n + 1)]
    N = len(seg) - 1
    for i, (x, y) in enumerate(seg):
        u = i / N; q = BREU if .24 <= u < .34 or u >= .8 else FAIXA if .58 <= u < .74 else RUBI if .74 <= u < .8 else None
        if not q: continue
        a = int(round(x - w / 2))
        for k in range(w): L.p[(a + k, int(round(y)))] = q[1] if k < w - 1 else q[2]
for q in (1, 2): BRACO[tuple(SKIN["ken"][q])] = ken_braco
CH["ken"] = dict(fn=ken, skin="fair", hand="ken", eye="#d02434", blush=hx("#f0b08c"), shirt=SKIN["fair"], sleeve=SKIN["fair"], pants=BREU, lower=FAIXA, split=38, shoe=BREU, sole="#e4dce2", boot=ken_pe)
warm("ken", "frio", cut="long", coat=BREU, trim=RUBI, scarf=RUBI, stripe=BREU, hat="muffs", hatc=RUBI, hatd=BREU, glove=BREU, boot=BREU)
warm("ken", "natal", cut="santa", coat=RUBI, trim=GREY, belt=BREU, fur=1, hat="santa", hatc=RUBI, glove=BREU, boot=BREU, pants=BREU)
bath("ken", top="nada", coat=BREU, trim=RUBI, pants=BREU, cordao=1, hat="oculos", hatc=RUBI)
ORDER = list(CH)

def render(cid, d, f):
    F = Fig(); c = CH[cid]
    c["fn"](F, d, f, c, 1 if f in (1, 2) else 0, f == 3)
    if c.get("post"): c["post"](F)
    im = Image.new("RGBA", (W, H))
    for (x, y), col in F.g.items():
        if 0 <= x < W and 0 <= y < H: im.putpixel((x, y), col + (255,))
    return im

if __name__ == "__main__":
    out = Image.new("RGBA", (W * 12, H * len(ORDER)))
    for r, cid in enumerate(ORDER):
        for k, d in enumerate("dlu"):
            for f in range(4): out.paste(render(cid, d, f), ((k * 4 + f) * W, r * H))
    out.save("assets/chalet/trainers-v2.png")
    if len(sys.argv) > 1:
        cols = [0, 1, 2, 4, 5, 6, 8, 9]; z = int(sys.argv[2]) if len(sys.argv) > 2 else 5
        rows = sys.argv[3].split(",") if len(sys.argv) > 3 else ORDER
        p = Image.new("RGBA", (W * len(cols), H * len(rows)), (112, 176, 104, 255))
        for i, cid in enumerate(rows):
            for j, cc in enumerate(cols): p.alpha_composite(out.crop((cc * W, ORDER.index(cid) * H, cc * W + W, ORDER.index(cid) * H + H)), (j * W, i * H))
        p.resize((p.width * z, p.height * z), 0).save(sys.argv[1])
