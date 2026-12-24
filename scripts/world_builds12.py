# ================================================================== Laboratório: o prédio (4 níveis), as máquinas e o quarto do Haruto
LBW = P("#ffffff", "#eef2f8", "#d4dcea", "#a8b4ca", "#76829e", "#2c3450"); NAVY = P("#7c94d4", "#4c62a8", "#34467e", "#24325e", "#182242", "#0c1226"); ELC = P("#fffbd0", "#ffe45c", "#ffc428", "#dc8c1c", "#965418", "#40220e")
GRN = P("#e4ffd8", "#a4f49c", "#58d880", "#2ca46c", "#1c6c58", "#0c3434"); AMB = P("#fff0b8", "#ffcc64", "#ec9c34", "#b8681c", "#744014", "#38200c"); BOX_ = "#1a2444"; CY = "#6cf0ff"
def bolt(c, x, y, k=1., col=ELC, ol=None):
    p = [(2, -9), (-5, 1), (-1, 1), (-3, 9), (5, -2), (1, -2), (4, -9)]; q = [(x + a * k, y + d * k) for a, d in p]
    if ol: [c.poly([(a + i, d + j) for a, d in q], ol) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    c.poly(q, col[1]); c.line(q[0][0], q[0][1], q[1][0], q[1][1], col[0])
def flask(c, x, b, r=6, liq=AQ, h=8):   # balão de vidro
    c.box(x - 1, b - r * 2 - h + 2, x + 1, b - r * 2 + 1, GLS[1]); c.box(x - 2, b - r * 2 - h, x + 2, b - r * 2 - h + 1, GLS[0]); c.ell(x, b - r, r, r, [GLS[3]] * 6); c.ell(x, b - r, r - 1, r - 1, GLS); c.put((((c.xx - x) ** 2 + (c.yy - b + r) ** 2) < (r - 1.2) ** 2) & (c.yy > b - r), liq[2]); c.put((((c.xx - x) ** 2 + (c.yy - b + r) ** 2) < (r - 1.2) ** 2) & (c.yy == int(b - r) + 1), liq[0]); c.dot(x - r * .45, b - r * 1.45, "#ffffff")
def helix(c, x, y0, y1, w=5, a=CY, d="#ff8cc4"):
    for y in range(int(y0), int(y1) + 1):
        t = (y - y0) * .42; p, q = x + w * math.sin(t), x - w * math.sin(t)
        if (y - int(y0)) % 4 == 0: c.line(min(p, q) + 1, y, max(p, q) - 1, y, "#5c78b4")
        c.box(p, y, p + 1, y, a); c.box(q, y, q + 1, y, d)
def ammo(c, x, y, r, k=AMB):   # amonite
    c.ell(x, y, r, r, k)
    for i in range(int(r * 26)):
        t = i / (r * 26) * 5.2 * math.pi; q = r * (1 - i / (r * 26)); c.dot(x + q * math.cos(t), y + q * math.sin(t), k[4])
    for a in np.arange(0, 6.28, .52): c.line(x + (r - 1) * math.cos(a), y + (r - 1) * math.sin(a), x + (r * .72) * math.cos(a), y + (r * .72) * math.sin(a), k[3])
def cbulb(c, x, y, r=1.8, k=None): c.ell(x, y, r, r, k or P("#ffffff", "#c8fbff", "#6cf0ff", "#34b4dc", "#1c6c9c", "#0c2c4c"))
def lab(lv):
    W, D, H, R = 184, 58, 47, 30; s = std(W, D, H, R, 72, 50); c = s.c; L = []; m = W / 2; TR = GOLD if lv > 3 else IRON; RF = NAVY
    s.vol(0, W, D, H, R, LBW, RF, wt="plaster", seed=212, ov=3, found=8)
    # chapas da fachada, com a faixa de luz
    for X in (31, 62, W - 63, W - 32): a, b = s.p(X, H - 2); c.box(a, b, a, b + H - 11, LBW[3]); c.box(a + 1, b, a + 1, b + H - 11, LBW[0])
    a, b = s.p(1, 12); c.box(a, b - 1, a + W - 3, b + 2, NAVY[3]); c.box(a, b, a + W - 3, b, CY); [c.box(a + q, b, a + q + 5, b, "#ffffff") for q in range(8, W - 12, 26)]
    for X in (0, W - 5): c.box(*s.p(X, H), *s.p(X + 4, 8), TR[1]); c.box(*s.p(X, H), *s.p(X, 8), TR[0]); c.box(*s.p(X + 4, H), *s.p(X + 4, 8), TR[3])
    # porta de correr
    s.door(m - 14, 28, 28, wood=IRON, frame=LBW); a, b = s.p(m, 1); c.box(a - 11, b - 25, a + 11, b, NAVY[4]); c.box(a - 10, b - 24, a - 1, b, "#8cd4f0"); c.box(a + 1, b - 24, a + 10, b, "#8cd4f0"); c.box(a - 10, b - 9, a + 10, b, "#5ca4cc"); c.line(a - 8, b - 12, a - 3, b - 22, "#e8fbff"); c.line(a + 3, b - 12, a + 8, b - 22, "#e8fbff"); c.box(a - 1, b - 24, a, b, NAVY[4]); c.box(a - 12, b - 28, a + 12, b - 27, CY); L.append((a, b - 14))
    # janelões: um mostra os frascos, o outro cresce com o nível
    for X, k in ((9, 0), (W - 51, 1)):
        a, b = s.p(X, 16); w = 41; c.box(a - 2, b - 24, a + w + 1, b + 2, TR[2]); c.box(a - 2, b - 24, a + w + 1, b - 23, TR[0]); c.box(a - 2, b + 2, a + w + 1, b + 2, TR[4]); c.box(a, b - 22, a + w - 1, b, "#20406c"); c.box(a, b - 22, a + w - 1, b - 19, "#16305a"); c.box(a, b - 3, a + w - 1, b, LBW[3]); c.box(a, b - 3, a + w - 1, b - 3, LBW[1])
        if not k: flask(c, a + 7, b - 3, 4, GRN, 5); flask(c, a + 18, b - 3, 5, P("#ffe0f0", "#ff9cc8", "#f060a0", "#b83c78", "#702450", "#341024"), 5); flask(c, a + 31, b - 3, 4, ELC, 7)
        elif lv < 2: c.box(a + 6, b - 17, a + 22, b - 5, "#0e1c38"); c.line(a + 8, b - 9, a + 12, b - 13, "#7cf0a8"); c.line(a + 12, b - 13, a + 15, b - 8, "#7cf0a8"); c.line(a + 15, b - 8, a + 20, b - 14, "#7cf0a8"); c.box(a + 27, b - 12, a + 36, b - 3, IRON[1]); c.box(a + 29, b - 10, a + 34, b - 8, CY)
        elif lv < 3: ammo(c, a + 12, b - 12, 7); c.box(a + 24, b - 15, a + 37, b - 4, AMB[2]); c.box(a + 24, b - 15, a + 37, b - 14, AMB[0]); c.line(a + 27, b - 6, a + 34, b - 12, "#fff6e0", 2)
        else:
            for q in (5, 26): c.box(a + q, b - 19, a + q + 10, b - 3, GRN[3]); c.box(a + q + 1, b - 18, a + q + 9, b - 4, GRN[2]); c.box(a + q + 2, b - 18, a + q + 2, b - 5, GRN[0]); c.ell(a + q + 5, b - 10, 3, 4, GRN); c.box(a + q - 1, b - 20, a + q + 11, b - 19, IRON[0])
        c.line(a + 3, b - 12, a + 11, b - 20, "#6ca4d0"); L.append((a + 20, b - 10))
    s.cover()
    # letreiro: o balão com o raio dentro
    a, b = s.p(m, H + 11, -4); c.box(a - 30, b - 12, a + 30, b + 11, TR[3]); c.box(a - 30, b - 12, a + 30, b - 11, TR[0]); c.box(a - 28, b - 10, a + 28, b + 9, BOX_); c.box(a - 28, b - 10, a + 28, b - 9, "#0e1630"); flask(c, a - 13, b + 8, 5.4, AQ, 6); bolt(c, a + 1, b, .86); (ammo(c, a + 16, b, 6) if lv > 1 else cbulb(c, a + 16, b, 4))
    for q in (-26, 25): cbulb(c, a + q, b - 6, 1.4); cbulb(c, a + q, b + 5, 1.4)
    # telhado: painéis solares; nos níveis de cima, antena, tubo e prisma
    for X in ((22, 38) if lv < 3 else (22,)):
        a, b = s.p(X, H + R * .52, D * .25); c.poly([(a - 9, b + 6), (a + 9, b + 6), (a + 13, b - 5), (a - 5, b - 5)], "#0e1c44"); c.poly([(a - 7, b + 4), (a + 8, b + 4), (a + 11, b - 4), (a - 4, b - 4)], "#3468c8"); c.line(a - 6, b, a + 10, b, "#8cc0ff"); c.line(a, b + 4, a + 4, b - 4, "#8cc0ff")
    if lv > 1:   # antena parabólica
        a, b = s.p(W - 34, H + R * .7, D * .3); c.box(a, b - 14, a + 2, b + 2, IRON[2]); c.ell(a - 1, b - 20, 11, 9, IRON); c.ell(a - 3, b - 22, 9, 7, LBW); c.line(a - 3, b - 22, a - 11, b - 29, IRON[3], 1); cbulb(c, a - 11, b - 30, 2, RED)
    if lv > 2:   # tanque de vidro com a hélice, saindo do telhado
        a, b = s.p(46, H + R * .62, D * .3); c.box(a - 11, b - 4, a + 11, b + 4, TR[2]); c.box(a - 11, b - 4, a + 11, b - 3, TR[0]); c.box(a - 8, b - 36, a + 8, b - 4, "#1c5c58"); c.box(a - 7, b - 35, a + 7, b - 5, "#2c8c78"); c.box(a - 7, b - 35, a - 5, b - 5, "#a4f4d8"); c.box(a + 6, b - 35, a + 7, b - 5, "#1c6c60"); helix(c, a + 1, b - 33, b - 7, 4, "#e4fff4", "#ffc4e4"); c.box(a - 10, b - 40, a + 10, b - 36, TR[1]); c.box(a - 10, b - 40, a + 10, b - 40, TR[0]); c.box(a - 5, b - 43, a + 5, b - 40, TR[2]); L.append((a, b - 20))
    if lv > 3:   # prisma no alto
        a, b = s.p(m, H + R - 1, D / 2); c.box(a - 15, b - 3, a + 15, b + 4, GOLD[2]); c.box(a - 15, b - 3, a + 15, b - 2, GOLD[0]); c.box(a - 15, b + 4, a + 15, b + 4, GOLD[4]); c.box(a - 9, b - 8, a + 9, b - 3, GOLD[1]); c.box(a + 5, b - 8, a + 9, b - 3, GOLD[3])
        c.poly([(a, b - 38), (a + 11, b - 22), (a, b - 8), (a - 11, b - 22)], "#c8a4ff"); c.poly([(a, b - 38), (a - 11, b - 22), (a - 2, b - 20)], "#ffffff"); c.poly([(a, b - 38), (a + 11, b - 22), (a - 2, b - 20)], "#9cecff"); c.poly([(a - 11, b - 22), (a, b - 8), (a - 2, b - 20)], "#ffc4e4"); c.poly([(a + 11, b - 22), (a, b - 8), (a - 2, b - 20)], "#9c7cf0"); L.append((a, b - 22))
        for i, k in enumerate(("#ff6c5c", "#ffa03c", "#ffe45c", "#7ce46c", "#5cc4ff", "#a47cff")): t = math.pi * (1 + (i + .5) / 6); cbulb(c, a + 25 * math.cos(t), b - 16 + 25 * math.sin(t), 2.6, P("#ffffff", k, k, dk(k, .7), dk(k, .5), "#1a1430"))
    for dx in (-24, 20): a, b = s.p(m + dx, 27); c.box(a, b, a + 3, b + 6, "#d8fbff"); c.box(a, b - 1, a + 3, b - 1, IRON[3]); c.box(a, b + 7, a + 3, b + 7, IRON[3])
    end(s, f"lab{lv}", W, D, 8, 2, out="#141a30", lit=L)
for q_ in (1, 2, 3, 4): lab(q_)
# ---------------------------------------------------------------- máquinas (3 × 1)
def base3(h, r=LBW, w=3): c = cv(w, h); b = c.b; c.box(5, b - 16, c.r - 1, b, r[2]); c.box(5, b - 16, c.r - 1, b - 14, r[0]); c.box(5, b - 13, c.r - 1, b - 13, r[4]); c.box(5, b - 2, c.r - 1, b, r[4]); return c
def tubo(c, x, y0, y1, w, k):   # tubo de vidro com líquido
    c.box(x - w - 2, y1, x + w + 2, y1 + 4, IRON[1]); c.box(x - w - 2, y1, x + w + 2, y1, IRON[0]); c.box(x - w - 2, y0 - 5, x + w + 2, y0 - 1, IRON[1]); c.box(x - w - 2, y0 - 5, x + w + 2, y0 - 5, IRON[0]); c.box(x - w - 2, y0 - 1, x + w + 2, y0 - 1, IRON[3]); c.box(x - w, y0, x + w, y1 - 1, k[3]); c.box(x - w + 1, y0, x + w - 1, y1 - 1, k[2]); c.box(x - w + 1, y0, x + w - 1, y0 + 4, k[4]); c.box(x - w + 2, y0 + 1, x - w + 3, y1 - 3, k[0]); c.box(x + w - 2, y0 + 2, x + w - 2, y1 - 3, k[1])
def tela(c, x0, y0, x1, y1): c.box(x0 - 2, y0 - 2, x1 + 2, y1 + 2, "#2c3048"); c.box(x0 - 2, y0 - 2, x1 + 2, y0 - 2, "#6c749c"); c.box(x0, y0, x1, y1, "#102044"); c.box(x0, y0, x1, y0 + 1, "#1c3868")
CDY = P("#e4f4ff", "#8cc8ff", "#4c94f0", "#2c64c4", "#1c3c84", "#0c1c40")
def candy(c, x, y, r=4, k=CDY): c.poly([(x - r, y), (x - r - 5, y - 4), (x - r - 5, y + 4)], k[1]); c.poly([(x + r, y), (x + r + 5, y - 4), (x + r + 5, y + 4)], k[2]); c.ell(x, y, r, r, k); c.line(x - 1, y - r + 1, x + 1, y + r - 1, "#ffffff"); c.dot(x - r * .5, y - r * .5, "#ffffff")
def doceira():
    c = base3(74); b = c.b; c.box(7, b - 40, 34, b - 16, NAVY[1]); c.box(7, b - 40, 34, b - 39, NAVY[0]); c.box(32, b - 40, 34, b - 16, NAVY[3]); c.ell(20.5, b - 50, 14, 14, GLS); c.box(6, b - 41, 35, b - 38, ELC[2]); c.box(6, b - 41, 35, b - 41, ELC[0]); rr = random.Random(4)
    for i in range(20): y = b - 51 + 9 * (i // 5) / 3 + rr.uniform(-.6, .6); x = 20.5 + (i % 5 - 2) * (4.6 - (i // 5) * .75); c.ell(x, y, 2.6, 2.6, [CDY, RED, ELC, GRN][i % 4])
    c.line(12, b - 57, 17, b - 61, "#ffffff", 2); c.box(16, b - 68, 25, b - 63, ELC[2]); c.box(16, b - 68, 25, b - 67, ELC[0]); tela(c, 12, b - 33, 28, b - 23); bolt(c, 20, b - 28, .5)
    c.box(35, b - 30, 42, b - 22, IRON[2]); c.box(35, b - 30, 42, b - 29, IRON[0]); c.box(38, b - 26, 74, b - 18, IRON[3]); c.box(38, b - 26, 74, b - 25, "#4c4a58"); [c.box(x, b - 24, x + 1, b - 19, IRON[1]) for x in range(41, 74, 6)]; candy(c, 47, b - 31); candy(c, 63, b - 31); [c.ell(x, b - 7, 3, 3, IRON) for x in (12, 28, 44, 60, 70)]; return c
hp("doceira", doceira(), 3, 1, light="a")
def fossil_():
    c = base3(74); b = c.b; c.box(8, b - 60, 46, b - 16, IRON[2]); c.box(8, b - 63, 46, b - 58, IRON[0]); c.box(11, b - 57, 43, b - 18, AMB[3]); c.box(12, b - 56, 42, b - 19, AMB[2]); c.box(12, b - 56, 42, b - 46, AMB[1]); c.box(13, b - 55, 15, b - 21, AMB[0]); ammo(c, 28, b - 35, 11, P("#fff6e0", "#f0dcb4", "#d0b080", "#9c7850", "#644830", "#30201c")); c.box(39, b - 54, 40, b - 22, AMB[0])
    tela(c, 53, b - 50, 71, b - 34); [c.line(55 + i * 4, b - 37, 55 + i * 4, b - 37 - h, "#ffcc64", 2) for i, h in enumerate((4, 8, 5, 10))]; c.box(60, b - 31, 64, b - 16, IRON[2]); c.poly([(51, b - 22), (73, b - 22), (75, b - 16), (49, b - 16)], LBW[1]); [c.dot(x, b - 19, k) for x, k in ((55, RED[1]), (59, ELC[1]), (63, "#7cf0a8"), (67, CY))]
    c.ell(14, b - 6, 4, 3, STONE); c.line(24, b - 8, 38, b - 5, "#fff0d8", 2); c.ell(23, b - 8, 2, 2, WT); c.ell(39, b - 5, 2, 2, WT); return c
hp("fossilmaq", fossil_(), 3, 1, light="w")
def clonador():
    c = base3(78); b = c.b
    for x in (17, 63): tubo(c, x, b - 66, b - 20, 10, GRN); k = GRN[4]; c.ell(x, b - 33, 6, 7, [k] * 6); c.ell(x, b - 43, 5, 4.6, [k] * 6); c.poly([(x - 5, b - 44), (x - 6, b - 53), (x - 1, b - 47)], k); c.poly([(x + 5, b - 44), (x + 6, b - 53), (x + 1, b - 47)], k); c.line(x + 5, b - 31, x + 8, b - 37, k, 2); c.line(x - 3, b - 43, x - 2, b - 43, GRN[0]); c.line(x + 2, b - 43, x + 3, b - 43, GRN[0]); [c.dot(x + d, y, "#ffffff") for d, y in ((-6, b - 26), (6, b - 55), (-5, b - 58), (7, b - 24))]
    c.line(27, b - 69, 53, b - 69, IRON[1], 3); c.line(27, b - 70, 53, b - 70, IRON[0]); tela(c, 33, b - 56, 47, b - 28); helix(c, 40, b - 53, b - 30, 5); c.box(38, b - 25, 42, b - 16, IRON[2]); [c.box(x, b - 10, x + 4, b - 6, k) for x, k in ((14, "#7cf0a8"), (22, ELC[1]), (54, "#7cf0a8"), (62, RED[1]))]; c.line(34, b - 7, 46, b - 7, CY); return c
hp("clonador", clonador(), 3, 1, light="a")
def editor():
    c = base3(70); b = c.b; tela(c, 12, b - 62, 68, b - 28); c.box(38, b - 25, 42, b - 16, IRON[2]); helix(c, 24, b - 58, b - 32, 7); [c.box(40, y, 40 + w, y + 1, k) for y, w, k in ((b - 57, 22, "#7cf0a8"), (b - 52, 14, CY), (b - 47, 24, "#ffcc64"), (b - 42, 10, "#ff8cc4"), (b - 37, 18, CY))]; c.poly([(12, b - 23), (68, b - 23), (73, b - 15), (7, b - 15)], LBW[1]); c.line(12, b - 23, 68, b - 23, LBW[0])
    [c.box(x, y, x + 3, y + 1, NAVY[2]) for y in (b - 21, b - 18) for x in range(16 - (b - 21 - y) // 2, 48, 6)]; [c.ell(x, b - 19, 2, 1.6, k) for x, k in ((56, RED), (62, ELC), (67, GRN))]; [drawer(c, x, b - 12, x + 20, b - 4, LBW) for x in (8, 30, 52)]; return c
hp("editorgen", editor(), 3, 1, light="a")
TYC = ["#a8a890", "#f07038", "#5c94f0", "#fcd03c", "#6cc850", "#8cdce0", "#d04838", "#a850b0", "#e0b860", "#a08cf0", "#fc689c", "#a8c030", "#b8a040", "#705898", "#6c48f8", "#5c4a42", "#b0b4d0", "#f49cb4"]
def prisma():
    c = base3(84, GOLD); b = c.b; c.box(9, b - 11, 71, b - 5, GOLD[3]); c.box(10, b - 10, 70, b - 6, "#3a2458"); [c.box(12 + i * 10, b - 9, 17 + i * 10, b - 7, k) for i, k in enumerate(("#ff6c5c", "#ffa03c", "#ffe45c", "#7ce46c", "#5cc4ff", "#a47cff"))]
    c.ell(40, b - 20, 18, 5, GOLD); c.ell(40, b - 21, 14, 3, P("#ffffff", "#e4c8ff", "#a47cf0", "#7048c0", "#442c84", "#241448"))
    for i, k in enumerate(TYC): t = -math.pi / 2 + i * 2 * math.pi / 18; x, y = 40 + 29 * math.cos(t), b - 49 + 27 * math.sin(t); c.ell(x, y, 3.8, 3.8, [GOLD[4]] * 6); c.ell(x, y, 2.9, 2.9, P("#ffffff", k, k, dk(k, .74), dk(k, .5), "#1a1430"))
    y = b - 48; c.poly([(40, y - 19), (51, y - 3), (40, y + 17), (29, y - 3)], "#b48cff"); c.poly([(40, y - 19), (29, y - 3), (38, y)], "#ffffff"); c.poly([(40, y - 19), (51, y - 3), (38, y)], "#9cecff"); c.poly([(29, y - 3), (40, y + 17), (38, y)], "#ffb4dc"); c.poly([(51, y - 3), (40, y + 17), (38, y)], "#8c68e8"); return c
hp("prisma", prisma(), 3, 1, light="a")
def lona():
    c = cv(3, 52); b = c.b; c.box(8, b - 5, 72, b, WOOD[2]); c.box(8, b - 5, 72, b - 5, WOOD[0]); r = P("#c4ccdc", "#a0aac0", "#828da8", "#626c88", "#464e68", "#20263c"); c.poly([(9, b - 44), (22, b - 49), (56, b - 47), (70, b - 42), (75, b - 3), (5, b - 3)], r[2]); c.poly([(9, b - 44), (22, b - 49), (56, b - 47), (70, b - 42), (66, b - 34), (12, b - 35)], r[1]); [c.line(x, b - 34, x + d, b - 4, r[k], 2) for x, d, k in ((18, -5, 3), (28, 2, 1), (38, -2, 3), (50, 3, 1), (61, 6, 3))]
    c.line(5, b - 18, 75, b - 18, ELC[2], 2); c.line(40, b - 47, 41, b - 3, ELC[2], 2); c.ell(41, b - 18, 3, 3, ELC); c.box(50, b - 32, 61, b - 24, WT[1]); c.box(54, b - 30, 55, b - 27, RED[1]); c.box(54, b - 26, 55, b - 26, RED[1]); return c
hp("lona", lona(), 3, 1)
# ---------------------------------------------------------------- móveis de cientista e astronauta (o cinza vira a cor escolhida)
def capsula():
    c = cv(2, 74); b = c.b; l, r = 5, 50; c.ell(27.5, b - 46, 23, 26, LBW); c.box(l, b - 46, r, b, LBW[2]); c.box(l, b - 46, l + 2, b, LBW[0]); c.box(r - 2, b - 46, r, b, LBW[4]); c.ell(27.5, b - 46, 18, 20, NAVY); c.box(10, b - 46, 45, b - 8, NAVY[3]); rr = random.Random(9); [c.dot(rr.randrange(14, 42), rr.randrange(int(b - 63), int(b - 48)), ["#ffffff", "#ffe48c", CY][i % 3]) for i in range(12)]
    c.box(11, b - 45, 44, b - 8, WT[1]); c.box(14, b - 44, 41, b - 34, WT[0]); c.box(14, b - 35, 41, b - 34, WT[2]); c.box(11, b - 31, 44, b - 8, TN[1]); c.box(11, b - 31, 44, b - 28, TN[0]); c.box(11, b - 27, 44, b - 27, TN[3]); c.box(42, b - 31, 44, b - 8, TN[2]); bolt(c, 28, b - 17, .85, P("#ffffff", "#ffffff", "#f0f4ff", "#c0c8e0", "#8c94b4", "#3c4464"))
    c.box(l - 1, b - 7, r + 1, b, LBW[1]); c.box(l - 1, b - 7, r + 1, b - 6, LBW[0]); c.box(l - 1, b, r + 1, b, LBW[4]); c.box(9, b - 4, 46, b - 3, CY); [c.box(x, b - 4, x + 3, b - 3, "#ffffff") for x in (14, 28, 40)]; cbulb(c, 27, b - 69, 2.4, ELC); c.line(10, b - 58, 16, b - 66, "#ffffff", 2); return c
hp("capsula", capsula(), 2, 2, light="a")
def tesla():
    c = cv(1, 70); b = c.b; c.box(6, b - 9, 25, b, NAVY[2]); c.box(6, b - 9, 25, b - 8, NAVY[0]); bolt(c, 15.5, b - 4, .36); c.box(9, b - 13, 22, b - 9, IRON[1]); c.box(12, b - 44, 19, b - 13, OCHRE[3])
    for y in range(int(b - 44), int(b - 13), 3): c.box(11, y, 20, y + 1, AMB[1]); c.box(11, y, 12, y + 1, AMB[0]); c.box(18, y, 20, y + 1, AMB[3])
    c.box(14, b - 50, 17, b - 44, IRON[1]); c.ell(15.5, b - 53, 11, 5.4, IRON); c.ell(15.5, b - 55, 9, 3, P("#ffffff", "#e4ecf8", "#c0cce0", "#94a0bc", "#646c8c", "#2c3048")); return c
hp("tesla", tesla(), light="a")
def traje():   # traje espacial no cabide
    c = cv(1, 64); b = c.b; c.box(9, b - 3, 22, b, IRON[2]); c.box(9, b - 3, 22, b - 3, IRON[0]); c.box(7, b - 34, 9, b - 14, LBW[3]); c.box(22, b - 34, 25, b - 14, LBW[3]); c.ell(8, b - 25, 3.4, 9, LBW); c.ell(23.5, b - 25, 3.4, 9, LBW); c.box(9, b - 37, 22, b - 14, LBW[1]); c.box(9, b - 37, 10, b - 14, LBW[0]); c.box(20, b - 37, 22, b - 14, LBW[3]); c.box(10, b - 16, 14, b - 4, LBW[1]); c.box(17, b - 16, 21, b - 4, LBW[2]); c.box(9, b - 6, 14, b - 3, TN[2]); c.box(17, b - 6, 22, b - 3, TN[2]); c.box(6, b - 18, 10, b - 15, TN[1]); c.box(22, b - 18, 26, b - 15, TN[2]); c.box(9, b - 18, 22, b - 16, TN[2])
    c.box(11, b - 32, 20, b - 24, IRON[1]); c.box(12, b - 31, 15, b - 28, CY); c.dot(18, b - 30, RED[1]); c.dot(18, b - 27, "#7cf0a8"); c.ell(15.5, b - 47, 10.5, 10.5, LBW); c.ell(15.5, b - 46, 7.6, 6.8, ELC); c.ell(15.5, b - 46, 6.4, 5.6, P("#ffe48c", "#ec9c34", "#b85c2c", "#74344c", "#3c2048", "#1c1230")); c.line(11, b - 49, 14, b - 51, "#ffffff", 2); c.box(8, b - 38, 23, b - 36, TN[1]); c.box(4, b - 49, 6, b - 44, TN[1]); c.box(25, b - 49, 27, b - 44, TN[2]); return c
hp("traje", traje())
def foguete():
    c = cv(1, 72); b = c.b; c.box(5, b - 4, 26, b, IRON[2]); c.box(5, b - 4, 26, b - 4, IRON[0]); [c.line(x, b - 4, y, b - 12, IRON[1], 2) for x, y in ((8, 11), (23, 20))]; c.ell(15.5, b - 34, 8, 28, LBW); c.box(8, b - 34, 23, b - 14, LBW[1]); c.box(8, b - 34, 9, b - 14, LBW[0]); c.box(20, b - 34, 23, b - 14, LBW[3]); m = (((c.xx - 15.5) / 8) ** 2 + ((c.yy - b + 34) / 28) ** 2 < 1) & (c.yy < b - 47); c.idx(m, np.clip(((c.xx - 9) // 4), 0, 4), TN); c.box(8, b - 24, 23, b - 21, TN[2]); c.ell(15.5, b - 36, 5, 5, IRON); c.ell(15.5, b - 36, 3.6, 3.6, AQ); c.dot(14, b - 38, "#ffffff"); c.poly([(8, b - 26), (3, b - 12), (8, b - 14)], TN[1]); c.poly([(23, b - 26), (28, b - 12), (23, b - 14)], TN[3]); c.box(14, b - 20, 17, b - 10, TN[2]); c.poly([(10, b - 14), (21, b - 14), (23, b - 9), (8, b - 9)], IRON[2]); return c
hp("foguete", foguete())
def planet():
    c = cv(2, 58); b = c.b; c.box(18, b - 4, 38, b, WOOD[2]); c.box(18, b - 4, 38, b - 4, WOOD[0]); c.box(27, b - 24, 29, b - 4, GOLD[2]); c.ell(28, b - 33, 24, 13, [GOLD[3]] * 6); m = ((c.xx - 28) / 23) ** 2 + ((c.yy - b + 33) / 12) ** 2 < 1; c.a[m & (c.yy < b - 24 + 40) & ~((np.abs(c.xx - 28) < 2) & (c.yy > b - 24))] = 0; m = ((c.xx - 28) / 15) ** 2 + ((c.yy - b + 33) / 7) ** 2; c.put((m < 1) & (m > .84), GOLD[4]); c.box(27, b - 34, 29, b - 4, GOLD[2]); c.ell(28, b - 35, 7, 7, ELC); c.ell(26, b - 37, 3, 3, [ELC[0]] * 6); return c
hp("planetario", planet(), 2, 1, light="w")
def servidor():
    c = cv(1, 66); b = c.b; c.box(5, b - 62, 26, b, "#20263e"); c.box(5, b - 62, 26, b - 61, "#5c688c"); c.box(5, b - 62, 5, b, "#404a6c"); c.box(24, b - 60, 26, b, "#141828")
    for i in range(6): y = b - 58 + i * 9; c.box(7, y, 23, y + 6, "#343e60"); c.box(7, y, 23, y, "#54608a"); c.box(9, y + 2, 14, y + 4, "#141c34"); [c.box(17 + q * 3, y + 3, 18 + q * 3, y + 4, k) for q, k in enumerate((("#7cf0a8", ELC[1]), (CY, "#7cf0a8"), ("#7cf0a8", RED[1]))[i % 3])]
    return c
hp("servidor", servidor(), light="a")
def bateria():
    c = cv(1, 42); b = c.b; c.box(12, b - 38, 19, b - 34, IRON[0]); c.box(6, b - 34, 25, b, NAVY[2]); c.box(6, b - 34, 25, b - 30, IRON[1]); c.box(6, b - 34, 25, b - 34, IRON[0]); c.box(6, b - 4, 25, b, IRON[2]); c.box(9, b - 28, 22, b - 6, "#141c34"); [c.box(10, b - 11 - i * 5, 21, b - 8 - i * 5, k) for i, k in enumerate(("#7cf0a8", "#7cf0a8", ELC[1], ELC[1]))]; bolt(c, 15.5, b - 17, .62, P("#ffffff", "#ffffff", "#ffffff", "#ffffff", "#c0c8e0", "#3c4464"), "#141c34"); return c
hp("bateria", bateria(), light="a")
def holo():
    c = cv(1, 54); b = c.b; c.ell(15.5, b - 4, 10, 4.6, IRON); c.ell(15.5, b - 6, 7, 2.6, AQ); m = (np.abs(c.xx - 15.5) < 3 + (b - 6 - c.yy) * .28) & (c.yy < b - 6) & (c.yy > b - 26); c.put(m, "#8cf0ff", 90); c.ell(15.5, b - 33, 10, 10, P("#d8fbff", "#8ce4fc", "#54b8ec", "#3484cc", "#245498", "#142c58")); k = ((c.xx - 15.5) ** 2 + (c.yy - b + 33) ** 2) < 90; c.idx(k & (noise(c.h, c.w, 5, 21) > .56), 1, GRN); c.put(k & (c.yy % 4 == 0), "#c8f8ff", 110); return c
hp("hologlobo", holo(), light="a")
def quimica():
    c = tb(2, r=LBW); q = CC(c.w, c.h + 16); q.over(c, 0, 16); q.b = c.b + 16; b = q.b; y = c.ty + 16; q.box(33, y + 18, 50, b, TN[3]); drawer(q, 33, y + 20, 49, y + 27, TN); drawer(q, 33, y + 28, 49, b - 2, TN); flask(q, 13, y + 9, 6, GRN, 8); flask(q, 26, y + 10, 4, P("#ffe0f0", "#ff9cc8", "#f060a0", "#b83c78", "#702450", "#341024"), 6); q.box(34, y - 14, 35, y + 8, IRON[1]); q.box(32, y + 7, 46, y + 9, IRON[2]); q.box(34, y - 14, 43, y - 13, IRON[1]); flask(q, 43, y + 1, 4, ELC, 5); q.box(42, y + 3, 44, y + 6, "#ffb03c"); q.dot(43, y + 3, "#fff6b8"); q.line(13, y - 11, 26, y - 6, GLS[1]); return q
hp("quimica", quimica(), 2, 1)
def micro():
    c = cv(1, 50); b = c.b; slab_(c, 5, b - 24, 26, 9, 2, LBW, 0); c.box(7, b - 12, 24, b, LBW[2]); drawer(c, 8, b - 11, 23, b - 3, TN); c.box(8, b - 20, 23, b - 17, IRON[3]); c.box(18, b - 38, 21, b - 18, TN[2]); c.box(18, b - 38, 18, b - 18, TN[0]); c.line(9, b - 43, 15, b - 28, IRON[1], 5); c.line(8, b - 43, 13, b - 30, IRON[0], 1); c.box(6, b - 46, 11, b - 42, "#20263e"); c.box(10, b - 25, 20, b - 24, IRON[1]); c.box(12, b - 23, 17, b - 22, CY); return c
hp("microscopio", micro())
# tapetes
def lua(c, u, v, d):
    M_ = P("#f4f4fc", "#d8dcec", "#b4bcd4", "#8c94b4", "#5c648c"); c.put(d < 1, NAVY[3]); c.put(d < .95, M_[1]); c.put((d < .95) & (u + v * .8 > .62), M_[2])
    for x, y, r in ((-.42, -.3, .24), (.25, .35, .3), (.5, -.35, .17), (-.55, .38, .15), (0, -.55, .12), (-.1, .05, .1)): q = np.hypot((u - x) * 1.35, v - y); c.put((q < r) & (d < .95), M_[3]); c.put((np.hypot((u - x - .03) * 1.35, v - y - .05) < r * .82) & (q < r) & (d < .95), M_[2])
rreg("luarug", erug(3, 2, lua), 3, 2)
def rra(c, u, v, d): c.put(d < 1, TN[3]); c.put(d < .94, TN[1]); c.put((d < .82) & (d > .74), TN[0])
c = erug(2, 2, rra); bolt(c, 23.5, 23.5, 1.6, P("#ffffff", "#ffffff", "#ffffff", "#f0f0f0", "#c0c0c0", "#303030"), TN[4]); rreg("raiorug", c, 2, 2)
# parede
def stars_(c, x0, y0, x1, y1, n, seed): rr = random.Random(seed); [c.dot(rr.randint(x0, x1), rr.randint(y0, y1), ["#ffffff", "#c8d8ff", "#ffe8a0", CY][i % 4]) for i in range(n)]
def esc_(c):
    c.ell(23.5, 16.5, 16, 15, IRON); c.ell(23.5, 16.5, 12.4, 11.6, P(*["#0c1430"] * 6)); k = ((c.xx - 23.5) / 12) ** 2 + ((c.yy - 16.5) / 11.2) ** 2 < 1; q = CC(c.w, c.h); q.box(0, 0, 47, 33, "#0c1430"); q.idx(noise(34, 48, 9, 4) > .56, 0, P("#1c2458")); stars_(q, 10, 5, 37, 28, 16, 3); q.ell(28, 25, 13, 11, P("#c8f4ff", "#6cc4f4", "#3c8cd8", "#2860ac", "#1c3c78", "#0c1c40")); e = ((q.xx - 28) / 13) ** 2 + ((q.yy - 25) / 11) ** 2 < .96; q.idx(e & (noise(34, 48, 5, 8) > .56), 1, GRN); c.a[k] = q.a[k]
    for i in range(8): t = i * math.pi / 4 + .39; c.box(23 + 14 * math.cos(t), 16 + 13 * math.sin(t), 24 + 14 * math.cos(t), 17 + 13 * math.sin(t), IRON[4])
    c.line(16, 10, 19, 7, "#ffffff")
wp("escotilha", 2, esc_, light="a")
def carta(c):
    c.box(2, 3, 45, 29, GOLD[2]); c.box(2, 3, 45, 3, GOLD[0]); c.box(4, 5, 43, 27, "#141c44"); stars_(c, 6, 7, 41, 25, 14, 11); P_ = [(9, 20), (14, 12), (21, 15), (27, 9), (34, 13), (38, 21)]; [c.line(*P_[i], *P_[i + 1], "#5c74c4") for i in range(5)]; [cbulb(c, x, y, 1.6, ELC) for x, y in P_]
wp("cartaestelar", 2, carta)
def quadro(c):
    c.box(2, 4, 45, 28, IRON[1]); c.box(2, 4, 45, 4, IRON[0]); c.box(4, 6, 43, 26, WT[0]); bolt(c, 10, 14, .7, P("#ffd95a", "#eda92e", "#eda92e", "#b8741e", "#7c4a1a", "#3c220e")); [c.line(17, y, 17 + w, y, "#3c5cb4") for y, w in ((9, 11), (12, 8), (15, 12))]; c.ell(36, 13, 4.4, 4.4, P(*["#d8484c"] * 6)); c.ell(36, 13, 3.4, 3.4, [WT[0]] * 6); c.dot(36, 13, "#d8484c"); c.line(7, 23, 13, 20, "#2c9484"); c.line(13, 20, 20, 23, "#2c9484"); c.line(20, 23, 30, 19, "#2c9484"); c.line(30, 19, 40, 22, "#2c9484"); c.box(18, 27, 31, 29, IRON[2]); c.box(20, 26, 23, 26, RED[1]); c.box(25, 26, 28, 26, BLUE[1])
wp("quadrobranco", 2, quadro)
wp("raioneon", 1, lambda c: (c.box(2, 4, 21, 29, "#1c2240"), c.box(2, 4, 21, 4, "#4c5a8c"), c.box(4, 6, 19, 27, "#10162c"), bolt(c, 11.5, 16.5, 1., ELC, "#c86c14")), light="w")
# pisos e papéis de parede
def metal(c, x, y):
    r = P("#8c9cbc", "#6c7c9e", "#5a6a8c", "#465474", "#303c58", "#1c2438"); c.idx(x >= 0, 1 + (((x // 24) + (y // 24)) % 2), r); c.put((x % 24 == 0) | (y % 24 == 0), r[4]); c.put((x % 24 == 1) | (y % 24 == 1), r[0]); [c.box(a + i, b + j, a + i + 1, b + j + 1, r[4]) for a in (0, 24) for b in (0, 24) for i in (4, 19) for j in (4, 19)]; c.box(9, 11, 15, 12, r[3]); c.box(33, 35, 39, 36, r[3]); c.box(24, 12, 47, 12, "#ffc428"); c.box(24, 11, 47, 11, "#8c6418"); c.box(0, 36, 23, 36, "#54d4ec"); c.box(0, 35, 23, 35, "#285c7c")
fl("metal", metal)
def espaco(c, x, y):
    n = noise(48, 48, 12, 6); c.idx(x >= 0, np.digitize(n, [.42, .56, .7]), P("#10163a", "#1a2050", "#2c2868", "#443080")); stars_(c, 0, 5, 47, 44, 30, 5); [c.line(a - 2, b, a + 2, b, "#ffffff") or c.line(a, b - 2, a, b + 2, "#ffffff") for a, b in ((8, 12), (39, 24))]
    c.ell(29, 14, 5, 5, P("#fff0c0", "#ffc868", "#f09840", "#b8602c", "#743824", "#381c1c")); c.line(20, 17, 38, 11, "#ffe8b0"); c.ell(12, 28, 3.4, 3.4, AQ); c.ell(42, 38, 2.6, 2.6, ROSE)
wl("espaco", espaco, 0)
def painel(c, x, y):
    c.idx(x >= 0, 1 + (x % 24 > 21), LBW); c.put(x % 24 == 0, LBW[3]); c.put(x % 24 == 1, LBW[0]); c.box(0, 16, 47, 19, NAVY[3]); c.box(0, 17, 47, 18, CY); [c.box(a, 17, a + 4, 18, "#ffffff") for a in (6, 30)]; [c.dot(a, b, LBW[4]) for a in (4, 19, 28, 43) for b in (8, 27, 40)]; c.box(0, 36, 47, 36, LBW[3])
wl("painel", painel, 0)
