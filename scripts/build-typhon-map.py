#!/usr/bin/env python3
"""Mapa das Terras de Typhon (480×300, pixel art), no mesmo estilo do mapa de Elysius.
O relevo é calculado com 3 linhas de chão por pixel, para as encostas íngremes do vulcão
saírem nítidas. Pincéis e casas vêm de build-elysius-map.py.
Saída: assets/explore/typhon-map.png, fog-*.png e as trilhas de lava (scripts/map-life-data.js)."""
import importlib.util, json, math, pathlib, random
import numpy as np
from PIL import Image
from scipy import ndimage as nd
_s = importlib.util.spec_from_file_location("kit", pathlib.Path(__file__).with_name("build-elysius-map.py")); kit = importlib.util.module_from_spec(_s); _s.loader.exec_module(kit)
K, P, hx, house, curve, cloud, boat = kit.K, kit.P, kit.hx, kit.house, kit.curve, kit.cloud, kit.boat
W, H, F = 480, 300, 3; HG = H + 26; HF = HG * F   # o chão continua um pouco abaixo da borda
yf, xx = np.mgrid[0:HF, 0:W].astype(float); yy = yf / F
DITH = np.tile(kit.BAYER, (HF // 4 + 1, W // 4 + 1))[:HF, :W]
def noise(scale, seed, oct=3, sx=1.0):
    r = np.random.default_rng(seed); out = np.zeros((HF, W)); amp = 1; tot = 0
    for o in range(oct):
        s = max(2, scale / 2 ** o); g = r.random((int(HG / s) + 5, int(W / s / sx) + 5)); out += amp * nd.map_coordinates(g, [yy / s + 1, xx / s / sx + 1], order=3); tot += amp; amp *= .5
    return out / tot
def ramp(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
n1, n2, n3 = noise(24, 1), noise(8, 2, 2), noise(4, 3, 2)

# ------------------------------------------------------------------ mar e costa
coast = 60 + (noise(40, 5, 3)[0] - .5) * 34 + (noise(11, 6, 2)[0] - .5) * 12 + 62 * np.exp(-((np.arange(W) - 402) / 66) ** 6) + 10 * np.exp(-((np.arange(W) - 306) / 26) ** 2)
isl = ((xx - 66) / 15) ** 2 + ((yy - 24) / 6) ** 2 + (n2 - .5) * 1.4 < 1; isl |= ((xx - 150) / 8) ** 2 + ((yy - 13) / 3.6) ** 2 + (n2 - .5) < 1
neo_i = (np.abs((xx - 402) / 65) ** 3 + np.abs((yy - 97) / 7) ** 3 + (n2 - .5) * .5) < 1; isl |= neo_i
land = (yy > coast[None, :]) | isl
scale = nd.distance_transform_edt(land, sampling=(1 / F, 1)); doff = nd.distance_transform_edt(~land, sampling=(1 / F, 1))

# ------------------------------------------------------------------ relevo
VX, VY, VH = 240, 188, 158
dx, dy = xx - VX, yy - VY; ang = np.arctan2(dy * 1.45, dx)
warp = (n1 - .5) * 16
def vd(): return np.hypot((dx + warp * .55) / 142, (dy + warp * .3) / 92)
spur = np.abs(((ang * 7 / math.pi + (n1 - .5) * 1.6 + .3) % 1) - .5) * 2; fine = np.abs(((ang * 19 / math.pi + (n2 - .5) * 1.2) % 1) - .5) * 2
d = vd() * (1 + .17 * (.5 - spur) + .06 * (.5 - fine))
vol = np.where(d < 1, VH * np.clip(1 - d, 0, 1) ** 1.62, 0); RIM = 118
calm = np.maximum.reduce([np.exp(-(((xx - a) / b) ** 2 + ((yy - c) / e) ** 2) ** 2) for a, c, b, e in ((72, 196, 56, 27), (352, 252, 62, 26))])
wv = (xx * .55 + yy * 1.5 + (noise(46, 11, 2) - .5) * 110) / 21; saw = wv % 1
dune = np.where(saw < .72, saw / .72, (1 - saw) / .28) * (4 + 6 * noise(50, 12, 2)); dune *= ramp(scale, 3, 20) * (1 - calm) * ramp(d, .72, 1.12)
h = np.maximum(vol, 0) + dune + (n1 - .5) * 3 * land
def cone(cx, cy, top, rx, ry, p=1.25):
    global h
    q = np.hypot((xx - cx + (n2 - .5) * 6) / rx, (yy - cy + (n2 - .5) * 4) / ry); h = np.maximum(h, np.where(q < 1, top * np.clip(1 - q, 0, None) ** p + h * q, 0))
for a in ((150, 246, 34, 26, 18), (124, 224, 20, 18, 12), (300, 268, 26, 24, 15), (330, 196, 40, 26, 19)): cone(*a)
MESA = [(28, 120, 30, 17, 9), (60, 104, 22, 13, 7), (106, 122, 26, 12, 7), (22, 158, 18, 11, 6), (452, 160, 34, 17, 10), (434, 190, 22, 12, 7), (463, 214, 24, 12, 8), (416, 276, 20, 18, 8), (150, 92, 16, 11, 5)]
mesa = np.zeros((HF, W), bool)
for cx, cy, top, rx, ry in MESA:
    q = np.hypot((xx - cx + (n2 - .5) * 9) / rx, (yy - cy + (n2 - .5) * 5) / ry); m = np.clip((1.32 - q) / .32, 0, 1); f_ = top * np.where(m > .55, .5 + .5 * np.clip((m - .55) / .12, 0, 1), np.clip(m / .2, 0, 1) * .5); h = np.maximum(h, f_); mesa |= (q < 1.34) & (f_ > dune)
h = np.where(land, h + 1, 0)

# lava: três rios descendo a face da frente até os poços e o lago da cidade
LAVA = [[(228, 199), (221, 205), (212, 214), (214, 224), (203, 235), (196, 246), (200, 257), (188, 268), (180, 277)], [(243, 200), (247, 208), (241, 218), (250, 230), (244, 242), (254, 254), (250, 264), (258, 274)], [(254, 198), (264, 203), (270, 211), (284, 219), (288, 229), (304, 237), (312, 246), (326, 252), (330, 262), (324, 272)]]
LW = [2.2, 2.6, 2.5]; ld = np.full((HF, W), 99.0); lc = [curve(p, .4) for p in LAVA]
for c, w in zip(lc, LW):
    for i, (x, y) in enumerate(c):
        ww = w * (.75 + .35 * i / len(c) + .14 * math.sin(i * .21)); a, b = max(0, int((y - 14) * F)), min(HF, int((y + 14) * F)); l, r_ = max(0, int(x - 22)), min(W, int(x + 22))
        ld[a:b, l:r_] = np.minimum(ld[a:b, l:r_], np.hypot(xx[a:b, l:r_] - x, (yy[a:b, l:r_] - y) * 1.7) / ww)
POOL = [(180, 278, 13, 5), (258, 276, 12, 4.6), (322, 274, 15, 5.4)]
for cx, cy, rx, ry in POOL: ld = np.minimum(ld, np.hypot((xx - cx + (n2 - .5) * 5) / rx, (yy - cy + (n2 - .5) * 3) / ry) * 1.25)
pool = np.zeros((HF, W), bool)
for cx, cy, rx, ry in POOL: pool |= np.hypot((xx - cx) / rx, (yy - cy) / ry) < 1.5
h = np.where(pool & (ld < 1.6), np.minimum(h, 2.5), h - 2.2 * np.clip(1.5 - ld, 0, 1) * land)
oas = np.hypot((xx - 72 + (n2 - .5) * 9) / 21, (yy - 200 + (n2 - .5) * 4) / 8.5); h = np.where(oas < 1.3, np.minimum(h, 2), h)
h = np.minimum(h, RIM + 60); crater = np.hypot((xx - VX) / 27, (yy - VY) / 12); h = np.where(crater < 1, np.minimum(h, RIM - 3), h)
h = nd.gaussian_filter(h, (1.0, .55)) * land

# ------------------------------------------------------------------ cores
C = np.zeros((HF, W, 3)); SEA = P("#17306e", "#1c3b82", "#24509c", "#2f6cba", "#4a95d6", "#83c9ee", "#d8f4fb")
lev = np.digitize(doff + (noise(26, 61) - .5) * 12 + DITH * 4, [2.4, 5, 10, 17, 26, 38])
for i, c in enumerate([SEA[5], SEA[4], SEA[4], SEA[3], SEA[2], SEA[1], SEA[0]]): C[lev == i] = c
C[(doff > 0) & (doff <= 1.4)] = SEA[6]
gx = nd.sobel(h, 1) / 8; gy = nd.sobel(h, 0) / 8 * F; st = np.hypot(gx, gy); L = np.array([-.74, .20, .64]); L /= np.linalg.norm(L)
lit = (-gx * L[0] - gy * L[1] + L[2]) / np.sqrt(gx ** 2 + gy ** 2 + 1)
lvl = np.where(st > .8, np.digitize(-lit + DITH * .06, [-.82, -.52, -.10, .30]), np.digitize(-lit + DITH * .10, [-.86, -.58, -.34, -.05]))
def paint(m, r, l=None):
    l = lvl if l is None else l
    for i in range(5): C[m & (l == i)] = r[i]
SAND = P("#fff2c6", "#f6dc98", "#e6bf72", "#c99a50", "#a07238"); ASHS = P("#c8a888", "#a88868", "#88694f", "#68503e", "#4a3a30"); RED_ = P("#ffb27c", "#e88450", "#c25f38", "#944428", "#64301f")
MID = P("#b4785a", "#8c543f", "#683a32", "#4a2a29", "#301d20"); BAS = P("#a294a4", "#766a7c", "#544a5c", "#3a3342", "#241f2b"); TOPC = P("#d8a898", "#9a7078", "#6c4c58", "#483442", "#2a2029")
paint(land, SAND)
C[land & (scale < 2.4)] = hx("#fff6d6"); C[neo_i] = hx("#c8d4ec")
rip = land & (st < .5) & (d > 1.05) & (((yy * 1.0 + np.sin(xx / 7 + n1 * 14) * 2 + n1 * 30) % 5) < .7) & (n2 > .5); C[rip] = np.clip(C[rip] * .93, 0, 255)
e = d + (n2 - .5) * .10 + DITH * .05; ash = land & (e < 1.13) & (h > 0); paint(ash, ASHS); paint(land & (e < 1.0), MID); paint(land & (vol + (n2 - .5) * 22 + DITH * 5 > 54), BAS); paint(land & (vol + (n2 - .5) * 14 + DITH * 5 > 98), TOPC)
for cx, cy, rx, ry in ((150, 246, 26, 18), (124, 224, 18, 12), (300, 268, 24, 15), (330, 196, 26, 19)): paint(land & (np.hypot((xx - cx) / rx, (yy - cy) / ry) + (n2 - .5) * .3 < .86) & (vol < 40), MID)
crk = land & (d < .97) & (st > .8) & (((h * .9 + n1 * 46) % 10) < 1.1); C[crk] = np.clip(C[crk] * .78, 0, 255)
paint(mesa, RED_); st_ = mesa & (st > 1.2) & (((h + n1 * 6) % 6) < 1.4); C[st_] = np.clip(C[st_] * .80, 0, 255); mt = mesa & (st < .7) & (h > 9); paint(mt, P("#ffd0a0", "#f4a870", "#dc8850", "#b4683c", "#844a2c"))
# brilho da lava no chão em volta e a lava em si
glow = np.clip(1 - (ld - 1.4) / 4.2, 0, 1) * land * (d < 1.25); gl = np.digitize(glow + DITH * .22, [.25, .5, .75]) / 3
C = C * (1 - gl[..., None] * .42) + np.array([255, 96, 32]) * gl[..., None] * .42
LV = P("#fff6b0", "#ffd84a", "#ff9a2a", "#f0541c", "#a82416", "#4a1216")
for t, c in ((1.62, LV[5]), (1.36, LV[4]), (1.12, LV[3]), (.86, LV[2]), (.52, LV[1]), (.22, LV[0])): C[(ld + (n3 - .5) * .22 < t) & land] = c
isle_ = pool & (ld < 1.0) & (n2 > .64); C[isle_] = LV[4]
# oásis
GR = P("#b4e070", "#7cc052", "#4f9a44", "#38763a", "#25562f"); g_ = land & (oas + (n2 - .5) * .7 < 1.9); paint(g_, GR, np.clip(np.digitize(n2 + DITH * .2, [.4, .55, .7]), 0, 2)); C[(oas < 1.12)] = hx("#fff2c6"); C[oas < 1] = hx("#3f8fd2"); C[oas < .74] = hx("#5fb4ea"); C[(oas < .8) & ((yy.astype(int) % 4) == 1) & (np.abs(xx - 68 + (yy - 200) * 2) < 8)] = hx("#d8f4fb")
OASIS = oas

# ------------------------------------------------------------------ pintura (de trás para a frente)
OUT = np.zeros((H, W, 3)); DEP = np.full((H, W), -1.0); SPR = []
def ground(x, Y): return Y - h[int(np.clip(round(Y * F), 0, HF - 1)), int(np.clip(round(x), 0, W - 1))]
def put(im, x, Y, base=None): SPR.append((Y, x, im, base))
def blit(im, X, T, solid=True):
    a = np.array(im).astype(float); hh, ww = a.shape[:2]; y0, x0 = max(0, -T), max(0, -X); y1, x1 = min(hh, H - T), min(ww, W - X)
    if y1 <= y0 or x1 <= x0: return
    s = a[y0:y1, x0:x1]; k = s[..., 3:] / 255; O = OUT[T + y0:T + y1, X + x0:X + x1]; O[:] = O * (1 - k) + s[..., :3] * k
    if solid: DEP[T + y0:T + y1, X + x0:X + x1][s[..., 3] == 255] = 999
def render():
    SPR.sort(key=lambda s: s[0]); k = 0; X = np.arange(W)
    top = np.round(yy - h).astype(int)
    for r in range(HF):
        a = np.clip(top[r], 0, H - 1); b = np.clip(top[min(HF - 1, r + 1)], a, H)
        ok = (top[r] < H) & (top[r] >= 0)
        OUT[a[ok], X[ok]] = C[r, X[ok]]; DEP[a[ok], X[ok]] = r / F
        for x in np.nonzero(ok & (b > a + 1))[0]:
            OUT[a[x]:b[x], x] = C[r, x]; DEP[a[x]:b[x], x] = r / F
            if mesa[r, x] and b[x] - a[x] > 2:   # paredão: camadas horizontais de rocha
                side = lvl[r, x] >= 3
                for y in range(a[x], b[x]): OUT[y, x] = RED_[(3 if side else 2) if (y + int(n1[r, x] * 12)) % 5 == 0 else (2 if side else 0) if (y + int(n1[r, x] * 12)) % 5 == 1 else (3 if side else 1)]
        while k < len(SPR) and SPR[k][0] * F <= r:
            Y, x, im, base = SPR[k]; k += 1; s = ground(x, Y) if base is None else base; blit(im, int(round(x - im.width / 2)), int(round(s - im.height)))
def ridges():
    up = np.roll(DEP, 1, 0); j = (DEP - up > 6) & (DEP > 0) & (DEP < 900) & (up >= 0) & (up < 900) & (OUT.sum(-1) < 470); j[0] = False; OUT[j] = OUT[j] * .5 + np.array([12, 6, 14])

# ------------------------------------------------------------------ marcos
GOLD = "#ffd45c"; OBS = P("#8d8296", "#645a70", "#453d52", "#2f2939", "#15111c"); EMB = P("#ff9a6c", "#e0502c", "#ac3222", "#7a2220", "#300c12"); STN = P("#fff0cc", "#ecd09a", "#cda66c", "#a47e4a", "#4c341e"); GLS = P("#d8f6ff", "#86cdf4", "#4c8fd0", "#305fa0", "#142850")
def flame(k, x, y, s=1):
    for i, (w, c) in enumerate(((0, "#ffd84a"), (1, "#ffb02e"), (1, "#ff8420"), (2, "#f0541c"), (1, "#c83418"))): k.box(x - w * s // 1, y - 5 + i, x + w * s, y - 5 + i, c)
    return k.dot(x, y - 2, "#fff6b0").dot(x, y - 3, "#fff6b0")
def firegym():
    k = K(62, 54)
    for i, (a, b, y0, y1) in enumerate(((3, 57, 42, 49), (8, 52, 34, 42), (14, 46, 24, 34))): k.wall(a, y0, b, y1, OBS, 8 - i); k.box(a, y0, b, y0, OBS[0]).box(b - 7 + i, y0, b, y0, OBS[2])
    for x in (12, 20, 38, 45): k.box(x, 37, x + 1, 41, "#ff9a2a").box(x, 38, x, 39, "#fff2a0")
    k.box(24, 34, 36, 49, "#15111c").box(25, 33, 35, 33, "#15111c").box(26, 32, 34, 32, "#15111c").box(26, 36, 34, 49, "#a82416").box(27, 39, 33, 49, "#f0541c").box(29, 42, 31, 49, "#ffd84a"); k.ring(OBS[4])
    r = K(62, 54)
    for j in range(9):
        for x in range(11 + (8 - j), 50 - (8 - j) + 1): r.dot(x, 15 + j, EMB[0] if j == 0 else EMB[3] if x > 48 - (8 - j) - j // 2 else EMB[1] if (x + j) % 5 else EMB[2])
    r.box(10, 24, 51, 24, EMB[2]); r.ring(EMB[4]); k.over(r); f = flame(flame(K(62, 54), 30, 14, 2), 30, 10, 1); f.ring("#7a1a14"); k.over(f)
    for x in (5, 55): q = K(62, 54).box(x - 1, 36, x + 1, 41, OBS[1]).box(x - 2, 35, x + 2, 35, OBS[0]); flame(q, x, 34); q.ring("#30120e"); k.over(q)
    return k.img((50, 4, 60))
def groundgym():
    k = K(56, 46)
    for i, (a, b, y0, y1) in enumerate(((2, 51, 32, 41), (8, 45, 22, 32), (14, 39, 13, 22), (20, 33, 5, 13))):
        k.wall(a, y0, b, y1, STN, 9 - i * 2); k.box(a, y0, b, y0 + 1, STN[0]).box(b - 8 + i * 2, y0, b, y0 + 1, STN[2])
        for x in range(a + 3, b - 8 + i * 2, 5): k.box(x, y0 + 4, x + 1, y0 + 6, STN[3])
    for j in range(28): w = 4 + j // 7; k.box(26 - w, 13 + j, 26 + w, 13 + j, STN[0] if j % 3 else STN[2])
    k.box(23, 7, 30, 13, "#3a2412").box(24, 6, 29, 6, "#3a2412").box(25, 9, 28, 13, GOLD); k.box(24, 1, 29, 4, "#c8803c").box(25, 0, 28, 0, GOLD).box(25, 2, 28, 3, GOLD); k.ring(STN[4]); return k.img((42, 3, 54))
def tent(c):
    k = K(20, 16); k.cone(9, 1, 12, 8, c)
    for x in (4, 9, 14): k.box(x, 5 + abs(x - 9) // 2, x, 12, "#fff6e0")
    k.box(8, 8, 10, 12, "#3a2412"); k.ring(c[4]); return k.img((13, 2, 18))
def palm(s=0):
    k = K(19, 22); [k.box(9 + (j > 7) + (j > 12), 20 - j, 10 + (j > 7) + (j > 12), 20 - j, "#a4703c" if j % 3 else "#7a4c28") for j in range(14)]
    for a, l in ((-2, 7), (-1, 8), (0, 6), (1, 7), (2, 8), (3, 6)):
        for q in range(l): x = 11 + (q if a > 0 else -q) * (1 if a else .3); y = 6 - (2 - abs(a) * .5) * math.sin(q / l * 2.6) * 1.6 + (q * q) * .05 * abs(a); k.dot(x, y, GR[1]).dot(x, y + 1, GR[3 if q > l // 2 else 2])
    k.dot(10, 8, "#c8803c").dot(12, 8, "#c8803c"); k.ring("#1a3a1e"); return k.img((20, 6, 15))
def cactus():
    k = K(12, 14); k.box(5, 2, 6, 12, GR[2]).box(5, 2, 5, 12, GR[1]).box(2, 5, 2, 8, GR[1]).box(3, 8, 4, 8, GR[2]).box(9, 4, 9, 7, GR[2]).box(7, 7, 8, 7, GR[2]).dot(5, 1, "#ff8cb4"); k.ring("#173a22"); return k.img((12, 3, 9))
def obelisk(b=0):
    k = K(14, 30); top = 4 + b * 9; k.wall(4, top, 9, 27, STN, 2); b or k.cone(6.5, 0, 4, 3, P("#fff6b0", GOLD, "#e0a030", "#b07820", "#000000")); [k.box(5, y, 7, y, STN[3]) for y in range(top + 3, 26, 4)]
    if b: k.dot(4, top, STN[4]).dot(8, top, STN[4])
    k.ring(STN[4]); k.box(1, 27, 12, 28, SAND[1]).box(2, 26, 5, 26, SAND[0]); return k.img()
def ruins():
    k = K(66, 30)
    for x, t in ((6, 8), (15, 14), (24, 5), (42, 9), (51, 5), (59, 17)): k.wall(x, t, x + 4, 26, STN, 2); k.box(x - 1, t, x + 5, t + 1, STN[0]); [k.dot(x + 1, y, STN[2]) for y in range(t + 4, 26, 3)]
    k.box(22, 2, 58, 5, STN[1]).box(22, 2, 58, 2, STN[0]).box(50, 2, 58, 5, STN[3]).box(33, 2, 37, 5, STN[2]); k.ring(STN[4]); [k.dot(x, 26 + (x * 7) % 3, SAND[(x * 3) % 3]).box(x, 27, x + 2, 29, SAND[1 + x % 2]) for x in range(1, 63)]; return k.img()
def bones():
    k = K(62, 26); B = P("#fffdf2", "#efe6cc", "#cdbf9c", "#a0906c", "#4a3c28")
    for i in range(7):
        x = 20 + i * 5; hh = 15 - abs(i - 2) * 2
        for j in range(hh): u = j / hh; k.box(x + int(5 * math.sin(u * 2.4)), 21 - j, x + 1 + int(5 * math.sin(u * 2.4)), 21 - j, B[0] if j % 4 else B[1])
    k.ell(9, 17, 8, 5.5, B).box(1, 19, 8, 22, B[1]).box(2, 21, 7, 21, B[4]).dot(9, 16, B[4]).box(8, 15, 10, 17, "#3a2c1c").box(13, 8, 14, 13, B[1]).box(15, 6, 15, 9, B[0]); [k.box(52 + i, 20 - i // 3, 52 + i, 21 - i // 3, B[1]) for i in range(9)]; k.ring(B[4]); [k.box(x, 22 + (x * 5) % 3, x + 2, 25, SAND[1 + (x % 3 == 0)]) for x in range(0, 60)]; return k.img()
def arch():
    k = K(44, 32)
    for x in range(3, 40):
        t = 3 + int(((x - 21) / 9) ** 2); inn = 14 + int(((x - 22) / 4.2) ** 2)
        for y in range(t, 30):
            if 12 < x < 32 and y > inn: continue
            u = (x - 3) / 37; k.dot(x, y, RED_[0] if y < t + 2 else RED_[3] if u > .72 or (12 < x < 15) is True and y > inn - 3 else RED_[2] if (y % 6 < 1 or u > .5) else RED_[1])
    k.ring("#4a2018"); return k.img((29, 2, 42))
def neoastra():
    """metrópole à beira d'água: torres brancas e azuis, neon, orla de prédios baixos e a torre dos anéis"""
    k = K(150, 100); rr = random.Random(21); base = 90; GL = [P("#ffffff", "#dcebff", "#9cc0f0", "#5c86cc", "#2c4c94"), P("#f4faff", "#b8d4fa", "#7ca6e4", "#4870bc", "#24407c"), P("#e4f0ff", "#90b4ec", "#5c84cc", "#38589c", "#1c3068")]
    NEON = ["#54f0ff", "#ff5cc8", "#ffe04a", "#ff6a4a", "#8cff9c"]
    for x, t in ((9, 74), (20, 60), (31, 50), (44, 30), (58, 34), (88, 28), (99, 36), (112, 50), (124, 62), (135, 72)):   # ao longe, na névoa
        w = rr.choice((3, 4, 5)); k.box(x, t, x + w, base, "#6f98d8").box(x, t, x, base, "#8eb4ea"); k.box(x + w // 2, t - rr.randrange(5, 13), x + w // 2, t, "#6f98d8")
    def tw(x, t, w, g, cut=0, ant=0, sign=None):
        r_ = GL[g]; q = K(150, 100); sd = max(1, w // 3)
        for i in range(w):
            top = t + (abs(i - (0 if cut > 0 else w - 1)) * abs(cut)) // 2 if cut else t
            for y in range(top, base + 1):
                f = (y - t) / (base - t); q.dot(x + i, y, r_[3] if i >= w - sd else r_[0] if (i == 0 or f < .10) else r_[1] if f < .5 else r_[2])
            if i < w - sd and i % 2: [q.dot(x + i, y, r_[2] if y < (t + base) / 2 else r_[0]) for y in range(top + 3, base, 2)]
            if i >= w - sd and i % 2: [q.dot(x + i, y, r_[2]) for y in range(top + 3, base, 3)]
        if ant: q.box(x + w // 2, t - ant, x + w // 2, t + 2, "#eef6ff" if g < 2 else "#b8d4fa")
        q.ring(r_[4])
        if sign:   # letreiro vertical
            c, a, n = sign; [q.box(x + 1, y, x + 2 + (y % 3 == 0), y, c) for y in range(a, a + n) if y % 4 != 3]
        k.over(q)
    T = [(12, 46, 6, 1, 1, 14), (24, 40, 7, 0, 0, 16), (36, 34, 8, 1, -1, 0, ("#54f0ff", 42, 10)), (47, 26, 7, 0, 1, 0, ("#ff5cc8", 32, 14)), (56, 18, 7, 2, -1, 15), (63, 30, 6, 0, 0, 0, ("#ffe04a", 40, 12)), (79, 24, 7, 1, 1, 0, ("#ff5cc8", 44, 9)), (87, 20, 7, 0, -1, 12), (95, 32, 8, 2, 0, 0, ("#ff6a4a", 38, 12)), (104, 27, 7, 1, 1, 17), (112, 40, 8, 0, 0, 0, ("#54f0ff", 46, 9)), (122, 46, 6, 1, -1, 12), (131, 40, 6, 0, 1, 18), (139, 56, 6, 1, 0, 8), (5, 58, 6, 0, -1, 9)]
    for t in T:
        far = max(0, abs(t[0] + 3 - 75) - 38) * .62; tw(t[0], int(t[1] + far), *t[2:4], t[4], max(0, int(t[5] - far * .45)), *([(t[6][0], int(t[6][1] + far), t[6][2])] if len(t) > 6 else []))
    for x, t, w, g in ((18, 60, 7, 1), (30, 56, 7, 0), (42, 52, 6, 1), (52, 50, 7, 1), (90, 50, 7, 0), (100, 54, 6, 1), (109, 60, 8, 1), (120, 62, 7, 0), (128, 60, 6, 2)): tw(x, t, w, g, rr.choice((0, 1, -1)))
    # a torre dos anéis
    m = K(150, 100)
    for y in range(17, base + 1):
        w = 3 if y < 48 else 4; m.box(75 - w, y, 75 + w, y, "#e4eefc").box(75 - w, y, 75 - w + 1, y, "#ffffff").box(75 + w - 1, y, 75 + w, y, "#8fb0e4")
        if y % 2: m.box(74, y, 76, y, "#9cc0f0")
    m.ring("#34549c")
    def ringe(cy, rx, ry, cols, front):
        for a in range(0, 360, 2):
            s_ = math.sin(math.radians(a))
            if (s_ > 0) == front: x, y = 75 + rx * math.cos(math.radians(a)), cy + ry * s_; c = cols[int(a / 360 * len(cols) * 3) % len(cols)]; m.dot(x, y, c).dot(x, y + 1, c if len(cols) > 1 else "#8fb0e4")
    bk = m.p; m.p = {}
    for R_ in ((22, 9, 2.6, ["#ffffff"]), (34, 13, 3.4, ["#ffffff"]), (47, 24, 5.5, ["#ffffff", "#54f0ff", "#ffffff", "#ff8cdc", "#a8c8ff", "#ff5cc8"])): ringe(*R_, False)
    m.p.update(bk)
    for R_ in ((22, 9, 2.6, ["#ffffff"]), (34, 13, 3.4, ["#ffffff"]), (47, 24, 5.5, ["#ffffff", "#54f0ff", "#ffffff", "#ff8cdc", "#a8c8ff", "#ff5cc8"])): ringe(*R_, True)
    k.over(m); o = K(150, 100).ell(75, 9, 8.4, 8, P("#ffffff", "#eafcff", "#a8ecff", "#6cc8f8", "#000000")).ring("#3c78d0")   # farol com o raio
    for x, y in ((76, 3), (75, 4), (75, 5), (74, 6), (73, 7), (73, 8), (74, 8), (75, 8), (76, 8), (76, 9), (75, 10), (75, 11), (74, 12), (74, 13)): o.box(x, y, x + 1, y, "#ffb400")
    k.over(o)
    # Ginásio Elétrico aos pés da torre
    g = K(150, 100).ell(75, 88, 14, 12.5, P("#fffbd8", "#ffe662", "#f4b82c", "#c08418", "#000000")); g.p = {q: c for q, c in g.p.items() if q[1] <= 86}; g.box(60, 86, 90, 92, "#f4f8ff").box(81, 86, 90, 92, "#a8bce0").box(60, 86, 90, 86, "#ffb400")
    for a in range(200, 341, 20): x, y = 75 + 8 * math.cos(math.radians(a)), 87 + 8 * math.sin(math.radians(a)); g.dot(x, y, "#ffffff")
    g.box(71, 83, 79, 92, "#1c2c68").box(72, 82, 78, 82, "#1c2c68").box(73, 84, 77, 92, "#54f0ff").box(74, 86, 75, 92, "#d8fcff"); g.ring("#3c3010")
    # orla: prédios baixos, amontoados
    for row in range(3):
        for x in range(2 + row * 2, 146, 5):
            if 54 < x < 95 and row: continue
            w, hh = rr.choice((4, 5, 6)), rr.randrange(5, 12) - row * 2; y1 = base - 3 + row * 2; q = K(150, 100); wl = rr.choice(("#ffffff", "#e8f0fc", "#d4e0f6", "#fff0f6", "#f0fbff")); q.box(x, y1 - hh, x + w, y1, wl).box(x + w - 1, y1 - hh, x + w, y1, "#8ca8dc").box(x, y1 - hh, x + w, y1 - hh, "#ffffff")
            q.dot(x + 1, y1 - hh + 2, rr.choice(NEON + ["#5c86cc"] * 4)).dot(x + 2, y1 - hh + 2, "#5c86cc").dot(x + 1, y1 - 1, rr.choice(NEON + ["#ffd45c"] * 2)).dot(x + 2, y1 - 1, "#3c5ca8")
            if rr.random() < .3: q.box(x, y1 - hh + 1, x + w - 2, y1 - hh + 2, rr.choice(NEON))
            q.ring("#4a68b0"); k.over(q)
    k.over(g); k.box(3, 92, 146, 93, "#eef4ff").box(3, 94, 146, 95, "#7c98d0").box(3, 96, 146, 96, "#34549c"); [k.box(x, 94, x + 1, 95, "#54f0ff") for x in range(6, 146, 9)]
    return k.img()
def forge():
    k = K(20, 32); k.wall(4, 16, 14, 28, OBS, 3); k.box(6, 22, 9, 28, "#a82416").box(7, 24, 8, 28, "#ffb02e"); k.box(9, 3, 13, 16, OBS[2]).box(9, 3, 9, 16, OBS[1]).box(12, 3, 13, 16, OBS[3]).box(8, 2, 14, 3, EMB[1]); k.ring(OBS[4]); return k.img((29, 3, 18))

BOATS = [(24, 40, 0), (110, 30, 1), (206, 28, 0), (300, 34, 2), (440, 100, 0)]
def build():
    put(neoastra(), 402, 103, 104)
    # Cidade de Typhon
    put(firegym(), 356, 246); BH = [(322, 240), (386, 240), (400, 249), (324, 254), (388, 258), (340, 262), (404, 262), (358, 266), (374, 268), (392, 271)]
    for i, (x, y) in enumerate(BH): put(house(EMB, 12 + i % 3, 5 + i % 3, OBS, chim=i % 2 == 0, line=EMB[4]), x, y)
    put(forge(), 414, 256); put(forge(), 344, 274)
    # Lethe
    put(groundgym(), 72, 184); LH = P("#ffd8a4", "#e8a862", "#c07c40", "#8e5a30", "#40240f")
    for i, (x, y) in enumerate([(32, 186), (112, 184), (28, 200), (120, 197), (40, 213), (104, 212)]): put(house(LH, 12 + i % 2 * 2, 5, STN), x, y)
    for (x, y), c in zip([(56, 220), (84, 221), (70, 226)], (EMB, kit.TEAL, kit.VIO)): put(tent(c), x, y)
    for x, y in ((46, 200), (98, 200), (52, 207), (92, 208), (74, 211), (44, 192), (102, 191), (62, 211), (112, 206)): put(palm(), x, y)
    put(ruins(), 52, 266); put(obelisk(), 96, 262); put(obelisk(1), 14, 254); put(obelisk(1), 104, 274); put(bones(), 436, 246, None); put(arch(), 40, 146)
    rr = random.Random(5); pts = []
    for _ in range(900):
        x, y = rr.randrange(8, 472), rr.randrange(70, 294); r = int(y * F)
        if (326 < x and y < 122) or not land[r, x] or d[r, x] < 1.2 or scale[r, x] < 8 or st[r, x] > .6 or mesa[r, x] or OASIS[r, x] < 2.6 or ld[r, x] < 6 or calm[r, x] > .12 or any((x - a) ** 2 + 2 * (y - b) ** 2 < 620 for a, b in pts) or min(math.hypot(x - a, (y - b) * 1.6) for a, b in ((52, 266), (96, 262), (436, 246), (40, 146))) < 34: continue
        pts.append((x, y)); put(cactus(), x, y)
    for x, y in ((66, 26), (60, 25), (72, 27)): put(palm(), x, y)
    render(); ridges()
    # boca do vulcão
    cx, cy = VX, int(VY - RIM + 2); k = K(76, 34)
    for a in range(0, 360, 2):
        c_, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)); j = 2.2 * math.sin(a * .21) + 1.6 * math.sin(a * .083 + 1)
        for q in np.arange(0, 1.0, .06): k.dot(38 + c_ * (30 * q), 18 + s_ * (10.5 * q), "#30141c")
        for q in range(4): k.dot(38 + c_ * (29.5 + q * .6), 17 + s_ * 10.4 - (j if s_ < 0 else j * .4) + q * .7, TOPC[(0 if c_ < 0 else 2) if q < 2 else (1 if c_ < 0 else 3)])
    for rx, ry, c in ((27, 9, LV[5]), (25, 8, LV[4]), (23.5, 7.2, LV[3]), (20, 5.8, LV[2]), (14, 3.8, LV[1]), (7, 1.7, LV[0])):
        for a in range(-int(rx), int(rx) + 1):
            for b in range(-10, 11):
                if (a / rx) ** 2 + (b / ry) ** 2 <= 1 + .10 * math.sin(a * .9 + b): k.dot(38 + a, 18.5 + b, c)
    blit(k.img(), cx - 38, cy - 18)
    for x0 in (227, 243, 255):   # a lava transborda da boca para os rios
        c = lc[0] if x0 == 227 else lc[1] if x0 == 243 else lc[2]; tx, ty = c[0][0], ground(*c[0]); sy = cy + (7 if x0 != 243 else 9); n = max(1, int(ty - sy) + 3)
        for i in range(n):
            x = x0 + (tx - x0) * i / n
            for q, col in ((3, LV[4]), (2, LV[3]), (1, LV[2]), (0, LV[1])):
                for sg in (-q, q): OUT[int(sy + i), int(round(x)) + sg] = col
    # estrada pontilhada
    R1 = curve([(0, 236), (22, 232), (44, 230), (72, 232), (100, 236), (124, 252), (152, 272), (190, 289), (236, 291), (284, 290), (318, 289), (350, 282), (378, 281), (406, 280), (424, 266), (430, 232), (424, 204), (408, 176), (414, 148), (408, 134), (402, 127)])
    lx = ly = -99
    for x, y in R1:
        s = ground(x, y); X, Y = int(round(x)), int(round(s))
        if (x - lx) ** 2 + (s - ly) ** 2 < 36 or not (2 < X < W - 3 and 2 < Y < H - 3) or abs(DEP[Y, X] - y) > 3: continue
        lx, ly = x, s
        for a, b, c in ((0, 0, "#fffbe6"), (1, 0, "#ffe6a8"), (0, 1, "#d08c48"), (1, 1, "#b06c34"), (-1, 0, "#5a301a"), (-1, 1, "#5a301a"), (2, 0, "#5a301a"), (2, 1, "#5a301a"), (0, 2, "#5a301a"), (1, 2, "#5a301a"), (0, -1, "#5a301a"), (1, -1, "#5a301a")): OUT[Y + b, X + a] = hx(c)
    # reflexo da cidade na baía, ponte e nuvens entre as torres
    for y in range(104, 119):
        for x in range(332, 472):
            if doff[int(y * F), x] > 0 and OUT[y, x][2] > OUT[y, x][0] + 40:
                src = OUT[max(0, 2 * 103 - y - 6), x + (1 if y % 4 < 2 else 0)]; OUT[y, x] = OUT[y, x] * (.72 if y % 2 else .52) + src * (.28 if y % 2 else .48)
    for y in range(102, 127):
        for x in range(397, 408): OUT[y, x] = hx("#34549c" if x in (397, 407) else "#ffffff" if x in (398, 406) and y % 3 else "#dfe9fb" if x < 403 else "#c0d0ee")
        if y % 5 < 2: OUT[y, 402] = hx("#54a8ff")
    blit(cloud(34, 11, 31, a=240), 418, 44); blit(cloud(32, 10, 33, a=240), 344, 52); blit(cloud(20, 7, 35, a=240), 379, 40)
    # campo de força (o brilho que corre nele é animado no site)
    yq, xq = np.mgrid[0:H, 0:W]; dm = (np.abs((xq - 402) / 77) ** 2.5 + np.abs((yq - 114) / 111.5) ** 2.5) ** .4; up = yq < 107
    for a, b, c, t in ((.986, 1.008, (222, 252, 255), .95), (.955, .986, (130, 220, 255), .5), (.90, .955, (130, 220, 255), .22), (0, .90, (110, 196, 255), .15)): m = up & (dm >= a) & (dm < b); OUT[m] = OUT[m] * (1 - t) + np.array(c) * t
    hexa = up & (dm < .97) & (dm > .72) & (((yq + (xq // 8 % 2) * 5) % 10 == 0) & (xq % 8 < 6)); OUT[hexa] = OUT[hexa] * .72 + np.array((190, 242, 255)) * .28
    rr = random.Random(9)
    for _ in range(60):
        x, y = rr.randrange(4, W - 6), rr.randrange(3, 60)
        if doff[y * F, x] > 9 and OUT[y, x][0] < 60 and dm[y, x] > 1.03: OUT[y, x:x + 4] = hx("#4a95d6")
def fogs():
    CL = P("#8f9cc8", "#6c78a8", "#525d8c", "#3f4872", "#2a3054"); out = {}
    A = {"typhon": [(x, y) for x in range(130, 350, 15) for y in range(-4, 236, 13) if abs(x - 240) < 40 + max(0, y - 20) * .36 or y < 40 and abs(x - 240) < 60] + [(x, y) for x in range(150, 350, 15) for y in range(230, 288, 13)] + [(x, y) for x in range(306, 432, 15) for y in range(194, 286, 13)], "lethe": [(x, y) for x in range(2, 134, 15) for y in range(128, 284, 13)], "neoastra": [(x, y) for x in range(328, 496, 15) for y in range(4, 122, 13)]}
    for name, spots in A.items():
        rr = random.Random(len(name)); im = Image.new("RGBA", (W + 80, H + 60)); spots.sort(key=lambda t: t[1] + (t[0] * 7) % 11)
        for x, y in spots:
            rx, ry = rr.uniform(14, 23), rr.uniform(9, 14); k = K(52, 34).ell(26, 17, rx, ry, CL, .3)
            for a in range(195, 300, 7): k.dot(26 + (rx - 1.5) * math.cos(math.radians(a)), 17 + (ry - 1.5) * math.sin(math.radians(a)), "#aab6dc")
            im.alpha_composite(k.img(), (max(0, int(x + 14 + rr.uniform(-5, 5))), max(0, int(y + 13 + rr.uniform(-4, 4)))))
        a = np.array(im.crop((40, 30, W + 40, H + 30))); m = a[..., 3] > 0; a[m & ~nd.binary_erosion(m, border_value=1), :3] = CL[4]; out[name] = Image.fromarray(a)
    return out
def paths():
    """rios de lava em pixels de tela, só os trechos visíveis: a luz animada corre por eles"""
    o = []
    for c in lc:
        p = []
        for x, y in c[::3]:
            s = ground(x, y); X, Y = int(round(x)), int(round(s))
            if 0 <= X < W and 0 <= Y < H and abs(DEP[Y, X] - y) < 4 and (not p or (X, Y) != tuple(p[-1])): p.append([X, Y])
        o.append(p)
    return o
if __name__ == "__main__":
    build(); im = Image.fromarray(OUT.clip(0, 255).astype("uint8")); im.quantize(224, dither=0).save("assets/explore/typhon-map.png", optimize=True)
    for n_, f in fogs().items(): f.save(f"assets/explore/fog-{n_}.png", optimize=True)
    # peças animadas (scripts/map-life-v8.js): barcos, dragões e serpente numa folha; trilhas em pixels
    sh = Image.new("RGBA", (112, 42)); [sh.paste(boat(c), (i * 18, 0)) for i, c in enumerate(("#ffffff", "#ffd9c8", "#d8f0ff"))]; sh.paste(kit.dragon(), (56, 0)); sh.paste(kit.dragon(wings=1), (84, 0)); sh.paste(kit.serpent(), (0, 24)); sh.save("assets/explore/life.png", optimize=True)
    kit.scene(); data = {"lava": paths(), "route": kit.route_points(), "boats": {"typhon": BOATS, "elysius": kit.BOATS}}
    pathlib.Path("scripts/map-life-data.js").write_text("/* gerado por scripts/build-typhon-map.py: trilhas e barcos em pixels dos mapas */\nwindow.hhMapLifeData=" + json.dumps(data, separators=(",", ":")) + ";\n")
    im.resize((1440, 900), 0).save("/tmp/ty.png")
