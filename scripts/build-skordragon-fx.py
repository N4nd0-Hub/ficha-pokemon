"""Animações do Tyrant Stinger (Skordragon), quadro a quadro, em pixel art.

Gera assets/fx/ferrao-{g,m,p}.png e assets/fx/toxina-{g,m,p}.png, no formato de build-sundella-fx.py (duas camadas).
ferrao (30): poça de veneno 0-3 · a cauda sobe 3-9 · arma o bote 10-11 · crava 12-14 · injeta 15-20 · recolhe 21-26 · bolhas 27-29
toxina (20): o veneno que já estava no alvo pulsa 0-5 e rompe em farpas 6-19
Uso: python3 scripts/build-skordragon-fx.py
"""
import importlib.util, math, os, random
import numpy as np

_s = importlib.util.spec_from_file_location("sund", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-sundella-fx.py"))
S = importlib.util.module_from_spec(_s); _s.loader.exec_module(S)
NM = "K a0 a1 a2 a3 a4 m0 m1 m2 m3 m4 W o0 o1 o2 v0 v1 v2 t0 t1".split()
HX = "170d28 1d2458 2c387f 3f4da6 6278cf 9db2f2 591857 93298a cf49bd f283e2 ffcff6 ffffff 55571c 83862e b7bb55 34104f 5f1f8c 9147c4 332c33 574c52".split()
S.PAL = [(0, 0, 0, 0)] + [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in HX]
I = {n: i + 1 for i, n in enumerate(NM)}
S.K, S.W, S.I = I["K"], I["W"], I
S.Q.borda.__defaults__ = (I["K"],)
S.TAM = {"g": 1.0, "m": .8, "p": .62}
K, W, Q, CW, CH, CX, PE = I["K"], I["W"], S.Q, S.CW, S.CH, S.CX, S.PE
ALVO = (CX - 2, PE - 40)


def curva(P, n=260):
    """Catmull-Rom por todos os pontos, reamostrada por comprimento"""
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; L = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for t in np.linspace(0, 1, 60, endpoint=False): L.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    L = np.array(L + [P[-2]]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; u = np.linspace(0, s[-1], n)
    return np.c_[np.interp(u, s, L[:, 0]), np.interp(u, s, L[:, 1])], s[-1]


POSE = {"baixo": [(100, 124), (112, 106), (116, 92), (112, 80), (103, 74), (95, 76)],
        "arma": [(100, 124), (119, 92), (119, 54), (99, 26), (68, 20), (45, 33)],
        "bote": [(100, 124), (117, 88), (113, 48), (90, 23), (62, 26), (52, 50)],
        "recuo": [(100, 124), (120, 94), (123, 58), (108, 30), (82, 18), (58, 22)]}


def mistura(a, b, t): return [tuple(x + (y - x) * t for x, y in zip(p, q)) for p, q in zip(POSE[a], POSE[b])]


def cauda(qs, e, P, g=1., pulso=None, mira=None):
    """cauda blindada: placas azuis por fora, couro escuro no meio, magenta por dentro; g é quanto já saiu do chão"""
    L, comp = curva(P); L = L * e; comp *= e; n = len(L); fim = max(6, int(n * g)); L = L[:fim]
    T = np.gradient(L, axis=0); T /= np.hypot(T[:, 0], T[:, 1])[:, None] + 1e-6
    Y, X = qs[0].Y, qs[0].X; d2 = (X[..., None] - L[:, 0]) ** 2 + (Y[..., None] - L[:, 1]) ** 2; j = d2.argmin(-1); d = np.sqrt(d2.min(-1))
    lado = (X - L[j, 0]) * -T[j, 1] + (Y - L[j, 1]) * T[j, 0]          # negativo = lado de dentro da curva
    s = j / n; NS = 9; f = (s * NS) % 1; larg = (11.5 - 4.2 * s) * e * (.86 + .2 * np.sin(np.pi * f) ** .6)
    m = (d <= larg) & (Y <= (PE + 1) * e); m &= ~((j == fim - 1) & (d > larg * .8))
    u = np.where(lado >= 0, d, -d) / larg
    C = np.zeros(m.shape, np.uint8)
    for lim, c in ((9, "a1"), (.82, "a2"), (.62, "a3"), (.34, "a2"), (.12, "t1"), (-.06, "t0"), (-.28, "m1"), (-.5, "m2"), (-.82, "m1")): C[u <= lim] = I[c]
    C[(u > .42) & (u < .72) & (f > .3) & (f < .62)] = I["a4"]; C[(u > .5) & (u < .62) & (f > .38) & (f < .5)] = W
    C[(f < .1 if e == 1 else f < .13) & (u > .1)] = I["a0"]; C[(f < .08) & (u <= .1)] = I["m0"]; C[(f > .86) & (u > .3)] = I["a1"]
    if pulso is not None:                                                # carga de veneno descendo até o ferrão
        for q in pulso:
            z = abs(s - q) < .05; C[z & (u < .2)] = I["m4"]; C[z & (u >= .2)] = I["m3"]; C[(abs(s - q) < .02) & (u < .2)] = W
    frente = s > .52
    for k, q in enumerate(qs):
        mm = m & (frente if k else ~frente); q.borda(mm); q.a[mm] = C[mm]
        if k: q.a[m & ~frente & (s > .5)] = C[m & ~frente & (s > .5)]
    # ferrão: bulbo magenta e gancho
    q = qs[1] if fim / n > .52 or mira else qs[0]; p = L[-1]; t = T[-8:].mean(0); t /= np.hypot(*t) + 1e-6
    if mira is not None: t = np.array([mira[0] * e, mira[1] * e]) - p; compm = np.hypot(*t); t /= compm + 1e-6
    else: compm = 24 * e
    nn = np.array([-t[1], t[0]]); c = p + t * 5 * e
    a = (q.X - c[0]) * t[0] + (q.Y - c[1]) * t[1]; b = (q.X - c[0]) * nn[0] + (q.Y - c[1]) * nn[1]
    R = 9.2 * e; ell = (a / (R * 1.12)) ** 2 + (b / R) ** 2 <= 1
    tam = max(15 * e, compm - 5 * e); v = a / tam; w = np.clip(1 - v, 0, 1) ** .8 * 6.2 * e; cv = -4.5 * e * np.sin(np.clip(v, 0, 1) * np.pi) ; gan = (v > 0) & (v <= 1) & (abs(b - cv) <= w)
    mm = ell | gan; q.borda(mm); q.a[mm] = I["m2"]; q.a[mm & (b < -.42 * R)] = I["m1"]; q.a[gan & ~ell & (b - cv < -.25 * w)] = I["m1"]
    q.a[ell & (((a + R * .25) / (R * .62)) ** 2 + ((b - R * .32) / (R * .42)) ** 2 <= 1)] = I["m3"]; q.a[ell & (((a + R * .3) / (R * .3)) ** 2 + ((b - R * .4) / (R * .18)) ** 2 <= 1)] = I["m4"]
    q.a[gan & ~ell & (abs(b - cv - w * .45) < .8)] = I["m4"]; q.a[gan & (v > .84)] = W
    return p + t * max(tam + 5 * e, 20 * e)


def poca(q, e, r, i, cx=98):
    if r < 2: return
    rx, ry = r * e, max(1.6, r * .25 * e); a = np.arctan2((q.Y - PE * e) / ry, (q.X - cx * e) / rx); d = np.hypot((q.X - cx * e) / rx, (q.Y - PE * e) / ry)
    o = 1 + .09 * np.sin(a * 5 + i * .6) + .05 * np.sin(a * 9 - i); m = d <= o; q.borda(m); q.a[m] = I["v1"]; q.a[d < .84 * o] = I["v0"]; q.a[(d < .84 * o) & (np.sin(d * 11 - i * .9) > .72)] = I["m1"]; q.a[m & (d > .84 * o) & (q.Y < PE * e)] = I["v2"]


def bolha(q, x, y, r, e):
    x, y, r = x * e, y * e, r * e
    if r < 1.1: q.p(x, y, I["m3"]); return
    q.disc(x, y, r + 1, K); q.disc(x, y, r, I["v2"]); q.disc(x + r * .2, y + r * .2, r * .7, I["v1"]); q.p(x - r * .4, y - r * .4, W); q.p(x - r * .4 + 1, y - r * .4, I["m4"])


def gota(q, x, y, vx, vy, r, e):
    v = math.hypot(vx, vy) or 1; n = int(4 + min(5, v))
    P = [(x - vx / v * k * r * .55, y - vy / v * k * r * .55, r * (1 - k / n)) for k in range(n)]
    for a, b, c in P: q.disc(a * e, b * e, c * e + 1, K)
    for a, b, c in P: q.disc(a * e, b * e, c * e, I["m2"])
    q.disc((x - .4) * e, (y - .4) * e, r * .5 * e, I["m3"]); q.p((x - r * .4) * e, (y - r * .4) * e, W)


VEIAS = []
_r = random.Random(11)
for _k in range(9):
    a = _k / 9 * 6.283 + _r.uniform(-.2, .2); P = [ALVO]; r = 0
    while r < 25 + _r.random() * 7:
        r += _r.uniform(4, 7); b = a + _r.uniform(-.42, .42); P.append((ALVO[0] + math.cos(b) * r, ALVO[1] + math.sin(b) * r * .98))
    VEIAS.append(P)


def veias(q, e, g0, g1, forte):
    """raízes de veneno sob a pele, do ponto da picada para fora"""
    for P in VEIAS:
        n = len(P); A = [(x * e, y * e) for x, y in P[int(n * g0):max(1, math.ceil(n * g1))]]
        if len(A) < 2: continue
        if e == 1: q.traco([(x + 1, y + 1) for x, y in A], I["m0"])
        q.traco(A, I["m2"] if not forte else I["m3"])
        if forte: q.traco(A[:max(2, len(A) // 2)], I["m4"])


def farpa(q, x, y, a, tam, larg, e, claro=0):
    """farpa em degraus, como as cristas da couraça"""
    c, s = math.cos(a), math.sin(a); B = [(0, -larg), (tam * .42, -larg * .72), (tam * .36, -larg * .2), (tam * .74, -larg * .3), (tam * .68, 0), (tam, larg * .1), (tam * .55, larg * .62), (0, larg)]
    f = lambda P: [((x + u * c - v * s) * e, (y + u * s + v * c) * e) for u, v in P]
    m = q.poli(f(B)); q.borda(m); q.a[m] = I["m2"]; q.a[q.poli(f([(0, 0), (tam * .68, 0), (tam, larg * .1), (tam * .55, larg * .62), (0, larg)])) & m] = I["m1"]
    q.traco(f([(tam * .1, -larg * .5), (tam * .4, -larg * .45)]), I["m4"]); q.traco(f([(tam * .35, 0), (tam * .92, larg * .06)]), W if claro else I["m3"])


def estrela(q, e, x, y, r0, r1, n, giro=0.):
    P = [((x + math.cos(giro + k * math.pi / n) * (r0 if k % 2 else r1 * (1 if k % 4 else .72))) * e, (y + math.sin(giro + k * math.pi / n) * (r0 if k % 2 else r1 * (1 if k % 4 else .72))) * e) for k in range(n * 2)]
    m = q.poli(P); q.borda(m); q.a[m] = I["m3"]; P2 = [((x * e) + (a - x * e) * .68, (y * e) + (b - y * e) * .68) for a, b in P]; q.a[q.poli(P2)] = W


def ferrao(i, e):
    w, h = round(CW * e), round(CH * e); qs = [Q(w, h), Q(w, h)]; tr, f = qs
    poca(tr, e, min(26, 7 + i * 5) if i < 21 else max(0, 26 - (i - 21) * 3.4), i)
    if 3 <= i < 10: x = (i - 3) / 6; z = 1 - (1 - x) ** 2; cauda(qs, e, mistura("baixo", "arma", z), .34 + .66 * z)
    elif i in (10, 11):
        p = cauda(qs, e, mistura("arma", "recuo", (i - 9) / 2)); S.brilho(f, p[0], p[1], max(2, round((4 if i == 10 else 7) * e)), I["m4"], i == 11)
    elif i == 12:
        cauda(qs, e, mistura("recuo", "bote", .72))
        for k in range(5): f.traco([((40 + k * 5) * e, (24 + k * 2) * e), ((50 + k * 5) * e, (52 + k * 3) * e)], (I["m4"], W, I["m3"])[k % 3])
    elif 13 <= i < 21:
        n = i - 13; veias(f, e, 0, min(1, .25 + n * .16), n % 2 == 0 and n > 0)
        if n < 2: estrela(f, e, *ALVO, 9 - n * 2, 32 - n * 5, 9, n * .2)
        cauda(qs, e, mistura("bote", "arma", .06 * (n % 2)), pulso=[(n * .24 + k * .5) % 1.5 for k in range(3)], mira=(ALVO[0] - 1, ALVO[1] - 2))
    elif 21 <= i < 27:
        x = (i - 20) / 6; veias(f, e, x * .8, 1, 0); cauda(qs, e, mistura("bote", "baixo", x ** 1.3), max(.3, 1 - x * .75))
    r = random.Random(5)
    if i >= 13:                                                          # respingos da picada
        for k in range(15):
            a = r.uniform(-2.9, -.25); v = r.uniform(3.2, 6.4); n = i - 13 - r.randint(0, 6); R0 = r.uniform(1.5, 3.1)
            if n < 0 or n > 9: continue
            x = ALVO[0] + math.cos(a) * v * n; y = ALVO[1] + math.sin(a) * v * n + .42 * n * n; vy = math.sin(a) * v + .84 * n
            if y < PE: gota(f, x, y, math.cos(a) * v, vy, R0 * (1 - n * .05), e)
    for k in range(16):                                                  # bolhas da poça e da pele
        fa = r.uniform(0, 30); x = r.uniform(74, 122) if k < 9 else r.uniform(CX - 34, CX + 26); n = i - fa * (.6 if k < 9 else .35) - (0 if k < 9 else 14)
        if 0 <= n < 8 and not (k < 9 and i > 25): bolha(tr if k < 9 else f, x + math.sin(n + k) * 2, (PE - 2 if k < 9 else PE - 20 - k) - n * 4.4, r.uniform(1.6, 4.2) * (1 - n / 11), e)
    return qs


def toxina(i, e):
    w, h = round(CW * e), round(CH * e); qs = [Q(w, h), Q(w, h)]; tr, f = qs; x, y = ALVO
    if i < 6:
        veias(f, e, 0, 1, i % 2 == 1); r = random.Random(2)
        for k in range(11):
            a = r.uniform(0, 6.283); d = r.uniform(8, 32); bolha(f, x + math.cos(a) * d, y + math.sin(a) * d, r.uniform(2, 5.2) * min(1, (i + 1 + k % 3) / 6), e)
        return qs
    n = i - 6; r = random.Random(8)
    if n < 9:
        cr = min(1, .55 + n * .3); some = max(0, (n - 4) / 5)
        for k in range(13):
            a = k / 13 * 6.283 + r.uniform(-.14, .14); T = r.uniform(30, 47) * cr; q = tr if k % 3 == 0 else f; d = 11 + n * 2.4 + some * 22
            if some and r.random() < some: continue
            farpa(q, x + math.cos(a) * d, y + math.sin(a) * d, a, T * (1 - some * .45), r.uniform(5, 8) * (1 - some * .4), e, n < 3)
    if n < 2: estrela(f, e, x, y, 14 + n * 3, 42 - n * 8, 11, n * .25)
    for k in range(22):
        a = r.uniform(0, 6.283); v = r.uniform(3, 7.4); t = n - r.randint(0, 3)
        if 0 <= t < 11:
            X = x + math.cos(a) * (14 + v * t); Y = y + math.sin(a) * (14 + v * t) * .9 + .3 * t * t
            if Y < PE + 4: gota(f, X, Y, math.cos(a) * v, math.sin(a) * v + .6 * t, r.uniform(1.4, 3.2) * (1 - t * .06), e)
    for k in range(9):
        t = n - 3 - k % 4
        if 0 <= t < 9: bolha(f, x + r.uniform(-34, 34), PE - 14 - t * 5 - k * 3, r.uniform(1.6, 3.8) * (1 - t / 10), e)
    return qs


if __name__ == "__main__":
    S.folha(ferrao, 30, "ferrao"); S.folha(toxina, 20, "toxina")
