#!/usr/bin/env python3
"""Folha de sprites do mundo (Altamuralha e Frostrine). Cada peça guarda onde pisa:
a = canto esquerdo da base no sprite, fw×fd = casas ocupadas (fd para cima).
Saída: assets/world/atlas.png + scripts/world-atlas-data.js"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from world_art import *
T = 24; S = {}
def reg(name, c, fw, fd=1, ax=None, ay=None, **k):
    """recorta as bordas vazias; ax/ay: canto inferior esquerdo da área ocupada"""
    ax = (c.w - fw * T) / 2 if ax is None else ax; ay = c.h - 4 if ay is None else ay
    m = c.a[..., 3] > 0; ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    S[name] = dict(im=Image.fromarray(c.a[y0:y1, x0:x1]), ax=int(ax - x0), ay=int(ay - y0), fw=fw, fd=fd, **k); return c

# ================================================================== natureza
def pine(w, h, seed, r=PINE, snow=0., tr=WOOD, bare=False):
    c = C(w + 8, h + 10); rr = random.Random(seed); cx = c.w / 2; base = h + 4; c.box(cx - 3, base - 12, cx + 2, base, tr[2]); c.box(cx - 3, base - 12, cx - 2, base, tr[1]); c.box(cx + 1, base - 12, cx + 2, base, tr[4]); c.box(cx - 4, base, cx + 3, base + 1, tr[3])
    n = max(4, h // 14); n1 = noise(c.h, c.w, 3, seed); n2 = noise(c.h, c.w, 6, seed + 5)
    for i in range(n):
        t = i / (n - 1); yb = base - 9 - (n - 1 - i) * (h - 20) / n; yt = yb - (h - 14) / n * 1.75; hw = (w / 2) * (.30 + .70 * t) ** .95
        q = C(c.w, c.h); dx = q.xx - cx + .5; tt = np.clip((q.yy - yt) / (yb - yt), 0, 1); jag = np.abs(((dx + 40 + i * 3) % 8) - 4) / 4 * 5; m = (np.abs(dx) <= hw * tt ** .9 + .5) & (q.yy >= yt) & (q.yy <= yb - jag * (1 - .2 * np.abs(dx) / hw) + 3 - (np.abs(dx) / hw) ** 2 * 5)
        l = 1.4 + dx / hw * 1.3 + (1 - tt) * -.3 + (n1 - .5) * 2.6 + (tt > .8) * .8 + BAY[q.yy % 4, q.xx % 4]; l = np.where(((dx * .8 + q.yy * 1.4 * np.sign(dx)) % 7 < 1.2), l + 1, l); q.idx(m, np.clip(np.round(l), 0, 4), r)
        if snow:
            sm = m & (n2 + (1 - tt) * .5 - np.clip(dx / hw, 0, 1) * .28 > 1.04 - snow); q.idx(sm, np.clip(np.round(.4 + dx / hw * 1.2 + (n1 - .5)), 0, 2), SNOW); q.put(sm & ~np.roll(sm, -1, 0) & m, SNOW[3])
        q.put(m & ~np.roll(m, -1, 0), r[4]); q.ring(r[5]); c.over(q)
    c.eshadow(cx + 3, base + 1, w * .40, 5, 80); return c
for i, (w, h) in enumerate(((44, 74), (40, 64), (48, 84))): reg(f"pine{i}", pine(w, h, i + 1), 1, 1); reg(f"spine{i}", pine(w, h, i + 11, FPINE, .52 + i * .04, DWOOD), 1, 1)
for i, (w, h) in enumerate(((44, 78), (40, 66))): reg(f"dpine{i}", pine(w, h, i + 31, P("#5f7188", "#475870", "#34435a", "#253247", "#192236", "#0d1322"), .22, DWOOD), 1, 1)
def tree(w, h, seed, r=LEAF, tr=WOOD, fruit=None):
    c = C(w + 10, h + 8); cx = c.w / 2; base = h + 3; rr = random.Random(seed); c.box(cx - 5, base - 20, cx + 4, base, tr[2]); c.box(cx - 5, base - 20, cx - 3, base, tr[1]); c.box(cx + 2, base - 20, cx + 4, base, tr[4]); [c.box(cx + a, base - 16, cx + a, base - 3, tr[3]) for a in (-1, 1)]
    c.poly([(cx - 9, base + 1), (cx - 4, base - 5), (cx + 4, base - 5), (cx + 8, base + 1)], tr[3]); c.box(cx - 5, base - 5, cx - 3, base, tr[1])
    q = C(c.w, c.h); cy = h * .42; blobs = [(0, 0, .52, .40), (-.30, .10, .26, .22), (.30, .10, .26, .22), (-.18, -.16, .28, .22), (.18, -.15, .28, .22), (0, .16, .34, .22), (-.02, -.24, .24, .18)]
    m = np.zeros((c.h, c.w), bool); L = np.full((c.h, c.w), 9.)
    for bx, by, a, b in blobs:
        X, Y = cx + bx * w, cy + by * h; u, v = (c.xx - X) / (a * w * .92), (c.yy - Y) / (b * h * .98); d = u * u + v * v; mm = d < 1; z = np.sqrt(np.clip(1 - d, 0, 1)); l = 2.1 - (-u * .5 - v * .8 + z * .35) * 1.9; L = np.where(mm, np.minimum(L, l + .25) if False else l, L); m |= mm
    gl = (c.yy - cy) / (h * .42) * .9 + (c.xx - cx) / (w * .5) * .4; n = noise(c.h, c.w, 2.4, seed); n2 = noise(c.h, c.w, 5, seed + 3); l = L * .55 + gl * .9 + .9 + (n - .5) * 2.2 + (n2 - .5) * 1.2; q.idx(m, np.clip(np.round(l), 0, 4), r)
    e = m & ~nd.binary_erosion(m, iterations=1); hole = e & (n > .60); q.a[hole] = 0; q.ring(r[5])
    if fruit:
        for _ in range(9): X, Y = cx + rr.uniform(-.36, .36) * w, cy + rr.uniform(-.2, .3) * h; q.box(X, Y, X + 2, Y + 2, fruit[1]); q.dot(X, Y, fruit[0]); q.dot(X + 2, Y + 2, fruit[2])
    c.over(q); c.ring(tr[5]) if False else None; c.eshadow(cx + 3, base + 1, w * .40, 6, 80); return c
AUT = P("#ffd884", "#f2b04a", "#d9822e", "#a85a28", "#743c28", "#3c1f1c"); PINK = P("#ffe8f2", "#ffc0da", "#f094ba", "#c86a98", "#8c4674", "#48264a")
reg("tree0", tree(58, 70, 1), 2, 1); reg("tree1", tree(64, 76, 2, P("#d4ec84", "#a6d060", "#76ae4a", "#4e8640", "#345e38", "#1c3828")), 2, 1); reg("tree2", tree(58, 72, 3, AUT), 2, 1); reg("tree3", tree(60, 72, 4, PINK), 2, 1); reg("tree4", tree(56, 68, 5, LEAF, WOOD, P("#ff9a80", "#e0403c", "#962430")), 2, 1)
def dead(w, h, seed, snow=True, r=DWOOD):
    c = C(w + 14, h + 10); rr = random.Random(seed); cx = c.w / 2; base = h + 5; seg = []
    def br(x, y, a, l, t, dep):
        x2, y2 = x + math.cos(a) * l, y - math.sin(a) * l; seg.append((x, y, x2, y2, t))
        if dep: 
            for k in range(rr.choice((2, 2, 3))): br(x2, y2, a + rr.uniform(-.85, .85), l * rr.uniform(.58, .8), t * .62, dep - 1)
    br(cx, base, math.pi / 2 + rr.uniform(-.12, .12), h * .30, 6.5, 5)
    for x, y, x2, y2, t in seg: c.line(x, y, x2, y2, r[2], max(1, round(t)))
    for x, y, x2, y2, t in seg:
        if t > 1.5: c.line(x - t / 3, y, x2 - t / 3, y2, r[1]); c.line(x + t / 3, y, x2 + t / 3, y2, r[4])
    for a in (-1, 1): c.poly([(cx + a * 10, base + 1), (cx + a * 2, base - 8), (cx, base)], r[2 if a < 0 else 3])
    if snow:
        m = c.a[..., 3] > 0; up = m & ~np.roll(m, 1, 0); n = noise(c.h, c.w, 6, seed); c.put(up & (n > .42), SNOW[1])
    c.ring(r[5]); c.eshadow(cx + 3, base + 1, w * .3, 4, 70); return c
for i, (w, h) in enumerate(((64, 86), (56, 72), (70, 98))): reg(f"dead{i}", dead(w, h, [4, 9, 21][i]), 1, 1)
def rock(w, h, seed, r=None, snow=0., moss=False):
    r = r or P("#e2c8a2", "#bf9f7a", "#987858", "#705644", "#4e3a34", "#2a1e20"); c = C(w + 8, h + 8); cx, cy = c.w / 2, h * .56 + 3; rr = random.Random(seed); pts = [(cx + math.cos(a) * w / 2 * rr.uniform(.82, 1), cy + math.sin(a) * h * (.5 if math.sin(a) < 0 else .42) * rr.uniform(.86, 1.04)) for a in np.linspace(0, 2 * math.pi, 11)[:-1]]
    m = c.mask(pts); cs = [(cx + rr.uniform(-.45, .45) * w, cy + rr.uniform(-.5, .4) * h) for _ in range(7)]; d = np.stack([np.hypot(c.xx - x, (c.yy - y) * 1.1) for x, y in cs]); i = d.argmin(0); so = np.sort(d, 0); off = np.array([rr.uniform(-.5, .5) for _ in cs]); X = np.array([p[0] for p in cs]); Y = np.array([p[1] for p in cs])
    l = 1.9 + off[i] + (X[i] - cx) / w * 1.9 + (Y[i] - cy) / h * 2.6 + (noise(c.h, c.w, 3, seed) - .5) * .8 + (c.yy - cy) / h * .9; l = np.where(so[1] - so[0] < 1.2, l + 1, l); c.idx(m, np.clip(np.round(l), 0, 4), r)
    if snow: c.snowcap(snow, seed, SNOW, max(4, h // 5))
    if moss: c.idx(m & (noise(c.h, c.w, 5, seed + 4) > .66) & (c.yy < cy), np.clip(np.round(l), 0, 3), LEAF)
    c.ring(r[5]); c.eshadow(cx + 3, cy + h * .40, w * .50, h * .16 + 2, 80); return c
FR = P("#b4c2dc", "#8c9cbc", "#687898", "#4a5878", "#343e5c", "#181f36"); QR = P("#a8a2cc", "#827ca8", "#625c88", "#46406a", "#302b4e", "#171430")
for pre, r, sn in (("", None, 0), ("s", FR, .42), ("q", QR, 0)):
    reg(pre + "rock0", rock(22, 19, 2, r, sn), 1, 1); reg(pre + "rock1", rock(42, 34, 5, r, sn, pre == ""), 2, 1); reg(pre + "rock2", rock(68, 58, 8, r, sn, pre == ""), 3, 2)
def crystal(w, h, seed, r, n=5, glow=True, bed=None):
    c = C(w + 12, h + 12); rr = random.Random(seed); cx = c.w / 2; base = h + 5; sp = sorted([(rr.uniform(-1, 1), rr.uniform(.45, 1)) for _ in range(n - 1)] + [(0, 1.05)], key=lambda t: -t[1])
    for a, l in sp:
        L = h * .88 * l * (1 - abs(a) * .35); tw = max(4, w * .15 * (.7 + l * .5)); bx = cx + a * w * .30; tx, ty = bx + a * L * .42, base - L; nx, ny = tw / 2, 0; q = C(c.w, c.h); sh = .16 * L; s1 = (tx - nx, ty + sh); s2 = (tx + nx, ty + sh); m1 = (tx + nx * .1, ty + sh * 1.25)
        q.poly([(bx - nx, base), (bx + nx * .1, base + 1), m1, s1], r[1]); q.poly([(bx + nx * .1, base + 1), (bx + nx, base), s2, m1], r[3]); q.poly([s1, m1, (tx, ty)], r[0]); q.poly([m1, s2, (tx, ty)], r[2]); q.line(bx - nx + 1.5, base - 3, s1[0] + 1.5, s1[1] + 2, r[0]); g = q.a[..., 3] > 0; q.put(g & (c.yy > base - L * .25) & (BAY[c.yy % 4, c.xx % 4] > 0), r[3]); q.ring(r[5]); c.over(q)
    if bed: b = rock(int(w * .8), 14, seed, bed); c.over(b, cx - b.w / 2, base - 11)
    c.eshadow(cx + 2, base + 1, w * .45, 5, 80); return c
VIO = P("#fff4ff", "#e4b4ff", "#b478f0", "#7c48c4", "#502c8c", "#26124e"); AQ = P("#f4ffff", "#a8f6f0", "#54d4dc", "#2894b4", "#1c5c84", "#0c2a4c"); ROSE = P("#fff6fa", "#ffc4dc", "#f484b4", "#c04c88", "#803060", "#3c1434")
for n, r in (("v", VIO), ("a", AQ), ("r", ROSE)): reg(f"cry{n}0", crystal(26, 28, 3, r, 4, bed=QR), 1, 1, light=n); reg(f"cry{n}1", crystal(50, 58, 7, r, 7, bed=QR), 2, 1, light=n)
reg("ice0", crystal(26, 30, 5, ICE, 4), 1, 1); reg("ice1", crystal(48, 62, 12, ICE, 7), 2, 1); reg("ice2", crystal(78, 104, 17, ICE, 9), 3, 1)
def stal(w, h, seed, r):
    c = C(w + 8, h + 8); cx = c.w / 2; base = h + 4
    for a, l in ((-.28, .55), (.30, .66), (0, 1)):
        x = cx + a * w; L = h * l; q = C(c.w, c.h); t = np.clip((c.yy - base + L) / L, 0, 1); hw = w * .22 * (t ** 1.2) * (1.2 if a == 0 else .9) + .6; dx = c.xx - x; m = (np.abs(dx) <= hw + np.sin(c.yy * .7 + seed) * .7) & (c.yy >= base - L) & (c.yy <= base); q.idx(m, np.digitize(dx / hw, [-.6, -.1, .4, .75]) + ((c.yy + seed) % 9 < 1), r); q.ring(r[5]); c.over(q)
    c.eshadow(cx + 2, base, w * .42, 4, 80); return c
reg("stal0", stal(22, 34, 1, QR), 1, 1); reg("stal1", stal(28, 48, 4, QR), 1, 1); reg("fstal", stal(26, 40, 3, FR), 1, 1)
def bush(w, h, seed, r, berries=None, snow=0):
    c = C(w + 6, h + 6); cx, cy = c.w / 2, h * .55 + 2; n = noise(c.h, c.w, 2.4, seed); m = np.zeros((c.h, c.w), bool)
    for a in (-.28, 0, .28): m |= ((c.xx - cx - a * w) / (w * .30)) ** 2 + ((c.yy - cy + (4 if a == 0 else 0)) / (h * .46)) ** 2 < 1
    c.idx(m, np.clip(np.round(1.7 + (c.yy - cy) / h * 2.6 + (c.xx - cx) / w * .9 + (n - .5) * 2.4), 0, 4), r); rr = random.Random(seed)
    if berries: 
        ys, xs = np.where(nd.binary_erosion(m, iterations=2)); 
        for _ in range(8): k = rr.randrange(len(ys)); c.box(xs[k], ys[k], xs[k] + 1, ys[k] + 1, berries[1]); c.dot(xs[k], ys[k], berries[0])
    if snow: c.snowcap(snow, seed)
    c.ring(r[5]); c.eshadow(cx + 1, h + 1, w * .45, 3, 70); return c
reg("bush0", bush(24, 20, 1, LEAF), 1, 1); reg("bush1", bush(24, 20, 2, LEAF, P("#ffb0a0", "#e0403c")), 1, 1); reg("bush2", bush(24, 20, 3, PINK), 1, 1); reg("sbush", bush(24, 20, 4, FPINE, None, .5), 1, 1)
# matinho: 3 variações; cada casa usa um, e a frente é redesenhada sobre as pernas
def tuft(seed, r, kind="grass"):
    c = C(28, 30); rr = random.Random(seed); base = 26
    bl = sorted([(rr.uniform(3, 25), rr.uniform(0, 9), rr.uniform(11, 18)) for _ in range(17)], key=lambda t: -t[1])
    for x, d, L in bl:
        y = base - d; lean = (x - 14) * .22 + rr.uniform(-1.5, 1.5); w = 2 if kind == "grass" else 1
        for t in np.linspace(0, 1, 20):
            X = x + lean * t * t; Y = y - L * t; ww = w * (1 - t) + .4
            c.box(X - ww, Y, X + ww, Y, r[4]) if t < .15 else c.box(X - ww, Y, X + ww, Y, r[2 if t < .45 else 1]); c.dot(X + ww, Y, r[3]); c.dot(X - ww, Y, r[0] if t > .55 else r[1])
        if kind == "reed" and rr.random() < .6: c.box(x + lean - .5, y - L - 3, x + lean + .5, y - L + 1, "#e9f3fd"); c.dot(x + lean, y - L - 4, "#ffffff")
    c.ring(r[5]); return c
TG = P("#b8ea72", "#74c44e", "#4a9e44", "#2f7a40", "#1f5a38", "#123a2a"); TR = P("#d6d480", "#a4aa4e", "#7c883c", "#5a6a34", "#42502e", "#252e1c"); TS_ = P("#e4f2fc", "#a4bfd8", "#7494b4", "#50708f", "#385270", "#1c2c48"); TV = P("#c8ee80", "#90d05a", "#60ac4a", "#3e8644", "#28643c", "#163e2c")
for i in range(3): reg(f"tg{i}", tuft(i + 1, TG), 1, 1, 2, 27); reg(f"tr{i}", tuft(i + 11, TR), 1, 1, 2, 27); reg(f"ts{i}", tuft(i + 21, TS_, "reed"), 1, 1, 2, 27); reg(f"tv{i}", tuft(i + 31, TV), 1, 1, 2, 27)
def gravel(seed, r):
    c = C(28, 24); rr = random.Random(seed)
    for _ in range(9): x, y, s = rr.uniform(3, 23), rr.uniform(6, 20), rr.uniform(2, 4.4); c.ell(x, y, s, s * .75, r[:5]); 
    c.ring(r[5]); return c
for i in range(3): reg(f"gv{i}", gravel(i + 1, QR), 1, 1, 2, 23, flat=1); reg(f"gs{i}", gravel(i + 7, FR), 1, 1, 2, 23, flat=1)
def flowers(seed, cols):
    c = C(26, 24); rr = random.Random(seed)
    for _ in range(8):
        x, y = rr.randrange(3, 22), rr.randrange(4, 20); k = rr.choice(cols); c.box(x, y + 2, x, y + 4, LEAF[3]); c.dot(x + 1, y + 4, LEAF[1]); [c.dot(x + a, y + b, k) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; c.dot(x, y, "#ffd45c")
    return c
for i, k in enumerate((["#ff7a8c", "#ffffff"], ["#ffd45c", "#ff9a4a"], ["#b48cff", "#ffffff"], ["#ff9ec4", "#ffe4f0"])): reg(f"fl{i}", flowers(i + 3, k), 1, 1, 1, 24, flat=1)

exec(open(os.path.join(os.path.dirname(__file__), "world_builds.py")).read())
for f_ in ("world_builds2.py", "world_builds3.py", "world_builds4.py", "world_builds5.py", "world_builds6.py", "world_builds7.py", "world_builds8.py", "world_builds9.py", "world_builds10.py", "world_builds11.py", "world_builds12.py", "world_builds13.py", "world_builds14.py", "world_builds15.py", "world_builds16.py", "world_builds17.py", "world_builds18.py", "world_builds19.py", "world_builds20.py", "world_builds21.py", "world_builds22.py", "world_builds23.py", "world_builds24.py", "world_builds25.py", "world_builds26.py"):
    f_ = os.path.join(os.path.dirname(__file__), f_)
    if os.path.exists(f_): exec(open(f_).read())

if __name__ == "__main__":
    items = sorted(S.items(), key=lambda t: (-t[1]["im"].height, -t[1]["im"].width)); AW = 2048; x = y = rh = 0; place = {}
    for n, s in items:
        w, h = s["im"].size
        if x + w + 1 > AW: x = 0; y += rh + 1; rh = 0
        place[n] = (x, y); x += w + 1; rh = max(rh, h)
    A = Image.new("RGBA", (AW, y + rh))
    data = {}
    for n, s in items:
        A.paste(s["im"], place[n]); w, h = s["im"].size; e = [*place[n], w, h, s["ax"], s["ay"], s["fw"], s["fd"]]; ex = {k: v for k, v in s.items() if k not in ("im", "ax", "ay", "fw", "fd")}; data[n] = e + ([ex] if ex else [])
    os.makedirs("assets/world", exist_ok=True); A.save("assets/world/atlas.png")
    open("scripts/world-atlas-data.js", "w").write("/* gerado por scripts/build-world-atlas.py: x,y,l,a do sprite · canto da base · casas ocupadas */\n(function(r){r.hhWorldAtlas=" + json.dumps(data, separators=(",", ":")) + ";if(typeof module!=='undefined')module.exports=r.hhWorldAtlas;})(typeof window!=='undefined'?window:globalThis);\n")
    print(A.size, len(data))
    if len(sys.argv) > 1:   # folha de prova: nomes ou prefixos
        names = [n for n in S if any(n == q or (q.endswith("*") and n.startswith(q[:-1])) for q in sys.argv[2:])] or list(S); Z = 3 if sum(S[n]["im"].width for n in names) < 900 else 2; x = y = rh = 0; pos = []; MW = 1600 // Z
        for n in names:
            w, h = S[n]["im"].size
            if x + w + 6 > MW: x = 0; y += rh + 6; rh = 0
            pos.append((x, y)); x += w + 6; rh = max(rh, h)
        B = Image.new("RGBA", (MW, y + rh + 4), (*hx(os.environ.get("BG", "#86c456")), 255))
        for n, p_ in zip(names, pos): B.alpha_composite(S[n]["im"], p_)
        B.resize((B.width * Z, B.height * Z), 0).save(sys.argv[1])
