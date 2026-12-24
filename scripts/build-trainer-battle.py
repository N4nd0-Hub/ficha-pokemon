#!/usr/bin/env python3
"""Sprites de batalha dos treinadores: corpo inteiro em proporção alta, 96×96, virados para a esquerda.
Colunas: 0-3 respirando, 4 piscando, 5 arma o lançamento, 6 lança, 7 segura a pose. Linhas na ordem de IDS.
Saída: assets/chalet/trainer-battle.png
Uso para conferir: build-trainer-battle.py saida.png [ids] [quadros] [zoom]"""
import importlib.util, math, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
ramp, hx, SKIN, BLACK, WHITE, GREY = t.ramp, t.hx, t.SKIN, t.BLACK, t.WHITE, t.GREY
W = H = 96
def far(r): return [r[1], r[2], r[3], r[3], r[4]]
INK = hx("#15111c")

class Lay:
    def __init__(s, r): s.r, s.p, s.line = r, {}, tuple((a * 2 + b) // 3 for a, b in zip(r[4], INK))
    def poly(s, pts, hi=1, sh=2, smooth=False, r=None):
        """polígono: brilho na borda de cima à esquerda, sombra na de baixo à direita"""
        r = r or s.r
        if smooth: pts = curve(pts)
        q = inside(pts)
        for (x, y) in q:
            c = 1
            if hi and ((x - hi, y) not in q or (x, y - hi) not in q) and (x + 3, y + 1) in q: c = 0
            if sh and ((x + sh, y) not in q or (x + sh - 1, y + sh) not in q): c = 2
            if sh > 1 and (x + 1, y) not in q and (x - 4, y) in q: c = 3
            s.p[(x, y)] = r[c]
        return s
    def limb(s, pts, ws, r=None):
        r = r or s.r; best = {}
        for (a, b), (wa, wb) in zip(zip(pts, pts[1:]), zip(ws, ws[1:])):
            dx, dy = b[0] - a[0], b[1] - a[1]; L = max(.01, dx * dx + dy * dy); m = max(wa, wb)
            for y in range(int(min(a[1], b[1]) - m), int(max(a[1], b[1]) + m) + 2):
                for x in range(int(min(a[0], b[0]) - m), int(max(a[0], b[0]) + m) + 2):
                    k = max(0, min(1, ((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / L)); ox, oy = x + .5 - a[0] - dx * k, y + .5 - a[1] - dy * k; R = (wa + (wb - wa) * k) / 2; d = math.hypot(ox, oy)
                    if d <= R and (best.get((x, y)) is None or d / R < best[(x, y)][0]): best[(x, y)] = (d / R, -.8 * ox / R - .45 * oy / R)
        for k, (_, v) in best.items(): s.p[k] = r[0] if v > .62 else r[1] if v > -.3 else r[2] if v > -.72 else r[3]
        return s
    def ln(s, pts, c, on=True):
        """traço; on=True só pinta em cima da própria camada"""
        c = s.r[c] if isinstance(c, int) else hx(c) if isinstance(c, str) else c
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(xb - xa), abs(yb - ya))))
            for i in range(n + 1):
                k = (math.floor(xa + (xb - xa) * i / n + .5), math.floor(ya + (yb - ya) * i / n + .5))
                if not on or k in s.p: s.p[k] = c
        return s
    def dots(s, pts, c):
        c = s.r[c] if isinstance(c, int) else hx(c) if isinstance(c, str) else c
        for x, y in pts: s.p[(math.floor(x + .5), math.floor(y + .5))] = c
        return s
    def ell(s, cx, cy, rx, ry, r=None):
        r = r or s.r
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                u, w = (x + .5 - cx) / rx, (y + .5 - cy) / ry
                if u * u + w * w > 1: continue
                v = -.6 * u - .7 * w; s.p[(x, y)] = r[0] if v > .6 else r[1] if v > -.2 else r[2] if v > -.65 else r[3]
        return s
    def cut(s, f): s.p = {k: v for k, v in s.p.items() if not f(*k)}; return s
    def tint(s, f, r2):
        """troca de rampa onde f(x, y): pontas do cabelo, forros, xadrez"""
        m = dict(zip(s.r[:4], r2[:4])); s.p = {k: m.get(v, v) if f(*k) else v for k, v in s.p.items()}; return s
def curve(P, n=5):
    o = []; m = len(P)
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for j in range(n):
            u = j / n; o.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3) for k in (0, 1)))
    return o
def inside(P):
    q = set(); ys = [p[1] for p in P]
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        yy = y + .5; X = []
        for (xa, ya), (xb, yb) in zip(P, P[1:] + P[:1]):
            if (ya <= yy) != (yb <= yy): X.append(xa + (yy - ya) * (xb - xa) / (yb - ya))
        X.sort()
        for a, b in zip(X[::2], X[1::2]):
            for x in range(math.ceil(a - .5), math.ceil(b - .5)): q.add((x, y))
    return q
class Fig:
    def __init__(s): s.g = {}
    def add(s, L, line=True):
        if line:
            for (x, y) in L.p:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + a, y + b) not in L.p: s.g[(x + a, y + b)] = L.line
        s.g.update(L.p); return s

# ------------------------------------------------------------ corpo
X0, Y0 = 48, 25       # centro da cabeça
def at(P, x=X0, y=Y0): return [(a + x, b + y) for a, b in P]
def head(F, c, blink, ear=True):
    s = SKIN[c["skin"]]; e = hx(c["eye"]); dk = tuple(int(v * .5) for v in e); hr = c["brow"]
    keep = {q: v for q, v in F.g.items() if q[1] > 37}
    F.add(Lay(s).poly([(45, 31), (52, 31), (53, 39), (44, 39)], 0, 0).ln([(45, 33), (52, 33)], 2).ln([(47, 34), (52, 34)], 2).ln([(46, 35), (50, 35)], 2))
    F.g.update({q: v for q, v in keep.items() if q[1] > 38 or not 45 <= q[0] <= 51})   # o pescoço some dentro da roupa, sem contorno embaixo
    if ear: F.add(Lay(s).poly(at([(4, -2), (7.4, -2), (7.8, 1), (6, 4), (4, 4)]), 0, 0).dots(at([(6, 0), (6, 1)]), 3))
    L = Lay(s).poly(at([(-7, -8), (6, -8), (6.6, 0), (5.4, 4), (1.5, 7.6), (-2.4, 8.6), (-5, 6.6), (-7, 2.4)]), 0, 0)
    q = L.p
    for (x, y) in list(q):
        if (x + 1, y) not in q or (x + 2, y + 1) not in q: q[(x, y)] = s[2]
    L.ln(at([(-7, -5), (5, -5)]), 2).ln(at([(-6, -4), (4, -4)]), 2); F.add(L)
    f = Lay(s); D = lambda P, k: f.dots(at(P), k)
    if blink: D([(-6, 1), (-5, 1), (0, 1), (1, 1), (2, 1)], INK)
    else:
        D([(-6, -1), (-5, -1), (-4, -1), (0, -1), (1, -1), (2, -1), (3, 0)], INK)
        D([(-6, 0), (0, 0)], "#ffffff"); D([(-5, 0), (1, 0), (2, 0)], dk); D([(-5, 1), (1, 1), (2, 1)], e); D([(-6, 1), (0, 1)], "#dfe4f4"); D([(-5, 2), (1, 2)], s[2])
    D([(-6, -3), (-5, -3), (-4, -2), (0, -2), (1, -3), (2, -3), (3, -3)], hr)
    D([(-4, 5), (-3, 5), (-2, 5)] if not c.get("smirk") else [(-5, 5), (-4, 5), (-3, 5), (-2, 4)], s[3] if c["skin"] != "deep" else s[4])
    if c.get("blush"): D([(3, 3), (4, 3), (-6, 3)], c["blush"])
    F.add(f, False)
def leg(F, c, hip, kn, an, back=False, ws=(9, 7.6, 6), up=None, low=None, cut=None, shoe=None, k="tenis"):
    up = up or c["pants"]; up = far(up) if back else up; L = Lay(up).limb([hip, kn, an], ws)
    if low:
        lo = far(low) if back else low; B = Lay(lo).limb([hip, kn, an], [w - .8 for w in ws]).cut(lambda x, y: y < cut); F.add(B); L.cut(lambda x, y: y >= cut)
    else:
        kx, ky = kn; L.ln([(kx - 2, ky - 1), (kx + 2, ky + 1)], 2).ln([(an[0] - 1, an[1] - 3), (an[0] + 2, an[1] - 4)], 2).ln([(hip[0] + 1, hip[1] + 5), (kx + 2, ky - 4)], 2)
    F.add(L); foot(F, c, an, back, shoe or c["shoe"], k)
def foot(F, c, an, back, r, k):
    r = far(r) if back else r; x, y = an[0], 89; so = hx(c.get("sole", "#e8ebf4"))
    if k == "bota":
        L = Lay(r).poly([(x - 3.4, y - 11), (x + 3.6, y - 11), (x + 3.6, y + 1), (x - 7, y + 1), (x - 7, y - 2.4), (x - 3.4, y - 4.6)], 1, 2)
    elif k == "cano":
        L = Lay(r).poly([(x - 4.2, y - 17), (x + 4.4, y - 17), (x + 3.6, y + 1), (x - 7, y + 1), (x - 7, y - 2.4), (x - 3.4, y - 4.6)], 1, 2).ln([(x - 4, y - 15), (x + 4, y - 15)], 0)
    else: L = Lay(r).poly([(x - 2.8, y - 6), (x + 3.4, y - 6), (x + 3.8, y + 1), (x - 7.4, y + 1), (x - 7.4, y - 1.6), (x - 3.6, y - 3.6)], 1, 2)
    L.ln([(x - 8, y + 1), (x + 3.4, y + 1)], so, False); F.add(L)
    if c.get("feet"): c["feet"](F, x, y, back)
def torso(F, r, sh=(39, 57), wa=(42, 54), hi=(41, 56), y0=38, yw=53, y1=60, line=True):
    L = Lay(r).poly([(44, y0 - 1), (53, y0 - 1), (sh[1] - 1, y0 + 1), (sh[1] + .4, y0 + 5), (wa[1], yw), (hi[1], y1), (hi[0], y1), (wa[0], yw), (sh[0] - .4, y0 + 5), (sh[0] + 1, y0 + 1)], 1, 3); return L
def hand(F, c, p, d, kind, back=False):
    """d = direção (dx, dy) do antebraço"""
    s = SKIN[c["skin"]] if not c.get("glove") else c["glove"]; s = far(s) if back else s; x, y = p; n = math.hypot(*d) or 1; ux, uy = d[0] / n, d[1] / n
    if kind == "none": return
    if kind == "open":
        L = Lay(s).ell(x + ux * 1.6, y + uy * 1.6, 2.7, 2.7); vx, vy = -uy, ux
        for o, l in ((-2, 4.2), (-.4, 5.4), (1.4, 4.8)): L.limb([(x + ux * 2 + vx * o * .6, y + uy * 2 + vy * o * .6), (x + ux * l + vx * o * 1.15, y + uy * l + vy * o * 1.15)], (1.6, 1.4))
        if c.get("dedos"):   # luva sem dedos
            for q in list(L.p):
                if (q[0] + .5 - x) * ux + (q[1] + .5 - y) * uy > 3: L.p[q] = SKIN[c["skin"]][1 if L.p[q] in s[:2] else 2]
        F.add(L)
    elif kind == "point":
        L = Lay(s).ell(x + ux * 1.8, y + uy * 1.8, 2.9, 2.8).limb([(x + ux * 3, y + uy * 3 - .6), (x + ux * 7.4, y + uy * 7.4 - .8)], (1.9, 1.7)); F.add(L)
    else:
        L = Lay(s).ell(x + ux * 1.8, y + uy * 1.8, 3.1, 2.9); L.dots([(x + ux * 2.6 - .5, y + uy * 2.6 + .6), (x + ux * 2.6 + .6, y + uy * 2.6 + 1)], 2); F.add(L)
        if kind == "ball": ball(F, c, x + ux * 4 - (1.6 if ux <= 0 else -1.6), y + uy * 4 - 1.6)
def ball(F, c, x, y):
    x, y = round(x), round(y); r = c["cor"]; L = Lay(BLACK).ell(x, y, 3.6, 3.6, r)
    for (a, b) in list(L.p):
        if b >= y: L.p[(a, b)] = WHITE[1] if a < x + 1 else WHITE[2]
        if b == y - 1 + 0: L.p[(a, b)] = INK
    L.dots([(x - 1, y - 1), (x - 1, y)], "#ffffff").dots([(x - 2, y - 3)], "#ffffff"); F.add(L)
def arm(F, c, pts, kind="fist", back=False, r=None, ws=(7, 6, 5.2), sleeve=2.0, skin=False, cuff=None):
    """sleeve: até onde vai a manga (1 = cotovelo, 2 = punho)"""
    r = r or c["sleeve"]; s = SKIN[c["skin"]]; r = far(r) if back else r; s = far(s) if back else s; a, b, e = pts; d = (e[0] - b[0], e[1] - b[1])
    hand(F, c, e, d, kind, back)
    if sleeve < 2: F.add(Lay(s).limb(pts, [w - 1.4 for w in ws]))
    if sleeve > 0:
        if sleeve >= 2: P, w = pts, ws
        elif sleeve <= 1: P = [a, (a[0] + (b[0] - a[0]) * sleeve, a[1] + (b[1] - a[1]) * sleeve)]; w = (ws[0], ws[0] + (ws[1] - ws[0]) * sleeve + .4)
        else: q = sleeve - 1; P = [a, b, (b[0] + d[0] * q, b[1] + d[1] * q)]; w = (ws[0], ws[1], ws[1] + .2)
        L = Lay(r).limb(P, w)
        if sleeve >= 1: L.ln([(b[0] - 1, b[1] - 1), (b[0] + 1.6, b[1] + 1)], 2)
        F.add(L)
        if cuff:
            n = math.hypot(*d) or 1; q = P[-1]; u = (d[0] / n, d[1] / n); C = Lay(far(cuff) if back else cuff).limb([(q[0] - u[0] * 1.2 - u[1] * 2.2, q[1] - u[1] * 1.2 + u[0] * 2.2), (q[0] - u[0] * 1.2 + u[1] * 2.2, q[1] - u[1] * 1.2 - u[0] * 2.2)], (2.2, 2.2)); F.add(C)
# o lançamento é igual para todos: arma atrás da cabeça, atravessa o corpo e segura
THROW = {1: [(56, 41), (64, 37), (62.5, 27)], 2: [(55, 41), (43.4, 39.4), (30.6, 34.6)], 3: [(55, 41), (44, 41.6), (31.4, 41)]}
DOWN = lambda a: [a, (a[0] - 4.8, a[1] + 8.6), (a[0] - 2.4, a[1] + 16)]   # o outro braço recolhe
THAND = {1: "ball", 2: "open", 3: "open"}
def arms(F, c, th, front, kf, rear, kr, before=None, **k):
    """braço da frente (lado do adversário) e o de trás; no lançamento o de trás passa por cima de tudo"""
    if th == 0: arm(F, c, rear, kr, **k); arm(F, c, front, kf, **k)
    else: arm(F, c, DOWN(front[0]), "fist", **k)
def throw(F, c, th, **k):
    if th: arm(F, c, THROW[th], THAND[th], **k)
def lock(r, pts, ws): return Lay(r).limb(pts, ws)

# ------------------------------------------------------------ personagens. w = balanço do cabelo e das barras (-1, 0, 1); th = passo do lançamento
R_ = ramp; O = t.ORANGE
def virgil(F, c, w, bl, th):
    hr = R_("#7a6690", "#54445f", "#3a2f46", "#291f33", "#140e1c"); hd = R_("#6a6678", "#4c4958", "#383542", "#282530", "#121019")
    def dread(P, back=False):
        L = lock(far(hr) if back else hr, P, (3, 2.8, 2.2)[:len(P)])
        for (x, y) in list(L.p):
            if y % 3 == 0: L.p[(x, y)] = hr[3]
        F.add(L)
    for P in ([(55, 20), (58, 30), (58 + w, 41)], [(57, 22), (61, 31), (61.5 + w, 38)], [(41, 22), (39.5, 30), (39 + w, 37)]): dread(P, True)
    leg(F, c, (51.5, 60), (55, 74), (57, 86), True, (10, 9.4, 8.4)); leg(F, c, (45, 60), (41.5, 74), (40, 86), False, (10, 9.6, 8.6))
    F.add(Lay(O).poly([(38, 70), (42, 70), (42, 77), (37.4, 77)], 1, 1), True)
    F.add(torso(F, BLACK, (38.4, 57.6), (40.6, 56), (40.4, 56.6), y1=63).ln([(41, 61), (56, 61)], 3).ln([(53, 46), (50, 51)], 2).ln([(42, 45), (44, 49)], 2))
    F.add(Lay(hd).poly([(43.5, 52), (53, 52), (55, 59), (41.6, 59)], 1, 2))
    arms(F, c, th, [(40.6, 41.5), (35.4, 50), (31.6, 57)], "ball", [(55.5, 41.5), (60, 50), (53, 56)], "none", ws=(8, 7.4, 6.4))
    head(F, c, bl)
    F.add(Lay(hd).poly([(40, 36), (44, 33.6), (47, 37.6), (52, 35), (54.5, 32.6), (58, 36), (57, 40.6), (50, 41.6), (42.6, 41)], 1, 2, True))
    F.add(Lay(WHITE).ln([(46, 41), (45.6, 48)], 1, False).ln([(50, 41), (50.4, 47)], 1, False).dots([(46, 48), (50, 47)], 3), False)
    F.add(Lay(hr).poly(at([(-8.4, -4), (-8, -9), (-4, -13), (2, -13.6), (7, -11), (9.4, -5), (8.6, 0), (6, -4), (-4, -6)]), 1, 2, True))
    for P in ([(47, 12), (42, 15), (39.5, 22)], [(48, 12), (45, 16), (43, 21)], [(50, 12), (49, 17), (47.4, 21)], [(52, 13), (53, 18), (51.6, 22)], [(54, 14), (56, 21), (56 + w * .5, 32)], [(52, 12), (57.6, 18), (59 + w * .6, 30)]): dread(P)
    throw(F, c, th, ws=(8, 7.4, 6.4))

def longhair(F, h, w, tip=None, y1=60, back=True, wid=0):
    P = [(41, 16), (55, 15), (59, 24), (60 + wid, 36), (62 + wid + w, 48), (61.6 + wid + w * 2, y1 - 3), (57 + w * 2, y1 + 1), (53 + w, y1 - 4), (50, 44), (43, 42), (39 + w * .5, y1 - 16), (37 + w * .5, y1 - 20), (38, 32), (39, 22)]
    L = Lay(h).poly(P, 1, 3, True)
    for a, b, k in (((55, 22), (58 + w, y1 - 6), 2), ((52, 20), (54.6 + w, y1 - 8), 3), ((57.4, 26), (60 + w, y1 - 10), 0), ((41, 24), (39.6, y1 - 20), 2)): L.ln([a, ((a[0] + b[0]) / 2 + .8, (a[1] + b[1]) / 2), b], k)
    if tip: L.tint(lambda x, y: y > y1 - 12 + (x * 7 % 4) or (x < 43 and y > y1 - 24), tip)
    F.add(L)
def faye(F, c, w, bl, th):
    h = R_("#fbeeff", "#e9d2f5", "#cba8e2", "#a583c6", "#4c3070"); pk = R_("#ffb8e4", "#ee8ed0", "#cc62b0", "#9c4490", "#4c2058"); nv = t.NAVY; ct = t.BEIGE
    longhair(F, h, w, pk, 62)
    F.add(Lay(far(ct)).poly([(42, 52), (55, 52), (61 + w, 74), (52, 76), (40, 75), (36.6 + w, 72)], 0, 2))
    leg(F, c, (50.6, 62), (52.6, 74), (54.6, 86), True, (7.4, 5.8, 4.8), up=SKIN["light"], k="bota"); leg(F, c, (45, 62), (43, 74), (41.6, 86), False, (7.4, 5.8, 4.8), up=SKIN["light"], k="bota")
    S = Lay(GREY).poly([(42, 54), (54, 54), (57, 66), (39.4, 66)], 1, 2)
    for a, b in (((44, 57), (42.6, 65)), ((47, 57), (46.6, 65)), ((50, 57), (51, 65)), ((52.6, 57), (54.6, 65))): S.ln([a, b], 3)
    F.add(S); F.add(torso(F, WHITE, (41, 55), (43.6, 53), (43, 54), y1=57).ln([(44, 52), (52, 52)], 2))
    F.add(Lay(nv).ln([(42, 40), (54, 56)], 1, False).ln([(42, 41), (54, 57)], 2, False)); F.add(Lay(nv).poly([(52, 55), (59, 56), (58.6, 63), (52, 62.4)], 1, 2).ln([(53, 58), (58, 58.6)], 3).dots([(55, 59), (56, 59)], "#ffd84a"))
    F.add(Lay(ct).poly([(44.6, 37.6), (42, 38), (38.6, 41), (39.6, 55), (35.4 + w, 74), (41.4 + w, 75.6), (44, 56), (43, 46)], 1, 2).ln([(41, 56), (39 + w, 73)], 2))
    F.add(Lay(ct).poly([(52.6, 37.6), (55, 38), (58, 41), (57, 55), (62 + w, 73), (57.4 + w, 75), (54.4, 57), (54, 46)], 1, 2).ln([(56.6, 56), (59.6 + w, 72)], 2))
    F.add(Lay(ct).poly([(43.6, 35), (40, 38), (43, 44), (46, 39)], 1, 1)); F.add(Lay(ct).poly([(52.6, 35), (57, 38), (54, 44), (51, 39)], 1, 1))
    arms(F, c, th, [(41, 42), (36.4, 50), (31, 55)], "ball", [(55.8, 42), (62.4, 49.4), (57, 55.4)], "fist", ws=(6.6, 5.8, 5.2), cuff=ct)
    head(F, c, bl); F.add(Lay(WHITE).poly([(44.4, 33.6), (52.4, 33.6), (52.8, 37.4), (44, 37.4)], 0, 2))
    T = Lay(h).poly(at([(-9, 7), (-9.4, -3), (-8, -10), (-3, -13.6), (3, -13.8), (8, -11), (10, -4), (10, 9), (8, 14 + w), (7, 6), (6, -1), (4, -4), (2.6, -1.4), (0, -4.4), (-2, -1), (-3.6, -4.4), (-6, -1.6), (-7, 1), (-7.4, 9)]), 1, 2)
    T.ln(at([(-2, -9), (-3, -5)]), 2).ln(at([(3, -9), (5, -4), (8, 4)]), 2).ln(at([(8, -4), (8.6, 8)]), 0); F.add(T)
    B = Lay(nv).poly(at([(-9.6, -6.6), (-4, -8.8), (4, -8.8), (10.4, -6.4), (10.6, -3.4), (4, -6), (-4, -6), (-9.8, -3.6)]), 1, 1); B.dots(at([(-6, -7), (-5, -7)]), "#ffffff"); F.add(B)
    throw(F, c, th, ws=(6.6, 5.8, 5.2), cuff=ct)

def juniper(F, c, w, bl, th):
    h = t.LIME; mg = t.MAG; s = SKIN["fair"]
    longhair(F, h, w, None, 58, wid=1)
    leg(F, c, (51.4, 60), (56, 73), (59, 86), True, (8, 6.8, 5.6), k="cano"); leg(F, c, (45, 60), (40.4, 73), (37, 86), False, (8, 6.8, 5.6), k="cano")
    F.add(torso(F, s, (41, 55), (43.6, 53), (42, 55), y1=59).dots([(47, 55)], 3)); hp = Lay(mg).poly([(42, 57), (55, 57), (56, 64), (41, 64)], 1, 2).ln([(42, 60), (55, 60)], 3).ln([(45, 58), (44, 64)], 3).ln([(52, 58), (53, 64)], 3); F.add(hp)
    F.add(Lay(BLACK).poly([(41.6, 56), (54.6, 56), (55, 59), (41.4, 59)], 1, 1).dots([(43, 57), (45, 57), (51, 57), (53, 57)], "#e8ebf4").dots([(47, 57), (48, 57), (47, 58), (48, 58)], "#b8bcc8"))
    F.add(Lay(GREY).ln([(44, 60), (41, 65), (43, 68), (47, 66)], "#d8dcea", False), False)
    F.add(Lay(BLACK).poly([(42, 38), (54, 38), (57, 41), (55, 50), (54, 52), (43, 52), (42, 50), (39.6, 41)], 1, 2)); K = Lay(WHITE).ell(47.6, 45, 3.4, 2.8); K.poly([(46, 47), (50, 47), (50, 49), (46, 49)], 0, 0).dots([(46, 45), (49, 45), (47, 49), (49, 49)], INK); F.add(K, False)
    A = dict(ws=(6, 5.4, 4.8), sleeve=.62, r=BLACK)
    arms(F, c, th, [(41.4, 41.5), (35, 48.6), (33, 40)], "fist", [(55.6, 41.5), (62, 48), (56, 54)], "fist", **A)
    if not th: F.add(Lay(BLACK).limb([(31.4, 42.6), (36, 42.2)], (3, 3)).dots([(32, 42), (34, 42)], "#d8dcea"))
    head(F, c, bl); F.add(Lay(BLACK).poly([(44.6, 35.6), (52.4, 35), (52.6, 37.4), (44.4, 38)], 0, 0).dots([(47, 37)], "#d8dcea"))
    T = Lay(h).poly(at([(-9.4, 12), (-9.8, -2), (-8, -10), (-3, -13.8), (3, -14), (8.4, -11), (10.4, -3), (10.6, 10), (9, 20 + w), (7.4, 8), (6.4, -1), (4.6, -5), (3, -.8), (1, -4.6), (-1.4, -.4), (-3.6, -5), (-6, -.6), (-7, 2), (-7, 14)]), 1, 2)
    T.ln(at([(1, -12), (-3, -5)]), 2).ln(at([(2, -12), (6, -5), (9, 6)]), 2).ln(at([(-5, -10), (-8, -2), (-8.4, 8)]), 2).ln(at([(-2, -11), (-5, -6)]), 0).ln(at([(5, -10), (8, -4)]), 0); F.add(T)
    throw(F, c, th, **A)
    if th: a, b, e = THROW[th]; F.add(Lay(BLACK).limb([(b[0] + (e[0] - b[0]) * .7, b[1] + (e[1] - b[1]) * .7), (b[0] + (e[0] - b[0]) * .86, b[1] + (e[1] - b[1]) * .86)], (5, 5)))

def owen(F, c, w, bl, th):
    hh = R_("#4c4a5c", "#322f3e", "#24222e", "#1a1822", "#0e0d13"); sc = t.BLUO; yl = t.TANB; rd = t.REDO
    F.add(Lay(hh).ell(56.4, 25, 6.6, 8).ell(40.6, 25.4, 4, 6)); 
    leg(F, c, (51.6, 60), (56, 73.4), (58.6, 86), True, (9.6, 8.2, 6.8), k="bota"); leg(F, c, (45, 60), (40, 73.4), (37.6, 86), False, (9.6, 8.2, 6.8), k="bota")
    F.add(Lay(sc).poly([(56, 40), (60, 42), (64 + w * 2, 54), (60 + w * 2, 57), (57, 50)], 1, 2, False).ln([(61 + w * 2, 53), (62 + w * 2, 56)], 3))
    F.add(torso(F, rd, (37.6, 58), (40.6, 56), (40.4, 56.4), y1=59).ln([(48, 41), (48.4, 58)], 3).ln([(53, 46), (51, 50)], 2)); F.add(Lay(yl).poly([(40.4, 57), (56.4, 57), (56.8, 61), (40, 61)], 1, 1).ln([(43, 58), (43, 60)], 2).ln([(47, 58), (47, 60)], 2).ln([(51, 58), (51, 60)], 2).ln([(54, 58), (54, 60)], 2))
    F.add(Lay(yl).dots([(47, 47), (47, 52)], 0), False)
    A = dict(ws=(8, 7.4, 6.2), cuff=yl)
    arms(F, c, th, [(39.6, 42), (31, 43), (22.6, 39)], "point" if not th else "fist", [(56.4, 42), (63.6, 50), (57, 57)], "fist", **A)
    head(F, c, bl)
    F.add(Lay(sc).poly([(41, 36), (45, 34.4), (52, 34.4), (56.4, 34), (58, 38), (54, 42), (46, 42.6), (40.4, 40)], 1, 2, True).ln([(43, 38), (49, 39.6), (55, 37)], 2))
    F.add(Lay(hh).poly(at([(4.4, -5), (9.6, -5), (11, 1), (9.6, 6), (6.4, 7), (6.6, 0)]), 1, 2, True).dots(at([(8, -2), (9, 2), (7, 4)]), 0)); F.add(Lay(hh).poly(at([(-8, -4), (-6, -5), (-6.6, -1), (-7.6, 2), (-9, 0)]), 0, 0))
    cp = Lay(rd).poly(at([(-8, -4.6), (-7.6, -9), (-4, -13), (2, -14), (7.6, -11.6), (9.8, -6), (9.6, -3.6), (4, -5), (-4, -5)]), 1, 2, True).ln(at([(1, -14), (2, -9), (1.6, -5)]), 2); F.add(cp)
    F.add(Lay(yl).poly(at([(-4, -6.4), (-8, -6.6), (-15, -4.6), (-15.4, -3), (-9, -3.4), (0, -4), (0, -6)]), 1, 1)); F.add(Lay(yl).dots(at([(-3, -9), (-4, -9), (-3, -10), (-3, -8), (-2, -9)]), 0), False)
    throw(F, c, th, **A)

def adson(F, c, w, bl, th):
    bd = R_("#fff6c8", "#f4d878", "#d4a848", "#a47a34", "#523210"); pu = t.PURA
    F.add(Lay(pu).poly([(42, 52), (55, 52), (62 + w * 2, 80), (50, 77), (38, 80), (35 + w, 77)], 0, 3))
    leg(F, c, (51.4, 60), (54, 74), (56, 86), True, (8.6, 7.2, 6)); leg(F, c, (45, 60), (42.4, 74), (41, 86), False, (8.6, 7.2, 6))
    F.add(torso(F, BLACK, (39, 57), (42, 54.6), (41, 55.6), y1=62).ln([(48, 42), (47, 50)], 0).ln([(50, 50), (52, 56)], 0)); F.add(Lay(GREY).poly([(42, 56), (55, 56), (55, 58.4), (42, 58.4)], 0, 1).dots([(47, 57), (48, 57)], "#ffffff"))
    F.add(Lay(WHITE).poly([(44.4, 37), (41, 38), (37.6, 42), (39, 56), (33.4 + w, 80), (41 + w, 82), (43.6, 58), (42.8, 46)], 1, 2).ln([(41, 57), (37.6 + w, 80)], 2))
    F.add(Lay(WHITE).poly([(53, 37), (56, 38), (59.4, 42), (58, 56), (65 + w * 2, 79), (58 + w * 2, 82), (54.6, 58), (54, 46)], 1, 2).ln([(57.6, 57), (62 + w * 2, 78)], 2))
    F.add(Lay(pu).ln([(43.6, 44), (43.8, 56)], 1, False).ln([(53.6, 44), (54.4, 57)], 1, False), False)
    F.add(Lay(WHITE).poly([(44, 34.4), (39.6, 38), (43.4, 46), (46, 39)], 1, 1)); F.add(Lay(WHITE).poly([(52.6, 34), (58, 38), (54, 46), (51, 39)], 1, 1))
    A = dict(ws=(7.6, 6.8, 6))
    arms(F, c, th, [(39.6, 42), (33.6, 49.6), (28.4, 42.6)], "ball", [(57, 42), (62.6, 51), (57.4, 58)], "none", **A)
    head(F, c, bl); F.add(Lay(BLACK).poly([(44.4, 33.6), (52.4, 33.4), (53, 38), (43.8, 38)], 1, 1))
    T = Lay(bd).poly(at([(-8, 1), (-9.6, -4), (-12.6, -9), (-8, -9.4), (-10, -15.4), (-4.6, -13), (-3.6, -19), (.4, -14), (4.4, -19), (5.4, -13), (11, -15), (9, -9.4), (13, -7), (9.4, -3), (10.6, 2), (7, 2), (6.4, -3), (4, -5), (2, -2.4), (0, -5), (-3, -2), (-4.6, -5), (-6.6, -2)]), 1, 2)
    T.ln(at([(-7, -13), (-5, -6)]), 2).ln(at([(-2, -16), (-1, -8)]), 2).ln(at([(4, -16), (3, -8)]), 2).ln(at([(9, -12), (6, -7)]), 2).ln(at([(-3, -16), (-3, -11)]), 0).ln(at([(3, -16), (2, -12)]), 0); F.add(T)
    F.add(Lay(BLACK).poly(at([(-9, -7), (0, -8.6), (9.6, -6.6), (9.8, -3.6), (0, -5.4), (-9, -4)]), 1, 1)); G = Lay(pu).ell(43, 18.8, 2.8, 2.2).ell(50.4, 18.4, 3.2, 2.3); G.dots([(42, 18), (49, 17)], "#ffffff"); F.add(G)
    F.add(Lay(BLACK).poly([(57, 18), (62 + w, 17.4), (63 + w, 20), (57, 21)], 0, 1))
    throw(F, c, th, **A)

def kiichi(F, c, w, bl, th):
    o = O; pk = t.PNKK; bu = t.BLUK; tl = t.TEALK
    def braid(P, back=False):
        L = lock(o, P, (4.6, 4.8, 4)); 
        for (x, y) in list(L.p):
            v = L.p[(x, y)]; i = L.r.index(v) if v in L.r else 1; b = (y // 4) % 2; L.p[(x, y)] = (pk if b else bu)[min(3, i + (1 if back else 0))]
            if y % 4 == 0: L.p[(x, y)] = (pk if b else bu)[3]
        F.add(L); e = P[-1]; F.add(Lay(o).ell(e[0], e[1] + 2.6, 2.4, 2.8))
    braid([(57, 30), (62, 40), (63 + w * 2, 51)], True)
    leg(F, c, (51.8, 60), (57, 73), (60, 86), True, (9, 7.8, 6.6)); leg(F, c, (45, 60), (39.6, 72.6), (36.6, 86), False, (9, 7.8, 6.6))
    F.add(torso(F, WHITE, (40, 56), (43, 54), (42, 55.4), y1=60).ln([(48, 42), (48, 55)], 2)); F.add(Lay(t.DORG).poly([(42, 56.6), (55, 56.6), (55.4, 59.6), (41.6, 59.6)], 0, 1).dots([(47, 57), (48, 58), (47, 58), (48, 57)], "#ffd84a"))
    F.add(Lay(tl).poly([(45, 37), (41, 38), (38, 42), (40, 57), (45.6, 58), (45, 48)], 1, 2).ln([(45, 44), (45.4, 57)], pk[1])); F.add(Lay(tl).poly([(52, 37), (56, 38), (59, 42), (57.4, 57.4), (52.4, 58.4), (52, 48)], 1, 2).ln([(52, 44), (52.6, 57)], pk[1]))
    A = dict(ws=(7.4, 6.8, 5.8), cuff=pk)
    arms(F, c, th, [(40, 42), (33.6, 49), (28.4, 40.6)], "fist", [(56.4, 42), (63, 49.6), (56, 55.6)], "fist", **A)
    head(F, c, bl); F.add(Lay(tl).poly([(43, 35.4), (47, 38.4), (53.4, 35), (55, 38.4), (50, 41), (46, 41.4), (41.8, 39)], 1, 1))
    F.add(Lay(o).poly(at([(-8, 1), (-8, -5), (0, -7), (8, -6), (9, 3), (6.6, 3), (6, -1), (4, -4), (2.4, -.6), (.4, -4), (-1.6, -.4), (-3.6, -4), (-6, -.4)]), 1, 2))
    T = Lay(pk).poly(at([(-9, -4.4), (-8.6, -9.6), (-4.6, -13.6), (1, -14.8), (7, -13), (10, -8), (10, -4), (4, -5.8), (-4, -5.8)]), 1, 2, True); T.tint(lambda x, y: ((y + (x - 48) ** 2 // 40) // 3) % 2, bu); F.add(Lay(pk).ell(42.4, 11.6, 2.8, 2.8).ell(54.6, 11.4, 3, 3)); F.add(T)
    F.add(Lay(pk).poly(at([(-9.6, -6.6), (0, -8), (10.4, -6.4), (10.4, -3.4), (0, -5.2), (-9.6, -3.6)]), 1, 1))
    braid([(40, 27), (38.6, 34), (39.4 + w, 41)])
    throw(F, c, th, **A)

def lyra(F, c, w, bl, th):
    h = R_("#8aa4f8", "#5468dc", "#3c4cb4", "#2c3680", "#141a44"); cy = t.CYA; yl = t.YEL; s = SKIN["tan"]; gt = R_("#7c8498", "#4c5468", "#363c4e", "#262a38", "#10121c")
    F.add(Lay(gt).limb([(55, 48), (66, 20)], (3, 2.6))); F.add(Lay(gt).poly([(64, 20), (67, 13), (71, 14.6), (68.6, 21.6)], 1, 1).dots([(64, 16), (71, 18), (65, 19), (70, 21)], "#d8dcea"))
    F.add(Lay(gt).poly([(50, 47), (58, 46), (63, 52), (62, 60), (55, 64), (47, 60)], 1, 2, True).ell(57, 55, 2.2, 2.2, cy))
    leg(F, c, (51.4, 60), (54.6, 73.6), (56.6, 86), True, (8.6, 7.4, 6.4), k="bota"); leg(F, c, (45, 60), (41, 73.6), (39, 86), False, (8.6, 7.4, 6.4), k="bota")
    F.add(torso(F, s, (41, 55.4), (43.6, 53), (41.8, 55.4), y1=60).dots([(47, 55)], 3).ln([(45, 40), (49, 41)], 2)); F.add(Lay(BLACK).poly([(41.6, 57.4), (55.6, 57.4), (56.4, 63), (41, 63)], 1, 2).ln([(42, 60), (55, 60)], "#8d93a6").dots([(47, 60), (48, 60)], "#ffffff"))
    F.add(Lay(BLACK).poly([(42, 42), (50, 41), (55.6, 38), (56.6, 42), (54, 52), (43.4, 52)], 1, 2)); F.add(Lay(yl).poly([(53, 38), (56, 39), (45.6, 52), (43, 50.6)], 1, 1).ln([(51, 42), (49, 44)], INK).ln([(48, 46), (46, 48)], INK))
    A = dict(ws=(6.4, 5.8, 5), sleeve=0)
    arms(F, c, th, [(41.6, 42), (35, 49.6), (28.6, 46)], "open", [(55.6, 42), (62, 50), (56, 57)], "fist", **A)
    if not th: F.add(Lay(BLACK).limb([(30.2, 45), (31.4, 49.6)], (3, 3)))
    head(F, c, bl); F.add(Lay(BLACK).poly([(44.8, 35.4), (52.6, 35), (52.8, 37), (44.6, 37.4)], 0, 0))
    F.add(Lay(BLACK).dots(at([(6, 4), (6, 5), (6, 6)]), "#d8dcea"), False)
    T = Lay(h).poly(at([(-10.4, 5), (-10, -1), (-11.6, -5), (-9, -9), (-6, -14), (-1, -15), (1, -17), (3, -14.6), (8, -13), (11, -8), (13.4, -7), (11.6, -3), (13, 2 + w * .5), (10.6, 3), (12 + w, 8), (7, 6.6), (6.6, 0), (4.6, -4), (3, 0), (1, -4), (-2, .4), (-3.6, -4.6), (-5.6, 0), (-7, 1), (-7, 5), (-9, 8 + w)]), 1, 2)
    T.tint(lambda x, y: (y > 26 + (x % 3)) or (x > 58 and y > 22) or (x < 40 and y > 23), cy); T.ln(at([(-2, -14), (-5, -6)]), 2).ln(at([(1, -14), (5, -7), (8, 1)]), 2).ln(at([(5, -12), (9, -6)]), 0).ln(at([(-5, -12), (-8, -5)]), 0).ln(at([(-1, -9), (1, -7)]), INK).ln(at([(1, -10), (3, -8)]), INK); F.add(T)
    throw(F, c, th, **A)

def kleon(F, c, w, bl, th):
    h = R_("#d4f88c", "#90d448", "#5cac38", "#3c842c", "#173c1c"); gd = t.GOK; gr = t.GRK
    F.add(Lay(WHITE).poly([(54, 56), (60, 60), (67 + w * 2, 74), (60 + w, 74), (53, 66)], 1, 2).ln([(61 + w, 73), (66 + w * 2, 73)], gd[1]))
    leg(F, c, (51.4, 60), (55.6, 73.6), (57.6, 86), True, (7.4, 6, 5), up=SKIN["light"]); leg(F, c, (45, 60), (40.6, 73.6), (38.4, 86), False, (7.4, 6, 5), up=SKIN["light"])
    F.add(Lay(BLACK).limb([(38, 76), (43, 76.6)], (2.4, 2.4))); F.add(Lay(BLACK).limb([(38, 80), (42, 80.4)], (2, 2)).dots([(40, 80)], gd[1]))
    F.add(Lay(far(WHITE)).poly([(48, 58), (56, 58), (61.4, 72), (51, 73.4)], 0, 2).ln([(51, 72.4), (61, 71)], gr[1]).ln([(52, 71), (60, 70)], gr[2])); F.add(Lay(WHITE).poly([(41, 58), (50, 58), (47.6, 73), (35.4, 71.6)], 1, 2).ln([(36, 71), (47, 72)], gr[1]).ln([(36, 70), (47, 71)], gr[1]).ln([(44, 60), (42, 69)], 2))
    F.add(torso(F, WHITE, (39.4, 56.6), (42.6, 54.4), (41.6, 55.6), y1=59).ln([(47, 41), (47, 50)], gd[1]).dots([(46, 43), (48, 43), (46, 46), (48, 46)], gd[1]).ln([(52, 45), (51, 50)], 2)); F.add(Lay(BLACK).poly([(42, 51), (55, 51), (56, 58.6), (41, 58.6)], 1, 2).ln([(41, 52), (55, 52)], gd[1]).ln([(41, 58), (56, 58)], gd[1]))
    F.add(Lay(gr).ell(52, 61.6, 3.4, 3).ell(50, 59, 1.4, 1.4).ell(54, 59, 1.4, 1.4).dots([(50, 61), (53, 61)], INK)); F.add(Lay(gd).ln([(51, 65), (50 + w, 69)], 1, False).ln([(53, 65), (54 + w, 69)], 1, False), False)
    c = {**c, "glove": BLACK, "dedos": 1}
    def slv(P, back=False):
        a, b, e = P; arm(F, c, P, "none", back, ws=(7.4, 8, 9)); d = (e[0] - b[0], e[1] - b[1]); n = math.hypot(*d) or 1; u = (d[0] / n, d[1] / n)
        for q, r in ((.4, gd), (2, gr)): F.add(Lay(r).limb([(e[0] - u[0] * q - u[1] * 3.6, e[1] - u[1] * q + u[0] * 3.6), (e[0] - u[0] * q + u[1] * 3.6, e[1] - u[1] * q - u[0] * 3.6)], (1.8, 1.8)), q > 1)
    fr = [(40.4, 42), (34, 47), (30, 40)]; re_ = [(56, 42), (62, 48.4), (62.6, 55.6)]
    if not th: hand(F, c, (62.8, 56.6), (0, 1), "fist"); slv(re_)
    if not th: hand(F, c, (29.2, 38.6), (-.4, -1), "open"); slv(fr)
    else: d = DOWN(fr[0]); hand(F, c, (d[2][0] + .4, d[2][1] + 1), (.3, 1), "fist"); slv(d)
    head(F, c, bl); F.add(Lay(gr).poly([(43.6, 36), (48, 38.6), (53.6, 35.6), (54, 38), (49, 41), (47, 41), (42.6, 38.6)], 1, 1)); F.add(Lay(gd).dots([(47, 40), (48, 40), (47, 41), (48, 41)], 1))
    T = Lay(h).poly(at([(-10, 6 + w), (-9.4, 0), (-10.4, -5), (-8, -11), (-3, -14.6), (2, -15), (8, -12.6), (10.6, -7), (10.4, 0), (12.4 + w, 6), (9.6, 6), (10 + w, 11), (6.4, 7), (6.4, 0), (4.4, -4.6), (3.6, -1), (.6, -4), (-1.6, 1), (-3.4, -4), (-6, -.8), (-7.4, 3)]), 1, 2)
    T.ln(at([(1, -13), (-3, -5)]), 2).ln(at([(2, -13), (6, -6), (8, 3)]), 2).ln(at([(-4, -12), (-8, -4)]), 0).ln(at([(5, -11), (8.6, -5)]), 0); F.add(T); F.add(Lay(h).limb([(48, 11), (44, 7.4), (41 + w, 9.4)], (1.8, 1.6, 1.4)))
    if th: a, b, e = THROW[th]; hand(F, c, e, (e[0] - b[0], e[1] - b[1]), THAND[th]); slv(THROW[th])

def adrien(F, c, w, bl, th):
    h = R_("#c4e0f8", "#84b0dc", "#5c88b8", "#42688f", "#182c48"); ap = R_("#6c8cc8", "#40609c", "#304a7c", "#243860", "#10192f"); iv = c["shirt"]
    leg(F, c, (51.4, 60), (53.4, 74), (55, 86), True, (8.6, 7.4, 6.2), k="bota"); leg(F, c, (45, 60), (42.6, 74), (41.4, 86), False, (8.6, 7.4, 6.2), k="bota")
    A_ = Lay(ap).poly([(41.4, 56), (55.6, 56), (58 + w, 79), (38.6 + w * .5, 79)], 1, 3).ln([(45, 60), (43, 78)], 2).ln([(51, 60), (52.6, 78)], 2).ln([(39, 77), (57, 77)], 3); F.add(A_); F.add(Lay(ap).poly([(44, 63), (51.6, 63), (51.8, 70), (43.4, 70)], 1, 1))
    F.add(torso(F, iv, (38.6, 57.4), (42, 54.8), (41.4, 55.8), y1=59).ln([(54, 46), (52, 52)], 2)); F.add(Lay(t.NAVA).poly([(45, 38), (51.4, 38), (49, 47), (47.6, 47)], 0, 1).dots([(48, 41)], "#e8ebf4"))
    F.add(Lay(BLACK).poly([(41.4, 53.6), (55.6, 53.6), (56, 58.6), (41, 58.6)], 1, 2)); F.add(Lay(BLACK).poly([(43, 57), (46.6, 57), (47 + w, 70), (44 + w, 69)], 1, 1)); F.add(Lay(BLACK).ell(43, 57, 3, 2).ell(48, 57, 2.8, 1.9))
    A = dict(ws=(7.6, 7, 5.6), sleeve=1.18)
    if th: arm(F, c, [(40, 42), (35.6, 50.6), (38, 58)], "fist", **A)
    else:   # braços cruzados
        arm(F, c, [(56.4, 42), (59, 50.4), (45, 51)], "fist", **A); arm(F, c, [(40, 42), (37.4, 50.6), (51, 47.6)], "fist", **A)
    head(F, c, bl); F.add(Lay(iv).poly([(44, 34), (39.8, 37), (42.6, 43), (46.4, 39.4)], 1, 1)); F.add(Lay(iv).poly([(52.6, 33.6), (57.4, 37), (54, 43), (50.6, 39.4)], 1, 1))
    T = Lay(h).poly(at([(-9.4, 4), (-9, -2), (-10, -6), (-8, -11), (-3, -14), (2, -15), (4, -13.6), (8, -12), (10.6, -7), (9.8, -1), (11.6 + w, 5), (8, 4.6), (7, 9), (6, 3), (6, -2), (4, -4.6), (2.8, 0), (.4, -4.4), (-2.4, 1), (-3.4, -4), (-5.6, .6), (-6.6, 1), (-7.6, 6)]), 1, 2)
    T.ln(at([(2, -13), (-2, -5)]), 2).ln(at([(3, -12), (6, -6), (8, 2)]), 2).ln(at([(-3, -12), (-7, -5)]), 0).ln(at([(6, -10), (8.6, -5)]), 0); F.add(T)
    throw(F, c, th, **A)

def haruto(F, c, w, bl, th):
    h = R_("#ffd09c", "#fc9c4c", "#dc6c2c", "#a84a24", "#4a1c0c"); tl = t.AQUA; jk = t.CREAM; dk = t.CHOC
    F.add(Lay(dk).poly([(55, 40), (62, 41), (65, 47), (64.6, 60), (58, 62), (54, 58)], 1, 2, True).ln([(58, 52), (64, 52)], 3).dots([(61, 56), (62, 56)], O[1]))
    leg(F, c, (51.4, 60), (54.6, 74), (56.4, 86), True, (9, 7.8, 6.6)); leg(F, c, (45, 60), (41.4, 74), (39.4, 86), False, (9, 7.8, 6.6))
    F.add(torso(F, WHITE, (39.6, 57), (42, 54.6), (41.4, 55.8), y1=60).ln([(44, 57), (54, 57)], 2)); F.add(Lay(dk).poly([(45.6, 47), (51.4, 46.4), (52, 51), (46, 51.6)], 1, 1, True).dots([(47, 49), (50, 48)], O[1]))
    F.add(Lay(jk).poly([(45, 37), (41, 38), (37.8, 42), (39.4, 57), (38.4 + w * .5, 65), (45 + w * .5, 66), (45, 50)], 1, 2).ln([(45, 44), (45, 64)], 3).dots([(43, 48), (43, 54), (43, 60)], dk[1]).ln([(39.6, 58), (43, 59)], 2)); F.add(Lay(jk).poly([(52, 37), (56, 38), (59.4, 42), (58, 57), (60 + w, 64), (53.6 + w, 66), (53, 50)], 1, 2).ln([(56, 58), (59, 57)], 2))
    F.add(Lay(dk).poly([(53.6, 37.6), (56, 38), (56.6, 48), (55, 58), (53.6, 57.6), (54.4, 48)], 1, 1))
    A = dict(ws=(7.8, 7.2, 5.6), sleeve=1.84)
    arms(F, c, th, [(39.8, 42), (34.6, 50.4), (28, 50)], "ball", [(57.4, 42), (63, 51), (55, 46.4)], "fist", **A)
    head(F, c, bl); F.add(Lay(dk).poly([(44, 34.4), (52.6, 34), (54, 37.6), (49, 40), (43.4, 38.4)], 1, 1)); F.add(Lay(WHITE).poly([(41, 37), (44, 35.4), (47.6, 40.4), (52, 39), (54.6, 34.6), (58, 37), (56, 41.6), (49, 43.4), (42.6, 42)], 1, 2, True).ln([(46, 43), (46, 47)], INK).ln([(51, 43), (51, 46)], INK))
    B = Lay(tl).poly(at([(6, 0), (10, 2), (11.4 + w, 8), (7, 7.6)]), 0, 1); F.add(B)
    T = Lay(h).poly(at([(-9, 3), (-9.6, -3), (-11, -7), (-8, -10), (-6, -14), (-3, -14), (-4.6, -19.4), (1, -15.4), (5, -15), (9, -11.6), (12, -9), (10.4, -5), (12.4, -1), (9.6, 0), (10.6, 4), (7, 3), (6.2, -2), (4.4, -4.6), (2.6, -.4), (.6, -4.6), (-2, .4), (-3.6, -4.4), (-5.8, 0), (-7, 0)]), 1, 2)
    T.ln(at([(-3, -13), (-5, -6)]), 2).ln(at([(1, -13), (4, -6)]), 2).ln(at([(6, -12), (9, -4)]), 2).ln(at([(-1, -12), (-2, -7)]), 0).ln(at([(4, -12), (6, -8)]), 0); F.add(T); F.add(Lay(t.YEL).ln(at([(3, -9), (1, -7), (3, -7), (1, -5)]), 0, False), False)
    throw(F, c, th, **A)

def ranger(F, c, w, bl, th):
    hr = R_("#a0704c", "#744c34", "#563626", "#3c261c", "#1c100c"); gn = R_("#7cd08c", "#3f9a5e", "#2c7448", "#205536", "#0c2618"); ve = R_("#ecd09c", "#cca468", "#a47c48", "#785834", "#382414"); rd = t.REDO; lt = R_("#d88858", "#a85c38", "#7c402c", "#582c22", "#28120e")
    F.add(Lay(lt).poly([(55, 39), (62, 40), (64, 46), (63.6, 58), (57, 60), (54, 56)], 1, 2, True)); F.add(Lay(ve).limb([(55, 38), (65, 38.6)], (4.6, 4.6)))
    leg(F, c, (51.4, 60), (55, 73.6), (57, 86), True, (9, 7.8, 6.6), k="bota"); leg(F, c, (45, 60), (41, 73.6), (38.8, 86), False, (9, 7.8, 6.6), k="bota")
    F.add(torso(F, c["shirt"], (39.6, 56.8), (42.4, 54.6), (41.4, 55.8), y1=60).ln([(48, 42), (48, 55)], 2)); F.add(Lay(lt).poly([(41.8, 56.4), (55.4, 56.4), (55.8, 59.6), (41.4, 59.6)], 0, 1).dots([(47, 57), (48, 57), (47, 58), (48, 58)], "#ffd84a"))
    F.add(Lay(ve).poly([(44.6, 37.4), (41, 38.6), (39.6, 45), (41, 57), (45.6, 57.6), (45, 46)], 1, 2).ln([(41, 50), (45, 50)], 3).ln([(41, 51), (41, 54)], 2)); F.add(Lay(ve).poly([(52.4, 37.4), (56, 38.6), (57, 45), (56, 57), (52, 57.6), (52, 46)], 1, 2).ln([(52, 50), (56, 50)], 3))
    A = dict(ws=(7.2, 6.6, 5.6), sleeve=1.2)
    arms(F, c, th, [(40.4, 42), (34.6, 49.6), (28.8, 45.4)], "ball", [(56.4, 42), (62.6, 49.8), (57, 57)], "fist", **A)
    head(F, c, bl); F.add(Lay(rd).poly([(42.6, 36.4), (48, 37.6), (54, 34.8), (55.6, 38), (50, 41.4), (46, 45), (43.4, 40.6)], 1, 2))
    F.add(Lay(hr).poly(at([(-8, 1), (-8.4, -5), (0, -8), (8, -6), (9.6, 0), (8.4, 6), (6.6, 4), (6, -1), (4, -4), (2, 0), (0, -4), (-2, 0), (-4, -4), (-6.6, 0)]), 1, 2))
    F.add(Lay(WHITE).poly(at([(5, -12), (10, -19), (12, -17), (9, -9)]), 1, 1).ln(at([(6, -11), (11, -18)]), 3)); F.add(Lay(gn).poly(at([(-6.6, -6), (-5.6, -12), (-1, -14.6), (4, -14), (7.6, -11), (8, -6)]), 1, 2, True)); F.add(Lay(rd).poly(at([(-7, -8), (8, -8), (8.4, -6), (-7.4, -6)]), 0, 1)); F.add(Lay(gn).poly(at([(-13.6, -4.6), (-7, -6.8), (8, -6.8), (13.6, -4.4), (12, -2.8), (4, -4.2), (-5, -4.2), (-12, -2.8)]), 1, 1))
    throw(F, c, th, **A)

def scout(F, c, w, bl, th):
    h = R_("#8cecec", "#3cbcc0", "#2a8c98", "#1e6474", "#0a2a34"); nv = c["sleeve"]; lt = c["shoe"]
    F.add(Lay(h).poly([(55, 16), (62, 17), (66 + w, 26), (66 + w * 2, 40), (62 + w * 2, 47), (59 + w, 38), (57, 26)], 1, 3, True).ln([(60, 20), (63 + w, 30), (63 + w * 2, 42)], 2))
    leg(F, c, (51.2, 60), (54.8, 73.4), (57, 86), True, (7.8, 6.4, 5.6), up=SKIN["tan"], k="cano"); leg(F, c, (45, 60), (41, 73.4), (38.6, 86), False, (7.8, 6.4, 5.6), up=SKIN["tan"], k="cano")
    F.add(Lay(far(nv)).poly([(48, 57), (55.6, 57), (57.6, 67), (50, 68)], 0, 2)); F.add(Lay(nv).poly([(41.4, 57), (49.6, 57), (48.4, 67.6), (39.6, 67)], 1, 2).ln([(40, 65), (48, 66)], 0))
    F.add(torso(F, c["shirt"], (41, 55.4), (43.4, 53.2), (42, 55), y1=59)); F.add(Lay(lt).poly([(42, 55.6), (55, 55.6), (55.4, 58.8), (41.6, 58.8)], 1, 1).dots([(47, 56), (48, 56), (47, 57), (48, 57)], "#ffd84a")); F.add(Lay(lt).poly([(52, 58), (57.6, 58), (57.6, 64), (52.4, 64)], 1, 1))
    A = dict(ws=(6.6, 6, 5.2), sleeve=1.5)
    arms(F, c, th, [(41.6, 42.6), (35.6, 49.6), (30, 43.6)], "ball", [(55.6, 42.6), (62, 49.4), (57, 55)], "fist", **A)
    F.add(Lay(O).poly([(43, 36), (53.4, 36), (60, 42.6), (59 + w * .5, 48), (52, 46), (47, 50), (42, 46.4), (37, 47), (37.6, 41.6)], 1, 2).ln([(47, 41), (46, 47)], 2).ln([(54, 40), (56, 45)], 2))
    head(F, c, bl); F.add(Lay(O).poly([(42.4, 36), (48, 37.8), (54.4, 34.8), (56, 38.4), (50, 41.6), (43, 40.4)], 1, 1)); F.add(Lay(t.YEL).dots([(47, 40), (48, 40), (47, 41), (48, 41)], 1))
    T = Lay(h).poly(at([(-8.6, 3), (-9, -4), (-7.6, -10), (-3, -13.6), (3, -13.8), (8, -11), (9.8, -5), (9, 2), (7, 6), (6.4, -1), (4.2, -4.4), (2, -.6), (0, -4.4), (-2.4, 0), (-4, -4), (-6.4, 0), (-7, 5)]), 1, 2)
    T.ln(at([(-1, -12), (-4, -5)]), 2).ln(at([(3, -12), (6, -4)]), 2); F.add(T)
    F.add(Lay(lt).poly(at([(-9.4, -8), (0, -9.6), (10, -7.6), (10, -5), (0, -7), (-9.4, -5)]), 1, 1)); G = Lay(lt).ell(42.6, 17.6, 3.6, 3.2).ell(50.6, 17, 4, 3.4); F.add(G); G = Lay(t.BLUK).ell(42.6, 17.6, 2.2, 1.9).ell(50.6, 17, 2.6, 2.1); G.dots([(42, 17), (50, 16)], "#ffffff"); F.add(G, False)
    throw(F, c, th, **A)

def spec(id, fn, **k):
    b = t.CH[id]; return {**{q: b[q] for q in ("skin", "eye", "shirt", "sleeve", "pants", "shoe", "sole")}, "blush": b.get("blush"), "fn": fn, **k}
def laces(F, x, y, back): F.add(Lay(BLACK).ln([(x - 2, y - 14), (x, y - 12), (x - 2, y - 10), (x, y - 8), (x - 2, y - 6), (x - 1, y - 4)], "#9aa0bc" if back else "#e8ebf4", False), False)
def flash(F, x, y, back): F.add(Lay(BLACK).ln([(x - 3, y - 3), (x - 1, y - 2), (x - 3, y - 1), (x, y)], "#7a44c0" if back else "#a45cff", False), False)
def toe(F, x, y, back): F.add(Lay(WHITE).dots([(x - 7, y - 1), (x - 6, y - 1), (x - 7, y), (x - 6, y), (x - 6, y - 2)], "#c8cde0" if back else "#f4f6ff"), False)
def pois(F, x, y, back): F.add(Lay(BLACK).dots([(x - 5, y - 1), (x - 2, y - 2), (x, y - 1), (x + 1, y - 4)], "#4cb43c"), False)
def fita(F, x, y, back): F.add(Lay(BLACK).ln([(x - 3, y - 7), (x + 3, y - 7)], "#6c4028", False).ln([(x - 4, y - 4), (x + 3, y - 4)], "#6c4028", False), False)
CH = {
    "virgil": spec("virgil", virgil, brow=hx("#291f33"), cor=O),
    "faye": spec("faye", faye, brow=hx("#a583c6"), cor=t.LILAC, sleeve=t.BEIGE),
    "juniper": spec("juniper", juniper, brow=hx("#54881f"), cor=t.MAG, feet=laces, sole="#6b6880"),
    "owen": spec("owen", owen, brow=hx("#1a1822"), cor=t.REDO, feet=fita),
    "adson": spec("adson", adson, brow=hx("#a47a34"), cor=t.PURA, feet=flash, smirk=1),
    "kiichi": spec("kiichi", kiichi, brow=hx("#8c3816"), cor=t.TEALK, feet=toe),
    "lyra": spec("lyra", lyra, brow=hx("#2c3680"), cor=t.YEL),
    "kleon": spec("kleon", kleon, brow=hx("#3c842c"), cor=t.GRK, feet=pois, smirk=1),
    "adrien": spec("adrien", adrien, brow=hx("#42688f"), cor=t.APA),
    "haruto": spec("haruto", haruto, brow=hx("#a84a24"), cor=O, smirk=1),
    "ranger": spec("ranger", ranger, brow=hx("#3c261c"), cor=t.GRK),
    "scout": spec("scout", scout, brow=hx("#1e6474"), cor=t.CYA),
}
IDS = list(CH)
FRAMES = [(0, 0, 0, 0), (0, 1, 0, 0), (1, 1, 0, 0), (1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 1), (0, 1, 0, 2), (0, 1, 0, 3)]   # (peito desce, balanço, pisca, lançamento)
def render(cid, k):
    b, w, bl, th = FRAMES[k]; F = Fig(); c = CH[cid]; c["fn"](F, c, w, bl, th); im = Image.new("RGBA", (W, H)); lean = {1: 2, 2: -4, 3: -3}.get(th, 0)
    for (x, y), col in F.g.items():
        if y < 0 or y > 95: continue
        if lean: x += round(lean * max(0, 62 - y) / 40)
        if b and y == 58: continue
        Y = y + (1 if b and y < 58 else 0)
        if 0 <= x < W and 0 <= Y < H: im.putpixel((x, Y), tuple(col) + (255,))
    return im
if __name__ == "__main__":
    if len(sys.argv) > 1:
        ids = sys.argv[2].split(",") if len(sys.argv) > 2 else IDS; fr = [int(v) for v in sys.argv[3].split(",")] if len(sys.argv) > 3 else [0]; z = int(sys.argv[4]) if len(sys.argv) > 4 else 4; cel = [(i, f) for i in ids for f in fr]; n = min(len(cel), 6 if len(fr) == 1 else len(fr) * max(1, 8 // len(fr)))
        p = Image.new("RGBA", (W * n, H * ((len(cel) + n - 1) // n)), (150, 190, 160, 255))
        for i, (a, f) in enumerate(cel): p.alpha_composite(render(a, f), (i % n * W, i // n * H))
        p.resize((p.width * z, p.height * z), 0).save(sys.argv[1])
    else:
        out = Image.new("RGBA", (W * len(FRAMES), H * len(IDS)))
        for r, cid in enumerate(IDS):
            for k in range(len(FRAMES)): out.paste(render(cid, k), (k * W, r * H))
        out.save("assets/chalet/trainer-battle.png")
