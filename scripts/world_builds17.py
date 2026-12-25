# ================================================================== Teatro de Helikon (concursos): o prédio e o que tem dentro
MARB = P("#ffffff", "#f6f0e4", "#ded2c0", "#b8a894", "#8a7a6c", "#46383c"); VELU = P("#ff9c94", "#e04450", "#b02c44", "#7c1e3c", "#541630", "#2c0a1c"); ROXO = P("#d0a8f0", "#9c64c8", "#7844a4", "#562c7c", "#3a1c58", "#1c0c30")
def star_(c, x, y, r, k): c.poly([(x + (r if i % 2 == 0 else r * .42) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * .42) * math.cos(i * math.pi / 5)) for i in range(10)], k)
def teatro():
    W, D, H, R = 184, 70, 64, 34; s = std(W, D, H, R, 74, 50); c = s.c; L = []; m = W / 2
    s.vol(0, W, D, H, R, MARB, ROXO, seed=231, ov=4, found=9)
    # faixa de veludo entre as colunas e as janelas altas
    a, b = s.p(3, H - 6); c.box(a, b, a + W - 7, b + 7, ROXO[2]); c.box(a, b, a + W - 7, b, ROXO[0]); c.box(a, b + 7, a + W - 7, b + 7, ROXO[4]); [star_(c, a + q, b + 4, 3, GOLD[1]) for q in range(8, W - 10, 17)]
    for X in (13, 38, W - 56, W - 31):
        a, b = s.p(X, 16); w = 17; h = 30; c.ell(a + w / 2, b - h + 7, w / 2 + 2, 9, [GOLD[2]] * 5); c.box(a - 2, b - h + 7, a + w + 1, b + 1, GOLD[2]); c.ell(a + w / 2, b - h + 8, w / 2, 8, flat5("#ffe49c")); c.box(a, b - h + 8, a + w - 1, b, "#ffd070"); c.box(a, b - 9, a + w - 1, b, "#f0a848"); c.box(a + w // 2, b - h, a + w // 2, b, GOLD[3]); c.box(a, b - 14, a + w - 1, b - 14, GOLD[3])
        for q in (0, w - 5): c.poly([(a + q, b - h + 5), (a + q + 5, b - h + 3), (a + q + (4 if not q else 5), b), (a + q, b)], VELU[1 if not q else 2])
        L.append((a + 8, b - 14))
    s.door(m - 15, 30, 32, wood=VELU, frame=GOLD, arch=True); a, b = s.p(m, 0); L.append((a, b - 16))
    for X in (2, 31, 57, W - 65, W - 39, W - 10):   # colunas
        a, b = s.p(X, 0); c.box(a, b - H + 9, a + 7, b, MARB[1]); c.box(a, b - H + 9, a + 1, b, MARB[0]); c.box(a + 5, b - H + 9, a + 7, b, MARB[3]); c.box(a - 2, b - H + 7, a + 9, b - H + 11, MARB[1]); c.box(a - 2, b - H + 11, a + 9, b - H + 11, MARB[3]); c.box(a - 2, b - 5, a + 9, b, MARB[1]); c.box(a - 2, b, a + 9, b, MARB[4]); c.box(a - 2, b - 5, a + 9, b - 5, MARB[0])
    s.cover()
    # toldo de veludo com franja dourada, e a escada
    a, b = s.p(m, 34); c.poly([(a - 27, b), (a + 27, b), (a + 32, b + 11), (a - 32, b + 11)], VELU[1]); [c.poly([(a - 27 + q * 9, b), (a - 22 + q * 9, b), (a - 25.6 + q * 9.6, b + 11), (a - 32 + q * 10.6, b + 11)], VELU[2]) for q in (1, 3, 5)]; c.box(a - 32, b + 11, a + 32, b + 13, GOLD[1]); c.box(a - 32, b + 13, a + 32, b + 13, GOLD[3])
    a, b = s.p(m, 0); [c.box(a - 22 - i * 3, b + 1 + i * 3, a + 22 + i * 3, b + 3 + i * 3, MARB[1 + i]) for i in range(2)]; c.box(a - 9, b + 1, a + 9, b + 6, VELU[1])
    # letreiro redondo no alto, com a estrela e lâmpadas
    a, b = s.p(m, H + 13, -4); c.ell(a, b, 25, 24, GOLD); c.ell(a, b, 21, 20, ROXO); star_(c, a, b, 15, GOLD[0]); star_(c, a, b + 1, 11, GOLD[1]); [c.ell(a + math.cos(t) * 23, b + math.sin(t) * 22, 1.7, 1.7, P("#ffffff", "#fff6b8", "#ffe070", "#e8b040", "#a87020", "#5a3810")) for t in np.arange(0, 6.28, .524)]; L.append((a, b))
    for X, k in ((20, VELU), (W - 34, VELU)): a, b = s.p(X, H + R * .8, D * .5); c.box(a, b - 26, a + 1, b + 2, GOLD[2]); c.poly([(a + 2, b - 26), (a + 16, b - 22), (a + 2, b - 15)], k[1])
    end(s, "teatro", W, D, 8, 4, lit=L)
teatro(); S["teatro"].update(door=3, dw=2)
def palcoC():   # palco visto da plateia, 10 casas por 4
    w = 240; c = CC(w, 150); b = 146; c.box(4, 6, w - 5, 92, ROXO[3]); [c.box(x, 6, x + 7, 92, ROXO[2]) or c.box(x, 6, x + 1, 92, ROXO[1]) for x in range(6, w - 8, 15)]; c.ell(w / 2, 48, 27, 27, GOLD); c.ell(w / 2, 48, 23, 23, ROXO); star_(c, w / 2, 48, 15, GOLD[1])
    for s_ in (0, 1): g = lambda x: w - 1 - x if s_ else x; c.poly([(g(2), 4), (g(44), 4), (g(36), 40), (g(22), 72), (g(26), 96), (g(2), 96)], VELU[1]); [c.line(g(x), 6, g(x * .62 + 1), 95, VELU[3], 2) for x in (9, 18, 27, 36)]; [c.line(g(x), 6, g(x * .62 + 1), 95, VELU[0], 1) for x in (13, 22, 31)]; c.box(min(g(2), g(24)), 68, max(g(2), g(24)), 72, GOLD[1])
    c.box(0, 0, w - 1, 12, VELU[2]); [c.ell(12 + i * 24, 12, 13, 8, VELU) for i in range(10)]; c.box(0, 0, w - 1, 3, GOLD[1]); c.box(0, 93, w - 1, 128, WOOD[1]); c.idx((c.yy > 93) & (c.yy < 128), planks(6, True, 5)(c.xx, c.yy, 0, 0), WOOD); c.ell(w / 2, 111, 62, 13, GOLD); c.ell(w / 2, 110, 58, 11, P("#fff0c8", "#ffe0a4", "#ecc07c", "#d0a060", "#a87c44", "#5c4020"))
    c.box(0, 128, w - 1, b, VELU[2]); [c.box(x, 128, x + 5, b, VELU[1]) for x in range(3, w, 14)]; c.box(0, 128, w - 1, 130, GOLD[1]); c.box(0, 131, w - 1, 131, GOLD[3]); c.box(0, b, w - 1, b, VELU[4]); [c.ell(x, 127, 5, 2.6, P("#ffffff", "#fff6b8", "#ffe070", "#e8b040", "#a87020", "#5a3810")) for x in range(18, w, 34)]; c.ring(OUTW); reg("palcoC", c, 10, 5, 0, 146, lit=[[60, -40], [120, -60], [180, -40]])
palcoC()
def fileira(): c = CC(80, 44); b = 40; [(c.box(x, b - 28, x + 20, b - 8, VELU[2]), c.box(x, b - 30, x + 20, b - 26, VELU[1]), c.box(x + 1, b - 30, x + 19, b - 30, VELU[0]), c.box(x + 3, b - 24, x + 17, b - 12, VELU[3]), c.box(x - 1, b - 14, x + 21, b - 8, WOOD[2]), c.box(x - 1, b - 14, x + 21, b - 14, WOOD[0]), c.box(x + 1, b - 8, x + 3, b, WOOD[3]), c.box(x + 17, b - 8, x + 19, b, WOOD[3])) for x in (5, 29, 53)]; c.ring(OUTW); c.eshadow(41, 40, 36, 3, 60); return c
reg("fileira", fileira(), 3, 1, 4, 40)
def bilheteria(): c = CC(80, 78); b = 74; bk(c, 4, 75, b, 22, 9, WOOD); c.box(4, b - 15, 75, b - 12, VELU[1]); [c.box(x, b - 66, x + 3, b - 30, GOLD[2]) for x in (6, 70)]; c.box(4, b - 70, 75, b - 58, VELU[1]); c.box(4, b - 70, 75, b - 69, VELU[0]); [c.poly([(4 + i * 12, b - 58), (16 + i * 12, b - 58), (10 + i * 12, b - 52)], [VELU[1], "#fff6e4"][i % 2]) for i in range(6)]; star_(c, 40, b - 64, 5, GOLD[1]); c.box(14, b - 34, 24, b - 30, "#fff6e4"); c.box(54, b - 37, 64, b - 30, GOLD[1]); c.ring(OUTW); c.eshadow(42, b, 36, 3, 70); return c
reg("bilheteria", bilheteria(), 3, 1, 4, 74)
def cartazC(): c = CC(34, 56); b = 52; c.box(4, b - 46, 29, b - 8, GOLD[2]); c.box(6, b - 44, 27, b - 10, ROXO[3]); star_(c, 16.5, b - 32, 8, GOLD[1]); c.box(9, b - 20, 24, b - 19, "#fff6e4"); c.box(11, b - 16, 22, b - 15, "#fff6e4"); [c.line(x, b - 8, x + d, b, WOOD[2], 2) for x, d in ((9, -3), (23, 3))]; c.ring(OUTW); c.eshadow(17, b, 12, 3, 70); return c
reg("cartazC", cartazC(), 1, 1)
# ---- cinturão de campeão da quadra: grande (painel) e pequeno (em cima do nome)
def cinturao(): 
    c = CC(76, 36); y = 18; c.poly([(2, y - 6), (74, y - 6), (74, y + 7), (2, y + 7)], VELU[2]); c.box(2, y - 6, 73, y - 5, VELU[0]); c.box(2, y + 6, 73, y + 7, VELU[4]); [c.box(x, y - 1, x + 1, y + 1, GOLD[1]) for x in (5, 9, 13, 62, 66, 70)]
    for x in (21, 55): c.ell(x, y, 7, 9, GOLD); c.ell(x, y, 4.4, 6, flat5("#d8483c")); c.dot(x - 1, y - 3, "#ffffff")
    c.ell(38, y, 15, 16, GOLD); c.ell(38, y, 12, 13, P("#fff6b4", "#ffe070", "#f0b838", "#c88424", "#94581c", "#4c280c")); c.ell(38, y, 8.6, 8.6, flat5("#2a2430")); c.ell(38, y, 7.2, 7.2, flat5("#fffdf6")); m = (((c.xx - 38) / 7.2) ** 2 + ((c.yy - y) / 7.2) ** 2 < 1) & (c.yy < y); c.put(m, "#e0393e"); c.box(31, y - 1, 45, y, "#2a2430"); c.ell(38, y, 2.6, 2.6, flat5("#2a2430")); c.ell(38, y, 1.5, 1.5, flat5("#ffffff")); c.ring(OUTW); return c
reg("ic_cinturao", cinturao(), 3, 1)
def cinturinho(): c = CC(24, 14); c.box(1, 4, 22, 9, VELU[2]); c.box(1, 4, 22, 4, VELU[0]); c.ell(12, 7, 5.4, 5.4, GOLD); c.box(10, 6, 13, 8, "#e0393e"); c.dot(11, 6, "#ffffff"); c.ring(OUTW); return c
reg("cinturinho", cinturinho(), 1, 1)
