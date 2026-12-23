# ================================================================== Prestígio do Chalé: grãos, ervas, Matrix, moinho e as áreas novas
GRL = P("#d8f08c", "#a4d45c", "#6cae48", "#3f8040", "#285c38", "#143424")
def grain(nm, st):
    c = C(30, 46); b = 42; rr = random.Random(ord(nm[0]) * 3 + len(nm)); K = {"trigo": GOLD, "arroz": P("#fffbe0", "#f2e8a8", "#d4c470", "#a89848", "#786830", "#3c3418"), "milho": P("#fff0a0", "#ffd84c", "#f0b030", "#b87c20", "#7c5018", "#3c240c"),
        "ervaverde": P("#c8ffd8", "#7cf0a8", "#3cc480", "#24906a", "#1a6450", "#0c3028"), "ervarubra": P("#ffd0c0", "#ff8c78", "#e4483c", "#ac2c3c", "#701c34", "#380c20"), "ervaceleste": P("#e4f8ff", "#a0e0ff", "#58b0f0", "#3478c8", "#24508c", "#102448")}[nm]
    if st == 0: [c.box(x, y, x + 1, y + 1, K[1]) or c.dot(x + 1, y + 2, "#4a2c22") for x, y in ((7, b - 9), (13, b - 13), (20, b - 9), (12, b - 5), (17, b - 6))]; return c
    if nm in ("trigo", "arroz"):
        h = (0, 8, 15, 21, 23)[st]; r = GRL if st < 4 else (GOLD if nm == "trigo" else P("#e8e890", "#c8d468", "#98b048", "#688838", "#48642c", "#24341c"))
        for i in range(7):
            x = 4 + i * 3.6; L = h + rr.uniform(-2, 2); d = rr.uniform(-1.5, 1.5) + (2.5 if nm == "arroz" and st > 2 else 0); c.line(x, b - 3 - i % 2 * 2, x + d, b - 3 - L, r[2 + i % 2]); c.dot(x + d * .5 + 1, b - 3 - L * .55, r[1])
            if st == 1: c.dot(x + 1, b - 2 - L, r[1])
            if st >= 3:
                for q in range(5 if nm == "trigo" else 4): c.box(x + d - 1 + (q * .7 if nm == "arroz" else 0), b - 3 - L + q * 2 - 3, x + d + 1 + (q * .7 if nm == "arroz" else 0), b - 3 - L + q * 2 - 2, (K if st == 4 else GRL)[(q + i) % 2 if q < 3 else 2])
    elif nm == "milho":
        h = (0, 9, 18, 28, 31)[st]
        for x0 in ((14,) if st < 2 else (9, 20)):
            c.box(x0, b - h, x0 + 1, b - 3, GRL[3])
            for i in range(2 + st): t = i / (2 + st); s_ = 1 if (i + x0) % 2 else -1; X = x0 + .5; Y = b - 5 - (h - 6) * t; c.line(X, Y, X + s_ * 5, Y - 5, GRL[1], 2); c.line(X + s_ * 5, Y - 5, X + s_ * 8, Y - 2, GRL[2], 2)
            if st >= 3: c.line(x0, b - h, x0 - 2, b - h - 4, K[1]); c.line(x0 + 1, b - h, x0 + 3, b - h - 4, K[2])
            if st == 4: c.ell(x0 + 3, b - h * .52, 2.8, 5, K); c.box(x0 + 1, b - h * .52 + 2, x0 + 5, b - h * .52 + 4, GRL[2])
    else:
        n = (0, 3, 5, 7, 8)[st]; r = GRL if st < 3 else K; L = (0, 7, 11, 14, 15)[st]
        for i in range(n):
            a = math.pi * (.12 + .76 * i / max(1, n - 1)); x1, y1 = 14.5 + math.cos(a) * L, b - 5 - math.sin(a) * L * 1.25; mx, my = 14.5 + math.cos(a) * L * .55, b - 5 - math.sin(a) * L * .7
            c.poly([(14.5, b - 4), (mx - math.sin(a) * 3, my - math.cos(a) * 3), (x1, y1), (mx + math.sin(a) * 3, my + math.cos(a) * 3)], r[1 + i % 3]); c.line(14.5, b - 5, x1, y1, r[0 if i % 2 else 3])
        if st == 4: [c.ell(x, y, 2.2, 2.2, P("#ffffff", "#fff8d0", "#ffe48c", "#f0c050", "#b08030")) for x, y in ((14.5, b - 25), (7, b - 18), (22, b - 18))]
    c.ring("#143424" if st < 4 else K[5]); return c
for n_ in ("trigo", "arroz", "milho", "ervaverde", "ervarubra", "ervaceleste"): [reg(f"pl_{n_}{st}", grain(n_, st), 1, 1, 3, 42) for st in range(5)]
# ---- ícones
def feixe(k, tip):
    def f(c): [c.line(12 + a, 22, 12 + a * 2.6, 8 + abs(a), k[2 + i % 2]) for i, a in enumerate((-3, -1.5, 0, 1.5, 3))]; [tip(c, 12 + a * 2.6, 7 + abs(a)) for a in (-3, -1.5, 0, 1.5, 3)]; c.box(9, 15, 16, 17, RED[1])
    return f
ici("trigo", feixe(GOLD, lambda c, x, y: [c.box(x - 1, y - 4 + q * 2, x + 1, y - 3 + q * 2, GOLD[q % 2]) for q in range(4)]))
ici("arroz", feixe(GRL, lambda c, x, y: [c.box(x - 1, y - 3 + q * 2, x, y - 2 + q * 2, "#fffbe0") for q in range(4)]))
ici("milho", lambda c: (c.ell(13, 11, 5.4, 9, P("#fff0a0", "#ffd84c", "#f0b030", "#b87c20", "#7c5018")), [c.dot(x, y, "#b87c20") for x in (10, 13, 16) for y in range(5, 18, 3)], c.poly([(5, 10), (12, 23), (8, 23), (4, 17)], GRL[1]), c.poly([(21, 10), (13, 23), (18, 23), (22, 17)], GRL[2])))
for n_, k_ in (("ervaverde", P("#c8ffd8", "#7cf0a8", "#3cc480", "#24906a", "#1a6450")), ("ervarubra", P("#ffd0c0", "#ff8c78", "#e4483c", "#ac2c3c", "#701c34")), ("ervaceleste", P("#e4f8ff", "#a0e0ff", "#58b0f0", "#3478c8", "#24508c"))):
    ici(n_, lambda c, k=k_: ([c.poly([(12.5, 22), (12.5 + dx - w, y + 5), (12.5 + dx * 1.4, y), (12.5 + dx + w, y + 6)], k[i % 3 + 1]) for i, (dx, y, w) in enumerate(((-7, 9, 2), (7, 9, 2), (-4, 4, 3), (4, 4, 3), (0, 2, 3)))], c.line(12, 6, 12, 22, k[4])))
def saco(k, l): return lambda c: (c.poly([(6, 8), (19, 8), (22, 22), (3, 22)], k[1]), c.poly([(15, 8), (19, 8), (22, 22), (17, 22)], k[2]), c.box(7, 4, 18, 7, k[2]), c.box(6, 7, 19, 8, RED[2]), l(c))
ici("farinha", saco(WT, lambda c: [c.box(12 + a, 12 + b_, 13 + a, 13 + b_, OCHRE[1]) for a, b_ in ((0, 0), (-2, 2), (2, 2), (0, 4), (-2, 6), (2, 6))]))
ici("oleo", lambda c: (c.ell(12.5, 15, 7, 7.6, GOLD), c.box(10, 3, 15, 9, GOLD[1]), c.box(9, 1, 16, 4, WOOD[1]), c.box(8, 11, 10, 17, "#fff6b8")))
ici("tempero", lambda c: (c.box(7, 8, 18, 22, P("#e8f4ff")[0]), c.box(7, 14, 18, 21, "#e4483c"), [c.dot(x, y, k) for x, y, k in ((9, 15, "#ffd84c"), (12, 17, "#7cf0a8"), (15, 15, "#ffd84c"), (14, 19, "#7cf0a8"), (10, 19, "#ffd0c0"))], c.box(6, 4, 19, 8, IRON[1]), c.box(6, 4, 19, 4, IRON[0])))
ici("sal", lambda c: (c.poly([(3, 21), (9, 8), (14, 4), (20, 12), (23, 21)], WT[1]), c.poly([(14, 4), (20, 12), (23, 21), (15, 21)], WT[2]), [c.dot(x, y, "#ffffff") for x, y in ((9, 13), (13, 9), (11, 18), (16, 15))]))
ici("coco", lambda c: (c.ell(12.5, 13, 9.4, 9, WOOD), c.ell(12.5, 11, 6.6, 5.4, WT), c.ell(12.5, 11.6, 4.4, 3.2, P("#e4f8ff", "#c8ecf8", "#a8dcf0", "#88c4e0", "#68a4c8"))))
ici("cristal", lambda c: (c.poly([(12, 1), (18, 8), (16, 22), (8, 22), (6, 9)], GLOW[1]), c.poly([(12, 1), (18, 8), (16, 22), (12, 22)], GLOW[2]), c.line(12, 1, 12, 22, GLOW[0]), c.poly([(3, 13), (7, 16), (7, 22), (3, 22)], GLOW[3])))
def prato(base, itens, vapor=1):
    def f(c):
        if base == "tigela": c.ell(12.5, 13, 10, 5, WT); itens(c); c.poly([(2, 14), (23, 14), (18, 22), (7, 22)], RED[1]); c.poly([(15, 14), (23, 14), (18, 22), (13, 22)], RED[2]); c.box(4, 16, 20, 16, "#ffd95a")
        else: c.ell(12.5, 18, 11, 5, WT); c.ell(12.5, 17.4, 8.4, 3.4, P("#f4f0e8", "#e4dccc", "#d0c4b0", "#b4a48c", "#8c7c68")); itens(c)
        if vapor: [c.dot(x, y, "#ffffff") for x, y in ((9, 5), (10, 3), (16, 4), (15, 2))]
    return f
BRD = P("#ffe4b0", "#f0bc70", "#d09048", "#a0682c", "#6c421c")
ici("d_pao", prato("p", lambda c: (c.ell(12.5, 12, 9, 6, BRD), [c.line(x, 9, x + 2, 13, "#fff0cc") for x in (7, 11, 15)])))
ici("d_risoto", prato("tigela", lambda c: (c.ell(12.5, 11, 8, 4, P("#fffbe0", "#f8eca8", "#ecd470", "#c8a848", "#98782c")), [c.dot(x, y, k) for x, y, k in ((8, 10, "#e4483c"), (13, 9, "#3cc480"), (16, 11, "#e4483c"), (11, 12, "#3cc480"))])))
ici("d_curry", prato("tigela", lambda c: (c.ell(9, 11, 6, 4, WT), c.ell(16, 11, 6, 4, P("#ffb060", "#e87c30", "#c05420", "#8c3818", "#5c2410")), c.ell(17, 10, 1.6, 1.4, RED))))
ici("d_torta", prato("p", lambda c: (c.poly([(3, 17), (12, 5), (22, 14), (20, 18), (6, 19)], BRD[1]), c.poly([(5, 14), (12, 5), (22, 12), (8, 16)], P("#c8386c")[0]), c.line(5, 13, 12, 5, BRD[0]), [c.dot(x, y, "#ffa0c4") for x, y in ((11, 9), (14, 10), (11, 12))]), 0))
ici("d_ensopado", prato("tigela", lambda c: (c.ell(12.5, 11.6, 9, 4, P("#90d468", "#5cac48", "#3c8440", "#285c38", "#18402c")), c.ell(9, 10.4, 2, 1.6, GOLD), c.ell(15, 11, 2.2, 1.6, WT))))
ici("d_tempura", prato("p", lambda c: ([c.line(6 + i * 4, 17, 9 + i * 4, 6, BRD[1], 4) or c.line(6 + i * 4, 16, 9 + i * 4, 6, BRD[0]) for i in range(3)], c.box(17, 15, 21, 17, "#58b0f0")), 0))
ici("d_mochi", prato("p", lambda c: (c.ell(7.5, 14, 5, 4.4, P("#ffe4f0", "#ffbcd8", "#f090b8", "#c86090", "#904068")), c.ell(17.5, 14, 5, 4.4, P("#e4ffe4", "#b8f0b8", "#88d088", "#58a060", "#387040")), c.ell(12.5, 8.6, 5, 4.4, WT)), 0))
ici("d_moqueca", prato("tigela", lambda c: (c.ell(12.5, 11.4, 9, 4.2, P("#ffd080", "#ffa040", "#e87028", "#b04818", "#702c10")), c.ell(10, 10, 3, 1.8, WT), [c.dot(x, y, "#3cc480") for x, y in ((15, 9), (17, 11), (13, 12))])))
ici("d_cha", lambda c: (c.poly([(4, 9), (18, 9), (16, 21), (6, 21)], TEAL[1]), c.poly([(12, 9), (18, 9), (16, 21), (12, 21)], TEAL[2]), c.ell(11, 9.4, 7, 2.4, P("#a0e0ff", "#58b0f0", "#3478c8", "#24508c", "#183868")), c.line(18, 11, 22, 13, TEAL[1], 2), c.line(22, 13, 17, 17, TEAL[2], 2), [c.dot(x, y, "#ffffff") for x, y in ((9, 4), (10, 2), (13, 5), (12, 3))]))
ici("d_banquete", lambda c: (c.ell(12.5, 19, 12, 5, GOLD), c.ell(12.5, 14, 8, 6, BRD), c.ell(6, 16, 3, 3, RED), c.ell(19.5, 16, 3, 3, LEAF), c.poly([(9, 6), (11, 2), (13, 5), (15, 2), (17, 6)], GOLD[0])))
# ---- cesto coletivo de Apricorns
APC = ("#e0393e", "#f2c83a", "#3f7fe0", "#4fbf5a", "#f08ac0", "#eef0f4", "#3a3a46")
c = CC(82, 58); b = 53; [c.box(x, 8, x + 3, b, WOOD[2]) or c.box(x, 8, x, b, WOOD[0]) for x in (5, 73)]
c.poly([(2, 10), (79, 10), (75, 2), (6, 2)], LEAF[2]); [c.box(x, 2, x + 4, 11, LEAF[1]) for x in range(8, 74, 12)]; c.box(2, 10, 79, 12, LEAF[4])
def cesta(x, y, k):
    c.ell(x + 9, y, 8, 4, [dk(k, z) for z in (1.12, 1, .9, .72, .5)]); [c.ell(x + 9 + a, y - 2 + abs(a) * .2, 3, 3, [dk(k, z) for z in (1.25, 1.1, 1, .75, .5)]) for a in (-5, 5, 0)]; c.poly([(x, y), (x + 18, y), (x + 15, y + 10), (x + 3, y + 10)], OCHRE[2]); [c.box(x + 2, y + 2 + q * 3, x + 16, y + 2 + q * 3, OCHRE[1 + q % 2 * 2]) for q in range(3)]
c.box(6, 29, 76, 32, WOOD[1]); c.box(6, 32, 76, 32, WOOD[4]); [cesta(12 + i * 20, 19, APC[i]) for i in range(3)]; c.box(4, 47, 78, 50, WOOD[1]); c.box(4, 50, 78, b, WOOD[3]); [cesta(4 + i * 18.6, 37, APC[3 + i]) for i in range(4)]
c.ring(OUTW); c.eshadow(41, b, 36, 4, 90); reg("aprcesto", c, 3, 1, 5, 53)
# ---- Matrix de Apricorn: árvore de cristal no centro de um círculo de runas
c = CC(150, 172); b = 162; MG = P("#ffffff", "#d4fff0", "#8cf4d8", "#48c8b8", "#2c8c98", "#1c4c68"); VI = P("#f4e4ff", "#d0b0ff", "#a47cf0", "#7450c0", "#4c3490", "#281c50")
for q, (rx, ry, k) in enumerate(((52, 13, STONE), (44, 10.4, FSTONE), (34, 7.6, MG))): c.ell(74.5, b - 6 - q * 4, rx, ry, k)
[c.box(74.5 + math.cos(a) * 40 - 1, b - 14 + math.sin(a) * 8.6 - 1, 74.5 + math.cos(a) * 40 + 1, b - 14 + math.sin(a) * 8.6 + 1, GOLD[1]) for a in np.linspace(0, 6.28, 15)]
c.poly([(60, b - 14), (66, b - 60), (62, b - 84), (74, b - 72), (88, b - 86), (83, b - 58), (90, b - 14)], VI[2]); c.poly([(74, b - 72), (88, b - 86), (83, b - 58), (90, b - 14), (77, b - 14)], VI[3]); c.poly([(64, b - 16), (68, b - 58), (71, b - 58), (69, b - 16)], VI[1])
for cx, cy, R_, k in ((44, 62, 27, MG), (106, 60, 27, MG), (75, 38, 33, MG), (62, 72, 20, VI), (92, 74, 19, VI)):
    rr = random.Random(cx); c.ell(cx, cy, R_, R_ * .8, k, .5, cx)
    for _ in range(9): a, d = rr.uniform(0, 6.28), rr.uniform(.2, .85); X, Y = cx + math.cos(a) * d * R_, cy + math.sin(a) * d * R_ * .8; c.poly([(X, Y - 5), (X + 3, Y), (X, Y + 5), (X - 3, Y)], k[0 if _ % 3 else 3])
for i, k in enumerate(APC): a = -2.9 + i * .45 + .1; X, Y = 75 + math.cos(a) * 52, 74 + math.sin(a) * 52; c.ell(X, Y, 6, 6, [dk(k, z) for z in (1.3, 1.12, 1, .75, .5)]); c.box(X - 1, Y - 9, X + 1, Y - 6, VI[3]); c.box(X - 3, Y - 3, X - 2, Y - 2, "#ffffff")
c.ring("#1c1c44"); c.eshadow(75, b, 50, 6, 90); reg("matriz", c, 4, 2, 27, 162, light="a")
def runa(w, h):
    c = CC(w, h); u, v = (c.xx - w / 2 + .5) / (w / 2), (c.yy - h / 2 + .5) / (h / 2); d = np.hypot(u, v); a = np.arctan2(v, u); c.put(np.abs(d - .95) < .022, "#8cf4d8"); c.put(np.abs(d - .86) < .014, "#48c8b8"); c.put(np.abs(d - .5) < .02, "#a47cf0")
    c.put((np.abs(d - .905) < .03) & ((a * 21 / 6.283) % 1 < .5), "#d4fff0"); q = np.abs(((a * 7 / 6.2832) % 1) - .5) * 2; c.put((d < .84) & (d > .52) & (np.abs(d - (.54 + .3 * q)) < .02), "#8cf4d8"); return c
reg("mrunas", runa(432, 288), 1, 1, 0, 288, flat=1)
c = CC(46, 28); c.ell(22.5, 14, 21, 11, P("#d4fff0", "#8cf4d8", "#48c8b8", "#2c8c98", "#1c5c70")); c.ell(22.5, 13, 16, 7.6, P("#7c5a44", "#6a4a38", "#58392c", "#462c22", "#34201a")); c.ring("#1c3c50"); reg("mcanteiro", c, 2, 1, -1, 25, flat=1)
# ---- termas, estátua dourada, brasão, lapidaria
c = CC(126, 76); b = 70; c.ell(62.5, b - 32, 60, 31, STONE, .5, 3); c.ell(62.5, b - 34, 50, 24, P("#c8f8ff", "#8ce4f4", "#58c4e0", "#38a0c8", "#2878a4")); [c.ell(62.5 + math.cos(a) * 56, b - 32 + math.sin(a) * 28, 7, 5.6, FSTONE if i % 3 else STONE) for i, a in enumerate(np.linspace(0, 6.28, 19))]; [c.box(x, y, x + 9, y, "#ffffff") for x, y in ((38, 30), (70, 24), (58, 44), (84, 40), (30, 42))]
c.box(56, 2, 60, 18, WOOD[1]); c.box(59, 2, 60, 18, WOOD[3]); c.box(52, 14, 66, 18, WOOD[2]); c.box(58, 18, 61, 30, "#d8fbff"); c.ring(OUTW); c.eshadow(62, b, 54, 5, 80); reg("termas", c, 5, 2, 3, 70, light="a")
c = CC(66, 104); b = 98; c.box(8, b - 14, 57, b, STONE[2]); c.box(8, b - 14, 57, b - 13, STONE[0]); c.box(50, b - 13, 57, b, STONE[3]); c.box(14, b - 22, 51, b - 14, STONE[1]); c.box(46, b - 21, 51, b - 14, STONE[3]); c.box(22, b - 10, 43, b - 4, GOLD[2]); c.box(22, b - 10, 43, b - 10, GOLD[0])
c.poly([(17, b - 22), (17, b - 46), (47, b - 46), (47, b - 22)], GOLD[2]); c.poly([(38, b - 46), (47, b - 46), (47, b - 22), (40, b - 22)], GOLD[3]); c.poly([(10, b - 44), (32, b - 66), (54, b - 44)], GOLD[1]); c.poly([(32, b - 66), (54, b - 44), (40, b - 44)], GOLD[3]); c.box(28, b - 34, 36, b - 22, GOLD[4]); c.box(20, b - 40, 25, b - 34, GOLD[0]); c.box(39, b - 40, 44, b - 34, GOLD[1]); c.box(42, b - 66, 46, b - 56, GOLD[2])
c.poly([(32, b - 94), (35, b - 84), (45, b - 84), (37, b - 78), (40, b - 68), (32, b - 74), (24, b - 68), (27, b - 78), (19, b - 84), (29, b - 84)], GOLD[0]); c.poly([(32, b - 94), (35, b - 84), (45, b - 84), (37, b - 78), (40, b - 68), (32, b - 74)], GOLD[1]); c.ring(OUTW); c.eshadow(33, b, 26, 4, 90); reg("estouro", c, 2, 1, 9, 98)
c = CC(38, 74); b = 70; c.box(17, 2, 19, b, WOOD[1]); c.box(19, 2, 19, b, WOOD[3]); c.box(4, 6, 33, 8, WOOD[2]); c.poly([(6, 9), (31, 9), (31, 38), (18, 48), (6, 38)], TEAL[2]); c.poly([(18, 9), (31, 9), (31, 38), (18, 48)], TEAL[3]); c.poly([(8, 11), (29, 11), (29, 13), (8, 13)], GOLD[1]); [c.line(18, 34, 18 + d, 18 + abs(d), GOLD[k], 2) for d, k in ((-7, 1), (-3, 0), (0, 0), (3, 1), (7, 2))]; c.box(13, 34, 23, 36, GOLD[1]); c.ell(18, 2, 3, 3, GOLD); c.ring(OUTW); c.eshadow(18, b, 8, 3, 80); reg("brasao", c, 1, 1, 7, 70)
c = CC(54, 46); b = 42; c.box(6, b - 12, 47, b, WOOD[2]); c.box(6, b - 12, 47, b - 11, WOOD[0]); c.box(41, b - 11, 47, b, WOOD[3]); c.ell(21, b - 20, 13, 13, FSTONE); c.ell(21, b - 20, 3, 3, IRON); c.poly([(37, b - 12), (35, b - 22), (40, b - 28), (45, b - 22), (43, b - 12)], GLOW[1]); c.poly([(40, b - 28), (45, b - 22), (43, b - 12), (40, b - 12)], GLOW[2]); c.ring(OUTW); c.eshadow(27, b, 22, 3, 90); reg("lapidaria", c, 2, 1, 3, 42)
# ---- veios de minério, garrafa, marca do tesouro e baú enterrado
for i, k in enumerate((GLOW, P("#ffe4c0", "#ffb070", "#f07838", "#b84c28", "#742c1c"), P("#f4d8ff", "#d49cff", "#a860e8", "#7038a8", "#442068"))):
    c = CC(50, 44); b = 39; c.over(rock(40, 32, 11 + i, STONE), 1, 2); [c.poly([(x, y), (x - 4, y - 5), (x - 1, y - 12), (x + 4, y - 6)], k[1]) or c.poly([(x, y), (x - 1, y - 12), (x + 4, y - 6)], k[2]) or c.dot(x - 1, y - 9, k[0]) for x, y in ((17, 24), (30, 21), (25, 33), (37, 31))]; c.ring("#1e1a2c"); reg(f"veio{i}", c, 2, 1, 1, 39)
c = CC(30, 22); c.poly([(4, 10), (18, 5), (22, 14), (8, 18)], TEAL[1]); c.poly([(6, 14), (21, 10), (22, 14), (8, 18)], TEAL[2]); c.line(20, 9, 26, 7, TEAL[1], 4); c.box(25, 4, 28, 8, WOOD[1]); c.poly([(8, 11), (16, 8), (18, 12), (10, 15)], "#fff6e2"); c.ring(OUTW); reg("garrafa", c, 1, 1, 3, 19)
c = CC(24, 20); c.line(4, 4, 18, 15, "#c8433f", 4); c.line(18, 4, 4, 15, "#c8433f", 4); c.line(5, 4, 18, 14, "#f08070"); reg("xis", c, 1, 1, 0, 21, flat=1)
