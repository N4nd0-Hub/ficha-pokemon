#!/usr/bin/env python3
"""Treinadores usando as ferramentas do Chalé, no molde de build-trainer-sprites.py: corpo, ferramenta e mãos desenhados juntos.
Um arquivo por personagem (e roupa), carregado só quando ele aparece: assets/chalet/ferramentas/<id>.png
Quadro de 72 × 76 com o corpo (32 × 48) em (20, 24). Colunas: 8 quadros × frente/lado/costas. Linhas: TOOLS.
Tempo de cada quadro e momento do golpe: FERR, em scripts/chalet-sprites-v7.js.
Uso: python3 scripts/build-trainer-tools.py [previa.png id,id]"""
import importlib.util, math, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN, ramp, hx = t.Lay, t.SKIN, t.ramp, t.hx
CW, CH_, OX, OY = 72, 76, 20, 24
TOOLS = ["mao", "enxada", "regador", "sementes", "pa", "martelo", "machado", "picareta", "foice"]
WOOD = ramp("#e8b878", "#c08850", "#94603a", "#6c4228", "#2e1a14"); STEEL = ramp("#ffffff", "#d4dcec", "#9ca8c0", "#6c7890", "#232838"); RED = ramp("#ff9a84", "#e05444", "#ac3034", "#78202a", "#320e18")
TEAL = ramp("#b4f8f0", "#54ccd4", "#2c94ac", "#1e6880", "#0c2c40"); DIRT = ramp("#b88858", "#8c5c3a", "#684028", "#4a2c1e", "#24140e"); PANO = ramp("#f8e4b8", "#dcb878", "#b48c50", "#8a6438", "#3a2614")
last = {}; now = {}
far = lambda r: [r[1], r[2], r[3], r[3], r[4]]

# ---------------------------------------------------------------- pernas: base aberta, joelho dobra quando o corpo desce
def knee(h, f, L, s=-1):
    dx, dy = f[0] - h[0], f[1] - h[1]; d = max(.1, math.hypot(dx, dy)); q = math.sqrt(max(0, L * L - d * d / 4)); return ((h[0] + f[0]) / 2 + s * dy / d * q, (h[1] + f[1]) / 2 - s * dx / d * q)
def perna(F, c, pts, dark):
    P = far(c["pants"]) if dark else c["pants"]
    if c["split"] < 42:
        lo = far(c["lower"]) if dark else c["lower"]; cut = c["split"] + min(2, now["dy"])
        F.add(Lay(lo).limb(pts, 4, lo).cut(lambda x, y: y < cut)); F.add(Lay(P).limb(pts, 5, P).cut(lambda x, y: y >= cut))
    else: F.add(Lay(P).limb(pts, 5, P))
def legs_side(F, c, f):
    dy = now["dy"]; h = (15.5, 33 + dy); a, b = now["pes"]
    for x, dark in ((b, True), (a, False)):
        an = (x + 1.6, 42.5); perna(F, c, [h, knee(h, an, 5.1), an], dark); F.add(t.shoe_side(x, 42, far(c["shoe"]) if dark else c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, x, 42, "s")
def legs_front(F, c, f):
    dy = now["dy"]; ab = 1 if now["abre"] else 0
    for x, s in ((11 - ab, -1), (17 + ab, 1)):
        P = c["pants"]; L = Lay(P).box(x, 32 + dy, x + 3, 42, P, base=False)
        if dy > 1: L.box(x + s, 36, x + 3 + s, 39, P, base=False)
        if c["split"] < 42: L.box(x, min(42, c["split"] + dy), x + 3, 42, c["lower"], base=False)
        F.add(L); F.add(t.shoe_front(x, 42, c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, x, 42, "f")
def arms_front(F, c, dy, f, r=None, hand=True, long=8): last.update(r=r or c["sleeve"], long=long)
def arm_side(F, c, dy, f, r=None, long=8): last.update(r=r or c["sleeve"], long=long)
t.legs_front, t.legs_side, t.arms_front, t.arm_side = legs_front, legs_side, arms_front, arm_side

def braco(F, c, S, Hd, s=1, dark=False):
    """ombro, cotovelo, mão"""
    r, lg = last["r"], last["long"]; sk = SKIN[c.get("hand", c["skin"])]
    if dark: r, sk = far(r), far(sk)
    d = math.hypot(Hd[0] - S[0], Hd[1] - S[1]); E = knee(S, Hd, max(4.6, d / 2 + .25), s)
    F.add(Lay(sk).limb([S, E, Hd], 4, sk))
    if lg: q = (S[0] + (E[0] - S[0]) * .75, S[1] + (E[1] - S[1]) * .75); F.add(Lay(r).limb([S, E, (E[0] + (Hd[0] - E[0]) * .55, E[1] + (Hd[1] - E[1]) * .55)] if lg >= 8 else [S, q], 4, r))
def punho(F, c, p, dark=False):
    s = SKIN[c.get("hand", c["skin"])]; s = far(s) if dark else s; x, y = round(p[0]), round(p[1]); F.add(Lay(s).flat(x - 1, y - 1, x + 1, y + 1, s[1]).dots([(x - 1, y - 1), (x, y - 1)], s[0]).dots([(x + 1, y + 1), (x + 1, y)], s[2]))

# ---------------------------------------------------------------- ferramentas: forma em (u ao longo do cabo, v para o lado do corte)
def cabo(u, v, L, w=1.0): return WOOD[0 if v < -.2 else 1 if v < .5 else 2] if 0 <= u <= L and abs(v) <= w else None
def f_machado(u, v):
    if -2.6 <= v <= 1.4 and 15.4 <= u <= 20: return RED[1] if v > -1.4 else RED[2]
    if 1.4 < v <= 8 and abs(u - 17.7) <= 2 + (v - 1) * .42 - max(0, v - 6.6) * .5: return STEEL[0] if v > 6.4 else STEEL[1] if v > 4 else RED[2] if v < 2.6 else STEEL[2]
    return cabo(u, v, 20.5)
def f_picareta(u, v):
    m = 19 - v * v * .062; e = 1.9 - abs(v) * .13
    if abs(v) <= 10 and abs(u - m) <= e: return STEEL[0] if abs(v) > 8 or u > m + .5 else STEEL[2] if abs(v) > 2 else STEEL[3]
    if abs(v) <= 2 and 16.6 <= u <= 20.4: return STEEL[2]
    return cabo(u, v, 20)
def f_enxada(u, v):
    if -1.6 <= v <= 1.6 and 17.6 <= u <= 20.4: return STEEL[3]
    m = 19 - v * .42
    if 1 < v <= 9.4 and abs(u - m) <= (1.0 if v < 4 else 1.7): return STEEL[0] if v > 8 else STEEL[1] if u > m else STEEL[2]
    return cabo(u, v, 19)
def f_pa(u, v):
    if 15 <= u <= 24.5 and abs(v) <= (3.9 if u < 20.5 else 3.9 - (u - 20.5) * .8): return STEEL[3] if abs(v) < .7 and u < 20 else STEEL[0] if v < -2 else STEEL[1] if v < 1 else STEEL[2]
    if -1.4 <= u <= .8 and abs(v) <= 2.6: return WOOD[1]
    return cabo(u, v, 15.5)
def f_foice(u, v):
    if 0 <= v <= 14:
        m = 20.4 - (v / 14) ** 2 * 9; e = 1.9 * (1 - v / 15) ** .7
        if abs(u - m) <= e: return STEEL[0] if u < m - e * .1 else STEEL[2]
    if 7 <= u <= 8.6 and 0 <= v <= 3.4: return WOOD[2]
    return cabo(u, v, 21)
def f_martelo(u, v):
    if 9.6 <= u <= 14 and -4 <= v <= 4.6: return STEEL[0] if v > 3.4 else STEEL[1] if u > 12.6 else STEEL[3] if v < -2.6 else STEEL[2]
    return cabo(u, v, 13)
def f_regador(x, y):   # bico para a esquerda
    if -4 <= x <= 4 and -3 <= y <= 4: return TEAL[0] if x < -2.4 or y < -2 else TEAL[1] if x < 2 else TEAL[2]
    if -10 <= x < -4 and abs(y - (2.4 + (x + 4) * .82)) <= 1.1: return TEAL[2]
    if -12 <= x < -9.4 and -5.4 <= y <= -.6: return TEAL[0] if x < -10.8 else TEAL[1]
    if 3 <= x <= 8.6 and -5.4 <= y <= 3 and 4.0 <= math.hypot((x - 3.6), (y + 1.4)) <= 5.6: return TEAL[3]
    if -3 <= x <= 4 and -6 <= y < -3 and abs(math.hypot(x - .4, y + 2.6) - 3.2) < .7: return TEAL[3]
SHAPE = dict(machado=f_machado, picareta=f_picareta, enxada=f_enxada, pa=f_pa, foice=f_foice, martelo=f_martelo)
def eixo(th, L=1.): a = math.radians(th); return (-math.cos(a) * L, -math.sin(a) * L)
def ferramenta(F, k, G, th, L=1., vira=1, pega=2.4):
    """th: 0 aponta para a esquerda, 90 para cima. L encurta (perspectiva). G = mão de trás, em u = pega"""
    a = math.radians(th); ex, ey = -math.cos(a), -math.sin(a); nx, ny = -math.sin(a) * vira, math.cos(a) * vira; lay = Lay(WOOD if k != "x" else STEEL); fn = SHAPE[k]
    lay.line = hx("#1e1620")
    for y in range(-OY, CH_ - OY):
        for x in range(-OX, CW - OX):
            dx, dy = x - G[0], y - G[1]; u = (dx * ex + dy * ey) / L + pega; v = dx * nx + dy * ny
            if -3 < u < 27 and abs(v) < 16:
                c = fn(u, v)
                if c: lay.p[(x, y)] = c
    F.add(lay)
def ponta(G, th, L, u, v=0, vira=1, pega=2.4): a = math.radians(th); return (G[0] - math.cos(a) * (u - pega) * L - math.sin(a) * v * vira, G[1] - math.sin(a) * (u - pega) * L + math.cos(a) * v * vira)
def regador(F, G, inc):
    a = math.radians(inc); lay = Lay(TEAL)
    for y in range(-OY, CH_ - OY):
        for x in range(-OX, CW - OX):
            dx, dy = x - G[0], y - G[1]; c = f_regador(dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a))
            if c: lay.p[(x, y)] = c
    F.add(lay)

# ---------------------------------------------------------------- efeitos (com transparência, por cima ou por baixo)
FX = {}
def fx(x, y, c, a=255): FX[(round(x), round(y))] = hx(c) + (a,)
def rastro(G, a0, a1, r0, r1, L0=1., L1=1., cor="#ffffff"):
    n = 60
    for i in range(n + 1):
        k = i / n; th = math.radians(a0 + (a1 - a0) * k); L = L0 + (L1 - L0) * k
        for q in range(int(r0 * 2 + (r1 - r0) * (1 - k) * 1.6), int(r1 * 2) + 1):
            r = q / 2; al = int(30 + 190 * k * k * (.35 + .65 * (r - r0) / max(1, r1 - r0)))
            if al > 60: fx(G[0] - math.cos(th) * r * L, G[1] - math.sin(th) * r * L, cor if k > .55 else "#cfe0f8", 90 if al < 110 else 150 if al < 170 else 215)
def faisca(x, y, c="#fff2a0", n=5):
    for i in range(1, n + 1):
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): fx(x + a * i, y + b * i, "#ffffff" if i < 3 else c)
        if i < n - 1:
            for a, b in ((1, 1), (-1, 1), (1, -1), (-1, -1)): i > 1 and fx(x + a * i, y + b * i, c)
    fx(x, y, "#ffffff")
def torrao(x, y, L=((0, 0, 1),)):
    for a, b, s in L:
        for i in range(-s, s + 1):
            for j in range(-s, s + 1):
                if abs(i) + abs(j) <= s + (s > 1): fx(x + a + i, y + b + j, ("#b88858" if i + j < 0 else "#8c5c3a" if i + j < 2 else "#5c3826"))
def agua(x, y, k, chao, larg=1):
    """fios de água caindo do crivo até o chão"""
    for j in range(3):
        for i in range(0, 26):
            yy = y + i * 1.0; xx = x - j * 2.2 * larg - i * (.18 + .1 * j) * larg
            if yy > chao: break
            if (i + k * 3 + j * 4) % 6 < 4: fx(xx, yy, "#ffffff" if (i + k * 3 + j * 4) % 6 == 0 else "#9adcf8" if j % 2 else "#58b4ec", 235)
    for j, (a, b) in enumerate(((-5, 0), (-2, -2), (2, -1), (4, 0), (-7, -2))):
        if (j + k) % 3: fx(x - 4 * larg + a, chao + b, "#d8f4ff", 230); fx(x - 4 * larg + a + 1, chao + b, "#74c4f0", 200)

# ---------------------------------------------------------------- roteiro de cada golpe
# lado: (mão de trás, ângulo, inclinação do corpo, quanto abaixa, pés). frente e costas: + encurtamento e se fica atrás do corpo
def golpe(ini, sobe, topo, desce, bate, volta, fim): return [ini, sobe, topo, topo, desce, bate, bate, volta] if fim is None else [ini, sobe, topo, desce, bate, bate, volta, fim]
PES = (8, 18)
LADO = {   # G, th, lean, dy
    "machado": [((14, 30), 78, 0, 0), ((18, 27), 118, -1, 0), ((20, 24), 146, -2, 0), ((21, 24), 152, -3, 1), ((13, 24), 52, 2, 1), ((9.5, 27), -4, 4, 2), ((10, 27), 0, 4, 2), ((13, 29), 40, 1, 0)],
    "picareta": [((13, 31), 70, 0, 0), ((14, 21), 108, 0, 0), ((16, 11), 138, -2, 0), ((17, 11), 150, -3, 0), ((10, 16), 66, 2, 1), ((8.5, 28), -22, 5, 2), ((8.5, 27.5), -14, 5, 2), ((12, 30), 32, 2, 1)],
    "enxada": [((13, 31), 70, 0, 0), ((14, 22), 104, 0, 0), ((15, 13), 130, -2, 0), ((16, 13), 138, -2, 0), ((10, 18), 60, 2, 1), ((9, 28), -26, 5, 2), ((11.5, 28.5), -30, 3, 2), ((15, 30), -22, 1, 1)],
    "pa": [((15, 22), -48, 1, 0), ((16, 17), -52, 0, 0), ((11.5, 25), -56, 4, 2), ((11, 27), -58, 5, 2), ((14, 31), -22, 3, 2), ((14, 27), 22, 0, 0), ((14, 22), 58, -2, 0), ((14, 26), 20, 0, 0)],
    "foice": [((14, 28), 60, 0, 0), ((18, 26), 120, -1, 0), ((20, 26), 150, -3, 1), ((20, 27), 158, -3, 1), ((13, 27), 30, 2, 2), ((9, 29), -34, 5, 2), ((12, 31), -62, 4, 2), ((13, 30), -20, 1, 1)],
    "martelo": [((10, 27), 70, 0, 0), ((13, 19), 104, -1, 0), ((8, 28), 6, 3, 1), ((8.5, 25), 34, 2, 1), ((13, 18), 108, -1, 0), ((7.5, 29), 0, 4, 2), ((7.5, 28.5), 5, 4, 2), ((10, 27), 50, 1, 0)]}
FRENTE = {   # G, th, L, lean x, dy, atrás
    "machado": [((18, 30), 118, .9, 0, 0, 0), ((21, 26), 140, 1, 1, 0, 0), ((23, 22), 146, 1, 1, 0, 0), ((23.5, 22), 150, 1, 1, 0, 0), ((19, 25), 60, .7, 0, 1, 0), ((18, 28), -62, .85, -1, 2, 0), ((18, 28), -58, .85, -1, 2, 0), ((18, 30), -20, .7, 0, 0, 0)],
    "picareta": [((17, 31), 104, .8, 0, 0, 0), ((16, 17), 96, 1, 0, 0, 0), ((16, 8), 82, .8, 0, 0, 1), ((16, 7), 78, .65, 0, 0, 1), ((16, 17), 84, .5, 0, 1, 0), ((16, 28), -88, .85, 0, 2, 0), ((16, 27.5), -86, .8, 0, 2, 0), ((16, 30), -70, .5, 0, 1, 0)],
    "enxada": [((17, 31), 104, .8, 0, 0, 0), ((16, 18), 96, 1, 0, 0, 0), ((16, 9), 84, .85, 0, 0, 1), ((16, 8), 80, .7, 0, 0, 1), ((16, 18), 84, .5, 0, 1, 0), ((16, 28), -88, .8, 0, 2, 0), ((16, 26.5), -88, .7, 0, 2, 0), ((16, 29), -76, .5, 0, 1, 0)],
    "pa": [((16, 25), -80, .75, 0, 0, 0), ((16, 20), -82, .8, 0, 0, 0), ((16, 27), -88, .8, 0, 2, 0), ((16, 28), -88, .72, 0, 2, 0), ((18, 29), -60, .6, 0, 2, 0), ((20, 27), 10, .8, 0, 0, 0), ((20, 24), 44, 1, 1, 0, 0), ((18, 26), -30, .7, 0, 0, 0)],
    "foice": [((18, 29), 130, .9, 0, 0, 0), ((22, 27), 165, 1, 1, 0, 0), ((23, 27), 186, 1, 2, 1, 0), ((23, 27), 192, 1, 2, 1, 0), ((17, 28), 262, .8, 0, 2, 0), ((10, 28), 338, 1, -2, 2, 0), ((9, 27), 352, 1, -2, 2, 0), ((14, 29), 300, .75, 0, 0, 0)],
    "martelo": [((22, 27), 100, 1, 0, 0, 0), ((23, 17), 96, 1, 0, 0, 0), ((21, 29), -60, .7, 0, 1, 0), ((22, 25), 80, .5, 0, 1, 0), ((23, 16), 96, 1, 0, 0, 0), ((20, 30), -66, .75, 0, 2, 0), ((20, 29.5), -58, .75, 0, 2, 0), ((22, 27), 70, .7, 0, 0, 0)]}
COSTAS = {   # o golpe sai ao lado da cabeça, para a frente (alto da tela)
    "machado": [((12, 28), 48, .9, 0, 0, 1), ((9, 24), 30, 1, -1, 0, 0), ((7, 20), 24, 1, -1, 0, 0), ((7, 20), 16, 1, -2, 0, 0), ((14, 14), 78, 1, 0, 0, 1), ((21, 12), 108, 1, 1, 1, 1), ((21, 12.5), 104, 1, 1, 1, 1), ((22, 20), 112, .9, 0, 0, 1)],
    "picareta": [((21, 27), 112, .9, 0, 0, 1), ((18, 17), 96, 1, 0, 0, 0), ((17, 7), -76, .75, 0, 0, 0), ((17, 7), -72, .85, 0, 0, 0), ((18, 8), 96, .75, 0, 0, 0), ((21, 13), 100, 1, 0, 1, 1), ((21, 13.5), 98, 1, 0, 1, 1), ((22, 21), 108, .9, 0, 0, 1)],
    "enxada": [((21, 27), 112, .9, 0, 0, 1), ((18, 17), 96, 1, 0, 0, 0), ((17, 7), -76, .7, 0, 0, 0), ((17, 7), -72, .8, 0, 0, 0), ((18, 8), 96, .75, 0, 0, 0), ((22, 12), 102, 1, 0, 1, 1), ((22, 16), 102, 1, 0, 1, 1), ((22, 21), 108, .9, 0, 0, 1)],
    "pa": [((22, 24), 112, .9, 0, 0, 1), ((22, 27), 112, .9, 0, 0, 1), ((22, 17), 106, .95, 1, 1, 1), ((22, 15), 106, .95, 1, 1, 1), ((22, 20), 118, .9, 0, 1, 1), ((20, 26), 150, 1, 0, 0, 0), ((19, 24), 128, 1, -1, 0, 0), ((21, 26), 118, .9, 0, 0, 1)],
    "foice": [((12, 28), 40, .95, 0, 0, 1), ((9, 27), 15, 1, -1, 0, 0), ((8, 27), -6, 1, -2, 1, 0), ((8, 27), -12, 1, -2, 1, 0), ((14, 13), 86, 1, 0, 1, 1), ((22, 22), 156, 1, 2, 1, 1), ((22, 25), 172, 1, 2, 1, 1), ((19, 27), 130, .9, 0, 0, 1)],
    "martelo": [((6, 25), 72, 1, 0, 0, 1), ((6, 16), 80, 1, 0, 0, 0), ((5, 12), 74, 1, 0, 0, 1), ((5, 17), 60, 1, 0, 0, 1), ((6, 15), 80, 1, 0, 0, 0), ((4.5, 10), 76, 1, -1, 1, 1), ((4.5, 10.5), 72, 1, -1, 1, 1), ((6, 22), 66, 1, 0, 0, 1)]}
BATE = {"machado": 5, "picareta": 5, "enxada": 5, "pa": 2, "foice": 4, "martelo": 5}
OLHO = {5}

def corpo(c, d, f, dy, lean, blink):
    """boneco sem braços, já inclinado. Devolve Fig e a função que inclina um ponto"""
    now.update(dy=dy, d=d); F = t.Fig(); c["fn"](F, "l" if d == "l" else d, 0, c, dy, blink)
    if c.get("post"): c["post"](F)
    top = 34 + dy; inc = (lambda y: -round(lean * max(0, top - y) / 14)) if d == "l" else (lambda y: round(lean * min(1, max(0, top - y) / 12)))
    G = t.Fig(); G.g = {(x + inc(y), y): col for (x, y), col in F.g.items()}; return G, inc
def render(cid, k, d, f):
    c = t.CH[cid]; FX.clear(); now.update(pes=PES, abre=True); atras = t.Fig(); B = t.Fig(); under = None
    if k in LADO:
        if d == "l": G, th, lean, dy = LADO[k][f]; L, bk = 1., 0
        else: G, th, L, lean, dy, bk = (FRENTE if d == "d" else COSTAS)[k][f]
        vira = -1 if d != "l" and k == "foice" and (d == "d") else -1 if d == "u" and k in ("machado", "foice") else 1
        F, inc = corpo(c, d, f, dy, lean, f == BATE[k]); um = k == "martelo"; G = (G[0], G[1] + (dy if d == "l" else 0) * .5)
        H1 = G; H2 = ponta(G, th, L, 9.4 if k != "pa" else 9.8); y = 25 + dy; h0 = BATE[k]
        if f == h0 and k != "pa":   # rastro do quadro anterior até aqui
            a0 = (LADO[k][2] if d == "l" else (FRENTE if d == "d" else COSTAS)[k][2])[1]; R1 = {"foice": 20, "martelo": 13}.get(k, 19); R0 = R1 - {"foice": 9, "martelo": 4}.get(k, 6)
            a1 = th
            if d == "u" and k in ("picareta", "enxada"): a0 = 176; a1 = 100
            if d == "d" and k in ("picareta", "enxada"): a0, a1 = 60, -88
            if d == "l" or k in ("machado", "foice") or (d == "d"): rastro((G[0] + (2 if d == "l" else 0), G[1]), a0 if abs(a0 - a1) < 175 else a1 + math.copysign(170, a0 - a1), a1, R0, R1, .75 if d != "l" and k not in ("foice",) else 1, L)
        P = t.Fig()
        if d == "l":
            S = (16 + inc(25 + dy), y); S2 = (S[0] - 2.4, y)
            if not um: braco(atras, c, S2, H2, -1 if H2[1] > y - 4 else 1, True)
            ferramenta(P, k, G, th, L, vira); not um and punho(P, c, H2, True); braco(P, c, S, H1, -1 if H1[1] > y - 4 else 1); punho(P, c, H1)
            if um: braco(atras, c, S2, (S[0] - 4, y + 6), -1, True)
        else:
            m = 1 if d == "d" else -1; A, Bb = (8 + inc(y), y), (23.5 + inc(y), y); lo, hi = (Bb, A) if G[0] >= 15.5 else (A, Bb)
            ferramenta(P, k, G, th, L, vira)
            if um: braco(P, c, Bb if d == "d" else A, H1, 1 if d == "d" else -1); q = A if d == "d" else Bb; braco(atras if d == "u" else P, c, q, (q[0] + (.6 if d == "d" else -.6), y + 7.4), 1 if q is A else -1)
            else:
                for S, Hd in ((lo, H1), (hi, H2)): braco(P, c, S, Hd, (1 if S is A else -1) * (1 if Hd[1] > y else -1)); punho(P, c, Hd)
            um and punho(P, c, H1)
        layers = [atras, P, F] if bk else [atras, F, P]
        if bk and d == "d": layers = [atras, P, F]
        # impacto
        tip = ponta(G, th, L, {"machado": 17.7, "picareta": 17, "enxada": 15.5, "foice": 14, "martelo": 11.8, "pa": 24}[k], {"machado": 8, "picareta": 9.5, "enxada": 9, "martelo": 5}.get(k, 0), vira)
        if d != "l": tip = ponta(G, th, L, {"martelo": 13}.get(k, 20))
        if f == h0 or (k == "martelo" and f == 2):
            if k in ("picareta", "martelo", "machado"): faisca(tip[0], tip[1], "#ffe27a" if k != "machado" else "#f0c890", 5 if f == h0 else 3)
            if k == "enxada": torrao(tip[0], tip[1], ((-4, -3, 1), (3, -4, 1), (-7, -1, 0), (6, -2, 0), (0, -6, 0)))
            if k == "pa": torrao(tip[0], tip[1], ((-4, -2, 0), (4, -2, 0)))
        if f == h0 + 1:
            if k == "picareta":
                for a, b in ((-6, -4), (5, -5), (-9, -1), (8, -2)): fx(tip[0] + a, tip[1] + b, "#ffffff"); fx(tip[0] + a + 1, tip[1] + b, "#b4bccc")
            if k == "machado":
                for a, b in ((-5, -5), (4, -6), (-2, -8), (6, -3)): fx(tip[0] + a, tip[1] + b, "#f0c890"); fx(tip[0] + a + 1, tip[1] + b, "#b07848")
            if k == "enxada": torrao(tip[0], tip[1], ((-5, -5, 0), (5, -6, 1), (-1, -8, 0)))
            if k == "foice":
                for a, b in ((-3, -4), (3, -7), (-7, -8), (7, -3), (0, -10)): fx(tip[0] + a, tip[1] + b, "#a4e070"); fx(tip[0] + a + 1, tip[1] + b + 1, "#4c9c48")
        if k == "pa":
            b0 = ponta(G, th, L, 20.5, 0)
            if f in (4, 5): torrao(b0[0], b0[1] - 2, ((0, 0, 3), (-3, 1, 1), (3, 1, 1)))
            if f == 6: torrao(b0[0] - (6 if d != "u" else -6), b0[1] - 5, ((0, 0, 2), (5, -2, 1), (-4, 3, 1), (2, 5, 0)))
            if f == 7: torrao(b0[0] - (12 if d != "u" else -12), b0[1] + 4, ((0, 0, 1), (4, 3, 0), (-4, 4, 0)))
    elif k == "regador":
        INC = [0, 6, 22, 34, 36, 36, 34, 10][f]; ALT = [0, -3, -4, -3, -3, -3, -3, -1][f]; jato = f in (3, 4, 5, 6); lean = [0, 0, 1, 2, 2, 2, 2, 0][f]; now["pes"] = (10, 17); now["abre"] = False
        F, inc = corpo(c, d, f, 0, lean if d == "l" else 0, False); y = 25; P = t.Fig()
        if d == "l":
            G = (5.5 - lean * .5, 30 + ALT); S = (16 + inc(25), y); q = math.radians(INC); alca = (G[0] + 1, G[1] - 5.6); tras = (G[0] + 7 * math.cos(q), G[1] - .5 - 7 * math.sin(q)); braco(atras, c, (S[0] - 2.4, y), alca, -1, True); regador(P, G, INC); punho(P, c, alca, True); braco(P, c, S, tras, -1); punho(P, c, tras); layers = [atras, F, P]
            if jato: agua(G[0] - 11 * math.cos(q) + 1, G[1] - 3 + 11 * math.sin(q) + 1, f, 44)
        elif d == "d":
            G = (17.5, 30 + ALT); q = math.radians(INC); regador(P, G, INC); alca = (G[0], G[1] - 5.6); tras = (G[0] + 6.6 * math.cos(q), G[1] - .5 - 6.6 * math.sin(q)); braco(P, c, (8, y), alca, 1); punho(P, c, alca); braco(P, c, (23.5, y), tras, -1); punho(P, c, tras); layers = [atras, F, P]
            if jato: agua(G[0] - 11 * math.cos(q) + 1, G[1] - 3 + 11 * math.sin(q) + 1, f, 49, .5)
        else:
            G = (4, 19 + ALT); q = math.radians(INC); regador(atras, G, INC); braco(P, c, (8, y), (4.5, y - 3 + ALT * .5), 1); braco(atras, c, (23.5, y), (21, y + 5), -1); layers = [atras, F, P]
            if jato: agua(G[0] - 11 * math.cos(q) + 1, G[1] - 3 + 11 * math.sin(q) + 1, f, 24, .5)
    elif k == "sementes":
        A = [(-40, 5), (-60, 4), (-150, 7), (-165, 8), (-30, 8.6), (10, 9), (28, 9), (-25, 7)][f]; lean = [0, 0, -1, -2, 1, 3, 3, 1][f]; dy = [0, 0, 0, 0, 1, 1, 1, 0][f]; now["pes"] = (10, 18) if f > 3 else (11, 16); now["abre"] = False
        F, inc = corpo(c, d, f, dy, lean if d == "l" else 0, False); y = 25 + dy; P = t.Fig()
        saco = lambda x, q: P.add(Lay(PANO).spans(q, [(x - 1, x + 1), (x - 2, x + 2), (x - 3, x + 3), (x - 3, x + 3), (x - 2, x + 2)], PANO).dots([(x - 1, q), (x, q), (x + 1, q)], "#7a4a2c"))
        if d == "l":
            S = (16 + inc(25), y); saco(round(S[0]) - 5, y + 4); braco(atras, c, (S[0] - 2.4, y), (S[0] - 5, y + 6), -1, True); e = eixo(A[0], A[1]); Hd = (S[0] + e[0], S[1] + e[1]); f < 2 and (Hd := (S[0] - 5, y + 4 + f)); braco(P, c, S, Hd, -1); punho(P, c, Hd); layers = [atras, F, P]
            if f in (4, 5, 6, 7):
                for i in range(9): z = (f - 3.6) / 3.4; vx = 5 + i * 1.5; fx(Hd[0] - vx * z * 1.3 - 1, Hd[1] + (i % 3 - 1) * 2 - (5 - i % 4) * z * 2.4 + 20 * z * z, "#fff0b8" if i % 2 else "#e0a850")
        else:
            m = 1 if d == "d" else -1; X = 15.5; S = (23.5, y) if d == "d" else (8, y); O_ = (8, y) if d == "d" else (23.5, y); alvo = [(13, 31), (13, 32), (26, 28), (28, 26), (22, 31), (14, 33), (8, 31), (16, 31)][f]; Hd = (alvo[0] if d == "d" else 31.5 - alvo[0], alvo[1] - (0 if d == "d" else 5))
            sx = 11 if d == "d" else 20
            if d == "d": saco(sx, y + 4)
            braco(P if d == "d" else atras, c, O_, (sx + (0 if d == "d" else 1), y + 7), m); braco(P if d == "d" or f in (2, 3) else atras, c, S, Hd, -m); (d == "d" or f in (2, 3)) and punho(P, c, Hd); layers = [atras, F, P]
            if f in (4, 5, 6, 7):
                for i in range(10): z = (f - 3.6) / 3.4; fx(X + m * (9 - i * 2.2) * ((.5 + z * .8) if d == "d" else 1.5 + z * .5), Hd[1] + 6 + 14 * z + i % 3 * 2 if d == "d" else 6 - 26 * z + 17 * z * z + i % 3 * 2, "#fff0b8" if i % 2 else "#e0a850")
    else:   # mao: abaixa, pega, levanta
        dy = [1, 3, 4, 4, 4, 3, 1, 0][f]; lean = [1, 5, 8, 8, 8, 5, 1, 0][f]; now["pes"] = (10, 18); now["abre"] = True
        F, inc = corpo(c, d, f, dy, lean if d == "l" else 0, False); y = 25 + dy; P = t.Fig()
        H_ = [(8, 32), (5, 37), (3, 41), (2, 42), (3, 41), (5, 35), (8, 28), (9, 29)][f]
        if d == "l": S = (16 + inc(25 + dy), y); braco(atras, c, (S[0] - 2.4, y), (H_[0] - 2, H_[1] - 1), -1, True); punho(atras, c, (H_[0] - 2, H_[1] - 1), True); braco(P, c, S, H_, -1); punho(P, c, H_); layers = [atras, F, P]; tip = (H_[0] - 2, H_[1] + 2)
        else:
            yy = [31, 36, 39, 40, 39, 34, 27, 29][f]; w = [5, 3.6, 3, 2.6, 2.4, 2.6, 2.6, 5][f]
            if d == "d":
                for S, x, s in (((8, y), 15.5 - w, 1), ((23.5, y), 15.5 + w, -1)): braco(P, c, S, (x, yy), s); punho(P, c, (x, yy))
                tip = (15.5, 44)
            else:
                for S, x, s in (((8, y), 10, 1), ((23.5, y), 21, -1)): braco(atras, c, S, (x, min(yy, y + 8)), s)
                tip = (15.5, 22)
            layers = [atras, F, P]
        if f == 4:
            for a, b in ((-6, -4), (6, -5), (-3, -8), (4, -9)): fx(tip[0] + a, tip[1] + b, "#ffffff"); fx(tip[0] + a, tip[1] + b + 1, "#a4e070")
    im = Image.new("RGBA", (CW, CH_)); pt = im.load()
    baixo = k in LADO and BATE[k] == f and d == "u"
    def pinta_fx():
        for (x, y), col in FX.items():
            X, Y = x + OX, y + OY
            if 0 <= X < CW and 0 <= Y < CH_:
                b = pt[X, Y]
                if b[3] and col[3] < 255: a = col[3] / 255; pt[X, Y] = tuple(round(b[i] * (1 - a) + col[i] * a) for i in range(3)) + (255,)
                else: pt[X, Y] = col
    if baixo or (k in ("regador", "sementes", "pa") and d == "u"): pinta_fx()
    for F in layers:
        for (x, y), col in F.g.items():
            X, Y = x + OX, y + OY
            if 0 <= X < CW and 0 <= Y < CH_: pt[X, Y] = col + (255,)
    if not (baixo or (k in ("regador", "sementes", "pa") and d == "u")): pinta_fx()
    return im
def folha(cid):
    out = Image.new("RGBA", (CW * 24, CH_ * len(TOOLS)))
    for r, k in enumerate(TOOLS):
        for j, d in enumerate("dlu"):
            for i in range(8): out.paste(render(cid, k, d, i), ((j * 8 + i) * CW, r * CH_))
    return out
if __name__ == "__main__":
    D = "assets/chalet/ferramentas"; ids = sys.argv[2].split(",") if len(sys.argv) > 2 else t.ORDER
    if len(sys.argv) > 2 and sys.argv[1] == "so":   # so: grava apenas os ids dados
        for i in ids: folha(i).quantize(255, method=2, dither=0).save(f"{D}/{i.replace(':', '-')}.png", optimize=True)
    elif len(sys.argv) > 1:
        L = [folha(i) for i in ids]; p = Image.new("RGBA", (L[0].width, L[0].height * len(L)), (112, 160, 96, 255))
        for i, q in enumerate(L): p.alpha_composite(q, (0, i * q.height))
        p.save(sys.argv[1])
    else:
        os.makedirs(D, exist_ok=True)
        for i in ids: folha(i).quantize(255, method=2, dither=0).save(f"{D}/{i.replace(':', '-')}.png", optimize=True)
