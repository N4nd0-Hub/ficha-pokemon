#!/usr/bin/env python3
"""Cenario de batalha da catedral-arena: assets/arenas/catedral.png (320x160) e catedral-platform.png (128x40)."""
import json, math, random
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; D = json.loads((R / "scripts/world-atlas-data.js").read_text().split("hhWorldAtlas=")[1].split(";if(typeof")[0]); A = Image.open(R / "assets/world/atlas.png").convert("RGBA"); CAT = Image.open(R / "assets/world/catedral.png").convert("RGBA"); NP = Image.open(R / "assets/world/npcs.png").convert("RGBA")
def sp(n): d = D[n]; return A.crop((d[0], d[1], d[0] + d[2], d[1] + d[3]))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; W, H = 320, 160; yy, xx = np.mgrid[0:H, 0:W]; bay = B[yy % 4, xx % 4]
def noise(s, seed): r = np.random.default_rng(seed); g = r.random((int(H / s) + 4, int(W / s) + 4)); return nd.map_coordinates(g, [yy / s + 1, xx / s + 1], order=1)
im = Image.new("RGBA", (W, H)); im.paste(CAT.crop((188, 0, 988, 190)).resize((W, 76), 0), (0, 0)); a = np.array(im); a[..., 3] = 255; im = Image.fromarray(a)
def idx(m, l, C): C = np.array([hx(c) for c in C]); a[m, :3] = C[np.clip(np.round(l + bay * .85), 0, len(C) - 1).astype(int)[m]]
CAL = ["#fbf2dc", "#e6d8bc", "#c8b496", "#a48e78", "#786660", "#4a4048"]
rr = random.Random(12); Q = [r for r in range(1, 36) if r not in (9, 10, 13, 32)]
def miudo(q, k):   # o morador em metade do tamanho: cada ponto fica com a cor mais escura ou mais comum do pedaco
    d = np.array(NP.crop((0, q * 48, 32, q * 48 + 48))); o = np.zeros((24, 16, 4), np.uint8)
    for y in range(24):
        for x in range(16):
            c = d[y * 2:y * 2 + 2, x * 2:x * 2 + 2].reshape(-1, 4); v = c[c[:, 3] > 0]
            if len(v) >= 2: u, n = np.unique(v[:, :3], axis=0, return_counts=True); l = u.sum(1); o[y, x, :3] = u[np.argmax(n * 1000 + l * (.5 if 9 <= y <= 11 else .1))]; o[y, x, 3] = 255
    return Image.fromarray(o)
# arquibancada: quatro degraus curvos com gente em pe, abrindo no meio para o altar
for k, y0 in enumerate((46, 58, 70, 82)):
    a = np.array(im); q2 = ((xx - 160) / 160) ** 2; base = y0 - q2 * (9 - k); lado = np.abs(xx - 160) > 44 - k * 2; f = yy - base; m = (f >= 0) & (f < 16) & lado; idx(m & (f < 4), 1 + f / 6 + (noise(5, 3) - .5) * .7, CAL); idx(m & (f >= 4), 3 + (noise(5, 4) - .5) * .8 + (np.abs((xx + k * 9) % 22) < 1) * 1.2, CAL); a[m & (f < 1), :3] = hx("#fffdf0"); im = Image.fromarray(a)
    for x in range(6 + (k % 2) * 6, W, 12):
        if abs(x - 160) < 54 - k * 2 or rr.random() < .1: continue
        d = miudo(rr.choice(Q), k); y = int(y0 - ((x - 160) / 160) ** 2 * (9 - k)) + 3 - rr.choice((0, 0, 0, 0, 2, 3)); im.alpha_composite(d, (max(0, x - 8), y - 23), (max(0, 8 - x), 0))
s = sp("seb_altar"); s = s.resize((round(s.width * .42), round(s.height * .42)), 0); im.alpha_composite(s, (160 - s.width // 2, 97 - s.height)); a = np.array(im)
# mureta e areia
bd = 92 - ((xx - 160) / 160) ** 2 * 5; f = yy - bd; m = f >= 0; n = noise(5, 6); idx(m & (f < 12), 2.3 + (n - .5) + (np.abs((xx - 6) % 24) < 1) * 1.4, ["#d4d8e8", "#acb2ca", "#868ca8", "#646a88", "#484c68", "#2e3048"]); a[m & (f < 3), :3] = hx("#e6d8bc"); a[m & (f < 1), :3] = hx("#fffdf0"); a[m & (f >= 3) & (f < 4), :3] = hx("#786660"); a[m & (f >= 11) & (f < 12), :3] = hx("#2e3048")
v = np.clip((yy - 100) / 60, 0, 1); on = np.sin((yy * (1.5 - v * .8) + noise(34, 7) * 22) / (1.6 + v * 2.2)); m = f >= 12; idx(m, 1.5 + on * .6 + (noise(3, 8) - .5) * .9 + (noise(50, 9) - .5) * 1.4 + np.clip(1 - (f - 12) / 5, 0, 1) * 1.6, ["#fff0c4", "#f6dc9e", "#e6c280", "#cca264", "#a47c50"])
r = np.hypot((xx - 160) / 128, (yy - 152) / 40); a[m & (np.abs(r - 1) < .014) & (noise(6, 10) > .25), :3] = hx("#a47c50"); a[m & (np.abs(r - .97) < .012) & (noise(6, 10) > .25), :3] = hx("#fff8dc")
for _ in range(60): x, y, s = rr.randrange(4, W - 6), rr.randrange(110, H - 3), rr.choice((1, 1, 2)); a[y:y + s, x:x + s + 1, :3] = hx("#868ca8"); a[y, x, :3] = hx("#d4d8e8"); a[y + s, x:x + s + 2, :3] = hx("#a47c50")
im = Image.fromarray(a)
def put(n, x, b, k=.75): s = sp(n); s = s.resize((round(s.width * k), round(s.height * k)), 0); X, Y = int(x - s.width / 2), b - s.height; im.alpha_composite(s, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
for s in (-1, 1): put("seb_coluna", 160 + s * 150, 112, .7); put("seb_brasa", 160 + s * 50, 106, .5)
for s in (-1, 1):   # fogo
    x = 160 + s * 50
    for w, h_, c in ((6, 14, "#e8602c"), (4, 10, "#ffa830"), (2, 6, "#ffe468")): [im.putpixel((x + q, 60 - j), hx(c) + (255,)) for j in range(h_) for q in range(-round(w * (1 - (j / h_) ** 1.5)), round(w * (1 - (j / h_) ** 1.5)) + 1)]
put("seb_rocha0", 38, 124, .8); put("seb_rocha1", 292, 126, .9)
im.convert("RGB").save(R / "assets/arenas/catedral.png", optimize=True); s = Image.new("RGBA", (128, 40)); q = sp("seb_plat"); s.alpha_composite(q.crop((3, 2, 131, 42)), (0, 0)); s.save(R / "assets/arenas/catedral-platform.png", optimize=True)
