#!/usr/bin/env python3
"""Cenários e peças em pixel art dos painéis (torneio e o que vier): fundo, torcida, molduras de 9 pedaços, botões, taças, moedas.
Usa o pincel de build-cozinha.py. Saída: assets/paineis/*.png (cada peça num arquivo, usada direto no css)
Conferir: build-paineis.py saida.png [prefixo]"""
import importlib.util, math, os, random, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("cz", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-cozinha.py")); k = importlib.util.module_from_spec(sp); sp.loader.exec_module(k)
Lay, Fig, R_, hx, INK = k.Lay, k.Fig, k.R_, k.hx, k.INK; k.SP.clear(); S, SP = k.S, k.SP
MAD, MADE, FERRO, LOUCA, AMAR, VERM, AZUL, VERD, ROXO = k.MAD, k.MADE, k.FERRO, k.LOUCA, k.AMAR, k.VERM, k.AZUL, k.VERD, k.ROXO
PAPEL = R_("#fffaf0", "#fbeed0", "#ecd8ac", "#d0b07c", "#5c3c24"); TERRA = R_("#eccb94", "#dcb078", "#c8965c", "#ac7a46", "#6c4428"); PRATA = R_("#ffffff", "#d4deec", "#9cacc4", "#6c7c98", "#2a3248"); BRONZE = R_("#ffd4a8", "#dc9454", "#b0683a", "#7c4428", "#341a10"); CAL = "#fbf6ea"; BR = "#ffffff"
def ret(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def bola(F, x, y, r, top=VERM): L = Lay(top).ell(x, y, r, r); b = Lay(LOUCA).ell(x, y, r, r); [L.p.__setitem__(q, v) for q, v in b.p.items() if q[1] >= y]; [L.p.__setitem__(q, hx("#241822")) for q in list(L.p) if abs(q[1] + .5 - y) < max(1, r * .16)]; F.add(L); F.add(Lay(LOUCA).ell(x, y, r * .3, r * .3))
# ------------------------------------------------------------ torcida: os próprios moradores do jogo (assets/world/npcs.png)
NPCS = Image.open(os.path.join(k.ROOT, "assets/world/npcs.png")).convert("RGBA"); GENTE = [i for i in range(NPCS.height // 48) if i not in (9, 10, 12, 13, 34, 42)]
def fa(i, vira, pose, f, rg):
    """um torcedor de 44 x 66: pose 0 parado, 1 bandeirinha, 2 pompons, 3 cartaz, 4 braços para cima"""
    c = NPCS.crop((0, i * 48, 32, i * 48 + 48)); c = c.transpose(Image.FLIP_LEFT_RIGHT) if vira else c; im = Image.new("RGBA", (44, 66)); q = c.load(); F = Fig(); cor = rg.choice((VERM, AMAR, AZUL, VERD, ROXO)); ink = q[16, 20] if 0 else tuple(INK)
    man = max(((q[x, y][:3]) for x in range(6, 10) for y in range(29, 34) if q[x, y][3]), key=sum, default=cor[1]); pele = max(((q[x, y][:3]) for x in range(12, 21) for y in range(22, 26) if q[x, y][3]), key=lambda v: v[0] + v[1] * .3)
    m = R_("#%02x%02x%02x" % man, *["#%02x%02x%02x" % tuple(int(v * u) for v in man) for u in (.92, .76, .6, .3)]); p = R_(*["#%02x%02x%02x" % tuple(min(255, int(v * u)) for v in pele) for u in (1.04, 1, .84, .7, .34)])
    lados = {0: (), 1: (1,), 2: (-1, 1), 3: (-1, 1), 4: (-1, 1)}[pose]
    for l in lados:   # tira o braço caído
        for y in range(27, 41):
            for x in range(0, 9): q[x if l < 0 else 31 - x, y] = (0, 0, 0, 0)
            if q[(10 if l < 0 else 21), y][3]: q[9 if l < 0 else 22, y] = ink + (255,)
    im.alpha_composite(c, (6, 18))
    for l in lados:
        g = lambda x: 22 + l * x; F.add(Lay(m).limb([(g(6.5), 48), (g(12.5), 41), (g(13.5), 33)], (5, 4.6, 4.2))); F.add(Lay(p).ell(g(14), 30, 2.6, 2.6))
        if pose == 1: F.add(Lay(MAD).ln([(g(14), 34), (g(16), 8)], 1, False)); F.add(Lay(cor).poly([(g(16), 7), (g(3), 11), (g(15), 18)], 0, 2)); 
        if pose == 2:
            for a in range(9): F.add(Lay(cor).ell(g(14) + 4 * math.cos(a * .7), 26 + 4 * math.sin(a * .7), 2, 2), a < 1)
            F.add(Lay(cor).ell(g(14), 26, 4, 4), False); [F.g.__setitem__((int(g(14) + math.cos(a) * r), int(26 + math.sin(a) * r)), cor[0 if a % 2 else 2]) for a in range(12) for r in (2, 4)]
    if pose == 3:
        F.add(Lay(LOUCA).poly(ret(5, 8, 39, 26), 0, 1)); F.add(Lay(cor).ln([(6, 9), (37, 9)], 1, False).ln([(6, 24), (37, 24)], 1, False), False); e = rg.randint(0, 1)
        for x in ((14, 22, 30) if e else (22,)): F.add(Lay(cor if e else AMAR).poly([(x + (4 if e else 7) * (1 if j % 2 == 0 else .45) * math.sin(j * math.pi / 5), 17 - (4 if e else 7) * (1 if j % 2 == 0 else .45) * math.cos(j * math.pi / 5)) for j in range(10)], 0, 1))
        for l in (-1, 1): F.add(Lay(p).ell(22 + l * 14, 27, 2.4, 2.2))
    for (x, y), v in F.g.items():
        if 0 <= x < 44 and 0 <= y < 66: im.putpixel((x, y), tuple(v)[:3] + (255,))
    if f < 1: o = im.load(); [o.__setitem__((x, y), tuple(int(o[x, y][j] * (f if j < 2 else min(1, f + .06))) for j in range(3)) + (o[x, y][3],)) for x in range(44) for y in range(66)]
    return im
def torcida(im, quadro):
    ordem = GENTE[:]; random.Random(8).shuffle(ordem); n = 0; ult = 0
    for fila, (y, f, pas) in enumerate(((47, .74, 28), (78, .88, 29), (110, 1, 30))):
        for i, x in enumerate(range(-6 + fila * 11 % 17, 480, pas)):
            rg = random.Random(fila * 100 + i + 5); n += 1; q = rg.random(); pose = 0 if q < .5 else 1 if q < .68 else 2 if q < .8 else 4 if q < .93 else 3; pose = 0 if pose and pose == ult and pose != 1 else pose; ult = pose; alto = (rg.random() < .5) == bool(quadro)
            if rg.random() < .06: continue
            g = fa(ordem[n % len(ordem)], rg.random() < .5, pose if alto or pose in (1, 3) else 0, f, random.Random(i * 7 + fila)); g = g.crop((0, 0, 44, 52)); im.paste(g, (x - 6, y - 18 - (3 if alto and pose else 1 if alto else 0)), g)
        d = im.load()   # corrimão na frente de cada fila
        for yy in range(y + 31, y + 37):
            for x in range(480): d[x, yy] = tuple(int(v * f) for v in hx("#2e1c18" if yy in (y + 31, y + 36) else "#c98d50" if yy == y + 32 else "#8f5a36" if (x + fila * 19) % 61 else "#4c2c1e"))
def estadio():
    im = Image.new("RGB", (480, 270)); px = im.load(); rg = random.Random(3)
    def put(x, y, c):
        if 0 <= x < 480 and 0 <= y < 270: px[x, y] = tuple(c)
    CEU = ["#3c74c8", "#4c8cd8", "#64a4e4", "#84bcec", "#a8d4f4"]
    for y in range(60):
        for x in range(480):
            t = y / 60 * 4.4; i = int(t); q = t - i; put(x, y, hx(CEU[min(4, i + (1 if q > .7 and (x + y) % 2 == 0 or q > .9 else 0))]))
    for cx, cy, w in ((60, 22, 26), (188, 14, 20), (330, 24, 30), (440, 12, 18)):
        for dx, dy, r in ((-.7, .2, .4), (0, 0, .55), (.6, .15, .42), (1.1, .3, .28)):
            for y in range(-20, 21):
                for x in range(-30, 31):
                    if (x / (w * r)) ** 2 + (y / (w * r * .62)) ** 2 < 1: put(int(cx + dx * w * .8 + x), int(cy + dy * w * .5 + y), hx("#ffffff" if y < 1 else "#dcecfa"))
    # degraus de madeira
    for y in range(52, 152):
        for x in range(480): u = 0 if y < 84 else 1 if y < 115 else 2; put(x, y, hx(("#3c2a34", "#4c3434", "#5c3e36")[u] if (x + u * 13) % 37 else ("#2c1e28", "#38262a", "#442c2a")[u]))
    F = Fig()
    # mastros com flâmulas
    for x, r in ((22, VERM), (128, AMAR), (240, AZUL), (352, VERD), (458, ROXO)): F.add(Lay(FERRO).poly(ret(x - 1, 6, x + 2, 60), 0, 1)); F.add(Lay(AMAR).ell(x + .5, 5, 2.5, 2.5)); F.add(Lay(r).poly([(x + 2, 9), (x + 26, 13), (x + 18, 18), (x + 26, 24), (x + 2, 27)], 1, 2))
    for (x, y), c in F.g.items(): put(x, y, c)
    torcida(im, 0)
    # muro com panos e placas
    F = Fig(); F.add(Lay(MADE).poly(ret(-3, 150, 483, 178), 1, 3)); [F.add(Lay(MADE).ln([(x, 153), (x, 175)], 3, False), False) for x in range(8, 480, 22)]; F.add(Lay(MAD).poly(ret(-3, 147, 483, 153), 1, 2))
    PAN = [VERM, AMAR, AZUL, VERD, ROXO]
    for i in range(9):
        x = 16 + i * 56; r = PAN[i % 5]; F.add(Lay(r).poly([(x - 13, 153), (x + 13, 153), (x + 13, 170), (x, 178), (x - 13, 170)], 1, 2))
        if i % 2: F.add(Lay(LOUCA).poly([(x + (6 if j % 2 == 0 else 2.6) * math.sin(j * math.pi / 5), 162 - (6 if j % 2 == 0 else 2.6) * math.cos(j * math.pi / 5)) for j in range(10)], 0, 1))
        else: bola(F, x, 162, 5.6, r if r is not VERM else FERRO)
    # terra batida em perspectiva
    for y in range(178, 270):
        for x in range(480):
            n = (x * 7 + y * 13) % 11 == 0; put(x, y, hx("#6c4428" if y < 180 else "#c08c54" if y < 184 else "#d8ac74" if not n else "#d0a068"))
    for _ in range(420):
        x, y = rg.randint(0, 479), rg.randint(186, 269); w = rg.randint(2, 4 + (y - 180) // 9); c = hx(rg.choice(("#e4bc86", "#cc9c62", "#c08e54", "#ecc896"))); [put(x + i, y, c) for i in range(w)]
    cal = hx(CAL); P = lambda u, v: (240 + u * (150 + v * 170), 190 + v * v * 40 + v * 62)
    def lin(a, b, g=2):
        n = 700
        for i in range(n + 1):
            u, v = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n; x, y = P(u, v)
            for d in range(int(g + v)): (int(x) * 3 + int(y)) % 17 and put(int(x), int(y) + d, cal); a[0] == b[0] and [put(int(x) + d, int(y), cal) for d in range(int(g + v))]
    lin((-1.2, 0), (1.2, 0)); lin((-1.2, 0), (-1.2, 1)); lin((1.2, 0), (1.2, 1)); lin((-1.2, .52), (1.2, .52))
    for i in range(1600):
        a = i / 1600 * math.tau
        for r in (.34, .11): x, y = P(math.cos(a) * r, .52 + math.sin(a) * r * 1.05); [put(int(x), int(y) + d, cal) for d in range(3)]
    for (x, y), c in F.g.items(): put(x, y, c)
    return im
def monta_estadio():
    global torcida
    t0 = torcida; A = estadio(); torcida = lambda im, q: t0(im, 1); B = estadio(); torcida = t0; ov = Image.new("RGBA", (480, 270)); a, b, o = A.load(), B.load(), ov.load()
    for y in range(180):
        for x in range(480):
            if a[x, y] != b[x, y]: o[x, y] = b[x, y] + (255,)
    return A, ov
# ------------------------------------------------------------ molduras de 9 pedaços
@S("quadro", 36, 36)
def _(F):   # tábua grossa com pregos dourados e papel dentro
    F.add(Lay(MAD).poly(ret(1, 1, 35, 35), 1, 2)); L = Lay(MADE).poly(ret(5, 5, 31, 31), 0, 0); F.add(L); F.add(Lay(PAPEL).poly(ret(6, 6, 30, 30), 0, 0), False)
    for i in range(6, 30): F.g[(i, 6)] = PAPEL[3]; F.g[(i, 7)] = PAPEL[2]; F.g[(6, i)] = PAPEL[2]
    for a in (9, 17, 26): F.add(Lay(MAD).ln([(a, 2), (a + 3, 2)], 2, False).ln([(a, 33), (a + 3, 33)], 3, False).ln([(2, a), (2, a + 3)], 2, False), False)
    for x in (3, 32): [F.add(Lay(AMAR).ell(x + .5, y + .5, 1.6, 1.6)) for y in (3, 32)]
    for x in (0, 35):
        for y in (0, 35): F.g.pop((x, y), None)
@S("tabua", 36, 28)
def _(F):   # placa de cabeçalho
    F.add(Lay(MADE).poly(ret(-2, 0, 38, 27), 1, 3)); [F.add(Lay(MADE).ln([(-2, y), (38, y)], 3, False).ln([(-2, y + 1), (38, y + 1)], 0, False), False) for y in (9, 18)]; F.add(Lay(AMAR).poly(ret(-2, 24, 38, 27), 1, 1))
    for x, y in ((8, 4), (25, 13), (12, 21)): F.add(Lay(MADE).ln([(x, y), (x + 6, y)], 2, False), False)
def bot(n, r, ap=0):
    @S(n, 18, 18)
    def _(F):
        c = r[4] if len(r) > 4 else INK; F.add(Lay(r).poly(ret(1, 1 + ap * 2, 17, 17), 0, 0))
        for i in range(1, 17): F.g[(i, 1 + ap * 2)] = hx("#ffffff") if not ap else r[0]; F.g[(i, 15)] = r[2] if not ap else r[1]; F.g[(i, 16)] = r[3] if not ap else r[2]
        for j in range(3 + ap * 2, 15): F.g[(1, j)] = r[0]; F.g[(16, j)] = r[2]
        for x, y in ((0, 0), (17, 0), (0, 17), (17, 17), (0, ap * 2), (17, ap * 2)): F.g.pop((x, y), None)
for n, r in dict(bege=R_("#fff8e4", "#f4e0b4", "#dcb87c", "#b48850", "#5c3c24"), ouro=AMAR, azul=AZUL, verm=VERM, verde=VERD).items(): bot("bt-" + n, r); bot("bt-" + n + "-p", r, 1)
def ficha(n, r, b):
    @S(n, 30, 30)
    def _(F):   # cartão de luta: metade de cada cor atrás, papel na frente
        F.add(Lay(r).poly(ret(1, 1, 29, 29), 1, 2)); F.add(Lay(PAPEL).poly(ret(4, 4, 26, 26), 0, 0)); [F.g.__setitem__((i, 4), PAPEL[2]) for i in range(4, 26)]
        for x, y in ((1, 1), (27, 1), (1, 27), (27, 27)): [F.g.__setitem__((x + i, y + j), r[0] if b else r[2]) for i in (0, 1) for j in (0, 1)]
ficha("luta", MADE, 0); ficha("luta-viva", VERM, 1); ficha("luta-minha", AMAR, 1); ficha("luta-ok", VERD, 1)
@S("faixa", 48, 20)
def _(F):   # fita para os títulos: pontas dobradas, meio que estica
    for s in (0, 1): g = lambda x: 47 - x if s else x; F.add(Lay(VERM).poly([(g(0), 6), (g(13), 6), (g(13), 19), (g(0), 19), (g(5), 12.5)], 0, 2)); F.add(Lay(R_("#842434", "#842434", "#842434", "#842434", "#3c1020")).poly([(g(8), 15), (g(14), 15), (g(14), 19)], 0, 0))
    F.add(Lay(VERM).poly(ret(8, 1, 40, 15), 1, 2)); F.add(Lay(AMAR).ln([(9, 3), (38, 3)], 1, False).ln([(9, 13), (38, 13)], 2, False), False)
@S("corda", 12, 8)
def _(F): F.add(Lay(PAPEL).poly(ret(-2, 2, 14, 6), 0, 0)); [F.add(Lay(PAPEL).ln([(x, 5), (x + 3, 2)], 3, False), False) for x in range(-3, 12, 4)]
# ------------------------------------------------------------ peças
def taca(n, r, h):
    @S(n, 28, 32)
    def _(F):
        for s in (-1, 1): F.add(Lay(r).limb([(14 + s * 7, 6), (14 + s * 12, 6), (14 + s * 11, 13), (14 + s * 6, 16)], (3, 3, 3, 3)))
        F.add(Lay(r).poly([(5, 2), (23, 2), (22, 12), (17, 19), (11, 19), (6, 12)], 2, 3)); F.add(Lay(r).ell(14, 3, 9, 2.2)); F.add(Lay(r).poly([(12, 19), (16, 19), (17, 24), (11, 24)], 1, 1)); F.add(Lay(MADE).poly(ret(7, 24, 21, 30), 1, 2)); F.add(Lay(LOUCA).poly(ret(10, 26, 18, 28), 0, 0), False)
        F.add(Lay(r).ln([(8, 5), (9, 11)], BR, False).ln([(9, 5), (9, 7)], BR, False), False); F.add(Lay(VERM).poly([(14 + (4.4 if i % 2 == 0 else 2) * math.sin(i * math.pi / 5), 10 - (4.4 if i % 2 == 0 else 2) * math.cos(i * math.pi / 5)) for i in range(10)], 0, 1)) if h == 0 else None
for i, r in enumerate((AMAR, PRATA, BRONZE)): taca(f"taca{i+1}", r, i)
def moeda(F, x, y, r=AMAR): F.add(Lay(r).ell(x, y + 1.6, 6, 3).ell(x, y, 6, 3)); F.add(Lay(r).ell(x, y, 4, 1.7, r=(r[2], r[2], r[1], r[1])), False)
for v, L in {100: [(12, 20)], 250: [(8, 20), (17, 21)], 500: [(8, 20), (8, 17), (17, 21)], 1000: [(7, 20), (7, 17), (7, 14), (17, 21), (17, 18)], 2000: [(7, 18), (7, 15), (7, 12), (7, 9), (17, 17), (17, 14), (12, 22), (12, 19)]}.items(): S(f"moeda{v}", 25, 27)(lambda F, L=L: [moeda(F, *q) for q in sorted(L, key=lambda q: (q[1] > 18, 0))])
S("f1", 34, 20)(lambda F: bola(F, 17, 10, 8.4)); S("f3", 34, 20)(lambda F: [bola(F, 6 + i * 11, 10, 5.4) for i in range(3)]); S("f6", 34, 20)(lambda F: [bola(F, 6 + i % 3 * 11, 5 + i // 3 * 10, 4.4) for i in range(6)])
@S("vs", 30, 26)
def _(F):
    F.add(Lay(AMAR).poly([(15 + (15 if i % 2 == 0 else 9) * math.sin(i * math.pi / 8), 13 - (13 if i % 2 == 0 else 8) * math.cos(i * math.pi / 8)) for i in range(16)], 1, 2)); L = Lay(LOUCA)
    for x0, G in ((7, ("1...1", "1...1", "1...1", "1...1", ".1.1.", ".1.1.", "..1..")), (16, (".1111", "1....", "1....", ".111.", "....1", "....1", "1111."))): [L.p.__setitem__((x0 + i, 10 + j), VERM[1]) or L.p.__setitem__((x0 + i + 1, 10 + j), VERM[2]) for j, l in enumerate(G) for i, q in enumerate(l) if q == "1"]
    F.add(L)
@S("podio", 150, 64)
def _(F):
    for x0, x1, y, r, n in ((4, 52, 34, PRATA, 2), (98, 146, 42, BRONZE, 3), (50, 100, 18, AMAR, 1)):
        F.add(Lay(MADE).poly(ret(x0, y, x1, 63), 1, 3)); F.add(Lay(r).poly(ret(x0 - 2, y - 4, x1 + 2, y + 3), 1, 2)); [F.add(Lay(MADE).ln([(x0 + 2, q), (x1 - 3, q)], 3, False), False) for q in range(y + 11, 62, 9)]
        cx = (x0 + x1) // 2; F.add(Lay(r).ell(cx, y + 14, 8, 8)); G = {1: ("..1.", ".11.", "..1.", "..1.", "..1.", ".111"), 2: (".11.", "1..1", "...1", "..1.", ".1..", "1111"), 3: ("111.", "...1", ".11.", "...1", "...1", "111.")}[n]
        [F.g.__setitem__((cx - 3 + i, y + 11 + j), INK) for j, l in enumerate(G) for i, q in enumerate(l) if q == "1"]
@S("confete", 160, 90)
def _(F):
    rg = random.Random(4)
    for i in range(70): x, y = rg.randint(2, 154), rg.randint(1, 84); r = rg.choice((VERM, AMAR, AZUL, VERD, ROXO)); [F.g.__setitem__((x + a, y + b), r[1 if a < 2 else 2]) for a in range(rg.randint(1, 3)) for b in range(rg.randint(1, 3))]
@S("x", 11, 11)
def _(F): L = Lay(VERM); [L.p.__setitem__((1 + i + d, 1 + (i if s else 8 - i)), VERM[1 + d]) for i in range(9) for s in (0, 1) for d in (0, 1)]; F.add(L)
@S("espadas", 24, 24)
def _(F):
    for s in (0, 1): g = lambda x: 23 - x if s else x; F.add(Lay(PRATA).limb([(g(20), 3), (g(7), 16)], (3, 4))); F.add(Lay(AMAR).limb([(g(4), 13), (g(10), 19)], (3, 3))); F.add(Lay(MADE).limb([(g(6), 17), (g(3), 20)], (3, 3)))
if __name__ == "__main__":
    d = os.path.join(k.ROOT, "assets/paineis"); os.makedirs(d, exist_ok=True); A, B = monta_estadio(); A.save(d + "/estadio.png", optimize=True); B.save(d + "/estadio-2.png", optimize=True)
    for n, (im, _, _) in SP.items(): im.save(f"{d}/{n}.png", optimize=True)
    print(len(SP) + 2, sum(os.path.getsize(d + "/" + f) for f in os.listdir(d)) // 1024, "KB")
    if len(sys.argv) > 1:
        q = Image.new("RGBA", (1440, 1150), hx("#6c84a0") + (255,)); q.paste(A.resize((1440, 810), 0), (0, 0)); x, y, h = 4, 816, 0
        for n, (im, _, _) in SP.items():
            j = im.resize((im.width * 3, im.height * 3), 0)
            if x + j.width > 1436: x, y, h = 4, y + h + 5, 0
            q.alpha_composite(j, (x, y)) if y + j.height < 1150 else 0; x += j.width + 6; h = max(h, j.height)
        q.save(sys.argv[1])
