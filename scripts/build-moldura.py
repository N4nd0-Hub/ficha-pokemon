"""Primeiro plano das rotas: folhas, pedras e galhos escuros e desfocados, colados na câmera.
Sai assets/world/mold-<tema>-l.png (lado) e -b.png (canto de baixo). O outro lado é o espelho."""
import importlib.util, os, sys, math, random
import numpy as np
from PIL import Image, ImageFilter
sys.argv = [sys.argv[0]]; src = open(os.path.join(os.path.dirname(__file__), "world_art.py")).read(); exec(src)
b = open(os.path.join(os.path.dirname(__file__), "world_builds25.py")).read(); exec(b[:b.index("# ---------- mata\n")], globals())
def tinta(im, c, k=.84):
    a = np.array(im).astype(float); a[..., :3] = a[..., :3] * (1 - k) + np.array(hx(c)) * k; return Image.fromarray(a.astype(np.uint8))
def salva(nome, c, cor, des, z=3, k=.84):
    im = Image.fromarray(c.a).resize((c.w * z, c.h * z), 0); im = tinta(im, cor, k); q = np.array(im).astype(float); q[..., :3] *= q[..., 3:] / 255; im = Image.fromarray(q.astype(np.uint8)).filter(ImageFilter.GaussianBlur(des)); q = np.array(im).astype(float); al = np.maximum(q[..., 3:], 1); q[..., :3] = np.clip(q[..., :3] * 255 / al, 0, 255); im = Image.fromarray(q.astype(np.uint8)).resize((c.w * z // 2, c.h * z // 2), 1); im.save(f"assets/world/mold-{nome}.png"); print(nome, im.size)
V = P("#7c9440", "#4c6c34", "#2c4a2c", "#1a3024", "#10201c", "#081214"); R2 = P("#8a8474", "#5c584e", "#3c3a38", "#28272a", "#18181c", "#0b0b0f"); S2 = P("#908848", "#66643a", "#44452e", "#2c2e26", "#1a1c1c", "#0c0d10")
def folhagem(w, h, seed, r, lado):
    c = C(w, h); rr = random.Random(seed); B = []
    for i in range(26):
        t = i / 25
        if lado: y = t * h * 1.02; x = rr.uniform(-.10, .16) * w + (abs(t - .45) ** 1.5) * w * .62
        else: x = t * w; y = h - (1 - t) ** 1.6 * h * .62 + rr.uniform(-4, 12)
        B.append((x, y, rr.uniform(18, 32), rr.uniform(14, 24), rr.uniform(-.2, .6)))
    return copa(c, B, r, seed, .30)
def paredao(w, h, seed, rc, rt, lado):
    c = C(w, h); rr = random.Random(seed)
    for i in range(7 if lado else 5):
        p_ = pilar(rr.choice((84, 100, 118)), [rr.randrange(18, 30) for _ in range(rr.choice((2, 3, 4)))], seed + i, rc, rt); x, y = ((rr.uniform(-.55, -.28) * p_.w, i * h / 6.5 - 20) if lado else (i * w * .17 - 50, h * .30 + i * h * .13)); c.over(p_, x, y)
    return c
salva("mata-l", folhagem(150, 260, 5, V, 1), "#050d0e", 5); salva("mata-b", folhagem(230, 90, 9, V, 0), "#071310", 7, k=.74)
salva("serra-l", paredao(130, 260, 15, R2, S2, 1), "#08090d", 5); salva("serra-b", paredao(230, 110, 19, R2, S2, 0), "#0a0b0f", 7, k=.76)

F2 = P("#d48cb4", "#a0608c", "#6c4070", "#442a50", "#281a38", "#140c20"); G2 = P("#8ca4bc", "#5c748c", "#3c5068", "#28384e", "#182438", "#0a101c"); M2 = P("#5c8ca0", "#3c6478", "#284658", "#1a3044", "#102030", "#060e18"); L2 = P("#b08c68", "#7c6048", "#544038", "#382a2c", "#221a20", "#0e0a10")
salva("flor-l", folhagem(150, 260, 25, F2, 1), "#170d22", 5, k=.78); salva("flor-b", folhagem(230, 90, 29, F2, 0), "#1c1028", 7, k=.68)
salva("neve-l", folhagem(150, 260, 35, G2, 1), "#0c1626", 5, k=.76); salva("neve-b", folhagem(230, 90, 39, G2, 0), "#101c30", 7, k=.66)
salva("mar-l", paredao(130, 260, 45, M2, M2, 1), "#04101c", 5, k=.80); salva("mar-b", folhagem(230, 90, 49, M2, 0), "#06141f", 7, k=.72)
salva("pedra-l", paredao(130, 260, 55, L2, L2, 1), "#120a0c", 5, k=.80); salva("pedra-b", paredao(230, 110, 59, L2, L2, 0), "#150c0e", 7, k=.72)
N2 = P("#4cc8d8", "#2c7c9c", "#1c4c6c", "#143450", "#0c2038", "#060e1c"); salva("neon-l", folhagem(150, 260, 65, N2, 1), "#060c1e", 5, k=.80); salva("neon-b", folhagem(230, 90, 69, N2, 0), "#081026", 7, k=.72)
