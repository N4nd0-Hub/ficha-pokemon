#!/usr/bin/env python3
"""Mapa do planeta Elysius (480×300, pixel art): continente de Helikon a oeste e a
cadeia de Dragons Peak a leste. Requer numpy, scipy e Pillow.

O chão é um relevo h(x,Y) visto de cima e de frente: cada ponto aparece na tela em
y = Y − h. As linhas são pintadas de trás (Y=0) para a frente, e os marcos entram na
linha em que estão apoiados, então as montanhas cobrem o que fica atrás delas.
Saída: assets/explore/elysius-map.png + nuvens (fog-frostrine / fog-aelora)."""
import math, random, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

W, H = 480, 300
rng = np.random.default_rng(11); random.seed(11)
def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def P(*c): return [hx(x) for x in c]
yy, xx = np.mgrid[0:H, 0:W].astype(float)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
DITH = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]

def noise(scale, seed, oct=3):
    r = np.random.default_rng(seed); out = np.zeros((H, W)); amp = 1; tot = 0
    for o in range(oct):
        s = max(2, scale / 2 ** o); g = r.random((int(H / s) + 4, int(W / s) + 4))
        out += amp * nd.map_coordinates(g, [yy / s + 1, xx / s + 1], order=3); tot += amp; amp *= .5
    return out / tot
def poly(pts, wob=5, seed=1):
    """polígono suavizado com costa irregular"""
    from PIL import ImageDraw
    im = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(im).polygon([(x * 2, y * 2) for x, y in pts], fill=255)
    a = nd.gaussian_filter(np.array(im.resize((W, H))).astype(float) / 255, 1.6); k = wob / 5
    ax = xx + (noise(30, seed, 2) - .5) * 34 * k + (noise(9, seed + 50, 2) - .5) * 13 * k; ay = yy + (noise(30, seed + 100, 2) - .5) * 30 * k + (noise(9, seed + 150, 2) - .5) * 12 * k
    return nd.map_coordinates(a, [ay, ax], order=1, mode="nearest") > .5

# ------------------------------------------------------------------ terra e mar
HELIKON = [(36, 168), (44, 132), (66, 108), (100, 98), (134, 102), (166, 92), (204, 90), (236, 104), (254, 128), (262, 158), (272, 184), (278, 206), (262, 222), (246, 236), (232, 254), (204, 270), (166, 279), (126, 274), (92, 272), (60, 258), (40, 238), (30, 204)]
PEAK = [(268, 190), (268, 160), (282, 134), (312, 116), (352, 106), (398, 100), (438, 108), (464, 132), (474, 168), (470, 208), (456, 242), (426, 266), (388, 282), (346, 287), (306, 284), (280, 270), (266, 246), (260, 222)]
ISLES = [[(10, 84), (26, 80), (33, 88), (22, 95), (10, 92)], [(212, 289), (226, 283), (246, 284), (255, 291), (244, 299), (220, 299)], [(14, 266), (28, 262), (36, 270), (22, 277)], [(262, 74), (280, 70), (287, 78), (274, 84)], [(448, 278), (462, 274), (468, 283), (456, 290)], [(120, 50), (142, 46), (150, 55), (134, 63), (120, 59)], [(200, 38), (212, 35), (217, 41), (206, 46)]]
heli, peak = poly(HELIKON, seed=3), poly(PEAK, seed=5)
isle = np.zeros((H, W), bool)
for i, p in enumerate(ISLES): isle |= poly(p, 2.5, 20 + i)
land = heli | peak | isle
land = nd.binary_opening(land, iterations=2); land = nd.binary_fill_holes(land); heli &= land; peak &= land
dsea = nd.distance_transform_edt(land); doff = nd.distance_transform_edt(~land)

# ------------------------------------------------------------------ relevo
h = np.zeros((H, W))
def ramp(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
smooth = lambda t: t * t * (3 - 2 * t)
# a cadeia sobe de sul para norte: chão de Altamuralha, planalto gelado, base do pico
base = np.where(peak, 1, 0) * smooth(ramp(dsea, 0, 26))
plat = 40 * smooth(ramp(232 - yy + (xx - 300) * .10, 18, 48)) * smooth(ramp(xx, 286, 322))
h = np.maximum(h, base * plat)
W1 = noise(9, 41, 2) - .5; W2 = noise(5, 42, 2) - .5
def mount(cx, cy, top, rx, ry, wig=9, rough=.16, seed=0, b=0):
    """montanha de duas faces: aresta central torta, esporões nos lados"""
    global h
    dx = xx - cx + W1 * wig + np.sin((yy - cy) / 5.3 + seed) * wig * .13; dy = yy - cy
    d = np.abs(dx) / rx + np.abs(dy) / ry
    spur = np.abs(((np.arctan2(dy + .01, dx) * 5 / math.pi + seed + W1 * 1.5) % 1) - .5) * 2
    k = 1 - d * (1 + rough * (spur - .5) * 2)
    m = np.where(k > 0, b + (top - b) * np.clip(k, 0, None) ** 1.06, 0)
    h = np.maximum(h, np.where(land, m, 0))
R = {}
# Altamuralha
mount(312, 238, 112, 60, 46, 8, .10, 1)
# colinas em volta
for a in [(276, 212, 17, 16, 12), (290, 196, 28, 18, 13), (266, 202, 9, 11, 8), (280, 256, 12, 14, 10), (352, 268, 20, 20, 14), (368, 250, 34, 22, 18)]: mount(*a, 5, .2, a[0])
# montanhas geladas de Frostrine
for a in [(298, 164, 56, 24, 22), (312, 148, 66, 32, 24), (342, 136, 72, 32, 24), (372, 138, 82, 30, 24), (326, 192, 58, 17, 13), (386, 186, 64, 20, 15)]: mount(*a, 7, .2, a[0], 10)
# o pico de Aelora e os picos vizinhos
mount(422, 180, 144, 62, 80, 11, .13, 2)
for a in [(456, 176, 78, 26, 26), (452, 206, 58, 22, 20), (398, 160, 96, 26, 24), (446, 152, 90, 26, 22), (440, 226, 56, 26, 22), (398, 230, 62, 28, 24), (378, 220, 46, 22, 18), (418, 248, 42, 26, 20), (390, 256, 32, 24, 17), (372, 268, 18, 17, 10), (404, 270, 15, 18, 9)]: mount(*a, 7, .2, a[0], 6)
# Helikon: colinas baixas
wat = np.minimum(np.hypot((xx - 204) / 2, yy - 152) * 1.2, nd.distance_transform_edt(~((np.abs((yy - 156) * .62 + 208 - xx) < 2) & (yy > 156) & (yy < 236))))
hill = (noise(34, 8, 2) - .46) * 26 * smooth(ramp(wat, 10, 26))
h = np.where(heli & ~peak, np.maximum(h, np.clip(hill, 0, 7) * smooth(ramp(dsea, 3, 18))), h)
# terraço da cidade na muralha: chão plano na frente de Altamuralha
ter = (np.abs(xx - 312) < 42 - (yy - 250) * .1) & (yy > 243) & (yy < 261)
terr = np.zeros((H, W), bool); terr |= ter; h = np.where(ter, 30, h); h = np.where((np.abs(xx - 312) < 44) & (yy >= 261) & (yy < 284), np.minimum(h, np.clip(284 - yy, 0, 23) * .8), h)
cast = ((xx - 350) / 30) ** 2 + ((yy - 182) / 15) ** 2 < 1; h = np.where(cast, 41, h)   # praça de Frostrine
top = ((xx - 422) / 10) ** 2 + ((yy - 180) / 7) ** 2 < 1; h = np.where(top, 128, h)          # cume de Aelora
h = np.where(land, h + 1.5, 0); h = nd.gaussian_filter(h, .55) * (land | (h > 0))
hf = h.copy()

# ------------------------------------------------------------------ cores do chão
C = np.zeros((H, W, 3))
SEA = P("#17306e", "#1c3b82", "#24509c", "#2f6cba", "#4a95d6", "#83c9ee", "#d8f4fb")
sea_n = noise(26, 61, 3)
lev = np.digitize(doff + (sea_n - .5) * 14 + DITH * 4.5, [2.6, 5.5, 10, 17, 26, 38])
for i, c in enumerate([SEA[5], SEA[4], SEA[4], SEA[3], SEA[2], SEA[1], SEA[0]]): C[lev == i] = c
C[(doff > 0) & (doff <= 1.5)] = SEA[6]
GRASS = P("#8fd65e", "#6cc04e", "#4fa646", "#3a8a40", "#2b6c39"); FOR = P("#4c9c48", "#357f40", "#28683a", "#1f5434", "#183f2c")
SAND = P("#fbeebc", "#eed58e", "#d6b268", "#b08a4c", "#8a6638"); ROCK = P("#e0ae72", "#c08850", "#9a663c", "#744a30", "#523226")
SNOW = P("#ffffff", "#e9f3fd", "#c3d9f1", "#93b4dc", "#6488bc"); PURP = P("#c8a6ee", "#a47edb", "#7d56bb", "#5b3b95", "#3f2872"); ICE = P("#f4fdff", "#cdeffc", "#94d3f2", "#5ca9da", "#3d7fb8")
gx = nd.sobel(h, 1) / 8; gy = nd.sobel(h, 0) / 8
n = np.sqrt(gx ** 2 + gy ** 2 + 1); L = np.array([-.72, .22, .66]); L /= np.linalg.norm(L)
lit = (-gx * L[0] - gy * L[1] + L[2]) / n if False else ((-gx) * L[0] + (-gy) * L[1] + L[2]) / n
steep = np.sqrt(gx ** 2 + gy ** 2)
lvl = np.where(steep > .45, np.digitize(-lit + DITH * .05, [-.80, -.46, -.05, .32]), np.clip(np.digitize(-lit + DITH * .12, [-.9, -.62, -.4]), 0, 2))
def paint(mask, r, l=lvl):
    for i in range(5): C[mask & (l == i)] = r[i]
n1, n2 = noise(22, 71, 3), noise(8, 72, 2)
flat = np.clip(np.digitize(n1 + DITH * .10 + (n2 - .5) * .1, [.40, .52, .66])[..., None], 0, 3)[..., 0]
paint(land, GRASS, np.where(steep > .30, np.clip(lvl, 0, 4), np.array([1, 1, 2, 0])[flat]))
# floresta de Sylphora (o chão embaixo das árvores)
fd = ((xx - 100) / 66) ** 2 + ((yy - 184) / 62) ** 2 + (n1 - .5) * 1.3
forest = heli & (fd < 1) & (dsea > 4); paint(forest, FOR, np.where(steep > .3, lvl, np.array([1, 2, 2, 1])[flat]))
sand = land & (dsea < 4.2 + (n2 - .5) * 5) & (h < 9); paint(sand, SAND, np.where(dsea < 1.6, 1, np.array([0, 0, 1, 0])[flat]))
# rocha marrom de Altamuralha e colinas
brown = peak & ((n2 - .5) * 22 + (xx - 262) > 6) & (h > 4.5 + (n1 - .5) * 9) & ((xx < 356 + (n1 - .5) * 40) | (yy > 250) & (xx < 372)) & (yy > 192 + (n2 - .5) * 18); paint(brown, ROCK)
dirt = peak & ~brown & ~sand & (n1 > .56) & (h < 9); paint(dirt, P("#d2a266", "#c08e56", "#a87646", "#8c5e3a", "#6c4630"))
strata = brown & (steep > .5) & (((h + W1 * 7) % 9) < 1.0); C[strata] = np.clip(C[strata] * .80, 0, 255)
# roxo da cadeia do dragão
pz = peak & ~sand & (h > 4) & (xx + (yy - 200) * .15 + (n1 - .5) * 34 + (n2 - .5) * 10 > 362); paint(pz, PURP)
vein = pz & (steep > .5) & (((h * .8 + W1 * 10 + xx * .1) % 11) < 1.0); C[vein] = np.clip(C[vein] * .82, 0, 255)
# neve: planalto de Frostrine inteiro e o alto dos outros picos
fz = peak & (h > 5) & (yy + (n1 - .5) * 26 + (n2 - .5) * 9 < 205) & (xx + (n2 - .5) * 14 < 392 - (yy - 150) * .12); paint(fz, SNOW, np.where(steep > .45, lvl, np.array([0, 1, 1, 0])[flat]))
icef = fz & (steep > 1.4) & (((h + W1 * 12) % 13) < 2.2); paint(icef, ICE)
cap = peak & (h > np.where(xx > 385, 88, 78) + W1 * 34 + (n2 - .5) * 10) & ~fz; paint(cap, SNOW)
small = pz & ~fz & (nd.maximum_filter(h, 15) - h < 8 + W2 * 9) & (h > 22); paint(small, SNOW)
paint(cast & (h > 30), SNOW, np.where(n2 > .58, 1, 0))
C[ter & (steep < 3)] = hx("#d9b98a")
# lagos
def lake(cx, cy, rx, ry, r, rim):
    d = ((xx - cx + W1 * 4) / rx) ** 2 + ((yy - cy) / ry) ** 2
    C[(d < 1.5) & (d >= 1)] = rim; C[d < 1] = r[2]; C[(d < .72)] = r[1]; C[(d < .72) & (((yy.astype(int)) % 4) == 1) & (np.abs(xx - cx + (yy - cy) * 2) < rx * .4)] = r[0]
lake(204, 152, 19, 8.5, P("#bfeaff", "#5fb4ea", "#3f8fd2"), hx("#eed58e")); h = np.where(((xx - 204) / 20) ** 2 + ((yy - 152) / 9.5) ** 2 < 1.3, 1.5, h)
lake(322, 176, 12, 5, ICE, hx("#ffffff"))

# rio: do sopé de Altamuralha ao mar de Nerona, passando pelo Ovo
def curve(pts, step=.35):
    t = np.arange(len(pts)); a = np.array(pts, float); s = np.linspace(0, len(pts) - 1, int(sum(np.hypot(*np.diff(a, axis=0).T)) / step))
    from scipy.interpolate import CubicSpline
    return np.column_stack([CubicSpline(t, a[:, 0], bc_type="natural")(s), CubicSpline(t, a[:, 1], bc_type="natural")(s)])
def river(pts, w0, w1):
    c = curve(pts)
    for i, (x, y) in enumerate(c):
        w = w0 + (w1 - w0) * i / len(c); m = (xx - x) ** 2 + (yy - y) ** 2
        near = m < (w + 1) ** 2; C[near & (m >= w * w)] = hx("#2f6cba"); 
    for i, (x, y) in enumerate(c):
        w = w0 + (w1 - w0) * i / len(c); m = (xx - x) ** 2 + (yy - y) ** 2; C[m < w * w] = hx("#5fb4ea"); h[m < (w + 1) ** 2] = np.minimum(h[m < (w + 1) ** 2], 2.5)
        if i % 9 < 3: C[int(y), int(x)] = hx("#d8f4fb")
river([(274, 238), (264, 228), (254, 228), (246, 236), (240, 246), (236, 258)], 1.2, 2.2)
river([(208, 159), (214, 172), (227, 186), (238, 204), (247, 218), (252, 229)], 1.0, 1.6)

# ------------------------------------------------------------------ pintura
OUT = np.zeros((H, W, 3)); DEP = np.full((H, W), -1.0)
def row(Y):
    s0 = np.round(Y - h[Y]).astype(int); s1 = np.round(Y + 1 - h[min(H - 1, Y + 1)]).astype(int)
    for x in range(W):
        a, b = s0[x], max(s1[x], s0[x] + 1)
        a = max(0, a); b = min(H, b)
        if b > a:
            OUT[a:b, x] = C[Y, x]; DEP[a:b, x] = Y
            if b - a > 7 and peak[Y, x]:
                rk = ROCK if x < 372 and Y > 215 else SNOW if x < 392 else PURP
                for y in range(a + 3, b): OUT[y, x] = rk[3 if (y + int(W1[y, x] * 9)) % 7 == 0 else 2 if (x + int(W2[y, x] * 9)) % 5 else 1]
SPR = []
def put(im, x, Y, base=None, lift=0):
    """im apoiada (centro da base) no ponto (x,Y) do chão"""
    SPR.append((Y, x, im, lift, base))
def blit(im, X, T):
    a = np.array(im); hh, ww = a.shape[:2]
    for j in range(hh):
        for i in range(ww):
            if a[j, i, 3] and 0 <= T + j < H and 0 <= X + i < W:
                k = a[j, i, 3] / 255; DEP[T + j, X + i] = 999 if k == 1 else DEP[T + j, X + i]; OUT[T + j, X + i] = OUT[T + j, X + i] * (1 - k) + a[j, i, :3] * k
def ground(x, Y): return Y - h[int(np.clip(round(Y), 0, H - 1)), int(np.clip(round(x), 0, W - 1))]
def render():
    SPR.sort(key=lambda s: s[0]); k = 0
    for Y in range(H):
        row(Y)
        while k < len(SPR) and SPR[k][0] <= Y:
            _, x, im, lift, base = SPR[k]; k += 1
            s = ground(x, Y) if base is None else base
            blit(im, int(round(x - im.width / 2)), int(round(s - im.height - lift)))
def ridges():
    """contorno escuro onde uma montanha passa na frente do que está atrás"""
    d = DEP; up = np.roll(d, 1, 0); jump = (d - up > 7) & (d > 0) & (up >= 0); jump[0] = False
    for y, x in zip(*np.nonzero(jump)): OUT[y, x] = OUT[y, x] * .42 + np.array([20, 14, 40]) * .3

# ------------------------------------------------------------------ marcos
class K:
    """folha pequena com pincéis de pixel; ring() põe o contorno da própria cor"""
    def __init__(s, w, h): s.w, s.h = w, h; s.p = {}
    def dot(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[(int(x), int(y))] = hx(c) if isinstance(c, str) else c
        return s
    def box(s, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): s.dot(x, y, c)
        return s
    def wall(s, x0, y0, x1, y1, r, side=3):
        """frente clara, parede lateral escura à direita"""
        s.box(x0, y0, x1, y1, r[1]); s.box(x0, y0, x0, y1, r[0]); s.box(x1 - side + 1, y0, x1, y1, r[3]); return s
    def cone(s, cx, y0, y1, half, r):
        for y in range(y0, y1 + 1):
            w = half * (y - y0 + 1) / (y1 - y0 + 1)
            for x in range(math.ceil(cx - w), math.floor(cx + w) + 1):
                t = (x - cx) / max(w, .6); s.dot(x, y, r[0] if t < -.45 else r[1] if t < .15 else r[2] if t < .7 else r[3])
        return s
    def ell(s, cx, cy, rx, ry, r, dith=0):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                u, v = (x - cx) / rx, (y - cy) / ry
                if u * u + v * v > 1: continue
                k = -.55 * u - .75 * v + BAYER[y % 4, x % 4] * dith; s.dot(x, y, r[0] if k > .55 else r[1] if k > .02 else r[2] if k > -.5 else r[3])
        return s
    def ring(s, c):
        c = hx(c) if isinstance(c, str) else c; add = {}
        for (x, y) in s.p:
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                k = (x + a, y + b)
                if k not in s.p and 0 <= k[0] < s.w and 0 <= k[1] < s.h: add[k] = c
        s.p.update(add); return s
    def over(s, o, dx=0, dy=0):
        for (x, y), c in o.p.items(): s.dot(x + dx, y + dy, c)
        return s
    def img(s, shadow=None):
        im = Image.new("RGBA", (s.w, s.h))
        if shadow:
            cy, x0, x1 = shadow
            for y in range(cy - 1, cy + 2):
                for x in range(x0 + (y != cy), x1 + 1 - (y != cy)):
                    if 0 <= x < s.w and 0 <= y < s.h: im.putpixel((x, y), (16, 24, 30, 95))
        for (x, y), c in s.p.items(): im.putpixel((x, y), tuple(c) + (255,))
        return im
CREAM = P("#fff6e0", "#f2dfb8", "#d8bc8c", "#b89468", "#5a3c28"); LILAC = P("#f0dcff", "#d8b8f0", "#b48cd8", "#8860b4", "#3c2060")
RED = P("#ff8c78", "#dc4a44", "#a8303a", "#7a2030", "#3a0e1c"); ORG = P("#ffb070", "#e87a3c", "#b8552a", "#8a3c22", "#421a12"); TEAL = P("#7ce4dc", "#36a8b0", "#247c8c", "#1a5a6c", "#0c2c3c"); VIO = P("#c494f4", "#8a50cc", "#64369c", "#482674", "#20103c"); SNR = P("#ffffff", "#e4f0fc", "#b4cdea", "#86a6d0", "#34507c"); GOLD = "#ffd45c"
def house(roof, w=13, tall=5, wall=CREAM, chim=False, line=None):
    """casa 3/4: telhado com cumeeira, beiral, parede lateral, porta, janela e fundação"""
    k = K(w + 6, tall + 13); x0, x1 = 3, w + 1; y = 8
    k.wall(x0, y, x1, y + tall, wall, 4); k.box(x0, y, x1, y, wall[3]); k.box(x0, y + tall + 1, x1, y + tall + 1, "#8c8478")
    k.box(x0 + 2, y + tall - 2, x0 + 3, y + tall, "#5c3420")
    k.dot(x0 + 5, y + 2, GOLD).dot(x0 + 6, y + 2, GOLD).dot(x0 + 5, y + 3, "#e8a83c").dot(x0 + 6, y + 3, "#e8a83c") if w > 9 else k.dot(x0 + 5, y + 2, GOLD)
    k.dot(x1 - 1, y + 2, "#e8a83c")
    for j in range(6):
        a, b = x0 + 2 - (j + 1) // 2 - 1, x1 + (j + 1) // 3
        for x in range(a, b + 1):
            g = x > b - 1 - j * .75
            k.dot(x, y - 6 + j, roof[0] if j == 0 else roof[3] if g else roof[2] if (j == 5 or (j % 2 == 0 and (x + j) % 4 == 0)) else roof[1])
    if chim: k.box(x1 - 4, 0, x1 - 3, 3, "#a89888").box(x1 - 3, 0, x1 - 3, 3, "#7c6c60")
    k.ring(line or roof[4]); return k.img((y + tall + 2, x0, x1 + 3))
def tower(roof, wall=CREAM, w=7, h=16, cone=9, win=2, flag=None):
    k = K(w + 8, h + cone + 7); x0, x1 = 4, w + 3; y = cone + 4
    k.wall(x0, y, x1, y + h, wall, 2 if w < 8 else 3); k.box(x0, y + h, x1, y + h, "#8c8478"); k.box(x0, y, x1, y, wall[3])
    for i in range(win): k.box((x0 + x1) // 2 - 1, y + 3 + i * 5, (x0 + x1) // 2, y + 4 + i * 5, GOLD)
    k.cone((x0 + x1) / 2, 4, y, w / 2 + 1.6, roof); k.dot((x0 + x1) // 2, 3, GOLD); k.ring(roof[4])
    if flag: k.box((x0 + x1) // 2, 0, (x0 + x1) // 2, 3, "#3c2a28").box((x0 + x1) // 2 + 1, 0, (x0 + x1) // 2 + 4, 1, flag)
    return k.img((y + h + 1, x0, x1 + 3))
def tree(r, s=4.2, seed=0):
    k = K(13, 14); k.box(6, 9, 7, 12, "#5a3820"); k.ell(6.3, 5.4, s + .3, s, r); k.dot(4, 3, r[0]).dot(8, 6, r[2]).dot(5, 7, r[2] if seed % 2 else r[1]); k.ring(r[4]); return k.img((12, 4, 10))
def pine(r, hh=11, snow=False):
    k = K(11, hh + 4); k.box(5, hh, 5, hh + 2, "#4a3020")
    for a, b, w in ((1, hh * .45, 2.2), (hh * .3, hh * .72, 3.3), (hh * .55, hh, 4.2)): k.cone(5, int(a), int(b), w, r)
    if snow: k.dot(5, 1, "#ffffff").dot(4, 3, "#ffffff").dot(3, int(hh * .6), "#ffffff").dot(4, int(hh * .6) - 1, "#ffffff").dot(3, hh - 1, "#ffffff").dot(5, int(hh * .4), "#e4f0fc")
    k.ring(r[4]); return k.img((hh + 2, 3, 9))
LEAF = [P("#8edc68", "#5cb44c", "#3d8c40", "#2c6a38", "#143a24"), P("#74c85c", "#489e48", "#30783c", "#235a34", "#103020"), P("#a4e070", "#74c050", "#509a44", "#38763a", "#1a4426")]
DARKL = [P("#5cb058", "#378444", "#266438", "#1c4c30", "#0c2a1e"), P("#6cbc5c", "#429048", "#2c6c3c", "#205234", "#0e2e20")]
PINE = P("#4c9470", "#2c6c54", "#1f5044", "#173c38", "#0a201f")

def sylphora():
    k = K(104, 104); T = P("#c08050", "#96603c", "#6c4430", "#4c2e26", "#26140f"); b = 94
    # tronco que abre em raízes
    for y in range(52, b + 1):
        t = (y - 52) / (b - 52); w = 15 + 5 * t + 20 * max(0, t - .72) ** 1.3 * 3.2
        for x in range(int(52 - w), int(52 + w) + 1):
            u = (x - 52) / w; gap = t > .84 and (math.sin(x * .75) > .55)
            if not gap: k.dot(x, y, T[0] if u < -.72 else T[1] if u < -.1 else T[2] if u < .6 else T[3])
        for x in range(int(52 - w) + 2, int(52 + w) - 1, 6): k.dot(x + int(2 * math.sin(y / 5)), y, T[3])
    k.ring(T[4])
    cas = K(104, 104)   # castelo lilás embutido no tronco
    cas.wall(33, 76, 71, 89, LILAC, 7); cas.box(33, 76, 71, 76, LILAC[3])
    for x in range(33, 72, 4): cas.box(x, 74, x + 1, 75, LILAC[1])
    cas.box(48, 81, 56, 89, "#3a1c4c").box(49, 80, 55, 80, "#3a1c4c").box(50, 83, 54, 89, "#6c3c24").box(52, 83, 52, 89, "#4c2818")
    for x in (37, 43, 60): cas.box(x, 80, x + 1, 83, GOLD)
    cas.ring(LILAC[4])
    for cx, y, w, hh, cn in ((52, 58, 9, 16, 13), (42, 66, 7, 10, 11), (62, 66, 7, 10, 11), (31, 70, 8, 19, 13), (73, 70, 8, 19, 13)):
        t = K(104, 104); t.wall(cx - w // 2, y, cx + w // 2, y + hh, LILAC, 2); t.box(cx - w // 2, y, cx + w // 2, y, LILAC[3]); t.box(cx - 1, y + 4, cx, y + 6, GOLD); t.cone(cx, y - cn, y, w / 2 + 2, VIO); t.dot(cx, y - cn - 1, GOLD); t.ring(VIO[4]); cas.over(t)
    k.over(cas)
    cp = K(104, 104); G = P("#5cc070", "#34905a", "#22704c", "#185440", "#0a2c26")
    for cx, cy, rx, ry in ((52, 30, 40, 26), (22, 38, 20, 17), (82, 38, 20, 17), (36, 18, 22, 16), (66, 17, 23, 16), (52, 12, 18, 11), (32, 48, 17, 9), (74, 48, 17, 9)):
        e = K(104, 104).ell(cx, cy, rx, ry, G, .35); cp.over(e)
    for cx, cy, rx in ((24, 32, 11), (42, 14, 13), (66, 12, 13), (84, 34, 10), (54, 32, 15), (36, 40, 10), (72, 44, 9)):
        for a in range(200, 340, 9):
            x, y = cx + rx * math.cos(math.radians(a)), cy + rx * .62 * math.sin(math.radians(a))
            if (int(x), int(y)) in cp.p: cp.dot(x, y, G[0]); (int(x), int(y) + 1) in cp.p and cp.dot(x, y + 1, G[1])
    rr = random.Random(4)
    for _ in range(170):
        x, y = rr.randrange(6, 98), rr.randrange(3, 56)
        if (x, y) in cp.p: cp.dot(x, y, rr.choice([G[0], G[3], G[3], G[2]])); (x + 1, y) in cp.p and cp.dot(x + 1, y, cp.p[(x, y)])
    for _ in range(16):
        x, y = rr.randrange(12, 92), rr.randrange(8, 52)
        if (x, y) in cp.p: cp.dot(x, y, "#ffe88c")
    cp.ring(G[4]); k.over(cp)
    for x in (39, 65):   # quedas-d'água entre as raízes
        for y in range(88, 98): k.dot(x, y, "#d8f4fb" if (y + x) % 3 else "#83c9ee").dot(x + 1, y, "#83c9ee")
    return k.img((95, 18, 88))

def icecastle():
    k = K(74, 78); I = P("#ffffff", "#d8f0fc", "#a4d8f2", "#6cb0dc", "#1e3c6c"); B = P("#c8f0ff", "#7cc8ee", "#4c9cd4", "#3474ac", "#183460")
    k.wall(14, 48, 59, 70, I, 8); k.box(14, 48, 59, 48, I[3])
    for x in range(14, 60, 5): k.box(x, 45, x + 2, 47, I[1])
    for x in (19, 25, 44, 50): k.box(x, 53, x + 2, 63, GOLD).box(x + 2, 53, x + 2, 63, "#e0a038").box(x, 57, x + 2, 57, I[3])
    k.box(32, 59, 41, 70, "#24406c").box(33, 58, 40, 58, "#24406c").box(34, 61, 39, 70, "#c89038").box(36, 61, 37, 70, "#94602a")
    for a in range(0, 360, 12): k.dot(36.5 + 4 * math.cos(math.radians(a)), 52.5 + 3.6 * math.sin(math.radians(a)), "#24406c")
    k.ell(36.5, 52.5, 3, 2.8, P("#fff4b0", "#ffd45c", "#e8a83c", "#c07c28", "#000000")); k.ring(I[4])
    k.over(K(74, 78).ell(36.5, 45, 13, 9, B).ring(B[4]))
    for cx, y, w, hh, cn in ((22, 40, 7, 14, 15), (51, 40, 7, 14, 15), (36, 28, 9, 16, 24), (11, 48, 8, 23, 15), (62, 48, 8, 23, 15)):
        t = K(74, 78); t.wall(cx - w // 2, y, cx + w // 2, y + hh, I, 2); t.box(cx - w // 2, y, cx + w // 2, y, I[3]); t.box(cx - 1, y + 4, cx, y + 7, GOLD); t.cone(cx, y - cn, y, w / 2 + 1.4, B); t.dot(cx, y - cn - 1, "#ffffff"); t.ring(B[4]); k.over(t)
    k.box(8, 71, 65, 72, SNR[1]).box(6, 73, 67, 73, SNR[2]); return k.img((74, 6, 70))

def skycity():
    k = K(70, 44); M = P("#ffffff", "#f0f0fc", "#cdd2ee", "#a2a8d4", "#5c60a0"); b = 42
    k.wall(12, 32, 58, b, M, 7)
    for x in range(12, 58, 4): k.box(x, 30, x + 1, 31, M[1])
    for x in range(16, 52, 6): k.box(x, 35, x + 1, 39, "#8fd4f4")
    k.box(32, 34, 38, b, "#7078b8").box(33, 33, 37, 33, "#7078b8").box(34, 35, 36, b, GOLD); k.ring(M[4])
    for cx, y, w, hh, cn in ((24, 20, 6, 14, 10), (46, 20, 6, 14, 10), (29, 15, 6, 18, 9), (41, 15, 6, 18, 9), (35, 12, 8, 22, 11), (15, 25, 6, 16, 9), (55, 25, 6, 16, 9), (7, 32, 5, 9, 7), (63, 32, 5, 9, 7)):
        t = K(70, 44); t.wall(cx - w // 2, y, cx + w // 2, y + hh, M, 2); t.box(cx - 1, y + 4, cx - 1, y + 6, "#8fd4f4"); t.cone(cx, y - cn, y, w / 2 + 1, P("#fff6c8", "#ffd86c", "#e0a63c", "#b07a2c", "#6c4a30")); t.ring(M[4]); k.over(t)
    return k.img()
def cloud(w, hh, seed, hollow=False, a=255):
    rr = random.Random(seed); k = K(w, hh); CL = P("#ffffff", "#f4f7ff", "#d6def6", "#aab6e0", "#7c88c0")
    n = max(5, w // 8)
    for i in range(n):
        t = i / (n - 1); cx = 6 + t * (w - 12); ry = hh * (.24 + .2 * math.sin(math.pi * t)) * rr.uniform(.85, 1.15); k.over(K(w, hh).ell(cx, hh - ry - 1.5 - rr.uniform(0, 1.5), rr.uniform(6, 10), ry, CL, .3))
    im = k.img()
    if a < 255:
        q = np.array(im); q[..., 3] = (q[..., 3] > 0) * a; im = Image.fromarray(q)
    return im

def concha():
    k = K(50, 60); S = P("#ffffff", "#f7eedc", "#dfcba8", "#b89c78", "#4a3428"); T = [(4, 4), (12, 7), (21, 10), (31, 13.5), (42, 17)]
    for i, (y, w) in enumerate(T):
        hh = [9, 10, 11, 12, 12][i]
        for j in range(hh):
            ww = w * (.62 + .38 * math.sin(math.pi * min(1, (j + 2) / hh) * .62))
            for x in range(math.ceil(24 - ww), math.floor(24 + ww) + 1):
                u = (x - 24) / ww; c = S[0] if u < -.5 else S[1] if u < .15 else S[2] if u < .72 else S[3]
                if j >= hh - 2: c = S[2] if u < .15 else S[3]
                if (x + j * 2 + i * 3) % 9 == 0 and 1 < j < hh - 2: c = P("#f6c8d0")[0] if u < .4 else P("#d89ca8")[0]
                k.dot(x, y + j, c)
        for sg in (-1, 1):
            for d in range(5): k.dot(24 + sg * (w * .92 + d), y + hh - 4 - d, S[0] if sg < 0 else S[2]); k.dot(24 + sg * (w * .92 + d), y + hh - 3 - d, S[2] if sg < 0 else S[3])
    k.box(23, 0, 25, 3, S[1]).box(25, 0, 25, 3, S[2]).dot(24, 0, S[0])
    k.ring(S[4]); PK = P("#ffc4e4", "#f08cc4", "#cc5ca0", "#9c3c7c", "#4a1a40")
    k.over(K(50, 60).ell(35, 47, 7.5, 7, PK).ring(PK[4]))
    for a in range(0, 660, 14):
        q = 1 + a / 660 * 5; k.dot(35 + q * math.cos(math.radians(a)), 47 + q * math.sin(math.radians(a)), PK[3])
    k.box(12, 46, 17, 54, "#4a3428").box(13, 45, 16, 45, "#4a3428").box(14, 47, 16, 54, GOLD)
    return k.img((55, 5, 44))
def egg():
    k = K(34, 38); R_ = P("#d8b088", "#a8805c", "#7c5c44", "#5a4034", "#2c1c18")
    k.ell(17, 30, 14, 5, R_, .3)
    for x in range(4, 31, 4): k.box(x, 27, x + 1, 30, R_[0]).box(x + 2, 28, x + 2, 31, R_[3])
    k.ring(R_[4]); E = P("#ffffff", "#f8f0dc", "#dccfb4", "#b4a288", "#4a3a34"); e = K(34, 38).ell(17, 16, 9.5, 13, E)
    for x, y, c in ((12, 10, 0), (20, 8, 1), (23, 16, 0), (15, 18, 1), (11, 21, 0), (20, 23, 0), (17, 13, 0), (24, 21, 1)): e.box(x, y, x + 1, y + 1, ("#9c6cd4", "#c49cf0")[c])
    e.ring(E[4]); k.over(e); k.box(6, 28, 28, 29, R_[1]); [k.dot(x, 27, R_[0]) for x in range(6, 29, 3)]; return k.img((34, 4, 31))
def bigwall():
    w = 98; k = K(w, 34); S = P("#f4dcb0", "#d8b47c", "#b48c58", "#8a663e", "#3c2418")
    def top(x): return 9 - 3 * math.sin(math.pi * (x - 4) / (w - 8))   # muralha curva, abraçando a montanha
    for x in range(4, w - 4):
        t = top(x); base = t + 18
        for y in range(int(t), int(base) + 1):
            v = y - int(t); c = S[1] if x < w * .62 else S[2]
            if v < 2: c = S[0] if (x // 2) % 2 == 0 else None
            elif v == 2: c = S[0]
            elif v == 3: c = S[3]
            elif v % 4 == 0 or (x + (v // 4) * 3) % 7 == 0: c = S[2] if x < w * .62 else S[3]
            if c is not None: k.dot(x, y, c)
    k.ring(S[4])
    for cx in (7, 27, 71, 91):
        t = K(w, 34); y0 = int(top(cx)) - 5; t.wall(cx - 4, y0 + 2, cx + 4, y0 + 25, S, 3); t.box(cx - 5, y0, cx + 5, y0 + 2, S[0]).box(cx + 2, y0, cx + 5, y0 + 2, S[2])
        for x in range(cx - 5, cx + 6, 3): t.box(x, y0 - 2, x + 1, y0 - 1, S[1])
        t.box(cx - 1, y0 + 7, cx, y0 + 10, GOLD).box(cx - 1, y0 + 15, cx, y0 + 17, "#3c2418"); t.ring(S[4]); k.over(t)
    g = K(w, 34); g.wall(40, 1, 58, 24, S, 4); g.box(39, 0, 59, 2, S[0]).box(56, 0, 59, 2, S[2]); g.box(44, 11, 53, 24, "#3c2418").box(45, 10, 52, 10, "#3c2418").box(46, 9, 51, 9, "#3c2418").box(46, 13, 51, 24, "#6c4428")
    for x in (47, 49, 51): g.box(x, 13, x, 24, "#4c2c1c")
    g.box(41, 4, 42, 12, "#d8434a").box(55, 4, 56, 12, "#b02f3a").box(47, 4, 50, 7, GOLD); g.ring(S[4]); k.over(g); return k.img((29, 6, w - 6))
def temple():
    k = K(34, 34); S = P("#ffffff", "#f2ead8", "#d0c4a8", "#a49678", "#4a3c30")
    k.wall(4, 17, 29, 30, S, 5); k.box(3, 30, 30, 31, S[2])
    for x in (7, 11, 20, 24): k.box(x, 20, x + 1, 29, S[0]).box(x + 2, 20, x + 2, 29, S[3])
    k.box(14, 21, 18, 30, "#1a5a6c").box(15, 20, 17, 20, "#1a5a6c"); k.ring(S[4]); d = K(34, 34).ell(16.5, 15, 13, 10, TEAL); d.p = {q: c for q, c in d.p.items() if q[1] < 17}; d.box(3, 16, 30, 17, TEAL[2]).box(3, 16, 30, 16, TEAL[0]); d.box(16, 2, 17, 5, GOLD); d.ring(TEAL[4]); k.over(d); return k.img((32, 4, 32))
def cityhall():
    k = K(30, 40); k.wall(3, 24, 25, 35, CREAM, 6); k.box(3, 36, 25, 36, "#8c8478")
    for j in range(7):
        for x in range(4 - j // 2 - 1, 25 + j // 3 + 1): k.dot(x, 17 + j, RED[0] if j == 0 else RED[3] if x > 24 - j else RED[1] if (x + j) % 5 else RED[2])
    for x in (6, 18): k.box(x, 27, x + 1, 30, GOLD)
    k.box(11, 29, 15, 35, "#5c3420"); k.ring(RED[4]); t = K(30, 40); t.wall(9, 10, 17, 26, CREAM, 3); t.ell(12.6, 15.5, 2.8, 2.8, P("#ffffff", "#fffdf0", "#e8dcc0", "#e8dcc0", "#000000")); t.dot(12, 15, "#3c2418").dot(12, 14, "#3c2418").dot(13, 15, "#3c2418"); t.cone(13, 1, 10, 6, RED); t.ring(RED[4]); k.over(t); return k.img((37, 3, 28))
def gate():
    """Portão do Dragão: começo da rota"""
    k = K(30, 30); S = P("#f4e8d8", "#cfc0ac", "#a49482", "#766859", "#30241e")
    for x in (3, 19): k.wall(x, 9, x + 6, 26, S, 2); k.box(x - 1, 8, x + 7, 9, S[0])
    k.wall(2, 5, 26, 9, S, 4); k.ring(S[4]); d = K(30, 30)
    for x, y in ((8, 4), (9, 3), (10, 3), (11, 2), (12, 2), (13, 3), (14, 4), (15, 4), (16, 3), (17, 2), (18, 2), (19, 3), (20, 4), (21, 3), (22, 2)): d.box(x, y, x + 1, y + 1, "#3cb478")
    d.dot(8, 2, GOLD).dot(6, 4, "#3cb478").dot(7, 3, "#7ce4a4").dot(7, 5, "#d8434a"); d.ring("#123c2c"); k.over(d); k.box(12, 11, 16, 17, "#d8434a").box(16, 11, 16, 17, "#a82f3a").box(13, 13, 15, 14, GOLD); return k.img((27, 3, 28))
def lighthouse():
    k = K(18, 36)
    for y in range(9, 31):
        w = 3 + (y - 9) * .09; c = ((y - 9) // 5) % 2
        for x in range(math.ceil(8 - w), math.floor(8 + w) + 1): u = (x - 8) / w; r = RED if c else CREAM; k.dot(x, y, r[0] if u < -.5 else r[1] if u < .3 else r[2])
    k.box(5, 5, 11, 8, "#fff2a8").box(9, 5, 11, 8, GOLD).box(4, 9, 12, 9, "#5a4a44"); k.cone(8, 1, 5, 4.6, RED); k.ell(8, 31, 7, 2.6, P("#c0b0a0", "#94867a", "#6c6058", "#504640", "#000000")); k.ring("#30201c"); return k.img()
def boat(c="#ffffff"):
    k = K(17, 17); k.box(8, 1, 8, 11, "#4a3020"); [k.box(9, 2 + j, 9 + min(5, j), 2 + j, c) for j in range(8)]; [k.box(7 - min(3, j // 2), 3 + j, 7, 3 + j, "#dfe6f4") for j in range(7)]
    k.box(2, 11, 14, 11, "#c08050").box(3, 12, 13, 12, "#8a5430").box(4, 13, 12, 13, "#5c3622"); k.ring("#241812"); k.box(1, 15, 15, 15, "#83c9ee"); return k.img()
def dragon(f=1, wings=0):
    """dragão de perfil voando para a esquerda; asas em cima (0) ou embaixo (1)"""
    B = P("#ffc0a0", "#ec6a58", "#c03c48", "#8a2440", "#3c1024"); k = K(26, 22)
    def tri(p, c):
        for y in range(22):
            for x in range(26):
                s = [(p[i][0] - p[i - 1][0]) * (y - p[i - 1][1]) - (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) for i in range(3)]
                if min(s) >= 0 or max(s) <= 0: k.dot(x, y, c)
    tri([(12, 10), (16, 11), (21, 1 if not wings else 19)], B[3])
    for i in range(9): k.box(16 + i, 11 + i // 4, 16 + i, 13 - i // 4 + i // 4, B[1 if i < 5 else 2])
    k.box(23, 12, 25, 13, B[2]).ell(13, 11.5, 5, 2.6, B); [k.box(9 - i, 10 - i // 2, 10 - i, 11 - i // 2, B[1]) for i in range(5)]
    k.box(1, 6, 5, 8, B[1]).box(0, 7, 1, 8, B[1]).box(1, 6, 4, 6, B[0]).dot(3, 7, "#fff27a").box(5, 4, 6, 5, B[0]); tri([(9, 10), (15, 10), (17 if not wings else 16, 0 if not wings else 20)], B[2]); tri([(9, 10), (12, 10), (17 if not wings else 16, 0 if not wings else 20)], B[1])
    k.ring(B[4]); im = k.img(); return im if f > 0 else im.transpose(Image.FLIP_LEFT_RIGHT)
def serpent():
    k = K(43, 17); G = P("#8ce8c4", "#40b498", "#2c8478", "#1e5c5c", "#0c2c34")
    for cx, r_, y in ((9, 5, 12), (21, 4.4, 12), (31, 3.4, 12)):
        for a in range(180, 361, 6):
            for q in range(3): k.dot(cx + 2 + (r_ - q) * math.cos(math.radians(a)), y + 1 + (r_ - q) * 1.5 * math.sin(math.radians(a)), G[min(2, q)])
    k.box(4, 4, 6, 12, G[1]).box(4, 4, 4, 12, G[0]).box(1, 2, 7, 5, G[1]).box(1, 2, 7, 2, G[0]).dot(3, 3, "#ffffff").dot(7, 1, G[0]); k.ring(G[4]); [k.box(x, 13, x + 5, 13, "#d8f4fb") for x in (1, 11, 17, 26, 33)]; return k.img()
def windmill():
    k = K(24, 28); k.wall(8, 12, 15, 24, CREAM, 3); k.cone(11.5, 5, 12, 5.5, ORG); k.box(10, 20, 12, 24, "#5c3420"); k.ring(ORG[4])
    for a in (35, 125, 215, 305):
        for q in range(2, 10): x, y = 11 + q * math.cos(math.radians(a)), 11 + q * math.sin(math.radians(a)); k.dot(x, y, "#5c4030"); q > 3 and k.dot(x + math.cos(math.radians(a + 90)), y + math.sin(math.radians(a + 90)), "#ffffff").dot(x + 2 * math.cos(math.radians(a + 90)), y + 2 * math.sin(math.radians(a + 90)), "#dfe6f4")
    return k.img((25, 7, 19))

# ------------------------------------------------------------------ cena
def on(m, x, y): return 0 <= int(x) < W and 0 <= int(y) < H and bool(m[int(y), int(x)])
ROUTE = [(86, 238), (97, 228), (104, 212), (118, 205), (134, 222), (150, 236), (172, 241), (196, 240), (212, 233), (232, 231), (246, 226), (258, 222), (270, 234), (284, 256), (298, 271), (312, 274)]
ROUTE2 = [(356, 262), (362, 246), (356, 230), (344, 217), (348, 206), (366, 202), (386, 206), (400, 207), (418, 211), (434, 206), (430, 201), (412, 197), (410, 193), (424, 189), (423, 184)]
rc = np.vstack([curve(ROUTE), curve(ROUTE2)])
road = np.zeros((H, W), bool)
for x, y in rc: road[int(np.clip(y, 0, H - 1)), int(np.clip(x, 0, W - 1))] = True
nroad = np.zeros((H, W), bool)
for d in range(0, 13): nroad |= np.roll(nd.binary_dilation(road, structure=np.ones((3, 13))), d, 0)
BUSY = []      # (x, y, raio) onde não nasce árvore
def place(im, x, Y, r=0, **k):
    put(im, x, Y, **k)
    if r: BUSY.append((x, Y, r))
def free(x, y, m=0): return all((x - a) ** 2 + ((y - b) * 1.3) ** 2 > (c + m) ** 2 for a, b, c in BUSY)

place(sylphora(), 104, 192, 0); BUSY += [(104, 186, 40), (104, 170, 36)]
for i, (x, y) in enumerate([(62, 196), (72, 208), (142, 196), (150, 208), (116, 226), (146, 218), (158, 194)]): place(house(VIO, 11 + i % 2 * 2, 4 + i % 3, LILAC), x, y, 9)
# Cidade de Helikon
place(cityhall(), 50, 226, 14)
for i, (x, y) in enumerate([(38, 210), (53, 206), (68, 212), (36, 224), (67, 226), (40, 239), (55, 240), (70, 241), (48, 252), (63, 254), (78, 252)]): place(house(ORG if i % 4 == 3 else RED, 12 + i % 3, 4 + (i * 2) % 3, chim=i % 3 == 0), x, y, 9)
place(gate(), 86, 236, 13)
# Nerona
for i, (x, y) in enumerate([(146, 259), (180, 258), (196, 263), (156, 270), (171, 271), (187, 273), (140, 269), (205, 256)]): place(house(TEAL if i % 3 else ORG, 13 + i % 2 * 2, 5 + i % 3, chim=i % 4 == 1), x, y, 9)
place(tower(TEAL, w=8, h=13, flag="#ffd45c"), 163, 262, 8); place(lighthouse(), 214, 268, 9); place(windmill(), 122, 256, 12)
place(egg(), 222, 226, 17)
# Altamuralha
place(temple(), 312, 247, 0)
for i, (x, y) in enumerate([(284, 248), (297, 246), (328, 246), (341, 248), (277, 253), (290, 253), (303, 253), (322, 253), (335, 253), (348, 253), (283, 258), (297, 258), (327, 258), (341, 258)]): put(house(ORG if (i * 5) % 7 else RED, 10 + i % 2 * 2, 4, CREAM), x, y)
wb = 248; put(bigwall(), 312, 262, base=wb)
# Frostrine
place(icecastle(), 352, 184, 30)
for i, (x, y) in enumerate([(318, 191), (331, 196), (344, 199), (361, 199), (375, 196), (385, 200)]): place(house(SNR, 11 + i % 2 * 2, 4 + i % 2), x, y, 8)

# árvores: amostragem com distância mínima
trees = []
def scatter(mask, sprites, gap, tries, seed, dens=None):
    rr = random.Random(seed); pts = []
    ys, xs = np.nonzero(mask)
    for _ in range(tries):
        i = rr.randrange(len(xs)); x, y = xs[i], ys[i]
        if dens is not None and rr.random() > dens[y, x]: continue
        if nroad[y, x] or not free(x, y): continue
        if any((x - a) ** 2 + ((y - b) * 1.5) ** 2 < gap * gap for a, b in pts): continue
        pts.append((x, y)); put(rr.choice(sprites), x + .5, y)
ok = land & (dsea > 5) & (steep < .8); wet = nd.binary_dilation((C == hx("#5fb4ea")).all(-1) | (C == hx("#3f8fd2")).all(-1), iterations=4)
FT = [tree(r_, 4.2 + .5 * i, i) for i, r_ in enumerate([DARKL[0], DARKL[1], LEAF[1]])] + [tree(DARKL[0], 5, 1)]
GT = [tree(r_, 3.8 + .4 * i, i) for i, r_ in enumerate([LEAF[0], LEAF[1], LEAF[2]])]
scatter(forest & ok & ~wet, FT, 6.4, 5200, 1)
scatter(heli & ok & ~forest & ~wet & (n1 > .47), GT, 7.5, 1500, 2, np.clip((noise(24, 91, 2) - .42) * 5, 0, 1))
scatter(peak & ok & ~fz & ~brown & ~pz & ~sand, GT + [pine(PINE, 10)], 7, 700, 3)
scatter(fz & (steep < 1.1) & (h > 8) & (yy > 160), [pine(PINE, 11, True), pine(PINE, 9, True), pine(PINE, 12, True)], 7, 1500, 4, np.clip((noise(20, 95, 2) - .36) * 5, .05, 1))
scatter(brown & (steep < 1.0) & (h > 5), [pine(PINE, 9), pine(PINE, 10)], 9, 300, 5)
scatter(isle & (dsea > 3), GT, 7, 200, 6)
place(concha(), 235, 294, 0)

def fall(x0, y0, y1, w=2, spread=0):
    for y in range(int(y0), int(y1)):
        ww = w + (1 if spread and y > y1 - 5 else 0)
        for x in range(ww): OUT[y, int(x0) + x] = hx("#ffffff" if (y * 2 + x * 3) % 7 < 2 else "#d8f4fb" if x < ww - 1 else "#83c9ee")
    for x in range(-2, w + 2):
        if 0 <= int(x0) + x < W: OUT[int(y1), int(x0) + x] = hx("#ffffff" if x % 2 else "#cdeffc")
def star(x, y, c="#d8f4fb"): OUT[y, x] = hx(c)
BOATS = [(6, 168, 0), (14, 192, 1), (112, 281, 0), (196, 283, 0), (44, 286, 0), (174, 52, 0), (252, 96, 2)]
RPT = []
def route_points(): return [[int(a), int(b)] for a, b in RPT]
def scene():
    render(); ridges()
    # Rota do Dragão: pontos que respeitam o relevo (só onde o chão está visível)
    px = -99; py = -99
    for x, y in rc:
        sy = ground(x, y); X, Y_ = int(round(x)), int(round(sy))
        if (x - px) ** 2 + (sy - py) ** 2 < 6 ** 2 or not (1 < X < W - 2 and 1 < Y_ < H - 2) or abs(DEP[Y_, X] - y) > 3: continue
        px, py = x, sy; RPT.append((X, Y_))
        for a, b, c in ((0, 0, "#fff2bc"), (1, 0, "#ffd984"), (0, 1, "#e0a850"), (1, 1, "#c08838"), (-1, 0, "#4a2a1c"), (-1, 1, "#4a2a1c"), (2, 0, "#4a2a1c"), (2, 1, "#4a2a1c"), (0, 2, "#4a2a1c"), (1, 2, "#4a2a1c"), (0, -1, "#4a2a1c"), (1, -1, "#4a2a1c")): OUT[min(H - 1, Y_ + b), X + a] = hx(c)
    # ponte da rota sobre o rio
    for i in range(15):
        bx, byy = 243 + i, 226 - int(3 * math.sin(math.pi * i / 14)) - i // 5
        for j, c in enumerate(("#f4e8d8", "#cfc0ac", "#a49482", "#766859")): OUT[byy + j, bx] = hx(c)
        OUT[byy - 1, bx] = hx("#30241e") if i % 3 else hx("#f4e8d8"); OUT[byy + 4, bx] = hx("#30241e")
    # quedas de Altamuralha: do alto até o templo e da muralha para o vale
    ty = int(ground(312, 239)); fall(310, ty + 13, ground(312, 247) - 31, 5)
    fall(290, wb - 4, wb + 13, 2, 1); fall(332, wb - 4, wb + 13, 2, 1)
    for j in range(9): OUT[ty - 9 + j, 312] = hx("#3c2418")
    for j in range(5):
        for i in range(8 - abs(j - 2) * 2): OUT[ty - 9 + j, 313 + i] = hx("#dc4a44" if j < 3 else "#a8303a")
    # Aelora: cidade sobre o cume, entre nuvens
    sy = int(ground(422, 180)); blit(cloud(104, 26, 5), 370, sy - 12); blit(skycity(), 387, sy - 47)
    for x, a, b in ((388, 8, 50), (401, 10, 74), (437, 10, 62), (452, 8, 44)): fall(x, sy + a, sy + b, 2)
    blit(cloud(112, 22, 9), 366, sy - 6); blit(cloud(46, 13, 14), 352, sy + 2); blit(cloud(44, 12, 15), 436, sy + 4)
    # céu e mar
    # barcos, dragões e a serpente são animados no site (map-life-v8.js)
    rr = random.Random(9); PL = P("#ffffff", "#cdeffc", "#94d3f2", "#5ca9da", "#2f6cba")
    for x, y in ((284, 102), (296, 92), (322, 72), (268, 118), (308, 84), (276, 92)):
        k = K(14, 8).ell(6, 3, rr.uniform(3, 5), 2, PL).ring(PL[4]); blit(k.img(), x, y)
    for _ in range(120):
        x, y = rr.randrange(4, W - 6), rr.randrange(4, H - 3)
        if doff[y, x] > 9 and DEP[y, x] >= 0 and all(abs(OUT[y, x + i][2] - OUT[y, x][2]) < 60 for i in range(4)) and OUT[y, x][0] < 60:
            for i in range(rr.choice((3, 4))): OUT[y - (i in (1, 2)), x + i] = hx("#4a95d6" if doff[y, x] > 24 else "#83c9ee")
    for x, y, w, q in ((6, 8, 52, 21), (196, 2, 58, 22), (150, 74, 40, 23), (4, 120, 34, 24)): blit(cloud(w, max(10, w // 4), q, a=215), x, y)
def fogs():
    """nuvens de tempestade que tapam regiões ainda desconhecidas"""
    CL = P("#8f9cc8", "#6c78a8", "#525d8c", "#3f4872", "#2a3054"); out = {}
    for name, spots, seed in (("frostrine", [(x, y) for x in range(278, 392, 15) for y in range(72, 172, 13) if not (x < 300 and y < 90) and not (x < 330 and y > 148)], 3), ("aelora", [(x, y) for x in range(374, 480, 15) for y in range(8, 152, 13)], 7)):
        rr = random.Random(seed); im = Image.new("RGBA", (W + 80, H + 60)); spots.sort(key=lambda t: t[1] + (t[0] * 7) % 11)
        for x, y in spots:
            rx, ry = rr.uniform(14, 23), rr.uniform(9, 14); k = K(52, 34).ell(26, 17, rx, ry, CL, .3)
            for a in range(195, 300, 7): k.dot(26 + (rx - 1.5) * math.cos(math.radians(a)), 17 + (ry - 1.5) * math.sin(math.radians(a)), "#aab6dc")
            im.alpha_composite(k.img(), (int(x + 14 + rr.uniform(-5, 5)), int(y + 13 + rr.uniform(-4, 4))))
        im = im.crop((40, 30, W + 40, H + 30)); b = np.array(im)
        if name == "frostrine":   # o pico de Altamuralha fica na frente das nuvens
            keep = (DEP > 213) & (DEP < 262) & (xx > 262) & (xx < 366); fl = np.zeros((H, W), bool); fl[114:136, 311:323] = True; keep |= fl & np.any([(np.abs(OUT - hx(c)).sum(-1) < 6) for c in ('#dc4a44', '#a8303a', '#3c2418')], axis=0); b[keep] = 0; im = Image.fromarray(b)
        a = np.array(im); m = a[..., 3] > 0; edge = m & ~nd.binary_erosion(m); a[edge, :3] = CL[4]; out[name] = Image.fromarray(a)
    return out
def result(): return Image.fromarray(OUT.clip(0, 255).astype("uint8"))

if __name__ == "__main__":
    scene(); im = result(); im.quantize(200, dither=0).save("assets/explore/elysius-map.png", optimize=True)
    for n_, f in fogs().items(): f.save(f"assets/explore/fog-{n_}.png", optimize=True)
