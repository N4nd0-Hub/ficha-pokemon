# ================================================================== Academia: o prédio (2 níveis), o telão dos TMs, a esteira e o tatame
BRKA = P("#dc8c70", "#cc745c", "#bc6450", "#9c5042", "#763a34", "#36181c"); SLT = P("#8c98b8", "#66749a", "#4c587c", "#384262", "#282e48", "#141828")
def bell(c, x, y, r=7, k=IRON, w=5):   # haltere de lado
    c.box(x - r, y - 1, x + r, y + 1, k[1]); c.box(x - r, y + 1, x + r, y + 1, k[3])
    for d in (-1, 1):
        a = x + d * r; c.box(a - 2, y - w, a + 2, y + w, RED[1]); c.box(a - 2, y - w, a + 2, y - w, RED[0]); c.box(a + 2, y - w, a + 2, y + w, RED[3]); b_ = a + d * 4; c.box(b_ - 1, y - w + 2, b_ + 1, y + w - 2, RED[2])
def academia(lv):
    W, D, H, R = 184, 58, 47, 32; s = std(W, D, H, R, 40, 50); c = s.c; L = []; m = W / 2; TR = GOLD if lv > 1 else WHITEW
    s.vol(0, W, D, H, R, BRKA, SLT, wt="stone", seed=111, ov=3, found=8)
    for X in (0, 52, W - 57, W - 5): c.box(*s.p(X, H), *s.p(X + 4, 8), WHITEW[1]); c.box(*s.p(X, H), *s.p(X, 8), WHITEW[0]); c.box(*s.p(X + 4, H), *s.p(X + 4, 8), WHITEW[3])
    s.door(m - 14, 28, 27, wood=TEAL, frame=WHITEW); a, b = s.p(m, 1); c.box(a, b - 26, a, b, TEAL[4])
    for X in (m - 11, m + 3): a, b = s.p(X, 11); c.box(a, b - 11, a + 8, b, "#a8dcec"); c.box(a, b - 11, a + 8, b - 10, "#e4fbff"); c.line(a + 1, b - 2, a + 6, b - 9, "#e4fbff")
    # vitrines: dá para ver os aparelhos lá dentro
    for X, kind in ((12, 0), (W - 46, 1)):
        a, b = s.p(X, 13); c.box(a - 2, b - 26, a + 35, b + 2, WHITEW[1]); c.box(a - 2, b + 2, a + 35, b + 2, WHITEW[4]); c.box(a, b - 24, a + 33, b, "#2c4a68"); c.box(a, b - 24, a + 33, b - 21, "#1e3450"); c.box(a, b - 3, a + 33, b, "#c88c50")
        if kind: c.box(a + 8, b - 22, a + 8, b - 18, IRON[1]); c.box(a + 5, b - 18, a + 11, b - 6, RED[2]); c.box(a + 5, b - 18, a + 6, b - 6, RED[0]); c.box(a + 19, b - 13, a + 30, b - 12, IRON[1]); [c.box(a + q, b - 16, a + q + 1, b - 9, GOLD[1]) for q in (19, 29)]; c.box(a + 24, b - 12, a + 25, b - 3, IRON[2])
        else: [(c.box(a + q, b - 6, a + q + 11, b - 3, IRON[0]), c.box(a + q, b - 4, a + q + 11, b - 3, IRON[2]), c.box(a + q + 9, b - 15, a + q + 10, b - 6, WHITEW[1]), c.box(a + q + 6, b - 17, a + q + 11, b - 14, TEAL[0])) for q in (3, 19)]
        c.line(a + 3, b - 14, a + 11, b - 22, "#7cb4d4"); c.line(a + 5, b - 14, a + 13, b - 22, "#7cb4d4"); L.append((a + 17, b - 10))
    s.cover(); r = s.roof
    # toldo listrado na entrada
    a, b = s.p(m - 23, 38, -9)
    for i in range(46):
        k = (i // 6) % 2; col = GOLD if k else WHITEW; c.box(a + i, b, a + i, b + 6, col[1]); c.box(a + i, b + 7, a + i, b + 9 + (1 if i % 6 in (1, 2, 3, 4) else 0), col[3] if k else col[2])
    c.box(a, b, a + 45, b, "#fff6d0")
    # letreiro com o haltere, em cima do beiral
    a, b = s.p(m, H + 12, -4); c.box(a - 28, b - 11, a + 28, b + 11, TR[3]); c.box(a - 28, b - 11, a + 28, b - 10, TR[0]); c.box(a - 26, b - 9, a + 26, b + 9, "#22304c"); c.box(a - 26, b - 9, a + 26, b - 8, "#141e34"); bell(c, a, b, 11, IRON, 6)
    for q in (-22, 21): c.box(a + q, b - 1, a + q + 1, b, GOLD[0])
    if lv > 1:
        for X in (30, W - 38):   # claraboias acesas
            a, b = s.p(X, H + R * .55, D * .26); c.box(a - 9, b - 5, a + 9, b + 5, WHITEW[1]); c.box(a - 7, b - 3, a + 7, b + 3, "#ffe08a"); c.box(a, b - 3, a, b + 3, WHITEW[2]); c.box(a - 7, b - 3, a + 7, b - 3, "#fff6c8")
        for X, col in ((3, RED), (W - 3, AQ)):
            a, b = s.p(X, H + R - 2, D / 2); c.box(a, b - 20, a + 1, b, IRON[1]); c.poly([(a + 2, b - 20), (a + 16, b - 16), (a + 2, b - 11)], col[1]); c.line(a + 2, b - 11, a + 16, b - 16, col[3])
    for dx in (-24, 20): a, b = s.p(m + dx, 24); c.box(a, b, a + 3, b + 5, "#ffe48a"); c.box(a, b - 1, a + 3, b - 1, IRON[3]); c.box(a, b + 6, a + 3, b + 6, IRON[3])
    end(s, f"academia{lv}", W, D, 8, 2, out="#20141e", lit=L)
academia(1); academia(2)
# ---- telão: roda os TMs
def telao():
    c = cv(3, 74); b = c.b; slab_(c, 5, b - 20, 75, 8, 3, WOOD); c.box(6, b - 10, 74, b, WOOD[3]); [drawer(c, x, b - 9, x + 21, b - 2, WOOD) for x in (7, 53)]
    c.box(30, b - 9, 51, b - 2, "#2c2834"); c.box(33, b - 7, 44, b - 6, "#7cf0a8"); c.ell(48, b - 5, 1.6, 1.6, RED)
    c.box(8, b - 68, 72, b - 20, "#2c2834"); c.box(8, b - 68, 72, b - 67, "#6a6478"); c.box(8, b - 21, 72, b - 20, "#16141c"); c.box(11, b - 65, 69, b - 24, "#183058"); c.box(11, b - 65, 69, b - 52, "#24508c"); c.box(11, b - 30, 69, b - 24, "#c89458"); c.box(11, b - 30, 69, b - 30, "#e8bc7c")
    # o disco girando e um golpe acertando o alvo
    c.ell(24, b - 44, 9, 9, GLS); c.ell(24, b - 44, 9, 9, P("#ffffff", "#d8ecff", "#a4c8f0", "#8c9ce0", "#6c70b4", "#2c2c54")); c.ell(24, b - 44, 3, 3, P(*["#183058"] * 6)); c.line(18, b - 50, 22, b - 47, "#ffffff")
    for i, r in enumerate((9, 6, 3)): c.ell(56, b - 42, r, r, [(RED[1], WT[0], RED[1])[i]] * 5)
    for q in range(3): c.line(36 + q * 4, b - 44 + (q % 2) * 4, 41 + q * 4, b - 44 + ((q + 1) % 2) * 4, "#ffd23f", 2)
    c.line(13, b - 63, 26, b - 63, "#8cc8ff"); c.box(63, b - 62, 66, b - 60, RED[1]); return c
hp("telao", telao(), 3, 1, light="a")
def esteira():
    c = cv(1, 52); b = c.b; c.poly([(6, b - 26), (25, b - 26), (27, b), (4, b)], IRON[3]); c.poly([(9, b - 24), (22, b - 24), (24, b - 3), (7, b - 3)], "#34323e")
    for y in range(int(b - 22), int(b - 3), 5): c.line(9, y, 22, y, "#4c4a58")
    c.box(4, b - 3, 27, b, TN[2]); c.box(4, b - 3, 27, b - 3, TN[0])
    for x in (5, 24): c.box(x, b - 46, x + 2, b - 14, IRON[1]); c.box(x + 2, b - 46, x + 2, b - 14, IRON[3])
    c.box(4, b - 50, 27, b - 40, TN[1]); c.box(4, b - 50, 27, b - 49, TN[0]); c.box(4, b - 41, 27, b - 40, TN[3]); c.box(8, b - 47, 19, b - 43, "#1c3048"); c.box(9, b - 45, 12, b - 44, "#7cf0a8"); c.box(14, b - 46, 17, b - 44, "#7cf0a8"); c.box(22, b - 46, 24, b - 44, RED[1]); return c
hp("esteira", esteira())
def tatami(w, h):   # placas de encaixe, com a borda na cor escolhida
    c = C(w * 24, h * 24); c.box(0, 0, w * 24 - 1, h * 24 - 1, TN[2]); c.box(0, 0, w * 24 - 1, 1, TN[1]); c.box(0, h * 24 - 2, w * 24 - 1, h * 24 - 1, TN[4]); n = noise(c.h, c.w, 2, 5)
    m = (c.xx >= 6) & (c.xx < w * 24 - 6) & (c.yy >= 6) & (c.yy < h * 24 - 6); k = ((c.xx - 6) // 28 + (c.yy - 6) // 30) % 2; c.idx(m, np.where(n > .8, 1, 0) + k, P("#f4e2b4", "#ead29c", "#dcc088", "#c4a46c", "#a08450", "#5c4828"))
    e = m & (((c.xx - 6) % 28 == 0) | ((c.yy - 6) % 30 == 0)); c.put(e, "#c4a46c"); c.put(m & ((c.yy == 6) | (c.xx == 6)), TN[4])
    for a in range(10, w * 24 - 8, 12): c.box(a, 2, a + 3, 3, TN[0]); c.box(a, h * 24 - 4, a + 3, h * 24 - 3, TN[3])
    return c
rreg("tatami", tatami(5, 4), 5, 4)
ici("tm", lambda c: (c.ell(12.5, 13, 10, 10, P("#ffffff", "#d8ecff", "#a4c8f0", "#8c9ce0", "#6c70b4", "#2c2c54")), c.ell(12.5, 13, 4, 4, GOLD), c.ell(12.5, 13, 1.6, 1.6, P(*["#2c2c54"] * 6)), c.line(6, 7, 10, 10, "#ffffff")))
ici("haltere", lambda c: bell(c, 12, 13, 6, IRON, 7))
# ================================================================== Natal: a árvore grande da sala (aparece por data, em sitio-v8.js)
def natal():
    q = pine(122, 176, 77, P("#a4e08c", "#5cb860", "#38904c", "#24703f", "#185034", "#0c2c20"), .16); W, H = 150, 206; c = C(W, H); ox = (W - q.w) // 2; oy = 14; cx = ox + q.w / 2; b = H - 6; top = oy + int(np.where(q.a[..., 3] > 0)[0].min())
    q.a[(q.a[..., 3] > 0) & (q.a[..., 3] < 255)] = 0; c.over(q, ox, oy); green = c.a[..., 3] == 255; bulbs = []; ye = oy + 160
    def span(y): xs = np.where(green[int(y)])[0]; return (xs.min(), xs.max()) if len(xs) else (cx, cx)
    # festão dourado em voltas
    for k, y in enumerate(range(top + 24, ye - 8, 22)):
        l, r = span(y); w = r - l
        for i in range(int(w) + 1):
            t = i / max(1, w); X = l + i; Y = y + 9 * np.sin(t * np.pi) + 6 * (t - .5) * (1 if k % 2 else -1)
            if green[int(Y), int(X)] and green[min(H - 1, int(Y) + 1), int(X)]: c.dot(X, Y, "#ffe48a" if i % 4 < 2 else "#e8b23c"); c.dot(X, Y + 1, "#b87c24"); c.dot(X, Y + 2, "#185034")
    # bolas e luzinhas
    rr = random.Random(12); R_ = [RED, GOLD, BLUE, P("#ffd8ec", "#f48cbc", "#d05c94", "#9c3c6c", "#682848", "#381428"), P("#ffffff", "#e8eef8", "#bcc8e0", "#8c98b8", "#5c6484", "#282c44")]; put_ = []
    for y in range(top + 16, ye, 13):
        l, r = span(y); n = max(1, int((r - l) / 15))
        for i in range(n):
            X = l + (i + .5) * (r - l) / n + rr.uniform(-4, 4); Y = y + rr.uniform(-3, 3)
            if not green[int(Y), int(np.clip(X, 0, W - 1))] or any((X - a) ** 2 + (Y - d) ** 2 < 130 for a, d in put_): continue
            put_.append((X, Y))
            if len(put_) % 3: k = R_[rr.randrange(5)]; c.ell(X, Y, 4.6, 4.6, [k[5]] * 6); c.ell(X, Y, 3.7, 3.7, k); c.dot(X - 1, Y - 2, "#ffffff"); c.box(X, Y - 5, X, Y - 4, GOLD[1])
            else: c.box(X - 1, Y - 1, X + 1, Y + 1, "#fff6c0"); bulbs.append([int(X), int(Y)])
    # estrela
    pts = []; sy = top - 1
    for i in range(10): a = -np.pi / 2 + i * np.pi / 5; r = 12 if i % 2 == 0 else 5; pts.append((cx + r * np.cos(a), sy + r * np.sin(a)))
    c.poly(pts, "#ffd23f"); c.poly([pts[0], pts[1], (cx, sy)], "#fff6b8"); c.poly([pts[8], pts[9], (cx, sy)], "#fff0a0"); c.poly([pts[4], pts[5], (cx, sy)], "#e0982c"); c.poly([pts[3], pts[4], (cx, sy)], "#f0b030")
    # vaso e presentes
    c.box(cx - 13, b - 20, cx + 12, b - 2, RED[2]); c.box(cx - 13, b - 20, cx - 9, b - 2, RED[1]); c.box(cx + 8, b - 20, cx + 12, b - 2, RED[3]); c.box(cx - 15, b - 23, cx + 14, b - 18, GOLD[1]); c.box(cx - 15, b - 23, cx + 14, b - 22, GOLD[0]); c.box(cx - 15, b - 18, cx + 14, b - 18, GOLD[3])
    def gift(x, y, w, h, r, f):
        c.box(x, y - h, x + w, y, r[2]); c.box(x, y - h, x + w, y - h + 5, r[1]); c.box(x, y - h, x + w, y - h, r[0]); c.box(x, y - h + 6, x + w, y - h + 6, r[3]); m = x + w // 2; c.box(m - 1, y - h, m + 1, y, f[1]); c.box(m + 2, y - h, m + 2, y, f[3]); c.ell(m - 4, y - h - 2, 4, 3, f); c.ell(m + 4, y - h - 2, 4, 3, f); c.box(m - 1, y - h - 2, m + 1, y - h, f[2]); c.box(x, y, x + w, y, r[4])
    gift(cx - 58, b - 4, 26, 19, BLUE, GOLD); gift(cx + 32, b - 5, 24, 22, GOLD, RED); gift(cx - 36, b, 18, 14, P("#c8f4b0", "#7cd06c", "#4ca450", "#347840", "#205030", "#102818"), RED); gift(cx + 16, b, 20, 13, VIO, P("#ffffff", "#f4f0e4", "#d8d0c0", "#a8a094", "#706a68", "#302c34"))
    c.ring("#141c1c"); c.eshadow(cx + 1, b, 62, 7, 80); x0 = int(cx - 36)
    reg("h_natal", c, 3, 2, x0, b, bulbs=[[x - x0, y - b] for x, y in bulbs], star=[int(cx) - x0, sy - b])
natal()
