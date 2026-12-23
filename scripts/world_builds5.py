# ================================================================== Sítio do Chalé
# chalé de toras com base de pedra, celeiro, estufa, canteiros, terra arada, plantações e coisas de construir
LOGW = P("#e8b478", "#c98a52", "#a86a3c", "#7e4a2c", "#583222", "#2c1812"); BARN = P("#f08468", "#d2503e", "#ac3632", "#7e262c", "#561a26", "#2c0f18"); THATCH = P("#c07a5c", "#9c5644", "#7a3e38", "#5a2c2e", "#3e1e24", "#220f16"); GRNS = P("#8ee08c", "#52b464", "#348a50", "#246442", "#184430", "#0c2620")
def chale(lv):
    W, D, H, R = (150, 92, 64, 58) if lv == 0 else (174, 98, 66, 66); wing = 86 if lv == 2 else 0; s = std(W + wing, D, H + 10, R, 50, 60); c = s.c; L = []
    if wing:   # ala nova do lado direito, mais baixa
        s.vol(W - 6, wing, D - 22, 46, 34, LOGW, THATCH, wt="log", seed=61, d0=14); b0, x0 = s.b, s.x0; s.b -= 14 * KY; s.x0 += 14 * KX; L += wins(s, [(W + 22, 14), (W + 54, 14)], w=14, h=14, shut=TEAL, box=True); s.cover(); s.b, s.x0 = b0, x0; s.chimney(48, 40, 20)
    s.vol(0, W, D, H, R, LOGW, THATCH, kind="gable", wt="log", seed=60, ov=9, found=0)
    o = s.p(0, 30); c.quad(o, (W, 0), (0, 30), blocks(13, 8, 5, 1), STONE); q = s.p(W, 30); c.quad(q, (D * KX, -D * KY), (0, 30), blocks(13, 8, 5, 2), [dk(k, .8) for k in STONE]); c.box(*s.p(0, 31), *s.p(W, 30), STONE[4])
    m = W / 2; s.door(m - 10, 20, 27, wood=WOOD, arch=False)
    L += wins(s, [(14, 9), (W - 27, 9)] + ([(40, 9), (W - 53, 9)] if W > 160 else []), w=13, h=13, box=True)
    L += wins(s, [(20, 44), (W - 33, 44), (m - 6, 44)], w=13, h=14, shut=TEAL) + wins(s, [(m - 7, 84)], w=14, h=14, shut=TEAL, box=True)
    # sacada: piso, sombra e grade
    x0, y0 = s.p(-3, 36); x1 = s.p(W + 3, 36)[0]; c.box(x0, y0 + 5, x1, y0 + 9, "#1c1220", 110); c.box(x0, y0, x1, y0 + 4, LOGW[1]); c.box(x0, y0, x1, y0, LOGW[0]); c.box(x0, y0 + 5, x1, y0 + 5, LOGW[4])
    for x in range(int(x0), int(x1) - 2, 6): c.box(x, y0 - 10, x + 2, y0 - 1, LOGW[2]); c.box(x, y0 - 10, x, y0 - 1, LOGW[0])
    c.box(x0, y0 - 12, x1, y0 - 10, LOGW[1]); c.box(x0, y0 - 12, x1, y0 - 12, LOGW[0]); c.box(x0, y0 - 9, x1, y0 - 9, LOGW[4])
    for x in (x0 + 1, x1 - 4): c.box(x, y0 + 5, x + 3, s.b, LOGW[2]); c.box(x, y0 + 5, x, s.b, LOGW[0]); c.box(x + 3, y0 + 5, x + 3, s.b, LOGW[4])
    for i in range(int(x0) + 8, int(x1) - 6): 
        if (i // 14) % 3 == 1: c.dot(i, y0 - 1 - (i * 7) % 3, random.Random(i).choice(LEAF[1:4])); c.dot(i, y0 - 3 - (i * 5) % 2, random.Random(i + 9).choice(["#ff6a7c", "#ffd45c", "#ffffff", "#5da546"]))
    s.cover(); s.chimney(W * .74, D * .5, 34, 13)
    for dx in (-22, 19): a, b = s.p(m + dx, 22); c.box(a, b, a + 3, b + 5, "#ffe48a"); c.box(a, b - 1, a + 3, b - 1, IRON[3]); c.box(a, b + 6, a + 3, b + 6, IRON[3])
    fw = 6 if lv == 0 else 7; end(s, f"chale{lv}", W, D, fw + (3 if wing else 0) if False else fw, 4, lit=L)
    if wing: S[f"chale{lv}"]["fw"] = 11
for i in range(3): chale(i)
def barn(old):
    W, D, H, R = 126, 86, 58, 44; wl, rf, tr = (DWOOD, SLATE, DWOOD) if old else (BARN, SLATE, WHITEW); s = std(W, D, H, R); s.vol(0, W, D, H, R, wl, rf, kind="gable", wt="wood", seed=63, found=5); c = s.c; x0, y0 = s.p(37, 0)
    c.box(x0 - 3, y0 - 41, x0 + 54, y0, tr[1]); c.idx((c.xx >= x0) & (c.xx <= x0 + 51) & (c.yy >= y0 - 38) & (c.yy <= y0), planks(6, False, 3)(c.xx, c.yy, 0, 0) + (1 if old else 0), wl)
    for a in (0, 26): c.line(x0 + a + 1, y0 - 37, x0 + a + 24, y0 - 1, tr[1], 2); c.line(x0 + a + 24, y0 - 37, x0 + a + 1, y0 - 1, tr[1], 2); c.box(x0 + a, y0 - 38, x0 + a + 1, y0, tr[1]); c.box(x0 + a + 24, y0 - 38, x0 + a + 25, y0, tr[2])
    a, b = s.p(52, 78); c.box(a - 2, b - 2, a + 23, b + 18, tr[1]); c.box(a, b, a + 21, b + 16, "#24161c"); 
    if not old: c.idx((c.xx >= a) & (c.xx <= a + 21) & (c.yy > b + 7) & (c.yy <= b + 16), 1 + (noise(c.h, c.w, 2, 3) > .5), P("#fff0a0", "#f0cc5c", "#d0a03c", "#a0742c", "#705024", "#3c2818"))
    s.dx = x0 + 26; L = [] if old else wins(s, [(10, 16), (104, 16)], w=12, h=12)
    if old: s.win(10, 16, 12, 12, boarded=True); s.win(104, 16, 12, 12, boarded=True)
    s.cover(); end(s, "celeiro" + ("0" if old else "1"), W, D, 5, 3, lit=L)
barn(1); barn(0)
def glasshouse():
    W, D, H, R = 138, 80, 40, 30; g = P("#f4ffff", "#c8f0f4", "#98d8e0", "#6cb4c4", "#46889c", "#1c3c4c"); s = std(W, D, H, R); f = lambda u, v, U, V: np.where((u % 17 < 2) | (v % 15 < 1.5), 0, np.where((u + v) % 34 < 7, 0, np.where((u + v) % 34 < 10, 1, 2)))
    s.vol(0, W, D, H, R, g, P("#ffffff", "#d8f8fa", "#a8e0e8", "#78bccc", "#4c90a4", "#1c3c4c"), seed=64, found=9, rtex=f); c = s.c; o = s.p(0, H); c.quad(o, (W, 0), (0, H - 9), lambda u, v, U, V: np.where((u % 17 < 2) | (v % 15 < 1.5), 0, np.where((u + v) % 34 < 7, 0, 2)), g); rr = random.Random(4)
    for i in range(34):
        x, y = s.p(rr.uniform(3, W - 8), rr.uniform(9, 24)); k = rr.choice([LEAF[1], LEAF[2], LEAF[3], "#ff7a6a", "#ffd45c", "#b478f0"]); c.box(x, y, x + 3, y + 2, k, 190)
    s.door(59, 20, 28, wood=P("#f4ffff", "#bce8ec", "#88c8d4", "#5c9cac", "#3c7080", "#1c3c4c"), frame=WHITEW); s.cover(); end(s, "estufa", W, D, 6, 3, out="#1c3440", lit=[(s.p(20, 20)), (s.p(112, 20))])
glasshouse()
# ---- peças do quintal
def mailbox(): c = C(26, 40); b = 36; c.box(11, b - 16, 14, b, WOOD[2]); c.box(14, b - 16, 14, b, WOOD[4]); c.ell(12.5, b - 23, 9, 8, BLUE); c.box(4, b - 23, 21, b - 15, BLUE[2]); c.box(4, b - 23, 6, b - 15, BLUE[1]); c.box(19, b - 23, 21, b - 15, BLUE[3]); c.box(9, b - 22, 16, b - 21, BLUE[4]); c.box(22, b - 30, 23, b - 20, "#c8433f"); c.box(20, b - 30, 23, b - 26, "#f5876a"); return c
put("correio", mailbox(), sh=(8, 3))
def mural(): 
    c = C(58, 50); b = 46; [c.box(x, b - 36, x + 3, b, WOOD[2]) for x in (6, 47)]; c.box(4, b - 34, 52, b - 10, WOOD[1]); c.box(6, b - 32, 50, b - 12, "#d8b078"); c.box(4, b - 11, 52, b - 10, WOOD[4]); c.quad((1, b - 41), (54, 0), (0, 7), shingle(4, 6), RED)
    for x, y, w, h, k in ((9, 30, 10, 8, "#ffffff"), (22, 29, 9, 11, "#ffe48a"), (35, 31, 12, 7, "#b8ecf4"), (12, 19, 11, 6, "#ffc0da"), (35, 21, 10, 8, "#ffffff")): c.box(x, b - y, x + w, b - y + h, k); c.box(x + 2, b - y + 3, x + w - 2, b - y + 3, "#8c7058"); c.dot(x + w // 2, b - y, "#e0403c")
    return c
put("mural", mural(), 2, 1, sh=(25, 4))
def scare(): 
    c = C(44, 58); b = 54; c.box(20, b - 40, 22, b, WOOD[2]); c.box(6, b - 30, 37, b - 28, WOOD[1]); c.poly([(12, b - 32), (31, b - 32), (30, b - 12), (13, b - 12)], BLUE[2]); c.box(20, b - 31, 22, b - 13, BLUE[3]); [c.box(x, b - 33, x + 5, b - 26, BLUE[1]) for x in (7, 31)]; c.box(14, b - 20, 18, b - 16, OCHRE[1]); [c.box(x, y, x + 1, y + 3, OCHRE[0]) for x, y in ((5, b - 28), (37, b - 28), (14, b - 12), (19, b - 11), (27, b - 12))]
    c.ell(21, b - 40, 8, 8, P("#fff0c8", "#f0d49c", "#d0a86c", "#a07c4c", "#705434")); [c.box(x, b - 41, x + 1, b - 40, "#2c1b18") for x in (17, 23)]; c.box(18, b - 36, 24, b - 36, "#8c4c34"); c.poly([(10, b - 45), (32, b - 45), (27, b - 48), (24, b - 56), (18, b - 55), (15, b - 48)], OCHRE[2]); c.box(14, b - 48, 28, b - 47, RED[2]); return c
put("espantalho", scare(), sh=(9, 3))
def bed2(wet): 
    c = C(50, 30); b = 26; c.box(1, b - 20, 48, b, WOOD[2]); c.box(1, b - 20, 48, b - 19, WOOD[0]); c.box(1, b - 5, 48, b - 5, WOOD[0]); c.box(1, b - 4, 48, b, WOOD[2]); c.box(1, b, 48, b, WOOD[4]); n = noise(30, 50, 2, 5); m = (c.xx > 3) & (c.xx < 46) & (c.yy > b - 18) & (c.yy < b - 5); c.idx(m, np.clip(np.round(1.4 + (n - .5) * 3), 0, 3), P("#7c5238", "#684330", "#543426", "#40281e") if wet else P("#b07c50", "#966644", "#7c5238", "#64402c")); [c.box(x, b - 20, x + 2, b, WOOD[3]) for x in (1, 46)]; return c
put("canteiro0", bed2(0), 2, 1, flat=1); put("canteiro1", bed2(1), 2, 1, flat=1)
put("canteirov", bed2(0).shadow([(0, 0)]) if False else (lambda c: (c.idx((c.a[..., 3] > 0) & (noise(30, 50, 4, 9) > .52), 1 + (noise(30, 50, 2, 3) > .5), LEAF), c)[1])(bed2(0)), 2, 1, flat=1)
def works(): c = board(OCHRE); b = 28; c.line(8, b - 12, 15, b - 19, WOOD[4], 2); c.box(13, b - 21, 20, b - 17, IRON[1]); return c
put("obra", works(), sh=(8, 3))
def fire(f): 
    c = C(38, 44); b = 40; [c.ell(18 + math.cos(a) * 13, b - 6 + math.sin(a) * 5, 4, 3.4, FR[:5]) for a in np.arange(0, 6.2, .7)]; c.line(9, b - 4, 26, b - 10, WOOD[3], 3); c.line(27, b - 4, 11, b - 10, WOOD[2], 3)
    for k, (w, h) in enumerate(((9, 24), (6, 17), (3, 10))): m = np.abs(c.xx - 18 - math.sin(f * 2 + k) * 1.5 * (b - 8 - c.yy) / 14) < w * np.clip((c.yy - (b - 8 - h)) / h, 0, 1) ** .8 * np.sqrt(np.clip((b - 2 - c.yy) / 6, 0, 1)); c.put(m & (c.yy < b - 4), ["#f0702c", "#ffc23c", "#fff6b8"][k])
    return c
for i in range(2): put(f"fogueira{i}", fire(i), sh=(17, 4), fire=[12, -14])
def sprk(): c = C(26, 28); b = 24; c.box(8, b - 4, 17, b, IRON[2]); c.box(8, b - 4, 17, b - 4, IRON[0]); c.box(11, b - 12, 14, b - 4, AQ[3]); c.box(11, b - 12, 11, b - 4, AQ[1]); c.box(5, b - 14, 20, b - 12, IRON[1]); c.ell(12.5, b - 15, 3.5, 3, AQ); return c
put("aspersor", sprk(), sh=(8, 3))
def farch(): 
    c = C(76, 74); b = 70; rr = random.Random(5); [c.box(x, b - 46, x + 4, b, WOOD[1]) or c.box(x + 4, b - 46, x + 4, b, WOOD[4]) for x in (6, 64)]
    for a in np.linspace(math.pi, 0, 90): X, Y = 37 + math.cos(a) * 30, b - 42 - math.sin(a) * 20; c.box(X - 2, Y - 2, X + 2, Y + 2, WOOD[1])
    for _ in range(150):
        a = rr.uniform(-.55, math.pi + .55); X, Y = (37 + math.cos(a) * 30, b - 42 - math.sin(a) * 20) if 0 <= a <= math.pi else (67 if a < 0 else 7, b - 42 + (abs(a) if a < 0 else a - math.pi) * 60); X += rr.uniform(-5, 5); Y += rr.uniform(-4, 4); c.box(X, Y, X + 2, Y + 1, rr.choice(LEAF[1:4]))
        if rr.random() < .3: c.box(X, Y, X + 2, Y + 2, rr.choice(["#ff9ec4", "#ffffff", "#ff6a8c"])); c.dot(X + 1, Y + 1, "#ffd45c")
    return c
put("arcoflor", farch(), 3, 1, gap=[1, 1])
def beds_(k, cols): 
    c = C(28, 30); b = 26; c.box(1, b - 9, 26, b, WOOD[2]); c.box(1, b - 9, 26, b - 9, WOOD[0]); c.box(1, b, 26, b, WOOD[4]); c.box(12, b - 9, 13, b, WOOD[3]); rr = random.Random(k)
    for i in range(46): x, y = rr.randrange(1, 25), b - 9 - rr.randrange(0, 9); c.box(x, y, x + 1, y + 1, rr.choice(LEAF[1:4]))
    for i in range(9): x, y = 3 + i % 5 * 5 + i // 5 * 2, b - 13 - i // 5 * 5; q = cols[i % len(cols)]; [c.box(x + a, y + d, x + a + 1, y + d + 1, q) for a, d in ((1, -1), (1, 1), (0, 0), (2, 0))]; c.box(x + 1, y, x + 2, y + 1, "#ffd45c" if q != "#ffd45c" else "#a85a28")
    return c
for i, q in enumerate((["#ff6a7c", "#ffffff"], ["#ffd45c", "#ff9a4a"], ["#8fa8ff", "#c08cff"], ["#ff9ec4", "#ffe4f0"])): put(f"flor{i}", beds_(i + 2, q), ring=OUTW)
def sunf(): c = C(28, 50); b = 46; c.box(13, b - 28, 14, b, LEAF[3]); c.poly([(13, b - 10), (4, b - 16), (6, b - 9)], LEAF[2]); c.poly([(14, b - 16), (23, b - 22), (21, b - 14)], LEAF[1]); [c.ell(13.5 + math.cos(a) * 7, b - 32 + math.sin(a) * 7, 3.4, 3.4, GOLD) for a in np.arange(0, 6.2, .62)]; c.ell(13.5, b - 32, 6, 6, P("#a8703c", "#80502c", "#5c3820", "#40261a", "#2c1b18")); return c
put("girassol", sunf(), sh=(6, 2))
# cerca que se liga sozinha: poste, travessa para a direita, travessa para baixo
def cp(): c = C(24, 34); b = 30; c.box(9, b - 20, 14, b, WOOD[2]); c.box(9, b - 20, 10, b, WOOD[0]); c.box(14, b - 20, 14, b, WOOD[4]); c.box(8, b - 22, 15, b - 20, WOOD[0]); c.box(8, b - 19, 15, b - 19, WOOD[4]); c.ring(OUTW); return c
reg("cpost", cp(), 1, 1, 0, 30)
c = C(24, 30); b = 26; [c.box(0, y, 23, y + 3, WOOD[1]) or c.box(0, y, 23, y, WOOD[0]) or c.box(0, y + 3, 23, y + 3, WOOD[4]) for y in (b - 16, b - 9)]; reg("crailh", c, 1, 1, 0, 26)
c = C(24, 30); c.box(10, 2, 13, 27, WOOD[2]); c.box(10, 2, 10, 27, WOOD[0]); c.box(13, 2, 13, 27, WOOD[4]); reg("crailv", c, 1, 1, 0, 26)
def cgate(op): 
    c = C(24, 34); b = 30
    if op: c.box(1, b - 18, 4, b, WOOD[1]); c.box(1, b - 18, 1, b, WOOD[0]); c.box(19, b - 18, 22, b, WOOD[2])
    else: [c.box(1, y, 22, y + 3, WOOD[0 if y < b - 10 else 1]) for y in (b - 16, b - 7)]; c.line(2, b - 5, 21, b - 14, WOOD[1], 2); [c.box(x, b - 18, x + 3, b, WOOD[1]) for x in (0, 20)]
    c.ring(OUTW); return c
reg("cporta0", cgate(0), 1, 1, 0, 30); reg("cporta1", cgate(1), 1, 1, 0, 30)
# ---- chão que se emenda: 16 formas (1 cima, 2 direita, 4 baixo, 8 esquerda = tem vizinho igual)
SOLO = P("#b8845a", "#9c6a46", "#825438", "#66402c", "#4a2c22"); MOLH = P("#84583e", "#6c4532", "#583628", "#442820", "#30201c")
def ground16(name, kind):
    for k in range(16):
        c = C(24, 24); x, y = c.xx, c.yy; e = [9 if k & 1 else 0, 9 if k & 2 else 0, 9 if k & 4 else 0, 9 if k & 8 else 0]; n = noise(24, 24, 3, k * 3 + 1); q = np.minimum(np.minimum(y + e[0], 23 - x + e[1]), np.minimum(23 - y + e[2], x + e[3])).astype(float); cr = 1e9
        # cantos arredondados só onde os dois lados são livres
        for bit, (cx, cy) in ((9, (4, 4)), (3, (19, 4)), (6, (19, 19)), (12, (4, 19))):
            if not k & bit: m_ = ((x < cx) if cx < 12 else (x > cx)) & ((y < cy) if cy < 12 else (y > cy)); q = np.where(m_, np.minimum(q, 4.4 - np.hypot(x - cx, y - cy)), q)
        m = q >= .6 + (n - .5) * (1.6 if kind in ("solo", "molh", "terra") else .6); n2 = noise(24, 24, 1.6, 7)
        if kind in ("solo", "molh"):
            r = SOLO if kind == "solo" else MOLH; f = (y + (np.sin(x * .55) > .4)) % 6; l = np.where(f < 1, 0, np.where(f < 3, 1, np.where(f < 4, 2, 3))) + (n2 > .78) * 1 - (n2 < .16) * 1; c.idx(m, np.clip(l, 0, 4), r); c.idx(m & (q < 2), 3, r)
        elif kind == "terra": c.idx(m, np.clip(np.round(1.6 + (n2 - .5) * 2.4), 0, 3), P("#ecc98c", "#dcb274", "#c89a60", "#a97c4e")); c.idx(m & (q < 1.8), 3, P("#ecc98c", "#dcb274", "#c89a60", "#96703f"))
        elif kind == "pedra": 
            ce = [(5, 5), (17, 4), (11, 13), (22, 14), (0, 14), (5, 22), (17, 22)]; d = np.stack([np.hypot(x - a, (y - b_) * 1.1) for a, b_ in ce]); so = np.sort(d, 0); i = d.argmin(0); c.idx(m, np.where(so[1] - so[0] < 1.6, 4, np.clip(1 + (i % 3 == 0) * 1 - ((x - np.array([p[0] for p in ce])[i]) + (y - np.array([p[1] for p in ce])[i]) < -5) * 1 + (n2 > .75), 0, 3)), P("#e8e4dc", "#c8c2ba", "#a8a29e", "#847e80", "#5c6a4c")); c.idx(m & (q < 1.4), 3, P("#e8e4dc", "#c8c2ba", "#a8a29e", "#6c666a"))
        elif kind == "tabua": c.idx(m, planks(6, True, 5)(x, y, 0, 0), WOOD); c.idx(m & ((y % 6 == 3) & ((x == 2) | (x == 21))), 4, WOOD)
        elif kind == "tijolo": c.idx(m, blocks(12, 6, 6, 1)(x, y, 0, 0), P("#f4a884", "#d87c5c", "#b85c48", "#8c4038", "#64302c", "#3c1c1c"))
        reg(f"{name}{k}", c, 1, 1, 0, 24, flat=1)
for n_, k_ in (("solo", "solo"), ("molh", "molh"), ("cterra", "terra"), ("cpedra", "pedra"), ("ctabua", "tabua"), ("ctijolo", "tijolo")): ground16(n_, k_)
# ---- mato, galhos, pedras e tocos
def weed(seed): 
    c = C(30, 32); rr = random.Random(seed); b = 28; r = P("#c4dc6c", "#8eb048", "#66883a", "#466430", "#30482a", "#1c2c1c")
    for i in range(15): a = rr.uniform(-1.05, 1.05); L = rr.uniform(9, 20); X0 = 14 + rr.uniform(-5, 5); [c.box(X0 + math.sin(a) * L * t, b - 2 - L * t * (1 - .25 * abs(a) * t), X0 + math.sin(a) * L * t + 1.2 * (1 - t), b - 2 - L * t * (1 - .25 * abs(a) * t), r[3 if t < .25 else 2 if t < .6 else 1 if t < .9 else 0]) for t in np.linspace(0, 1, 24)]
    if seed % 3 == 0: [c.box(x, y, x + 2, y + 2, "#e8d0f8") for x, y in ((9, 9), (18, 7), (14, 13))]
    if seed % 3 == 1: [c.box(x, y, x + 1, y + 3, "#d8c878") for x, y in ((7, 8), (20, 9), (14, 5))]
    return c
for i in range(3): put(f"mato{i}", weed(i + 1), sh=(9, 3), ring="#1c2c1c")
def twig(seed): c = C(30, 22); b = 18; rr = random.Random(seed); f = 1 if seed % 2 else -1; X = lambda x: 15 + f * x; c.line(X(-10), b - 2, X(10), b - 8, WOOD[2], 3); c.line(X(-10), b - 3, X(10), b - 9, WOOD[1]); c.line(X(0), b - 5, X(4), b - 13, WOOD[2], 2); c.line(X(-4), b - 4, X(-7), b - 10, WOOD[2], 2); c.box(X(5) - 1, b - 15, X(5) + 1, b - 13, LEAF[1]); c.box(X(-8) - 1, b - 12, X(-8) + 1, b - 10, LEAF[2]); return c
for i in range(2): put(f"galho{i}", twig(i), sh=(11, 2))
def cepo(w, r=WOOD): c = C(w + 14, 36); b = 32; cx = c.w / 2; m = (np.abs(c.xx - cx) < w / 2 + np.clip((c.yy - b + 5) * .8, 0, 5)) & (c.yy > b - 15) & (c.yy < b); c.idx(m, planks(4, False, 5)(c.xx, c.yy, 0, 0) + np.digitize((c.xx - cx) / w, [.1, .3]), r); t = ((c.xx - cx) / (w / 2)) ** 2 + ((c.yy - b + 15) / (w * .22)) ** 2; c.put(t < 1, P("#f4d8a4", "#e0b87c")[0]); c.put((t < .62) & (t > .4) | (t < .1), "#c89458"); c.put((t < 1) & (t > .82), r[2]); return c
put("cepo", cepo(22), 1, 1, sh=(15, 4))
for i, q in enumerate(((22, 26), (34, 44))): c = tree(q[0], q[1], 7 + i); reg(f"muda{i}", c, 1, 1)
# ---- plantações: 5 fases por fruta (0 semente, 1 broto, 2 folhas, 3 flor, 4 madura)
BER = {"oran": ("#3f78d8", "#9fc8ff", 0), "pecha": ("#f28ab8", "#ffd0e6", 1), "cheri": ("#e3343a", "#ffb0b0", 2), "chesto": ("#6a4ab8", "#c8b0ff", 3), "rawst": ("#3fb89a", "#b0f0d8", 4), "aspear": ("#f2d23a", "#fff2a0", 5), "leppa": ("#e8603a", "#ffc0a0", 0), "sitrus": ("#f6c23a", "#fff0a0", 6), "lum": ("#4cc85a", "#c8ffb0", 0), "outra": ("#ff9a4a", "#ffffff", 0)}
def crop(nm, st):
    col, fl, sh = BER[nm]; c = C(30, 46); b = 42; cx = 14.5; rr = random.Random(len(nm) * 7 + ord(nm[0])); G_ = P("#c8f088", "#8ed058", "#58a848", "#3a8040", "#28603a", "#143424"); pt = lambda x, y, a, L, w: [(x, y), (x + math.cos(a) * L * .5 - math.sin(a) * w, y - math.sin(a) * L * .5 - math.cos(a) * w), (x + math.cos(a) * L, y - math.sin(a) * L), (x + math.cos(a) * L * .5 + math.sin(a) * w, y - math.sin(a) * L * .5 + math.cos(a) * w)]
    def lf(x, y, a, L, w=2.6): k = rr.choice((1, 1, 2)); c.poly(pt(x, y, a, L + 1.5, w + 1), G_[4]); c.poly(pt(x, y, a, L, w), G_[k]); c.line(x, y, x + math.cos(a) * L * .8, y - math.sin(a) * L * .8, G_[k - 1])
    if st == 0: [c.box(x, y, x + 1, y + 1, "#f4e0a8") or c.dot(x + 1, y + 2, "#4a2c22") for x, y in ((9, b - 9), (15, b - 13), (19, b - 8), (13, b - 6))]; return c
    if st == 1: c.box(14, b - 11, 15, b - 5, G_[2]); lf(14, b - 10, 2.5, 8); lf(15, b - 10, .6, 8); c.ring(G_[5]); return c
    h = (0, 0, 15, 22, 23)[st]; tall = sh in (3, 5, 6); h += 5 * tall; c.box(14, b - h, 15, b - 4, G_[3])
    for i in range(5 + st * 2): t = i / (4 + st * 2); s_ = 1 if i % 2 else -1; lf(14.5, b - 5 - (h - 4) * t, math.pi / 2 - s_ * (1.25 - t * .6), 11 - t * 3.5, 3)
    lf(14.5, b - h + 2, math.pi / 2, 8); c.ring(G_[5])
    sp = [(7, b - h * .45), (22, b - h * .55), (14, b - h * .82), (10, b - h * .72 - 2), (19, b - h * .28)]
    if st == 3:
        for x, y in sp: [c.box(x + a, y + d, x + a + 1, y + d + 1, fl) for a, d in ((0, -2), (0, 2), (-2, 0), (2, 0))]; c.box(x, y, x + 1, y + 1, "#ffd45c")
    if st == 4:
        k = hx(col); r = [tuple(int(v + (255 - v) * .6) for v in k), tuple(int(v + (255 - v) * .25) for v in k), k, dk(k, .78), dk(k, .58), dk(k, .3)]
        for x, y in sp[: 4 if sh == 6 else 5]:
            q = C(30, 46)
            if sh == 1: q.ell(x - 1.4, y, 3, 3, r); q.ell(x + 2, y, 3, 3, r); q.poly([(x - 3, y + 1), (x + 4, y + 1), (x + .5, y + 5)], r[2])
            elif sh == 2: q.ell(x - 2, y + 1, 2.8, 2.8, r); q.ell(x + 3, y + 2, 2.8, 2.8, r); q.line(x - 2, y - 2, x + 1, y - 5, G_[3]); q.line(x + 3, y - 1, x + 1, y - 5, G_[3])
            elif sh == 3: q.ell(x + .5, y + 1, 3.6, 4, r); q.box(x - 3, y - 3, x + 4, y - 1, dk(k, .6))
            elif sh == 4: q.ell(x + .5, y + 1, 3.6, 3.6, r); [q.box(x + a, y - 5, x + a, y - 2, G_[1]) for a in (-2, 0, 2)]
            elif sh == 5: q.ell(x + .5, y + 1.6, 3.8, 3.6, r); q.ell(x + .5, y - 2, 2.2, 2.6, r)
            elif sh == 6: q.ell(x + .5, y, 4.6, 4.6, r); q.dot(x, y - 5, G_[3])
            else: q.ell(x + .5, y, 3.8, 3.8, r); q.box(x, y - 4, x + 1, y - 3, G_[1])
            q.ring(r[5]); c.over(q)
    return c
for n_ in BER: [reg(f"pl_{n_}{st}", crop(n_, st), 1, 1, 3, 42) for st in range(5)]
# ---- ícones das ferramentas e materiais (24×24)
def icon(f): c = C(26, 26); f(c); c.ring("#20182c"); return c
hd = lambda c, x0=5, y0=21, x1=17, y1=7: (c.line(x0, y0, x1, y1, WOOD[2], 3), c.line(x0, y0 - 1, x1, y1 - 1, WOOD[0]))
def i_axe(c): hd(c, 6, 22, 15, 4); c.poly([(13, 5), (20, 3), (24, 9), (22, 16), (17, 12), (12, 9)], RED[2]); c.poly([(20, 3), (24, 9), (22, 16), (19, 13), (20, 8)], "#e8f0ff"); c.line(13, 5, 20, 3, RED[1])
def i_pick(c): hd(c, 6, 21, 16, 9); c.poly([(5, 6), (12, 3), (19, 6), (22, 14), (20, 18), (17, 11), (11, 7)], IRON[1]); c.line(6, 6, 12, 3, "#e8f0ff"); c.line(12, 3, 19, 6, IRON[0]); c.line(20, 9, 21, 16, IRON[2])
def i_hoe(c): c.line(3, 22, 18, 5, WOOD[2], 2); c.line(3, 21, 18, 4, WOOD[0]); c.line(17, 4, 21, 7, IRON[2], 3); c.poly([(18, 7), (24, 9), (22, 19), (15, 16)], OCHRE[2]); c.poly([(16, 14), (23, 16), (22, 19), (15, 17)], "#e8f0ff"); c.line(18, 7, 24, 9, OCHRE[0])
def i_can(c): c.box(7, 9, 17, 20, AQ[2]); c.box(7, 9, 9, 20, AQ[1]); c.box(15, 9, 17, 20, AQ[3]); c.box(7, 9, 17, 10, AQ[0]); c.line(17, 17, 22, 10, AQ[2], 2); c.box(20, 7, 24, 9, AQ[1]); [c.line(a, b_, d, e, AQ[3], 2) for a, b_, d, e in ((8, 8, 11, 4), (11, 4, 15, 4), (15, 4, 17, 9))]; [c.dot(x, y, "#ffffff") for x, y in ((23, 12), (24, 15), (21, 14))]
def i_scythe(c): hd(c, 6, 22, 16, 5); m = (np.hypot(c.xx - 13, c.yy - 15) < 12) & (np.hypot(c.xx - 11, c.yy - 18) > 12.4) & (c.yy < 15); c.put(m, IRON[1]); c.put(m & (np.hypot(c.xx - 11, c.yy - 18) < 13.6), "#e8f0ff")
def i_seed(c): c.poly([(6, 9), (19, 9), (21, 21), (4, 21)], "#dcc08c"); c.poly([(6, 9), (10, 9), (9, 21), (4, 21)], "#f6e4bc"); c.box(7, 5, 18, 8, "#b89664"); c.box(7, 7, 18, 8, "#c8433f"); c.box(12, 12, 13, 18, LEAF[3]); c.poly([(12, 14), (8, 11), (8, 14)], LEAF[1]); c.poly([(13, 14), (17, 11), (17, 14)], LEAF[2])
def i_ham(c): hd(c, 6, 22, 14, 10); c.poly([(8, 6), (13, 2), (22, 11), (17, 15)], IRON[1]); c.line(8, 6, 13, 2, "#e8f0ff"); c.line(13, 2, 22, 11, IRON[0])
def i_hand(c): r = P("#ffe8d0", "#f8cca4", "#dca47c", "#a87458"); c.box(8, 11, 18, 20, r[1]); [c.box(x, y, x + 2, 12, r[1]) or c.box(x + 2, y, x + 2, 12, r[2]) for x, y in ((8, 5), (11, 3), (14, 4), (17, 7))]; c.poly([(8, 13), (4, 10), (3, 13), (8, 19)], r[1]); c.box(9, 19, 17, 21, r[2])
def i_wood(c): [c.ell(x, y, 5, 5, P("#ffe4b0", "#ecc488", "#d8a868", "#b8844c", "#946038")) or c.box(x, y - 5, x + 9, y + 4, WOOD[2]) or c.box(x, y - 5, x + 9, y - 4, WOOD[0]) or c.ell(x, y, 5, 5, P("#ffe4b0", "#ecc488", "#d8a868", "#b8844c", "#946038")) for x, y in ((11, 8), (7, 17), (15, 17))]
def i_stone(c): c.over(rock(20, 17, 3, FR), -1, 2)
def i_fiber(c): [c.line(12 + a, 21, 12 + a * 3, 5 + abs(a), k, 2) for a, k in ((-3, LEAF[2]), (-1.5, LEAF[1]), (0, LEAF[0]), (1.5, LEAF[1]), (3, LEAF[3]))]; c.box(8, 14, 17, 16, OCHRE[1])
def i_cone(c): m = ((c.xx - 12) / (4 + (c.yy - 4) * .38)) ** 2 < 1; m &= (c.yy > 6) & (c.yy < 20); c.idx(m, shingle(4, 5, 4)(c.xx, c.yy, 0, 1), WOOD); c.box(10, 19, 15, 21, WOOD[3]); c.poly([(12, 7), (18, 2), (17, 7)], LEAF[1])
for n_, f in (("machado", i_axe), ("picareta", i_pick), ("enxada", i_hoe), ("regador", i_can), ("foice", i_scythe), ("sementes", i_seed), ("martelo", i_ham), ("mao", i_hand), ("madeira", i_wood), ("pedra", i_stone), ("fibra", i_fiber), ("pinha", i_cone)): reg("ic_" + n_, icon(f), 1, 1)
