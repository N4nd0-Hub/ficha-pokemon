# ================================================================== Decoração do Chalé: vistas de lado (_s, virado para a direita) e de costas (_b), e móveis novos
def bk(c, x0, x1, y, h, d, r, f=2):
    """bloco em 3/4: tampo visto de cima (d) e frente (h); y = pé"""
    c.box(x0, y - h - d, x1, y - h, r[f - 1]); c.box(x0, y - h - d, x1, y - h - d, r[max(0, f - 2)]); c.box(x0, y - h + 1, x1, y, r[f]); c.box(x0, y - h + 1, x1, y - h + 1, r[f + 1]); c.box(x0, y - h + 2, x0, y, r[f - 1]); c.box(x1, y - h + 2, x1, y, r[f + 1]); c.box(x0, y, x1, y, r[f + 1])
def pil(c, x, y0, y1, r, w=3): c.box(x, y0, x + w - 1, y1, r[2]); c.box(x, y0, x, y1, r[1]); c.box(x + w - 1, y0, x + w - 1, y1, r[3])
def flat5(k): return P(k, k, k, k, k, k)
def glow(c, x, y, k="#fff6b8"): c.box(x - 1, y - 1, x + 1, y + 1, k); c.dot(x, y, "#ffffff")
# ---- assentos
def seat_s(d, back=30, arm=20, seat=12, r=TN, leg=DKW):
    c = cv(1, 24 * d + 24); b = c.b - 3; D = 24 * d - 9; l, R = 4, 26
    bk(c, l + 2, R, b - D + 5, arm, 5, r); bk(c, l + 6, R - 1, b, seat, D, r)
    for i in range(d): y0, y1 = b - seat - D + i * D // d + 1, b - seat - D + (i + 1) * D // d - 1; c.box(l + 10, y0, R - 2, y1, r[0]); c.box(l + 10, y1 - 1, R - 2, y1, r[1]); c.box(l + 9, y1 + 1, R - 1, y1 + 1, r[3])
    c.box(R - 1, b - seat - D, R - 1, b - seat, r[2]); bk(c, l, l + 8, b, back, D, r); c.box(l + 8, b - back - D + 1, l + 8, b - back, r[3]); bk(c, l + 2, R, b, arm, 6, r); [c.box(x, b + 1, x + 3, b + 3, leg[2]) for x in (l + 3, R - 5)]; return c
def seat_b(w, r=TN, leg=DKW, h=30):
    c = cv(w, 44); b = c.b - 3; l, R = c.l, c.r; [bk(c, x, x + 6, b, 21, 7, r) for x in (l, R - 6)]; bk(c, l + 3, R - 3, b, h, 7, r); [c.box(x, b - h + 3, x, b - 2, r[3]) for x in range(l + 25, R - 12, 24)]; c.box(l + 5, b - 5, R - 5, b - 5, r[3]); [c.box(x, b + 1, x + 3, b + 3, leg[2]) for x in (l + 3, R - 7)]; return c
for n, w in (("armchair", 1), ("sofa", 2), ("sofa3", 3)): hp(n + "_s", seat_s(w), 1, w); hp(n + "_b", seat_b(w), w, 1)
def chair_s(r=TN, wd=WOOD): c = cv(1, 42); b = c.b; pil(c, 8, b - 40, b, wd, 4); pil(c, 21, b - 12, b, wd, 3); pil(c, 10, b - 12, b - 4, wd, 2); pil(c, 19, b - 12, b - 4, wd, 2); bk(c, 8, 24, b - 10, 3, 8, r); c.box(8, b - 40, 11, b - 16, wd[1]); c.box(8, b - 41, 11, b - 40, wd[0]); c.box(11, b - 39, 11, b - 21, wd[3]); return c
def chair_b(r=TN, wd=WOOD): c = cv(1, 42); b = c.b; bk(c, 8, 23, b - 12, 3, 8, r); [pil(c, x, b - 38, b, wd, 3) for x in (7, 22)]; [c.box(8, y, 23, y + 4, wd[1]) or c.box(8, y, 23, y, wd[0]) or c.box(8, y + 4, 23, y + 4, wd[4]) for y in (b - 38, b - 29, b - 20)]; return c
hp("chair_s", chair_s()); hp("chair_b", chair_b())
def bench_s(r=TN): c = cv(1, 52); b = c.b; [pil(c, x, b - 12, b, WOOD) for x in (8, 21)]; bk(c, 7, 24, b - 6, 4, 34, WOOD); [bk(c, 8, 23, b - y, 2, 13, r) for y in (28, 11)]; return c
hp("bench_s", bench_s(), 1, 2)
def rocker(v):
    c = cv(1, 46); b = c.b
    if v == "s": c.line(5, b - 3, 12, b, WOOD[3], 2); c.line(12, b, 21, b, WOOD[3], 2); c.line(21, b, 27, b - 3, WOOD[3], 2); pil(c, 9, b - 14, b - 2, WOOD, 2); pil(c, 21, b - 14, b - 2, WOOD, 2); c.line(8, b - 12, 5, b - 40, WOOD[2], 4); c.line(7, b - 12, 4, b - 40, WOOD[0]); bk(c, 8, 24, b - 11, 3, 7, TN); c.box(9, b - 25, 24, b - 23, WOOD[1]); pil(c, 21, b - 23, b - 14, WOOD, 2)
    else:
        [c.line(x, b - 4, x, b, WOOD[3], 2) for x in (6, 24)]; bk(c, 7, 24, b - 9, 3, 8, TN); [pil(c, x, b - 42, b - 4, WOOD) for x in (6, 23)]; [c.box(x, b - 38, x + 1, b - (18 if v == "f" else 10), WOOD[1 if v == "f" else 2]) for x in (11, 15, 19)]; c.box(6, b - 42, 25, b - 38, WOOD[1]); c.box(6, b - 42, 25, b - 42, WOOD[0]); 
        if v == "f": bk(c, 7, 24, b - 8, 4, 8, TN)
        else: c.box(6, b - 12, 25, b - 10, WOOD[1])
    return c
hp("rocker", rocker("f")); hp("rocker_s", rocker("s")); hp("rocker_b", rocker("b"))
def gamer(v):
    c = cv(1, 48); b = c.b; k = P("#5a6078", "#40455a", "#2f3346", "#222536", "#181a28", "#0c0e18"); [c.line(15, b - 5, x, b - 1, k[2], 2) for x in (6, 25, 11, 20)]; [c.box(x, b - 1, x + 2, b, k[4]) for x in (5, 24, 14)]; pil(c, 14, b - 12, b - 4, IRON)
    if v == "s": bk(c, 9, 25, b - 9, 4, 8, TN); c.poly([(5, b - 44), (11, b - 44), (13, b - 14), (8, b - 14)], TN[1]); c.line(5, b - 44, 8, b - 14, TN[0]); c.line(11, b - 43, 13, b - 14, k[2], 2); c.box(11, b - 24, 22, b - 22, k[1])
    else:
        bk(c, 6, 25, b - 9, 4, 8, TN) if v == "f" else None; c.poly([(8, b - 45), (23, b - 45), (25, b - 15), (6, b - 15)], TN[1 if v == "f" else 2]); c.poly([(12, b - 42), (19, b - 42), (20, b - 16), (11, b - 16)], k[1] if v == "f" else k[2]); c.box(8, b - 45, 23, b - 44, TN[0]); c.box(11, b - 41, 20, b - 37, TN[0] if v == "f" else k[3]); [c.box(x, b - 24, x + 3, b - 14, k[1]) for x in (4, 24)]
        if v == "f": bk(c, 6, 25, b - 9, 5, 7, TN)
        else: c.box(7, b - 13, 24, b - 9, k[2])
    return c
hp("gamerchair", gamer("f")); hp("gamerchair_s", gamer("s")); hp("gamerchair_b", gamer("b"))
def throne_(v):
    c = cv(2, 72); b = c.b
    if v == "s":
        c = cv(1, 78); b = c.b; bk(c, 5, 27, b, 6, 20, STONE); bk(c, 9, 25, b - 6, 12, 14, TN); bk(c, 5, 11, b - 6, 50, 14, GOLD); c.ell(8, b - 70, 3, 3, RED); bk(c, 9, 25, b - 6, 20, 4, GOLD); return c
    bk(c, 4, 52, b, 5, 12, STONE); bk(c, 10, 46, b - 6, 48, 5, GOLD); c.poly([(10, b - 58), (28, b - 70), (46, b - 58)], GOLD[1]); c.line(10, b - 58, 28, b - 70, GOLD[0]); c.ell(28, b - 62, 4, 4, RED); [c.ell(x, b - 60, 3, 3, GOLD) for x in (11, 45)]
    if v == "f": c.box(15, b - 52, 41, b - 22, TN[1]); c.box(15, b - 52, 41, b - 51, TN[0]); [c.dot(x, y, GOLD[1]) for x in (21, 28, 35) for y in (b - 44, b - 36, b - 29)]; bk(c, 13, 43, b - 7, 9, 10, TN); [bk(c, x, x + 6, b - 7, 18, 9, GOLD) for x in (9, 41)]
    else: [c.box(x, b - 52, x + 1, b - 9, GOLD[3]) for x in (18, 27, 36)]; c.box(14, b - 34, 42, b - 32, GOLD[1])
    return c
hp("throne", throne_("f"), 2, 1); hp("throne_s", throne_("s")); hp("throne_b", throne_("b"), 2, 1)
c = cv(2, 40); b = c.b - 3; bk(c, 5, 51, b, 10, 13, TN); bk(c, 5, 12, b, 26, 13, TN); c.line(12, b - 30, 30, b - 24, TN[1], 3); c.ell(18, b - 19, 5, 4, WT); [c.box(x, b + 1, x + 3, b + 3, GOLD[2]) for x in (7, 46)]; hp("chaise", c, 2, 1)
c = cv(1, 72); b = c.b - 3; bk(c, 6, 25, b, 10, 38, TN); bk(c, 6, 25, b - 34, 26, 5, TN); c.ell(15.5, b - 40, 6, 4, WT); [c.box(x, b + 1, x + 3, b + 3, GOLD[2]) for x in (7, 21)]; hp("chaise_s", c, 1, 2)
def hamk(v):
    if v: c = cv(1, 92); b = c.b; pil(c, 14, b - 70 - 14, b - 44, WOOD, 4); c.poly([(15, b - 74), (25, b - 56), (25, b - 34), (15, b - 16), (6, b - 34), (6, b - 56)], TN[1]); [c.line(x, b - 55, x, b - 35, TN[3 if x % 2 else 0], 1) for x in (10, 15, 21)]; c.line(6, b - 34, 15, b - 16, TN[3]); c.line(25, b - 34, 15, b - 16, TN[3]); pil(c, 14, b - 30, b, WOOD, 4); return c
    c = cv(3, 50); b = c.b; [pil(c, x, b - 44, b, WOOD, 4) for x in (6, 71)]; [c.line(x, b - 42, x2, b - 26, WT[2]) for x, x2 in ((9, 20), (72, 61))]; m = np.abs(c.xx - 40) < 25; q = (c.xx - 40) / 25.; c.idx(m & (c.yy > b - 27 + 9 * (1 - q * q)) & (c.yy < b - 24 + 14 * (1 - q * q)), 1 + (c.xx % 8 < 2) * 1, TN); c.put(m & (np.abs(c.yy - (b - 26 + 9 * (1 - q * q))) < 1.2), TN[0]); return c
hp("hammock", hamk(0), 3, 1); hp("hammock_s", hamk(1), 1, 3)
def egg(v): 
    c = cv(1, 50); b = c.b; c.ell(15.5, b - 2, 8, 3, IRON); pil(c, 14, b - 10, b - 2, IRON); c.ell(15.5, b - 27, 12, 20, WT)
    if v == "f": c.ell(15.5, b - 25, 9, 16, [TN[4], TN[3], TN[3], TN[3], TN[4]]); c.ell(15.5, b - 15, 9, 6, TN)
    if v == "s": c.poly([(17, b - 44), (28, b - 40), (28, b - 12), (20, b - 9), (16, b - 24)], TN[3]); c.ell(21, b - 14, 7, 5, TN)
    return c
for v in "fsb": hp("eggchair" + ("" if v == "f" else "_" + v), egg(v))
c = cv(1, 34); b = c.b; c.ell(15.5, b - 1, 7, 3, IRON); pil(c, 14, b - 24, b - 2, IRON); c.ell(15.5, b - 10, 6, 2.4, IRON); c.ell(15.5, b - 25, 9, 5, TN); hp("barstool", c)
c = cv(1, 30); b = c.b; m = ((c.xx - 15.5) / 12) ** 2 + ((c.yy - b + 11) / 11) ** 2 < 1; c.ell(15.5, b - 11, 12, 11, RED); c.idx(m & (c.yy > b - 11), 1 + (c.xx > 19) + (c.yy > b - 5), WT); c.put(m & (np.abs(c.yy - b + 11) < 1.6), "#28242c"); c.ell(15.5, b - 11, 4, 4, flat5("#28242c")); c.ell(15.5, b - 11, 2.4, 2.4, WT); hp("pokepuff", c)
c = cv(1, 26); b = c.b; bk(c, 6, 25, b, 9, 6, LOGW); c.ell(15.5, b - 12, 10, 5, [OCHRE[0], OCHRE[1], OCHRE[1], OCHRE[2], OCHRE[3]]); c.ell(15.5, b - 12, 5, 2.4, [OCHRE[2]] * 5); hp("logseat", c)
# ---- camas
BPK = P("#f07068", "#e04444", "#c03038", "#942430", "#661c28", "#380e18")
def bed_s(d, kind="plain"):   # cabeceira à esquerda
    c = cv(2, 24 * d + 26); b = c.b; D = 24 * d - 8; q = BPK if kind == "poke" else TN; bk(c, 10, 51, b, 6, D, WOOD); c.box(9, b - 14 - D, 49, b - 13, WT[1]); c.box(9, b - 12, 49, b - 6, WT[2])
    n = 2 if d > 2 else 1; ph = (D - 4) // n
    for i in range(n): y = b - 12 - D + i * ph; c.box(11, y, 20, y + ph - 3, WT[0]); c.box(19, y + 1, 20, y + ph - 3, WT[2]); c.box(14, y + ph // 2 - 4, 14, y + ph // 2 + 2, WT[2])
    c.box(24, b - 15 - D, 50, b - 13, q[1]); c.box(24, b - 15 - D, 27, b - 13, q[0]); c.box(28, b - 15 - D, 28, b - 13, q[3]); c.box(24, b - 12, 50, b - 5, q[2]); c.box(24, b - 12, 50, b - 12, q[3])
    if kind == "poke": c.box(38, b - 14 - D, 50, b - 13, WT[0]); c.box(38, b - 12, 50, b - 5, WT[2]); c.box(35, b - 15 - D, 38, b - 5, "#28242c"); y = b - 14 - D // 2; c.ell(36.5, y, 6, 6, flat5("#28242c")); c.ell(36.5, y, 3.6, 3.6, WT)
    elif kind == "plain": [c.box(x, y, x + 1, y + 1, q[0]) for x in range(32, 50, 8) for y in range(b - 10 - D, b - 16, 9)]
    else: [c.poly([(x, y - 5), (x + 4, y), (x, y + 5), (x - 4, y)], q[0]) for x in (33, 44) for y in range(b - 6 - D, b - 18, 12)]
    bk(c, 3, 9, b, 22, D, WOOD); return c
def bed_b(w, kind="plain"):   # cabeceira na frente
    c = cv(w, 70); b = c.b; q = BPK if kind == "poke" else TN; l, r = c.l + 1, c.r - 1; c.box(l + 1, b - 54, r - 1, b - 8, WT[1]); c.box(l + 1, b - 54, r - 1, b - 28, q[1]); c.box(l + 1, b - 54, r - 1, b - 52, q[0]); c.box(r - 4, b - 54, r - 1, b - 28, q[2]); c.box(l + 1, b - 30, r - 1, b - 28, q[0]); c.box(l + 1, b - 27, r - 1, b - 27, WT[3])
    if kind == "poke": c.box(l + 1, b - 54, r - 1, b - 45, WT[0]); c.box(l + 1, b - 45, r - 1, b - 42, "#28242c"); m = (l + r) // 2; c.ell(m, b - 43, 6, 6, flat5("#28242c")); c.ell(m, b - 43, 3.6, 3.6, WT)
    elif kind == "plain": [c.box(x, y, x + 1, y + 1, q[0]) for x in range(l + 6, r - 4, 8) for y in (b - 47, b - 38)]
    else: [c.poly([(x, b - 41), (x + 4, b - 46), (x + 8, b - 41), (x + 4, b - 36)], q[0]) for x in range(l + 5, r - 6, 11)]
    n = 2 if w > 2 else 1; pw = (r - l - 6) // n; [c.box(l + 4 + i * pw, b - 25, l + pw + i * pw, b - 15, WT[0]) for i in range(n)]; bk(c, l, r, b, 15, 3, WOOD); [c.box(x, b - 12, x + 5, b - 3, WOOD[3]) for x in range(l + 4, r - 7, 9)]; return c
for n, w, k in (("bed", 2, "plain"), ("pokebed", 2, "poke"), ("bigbed", 3, "big")): hp(n + "_s", bed_s(w, k), 2, w); hp(n + "_b", bed_b(w, k), w, 2)
c = cv(2, 50); b = c.b; bk(c, 4, 52, b, 3, 38, WT); c.box(6, b - 38, 17, b - 6, WT[0]); c.box(17, b - 38, 17, b - 6, WT[3]); c.box(21, b - 40, 51, b - 4, TN[1]); c.box(21, b - 40, 24, b - 4, TN[0]); [c.box(x, b - 38, x, b - 5, TN[2]) for x in (31, 39, 46)]; hp("futon_s", c, 2, 2)
def dossel():
    q = bedf(2, "plain"); c = cv(2, 100); c.over(q, 0, c.h - q.h); b = c.b; [pil(c, x, b - 92, b, WOOD) for x in (4, 49)]; bk(c, 3, 53, b - 80, 9, 10, TN); [c.poly([(x, b - 80), (x + s * 10, b - 80), (x + s * 3, b - 60), (x + s * 4, b - 34), (x, b - 34)], TN[k]) for x, s, k in ((7, 1, 1), (48, -1, 2))]; [c.box(x, b - 81, x + 3, b - 78, TN[0]) for x in range(5, 50, 8)]; return c
hp("canopybed", dossel(), 2, 2)
c = cv(2, 74); b = c.b; bk(c, 5, 51, b, 5, 34, WOOD); c.box(9, b - 36, 47, b - 8, WT[1]); c.box(9, b - 26, 47, b - 8, TN[1]); c.box(9, b - 26, 47, b - 24, TN[0]); c.poly([(28, b - 70), (52, b - 20), (52, b - 6), (44, b - 6), (28, b - 44), (12, b - 6), (4, b - 6), (4, b - 20)], TN[1]); c.poly([(28, b - 70), (52, b - 20), (52, b - 6), (44, b - 6), (28, b - 44)], TN[2]); c.line(28, b - 70, 28, b - 44, TN[3]); c.line(28, b - 44, 12, b - 6, TN[3]); c.line(28, b - 44, 44, b - 6, TN[4]); [glow(c, x, y) for x, y in ((20, b - 48), (13, b - 32), (36, b - 48), (44, b - 32))]; hp("tentbed", c, 2, 2, lamp=[24, -34])
c = cv(2, 52); b = c.b; [c.ell(x, y, w, h, P("#ffffff", "#f4f8ff", "#dce8fa", "#b8cae8", "#90a4cc")) for x, y, w, h in ((14, b - 10, 11, 10), (42, b - 10, 11, 10), (28, b - 9, 14, 10), (12, b - 26, 9, 9), (44, b - 26, 9, 9), (28, b - 34, 16, 12))]; c.ell(28, b - 20, 17, 10, TN); c.ell(28, b - 34, 9, 5, WT); hp("cloudbed", c, 2, 2)
c = cv(2, 54); b = c.b; c.ell(28, b - 14, 25, 15, OCHRE); c.ell(28, b - 19, 20, 11, [OCHRE[3]] * 3 + [OCHRE[4]] * 2); c.ell(28, b - 18, 18, 9, TN); [c.line(x, y, x + d, y + 3, OCHRE[k], 1) for x, y, d, k in ((6, b - 12, 9, 0), (14, b - 5, 10, 0), (30, b - 3, 10, 1), (40, b - 9, 9, 0), (20, b - 9, 9, 3), (8, b - 20, -4, 0), (48, b - 22, 5, 1))]; c.ell(20, b - 22, 6, 4, WT); hp("nestbed", c, 2, 2)
c = cv(2, 62); b = c.b; c.poly([(3, b - 24), (53, b - 24), (46, b), (10, b)], WOOD[2]); c.box(3, b - 26, 53, b - 22, WOOD[0]); c.box(3, b - 21, 53, b - 21, WOOD[4]); c.box(8, b - 14, 48, b - 13, WOOD[4]); c.box(8, b - 44, 48, b - 26, WT[1]); c.box(8, b - 38, 48, b - 26, TN[1]); c.box(8, b - 38, 48, b - 36, TN[0]); c.box(12, b - 48, 27, b - 40, WT[0]); pil(c, 42, b - 60, b - 26, WOOD); c.poly([(44, b - 58), (52, b - 50), (44, b - 44)], TN[1]); hp("boatbed", c, 2, 2)
# ---- mesas
def tab_s(d, w=1, h=17, r=WOOD, cloth=0):
    c = cv(w, 24 * d + 22); b = c.b; D = 24 * d - 10; x0, x1 = c.l + 3, c.r - 3; [pil(c, x, b - h, b, r, 4) for x in (x0 + 1, x1 - 4)]; bk(c, x0, x1, b - h + 5, 5, D, r); c.idx((c.xx > x0) & (c.xx < x1) & (c.yy > b - h - D) & (c.yy < b - h), np.clip(planks(5, False, 3)(c.xx, c.yy, 0, 0) - 1, 0, 2), r)
    if cloth: m = b - h - D // 2; c.box(x0, m - 11, x1, m + 11, TN[1]); c.box(x0, m - 11, x1, m - 11, TN[0]); c.box(x0, m + 11, x1, m + 11, TN[3])
    return c
hp("table_s", tab_s(2, 1, 17, WOOD, 1), 1, 2); hp("dining_s", tab_s(3, 2, 16, WOOD, 1), 2, 3)
c = tab_s(2); b = c.b; c.box(9, b - 44, 19, b - 35, WT[0]); [c.box(11, b - q, 17, b - q, WT[3]) for q in (42, 39)]; pil(c, 21, b - 58, b - 46, IRON, 2); c.poly([(12, b - 54), (17, b - 61), (24, b - 58)], TN[1]); c.box(10, b - 11, 22, b - 2, WOOD[3]); hp("desk_s", c, 1, 2, lamp=[14, -52])
c = tb(2); b = c.b; y = c.ty; bk(c, 6, 50, b, 15, 0, WOOD); [c.box(x, b - 13, x, b - 2, WOOD[4]) for x in (20, 35)]; c.box(9, y + 3, 21, y + 9, WT[0]); pil(c, 38, y - 9, y + 5, IRON, 2); c.poly([(32, y - 6), (37, y - 13), (42, y - 6)], TN[2]); hp("desk_b", c, 2, 1, lamp=[34, -36])
def coffee(v): c = tab_s(2, 1, 9) if v else cv(2, 26); b = c.b; [pil(c, x, b - 9, b, WOOD) for x in (7, 46)] if not v else None; bk(c, 5, 51, b - 5, 4, 12, WOOD) if not v else None; return c
hp("coffeetable", coffee(0), 2, 1); hp("coffeetable_s", coffee(1), 1, 2)
c = cv(2, 34); b = c.b; [pil(c, x, b - 14, b, IRON) for x in (7, 46)]; bk(c, 5, 51, b - 11, 3, 14, GLS); c.line(12, b - 18, 22, b - 26, "#ffffff"); c.line(16, b - 18, 26, b - 26, "#ffffff"); hp("glasstable", c, 2, 1)
c = cv(1, 58); b = c.b; [pil(c, x, b - 14, b, IRON) for x in (7, 22)]; bk(c, 6, 25, b - 11, 3, 38, GLS); c.line(10, b - 20, 20, b - 34, "#ffffff"); hp("glasstable_s", c, 1, 2)
hp("longtable", tb(4, 16, 16, 20, 1), 4, 2); hp("longtable_s", tab_s(4, 2, 16, WOOD, 1), 2, 4)
c = cv(1, 40); b = c.b; c.ell(15.5, b - 1, 8, 3, IRON); pil(c, 14, b - 28, b - 2, IRON); c.ell(15.5, b - 28, 13, 7, [WOOD[0], WOOD[0], WOOD[1], WOOD[1], WOOD[2]]); hp("bartable", c)
def vanity(v):
    c = cv(2, 62); b = c.b; [pil(c, x, b - 14, b, WOOD) for x in (7, 46)]
    if v == "f": c.ell(28, b - 42, 13, 17, GOLD); c.ell(28, b - 42, 11, 15, GLS); c.line(21, b - 40, 30, b - 52, "#ffffff", 2)
    bk(c, 5, 51, b - 8, 12, 10, TN)
    if v == "f": [drawer(c, x, b - 18, x + 19, b - 10, TN) for x in (7, 30)]; c.box(9, b - 29, 12, b - 23, PNK[1]); c.box(15, b - 27, 18, b - 23, AQ[1]); c.ell(43, b - 25, 4, 3, RED)
    else: c.ell(28, b - 38, 13, 17, WOOD); c.box(27, b - 53, 28, b - 23, WOOD[3])
    return c
hp("vanity", vanity("f"), 2, 1); hp("vanity_b", vanity("b"), 2, 1)
FELT = P("#6cd49c", "#3cac74", "#2c8c60", "#1f6c4c", "#174e3a", "#0c2c22")
def pool(v):
    w, d = (2, 3) if v else (3, 2); c = cv(w, 24 * d + 24); b = c.b; D = 24 * d - 10; x0, x1 = c.l + 1, c.r - 1; [pil(c, x, b - 14, b, WOOD, 5) for x in (x0 + 2, x1 - 6)]; bk(c, x0, x1, b - 7, 9, D, WOOD); c.box(x0 + 4, b - 12 - D, x1 - 4, b - 20, FELT[1]); c.box(x0 + 4, b - 12 - D, x1 - 4, b - 12 - D, FELT[3]); [c.ell(x, y, 2.4, 2.4, flat5("#141018")) for x in (x0 + 4, x1 - 4) for y in (b - 12 - D, b - 20)]
    X, Y = (x0 + x1) / 2, b - 16 - D / 2; [c.ell(X + a, Y + q, 2, 2, k) for a, q, k in ((8, 0, RED), (11, -3, BLUE), (11, 3, GOLD), (14, 0, LEAF), (14, -5, VIO), (-12, 2, WT))]; c.line(X - 24 if not v else X - 12, Y + 9, X - 14 if not v else X - 11, Y + 3, OCHRE[1]); return c
hp("pooltable", pool(0), 3, 2); hp("pooltable_s", pool(1), 2, 3)
def pong(v):
    w, d = (2, 3) if v else (3, 2); c = cv(w, 24 * d + 20); b = c.b; D = 24 * d - 10; x0, x1 = c.l + 1, c.r - 1; [pil(c, x, b - 14, b, IRON) for x in (x0 + 3, x1 - 6)]; bk(c, x0, x1, b - 11, 3, D, TN); c.box(x0, b - 14 - D, x1, b - 14, TN[2]); X, Y = (x0 + x1) // 2, b - 14 - D // 2; [c.box(*q, WT[0]) for q in ((x0, b - 14 - D, x1, b - 14 - D), (x0, b - 14, x1, b - 14), (x0, b - 14 - D, x0, b - 14), (x1, b - 14 - D, x1, b - 14))]
    if v: c.box(x0 - 1, Y - 6, x1 + 1, Y, WT[2]); c.box(x0 - 1, Y - 6, x1 + 1, Y - 6, WT[0]); c.ell(X + 8, Y + 14, 4, 4, RED); c.ell(X - 8, Y - 14, 4, 4, BLUE)
    else: c.box(X - 1, b - 20 - D, X, b - 10, WT[1]); c.box(X + 1, b - 20 - D, X + 1, b - 10, WT[3]); c.ell(X - 20, Y + 5, 4, 4, RED); c.ell(X + 20, Y - 5, 4, 4, BLUE)
    c.dot(X + 9, Y - 2, "#ffffff"); return c
hp("pingpong", pong(0), 3, 2); hp("pingpong_s", pong(1), 2, 3)
c = cv(1, 36); b = c.b; pil(c, 13, b - 14, b, WOOD, 5); c.box(8, b - 2, 23, b, WOOD[3]); bk(c, 4, 27, b - 13, 3, 13, WOOD); [c.box(6 + i * 5, b - 28 + j * 3, 10 + i * 5, b - 26 + j * 3, WT[0] if (i + j) % 2 else "#3a2a30") for i in range(4) for j in range(4)]; [c.box(x, y - 4, x + 1, y, k) for x, y, k in ((8, b - 24, "#fff6e0"), (13, b - 20, "#fff6e0"), (18, b - 24, "#1c1418"), (22, b - 18, "#1c1418"))]; hp("chess", c)
# ---- armários de costas e de lado
def cab_b(w, H, r=WOOD, dep=6): c = cv(w, H + 6); b = c.b; bk(c, 5, c.r - 1, b, H - dep, dep, r); [c.box(x, b - H + dep + 3, x, b - 3, r[3]) for x in range(13, c.r - 4, 8)]; c.box(6, b - (H - dep) // 2, c.r - 2, b - (H - dep) // 2 + 1, r[1]); return c
def cab_s(d, H, r=WOOD, face=(), dep=0): 
    c = cv(1, H + 24 * d - 2); b = c.b; D = 24 * d - 12; h = H - 6; bk(c, 7, 23, b, h, D, r); c.box(10, b - h + 5, 20, b - 5, r[3]); c.box(11, b - h + 6, 20, b - 5, r[1] if r is TN else r[2])
    for i in range(b - h - D + 1, b - 1): c.box(24, i, 25, i, (face[(i // 3) % len(face)] if face and (i % 12) > 2 else r[3]))
    return c
for n, w, H, r, f in (("shelf", 2, 58, WOOD, BKS), ("bookcase", 1, 58, WOOD, BKS), ("wardrobe", 2, 70, WOOD, [TN[1], TN[2]]), ("dresser", 2, 42, WOOD, [TN[1], TN[2]]), ("showcase", 2, 58, WOOD, [GLS[1], GLS[2]]), ("trophy", 1, 58, WOOD, [GLS[1], GLS[2]]), ("fridge", 1, 64, TN, [TN[0]])): hp(n + "_b", cab_b(w, H, r), w, 1); hp(n + "_s", cab_s(w, H, r, f), 1, w)
c = cv(2, 56); b = c.b; bk(c, 4, 52, b, 13, 9, WOOD); bk(c, 9, 47, b - 18, 28, 4, P(*["#4a4656", "#3a3644", "#2c2834", "#201c28", "#16141e", "#0c0a12"])); [c.box(x, b - 40, x + 6, b - 39, "#16141e") for x in (14, 24, 34)]; [c.box(x, b - 36, x + 6, b - 35, "#16141e") for x in (14, 24, 34)]; c.line(28, b - 20, 36, b - 6, "#16141e"); hp("tv_b", c, 2, 1)
c = cv(1, 78); b = c.b; bk(c, 7, 23, b, 13, 36, WOOD); bk(c, 13, 18, b - 20, 26, 26, P(*["#4a4656", "#3a3644", "#2c2834", "#201c28", "#16141e", "#0c0a12"])); c.box(19, b - 70, 20, b - 22, "#58a8e8"); c.box(19, b - 70, 19, b - 22, "#c0e4fa"); hp("tv_s", c, 1, 2, light="a")
c = cv(2, 62); b = c.b; bk(c, 5, 51, b, 46, 9, P(*["#5c4638", "#46342a", "#34261f", "#261b17", "#1b1311", "#100a0a"])); [c.box(x, b - 40, x + 12, b - 6, "#261b17") for x in (8, 22, 36)]; hp("piano_b", c, 2, 1)
c = cv(1, 88); b = c.b; k_ = P(*["#5c4638", "#46342a", "#34261f", "#261b17", "#1b1311", "#100a0a"]); bk(c, 14, 26, b, 18, 34, k_); bk(c, 5, 14, b, 44, 34, k_); c.box(18, b - 51, 25, b - 19, WT[0]); [c.box(18, y, 22, y + 1, "#1c1418") for y in range(b - 50, b - 20, 4)]; hp("piano_s", c, 1, 2)
c = cv(1, 46); b = c.b; bk(c, 4, 27, b - 13, 3, 9, WOOD); legs(c, (6, 22), b - 12, b, WOOD, 2); bk(c, 6, 25, b - 21, 15, 4, WT); c.box(10, b - 32, 21, b - 24, WT[3]); hp("pc_b", c)
c = cv(1, 46); b = c.b; bk(c, 6, 25, b - 9, 3, 16, WOOD); legs(c, (7, 21), b - 9, b, WOOD, 2); bk(c, 9, 14, b - 16, 13, 12, WT); c.box(15, b - 40, 15, b - 18, "#58a8e8"); c.box(18, b - 26, 22, b - 14, WT[1]); hp("pc_s", c, light="a")
hp("arcade_b", cab_b(1, 62, TN)); 
c = cv(1, 72); b = c.b; c.poly([(6, b), (6, b - 62), (19, b - 62), (22, b - 50), (18, b - 34), (26, b - 26), (26, b)], TN[1]); c.poly([(6, b - 8), (6, b), (26, b), (26, b - 8)], TN[3]); c.line(6, b - 62, 6, b, TN[0]); c.line(19, b - 62, 22, b - 50, TN[3]); c.line(20, b - 48, 18, b - 35, "#54f0ff", 2); c.box(23, b - 32, 24, b - 27, RED[1]); c.poly([(10, b - 46), (15, b - 40), (10, b - 34)], GOLD[1]); hp("arcade_s", c, light="a")
def cnt_s(d, top=""): c = cv(1, 24 * d + 22); b = c.b; D = 24 * d - 6; bk(c, 5, 25, b, 20, D, TN); c.box(4, b - 21 - D, 26, b - 20, WT[1]); c.box(4, b - 21 - D, 26, b - 21 - D, WT[0]); c.box(4, b - 20, 26, b - 19, WT[3]); return c
hp("counter_s", cnt_s(1)); hp("counter2_s", cnt_s(2), 1, 2)
def cnt_b(w): c = cv(w, 36); b = c.b; bk(c, 4, c.r, b, 20, 0, TN); bk(c, 3, c.r + 1, b - 18, 3, 9, WT); return c
hp("counter_b", cnt_b(1)); hp("counter2_b", cnt_b(2), 2, 1)
c = cnt_s(1); b = c.b; c.box(8, b - 35, 22, b - 24, IRON[1]); c.box(9, b - 33, 21, b - 25, "#6fb4dc"); c.box(6, b - 40, 7, b - 30, IRON[0]); c.box(6, b - 40, 13, b - 39, IRON[0]); hp("sink_s", c)
c = cv(1, 48); b = c.b; bk(c, 5, 25, b, 24, 14, IRON); [c.ell(x, y, 3.4, 2.2, flat5("#1c1a24")) for x in (11, 20) for y in (b - 34, b - 28)]; c.box(24, b - 20, 25, b - 4, WT[1]); c.ell(12, b - 36, 6, 4, TN); hp("stove_s", c, fire=[14, -10])
q = cv(1, 78); b = q.b; bk(q, 7, 23, b, 16, 32, WOOD); bk(q, 9, 21, b - 16, 22, 30, GLS); [q.line(15, b - 22, 13 + i * 2, b - 34, LEAF[1], 2) for i in range(3)]; q.ell(17, b - 30, 3, 2.4, RED); q.box(9, b - 69, 21, b - 68, WT[0]); hp("aquarium_s", q, 1, 2, light="a")
# ---- armários novos
c = cv(2, 72); b = c.b; bk(c, 5, 51, b, 62, 7, WOOD); [(c.box(x, b - 58, x + 19, b - 22, GLS[2]), c.box(x, b - 58, x + 19, b - 56, GLS[0]), [c.box(x, y, x + 19, y + 1, WOOD[1]) for y in (b - 47, b - 35)], [c.ell(x + 4 + i * 6, y, 2.6, 2.6, r) for i, r in enumerate((WT, TN, WT)) for y in (b - 50, b - 38, b - 26)]) for x in (8, 29)]; [drawer(c, x, b - 18, x + 19, b - 3, TN) for x in (8, 29)]; hp("glasscab", c, 2, 1)
c = cv(2, 72); b = c.b; [(bk(c, x, x + 14, b, 60, 7, TN), [c.box(x + 4, y, x + 10, y, TN[4]) for y in (b - 54, b - 51, b - 48)], c.box(x + 11, b - 34, x + 12, b - 29, IRON[0])) for x in (5, 21, 37)]; hp("lockers", c, 2, 1)
c = cv(2, 62); b = c.b; bk(c, 5, 51, b, 52, 7, WOOD); [(c.box(8, y, 48, y + 12, WOOD[4]), [(c.ell(13 + i * 8, y + 8, 3.8, 3.8, r), c.box(10 + i * 8, y + 8, 16 + i * 8, y + 8, "#28242c"), c.dot(13 + i * 8, y + 8, "#ffffff")) for i, r in enumerate(R_)]) for y, R_ in ((b - 49, (RED, BLUE, RED, GOLD, RED)), (b - 34, (BLUE, RED, VIO, RED, BLUE)), (b - 19, (RED, GOLD, RED, BLUE, LEAF)))]; hp("pokerack", c, 2, 1)
c = cv(1, 74); b = c.b; bk(c, 5, 26, b, 62, 7, RED); c.box(8, b - 58, 19, b - 24, "#1c3048"); [c.box(9 + i * 4, y, 11 + i * 4, y + 6, k) for y in (b - 56, b - 47, b - 38, b - 30) for i, k in enumerate(("#ffd45c", "#58cdf0", "#8ef08c"))]; c.box(21, b - 52, 24, b - 40, WT[1]); c.box(9, b - 18, 22, b - 10, "#141018"); c.box(8, b - 6, 22, b - 4, WT[0]); hp("vending", c, light="a")
c = cv(1, 66); b = c.b; c.ell(15.5, b - 1, 9, 3, WOOD); pil(c, 14, b - 56, b - 2, WOOD); [c.line(15, y, x, y - 5, WOOD[1], 2) for x, y in ((6, b - 46), (25, b - 46), (8, b - 36), (24, b - 36))]; c.poly([(3, b - 50), (11, b - 50), (13, b - 26), (4, b - 24)], TN[1]); c.line(4, b - 49, 5, b - 26, TN[0]); c.ell(25, b - 52, 5, 3, RED); c.box(19, b - 51, 30, b - 50, RED[3]); hp("coatrack", c)
c = cv(1, 40); b = c.b; bk(c, 4, 27, b, 16, 8, TN); c.box(7, b - 12, 24, b - 10, WT[0]); [c.ell(x, y, 4, 4, r) for x, y, r in ((9, b - 26, RED), (17, b - 28, GOLD), (23, b - 25, BLUE))]; c.box(12, b - 34, 15, b - 26, LEAF[1]); bk(c, 4, 27, b, 16, 1, TN); hp("toybox", c)
c = cv(1, 40); b = c.b; bk(c, 5, 26, b, 26, 8, IRON); c.box(8, b - 23, 23, b - 4, IRON[3]); c.box(9, b - 22, 22, b - 5, IRON[1]); c.ell(15.5, b - 14, 5, 5, GOLD); [c.line(15, b - 14, 15 + 4 * math.cos(a), b - 14 + 4 * math.sin(a), GOLD[4]) for a in (0.5, 2.6, 4.7)]; hp("safe", c)
# ---- diversão
c = cv(2, 56); b = c.b; c.ell(28, b - 13, 13, 13, TN); c.ell(28, b - 13, 10, 10, WT); c.ell(28, b - 13, 4, 4, TN); [(c.box(x - 6, b - 26, x + 6, b - 14, TN[2]), c.ell(x, b - 26, 7, 3.4, WT), pil(c, x - 5, b - 14, b, IRON, 2), pil(c, x + 4, b - 14, b, IRON, 2)) for x in (11, 45)]; [c.ell(x, b - 32, 6, 3, WT) or c.box(x - 6, b - 31, x + 6, b - 28, TN[1]) for x in (21, 35)]; [(pil(c, x, b - 46, b - 26, IRON, 1), c.ell(x, b - 46, 7, 2.4, GOLD)) for x in (8, 48)]; hp("drums", c, 2, 1)
def kbd(v): c = cv(2, 36); b = c.b; c.line(12, b, 44, b - 14, IRON[2], 2); c.line(44, b, 12, b - 14, IRON[2], 2); bk(c, 5, 51, b - 12, 5, 10, P(*["#5a6078", "#40455a", "#2f3346", "#222536", "#181a28", "#0c0e18"])); return c
c = kbd(0); b = c.b; c.box(8, b - 22, 48, b - 18, WT[0]); [c.box(x, b - 22, x, b - 20, "#1c1418") for x in range(10, 48, 3)]; [c.box(x, b - 26, x + 2, b - 25, k) for x, k in ((9, "#8ef08c"), (14, "#ffd45c"), (19, "#ff7a8c"), (40, "#54f0ff"))]; hp("keyboard", c, 2, 1); hp("keyboard_b", kbd(1), 2, 1)
c = cv(1, 48); b = c.b; c.ell(15.5, b - 1, 7, 3, IRON); pil(c, 15, b - 36, b - 2, IRON, 2); c.ell(15.5, b - 39, 4, 5, IRON); c.box(12, b - 37, 19, b - 36, GOLD[1]); hp("mic", c)
c = cv(1, 62); b = c.b; bk(c, 5, 26, b, 36, 4, WOOD); c.ell(15.5, b - 40, 11, 12, WOOD); c.ell(15.5, b - 40, 9, 10, P("#fff6b8", "#ffd45c", "#ff9a4a", "#ff6a7c", "#b48cff")); c.box(9, b - 38, 22, b - 26, "#1c3048"); c.ell(15.5, b - 32, 5, 4, flat5("#0c0e18")); c.dot(15, b - 32, "#ff7a8c"); [c.box(x, b - 22, x + 2, b - 4, k) for x, k in ((7, "#ff7a8c"), (22, "#54f0ff"))]; c.box(11, b - 20, 20, b - 6, TN[2]); [c.box(x, b - 19, x, b - 7, TN[0]) for x in (12, 15, 18)]; hp("jukebox", c, light="w")
def dj(v): c = cv(2, 40); b = c.b; k = P(*["#5a6078", "#40455a", "#2f3346", "#222536", "#181a28", "#0c0e18"]); bk(c, 4, 52, b, 20, 14, k); return c
c = dj(0); b = c.b; [(c.ell(x, b - 27, 8, 6, flat5("#0c0e18")), c.ell(x, b - 27, 2.4, 2, TN)) for x in (14, 42)]; [c.box(x, b - 32, x + 1, b - 23, k) for x, k in ((25, "#8ef08c"), (28, "#ffd45c"), (31, "#ff7a8c"))]; hp("djtable", c, 2, 1, light="a")
c = dj(1); b = c.b; [c.box(8 + i * 5, b - 4 - h, 10 + i * 5, b - 4, k) for i, (h, k) in enumerate(((6, "#8ef08c"), (11, "#8ef08c"), (8, "#ffd45c"), (13, "#ff7a8c"), (9, "#ffd45c"), (12, "#8ef08c"), (5, "#54f0ff"), (9, "#54f0ff")))]; hp("djtable_b", c, 2, 1, light="a")
c = cv(1, 48); b = c.b; bk(c, 5, 26, b, 12, 12, WOOD); c.ell(15.5, b - 18, 8, 4, flat5("#1c1a24")); c.line(20, b - 20, 14, b - 28, GOLD[2], 3); c.ell(12, b - 36, 10, 9, GOLD); c.ell(11, b - 37, 6, 5, [GOLD[3]] * 5); hp("gramophone", c)
c = cv(1, 66); b = c.b; [pil(c, x, b - 14, b, IRON) for x in (6, 23)]; bk(c, 5, 26, b - 10, 8, 24, TN); c.box(7, b - 40, 24, b - 20, "#1c3c6c"); [c.ell(x, y, 2.4, 2.4, r) for x, y, r in ((11, b - 35, RED), (19, b - 33, GOLD), (15, b - 28, AQ))]; c.line(10, b - 22, 14, b - 24, WT[0]); c.line(21, b - 22, 17, b - 24, WT[0]); c.box(6, b - 60, 25, b - 44, TN[2]); c.box(7, b - 58, 24, b - 46, "#ffd45c"); c.ell(15.5, b - 52, 4, 4, RED); hp("pinball", c, light="a")
c = cv(1, 74); b = c.b; bk(c, 4, 27, b, 62, 6, PINK); c.box(6, b - 56, 25, b - 24, "#bfe4f8"); c.box(6, b - 56, 25, b - 55, "#ffffff"); pil(c, 15, b - 55, b - 45, IRON, 1); c.line(12, b - 42, 15, b - 46, IRON[1]); c.line(18, b - 42, 15, b - 46, IRON[1]); [c.ell(x, y, 3.4, 3.4, r) for x, y, r in ((10, b - 28, RED), (16, b - 27, GOLD), (22, b - 29, BLUE), (13, b - 32, LEAF), (19, b - 33, VIO))]; c.box(8, b - 18, 14, b - 14, GOLD[1]); c.box(17, b - 14, 24, b - 4, "#1c1a24"); hp("claw", c, light="a")
c = cv(2, 36); b = c.b; [pil(c, x, b - 10, b, IRON, 2) for x in (9, 27, 46)]; c.ell(28, b - 15, 24, 11, IRON); c.ell(28, b - 16, 21, 9, TN); c.ell(28, b - 17, 17, 7, flat5("#2a2c3c")); hp("trampoline", c, 2, 1)
c = cv(1, 22); b = c.b; c.ell(15.5, b - 9, 9, 9, ORG); c.line(7, b - 9, 24, b - 9, "#3a2218"); c.line(15, b - 17, 15, b - 1, "#3a2218"); hp("ball", c)
def train():
    c = cv(3, 58); b = c.b; m = ((c.xx - 40) / 33) ** 2 + ((c.yy - b + 24) / 20) ** 2; c.put((m < 1.0) & (m > .66), WOOD[3]); c.put((m < .96) & (m > .92) | (m < .74) & (m > .70), IRON[0]); a = np.arctan2(c.yy - b + 24, c.xx - 40); c.put((m < 1.0) & (m > .66) & (np.floor(a * 9) % 2 == 0) & ~((m < .96) & (m > .92) | (m < .74) & (m > .70)), WOOD[1]); fol(c, [(38, b - 22, 38, b - 36, 1), (44, b - 20, 46, b - 32, 2)]); c.ell(32, b - 24, 4, 4, STONE); return c
c = train(); c.eshadow(40, c.b - 20, 30, 16, 40); reg("h_trainset", c, 3, 2, None, c.h - 4)
c = cv(1, 60); b = c.b; c.line(8, b - 4, 8, b - 40, GOLD[2], 3); c.line(8, b - 40, 16, b - 52, GOLD[1], 3); c.line(16, b - 52, 25, b - 44, GOLD[1], 3); c.line(25, b - 44, 10, b - 4, GOLD[2], 3); [c.line(10 + i * 3, b - 42 - (i % 3), 9 + i * 2, b - 9 - i * 5, WT[0]) for i in range(5)]; c.box(6, b - 4, 18, b, GOLD[3]); hp("harp", c)
c = cv(2, 40); b = c.b; bk(c, 5, 51, b, 5, 24, TN); [c.box(8 + i * 11, b - 26 + j * 10, 16 + i * 11, b - 19 + j * 10, k) for j in range(2) for i, k in enumerate(("#ff7a8c", "#ffd45c", "#54f0ff", "#8ef08c") if j else ("#54f0ff", "#8ef08c", "#ff7a8c", "#ffd45c"))]; hp("dancepad", c, 2, 1, light="a")
# ---- enfeites
def bou(n, f, H=36, **k): c = cv(1, H); f(c, c.b); hp(n, c, **k)
bou("sunflower", lambda c, b: (pot(c, 15, b, 6, TN), c.line(15, b - 13, 15, b - 34, LEAF[2], 2), c.line(15, b - 20, 8, b - 25, LEAF[1], 3), c.line(15, b - 23, 22, b - 28, LEAF[1], 3), [c.ell(15.5 + 7 * math.cos(a), b - 40 + 7 * math.sin(a), 3.4, 3.4, GOLD) for a in np.arange(0, 6.2, .63)], c.ell(15.5, b - 40, 5, 5, WOOD[1:])), 52)
bou("bamboo", lambda c, b: (pot(c, 15, b, 7, WT), [(c.box(x, b - h, x + 3, b - 13, LEAF[1]), c.box(x, b - h, x, b - 13, LEAF[0]), [c.box(x, y, x + 3, y, LEAF[3]) for y in range(b - h + 6, b - 14, 8)], c.line(x + 3, b - h + 4, x + 9, b - h - 2, LEAF[2], 2)) for x, h in ((9, 44), (14, 56), (19, 38))]), 62)
bou("palm", lambda c, b: (pot(c, 15, b, 7, TN), c.line(15, b - 13, 17, b - 40, WOOD[2], 3), [c.line(17, b - 40, 17 + 13 * math.cos(a), b - 42 + 9 * math.sin(a), LEAF[k], 3) for a, k in ((3.4, 1), (4.1, 1), (5.2, 1), (5.9, 2), (.3, 2), (2.8, 2))]), 58)
bou("fern", lambda c, b: (pot(c, 15, b, 6, TN), [c.line(15, b - 13, 15 + d, b - 13 - h, LEAF[k], 2) for d, h, k in ((-11, 6, 3), (11, 6, 3), (-9, 13, 2), (9, 13, 2), (-5, 18, 1), (5, 18, 1), (0, 20, 0))]), 38)
bou("roses", lambda c, b: (c.ell(15.5, b - 8, 6, 8, GLS), [c.line(15, b - 14, x, y, LEAF[2]) or c.ell(x, y, 3.4, 3.2, TN) or c.dot(x, y, TN[3]) for x, y in ((9, b - 26), (15, b - 31), (22, b - 26), (12, b - 21), (19, b - 21))]), 38)
bou("tulips", lambda c, b: (bk(c, 5, 26, b, 9, 4, WOOD), [c.line(x, b - 12, x, b - 22, LEAF[2], 2) or c.ell(x, b - 24, 3, 4, r) for x, r in ((9, RED), (15, GOLD), (22, TN))]), 32)
bou("candles", lambda c, b: (c.ell(15.5, b - 2, 11, 4, GOLD), [(c.box(x, b - h, x + 4, b - 3, WT[1]), c.box(x + 4, b - h, x + 4, b - 3, WT[2]), c.ell(x + 2, b - h - 3, 1.6, 3, P("#fff6b8", "#ffd45c", "#ffa23c", "#f0702c", "#c84820"))) for x, h in ((6, 13), (13, 20), (20, 10))]), 32, lamp=[12, -20])
bou("hourglass", lambda c, b: (c.box(7, b - 3, 24, b, WOOD[1]), c.box(7, b - 28, 24, b - 25, WOOD[1]), c.poly([(9, b - 25), (22, b - 25), (16, b - 14), (22, b - 4), (9, b - 4), (15, b - 14)], GLS[1]), c.poly([(11, b - 20), (20, b - 20), (16, b - 14)], GOLD[1]), c.poly([(10, b - 4), (21, b - 4), (16, b - 10)], GOLD[1])), 34)
bou("crystalball", lambda c, b: (c.poly([(8, b), (23, b), (20, b - 6), (11, b - 6)], GOLD[2]), c.ell(15.5, b - 15, 10, 10, P("#fbe4ff", "#dcb4ff", "#a47cec", "#7450c0", "#4c3490")), c.line(10, b - 18, 13, b - 21, "#ffffff", 2), [c.dot(x, y, "#ffffff") for x, y in ((18, b - 12), (14, b - 10), (20, b - 17))]), 32, light="a")
bou("snowglobe", lambda c, b: (bk(c, 7, 24, b, 5, 1, WOOD), c.ell(15.5, b - 15, 10, 10, GLS), c.poly([(15, b - 23), (20, b - 11), (10, b - 11)], LEAF[2]), c.box(7, b - 10, 24, b - 8, "#ffffff"), [c.dot(x, y, "#ffffff") for x, y in ((10, b - 17), (20, b - 20), (22, b - 14), (12, b - 21))]), 32)
bou("fishbowl", lambda c, b: (c.ell(15.5, b - 11, 11, 11, GLS), c.ell(15.5, b - 9, 9, 8, P("#8cd4f4", "#6cc0ec", "#4ca4dc", "#3484bc", "#24648c")), c.ell(14, b - 10, 3.4, 2.4, ORG), c.poly([(17, b - 10), (21, b - 13), (21, b - 7)], ORG[1]), c.box(9, b - 22, 22, b - 21, GLS[0])), 30)
bou("cake", lambda c, b: (c.ell(15.5, b - 2, 12, 4, WT), bk(c, 6, 25, b - 3, 9, 6, TN), c.box(6, b - 18, 25, b - 13, WT[0]), [c.box(x, b - 12, x + 2, b - 9, WT[0]) for x in range(6, 25, 5)], c.box(15, b - 25, 16, b - 17, "#ff7a8c"), glow(c, 15, b - 27)), 34)
bou("teaset", lambda c, b: (c.ell(15.5, b - 3, 13, 5, WOOD), c.ell(12, b - 9, 6, 5, TN), c.line(18, b - 10, 22, b - 13, TN[1], 2), c.box(10, b - 15, 13, b - 14, TN[0]), c.ell(23, b - 6, 3.4, 3, WT)), 24)
bou("fruitbowl", lambda c, b: ([c.ell(x, y, 4, 4, r) for x, y, r in ((9, b - 10, RED), (16, b - 12, ORG), (22, b - 10, LEAF), (13, b - 14, GOLD))], c.poly([(3, b - 9), (28, b - 9), (22, b), (9, b)], TN[1]), c.box(3, b - 9, 28, b - 8, TN[0])), 26)
bou("giftbox", lambda c, b: (bk(c, 5, 26, b, 14, 6, TN), c.box(14, b - 20, 17, b, GOLD[1]), c.ell(12, b - 21, 4, 3, GOLD), c.ell(20, b - 21, 4, 3, GOLD)), 32)
bou("balloons", lambda c, b: (c.box(12, b - 4, 19, b, IRON[1]), [(c.line(15, b - 4, x, y + 8, WT[2]), c.ell(x, y, 6, 7.4, r), c.box(x - 3, y - 4, x - 2, y - 3, "#ffffff")) for x, y, r in ((8, b - 34, RED), (23, b - 36, BLUE), (15, b - 44, GOLD), (16, b - 29, TN))]), 58)
bou("armor", lambda c, b: (bk(c, 7, 24, b, 5, 4, WOOD), c.box(10, b - 18, 14, b - 7, IRON[1]), c.box(17, b - 18, 21, b - 7, IRON[2]), c.box(8, b - 38, 23, b - 18, IRON[1]), c.box(8, b - 38, 10, b - 18, IRON[0]), c.box(14, b - 36, 17, b - 20, TN[1]), [c.ell(x, b - 36, 5, 5, IRON) for x in (7, 24)], c.ell(15.5, b - 46, 7, 8, IRON), c.box(10, b - 47, 21, b - 45, "#181a24"), c.line(15, b - 54, 20, b - 60, TN[1], 4)), 66)
bou("dragonstatue", lambda c, b: (bk(c, 5, 26, b, 8, 6, STONE), c.ell(14, b - 22, 7, 10, TN), c.poly([(16, b - 26), (28, b - 42), (27, b - 22)], TN[2]), c.poly([(12, b - 26), (2, b - 40), (4, b - 22)], TN[1]), c.ell(15, b - 38, 5, 5, TN), c.line(17, b - 35, 23, b - 34, TN[1], 4), c.line(12, b - 42, 9, b - 48, TN[0], 2), c.line(16, b - 43, 16, b - 49, TN[0], 2), c.dot(18, b - 39, "#ffd45c"), c.line(8, b - 14, 3, b - 18, TN[2], 3)), 54)
bou("lionstatue", lambda c, b: (bk(c, 5, 26, b, 8, 6, STONE), c.ell(15.5, b - 18, 8, 9, STONE), [c.box(x, b - 18, x + 4, b - 9, STONE[1]) for x in (8, 18)], c.ell(15.5, b - 32, 10, 10, GOLD), c.ell(15.5, b - 31, 6, 6.4, STONE), c.dot(13, b - 32, "#3a2218"), c.dot(18, b - 32, "#3a2218"), c.box(14, b - 29, 17, b - 28, STONE[4])), 46)
bou("globebig", lambda c, b: (c.ell(15.5, b - 2, 9, 3, WOOD), pil(c, 14, b - 14, b - 2, WOOD), c.ell(15.5, b - 28, 14, 14, GOLD), c.ell(15.5, b - 28, 12, 12, BLUE), c.idx((((c.xx - 15.5) / 11) ** 2 + ((c.yy - b + 28) / 11) ** 2 < 1) & (noise(c.h, c.w, 5, 4) > .52), 1, LEAF)), 46)
bou("pokeballbig", lambda c, b: (c.ell(15.5, b - 13, 13, 13, TN), c.idx((((c.xx - 15.5) / 13) ** 2 + ((c.yy - b + 13) / 13) ** 2 < 1) & (c.yy > b - 13), 1 + (c.xx > 20), WT), c.put((((c.xx - 15.5) / 13) ** 2 + ((c.yy - b + 13) / 13) ** 2 < 1) & (np.abs(c.yy - b + 13) < 1.6), "#28242c"), c.ell(15.5, b - 13, 4.4, 4.4, flat5("#28242c")), c.ell(15.5, b - 13, 2.6, 2.6, WT)), 30)
bou("gnome", lambda c, b: (c.ell(15.5, b - 8, 7, 8, TN), c.ell(15.5, b - 15, 5, 5, P("#ffe0c0", "#f4c49c", "#e0a47c", "#b87c5c", "#885444")), c.poly([(10, b - 14), (21, b - 14), (15, b - 3)], WT[0]), c.poly([(9, b - 18), (22, b - 18), (17, b - 34)], RED[1]), c.box(9, b - 19, 22, b - 17, RED[2])), 38)
bou("birdcage", lambda c, b: (c.ell(15.5, b - 2, 8, 3, GOLD), pil(c, 15, b - 14, b - 2, GOLD, 2), c.box(6, b - 17, 25, b - 14, GOLD[2]), [c.line(x, b - 17, x, b - 36, GOLD[1]) for x in range(7, 26, 4)], c.ell(15.5, b - 37, 10, 6, [GOLD[1]] * 3 + [GOLD[2]] * 2), c.ell(15, b - 23, 4, 4, TN), c.dot(18, b - 24, "#181a24"), c.box(19, b - 23, 20, b - 22, ORG[1])), 48)
bou("umbrellas", lambda c, b: (c.poly([(8, b - 16), (23, b - 16), (21, b), (10, b)], IRON[1]), [c.line(x, b - 14, x2, b - 32, r[1], 3) or c.line(x2, b - 32, x2 + 3, b - 34, WOOD[1], 2) for x, x2, r in ((12, 8, RED), (16, 16, TN), (20, 22, BLUE))]), 40)
# ---- luzes
bou("paperlamp", lambda c, b: (c.ell(15.5, b - 2, 7, 3, WOOD), pil(c, 15, b - 24, b - 2, WOOD, 2), c.ell(15.5, b - 34, 12, 12, TN), [c.line(4, y, 27, y, TN[2]) for y in (b - 40, b - 34, b - 28)]), 50, lamp=[12, -34])
bou("streetlamp", lambda c, b: (bk(c, 10, 21, b, 5, 3, IRON), pil(c, 14, b - 60, b - 5, IRON), c.box(8, b - 74, 23, b - 60, "#fff0a8"), c.box(8, b - 74, 9, b - 60, IRON[2]), c.box(22, b - 74, 23, b - 60, IRON[2]), c.poly([(6, b - 74), (25, b - 74), (18, b - 82), (13, b - 82)], TN[2]), c.box(7, b - 61, 24, b - 59, IRON[1])), 86, lamp=[12, -66])
bou("moonlamp", lambda c, b: (bk(c, 9, 22, b, 4, 2, WOOD), c.ell(15.5, b - 18, 12, 12, P("#fffff0", "#fff6c8", "#ffe89c", "#e8c46c", "#b8944c")), [c.ell(x, y, r, r, [GOLD[2]] * 5) for x, y, r in ((12, b - 21, 2), (19, b - 16, 2.6), (13, b - 13, 1.6))]), 36, lamp=[12, -18])
bou("mushlamp", lambda c, b: (c.ell(15.5, b - 17, 12, 9, TN), c.put((c.yy > b - 14) & (c.yy < b - 7), "#000000", 0), c.box(12, b - 14, 19, b, WT[1]), c.box(18, b - 14, 19, b, WT[2]), [c.ell(x, y, 2, 1.8, WT) for x, y in ((10, b - 20), (17, b - 22), (22, b - 17))]), 32, lamp=[12, -16])
bou("candelabra", lambda c, b: (c.ell(15.5, b - 2, 7, 3, GOLD), pil(c, 14, b - 38, b - 2, GOLD), c.line(6, b - 32, 15, b - 24, GOLD[1], 2), c.line(25, b - 32, 16, b - 24, GOLD[1], 2), [(c.box(x - 1, y - 7, x + 1, y, WT[0]), c.ell(x, y - 10, 1.6, 3, P("#fff6b8", "#ffd45c", "#ffa23c", "#f0702c", "#c84820"))) for x, y in ((6, b - 32), (15, b - 38), (25, b - 32))]), 56, lamp=[12, -42])
c = cv(1, 74); b = c.b; c.ell(15.5, b - 2, 8, 3, IRON); pil(c, 14, b - 48, b - 2, IRON); c.ell(15.5, b - 58, 12, 12, P("#ffffff", "#dce4f8", "#a8b4d8", "#7480a8", "#4c5478")); [c.box(4 + i * 4, b - 69 + j * 4, 6 + i * 4, b - 67 + j * 4, k) for i in range(6) for j, k in enumerate(("#ff9ec4", "#54f0ff", "#ffffff", "#ffd45c", "#b48cff")) if ((5 + i * 4 - 15.5) / 10) ** 2 + ((-68 + j * 4 + 58) / 10) ** 2 < 1 and (i + j) % 2]; hp("disco", c, light="a")
c = cv(2, 34); b = c.b; [c.ell(28 + 20 * math.cos(a), b - 8 + 6 * math.sin(a), 4, 3.4, STONE) for a in np.arange(0, 6.2, .7)]; c.line(18, b - 6, 38, b - 12, WOOD[2], 4); c.line(38, b - 6, 18, b - 12, WOOD[3], 4); hp("campfire", c, 2, 1, fire=[24, -8])
# ---- cozinha
hp("island", cnt(3), 3, 1); hp("island_s", cnt_s(3), 1, 3)
bou("microwave", lambda c, b: (bk(c, 4, 27, b, 14, 5, WT), c.box(6, b - 12, 19, b - 2, "#28242c"), c.box(7, b - 11, 18, b - 9, "#4a5a7c"), c.box(21, b - 11, 25, b - 9, "#8ef08c"), [c.dot(x, y, WT[4]) for x in (22, 24) for y in (b - 6, b - 4)]), 24)
bou("coffee", lambda c, b: (bk(c, 6, 25, b, 4, 6, IRON), bk(c, 6, 25, b - 14, 10, 6, TN), pil(c, 6, b - 16, b - 4, IRON), pil(c, 23, b - 16, b - 4, IRON), c.box(11, b - 10, 19, b - 4, WT[0]), c.box(12, b - 10, 18, b - 9, WOOD[3]), c.dot(21, b - 20, "#ff7a8c")), 36)
bou("popcorn", lambda c, b: (bk(c, 5, 26, b, 14, 4, RED), c.box(6, b - 46, 25, b - 18, "#d8f0fc"), [c.ell(x, y, 2.6, 2.4, P("#fffdf0", "#fff0c0", "#f4d890", "#d8b468", "#a8844c")) for x, y in ((9, b - 21), (14, b - 22), (19, b - 21), (23, b - 22), (12, b - 26), (18, b - 26))], bk(c, 5, 26, b - 46, 6, 4, RED), [c.box(x, b - 12, x + 2, b - 2, WT[0]) for x in (8, 14, 20)]), 62, light="w")
bou("icecream", lambda c, b: (bk(c, 5, 26, b, 26, 8, TN), c.box(8, b - 22, 23, b - 14, WT[0]), c.poly([(12, b - 40), (19, b - 40), (15.5, b - 32)], OCHRE[1]), c.ell(15.5, b - 43, 5, 5, PINK), c.ell(12, b - 18, 2, 2, PINK), c.ell(19, b - 18, 2, 2, AQ)), 52)
bou("bbq", lambda c, b: ([c.line(15, b - 12, x, b, IRON[2], 2) for x in (7, 24)], c.ell(15.5, b - 15, 12, 7, RED), c.ell(15.5, b - 18, 11, 4, flat5("#28242c")), [c.line(8 + i * 4, b - 20, 8 + i * 4, b - 16, IRON[1]) for i in range(5)], c.ell(12, b - 19, 3, 2, WOOD[2:] + WOOD[:1]), c.ell(19, b - 18, 3, 2, RED)), 32, fire=[12, -16])
bou("dishrack", lambda c, b: (bk(c, 5, 26, b, 5, 8, WOOD), [c.ell(x, b - 13, 3, 7, r) for x, r in ((9, WT), (14, TN), (19, WT), (23, TN))]), 26)
# ---- banheiro
def tub(v):
    if v: c = cv(1, 74); b = c.b; bk(c, 5, 26, b, 14, 36, WT); c.ell(15.5, b - 32, 8, 17, [WT[3]] * 5); c.ell(15.5, b - 31, 7, 15, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#4ca4dc", "#3c8cc4")); [c.ell(x, y, 3, 2.6, WT) for x, y in ((12, b - 24), (18, b - 21), (14, b - 19), (17, b - 27))]; c.box(14, b - 56, 17, b - 47, GOLD[1]); return c
    c = cv(2, 42); b = c.b; [c.box(x, b - 3, x + 4, b, GOLD[2]) for x in (8, 44)]; bk(c, 4, 52, b - 2, 16, 14, WT); c.ell(28, b - 25, 21, 6, [WT[3]] * 5); c.ell(28, b - 24, 19, 5, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#4ca4dc", "#3c8cc4")); [c.ell(x, y, 3.4, 3, WT) for x, y in ((16, b - 25), (21, b - 27), (26, b - 24), (34, b - 26), (20, b - 23))]; pil(c, 47, b - 38, b - 28, GOLD, 2); c.box(42, b - 38, 48, b - 37, GOLD[1]); return c
hp("bathtub", tub(0), 2, 1); hp("bathtub_s", tub(1), 1, 2)
def wc(v):
    c = cv(1, 40); b = c.b
    if v == "f": bk(c, 7, 24, b - 14, 18, 4, WT); c.ell(15.5, b - 12, 9, 7, WT); c.ell(15.5, b - 13, 6, 4, P("#c0ecfc", "#8cd4f4", "#8cd4f4", "#6cc0ec", "#4ca4dc")); c.box(11, b - 6, 20, b, WT[2]); c.box(18, b - 30, 21, b - 29, IRON[1])
    elif v == "b": c.ell(15.5, b - 26, 9, 6, WT); bk(c, 7, 24, b, 26, 4, WT); c.box(9, b - 22, 22, b - 21, WT[3])
    else: bk(c, 5, 11, b - 6, 22, 9, WT); c.ell(18, b - 14, 9, 6, WT); c.ell(18, b - 15, 6, 3.6, P("#c0ecfc", "#8cd4f4", "#8cd4f4", "#6cc0ec", "#4ca4dc")); c.box(10, b - 9, 20, b, WT[2])
    return c
for v in "fsb": hp("toilet" + ("" if v == "f" else "_" + v), wc(v))
bou("washbasin", lambda c, b: (pil(c, 13, b - 18, b, WT, 6), bk(c, 5, 26, b - 16, 6, 10, WT), c.ell(15.5, b - 27, 7, 3.4, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#6cc0ec", "#4ca4dc")), pil(c, 15, b - 40, b - 31, GOLD, 2)), 46)
bou("shower", lambda c, b: (bk(c, 4, 27, b, 4, 16, WT), pil(c, 24, b - 74, b - 14, IRON, 2), c.box(12, b - 75, 25, b - 74, IRON[0]), c.poly([(9, b - 68), (19, b - 68), (16, b - 74), (12, b - 74)], IRON[1]), c.box(4, b - 66, 6, b - 6, TN[1]), [c.box(4, y, 9, y, TN[0]) for y in (b - 66, b - 65)], c.box(7, b - 64, 9, b - 6, TN[2]), c.ell(15.5, b - 12, 7, 3, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#6cc0ec", "#4ca4dc"))), 82)
bou("towelrack", lambda c, b: ([pil(c, x, b - 34, b, WOOD, 2) for x in (5, 25)], c.box(5, b - 34, 26, b - 33, WOOD[0]), c.box(5, b - 20, 26, b - 19, WOOD[1]), c.box(8, b - 33, 16, b - 14, TN[1]), c.box(8, b - 18, 16, b - 17, TN[0]), c.box(18, b - 33, 23, b - 21, WT[1])), 40)
bou("washer", lambda c, b: (bk(c, 4, 27, b, 26, 8, WT), c.ell(15.5, b - 11, 8, 8, IRON), c.ell(15.5, b - 11, 6, 6, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#4ca4dc", "#3c8cc4")), c.box(6, b - 23, 14, b - 21, WT[3]), c.dot(22, b - 22, "#8ef08c")), 40)
bou("duckie", lambda c, b: (c.ell(16, b - 6, 8, 6, GOLD), c.ell(11, b - 14, 5, 5, GOLD), c.box(5, b - 14, 7, b - 12, ORG[1]), c.dot(10, b - 15, "#181a24")), 24)
# ---- jardim
c = cv(3, 62); b = c.b; c.ell(40, b - 24, 35, 23, STONE); c.ell(40, b - 26, 30, 18, P("#a8e4fa", "#74c8f0", "#54b0e4", "#3c94cc", "#2c74a8")); [c.ell(x, y, 5, 3, LEAF) for x, y in ((26, b - 30), (52, b - 22), (46, b - 35))]; c.ell(27, b - 32, 2.6, 2.4, PINK); c.ell(40, b - 24, 5, 2.4, ORG); c.poly([(45, b - 24), (50, b - 27), (50, b - 21)], ORG[1]); hp("pond", c, 3, 2)
def swing(): c = cv(2, 70); b = c.b; [pil(c, x, b - 62, b, WOOD) for x in (4, 49)]; bk(c, 3, 53, b - 58, 5, 4, WOOD); [c.line(x, b - 58, x, b - 16, WT[3]) for x in (12, 43)]; bk(c, 10, 45, b - 14, 14, 2, WOOD); bk(c, 10, 45, b - 10, 4, 8, TN); return c
hp("swing", swing(), 2, 1)
bou("birdbath", lambda c, b: (c.ell(15.5, b - 2, 9, 4, STONE), pil(c, 13, b - 18, b - 3, STONE, 6), c.ell(15.5, b - 21, 13, 6, STONE), c.ell(15.5, b - 22, 10, 4, P("#c0ecfc", "#8cd4f4", "#6cc0ec", "#6cc0ec", "#4ca4dc"))), 34)
bou("scarecrow", lambda c, b: (pil(c, 14, b - 20, b, WOOD), c.box(3, b - 32, 28, b - 28, WOOD[2]), c.box(8, b - 34, 23, b - 16, TN[1]), c.box(8, b - 34, 9, b - 16, TN[0]), c.ell(15.5, b - 41, 7, 7, OCHRE), c.dot(13, b - 42, "#28242c"), c.dot(18, b - 42, "#28242c"), c.box(6, b - 48, 25, b - 46, OCHRE[3]), c.poly([(10, b - 48), (21, b - 48), (18, b - 56), (13, b - 56)], OCHRE[2])), 62)
c = cv(2, 66); b = c.b; [pil(c, x, b - 54, b, WT, 4) for x in (4, 48)]; m = ((c.xx - 28) / 24) ** 2 + ((c.yy - b + 46) / 16) ** 2; c.put((m < 1) & (m > .7) & (c.yy < b - 46), WT[1]); rr = random.Random(4); [c.ell(x, y, 3.4, 3, LEAF) for x, y in [(28 + 22 * math.cos(a), b - 47 - 14 * abs(math.sin(a))) for a in np.arange(3.14, 6.3, .28)] + [(6, b - y) for y in (40, 28, 14)] + [(50, b - y) for y in (36, 22, 8)]]; [c.ell(28 + 22 * math.cos(a), b - 48 - 14 * abs(math.sin(a)), 2, 2, TN) for a in np.arange(3.3, 6.2, .5)]; hp("flowerarch", c, 2, 1)
# ---- tapetes
def rot(n, w, h): q = S["h_" + n]["im"]; c = CC(h * 24, w * 24); c.a = np.rot90(np.array(q), 1).copy(); rreg(n + "_s", c, h, w)
[rot(*q) for q in (("rug", 3, 2), ("bigrug", 4, 3), ("pokerug", 3, 2), ("leafrug", 3, 2), ("striperug", 3, 2), ("mat", 2, 1))]
def hr(c, u, v, d): V = -v * 1.15 + .12; m = lambda k: ((u * u + V * V - k) ** 3 - u * u * V ** 3) < 0; c.put(m(.72), TN[3]); c.put(m(.62), TN[1]); c.put(m(.34), TN[0])
rreg("heartrug", erug(2, 2, hr), 2, 2)
def cr(c, u, v, d): 
    for k, col in ((0, TN[2]), (.07, TN[1]), (.16, TN[0])): c.put(np.any([(((u - a) / (r - k)) ** 2 + ((v - q) / (r * 1.4 - k)) ** 2) < 1 for a, q, r in ((-.55, .2, .42), (.55, .2, .42), (0, .15, .55), (-.2, -.25, .42), (.28, -.2, .4))], axis=0), col)
rreg("cloudrug", erug(3, 2, cr), 3, 2)
c = rugc(3, 3); c.box(3, 3, 68, 68, TN[3]); [c.box(5 + i * 10, 5 + j * 10, 14 + i * 10, 14 + j * 10, WT[0] if (i + j) % 2 else TN[1]) for i in range(6) for j in range(6)]; rreg("checkrug", c, 3, 3)
def sr(c, u, v, d): a = np.arctan2(v, u); c.put(d < .74 + .24 * (np.cos(a * 12) > 0), TN[2]); c.put(d < .72, TN[1]); c.put(d < .6, TN[0]); c.put(d < .3, TN[1])
rreg("sunrug", erug(2, 2, sr), 2, 2)
c = rugc(1, 4); c.box(3, 2, 20, 93, TN[3]); c.box(5, 4, 18, 91, TN[1]); [c.poly([(12, y - 7), (17, y), (12, y + 7), (6, y)], TN[0]) for y in (16, 38, 60, 80)]; rreg("runner_s", c, 1, 4); q = CC(96, 24); q.a = np.rot90(c.a, 1).copy(); rreg("runner", q, 4, 1)
def fr(c, u, v, d): a = np.arctan2(v, u); c.put(d < .7 + .27 * np.cos(a * 6), TN[3]); c.put(d < .62 + .27 * np.cos(a * 6), TN[1]); c.put(d < .3, GOLD[1]); c.put(d < .2, GOLD[2])
rreg("flowerrug", erug(2, 2, fr), 2, 2)
def pr_(c, u, v, d): [c.put(((u - a) / r) ** 2 + ((v - q) / s) ** 2 < 1, k) for k, e in ((TN[3], .06), (TN[1], 0)) for a, q, r, s in ((0, .35, .52 + e, .48 + e), (-.62, -.15, .22 + e, .28 + e), (.62, -.15, .22 + e, .28 + e), (-.24, -.55, .22 + e, .3 + e), (.24, -.55, .22 + e, .3 + e))]
rreg("pawrug", erug(2, 2, pr_), 2, 2)
c = rugc(4, 3); m = noise(72, 96, 9, 12); e = ((c.xx - 47.5) / 46) ** 2 + ((c.yy - 35.5) / 34) ** 2; c.put(e + (m - .5) * .35 < .94, TN[2]); c.put(e + (m - .5) * .35 < .84, TN[0]); c.idx((e + (m - .5) * .35 < .84) & (noise(72, 96, 1.6, 4) > .72), 1, TN); rreg("furrug", c, 4, 3)
# ---- parede
wp("bigwindow", 3, lambda c: (c.box(2, 1, 69, 32, WOOD[1]), c.box(2, 1, 69, 2, WOOD[0]), c.box(5, 4, 66, 29, "#8cc8f0"), c.box(5, 4, 66, 12, "#c0e4fa"), c.ell(20, 12, 7, 2.6, WT), c.ell(50, 16, 8, 3, WT), [c.box(x, 4, x + 1, 29, WOOD[1]) for x in (25, 45)], c.box(0, 31, 71, 33, WOOD[0])), light="d")
wp("roundwindow", 1, lambda c: (c.ell(11.5, 16, 11, 12, WOOD), c.ell(11.5, 16, 8.6, 9.6, ["#c0e4fa", "#c0e4fa", "#8cc8f0", "#8cc8f0", "#8cc8f0"] and P("#c0e4fa", "#c0e4fa", "#8cc8f0", "#8cc8f0", "#8cc8f0")), c.box(11, 7, 12, 25, WOOD[1]), c.box(3, 15, 20, 16, WOOD[1])), light="d")
wp("stainedglass", 2, lambda c: (c.box(3, 1, 44, 32, STONE[3]), [c.box(5 + i * 8, 3 + j * 7, 11 + i * 8, 8 + j * 7, ("#ff7a8c", "#ffd45c", "#54b8f0", "#8ed46c", "#b48cff")[(i * 2 + j * 3) % 5]) for i in range(5) for j in range(4)], c.ell(24, 16, 7, 7, GOLD), c.ell(24, 16, 4, 4, RED)), light="w")
wp("curtain", 2, lambda c: (c.box(0, 1, 47, 3, GOLD[2]), [c.box(x, 4, x + 3, 32, TN[1 + (x // 4) % 2]) for x in range(1, 46, 4)], c.box(1, 4, 46, 5, TN[0]), c.box(1, 30, 46, 32, TN[3])))
wp("wmirror", 1, lambda c: (c.ell(11.5, 16, 10, 14, GOLD), c.ell(11.5, 16, 8, 12, GLS), c.line(7, 15, 13, 7, "#ffffff", 2)))
wp("photos", 2, lambda c: [(c.box(x, y, x + 12, y + 10, r[1]), c.box(x + 2, y + 2, x + 10, y + 8, k), c.ell(x + 6, y + 6, 2, 2, r)) for x, y, r, k in ((3, 4, WOOD, "#a8dcf4"), (18, 2, GOLD, "#ffd8e4"), (33, 5, WOOD, "#d4f0b8"), (9, 18, GOLD, "#ffe8b0"), (25, 17, WOOD, "#d8d0f8"))])
wp("nightpaint", 2, lambda c: (c.box(3, 3, 44, 29, WOOD[1]), c.box(3, 3, 44, 4, WOOD[0]), c.box(6, 6, 41, 26, "#1c2858"), c.ell(33, 12, 4, 4, GOLD), [c.dot(x, y, "#ffffff") for x, y in ((10, 9), (16, 12), (22, 8), (38, 18), (27, 15))], c.poly([(6, 26), (6, 21), (16, 16), (26, 22), (36, 18), (41, 22), (41, 26)], "#101838")))
wp("beachpaint", 2, lambda c: (c.box(3, 3, 44, 29, WT[1]), c.box(6, 6, 41, 26, "#a8e0f8"), c.box(6, 15, 41, 21, "#3ca4d8"), c.box(6, 21, 41, 26, "#f4dc9c"), c.ell(12, 11, 3, 3, GOLD), c.poly([(28, 16), (28, 7), (35, 14)], WT[0]), c.box(26, 16, 34, 18, RED[1])))
wp("tapestry", 2, lambda c: (c.box(2, 2, 45, 4, WOOD[1]), c.box(5, 5, 42, 28, TN[1]), c.box(5, 5, 42, 6, TN[0]), c.box(8, 8, 39, 25, TN[3]), c.poly([(24, 10), (32, 17), (24, 23), (16, 17)], GOLD[1]), [c.poly([(x, 13), (x + 3, 17), (x, 21), (x - 3, 17)], TN[0]) for x in (12, 36)], [c.box(x, 29, x, 32, GOLD[1]) for x in range(6, 43, 3)]))
wp("crossswords", 2, lambda c: (c.ell(24, 16, 10, 11, WOOD), c.line(10, 27, 36, 4, IRON[0], 2), c.line(38, 27, 12, 4, IRON[1], 2), c.line(10, 21, 16, 27, GOLD[1], 2), c.line(38, 21, 32, 27, GOLD[1], 2), c.ell(24, 16, 5, 5, TN)))
wp("ballshelf", 2, lambda c: [(c.box(2, y, 45, y + 2, WOOD[1]), c.box(2, y, 45, y, WOOD[0]), [(c.ell(8 + i * 10, y - 5, 4, 4, r), c.box(5 + i * 10, y - 5, 11 + i * 10, y - 5, "#28242c"), c.dot(8 + i * 10, y - 5, "#ffffff")) for i, r in enumerate(R_)]) for y, R_ in ((14, (RED, BLUE, GOLD, RED)), (29, (VIO, RED, LEAF, BLUE)))])
wp("neonheart", 1, lambda c: (c.box(2, 4, 21, 28, "#1c1830"), [c.ell(x, 13, 4.4, 4.4, P("#ffe0ee", "#ff7ab4", "#ff7ab4", "#e84c94", "#b8306c")) for x in (8, 15)], c.poly([(4, 15), (19, 15), (11.5, 24)], "#ff7ab4"), c.ell(8, 13, 2, 2, flat5("#1c1830")), c.ell(15, 13, 2, 2, flat5("#1c1830"))), light="w")
wp("sconce", 1, lambda c: (c.box(9, 20, 14, 27, GOLD[2]), c.line(11, 22, 11, 16, GOLD[1], 2), c.poly([(5, 16), (18, 16), (15, 6), (8, 6)], TN[0]), c.box(5, 15, 18, 16, TN[2])), light="w")
wp("cuckoo", 1, lambda c: (c.poly([(2, 12), (11.5, 2), (21, 12)], WOOD[3]), c.box(4, 11, 19, 25, WOOD[1]), c.ell(11.5, 17, 5, 5, WT), c.box(11, 13, 11, 17, "#28242c"), c.box(11, 17, 14, 17, "#28242c"), c.box(8, 25, 8, 31, GOLD[2]), c.box(15, 25, 15, 29, GOLD[2]), c.box(10, 7, 13, 10, "#28242c")))
wp("dartboard", 1, lambda c: (c.ell(11.5, 16, 11, 11, flat5("#28242c")), c.ell(11.5, 16, 9, 9, flat5("#f4e8c8")), c.ell(11.5, 16, 6.4, 6.4, flat5("#3c9c5c")), c.ell(11.5, 16, 4, 4, flat5("#f4e8c8")), c.ell(11.5, 16, 2, 2, flat5("#d8352f")), c.line(12, 16, 19, 10, GOLD[1])))
wp("hoop", 1, lambda c: (c.box(2, 3, 21, 18, WT[0]), c.box(2, 3, 21, 3, WT[2]), c.box(8, 8, 15, 14, RED[1]), c.box(9, 9, 14, 13, WT[0]), c.box(5, 18, 18, 20, ORG[1]), [c.line(5 + i * 3, 21, 7 + i * 2, 31, WT[2]) for i in range(5)]))
wp("wreath", 1, lambda c: ([c.ell(11.5 + 8 * math.cos(a), 16 + 8 * math.sin(a), 3.4, 3.4, LEAF) for a in np.arange(0, 6.2, .55)], [c.ell(11.5 + 8 * math.cos(a), 16 + 8 * math.sin(a), 1.6, 1.6, TN) for a in np.arange(.2, 6.2, 1.2)], c.poly([(6, 25), (11, 23), (17, 25), (16, 29), (11, 26), (7, 29)], RED[1])))
wp("wallivy", 2, lambda c: (c.line(0, 4, 47, 6, LEAF[3], 2), [c.ell(x, 5 + k, 3.4, 3, LEAF) for x in range(2, 47, 5) for k in range(0, 4 + (x * 7) % 22, 5)], [c.ell(x, y, 2, 2, TN) for x, y in ((8, 12), (21, 9), (34, 15), (43, 8))]))
wp("cupboard", 2, lambda c: (c.box(2, 3, 45, 29, TN[2]), c.box(2, 3, 45, 5, TN[0]), [(c.box(x, 7, x + 19, 27, TN[3]), c.box(x + 1, 8, x + 18, 26, TN[1]), c.box(k, 15, k + 1, 19, GOLD[1])) for x, k in ((4, 20), (25, 27))]))
wp("guitarwall", 1, lambda c: (c.ell(11, 24, 7, 7, TN), c.ell(11, 17, 5, 5, TN), c.box(10, 3, 12, 18, WOOD[3]), c.box(8, 1, 14, 5, WOOD[1]), c.ell(11, 21, 2.4, 2.4, flat5("#2c1b18"))))
wp("walltv", 2, lambda c: (c.box(2, 3, 45, 28, "#201c28"), c.box(2, 3, 45, 3, "#5a5468"), c.box(4, 5, 43, 26, "#2f6cba"), c.box(4, 5, 43, 14, "#58a8e8"), c.ell(14, 20, 4, 4, RED), c.poly([(24, 26), (33, 13), (43, 26)], "#4a9e44"), c.line(7, 8, 16, 8, "#ffffff")), light="a")
# ---- pisos e paredes novos
fl("escura", lambda c, x, y: c.idx(x >= 0, planks(8, True, 6)(x, y, 0, 0) + ((x + (y // 8) * 19) % 48 == 0) * 1, P("#7a5444", "#6a4638", "#5a3a30", "#482c28", "#36201e", "#241414")))
fl("clara", lambda c, x, y: c.idx(x >= 0, planks(8, True, 11)(x, y, 0, 0) + ((x + (y // 8) * 19) % 48 == 0) * 1, P("#f4e0bc", "#ead0a4", "#dcbc8c", "#c4a074", "#a4805c", "#806044")))
fl("espinha", lambda c, x, y: c.idx(x >= 0, np.where(((x // 12) % 2) == 0, (x + y) % 8, (y - x) % 8) // 3 + (((x // 12) % 2) == 1) * 0 + (x % 12 == 0) * 1, P("#d8a468", "#c08850", "#a47040", "#805434")))
fl("areia", lambda c, x, y: (c.idx(x >= 0, 1 + (noise(48, 48, 3, 4) > .66) - (noise(48, 48, 2, 9) > .8), P("#fff0c4", "#f6dfa4", "#e8cc8c", "#ccaa6c")), [c.ell(a, b, 2, 1.6, PINK) for a, b in ((10, 12), (36, 33))], c.dot(25, 20, "#ffffff"), c.dot(6, 40, "#ffffff")))
fl("neve", lambda c, x, y: (c.idx(x >= 0, 0 + (noise(48, 48, 6, 4) > .62) + (noise(48, 48, 2, 7) > .88), P("#ffffff", "#ecf4fe", "#d4e2f4", "#b8cce8"))))
fl("agua", lambda c, x, y: (c.idx(x >= 0, 1 + (((y + np.round(2 * np.sin(x * math.pi / 12)).astype(int)) % 12) == 0) * -1 + (noise(48, 48, 7, 4) > .6), P("#d0f2fc", "#74c8ec", "#5cb4e0", "#4098c8")), c.put((x % 24 == 0) | (y % 24 == 0), "#b8dcec")))
fl("flores", lambda c, x, y: (c.idx(x >= 0, 0 + ((x % 24 == 0) | (y % 24 == 0)) * 2, WT), [c.put((np.hypot(x - a - 3 * math.cos(t), y - b - 3 * math.sin(t)) < 1.9), TN[1]) for a in (12, 36) for b in (12, 36) for t in np.arange(0, 6.2, 1.26)], [c.box(a - 1, b - 1, a, b, GOLD[1]) for a in (12, 36) for b in (12, 36)]))
fl("losango", lambda c, x, y: c.idx(x >= 0, np.where((np.abs(x % 24 - 11.5) + np.abs(y % 24 - 11.5)) < 12, 1, 0) + (np.abs((np.abs(x % 24 - 11.5) + np.abs(y % 24 - 11.5)) - 12) < .8) * 1, TN))
wl("coracoes", lambda c, x, y: (c.idx(x >= 0, 0, TN), [(c.box(a - 3, b, a - 1, b + 2, TN[2]), c.box(a + 1, b, a + 3, b + 2, TN[2]), c.box(a - 3, b + 2, a + 3, b + 3, TN[2]), c.box(a - 2, b + 4, a + 2, b + 4, TN[2]), c.box(a - 1, b + 5, a + 1, b + 5, TN[2]), c.dot(a, b + 6, TN[2])) for a, b in ((8, 7), (32, 7), (20, 19), (44, 19))]))
wl("damasco", lambda c, x, y: (c.idx(x >= 0, 1, TN), [(c.put((np.abs(x - a) / 7. + np.abs(y - b) / 11.) < 1, TN[2]), c.put((np.abs(x - a) / 4. + np.abs(y - b) / 7.) < 1, TN[0]), c.put((np.abs(x - a) / 2. + np.abs(y - b) / 3.) < 1, TN[2])) for a, b in ((12, 17), (36, 17), (0, 29), (24, 29), (48, 29), (0, 5), (24, 5), (48, 5))]))
wl("nuvens", lambda c, x, y: (c.idx(x >= 0, 1, TN), [c.ell(a, b, w, h, [TN[0]] * 5) for a, b, w, h in ((11, 13, 8, 4), (15, 10, 5, 4), (35, 24, 9, 4), (31, 21, 5, 4))]))
wl("bambu", lambda c, x, y: c.idx(x >= 0, np.where(x % 8 == 7, 4, np.where(x % 8 == 1, 0, 1 + (x % 8 > 4))) + ((y + (x // 8) * 13) % 21 == 0) * 1, P("#e4ec9c", "#c4d47c", "#a4b85c", "#7c9444", "#5c7434", "#3c5024")), 0)
wl("fundodomar", lambda c, x, y: (c.idx(x >= 0, np.clip(y // 12, 0, 3), P("#6cc8ec", "#48a8d8", "#3088c0", "#2068a0")), [c.ell(a, b, 4, 2.6, r) or c.poly([(a + 4, b), (a + 7, b - 3), (a + 7, b + 3)], r[1]) for a, b, r in ((12, 14, ORG), (34, 24, GOLD))], [c.line(a, 45, a + d, 45 - h, LEAF[2], 2) for a, d, h in ((5, 2, 14), (9, -2, 10), (27, 2, 16), (43, -2, 12))], [c.dot(a, b, "#ffffff") for a, b in ((20, 12), (22, 20), (40, 10), (6, 24))]), 0)
wl("castelo", lambda c, x, y: c.idx(x >= 0, blocks(16, 9, 5, 1)(x, y, 0, 0), CSTONE), 0)
wl("ripado", lambda c, x, y: c.idx(x >= 0, np.where(x % 6 < 4, 1 + (x % 6 == 3), 4), P("#c89868", "#b08050", "#94683e", "#74502f", "#4c3222", "#2c1c14")), 0)
wl("arcoiris", lambda c, x, y: c.idx(x >= 0, np.clip((y - 4) // 7, 0, 5), P("#ffc4c8", "#ffdcb4", "#fff2b4", "#ccf0bc", "#bce0f8", "#d8c8f8")), 0)
