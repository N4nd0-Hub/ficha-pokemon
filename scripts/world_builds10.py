# ================================================================== Creche: casinha, ninhos, chocadeira, lagoinha, brinquedos e o painel da vaquinha
CREW = P("#fffaf0", "#fdeed0", "#ecd4a8", "#c8a878", "#8e7250", "#46342a"); CRER = P("#ffd0c4", "#f8a094", "#e4746c", "#b84e54", "#803644", "#401a28"); STRAW = P("#fff0b0", "#f0d478", "#d8b04c", "#ac8034", "#785424", "#3c2814"); PINKW = P("#ffe4ec", "#f8b8cc", "#e888a8", "#c0607f", "#8a4060", "#442034")
def eggy(c, x, y, r=6, spot="#7cd0a8", hi=1):
    c.ell(x, y, r * .8, r, P("#ffffff", "#fff6e4", "#ecdcc0", "#ccb494", "#94785c", "#4c382c"))
    for a, b, q in ((-.3, .1, .28), (.35, -.25, .24), (.25, .5, .26), (-.1, -.6, .18)): e = (c.xx - x - a * r) ** 2 + (c.yy - y - b * r) ** 2 <= max(1, q * r) ** 2; c.put(e, spot)
def crechehouse():
    W, D, H, R = 138, 74, 40, 46; s = std(W, D, H, R, 42); c = s.c; L = []; m = W / 2
    s.vol(0, W, D, H, R, CREW, CRER, kind="gable", wt="wood", seed=101, ov=6, found=7)
    for X in (0, W - 4): c.box(*s.p(X, H), *s.p(X + 3, 8), WHITEW[1]); c.box(*s.p(X + 3, H), *s.p(X + 3, 8), WHITEW[3])
    c.box(*s.p(0, H + 1), *s.p(W, H - 2), WHITEW[1]); c.box(*s.p(0, H - 3), *s.p(W, H - 3), WHITEW[4])
    s.door(m - 11, 22, 27, wood=P("#c8f4e0", "#8cdcbc", "#5cbc98", "#3c9478", "#286854", "#143830"), frame=WHITEW, arch=True)
    L += wins(s, [(14, 13), (W - 28, 13)], w=14, h=13, shut=TEAL, box=True)
    a, b = s.p(m, H + 19); c.ell(a, b, 13, 13, [WOOD[3]] * 5); c.ell(a, b, 11, 11, P("#e4fbf0", "#c4f0dc", "#a4e0c8", "#80c8ac", "#5ca48c", "#3c7c68")); eggy(c, a, b, 9)
    s.cover(); a, b = s.p(m, H + R - 6)
    for i in range(9):   # bandeirinhas na entrada
        t = i / 8; x, y = s.p(12 + (W - 24) * t, H - 3); y += 10 * t * (1 - t); c.poly([(x - 4, y), (x + 4, y), (x, y + 7)], ("#e4574c", "#ffd23f", "#4f8de8", "#5cc79c", "#e888a8")[i % 5]); c.line(x - 4, y, x + 4, y, "#7e5c38")
    end(s, "creche", W, D, 6, 3, out="#3a2430", lit=L)
crechehouse()
def nestcr():
    c = C(56, 32); b = 27; m = (((c.xx - 27) / 25) ** 2 + ((c.yy - b + 8) / 11) ** 2 < 1); n = noise(32, 56, 1.5, 7); c.idx(m, np.clip(np.round(1.3 + (n - .5) * 5 + (c.yy - b + 8) / 9), 0, 4), STRAW); h = (((c.xx - 27) / 17) ** 2 + ((c.yy - b + 11) / 6) ** 2 < 1); c.idx(h, np.clip(np.round(3 - (c.yy - b + 11) / 5 + (n - .5) * 2), 1, 4), STRAW)
    rr = random.Random(4)
    for i in range(16): x = rr.uniform(4, 49); y = b - 4 + rr.uniform(-6, 3); c.line(x, y, x + rr.uniform(-6, 6), y + rr.uniform(-3, 3), STRAW[rr.randrange(3)])
    c.ring("#3c2814"); return c
reg("ninhocr", nestcr(), 2, 1, 3, 27)
def oneegg(): c = C(18, 22); eggy(c, 8, 10, 8); c.ring("#4c382c"); return c
reg("ovocr", oneegg(), 1, 1, -3, 20); ici("ovo", lambda c: eggy(c, 12, 13, 10))
def incub():
    c = C(32, 52); b = 47; c.box(3, b - 16, 27, b, PINKW[2]); c.box(3, b - 16, 27, b - 15, PINKW[0]); c.box(3, b - 16, 5, b, PINKW[1]); c.box(25, b - 16, 27, b, PINKW[3]); c.box(3, b - 1, 27, b, PINKW[4]); c.box(7, b - 11, 16, b - 5, "#24364c"); c.box(8, b - 9, 15, b - 9, "#7cf0a8"); c.box(8, b - 7, 12, b - 7, "#ffd23f"); c.box(20, b - 11, 22, b - 9, "#e4574c"); c.box(20, b - 7, 22, b - 5, "#5cc79c")
    c.box(5, b - 19, 25, b - 17, STRAW[2]); eggy(c, 15, b - 25, 8, "#f8a094"); m = (((c.xx - 15) / 12) ** 2 + ((c.yy - b + 17) / 24) ** 2 < 1) & (c.yy <= b - 17); r = m & ~((((c.xx - 15) / 11) ** 2 + ((c.yy - b + 17) / 22.5) ** 2 < 1)); c.put(r, "#a8dcec"); c.put(m & (c.xx > 7) & (c.xx < 10) & (c.yy > b - 34) & (c.yy < b - 22), "#ffffff"); c.ring("#2c1c2c"); return c
reg("chocadeira", incub(), 1, 1, 3, 47, light="g")
def pondcr():
    w, h = 78, 56; c = C(w, h); n = noise(h, w, 6, 9); d = ((c.xx - 38) / 35) ** 2 + ((c.yy - 28) / 22) ** 2 + (n - .5) * .25; c.idx(d < 1, 1 + (n > .6), P("#d8ccb8", "#b8a890", "#94846c", "#6c6050", "#4c4238", "#2c2620")); u = np.arctan2(c.yy - 28, c.xx - 38); c.put((d < 1) & (np.abs((u * 3.2) % 1) < .12), "#6c6050"); q = d < .7; c.idx(q, np.where(d > .6, 3, np.where((c.yy + n * 6) % 9 < 1.3, 0, 1 + (n > .55))), P("#c8f0fc", "#6cc0ec", "#4c9cd8", "#3474b4", "#24508c", "#142c50"))
    for x, y in ((28, 24), (50, 33)): c.ell(x, y, 5, 3, GRL); c.put((abs(c.xx - x - 2) < 1.5) & (abs(c.yy - y) < 1), "#6cc0ec")
    c.box(27, 20, 29, 21, "#f8b8cc"); c.box(28, 19, 28, 22, "#ffffff"); c.ring("#2c2620"); return c
reg("lagoinha", pondcr(), 3, 2, 3, 51)
def toys():
    c = C(56, 34); b = 29
    def cube(x, y, r, k): c.box(x, y - 10, x + 10, y, r[2]); c.box(x, y - 10, x + 10, y - 9, r[0]); c.box(x, y - 10, x, y, r[1]); c.box(x + 10, y - 10, x + 10, y, r[4]); c.box(x + 4, y - 7, x + 6, y - 3, k)
    cube(3, b, BLUE, "#ffffff"); cube(15, b, P("#ffe8a0", "#ffd23f", "#eab42c", "#b8821c", "#7c5412", "#3c2808"), "#ffffff"); cube(9, b - 11, P("#a8f0c8", "#5cc79c", "#3c9e80", "#2a7466", "#1e504c", "#102c30"), "#ffffff"); c.ell(40, b - 8, 9, 9, CRER); c.put(((c.xx - 40) ** 2 + (c.yy - b + 8) ** 2 < 78) & (abs(c.yy - b + 8 - (c.xx - 40) * .3) < 2), "#ffffff"); c.ring("#2c1c22"); return c
put("brinquedos", toys(), 2, 1)
def panel():
    c = C(56, 56); b = 51
    for x in (7, 43): c.box(x, b - 34, x + 4, b, WOOD[2]); c.box(x, b - 34, x, b, WOOD[0]); c.box(x + 4, b - 34, x + 4, b, WOOD[4])
    c.box(3, b - 38, 51, b - 13, WOOD[1]); c.box(3, b - 38, 51, b - 38, WOOD[0]); c.box(5, b - 36, 49, b - 15, "#fff2d4"); c.box(3, b - 13, 51, b - 12, WOOD[4]); eggy(c, 15, b - 25, 7)
    for i, k in enumerate(("#5cc79c", "#ffd23f", "#e888a8")): c.box(26, b - 33 + i * 6, 46, b - 30 + i * 6, "#d8c4a0"); c.box(26, b - 33 + i * 6, 26 + (18, 12, 6)[i], b - 30 + i * 6, k)
    c.quad((0, b - 46), (54, 0), (0, 8), shingle(4, 6), CRER); c.box(0, b - 38, 54, b - 38, CRER[4]); c.box(20, b - 11, 34, b - 1, WOOD[2]); c.box(20, b - 11, 34, b - 11, WOOD[0]); c.box(24, b - 9, 30, b - 8, "#24161c"); c.ell(27, b - 14, 3, 3, GOLD); c.ring("#2c1c22"); return c
put("painelcr", panel(), 2, 1)
