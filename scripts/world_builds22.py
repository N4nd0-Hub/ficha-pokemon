# ================================================================== Cercas que se ligam sozinhas e a Chocadora do Laboratório
# máscara de vizinhos: 1 cima, 2 direita, 4 baixo, 8 esquerda. O trecho que sobe é desenhado pelo quadrado de baixo.
def cercak(k, r, neve=0):
    c = C(24, 60); b = 54; q = C(24, 60); out = r[5] if len(r) > 5 else OUTW
    def trave(d, x0, x1, y):   # travessa deitada, com veio e luz em cima
        d.box(x0, y, x1, y + 3, r[1]); d.box(x0, y, x1, y, r[0]); d.box(x0, y + 3, x1, y + 3, r[4]); d.box(x0, y + 2, x1, y + 2, r[2])
        for x in range(x0, x1 + 1):
            if (x * 7 + y * 3) % 11 == 0: d.box(x, y + 1, min(x1, x + 2), y + 1, r[2])
        d.box(x0, y - 1, x1, y - 1, out); d.box(x0, y + 4, x1, y + 4, out)
        if neve: d.box(x0, y - 1, x1, y, SNOW[0])
    # sombra no chão
    if k & 10: c.box(0 if k & 8 else 9, b, 23 if k & 2 else 15, b + 2, "#141428", 62)
    if k & 1: c.box(15, b - 24, 18, b, "#141428", 50)
    # subida: as duas travessas vistas de cima, uma atrás da outra
    if k & 1:
        y0, y1 = b - 40, b - 7; q.box(9, y0, 14, y1, out); q.box(10, y0, 13, y1 - 1, r[1]); q.box(10, y0, 10, y1 - 1, r[0]); q.box(13, y0, 13, y1 - 1, r[3])
        for y in range(y0 + 2, y1 - 2, 5): q.box(11, y, 11, y + 2, r[2])
        q.box(10, y1 - 9, 13, y1 - 9, out); q.box(10, y1 - 3, 13, y1 - 1, r[3])   # testa da travessa de cima e o começo da de baixo
        if neve: q.box(10, y0, 12, y1 - 10, SNOW[0])
        c.over(q)
    for y in (b - 16, b - 8):
        if k & 8: trave(c, 0, 9, y)
        if k & 2: trave(c, 14, 23, y)
    # poste: mais grosso nas pontas e nos cantos, com tampa e parafusos
    g = 0 if k in (10, 5) else 1; x0, x1, h = 9 - g, 14 + g, 20 + g
    p = C(24, 60); p.box(x0, b - h, x1, b, r[2]); p.box(x0, b - h, x0 + 1, b, r[1]); p.box(x1 - 1, b - h, x1, b, r[3]); p.box(x1, b - h, x1, b, r[4]); p.box(x0 + 3, b - h + 6, x0 + 3, b - 5, r[3]); p.box(x0, b - 1, x1, b, r[4])
    p.box(x0 - 1, b - h - 3, x1 + 1, b - h, r[1]); p.box(x0 - 1, b - h - 3, x1 + 1, b - h - 2, r[0]); p.box(x0 - 1, b - h, x1 + 1, b - h, r[3]); p.box(x0, b - h + 1, x1, b - h + 1, r[4])
    if k & 10: [(p.dot(11, y + 1, IRON[0]), p.dot(12, y + 2, IRON[4])) for y in (b - 16, b - 8)]
    if neve: p.box(x0 - 1, b - h - 4, x1 + 1, b - h - 2, SNOW[0]); p.box(x0, b - h - 1, x0 + 2, b - h - 1, SNOW[0])
    p.ring(out); c.over(p); return c
for k_ in range(16): reg(f"cerca_{k_}", cercak(k_, WOOD), 1, 1, 0, 54); reg(f"fcerca_{k_}", cercak(k_, DWOOD, 1), 1, 1, 0, 54)
# as cercas de enfeite: cantos e pontas montados com o desenho de frente (h) e o de lado (v)
def fenk(n):
    H, V = S["o_" + n], S["o_" + n + "_v"]; hi, vi = np.array(H["im"]), np.array(V["im"]); ah, av = H["ay"], V["ay"]; A_ = max(ah, av); hh = A_ + max(hi.shape[0] - ah, vi.shape[0] - av)
    def pad(a, ay, ax): o = np.zeros((hh, 24, 4), np.uint8); o[A_ - ay:A_ - ay + a.shape[0], -ax:-ax + a.shape[1]] = a; return o
    h, v = pad(hi, ah, H['ax']), pad(vi, av, V['ax']); xs = np.where(v[..., 3].any(0))[0]; x0, x1 = xs[0], xs[-1]; top = np.where(v[..., 3].any(1))[0][0]
    for k in range(16):
        o = np.zeros_like(h)
        def por(a): m = a[..., 3] > 0; o[m] = a[m]
        if k & 1: por(v)
        elif k & 4:   # ponta de cima: a mesma peça, sem o pedaço que sobe
            t = v.copy(); t[top + 23:top + 23 + 6] = v[top:top + 6]; t[:top + 23] = 0
            por(t)
        if k & 10:
            a = h.copy()
            if not k & 8: a[:, :x0] = 0
            if not k & 2: a[:, x1 + 1:] = 0
            por(a)
        if k == 0: por(h)
        if n == 'ropefence' and k & 1: o[A_ - 38:A_ - 13, 11] = [*tuple(OCHRE[1])[:3], 255]; o[A_ - 38:A_ - 13, 12] = [*tuple(OCHRE[3])[:3], 255]
        c = C(24, hh); c.a = o.copy(); reg(f"o_{n}_k{k}", c, 1, 1, 0, A_)
for n_ in ("picket", "wall", "brickwall", "hedge", "bamboofence", "ropefence"): fenk(n_)
# Chocadora de Ovos: três cúpulas com lâmpada quente, ninho de palha e painel
def chocadora():
    c = base3(66, LBW, 3); b = c.b; c.box(8, b - 12, 72, b - 4, NAVY[2]); c.box(8, b - 12, 72, b - 12, NAVY[4]); tela(c, 12, b - 10, 27, b - 6); [c.box(13 + i * 4, b - 7 - h, 14 + i * 4, b - 7, "#7cf0a8") for i, h in enumerate((1, 2, 1, 2))]
    [c.ell(x, b - 8, 2, 2, k) for x, k in ((35, RED), (42, ELC), (49, GRN))]; c.box(56, b - 10, 69, b - 6, IRON[3]); [c.box(x, b - 10, x, b - 6, IRON[1]) for x in range(57, 69, 3)]
    for i, (x, sp) in enumerate(((17, "#f8a094"), (40, "#7cd0a8"), (63, "#8cb4f4"))):
        c.box(x - 11, b - 20, x + 11, b - 16, OCHRE[2]); c.box(x - 11, b - 20, x + 11, b - 20, OCHRE[0]); c.box(x - 11, b - 16, x + 11, b - 16, OCHRE[4])
        m = (np.abs((c.xx - x) / 10.9) ** 2.6 + np.abs((c.yy - b + 20) / 31.) ** 3.4 < 1) & (c.yy < b - 20); c.put(m, "#3c2430"); g = (((c.xx - x) / 8.) ** 2 + ((c.yy - b + 46) / 20.) ** 2 < 1) & m; c.put(g, "#6c3a34"); g = (((c.xx - x) / 5.) ** 2 + ((c.yy - b + 47) / 11.) ** 2 < 1) & m; c.put(g, "#b4642c")
        c.box(x - 2, b - 49, x + 2, b - 46, IRON[1]); c.ell(x, b - 43, 3, 3, ELC)
        [c.line(x - 8 + j * 3, b - 21 - (j % 2), x - 4 + j * 3, b - 22 + (j % 2), OCHRE[j % 3]) for j in range(5)]; eggy(c, x, b - 29, 7, sp); [c.line(x - 9 + j * 4, b - 21, x - 6 + j * 4, b - 23, OCHRE[(j + 1) % 3]) for j in range(5)]
        e = m & ~(np.abs((c.xx - x) / 9.8) ** 2.6 + np.abs((c.yy - b + 20) / 29.8) ** 3.4 < 1); c.put(e, "#a8dcec"); c.put(m & (c.xx > x - 8) & (c.xx < x - 6) & (c.yy > b - 44) & (c.yy < b - 27), "#ffffff"); c.box(x - 3, b - 54, x + 3, b - 51, ELC[2]); c.box(x - 3, b - 54, x + 3, b - 54, ELC[0])
    return c
hp("chocadora", chocadora(), 3, 1, light="a")
