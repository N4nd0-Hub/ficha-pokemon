/* =========================================================================
   V7 — Painel do Mestre
   Visão da mesa inteira: time, HP, Vida de exploração, dinheiro e itens de
   cada jogador; entregas para um ou para todos (dinheiro, itens, PPg, Vida,
   insígnias, missões, recado) e o histórico do que mudou nas fichas.
   Usa as credenciais de Mestre guardadas pela Mesa (scripts/mesa-v7.js).
   ========================================================================= */
(function(){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  const M=()=>window.hhMesa?.state||{};
  const rpc=(fn,a)=>window.hhMesa.rpc(fn,a);
  const cred=()=>({p_code:M().gmCode,p_gm:M().gm});
  const TYPE_COLOR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const itemName=k=>(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.get(k)?.name)||(typeof POKEAPI_ITEM_BY_SLUG!=="undefined"&&POKEAPI_ITEM_BY_SLUG.get(k)?.name)||k;
  const itemSprite=k=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(k)}.png`;
  const ago=t=>{const s=Math.round((Date.now()-new Date(t).getTime())/1000);return s<60?"agora":s<3600?`há ${Math.round(s/60)} min`:s<86400?`há ${Math.round(s/3600)} h`:`há ${Math.round(s/86400)} d`;};
  const money=n=>"₽ "+Number(n||0).toLocaleString("pt-BR");
  const QUESTS=()=>window.hhQuests?.TEMPLATES||[];

  let root=null,timer=null;
  const ui={tab:"players",data:null,log:null,busy:false,err:"",to:"all",kind:"money",sheet:null,filter:""};

  async function refresh(silent){
    if(!M().gm)return;
    if(!silent){ui.busy=true;render();}
    try{
      ui.data=await rpc("hh_gm_overview",cred());
      if(ui.tab==="log")ui.log=await rpc("hh_gm_log",{...cred(),p_limit:200});
      ui.err="";
    }catch(e){ui.err=e.message;}
    ui.busy=false;render();
  }
  function open(){
    if(!M().gm){window.hhMesa?.open();return;}
    if(!root){root=document.createElement("div");root.className="gm7";document.body.appendChild(root);bind();}
    root.hidden=false;document.documentElement.classList.add("gm7-on");refresh();
    clearInterval(timer);timer=setInterval(()=>{if(!root.hidden&&!document.hidden&&!ui.sheet)refresh(true);},20000);
  }
  function close(){if(root)root.hidden=true;clearInterval(timer);document.documentElement.classList.remove("gm7-on");}

  /* ---------- telas ---------- */
  function playerCard(p){
    const s=p.summary||{},team=s.team||[];
    const items=(s.bag||[]).reduce((a,x)=>a+x.q,0)+(s.inv||[]).reduce((a,x)=>a+x.q,0);
    const vida=s.vida?`<span class="gm7-chip vida" title="Vida de exploração">❤ ${s.vida.now}/${s.vida.max}</span>`:"";
    const balls=(s.bag||[]).filter(x=>/ball$/.test(x.slug)).reduce((a,x)=>a+x.q,0);
    return `<article class="gm7-player">
      <header><div class="gm7-pname"><b>${esc(p.name)}</b><button type="button" class="gm7-mini dark" data-gm="pren" data-id="${esc(p.id)}" title="Trocar o nome do jogador (só na mesa)">✎</button><small>${s.trainer?`Treinador(a): ${esc(s.trainer)} · `:""}${ago(p.updatedAt)}</small></div>
        <div class="gm7-chips"><span class="gm7-chip money">${money(s.money)}</span>${vida}<span class="gm7-chip" title="Poké Balls">◓ ${balls}</span><span class="gm7-chip" title="Itens na Mochila">🎒 ${items}</span>${s.dex?.caught?`<span class="gm7-chip" title="Pokédex: capturados / vistos">📕 ${s.dex.caught}/${s.dex.seen}</span>`:""}${(s.badges||[]).length?`<span class="gm7-chip badge" title="Insígnias">🏅 ${s.badges.length}</span>`:""}</div></header>
      <ul class="gm7-team">${team.map(m=>{const pct=m.max?Math.max(0,Math.min(100,Math.round(m.hp/m.max*100))):0;
        return `<li title="${esc(m.name)} · Lv. ${m.level} · ${m.hp}/${m.max} HP${m.ppg?` · ${m.ppg} PPg`:""}">
          <span class="gm7-face" style="--t:${TYPE_COLOR[m.types?.[0]]||"#999"}">${m.img?`<img src="${esc(m.img)}" alt="" loading="lazy">`:`<i>${esc((m.name||"?")[0])}</i>`}</span>
          <b>${esc(m.name)}</b><small>Lv. ${m.level}</small>
          <i class="gm7-hp ${pct<25?"low":pct<50?"mid":""}"><em style="width:${pct}%"></em></i></li>`;}).join("")||`<li class="empty">Sem equipe ainda</li>`}</ul>
      <footer>${s.box?`<small>+${s.box} no PC</small>`:"<small></small>"}<div>
        <button type="button" class="gm7-btn" data-gm="sheet" data-id="${esc(p.id)}">Ver ficha</button>
        <button type="button" class="gm7-btn go" data-gm="give-to" data-id="${esc(p.id)}">🎁 Entregar</button>
        <button type="button" class="gm7-btn x" data-gm="kick" data-id="${esc(p.id)}" title="Remover da mesa">✕</button></div></footer>
    </article>`;
  }
  function playersView(){
    const ps=ui.data?.players||[];
    if(!ps.length)return `<div class="gm7-empty"><b>Ninguém na mesa ainda.</b><p>Passe o código <button type="button" class="gm7-code" data-gm="copy" data-v="${esc(ui.data?.mesa||M().gmCode)}">${esc(ui.data?.mesa||M().gmCode)}</button> para os jogadores. Eles tocam em <b>Mesa</b> no topo da ficha e entram com o código e o nome.</p></div>`;
    const tot=ps.reduce((a,p)=>a+Number(p.summary?.money||0),0);
    return `<div class="gm7-stats"><span><b>${ps.length}</b> jogador${ps.length>1?"es":""}</span><span><b>${ps.reduce((a,p)=>a+(p.summary?.team||[]).length,0)}</b> Pokémon em equipe</span><span><b>${money(tot)}</b> no total</span><span>Nível médio <b>${Math.round(ps.flatMap(p=>(p.summary?.team||[]).map(m=>m.level)).reduce((a,b,_,r)=>a+b/r.length,0))||0}</b></span></div>
      <div class="gm7-grid">${ps.map(playerCard).join("")}</div>`;
  }
  function giveView(){
    const ps=ui.data?.players||[],k=ui.kind;
    const opts=[["money","₽ Dinheiro"],["item","🎒 Item"],["ppg","✦ PPg"],["vida","❤ Vida cheia"],["badge","🏅 Insígnia"],["quest","📜 Missão"],["note","✉ Recado"]];
    let fields="";
    if(k==="money")fields=`<label>Quanto<input name="n" type="number" min="1" step="1" value="500" required></label>`;
    else if(k==="item")fields=`<label>Item do Itemdex (ou um nome livre)<input name="item" list="gm7Items" placeholder="Ex.: Poké Ball, Potion, Leftovers" required></label><datalist id="gm7Items">${itemOptions()}</datalist><label>Quantidade<input name="n" type="number" min="1" value="1" required></label>`;
    else if(k==="ppg")fields=`<label>PPg para cada Pokémon da equipe<input name="n" type="number" min="1" value="3" required></label>`;
    else if(k==="vida")fields=`<p class="gm7-note">Enche a Vida de exploração de quem receber.</p>`;
    else if(k==="badge")fields=`<label>Nome da insígnia<input name="bname" maxlength="40" placeholder="Ex.: Insígnia Rocha" required></label><label>Tipo<select name="btype"><option value="">—</option>${Object.keys(TYPE_COLOR).map(t=>`<option>${t}</option>`).join("")}</select></label><label>Onde / de quem (opcional)<input name="bnote" maxlength="80" placeholder="Ex.: Ginásio de Altamuralha"></label><p class="gm7-note">Acende no estojo de insígnias do Cartão de Treinador.</p>`;
    else if(k==="quest")fields=`<label>Título<input name="title" maxlength="60" placeholder="Ex.: Ervas para a Enfermeira" required></label><label>O que fazer<input name="goal" maxlength="160" placeholder="Ex.: Trazer 3 Oran Berry"></label><label>Recompensa (₽)<input name="reward" type="number" min="0" step="1" value="300"></label>`;
    else fields=`<label>Recado<input name="text" maxlength="200" placeholder="Ex.: Boa sessão! Encontrem-se no Centro Pokémon." required></label>`;
    return `<form class="gm7-give" data-gm="give">
      <fieldset><legend>Para quem</legend><div class="gm7-who">
        <label class="${ui.to==="all"?"on":""}"><input type="radio" name="to" value="all" ${ui.to==="all"?"checked":""}> Todos</label>
        ${ps.map(p=>`<label class="${ui.to===p.id?"on":""}"><input type="radio" name="to" value="${esc(p.id)}" ${ui.to===p.id?"checked":""}> ${esc(p.name)}</label>`).join("")}</div></fieldset>
      <fieldset><legend>O quê</legend><div class="gm7-kinds">${opts.map(([v,l])=>`<button type="button" class="${k===v?"on":""}" data-gm="kind" data-v="${v}">${l}</button>`).join("")}</div></fieldset>
      <div class="gm7-fields">${fields}<label>Bilhete (opcional)<input name="note" maxlength="200" placeholder="Aparece junto da entrega"></label></div>
      <button class="gm7-btn go big" ${ui.busy?"disabled":""}>Entregar</button>
      <p class="gm7-note">Chega na ficha do jogador na próxima vez que ela abrir ou em até 1 minuto, se estiver aberta.</p></form>`;
  }
  let itemOpts="";
  function itemOptions(){
    if(itemOpts)return itemOpts;
    try{itemOpts=[...POKEAPI_ITEM_BY_SLUG.values()].filter(i=>i.category!=="unused").map(i=>`<option value="${esc(i.name)}">`).join("");}catch(e){}
    return itemOpts;
  }
  function logView(){
    const L=ui.log||[],f=ui.filter;
    const list=L.filter(x=>!f||x.player===f||(f==="gm"&&x.kind==="gm"));
    const names=[...new Set(L.map(x=>x.player).filter(Boolean))];
    const ico={money:"₽",level:"⬆",evo:"✨",team:"◓",items:"🎒",badge:"🏅",gm:"♛",join:"→",leave:"←"};
    return `<nav class="gm7-filter"><button type="button" class="${!f?"on":""}" data-gm="filter" data-v="">Tudo</button><button type="button" class="${f==="gm"?"on":""}" data-gm="filter" data-v="gm">Entregas do Mestre</button>${names.map(n=>`<button type="button" class="${f===n?"on":""}" data-gm="filter" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</nav>
      ${list.length?`<ul class="gm7-log">${list.map(x=>`<li class="k-${esc(x.kind)}"><i>${ico[x.kind]||"•"}</i><span>${x.kind==="gm"||!x.player?"":`<b>${esc(x.player)}</b> `}${esc(x.text)}</span><time title="${esc(new Date(x.at).toLocaleString("pt-BR"))}">${ago(x.at)}</time></li>`).join("")}</ul>`
        :`<p class="gm7-empty">Nada registrado ainda. Subir de nível, evoluir, ganhar ou gastar dinheiro e itens aparece aqui.</p>`}`;
  }
  function sheetView(){
    const S=ui.sheet,sh=S.sheet||{},t=sh.trainer||{},team=(sh.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team"),box=(sh.pokemon||[]).filter(p=>(p.storageGroup||"team")!=="team");
    const bag=Object.entries(sh.combatBag||{}).filter(([,q])=>q>0),inv=(t.inventory?.items||[]).filter(i=>Number(i.qty||0)>0);
    const st=p=>{const s=p.stats||{};return ["hp","atk","def","spa","spd","spe"].map(k=>`<span><small>${k.toUpperCase()}</small>${Number(s[k]||0)}</span>`).join("");};
    return `<div class="gm7-sheet"><header><button type="button" class="gm7-btn" data-gm="sheet-close">← Voltar</button><div><b>${esc(S.name)}</b><small>Treinador(a): ${esc(t.name||"—")} · atualizada ${ago(S.updatedAt)} · ${money(t.money)}</small></div></header>
      <h4>Equipe</h4><div class="gm7-mons">${team.map(p=>`<article><div class="gm7-monhead"><span class="gm7-face big" style="--t:${TYPE_COLOR[p.type1]||"#999"}">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="">`:""}</span>
        <div><b>${esc(p.name)}</b><small>Lv. ${Number(p.level||1)} · ${esc([p.type1,p.type2].filter(Boolean).join(" / "))} · ${esc(p.natureName||"")}</small><small>${Number(p.currentHp||0)}/${Number(p.maxHp||0)} HP${p.currentPpg?` · ${p.currentPpg} PPg`:""}</small></div></div>
        <div class="gm7-stat">${st(p)}</div>
        <p><small>Ability</small> ${esc(p.abilityName||p.ability||"—")}</p>
        <p><small>Golpes</small> ${(p.moves||[]).filter(m=>m.active).map(m=>esc(m.name)).join(" · ")||"—"}</p>
        ${p.heldItem||p.item?`<p><small>Item</small> ${esc(p.heldItem||p.item)}</p>`:""}</article>`).join("")||"<p>—</p>"}</div>
      ${box.length?`<h4>PC (${box.length})</h4><p class="gm7-pc">${box.map(p=>`${esc(p.name)} <small>Lv. ${Number(p.level||1)}</small>`).join(" · ")}</p>`:""}
      <h4>Mochila</h4><ul class="gm7-bag">${bag.map(([k,q])=>`<li><img src="${itemSprite(k)}" alt="" loading="lazy">${esc(itemName(k))}<b>×${q}</b></li>`).join("")}${inv.map(i=>`<li><i>📦</i>${esc(i.name)}<b>×${Number(i.qty)}</b></li>`).join("")||(bag.length?"":"<li>Vazia</li>")}</ul>
      ${t.notes?`<h4>Anotações do treinador</h4><p class="gm7-notes">${esc(t.notes).slice(0,1200)}</p>`:""}</div>`;
  }
  function render(){
    if(!root||root.hidden)return;
    const d=ui.data;
    const body=ui.sheet?sheetView():ui.tab==="players"?playersView():ui.tab==="give"?giveView():logView();
    root.innerHTML=`<div class="gm7-win">
      <header class="gm7-top"><div class="gm7-title"><small>♛ Painel do Mestre</small><b>${esc(d?.name||M().gmName||"Mesa")}</b>
        <span>código <button type="button" class="gm7-code" data-gm="copy" data-v="${esc(d?.mesa||M().gmCode)}">${esc(d?.mesa||M().gmCode)}</button> <button type="button" class="gm7-mini" data-gm="rename">renomear</button></span></div>
        <nav class="gm7-tabs">${[["players","Jogadores"],["give","Entregar"],["log","Histórico"]].map(([k,l])=>`<button type="button" class="${ui.tab===k&&!ui.sheet?"on":""}" data-gm="tab" data-v="${k}">${l}</button>`).join("")}</nav>
        <div class="gm7-acts"><button type="button" class="gm7-btn" data-gm="refresh" title="Atualizar">⟳</button><button type="button" class="gm7-btn" data-gm="close">Fechar</button></div></header>
      ${ui.err?`<p class="gm7-err">${esc(ui.err)}</p>`:""}
      <main class="gm7-body${ui.busy?" busy":""}">${!d&&ui.busy?`<p class="gm7-empty">Carregando a mesa…</p>`:body}</main></div>`;
  }

  /* ---------- ações ---------- */
  async function give(form){
    const v=k=>String(form.querySelector(`[name=${k}]`)?.value||"").trim();
    const to=form.querySelector("[name=to]:checked")?.value||"all",k=ui.kind;
    let payload={},label="";
    if(k==="money"){const n=Math.round(Number(v("n")));if(!(n>0))return toast("Valor inválido.");payload={n,label:money(n)};}
    else if(k==="item"){const n=Math.max(1,Math.round(Number(v("n"))||1)),q=v("item");if(!q)return;
      const off=typeof officialItemByQuery==="function"?officialItemByQuery(q):null;
      payload=off&&off.name.toLowerCase()===q.toLowerCase()?{slug:off.apiName,n,label:`${off.name} ×${n}`}:{name:q,n,label:`${q} ×${n}`};}
    else if(k==="ppg"){const n=Math.round(Number(v("n")));if(!(n>0))return;payload={n,label:`+${n} PPg (equipe)`};}
    else if(k==="vida")payload={label:"Vida de exploração cheia"};
    else if(k==="badge"){if(!v("bname"))return;payload={name:v("bname"),type:v("btype"),note:v("bnote"),label:`Insígnia ${v("bname")}`};}
    else if(k==="quest"){if(!v("title"))return;payload={id:"q"+Date.now().toString(36),title:v("title"),goal:v("goal"),reward:Number(v("reward")||0),label:`Missão: ${v("title")}`};}
    else{if(!v("text"))return;payload={text:v("text"),label:`Recado: ${v("text")}`};}
    label=payload.label;
    ui.busy=true;render();
    try{
      await rpc("hh_gm_grant",{...cred(),p_player:to==="all"?null:to,p_kind:k,p_payload:payload,p_note:v("note")||null});
      const who=to==="all"?"todos":(ui.data.players.find(p=>p.id===to)?.name||"jogador");
      toast(`🎁 ${label} → ${who}`);
      // o próprio Mestre também é jogador neste aparelho? recebe na hora
      if(window.hhMesa?.joined()&&(to==="all"||to===M().player))setTimeout(()=>window.hhMesa.pullGrants(),800);
    }catch(e){ui.err=e.message;}
    ui.busy=false;render();
  }
  function bind(){
    root.addEventListener("click",async e=>{
      const b=e.target.closest("[data-gm]");if(!b)return;const a=b.dataset.gm;
      if(a==="close")close();
      else if(a==="refresh")refresh();
      else if(a==="tab"){ui.tab=b.dataset.v;ui.sheet=null;ui.err="";if(ui.tab==="log")refresh();else render();}
      else if(a==="copy")navigator.clipboard?.writeText(b.dataset.v).then(()=>toast("Código copiado!"),()=>{});
      else if(a==="kind"){ui.kind=b.dataset.v;render();}
      else if(a==="give-to"){ui.to=b.dataset.id;ui.tab="give";render();}
      else if(a==="filter"){ui.filter=b.dataset.v;render();}
      else if(a==="sheet"){ui.busy=true;render();try{ui.sheet=await rpc("hh_gm_sheet",{...cred(),p_player:b.dataset.id});if(!ui.sheet?.sheet){ui.sheet=null;toast("Esse jogador ainda não enviou a ficha.");}}catch(err){ui.err=err.message;}ui.busy=false;render();root.querySelector(".gm7-body")?.scrollTo(0,0);}
      else if(a==="sheet-close"){ui.sheet=null;render();}
      else if(a==="pren"){const p=ui.data.players.find(x=>x.id===b.dataset.id);const n=p&&prompt("Nome do jogador (só na mesa):",p.name);if(n&&n.trim()){try{await rpc("hh_gm_rename_player",{...cred(),p_player:p.id,p_name:n.trim()});refresh();}catch(err){ui.err=err.message;render();}}}
      else if(a==="kick"){const p=ui.data.players.find(x=>x.id===b.dataset.id);if(p&&confirm(`Remover ${p.name} da mesa? A cópia da ficha na nuvem é apagada (a do aparelho dele continua).`)){try{await rpc("hh_gm_kick",{...cred(),p_player:p.id});refresh();}catch(err){ui.err=err.message;render();}}}
      else if(a==="rename"){const n=prompt("Nome da mesa:",ui.data?.name||"");if(n){try{await rpc("hh_gm_rename",{...cred(),p_name:n});const st=M();st.gmName=n;try{localStorage.setItem("hh_mesa_v1",JSON.stringify(st));}catch(err){}refresh();}catch(err){ui.err=err.message;render();}}}
    });
    root.addEventListener("change",e=>{if(e.target.name==="to"){ui.to=e.target.value;root.querySelectorAll(".gm7-who label").forEach(l=>l.classList.toggle("on",l.querySelector("input")?.checked));}});
    root.addEventListener("submit",e=>{e.preventDefault();if(e.target.dataset.gm==="give")give(e.target);});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!root.hidden){if(ui.sheet){ui.sheet=null;render();}else close();}});
  }
  window.hhGmPanel={open,close,refresh};
})();
