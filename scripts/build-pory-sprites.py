#!/usr/bin/env python3
"""Pory (Pory.Dex) em pixel art 2D, de frente, a partir do desenho enviado pelo Mestre.
Um esqueleto só gera todos os quadros: o corpo gira no próprio eixo (frente, lado e costas), amassa, estica e rola;
as asas dobram; olhos, bico e tela mudam. Nada é ampliado: cada quadro é pintado no tamanho final.
   assets/pory/pory.png       128×128 por quadro, uma linha por animação de ANIM (painel)
   assets/pory/pory-mini.png  88×84 por quadro, as mesmas linhas (mapa)
   assets/pory/pory-icone.png 32×32, o botão da barra
   assets/pory/pory-canto.png 112×108, o Pory que espia no canto da tela (CANTO)
   scripts/pory-anim-v8.js    quantos quadros tem cada linha e a velocidade (gerado aqui)
Conferir: build-pory-sprites.py saida.png [animações] [zoom]"""
import json, math, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
B = [H(c) for c in ("#c4e8f2", "#7cc4e0", "#50a4c9", "#3c84a8", "#2a6080")]
R = [H(c) for c in ("#f4b4c0", "#ea7a8a", "#dd5a6c", "#b4405a", "#7c3048")]
Y = [H(c) for c in ("#fff0c4", "#ffdc8c", "#fdca69", "#d49a3c", "#94682c")]
S = [H(c) for c in ("#f6fafc", "#c0d6e6", "#90b1ca", "#7296b4", "#54789a")]
G = [H(c) for c in ("#e4fff0", "#a4f4cc", "#58d8a0", "#38b080", "#1c7c5c")]
PUP = H("#46464e"); INK = H("#161c2e"); WH = (255, 255, 255)
sin, cos, pi = math.sin, math.cos, math.pi; TAU = 2 * pi
CX, CY, BOT, DEP = 1053, 500, 932, 170          # centro, meio, pé e espessura no desenho original
FACE = [(1018, 46), (1088, 46), (1106, 168), (1236, 168), (1274, 214), (1274, 800), (1244, 850), (1196, 892), (1130, 922), (1053, 932), (976, 922), (910, 892), (862, 850), (832, 800), (832, 214), (870, 168), (1000, 168)]
SCR = [(894, 228), (1212, 228), (1238, 262), (1238, 716), (1206, 756), (900, 756), (868, 716), (868, 262)]

def poly(L, X, Yy):
    m = np.zeros(X.shape, bool)
    for (xa, ya), (xb, yb) in zip(L, L[1:] + L[:1]):
        if ya == yb: continue
        k = (ya <= Yy) != (yb <= Yy); m ^= k & (X < xa + (Yy - ya) * (xb - xa) / (yb - ya))
    return m
def inner(m):
    n = m.copy(); n[1:] &= m[:-1]; n[:-1] &= m[1:]; n[:, 1:] &= m[:, :-1]; n[:, :-1] &= m[:, 1:]; return n
GLY = {  # letrinhas da tela e enfeites
    "z": ["111", "001", "010", "111"], "!": ["1", "1", "0", "1"], "?": ["11", "01", "10", "00", "10"], "nota": ["0011", "0101", "0100", "1100", "1100"], "cor": ["01010", "11111", "11111", "01110", "00100"], "est": ["00100", "01110", "11111", "01110", "01010"], "tri": ["1000", "0001", "1000", "0001"], "tri2": ["10010", "00100", "00010", "10010"],
    ":(": ["00001", "01010", "00010", "01010", "00001"], ":P": ["010100", "010100", "000000", "111111", "000110", "000110"], "brilho": ["010", "111", "010"], "gota": ["010", "111", "111"]}

class P:   # uma pose. tudo que não for dito fica parado
    D = dict(x=0, y=0, sx=1, sy=1, roll=0, yaw=0, al=.35, ar=.35, bl=0, br=0, eye="ok", lx=0, ly=0, beak=0, scr="ok", sh=.3, tongue=0, spin=0, fx=(), slide=0, big=1, blush=0, solto=0)
    def __init__(s, **k): s.__dict__.update(P.D); s.__dict__.update(k)

def enfeites(im, fx, ox, oy, e, z):
    """estrelas, notas, corações e Zs: posição a partir do meio do corpo"""
    HH, W = im.shape[:2]
    for n, x, y, c in fx:
        g = GLY[n]; x0, y0 = round(ox + x * e) - len(g[0]) // 2, round(oy + y * e) - len(g) // 2; pts = [(x0 + i * z + a_, y0 + j * z + b_) for j, r in enumerate(g) for i, c_ in enumerate(r) if c_ == "1" for a_ in range(z) for b_ in range(z)]; S_ = set(pts)
        for (a_, b_) in pts:
            for d_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                r_ = (a_ + d_[0], b_ + d_[1])
                if r_ not in S_ and 0 <= r_[0] < W and 0 <= r_[1] < HH: im[r_[1], r_[0]] = (*INK, 255)
        for (a_, b_) in pts:
            if 0 <= a_ < W and 0 <= b_ < HH: im[b_, a_] = (*c, 255)

def render(p, W=128, HH=128, k=.088, ox=64, oy=76):
    im = np.zeros((HH, W, 4), np.uint8); yy, xx = np.mgrid[0:HH, 0:W]; small = k < .07
    def put(m, c): im[m] = (*c, 255)
    if small: tx, ty = p.x * k / .088, p.y * k / .088
    else: tx, ty = p.x, p.y
    cr, sr = cos(p.roll), sin(p.roll)
    def fwd(X, Z_):   # desenho → tela
        X = X * p.sx; Yl = (BOT - (BOT - Z_) * p.sy) - CY; return ox + tx + (X * cr - Yl * sr) * k, oy + ty + (X * sr + Yl * cr) * k
    u, v = (xx + .5 - ox - tx) / k, (yy + .5 - oy - ty) / k; X0, Yv = (u * cr + v * sr) / p.sx, -u * sr + v * cr; Yl = BOT - (BOT - (Yv + CY)) / p.sy
    cy_, sy_ = cos(p.yaw), sin(p.yaw)
    if abs(cy_) < .05: cy_ = .05 if cy_ >= 0 else -.05
    # ---- asas: um leque de discos ao longo de uma linha que dobra
    def wing(sg):
        a = p.al if sg < 0 else p.ar; b = p.bl if sg < 0 else p.br; X, z = sg * 232 * cy_ , -sg * 232 * sy_; sq = max(.3, abs(cy_)) * (1 if cy_ > 0 else -1); q = np.zeros(xx.shape, bool); tip = q.copy(); hi = q.copy(); lo = q.copy(); wx, wy = X, 372.; n = 26; L = 372
        for i in range(n + 1):
            t = i / n; ang = a + b * t * 1.5; r = (30 + 62 * sin(min(1, t * 1.12) ** .85 * pi * .78)) * (1 if t < .86 else math.sqrt(max(.05, 1 - ((t - .86) / .15) ** 2 * .9))); px, py = fwd(wx, wy); rr = max(1.2, r * k * min(p.big, 1.15)); d = (xx + .5 - px) ** 2 + (yy + .5 - py) ** 2 <= rr * rr; q |= d
            if t > .66: tip |= d
            else: tip &= ~d
            hi |= (xx + .5 - px + rr * .45) ** 2 + (yy + .5 - py + rr * .45) ** 2 <= (rr * .5) ** 2; lo_ = d & ((xx + .5 - px + rr * .5) ** 2 + (yy + .5 - py + rr * .5) ** 2 > (rr * 1.15) ** 2); lo = (lo & ~d) | lo_
            wx += sg * sin(ang) * L / n * sq; wy += cos(ang) * L / n
        back = z < -40; C, T = (B, Y); put(q, C[3] if back else C[2]); (None if back else put(q & hi, C[1])); put(q & lo, C[3]); t_ = q & tip; put(t_, T[3] if back else T[2]); put(t_ & hi, T[2] if back else T[1]); put(t_ & lo, T[3]); return z, q
    def ink(q): put(q & ~inner(q), INK)
    def dwing(sg): z, q = wing(sg); o = np.zeros_like(q); o[1:] |= q[:-1]; o[:-1] |= q[1:]; o[:, 1:] |= q[:, :-1]; o[:, :-1] |= q[:, 1:]; put(o & ~q, INK)
    order = sorted((-1, 1), key=lambda sg: -sg * -sy_); zs = {sg: -sg * 232 * sy_ for sg in (-1, 1)}
    for sg in (-1, 1):
        if zs[sg] < 60 and not p.solto: dwing(sg)
    # ---- corpo: a frente, as costas e a lateral que aparece no giro
    sil = np.zeros(xx.shape, bool); D = DEP / 2; near = D if cy_ > 0 else -D
    for z in np.linspace(-D, D, 45): sil |= poly(FACE, (X0 - z * sy_) / cy_ + CX, Yl)
    X = (X0 - near * sy_) / cy_ + CX; fr = poly(FACE, X, Yl) if abs(cy_) > .3 else np.zeros(xx.shape, bool); side = sil & ~fr; red = Yl > 318
    lit = sy_ * (1 if cy_ > 0 else -1) < 0   # que lado aponta para a luz
    put(side & ~red, B[2] if lit else B[3]); put(side & red, R[2] if lit else R[3]); put(side & (np.abs(Yl - 318) < 12), Y[3])
    if side.any():   # friso no meio da lateral
        mid = np.zeros(xx.shape, bool)
        for z in (-12, 0, 12): mid |= poly(FACE, (X0 - z * sy_) / cy_ + CX, Yl)
        e = mid & ~inner(mid) & side; put(e & red, R[4] if not lit else R[3]); put(e & ~red, B[4] if not lit else B[3])
    blue = Yl < 318
    put(fr, R[2]); put(fr & blue, B[2]); put(fr & blue & (Yl < 262) & (X < 905), B[1]); put(fr & (Yl < 168) & (X < 1044), B[1]); put(fr & ~blue & (X < 852), R[1]); put(fr & ~blue & (X - (Yl - 700) * .5 < 905) & (Yl > 740), R[1]); put(fr & ~blue & (X + (Yl - 700) * .45 > 1262), R[3]); put(fr & blue & (X > 1248), B[3])
    back = cy_ < 0
    if back:
        X = 2 * CX - X; b = poly([(905, 400), (1200, 400), (1200, 700), (905, 700)], X, Yl) & fr; put(b, R[3]); put(inner(b), R[1]); put(inner(inner(b)), R[2])   # tampa
        for y0 in (450, 500, 550): put(fr & (X > 960) & (X < 1146) & (np.abs(Yl - y0) < 9), R[4])
        h = ((X - 1053) / 62) ** 2 + ((Yl - 640) / 50) ** 2 < 1; put(fr & h, Y[2]); put(fr & (np.abs(X - 1053) < 200) & (np.abs(Yl - 258) < 10), B[3])
        for q in (925, 1180): put(fr & ((X - q) ** 2 + (Yl - 785) ** 2 < 17 ** 2), R[4])
        ink(fr | sil)
    else:
        s = poly(SCR, X, Yl) & fr; Q = {"scan": G, "bug": B}.get(p.scr, S); put(s, Q[2]); d = (Yl + (X - CX) * .6 - 250 - (p.sh % 1) * 900)
        if p.scr in ("ok", "scan", "z", "nota", ":P", "cor", "!", "?"):
            put(s & (d > 0) & (d < 92), Q[0]); put(s & (d > 128) & (d < 168), Q[1])
        if p.scr == "scan": put(s & (((yy + int(p.sh * 16)) % 4) == 0), Q[3])
        if p.scr == "ruido": rg = np.random.RandomState(int(p.sh * 997)); n = rg.randint(0, 4, xx.shape); put(s, S[3]); put(s & (n == 0), S[0]); put(s & (n == 1), PUP); put(s & (n == 2), S[1])
        if p.scr in GLY or p.scr == "bug":
            g = GLY[":(" if p.scr == "bug" else p.scr]; cw = 26 if small else 24; w0, h0 = len(g[0]), len(g); u_, v_ = np.floor((X - CX + w0 * cw / 2) / cw).astype(int), np.floor((Yl - 485 + h0 * cw / 2) / cw).astype(int); ok = s & (u_ >= 0) & (u_ < w0) & (v_ >= 0) & (v_ < h0); a = np.array([[c == "1" for c in r] for r in g]); m = ok.copy(); m[ok] = a[v_[ok], u_[ok]]; put(m, {"cor": R[2], "bug": WH, ":P": PUP, "z": B[4], "nota": B[4], "!": R[3], "?": B[4]}[p.scr])
        e = s & ~inner(s); put(e, Q[4])
        # botão: o miolo gira com p.spin
        r2 = np.hypot(X - 1053, Yl - 752); put(fr & (r2 < 142), R[3]); put(fr & (r2 < 122), B[2]); put(fr & (r2 < 122) & (X + Yl < 1690), B[1]); put(fr & (r2 < 122) & (X + Yl > 1900), B[3]); put(fr & (r2 < 74), R[3]); put(fr & (r2 < 58), Y[2]); put(fr & (r2 < 58) & (X + Yl < 1775), Y[1])
        put(fr & (r2 < 128) & (np.abs((X - 1053) * sin(p.spin) + (Yl - 752) * cos(p.spin)) < 9), R[3])
        put(fr & ((X - 1216) ** 2 + (Yl - 800) ** 2 < 19 ** 2), Y[2])
        # óculos, olhos e bico
        put(fr & (np.abs(Yl - 312) < 9), Y[2]); put(fr & (np.abs(Yl - 326) < 6), Y[4])
        for sg in (-1, 1):
            ex = CX + sg * 121; ey = 306; g = 1.34 if p.eye in ("olhao", "vesgo") else 1; rx, ry = 56 * g, 82 * (1.16 if g > 1 else 1); a = ((X - ex) / rx) ** 2 + ((Yl - ey) / ry) ** 2; m = fr | sil; put(m & (a < 1), Y[2]); put(m & (a < 1) & (((X - ex + 12) / rx) ** 2 + ((Yl - ey + 14) / ry) ** 2 > 1), Y[3]); dx, dy = X - ex, Yl - ey; m &= a < 1; w = 13 if not small else 17
            if p.eye in ("ok", "olhao", "vesgo"):
                qx, qy = (p.lx * 16, p.ly * 22) if p.eye != "vesgo" else (-sg * 22, 20); rr = .55 if g > 1 else 1; pu = ((dx - qx) / (31 * rr)) ** 2 + ((dy - qy - 6) / (56 * rr)) ** 2 < 1; put(m & (a < .62) & ~pu, WH) if g > 1 else None; put(m & pu, PUP); put(m & (((dx - qx + 10) / 11) ** 2 + ((dy - qy + 20) / 15) ** 2 < 1), WH) if not small or g == 1 else None
            elif p.eye == "pisca": put(m & (np.abs(dy - 6) < w * .7) & (np.abs(dx) < 38), PUP)
            elif p.eye == "feliz": put(m & (np.abs(dy - 6 - np.abs(dx) * 1.1 + 12) < w) & (np.abs(dx) < 36), PUP)
            elif p.eye == "aperta": put(m & (np.abs(dx * sg * -1 - 18 + np.abs(dy - 4) * 1.3) < w * 1.1) & (np.abs(dy) < 40), PUP)
            elif p.eye == "dorme": put(m & (np.abs(dy - 22 + np.abs(dx) ** 1.6 * .05) < w * .8) & (np.abs(dx) < 40), PUP)
            elif p.eye == "tonto": an = np.arctan2(dy, dx) / TAU; rad = np.hypot(dx / 50, dy / 74) * 2.1; put(m & (((rad - an * sg + p.sh * 2) % 1) < .46), PUP)
            elif p.eye == "cor": put(m & ((np.hypot(np.abs(dx) - 17, dy + 12) < 20) | ((dy > -12) & (np.abs(dx) + (dy + 4) * .8 < 36))), R[2])
            elif p.eye == "est": an = np.arctan2(dx, -dy); put(m & (np.hypot(dx, dy) < 26 + 15 * np.cos(an * 5)), WH)
        o = p.beak
        if o > .05:
            m = fr & (((X - 1053) / 58) ** 2 + ((Yl - 356) / (18 + 62 * o)) ** 2 < 1) & (Yl > 350); put(m, R[4])
            if p.tongue: t = (((X - 1062) / 30) ** 2 + ((Yl - 390) / (26 + 62 * p.tongue)) ** 2 < 1) & (Yl > 366) & fr; put(t, R[1]); put(t & (np.abs(X - 1062) < 6), R[3])
        up = 16 * o; bk = poly([(972, 350 - up), (992, 326 - up), (1022, 306 - up), (1084, 306 - up), (1114, 326 - up), (1134, 350 - up), (1100, 372 - up * .7), (1006, 372 - up * .7)], X, Yl) & fr; put(bk, B[3]); put(bk & (Yl < 342 - up), B[1]); put(bk & ~inner(bk) & (Yl > 350 - up), B[4])
        if p.blush: 
            for sg in (-1, 1): put(s & (((X - CX - sg * 128) / 34) ** 2 + ((Yl - 412) / 17) ** 2 < 1), R[1])
        ink(sil)
    for sg in (-1, 1):
        if zs[sg] >= 60 and not p.solto: dwing(sg)
    a = im[..., 3] > 0; o = np.zeros_like(a); o[1:] |= a[:-1]; o[:-1] |= a[1:]; o[:, 1:] |= a[:, :-1]; o[:, :-1] |= a[:, 1:]; put(o & ~a, INK)
    if p.slide:   # defeito na imagem: fatias que escorregam
        rg = np.random.RandomState(int(p.slide * 100)); y = 0
        while y < HH: h = rg.randint(3, 11); im[y:y + h] = np.roll(im[y:y + h], rg.randint(-7, 8) if rg.rand() < .6 else 0, 1); y += h
    enfeites(im, p.fx, ox, oy, k / .088, 1 if small else 2)
    return Image.fromarray(im)

# ------------------------------------------------------------ animações: f(q) com q de 0 a 1
def ease(q): return q * q * (3 - 2 * q)
def seg(q, a, b): return max(0, min(1, (q - a) / (b - a)))
def bump(q, a, b): return sin(pi * seg(q, a, b))
def spring(q, a, f=3, d=5): t = max(0, q - a); return math.exp(-t * d) * cos(t * f * TAU) if q >= a else 0
def parado(q): w = sin(q * TAU); return P(y=-3 + 3 * w, al=.34 + .2 * sin(q * TAU * 2 - .6), ar=.34 + .2 * sin(q * TAU * 2 - .6), bl=.22 * cos(q * TAU * 2 - .6), br=.22 * cos(q * TAU * 2 - .6), sh=q * 1.6 - .3, eye="pisca" if .62 < q < .7 else "ok", roll=.025 * sin(q * TAU + 1), sy=1 + .012 * w)
def fala(q): w = abs(sin(q * TAU * 2)); return P(y=-3 + 2 * sin(q * TAU), beak=[.2, .75, 1, .5, .1, .6, .95, .4, .1, .8, .5, 0][int(q * 12) % 12], al=.5 + .3 * sin(q * TAU), ar=.9 + .45 * sin(q * TAU * 2), br=.4 * cos(q * TAU * 2), bl=.2 * cos(q * TAU), sy=1 + .03 * w, sx=1 - .02 * w, sh=.3, roll=.04 * sin(q * TAU))
def giro(q):
    pre = bump(q, 0, .2); t = ease(seg(q, .14, .82)); v = bump(q, .14, .82); s = spring(q, .82, 5, 16); return P(yaw=TAU * t - .28 * pre * (1 - seg(q, .14, .2)), y=-3 - 10 * v + 3 * pre, sy=1 - .1 * pre * (q < .2) + .07 * v + .09 * s * (q > .82), sx=1 + .08 * pre * (q < .2) - .05 * v - .07 * s * (q > .82), al=.35 + 1.35 * v, ar=.35 + 1.35 * v, bl=-.55 * v, br=-.55 * v, eye="feliz" if q > .7 or q < .16 else "ok", beak=.8 if q > .7 else 0, sh=.3)
def feliz(q):
    a = (q * 2) % 1; j = sin(pi * min(1, a / .72)) if a < .72 else 0; c = bump(a, .72, 1); return P(y=-15 * j, sy=1 + .09 * j - .17 * c, sx=1 - .05 * j + .13 * c, al=1.1 + 1.25 * j, ar=1.1 + 1.25 * j, bl=-.3 * cos(a * TAU), br=-.3 * cos(a * TAU), eye="feliz", beak=.6 + .4 * j, roll=.09 * sin(q * TAU), sh=.3)
def leitura(q): return P(y=-3 + 2 * sin(q * TAU), scr="scan", sh=q, al=.3 + .12 * sin(q * TAU), ar=1.9 + .15 * sin(q * TAU * 2), br=.5, lx=sin(q * TAU), ly=.6, roll=.03 * sin(q * TAU))
def tonto(q): a = q * TAU; return P(x=5 * sin(a), y=1 - 2 * abs(cos(a)), roll=.2 * sin(a), eye="tonto", sh=q, scr="ruido" if .4 < q < .52 else "ok", al=.6 + .4 * sin(a + 1), ar=.6 - .4 * sin(a + 1), bl=.6 * cos(a), br=-.6 * cos(a), beak=.35, tongue=.5, fx=[("est", 33 * cos(a + i * TAU / 3), -46 + 7 * sin(a + i * TAU / 3), Y[1]) for i in range(3)])
def danca(q):
    a = q * TAU * 2; s = sin(a); h = abs(cos(a)); return P(x=7 * s, y=-5 * h, roll=.17 * s, sy=.94 + .09 * h, sx=1.05 - .06 * h, al=1.25 + 1.15 * s, ar=1.25 - 1.15 * s, bl=.5 * cos(a), br=-.5 * cos(a), yaw=.4 * sin(a / 2), eye="feliz" if q % .5 < .34 else "ok", beak=.45, scr="nota", sh=.95, spin=q * TAU, fx=[("nota", -40 + 6 * sin(a), 8 - 60 * ((q + .1) % 1), B[0]), ("nota", 42 + 6 * cos(a), 8 - 60 * ((q + .6) % 1), Y[1])])
def cambalhota(q):
    c = bump(q, 0, .2); t = ease(seg(q, .16, .74)); v = bump(q, .16, .74); s = spring(q, .74, 4, 11) if q > .74 else 0; return P(roll=-TAU * t, y=-3 - 20 * v + 5 * c, sy=1 - .2 * c + .15 * -s, sx=1 + .13 * c + .11 * s, al=.4 + .5 * v, ar=.4 + .5 * v, bl=.8 * v, br=.8 * v, eye="aperta" if .1 < q < .74 else "est" if q > .8 else "ok", beak=.9 if q > .78 else .2 * v, sh=.3)
def espirro(q):
    i = ease(seg(q, .12, .5)); b = seg(q, .5, .56); e = spring(q, .54, 3, 9) if q > .54 else 0; x = 1 - b; fx = []
    if q > .52: t = seg(q, .52, .95); fx = [(n, -8 + dx * t * 1.1, -10 + dy * t + 40 * t * t, c) for n, dx, dy, c in (("gota", -34, -10, B[0]), ("gota", -20, -30, B[1]), ("gota", 30, -24, B[0]), ("gota", 44, 2, B[1]), ("gota", 4, -36, B[0]))] if t < 1 else []
    return P(sy=1 + .16 * i * x - .3 * abs(e), sx=1 - .07 * i * x + .2 * abs(e), roll=.13 * i * x - .16 * e, y=-3 + 4 * abs(e) + (sin(q * 90) if .3 < q < .5 else 0), eye="ok" if q < .14 else "pisca" if q < .5 else "aperta" if q < .74 else "pisca" if q < .82 else "ok", beak=.55 * i * x + (1 if .5 < q < .7 else 0), al=.35 + .9 * i * x + 1.7 * abs(e), ar=.35 + .9 * i * x + 1.7 * abs(e), bl=.4 * i, br=.4 * i, scr="!" if .5 < q < .72 else "ok", sh=.3, fx=fx)
def soneca(q):
    a = q * TAU; d = seg(q, .02, .1) * (1 - seg(q, .9, .97)); ac = q > .92; return P(y=1 + (0 if not ac else -9 * bump(q, .92, 1)), roll=.2 * d + .02 * sin(a * 3), sy=1 + .035 * sin(a * 3) * d, sx=1 - .025 * sin(a * 3) * d, eye="dorme" if d > .5 else "olhao" if ac else "pisca", beak=.25 + .22 * sin(a * 3) if d > .5 else .5 if ac else 0, scr="z" if d > .5 else "ok", sh=.95, al=.1, ar=.16, bl=.1, br=.1, fx=[("z", 24 + 16 * t + 3 * sin(t * 9), -30 - 26 * t, WH) for t in ((q * 3) % 1, (q * 3 + .5) % 1)] if .12 < q < .88 else [])
def bugou(q):
    k = .15 < q < .8; n = int(q * 24); return P(x=(n * 7 % 5 - 2) * 1.6 if k else 0, y=-3, eye=["ok", "olhao", "vesgo", "pisca", "olhao", "aperta"][n % 6] if k else "ok" if q < .9 else "pisca", scr=("ruido" if n % 5 < 2 else "bug") if k else "ok", sh=q, slide=(n + 1) / 10 if k and n % 3 else 0, beak=.4 * (n % 2) if k else 0, al=.35 + (.9 * (n * 5 % 3) / 2 if k else 0), ar=.35 + (.9 * (n * 7 % 3) / 2 if k else 0), sx=1 + (.12 if k and n % 7 == 3 else 0), sy=1 - (.1 if k and n % 7 == 3 else 0))
def careta(q):
    v = ease(seg(q, .06, .2)) * (1 - ease(seg(q, .84, .95))); w = sin(q * TAU * 5) * v; return P(y=-3, roll=.11 * w, sx=1 + .07 * v, sy=1 - .05 * v + .02 * w, eye="vesgo" if v > .5 else "olhao" if v > .15 else "ok", beak=.95 * v, tongue=(.75 + .25 * w) * (v > .3), scr=":P" if v > .5 else "ok", sh=.95, al=.35 + 1.95 * v, ar=.35 + 1.95 * v, bl=.95 * v + .35 * w, br=.95 * v - .35 * w)
def borracha(q):
    d = ease(seg(q, 0, .16)); u = ease(seg(q, .2, .42)); g = q > .5; s = spring(q, .5, 3.4, 5.5) if g else 0; h = -.34 * d * (1 - u) + (.4 * u if not g else .4 * s); return P(sy=1 + h, sx=1 - h * .62, y=0, al=.35 + (1.9 * u if not g else 1.9 * abs(s)), ar=.35 + (1.9 * u if not g else 1.9 * abs(s)), bl=-.3 * s, br=-.3 * s, eye="aperta" if q < .18 else "olhao" if q < .62 else "ok" if q < .9 else "pisca", beak=.15 if q < .2 else .8 if q < .62 else .1, sh=.3, roll=.05 * s)
def tchau(q): a = q * TAU * 2; return P(y=-3 + 2 * sin(q * TAU), ar=2.45 + .4 * sin(a), br=.45 * cos(a), al=.4 + .1 * sin(a), roll=-.05 + .03 * sin(a), eye="feliz" if q > .25 else "ok", beak=.6, sh=.3)
def tombo(q):
    w = seg(q, .02, .22); f = seg(q, .22, .36) ** 2; up = ease(seg(q, .7, .86)); d = f * (1 - up); s = spring(q, .36, 4, 14) if q > .36 else 0; st = spring(q, .86, 4, 16) if q > .86 else 0
    return P(roll=(.16 * sin(w * TAU * 1.5) if q < .22 else 0) + 1.5 * d, x=-4 * d, y=-3 * (1 - d) + 13 * d - 4 * abs(s) - 9 * bump(q, .7, .86), sx=1 + .1 * st, sy=1 - .12 * st, eye="olhao" if q < .34 else "tonto" if q < .7 else "aperta" if q < .84 else "feliz", sh=q * 1.5, beak=.9 if q < .36 else .3 if q < .7 else .6, tongue=.6 if .38 < q < .68 else 0, al=.35 + 2 * bump(q, .04, .4) - .1 * d, ar=.35 + 2 * bump(q, .04, .4) - .2 * d, bl=.5 * sin(q * 50) * (q < .3), br=-.5 * sin(q * 50) * (q < .3), fx=[("est", 22 * cos(q * 26 + i * TAU / 3) - 34, -8 + 6 * sin(q * 26 + i * TAU / 3), Y[1]) for i in range(3)] if .4 < q < .68 else [])
def amor(q): a = q * TAU; b = abs(sin(a * 2)); return P(y=-3 - 4 * b, sx=1 + .05 * b, sy=1 - .03 * b, eye="cor", blush=1, beak=.4, scr="cor", sh=.95, roll=.08 * sin(a), al=.9 + .3 * sin(a * 2), ar=.9 - .3 * sin(a * 2), bl=.9, br=.9, fx=[("cor", x + 4 * sin(a + i), 4 - 62 * ((q + i / 3) % 1), R[1]) for i, x in enumerate((-42, 40, -30))])
# ------------------------------------------------------------ no canto da tela: inclinado para dentro, espiando
def _c(**k): k.setdefault("roll", .2); k.setdefault("al", .3); k.setdefault("ar", .3); k.setdefault("sh", .3); return P(**k)
def espia(q): d = min(8, int(q * 9)); b = (q * 9) % 1; lx, ly = d % 3 - 1, d // 3 - 1; w = sin(b * TAU); return _c(y=1.2 * w, sy=1 + .015 * w, roll=.2 + .03 * lx + .012 * w, lx=1.5 * lx, ly=1.1 * ly, al=.3 + .06 * w, ar=.3 + .06 * w)
def espia_pisca(q): w = sin(q * TAU); return _c(y=1.2 * w, eye="pisca" if .3 < q < .62 else "ok", roll=.2 + .012 * w)
def bate(q):   # bate no vidro da tela: toc, toc, toc
    v = ease(seg(q, .04, .18)) * (1 - ease(seg(q, .84, .98))); k = abs(sin(seg(q, .2, .78) * pi * 4)) * (.2 < q < .78); return _c(roll=.2 + .1 * v - .05 * k, x=5 * v + 2 * k, ar=.3 + 1.75 * v + .5 * k, br=.7 * v - .5 * k, lx=.8 * v, eye="ok" if q < .8 else "pisca", beak=.35 * v, sx=1 + .03 * k, scr="!" if v > .6 else "ok", sh=.95 if v > .6 else .3)
def aceno(q): a = q * TAU * 3; v = ease(seg(q, 0, .14)) * (1 - ease(seg(q, .86, 1))); return _c(roll=.2 + .05 * sin(a) * v, y=-2 * v, ar=.3 + (2.05 + .42 * sin(a)) * v, br=.45 * cos(a) * v, eye="feliz" if .2 < q < .86 else "ok", beak=.6 * v)
def bocejo(q): i = bump(q, .08, .72); return _c(sy=1 + .1 * i, sx=1 - .05 * i, roll=.2 - .13 * i, beak=1.05 * i, eye="aperta" if i > .55 else "dorme" if i > .15 else "pisca" if q > .8 and q < .92 else "ok", al=.3 + 1.2 * i, ar=.3 + 2 * i, br=.6 * i, tongue=.4 * (i > .6))
def cochilo(q): a = q * TAU * 2; return _c(roll=.36 + .035 * sin(a), y=3, sy=.97 + .03 * sin(a), sx=1.02 - .02 * sin(a), eye="dorme", beak=.22 + .2 * sin(a), scr="z", sh=.95, al=.08, ar=.1, fx=[("z", 26 + 13 * t + 3 * sin(t * 9), -32 - 20 * t, WH) for t in ((q * 2) % 1, (q * 2 + .5) % 1)])
def susto(q): s = spring(q, .12, 3, 5) if q > .12 else 0; j = bump(q, .05, .5); return _c(roll=.36 - .2 * seg(q, 0, .3), y=-9 * j, sy=1 + .14 * s, sx=1 - .1 * s, eye="olhao" if q < .7 else "pisca" if q < .82 else "ok", beak=.8 * (1 - seg(q, .3, .7)), al=.3 + 1.7 * j, ar=.3 + 1.7 * j, scr="!" if q < .6 else "ok", sh=.95 if q < .6 else .3)
def espera(q):   # olha o "relógio" na ponta da asa e suspira
    v = ease(seg(q, .05, .2)) * (1 - ease(seg(q, .62, .76))); u = bump(q, .7, 1); return _c(roll=.2 + .05 * v + .07 * u, ar=.3 + 1.1 * v, br=-1.5 * v, lx=1.4 * v, ly=.9 * v, eye="pisca" if .36 < q < .41 or .78 < q < .95 else "ok", sy=1 - .06 * u + .03 * bump(q, .62, .78), y=2 * u, beak=.3 * u, scr="?" if v > .7 else "ok", sh=.95 if v > .7 else .3)
def assobia(q): a = q * TAU * 3; return _c(roll=.2 + .08 * sin(a), y=-1.5 * abs(sin(a)), ly=-1.2, lx=-.8, beak=.28 + .1 * sin(a), al=.3 + .15 * sin(a), ar=.3 - .15 * sin(a), scr="nota", sh=.95, fx=[("nota", 30 + 9 * t + 3 * sin(a + i), -14 - 40 * t, (Y[1], B[0])[i]) for i, t in enumerate(((q * 2) % 1, (q * 2 + .5) % 1))])
def caretinha(q): p = careta(q); p.roll += .2; return p
def oba(q): p = feliz(q); p.roll = .14 + p.roll; p.y *= .6; return p
CANTO = {"olha": (espia, 72, 7, 1), "pisca": (espia_pisca, 8, 14, 0), "bate": (bate, 24, 16, 0), "aceno": (aceno, 24, 17, 0), "bocejo": (bocejo, 24, 13, 0), "cochilo": (cochilo, 24, 8, 1), "susto": (susto, 16, 16, 0), "espera": (espera, 24, 11, 0), "assobia": (assobia, 24, 14, 1), "careta": (caretinha, 24, 15, 0), "oba": (oba, 20, 20, 1)}
#        nome: (função, quadros, quadros por segundo, repete)
ANIM = {"parado": (parado, 20, 11, 1), "fala": (fala, 12, 13, 1), "giro": (giro, 24, 22, 0), "feliz": (feliz, 20, 22, 1), "leitura": (leitura, 16, 14, 1), "tonto": (tonto, 20, 15, 1), "danca": (danca, 24, 17, 1), "cambalhota": (cambalhota, 24, 24, 0), "espirro": (espirro, 24, 15, 0), "soneca": (soneca, 24, 7, 0), "bugou": (bugou, 24, 16, 0), "careta": (careta, 24, 15, 0), "borracha": (borracha, 24, 19, 0), "tchau": (tchau, 16, 16, 1), "tombo": (tombo, 24, 13, 0), "amor": (amor, 20, 15, 1)}
def frame(n, i, **k): f, c, _, lp = ANIM[n]; return render(f(i / c if lp else i / (c - 1)), **k)
MINI = dict(W=88, HH=84, k=.05, ox=44, oy=53)
if __name__ == "__main__":
    if len(sys.argv) > 1:
        L = sys.argv[2].split(",") if len(sys.argv) > 2 else list(ANIM); z = int(sys.argv[3]) if len(sys.argv) > 3 else 1; mi = len(sys.argv) > 4; w, h = (88, 84) if mi else (128, 128); o = Image.new("RGBA", (w * 24, h * len(L)), (140, 196, 116, 255))
        for r, n in enumerate(L):
            for i in range(ANIM[n][1]): o.alpha_composite(frame(n, i, **(MINI if mi else {})), (i * w, r * h))
        o.resize((o.width * z, o.height * z), 0).save(sys.argv[1]); sys.exit()
    for name, w, h, kw in (("pory", 128, 128, {}), ("pory-mini", 88, 84, MINI)):
        o = Image.new("RGBA", (w * 24, h * len(ANIM)))
        for r, n in enumerate(ANIM):
            for i in range(ANIM[n][1]): o.paste(frame(n, i, **kw), (i * w, r * h))
        o.save(os.path.join(ROOT, "assets/pory", name + ".png"), optimize=False)
    ic = render(P(al=.55, ar=.55, bl=-.3, br=-.3, sh=.3), W=32, HH=32, k=.0335, ox=16, oy=16.6); ic.save(os.path.join(ROOT, "assets/pory/pory-icone.png"))   # barra do mapa e do Chalé
    cw, ch = 112, 108; L = {}; row = 0; n = sum(math.ceil(v[1] / 24) for v in CANTO.values()); o = Image.new("RGBA", (cw * 24, ch * n))
    for k_, (fn, c, f, lp) in CANTO.items():
        L[k_] = [row, c, f, lp]
        for i in range(c): o.paste(render(fn((i + .001) / c if lp else i / (c - 1)), W=cw, HH=ch, k=.0625, ox=54, oy=66), (i % 24 * cw, (row + i // 24) * ch))
        row += math.ceil(c / 24)
    o.save(os.path.join(ROOT, "assets/pory/pory-canto.png"))
    js = json.dumps({n: [r, c, f, l] for r, (n, (_, c, f, l)) in enumerate(ANIM.items())}, separators=(",", ":"))
    open(os.path.join(ROOT, "scripts/pory-anim-v8.js"), "w").write("/* Gerado por scripts/build-pory-sprites.py: [linha, quadros, quadros por segundo, repete] */\n(function(r){const A=" + js + ",K=" + json.dumps(L, separators=(",", ":")) + ';if(typeof module!=="undefined"&&module.exports)module.exports=Object.assign(A,{canto:K});else{r.hhPoryAnim=A;r.hhPoryCanto=K;}})(typeof window!=="undefined"?window:globalThis);\n')
