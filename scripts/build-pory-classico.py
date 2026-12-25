#!/usr/bin/env python3
"""O Pory clássico, de três quartos e com as asas soltas batendo, para a sala digital do painel.
   assets/pory/pory-classico.png  152×132 por quadro, com as mesmas linhas e quadros de ANIM (build-pory-sprites.py)
As poses são as mesmas do Pory de frente: aqui elas mexem no desenho original (rola, amassa, asas, olhos, bico e tela).
No giro, o corpo dá a volta de verdade: começa e termina no desenho original."""
import importlib.util, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "pory")
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
sp = importlib.util.spec_from_file_location("ps", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-pory-sprites.py")); N = importlib.util.module_from_spec(sp); sp.loader.exec_module(N)
B = [H(c) for c in ("#c4e8f2", "#7cc4e0", "#50a4c9", "#3c84a8", "#2a6080")]
R = [H(c) for c in ("#f4b4c0", "#ea7a8a", "#dd5a6c", "#b4405a", "#7c3048")]
Y = [H(c) for c in ("#fff0c4", "#ffdc8c", "#fdca69", "#d49a3c", "#94682c")]
S = [H(c) for c in ("#f6fafc", "#c0d6e6", "#90b1ca", "#7296b4", "#54789a")]
G = [H(c) for c in ("#e4fff0", "#a4f4cc", "#58d8a0", "#38b080", "#1c7c5c")]
PUP = H("#46464e"); INK = H("#161c2e")

class Cv:
    def __init__(s, w, h, k, ox, oy): s.w, s.h, s.k, s.ox, s.oy = w, h, k, ox, oy; s.im = Image.new("RGBA", (w, h)); s.d = ImageDraw.Draw(s.im)
    MX, MY, BOT = 380, 640, 1168                 # meio e pé no desenho
    def pose(s, x=0, y=0, sx=1, sy=1, roll=0, cw=1): s.t = (x, y, sx, sy, math.cos(roll), math.sin(roll), cw)
    t = (0, 0, 1, 1, 1, 0, 1)
    def P(s, L):
        tx, ty, sx, sy, c, n, cw = s.t; o = []
        for x, y in L: u = (x - s.MX) * sx * cw; v = s.BOT - (s.BOT - y) * sy - s.MY; o.append((s.ox + tx + (s.MX + u * c - v * n) * s.k, s.oy + ty + (s.MY + u * n + v * c) * s.k))
        return o
    def grid(s):
        tx, ty, sx, sy, c, n, cw = s.t; yy, xx = np.mgrid[0:s.h, 0:s.w]; u, v = (xx - s.ox - tx) / s.k - s.MX, (yy - s.oy - ty) / s.k - s.MY; return (u * c + v * n) / sx / cw + s.MX, s.BOT - (s.BOT - (-u * n + v * c + s.MY)) / sy
    def mask(s, L):
        m = Image.new("1", (s.w, s.h)); ImageDraw.Draw(m).polygon([(round(x), round(y)) for x, y in s.P(L)], fill=1); return np.array(m)
    def ell(s, cx, cy, rx, ry, a=0):
        X, Y_ = s.grid(); X, Y_ = X - cx, Y_ - cy; c, n = math.cos(a), math.sin(a); return ((X * c + Y_ * n) / rx) ** 2 + ((-X * n + Y_ * c) / ry) ** 2 <= 1
    def put(s, m, c):
        a = np.array(s.im); a[m] = (*c, 255); s.im = Image.fromarray(a); s.d = ImageDraw.Draw(s.im)
    def edge(s, m, c):
        """contorno de 1 px por dentro da máscara"""
        n = m.copy(); n[1:] &= m[:-1]; n[:-1] &= m[1:]; n[:, 1:] &= m[:, :-1]; n[:, :-1] &= m[:, 1:]; n[0] = n[-1] = False; n[:, 0] = n[:, -1] = False
        s.put(m & ~n, c); return n
    def shape(s, m, c, line): s.put(m, c); return s.edge(m, line)
    def ln(s, x0, y0, x1, y1, c, w=1): s.d.line(s.P([(x0, y0), (x1, y1)]), fill=(*c, 255), width=w)
    def rim(s):
        a = np.array(s.im); m = a[..., 3] > 0; o = np.zeros_like(m); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; a[o & ~m] = (*INK, 255); s.im = Image.fromarray(a)

def rot(L, px, py, a): c, n = math.cos(a), math.sin(a); return [(px + (x - px) * c - (y - py) * n, py + (x - px) * n + (y - py) * c) for x, y in L]
ref = lambda L: [((x - 235) * 3, (y - 25) * 3) for x, y in L]
WL = ref([(245, 221), (246, 236), (238, 252), (212, 288), (170, 338), (142, 366), (120, 379), (100, 379), (85, 370), (79, 352), (83, 325), (95, 302), (118, 283), (150, 264), (200, 238), (232, 222)])
TL = ref([(118, 283), (131, 298), (139, 318), (129, 332), (133, 350), (142, 366), (120, 379), (100, 379), (85, 370), (79, 352), (83, 325), (95, 302)])
WR = ref([(454, 205), (457, 188), (482, 128), (506, 65), (520, 34), (536, 12), (556, 3), (574, 8), (584, 28), (581, 62), (567, 100), (546, 140), (515, 178), (485, 206), (464, 215)])
TR = ref([(518, 36), (536, 50), (543, 70), (542, 98), (540, 121), (552, 122), (567, 100), (581, 62), (584, 28), (574, 8), (556, 3), (536, 12)])
SR = ref([(552, 122), (567, 100), (581, 62), (584, 28), (576, 22), (556, 74), (541, 118), (500, 172), (464, 215), (485, 206), (515, 178), (546, 140)])

def wing(c, W, T, shade, piv, a, left):
    q = lambda L: rot(L, *piv, a); w = c.mask(q(W)); t = c.mask(q(T)) & w; c.put(w, B[2])
    c.put(w & ~c.mask([(x + (14 if left else -20), y + 16) for x, y in q(W)]), B[1])
    c.put(w & ~c.mask([(x - 12, y - 14) for x, y in q(W)]), B[3]); c.put(t, Y[2]); c.put(t & ~c.mask([(x + 16, y + 18) for x, y in q(W)]), Y[1])
    c.put(t & ~c.mask([(x - 14, y - 16) for x, y in q(W)]), Y[3])
    if shade: h = c.mask(q(shade)) & w; c.put(h & t, Y[3]); c.put(h & ~t, B[3])
    e = c.mask(q(T)); n = e.copy(); n[:, 1:] &= e[:, :-1]; n[1:] &= e[:-1]; n[:, :-1] &= e[:, 1:]; n[:-1] &= e[1:]; inner = w.copy(); inner[1:] &= w[:-1]; inner[:-1] &= w[1:]; inner[:, 1:] &= w[:, :-1]; inner[:, :-1] &= w[:, 1:]
    c.put((e & ~n) & inner, Y[4])

FACE = [(240, 32), (184, 54), (176, 248), (62, 284), (34, 352), (52, 470), (108, 900), (122, 975), (150, 1040), (196, 1100), (250, 1145), (320, 1168), (390, 1168), (460, 1150), (530, 1112), (586, 1050), (622, 975), (642, 890), (650, 770), (640, 600), (596, 304), (568, 210), (480, 156), (342, 196)]
SIDE = [(240, 32), (290, 45), (396, 180), (480, 156), (578, 164), (630, 204), (652, 304), (690, 520), (711, 770), (706, 880), (684, 970), (640, 1050), (570, 1120), (490, 1150), (400, 1158), (320, 1150), (586, 1050), (650, 770), (596, 304), (342, 196)]
SCR = [(108, 322), (458, 214), (518, 264), (548, 360), (580, 560), (596, 770), (584, 908), (524, 966), (494, 970), (212, 1012), (180, 1002), (146, 950), (130, 640), (102, 460), (86, 386)]

sin, cos, pi, TAU = math.sin, math.cos, math.pi, math.tau
def novo(): return Cv(152, 132, .068, 54, 36)
def base(nome, i, n):
    """parado, falando, feliz e lendo são os do desenho antigo, com mais quadros entre um e outro"""
    q = i / n; k = 2 if nome == "parado" else 1; ph = q * k * TAU; fl = sin(ph); p = N.P(sh=q)
    p.wl, p.wr = {"parado": (.20 * fl, .20 * fl), "fala": (.13 * fl, .13 * fl), "feliz": (.42 * fl + .23, .42 * fl - .02), "leitura": (.08 * fl, .08 * fl)}[nome]; p.y = {"feliz": 5, "parado": 3}.get(nome, 2.5) * sin(q * TAU) - 2; p.sy = 1 + (.03 * sin(ph + 1) if nome == "feliz" else 0); p.sx = 1 - (p.sy - 1) * .7
    p.brilho = {"parado": q * 900, "leitura": q * 900}.get(nome, 250); p.scr = "scan" if nome == "leitura" else "ok"; p.eye = "feliz" if nome == "feliz" else "pisca" if nome == "parado" and .62 < q < .7 or nome == "fala" and .85 < q < .95 else "ok"
    p.beak = [0, .5, 1, .5, 0, 1, .5, 0][int(q * 8)] if nome == "fala" else .9 if nome == "feliz" else 0; return p
def asas(c, p, quais): 
    for sg in quais:
        if sg < 0: wing(c, WL, TL, None, (30, 610), p.wl, 1)
        else: wing(c, WR, TR, SR, (672, 540), -p.wr, 0)
def olho(c, p, X0, Y0, cx, cy, rx, ry, qx, qy, qr, qs, sg):
    g = 1.24 if p.eye in ("olhao", "vesgo") else 1; rx, ry = rx * g, ry * (1.1 if g > 1 else 1); a = -.12; ca, na = cos(a), sin(a); dx, dy = X0 - cx, Y0 - cy; u, v = (dx * ca + dy * na) / rx, (-dx * na + dy * ca) / ry; r2 = np.hypot(u, v); e = r2 <= 1
    c.put(e, Y[2]); c.put(e & ~c.ell(cx - 10, cy - 14, rx, ry, a), Y[3]); c.edge(e, Y[4]); m = r2 <= .88; k = p.eye
    if k == "ok": lx, ly = p.lx * 14, p.ly * 20; c.put(c.ell(qx + lx, qy + ly, qr, qs, -.16) & e, PUP); c.put(c.ell(qx - 8 + lx, qy - 34 + ly, 12, 14) & e, S[0])
    elif k in ("olhao", "vesgo"): c.put(r2 <= .78, S[0]); x_ = -sg * .3 if k == "vesgo" else 0; y_ = .2 if k == "vesgo" else 0; c.put(m & (np.hypot((u - x_) / .3, (v - y_) / .27) < 1), PUP)
    elif k == "pisca": c.ln(qx - qr, qy + 8, qx + qr, qy, PUP, 2)
    elif k == "feliz": c.ln(qx - qr, qy + 26, qx, qy - 22, PUP, 2); c.ln(qx, qy - 22, qx + qr, qy + 18, PUP, 2)
    elif k == "aperta": s_ = -sg; c.ln(cx - s_ * qr, cy - 40, cx + s_ * qr * .7, cy, PUP, 2); c.ln(cx + s_ * qr * .7, cy, cx - s_ * qr, cy + 40, PUP, 2)
    elif k == "dorme": c.ln(qx - qr, qy, qx, qy + 24, PUP, 2); c.ln(qx, qy + 24, qx + qr, qy - 6, PUP, 2)
    elif k == "tonto": an = np.arctan2(v, u) / TAU; c.put(m & (((r2 * 2.1 - an * sg + p.sh * 2) % 1) < .45), PUP)
    elif k == "cor": c.put(m & ((np.hypot(np.abs(u) - .33, v + .16) < .36) | ((v > -.16) & (np.abs(u) + (v + .1) * .8 < .68))), R[2])
    elif k == "est": an = np.arctan2(u, -v); c.put(m & (r2 < .5 + .28 * np.cos(an * 5)), S[0])
def corpo(c, p):
    X, Yy = c.grid(); yy = np.mgrid[0:c.h, 0:c.w][0]; side = c.mask(SIDE); face = c.mask(FACE)
    c.put(side, R[4]); c.put(side & (Yy < 304), B[3]); c.put(side & (Yy < 304) & (X > 560), B[4]); c.put(side & (Yy > 304) & (X < 672) & (Yy < 900), R[3])
    blue = Yy < 488 - (X - 55) * .29; c.put(face, R[2]); c.put(face & blue, B[2])
    c.put(face & (X < 260) & (Yy < 190 - (X - 180) * .7), B[0]); c.put(face & blue & (Yy < 300) & (X < 260) & (Yy >= 190 - (X - 180) * .7) & (Yy < 230 - (X - 180) * .7), B[1]); lz = (X - 235) ** 2 + (Yy - 1060) ** 2
    c.put(face & (X + Yy * .35 < 178) & blue & (Yy > 280), B[1]); c.put(face & ~blue & (X < 330) & (Yy > 1000) & (lz < 118 ** 2), R[0]); c.put(face & ~blue & (X < 330) & (Yy > 985) & (lz >= 118 ** 2) & (lz < 150 ** 2), R[1]); c.put(face & ~blue & (X + Yy * .5 > 1040) & (X > 520), R[3]); c.edge(face, INK)
    s = c.mask(SCR); k = p.scr; Q = G if k == "scan" else [B[0], B[1], B[2], B[3], B[4]] if k == "bug" else S; c.put(s, Q[2])
    if k not in ("ruido", "bug"): d = Yy + X * .28 - 380 - p.brilho; c.put(s & (d > 0) & (d < 120), Q[0]); c.put(s & (d > 150) & (d < 190), Q[1])
    c.put(s & (Yy > 820 + (X - 100) * -.1), Q[3])
    if k == "scan": c.put(s & (((yy + int(p.sh * 16)) % 4) == 0), Q[3])
    if k == "ruido": rg = np.random.RandomState(int(p.sh * 997)); n = rg.randint(0, 4, X.shape); c.put(s, S[3]); c.put(s & (n == 0), S[0]); c.put(s & (n == 1), PUP); c.put(s & (n == 2), S[1])
    if k in N.GLY or k == "bug":
        g = N.GLY[":(" if k == "bug" else k]; cw = 33; w0, h0 = len(g[0]), len(g); a, b = np.floor((X - 350) / cw + w0 / 2).astype(int), np.floor((Yy + .22 * (X - 350) - 680) / cw + h0 / 2).astype(int); ok = s & (a >= 0) & (a < w0) & (b >= 0) & (b < h0); A = np.array([[q == "1" for q in l] for l in g]); m = ok.copy(); m[ok] = A[b[ok], a[ok]]; c.put(m, {"cor": R[2], "bug": S[0], ":P": PUP, "!": R[3]}.get(k, B[4]))
    c.edge(s, Q[4]); m = c.ell(350, 965, 150, 160); c.put(m, R[2]); o = c.ell(350, 965, 132, 142); c.put(o, B[2]); c.put(o & (X < 262), B[1]); c.put(o & (Yy > 1062), B[3]); a = p.spin
    f = lambda r, h: (350 + r * cos(a) + h * sin(a), 965 - r * .24 * cos(a) + r * sin(a)); (x0, y0), (x1, y1) = f(-138, 0), f(138, 0); c.ln(x0, y0, x1, y1, R[2], 3); c.put(c.ell(350, 965, 78, 84), R[3]); c.put(c.ell(350, 965, 58, 66), Y[2]); c.put(c.ell(336, 945, 30, 34), Y[1]); (x0, y0), (x1, y1) = f(-52, 0), f(52, 0); c.ln(x0, y0, x1, y1, R[3], 1)
    for x, y, r in ((512, 1022, 27), (473, 1090, 19)): c.put(c.ell(x, y, r, r + 3), Y[2]); c.put(c.ell(x - 7, y - 8, r * .5, r * .5), Y[0])
    c.ln(54, 474, 128, 452, Y[2], 3); c.ln(488, 344, 594, 318, Y[2], 3); c.ln(54, 490, 128, 470, Y[4], 1); c.ln(488, 362, 594, 336, Y[4], 1); c.ln(372, 468, 396, 436, Y[3], 2)
    if p.blush: c.put(s & c.ell(160, 590, 42, 22), R[1]); c.put(s & c.ell(470, 520, 46, 24), R[1])
    olho(c, p, X, Yy, 171, 436, 52, 102, 153, 448, 28, 70, -1); olho(c, p, X, Yy, 430, 374, 64, 121, 413, 398, 36, 76, 1)
    op = p.beak * 2
    if op > .1:
        k = c.mask([(236, 505), (392, 480), (370, 500 + op * 34), (300, 520 + op * 36), (250, 512 + op * 30)]); c.put(k, R[4]); c.edge(k, INK)
        if p.tongue: t = c.ell(318, 520 + op * 14, 30, 34 + 62 * p.tongue) & (Yy > 512); c.put(t, R[1]); c.put(t & (np.abs(X - 318) < 7), R[3])
    b = c.mask([(218, 526 - op * 6), (238, 468 - op * 8), (282, 438 - op * 8), (346, 428 - op * 8), (374, 446 - op * 8), (404, 490 - op * 6), (340, 514 - op * 6), (276, 528 - op * 6)]); c.put(b, B[2]); c.put(b & (Yy < 470 - op * 8), B[1]); c.edge(b, B[4])
def quadro(nome, i):
    fn, n, _, lp = N.ANIM[nome]
    if nome in ("parado", "fala", "feliz", "leitura"): p = base(nome, i, n)
    else:
        p = fn(i / n if lp else i / (n - 1)); dm = max(0, min(1, p.roll / .2)) if nome == "soneca" and p.eye != "olhao" else 0
        p.wl = (p.al - .35) * .72 + p.bl * .3 - .45 * dm; p.wr = max(-1.7, (p.ar - .35) * .27 + p.br * .5 - 1.5 * dm); p.brilho = 250 if p.scr == "ok" else -700
        p.wr = (p.ar - 2.45) * .95 - .12 if nome == "tchau" else p.wr + {"careta": -.8, "amor": -.42}.get(nome, 0) * (min(1, max(0, p.ar - .35)) if nome == "careta" else 1)
        if nome == "borracha": p.sy = 1 + (p.sy - 1) * (.72 if p.sy > 1 else 1); p.wr = min(p.wr, .1)
        if nome == "tombo": p.y -= 8 * max(0, min(1, p.roll / 1.5))
        if nome in ("cambalhota", "giro"): p.y *= .7
    c = novo(); th = p.yaw - .45 if nome == "giro" else 0; gira = nome == "giro" and .02 < p.yaw < TAU - .02
    c.pose(p.x, p.y, p.sx, p.sy, p.roll, max(.12, abs(cos(th))) * (1 if cos(th) > 0 else -1) / cos(.45) if gira else 1)
    if gira:
        front = -1 if sin(th) > 0 else 1; asas(c, p, (-front,)); c.rim(); q = N.P(**{**p.__dict__, "yaw": th, "solto": 1, "roll": p.roll - .05 * max(0, cos(th))}); im = N.render(q, W=152, HH=132, k=.088, ox=80, oy=77.4); c.im.alpha_composite(im); f = novo(); f.t = c.t; asas(f, p, (front,)); f.rim(); c.im.alpha_composite(f.im)
    else: asas(c, p, (-1,)); corpo(c, p); asas(c, p, (1,)); c.rim()
    a = np.array(c.im)
    if p.slide:
        rg = np.random.RandomState(int(p.slide * 100)); y = 0
        while y < c.h: h = rg.randint(3, 11); a[y:y + h] = np.roll(a[y:y + h], rg.randint(-7, 8) if rg.rand() < .6 else 0, 1); y += h
    N.enfeites(a, p.fx, 80, 76, 1, 2); return Image.fromarray(a)

if __name__ == "__main__":
    L = sys.argv[2].split(",") if len(sys.argv) > 2 else list(N.ANIM); sh = Image.new("RGBA", (152 * 24, 132 * len(L)), (22, 40, 60, 255) if len(sys.argv) > 1 else (0, 0, 0, 0))
    for r, m in enumerate(L):
        for i in range(N.ANIM[m][1]): q = quadro(m, i); sh.alpha_composite(q, (i * 152, r * 132))
    sh.save(sys.argv[1] if len(sys.argv) > 1 else OUT + "/pory-classico.png")
