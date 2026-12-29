# ================================================================== Arkadora: a cidade das fazendas, a oeste do Sítio
# madeira pintada, telhado de palha ou de tábua, varandas, feno e muito pasto
PALHA_ = P("#fff0b0", "#ecd07c", "#cca854", "#a07c38", "#74562a", "#3c2814"); SALVIA = P("#eef4dc", "#d0dcb4", "#a8bc8c", "#7c9468", "#586c4c", "#26301f"); CREME_ = P("#fffaea", "#f4e6c8", "#dcc6a0", "#b49c78", "#887058", "#3c2c24")
MUSG_ = P("#a8c484", "#7ca25c", "#587c44", "#3e5c36", "#2a4028", "#141f14"); CORAL_ = P("#ffc0a0", "#ec8c68", "#c8644c", "#983f3a", "#6c2c30", "#30121a"); AZUL_ = P("#c4dcf0", "#94b8d8", "#6c90b8", "#4c6c94", "#344c70", "#182438"); VINHO_ = P("#e08c80", "#b8544c", "#943c3c", "#702c34", "#4c1e28", "#240e14")
BRANCO_ = P("#ffffff", "#f4f0e8", "#dcd4c8", "#b4a89c", "#887c74", "#3c3430")
palha_t = lambda sd=3: (lambda u, v, U, V: np.clip(np.round(1.5 + (noise(u.shape[0], u.shape[1], 1.6, sd) - .5) * 2.4 + (np.floor(v / 9) % 2) * .35 + ((v % 9) > 7.6) * 1.5 + (V > .9) * .6), 0, 4).astype(int))
def varanda(s, x0, x1, z=30, prof=0, r=WOOD, tel=None, postes=4):
    """alpendre na frente: telhadinho, postes e parapeito"""
    c = s.c; a, y = s.p(x0, 0); b, _ = s.p(x1, 0); t = tel or VINHO_
    c.box(a - 2, y - 1, b + 2, y + 5, r[1]); [c.box(q, y - 1, q, y + 5, r[3]) for q in range(int(a), int(b) + 2, 7)]; c.box(a - 2, y + 5, b + 2, y + 6, r[4]); c.box(a - 2, y - 2, b + 2, y - 1, r[0])
    for i in range(postes):
        q = a + 1 + (b - a - 5) * i / (postes - 1); c.box(q, y - z, q + 3, y + 1, r[1]); c.box(q, y - z, q, y + 1, r[0]); c.box(q + 3, y - z, q + 3, y + 1, r[4])
    c.poly([(a - 1, y - z - 12), (b + 2, y - z - 12), (b + 7, y - z + 1), (a - 6, y - z + 1)], t[2]); [c.line(a + (b - a) * k / 14, y - z - 12, a - 5 + (b - a + 11) * k / 14, y - z, t[1 + k % 2 * 2]) for k in range(15)]
    c.box(a - 6, y - z + 1, b + 7, y - z + 2, t[3]); c.box(a - 6, y - z + 3, b + 7, y - z + 3, t[5]); c.box(a - 1, y - z - 13, b + 2, y - z - 12, t[0])
    return y
def parapeito(s, x0, x1, r=WOOD):
    c = s.c; a, y = s.p(x0, 0); b, _ = s.p(x1, 0); c.box(a, y - 11, b, y - 9, r[0]); c.box(a, y - 8, b, y - 8, r[4]); [c.box(q, y - 8, q + 1, y, r[1]) for q in range(int(a) + 2, int(b), 5)]
def fazA():   # casa branca de tábuas, telhado musgo, varanda inteira
    s = std(120, 78, 50, 36); s.vol(0, 120, 78, 50, 36, BRANCO_, MUSG_, wt="wood", seed=81); s.door(52, 17, 28, wood=CORAL_, frame=WHITEW); L = wins(s, [(12, 13), (30, 13), (84, 13), (102, 13)], w=11, h=14, frame=WHITEW); s.cover(); s.chimney(20, 50, 22, r=CORAL_); s.b += 0; varanda(s, 2, 118, 34, tel=MUSG_, postes=5); parapeito(s, 4, 46, WHITEW); parapeito(s, 76, 116, WHITEW); end(s, "ark_fazA", 120, 78, 5, 3, lit=L)
fazA()
def fazB():   # pedra e madeira, telhado de palha
    s = std(116, 80, 42, 42); s.vol(0, 116, 80, 42, 42, CREME_, PALHA_, timber=WOOD, seed=83, rtex=palha_t(4), ov=7); s.door(48, 18, 27, arch=True); L = wins(s, [(14, 13), (86, 13)], w=13, h=13, shut=TEAL, box=True); s.cover(); s.chimney(82, 50, 24); end(s, "ark_fazB", 116, 80, 5, 3, lit=L)
fazB()
def fazC():   # sobrado ocre de empena, telhado vermelho
    s = std(96, 78, 70, 40); s.vol(0, 96, 78, 70, 40, P("#ffe8a8", "#f0c870", "#d0a04c", "#a47838", "#74542c", "#3a2616"), VINHO_, kind="gable", wt="wood", seed=85); s.door(38, 18, 28, wood=TEAL, frame=WHITEW); L = wins(s, [(10, 13), (72, 13), (14, 48), (68, 48)], w=12, h=14, frame=WHITEW, box=True) + wins(s, [(42, 74)], w=11, h=12, frame=WHITEW); s.cover(); varanda(s, 28, 66, 32, tel=VINHO_, postes=2); end(s, "ark_fazC", 96, 78, 4, 3, lit=L)
fazC()
def celeirao():   # dois corpos: nave alta com mansarda e ala baixa
    W, D = 168, 92; s = std(W, D, 58, 58, extra=50); s.vol(110, 58, 74, 40, 24, BARN, SLATE, wt="wood", seed=87, found=5, d0=8); s.cover(); s.vol(0, 118, D, 60, 20, BARN, SLATE, wt="wood", kind="gable", seed=88, found=5); c = s.c
    # mansarda por cima da empena
    p = s.p; f = [p(-5, 54, -4), p(12, 84, -4), p(59, 108, -4), p(106, 84, -4), p(123, 54, -4)]; b = [(x + (D + 4) * KX, y - (D + 4) * KY) for x, y in f]
    c.poly([p(0, 58, 0), p(14, 82, 0), p(59, 103, 0), p(104, 82, 0), p(118, 58, 0)], BARN[2]); m = c.mask([p(0, 58, 0), p(14, 82, 0), p(59, 103, 0), p(104, 82, 0), p(118, 58, 0)]); c.idx(m, planks(6, True, 5)(c.xx, c.yy, 0, 0), BARN)
    for i, k in ((3, .72), (2, .86)): c.quad(f[i], (b[i][0] - f[i][0], b[i][1] - f[i][1]), (f[i + 1][0] - f[i][0], f[i + 1][1] - f[i][1]), shingle(6, 8, 4), [dk(v, k) for v in SLATE])
    for i in range(4): c.poly([f[i], f[i + 1], (f[i + 1][0], f[i + 1][1] + 5), (f[i][0], f[i][1] + 5)], WHITEW[1 if i < 2 else 2]); c.line(f[i][0], f[i][1] + 5, f[i + 1][0], f[i + 1][1] + 5, WHITEW[4])
    c.line(*f[2], *b[2], SLATE[0]); c.line(*f[3], *b[3], SLATE[4]); c.line(*b[2], *b[3], SLATE[4]); c.line(*b[3], *b[4], SLATE[4])
    x0, y0 = p(30, 0); c.box(x0 - 3, y0 - 45, x0 + 60, y0, WHITEW[1]); m = (c.xx >= x0) & (c.xx <= x0 + 57) & (c.yy >= y0 - 42) & (c.yy <= y0); c.idx(m, planks(6, False, 3)(c.xx, c.yy, 0, 0), BARN)
    for a in (0, 29): c.line(x0 + a + 1, y0 - 41, x0 + a + 27, y0 - 1, WHITEW[1], 2); c.line(x0 + a + 27, y0 - 41, x0 + a + 1, y0 - 1, WHITEW[1], 2); c.box(x0 + a, y0 - 42, x0 + a + 1, y0, WHITEW[1]); c.box(x0 + a + 27, y0 - 42, x0 + a + 28, y0, WHITEW[2])
    a, y = p(46, 84); c.box(a - 2, y - 2, a + 28, y + 18, WHITEW[1]); c.box(a, y, a + 26, y + 16, "#24161c"); c.idx((c.xx >= a) & (c.xx <= a + 26) & (c.yy > y + 6) & (c.yy <= y + 16), 1 + (noise(c.h, c.w, 2, 3) > .5) * 1, PALHA_); c.box(a + 11, y - 8, a + 15, y - 3, IRON[2])
    s.dx = x0 + 30; L = wins(s, [(8, 16), (100, 16)], w=12, h=12, frame=WHITEW); end(s, "ark_celeirao", W, D, 7, 4, lit=L)
celeirao()
def prefeitura():   # dois andares, colunas, torre do relógio e bandeiras
    W, D, H, R = 186, 84, 66, 30; s = std(W, D, H, R, extra=96); s.vol(0, W, D, H, R, SALVIA, CORAL_, seed=91, wt="plaster", timber=None); c = s.c
    for x in (0, 60, 121, 180): a, y = s.p(x, 0); c.box(a, y - H, a + 5, y, BRANCO_[1]); c.box(a, y - H, a, y, BRANCO_[0]); c.box(a + 5, y - H, a + 5, y, BRANCO_[3])
    a, y = s.p(0, 33); c.box(a, y - 2, a + W, y + 1, BRANCO_[1]); c.box(a, y + 2, a + W, y + 2, BRANCO_[4])
    s.door(79, 28, 31, wood=WOOD, frame=BRANCO_, arch=True); dx = s.dx; L = wins(s, [(12, 10), (38, 10), (132, 10), (158, 10), (12, 42), (38, 42), (72, 42), (100, 42), (132, 42), (158, 42)], w=13, h=16, frame=BRANCO_, box=False); s.cover()
    # torre no meio do telhado
    cx, by = s.p(93, 78, 26); w = 19; c.idx((np.abs(c.xx - cx) <= w) & (c.yy >= by - 44) & (c.yy <= by + 8), plaster(6)(c.xx, c.yy, 0, 0), SALVIA); c.box(cx + w - 5, by - 44, cx + w, by + 6, SALVIA[3])
    for k in (-w, w - 3): c.box(cx + k, by - 44, cx + k + 3, by + 7, BRANCO_[1])
    c.box(cx - w - 3, by - 47, cx + w + 3, by - 43, BRANCO_[0]); c.box(cx - w - 3, by - 42, cx + w + 3, by - 42, BRANCO_[4]); c.ell(cx, by - 25, 13, 13, GOLD); c.ell(cx, by - 25, 11, 11, P("#ffffff", "#fffaf0", "#f4ead8", "#dccdb4", "#a8987c", "#5c4c3c"))
    for i in range(12): t = i * math.pi / 6; c.dot(cx + 8.6 * math.sin(t), by - 25 - 8.6 * math.cos(t), "#5c4030")
    c.line(cx, by - 25, cx + 4, by - 30, "#2c1b18", 2); c.line(cx, by - 25, cx - 5, by - 21, "#2c1b18"); c.dot(cx, by - 25, "#c8433f")
    c.poly([(cx - w - 5, by - 47), (cx + w + 5, by - 47), (cx + 5, by - 74), (cx - 5, by - 74)], CORAL_[2]); m = c.mask([(cx - w - 5, by - 47), (cx + w + 5, by - 47), (cx + 5, by - 74), (cx - 5, by - 74)]); c.idx(m, shingle(5, 6, 4)(c.xx - cx + 90, c.yy - by + 80, 0, .5 * np.ones_like(c.xx)) + (c.xx > cx + 6) * 1, CORAL_)
    c.box(cx, by - 86, cx + 1, by - 74, IRON[1]); c.poly([(cx + 2, by - 86), (cx + 18, by - 82), (cx + 2, by - 77)], MUSG_[1]); c.line(cx + 2, by - 77, cx + 18, by - 82, MUSG_[3])
    # letreiro e degraus
    a, y = s.p(66, 35); c.box(a, y - 5, a + 55, y + 4, WOOD[2]); c.box(a, y - 5, a + 55, y - 5, WOOD[0]); c.box(a, y + 4, a + 55, y + 4, WOOD[4]); G = {"P": "#### ##  #   ", "x": ""}
    LT = {"A": ".#.#.####.##.#", "R": "", }
    GL = dict(P=("##.", "#.#", "##.", "#..", "#.."), R=("##.", "#.#", "##.", "#.#", "#.#"), E=("###", "#..", "##.", "#..", "###"), F=("###", "#..", "##.", "#..", "#.."), I=("#", "#", "#", "#", "#"), T=("###", ".#.", ".#.", ".#.", ".#."), U=("#.#", "#.#", "#.#", "#.#", "###"), A=(".#.", "#.#", "###", "#.#", "#.#"), K=("#.#", "#.#", "##.", "#.#", "#.#"), D=("##.", "#.#", "#.#", "#.#", "##."), O=("###", "#.#", "#.#", "#.#", "###"))
    globals()["GLIFO"] = GL; q = a + 8
    for ch in "PREFEITURA":
        for j, l in enumerate(GL[ch]): [c.dot(q + i, y - 2 + j, "#ffe8a0") for i, v in enumerate(l) if v == "#"]
        q += len(GL[ch][0]) + 1
    a, y = s.p(70, 0); [c.box(a - 2 * i, y + 1 + i * 3, a + 46 + 2 * i, y + 3 + i * 3, BRANCO_[1]) or c.box(a - 2 * i, y + 1 + i * 3, a + 46 + 2 * i, y + 1 + i * 3, BRANCO_[0]) or c.box(a - 2 * i, y + 3 + i * 3, a + 46 + 2 * i, y + 3 + i * 3, BRANCO_[4]) for i in range(2)]
    s.dx = dx; end(s, "ark_prefeitura", W, D, 8, 4, dw=2, lit=L)
prefeitura()
def loja_(nome, wall, roof, toldo, icone, wt="plaster", rtex=None, frente=None, kind="side"):
    W, D, H, R = 118, 76, 46, 34; s = std(W, D, H, R); s.vol(0, W, D, H, R, wall, roof, wt=wt, seed=len(nome) * 7, rtex=rtex, kind=kind, ov=6 if rtex else 4); s.door(82, 18, 27, frame=BRANCO_); L = wins(s, [(8, 11), (40, 11)], w=24, h=18, frame=BRANCO_); s.cover(); c = s.c; x0, y0 = s.p(3, 37)
    for i in range(12): k = toldo[i % 2]; c.poly([(x0 + i * 6, y0), (x0 + i * 6 + 5, y0), (x0 + i * 6 + 3, y0 + 10), (x0 + i * 6 - 3, y0 + 10)], k); c.box(x0 + i * 6 - 3, y0 + 10, x0 + i * 6 + 2, y0 + 11, dk(k, .82)); c.box(x0 + i * 6 - 2, y0 + 12, x0 + i * 6 + 1, y0 + 12, dk(k, .7))
    # placa grande em cima, com o desenho da loja
    a, y = s.p(38, H + 6, -4); c.box(a - 14, y - 22, a + 36, y + 2, WOOD[3]); c.box(a - 13, y - 21, a + 35, y + 1, WOOD[1]); c.box(a - 13, y - 21, a + 35, y - 21, WOOD[0]); c.box(a - 11, y - 19, a + 33, y - 1, CREME_[1]); icone(c, a + 11, y - 10)
    if frente: frente(s, c)
    end(s, "ark_" + nome, W, D, 5, 3, lit=L)
def i_saco(c, x, y): c.ell(x - 7, y + 2, 6, 6, OCHRE); c.box(x - 9, y - 6, x - 5, y - 4, OCHRE[3]); c.box(x + 2, y - 5, x + 13, y + 7, WOOD[2]); c.box(x + 2, y - 5, x + 13, y - 4, WOOD[0]); c.line(x + 3, y - 3, x + 12, y + 6, WOOD[4]); c.line(x + 12, y - 3, x + 3, y + 6, WOOD[4])
def i_fruta(c, x, y): c.ell(x - 7, y + 1, 6, 6, RED); c.box(x - 7, y - 8, x - 6, y - 5, WOOD[3]); c.poly([(x - 6, y - 6), (x - 1, y - 9), (x - 2, y - 5)], LEAF[1]); c.ell(x + 6, y + 2, 5, 5, P("#d8e8ff", "#7c9cf0", "#5068c8", "#384898", "#28306c", "#141838")); c.ell(x + 13, y + 1, 4.4, 5, GOLD)
def i_ferradura(c, x, y): m = ((c.xx - x) / 9) ** 2 + ((c.yy - y + 1) / 9.5) ** 2; q = ((c.xx - x) / 4.6) ** 2 + ((c.yy - y + 1) / 5.4) ** 2; u = (m < 1) & (q >= 1) & ~((np.abs(c.xx - x) < 4.4) & (c.yy > y + 2)); c.idx(u, np.digitize((c.xx - x) + (c.yy - y), [-6, 1, 7]), IRON); [c.dot(x + a, y + b, "#ffffff") for a, b in ((-7, -2), (-5, -7), (5, -7), (7, -2), (-7, 3), (7, 3))]
def i_moeda(c, x, y): c.ell(x - 5, y + 1, 7, 7, GOLD); c.box(x - 6, y - 3, x - 5, y + 5, GOLD[3]); c.poly([(x + 9, y - 8), (x + 15, y - 1), (x + 9, y + 7), (x + 3, y - 1)], P("#fff", "#9cecff", "#5cb8f0", "#3c78c8", "#284c90", "#142850")[1] if 0 else hx("#9cecff")); c.poly([(x + 9, y - 8), (x + 9, y + 7), (x + 3, y - 1)], "#e0fbff"); c.poly([(x + 9, y - 1), (x + 15, y - 1), (x + 9, y + 7)], "#4c94d8")
def f_saco(s, c): x, y = s.p(4, 0); [c.ell(x + 6 + i * 11, y - 3, 6, 6, OCHRE) or c.box(x + 4 + i * 11, y - 11, x + 8 + i * 11, y - 9, OCHRE[3]) for i in range(2)]; c.box(x + 28, y - 11, x + 42, y + 2, WOOD[2]); c.box(x + 28, y - 11, x + 42, y - 10, WOOD[0]); c.line(x + 29, y - 9, x + 41, y + 1, WOOD[4]); c.line(x + 41, y - 9, x + 29, y + 1, WOOD[4])
def f_fruta(s, c):
    x, y = s.p(2, 0); rr = random.Random(5)
    for i, pal in enumerate((RED, GOLD, P("#d8e8ff", "#7c9cf0", "#5068c8", "#384898", "#28306c", "#141838"))):
        a = x + i * 24; c.box(a, y - 7, a + 21, y + 3, WOOD[1]); c.box(a, y - 7, a + 21, y - 7, WOOD[0]); c.box(a, y - 2, a + 21, y - 2, WOOD[3]); c.box(a, y + 3, a + 21, y + 3, WOOD[4]); [c.ell(a + 3 + k % 5 * 4, y - 9 - k // 5 * 3, 2.4, 2.4, pal) for k in range(9)]
def f_sela(s, c): x, y = s.p(6, 0); c.box(x, y - 13, x + 34, y - 10, WOOD[1]); c.box(x + 2, y - 10, x + 4, y + 2, WOOD[2]); c.box(x + 30, y - 10, x + 32, y + 2, WOOD[2]); c.ell(x + 17, y - 14, 11, 5, P("#d8946c", "#a8603c", "#80442c", "#5c3024", "#3c1e18", "#1c0e0c")); c.box(x + 11, y - 13, x + 15, y - 3, "#80442c"); c.box(x + 12, y - 2, x + 15, y, IRON[1])
def f_vaso(s, c): x, y = s.p(6, 0); [c.ell(x + 7 + i * 17, y - 6, 6, 8, p_) or c.box(x + 4 + i * 17, y - 16, x + 10 + i * 17, y - 14, p_[1]) for i, p_ in enumerate((AZUL_, CORAL_, TEAL))]
loja_("armazem", CREME_, AZUL_, ["#fff8e8", "#e0a83c"], i_saco, wt="wood", frente=f_saco); loja_("quitanda", P("#ffffff", "#f0f8e0", "#d4e4bc", "#a8bc90", "#7c8c68", "#343c2c"), PALHA_, ["#ffffff", "#5cae4c"], i_fruta, rtex=palha_t(9), frente=f_fruta)
loja_("selaria", WOOD, VINHO_, ["#f4e0c0", "#b8544c"], i_ferradura, wt="log", frente=f_sela); loja_("antiq", P("#f4ecff", "#d8c8ec", "#b0a0cc", "#8478a4", "#5c5478", "#282440"), SLATE, ["#ffffff", "#8c64b4"], i_moeda, frente=f_vaso)
def leiteria():   # casa redonda de queijos, com pátio
    W, D, H, R = 112, 76, 44, 40; s = std(W, D, H, R); s.vol(0, W, D, H, R, BRANCO_, AZUL_, kind="gable", timber=WOOD, seed=95); s.door(68, 18, 27, wood=AZUL_, frame=WOOD); L = wins(s, [(12, 12), (38, 12)], w=16, h=16, box=True) + wins(s, [(50, 50)], w=12, h=12); s.cover(); c = s.c; x, y = s.p(6, 0)
    for i in range(3): a = x + 5 + i * 15; c.ell(a + 4, y - 5, 5.6, 6, IRON); c.box(a - 1, y - 9, a + 9, y + 2, IRON[1]); c.box(a - 1, y - 9, a, y + 2, IRON[0]); c.box(a + 7, y - 9, a + 9, y + 2, IRON[3]); c.box(a + 1, y - 15, a + 7, y - 10, IRON[2]); c.box(a, y - 16, a + 8, y - 15, IRON[0])
    a, y = s.p(20, 38); c.poly([(a, y + 8), (a + 24, y + 8), (a + 24, y - 1), (a + 8, y - 6)], GOLD[1]); c.poly([(a, y + 8), (a + 8, y - 6), (a + 24, y - 1), (a + 24, y + 1)], GOLD[0]); [c.ell(a + q, y + w, 1.8, 1.8, [GOLD[3]] * 6) for q, w in ((8, 4), (15, 5), (20, 3))]; end(s, "ark_leiteria", W, D, 5, 3, lit=L)
leiteria()
def escola():
    W, D, H, R = 126, 76, 44, 36; s = std(W, D, H, R, extra=66); s.vol(0, W, D, H, R, P("#ffc8b0", "#e8886c", "#c4604c", "#94423c", "#682e30", "#30141a"), SLATE, wt="stone", seed=97); s.door(54, 19, 28, wood=MUSG_, frame=BRANCO_); L = wins(s, [(10, 12), (32, 12), (82, 12), (104, 12)], w=13, h=16, frame=BRANCO_); s.cover(); c = s.c; a, y = s.p(63, H + R, D / 2)
    c.box(a - 9, y - 20, a + 9, y + 4, BRANCO_[1]); c.box(a + 6, y - 20, a + 9, y + 4, BRANCO_[3]); c.box(a - 5, y - 17, a + 5, y - 3, "#3a2c34"); c.ell(a, y - 10, 4, 5, GOLD); c.box(a - 4, y - 7, a + 4, y - 6, GOLD[1]); c.poly([(a - 13, y - 20), (a + 13, y - 20), (a, y - 36)], SLATE[2]); c.line(a - 13, y - 20, a, y - 36, SLATE[0]); c.poly([(a, y - 36), (a + 13, y - 20), (a + 4, y - 20)], SLATE[3]); end(s, "ark_escola", W, D, 6, 3, lit=L)
escola()
# ---- peças soltas
def caixa_dagua():
    c = C(72, 140); b = 132; cx = 35
    for x0, x1 in ((14, 20), (56, 50)): c.line(x0, b, x1, b - 74, WOOD[2], 4); c.line(x0 - 1, b, x1 - 1, b - 74, WOOD[0])
    c.line(26, b + 4, 28, b - 74, WOOD[3], 3); c.line(45, b + 4, 43, b - 74, WOOD[3], 3); [c.line(16 + k, y, 54 - k, y, WOOD[1], 2) for k, y in ((0, b - 22), (2, b - 48))]; c.line(17, b - 22, 52, b - 48, WOOD[3]); c.line(53, b - 22, 18, b - 48, WOOD[3])
    m = (np.abs(c.xx - cx) <= 23) & (c.yy >= b - 112) & (c.yy <= b - 74 + np.sqrt(np.clip(1 - ((c.xx - cx) / 23) ** 2, 0, 1)) * 5); u = (c.xx - cx) / 23; c.idx(m, planks(5, False, 4)(c.xx, c.yy, 0, 0) - 1 + np.digitize(u, [-.4, .4, .8]), WOOD); [c.idx(m & (c.yy >= y) & (c.yy <= y + 2), np.digitize(u, [-.5, .3, .7]), IRON) for y in (b - 106, b - 92, b - 80)]
    t = (c.yy - (b - 130)) / 19.; c.idx((t >= 0) & (t <= 1) & (np.abs(c.xx - cx) <= 26 * t + 1), np.digitize((c.xx - cx) / (26 * t + 1), [-.4, .2, .65]) + 1, VINHO_); c.box(cx + 20, b - 74, cx + 22, b - 40, IRON[2]); c.box(cx + 22, b - 41, cx + 28, b - 39, IRON[1]); c.ring(OUTW); c.eshadow(cx + 4, b + 2, 26, 7, 80); return c
reg("ark_caixa", caixa_dagua(), 2, 2, 11, 134)
def touro():   # estátua da praça: arte do Mestre (scripts/arte/estatua-touro.png), sem redesenho
    a = np.array(Image.open(os.path.join(os.path.dirname(__file__), "arte/estatua-touro.png")).convert("RGBA")); h, w = a.shape[:2]; c = C(w + 18, h + 10); m = a[..., 3] > 0; c.a[2:2 + h, 2:2 + w][m] = a[m]; c.eshadow(54, h, 44, 6, 80); return c
reg("ark_touro", touro(), 4, 2, 4, 118)
def rolo(v=0): c = C(40, 40); b = 35; c.ell(18, b - 14, 16, 15, PALHA_); [c.ell(18, b - 14, q, q * .94, [PALHA_[k]] * 6) for q, k in ((12, 3), (10.5, 1), (7, 3), (5.5, 1), (2.4, 3))]; c.box(4, b - 1, 33, b, PALHA_[4]); return c
put("ark_rolo", rolo(), 1, 1, None, (15, 4))
def arco():   # portal de entrada com o nome da cidade
    c = C(176, 100); b = 92
    for x in (10, 154): c.box(x, b - 66, x + 9, b, WOOD[2]); c.box(x, b - 66, x + 2, b, WOOD[0]); c.box(x + 8, b - 66, x + 9, b, WOOD[4]); c.box(x - 3, b - 12, x + 12, b, STONE[2]); c.box(x - 3, b - 12, x + 12, b - 11, STONE[0]); c.box(x - 3, b - 1, x + 12, b, STONE[4])
    c.box(2, b - 76, 172, b - 68, WOOD[1]); c.box(2, b - 76, 172, b - 75, WOOD[0]); c.box(2, b - 69, 172, b - 68, WOOD[4]); c.box(42, b - 68, 132, b - 46, WOOD[3]); c.box(44, b - 66, 130, b - 48, WOOD[1]); c.box(44, b - 66, 130, b - 66, WOOD[0]); q = 50
    for ch in "ARKADORA":
        for j, l in enumerate(GLIFO[ch]): [c.box(q + i * 3, b - 64 + j * 3, q + i * 3 + 2, b - 62 + j * 3, "#ffe8a0") for i, v in enumerate(l) if v == "#"]
        q += 10
    for x in (46, 126): c.box(x, b - 74, x + 1, b - 66, IRON[1])
    for x, m in ((20, 1), (152, -1)): c.line(x, b - 48, x + 14 * m, b - 66, WOOD[2], 3)
    h = P("#fffaf0", "#f0e4cc", "#d0bc9c", "#a08c70", "#6c5c4c", "#2c241c")
    for m in (-1, 1): c.line(87 + m * 5, b - 78, 87 + m * 18, b - 82, h[1], 5); c.line(87 + m * 18, b - 82, 87 + m * 22, b - 91, h[0], 3)
    c.ell(87, b - 78, 6, 5, h); c.ring(OUTW); [c.eshadow(x, b + 1, 12, 4, 80) for x in (16, 160)]; return c
c = arco(); reg("ark_arco", c, 7, 1, 4, 92, gap=[1, 5])
def trigo(v):
    c = C(26, 36); b = 33; rr = random.Random(v + 3)
    for i in range(15):
        x = 1 + i * 1.65 + rr.uniform(-.5, .5); y0 = b - rr.randrange(0, 9); h = rr.randrange(15, 21); dx = rr.uniform(-1.5, 1.5); c.line(x, y0, x + dx, y0 - h, PALHA_[2 + i % 2]); c.box(x + dx - 1, y0 - h - 5, x + dx, y0 - h, PALHA_[i % 2]); c.dot(x + dx + 1, y0 - h - 3, PALHA_[2])
    return c
for v in range(3): reg(f"ark_trigo{v}", trigo(v), 1, 1, 1, 33)
def milho(v):
    c = C(28, 48); b = 45; rr = random.Random(v + 9)
    for x in (7, 19):
        x += rr.randrange(-1, 2); h = 34 + rr.randrange(5); c.box(x, b - h, x + 1, b, LEAF[2]); c.box(x + 1, b - h, x + 1, b, LEAF[3])
        for k in range(4): y = b - 6 - k * 7; m = 1 if k % 2 else -1; c.poly([(x, y), (x + m * 5, y - 7), (x + m * 10, y - 2), (x + m * 5, y - 4)], LEAF[1 + k % 2])
        c.box(x + 2, b - 23, x + 5, b - 14, GOLD[1]); c.box(x + 5, b - 22, x + 5, b - 14, GOLD[3]); c.box(x + 1, b - 16, x + 6, b - 12, LEAF[1]); [c.line(x, b - h, x + d, b - h - 7, PALHA_[1]) for d in (-3, 0, 3)]
    c.ring(LEAF[5]); return c
for v in range(2): reg(f"ark_milho{v}", milho(v), 1, 1, 2, 45)
def girassois(): c = C(28, 46); b = 43; [(c.box(x, b - h, x + 1, b, LEAF[3]), c.poly([(x, b - h + 14), (x - 6, b - h + 9), (x - 3, b - h + 16)], LEAF[1]), [c.ell(x + .5 + math.cos(a) * 5, b - h + math.sin(a) * 5, 2.2, 2.2, GOLD) for a in np.arange(0, 6.2, .8)], c.ell(x + .5, b - h, 3.6, 3.6, P("#a8703c", "#80502c", "#5c3820", "#40261a", "#2c1b18"))) for x, h in ((7, 28), (19, 33))]; c.ring(OUTW); return c
reg("ark_sol", girassois(), 1, 1, 2, 43)
def horta(k):   # canteiro de verdura
    c = C(26, 26); b = 23; pal = {"alface": P("#e4f8a8", "#b0dc6c", "#7cb44c", "#54843c", "#385c30", "#1c3018"), "repolho": P("#d8f0e0", "#a4d0b4", "#74a48c", "#507868", "#38544c", "#1c2c28"), "abobora": P("#ffd08c", "#f49c3c", "#cc7028", "#984c20", "#64301c", "#301410")}[k]
    [c.ell(x, y, 5.6, 5 if k != "abobora" else 4.6, pal) or (c.line(x, y - 4, x, y + 3, pal[3]) if k != "abobora" else (c.line(x - 2, y - 3, x - 2, y + 3, pal[3]), c.line(x + 2, y - 3, x + 2, y + 3, pal[3]), c.box(x, y - 7, x + 1, y - 4, LEAF[3]))) for x, y in ((7, b - 14), (18, b - 14), (7, b - 4), (18, b - 4))]; c.ring(pal[5]); return c
for k in ("alface", "repolho", "abobora"): reg("ark_" + k, horta(k), 1, 1, 1, 24)
def varal():
    c = C(80, 56); b = 50; [c.box(x, b - 38, x + 3, b, WOOD[2]) or c.box(x, b - 38, x, b, WOOD[0]) or c.box(x - 5, b - 38, x + 8, b - 36, WOOD[1]) for x in (5, 70)]; c.line(8, b - 36, 40, b - 32, "#e8e0d0"); c.line(40, b - 32, 71, b - 36, "#e8e0d0")
    for x, w, h, k in ((14, 13, 18, BRANCO_), (30, 9, 12, CORAL_), (42, 14, 20, AZUL_), (59, 8, 12, GOLD)): c.box(x, b - 33, x + w, b - 33 + h, k[1]); c.box(x + w - 2, b - 33, x + w, b - 33 + h, k[3]); c.box(x, b - 33 + h, x + w, b - 33 + h, k[4]); c.box(x + 2, b - 35, x + 3, b - 32, WOOD[0]); c.box(x + w - 3, b - 35, x + w - 2, b - 32, WOOD[0])
    c.ring(OUTW); return c
reg("ark_varal", varal(), 3, 1, 4, 50)
def bebed():   # tina d'água de madeira comprida
    c = C(56, 30); b = 25; c.box(3, b - 14, 50, b, WOOD[2]); c.box(3, b - 14, 50, b - 13, WOOD[0]); c.box(3, b - 5, 50, b - 5, WOOD[4]); c.ell(26.5, b - 14, 23, 5, P("#d8f8ff", "#8cd8f4", "#5cb0dc", "#3c80b4", "#28588c", "#183858")); c.line(12, b - 16, 22, b - 16, "#ffffff"); [c.box(x, b - 13, x + 2, b, IRON[2]) for x in (9, 42)]; return c
put("ark_tina", bebed(), 2, 1, None, (22, 3))
def baloi(): c = C(24, 62); b = 57; [c.box(x, b - 42, x + 2, b, WOOD[2]) for x in (2, 19)]; c.box(0, b - 45, 23, b - 42, WOOD[1]); c.box(0, b - 45, 23, b - 45, WOOD[0]); [c.box(x, b - 42, x, b - 9, "#d8c49c") for x in (7, 16)]; c.box(5, b - 10, 18, b - 7, CORAL_[1]); c.box(5, b - 7, 18, b - 7, CORAL_[4]); c.ring(OUTW); return c
reg("ark_balanco", baloi(), 1, 1, 0, 57)
ici("queijo", lambda c: (c.poly([(3, 19), (22, 19), (22, 11), (9, 6)], GOLD[1]), c.poly([(3, 19), (9, 6), (22, 11), (22, 13)], GOLD[0]), [c.ell(x, y, 1.8, 1.8, [GOLD[3]] * 6) for x, y in ((9, 15), (15, 16), (19, 14))]))
ici("carta", lambda c: (c.box(3, 7, 22, 19, CREME_[1]), c.box(3, 7, 22, 7, CREME_[0]), c.box(3, 19, 22, 19, CREME_[4]), c.line(3, 7, 12, 14, CREME_[3]), c.line(22, 7, 13, 14, CREME_[3]), c.ell(12.5, 13.5, 2.6, 2.6, RED)))
ici("sino", lambda c: (c.ell(12.5, 11, 7, 7, GOLD), c.box(5, 11, 20, 17, GOLD[1]), c.box(16, 11, 20, 17, GOLD[3]), c.box(3, 18, 22, 19, GOLD[2]), c.ell(12.5, 21, 2.4, 2, GOLD), c.box(11, 2, 14, 4, IRON[2])))
ici("ferradura", lambda c: i_ferradura(c, 12, 13))
def quadro_():   # mural da praça: tábuas, telhadinho e recados pregados
    c = C(66, 74); b = 68; [c.box(x, b - 50, x + 4, b, WOOD[2]) or c.box(x, b - 50, x, b, WOOD[0]) or c.box(x + 4, b - 50, x + 4, b, WOOD[4]) for x in (5, 47)]; c.box(3, b - 46, 53, b - 12, WOOD[3]); c.box(5, b - 44, 51, b - 14, P("#f0d4a0", "#d8b078", "#b88c58", "#8c6840", "#604428", "#2c1b18")[1]); c.idx((c.xx >= 5) & (c.xx <= 51) & (c.yy >= b - 44) & (c.yy <= b - 14), 1 + (noise(c.h, c.w, 1.4, 5) > .62) * 1, P("#f0d4a0", "#dcb47c", "#c09460", "#8c6840", "#604428", "#2c1b18"))
    for x, y, w, h, k, t in ((8, 41, 12, 14, BRANCO_, 4), (23, 42, 11, 10, P("#fff8c0", "#ffe88c", "#e8c454", "#b8923c", "#806428", "#3c2c14"), 2), (37, 41, 12, 13, P("#ffe0e4", "#ffbcc4", "#e4909c", "#b46874", "#7c4450", "#341a24"), 3), (23, 29, 12, 12, AZUL_, 3), (9, 24, 11, 8, SALVIA, 2), (38, 25, 11, 9, BRANCO_, 2)):
        c.box(x, b - y, x + w, b - y + h, k[1]); c.box(x, b - y + h, x + w, b - y + h, k[3]); [c.box(x + 2, b - y + 4 + 3 * i, x + w - 2 - i % 2 * 3, b - y + 4 + 3 * i, k[4]) for i in range(t)]; c.box(x + w // 2, b - y - 1, x + w // 2 + 1, b - y, "#d8433c")
    c.poly([(0, b - 48), (56, b - 48), (48, b - 60), (8, b - 60)], CORAL_[2]); m = c.mask([(0, b - 48), (56, b - 48), (48, b - 60), (8, b - 60)]); c.idx(m, shingle(5, 6, 8)(c.xx, c.yy, 0, .5 * np.ones_like(c.xx)), CORAL_); c.box(0, b - 48, 56, b - 47, CORAL_[4]); c.box(8, b - 60, 48, b - 60, CORAL_[0]); c.ring(OUTW); c.eshadow(30, b + 1, 26, 5, 80); return c
reg("ark_mural", quadro_(), 2, 1, 3, 70)
