/* Frases mais complexas escritas no GM: tudo o que o leitor diz que entendeu muda a luta, e o que ele não entende ele assume */
const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js");
const AB=[
 "Torna todos os tipos de Dano em Neutro.",
 "Transforma todo dano recebido em neutro.",
 "Todo dano que ele recebe é neutro.",
 "Recebe dano neutro de todos os tipos.",
 "Todos os golpes contra ele têm efetividade neutra.",
 "Golpes super efetivos contra ele se tornam neutros.",
 "Dano super efetivo recebido vira neutro.",
 "Não possui fraquezas.",
 "Remove todas as suas fraquezas.",
 "Perde todas as resistências.",
 "Suas fraquezas viram resistências e suas resistências viram fraquezas.",
 "Inverte as fraquezas e resistências do usuário.",
 "Só recebe dano de golpes super efetivos.",
 "Golpes neutros se tornam super efetivos.",
 "Golpes não efetivos se tornam neutros.",
 "Transforma golpes pouco efetivos em neutros.",
 "Seus golpes são sempre super efetivos.",
 "Golpes Dragon são super efetivos contra Fairy.",
 "Golpes Normal acertam Pokémon Ghost.",
 "Golpes Electric causam dano neutro em Ground.",
 "Resiste a golpes Fire e Water.",
 "É fraco contra Fairy.",
 "Passa a ter fraqueza a Ice.",
 "Ganha resistência a Dark e Ghost.",
 "Os inimigos perdem as imunidades de tipo.",
 "Todos os golpes do usuário causam dano neutro.",
 "Todos os golpes passam a ser do tipo Dragon.",
 "Transforma os golpes Normal do usuário no tipo Fire e aumenta o Power deles em 20%.",
 "Aumenta o maior atributo do usuário em 1 estágio ao derrotar um inimigo.",
 "No fim de cada turno, aumenta um atributo aleatório em 2 estágios e reduz outro em 1.",
 "Troca o Attack e a Defense do usuário ao entrar em campo.",
 "Usa a Defense no lugar do Attack ao calcular o dano.",
 "A Speed do usuário é somada ao Attack.",
 "Dobra o Attack do usuário.",
 "Aumenta em 50% a Defense e a Sp. Def do usuário.",
 "Reduz pela metade a Speed dos inimigos.",
 "O usuário não pode ser atingido por golpes de status.",
 "Enquanto o usuário estiver em campo, ninguém pode usar golpes de prioridade.",
 "Enquanto estiver em campo, inimigos não podem usar itens.",
 "Todos os golpes do usuário têm prioridade +1, mas causam 30% menos dano.",
 "Se o usuário estiver com menos de 1/4 do HP, todos os seus golpes se tornam críticos e ele ganha +2 estágios de Speed.",
 "Se o alvo for mais rápido que o usuário, o golpe causa 50% a mais de dano.",
 "Quanto menor o HP do usuário, maior o dano dos golpes.",
 "Quanto mais estágios positivos o usuário tiver, mais dano causa.",
 "Recebe 10% menos dano para cada aliado vivo.",
 "Para cada aliado derrotado, ganha +10% de dano.",
 "O primeiro golpe que o usuário recebe na batalha não causa dano.",
 "Ignora o primeiro golpe recebido ao entrar em campo.",
 "Metade do dano recebido é devolvida ao atacante.",
 "Converte 25% do dano causado em cura.",
 "Cura o usuário em vez de causar dano quando é atingido por golpes Water.",
 "Golpes Fire curam o usuário.",
 "Quando o usuário sofre um status negativo, o inimigo sofre o mesmo.",
 "Transfere o status do usuário para o atacante quando recebe contato.",
 "Não pode ser morto por um único golpe se estiver com o HP cheio.",
 "Sobrevive com 1 de HP a qualquer golpe que o derrotaria, uma vez por batalha.",
 "Quando derrotado, explode e causa metade do HP máximo de dano ao atacante.",
 "Dobra a duração do clima.",
 "O clima não afeta o usuário.",
 "Anula os efeitos do clima enquanto estiver em campo.",
 "Anula as Abilities de todos os inimigos enquanto estiver em campo.",
 "Impede que os inimigos se curem e que aumentem seus atributos.",
 "Inimigos não podem aumentar seus atributos.",
 "Reduções de atributos no usuário viram aumentos.",
 "Quando um inimigo aumenta um atributo, o usuário recebe o mesmo aumento.",
 "O usuário ataca duas vezes, mas cada golpe causa 60% do dano.",
 "A cada 3 turnos, cura 1/4 do HP máximo.",
 "No segundo turno em campo, dobra o Attack.",
 "Alterna entre +1 estágio de Attack e +1 estágio de Defense a cada turno.",
 "Se não receber dano no turno, recupera 1/8 do HP no fim dele.",
 "Golpes de tipo igual ao do usuário causam 2x de dano em vez de 1,5x.",
 "Muda o tipo do usuário para o tipo do golpe que ele usa.",
 "Muda o tipo do usuário para o tipo do golpe recebido.",
 "O usuário recebe STAB em todos os golpes.",
 "Golpes Poison acertam Pokémon Steel.",
 "Pode envenenar Pokémon Steel e Poison.",
 "Golpes de contato contra o usuário causam metade do dano, mas golpes Fire causam o dobro.",
 "Todo golpe crítico recebido causa apenas dano normal.",
 "O dano recebido nunca passa de 1/3 do HP máximo.",
 "Limita o dano recebido a no máximo metade do HP máximo por golpe.",
 "Seus golpes ignoram as fraquezas e resistências.",
 "Dano neutro causado pelo usuário aumenta em 20%.",
 "Causa dano fixo igual ao nível do usuário ao acertar.",
 "Golpes do usuário com Power 60 ou menos causam 50% a mais de dano.",
 "Golpes com Power abaixo de 60 recebem +50% de Power.",
 "Aumenta a chance de efeitos secundários em 2x.",
 "Os golpes do usuário não ativam efeitos de contato.",
 "Golpes super efetivos contra ele se tornam neutros.",
 "Golpes neutros se tornam super efetivos.",
 "Golpes não efetivos se tornam neutros.",
 "O primeiro golpe que o usuário recebe na batalha não causa dano.",
 "Ignora o primeiro golpe recebido ao entrar em campo.",
 "Anula o primeiro golpe super efetivo recebido.",
 "Converte 25% do dano causado em cura.",
 "A cada 3 turnos, cura 1/4 do HP máximo.",
 "Golpes de contato contra o usuário causam metade do dano, mas golpes Fire causam o dobro.",
 "Dano neutro causado pelo usuário aumenta em 20%.",
 "No fim de cada turno, aumenta um atributo aleatório em 2 estágios e reduz outro em 1.",
 "Durante a chuva, todo dano recebido se torna neutro.",
 "Se estiver com o HP cheio, todos os danos viram neutros.",
 "Todos os danos físicos recebidos são neutros.",
 "Torna o dano dos seus golpes neutro contra Pokémon Steel.",
 "Ao entrar em campo, torna todos os tipos de dano em neutro e aumenta a Defense em 1 estágio.",
 "Enquanto o usuário estiver em campo, todos os tipos causam dano neutro nele.",
 "Nenhum tipo de golpe é super efetivo contra o usuário.",
 "O usuário não tem fraqueza a nenhum tipo.",
 "O usuário ignora suas fraquezas.",
 "Transforma imunidades dos inimigos em dano neutro.",
 "Tudo que atingiria com super efetividade causa dano normal.",
 "Deixa todos os golpes com efetividade neutra.",
 "Faz com que todo dano recebido seja neutro.",
 "Seus golpes ignoram tipos e causam sempre dano neutro.",
 "Neutraliza as fraquezas do usuário.",
 "Neutraliza todos os tipos de dano.",
 "Todos os golpes recebidos passam a ter efetividade neutra, sem fraquezas nem resistências.",
 "Golpes Fire, Water e Grass não são super efetivos contra ele.",
 "Recebe só metade do dano de golpes super efetivos.",
 "Se o usuário for mais lento que o alvo, causa 30% a mais de dano.",
 "O alvo perde HP igual ao nível do usuário no fim de cada turno.",
 "Quando derrota um inimigo, aumenta o menor atributo em 2 estágios.",
 "Do terceiro turno em campo em diante, golpes do usuário causam +2 dados.",
 "A partir do segundo turno em campo, ganha +50% de Speed.",
 "Ganha +1 estágio de Attack ao entrar em campo para cada aliado derrotado.",
 "Causa +1 dado de dano para cada aliado derrotado.",
 "Quanto maior o HP do usuário, maior o dano, até 80%.",
 "Quanto menor o HP, menos dano recebe.",
 "Não perde mais de 1/4 do HP máximo por golpe.",
 "Soma metade da Defense ao Attack.",
 "Inimigos ficam sem resistências.",
 "Reduz o dano de golpes super efetivos em 25% e impede que o usuário receba críticos.",
 "Absorve golpes Electric e transforma em cura de 1/4 do HP.",
 "O usuário se torna do tipo Fire quando recebe um golpe Fire.",
 "Todos os danos que ele sofrer serão neutros.",
 "Qualquer golpe que o atinja causa dano neutro.",
 "Seu tipo não possui fraquezas nem resistências.",
 "O usuário não tem mais fraquezas e nem imunidades.",
 "As resistências do alvo são ignoradas.",
 "Golpes Water passam a causar dano super efetivo em Water.",
 "Golpes Fighting podem atingir Ghost.",
 "Imunidades de tipo do alvo viram resistência.",
 "Quando está na areia, os golpes Rock ficam neutros contra ele.",
 "Fica imune ao primeiro golpe de cada batalha.",
 "Nenhum golpe pode tirar mais que metade da vida dele de uma vez.",
 "Troca os valores de Defense e Sp. Def.",
 "Usa seu maior atributo para atacar.",
 "O Attack do usuário se torna igual à sua Defense.",
 "Ao entrar, seu maior atributo sobe 1 estágio.",
 "Toda vez que erra um golpe, ganha +2 estágios de Speed.",
 "Depois de 3 turnos em campo, seus golpes causam 50% a mais de dano.",
 "Quem encostar nele perde 1/8 do HP e fica envenenado.",
 "Se o inimigo tiver mais HP que o usuário, causa 25% a mais de dano.",
 "Se o alvo tiver menos da metade do HP, o dano dobra.",
 "Reflete golpes de status para quem usou.",
 "Golpes físicos do usuário usam a Sp. Atk.",
 "Rouba 1/4 do dano causado como cura e tem 20% de chance de causar Confusion.",
 "Ganha +1 estágio de Attack a cada dois golpes recebidos.",
 "Quando cai abaixo de metade do HP, muda para o tipo Dark e ganha +1 estágio de Attack.",
 "Todo golpe que o usuário usa tem 10% de chance de causar Flinch.",
 "Seus golpes de recuo não causam recuo e recebem +20% de Power.",
 "Impede que inimigos troquem de Pokémon ou usem itens.",
 "O usuário não pode receber status enquanto estiver com HP cheio.",
 "Golpes super efetivos causam 50% a mais de dano e os pouco efetivos causam dano normal.",
 "Transforma o clima em chuva e aumenta em 30% o dano dos golpes Water.",
 "Recebe metade do dano de golpes Fire, Ice e Dragon.",
 "Reduz pela metade todo dano recebido no primeiro turno em campo.",
 "Atacantes sofrem 1/8 do HP máximo de dano ao fazer contato.",
 "Se o usuário tiver algum status, seus golpes causam 50% a mais de dano."
];
const MV=[
 [
  "Physical",
  "O golpe é super efetivo contra Water."
 ],
 [
  "Physical",
  "Este golpe causa dano neutro em qualquer tipo."
 ],
 [
  "Special",
  "Ignora as resistências do alvo."
 ],
 [
  "Physical",
  "Causa 50% a mais de dano se o alvo for mais rápido."
 ],
 [
  "Physical",
  "Causa +1 dado de dano para cada aliado derrotado."
 ],
 [
  "Physical",
  "Quanto menor o HP do usuário, maior o dano do golpe."
 ],
 [
  "Physical",
  "Se o alvo tiver mais HP que o usuário, o dano dobra."
 ],
 [
  "Status",
  "Aumenta o maior atributo do usuário em 2 estágios."
 ],
 [
  "Status",
  "Transfere o status do usuário para o alvo."
 ],
 [
  "Physical",
  "Causa dano igual ao nível do usuário."
 ],
 [
  "Special",
  "Converte metade do dano causado em cura."
 ],
 [
  "Physical",
  "Golpes pouco efetivos viram neutros com este golpe."
 ],
 [
  "Physical",
  "Tem 30% de chance de reduzir um atributo aleatório do alvo em 1 estágio."
 ]
];
const NAO=[
 "Causa mais dano quanto mais rápido for o usuário.",
 "Golpes especiais recebidos são tratados como físicos.",
 "O usuário e seu aliado recebem 25% menos dano.",
 "Não pode sofrer mudanças de atributos.",
 "Dá aos aliados imunidade a Ground.",
 "Quando um aliado é atingido, o usuário ganha +1 estágio de Defense.",
 "Guarda os estágios do usuário para a próxima batalha."
];
const ab=text=>({name:"Teste X",text}),diz=t=>L.ler("ability",ab(t)).frases.flatMap(f=>f.diz).join(" ");
test("frases complexas de Ability: entendidas e com efeito na luta",()=>{for(const t of AB){const r=L.ler("ability",ab(t));assert.ok(r.frases.every(f=>f.ok==="sim"),t+" → "+JSON.stringify(r.frases.map(f=>[f.ok,f.resto])));for(const regra of r.regras.length?r.regras:[null]){const p=P.testa("ability",ab(t),{regra,estrito:1});assert.ok(p?.ok,t+" → "+JSON.stringify(regra)+(p?.erro||""));}}});
test("frases complexas de golpe: entendidas e com efeito na luta",()=>{for(const [category,text] of MV){const d={name:"Golpe X",type:"Ice",category,power:category==="Status"?0:80,text},r=L.ler("golpe",d);assert.ok(r.frases.every(f=>f.ok==="sim"),text);for(const regra of r.regras.length?r.regras:[null])assert.ok(P.testa("golpe",d,{regra,estrito:1})?.ok,text);}});
test("o que o leitor não sabe, ele não finge que sabe",()=>{for(const t of NAO)assert.ok(L.ler("ability",ab(t)).frases.some(f=>f.ok!=="sim"),t);});
test("leituras que já saíram trocadas",()=>{
  assert.match(diz("Torna todos os tipos de Dano em Neutro."),/Todo dano recebido vira neutro/);
  assert.match(diz("Se o alvo tiver menos da metade do HP, o dano dobra."),/Se o alvo tiver metade/);
  assert.match(diz("Se não receber dano no turno, recupera 1/8 do HP no fim dele."),/No fim de cada turno, se não levou dano/);
  assert.match(diz("A cada 3 turnos, cura 1/4 do HP máximo."),/a cada 3 turnos em campo/);
  assert.match(diz("Golpes de contato contra o usuário causam metade do dano, mas golpes Fire causam o dobro."),/Golpes recebidos \(golpe Fire\): \+100%/);
  assert.match(L.ler("golpe",{name:"Golpe X",type:"Ice",category:"Status",power:0,text:"Deixa o alvo com Paralysis."}).frases[0].diz.join(),/Paralysis/);
  assert.equal(L.ler("ability",ab("O usuário é imune a Moves Ground e a Spikes, Toxic Spikes e Sticky Web.")).regras.some(r=>r.ef.some(e=>e.k==="efic")),false);
});
