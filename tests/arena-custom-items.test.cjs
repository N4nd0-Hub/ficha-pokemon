const test = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("../scripts/arena-engine-v7.js");
const { interpret, vesselTypes, vesselOf } = require("../scripts/item-rules-v7.js");

function statDice(v) { v = Number(v || 0); if (v < 50) return { dice: 0, fixed: 0 }; if (v <= 75) return { dice: 1, fixed: 0 }; if (v <= 100) return { dice: 2, fixed: 0 }; return { dice: 3, fixed: 0 }; }
function powerToDice(p) { p = Number(p || 0); if (p <= 0) return "—"; if (p <= 40) return "2d6"; return "4d6"; }
const eng = (rand = () => 0.5) => create({ statDice, powerToDice, typeMultiplier: () => 1, normalizeType: x => x, rand });
const mon = (name, extra = {}) => ({ name, types: ["Normal"], stats: { hp: 300, atk: 80, def: 80, spa: 60, spd: 60, spe: 80 }, maxHp: 300, moves: [{ name: "Tackle", type: "Normal", category: "Physical", power: 40, accuracy: 100 }], ...extra });

test("Receptáculo: tipo secundário vira o do item; se já tem, fica mono", () => {
  assert.equal(vesselOf({ name: "Vessel Water" }), "Water");
  assert.equal(vesselOf({ name: "Receptáculo de Fogo" }), "Fire");
  assert.equal(vesselOf({ name: "Pedra", fx: { vessel: "Dragon" } }), "Dragon");
  assert.deepEqual(vesselTypes(["Bug", "Water"], "Water"), ["Water"]);
  assert.deepEqual(vesselTypes(["Electric"], "Water"), ["Electric", "Water"]);
  assert.deepEqual(vesselTypes(["Fire", "Flying"], "Water"), ["Fire", "Water"]);
});

test("Darkest Dust: inimigos perdem Precisão enquanto quem segura está em campo", () => {
  assert.equal(interpret({ name: "Darkest Dust" }).battle.auraAcc, 10);
  const run = (item) => {
    const e = eng();
    const bt = e.newBattle({ id: "x", format: 6, p1: { id: "A", name: "A", team: [mon("A")] }, p2: { id: "B", name: "B", team: [mon("B", item ? { item } : {})] } });
    e.submit(bt, "p1", { kind: "move", idx: 0 }); e.submit(bt, "p2", { kind: "move", idx: 0 });
    return e.resolve(bt).find(x => x.k === "move" && x.side === "p1");
  };
  const plain = run(null), dusty = run({ name: "Darkest Dust" });
  assert.ok(plain.acc != null && dusty.acc != null, "precisão calculada");
  assert.equal(plain.acc - dusty.acc, 10);
});

test("efeitos escolhidos na Mochila (fx) viram efeito de batalha", () => {
  const r = interpret({ name: "Pena Mística", fx: { stat: "spe", statX: 1.5, qdType: "Fire", qdN: 1, crit: 1, endHeal: 1 / 16, foeAcc: 10 } });
  assert.deepEqual(r.battle.statMult, { spe: 1.5 });
  assert.deepEqual(r.battle.typeQD, { types: ["Fire"], n: 1 });
  assert.equal(r.battle.crit, 1);
  assert.equal(r.battle.foeAcc, 10);
  assert.ok(r.held);
});

test("textos de itens da mesa: Tide Vessel e Bracelet of Agility", () => {
  assert.equal(interpret({ name: "Tide Vessel", description: "o Pokémon ganha o tipo Water como tipo secundário" }).battle.vessel, "Water");
  const br = interpret({ name: "Bracelet of Agility", description: "Enquanto equipada, todos os Moves com prioridade causam +2d6 de dano, mas o usuário sofre −2 estágios de Defense durante o turno em que o bônus é aplicado." }).battle;
  assert.equal(br.priQD, 2); assert.equal(br.priDef, 2); assert.equal(br.allQD, undefined);
});
