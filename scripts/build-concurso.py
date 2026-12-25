#!/usr/bin/env python3
"""Arte dos concursos (scripts/concurso-v8.js): palco, plateia, mesa do júri, corações, símbolos e as 20 fitas.
Usa o mesmo pincel de build-cozinha.py. Saída: assets/concurso/{palco,pecas}.png e scripts/concurso-arte-v8.js
Conferir: build-concurso.py saida.png [zoom]"""
import importlib.util, json, math, os, random, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("cz", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-cozinha.py")); k = importlib.util.module_from_spec(sp); sp.loader.exec_module(k)
Lay, Fig, R_, hx, INK = k.Lay, k.Fig, k.R_, k.hx, k.INK; k.SP.clear(); S, SP = k.S, k.SP; MAD, MADE, FERRO, LOUCA, AMAR = k.MAD, k.MADE, k.FERRO, k.LOUCA, k.AMAR
CATR = dict(estilo=R_("#ffb09c", "#e8503c", "#b83434", "#8c2430", "#380c1c"), beleza=R_("#c4e0ff", "#4a86e0", "#3464b4", "#26428c", "#0e1a40"), fofura=R_("#ffd8ea", "#f078b0", "#c85490", "#983c74", "#401634"), astucia=R_("#c8f4c0", "#4cb060", "#348850", "#24643c", "#0c2c1c"), forca=R_("#fff0b0", "#f0b030", "#c48424", "#94601c", "#3c220c"))
RANKR = (R_("#f4c49c", "#c8885c", "#a0643c", "#744428", "#341a10"), R_("#ffffff", "#c8d2e2", "#94a2ba", "#687690", "#2a3248"), R_("#fff6b4", "#ffd040", "#e0a02c", "#a87020", "#482c10"), R_("#f4dcff", "#c484f4", "#9458cc", "#643c94", "#281440"))
CORT = R_("#ff8c84", "#d83c48", "#a82840", "#781c38", "#340c20"); OURO = AMAR; BR = "#ffffff"
# ------------------------------------------------------------ símbolos das categorias (13 × 13, centrados)
def sim(F, c, x, y, r=None):
    r = r or CATR[c]; L = Lay(r)
    if c == "estilo": L.poly([(x + (6.6 if i % 2 == 0 else 2.8) * math.sin(i * math.pi / 5), y - (6.6 if i % 2 == 0 else 2.8) * math.cos(i * math.pi / 5)) for i in range(10)], 1, 1)
    elif c == "beleza": L.poly([(x, y - 6.6), (x + 5, y), (x, y + 6.6), (x - 5, y)], 1, 2); L.ln([(x - 4, y), (x + 4, y)], 2)
    elif c == "fofura": L.poly([(x, y - 3), (x + 3, y - 6), (x + 6.4, y - 4), (x + 6, y), (x, y + 6.4), (x - 6, y), (x - 6.4, y - 4), (x - 3, y - 6)], 1, 1)
    elif c == "astucia": L.ell(x, y - 1.4, 5.2, 5.2); L.poly([(x - 2.4, y + 3), (x + 2.4, y + 3), (x + 2, y + 6.6), (x - 2, y + 6.6)], 1, 1)
    else: L.poly([(x - 6, y - 5), (x + 6, y - 5), (x + 5, y + 2), (x, y + 6.6), (x - 5, y + 2)], 1, 2)
    F.add(L)
for c in CATR:
    S("cat_" + c, 20, 20, 10, 10)(lambda F, c=c: sim(F, c, 10, 10)); 
    for n, r in enumerate(RANKR):
        @S(f"fita_{c}{n}", 40, 57, 20, 24)
        def _(F, c=c, r=r, n=n):
            q = CATR[c]
            for s in (-1, 1): F.add(Lay(q).poly([(20 + s * 2, 24), (20 + s * 11, 26), (20 + s * 13, 48), (20 + s * 8, 44), (20 + s * 4, 49)], 1, 2)); F.add(Lay(r).ln([(20 + s * 6, 30), (20 + s * 9, 44)], 1, False), False)
            F.add(Lay(q).poly([(20 + (17 if i % 2 else 14) * math.cos(i * math.pi / 12), 19 + (17 if i % 2 else 14) * math.sin(i * math.pi / 12)) for i in range(24)], 2, 3)); F.add(Lay(r).ell(20, 19, 11, 11)); F.add(Lay(LOUCA).ell(20, 19, 8.4, 8.4)); sim(F, c, 20, 19)
            if n == 3: F.add(Lay(OURO).poly([(11, 5), (10, -3), (15, 1), (20, -4), (25, 1), (30, -3), (29, 5)], 1, 1).dots([(20, 1)], "#ffffff"))
            F.g = {(x, y + 5): v for (x, y), v in F.g.items()}
# corações, estrela e palmas
S("cor1", 11, 10, 5, 5)(lambda F: F.add(Lay(CATR["fofura"]).poly([(5, 3), (7, 1), (10, 2), (10, 5), (5, 9), (0, 5), (0, 2), (3, 1)], 1, 1).dots([(2, 3), (3, 2)], BR)))
S("cor0", 11, 10, 5, 5)(lambda F: F.add(Lay(R_("#8c8498", "#5c5468", "#464054", "#342e40", "#1c1828")).poly([(5, 3), (7, 1), (10, 2), (10, 5), (5, 9), (0, 5), (0, 2), (3, 1)], 0, 1)))
S("est", 13, 13, 6, 6)(lambda F: F.add(Lay(OURO).poly([(6 + (6 if i % 2 == 0 else 2.6) * math.sin(i * math.pi / 5), 6 - (6 if i % 2 == 0 else 2.6) * math.cos(i * math.pi / 5)) for i in range(10)], 1, 1)))
@S("palma", 18, 18, 9, 9)
def _(F):
    P = R_("#ffe4c8", "#f8c49c", "#d89870", "#a86c50", "#4c2820")
    F.add(Lay(P).limb([(5, 14), (10, 4)], (6, 5))); F.add(Lay(P).limb([(12, 15), (12, 5)], (6, 5))); F.add(Lay(P).limb([(9, 9), (6, 7)], (3, 3)))
# mesa do júri com três plaquinhas
@S("mesa", 124, 34, 62, 33)
def _(F):
    F.add(Lay(CORT).poly([(4, 8), (120, 8), (116, 33), (8, 33)], 1, 2)); [F.add(Lay(CORT).ln([(x, 11), (x + (1 if x > 62 else -1), 32)], 3, False), False) for x in range(14, 116, 9)]; F.add(Lay(MAD).poly([(0, 2), (124, 2), (124, 9), (0, 9)], 1, 2)); F.add(Lay(OURO).ln([(5, 12), (119, 12)], 1, False).ln([(5, 13), (119, 13)], 2, False), False)
    for i, c in enumerate(("estilo", "fofura", "beleza")): F.add(Lay(LOUCA).ell(24 + i * 38, 22, 9, 9)); sim(F, c, 24 + i * 38, 22)
# cabeças da plateia, de costas: quatro feitios, em dois tempos
CAB = [R_("#8c6450", "#5c4038", "#42302c", "#2c2022", "#120c10"), R_("#c89058", "#946440", "#6c4830", "#4a3022", "#1c100c"), R_("#5c5470", "#3e384e", "#2c2838", "#1e1b28", "#0c0a14"), R_("#d8a458", "#a87438", "#7c542c", "#543820", "#20140c")]; ROU = [CATR["beleza"], CATR["astucia"], CATR["fofura"], CATR["forca"]]
for i in range(4):
    for j in range(2):
        @S(f"pub{i}{j}", 44, 46, 22, 45)
        def _(F, i=i, j=j):
            y = 0 if not j else -4; F.add(Lay(ROU[i]).poly([(4, 46), (6, 34 + y), (14, 28 + y), (30, 28 + y), (38, 34 + y), (40, 46)], 0, 2)); F.add(Lay(CAB[i]).ell(22, 19 + y, 12, 12.4))
            if i == 0: F.add(Lay(CAB[i]).ell(12, 9 + y, 5, 5).ell(32, 9 + y, 5, 5))
            if i == 1: F.add(Lay(ROU[2]).poly([(9, 15 + y), (22, 5 + y), (35, 15 + y), (35, 18 + y), (9, 18 + y)], 1, 2))
            if i == 2: F.add(Lay(CAB[i]).limb([(22, 28 + y), (22, 40 + y)], (15, 10)))
            if j: F.add(Lay(k.MASSA).ell(6, 20, 4.6, 4.6)); F.add(Lay(k.MASSA).ell(38, 20, 4.6, 4.6))
# ------------------------------------------------------------ palco: 480 × 270
def palco():
    im = Image.new("RGB", (480, 270)); px = im.load(); rg = random.Random(5)
    for y in range(270):
        for x in range(480):
            if y < 150:   # cortina do fundo, em gomos
                u = (x + math.sin(y * .02) * 2) % 24; c = "#5c2c74" if u < 3 else "#7c3c94" if u < 9 else "#6c3484" if u < 16 else "#4c2464"
                if y > 140: c = "#3c1c54"
                px[x, y] = hx(c)
            else:
                t = (y - 150) / 120; w = 26 + t * 30; u = ((x - 240) / (1 + t * .9)) % 28; c = "#d09058" if u > 1.2 else "#8c5834"; c = c if not (y < 152) else "#5c3a26"
                px[x, y] = hx(c)
    for _ in range(150):
        x, y = rg.randint(0, 470), rg.randint(154, 268); [px.__setitem__((min(479, x + i), y), hx(rg.choice(("#dca06c", "#c07e48")))) for i in range(rg.randint(5, 22))]
    F = Fig()
    # grande emblema no fundo
    F.add(Lay(OURO).ell(240, 78, 47, 47)); F.add(Lay(R_("#a470c0", "#8c4ca8", "#74388c", "#5c2c74", "#2c1240")).ell(240, 78, 43, 43)); 
    for i, c in enumerate(CATR): a = -math.pi / 2 + i * math.tau / 5; F.add(Lay(LOUCA).ell(240 + math.cos(a) * 27, 78 + math.sin(a) * 27, 11.4, 11.4)); sim(F, c, 240 + math.cos(a) * 27, 78 + math.sin(a) * 27)
    F.add(Lay(OURO).poly([(240 + (12 if i % 2 == 0 else 5) * math.sin(i * math.pi / 5), 78 - (12 if i % 2 == 0 else 5) * math.cos(i * math.pi / 5)) for i in range(10)], 2, 2))
    # tablado redondo
    F.add(Lay(R_("#b87c4c", "#8f5a36", "#6c4028", "#4c2c1e", "#241410")).ell(240, 214, 118, 27)); F.add(Lay(OURO).ell(240, 207, 118, 27), False); F.add(Lay(MAD).ell(240, 206, 114, 25), False); F.add(Lay(R_("#ffe4b4", "#eabc80", "#d8a064", "#c08848", "#5c3c24")).ell(240, 206, 100, 21), False)
    for i in range(24): a = i * math.tau / 24; F.add(Lay(AMAR).ell(240 + math.cos(a) * 107, 206 + math.sin(a) * 23, 1.8, 1.5), False)
    # cortinas laterais e bambolina
    for s in (0, 1):
        g = lambda x: 479 - x if s else x; L = Lay(CORT).poly([(g(-2), 0), (g(74), 0), (g(66), 60), (g(44), 116), (g(38), 130), (g(46), 190), (g(50), 214), (g(-2), 214)], 0, 0)
        for (x, y) in L.p: q = x if not s else 479 - x; u = (q + y * (.12 if y < 120 else -.06)) % 15; L.p[(x, y)] = CORT[0] if u < 2 else CORT[1] if u < 7 else CORT[2] if u < 12 else CORT[3]
        F.add(L); F.add(Lay(OURO).poly([(g(-2), 122), (g(43), 118), (g(42), 128), (g(-2), 133)], 1, 2)); F.add(Lay(OURO).ell(g(40), 130, 5, 7)); F.add(Lay(OURO).ln([(g(0), 211), (g(50), 211)], 1, False), False)
    L = Lay(CORT)
    for i in range(9): L.ell(26 + i * 54, 14, 33, 26)
    L.poly([(-2, -2), (482, -2), (482, 16), (-2, 16)], 0, 0); L.cut(lambda x, y: y < 0)
    for (x, y) in L.p: u = (x + 3) % 13; L.p[(x, y)] = CORT[1] if u < 5 else CORT[2] if u < 10 else CORT[3]
    F.add(L); 
    for i in range(9):
        for a in range(-90, 91, 6): b = math.radians(a); x, y = 26 + i * 54 + math.sin(b) * 32, 14 + math.cos(b) * 25; (y > 16) and F.add(Lay(OURO).ell(x, y, 1.8, 1.8), False)
    F.add(Lay(OURO).poly([(-2, 0), (482, 0), (482, 6), (-2, 6)], 2, 2))
    # ribalta
    F.add(Lay(MADE).poly([(-2, 248), (482, 248), (482, 262), (-2, 262)], 1, 3)); [F.add(Lay(FERRO).poly([(x - 9, 250), (x + 9, 250), (x + 7, 243), (x - 7, 243)], 1, 1)) or F.add(Lay(AMAR).ell(x, 242, 6, 3.2)) for x in range(30, 480, 60)]
    for (x, y), c in F.g.items():
        if 0 <= x < 480 and 0 <= y < 270: px[x, y] = tuple(c)
    return im
if __name__ == "__main__":
    R = k.ROOT; d = os.path.join(R, "assets/concurso"); os.makedirs(d, exist_ok=True); W = 512; x = y = h = 0; D = {}; pos = []
    for n, (im, ax, ay) in sorted(SP.items(), key=lambda q: (-q[1][0].height, q[0])):
        if x + im.width > W: x, y, h = 0, y + h + 1, 0
        pos.append((im, x, y)); D[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; h = max(h, im.height)
    o = Image.new("RGBA", (W, y + h)); [o.paste(i, (a, b)) for i, a, b in pos]; o.save(d + "/pecas.png", optimize=True); p = palco(); p.save(d + "/palco.png", optimize=True)
    open(os.path.join(R, "scripts/concurso-arte-v8.js"), "w").write("/* gerado por scripts/build-concurso.py: não editar à mão */\nwindow.hhConcursoArte=" + json.dumps(D, separators=(",", ":")) + ";\n"); print(len(D), o.size, [os.path.getsize(d + "/" + f) for f in ("pecas.png", "palco.png")])
    if len(sys.argv) > 1: z = int(sys.argv[2]) if len(sys.argv) > 2 else 2; q = Image.new("RGBA", (max(480, W) * z, (270 + o.height) * z), hx("#3a3048") + (255,)); q.paste(p.resize((480 * z, 270 * z), 0), (0, 0)); j = o.resize((o.width * z, o.height * z), 0); q.alpha_composite(j, (0, 270 * z)); q.save(sys.argv[1])
