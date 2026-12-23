const test=require("node:test"),assert=require("node:assert/strict");
const R=require("../scripts/arena-rules-v7.js");
test("textos de absorção dão imunidade e a cura escrita",()=>{
  const e=R.parseAbility("Earth Eater","Moves Ground não causam dano nem efeitos ao usuário e restauram 25% do HP máximo.");
  assert.ok(e.immune.types.has("Ground"));assert.equal(e.absorb.Ground,25);
  const d=R.parseAbility("Dry Skin","Moves Water não causam dano ao usuário e restauram 1/8 (12,5%) do HP Máximo, enquanto Moves Fire causam +1 dado da QD de dano contra ele.");
  assert.ok(d.immune.types.has("Water"));assert.ok(!d.immune.types.has("Fire"));assert.equal(d.absorb.Water,12.5);
  assert.deepEqual(d.guard,[{dice:-1,cond:{types:["Fire"]}}]);
  const v=R.parseAbility("Volt Absorb","Moves Electric não causam dano ao usuário e restauram 1/8 (12,5%) do HP Máximo.");
  assert.equal(v.absorb.Electric,12.5);assert.equal(R.parseAbility("Volt Absorb","").absorb.Electric,25);
});
test("imunidade a status não esconde o redutor da mesma frase",()=>{
  const a=R.parseAbility("Water Bubble","O usuário é imune a Burn e Deep Burn, e Moves Fire causam −2 dados da QD de dano contra ele. Seus Moves Water também recebem +50% de Power.");
  assert.ok(a.immune.status.has("brn"));assert.deepEqual(a.guard,[{dice:2,cond:{types:["Fire"]}}]);assert.equal(a.immune.types.size,0);
});
test("golpes que não sejam super efetivos não viram imunidade de tipo",()=>{
  assert.equal(R.parseAbility("Wonder Guard","Moves diretos que não sejam super efetivos não causam dano ao usuário.").immune.types.size,0);
});
