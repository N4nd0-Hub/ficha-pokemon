#!/usr/bin/env python3
"""Pory (Pory.Dex) em pixel art, a partir do desenho enviado pelo Mestre.
   assets/pory/pory.png      176×144 por quadro: linhas parado, falando, feliz, lendo; 8 quadros cada (asas batendo)
   assets/pory/pory-mini.png  60×56 por quadro: o Pory no mapa, de frente; 8 quadros
Os pontos seguem o desenho (ampliado 3×); cada quadro é pintado já no tamanho final, sem suavizar."""
import math, os
import numpy as np
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "pory")
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
B = [H(c) for c in ("#c4e8f2", "#7cc4e0", "#50a4c9", "#3c84a8", "#2a6080")]
R = [H(c) for c in ("#f4b4c0", "#ea7a8a", "#dd5a6c", "#b4405a", "#7c3048")]
Y = [H(c) for c in ("#fff0c4", "#ffdc8c", "#fdca69", "#d49a3c", "#94682c")]
S = [H(c) for c in ("#f6fafc", "#c0d6e6", "#90b1ca", "#7296b4", "#54789a")]
G = [H(c) for c in ("#e4fff0", "#a4f4cc", "#58d8a0", "#38b080", "#1c7c5c")]
PUP = H("#46464e"); INK = H("#161c2e")

class Cv:
    def __init__(s, w, h, k, ox, oy): s.w, s.h, s.k, s.ox, s.oy = w, h, k, ox, oy; s.im = Image.new("RGBA", (w, h)); s.d = ImageDraw.Draw(s.im)
    def P(s, L): return [((x * s.k + s.ox), (y * s.k + s.oy)) for x, y in L]
    def mask(s, L):
        m = Image.new("1", (s.w, s.h)); ImageDraw.Draw(m).polygon([(round(x), round(y)) for x, y in s.P(L)], fill=1); return np.array(m)
    def ell(s, cx, cy, rx, ry, a=0):
        yy, xx = np.mgrid[0:s.h, 0:s.w]; X, Y_ = xx - (cx * s.k + s.ox), yy - (cy * s.k + s.oy); c, n = math.cos(a), math.sin(a); u, v = X * c + Y_ * n, -X * n + Y_ * c
        return (u / (rx * s.k)) ** 2 + (v / (ry * s.k)) ** 2 <= 1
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

def big(mode, i):
    ph = i / 8 * 2 * math.pi; c = Cv(176, 144, .0945, 53, 24); fl = math.sin(ph)
    a = {"idle": .20 * fl, "talk": .13 * fl, "happy": .42 * fl - .12, "scan": .08 * fl}[mode]
    wing(c, WL, TL, None, (30, 610), a + (.35 if mode == "happy" else 0), 1)
    side = c.mask(SIDE); face = c.mask(FACE); yy, xx = np.mgrid[0:c.h, 0:c.w]; X, Yy = (xx - c.ox) / c.k, (yy - c.oy) / c.k
    c.put(side, R[4]); c.put(side & (Yy < 304), B[3]); c.put(side & (Yy < 304) & (X > 560), B[4]); c.put(side & (Yy > 304) & (X < 672) & (Yy < 900), R[3])
    blue = Yy < 488 - (X - 55) * .29; c.put(face, R[2]); c.put(face & blue, B[2])
    c.put(face & (X < 260) & (Yy < 190 - (X - 180) * .7), B[0]); c.put(face & blue & (Yy < 300) & (X < 260) & (Yy >= 190 - (X - 180) * .7) & (Yy < 230 - (X - 180) * .7), B[1])
    c.put(face & (X + Yy * .35 < 178) & blue & (Yy > 280), B[1]); c.put(face & ~blue & (X < 330) & (Yy > 1000) & ((X - 235) ** 2 + (Yy - 1060) ** 2 < 118 ** 2), R[0]); c.put(face & ~blue & (X < 330) & (Yy > 985) & ((X - 235) ** 2 + (Yy - 1060) ** 2 >= 118 ** 2) & ((X - 235) ** 2 + (Yy - 1060) ** 2 < 150 ** 2), R[1])
    c.put(face & ~blue & (X + Yy * .5 > 1040) & (X > 520), R[3]); c.edge(face, INK)
    # tela: o brilho corre de cima para baixo ao longo dos quadros
    s = c.mask(SCR); P_ = G if mode == "scan" else S; c.put(s, P_[2]); o = (i / 8 * 900) if mode in ("idle", "scan") else 250
    d = Yy + X * .28 - 380 - o; c.put(s & (d > 0) & (d < 120), P_[0]); c.put(s & (d > 150) & (d < 190), P_[1]); c.put(s & (Yy > 820 + (X - 100) * -.1), P_[3])
    if mode == "scan": c.put(s & (((yy + i) % 4) == 0), P_[3])
    c.edge(s, S[4] if mode != "scan" else G[4])
    # botão redondo
    m = c.ell(350, 965, 150, 160); c.put(m, R[2]); c.put(c.ell(350, 965, 132, 142), B[2]); c.put(c.ell(350, 965, 132, 142) & (X < 262), B[1]); c.put(c.ell(350, 965, 132, 142) & (Yy > 1062), B[3])
    c.ln(212, 996, 488, 932, R[2], 3); c.put(c.ell(350, 965, 78, 84), R[3]); c.put(c.ell(350, 965, 58, 66), Y[2]); c.put(c.ell(336, 945, 30, 34), Y[1]); c.ln(300, 978, 402, 952, R[3], 1)
    for x, y, r in ((512, 1022, 27), (473, 1090, 19)): c.put(c.ell(x, y, r, r + 3), Y[2]); c.put(c.ell(x - 7, y - 8, r * .5, r * .5), Y[0])
    # óculos, olhos e bico
    c.ln(54, 474, 128, 452, Y[2], 3); c.ln(488, 344, 594, 318, Y[2], 3); c.ln(54, 490, 128, 470, Y[4], 1); c.ln(488, 362, 594, 336, Y[4], 1); c.ln(372, 468, 396, 436, Y[3], 2)
    blink = (mode == "idle" and i == 5) or (mode == "talk" and i == 7); glad = mode == "happy"
    for cx, cy, rx, ry, qx, qy, qr, qs in ((171, 436, 52, 102, 153, 448, 28, 70), (430, 374, 64, 121, 413, 398, 36, 76)):
        e = c.ell(cx, cy, rx, ry, -.12); c.put(e, Y[2]); c.put(e & ~c.ell(cx - 10, cy - 14, rx, ry, -.12), Y[3]); c.edge(e, Y[4])
        if blink: c.ln(qx - qr, qy + 8, qx + qr, qy, PUP, 2)
        elif glad: c.ln(qx - qr, qy + 26, qx, qy - 22, PUP, 2); c.ln(qx, qy - 22, qx + qr, qy + 18, PUP, 2)
        else: c.put(c.ell(qx, qy, qr, qs, -.16), PUP); c.put(c.ell(qx - 8, qy - 34, 12, 14), S[0])
    op = [0, 1, 2, 1, 0, 2, 1, 0][i] if mode == "talk" else 2 if glad else 0
    if op: k = c.mask([(236, 505), (392, 480), (370, 500 + op * 34), (300, 520 + op * 36), (250, 512 + op * 30)]); c.put(k, R[4]); c.edge(k, INK)
    b = c.mask([(218, 526 - op * 6), (238, 468 - op * 8), (282, 438 - op * 8), (346, 428 - op * 8), (374, 446 - op * 8), (404, 490 - op * 6), (340, 514 - op * 6), (276, 528 - op * 6)]); c.put(b, B[2]); c.put(b & (Yy < 470 - op * 8), B[1]); c.edge(b, B[4])
    wing(c, WR, TR, SR, (672, 540), -a - (.1 if glad else 0), 0); c.rim(); return c.im

def mini(i):
    """de frente, como o desenho pequeno; as asas abrem e fecham"""
    c = Cv(60, 56, .0565, 30 - 1052 * .0565, 2); a = .22 + .30 * math.sin(i / 8 * 2 * math.pi); yy, xx = np.mgrid[0:c.h, 0:c.w]; X, Yy = (xx - c.ox) / c.k, (yy - c.oy) / c.k
    for sg in (-1, 1):
        f = lambda L: [(1052 + sg * (x - 1052), y) for x, y in L]; W = [(1270, 330), (1340, 340), (1388, 410), (1400, 520), (1370, 620), (1300, 690), (1262, 640)]; T = [(1310, 560), (1400, 540), (1370, 620), (1300, 690), (1268, 650)]
        q = lambda L: rot(f(L), 1052 + sg * 215, 360, -sg * a); w = c.mask(q(W)); c.put(w, B[2] if sg < 0 else B[3]); c.put(w & c.mask(q(T)), Y[2] if sg < 0 else Y[3])
    F = [(1018, 46), (1084, 46), (1104, 176), (1242, 176), (1274, 222), (1274, 812), (1210, 880), (1130, 925), (1052, 932), (974, 925), (894, 880), (832, 812), (832, 222), (866, 176), (996, 176)]
    m = c.mask(F); c.put(m, R[2]); c.put(m & (Yy < 326), B[2]); c.put(m & (X < 890) & (Yy < 300) & (Yy > 170), B[1]); c.put(m & (X < 1040) & (Yy < 170), B[1]); c.put(m & (X < 900) & (Yy > 730), R[1]); c.put(m & (X + (Yy - 700) * .4 > 1262) & (Yy > 326), R[3])
    s = c.mask([(890, 232), (1212, 232), (1238, 270), (1238, 720), (1200, 760), (900, 760), (868, 720), (868, 270)]); c.put(s, S[2]); d = Yy + X * .6 - 1010 - (i / 8) * 380; c.put(s & (d > 0) & (d < 90), S[0]); c.put(s & (d > 140) & (d < 180), S[1])
    c.put(c.ell(1055, 752, 138, 138), R[3]); c.put(c.ell(1055, 752, 118, 118), B[2]); c.put(c.ell(1055, 760, 66, 66), Y[2]); c.ln(990, 762, 1118, 762, R[3], 1); c.ln(1213, 796, 1213, 796, Y[2], 2)
    c.ln(836, 318, 1268, 318, Y[2], 1)
    for x in (930, 1172):
        c.put(c.ell(x, 310, 48, 78), Y[2])
        if i == 6: c.ln(x - 22, 320, x + 22, 320, PUP, 1)
        else: c.put(c.ell(x, 318, 24, 50), PUP)
    b = c.mask([(980, 350), (1012, 312), (1088, 312), (1126, 350), (1100, 368), (1005, 368)]); c.put(b, B[3]); c.put(b & (Yy < 338), B[1]); c.rim(); return c.im

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); M = ["idle", "talk", "happy", "scan"]
    sh = Image.new("RGBA", (176 * 8, 144 * 4))
    for r, m in enumerate(M):
        for i in range(8): sh.paste(big(m, i), (i * 176, r * 144))
    sh.save(OUT + "/pory.png"); mi = Image.new("RGBA", (60 * 8, 56))
    for i in range(8): mi.paste(mini(i), (i * 60, 0))
    mi.save(OUT + "/pory-mini.png")
