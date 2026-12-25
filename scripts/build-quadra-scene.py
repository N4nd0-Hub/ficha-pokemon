#!/usr/bin/env python3
"""Cenário de batalha da quadra do Chalé: assets/arenas/quadra.png (320×160) e quadra-platform.png (128×40), montado com as peças do mundo.
O chão ocupa quase dois terços da tela para os dois Pokémon pisarem na própria quadra: a "plataforma" é só terra gasta."""
import json, math, random
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parent.parent; D = json.loads((R / "scripts/world-atlas-data.js").read_text().split("hhWorldAtlas=")[1].split(";if(typeof")[0]); A = Image.open(R / "assets/world/atlas.png").convert("RGBA")
def sp(n): d = D[n]; return A.crop((d[0], d[1], d[0] + d[2], d[1] + d[3]))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]; W, H = 320, 160; im = Image.new("RGBA", (W, H)); px = im.load()
def grad(y0, y1, C):
    C = [hx(c) for c in C]
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0 - 1) * (len(C) - 1); i = min(int(t), len(C) - 2)
        for x in range(W): px[x, y] = C[i + 1] if (t - i) * 16 > B[y % 4][x % 4] else C[i]
grad(0, 44, ["#5aa4ec", "#8cc8f8", "#d0eefc"]); d = ImageDraw.Draw(im)
for x, y, w in ((22, 7, 40), (232, 4, 46), (276, 18, 26)): [d.ellipse([x + a * w, y + b, x + a * w + w * .5, y + b + 9], fill=hx("#ffffff")) for a, b in ((0, 3), (.28, 0), (.55, 3))]
for cx, r, c in ((60, 90, "#9cc8a8"), (240, 110, "#8cbc9c")): d.ellipse([cx - r, 24, cx + r, 110], fill=hx(c))
for cx, r, c in ((10, 90, "#7cb870"), (160, 100, "#70ac68"), (310, 80, "#7cb870")): d.ellipse([cx - r, 34, cx + r, 110], fill=hx(c))
grad(47, 62, ["#6cb454", "#84c860"])
def put(n, x, b, k=.5): s = sp(n); s = s.resize((round(s.width * k), round(s.height * k)), 0); im.alpha_composite(s, (max(0, int(x - s.width / 2)), max(0, b - s.height))) if x - s.width / 2 >= 0 and x + s.width / 2 <= W else im.alpha_composite(s.crop((max(0, int(s.width / 2 - x)), 0, min(s.width, int(W - x + s.width / 2)), s.height)), (max(0, int(x - s.width / 2)), max(0, b - s.height)))
put("chale2", 118, 56, 1 / 3)
for n, x, y in (("tree1", 14, 55), ("pine0", 40, 54), ("tree0", 60, 53), ("tree3", 178, 53), ("pine2", 202, 55), ("tree0", 228, 54), ("pine0", 256, 53), ("tree1", 280, 55), ("tree0", 310, 54)): put(n, x, y, .5)
for x in range(6, 326, 12): put("cerca", x, 61, .5)
# terra batida
rr = random.Random(4); grad(61, H, ["#c09058", "#d4a86c", "#dcb47c", "#e4bc84", "#e8c48c"]); d = ImageDraw.Draw(im)
for x in range(W):   # beirada: grama desfiada por cima da terra
    h = rr.choice((0, 1, 1, 2, 3)); d.line([(x, 60), (x, 61 + h)], fill=hx("#5c9c48")); d.point((x, 62 + h), hx("#94683c"))
def risco(x, y, w, c): d.line([(x, y), (x + w, y)], fill=hx(c))
for _ in range(330):
    y = int(66 + 93 * rr.random() ** .8); x = rr.randint(-6, W); risco(x, y, 1 + (y - 60) // 12, rr.choice(("#c89c64", "#f0d09c", "#bc8c54", "#d0a068")))
for _ in range(26):   # pedrinhas
    y = rr.randint(70, 156); x = rr.randint(2, W - 5); q = 1 + (y - 60) // 40; d.rectangle([x, y, x + q, y + max(0, q - 1)], fill=hx("#a87c4c")); d.point((x, y), hx("#f8e0b4"))
# linhas de cal em perspectiva: y = -40 + 215 / z, meia largura = 250 / z
Y = lambda z: round(-40 + 215 / z); X = lambda z, u: 160 + u * 250 / z; wt, sh = "#fbf6ea", "#b08450"
def cal(pts, w):
    for o, c in ((1, sh), (0, wt)): d.line([(x, y + o) for x, y in pts], fill=hx(c), width=w)
F, M, N = 2.0, 1.5, .98
cal([(X(F, -1), Y(F)), (X(F, 1), Y(F))], 2); [cal([(X(F, s), Y(F)), (X(1.5, s), Y(1.5)), (X(N, s), Y(N))], 3) for s in (-1, 1)]
for z0, z1 in ((F, 1.83), (1.16, N)): cal([(X(z0, -.42), Y(z0)), (X(z1, -.42), Y(z1)), (X(z1, .42), Y(z1)), (X(z0, .42), Y(z0))], 2)
m = Y(M); cal([(X(M, -1), m), (160 - 58, m)], 2); cal([(160 + 58, m), (X(M, 1), m)], 2)
for o, c in ((1, sh), (0, wt)):   # a bola no centro
    d.ellipse([102, m - 17 + o, 218, m + 19 + o], outline=hx(c), width=2); d.ellipse([140, m - 6 + o, 180, m + 7 + o], outline=hx(c), width=2)
cal([(102, m), (141, m)], 2); cal([(179, m), (218, m)], 2); d.ellipse([152, m - 2, 168, m + 3], fill=hx(wt))
px = im.load(); T = {hx("#c89c64"), hx("#d4a86c")}
for _ in range(620):   # cal gasta
    x, y = rr.randint(0, W - 1), rr.randint(64, H - 1)
    if px[x, y] == hx(wt): px[x, y] = hx(rr.choice(("#ecd8b0", "#e0bc88")))
O = R / "assets/arenas"; im.convert("RGB").save(O / "quadra.png")
# onde cada Pokémon pisa: terra remexida, sem disco
p = Image.new("RGBA", (128, 40)); q = p.load()
for y in range(40):
    for x in range(128):
        r = math.hypot((x - 63.5) / 60, (y - 18) / 15)
        if r < 1 and (1 - r) * 22 > B[y % 4][x % 4]: q[x, y] = hx("#c4965c")[:3] + (150,)
d = ImageDraw.Draw(p)
for _ in range(46): a = rr.uniform(0, 6.28); u = rr.uniform(.1, .95); x, y = 64 + math.cos(a) * 54 * u, 18 + math.sin(a) * 13 * u; d.line([(x, y), (x + rr.randint(2, 6), y)], fill=hx(rr.choice(("#a87848", "#b4844e", "#f0d09c"))))
p.save(O / "quadra-platform.png")
