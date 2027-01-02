#!/usr/bin/env python3
"""Moradores do mundo, no mesmo molde dos treinadores (32×48, frente/lado/costas × 4).
Saída: assets/world/npcs.png (uma linha por morador, na ordem de NPC)."""
import importlib.util, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(__file__), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
from importlib import reload
globals().update({k: getattr(t, k) for k in ("hx", "ramp", "Lay", "Fig", "SKIN", "WHITE", "GREY", "BLACK", "head_front", "head_side", "legs_front", "legs_side", "torso_front", "torso_side", "arms_front", "arm_side", "bang")})
SKIN["pale"] = ramp("#f4f4ff", "#dcdff0", "#b4bad6", "#868eb4", "#343a5c"); SKIN["ghost"] = ramp("#f4ffff", "#c8f0ff", "#94cdf0", "#649cd0", "#28508c")
W, H = t.W, t.H
def R(*c): return ramp(*c)
BROWN = R("#b88458", "#8a5a3a", "#684028", "#4a2c20", "#22120e"); GREYH = R("#f4f6fc", "#ccd2e0", "#a4acc2", "#7c84a0", "#3a4060"); PINKH = R("#ffd0e4", "#f490ba", "#cc6496", "#984674", "#481e3c"); REDH = R("#ff9a6c", "#dc5c34", "#aa3e28", "#7c2c22", "#381210"); DARKH = R("#6c6684", "#46405c", "#322e44", "#232032", "#0e0c18"); BLOND = R("#fff0a8", "#f0cc64", "#cca040", "#98742e", "#4c3418")
LEATH = R("#c89468", "#94643e", "#6e4830", "#503424", "#24140e"); STEEL = R("#eef2fa", "#b4bcd0", "#848ca8", "#5c6484", "#242a44"); TEALR = R("#7ce0d0", "#38a8a0", "#287c80", "#1c5862", "#0a2830"); NAVY = R("#7c90c8", "#4c609c", "#364674", "#263254", "#0e1428"); NIGHTR = R("#5c648c", "#3c4264", "#2a2e4a", "#1c2036", "#0a0c1a"); GREENR = R("#a8d47c", "#6ca454", "#4c7c44", "#365a38", "#14281c"); FUR = R("#f8ecdc", "#dcc8ac", "#b49c80", "#887058", "#40302a")

def tips(L, h, x0, x1, y0, lens, dy):
    """pontas desiguais: cada coluna de mechas termina numa altura"""
    n = len(lens)
    for x in range(x0, x1 + 1):
        k = (x - x0) * n // (x1 - x0 + 1); a = x0 + k * (x1 - x0 + 1) / n; w = (x1 - x0 + 1) / n; q = abs((x + .5 - a) / w - .5) * 2
        for y in range(y0, y0 + round(lens[k] * (1 - q * .55))): L.p[(x, y + dy)] = h[1 if q < .45 else 2]
    return L
def lock(h, pts, dy):
    """mecha que cai na frente do ombro, afinando até a ponta"""
    L = Lay(h)
    for y, (a, b) in pts:
        for x in range(a, b + 1): L.p[(x, y + dy)] = h[1 if x < b or a == b else 2]
    return L

def scale(F, x, y, gold, big=0):
    """a balança dourada da Equipe Balance"""
    L = Lay(gold); w = 3 + big
    L.dots([(x + i, y + 1) for i in range(-w, w + 2)], gold[1]).dots([(x, y + j) for j in range(0, 6 + big)] + [(x + 1, y + j) for j in range(0, 6 + big)], gold[1]).dots([(x, y)], gold[0]).dots([(x + 1, y + 5 + big)], gold[2])
    for q in (-w, w + 1): L.dots([(x + q, y + 2)], gold[2]).dots([(x + q - 1, y + 3), (x + q, y + 3), (x + q + 1, y + 3)], gold[0])
    L.dots([(x - 1, y + 6 + big), (x, y + 6 + big), (x + 1, y + 6 + big), (x + 2, y + 6 + big)], gold[2]); F.add(L, False)

CARV = R("#6c6a86", "#45435c", "#302e44", "#222032", "#12101c"); OSSO = R("#fffaea", "#eaddc4", "#c4b4a0", "#948478", "#4c444c"); VINHB = R("#c05868", "#8c3048", "#642238", "#46182a", "#240c18")
def extras(F, c, d, f, dy, side):
    o = c.get
    if o("ombro"):   # um ombro só: a balança pende para um lado
        k = o("ombro")
        if d != "l": x = 5 if d == "d" else 20; F.add(Lay(k).spans(23 + dy, [(x + 2, x + 6), (x, x + 6), (x, x + 5), (x, x + 4)] if d == "d" else [(x, x + 4), (x, x + 6), (x + 1, x + 6), (x + 2, x + 6)], k))
    if o("prumo") and d == "d": F.add(Lay(GOLDR).dots([(15, 25 + dy), (16, 25 + dy), (15, 26 + dy), (16, 26 + dy)], GOLDR[2]).dots([(14, 27 + dy), (15, 27 + dy), (16, 27 + dy), (17, 27 + dy), (15, 28 + dy), (16, 28 + dy)], GOLDR[1]).dots([(15, 27 + dy)], GOLDR[0]), False)
    if o("masc") and d != "u":
        A, B, olho = o("masc"); g = hx(olho) if isinstance(olho, str) else olho; L = Lay(A)
        cx, rx = (15.5, 7.6) if not side else (10.6, 4.6)
        for y in range(10, 24):
            for x in range(5, 27):
                q = ((x - cx) / rx) ** 2 + ((y - 16.2) / 6.9) ** 2
                if q < 1: k = (B if x >= 16 else A) if not side else A; L.p[(x, y + dy)] = k[0 if y < 13 and q < .8 else 1 if q < .55 else 2] if k is not B else k[1 if q < .6 else 2]
        F.add(L)
        if not side:
            F.add(Lay(A).dots([(15, y + dy) for y in range(10, 23)], GOLDR[1]).dots([(16, y + dy) for y in range(10, 23)], GOLDR[2]), False)
            F.add(Lay(A).dots([(x, 15 + dy) for x in (9, 10)] + [(x, 16 + dy) for x in (10, 11, 12)] + [(22, 15 + dy), (21, 15 + dy)] + [(x, 16 + dy) for x in (19, 20, 21)], hx("#0c0a14")).dots([(10, 16 + dy), (11, 17 + dy), (12, 17 + dy), (21, 16 + dy), (20, 17 + dy), (19, 17 + dy)], g), False)
        else: F.add(Lay(A).dots([(7, 15 + dy), (8, 15 + dy), (9, 16 + dy), (10, 16 + dy), (11, 16 + dy)], hx("#0c0a14")).dots([(8, 16 + dy), (9, 17 + dy), (10, 17 + dy)], g), False)
    if o("half"):   # uniforme meio preto, meio branco, trocado na calça
        A, B = o("half"); A = set(A[:4]); B = o("half")[1]; src = o("half")[0]
        for (x, y), col in list(F.g.items()):
            if col not in A: continue
            if y - dy < 23: continue
            leg = y - dy >= 33; right = x >= 16
            if side: right = 13 <= x <= 19 and not leg
            if (right and not leg) or (leg and not right and not side): F.g[(x, y)] = B[src.index(col)]
        w = 4 if d == "d" else 5
        if d != "l": F.add(Lay(SUITA).flat(15 - w + 1, 25 + dy, 16 + w - 1, 32 + dy, SUITA[2]), False); scale(F, 15, 25 + dy, GOLDR, 1 if d == "u" else 0)
        F.add(Lay(GOLDR).box(10 if not side else 11, 33 + dy, 21 if not side else 20, 33 + dy, [GOLDR[1]] * 5), False)
    if o("pack") and d != "d":
        k = o("pack")
        if d == "u": F.add(Lay(k).spans(23 + dy, [(10, 21), (9, 22)] + [(8, 23)] * 8 + [(9, 22)], k)); F.add(Lay(k).spans(24 + dy, [(11, 20)] * 3, [k[0], k[0], k[1], k[2], k[3]]))
        else: F.add(Lay(k).spans(24 + dy, [(19, 24), (19, 25)] + [(19, 26)] * 6 + [(19, 25)], k))
    if o("laurel"):   # coroa de louros
        k = o("laurel"); L = Lay(k)
        for i, x in enumerate(range(6 if not side else 7, 26, 2)): e = abs(x - 15) // 5; L.dots([(x, 9 + dy - e), (x + 1, 8 + dy - e)], k[i % 2]).dots([(x + 1, 9 + dy - e)], k[2])
        F.add(L)
    if o("band"):
        k = o("band"); F.add(Lay(k).box(6 if not side else 7, 8 + dy, 25, 9 + dy, k, base=False))
        if d == "u": F.add(Lay(k).dots([(17, 10 + dy), (18, 11 + dy), (18, 12 + dy), (19, 13 + dy), (14, 10 + dy), (13, 11 + dy), (13, 12 + dy)], k[1]))
    if o("mohawk"):
        k = o("mohawk"); L = Lay(k)
        if side:
            for i, x in enumerate(range(8, 25, 2)): L.box(x, (1 if i % 2 else -1) + dy + abs(i - 4) // 2, x + 1, 8 + dy + abs(i - 4) // 2, k, sh=1)
        else: L.spans(-1 + dy, [(15, 16), (14, 17), (14, 17), (13, 18), (13, 18), (13, 18), (13, 18), (13, 18), (14, 17), (14, 17)] + ([(14, 17)] * 8 if d == "u" else []), k)
        F.add(L)
    if o("glass") and d != "u":
        L = Lay(BLACK); fr = hx(o("glass"))
        for x in ((9, 18) if not side else (8,)): L.dots([(x + i, 14 + dy) for i in range(5 if not side else 4)] + [(x + i, 19 + dy) for i in range(5 if not side else 4)] + [(x + (4 if not side else 3), 15 + dy + j) for j in range(4)] + ([(x, 15 + dy + j) for j in range(4)] if not side else []), fr)
        if not side: L.dots([(14, 16 + dy), (15, 16 + dy), (16, 16 + dy), (17, 16 + dy)], fr)
        else: L.dots([(12 + j, 16 + dy) for j in range(6)], fr)
        F.add(L, False)
    if o("goggles") and d != "u":
        k = o("goggles"); L = Lay(k)
        if side: L.box(7, 14 + dy, 12, 19 + dy, k).box(13, 16 + dy, 24, 17 + dy, k); F.add(L); F.add(Lay(k).box(8, 15 + dy, 10, 18 + dy, GLASSR, base=False), False)
        else: L.box(8, 14 + dy, 23, 19 + dy, k); F.add(L); F.add(Lay(k).box(10, 15 + dy, 14, 18 + dy, GLASSR, base=False).box(17, 15 + dy, 21, 18 + dy, GLASSR, base=False), False)
    if o("xad") and d != "z":   # camisa xadrez: listras cruzadas só onde a manga e o peito aparecem
        k = o("xad"); src = c["shirt"]
        for (x, y), col in list(F.g.items()):
            if 23 <= y - dy <= 33 and col in src[:4]:
                q = (x % 4 == 1) + ((y - dy) % 4 == 2)
                if q: F.g[(x, y)] = k[2] if q == 2 else k[1]
    if o("mac"):   # macacão: peito, alças e fivela
        k = c["pants"]
        if d == "d":
            F.add(Lay(k).box(12, 27 + dy, 19, 33 + dy, k), False); F.add(Lay(k).dots([(11, 24 + dy), (11, 25 + dy), (12, 26 + dy), (12, 25 + dy), (20, 24 + dy), (20, 25 + dy), (19, 26 + dy), (19, 25 + dy)], k[2]), False)
            F.add(Lay(k).dots([(x, 27 + dy) for x in range(12, 20)], k[0]).dots([(12, 27 + dy), (19, 27 + dy)], GOLDR[1]).dots([(x, 30 + dy) for x in range(14, 18)], k[3]).dots([(14, 31 + dy), (17, 31 + dy)], k[3]), False)
        elif d == "u": F.add(Lay(k).box(11, 30 + dy, 20, 33 + dy, k), False); F.add(Lay(k).dots([(11 + i, 24 + dy + i) for i in range(6)] + [(12 + i, 24 + dy + i) for i in range(6)] + [(20 - i, 24 + dy + i) for i in range(6)] + [(19 - i, 24 + dy + i) for i in range(6)], k[2]), False)
        else: F.add(Lay(k).box(11, 27 + dy, 13, 33 + dy, k), False); F.add(Lay(k).dots([(12, 24 + dy), (12, 25 + dy), (12, 26 + dy)], k[2]).dots([(12, 27 + dy)], GOLDR[1]), False)
    if o("faixa"):   # faixa do prefeito, do ombro à cintura
        k = o("faixa")
        if d != "l": pts = [(10 + i, 24 + dy + i) for i in range(10)]; pts = pts if d == "d" else [(31 - x, y) for x, y in pts]; F.add(Lay(k).dots(pts + [(x + 1, y) for x, y in pts], k[1]).dots([(x, y + 1) for x, y in pts], k[2]), False)
        else: F.add(Lay(k).dots([(12 + i, 25 + dy + i) for i in range(3)] + [(11 + i, 25 + dy + i) for i in range(3)], k[1]), False)
        if d == "d": F.add(Lay(GOLDR).dots([(18, 32 + dy), (19, 32 + dy), (18, 33 + dy), (19, 33 + dy)], GOLDR[0]), False)
    if o("bigode") and d != "u":
        k = o("bigode"); F.add(Lay(k).dots([(12, 20 + dy), (13, 19 + dy), (14, 19 + dy), (15, 19 + dy), (16, 19 + dy), (17, 19 + dy), (18, 19 + dy), (19, 20 + dy), (13, 20 + dy), (14, 20 + dy), (17, 20 + dy), (18, 20 + dy)] if not side else [(7, 19 + dy), (8, 19 + dy), (9, 19 + dy), (10, 19 + dy), (11, 20 + dy), (8, 20 + dy), (9, 20 + dy)], k[1]).dots([(11, 20 + dy), (20, 20 + dy)] if not side else [(12, 20 + dy)], k[3]), False)
    if o("tranca"):   # duas tranças com fita
        k = c["hair"]; z = o("tranca")
        for x, m in (((5, -1), (25, 1)) if not side else ((18, 1),)):
            L = Lay(k)
            for i in range(5): L.box(x - (i % 2), 19 + dy + i * 2, x + 2 - (i % 2), 20 + dy + i * 2, k, base=False)
            F.add(L); F.add(Lay(z).box(x, 28 + dy, x + 1, 28 + dy, [z[1]] * 5).dots([(x - 1, 28 + dy), (x + 2, 28 + dy)], z[1])); F.add(Lay(k).box(x, 30 + dy, x + 1, 31 + dy, k))
    if o("lenco"):   # lenço amarrado na cabeça
        k = o("lenco"); L = Lay(k).ell(15.5, 9.4 + dy, 9.9, 8, k, y1=9 + dy)
        if d == "u": L.spans(9 + dy, [(6, 25), (7, 24), (9, 22), (11, 20), (13, 18), (14, 17)], k)
        elif side: L.spans(9 + dy, [(8, 25), (16, 25), (19, 25)], k)
        F.add(L); F.add(Lay(k).dots([(x, y + dy) for x, y in ((10, 5), (14, 3), (18, 5), (13, 7), (21, 8), (9, 8), (17, 8))], WHITE[0]), False)
    if o("flor") and d != "u": F.add(Lay(o("flor")).ell(22 if not side else 18, 8 + dy, 2.6, 2.6, o("flor")).dot(22 if not side else 18, 8 + dy, "#ffe08a"))

def npc(F, d, f, c, dy, bl):
    h = c["hair"]; st = c.get("st", "short"); o = c.get
    if st == "long" and d == "d":   # o cabelo comprido fica atrás do corpo
        F.add(tips(Lay([h[1], h[2], h[2], h[3], h[4]]).spans(12 + dy, [(5, 26)] * 12, [h[1], h[2], h[2], h[3], h[4]], 1, 3), [h[2], h[2], h[3]], 5, 26, 24, [4, 6, 5, 6, 4], dy))
    if d in "du" :
        if o("robe"): pass
        legs_front(F, c, f)
    else: legs_side(F, c, f)
    robe, apron, cloak = o("robe"), o("apron"), o("cloak")
    side = d == "l"
    if side: torso_side(F, c, dy)
    else: torso_front(F, c, dy)
    if robe:   # vestido ou túnica até embaixo
        rows = [(10 - i // 4, 21 + i // 4) for i in range(18)] if not side else [(11 - i // 5, 20 + i // 5) for i in range(18)]
        F.add(Lay(robe).spans(24 + dy, rows, robe, 1, 3).streak([(13, 32 + dy), (12, 41 + dy)], robe[2]).streak([(18, 32 + dy), (19, 41 + dy)], robe[3]))
        if o("belt"): F.add(Lay(o("belt")).box(10 if not side else 11, 32 + dy, 21 if not side else 20, 33 + dy, o("belt"), base=False), False)
    if side: arm_side(F, c, dy, f)
    else: arms_front(F, c, dy, f)
    if apron and d != "u":
        if side: F.add(Lay(apron).spans(27 + dy, [(10, 13)] * 11, apron, sh=1))
        else: F.add(Lay(apron).spans(25 + dy, [(12, 19)] * 4 + [(10, 21)] * 11, apron)); F.add(Lay(apron).flat(13, 33 + dy, 18, 33 + dy, apron[3]), False)
        if o("mark") and not side: F.add(Lay(apron).dots([(14, 28 + dy), (17, 28 + dy), (13, 29 + dy), (14, 29 + dy), (15, 29 + dy), (16, 29 + dy), (17, 29 + dy), (18, 29 + dy), (14, 30 + dy), (15, 30 + dy), (16, 30 + dy), (17, 30 + dy), (15, 31 + dy), (16, 31 + dy)], o("mark")), False)
    if o("tab") and d != "l": F.add(Lay(o("tab")).spans(24 + dy, [(12, 19)] * 13, o("tab")))
    if o("tab") and side: F.add(Lay(o("tab")).spans(24 + dy, [(12, 16)] * 13, o("tab")))
    if cloak:
        rows = [(9, 22), (8, 23), (7, 24)] + [(6 - i // 7, 25 + i // 7) for i in range(12)]
        if d == "u": F.add(Lay(cloak).spans(23 + dy, rows, cloak, 1, 3).streak([(12, 26 + dy), (10, 37 + dy)], cloak[2]).streak([(19, 26 + dy), (21, 37 + dy)], cloak[3]))
        elif side: F.add(Lay(cloak).spans(23 + dy, [(12, 19), (12, 21)] + [(13, 22 + i // 6) for i in range(13)], cloak, 1, 3))
        else: F.add(Lay(cloak).spans(23 + dy, [(8, 12), (7, 11), (6, 10)] + [(5, 9)] * 12, cloak, sh=1)); F.add(Lay(cloak).spans(23 + dy, [(19, 23), (20, 24), (21, 25)] + [(22, 26)] * 12, cloak, sh=2))
        F.add(Lay(cloak).spans(22 + dy, [(9, 22), (8, 23), (9, 22)] if not side else [(10, 21), (10, 21), (11, 20)], cloak))
    if o("scarf"): F.add(Lay(o("scarf")).spans(22 + dy, [(10, 21), (10, 21), (12, 19)] if not side else [(10, 19), (10, 20), (10, 15)], o("scarf")))
    if st == "long" and side:   # de lado: cai pelas costas, sem cobrir o ombro
        L = Lay(h).spans(12 + dy, [(17, 25)] * 8 + [(18, 25)] * 4, h, 1, 3); tips(L, h, 18, 25, 24, [3, 6, 5], dy); F.add(L.streak([(21, 14 + dy), (21, 27 + dy)], h[2]))
    if d == "u":
        # nuca, orelhas e fios: sem isso o cabelo vira touca
        k = SKIN[c["skin"]]; F.add(Lay(k).box(13, 20 + dy, 18, 23 + dy, k, base=False)); F.add(Lay(k).ell(6.6, 16.5 + dy, 1.6, 2.2, k).ell(24.4, 16.5 + dy, 1.6, 2.2, k))
        T = Lay(h).ell(15.5, 11.5 + dy, 9.4, 8.6, h, y1=15 + dy)
        if st == "long":
            T.spans(13 + dy, [(6, 25)] * 6 + [(7, 24)] * 6, h, 1, 3); tips(T, h, 7, 24, 25, [3, 6, 5, 7, 4], dy)
            for x, y0, x1, y1 in ((15, 4, 15, 12), (12, 10, 11, 28), (19, 10, 20, 28), (15, 16, 16, 30), (9, 15, 8, 24), (22, 15, 23, 24)): T.streak([(x, y0 + dy), (x1, y1 + dy)], h[2] if x != 15 else h[3])
        else:
            T.spans(13 + dy, [(7, 24)] * 4 + [(8, 23)], h, 1, 3); tips(T, h, 8, 23, 18, [2, 4, 3, 5, 3, 4, 2], dy)
            for x, y0, x1, y1 in ((15, 5, 13, 12), (12, 8, 10, 17), (18, 9, 20, 17), (15, 13, 15, 20)): T.streak([(x, y0 + dy), (x1, y1 + dy)], h[2])
        T.streak([(10, 7 + dy), (13, 5 + dy)], h[0])
        if st == "bald": T = Lay(SKIN[c["skin"]]).ell(15.5, 13.5 + dy, 8.8, 9, SKIN[c["skin"]]); T.box(7, 16 + dy, 24, 19 + dy, h, base=False)
        F.add(T)
    else:
        (head_side if side else head_front)(F, c, dy, bl, h[3])
        if o("chin"):   # barba só no queixo: não encosta nos olhos
            b = o("chin"); L = Lay(b)
            R_ = ((20, 8, 9), (20, 22, 23), (21, 8, 12), (21, 19, 23), (22, 9, 22), (23, 10, 21), (24, 12, 19), (25, 14, 17)) if not side else ((19, 15, 17), (20, 14, 17), (21, 11, 16), (22, 8, 16), (23, 8, 14), (24, 9, 12))
            for y, x0, x1 in R_:
                for x in range(x0, x1 + 1): L.p[(x, y + dy)] = b[2 if x > (17 if not side else 13) or y >= 24 else 1]
            F.add(L, False); F.add(Lay(b).dots([(x, 26 + dy) for x in range(14, 18)] + [(12, 25 + dy), (13, 25 + dy), (18, 25 + dy), (19, 25 + dy)] if not side else [(x, 25 + dy) for x in range(9, 13)] + [(7, 22 + dy), (7, 23 + dy)], b[4]), False)
        if o("beard"):
            b = o("beard"); L = Lay(b)
            # costeletas, bigode e queixo, com a boca aparecendo
            if side: L.spans(18 + dy, [(15, 17), (12, 17), (8, 16), (10, 16), (9, 15)] + ([(8, 14), (9, 13), (10, 12)] if o("bigb") else []), b)
            else:
                L.spans(18 + dy, [(8, 9), (8, 22), (9, 22), (10, 21), (12, 19)] + ([(12, 19), (13, 18), (14, 17)] if o("bigb") else []), b); L.box(22, 18 + dy, 23, 18 + dy, b, base=False)
                for x in (10, 11, 12, 19, 20, 21): L.p.pop((x, 19 + dy), None)
                for x in range(13, 19): L.p.pop((x, 21 + dy), None)
            F.add(L, False); F.add(Lay(b).dots([(15, 21 + dy), (16, 21 + dy)] if not side else [(9, 21 + dy)], SKIN[c["skin"]][3]), False)
        if st not in ("bald", "hood"):
            if side:
                T = Lay(h).ell(16, 10.4 + dy, 9.2, 8.4, h, y1=10 + dy).spans(11 + dy, [(17, 24)] * 6 + [(18, 23), (19, 22)], h, 1, 3); bang(T, [(7, 11 + dy, 3), (10, 11 + dy, 4), (13, 11 + dy, 5)], h)
            else:
                T = Lay(h).ell(15.5, 10 + dy, 9.8, 8.2, h, y1=10 + dy).box(6, 10 + dy, 7, 17 + dy, h, sh=1).box(24, 10 + dy, 25, 17 + dy, h, sh=1); bang(T, [(8, 11 + dy, 4), (12, 11 + dy, 3), (15, 11 + dy, 3), (19, 11 + dy, 4)], h)
            # risca e fios no alto da cabeça
            if side: T.streak([(15, 3 + dy), (19, 8 + dy)], h[2]).streak([(20, 5 + dy), (22, 12 + dy)], h[2])
            else: T.streak([(17, 3 + dy), (13, 9 + dy)], h[2]).streak([(18, 4 + dy), (21, 9 + dy)], h[2])
            if st == "long":   # mechas soltas na frente, com o pescoço e a roupa à mostra
                if side: T.p.update(lock(h, [(y, (16, 18)) for y in range(13, 19)] + [(19, (16, 17)), (20, (17, 17))], dy).p)
                else:
                    T.p.update(lock(h, [(y, (5, 7)) for y in range(12, 22)] + [(22, (6, 8)), (23, (6, 8)), (24, (7, 8)), (25, (7, 8)), (26, (8, 8))], dy).p); T.p.update(lock(h, [(y, (24, 26)) for y in range(12, 22)] + [(22, (23, 25)), (23, (23, 25)), (24, (23, 24)), (25, (23, 24)), (26, (23, 23))], dy).p)
            F.add(T)
        if st == "bald" and not side: F.add(Lay(SKIN[c["skin"]]).dots([(11, 7 + dy), (12, 6 + dy), (13, 6 + dy)], SKIN[c["skin"]][0]), False)
    if st == "rabo":   # rabo de cavalo alto, solto para o lado
        if side: F.add(lock(h, [(6, (24, 26)), (7, (24, 28)), (8, (25, 29)), (9, (26, 29)), (10, (26, 30)), (11, (27, 30)), (12, (27, 30)), (13, (27, 30)), (14, (27, 30)), (15, (28, 30)), (16, (28, 30)), (17, (28, 29)), (18, (29, 29))], dy))
        elif d == "u": F.add(lock(h, [(y, (13, 18)) for y in range(6, 18)] + [(18, (14, 18)), (19, (14, 17)), (20, (15, 17)), (21, (15, 16))], dy))
        else: F.add(lock(h, [(5, (23, 25)), (6, (24, 27)), (7, (25, 28)), (8, (26, 29)), (9, (26, 29)), (10, (27, 30)), (11, (27, 30)), (12, (27, 30)), (13, (27, 30)), (14, (28, 30)), (15, (28, 30)), (16, (28, 29)), (17, (29, 29))], dy))
    if st == "bun": F.add(Lay(h).ell(15.5 if not side else 22, 3.6 + dy if not side else 6 + dy, 4.2, 3.8, h))
    if st == "hood":
        k = o("capuz") or cloak or robe
        if d == "u": F.add(Lay(k).ell(15.5, 12.5 + dy, 10.6, 10.6, k).streak([(15, 3 + dy), (15, 22 + dy)], k[2]))
        elif side: L = Lay(k).ell(16.5, 12.5 + dy, 10.6, 10.8, k); L.cut(lambda x, y: ((x - 11.5) / 6.6) ** 2 + ((y - 15 - dy) / 7.4) ** 2 < 1); F.add(L); F.add(Lay(k).dots([(x, 9 + dy) for x in range(8, 16)], k[3]), False)
        else: L = Lay(k).ell(15.5, 12.5 + dy, 11, 11, k); L.cut(lambda x, y: ((x - 15.5) / 7.8) ** 2 + ((y - 15.4 - dy) / 7.2) ** 2 < 1); F.add(L); F.add(Lay(k).dots([(x, 9 + dy) for x in range(11, 21)] + [(x, 10 + dy) for x in (9, 10, 21, 22)], k[3]), False)
    extras(F, c, d, f, dy, side)
    hat = o("hat")
    if hat:
        kind, k = hat[:2]
        if kind == "coroa":   # pontas de gelo saindo do capuz
            for x, h in ((9, 3), (12, 5), (15, 7), (18, 5), (21, 3)): F.add(Lay(k).box(x, 8 - h + dy, x + 1, 8 + dy, k))
            F.add(Lay(k).box(8, 8 + dy, 23, 9 + dy, k))
        if kind == "nurse": F.add(Lay(k).spans(2 + dy, [(10, 21), (9, 22), (9, 22), (9, 22), (10, 21)], k)); F.add(Lay(k).dots([(14, 3 + dy), (17, 3 + dy), (14, 4 + dy), (15, 4 + dy), (16, 4 + dy), (17, 4 + dy), (15, 5 + dy), (16, 5 + dy)], "#e0405a"), False) if d == "d" else None
        if kind == "helm": F.add(Lay(k).ell(15.5, 9.6 + dy, 10, 8.4, k, y1=10 + dy)); F.add(Lay(k).spans(10 + dy, [(4, 27)], k)); F.add(Lay(c["tab"]).spans(-1 + dy, [(14, 17), (14, 18), (14, 18)], c["tab"]))
        if kind == "grego":   # elmo com crista
            F.add(Lay(c["tab"]).spans(-1 + dy, [(13, 18)] * 5 if d == "d" else [(9, 22), (7, 24), (7, 25), (8, 25), (20, 26)] + [(22, 26)] * 9 if side else [(13, 18)] * 16, c["tab"])); F.add(Lay(k).ell(15.5, 10 + dy, 9.8, 8, k, y1=10 + dy))
            if d == "d": [F.add(Lay(k).box(x, 11 + dy, x + 2, 18 + dy, k)) for x in (5, 24)]; F.add(Lay(k).box(6, 10 + dy, 25, 11 + dy, [k[0]] * 5), False)
            elif side: F.add(Lay(k).box(14, 11 + dy, 18, 18 + dy, k)); F.add(Lay(k).box(6, 10 + dy, 24, 11 + dy, [k[0]] * 5), False)
            else: F.add(Lay(c["tab"]).spans(-1 + dy, [(14, 17)] * 17, c["tab"]))
        if kind == "miner": F.add(Lay(k).ell(15.5, 9 + dy, 9.8, 7.6, k, y1=9 + dy)); F.add(Lay(k).spans(9 + dy, [(4, 27), (5, 26)], k)); F.add(Lay(BLOND).ell(15.5 if d == "d" else 8, 5 + dy, 2.6, 2.4, [hx("#ffffff"), hx("#fff6b8"), hx("#ffd84a"), hx("#d8a020"), hx("#5c3c10")])) if d != "u" else None
        if kind == "wide": F.add(Lay(k).ell(15.5, 7 + dy, 7.4, 7, k, y1=7 + dy)); F.add(Lay(k).spans(8 + dy, [(3, 28), (1, 30), (3, 28)], k))
        if kind == "palha":   # chapéu de palha: aba curva, trama e fita
            z = hat[2]; F.add(Lay(k).ell(15.5, 7.4 + dy, 7.6, 7, k, y1=7 + dy)); F.add(Lay(k).spans(7 + dy, [(5, 26), (1, 30), (0, 31), (2, 29)] if not side else [(5, 26), (1, 29), (0, 30), (2, 28)], k)); F.add(Lay(z).box(8, 6 + dy, 23, 7 + dy, z, base=False), False)
            F.add(Lay(k).dots([(x, y + dy) for x, y in ((11, 3), (15, 2), (19, 3), (13, 4), (17, 4), (3, 9), (8, 9), (23, 9), (28, 9), (5, 8), (26, 8))], k[2]), False)
        if kind == "cartola": z = hat[2]; F.add(Lay(k).box(9, 1 + dy, 22, 8 + dy, k)); F.add(Lay(k).spans(8 + dy, [(5, 26), (4, 27)], k)); F.add(Lay(z).box(9, 6 + dy, 22, 7 + dy, z, base=False), False)
        if kind == "cap": F.add(Lay(k).ell(15.5, 9 + dy, 9.8, 7.8, k, y1=8 + dy)); F.add(Lay(k).spans(9 + dy, [(6, 25), (7, 24)] if d == "d" else [(2, 16)] if side else [(6, 25)], k))
        if kind == "fur": F.add(Lay(k).ell(15.5, 8.6 + dy, 10, 8, k, y1=8 + dy)); F.add(Lay(FUR).box(5, 7 + dy, 26, 10 + dy, FUR)); [F.add(Lay(FUR).box(x, 11 + dy, x + 2, 17 + dy, FUR)) for x in ((5, 24) if d == "d" else (22,) if side else (5, 24))]
def D(**k):
    b = dict(fn=npc, skin="fair", eye="#5c4030", shirt=WHITE, sleeve=WHITE, pants=BROWN, lower=BROWN, split=99, shoe=LEATH, sole="#4a3428", hair=BROWN); b.update(k); return b
RED_ = R("#f58a76", "#d84c44", "#a83640", "#7a2632", "#34101a"); CREAM = R("#fff8e8", "#f0e0c0", "#ccb48c", "#9c8464", "#4c3a2c"); OLIVE = R("#d8c890", "#a89858", "#7c7040", "#5a5030", "#282414"); PURP = R("#c8a4e8", "#8c64b4", "#684888", "#4a3464", "#1e142c")
GOLDR = R("#fff2a8", "#ffcc3c", "#d09420", "#946018", "#3c2408"); GLASSR = R("#ffffff", "#a8e8ff", "#5cb4e0", "#3a80b4", "#183450"); STRAW = R("#fff4c0", "#f0d47c", "#cca44c", "#987434", "#40300f")
SUITA = R("#5c5866", "#34313d", "#25232d", "#1a1920", "#0b0a0f"); SUITB = R("#ffffff", "#f1f0f4", "#cccad6", "#9c9aac", "#2c2a38"); AQUA = R("#9cf4f4", "#3cc4d4", "#2894b0", "#1f6c88", "#0a2c3c"); PURPL = R("#d0a4ff", "#9458dc", "#6c3cac", "#4a2a7c", "#1e1038")
BRZ = R("#ffe9a0", "#e0a848", "#b07830", "#7c4e24", "#2a1812")
NPC = {
    "enfermeira": D(skin="light", eye="#d85c8c", blush=hx("#ffb0b4"), hair=PINKH, st="bun", robe=R("#ffd8e4", "#f8a8c0", "#d87c9c", "#a85878", "#4c2038"), sleeve=R("#ffd8e4", "#f8a8c0", "#d87c9c", "#a85878", "#4c2038"), apron=WHITE, mark="#e0405a", hat=("nurse", WHITE)),
    "vendedor": D(skin="tan", eye="#3c6cae", shirt=CREAM, sleeve=CREAM, apron=R("#8cc0f4", "#4a86d8", "#3464a8", "#26487c", "#10203c"), hat=("cap", R("#8cc0f4", "#4a86d8", "#3464a8", "#26487c", "#10203c"))),
    "ferreiro": D(skin="deep", eye="#e08a3c", shirt=GREY, sleeve=SKIN["deep"], hair=DARKH, st="bald", beard=DARKH, bigb=1, apron=LEATH, pants=DARKH, lower=DARKH),
    "guarda": D(skin="fair", eye="#4a7c54", shirt=STEEL, sleeve=STEEL, tab=RED_, hat=("helm", STEEL), pants=GREY, lower=GREY, shoe=BLACK),
    "senhora": D(skin="light", eye="#6c84a8", hair=GREYH, st="bun", robe=PURP, sleeve=PURP, scarf=CREAM),
    "menino": D(skin="tan", eye="#4aa05c", hair=BLOND, shirt=R("#ffd070", "#f09c34", "#c47424", "#8c501c", "#3c200c"), sleeve=R("#ffd070", "#f09c34", "#c47424", "#8c501c", "#3c200c"), pants=NAVY, lower=SKIN["tan"], split=37, hat=("cap", GREENR)),
    "moca": D(skin="light", eye="#4aa05c", blush=hx("#ffb0a8"), hair=REDH, st="long", robe=GREENR, sleeve=CREAM, belt=LEATH),
    "minerador": D(skin="tan", eye="#5c4030", shirt=OLIVE, sleeve=OLIVE, hair=BROWN, beard=BROWN, pants=NAVY, lower=NAVY, hat=("miner", BLOND), scarf=RED_),
    "anciao": D(skin="fair", eye="#38a8a0", hair=GREYH, beard=GREYH, bigb=1, robe=TEALR, sleeve=TEALR, st="hood", belt=BLOND),
    "encapuzado": D(skin="pale", eye="#7ab8f0", hair=DARKH, shirt=NIGHTR, sleeve=NIGHTR, pants=NIGHTR, lower=NIGHTR, cloak=NIGHTR, st="hood", shoe=BLACK),
    "viuva": D(skin="pale", eye="#8c7cc0", hair=GREYH, robe=BLACK, sleeve=BLACK, cloak=BLACK, st="hood", shoe=BLACK),
    "caseiro": D(skin="fair", eye="#6c8cb4", hair=GREYH, beard=GREYH, shirt=LEATH, sleeve=LEATH, cloak=FUR, hat=("fur", LEATH), pants=BROWN, lower=BROWN),
    "coveiro": D(skin="pale", eye="#8a94b0", hair=DARKH, beard=DARKH, shirt=NIGHTR, sleeve=NIGHTR, robe=R("#8c8898", "#605c70", "#464354", "#32303e", "#14121c"), hat=("wide", R("#746c7c", "#4c4654", "#38333f", "#28242e", "#100e16")), shoe=BLACK),
    "crianca": D(skin="ghost", eye="#2c5ca0", hair=R("#ffffff", "#d4f0ff", "#9cd0f0", "#6ca0d4", "#28508c"), st="long", robe=R("#ffffff", "#d8ecff", "#a4c8ec", "#7098cc", "#28508c"), sleeve=R("#ffffff", "#d8ecff", "#a4c8ec", "#7098cc", "#28508c"), shoe=SKIN["ghost"], pants=SKIN["ghost"], lower=SKIN["ghost"], sole="#94cdf0"),
    "cavaleira": D(skin="deep", eye="#ffc04a", hair=DARKH, st="long", shirt=STEEL, sleeve=STEEL, tab=TEALR, cloak=TEALR, pants=GREY, lower=GREY, shoe=BLACK),
    # ---- treinadores que desafiam (classes em scripts/world-life-v8.js)
    "campista": D(skin="light", eye="#4a7c54", blush=hx("#ffb0a8"), hair=BROWN, st="long", shirt=OLIVE, sleeve=OLIVE, pants=OLIVE, lower=SKIN["light"], split=36, scarf=RED_, hat=("cap", GREENR), pack=LEATH),
    "montanhista": D(skin="tan", eye="#5c4030", hair=BROWN, beard=BROWN, bigb=1, shirt=RED_, sleeve=RED_, pants=LEATH, lower=LEATH, hat=("wide", LEATH), pack=OLIVE),
    "pescador": D(skin="fair", eye="#3c6cae", hair=GREYH, beard=GREYH, shirt=NAVY, sleeve=NAVY, apron=OLIVE, pants=OLIVE, lower=OLIVE, hat=("wide", STRAW)),
    "nadadora": D(skin="tan", eye="#2894b0", blush=hx("#e08870"), hair=DARKH, st="bun", shirt=AQUA, sleeve=SKIN["tan"], pants=AQUA, lower=SKIN["tan"], split=34, shoe=SKIN["tan"], sole="#a86a40", band=WHITE),
    "insetos": D(skin="fair", eye="#4aa05c", hair=GREENR, shirt=WHITE, sleeve=WHITE, pants=BROWN, lower=SKIN["fair"], split=36, hat=("wide", STRAW), pack=GREENR),
    "carateca": D(skin="tan", eye="#5c4030", hair=DARKH, robe=None, shirt=WHITE, sleeve=WHITE, pants=WHITE, lower=WHITE, shoe=SKIN["tan"], sole="#a86a40", band=RED_, belt=BLACK),
    "medium": D(skin="pale", eye="#c45cf0", hair=PURPL, st="long", robe=PURPL, sleeve=PURPL, belt=GOLDR, flor=GOLDR),
    "dragoes": D(skin="deep", eye="#ffb43c", hair=REDH, st="long", shirt=BLACK, sleeve=BLACK, cloak=NAVY, pants=NAVY, lower=NAVY, belt=GOLDR, band=GOLDR),
    "esquiadora": D(skin="light", eye="#4a86d8", blush=hx("#ffa8a8"), hair=BLOND, st="long", shirt=PINKH, sleeve=PINKH, pants=WHITE, lower=WHITE, scarf=AQUA, hat=("fur", PINKH)),
    "cientista": D(skin="fair", eye="#38a8a0", hair=TEALR, shirt=NAVY, sleeve=WHITE, robe=WHITE, pants=GREY, lower=GREY, glass="#2a2834"),
    "punk": D(skin="light", eye="#e83048", hair=BLACK, st="bald", mohawk=PINKH, shirt=BLACK, sleeve=BLACK, cloak=None, pants=RED_, lower=BLACK, split=38, shoe=BLACK),
    "motoqueiro": D(skin="fair", eye="#5c4030", hair=DARKH, st="bald", beard=DARKH, shirt=BLACK, sleeve=SKIN["fair"], pants=NAVY, lower=NAVY, shoe=BLACK, glass="#101018", band=RED_),
    "jardineira": D(skin="deep", eye="#7cbc3c", hair=BROWN, st="long", shirt=CREAM, sleeve=CREAM, apron=GREENR, pants=NAVY, lower=NAVY, hat=("wide", STRAW), flor=PINKH),
    "corredor": D(skin="deep", eye="#e0a03c", hair=DARKH, shirt=BLOND, sleeve=SKIN["deep"], pants=NAVY, lower=SKIN["deep"], split=35, shoe=RED_, sole="#ffffff", band=WHITE),
    "veterano": D(skin="fair", eye="#6c84a8", hair=GREYH, beard=GREYH, shirt=WHITE, sleeve=GREY, cloak=GREY, pants=GREY, lower=GREY, scarf=RED_),
    "dancarina": D(skin="tan", eye="#e05c9c", blush=hx("#e88070"), hair=PINKH, st="long", robe=RED_, sleeve=SKIN["tan"], belt=GOLDR, flor=GOLDR),
    "arqueologa": D(skin="tan", eye="#4aa05c", hair=REDH, st="long", shirt=CREAM, sleeve=CREAM, pants=LEATH, lower=LEATH, hat=("wide", LEATH), pack=LEATH, scarf=AQUA),
    "mergulhadora": D(skin="light", eye="#2894b0", hair=NAVY, st="long", shirt=NIGHTR, sleeve=NIGHTR, pants=NIGHTR, lower=NIGHTR, shoe=BLOND, goggles=BLOND, pack=GREY),
    # ---- Equipe Balance: casaco comprido, máscara lisa (metade clara, metade escura) e o prumo de ouro no peito
    "balancam": D(skin="pale", eye="#e4b850", hair=DARKH, st="hood", robe=CARV, sleeve=CARV, capuz=CARV, shoe=BLACK, belt=GOLDR, masc=(GOLDR, CARV, "#ffe9a0"), prumo=1),
    "balancaf": D(skin="pale", eye="#e4b850", hair=BROWN, st="rabo", robe=CARV, sleeve=CARV, shoe=BLACK, belt=GOLDR, masc=(OSSO, CARV, "#ffe9a0"), ombro=OSSO, prumo=1),
    "balancax": D(skin="pale", eye="#b04a58", hair=BLACK, st="hood", robe=CARV, sleeve=CARV, cloak=VINHB, shoe=STEEL, belt=GOLDR, masc=(STEEL, CARV, "#f07080"), ombro=STEEL, prumo=1),
    # ---- Coliseu de Helikon: os oito mestres
    "gr_ferro": D(skin="deep", eye="#e08a3c", hair=DARKH, st="long", shirt=BRZ, sleeve=SKIN["deep"], pants=RED_, lower=SKIN["deep"], split=36, shoe=BRZ, cloak=RED_, belt=GOLDR, hat=("grego", BRZ), tab=RED_),
    "gr_mar": D(skin="tan", eye="#2894b0", hair=TEALR, robe=WHITE, sleeve=WHITE, cloak=AQUA, belt=GOLDR, shoe=LEATH, laurel=GOLDR),
    "gr_fogo": D(skin="tan", eye="#e0602a", hair=REDH, chin=REDH, shirt=LEATH, sleeve=SKIN["tan"], apron=BLACK, pants=RED_, lower=SKIN["tan"], split=37, shoe=LEATH, band=GOLDR),
    "gr_mata": D(skin="light", eye="#4aa05c", blush=hx("#ffb0a8"), hair=GREENR, st="long", robe=CREAM, sleeve=SKIN["light"], belt=GREENR, shoe=LEATH, laurel=GREENR, flor=PINKH),
    "gr_raio": D(skin="fair", eye="#e0a820", hair=BLOND, shirt=WHITE, sleeve=SKIN["fair"], cloak=BLOND, pants=WHITE, lower=SKIN["fair"], split=35, shoe=GOLDR, belt=GOLDR, laurel=GOLDR),
    "gr_oraculo": D(skin="light", eye="#c45cf0", hair=PINKH, st="long", robe=WHITE, sleeve=WHITE, cloak=PURPL, belt=GOLDR, laurel=GOLDR),
    "gr_sombra": D(skin="pale", eye="#e83048", hair=BLACK, st="long", robe=BLACK, sleeve=SKIN["pale"], cloak=PURP, belt=GREYH, shoe=BLACK, laurel=GREYH),
    "gr_campeao": D(skin="tan", eye="#ffb43c", hair=BROWN, shirt=WHITE, sleeve=SKIN["tan"], tab=GOLDR, cloak=RED_, pants=WHITE, lower=SKIN["tan"], split=36, shoe=GOLDR, belt=GOLDR, laurel=GOLDR),
    # ---- Teatro de Helikon (concursos)
    "cc_apre": D(skin="tan", eye="#c45cf0", blush=hx("#e88070"), hair=GOLDR, st="long", robe=PURPL, sleeve=PURPL, belt=GOLDR, flor=PINKH, cloak=PINKH),
    "cc_rec": D(skin="light", eye="#4a86d8", blush=hx("#ffb0a8"), hair=NAVY, st="bun", shirt=RED_, sleeve=WHITE, tab=RED_, pants=BLACK, lower=BLACK, shoe=BLACK, belt=GOLDR),
    "cc_juri": D(skin="fair", eye="#6c84a8", hair=GREYH, beard=GREYH, shirt=PURP, sleeve=PURP, pants=GREY, lower=GREY, glass="#2a2834", scarf=GOLDR),
}
def small(F, d, f, c, dy, bl):
    """criança: a mesma figura com tronco e pernas mais curtos, a cabeça do mesmo tamanho"""
    npc(F, d, f, c, dy, bl); cut = [26, 28, 30, 32, 35, 37, 39]; g = {}
    for (x, y), v in F.g.items():
        q = y - dy
        if q in cut: continue
        g[(x, y + sum(1 for k in cut if k > q))] = v
    F.g.clear(); F.g.update(g)
JEANS = R("#94b4e4", "#5c84c4", "#40629c", "#2c4674", "#121e3a"); MOST = R("#ffe08c", "#e8b03c", "#b88028", "#84581c", "#38240c"); TERRA = R("#f0a87c", "#c87048", "#985034", "#6c3828", "#2c1610"); MUSGO = R("#b8c88c", "#7c9454", "#58703c", "#3c502c", "#1a2414"); VINHO = R("#d87c8c", "#a04058", "#782c44", "#541e32", "#240c18"); CEU = R("#d8f0ff", "#9cccf0", "#6ca0cc", "#4c749c", "#1c3048"); MEL = R("#ffe4b0", "#e8b468", "#bc8440", "#8a5c2c", "#3c2610"); LARJ = R("#ffc07c", "#f08c3c", "#c06428", "#8c441c", "#3c1c0c")
FAZ = lambda **k: D(**{**dict(mac=1, shirt=RED_, sleeve=RED_, xad=VINHO, pants=JEANS, lower=JEANS), **k})
NPC.update({
    # ---- Arkadora: a cidade das fazendas, a oeste do Sítio
    "ark_evander": D(skin="tan", eye="#4c7c3c", hair=GREYH, bigode=GREYH, shirt=MUSGO, sleeve=MUSGO, pants=LEATH, lower=LEATH, faixa=GOLDR, scarf=WHITE, shoe=BLACK, hat=("cartola", MUSGO, GOLDR)),
    "ark_damon": D(skin="tan", eye="#5c4030", hair=BROWN, chin=BROWN, shirt=RED_, sleeve=RED_, xad=CREAM, pants=JEANS, lower=JEANS, belt=GOLDR, scarf=BLOND, hat=("palha", LEATH, RED_)),
    "ark_callista": D(skin="deep", eye="#e0a03c", blush=hx("#c06850"), hair=DARKH, st="long", robe=TERRA, sleeve=CREAM, apron=MOST, lenco=MOST, shoe=LEATH),
    "ark_irene": D(skin="light", eye="#4aa05c", blush=hx("#ffb0a8"), hair=REDH, st="long", robe=GREENR, sleeve=WHITE, apron=WHITE, hat=("palha", STRAW, GREENR), flor=PINKH),
    "ark_orestes": D(skin="fair", eye="#6c84a8", hair=GREYH, st="bald", bigode=GREYH, shirt=WHITE, sleeve=WHITE, apron=VINHO, pants=GREY, lower=GREY, glass="#6a4a20", belt=GOLDR),
    "ark_melina": D(skin="light", eye="#4a86d8", blush=hx("#ffb0b4"), hair=BLOND, st="bun", robe=CEU, sleeve=WHITE, apron=WHITE, scarf=CEU, shoe=LEATH),
    "ark_corin": FAZ(skin="tan", eye="#4a86d8", hair=BLOND, hat=("palha", STRAW, RED_)),
    "ark_silas": FAZ(skin="fair", eye="#6c84a8", hair=GREYH, beard=GREYH, bigb=1, shirt=MUSGO, sleeve=MUSGO, xad=CREAM, pants=BROWN, lower=BROWN, hat=("palha", STRAW, BROWN)),
    "ark_dafne": FAZ(skin="light", eye="#4aa05c", blush=hx("#ffa898"), hair=REDH, tranca=MOST, shirt=MOST, sleeve=MOST, xad=WHITE, pants=JEANS, lower=JEANS),
    "ark_thalia": D(skin="tan", eye="#8c64b4", hair=BROWN, st="bun", shirt=CREAM, sleeve=CREAM, robe=PURP, glass="#4c2c54", belt=LEATH, flor=GOLDR),
    "ark_nikos": FAZ(skin="deep", eye="#e08a3c", hair=DARKH, beard=DARKH, shirt=CREAM, sleeve=SKIN["deep"], xad=None, pants=LEATH, lower=LEATH, band=RED_),
    "ark_febe": D(skin="pale", eye="#7ab8f0", blush=hx("#ffc0d0"), hair=SUITB, st="long", robe=CEU, sleeve=WHITE, cloak=FUR, lenco=CEU),
    "ark_linus": FAZ(skin="deep", eye="#7cbc3c", hair=BROWN, shirt=LARJ, sleeve=LARJ, xad=BLOND, pants=MUSGO, lower=MUSGO, hat=("cap", MUSGO)),
    "ark_ione": FAZ(skin="tan", eye="#d85c8c", blush=hx("#e88070"), hair=DARKH, st="long", shirt=PINKH, sleeve=PINKH, xad=WHITE, pants=NAVY, lower=NAVY, hat=("palha", STRAW, PINKH)),
    "ark_leo": FAZ(fn=small, skin="tan", eye="#4aa05c", hair=REDH, shirt=GREENR, sleeve=GREENR, xad=None),
    "ark_mia": FAZ(fn=small, skin="light", eye="#4a86d8", blush=hx("#ffa898"), hair=BLOND, tranca=RED_, shirt=PINKH, sleeve=PINKH, xad=None, pants=RED_, lower=RED_),
    "ark_theo": FAZ(fn=small, skin="deep", eye="#e0a03c", hair=DARKH, shirt=MOST, sleeve=MOST, xad=None, hat=("cap", RED_)),
    "ark_zoe": D(fn=small, skin="deep", eye="#7cbc3c", blush=hx("#c06850"), hair=BROWN, tranca=AQUA, robe=LARJ, sleeve=WHITE, flor=WHITE),
    "ark_niko": FAZ(fn=small, skin="fair", eye="#5c4030", hair=BROWN, shirt=AQUA, sleeve=AQUA, xad=WHITE, pants=BROWN, lower=BROWN, hat=("palha", STRAW, AQUA)),
    "ark_kira": D(fn=small, skin="tan", eye="#c45cf0", blush=hx("#e88070"), hair=DARKH, st="bun", robe=PURPL, sleeve=PURPL, belt=GOLDR),
})
GELOR = R("#ffffff", "#d0ecff", "#94c4ec", "#5c8cc4", "#1c3464"); SOMB = R("#4c5c90", "#2c3a68", "#202b50", "#161e3a", "#0a0e20")
COROA = ("coroa", R("#ffffff", "#9ce4ff", "#4cb0f0", "#2c78cc", "#143c74")); NEVEH = R("#ffffff", "#e8f2ff", "#bcd0ee", "#8ca4d0", "#34487c")
VAL = dict(skin="light", hair=NEVEH, st="long", robe=GELOR, sleeve=SKIN["light"], belt=AQUA, shoe=WHITE, hat=COROA)
NPC["valeria_fria"] = D(eye="#a83cf0", **VAL); NPC["valeria"] = D(eye="#3c84d8", blush=hx("#ffb8b4"), **VAL)
def render(cid, d, f):
    F = Fig(); c = NPC[cid]; c["fn"](F, d, f, c, 1 if f in (1, 2) else 0, f == 3); im = Image.new("RGBA", (W, H))
    for (x, y), col in F.g.items():
        if 0 <= x < W and 0 <= y < H: im.putpixel((x, y), tuple(col) + (255,))
    return im
# ---- os oito chefes da Equipe Balance, um por região (o fundador usa a arte enviada: balanca-mapa.py)
MUSB = R("#8ca464", "#5c7848", "#3e5838", "#283e2c", "#16241c"); MARB = R("#6c98c0", "#3c6898", "#284a74", "#1c3354", "#101e36"); TERB = R("#b4845c", "#886040", "#64442f", "#452e24", "#281a18"); GELB = R("#f8ffff", "#cfe4f2", "#9cbcd8", "#6884ac", "#3a4a70"); CEUB = R("#d4f0e8", "#94c8c8", "#6098a4", "#3e6a80", "#243e54"); CINB = R("#b0a4a4", "#847678", "#5e5258", "#40363e", "#241e26"); BRAB = R("#fff0a0", "#ffb03c", "#ec6424", "#a83420", "#58181c"); AREB = R("#f4dca8", "#d4b07c", "#a88458", "#785a40", "#44322c"); NEOB = R("#d8fff8", "#64f0e0", "#28b0c0", "#1c6c8c", "#143850"); PRAT = R("#f4f4fc", "#ccd0e0", "#9ca0bc", "#6c7090", "#3c405c")
NPC.update({
    "bal_sylphora": D(skin="pale", eye="#c0e070", hair=MUSB, st="long", robe=MUSB, sleeve=CARV, cloak=CARV, shoe=BLACK, belt=GOLDR, hat=("wide", CARV), masc=(OSSO, MUSB, "#d8ff8c"), prumo=1),
    "bal_nerona": D(skin="pale", eye="#8cd0ff", hair=DARKH, st="long", robe=MARB, sleeve=MARB, cloak=CARV, shoe=BLACK, belt=GOLDR, hat=("cartola", CARV, GOLDR), masc=(STEEL, MARB, "#a8f0ff"), ombro=GOLDR, prumo=1),
    "bal_altamuralha": D(skin="tan", eye="#ffb050", hair=TERB, st="bald", beard=TERB, bigb=1, robe=TERB, sleeve=SKIN["tan"], apron=CARV, shoe=STEEL, belt=GOLDR, hat=("miner", STEEL), masc=(STEEL, TERB, "#ffc860"), ombro=STEEL),
    "bal_frostrine": D(skin="pale", eye="#8cc0ff", hair=PRAT, st="long", robe=GELB, sleeve=GELB, cloak=CARV, shoe=BLACK, belt=STEEL, hat=("fur", GELB), masc=(WHITE, GELB, "#4c8cf0"), prumo=1),
    "bal_aelora": D(skin="pale", eye="#a8ffe8", hair=PRAT, st="hood", capuz=WHITE, robe=CEUB, sleeve=CEUB, shoe=BLACK, belt=GOLDR, masc=(WHITE, CEUB, "#50e0c8"), ombro=GOLDR, prumo=1),
    "bal_typhon": D(skin="pale", eye="#ff8030", hair=CINB, st="hood", robe=CINB, sleeve=CINB, cloak=CINB, shoe=BLACK, belt=BRAB, masc=(CARV, BRAB, "#fff0a0"), ombro=BRAB),
    "bal_lethe": D(skin="tan", eye="#ffd060", hair=DARKH, st="hood", robe=AREB, sleeve=AREB, cloak=AREB, shoe=LEATH, belt=GOLDR, masc=(GOLDR, CARV, "#ffffff"), prumo=1),
    "bal_neoastra": D(skin="pale", eye="#64f0e0", hair=PRAT, st="hood", capuz=WHITE, robe=BLACK, sleeve=WHITE, shoe=BLACK, belt=NEOB, cloak=WHITE, masc=(BLACK, NEOB, "#d8fff8"), prumo=1),
    "balancac": D(skin="pale", eye="#c8d0e0", hair=BLACK, st="hood", capuz=CARV, robe=STEEL, sleeve=STEEL, cloak=VINHB, shoe=STEEL, belt=LEATH, masc=(STEEL, CARV, "#e8ecf8"), ombro=STEEL, prumo=1),
})
if __name__ == "__main__":
    ids = list(NPC); out = Image.new("RGBA", (W * 12, H * len(ids)))
    for r, cid in enumerate(ids):
        for k, d in enumerate("dlu"):
            for f in range(4): out.paste(render(cid, d, f), ((k * 4 + f) * W, r * H))
    os.makedirs("assets/world", exist_ok=True); out.save("assets/world/npcs.png"); print(ids)
    p = Image.new("RGBA", (W * 6 * 3, H * 15), (150, 176, 130, 255))
    for i, cid in enumerate(ids):
        for j, cc in enumerate((0, 1, 4, 5, 8, 9)): p.alpha_composite(out.crop((cc * W, i * H, cc * W + W, i * H + H)), (((i % 3) * 6 + j) * W, i // 3 * H))
    p.resize((p.width * 3, p.height * 3), 0).save("/tmp/npc.png")
