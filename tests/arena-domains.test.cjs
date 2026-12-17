const test = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("../scripts/arena-engine-v7.js");

function statDice(v) { v = Number(v || 0); if (v < 50) return { dice: 0, fixed: 0 }; if (v <= 100) return { dice: 2, fixed: 0 }; return { dice: 3, fixed: 0 }; }
function powerToDice(p) { p = Number(p || 0); if (p <= 0) return "—"; if (p <= 40) return "2d6"; if (p <= 60) return "3d6"; if (p <= 80) return "4d6"; if (p <= 100) return "5d6"; return "6d6"; }
const CHART = { Fire: { Water: 0.5, Grass: 2 } };
const typeMultiplier = (t, defs) => defs.reduce((m, d) => m * (CHART[t]?.[d] ?? 1), 1);
const E = rand => create({ statDice, powerToDice, typeMultiplier, normalizeType: x => x, rand });
const mon = (name, types, stats, moves, ability = "") => ({ name, types, ability, abilityText: "", stats: { hp: 300, atk: 80, def: 80, spa: 80, spd: 80, spe: 80, ...stats }, maxHp: 300, moves });
const mv = (name, type, category, power) => ({ name, type, category, power, accuracy: 100, desc: "" });
const ember = mv("Flamethrower", "Fire", "Special", 90), tackle = mv("Tackle", "Normal", "Physical", 40), splash = mv("Splash", "Normal", "Status", 0);
const M = i => ({ kind: "move", idx: i }), S = i => ({ kind: "switch", idx: i });
function duel(a, b, rand) { const e = E(rand); const bt = e.newBattle({ id: "t", format: 6, p1: { id: "A", name: "Ana", team: a }, p2: { id: "B", name: "Beto", team: b } }); return { e, bt }; }
function turn(e, bt, a, b) { e.submit(bt, "p1", a); e.submit(bt, "p2", b); return e.resolve(bt); }

test("Firestorm invoca o Domínio das Chamas ao entrar e pode queimar quem está em campo", () => {
  const { e, bt } = duel([mon("Apex", ["Fire"], { spe: 120 }, [ember], "Firestorm")], [mon("Alvo", ["Grass"], {}, [splash]), mon("Reserva", ["Normal"], {}, [splash])], () => 0.1);
  assert.equal(bt.domain?.kind, "fire");
  assert.equal(bt.domain.owner, "Apex");
  assert.equal(e.activeState(bt, "p2").status, "brn", "50% de chance; com rolagem baixa queima");
});

test("quem entra com o Domínio ativo é queimado na hora; Fire é imune", () => {
  const { e, bt } = duel([mon("Apex", ["Fire"], { spe: 120 }, [splash], "Firestorm")], [mon("Alvo", ["Fire"], {}, [splash]), mon("Reserva", ["Normal"], {}, [splash])], () => 0.99);
  assert.equal(e.activeState(bt, "p2").status, null, "Fire não queima");
  turn(e, bt, M(0), S(1));
  assert.equal(e.activeMon(bt, "p2").name, "Reserva");
  assert.equal(e.activeState(bt, "p2").status, "brn");
});

test("golpes Fire ganham +30% de Power e podem causar Deep Burn", () => {
  const { e, bt } = duel([mon("Apex", ["Fire"], { spe: 120 }, [ember], "Firestorm")], [mon("Alvo", ["Normal"], {}, [splash])], () => 0.2);
  const ev = turn(e, bt, M(0), M(0));
  assert.ok(ev.some(x => x.k === "hit" && x.amount > 0));
  assert.equal(e.activeState(bt, "p2").status, "dbrn", "Burn vira Deep Burn com 40% de chance");
});

test("o Domínio acaba quando o dono sai de campo", () => {
  const { e, bt } = duel([mon("Apex", ["Fire"], { spe: 120 }, [splash], "Firestorm"), mon("Outro", ["Water"], {}, [splash])], [mon("Alvo", ["Normal"], {}, [splash])], () => 0.99);
  assert.ok(bt.domain);
  const ev = turn(e, bt, S(1), M(0));
  assert.equal(bt.domain, null);
  assert.ok(ev.some(x => x.k === "domain" && x.end));
});

test("o +30% de Power aumenta o dano dos golpes Fire", () => {
  const hit = ab => { const { e, bt } = duel([mon("Apex", ["Fire"], { spe: 120 }, [ember], ab)], [mon("Alvo", ["Normal"], {}, [splash])], () => 0.5); return turn(e, bt, M(0), M(0)).find(x => x.k === "hit").amount; };
  assert.ok(hit("Firestorm") > hit(""), "com o Domínio o golpe sobe de faixa de dados");
});
