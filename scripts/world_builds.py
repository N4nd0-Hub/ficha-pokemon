# ================================================================== Altamuralha
# base arenito, reboco creme com vigas, telhas vermelhas/verdes; muralha de blocos; Grande Salão com cúpula turquesa
def sign(c, x, y, icon, bg=WOOD):
    """plaquinha pendurada"""
    c.box(x - 1, y - 4, x + 13, y - 3, IRON[3]); c.box(x, y - 2, x + 12, y + 9, bg[1]); c.box(x, y - 2, x + 12, y - 2, bg[0]); c.box(x, y + 9, x + 12, y + 9, bg[4]); c.box(x + 12, y - 2, x + 12, y + 9, bg[3])
    for (a, b), k in icon.items(): c.dot(x + a + 2, y + b, k)
    q = C(c.w, c.h); q.box(x, y - 2, x + 12, y + 9, bg[5]); return c
def ic(rows, pal): return {(i, j): pal[ch] for j, r in enumerate(rows) for i, ch in enumerate(r) if ch in pal}
HEART = ic([".rr.rr..", "rwrrrrr.", "rrrrrrr.", ".rrrrr..", "..rrr...", "...r...."], {"r": "#e0405a", "w": "#ffd0d8"})
BAG = ic(["..kkk...", ".k...k..", "bbbbbbb.", "bwbbbbb.", "bbbbbBb.", "bbbbbBb.", ".BBBBB.."], {"k": "#3a4a7c", "b": "#4a86d8", "w": "#c8e4ff", "B": "#2f5cA4"})
ANV = ic(["kkkkkkk.", ".kKKKkk.", "..kKk...", "..kKk...", ".kkkkk.."], {"k": "#3b4058", "K": "#747c94"})
BED = ic(["b......b", "bwwrrrrb", "bwwrrrrb", "bbbbbbbb", "b......b"], {"b": "#5c3a26", "w": "#ffffff", "r": "#d8504a"})
def std(W, D, H, R, extra=40, side=46): cw, ch = W + side, int(H + R + D * KY + extra); return House(cw, ch, 14, ch - 8)
def end(s, name, W, D, fw, fd, out="#2e1e22", **k):
    s.done(out, W, D); e = dict(k)
    if hasattr(s, "dx"): e["door"] = int((s.dx - 14 + (fw * T - W) / 2) // T)
    if hasattr(s, "smoke"): e["smoke"] = [int(s.smoke[0]), int(s.smoke[1])]
    c = s.c; m = c.a[..., 3] > 0; ys, xs = np.where(m); ax, ay = 14 - (fw * T - W) / 2, s.b
    if "smoke" in e: e["smoke"] = [int(e["smoke"][0] - ax), int(e["smoke"][1] - ay)]
    if k.get("lit"): e["lit"] = [[int(a - ax), int(b - ay)] for a, b in k["lit"]]
    reg(name, c, fw, fd, ax, ay, **e)
def wins(s, L, **k):
    for x, z in L: s.win(x, z, **k)
    return [(s.p(x, z)[0] + 5, s.p(x, z)[1] - 6) for x, z in L]

s = std(110, 72, 42, 34); s.vol(0, 110, 72, 42, 34, PLAST, RED, timber=WOOD, seed=3); s.door(46); L = wins(s, [(12, 14), (84, 14)], shut=TEAL, box=True); s.cover(); s.chimney(74, 50, 22); end(s, "casa0", 110, 72, 5, 3, lit=L)
s = std(90, 80, 46, 40); s.vol(0, 90, 80, 46, 40, PLAST, TEAL, kind="gable", timber=WOOD, seed=5); s.door(37, arch=True); L = wins(s, [(10, 14), (68, 14)], shut=OCHRE, box=True) + wins(s, [(39, 52)], w=12, h=12); s.cover(); end(s, "casa1", 90, 80, 4, 3, lit=L)
s = std(112, 72, 40, 34); s.vol(0, 112, 72, 40, 34, STONE, OCHRE, wt="stone", seed=7); s.door(16, arch=True); L = wins(s, [(52, 14), (82, 14)], shut=RED, box=True); s.cover(); s.chimney(18, 46, 20); end(s, "casa2", 112, 72, 5, 3, lit=L)
s = std(92, 72, 74, 38); s.vol(0, 92, 72, 74, 38, PLAST, RED, kind="gable", timber=WOOD, seed=9); s.door(12); L = wins(s, [(46, 14), (70, 14), (14, 50), (42, 50), (68, 50)], shut=None, box=True); s.cover(); end(s, "casa3", 92, 72, 4, 3, lit=L)
# casa em L: corpo com cumeeira lateral + ala com empena na frente
s = std(136, 96, 42, 34); s.vol(0, 136, 60, 42, 34, PLAST, TEAL, timber=WOOD, seed=11, d0=30); s.cover(); s.chimney(108, 40, 20); s.vol(8, 58, 64, 40, 30, PLAST, TEAL, kind="gable", timber=WOOD, seed=12); L = wins(s, [(30, 14)], shut=RED, box=True); s.cover()
s.c.quad(s.p(76, 24, 30), (0, 0.01), (0, 0.01), lambda *a: a[0], WOOD); o = s.b; s.b = o - 30 * KY; x0 = s.x0; s.x0 = x0 + 30 * KX; s.door(76); L += wins(s, [(106, 14)], shut=RED, box=True); s.b = o; s.x0 = x0; c = s.c; s.dx = 14 + 90; end(s, "casa4", 136, 96, 6, 4, lit=L)
# Centro Pokémon da cidade: casa de cura de telhado coral com coração
s = std(142, 84, 50, 34); s.vol(0, 142, 84, 50, 34, P("#ffffff", "#fbf1e6", "#e6d3c4", "#c4a89c", "#96786e", "#4a3034"), P("#ffb09a", "#f47a68", "#d8524e", "#a83a42", "#742a38", "#3c1420"), seed=13); s.door(61, 20, 30, P("#d6f2ff", "#9cd6f0", "#66a8d4", "#407ca8", "#2c5480"), STONE); L = wins(s, [(14, 16), (36, 16), (96, 16), (118, 16)], w=13, h=15); s.cover(); a = s.p(71, 72, 36)
s.c.ell(a[0], a[1] + 8, 17, 15, P("#ffffff", "#ffffff", "#f6ecec", "#dccccc", "#b09a9e")); [s.c.box(a[0] - 11 + x * 3, a[1] - 1 + y * 3, a[0] - 9 + x * 3, a[1] + 1 + y * 3, k) for (x, y), k in HEART.items()]; end(s, "centro", 142, 84, 7, 4, lit=L)
# Loja: telhado azul, toldo listrado
s = std(118, 78, 46, 34); s.vol(0, 118, 78, 46, 34, PLAST, BLUE, timber=WOOD, seed=15); s.door(80, 18, 27); L = wins(s, [(10, 12), (40, 12)], w=22, h=17); s.cover(); c = s.c; x0, y0 = s.p(4, 36)
for i in range(11): c.poly([(x0 + i * 6, y0), (x0 + i * 6 + 5, y0), (x0 + i * 6 + 3, y0 + 9), (x0 + i * 6 - 3, y0 + 9)], ["#ffffff", "#4a86d8"][i % 2]); c.box(x0 + i * 6 - 3, y0 + 9, x0 + i * 6 + 2, y0 + 10, ["#dce4f4", "#2f5ca4"][i % 2])
c.box(x0 - 3, y0 + 11, x0 + 64, y0 + 11, "#24407c"); sign(c, *[v for v in s.p(101, 34)], BAG); end(s, "loja", 118, 78, 5, 3, lit=L)
# Forja: pedra, chaminé larga, boca de fogo
s = std(116, 74, 44, 30); s.vol(0, 116, 74, 44, 30, STONE, SLATE, wt="stone", seed=17); s.door(78, 18, 27, arch=True); x0, y0 = s.p(14, 0); c = s.c; c.box(x0 - 3, y0 - 30, x0 + 46, y0, WOOD[2]); c.box(x0 - 3, y0 - 30, x0 + 46, y0 - 28, WOOD[0]); c.box(x0, y0 - 26, x0 + 43, y0, "#2a1a1c"); m = ((c.xx - x0 - 22) / 15) ** 2 + ((c.yy - y0 + 2) / 17) ** 2 < 1; m &= c.yy <= y0; c.idx(m, np.digitize(np.hypot((c.xx - x0 - 22) / 15, (c.yy - y0) / 17), [.3, .55, .8]), P("#fff6b8", "#ffc23c", "#f0702c", "#a83420")); c.box(x0 + 2, y0 - 9, x0 + 14, y0 - 6, IRON[1]); c.box(x0 + 5, y0 - 5, x0 + 11, y0, IRON[3]); s.cover(); s.chimney(22, 52, 30, 16, STONE); sign(c, *s.p(100, 32), ANV); end(s, "forja", 116, 74, 5, 3, lit=[(x0 + 22, y0 - 8)])
# Estalagem: dois andares, varanda
s = std(164, 84, 78, 40); s.vol(0, 164, 84, 78, 40, PLAST, RED, timber=WOOD, seed=19); s.door(72, 20, 28); L = wins(s, [(14, 14), (40, 14), (108, 14), (134, 14)], shut=None, w=13, h=14, box=True) + wins(s, [(16, 50), (48, 50), (80, 50), (108, 50), (138, 50)], shut=None); s.cover(); s.chimney(20, 56, 22); s.chimney(128, 56, 22); sign(s.c, *s.p(96, 32), BED); end(s, "estalagem", 164, 84, 7, 4, lit=L)

# ---- muralha: trecho de 24, torre, portão
def crenel(c, x0, x1, y, r, w=8, h=8):
    for i, x in enumerate(range(int(x0), int(x1), 12)): c.box(x, y - h, min(x + w - 1, x1), y, r[1]); c.box(x, y - h, min(x + w - 1, x1), y - h, r[0]); c.box(min(x + w - 1, x1), y - h, min(x + w - 1, x1), y, r[3])
def wallseg(w, h, r, snow=0, seed=3):
    c = C(w, h + 14); b = h + 10; c.quad((0, b - h), (w, 0), (0, h), blocks(12, 8, seed, 2), r); c.box(0, b - h, w, b - h + 3, r[1]); c.box(0, b - h, w, b - h, r[0]); c.box(0, b - h + 4, w, b - h + 5, r[4]); crenel(c, 0, w - 1, b - h, r); c.box(0, b - 5, w, b, r[3]); c.box(0, b, w, b, r[5]); c.box(0, b + 1, w, b + 3, "#141428", 60)
    if snow: [c.box(x, b - h - 9, x + 7, b - h - 7, SNOW[0]) or c.box(x, b - h - 6, x + 7, b - h - 6, SNOW[2]) for x in range(0, w, 12)]; c.box(0, b - h, w, b - h + 1, SNOW[1])
    return c
reg("muro", wallseg(24, 62, STONE), 1, 1, 0, 72); reg("fmuro", wallseg(24, 58, FSTONE, 1), 1, 1, 0, 68)
def wtower(w, h, r, roof=None, flag=None, snow=0, broken=False):
    c = C(w + 34, h + 74); cx = c.w / 2; b = c.h - 12; spire(c, cx, b, w, h, 44 if roof else 0, r, roof or r, blocks(11, 8, 4), 4, 5, snow, [(0, h * .5, 7, 16, P("#4a3a44", "#3a2c38", "#2a2030", "#1c1624"))], flag, crown=not roof)
    if broken: n = noise(c.h, c.w, 7, 3); c.a[(c.yy < b - h + 26 * n + 8 + (c.xx - cx) * .3)] = 0
    if broken: lb, nn = nd.label(c.a[..., 3] > 0); c.a[lb != 1 + np.argmax(nd.sum(lb > 0, lb, range(1, nn + 1)))] = 0
    if snow: c.snowcap(.6, 3, SNOW, 4)
    c.ring(r[5]); c.eshadow(cx + 5, b + 3, w * .62, 8, 80); return c
reg("mtorre", wtower(56, 92, STONE, RED, RED), 2, 2, ay=None); reg("mtorre2", wtower(56, 92, STONE, TEAL, GOLD), 2, 2); reg("ftorre", wtower(56, 80, FSTONE, None, None, 1, True), 2, 2)
def gate(r, roof, snow=0, crest="#e0564a"):
    """portão de 7 casas: vão livre de 3 no meio (por onde se passa)"""
    w = 168; c = C(w + 20, 170); b = 158; x0 = 10
    c.quad((x0, b - 84), (w, 0), (0, 84), blocks(12, 8, 6, 1), r); c.box(x0, b - 84, x0 + w, b - 81, r[0]); c.box(x0, b - 80, x0 + w, b - 78, r[4]); crenel(c, x0, x0 + w - 1, b - 84, r)
    for tx in (22, w - 22): spire(c, x0 + tx, b, 44, 104, 40, r, roof, blocks(11, 8, 4), 7, 5, snow, [(0, 62, 7, 15, P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28"))], None)
    ox = x0 + w / 2; hole = (np.abs(c.xx - ox + .5) < 36) & (c.yy > b - 38) | (((c.xx - ox + .5) / 36) ** 2 + ((c.yy - b + 38) / 24) ** 2 < 1) & (c.yy <= b - 38); rim = nd.binary_dilation(hole, iterations=5) & ~hole & (c.yy <= b); c.idx(rim, 1 + ((np.arctan2(c.yy - b + 30, c.xx - ox) * 9).astype(int) % 2), r); rim2 = nd.binary_dilation(hole) & ~hole & (c.yy <= b); c.put(rim2, r[5]); c.a[hole] = 0
    g = hole & (c.yy < b - 48) & (((c.xx - int(ox)) % 9 < 2) | (c.yy % 9 < 2)); c.put(g, IRON[3])
    c.box(ox - 9, b - 80, ox + 8, b - 66, crest); c.box(ox - 9, b - 80, ox + 8, b - 80, "#ffffff"); c.poly([(ox - 9, b - 66), (ox + 8, b - 66), (ox, b - 60)], crest); c.poly([(ox - 6, b - 68), (ox - 1, b - 76), (ox + 5, b - 68)], "#fff6e2")
    if snow: c.snowcap(.6, 5, SNOW, 4)
    c.ring(r[5]); c.a[hole & (c.a[..., :3] == np.array(hx(r[5]) if isinstance(r[5], str) else r[5])).all(-1) & ~rim2 & ~g] = 0; return c
c = gate(STONE, RED); reg("portao", c, 7, 1, 10, 158, gap=[2, 3]); c = gate(FSTONE, SLATE, .6, "#4a5a94"); reg("fportao", c, 7, 1, 10, 158, gap=[2, 3])

# ---- Grande Salão: escadaria, colunas, cúpula turquesa, torres com bandeiras
def dome(c, x, y, rx, ry, r, ribs=9):
    u, v = (c.xx - x) / rx, (c.yy - y) / ry; m = (u * u + v * v < 1) & (v <= 0); k = u / np.sqrt(np.clip(1 - v * v, .001, 1)); a = np.arcsin(np.clip(k, -1, 1)); l = np.digitize(k - v * -.2, [-.75, -.30, .28, .66]) + 0; l = np.where(np.abs((a / math.pi * ribs + 50.5) % 1 - .5) < .055, np.minimum(l + 1, 4), l); l = np.where((np.floor(np.arcsin(np.clip(-v, 0, 1)) * ry / 7 * .8 + 100) != np.floor(np.arcsin(np.clip(-v, 0, 1)) * ry / 7 * .8 + 100.14)), np.minimum(l + 1, 4), l); c.idx(m, l, r); hl = ((u + .42) / .16) ** 2 + ((v + .55) / .22) ** 2 < 1; c.put(hl & m & (BAY[c.yy % 4, c.xx % 4] > -.2), r[0]); return c
def salao():
    W = 336; c = C(W + 60, 330); x0 = 30; b = 318; mid = x0 + W / 2; WIN = P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28")
    for tx, hh in ((40, 190), (W - 40, 190)): spire(c, x0 + tx, b - 60, 40, hh - 40, 54, STONE, TEAL, blocks(10, 8, 3), 3, 5, 0, [(0, 100, 8, 18, WIN)], GOLD)
    # tambor e cúpula
    spire(c, mid, b - 100, 132, 66, 0, STONE, TEAL, blocks(12, 8, 5), 5, 0, 0, [(a, 24, 9, 24, WIN) for a in (-46, -24, 0, 24, 46)]); c.box(mid - 70, b - 170, mid + 70, b - 164, STONE[0]); c.box(mid - 70, b - 164, mid + 70, b - 162, STONE[3]); dome(c, mid, b - 170, 68, 74, TEAL); c.box(mid - 5, b - 256, mid + 5, b - 242, STONE[1]); c.box(mid + 3, b - 256, mid + 5, b - 242, STONE[3]); dome(c, mid, b - 256, 8, 9, GOLD, 3); c.box(mid, b - 284, mid + 1, b - 262, IRON[1]); c.poly([(mid + 2, b - 284), (mid + 26, b - 277), (mid + 2, b - 270)], RED[1]); c.line(mid + 2, b - 270, mid + 26, b - 277, RED[3])
    # alas
    for sx in (0, W - 110):
        c.quad((x0 + sx, b - 100), (110, 0), (0, 100), blocks(14, 9, 8, 1), STONE); c.box(x0 + sx - 3, b - 104, x0 + sx + 113, b - 98, STONE[0]); c.box(x0 + sx - 3, b - 97, x0 + sx + 113, b - 96, STONE[4]); crenel(c, x0 + sx - 3, x0 + sx + 112, b - 105, STONE)
        for k in ((18, 50) if not sx else (60, 92)): arch(c, x0 + sx + k, b - 40, 15, 34, WIN, STONE); c.box(x0 + sx + k - 6, b - 26, x0 + sx + k + 6, b - 12, RED[1]) if False else None
        c.box(x0 + sx, b - 12, x0 + sx + 110, b, STONE[3]); c.box(x0 + sx, b - 13, x0 + sx + 110, b - 13, STONE[0])
    # corpo central com frontão
    c.quad((mid - 78, b - 112), (156, 0), (0, 112), blocks(14, 9, 9, 1), PLAST); c.box(mid - 82, b - 116, mid + 82, b - 110, STONE[0]); c.box(mid - 82, b - 109, mid + 82, b - 108, STONE[4]); tri = c.mask([(mid - 84, b - 117), (mid, b - 152), (mid + 84, b - 117)]); c.idx(tri, 1 + (c.xx > mid + 30), STONE); c.line(mid - 84, b - 117, mid, b - 152, TEAL[1], 4); c.line(mid, b - 152, mid + 84, b - 117, TEAL[3], 4); c.ell(mid, b - 130, 10, 10, GOLD); c.poly([(mid - 6, b - 126), (mid - 1, b - 136), (mid + 6, b - 126)], TEAL[3])
    for k in (-64, -40, 40, 64): 
        for i in range(12): c.box(mid + k - 6 + i, b - 106, mid + k - 6 + i, b - 12, STONE[[0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4][i]])
        c.box(mid + k - 9, b - 109, mid + k + 8, b - 103, STONE[0]); c.box(mid + k - 9, b - 102, mid + k + 8, b - 102, STONE[4]); c.box(mid + k - 9, b - 16, mid + k + 8, b - 10, STONE[1]); c.box(mid + k - 9, b - 9, mid + k + 8, b - 9, STONE[4])
    for k in (-52, 52): c.poly([(mid + k - 6, b - 96), (mid + k + 6, b - 96), (mid + k + 6, b - 52), (mid + k, b - 44), (mid + k - 6, b - 52)], RED[1]); c.box(mid + k + 4, b - 96, mid + k + 6, b - 50, RED[3]); c.box(mid + k - 6, b - 96, mid + k + 6, b - 94, GOLD[1]); c.ell(mid + k, b - 74, 4, 4, GOLD)
    arch(c, mid, b - 10, 44, 72, P("#7a4c30", "#64402c", "#4e3024", "#3a221c"), STONE); c.box(mid, b - 78, mid, b - 10, "#2c1b18"); [c.ell(mid + a, b - 38, 2.2, 2.2, GOLD) for a in (-5, 5)]
    for i in range(3): c.box(mid - 40 - i * 7, b - 10 + i * 4, mid + 40 + i * 7, b - 7 + i * 4, STONE[0]); c.box(mid - 40 - i * 7, b - 7 + i * 4, mid + 40 + i * 7, b - 7 + i * 4, STONE[3])
    c.ring(STONE[5]); c.shadow([(x0, b), (x0 + W, b - 2), (x0 + W + 22, b - 14), (x0 + W + 22, b - 60), (x0 + W, b - 60)], 80); return c
reg("salao", salao(), 14, 5, 30, 318, door=6, dw=2)

# ---- moinho: corpo + pás em 4 quadros
def mill():
    c = C(110, 150); cx = 55; b = 142; m = (np.abs(c.xx - cx) <= 24 + (c.yy - b + 76) * .13) & (c.yy >= b - 76) & (c.yy <= b + np.sqrt(np.clip(1 - ((c.xx - cx) / 34) ** 2, 0, 1)) * 6); u = (c.xx - cx) / 32; c.idx(m, plaster(5)(c.xx, c.yy, 0, 0) + np.digitize(u, [-.4, .3, .65]) - 0, PLAST); c.idx(m & (c.yy > b - 14), blocks(10, 7, 4, 1)(c.xx, c.yy, 0, 0) + (u > .4), STONE)
    spire(c, cx, b - 74, 48, 2, 34, PLAST, RED, None, 6, 5); s = House(1, 1, 0, 0); s.c = c; s.x0 = cx - 8; s.b = b + 4; s.door(0, 16, 25, arch=True); s.x0 = cx - 5; s.win(0, 42); c.ring("#2e1e22"); c.eshadow(cx + 6, b + 4, 36, 8, 80); return c
reg("moinho", mill(), 3, 2, 19, 146, mill=[36, -86])
for f in range(4):
    c = C(116, 116); q = f * math.pi / 8
    for k in range(4):
        a = q + k * math.pi / 2; ux, uy = math.cos(a), math.sin(a); px, py = -uy, ux; c.poly([(58 + ux * 12 + px * 1, 58 + uy * 12 + py), (58 + ux * 52 + px, 58 + uy * 52 + py), (58 + ux * 52 + px * 13, 58 + uy * 52 + py * 13), (58 + ux * 12 + px * 11, 58 + uy * 12 + py * 11)], "#fbf3e0"); [c.line(58 + ux * t + px, 58 + uy * t + py, 58 + ux * t + px * 12, 58 + uy * t + py * 12, WOOD[2]) for t in range(12, 54, 8)]; c.line(58 + ux * 12 + px * 7, 58 + uy * 12 + py * 7, 58 + ux * 52 + px * 8, 58 + uy * 52 + py * 8, "#d8c49c"); c.line(58, 58, 58 + ux * 54, 58 + uy * 54, WOOD[3], 3); c.line(58, 58, 58 + ux * 54, 58 + uy * 54, WOOD[1], 1)
    c.ell(58, 58, 5, 5, IRON); c.ring("#2e1e22"); reg(f"pas{f}", c, 1, 1, 58, 58)

# ================================================================== Frostrine
# reboco frio manchado, madeira escura, ardósia íngreme sob neve, janelas pregadas, gelo escorrendo; o castelo sai do gelo
NIGHT = "#141829"
def frosty(s, seed, amt=.42):
    """gelo subindo pela base das paredes"""
    c = s.c; m = (c.a[..., 3] > 200) & (c.yy > s.b - 16 * noise(c.h, c.w, 6, seed) * 1.6) & (c.yy < s.b + 6); n = noise(c.h, c.w, 4, seed + 2); m &= np.abs(c.xx - getattr(s, "dx", -99)) > 14; c.idx(m & (n > 1 - amt), np.where(n > .8, 0, 1), ICE); return s
def fend(s, name, W, D, fw, fd, **k): s.icicles(len(name) * 7 + W, .62, 11); frosty(s, W); end(s, name, W, D, fw, fd, NIGHT, **k)
s = std(110, 72, 40, 46); s.vol(0, 110, 72, 40, 46, COLD, SLATE, fr=FSTONE, timber=DWOOD, seed=23, snow=.62); s.door(46, wood=DWOOD, frame=FSTONE); wins(s, [(14, 13), (82, 13)], frame=DWOOD, boarded=True); s.cover(); s.chimney(76, 50, 20, r=FSTONE, snow=True); s.smoke = None; del s.smoke; fend(s, "fcasa0", 110, 72, 5, 3)
s = std(90, 78, 46, 54); s.vol(0, 90, 78, 46, 54, COLD, SLATE, kind="gable", fr=FSTONE, timber=DWOOD, seed=25, snow=.7); s.door(37, wood=DWOOD, frame=FSTONE, arch=True); wins(s, [(9, 13)], frame=DWOOD, boarded=True); L = wins(s, [(68, 13), (39, 50)], frame=DWOOD, cold=True); s.cover(); fend(s, "fcasa1", 90, 78, 4, 3, lit=L)
s = std(136, 76, 42, 48); s.vol(0, 136, 76, 42, 48, DWOOD, SLATE, wt="log", fr=FSTONE, seed=27, snow=.55); s.door(22, wood=DWOOD, frame=FSTONE); L = wins(s, [(60, 14), (100, 14)], frame=DWOOD, lit=True); s.cover(); s.chimney(100, 54, 22, r=FSTONE, snow=True); fend(s, "fcasa2", 136, 76, 6, 3, lit=L)
# casa desabada: metade do telhado caiu
s = std(110, 72, 40, 46); s.vol(0, 110, 72, 40, 46, COLD, SLATE, fr=FSTONE, timber=DWOOD, seed=29, snow=.45); s.door(18, wood=DWOOD, frame=FSTONE); wins(s, [(52, 13)], frame=DWOOD, boarded=True); s.cover(); c = s.c; n = noise(c.h, c.w, 8, 7); lim = s.b - 46 + (c.xx - 60) * -.0; cut = (c.xx > 62 + n * 26 + (s.b - c.yy) * .10) & (c.yy < s.b - 22 - n * 16); inside = cut & (c.a[..., 3] > 0); c.a[inside] = 0; q = C(c.w, c.h)
for i in range(6): x = 78 + i * 10; q.line(x, s.b - 26 + i % 2 * 4, x + 14 - i * 5, s.b - 62 + i * 5, DWOOD[2], 3); q.line(x - 1, s.b - 26 + i % 2 * 4, x + 13 - i * 5, s.b - 62 + i * 5, DWOOD[1], 1)
q.ring(NIGHT); c.under(q); c.snowcap(.5, 4, SNOW, 4); s.eave = (s.eave[0], (70, s.eave[1][1])); fend(s, "fcasa3", 110, 72, 5, 3)
# Refúgio: o único lugar quente (cura)
s = std(142, 84, 46, 46); s.vol(0, 142, 84, 46, 46, DWOOD, P("#ff9a88", "#d85c58", "#ac4148", "#7c2e3c", "#54222f", "#2a101a"), wt="log", fr=FSTONE, seed=31, snow=.45); s.door(61, 20, 28, WOOD, FSTONE); L = wins(s, [(14, 15), (36, 15), (96, 15), (118, 15)], w=13, h=14, lit=True, frame=WOOD); s.cover(); s.chimney(112, 58, 24, 11, r=FSTONE, snow=True); a = s.p(71, 72, 30); s.c.ell(a[0], a[1] + 6, 15, 14, P("#ffffff", "#ffffff", "#f6ecec", "#dccccc", "#b09a9e")); [s.c.box(a[0] - 10 + x * 3, a[1] - 2 + y * 3, a[0] - 8 + x * 3, a[1] + y * 3, k) for (x, y), k in HEART.items()]; fend(s, "refugio", 142, 84, 7, 4, lit=L)
s = std(118, 78, 44, 46); s.vol(0, 118, 78, 44, 46, COLD, SLATE, fr=FSTONE, timber=DWOOD, seed=33, snow=.6); s.door(84, wood=DWOOD, frame=FSTONE); L = wins(s, [(12, 12), (42, 12)], w=20, h=16, frame=DWOOD, lit=True); s.cover(); sign(s.c, *s.p(103, 33), BAG, DWOOD); fend(s, "floja", 118, 78, 5, 3, lit=L)
# Capela: nave de pedra, torre do sino, rosácea quebrada
s = std(100, 110, 64, 58, 90, 64); s.vol(0, 100, 110, 64, 58, FSTONE, SLATE, wt="stone", kind="gable", fr=CSTONE, seed=35, snow=.6); s.door(38, 24, 36, DWOOD, CSTONE, arch=True); s.cover(); c = s.c; x0, y0 = s.p(50, 78); m = np.hypot(c.xx - x0, c.yy - y0); c.put(m < 16, FSTONE[0]); c.put(m < 14, FSTONE[4]); ga = np.arctan2(c.yy - y0, c.xx - x0); c.idx(m < 12, np.where((ga * 8 / math.pi + 20) % 2 < .35, 4, np.where(m < 4, 0, np.digitize(m + 3 * np.sin(ga * 4), [5, 8, 10]))), GLOW[:4] + [FSTONE[4]]); [arch(c, *s.p(k, 14), 11, 34, GLOW, FSTONE) for k in (17, 83)]; tx, ty = s.p(50, 118, 0); fend(s, "capela", 100, 110, 5, 4, lit=[(x0, y0), (31, y0 + 40), (97, y0 + 40)])

def castle():
    W = 480; c = C(W + 150, 520); x0 = 75; b = 500; mid = x0 + W / 2; WG = GLOW; rr = random.Random(5); lit = []
    def tow(x, base, w, h, cone, seed, n=1, sn=.5, roof=SLATE, wall=CSTONE, fl=5):
        ws = [(0, h * (.30 + .30 * i) if n > 1 else h * .62, max(6, w * .20), max(13, w * .44), WG if (seed + i) % 3 else P("#2a3050", "#20253e", "#171b30", "#101324")) for i in range(n)]; q = C(c.w, c.h); spire(q, x, base, w, h, cone, wall, roof, blocks(10, 7, seed), seed, fl, sn, ws)
        # cinta de pedra sob o telhado
        q.idx((np.abs(q.xx - x) <= w / 2 + 2) & (np.abs(q.yy - (base - h + 7)) < 3), np.digitize((q.xx - x) / w * 2, [-.6, .2, .7]), wall); q.ring(CSTONE[5]); c.over(q); lit.extend((x, base - z - hh * .5) for i, (_, z, _, hh, g) in enumerate(ws) if g is WG)
    # torres do fundo, tortas e finas
    for x, h, w, cn, sd in ((90, 250, 30, 86, 1), (150, 300, 34, 104, 2), (400, 262, 30, 92, 4), (346, 316, 32, 110, 5), (236, 366, 46, 120, 7)): tow(x0 + x, b - 60, w, h - 60, cn, sd, 2)
    # corpo alto com contrafortes
    def block(x, w, h, base, sd, bw=13):
        c.quad((x, base - h), (w, 0), (0, h), blocks(bw, 8, sd, 1), CSTONE); g = (c.xx >= x) & (c.xx <= x + w) & (c.yy >= base - h) & (c.yy <= base); sh = g & (c.xx > x + w * .72); c.a[sh, :3] = (c.a[sh, :3] * .82).astype(np.uint8); c.box(x - 3, base - h - 4, x + w + 3, base - h + 2, CSTONE[0]); c.box(x - 3, base - h + 3, x + w + 3, base - h + 4, CSTONE[5]); crenel(c, x - 3, x + w + 3, base - h - 4, CSTONE, 7, 9); c.box(x, base - 12, x + w, base, CSTONE[3]); c.box(x, base - 13, x + w, base - 13, CSTONE[1])
    block(mid - 84, 168, 230, b - 40, 3); block(x0 + 20, 150, 138, b - 14, 4); block(x0 + W - 170, 150, 138, b - 14, 6)
    for k in (-62, 62): arch(c, mid + k, b - 178, 20, 62, WG, CSTONE); lit.append((mid + k, b - 205))
    # rosácea
    m = np.hypot(c.xx - mid, c.yy - (b - 206)); ga = np.arctan2(c.yy - (b - 206), c.xx - mid); c.put(m < 31, CSTONE[0]); c.put(m < 28, CSTONE[5]); c.idx(m < 26, np.where(((ga * 6 / math.pi + 20) % 1 < .14) | (np.abs(m - 13) < 1), 4, np.digitize(m + 4 * np.sin(ga * 6), [7, 14, 21])), GLOW[:4] + [CSTONE[5]]); lit.append((mid, b - 206))
    for x in (56, 92, 128): arch(c, x0 + x, b - 62, 14, 44, WG if x != 92 else P("#2a3050", "#20253e", "#171b30", "#101324"), CSTONE); lit.append((x0 + x, b - 84)) if x != 92 else None
    for x in (348, 384, 420): arch(c, x0 + x, b - 62, 14, 44, WG if x == 420 else P("#2a3050", "#20253e", "#171b30", "#101324"), CSTONE); lit.append((x0 + x, b - 84)) if x == 420 else None
    # torres da frente
    tow(x0 + 14, b - 4, 52, 196, 96, 11, 2, .55); tow(x0 + W - 14, b - 4, 52, 176, 0, 12, 1); tow(mid - 92, b - 8, 40, 246, 100, 13, 2, .5); tow(mid + 92, b - 8, 40, 246, 100, 14, 2, .5)
    # torre da direita quebrada
    q = (c.xx > x0 + W - 46) & (c.yy < b - 160 + noise(c.h, c.w, 9, 8) * 34 + (c.xx - x0 - W) * .4) & (c.xx > x0 + W - 42); c.a[q] = 0; lb, nn = nd.label(c.a[..., 3] > 0); c.a[lb != 1 + np.argmax(nd.sum(lb > 0, lb, range(1, nn + 1)))] = 0
    # portal: gárgulas, porta alta e boca de gelo
    c.poly([(mid - 58, b - 112), (mid, b - 168), (mid + 58, b - 112)], CSTONE[1]); c.line(mid - 58, b - 112, mid, b - 168, CSTONE[0], 4); c.line(mid, b - 168, mid + 58, b - 112, CSTONE[4], 4); c.quad((mid - 54, b - 112), (108, 0), (0, 112), blocks(13, 8, 9, 1), CSTONE); c.box(mid - 58, b - 114, mid + 58, b - 110, CSTONE[0]); c.box(mid - 58, b - 109, mid + 58, b - 108, CSTONE[5])
    arch(c, mid, b - 4, 58, 100, P("#3a4468", "#2c3452", "#20263f", "#161a2e"), CSTONE); c.box(mid, b - 98, mid, b - 4, "#0c0f1e"); [c.box(mid - 27, b - y, mid + 27, b - y + 2, IRON[2]) for y in (22, 50, 74)]; [c.box(mid + a, b - 46, mid + a + 3, b - 40, IRON[0]) for a in (-7, 4)]
    for sx in (-1, 1):   # corvos de pedra
        X = mid + sx * 44; q = C(c.w, c.h); q.box(X - 7, b - 118, X + 7, b - 112, CSTONE[1]); q.ell(X, b - 126, 6, 8, CSTONE); q.ell(X + sx * 3, b - 135, 4.4, 4.2, CSTONE); q.poly([(X + sx * 6, b - 137), (X + sx * 12, b - 133), (X + sx * 6, b - 132)], CSTONE[3]); q.poly([(X - sx * 4, b - 130), (X - sx * 17, b - 142), (X - sx * 12, b - 124)], CSTONE[2]); q.dot(X + sx * 4, b - 136, GLOW[1]); q.ring(CSTONE[5]); c.over(q)
    # escadaria coberta de neve
    for i in range(4): c.box(mid - 44 - i * 8, b - 4 + i * 4, mid + 44 + i * 8, b - 1 + i * 4, SNOW[1]); c.box(mid - 44 - i * 8, b - 1 + i * 4, mid + 44 + i * 8, b - 1 + i * 4, CSTONE[2])
    c.snowcap(.42, 9, SNOW, 5)
    # gelo tomando as paredes: crosta, pingentes e cristais que atravessam a pedra
    m = c.a[..., 3] > 200; n = noise(c.h, c.w, 22, 3) * .6 + noise(c.h, c.w, 7, 4) * .4; ice = m & (n > .62) & (c.yy > b - 190) & (np.abs(c.xx - mid) > 34); c.idx(ice, np.where(~np.roll(ice, 1, 0), 0, np.where(noise(c.h, c.w, 3, 6) > .62, 1, 2)), ICE); al = ice & (BAY[c.yy % 4, c.xx % 4] > .16); c.idx(al, 3, ICE)
    for (x, y, l) in [(mid - 84 + i * 6.5 + rr.random() * 4, b - 262, rr.randrange(6, 26)) for i in range(26)] + [(x0 + 20 + i * 7 + rr.random() * 4, b - 146, rr.randrange(5, 22)) for i in range(21)] + [(x0 + W - 170 + i * 7 + rr.random() * 4, b - 146, rr.randrange(5, 24)) for i in range(20)]:
        for i in range(l): t = i / l; ww = 2.6 * (1 - t); c.box(x - ww, y + i, x + ww * .4, y + i, ICE[1]); c.box(x + ww * .4, y + i, x + ww, y + i, ICE[3]); c.dot(x - ww, y + i, ICE[0])
    for x, w, h, sd, fl in ((x0 - 2, 96, 128, 17, 0), (x0 + W + 4, 104, 150, 23, 1), (x0 + 176 - 22, 40, 56, 31, 0), (x0 + W - 176 + 24, 44, 66, 33, 1)):
        k = crystal(w, h, sd, ICE, 9 if w > 60 else 5); k.a[k.a[..., 3] < 200] = 0; c.over(k if not fl else k.flip(), x - k.w / 2, b + 8 - k.h)
    c.ring(CSTONE[5]); c.shadow([(x0 - 16, b + 2), (x0 + W + 14, b + 2), (x0 + W + 34, b - 20), (x0 + W + 34, b - 80), (x0, b - 80)], 90)
    return c, [[int(x - x0), int(y - b)] for x, y in lit]
c, L = castle(); reg("castelo", c, 20, 6, 75, 500, door=9, dw=2, lit=L)

# ---- cemitério e morte
def stone_t(kind, seed):
    c = C(30, 40); b = 34; r = FSTONE; n = noise(40, 30, 3, seed)
    if kind == 0: c.box(6, 14, 22, b, r[2]); c.ell(14, 15, 8.6, 9, [r[1]] * 2 + [r[2]] * 3); c.box(6, 14, 7, b, r[1]); c.box(21, 14, 22, b, r[4]); [c.box(10, y, 18, y, r[4]) for y in (17, 21, 25)]
    if kind == 1: c.box(12, 5, 17, b, r[2]); c.box(5, 11, 24, 16, r[2]); c.box(12, 5, 13, b, r[1]); c.box(5, 11, 24, 11, r[0]); c.box(16, 17, 17, b, r[4]); c.box(8, b - 5, 21, b, r[3]); c.box(8, b - 5, 21, b - 5, r[1])
    if kind == 2: c.poly([(5, b), (9, 11), (22, 14), (22, b)], r[2]); c.line(5, b, 9, 11, r[0]); c.line(13, 16, 17, 24, r[4]); c.line(17, 24, 14, 32, r[4]); c.box(12, 19, 19, 19, r[4])
    if kind == 3: c.box(7, 10, 21, b, r[2]); c.poly([(5, 11), (14, 3), (23, 11)], r[1]); c.box(20, 11, 21, b, r[4]); c.ell(14, 17, 4, 4, [r[3]] * 5); c.dot(13, 17, r[5]); c.dot(15, 17, r[5]); c.box(13, 20, 15, 20, r[5]); c.box(4, b - 3, 24, b, r[3]); [c.box(10, y, 18, y, r[4]) for y in (25, 28)]
    c.snowcap(.7, seed, SNOW, 3); c.ring(r[5]); c.eshadow(16, b + 1, 13, 3, 80); return c
for i in range(4): reg(f"lapide{i}", stone_t(i, i + 3), 1, 1, 3, 35)
s = std(92, 70, 48, 36); s.vol(0, 92, 70, 48, 36, FSTONE, SLATE, wt="stone", kind="gable", fr=CSTONE, seed=41, snow=.7); s.door(32, 28, 34, P("#5a6484", "#454d6a", "#333a54", "#242a40", "#181c2e"), CSTONE, arch=True); s.cover(); x0, y0 = s.p(46, 58); s.c.ell(x0, y0, 7, 7, FSTONE); s.c.box(x0 - 3, y0 - 1, x0 - 2, y0, NIGHT); s.c.box(x0 + 2, y0 - 1, x0 + 3, y0, NIGHT); s.c.box(x0 - 2, y0 + 4, x0 + 2, y0 + 4, NIGHT); fend(s, "mausoleu", 92, 70, 4, 3)
def angel():
    c = C(64, 86); b = 80; r = FSTONE; cx = 32; c.box(cx - 15, b - 12, cx + 15, b, r[2]); c.box(cx - 15, b - 12, cx + 15, b - 11, r[0]); c.box(cx + 11, b - 10, cx + 15, b, r[4]); c.box(cx - 11, b - 19, cx + 11, b - 13, r[1]); c.box(cx + 8, b - 18, cx + 11, b - 13, r[3])
    for sx in (-1, 1): c.poly([(cx + sx * 5, b - 50), (cx + sx * 20, b - 74), (cx + sx * 27, b - 56), (cx + sx * 20, b - 34), (cx + sx * 6, b - 30)], r[1 if sx < 0 else 3]); [c.line(cx + sx * 7, b - 44 + i * 4, cx + sx * (25 - i * 2), b - 60 + i * 8, r[3 if sx < 0 else 4]) for i in range(4)]
    m = (np.abs(c.xx - cx) < 5 + (c.yy - b + 50) * .19) & (c.yy > b - 50) & (c.yy < b - 18); c.idx(m, np.clip(1 + (c.xx - cx) / 6 + ((c.xx + c.yy // 9) % 5 == 0), 0, 4), r); c.ell(cx, b - 55, 6, 7, r); c.poly([(cx - 8, b - 46), (cx - 2, b - 57), (cx + 1, b - 48)], r[1]); c.poly([(cx + 8, b - 46), (cx + 2, b - 57), (cx - 1, b - 48)], r[2]); c.box(cx - 3, b - 55, cx - 3, b - 38, ICE[1]); c.box(cx + 3, b - 54, cx + 3, b - 42, ICE[1]); c.snowcap(.5, 3, SNOW, 3); c.ring(r[5]); c.eshadow(cx + 3, b + 1, 22, 4, 80); return c
reg("anjo", angel(), 2, 1, 8, 81)
def iced(seed, pose):
    """pessoa congelada dentro de um bloco de gelo"""
    c = C(46, 66); b = 60; cx = 23; q = C(46, 66); r = P("#4c6c9c", "#3c588a", "#2e4676", "#223660", "#182850", "#101c3c"); q.ell(cx, b - 36, 6, 7, r); q.box(cx - 6, b - 29, cx + 6, b - 12, r[1]); q.box(cx - 5, b - 12, cx - 1, b - 3, r[2]); q.box(cx + 1, b - 12, cx + 5, b - 3, r[3])
    if pose == 0: q.line(cx - 6, b - 27, cx - 12, b - 40, r[1], 4); q.line(cx + 6, b - 27, cx + 11, b - 38, r[3], 4)
    if pose == 1: q.line(cx - 6, b - 26, cx, b - 18, r[0], 4); q.line(cx + 6, b - 26, cx, b - 18, r[3], 4); q.box(cx - 7, b - 42, cx + 7, b - 38, r[3])
    if pose == 2: q.line(cx - 6, b - 27, cx - 13, b - 18, r[1], 4); q.line(cx + 6, b - 27, cx + 14, b - 32, r[3], 4)
    q.dot(cx - 2, b - 36, GLOW[0]); q.dot(cx + 2, b - 36, GLOW[0]); m = c.mask([(6, b), (3, b - 30), (9, b - 50), (22, b - 56), (37, b - 50), (43, b - 28), (40, b)]); n = noise(c.h, c.w, 5, seed); l = np.clip(np.round(1.6 + (c.xx - cx) / 24 + (n - .5) * 1.6), 0, 3); c.idx(m, l, ICE); f = q.a[..., 3] > 0; c.a[f & m, :3] = (c.a[f & m][:, :3] * .30 + q.a[f & m][:, :3] * .70).astype(np.uint8)
    c.line(9, b - 46, 7, b - 12, ICE[0], 2); c.line(14, b - 50, 12, b - 38, ICE[0]); c.line(34, b - 44, 38, b - 14, ICE[3]); c.line(30, b - 8, 38, b - 24, ICE[0]); c.snowcap(.6, seed, SNOW, 3); c.ring(ICE[5]); c.eshadow(cx + 3, b + 1, 20, 4, 80); return c
for i in range(3): reg(f"congelado{i}", iced(i + 2, i), 1, 1, 11, 61)
def ifence():
    c = C(24, 40); b = 34
    for x in (3, 11, 19): c.box(x, b - 28, x + 1, b, IRON[2]); c.box(x, b - 28, x, b, IRON[1]); c.poly([(x - 1, b - 28), (x + .5, b - 33), (x + 2, b - 28)], IRON[1])
    for y in (b - 23, b - 7): c.box(0, y, 23, y + 1, IRON[3]); c.box(0, y, 23, y, IRON[1])
    [c.box(x - 1, b - 24, x + 2, b - 24, SNOW[0]) for x in (3, 11, 19)]; c.box(0, b, 23, b + 1, NIGHT, 70); return c
reg("grade", ifence(), 1, 1, 0, 35)
def crow(f):
    c = C(24, 20); r = P("#6a7090", "#3c415c", "#2a2e46", "#1c2034", "#121524", "#080a14")
    if f == 0: c.ell(11, 12, 6, 4.4, r); c.ell(5, 7, 3.4, 3.2, r); c.poly([(2, 7), (-1, 9), (3, 9)], "#8a8ea8"); c.poly([(15, 11), (22, 14), (15, 15)], r[3]); c.box(9, 16, 9, 18, "#8a8ea8"); c.box(12, 16, 12, 18, "#8a8ea8"); c.dot(4, 6, "#ff5468")
    else: c.ell(11, 11, 5.5, 3.6, r); c.ell(5, 8, 3.2, 3, r); c.poly([(2, 8), (-1, 10), (3, 10)], "#8a8ea8"); c.poly([(8, 10), (14, 10), (20, 0 if f == 1 else 18), (12, 3 if f == 1 else 15)], r[2]); c.poly([(15, 11), (21, 12), (15, 13)], r[3]); c.dot(4, 7, "#ff5468")
    c.ring(r[5]); return c
for f in range(3): reg(f"corvo{f}", crow(f), 1, 1, 0, 19)
def bones():
    c = C(34, 22); r = P("#ffffff", "#e6e4ec", "#c0bed0", "#9290aa", "#625f7c", "#34304c"); c.ell(9, 10, 6, 5.6, r); c.box(6, 14, 12, 17, r[1]); c.box(6, 10, 7, 12, r[5]); c.box(10, 10, 11, 12, r[5]); c.box(8, 14, 8, 14, r[4]); [c.box(x, 17, x, 17, r[4]) for x in (7, 9, 11)]; c.line(16, 18, 30, 12, r[1], 3); c.line(18, 11, 29, 18, r[2], 3); [c.ell(x, y, 2, 2, r) for x, y in ((16, 18), (30, 12), (18, 11), (30, 18))]; c.ring(r[5]); return c
reg("ossos", bones(), 1, 1, 5, 21)

# ================================================================== objetos
OUTW = "#2c1b18"
def can(w, h): return C(w, h)
def put(name, c, fw=1, fd=1, ax=None, sh=None, ring=OUTW, **k):
    """contorna, põe sombra e registra; a base fica 4 px acima do fim da tela"""
    if ring: c.ring(ring)
    if sh: c.eshadow(c.w / 2 + 2, c.h - 4, *sh, 80)
    reg(name, c, fw, fd, ax, c.h - 4, **k)
def fenceH(r, snow=0):
    c = C(24, 30); b = 26
    for y in (b - 15, b - 8): c.box(0, y, 23, y + 3, r[1]); c.box(0, y, 23, y, r[0]); c.box(0, y + 3, 23, y + 3, r[4])
    c.box(9, b - 19, 14, b, r[2]); c.box(9, b - 19, 10, b, r[1]); c.box(14, b - 19, 14, b, r[4]); c.box(8, b - 21, 15, b - 19, r[0] if not snow else SNOW[0]); c.box(8, b - 18, 15, b - 18, r[4]); c.box(0, b, 23, b + 1, "#141428", 60); return c
reg("cerca", fenceH(WOOD), 1, 1, 0, 26); reg("fcerca", fenceH(DWOOD, 1), 1, 1, 0, 26)
def fenceV(r):
    c = C(24, 40); b = 36; c.box(9, b - 32, 14, b, r[2]); c.box(9, b - 32, 10, b, r[1]); c.box(14, b - 32, 14, b, r[4]); c.box(8, b - 34, 15, b - 32, r[0]); c.box(8, b - 20, 15, b - 18, r[0]); c.box(8, b - 17, 15, b - 17, r[4]); return c
reg("cercav", fenceV(WOOD), 1, 1, 0, 36); reg("fcercav", fenceV(DWOOD), 1, 1, 0, 36)
def post(snow=0, blue=0):
    c = C(26, 66); b = 62; cx = 13; r = IRON; g = GLOW if blue else P("#fffbe0", "#ffe48a", "#ffc04a", "#d8842c", "#8c4c1c", "#3c220e"); c.box(cx - 1, b - 44, cx + 1, b, r[2]); c.box(cx - 1, b - 44, cx - 1, b, r[0]); c.box(cx - 4, b - 3, cx + 4, b, r[3]); c.box(cx - 3, b - 6, cx + 3, b - 4, r[2]); c.box(cx - 4, b - 47, cx + 4, b - 45, r[1]); c.box(cx - 4, b - 57, cx + 4, b - 48, g[1]); c.box(cx - 2, b - 55, cx + 1, b - 50, g[0]); c.box(cx + 3, b - 57, cx + 4, b - 48, g[2]); c.box(cx, b - 57, cx, b - 48, r[3]); c.poly([(cx - 6, b - 58), (cx, b - 63), (cx + 6, b - 58)], r[1] if not snow else SNOW[0]); c.ring(r[5]); c.eshadow(cx + 2, b, 7, 3, 80); return c
reg("lampiao", post(), 1, 1, 1, 62, lamp=[12, -52]); reg("flampiao", post(1, 1), 1, 1, 1, 62, lamp=[12, -52, 1])
def board(r, snow=0):
    c = C(28, 32); b = 28; c.box(12, b - 10, 15, b, r[2]); c.box(15, b - 10, 15, b, r[4]); c.box(3, b - 22, 24, b - 9, r[1]); c.box(3, b - 22, 24, b - 22, r[0] if not snow else SNOW[0]); c.box(3, b - 9, 24, b - 9, r[4]); c.box(24, b - 22, 24, b - 9, r[3]); [c.box(6, y, 6 + l, y, r[4]) for y, l in ((b - 19, 14), (b - 16, 11), (b - 13, 13))]; return c
c = board(WOOD); put("placa", c, sh=(8, 3)); c = board(DWOOD, 1); put("fplaca", c, sh=(8, 3), ring=NIGHT)
def barrel(r=WOOD):
    c = C(24, 32); m = (np.abs(c.xx - 11.5) < 8 + 1.6 * np.sin((c.yy - 5) / 22 * math.pi)) & (c.yy > 6) & (c.yy < 27); c.idx(m, planks(4, False, 2)(c.xx + 1, c.yy, 0, 0) + np.digitize(c.xx, [15, 18]) - 0, r); [c.put(m & (np.abs(c.yy - y) < 1.2), IRON[2]) for y in (11, 21)]; c.idx(((c.xx - 11.5) / 8.5) ** 2 + ((c.yy - 6.5) / 3) ** 2 < 1, 1 + (c.xx > 14), r); return c
put("barril", barrel(), sh=(10, 3)); put("fbarril", barrel(DWOOD).snowcap(.8, 2, SNOW, 3), sh=(10, 3), ring=NIGHT)
def crate(r=WOOD):
    c = C(28, 34); c.quad((3, 12), (18, 0), (0, 17), planks(5, True, 4), r); c.quad((21, 12), (4, -4), (0, 17), planks(5, True, 4), [dk(k, .75) for k in r]); c.quad((7, 8), (18, 0), (-4, 4), planks(5, False, 4), [r[0]] * 2 + r[1:]); c.box(3, 12, 21, 13, r[0]); c.box(3, 28, 21, 29, r[3]); c.box(3, 12, 5, 29, r[1]); c.box(19, 12, 21, 29, r[2]); c.line(6, 27, 18, 14, r[1], 2); return c
put("caixa", crate(), sh=(12, 3)); put("fcaixa", crate(DWOOD).snowcap(.7, 3, SNOW, 3), sh=(12, 3), ring=NIGHT)
def sacks():
    c = C(34, 28); r = P("#f6e4bc", "#dcc08c", "#b89664", "#8c6c46", "#644a34", OUTW); c.ell(10, 15, 8, 8, r); c.ell(23, 16, 8.5, 8, r); c.ell(16, 11, 7, 7, r); [c.box(x - 2, y - 7, x + 2, y - 5, r[3]) for x, y in ((10, 15), (23, 16), (16, 11))]; return c
put("sacos", sacks(), sh=(15, 3))
def hay():
    c = C(38, 34); r = P("#fff0a0", "#f0cc5c", "#d0a03c", "#a0742c", "#705024", "#3c2818"); m = (c.xx > 3) & (c.xx < 34) & (c.yy > 8) & (c.yy < 29) & ~((c.yy < 12) & ((c.xx < 7) | (c.xx > 30))); n = noise(34, 38, 1.6, 4, .5); c.idx(m, np.clip(np.round(1 + (n - .5) * 3 + (c.yy - 16) / 9), 0, 4), r); [c.box(3, y, 34, y + 1, RED[2]) for y in (15, 23)]; return c
put("feno", hay(), sh=(17, 3))
def bench(r=WOOD):
    c = C(48, 28); b = 24; c.box(3, b - 18, 44, b - 14, r[1]); c.box(3, b - 18, 44, b - 18, r[0]); c.box(3, b - 9, 44, b - 5, r[0]); c.box(3, b - 4, 44, b - 3, r[3]); [c.box(x, b - 14, x + 2, b, r[3]) for x in (6, 39)]; c.box(3, b - 14, 44, b - 13, r[4]); return c
put("banco", bench(), 2, 1, sh=(22, 3))
def well(r=STONE, snow=0):
    c = C(56, 66); b = 60; cx = 28; m = (((c.xx - cx) / 21) ** 2 + ((c.yy - b + 7) / 8) ** 2 < 1) | ((np.abs(c.xx - cx) < 21) & (c.yy > b - 20) & (c.yy < b - 7)); c.idx(m, blocks(9, 7, 3, 1)(c.xx, c.yy, 0, 0) + (c.xx > 40), r); c.put(((c.xx - cx) / 21) ** 2 + ((c.yy - b + 20) / 8) ** 2 < 1, r[0]); c.put(((c.xx - cx) / 17) ** 2 + ((c.yy - b + 20) / 6) ** 2 < 1, "#1c2440"); c.put((((c.xx - cx) / 14) ** 2 + ((c.yy - b + 18) / 4) ** 2 < 1), ICE[2] if snow else "#2f6cba")
    w = DWOOD if snow else WOOD; [c.box(x, b - 48, x + 2, b - 18, w[2]) for x in (9, 45)]; c.box(9, b - 36, 47, b - 34, w[1]); c.box(27, b - 33, 28, b - 26, "#d9c49e"); c.quad((13, b - 60), (30, 0), (-8, 16), shingle(5, 6), SLATE if snow else RED); c.box(5, b - 44, 51, b - 43, (SLATE if snow else RED)[4]); c.quad((43, b - 60), (0.01, 0), (8, 16), shingle(5, 6), SLATE if snow else RED); c.poly([(43, b - 60), (51, b - 44), (35, b - 44)], (SLATE if snow else RED)[2])
    if snow: c.snowcap(.7, 3, SNOW, 5)
    return c
put("poco", well(), 2, 1, sh=(24, 5)); put("fpoco", well(FSTONE, 1), 2, 1, sh=(24, 5), ring=NIGHT)
def stall(col, goods):
    c = C(80, 76); b = 70; [c.box(x, b - 50, x + 2, b, WOOD[3]) for x in (6, 70)]; c.box(4, b - 24, 74, b - 4, WOOD[2]); c.idx((c.xx >= 4) & (c.xx <= 74) & (c.yy >= b - 20) & (c.yy <= b - 3), planks(6, False, 3)(c.xx, c.yy, 0, 0), WOOD); c.box(2, b - 27, 76, b - 22, WOOD[0]); c.box(2, b - 21, 76, b - 21, WOOD[4]); rr = random.Random(len(goods) + ord(goods[0][1]))
    for i in range(22): x, y = 7 + (i % 11) * 6, b - 30 + (i // 11) * 4; g = goods[(i % 11) // 3 % len(goods)]; c.ell(x + 2, y, 3, 3, P(g[0] if False else "#ffffff", g, dk(g, .85), dk(g, .65), dk(g, .5)))
    for i in range(12): c.poly([(4 + i * 6, b - 66), (9 + i * 6, b - 66), (9 + i * 6 + (i - 5.5) * .6 + 1, b - 48), (4 + i * 6 + (i - 6.5) * .6, b - 48)], ["#fff8ec", col[1]][i % 2]); c.box(4 + i * 6 + (i - 6.5) * .6, b - 48, 9 + i * 6 + (i - 5.5) * .6, b - 44, ["#dcd0c0", col[3]][i % 2])
    c.box(3, b - 67, 76, b - 66, col[0]); return c
for i, (col, g) in enumerate(((RED, ["#f05a4a", "#ffb03c", "#8ecb58"]), (TEAL, ["#b478f0", "#54d4dc", "#ff9ec4"]), (OCHRE, ["#d9a468", "#f2d8a0", "#c06a3c"]))): put(f"banca{i}", stall(col, g), 3, 1, sh=(36, 5))
def fountain(r=STONE, ice=0):
    c = C(108, 92); b = 86; cx = 54; W_ = ICE if ice else P("#ffffff", "#bfeaff", "#5fb4ea", "#3f8fd2", "#2f6cba", "#24509c"); E = lambda y, rx, ry: ((c.xx - cx) / rx) ** 2 + ((c.yy - y) / ry) ** 2 < 1
    c.idx(E(b - 16, 50, 17) | ((np.abs(c.xx - cx) < 50) & (c.yy > b - 28) & (c.yy < b - 16)), blocks(12, 7, 4, 1)(c.xx, c.yy, 0, 0) + (c.xx > 80), r); c.put(E(b - 28, 50, 17), r[0]); c.put(E(b - 27, 46, 14.6), r[4]); m = E(b - 25, 44, 13); c.idx(m, np.where(np.abs((np.hypot((c.xx - cx) / 3.3, c.yy - b + 26) % 5) - 2) < .6, 1, 2), W_); c.box(cx - 5, b - 56, cx + 5, b - 28, r[1]); c.box(cx + 2, b - 56, cx + 5, b - 28, r[3]); c.put(E(b - 54, 24, 7), r[0]); c.put(E(b - 50, 20, 6) & (c.yy > b - 53), r[3]); c.put(E(b - 55, 20, 5), W_[2]); c.box(cx - 3, b - 74, cx + 3, b - 56, r[1]); c.box(cx + 1, b - 74, cx + 3, b - 56, r[3]); c.ell(cx, b - 77, 6, 6, GOLD if not ice else r)
    for sx in (-1, 1):
        for i in range(22): t = i / 21; X, Y = cx + sx * (18 + 9 * t), b - 54 + 27 * t * t; c.box(X - 1, Y, X + 1, Y + (3 if ice else 1), W_[0 if i % 3 else 1])
        if ice: [c.box(cx + sx * a, b - 50, cx + sx * a, b - 50 + l, W_[1]) for a, l in ((6, 12), (10, 19), (14, 9))]
    if ice: c.snowcap(.6, 4, SNOW, 4)
    return c
put("fonte", fountain(), 4, 2, sh=(52, 10), water=1); put("ffonte", fountain(FSTONE, 1), 4, 2, sh=(52, 10), ring=NIGHT)
def golem():   # estátua do Rochedo: guardião de pedra com cristal
    c = C(74, 104); b = 98; cx = 37; r = STONE; c.quad((9, b - 20), (56, 0), (0, 20), blocks(13, 8, 3), r); c.box(6, b - 24, 68, b - 20, r[0]); c.box(6, b - 19, 68, b - 19, r[4]); c.box(28, b - 14, 46, b - 6, GOLD[2]); c.box(28, b - 14, 46, b - 14, GOLD[0]); g = P("#d8cab0", "#b09c80", "#8c7862", "#68564a", "#4a3c38", "#2a201f")
    for a in ((cx - 13, b - 32, 8, 10), (cx + 13, b - 32, 8, 10), (cx, b - 53, 20, 18), (cx - 24, b - 50, 8, 9), (cx + 24, b - 50, 8, 9), (cx - 25, b - 37, 7, 9), (cx + 25, b - 37, 7, 9), (cx, b - 76, 11, 10)): c.ell(*a, g, 1.0, int(a[0]))
    c.box(cx - 6, b - 78, cx - 3, b - 76, GOLD[1]); c.box(cx + 3, b - 78, cx + 6, b - 76, GOLD[1]); c.poly([(cx, b - 63), (cx + 7, b - 54), (cx, b - 45), (cx - 7, b - 54)], TEAL[1]); c.poly([(cx, b - 63), (cx, b - 45), (cx - 7, b - 54)], TEAL[0]); return c
put("golem", golem(), 3, 2, sh=(36, 6))
def cave(r, wood=True):
    c = C(80, 62); b = 58; cx = 40; hole = (((c.xx - cx) / 27) ** 2 + ((c.yy - b + 22) / 25) ** 2 < 1) & (c.yy < b - 20) | (np.abs(c.xx - cx) < 27) & (c.yy >= b - 22) & (c.yy <= b); rim = nd.binary_dilation(hole, iterations=8) & (c.yy <= b); n = noise(62, 80, 6, 3); c.idx(rim & (n + BAY[c.yy % 4, c.xx % 4] * .1 > .12), np.clip(np.round(1.4 + (n - .5) * 4 + (c.yy - b + 40) / 30), 0, 4), r); c.idx(hole, np.digitize(c.yy, [b - 34, b - 14, b - 4]), P("#0c0a14", "#14101e", "#1e1a2c", "#2c263e"))
    if wood: [c.box(x, b - 34, x + 5, b, WOOD[2]) or c.box(x, b - 34, x + 1, b, WOOD[0]) or c.box(x + 5, b - 34, x + 5, b, WOOD[4]) for x in (cx - 28, cx + 22)]; c.box(cx - 32, b - 40, cx + 31, b - 34, WOOD[1]); c.box(cx - 32, b - 40, cx + 31, b - 40, WOOD[0]); c.box(cx - 32, b - 34, cx + 31, b - 34, WOOD[4]); c.box(cx - 5, b - 33, cx + 4, b - 25, IRON[3]); c.box(cx - 3, b - 32, cx + 2, b - 26, "#ffd86a")
    return c
put("caverna", cave(P("#e4b67c", "#c98f58", "#a87044", "#825236", "#5a3829")), 3, 1); put("qsaida", cave(P("#8c86b2", "#6c668f", "#544e74", "#413b5c", "#2f2a46"), False), 3, 1)
def ledge(r, top):
    c = C(24, 18); n = noise(18, 24, 4, 5); c.box(0, 2, 23, 15, r[2]); c.idx((c.yy >= 5) & (c.yy <= 15), np.clip(np.round(2 + (n - .5) * 3 + (c.yy - 10) / 5), 0, 4), r); c.box(0, 0, 23, 4, top[1]); c.box(0, 0, 23, 0, top[0]); [c.box(x, 5, x + 1, 5 + (x * 7 % 3), top[2]) for x in range(0, 24, 3)]; c.box(0, 15, 23, 15, r[5]); c.box(0, 16, 23, 17, "#141428", 70); return c
CL_ = P("#e4b67c", "#c98f58", "#a87044", "#825236", "#5a3829", "#3d2722"); FCL = P("#a9b9d6", "#8293b6", "#63749a", "#4a587c", "#343f5e", "#232b44")
reg("degrau", ledge(CL_, P("#a6d86a", "#86c456", "#4f9244")), 1, 1, 0, 20); reg("fdegrau", ledge(FCL, SNOW), 1, 1, 0, 20)
def chest(op, r=WOOD):
    c = C(28, 28); b = 24; c.box(3, b - 11, 24, b, r[2]); c.box(3, b - 11, 24, b - 10, r[1]); c.box(3, b - 1, 24, b, r[4])
    if op: c.box(3, b - 22, 24, b - 14, r[3]); c.box(3, b - 22, 24, b - 21, r[1]); c.box(4, b - 13, 23, b - 10, "#1c1210"); c.box(6, b - 13, 21, b - 12, GOLD[1])
    else: c.box(3, b - 19, 24, b - 12, r[1]); c.box(4, b - 20, 23, b - 20, r[0]); c.box(3, b - 12, 24, b - 12, r[4])
    [c.box(x, b - 20 if not op else b - 11, x + 2, b, GOLD[2]) for x in (5, 20)]; c.box(12, b - 13, 15, b - 8, GOLD[1]); c.box(13, b - 11, 14, b - 9, "#3c220e"); return c
put("bau", chest(0), sh=(12, 3)); put("bau1", chest(1), sh=(12, 3))
def bag_item():   # achado no chão: trouxinha com brilho
    c = C(20, 22); r = P("#ffe9b0", "#f2c56c", "#d0983e", "#a06c2c", "#6e4622"); c.ell(9.5, 12, 6.6, 6, r); c.box(7, 4, 12, 6, r[2]); c.box(6, 6, 13, 7, RED[1]); c.box(7, 3, 8, 4, r[1]); c.box(11, 3, 12, 4, r[1]); return c
put("achado", bag_item(), sh=(7, 2))
def nest():
    c = C(36, 26); r = P("#e4c088", "#b98a52", "#8c6238", "#644428", "#442e20"); c.idx(((c.xx - 18) / 15) ** 2 + ((c.yy - 15) / 8) ** 2 < 1, np.clip(np.round(1.6 + (noise(26, 36, 1.5, 3) - .5) * 4), 0, 4), r); c.put(((c.xx - 18) / 10) ** 2 + ((c.yy - 12) / 4) ** 2 < 1, r[4]); [c.ell(x, 11, 3.4, 4.4, P("#ffffff", "#f4f8ff", "#d8e4f4", "#a8bcd8", "#7c90b4")) for x in (13, 23, 18)]; return c
put("ninho", nest(), sh=(15, 3))
def spring():
    c = C(56, 40); b = 36; cx = 28; E = lambda y, rx, ry: ((c.xx - cx) / rx) ** 2 + ((c.yy - y) / ry) ** 2 < 1; n = noise(40, 56, 5, 4); c.idx(E(20, 25 + 0, 14), np.clip(np.round(1 + (n - .5) * 3 + (c.yy - 20) / 10), 0, 4), FSTONE); m = E(19, 19, 9.5); c.idx(m, np.where(np.abs((np.hypot((c.xx - cx) / 2, c.yy - 19) % 4) - 2) < .7, 0, 1 + (c.yy > 21)), GLOW); return c
put("fonteviva", spring(), 2, 1, sh=(24, 4), light="a", heal=1)
def cart(r=WOOD, broken=0):
    c = C(66, 44); b = 40; c.quad((6, b - 26), (46, 0), (0, 14), planks(5, True, 3), r); c.box(6, b - 26, 52, b - 25, r[0]); c.quad((8, b - 31), (46, 0), (-2, 5), planks(6, False, 3), [r[4]] * 2 + r); c.line(52, b - 14, 64, b - 8 if not broken else b, r[1], 2)
    for x in ((16, 42) if not broken else (16,)): m = np.hypot(c.xx - x, c.yy - b + 8); c.put((m < 9) & (m > 6), r[3]); c.put(m < 2, r[1]); [c.line(x, b - 8, x + math.cos(a) * 7, b - 8 + math.sin(a) * 7, r[2]) for a in np.arange(0, 6.2, math.pi / 3)]
    if broken: c.poly([(36, b - 2), (52, b - 4), (56, b), (34, b)], r[2])
    return c
put("carroca", cart(), 2, 1, sh=(28, 4)); put("fcarroca", cart(DWOOD, 1).snowcap(.8, 4, SNOW, 4), 2, 1, sh=(28, 4), ring=NIGHT)
def flowerpot(k):
    c = C(26, 30); c.poly([(5, 17), (20, 17), (18, 26), (7, 26)], OCHRE[3]); c.box(4, 15, 21, 17, OCHRE[2]); rr = random.Random(k); [c.ell(x, y, 3, 3, LEAF) for x, y in ((8, 11), (13, 8), (17, 12))]; [c.box(rr.randrange(4, 20), rr.randrange(4, 14), 0, 0, "#000000") for _ in range(0)]; [c.dot(rr.randrange(5, 21), rr.randrange(5, 15), rr.choice(["#ff6a7c", "#ffd45c", "#ffffff", "#ff9ec4"])) for _ in range(12)]; return c
put("vaso", flowerpot(1), sh=(9, 3))
def flagp(r, snow=0):
    c = C(38, 88); b = 84; c.box(9, b - 78, 10, b, IRON[1]); c.box(11, b - 78, 11, b, IRON[3]); c.ell(10, b - 80, 3, 3, GOLD); c.box(7, b - 3, 13, b, STONE[2] if not snow else FSTONE[2]); c.box(9, b - 74, 32, b - 73, IRON[2]); pts = [(13, b - 72), (31, b - 72), (31, b - 38), (22, b - 30), (13, b - 38)]; m = c.mask(pts); c.idx(m, 1 + ((c.xx + np.sin(c.yy * .3) * 1.5) > 25), r); c.box(13, b - 72, 31, b - 70, GOLD[1] if not snow else FSTONE[1]); c.poly([(17, b - 48), (21, b - 58), (27, b - 48)], "#fff6e2" if not snow else FSTONE[0])
    if snow: n = noise(88, 38, 4, 6); c.a[m & (n + (c.yy - b + 72) / 60 > .92)] = 0
    return c
put("bandeira", flagp(RED), ax=-1, sh=None); put("fbandeira", flagp(P("#7c8cc4", "#54649c", "#3c4878", "#2a3458", "#1c2440"), 1), ax=-1, ring=NIGHT)
def signpost2():
    c = C(44, 56); b = 52; c.box(20, b - 44, 23, b, WOOD[2]); c.box(23, b - 44, 23, b, WOOD[4]); [c.poly(p, WOOD[1]) for p in ([(6, b - 41), (32, b - 41), (38, b - 37), (32, b - 32), (6, b - 32)], [(38, b - 29), (12, b - 29), (6, b - 25), (12, b - 20), (38, b - 20)])]; [c.box(x, y, x + 16, y, WOOD[4]) for x, y in ((11, b - 38), (11, b - 35), (16, b - 26), (16, b - 23))]; return c
put("setas", signpost2(), sh=(8, 3))
def dolmen(r):
    c = C(100, 88); b = 82; g = r; [c.idx(c.mask([(x, b), (x + 3, b - 54), (x + 18, b - 56), (x + 21, b)]), np.clip(np.round(1 + (c.xx - x) / 9 + (noise(88, 100, 4, x) - .5) * 2), 0, 4), g) for x in (12, 66)]; c.idx(c.mask([(4, b - 54), (8, b - 72), (90, b - 74), (96, b - 56)]), np.clip(np.round(.8 + (c.yy - b + 74) / 9 + (noise(88, 100, 5, 9) - .5) * 2), 0, 4), g); return c
put("dolmen", dolmen(P("#e2d8c8", "#bfb2a0", "#988a7c", "#6e625c", "#4c4344", "#2a2428")), 4, 1, sh=(46, 6), gap=[1, 2]); put("fdolmen", dolmen(FR).snowcap(.7, 3, SNOW, 5), 4, 1, sh=(46, 6), ring=NIGHT, gap=[1, 2])
def snowman_dead():
    c = C(36, 50); b = 46; c.ell(17, b - 10, 13, 11, SNOW); c.ell(17, b - 26, 9, 8, SNOW); c.box(12, b - 28, 13, b - 26, NIGHT); c.box(20, b - 28, 21, b - 26, NIGHT); [c.box(12 + i * 2, b - 21 - abs(i - 2) * -1 + 1, 13 + i * 2, b - 21 + abs(i - 2) * -1 + 2, NIGHT) for i in range(5)]; c.line(6, b - 14, -1, b - 26, DWOOD[2], 2); c.line(28, b - 14, 34, b - 24, DWOOD[2], 2); c.box(10, b - 36, 24, b - 34, DWOOD[3]); c.box(12, b - 43, 22, b - 36, DWOOD[2]); return c
put("boneco", snowman_dead(), sh=(14, 4), ring=NIGHT)

# ================================================================== interiores
def counter(w, r=WOOD, top=PLAST):
    c = C(w * T, 40); b = 36; c.idx((c.yy > b - 20) & (c.yy <= b), planks(8, False, 3)(c.xx, c.yy, 0, 0), r); c.box(0, b - 28, w * T - 1, b - 20, top[1]); c.box(0, b - 28, w * T - 1, b - 28, top[0]); c.box(0, b - 20, w * T - 1, b - 19, top[4]); c.box(0, b - 2, w * T - 1, b, r[4]); c.box(0, b - 28, 0, b, r[5]); c.box(w * T - 1, b - 28, w * T - 1, b, r[5]); return c
c = counter(4); reg("balcao", c, 4, 1, 0, 36); c = counter(3, WOOD, OCHRE); reg("balcao3", c, 3, 1, 0, 36); c = counter(4, DWOOD, FSTONE); reg("fbalcao", c, 4, 1, 0, 36)
def machine():
    c = C(62, 62); b = 56; W_ = P("#ffffff", "#eef0f8", "#c8cde0", "#9aa0bc", "#6c7290", "#2c3048"); c.box(4, b - 34, 56, b, W_[1]); c.box(4, b - 34, 56, b - 32, W_[0]); c.box(50, b - 32, 56, b, W_[2]); c.box(4, b - 6, 56, b, W_[3]); c.box(8, b - 28, 46, b - 12, "#3a4a7c"); [c.ell(14 + i * 13, b - 22 + j * 8 - 2, 3.2, 3.2, P("#ffd0d8", "#f0607c", "#c8405c", "#90304c", "#5c2038")) for i in range(3) for j in range(2)]; c.box(12, b - 50, 48, b - 35, W_[2]); c.box(14, b - 48, 46, b - 37, "#1c2c50"); c.line(16, b - 42, 24, b - 42, "#54f0a8"); c.line(24, b - 42, 27, b - 46, "#54f0a8"); c.line(27, b - 46, 31, b - 38, "#54f0a8"); c.line(31, b - 38, 34, b - 42, "#54f0a8"); c.line(34, b - 42, 44, b - 42, "#54f0a8"); return c
put("maquina", machine(), 2, 1, ring=NIGHT)
def shelf(goods, r=WOOD, w=2, seed=1):
    c = C(w * T + 2, 66); b = 62; c.box(1, b - 56, w * T, b, r[3]); c.box(1, b - 56, w * T, b - 54, r[0]); c.box(1, b - 54, 3, b, r[1]); c.box(w * T - 2, b - 54, w * T, b, r[2]); rr = random.Random(seed)
    for k, y in enumerate((b - 39, b - 22, b - 5)):
        c.box(4, y - 13, w * T - 3, y - 1, r[4]); c.box(4, y, w * T - 3, y + 1, r[0]); x = 5
        while x < w * T - 6:
            g = rr.choice(goods); gw = rr.randrange(3, 6); gh = rr.randrange(7, 12)
            if rr.random() < .9: c.box(x, y - gh, x + gw - 1, y - 1, g); c.box(x, y - gh, x, y - 1, dk(g, 1.25)); c.box(x + gw - 1, y - gh, x + gw - 1, y - 1, dk(g, .7))
            x += gw + (0 if goods is BOOKS else 1)
    return c
BOOKS = ["#b8483c", "#3c6cae", "#4a8c54", "#d8a43c", "#7c549c", "#8c5c3c"]; put("estante", shelf(BOOKS), 2, 1); put("prateleira", shelf(["#f0605c", "#5ca4f0", "#ffd45c", "#ffffff", "#b478f0", "#8ecb58"], WOOD, 2, 5), 2, 1); put("festante", shelf(["#4c3f5e", "#3c4a6c", "#5c5464", "#2c3450"], DWOOD, 2, 9), 2, 1, ring=NIGHT)
def bed(q, r=WOOD, snow=0):
    c = C(30, 58); b = 54; c.box(3, b - 48, 26, b, r[2]); c.box(3, b - 50, 26, b - 42, r[1]); c.box(3, b - 50, 26, b - 49, r[0]); c.box(5, b - 41, 24, b - 4, "#f4f6ff"); c.box(7, b - 40, 22, b - 32, "#ffffff"); c.box(7, b - 32, 22, b - 32, "#b8c4e0"); c.box(5, b - 28, 24, b - 4, q[1]); c.box(5, b - 28, 24, b - 25, q[0]); c.box(22, b - 28, 24, b - 4, q[3]); [c.box(5, y, 24, y, q[2]) for y in range(int(b - 20), int(b - 4), 6)]; c.box(3, b - 4, 26, b, r[1]); c.box(3, b, 26, b, r[4]); return c
put("cama", bed(RED), 1, 2); put("cama1", bed(BLUE), 1, 2); put("fcama", bed(P("#8c94b4", "#6c7494", "#525a7a", "#3c4260"), DWOOD), 1, 2, ring=NIGHT)
def table(r=WOOD, cloth=None):
    c = C(54, 44); b = 40; [c.box(x, b - 14, x + 3, b, r[3]) for x in (5, 45)]; c.box(3, b - 28, 50, b - 12, r[1]); c.idx((c.xx >= 3) & (c.xx <= 50) & (c.yy >= b - 28) & (c.yy <= b - 14), planks(5, True, 3)(c.xx, c.yy, 0, 0), r); c.box(3, b - 13, 50, b - 11, r[4])
    if cloth: c.box(14, b - 28, 39, b - 8, cloth[1]); c.box(14, b - 9, 39, b - 8, cloth[3]); c.ell(26, b - 23, 5, 3.4, P("#ffffff", "#f4f0ec", "#d0c8c4", "#a8a09c", "#7c7470")); c.ell(26, b - 25, 3, 2, P("#ffb070", "#f08040", "#c05c2c", "#8c3c1c", "#5c2814"))
    return c
put("mesa", table(WOOD, RED), 2, 1); put("fmesa", table(DWOOD), 2, 1, ring=NIGHT)
def stool(r=WOOD): c = C(22, 24); c.box(6, 12, 8, 19, r[3]); c.box(13, 12, 15, 19, r[4]); c.ell(10.5, 10, 7, 4, [r[0], r[1], r[1], r[2], r[3]]); return c
put("banqueta", stool()); put("fbanqueta", stool(DWOOD), ring=NIGHT)
def plant(): 
    c = C(30, 44); c.poly([(8, 28), (21, 28), (19, 39), (10, 39)], OCHRE[3]); c.box(7, 26, 22, 28, OCHRE[1]); [c.ell(x, y, 5.5, 5.5, LEAF, .8, x) for x, y in ((9, 18), (20, 17), (14, 10), (15, 21))]; return c
put("planta", plant(), sh=(9, 3))
def hearth(on=1, r=STONE):
    c = C(62, 68); b = 64; c.quad((4, b - 44), (54, 0), (0, 44), blocks(10, 7, 3, 1), r); c.quad((14, b - 60), (34, 0), (0, 16), blocks(10, 7, 4, 1), r); c.box(1, b - 47, 60, b - 42, WOOD[1] if on else r[0]); c.box(1, b - 42, 60, b - 41, WOOD[4] if on else r[4]); m = (((c.xx - 31) / 17) ** 2 + ((c.yy - b + 14) / 20) ** 2 < 1) & (c.yy <= b); c.put(m, "#1a1218" if on else "#0e1222")
    if on: f = m & (((c.xx - 31) / 11) ** 2 + ((c.yy - b) / 17) ** 2 < 1); c.idx(f, np.digitize(np.hypot((c.xx - 31) / 11, (c.yy - b) / 17), [.35, .6, .82]), P("#fff6b8", "#ffc23c", "#f0702c", "#a83420"))
    else: [c.poly([(x, b), (x + 3, b - h), (x + 6, b)], ICE[1]) for x, h in ((20, 9), (27, 15), (34, 8))]
    c.box(18, b - 4, 44, b - 1, WOOD[3] if on else DWOOD[3]); return c
put("lareira", hearth(), 3, 1, fire=[30, -10]); put("flareira", hearth(0, FSTONE), 3, 1, ring=NIGHT)
def frame(kind):
    c = C(30, 34); c.box(3, 3, 26, 28, GOLD[3]); c.box(3, 3, 26, 4, GOLD[1]); c.box(6, 6, 23, 25, "#8cc4ec")
    if kind == 0: c.poly([(6, 25), (13, 12), (18, 19), (21, 15), (23, 25)], "#8c6a4a"); c.poly([(11, 16), (13, 12), (15, 15)], "#ffffff")
    if kind == 1: c.box(6, 6, 23, 25, "#1c2440"); c.ell(14.5, 14, 4, 5, P("#dce8f8", "#b0c4e0", "#8098c0", "#5c74a0", "#405480")); c.poly([(7, 25), (11, 17), (18, 17), (22, 25)], "#2c3c68"); c.poly([(9, 14), (10, 7), (14, 6), (19, 7), (20, 14), (18, 9), (11, 9)], "#e8f4ff"); c.dot(13, 14, "#54f0ff"); c.dot(16, 14, "#54f0ff")
    if kind == 2: c.box(6, 6, 23, 25, "#1c2440"); c.line(8, 7, 21, 24, "#8c9cc4"); c.line(21, 8, 14, 16, "#8c9cc4"); c.line(14, 16, 9, 23, "#8c9cc4"); c.poly([(7, 7), (12, 7), (7, 14)], "#a8c8e8")
    return c
for i in range(3): put(f"quadro{i}", frame(i), wall=1)
def pillar(r, ice=0):
    c = C(34, 92); b = 86; m = (np.abs(c.xx - 16.5) < 10) & (c.yy > b - 72) & (c.yy < b - 6); u = (c.xx - 16.5) / 10; c.idx(m, np.digitize(u, [-.7, .1, .5, .8]) + ((c.xx % 5) == 0), r); [c.box(16 - w, y, 17 + w, y + h, r[k]) for y, h, w, k in ((b - 80, 4, 14, 0), (b - 75, 3, 12, 2), (b - 8, 3, 12, 1), (b - 4, 4, 14, 2))]
    if ice: n = noise(92, 34, 6, 4); c.idx(m & (n > .56) & (c.yy > b - 44), np.where(n > .7, 0, 1), ICE)
    return c
put("pilar", pillar(STONE), sh=(16, 4)); put("fpilar", pillar(CSTONE, 1), sh=(16, 4), ring=NIGHT)
def candle(f=0):
    c = C(34, 60); b = 56; r = IRON; c.box(16, b - 36, 17, b, r[1]); c.box(11, b - 2, 22, b, r[3]); c.box(6, b - 30, 27, b - 29, r[1]); [c.box(x, b - h, x + 1, b - h + 6, "#e8f0ff") for x, h in ((6, 36), (16, 42), (26, 36))]
    for x, h in ((6, 36), (16, 42), (26, 36)): c.box(x - 1, b - h - 5, x + 2, b - h - 1, GLOW[2]); c.box(x, b - h - 7, x + 1, b - h - 1, GLOW[0])
    return c
put("candelabro", candle(), sh=(8, 3), ring=NIGHT, lamp=[12, -42, 1])
def armor():
    c = C(32, 60); b = 56; r = IRON; c.box(7, b - 3, 24, b, CSTONE[3]); c.box(10, b - 18, 14, b - 4, r[2]); c.box(17, b - 18, 21, b - 4, r[3]); c.ell(15.5, b - 28, 9, 11, r); c.ell(6, b - 33, 4, 4, r); c.ell(25, b - 33, 4, 4, r); c.ell(15.5, b - 44, 6, 7, r); c.box(11, b - 45, 20, b - 43, "#0c1020"); c.dot(13, b - 44, GLOW[1]); c.dot(18, b - 44, GLOW[1]); c.box(27, b - 52, 28, b, DWOOD[1]); c.poly([(24, b - 50), (28, b - 58), (31, b - 50)], r[0]); c.line(15, b - 51, 19, b - 57, RED[2], 2); return c
put("armadura", armor(), sh=(11, 3), ring=NIGHT)
def throne():
    c = C(112, 132); b = 126; k = crystal(100, 112, 41, ICE, 11); k.a[k.a[..., 3] < 200] = 0; c.over(k, 0, b + 7 - k.h); r = CSTONE; cx = 56; c.poly([(cx - 24, b - 20), (cx - 24, b - 72), (cx - 14, b - 92), (cx, b - 78), (cx + 14, b - 92), (cx + 24, b - 72), (cx + 24, b - 20)], r[2]); c.poly([(cx - 17, b - 24), (cx - 17, b - 66), (cx, b - 72), (cx + 17, b - 66), (cx + 17, b - 24)], "#35265a"); c.box(cx - 17, b - 30, cx + 17, b - 20, "#493578"); c.box(cx - 17, b - 30, cx + 17, b - 29, "#7d63b0"); c.box(cx - 26, b - 40, cx - 18, b - 8, r[1]); c.box(cx + 18, b - 40, cx + 26, b - 8, r[3]); c.box(cx - 24, b - 19, cx + 24, b - 6, r[1]); c.box(cx - 24, b - 7, cx + 24, b - 6, r[4]); c.box(cx - 32, b - 5, cx + 32, b, r[0]); c.box(cx - 32, b, cx + 32, b, r[4]); c.ell(cx, b - 80, 5, 5, GLOW); c.snowcap(.4, 5, SNOW, 4); return c
put("trono", throne(), 4, 2, sh=(50, 6), ring=NIGHT, light="a")
def coffin():
    c = C(34, 58); b = 54; c.poly([(9, b), (4, b - 32), (11, b - 48), (22, b - 48), (29, b - 32), (24, b)], ICE[2]); c.poly([(11, b - 3), (7, b - 31), (13, b - 45), (20, b - 45), (26, b - 31), (22, b - 3)], ICE[1]); c.ell(16.5, b - 36, 4, 5, P("#7c90c0", "#5c70a4", "#445888", "#34446c", "#243454")); c.poly([(11, b - 28), (22, b - 28), (20, b - 6), (13, b - 6)], "#4c6098"); c.line(9, b - 34, 13, b - 10, ICE[0], 2); return c
put("esquife", coffin(), 1, 2, sh=(13, 3), ring=NIGHT)
def stairs(up):
    c = C(52, 52)
    for i in range(7): y = 4 + i * 6; c.box(3, y, 48, y + 2, CSTONE[0 + (i > 3 if not up else i < 2)]); c.box(3, y + 3, 48, y + 5, CSTONE[(2 + i // 3) if not up else 3])
    c.box(1, 2, 3, 46, CSTONE[1]); c.box(48, 2, 50, 46, CSTONE[3]); return c
put("escada", stairs(1), 2, 2, ring=NIGHT, flat=1)
def piano():
    c = C(58, 52); b = 48; r = DWOOD; c.box(4, b - 34, 53, b - 4, r[2]); c.box(4, b - 36, 53, b - 33, r[0]); c.box(4, b - 18, 53, b - 13, "#e8ecf8"); [c.box(x, b - 18, x + 1, b - 16, NIGHT) for x in range(7, 52, 4)]; c.box(4, b - 12, 53, b - 4, r[3]); [c.box(x, b - 4, x + 3, b, r[4]) for x in (6, 48)]; c.box(20, b - 30, 36, b - 21, "#c8d0e4"); return c
put("piano", piano(), 2, 1, ring=NIGHT)
def doormat(col): c = C(26, 14); c.box(1, 1, 24, 12, col[2]); c.box(3, 3, 22, 10, col[1]); c.box(3, 3, 22, 3, col[0]); return c
reg("capacho", doormat(RED), 1, 1, 1, 18, flat=1); reg("fcapacho", doormat(SLATE), 1, 1, 1, 18, flat=1)
def rack():
    c = C(54, 56); b = 52; c.box(3, b - 40, 50, b - 36, WOOD[1]); c.box(3, b - 16, 50, b - 12, WOOD[1]); [c.box(x, b - 42, x + 2, b, WOOD[3]) for x in (4, 47)]
    for i, x in enumerate((11, 20, 29, 38)): c.box(x, b - 46 + i % 2 * 4, x + 2, b - 14, IRON[0]); c.box(x + 2, b - 46 + i % 2 * 4, x + 2, b - 14, IRON[3]); c.box(x - 3, b - 24, x + 5, b - 22, GOLD[2])
    return c
put("armas", rack(), 2, 1)
def anvil(): c = C(38, 30); b = 26; r = IRON; c.box(12, b - 8, 26, b, WOOD[2]); c.box(8, b - 17, 30, b - 12, r[1]); c.box(8, b - 17, 30, b - 17, r[0]); c.box(13, b - 12, 25, b - 9, r[3]); c.poly([(8, b - 17), (1, b - 15), (8, b - 13)], r[2]); return c
put("bigorna", anvil(), 1, 1, sh=(13, 3))
def win_in(cold=0):
    c = C(34, 36); fr = DWOOD if cold else WOOD; g = P("#dff6ff", "#8fcdea", "#4f8cc0") if cold else P("#fffbe0", "#c8ecff", "#8cc8f0"); c.box(3, 3, 30, 30, fr[1]); c.box(3, 3, 30, 4, fr[0]); c.box(6, 6, 27, 27, g[1]); t = (c.xx - 6) + (c.yy - 6); m = (c.xx >= 6) & (c.xx <= 27) & (c.yy >= 6) & (c.yy <= 27); c.put(m & (t < 14), g[0]); c.put(m & (t > 32), g[2]); c.box(16, 6, 17, 27, fr[2]); c.box(6, 16, 27, 17, fr[2]); c.box(1, 30, 32, 32, fr[0]); return c
put("janela", win_in(), wall=1); put("fjanela", win_in(1), wall=1, ring=NIGHT)
def vitral():
    c = C(38, 48); arch(c, 18, 44, 24, 40, GLOW, CSTONE); return c
put("vitral", vitral(), wall=1, ring=NIGHT, light="a")
# bruxa: só um vulto translúcido
def ghost(f):
    c = C(48, 72); cx = 24; r = P("#f4ffff", "#c8ecff", "#8cc4ec", "#5c90c8", "#3c64a0"); m = (np.abs(c.xx - cx - np.sin(c.yy * .16 + f * 2) * 2.4) < 6 + (c.yy - 24) * .26) & (c.yy > 22) & (c.yy < 60 + 6 * np.sin(c.xx * .8 + f * 2)); c.idx(m, np.clip(np.round(1.4 + (c.xx - cx) / 10 + (c.yy - 30) / 26), 0, 4), r); c.ell(cx, 16, 7, 8, r); h = (np.abs(c.xx - cx) < 9 + (c.yy - 10) * .12) & (c.yy > 6) & (c.yy < 46 + 4 * np.sin(c.xx)) & ((np.abs(c.xx - cx) > 5) | (c.yy < 12)); c.idx(h, np.where((c.xx % 4) == 0, 2, 1), r); [c.poly([(cx + x - 2, 8), (cx + x, 8 - l), (cx + x + 2, 8)], r[0]) for x, l in ((-7, 6), (-3, 8), (0, 8), (3, 8), (7, 6))]; c.box(cx - 4, 16, cx - 3, 17, "#1c3c78"); c.box(cx + 3, 16, cx + 4, 17, "#1c3c78"); c.box(cx - 1, 21, cx + 1, 21, "#3c64a0"); a = (255 * np.clip(1.15 - (c.yy - 20) / 46, .12, .86)).astype(np.uint8); k = c.a[..., 3] > 0; c.a[k, 3] = a[k]; return c
for f in range(2): reg(f"bruxa{f}", ghost(f), 1, 1, 12, 66)
