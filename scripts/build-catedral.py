#!/usr/bin/env python3
"""Fundo do Ginasio de Altamuralha: assets/world/catedral.png (1176x1368), a catedral-arena inteira, em pontos.
Medidas repetidas em scripts/ginasio-v8.js (plateia) e scripts/world-maps-altamuralha.js (onde se anda)."""
import math, random
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; W, H = 49 * 24, 57 * 24; CX, CY = 588, 636; SX, SY = 300, 200; NT, PX, PY, ALT = 5, 34, 30, 10; BX, BY = SX + 26, SY + 18
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); P = lambda *a: [hx(c) for c in a]; yy, xx = np.mgrid[0:H, 0:W]; a = np.zeros((H, W, 3), np.uint8)
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; bay = B[yy % 4, xx % 4]
def noise(s, seed, ay=1.): r = np.random.default_rng(seed); g = r.random((int(H / (s * ay)) + 5, int(W / s) + 5)); return nd.map_coordinates(g, [yy / (s * ay) + 1, xx / s + 1], order=1)
def idx(m, l, C, k=.85): C = np.array(C, np.uint8); a[m] = C[np.clip(np.round(l + bay * k), 0, len(C) - 1).astype(int)[m]]
def put(m, c): a[m] = hx(c) if isinstance(c, str) else c
def box(x0, y0, x1, y1): return (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)
ARD = P("#d4d8e8", "#acb2ca", "#868ca8", "#646a88", "#484c68", "#2e3048"); CAL = P("#fbf2dc", "#e6d8bc", "#c8b496", "#a48e78", "#786660", "#4a4048"); ARE = P("#fff0c4", "#f6dc9e", "#e6c280", "#cca264", "#a47c50"); AZ = P("#6c84a4", "#48607e", "#34485f", "#263444", "#182030"); PRATA = P("#ffffff", "#dce4f0", "#a8b4c8", "#7884a0")
n3, n6, n20, n60 = noise(2.2, 1), noise(6, 2), noise(20, 3), noise(70, 4)
def alvenaria(m, C, bw, bh, l0=1.6, seed=0, oy=0):
    r = np.floor((yy - oy) / bh); o = (r % 2) * bw / 2; q = np.floor((xx + o) / bw); lx, ly = (xx + o) % bw, (yy - oy) % bh; t = (np.sin(q * 12.9 + r * 78.2 + seed) * 43758.5) % 1
    idx(m, l0 + (t - .5) * 1.1 + (n6 - .5) * .9, C); put(m & ((lx < 1) | (ly < 1)), C[min(len(C) - 1, int(l0) + 2)]); put(m & (ly >= 1) & (ly < 2) & (lx >= 1), C[max(0, int(l0) - 1)]); put(m & (ly >= bh - 1), C[min(len(C) - 1, int(l0) + 1)])
# ------------------------------------------------ piso: lajes de ardosia em xadrez, com losangos claros
qx, qy = xx // 24, yy // 24; lx, ly = xx % 24, yy % 24; par = (qx + qy) % 2; idx(np.ones((H, W), bool), 1.9 + par * .9 + (n60 - .5) * 1.1 + (n6 - .5) * .8 + ((np.sin(qx * 5.3 + qy * 9.1) * 999) % 1 - .5) * .6, ARD[:5])
put((lx == 0) | (ly == 0), ARD[4]); put(((lx == 1) | (ly == 1)) & (lx > 0) & (ly > 0), ARD[1]); d = np.abs(lx - 12) + np.abs(ly - 12); m = (qx % 4 == 0) & (qy % 4 == 0); idx(m & (d < 9), 1 + (ly - lx) / 24, CAL); put(m & (d == 9), ARD[5])
# ------------------------------------------------ parede do fundo
PAR = 216; m = yy < PAR; alvenaria(m, ARD, 26, 13, 2.5, 3); idx(m & (yy < 26), 4.2 + (26 - yy) / 26, ARD)
def arco_ogiva(x, y, hw): r = hw * 1.42; return (np.hypot(xx - (x - hw + r), (yy - y)) < r) & (np.hypot(xx - (x + hw - r), (yy - y)) < r) & (yy <= y) & (np.abs(xx - x) < hw)   # so a ponta
def janela(x, y0, y1, hw, seed):
    corpo = lambda e: arco_ogiva(x, y0, hw + e) | ((np.abs(xx - x) < hw + e) & (yy >= y0) & (yy <= y1 + e))
    put(corpo(9), ARD[5]); idx(corpo(8), 1.2 + (xx - x) / 40, ARD); put(corpo(4), ARD[4]); put(corpo(2), ARD[5]); v = corpo(0); rr = np.random.default_rng(seed); C = [P("#ffe89c", "#f8b84c", "#d8802c"), P("#a8ecf4", "#4cb4d4", "#2878a8"), P("#ffb48c", "#e0644c", "#a83440"), P("#c4d8ff", "#6c8ce0", "#3c54a8"), P("#c8f0b0", "#68b870", "#34805c")]
    cx_ = np.floor((xx - x + 200) / 9); cy_ = np.floor((yy + ((xx - x + 200) % 18 > 9) * 6) / 13); k = ((np.sin(cx_ * 7.7 + cy_ * 3.1 + seed) * 4375.5) % 1 * 5).astype(int); l = 1 + (n3 - .5) * 1.2 + (yy - y0) / 160 - .4 + bay
    for i in range(5): t = v & (k == i); a[t] = np.array(C[i], np.uint8)[np.clip(np.round(l), 0, 2).astype(int)[t]]
    put(v & ((np.abs(xx - x + 200 - 200) % 9 < 1) | ((yy + ((xx - x + 200) % 18 > 9) * 6) % 13 < 1)), "#2a2438"); put(v & (np.abs(xx - x) < 1.6), ARD[2])
    # montanha no alto de cada vitral
    t = v & (yy > y0 + 4) & (yy < y0 + 30) & (np.abs(xx - x) < (yy - y0 - 4) * .62); put(t & (np.abs(xx - x) >= (yy - y0 - 4) * .62 - 1.6) | t & (yy > y0 + 27), "#2a2438"); q_ = t & (np.abs(xx - x) < (yy - y0 - 4) * .62 - 1.6) & (yy <= y0 + 27); put(q_, "#5c78a0"); put(q_ & (xx > x + 1), "#40587c"); put(q_ & (yy < y0 + 14 + (np.abs(xx - x) % 6)), "#ffffff")
    put(box(x - hw - 13, y1 + 9, x + hw + 13, y1 + 11), CAL[0]); put(box(x - hw - 13, y1 + 12, x + hw + 13, y1 + 15), CAL[2]); put(box(x - hw - 11, y1 + 16, x + hw + 11, y1 + 17), ARD[5])
JAN = [66, 186, 306, 426, 750, 870, 990, 1110]
for i, x in enumerate(JAN): janela(x, 78 if i not in (3, 4) else 96, 168, 27 if i not in (3, 4) else 20, i * 13 + 5)
def pilastra(x, w, y0, y1, C=CAL):
    m = box(x - w, y0, x + w, y1); u = (xx - x) / w; idx(m, 1.4 + u * 1.7 + np.abs(((u + 1) * 2.5) % 1 - .5) * 1.2, C); put(box(x - w, y0, x - w, y1) | box(x + w, y0, x + w, y1), C[5])
    for yq, e, h_ in ((y0, 5, 9), (y1 - 14, 5, 14), (y0 + 14, 2, 3)): idx(box(x - w - e, yq, x + w + e, yq + h_), .8 + u + (yy - yq) / h_ * 1.3, C); put(box(x - w - e, yq + h_, x + w + e, yq + h_), C[5]); put(box(x - w - e, yq, x + w + e, yq), C[0])
for x in (6, 126, 246, 366, 810, 930, 1050, 1170): pilastra(x, 10, 34, 214)
for x in range(6, 1171, 120):   # arcos cegos ligando as pilastras no alto
    if x == 486 or x == 606: continue
    q = np.hypot((xx - x - 60) / 58, (yy - 46) / 40); m = (q > .93) & (q < 1.04) & (yy < 46) & (np.abs(xx - x - 60) < 54); idx(m, 1.4 + (xx - x - 60) / 60, CAL)
# rosacea
RX, RY, RR = 588, 104, 88; r = np.hypot(xx - RX, yy - RY); t = np.arctan2(yy - RY, xx - RX); m = r < RR + 13; put(m, ARD[5]); idx(r < RR + 12, 1.2 + (xx - RX + yy - RY) / 150 + (np.abs(((t / 6.2832 * 36) % 1) - .5) < .12) * 1.3, CAL); put(r < RR + 2, CAL[4]); put(r < RR, "#241e34")
def vidro(m, C, k): a[m] = np.array(P(*C), np.uint8)[np.clip(np.round(1.2 + (n3 - .5) * 1.3 + k + bay), 0, len(C) - 1).astype(int)[m]]
pet = (t / 6.2832 * 12) % 1; ip = np.floor((t / 6.2832 * 12) % 12).astype(int); w_ = np.abs(pet - .5) * 2
m1 = (r > 26) & (r < 60) & (w_ < .84 * np.sqrt(np.clip(1 - ((r - 45) / 17) ** 2, 0, 1)) + .1 * (r > 40)); vidro(m1 & (ip % 2 == 0), ("#ffe89c", "#f8b84c", "#d8802c", "#a85424"), (r - 40) / 30); vidro(m1 & (ip % 2 == 1), ("#c4e4ff", "#6cacec", "#3c70b8", "#284c88"), (r - 40) / 30)
p2 = (t / 6.2832 * 12 + .5) % 1; dx = (p2 - .5) * 6.2832 / 12 * 74; m2 = np.hypot(dx, r - 73) < 12; vidro(m2, ("#ffb48c", "#e0644c", "#a83440", "#702438"), (r - 73) / 14); put(np.hypot(dx, r - 73) < 4, "#ffe89c"); p3 = (t / 6.2832 * 24 + .5) % 1; m3 = np.hypot((p3 - .5) * 6.2832 / 24 * 82, r - 84) < 3.4; put(m3 & ~m2, "#8ce0e8")
vidro(r < 21, ("#fff8d8", "#ffe08c", "#f0a840"), r / 20); put((r >= 21) & (r < 25), CAL[1]); q = (yy > RY - 11) & (yy < RY + 9) & (np.abs(xx - RX) < (yy - RY + 11) * .85); put(q, "#48607e"); put(q & (yy < RY - 4), "#ffffff"); put(np.abs(r - 61.5) < 1, CAL[2])
# rodape e degraus do altar
alvenaria(box(0, 190, W, 215), ARD, 36, 13, 3, 9, 190); put(box(0, 188, W, 190), ARD[1]); put(box(0, 214, W, 216), ARD[5]); q = (yy >= 216) & (yy < 236); a[q] = (a[q] * (.62 + .38 * ((yy[q] - 216) / 20))[:, None]).astype(np.uint8)
# ------------------------------------------------ arquibancada: degraus em oval, cada um mais alto que o de dentro
E = lambda k, h=None: np.hypot((xx - CX) / (BX + k * PX), (yy - (CY - ALT * (k if h is None else h))) / (BY + k * PY)); an = np.arctan2((yy - CY) / BY, (xx - CX) / BX); norte = yy < CY
fora = E(NT, 0) < 1; topo = E(NT, NT) < 1; muro = fora & ~topo & (yy > CY - 40)   # parede de fora, que so aparece no lado de ca
prof = yy - (CY - ALT * NT + (BY + NT * PY) * np.sqrt(np.clip(1 - ((xx - CX) / (BX + NT * PX)) ** 2, 0, 1))); ang = an / 6.2832 * 60
sm = nd.binary_dilation(fora | topo, iterations=9) & ~(fora | topo); a[sm & (yy > CY - 300)] = (a[sm & (yy > CY - 300)] * .66).astype(np.uint8)
idx(muro, 2.2 + np.abs(xx - CX) / 520 * 1.2 + (n6 - .5) * .9 + (np.abs(ang % 1 - .5) < .08) * 1.6, CAL); put(muro & (np.abs(ang % 1 - .5) < .03), CAL[5]); put(muro & (prof > 6) & (prof < 9), CAL[4]); put(muro & (prof > 4) & (prof <= 6), CAL[0])
m = muro & (prof > 14) & (prof < 44) & (np.abs(ang % 1) - .5 != 0) & (np.abs((ang % 1) - 1 * ((ang % 1) > .5)) < .27); put(m, "#1c1a28"); put(m & (prof < 16.5), CAL[4])
for k in range(NT):
    dentro = E(NT, NT) < 1; ab = E(k, k - 1 if k else 0); ac = E(k, k); m = dentro & (ac >= 1) | (dentro & (ab >= 1) & norte)
    esp = dentro & (ab >= 1) & (ac < 1) & norte if k else np.zeros_like(m); idx(esp, 3.1 + (n6 - .5) * .8 + (xx - CX) / 700, CAL); put(esp & (E(k, k - .25) >= 1) & (E(k, k - .12) < 1), CAL[4])
    m = dentro & (ac >= 1); l = 1.25 + (n6 - .5) * .7 + (n60 - .5) * .7 + np.where(norte, 0, .35) + (np.abs(((an / 6.2832) * (46 + k * 5)) % 1 - .5) < .018) * 1.6; idx(m, l, CAL); bx_, by_ = BX + k * PX, BY + k * PY
    g = (ac - 1) * np.minimum(bx_, by_); put(m & (g < 1.6), CAL[0]); put(m & (g >= 1.6) & (g < 3), CAL[1]); put(m & ~norte & (g < .9), CAL[4])
    sb = m & norte & (E(k + 1, k) > 1 - 6 / by_) & (E(k + 1, k) < 1); a[sb] = (a[sb] * .82).astype(np.uint8)
g = (1 - E(NT, NT)) * (BY + NT * PY); put((g > 0) & (g < 2), CAL[5]); put((g >= 2) & (g < 6), CAL[0]); put((g >= 6) & (g < 8), CAL[3])
for ce in (-2.42, -.72, .72, 2.42, 0, math.pi):   # escadas entre os setores
    co, si = math.cos(ce), math.sin(ce); lar = np.abs(-(xx - CX) * si * BY + (yy - CY + 25) * co * BX) / math.hypot(si * BY, co * BX); m = (E(NT, NT) < 1 - .012) & (E(0, 0) > 1) & (lar < 12) & (((xx - CX) * co * BY + (yy - CY + 25) * si * BX) > 0)
    rad = np.hypot((xx - CX) / BX, (yy - CY + 14) / BY) * 24; idx(m, 1.6 + (rad % 1) * 1.8, CAL); put(m & (rad % 1 > .86), CAL[4]); put(m & (lar > 10.4), CAL[4])
# ------------------------------------------------ mureta da arena e areia
b0 = E(0, 0) < 1; idx(b0, 2.6 + (n6 - .5) * .8, CAL); I = lambda e, h=0: np.hypot((xx - CX) / (SX + e), (yy - CY - h) / (SY + e * .8)); m = b0 & (I(8) >= 1); idx(m, 1 + (n6 - .5) * .7 + (np.abs((an / 6.2832 * 64) % 1 - .5) < .03) * 1.6, CAL); put(b0 & (E(0, 0) > 1 - 1.6 / BY), CAL[4])
face = b0 & (I(8) < 1) & (I(0, 9) >= 1) & norte; idx(face, 2.7 + (n6 - .5) * .7 + (np.abs((an / 6.2832 * 64) % 1 - .5) < .05) * 1.4, ARD); put(face & (I(6, 1) < 1) & (I(5, 2) >= 1), PRATA[1]); put(face & (np.abs((an / 6.2832 * 64 + .5) % 1 - .5) < .11) & (I(3, 5) < 1) & (I(1.4, 8) >= 1), PRATA[2])
ar = (I(0, 9) < 1) | ((I(8) < 1) & ~norte); on = np.sin((yy + noise(26, 7) * 34 + noise(60, 8) * 40) / 5.2); raio = np.hypot((xx - CX) / SX, (yy - CY - 6) / SY); l = 1.35 + on * .55 + (n3 - .5) * .9 + (n60 - .5) * 1.2 + raio ** 6 * 1.3; idx(ar, l, ARE)
sb = ar & norte & (I(0, 21) >= 1); a[sb] = (a[sb] * .80).astype(np.uint8); put(ar & ~norte & (I(8) > 1 - .010), CAL[4])
for rr_, c in ((.80, ARE[3]), (.785, ARE[0])): put(ar & (np.abs(raio - rr_) < .0055) & (noise(9, 11) > .25), c)
# brasao de pedra afundado na areia: montanha dentro do anel, com areia por cima
R2 = np.hypot(xx - CX, (yy - CY - 6) * 1.5); vis = noise(15, 12) * .75 + n3 * .25 > .30
idx(ar & vis & (R2 < 104) & (R2 > 88), 1.7 + (n6 - .5) + (np.abs((np.arctan2((yy - CY - 6) * 1.5, xx - CX) / 6.2832 * 28) % 1 - .5) < .05) * 1.7, ARD); put(ar & vis & ((np.abs(R2 - 104) < 1.2) | (np.abs(R2 - 88) < 1.2)), ARD[4]); X, Y = xx - CX, (yy - CY - 6) * 1.5
def pico(x, h_, w): return (Y < 44) & (Y > 44 - h_) & (np.abs(X - x) < (Y - 44 + h_) * w)
for x, h_, w in ((-34, 62, .62), (36, 54, .66), (0, 96, .56)):
    m = ar & vis & pico(x, h_, w) & (R2 < 84); idx(m, 1.7 + (X - x) / 26 + (n6 - .5), ARD); put(m & (Y < 44 - h_ * .66 + np.abs(((X - x) % 12) - 6)), PRATA[0]); put(m & ~nd.binary_erosion(m, iterations=1), ARD[4])
rr = random.Random(6)
for _ in range(150):   # pedrinhas e marcas de luta
    q = rr.random() * 6.283; e = rr.uniform(.2, .96); x, y = int(CX + math.cos(q) * e * SX), int(CY + 6 + math.sin(q) * e * SY * .95)
    if not ar[y, x]: continue
    s = rr.choice((1, 1, 2, 3)); a[y:y + s, x:x + s + 1] = ARD[2]; a[y, x:x + s] = ARD[0]; a[y + s, x:x + s + 2] = ARE[4]
for _ in range(16):
    q = rr.random() * 6.283; e = rr.uniform(.3, .85); x, y = CX + math.cos(q) * e * SX, CY + math.sin(q) * e * SY; g = rr.uniform(-.5, .5)
    for z in range(3):
        for i in range(rr.randrange(14, 30)): X_, Y_ = int(x + i * math.cos(g)), int(y + z * 5 + i * math.sin(g)); a[Y_, X_] = ARE[4] if ar[Y_, X_] else a[Y_, X_]; a[Y_ + 1, X_] = ARE[0] if ar[Y_ + 1, X_] else a[Y_ + 1, X_]
# ------------------------------------------------ abertura do fundo: tablado e degraus ate a areia
m = box(CX - 108, 216, CX + 107, CY - SY - 1) ; idx(m, 1.5 + (n6 - .5) * .8 + par * .5, CAL); put(m & ((lx == 0) | (ly == 0)), CAL[3]); put(m & ((lx == 1) | (ly == 1)), CAL[0])
for s in (-1, 1): x = CX + s * 105; m = box(min(x - 5, x + 5), 226, max(x - 5, x + 5), CY - SY + 6); idx(m, 1.4 + (xx - x) / 5, CAL); put(box(int(x - 6), 226, int(x - 6), CY - SY + 6) | box(int(x + 6), 226, int(x + 6), CY - SY + 6), CAL[5])
for i in range(4): y = CY - SY - 22 + i * 8; m = box(CX - 98, y, CX + 97, y + 7); idx(m, .7 + (yy - y) / 7 * 1.6 + (n6 - .5) * .5, CAL); put(box(CX - 98, y + 7, CX + 97, y + 7), CAL[4])
def tapete(x0, x1, y0, y1):
    m = box(x0, y0, x1, y1); idx(m, 1.6 + (n3 - .5) * .9 + ((xx + yy) % 6 < 1) * .5, AZ); e = np.minimum(xx - x0, x1 - xx); put(m & (e < 1), AZ[4]); put(m & (e >= 3) & (e < 5), PRATA[2]); put(m & (e == 3), PRATA[1]); c_ = (x0 + x1) / 2; d_ = np.abs(xx - c_) + np.abs((yy - y0) % 48 - 24); put(m & (d_ < 11) & (d_ >= 9), PRATA[2]); put(m & ((yy - y0) % 48 > 17) & ((yy - y0) % 48 < 29) & (np.abs(xx - c_) < ((yy - y0) % 48 - 17) * .55), PRATA[1])
tapete(CX - 30, CX + 29, 270, CY - SY - 23)
# ------------------------------------------------ corredor da nave: corta a arquibancada ate a areia
y0 = CY + SY - 10; m = box(CX - 42, y0, CX + 41, CY + BY + NT * PY + 4); idx(m, 1.9 + (n6 - .5) * .8 + par * .7, ARD); put(m & ((lx == 0) | (ly == 0)), ARD[4]); put(m & (yy < y0 + 26) & (I(8) < 1), ARE[2]); idx(m & (yy < y0 + 30) & (noise(5, 14) > (yy - y0) / 34), 1.7 + on * .5 + (n3 - .5), ARE)
for s in (-1, 1):
    x = CX + s * 47; m = (np.abs(xx - x) <= 5) & (yy > y0 + 8) & (yy < CY + BY + NT * PY + 6); idx(m, 1.1 + (xx - x) / 6 + (n6 - .5) * .5, CAL); put(m & (np.abs(xx - x) > 4), CAL[5]); put(m & (yy % 26 == 0), CAL[4])
tapete(CX - 30, CX + 29, CY + BY + NT * PY - 40, H - 25)
# ------------------------------------------------ luz dos vitrais no chao e paredes de fora
def luz(x, y, w, h_, C, inc):
    for i, c in enumerate(C):
        u = (xx - x - (yy - y) * inc); m = (u > i * w / len(C)) & (u < (i + 1) * w / len(C) - 2) & (yy > y) & (yy < y + h_) & ((yy - y) % 26 > 2) & ~fora & ~topo & ((xx + yy) % 2 == 0); a[m] = np.minimum(255, a[m] * .55 + np.array(hx(c)) * .55).astype(np.uint8)
CO = ("#ffc860", "#70c8e8", "#f08060"); luz(40, 238, 60, 100, CO, .1); luz(1076, 238, 60, 100, CO[::-1], -.1)
for y in (1070, 1200): luz(70, y, 84, 74, CO, .35); luz(1030, y, 84, 74, CO[::-1], -.35)
for x0, x1 in ((0, 13), (W - 14, W - 1)): m = box(x0, 216, x1, H - 1); idx(m, 4.1 + (n6 - .5), ARD); x = x1 if x0 == 0 else x0; put(box(x, 216, x, H - 1), ARD[1])
m = box(0, H - 24, W - 1, H - 1) & ~box(CX - 36, H - 24, CX + 35, H - 1); idx(m, 4.1 + (n6 - .5), ARD); put(m & (yy == H - 24), ARD[1]); tapete(CX - 30, CX + 29, H - 25, H - 1)
for s in (-1, 1): x = CX + s * 42; m = (np.abs(xx - x) < 7) & (yy > H - 46); idx(m, 1.2 + (xx - x) / 7, CAL); put(m & (np.abs(xx - x) > 5), CAL[5])
im = Image.fromarray(a); im.quantize(200, method=2, dither=0).save(R / "assets/world/catedral.png"); print((R / "assets/world/catedral.png").stat().st_size)
