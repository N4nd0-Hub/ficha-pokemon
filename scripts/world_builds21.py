# ================================================================== Catedral-arena de Altamuralha: Ginasio de pedra
# O chao, as paredes e a arquibancada sao uma imagem so (build-catedral.py). Aqui: o que fica de pe, e a fachada na cidade.
ARD_ = P("#d4d8e8", "#acb2ca", "#868ca8", "#646a88", "#484c68", "#26283c"); CAL_ = P("#fbf2dc", "#e6d8bc", "#c8b496", "#a48e78", "#786660", "#3c3440"); AZU_ = P("#8ca4c0", "#5c7894", "#40586f", "#2c3c50", "#1c2636", "#0c121c"); FOGO_ = P("#fffbd0", "#ffe468", "#ffa830", "#e8602c", "#a83028", "#4c1420"); FER_ = P("#a4acc4", "#747c98", "#50566f", "#363a50", "#242638", "#10121c"); RUNA = P("#ffffff", "#c8f8f0", "#74e0dc", "#38a8b4", "#24687c", "#123848"); MAD_ = P("#c49468", "#9c6c48", "#785038", "#58382c", "#3c2622", "#1c1214")
def coluna_g():   # feixe de colunas, com base e capitel
    c = C(76, 236); b = 224; cx = 37.5
    for dx, w, l0 in ((-17, 7, .4), (17, 7, 2.2), (-9, 8, .7), (9, 8, 1.8), (0, 9, 1.1)):
        m = (np.abs(c.xx - cx - dx) <= w) & (c.yy > 30) & (c.yy < b - 14); u = (c.xx - cx - dx) / w; c.idx(m, np.round(l0 + u * 1.3 + (noise(c.h, c.w, 5, 3) - .5) * .9 + BAY[c.yy % 4, c.xx % 4] * .6), CAL_); c.put(m & (np.abs(u) > .9), CAL_[4])
    for y0, y1, w in ((4, 12, 34), (13, 20, 30), (21, 30, 26), (100, 106, 26), (b - 22, b - 15, 27), (b - 14, b - 8, 31), (b - 7, b, 35)): m = (np.abs(c.xx - cx) <= w) & (c.yy >= y0) & (c.yy <= y1); c.idx(m, np.round(.9 + (c.xx - cx) / w * 1.2 + (c.yy - y0) / (y1 - y0) * 1.2 + BAY[c.yy % 4, c.xx % 4] * .6), CAL_); c.box(cx - w, y1, cx + w, y1, CAL_[4]); c.box(cx - w, y0, cx + w, y0, CAL_[0])
    for i in range(7): x = cx - 24 + i * 8; c.box(x - 2, 14, x + 2, 18, CAL_[3]); c.box(x - 1, 14, x, 17, CAL_[0])
    c.ring(CAL_[5]); c.eshadow(cx + 5, b + 3, 38, 8, 90); reg("seb_coluna", c, 3, 1, 2, b)
coluna_g()
def rochedo():   # altar: monolito cru com runas, preso por correntes, velas em volta
    c = C(246, 212); b = 200; cx = 122.5; nz = noise(c.h, c.w, 26, 5); n2 = noise(c.h, c.w, 7, 6)
    for i, (w, h_) in enumerate(((98, 12), (87, 12), (77, 12))): y1 = b - i * 12; m = (np.abs(c.xx - cx) <= w) & (c.yy > y1 - h_) & (c.yy <= y1); c.idx(m, np.round(1 + (c.yy - y1 + h_) / h_ * 1.7 + (n2 - .5) * .9 + BAY[c.yy % 4, c.xx % 4] * .5), CAL_); c.box(cx - w, y1 - h_ + 1, cx + w, y1 - h_ + 1, CAL_[0]); c.box(cx - w, y1, cx + w, y1, CAL_[4])
    t = C(246, 212); top = b - 36; pts = [(cx - 56, top), (cx - 64, top - 40), (cx - 50, top - 88), (cx - 34, top - 112), (cx - 22, top - 142), (cx + 2, top - 156), (cx + 20, top - 134), (cx + 40, top - 116), (cx + 50, top - 74), (cx + 62, top - 38), (cx + 54, top)]; t.poly(pts, ARD_[2]); m = t.a[..., 3] > 0
    v = np.random.default_rng(4); S = v.uniform([cx - 66, top - 156], [cx + 66, top], (34, 2)); d = np.stack([np.hypot(t.xx - x, (t.yy - y) * .8) for x, y in S]); o = np.sort(d, 0); k = d.argmin(0); dx = t.xx - S[k, 0]; dy = t.yy - S[k, 1]
    t.idx(m, np.round(1.9 + (t.xx - cx) / 60 * 1.1 + (dx + dy * .8) / 26 + ((k * 7) % 5 - 2) * .22 + (n2 - .5) * .7 + BAY[t.yy % 4, t.xx % 4] * .6), ARD_); t.put(m & (o[1] - o[0] < 1.6), ARD_[4]); t.put(m & (o[1] - o[0] >= 1.6) & (o[1] - o[0] < 3) & (dx + dy < 0), ARD_[0]); t.ring(ARD_[5])
    G = ("..#..", ".#.#.", "#...#", "#####"), ("#.#", "#.#", ".#.", ".#.", ".#."), ("###", "..#", ".#.", "#..", "###"), ("#..", "##.", "#.#", "#..", "#.."), (".#.", "###", ".#.", "#.#")
    for i, (x, y, z) in enumerate(((cx - 13, top - 116, 5), (cx - 36, top - 78, 3), (cx + 22, top - 80, 3), (cx - 34, top - 42, 3), (cx + 24, top - 42, 3))):
        for j, l in enumerate(G[i]): [(t.box(x + q * z - 1, y + j * z - 1, x + q * z + z, y + j * z + z, ARD_[5])) for q, u in enumerate(l) if u == "#"]
        for j, l in enumerate(G[i]): [(t.box(x + q * z, y + j * z, x + q * z + z - 1, y + j * z + z - 1, RUNA[2]), t.box(x + q * z, y + j * z, x + q * z + z - 2, y + j * z, RUNA[1])) for q, u in enumerate(l) if u == "#"]
    q_ = np.hypot(t.xx - cx, (t.yy - top + 62)); t.put((q_ < 13), ARD_[5]); t.idx(q_ < 11.4, np.round(q_ / 4 + BAY[t.yy % 4, t.xx % 4]), RUNA); c.over(t)
    for s in (-1, 1):   # correntes de ferro
        for i in range(17): u = i / 16; x = cx + s * (90 - u * 36); y = b - 40 - u * 62 + math.sin(u * 3.14) * 16; (c.box(x - 3, y - 2, x + 3, y + 2, FER_[1 if i % 2 else 3]), c.box(x - 1, y - 1, x + 1, y + 1, FER_[5])) if i % 2 == 0 else c.box(x - 3, y - 1, x + 3, y + 1, FER_[2])
        c.box(cx + s * 90 - 4, b - 58, cx + s * 90 + 4, b - 25, ARD_[2]); c.box(cx + s * 90 - 4, b - 58, cx + s * 90 - 3, b - 25, ARD_[0]); c.box(cx + s * 90 - 6, b - 61, cx + s * 90 + 6, b - 58, ARD_[1])
    for x, h_ in ((-79, 13), (-72, 8), (-65, 16), (65, 15), (72, 9), (79, 12)): y = b - 24; c.box(cx + x - 2, y - h_, cx + x + 2, y, CAL_[0]); c.box(cx + x + 1, y - h_, cx + x + 2, y, CAL_[2]); c.ell(cx + x, y - h_ - 4, 1.8, 3.6, FOGO_[:5])
    c.ring(CAL_[5]); c.eshadow(cx, b + 3, 100, 9, 80); reg("seb_altar", c, 7, 3, int(cx + .5) - 84, b, light="b")
rochedo()
def brasa(n, alto):
    c = C(58, 100 if alto else 66); b = c.h - 10; cx = 28.5
    if alto: 
        for y in range(46, b - 6): w = 3.4 + (y > b - 16) * (y - b + 16) * .5; [c.dot(cx + z, y, FER_[int(np.clip(1.6 + z / w * 1.7, 0, 4))]) for z in np.arange(-w, w + .5)]
        for y in (56, 72): c.box(cx - 6, y, cx + 6, y + 3, FER_[1]); c.box(cx - 6, y + 3, cx + 6, y + 3, FER_[4])
        c.box(cx - 13, b - 6, cx + 13, b, FER_[2]); c.box(cx - 13, b - 6, cx + 13, b - 6, FER_[0]); yb = 46
    else: yb = b - 4; c.box(cx - 14, b - 5, cx + 14, b, ARD_[2]); c.box(cx - 14, b - 5, cx + 14, b - 5, ARD_[0])
    for j in range(16): w = 20 - (15 - j) * .2 - max(0, j - 7) * 1.5; [c.dot(cx + z, yb - 14 + j, FER_[int(np.clip(1.4 + z / w * 1.5 + j * .08, 0, 4))]) for z in np.arange(-w, w + .5)]
    c.box(cx - 22, yb - 16, cx + 22, yb - 13, FER_[1]); c.box(cx - 22, yb - 16, cx + 22, yb - 16, FER_[0]); c.ring(FER_[5]); rr = random.Random(5); [c.ell(cx + rr.uniform(-15, 15), yb - 17 + rr.uniform(-2, 1), 4, 3, [FOGO_[3], FOGO_[4], FER_[3], FER_[4], FER_[4]]) for _ in range(12)]
    c.eshadow(cx, b + 2, 18, 5, 90); reg(n, c, 1, 1, 17, b, light="f", fire=[int(cx) - 17, yb - 16 - b])
brasa("seb_brasa", 1)
def rocha(n, w, h_, seed):   # blocos de pedra na areia
    c = C(w + 16, h_ + 16); b = h_ + 8; cx = w / 2 + 7.5; rr = random.Random(seed); pts = [(cx - w / 2, b), (cx - w / 2 + 2, b - h_ * .5), (cx - w * .22, b - h_ * .92), (cx + w * .1, b - h_), (cx + w * .36, b - h_ * .66), (cx + w / 2, b - h_ * .3), (cx + w / 2 - 2, b)]; c.poly(pts, ARD_[2]); m = c.a[..., 3] > 0; v = np.random.default_rng(seed); S = v.uniform([8, 8], [w + 8, h_ + 8], (max(5, w // 6), 2)); d = np.stack([np.hypot(c.xx - x, c.yy - y) for x, y in S]); o = np.sort(d, 0); k = d.argmin(0); c.idx(m, np.round(1.7 + (c.xx - S[k, 0] + c.yy - S[k, 1]) / 13 + (c.xx - cx) / w * 1.3 + BAY[c.yy % 4, c.xx % 4] * .7), ARD_); c.put(m & (o[1] - o[0] < 1.3), ARD_[4]); c.ring(ARD_[5])
    [c.ell(cx + rr.uniform(-w * .55, w * .55), b, 5, 2.2, P("#fff0c4", "#f6dc9e", "#e6c280", "#cca264", "#a47c50")) for _ in range(5)]; c.eshadow(cx + 4, b + 2, w * .55, 5, 80); reg(n, c, max(1, round(w / 24)), 1, 8 - max(0, (round(w / 24) * 24 - w) // 2), b)
rocha("seb_rocha0", 44, 40, 3); rocha("seb_rocha1", 26, 24, 8); rocha("seb_rocha2", 68, 58, 13)
def banco_():   # banco de igreja, visto de costas para quem entra
    c = C(110, 46); b = 38; c.box(6, b - 26, 103, b - 6, MAD_[2]); 
    for y in range(b - 26, b - 6): [c.dot(x, y, MAD_[int(np.clip(1.6 + (y - b + 26) / 20 * 1.4 + (noise(c.h, c.w, 4, 2, .3)[y, x] - .5) * 1.4, 0, 4))]) for x in range(6, 104)]
    c.box(4, b - 30, 105, b - 26, MAD_[1]); c.box(4, b - 30, 105, b - 30, MAD_[0]); [c.box(x, b - 22, x + 1, b - 9, MAD_[4]) for x in range(18, 100, 14)]
    for x in (2, 101): c.box(x, b - 33, x + 6, b, MAD_[2]); c.box(x, b - 33, x + 1, b, MAD_[0]); c.box(x, b - 33, x + 6, b - 32, MAD_[0])
    c.ring(MAD_[5]); c.eshadow(54, b + 1, 52, 5, 80); reg("seb_banco", c, 4, 1, 7, b)
banco_()
def estand_():
    c = C(48, 124); b = 116
    for y in range(8, b): [c.dot(23 + z, y, FER_[int(np.clip(2 + z, 0, 4))]) for z in range(-1, 2)]
    c.box(6, 14, 41, 16, FER_[1]); c.box(6, 14, 41, 14, FER_[0]); c.poly([(23.5, 0), (28, 8), (23.5, 14), (19, 8)], PRATA_[1]) if "PRATA_" in globals() else c.ell(23.5, 7, 4, 5, FER_[:5]); c.box(14, b - 4, 33, b, FER_[2]); c.box(14, b - 4, 33, b - 4, FER_[0]); t = C(48, 124)
    for y in range(17, 86):
        for x in range(8, 40):
            if y > 70 + 14 * (1 - abs((x - 23.5) / 16)): continue
            t.dot(x, y, AZU_[int(np.clip(1.9 + math.sin((x + y * .06) / 3.6) * .9 + (x - 23) / 30, 0, 4))])
    for y in range(17, 86):
        for x in (10, 37): (t.dot(x, y, "#dce4f0") if t.a[y, x, 3] else None)
    for i in range(20): w = i * .62; t.box(23.5 - w, 32 + i, 23.5 + w, 32 + i, "#ffffff" if i < 7 + (i % 3) else "#b4c0d4"); t.box(23.5 + w * .2, 32 + i, 23.5 + w, 32 + i, "#dce4f0" if i < 7 else "#8494b0")
    t.box(12, 56, 35, 57, "#dce4f0"); c.over(t); c.ring(FER_[5]); c.eshadow(24, b + 2, 11, 3, 80); reg("seb_estand", c, 1, 1, 12, b)
estand_()
def fachada():   # a catedral-castelo no alto da cidade
    TEL = P("#7cd8cc", "#44b0a8", "#2c8888", "#20646c", "#184850", "#0c2430"); PD = P("#fff6e0", "#eedcb8", "#d4bc94", "#b09474", "#846c5c", "#3c3038"); VID = P("#fff4b0", "#ffd45c", "#f0a034", "#c46c28", "#7c4420")
    W_, H_ = 392, 436; c = C(W_, H_); b = 424; x0 = 28; cx = x0 + 168
    def pedra(m, l0, seed=0):
        r = np.floor(c.yy / 9); o = (r % 2) * 9; q = np.floor((c.xx + o) / 18); t = (np.sin(q * 12.9 + r * 78.2 + seed) * 43758.5) % 1; c.idx(m, np.round(l0 + (t - .5) * 1.3 + BAY[c.yy % 4, c.xx % 4] * .4), PD[:5]); c.put(m & ((c.yy % 9 == 0) | ((c.xx + o) % 18 == 0)), PD[min(4, int(l0) + 2)])
    B_ = lambda a_, y0, z, y1: (c.xx >= a_) & (c.xx <= z) & (c.yy >= y0) & (c.yy <= y1)
    def agulha(x, yb, w, h_, s=TEL):   # telhado em ponta, com escamas
        u = (c.yy - yb + h_) / h_; m = (u >= 0) & (u <= 1) & (np.abs(c.xx - x) <= w * u ** 1.12); e = (c.xx - x) / np.maximum(1, w * u); c.idx(m, np.round(1.5 + e * 1.6 + ((c.yy + (np.floor((c.xx - x + 200) / 4) % 2) * 2) % 6 < 1) * 1.1 + BAY[c.yy % 4, c.xx % 4] * .5), s); c.ell(x, yb - h_ - 3, 2.4, 3, VID); c.box(x, yb - h_ - 12, x, yb - h_ - 5, FER_[1])
    def friso(a_, z, y, h_=6): m = B_(a_, y, z, y + h_); c.idx(m, np.round(.4 + (c.yy - y) / h_ * 2.4), PD); c.box(a_, y + h_, z, y + h_, PD[4])
    def ogiva(x, y, hw, y1, aceso=1):
        r_ = hw * 1.42; f = lambda e: ((np.hypot(c.xx - (x - hw + r_), c.yy - y) < r_ + e) & (np.hypot(c.xx - (x + hw - r_), c.yy - y) < r_ + e) & (c.yy <= y)) | ((np.abs(c.xx - x) < hw + e) & (c.yy >= y) & (c.yy <= y1 + (e > 0) * 2)); c.put(f(4), PD[0]); c.put(f(2), PD[4]); m = f(0)
        if aceso: c.idx(m, np.round(1.2 + (c.yy - y) / 60 + (c.xx - x) / hw * .5 + BAY[c.yy % 4, c.xx % 4]), VID); c.put(m & ((np.abs(c.xx - x) < 1) | ((c.yy - y) % 11 == 0)), PD[5])
        return m
    # corpo de tras e torre-lanterna com cupula
    pedra(B_(cx - 46, 96, cx + 46, 210), 1.9, 2); q = np.hypot((c.xx - cx) / 52, (c.yy - 100) / 62); m = (q < 1) & (c.yy <= 100); c.idx(m, np.round(.9 + (c.xx - cx) / 52 * 1.7 + q * .8 + (np.abs(((np.arcsin(np.clip((c.xx - cx) / 52 / np.sqrt(np.clip(1 - ((c.yy - 100) / 62) ** 2, .02, 1)), -1, 1)) * 5) % 1) - .5) < .07) * 1.1 + BAY[c.yy % 4, c.xx % 4] * .6), TEL); friso(cx - 54, cx + 54, 98); [ogiva(cx + d, 122, 6, 140) for d in (-34, -12, 12, 34)]; friso(cx - 50, cx + 50, 148, 4); agulha(cx, 42, 9, 26)
    # alas, com contrafortes e janelas
    for s in (-1, 1):
        a_, z = (x0 + 2, cx - 70) if s < 0 else (cx + 70, x0 + 334); pedra(B_(a_, 262, z, b), 1.7 if s < 0 else 2.3, s); friso(a_ - 3, z + 3, 258)
        for i in range(a_, z, 12): c.box(i, 250, i + 6, 258, PD[1 if s < 0 else 2]); c.box(i, 250, i + 6, 250, PD[0])
    # torres da frente
    for s in (-1, 1):
        x = cx + s * 142; l0 = 1.5 if s < 0 else 2.2; pedra(B_(x - 27, 170, x + 27, b), l0, 7 + s); c.idx(B_(x + 18, 170, x + 27, b), np.round(3 + (noise(c.h, c.w, 5, 2) - .5)), PD); friso(x - 31, x + 31, 166); friso(x - 30, x + 30, 262, 5); friso(x - 30, x + 30, 330, 5)
        for i in range(-28, 28, 12): c.box(x + i, 157, x + i + 6, 166, PD[1]); c.box(x + i, 157, x + i + 6, 157, PD[0])
        agulha(x, 160, 27, 118); ogiva(x, 206, 9, 240); ogiva(x, 292, 9, 318); ogiva(x, 362, 8, 392)
        for d in (-27, 27): c.box(x + d - 3, 140, x + d + 3, 166, PD[1 if d < 0 else 3]); agulha(x + d, 142, 5, 18)
        # arcobotante: liga a torre ao corpo
        for i in range(60): u = i / 59; X = x - s * (27 + u * 44); y = 236 - math.sin(u * 1.57) * 46; c.box(X - 1, y, X + 1, y + 7, PD[1]); c.box(X - 1, y + 7, X + 1, y + 8, PD[4]); c.box(X - 1, y, X + 1, y, PD[0])
    # fachada central: empena, rosacea e portal
    m = (np.abs(c.xx - cx) <= 72) & (c.yy <= b) & (c.yy >= 214) | ((c.yy < 214) & (c.yy >= 142) & (np.abs(c.xx - cx) <= (c.yy - 142) * 1.0)); pedra(m, 1.2, 5)
    for s in (-1, 1):
        for i in range(74): X = cx + s * i; y = 142 + i; c.box(X - 1, y - 5, X + 1, y + 2, PD[0 if s < 0 else 1]); c.dot(X, y + 3, PD[4]); (c.ell(X, y - 7, 2.6, 3, PD) if i % 14 == 7 else None)
        x = cx + s * 70; c.idx(B_(x - 8, 196, x + 8, b), np.round((.9 if s < 0 else 2.1) + (c.xx - x) / 8 * 1.1), PD); [friso(x - 10, x + 10, y, 4) for y in (196, 262, 330)]; agulha(x, 196, 9, 34)
    c.poly([(cx, 124), (cx + 7, 134), (cx, 146), (cx - 7, 134)], VID[1])
    rx, ry = cx, 218; r_ = np.hypot(c.xx - rx, c.yy - ry); t_ = np.arctan2(c.yy - ry, c.xx - rx) / 6.2832; c.put(r_ < 41, PD[4]); c.idx(r_ < 40, np.round(.6 + (c.xx - rx + c.yy - ry) / 50 * 1.4), PD); c.put(r_ < 34, PD[5]); w_ = np.abs((t_ * 10) % 1 - .5) * 2; ip = np.floor((t_ * 10) % 10) % 2; m = (r_ > 10) & (r_ < 31) & (w_ < .74 * np.sqrt(np.clip(1 - ((r_ - 21) / 11) ** 2, 0, 1)) + .08); c.idx(m & (ip == 0), np.round(.8 + r_ / 24 + BAY[c.yy % 4, c.xx % 4]), VID); c.idx(m & (ip == 1), np.round(1 + r_ / 24 + BAY[c.yy % 4, c.xx % 4]), TEL); c.idx(r_ < 8, np.round(r_ / 5), VID)
    friso(cx - 62, cx + 62, 266, 6); [(ogiva(cx + d, 288, 6, 306), None) for d in (-50, -34, 34, 50)]
    P0 = 352; hw = 24
    for e, k in ((22, 0), (17, 3), (13, 1), (8, 4), (4, 2)): r2 = (hw + e) * 1.42; m = ((np.hypot(c.xx - (cx - hw - e + r2), c.yy - P0) < r2) & (np.hypot(c.xx - (cx + hw + e - r2), c.yy - P0) < r2) & (c.yy <= P0)) | ((np.abs(c.xx - cx) < hw + e) & (c.yy >= P0) & (c.yy <= b)); c.put(m, PD[k])
    m = ogiva(cx, P0, hw, b, 0); c.idx(m, np.round(1.3 + ((c.xx - cx + 100) % 8 < 1) * 2 + (noise(c.h, c.w, 5, 9, 3) - .5) * 1.4 + (c.xx > cx) * .5), MAD_); c.put(m & (np.abs(c.xx - cx) < 1), MAD_[5]); [c.put(m & (c.yy >= y) & (c.yy < y + 4), FER_[2]) for y in (340, 372, 404)]; c.ell(cx - 5, 388, 2.4, 2.4, VID); c.ell(cx + 5, 388, 2.4, 2.4, VID)
    for s in (-1, 1):   # panos azuis dos lados do portal
        for y in range(312, 384): 
            for x in range(-7, 8): (c.dot(cx + s * 57 + x, y, AZU_[int(np.clip(1.5 + math.sin(x / 2.4) * .8, 0, 4))]) if y < 376 + 8 * (1 - abs(x) / 7) else None)
        for i in range(9): c.box(cx + s * 57 - i * .6, 330 + i, cx + s * 57 + i * .6, 330 + i, "#f4f8ff")
        c.box(cx + s * 57 - 9, 310, cx + s * 57 + 9, 312, FER_[1])
    for i, w in enumerate((40, 46, 52)): c.box(cx - w, b - 8 + i * 3, cx + w, b - 6 + i * 3, PD[0]); c.box(cx - w, b - 6 + i * 3, cx + w, b - 6 + i * 3, PD[3])
    c.box(x0 + 1, b - 3, cx - 54, b, PD[4]); c.box(cx + 54, b - 3, x0 + 335, b, PD[4]); c.ring(PD[5]); c.eshadow(cx + 12, b + 2, 180, 8, 70)
    reg("seb_catedral", c, 14, 5, x0, b, door=6, dw=2, lit=[[168, -206], [26, -206], [310, -206], [26, -120], [310, -120], [168, -70]])
fachada()
c = C(134, 48); q = np.hypot((c.xx - 66.5) / 62, (c.yy - 20) / 15.4); z_ = np.hypot((c.xx - 66.5) / 62, (c.yy - 28) / 15.4); lado = (z_ < 1) & (q >= 1) | ((q >= 1) & (np.abs(c.xx - 66.5) < 62) & (c.yy >= 20) & (c.yy < 28)); n_ = noise(c.h, c.w, 5, 2); an_ = np.arctan2((c.yy - 20) / 15.4, (c.xx - 66.5) / 62) / 6.2832
c.idx(lado, np.round(2.4 + (n_ - .5) * 1.4 + (np.abs((an_ * 30) % 1 - .5) < .06) * 1.5), ARD_); c.idx(q < 1, np.round(1.1 + (n_ - .5) * .9 + (np.abs((an_ * 30) % 1 - .5) < .05) * 1.4), ARD_); c.put((q < .84) & (q > .81), ARD_[4]); c.idx(q < .81, np.round(1.1 + np.sin((c.yy + n_ * 7) / 1.7) * .6 + (n_ - .5)), P("#fff0c4", "#f6dc9e", "#e6c280", "#cca264", "#a47c50")); c.ring(ARD_[5]); c.eshadow(66, 34, 62, 12, 90); reg("seb_plat", c, 5, 1, 6, 36, flat=1)
