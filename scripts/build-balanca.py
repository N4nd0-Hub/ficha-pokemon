#!/usr/bin/env python3
"""Equipe Balance: as artes de batalha são as que o Mestre mandou. scripts/arte/balanca/<id>.png guarda cada uma já lida
na grade de pixels dela (colunas x linhas). Para trocar uma: ponha o arquivo grande no lugar e rode de novo. Saída: assets/treinadores/<id>-frente.png, 2 quadros."""
import os
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(AQUI, "..", "assets", "treinadores"); N = (96, 128)
GRADE = {"balancam": (108, 144), "balancaf": (102, 137), "balancac": (192, 256), "balancax": (192, 256), "bal_nerona": N, "bal_altamuralha": N, "bal_frostrine": N, "bal_neoastra": N, "bal_typhon": N, "bal_sylphora": N, "bal_aelora": N, "bal_lethe": N}
def le(im, nx, ny):
    """a cor do miolo de cada pixel do desenho (mediana), com recorte duro"""
    a = np.array(im).astype(int); h, w = a.shape[:2]; o = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            x0, x1, y0, y1 = i * w / nx, (i + 1) * w / nx, j * h / ny, (j + 1) * h / ny; fx, fy = (x1 - x0) * .25, (y1 - y0) * .25; c = a[round(y0 + fy):max(round(y0 + fy) + 1, round(y1 - fy)), round(x0 + fx):max(round(x0 + fx) + 1, round(x1 - fx))].reshape(-1, 4)
            if np.median(c[:, 3]) > 150: o[j, i, :3] = np.median(c[c[:, 3] > 150], 0)[:3]; o[j, i, 3] = 255
    return o
def limpa(o, claro):
    """tira o resto de fundo branco que ficou grudado por fora do contorno"""
    for _ in range(2):
        s = o[..., 3] > 0; p = np.pad(s, 1); v = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]; b = o[..., :3].min(2) > claro; o[s & b & (v < 4)] = 0
    return o
for k, (nx, ny) in GRADE.items():
    p = os.path.join(AQUI, "arte", "balanca", k + ".png"); im = Image.open(p).convert("RGBA"); o = np.array(im)
    if im.size != (nx, ny): o = limpa(le(im, nx, ny), 130 if k in ("balancam", "balancaf", "bal_typhon", "bal_lethe", "bal_sylphora", "bal_nerona") else 236); Image.fromarray(o).save(p, optimize=True)
    if ny < 200: o = o.repeat(2, 0).repeat(2, 1)
    z = 2
    n = o.shape[0]; g = np.zeros((n, n, 4), np.uint8); e = (n - o.shape[1]) // 2; g[:, e:e + o.shape[1]] = o
    c = int(n * .47) // z * z; b = g.copy(); b[:c] = 0; b[z:c] = g[:c - z]   # respira: o tronco desce um pixel
    Image.fromarray(np.concatenate([g, b], 1)).save(os.path.join(S, k + "-frente.png"), optimize=True); print(k, n)
