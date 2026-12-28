# ================================================================== Grande Concha por dentro: Ginasio de Nerona
# Arena de mosaico, concha gigante com perola, recifes, algas compridas, luminaria de perola, portal de coral e estandarte.
NAC = P("#fff8f0", "#ffdcd8", "#f4b0bc", "#cc82a4", "#905888", "#4a2c58"); PERO = P("#ffffff", "#ecf6ff", "#c8daf4", "#9cacd8", "#6c74ac", "#343462"); TUR = P("#d4fff4", "#84ecdc", "#40c0c4", "#268ca4", "#1c5c80", "#102c4c")
CRL = P("#ffe0c0", "#ffa884", "#f46c5c", "#c43c50", "#842848", "#3c142c"); ANE = P("#fce0ff", "#dca4f4", "#a86cd8", "#7844ac", "#4c2c7c", "#24143c"); LIM = P("#f4ffb0", "#c0ec68", "#78bc4c", "#448848", "#285844", "#122c30"); SOLA = P("#fff8c8", "#ffe070", "#f8ac38", "#c87428", "#844420", "#3c1c14"); ARE = P("#fff4d4", "#f4dcb0", "#dcb888", "#b48c68", "#846054", "#463038")
def ramo(c, x, y, h, r, rr, w=3, a=-1.57):   # coral de galhos
    n = max(4, int(h)); X, Y = x, y
    for i in range(n):
        a += rr.uniform(-.16, .16); X += math.cos(a) * .9; Y += math.sin(a) * .9; W_ = max(1, w * (1 - i / n * .45))
        for z in np.arange(-W_ / 2, W_ / 2 + .5): c.dot(X + z, Y, r[int(np.clip(1.4 + z / W_ * 3.2 + (.4 if i < n * .4 else 0), 0, 4))])
        if w > 1.6 and i in (int(n * .34), int(n * .62)):
            for s in (-1, 1): ramo(c, X, Y, h * .45, r, rr, w * .72, -1.57 + s * rr.uniform(.5, .95))
    c.box(X - 1, Y - 1, X, Y - 1, r[0])
def leque(c, x, y, R_, r, rr):   # gorgonia: leque rendado
    for k in range(13):
        a = -1.57 + (k - 6) * .19; X, Y = x, y
        for i in range(int(R_ * (1 - abs(k - 6) * .035))): X += math.cos(a); Y += math.sin(a); a += rr.uniform(-.05, .05); c.dot(X, Y, r[1 if k < 5 else 2 if k < 9 else 3]); (c.dot(X + 1, Y, r[2 if k < 6 else 3]) if i % 5 < 2 or i < R_ * .3 else None); (c.dot(X + (-1) ** i, Y - 1, r[2]) if i % 4 == 0 else None)
def tubos(c, x, y, L, r):   # esponjas em tubo
    for dx, h, w in sorted(L, key=lambda q: -q[1]):
        for j in range(h): [c.dot(x + dx + z, y - j, r[int(np.clip(1.2 + z / w * 3.6 + (j % 7 == 0) * .7, 0, 4))]) for z in range(-(w // 2), w - w // 2)]
        c.ell(x + dx, y - h, w / 2 + .5, 2, [r[0]] * 5); c.box(x + dx - w // 2 + 1, y - h, x + dx + w // 2 - 1, y - h, r[4])
def cerebro(c, x, y, a, b, r, seed):
    n = noise(c.h, c.w, 4, seed); m = (((c.xx - x) / a) ** 2 + ((c.yy - y) / b) ** 2 < 1) & (c.yy <= y + b * .45); l = 1.5 + (c.xx - x) / a * 1 + (c.yy - y) / b * 1.5; c.idx(m, np.round(l + BAY[c.yy % 4, c.xx % 4] * .7), r[:5]); c.put(m & (np.abs(((n * 7) % 1) - .5) < .14), r[4]); c.put(m & (np.abs(((n * 7) % 1) - .8) < .1), r[0])
def anemona(c, x, y, R_, r, rr):
    for k in range(int(R_ * 2.6)):
        a = -3.0 + k / (R_ * 2.6) * 2.86; L_ = R_ * rr.uniform(.8, 1.1); q = rr.uniform(-.3, .3)
        for i in range(int(L_)): X, Y = x + math.cos(a + q * i / L_) * i, y + math.sin(a + q * i / L_) * i * .82; c.dot(X, Y, r[3 if i < L_ * .35 else 2 if i < L_ * .75 else 1]); 
        c.box(X, Y, X + 1, Y, r[0])
    c.ell(x, y + 1, R_ * .55, R_ * .3, r[1:] + [r[-1]] if isinstance(r, list) else r)
def kelp(c, x, y, h, r, rr, f=1):
    ph = rr.random() * 6
    for j in range(h):
        X = x + math.sin(j / 15 + ph) * 4 * (j / h + .2); c.box(X, y - j, X + 1, y - j, r[3]); c.dot(X, y - j, r[2])
        if j % 8 == 4:
            s = 1 if (j // 8) % 2 else -1; L_ = 13 - j / h * 6
            for i in range(int(L_)):
                W_ = 2.4 * math.sin((i + 1) / (L_ + 1) * 3.14) + .6
                for z in range(int(-W_), int(W_) + 1): c.dot(X + s * i + (s > 0), y - j - i * .55 + z, r[int(np.clip(1.6 + z / W_ * 1.3 + i / L_ * -.6, 0, 4))])
def leque_concha(c, cx, by, rx, ry, r, n=15, abre=2.62, faixa=5):
    """vieira aberta em leque: gomos convexos saindo da base, faixas de crescimento e borda ondulada"""
    X, Y = (c.xx - cx) / rx, (by - c.yy) / ry; R_ = np.hypot(X, Y); A = np.arctan2(X, Y + 1e-6); g = (A / abre + .5) * n; u = (g % 1) * 2 - 1
    borda = 1 - .055 * np.abs(u) ** 2.4 - .10 * (np.abs(A) / (abre / 2)) ** 3; m = (R_ < borda) & (np.abs(A) < abre / 2) & (Y > -.02)
    nz = noise(c.h, c.w, 5, int(cx) + n); l = 1.15 + u * 1.25 + np.abs(u) ** 5 * 1.5 + (1 - R_) * 1.25 + (A / abre) * .7 + (nz - .5) * .6 + np.where(((R_ + (nz - .5) * .02) * faixa * 1.7) % 1 < .2, .75, 0)
    c.idx(m, np.round(l + BAY[c.yy % 4, c.xx % 4] * .75), r[:5]); c.put(m & (np.abs(u) > .93) & (R_ > .12), r[4]); c.put(m & (R_ > borda - .025), r[0]); return m
def mosaico(rx, ry, esp, seed, centro=1):
    """tampo oval: mosaico de pastilhas em aneis, faixa de ondas e lateral em camadas de concha com corais"""
    W_, H_ = int(rx * 2 + 14), int(ry * 2 + esp + 22); c = C(W_, H_); cx, cy = W_ / 2 - .5, ry + 6; u, v = (c.xx - cx) / rx, (c.yy - cy) / ry; r = np.sqrt(u * u + v * v); an = np.arctan2(v, u); topo = r < 1; rr = random.Random(seed)
    lado = np.zeros((c.h, c.w), bool)
    for z in range(1, esp + 1): lado |= np.hypot(u, (c.yy - z - cy) / ry) < 1
    lado &= ~topo; prof = c.yy - (cy + ry * np.sqrt(np.clip(1 - u * u, 0, 1))); nz = noise(c.h, c.w, 9, seed + 1)
    c.idx(lado, np.round(1.2 + prof / esp * 2.4 + u * .8 + np.where((prof + nz * 5) % 6 < 1.5, 1, 0) + BAY[c.yy % 4, c.xx % 4] * .7), NAC); c.put(lado & ((prof + nz * 5) % 6 > 5), NAC[0])
    # pastilhas
    k = np.floor(r * rx / 11); per = np.maximum(6, np.round(k * 6.283 * .8)); q = (an / 6.2832 + .5) * per + (k % 2) * .5; ia = np.floor(q); fa = q - ia; fr = (r * rx / 11) % 1
    cor = (np.sin(k * 12.9898 + ia * 78.233 + seed) * 43758.5) % 1; l = 1.25 + (cor - .5) * 1.7 + u * .35 + v * .5; c.idx(topo, np.round(l + BAY[c.yy % 4, c.xx % 4] * .45), [PERO[1], TUR[1], TUR[2], TUR[3]]); c.put(topo & (cor > .93), NAC[2]); c.put(topo & (cor < .05), PERO[0])
    ra = np.maximum(r * rx, 1) * 6.283 / per; c.put(topo & ((fr < .13) | (fa * ra < 1.15)), TUR[4]); c.put(topo & (fr >= .13) & (fr < .24) & (cor > .3), TUR[0])
    # faixa de ondas
    e0, e1 = 1 - 36 / rx, 1 - 13 / rx; f = topo & (r > e0) & (r < e1); s_ = (r - e0) / (e1 - e0); n = int(rx * 6.283 / 30); w = (an / 6.2832 + .5) * n % 1; c.put(f, TUR[4]); cr = .42 + .34 * np.sin(w * 6.283); c.put(f & (s_ < cr), TUR[2]); c.put(f & (s_ < cr) & (s_ > cr - .16), PERO[0]); c.put(f & (s_ < cr - .34), TUR[1]); c.put(f & (np.hypot((w - .74) * 30, (s_ - .74) * 22 * .8) < 2.1), PERO[1])
    for e in (e0, e1): c.put(topo & (np.abs(r - e) < 1.5 / rx), SOLA[2])
    c.put(topo & (r > e0 - 4 / rx) & (r < e0 - 1.5 / rx) | topo & (r > e1 + 1.5 / rx) & (r < e1 + 3.4 / rx), TUR[5]); c.idx(topo & (r > e1 + 3.4 / rx), np.round(1.3 + v * .9 + ((an * n) % 1 < .2) * 1.2 + BAY[c.yy % 4, c.xx % 4] * .6), NAC); c.put(topo & (r > .988) & (v < .1), NAC[0])
    np_ = int(rx * 6.283 / 62)
    for i in range(np_): a = i / np_ * 6.283; em = 1 - 6.6 / rx; c.ell(cx + math.cos(a) * em * rx, cy + math.sin(a) * em * ry, 3.2, 2.8, PERO[:5]); c.dot(cx + math.cos(a) * em * rx - 1, cy + math.sin(a) * em * ry - 1, "#ffffff")
    if centro:   # brasao: vieira deitada no piso, dentro de um anel dourado
        S = centro; R2 = np.hypot(c.xx - cx, (c.yy - cy) * rx / ry); c.put(R2 < 112 * S, TUR[4]); c.idx(R2 < 106 * S, np.round(1.5 + R2 / 106 / S * 1.8 + BAY[c.yy % 4, c.xx % 4] * .8), [TUR[1], TUR[2], TUR[3], TUR[4], TUR[4]]); c.put(np.abs(R2 - 108 * S) < 2.4, SOLA[2]); c.put(np.abs(R2 - 101 * S) < 1, TUR[0])
        k_ = C(c.w, c.h); leque_concha(k_, cx, cy + 56 * S * ry / rx, 92 * S, 134 * S * ry / rx, NAC, 11, 2.3, 4); k_.ring(NAC[5]); c.over(k_); k_ = C(c.w, c.h)
        for s in (-1, 1): k_.ell(cx + s * 20 * S, cy + 58 * S * ry / rx, 17 * S, 8 * S, NAC[1:] + [NAC[5]] if isinstance(NAC, list) else NAC)
        k_.ell(cx, cy + 54 * S * ry / rx, 14 * S, 12 * S, PERO[:5]); k_.ring(NAC[5]); c.over(k_); c.box(cx - 5 * S, cy + 47 * S * ry / rx, cx - 2 * S, cy + 49 * S * ry / rx, "#ffffff")
    c.ring(NAC[5])
    for i in range(int(rx / 6)):   # corais e algas agarrados na lateral
        a = rr.uniform(.2, 2.94); x, y = cx + math.cos(a) * rx * .995, cy + math.sin(a) * ry + rr.randrange(5, esp - 2) if esp > 8 else cy + math.sin(a) * ry + 4; t = rr.randrange(4); K = C(c.w, c.h)
        if t == 0: ramo(K, x, y + 4, 8, rr.choice((CRL, SOLA, ANE)), rr, 2)
        elif t == 1: K.ell(x, y, 4, 3, rr.choice((ANE, LIM, CRL))[:5]); K.dot(x, y, "#fff8e8")
        elif t == 2: [K.box(x + math.sin(q / 2) * 1.2, y + q, x + 1 + math.sin(q / 2) * 1.2, y + q, LIM[2 if q % 3 else 1]) for q in range(9)]
        else: K.ell(x, y, 2.4, 2.4, SOLA[:5])
        K.ring(NAC[5]); c.over(K)
    c.eshadow(cx, cy + esp + 7, rx * .985, ry * .985, 90, "#0c2040"); return c, cx, cy
def mos_reg(n, tw, th, esp, seed, rx=0, **k): c, cx, cy = mosaico(rx or tw * 12, th * 12, esp, seed, **k); reg(n, c, tw, th, int(cx + .5) - tw * 12, int(cy) + th * 12, flat=1)
mos_reg("son_disco", 27, 20, 26, 201, rx=312, centro=1); mos_reg("son_disco2", 9, 7, 16, 202, centro=.42)
def trono():   # a concha gigante atras do lider
    c = C(364, 256); cx, b = 181.5, 234; rr = random.Random(21); t = C(364, 256)
    for x, h in ((44, 150), (66, 112), (320, 150), (298, 116), (26, 88), (336, 92)): kelp(t, x, b - 8, h, LIM, rr)
    t.ring(LIM[5]); c.over(t); t = C(364, 256); leque_concha(t, cx, b - 34, 142, 192, NAC, 17, 2.7, 6); t.ring(NAC[5]); c.over(t)
    t = C(364, 256)   # valva de baixo: labio largo
    q = np.hypot((t.xx - cx) / 104, (t.yy - b + 26) / 30); g = (t.xx - cx) / 104 * 8; w = np.abs((g % 1) * 2 - 1); m = (q < 1 - .08 * w) & (t.yy > b - 40); t.idx(m, np.round(1.1 + q * 1.6 + w * 1.1 + (t.xx - cx) / 104 * .6 + BAY[t.yy % 4, t.xx % 4] * .7), NAC); t.put((np.hypot((t.xx - cx) / 88, (t.yy - b + 34) / 18) < 1), ANE[3]); t.idx(np.hypot((t.xx - cx) / 82, (t.yy - b + 32) / 14) < 1, np.round(1 + np.hypot((t.xx - cx) / 82, (t.yy - b + 32) / 14) * 2.4 + BAY[t.yy % 4, t.xx % 4]), ANE); t.ring(NAC[5]); c.over(t)
    t = C(364, 256); t.ell(cx, b - 62, 31, 30, PERO[:5]); q = np.hypot(t.xx - cx + 10, t.yy - b + 73); t.put(q < 8, "#ffffff"); q = np.hypot(t.xx - cx - 6, t.yy - b + 52); t.put((q > 17) & (q < 19.4) & (t.xx > cx + 6) & (t.yy > b - 56), NAC[1]); t.ring(PERO[5]); c.over(t)
    for x, k in ((50, 0), (313, 0), (84, 1), (279, 1), (108, 2), (256, 2), (28, 3), (334, 3)):
        K = C(364, 256)
        if k == 0: ramo(K, x, b, 58, CRL, rr, 7)
        elif k == 1: leque(K, x, b, 44, ANE, rr)
        elif k == 2: tubos(K, x, b, [(-7, 26, 7), (1, 36, 8), (9, 20, 6)], SOLA)
        else: cerebro(K, x, b - 6, 15, 12, LIM, x)
        K.ring((CRL, ANE, SOLA, LIM)[k][5]); c.over(K)
    for x in (70, 96, 268, 296): K = C(364, 256); anemona(K, x, b - 1, 12, CRL if x % 4 else TUR, rr); K.ring(CRL[5]); c.over(K)
    c.eshadow(cx, b + 3, 146, 12, 80); reg("son_concha", c, 11, 2, 50, b)
trono()
def perola():   # luminaria: perola acesa numa conchinha, sobre haste de coral
    c = C(44, 74); b = 66; rr = random.Random(4)
    for y in range(34, b): X = 21 + math.sin(y / 7) * 1.5; [c.dot(X + z, y, CRL[int(np.clip(1.6 + z, 0, 4))]) for z in range(-2, 3)]
    ramo(c, 17, 58, 13, CRL, rr, 2.4, -2.4); ramo(c, 25, 54, 13, CRL, rr, 2.4, -.8); c.ell(21.5, b - 2, 10, 4, ARE[:5]); leque_concha(c, 21.5, 36, 18, 30, NAC, 7, 2.5, 3); c.ell(21.5, 35, 12, 4.4, NAC[1:5] + [NAC[4]] if isinstance(NAC, list) else NAC); c.ell(21.5, 27, 7.4, 7.2, PERO[:5]); c.box(18, 22, 20, 24, "#ffffff"); c.ring(NAC[5]); c.eshadow(22, b + 2, 12, 4, 80); reg("son_perola", c, 1, 1, 10, b, light="b")
perola()
def recife(n, w, seed, alto=0):   # canteiro de corais
    c = C(w * 24 + 28, 96); b = 86; rr = random.Random(seed); x0 = 14; c.ell(x0 + w * 12, b - 3, w * 12 + 8, 7, ARE[:5]); nz = noise(c.h, c.w, 3, seed); c.put((c.a[..., 3] > 0) & (nz > .72), ARE[3]); c.ring(ARE[5]); T_ = [0, 1, 2, 3, 4, 5]; rr.shuffle(T_); N_ = w * 2 + 1
    for i in sorted(range(N_), key=lambda i: i % 2 == 0): 
        x = x0 + 4 + i * (w * 24 - 8) / (N_ - 1); y = b - (8 if i % 2 else 2); k = T_[i % 6]; K = C(c.w, c.h); r = (CRL, ANE, SOLA, TUR, LIM)[rr.randrange(5)]; z = 1.35 if i % 2 else 1
        if k == 0: ramo(K, x, y, 26 * z, r, rr, 5)
        elif k == 1: leque(K, x, y, 24 * z, r, rr)
        elif k == 2: tubos(K, x, y, [(-6, int(14 * z), 6), (1, int(22 * z), 7), (8, int(11 * z), 5)], r)
        elif k == 3: cerebro(K, x, y - 5, 11, 10, r, seed + i)
        elif k == 4: anemona(K, x, y, 12, r, rr)
        else: kelp(K, x, y, int(40 * z), LIM, rr); r = LIM
        K.ring(r[5]); c.over(K)
    c.eshadow(c.w / 2, b + 3, w * 12 + 6, 5, 70); reg(n, c, w, 1, x0, b)
recife("son_rec3a", 3, 31); recife("son_rec3b", 3, 47); recife("son_rec2a", 2, 52); recife("son_rec2b", 2, 68); recife("son_rec1", 1, 75)
def floresta(n, seed, h, k):   # algas compridas
    c = C(64, h + 26); b = h + 16; rr = random.Random(seed)
    for i in range(k): kelp(c, 20 + i * 24 / max(1, k - 1), b - (i % 2) * 3, int(h * rr.uniform(.72, 1)), LIM, rr)
    c.ring(LIM[5]); c.ell(32, b, 14, 4, ARE[:5]); c.eshadow(32, b + 3, 16, 4, 70); reg(n, c, 1, 1, 20, b)
floresta("son_kelp0", 11, 104, 3); floresta("son_kelp1", 12, 78, 3); floresta("son_kelp2", 13, 128, 4)
def portal():   # portal de coral, com vieira e gota no alto; passagem no meio
    c = C(208, 164); b = 152; cx = 103.5; rr = random.Random(9)
    for s in (-1, 1):
        t = C(208, 164)
        for q in range(300):
            u = q / 299
            if u < .55: x = cx + s * (74 + math.sin(u * 11) * 3); y = b - u / .55 * 72
            else: z = (u - .55) / .45 * 1.5708; x = cx + s * 74 * math.cos(z); y = b - 72 - 46 * math.sin(z)
            w = 10 - 4.5 * u
            for z_ in range(int(-w), int(w) + 1):
                l = CRL[int(np.clip(1.5 + z_ / w * 1.8 + (.9 if (q * 2 + z_ * 3) % 17 < 3 else 0), 0, 4))]; t.dot(*((x + z_, y) if u < .55 else (x, y + z_)), l); (t.dot(x + 1, y + z_, l) if u >= .55 else None)
        for h, d in ((36, 1), (62, 1), (50, -1)): ramo(t, cx + s * (74 + d * 6), b - h, 20, CRL, rr, 3.4, -1.57 + s * d * .8)
        t.ring(CRL[5]); c.over(t)
    for x, y, r in ((24, b, TUR), (184, b, TUR), (44, b + 2, SOLA), (164, b + 2, SOLA)): K = C(208, 164); anemona(K, x, y, 13, r, rr); K.ring(r[5]); c.over(K)
    K = C(208, 164); leque_concha(K, cx, 58, 40, 52, NAC, 9, 2.5, 4); K.ell(cx, 58, 15, 6, NAC[:5]); K.ring(NAC[5]); c.over(K); K = C(208, 164)
    for i in range(22): w = 9 * math.sin(min(1, i / 13) * 1.57) if i < 14 else 9 * math.sqrt(max(0, 1 - ((i - 13) / 8.6) ** 2)); K.box(cx - w, 24 + i, cx + w, 24 + i, TUR[2] if i > 5 else TUR[1]); K.box(cx + w * .4, 24 + i, cx + w, 24 + i, TUR[3])
    K.box(cx - 5, 36, cx - 3, 40, "#ffffff"); K.ring(TUR[5]); c.over(K); reg("son_portal", c, 7, 1, 20, b, gap=[1, 5])
portal()
def estand():
    c = C(48, 100); b = 92; 
    for y in range(12, b): [c.dot(23 + z, y, ARE[int(np.clip(2 + z, 0, 4))]) for z in range(-1, 2)]
    c.box(7, 16, 40, 18, ARE[2]); c.box(7, 16, 40, 16, ARE[0]); c.ell(23.5, 10, 4.5, 4.5, PERO[:5]); t = C(48, 100)
    for y in range(19, 68):
        e = 0 if y < 54 else abs(y - 54); x0, x1 = 9, 38
        for x in range(x0, x1 + 1):
            if y > 58 + 8 * abs(math.sin((x - 9) / 29 * 6.283)): continue
            t.dot(x, y, TUR[int(np.clip(2 + math.sin((x + y * .1) / 4.4) * .9, 1, 4))])
    t.box(9, 19, 38, 20, SOLA[2]); 
    for i in range(18): w = 7 * math.sin(min(1, i / 11) * 1.57) if i < 12 else 7 * math.sqrt(max(0, 1 - ((i - 11) / 6.6) ** 2)); t.box(23.5 - w, 28 + i, 23.5 + w, 28 + i, "#f4ffff")
    t.box(20, 38, 21, 41, TUR[2]); c.over(t); c.ring(TUR[5]); c.eshadow(24, b + 2, 9, 3, 80); reg("son_estand", c, 1, 1, 12, b)
estand()
c, cx, cy = mosaico(62, 15.4, 6, 209, centro=0); reg("son_plat", c, 5, 1, int(cx) - 60, int(cy) + 12, flat=1)
