#!/usr/bin/env python3
"""Cenário de batalha da quadra do Chalé: assets/arenas/quadra.png (320×160) e quadra-platform.png (128×40), montado com as peças do mundo."""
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
grad(0, 62, ["#5aa4ec", "#8cc8f8", "#d0eefc"]); d = ImageDraw.Draw(im)
for x, y, w in ((24, 12, 40), (214, 8, 50), (128, 20, 30)): [d.ellipse([x + a * w, y + b, x + a * w + w * .5, y + b + 10], fill=hx("#ffffff")) for a, b in ((0, 3), (.28, 0), (.55, 3))]
for cx, r, c in ((60, 90, "#9cc8a8"), (230, 110, "#8cbc9c")): d.ellipse([cx - r, 44, cx + r, 130], fill=hx(c))
for cx, r, c in ((10, 90, "#7cb870"), (160, 100, "#70ac68"), (310, 80, "#7cb870")): d.ellipse([cx - r, 54, cx + r, 130], fill=hx(c))
grad(74, 98, ["#6cb454", "#84c860"])
def put(n, x, b, k=.5): s = sp(n); s = s.resize((round(s.width * k), round(s.height * k)), 0); im.alpha_composite(s, (max(0, int(x - s.width / 2)), max(0, b - s.height))) if x - s.width / 2 >= 0 and x + s.width / 2 <= W else im.alpha_composite(s.crop((max(0, int(s.width / 2 - x)), 0, min(s.width, int(W - x + s.width / 2)), s.height)), (max(0, int(x - s.width / 2)), max(0, b - s.height)))
put("chale2", 160, 88, .45)
for n, x, y in (("tree1", 20, 88), ("tree0", 60, 84), ("pine0", 92, 86), ("tree3", 228, 85), ("pine2", 258, 87), ("tree0", 300, 88), ("tree1", 276, 84)): put(n, x, y, .67)
for x in range(10, 312, 12): put("cerca", x, 99, .5)
grad(98, H, ["#c89c64", "#dcb47c", "#ecc890", "#e0b880"]); d = ImageDraw.Draw(im); rr = random.Random(4); [d.point((x, 98), hx("#5c8c44")) or (d.point((x, 99), hx("#5c8c44")) if rr.random() < .5 else None) for x in range(W)]
for _ in range(170): y = rr.randint(101, 158); x = rr.randint(0, W); w = 2 + (y - 100) // 9; d.line([(x, y), (x + w, y)], fill=hx(rr.choice(["#c89c64", "#f4d8a4", "#b88c58"])))
wt, sh = hx("#fbf6ea"), hx("#b88c58")
for o, c in ((1, sh), (0, wt)):
    d.line([(34, 106 + o), (286, 106 + o)], fill=c, width=2); d.line([(34, 106 + o), (-30, 160 + o)], fill=c, width=3); d.line([(286, 106 + o), (350, 160 + o)], fill=c, width=3); d.line([(12, 126 + o), (112, 126 + o)], fill=c, width=2); d.line([(208, 126 + o), (308, 126 + o)], fill=c, width=2)
    d.ellipse([110, 111 + o, 210, 143 + o], outline=c, width=2); d.line([(112, 126 + o), (141, 126 + o)], fill=c, width=2); d.line([(179, 126 + o), (208, 126 + o)], fill=c, width=2); d.ellipse([141, 120 + o, 179, 133 + o], outline=c, width=2); d.ellipse([153, 124 + o, 167, 129 + o], fill=c)
O = R / "assets/arenas"; im.convert("RGB").save(O / "quadra.png")
p = Image.new("RGBA", (128, 40)); d = ImageDraw.Draw(p); d.ellipse([2, 10, 125, 38], fill=(0, 0, 0, 60)); d.ellipse([4, 6, 123, 34], fill=hx("#8f6a42")); d.ellipse([4, 2, 123, 30], fill=hx("#b88c58")); d.ellipse([7, 3, 120, 28], fill=hx("#ecc890"))
for _ in range(60): a = rr.uniform(0, 6.28); q = rr.uniform(0, .9); x, y = 64 + math.cos(a) * 54 * q, 15 + math.sin(a) * 11 * q; d.line([(x, y), (x + 3, y)], fill=hx(rr.choice(["#d8b078", "#f8dcac"])))
d.ellipse([16, 5, 111, 25], outline=hx("#fbf6ea"), width=2); p.save(O / "quadra-platform.png")
