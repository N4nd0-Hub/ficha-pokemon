#!/usr/bin/env python3
"""Cenario de batalha da Grande Concha: assets/arenas/concha.png (320x160) e concha-platform.png (128x40), com as pecas de world_builds20.py."""
import json, math, random
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; D = json.loads((R / "scripts/world-atlas-data.js").read_text().split("hhWorldAtlas=")[1].split(";if(typeof")[0]); A = Image.open(R / "assets/world/atlas.png").convert("RGBA")
def sp(n): d = D[n]; return A.crop((d[0], d[1], d[0] + d[2], d[1] + d[3]))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; W, H = 320, 160
yy, xx = np.mgrid[0:H, 0:W]; a = np.zeros((H, W, 4), np.uint8); a[..., 3] = 255; bay = B[yy % 4, xx % 4]
def idx(m, l, C): C = np.array([hx(c) for c in C]); a[m, :3] = C[np.clip(np.round(l + bay * .9), 0, len(C) - 1).astype(int)[m]]
def noise(s, seed): r = np.random.default_rng(seed); g = r.random((int(H / s) + 4, int(W / s) + 4)); return nd.map_coordinates(g, [yy / s + 1, xx / s + 1], order=1)
# abobada: gomos da concha abrindo do alto, azulados pela agua; no meio, a boca por onde o mar entra
ang = np.arctan2(xx - 159.5, yy + 46) * 13; u = (ang % 1) * 2 - 1; d = np.hypot(xx - 159.5, (yy + 46)); gr = (d + noise(14, 2) * 7) % 17
idx(yy >= 0, 1.5 + u * 1.1 + np.abs(xx - 159.5) / 160 * 1.6 + np.where(gr < 2, .9, 0) + (noise(5, 3) - .5) * .5, ["#dcc4f0", "#b4a4e4", "#8c88d0", "#686cb8", "#4c509c", "#343878"]); a[(np.abs(u) > .93), :3] = hx("#343878")
b_ = ((xx - 159.5) / 112) ** 2 + ((yy - 66) / 58) ** 2 + (np.abs(((np.arctan2(yy - 66, xx - 159.5) * 3.2) % 1) * 2 - 1) ** 2) * .07; idx(b_ < 1.1, 1.2 + b_ * 1.4, ["#ffe4ec", "#f4b0c8", "#c47cac", "#8c5490"]); idx(b_ < 1, yy / 80 * 3.2 + (noise(30, 4) - .5) * .8, ["#c4fcf8", "#84e8f0", "#4cc8e4", "#2ca0cc", "#207cb0"])
for x0, w in ((92, 9), (128, 15), (176, 11), (214, 8)):   # luz descendo
    m = (np.abs(xx - x0 - (yy * .32)) < w * (.5 + yy / 150)) & (yy < 96); c = a[m, :3].astype(int); a[m & ((xx + yy) % 2 == 0), :3] = np.minimum(255, a[m & ((xx + yy) % 2 == 0), :3].astype(int) + 26).astype(np.uint8)
for base, amp, C, seed in ((62, 12, ["#58b4d4", "#4498c4", "#347cb0"], 5), (72, 10, ["#4488bc", "#3470a8", "#285890"], 6)):   # recifes ao longe
    n = noise(12, seed) * amp * 2 + noise(4, seed + 9) * 6; m = (yy > base - n + amp) & (b_ < 1); idx(m, 1 + (yy - base + n) / 14, C)
im = Image.fromarray(a); rr = random.Random(8)
def put(n, x, b, k=1): s = sp(n); s = s.resize((round(s.width * k), round(s.height * k)), 0); X, Y = int(x - s.width / 2), b - s.height; im.alpha_composite(s, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
put("son_kelp2", 26, 92, .8); put("son_kelp0", 294, 92, .8); put("son_kelp1", 62, 86, .75); put("son_kelp1", 262, 86, .75); put("son_concha", 160, 88, .5)
a = np.array(im)
bd = 76 + ((xx - 160) / 160) ** 2 * 6; m = yy >= bd; v = np.clip((yy - 74) / 86, 0, 1); z = 1 / (.17 + v); X = (xx - 160) / 150 * z * .55; Y = z * .62; r = np.hypot(X, Y - 1.02) * 9; k = np.floor(r); per = np.maximum(5, np.round((k + 1) * 6.283 * .9)); an = np.arctan2(Y - 1.02, X); q = (an / 6.2832 + .5) * per + (k % 2) * .5; cor = (np.sin(k * 12.9898 + np.floor(q) * 78.233) * 43758.5) % 1; fr = r % 1; fq = q % 1
idx(m, 1.25 + (cor - .5) * 1.5 + (1 - v) * .7 + (noise(40, 6) - .5) * .8, ["#d8fbf4", "#90e8dc", "#50c8cc", "#349cb4", "#287c9c"]); a[m & (cor > .92), :3] = hx("#f4b0bc"); a[m & ((fr < .10 + .05 * (1 - v)) | (fq < .10)), :3] = hx("#287c9c"); a[m & (fr >= .12) & (fr < .2) & (fq > .12), :3] = hx("#d8fbf4")
f = yy - bd
for lo, hi, c in ((0, 1, "#4a2c58"), (1, 3, "#ffdcd8"), (3, 4, "#cc82a4"), (4, 5, "#f8ac38"), (5, 12, "#1c5c80"), (12, 13, "#f8ac38"), (13, 14, "#287c9c")): a[(f >= lo) & (f < hi), :3] = hx(c)
w = np.sin(xx / 14 * 6.283) * 2.2 + 8.6; a[(f >= 5) & (f < 12) & (f > w), :3] = hx("#40c0c4"); a[(f >= 5) & (f < 12) & (np.abs(f - w) < .75), :3] = hx("#ecf6ff")
im = Image.fromarray(a)
put("son_rec3a", 44, 92, .8); put("son_rec3b", 276, 92, .8); put("son_estand", 92, 92, .75); put("son_estand", 228, 92, .75); put("son_perola", 12, 100, .75); put("son_perola", 308, 100, .75)
a = np.array(im)
for _ in range(26):   # bolhas
    x, y, s = rr.randrange(4, W - 8), rr.randrange(4, 120), rr.choice((2, 2, 3)); 
    for i in range(s): a[y, x + i, :3] = a[y + s, x + i, :3] = a[y + i, x - 1 + (0), :3] = a[y + i, x + s, :3] = (232, 255, 255)
Image.fromarray(a).convert("RGB").save(R / "assets/arenas/concha.png", optimize=True)
s = Image.new("RGBA", (128, 40)); s.alpha_composite(sp("son_plat").crop((0, 0, 126, 40)), (1, 1)); s.save(R / "assets/arenas/concha-platform.png", optimize=True)
