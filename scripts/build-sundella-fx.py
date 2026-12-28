"""Animações da Sundella, quadro a quadro, em pixel art.

Gera assets/fx/contempt-{g,p}.png e assets/fx/escape-{g,p}.png (PC e celular): quadros lado a lado em 2 linhas,
a de cima fica atrás do Pokémon e a de baixo na frente.
contempt (30): fita de creme enrola 0-7 · endurece em cristal de açúcar 8-12 · racha 13-15 · estilhaça com os escudos 16-29
escape (40): a cereja de cristal se forma 0-8 e afunda na poça 9-15 · na chegada do próximo, sobe e estoura 16-22 · fitas e estrelas 23-39
Só a paleta abaixo, sem transparência parcial; o cristal deixa ver o Pokémon por pontilhado.
Uso: python3 scripts/build-sundella-fx.py
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
NM = "K p0 p1 p2 p3 W y0 y1 y2 b0 b1 b2 g1 g2 r0 r1 r2 s0 s1 a0 a1 a2 u".split()
HX = "3d1030 a02a62 e85a94 ff9fc4 ffd6e6 ffffff c98a2c f7cc62 ffefb4 2f78ba 7cc4f0 c8ecff 86c98c d2f2c4 7a0c24 cf1f40 ff6a78 1f5a44 4fa070 a8500c f0922c ffd08a 6a2350".split()
PAL = [(0, 0, 0, 0)] + [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in HX]
I = {n: i + 1 for i, n in enumerate(NM)}
K, W = I["K"], I["W"]
CW, CH, CX, PE = 140, 136, 70, 122          # célula do PC, centro e linha dos pés
TAM = {"g": 1.0, "p": .62}


class Q:
    def __init__(s, w, h):
        s.w, s.h, s.a = w, h, np.zeros((h, w), np.uint8)
        s.Y, s.X = np.mgrid[0:h, 0:w].astype(float)

    def p(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = c

    def disc(s, x, y, r, c): s.a[(s.X - x) ** 2 + (s.Y - y) ** 2 <= r * r + .3] = c

    def borda(s, m, c=K):
        g = np.zeros_like(m); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
        s.a[g & ~m] = c

    def poli(s, pts):
        im = Image.new("1", (s.w, s.h)); ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pts], fill=1)
        return np.array(im)

    def traco(s, pts, c):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0))))
            for i in range(n + 1): s.p(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c)


def brilho(q, x, y, r, c=I["y2"], v=False):
    """estrela de quatro pontas, fina"""
    for d in range(-r, r + 1):
        q.p(x + d, y, c); q.p(x, y + d, c)
    for a, b in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
        if r > 2: q.p(x + a, y + b, c)
    q.p(x, y, W)
    if v: q.p(x + 1, y, W); q.p(x - 1, y, W); q.p(x, y - 1, W); q.p(x, y + 1, W)


# listras da fita de creme, de cima para baixo: luz, rosa, creme, azul, sombra
CREME = (["W", "p3", "p2", "p2", "y2", "y1", "b2", "b1", "p1"], ["p1", "p1", "p0", "p0", "y0", "y0", "b0", "b0", "u"])
FORCA = (["W", "a2", "a2", "a1", "a1", "a1", "a0"], ["a0", "a0", "a0", "r0", "r0", "u", "u"])
MENTE = (["W", "b2", "b2", "b1", "b1", "b1", "b0"], ["b0", "b0", "b0", "b0", "u", "u", "u"])


def fita(qs, e, u0, u1, voltas, h, fase, raio, gros, cores=CREME, cx=CX, pe=PE):
    """hélice em volta do Pokémon; a metade de trás vai na camada de trás, com as cores de sombra"""
    n = int(h * e * voltas * 9) + 400
    for frente in (0, 1):
        q = qs[frente]; M = np.zeros(q.a.shape, bool); L = []; C = [I[c] for c in cores[0 if frente else 1]]
        for i in range(n):
            u = u0 + (u1 - u0) * i / (n - 1); a = u * voltas * 2 * math.pi + fase
            if (math.sin(a) >= 0) != bool(frente): continue
            r = raio(u) * e; x = cx * e + math.cos(a) * r; y = (pe - 6 - u * h) * e + math.sin(a) * r * .27
            pt = min(1, (u - u0) * 7, (u1 - u) * 5)
            k = gros * e * max(0, pt) * (.42 + .58 * abs(math.sin(a)))
            if k < .5: continue
            m = max(1, int(round(k * 2)))
            for j in range(m + 1):
                yy, xx = int(round(y - k + j)), int(round(x))
                if 0 <= yy < q.h and 0 <= xx < q.w:
                    M[yy, xx] = True; L.append((yy, xx, C[min(len(C) - 1, int(j / (m + 1) * len(C)))]))
        q.borda(M)
        for yy, xx, c in L: q.a[yy, xx] = c


def poca(q, e, r, i, cx=CX, pe=PE):
    """poça de creme no chão, com anéis girando"""
    if r < 2: return
    rx, ry = r * e, max(1.5, r * .27 * e); d = np.hypot((q.X - cx * e) / rx, (q.Y - pe * e) / ry); a = np.arctan2((q.Y - pe * e) / ry, (q.X - cx * e) / rx)
    ond = 1 + .06 * np.sin(a * 7 + i * .5)
    m = d <= ond; q.borda(m); q.a[m] = I["p1"]; q.a[d < .9 * ond] = I["p2"]
    esp = np.sin(a + d * 7 - i * .7)
    q.a[(d < .84) & (esp > .15)] = I["p3"]; q.a[(d < .84) & (esp > .72)] = W; q.a[(d < .8) & (esp < -.8)] = I["b1"]; q.a[(d < .8) & (esp < -.5) & (esp > -.8)] = I["y1"]


def cristal_pts(e):
    P = [(-13, -92), (10, -95), (28, -80), (39, -52), (36, -22), (20, -3), (-16, -2), (-35, -19), (-40, -50), (-31, -78)]
    return [((CX + x) * e, (PE + 2 + y) * e) for x, y in P]


def cristal(q, e, sobe, luz=None, macico=False):
    """casca de açúcar facetada até a altura `sobe` (0-1); devolve a máscara"""
    P = cristal_pts(e); m = q.poli(P); corte = (PE + 2 - 97 * sobe) * e + 2.2 * e * np.sin(q.X * .5) * (sobe < 1)
    m &= q.Y >= corte
    if not m.any(): return m
    q.borda(m)
    xad = (q.X + q.Y) % 2 == 0
    cx, cy = (CX - 3) * e, (PE - 46) * e
    an = (np.degrees(np.arctan2(q.Y - cy, q.X - cx)) + 360) % 360; fac = (an // 36).astype(int); d = np.hypot((q.X - cx) / 40, (q.Y - cy) / 48) / e
    miolo = d < .52
    corf = np.array([I[c] for c in ("p2", "p1", "p0", "p1", "b1", "b2", "p3", "b2", "p3", "p2")])[fac % 10]
    bd = m & ~miolo
    q.a[bd & xad] = corf[bd & xad]
    cheio = m & (d > .9); q.a[cheio] = corf[cheio]
    pon = m & miolo & (q.X % 4 == 0) & ((q.Y + (q.X // 4 % 2) * 2) % 4 == 0); q.a[pon] = I["p3"]
    if macico:
        q.a[bd] = corf[bd]; q.a[m & miolo] = I["p3"]; q.a[m & miolo & ((q.X + q.Y * .7) % (17 * e) < 5 * e)] = W; q.a[m & miolo & ((q.X + q.Y * .7) % (17 * e) > 12 * e)] = I["b2"]
    # arestas: do miolo para cada vértice e o contorno do miolo
    dentro = [(cx + (x - cx) * .52, cy + (y - cy) * .52) for x, y in P]
    T = Q(q.w, q.h); T.traco(dentro + dentro[:1], I["p3"])
    for (x, y), (z, w) in zip(P, dentro): T.traco([(x, y), (z, w)], W)
    t = (T.a > 0) & m; q.a[t] = T.a[t]
    if sobe < 1:                                      # frente de creme ainda mole
        f = m & (q.Y < corte + 5 * e); q.a[f] = I["p2"]; q.a[m & (q.Y < corte + 3 * e)] = I["p3"]; q.a[m & (q.Y < corte + 1.4 * e)] = W
    if luz is not None:
        s = m & (abs(q.X + q.Y * .6 - luz * e) < 5 * e); q.a[s & (xad | (d > .8))] = W
    return m


SEM = [(-22, -80), (6, -84), (24, -66), (-2, -62), (-30, -56), (33, -42), (12, -44), (-14, -38), (-36, -30), (30, -20), (6, -22), (-18, -14), (16, -6), (-4, -4)]


def escudo(T, cor, e):
    """escudo de 22x26 com brasão; T é a tela, desenha no centro"""
    a, b, c = (I[x] for x in cor); w, h = T.w, T.h; x0, y0 = w / 2, h / 2; k = e
    P = [(0, -13), (10, -9), (10, 1), (6, 8), (0, 13), (-6, 8), (-10, 1), (-10, -9)]
    m = T.poli([(x0 + x * k, y0 + y * k) for x, y in P]); T.borda(m); T.a[m] = a
    m2 = T.poli([(x0 + x * k * .76, y0 + y * k * .76) for x, y in P]); T.a[m2] = b; T.a[m2 & (T.X < x0)] = c
    T.a[m2 & (abs(T.X - x0) < 1.2 * k)] = W; T.a[m2 & (abs(T.Y - y0 + 2 * k) < 1.2 * k)] = W


def cola(q, S, x, y, ang=0., mask=None, esc=1.):
    """carimba a tela S (centro em x,y) girada"""
    h, w = S.a.shape; c, s = math.cos(-ang), math.sin(-ang); R = int(math.hypot(w, h) / 2) + 1
    for yy in range(max(0, int(y) - R), min(q.h, int(y) + R + 1)):
        for xx in range(max(0, int(x) - R), min(q.w, int(x) + R + 1)):
            dx, dy = (xx - x) / esc, (yy - y) / esc; u, v = int(round(dx * c - dy * s + w / 2)), int(round(dx * s + dy * c + h / 2))
            if 0 <= u < w and 0 <= v < h and S.a[v, u] and (mask is None or mask[v, u]): q.a[yy, xx] = S.a[v, u]


def contempt(i, e):
    w, h = round(CW * e), round(CH * e); qs = [Q(w, h), Q(w, h)]; f = qs[1]; rnd = random.Random(5)
    raio = lambda u: 45 - 15 * u
    if i < 8:
        t = (i + 1) / 8; poca(qs[0], e, 8 + 30 * min(1, t * 1.6), i)
        fita(qs, e, max(0, t - .95) * .5, t, 2.3, 84, i * .62, raio, 7.5)
        for k in range(5):
            a = i * .9 + k * 1.3; brilho(f, (CX + math.cos(a) * 44) * e, (PE - 12 - ((i * 9 + k * 19) % 84)) * e, 1 + k % 2)
        return qs
    if i < 13:
        s = (i - 7) / 4; poca(qs[0], e, 38, i)
        if i < 11: fita(qs, e, .1 + .22 * (i - 8), 1, 2.3, 84, 8 * .62 + (i - 8) * .5, raio, 7.5 - (i - 8))
        cristal(f, e, min(1, s), None if i < 11 else (40 + (i - 11) * 62) + PE * .35)
        if i >= 11:
            for x, y, r in ((-30, -78, 4), (30, -56, 3)): brilho(f, (CX + x) * e, (PE + y) * e, max(1, round(r * e)), W)
        return qs
    # rachaduras, depois cada caco da casca voa sozinho
    if i < 16:
        n = i - 12; tr = (0, -1, 1)[n - 1]
        poca(qs[0], e, 38, i); m = cristal(f, e, 1)
        d = np.stack([np.hypot(f.X - (CX + x) * e, f.Y - (PE + 2 + y) * e) for x, y in SEM]); o = np.sort(d, 0); veio = m & (o[1] - o[0] < 1.5)
        dist = np.hypot(f.X - (CX + 8) * e, f.Y - (PE - 56) * e); v = veio & (dist < (18, 40, 90)[n - 1] * e); f.a[v] = K
        l = np.roll(v, 1, 1) & m & ~v; f.a[l] = W
        for q in qs: q.a = np.roll(q.a, tr, 1)
        return qs
    t = i - 16
    if t < 5: poca(qs[0], e, 38 - t * 7, i)
    B = Q(w, h); m = cristal(B, e, 1, None, True)
    d = np.stack([np.hypot(B.X - (CX + x) * e, B.Y - (PE + 2 + y) * e) for x, y in SEM]); dono = d.argmin(0)
    if t == 0:                                        # clarão em estrela
        for k in range(16):
            a = k / 16 * 2 * math.pi + .1; L = (62 if k % 2 == 0 else 44) * e; x0, y0 = CX * e, (PE - 48) * e
            P = [(x0 + math.cos(a) * L, y0 + math.sin(a) * L), (x0 + math.cos(a + .13) * 16 * e, y0 + math.sin(a + .13) * 16 * e), (x0 + math.cos(a - .13) * 16 * e, y0 + math.sin(a - .13) * 16 * e)]
            pm = f.poli(P); f.a[pm] = W if k % 2 == 0 else I["p3"]
    for j, (sx, sy) in enumerate(SEM):
        c = (dono == j) & m; ys, xs = np.nonzero(c)
        if len(xs) == 0: continue
        px, py = xs.mean(), ys.mean(); tam = max(xs.max() - xs.min(), ys.max() - ys.min()) + 5; S = Q(tam, tam)
        for y, x in zip(ys, xs):
            v = B.a[y, x]; S.a[int(np.clip(y - py + tam / 2, 0, tam - 1)), int(np.clip(x - px + tam / 2, 0, tam - 1))] = v
        mm = S.a > 0; S.borda(mm)
        vx, vy = sx * .155 + rnd.uniform(-.8, .8), (sy + 46) * .1 - 3.4 + rnd.uniform(-1.2, .6); g = .72; esc = max(0, 1 - max(0, t - 4) * .115 - .12 * min(1, t))
        x, y = px + vx * t * e, py + (vy * t + g * t * t / 2) * e
        if esc > .2 and y < (PE + 8) * e: cola(qs[0 if j % 4 == 3 else 1], S, x, y, rnd.uniform(-.24, .24) * t, None, esc)
    # os dois escudos que se partem: Defense (âmbar) e Sp. Def (azul)
    for lado, cor in ((-1, ("a0", "a1", "a2")), (1, ("b0", "b1", "b2"))):
        tt = t - 1
        if tt < 0: continue
        S = Q(round(30 * e) + 2, round(34 * e) + 2); escudo(S, cor, 1.25 * e)
        zz = S.w / 2 + 2.4 * e * np.sign(np.sin(S.Y / (3.1 * e) * math.pi * .5 + .4)) + (S.Y - S.h / 2) * .16
        x, y = (CX + lado * 40) * e, (PE - 78) * e
        if tt < 4:
            y -= (0, 4, 5, 5)[tt] * e
            if tt == 3: S.a[(abs(S.X - zz) < 1) & (S.a > 0)] = K
            cola(f, S, x + (0, 0, 0, 1)[tt], y, 0, None, (.6, 1.1, 1, 1)[tt])
        elif tt < 13:
            q = tt - 3
            for z, mk in ((-1, S.X < zz), (1, S.X >= zz)):
                cola(f, S, x + z * (2 + 1.5 * q) * e, y - 5 * e + (q * -1.4 + .95 * q * q) * e, z * .055 * q, mk, 1 if q < 7 else .8)
    r2 = random.Random(9)
    for k in range(20):
        a = r2.uniform(0, 6.28); v = r2.uniform(3, 7.5); x, y = CX + math.cos(a) * v * t ** .8, PE - 48 + math.sin(a) * v * t ** .8 * .8 + .16 * t * t; vida = r2.randint(6, 13)
        if t < vida and t > 0:
            if k % 5 == 0: brilho(f, x * e, y * e, 3 if (t + k) % 4 < 2 and e == 1 else 1, W if k % 2 else I["y2"])
            else: f.p(x * e, y * e, (I["p3"], I["b2"], W, I["y2"])[k % 4]); f.p(x * e + 1, y * e, (I["p2"], I["b1"], W, I["y1"])[k % 4])
    return qs


def cereja(q, x, y, r, i, e, cabo=True):
    """cereja lapidada: facetas, luz em cima à esquerda e o cabinho"""
    m = (q.X - x) ** 2 + (q.Y - y) ** 2 <= r * r + .4; 
    if cabo and r > 3:
        S = [(x + r * .1, y - r * .8), (x + r * .3, y - r * 1.5), (x + r * .9, y - r * 2.1)]
        for d, c in ((-1, K), (1, K), (0, I["s1"])): q.traco([(a + d, b) for a, b in S], c)
        q.p(S[2][0], S[2][1] - 1, K); q.p(S[2][0] + 1, S[2][1], I["s1"])
    q.borda(m); q.a[m] = I["r1"]
    dx, dy = (q.X - x) / max(1, r), (q.Y - y) / max(1, r); q.a[m & (dx * .6 + dy > .45)] = I["r0"]; q.a[m & (dx + dy * .8 < -.45)] = I["r2"]
    if r > 4:
        an = (np.degrees(np.arctan2(dy, dx)) + 360 + i * 14) % 60; d = np.hypot(dx, dy); q.a[m & (d > .42) & (an < 9)] = I["r2"]; q.a[m & (abs(d - .42) < .1)] = I["r2"]
    q.disc(x - r * .38, y - r * .38, max(.6, r * .2), W)


def escape(i, e):
    w, h = round(CW * e), round(CH * e); qs = [Q(w, h), Q(w, h)]; tr, f = qs; top = PE - 74
    if i < 16:
        # guarda o presente
        if i < 9:
            for k in range(14):                       # faíscas correm em espiral para o alto
                a = k * .45 + i * .55; r = max(0, 46 - i * 6 + (k % 3) * 4)
                if r > 3: (brilho(f, (CX + math.cos(a) * r) * e, (top + math.sin(a) * r * .8) * e, 1 + (k + i) % 2, (I["y2"], I["p3"], I["b2"])[k % 3]) if k % 2 else f.p((CX + math.cos(a) * r) * e, (top + math.sin(a) * r * .8) * e, I["p2"]))
            R = (0, 0, 2, 4, 6, 8, 11, 10, 9)[i]
            if i in (6, 7):
                for k in range(12):
                    a = k / 12 * 6.283 + i; L = (19 if k % 2 else 25) + (i - 6) * 5; f.traco([((CX + math.cos(a) * (14 + (i - 6) * 5)) * e, (top + math.sin(a) * (14 + (i - 6) * 5)) * e), ((CX + math.cos(a) * L) * e, (top + math.sin(a) * L) * e)], W if k % 2 else I["y1"])
            if R: cereja(f, CX * e, top * e, R * e, i, e)
        else:
            t = i - 9; y = (top - 5, top - 7, top + 8, PE - 34, PE - 8, 0, 0)[t]
            poca(tr, e, (10, 22, 32, 38, 40, 34, 16)[t], i)
            if t < 5:
                if t >= 2:                            # rastro da queda
                    for d, c in ((-4, I["p2"]), (0, W), (4, I["b1"])): f.traco([((CX + d) * e, (y - 12) * e), ((CX + d) * e, (y - 12 - t * 7) * e)], c)
                cereja(f, CX * e, y * e, 9 * e, i, e)
                if t == 4: f.a[f.Y > (PE - 3) * e] = 0
            if t >= 4:                                # coroa de creme quando ela afunda
                n = t - 4
                for k in range(9):
                    a = -math.pi * (k + .5) / 9; X = CX + math.cos(a) * (18 + n * 9); Y = PE - 2 + math.sin(a) * (15 + n * 5) + n * n * 5
                    if Y < PE + 6: f.disc(X * e, Y * e, (3.6 - n * .8) * e, K); f.disc(X * e, Y * e, (2.6 - n * .8) * e, I[("p3", "y2", "b2")[k % 3]])
        return qs
    t = i - 16
    if t < 7:
        # a cereja volta da poça e estoura no peito de quem chegou
        poca(tr, e, (14, 28, 36, 38, 38, 34, 26)[t], i); y = (PE - 4, PE - 24, PE - 50, PE - 66, PE - 62, PE - 58, PE - 56)[t]
        if t < 5:
            if t < 3:
                for d, c in ((-4, I["p2"]), (0, W), (4, I["b1"])): f.traco([((CX + d) * e, (y + 11) * e), ((CX + d) * e, min(PE, y + 30) * e)], c)
            cereja(f, CX * e, y * e, (8, 9, 9, 10, 12)[t] * e, i * 2, e)
            if t == 0: f.a[f.Y > (PE - 2) * e] = 0
            if t == 4: 
                for (a, b) in ((-6, -8), (7, 5)): f.traco([(CX * e, y * e), ((CX + a) * e, (y + b) * e)], W)
        else:
            n = t - 5
            for k in range(18):
                a = k / 18 * 6.283; r0, r1 = (8 + n * 22), (30 if k % 2 else 40) + n * 18; f.traco([((CX + math.cos(a) * r0) * e, (y + math.sin(a) * r0) * e), ((CX + math.cos(a) * r1) * e, (y + math.sin(a) * r1) * e)], (W, I["r2"], I["y1"])[k % 3])
            for k in range(8):
                a = k / 8 * 6.283 + .3; r = 17 + n * 17; f.disc((CX + math.cos(a) * r) * e, (y + math.sin(a) * r) * e, 3 * e, K); f.disc((CX + math.cos(a) * r) * e, (y + math.sin(a) * r) * e, 2 * e, I["r1"]); f.p((CX + math.cos(a) * r - 1) * e, (y + math.sin(a) * r - 1) * e, W)
        return qs
    n = t - 7; g = min(1, (n + 1) / 7); c0 = max(0, (n - 7) / 9)
    poca(tr, e, max(0, 26 - n * 3), i)
    if c0 < 1:                                        # Attack em âmbar, Sp. Atk em azul
        for k, C in enumerate((FORCA, MENTE)): fita(qs, e, c0 * g, g, 1.6, 78, n * .5 + k * math.pi, lambda u: 42 - 8 * u, 5.5, C)
    r = random.Random(3)
    for k in range(16):
        x = CX + r.uniform(-46, 46); fa = r.randint(0, 9); y = PE - 6 - ((n + fa) * 8 % 104); 
        if n < 14 or k % 2:
            if k % 4 == 0: brilho(f, x * e, y * e, max(1, round((4 if (n + k) % 4 < 2 else 2) * e)), I["a2"] if k % 8 else I["b2"])
            else: f.p(x * e, y * e, (I["a2"], I["b2"], W)[k % 3]); f.p(x * e, y * e + 1, (I["a1"], I["b1"], I["p3"])[k % 3])
    if 6 <= n < 13:                                   # coroa de luz no topo quando as fitas se encontram
        m = n - 6
        for k in range(10):
            a = k / 10 * 6.283 + .2; r0 = 6 + m * 6; r1 = r0 + max(1, 13 - m * 2); f.traco([((CX + math.cos(a) * r0) * e, (PE - 82 + math.sin(a) * r0 * .6) * e), ((CX + math.cos(a) * r1) * e, (PE - 82 + math.sin(a) * r1 * .6) * e)], (I["a2"], W, I["b2"])[k % 3])
    return qs


def folha(fn, n, nome):
    for k, e in TAM.items():
        w, h = round(CW * e), round(CH * e); im = np.zeros((h * 2, w * n, 4), np.uint8); pal = np.array(PAL, np.uint8)
        for i in range(n):
            for l, q in enumerate(fn(i, e)): im[h * l:h * (l + 1), w * i:w * (i + 1)] = pal[q.a]
        Image.fromarray(im).save(os.path.join(ROOT, "assets", "fx", f"{nome}-{k}.png"), optimize=True); print(nome, k, w, h, n)


if __name__ == "__main__":
    folha(contempt, 30, "contempt"); folha(escape, 40, "escape")
