const test = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("../scripts/arena-engine-v7.js");
function statDice(v) { v = Number(v || 0); if (v < 50) return { dice: 0, fixed: 0 }; if (v <= 100) return { dice: 2, fixed: 0 }; return { dice: 3, fixed: 0 }; }
function powerToDice(p) { p = Number(p || 0); if (p <= 0) return "—"; if (p <= 40) return "2d6"; if (p <= 60) return "3d6"; if (p <= 80) return "4d6"; if (p <= 100) return "5d6"; return "6d6"; }
const typeMultiplier = () => 1;
const E = rand => create({ statDice, powerToDice, typeMultiplier, normalizeType: x => x, rand });
const mon = (name, types, stats, moves, ability = "") => ({ name, types, ability, abilityText: "", stats: { hp: 300, atk: 80, def: 80, spa: 80, spd: 80, spe: 80, ...stats }, maxHp: 300, moves });
const mv = (name, type, category, power, extra = {}) => ({ name, type, category, power, accuracy: 100, desc: "", ...extra });
const splash = mv("Splash", "Normal", "Status", 0), M = i => ({ kind: "move", idx: i });
function duel(a, b, rand = () => 0.5) { const e = E(rand); const bt = e.newBattle({ id: "t", format: 6, p1: { id: "A", name: "Ana", team: a }, p2: { id: "B", name: "Beto", team: b } }); return { e, bt }; }
const turn = (e, bt, a, b) => { e.submit(bt, "p1", a); e.submit(bt, "p2", b); return e.resolve(bt); };

test("Electric Surge cria o Electric Terrain por 5 rodadas e ele acaba sozinho", () => {
  const { e, bt } = duel([mon("Toga", ["Electric"], {}, [splash], "Electric Surge")], [mon("B", ["Normal"], {}, [splash])]);
  assert.equal(bt.terrain?.kind, "electric");
  for (let i = 0; i < 5; i++) turn(e, bt, M(0), M(0));
  assert.equal(bt.terrain, null);
});

test("Electric Terrain dá +1 QD a golpes Electric de quem está no chão e impede Sleep", () => {
  const tb = mv("Thunderbolt", "Electric", "Special", 90), spore = mv("Spore", "Grass", "Status", 0, { desc: "Faz o alvo dormir." });
  const dmg = ab => { const { e, bt } = duel([mon("A", ["Normal"], { spe: 120 }, [tb], ab)], [mon("B", ["Normal"], {}, [splash])]); return turn(e, bt, M(0), M(0)).find(x => x.k === "hit").amount; };
  assert.ok(dmg("Electric Surge") > dmg(""), "o terreno aumenta o dano");
  const { e, bt } = duel([mon("A", ["Normal"], {}, [splash], "Electric Surge")], [mon("B", ["Grass"], { spe: 120 }, [spore])], () => 0.1);
  turn(e, bt, M(0), M(0));
  assert.notEqual(e.activeState(bt, "p1").status, "slp");
});

test("Psychic Terrain bloqueia prioridade contra quem está no chão; Grassy Terrain cura no fim da rodada", () => {
  const quick = mv("Quick Attack", "Normal", "Physical", 40, { priority: 1 });
  { const { e, bt } = duel([mon("A", ["Psychic"], {}, [splash], "Psychic Surge")], [mon("B", ["Normal"], { spe: 120 }, [quick])]);
    const ev = turn(e, bt, M(0), M(0)); assert.ok(ev.some(x => x.k === "move" && x.side === "p2" && x.fail)); }
  { const tackle = mv("Tackle", "Normal", "Physical", 40);
    const { e, bt } = duel([mon("A", ["Grass"], {}, [splash], "Grassy Surge")], [mon("B", ["Normal"], { spe: 120 }, [tackle])]);
    const ev = turn(e, bt, M(0), M(0)); assert.ok(ev.some(x => x.k === "heal" && x.src === "Grassy Terrain")); }
});

test("Misty Terrain protege de status e Terrain Pulse muda de tipo", () => {
  const tox = mv("Toxic", "Poison", "Status", 0, { desc: "Envenena gravemente o alvo." });
  const { e, bt } = duel([mon("A", ["Fairy"], {}, [splash], "Misty Surge")], [mon("B", ["Normal"], { spe: 120 }, [tox])]);
  turn(e, bt, M(0), M(0));
  assert.equal(e.activeState(bt, "p1").status, null);
  const tp = mv("Terrain Pulse", "Normal", "Special", 50);
  const dmg = ab => { const { e: e2, bt: b2 } = duel([mon("A", ["Normal"], { spe: 120 }, [tp], ab)], [mon("B", ["Normal"], {}, [splash])]); return turn(e2, b2, M(0), M(0)).find(x => x.k === "hit").amount; };
  assert.ok(dmg("Electric Surge") > dmg(""), "Terrain Pulse dobra e vira Electric no terreno");
});

test("Rain Dance e Electric Terrain (golpe) coexistem", () => {
  const et = mv("Electric Terrain", "Electric", "Status", 0), rd = mv("Rain Dance", "Water", "Status", 0, { desc: "Invoca chuva por 5 turnos." });
  const { e, bt } = duel([mon("A", ["Electric"], { spe: 120 }, [et])], [mon("B", ["Water"], {}, [rd])]);
  turn(e, bt, M(0), M(0));
  assert.equal(bt.terrain?.kind, "electric"); assert.equal(bt.weather?.kind, "rain");
});
