# ================================================================== Lado de fora do Chalé: enfeites, árvores, cercas, caminhos e coberturas abertas (o_*)
def op(name, c, w=1, d=1, ax=None, sh=1, **k): c.ring(OUTW); c.eshadow(c.w / 2 + 1, c.h - 4, w * 11 + 1, 3, 70) if sh else None; reg("o_" + name, c, w, d, ax, c.h - 4, **k)
def ob(n, f, H=36, w=1, d=1, **k): c = cv(w, H); f(c, c.b); op(n, c, w, d, **k)
def oflat(n, w, h, f, **k): c = CC(w * 24, h * 24); f(c, c.xx, c.yy); reg("o_" + n, c, w, h, 0, h * 24, flat=1, **k)
WTR = P("#e4faff", "#a8e4fa", "#74c8f0", "#54b0e4", "#3c94cc", "#1c4c80"); GRS = P("#b6e070", "#96cf5c", "#78ba4e", "#5a9e46", "#3f7c3c", "#234c2c")
FLW = ("#ff6a7c", "#ffd45c", "#ffffff", "#ff9ec4", "#b48cff")
def rnds(c, n, x0, x1, y0, y1, cols, seed, s=1): rr = random.Random(seed); [c.box(x, y, x + s, y + s, rr.choice(cols)) for x, y in [(rr.uniform(x0, x1), rr.uniform(y0, y1)) for _ in range(n)]]
# ---- sentar e descansar
def picnic(v):
    if v: c = cv(2, 74); b = c.b; [bk(c, x, x + 9, b - 4, 7, 46, WOOD) for x in (3, 44)]; bk(c, 15, 41, b - 4, 15, 48, WOOD); c.box(15, b - 50, 41, b - 34, TN[1]); c.box(15, b - 50, 41, b - 50, TN[0]); c.box(15, b - 34, 41, b - 34, TN[3]); [c.box(x, b - 4, x + 3, b, WOOD[4]) for x in (18, 36)]; return c
    c = cv(3, 58); b = c.b; bk(c, 8, 72, b - 40, 4, 6, WOOD); [(c.line(x, b - 30, x - 7, b - 6, WOOD[3], 3), c.line(x, b - 30, x + 7, b - 6, WOOD[2], 3)) for x in (20, 60)]; c.box(20, b - 18, 60, b - 16, WOOD[4])
    m = (c.xx >= 5) & (c.xx <= 74) & (c.yy >= b - 44) & (c.yy < b - 26); c.idx(m, np.where((c.yy - b + 44) % 6 == 5, 3, np.where((c.yy - b + 44) % 6 == 0, 0, 1)), WOOD); c.box(5, b - 26, 74, b - 23, WOOD[3]); c.box(30, b - 44, 49, b - 27, TN[1]); c.box(30, b - 26, 49, b - 20, TN[2]); c.box(30, b - 44, 49, b - 44, TN[0]); c.ell(17, b - 36, 5, 3, WT); c.ell(17, b - 37, 3, 2, RED); c.ell(62, b - 36, 4, 5, OCHRE)
    bk(c, 8, 72, b - 8, 4, 5, WOOD); [c.box(x, b - 7, x + 3, b, WOOD[3]) for x in (14, 63)]; return c
op("picnic", picnic(0), 3, 2); op("picnic_s", picnic(1), 2, 2)
def lounger(v):
    if v: c = cv(2, 40); b = c.b; [pil(c, x, b - 7, b, WT, 2) for x in (18, 46)]; bk(c, 14, 51, b - 5, 3, 13, TN); c.poly([(14, b - 21), (14, b - 8), (4, b - 24), (4, b - 36)], TN[1]); c.line(4, b - 36, 14, b - 21, TN[0]); c.line(4, b - 24, 14, b - 8, TN[3]); c.ell(8, b - 27, 4, 5, WT); return c
    c = cv(1, 60); b = c.b; [c.box(x, b - 4, x + 2, b, WT[2]) for x in (7, 22)]; bk(c, 6, 25, b - 3, 3, 30, TN); [c.box(7, y, 24, y, TN[2]) for y in range(int(b) - 32, int(b) - 6, 6)]; bk(c, 6, 25, b - 34, 14, 3, TN); c.ell(15.5, b - 42, 7, 4, WT); return c
op("lounger", lounger(0), 1, 2); op("lounger_s", lounger(1), 2, 1)
def paras(c, x, b, r, h, k=TN): 
    pil(c, x - 1, b - h, b, WT, 3); m = (((c.xx - x) / r) ** 2 + ((c.yy - b + h) / (r * .62)) ** 2 < 1) & (c.yy < b - h + 5); seg = np.floor((c.xx - x + r) / (2 * r / 6.)).astype(int); c.idx(m, np.where(seg % 2 == 0, 1, 0) + (c.xx > x + r * .5), k); c.put(m & (seg % 2 == 1), WT[1]); c.put(m & (seg % 2 == 1) & (c.xx > x + r * .4), WT[2]); c.put(m & (c.yy > b - h + 3), k[3]); c.box(x - 1, b - h - r * .62 - 3, x + 1, b - h - r * .62 + 1, WT[1])
c = cv(2, 66); paras(c, 28, c.b, 25, 42); op("parasol", c, 1, 1, 16)
c = cv(3, 72); b = c.b; paras(c, 40, b - 6, 28, 46); c.ell(40, b - 12, 17, 7, WT); c.box(23, b - 12, 57, b - 9, WT[3]); pil(c, 38, b - 10, b, WT, 4); [(c.ell(x, b - 8, 7, 4, TN), pil(c, x - 1, b - 6, b, WT, 3)) for x in (11, 69)]; c.ell(34, b - 16, 2.4, 3, ORG); c.ell(47, b - 15, 2.4, 3, PINK); op("parasolset", c, 3, 1)
c = cv(2, 30); b = c.b; [c.ell(x, b - 4, 5, 4, LOGW) for x in (12, 44)]; m = (np.abs(c.yy - b + 14) < 7) & (c.xx > 4) & (c.xx < 48); c.idx(m, 1 + (c.yy > b - 12) + (c.yy > b - 9) + ((c.xx * 3 + c.yy * 5) % 17 < 2), LOGW); c.ell(49, b - 14, 4, 7, [OCHRE[0], OCHRE[1], OCHRE[1], OCHRE[2], OCHRE[3]]); op("logbench", c, 2, 1)
c = cv(2, 30); b = c.b; [bk(c, x, x + 8, b, 10, 6, STONE) for x in (8, 40)]; bk(c, 3, 53, b - 11, 5, 11, STONE); rnds(c, 12, 5, 50, b - 26, b - 17, LEAF[1:3], 5); op("stonebench", c, 2, 1)
c = cv(1, 78); b = c.b; pil(c, 3, b - 72, b, WOOD, 4); c.box(3, b - 73, 27, b - 69, WOOD[1]); c.box(3, b - 73, 27, b - 73, WOOD[0]); c.line(6, b - 60, 15, b - 69, WOOD[3], 2); c.line(19, b - 69, 19, b - 28, WT[3]); c.ell(19, b - 18, 9, 11, P("#5a5868", "#44424e", "#34323e", "#26242e", "#1a1820")); c.ell(19, b - 18, 4, 6, [GRS[3]] * 5); op("tireswing", c)
oflat("blanket", 2, 2, lambda c, x, y: (c.box(2, 2, 45, 45, TN[3]), c.idx((x > 3) & (x < 44) & (y > 3) & (y < 44), ((x // 6) % 2) + ((y // 6) % 2), P("#ffffff", "#ffffff", "#ffffff", "#ffffff")), c.idx((x > 3) & (x < 44) & (y > 3) & (y < 44) & (((x // 6) % 2 + (y // 6) % 2) > 0), 2 - ((x // 6) % 2 + (y // 6) % 2), TN), c.ell(15, 17, 6, 5, OCHRE), c.box(11, 11, 19, 12, OCHRE[3]), c.ell(31, 28, 5, 4, WT), c.ell(31, 27, 3, 2.4, RED)))
oflat("beachtowel", 1, 2, lambda c, x, y: (c.box(3, 2, 20, 45, TN[3]), c.box(4, 3, 19, 44, TN[1]), [c.box(4, q, 19, q + 3, WT[0]) for q in (9, 17, 25, 33)], [c.box(q, 0, q, 1, WT[1]) or c.box(q, 46, q, 47, WT[1]) for q in range(4, 20, 3)]))
c = cv(2, 44); b = c.b; bk(c, 4, 52, b, 18, 16, LOGW); [c.box(x, b - 17, x, b - 1, LOGW[4]) for x in range(10, 52, 7)]; c.box(4, b - 12, 52, b - 11, IRON[2]); c.ell(28, b - 26, 22, 7, WTR); [c.ell(x, y, 3, 2, WT) for x, y in ((16, b - 27), (24, b - 25), (38, b - 27), (32, b - 28))]; op("hottub", c, 2, 2)
c = cv(1, 48); b = c.b; [c.line(15, b - 44, x, b, IRON[1], 2) for x in (4, 15, 27)]; c.line(15, b - 42, 15, b - 26, IRON[0]); c.ell(15.5, b - 18, 8, 7, P("#5a5868", "#44424e", "#34323e", "#26242e", "#1a1820")); c.box(8, b - 24, 23, b - 22, IRON[3]); c.ell(15.5, b - 23, 6, 2, GRN); c.line(8, b - 3, 23, b - 6, WOOD[2], 3); op("caldron", c, fire=[12, -6])
# ---- brincar
c = cv(2, 74); b = c.b; [pil(c, x, b - 56, b - 18, WOOD) for x in (6, 22)]; [c.box(6, y, 24, y + 1, WOOD[1]) for y in range(int(b) - 50, int(b) - 20, 7)]; bk(c, 4, 26, b - 52, 3, 9, WOOD); [pil(c, x, b - 72, b - 58, RED, 2) for x in (4, 24)]; c.box(4, b - 73, 26, b - 71, RED[1]); c.poly([(24, b - 62), (36, b - 58), (52, b - 6), (52, b), (38, b), (24, b - 50)], TN[1]); c.poly([(27, b - 60), (34, b - 57), (49, b - 5), (41, b - 3)], TN[0]); c.line(24, b - 50, 38, b, TN[3], 2); op("slide", c, 2, 2)
c = cv(3, 34); b = c.b; c.poly([(40, b - 14), (48, b), (32, b)], IRON[1]); c.line(6, b - 6, 74, b - 20, TN[1], 5); c.line(6, b - 8, 74, b - 22, TN[0]); [(c.box(x, y - 9, x + 1, y, IRON[1]), c.box(x - 2, y - 10, x + 3, y - 9, RED[1])) for x, y in ((14, b - 9), (65, b - 20))]; op("seesaw", c, 3, 1)
oflat("sandbox", 2, 2, lambda c, x, y: (c.box(1, 2, 46, 45, WOOD[2]), c.box(1, 2, 46, 3, WOOD[0]), c.idx((x > 4) & (x < 43) & (y > 5) & (y < 42), 1 + (noise(48, 48, 3, 4) > .6), P("#fff0c4", "#f6dfa4", "#e8cc8c")), c.box(1, 43, 46, 45, WOOD[3]), c.ell(15, 24, 6, 5, P("#fff0c4", "#f6dfa4", "#e8cc8c", "#ccaa6c", "#a88850")), c.box(12, 16, 17, 20, OCHRE[1]), c.box(30, 14, 36, 21, TN[1]), c.box(30, 14, 36, 15, TN[0]), c.line(28, 34, 38, 30, RED[1], 2)))
c = cv(2, 46); b = c.b; [c.line(28 + 22 * math.cos(a), b - 2 - 34 * abs(math.sin(a)), 28 + 22 * math.cos(a + .52), b - 2 - 34 * abs(math.sin(a + .52)), TN[1], 2) for a in np.arange(0, 3.1, .52)]; [c.line(28, b - 37, x, b - 2, k, 2) for x, k in ((14, RED[1]), (28, GOLD[1]), (42, BLUE[1]))]; [c.line(x, y, x2, y, LEAF[1], 2) for x, x2, y in ((10, 46, b - 18), (17, 39, b - 30))]; op("climber", c, 2, 1)
ob("hoopost", lambda c, b: (pil(c, 14, b - 64, b, IRON), c.box(4, b - 78, 27, b - 60, WT[0]), c.box(4, b - 78, 27, b - 77, WT[2]), c.box(11, b - 72, 20, b - 65, RED[1]), c.box(12, b - 71, 19, b - 66, WT[0]), c.box(9, b - 61, 22, b - 59, ORG[1]), [c.line(9 + i * 3, b - 58, 11 + i * 2, b - 48, WT[2]) for i in range(5)]), 84)
c = cv(3, 46); b = c.b; [c.line(x, b - 40, x2, b - 26, WT[2]) for x, x2 in ((8, 14), (72, 66))]; [c.line(8 + i * 5, b - 38, 14 + i * 4, b - 12, WT[2]) for i in range(14)]; [c.line(10, b - 34 + i * 6, 70, b - 34 + i * 6, WT[2]) for i in range(4)]; [pil(c, x, b - 42, b, WT) for x in (5, 72)]; c.box(5, b - 43, 74, b - 40, WT[0]); c.ell(40, b - 4, 4, 4, WT); c.dot(40, b - 4, "#28242c"); op("goal", c, 3, 1)
ob("target", lambda c, b: ([c.line(15, b - 34, x, b, WOOD[2], 3) for x in (6, 25)], [c.ell(15.5, b - 24, r, r, flat5(k)) for r, k in ((13, "#f4e8c8"), (10, "#d8352f"), (7, "#f4e8c8"), (4, "#d8352f"), (1.6, "#ffd45c"))], c.line(18, b - 26, 26, b - 34, WOOD[1]), c.line(24, b - 35, 28, b - 33, WT[0], 2)), 44)
ob("kite", lambda c, b: (pil(c, 6, b - 20, b, WOOD, 2), c.line(7, b - 20, 18, b - 44, WT[2]), c.poly([(20, b - 70), (29, b - 56), (18, b - 42), (10, b - 58)], TN[1]), c.poly([(20, b - 70), (29, b - 56), (18, b - 42)], TN[2]), c.line(20, b - 70, 18, b - 42, TN[0]), [c.box(x, y, x + 3, y + 2, k) for x, y, k in ((15, b - 38, "#ffd45c"), (18, b - 33, "#ff7a8c"), (14, b - 28, "#54d4f0"))]), 74)
# ---- água
def poolk(c, x, y, n=2):
    R_ = n * 12; e = ((x - R_ + .5) / (R_ - .5)) ** 2 + ((y - R_ + .5) / (R_ - 2.5)) ** 2; k = 1 - 3.6 / R_; k2 = 1 - 5.2 / R_; c.put(e < 1, TN[1]); c.put((e < 1) & (y > R_ * 1.45), TN[2]); c.put(e < k * k, TN[3]); c.idx(e < k2 * k2, 1 + (noise(c.h, c.w, 5, 4) > .55), WTR); rr = random.Random(n)
    for i in range(n * n): a, q = rr.uniform(0, 6.2), rr.uniform(0, .75); X, Y = R_ + math.cos(a) * q * R_, R_ + math.sin(a) * q * R_ * .9; c.box(X - 3, Y, X + 3, Y, WTR[0])
    if n == 2: c.ell(32, 30, 4, 3, GOLD); c.ell(29, 27, 2.4, 2.4, GOLD); c.dot(28, 27, "#181a24")
    c.put((e < .98) & (e > k * k) & (np.floor(np.arctan2(y - R_, x - R_) * 5) % 2 == 0), TN[0])
oflat("kidpool", 2, 2, poolk); oflat("kidpool1", 3, 3, lambda c, x, y: poolk(c, x, y, 3)); oflat("kidpool2", 4, 4, lambda c, x, y: poolk(c, x, y, 4))
def boia(k):
    c = cv(1, 30); b = c.b; c.ell(15.5, b - 9, 14, 9, TN); [c.poly([(15.5 + math.cos(a) * 14, b - 9 + math.sin(a) * 9), (15.5 + math.cos(a + .5) * 14, b - 9 + math.sin(a + .5) * 9), (15.5 + math.cos(a + .5) * 7, b - 10 + math.sin(a + .5) * 4), (15.5 + math.cos(a) * 7, b - 10 + math.sin(a) * 4)], WT[1 + (math.sin(a) > 0)]) for a in (0.1, 1.67, 3.24, 4.81)]; c.ell(15.5, b - 10, 6.6, 3.8, [WTR[3], WTR[2], WTR[2], WTR[2], WTR[1]]); return c
op("boia", boia(0), sh=0)
def patob(): c = cv(2, 54); b = c.b; c.ell(28, b - 9, 24, 10, GOLD); c.ell(28, b - 11, 13, 4.6, [WTR[3], WTR[2], WTR[2], WTR[2], WTR[1]]); c.line(8, b - 14, 9, b - 30, GOLD[1], 8); c.ell(11, b - 36, 9, 8, GOLD); c.poly([(1, b - 37), (6, b - 38), (6, b - 33), (0, b - 34)], ORG[1]); c.box(9, b - 39, 10, b - 37, "#181a24"); c.dot(9, b - 39, "#ffffff"); c.poly([(48, b - 14), (55, b - 22), (52, b - 8)], GOLD[2]); return c
op("patoboia", patob(), 2, 1, sh=0)
def colch(): c = cv(2, 34); b = c.b; c.box(3, b - 18, 53, b - 2, TN[1]); [c.box(x, b - 18, x + 4, b - 2, WT[1]) for x in range(12, 50, 10)]; [c.box(x, b - 18, x, b - 2, TN[3]) for x in range(8, 53, 5)]; c.box(3, b - 18, 53, b - 18, TN[0]); c.box(3, b - 3, 53, b - 2, TN[3]); c.box(3, b - 21, 12, b - 3, TN[2]); c.box(3, b - 21, 12, b - 20, TN[0]); return c
op("colchao", colch(), 2, 1, sh=0)
def tramp(): c = cv(1, 74); b = c.b; [pil(c, x, b - 26, b - 20, IRON, 2) for x in (5, 24)]; bk(c, 5, 26, b - 2, 14, 5, STONE); bk(c, 8, 23, b - 14, 3, 48, WT); [c.box(8, y, 23, y, TN[2]) for y in range(int(b) - 58, int(b) - 20, 5)]; [(c.line(x, b - 20, x, b - 40, IRON[0], 2), c.line(x, b - 40, x, b - 54, IRON[1], 2)) for x in (6, 25)]; return c
op("trampolim", tramp(), 1, 2)
def salva(): c = cv(1, 74); b = c.b; [c.line(x, b, x2, b - 40, WT[1], 3) for x, x2 in ((4, 8), (27, 23))]; [c.box(5, y, 26, y + 2, WT[2]) for y in (b - 10, b - 20, b - 30)]; bk(c, 5, 26, b - 38, 4, 7, WT); c.box(6, b - 66, 25, b - 48, TN[1]); c.box(6, b - 66, 25, b - 65, TN[0]); c.box(23, b - 66, 25, b - 48, TN[2]); c.box(14, b - 62, 17, b - 53, WT[0]); c.box(11, b - 59, 20, b - 56, WT[0]); return c
op("salvavidas", salva())
def tobo():
    c = cv(3, 108); b = c.b; [pil(c, x, b - 80, b - 4, IRON, 3) for x in (6, 24)]; [c.box(6, y, 26, y + 1, IRON[0]) for y in range(int(b) - 74, int(b) - 6, 8)]; bk(c, 4, 28, b - 76, 4, 10, TN); [pil(c, x, b - 102, b - 86, IRON, 2) for x in (5, 26)]; c.box(5, b - 103, 27, b - 101, TN[0])
    P_ = [(26, b - 84), (44, b - 76), (62, b - 62), (66, b - 46), (54, b - 34), (46, b - 24), (52, b - 10), (66, b - 5)]
    for w, r in ((17, OUTW), (15, TN[1]), (9, TN[2]), (5, WTR[1])):
        for (x, y), (x2, y2) in zip(P_, P_[1:]):
            n = 24
            for i in range(n + 1): X, Y = x + (x2 - x) * i / n, y + (y2 - y) * i / n; c.ell(X, Y, w / 2, w / 2 * .72, flat5(r) if isinstance(r, str) else [r] * 5)
    [pil(c, 60, b - 40, b, IRON, 3)]; return c
op("toboagua", tobo(), 3, 2)
def fonte2(): c = cv(2, 66); b = c.b; c.ell(28, b - 12, 25, 13, STONE); c.box(3, b - 14, 53, b - 11, STONE[2]); c.ell(28, b - 16, 21, 9, WTR); c.box(25, b - 40, 31, b - 16, STONE[1]); c.box(30, b - 40, 31, b - 16, STONE[3]); c.ell(28, b - 41, 13, 5, STONE); c.ell(28, b - 42, 10, 3, WTR); c.box(26, b - 54, 30, b - 43, STONE[1]); c.ell(28, b - 56, 4, 4, STONE); return c
op("fountain", fonte2(), 2, 2)
ob("pump", lambda c, b: (bk(c, 6, 25, b, 6, 6, STONE), pil(c, 12, b - 38, b - 9, TN, 7), c.box(10, b - 40, 20, b - 37, TN[0]), c.line(19, b - 30, 26, b - 28, TN[1], 3), c.box(25, b - 28, 27, b - 23, TN[2]), c.line(15, b - 40, 5, b - 48, IRON[1], 2), c.box(20, b - 8, 28, b, WOOD[1]), c.box(21, b - 8, 27, b - 7, WTR[1])), 52)
def casc(): 
    c = cv(3, 84); b = c.b; r1, r2, r3 = rock(66, 46, 8), rock(48, 40, 5), rock(30, 24, 2); c.over(r1, 4, b - 74); c.over(r2, 26, b - 76); c.ell(40, b - 12, 34, 12, STONE); c.ell(40, b - 14, 29, 8, WTR); c.poly([(30, b - 62), (48, b - 62), (52, b - 16), (28, b - 16)], WTR[2]); [c.line(x, b - 62, x + d, b - 16, WTR[k], w) for x, d, k, w in ((33, -2, 0, 2), (38, 0, 1, 1), (43, 2, 0, 2), (47, 3, 1, 1))]; c.ell(40, b - 63, 10, 3, WTR); [c.ell(x, b - 16, 4, 2.4, WT) for x in (30, 38, 47)]; [c.ell(x, y, 5, 4, LEAF) for x, y in ((9, b - 12), (70, b - 14), (14, b - 60))]; return c
op("cascade", casc(), 3, 2)
ob("waterbarrel", lambda c, b: (c.over(barrel(), 3, b - 29), c.ell(14.5, b - 24, 8, 3, WTR), c.ell(12, b - 25, 3, 1.6, LEAF), c.dot(12, b - 26, "#ff9ec4")), 34)
# ---- luz
ob("torch", lambda c, b: (c.line(15, b, 15, b - 34, WOOD[2], 4), c.box(11, b - 40, 20, b - 34, IRON[2]), c.box(11, b - 40, 20, b - 39, IRON[0])), 58, fire=[12, -38])
ob("stonelamp", lambda c, b: (bk(c, 6, 25, b, 5, 5, STONE), pil(c, 12, b - 24, b - 8, STONE, 7), bk(c, 7, 24, b - 23, 4, 4, STONE), c.box(9, b - 42, 22, b - 31, STONE[1]), c.box(11, b - 40, 20, b - 32, "#fff0a8"), c.box(15, b - 40, 16, b - 32, STONE[3]), c.poly([(3, b - 41), (28, b - 41), (21, b - 50), (10, b - 50)], STONE[2]), c.box(3, b - 42, 28, b - 41, STONE[0]), c.ell(15.5, b - 52, 3, 3, STONE)), 58, lamp=[12, -36])
def slight():
    c = cv(4, 76); b = c.b; [pil(c, x, b - 66, b, WOOD, 4) for x in (4, 95)]; f = lambda x, s: b - 64 + s * (1 - ((x - 51.5) / 46) ** 2)
    for s, o in ((16, 0), (8, 5)):
        for x in range(8, 96): c.dot(x, f(x, s), "#3a4a34")
        for i, x in enumerate(range(12 + o, 94, 11)): c.box(x - 1, f(x, s) + 1, x + 1, f(x, s) + 5, ("#ffe48a", "#ff9ec4", "#8ef0c8", "#a8c8ff")[i % 4]); c.dot(x, f(x, s) + 2, "#ffffff")
    return c
op("stringlights", slight(), 4, 1, sh=0, lamp=[48, -50])
ob("lamppost2", lambda c, b: (bk(c, 9, 22, b, 6, 4, IRON), pil(c, 14, b - 60, b - 6, IRON), c.line(5, b - 54, 26, b - 54, IRON[1], 2), [(c.ell(x, b - 60, 5, 6, P("#fffbe0", "#fff0a8", "#ffd86a", "#e8a83c", "#a8742c")), c.box(x - 3, b - 54, x + 3, b - 53, IRON[2]), c.box(x - 2, b - 67, x + 2, b - 66, IRON[1])) for x in (6, 25)], c.ell(15.5, b - 66, 5, 6, P("#fffbe0", "#fff0a8", "#ffd86a", "#e8a83c", "#a8742c"))), 78, lamp=[12, -60])
ob("jarlights", lambda c, b: [(c.box(x, b - h, x + 7, b, GLS[2]), c.box(x, b - h, x + 7, b - h + 1, IRON[1]), c.box(x + 1, b - h + 3, x + 1, b - 2, GLS[0]), c.ell(x + 3.5, b - 4, 2.4, 3, P("#fffbe0", "#fff0a8", "#ffd86a", "#e8a83c", "#a8742c"))) for x, h in ((3, 12), (12, 16), (21, 11))], 24, lamp=[12, -8])
# ---- enfeites
ob("flamingo", lambda c, b: (c.line(14, b, 14, b - 16, "#d8506c", 2), c.line(18, b, 17, b - 16, "#d8506c", 2), c.ell(16, b - 22, 10, 7, PINK), c.line(9, b - 24, 7, b - 38, PINK[1], 3), c.line(7, b - 38, 12, b - 43, PINK[1], 3), c.ell(13, b - 42, 4, 3.4, PINK), c.box(16, b - 41, 19, b - 40, "#28242c"), c.dot(13, b - 43, "#28242c")), 50)
ob("totem", lambda c, b: [(bk(c, 6, 25, b - i * 18, 15, 3, r), c.box(9, b - 11 - i * 18, 12, b - 8 - i * 18, WT[0]), c.box(19, b - 11 - i * 18, 22, b - 8 - i * 18, WT[0]), c.dot(11, b - 9 - i * 18, "#181a24"), c.dot(20, b - 9 - i * 18, "#181a24"), c.box(11, b - 5 - i * 18, 20, b - 3 - i * 18, r[4])) for i, r in enumerate((RED, TN, OCHRE))] + [c.poly([(6, b - 50), (0, b - 58), (0, b - 44), (6, b - 40)], OCHRE[2]), c.poly([(25, b - 50), (31, b - 58), (31, b - 44), (25, b - 40)], OCHRE[3])], 64)
ob("stoneface", lambda c, b: (c.box(6, b - 44, 25, b, STONE[2]), c.box(6, b - 44, 9, b, STONE[1]), c.box(22, b - 44, 25, b, STONE[3]), c.box(5, b - 48, 26, b - 40, STONE[1]), c.box(8, b - 34, 13, b - 30, STONE[4]), c.box(18, b - 34, 23, b - 30, STONE[4]), c.box(14, b - 34, 17, b - 16, STONE[0]), c.box(17, b - 34, 17, b - 16, STONE[3]), c.box(10, b - 10, 21, b - 8, STONE[4]), rnds(c, 10, 6, 24, b - 48, b - 42, LEAF[1:3], 4)), 52)
ob("sundial", lambda c, b: (bk(c, 7, 24, b, 5, 5, STONE), pil(c, 12, b - 20, b - 8, STONE, 7), c.ell(15.5, b - 22, 13, 7, STONE), c.ell(15.5, b - 23, 10, 5, OCHRE), c.poly([(14, b - 22), (21, b - 24), (14, b - 34)], GOLD[2])), 38)
ob("pinwheel", lambda c, b: (c.line(15, b, 15, b - 30, WT[1], 2), c.box(11, b - 2, 20, b, LEAF[2])), 50)
ob("signpost", lambda c, b: (pil(c, 14, b - 50, b, WOOD, 4), [(c.poly([(x0, y), (x1, y), (x1 + s * 5, y + 4), (x1, y + 9), (x0, y + 9)], r[1]), c.line(x0, y, x1, y, r[0]), c.line(min(x0, x1) + 4, y + 4, max(x0, x1) - 3, y + 4, r[4])) for x0, x1, s, y, r in ((6, 23, 1, b - 47, TN), (25, 9, -1, b - 35, WOOD), (8, 22, 1, b - 23, TN))]), 56)
ob("flagpole", lambda c, b: (bk(c, 9, 22, b, 4, 4, STONE), pil(c, 14, b - 82, b - 5, WT, 2), c.ell(15, b - 84, 2.6, 2.6, GOLD)), 90)
ob("birdhouse", lambda c, b: (pil(c, 14, b - 30, b, WOOD), c.box(6, b - 46, 25, b - 30, TN[1]), c.box(23, b - 46, 25, b - 30, TN[3]), c.ell(15.5, b - 39, 4, 4, flat5("#2c1b18")), c.box(14, b - 34, 17, b - 33, WOOD[0]), c.poly([(3, b - 45), (15, b - 57), (28, b - 45)], WOOD[2]), c.line(3, b - 45, 15, b - 57, WOOD[0], 2)), 62)
def wishw(): c = cv(2, 70); b = c.b; c.ell(28, b - 8, 21, 9, STONE); c.idx((np.abs(c.xx - 28) < 21) & (c.yy > b - 20) & (c.yy < b - 6), blocks(9, 7, 3, 1)(c.xx, c.yy, 0, 0), STONE); c.ell(28, b - 20, 21, 8, STONE); c.ell(28, b - 20, 16, 5.4, WTR); [pil(c, x, b - 52, b - 18, WOOD) for x in (8, 45)]; c.box(8, b - 42, 47, b - 40, WOOD[1]); c.line(28, b - 40, 28, b - 30, OCHRE[1]); c.box(24, b - 30, 32, b - 23, WOOD[1]); c.poly([(2, b - 48), (54, b - 48), (44, b - 66), (12, b - 66)], TN[1]); [c.line(x, b - 64, x - 3, b - 49, TN[2]) for x in range(14, 46, 7)]; c.box(2, b - 49, 54, b - 47, TN[3]); c.box(12, b - 66, 44, b - 65, TN[0]); return c
op("wishwell", wishw(), 2, 1)
c = cv(2, 44); b = c.b; c.line(34, b - 14, 53, b - 20, WOOD[2], 3); c.poly([(6, b - 24), (40, b - 24), (34, b - 8), (12, b - 8)], TN[1]); c.poly([(6, b - 24), (40, b - 24), (39, b - 20), (7, b - 20)], TN[0]); c.ell(12, b - 5, 6, 6, IRON); c.ell(12, b - 5, 3, 3, WT); c.box(34, b - 9, 36, b, WOOD[3]); rnds(c, 60, 7, 37, b - 36, b - 24, LEAF[1:4], 3, 2); rnds(c, 16, 8, 36, b - 38, b - 27, FLW, 8, 2); op("wheelbarrow", c, 2, 1)
c = cv(2, 40); b = c.b; [c.ell(8 + i * 10 + (j % 2) * 5, b - 6 - j * 9, 5.4, 5.4, [WOOD[3]] * 5) or c.ell(8 + i * 10 + (j % 2) * 5, b - 6 - j * 9, 4, 4, P("#f0d4a0", "#e4c088", "#d4a870", "#c09058", "#a87848")) or c.ell(8 + i * 10 + (j % 2) * 5, b - 6 - j * 9, 1.6, 1.6, [WOOD[1]] * 5) for j in range(4) for i in range(5 - (j + 1) // 2 - j % 2 * 0) if 8 + i * 10 + (j % 2) * 5 < 53]; op("firewood", c, 2, 1)
c = cv(2, 48); b = c.b; [c.over(q, x, y) for q, x, y in ((crate(), 1, b - 33), (crate(), 26, b - 33), (crate(), 13, b - 51))]; op("cratepile", c, 2, 1)
ob("pumpkins", lambda c, b: ([(c.ell(x, y, r, r * .8, ORG), c.line(x - r * .4, y - r * .6, x - r * .4, y + r * .6, ORG[3]), c.line(x + r * .4, y - r * .6, x + r * .4, y + r * .6, ORG[3]), c.box(x - 1, y - r * .8 - 3, x + 1, y - r * .8 + 1, LEAF[3])) for x, y, r in ((22, b - 12, 7), (10, b - 7, 9), (24, b - 4, 5))],), 28)
ob("snowman", lambda c, b: (c.ell(15.5, b - 10, 12, 11, SNOW), c.ell(15.5, b - 27, 9, 9, SNOW), c.ell(15.5, b - 41, 7, 7, SNOW), c.box(9, b - 36, 22, b - 33, TN[1]), c.box(19, b - 34, 22, b - 25, TN[2]), c.dot(13, b - 42, "#181a24"), c.dot(18, b - 42, "#181a24"), c.poly([(15, b - 41), (22, b - 39), (15, b - 38)], ORG[1]), c.box(9, b - 49, 22, b - 47, "#28242c"), c.box(11, b - 57, 20, b - 48, "#34323e"), c.line(7, b - 28, 0, b - 36, WOOD[3]), c.line(24, b - 28, 30, b - 36, WOOD[3]), [c.dot(15, y, "#181a24") for y in (b - 30, b - 25)]), 62)
S["o_rocks"] = dict(S["rock1"]); S["o_boulder"] = dict(S["rock2"])
c = cv(2, 66); c.over(crystal(48, 56, 9, TN, 7, bed=STONE), 0, c.b - 66); op("bigcrystal", c, 2, 1, light="a")
ob("wagonwheel", lambda c, b: (c.ell(15.5, b - 15, 14, 15, WOOD), c.ell(15.5, b - 15, 10, 11, [(0, 0, 0)] * 5), c.put((((c.xx - 15.5) / 10) ** 2 + ((c.yy - b + 15) / 11) ** 2 < 1), "#000000", 0), [c.line(15 - 12 * math.cos(a), b - 15 - 13 * math.sin(a), 15 + 12 * math.cos(a), b - 15 + 13 * math.sin(a), WOOD[2], 2) for a in np.arange(0, 3.1, .785)], c.ell(15.5, b - 15, 3.4, 3.4, IRON), rnds(c, 14, 3, 26, b - 6, b - 1, LEAF[1:3] + ["#ff9ec4"], 6, 2)), 36)
ob("mailboxes", lambda c, b: (c.box(3, b - 24, 28, b - 21, WOOD[1]), pil(c, 14, b - 21, b, WOOD, 4), [(c.box(x, b - 36, x + 10, b - 24, r[1]), c.box(x, b - 36, x + 10, b - 35, r[0]), c.box(x + 2, b - 30, x + 8, b - 29, r[4]), c.box(x + 10, b - 38, x + 11, b - 32, RED[1])) for x, r in ((3, TN), (17, BLUE))]), 42)
ob("wmill", lambda c, b: ([c.line(15, b - 56, x, b, WOOD[2], 2) for x in (5, 26)], [c.line(15 - i * 2.4, b - 44 + i * 11, 16 + i * 2.6, b - 44 + i * 11, WOOD[1]) for i in range(4)], c.box(12, b - 60, 20, b - 54, IRON[2])), 82)
# ---- plantas
def fbed(c, b, w): bk(c, 3, w, b, 9, 3, WOOD); rnds(c, w * 2, 4, w - 3, b - 20, b - 11, LEAF[1:4], 5, 2); rr = random.Random(9); [(c.box(x, y, x + 2, y + 2, TN[1]), c.dot(x, y, TN[0]), c.dot(x + 1, y + 1, GOLD[1])) for x, y in [(rr.randrange(5, w - 5), b - 21 + rr.randrange(0, 9)) for _ in range(w // 3)]]
c = cv(2, 32); fbed(c, c.b, 53); op("flowerbed", c, 2, 1)
ob("topball", lambda c, b: (c.poly([(7, b - 11), (24, b - 11), (22, b), (9, b)], TN[1]), c.box(6, b - 13, 25, b - 10, TN[0]), c.box(14, b - 24, 16, b - 12, WOOD[2]), c.over(bush(26, 26, 7, LEAF), 0, b - 48)), 52)
ob("topspiral", lambda c, b: (c.poly([(7, b - 11), (24, b - 11), (22, b), (9, b)], TN[1]), c.box(6, b - 13, 25, b - 10, TN[0]), [c.ell(15.5 + (1 if i % 2 else -1) * (4 - i * .5), b - 17 - i * 8, 10 - i * 1.4, 5.4, LEAF) for i in range(6)]), 66)
ob("lavender", lambda c, b: [(c.line(x, b - 1, x + d, b - h, LEAF[2]), [c.box(x + d - 1, b - h + q, x + d + 1, b - h + q + 1, VIO[2 if q % 4 else 1]) for q in range(-8, 3, 2)]) for x, d, h in ((6, -3, 18), (10, -1, 23), (14, 0, 26), (18, 1, 24), (22, 2, 20), (12, -2, 15), (20, 3, 14))], 40)
ob("bamboogrove", lambda c, b: [(c.box(x, b - h, x + 3, b, LEAF[1]), c.box(x, b - h, x, b, LEAF[0]), c.box(x + 3, b - h, x + 3, b, LEAF[3]), [c.box(x, y, x + 3, y, LEAF[4]) for y in range(int(b - h) + 8, int(b), 11)], c.line(x + 3, b - h + 10, x + 11, b - h + 4, LEAF[2], 2), c.line(x, b - h + 20, x - 7, b - h + 15, LEAF[2], 2)) for x, h in ((5, 66), (12, 80), (19, 72), (24, 58))], 86)
ob("bigcactus", lambda c, b: (lambda r: (c.ell(15.5, b - 26, 7, 27, r), c.ell(4, b - 30, 4, 10, r), c.box(5, b - 24, 10, b - 20, r[2]), c.ell(27, b - 38, 4, 10, r), c.box(21, b - 31, 26, b - 27, r[2]), [c.line(x, b - 48, x, b - 4, r[3]) for x in (12, 16, 20)], c.ell(15.5, b - 53, 4, 3, PINK)))(P("#a8e08c", "#6cbc64", "#3f8f52", "#2a6c46", "#1c4c38")), 60)
c = cv(2, 62); b = c.b; [(c.box(x - w * .28, b - h, x + w * .28, b - o, WT[1]), c.box(x + w * .12, b - h, x + w * .28, b - o, WT[3]), c.ell(x, b - h, w, w * .62, TN), c.put((((c.xx - x) / w) ** 2 + ((c.yy - b + h) / (w * .62)) ** 2 < 1) & (c.yy > b - h + w * .3), WT[2]), [c.ell(x + q * w, b - h - z * w, w * .16, w * .12, WT) for q, z in ((-.5, .1), (.1, .34), (.55, .05))]) for x, h, w, o in ((36, 38, 18, 0), (14, 22, 12, 0), (46, 14, 8, 0))]; op("giantmush", c, 2, 1)
ob("vinepost", lambda c, b: (pil(c, 14, b - 44, b, WOOD, 4), c.box(3, b - 40, 28, b - 38, WOOD[1]), c.box(3, b - 26, 28, b - 24, WOOD[1]), rnds(c, 46, 3, 26, b - 46, b - 14, LEAF[1:4], 7, 2), [c.ell(x + (i % 2) * 3, y + i * 2.4, 2.2, 2.2, VIO) for x, y in ((6, b - 35), (21, b - 34), (13, b - 21)) for i in range(4)]), 50)
ob("waterlily", lambda c, b: (c.ell(15.5, b - 7, 13, 8, STONE), c.ell(15.5, b - 9, 10, 5, WTR), c.ell(11, b - 9, 4, 2, LEAF), c.ell(20, b - 11, 3, 1.6, LEAF), c.ell(18, b - 10, 3, 2.4, PINK), c.dot(18, b - 11, "#ffd45c")), 20)
# ---- árvores (adultas, no tamanho)
def trg(n, c, w=2): reg("o_t" + n, c, w, 1)
trg("cerejeira", tree(70, 80, 14, PINK)); trg("ipe", tree(64, 82, 15, P("#fff6a8", "#ffe04c", "#f4bc2c", "#cc8c20", "#8c5c1c", "#4c3414"))); trg("bordo", tree(64, 76, 16, P("#ff9a6c", "#f0603c", "#cc3c34", "#982c34", "#641f30", "#34121c"))); trg("roxa", tree(62, 78, 17, P("#e8c8ff", "#c490f0", "#9a62d4", "#7044a4", "#4a3074", "#28183f")))
trg("jacaranda", tree(72, 78, 18, P("#d4dcff", "#a4b0f8", "#7c84e0", "#585cb8", "#3c3c84", "#20204c"))); trg("macieira", tree(60, 72, 19, LEAF, WOOD, P("#ff9a80", "#e0403c", "#962430"))); trg("limoeiro", tree(58, 70, 20, P("#d4ec84", "#a6d060", "#76ae4a", "#4e8640", "#345e38", "#1c3828"), WOOD, P("#fff6a8", "#ffe04c", "#d8a82c"))); trg("carvalho", tree(88, 92, 21, P("#a8d468", "#78b04c", "#548c40", "#386c38", "#264c30", "#14281e")), 2)
trg("betula", tree(52, 82, 22, P("#e4f49c", "#bce06c", "#94c44c", "#6c9c40", "#4c7438", "#28402a"), P("#ffffff", "#f0ece4", "#dcd4cc", "#a49c98", "#5c5458", "#34303c"))); trg("natal", pine(56, 96, 23, PINE), 1); trg("azul", pine(46, 84, 24, P("#c8f0f4", "#8cc8d8", "#5c9cb8", "#40748f", "#2c5068", "#182c3c")), 1); trg("neve", pine(48, 88, 25, FPINE, .8), 1)
def willow():
    c = tree(72, 78, 26, P("#dcf094", "#b0d468", "#88b850", "#609044", "#40683a", "#223a24")); b = c.h - 5; rr = random.Random(3); r = P("#dcf094", "#b0d468", "#88b850", "#609044", "#40683a")
    q = C(c.w, c.h)
    for i, x in enumerate(range(4, c.w - 6, 4)):
        e = 1 - abs(x - c.w / 2) / (c.w / 2); y0 = b - 48 - e * 10 + i % 3 * 3; L = 26 + (i * 7) % 12 - (16 if abs(x - c.w / 2) < 10 else 0); k = 1 + (x > c.w * .6) + (i % 3 == 0)
        for y in range(int(y0), int(y0 + L)): q.box(x, y, x + 3 - (y > y0 + L - 5), y, r[min(4, k + (y % 5 == 4) + (y > y0 + L * .7))])
        q.box(x, y0, x, y0 + L - 6, r[max(0, k - 1)])
    q.ring("#223a24"); q.a[:int(b - 58)] = 0; c.over(q); return c
trg("salgueiro", willow())
def cypr(): c = C(34, 96); b = 92; c.box(14, b - 8, 19, b, WOOD[2]); t = np.clip((c.yy - 4) / 80., 0, 1); m = (np.abs(c.xx - 16.5) < 12 * np.sin(np.clip(t * 1.9, 0, math.pi * .62)) ** .8 * np.sqrt(np.clip((b - 5 - c.yy) / 12., 0, 1))) & (c.yy > 4) & (c.yy < b - 5); c.idx(m, np.clip(np.round(1.4 + (c.xx - 16.5) / 8 + (noise(c.h, c.w, 2.4, 6) - .5) * 2.6), 0, 4), PINE); c.ring(PINE[5]); c.eshadow(18, b + 1, 12, 4, 80); return c
trg("cipreste", cypr(), 1)
def palmt(): 
    c = C(96, 100); b = 94; pts = [(44 + 7 * math.sin(i / 14.), b - i) for i in range(62)]; [c.box(x - 3 + i * .02, y, x + 3 - i * .02, y, WOOD[1 + (i % 7 < 2) + (0)]) or c.dot(x + 3 - i * .02, y, WOOD[3]) for i, (x, y) in enumerate(pts)]; X, Y = pts[-1]
    for a, L, k in ((3.5, 32, 3), (-.35, 32, 3), (3.0, 34, 2), (.15, 34, 2), (4.0, 28, 1), (-.9, 28, 1), (4.6, 24, 0)):
        for i in range(30): t = i / 30; x = X + math.cos(a) * L * t; y = Y + math.sin(a) * L * t * .8 + t * t * 16 - 2; w = 5 * math.sin(min(1, t * 1.3 + .15) * math.pi * .8) + 1; c.box(x, y - 1, x + 1, y + w, LEAF[k]); c.box(x, y - 1, x + 1, y - 1, LEAF[max(0, k - 1)])
    [c.ell(X + d, Y + 3, 3, 3, WOOD) for d in (-3, 3)]; c.ring(LEAF[5]); c.eshadow(46, b + 1, 16, 4, 80); return c
trg("palmeira", palmt(), 1); trg("seca", dead(80, 76, 9, False, WOOD), 1)
# ---- cercas e muros: _h de frente, _v de lado (encostam uns nos outros)
def fen(n, h, v, ay=30): [reg("o_" + n + s, q, 1, 1, 0, ay) for s, q in (("", h), ("_v", v))]
def picket(v):
    c = CC(24, 34); b = 30
    if v: c.box(10, b - 32, 13, b, WT[1]); c.box(13, b - 32, 13, b, WT[3]); [c.poly([(9, y), (12, y - 3), (15, y), (15, y + 3), (9, y + 3)], WT[0]) for y in (b - 22, b - 10)]; return c
    c.box(0, b - 13, 23, b - 11, WT[2]); c.box(0, b - 6, 23, b - 4, WT[2]); [(c.box(x, b - 17, x + 4, b, WT[1]), c.poly([(x, b - 17), (x + 2, b - 20), (x + 4, b - 17)], WT[0]), c.box(x + 4, b - 16, x + 4, b, WT[3])) for x in (1, 7, 13, 19)]; return c
fen("picket", picket(0), picket(1))
def wallst(v, r=STONE, tex=None): c = CC(24, 42); b = 38; t = tex or blocks(12, 7, 5, 1); (c.idx((c.xx >= (6 if v else 0)) & (c.xx <= (17 if v else 23)) & (c.yy >= b - 13) & (c.yy <= b), t(c.xx, c.yy, 0, 0) + 1, r), c.idx((c.xx >= (6 if v else 0)) & (c.xx <= (17 if v else 23)) & (c.yy >= b - (36 if v else 22)) & (c.yy < b - 13), t(c.xx, c.yy, 0, 0), [r[0]] + r[:5])); return c
fen("wall", wallst(0), wallst(1), 38); fen("brickwall", wallst(0, P("#f4a884", "#d87c5c", "#b85c48", "#8c4038", "#64302c", "#3c1c1c")), wallst(1, P("#f4a884", "#d87c5c", "#b85c48", "#8c4038", "#64302c", "#3c1c1c")), 38)
def hedge(v): c = CC(24, 46); b = 42; n = noise(46, 24, 2.2, 5); m = (c.xx >= (4 if v else 0)) & (c.xx <= (19 if v else 23)) & (c.yy <= b) & (c.yy >= b - (39 if v else 28)); c.idx(m, np.clip(np.round(1.2 + (c.yy > b - 15) * 1.2 + (n - .5) * 2.6), 0, 4), LEAF); return c
fen("hedge", hedge(0), hedge(1), 42)
def bamf(v): 
    c = CC(24, 38); b = 34; r = P("#e4ec9c", "#c4d47c", "#a4b85c", "#7c9444", "#5c7434")
    if v: [c.box(x, b - 32, x + 2, b, r[1 + (x > 10)]) for x in (8, 11, 14)]; [c.box(7, y, 17, y + 1, OCHRE[3]) for y in (b - 26, b - 14, b - 4)]; return c
    [(c.box(x, b - 24 + (x % 3), x + 2, b, r[1]), c.box(x + 2, b - 24 + (x % 3), x + 2, b, r[3]), c.box(x, b - 12 + x % 5, x + 2, b - 12 + x % 5, r[4])) for x in range(0, 24, 4)]; [c.box(0, y, 23, y + 1, OCHRE[3]) for y in (b - 19, b - 7)]; return c
fen("bamboofence", bamf(0), bamf(1), 34)
def ropef(v): c = CC(24, 34); b = 30; c.box(9, b - 20, 14, b, WOOD[1]); c.box(14, b - 20, 14, b, WOOD[3]); c.box(8, b - 21, 15, b - 19, OCHRE[1]); [c.box(x, y, x, y + 1, OCHRE[2]) for x, y in ([(x, b - 14 + 4 * (1 - (abs(x - 24 if x > 11 else x) / 12.) ** 2)) for x in range(24) if x < 9 or x > 14] if not v else [(12, y) for y in range(int(b) - 34, int(b) - 20)])]; return c
fen("ropefence", ropef(0), ropef(1))
# ---- pisos: uma textura de 48 x 48 que emenda em si mesma. A borda e os cantos quem faz é o jogo (scripts/pisos-v8.js)
def pn(sc, seed, n=48):   # ruído que se repete sem emenda
    g = np.random.RandomState(seed).rand(n // sc, n // sc); k = n // sc; u = np.arange(n) / sc; i = np.floor(u).astype(int); f = u - i; f = f * f * (3 - 2 * f)
    A = lambda a, b: g[np.ix_((i + a) % k, (i + b) % k)]; fy, fx = f[:, None], f[None, :]; return (A(0, 0) * (1 - fx) + A(0, 1) * fx) * (1 - fy) + (A(1, 0) * (1 - fx) + A(1, 1) * fx) * fy
Q1, Q2, Q3, Q4 = pn(2, 3), pn(4, 5), pn(8, 7), np.random.RandomState(9).rand(48, 48)
def tx(n, l, r): c = CC(48, 48); c.idx(c.xx >= 0, np.clip(np.round(l), 0, len(r) - 1), r); return c
def ptx(n, c): S["pt_" + n] = dict(im=Image.fromarray(c.a), ax=0, ay=48, fw=2, fd=2, flat=1)
YY, XX = np.mgrid[0:48, 0:48]
TER = P("#ecc98c", "#dcb274", "#c89a60", "#a97c4e")
ptx("cterra", tx(0, 1.1 + (Q2 - .5) * 2 + (Q3 - .5) * 1.4 + (Q4 > .94) * 1.4 - (Q4 < .05), TER))
def voro(seed, n, r, gap, line, kx=1.):
    rr = random.Random(seed); pts = []
    for _ in range(4000):
        q = (rr.uniform(0, 48), rr.uniform(0, 48))
        if all(min(abs(q[0] - a), 48 - abs(q[0] - a)) ** 2 + min(abs(q[1] - b), 48 - abs(q[1] - b)) ** 2 > n * n for a, b in pts): pts.append(q)
    dx = lambda a: (XX - a + 24) % 48 - 24; dy = lambda b: (YY - b + 24) % 48 - 24
    d = np.stack([np.hypot(dx(a) * kx, dy(b) * 1.12) for a, b in pts]); so = np.sort(d, 0); i = d.argmin(0); tom = np.array([rr.choice((0, 0, 1, 1, 2)) for _ in pts]); U = np.stack([dx(a) + dy(b) for a, b in pts]); u = np.take_along_axis(U, i[None], 0)[0]
    c = tx(0, .7 + tom[i] * .8 + (u > 4) * .7 - (u < -5) * .8 + (Q4 > .9) * .6, r); c.put(so[1] - so[0] < gap, line); return c
ptx("cpedra", voro(5, 9.5, P("#e8e4dc", "#c8c2ba", "#b0aaa4", "#928c8c"), 1.7, "#5c6a4c"))
def boards(r, h=6, nail="", seed=3):
    c = CC(48, 48); rr = random.Random(seed)
    for k in range(48 // h):
        j = (k * 17 + 5) % 48; t = rr.choice((0, 1, 1, 2)); y = k * h; t2 = rr.choice((0, 1, 1, 2)); w = 22 + (k * 7) % 9; row = (YY >= y) & (YY < y + h); a = ((XX - j) % 48) < w
        c.idx(row, np.clip(np.where(a, t, t2) + ((XX * 1 + k * 5) % 13 < 3) * (YY % h == h // 2) * 1 + (Q4 > .93), 0, 3), r); c.put((YY == y) & row, r[max(0, t - 1)]); c.put(YY == y + h - 1, r[4])
        for e in (j % 48, (j + w) % 48): c.put(row & (XX == e), r[4]); [c.put((YY == y + 2) & (XX == (e + o) % 48), nail or r[4]) for o in (-2, 2)]
    return c
ptx("ctabua", boards(WOOD)); ptx("o_cdeck", boards(P("#a8744c", "#865638", "#6c4430", "#4e3026", "#38221e"), 6, "#d8b088", 8))
def tijol(r, w, h, seed):
    k = YY // h; x = (XX + (k % 2) * (w // 2)) % 48; i = x // w; H_ = np.random.RandomState(seed).rand(48 // h, 48 // w)[k % (48 // h), i % (48 // w)]
    c = tx(0, np.floor(H_ * 2.6) + (Q4 > .93), r); c.put((YY % h == 0) | (x % w == 0), r[4]); c.put((YY % h == 1) & (x % w > 1), r[0]); return c
ptx("ctijolo", tijol(P("#f4a884", "#d87c5c", "#c46a50", "#b05a48", "#8c4038"), 12, 6, 4))
ptx("o_careia", tx(0, 1 + (Q3 - .5) * 2.2 + (Q4 > .95) - (Q4 < .06) + (((YY + np.round(1.6 * np.sin(XX * math.pi / 12))) % 12) == 0) * .8, P("#fff4cc", "#f6dfa4", "#e8cc8c", "#d4b476")))
ptx("o_ccascalho", voro(8, 3.4, P("#f0ece8", "#d4d0cc", "#b4b0b0", "#949094"), .8, "#747074"))
def passos():
    c = CC(48, 48)
    for a, b, u, v in ((7, 7, 5.6, 5), (19, 5, 4, 3.6), (31, 7, 5, 4.6), (42, 6, 4.2, 4.4), (6, 19, 4, 3.8), (17, 17, 5.4, 4.8), (30, 19, 4.4, 4.2), (41, 18, 5, 4.6), (7, 31, 5, 4.6), (19, 30, 4.2, 4), (30, 31, 5.6, 5), (42, 30, 4, 3.8), (6, 42, 4.4, 4), (17, 42, 5.2, 4.6), (30, 43, 4, 3.6), (41, 42, 5.4, 4.8)): c.ell(a, b, u, v, STONE)
    c.ring("#5c7a44"); return c
ptx("o_cpassos", passos())
def lajes(r, cel, line, seed):   # lajes de tamanhos misturados numa grade de 8
    c = CC(48, 48); g = [[0] * 6 for _ in range(6)]; rr = random.Random(seed); n = 0
    for y in range(6):
        for x in range(6):
            if g[y][x]: continue
            w, h = rr.choice(cel)
            if x + w > 6 or any(g[y][q] for q in range(x, x + w)): w = 1
            if y + h > 6: h = 1
            n += 1
            for j in range(h):
                for i in range(w): g[y + j][x + i] = n
            t = rr.choice((0, 1, 1, 2)); X, Y = x * 8, y * 8; c.box(X, Y, X + w * 8 - 1, Y + h * 8 - 1, r[t]); c.box(X, Y, X + w * 8 - 1, Y, line); c.box(X, Y, X, Y + h * 8 - 1, line); c.box(X + 1, Y + 1, X + w * 8 - 1, Y + 1, r[max(0, t - 1)])
    c.put((Q4 > .95) & (c.a[..., 0] != int(line[1:3], 16)), r[3]); return c
ptx("o_chexa", lajes(P("#f0e6d0", "#e0d0ac", "#d0bc94", "#b89f76"), ((2, 2), (2, 1), (1, 2), (1, 1), (2, 2)), "#947c5c", 6))
def marmo():
    c = tx(0, ((XX // 24 + YY // 24) % 2) * .8 + (Q3 - .5) * 1.2, MARB); c.put(np.abs(Q3 - .52) < .018, MARB[2]); c.put((XX % 24 == 0) | (YY % 24 == 0), MARB[3]); c.put((XX % 24 == 1) & (YY % 24 > 0) | (YY % 24 == 1) & (XX % 24 > 0), "#ffffff"); return c
ptx("o_cmarmore", marmo())
def xadr(): c = tx(0, ((XX // 12 + YY // 12) % 2) * 2 + (Q4 > .96) * 1, P("#f6f4ee", "#dcd8d0", "#5a6078", "#6c728a")); c.put(((XX % 12 == 0) | (YY % 12 == 0)) & ((XX // 12 + YY // 12) % 2 == 1), "#484e64"); return c
ptx("o_cxadrez", xadr())
ptx("o_cespinha", tx(0, np.where((XX // 6) % 2 == 0, (XX + YY) % 6, (YY - XX) % 6) // 2 + (XX % 6 == 0) + (Q4 > .95), P("#f4b894", "#dc8c64", "#c07048", "#8c4a30")))
def tapt(): c = tx(0, 2 + (Q4 > .9) * .0, RED); c.put(((XX % 24 - 12) ** 2 + 0 >= 0) & (np.abs(XX % 24 - 12) + np.abs(YY % 24 - 12) == 6), GOLD[1]); c.put(np.abs(XX % 24 - 12) + np.abs(YY % 24 - 12) < 3, RED[1]); c.put((XX + YY) % 4 == 0, None) if False else None; return c
ptx("o_ctapete", tapt())
def flori():
    c = tx(0, 1 + (Q2 - .5) * 2.2 + (Q1 > .8), GRS); rr = random.Random(4)
    for a, b in ((5, 6), (17, 10), (30, 5), (41, 12), (9, 20), (24, 22), (37, 24), (4, 34), (18, 35), (30, 38), (43, 36), (11, 44), (25, 45)): h = rr.choice(("#ffffff", "#ff9ec4", "#b48cff", "#ffe08a")); c.put(np.abs(XX - a) + np.abs(YY - b) < 2, h); c.dot(a, b, "#ffb03c" if h == "#ffe08a" else "#ffd45c")
    return c
ptx("o_cflorida", flori())
ptx("o_cfolhas", tx(0, Q1 * 3.2 + (Q4 - .5) * 1.6 + .3, P("#ffd884", "#f2b04a", "#d9822e", "#b8502c", "#8c4430")))
ptx("o_cneve", tx(0, (Q3 > .56) * 1. + (Q2 > .74) * .8 + (Q4 > .97) * 1, P("#ffffff", "#ecf4fe", "#d8e6f6", "#c0d2ec")))
def agua(f, r, rio=0):   # quatro momentos da água: a rede de luz anda e volta ao começo
    a = f * math.pi / 2; w = np.sin((XX + 3 * math.cos(a)) * math.pi / 12 + 1.7 * np.sin(YY * math.pi / 12 + a)) + np.sin((YY + 3 * math.sin(a)) * math.pi / 8 + 1.5 * np.sin(XX * math.pi / 24 + a)); c = tx(0, 2 + (Q3 > .55) * 1, r); c.put(np.abs(w) < .16, r[1]); c.put((np.abs(w) < .10) & (Q2 > .45), r[0]); return c
for f in range(4): ptx(f"o_agua{f}", agua(f, WTR)); ptx(f"o_criacho{f}", agua(f, P("#f0fbff", "#b4e0f4", "#6cb4dc", "#5aa4d0", "#4894c4")))
def crist(): u = (XX + YY) % 24; v = (XX - YY) % 24; c = tx(0, ((XX + YY) // 24 % 2) * .8 + ((XX - YY) // 24 % 2) * 1. + (Q2 - .5) * 1.2, P("#e4fbff", "#a8ecf4", "#74c8e4", "#4c94c4")); c.put((u == 0) | (v == 0), "#ffffff"); c.put((u == 23) | (v == 23), "#4c94c4"); return c
ptx("o_ccristal", crist())
for n_, r_ in (("solo", SOLO), ("molh", MOLH)): f_ = (YY + (np.sin(XX * math.pi / 6) > .4)) % 6; ptx(n_, tx(0, np.where(f_ < 1, 0, np.where(f_ < 3, 1, np.where(f_ < 4, 2, 3))) + (Q1 > .78) * 1 - (Q1 < .18) * 1, r_))
# ---- coberturas abertas: teto, colunas da frente, colunas de trás e piso, em três tamanhos
PLH = P("#fff0a8", "#f0d070", "#d8ac48", "#b08434", "#7c5a28", "#3c2818")
def cover(name, i, w, d, H, slope, ridge, post, floor=None, val=None, rail=None, peak=0, extra=None, beams=0):
    W, D = w * 24, d * 24; ox = 14; cw, ch = W + 28, H + D + ridge + peak + 24; b = ch - 4; yb = b - D + 24; X0, X1 = ox - 8, ox + W + 7; ef, eb = b - H, yb - H - 14; rd = (ef + eb) / 2 - ridge
    c = CC(cw, ch)
    if beams:
        for y in np.linspace(eb, ef, 3 + d): c.box(X0, y - 3, X1, y, WOOD[1]); c.box(X0, y - 3, X1, y - 3, WOOD[0]); c.box(X0, y + 1, X1, y + 1, WOOD[4])
        for x in range(X0 + 3, X1 - 2, 12): c.box(x, eb - 6, x + 3, ef - 4, WOOD[2]); c.box(x, eb - 6, x, ef - 4, WOOD[0]); c.box(x + 3, eb - 6, x + 3, ef - 4, WOOD[4])
        rr = random.Random(i + 3); [c.box(x, y, x + 3, y + 2, rr.choice(LEAF[1:4])) for x, y in [(rr.uniform(X0, X1 - 3), rr.choice((ef, eb, ef - 6)) + rr.uniform(-6, 7)) for _ in range(w * 46)]]; [(c.box(x, y, x + 2, y + 2, TN[1]), c.dot(x + 1, y + 1, TN[0])) for x, y in [(rr.uniform(X0, X1 - 3), rr.choice((ef, eb, ef)) + rr.uniform(-5, 9)) for _ in range(w * 11)]]
    else:
        ins = min(W * .16, 14) if peak or slope[2] else 0
        c.quad((X0 + ins, rd), (X1 - X0 - 2 * ins, 0), (0, eb - rd) if eb > rd else (0, 1), slope[0], [dk(k, .72) for k in slope[1]]) if eb < rd else None
        m = c.mask([(X0 + ins, rd), (X1 - ins, rd), (X1, ef), (X0, ef)]); mb = c.mask([(X0, eb), (X1, eb), (X1 - ins, rd), (X0 + ins, rd)]) if eb < rd else None
        if ins and eb < rd:   # as duas águas do lado: a esquerda pega luz, a direita fica na sombra
            c.idx(c.mask([(X0, eb), (X0 + ins, rd), (X0, ef)]), slope[0](c.yy, c.xx, 0, 0) + 0, slope[1]); c.idx(c.mask([(X1, eb), (X1 - ins, rd), (X1, ef)]), slope[0](c.yy, c.xx, 0, 0) + 1, [dk(k, .82) for k in slope[1]])
        if mb is not None: c.idx(mb, slope[0](c.xx, c.yy, 0, 0) + 1, slope[1])
        c.idx(m, slope[0](c.xx - X0, c.yy - rd, 0, 0), slope[1])
        if ins and eb < rd: c.line(X0 + ins, rd, X0, eb, slope[1][1]); c.line(X1 - ins, rd, X1, eb, slope[1][3])
        if ins: c.line(X0 + ins, rd, X0, ef, slope[1][0]); c.line(X1 - ins, rd, X1, ef, slope[1][3])
        c.box(X0 + ins, rd - 1, X1 - ins, rd + 1, slope[1][0]); c.box(X0, ef, X1, ef + 1, slope[1][3])
        if val: [c.idx((c.xx >= x) & (c.xx < x + 8) & (c.xx <= X1) & (c.yy > ef) & (c.yy < ef + 6 + 3 * np.sin((c.xx - x + .5) / 8. * math.pi)), k, val) for k, x in [((j % 2), x) for j, x in enumerate(range(X0, X1, 8))]]
        if peak: xm = (X0 + X1) // 2; c.box(xm - 1, rd - peak, xm + 1, rd, GOLD[2]); c.ell(xm, rd - peak, 3, 3, GOLD)
        if extra: extra(c, X0, X1, ef, eb, rd)
    c.ring(OUTW); nm = f"o_{name}{i}"; lm = dict(lamp=[W // 2, -H + 14]); reg(nm, c, w, d, ox, b, **lm)
    P0, P1 = ox + 3, ox + W - 8
    q = CC(cw, ch); [post(q, x, b - H, b) for x in (P0, P1)]; q.ring(OUTW); reg(nm + "_p", q, w, d, ox, b)
    q = CC(cw, ch); [post(q, x, yb - H + 4, yb) for x in (P0, P1)]
    if rail: rail(q, P0, P1, yb)
    q.ring(OUTW); reg(nm + "_b", q, w, d, ox, b)
    if floor: q = CC(W, D); floor(q, q.xx, q.yy, W, D); reg(nm + "_f", q, w, d, 0, D, flat=1)
SZ = ((3, 2), (4, 3), (6, 4)); stp = lambda u, v, U, V: ((u // 8) % 2).astype(int) * 6 + 1
stripe = lambda x, y, U, V: np.where((x // 8) % 2 == 0, 1, 6) + 0
TNW = TN[:5] + [TN[5], WT[1], WT[2]]
def pw(r, w=5): return lambda c, x, y0, y1: pil(c, x, y0, y1, r, w)
def fdeck(c, x, y, W, D): c.idx(x >= 0, planks(6, True, 5)(x, y, 0, 0), WOOD); c.box(0, D - 3, W - 1, D - 1, WOOD[3]); c.box(0, 0, W - 1, 0, WOOD[0]); c.box(0, 0, 0, D - 1, WOOD[3]); c.box(W - 1, 0, W - 1, D - 1, WOOD[4])
def fstone(c, x, y, W, D): c.idx(x >= 0, blocks(16, 12, 3, 1)(x, y, 0, 0), STONE); c.box(0, D - 2, W - 1, D - 1, STONE[4]); c.box(0, 0, W - 1, 0, STONE[0])
def frug(c, x, y, W, D): c.box(4, 4, W - 5, D - 5, TN[3]); c.box(6, 6, W - 7, D - 7, TN[1]); c.box(10, 10, W - 11, D - 11, GOLD[1]); c.box(12, 12, W - 13, D - 13, TN[2]); c.idx((x > 14) & (x < W - 15) & (y > 14) & (y < D - 15) & ((np.abs(x % 24 - 12) + np.abs(y % 24 - 12)) < 7), 0, TN)
def rl(r): return lambda q, a, b, y: ([q.box(x, y - 13, x + 1, y - 2, r[1]) for x in range(a + 6, b, 6)], q.box(a, y - 15, b + 4, y - 13, r[0]), q.box(a, y - 3, b + 4, y - 2, r[2]))
for i, (w, d) in enumerate(SZ):
    cover("tenda", i, w, d, 44, (stripe, TNW, 0), 8, pw(WOOD, 4), None, [TN[1], WT[1]])
    cover("quiosque", i, w, d, 44, (lambda x, y, U, V: np.clip(np.round(1.5 + (noise(x.shape[0], x.shape[1], 1.5, 4, 3) - .5) * 4 + (y % 9 < 1)), 0, 4), PLH, 1), 14, pw(LOGW, 6), None, [PLH[2], PLH[3]])
    cover("coreto", i, w, d, 48, (shingle(6, 7, 4), TN, 1), 16, pw(WT, 5), fdeck, None, rl(WT), 8)
    cover("pergola", i, w, d, 48, None, 6, pw(WOOD, 5), fstone, beams=1)
    cover("varanda", i, w, d, 46, (shingle(6, 7, 6), RED, 0), 12, pw(WOOD, 5), fdeck, None, rl(WOOD))
    cover("festa", i, w, d, 50, (lambda x, y, U, V: np.clip((((x // 6) % 4) == 0) * 1 + 0 + (y > 10) * 1, 0, 2), WT, 1), 20, pw(GOLD, 3), frug, [TN[1], TN[2]], None, 10)
    cover("abrigo", i, w, d, 42, (planks(7, False, 5), LOGW, 0), 6, pw(LOGW, 7), None)
    cover("vidro", i, w, d, 48, (lambda x, y, U, V: np.where((x % 18 < 2) | (y % 14 < 1), 3, (((x + y) % 31) < 4) * -1 + 1), GLS, 1), 12, pw(IRON, 4), fstone, None, rl(IRON), 6)
