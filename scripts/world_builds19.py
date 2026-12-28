# ================================================================== Ginasio de Sylphora: no alto da Arvore
# Discos de madeira viva (aneis do tronco), flor gigante da lider, arco de galhos, canteiros, botoes de luz e o elevador de cipo.
MAD = P("#f8dca4", "#e8bf80", "#d2a062", "#b4804a", "#8c5e3a", "#5c3c2c", "#34221e"); CASQ = P("#b08a60", "#8c6a48", "#6c4e3a", "#50382e", "#382824", "#20161a")
FOLH = P("#d4f48c", "#94d858", "#58b04c", "#34884c", "#1f6044", "#103430"); PETA = P("#ffe0d0", "#ff9c90", "#f2606c", "#cc3c5c", "#942c54", "#4c1434"); PETB = P("#fbe4ff", "#e4a8f0", "#bc78d0", "#8c50a8", "#603880", "#301848"); OURO = P("#fffbd0", "#ffe468", "#f8b830", "#cc7c24", "#8c4c1c", "#4c2414")
def disco(rx, ry, esp, seed, centro=1, faixa=1):
    """tampo oval com aneis de crescimento, faixa de folhas embutida e casca grossa embaixo"""
    W_, H_ = int(rx * 2 + 14), int(ry * 2 + esp + 22); c = C(W_, H_); cx, cy = W_ / 2 - .5, ry + 6; u, v = (c.xx - cx) / rx, (c.yy - cy) / ry; r = np.sqrt(u * u + v * v); an = np.arctan2(v, u)
    # casca: a mesma elipse descendo, com sulcos verticais
    lado = np.zeros((c.h, c.w), bool)
    for q in range(esp + 1): lado |= ((c.xx - cx) / rx) ** 2 + ((c.yy - cy - q) / ry) ** 2 < 1
    topo = r < 1; m = lado & ~topo; prof = np.zeros((c.h, c.w)); borda = cy + ry * np.sqrt(np.clip(1 - u * u, 0, 1)); prof = (c.yy - borda) / esp
    sul = noise(c.h, c.w, 3.2, seed, 9); l = 1.1 + prof * 2.3 + (sul - .5) * 3 + u * .9; c.idx(m, np.round(l + BAY[c.yy % 4, c.xx % 4] * .7), CASQ); c.put(m & (sul > .8), CASQ[4])
    # tampo
    nz = noise(c.h, c.w, 26, seed + 1) + noise(c.h, c.w, 9, seed + 2) * .35; k = r * (rx / 11) + nz * 1.5; fr = k % 1; fib = noise(c.h, c.w, 2.4, seed + 3)
    l = 1.5 + r * .9 + (noise(c.h, c.w, 60, seed + 4) - .5) * 1.4 + (fib - .5) * .8 + np.where(np.floor(k) % 3 == 0, .45, 0); c.idx(topo, np.round(l + BAY[c.yy % 4, c.xx % 4] * .8), MAD[:5]); c.put(topo & (fr < 1.6 / 11 * 1.0), MAD[3]); c.put(topo & (fr >= 1.6 / 11) & (fr < 2.9 / 11), MAD[0])
    rr = random.Random(seed)
    for _ in range(7):   # rachaduras finas, do anel para fora
        a = rr.random() * 6.283; r0 = rr.uniform(.45, .62)
        for q in range(int(rx * .22)):
            R_1 = r0 + q / rx; a += rr.uniform(-.012, .012); x, y = cx + math.cos(a) * R_1 * rx, cy + math.sin(a) * R_1 * ry
            if R_1 < .8: c.dot(x, y, MAD[5]); c.dot(x + 1, y, MAD[4])
    # moldura de casca e faixa de folhas
    c.idx(topo & (r > .955), np.round(1.4 + (sul - .5) * 2.4 + (v > 0) * .8), CASQ); c.put(topo & (r > .945) & (r <= .955), CASQ[5]); c.put(topo & (r > .985) & (v < .1), CASQ[0])
    if faixa:
        e0, e1 = 1 - 34 / rx, 1 - 15 / rx; f = topo & (r > e0) & (r < e1); c.idx(f, np.full((c.h, c.w), 4), FOLH); c.put(topo & (np.abs(r - e0) < 1.1 / rx) | topo & (np.abs(r - e1) < 1.1 / rx), OURO[2]); c.put(topo & (r > e0 - 3.4 / rx) & (r < e0 - 1.1 / rx) | topo & (r > e1 + 1.1 / rx) & (r < e1 + 3.2 / rx), MAD[5])
        n = int(rx * 6.283 / 19)
        for i in range(n):   # cada folha e carimbada no angulo dela
            a = i / n * 6.283; em = (e0 + e1) / 2; x, y = cx + math.cos(a) * em * rx, cy + math.sin(a) * em * ry; tx, ty = -math.sin(a) * rx, math.cos(a) * ry; L_ = math.hypot(tx, ty); tx, ty = tx / L_, ty / L_
            s_ = ((c.xx - x) * tx + (c.yy - y) * ty) / 8.2; w_ = (-(c.xx - x) * ty + (c.yy - y) * tx) / (5.4 * (.75 + .25 * abs(tx))); q = (np.abs(s_) < 1) & (np.abs(w_) < (1 - s_ * s_) * .92); c.put(q & (w_ < 0), FOLH[1 if i % 2 else 2]); c.put(q & (w_ >= 0), FOLH[2 if i % 2 else 3]); c.put(q & (np.abs(w_) < .13), FOLH[0])
    if centro:   # rosacea: oito folhas, oito petalas e miolo dourado
        S_ = centro
        def petala(a, d0, comp, larg, P_, cont):
            x, y = cx + math.cos(a) * (d0 + comp / 2), cy + math.sin(a) * (d0 + comp / 2) * ry / rx; ca, sa = math.cos(a), math.sin(a); X, Y = c.xx - x, (c.yy - y) * rx / ry; s_ = (X * ca + Y * sa) / (comp / 2); w_ = (-X * sa + Y * ca) / (larg / 2); F_ = (1 - np.abs(s_) ** 2.2) * (.82 + .18 * -s_); q = (np.abs(s_) < 1) & (np.abs(w_) < F_); g_ = (np.abs(s_) < 1.09) & (np.abs(w_) < F_ + .16) & ~q
            c.put(g_ & topo, cont); c.idx(q, np.round(1.6 + w_ * 1.3 + s_ * .5 + BAY[c.yy % 4, c.xx % 4] * .7), P_); c.put(q & (np.abs(w_) < .07) & (s_ < .7), P_[0])
        ar = topo & (np.abs(np.hypot(c.xx - cx, (c.yy - cy) * rx / ry) - 98 * S_) < 2.6); c.put(ar, OURO[2]); ar = topo & (np.abs(np.hypot(c.xx - cx, (c.yy - cy) * rx / ry) - 104 * S_) < 1.2); c.put(ar, FOLH[4])
        for i in range(8): petala(i * math.pi / 4 + math.pi / 8, 36 * S_, 52 * S_, 27 * S_, FOLH, FOLH[5])
        for i in range(8): petala(i * math.pi / 4, 14 * S_, 50 * S_, 25 * S_, PETA if i % 2 else PETB, PETA[5])
        for R0, kk in ((19, OURO[5]), (17, OURO[2]), (12, OURO[1]), (6, OURO[3]), (4, OURO[0])): c.put(np.hypot(c.xx - cx, (c.yy - cy) * rx / ry) < R0 * S_, kk)
        for i in range(12): c.box(cx + math.cos(i * .5236) * 14 * S_, cy + math.sin(i * .5236) * 14 * S_ * ry / rx, cx + math.cos(i * .5236) * 14 * S_ + 1, cy + math.sin(i * .5236) * 14 * S_ * ry / rx + 1, OURO[4])
    # cipos e musgo caindo pela borda da frente
    c.ring(CASQ[5]); 
    for _ in range(int(rx / 4.2)):
        a = rr.uniform(.16, 2.98); x, y = cx + math.cos(a) * rx * .995, cy + math.sin(a) * ry * .995; n = rr.randrange(5, max(6, esp - 3))
        for q in range(n):
            X = x + math.sin(q / 3 + x) * 1.2; c.dot(X, y + q, FOLH[3]); c.dot(X + 1, y + q, FOLH[4])
            if q % 3 == 0: folha_(c, X + rr.choice((-2, 1)), y + q, 1 + q % 3, FOLH, rr)
        for q in range(-3, 4): folha_(c, x + q * 1.6, y - 1 + rr.randrange(3), rr.randrange(3), FOLH, rr)
    c.eshadow(cx, cy + esp + 7, rx * .985, ry * .985, 90, "#0c2420"); return c, cx, cy
def disc_reg(n, tw, th, esp, seed, rx=0, **k):   # rx: meia largura desenhada, quando a area ocupada precisa ser impar
    c, cx, cy = disco(rx or tw * 12, th * 12, esp, seed, **k); reg(n, c, tw, th, int(cx + .5) - tw * 12, int(cy) + th * 12, flat=1)
disc_reg("syl_disco", 27, 20, 30, 191, rx=312, centro=1); disc_reg("syl_disco2", 13, 9, 24, 192, centro=.44); disc_reg("syl_disco3", 9, 7, 22, 193, centro=0); c, cx, cy = disco(62, 15.4, 6, 194, centro=0, faixa=0); q_ = np.hypot((c.xx - cx) / 62, (c.yy - cy) / 15.4); c.put((q_ > .74) & (q_ < .9), FOLH[4]); c.put((q_ > .78) & (q_ < .86) & (((np.arctan2(c.yy - cy, c.xx - cx) * 7) % 1) < .7), FOLH[1]); c.put((q_ > .71) & (q_ < .745), OURO[2]); reg("syl_plat", c, 5, 1, int(cx) - 60, int(cy) + 12, flat=1)
def petalao(c, x, y, a, comp, larg, r, cont, curva=.18):
    """petala grande com volume, nervuras e ponta virada"""
    ca, sa = math.cos(a), math.sin(a); X, Y = c.xx - x, c.yy - y; s_ = (X * ca + Y * sa) / comp; w_ = (-X * sa + Y * ca) / (larg / 2) - np.sin(np.clip(s_, 0, 1) * 3.14) * curva * (1 if ca > 0 else -1)
    F_ = np.sin(np.clip(s_, 0, 1) ** .72 * 3.14) ** .6; q = (s_ > 0) & (s_ < 1) & (np.abs(w_) < F_); g_ = nd.binary_dilation(q) & ~q; c.put(g_, cont)
    l = 1.9 + w_ * (1.3 if ca > -.2 else -1.3) - s_ * .9 + np.sin(w_ * 9) * .32 + (np.abs(w_) < .1) * .8; c.idx(q, np.round(l + BAY[c.yy % 4, c.xx % 4] * .8), r[:5]); c.put(q & (s_ > .9), r[0]); return c
def florzona():
    """a flor da lider: petalas coral e orquidea em volta de um arco de galhos, com flores amarelas"""
    c = C(300, 236); cx, b = 149.5, 214; cy = 118
    tras = C(300, 236); copa_(tras, [(40, 176, 38, 26), (258, 176, 38, 26), (76, 196, 40, 22), (224, 196, 40, 22), (150, 190, 60, 28)], [FOLH[2], FOLH[3], FOLH[4], FOLH[4], FOLH[5], FOLH[5]], 81); c.over(tras)
    for a, k in ((-2.86, 1), (-.28, 1), (-2.4, 0), (-.74, 0), (-1.95, 1), (-1.19, 1), (-1.57, 0)): petalao(c, cx, cy + 22, a, 118 if k else 126, 66, PETB if k else PETA, PETA[5])
    for a, k in ((-3.06, 0), (-.08, 0), (-2.63, 1), (-.51, 1), (-2.17, 0), (-.97, 0), (-1.57, 1)): petalao(c, cx, cy + 26, a, 82, 50, PETB if k else PETA, PETA[5])
    q = np.hypot((c.xx - cx), (c.yy - cy - 18) * 1.08); c.idx(q < 40, np.round(1 + q / 40 * 3 + BAY[c.yy % 4, c.xx % 4]), OURO[:5]); c.put((q >= 40) & (q < 42), OURO[5])
    rr = random.Random(5)
    for i in range(90): a = i * 2.4; R0 = 37 * math.sqrt(i / 90); x, y = cx + math.cos(a) * R0, cy + 18 + math.sin(a) * R0 * .93; c.box(x, y, x + 1, y + 1, OURO[0] if i % 3 else OURO[4])
    # trono de galhos trancados
    t = C(300, 236)
    for s in (-1, 1):
        for q_ in range(150):
            u = q_ / 149; x = cx + s * (62 - 26 * math.sin(u * 1.6)); y = b - u * 118; w = 7.5 - 3.4 * u; X = x + math.sin(u * 15) * 4
            for z in range(int(-w), int(w) + 1): t.dot(X + z, y, CASQ[int(np.clip(1.6 + z / w * 1.7 + (.8 if (q_ + z) % 7 == 0 else 0), 0, 4))])
            X = x - math.sin(u * 15) * 5; w *= .55
            for z in range(int(-w), int(w) + 1): t.dot(X + z, y, CASQ[int(np.clip(1 + z / max(1, w) * 1.6, 0, 4))])
    t.ring(CASQ[5]); c.over(t)
    frente = C(300, 236); copa_(frente, [(34, 204, 32, 16), (266, 204, 32, 16), (84, 210, 26, 11), (216, 210, 26, 11)], FOLH, 82); c.over(frente)
    N = C(300, 236)
    for x, y, r_ in ((62, 108, 9), (238, 108, 9), (24, 190, 8), (278, 190, 8), (90, 202, 7), (210, 202, 7), (52, 206, 6), (248, 206, 6), (108, 92, 7), (192, 92, 7)):
        for i in range(5): a = -1.57 + i * 1.2566; N.ell(x + math.cos(a) * r_ * .72, y + math.sin(a) * r_ * .72, r_ * .52, r_ * .52, OURO[:5])
        N.ell(x, y, r_ * .34, r_ * .34, [OURO[0], OURO[0], OURO[3], OURO[3], OURO[4]])
    N.ring(OURO[5]); c.over(N); c.eshadow(cx, b + 4, 138, 12, 80); reg("syl_flor", c, 11, 2, 18, b)
florzona()
def botao():   # lampada: botao de flor aceso num caule
    c = C(40, 72); b = 64
    for y in range(24, b): X = 19 + math.sin(y / 9) * 2; c.box(X - 1, y, X + 1, y, FOLH[3]); c.dot(X - 1, y, FOLH[1]); c.dot(X + 1, y, FOLH[4])
    c.ell(13, 48, 6, 3, FOLH); c.ell(26, 54, 6, 3, FOLH); c.ell(19, b - 2, 9, 4, FOLH, .5, 3)
    for a, k in ((-2.7, 0), (-.44, 0), (-2.1, 1), (-1.04, 1), (-1.57, 0)): petalao(c, 19.5, 27, a, 20, 13, PETB if k else PETA, PETA[5], .05)
    c.ell(19.5, 20, 5, 5.4, [OURO[0], OURO[0], OURO[1], OURO[2], OURO[3]]); c.ring(FOLH[5]); c.eshadow(20, b + 2, 12, 4, 80); reg("syl_botao", c, 1, 1, 8, b, light="w"); return c
botao()
def canteiro(w, seed):
    c = C(w * 24 + 16, 54); b = 46; x0, x1 = 8, w * 24 + 7
    n = noise(c.h, c.w, 3, seed, 5); m = (c.yy >= b - 13) & (c.yy <= b) & (c.xx >= x0) & (c.xx <= x1); c.idx(m, np.round(1 + (c.yy - b + 13) / 13 * 2.2 + (n - .5) * 2.4), CASQ); c.box(x0, b - 13, x1, b - 12, CASQ[0]); c.box(x0, b - 6, x1, b - 6, CASQ[4]); c.ring(CASQ[5])
    copa_(c, [(x0 + 8 + i * 13, b - 19 - (i % 2) * 3, 11, 9) for i in range(int((w * 24 - 4) / 13))], FOLH, seed); rr = random.Random(seed)
    for i in range(w * 3):
        x = x0 + 5 + i * 8 + rr.randrange(-1, 2); y = b - 22 - rr.randrange(0, 8); r_ = (PETA, OURO, PETB)[i % 3]
        for a, z in ((-1, 0), (1, 0), (0, -1), (0, 1)): c.box(x + a * 2, y + z * 2, x + a * 2 + 1, y + z * 2 + 1, r_[1 if a + z < 0 else 2])
        c.box(x, y, x + 1, y + 1, OURO[0] if r_ is not OURO else OURO[3])
    c.eshadow(c.w / 2, b + 1, w * 12 + 3, 5, 70); reg(f"syl_cant{w}", c, w, 1, 8, b)
canteiro(3, 71); canteiro(2, 72)
def arco():   # portal de galhos vivos na entrada da arena; passagem no meio
    c = C(200, 150); b = 140; cx = 99.5; t = C(200, 150)
    for s in (-1, 1):
        for q in range(260):
            u = q / 259; a = 3.1416 * (.5 + .5 * (1 - u)) if s < 0 else 3.1416 * .5 * u; 
            y = b - min(1, u * 1.7) * 62 - max(0, u - .588) * 0; 
            if u < .55: x = cx + s * (74 + math.sin(u * 9) * 3); y = b - u / .55 * 66
            else: z = (u - .55) / .45 * 1.5708; x = cx + s * 74 * math.cos(z); y = b - 66 - 50 * math.sin(z)
            w = 8 - 4.4 * u
            for z_ in range(int(-w), int(w) + 1):
                if u < .55: t.dot(x + z_, y, CASQ[int(np.clip(1.6 + z_ / w * 1.8 + (.9 if (q + z_ * 2) % 9 == 0 else 0), 0, 4))])
                else: t.dot(x, y + z_, CASQ[int(np.clip(1.4 + z_ / w * 1.8 + (.9 if (q + z_) % 9 == 0 else 0), 0, 4))]); t.dot(x + 1, y + z_, CASQ[int(np.clip(1.6 + z_ / w * 1.8, 0, 4))])
    t.ring(CASQ[5]); c.over(t); copa_(c, [(30, 62, 20, 14), (170, 62, 20, 14), (54, 34, 24, 15), (146, 34, 24, 15), (100, 22, 34, 15), (22, 132, 14, 8), (178, 132, 14, 8)], FOLH, 88)
    pl = C(200, 150); pl.ell(cx, 32, 17, 17, [OURO[0], OURO[1], OURO[2], OURO[3], OURO[4]]); pl.ell(cx, 32, 13.4, 13.4, [FOLH[1], FOLH[2], FOLH[3], FOLH[4], FOLH[4]]); pl.ring(OURO[5])
    for i, l in enumerate(("......##", "....####", "..######", ".####.##", ".##.####", "###.###.", "##.####.", "#.####..", "#.##....")): [pl.box(cx - 7 + j * 1.8, 24 + i * 1.8, cx - 6 + j * 1.8, 25 + i * 1.8, "#fbfff0") for j, z in enumerate(l) if z == "#"]
    c.over(pl); N = C(200, 150)
    for x, y in ((34, 56), (62, 30), (138, 30), (166, 56), (24, 126), (176, 126)):
        for i in range(5): a = -1.57 + i * 1.2566; N.ell(x + math.cos(a) * 4.4, y + math.sin(a) * 4.4, 3.2, 3.2, (OURO if x != 62 and x != 138 else PETA)[:5])
        N.ell(x, y, 2, 2, [OURO[0]] * 5)
    N.ring(OURO[5]); c.over(N); reg("syl_arco", c, 7, 1, 16, b, gap=[1, 5])
arco()
def elevador():   # cesto de madeira pendurado por cipos num galho florido
    c = C(116, 150); b = 138; cx = 57.5
    for x in (27, 88):
        for y in range(18, b - 24): X = x + math.sin(y / 8 + x) * 1.6; c.box(X - 1, y, X + 1, y, FOLH[3]); c.dot(X - 1, y, FOLH[1]); c.dot(X + 1, y, FOLH[4])
    q = np.hypot((c.xx - cx) / 45, (c.yy - b + 10) / 13); lado = np.zeros_like(q, bool)
    for z in range(10): lado |= np.hypot((c.xx - cx) / 45, (c.yy - b + 10 - z) / 13) < 1
    c.idx(lado, np.round(1.4 + (noise(c.h, c.w, 3, 4, 6) - .5) * 3 + (c.yy - b) / 9), CASQ); c.idx(q < 1, np.round(1.2 + q * 1.4 + BAY[c.yy % 4, c.xx % 4]), MAD[:5]); c.put((q < 1) & ((q * 6) % 1 < .18), MAD[4]); c.put((q > .9) & (q < 1), CASQ[1])
    for s in (-1, 1):   # corrimao trancado
        for i in range(34): x = cx + s * (45 - i * .62); y = b - 14 - i * .16; c.box(x, y - 22, x, y - 20, CASQ[1 if i % 4 else 3]); (c.box(x, y - 20, x + 1, y, CASQ[2]) if i % 8 == 0 else None)
    c.ring(CASQ[5]); g = C(116, 150)
    for x in range(8, 108): y = 16 + math.sin(x / 17) * 3; g.box(x, y - 4, x, y + 4, CASQ[3]); g.box(x, y - 4, x, y - 2, CASQ[1]); g.dot(x, y + 1, CASQ[2 if x % 5 else 4])
    g.ring(CASQ[5]); c.over(g); copa_(c, [(20, 18, 18, 13), (96, 18, 18, 13), (58, 13, 26, 11)], FOLH, 90); N = C(116, 150)
    for x, y, r_ in ((14, 24, OURO), (40, 18, PETA), (76, 18, PETB), (100, 26, OURO)):
        for i in range(5): a = -1.57 + i * 1.2566; N.ell(x + math.cos(a) * 4, y + math.sin(a) * 4, 3, 3, r_[:5])
        N.ell(x, y, 1.8, 1.8, [OURO[0]] * 5)
    N.ring("#4c2414"); c.over(N); c.eshadow(cx, b + 3, 50, 8, 90); reg("syl_elev", c, 3, 1, 22, b, door=1); k = C(116, 60); k.a = c.a[b - 40:b + 12].copy(); k.h = k.a.shape[0]; k.a[:4][k.a[:4, :, 1] > k.a[:4, :, 0]] = 0; reg("syl_cesto", k, 3, 1, 22, 40, flat=1)
elevador()
def estandarte():
    c = C(34, 88); b = 80; c.box(15, 8, 17, b, MAD[4]); c.box(15, 8, 15, b, MAD[1]); c.ell(16, 7, 4, 4, OURO[:5]); 
    for y in range(14, 58):
        h = 11 if y < 48 else 11 - abs(0) ; e = 0 if y < 48 else (y - 48)
        for x in range(5, 28):
            if y >= 48 and abs(x - 16) < 0: continue
            if y >= 48 and (abs(x - 10.5) > 5.5 - e * .55 and abs(x - 21.5) > 5.5 - e * .55): continue
            c.dot(x, y, OURO[2] if x in (5, 27) or y in (14, 15) else FOLH[3 if (x + int(math.sin(y / 5) * 2)) % 9 > 2 else 4] if x > 19 else FOLH[2 if (x + int(math.sin(y / 5) * 2)) % 9 > 2 else 3])
    for i, l in enumerate(("....##", "..####", ".###.#", "###.##", "##.###", "#.###.", "#.#...")): [c.box(10 + j * 2, 24 + i * 2, 11 + j * 2, 25 + i * 2, "#fbfff0") for j, z in enumerate(l) if z == "#"]
    c.ring(FOLH[5]); c.eshadow(17, b + 1, 8, 3, 80); reg("syl_estand", c, 1, 1, 5, b)
estandarte()
def galho():   # galho da Arvore que segura o elevador: sai da copa e passa por cima da trilha (canto no mundo: 1180, 250)
    c = C(366, 300); O = (1180, 250); rr = random.Random(77)
    pt = lambda t: ((1 - t) ** 2 * 1184 + 2 * t * (1 - t) * 1330 + t * t * 1520 - O[0], (1 - t) ** 2 * 262 + 2 * t * (1 - t) * 306 + t * t * 372 - O[1])
    for x in (1421, 1482):   # cordas de cipo
        for y in range(118, 299): X = x - O[0] + math.sin(y / 8 + x) * 1.6; c.box(X - 1, y, X + 1, y, FOLH[3]); c.dot(X - 1, y, FOLH[1]); c.dot(X + 1, y, FOLH[4]); (folha_(c, X + rr.choice((-3, 1)), y, 1 + y % 2, FOLH, rr) if y % 13 == 0 else None)
    for i in range(700):
        t = i / 699; x, y = pt(t); r = 11 - 5.5 * t + math.sin(t * 23) * .7
        for q in range(int(-r), int(r) + 1): c.dot(x, y + q, CASQ[int(np.clip(round(1.9 + q / r * 1.9 + math.sin(t * 61 + q * .7) * .7), 0, 4))])
    c.ring(CASQ[5]); copa_(c, [(30, 18, 34, 17), (112, 58, 22, 11), (326, 116, 36, 20), (232, 104, 30, 16), (282, 98, 38, 19), (300, 124, 30, 14)], FOLH, 78)
    for x, y, R_ in ((228, 108, PETA), (264, 100, OURO), (306, 122, PETB), (338, 114, PETA), (112, 60, OURO)):
        N = C(366, 300)
        for i in range(5): a = -1.57 + i * 1.2566; N.ell(x + math.cos(a) * 4, y + math.sin(a) * 4, 3, 3, R_[:5])
        N.ell(x, y, 1.8, 1.8, [OURO[0]] * 5); N.ring("#4c2414"); c.over(N)
    reg("syl_galho", c, 3, 1, 59 * 24 - O[0], 28 * 24 - O[1], ghost=1)
galho()
