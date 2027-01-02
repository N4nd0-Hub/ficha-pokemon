# ================================================================== Kyklos: folha própria (atlas-k), carregada só quando o mapa é de lá
# Marcos: peças prontas do mapa da região (scripts/kyklos-pecas/*.png, com luzes em pecas.json). O chão que cada uma ocupa sai da silhueta.
_KP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kyklos-pecas"); _KI = json.load(open(os.path.join(_KP, "pecas.json")))
def marco(nome, arq, fd=3, band=170, door=None, dw=1, n=26, folga=.35, **k):
    im = Image.open(os.path.join(_KP, arq + ".png")).convert("RGBA"); a = np.array(im); op = a[..., 3] > 0; h, w = op.shape; fw = max(1, math.ceil((w - 10) / T)); ax = int((w - fw * T) / 2); perf = []
    for i in range(fw):
        x0, x1 = max(0, ax + i * T), min(w, ax + (i + 1) * T); col = op[:, x0:x1]; pé = [np.where(col[:, j])[0].max() for j in range(col.shape[1]) if col[:, j].any()]
        pé = [p for p in pé if h - 1 - p < band]; perf.append(-1 if len(pé) < (x1 - x0) * folga else int((h - 1 - np.percentile(pé, 70)) // T))
    while perf and perf[0] < 0 and len(perf) > 1: perf.pop(0); ax += T
    while perf and perf[-1] < 0 and len(perf) > 1: perf.pop()
    d = dict(im=im, ax=ax, ay=h, fw=len(perf), fd=fd, **k)
    if any(perf): d["perf"] = perf
    if door is not None: d["door"] = int((door - ax) // T); d["dw"] = dw
    L = sorted(_KI[arq], key=lambda q: -q[3])[:n]
    if L: d["lit"] = [[int(q[0] - ax), int(q[1] - h)] for q in L]
    S[nome] = d
marco("kHydralis", "K_hydralis", 5, door=176, lk="g"); marco("kErebos", "K_erebos", 6, 230, door=334, n=34, lk="r"); marco("kAsphodel", "K_asphodel", 5, door=116, lk="a"); marco("kOneiros", "K_oneiros", 5, 200, door=272, lk="r")
marco("kDrako", "K_drako", 5, door=230, lk="a"); marco("kCharis", "K_charis", 6, 200, door=208, n=30); marco("kChalybe", "K_chalybe", 5, 210, door=180, n=34); marco("kAgon", "agon", 7, 190, door=335, dw=2); marco("kPinaculo", "pinaculo", 7, 120, door=328, dw=2); marco("kRyo", "ryo", 5, door=134, dw=1)
marco("kTemplo", "K_templo", 5, 160, door=147); marco("kPagode", "pagode", 3, 40); marco("kTrelica", "trelica", 2, 30); marco("kTorii", "torii0", 1, 20); marco("kTorii1", "torii1", 1, 20); marco("kFarol", "H_farol", 2, 60); marco("kNavio", "navio", 3, 40); marco("kRotunda", "rotunda", 2, 20)
for i in range(3): marco(f"kMaus{i}", f"maus{i}", 2, 24)
for i in range(5): marco(f"kGiga{i}", f"giga{i}", 3, 34)
for i in range(1, 6): marco(f"kGema{i}", f"gema{i}", 1, 20, light="r" if i % 2 else "v")
for i in range(3): marco(f"kIlha{i}", f"ilha{i}", 1, 10)
for i in range(6): marco(f"kPico{i}", f"pico{i}", 4, 60)
for i in range(4): marco(f"kVeio{i}", f"K_veio{i}", 1, 24, light="vawr"[i])
for i in range(4): marco(f"kRing{i}", f"ring{i}", 3, 60)
for i in range(2): marco(f"kColosso{i}", f"colosso{i}", 1, 20)
for i in range(3): marco(f"kMina{i}", f"mina{i}", 2, 20, door=56)
marco("kOssada", "ossada", 1, 30); marco("kDesafio", "desafio", 2, 20); marco("kPostes", "postes", 1, 16); marco("kFsangue", "fsangue", 1, 24); marco("kCripta", "cripta", 1, 20); marco("kForja", "forja", 2, 20); marco("kArco", "H_arco", 2, 40); marco("kRuinas", "H_ruinas", 3, 110); marco("kZigurate", "H_zigurate", 5, 120); marco("kVulcao", "H_vulcao", 9, 330, n=4)
# ---------- casas de cada ilha
TOX = P("#d4f48c", "#a0d048", "#6c9a38", "#486c38", "#2f4a34", "#16241e"); ROXE = P("#d0b0e0", "#9c78b8", "#70528e", "#4e3a68", "#342848", "#181224"); TABUA = P("#b8a488", "#8e7a62", "#6a5a4a", "#4c4038", "#342c2c", "#18141a"); EBANO = P("#8c84a4", "#625a7c", "#463f5e", "#322c46", "#221e32", "#0e0c18"); SANG = P("#ff9c84", "#dc4c48", "#a42c3c", "#701e34", "#4a162c", "#220a18")
CINZ = P("#e8f0e8", "#c4d0c8", "#9cacA8", "#748488", "#525e68", "#262c38"); ESPI = P("#d8fff0", "#94e4d0", "#58b4ac", "#3a8488", "#285c68", "#12303c"); ROSEA = P("#fff4fa", "#f8dcec", "#e0b8d4", "#b48cb0", "#84648c", "#3c2848"); LILA = P("#f0dcff", "#cca4f4", "#a078d8", "#7454ac", "#503a80", "#241a44")
GELO = P("#dce8f4", "#b0c4dc", "#849cc0", "#5e749c", "#425274", "#1c2438"); AZDR = P("#b4d8fc", "#70a8e8", "#4478c4", "#305698", "#223c6c", "#101c38"); CREME = P("#fffaea", "#f8ecd0", "#e0ccb0", "#b8a08c", "#887468", "#483840"); MENTA = P("#d8fce0", "#98e4b8", "#60bc98", "#40907c", "#2c6460", "#163438"); ACO = P("#f0f6fc", "#c8d4e4", "#98a8c0", "#6c7c98", "#4a5874", "#202840"); AZAC = P("#a0bcdc", "#6484b0", "#445f8c", "#304468", "#202e4a", "#0e1628")
BARRO = P("#ffdcb0", "#f0b884", "#d0905c", "#a06844", "#704638", "#341e24"); TERR = P("#ffb888", "#ec7c48", "#c05434", "#8c3a2e", "#5e2828", "#2c1218"); ALVO = P("#ffffff", "#f4f2f0", "#dcd6dc", "#b0a8b8", "#7c7690", "#343048"); JADE = P("#c0f0d8", "#70c4a4", "#40947c", "#2e6c64", "#204a4c", "#0e2428")
def vila(p, wall, roofs, shut, fr, sd, wt="plaster", timber=None, wood=WOOD):
    h_side(f"kc{p}0", wall, roofs[0], shut[0], seed=sd, wt=wt, timber=timber, fr=fr, wood=wood); h_side(f"kc{p}1", wall, roofs[1], shut[1], W=90, D=78, H=46, R=42, door=37, fw=4, L=((10, 14), (68, 14)), kind="gable", wt=wt, timber=None, arch_=True, seed=sd + 1, fr=fr, wood=wood); h_side(f"kc{p}2", wall, roofs[2], shut[2], W=112, seed=sd + 2, wt=wt, timber=timber, door=16, L=((50, 14), (82, 14)), fr=fr, wood=wood)
    h_side(f"kc{p}3", wall, roofs[1], shut[0], W=92, H=74, R=38, kind="gable", door=12, fw=4, L=((46, 14), (70, 14), (14, 50), (42, 50), (68, 50)), seed=sd + 3, wt=wt, timber=timber, fr=fr, wood=wood); heal(f"kcen{p}", wall, CORR, fr, sd + 4, wt); shop(f"kloj{p}", wall, BLUE, fr, sd + 5)
vila("hy", TABUA, (ROXE, TOX, ROXE), (TOX, ROXE, TOX), TABUA, 700, "log", None, TABUA); vila("er", EBANO, (SANG, EBANO, ROXE), (SANG, SANG, SANG), EBANO, 710, "stone", None, DWOOD); vila("as", CINZ, (SLATE, ESPI, SLATE), (ESPI, None, ESPI), CINZ, 720, "stone", None, DWOOD); vila("on", ROSEA, (LILA, PNK, LILA), (PNK, LILA, PNK), ROSEA, 730)
vila("dr", GELO, (AZDR, SLATE, AZDR), (GOLD, AZDR, GOLD), GELO, 740, "stone", DWOOD, DWOOD); vila("ch", CREME, (PNK, PURP, MENTA), (MENTA, PNK, PURP), CREME, 750, timber=WOOD); vila("cy", ACO, (AZAC, SLATE, AZAC), (GOLD, AZAC, GOLD), ACO, 760, "stone"); vila("ag", BARRO, (TERR, OCHRE, TERR), (TERR, TERR, OCHRE), BARRO, 770)
vila("pi", MARB, (GROOF, MARB, GROOF), (GROOF, GROOF, None), MARB, 780); vila("kh", ALVO, (SLATE, JADE, SLATE), (RED, None, RED), ALVO, 790, timber=DWOOD, wood=DWOOD)
# ---------- mato, pedra e árvore
V_TOX = P("#c8dc6c", "#94ac48", "#667c3c", "#465838", "#303e34", "#141c1c"); V_BREJO = P("#c09cd0", "#8c6ca4", "#644c7e", "#47385e", "#302844", "#151322"); V_SANG = P("#ff9078", "#e0484c", "#a82c44", "#701f3c", "#441830", "#1c0c1c"); V_NEGRO = P("#6c84808", "#48605c", "#324648", "#243338", "#1a2430", "#0a0e18") if False else P("#6c8480", "#48605c", "#324648", "#243338", "#1a2430", "#0a0e18")
V_ALMA = P("#f8fffa", "#d0ecdc", "#9cc8bc", "#6c9c9c", "#4a6e78", "#1e303c"); V_CIPR = P("#a8ccb4", "#749c8c", "#4e7670", "#385858", "#284044", "#101c24"); V_BRANCA = P("#ffffff", "#ecf4f8", "#c8d8e4", "#98a8c4", "#6c7c9c", "#2c3450"); V_OUT = P("#ffe488", "#f8b040", "#d87c30", "#a05030", "#683430", "#281620"); V_VERDE = P("#d4f48c", "#94d060", "#5ca650", "#3c7c48", "#285844", "#102824"); V_AGUA = P("#c0f0dc", "#84ccb4", "#58a094", "#3e7878", "#2c545c", "#122830")
T_NEGRO = P("#7c6c84", "#54485e", "#3c3446", "#2a2432", "#1c1824", "#0a0810"); T_PALIDO = P("#f0f4ec", "#c8ccc8", "#9c9ea4", "#706f7e", "#4c4a5c", "#20202c")
for p, r, tr, m in (("hy", V_TOX, T_NEGRO, MUS), ("er", V_SANG, T_NEGRO, None), ("as", V_ALMA, T_PALIDO, None), ("on", V_ROSA, T_ROXO, None), ("ag", V_OUT, T_CLARO, None), ("vd", V_VERDE, TR_MATA, MUS), ("cy", V_AGUA, T_PALIDO, None)):
    sd = 800 + sum(map(ord, p)); reg(f"ka{p}0", arvore(108, 130, sd, r, tr, m), 2, 1); reg(f"ka{p}1", arvore(92, 116, sd + 1, r, tr, m, 11), 2, 1); reg(f"km{p}0", moita(60, 38, sd + 2, r), 2, 1); reg(f"km{p}1", moita(42, 28, sd + 3, r), 1, 1); reg(f"ku{p}0", tufo(26, 20, sd + 4, r, 13), 1, 1)
for p, r, tr, t in (("er", V_SANG, T_NEGRO, 42), ("vd", V_VERDE, TR_MATA, 46), ("as", V_ALMA, T_PALIDO, 38)): reg(f"kv{p}", anciao(232, 250, 860 + t, r, tr, MUS if p == "vd" else None, t, p != "as"), 3, 2)
reg("kmbr0", moita(56, 34, 870, V_BREJO), 2, 1); reg("kmbr1", moita(40, 26, 871, V_BREJO), 1, 1); reg("kubr", tufo(26, 22, 872, V_BREJO, 14), 1, 1)
for i, (w, h, r) in enumerate(((48, 128, V_NEGRO), (58, 150, V_NEGRO), (34, 124, V_CIPR), (30, 104, V_CIPR), (54, 134, V_AGUA))): reg(f"kpin{i}", pinho(w, h, 880 + i, r), 1, 1)
for i, (tr, br) in enumerate(((T_NEGRO, None), (T_NEGRO, P("#ff8c7c", "#c42c44")), (T_PALIDO, None))): reg(f"ksec{i}", queimada(86, 116, 890 + i, tr, br), 1, 1)
R_HY = P("#a8a894", "#7c7e70", "#5a5c56", "#40423f", "#2b2c30", "#111216"); R_ER = P("#8c7c9c", "#63567a", "#463c5a", "#312a42", "#211c30", "#0c0a14"); R_AS = P("#e4ece4", "#b8c4c0", "#8c9a9c", "#66727c", "#48505e", "#1c222e"); R_ON = P("#ffe8f4", "#f0c0dc", "#cc94c0", "#9c6c9c", "#6c4c78", "#2c1c3c"); M_ON = P("#fff8ff", "#fcdcf0", "#e8b4dc", "#bc88bc", "#886494", "#38244c"); R_CY = P("#dce4ec", "#acb8c8", "#8090a8", "#5c6a84", "#424c66", "#181e30"); R_AG = P("#ffd8a0", "#ec9c60", "#c46c44", "#904838", "#5e3034", "#28141e"); M_AG = P("#ffe8a0", "#e8b860", "#c08c48", "#90643c", "#624438", "#2a1a20"); R_PI = P("#ffffff", "#e8e6f0", "#c4c0d4", "#9690b0", "#686288", "#2c2848")
for k, rc, rt in (("h", R_HY, V_TOX), ("e", R_ER, V_BREJO), ("d", R_AS, V_ALMA), ("o", R_ON, M_ON), ("c", R_CY, V_AGUA), ("g", R_AG, M_AG), ("p", R_PI, V_VERDE)):
    sd = 900 + ord(k); reg(f"kpil{k}0", pilar(78, [17, 21, 13, 16], sd, rc, rt), 3, 1); reg(f"kpil{k}1", pilar(100, [20, 26, 16, 22, 15, 18], sd + 2, rc, rt), 4, 1); reg(f"kpil{k}2", pilar(122, [19, 24, 15], sd + 4, rc, rt), 4, 2); reg(f"kped{k}0", pedrona(34, 13, sd + 6, rc, rt), 1, 1); reg(f"kped{k}1", pedrona(54, 22, sd + 8, rc, rt), 2, 1)
for i, k in enumerate((("#ffffff", "#c4ecdc", "#a8fff0"), ("#ff6c6c", "#b02c48", "#ffd0a0"), ("#d8ff70", "#8cc040", "#ffffff"))): reg(f"kflz{i}", florzinhas(960 + i, k), 1, 1, 4, 21, flat=1)
# ---------- mato alto com a cor da ilha
TO = P("#ffe4f4", "#f4a8d4", "#d070b0", "#98508c", "#643868", "#341c40"); TE = P("#ff9080", "#dc4450", "#9c2c48", "#682040", "#401834", "#1c0c1c"); TB = P("#e4f47c", "#a8cc48", "#6c9840", "#486c40", "#304c3c", "#162420")
for i in range(3): reg(f"kto{i}", tuft(i + 71, TO), 1, 1, 2, 27); reg(f"kte{i}", tuft(i + 81, TE), 1, 1, 2, 27); reg(f"ktb{i}", tuft(i + 91, TB), 1, 1, 2, 27)

# ---------- fortalezas da Equipe Balance (arte/balanca.cjs), uma por região
import subprocess as _sp, tempfile as _tf, shutil as _sh
_d = _tf.mkdtemp(); _sp.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "arte-mundo.cjs"), _d], check=True, env={**os.environ, "FOLHA": "k"})
for _n, _o in json.load(open(_d + "/lista.json")).items():
    _im = Image.frombytes("RGBA", (_o["w"], _o["h"]), open(f"{_d}/{_n}.rgba", "rb").read()); _bb = _im.getchannel("A").point(lambda v: 255 if v else 0).getbbox()
    S[_n] = dict(im=_im.crop(_bb), ax=_o["ax"] - _bb[0], ay=_o["ay"] - _bb[1], fw=_o["novo"][0], fd=_o["novo"][1], lk="v", lit=_o["lit"], **_o["ex"])
_sh.rmtree(_d)
