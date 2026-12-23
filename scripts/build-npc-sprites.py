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
    if st == "bun": F.add(Lay(h).ell(15.5 if not side else 22, 3.6 + dy if not side else 6 + dy, 4.2, 3.8, h))
    if st == "hood":
        k = cloak or robe
        if d == "u": F.add(Lay(k).ell(15.5, 12.5 + dy, 10.6, 10.6, k).streak([(15, 3 + dy), (15, 22 + dy)], k[2]))
        elif side: L = Lay(k).ell(16.5, 12.5 + dy, 10.6, 10.8, k); L.cut(lambda x, y: ((x - 11.5) / 6.6) ** 2 + ((y - 15 - dy) / 7.4) ** 2 < 1); F.add(L); F.add(Lay(k).dots([(x, 9 + dy) for x in range(8, 16)], k[3]), False)
        else: L = Lay(k).ell(15.5, 12.5 + dy, 11, 11, k); L.cut(lambda x, y: ((x - 15.5) / 7.8) ** 2 + ((y - 15.4 - dy) / 7.2) ** 2 < 1); F.add(L); F.add(Lay(k).dots([(x, 9 + dy) for x in range(11, 21)] + [(x, 10 + dy) for x in (9, 10, 21, 22)], k[3]), False)
    hat = o("hat")
    if hat:
        kind, k = hat
        if kind == "nurse": F.add(Lay(k).spans(2 + dy, [(10, 21), (9, 22), (9, 22), (9, 22), (10, 21)], k)); F.add(Lay(k).dots([(14, 3 + dy), (17, 3 + dy), (14, 4 + dy), (15, 4 + dy), (16, 4 + dy), (17, 4 + dy), (15, 5 + dy), (16, 5 + dy)], "#e0405a"), False) if d == "d" else None
        if kind == "helm": F.add(Lay(k).ell(15.5, 9.6 + dy, 10, 8.4, k, y1=10 + dy)); F.add(Lay(k).spans(10 + dy, [(4, 27)], k)); F.add(Lay(c["tab"]).spans(-1 + dy, [(14, 17), (14, 18), (14, 18)], c["tab"]))
        if kind == "miner": F.add(Lay(k).ell(15.5, 9 + dy, 9.8, 7.6, k, y1=9 + dy)); F.add(Lay(k).spans(9 + dy, [(4, 27), (5, 26)], k)); F.add(Lay(BLOND).ell(15.5 if d == "d" else 8, 5 + dy, 2.6, 2.4, [hx("#ffffff"), hx("#fff6b8"), hx("#ffd84a"), hx("#d8a020"), hx("#5c3c10")])) if d != "u" else None
        if kind == "wide": F.add(Lay(k).ell(15.5, 7 + dy, 7.4, 7, k, y1=7 + dy)); F.add(Lay(k).spans(8 + dy, [(3, 28), (1, 30), (3, 28)], k))
        if kind == "cap": F.add(Lay(k).ell(15.5, 9 + dy, 9.8, 7.8, k, y1=8 + dy)); F.add(Lay(k).spans(9 + dy, [(6, 25), (7, 24)] if d == "d" else [(2, 16)] if side else [(6, 25)], k))
        if kind == "fur": F.add(Lay(k).ell(15.5, 8.6 + dy, 10, 8, k, y1=8 + dy)); F.add(Lay(FUR).box(5, 7 + dy, 26, 10 + dy, FUR)); [F.add(Lay(FUR).box(x, 11 + dy, x + 2, 17 + dy, FUR)) for x in ((5, 24) if d == "d" else (22,) if side else (5, 24))]
def D(**k):
    b = dict(fn=npc, skin="fair", eye="#5c4030", shirt=WHITE, sleeve=WHITE, pants=BROWN, lower=BROWN, split=99, shoe=LEATH, sole="#4a3428", hair=BROWN); b.update(k); return b
RED_ = R("#f58a76", "#d84c44", "#a83640", "#7a2632", "#34101a"); CREAM = R("#fff8e8", "#f0e0c0", "#ccb48c", "#9c8464", "#4c3a2c"); OLIVE = R("#d8c890", "#a89858", "#7c7040", "#5a5030", "#282414"); PURP = R("#c8a4e8", "#8c64b4", "#684888", "#4a3464", "#1e142c")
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
}
def render(cid, d, f):
    F = Fig(); c = NPC[cid]; c["fn"](F, d, f, c, 1 if f in (1, 2) else 0, f == 3); im = Image.new("RGBA", (W, H))
    for (x, y), col in F.g.items():
        if 0 <= x < W and 0 <= y < H: im.putpixel((x, y), tuple(col) + (255,))
    return im
if __name__ == "__main__":
    ids = list(NPC); out = Image.new("RGBA", (W * 12, H * len(ids)))
    for r, cid in enumerate(ids):
        for k, d in enumerate("dlu"):
            for f in range(4): out.paste(render(cid, d, f), ((k * 4 + f) * W, r * H))
    os.makedirs("assets/world", exist_ok=True); out.save("assets/world/npcs.png"); print(ids)
    p = Image.new("RGBA", (W * 6 * 3, H * 5), (150, 176, 130, 255))
    for i, cid in enumerate(ids):
        for j, cc in enumerate((0, 1, 4, 5, 8, 9)): p.alpha_composite(out.crop((cc * W, i * H, cc * W + W, i * H + H)), (((i % 3) * 6 + j) * W, i // 3 * H))
    p.resize((p.width * 3, p.height * 3), 0).save("/tmp/npc.png")
