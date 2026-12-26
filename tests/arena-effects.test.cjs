const test = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("../scripts/arena-engine-v7.js");
const R = require("../scripts/arena-rules-v7.js");

function statDice(v) { v = Number(v || 0); if (v < 50) return { dice: 0, fixed: 0 }; if (v <= 75) return { dice: 1, fixed: 0 }; if (v <= 100) return { dice: 2, fixed: 0 }; if (v <= 125) return { dice: 3, fixed: 0 }; if (v <= 150) return { dice: 4, fixed: 0 }; if (v <= 175) return { dice: 5, fixed: 0 }; return { dice: 6, fixed: Math.floor((v - 175) / 15) }; }
function powerToDice(p) { p = Number(p || 0); if (p <= 0) return "—"; if (p <= 20) return "1d6"; if (p <= 40) return "2d6"; if (p <= 60) return "3d6"; if (p <= 80) return "4d6"; if (p <= 100) return "5d6"; return "6d6"; }
const CHART = { Water: { Fire: 2, Water: 0.5 }, Fire: { Water: 0.5 }, Electric: { Ground: 0 }, Fighting: { Normal: 2 } };
const typeMultiplier = (t, defs) => defs.reduce((m, d) => m * (CHART[t]?.[d] ?? 1), 1);
const E = (rand = () => 0.5) => create({ statDice, powerToDice, typeMultiplier, normalizeType: x => x, rand });
const mon = (name, types, stats, moves, ability = "", abilityText = "") => ({ name, types, ability, abilityText, stats: { hp: 200, atk: 100, def: 60, spa: 60, spd: 60, spe: 80, ...stats }, maxHp: stats.hp || 200, moves });
const mv = (name, type, category, power, desc = "", accuracy = 90) => ({ name, type, category, power, accuracy, desc });
const tackle = mv("Tackle", "Normal", "Physical", 40);
function duel(a, b, rand) { const e = E(rand); const bt = e.newBattle({ id: "t", format: 6, p1: { id: "A", name: "Ana", team: a }, p2: { id: "B", name: "Beto", team: b } }); return { e, bt }; }
function turn(e, bt, a, b) { e.submit(bt, "p1", a); e.submit(bt, "p2", b); return e.resolve(bt); }
const M = i => ({ kind: "move", idx: i });

test("lê estágios e status escritos nos golpes", () => {
  assert.deepEqual(R.parseMove({ name: "X", desc: "Reduz o Sp. Atk do alvo em 1 estágio.", category: "Physical" }).stages.map(s => [s.who, s.stat, s.n]), [["foe", "spa", -1]]);
  assert.deepEqual(R.parseMove({ name: "Y", desc: "Aumenta Sp. Atk, Sp. Def e Speed do usuário em 1 estágio cada.", category: "Status" }).stages.map(s => s.stat), ["spa", "spd", "spe"]);
  const bb = R.parseMove({ name: "Bubble Beam", desc: "10% de chance de reduzir a Speed do alvo em 1 estágio.", category: "Special" });
  assert.equal(bb.stages[0].chance, 10);
  const bs = R.parseMove({ name: "Body Slam", desc: "30% de chance de Paralisar.", category: "Physical" });
  assert.deepEqual(bs.status, [{ who: "foe", st: "par", chance: 30 }]);
  assert.equal(R.parseMove({ name: "Rain Dance", desc: "Invoca chuva por 5 turnos.", category: "Status" }).weather.kind, "rain");
  assert.equal(R.parseMove({ name: "Twin Sting", desc: "Move Multi-Hit de 2 acertos fixos.", category: "Physical" }).hits.max, 2);
  assert.equal(R.parseMove({ name: "Waterfall", desc: "20% de chance de fazer o alvo hesitar (Flinch).", category: "Physical" }).flinch, 20);
  assert.equal(R.parseMove({ name: "Focus Energy", desc: "aumenta a taxa de crítico em 2 estágios até sair de campo.", category: "Status" }).selfCrit, 2);
});

test("Bulk Up dá +1 Attack que vira dado de dano; Growl tira Attack do alvo", () => {
  const bulk = mv("Bulk Up", "Fighting", "Status", 0, "Aumenta Attack e Defense do usuário em 1 estágio.");
  const growl = mv("Growl", "Normal", "Status", 0, "Reduz o Attack do alvo em 1 estágio.", null);
  const { e, bt } = duel([mon("A", ["Fighting"], { atk: 100, spe: 100 }, [bulk, tackle])], [mon("B", ["Normal"], { spe: 1 }, [growl])]);
  const ev = turn(e, bt, M(0), M(0));
  const st = ev.filter(x => x.k === "stage");
  assert.deepEqual(st.map(x => [x.side, x.stat, x.applied]), [["p1", "atk", 1], ["p1", "def", 1], ["p1", "atk", -1]]);
  assert.equal(e.stageTotal(e.activeState(bt, "p1"), "atk"), 0);
  // +1 é permanente, −1 dura 3 rodadas
  turn(e, bt, M(0), M(0)); turn(e, bt, M(0), M(0));
  assert.equal(e.stageTotal(e.activeState(bt, "p1"), "atk"), 1, "depois de 3 rodadas sobram +3 −2 = ... (as reduções expiram)");
});

test("status: veneno tira HP no fim do turno e Elétrico não paralisa", () => {
  const sting = mv("Poison Sting", "Poison", "Physical", 15, "100% de chance de causar Poison.");
  const tw = mv("Thunder Wave", "Electric", "Status", 0, "Paralisa o alvo.", 90);
  const { e, bt } = duel([mon("A", ["Poison"], { spe: 100 }, [sting, tw])], [mon("B", ["Electric"], { spe: 1 }, [mv("Splash", "Normal", "Status", 0, "Nada acontece.")])], () => 0.3);
  const ev = turn(e, bt, M(0), M(0));
  assert.ok(ev.some(x => x.k === "status" && x.st === "psn" && !x.fail));
  assert.ok(ev.some(x => x.k === "sdmg" && x.src === "psn"));
  const { e: e2, bt: b2 } = duel([mon("A", ["Normal"], { spe: 100 }, [tw])], [mon("B", ["Electric"], { spe: 1 }, [tackle])], () => 0.3);
  const ev2 = turn(e2, b2, M(0), M(0));
  assert.ok(ev2.some(x => x.k === "status" && x.fail === "type"));
});

test("chuva: Water +1d6 e ability de chuva soma mais 1d6", () => {
  const rain = mv("Rain Dance", "Water", "Status", 0, "Invoca chuva por 5 turnos.");
  const punch = mv("Aqua Punch", "Water", "Physical", 60, "");
  const hydro = "Quando Machop acerta um ataque físico do tipo Fighting, ele ganha +1 Estágio de Speed. Durante chuva ou submerso, seus ataques do tipo Water causam +1d6 de dano.";
  const { e, bt } = duel([mon("Machop", ["Fighting"], { atk: 100, spe: 100 }, [rain, punch], "Hydro Rush", hydro)], [mon("B", ["Normal"], { spe: 1, def: 60 }, [mv("Splash", "Normal", "Status", 0, "Nada.")])]);
  turn(e, bt, M(0), M(0));
  const hit = turn(e, bt, M(1), M(0)).find(x => x.k === "hit");
  // Power 60 = 3d6; Atk 100 = 2d6; chuva +1d6; Hydro Rush +1d6; Def 60 = −1d6 → 6d6
  assert.equal(hit.dice, 6);
  assert.ok(hit.notes.some(n => /Chuva/.test(n)));
});

test("Command Pheromone: +1 Attack para o time todo, mesmo quem está fora de campo", () => {
  const txt = "Formiral emite feromônios.\n• Ao entrar em campo, todos os aliados (mesmo os que estão fora de campo) ganham +1 estágio de Attack, até o máximo de +3.\n• Inimigos recebem −1 estágio de Precisão durante o primeiro turno.\n• Quando Formiral derrota um oponente, recupera 10% do HP máximo (moral elevada).";
  const { e, bt } = duel([mon("Formiral", ["Bug"], {}, [tackle], "Command Pheromone", txt), mon("Reserva", ["Bug"], {}, [tackle])], [mon("B", ["Normal"], {}, [tackle])]);
  assert.equal(e.stageTotal(bt.sides.p1.team[1], "atk"), 1, "reserva ganhou +1");
  assert.equal(e.stageTotal(e.activeState(bt, "p2"), "acc"), -1);
  turn(e, bt, { kind: "switch", idx: 1 }, M(0));
  assert.equal(e.stageTotal(e.activeState(bt, "p1"), "atk"), 1, "continua depois de trocar");
  assert.equal(e.stageTotal(e.activeState(bt, "p2"), "acc"), 0, "−1 de Precisão só no primeiro turno");
});

test("Royal Field: campo de 3 turnos, −1 Speed no inimigo, cura 1/16 e Bug +1 dado da QD", () => {
  const txt = "Ao entrar em campo, cria o Campo Real por 3 turnos:\n• Aliados recuperam 1d6 de HP no fim de cada turno.\n• Inimigos recebem −1 estágio de Speed.\n• Moves Bug ou Fairy de Beecrown causam +1d6 de dano.";
  const buzz = mv("Bug Buzz", "Bug", "Special", 90, "");
  const { e, bt } = duel([mon("Beecrown", ["Bug", "Rock"], { spa: 100, hp: 200 }, [buzz], "Royal Field", txt)], [mon("B", ["Normal"], { spd: 60 }, [tackle])]);
  assert.equal(bt.sides.p1.field.royal, 3);
  assert.equal(e.stageTotal(e.activeState(bt, "p2"), "spe"), -1);
  const ev = turn(e, bt, M(0), M(0));
  const hit = ev.find(x => x.k === "hit" && x.side === "p2");
  assert.ok(hit.notes.includes("Campo Real +1 QD"));
  assert.ok(ev.some(x => x.k === "heal" && x.side === "p1" && x.src === "Campo Real") || e.activeState(bt, "p1").hp === 200);
  assert.equal(bt.sides.p1.field.royal, 2);
});

test("Toxic Shell envenena quem bate fisicamente e Swagger Drive entra com +1 Attack", () => {
  const shell = "Quando Venoskor recebe dano de um Move físico direto, há 35% de chance de envenenar o atacante (Poison).";
  const { e, bt } = duel([mon("Pompadon", ["Fighting"], { spe: 100 }, [tackle], "Swagger Drive", "• Sempre que entra em campo, ganha +1 estágio de Attack.")], [mon("Venoskor", ["Bug", "Poison"], { spe: 1 }, [mv("Splash", "Normal", "Status", 0, "Nada.")], "Toxic Shell", shell)], () => 0.2);
  assert.equal(e.stageTotal(e.activeState(bt, "p1"), "atk"), 1);
  const ev = turn(e, bt, M(0), M(0));
  assert.ok(ev.some(x => x.k === "status" && x.side === "p1" && x.st === "psn"));
});

test("Flinch faz o alvo perder a ação e Sleep impede de agir", () => {
  const fall = mv("Waterfall", "Water", "Physical", 80, "100% de chance de fazer o alvo hesitar (Flinch).");
  const { e, bt } = duel([mon("A", ["Water"], { spe: 100 }, [fall])], [mon("B", ["Normal"], { spe: 1 }, [tackle])]);
  const ev = turn(e, bt, M(0), M(0));
  assert.ok(ev.some(x => x.k === "cant" && x.reason === "flinch"));
  const hyp = mv("Hypnosis", "Psychic", "Status", 0, "Faz o alvo dormir (Sleep).", 60);
  const s = duel([mon("A", ["Psychic"], { spe: 100 }, [hyp])], [mon("B", ["Normal"], { spe: 1 }, [tackle])], () => 0.1);
  const ev2 = turn(s.e, s.bt, M(0), M(0));
  assert.ok(ev2.some(x => x.k === "status" && x.st === "slp"));
  assert.ok(ev2.some(x => x.k === "cant" && x.reason === "slp"));
});

test("Precisão tem teto de 90% e −1 de Precisão reduz a chance", () => {
  const sure = mv("Strike", "Normal", "Physical", 40, "", 100);
  const { e, bt } = duel([mon("A", ["Normal"], { spe: 100 }, [sure])], [mon("B", ["Normal"], { spe: 1 }, [tackle])], () => 0.93);
  const m = turn(e, bt, M(0), M(0)).find(x => x.k === "move" && x.side === "p1");
  assert.equal(m.acc, 90); assert.equal(m.miss, true);
});

test("dano experimental (QD): dados pelo Poder, dado pela diferença de Qualidade", () => {
  const surf = mv("Surf", "Water", "Special", 90, "");
  const e = E(() => 0.4);
  const a = { ...mon("Água", ["Water"], { spa: 100, spe: 100 }, [surf]), level: 50 };
  const b = mon("Fogo", ["Fire"], { spd: 110, spe: 1 }, [tackle]);
  const bt = e.newBattle({ id: "m", format: 1, damage: "matrix", p1: { id: "A", name: "A", team: [a] }, p2: { id: "B", name: "B", team: [b] } });
  assert.equal(bt.damage, "matrix");
  const hit = turn(e, bt, M(0), M(0)).find(x => x.k === "hit" && x.side === "p2");
  // Poder 90 = 5 dados; Q2 contra Q3 → d4; super efetivo → 6 dados e d6; STAB +1 dado da QD; nível 50 → +10
  assert.equal(hit.expr, "7d6 +10");
  assert.equal(hit.qd, "d6");
});

test("Swords Dance (rework) não faz o usuário dormir nem congelar; só dobra o próximo físico", () => {
  const sd = mv("Swords Dance", "Normal", "Status", 0, "O usuário entra em Postura Ofensiva até o fim do próximo turno. O primeiro move Físico de dano usado no próximo turno causa o dobro do dano final. Após ativar a dobra, acertando ou errando, o efeito termina. Se o usuário ficar Incapacitado por Sleep, Freeze ou Flinch antes de atacar, o efeito é perdido.", 0);
  const fx = R.parseMove(sd);
  assert.deepEqual(fx.status, []); assert.equal(fx.flinch, 0); assert.equal(fx.nextDouble, "physical");
  const { e, bt } = duel([mon("Scizor", ["Normal"], {}, [sd, tackle])], [mon("Alvo", ["Normal"], { spe: 10 }, [tackle])]);
  turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  const me = bt.sides.p1.team[0];
  assert.equal(me.status, null);
  assert.equal(me.nextDouble, "physical");
});

test("King's Shield com nome do PokéAPI (Kings Shield) bloqueia o dano e pune contato com −1 Attack", () => {
  const ks = mv("Kings Shield", "Steel", "Status", 0, "Protege o usuário de ataques. Quem fizer contato tem o Attack reduzido em 1 estágio.", 0);
  const { e, bt } = duel([mon("Aegislash", ["Normal"], { spe: 10 }, [ks])], [mon("Atacante", ["Normal"], { spe: 90 }, [tackle])]);
  const evs = turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  assert.equal(bt.sides.p1.team[0].hp, bt.sides.p1.team[0].maxHp);
  assert.ok(evs.some(x => x.k === "blocked" && x.side === "p1"));
  const st = bt.sides.p2.team[0].stages.filter(x => x.stat === "atk").reduce((a, x) => a + x.n, 0);
  assert.equal(st, -1);
  const own = bt.sides.p1.team[0].stages.filter(x => x.stat === "atk").reduce((a, x) => a + x.n, 0);
  assert.equal(own, 0);
});

test("Ability escrita: Sneak Bush faz o golpe com invulnerabilidade (Dig) ser crítico automático", () => {
  const dig = mv("Dig", "Ground", "Physical", 80, "O usuário cava no primeiro turno e ataca no segundo.", 100);
  const txt = "Quando utiliza moves que causam períodos de invulnerabilidade, o dano causado por esse move é considerado crítico automático.";
  const { e, bt } = duel([mon("Verkjerk", ["Normal"], { spe: 90 }, [dig, tackle], "Sneak Bush", txt)], [mon("Alvo", ["Normal"], { spe: 10 }, [tackle])], () => 0.5);
  turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  const evs = turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  const hit = evs.find(x => x.k === "move" && x.side === "p1" && x.amount > 0) || evs.find(x => x.side === "p1" && x.crit != null);
  assert.ok(hit && hit.crit, JSON.stringify(evs.filter(x => x.side === "p1")));
  // Tackle não é crítico automático
  const evs2 = turn(e, bt, { kind: "move", idx: 1 }, { kind: "move", idx: 0 });
  const t = evs2.find(x => x.side === "p1" && x.crit != null);
  assert.ok(t && !t.crit);
});

test("Ability escrita: bônus e redução em dados da QD por condição", () => {
  const a = R.parseAbility("Iron Fist", "Punching Moves causam +2 dados da QD de dano. Golpes físicos contra o usuário sofrem −1 dado da QD de dano. Golpes Flying ganham prioridade +1.");
  assert.deepEqual(a.dmgBoost, [{ dice: 2, cond: { punch: true } }]);
  assert.deepEqual(a.guard, [{ dice: 1, cond: { cat: "physical" } }]);
  assert.equal(a.prio[0].n, 1);
  const j = R.parseAbility("Jaw", "Bite, Crunch, Ice Fang, Thunder Fang, Fire Fang e Jaw Lock recebem +1 dado da QD de dano.");
  const jl=(j.leitor||[])[0];
  assert.ok(j.dmgBoost.length ? j.dmgBoost[0].cond.bite : jl.f.mordida && jl.ef[0].k==="dado" && jl.ef[0].n===1);
});

test("Golpe exclusivo com invulnerabilidade pelo texto (Ambush) some no 1º turno e acerta no 2º", () => {
  const amb = mv("Ambush", "Grass", "Physical", 80, "User digs under a bush, dodging all attacks, and hits next turn.", 100);
  const { e, bt } = duel([mon("Verkjerk", ["Normal"], { spe: 90 }, [amb])], [mon("Alvo", ["Normal"], { spe: 10 }, [tackle])], () => 0.5);
  const t1 = turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  assert.equal(bt.sides.p1.team[0].hp, bt.sides.p1.team[0].maxHp, "ninguém acerta quem está escondido");
  assert.ok(t1.some(x => x.k === "move" && x.side === "p2" && x.miss));
  const before = bt.sides.p2.team[0].hp;
  turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  assert.ok(bt.sides.p2.team[0].hp < before);
});

test("Mecânica escolhida no formulário vale mesmo sem texto", () => {
  const fx = R.parseMove({ name: "Golpe X", category: "Physical", description: "", mechanic: "semi-fly", priority: 1 });
  assert.equal(fx.mech.semi, "fly"); assert.equal(fx.priority, 1);
});

test("Revival Blessing revive um desmaiado com metade do HP, uma vez por batalha", () => {
  const rb = mv("Revival Blessing", "Normal", "Status", 0, "Revive um Pokémon desmaiado do time com metade do HP.", null);
  const big = mv("Big Hit", "Normal", "Physical", 250, "", 100);
  const { e, bt } = duel(
    [mon("Rabsca", ["Bug"], { spe: 90, hp: 300 }, [rb, tackle]), mon("Caído", ["Normal"], { hp: 120 }, [tackle]), mon("Outro", ["Normal"], { hp: 200 }, [tackle])],
    [mon("Alvo", ["Normal"], { spe: 10 }, [tackle])], () => 0.5);
  const sd = bt.sides.p1;
  sd.team[1].fainted = true; sd.team[1].hp = 0; sd.team[2].fainted = true; sd.team[2].hp = 0;
  e.submit(bt, "p1", { kind: "move", idx: 0, revive: 1 }); e.submit(bt, "p2", { kind: "move", idx: 0 });
  const evs = e.resolve(bt);
  const ev = evs.find(x => x.k === "revive");
  assert.ok(ev && ev.idx === 1, JSON.stringify(evs));
  assert.equal(sd.team[1].fainted, false);
  assert.equal(sd.team[1].hp, Math.floor(sd.team[1].maxHp / 2));
  assert.equal(e.view(bt, "p1").revivalUsed, true);
  // segunda vez falha
  e.submit(bt, "p1", { kind: "move", idx: 0, revive: 2 }); e.submit(bt, "p2", { kind: "move", idx: 0 });
  const evs2 = e.resolve(bt);
  assert.ok(!evs2.some(x => x.k === "revive"));
  assert.ok(evs2.some(x => x.k === "move" && x.side === "p1" && x.fail));
  assert.equal(sd.team[2].fainted, true);
});

test("Escala por atributo/estágio e bônus no turno de entrada (Overdrive Crash / Overdrive Instinct)", () => {
  const oc = mv("Overdrive Crash", "Bug", "Physical", 120, "Liga o motor de seu corpo e entra em \"Embalo\". Para cada 100 de Velocidade, aumenta em +1QD de qualidade do golpe.", 100);
  const fx = R.parseMove(oc);
  assert.deepEqual(fx.scale, [{ per: 100, stat: "spe", n: 1, kind: "step" }]);
  const txt = "Ao entrar em campo, Accelhoppr recebe +2 estágios de Speed. Para cada estágio positivo de Speed, seus golpes recebe +1 QD. Se atacar no mesmo turno em que entra, o golpe ganha +2 dados extras.";
  const a = R.parseAbility("Overdrive Instinct", txt);
  assert.equal(a.onEnter.stages[0]?.n ?? a.leitor[0].ef[0].n, 2);
  assert.deepEqual(a.scale, [{ perStage: true, neg: false, stat: "spe", n: 1, kind: "dice" }]);
  assert.deepEqual(a.entryTurn, { n: 2, kind: "dice" });
  const { e, bt } = duel([mon("Accelhoppr", ["Bug"], { spe: 210, atk: 120 }, [oc], "Overdrive Instinct", txt)], [mon("Alvo", ["Normal"], { spe: 10, hp: 900 }, [tackle])], () => 0.5);
  const evs = turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  const hit = evs.find(x => x.k === "hit" && x.side === "p2");
  const notes = (hit.notes || []).join(" | ");
  assert.ok(/Overdrive Crash \+3 degraus \(Speed 420, máx\. \+3\)/.test(notes), notes);
  assert.ok(/Overdrive Instinct \+2 QD \(2 estágios de Speed\)/.test(notes), notes);
  assert.ok(/acabou de entrar/.test(notes), notes);
  const evs2 = turn(e, bt, { kind: "move", idx: 0 }, { kind: "move", idx: 0 });
  const n2 = (evs2.find(x => x.k === "hit" && x.side === "p2").notes || []).join(" | ");
  assert.ok(!/acabou de entrar/.test(n2), n2);
});

test("Contrary inverte estágios (Close Combat sobe as defesas) e Simple dobra", () => {
  const cc = mv("Close Combat", "Fighting", "Physical", 120, "Reduz a Defense e a Sp. Def do usuário em 1 estágio.");
  const growl = mv("Growl", "Normal", "Status", 0, "Reduz o Attack do alvo em 1 estágio.", null);
  const { e, bt } = duel([mon("Mega Staraptor", ["Fighting", "Flying"], { spe: 120 }, [cc], "Contrary")], [mon("B", ["Normal"], { hp: 900 }, [growl])]);
  turn(e, bt, M(0), M(0));
  const s = e.activeState(bt, "p1");
  assert.equal(e.stageTotal(s, "def"), 1);
  assert.equal(e.stageTotal(s, "spd"), 1);
  assert.equal(e.stageTotal(s, "atk"), 1, "o Growl vira +1 de Attack");
  const bulk = mv("Bulk Up", "Fighting", "Status", 0, "Aumenta Attack e Defense do usuário em 1 estágio.");
  const r = duel([mon("Simples", ["Normal"], { spe: 120 }, [bulk], "Simple")], [mon("B", ["Normal"], {}, [tackle])]);
  turn(r.e, r.bt, M(0), M(0));
  assert.equal(r.e.stageTotal(r.e.activeState(r.bt, "p1"), "atk"), 2);
});

test("Ability escrita: golpe sem efeito causa metade e imune cura 1/4 (Unbound Energy)", () => {
  const R = require("../scripts/arena-rules-v7.js");
  const ue = R.parseAbility("Unbound Energy", "Golpes não Efetivos causam metade do dano. E ao receber um golpe que é imune cura em 1/4 o HP.");
  assert.equal(ue.pierceImmune, 0.5);
  assert.equal(ue.immuneHeal, 25);
  const shock = mv("Thunder Shock", "Electric", "Special", 40, "", 100);
  // atacante com Unbound Energy acerta um Ground (imune a Electric)
  { const { e, bt } = duel([mon("Ue", ["Electric"], { spe: 120 }, [shock], "Unbound Energy", "Golpes não Efetivos causam metade do dano.")], [mon("Chão", ["Ground"], {}, [tackle])]);
    const ev = turn(e, bt, M(0), M(0)); const h = ev.find(x => x.k === "hit" && x.side === "p2"); assert.ok(h && h.amount > 0 && !h.immune, "o golpe passa pela imunidade"); }
  // defensor com a cura: Ground é imune a Electric
  { const { e, bt } = duel([mon("Raio", ["Electric"], { spe: 120 }, [shock])], [mon("Ue", ["Ground"], { hp: 200 }, [tackle], "Unbound Energy", "E ao receber um golpe que é imune cura em 1/4 o HP.")]);
    e.activeState(bt, "p2").hp = 100;
    const ev = turn(e, bt, M(0), M(0)); assert.ok(ev.some(x => x.k === "heal" && x.side === "p2" && x.amount === 50)); }
});

test("Ability escrita: golpes neutros recebidos causam só 2/4 do dano", () => {
  const R = require("../scripts/arena-rules-v7.js");
  const txt = "Golpes que forem neutros causam apenas 2/4 do dano. E ao receber um golpe que é imune cura em 1/4 o HP.";
  const ue = R.parseAbility("Unbound Energy", txt);
  assert.equal(ue.neutralGuard, 0.5); assert.equal(ue.immuneHeal, 25);
  const hit = (ab, t) => { const { e, bt } = duel([mon("A", ["Normal"], { spe: 120 }, [tackle])], [mon("B", ["Normal"], { hp: 900 }, [tackle], ab, t)], () => 0.5); return turn(e, bt, M(0), M(0)).find(x => x.k === "hit" && x.side === "p2"); };
  const with_ = hit("Unbound Energy", txt), without = hit("", "");
  assert.ok(with_.amount < without.amount, "o dano neutro cai pela metade");
});

test("golpe de dano que aumenta atributos vale para quem usa (Ancient Power, Silver Wind, Metal Claw…)", () => {
  const all = ["atk", "def", "spa", "spd", "spe"];
  const p = (name, desc, extra) => R.parseMove({ name, category: "Special", desc, ...extra }).stages;
  for (const name of ["Ancient Power", "Silver Wind", "Golpe Autoral"]) for (const desc of [
    "10% de chance de ganhar +1 Estágio em todos os atributos.\n",
    "Tem 10% chance de raise all of o usuário’s stats em 1 estágio.",
    "Possui 10% de chance de aumentar Attack, Defense, Sp.Atk, Sp.Def e Speed do usuário em +1 Estágio.",
    "Atinge o alvo e tem 10% de chance de aumentar todos os atributos em 1 estágio."]) {
    const fx = R.parseMove({ name, category: "Special", desc });
    if (!fx.stages.length) { const r = fx.leitor[0]; assert.equal(r.ch, 10); assert.equal(r.ef[0].k, "est"); assert.equal(r.ef[0].n, 1); assert.deepEqual(r.ef.flatMap(x => x.st === "all" ? all : [].concat(x.st)).sort(), [...all].sort()); continue; }
    const st = fx.stages;
    assert.ok(st.length && st.every(x => x.who === "self" && x.n === 1 && x.chance === 10), name + ": " + desc + JSON.stringify(st));
    assert.deepEqual(st.flatMap(x => x.stat === "all" ? all : [x.stat]), all);
  }
  assert.equal(p("Ancient Power", "Tem chance de aumentar todos os atributos do usuário em 1 estágio.")[0].chance, 10);
  assert.equal(p("Metal Claw", "10% de chance de ganhar +1 Estágio de Attack.")[0].who, "self");
  assert.deepEqual(p("Overheat", "Reduz Sp. Atk em 2 estágios.").map(x => [x.who, x.stat, x.n]), [["self", "spa", -2]]);
  assert.deepEqual(p("Scale Shot", "Boosts o usuário’s Velocidade and reduz their Defesa em 1 estágio after inflicting dano.").map(x => [x.who, x.stat, x.n]).sort(), [["self", "def", -1], ["self", "spe", 1]]);
  // continuam no alvo
  assert.equal(p("Psychic", "10% de chance de reduzir Sp. Def em 1 estágio.")[0].who, "foe");
  assert.equal(p("Autoral", "Aumenta o Attack do alvo em 1 estágio.")[0].who, "foe");
});

test("Ancient Power em batalha: o usuário sobe, o inimigo não; vale mesmo derrotando o alvo", () => {
  const anc = mv("Ancient Power", "Rock", "Special", 60, "10% de chance de ganhar +1 Estágio em todos os atributos.");
  for (const hp of [300, 1]) {
    const { e, bt } = duel([mon("A", ["Rock"], { spe: 200 }, [anc])], [mon("B", ["Normal"], { hp, spe: 1 }, [tackle]), mon("C", ["Normal"], {}, [tackle])], () => 0.05);
    const st = turn(e, bt, M(0), M(0)).filter(x => x.k === "stage" && x.applied > 0);
    assert.equal(st.length, 5); assert.ok(st.every(x => x.side === "p1"), JSON.stringify(st));
  }
});

test("Fell Stinger só aumenta Attack quando derrota o alvo", () => {
  const fs = mv("Fell Stinger", "Bug", "Physical", 50, "Aumenta o Ataque do usuário em 2 estágios se ele nocautear o alvo.");
  for (const [hp, n] of [[400, 0], [1, 1]]) {
    const { e, bt } = duel([mon("A", ["Bug"], { spe: 200 }, [fs])], [mon("B", ["Normal"], { hp, spe: 1 }, [tackle]), mon("C", ["Normal"], {}, [tackle])]);
    assert.equal(turn(e, bt, M(0), M(0)).filter(x => x.k === "stage" && x.side === "p1").length, n);
  }
});
