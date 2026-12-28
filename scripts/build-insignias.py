"""Forma verdadeira das 18 insígnias: relíquias animadas em pixel art.

Gera assets/insignias/<tipo>.webp (animada, 20 quadros em laço) e <tipo>.png (parada, para quem pede menos movimento).
A moeda de mármore é o selo; por baixo dela está a relíquia, com silhueta própria por tipo, o símbolo da moeda aceso
no centro e o elemento saindo em volta. O símbolo vem de SYM, em scripts/badges-v6.js.
Uso: python3 scripts/build-insignias.py [Tipo ...]
"""
import json, math, os, random, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
S, C, N, MS = 112, 56, 20, 80
TAU = 2 * math.pi
Y, X = np.mgrid[0:S, 0:S].astype(float)
INK = "#120a18"


def simbolos():
    src = open(os.path.join(ROOT, "scripts", "badges-v6.js"), encoding="utf8").read()
    return json.loads(re.search(r"const SYM=(\{.*?\});", src, re.S).group(1))


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


class T:
    """tela RGBA de pixels cheios"""
    def __init__(s): s.a = np.zeros((S, S, 4), np.uint8)
    def m(s, mask, c): s.a[mask] = rgb(c) + (255,)
    def p(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < S and 0 <= y < S: s.a[y, x] = rgb(c) + (255,)
    def linha(s, pts, c, w=1):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0))))
            for i in range(n + 1):
                for a in range(w):
                    for b in range(w): s.p(x0 + (x1 - x0) * i / n + a - (w - 1) / 2, y0 + (y1 - y0) * i / n + b - (w - 1) / 2, c)
    def sobre(s, o): k = o.a[..., 3] > 0; s.a[k] = o.a[k]
    def contorno(s, c=INK):
        k = s.a[..., 3] > 0; s.m(nd.binary_dilation(k) & ~k, c)


def poli(pts):
    im = Image.new("1", (S, S)); ImageDraw.Draw(im).polygon([(round(C + x), round(C + y)) for x, y in pts], fill=1); return np.array(im)


def esp(pts): return pts + [(-x, y) for x, y in reversed(pts)]          # espelha a metade direita
def disco(x, y, r): return (X - x) ** 2 + (Y - y) ** 2 <= r * r + .3
def rot(pts, a, x=0, y=0): return [(x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a)) for u, v in pts]


def cinzel(t, m, R, larg=3.2, miolo=None):
    """metal lapidado: chanfro em faces planas pela direção da borda, sem degradê liso. R = 5 tons, do claro ao escuro"""
    if not m.any(): return
    d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; g = nd.gaussian_filter(d, .8); gy, gx = np.gradient(g)
    n = np.hypot(gx, gy) + 1e-6; luz = -(-gx * .62 - gy * .78) / n                    # luz de cima à esquerda
    ch = m & (d <= larg)
    for lim, k in ((-2, 4), (-.55, 3), (-.05, 2), (.42, 1), (.86, 0)): t.m(ch & (luz >= lim), R[k])
    c = miolo or R[2]; t.m(m & (d > larg), c); t.m(m & (d > larg) & ((X - C) * .5 + (Y - C) < -6), R[2]); t.m(m & (d > larg) & (d <= larg + 1), R[4])
    t.m(nd.binary_dilation(m) & ~m & (t.a[..., 3] == 0), INK)


def epx(a):
    """dobra o símbolo sem borrar (Scale2x)"""
    h, w = a.shape; o = np.empty((h * 2, w * 2), a.dtype); q = np.pad(a, 1, constant_values=".")
    for y in range(h):
        for x in range(w):
            e = q[y + 1, x + 1]; u, d, l, r = q[y, x + 1], q[y + 2, x + 1], q[y + 1, x], q[y + 1, x + 2]
            z = [e] * 4
            if u != d and l != r: z = [l if l == u else e, r if u == r else e, l if l == d else e, r if d == r else e]
            o[y * 2, x * 2], o[y * 2, x * 2 + 1], o[y * 2 + 1, x * 2], o[y * 2 + 1, x * 2 + 1] = z
    return o


# ---------------------------------------------------------------- efeitos (tudo em laço de N quadros)
def ciclo(i, k=1, f=0.): return ((i / N) * k + f) % 1


def linguas(t, i, L, cores, balanco=5., seed=1):
    """chamas: cada língua é uma fila de discos que afina; as camadas de cor se fundem num corpo só"""
    r = random.Random(seed); P = [(x, y, h, w, r.random(), r.choice((1, 2))) for x, y, h, w in L]
    for j, c in enumerate(cores):
        k = 1 - j / len(cores) * .82
        for x, y, h, w, f, v in P:
            alt = h * (.78 + .22 * math.sin(TAU * (ciclo(i, v) + f))) * (1 - j * .13)
            n = max(4, int(alt / 1.5))
            for q in range(n + 1):
                u = q / n; b = math.sin(TAU * (ciclo(i, 2) + f) - u * 4.5) * balanco * u ** 1.4
                raio = w * k * (1 - u) ** .8 * (.75 + .5 * math.sin(min(1, u * 2.4) * math.pi * .5))
                if raio > .35: t.m(disco(C + x * (1 - .12 * u) + b, C + y - u * alt + j, raio), c)
        if j == 0: t.contorno(cores[0])


def parts(t, i, n, seed, fn):
    """partículas em laço: fn(t, vida 0-1, sorteio, k)"""
    r = random.Random(seed)
    for k in range(n):
        q = random.Random(r.random()); fn(t, ciclo(i, 1, q.random()), q, k)


def bloco(t, x, y, pts, R, a=0.):
    """pedra ou caco facetado: metade clara, metade escura e contorno"""
    P = rot(pts, a, x - C, y - C); m = poli(P); t.m(nd.binary_dilation(m), INK); t.m(m, R[2])
    t.m(m & ((X - x) * .6 + (Y - y) < -.8), R[1]); t.m(m & ((X - x) * .5 + (Y - y) > 1.6), R[3])
    yy, xx = np.nonzero(m)
    if len(xx): j = np.argmin(xx * .6 + yy); t.p(xx[j] + 1, yy[j], R[0])


def orbita(tras, frente, i, n, rx, ry, fn, v=1, cy=0, inc=0.):
    for k in range(n):
        a = TAU * (ciclo(i, v) + k / n); x, y = math.cos(a) * rx, math.sin(a) * ry
        fn(frente if math.sin(a) >= 0 else tras, C + x * math.cos(inc) - y * math.sin(inc), C + cy + x * math.sin(inc) + y * math.cos(inc), a, k)


def cinta(tras, frente, i, rx, ry, esp_, cores, inc, v=1, falhas=2, cy=0, abre=.55):
    """fita que gira em volta da relíquia, mais grossa na frente"""
    c, s = math.cos(inc), math.sin(inc); u = ((X - C) * c + (Y - C - cy) * s) / rx; w = (-(X - C) * s + (Y - C - cy) * c) / ry
    a = np.arctan2(w, u); d = np.abs(np.hypot(u, w) - 1) * np.hypot(np.cos(a) * rx, np.sin(a) * ry) * .9
    f = ((a / TAU) * falhas - ciclo(i, v)) % 1; g = esp_ * np.sin(np.clip(f / abre, 0, 1) * math.pi) * (.45 + .55 * (np.sin(a) * .5 + .5))
    for t, lado in ((tras, w < 0), (frente, w >= 0)):
        m = lado & (d < g) & (f < abre); t.m(nd.binary_dilation(m) & lado, INK)
        for j, k in enumerate(cores): t.m(m & (d < g * (1 - j / len(cores))), k)


def raio(t, x0, y0, x1, y1, r, cores, gros=3, ramos=2):
    n = 7; P = [(x0, y0)]; dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1
    for k in range(1, n): j = r.uniform(-.17, .17) * L; P.append((x0 + dx * k / n - dy / L * j, y0 + dy * k / n + dx / L * j))
    P.append((x1, y1)); t.linha(P, cores[0], gros); G = []
    for _ in range(ramos):
        k = r.randint(2, n - 2); x, y = P[k]; G.append([(x, y), (x + r.uniform(-9, 9), y + r.uniform(-9, 9)), (x + r.uniform(-15, 15), y + r.uniform(-15, 15))])
    for g in G: t.linha(g, cores[1])
    t.linha(P, cores[1], max(1, gros - 1)); t.linha(P, cores[2])


def estrela(t, x, y, r, c, m="#ffffff"):
    r = int(round(r))
    for d in range(-r, r + 1): t.p(x + d, y, c); t.p(x, y + d, c)
    if r > 2:
        for a in (-1, 1):
            for b in (-1, 1): t.p(x + a, y + b, c)
    t.p(x, y, m)


OURO = ["#fff8d0", "#ffd85a", "#e0a02a", "#9c5c14", "#4e2a08"]
PRATA = ["#ffffff", "#d6e2f0", "#9cb0cc", "#5c6e94", "#2a3454"]
FERRO = ["#c8bcc4", "#847480", "#544654", "#322836", "#1a121e"]
AURO = ["#ffe8d0", "#f0a878", "#c06848", "#7a3428", "#3a1414"]

STAR8 = [(math.sin(k * math.pi / 8) * (38 if k % 4 == 0 else 32 if k % 2 == 0 else 21), -math.cos(k * math.pi / 8) * (38 if k % 4 == 0 else 32 if k % 2 == 0 else 21)) for k in range(16)]
HEX = lambda r, o=0.: [(math.sin(k * math.pi / 3 + o) * r, -math.cos(k * math.pi / 3 + o) * r) for k in range(6)]


# ---------------------------------------------------------------- uma relíquia por tipo: corpo(t, i) e efeito(tras, frente, i)
def normal():
    def ef(b, f, i):
        for k in range(16):
            a = TAU * k / 16 + TAU / 16 * ciclo(i); L = 52 if k % 2 == 0 else 43; m = poli([(math.cos(a - .1) * 18, math.sin(a - .1) * 18), (math.cos(a) * L, math.sin(a) * L), (math.cos(a + .1) * 18, math.sin(a + .1) * 18)]); b.m(m, "#ffe9a0" if k % 2 == 0 else "#d8b860")
        b.contorno("#6a4a1a"); orbita(b, f, i, 4, 46, 13, lambda t, x, y, a, k: estrela(t, x, y, 3 + math.sin(a) * 1.5, "#fff0b8"), inc=-.3)
    return dict(corpo=[(STAR8, ["#ffffff", "#f1ecd4", "#cfc8a4", "#8c8460", "#4c4630"], 3.4), (HEX(23, .52), OURO, 3)], ef=ef)


def fogo():
    chama = esp([(0, -34), (6, -24), (14, -36), (17, -22), (31, -32), (28, -12), (36, -4), (27, 12), (20, 25), (0, 38)])
    def ef(b, f, i):
        linguas(b, i, [(-37, 24, 50, 9), (37, 24, 50, 9), (-30, 4, 48, 10), (30, 4, 48, 10), (-17, -10, 42, 10), (17, -10, 42, 10), (0, -14, 38, 11)], ["#7a1206", "#d83a0c", "#ff8a1c", "#ffc63a", "#fff2a8"])
        linguas(f, i, [(-26, 36, 20, 5), (26, 36, 20, 5), (-13, 45, 15, 4.6), (13, 45, 15, 4.6), (0, 50, 13, 5)], ["#b02a08", "#ff7a18", "#ffc63a", "#fff2a8"], 3, 4)
        def br(t, u, q, k): x = q.uniform(-44, 44); t.p(C + x + math.sin(u * 9 + k) * 4, C + 36 - u * 92, "#fff2a8" if u < .35 else "#ff9a2a" if u < .7 else "#b8300c"); (u < .5 and t.p(C + x + math.sin(u * 9 + k) * 4, C + 37 - u * 92, "#ff7a18"))
        parts(f, i, 16, 3, br)
    return dict(corpo=[(chama, FERRO, 3), (esp([(0, -26), (17, -18), (23, 2), (13, 19), (0, 28)]), OURO, 3)], ef=ef)


def agua():
    concha = esp([(0, -38), (9, -30), (19, -31), (24, -21), (33, -16), (32, -4), (37, 6), (28, 14), (24, 25), (12, 27), (0, 37)])
    def ef(b, f, i):
        a = np.arctan2(Y - C, X - C); d = np.hypot(X - C, Y - C); u = TAU * ciclo(i); on = 43 + 5 * np.abs(np.sin(a * 4 + u / 2 * 2)) ** .6 + 2 * np.sin(a * 9 - u)
        for k, c in ((3, "#0c2c6c"), (2, "#e4f8ff"), (0, "#6cc0ff"), (-3, "#2f7cdc"), (-8, "#1450b0")): b.m(d < on + k - 2, c)
        cinta(b, f, i, 50, 15, 7, ["#1450b0", "#2f8cf0", "#7cc8ff", "#e4f8ff"], -.34, 1, 1, 6, .82)
        def gt(t, u, q, k):
            x = q.uniform(-34, 34); y = 34 - math.sin(u * math.pi) * q.uniform(30, 70) ; xx = C + x * (1 + u * .5)
            t.m(disco(xx, C + y, 2.3), "#0c2c6c"); t.m(disco(xx, C + y, 1.3), "#5ab4ff"); t.p(xx - 1, C + y - 1, "#ffffff")
        parts(f, i, 6, 5, gt); parts(b, i, 6, 8, gt)
    return dict(corpo=[(concha, PRATA, 3.2), (esp([(0, -27), (18, -17), (24, 2), (15, 18), (0, 27)]), ["#d8f6ff", "#6cc0f4", "#2f7ad0", "#184a94", "#0a2250"], 3)], ef=ef)


def eletrico():
    corpo = esp([(0, -40), (7, -26), (22, -30), (19, -16), (39, -18), (25, -2), (35, 8), (20, 12), (17, 28), (7, 22), (0, 40)])
    def ef(b, f, i):
        r = random.Random(i // 2 * 7 + 3); C3 = ["#a05a00", "#ffd21c", "#fffde0"]
        if i % 4 < 3: b.m(disco(C, C, 41 + (i % 2) * 2) & ~disco(C, C, 38 + (i % 2) * 2) & (np.sin(np.arctan2(Y - C, X - C) * 9 + i * 1.3) > .1), "#ffe04a")
        for k in range(5): a = TAU * k / 5 + (i // 2) * .7 + r.uniform(-.3, .3); raio(b, C + math.cos(a) * 20, C + math.sin(a) * 20, C + math.cos(a) * 54, C + math.sin(a) * 54, r, C3, 3)
        if i % 2 == 0 or i % 5 == 1:
            a = r.uniform(0, TAU); raio(f, C + math.cos(a) * 34, C + math.sin(a) * 34, C + math.cos(a + 1.5) * 38, C + math.sin(a + 1.5) * 38, r, C3, 2, 1)
        def fa(t, u, q, k): a = q.uniform(0, TAU); d = 26 + u * 28; (u < .7 and t.linha([(C + math.cos(a) * d, C + math.sin(a) * d), (C + math.cos(a) * (d + 4), C + math.sin(a) * (d + 4))], "#fffde0"))
        parts(f, i, 9, 4, fa)
    return dict(corpo=[(corpo, ["#fffbd0", "#ffe04a", "#e8a010", "#94540a", "#442004"], 3.4), (esp([(0, -25), (18, -10), (18, 10), (0, 25)]), ["#c8d0e8", "#7884ac", "#464e78", "#282c4c", "#14142a"], 3)], ef=ef)


def planta():
    F = [(0, 0), (7, -10), (8, -22), (0, -38), (-8, -22), (-7, -10)]
    corpo = [(rot([(x, y - 4) for x, y in F], TAU * k / 8), ["#e0ffb0", "#8ade5a", "#46a838", "#1f6a2a", "#0c3416"], 3) for k in range(1, 8, 2)] + [(rot(F, TAU * k / 8), ["#f4ffc8", "#b0ec6c", "#5cbc40", "#2a7c30", "#0f3c1a"], 3) for k in range(0, 8, 2)] + [(HEX(22), ["#fff0c0", "#d8a85a", "#9c6a2c", "#5e3a18", "#2c180a"], 3)]
    def folha(t, x, y, a, c=("#c8f48c", "#5cbc40", "#236a2c")):
        m = poli(rot([(-6, 0), (-1, -3.4), (6, 0), (-1, 3.4)], a, x - C, y - C)); t.m(nd.binary_dilation(m), "#0c2c14"); t.m(m, c[1]); m2 = poli(rot([(-6, 0), (-1, -3.4), (6, 0)], a, x - C, y - C)); t.m(m2 & m, c[0]); t.linha([(x - math.cos(a) * 5, y - math.sin(a) * 5), (x + math.cos(a) * 5, y + math.sin(a) * 5)], c[2])
    def ef(b, f, i):
        for s in (-1, 1):                              # cipós que crescem e recolhem
            g = .72 + .28 * math.sin(TAU * ciclo(i)); P = []
            for q in range(26):
                u = q / 25 * g; a = math.pi / 2 - s * u * 3.5; d = 40 + 6 * math.sin(u * 8 + TAU * ciclo(i)); P.append((C + math.cos(a) * d, C + math.sin(a) * d))
            b.linha(P, "#0c2c14", 5); b.linha(P, "#2f8a34", 3); b.linha([(x - 1, y - 1) for x, y in P], "#8ade5a")
            for q in range(4, 25, 5): x, y = P[q]; folha(b, x + (x - C) * .13, y + (y - C) * .13, math.atan2(y - C, x - C) + s * .5)
        orbita(b, f, i, 5, 50, 17, lambda t, x, y, a, k: folha(t, x, y, a * 2 + k), inc=.35)
        parts(f, i, 10, 2, lambda t, u, q, k: (t.p(C + q.uniform(-42, 42) + math.sin(u * 7) * 3, C + 40 - u * 86, "#f8ffb0"), t.p(C + q.uniform(-46, 46), C + 44 - u * 86, "#a8ec6c")))
    return dict(corpo=corpo, ef=ef)


def gelo():
    P = [(0, -12), (5, -20), (3.4, -34), (0, -42), (-3.4, -34), (-5, -20)]; R = ["#ffffff", "#d4f6ff", "#86d4f0", "#3f8cbc", "#1c4a78"]
    corpo = [(rot([(x, y + 4) for x, y in P], TAU * k / 12), R, 2.2) for k in range(1, 12, 2)] + [(rot([(x * 1.35, y) for x, y in P], TAU * k / 6), R, 2.8) for k in range(6)] + [(HEX(23), PRATA, 3)]
    def ef(b, f, i):
        v = .5 + .5 * math.sin(TAU * ciclo(i))         # espinhos de gelo avançam e recuam
        for k in range(12):
            a = TAU * k / 12 + .26; L = 42 + (11 * v if k % 2 else 11 * (1 - v)); m = poli([(math.cos(a - .09) * 26, math.sin(a - .09) * 26), (math.cos(a) * L, math.sin(a) * L), (math.cos(a + .09) * 26, math.sin(a + .09) * 26)]); b.m(nd.binary_dilation(m), "#1c4a78"); b.m(m, "#a8e8fc"); b.linha([(C + math.cos(a) * 26, C + math.sin(a) * 26), (C + math.cos(a) * (L - 2), C + math.sin(a) * (L - 2))], "#ffffff")
        def fl(t, u, q, k):
            x, y = C + q.uniform(-48, 48) + math.sin(u * 6 + k) * 5, C - 52 + u * 104
            if k % 2: estrela(t, x, y, 2, "#c8f4ff")
            else: t.p(x, y, "#ffffff"); t.p(x + 1, y, "#c8f4ff")
        parts(f, i, 8, 3, fl); parts(b, i, 10, 9, fl); cinta(b, f, i, 50, 12, 2.6, ["#5ab8dc", "#d8f8ff", "#ffffff"], .15, 1, 3, 8, .5)
    return dict(corpo=corpo, ef=ef)


def lutador():
    corpo = esp([(0, -30), (12, -38), (18, -28), (34, -28), (30, -12), (38, 0), (30, 12), (34, 28), (18, 28), (12, 38), (0, 30)])
    def ef(b, f, i):
        for k in range(3):                             # ondas de impacto
            u = ciclo(i, 1, k / 3); r = 24 + u * 31; g = 4.2 * (1 - u) + .6; d = np.hypot(X - C, Y - C); a = np.arctan2(Y - C, X - C); q = np.abs(d - r - 2.4 * np.sign(np.sin(a * 10 + k))) 
            b.m(q < g + 1, "#4a0a0a"); b.m(q < g, "#d8301c"); b.m(q < g * .5, "#ffb04a")
        linguas(b, i, [(-37, 12, 40, 7), (37, 12, 40, 7), (-25, -8, 38, 8), (25, -8, 38, 8), (-10, -20, 32, 7), (10, -20, 32, 7)], ["#6a0c0c", "#c8281c", "#ff7a3a", "#ffe08a"], 1.4, 6)
        def li(t, u, q, k):
            a = q.uniform(0, TAU); d = 34 + u * 22
            if u < .6: t.linha([(C + math.cos(a) * d, C + math.sin(a) * d), (C + math.cos(a) * (d + 7 - u * 6), C + math.sin(a) * (d + 7 - u * 6))], "#fff0c0")
        parts(f, i, 10, 7, li)
    return dict(corpo=[(corpo, ["#ffd0b0", "#e85a3c", "#a82420", "#620f14", "#2c060a"], 3.6), (HEX(25, .52), OURO, 3.2)], ef=ef)


def veneno():
    corpo = esp([(0, -40), (6, -28), (16, -27), (19, -18), (30, -18), (34, -6), (30, 4), (35, 14), (28, 25), (17, 23), (12, 33), (0, 28)])
    def bolha(t, x, y, r):
        t.m(disco(x, y, r + 1), "#2c0a38"); t.m(disco(x, y, r), "#8c34a8"); t.m(disco(x - r * .15, y - r * .2, r * .7), "#c868e0"); t.p(x - r * .4, y - r * .45, "#ffffff")
    def ef(b, f, i):
        for k in range(9):                             # névoa tóxica
            a = TAU * k / 9 + TAU / 9 * ciclo(i); r = 11 + 2.4 * math.sin(TAU * ciclo(i, 2) + k * 2); x, y = C + math.cos(a) * 37, C + math.sin(a) * 33 + 4; b.m(disco(x, y, r + 1), "#2c0a38")
        for k in range(9):
            a = TAU * k / 9 + TAU / 9 * ciclo(i); r = 11 + 2.4 * math.sin(TAU * ciclo(i, 2) + k * 2); x, y = C + math.cos(a) * 37, C + math.sin(a) * 33 + 4; b.m(disco(x, y, r), "#5c1c78"); b.m(disco(x - 2, y - 3, r * .62), "#8430a4")
        def bo(t, u, q, k): r = q.uniform(1.6, 4.4) * min(1, u * 4); x = C + q.uniform(-42, 42) + math.sin(u * 8 + k) * 3; y = C + 36 - u * 84; (bolha(t, x, y, r) if u < .9 else [t.p(x + math.cos(z) * 5, y + math.sin(z) * 5, "#e8a0f8") for z in (0, 1.2, 2.5, 3.8, 5)])
        parts(b, i, 6, 3, bo); parts(f, i, 7, 5, bo)
        for k, x in enumerate((-17, -3, 14)):          # pingos que escorrem
            u = ciclo(i, 1, k * .37); y = C + 27 + (u * u) * 26; L = 5 + 6 * min(1, u * 2); f.linha([(C + x, C + 25), (C + x, C + 25 + L * (1 - u * .4))], "#2c0a38", 5); f.linha([(C + x, C + 24), (C + x, C + 24 + L * (1 - u * .4))], "#98d82c", 3)
            if u > .35: f.m(disco(C + x, y, 3), "#1c3408"); f.m(disco(C + x, y, 2), "#98d82c"); f.p(C + x - 1, y - 1, "#f0ffb0")
    return dict(corpo=[(corpo, ["#f8d0ff", "#c06cd8", "#7c2f98", "#481660", "#200830"], 3.4), (esp([(0, -26), (16, -14), (22, 4), (13, 18), (0, 23)]), ["#f4ffb8", "#b4e44c", "#6c9c1c", "#3c5c10", "#1a2c08"], 3)], ef=ef)


PED = [(-5, -2), (-1, -5), (4, -4), (6, 1), (2, 5), (-4, 4)]


def terra():
    corpo = esp([(0, -38), (10, -38), (10, -28), (21, -28), (21, -17), (32, -17), (32, 8), (23, 8), (23, 20), (12, 20), (12, 31), (0, 38)]); R = ["#fff0c0", "#e4bc74", "#b0803c", "#6e4a20", "#34200c"]
    def ef(b, f, i):
        for k, (rx, ry, cy, g) in enumerate(((52, 10, 34, 7), (44, 9, 20, 6), (50, 11, -22, 5))): cinta(b, f if k == 0 else b, i, rx, ry, g, ["#8a5a24", "#c8964c", "#f0d090"], (-.08, .1, -.14)[k], 1, 2 + k % 2, cy, .7)
        orbita(b, f, i, 5, 49, 15, lambda t, x, y, a, k: bloco(t, x, y + math.sin(a * 2 + k) * 4, [(u * (.8 + k % 3 * .25), v * (.8 + k % 3 * .25)) for u, v in PED], R, a + k), inc=-.2)
        parts(f, i, 16, 4, lambda t, u, q, k: t.p(C - 54 + ((q.random() + u) % 1) * 108, C + q.uniform(8, 46) + math.sin(u * 9) * 3, ("#f0d090", "#c8964c")[k % 2]))
    return dict(corpo=[(corpo, R, 3.4), (poli_d(27), AURO, 3.2)], ef=ef)


def poli_d(r): return [(0, -r), (r, 0), (0, r), (-r, 0)]


def voador():
    corpo = esp([(0, -34), (10, -26), (20, -24), (22, -8), (18, 12), (9, 26), (0, 38)]); R = ["#ffffff", "#e8e4ff", "#b4acec", "#7468bc", "#362c6c"]
    def asa(t, i, s):
        b = math.sin(TAU * ciclo(i)) * .3
        for n, L0, w, tom in ((7, 45, 4.2, 1), (6, 33, 3.8, 0), (4, 21, 3.4, 1)):
            for k in reversed(range(n)):
                q = k / n; a = -1.05 + q * 1.75 - b * (1 - q * .6); L = L0 * (1 - .42 * q ** 1.3); x0, y0 = 12 + q * 2, -10 + q * 22
                P = [(x0, y0 - w * .6), (x0 + math.cos(a - .09) * L * .55, y0 + math.sin(a - .09) * L * .55 - w * .4), (x0 + math.cos(a - .06) * L * .9, y0 + math.sin(a - .06) * L * .9), (x0 + math.cos(a + .04) * L, y0 + math.sin(a + .04) * L), (x0 + math.cos(a + .17) * L * .82, y0 + math.sin(a + .17) * L * .82), (x0 + math.cos(a + .2) * L * .45, y0 + math.sin(a + .2) * L * .45), (x0, y0 + w)]
                m = poli([(s * x, y) for x, y in P]); t.m(nd.binary_dilation(m), "#2a2258"); t.m(m, R[tom]); mm = poli([(s * x, y) for x, y in P[3:] + [P[0]]]); t.m(mm & m, R[tom + 1])
    def ef(b, f, i):
        cinta(b, b, i, 52, 20, 2.4, ["#8c80dc", "#e8e4ff"], .3, 1, 3, 4, .6); asa(b, i, 1); asa(b, i, -1)
        def pe(t, u, q, k):
            x, y = C + q.uniform(-46, 46) + math.sin(u * 7 + k) * 7, C - 30 + u * 80; a = math.sin(u * 7 + k) * .8; m = poli(rot([(-5, 0), (0, -2), (6, 0), (0, 2)], a, x - C, y - C)); t.m(nd.binary_dilation(m), "#4a3f90"); t.m(m, "#ffffff"); t.linha([(x - 4, y), (x + 3, y + math.sin(a) * 3)], "#b4acec")
        parts(f, i, 4, 6, pe); cinta(b, f, i, 47, 11, 2.2, ["#a89cf0", "#ffffff"], -.25, 1, 2, 22, .5)
    return dict(corpo=[(corpo, OURO, 3.2), (esp([(0, -24), (15, -15), (16, 2), (8, 18), (0, 26)]), ["#eef4ff", "#a8b8ff", "#6c78dc", "#3c4494", "#1c1f50"], 2.8)], ef=ef)


def psiquico():
    corpo = esp([(0, -42), (9, -24), (26, -19), (34, 0), (26, 19), (9, 24), (0, 42)])
    def ef(b, f, i):
        for k, (r, inc) in enumerate(((50, .5), (50, -.5), (46, 1.57))): cinta(b, f, i, r, 14, 3, ["#8c1450", "#ff5c9c", "#ffd4e8"], inc, 1 if k % 2 else 2, 1, 0, .86)
        for k in range(2):
            u = ciclo(i, 1, k / 2); r = 53 - u * 30; d = np.abs(np.hypot(X - C, Y - C) - r); b.m((d < 1) & ((X + Y) % 2 == 0), "#ff8cc0")
        orbita(b, f, i, 6, 44, 44, lambda t, x, y, a, k: bloco(t, x, y, [(0, -6), (3.6, 0), (0, 6), (-3.6, 0)], ["#ffffff", "#ffc4e0", "#f0589c", "#8c1450"], a + 1.57))
    return dict(corpo=[(corpo, ["#ffe4f4", "#f890c0", "#c83c84", "#741a50", "#340a28"], 3.4), (HEX(24), OURO, 3)], ef=ef)


def inseto():
    corpo = esp([(0, -30), (8, -36), (13, -42), (15, -32), (24, -26), (30, -8), (29, 10), (20, 26), (8, 35), (0, 38)])
    def ef(b, f, i):
        v = .62 + .38 * abs(math.cos(TAU * ciclo(i, 2)))    # quatro asas translúcidas que batem
        for s in (-1, 1):
            for (P, cor) in (([(10, -10), (30, -44), (48, -40), (52, -24), (38, -6)], ("#e4ffa0", "#8cc43c")), ([(10, 2), (38, 4), (46, 18), (36, 36), (22, 30)], ("#ccf078", "#6c9c2c"))):
                Q = [(s * (10 + (x - 10) * v), y - (1 - v) * 6) for x, y in P]; m = poli(Q); b.m(nd.binary_dilation(m, iterations=2), "#1c2c08"); b.m(m, cor[1]); b.m(m & ((X + Y) % 2 == 0), cor[0])
                for q in (1, 2, 3): b.linha([(C + Q[0][0], C + Q[0][1]), (C + Q[q][0], C + Q[q][1])], "#f8ffd8")
        def va(t, u, q, k):
            a = q.uniform(0, TAU) + u * TAU * (1 if k % 2 else -1); r = q.uniform(34, 50); x, y = C + math.cos(a) * r, C + math.sin(a * 2 + k) * 14 + math.sin(a) * r * .7
            if math.sin(u * 25) > -.3: t.m(disco(x, y, 2), "#7a9c10"); t.m(disco(x, y, 1), "#f4ff8c"); t.p(x, y, "#ffffff")
        parts(f, i, 6, 3, va); parts(b, i, 5, 6, va)
    return dict(corpo=[(corpo, ["#f4ffb8", "#b4d83c", "#6c941c", "#3c5810", "#1a2a08"], 3.4), (HEX(23), OURO, 3), ], ef=ef)


def pedra():
    corpo = [(-8, -39), (9, -36), (24, -30), (36, -14), (34, 6), (38, 16), (22, 30), (6, 38), (-14, 34), (-30, 26), (-35, 8), (-37, -12), (-24, -28)]; R = ["#f4e8c4", "#c4b080", "#8c7850", "#544430", "#281e18"]
    def ef(b, f, i):
        orbita(b, f, i, 7, 47, 20, lambda t, x, y, a, k: bloco(t, x, y + math.sin(TAU * ciclo(i) + k * 2) * 3, [(u * (.9 + (k * 5 % 4) * .28), v * (.9 + (k * 5 % 4) * .28)) for u, v in PED], R, k * 1.3 + math.sin(a) * .5), inc=.22)
        def po(t, u, q, k): x = C + q.uniform(-44, 44); y = C + 34 + u * 18; r = 3 * math.sin(u * math.pi); (r > .6 and (t.m(disco(x, y, r + 1), "#5a4a38"), t.m(disco(x, y, r), "#a89470")))
        parts(b, i, 9, 2, po)
        def la(t, u, q, k): x = q.uniform(-40, 40); y = C + 40 - math.sin(u * math.pi) * q.uniform(24, 70); bloco(t, C + x * (1 + u * .3), y, [(a * .42, c * .42) for a, c in PED], R, u * 6)
        parts(f, i, 5, 8, la)
        g = .5 + .5 * math.sin(TAU * ciclo(i)); cor = "#ffb84a" if g > .66 else "#e07a1c" if g > .33 else "#9c4410"
        for P in ([(-34, -8), (-28, -10), (-25, -4)], [(26, -24), (24, -16), (28, -11)], [(30, 14), (25, 15), (23, 22)], [(-20, 27), (-18, 21), (-23, 17)], [(2, 35), (4, 29)]): f.linha([(C + x, C + y) for x, y in P], cor)
    return dict(corpo=[(corpo, R, 4.2), (HEX(25, .52), ["#ffe8b0", "#e8a850", "#a8682c", "#643814", "#2c1608"], 3.2)], ef=ef)


def fantasma():
    corpo = esp([(0, -42), (4, -32), (18, -30), (26, -20), (24, -8), (30, 4), (26, 16), (29, 32), (18, 24), (13, 36), (5, 26), (0, 38)]); G = ["#24104a", "#4c2c94", "#7c5ce0", "#b8a4ff", "#f0ecff"]
    def ef(b, f, i):
        linguas(b, i, [(-34, 34, 58, 10), (34, 34, 58, 10), (-25, 8, 54, 11), (25, 8, 54, 11), (-10, -14, 38, 10), (11, -14, 38, 10)], G, 9, 2)
        def fv(t, x, y, a, k):
            q = T(); 
            for j, c in enumerate(G):
                w = 4.6 * (1 - j * .19)
                for z in range(9): q.m(disco(x - math.cos(a + 1.57) * z * 1.5, y - z * 1.1 + math.sin(TAU * ciclo(i, 2) + z * .5 + k) * z * .22, max(.4, w * (1 - z / 9))), c)
            q.contorno(); t.sobre(q)
        orbita(b, f, i, 4, 47, 15, fv, cy=4, inc=-.25)
    return dict(corpo=[(corpo, ["#d8d0f0", "#8c80b4", "#584c80", "#342a54", "#181028"], 3.2), (esp([(0, -26), (15, -18), (20, 0), (13, 17), (0, 26)]), ["#e8dcff", "#a888f0", "#6c48bc", "#40267c", "#1e1044"], 3)], ef=ef)


def dragao():
    corpo = esp([(0, -30), (10, -28), (22, -44), (23, -27), (37, -30), (31, -12), (40, -4), (29, 6), (30, 20), (19, 20), (14, 31), (0, 42)]); R = ["#e0d4ff", "#9c78f4", "#5c38c8", "#341c80", "#180a40"]
    def ef(b, f, i):
        ab = math.sin(TAU * ciclo(i)) * 4                 # asas de membrana
        for s in (-1, 1):
            D = [(12, -10), (26, -34 - ab), (40, -52 - ab), (43, -34 - ab * .6), (53, -24 + ab * .3), (45, -13), (51, 3 + ab * .5), (40, 5), (38, 21 + ab * .3), (27, 14)]; m = poli([(s * x, y) for x, y in D]); b.m(nd.binary_dilation(m, iterations=2), "#140830"); b.m(m, "#4020a0"); b.m(m & (np.hypot(X - C, Y - C) > 44), "#5c34cc"); b.m(m & (np.hypot(X - C, Y - C) < 34), "#2c1478")
            for q in (8, 6, 4): b.linha([(C + s * 14, C - 6), (C + s * D[q][0], C + D[q][1])], "#9c84f0")
            b.linha([(C + s * 13, C - 8), (C + s * D[1][0], C + D[1][1]), (C + s * D[2][0], C + D[2][1])], "#c8b4ff", 2)
        cinta(b, f, i, 47, 14, 5, ["#1c4cc8", "#3c9cff", "#a4ecff", "#ffffff"], -.42, 1, 1, 6, .8); cinta(b, f, i, 47, 14, 5, ["#7018a0", "#d048f0", "#ffb4ff", "#ffffff"], .42, 1, 1, 6, .8)
        parts(f, i, 12, 5, lambda t, u, q, k: (lambda a, d: t.p(C + math.cos(a) * d, C + math.sin(a) * d, ("#a4ecff", "#ffb4ff", "#ffffff")[k % 3]))(q.uniform(0, TAU) + u, 52 - u * 26))
    return dict(corpo=[(corpo, R, 3.4), (esp([(0, -24), (19, -12), (17, 10), (0, 28)]), OURO, 3.2)], ef=ef)


def sombrio():
    lua = esp([(0, -28), (12, -24), (22, -40), (27, -22), (38, -18), (34, 0), (38, 18), (25, 22), (18, 38), (8, 28), (0, 42)])
    def ef(b, f, i):
        d = np.hypot(X - C, Y - C); a = np.arctan2(Y - C, X - C); u = TAU * ciclo(i)   # coroa de eclipse
        L = 41 + 5 * np.sin(a * 7 + u) + 4 * np.sin(a * 4 - u) + 3 * np.sin(a * 11 + 2 * u)
        for k, c in ((8, "#1c0c24"), (4, "#4c1838"), (0, "#a82c3c"), (-4, "#e8744c")): b.m(d < L + k, c)
        b.m(d < 35, "#0a0610")
        def fu(t, u, q, k):
            a = q.uniform(0, TAU); r = 30 + u * 24; x, y = C + math.cos(a + u) * r, C + math.sin(a + u) * r - u * 8; g = (1 - u) * 5.5
            if g > .8: t.m(disco(x, y, g + 1), "#0a0610"); t.m(disco(x, y, g), "#2c1830"); t.m(disco(x - 1, y - 1, g * .5), "#48284c")
        parts(b, i, 10, 4, fu); parts(f, i, 6, 11, fu)
        cinta(b, f, i, 51, 9, 2.6, ["#a82c3c", "#ffb08c"], -.18, 1, 2, 24, .5)
    return dict(corpo=[(lua, ["#b8a8b4", "#6c5a6c", "#40323f", "#241a26", "#100a14"], 3.4), (poli_c(24), ["#ffd8b8", "#e07858", "#983038", "#541824", "#240a12"], 3)], ef=ef)


def poli_c(r, n=20): return [(math.cos(TAU * k / n) * r, math.sin(TAU * k / n) * r) for k in range(n)]


def aco():
    def eng(r, n, h, a=0.): return [p for k in range(n) for p in ((math.cos(TAU * (k + o) / n + a) * (r + e), math.sin(TAU * (k + o) / n + a) * (r + e)) for o, e in ((-.27, 0), (-.18, h), (.18, h), (.27, 0)))]
    R = ["#ffffff", "#d0d8e8", "#94a0bc", "#545e80", "#262c46"]
    def ef(b, f, i):
        cinzel(b, poli(eng(45, 16, 7, TAU / 16 * ciclo(i))), ["#c4ccd8", "#8c96ac", "#5c6680", "#383f58", "#1c2034"], 3); b.a[disco(C, C, 38)] = 0; b.m(disco(C, C, 38) & ~disco(C, C, 36.5), INK)
        for x, y, s in ((-39, -37, 1), (39, 37, -1)): q = T(); P = [(u + x, v + y) for u, v in eng(9, 8, 4, s * TAU / 8 * ciclo(i))]; cinzel(q, poli(P), OURO, 2); q.m(disco(C + x, C + y, 3), INK); f.sobre(q)
        def fa(t, u, q, k):
            s = 1 if k % 2 else -1; x = C - s * 30 + s * -u * q.uniform(8, 24); y = C - s * 28 + (u * u * 44 - u * q.uniform(6, 30))
            if u < .8: t.linha([(x, y), (x + s * 3, y - 2)], "#fff4b0" if u < .4 else "#ff9c2c"); t.p(x, y, "#ffffff")
        parts(f, i, 14, 6, fa)
    return dict(corpo=[(eng(30, 8, 8, TAU / 16), R, 3.6), (HEX(24, .52), ["#e8f0ff", "#a0b4dc", "#5c74a8", "#344470", "#181f3c"], 3.2)], ef=ef, brilho=1)


def fada():
    P = [(0, -10), (13, -22), (9, -35), (0, -41), (-9, -35), (-13, -22)]; R = ["#ffffff", "#ffd8ec", "#f49cc8", "#c05490", "#642450"]
    corpo = [(rot([(x * .8, y + 6) for x, y in P], TAU * k / 10), ["#fff4fa", "#f8b4dc", "#d06ca8", "#8c3470", "#481640"], 2.8) for k in range(1, 10, 2)] + [(rot(P, TAU * k / 5), R, 3) for k in range(5)] + [(poli_c(22), OURO, 3)]
    def pet(t, x, y, a):
        m = poli(rot([(-5, 0), (-1, -3.4), (4, -2.4), (5, 1), (0, 3)], a, x - C, y - C)); t.m(nd.binary_dilation(m), "#7c2c60"); t.m(m, "#ffb4d8"); t.m(m & ((X - x) + (Y - y) < 0), "#ffe8f4")
    def ef(b, f, i):
        cinta(b, f, i, 50, 15, 5, ["#d8488c", "#ff9cc8", "#ffe4f0", "#ffffff"], .4, 1, 2, 0, .7); cinta(b, f, i, 48, 14, 4, ["#6c78dc", "#a8c0ff", "#f0f4ff"], -.45, 1, 2, 2, .6)
        def po(t, u, q, k): x, y = C + q.uniform(-48, 48) + math.sin(u * 6 + k) * 5, C - 50 + u * 98; pet(t, x, y, u * 7 + k)
        parts(b, i, 5, 3, po); parts(f, i, 4, 7, po)
        for k in range(7): a = k * 2.4; r = 44 + (k % 3) * 4; z = math.sin(TAU * ciclo(i) + k * 1.7); (z > 0 and estrela(f if k % 2 else b, C + math.cos(a) * r, C + math.sin(a) * r, 1 + z * 3.4, "#fff4b8"))
    return dict(corpo=corpo, ef=ef)


def curva(P, w):
    q = T(); q.linha([(C + x, C + y) for x, y in P], "#ffffff", w); return q.a[..., 3] > 0


# símbolos que não aguentam a ampliação da moeda: desenhados aqui, em partes separadas por contorno
DESENHO = {
    "Fighting": lambda: [poli([(-13, -9), (-11, -12), (-8, -12), (-7, -9), (-7, 0), (-13, 0)]), poli([(-6, -10), (-4, -13), (-1, -13), (0, -10), (0, 0), (-6, 0)]), poli([(1, -10), (3, -13), (6, -12), (7, -9), (7, 0), (1, 0)]), poli([(8, -7), (10, -10), (13, -8), (13, 1), (8, 1)]), poli([(-13, 2), (4, 2), (8, 4), (7, 8), (2, 9), (-13, 7)]), poli([(-10, 10), (3, 11), (10, 9), (13, 3), (13, 9), (8, 14), (-8, 14)])],
    "Ghost": lambda: [poli([(2, -15), (3, -8), (9, -3), (12, 4), (9, 11), (1, 14), (-7, 12), (-12, 5), (-10, -2), (-6, 3), (-4, -4), (-1, -8)]) & ~poli([(1, -1), (5, 4), (4, 9), (0, 11), (-4, 9), (-4, 5), (-1, 5)]), poli([(1, 2), (3, 5), (2, 8), (0, 9), (-2, 8), (-1, 6)])],
    "Dragon": lambda: [poli([(x - 1, y - 13), (x + 4, y - 11), (x + 5, y - 1), (x + 1, y + 13), (x, y), (x - 2, y - 6)]) for x, y in ((-10, 1), (-1, 0), (8, 1))],
    "Dark": lambda: [disco(C - 1, C, 13) & ~disco(C + 6, C - 4, 10.5)],
    "Flying": lambda: [poli([(-13, 4), (-6, -8), (4, -13), (15, -13), (9, -7), (-2, -2), (-8, 5)]), poli([(-10, 7), (-1, 0), (12, -5), (7, 1), (-1, 6), (-7, 9)]), poli([(-8, 11), (0, 8), (10, 3), (6, 8), (-1, 12)])],
    "Psychic": lambda: [curva([(math.cos(a / 10) * (1.2 + a * .19), math.sin(a / 10) * (1.2 + a * .19)) for a in range(0, 64)], 3)],
}


TIPOS = dict(Normal=normal, Fire=fogo, Water=agua, Electric=eletrico, Grass=planta, Ice=gelo, Fighting=lutador, Poison=veneno, Ground=terra, Flying=voador, Psychic=psiquico, Bug=inseto, Rock=pedra, Ghost=fantasma, Dragon=dragao, Dark=sombrio, Steel=aco, Fairy=fada)
ACESO = {"Normal": ["#fffef4", "#fff0b8", "#f0c860", "#b07c28", "#5c3a10"], "Fire": ["#fffbd8", "#ffd84a", "#ff8a1c", "#d03c0c", "#6c1204"], "Water": ["#f4ffff", "#a8e8ff", "#48acf8", "#1c64cc", "#0a2868"], "Electric": ["#ffffff", "#fff6a0", "#ffd21c", "#d08808", "#6c3c00"], "Grass": ["#fcffd8", "#c8f878", "#6cd040", "#2c8c30", "#0c4018"], "Ice": ["#ffffff", "#dcfaff", "#94e0f8", "#409cc8", "#184c7c"],
    "Fighting": ["#fff4d8", "#ffb868", "#f0602c", "#b0241c", "#540a10"], "Poison": ["#fdf0ff", "#ec9cfc", "#b04cd4", "#6c1c90", "#300844"], "Ground": ["#fffae0", "#fcd890", "#d89c48", "#90581c", "#442408"], "Flying": ["#ffffff", "#e4e4ff", "#b0b4fc", "#6c70d8", "#2c2c80"], "Psychic": ["#ffffff", "#ffc8e4", "#ff6cac", "#c82470", "#640c3c"], "Bug": ["#feffe0", "#e0fc7c", "#a4d024", "#5c8410", "#2a4006"],
    "Rock": ["#fffbe4", "#f8d894", "#d09c50", "#8c5c28", "#40240c"], "Ghost": ["#ffffff", "#dcccff", "#a484f8", "#6038c0", "#280c60"], "Dragon": ["#ffffff", "#b4e4ff", "#7c84ff", "#4c2cd8", "#1c0860"], "Dark": ["#fff0dc", "#ffa878", "#d84c48", "#8c1c34", "#3c0818"], "Steel": ["#ffffff", "#e0ecff", "#a4bce4", "#5c78b0", "#24345c"], "Fairy": ["#ffffff", "#ffdcf0", "#ff9cd0", "#dc4c98", "#701c50"]}


def quadros(nome, SYM):
    D = TIPOS[nome](); A = ACESO[nome]; base = T()
    for pts, R, w in D["corpo"]:
        q = T(); cinzel(q, poli(pts), R, w, R[3]); base.sobre(q)
    fundo = poli_c(18); m = poli(fundo); base.m(nd.binary_dilation(m), INK); base.m(m, A[4]); d = np.hypot(X - C, Y - C)
    corpo = base.a[..., 3] > 0; out = []
    if nome in DESENHO:                                # partes com luz de cima à esquerda, viradas para a mesma escala de tons
        s = np.full((32, 32), "."); g = np.full((S, S), "."); PT = DESENHO[nome]()
        for k in PT: g[nd.binary_dilation(k) & (g == ".")] = "o"
        for k in PT:
            e = k & ~nd.binary_erosion(k); v = (X - C) * .6 + (Y - C); g[k] = "l"; g[k & (v > 3)] = "m"; g[k & (v > 10)] = "s"; g[e & (np.roll(k, 1, 0) == 0)] = "h"; g[e & (np.roll(k, -1, 0) == 0)] = "s"
        s = g[C - 16:C + 16, C - 16:C + 16]
    else: s = epx(np.array([list(r) for r in SYM[nome]]))
    for i in range(N):
        b, f, t = T(), T(), T(); D["ef"](b, f, i); t.sobre(b); t.sobre(base); u = .5 + .5 * math.sin(TAU * ciclo(i))
        t.m(m & (d < 11 + 5 * u) & ((X + Y) % 2 == 0), A[3])                    # brilho que respira atrás do símbolo
        oc = s != "."; oy, ox = np.nonzero(oc)
        for y, x in zip(oy, ox): t.p(C - 16 + x, C - 16 + y, A["hlmso".index(s[y, x]) if s[y, x] != "o" else 4])
        if u > .8:
            for y, x in zip(*np.nonzero(s == "l")): t.p(C - 16 + x, C - 16 + y, A[0])
        z = -90 + i / N * 260                                                       # reflexo que corre pelo metal
        g = corpo & ~m & (np.abs((X - C) + (Y - C) * .7 - z) < 2.6); t.a[g] = (t.a[g] * .58 + np.array([255, 255, 255, 255]) * .42).astype(np.uint8); t.a[g, 3] = 255
        t.sobre(f); out.append(Image.fromarray(t.a))
    return out


if __name__ == "__main__":
    SYM = simbolos(); os.makedirs(os.path.join(ROOT, "assets", "insignias"), exist_ok=True)
    for nome in (sys.argv[1:] or TIPOS):
        Q = quadros(nome, SYM); p = os.path.join(ROOT, "assets", "insignias", nome.lower())
        Q[0].save(p + ".png", optimize=True); Q[0].save(p + ".webp", save_all=True, append_images=Q[1:], duration=MS, loop=0, lossless=True, quality=80, method=4, minimize_size=True)
        print(nome, os.path.getsize(p + ".webp") // 1024, "KB")
