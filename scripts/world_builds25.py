# ================================================================== rotas repaginadas: mata fechada, serra em camadas e as versões de cada região
# copa() planta folha por folha em cima de bolas de volume; pilar() empilha lajes com o topo coberto de mato.
_FOL = [((0, 0), (1, 0), (1, 1)), ((0, 0), (0, 1), (1, 1)), ((0, 0), (1, 0), (2, 1), (1, 1)), ((0, 0), (-1, 1), (0, 1)), ((0, 0), (1, -1), (1, 0), (2, 0)), ((0, 0), (0, 1), (-1, 1), (-1, 2))]
def copa(c, bolas, r, seed, dens=.34, lz=(-.50, -.74, .46), fundo=True, alt=None):
    """bolas: (x, y, raio x, raio y[, tom]). r: rampa de 6 tons, do claro ao contorno"""
    rr = random.Random(seed); ys = [b[1] - b[3] for b in bolas]; y0 = min(ys); y1 = max(b[1] + b[3] for b in bolas)
    for B in sorted(bolas, key=lambda b: b[1] + b[3] * .3):
        x, y, a, b = B[:4]; tom = B[4] if len(B) > 4 else 0
        m = ((c.xx - x) / (a * .90)) ** 2 + ((c.yy - y) / (b * .90)) ** 2 < 1
        if fundo: c.idx(m, np.where((c.yy - y) / b + (c.xx - x) / a * .4 > .1, 5, 4), r)
        L = []
        for _ in range(int(a * b * math.pi * dens)):
            g, e = rr.random() * 6.283, rr.random() ** .44; nx, ny = math.cos(g) * e, math.sin(g) * e; nz = math.sqrt(max(0, 1 - e * e)); v = nx * lz[0] + ny * lz[1] + nz * lz[2]
            L.append((nz + rr.random() * .5, x + nx * a, y + ny * b, v))
        L.sort()
        for _, X, Y, v in L:
            t = 2.55 - v * 3.3 + tom * 1.5 + (Y - y0) / max(1, y1 - y0) * 1.5 - .55 + rr.uniform(-.6, .6); t = int(max(0, min(4, round(t)))); f = rr.choice(_FOL); s = rr.choice((-1, 1)); X, Y = round(X), round(Y)
            for k, (i, j) in enumerate(f): c.dot(X + i * s, Y + j, r[min(5, t + (1 if k == len(f) - 1 else 0))])
            if t < 3 and rr.random() < .7: c.dot(X, Y, r[max(0, t - 1)])
    return c
def casca(c, pts, r, seed, musgo=None, fio=1.):
    """tronco: polígono com casca em fiapos, luz da esquerda e musgo do lado que apanha luz"""
    m = c.mask(pts); xs = np.where(m.any(0))[0]; lo = np.full(c.h, 1e9); hi = np.full(c.h, -1e9)
    for y in range(c.h):
        q = np.where(m[y])[0]
        if len(q): lo[y], hi[y] = q[0], q[-1]
    w = np.maximum(hi - lo, 1); u = ((c.xx - lo[:, None]) / w[:, None]) * 2 - 1; n = noise(c.h, c.w, 2.2, seed, 5.); n2 = noise(c.h, c.w, 6, seed + 2, 2.)
    l = 2.1 + u * 1.5 + (n - .5) * 3.4 * fio + (n2 - .5) * 1.4; c.idx(m, np.clip(np.round(l), 0, 5), r)
    if musgo is not None:
        k = m & (noise(c.h, c.w, 5, seed + 7, 1.6) - u * .22 > .66); c.idx(k, np.clip(np.round(1.7 + u * 1.2 + (n - .5) * 3), 0, 4), musgo)
    return m
def raizes(cx, base, w, h, rr, n=3, ab=1.):
    """contorno de tronco com raízes abertas embaixo e galhos em cima"""
    L = [(cx - w * .36, base - h), (cx - w * .40, base - h * .5), (cx - w * .46, base - h * .22)]; R = [(cx + w * .36, base - h), (cx + w * .38, base - h * .5), (cx + w * .48, base - h * .22)]
    return [(cx - w * .36, base - h), (cx - w * .42, base - h * .45), (cx - w * .55, base - h * .18), (cx - w * 1.0 * ab, base - 3), (cx - w * 1.12 * ab, base + 2), (cx - w * .66, base - 1), (cx - w * .34, base + 4), (cx - w * .10, base - 2), (cx + w * .18, base + 5), (cx + w * .42, base - 1), (cx + w * .84 * ab, base + 3), (cx + w * 1.06 * ab, base - 1), (cx + w * .60, base - h * .16), (cx + w * .44, base - h * .45), (cx + w * .36, base - h)]
TR_MATA = P("#a08a64", "#77664c", "#574a3c", "#3e3630", "#2a2628", "#15151c"); MUS = P("#b8c85c", "#8aa444", "#628038", "#456032", "#304630", "#182820")
def anciao(w, h, seed, r, tr=TR_MATA, mus=MUS, tw=40, cipo=True, cheia=1.):
    c = C(w + 16, h + 14); cx = c.w / 2; base = h + 4; rr = random.Random(seed); casca(c, raizes(cx, base, tw, h * .74, rr), tr, seed, mus)
    for s, dy, l in ((-1, .52, .30), (1, .46, .34), (-1, .66, .22)):   # galhos grossos
        y = base - h * dy; c2 = C(c.w, c.h); casca(c2, [(cx + s * tw * .2, y + 12), (cx + s * w * l, y - h * .12), (cx + s * w * l, y - h * .12 - 5), (cx + s * tw * .2, y - 6)], tr, seed + 5, mus); c2.ring(tr[5]); c.over(c2)
    c.ring(tr[5]); q = C(c.w, c.h); B = []
    for i in range(int(15 * cheia)):
        g = i / (15 * cheia) * 6.283 + rr.uniform(-.2, .2); e = .72 if i % 2 else .42; B.append((cx + math.cos(g) * w * .46 * e, h * .30 + math.sin(g) * h * .23 * e, w * rr.uniform(.15, .21), h * rr.uniform(.10, .135), rr.uniform(-.3, .3)))
    B += [(cx, h * .25, w * .26, h * .17), (cx - w * .36, h * .44, w * .13, h * .09, .5), (cx + w * .36, h * .46, w * .13, h * .085, .6)]
    copa(q, B, r, seed + 1)
    if cipo:
        for _ in range(9):
            x = cx + rr.uniform(-.40, .40) * w; y = h * rr.uniform(.44, .52); n = rr.randrange(14, 42)
            for k in range(n):
                if rr.random() < .8: q.dot(x + math.sin(k * .5) * .8, y + k, r[3 if k % 3 else 2]); 
                if k % 4 == 0: q.dot(x + rr.choice((-1, 1)), y + k, r[2])
    c.over(q); c.eshadow(cx + 4, base + 1, tw * 1.3, 8, 90); return c
def arvore(w, h, seed, r, tr=TR_MATA, mus=MUS, tw=12, n=8, alto=.60):
    c = C(w + 12, h + 10); cx = c.w / 2; base = h + 3; rr = random.Random(seed); casca(c, raizes(cx, base, tw, h * .6, rr, ab=.8), tr, seed, mus); c.ring(tr[5]); q = C(c.w, c.h); B = [(cx, h * .26, w * .27, h * .18)]
    for i in range(n): g = i / n * 6.283 + rr.uniform(-.25, .25); B.append((cx + math.cos(g) * w * .29, h * alto * .58 + math.sin(g) * h * alto * .30, w * rr.uniform(.17, .23), h * rr.uniform(.11, .15), rr.uniform(-.3, .4)))
    copa(q, B, r, seed + 1); c.over(q); c.eshadow(cx + 3, base + 1, w * .36, 6, 85); return c
def moita(w, h, seed, r, flor=None):
    c = C(w + 10, h + 10); cx = c.w / 2; base = h + 4; rr = random.Random(seed); n = max(3, w // 15); B = [(cx, base - h * .52, w * .30, h * .44)]
    for i in range(n): u = (i + .5) / n * 2 - 1; B.append((cx + u * w * .36, base - h * (.34 + .16 * (1 - u * u)) + rr.uniform(-2, 2), w * rr.uniform(.15, .22), h * rr.uniform(.26, .34), rr.uniform(-.3, .3)))
    copa(c, B, r, seed, .36)
    if flor:
        for _ in range(w // 4): x, y = cx + rr.uniform(-.42, .42) * w, base - h * rr.uniform(.12, .9); m = c.a[min(c.h - 1, max(0, int(y))), min(c.w - 1, max(0, int(x))), 3]; m and (c.dot(x, y, flor[0]), c.dot(x + 1, y, flor[1]), c.dot(x, y + 1, flor[1]))
    c.a[int(base) + 1:] = 0; c.eshadow(cx + 2, base, w * .46, 5, 85); return c
def samamb(w, h, seed, r):
    c = C(w + 8, h + 8); cx = c.w / 2; base = h + 3; rr = random.Random(seed); F = []
    for i in range(11): F.append((rr.uniform(-1, 1), rr.uniform(.7, 1)))
    for a, l in sorted(F, key=lambda t: abs(t[0]), reverse=True):
        for k in range(int(h * l)):
            t = k / (h * l); x = cx + a * w * .5 * t ** .8; y = base - h * l * (t * 1.5 - t * t * .75) * (1 - abs(a) * .25); q = max(0, (1 - t) * 3.2 * min(1, t * 5)); tn = 1 if t > .55 else 2 if t > .25 else 3; tn += a > .3
            c.box(x - q, y, x + q, y, r[min(4, tn)]); c.dot(x, y, r[max(0, tn - 1)])
            if k % 3 == 0: c.dot(x - q, y - 1, r[max(0, tn - 1)])
    c.ring(r[5]); c.eshadow(cx + 1, base, w * .4, 4, 80); return c
def tufo(w, h, seed, r, n=12, flor=None):
    c = C(w + 8, h + 8); base = h + 3; rr = random.Random(seed)
    for i in range(n):
        x = 4 + rr.random() * w; l = h * rr.uniform(.5, 1); b = rr.uniform(-.35, .35)
        for k in range(int(l)):
            t = k / l; X = x + b * l * t * t; c.dot(X, base - k, r[3 if t < .25 else 2 if t < .6 else 1 if t < .9 else 0])
            if t < .5: c.dot(X + 1, base - k, r[4])
        if flor and rr.random() < .6: c.dot(x + b * l, base - l, flor[0]); c.dot(x + b * l + 1, base - l, flor[1]); c.dot(x + b * l, base - l + 1, flor[1]); c.dot(x + b * l - 1, base - l, flor[1])
    return c
def florzinhas(seed, cor, r=MUS, n=9, w=40, h=22):
    c = C(w, h); rr = random.Random(seed)
    for _ in range(n):
        x, y = rr.randrange(3, w - 4), rr.randrange(4, h - 4); c.dot(x, y + 2, r[3]); c.dot(x, y + 3, r[3]); c.dot(x - 1, y + 3, r[1]); c.dot(x + 1, y + 2, r[2]); k = rr.random()
        for i, j in ((0, -1), (-1, 0), (1, 0), (0, 1)): c.dot(x + i, y + j, cor[0] if (i, j) != (0, 1) else cor[1])
        c.dot(x, y, cor[2])
    return c
def _pedra(seed, cel=(11, 8)):
    """índices de rocha: blocos arredondados, luz em cima e fresta escura"""
    def f(xx, yy, h, w):
        rr = np.random.default_rng(seed); gx, gy = int(w / cel[0]) + 4, int(h / cel[1]) + 4; P_ = np.array([((i + .5 + rr.uniform(-.32, .32) + (j % 2) * .5 - 1.5) * cel[0], (j + .5 + rr.uniform(-.28, .28) - 1.5) * cel[1]) for j in range(gy) for i in range(gx)]); T_ = rr.uniform(-.45, .45, len(P_))
        d = np.stack([((xx - px) / cel[0]) ** 2 + ((yy - py) / cel[1]) ** 2 for px, py in P_]); i = d.argmin(0); s = np.sort(np.sqrt(d), 0); e = s[1] - s[0]; vx = (xx - P_[i, 0]) / cel[0]; vy = (yy - P_[i, 1]) / cel[1]
        return 1.9 + T_[i] + vx * 1.1 + vy * 2.3 + np.where(e < .13, 1.7, 0)
    return f
def pilar(w, hs, seed, rc, rt, rs=None, topo=None, cel=(10, 17), falha=.12):
    """lajes tortas empilhadas: hs = altura de cada uma, de baixo para cima. rc rocha, rt mato do topo"""
    H = sum(hs); c = C(w + 34, H + w * .34 + 20); cx0 = c.w / 2; base = c.h - 8 - w * .11; rr = random.Random(seed); tex = _pedra(seed, cel)(c.xx, c.yy, c.h, c.w); n = noise(c.h, c.w, 2.6, seed); n2 = noise(c.h, c.w, 7, seed + 1); y = base; W_ = w; cx = cx0
    c.eshadow(cx0 + 6, base + 3, w * .56, w * .17, 95)
    for i, hh in enumerate(hs):
        a = W_ / 2; b = a * .30; top = y - hh; per = [rr.uniform(-1, 1) for _ in range(6)]; ond = lambda g: 1 + .085 * np.sin(g * 2 + per[0] * 3) + .07 * np.sin(g * 3 + per[1] * 3) + .05 * np.sin(g * 5 + per[2] * 3) + .035 * np.sin(g * 9 + per[3] * 3)
        barr = np.clip((c.yy - top) / hh, 0, 1); cint = 1 - .07 * np.sin(barr * 3.1) - .10 * np.clip(barr - .7, 0, 1) * 3.3 + (n2 - .5) * .10   # cintura e base roída
        u = (c.xx - cx) / a; g = np.arctan2((c.yy - top) / b, u); eT = np.hypot(u, (c.yy - top) / b) < ond(g); us = u / cint; yb = np.maximum(0, c.yy - y) / b; gg = np.arctan2(np.maximum(.01, yb), us); lim = np.where(c.yy > y, ond(gg), np.where(us < 0, ond(np.pi), ond(0.)))
        lado = (np.hypot(us, yb) < lim) & (c.yy >= top) & ~eT; be = np.sqrt(np.clip(1 - u * u, 0, 1)) * b; prof = np.clip((c.yy - top - be) / hh, 0, 1)
        l = tex + us * 1.35 + prof * 1.1 + (n - .5) * 1.5 - .55 + np.where(prof > .80, 1.1, 0) + np.where(prof < .10, .9, 0); c.idx(lado, np.clip(np.round(l), 0, 5), rc)
        q = C(c.w, c.h); q.a[lado | eT] = (1, 1, 1, 255); ring = nd.binary_dilation(q.a[..., 3] > 0) & ~(q.a[..., 3] > 0); c.put(ring & (c.yy > top), rc[5])
        lt = 1.55 + u * .8 + (n - .5) * 3.2 + (n2 - .5) * 1.6; seca = n2 > 1 - falha; c.idx(eT, np.clip(np.round(lt), 0, 4), rt); c.idx(eT & seca, np.clip(np.round(lt), 0, 3), rc); c.put(ring & (c.yy <= top), rt[5])
        m2 = eT.copy(); frente = m2 & ~np.roll(m2, -1, 0); ys, xs = np.where(frente & (c.yy > top))
        for X, Y in zip(xs, ys):   # o mato do topo pende na beirada
            k = int(rr.random() ** 2.2 * 8)
            for j in range(k): c.dot(X, Y + 1 + j, rt[min(5, (1 if j < 1 else 2 if j < k - 1 else 4) + ((X - cx) / a > .35))])
            if k < 3: c.dot(X, Y + 1 + k, rc[5])
        W2 = W_ * rr.uniform(.60, .86); cx += rr.uniform(-.5, .5) * (W_ - W2) * .9; y = top + b * .25; W_ = W2
    return c
def pedrona(w, h, seed, rc, rt): return pilar(w, [h], seed, rc, rt, cel=(11, 12), falha=.2)
def tronco(w, seed, tr=TR_MATA, mus=MUS):
    c = C(w + 10, 36); casca(c, [(6, 15), (w * .5, 11), (w, 14), (w + 2, 27), (w * .5, 29), (6, 28)], [tr[k] for k in (0, 1, 2, 3, 4, 5)], seed, mus, .8); l = 1 + (c.yy - 20) / 7. ; c.ell(8, 21, 5, 7, [tr[0], tr[0], tr[1], tr[2], tr[3], tr[5]]); c.ell(8, 21, 2.6, 3.8, [tr[2], tr[2], tr[1], tr[1], tr[3], tr[5]]); rr = random.Random(seed)
    for _ in range(w // 3): x = rr.uniform(8, w); y = 12 + rr.random() * 4; c.dot(x, y, mus[0]); c.dot(x + 1, y + 1, mus[2])
    c.ring(tr[5]); c.eshadow(w * .5 + 4, 29, w * .52, 4, 90); return c
def toconovo(seed, tr=TR_MATA, mus=MUS):
    c = C(56, 44); casca(c, raizes(28, 37, 20, 22, random.Random(seed), ab=.95), tr, seed, mus); c.ell(28, 16, 10, 5, [tr[0], tr[0], tr[0], tr[1], tr[2], tr[5]])
    for k in (7, 4): q = ((c.xx - 28) / k) ** 2 + ((c.yy - 16) / (k * .5)) ** 2; c.put((q < 1) & (q > .62), tr[2])
    c.ring(tr[5]); c.eshadow(30, 38, 22, 5, 90); return c
def pinho(w, h, seed, r, tr=TR_MATA, neve=None):
    c = C(w + 12, h + 10); cx = c.w / 2; base = h + 4; rr = random.Random(seed); casca(c, [(cx - 3, base - h * .9), (cx - 5, base), (cx + 5, base), (cx + 3, base - h * .9)], tr, seed); c.ring(tr[5]); q = C(c.w, c.h); n = int(h / 9)
    for i in range(n):
        t = i / (n - 1); y = base - h + 6 + t * h * .80; hw = w * .5 * (.12 + .88 * t) * rr.uniform(.82, 1.08); B = []
        for s in (-1, 1): B += [(cx + s * hw * .55, y + hw * .16, hw * .50, 5.5 + t * 2.5, .25 if s > 0 else -.2), (cx + s * hw * .86, y + hw * .30, hw * .22, 4, .5 if s > 0 else 0)]
        B.append((cx, y, hw * .5, 6.5)); copa(q, B, r, seed + i, .46)
        if neve: 
            for _ in range(int(hw * 1.5)): X = cx + rr.uniform(-1, .7) * hw; Y = y - 3 + abs(X - cx) * .30 + rr.uniform(-1, 1); q.box(X, Y, X + rr.choice((1, 2, 3)), Y, neve[0 if X < cx else 1]); q.dot(X + 1, Y + 1, neve[2])
    c.over(q); c.eshadow(cx + 3, base + 1, w * .36, 6, 85); return c
def palmona(h, seed, r, tr):
    w = 120; c = C(w, h + 12); cx = w / 2 - 6; base = h + 6; rr = random.Random(seed)
    for k in range(int(h * .74)): t = k / (h * .74); x = cx + math.sin(t * 1.5) * 14 - 2; ww = 6 - t * 2.5 + (3 * (1 - t * 8) if t < .12 else 0); c.box(x - ww / 2, base - k, x + ww / 2, base - k, tr[3 if k % 6 == 0 else 2]); c.dot(x - ww / 2, base - k, tr[1]); c.dot(x - ww / 2 + 1, base - k, tr[1 if k % 6 else 2]); c.dot(x + ww / 2, base - k, tr[4])
    X0, Y0 = cx + 12, base - h * .74; q = C(c.w, c.h)
    for i, a in enumerate((-2.9, -2.5, -.25, -.6, -2.1, -1.0, -1.57, 3.05, .1, -2.75, -.42)):
        L = rr.uniform(38, 50); px, py = X0, Y0
        for k in range(int(L)):
            t = k / L; x = X0 + math.cos(a) * L * t; y = Y0 + math.sin(a) * L * .7 * t + 26 * t * t; fr = 9 * math.sin(min(1, t * 1.15) * 3.0) ** .7 + 1; tn = 1 if math.cos(a) < 0 else 2
            for j in range(int(fr)): q.dot(x - j * .2, y + j, r[min(4, tn + (j > fr * .5) + (k % 3 == 0))])
            q.dot(x, y - 1, r[max(0, tn - 1)]); q.dot(x, y, r[tn])
    q.ring(r[5]); c.over(q); c.box(X0 - 4, Y0 - 1, X0 - 1, Y0 + 3, tr[2]); c.box(X0 + 1, Y0 + 1, X0 + 4, Y0 + 5, tr[3]); c.eshadow(cx + 5, base + 1, 26, 5, 85); return c
def baoba(w, h, seed, r, tr):
    c = C(w + 10, h + 12); cx = c.w / 2; base = h + 5; rr = random.Random(seed); casca(c, [(cx - w * .10, base - h * .62), (cx - w * .17, base - h * .3), (cx - w * .22, base), (cx + w * .22, base), (cx + w * .17, base - h * .3), (cx + w * .12, base - h * .62)], tr, seed); q = C(c.w, c.h); P_ = []
    for a in (-1.25, -.72, -.25, .2, .66, 1.2): x, y = cx + math.sin(a) * w * .42, base - h * (.66 + .24 * math.cos(a)); casca(q, [(cx + a * 6 - 4, base - h * .56), (x - 1, y), (x + 2, y), (cx + a * 6 + 5, base - h * .56)], tr, seed + 3); P_.append((x, y - 2, w * .15, h * .075, rr.uniform(-.2, .2)))
    q.ring(tr[5]); c.over(q); c.ring(tr[5]); copa(c, P_, r, seed); c.eshadow(cx + 4, base + 1, w * .32, 6, 90); return c
def queimada(w, h, seed, tr, br=None):
    c = C(w + 14, h + 12); cx = c.w / 2; base = h + 6; rr = random.Random(seed); S_ = []
    def g(x, y, a, l, t, d):
        X, Y = x + math.cos(a) * l, y - math.sin(a) * l; S_.append([(x - t / 2, y), (X - t * .33, Y), (X + t * .33, Y), (x + t / 2, y)])
        if d: [g(X, Y, a + s * rr.uniform(.25, .85), l * rr.uniform(.6, .78), t * .62, d - 1) for s in ((-1, 1) if rr.random() < .8 else (rr.choice((-1, 1)),))]
    casca(c, raizes(cx, base, w * .17, h * .34, rr, ab=1.2), tr, seed); g(cx, base - h * .32, 1.57, h * .2, w * .15, 4)
    for q in S_: casca(c, q, tr, seed + 1)
    lb, k = nd.label(c.a[..., 3] > 0, np.ones((3, 3))); c.a[lb != (np.bincount(lb.ravel())[1:].argmax() + 1)] = 0   # sem galho solto
    if br is not None: k = (c.a[..., 3] > 200) & (noise(c.h, c.w, 2.4, seed + 4, 3.) > .80); c.put(k, br[1]); c.put(k & np.roll(k, 1, 0) & np.roll(k, -1, 0), br[0])
    c.ring(tr[5]); c.eshadow(cx + 3, base + 1, w * .3, 5, 85); return c

# ---------- rampas
V_MATA = P("#c4d466", "#8fae44", "#5f8a3c", "#3c6636", "#274634", "#101f1e"); V_FUNDA = P("#8cb45c", "#5f8f48", "#3f6e42", "#2b5140", "#1d3a38", "#0c1a1f"); V_OURO = P("#fff08c", "#e8c84c", "#c09a38", "#8a7430", "#54522c", "#22261c"); V_RUST = P("#ffc070", "#e08a3c", "#b0602e", "#7c4228", "#4c2e28", "#20161c"); V_AZUL = P("#a8dcb0", "#68b494", "#40887c", "#2c6268", "#1e4250", "#0d1e2c")
V_ROSA = P("#fff0f8", "#ffc8e0", "#f09cc4", "#c06c9c", "#7c4878", "#2c1c3c"); V_LILAS = P("#f8f0ff", "#dcc4f8", "#b494e0", "#8468b8", "#54448a", "#221c44"); V_SECA = P("#f0e09c", "#d0b868", "#a88c4c", "#7c6640", "#524638", "#241f22"); V_MAR = P("#d0ee90", "#90cc68", "#58a060", "#387860", "#285456", "#102630"); V_NEON = P("#e8fff8", "#8cf4e0", "#40c8cc", "#2888a8", "#204c80", "#0c1838"); V_NEVE = P("#a8c8c4", "#6c9a9c", "#487680", "#345868", "#263e54", "#101c30")
T_CLARO = P("#f0e4cc", "#ccb898", "#a08c78", "#74665e", "#4c444a", "#201e28"); T_QUEIMA = P("#84726c", "#5a4c4c", "#40363a", "#2c262e", "#1c1a24", "#0c0b12"); T_ROXO = P("#d8c8dc", "#a894b4", "#7c6a90", "#584a6e", "#3a3150", "#1a162c"); BRASA = P("#ffe08c", "#ff8434")
R_SERRA = P("#d8d0bc", "#aaa18f", "#7d766c", "#56524e", "#383639", "#18181e"); M_SERRA = P("#d0c060", "#a09a48", "#747640", "#52583a", "#383e34", "#181c1e"); R_MUSGO = P("#b0aa8c", "#868268", "#625f50", "#45443e", "#2e2f30", "#141619")
R_MAR = P("#fff6dc", "#e8d4ac", "#c0a888", "#8f7c70", "#625560", "#2a2636"); R_AEL = P("#f6e8fa", "#d0b8e0", "#a088bc", "#705e94", "#4a3f6c", "#1e1934"); M_AEL = P("#dcf0b0", "#a8d08c", "#78a880", "#567e78", "#3c566a", "#1a2438"); R_LET = P("#ffe4ac", "#f0b878", "#cc8854", "#985e44", "#643e3c", "#2c1a22"); M_LET = P("#fff0c0", "#ecd094", "#cca874", "#a08058", "#705844", "#2c1e22"); R_TYP = P("#a88c80", "#746058", "#50434a", "#383038", "#25212c", "#0e0c14"); M_TYP = P("#c0a890", "#8c7a6c", "#665a54", "#484046", "#302c36", "#121018"); R_FRO = P("#d4e0f0", "#a0b0d0", "#7484ac", "#505e88", "#363f64", "#151a32")
# ---------- mata
for i, (w, h, t) in enumerate(((236, 262, 44), (208, 236, 38), (252, 244, 50))): reg(f"anc{i}", anciao(w, h, 300 + i, (V_MATA, V_FUNDA, V_MATA)[i], tw=t), 3, 2)
for i, (w, h, r) in enumerate(((104, 128, V_MATA), (96, 140, V_FUNDA), (116, 132, V_FUNDA), (92, 116, V_OURO), (100, 124, V_RUST))): reg(f"mat{i}", arvore(w, h, 320 + i, r), 2, 1)
for i, (w, h, r, f) in enumerate(((52, 36, V_MATA, None), (74, 46, V_FUNDA, None), (44, 30, V_FUNDA, None), (68, 48, V_OURO, None), (50, 36, V_RUST, None), (60, 38, V_MATA, ("#ffffff", "#b8d4f4")))): reg(f"moi{i}", moita(w, h, 340 + i, r, f), 2, 1)
for i, r in enumerate((V_FUNDA, V_MATA)): reg(f"sam{i}", samamb(44 - i * 8, 28 - i * 5, 360 + i, r), 1, 1)
for i, (r, f) in enumerate(((V_MATA, None), (V_FUNDA, None), (V_MATA, ("#ffffff", "#a8c4f0")), (V_SECA, None), (V_SECA, None))): reg(f"tuf{i}", tufo(26, (18, 22, 20, 17, 23)[i], 370 + i, r, (13, 15, 13, 14, 17)[i], f), 1, 1)
for i, k in enumerate((("#ffffff", "#c4d4f0", "#ffd45c"), ("#7cb0ff", "#4470d8", "#fff4b8"), ("#c49cff", "#7c54cc", "#ffe88c"), ("#ff9468", "#cc4c40", "#ffe08c"), ("#ffd0e4", "#ec84b4", "#fff4b8"))): reg(f"flz{i}", florzinhas(380 + i, k), 1, 1, 4, 21, flat=1)
reg("trom0", tronco(70, 390), 3, 1); reg("tocom", toconovo(392), 2, 1)
# ---------- rochas em camadas, uma cor por região
for k, rc, rt in (("s", R_SERRA, M_SERRA), ("m", R_MUSGO, MUS), ("n", R_MAR, V_MAR), ("a", R_AEL, M_AEL), ("l", R_LET, M_LET), ("t", R_TYP, M_TYP), ("f", R_FRO, SNOW)):
    reg(f"pil{k}0", pilar(78, [17, 21, 13, 16], 400, rc, rt), 3, 1); reg(f"pil{k}1", pilar(100, [20, 26, 16, 22, 15, 18], 402, rc, rt), 4, 1); reg(f"pil{k}2", pilar(122, [19, 24, 15], 404, rc, rt), 4, 2); reg(f"ped{k}0", pedrona(34, 13, 406, rc, rt), 1, 1); reg(f"ped{k}1", pedrona(54, 22, 408, rc, rt), 2, 1)
for i, (w, h, r, nv) in enumerate(((54, 132, V_FUNDA, None), (46, 108, V_MATA, None), (60, 146, V_AZUL, None), (54, 132, V_NEVE, SNOW), (62, 150, V_NEVE, SNOW))): reg(f"pin{i}", pinho(w, h, 420 + i, r, neve=nv), 1, 1)
# ---------- só de uma região
for i, (w, h, r) in enumerate(((110, 132, V_ROSA), (96, 120, V_LILAS))): reg(f"cer{i}", arvore(w, h, 430 + i, r, T_ROXO, None, 12), 2, 1)
reg("ancc", anciao(226, 236, 434, V_ROSA, T_ROXO, None, 40, False), 3, 2)
for i, h in enumerate((126, 148)): reg(f"plm{i}", palmona(h, 436 + i, V_MAR, T_CLARO), 1, 1)
reg("matm", arvore(108, 118, 438, V_MAR, T_CLARO), 2, 1); reg("moim0", moita(56, 34, 439, V_MAR, ("#ffffff", "#ffb4d0")), 2, 1); reg("moim1", moita(40, 26, 440, V_MAR), 1, 1)
for i, (w, h) in enumerate(((128, 132), (104, 112))): reg(f"bao{i}", baoba(w, h, 442 + i, V_SECA, R_LET), 2, 1)
reg("moil", moita(46, 28, 444, V_SECA), 2, 1)
for i, (w, h) in enumerate(((92, 124), (72, 100))): reg(f"que{i}", queimada(w, h, 446 + i, T_QUEIMA, BRASA), 1, 1)
for i, (w, h) in enumerate(((88, 118), (70, 96))): reg(f"sec{i}", queimada(w, h, 449 + i, TR_MATA), 1, 1)
for i, (w, h) in enumerate(((96, 120), (78, 98))): reg(f"nea{i}", arvore(w, h, 452 + i, V_NEON, T_QUEIMA, None, 9), 2, 1)
reg("nemo", moita(50, 30, 455, V_NEON), 2, 1); reg("moif", moita(48, 30, 456, V_NEVE), 2, 1); reg("moia", moita(54, 34, 457, V_ROSA), 2, 1)
