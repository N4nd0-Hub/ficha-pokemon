#!/usr/bin/env python3
"""Cenário de batalha do Coliseu: assets/arenas/coliseum.png (320×160) e coliseum-platform.png (128×40), montado com as peças do mundo."""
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
grad(0, 40, ["#4a8ee0", "#7cb8f0", "#b8e0fa"]); d = ImageDraw.Draw(im)
for x, y, w in ((30, 10, 34), (226, 6, 44), (150, 16, 26)): [d.ellipse([x + a * w, y + b, x + a * w + w * .5, y + b + 9], fill=hx("#ffffff")) for a, b in ((0, 3), (.28, 0), (.55, 3))]
for x in range(16, 320, 48):   # bandeiras na borda
    d.line([(x, 6), (x, 30)], fill=hx("#7c4e24")); d.polygon([(x + 1, 7), (x + 13, 10), (x + 1, 14)], fill=hx("#d84c44" if x // 48 % 2 else "#4a86d8"))
def half(n, k=.5): a = sp(n); return a.resize((round(a.width * k), round(a.height * k)), 0)
d.rectangle([0, 17, W, 19], fill=hx("#fffdf4")); d.rectangle([0, 20, W, 20], fill=hx("#87705e"))
for r_ in range(2):
    for i, x in enumerate(range(-r_ * 14, W, 36)): im.alpha_composite(half(f"arquib{(i * 3 + r_) % 4}").crop((max(0, -x), 0, 36, 42)), (max(0, x), 11 + r_ * 33))
hz = Image.new("RGBA", (W, 66), (255, 240, 214, 70)); im.alpha_composite(hz, (0, 17)); d = ImageDraw.Draw(im)
d.rectangle([0, 82, W, 85], fill=hx("#fffdf4")); d.rectangle([0, 86, W, 99], fill=hx("#e0cfb0")); [d.line([(x + (r % 2) * 8, 87 + r * 6), (x + (r % 2) * 8, 92 + r * 6)], fill=hx("#b9a283")) for r in range(2) for x in range(0, W, 16)]; d.line([(0, 92), (W, 92)], fill=hx("#b9a283")); d.rectangle([0, 98, W, 99], fill=hx("#87705e"))
grad(100, H, ["#dcb868", "#ecd088", "#f6e0a4", "#f2d894"]); rr = random.Random(4)
for _ in range(150):
    y = rr.randint(102, 158); x = rr.randint(0, W); w = 2 + (y - 100) // 9; d.line([(x, y), (x + w, y)], fill=hx(rr.choice(["#dcb868", "#fff0c4", "#cfa85c"])))
for k, c in ((0, "#bc9250"), (1, "#fff0c4")): d.ellipse([40 + k, 108 + k, 280 - k, 190 - k], outline=hx(c))
def put(n, x, b, k=.5): s = half(n, k); im.alpha_composite(s, (int(x - s.width / 2), b - s.height))
for x in (10, 98, 222, 310): put("colunaG", x, 104, .67)
put("vitoria", 54, 104); put("vitoria", 266, 104);
def menor(n, k):   # reduz sem borrar: poucas cores e contorno refeito
    a = sp(n); a = a.crop((0, 0, a.width, a.height)); w, h = round(a.width * k), round(a.height * k); m = a.getchannel("A").point(lambda v: 255 if v == 255 else 0).resize((w, h), Image.BOX).point(lambda v: 255 if v > 110 else 0)
    c = a.convert("RGB").resize((w, h), Image.LANCZOS).quantize(20, dither=0).convert("RGBA"); c.putalpha(m); o = c.copy(); g = m.load()
    for y in range(h):
        for x in range(w):
            if g[x, y] and any(not (0 <= x + p < w and 0 <= y + q < h and g[x + p, y + q]) for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1))): o.putpixel((x, y), hx("#2c2c36"))
    return o
est = menor("guardiao", .7); im.alpha_composite(est, (160 - est.width // 2, 105 - est.height))
put("pira", 116, 105, .56); put("pira", 204, 105, .56)
O = R / "assets/arenas"; im.convert("RGB").save(O / "coliseum.png")
p = Image.new("RGBA", (128, 40)); d = ImageDraw.Draw(p); d.ellipse([2, 10, 125, 38], fill=(0, 0, 0, 70)); d.ellipse([4, 6, 123, 34], fill=hx("#94703e")); d.ellipse([4, 2, 123, 30], fill=hx("#bc9250")); d.ellipse([7, 3, 120, 28], fill=hx("#f2d894"))
for _ in range(60): a = rr.uniform(0, 6.28); q = rr.uniform(0, .92); x, y = 64 + math.cos(a) * 54 * q, 15 + math.sin(a) * 11 * q; d.line([(x, y), (x + 3, y)], fill=hx(rr.choice(["#dcb868", "#fff0c4"])))
d.ellipse([28, 8, 99, 23], outline=hx("#bc9250")); d.ellipse([29, 9, 98, 22], outline=hx("#fff0c4")); p.save(O / "coliseum-platform.png")
