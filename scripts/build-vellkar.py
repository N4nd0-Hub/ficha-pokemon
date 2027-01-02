#!/usr/bin/env python3
"""Aureon Vellkar: a arte é a que o Mestre mandou (scripts/arte/vellkar-enviado.png, 96x128). Aqui só muda de tamanho.
Saída: assets/treinadores/vellkar-frente.png (batalha, 2 quadros) e vellkar-mapa.png (o mesmo desenho, reduzido para o mapa)."""
import os
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(AQUI, "..", "assets", "treinadores"); im = Image.open(os.path.join(AQUI, "arte", "vellkar-enviado.png")).convert("RGBA"); a = np.array(im); a[..., 3] = np.where(a[..., 3] > 110, 255, 0); a[a[..., 3] == 0] = 0
def cores(a, n):
    q = Image.fromarray(a[..., :3]).quantize(n, Image.MEDIANCUT, dither=0).convert("RGB"); o = np.array(q.convert("RGBA")); o[..., 3] = a[..., 3]; o[a[..., 3] == 0] = 0; return o
g = np.zeros((128, 128, 4), np.uint8); g[:, 16:112] = cores(a, 72); b = g.copy(); b[:70] = 0; b[1:70] = g[:69]; Image.fromarray(np.concatenate([g, b], 1)).save(os.path.join(S, "vellkar-frente.png"), optimize=True)
c = Image.fromarray(a).crop(Image.fromarray(a).getbbox()); h = 62; m = np.array(c.convert("RGBa").resize((round(c.width * h / c.height), h), Image.BOX).convert("RGBA")); m[..., 3] = np.where(m[..., 3] > 110, 255, 0); m[m[..., 3] == 0] = 0; m = cores(m, 48)
p = np.pad(m, ((1, 1), (1, 1), (0, 0))); s = p[..., 3] > 0; e = np.zeros_like(s); e[1:] |= s[:-1]; e[:-1] |= s[1:]; e[:, 1:] |= s[:, :-1]; e[:, :-1] |= s[:, 1:]; p[e & ~s] = (20, 16, 34, 255); Image.fromarray(p).save(os.path.join(S, "vellkar-mapa.png"), optimize=True); print(p.shape)
