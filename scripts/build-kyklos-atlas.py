#!/usr/bin/env python3
"""Folha de sprites de Kyklos, separada da do mundo: assets/world/atlas-k.png + scripts/world-atlas-k.js.
As coordenadas y vêm somadas de 8192: é assim que o motor sabe que a peça está na segunda folha."""
import os, sys, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
g = {"__name__": "base", "__file__": os.path.join(AQUI, "build-world-atlas.py")}
exec(compile(open(g["__file__"]).read(), g["__file__"], "exec"), g); velho = set(g["S"])
exec(compile(open(os.path.join(AQUI, "world_builds_k.py")).read(), "world_builds_k.py", "exec"), g); S = g["S"]; Image = g["Image"]; N = [n for n in S if n not in velho]
AW = 2048; items = sorted(((n, S[n]) for n in N), key=lambda t: (-t[1]["im"].height, -t[1]["im"].width)); place = {}; prat = []   # prateleiras: cada peça vai na primeira em que couber
y = 0
for n, s in items:
    w, h = s["im"].size; p = next((p for p in prat if p[1] >= h and p[2] + w < AW), None)
    if not p: p = [y, h, 0, []]; prat.append(p); y += h + 1
    # empilha em coluna dentro da prateleira quando sobra altura
    c = next((c for c in p[3] if c[1] >= w and c[2] + h <= p[1]), None)
    if c: place[n] = (c[0], p[0] + c[2]); c[2] += h + 1
    else: place[n] = (p[2], p[0]); p[3].append([p[2], w, h + 1]); p[2] += w + 1
A = Image.new("RGBA", (AW, y)); data = {}
for n, s in items:
    A.paste(s["im"], place[n]); w, h = s["im"].size; e = [place[n][0], place[n][1] + 8192, w, h, s["ax"], s["ay"], s["fw"], s["fd"]]; ex = {k: v for k, v in s.items() if k not in ("im", "ax", "ay", "fw", "fd")}; data[n] = e + ([ex] if ex else [])
assert y <= 6000, y
A.save("assets/world/atlas-k.png"); open("scripts/world-atlas-k.js", "w").write("/* gerado por scripts/build-kyklos-atlas.py */\n(function(r){const A=r.hhWorldAtlas||(typeof require==='function'?require('./world-atlas-data.js'):{});Object.assign(A," + json.dumps(data, separators=(",", ":")) + ");if(typeof module!=='undefined')module.exports=A;})(typeof window!=='undefined'?window:globalThis);\n")
print(A.size, len(data))
