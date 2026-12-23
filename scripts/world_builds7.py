# ================================================================== Pokéstops, tocas de raid e a Equipe Balance
CYN = P("#d8fbff", "#7ce4f8", "#34b4e4", "#2480bc", "#164a78", "#0c2440"); GLD = P("#fff2a8", "#ffcc3c", "#d09420", "#946018", "#5c3a10", "#2c1a08")
def parada(on):
    """poste baixo com a base de luz; o disco que gira é desenhado por cima (world-life-v8.js)"""
    c = CC(48, 90); r = CYN if on else P("#f0d8ff", "#c890f0", "#9460cc", "#6c449c", "#48306c", "#241838"); b = 85
    c.ell(23.5, b - 3, 19, 6, STONE); c.ell(23.5, b - 5, 15, 4.4, r); c.ell(23.5, b - 6, 10, 2.8, [r[0]] * 5)
    c.box(20, b - 46, 27, b - 6, IRON[2]); c.box(20, b - 46, 21, b - 6, IRON[0]); c.box(26, b - 46, 27, b - 6, IRON[4]); c.box(22, b - 40, 25, b - 14, r[1]); c.box(22, b - 40, 22, b - 14, r[0])
    c.box(17, b - 50, 30, b - 46, IRON[1]); c.box(17, b - 50, 30, b - 50, IRON[0]); c.ring(OUTW); c.eshadow(24, b, 21, 4, 90); return c
reg("parada", parada(1), 1, 1, 12, 85, light="a"); reg("parada1", parada(0), 1, 1, 12, 85)
def toca(on):
    c = CC(104, 84); b = 78; f = noise(c.h, c.w, 7, 3)
    m = (((c.xx - 52) / 48) ** 2 + ((c.yy - b) / 62) ** 2 < 1 + (f - .5) * .22) & (c.yy <= b); c.idx(m, np.clip(np.round(1.6 + (f - .5) * 3 + (c.xx - 52) / 40 + (c.yy - b + 40) / 60), 0, 4), STONE)
    for x0, y0, x1, y1 in ((20, b - 20, 34, b - 34), (70, b - 44, 84, b - 26), (40, b - 56, 56, b - 58), (14, b - 8, 24, b - 14)): c.line(x0, y0, x1, y1, STONE[4]); c.line(x0, y0 - 1, x1, y1 - 1, STONE[0])
    h = (((c.xx - 52) / 24) ** 2 + ((c.yy - b + 6) / 34) ** 2 < 1) & (c.yy <= b); d = np.hypot((c.xx - 52) / 24, (c.yy - b + 6) / 34); G_ = P("#fff0f8", "#ff9cd8", "#e8489c", "#a02868", "#581840") if on else P("#3c3648", "#302a3c", "#262130", "#1c1826", "#14101c")
    c.idx(h, np.digitize(d, [.3, .55, .76, .92]), G_); c.idx(h & (d > .92), 4, STONE)
    for x, y in ((12, b - 3), (90, b - 4), (30, b - 1), (76, b)): c.ell(x, y, 5, 4, STONE)
    for x, y in ((22, b - 38), (78, b - 50), (50, b - 62)): c.ell(x, y, 6, 3, LEAF)
    c.ring(OUTW); c.eshadow(52, b, 46, 4, 90); return c
reg("covil", toca(1), 3, 1, 16, 78, light="r"); reg("covil0", toca(0), 3, 1, 16, 78)
def balanca(c, x, y, k=1):
    """a balança dourada"""
    c.box(x - 11 * k, y + 2 * k, x + 11 * k, y + 3 * k, GLD[1]); c.box(x - 11 * k, y + 2 * k, x + 11 * k, y + 2 * k, GLD[0]); c.box(x - k, y - k, x + k, y + 17 * k, GLD[1]); c.box(x + k, y, x + k, y + 17 * k, GLD[2]); c.ell(x, y - k, 2.4 * k, 2.4 * k, GLD); c.box(x - 6 * k, y + 17 * k, x + 6 * k, y + 19 * k, GLD[2]); c.box(x - 6 * k, y + 17 * k, x + 6 * k, y + 17 * k, GLD[0])
    for s_ in (-1, 1):
        q = x + s_ * 9 * k; c.line(q, y + 3 * k, q - 4 * k, y + 10 * k, GLD[2]); c.line(q, y + 3 * k, q + 4 * k, y + 10 * k, GLD[2]); c.poly([(q - 5 * k, y + 10 * k), (q + 5 * k, y + 10 * k), (q + 3 * k, y + 13 * k), (q - 3 * k, y + 13 * k)], GLD[1]); c.box(q - 5 * k, y + 10 * k, q + 5 * k, y + 10 * k, GLD[0])
c = CC(48, 74); b = 70; c.box(6, 2, 9, b, WOOD[2]); c.box(6, 2, 6, b, WOOD[0]); c.box(4, 2, 44, 5, WOOD[1]); c.box(11, 6, 26, 40, "#25232d"); c.box(27, 6, 42, 40, "#f1f0f4"); c.poly([(11, 41), (26, 41), (26, 47)], "#25232d"); c.poly([(27, 41), (42, 41), (27, 47)], "#cccad6"); c.ell(26.5, 22, 13, 13, P("#34313d", "#34313d", "#34313d", "#25232d", "#25232d")); balanca(c, 26, 14, 1); c.ring(OUTW); c.eshadow(8, b, 6, 2, 80); reg("bandbal", c, 1, 1, 2, 70)
c = CC(46, 44); c.ell(22.5, 21.5, 21, 21, P("#4a4654", "#34313d", "#2c2934", "#25232d", "#1a1920")); balanca(c, 22, 11, 1); c.ring("#0b0a0f"); reg("ic_balanca", c, 1, 1, 0, 44)
# posto do Pory: base de recarga nos Centros Pokémon; o Pory flutua por cima (pory-v8.js)
c = CC(48, 40); b = 35; RP = P("#f4b4c0", "#dd5a6c", "#b4405a", "#7c3048", "#4c1c30"); BP = P("#c4e8f2", "#7cc4e0", "#50a4c9", "#3c84a8", "#2a6080")
c.ell(23.5, b - 5, 21, 6.4, RP); c.ell(23.5, b - 8, 21, 6.4, BP); c.ell(23.5, b - 9, 15, 4, IRON); c.ell(23.5, b - 9.4, 10, 2.4, CYN); c.box(8, b - 6, 9, b - 3, "#fdca69"); c.box(38, b - 6, 39, b - 3, "#fdca69"); c.box(21, b - 3, 26, b - 1, "#fdca69"); c.ring(OUTW); c.eshadow(24, b, 21, 4, 80); reg("postopory", c, 1, 1, 12, 35, light="a")
# pá do sítio (tirar terra arada, caminho e enfeite)
def i_shovel(c):
    c.line(20, 3, 11, 13, WOOD[1]); c.line(21, 3, 12, 13, WOOD[3]); c.line(17, 2, 22, 6, WOOD[0]); c.line(17, 3, 22, 7, WOOD[3])
    c.poly([(7, 10), (15, 17), (12, 22), (5, 24), (2, 21), (3, 14)], IRON[1]); c.poly([(11, 14), (15, 17), (12, 22), (5, 24)], IRON[3]); c.line(4, 15, 4, 20, IRON[0]); c.line(5, 21, 11, 14, IRON[4])
ici("pa", i_shovel)
