/* ============================================================
   V8 — Evolução na Aventura: as condições, sem tela (tests/evolucao-aventura.test.cjs).
   Uma evolução tem um ou mais caminhos ("alts"); basta um deles fechar.
   Condição: {lv, feliz, item, segura, hora, clima, golpe, golpeTipo, lugar, grupo, grupoTipo,
              sexo, rel, natures, ability, troca, passos, mestre, evoForma}
   item = precisa USAR o item (nunca acontece sozinha) · mestre = o site não tem como conferir.
   ============================================================ */
(function(root){
  "use strict";
  const nk=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const nome=v=>v&&typeof v==="object"?v.name:v;
  /* um evolution_details da PokéAPI → condição */
  function daApi(d){
    const g=nome(d.trigger)||"level-up",o={};
    if(d.min_level)o.lv=d.min_level;if(d.min_happiness)o.feliz=d.min_happiness;if(d.min_affection&&!o.feliz)o.feliz=160;if(d.min_beauty)o.feliz=170;
    if(g==="use-item"&&d.item)o.item=nome(d.item);if(d.held_item)o.segura=nome(d.held_item);if(d.time_of_day)o.hora=d.time_of_day==="full-moon"?"night":d.time_of_day;
    if(d.needs_overworld_rain)o.clima="rain";if(d.known_move)o.golpe=nome(d.known_move);if(d.known_move_type)o.golpeTipo=nome(d.known_move_type);
    if(d.location||d.near_special_rock)o.longe=1;if(d.party_species)o.grupo=nome(d.party_species);if(d.party_type)o.grupoTipo=nome(d.party_type);
    if(d.gender)o.sexo=d.gender;if(d.relative_physical_stats!=null&&d.relative_physical_stats!=="")o.rel=d.relative_physical_stats;
    if(d.allowed_natures?.length)o.natures=d.allowed_natures.map(nome);if(d.min_steps)o.passos=d.min_steps;
    if(/own-tempo/.test(nome(d.required_pokemon_form)||""))o.ability="Own Tempo";if(d.evolved_pokemon_form)o.evoForma=nome(d.evolved_pokemon_form);
    if(g==="trade")o.troca=1;else if(!/^(level-up|use-item|shed)$/.test(g)||g==="use-item"&&!o.item)o.mestre=1;if(g==="shed")o.mestre=1;
    return o;
  }
  const HORA={dia:"day",noite:"night",amanhecer:"dawn",entardecer:"dusk"},CLIMA=[[/neve|nevasca|snow|hail|granizo/i,"snow"],[/chuva|rain/i,"rain"],[/sol|sun|limpo/i,"clear"],[/n[eé]voa|neblina|fog|mist/i,"fog"],[/vent|wind/i,"wind"],[/areia|sand/i,"sand"]];
  /* evolution.como da Pokédex GM → condição */
  function doGm(o){
    const c=o.como||{},q={};if(o.level)q.lv=Number(o.level);if(o.happiness)q.feliz=Number(o.happiness);if(o.item)q.item=o.item;if(o.held)q.segura=o.held;if(o.move)q.golpe=o.move;if(o.trade)q.troca=1;
    if(c.hora)q.hora=HORA[c.hora]||"";if(c.clima){const k=CLIMA.find(([r])=>r.test(c.clima));if(k)q.clima=k[1];else q.mestre=1;}if(c.lugar)q.lugar=c.lugar;if(c.sexo)q.sexo=c.sexo==="femea"?1:2;
    if(c.t==="outro"||o.special&&!o.como)q.mestre=1;return q;
  }
  const alts=o=>o.alts?.length?o.alts:[doGm(o)];
  const horaOk=(h,w)=>h==="day"?w.tk!=="night":h==="dawn"?w.h>=5&&w.h<8:h===w.tk;
  /* o que falta neste caminho. w = {tk, h, wk, lugares:[nomes], time:[Pokémon], tem(slug), segurando(p), passos} */
  function falta(q,p,w){
    const F=[],lv=Number(p.level||1),held=nk(typeof p.heldItem==="object"?p.heldItem?.name:p.heldItem);
    if(held==="everstone")F.push("everstone");if(q.mestre)F.push("mestre");if(q.longe)F.push("longe");
    if(q.lv&&lv<q.lv)F.push("lv");if(q.feliz&&Number(p.happiness||0)<q.feliz)F.push("feliz");if(q.segura&&held!==nk(q.segura))F.push("segura");
    if(q.hora&&!horaOk(q.hora,w))F.push("hora");if(q.clima&&w.wk!==q.clima)F.push("clima");
    const G=(p.moves||[]);if(q.golpe&&!G.some(m=>nk(m.name)===nk(q.golpe)))F.push("golpe");if(q.golpeTipo&&!G.some(m=>nk(m.type)===nk(q.golpeTipo)))F.push("golpe");
    if(q.lugar){const a=nk(q.lugar);if(!(w.lugares||[]).some(l=>{const b=nk(l);return b&&(b.includes(a)||a.includes(b)&&b.length>4);}))F.push("lugar");}
    const T=(w.time||[]).filter(x=>x!==p&&x.id!==p.id);if(q.grupo&&!T.some(x=>nk(x.apiData?.pokemonName||x.name)===nk(q.grupo)||nk(x.name)===nk(q.grupo)))F.push("grupo");if(q.grupoTipo&&!T.some(x=>[x.type1,x.type2].some(t=>nk(t)===nk(q.grupoTipo))))F.push("grupo");
    if(q.sexo){const s=/^f/i.test(p.gender||p.sexo||"")?1:/^m/i.test(p.gender||p.sexo||"")?2:0;if(s&&s!==q.sexo)F.push("sexo");}
    if(q.rel!=null){const d=Number(p.stats?.atk||0)-Number(p.stats?.def||0);if(Math.sign(d)!==q.rel)F.push("rel");}
    if(q.natures&&!q.natures.some(n=>nk(n)===nk(p.nature)))F.push("natureza");if(q.ability&&nk(p.abilityName)!==nk(q.ability))F.push("ability");
    if(q.passos&&Number(p.passosGuia||0)<q.passos)F.push("passos");
    if(q.troca&&!p.trocado){if(w.tem("linking-cord"))F.push("usar");else F.push("troca");}
    if(q.item)F.push(w.tem(q.item)?"usar":"item");
    return F;
  }
  const peso=q=>Object.keys(q).filter(k=>!/^(evoForma|lv)$/.test(k)).length+(q.golpeTipo?1:0);
  /* {pronto} acontece sozinha · {usar: slug} só falta usar o item · {falta:[…]} */
  function avalia(o,p,w){
    let m=null;for(const q of alts(o)){const F=falta(q,p,w),r={q,falta:F,pronto:!F.length,usar:F.length===1&&F[0]==="usar"?q.item||"linking-cord":"",peso:peso(q)};
      if(r.pronto&&(!m?.pronto||r.peso>m.peso)||!m||!m.pronto&&(r.usar&&!m.usar||!m.usar&&!r.usar&&F.length<m.falta.length))m=r;}
    return m;
  }
  /* entre as que fecharam, vale a mais exigente (Sylveon antes de Espeon); empate devolve todas, e quem joga escolhe */
  function escolhe(L,p,w){const R=L.map(o=>({o,r:avalia(o,p,w)})).filter(x=>x.r?.pronto);if(!R.length)return [];const k=Math.max(...R.map(x=>x.r.peso));return R.filter(x=>x.r.peso===k).map(x=>x.o);}
  const api={daApi,doGm,alts,falta,avalia,escolhe,nk};
  root.hhEvoRegras=api;if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
