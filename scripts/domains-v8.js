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
     description:"Domínio (exclusivo de Pokémon Apex). Ao entrar em campo, invoca o Domínio das Chamas, que dura até o usuário sair de campo. Golpes do tipo Fire têm +30% de Power. Quando o Domínio é invocado, cada outro Pokémon em campo tem 50% de chance de receber Burn, e quem entrar em campo com ele ativo recebe Burn automaticamente. Golpes do tipo Fire têm 40% de chance de causar Deep Burn (um alvo já queimado passa para Deep Burn). Pokémon do tipo Fire são imunes às queimaduras. Convive com Sol forte e Tempestade de areia, mas impede Chuva e Granizo: eles não podem ser invocados, e se já estiverem ativos se dissipam quando o Domínio surge."}
  ];
  window.HH_DOMAINS=DOMAINS;
  const add=(list,extra)=>{if(!Array.isArray(list))return;for(const d of DOMAINS){if(list.some(a=>String(a?.name).toLowerCase()===d.name.toLowerCase()))continue;
    list.push({name:d.name,description:d.description,section:"Domínios",group:"Domínios",distribution:"Exclusiva de Pokémon Apex",...extra});}};
  try{add(typeof COMPENDIUM_ABILITIES!=="undefined"?COMPENDIUM_ABILITIES:null,{});}catch(e){}
  try{add(typeof CUSTOM_ABILITY_BANK!=="undefined"?CUSTOM_ABILITY_BANK:null,{sectionFull:"Domínios",source:"Domínios",priority:"primary",order:999});}catch(e){}
})();
