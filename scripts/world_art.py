"""Ferramentas de desenho do mundo: telas RGBA, texturas em perspectiva, casas em
projeção oblíqua (frente + lado direito + telhado), torres, árvores e pedras."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def P(*c): return [hx(x) if isinstance(x, str) else x for x in c]
def dk(c, k): c = hx(c) if isinstance(c, str) else c; return tuple(int(max(0, min(255, v * k))) for v in c)
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def noise(h, w, s, seed, ay=1.):
    r = np.random.default_rng(seed); g = r.random((int(h / (s * ay)) + 5, int(w / s) + 5)); yy, xx = np.mgrid[0:h, 0:w]
    return nd.map_coordinates(g, [yy / (s * ay) + 1, xx / s + 1], order=1)
# ---- paletas (claro → escuro; a última é o contorno)
STONE = P("#f2e2c0", "#dcc69c", "#bfa47c", "#97805f", "#6d5a47", "#43352f")
FSTONE = P("#a4b0ca", "#8592af", "#687594", "#4e5a78", "#373f5a", "#1e2338")
CSTONE = P("#8c9cc4", "#6a7aa4", "#4f5d86", "#394468", "#272f4c", "#141829")
PLAST = P("#fff6e2", "#f3e2c2", "#dcc49c", "#b99c78", "#8c7058", "#4a3830")
COLD = P("#a9afc4", "#8c93ab", "#6f768f", "#545b74", "#3c4259", "#20243a")
WOOD = P("#d9a468", "#b98048", "#946038", "#6e452b", "#4c2f22", "#2c1b18")
DWOOD = P("#8d7f88", "#6f626e", "#544a57", "#3d3543", "#2a2431", "#171320")
RED = P("#f5876a", "#e05c48", "#bd4038", "#922c32", "#66202c", "#38131e")
TEAL = P("#86ecd4", "#4fcab8", "#2f9f98", "#22757c", "#1a515e", "#0f2f3a")
BLUE = P("#8cc0f4", "#5a94de", "#3f70bc", "#2f5294", "#233a6c", "#141f40")
OCHRE = P("#ffd884", "#ecb04e", "#c98634", "#99602a", "#6c4224", "#3a2318")
SLATE = P("#8d99bd", "#6b769c", "#50597e", "#3a4162", "#292e49", "#151829")
SNOW = P("#ffffff", "#e6effa", "#c4d5ec", "#94afd4", "#6584b2", "#33446e")
ICE = P("#ffffff", "#cdf2fd", "#8fd8f4", "#52a6dc", "#3270b0", "#1b3a6c")
GLOW = P("#f4ffff", "#a8f4ff", "#54d0f4", "#2c8cc4", "#1a4c80", "#0c2040")
LEAF = P("#c2e87a", "#8ecb58", "#5da546", "#3a7f3f", "#26593a", "#16342a")
PINE = P("#8fcf72", "#5ba65a", "#3b804c", "#285f42", "#1b4436", "#0f2824")
FPINE = P("#8fa9b8", "#66859a", "#48667f", "#334c66", "#24364e", "#131d30")
IRON = P("#a0a8bc", "#747c94", "#535a72", "#3b4058", "#282b40", "#14162a")
GOLD = P("#fff6b8", "#ffd95a", "#eda92e", "#b8741e", "#7c4a1a", "#3c220e")

class C:
    """tela RGBA pequena; (0,0) em cima à esquerda"""
    def __init__(s, w, h): s.w, s.h = int(w), int(h); s.a = np.zeros((s.h, s.w, 4), np.uint8); s.yy, s.xx = np.mgrid[0:s.h, 0:s.w]
    def put(s, m, c, al=255):
        c = hx(c) if isinstance(c, str) else c; s.a[m] = (*c, al); return s
    def box(s, x0, y0, x1, y1, c, al=255):
        x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]; s.a[max(0, y0):max(0, y1 + 1), max(0, x0):max(0, x1 + 1)] = (*(hx(c) if isinstance(c, str) else c), al); return s
    def dot(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = (*(hx(c) if isinstance(c, str) else c), 255)
        return s
    def mask(s, pts):
        im = Image.new("L", (s.w, s.h)); ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pts], fill=1, outline=1); return np.array(im) > 0
    def poly(s, pts, c): return s.put(s.mask(pts), c)
    def line(s, x0, y0, x1, y1, c, w=1):
        im = Image.new("L", (s.w, s.h)); ImageDraw.Draw(im).line([(round(x0), round(y0)), (round(x1), round(y1))], fill=1, width=w); return s.put(np.array(im) > 0, c)
    def idx(s, m, l, r):
        """pinta a máscara com índices l (array) da rampa r"""
        l = np.clip(np.broadcast_to(l, (s.h, s.w)).astype(int), 0, len(r) - 1); s.a[m, :3] = np.array(r)[l[m]]; s.a[m, 3] = 255; return s
    def ell(s, cx, cy, rx, ry, r, tex=0, seed=1):
        """bola sombreada (luz em cima à esquerda)"""
        u, v = (s.xx - cx) / rx, (s.yy - cy) / ry; d = u * u + v * v; m = d < 1
        z = np.sqrt(np.clip(1 - d, 0, 1)); l = (-u * .55 - v * .65 + z * .55)
        if tex: l = l + (noise(s.h, s.w, 3, seed) - .5) * tex
        l = l + BAY[s.yy % 4, s.xx % 4] * .10; return s.idx(m, np.digitize(-l, [-.80, -.42, .02, .42]), r)
    def quad(s, o, a, b, fn, r, clip=None):
        """paralelogramo o + u·a + v·b; fn(u px, v px, U 0–1, V 0–1) devolve índices da rampa"""
        ax, ay = a; bx, by = b; det = ax * by - ay * bx
        if abs(det) < 1e-6: return s
        px, py = s.xx - o[0], s.yy - o[1]; U = (px * by - py * bx) / det; V = (ax * py - ay * px) / det
        m = (U >= -1e-6) & (U <= 1 + 1e-6) & (V >= -1e-6) & (V <= 1 + 1e-6)
        if clip is not None: m &= clip
        return s.idx(m, fn(U * math.hypot(ax, ay), V * math.hypot(bx, by), U, V), r)
    def ring(s, c, inner=False):
        """contorno de 1 px em volta do que já foi desenhado"""
        m = s.a[..., 3] > 0; e = nd.binary_dilation(m) & ~m
        return s.put(e, c)
    def over(s, o, x=0, y=0):
        x, y = int(x), int(y); im = Image.fromarray(s.a); im.alpha_composite(Image.fromarray(o.a), (max(0, x), max(0, y)), (max(0, -x), max(0, -y))); s.a = np.array(im); return s
    def under(s, o):
        im = Image.fromarray(o.a); im.alpha_composite(Image.fromarray(s.a)); s.a = np.array(im); return s
    def flip(s): s.a = s.a[:, ::-1].copy(); return s
    def bake(s, dark="#1c1a2c", rows=None): return s
    def shadow(s, pts, al=70, c="#141428"):
        q = C(s.w, s.h); q.put(q.mask(pts), c, al); return s.under(q)
    def eshadow(s, cx, cy, rx, ry, al=70, c="#141428"):
        q = C(s.w, s.h); q.put(((q.xx - cx) / rx) ** 2 + ((q.yy - cy) / ry) ** 2 < 1, c, al); return s.under(q)
    def snowcap(s, amt=.35, seed=1, r=SNOW, depth=5):
        """neve onde a silhueta olha para cima"""
        m = s.a[..., 3] > 200; n = noise(s.h, s.w, 5, seed); top = np.zeros_like(m)
        for d in range(1, depth + 1): top |= m & ~np.roll(m, d, 0) & (n > 1 - amt - .5 * (depth - d) / depth)
        s.idx(top, np.where(np.roll(m, 1, 0), 1, 0), r); return s

# ---- texturas (índices)
def shingle(rh=6, tw=7, seed=3, wav=0):
    def f(u, v, U, V):
        r = np.floor(v / rh).astype(int); q = (u + (r % 2) * tw / 2) / tw; c = np.floor(q).astype(int); fr = (q - c) * tw; ly = v - r * rh
        rnd = ((c * 73856093) ^ (r * 19349663) ^ seed * 83492791) % 97 / 97
        l = np.where(rnd > .8, 1, np.where(rnd < .16, 3, 2)); l = np.where(ly < 1, 1, l); l = np.where((ly >= rh - 1.05), 4, l); l = np.where((fr < 1) & (ly < rh - 1), 3, l)
        l = np.where((V < .06), l - 1, l); return l
    return f
def planks(pw=6, horiz=False, seed=2):
    def f(u, v, U, V):
        a, b = (v, u) if horiz else (u, v); r = np.floor(a / pw).astype(int); fr = a - r * pw; rnd = ((r * 73856093) ^ seed * 83492791) % 97 / 97
        l = np.where(rnd > .7, 1, np.where(rnd < .25, 3, 2)); l = np.where(fr < 1, 1, l); l = np.where(fr >= pw - 1, 4, l); g = np.sin(b * .4 + rnd * 40) + np.sin(b * .13 + rnd * 9); return np.where(g > 1.55, l + 1, l)
    return f
def blocks(bw=12, bh=7, seed=5, base=1, worn=.0):
    def f(u, v, U, V):
        r = np.floor(v / bh).astype(int); q = (u + (r % 2) * bw / 2) / bw; c = np.floor(q).astype(int); fr = (q - c) * bw; ly = v - r * bh
        rnd = ((c * 73856093) ^ (r * 19349663) ^ seed * 83492791) % 97 / 97
        l = np.where(rnd > .82, base - 1, np.where(rnd < .2, base + 1, base)); l = np.where((fr < 1) | (ly < 1), base + 2, l); l = np.where((fr >= 1) & (fr < 2) & (ly >= 1) | (ly >= 1) & (ly < 2) & (fr >= 1), np.maximum(l - 1, 0), l); return l
    return f
def plaster(seed=4, base=1):
    def f(u, v, U, V):
        n = noise(u.shape[0], u.shape[1], 7, seed); return np.where(n > .74, base + 1, np.where(n < .16, max(0, base - 1), base))
    return f

KX, KY = .30, .34   # profundidade: direita e para cima
class House:
    """casa em projeção oblíqua. W largura, D profundidade, H parede, R altura do telhado; coordenada x,z,d → tela"""
    def __init__(s, cw, ch, x0, base): s.c = C(cw, ch); s.x0, s.b = x0, base; s.top = []
    def p(s, x, z, d=0): return (s.x0 + x + d * KX, s.b - z - d * KY)
    def vol(s, x, W, D, H, R, wall, roof, wt="plaster", kind="side", d0=0, z0=0, found=6, fr=STONE, snow=0, ov=4, timber=None, rtex=None, seed=1, edge=None):
        """kind side: cumeeira paralela à frente · gable: empena virada para a frente · flat: terraço"""
        c, p = s.c, lambda X, Z, d: s.p(x + X, Z + z0, d + d0); tx = {"plaster": plaster(seed), "stone": blocks(12, 7, seed), "wood": planks(6, True, seed), "log": planks(5, True, seed)}[wt]
        sub = lambda a, b: (a[0] - b[0], a[1] - b[1]); q = lambda o, a, b, f, r, cl=None: c.quad(o, sub(a, o), sub(b, o), f, r, cl); add = lambda f, n: (lambda *A: f(*A) + n); rt = rtex or shingle(6, 7, seed); edge = edge or wall[5]
        # lado direito (25% mais escuro) e frente
        q(p(W, H, 0), p(W, H, D), p(W, 0, 0), add(tx, 1), [dk(k, .80) for k in wall]); q(p(0, H, 0), p(W, H, 0), p(0, 0, 0), tx, wall)
        if kind == "side":
            g = c.mask([p(W, H, 0), p(W, H + R, D / 2), p(W, H, D)]); c.idx(g, 2, [dk(k, .80) for k in wall])
        if kind == "gable":
            g = c.mask([p(0, H, 0), p(W / 2, H + R, 0), p(W, H, 0)]); u = c.xx - p(0, 0, 0)[0]; v = c.yy - p(0, H, 0)[1] + 70; c.idx(g, tx(u, v, u, v), wall)
        if found:
            q(p(0, found, 0), p(W, found, 0), p(0, 0, 0), blocks(9, 6, seed + 3, 1), fr); q(p(W, found, 0), p(W, found, D), p(W, 0, 0), blocks(9, 6, seed + 3, 2), [dk(k, .8) for k in fr]); c.line(*p(0, found + 1, 0), *p(W, found + 1, 0), fr[4])
        if timber:   # vigas aparentes
            for X in (0, W - 3): c.box(*p(X, H, 0), *p(X + 2, found + 1, 0), timber[2]); c.box(*p(X, H, 0), *p(X, found + 1, 0), timber[1])
            c.box(*p(0, H * .52 + 1, 0), *p(W, H * .52 - 1, 0), timber[2]); c.box(*p(0, H * .52 + 1, 0), *p(W, H * .52 + 1, 0), timber[1])
        c.line(*p(W, H, 0), *p(W, 0, 0), wall[4])
        s.roof = dict(kind=kind, x=x, W=W, D=D, H=H, R=R, d0=d0, z0=z0, roof=roof, rt=rt, ov=ov, snow=snow, seed=seed, wall=wall); return s
    def cover(s):
        """telhado por cima de portas e janelas, com sombra do beiral"""
        o = s.roof; c = s.c; W, D, H, R, ov, r, rt = (o[k] for k in ("W", "D", "H", "R", "ov", "roof", "rt")); p = lambda X, Z, d: s.p(o["x"] + X, Z + o["z0"], d + o["d0"]); sub = lambda a, b: (a[0] - b[0], a[1] - b[1])
        sh = lambda m, k: c.a.__setitem__((m, slice(0, 3)), (c.a[m][:, :3] * k).astype(np.uint8)); full = c.a[..., 3] == 255; dkr = [dk(k, .74) for k in r]; add = lambda f, n: (lambda *A: f(*A) + n)
        def slope(a, b, cc, ramp, n=0, snow=True, sd=0):   # a = canto alto esq., b = alto dir., cc = baixo esq.
            c.quad(a, sub(b, a), sub(cc, a), add(rt, n), ramp)
            if o["snow"] and snow:
                nz = noise(c.h, c.w, 7, o["seed"] + sd)
                def f(u, v, U, V): return np.where(V < o["snow"] + (nz - .5) * .45, np.where(V < .1, 0, np.where((nz * 9 + v) % 13 < 1.2, 2, 1 if n else 0)), 9)
                q = C(c.w, c.h); q.quad(a, sub(b, a), sub(cc, a), f, SNOW + [(1, 2, 3)] * 5); m = (q.a[..., 3] > 0) & ~((q.a[..., 0] == 1) & (q.a[..., 1] == 2)); ed = m & ~np.roll(m, -1, 0); c.a[m] = q.a[m]
                if n: sh(m, .84)
                c.put(ed, SNOW[3])
        if o["kind"] == "side":
            m = c.mask([p(0, H, 0), p(W, H, 0), p(W, H - 5, 0), p(0, H - 5, 0)]) & full; sh(m, .68)
            t = ov / (D / 2) * R; A, B = p(-ov, H + R, D / 2), p(W + ov, H + R, D / 2); E, F = p(-ov, H - t, -ov), p(W + ov, H - t, -ov)
            slope(A, B, E, r); c.line(*A, *E, r[1]); c.line(*B, *F, r[4]); c.line(B[0] - 1, B[1], F[0] - 1, F[1], r[3])
            G = p(W + ov, H - t, D + ov); c.poly([B, G, (G[0], G[1] + 3), (B[0], B[1] + 3)], r[4]); c.line(*B, *G, r[2])
            c.poly([E, F, (F[0], F[1] + 2), (E[0], E[1] + 2)], r[3]); c.line(E[0], E[1] + 2, F[0], F[1] + 2, r[4]); c.line(E[0], E[1], F[0], F[1], r[1])
            c.poly([(A[0], A[1] - 2), (B[0], B[1] - 2), (B[0], B[1] + 1), (A[0], A[1] + 1)], r[1] if not o["snow"] else SNOW[0]); c.line(A[0], A[1] + 1, B[0], B[1] + 1, r[3] if not o["snow"] else SNOW[2]); s.eave = (E, F)
        elif o["kind"] == "gable":
            t = ov / (W / 2) * R; Af, Ab = p(W / 2, H + R, -ov), p(W / 2, H + R, D); Lf, Lb, Rf, Rb = p(-ov, H - t, -ov), p(-ov, H - t, D), p(W + ov, H - t, -ov), p(W + ov, H - t, D)
            wm = c.mask([(Af[0], Af[1] + 4), (Rf[0], Rf[1] + 6), (Rf[0], Rf[1] - 2), Af, (Lf[0], Lf[1] - 2), (Lf[0], Lf[1] + 6)]) & full; sh(wm, .72)
            # inclinação direita (escura) sobe até a cumeeira
            slope(Af, Ab, Rf, dkr, 0, True, 1); c.line(*Rf, *Rb, dkr[4]); c.line(*Ab, *Rb, dkr[4])
            det = (Ab[0] - Af[0]) * (Lf[1] - Af[1]) - (Ab[1] - Af[1]) * (Lf[0] - Af[0])
            for a, b, col in ((Lf, Af, r[1]), (Af, Rf, r[2])):   # tábuas da empena
                c.poly([a, b, (b[0], b[1] + 4), (a[0], a[1] + 4)], col if not o["snow"] else SNOW[0 if col == r[1] else 1]); c.line(a[0], a[1] + 4, b[0], b[1] + 4, r[4]); c.line(a[0], a[1] + 3, b[0], b[1] + 3, r[3])
            c.line(*Af, *Ab, r[0] if not o["snow"] else SNOW[0]); s.eave = (Lf, Rf)
        elif o["kind"] == "flat":
            c.quad(p(-2, H, D + 2), sub(p(W + 2, H, D + 2), p(-2, H, D + 2)), sub(p(-2, H, -2), p(-2, H, D + 2)), blocks(11, 6, 9, 0), o["wall"])
            a, b = p(-2, H + 5, -2), p(W + 2, H, -2); c.box(*a, *b, o["wall"][1]); c.box(a[0], a[1], b[0], a[1], o["wall"][0]); c.box(a[0], b[1], b[0], b[1] + 1, o["wall"][4])
        return s
    def door(s, x, w=16, h=25, wood=WOOD, frame=STONE, arch=False, step=True):
        c = s.c; x0, y0 = s.p(x, 0); y1 = y0 - h
        if arch: c.ell(x0 + w / 2, y1 + w / 2 - 2, w / 2 + 3, w / 2 + 2, [frame[1]] * 5); c.box(x0 - 2, y1 + w / 2 - 2, x0 + w + 2, y0, frame[1]); m = (((c.xx - x0 - w / 2) / (w / 2 + .3)) ** 2 + ((c.yy - y1 - w / 2 + 2) / (w / 2)) ** 2 < 1) | ((c.xx >= x0) & (c.xx <= x0 + w) & (c.yy >= y1 + w / 2 - 2) & (c.yy <= y0))
        else: c.box(x0 - 2, y1 - 3, x0 + w + 2, y0, frame[1]); c.box(x0 - 3, y1 - 4, x0 + w + 3, y1 - 2, frame[0]); c.box(x0 - 3, y1 - 1, x0 + w + 3, y1 - 1, frame[4]); m = (c.xx >= x0) & (c.xx <= x0 + w) & (c.yy >= y1) & (c.yy <= y0)
        c.idx(m, planks(4, False, 3)(c.xx - x0, c.yy - y1, 0, 0) + (c.yy < y1 + 3), wood); c.put(m & ((c.xx == round(x0)) | (c.yy == y1)), wood[4]); c.box(x0 + 1, y1 + h * .28, x0 + w - 1, y1 + h * .28 + 1, IRON[2]); c.box(x0 + 1, y1 + h * .7, x0 + w - 1, y1 + h * .7 + 1, IRON[2]); c.box(x0 + w - 4, y1 + h * .52, x0 + w - 3, y1 + h * .52 + 1, GOLD[1])
        if step: c.box(x0 - 3, y0 + 1, x0 + w + 3, y0 + 3, frame[0]); c.box(x0 - 3, y0 + 4, x0 + w + 3, y0 + 4, frame[3])
        s.dx = x0 + w / 2; return s
    def win(s, x, z, w=11, h=12, lit=False, shut=None, box=False, frame=WOOD, cold=False, boarded=False, d=None):
        c = s.c; x0, y0 = s.p(x, z); y1 = y0 - h; g = P("#fff6b8", "#ffd86a", "#f0a63c", "#b06a28") if lit else P("#a8f4ff", "#58cdf0", "#2f86bc", "#1a4c78") if cold else P("#d6f2ff", "#86c4ea", "#4f8cc4", "#2f5a90")
        c.box(x0 - 2, y1 - 2, x0 + w + 1, y0 + 1, frame[1]); c.box(x0 - 2, y1 - 2, x0 + w + 1, y1 - 2, frame[0]); c.box(x0 - 3, y0 + 2, x0 + w + 2, y0 + 3, frame[0]); c.box(x0 - 3, y0 + 4, x0 + w + 2, y0 + 4, frame[4])
        c.box(x0, y1, x0 + w - 1, y0, g[1]); m = (c.xx >= x0) & (c.xx < x0 + w) & (c.yy >= y1) & (c.yy <= y0); t = (c.xx - x0) + (c.yy - y1); c.put(m & (t < w * .55), g[0]); c.put(m & (t > w * 1.25), g[2]); c.box(x0 + w // 2, y1, x0 + w // 2, y0, frame[2]); c.box(x0, y1 + h // 2, x0 + w - 1, y1 + h // 2, frame[2]); c.box(x0, y1, x0 + w - 1, y1, g[3])
        if boarded:
            for k, yk in enumerate((y1 + 1, y1 + h * .5, y0 - 3)): c.poly([(x0 - 4, yk + k % 2 * 3), (x0 + w + 3, yk + 2 - k % 2 * 3), (x0 + w + 3, yk + 5 - k % 2 * 3), (x0 - 4, yk + 3 + k % 2 * 3)], DWOOD[1 + k % 2]); c.line(x0 - 4, yk + 3 + k % 2 * 3, x0 + w + 3, yk + 5 - k % 2 * 3, DWOOD[4])
        if shut:
            for sx in (x0 - 8, x0 + w + 2): c.box(sx, y1 - 1, sx + 5, y0 + 1, shut[1]); c.box(sx, y1 - 1, sx, y0 + 1, shut[0]); c.box(sx + 5, y1 - 1, sx + 5, y0 + 1, shut[4]); [c.box(sx + 1, yy, sx + 4, yy, shut[3]) for yy in range(int(y1 + 1), int(y0 + 1), 3)]
        if box:
            c.box(x0 - 3, y0 + 3, x0 + w + 2, y0 + 7, WOOD[2]); c.box(x0 - 3, y0 + 7, x0 + w + 2, y0 + 7, WOOD[4]); rr = random.Random(int(x0 * 7 + y0))
            for i in range(int(x0 - 3), int(x0 + w + 3)): c.dot(i, y0 + 2 - rr.randrange(2), rr.choice(LEAF[1:4])); c.dot(i, y0 + 1 - rr.randrange(2), rr.choice(["#ff6a7c", "#ffd45c", "#ff9ec4", "#5da546", "#fff4f8"]))
        return s
    def chimney(s, x, d, h=20, w=9, r=STONE, snow=False):
        o = s.roof; c = s.c; z = o["H"] + o["R"] * (1 - abs(d - o["D"] / 2) / (o["D"] / 2)) if o["kind"] == "side" else o["H"] + o["R"] * .5; x0, y0 = s.p(x, z + o["z0"] - 4, d); y1 = y0 - h
        c.quad((x0, y1), (w, 0), (0, h), blocks(6, 5, 2), r); c.quad((x0 + w, y1), (4, -3), (0, h - 2), blocks(6, 5, 2, 2), r); c.box(x0 - 1, y1 - 3, x0 + w + 1, y1, r[0]); c.poly([(x0 + w + 1, y1 - 3), (x0 + w + 6, y1 - 6), (x0 + w + 6, y1 - 3), (x0 + w + 1, y1)], r[3]); c.poly([(x0 - 1, y1 - 3), (x0 + w + 1, y1 - 3), (x0 + w + 6, y1 - 6), (x0 + 4, y1 - 6)], SNOW[0] if snow else r[4]); c.box(x0 - 1, y1 + 1, x0 + w, y1 + 1, r[4]); s.smoke = (x0 + w / 2 + 2, y1 - 5); return s
    def icicles(s, seed=1, n=.5, mx=9):
        (ax, ay), (bx, by) = s.eave; rr = random.Random(seed); x = min(ax, bx)
        while x < max(ax, bx):
            if rr.random() < n:
                l = rr.randrange(3, mx); y = ay + 2 + (by - ay) * (x - ax) / max(1, bx - ax)
                for i in range(l): s.c.box(x, y + i, x + (1 if i < l * .5 else 0), y + i, ICE[0 if i < l * .3 else 1]); 
                s.c.dot(x + 1, y + 1, ICE[3])
            x += rr.randrange(3, 7)
        return s
    def done(s, out, W, D, sh=True):
        s.c.ring(out)
        if sh: s.c.shadow([s.p(4, 0, 0), s.p(W + 2, -3, 0), s.p(W + 17, -1, 6), s.p(W + 15, 0, D), s.p(W, 0, D)], 80)
        return s.c

def spire(c, x, base, w, h, cone, wall, roof, tex=None, seed=1, flare=3, snow=0, win=(), flag=None, crown=False):
    """torre redonda com telhado pontudo; x = centro"""
    r = w / 2; u = (c.xx - x) / r; m = (np.abs(u) <= 1) & (c.yy <= base + np.sqrt(np.clip(1 - u * u, 0, 1)) * r * .30) & (c.yy >= base - h); ang = np.arcsin(np.clip(u, -1, 1)) * r
    l = (tex or blocks(9, 6, seed))(ang + 60, c.yy - base + 700, 0, 0) + np.digitize(u, [-.95, -.5, .35, .72, .93]) - 1 - (u < -.5) * 0; l = np.where(u < -.92, 3, l); c.idx(m, l, wall)
    ty = base - h
    if crown:
        c.idx((np.abs(u) <= 1.16) & (c.yy >= ty - 8) & (c.yy <= ty), np.digitize(u, [-.6, .3, .8]) + 0, wall); c.put((np.abs(u) <= 1.16) & (c.yy == ty), wall[4]); c.a[(np.abs(u) <= 1.2) & (c.yy >= ty - 8) & (c.yy < ty - 4) & ((c.xx - int(x) + 60) % 7 < 3)] = 0
    if cone:
        t = (c.yy - (ty - cone)) / cone; hw = (r + flare) * np.where(t > 0, np.clip(t, 0, 1) ** 1.12, 0) + .4; mm = (t >= 0) & (t <= 1) & (np.abs(c.xx - x) <= hw); uu = (c.xx - x) / np.maximum(hw, .5)
        low = (c.yy > ty) & (c.yy <= ty + 3) & (np.abs(c.xx - x) <= (r + flare) * np.sqrt(np.clip(1 - ((c.yy - ty) / 4) ** 2, 0, 1)))
        ll = shingle(6, 6, seed)(np.arcsin(np.clip(uu, -1, 1)) * hw + 60, c.yy - ty + cone + 0., 0, t) + np.digitize(uu, [-.45, .25, .7]) - 1; c.idx(mm | low, np.where(low, 4, ll), roof)
        if snow:
            nz = noise(c.h, c.w, 6, seed + 9); sm = mm & (uu < .55 + (nz - .5)) & (uu > -1.1) & (nz + (uu < -.1) * .12 > 1 - snow); c.idx(sm, np.where(uu > .15, 2, np.where(uu > -.3, 1, 0)), SNOW); c.put(sm & ~np.roll(sm, -1, 0) & mm, SNOW[3])
        c.box(x, ty - cone - 5, x, ty - cone + 2, IRON[1]); c.dot(x, ty - cone - 6, GOLD[1])
        if flag: c.poly([(x + 1, ty - cone - 6), (x + 13, ty - cone - 3), (x + 1, ty - cone + 1)], flag[1]); c.line(x + 1, ty - cone + 1, x + 13, ty - cone - 3, flag[3])
    for wx, wz, ww, wh, g in win: arch(c, x + wx, base - wz, ww, wh, g, wall)
    return c
def arch(c, x, y, w, h, g, fr, point=True):
    """janela ogival; x centro, y base"""
    t = (c.yy - (y - h)) / h; prof = np.where(t < .45, np.sqrt(np.clip(t / .45, 0, 1)) if not point else np.clip(t / .45, 0, 1) ** .7, 1.); m = lambda e: (t >= -e / h) & (c.yy <= y + e * .5) & (np.abs(c.xx - x) <= (w / 2) * prof + e)
    c.put(m(2.), fr[0]); c.put(m(1.), fr[4]); mm = m(0); c.idx(mm, np.digitize(t + (c.xx - x) / w * .3, [.2, .55, .85]), g); c.put(mm & (np.abs(c.xx - x) < .6), fr[4]) if w > 6 else None
    if h > 14: c.put(mm & ((c.yy - int(y)) % 7 == 0), fr[4])
    return c
