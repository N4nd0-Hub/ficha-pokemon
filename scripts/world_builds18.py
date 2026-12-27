# ================================================================== Apricorn: 7 arvores proprias, frutos soltos e mudas
# A copa e feita de folhas carimbadas uma a uma; os frutos sao sprites a parte (o jogo balanca, derruba e recolhe).
APK = {k_: P(*v_) for k_, v_ in dict(red=("#ffb09a", "#f04a40", "#b8263a", "#6e1430"), yellow=("#fff6a8", "#f8c838", "#cc8a1c", "#74460f"), blue=("#b0dcff", "#4a8cf0", "#2850b4", "#142a6c"), green=("#d8ffa0", "#62c450", "#2c8444", "#124432"), pink=("#ffe4f2", "#ff94c4", "#cc5490", "#742a5c"), white=("#ffffff", "#f0ecf0", "#b8b4c8", "#686480"), black=("#9c98b4", "#4c4860", "#2a2638", "#120f1c")).items()}
APL = dict(red=P("#e4f094", "#a4c850", "#6c9c40", "#447438", "#2a5034", "#142a26"), yellow=P("#f8f49c", "#c8d44c", "#8cac38", "#5c8434", "#386034", "#1a3426"), blue=P("#c0f4d0", "#70cca4", "#409c88", "#2c7274", "#205060", "#102a3c"), green=P("#d0f88c", "#84d454", "#4ca848", "#2f7c44", "#1f583c", "#0e2c26"),
    pink=P("#f8f0b8", "#b8d878", "#7cac5c", "#54804c", "#3a5c44", "#1e3230"), white=P("#eef8dc", "#b4d8b0", "#80ac90", "#5a8478", "#406062", "#20343e"), black=P("#b4d098", "#749c6c", "#4c7458", "#34544a", "#243a3c", "#121e28"))
CASCA = P("#e8bc8c", "#b88658", "#8c5c40", "#643e32", "#442a28", "#22141a")
def dots_(c, L, k): [c.dot(x, y, k) for x, y in L]
def folha_(c, x, y, k, r, rr):
    """uma folha de 4 a 5 pontos: claro em cima, escuro embaixo"""
    k = int(np.clip(k, 0, 4)); F = (((0, 0), (1, 0), (2, 1), (1, 1), (3, 1)), ((0, 1), (1, 0), (2, 0), (1, 1), (-1, 1)), ((0, 0), (1, 0), (0, 1), (1, 1), (1, 2)))[rr.randrange(3)]
    for i, (a, b) in enumerate(F): c.dot(x + a, y + b, r[max(0, k - 1)] if i < 1 else r[k] if i < 4 else r[min(4, k + 1)])
def copa_(c, tufos, r, seed):
    rr = random.Random(seed); m0 = np.zeros((c.h, c.w), bool); q = C(c.w, c.h)
    for n, (cx, cy, a, b) in enumerate(tufos):
        nz = noise(c.h, c.w, 2.2, seed + n); u, v = (c.xx - cx) / a, (c.yy - cy) / b; d = u * u + v * v + (nz - .5) * .34; m = d < 1
        l = 2.7 + u * .7 + v * 2.1 + (nz - .5) * 1.2; q.idx(m, np.clip(np.round(l + .7), 1, 4), r); q.put(m & ~np.roll(m, -1, 0), r[4])
        for _ in range(int(a * b * .42)):
            g = rr.random() * 6.283; s = rr.random() ** .5 * .96; x, y = math.cos(g) * s, math.sin(g) * s
            folha_(q, round(cx + x * a) - 1, round(cy + y * b) - 1, round(1.8 + x * .9 + y * 2.2 + rr.uniform(-.6, .6)), r, rr)
        for _ in range(int(a * .8)):   # luz no alto de cada tufo
            x = rr.uniform(-.75, .35); folha_(q, round(cx + x * a), round(cy - math.sqrt(1 - x * x) * b * rr.uniform(.6, .92)), 0, r, rr)
        for _ in range(int(a * .7)):   # pontas soltas na barra
            x = rr.uniform(-.85, .85); folha_(q, round(cx + x * a), round(cy + math.sqrt(1 - x * x) * b * .96), 3, r, rr)
    q.ring(r[5]); c.over(q)
FRU = [(12, 44), (28, 50), (47, 50), (65, 43), (21, 31), (57, 30), (39, 34)]   # de onde cada fruto pende (coordenadas da tela 80 x 96)
def apric(k, seed):
    r = APL[k]; c = C(80, 88); b = 80; t = CASCA
    back = C(80, 88); copa_(back, [(24, 32, 17, 13), (56, 32, 17, 13), (40, 22, 20, 14)], [r[2], r[3], r[4], r[4], r[5], r[5]], seed + 40); c.over(back)
    w = C(80, 88)   # tronco torcido, com forquilha e raizes
    for y in range(34, b + 1):
        u = (y - 34) / (b - 34); x = 40 + 3.6 * math.sin(u * 3.6 + .4) - 2 * u; h = 4 + 1.8 * u + max(0, u - .78) * 26 * (1 + .25 * math.sin(y * 1.9))
        for q in range(int(x - h), int(x + h) + 1):
            v = (q - x) / h; f = (q + int(2.4 * math.sin(y / 5))) % 4 == 0; w.dot(q, y, t[int(np.clip(round(1.6 + v * 1.8 + (.9 if f else 0)), 0, 4))])
    for (x0, y0, x1, y1) in ((38, 56, 22, 40), (41, 52, 58, 38), (40, 44, 40, 28)):
        for i in range(40):
            u = i / 39; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u - 3 * math.sin(u * 3.14)
            for q in (-2, -1, 0, 1, 2)[(1 if u > .5 else 0):(4 if u > .5 else 5)]: w.dot(x + q, y, t[1 if q < -0 else 2 if q == 0 else 3])
    w.ell(38.5, 66, 2, 2.6, [t[3], t[4], t[4], t[4], t[4]]); w.ring(t[5]); c.over(w)
    copa_(c, [(17, 40, 14, 10), (63, 39, 14, 10), (40, 43, 16, 10), (27, 27, 14, 10), (54, 26, 14, 10), (40, 15, 15, 10)], r, seed)
    rr = random.Random(seed + 7); a = APK[k]; m = c.a[..., 3] == 255
    for _ in range(26):   # algumas folhas ja puxam para a cor do fruto
        x, y = rr.randrange(8, 72), rr.randrange(10, 50)
        if m[y:y + 2, x:x + 3].all() and abs(x - 40) + abs(y - 28) < 38: dots_(c, [(x, y), (x + 1, y)], a[1]); dots_(c, [(x + 1, y + 1), (x + 2, y)], a[2])
    for x, h, f in ((22, 4, 1), (25, 6, 0), (56, 5, 1), (60, 3, 0), (31, 3, 1)): [c.dot(x + (i if f else -i) // 2, b - i, r[1 if i > 2 else 2]) for i in range(h)]
    for x, y in ((17, b + 1), (66, b), (50, b + 2)): c.dot(x, y, r[1]); c.dot(x + 1, y, r[2])
    c.eshadow(42, b + 1, 29, 6, 84); return c
def ap_reg(n, c, k):
    m = c.a[..., 3] > 0; ys, xs = np.where(m); reg(n, c, 2, 1, 16, 79, fr=[[int(x - xs.min()), int(y - ys.min())] for x, y in FRU])
for i, k in enumerate(APK): ap_reg("apr_" + k, apric(k, 60 + i), k)
def aprf(k):   # fruto maduro: casca lisa, coroa de folha e brilho
    a = APK[k]; c = C(18, 20); cap = P("#e4c08c", "#b0804c", "#7c5434", "#54382a", "#38241e", "#1c1014")
    c.ell(8.5, 10.5, 5.6, 5.4, [a[0], a[1], a[1], a[2], a[3]]); dots_(c, [(5, 8), (6, 7), (5, 9), (6, 8)], "#ffffff" if k != "white" else "#ffffff"); dots_(c, [(11, 14), (12, 13), (10, 15)], a[2] if k != "black" else "#6a6680")
    for y, x0, x1 in ((5, 6, 11), (6, 4, 13), (7, 4, 13)): c.box(x0, y, x1, y, cap[1 if y < 7 else 2])
    dots_(c, [(5, 8), (8, 8), (12, 8)], cap[2]); dots_(c, [(6, 5), (7, 5), (5, 6)], cap[0]); c.box(8, 2, 9, 4, cap[2]); c.dot(8, 2, cap[1]); c.ring(a[3] if k not in ("white",) else "#4c4864"); return c
for k in APK: reg("aprf_" + k, aprf(k), 1, 1, 0, 16)
c = C(14, 16); c.ell(6.5, 8.5, 3.4, 3.4, [hx("#e8ffb0"), hx("#a8d860"), hx("#a8d860"), hx("#6c9c40"), hx("#406430")]); c.box(4, 5, 9, 5, "#8c6040"); c.box(6, 3, 7, 4, "#6c4830"); c.ring("#2c4424"); reg("aprm", c, 1, 1, 0, 13)
for k, a in APK.items():
    c = C(14, 14); [c.ell(6.5 + 2.6 * math.cos(g), 6.5 + 2.4 * math.sin(g), 1.7, 1.6, [a[0], a[0], a[1], a[1], a[2]]) for g in (-1.57, -.31, .94, 2.2, 3.46)]; c.box(6, 6, 7, 7, "#fff0a0"); c.ring(a[3]); reg("aprb_" + k, c, 1, 1, 0, 12)
def aprmuda(e, k=None):
    c = C(44, 60); b = 52; r = APL[k or "green"]; t = CASCA; c.ell(21, b - 1, 12, 4.4, flat5("#8c5c3c")); c.ell(21, b - 2, 10, 3.2, flat5("#a87048")); [c.dot(x, b - 1 + (x % 3) - 1, "#6c4430") for x in range(12, 31, 3)]; c.ring("#3c241c")
    if e == 0:
        c.box(21, b - 11, 21, b - 3, r[2]); q = C(44, 60); q.ell(16.5, b - 12, 4, 2.3, [r[0], r[1], r[1], r[2], r[3]]); q.ell(25.5, b - 14, 4, 2.3, [r[0], r[1], r[2], r[2], r[3]]); q.ring(r[5]); c.over(q)
    else:
        q = C(44, 60)
        for y in range(b - 24, b - 2): x = 21 + 1.4 * math.sin(y / 5); q.box(x - 1, y, x + 1, y, t[2]); q.dot(x - 1, y, t[1]); q.dot(x + 1, y, t[3])
        q.ring(t[5]); c.over(q); copa_(c, [(14, b - 25, 8, 6.4), (28, b - 26, 8, 6.4), (21, b - 32, 9, 7)], r, 90); s = C(44, 60); s.box(29, b - 26, 30, b - 2, "#c89c6c"); s.box(30, b - 26, 30, b - 2, "#946844"); s.ring("#3c241c"); s.box(21, b - 15, 31, b - 14, APK[k][1]); s.dot(25, b - 13, APK[k][2]); c.over(s)
    c.eshadow(22, b + 1, 13, 4, 70); return c
reg("aprs0", aprmuda(0), 2, 1, -3, 53)
for k in APK: reg("aprs1_" + k, aprmuda(1, k), 2, 1, -3, 53)
