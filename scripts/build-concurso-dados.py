#!/usr/bin/env python3
"""Dados dos concursos, da PokéAPI: categoria oficial e papel de cada golpe, e o sabor das frutas.
Saída: scripts/concurso-dados-v8.js. Golpe: "<categoria><papel><tipo em 2 letras>".
categoria e=Estilo b=Beleza f=Fofura a=Astúcia t=Força -=sem categoria oficial (vale a do tipo)
papel: g golpe grande · n normal · r rápido ou fraco · u anima · x abala · p protege · c clima e campo"""
import json, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
def get(u):
    u = u if u.startswith("http") else "https://pokeapi.co/api/v2/" + u; er = None
    for k in range(4):   # de vez em quando a API devolve uma resposta vazia: espera e tenta de novo
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "ficha-pokemon-build/1.0"}), timeout=30))
            if "results" in d or "name" in d: return d
        except Exception as e: er = e
        time.sleep(1 + k * 2)
    print("sem resposta:", u, er); return None
CT = dict(cool="e", beauty="b", cute="f", smart="a", tough="t")
def papel(m):
    me = m.get("meta") or {}; c = (me.get("category") or {}).get("name", ""); n = m["name"]; pw = m["power"] or 0; tg = m["target"]["name"]
    if m["damage_class"]["name"] != "status": return "g" if pw >= 100 or n in ("seismic-toss",) else "r" if (0 < pw < 60 and (me.get("max_hits") or 1) < 2) or m["priority"] > 0 else "n"
    if c in ("heal",) or n in ("protect", "detect", "endure", "substitute", "kings-shield", "spiky-shield", "baneful-bunker", "obstruct", "silk-trap", "burning-bulwark", "wide-guard", "quick-guard", "crafty-shield", "mat-block", "safeguard", "aromatherapy", "heal-bell", "rest", "wish", "aqua-ring", "ingrain", "reflect", "light-screen", "aurora-veil", "mist", "lucky-chant", "magic-coat"): return "p"
    if c in ("whole-field-effect", "field-effect") or "terrain" in n or n in ("rain-dance", "sunny-day", "sandstorm", "hail", "snowscape", "chilly-reception", "trick-room", "tailwind", "stealth-rock", "spikes", "toxic-spikes", "sticky-web", "gravity", "wonder-room", "magic-room"): return "c"
    up = sum(s["change"] for s in m["stat_changes"])
    if (tg.startswith("user") or "ally" in tg or "allies" in tg) and up > 0 or n in ("focus-energy", "charge", "conversion", "conversion-2", "transform", "celebrate", "happy-hour", "splash", "teleport", "metronome", "mimic", "sketch", "helping-hand", "geomancy", "stockpile", "belly-drum"): return "u"
    return "x"
def um(r):
    m = get(r["url"])
    if not m: return r["name"], ""
    return m["name"], (CT.get((m.get("contest_type") or {}).get("name"), "-") + papel(m) + m["type"]["name"][:2])
if __name__ == "__main__":
    L = get("move?limit=2000")["results"]; L = [r for r in L if int(r["url"].rstrip("/").split("/")[-1]) < 10000]
    with ThreadPoolExecutor(6) as ex: M = {k: v for k, v in ex.map(um, L) if v}; F = list(ex.map(lambda r: get(r["url"]), get("berry?limit=100")["results"]))
    S = dict(spicy=0, dry=1, sweet=2, bitter=3, sour=4); B = {}
    for b in filter(None, F):
        v = [0] * 5
        for q in b["flavors"]: v[S[q["flavor"]["name"]]] = q["potency"]
        B[b["item"]["name"]] = v
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "concurso-dados-v8.js"), "w").write('/* gerado por scripts/build-concurso-dados.py (PokéAPI): não editar à mão */\n(function(r){r.hhConcursoDados={G:' + json.dumps(dict(sorted(M.items())), separators=(",", ":")) + ",F:" + json.dumps(B, separators=(",", ":")) + '};if(typeof module!=="undefined")module.exports=r.hhConcursoDados;})(typeof window!=="undefined"?window:globalThis);\n')
    from collections import Counter
    print(len(M), Counter(v[0] for v in M.values()), Counter(v[1] for v in M.values()), len(B), {k: M.get(k) for k in ("ice-beam", "swords-dance", "hyper-beam", "growl", "protect", "rain-dance", "quick-attack", "fissure", "moonblast", "dragon-dance")}, B["cheri-berry"], B["oran-berry"])
