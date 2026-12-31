#!/usr/bin/env python3
"""Sala do Clube de Troca: assets/troca/sala.png (384×192, o fundo) e assets/troca/vidro.png (o que passa na frente das cápsulas).
As medidas das cápsulas e do cano são as mesmas de scripts/troca-viva-v8.js (const GEO)."""
import math, random
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent / "assets/troca"; W, H = 384, 192
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
im = Image.new("RGBA", (W, H), hx("#0c1420")); px = im.load(); rr = random.Random(7)
def P(x, y, c, p=None):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H: (p or px)[x, y] = hx(c) if isinstance(c, str) else c
def tom(x, y, t, C):
    """escolhe na rampa C (0 a 1), pontilhando entre um tom e o outro"""
    t = max(0, min(.9999, t)) * (len(C) - 1); i = int(t); return C[min(len(C) - 1, i + (1 if (t - i) * 16 > B[int(y) % 4][int(x) % 4] else 0))]
ACO = ["#0e1826", "#16243a", "#20344e", "#2f4a66", "#46688a", "#6f95b2", "#b4d2e0"]
PISO = ["#080e18", "#0e1826", "#162638", "#20364c", "#2e4c64"]
OURO = ["#2c1a10", "#5a3418", "#94601f", "#cf9a34", "#f6d873"]
CX, CY = 192, 66
# parede: painéis de aço rebitados, iluminados a partir da máquina
for y in range(120):
    for x in range(W):
        d = math.hypot((x - CX) / 190, (y - CY) / 95); px[x, y] = hx(tom(x, y, .52 - d * .42 + (y < 8) * -.1, ACO[:5]))
for x in range(0, W, 48):
    for y in range(120):
        P(x, y, "#0a1220"); P(x + 1, y, tom(x, y, .62 - abs(x - CX) / 420, ACO[:6]))
    for y in (14, 58, 102):
        for a in (5, 43): P(x + a, y, "#0a1220"); P(x + a, y - 1, "#6f95b2"); P(x + a + 1, y, "#16243a")
for y in (36, 80):
    for x in range(W): P(x, y, "#0a1220"); P(x, y + 1, tom(x, y, .6 - abs(x - CX) / 420, ACO[:6]))
# faixa de advertência gasta e grades de ventilação
for x in range(W):
    for y in range(112, 118): P(x, y, "#12161e" if ((x + y) // 6) % 2 else ("#7c5a1c" if rr.random() < .16 else "#a87a24"))
    P(x, 111, "#0a1220"); P(x, 118, "#060a12"); P(x, 119, "#060a12")
for gx in (10, 346):
    for y in range(44, 74):
        for x in range(gx, gx + 28): P(x, y, "#0a1220" if (y - 44) % 5 < 3 else "#2f4a66")
    for x in range(gx - 1, gx + 29): P(x, 43, "#46688a"); P(x, 74, "#0a1220")
# telões com o mapa das linhas
for sx in (6, 334):
    for y in range(12, 34):
        for x in range(sx, sx + 44):
            b = x in (sx, sx + 43) or y in (12, 33); P(x, y, "#0a1220" if b else "#0c2c34" if (y % 2) else "#0e343c")
    for k in range(3):
        y = 17 + k * 5; X = sx + 5
        while X < sx + 38: P(X, y, "#3cc0a4"); X += 1; y += rr.choice((0, 0, 0, 0, 1, -1)) if 15 < y < 31 else 0
    for _ in range(5): X, Y = sx + rr.randint(6, 36), rr.randint(16, 30); P(X, Y, "#f6d873"); P(X + 1, Y, "#f6d873")
# piso em perspectiva, com o brilho das cápsulas refletido
for y in range(120, H):
    k = (y - 120) / 72
    for x in range(W):
        l = max(0, 1 - math.hypot((x - 116) / 74, (y - 156) / 30)) + max(0, 1 - math.hypot((x - 268) / 74, (y - 156) / 30)); px[x, y] = hx(tom(x, y, .25 + k * .22 + l * .4, PISO))
for i in range(-14, 15):
    for y in range(120, H): P(CX + i * (13 + (y - 120) * .62), y, "#080e18")
z = 1.0
while z < 9:
    y = 112 + 80 / z
    for x in range(W):
        if 120 <= y < H: P(x, y, "#080e18"); P(x, y + 1, tom(x, y, .75, PISO))
    z *= 1.27
def cil(x0, x1, y0, y1, C, luz=.3, topo=0, p=None):
    """peça cilíndrica deitada para a frente: luz à esquerda, borda escura"""
    for x in range(x0, x1 + 1):
        u = (x - x0) / max(1, x1 - x0); c = math.sqrt(max(0, 1 - (u * 2 - 1) ** 2)) * topo
        t = max(0, 1 - abs(u - luz) * 1.7) + (.25 if u > .93 else 0)
        for y in range(y0, y1 + 1): P(x, y + c, tom(x, y, t, C), p)
        P(x, y0 - 1 + c, "#060a12", p); P(x, y1 + 1 + c, "#060a12", p)
    for y in range(y0 - 1, y1 + 2): P(x0 - 1, y, "#060a12", p); P(x1 + 1, y, "#060a12", p)
def cano(pts, r):
    """cano grosso por uma lista de pontos retos"""
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(abs(bx - ax), abs(by - ay)); hor = ay == by
        for i in range(n + 1):
            x = ax + (bx - ax) * i // max(1, n); y = ay + (by - ay) * i // max(1, n)
            for o in range(-r - 1, r + 2):
                c = "#060a12" if abs(o) > r else tom(x + o, y, max(0, 1 - abs((o + r) / (2 * r) - .3) * 1.5), ACO[1:]); P(x + (0 if hor else o), y + (o if hor else 0), c)
            if i % 26 == 13:
                for o in range(-r - 2, r + 3): P(x + (0 if hor else o), y + (o if hor else 0), tom(x, y, 1 - abs(o + 2) / r / 1.4, OURO))
for s in (-1, 1):
    L = CX + s * 76; cano([(L, 34), (L, 15), (CX + s * 20, 15)], 6)
    for a in range(-8, 9):
        for b in range(-8, 9):
            if a * a + b * b < 74: P(L + a, 15 + b, "#060a12" if a * a + b * b > 58 else tom(L + a, 15 + b, .9 - (a + b + 10) / 26, ACO[1:]))
    # cabos no chão, da base até a máquina
    for i in range(60):
        t = i / 59; x = L + (CX + s * 22 - L) * t; y = 160 + math.sin(t * math.pi) * 10 - t * 10
        for o, c in ((-1, "#6f95b2"), (0, "#2f4a66"), (1, "#16243a"), (2, "#060a12")): P(x, y + o, c)
# a máquina: coluna, painel e o anel dourado
cil(CX - 24, CX + 24, 92, 146, ACO[:6], .28, 4); cil(CX - 34, CX + 34, 146, 156, ACO[:6], .28, 5); cil(CX - 20, CX + 20, 4, 30, ACO[:6], .28, 2)
for y in range(102, 126):
    for x in range(CX - 15, CX + 16):
        b = x in (CX - 15, CX + 15) or y in (102, 125); P(x, y, "#060a12" if b else "#0c2430" if y % 2 else "#0e2c38")
for i in range(4):
    for a in range(-3, 4): P(CX - 15 + i * 10 + a // 2, 132, "#060a12")
    for a in range(5): P(CX - 17 + i * 10 + a, 133, ["#c8443c", "#cf9a34", "#3cc0a4", "#46688a"][i]); P(CX - 17 + i * 10 + a, 134, "#060a12")
for y in range(CY - 38, CY + 39):
    for x in range(CX - 38, CX + 39):
        d = math.hypot(x - CX, y - CY); a = math.atan2(y - CY, x - CX); l = .5 - .5 * math.cos(a - math.radians(45))
        if d < 25: P(x, y, tom(x, y, .9 - d / 25, ["#050a14", "#081a28", "#0c2c3c", "#12445a"]))
        elif d < 26.5 or 35.5 <= d < 37: P(x, y, "#060a12")
        elif d < 29: P(x, y, tom(x, y, 1 - l, ACO[1:]))
        elif d < 35.5:
            seg = (a / (2 * math.pi) * 12) % 1; P(x, y, "#2c1a10" if seg < .05 else tom(x, y, l * .85 + (.18 if d > 33.5 else 0), OURO))
# as cápsulas: tampa, base e fundo escuro por dentro
for L in (116, 268):
    for y in range(46, 134):
        for x in range(L - 30, L + 31): P(x, y, tom(x, y, .15 + (y - 46) / 88 * .55 - abs(x - L) / 90, ["#070e1a", "#0a1c2a", "#0e2c3a", "#164656"]))
    cil(L - 33, L + 33, 34, 45, ACO[:7], .26, 2); cil(L - 26, L + 26, 28, 33, OURO, .26, 1)
    cil(L - 34, L + 34, 134, 148, ACO[:7], .26, 4); cil(L - 39, L + 39, 149, 155, ACO[:6], .26, 5)
    for i in range(7): X = L - 27 + i * 9; P(X, 143 + math.sqrt(max(0, 1 - ((X - L) / 34) ** 2)) * 4, "#7cf0d0"); P(X + 1, 143 + math.sqrt(max(0, 1 - ((X - L) / 34) ** 2)) * 4, "#3cc0a4")
# tapetes onde ficam os treinadores
for L in (40, 344):
    for y in range(160, 184):
        for x in range(L - 36, L + 37):
            d = ((x - L) / 36) ** 2 + ((y - 172) / 11) ** 2
            if d < 1: P(x, y, "#060a12" if d > .92 else tom(x, y, .85 - d * .5, ["#1c2c40", "#28425c", "#3a5c7a"]) if d < .74 else "#cf9a34")
im.save(R / "sala.png")
v = Image.new("RGBA", (W, H)); vp = v.load()
for L in (116, 268):
    for y in range(46, 136):
        for x in range(L - 31, L + 32):
            u = (x - L) / 31
            if abs(u) > .97: vp[x, y] = hx("#0a1220")
            elif abs(u) > .9: vp[x, y] = (124, 190, 214, 150)
            elif -.78 < u < -.62 and (y - 46) % 44 < 36: vp[x, y] = (220, 246, 255, 92)
            elif -.56 < u < -.52 and (y - 46) % 44 < 30: vp[x, y] = (220, 246, 255, 60)
            elif .74 < u < .8: vp[x, y] = (180, 226, 240, 60)
            else: vp[x, y] = (110, 190, 214, 14)
v.save(R / "vidro.png")
