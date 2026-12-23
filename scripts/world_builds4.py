# ================================================================== lugares submersos (Dive) e achados na água
MOSS = P("#c8f0c0", "#8cc89c", "#5c9c84", "#3f7674", "#2b545e", "#16303e"); HULL = P("#b48c6c", "#8c6a58", "#6c5050", "#503c48", "#382c3c", "#1a1626"); SEAW = P("#b4f08c", "#6cc86c", "#3c9c64", "#287458", "#1c5048", "#0e2c30"); PEARL = P("#ffffff", "#fbe8f4", "#e4c4e0", "#b894c4", "#806494", "#3c2c54")
def wreck():
    c = C(214, 150); b = 138; n = noise(c.h, c.w, 5, 9)
    # casco tombado, com tábuas e um rombo
    top = lambda x: 70 + ((x - 110) / 92) ** 2 * -26 + (x - 110) * .10; bot = lambda x: b - np.clip(np.abs(x - 104) / 92, 0, 1) ** 3 * 46
    m = (c.xx > 14) & (c.xx < 200) & (c.yy > top(c.xx)) & (c.yy < bot(c.xx)); v = (c.yy - top(c.xx)); l = 1.2 + v / 40 + ((v % 9) < 1.2) * 1.4 + (((c.xx + (v // 9) * 17) % 38) < 1.2) * 1.0 + (n - .5) * 1.4; c.idx(m, np.clip(np.round(l), 0, 4), HULL)
    hole = (((c.xx - 128) / 24) ** 2 + ((c.yy - 108) / 15) ** 2 + (n - .5) * 1.1) < 1; c.put(hole & m, "#0e0c18"); e = nd.binary_dilation(hole) & ~hole & m; c.put(e, HULL[4]); [c.box(x, 96, x + 2, 122, HULL[3]) for x in (118, 136)]
    c.idx(m & (v < 6), np.where(v < 2, 0, 1), P("#e8c07c", "#b8844c", "#8a5c3c")); [c.ell(x, 90 + (x - 110) * .06, 5, 5, GOLD) or c.ell(x, 90 + (x - 110) * .06, 3, 3, GLASS) for x in (44, 68, 92)]
    # mastros quebrados, cordas e vela rasgada
    for x, y, h, k in ((74, 74, 66, -.10), (134, 74, 46, .16)): q = C(c.w, c.h); [q.line(x + d, y, x + d + h * k, y - h, HULL[i]) for d, i in ((-2, 1), (-1, 1), (0, 2), (1, 3), (2, 4))]; q.line(x - 22, y - h * .72, x + 22, y - h * .62, HULL[2], 3); q.ring(HULL[5]); c.over(q)
    q = C(c.w, c.h); q.idx(q.mask([(54, 30), (94, 34), (90, 48), (96, 60), (84, 56), (78, 66), (70, 54), (58, 62), (60, 46)]), np.digitize(q.xx + (n * 14), [66, 80, 92]), P("#e8ecdc", "#c4ccc4", "#98a8ac", "#6c8090")); q.ring("#33485c"); c.over(q); c.line(134 + 6, 32, 190, 70, HULL[4])
    c.ring(HULL[5]); mm = c.a[..., 3] > 0; up = mm & ~np.roll(mm, 3, 0); c.idx(up & (n > .46), np.digitize(n, [.55, .68]), SEAW); c.idx(mm & (c.yy > 112) & (noise(c.h, c.w, 6, 31) > .66), 2, SEAW)
    c.eshadow(108, b + 1, 96, 8, 90); return c
reg("naufragio", wreck(), 7, 2, 22, 140)
def anchor():
    c = C(38, 52); r = IRON
    for d, i in ((-2, 1), (-1, 1), (0, 2), (1, 3), (2, 4)): c.box(19 + d, 10, 19 + d, 42, r[i])
    c.box(10, 15, 28, 18, r[2]); c.box(10, 15, 28, 15, r[0]); a = np.hypot(c.xx - 19, (c.yy - 30) * 1.05); c.idx((a > 12) & (a < 16.5) & (c.yy > 32), np.digitize(c.xx, [12, 22, 30]) + 1, r); [c.poly([(19 + s_ * 18, 27), (19 + s_ * 9, 34), (19 + s_ * 16, 37)], r[2 if s_ < 0 else 3]) for s_ in (-1, 1)]
    h = np.hypot(c.xx - 19, c.yy - 7); c.idx((h < 5.5) & (h > 2.6), 1, r); n = noise(c.h, c.w, 4, 3); m = c.a[..., 3] > 0; c.idx(m & (n > .66), 2, SEAW); return c
put("ancora", anchor(), sh=(13, 4), ring=IRON[5])
def clam(open_):
    c = C(56, 46); r = PEARL; cx = 27
    def half(cy, ry, up, dark):
        a = np.arctan2((cy - c.yy) * (1 if up else -1), c.xx - cx); d = ((c.xx - cx) / 23) ** 2 + ((c.yy - cy) / ry) ** 2; rad = 1 - .06 * np.cos(a * 16); m = (d < rad) & ((c.yy <= cy) if up else (c.yy >= cy)); l = 1.4 + np.cos(a * 16) * -.8 + np.sqrt(d) * .7 + (c.xx - cx) / 23 + dark; c.idx(m, np.clip(np.round(l), 0, 4), P("#ffe4ec", "#f4b4cc", "#d484b0", "#a05c94", "#6c4074"))
    if open_: half(26, 22, True, .6); c.idx(((c.xx - cx) / 19) ** 2 + ((c.yy - 28) / 7) ** 2 < 1, np.digitize(c.yy, [26, 30]) + 0, P("#ff9cc0", "#e06ca0", "#b04c88")); half(29, 12, False, 0); c.ell(cx, 25, 6.5, 6.5, r); c.dot(cx - 3, 22, "#ffffff"); c.dot(cx - 2, 21, "#ffffff")
    else: half(29, 13, True, 0); half(29, 12, False, .6); c.box(5, 29, 49, 29, "#6c4074")
    return c
put("ostra1", clam(True), 2, sh=(23, 5), ring="#38204c"); put("ostra0", clam(False), 2, sh=(23, 5), ring="#38204c")
def mcol(h, seed, broken=False):
    c = C(34, h + 14); b = h + 8; n = noise(c.h, c.w, 4, seed); top = b - h + (np.abs((c.xx * 5 + seed * 3) % 11 - 5) if broken else 0)
    m = (c.xx > 8) & (c.xx < 25) & (c.yy > top) & (c.yy < b - 5); c.idx(m, np.clip(np.round(.6 + (c.xx - 8) / 17 * 2.8 + ((c.xx - 8) % 4 < 1) * .9 + (n - .5) * 1.2), 0, 4), MOSS); c.box(5, b - 6, 28, b, MOSS[2]); c.box(5, b - 6, 28, b - 5, MOSS[0]); c.box(24, b - 6, 28, b, MOSS[3])
    if not broken: c.box(4, b - h - 1, 29, b - h + 5, MOSS[1]); c.box(4, b - h - 1, 29, b - h, MOSS[0]); c.box(4, b - h + 5, 29, b - h + 5, MOSS[4])
    m = c.a[..., 3] > 0; c.idx(m & (noise(c.h, c.w, 5, seed + 9) > .62), np.digitize(n, [.4, .6]) + 1, SEAW); return c
put("colM0", mcol(66, 3), sh=(14, 4), ring=MOSS[5]); put("colM1", mcol(38, 5, True), sh=(14, 4), ring=MOSS[5])
def marco():
    c = C(112, 104); b = 96
    for x in (8, 78): c.quad((x, b - 72), (24, 0), (0, 72), blocks(12, 8, 7, 1), MOSS); c.box(x + 19, b - 72, x + 24, b, MOSS[3]); c.box(x - 3, b - 5, x + 27, b, MOSS[2]); c.box(x - 3, b - 5, x + 27, b - 5, MOSS[0])
    c.quad((2, b - 88), (108, 0), (0, 18), blocks(15, 9, 4, 1), MOSS); c.box(2, b - 88, 110, b - 87, MOSS[0]); c.box(2, b - 71, 110, b - 70, MOSS[4]); c.ell(56, b - 79, 7, 7, GLOW); c.ell(56, b - 79, 3, 3, P("#ffffff", "#e8ffff", "#a8f4ff"))
    n = noise(c.h, c.w, 5, 12); m = c.a[..., 3] > 0; c.idx(m & (n > .64), np.digitize(noise(c.h, c.w, 3, 2), [.4, .6]) + 1, SEAW); c.ring(MOSS[5]); c.eshadow(58, b + 1, 52, 5, 80); return c
reg("arcoM", marco(), 4, 1, 8, 97, gap=[1, 2], light="b")
def kelp(h, seed):
    c = C(26, h + 6); rr = random.Random(seed)
    for k in range(3):
        x0 = 8 + k * 5; ph = rr.uniform(0, 6); hh = h * rr.uniform(.7, 1)
        for i in range(int(hh)):
            y = h - i; x = x0 + math.sin(i / 7 + ph) * 2.4; c.box(x, y, x + 1, y, SEAW[2 if k != 1 else 1])
            if i % 6 == 3: s_ = 1 if (i // 6) % 2 else -1; c.poly([(x, y), (x + s_ * 6, y - 4), (x + s_ * 2, y - 5)], SEAW[1 if s_ < 0 else 3]); c.dot(x + s_ * 3, y - 4, SEAW[0])
    return c
for i, h in enumerate((44, 58, 34)): put(f"alga{i}", kelp(h, i + 4), sh=(9, 3), ring=SEAW[5])
def drift(k):
    c = C(34, 30); q = barrel(); c.over(q, 2, -6 if q.h > 30 else -2); c.a[21:] = 0; f = P("#ffffff", "#d8f4fb", "#9cd8f0"); y = 21 + k
    c.idx((np.abs(((c.xx - 16) / 14) ** 2 + ((c.yy - y) / 4) ** 2 - 1) < .32), np.digitize(c.xx, [12, 22]), f); return c
put("boiando0", drift(0), sh=None, ring=None, flat=1) if False else reg("boiando0", drift(0), 1, 1, 5, 27); reg("boiando1", drift(1), 1, 1, 5, 28)
def tube():
    c = C(62, 40); r = STEEL; m = (c.yy > 10) & (c.yy < 29) & (c.xx > 2) & (c.xx < 58); c.idx(m, np.digitize(c.yy, [13, 17, 22, 26]), r); [c.box(x, 7, x + 5, 31, r[2]) or c.box(x, 7, x + 5, 8, r[0]) or c.box(x, 29, x + 5, 31, r[4]) for x in (3, 28, 53)]; [c.box(x, 17, x + 8, 19, "#7cf4ff") for x in (14, 39)]; n = noise(c.h, c.w, 4, 6); c.idx((c.a[..., 3] > 0) & (n > .72), 2, SEAW); return c
put("tuboM", tube(), 2, sh=(26, 4), ring=STEEL[5], light="b")
