# ================================================================== Helikon e Aelora
# Sylphora: madeira e reboco claro, telhas roxas, cogumelos; Nerona: caiado e azul/laranja; Helikon: vermelho e a Grande Concha; Aelora: mármore e ouro
PURP = P("#dcb4f4", "#b07ed8", "#8856b4", "#643c8c", "#442a64", "#24143c"); MOSSW = P("#c8a878", "#a07c50", "#785a3a", "#584028", "#3c2c20", "#201612"); WHITEW = P("#ffffff", "#f4f2ea", "#dcd8cc", "#b4b0a8", "#84808a", "#3c3c54"); ORG = P("#ffc890", "#f4984c", "#d87030", "#a84e28", "#743424", "#3c1a18"); SEAB = P("#a8ecf4", "#58c4dc", "#2f96bc", "#24709c", "#1c4c74", "#102a48")
MARB = P("#ffffff", "#f6f2fa", "#dcd6ea", "#b0a8cc", "#7e76a4", "#38325c"); GROOF = P("#fff4b0", "#ffd45c", "#e8a634", "#b87a24", "#7c4e20", "#40260f"); PNK = P("#ffd8ec", "#f8a8d0", "#d878ac", "#a85488", "#743a68", "#3c1c3c")
def h_side(name, wall, roof, shut, W=110, D=72, H=42, R=34, seed=1, wt="plaster", timber=WOOD, door=46, fw=5, fr=STONE, L=((12, 14), (84, 14)), kind="side", arch_=False, chim=True, box=True, wood=WOOD):
    s = std(W, D, H, R); s.vol(0, W, D, H, R, wall, roof, wt=wt, kind=kind, timber=timber, seed=seed, fr=fr); s.door(door, arch=arch_, wood=wood, frame=fr); l = wins(s, L, shut=shut, box=box); s.cover()
    if chim and kind == "side": s.chimney(W * .66, D * .68, 20, r=fr)
    end(s, name, W, D, fw, 3, lit=l)
h_side("casaP0", PLAST, PURP, OCHRE, seed=41); h_side("casaP1", MOSSW, PURP, TEAL, W=90, D=78, H=46, R=42, door=37, fw=4, L=((10, 14), (68, 14)), kind="gable", wt="log", timber=None, arch_=True, seed=42)
h_side("casaP2", PLAST, P("#c8e898", "#8cc05c", "#5e9448", "#42703c", "#2c4e34", "#16281e"), RED, W=112, seed=43, door=16, L=((50, 14), (82, 14)))
h_side("casaN0", WHITEW, SEAB, ORG, seed=44, timber=None); h_side("casaN1", WHITEW, ORG, SEAB, W=90, D=78, H=46, R=38, door=37, fw=4, L=((10, 14), (68, 14)), kind="gable", timber=None, arch_=True, seed=45); h_side("casaN2", WHITEW, ORG, SEAB, W=112, seed=46, timber=None, door=16, L=((50, 14), (82, 14)))
h_side("casaA0", MARB, GROOF, PNK, seed=47, timber=None, fr=MARB, arch_=True); h_side("casaA1", MARB, PNK, GROOF, W=90, D=78, H=46, R=44, door=37, fw=4, L=((10, 14), (68, 14)), kind="gable", timber=None, arch_=True, seed=48, fr=MARB); h_side("casaA2", MARB, PURP, GROOF, W=112, seed=49, timber=None, door=16, L=((50, 14), (82, 14)), fr=MARB)
def heal(name, wall, roof, fr, seed, wt="plaster"):
    s = std(142, 84, 50, 34); s.vol(0, 142, 84, 50, 34, wall, roof, seed=seed, fr=fr, wt=wt); s.door(61, 20, 30, P("#d6f2ff", "#9cd6f0", "#66a8d4", "#407ca8", "#2c5480"), fr); L = wins(s, [(14, 16), (36, 16), (96, 16), (118, 16)], w=13, h=15); s.cover(); a = s.p(71, 72, 36); s.c.ell(a[0], a[1] + 8, 17, 15, P("#ffffff", "#ffffff", "#f6ecec", "#dccccc", "#b09a9e")); [s.c.box(a[0] - 11 + x * 3, a[1] - 1 + y * 3, a[0] - 9 + x * 3, a[1] + 1 + y * 3, k) for (x, y), k in HEART.items()]; end(s, name, 142, 84, 7, 4, lit=L)
CORR = P("#ffb09a", "#f47a68", "#d8524e", "#a83a42", "#742a38", "#3c1420"); heal("centroP", PLAST, CORR, STONE, 51); heal("centroN", WHITEW, CORR, STONE, 52); heal("centroA", MARB, CORR, MARB, 53)
def shop(name, wall, roof, fr, seed):
    s = std(118, 78, 46, 34); s.vol(0, 118, 78, 46, 34, wall, roof, seed=seed, fr=fr); s.door(80, 18, 27, frame=fr); L = wins(s, [(10, 12), (40, 12)], w=22, h=17); s.cover(); c = s.c; x0, y0 = s.p(4, 36)
    for i in range(11): c.poly([(x0 + i * 6, y0), (x0 + i * 6 + 5, y0), (x0 + i * 6 + 3, y0 + 9), (x0 + i * 6 - 3, y0 + 9)], ["#ffffff", "#4a86d8"][i % 2]); c.box(x0 + i * 6 - 3, y0 + 9, x0 + i * 6 + 2, y0 + 10, ["#dce4f4", "#2f5ca4"][i % 2])
    sign(c, *s.p(101, 34), BAG); end(s, name, 118, 78, 5, 3, lit=L)
shop("lojaP", PLAST, BLUE, STONE, 54); shop("lojaN", WHITEW, BLUE, STONE, 55); shop("lojaA", MARB, BLUE, MARB, 56)
# casa-cogumelo
def mush_house(r, name, seed):
    c = C(120, 128); cx = 58; b = 120; s = House(1, 1, 0, 0); s.c = c; m = (np.abs(c.xx - cx) < 27 + 5 * np.sin((c.yy - b) / 16.)) & (c.yy > b - 58) & (c.yy <= b + np.sqrt(np.clip(1 - ((c.xx - cx) / 30) ** 2, 0, 1)) * 5); c.idx(m, plaster(seed)(c.xx, c.yy, 0, 0) + np.digitize((c.xx - cx) / 28, [-.2, .35, .7]), P("#fffaf0", "#f4e8d4", "#dcc8ac", "#b49c84", "#80685c", OUTW))
    s.x0 = cx - 9; s.b = b + 3; s.door(0, 18, 27, arch=True); s.x0 = cx + 14; s.b = b; s.win(0, 20, 9, 9, box=False); u, v = (c.xx - cx) / 54, (c.yy - (b - 50)) / 60; cap = (u * u + v * v < 1) & (v < .0) | (u * u + (v / .2) ** 2 < 1) & (v >= 0); l = np.digitize(u * .7 + v * .8 + .25, [-.62, -.28, .12, .5]); c.idx(cap, l, r)
    for x, y, q in ((-30, -20, 8), (-6, -42, 9), (22, -30, 8), (38, -10, 6), (4, -14, 7), (-42, -4, 5)): e = ((c.xx - cx - x) / q) ** 2 + ((c.yy - b + 50 - y) / (q * .78)) ** 2 < 1; c.idx(e & cap, 0 + (c.xx > cx + x + q * .3), P("#ffffff", "#ead8e0"))
    c.put(cap & ~np.roll(cap, -2, 0) & (v > 0), r[4]); c.ring(r[5]); c.eshadow(cx + 5, b + 2, 40, 7, 80); reg(name, c, 3, 2, cx - 36, b + 4, door=1, lit=[[52, -28]]); return c
mush_house(RED, "cogu0", 3); mush_house(PURP, "cogu1", 4)
def shroom(w, h, r, glow=None):
    c = C(w + 8, h + 8); cx = c.w / 2; b = h + 4; c.idx((np.abs(c.xx - cx) < w * .15 + (c.yy - b + h * .3) * .08) & (c.yy > b - h * .6) & (c.yy < b), np.digitize(c.xx - cx, [-1, w * .08]), P("#fffaf0", "#ecdcc4", "#c0a890")); u, v = (c.xx - cx) / (w / 2), (c.yy - b + h * .48) / (h * .5); cap = (u * u + v * v < 1) & (v < 0) | (u * u + (v / .25) ** 2 < 1) & (v >= 0); c.idx(cap, np.digitize(u * .7 + v * .8 + .3, [-.5, -.1, .35, .7]), r); [c.ell(cx + a * w, b - h * .48 + d * h, w * .08 + .6, w * .06 + .6, [hx("#ffffff")] * 5) for a, d in ((-.22, -.18), (.12, -.3), (.26, -.08), (-.04, -.08))]; c.ring(r[5]); c.eshadow(cx + 1, b, w * .3, 3, 70); return c
for i, r in enumerate((RED, PURP, SEAB, OCHRE)): k = {"light": "a"} if i == 2 else {"light": "v"} if i == 1 else {}; reg(f"mush{i}", shroom(22, 24, r), 1, 1, **k); reg(f"mushG{i}", shroom(56, 62, r), 2, 1, **k)
def stump():
    c = C(38, 32); b = 28; c.idx((np.abs(c.xx - 18) < 12 + (c.yy - 14) * .2) & (c.yy > 10) & (c.yy < b), np.digitize(c.xx, [10, 20, 26]) + ((c.xx * 3 + c.yy) % 7 == 0), WOOD); e = ((c.xx - 18) / 12) ** 2 + ((c.yy - 11) / 6) ** 2; c.idx(e < 1, np.where(np.abs((np.sqrt(e) * 5) % 1.6 - .8) < .25, 2, 0), WOOD); return c
put("toco", stump(), sh=(15, 3))
def log_(): c = C(66, 34); b = 30; c.idx((c.xx > 6) & (c.xx < 58) & (c.yy > 8) & (c.yy < b), np.digitize(c.yy, [12, 18, 25]) + ((c.xx + c.yy * 3) % 11 == 0), MOSSW); e = ((c.xx - 58) / 5) ** 2 + ((c.yy - 19) / 11) ** 2; c.idx(e < 1, np.where(np.abs((np.sqrt(e) * 4) % 1.6 - .8) < .3, 2, 0), WOOD); n = noise(34, 66, 4, 3); c.idx((n > .55) & (c.yy > 7) & (c.yy < 17) & (c.xx > 6) & (c.xx < 55), 1 + (c.yy > 12), LEAF); return c
put("tronco", log_(), 2, 1, sh=(28, 3))
def fern(): 
    c = C(34, 26); 
    for a in np.linspace(.25, math.pi - .25, 7):
        for t in np.linspace(0, 1, 16): x, y = 17 + math.cos(a) * 15 * t, 23 - math.sin(a) * 18 * t + 7 * t * t; c.box(x - 2 * (1 - t), y - 1, x + 2 * (1 - t), y, LEAF[1 if t > .5 else 2]); c.dot(x, y + 1, LEAF[4])
    c.ring(LEAF[5]); return c
reg("fern", fern(), 1, 1, 5, 25)
def lily(): c = C(26, 16); c.ell(12, 8, 10, 6, LEAF); c.poly([(12, 8), (22, 4), (22, 10)], (0, 0, 0)); c.a[(c.a[..., :3].sum(-1) == 0)] = 0; c.ring(LEAF[5]); c.ell(9, 6, 3, 2.4, PNK); return c
reg("ninfeia", lily(), 1, 1, 1, 20, flat=1)
def gianttree():
    W, H = 560, 470; c = C(W, H); cx = W / 2; b = H - 14; tr = P("#c89c6c", "#a07448", "#785434", "#583c28", "#3c281e", "#1e1410")
    hw = 50 + 70 * np.clip((c.yy - b + 110) / 110, 0, 1) ** 2.2 + 26 * np.clip((b - 170 - c.yy) / 90, 0, 1); m = (np.abs(c.xx - cx) < hw) & (c.yy > b - 250) & (c.yy < b + np.sin(c.xx * .09) * 6 - np.abs(c.xx - cx) * .04); n = noise(H, W, 6, 5, 4.); u = (c.xx - cx) / hw; l = np.digitize(u + (n - .5) * .9, [-.6, -.1, .3, .62]); l = np.where(np.abs((c.xx + np.sin(c.yy * .04) * 9 + (n * 8)) % 17) < 1.6, l + 1, l); c.idx(m, l, tr); c.ring(tr[5])
    q = C(W, H); m = np.zeros((H, W), bool); rr = random.Random(4); L = np.zeros((H, W))
    for i in range(64):
        a = rr.random() * 2 * math.pi; r_ = rr.random() ** .6; X, Y = cx + math.cos(a) * r_ * 210, 150 + math.sin(a) * r_ * 96; R = rr.uniform(40, 66); u, v = (c.xx - X) / R, (c.yy - Y) / (R * .74); d = u * u + v * v; mm = d < 1; z = np.sqrt(np.clip(1 - d, 0, 1)); L = np.where(mm, 2.2 - (-u * .5 - v * .85 + z * .35) * 1.8, L); m |= mm
    n = noise(H, W, 2.6, 7); n2 = noise(H, W, 7, 8); l = L * .72 + (c.yy - 150) / 150 * 1.0 + .5 + (n - .5) * 2.3 + (n2 - .5) * 1.1; q.idx(m, np.clip(np.round(l), 0, 4), P("#b8e878", "#7cc45c", "#4c9c4c", "#30753f", "#205438", "#102c26")); e = m & ~nd.binary_erosion(m) & (n > .55); q.a[e] = 0; q.ring("#102c26"); c.over(q)
    for x, y in ((190, 262), (366, 258), (250, 278)): [c.line(x + k * 3, y, x + k * 3 + math.sin(k) * 3, y + 46 + k * 9 % 30, LEAF[2 + k % 2]) for k in range(4)]
    return c
reg("arvorona", gianttree(), 10, 3, 160, 458)
def palace(W, name, wall, roof, dome_, flag, fr, gl):
    """palácio de torres (Sylphora roxo, Aelora branco e dourado)"""
    c = C(W + 60, 330); x0 = 30; b = 318; mid = x0 + W / 2; WIN = P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28") if not gl else GLOW; lit = []
    def tw(x, base, w, h, cone, sd): 
        q = C(c.w, c.h); spire(q, x, base, w, h, cone, wall, roof, blocks(10, 8, sd, 0), sd, 6, 0, [(0, h * .64, max(7, w * .2), max(14, w * .44), WIN), (0, h * .28, max(6, w * .18), max(12, w * .38), WIN)], flag); q.ring(wall[5]); c.over(q); lit.extend([(x, base - h * .7), (x, base - h * .34)])
    tw(mid - W * .26, b - 50, 40, 190, 76, 3); tw(mid + W * .26, b - 50, 40, 190, 76, 4); tw(mid, b - 60, 56, 184, 62, 5)
    for sx, w, h in ((0, W * .36, 92), (W * .64, W * .36, 92), (W * .24, W * .52, 124)):
        q = C(c.w, c.h); q.quad((x0 + sx, b - h), (w, 0), (0, h), blocks(14, 9, 8, 0), wall); g = q.a[..., 3] > 0; sh = g & (q.xx > x0 + sx + w * .78); q.a[sh, :3] = (q.a[sh][:, :3] * .88).astype(np.uint8); q.box(x0 + sx - 3, b - h - 4, x0 + sx + w + 3, b - h + 2, fr[1]); q.box(x0 + sx - 3, b - h + 3, x0 + sx + w + 3, b - h + 4, wall[4]); crenel(q, x0 + sx - 3, x0 + sx + w + 2, b - h - 5, wall); q.box(x0 + sx, b - 11, x0 + sx + w, b, wall[3]); q.ring(wall[5]); c.over(q)
    for k in (.09, .22, .78, .91): arch(c, x0 + W * k, b - 34, 14, 34, WIN, wall); lit.append((x0 + W * k, b - 50))
    for k in (.33, .67): arch(c, x0 + W * k, b - 46, 16, 44, WIN, wall); lit.append((x0 + W * k, b - 66))
    m = np.hypot(c.xx - mid, c.yy - (b - 98)); c.put(m < 15, fr[1]); c.put(m < 13, wall[5]); ga = np.arctan2(c.yy - b + 98, c.xx - mid); c.idx(m < 11.5, np.where((ga * 5 / math.pi + 20) % 1 < .16, 3, np.digitize(m, [5, 9])), WIN); lit.append((mid, b - 98))
    tw(x0 + 8, b, 38, 128, 60, 6); tw(x0 + W - 8, b, 38, 128, 60, 7)
    arch(c, mid, b - 8, 42, 66, P("#8a5a38", "#6e4630", "#543426", "#3c241e"), wall); c.box(mid, b - 70, mid, b - 8, "#2c1b18"); [c.ell(mid + a, b - 34, 2.2, 2.2, GOLD) for a in (-5, 5)]
    for i in range(3): c.box(mid - 34 - i * 7, b - 8 + i * 4, mid + 34 + i * 7, b - 5 + i * 4, wall[0]); c.box(mid - 34 - i * 7, b - 5 + i * 4, mid + 34 + i * 7, b - 5 + i * 4, wall[3])
    c.ring(wall[5]); c.shadow([(x0, b), (x0 + W, b), (x0 + W + 26, b - 14), (x0 + W + 26, b - 60)], 80); fw = int(W // T); reg(name, c, fw, 5, x0, 318, door=fw // 2 - 1, dw=2, lit=[[int(x - x0), int(y - b)] for x, y in lit])
palace(288, "palacioP", P("#f0e4f8", "#d4bce8", "#b094cc", "#8468a4", "#5c4478", "#2a1a40"), PURP, None, GOLD, GOLD, 0); palace(264, "palacioH", STONE, RED, None, RED, GOLD, 0); palace(336, "palacioA", MARB, GROOF, None, PNK, GOLD, 0)
# ---- Nerona
def lighthouse():
    c = C(96, 230); cx = 46; b = 220; w = lambda y: 17 + (y - b + 170) * .075; u = (c.xx - cx) / w(c.yy); m = (np.abs(u) < 1) & (c.yy > b - 160) & (c.yy < b + np.sqrt(np.clip(1 - u * u, 0, 1)) * 7); band = ((c.yy - b + 160 + np.sqrt(np.clip(1 - u * u, 0, 1)) * 5) // 27).astype(int) % 2 == 0; sh = np.digitize(u, [-.75, .1, .5, .8]); c.idx(m & band, sh, RED); c.idx(m & ~band, sh, WHITEW)
    c.idx((np.abs(c.xx - cx) < 23) & (c.yy > b - 166) & (c.yy < b - 158), np.digitize(c.xx, [cx - 12, cx + 10]), IRON); c.box(cx - 13, b - 186, cx + 13, b - 166, "#fff2a8"); c.box(cx - 13, b - 186, cx - 9, b - 166, "#ffffff"); [c.box(cx + k, b - 186, cx + k + 1, b - 166, IRON[3]) for k in (-13, -5, 4, 12)]; c.poly([(cx - 18, b - 186), (cx, b - 206), (cx + 18, b - 186)], RED[1]); c.poly([(cx, b - 206), (cx + 18, b - 186), (cx + 5, b - 186)], RED[3]); c.box(cx, b - 214, cx + 1, b - 204, IRON[2]); s = House(1, 1, 0, 0); s.c = c; s.x0 = cx - 8; s.b = b + 5; s.door(0, 16, 26, arch=True); s.x0 = cx - 4; s.b = b; s.win(0, 62, 9, 11); s.win(0, 112, 9, 11); c.ring("#2c1b28"); c.eshadow(cx + 6, b + 5, 38, 8, 80); return c
reg("farol", lighthouse(), 3, 2, 10, 224, lamp=[36, -178])
def palm(seed, w=70, h=84):
    c = C(w + 10, h + 8); rr = random.Random(seed); cx = c.w / 2; b = h + 3; lean = rr.choice((-1, 1)) * 9; px_ = lambda t: cx - lean * .5 + lean * t * t
    for i in range(int(h * .62)): t = i / (h * .62); x = px_(t); c.box(x - 3 + t, b - i, x + 2 - t, b - i, WOOD[1 if i % 5 else 3]); c.dot(x - 3 + t, b - i, WOOD[0]); c.dot(x + 2 - t, b - i, WOOD[3])
    X, Y = px_(1), b - h * .62; q = C(c.w, c.h)
    for a in np.linspace(-.35, math.pi + .35, 8):
        for t in np.linspace(0, 1, 34): x, y = X + math.cos(a) * w * .5 * t, Y - math.sin(a) * h * .30 * t + h * .24 * t * t; k = 4.6 * math.sin(math.pi * min(1, t * .9 + .12)); q.box(x - 1, y - 1, x + 1, y + k, LEAF[2 if t < .6 else 1]); q.box(x - 1, y - 1, x, y - 1, LEAF[0]); q.dot(x, y + k, LEAF[4]) if int(t * 34) % 2 else q.dot(x, y + k - 1, LEAF[3])
    q.ring(LEAF[5]); c.ring(WOOD[5]); c.over(q); [c.ell(X + a, Y + 4, 3, 3, WOOD) for a in (-4, 3)]; c.eshadow(cx, b, w * .3, 4, 80); return c
for i in range(2): reg(f"palma{i}", palm(i + 2), 1, 1)
def umbrella(r):
    c = C(56, 60); b = 54; c.box(27, b - 40, 28, b, WOOD[1]); u, v = (c.xx - 28) / 25, (c.yy - b + 30) / 20; m = (u * u + v * v < 1) & (v < 0) | (u * u + (v / .3) ** 2 < 1) & (v >= 0); k = (np.floor((np.arctan2(v - .4, u) / math.pi + 1) * 8)).astype(int) % 2; c.idx(m, np.where(k, 0, 1) + (u > .45), [r[1], hx("#ffffff"), hx("#dcd6d0")]); c.idx(m & (k == 1), 0 + (u > .45), [r[1], r[2]]); c.put(m & ~np.roll(m, -1, 0), r[4]); return c
put("guarda0", umbrella(RED), sh=(18, 4)); put("guarda1", umbrella(SEAB), sh=(18, 4))
def boat(col, r=WOOD):
    c = C(92, 74); b = 62; m = c.mask([(4, b - 22), (86, b - 22), (76, b), (16, b)]); c.idx(m, planks(6, True, 3)(c.xx, c.yy, 0, 0) + (c.xx > 66), r); c.box(3, b - 25, 87, b - 21, col[1]); c.box(3, b - 25, 87, b - 25, col[0]); c.box(3, b - 20, 87, b - 20, r[4]); c.poly([(10, b - 25), (80, b - 25), (74, b - 31), (16, b - 31)], r[4]); c.box(44, b - 58, 46, b - 25, r[1]); c.poly([(48, b - 57), (74, b - 30), (48, b - 30)], "#fbf6e8"); c.poly([(48, b - 40), (64, b - 40), (74, b - 30), (48, b - 30)], "#e0d8c4"); c.ring(OUTW); c.box(8, b - 2, 84, b + 1, "#d8f4fb"); c.box(14, b + 2, 78, b + 3, "#83c9ee"); return c
reg("barco0", boat(RED), 3, 1, 10, 64, ghost=1); reg("barco1", boat(SEAB), 3, 1, 10, 64, ghost=1)
def coral(kind, r):
    c = C(38, 40); b = 36; rr = random.Random(kind + 3)
    if kind == 0:
        def br(x, y, a, l, d): 
            x2, y2 = x + math.cos(a) * l, y - math.sin(a) * l; c.line(x, y, x2, y2, r[2], 4); c.line(x - 1, y, x2 - 1, y2, r[1], 2); c.ell(x2, y2, 2.6, 2.6, r)
            if d: br(x2, y2, a + .55, l * .75, d - 1); br(x2, y2, a - .5, l * .75, d - 1)
        br(19, b, math.pi / 2, 11, 2)
    if kind == 1: [c.ell(x, y, q, q * .9, r, .5, i) for i, (x, y, q) in enumerate(((12, 28, 8), (25, 29, 8), (19, 20, 9)))]
    if kind == 2:
        for x, h in ((8, 16), (15, 26), (23, 22), (30, 13)): c.box(x - 3, b - h, x + 3, b, r[2]); c.box(x - 3, b - h, x - 2, b, r[0]); c.box(x + 2, b - h, x + 3, b, r[3]); c.ell(x, b - h, 3.6, 2.4, r); c.ell(x, b - h, 2, 1.2, [r[4]] * 5)
    return c
for i, r in enumerate((P("#ffc8d4", "#ff8ca4", "#e05c80", "#ac3c64", "#742848", "#3c1428"), ORG, PURP, P("#fff0a0", "#f8d048", "#d8a030", "#a87024", "#70481c", "#38220c"))):
    for k in range(3) if i < 2 else (i,) if i < 3 else (1,): put(f"coral{i}{k}", coral(k, r), ring=r[5], sh=(13, 3))
def shell(): c = C(22, 18); r = PNK; m = ((c.xx - 10.5) / 8) ** 2 + ((c.yy - 11) / 7) ** 2 < 1; m &= c.yy < 14; c.idx(m, 1 + (np.floor((np.arctan2(c.yy - 14, c.xx - 10.5) / math.pi) * 9).astype(int) % 2), r); return c
put("concha", shell(), ring=PNK[5], flat=1)
def star5(): c = C(18, 18); [c.line(8.5, 8.5, 8.5 + 6 * math.cos(a), 8.5 + 6 * math.sin(a), ORG[1], 3) for a in np.arange(-math.pi / 2, 5, 2 * math.pi / 5)]; c.dot(7, 7, ORG[0]); return c
put("estrela", star5(), ring=ORG[5], flat=1)
def net(): c = C(44, 40); b = 36; [c.box(x, 6, x + 2, b, WOOD[2]) for x in (4, 37)]; c.box(4, 6, 39, 7, WOOD[1]); m = (c.yy > 7) & (c.yy < b - 6) & (c.xx > 6) & (c.xx < 37); c.put(m & (((c.xx + c.yy) % 6 == 0) | ((c.xx - c.yy) % 6 == 0)), "#e8dcc0"); [c.ell(x, 9, 2, 2, RED) for x in (12, 21, 30)]; return c
put("rede", net(), 2, 1, ring=None, sh=(17, 3))
# algas (mato do fundo do mar), brasas, capim seco e eletricidade
TK = P("#a8f0b4", "#4cc494", "#2c9484", "#1f6c70", "#174c58", "#0c2834"); TD = P("#f8e8a0", "#d8b85c", "#b0903c", "#84682c", "#5c4620", "#302410"); TN = P("#ffffff", "#a8f4ff", "#54c8f4", "#2f7cc4", "#234c88", "#101f48")
for i in range(3): reg(f"tk{i}", tuft(i + 41, TK), 1, 1, 2, 27); reg(f"td{i}", tuft(i + 51, TD), 1, 1, 2, 27); reg(f"tn{i}", tuft(i + 61, TN, "reed"), 1, 1, 2, 27); reg(f"gl{i}", gravel(i + 13, P("#ffd06c", "#c4583c", "#7c3438", "#4c2430", "#341a26", "#180c14")), 1, 1, 2, 23, flat=1); reg(f"tf{i}", tuft(i + 71, P("#a4e06c", "#58a84c", "#34803f", "#22603a", "#184434", "#0c2824")), 1, 1, 2, 27)
# ---- cidade de Helikon: a Grande Concha
def bigshell():
    c = C(220, 300); cx = 104; b = 288; r = P("#fff4e4", "#f4dcc4", "#dcb49c", "#b4887c", "#80605c", "#3c2a34"); L = 9; ys = b
    for i in range(L):
        t = i / (L - 1); w = 88 * (1 - t) ** .9 + 7; h = 40 * (1 - t) + 13; x = cx + math.sin(i * 1.1) * 4 * (1 - t); q = C(c.w, c.h); u, v = (c.xx - x) / w, (c.yy - ys + h * .62) / (h * .78); m = u * u + v * v < 1; l = np.digitize(u * .75 + v * .55, [-.62, -.2, .3, .68]); l = np.where((np.floor((np.arcsin(np.clip(u, -1, 1)) * 9 + v * 1.4)) % 2 == 0), l + 1, l); q.idx(m, l, r); q.ring(r[5]); c.over(q); ys -= h * .80
    for x, y, w, h in ((cx - 42, b - 26, 13, 24), (cx + 44, b - 24, 13, 24), (cx - 22, b - 74, 11, 20), (cx + 26, b - 72, 11, 20), (cx, b - 118, 10, 18), (cx + 2, b - 160, 8, 14)): arch(c, x, y, w, h, P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28"), r, False)
    arch(c, cx, b - 2, 36, 50, P("#8a5a38", "#6e4630", "#543426", "#3c241e"), r, False); c.box(cx, b - 48, cx, b - 2, "#2c1b18"); c.eshadow(cx + 10, b, 96, 12, 80); return c
reg("grandeconcha", bigshell(), 7, 4, 20, 290, door=3, lit=[[42, -38], [128, -36], [62, -84], [110, -82], [84, -128]])
def egg():
    c = C(110, 140); b = 130; c.ell(54, b - 62, 38, 54, P("#ffffff", "#f4ecfa", "#dccce8", "#b49ccc", "#8068a0", "#3c2c5c"), .3, 3); rr = random.Random(3)
    for x, y, q in ((38, 48, 7), (66, 60, 8), (48, 82, 9), (72, 92, 6), (56, 34, 5), (34, 72, 5)): e = ((c.xx - x) / q) ** 2 + ((c.yy - y) / (q * 1.15)) ** 2 < 1; c.idx(e & (c.a[..., 3] > 0), 1 + (c.xx > x + q * .2), PURP)
    r = P("#e4c088", "#b98a52", "#8c6238", "#644428", "#442e20", "#241610"); m = (((c.xx - 54) / 50) ** 2 + ((c.yy - b + 10) / 16) ** 2 < 1) & (c.yy > b - 18 + 5 * np.sin(c.xx * .5)); c.idx(m, np.clip(np.round(1.6 + (noise(140, 110, 1.6, 3) - .5) * 4 + (c.yy - b + 10) / 14), 0, 4), r); c.ring("#2c1c3c"); c.eshadow(58, b + 4, 52, 8, 80); return c
reg("ovo", egg(), 4, 2, 6, 134, light="v")
# ---- Aelora
def dragonstat(r=MARB, eye="#ffd45c"):
    c = C(110, 128); b = 120; c.quad((14, b - 20), (78, 0), (0, 20), blocks(13, 8, 3, 0), r); c.box(10, b - 25, 96, b - 20, r[0]); c.box(10, b - 19, 96, b - 19, r[4]); q = C(110, 128)
    q.poly([(58, b - 60), (100, b - 102), (96, b - 62), (72, b - 40)], r[2]); [q.line(60, b - 58, 98 - i * 6, b - 98 + i * 14, r[3]) for i in range(4)]; q.poly([(44, b - 60), (12, b - 98), (14, b - 58), (34, b - 38)], r[1]); [q.line(42, b - 58, 14 + i * 5, b - 94 + i * 14, r[3]) for i in range(4)]
    q.ell(52, b - 46, 18, 22, r); [q.box(42, b - 52 + i * 6, 58, b - 50 + i * 6, r[0]) for i in range(5)]; q.ell(40, b - 30, 9, 8, r); q.ell(66, b - 30, 9, 8, r); q.line(52, b - 62, 46, b - 82, r[1], 12); q.ell(42, b - 88, 11, 9, r); q.box(26, b - 90, 38, b - 82, r[1]); q.box(26, b - 83, 38, b - 82, r[3]); q.poly([(46, b - 96), (58, b - 108), (52, b - 90)], r[0]); q.poly([(40, b - 97), (48, b - 110), (46, b - 94)], r[1]); q.box(36, b - 91, 38, b - 89, eye); q.line(68, b - 26, 88, b - 30, r[2], 5); q.ring(r[5]); c.over(q); return c
reg("dragao", dragonstat().ring(MARB[5]), 4, 2, 8, 121); reg("dragaoP", dragonstat(P("#d8cab0", "#b09c80", "#8c7862", "#68564a", "#4a3c38", "#2a201f"), "#ff7a4a").ring("#2a201f"), 4, 2, 8, 121)
def cloudobj(w, h, seed):
    c = C(w + 6, h + 6); rr = random.Random(seed); [c.ell(3 + w * x, 3 + h * y, w * q, h * q * 1.25, P("#ffffff", "#ffffff", "#eef0fc", "#ccd0ee", "#a8aedc")) for x, y, q in ((.22, .62, .20), (.5, .45, .28), (.76, .60, .22), (.38, .68, .22), (.62, .70, .22))]; c.ring("#9aa2d4"); return c
for i, (w, h) in enumerate(((44, 26), (72, 40), (110, 56))): reg(f"nuvem{i}", cloudobj(w, h, i), max(1, w // 30), 1)
put("pilarA", pillar(MARB), sh=(16, 4), ring=MARB[5])
def broken(r): c = pillar(r); n = noise(c.h, c.w, 5, 3); c.a[c.yy < 40 + n * 16 + (c.xx - 16) * .5] = 0; return c
put("pilarQ", broken(MARB), sh=(16, 4), ring=MARB[5])
reg("murA", wallseg(24, 48, MARB), 1, 1, 0, 58); c = gate(MARB, GROOF, 0, "#d878ac"); reg("portaoA", c, 7, 1, 10, 158, gap=[2, 3]); c = gate(P("#e8d0b4", "#c8a484", "#a07c60", "#785844", "#543c34", "#2c1c1c"), PURP, 0, "#8856b4"); reg("portaoP", c, 7, 1, 10, 158, gap=[2, 3]); c = gate(STONE, RED, 0, "#4a86d8"); reg("portaoH", c, 7, 1, 10, 158, gap=[2, 3])
put("bandeiraP", flagp(PURP), ax=-1, sh=None); put("bandeiraA", flagp(PNK), ax=-1, sh=None); put("bandeiraN", flagp(SEAB), ax=-1, sh=None)
def lantern_tree():
    c = C(30, 70); b = 66; c.box(13, b - 50, 16, b, MOSSW[2]); c.box(13, b - 50, 13, b, MOSSW[0]); c.line(14, b - 48, 25, b - 52, MOSSW[2], 2); c.ell(24, b - 42, 5, 6, P("#fffbe0", "#ffe48a", "#ffc04a", "#d8842c", "#8c4c1c")); c.box(23, b - 50, 24, b - 47, OUTW); c.ell(14, b - 52, 6, 5, LEAF); return c
put("lampP", lantern_tree(), sh=(6, 3), lamp=[21, -42])
