#!/usr/bin/env python3
"""Arte da cozinha interativa (scripts/cozinha-v8.js): cenário, ingredientes, utensílios e os 20 pratos prontos.
Tudo pintado já no tamanho final, com rampas de 4 tons e luz de cima à esquerda, como o resto do jogo.
Saída: assets/cozinha/cozinha.png, assets/cozinha/fundo.png e scripts/cozinha-arte-v8.js (nome: [x, y, l, a, âncora x, âncora y])
Conferir: build-cozinha.py saida.png [zoom] [prefixo]"""
import importlib.util, json, math, os, random, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
ramp, hx = t.ramp, t.hx; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
INK = hx("#241822")

class Lay:
    def __init__(s, r): s.r, s.p, s.line = r, {}, tuple((a * 2 + b) // 3 for a, b in zip(r[4], INK))
    def poly(s, pts, hi=1, sh=2, smooth=False, r=None):
        """polígono: brilho na borda de cima à esquerda, sombra na de baixo à direita"""
        r = r or s.r
        if smooth: pts = curve(pts)
        q = inside(pts)
        for (x, y) in q:
            c = 1
            if hi and ((x - hi, y) not in q or (x, y - hi) not in q) and (x + 3, y + 1) in q: c = 0
            if sh and ((x + sh, y) not in q or (x + sh - 1, y + sh) not in q): c = 2
            if sh > 1 and (x + 1, y) not in q and (x - 4, y) in q: c = 3
            s.p[(x, y)] = r[c]
        return s
    def limb(s, pts, ws, r=None):
        r = r or s.r; best = {}
        for (a, b), (wa, wb) in zip(zip(pts, pts[1:]), zip(ws, ws[1:])):
            dx, dy = b[0] - a[0], b[1] - a[1]; L = max(.01, dx * dx + dy * dy); m = max(wa, wb)
            for y in range(int(min(a[1], b[1]) - m), int(max(a[1], b[1]) + m) + 2):
                for x in range(int(min(a[0], b[0]) - m), int(max(a[0], b[0]) + m) + 2):
                    k = max(0, min(1, ((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / L)); ox, oy = x + .5 - a[0] - dx * k, y + .5 - a[1] - dy * k; R = (wa + (wb - wa) * k) / 2; d = math.hypot(ox, oy)
                    if d <= R and (best.get((x, y)) is None or d / R < best[(x, y)][0]): best[(x, y)] = (d / R, -.8 * ox / R - .45 * oy / R)
        for k, (_, v) in best.items(): s.p[k] = r[0] if v > .62 else r[1] if v > -.3 else r[2] if v > -.72 else r[3]
        return s
    def ln(s, pts, c, on=True):
        """traço; on=True só pinta em cima da própria camada"""
        c = s.r[c] if isinstance(c, int) else hx(c) if isinstance(c, str) else c
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(xb - xa), abs(yb - ya))))
            for i in range(n + 1):
                k = (math.floor(xa + (xb - xa) * i / n + .5), math.floor(ya + (yb - ya) * i / n + .5))
                if not on or k in s.p: s.p[k] = c
        return s
    def dots(s, pts, c):
        c = s.r[c] if isinstance(c, int) else hx(c) if isinstance(c, str) else c
        for x, y in pts: s.p[(math.floor(x + .5), math.floor(y + .5))] = c
        return s
    def ell(s, cx, cy, rx, ry, r=None):
        r = r or s.r
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                u, w = (x + .5 - cx) / rx, (y + .5 - cy) / ry
                if u * u + w * w > 1: continue
                v = -.6 * u - .7 * w; s.p[(x, y)] = r[0] if v > .6 else r[1] if v > -.2 else r[2] if v > -.65 else r[3]
        return s
    def cut(s, f): s.p = {k: v for k, v in s.p.items() if not f(*k)}; return s
    def tint(s, f, r2):
        """troca de rampa onde f(x, y): pontas do cabelo, forros, xadrez"""
        m = dict(zip(s.r[:4], r2[:4])); s.p = {k: m.get(v, v) if f(*k) else v for k, v in s.p.items()}; return s
def curve(P, n=5):
    o = []; m = len(P)
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for j in range(n):
            u = j / n; o.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3) for k in (0, 1)))
    return o
def inside(P):
    q = set(); ys = [p[1] for p in P]
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        yy = y + .5; X = []
        for (xa, ya), (xb, yb) in zip(P, P[1:] + P[:1]):
            if (ya <= yy) != (yb <= yy): X.append(xa + (yy - ya) * (xb - xa) / (yb - ya))
        X.sort()
        for a, b in zip(X[::2], X[1::2]):
            for x in range(math.ceil(a - .5), math.ceil(b - .5)): q.add((x, y))
    return q
class Fig:
    def __init__(s): s.g = {}
    def add(s, L, line=True):
        if line:
            for (x, y) in L.p:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + a, y + b) not in L.p: s.g[(x + a, y + b)] = L.line
        s.g.update(L.p); return s

# ------------------------------------------------------------ rampas
R_ = ramp
MAD = R_("#e8b87c", "#c98d50", "#a06a3a", "#784a2a", "#3c2216"); MADE = R_("#b87c4c", "#8f5a36", "#6c4028", "#4c2c1e", "#241410"); ACO = R_("#f8fbff", "#c8d2e2", "#94a2ba", "#687690", "#2a3248"); FERRO = R_("#8a90a4", "#5c6278", "#434860", "#2f3348", "#161828")
VERM = R_("#ff9c84", "#e4503f", "#b8323a", "#842434", "#3c1020"); LOUCA = R_("#ffffff", "#f2f3f8", "#cfd6e4", "#a4aec6", "#4a5270"); AZUL = R_("#b4e4fa", "#64b4e8", "#3f86c4", "#2c5e98", "#142c50"); VERD = R_("#c8f08c", "#7cc848", "#4c9c3c", "#326e34", "#12301c")
MASSA = R_("#fff2d4", "#f6dcaa", "#e0ba7c", "#bc8f58", "#5c3c24"); PAO = R_("#ffdc98", "#eaa850", "#c47c34", "#925426", "#401e14"); CHOC = R_("#a87454", "#7c4c36", "#5a3428", "#40241e", "#1c0e0e"); CREM = R_("#ffffff", "#fff6e4", "#ecd9bc", "#ccb492", "#685038")
ROSA = R_("#ffe0ec", "#f8a8c8", "#dc789c", "#ac5478", "#4c2038"); AMAR = R_("#fff6b4", "#ffd84c", "#eaa82c", "#b87420", "#523010"); MEL = R_("#ffeaa0", "#f8b83c", "#d88424", "#a45a1c", "#4a240e"); ROXO = R_("#d8c4fc", "#9c78e0", "#7050b4", "#4c3684", "#20143c"); LARJ = R_("#ffd094", "#f89440", "#d06828", "#984820", "#401a10"); CORAL = R_("#ffc4a8", "#f4845c", "#cc583c", "#94382c", "#401414")
ARROZ = R_("#ffffff", "#f8f6ec", "#dcd8c8", "#b4ae9c", "#5c5648"); CARNE = R_("#e8a078", "#b8683e", "#8c4628", "#64301e", "#2a120c"); COCO = R_("#b08058", "#805438", "#5e3a28", "#42281e", "#1c0f0c"); PALHA = R_("#f8e0a4", "#dcb468", "#b48844", "#846030", "#3c2814")
FRUT = [AZUL, VERM, AMAR]
SP = {}
def S(n, w, h, ax=None, ay=None):
    def d(fn):
        F = Fig(); fn(F); im = Image.new("RGBA", (w, h))
        for (x, y), c in F.g.items():
            if 0 <= x < w and 0 <= y < h: im.putpixel((x, y), tuple(c) + (255,))
        SP[n] = (im, w // 2 if ax is None else ax, h - 1 if ay is None else ay); return fn
    return d
def grao(L, n, c, seed=1, box=None):
    """pontinhos espalhados só onde a camada existe"""
    rg = random.Random(seed); K = sorted(k for k in L.p if not box or (box[0] <= k[0] <= box[2] and box[1] <= k[1] <= box[3]))
    for _ in range(min(n, len(K))): L.p[rg.choice(K)] = L.r[c] if isinstance(c, int) else hx(c)
    return L
def flor(F, x, y, r, m=AMAR): F.add(Lay(r).ell(x - 2, y, 1.8, 1.8).ell(x + 2, y, 1.8, 1.8).ell(x, y - 2, 1.8, 1.8).ell(x, y + 2, 1.8, 1.8)); F.add(Lay(m).ell(x, y, 1.2, 1.2), False)
def folha(F, x, y, a=0, k=1, r=VERD):
    c, s = math.cos(a), math.sin(a); P = [(x + u * c * k - v * s * k, y + u * s * k + v * c * k) for u, v in ((0, 0), (3, -3), (8, -2.6), (12, 0), (8, 2.6), (3, 3))]; F.add(Lay(r).poly(P, 1, 1, True).ln([(x + c * k, y + s * k), (x + 10 * c * k, y + 10 * s * k)], 0))
def baga(F, x, y, r, R): F.add(Lay(r).ell(x, y, R, R).dots([(x - R * .4, y - R * .5)], "#ffffff"))
def rodela(F, x, y, r, R, ry=None):
    ry = ry or R; F.add(Lay(r).ell(x, y, R, ry)); I = Lay(r).ell(x, y, R - 1.5, ry - 1.2); I.p = {k: r[0] for k in I.p}
    for i in range(8): a = i * math.pi / 4; I.ln([(x, y), (x + math.cos(a) * (R - 2), y + math.sin(a) * (ry - 1.6))], 1)
    F.add(I, False); F.add(Lay(r).dots([(x, y)], "#ffffff"), False)
def prato(F, cx, cy, R, r=LOUCA, aro=None):
    F.add(Lay(r).ell(cx, cy + 2.4, R, R * .3)); F.add(Lay(r).ell(cx, cy, R, R * .3), False); a = Lay(aro or r).ell(cx, cy, R - 2, R * .3 - 1.4); a.p = {k: (aro or r)[1 if aro else 2] for k in a.p}; F.add(a, False); i = Lay(r).ell(cx, cy, R - 4, R * .3 - 2.6); i.p = {k: r[1] for k in i.p}; F.add(i, False); i = Lay(r).ell(cx + 1, cy + 1, R - 9, R * .3 - 5); i.p = {k: r[0] for k in i.p}; F.add(i, False)
def tigela(F, cx, cy, R, h, r, sopa, aro=None):
    """de frente: boca oval em cy, corpo até cy+h"""
    F.add(Lay(r).poly([(cx - R, cy), (cx - R * .94, cy + h * .45), (cx - R * .55, cy + h * .92), (cx - R * .4, cy + h), (cx + R * .4, cy + h), (cx + R * .55, cy + h * .92), (cx + R * .94, cy + h * .45), (cx + R, cy)], 2, 5, False))
    if aro: F.add(Lay(aro).ln([(cx - R * .9, cy + h * .5), (cx + R * .9, cy + h * .5)], 1), False); F.add(Lay(aro).ln([(cx - R * .86, cy + h * .5 + 1), (cx + R * .86, cy + h * .5 + 1)], 2), False)
    F.add(Lay(r).ell(cx, cy, R, R * .26)); I = Lay(sopa).ell(cx, cy + .6, R - 2, R * .26 - 1.6); I.p = {k: (sopa[1] if k[1] > cy - R * .1 else sopa[2]) for k in I.p}; F.add(I, False); return I
def vapor(F, xs, y):
    for i, x in enumerate(xs):
        for j in range(9): F.g[(round(x + math.sin(j * .9 + i) * 1.6), y - j)] = hx("#ffffff") if j % 3 else hx("#e4ecf4")
def massa(F, cx, cy, rx, ry, r, ov=None): F.add(Lay(r).ell(cx, cy, rx, ry)); return F

# ------------------------------------------------------------ ingredientes inteiros (a âncora é o pé)
@S("fruta0", 44, 44)
def _(F): F.add(Lay(AZUL).ell(22, 25, 16, 15.5)); grao_ = Lay(AZUL); [grao_.dots([(x, y)], 3) for x, y in ((14, 30), (20, 35), (28, 33), (32, 26), (25, 24), (17, 23))]; F.add(grao_, False); F.add(Lay(AZUL).ell(15, 17, 4, 3, R_("#ffffff", "#e4f6ff", "#b4e4fa", "#64b4e8", "#142c50")), False); F.add(Lay(MADE).limb([(23, 11), (25, 5)], (3, 2.4))); folha(F, 24, 9, -.35, 1.1)
@S("fruta1", 44, 46)
def _(F): F.add(Lay(VERM).poly([(22, 12), (32, 8), (39, 15), (38, 27), (31, 38), (22, 43), (13, 38), (6, 27), (5, 15), (12, 8)], 2, 4, True)); F.add(Lay(VERM).ell(13, 17, 4, 4.5, R_("#ffe4d8", "#ffc4b0", "#ff9c84", "#e4503f", "#3c1020")), False); F.add(Lay(MADE).limb([(22, 13), (23, 5)], (3, 2.4))); folha(F, 23, 8, -.25, 1.1)
@S("fruta2", 44, 46)
def _(F): F.add(Lay(AMAR).poly([(22, 9), (30, 12), (36, 22), (36, 32), (30, 41), (14, 41), (8, 32), (8, 22), (14, 12)], 2, 4, True)); L = Lay(AMAR); [L.ln([(x, y), (x + 2, y + 1)], 2, False) for x, y in ((14, 24), (20, 31), (28, 27), (24, 19), (17, 37), (30, 35))]; F.add(L, False); F.add(Lay(MADE).limb([(22, 10), (21, 4)], (3, 2.4))); folha(F, 22, 7, -.2, 1.1)
@S("banana", 58, 40)
def _(F): F.add(Lay(AMAR).poly([(6, 10), (10, 22), (20, 32), (34, 36), (48, 32), (54, 24), (52, 20), (44, 24), (32, 24), (20, 17), (12, 6)], 2, 4, True).ln([(10, 14), (19, 26), (33, 31), (48, 28)], 2)); F.add(Lay(MADE).limb([(8, 8), (6, 3)], (4, 3.4))); F.add(Lay(MADE).dots([(53, 22), (54, 22), (54, 23)], 3), False)
@S("coco", 46, 44)
def _(F):
    L = Lay(COCO).ell(23, 24, 18, 17); rg = random.Random(4)
    for _ in range(46): a = rg.uniform(0, 6.28); q = rg.uniform(3, 16); x, y = 23 + math.cos(a) * q, 24 + math.sin(a) * q; L.ln([(x, y), (x + math.cos(a) * 3.4, y + math.sin(a) * 3)], rg.choice((0, 2, 2, 3)))
    F.add(L); F.add(Lay(COCO).ell(18, 17, 2, 2.2, [COCO[4]] * 5).ell(26, 15, 2, 2.2, [COCO[4]] * 5).ell(23, 22, 2, 2.2, [COCO[4]] * 5), False)
@S("milho", 34, 58)
def _(F):
    L = Lay(AMAR).poly([(17, 3), (24, 10), (27, 24), (26, 42), (8, 42), (7, 24), (10, 10)], 2, 4, True)
    for (x, y) in list(L.p):
        if y % 4 == 3 or (x + (y // 4 % 2) * 2) % 4 == 0: L.p[(x, y)] = AMAR[2 if x < 21 else 3]
    F.add(L); F.add(Lay(VERD).poly([(4, 22), (10, 30), (15, 46), (17, 55), (9, 52), (3, 40)], 1, 2, True).ln([(6, 28), (13, 50)], 0)); F.add(Lay(VERD).poly([(30, 22), (24, 30), (19, 46), (17, 55), (25, 52), (31, 40)], 1, 2, True).ln([(28, 28), (21, 50)], 2))
def erva(n, r):
    @S(n, 46, 46)
    def _(F):
        for a, k in ((-2.5, 1.5), (-.6, 1.5), (-2.1, 1.75), (-1.0, 1.75), (-1.57, 2.0)): folha(F, 23, 36, a, k, r)
        F.add(Lay(PALHA).box if False else Lay(PALHA).poly([(19, 33), (27, 33), (27, 38), (19, 38)], 1, 1).ln([(19, 35), (27, 35)], 2)); F.add(Lay(r).limb([(21, 38), (19, 44)], (2.4, 2)).limb([(25, 38), (27, 44)], (2.4, 2)).limb([(23, 38), (23, 44)], (2.4, 2)))
RUBR = R_("#ffb0a0", "#ee4f58", "#bc3050", "#86203c", "#380c1c"); CELE = R_("#c4f0ff", "#5cb8f4", "#3c88d0", "#2a5ca0", "#102848")
erva("ervaverde", R_("#b4f8c4", "#4cd088", "#2c9c68", "#1e6c50", "#0a3024")); erva("ervarubra", RUBR); erva("ervaceleste", CELE)
OVO = R_("#ffffff", "#f8f4e6", "#dcd4c0", "#b4a890", "#5c5040"); OVV = R_("#c8f4dc", "#84d8ac", "#58b088", "#3c8068", "#143c30")
@S("ovo", 34, 42)
def _(F):
    L = Lay(OVO).poly([(17, 3), (25, 9), (30, 22), (28, 33), (17, 39), (6, 33), (4, 22), (9, 9)], 2, 4, True); m = {}
    for cx, cy, a, b in ((11, 15, 4, 3.4), (23, 20, 4.6, 4), (13, 30, 4.6, 3.4), (25, 32, 3, 3), (19, 8, 2.6, 2)):
        for k in Lay(OVV).ell(cx, cy, a, b).p: 
            if k in L.p: L.p[k] = OVV[1 if L.p[k] in OVO[:2] else 2]
    F.add(L); F.add(Lay(OVO).ell(11, 11, 2, 3, [OVO[0]] * 5), False)
def casca(n, sg):
    @S(n, 34, 30, 17, 15)
    def _(F):
        z = [(4, 14), (8, 10), (12, 15), (16, 10), (20, 15), (25, 10), (30, 14)]; P = [(30, 14), (28, 23), (17, 28), (6, 23)] if sg > 0 else [(30, 14), (26, 4), (17, 0), (8, 4)]
        L = Lay(OVO).poly(z + P, 1, 3); [L.p.__setitem__(k, OVV[1]) for cx, cy in (((12, 21), (24, 19)) if sg > 0 else ((12, 7), (23, 9))) for k in Lay(OVV).ell(cx, cy, 3, 2.4).p if k in L.p]; F.add(L)
casca("casca0", -1); casca("casca1", 1)
@S("leite", 32, 60)
def _(F): F.add(Lay(LOUCA).poly([(10, 12), (22, 12), (23, 20), (28, 27), (28, 56), (4, 56), (4, 27), (9, 20)], 2, 4)); F.add(Lay(AZUL).poly([(9, 5), (23, 5), (23, 12), (9, 12)], 1, 2)); F.add(Lay(AZUL).poly([(4, 34), (28, 34), (28, 48), (4, 48)], 1, 3)); F.add(Lay(LOUCA).ell(16, 41, 4, 4.6, [LOUCA[0]] * 5).poly([(14, 38), (16, 33.6), (18, 38)], 0, 0), False); F.add(Lay(LOUCA).ln([(7, 28), (7, 32)], 0), False)
@S("mel", 40, 48)
def _(F): F.add(Lay(MEL).poly([(5, 16), (35, 16), (37, 28), (34, 44), (6, 44), (3, 28)], 2, 5, False)); F.add(Lay(PALHA).poly([(4, 7), (36, 7), (37, 15), (3, 15)], 1, 3).ln([(6, 11), (34, 11)], 2)); F.add(Lay(CREM).poly([(10, 23), (30, 23), (30, 38), (10, 38)], 0, 1)); F.add(Lay(AMAR).ell(20, 31, 5, 3.6)); F.add(Lay(CHOC).ln([(19, 28), (19, 34)], 4).ln([(22, 28), (22, 34)], 4), False); F.add(Lay(MEL).ln([(7, 20), (7, 34)], 0), False)
@S("farinha", 44, 56)
def _(F): F.add(Lay(CREM).poly([(7, 12), (37, 12), (39, 52), (5, 52)], 2, 5).ln([(12, 18), (10, 46)], 2).ln([(33, 18), (35, 44)], 3)); F.add(Lay(VERM).poly([(6, 5), (38, 5), (39, 13), (5, 13)], 1, 3)); F.add(Lay(AMAR).ell(22, 33, 8, 8)); L = Lay(PAO); [L.limb([(22, 40), (22 + d, 28)], (1.8, 1.8)) for d in (-4, 0, 4)]; F.add(L, False); F.add(Lay(CREM).ell(11, 53, 4, 1.6), False)
@S("arroz", 48, 44)
def _(F): F.add(Lay(PALHA).poly([(6, 18), (42, 18), (44, 32), (38, 41), (10, 41), (4, 32)], 2, 5, True).ln([(8, 28), (40, 28)], 2)); L = Lay(ARROZ).ell(24, 16, 17, 8); grao(L, 46, 2, 3); grao(L, 24, 0, 5); F.add(L); F.add(Lay(VERM).ell(24, 32, 5, 5)); F.add(Lay(ARROZ).ln([(22, 32), (26, 32)], 0).ln([(24, 30), (24, 34)], 0), False)
@S("oleo", 28, 60)
def _(F): F.add(Lay(AMAR).poly([(10, 14), (18, 14), (19, 24), (25, 31), (25, 56), (3, 56), (3, 31), (9, 24)], 2, 4)); F.add(Lay(MADE).poly([(9, 5), (19, 5), (19, 14), (9, 14)], 1, 2)); F.add(Lay(CREM).poly([(6, 37), (22, 37), (22, 50), (6, 50)], 0, 1)); F.add(Lay(AMAR).ell(14, 43.6, 3.4, 4.4)); F.add(Lay(AMAR).ln([(6, 32), (6, 36)], 0), False)
@S("sal", 28, 44)
def _(F): F.add(Lay(LOUCA).poly([(6, 14), (22, 14), (25, 40), (3, 40)], 2, 4)); F.add(Lay(ACO).poly([(6, 6), (9, 3), (19, 3), (22, 6), (22, 14), (6, 14)], 1, 2).dots([(11, 6), (14, 6), (17, 6), (12, 9), (16, 9)], 4)); L = Lay(FERRO); [L.dots([p], 2) for p in ((12, 24), (13, 24), (14, 24), (15, 24), (12, 25), (12, 26), (13, 27), (14, 27), (15, 28), (15, 29), (12, 30), (13, 30), (14, 30), (15, 30))]; F.add(L, False)
@S("tempero", 28, 44)
def _(F): F.add(Lay(VERM).poly([(5, 14), (23, 14), (24, 40), (4, 40)], 2, 4)); F.add(Lay(ACO).poly([(6, 6), (9, 3), (19, 3), (22, 6), (22, 14), (6, 14)], 1, 2).dots([(11, 6), (14, 6), (17, 6), (12, 9), (16, 9)], 4)); F.add(Lay(CREM).poly([(7, 21), (21, 21), (21, 34), (7, 34)], 0, 1)); folha(F, 9, 28, -.2, .9)
# ------------------------------------------------------------ pedaços cortados e enfeites (âncora no meio)
for i, r in enumerate(FRUT + [VERM]): S(f"rod{i}", 20, 14, 10, 7)(lambda F, r=r: rodela(F, 10, 6.6, r, 8, 5))
S("rodbanana", 18, 13, 9, 6)(lambda F: (F.add(Lay(AMAR).ell(9, 6.4, 7, 4.8)), F.add(Lay(CREM).ell(9, 6, 5.4, 3.4).dots([(8, 6), (10, 5), (10, 7)], MEL[2]), False)))
@S("rodmilho", 20, 16, 10, 8)
def _(F):
    F.add(Lay(AMAR).ell(10, 8, 8, 6)); L = Lay(AMAR)
    for i in range(10): a = i * .628; L.ln([(10 + math.cos(a) * 5, 8 + math.sin(a) * 3.6), (10 + math.cos(a) * 7, 8 + math.sin(a) * 5)], 2, False)
    F.add(L, False); F.add(Lay(CREM).ell(10, 8, 3.6, 2.6), False)
for n, r in (("verde", SP and R_("#b4f8c4", "#4cd088", "#2c9c68", "#1e6c50", "#0a3024")), ("rubra", RUBR), ("celeste", CELE)): S(f"pic{n}", 16, 12, 8, 6)(lambda F, r=r: (F.add(Lay(r).poly([(2, 5), (7, 2), (9, 6), (5, 9)], 1, 1)), F.add(Lay(r).poly([(9, 4), (14, 5), (12, 9), (8, 8)], 1, 1))))
@S("lascacoco", 22, 14, 11, 7)
def _(F): F.add(Lay(COCO).poly([(2, 4), (11, 10), (20, 4), (17, 11), (5, 11)], 0, 1)); F.add(Lay(ARROZ).poly([(3, 3), (11, 8), (19, 3), (16, 6), (11, 9), (6, 7)], 1, 1))
@S("enf_hortela", 22, 20, 11, 12)
def _(F): folha(F, 11, 14, -2.5, .85); folha(F, 11, 14, -.6, .85); folha(F, 11, 14, -1.57, .95)
S("enf_cereja", 20, 24, 10, 16)(lambda F: (F.add(Lay(VERD).limb([(10, 13), (13, 6), (16, 3)], (1.6, 1.4, 1.4))), F.add(Lay(VERM).ell(9.6, 16, 5.6, 5.4).dots([(7, 14), (8, 13)], "#ffffff"))))
@S("enf_creme", 26, 22, 13, 15)
def _(F):
    for y, r in ((16, 10), (11, 7.4), (7, 4.6)): F.add(Lay(CREM).ell(13, y, r, r * .46))
    F.add(Lay(CREM).poly([(13, 1), (15, 6), (11, 6)], 0, 1))
S("enf_flor", 18, 18, 9, 9)(lambda F: flor(F, 9, 9, ROSA) or F.add(Lay(ROSA).ell(5.4, 9, 3, 3).ell(12.6, 9, 3, 3).ell(9, 5.4, 3, 3).ell(9, 12.6, 3, 3)) or F.add(Lay(AMAR).ell(9, 9, 2.6, 2.6)))
S("enf_coracao", 18, 17, 9, 9)(lambda F: F.add(Lay(VERM).poly([(9, 5), (12, 2), (16, 3), (16, 8), (9, 15), (2, 8), (2, 3), (6, 2)], 1, 2).dots([(4, 4), (5, 4), (4, 5)], "#ffffff")))
S("enf_estrela", 20, 19, 10, 10)(lambda F: F.add(Lay(AMAR).poly([(10 + (8.4 if i % 2 == 0 else 3.8) * math.sin(i * math.pi / 5), 10 - (8.4 if i % 2 == 0 else 3.8) * math.cos(i * math.pi / 5)) for i in range(10)], 1, 2)))
@S("enf_bandeira", 20, 32, 5, 29)
def _(F): F.add(Lay(MADE).limb([(5, 30), (5, 3)], (2, 2))); F.add(Lay(VERM).poly([(6, 3), (18, 7), (6, 13)], 1, 1).dots([(9, 7), (10, 7), (9, 8), (10, 8)], "#ffffff"))
@S("enf_choco", 22, 14, 11, 8)
def _(F):
    for i, (x, y) in enumerate(((3, 4), (9, 2), (15, 5), (5, 9), (12, 10), (17, 10))): F.add(Lay(CHOC).poly([(x, y), (x + 4, y + (1 if i % 2 else 0)), (x + 4, y + 2.4), (x, y + 2.2)], 1, 1))
@S("enf_granulado", 30, 16, 15, 8)
def _(F):
    rg = random.Random(8)
    for i in range(13): x, y = rg.randint(2, 26), rg.randint(2, 12); r = (ROSA, AZUL, AMAR, VERD, LARJ)[i % 5]; F.add(Lay(r).limb([(x, y), (x + rg.choice((-2, 2)), y + rg.choice((-1, 1)))], (1.6, 1.6)))
S("enf_fruta", 20, 14, 10, 7)(lambda F: rodela(F, 10, 6.6, LARJ, 8, 5))
# ------------------------------------------------------------ utensílios
@S("tabua", 172, 64, 86, 30)
def _(F):
    F.add(Lay(MAD).poly([(8, 10), (164, 10), (170, 54), (2, 54)], 2, 3)); L = Lay(MAD).poly([(2, 54), (170, 54), (170, 60), (2, 60)], 0, 0, r=[MAD[2]] * 2 + [MAD[3]] * 3); F.add(L); g = Lay(MAD)
    for y, a, b in ((18, 20, 90), (25, 60, 150), (33, 14, 70), (41, 88, 160), (47, 24, 110)): g.ln([(a, y), ((a + b) / 2, y + 1), (b, y)], 2, False)
    F.add(g, False); F.add(Lay(MADE).ell(154, 20, 5, 3.4)); F.add(Lay(MADE).ell(154, 21, 3, 1.8, [MADE[4]] * 5), False)
@S("faca", 92, 40, 12, 34)
def _(F): F.add(Lay(ACO).poly([(4, 8), (58, 6), (58, 27), (18, 33), (6, 24)], 1, 0).ln([(8, 24), (20, 30), (57, 25)], 0).ln([(6, 11), (57, 9)], 2)); F.add(Lay(FERRO).poly([(57, 6), (62, 6), (62, 22), (57, 24)], 1, 1)); F.add(Lay(MADE).poly([(62, 7), (86, 8), (89, 12), (87, 18), (62, 18)], 2, 3).dots([(68, 12), (69, 12), (76, 13), (77, 13), (83, 13), (84, 13)], ACO[1]))
def cabo(F, a, b): F.add(Lay(MADE).limb([a, b], (6, 5)).ln([a, b], 0))
@S("colher", 34, 104, 17, 94)
def _(F): F.add(Lay(MAD).limb([(17, 4), (17, 74)], (6, 6.4))); F.add(Lay(MAD).ell(17, 86, 11, 13.6)); F.add(Lay(MAD).ell(17, 86, 7.4, 9.6, [MAD[2], MAD[2], MAD[1], MAD[1], MAD[4]]), False)
@S("fouet", 38, 104, 19, 94)
def _(F):
    F.add(Lay(VERM).limb([(19, 4), (19, 42)], (8, 7))); F.add(Lay(ACO).poly([(15, 42), (23, 42), (23, 48), (15, 48)], 1, 1))
    for w in (12.5, 7.5, 2.4):
        for sg in (-1, 1): F.add(Lay(ACO).limb([(19 + sg * 2, 48), (19 + sg * w, 70), (19 + sg * w * .92, 84), (19 + sg * w * .3, 96), (19, 98)], (1.6,) * 5))
@S("rolo", 176, 34, 88, 17)
def _(F): F.add(Lay(VERM).limb([(6, 17), (30, 17)], (10, 9))); F.add(Lay(VERM).limb([(146, 17), (170, 17)], (9, 10))); L = Lay(MAD).poly([(28, 5), (148, 5), (150, 10), (150, 24), (148, 29), (28, 29), (26, 24), (26, 10)], 3, 0); [L.p.__setitem__(k, MAD[0] if 7 < k[1] < 11 else MAD[1] if k[1] < 20 else MAD[2] if k[1] < 26 else MAD[3]) for k in L.p]; L.ln([(50, 14), (90, 14)], 2).ln([(84, 21), (130, 21)], 3); F.add(L)
def vaso(n, W, Hh, r, R, h, alcas=False):
    """panela e tigela em duas partes: o fundo (borda de trás e o interior) e a frente"""
    cx, cy = W // 2, 26
    @S(n + "_t", W, Hh, cx, cy)
    def _(F):
        if alcas: F.add(Lay(FERRO).poly([(cx - R - 12, cy + 6), (cx - R + 2, cy + 4), (cx - R + 2, cy + 16), (cx - R - 12, cy + 15)], 1, 2)); F.add(Lay(FERRO).poly([(cx + R + 12, cy + 6), (cx + R - 2, cy + 4), (cx + R - 2, cy + 16), (cx + R + 12, cy + 15)], 1, 2))
        F.add(Lay(r).ell(cx, cy, R, R * .3)); I = Lay(r).ell(cx, cy + 1, R - 3, R * .3 - 2.4); I.p = {k: r[3] if k[1] < cy + 2 else r[2] for k in I.p}; F.add(I, False)
    @S(n + "_f", W, Hh, cx, cy)
    def _(F):
        ry = R * .3; b = [(cx - R + i * R / 10, cy + ry * math.sqrt(max(0, 1 - (i / 10 - 1) ** 2))) for i in range(21)]; q = .97 if alcas else .5
        low = [(cx + R, cy), (cx + R * .99, cy + h * .4), (cx + R * (.93 if alcas else .8), cy + h * .8), (cx + R * q * .92, cy + h), (cx - R * q * .92, cy + h), (cx - R * (.93 if alcas else .8), cy + h * .8), (cx - R * .99, cy + h * .4), (cx - R, cy)]
        L = Lay(r).poly(b + low, 0, 0)
        for (x, y) in L.p: u = (x - cx) / R; L.p[(x, y)] = r[0] if -.78 < u < -.62 else r[1] if u < .3 else r[2] if u < .72 else r[3]
        e = Lay(r); 
        for x, y in b: e.dots([(x, y), (x, y + 1)], 0); e.dots([(x, y + 2)], 3)
        F.add(L); F.add(e, False)
vaso("panela", 168, 100, VERM, 62, 58, True); vaso("bacia", 160, 90, AZUL, 66, 52)
@S("frig_t", 212, 84, 80, 34)
def _(F): F.add(Lay(FERRO).limb([(146, 38), (204, 44)], (12, 10))); F.add(Lay(MADE).limb([(164, 40), (204, 44)], (10, 9))); F.add(Lay(FERRO).ell(80, 40, 72, 27)); F.add(Lay(FERRO).ell(80, 34, 72, 27)); I = Lay(FERRO).ell(80, 35, 66, 23); I.p = {k: FERRO[3] if k[1] < 40 else FERRO[2] for k in I.p}; F.add(I, False); F.add(Lay(FERRO).ln([(34, 44), (52, 51)], 1).ln([(100, 53), (118, 48)], 1), False)
for i in range(4):
    @S(f"fogo{i}", 132, 30, 66, 28)
    def _(F, i=i):
        rg = random.Random(i * 7 + 1)
        for j in range(11): x = 8 + j * 11.6; h = 10 + 9 * abs(math.sin(j * 1.3 + i * 1.6)) + rg.random() * 3; F.add(Lay(AZUL).poly([(x - 6, 28), (x - 4, 28 - h * .5), (x, 28 - h), (x + 4, 28 - h * .5), (x + 6, 28)], 0, 1, r=[CELE[0], CELE[1], CELE[2], CELE[2], CELE[4]]), False); F.add(Lay(LARJ).poly([(x - 3.4, 28), (x, 28 - h * .55), (x + 3.4, 28)], 0, 0, r=[AMAR[1]] * 5), False)
@S("boca", 176, 40, 88, 16)
def _(F):
    F.add(Lay(FERRO).poly([(6, 10), (170, 10), (174, 32), (2, 32)], 1, 3)); F.add(Lay(FERRO).ell(88, 19, 52, 9)); F.add(Lay(FERRO).ell(88, 19, 44, 6.6, [FERRO[4]] * 5), False)
    for x in (30, 88, 146): F.add(Lay(FERRO).limb([(x, 6), (x, 26)], (5, 5)))
def forno(n, aceso):
    @S(n, 200, 150, 100, 146)
    def _(F):
        F.add(Lay(VERM).poly([(6, 12), (194, 12), (194, 146), (6, 146)], 3, 5)); F.add(Lay(FERRO).poly([(6, 4), (194, 4), (194, 14), (6, 14)], 1, 2)); F.add(Lay(LOUCA).poly([(14, 20), (186, 20), (186, 36), (14, 36)], 1, 2))
        for x in (28, 50, 150, 172): F.add(Lay(FERRO).ell(x, 28, 6, 6).ln([(x, 23), (x, 28)], "#ffffff"))
        F.add(Lay(VERM).poly([(16, 44), (184, 44), (184, 138), (16, 138)], 2, 3)); F.add(Lay(ACO).limb([(34, 50), (166, 50)], (5, 5))); F.add(Lay(FERRO).poly([(28, 60), (172, 60), (172, 130), (28, 130)], 1, 2)); I = Lay(LARJ).poly([(33, 65), (167, 65), (167, 125), (33, 125)], 0, 0)
        for (x, y) in I.p: q = (y - 65) / 60; I.p[(x, y)] = ((LARJ[3], LARJ[2], LARJ[2], LARJ[1])[int(q * 3.99)] if aceso else (FERRO[4], FERRO[4], FERRO[3], FERRO[3])[int(q * 3.99)])
        F.add(I, False); g = Lay(FERRO)
        for x in range(38, 166, 9): g.ln([(x, 108), (x, 111)], 3 if aceso else 2, False)
        g.ln([(33, 108), (167, 108)], 4, False).ln([(33, 109), (167, 109)], 2, False); F.add(g, False)
forno("forno", 1); forno("forno0", 0)
@S("copo_t", 56, 84, 28, 80)
def _(F): L = Lay(CELE).poly([(6, 6), (50, 6), (44, 80), (12, 80)], 0, 0, r=[hx("#e4f4fc")] * 2 + [hx("#cfe6f4")] * 3); F.add(L)
@S("copo_f", 56, 84, 28, 80)
def _(F):
    F.add(Lay(LOUCA).ln([(11, 12), (16, 74)], 0, False).ln([(12, 12), (17, 74)], 0, False).ln([(45, 12), (41, 70)], 2, False), False); g = Lay(FERRO)
    for a, b in (((5, 5), (11, 81)), ((51, 5), (45, 81)), ((11, 81), (45, 81)), ((5, 5), (51, 5))): g.ln([a, b], INK, False)
    F.add(g, False)
@S("bule", 84, 66, 38, 62)
def _(F): F.add(Lay(CELE).limb([(62, 40), (76, 24)], (9, 6))); F.add(Lay(CELE).limb([(16, 26), (5, 34), (14, 48)], (5, 5, 5))); F.add(Lay(CELE).ell(38, 40, 27, 22)); F.add(Lay(CELE).ell(38, 20, 15, 5)); F.add(Lay(AMAR).ell(38, 13, 3.6, 3.4)); flor(F, 34, 42, LOUCA)
@S("cesta", 120, 40, 60, 36)
def _(F):
    L = Lay(PALHA).poly([(4, 8), (116, 8), (108, 36), (12, 36)], 2, 5)
    for (x, y) in list(L.p):
        if (x // 5 + y // 4) % 2: L.p[(x, y)] = PALHA[2 if x < 80 else 3]
    F.add(L); F.add(Lay(PALHA).poly([(1, 3), (119, 3), (119, 9), (1, 9)], 1, 2))
@S("cone", 40, 50, 20, 6)
def _(F):
    L = Lay(PAO).poly([(4, 5), (36, 5), (21, 48), (19, 48)], 2, 4)
    for (x, y) in list(L.p):
        if (x + y) % 7 == 0 or (x - y) % 7 == 0: L.p[(x, y)] = PAO[2 if x < 24 else 3]
    F.add(L); F.add(Lay(PAO).poly([(2, 2), (38, 2), (38, 8), (2, 8)], 1, 2))
@S("campanula", 132, 78, 66, 72)
def _(F): L = Lay(ACO).poly([(4, 70), (8, 44), (24, 22), (48, 12), (84, 12), (108, 22), (124, 44), (128, 70)], 3, 8, False); L.ln([(20, 46), (32, 30), (46, 22)], 0).ln([(21, 48), (34, 31)], 0); F.add(L); F.add(Lay(ACO).poly([(2, 69), (130, 69), (130, 75), (2, 75)], 1, 2)); F.add(Lay(AMAR).ell(66, 7, 5.4, 5.4))
# ------------------------------------------------------------ o que assa e frita: 0 cru, 1 no ponto, 2 passou
QUEIM = R_("#8a6450", "#5c4038", "#42302e", "#2c2024", "#140c10")
FASES = (MASSA, PAO, QUEIM)
def m_pao(F, r, cx=40, cy=30):
    F.add(Lay(r).ell(cx, cy, 32, 19)); g = Lay(r)
    for d in (-14, 0, 14): g.ln([(cx + d - 5, cy - 9), (cx + d + 5, cy + 5)], 0, False).ln([(cx + d - 4, cy - 9), (cx + d + 6, cy + 5)], 2, False)
    F.add(g, False)
def m_cookie(F, r, cx=40, cy=30):
    for x, y in ((cx - 18, cy + 4), (cx + 18, cy + 4), (cx, cy - 7)):
        F.add(Lay(r).ell(x, y + 1.6, 15, 8.4)); F.add(Lay(r).ell(x, y, 15, 7.6), False); F.add(Lay(LARJ).ell(x, y, 6, 2.8)); F.add(Lay(AMAR).ell(x - 1, y - .6, 2.6, 1.2), False); F.add(Lay(CHOC).ell(x - 9, y - 1, 2, 1.4).ell(x + 9, y + 1, 2, 1.4).ell(x + 5, y - 5, 2, 1.2).ell(x - 5, y + 5, 2, 1.2), False)
def m_bolo(F, r, cx=40, cy=30):
    F.add(Lay(r).poly([(cx - 30, cy - 6), (cx + 30, cy - 6), (cx + 27, cy + 18), (cx - 27, cy + 18)], 2, 5)); F.add(Lay(r).ell(cx, cy - 7, 30, 10))
def m_torta(F, r, cx=40, cy=30):
    F.add(Lay(r).poly([(cx - 34, cy + 1), (cx + 34, cy + 1), (cx + 26, cy + 18), (cx - 26, cy + 18)], 2, 5)); F.add(Lay(r).ell(cx, cy, 34, 12)); F.add(Lay(ROSA).ell(cx, cy, 28, 8.6, R_("#ff9cb0", "#e44868", "#b82c54", "#841e44", "#380c20"))); g = Lay(r)
    for d in (-16, -4, 8, 20): g.limb([(cx + d - 6, cy - 7), (cx + d - 2, cy + 7)], (3, 3)); g.limb([(cx - d - 2, cy + 7), (cx - d + 6, cy - 7)], (3, 3))
    F.add(g)
    for i in range(16): a = i * math.pi / 8; F.add(Lay(r).ell(cx + math.cos(a) * 31, cy + math.sin(a) * 10, 4, 2.8))
def m_galette(F, r, cx=40, cy=30):
    F.add(Lay(r).ell(cx, cy + 3, 33, 13)); F.add(Lay(r).ell(cx, cy, 33, 12.5), False); g = Lay(r).ell(cx, cy, 30, 11); g.p = {k: r[2] if ((k[0] - cx + (k[1] - cy) * 2) % 14 < 2 or (k[0] - cx - (k[1] - cy) * 2) % 14 < 2) else r[1] for k in g.p}; F.add(g, False)
def m_sable(F, r, cx=40, cy=30):
    for x, y in ((cx - 17, cy + 3), (cx + 17, cy + 3), (cx, cy - 8), (cx, cy + 12)):
        P = [(x + math.cos(i * math.pi / 8) * (13 if i % 2 else 15.4), y + math.sin(i * math.pi / 8) * (6.4 if i % 2 else 7.6)) for i in range(16)]; F.add(Lay(r).poly([(a, b + 2) for a, b in P], 0, 3)); F.add(Lay(r).poly(P, 1, 0), False); F.add(Lay(r).ln([(x - 5, y - 2), (x - 5, y - 1)], 3).ln([(x + 5, y - 2), (x + 5, y - 1)], 3).ln([(x - 1, y + 2), (x + 1, y + 2)], 3), False)
def m_malasada(F, r, cx=40, cy=30):
    for x, y in ((cx - 17, cy + 5), (cx + 17, cy + 5), (cx, cy - 8)):
        F.add(Lay(r).ell(x, y, 16, 11)); s = Lay(CREM); rg = random.Random(int(x)); s.dots([(x + rg.uniform(-9, 7), y + rg.uniform(-8, 1)) for _ in range(12)], 0); F.add(s, False)
def m_tempura(F, r, cx=40, cy=30):
    for i, (x, a) in enumerate(((cx - 20, -.3), (cx - 7, -.1), (cx + 7, .1), (cx + 20, .3))):
        L = Lay(r).limb([(x, cy + 13), (x + a * 20, cy - 12)], (12, 9)); rg = random.Random(i)
        for _ in range(7): k = rg.random(); L.ell(x + a * 20 * k + rg.choice((-5, 5)), cy + 13 - 25 * k, 2.6, 2.6)
        F.add(L); folha(F, x + a * 22, cy - 12, -1.57 + a, .7, CELE)
FORMA = dict(pao=m_pao, cookie=m_cookie, bolo=m_bolo, torta=m_torta, galette=m_galette, sable=m_sable, malasada=m_malasada, tempura=m_tempura)
for n, f in FORMA.items():
    for i, r in enumerate(FASES): S(f"m_{n}{i}", 80, 56, 40, 50)(lambda F, f=f, r=r: f(F, r))
@S("bolamassa", 60, 40, 30, 36)
def _(F): F.add(Lay(MASSA).ell(30, 22, 25, 15).ln([(16, 20), (24, 17), (32, 19)], 2))
@S("discomassa", 150, 56, 75, 28)
def _(F): F.add(Lay(MASSA).ell(75, 30, 70, 23)); F.add(Lay(MASSA).ell(75, 27, 70, 22), False); F.add(Lay(MASSA).ln([(40, 22), (60, 18)], 0).ln([(84, 36), (112, 32)], 2), False)
for i in range(3): S(f"gema{i}", 30, 18, 15, 10)(lambda F, i=i: (F.add(Lay(CREM).ell(15, 10, 13, 6.6)), F.add(Lay(LARJ if i else AMAR).ell(14 + i, 8, 5.4, 4).dots([(12 + i, 6), (13 + i, 6)], "#ffffff"))))
# ------------------------------------------------------------ pratos prontos (pé em 84)
def P_(n): return S("p_" + n, 128, 92, 64, 86)
def arrozes(F, I, cx, cy, R, seed=2, c=ARROZ): g = Lay(c); g.p = dict(I.p); grao(g, 60, 0, seed); grao(g, 30, 2, seed + 1); F.add(g, False)
@P_("suco")
def _(F):
    for x, r in ((40, ROXO), (84, CORAL)):
        F.add(Lay(r).poly([(x - 15, 34), (x + 15, 34), (x + 11, 84), (x - 11, 84)], 2, 4)); F.add(Lay(LOUCA).ell(x, 32, 16, 4.6)); F.add(Lay(r).ell(x, 33, 13, 3), False); F.add(Lay(LOUCA).ln([(x - 11, 42), (x - 8, 74)], 0, False), False); F.add(Lay(VERM).limb([(x + 4, 33), (x + 10, 10), (x + 18, 8)], (3.4, 3.4, 3.4))); baga(F, x - 5, 31, r, 5)
    baga(F, 62, 80, AZUL, 5); folha(F, 60, 76, -.8, .7)
@P_("limonada")
def _(F):
    F.add(Lay(AMAR).poly([(40, 26), (88, 26), (82, 84), (46, 84)], 2, 6)); F.add(Lay(LOUCA).ell(64, 25, 25, 6)); F.add(Lay(AMAR).ell(64, 26, 21, 4), False)
    for x, y in ((54, 44), (72, 58), (57, 70)): F.add(Lay(CELE).poly([(x - 6, y - 5), (x + 5, y - 6), (x + 6, y + 5), (x - 5, y + 6)], 1, 1, r=[hx("#ffffff"), hx("#fff8d0"), hx("#ffe88c"), hx("#f0c850")]), False)
    F.add(Lay(LOUCA).ln([(46, 34), (50, 76)], 0, False).ln([(47, 34), (51, 76)], 0, False), False); F.add(Lay(AZUL).limb([(72, 26), (80, 4)], (4, 4))); F.add(Lay(AMAR).ell(42, 22, 12, 12)); I = Lay(AMAR).ell(42, 22, 9.6, 9.6); I.p = {k: AMAR[0] for k in I.p}; [I.ln([(42, 22), (42 + 9 * math.cos(a * .785), 22 + 9 * math.sin(a * .785))], 1) for a in range(8)]; F.add(I, False); folha(F, 60, 22, -1.0, 1, VERD); folha(F, 60, 22, -2.0, .8, VERD)
@P_("malasada")
def _(F): prato(F, 64, 74, 52, AZUL); m_malasada(F, PAO, 64, 56); F.add(Lay(VERD).ell(64, 84, .1, .1)); flor(F, 100, 70, ROSA)
@P_("cookie")
def _(F): prato(F, 64, 74, 50); m_cookie(F, PAO, 64, 70); m_cookie(F, PAO, 64, 58); vapor(F, (52, 66, 78), 42)
@P_("gateau")
def _(F):
    prato(F, 64, 76, 52, LOUCA, ROSA); m_bolo(F, CHOC, 64, 60); F.add(Lay(CREM).ell(64, 53, 28, 8.6)); L = Lay(CREM); [L.limb([(x, 55), (x, 55 + h)], (6, 5)) for x, h in ((42, 10), (52, 16), (63, 11), (75, 17), (86, 9))]; F.add(L); F.add(Lay(CREM).ell(64, 52, 26, 7), False)
    for x in (48, 64, 80): F.add(Lay(CREM).ell(x, 48, 6, 4)); F.add(Lay(CREM).ell(x, 44, 3.6, 3), False); baga(F, x, 39, VERM, 5)
@P_("casquinha")
def _(F):
    F.add(Lay(FERRO).ell(64, 85, 22, 5)); L = Lay(PAO).poly([(46, 46), (82, 46), (66, 86), (62, 86)], 2, 4); [L.p.__setitem__(k, PAO[2 if k[0] < 68 else 3]) for k in list(L.p) if (k[0] + k[1]) % 7 == 0 or (k[0] - k[1]) % 7 == 0]; F.add(L); F.add(Lay(PAO).poly([(43, 42), (85, 42), (84, 49), (44, 49)], 1, 2))
    for y, r, c in ((36, 21, CREM), (26, 16, ROSA), (17, 11, CREM), (9, 6, ROSA)): F.add(Lay(c).ell(64, y, r, r * .42))
    F.add(Lay(ROSA).poly([(64, 0), (67, 6), (61, 6)], 0, 1)); F.add(Lay(PAO).limb([(78, 34), (92, 8)], (6, 6))); baga(F, 48, 28, AZUL, 5)
@P_("galette")
def _(F): prato(F, 64, 76, 52, LOUCA, AZUL); [m_galette(F, PAO, 64, y) for y in (68, 58, 48)]; F.add(Lay(CREM).ell(64, 44, 10, 5)); baga(F, 58, 40, AZUL, 5); baga(F, 69, 40, VERM, 5); folha(F, 66, 38, -.6, .7)
@P_("sable")
def _(F): prato(F, 64, 74, 52, LOUCA, AMAR); m_sable(F, PAO, 64, 68); m_sable(F, PAO, 64, 54); F.add(Lay(MEL).limb([(40, 66), (52, 60), (64, 66), (78, 58), (90, 65)], (2, 2.4, 2, 2.4, 2)))
@P_("split")
def _(F):
    F.add(Lay(AMAR).poly([(8, 44), (20, 58), (64, 64), (108, 58), (120, 44), (112, 46), (64, 52), (16, 46)], 1, 3))
    for x, r in ((36, CREM), (64, CHOC), (92, ROSA)): F.add(Lay(r).ell(x, 44, 17, 16)); baga(F, x, 24, VERM, 5); F.add(Lay(CREM).ell(x, 31, 8, 4.4)); 
    F.add(Lay(CHOC).limb([(24, 40), (31, 34), (38, 41), (46, 35)], (3, 3, 3, 3))); F.add(Lay(ROSA).limb([(80, 40), (88, 35), (96, 41), (104, 36)], (3, 3, 3, 3), R_("#ff9cb0", "#e44868", "#b82c54", "#841e44", "#380c20")))
    F.add(Lay(CELE).poly([(10, 54), (118, 54), (100, 76), (28, 76)], 2, 5)); F.add(Lay(CELE).poly([(48, 76), (80, 76), (86, 85), (42, 85)], 1, 3)); F.add(Lay(LOUCA).ln([(20, 59), (32, 72)], 0, False).ln([(21, 59), (33, 72)], 0, False), False)
def assado(F, cx, cy): F.add(Lay(CARNE).ell(cx, cy, 23, 14)); F.add(Lay(CARNE).ell(cx - 18, cy + 5, 9, 7)); F.add(Lay(CARNE).ell(cx + 18, cy + 5, 9, 7)); F.add(Lay(LOUCA).limb([(cx - 25, cy + 3), (cx - 34, cy - 5)], (4, 5))); F.add(Lay(LOUCA).limb([(cx + 25, cy + 3), (cx + 34, cy - 5)], (4, 5))); F.add(Lay(CARNE).ln([(cx - 12, cy - 8), (cx - 4, cy - 10)], 0), False)
@P_("banquete")
def _(F):
    prato(F, 64, 72, 60); [folha(F, 64 + d, 66, a, 1.1) for d, a in ((-30, 2.8), (-20, 2.4), (30, .3), (20, .7))]; m_bolo(F, PAO, 64, 50); F.add(Lay(CREM).ell(64, 43, 27, 8)); baga(F, 52, 38, VERM, 6); baga(F, 64, 35, AMAR, 6); baga(F, 76, 38, AZUL, 6)
    for x, r in ((22, AMAR), (32, VERM), (98, AZUL), (107, LARJ)): baga(F, x, 68, r, 7)
@P_("d_pao")
def _(F): F.add(Lay(MAD).poly([(8, 70), (120, 70), (124, 82), (4, 82)], 2, 3)); m_pao(F, PAO, 56, 54); F.add(Lay(PAO).ell(98, 60, 13, 14)); F.add(Lay(CREM).ell(98, 60, 10, 11), False); vapor(F, (44, 58, 72), 32); L = Lay(PALHA); [L.limb([(16, 76), (30, 66 - i * 3)], (2, 2)) for i in range(3)]; F.add(L)
@P_("d_risoto")
def _(F): I = tigela(F, 64, 46, 48, 38, AZUL, CREM, LOUCA); arrozes(F, I, 64, 46, 46); [baga(F, x, y, r, 4.4) for x, y, r in ((46, 44, VERM), (62, 49, AZUL), (80, 44, AMAR), (70, 40, VERM))]; folha(F, 58, 42, -.5, .9); vapor(F, (44, 64, 84), 34)
@P_("d_mochi")
def _(F):
    F.add(Lay(MADE).poly([(14, 72), (114, 72), (114, 79), (14, 79)], 1, 2)); F.add(Lay(MADE).poly([(26, 79), (36, 79), (36, 86), (26, 86)], 1, 2)); F.add(Lay(MADE).poly([(92, 79), (102, 79), (102, 86), (92, 86)], 1, 2))
    for x, r in ((34, ROSA), (64, CREM), (94, R_("#e0f8c4", "#acdc88", "#7cb860", "#548c48", "#243c20"))): folha(F, x - 16, 71, -.1, 1.2); F.add(Lay(r).ell(x, 59, 17, 14)); F.add(Lay(r).ell(x - 6, 52, 3.4, 2.4, [hx("#ffffff")] * 5), False)
    flor(F, 64, 46, ROSA)
@P_("d_cha")
def _(F):
    F.add(Lay(LOUCA).ell(64, 80, 48, 8)); F.add(Lay(LOUCA).limb([(96, 44), (112, 48), (108, 62), (92, 66)], (6, 6, 6, 6))); tigela(F, 64, 42, 36, 38, LOUCA, CELE, AZUL); flor(F, 56, 43, LOUCA); folha(F, 66, 43, .1, .8, CELE); vapor(F, (50, 64, 78), 30)
@P_("d_curry")
def _(F):
    prato(F, 64, 70, 58); I = Lay(CORAL).ell(78, 66, 36, 13, R_("#f89c50", "#d8602c", "#ac4024", "#7c2a20", "#341010")); F.add(I); L = Lay(ARROZ).ell(40, 58, 26, 16); grao(L, 46, 2, 7); grao(L, 26, 0, 9); F.add(L)
    for x, y, r in ((74, 62, LARJ), (90, 60, VERD), (98, 68, LARJ), (82, 71, AMAR)): F.add(Lay(r).poly([(x - 5, y - 4), (x + 4, y - 5), (x + 6, y + 2), (x - 3, y + 4)], 1, 2))
    folha(F, 34, 46, -1.2, .8, RUBR); folha(F, 36, 46, -.5, .8, RUBR); vapor(F, (62, 78, 94), 48)
@P_("d_ensopado")
def _(F):
    F.add(Lay(FERRO).limb([(12, 48), (4, 54), (12, 60)], (6, 6, 6))); F.add(Lay(FERRO).limb([(116, 48), (124, 54), (116, 60)], (6, 6, 6))); tigela(F, 64, 42, 50, 44, FERRO, R_("#a4e890", "#58b858", "#3c9048", "#28643c", "#0c2818"), VERM)
    for x, y in ((42, 40), (64, 46), (86, 40)): F.add(Lay(AMAR).ell(x, y, 7, 4.4)); F.add(Lay(CREM).ell(x, y, 3, 1.8), False)
    folha(F, 52, 36, -.4, .9); folha(F, 74, 37, -.2, .8); vapor(F, (44, 64, 84), 30)
@P_("d_tempura")
def _(F): F.add(Lay(MADE).poly([(6, 72), (122, 72), (126, 84), (2, 84)], 2, 3)); F.add(Lay(LOUCA).poly([(20, 64), (92, 60), (98, 75), (14, 77)], 1, 1)); m_tempura(F, PAO, 54, 56); tigela(F, 106, 62, 14, 14, AZUL, CHOC)
@P_("d_torta")
def _(F): prato(F, 64, 76, 54); m_torta(F, PAO, 64, 58); F.add(Lay(AMAR).poly([(64 + (8 if i % 2 == 0 else 3.6) * math.sin(i * math.pi / 5), 52 - (8 if i % 2 == 0 else 3.6) * math.cos(i * math.pi / 5)) for i in range(10)], 1, 2)); vapor(F, (46, 82), 42)
@P_("d_moqueca")
def _(F):
    F.add(Lay(COCO).ell(64, 83, 34, 5)); tigela(F, 64, 40, 52, 42, COCO, R_("#ffd884", "#f8a848", "#dc7c30", "#a85424", "#48200e"), PALHA)
    for x, y, r in ((40, 38, VERM), (90, 39, VERD), (60, 46, VERM), (78, 45, AMAR)): F.add(Lay(r).ell(x, y, 7, 3.8)); F.add(Lay(r).ell(x, y, 3.6, 1.6, [r[3]] * 5), False)
    F.add(Lay(ARROZ).ell(64, 38, 11, 7)); folha(F, 64, 32, -.9, .9); folha(F, 63, 32, -2.0, .8); vapor(F, (44, 84), 28)
@P_("d_banquete")
def _(F):
    prato(F, 64, 72, 62, AMAR, VERM); [folha(F, 64 + d, 66, a, 1.2) for d, a in ((-34, 2.9), (-24, 2.5), (34, .2), (24, .6))]; assado(F, 64, 52); L = Lay(ARROZ).ell(24, 64, 13, 9); grao(L, 20, 2, 3); F.add(L); m = Lay(AMAR).ell(104, 63, 10, 8); F.add(m); [baga(F, x, 70, r, 6) for x, r in ((42, VERM), (64, AZUL), (86, ROXO))]
    F.add(Lay(AMAR).poly([(50, 36), (48, 20), (56, 28), (64, 16), (72, 28), (80, 20), (78, 36)], 1, 2).dots([(64, 31), (65, 31), (64, 32), (65, 32)], VERM[1])); vapor(F, (30, 98), 50)

# ------------------------------------------------------------ fundo: 480 × 270, parede de azulejo, prateleira, janela e balcão
def fundo():
    im = Image.new("RGB", (480, 270)); px = im.load(); C1, C2, C3, C4 = [hx(c) for c in ("#f4e4c0", "#ead4a8", "#d8bc8c", "#fff4d8")]
    for y in range(270):
        for x in range(480):
            if y < 168:
                u, v = x % 24, y % 24; px[x, y] = C3 if u == 23 or v == 23 else C4 if u == 0 or v == 0 else C2 if (x // 24 + y // 24) % 2 else C1
            elif y < 174: px[x, y] = hx("#e8b87c") if y < 170 else hx("#c98d50")
            elif y < 254: px[x, y] = hx("#b87c4c") if (y - 174) % 20 != 19 else hx("#8f5a36")
            elif y < 257: px[x, y] = hx("#6c4028")
            else: px[x, y] = hx("#4c2c1e")
    rg = random.Random(12)
    for _ in range(90):
        x, y, n = rg.randint(0, 470), rg.randint(176, 250), rg.randint(12, 46)
        if (y - 174) % 20 in (18, 19, 0): continue
        c = hx(rg.choice(("#a86e42", "#c88c58", "#a86e42")))
        for i in range(n): 
            if x + i < 480: px[x + i, y] = c
    F = Fig()
    # janela
    F.add(Lay(MAD).poly([(176, 14), (304, 14), (304, 104), (176, 104)], 2, 3)); ceu = Lay(CELE).poly([(182, 20), (298, 20), (298, 98), (182, 98)], 0, 0); ceu.p = {k: hx("#a4dcf8") if k[1] < 46 else hx("#c4ecfc") if k[1] < 64 else hx("#e4f8fc") for k in ceu.p}; F.add(ceu, False)
    for x, y, r in ((206, 40, 9), (217, 36, 11), (229, 41, 8), (268, 52, 8), (278, 48, 9)): F.add(Lay(LOUCA).ell(x, y, r, r * .6, [hx("#ffffff")] * 5), False)
    m = Lay(VERD).ell(210, 104, 44, 26).ell(276, 106, 46, 32); m.cut(lambda x, y: y > 97 or x < 182 or x > 297); F.add(m, False); F.add(Lay(MAD).poly([(237, 18), (243, 18), (243, 100), (237, 100)], 1, 1)); F.add(Lay(MAD).poly([(180, 57), (300, 57), (300, 62), (180, 62)], 1, 1)); F.add(Lay(MAD).poly([(170, 102), (310, 102), (310, 110), (170, 110)], 2, 3))
    for s in (0, 1):
        g = lambda x: 480 - x if s else x; L = Lay(VERM).poly([(g(168), 10), (g(222), 10), (g(210), 34), (g(190), 58), (g(178), 82), (g(168), 84)], 0, 0)
        for k in L.p: L.p[k] = VERM[0] if (k[0] // 6 + k[1] // 6) % 2 == 0 else VERM[1] if (k[0] // 6) % 2 else hx("#ffe4d4")
        F.add(L)
    F.add(Lay(MADE).limb([(162, 9), (318, 9)], (5, 5))); F.add(Lay(COCO).poly([(196, 90), (212, 90), (210, 102), (198, 102)], 1, 2)); [folha(F, 204, 91, a, 1) for a in (-2.4, -1.9, -1.2, -.7)]; F.add(Lay(COCO).poly([(268, 90), (284, 90), (282, 102), (270, 102)], 1, 2)); [flor(F, x, y, ROSA) for x, y in ((270, 84), (277, 79), (284, 85))]
    # prateleiras
    for x0, x1, y in ((18, 148, 58), (18, 148, 112), (332, 462, 58)): F.add(Lay(MAD).poly([(x0, y), (x1, y), (x1, y + 6), (x0, y + 6)], 1, 2)); [F.add(Lay(MADE).poly([(x, y + 6), (x + 6, y + 6), (x, y + 15)], 1, 1)) for x in (x0 + 10, x1 - 18)]
    def pote(x, y, r, w=9, h=22): F.add(Lay(r).poly([(x - w, y - h), (x + w, y - h), (x + w + 1, y), (x - w - 1, y)], 1, 3)); F.add(Lay(MAD).poly([(x - w + 1, y - h - 6), (x + w - 1, y - h - 6), (x + w - 1, y - h), (x - w + 1, y - h)], 1, 1)); F.add(Lay(CREM).poly([(x - w + 3, y - h + 7), (x + w - 3, y - h + 7), (x + w - 3, y - 6), (x - w + 3, y - 6)], 0, 1), False)
    for x, r in ((34, VERM), (58, AMAR), (82, VERD), (106, CELE), (131, LARJ)): pote(x, 58, r)
    for i, y in enumerate((110, 105, 100)): F.add(Lay((AZUL, LOUCA, AZUL)[i]).ell(44, y, 21 - i * 2, 4))
    F.add(Lay(LOUCA).poly([(76, 94), (92, 94), (91, 112), (77, 112)], 1, 3)); F.add(Lay(VERM).poly([(100, 94), (116, 94), (115, 112), (101, 112)], 1, 3)); F.add(Lay(VERM).limb([(116, 98), (122, 102), (116, 108)], (3, 3, 3))); F.add(Lay(COCO).poly([(128, 98), (144, 98), (142, 112), (130, 112)], 1, 2)); [folha(F, 136, 99, a, .9) for a in (-2.5, -1.57, -.6)]
    for x, r in ((346, MEL), (370, ROSA), (394, PAO)): pote(x, 58, r)
    F.add(Lay(PALHA).poly([(410, 42), (456, 42), (452, 58), (414, 58)], 1, 3)); [baga(F, x, y, r, 6) for x, y, r in ((420, 40, VERM), (433, 37, AMAR), (446, 40, AZUL))]
    # utensílios pendurados
    F.add(Lay(FERRO).limb([(336, 82), (462, 82)], (4, 4)))
    for i, x in enumerate((350, 374, 400, 430)):
        F.add(Lay(ACO).limb([(x, 82), (x, 88)], (2, 2)))
        if i == 0: F.add(Lay(MADE).limb([(x, 88), (x, 112)], (4, 4))); F.add(Lay(ACO).ell(x, 118, 8, 7))
        elif i == 1: F.add(Lay(MADE).limb([(x, 88), (x, 108)], (4, 4))); F.add(Lay(ACO).poly([(x - 7, 108), (x + 7, 108), (x + 8, 126), (x - 8, 126)], 1, 2)); F.add(Lay(FERRO).ln([(x - 3, 112), (x - 3, 122)], 3).ln([(x, 112), (x, 122)], 3).ln([(x + 3, 112), (x + 3, 122)], 3), False)
        elif i == 2: F.add(Lay(FERRO).limb([(x, 88), (x, 106)], (4, 4))); F.add(Lay(FERRO).ell(x, 118, 13, 13)); F.add(Lay(FERRO).ell(x, 118, 9, 9, [FERRO[3]] * 5), False)
        else: F.add(Lay(LOUCA).poly([(x - 14, 86), (x + 18, 86), (x + 18, 122), (x - 14, 122)], 1, 2)); L = Lay(AZUL); [L.ln([(x - 13, y), (x + 17, y)], 1, False) for y in (92, 94, 114, 116)]; F.add(L, False)
    for (x, y), c in F.g.items():
        if 0 <= x < 480 and 0 <= y < 270: px[x, y] = tuple(c)
    return im

if __name__ == "__main__":
    if len(sys.argv) > 1:
        z = int(sys.argv[2]) if len(sys.argv) > 2 else 2; q = sys.argv[3] if len(sys.argv) > 3 else ""; L = [(n, v) for n, v in SP.items() if n.startswith(q)]; W = 1400; o = Image.new("RGBA", (W, 2400), hx("#a06a3a") + (255,)); x = y = h = 0
        for n, (im, *_r) in L:
            j = im.resize((im.width * z, im.height * z), 0)
            if x + j.width > W: x, y, h = 0, y + h + 8, 0
            o.alpha_composite(j, (x, y)); x += j.width + 8; h = max(h, j.height)
        o.crop((0, 0, W, y + h)).save(sys.argv[1]); sys.exit()
    W = 768; x = y = h = 0; D = {}; pos = []
    for n, (im, ax, ay) in sorted(SP.items(), key=lambda q: -q[1][0].height):
        if x + im.width > W: x, y, h = 0, y + h + 1, 0
        pos.append((im, x, y)); D[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; h = max(h, im.height)
    o = Image.new("RGBA", (W, y + h)); [o.paste(i, (a, b)) for i, a, b in pos]; d = os.path.join(ROOT, "assets/cozinha"); os.makedirs(d, exist_ok=True)
    o.quantize(256, method=Image.Quantize.FASTOCTREE).save(d + "/cozinha.png", optimize=True) if len(o.getcolors(1 << 20)) <= 256 else o.save(d + "/cozinha.png", optimize=True)
    fundo().save(d + "/fundo.png", optimize=True)
    open(os.path.join(ROOT, "scripts/cozinha-arte-v8.js"), "w").write("/* gerado por scripts/build-cozinha.py: não editar à mão */\nwindow.hhCozinhaArte=" + json.dumps(D, separators=(",", ":")) + ";\n")
    print(len(D), o.size, [os.path.getsize(d + "/" + f) for f in ("cozinha.png", "fundo.png")])
