#!/usr/bin/env python3
"""Gera assets/ency/dados.json (golpes, quem tem cada Ability, categoria das espécies em português) a partir dos csv públicos da PokéAPI.
Uso: build-ency-dados.py pasta_com_os_csv  (moves, move_flag_map, abilities, pokemon_abilities, pokemon_species_names de github.com/PokeAPI/pokeapi/data/v2/csv)
As categorias foram traduzidas à mão em dados-especie-pt.txt, na ordem alfabética do inglês."""
import csv, json, os, sys
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); R = lambda f: list(csv.DictReader(open(os.path.join(D, f + ".csv"))))
T = ["Normal", "Fighting", "Flying", "Poison", "Ground", "Rock", "Bug", "Ghost", "Steel", "Fire", "Water", "Grass", "Electric", "Psychic", "Ice", "Dragon", "Dark", "Fairy"]
F = {"1": "c", "8": "p", "9": "s", "16": "b", "15": "u", "17": "l", "18": "k", "21": "d", "13": "h", "2": "g", "3": "r"}; fl, M, A = {}, {}, {}
for r in R("move_flag_map"): r["move_flag_id"] in F and fl.setdefault(r["move_id"], []).append(F[r["move_flag_id"]])
for r in R("moves"):
    if int(r["type_id"]) <= 18: M[r["identifier"]] = [int(r["type_id"]) - 1, {"1": "s", "2": "p", "3": "e"}[r["damage_class_id"]], int(r["power"] or 0), int(r["accuracy"] or 0), int(r["pp"] or 0), int(r["priority"] or 0), "".join(sorted(fl.get(r["id"], [])))]
ab = {r["id"]: r["identifier"] for r in R("abilities")}
for r in R("pokemon_abilities"):
    if int(r["pokemon_id"]) <= 1025: A.setdefault(ab[r["ability_id"]], []).append(int(r["pokemon_id"]) * (1 if r["is_hidden"] == "0" else -1))
L = [r for r in R("pokemon_species_names") if r["local_language_id"] == "9"]; k = lambda r: r["genus"].replace(" Pokémon", "")
pt = dict(zip(sorted({k(r) for r in L}), open(os.path.join(H, "dados-especie-pt.txt")).read().strip().split("|"))); G, N = [""] * 1025, [""] * 1025
for r in L:
    i = int(r["pokemon_species_id"]) - 1
    if i < 1025: G[i], N[i] = pt[k(r)], r["name"]
json.dump({"t": T, "m": M, "a": A, "g": G, "n": N}, open(os.path.join(H, "../assets/ency/dados.json"), "w"), ensure_ascii=False, separators=(",", ":"))
