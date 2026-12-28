#!/usr/bin/env python3
"""Cenario de batalha do Ginasio de Sylphora: assets/arenas/arvore.png (320x160) e arvore-platform.png (128x40), com as pecas de world_builds19.py."""
import json, math, random
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
R = Path(__file__).resolve().parent.parent; D = json.loads((R / "scripts/world-atlas-data.js").read_text().split("hhWorldAtlas=")[1].split(";if(typeof")[0]); A = Image.open(R / "assets/world/atlas.png").convert("RGBA")
def sp(n): d = D[n]; return A.crop((d[0], d[1], d[0] + d[2], d[1] + d[3]))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; W, H = 320, 160
yy, xx = np.mgrid[0:H, 0:W]; a = np.zeros((H, W, 4), np.uint8); a[..., 3] = 255; bay = B[yy % 4, xx % 4]
def idx(m, l, C): C = np.array([hx(c) for c in C]); a[m, :3] = C[np.clip(np.round(l + bay * .9), 0, len(C) - 1).astype(int)[m]]
def noise(s, seed): r = np.random.default_rng(seed); from scipy import ndimage as nd; g = r.random((int(H / s) + 4, int(W / s) + 4)); return nd.map_coordinates(g, [yy / s + 1, xx / s + 1], order=1)
idx(yy < 70, yy / 70 * 3.4, ["#6cb8f0", "#94d0f8", "#bce6fc", "#e4f6f0", "#f4fae0"])
rr = random.Random(3); im = Image.fromarray(a); d = ImageDraw.Draw(im)
for x, y, w in ((30, 10, 46), (236, 14, 52), (138, 4, 30)): [d.ellipse([x + p * w, y + q, x + p * w + w * .5, y + q + 10], fill=(255, 255, 255, 255)) for p, q in ((0, 4), (.26, 0), (.54, 4))]
a = np.array(im)
# copas em camadas, do longe para o perto
for base, amp, C, seed in ((40, 9, ["#b4dca8", "#94c890", "#7cb480"], 1), (50, 11, ["#84c46c", "#5ca858", "#448c50", "#2f7048"], 2), (60, 9, ["#74bc54", "#4c9c48", "#347c40", "#225c3c", "#184434"], 3)):
    n = noise(18, seed) * amp * 2 + noise(6, seed + 9) * 5; m = yy > base - n + amp; idx(m, 1 + (yy - base + n) / 16 + (noise(3, seed + 20) - .5) * 2.6, C)
im = Image.fromarray(a)
def put(n, x, b, k=1): s = sp(n); s = s.resize((round(s.width * k), round(s.height * k)), 0); im.alpha_composite(s, (max(0, int(x - s.width / 2)), max(0, b - s.height)), (max(0, -int(x - s.width / 2)), max(0, s.height - b)))
put("syl_flor", 160, 78, .5)
a = np.array(im)
# tampo do tronco: aneis em perspectiva
v = (yy - 70) / 90; m = yy >= 72 + ((xx - 160) / 160) ** 2 * 7; z = 1 / (.16 + np.clip(v, 0, 1)); X = (xx - 160) / 150 * z * .55; Y = z * .62; r = np.hypot(X, Y - 1.02) * 7 + noise(30, 5) * 1.2; fr = r % 1
l = 1 + (noise(40, 6) - .5) * 1.6 + (noise(3, 7) - .5) * .8 + (1 - v) * .8 + np.where(np.floor(r) % 3 == 0, .5, 0); idx(m, l, ["#f4d69c", "#e4b87a", "#cc9a5c", "#ae7a46", "#8c5e3a"])
lar = .05 + .05 * v; a[m & (fr < lar), :3] = hx("#ae7a46"); a[m & (fr >= lar) & (fr < lar * 1.7), :3] = hx("#f8dfae")
# faixa de folhas na borda do fundo
bd = 72 + ((xx - 160) / 160) ** 2 * 7; f = yy - bd
for lo, hi, c in ((0, 1, "#5c3c2c"), (1, 2, "#f8b830"), (2, 8, "#1f6044"), (8, 9, "#f8b830"), (9, 10, "#8c5e3a")): a[(f >= lo) & (f < hi), :3] = hx(c)
for i in range(-1, 28):
    x0 = i * 12 + 4; u = (xx - x0 - 5) / 5.6; b0 = 77 + ((x0 + 5 - 160) / 160) ** 2 * 7; w = (yy - b0) / 2.6; q = (abs(u) < 1) & (abs(w) < 1 - u * u); a[q, :3] = hx("#94d858" if i % 2 else "#58b04c"); a[q & (w > 0), :3] = hx("#58b04c" if i % 2 else "#34884c")
im = Image.fromarray(a)
put("syl_cant3", 52, 82, .75); put("syl_cant3", 268, 82, .75); put("syl_estand", 92, 86, .75); put("syl_estand", 228, 86, .75); put("syl_botao", 16, 92, .75); put("syl_botao", 304, 92, .75)
d = ImageDraw.Draw(im)
for _ in range(34):   # petalas no chao
    x, y = rr.randrange(W), rr.randrange(94, H - 2); c = rr.choice(("#f2606c", "#ff9c90", "#bc78d0", "#e4a8f0", "#94d858")); d.line([(x, y), (x + 2, y)], fill=hx(c)); d.point((x + 1, y + 1), fill=hx(c))
im.convert("RGB").save(R / "assets/arenas/arvore.png", optimize=True)
s = Image.new("RGBA", (128, 40)); q = sp("syl_plat").crop((0, 0, 126, 40)); s.alpha_composite(q, (1, 1)); s.save(R / "assets/arenas/arvore-platform.png", optimize=True)
