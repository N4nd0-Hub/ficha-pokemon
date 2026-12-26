"""Tornado da Zero to Hero (Palafin), quadro a quadro, em pixel art.

Gera assets/fx/tornado-g.png e tornado-p.png (PC e celular): 36 quadros lado a lado em 3 linhas:
fundo (fica atrás do Pokémon), água (na frente) e brilhos (passam por cima da silhueta dentro do tornado).
Cenas: poça 0-5 · fitas subindo 6-11 · tornado 12-22 · aperto 23-25 · coroa e queda 26-35.
Cada quadro usa só a paleta abaixo, com contorno, sem transparência parcial.
Uso: python3 scripts/build-tornado.py
"""
import math, os, random
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
C = [(0, 0, 0, 0)] + [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in
     ("0a1f4a", "123f8c", "1f74d2", "4fb2f8", "a8e6ff", "ffffff", "b07a00", "ffd23f", "fff4b8")]
K, DP, MD, LT, FO, WH, OG, GD, GC = range(1, 10)
N = 36


class Q:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w), np.uint8)
        s.Y, s.X = np.mgrid[0:h, 0:w].astype(float)

    def m(s, mask, c):
        s.a[mask] = c

    def borda(s, mask):
        """contorno de 1 px em volta da máscara"""
        g = np.zeros_like(mask)
        g[1:] |= mask[:-1]; g[:-1] |= mask[1:]; g[:, 1:] |= mask[:, :-1]; g[:, :-1] |= mask[:, 1:]
        s.a[g & ~mask] = K

    def p(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = c

    def disc(s, x, y, r, c):
        s.m((s.X - x) ** 2 + (s.Y - y) ** 2 <= r * r + .3, c)


def espuma(q, x, y, r):
    """bolha de espuma: contorno, corpo branco e sombra azul embaixo"""
    q.disc(x, y, r + 1, K); q.disc(x, y, r, FO); q.disc(x - r * .2, y - r * .25, r * .72, WH)


def gota(q, x, y, r, vy=0):
    if r < 1.2:
        q.p(x, y, FO); q.p(x, y - 1 if vy > 0 else y + 1, LT); return
    q.disc(x, y, r + 1, K)
    q.disc(x, y, r, MD)
    s = -1 if vy > 0 else 1                       # a ponta aponta para onde ela veio
    for i in range(1, int(r * 1.6) + 1): q.p(x, y + s * (r + i), K if i == int(r * 1.6) else LT)
    q.disc(x - r * .3, y - r * .3, max(.6, r * .45), WH)


def estrela(q, x, y, r):
    for d in range(-r, r + 1):
        c = GC if abs(d) < r * .5 else GD
        q.p(x + d, y, c); q.p(x, y + d, c)
    if r > 2:
        for a in (-1, 1):
            for b in (-1, 1): q.p(x + a, y + b, GD)
    q.p(x, y, WH)


def anel(q, cx, cy, rx, ry, esp, fase, cores=(DP, LT, WH), falhas=3):
    """onda no chão: anel com falhas que gira"""
    if rx < 2: return
    d = np.hypot((q.X - cx) / rx, (q.Y - cy) / max(1, ry)); a = np.arctan2((q.Y - cy) / max(1, ry), (q.X - cx) / rx)
    on = np.sin(a * falhas + fase) > -.55
    g = esp / rx
    q.m((abs(d - 1) < g * 1.5) & on, cores[0]); q.m((abs(d - 1) < g * .75) & on, cores[1])
    q.m((abs(d - 1) < g * .75) & (np.sin(a * falhas + fase) > .75), cores[2])


def faixa(q, f, cx, cy, rx, alt, fase, topo=False):
    """um degrau do tornado: parede cilíndrica inclinada, listras girando, contorno embaixo e fiapo na lateral"""
    ry = rx * .27
    X = (q.X - cx) / rx
    ok = abs(X) <= 1
    arco = np.where(ok, np.sqrt(np.clip(1 - X * X, 0, 1)) * ry, 0)
    incl = X * alt * .22
    base, cima = cy + arco + alt + incl, cy - arco + incl
    corpo = ok & (q.Y <= base) & (q.Y >= cima)
    q.m(ok & (q.Y <= base + 1.2) & (q.Y >= cima - 1), K)
    u = np.arcsin(np.clip(X, -1, 1)); v = (q.Y - (cy + arco + incl)) / max(1, alt)
    t = np.full(q.a.shape, MD, np.uint8); t[v > .74] = DP
    # veios de água: riscos compridos que afinam nas pontas, em duas alturas e velocidades
    brilho = np.zeros(q.a.shape, bool)
    for vc, vel, n, gros in ((.3, 1, 1.5, .3), (.66, .8, 2, .2)):
        s = ((u * 1.55 + fase * vel + vc * 5) / (2 * math.pi) * n) % 1
        fino = gros * np.sin(np.clip(s / .62, 0, 1) * math.pi)
        t[(abs(v - vc) < fino) & (s < .62)] = LT
        b = (abs(v - vc + .04) < fino * .5) & (s < .62) & (s > .08); t[b] = FO; brilho |= b
        t[(s > .7) & (s < .92) & (abs(v - vc) < gros * .55)] = DP
    s = ((u * 1.5 + fase) / (2 * math.pi) * 3) % 1
    t[abs(X) > .86] = np.minimum(t[abs(X) > .86], MD); t[abs(X) > .94] = DP
    q.m(corpo, t[corpo])
    # crista de espuma na borda de cima, só na frente
    fr = ok & (abs(q.Y - (cy + arco + incl)) < 1) & (s < .62); q.m(fr, WH)
    if f is not None:
        f.m(corpo & brilho, WH)
    if topo:
        d = np.hypot(X, (q.Y - cy - incl) / ry); a = np.arctan2((q.Y - cy - incl) / ry, X)
        q.m(d <= 1, FO); q.m(d < .88, LT); q.m(d < .78, DP); q.m((d < .74) & (np.sin(a * 2 + d * 8 + fase * 2) > .1), K); q.m((d < .7) & (np.sin(a * 2 + d * 8 + fase * 2) < -.8), MD)
        q.m((d > .88) & (d <= 1) & (np.sin(a * 3 + fase * 3) > .2), WH)


def fiapo(q, x, y, lado, n, sobe):
    """língua de água que escapa da lateral, grossa na base e curvada para cima"""
    M = np.zeros(q.a.shape, bool); L = []
    for i in range(-3, n):
        t = max(0, i / n); g = max(0, round((1 - t) * n * .2)); yy = y - sobe * t ** 2
        for j in range(-g, g + 1):
            a, b = int(round(yy + j)), int(round(x + lado * i))
            if 0 <= a < q.h and 0 <= b < q.w: M[a, b] = True; L.append((a, b, WH if j == -g and i > 0 else FO if j <= -g + 1 and g > 1 else LT if j < g else MD))
    q.borda(M)
    for a, b, c in L: q.a[a, b] = c


def fita(q, cx, pe, e, h, fase, frente):
    """fita de água em hélice; metade de trás escura, a da frente clara"""
    n = max(1400, int(h * 8)); M = np.zeros(q.a.shape, bool); L = []
    for i in range(n):
        u = i / max(1, n - 1); a = u * 9.2 + fase
        if (math.sin(a) > 0) != frente: continue
        r = e * (26 + 16 * u); x = cx + math.cos(a) * r; y = pe - u * h + math.sin(a) * r * .24
        k = int(round(e * 6 * min(1, (1 - u) * 5) * min(1, .4 + u * 4) * (.3 + .7 * abs(math.sin(a)))))
        for j in range(-k, k + 1):
            t = (j + k) / max(1, 2 * k); A, B = int(round(y + j)), int(round(x))
            if 0 <= A < q.h and 0 <= B < q.w:
                M[A, B] = True; L.append((A, B, (WH if t < .2 else FO if t < .36 else LT if t < .68 else MD) if frente else (MD if t < .35 else DP)))
    q.borda(M)
    for A, B, c in L: q.a[A, B] = c


def espumas(q, cx, pe, e, i, abre=1., n=11, lado=0):
    r = random.Random(7)
    P = []
    for k in range(n):
        a = k / n * 2 * math.pi + i * .42; s = 2.4 + r.random() * 2.6
        P.append((math.sin(a), cx + math.cos(a) * e * 27 * abre, pe + math.sin(a) * e * 6 * abre, e * (s + 1.3 * math.sin(i * 1.5 + k * 2))))
    for z, x, y, s in sorted(P):
        if z * lado >= 0: espuma(q, x, y, max(1, s))


def gotas(q, cx, pe, e, i, ini, n, vel, seed, ouro=False):
    r = random.Random(seed)
    for k in range(n):
        a = r.uniform(-1, 1); t = i - ini - r.randint(0, 5) * (0 if ouro else 1); vx, vy = a * vel * r.uniform(.6, 1.25), -vel * r.uniform(.9, 1.9)
        if t < 0: continue
        x, y = cx + a * e * (30 if ini == 26 else 18) + vx * t * e, pe - e * r.uniform(2, 60 if ini == 26 else 14) + (vy * t + .42 * t * t) * e
        if y > pe + 4 * e: continue
        gota(q, x, y, e * r.uniform(.9, 2.6), vy + .84 * t)


def coroa(q, cx, pe, e, j, lado):
    """coroa de água do estouro: parede de trás, parede da frente com dedos e gotas que se soltam"""
    H = [52, 68, 70, 62, 48, 32, 17, 7, 0, 0][j] * e; R = [36, 41, 45, 48, 50, 52, 53, 54, 55, 56][j] * e
    if H < 3: return
    X = (q.X - cx) / R; ok = abs(X) <= 1
    for frente in (lado,):
        arc = np.sqrt(np.clip(1 - X * X, 0, 1)) * R * .24 * (1 if frente else -1)
        u = np.arcsin(np.clip(X, -1, 1)) * (1 if frente else -1) + (0 if frente else .5)
        # dedos de alturas diferentes, com a ponta arredondada como gota
        dedo = np.abs(np.sin(u * 5.5 + .6)) ** 1.9 * (.72 + .28 * np.sin(u * 2.7 + 1.9 + j * .15))
        alt = H * (.34 + .72 * dedo) * (.8 if frente else 1.05) * (1 + .3 * abs(X)); lado = X * H * .0
        y0 = pe + arc; topo = y0 - alt
        corpo = ok & (q.Y <= y0) & (q.Y >= topo)
        v = (y0 - q.Y) / np.maximum(1, alt)
        t = np.where(v > .9, WH, np.where(v > .74, FO, np.where(v > .42, LT, np.where(v > .16, MD, DP)))) if frente else np.where(v > .86, LT, np.where(v > .5, MD, DP))
        t = np.where((np.abs(np.sin(u * 5.5 + .6)) < .16) & (v < .8), np.maximum(t - 1, DP), t)
        # abre um vão no meio para a Hero Form aparecer
        if frente and j > 0: corpo &= v < .22 + abs(X) ** 2 * (1.1 if j < 5 else .9)
        q.borda(corpo); q.m(corpo, t.astype(np.uint8)[corpo])


def quadro(i, e, w, h):
    t, q, f = Q(w, h), Q(w, h), Q(w, h); cx, pe = w / 2, h - 13 * e
    if i < 6:                                                     # a poça se abre e a água começa a girar
        r = [8, 17, 26, 33, 37, 39][i] * e
        d = np.hypot((t.X - cx) / r, (t.Y - pe) / (r * .27)); a = np.arctan2((t.Y - pe) / (r * .27), (t.X - cx) / r)
        t.m(d <= 1.05, K); t.m(d <= 1, MD); s = np.sin(a * 2 + d * 7 - i * 1.3)
        t.m((d < .95) & (s > .35), LT); t.m((d < .92) & (s > .85), WH); t.m((d < .9) & (s < -.7), DP)
        if i > 1: anel(t, cx, pe, r * 1.18, r * .32, 1.6 * e, i * 1.2)
        gotas(q, cx, pe, e, i, 0, 9, 1.7, 3)
    elif i < 12:                                                  # duas fitas sobem em volta dele
        k = i - 5; H = e * [0, 18, 36, 56, 74, 88, 96][k]
        d = np.hypot((t.X - cx) / (39 * e), (t.Y - pe) / (10 * e)); s = np.sin(np.arctan2((t.Y - pe) / 10, (t.X - cx) / 39) * 2 + d * 7 - i * 1.3)
        t.m(d <= 1.05, K); t.m(d <= 1, MD); t.m((d < .95) & (s > .35), LT); t.m((d < .92) & (s > .85), WH)
        for fs in (0, math.pi): fita(t, cx, pe, e, H, fs - i * .85, False)
        for fs in (0, math.pi): fita(q, cx, pe, e, H, fs - i * .85, True)
        espumas(t, cx, pe, e, i, .55 + k * .07, 4 + k, lado=-1); espumas(q, cx, pe, e, i, .55 + k * .07, 4 + k, lado=1)
        gotas(q, cx, pe, e, i, 5, 10, 2, 11)
    elif i < 26:                                                  # tornado em degraus; no fim ele aperta e incha
        k = i - 12; ap = {23: .82, 24: .62, 25: 1.24}.get(i, 1); hh = {12: .72, 13: .9, 23: 1.04, 24: 1.1, 25: .92}.get(i, 1)
        n = 8; al = 11.6 * e * hh
        for b in range(n):
            u = b / (n - 1); rx = e * (15 + 30 * u ** 1.15) * ap * (1 + .05 * math.sin(k * 1.7 + b * 1.9))
            x = cx + math.sin(k * .8 - b * .75) * e * (2 + 4.2 * u); y = pe - e * 3 - (b + 1) * al
            ant = (b * 2 + k) % 5
            if ant in (0, 2) and i < 25:
                sd = 1 if (b + k) % 2 else -1; fiapo(q, x + sd * rx * .92, y + al * .5, sd, int(e * (12 + 8 * u)), e * 7)
            faixa(q, f, x, y, rx, al * 1.02, -k * 1.05 + b * .9, b == n - 1)
        espumas(q, cx, pe, e, i, 1.05 if i < 24 else .8 if i == 24 else 1.25)
        gotas(q, cx, pe, e, 12 + k % 7, 12, 8, 2.6, 20 + k // 7)
        gotas(q, cx, pe - 40 * e, e, 12 + (k + 3) % 7, 12, 6, 2.4, 40 + (k + 3) // 7)
    else:                                                         # estouro: coroa, gotas caindo e onda no chão
        j = i - 26
        anel(t, cx, pe, e * (30 + j * 4.2), e * (8 + j * 1.1), e * max(.8, 2.6 - j * .24), j * .7, falhas=4 if j > 4 else 1)
        if j > 2: anel(t, cx, pe, e * (12 + j * 4), e * (3 + j), e * 1.2, j, falhas=3)
        coroa(t, cx, pe, e, j, 0); coroa(q, cx, pe, e, j, 1)
        gotas(q, cx, pe, e, i, 26, 26, 3.7, 77)
        r = random.Random(5)
        for k in range(12):
            m = j - r.randint(0, 4); a = r.uniform(0, 6.28); d = e * (22 + 30 * r.random()); z = [2, 4, 5, 3, 1][m] if 0 <= m < 5 else 0
            if z: estrela(q, cx + math.cos(a) * d * (1 + m * .06), pe - 44 * e + math.sin(a) * d * .8, max(1, round(z * e)))
    return t.a, q.a, f.a


def folha(nome, e, w, h):
    L = np.array(C, np.uint8); im = np.zeros((h * 3, w * N, 4), np.uint8)
    for i in range(N):
        for l, a in enumerate(quadro(i, e, w, h)): im[l * h:(l + 1) * h, i * w:(i + 1) * w] = L[a]
    P = Image.fromarray(im).quantize(16, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    P.save(os.path.join(ROOT, "assets/fx", nome)); print(nome, P.size, os.path.getsize(os.path.join(ROOT, "assets/fx", nome)))


if __name__ == "__main__":
    folha("tornado-g.png", 1, 150, 132)
    folha("tornado-p.png", .62, 94, 82)
