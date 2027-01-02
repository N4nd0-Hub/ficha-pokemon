#!/usr/bin/env python3
"""Poses da Aventura (agachar, escalar, saltar) e emotes dos treinadores, com os mesmos bonecos de build-trainer-sprites.py.
O desenho de cada um é separado em peças (perna, braço, corpo, cabelo, cabeça) e cada peça ganha movimento próprio,
num quadro maior (56 × 60, corpo em 12,10). Saída: assets/chalet/trainer-aventura.png, trainer-emotes.png e trainer-corrida.png"""
import importlib.util, math, os, sys
from PIL import Image
sp = importlib.util.spec_from_file_location("tr", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-trainer-sprites.py")); t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
Lay, SKIN = t.Lay, t.SKIN; CW, CH, OX, OY = 56, 60, 12, 10; N = 8; TAU = math.pi * 2
far = lambda r: [r[1], r[2], r[3], r[3], r[4]]
class Fig:
    """guarda cada camada com uma etiqueta, para mover depois"""
    def __init__(s): s.L = []; s.tag = "corpo"; s.cab = False; s.hl = set()
    def add(s, lay, line=True):
        px = {}
        if line:
            for (x, y) in lay.p:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + a, y + b) not in lay.p: px[(x + a, y + b)] = lay.line
        px.update(lay.p); tg = s.tag
        if tg == "corpo":
            if s.cab: tg = "topo"
            elif lay.line in s.hl: tg = "cabelo"
        s.L.append([tg, px, set(lay.p), lay.line]); return s
from collections.abc import MutableMapping
class Junta(MutableMapping):
    """a figura inteira vista como um dicionário só, mas que mexe nas camadas"""
    def __init__(s, F): s.F = F
    def __iter__(s): return iter({p: 1 for L in s.F.L for p in L[1]})
    def __len__(s): return sum(1 for _ in s)
    def __getitem__(s, p):
        for L in reversed(s.F.L):
            if p in L[1]: return L[1][p]
        raise KeyError(p)
    def __setitem__(s, p, c):
        L = next((L for L in reversed(s.F.L) if p in L[1]), s.F.L[-1]); L[1][p] = c; L[2].add(p)
    def __delitem__(s, p):
        for L in s.F.L: L[1].pop(p, None); L[2].discard(p)
Fig.g = property(lambda s: Junta(s))
ST = {}
def raiz(F):
    while not isinstance(F, Fig): F = F.F
    return F
def com(F, tag, fn):
    R = raiz(F); a = R.tag; R.tag = tag; fn(); R.tag = a
# ---- perna de lado: quadril, joelho, tornozelo por ângulo. 0 = contato na frente
COXA = [-60, -34, -2, 32, 48, 14, -46, -78]      # graus; negativo = para a frente (esquerda)
JOEL = [14, 34, 24, 10, 46, 112, 118, 62]        # dobra
PE   = [-18, 0, 0, 30, 66, 92, 60, 4]            # giro do pé
ALT  = [-2, 1, 1, -1, -4, -3, 1, 0]              # será sobrescrito por BOB
BOB  = [0, 2, 1, -2, 0, 2, 1, -2]                # corpo: amassa no apoio, sobe no voo
def gira(px, cx, cy, g):
    if abs(g) < 8: return dict(px)
    a = math.radians(g); c, s = math.cos(a), math.sin(a); out = {}; R = 9
    for y in range(-R, R + 1):
        for x in range(-R, R + 1):
            k = (round(cx + x * c + y * s), round(cy - x * s + y * c))
            if k in px: out[(round(cx) + x, round(cy) + y)] = px[k]
    return out
def legs_side(F, c, f):
    if "braco" in ST: com(F, "braco", lambda: braco_l(F, c, ST["k"] + 4, True))
    def go():
        for i, back in ((ST["k"] + 4, True), (ST["k"], False)):
            i %= N; co, jo, pe = ST['pose']['perna'][1 if back else 0] if ST.get('pose') else (COXA[i], JOEL[i], PE[i]); a = math.radians(co); b = a + math.radians(jo); hx_, hy = 15.5, 32.5; l1, l2 = 6, 6
            kn = (hx_ + math.sin(a) * l1, hy + math.cos(a) * l1); an = (kn[0] + math.sin(b) * l2, kn[1] + math.cos(b) * l2)
            P = far(c["pants"]) if back else c["pants"]; lo = far(c["lower"]) if back else c["lower"]
            F.add(Lay(P).limb([(hx_, hy), kn], 5, P).limb([kn, an], 4, P))
            if c["split"] < 42:
                u = max(0, min(1, (c["split"] - 32) / 10)); q = (hx_ + (kn[0] - hx_) * min(1, u * 2), hy + (kn[1] - hy) * min(1, u * 2)); L = Lay(lo)
                if u < .5: L.limb([q, kn], 4, lo)
                F.add(L.limb([kn if u < .5 else (kn[0] + (an[0] - kn[0]) * (u * 2 - 1), kn[1] + (an[1] - kn[1]) * (u * 2 - 1)), an], 4, lo))
            G = Fig(); sx, sy = round(an[0]) - 1, round(an[1]); G.add(t.shoe_side(sx, sy, far(c["shoe"]) if back else c["shoe"], c["sole"]))
            if c.get("boot"): c["boot"](G, sx, sy, "s")
            px = {}
            for _, p, _, _ in G.L: px.update(p)
            px = gira(px, an[0], an[1], pe); raiz(F).L.append(["perna", px, set(px), (0, 0, 0)])
    com(F, "perna", go)
def membro(F, c, pts, r, long, dark=False, w=4):
    s = SKIN[c.get("hand", c["skin"])]; s = far(s) if dark else s; r = far(r) if dark else r; e, q = pts[-1], pts[-2]
    F.add(Lay(s).limb(pts + [(e[0] + (e[0] - q[0]) * .3, e[1] + (e[1] - q[1]) * .3)], w, s))
    if long: F.add(Lay(r).limb(pts if long >= 8 else [pts[0], ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)], w, r))
def braco_l(F, c, k, dark=False):
    r, long, dy = ST["braco"]; u = math.cos(k * TAU / 8); a = math.radians(8 + 62 * u); b = a - math.radians(98 - 14 * u); y = 25 + dy
    if ST.get('pose'): a, b = (math.radians(v) for v in ST['pose']['braco'][1 if dark else 0])
    el = (16 + 5 * math.sin(a), y + 5 * math.cos(a)); membro(F, c, [(16, y), el, (el[0] + 4.6 * math.sin(b), el[1] + 4.6 * math.cos(b))], r, long, dark)
def arm_side(F, c, dy, f, r=None, long=8):
    ST["braco"] = (r or c["sleeve"], long, dy); com(F, "braco", lambda: braco_l(F, c, ST["k"]))
# ---- de frente e de costas
def legs_front(F, c, f):
    k = ST["k"]; cost = ST["d"] == "u"
    if ST.get("fr"): return com(F, "perna", lambda: pernas_fr(F, c, cost))
    def go():
        L2 = []
        for i, x in ((0, 11), (1, 17)):
            q = (k + 4 * i) % N; fr = -math.sin(math.radians(COXA[q])) ; up = [0, 0, 0, 1, 4, 8, 9, 5][q]; L2.append((i, x, q, fr, up))
        for i, x, q, fr, up in sorted(L2, key=lambda a: a[3] if not cost else -a[3]):
            e = 1 if i == 0 else -1; tras = q in (3, 4, 5); sob = up > 3; x += e * (1 if q in (1, 2, 3) else 0) - (e if q in (6, 7) else 0)
            P = far(c["pants"]) if (tras and not cost) else c["pants"]; lo = far(c["lower"]) if (tras and not cost) else c["lower"]; bot = 42 - up
            if q in (6, 7) and not cost:   # joelho alto, vindo para a câmera: coxa curta e clara, canela por baixo
                L = Lay(P).box(x - 1, 33, x + 4, min(37, bot), P, base=True); F.add(L); B_ = Lay(lo if c["split"] < 40 else P).box(x, 37, x + 3, max(38, bot), lo if c["split"] < 40 else P, base=False); F.add(B_)
                F.add(t.shoe_front(x, max(39, bot), c["shoe"], c["sole"])); by = max(39, bot)
            else:
                L = Lay(P).box(x, 32, x + 3, bot, P, base=False)
                if c["split"] < 42: L.box(x, min(c["split"], bot), x + 3, bot, lo, base=False)
                F.add(L); by = bot
                if sob and cost:   # de costas: a sola aparece
                    so = t.hx(c["sole"]) if isinstance(c["sole"], str) else c["sole"]; dk = tuple(int(v * .72) for v in so)
                    S = Lay(c["shoe"]).spans(by - 1, [(x, x + 3), (x - 1, x + 4), (x - 1, x + 4), (x - 1, x + 4), (x, x + 3)], c["shoe"]).flat(x, by, x + 3, by + 2, so).flat(x, by + 1, x + 3, by + 1, dk); F.add(S); continue
                F.add(t.shoe_front(x, by, far(c["shoe"]) if tras and not cost else c["shoe"], c["sole"]))
            if c.get("boot"): c["boot"](F, x, by, "f")
    com(F, "perna", go)
def arms_front(F, c, dy, f, r=None, hand=True, long=8):
    r = r or c["sleeve"]; y = 25 + dy; u = math.cos(ST["k"] * TAU / 8); cost = ST["d"] == "u"
    if ST.get("fr"): return com(F, "braco", lambda: bracos_fr(F, c, y, r, long))
    if cost: u = -u
    def go():
        for sx, m, s in ((8, -1, u), (23.5, 1, -u)):   # s > 0: braço para trás
            if s >= 0: pts = [(sx, y), (sx + m * (2.6 + 1.2 * s), y + 4 - s), (sx + m * (1.6 + .6 * s), y + 7 + .6 * s)]; raiz(F).tag = "braco"
            else: pts = [(sx, y), (sx + m * 2.2, y + 4.4), (sx + m * (1 + 4.4 * s), y + 4 + 3.4 * s)]; raiz(F).tag = "braco" if cost else "punho"
            membro(F, c, pts, r, long)
    com(F, "braco", go)
# pose de frente ou de costas: pernas [(abre, sobe)], braços [(cotovelo x, y, mão x, y, camada)], corpo que abaixa, balança e vira
FR0 = dict(pernas=[(0, 0), (0, 0)], bracos=[(.6, 4, .4, 8.4, "braco")] * 2, baixo=0, rol=0, vel=0, cab=(0, 0), dx=0, sobe=0, pisca=False)
def pernas_fr(F, c, cost):
    f = ST["fr"]
    for i, x in sorted(((0, 11), (1, 17)), key=lambda a: -f["pernas"][a[0]][1]):
        ab, up = f["pernas"][i]; up = round(up); e = -1 if i == 0 else 1; X = round(x + e * ab); bot = 42 - up; top = 32 + min(7, f["baixo"]); P = c["pants"]; lo = c["lower"]
        q = x if abs(ab) < 2 else round(x + e * ab * .5)
        L = Lay(P).box(q, min(top, bot), q + 3, max(min(38, bot), min(top, bot)), P, base=False).box(X, min(37, bot), X + 3, bot, P, base=False)
        if c["split"] < 42: L.box(X, min(max(c["split"], top), bot), X + 3, bot, lo, base=False)
        F.add(L); F.add(t.shoe_front(X, bot, c["shoe"], c["sole"]))
        if c.get("boot"): c["boot"](F, X, bot, "f")
def bracos_fr(F, c, y, r, long):
    for i, (sx, m) in enumerate(((8, -1), (23.5, 1))):
        a, b, p, q, cam = ST["fr"]["bracos"][i]; raiz(F).tag = cam; membro(F, c, [(sx, y), (sx + m * a, y + b), (sx + m * p, y + q)], r, long)
def cab(g):
    def w(F, *a, **k): R = raiz(F); R.cab = True; R.tag = "rosto"; g(F, *a, **k); R.tag = "corpo"
    return w
O = {k: getattr(t, k) for k in ("legs_front", "legs_side", "arms_front", "arm_side", "head_front", "head_side", "Fig")}
def liga(v):
    n = dict(legs_front=legs_front, legs_side=legs_side, arms_front=arms_front, arm_side=arm_side, head_front=cab(O["head_front"]), head_side=cab(O["head_side"]), Fig=Fig) if v else O
    for k, x in n.items(): setattr(t, k, x)
def mover(px, f):
    """move ponto a ponto e tapa os vãos que a dobra abre"""
    out = {}
    for (x, y), c in px.items():
        a, b = f(x, y); out[(round(a), round(b))] = c
    if len(out) > 6:
        xs = [p[0] for p in out]; ys = [p[1] for p in out]
        for y in range(min(ys), max(ys) + 1):
            for x in range(min(xs), max(xs) + 1):
                if (x, y) not in out:
                    v = [(out.get((x, y - 1)), out.get((x, y + 1))), (out.get((x - 1, y)), out.get((x + 1, y)))]
                    for p, q in v:
                        if p and q: out[(x, y)] = q; break
    return out
# movimentos de um ou dois quadros, de lado: pernas (coxa, joelho, pé) e braços (ombro, antebraço) do lado de cá e do de lá
POSE = {
  # agachado, de lado: quatro passos curtos
  'aga0': dict(perna=[(-72, 96, 0), (-20, 84, 6)], braco=[(-20, -74), (22, -30)], lean=.30, bob=5, vel=-.2),
  'aga1': dict(perna=[(-46, 88, 0), (-52, 104, 0)], braco=[(-4, -60), (4, -52)], lean=.30, bob=4, vel=.1),
  'aga2': dict(perna=[(-20, 84, 6), (-72, 96, 0)], braco=[(22, -30), (-20, -74)], lean=.30, bob=5, vel=-.2),
  'aga3': dict(perna=[(-52, 104, 0), (-46, 88, 0)], braco=[(4, -52), (-4, -60)], lean=.30, bob=4, vel=.1),
  # arrancada e freada, de lado
  'parte1': dict(perna=[(-62, 70, 0), (24, 34, 24)], braco=[(58, -28), (-52, -120)], lean=.26, bob=3, vel=-.2),
  'parte2': dict(perna=[(44, 14, 44), (-84, 82, -6)], braco=[(-66, -150), (64, -30)], lean=.34, bob=0, vel=.8),
  'freia1': dict(perna=[(-64, 8, -24), (-18, 62, 4)], braco=[(-64, -84), (74, 40)], lean=-.16, bob=2, vel=-1.5),
  'freia2': dict(perna=[(-50, 16, -14), (-4, 50, 6)], braco=[(-34, -76), (44, 4)], lean=-.07, bob=3, vel=-1.9),
  'pulo1': dict(perna=[(-62, 104, 0), (-48, 100, 0)], braco=[(56, 20), (48, 10)], lean=.2, bob=5, vel=1.0),
  'pulo2': dict(perna=[(22, 12, 50), (-74, 96, 20)], braco=[(-120, -160), (-96, -140)], lean=.08, bob=-7, vel=-1.2),
  'pulo3': dict(perna=[(-46, 52, 6), (-10, 64, 34)], braco=[(-86, -104), (84, 60)], lean=.02, bob=-5, vel=2.0),
  'pulo4': dict(perna=[(-58, 96, 0), (-30, 84, 4)], braco=[(-30, -70), (36, -10)], lean=.16, bob=4, vel=1.5)}
def posfeito(F, fn):
    """retoques que trabalham na figura pronta: aplica e devolve cada ponto à camada de onde ele veio"""
    class Z: pass
    z = Z(); z.g = {}; de = {}
    for i, (_, px, _, _) in enumerate(F.L):
        for p, q in px.items(): z.g[p] = q; de[p] = i
    a = dict(z.g); fn(z)
    for p, q in z.g.items():
        if a.get(p) != q: L = F.L[de.get(p, -1)]; L[1][p] = q; L[2].add(p)
def quadro(cid, d, k=0, pose=None, fr=None):
    liga(True); c = t.CH[cid]; base = cid.split(":")[0]; ST.clear(); fr = {**FR0, **fr} if fr else None; ST.update(k=k, d=d, pose=POSE.get(pose), fr=fr)
    for _ in range(2):
        F = t.Fig(); F.hl = {t.hx(h) for h in t.HAIR.get(base, [])}; c["fn"](F, d, 0, c, 0, bool((fr or {}).get("pisca")))
    if c.get("post"): posfeito(F, c["post"])
    liga(False); im = {}; w = k * TAU / 4; bob = BOB[k]; lado = d == "l"
    i0 = next((i for i, q in enumerate(F.L) if q[0] in ('rosto', 'topo')), len(F.L)); A = F.L[:i0]; F.L = [q for q in A if q[0] not in ('punho', 'alto')] + [q for q in A if q[0] == 'punho'] + F.L[i0:] + [q for q in A if q[0] == 'alto']
    vel = math.sin(w - .9); inc = .17
    if ST.get('pose'): bob, vel, inc = ST['pose']['bob'], ST['pose']['vel'], ST['pose']['lean']
    if fr: bob, vel = fr['baixo'] - fr['sobe'], fr['vel']
    # atraso: cabelo e pano sobem quando o corpo desce
    rol = fr['rol'] if fr else math.sin(k * TAU / 8 + .5)   # o tronco gira para um lado e para o outro
    for tg, px, _, line in F.L:
        ehc = line in F.hl
        if lado:
            lean = lambda y: -max(0, 34 - y) * inc; cb = round(lean(18) - .6 * (1 if inc > 0 else -1))
            if tg == "perna": f = lambda x, y: (x, y + (bob * .55 if bob > -4 else bob))
            elif tg in ("braco", "corpo"):
                def f(x, y):
                    q = max(0, y - 30) * (1 if x > 15 else 0) if tg == "corpo" else 0
                    return x + lean(y) + q * (.55 + .2 * vel), y + bob - q * (.22 + .22 * vel) * max(0, (x - 15)) / 6
            else:
                def f(x, y):
                    u = max(0, x - 16) / 9 if (tg in ("topo", "cabelo")) else 0; z = max(0, y - 13) / 10 if u else 0
                    if not u: return x + cb, y + bob
                    return x + cb + u * (1.2 + .5 * vel) * (1 + z * 1.6), y + bob - u * (1.0 + 1.5 * vel) * (.7 + z * 1.5)
        else:
            s = 1 if d == "d" else -1
            if tg == "perna": f = (lambda x, y: (x + fr['dx'] * .5, y - fr['sobe'])) if fr else (lambda x, y: (x, y + bob * .4))
            elif tg in ("corpo", "braco", "punho", "alto"):
                def f(x, y):
                    q = max(0, y - 31) if tg == "corpo" else 0; lx = (x - 15.5) / 8
                    if fr: return x + fr['dx'] + s * rol * (34 - y) * .07 + q * max(-1, min(1, lx)) * .2 * vel, y + bob + s * rol * (x - 15.5) * .10 - min(q, 5) * min(1, abs(lx)) * .17 * max(0, vel)
                    return x + s * rol * (34 - y) * .05 + q * max(-1, min(1, lx)) * (.2 + .18 * vel), y + bob + s * rol * (x - 15.5) * .09 * (1 if y < 30 else .4) - min(q, 5) * min(1, abs(lx)) * .17 * (1 + vel)
            else:
                def f(x, y):
                    u = abs(x - 15.5) / 10; z = max(0, y - 15) / 9 if (tg in ("topo", "cabelo")) else 0; lx = 1 if x > 15.5 else -1
                    if fr: return x + fr['dx'] + fr['cab'][0] + s * rol * 1.4 + lx * z * u * vel, y + bob + fr['cab'][1] - z * 1.5 * max(-.6, vel) * (.35 + u)
                    return x + s * rol * 1.1 + lx * z * u * (1.0 + 1.1 * vel) - s * rol * z * .8, y + bob + (1 if d == "d" else .4) - z * (.5 + 1.5 * vel) * (.35 + u)
        for p, col in mover(px, f).items(): im[p] = col
    xs = [p[0] for p in im]; ys = [p[1] for p in im]
    for y in range(min(ys), max(ys) + 1):
        for x in range(min(xs), max(xs) + 1):
            if (x, y) not in im and all((x + a, y + b) in im for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) : im[(x, y)] = im[(x, y + 1)]
    I = Image.new("RGBA", (CW, CH))
    for (x, y), col in im.items():
        x += OX; y += OY
        if 0 <= x < CW and 0 <= y < CH: I.putpixel((x, y), tuple(col) + (255,))
    return I
B = lambda a, b, p, q, cam="braco": (a, b, p, q, cam)
QUA, MAO = B(3, 4, .4, 8), B(2.6, 4.6, -3.4, 7.4, "punho")   # mão na cintura, mão na barriga
def aga(k, cost=False):
    u = (0, 1, 0, -1)[k]; cam = "braco" if cost else "punho"
    return dict(pernas=[(1.6, 2 if u > 0 else 0), (1.6, 2 if u < 0 else 0)], baixo=6 if u == 0 else 5, rol=.5 * u, vel=-.2, bracos=[B(2.4, 4, -.4, 7 + u, cam), B(2.4, 4, -.4, 7 - u, cam)])
def esc(k):   # agarrado na pedra, de costas: braço e perna contrários sobem juntos
    u = (1, .2, -1, -.2)[k]; a, b = (-9 - 3 * u, -9 + 3 * u)
    return dict(pernas=[(1.5, 4 - 3 * u), (1.5, 4 + 3 * u)], rol=.55 * u, bracos=[B(3, (a + 1) / 2 + 1, 1.4, a), B(3, (b + 1) / 2 + 1, 1.4, b)], cab=(0, -1))
def pul(k, cost=False):
    return [dict(baixo=6, pernas=[(1.5, 0), (1.5, 0)], bracos=[B(3, 3, 4, 7)] * 2, vel=.6), dict(sobe=5, pernas=[(1, 5), (.5, 0)], bracos=[B(3.4, -2, 4, -8)] * 2, vel=-1), dict(baixo=5, pernas=[(2, 0), (2, 0)], bracos=[B(4, 1, 7, 4)] * 2, vel=1.4)][k]
CIMA, CIMA2 = B(3, -7, 2.4, -17, "alto"), B(4.6, -6, 4.4, -15.6, "alto")
EMOTES = {
  "risada": [dict(bracos=[MAO, MAO], baixo=b, rol=q, cab=(0, h), pisca=True, pernas=[(.6, 0), (.6, 0)]) for b, q, h in ((1, .5, 0), (0, .2, -1), (1, -.5, 0), (0, -.2, -1))],
  "raiva": [dict(bracos=[B(3, 3.4, 2.2, 7.6), B(3, 3.4, 2.2, 7.6)], baixo=b, pernas=p, cab=(h, 1), rol=h * .6) for b, p, h in ((0, [(.8, 5), (.8, 0)], 1), (2, [(.8, 0), (.8, 0)], 0), (0, [(.8, 0), (.8, 5)], -1), (2, [(.8, 0), (.8, 0)], 0))],
  "medo": [dict(bracos=[B(1.4, 4, -4.4, 1.6, "punho"), B(1.4, 4, -4.4, 3, "punho")], baixo=4, dx=q, pernas=[(-.6, 0), (-.6, 0)], cab=(0, 1), pisca=True) for q in (-1, 0, 1, 0)],
  "vitoria": [dict(baixo=5, pernas=[(1.4, 0), (1.4, 0)], bracos=[MAO, QUA], vel=.6), dict(sobe=5, pernas=[(1, 4), (.5, 0)], bracos=[CIMA, QUA], vel=-1), dict(sobe=8, pernas=[(1, 6), (.5, 1)], bracos=[CIMA, QUA], vel=-.3), dict(sobe=4, pernas=[(1, 3), (.5, 0)], bracos=[CIMA, QUA], vel=1.4), dict(baixo=3, pernas=[(1.6, 0), (1.6, 0)], bracos=[CIMA, QUA], vel=1), dict(pernas=[(1.6, 0), (1.6, 0)], bracos=[CIMA, QUA])],
  "reverencia": [dict(bracos=[MAO, B(2, 4, 1, 8)], cab=(0, h), baixo=b, pisca=h > 2, pernas=[(0, 0), (.6, 0)]) for h, b in ((1, 0), (4, 1), (7, 2), (4, 1))],
  "polichinelo": [dict(baixo=2, bracos=[QUA, QUA]), dict(sobe=4, pernas=[(2, 1), (2, 1)], bracos=[B(5, 0, 8.4, -2)] * 2, vel=-.8), dict(sobe=2, pernas=[(4, 0), (4, 0)], bracos=[CIMA2, CIMA2], vel=.4), dict(sobe=4, pernas=[(2, 1), (2, 1)], bracos=[B(5, 0, 8.4, -2)] * 2, vel=1)],
  "vergonha": [dict(bracos=[B(1.6, 1.6, -3.6, -4.4 + q, "alto")] * 2, cab=(0, 2), baixo=1, rol=q * .5, pernas=[(-.5, 0), (-.5, 0)]) for q in (0, 1)],
  "balanco": [dict(rol=1.5 * a, dx=-a * 1.4, baixo=b, pernas=[(1, 2 if a > .5 else 0), (1, 2 if a < -.5 else 0)], vel=.8 * b - .4, bracos=[CIMA2 if a > 0 else B(4, 2, 5, 6), CIMA2 if a < 0 else B(4, 2, 5, 6)]) for a, b in ((1, 0), (.6, 2), (1, 0), (.3, 2), (-1, 0), (-.6, 2), (-1, 0), (-.3, 2))],
  "joelho": [dict(baixo=b, pernas=[(1, 0), (0, 0)], bracos=[B(2, 3.6, -2.4, 6.4, "punho"), B(2, 4, .6, 8)], cab=(0, h)) for b, h in ((3, 1), (7, 2), (7, 1))],
  "vem": [dict(bracos=[QUA, B(3, 2.4, p, q, "punho")], pernas=[(1, 0), (1, 0)], rol=.5, cab=(-1, 0)) for p, q in ((3, -3), (1, -2), (3, -3), (0, -1))],
  "coracao": [dict(bracos=[B(6, -8, -4.6, q - 6, "alto")] * 2, sobe=b, pisca=True, rol=e) for q, b, e in ((-14, 0, 0), (-15, 1, .4), (-14, 0, -.4))],
  "cansado": [dict(bracos=[B(2, 5, -.4, 10.4, "punho")] * 2, baixo=b, cab=(0, h), pernas=[(1.2, 0), (1.2, 0)], pisca=True) for b, h in ((3, 3), (3, 4), (4, 5), (3, 4))],
  "susto": [dict(sobe=6, bracos=[B(4, -2, 8.4, -11, "alto")] * 2, pernas=[(2, 2), (2, 0)], vel=-1.4, cab=(0, -1)), dict(bracos=[B(4, -2, 8.4, -10, "alto")] * 2, pernas=[(2, 0), (2, 0)], baixo=1, vel=1)],
  "sentido": [dict(bracos=[B(.4, 4, 0, 8.4), B(4.4, -1, -.6, -6.6 + q, "alto")]) for q in (0, .6)]}
AVENT = [("d", "a", k) for k in range(4)] + [("l", "a", k) for k in range(4)] + [("u", "a", k) for k in range(4)] + [("u", "e", k) for k in range(4)] + [("d", "p", k) for k in range(3)] + [("l", "p", k) for k in range(4)] + [("u", "p", k) for k in range(3)]
def avent(cid, d, q, k):
    if d == "l": return quadro(cid, "l", 0, ("aga%d" if q == "a" else "pulo%d") % (k if q == "a" else k + 1))
    return quadro(cid, d, 0, None, esc(k) if q == "e" else (aga if q == "a" else pul)(k, *([d == "u"])))
# corrida: 8 quadros por direção (baixo, lado, cima), depois arrancada (baixo, lado ×2, cima) e freada (idem)
PARTE, FREIA = dict(baixo=4, pernas=[(.6, 4), (.8, 0)], bracos=[B(3, 3, 1, 5), B(3, 2, 4, 7)], rol=.6, vel=.3), dict(baixo=4, pernas=[(2.4, 0), (2.4, 0)], bracos=[B(4.4, 0, 8, 1)] * 2, vel=-1.2, cab=(0, -1))
COR = [(d, "c", k) for d in "dlu" for k in range(8)] + [("d", "parte", 0), ("l", "parte", 1), ("l", "parte", 2), ("u", "parte", 0), ("d", "freia", 0), ("l", "freia", 1), ("l", "freia", 2), ("u", "freia", 0)]
def corre(cid, d, q, k):
    if q == "c": return quadro(cid, d, k)
    return quadro(cid, "l", 0, q + str(k)) if d == "l" else quadro(cid, d, 0, None, PARTE if q == "parte" else FREIA)
if __name__ == "__main__":
    EQ = [(n, i) for n in EMOTES for i in range(len(EMOTES[n]))]
    if len(sys.argv) > 2:   # prévia: nomes, modo (av | em), arquivo
        L = sys.argv[1].split(","); C = {"av": AVENT, "co": COR}.get(sys.argv[2], EQ); por = 14; lin = -(-len(C) // por); P = Image.new("RGBA", (CW * por, CH * lin * len(L)), (112, 150, 96, 255))
        for r, cid in enumerate(L):
            for j, q in enumerate(C): P.alpha_composite(avent(cid, *q) if sys.argv[2] == "av" else corre(cid, *q) if sys.argv[2] == "co" else quadro(cid, "d", 0, None, EMOTES[q[0]][q[1]]), ((j % por) * CW, (r * lin + j // por) * CH))
        P.convert("RGB").resize((P.width * 2, P.height * 2), 0).save(sys.argv[3]); sys.exit()
    a = Image.new("RGBA", (CW * len(AVENT), CH * len(t.ORDER))); e = Image.new("RGBA", (CW * len(EQ), CH * len(t.ORDER)))
    c = Image.new("RGBA", (CW * len(COR), CH * len(t.ORDER)))
    for r, cid in enumerate(t.ORDER):
        for j, q in enumerate(COR): c.paste(corre(cid, *q), (j * CW, r * CH))
        for j, q in enumerate(AVENT): a.paste(avent(cid, *q), (j * CW, r * CH))
        for j, (n, i) in enumerate(EQ): e.paste(quadro(cid, "d", 0, None, EMOTES[n][i]), (j * CW, r * CH))
    a.save("assets/chalet/trainer-aventura.png"); e.save("assets/chalet/trainer-emotes.png"); c.save("assets/chalet/trainer-corrida.png"); print({n: len(v) for n, v in EMOTES.items()}, a.size, e.size)
