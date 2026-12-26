"use strict";
// O que o leitor diz que entendeu tem que mudar a luta de verdade.
const test = require("node:test"), assert = require("node:assert/strict");
const L = require("../scripts/arena-leitor-v8.js"), P = require("../scripts/arena-prova-v8.js"), R = require("../scripts/arena-rules-v7.js"), ENG = require("../scripts/arena-engine-v7.js");
const AB = [
 "Ao entrar em campo, aumenta seu Attack em 1 estágio.",
 "Quando é atingido por um golpe físico de contato, o atacante perde 1 estágio de Speed por 3 rodadas.",
 "Quando for atingido por golpe Fire, ganha +1 estágio de Sp. Atk, no máximo 1 vez por turno.",
 "Seus golpes Water causam +2 dados da QD de dano durante chuva.",
 "É imune a golpes Ground e recupera 1/4 do HP máximo quando for atingido por um.",
 "Golpes de contato têm 30% de chance de causar Burn.",
 "Recupera 1/16 do HP máximo no fim de cada turno.",
 "No fim de cada turno, sob Sol forte, cura 1/8 do HP.",
 "Quando derrota um inimigo, recupera 25% do HP máximo e ganha +1 de Speed.",
 "Quando o HP cai para metade ou menos, ganha +2 estágios de Defense e Sp. Def, 1 vez por batalha.",
 "Enquanto estiver com 1/3 ou menos do HP, golpes Dark causam 50% a mais de dano.",
 "Golpes super efetivos contra ele causam 25% menos dano.",
 "Imune a Burn, Poison e Paralysis.",
 "Não pode ser envenenado.",
 "Inimigos não podem trocar de Pokémon.",
 "Quando entra em campo, invoca chuva por 5 turnos e coloca Stealth Rock no lado inimigo.",
 "O primeiro golpe recebido em cada turno causa -2 dados.",
 "Seu próximo golpe Electric causa +3 dados de dano após levar um golpe especial.",
 "Quando leva um golpe especial, o próximo golpe Electric causa +2 dados.",
 "Speed é dobrada na chuva.",
 "Ganha +50% de Attack se estiver queimado.",
 "Golpes Normal viram Ghost e recebem +20% de Power.",
 "Ignora as habilidades do alvo.",
 "Quando um inimigo erra um golpe, ganha +1 estágio de Evasion.",
 "Ao sair de campo, cura 1/3 do HP.",
 "Quando usa um golpe de som, reduz em 1 estágio a Sp. Def de todos os inimigos.",
 "Tem 20% de chance de paralisar quem encostar nele.",
 "Se for derrotado, causa 1/4 do HP máximo ao atacante.",
 "Aguenta um golpe fatal com 1 de HP uma vez por batalha.",
 "Golpes Dragon ganham prioridade +1 com o HP cheio.",
 "Quando um aliado é derrotado, ganha +1 em todos os atributos.",
 "O usuário não sofre dano de recuo.",
 "Defense não pode ser reduzida.",
 "Os golpes do usuário nunca erram.",
 "Transforma o ar em magia ancestral.",
 "Quando acerta um golpe Ice, congela o alvo com 10% de chance.",
 "Reduz a Defense dos inimigos em 1 estágio ao entrar em campo.",
 "Rouba o item do alvo ao acertar um golpe de contato.",
 "Quando recebe um golpe crítico, maximiza o Attack.",
 "Causa sono em todos os inimigos ao entrar em campo com 50% de chance.",
 "A cada turno os inimigos perdem 1/16 do HP.",
 "Bloqueia golpes de prioridade.",
 "Toma metade do dano de golpes especiais.",
 "Deixa o alvo confuso quando causa crítico.",
 "Protege aliados de status.",
 "Dobra a Speed quando perde o item.",
 "Quando atingido, há 30% de chance do atacante ficar apaixonado.",
 "Se o alvo estiver envenenado, os golpes causam o dobro de dano.",
 "Golpes que acertam o usuário nunca são críticos.",
 "Ele flutua, então golpes Ground não o afetam.",
 "O usuário entra em modo Fúria quando fica abaixo de 50% de HP, ganhando +2 Attack e -1 Defense.",
 "Cada vez que usa um golpe Bug, ganha +1 estágio de Speed (máx. +3).",
 "Aliados do tipo Grass recebem +1 estágio de Defense no fim do turno.",
 "Ao mega evoluir, reduz todos os atributos dos inimigos em 1 estágio.",
 "Golpes Ice têm chance de 20% de congelar, e golpes Water recebem +30% de Power.",
 "Quando atinge um inimigo com Poison, recupera 1/8 do HP.",
 "Se o usuário agir antes do alvo, seus golpes causam +1 dado.",
 "Quando o clima é chuva, a Speed aumenta em 50%.",
 "Ele é imune a golpes do tipo Fire e Water.",
 "Recebe -2 QD de golpes físicos enquanto estiver com HP cheio.",
 "Todo dano recebido é reduzido em 20%.",
 "Ao ser atingido por golpe Electric, ganha +2 Speed e fica imune a paralisia.",
 "Inimigos que entram em campo perdem 1/8 do HP máximo.",
 "Não sofre dano de Stealth Rock e Spikes.",
 "Quando envenena um alvo, também o deixa confuso.",
 "Seus golpes de mordida causam +50% de dano e têm 20% de chance de Flinch.",
 "Quando leva dano, tem 30% de chance de liberar esporos que causam Sleep, Poison ou Paralysis no atacante.",
 "Ao nocautear um inimigo, seu próximo golpe é crítico garantido.",
 "Aumenta a chance de crítico em 1 estágio.",
 "Os golpes Rock ignoram a resistência do alvo.",
 "Cura 10 de HP por turno.",
 "Remove os hazards do seu lado ao entrar em campo.",
 "Quando sofre um golpe super efetivo, recupera 1/4 do HP máximo, 1 vez por batalha.",
 "O oponente não pode recuperar HP enquanto o usuário estiver em campo.",
 "Copia os aumentos de atributos do inimigo ao entrar.",
 "Troca o tipo do alvo para Water ao acertar um golpe de contato.",
 "Golpes contra alvos com metade do HP ou menos causam +30% de dano.",
 "Rouba 1/8 do HP do inimigo no fim de cada turno.",
 "Causa Burn em quem o tocar.",
 "Se tiver um aliado em campo, ganha +20% de Defense.",
 "Anula a habilidade do inimigo ao entrar em campo.",
 "Quando usa um golpe de status, recupera 1/16 do HP.",
 "Golpes físicos do usuário usam Defense no lugar de Attack.",
 "O usuário ataca duas vezes, o segundo ataque com 30% do dano.",
 "Reduz pela metade o dano de golpes Dragon.",
 "Invoca um exército de sombras que protege o usuário.",
 "A cada inimigo derrotado, ganha +10% de dano.",
 "Aumenta em 20 a Precisão dos seus golpes.",
 "Quando está dormindo, recupera 1/8 do HP por turno.",
 "Causa 1/8 do HP como dano extra em alvos paralisados."
];
const MV = [
 "Causa dano e tem 30% de chance de deixar o alvo queimado.",
 "O Power dobra se o alvo estiver paralisado.",
 "Recupera metade do dano causado e aumenta o Sp. Atk em 1 estágio.",
 "Se o usuário estiver com menos da metade do HP, o Power aumenta em 50%.",
 "Remove o item do alvo e reduz sua Speed em 1 estágio.",
 "Causa o dobro de dano contra Pokémon Dragon.",
 "O alvo não pode trocar e perde 1/8 do HP por turno durante 3 turnos.",
 "Tem prioridade +1 e nunca erra.",
 "Se derrotar o alvo, ganha +2 estágios de Attack.",
 "Ignora as mudanças de atributos do alvo.",
 "Invoca Sol por 5 turnos depois de causar dano.",
 "O usuário perde 1/4 do HP máximo.",
 "Coloca Spikes no lado do inimigo após o acerto.",
 "Atravessa Protect.",
 "O Power aumenta em 20 para cada estágio positivo do usuário.",
 "Cura os status do usuário.",
 "O dano usa a Speed do usuário em vez do Attack.",
 "Força o alvo a trocar.",
 "Bloqueia o último golpe usado pelo alvo por 3 turnos.",
 "Acerta 3 vezes.",
 "O usuário fica com 2 estágios a mais de Defense.",
 "Se chover, nunca erra.",
 "No fim do turno, o alvo perde 1/16 do HP por 4 turnos."
];
for (const [tipo, lista] of [["ability", AB], ["golpe", MV]]) test(`${tipo}: cada regra lida muda a luta`, () => {
  lista.forEach((text, i) => {
    const d = { name: "Teste " + tipo + i, text, type: "Fire", category: "Physical", power: 80 }, r = L.ler(tipo, d);
    assert.ok(r.frases.every(f => f.ok !== "nao"), text);
    for (const regra of r.regras.length ? r.regras : r.texto ? [null] : []) { const p = P.testa(tipo, d, { regra, estrito: 1 }); assert.ok(p.ok, text + " → " + (p.erro || p.com.join(" / "))); }
  });
});
test("condição que ninguém entende não vira bônus permanente", () => {
  for (const t of ["Sharpness adiciona +2 dados da QD.", "Após acertar, role 1d6: 1-2 o alvo sofre Flinch"]) assert.equal(L.ler("golpe", { name: "Golpe X", type: "Fire", category: "Physical", power: 60, text: t }).regras.length, 0, t);
  assert.equal(L.ler("ability", { name: "Ability X", text: "Se a lua estiver cheia, seus golpes causam +3 dados de dano." }).regras.length, 0);
});
test("história não vira regra e nome oficial fica com a regra dele", () => {
  assert.equal(L.ler("ability", { name: "Ability X", text: "Nasceu nas montanhas geladas de Helikon." }).regras.length, 0);
  assert.equal(L.regrasDe("ability", { name: "Intimidate", text: "Cura 1/8 do HP no fim de cada turno." }), null);
  assert.equal(L.regrasDe("golpe", { name: "Flamethrower", type: "Fire", category: "Special", power: 90, text: "Congela o alvo." }), null);
});
test("lutas ao acaso com textos misturados não quebram e o estado viaja em JSON", () => {
  let z = 7; const rnd = () => (z = (z * 48271) % 2147483647) / 2147483647, um = a => a[Math.floor(rnd() * a.length)];
  const mult = (t, d) => d.includes("Ghost") && t === "Normal" ? 0 : d.includes(t) ? .5 : 1;
  for (let n = 0; n < 150; n++) {
    const e = ENG.create({ statDice: v => ({ dice: 1, fixed: 0 }), powerToDice: p => Math.ceil(p / 20) + "d6", typeMultiplier: mult, normalizeType: x => x || "", rand: rnd });
    const mon = i => ({ name: "M" + i, species: "x", types: [um(["Fire", "Water", "Ghost", "Grass"])], level: 50, stats: { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 50 + i }, maxHp: 200, ability: "Ab " + i, abilityText: um(AB) + " " + um(AB), moves: [0, 1, 2, 3].map(k => ({ name: "Golpe " + i + k, type: um(["Fire", "Ice", "Normal", "Dark"]), category: um(["Physical", "Special", "Status"]), power: 60, accuracy: 95, desc: um(MV) + " " + um(MV) })) });
    const b = e.newBattle({ id: "x", format: 6, damage: "matrix", slots: n % 2 ? 2 : 1, p1: { id: "A", name: "A", team: [mon(1), mon(2), mon(3)] }, p2: { id: "B", name: "B", team: [mon(4), mon(5), mon(6)] } });
    for (let t = 0; t < 25 && b.phase !== "over"; t++) {
      if (b.phase === "choose") for (const s of e.posOf(b)) if (!e.submit(b, s, { kind: "move", idx: Math.floor(rnd() * 4), target: (s[1] === "1" ? "p2" : "p1") })) e.submit(b, s, { kind: "move", idx: 0 });
      if (b.phase !== "choose") break;
      e.resolve(b); JSON.stringify(b);
      for (const s of ["p1", "p2"]) for (const m of b.sides[s].team) assert.ok(Number.isFinite(m.hp ?? 0) && (m.hp ?? 0) >= 0);
    }
  }
});
test("alvo com atributo reduzido, crítico entre parênteses e vírgula solta", () => {
  for (const t of ["Se o alvo estiver com a Precisão reduzida, o golpe recebe +1 dado da QD de dano.", "Se o alvo estiver com o Attack reduzido, o golpe recebe +1 dado de dano.", "Taxa de crítico aumentada (+1 estágio) e ignora os estágios positivos de Defense do alvo.", "Possui 10% de Chance de reduzir em -1 Estágio, a Velocidade do alvo."]) { const d = { name: "Golpe X", type: "Fire", category: "Physical", power: 60, text: t }, r = L.ler("golpe", d); assert.ok(r.frases.every(f => f.ok === "sim"), t); for (const g of r.regras.length ? r.regras : [null]) assert.ok(P.testa("golpe", d, { regra: g, estrito: 1 }).ok, t); }
});
test("Abilities dos fakemons com regra própria mudam a luta", () => {
  for (const [n, t] of [["Relentless Storm", ["Bug"]], ["Ghostly Waylay", ["Grass"]], ["Romantic Tide", ["Water"]]]) { const p = P.testa("ability", { name: n, text: "" }, { regra: null, tipos: t, estrito: 1 }); assert.ok(p.ok, n + " " + (p.erro || "")); }
});
test("Ability que só age com golpe invulnerável aparece na prova", () => {
  assert.ok(P.testa("ability", { name: "Teste", text: "Quando utiliza moves que causam períodos de Invulnerabilidade, o dano causado por esse move é considerado crítico automático." }, { regra: null }).ok);
});
test("Grease Kick: +1 dado só quando acerta antes do alvo agir, +2 em Swagger Mode", () => {
  const T = "Move exclusivo de Pompadon. Se acertar antes do alvo agir no turno, causa +1 dado da QD de dano. 25% de chance de reduzir a Precisão do alvo em 1 estágio (respingos na cara). Durante o Swagger Mode, o bônus sobe para +2 dados da QD.";
  const nota = (spe, swag) => {
    const e = ENG.create({ statDice: () => ({ dice: 1, fixed: 0 }), powerToDice: p => Math.ceil(p / 20) + "d6", typeMultiplier: () => 1, normalizeType: x => x || "", rand: () => .5 });
    const mon = (n, s, ab, mv) => ({ name: n, species: "x", types: ["Normal"], level: 50, stats: { hp: 900, atk: 100, def: 100, spa: 100, spd: 100, spe: s }, maxHp: 900, ability: ab, abilityText: "", moves: [mv] });
    const b = e.newBattle({ id: "g", format: 6, damage: "matrix", slots: 1, p1: { id: "A", name: "A", team: [mon("Pompadon", spe, "Swagger Drive", { name: "Grease Kick", type: "Fighting", category: "Physical", power: 85, accuracy: 90, desc: T })] }, p2: { id: "B", name: "B", team: [mon("Alvo", 80, "", { name: "Tackle", type: "Normal", category: "Physical", power: 40, accuracy: 100, desc: "" })] } });
    if (swag) e.activeState(b, "p1").swagger = 3;
    e.submit(b, "p1", { kind: "move", idx: 0 }); e.submit(b, "p2", { kind: "move", idx: 0 });
    return e.resolve(b).filter(x => x.k === "hit" && x.side === "p2").flatMap(x => x.notes || []).filter(x => /Grease Kick/.test(x));
  };
  assert.deepEqual(nota(200), ["Grease Kick +1 QD"]); assert.deepEqual(nota(10), []); assert.deepEqual(nota(200, 1), ["Grease Kick +2 QD"]); assert.deepEqual(nota(10, 1), []);
  assert.equal(R.parseMove({ name: "Grease Kick", type: "Fighting", category: "Physical", power: 85, desc: T }).stages[0].chance, 25);
});
test("condições de ordem e de dano sofrido não viram bônus permanente", () => {
  const D = { name: "Golpe X", type: "Fighting", category: "Physical", power: 60 };
  for (const [t, k] of [["Se acertar antes do alvo agir no turno, causa +1 dado da QD de dano.", "antes"], ["Se o usuário sofreu dano físico nesta rodada antes de agir, causa +1 dado da QD de dano.", "levou"]]) { const g = L.ler("golpe", { ...D, text: t }).regras; assert.ok(g.length && g.every(r => r.se?.[k]), t); }
  assert.equal(L.ler("golpe", { ...D, text: "Durante o Modo Turbo, o bônus sobe para +2 dados da QD." }).regras.length, 0);
});
test("prova de golpe Ghost não escolhe um alvo imune", () => {
  const d = { name: "Spirit Flicker", type: "Ghost", category: "Special", power: 50, text: "20% de chance de causar Flinch. Se o alvo estiver com Sleep ou confuso, causa +1 dado da QD de dano (o espírito aproveita a mente enfraquecida)." };
  const r = L.ler("golpe", d).regras; assert.equal(r.length, 2); for (const regra of r) assert.ok(P.testa("golpe", d, { regra, estrito: 1 }).ok, JSON.stringify(regra));
});
