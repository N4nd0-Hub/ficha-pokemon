# ================================================================== Casas novas do sítio: Casa dos Pokémon, Casa da Vila, silo e lote
PLASTC = P("#fff6e4", "#f2dfbf", "#dcc098", "#b4946c", "#7e6248", "#3c2a22"); TOCAR = P("#9ce8c4", "#5cc79c", "#3c9e80", "#2a7466", "#1e504c", "#102c30"); VILAR = P("#a8c4f0", "#7498d8", "#5274b4", "#3a548c", "#2a3a66", "#161e3a")
def pokeb(c, x, y, r=9):   # emblema redondo de madeira com bola pintada
    c.ell(x, y, r + 2, r + 2, [WOOD[4]] * 5); d = (c.xx - x) ** 2 + (c.yy - y) ** 2 <= r * r; c.put(d & (c.yy < y - 1), "#e4574c"); c.put(d & (c.yy < y - 1) & (c.xx < x - r * .3) & (c.yy < y - r * .4), "#f7a08c"); c.put(d & (abs(c.yy - y) <= 1), "#2c1c22"); c.put(d & (c.yy > y + 1), "#fff8ec"); c.put(d & (c.yy > y + 1) & (c.xx > x + r * .35), "#d8ccc0")
    e = (c.xx - x) ** 2 + (c.yy - y) ** 2; c.put(e <= 10, "#2c1c22"); c.put(e <= 4, "#fff8ec")
def toca(lv):
    W, D, H, R = 160, 82, 42, 50; s = std(W, D, H, R, 44); c = s.c; L = []
    s.vol(0, W, D, H, R, PLASTC, TOCAR, kind="gable", wt="plaster", seed=91, ov=7, found=8)
    for X in (0, W - 4): c.box(*s.p(X, H), *s.p(X + 3, 9), WOOD[2]); c.box(*s.p(X, H), *s.p(X, 9), WOOD[0])
    c.box(*s.p(0, H + 1), *s.p(W, H - 2), WOOD[2]); c.box(*s.p(0, H + 1), *s.p(W, H + 1), WOOD[0]); c.box(*s.p(0, H - 3), *s.p(W, H - 3), WOOD[4])
    m = W / 2; s.door(m - 12, 24, 29, wood=WOOD, frame=WOOD, arch=True); L += wins(s, [(12, 14), (36, 14), (W - 49, 14), (W - 25, 14)], w=13, h=13, box=True)
    a, b = s.p(m, H + 21); pokeb(c, a, b, 10)
    for k, X in enumerate((m - 40, m + 40)):   # respiros redondos na empena
        a, b = s.p(X, H + 9); c.ell(a, b, 6, 6, [WOOD[3]] * 5); c.ell(a, b, 4, 4, P(*[("#8cd0ec", "#ffe08a")[lv > 1]] * 5))
    s.cover()
    if lv > 1: s.chimney(W * .76, D * .5, 24, 11)
    for dx in (-21, 18): a, b = s.p(m + dx, 26); c.box(a, b, a + 3, b + 5, "#ffe48a"); c.box(a, b - 1, a + 3, b - 1, IRON[3]); c.box(a, b + 6, a + 3, b + 6, IRON[3])
    end(s, f"toca{lv}", W, D, 7, 3, out="#1c1c28", lit=L)
toca(1); toca(2)
def vila():
    W, D, H, R = 184, 84, 54, 46; s = std(W, D, H, R, 50, 56); c = s.c; L = []
    s.vol(0, W, D, H, R, PLASTC, VILAR, wt="plaster", seed=95, ov=6, found=8, timber=WOOD)
    m = 92; L += wins(s, [(16, 14), (46, 14), (W - 60, 14), (W - 30, 14)], w=14, h=15, shut=TEAL, box=True); s.cover()
    # alpendre: empena da entrada para a frente do telhado
    b0, x0 = s.b, s.x0; s.b += 6; s.vol(m - 25, 50, 30, 50, 24, PLASTC, VILAR, kind="gable", wt="plaster", seed=96, ov=5, found=8); s.door(m - 9, 18, 28, wood=WOOD, frame=WOOD); L += wins(s, [(m - 5, 50)], w=10, h=10)
    s.cover(); s.b = b0; s.x0 = x0; s.roof = dict(s.roof, kind="side", W=W, D=D, H=H, R=R); s.chimney(150, D * .5, 24, 12)
    for dx in (-20, 16): a, b = s.p(m + dx, 16); c.box(a, b, a + 3, b + 5, "#ffe48a"); c.box(a, b - 1, a + 3, b - 1, IRON[3]); c.box(a, b + 6, a + 3, b + 6, IRON[3])
    end(s, "vila", W, D, 8, 3, out="#1e1a30", lit=L)
vila()
def silo():
    c = C(74, 128); b = 122; x0, x1 = 8, 56; cx = 32
    m = (c.xx >= x0) & (c.xx <= x1) & (c.yy >= 36) & (c.yy <= b - 5 + 5 * np.sqrt(np.clip(1 - ((c.xx - cx) / 24.5) ** 2, 0, 1))); u = np.arcsin(np.clip((c.xx - cx) / 24.5, -1, 1)); band = ((c.yy - 5 * np.sqrt(np.clip(1 - ((c.xx - cx) / 24.5) ** 2, 0, 1))) % 17) < 2
    k = np.where(u < -1.0, 2, np.where(u < -.25, 1, np.where(u < .55, 2, np.where(u < 1.05, 3, 4)))); k = np.where((np.abs(u * 8 - np.round(u * 8)) < .07), k + 1, k); c.idx(m, np.clip(k, 0, 5), BARN); c.idx(m & band, np.clip(k - 1, 0, 5), WHITEW)
    d = (((c.xx - cx) / 27) ** 2 + ((c.yy - 38) / 30) ** 2 < 1) & (c.yy <= 38 + 5 * np.sqrt(np.clip(1 - ((c.xx - cx) / 27.5) ** 2, 0, 1))); q = np.where(u < -.6, 2, np.where(u < .1, 1, np.where(u < .8, 2, 3))); q = np.where((np.abs(u * 4 - np.round(u * 4)) < .08), q + 1, q); c.idx(d, q, SLATE); c.ell(cx, 8, 4, 4, GOLD)
    c.box(cx - 9, b - 28, cx + 8, b + 3, WHITEW[1]); c.idx((c.xx >= cx - 7) & (c.xx <= cx + 6) & (c.yy >= b - 26) & (c.yy <= b + 3), planks(4, False, 3)(c.xx, c.yy, 0, 0), WOOD); c.box(cx + 3, b - 13, cx + 4, b - 12, GOLD[1])
    c.box(cx - 6, 54, cx + 5, 65, WHITEW[1]); c.box(cx - 4, 56, cx + 3, 63, "#24161c"); c.box(cx - 4, 60, cx + 3, 63, "#e0b04c"); c.box(cx - 4, 60, cx + 3, 60, "#fff0a0")
    for x in (47, 53): c.box(x, 44, x, b - 4, IRON[1])
    for y in range(47, b - 5, 6): c.box(47, y, 53, y, IRON[2])
    c.ring("#241420"); reg("silo", c, 2, 2, 8, 124)
silo()
def lote():   # terreno marcado: estacas e corda, 7 × 5 quadrados
    w, h = 7 * 24, 5 * 24; c = C(w + 4, h + 14); n = noise(c.h, c.w, 9, 6); e = np.minimum(np.minimum(c.xx - 5, w - 3 - c.xx), np.minimum(c.yy - 15, h + 8 - c.yy)); m = e + (n - .5) * 10 > 4
    c.idx(m, np.where(n > .68, 0, np.where(n < .28, 2, 1)), P("#e6c48c", "#d8b078", "#c89c64", "#a87c4c", "#80583a", "#4c3428")); c.put(m & ~np.roll(m, 1, 0), "#a87c4c"); rr = random.Random(5)
    for i in range(46): x, y = rr.randrange(14, w - 12), rr.randrange(24, h); (c.box(x, y, x + 1, y, "#a87c4c") if i % 3 else c.box(x, y, x + 2, y + 1, "#9ad45c"))
    P_ = [(3, 12), (w // 2, 12), (w - 2, 12), (3, h // 2 + 10), (w - 2, h // 2 + 10), (3, h + 9), (w - 2, h + 9)]
    def rope(a, b, sag=4):
        for i in range(61): t = i / 60; x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t - 6 + sag * 4 * t * (1 - t); c.dot(x, y, "#f4e0b0" if i % 4 < 2 else "#c8a468"); c.dot(x, y + 1, "#7e5c38")
    for a, b in ((0, 1), (1, 2)): rope(P_[a], P_[b])
    for a, b in ((0, 3), (3, 5), (2, 4), (4, 6)): rope(P_[a], P_[b], 0)
    for x, y in P_: c.box(x - 1, y - 9, x + 2, y + 1, WOOD[2]); c.box(x - 1, y - 9, x - 1, y + 1, WOOD[0]); c.box(x + 2, y - 9, x + 2, y + 1, WOOD[4]); c.box(x - 1, y - 10, x + 2, y - 10, WOOD[0])
    reg("lote", c, 7, 5, 0, h + 12, flat=1)
lote()
