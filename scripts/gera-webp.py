#!/usr/bin/env python3
"""Folhas de sprites em WebP sem perda, em assets/webp/. O PNG de assets/ continua sendo a fonte: quem muda uma folha
roda este script depois, e tests/webp.test.cjs avisa quando alguma ficou para trás."""
import glob, hashlib, json, os
from PIL import Image, ImageChops
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
PASTAS = ["world", "chalet", "pory", "treinadores", "concurso", "cozinha", "fx"]; M = "assets/webp/lista.json"
velho = json.load(open(M)) if os.path.exists(M) else {}; novo = {}; antes = depois = 0
for d in PASTAS:
    for f in sorted(glob.glob(f"assets/{d}/**/*.png", recursive=True)):
        k = f[7:-4]; h = hashlib.sha1(open(f, "rb").read()).hexdigest()[:12]; o = f"assets/webp/{k}.webp"; novo[k] = h
        if velho.get(k) != h or not os.path.exists(o):
            os.makedirs(os.path.dirname(o), exist_ok=True); im = Image.open(f).convert("RGBA"); im.save(o, "WEBP", lossless=True, quality=80, method=4, exact=True)
            v = Image.open(o).convert("RGBA"); assert v.size == im.size and ImageChops.difference(v, im).getbbox(alpha_only=False) is None, f
        antes += os.path.getsize(f); depois += os.path.getsize(o)
for f in glob.glob("assets/webp/**/*.webp", recursive=True):
    if f[12:-5] not in novo: os.remove(f)
json.dump(novo, open(M, "w"), indent=0, sort_keys=True); print(len(novo), "folhas", antes // 1024, "KB →", depois // 1024, "KB")
