/* ============================================================
   V8 — Domínios (Abilities exclusivas dos Pokémon Apex)
   Um Domínio por tipo. O primeiro é o Firestorm (Fogo).
   As regras de batalha ficam no motor da Arena
   (arena-rules-v7.js → DOMAINS; arena-engine-v7.js → invokeDomain).
   ============================================================ */
(function(){
  "use strict";
  const DOMAINS=[
    {name:"Firestorm",type:"Fire",domain:"Domínio das Chamas",
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio das Chamas, que dura até o usuário sair de campo. Golpes do tipo Fire têm +30% de Power. Quando o Domínio é invocado, cada outro Pokémon em campo tem 50% de chance de receber Burn, e quem entrar em campo com ele ativo recebe Burn automaticamente. Golpes do tipo Fire têm 40% de chance de causar Deep Burn (um alvo já queimado passa para Deep Burn). Pokémon do tipo Fire são imunes às queimaduras. Convive com Sol forte e Tempestade de areia, mas impede Chuva e Granizo: eles não podem ser invocados, e se já estiverem ativos se dissipam quando o Domínio surge."},
    {name:"Skyward Reign",type:"Flying",domain:"Domínio dos Ventos Altos",
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio dos Ventos Altos, que dura até o usuário sair de campo. O lado do usuário fica sob Tailwind (Speed ×2). Golpes do tipo Flying têm +30% de Power, e golpes de vento (Gust, Air Cutter, Air Slash, Hurricane, Bleakwind Storm e afins) nunca erram. Golpes com prioridade usados contra o usuário ou seus aliados falham. Ao ser invocado, limpa os hazards do lado do usuário, e nenhum hazard pode ser colocado ali enquanto durar. Dissipa a Tempestade de areia e impede que ela seja invocada. Sob Chuva, o bônus de Flying sobe para +50% e a chuva não acaba enquanto o Domínio durar."},
    {name:"Shardstorm Bastion",type:"Rock",domain:"Domínio de Pedra",
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio de Pedra, que dura até o usuário sair de campo. O campo conta como Tempestade de areia: quem não for Rock, Ground ou Steel toma 1d6 de dano no fim de cada rodada, Pokémon Rock recebem +50% de Sp. Def, e Sand Rush, Sand Force, Shore Up e Weather Ball funcionam. Os hazards do lado inimigo ficam mais fortes: Stealth Rock causa o dobro, cada camada de Spikes conta como uma a mais, Toxic Spikes já envenena gravemente e Sticky Web tira 2 estágios de Speed. Inimigos que entram em campo tomam 1d6 de dano Rock dos fragmentos (afetado por fraquezas). Quem não for Rock, Ground ou Steel sofre −10 de Precisão. Aliados do tipo Rock ignoram hazards ao entrar e recebem −1 QD de dano físico. Clima, Terreno e Screens funcionam normalmente junto."},
    {name:"Miasma Reign",type:"Poison",domain:"Domínio do Miasma",
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio do Miasma, que dura até o usuário sair de campo. Golpes do tipo Poison têm +30% de Power. Quando o Domínio é invocado, cada outro Pokémon em campo tem 50% de chance de ser envenenado (Poison), e quem entrar em campo com ele ativo é envenenado automaticamente. Golpes do tipo Poison têm 40% de chance de deixar o alvo gravemente envenenado (Toxic). O dano do Toxic escala em dobro enquanto o Domínio durar. O veneno causado pelo Domínio não pode ser curado (bagas, itens, Healing Wish) até o Domínio acabar. Pokémon dos tipos Poison e Steel são imunes."},
    {name:"Tidefall",type:"Water",domain:"Domínio das Marés",
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio das Marés, que dura até o usuário sair de campo. Golpes do tipo Water têm +30% de Power, e golpes Fire, Ground e Rock têm −30% de Power. Ao ser invocado, lava todos os hazards do campo, e nenhum hazard pode ser colocado enquanto durar. Os inimigos sofrem −10 de Precisão. Dissipa o Sol forte e impede que ele seja invocado. Sob Chuva, aliados do tipo Water recebem −1 QD de dano e a chuva não acaba enquanto o Domínio durar."}
  ];
  window.HH_DOMAINS=DOMAINS;
  const add=(list,extra)=>{if(!Array.isArray(list))return;for(const d of DOMAINS){if(list.some(a=>String(a?.name).toLowerCase()===d.name.toLowerCase()))continue;
    list.push({name:d.name,description:d.description,section:"Domínios",group:"Domínios",distribution:"Exclusiva de Pokémon Apex",...extra});}};
  try{add(typeof COMPENDIUM_ABILITIES!=="undefined"?COMPENDIUM_ABILITIES:null,{});}catch(e){}
  try{add(typeof CUSTOM_ABILITY_BANK!=="undefined"?CUSTOM_ABILITY_BANK:null,{sectionFull:"Domínios",source:"Domínios",priority:"primary",order:999});}catch(e){}
})();
