"""Boneco do Substitute: espantalho de treino, quadro a quadro, em pixel art (desenho próprio do site).

Gera assets/fx/substitute.png: quadros de 100 x 72 em 6 linhas de 10:
0-2 balanço inteiro, gasto e quase quebrado (8 quadros) · 3 surge (10) · 4 leva golpe (6) · 5 quebra (10)
Uso: python3 scripts/build-substitute.py && python3 scripts/gera-webp.py
"""
import math, os, random
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
S, L_, CX, CH = 72, 100, 50, 67   # altura e largura do quadro, eixo e chão
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
INK = H("24150e")
PALHA = [H(x) for x in ("5c3b16", "8d5f22", "bd8a33", "dfb450", "f4d883", "fff0b8")]
ESTOPA = [H(x) for x in ("4d3a2c", "77604a", "a08664", "c4aa82", "e2cda6")]
MAD = [H(x) for x in ("2f1b11", "543320", "7c4e2f", "a87345", "cf9d68")]
CORDA = [H(x) for x in ("4a3018", "85602f", "b98f4e", "e0bf7e")]
ALVO = [H(x) for x in ("6f1f1f", "a63a2f", "cf5b44", "e9dcc0", "bfae8c")]
rnd = lambda *k: random.Random(repr(k)).random()
N2 = np.array([[random.Random(a * 131 + b * 7 + 5).random() for a in range(96)] for b in range(96)])
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


class Q:
    def __init__(s):
        s.a = np.zeros((S, L_, 4), np.uint8); s.Y, s.X = np.mgrid[0:S, 0:L_].astype(float)

    def loc(s, T):
        """coordenadas da peça: T = (dx, dy, giro, tombo, achata). O tombo entorta o boneco a partir do chão."""
        dx, dy, g, lean, sq = T
        Y = CH - (CH - (s.Y - dy)) / sq; X = s.X - dx - lean * np.clip((CH - Y) / 50, 0, 1.3) ** 1.5
        return X, Y

    def gira(s, X, Y, px, py, g):
        if not g: return X, Y
        c, n = math.cos(-g), math.sin(-g); return px + (X - px) * c - (Y - py) * n, py + (X - px) * n + (Y - py) * c

    def poe(s, m, cor):
        """pinta a máscara e contorna por fora"""
        g = np.zeros_like(m); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
        s.a[g & ~m] = INK; s.a[m] = cor[m]

    def px(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < L_ and 0 <= y < S: s.a[y, x] = c


def tom(v, R, X, Y):
    """brilho 0..1 vira degrau da paleta, com pontilhado só na passagem"""
    n = len(R); k = v * (n - 1); b = BAY[(np.floor(Y).astype(int)) % 4, (np.floor(X).astype(int)) % 4]
    i = np.clip(np.floor(k + .5 + (b - .5) * .55), 0, n - 1).astype(int); return np.array(R, np.uint8)[i]


noise = lambda a, b: N2[np.floor(b).astype(int) % 96, np.floor(a).astype(int) % 96]


def poste(q, T, topo=20, corta=None):
    X, Y = q.loc(T); X, Y = q.gira(X, Y, CX, CH, T[2])
    m = (abs(X - CX) <= 2.6) & (Y >= topo) & (Y <= CH - 1)
    if corta: m &= Y > corta + 2 * noise(X * 1.0, X * 0 + 3) * 2
    v = .78 - (X - CX + 2.6) / 5.2 * .6 - .16 * (noise(X, Y / 7) > .72); q.poe(m, tom(v, MAD, X, Y))


def pes(q, T):
    X, Y = q.loc((T[0], T[1], 0, 0, 1))
    for lado in (-1, 1):
        u = (X - CX) * lado; m = (u > -1) & (u < 14) & (abs(Y - (CH - 1 + u * .16 - 1)) <= 1.9)
        q.poe(m, tom(.72 - (Y - CH + 3) * .13 - .2 * (noise(X / 4, Y) > .7) - (.12 if lado > 0 else 0), MAD, X, Y))
    # palha caída em volta
    for i in range(22):
        x = CX - 19 + 38 * rnd("ch", i); y = CH + 1 + 2.4 * rnd("cy", i); n = 2 + int(3 * rnd("cn", i)); d = rnd("cd", i) - .5
        for k in range(n): q.px(x + k + T[0], y + d * k * .7, PALHA[1 + int(3.6 * rnd("cc", i, k // 2))])


def tufo(q, T, px, py, ang, comp, larg, sem, t=0, g=0):
    """feixe de palha: fios um a um, abrindo na ponta"""
    X0, Y0 = px, py; fios = []
    for i in range(larg * 2 + 1):
        a = ang + (i / (larg * 2) - .5) * 1.05 + math.sin(t + i * 1.7) * .06; L = comp * (.72 + .42 * rnd(sem, i)); fios.append((a, L, i))
    dx, dy, gg, lean, sq = T
    def tela(x, y):
        if gg or g:
            c, n = math.cos(gg + g), math.sin(gg + g); ox, oy = (CX, CH); x, y = ox + (x - ox) * c - (y - oy) * n, oy + (x - ox) * n + (y - oy) * c
        yy = CH - (CH - y) * sq; return x + dx + lean * max(0, min(1.3, (CH - y) / 50)) ** 1.5, yy + dy
    P = []
    for a, L, i in fios:
        for k in range(int(L) + 1):
            x, y = tela(X0 + math.cos(a) * k + (i - larg) * .32 * -math.sin(ang), Y0 + math.sin(a) * k + k * k * .012 + (i - larg) * .32 * math.cos(ang)); P.append((x, y, k / L, i))
    M = np.zeros((S, L_), bool); C = np.zeros((S, L_, 4), np.uint8)
    for x, y, f, i in P:
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < L_ and 0 <= yi < S:
            M[yi, xi] = True; C[yi, xi] = PALHA[max(1, min(5, int(2 + 2.2 * f + 1.6 * (rnd(sem, i, 9) - .5) - .7 * (i / (larg * 2)))))]
    q.poe(M, C)


def braco(q, T, lado, t=0, falta=0):
    """travessa com manga de palha amarrada em dois pontos; falta = já perdeu a ponta"""
    X, Y = q.loc(T); X, Y = q.gira(X, Y, CX, CH, T[2]); u = (X - CX) * lado; ay = 32 + u * .13
    m = (u > 4) & (u < (17 if falta else 22)) & (abs(Y - ay) <= 1.7); q.poe(m, tom(.75 - (Y - ay + 1.7) * .2, MAD, X, Y))
    if not falta: tufo(q, T, CX + lado * 20, 34, 0 if lado > 0 else math.pi, 8.5, 5, ("mao", lado), t)
    fim = 13 if falta else 20; r = 4.7 - .06 * (u - 9) ** 2 * .25
    m = (u > 5) & (u < fim + noise(Y, Y * 0 + 2) * 3) & (abs(Y - ay) <= r)
    v = .92 - (Y - ay + r) / (2 * r) * .8 + (noise(X / 3 + 7, Y + lado * 3) - .5) * .42 - (.1 if lado > 0 else 0); q.poe(m, tom(v, PALHA, X, Y))
    for c in ((9,) if falta else (9.5, 17)):
        m = (abs(u - c - (Y - ay) * .12) <= 1.1) & (abs(Y - ay) <= r + .5); q.a[m] = tom(.85 - (Y - ay + r) / (2 * r) * .75, CORDA, X, Y)[m]


def tronco(q, T, dano=0, t=0):
    X, Y = q.loc(T); X, Y = q.gira(X, Y, CX, CH, T[2]); y0, y1 = 25, 53
    tufo(q, T, CX, 50, math.pi / 2, 10, 13, "saia", t)
    f = (Y - y0) / (y1 - y0); larg = 8.6 + 3.3 * np.sin(np.clip(f, 0, 1) * math.pi * .95) - 1.5 * np.exp(-((Y - 43.5) / 2.3) ** 2) - 1.1 * np.exp(-((Y - 29) / 2) ** 2)
    u = (X - CX) / np.maximum(larg, 1); m = (abs(u) <= 1) & (Y >= y0) & (Y <= y1)
    fio = noise(X * 1.0 + u * 2, (Y + noise(X, X * 0) * 20) / 9)
    v = .86 - (u + .55) ** 2 * .42 + (fio - .5) * .5 - .1 * f - .3 * np.exp(-((Y - 45.5) / 1.5) ** 2); q.poe(m, tom(v, PALHA, X, Y))
    # alvo de couro pintado, preso com pontos
    r = np.hypot((X - CX + .5) / 1.0, (Y - 36.2) / .98); m = r <= 7.4; q.poe(m & (abs(u) <= 1.02), tom(.75 - (X - CX + Y - 36) * .03, ESTOPA, X, Y))
    luz = (X - CX) * .5 + (Y - 36) * .7
    for a, b, k in ((0, 1.6, 1), (1.6, 3.2, 3), (3.2, 5, 1), (5, 6.4, 3)):
        mm = (r > a) & (r <= b) & (noise(X + 11, Y + 5) > (.1 if k == 1 else .06) + dano * .11)
        c = np.zeros((S, L_, 4), np.uint8); c[:] = ALVO[k]
        if k == 1: c[luz < -2] = ALVO[2]; c[luz > 2.6] = ALVO[0]
        else: c[luz > 2] = ALVO[4]
        q.a[mm] = c[mm]
    for i in range(8):
        a = i * math.pi / 4 + .39; xx, yy = CX - .5 + math.cos(a) * 6.9, 36.2 + math.sin(a) * 6.8; mm = (abs(X - xx) < .55) & (abs(Y - yy) < .55); q.a[mm] = INK
    # cordas
    for cy, g in ((43.8, .10), (28.6, -.06)):
        d = Y - cy - (X - CX) * g + u * u * -1.2; m = (abs(d) <= 1.5) & (abs(u) <= 1.04) & ((cy > 40) | (r > 7.6)); q.poe(m & (abs(u) <= 1.0), tom(.95 - (u + 1) * .33 - .4 * ((np.floor(X + d) % 3) == 0), CORDA, X, Y))
    m = (np.hypot(X - CX - 5, Y - 44.6) <= 2.1); q.poe(m, tom(.9 - (X - CX - 3 + Y - 43) * .16, CORDA, X, Y))
    for k in range(6):
        for off, c in ((0, 2), (1, 1)): mm = (abs(X - (CX + 5.5 + off + k * .25)) < .5) & (abs(Y - (46 + k)) < .5); q.a[mm] = CORDA[c]
    if dano:   # cortes abertos, com a palha escapando
        for (ax, ay, bx, by) in ((-8, 47, -2, 51), (3, 27, 9, 33), (-9, 30, -4, 40))[:dano + 1]:
            for k in range(16):
                z = k / 15; xx, yy = CX + ax + (bx - ax) * z, ay + (by - ay) * z
                mm = (abs(X - xx) < .75) & (abs(Y - yy) < .75 * math.sin(z * math.pi) + .35); q.a[mm] = PALHA[0] if k % 5 else INK
        tufo(q, T, CX - 6, 49, 2.5, 6, 3, "rasgo1", t)
        if dano > 1: tufo(q, T, CX + 7, 30, -.5, 6, 3, "rasgo2", t); tufo(q, T, CX - 7, 36, 3.3, 5, 2, "rasgo3", t)


def cabeca(q, T, dano=0, t=0, g=0):
    """saco de estopa fechado com corda no pescoço; costuras no lugar do rosto"""
    X, Y = q.loc(T); X, Y = q.gira(X, Y, CX, CH, T[2]); X, Y = q.gira(X, Y, CX, 24, g + (.16 if dano > 1 else 0)); hx, hy = CX, 15.6
    if not T[2] and not g: tufo(q, T, CX - .5, 9, -math.pi / 2, 7, 5, "cabelo", t)
    m = (abs(X - hx) <= 5.3 + (Y - 24) * .9) & (Y >= 22) & (Y <= 26.5); q.poe(m, tom(.5 - (X - hx) * .04 + (noise(X, Y / 4) - .5) * .3, ESTOPA, X, Y))
    r = np.hypot((X - hx) / 8.6, (Y - hy) / 8.2) - .045 * np.sin(np.arctan2(Y - hy, X - hx) * 5 + 1); m = r <= 1
    v = .93 - np.hypot((X - hx + 3.4) / 13, (Y - hy + 4) / 12.5) * .82 - .1 * ((np.floor(X) + np.floor(Y)) % 2 == 0) * (r > .35) - .14 * (noise(X / 2, Y / 2 + 40) > .74); q.poe(m, tom(v, ESTOPA, X, Y))
    # remendo mais escuro e costura que atravessa o saco
    m = (abs(X - hx - 3.6 - (Y - 12) * .2) <= 2.6) & (abs(Y - 12.6) <= 2.4) & (r < .93); q.a[m] = tom(v - .26, ESTOPA, X, Y)[m]
    z = X - hx + 2.1 - np.sin((Y - 8) * .32) * 1.1; m = (abs(z) < .5) & (r < .95); q.a[m] = ESTOPA[0]
    m = (abs(z) < 1.6) & (r < .9) & (np.floor(Y) % 3 == 0); q.a[m] = INK
    m = (abs(abs(X - hx - 3.6 - (Y - 12) * .2) - 2.6) < .5) & (abs(Y - 12.6) <= 2.4) & (np.floor(Y) % 2 == 0) & (r < .95); q.a[m] = INK
    d = Y - 23.6 + ((X - hx) / 7) ** 2 * -.8; m = (abs(d) <= 1.3) & (abs(X - hx) <= 5.6); q.poe(m, tom(.95 - (X - hx + 5) * .07 - .4 * (np.floor(X + d) % 3 == 0), CORDA, X, Y))
    if dano:
        m = (abs((X - hx - 4.5) + (Y - 19) * .8) < .9) & (abs(Y - 18.5) < 3.4) & (r < .93); q.a[m] = PALHA[0]
        m = (abs((X - hx - 5.2) + (Y - 19) * .8) < .5) & (abs(Y - 18.5) < 2) & (r < .93); q.a[m] = PALHA[4]


def boneco(q, T, dano=0, t=0, sem=()):
    if "pes" not in sem: pes(q, (T[0] if T[1] == 0 else 0, 0, 0, 0, 1))
    poste(q, T); braco(q, T, 1, t, dano > 1); braco(q, T, -1, t); tronco(q, T, dano, t); cabeca(q, T, dano, t)


def fiapos(q, n, sem, k, vx=2.2, vy=-3.4, g=.42, cy=40, larg=10, vida=99):
    """palha solta no ar: cada fiapo gira de quadro em quadro"""
    for i in range(n):
        if k > vida * (.6 + .5 * rnd(sem, i, 7)): continue
        x = CX + (rnd(sem, i, 1) - .5) * larg + (rnd(sem, i, 2) - .5) * 2 * vx * k; y = cy + (rnd(sem, i, 3) - .5) * 16 + vy * (.4 + .9 * rnd(sem, i, 4)) * k + g * k * k
        if y > CH + 2: y = CH + 1 + 2 * rnd(sem, i, 8); a = .1
        else: a = rnd(sem, i, 5) * 6 + k * (rnd(sem, i, 6) - .5) * 1.6
        L = 3 + int(4 * rnd(sem, i, 9)); c = PALHA[2 + int(3.9 * rnd(sem, i, 10))]
        for z in range(L): q.px(x + math.cos(a) * z, y + math.sin(a) * z + 1, INK)
        for z in range(L): q.px(x + math.cos(a) * z, y + math.sin(a) * z, c)


def poeira(q, k, n=9, f=1):
    for i in range(n):
        a = -1 if i % 2 else 1; x = CX + a * (4 + (6 + 10 * rnd("po", i)) * min(1, k / 4) * f); y = CH - 1 - 5 * rnd("pp", i) * min(1, k / 3); r = (3.4 - k * .55) * (.6 + .6 * rnd("pr", i))
        if r > .6: m = np.hypot(q.X - x, q.Y - y) <= r; q.a[m] = H("d8c39a"); m = np.hypot(q.X - x + .8, q.Y - y + .8) <= r * .6; q.a[m] = H("f3e6c4")


def quadros():
    L = []
    for d in range(3):
        F = []
        for i in range(8):
            q = Q(); t = i / 8 * 2 * math.pi; boneco(q, (0, 0, 0, math.sin(t) * (1.1 + d * .7) + (1.5 if d > 1 else 0), 1 - .012 * (math.cos(t) > .6)), d, t)
            if d > 1 and i in (2, 3, 4, 5): fiapos(q, 2, "cai", i - 1, .4, 0, .5, 34)
            F.append(q)
        L.append(F)
    F = []
    for i in range(10):   # surge: a estaca fura o chão, a palha se junta, a cabeça encaixa
        q = Q()
        if i < 3:
            poeira(q, i + 1); poste(q, (0, (30, 13, 0)[i], 0, 0, 1)); q.a[CH:] = 0; poeira(q, i + .6, 5, .6); fiapos(q, 10 + i * 5, "vem", 7 - i, 2.6, -2.4, .3, 44, 12)
        elif i < 5:
            pes(q, (0, 0, 0, 0, 1)); poste(q, (0, 0, 0, 0, 1)); T = (0, (-11, 0)[i - 3], 0, 0, (1, .92)[i - 3]); braco(q, T, 1); braco(q, T, -1); tronco(q, T); fiapos(q, 22 - (i - 3) * 6, "vem", 4.5 - (i - 3) * 1.6, 2.6, -2, .3, 40, 14)
        else:
            T = (0, 0, 0, 0, (.95, .9, 1.05, .98, 1)[i - 5]); pes(q, T); poste(q, T); braco(q, T, 1); braco(q, T, -1); tronco(q, T); cabeca(q, (0, (-14, 0, 0, 0, 0)[i - 5], 0, 0, T[4]), 0, i)
            if i < 8: fiapos(q, 9, "poe", i - 4, 2.4, -2.6, .5, 34, 18); poeira(q, i - 4, 6)
        F.append(q)
    L.append(F); F = []
    for i, (ln, sq) in enumerate(((15, .96), (20, .95), (11, 1), (-8, 1), (-4, 1), (2, 1))):   # leva golpe: deita para trás e volta
        q = Q(); boneco(q, (0, 0, 0, ln, sq), 1, i * 1.3); fiapos(q, 13 - i * 2, "bate", i + .6, 2.8, -2.8, .5, 34, 12); F.append(q)
        if i == 0: q.a[(q.a[..., 3] > 0) & ~(q.a == INK).all(-1)] = H("fff6dc")
    L.append(F); F = []
    for i in range(10):   # quebra: a estaca parte, as peças voam e sobra palha no chão
        q = Q(); k = i
        if i == 0: boneco(q, (0, 0, 0, 22, .94), 2, 0); q.a[(q.a[..., 3] > 0) & ~(q.a == INK).all(-1)] = H("fff6dc")
        else:
            pes(q, (0, 0, 0, 0, 1)); poste(q, (0, 0, 0, 0, 1), 20, 47); y = lambda v: v * k + .62 * k * k
            if i < 8:
                if y(-3.2) < 26: braco(q, (-3.2 * k, y(-3.4), -.13 * k, 0, 1), -1, k)
                if y(-3) < 26: braco(q, (3.6 * k, y(-3.8), .15 * k, 0, 1), 1, k, 1)
                if i < 4: tronco(q, (1.2 * k, y(-1.2), .10 * k, 0, 1 - .08 * k), 2, k)
                yy = min(38, y(-5.2)); cabeca(q, (min(26, 3.9 * k), yy, 0, 0, 1), 1, k, .32 * k)
            else: cabeca(q, (26, 38, 0, 0, 1), 1, 7, 2.24)
            fiapos(q, 46, "fim", k, 4.2, -4.6, .62, 40, 16); poeira(q, max(0, k - 1), 12, 1.3)
        F.append(q)
    L.append(F); return L


if __name__ == "__main__":
    L = quadros(); A = np.zeros((S * 6, L_ * 10, 4), np.uint8)
    for j, F in enumerate(L):
        for i, q in enumerate(F): A[j * S:(j + 1) * S, i * L_:(i + 1) * L_] = q.a
    im = Image.fromarray(A, "RGBA"); im.save(os.path.join(ROOT, "assets/fx/substitute.png"), optimize=True); print(im.size, [len(F) for F in L])
