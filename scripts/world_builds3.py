# ================================================================== Terras de Typhon
# Typhon: obsidiana e telha rubra; Lethe: adobe e lona; Neo Astra: vidro, aço e neon
OBS = P("#8c8498", "#6a6276", "#4e4858", "#383440", "#26232e", "#12101a"); ADOBE = P("#fbe4b4", "#ecc88a", "#d0a464", "#a67c48", "#765436", "#3e2a20"); STEEL = P("#ffffff", "#e4ecfa", "#bccce8", "#8ca0c8", "#5c6c98", "#1c2848"); GLASS = P("#e8faff", "#a4d4f8", "#649ee4", "#3c6cb8", "#264680", "#12203f"); DGLASS = P("#b8ccf4", "#6c8cd0", "#4460a4", "#2c4078", "#1c2a54", "#0c142c")
h_side("casaT0", OBS, RED, None, seed=61, timber=None, fr=OBS, wt="stone", box=False); h_side("casaT1", OBS, RED, None, W=90, D=78, H=46, R=40, door=37, fw=4, L=((10, 14), (68, 14)), kind="gable", timber=None, arch_=True, seed=62, fr=OBS, wt="stone", box=False); h_side("casaT2", OBS, ORG, None, W=112, seed=63, timber=None, door=16, L=((50, 14), (82, 14)), fr=OBS, wt="stone", box=False)
heal("centroT", OBS, CORR, OBS, 64, "stone"); shop("lojaT", OBS, BLUE, OBS, 65); heal("centroL", ADOBE, CORR, ADOBE, 66); shop("lojaL", ADOBE, BLUE, ADOBE, 67)
def fgym():
    W = 312; c = C(W + 70, 300); x0 = 30; b = 288; mid = x0 + W / 2; F = P("#fff6b8", "#ffc23c", "#f0702c", "#a83420"); lit = []
    for x, h in ((x0 + 22, 150), (x0 + W - 22, 150)): q = C(c.w, c.h); spire(q, x, b, 46, h, 0, OBS, RED, blocks(11, 8, 4), 4, 5, 0, [(0, 70, 9, 22, F)], None, True); q.ring(OBS[5]); c.over(q); lit.append((x, b - 82))
    q = C(c.w, c.h); q.quad((x0 + 40, b - 104), (W - 80, 0), (0, 104), blocks(14, 9, 8, 1), OBS); q.box(x0 + 40, b - 12, x0 + W - 40, b, OBS[3]); q.ring(OBS[5]); c.over(q)
    def roof(y, w, h, ov):   # telhado curvo de duas águas, visto de frente
        q = C(c.w, c.h); t = np.clip((q.yy - y + h) / h, 0, 1); hw = w / 2 - 26 + (26 + ov) * t ** 1.8; m = (q.yy >= y - h) & (q.yy <= y) & (np.abs(q.xx - mid) <= hw); q.idx(m, shingle(7, 8, 5)(q.xx - x0 + 0., q.yy - y + h + 0., 0, t) + (q.xx > mid + w * .25), RED); q.box(mid - w / 2 + 24, y - h - 4, mid + w / 2 - 24, y - h + 1, GOLD[2]); q.box(mid - w / 2 + 24, y - h - 4, mid + w / 2 - 24, y - h - 4, GOLD[0]); q.box(mid - w / 2 - ov, y, mid + w / 2 + ov, y + 4, RED[4]); [q.poly([(mid + s_ * (w / 2 + ov), y + 2), (mid + s_ * (w / 2 + ov + 12), y - 14), (mid + s_ * (w / 2 + ov - 14), y - 6)], GOLD[2]) for s_ in (-1, 1)]; q.ring(RED[5]); c.over(q)
    q = C(c.w, c.h); q.quad((mid - 70, b - 170), (140, 0), (0, 50), blocks(14, 9, 9, 1), OBS); q.ring(OBS[5]); c.over(q); roof(b - 104, W - 90, 40, 26); [arch(c, mid + k, b - 134 + 22, 15, 24, F, OBS) or lit.append((mid + k, b - 122)) for k in ()]
    q = C(c.w, c.h); q.quad((mid - 60, b - 180), (120, 0), (0, 40), blocks(14, 9, 9, 1), OBS); [arch(q, mid + k, b - 146, 14, 24, F, OBS) for k in (-36, 0, 36)]; q.ring(OBS[5]); c.over(q); lit += [(mid + k, b - 156) for k in (-36, 0, 36)]; roof(b - 180, 130, 40, 24)
    for k in (-96, -62, 62, 96): arch(c, mid + k, b - 34, 16, 40, F, OBS); lit.append((mid + k, b - 52))
    arch(c, mid, b - 4, 58, 80, P("#8a3a2c", "#6c2a26", "#501e20", "#38141a"), OBS); c.box(mid, b - 80, mid, b - 4, "#1c0c10"); [c.ell(mid + a, b - 36, 3, 3, GOLD) for a in (-7, 7)]
    fl = lambda X, Y, s_: [c.poly([(X - s_ * k, Y), (X - s_ * k * .5, Y - s_ * 1.7 * k), (X + s_ * .1 * k, Y - s_ * 2.8 * k), (X + s_ * k * .6, Y - s_ * 1.4 * k), (X + s_ * k, Y)], F[i]) for i, k in ((3, 1.25), (2, 1.), (1, .72), (0, .4))]
    fl(mid, b - 224, 9); lit.append((mid, b - 236)); [fl(mid + s_ * 48, b - 26, 6) or c.box(mid + s_ * 48 - 8, b - 26, mid + s_ * 48 + 8, b - 20, IRON[2]) or c.box(mid + s_ * 48 - 2, b - 20, mid + s_ * 48 + 2, b, IRON[3]) for s_ in (-1, 1)]
    for i in range(3): c.box(mid - 40 - i * 7, b - 4 + i * 4, mid + 40 + i * 7, b - 1 + i * 4, OBS[0]); c.box(mid - 40 - i * 7, b - 1 + i * 4, mid + 40 + i * 7, b - 1 + i * 4, OBS[3])
    c.shadow([(x0, b), (x0 + W, b), (x0 + W + 24, b - 14), (x0 + W + 24, b - 60)], 90); reg("ginasioF", c, 13, 5, x0, b, door=5, dw=2, lit=[[int(x - x0), int(y - b)] for x, y in lit])
fgym()
def bigforge(): c = C(90, 170); spire(c, 40, 160, 50, 120, 0, OBS, RED, blocks(11, 8, 4), 4, 5, 0, [(0, 18, 24, 34, P("#fff6b8", "#ffc23c", "#f0702c", "#a83420"))], None, True); c.idx((np.abs(c.xx - 40) < 17) & (c.yy > 34) & (c.yy < 40), 1, P("#ffc23c", "#f0702c")); c.ring(OBS[5]); c.eshadow(46, 163, 32, 7, 80); return c
reg("chamine", bigforge(), 2, 2, 16, 162, lit=[[24, -34]], smoke=[24, -134], fire=[24, -20])
def brazier(): c = C(28, 48); b = 44; c.box(12, b - 22, 15, b, IRON[2]); c.box(8, b - 2, 19, b, IRON[3]); c.box(5, b - 27, 22, b - 21, IRON[1]); c.box(5, b - 21, 22, b - 20, IRON[4]); [c.poly([(13.5 - k, b - 27), (13.5 - k * .3, b - 27 - k * 1.9), (14 + k * .5, b - 27 - k * 1.3), (13.5 + k, b - 27)], z) for k, z in ((8, "#d8401c"), (6, "#ff7a28"), (4, "#ffc23c"), (2, "#fff6b0"))]; c.ring(IRON[5]); return c
put("braseiro", brazier(), sh=(8, 3), ring=None, fire=[12, -28])
OR = P("#a898b4", "#6c6078", "#4a4254", "#322c3a", "#201c26", "#0e0c12"); reg("orock0", rock(22, 19, 2, OR), 1, 1); reg("orock1", rock(42, 34, 5, OR), 2, 1); reg("orock2", rock(68, 58, 8, OR), 3, 2)
FIRE = P("#fff8d0", "#ffc85c", "#f8842c", "#c8481c", "#84281c", "#341018"); reg("cryf0", crystal(26, 28, 3, FIRE, 4, bed=OR), 1, 1, light="f"); reg("cryf1", crystal(50, 58, 7, FIRE, 7, bed=OR), 2, 1, light="f"); reg("ostal", stal(26, 42, 3, OR), 1, 1)
for i, (w, h) in enumerate(((60, 80), (50, 64))): reg(f"qtree{i}", dead(w, h, [14, 33][i], False, P("#5c545c", "#443c46", "#302a34", "#221e28", "#16131c", "#08070c")), 1, 1)
def geyser(): c = C(40, 24); c.idx(((c.xx - 19) / 17) ** 2 + ((c.yy - 13) / 8) ** 2 < 1, np.digitize(c.xx + c.yy, [16, 32, 42]), OR); c.put(((c.xx - 19) / 9) ** 2 + ((c.yy - 11) / 3.6) ** 2 < 1, "#ff7a28"); c.put(((c.xx - 19) / 6) ** 2 + ((c.yy - 11) / 2) ** 2 < 1, "#ffd84a"); return c
put("fumarola", geyser(), ring=OR[5], smoke=[12, -14], light="f")
# ---- Lethe
def adobe(name, W, D, H, door, L, seed, two=False, dome_c=None):
    s = std(W, D, H + (34 if two else 0), 6); s.vol(0, W, D, H, 0, ADOBE, RED, kind="flat", seed=seed, fr=ADOBE); s.door(door, arch=True, frame=ADOBE); l = wins(s, L, shut=TEAL); s.cover()
    if two: s.vol(W * .42, W * .5, D * .7, 30, 0, ADOBE, RED, kind="flat", seed=seed + 1, d0=12, z0=H, found=0); l += wins(s, [(W * .58, H + 9)]); s.cover()
    if dome_c: x, y = s.p(W * .28, H, D * .5); dome(s.c, x, y + 4, 22, 20, dome_c, 7); s.c.box(x, y - 26, x + 1, y - 14, GOLD[1])
    [s.c.box(*s.p(k, H - 7), s.p(k, 0)[0] + 3, s.p(0, H - 9)[1] + 3, WOOD[3]) for k in range(8, int(W) - 6, 14)]; end(s, name, W, D, math.ceil(W / 24), 3, lit=l)
adobe("casaL0", 112, 70, 44, 46, ((14, 14), (84, 14)), 71, True); adobe("casaL1", 90, 70, 44, 36, ((10, 14), (66, 14)), 72, False, TEAL); adobe("casaL2", 114, 70, 44, 16, ((50, 14), (84, 14)), 73, True)
def tent(r, seed):
    c = C(92, 76); b = 70; c.poly([(6, b), (40, b - 58), (62, b)], r[1]); c.poly([(40, b - 58), (62, b), (84, b - 14)], r[3]); [c.line(40, b - 58, 6 + i * 11, b, r[2] if i % 2 else r[0], 2) for i in range(6)]; [c.line(40, b - 58, 62 + i * 7, b - i * 4.4, r[4], 1) for i in range(1, 4)]; c.poly([(26, b), (38, b - 34), (46, b)], "#1c1420"); c.poly([(38, b - 34), (46, b), (50, b)], r[0]); c.line(40, b - 58, 40, b - 66, WOOD[1], 2); c.ring(r[5]); c.eshadow(46, b + 1, 42, 6, 80); return c
for i, r in enumerate((RED, PURP, TEAL)): reg(f"tenda{i}", tent(r, i), 3, 2, 8, 72)
def pyramid():
    W = 336; c = C(W + 50, 280); x0 = 18; b = 268; mid = x0 + W / 2; lit = []; n = 6; F = P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28")
    for i in range(n):
        w = W - i * 50; y = b - i * 36; q = C(c.w, c.h); q.quad((mid - w / 2, y - 36), (w, 0), (0, 36), blocks(16, 9, i + 3, 1), ADOBE); g = q.xx > mid + w * .28; k = g & (q.a[..., 3] > 0); q.a[k, :3] = (q.a[k][:, :3] * .82).astype(np.uint8); q.box(mid - w / 2 - 2, y - 38, mid + w / 2 + 2, y - 34, ADOBE[0]); q.box(mid - w / 2 - 2, y - 33, mid + w / 2 + 2, y - 32, ADOBE[4]); [q.box(mid + s_ * (w / 2 - 14 - j * 22) - 4, y - 24, mid + s_ * (w / 2 - 14 - j * 22) + 4, y - 14, ADOBE[3]) for s_ in (-1, 1) for j in range(3) if w / 2 - 14 - j * 22 > 48]; q.ring(ADOBE[5]); c.over(q)
    # escadaria central e templo no alto
    for y in range(int(b - 178), b, 6): ww = 24 + (y - b + 178) * .05; c.box(mid - ww, y, mid + ww, y + 3, ADOBE[0]); c.box(mid - ww, y + 4, mid + ww, y + 5, ADOBE[3])
    for s_ in (-1, 1): c.poly([(mid + s_ * 24, b - 180), (mid + s_ * 30, b - 180), (mid + s_ * 40, b), (mid + s_ * 33, b)], ADOBE[1 if s_ < 0 else 3])
    q = C(c.w, c.h); q.quad((mid - 40, b - 246), (80, 0), (0, 34), blocks(12, 8, 9, 0), ADOBE); q.box(mid - 46, b - 252, mid + 46, b - 245, GOLD[1]); q.box(mid - 46, b - 252, mid + 46, b - 251, GOLD[0]); q.box(mid - 46, b - 244, mid + 46, b - 244, GOLD[4]); q.ring(ADOBE[5]); c.over(q); c.ell(mid, b - 256, 9, 9, GOLD); arch(c, mid, b - 214, 18, 24, F, ADOBE); lit.append((mid, b - 224))
    arch(c, mid, b, 40, 54, P("#5c3c24", "#48301e", "#362418", "#261a12"), ADOBE); c.box(mid, b - 50, mid, b, "#1c120c"); [arch(c, mid + k, b - 10, 13, 20, F, ADOBE) for k in (-96, -64, 64, 96)]; lit += [(mid + k, b - 18) for k in (-96, -64, 64, 96)]
    c.ring(ADOBE[5]); c.shadow([(x0, b), (x0 + W, b), (x0 + W + 24, b - 12), (x0 + W + 10, b - 40)], 80); reg("ginasioG", c, 14, 5, x0, b, door=6, dw=2, lit=[[int(x - x0), int(y - b)] for x, y in lit])
pyramid()
def cactus(k):
    c = C(40, 56); b = 52; r = P("#b4e08c", "#78b85c", "#4c9048", "#34703f", "#245038", "#12302a"); q = lambda x, y0, y1, w: c.idx((np.abs(c.xx - x) <= w - ((c.yy < y0 + 3) * (y0 + 3 - c.yy))) & (c.yy >= y0) & (c.yy <= y1), np.digitize((c.xx - x) / w, [-.5, .1, .6]) + (np.abs(c.xx - x) % 3 == 1), r)
    q(19, b - 40 + k * 8, b, 6); 
    if k != 1: q(8, b - 28, b - 14, 3.4); c.box(8, b - 17, 15, b - 12, r[2]); q(31, b - 34, b - 18, 3.4); c.box(24, b - 21, 31, b - 16, r[3])
    if k: c.ell(19, b - 41 + k * 8, 3.4, 2.6, PNK)
    c.ring(r[5]); return c
for i in range(3): put(f"cacto{i}", cactus(i), ring=None, sh=(9, 3))
SR = P("#ffd0a0", "#ec9c64", "#cc7444", "#a05234", "#74382c", "#3c1c1c"); reg("arock0", rock(22, 19, 2, SR), 1, 1); reg("arock1", rock(42, 34, 5, SR), 2, 1); reg("arock2", rock(68, 58, 8, SR), 3, 2)
put("pilarL", pillar(ADOBE), sh=(16, 4), ring=ADOBE[5]); put("pilarLQ", broken(ADOBE), sh=(16, 4), ring=ADOBE[5])
def ribs():
    c = C(140, 76); b = 70; r = P("#fffdf2", "#ece4d0", "#ccbfa6", "#a09078", "#706254", "#3c342e"); c.idx((np.abs(c.yy - b + 6 + np.sin(c.xx * .04) * 3) < 4) & (c.xx > 14) & (c.xx < 126), np.digitize((c.xx % 12), [3, 9]) + 1, r)
    for i in range(6):
        for t in np.linspace(0, 1, 60): x, y = 24 + i * 19 + 15 * math.sin(t * 2.6), b - 8 - (52 - abs(i - 2) * 6) * math.sin(t * 1.62); c.box(x - 2, y - 1, x + 2, y + 1, r[1]); c.dot(x - 2, y, r[0]); c.dot(x + 2, y, r[3])
    c.ring(r[5]); c.eshadow(72, b, 62, 6, 80); return c
reg("costelas", ribs(), 5, 1, 12, 72)
def skullbig():
    c = C(84, 66); b = 60; r = P("#fffdf2", "#ece4d0", "#ccbfa6", "#a09078", "#706254", "#3c342e"); c.ell(46, b - 26, 30, 27, r); c.poly([(4, b - 6), (10, b - 26), (36, b - 40), (44, b - 4)], r[1]); c.poly([(4, b - 6), (44, b - 4), (40, b), (8, b)], r[3]); c.ell(38, b - 28, 8, 9, [r[5]] * 5); c.box(12, b - 20, 16, b - 17, r[5]); [c.poly([(8 + i * 7, b - 6), (11 + i * 7, b + 1), (14 + i * 7, b - 6)], r[0]) for i in range(5)]; c.poly([(56, b - 48), (80, b - 60), (66, b - 36)], r[1]); c.ring(r[5]); c.eshadow(44, b + 1, 38, 5, 80); return c
reg("cranio", skullbig(), 3, 2, 6, 62)
def obelisk(): c = C(44, 120); b = 114; m = (np.abs(c.xx - 20) < 7 + (c.yy - b + 92) * .05) & (c.yy > b - 92) & (c.yy < b - 10); c.idx(m, 1 + (c.xx > 24) + ((c.yy % 14 < 1.5) | ((c.yy % 14 == 6) & (np.abs(c.xx - 19) < 4))), ADOBE); c.poly([(13, b - 92), (20, b - 106), (27, b - 92)], GOLD[1]); c.poly([(20, b - 106), (27, b - 92), (21, b - 92)], GOLD[3]); c.box(6, b - 10, 34, b, ADOBE[1]); c.box(6, b - 10, 34, b - 9, ADOBE[0]); c.box(28, b - 8, 34, b, ADOBE[3]); return c
put("obelisco", obelisk(), 1, 1, 8, ring=ADOBE[5], sh=(16, 4))
def pots(): c = C(38, 30); [c.ell(x, y, q, q * 1.1, r) or c.box(x - q * .5, y - q * 1.3, x + q * .5, y - q, r[1]) for x, y, q, r in ((11, 18, 7, SR), (26, 17, 8, ORG), (19, 22, 5, TEAL))]; return c
put("potes", pots(), sh=(15, 3), ring=OUTW)
# ---- Neo Astra
NEON = ["#54f0ff", "#ff5cc8", "#ffe04a", "#8cff9c", "#ff7a4a"]
def glassf(seed, lit=.16):
    def f(u, v, U, V):
        a, b_ = np.floor(u / 6).astype(int), np.floor(v / 7).astype(int); rn = ((a * 73856093) ^ (b_ * 19349663) ^ seed * 83492791) % 97 / 97; fu, fv = u - a * 6, v - b_ * 7; l = np.where(rn < lit, 0, np.where(rn > .8, 2, 1)); l = np.where((fv < 1.2) | (fu < 1), 3, l); return l + (V > .82) * 0
    return f
def sky_(name, W, D, H, pal, seed, neon, sign_=None, ant=0, step=0, fw=None):
    s = std(W, D, H + (step and 44), 8, 60 + ant); s.vol(0, W, D, H, 0, pal, RED, kind="flat", seed=seed, fr=STEEL, found=0); c = s.c; sub = lambda a, b: (a[0] - b[0], a[1] - b[1]); fr_ = lambda X, Z0, WW, HH, d=0: (s.p(X, Z0 + HH, d), (WW, 0), (0, HH)); o, a, b_ = fr_(3, 30, W - 6, H - 34); c.quad(o, a, b_, glassf(seed), pal); P0, P1, P2 = s.p(W, H - 4, 3), s.p(W, H - 4, D - 3), s.p(W, 30, 3); c.quad(P0, sub(P1, P0), sub(P2, P0), glassf(seed + 5), [dk(k, .72) for k in pal])
    s.cover()
    if step:
        s.vol(W * .16, W * .62, D * .62, step, 0, pal, RED, kind="flat", seed=seed + 2, fr=STEEL, found=0, d0=D * .2, z0=H); o, a, b_ = (s.p(W * .16 + 3, H + step - 4, D * .2), (W * .62 - 6, 0), (0, step - 6)); c.quad(o, a, b_, glassf(seed + 3), pal); s.cover()
    x, y = s.p(W * .46, H + (step or 0), D * .4); 
    if ant: c.box(x, y - ant, x + 1, y, STEEL[1]); c.box(x - 2, y - ant * .45, x + 3, y - ant * .45 + 1, STEEL[2]); c.box(x - 1, y - ant - 2, x + 2, y - ant, "#ff5c6c")
    o = s.p(0, 0); c.box(o[0], o[1] - 28, o[0] + W, o[1], pal[3]); c.box(o[0], o[1] - 29, o[0] + W, o[1] - 27, neon); [c.box(o[0] + k, o[1] - 24, o[0] + k + 12, o[1] - 6, GLASS[0 if i % 2 else 1]) for i, k in enumerate(range(6, int(W) - 14, 18)) if abs(k + 6 - W / 2) > 16]; c.box(o[0] + W / 2 - 12, o[1] - 26, o[0] + W / 2 + 12, o[1], STEEL[4]); c.box(o[0] + W / 2 - 10, o[1] - 24, o[0] + W / 2 - 1, o[1], GLASS[1]); c.box(o[0] + W / 2 + 1, o[1] - 24, o[0] + W / 2 + 10, o[1], GLASS[1]); s.dx = o[0] + W / 2
    l = [(o[0] + W / 2, o[1] - 20)]
    if sign_: 
        X, Z, hh, col = sign_; q = s.p(X, Z); c.box(q[0], q[1] - hh, q[0] + 9, q[1], NIGHT); c.box(q[0], q[1] - hh, q[0] + 9, q[1] - hh, col); c.box(q[0], q[1], q[0] + 9, q[1], col); rr = random.Random(seed); [c.box(q[0] + 2, yy, q[0] + 2 + rr.randrange(2, 6), yy + 3, col) or (rr.random() < .6 and c.box(q[0] + 2, yy, q[0] + 3, yy + 4, col)) for yy in range(int(q[1] - hh + 4), int(q[1] - 5), 8)]; l.append((q[0] + 5, q[1] - hh / 2))
    fw = fw or math.ceil(W / 24); end(s, name, W, D, fw, 3, NIGHT, lit=l)
sky_("predio0", 92, 60, 196, GLASS, 81, NEON[0], (70, 84, 78, NEON[1]), 30); sky_("predio1", 112, 66, 150, DGLASS, 82, NEON[1], (10, 60, 70, NEON[2]), 0, 46); sky_("predio2", 88, 58, 236, P("#ffffff", "#d8e8fc", "#a4c0ec", "#6c8cc8", "#40588c", "#16223f"), 83, NEON[2], None, 40); sky_("predio3", 116, 66, 112, GLASS, 84, NEON[3], (88, 44, 56, NEON[0]), 20); sky_("predio4", 92, 60, 172, DGLASS, 85, NEON[4], (8, 66, 84, NEON[3]), 0, 40)
def flatshop(name, W, neon, icon, fw, heart=False):
    s = std(W, 76, 54, 6); s.vol(0, W, 76, 54, 0, STEEL, RED, kind="flat", seed=7, fr=STEEL, found=0); c = s.c; s.cover(); o = s.p(0, 0); c.box(o[0], o[1] - 34, o[0] + W, o[1] - 32, neon); c.box(o[0] + 6, o[1] - 28, o[0] + W / 2 - 16, o[1] - 8, GLASS[1]); c.box(o[0] + W / 2 + 16, o[1] - 28, o[0] + W - 6, o[1] - 8, GLASS[1]); [c.line(o[0] + 10 + k, o[1] - 10, o[0] + 24 + k, o[1] - 26, GLASS[0], 2) for k in (0, W / 2 + 12)]; c.box(o[0] + W / 2 - 13, o[1] - 30, o[0] + W / 2 + 13, o[1], STEEL[4]); c.box(o[0] + W / 2 - 11, o[1] - 28, o[0] + W / 2 - 1, o[1], GLASS[0]); c.box(o[0] + W / 2 + 1, o[1] - 28, o[0] + W / 2 + 11, o[1], GLASS[0]); s.dx = o[0] + W / 2; X, Y = o[0] + W / 2, o[1] - 58
    c.box(X - 18, Y - 26, X + 18, Y - 2, NIGHT); c.box(X - 18, Y - 26, X + 18, Y - 25, neon); c.box(X - 18, Y - 3, X + 18, Y - 2, neon); [c.box(X - 10 + x * 3, Y - 23 + y * 3, X - 8 + x * 3, Y - 21 + y * 3, k) for (x, y), k in icon.items()]; end(s, name, W, 76, fw, 3, NIGHT, lit=[(X, Y - 14), (X, o[1] - 18)])
flatshop("centroE", 142, "#ff5c7c", HEART, 7); flatshop("lojaE", 118, "#54a8ff", BAG, 5)
def egym():
    W = 288; c = C(W + 60, 260); x0 = 26; b = 248; mid = x0 + W / 2; Y = P("#fffbd8", "#ffe662", "#f4b82c", "#c08418", "#80541c", "#3c2810"); q = C(c.w, c.h); dome(q, mid, b - 56, 112, 118, Y, 11); q.ring(Y[5]); c.over(q); q = C(c.w, c.h); q.quad((x0, b - 60), (W, 0), (0, 60), planks(24, False, 3), STEEL); q.box(x0, b - 64, x0 + W, b - 58, STEEL[0]); q.box(x0, b - 57, x0 + W, b - 55, "#54f0ff"); q.box(x0, b - 8, x0 + W, b, STEEL[3]); k = (q.xx > x0 + W * .8) & (q.a[..., 3] > 0); q.a[k, :3] = (q.a[k][:, :3] * .84).astype(np.uint8); q.ring(STEEL[5]); c.over(q)
    for s_ in (-1, 1):
        for k in (60, 96, 128): c.box(mid + s_ * k - 11, b - 44, mid + s_ * k + 11, b - 16, GLASS[3]); c.box(mid + s_ * k - 9, b - 42, mid + s_ * k + 9, b - 18, GLASS[1]); c.line(mid + s_ * k - 6, b - 20, mid + s_ * k + 5, b - 40, GLASS[0], 2)
        X = x0 + 14 if s_ < 0 else x0 + W - 14; q = C(c.w, c.h); q.box(X - 5, b - 128, X + 5, b - 56, STEEL[1]); q.box(X + 2, b - 128, X + 5, b - 56, STEEL[3]); [q.box(X - 12, y, X + 12, y + 5, ORG[1 if i % 2 else 2]) for i, y in enumerate(range(int(b - 122), int(b - 66), 11))]; q.ell(X, b - 136, 11, 10, GLOW); q.ring(NIGHT); c.over(q)
    c.box(mid - 28, b - 52, mid + 28, b, STEEL[4]); c.box(mid - 24, b - 48, mid - 1, b, GLASS[2]); c.box(mid + 1, b - 48, mid + 24, b, GLASS[2]); c.box(mid - 24, b - 48, mid - 20, b, GLASS[0]); c.box(mid + 1, b - 48, mid + 5, b, GLASS[0]); bolt = [(8, -44), (-14, -6), (-1, -6), (-8, 30), (16, -14), (3, -14)]; c.poly([(mid + x * 1.15, b - 112 + y * 1.15) for x, y in bolt], NIGHT); c.poly([(mid + x, b - 112 + y) for x, y in bolt], "#ffffff"); c.shadow([(x0, b), (x0 + W, b), (x0 + W + 22, b - 14), (x0 + W + 22, b - 44)], 80); reg("ginasioE", c, 12, 5, x0, b, door=5, dw=2, lit=[[int(mid - x0), -112], [int(mid - x0), -24], [14, -136], [int(W - 14), -136]])
egym()
def ringtower():
    c = C(260, 470); cx = 130; b = 452; q = C(260, 470)
    def rg(cy, rx, ry, cols, front):
        for a in range(0, 720):
            s_ = math.sin(math.radians(a / 2)); 
            if (s_ > 0) == front: x, y = cx + rx * math.cos(math.radians(a / 2)), cy + ry * s_; c.box(x - 1, y - 2, x + 1, y + 3, cols[int(a / 720 * len(cols) * 4) % len(cols)]); c.dot(x, y + 4, STEEL[4])
    RG = [(150, 34, 8, [STEEL[0]]), (210, 48, 11, [STEEL[0], hx("#54f0ff")]), (290, 96, 20, [hx("#ffffff"), hx("#54f0ff"), hx("#ffffff"), hx("#ff8cdc"), hx("#a8c8ff"), hx("#ffe04a")])]
    [rg(*k, False) for k in RG]; w = 9 + np.clip((c.yy - 90) / 360, 0, 1) * 13; u = (c.xx - cx) / w; m = (np.abs(u) < 1) & (c.yy > 88) & (c.yy < b); q.idx(m, np.digitize(u, [-.5, .3, .7]), STEEL); q.idx(m & (np.abs(u) < .34) & (c.yy % 5 < 3), 1, [GLASS[1], GLASS[2]]); q.box(cx - 40, b - 26, cx + 40, b, STEEL[2]); q.box(cx - 40, b - 26, cx + 40, b - 24, STEEL[0]); q.box(cx - 40, b - 20, cx + 40, b - 19, "#54f0ff"); q.box(cx + 26, b - 18, cx + 40, b, STEEL[3]); q.ring(NIGHT); c.over(q); q = C(260, 470); q.ell(cx, 58, 33, 33, P("#ffffff", "#eafcff", "#a8ecff", "#6cc8f8", "#3c8cd0")); q.poly([(cx + 7, 30), (cx - 13, 62), (cx - 2, 62), (cx - 7, 88), (cx + 14, 54), (cx + 3, 54)], "#ffb400"); q.ring("#2c5494"); c.over(q); [rg(*k, True) for k in RG]; c.eshadow(cx + 8, b, 54, 9, 80); return c
reg("torreaneis", ringtower(), 4, 2, 82, 452, lit=[[48, -394], [48, -160]])
def nlamp(): c = C(30, 66); b = 62; c.box(8, b - 48, 10, b, STEEL[2]); c.box(8, b - 48, 8, b, STEEL[0]); c.box(8, b - 50, 24, b - 47, STEEL[1]); c.box(13, b - 46, 24, b - 45, "#54f0ff"); c.box(5, b - 2, 13, b, STEEL[3]); return c
put("nlamp", nlamp(), 1, 1, 0, sh=(7, 3), ring=NIGHT, lamp=[18, -44, 1])
def holo(col, txt): c = C(40, 58); b = 54; c.box(11, b - 6, 28, b, STEEL[2]); c.box(11, b - 6, 28, b - 5, col); m = (c.xx > 5) & (c.xx < 35) & (c.yy > b - 48) & (c.yy < b - 10); c.put(m & (c.yy % 2 == 0), col, 120); c.put(m & (c.yy % 2 == 1), dk(col, .7), 90); [c.box(10 + i * 6, b - 42, 13 + i * 6, b - 42 + h, "#ffffff") for i, h in enumerate(txt)]; c.box(10, b - 18, 29, b - 16, "#ffffff"); return c
for i, (k, t_) in enumerate(((NEON[0], (6, 14, 10, 20)), (NEON[1], (18, 8, 14, 5)), (NEON[2], (10, 16, 6, 12)))): put(f"holo{i}", holo(k, t_), ring=None, sh=(9, 3), light="b")
def vend(col): c = C(34, 54); b = 50; c.box(4, b - 42, 27, b, col[1]); c.box(4, b - 42, 27, b - 40, col[0]); c.box(25, b - 40, 27, b, col[3]); c.box(7, b - 37, 22, b - 16, NIGHT); [c.box(9 + i * 5, b - 34 + j * 9, 11 + i * 5, b - 29 + j * 9, NEON[(i + j * 2) % 5]) for i in range(3) for j in range(2)]; c.box(8, b - 11, 20, b - 6, NIGHT); c.box(4, b - 2, 27, b, col[4]); return c
put("maquinaR", vend(RED), sh=(12, 3), ring=NIGHT, light="b"); put("maquinaB", vend(BLUE), sh=(12, 3), ring=NIGHT, light="b")
def tesla(): c = C(52, 96); b = 90; c.box(8, b - 14, 42, b, STEEL[2]); c.box(8, b - 14, 42, b - 12, STEEL[0]); c.box(20, b - 62, 30, b - 14, STEEL[1]); c.box(27, b - 62, 30, b - 14, STEEL[3]); [c.box(14, y, 36, y + 4, ORG[1 if i % 2 else 2]) for i, y in enumerate(range(b - 58, b - 18, 8))]; c.ell(25, b - 70, 14, 12, GLOW); return c
put("bobina", tesla(), 2, 1, sh=(20, 4), ring=NIGHT, light="b")
def tank(col): c = C(48, 84); b = 78; c.box(6, b - 12, 40, b, STEEL[2]); c.box(6, b - 12, 40, b - 10, STEEL[0]); m = (np.abs(c.xx - 23) < 14) & (c.yy > b - 62) & (c.yy < b - 12); c.idx(m, np.digitize(c.xx, [13, 26, 32]), col); [c.ell(x, y, q, q, [hx("#ffffff")] * 5) for x, y, q in ((18, b - 30, 2), (27, b - 44, 1.6), (22, b - 52, 1.4))]; c.ell(23, b - 32, 6, 9, [col[3]] * 5); c.box(11, b - 60, 12, b - 16, "#ffffff"); c.box(6, b - 70, 40, b - 61, STEEL[1]); c.box(6, b - 62, 40, b - 61, STEEL[4]); return c
put("tanque0", tank(P("#d8ffe0", "#8cf4a8", "#4cc878", "#2c9058", "#1c603c")), 2, 1, sh=(18, 4), ring=NIGHT, light="g"); put("tanque1", tank(P("#f4d8ff", "#cc8cf8", "#9c54d8", "#6c34a4", "#461f70")), 2, 1, sh=(18, 4), ring=NIGHT, light="v")
def reactor(): c = C(116, 112); b = 104; q = C(116, 112); q.box(8, b - 26, 106, b, STEEL[2]); q.box(8, b - 26, 106, b - 24, STEEL[0]); q.box(84, b - 24, 106, b, STEEL[3]); q.box(8, b - 18, 106, b - 17, "#54f0ff"); q.ell(56, b - 58, 34, 34, P("#ffffff", "#ffe4ff", "#ff9cf0", "#c84cd8", "#7c2ca4")); q.idx((np.hypot(q.xx - 56, q.yy - b + 58) < 41) & (np.hypot(q.xx - 56, q.yy - b + 58) > 34) & ((np.floor(np.arctan2(q.yy - b + 58, q.xx - 56) * 4)).astype(int) % 2 == 0), 1, STEEL); q.ring(NIGHT); c.over(q); return c
put("reator", reactor(), 4, 2, sh=(50, 6), ring=None, light="v")
def container(col): c = C(80, 52); b = 48; c.quad((4, b - 32), (58, 0), (0, 32), planks(7, False, 3), col); c.quad((62, b - 32), (12, -9), (0, 32), planks(7, False, 3), [dk(k, .74) for k in col]); c.quad((16, b - 41), (58, 0), (-12, 9), planks(7, False, 3), [col[0]] * 3 + col[1:]); c.box(4, b - 32, 62, b - 31, col[0]); c.box(4, b - 2, 62, b, col[4]); return c
for i, k in enumerate((RED, BLUE, OCHRE)): put(f"container{i}", container(k), 3, 1, sh=(36, 4), ring=NIGHT)
def carh(col): c = C(68, 40); b = 32; c.poly([(4, b - 8), (12, b - 18), (56, b - 18), (64, b - 8), (58, b), (8, b)], col[1]); c.poly([(18, b - 18), (24, b - 27), (44, b - 27), (52, b - 18)], GLASS[1]); c.line(26, b - 20, 32, b - 26, GLASS[0], 2); c.box(4, b - 8, 64, b - 7, col[3]); c.box(10, b - 3, 56, b - 1, "#54f0ff"); c.box(58, b - 12, 62, b - 9, "#fff6b0"); c.ring(NIGHT); c.eshadow(35, b + 5, 28, 3, 90); return c
reg("aerocarro0", carh(RED), 2, 1, 10, 38); reg("aerocarro1", carh(PURP), 2, 1, 10, 38)
def nplant(): c = C(34, 46); b = 42; c.box(6, b - 12, 27, b, STEEL[1]); c.box(22, b - 12, 27, b, STEEL[3]); c.box(6, b - 13, 27, b - 12, "#54f0ff"); [c.ell(x, y, 7, 7, LEAF, .8, x) for x, y in ((11, 20), (22, 19), (16, 12))]; return c
put("vasoN", nplant(), sh=(11, 3), ring=NIGHT)
def nfence(): c = C(24, 34); b = 30; c.box(0, b - 20, 23, b - 4, "#54f0ff", 70); [c.box(0, y, 23, y, "#a8f4ff", 190) for y in (b - 20, b - 12, b - 4)]; c.box(10, b - 24, 13, b, STEEL[1]); c.box(13, b - 24, 13, b, STEEL[3]); return c
reg("ncerca", nfence(), 1, 1, 0, 30); c = gate(STEEL, BLUE, 0, "#ffb400"); reg("portaoE", c, 7, 1, 10, 158, gap=[2, 3]); c = gate(OBS, RED, 0, "#ff7a28"); reg("portaoT", c, 7, 1, 10, 158, gap=[2, 3]); reg("murT", wallseg(24, 58, OBS), 1, 1, 0, 68); c = gate(ADOBE, ORG, 0, "#2f9f98"); reg("portaoL", c, 7, 1, 10, 158, gap=[2, 3]); reg("murL", wallseg(24, 44, ADOBE), 1, 1, 0, 54)
def ship():
    W = 230; c = C(W + 20, 130); b = 116; c.poly([(6, b - 40), (W, b - 40), (W - 26, b), (30, b)], STEEL[1]); c.poly([(12, b - 26), (W - 9, b - 26), (W - 26, b), (30, b)], BLUE[2]); c.box(6, b - 42, W, b - 38, STEEL[0]); q = C(c.w, c.h); q.box(60, b - 70, 180, b - 42, STEEL[1]); q.box(160, b - 70, 180, b - 42, STEEL[3]); [q.box(66 + i * 14, b - 62, 75 + i * 14, b - 52, GLASS[1]) for i in range(7)]; q.box(88, b - 92, 146, b - 70, STEEL[0]); [q.box(92 + i * 13, b - 86, 101 + i * 13, b - 77, GLASS[2]) for i in range(4)]; q.box(152, b - 104, 166, b - 70, ORG[1]); q.box(152, b - 104, 166, b - 98, NIGHT); q.ring(NIGHT); c.over(q); c.ring(NIGHT); c.box(24, b - 1, W - 20, b + 2, "#d8f4fb"); return c
reg("navio", ship(), 10, 2, 2, 118)
