/* =========================================================================
   V7 — Painel do Mestre
   Mesa (visão geral), Combate (HP/status de todos ao vivo), ficha de cada
   jogador com edição (Pokémon, nível, HP, PPg, status, item, PC, soltar,
   dinheiro, Vida, mochila, dar Pokémon), Entregas e Histórico.
   As mudanças do Mestre viram uma entrega "patch" que a ficha do jogador
   aplica sozinha em poucos segundos; até lá o painel já mostra o valor novo
   (marcado como "aplicando").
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
  const STATUS=()=>{try{return STATUS_BUTTON_ORDER.slice();}catch(e){return ["Queimado","Envenenado","Toxic","Paralisado","Dormindo","Congelado","Confuso","Deep Burn","Exaustão"];}};
  const ST_ICON={Queimado:"🔥",Envenenado:"☠",Toxic:"☣",Paralisado:"⚡",Dormindo:"💤",Congelado:"❄",Confuso:"💫","Deep Burn":"🌋",Exaustão:"🥵"};
  const itemName=k=>(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.get(k)?.name)||(typeof POKEAPI_ITEM_BY_SLUG!=="undefined"&&POKEAPI_ITEM_BY_SLUG.get(k)?.name)||k;
  const itemSprite=k=>window.hhZ?.info(k)?window.pokeApiItemSpriteUrl(k):`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(k)}.png`;
  const ago=t=>{const s=Math.max(0,Math.round((Date.now()-new Date(t).getTime())/1000));return s<60?"agora":s<3600?`há ${Math.round(s/60)} min`:s<86400?`há ${Math.round(s/3600)} h`:`há ${Math.round(s/86400)} d`;};
  const money=n=>"₽ "+Number(n||0).toLocaleString("pt-BR");
  const online=p=>Date.now()-new Date(p.updatedAt).getTime()<150000;
  const artOf=p=>{const u=String(p?.imageUrl||"");if(u)return u;const id=Number(p?.apiData?.pokemonId||0)||Number(String(p?.dex||"").replace(/\D/g,""))||0;return id&&id<1100?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`:"";};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const numOp=(cur,o)=>o==null?cur:typeof o==="object"?("set" in o?Number(o.set):Number(cur||0)+Number(o.add||0)):Number(o);
  const initials=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
  const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h;};

  let root=null,timer=null;
  const ui={view:"mesa",pid:null,data:null,log:null,busy:false,err:"",to:"all",kind:"money",filter:"",sheets:{},over:{},stale:false,step:10};

  /* ---------- dados ---------- */
  const players=()=>ui.data?.players||[];
  const P=id=>players().find(p=>p.id===id);
  async function refresh(silent){
    if(!M().gm)return;
    if(!silent){ui.busy=true;paint();}
    try{
      ui.data=await rpc("hh_gm_overview",cred());
      if(!ui.chalet||!silent)try{ui.chalet=await rpc("hh_gm_chalet",cred());}catch(e){}
      if(ui.view==="log")ui.log=await rpc("hh_gm_log",{...cred(),p_limit:250});
      for(const p of players()){const o=ui.over[p.id];const ap=p.summary?.applied||[];
        if(!o)continue;o.sent=o.sent.filter(x=>!ap.includes(x.id));
        if(!o.queue.length&&!o.inflight.length&&!o.sent.length)delete ui.over[p.id];}
      if(ui.view==="player"&&ui.pid)await loadSheet(ui.pid);
      ui.err="";
    }catch(e){ui.err=e.message;}
    ui.busy=false;paint(silent);
  }
  async function loadSheet(pid,force){
    const p=P(pid);if(!p)return;
    const sig=JSON.stringify({...(p.summary||{}),at:0,applied:0});
    const c=ui.sheets[pid];if(c&&c.sig===sig&&!force)return;
    try{const r=await rpc("hh_gm_sheet",{...cred(),p_player:pid});ui.sheets[pid]={sig,sheet:r?.sheet||null,at:r?.updatedAt};}catch(e){ui.err=e.message;}
  }

  /* ---------- edições do Mestre (fila + prévia) ---------- */
  function over(pid){return ui.over[pid]||(ui.over[pid]={sent:[],inflight:[],queue:[],timer:0});}
  /* mudanças ainda não refletidas na ficha (cada entrega sai da lista quando o jogador confirma) */
  function opsOf(pid){const o=ui.over[pid];if(!o)return [];const ap=P(pid)?.summary?.applied||[];
    return [...o.sent.filter(x=>!ap.includes(x.id)).flatMap(x=>x.ops),...o.inflight,...o.queue];}
  function edit(pid,op){
    const o=over(pid),last=o.queue[o.queue.length-1];
    if(last&&op.t==="mon"&&last.t==="mon"&&last.id===op.id&&Object.keys(op).length===3&&op.hp?.add!=null&&Object.keys(last).length===3&&last.hp?.add!=null){
      last.hp.add+=op.hp.add;
    }else o.queue.push(op);
    clearTimeout(o.timer);o.timer=setTimeout(()=>flush(pid),900);
    try{window.hhClassicSfx?.select?.();}catch(e){}
    paint();
  }
  function describe(pid,ops){
    const R=roster(pid,true),nm=id=>R.find(m=>m.id===id)?.name||"Pokémon";
    const sg=n=>(n>0?"+":"−")+Math.abs(n);
    return ops.map(op=>{
      if(op.t==="mon"){const n=nm(op.id),b=[];
        if(op.release)return `${n} solto`;
        if(op.hp?.add)b.push(`${sg(op.hp.add)} HP`);if(op.hp?.set!=null)b.push(op.hp.set?`HP ${op.hp.set}`:"desmaiou");
        if(op.heal)b.push("curado");if("status" in op)b.push(op.status||"sem status");
        if(op.ppg?.add)b.push(`${sg(op.ppg.add)} PPg`);if(op.ppg?.set!=null)b.push(`PPg ${op.ppg.set}`);
        if(op.level)b.push(`Lv. ${op.level}`);if(op.name)b.push(`agora se chama ${op.name}`);if("item" in op)b.push(op.item?`segura ${op.item}`:"sem item");
        if(op.group)b.push(op.group==="box"?"foi para o PC":"entrou na equipe");
        return `${n}: ${b.join(", ")}`;}
      if(op.t==="money")return op.v.set!=null?`dinheiro = ${money(op.v.set)}`:`${sg(op.v.add)} ₽`;
      if(op.t==="vida")return op.v.set!=null?`Vida ${op.v.set}`:`Vida ${sg(op.v.add)}`;
      if(op.t==="bag")return op.v.set===0?`sem ${itemName(op.slug)}`:`${sg(op.v.add)} ${itemName(op.slug)}`;
      if(op.t==="inv")return op.v.set===0?`sem ${op.name}`:`${sg(op.v.add)} ${op.name}`;
      if(op.t==="healAll")return "Centro Pokémon (equipe curada)";
      return "";
    }).filter(Boolean).join(" · ");
  }
  async function flush(pid){
    const o=ui.over[pid];if(!o||!o.queue.length)return;
    const ops=o.queue.splice(0);o.inflight.push(...ops);
    const label=describe(pid,ops).slice(0,190);
    try{const r=await rpc("hh_gm_grant",{...cred(),p_player:pid,p_kind:"patch",p_payload:{ops,label},p_note:null});o.sent.push({id:r.id,ops});o.inflight=o.inflight.filter(x=>!ops.includes(x));
      if(window.hhMesa?.joined()&&M().player===pid)setTimeout(()=>window.hhMesa.pullGrants(),300);
      setTimeout(()=>refresh(true),5000);setTimeout(()=>refresh(true),13000);
    }catch(e){ui.err=e.message;o.inflight=o.inflight.filter(x=>!ops.includes(x));}
    paint();
  }
  function simMon(m,op){
    if(op.name)m.name=op.name;if(op.level)m.level=clamp(Number(op.level),1,100);
    if(op.heal){m.hp=m.max;m.status="";}
    if(op.hp!=null)m.hp=clamp(Math.round(numOp(m.hp,op.hp)),0,Math.max(1,m.max));
    if("status" in op)m.status=op.status||"";
    if(op.ppg!=null)m.ppg=Math.max(0,Math.round(numOp(m.ppg,op.ppg)));
    if("item" in op)m.item=op.item||"";
    if(op.group)m.group=op.group;
  }
  /* trainer (dinheiro, vida, mochila) com as mudanças pendentes aplicadas */
  function trainerOf(pid){
    const p=P(pid),s=JSON.parse(JSON.stringify(p?.summary||{}));
    s.bag=s.bag||[];s.inv=s.inv||[];
    for(const op of opsOf(pid)){
      if(op.t==="money")s.money=Math.max(0,Math.round(numOp(s.money,op.v)*100)/100);
      if(op.t==="vida"&&s.vida)s.vida.now=clamp(numOp(s.vida.now,op.v),0,s.vida.max);
      if(op.t==="bag"){const b=s.bag.find(x=>x.slug===op.slug);if(b)b.q=Math.max(0,numOp(b.q,op.v));}
      if(op.t==="inv"){const b=s.inv.find(x=>x.name===op.name);if(b)b.q=Math.max(0,numOp(b.q,op.v));}
    }
    s.bag=s.bag.filter(x=>x.q>0);s.inv=s.inv.filter(x=>x.q>0);
    return s;
  }
  /* todos os Pokémon do jogador (ficha da nuvem se houver; senão o resumo) com as mudanças pendentes */
  function roster(pid,raw){
    const p=P(pid),s=p?.summary||{},sh=ui.sheets[pid]?.sheet;
    let list;
    if(sh?.pokemon?.length){
      list=sh.pokemon.map(x=>({id:x.id,name:x.name||"Pokémon",level:Number(x.level||1),hp:Number(x.currentHp||0),max:Number(x.maxHp||0),
        status:(Array.isArray(x.conditions)&&x.conditions[0])||"",ppg:Number(x.currentPpg||0),item:x.heldItem||"",types:[x.type1,x.type2].filter(Boolean),
        img:artOf(x),group:(x.storageGroup||"team")==="team"?"team":"box",stats:x.stats||{},ability:x.abilityName||x.ability||"",nature:x.natureName||"",
        moves:(x.moves||[]).filter(m=>m.active).map(m=>m.name),shiny:!!x.shiny}));
      // o resumo é mais novo para HP/status da equipe
      for(const t of s.team||[]){const m=list.find(x=>x.id===t.id);if(m)Object.assign(m,{hp:t.hp,max:t.max,status:t.status||m.status,ppg:t.ppg,level:t.level,name:t.name});}
    }else{
      list=[...(s.team||[]).map(m=>({...m,group:"team"})),...(s.boxList||[]).map(m=>({...m,group:"box",hp:null,max:null}))];
    }
    if(raw)return list;
    for(const op of opsOf(pid)){
      if(op.t==="healAll")list.filter(m=>m.group==="team").forEach(m=>{m.hp=m.max;m.status="";});
      if(op.t!=="mon")continue;
      const i=list.findIndex(m=>m.id===op.id);if(i<0)continue;
      if(op.release){list.splice(i,1);continue;}
      simMon(list[i],op);
    }
    return list;
  }
  const pending=pid=>opsOf(pid).length;

  /* ---------- peças ---------- */
  const face=(m,cls="")=>`<span class="gm7-face ${cls}" style="--t:${TYPE_COLOR[m.types?.[0]]||"#8a90a0"}">${m.img?`<img src="${esc(m.img)}" alt="" loading="lazy">`:`<i>${esc((m.name||"?")[0])}</i>`}</span>`;
  const types=m=>(m.types||[]).map(t=>`<em class="gm7-type" style="--t:${TYPE_COLOR[t]||"#888"}">${esc(t)}</em>`).join("");
  const hpbar=(m,big)=>{const pct=m.max?clamp(Math.round(m.hp/m.max*100),0,100):0;return `<div class="gm7-hpw${big?" big":""}"><i class="gm7-hp ${m.hp<=0?"ko":pct<25?"low":pct<50?"mid":""}"><em style="width:${pct}%"></em></i>${big?`<b>${m.hp}<small>/${m.max}</small></b>`:""}</div>`;};
  const stPill=s=>s?`<span class="gm7-st" title="${esc(s)}">${ST_ICON[s]||"•"} ${esc(s)}</span>`:"";
  const dot=p=>`<i class="gm7-on ${online(p)?"yes":""}" title="${online(p)?"Ficha aberta agora":"Ficha fechada · visto "+ago(p.updatedAt)}"></i>`;
  const avatar=(p,big)=>{const ph=p.summary?.photo;return `<span class="gm7-ava${big?" big":""}" style="--h:${hue(p.name)}">${ph?`<img src="${esc(ph)}" alt="">`:esc(initials(p.name))}</span>`;};
  const pendTag=p=>{const n=pending(p.id);return n?`<span class="gm7-pend" title="O painel já mostra o valor novo; a ficha do jogador aplica sozinha">⏳ ${online(p)?"aplicando…":"espera a ficha abrir"}</span>`:"";};
  const statusSel=(pid,m)=>`<select class="gm7-sel" data-ed="status" data-pid="${esc(pid)}" data-mid="${esc(m.id)}" title="Status"><option value="">Sem status</option>${STATUS().map(s=>`<option value="${esc(s)}" ${m.status===s?"selected":""}>${ST_ICON[s]||""} ${esc(s)}</option>`).join("")}</select>`;
  const hpBtns=(pid,m)=>`<div class="gm7-hpbtns">${[-10,-5,-1,1,5,10].map(n=>`<button type="button" class="${n<0?"dmg":"heal"}" data-gm="hp" data-pid="${esc(pid)}" data-mid="${esc(m.id)}" data-v="${n}">${n>0?"+"+n:"−"+Math.abs(n)}</button>`).join("")}</div>
      <div class="gm7-custom"><input type="number" min="1" step="1" value="${ui.step}" data-ed="step" aria-label="Valor"><button type="button" class="dmg" data-gm="hpn" data-sign="-1" data-pid="${esc(pid)}" data-mid="${esc(m.id)}">⚔ Dano</button><button type="button" class="heal" data-gm="hpn" data-sign="1" data-pid="${esc(pid)}" data-mid="${esc(m.id)}">✚ Cura</button></div>`;

  /* ---------- telas ---------- */
  function mesaView(){
    const ps=players();
    if(!ps.length)return `<div class="gm7-empty"><div class="gm7-big">♛</div><b>Ninguém na mesa ainda.</b><p>Passe o código <button type="button" class="gm7-code" data-gm="copy" data-v="${esc(ui.data?.mesa||M().gmCode)}">${esc(ui.data?.mesa||M().gmCode)}</button> para os jogadores. Eles tocam em <b>Mesa</b> no topo da ficha e entram com o código e o nome.</p></div>`;
    const mons=ps.flatMap(p=>p.summary?.team||[]);
    const avg=mons.length?Math.round(mons.reduce((a,m)=>a+m.level,0)/mons.length):0;
    const tiles=[["👥",ps.length,"jogadores"],["🟢",ps.filter(online).length,"com a ficha aberta"],["◓",mons.length,"Pokémon em equipe"],["⬆",avg,"nível médio"],["₽",ps.reduce((a,p)=>a+Number(p.summary?.money||0),0).toLocaleString("pt-BR"),"no total"]];
    return `<div class="gm7-tiles">${tiles.map(([i,n,l])=>`<div><i>${i}</i><b>${n}</b><small>${l}</small></div>`).join("")}</div>
      <div class="gm7-grid">${ps.map(playerCard).join("")}</div>`;
  }
  function playerCard(p){
    const s=trainerOf(p.id),team=roster(p.id).filter(m=>m.group==="team").slice(0,6);
    const balls=(s.bag||[]).filter(x=>/ball$/.test(x.slug)).reduce((a,x)=>a+x.q,0),items=(s.bag||[]).reduce((a,x)=>a+x.q,0)+(s.inv||[]).reduce((a,x)=>a+x.q,0);
    return `<article class="gm7-player" style="--h:${hue(p.name)}">
      <header>${avatar(p)}<div class="gm7-pname"><b>${esc(p.name)} ${dot(p)}</b><small>${s.trainer?`Treinador(a) ${esc(s.trainer)} · `:""}${ago(p.updatedAt)}</small></div>
        <button type="button" class="gm7-icon" data-gm="pren" data-id="${esc(p.id)}" title="Trocar o nome do jogador (só na mesa)">✎</button></header>
      <div class="gm7-chips"><span class="gm7-chip money">${money(s.money)}</span>${s.vida?`<span class="gm7-chip vida" title="Vida de exploração">❤ ${s.vida.now}/${s.vida.max}</span>`:""}<span class="gm7-chip" title="Poké Balls">◓ ${balls}</span><span class="gm7-chip" title="Itens na Mochila">🎒 ${items}</span>${s.dex?.caught?`<span class="gm7-chip" title="Pokédex: capturados / vistos">📕 ${s.dex.caught}/${s.dex.seen}</span>`:""}${(s.badges||[]).length?`<span class="gm7-chip badge" title="${esc(s.badges.join(", "))}">🏅 ${s.badges.length}</span>`:""}${pendTag(p)}</div>
      <ul class="gm7-team">${team.map(m=>`<li class="${m.hp<=0?"ko":""}" title="${esc(m.name)} · Lv. ${m.level} · ${m.hp}/${m.max} HP${m.status?" · "+esc(m.status):""}">${face(m)}<div><b>${esc(m.name)}</b><small>Lv. ${m.level}${m.status?" "+(ST_ICON[m.status]||""):""}</small>${hpbar(m)}</div></li>`).join("")||`<li class="empty">Sem equipe ainda</li>`}</ul>
      <footer><small>${s.box?`+${s.box} no PC`:""}</small><div>
        <button type="button" class="gm7-btn" data-gm="player" data-id="${esc(p.id)}">Abrir ficha</button>
        <button type="button" class="gm7-btn go" data-gm="give-to" data-id="${esc(p.id)}">🎁</button>
        <button type="button" class="gm7-btn x" data-gm="kick" data-id="${esc(p.id)}" title="Remover da mesa">✕</button></div></footer>
    </article>`;
  }
  function combatView(){
    const ps=players();
    if(!ps.length)return mesaView();
    return `<div class="gm7-bar"><p>Clique nos botões para tirar ou devolver HP. Tudo chega na ficha do jogador em poucos segundos.</p>
        <label class="gm7-stepl">Valor de Dano/Cura <input type="number" min="1" step="1" value="${ui.step}" data-ed="step"></label>
        <button type="button" class="gm7-btn go" data-gm="healall-all">✚ Centro Pokémon para todos</button></div>
      ${ps.map(p=>{const team=roster(p.id).filter(m=>m.group==="team").slice(0,6);
        return `<section class="gm7-cplayer" style="--h:${hue(p.name)}"><header>${avatar(p)}<div><b>${esc(p.name)} ${dot(p)}</b><small>${esc(p.summary?.trainer||"")}</small></div>${pendTag(p)}
          <span class="gm7-sp"></span><button type="button" class="gm7-btn" data-gm="healall" data-pid="${esc(p.id)}">✚ Centro Pokémon</button><button type="button" class="gm7-btn" data-gm="player" data-id="${esc(p.id)}">Ficha →</button></header>
          <div class="gm7-ctiles">${team.map(m=>`<div class="gm7-ctile ${m.hp<=0?"ko":""}" style="--t:${TYPE_COLOR[m.types?.[0]]||"#8a90a0"}">
            <div class="gm7-chead">${face(m)}<div><b>${esc(m.name)}</b><small>Lv. ${m.level} ${types(m)}</small></div>${stPill(m.status)}</div>
            ${hpbar(m,true)}${hpBtns(p.id,m)}
            <div class="gm7-crow">${statusSel(p.id,m)}<span class="gm7-ppg"><button type="button" data-gm="ppg" data-pid="${esc(p.id)}" data-mid="${esc(m.id)}" data-v="-1">−</button><b>${m.ppg||0}</b><small>PPg</small><button type="button" data-gm="ppg" data-pid="${esc(p.id)}" data-mid="${esc(m.id)}" data-v="1">+</button></span>
              <button type="button" class="gm7-btn sm x" data-gm="ko" data-pid="${esc(p.id)}" data-mid="${esc(m.id)}" title="Desmaiar">KO</button><button type="button" class="gm7-btn sm go" data-gm="heal" data-pid="${esc(p.id)}" data-mid="${esc(m.id)}" title="HP cheio e sem status">Curar</button></div></div>`).join("")||`<p class="gm7-muted">Sem equipe.</p>`}</div></section>`;}).join("")}`;
  }
  function playerView(){
    const p=P(ui.pid);if(!p)return `<p class="gm7-empty">Jogador não encontrado.</p>`;
    const s=trainerOf(p.id),R=roster(p.id),team=R.filter(m=>m.group==="team"),box=R.filter(m=>m.group==="box"),sh=ui.sheets[p.id]?.sheet,pid=esc(p.id);
    const notes=sh?.trainer?.notes||"";
    return `<div class="gm7-phero" style="--h:${hue(p.name)}">${avatar(p,true)}
        <div class="gm7-pinfo"><b>${esc(p.name)} ${dot(p)} <button type="button" class="gm7-icon" data-gm="pren" data-id="${pid}" title="Trocar nome do jogador">✎</button></b>
          <small>Treinador(a) ${esc(s.trainer||"—")} · ficha ${ago(p.updatedAt)}${s.dex?.seen?` · Pokédex ${s.dex.caught}/${s.dex.seen}`:""}${(s.badges||[]).length?` · 🏅 ${esc(s.badges.join(", "))}`:""}</small>${pendTag(p)}</div>
        <div class="gm7-wallet"><span class="gm7-lbl">Dinheiro</span><b>${money(s.money)}</b>
          <div class="gm7-inl"><input type="number" min="0" step="1" placeholder="valor" data-ed="mval" data-pid="${pid}"><button type="button" class="heal" data-gm="money" data-op="add" data-pid="${pid}" title="Dar">+</button><button type="button" class="dmg" data-gm="money" data-op="sub" data-pid="${pid}" title="Tirar">−</button><button type="button" data-gm="money" data-op="set" data-pid="${pid}" title="Definir o valor exato">=</button></div></div>
        ${s.vida?`<div class="gm7-wallet"><span class="gm7-lbl">Vida de exploração</span><b>❤ ${s.vida.now}/${s.vida.max}</b>
          <div class="gm7-inl"><button type="button" class="dmg" data-gm="vida" data-v="-5" data-pid="${pid}">−5</button><button type="button" class="dmg" data-gm="vida" data-v="-1" data-pid="${pid}">−1</button><button type="button" class="heal" data-gm="vida" data-v="1" data-pid="${pid}">+1</button><button type="button" class="heal" data-gm="vida" data-v="max" data-pid="${pid}">cheia</button></div></div>`:""}
        <div class="gm7-heroacts"><button type="button" class="gm7-btn go" data-gm="healall" data-pid="${pid}">✚ Centro Pokémon</button><button type="button" class="gm7-btn" data-gm="give-to" data-id="${pid}">🎁 Entregar</button><button type="button" class="gm7-btn" data-gm="reload" data-pid="${pid}" title="Buscar a ficha de novo">⟳</button></div></div>
      ${!sh?`<p class="gm7-note">${p.summary?"Mostrando o resumo. A ficha completa aparece quando o jogador enviar a primeira cópia.":"Esse jogador ainda não enviou a ficha."}</p>`:""}
      <h3 class="gm7-h">Equipe <small>${team.length}/6</small></h3>
      <div class="gm7-mons">${team.map(m=>monCard(p.id,m)).join("")||`<p class="gm7-muted">Sem Pokémon na equipe.</p>`}</div>
      <h3 class="gm7-h">PC <small>${box.length}</small></h3>
      ${box.length?`<div class="gm7-pc">${box.map(m=>`<div class="gm7-pcm">${face(m,"sm")}<div><b>${esc(m.name)}</b><small>Lv. ${m.level}</small></div>
        <button type="button" class="gm7-btn sm" data-gm="grp" data-v="team" data-pid="${pid}" data-mid="${esc(m.id)}" ${team.length>=6?"disabled title='Equipe cheia'":""}>→ Equipe</button>
        <button type="button" class="gm7-btn sm x" data-gm="release" data-pid="${pid}" data-mid="${esc(m.id)}" title="Soltar">✕</button></div>`).join("")}</div>`:`<p class="gm7-muted">PC vazio.</p>`}
      <h3 class="gm7-h">Dar um Pokémon</h3>
      <form class="gm7-form gm7-givemon" data-gm="givemon" data-pid="${pid}">
        <label>Espécie<input name="species" list="gm7Species" placeholder="Ex.: Eevee, Puffler" required autocomplete="off"></label>
        <label>Nível<input name="level" type="number" min="1" max="100" value="${Math.max(5,Math.round(team.reduce((a,m)=>a+m.level,0)/(team.length||1))||5)}"></label>
        <label>Apelido (opcional)<input name="nick" maxlength="40"></label>
        <label>Vai para<select name="group"><option value="team">Equipe (se tiver vaga)</option><option value="box">PC</option></select></label>
        <label class="gm7-check"><input type="checkbox" name="shiny"> ✦ Shiny</label>
        <button class="gm7-btn go">◓ Dar Pokémon</button></form>
      <h3 class="gm7-h">Mochila</h3>
      <div class="gm7-bagw"><ul class="gm7-bag">${s.bag.map(x=>`<li><img src="${itemSprite(x.slug)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(itemName(x.slug))}</span><b>×${x.q}</b>
          <button type="button" class="dmg" data-gm="bag" data-slug="${esc(x.slug)}" data-v="-1" data-pid="${pid}" title="Tirar 1">−</button><button type="button" class="heal" data-gm="bag" data-slug="${esc(x.slug)}" data-v="1" data-pid="${pid}" title="Dar 1">+</button><button type="button" data-gm="bag" data-slug="${esc(x.slug)}" data-v="0" data-pid="${pid}" title="Tirar todos">🗑</button></li>`).join("")}
        ${s.inv.map(x=>`<li><i>📦</i><span>${esc(x.name)}</span><b>×${x.q}</b>
          <button type="button" class="dmg" data-gm="inv" data-name="${esc(x.name)}" data-v="-1" data-pid="${pid}">−</button><button type="button" class="heal" data-gm="inv" data-name="${esc(x.name)}" data-v="1" data-pid="${pid}">+</button><button type="button" data-gm="inv" data-name="${esc(x.name)}" data-v="0" data-pid="${pid}">🗑</button></li>`).join("")}
        ${!s.bag.length&&!s.inv.length?`<li class="empty">Mochila vazia</li>`:""}</ul>
        <form class="gm7-form gm7-additem" data-gm="additem" data-pid="${pid}"><input name="item" list="gm7Items" placeholder="Adicionar item (Itemdex ou nome livre)" required><input name="n" type="number" min="1" value="1" aria-label="Quantidade"><button class="gm7-btn go">+ Adicionar</button></form></div>
      ${notes?`<h3 class="gm7-h">Anotações do treinador</h3><p class="gm7-notes">${esc(notes).slice(0,1500)}</p>`:""}`;
  }
  function monCard(pid,m){
    const id=esc(m.id),P_=esc(pid),st=m.stats||{};
    return `<article class="gm7-mon ${m.hp<=0?"ko":""}" style="--t:${TYPE_COLOR[m.types?.[0]]||"#8a90a0"}">
      <div class="gm7-monhead">${face(m,"big")}<div class="gm7-monid">
        <input class="gm7-name" value="${esc(m.name)}" maxlength="40" data-ed="name" data-pid="${P_}" data-mid="${id}" title="Nome / apelido">
        <div>${types(m)}${m.nature?`<small>${esc(m.nature)}</small>`:""}${m.shiny?`<small>✦ shiny</small>`:""}</div></div>
        <label class="gm7-lv">Lv.<input type="number" min="1" max="100" value="${m.level}" data-ed="level" data-pid="${P_}" data-mid="${id}"></label></div>
      ${m.max!=null?`${hpbar(m,true)}${hpBtns(pid,m)}
      <div class="gm7-crow"><label class="gm7-mini-l">HP <input type="number" min="0" max="${m.max}" value="${m.hp}" data-ed="hpset" data-pid="${P_}" data-mid="${id}"></label>
        <label class="gm7-mini-l">PPg <input type="number" min="0" value="${m.ppg||0}" data-ed="ppgset" data-pid="${P_}" data-mid="${id}"></label>${statusSel(pid,m)}</div>`:""}
      <div class="gm7-crow"><label class="gm7-mini-l grow">Item <input value="${esc(m.item||"")}" list="gm7Items" placeholder="nenhum" data-ed="item" data-pid="${P_}" data-mid="${id}"></label></div>
      ${Object.keys(st).length?`<div class="gm7-stat">${["hp","atk","def","spa","spd","spe"].map(k=>`<span><small>${k.toUpperCase()}</small>${Number(st[k]||0)}</span>`).join("")}</div>`:""}
      ${m.ability||m.moves?.length?`<p class="gm7-kv"><small>Ability</small>${esc(m.ability||"—")}</p><p class="gm7-kv"><small>Golpes</small>${(m.moves||[]).map(esc).join(" · ")||"—"}</p>`:""}
      <div class="gm7-crow end"><button type="button" class="gm7-btn sm x" data-gm="ko" data-pid="${P_}" data-mid="${id}">KO</button><button type="button" class="gm7-btn sm go" data-gm="heal" data-pid="${P_}" data-mid="${id}">Curar</button>
        <button type="button" class="gm7-btn sm" data-gm="grp" data-v="box" data-pid="${P_}" data-mid="${id}">→ PC</button><button type="button" class="gm7-btn sm x" data-gm="release" data-pid="${P_}" data-mid="${id}" title="Soltar este Pokémon">Soltar</button></div>
    </article>`;
  }
  function giveView(){
    const ps=players(),k=ui.kind;
    const opts=[["money","₽ Dinheiro"],["item","🎒 Item"],["mon","◓ Pokémon"],["ppg","✦ PPg"],["vida","❤ Vida cheia"],["badge","🏅 Insígnia"],["quest","📜 Missão"],["note","✉ Recado"]];
    let fields="";
    if(k==="money")fields=`<label>Quanto<input name="n" type="number" min="1" step="1" value="500" required></label>`;
    else if(k==="item")fields=`<label>Item do Itemdex (ou um nome livre)<input name="item" list="gm7Items" placeholder="Ex.: Poké Ball, Potion, Leftovers" required></label><label>Quantidade<input name="n" type="number" min="1" value="1" required></label>`;
    else if(k==="mon")fields=`<label>Espécie<input name="species" list="gm7Species" placeholder="Ex.: Eevee" required autocomplete="off"></label><label>Nível<input name="level" type="number" min="1" max="100" value="5"></label><label>Vai para<select name="group"><option value="team">Equipe (se tiver vaga)</option><option value="box">PC</option></select></label><label class="gm7-check"><input type="checkbox" name="shiny"> ✦ Shiny</label><p class="gm7-note">Cada jogador escolhido recebe um.</p>`;
    else if(k==="ppg")fields=`<label>PPg para cada Pokémon da equipe<input name="n" type="number" min="1" value="3" required></label>`;
    else if(k==="vida")fields=`<p class="gm7-note">Enche a Vida de exploração de quem receber.</p>`;
    else if(k==="badge")fields=`<label>Nome da insígnia<input name="bname" maxlength="40" placeholder="Ex.: Insígnia Rocha" required></label><label>Tipo<select name="btype"><option value="">—</option>${Object.keys(TYPE_COLOR).map(t=>`<option>${t}</option>`).join("")}</select></label><label>Onde / de quem (opcional)<input name="bnote" maxlength="80" placeholder="Ex.: Ginásio de Altamuralha"></label><p class="gm7-note">Acende no estojo de insígnias do Cartão de Treinador.</p>`;
    else if(k==="quest")fields=`<label>Título<input name="title" maxlength="60" placeholder="Ex.: Ervas para a Enfermeira" required></label><label>O que fazer<input name="goal" maxlength="160" placeholder="Ex.: Trazer 3 Oran Berry"></label><label>Recompensa (₽)<input name="reward" type="number" min="0" step="1" value="300"></label>`;
    else fields=`<label>Recado<input name="text" maxlength="200" placeholder="Ex.: Boa sessão! Encontrem-se no Centro Pokémon." required></label>`;
    return `<form class="gm7-give" data-gm="give">
      <section><h3 class="gm7-h">Para quem</h3><div class="gm7-who">
        <label class="${ui.to==="all"?"on":""}"><input type="radio" name="to" value="all" ${ui.to==="all"?"checked":""}> 👥 Todos</label>
        ${ps.map(p=>`<label class="${ui.to===p.id?"on":""}"><input type="radio" name="to" value="${esc(p.id)}" ${ui.to===p.id?"checked":""}> ${esc(p.name)}</label>`).join("")}</div></section>
      <section><h3 class="gm7-h">O quê</h3><div class="gm7-kinds">${opts.map(([v,l])=>`<button type="button" class="${k===v?"on":""}" data-gm="kind" data-v="${v}">${l}</button>`).join("")}</div></section>
      <section class="gm7-fields">${fields}<label>Bilhete (opcional)<input name="note" maxlength="200" placeholder="Aparece junto da entrega"></label></section>
      <button class="gm7-btn go big" ${ui.busy?"disabled":""}>🎁 Entregar</button>
      <p class="gm7-note">Chega em poucos segundos se a ficha estiver aberta; se não, na próxima vez que o jogador abrir.</p></form>`;
  }
  function logView(){
    const L=ui.log||[],f=ui.filter;
    const list=L.filter(x=>!f||x.player===f||(f==="gm"&&x.kind==="gm"));
    const names=[...new Set(L.map(x=>x.player).filter(Boolean))];
    const ico={money:"₽",level:"⬆",evo:"✨",team:"◓",items:"🎒",badge:"🏅",gm:"♛",join:"→",leave:"←"};
    const day=t=>new Date(t).toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"});
    let last="";
    return `<nav class="gm7-filter"><button type="button" class="${!f?"on":""}" data-gm="filter" data-v="">Tudo</button><button type="button" class="${f==="gm"?"on":""}" data-gm="filter" data-v="gm">♛ Do Mestre</button>${names.map(n=>`<button type="button" class="${f===n?"on":""}" data-gm="filter" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</nav>
      ${list.length?`<ul class="gm7-log">${list.map(x=>{const d=day(x.at),h=d!==last?`<li class="gm7-day">${esc(d)}</li>`:"";last=d;
        return h+`<li class="k-${esc(x.kind)}"><i>${ico[x.kind]||"•"}</i><span>${x.kind==="gm"||!x.player?"":`<b>${esc(x.player)}</b> `}${esc(x.text)}</span><time title="${esc(new Date(x.at).toLocaleString("pt-BR"))}">${new Date(x.at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</time></li>`;}).join("")}</ul>`
        :`<p class="gm7-empty">Nada registrado ainda. Subir de nível, evoluir, ganhar ou gastar dinheiro e itens aparece aqui.</p>`}`;
  }

  /* ---------- moldura ---------- */
  let itemOpts="",speciesOpts="",speciesLoading=false,lastHtml="";
  function itemOptions(){
    if(itemOpts)return itemOpts;
    try{itemOpts=[...POKEAPI_ITEM_BY_SLUG.values()].filter(i=>i.category!=="unused").map(i=>`<option value="${esc(i.name)}">`).join("");}catch(e){}
    return itemOpts;
  }
  function speciesOptions(){
    if(speciesOpts||speciesLoading)return speciesOpts;
    speciesLoading=true;
    let gm=[];try{gm=(window.HH_GM_CATALOG_BRIDGE?.getCatalog()||[]).map(s=>s.name).filter(Boolean);}catch(e){}
    fetch("https://pokeapi.co/api/v2/pokemon-species?limit=1300").then(r=>r.json()).then(j=>{
      const nice=n=>n.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");
      const all=[...new Set([...gm,...(j.results||[]).map(x=>nice(x.name))])];
      speciesOpts=all.map(n=>`<option value="${esc(n)}">`).join("");
      const dl=document.getElementById("gm7Species");if(dl)dl.innerHTML=speciesOpts;
    }).catch(()=>{speciesOpts=gm.map(n=>`<option value="${esc(n)}">`).join("");});
    return speciesOpts;
  }
  const VIEWS=[["mesa","🏰","Mesa"],["combat","⚔","Combate"],["give","🎁","Entregar"],["log","📜","Histórico"]];
  function paint(silent){
    if(!root||root.hidden)return;
    const a=document.activeElement;
    if(silent&&a&&root.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)){ui.stale=true;return;}
    ui.stale=false;
    const d0=0;const d=ui.data,scroll=root.querySelector(".gm7-body")?.scrollTop||0;
    const body=ui.view==="player"?playerView():ui.view==="combat"?combatView():ui.view==="give"?giveView():ui.view==="log"?logView():mesaView();
    const title=ui.view==="player"?(P(ui.pid)?.name||"Jogador"):VIEWS.find(v=>v[0]===ui.view)?.[2]||"";
    const html=`<div class="gm7-win">
      <aside class="gm7-side">
        <div class="gm7-brand"><span class="gm7-crown">♛</span><div><small>Painel do Mestre</small>${ui.renaming?`<form class="gm7-rename" data-gm-form="rename"><input name="name" maxlength="60" value="${esc(d?.name||M().gmName||"")}" aria-label="Nome da mesa" autocomplete="off"><span><button type="submit" class="gm7-icon ok" title="Salvar">✓</button><button type="button" class="gm7-icon" data-gm="rename-cancel" title="Cancelar">✕</button></span></form>`
          :`<button type="button" class="gm7-name" data-gm="rename" title="Clique para mudar o nome da mesa"><b>${esc(d?.name||M().gmName||"Mesa")}</b><i>✎</i></button>`}</div></div>
        <div class="gm7-codebox"><span>código</span><button type="button" class="gm7-code" data-gm="copy" data-v="${esc(d?.mesa||M().gmCode)}" title="Copiar">${esc(d?.mesa||M().gmCode)}</button><button type="button" class="gm7-icon" data-gm="rename" title="Renomear a mesa">✎</button></div>
        <button type="button" class="gm7-chalet ${ui.chalet?.unlocked?"on":""}" data-gm="chalet" title="O Chalé é da mesa toda: casa, horta, treino e creche dos Pokémon">${window.hhArenaPix?window.hhArenaPix.svg(ui.chalet?.unlocked?"house":"lock",22):"🏡"}<span><b>Chalé</b><small>${ui.chalet?.unlocked?"aberto para a mesa":"trancado"}</small></span><em>${ui.chalet?.unlocked?"trancar":"destrancar"}</em></button><button type="button" class="gm7-chalet gm7-chalet-open" data-gm="chalet-open" title="Abrir o Chalé como Mestre para testar (funciona mesmo trancado)">${window.hhArenaPix?window.hhArenaPix.svg("house",22):"🏡"}<span><b>Abrir Chalé</b><small>entrar para testar</small></span><em>abrir</em></button>
        <nav class="gm7-nav">${VIEWS.map(([k,i,l])=>`<button type="button" class="${ui.view===k?"on":""}" data-gm="view" data-v="${k}"><i>${i}</i>${l}</button>`).join("")}</nav>
        <div class="gm7-plist"><small>Jogadores</small>${players().map(p=>`<button type="button" class="${ui.view==="player"&&ui.pid===p.id?"on":""}" data-gm="player" data-id="${esc(p.id)}">${avatar(p)}<span>${esc(p.name)}</span>${dot(p)}</button>`).join("")||`<em>—</em>`}</div>
      </aside>
      <section class="gm7-main">
        <header class="gm7-head"><h2>${ui.view==="player"?`<button type="button" class="gm7-icon" data-gm="view" data-v="mesa" title="Voltar">←</button> `:""}${esc(title)}</h2>
          <span class="gm7-sync">${ui.busy?"atualizando…":"ao vivo · atualiza sozinho"}</span>
          <button type="button" class="gm7-btn" data-gm="refresh" title="Atualizar agora">⟳</button><button type="button" class="gm7-btn" data-gm="close">Fechar ✕</button></header>
        ${ui.err?`<p class="gm7-err">${esc(ui.err)} <button type="button" class="gm7-icon" data-gm="clr">✕</button></p>`:""}
        <main class="gm7-body${ui.busy&&!d?" busy":""}">${!d&&ui.busy?`<p class="gm7-empty">Carregando a mesa…</p>`:body}</main>
      </section>
      <datalist id="gm7Items">${itemOptions()}</datalist><datalist id="gm7Species">${speciesOptions()}</datalist></div>`;
    // atualização automática sem mudança nenhuma: não redesenha (evita piscar as imagens)
    if(html===lastHtml)return;lastHtml=html;
    root.innerHTML=html;
    const b=root.querySelector(".gm7-body");if(b&&silent!=="top")b.scrollTop=scroll;
  }

  /* ---------- ações ---------- */
  async function give(form){
    const v=k=>String(form.querySelector(`[name=${k}]`)?.value||"").trim();
    const to=form.querySelector("[name=to]:checked")?.value||"all",k=ui.kind;
    let payload={};
    if(k==="money"){const n=Math.round(Number(v("n")));if(!(n>0))return toast("Valor inválido.");payload={n,label:money(n)};}
    else if(k==="item")payload=itemPayload(v("item"),v("n"));
    else if(k==="mon"){if(!v("species"))return;payload={species:v("species"),level:Number(v("level")||5),group:v("group"),shiny:!!form.querySelector("[name=shiny]")?.checked,label:`Pokémon: ${v("species")} Lv. ${v("level")||5}`};}
    else if(k==="ppg"){const n=Math.round(Number(v("n")));if(!(n>0))return;payload={n,label:`+${n} PPg (equipe)`};}
    else if(k==="vida")payload={label:"Vida de exploração cheia"};
    else if(k==="badge"){if(!v("bname"))return;payload={name:v("bname"),type:v("btype"),note:v("bnote"),label:`Insígnia ${v("bname")}`};}
    else if(k==="quest"){if(!v("title"))return;payload={id:"q"+Date.now().toString(36),title:v("title"),goal:v("goal"),reward:Number(v("reward")||0),label:`Missão: ${v("title")}`};}
    else{if(!v("text"))return;payload={text:v("text"),label:`Recado: ${v("text")}`};}
    if(!payload)return;
    await grant(to==="all"?null:to,k,payload,v("note")||null);
  }
  function itemPayload(q,nRaw){
    const n=Math.max(1,Math.round(Number(nRaw)||1));if(!q)return null;
    const off=typeof officialItemByQuery==="function"?officialItemByQuery(q):null;
    return off&&off.name.toLowerCase()===q.toLowerCase()?{slug:off.apiName,n,label:`${off.name} ×${n}`}:{name:q,n,label:`${q} ×${n}`};
  }
  async function grant(pid,kind,payload,note){
    ui.busy=true;paint();
    try{
      await rpc("hh_gm_grant",{...cred(),p_player:pid,p_kind:kind,p_payload:payload,p_note:note});
      toast(`🎁 ${payload.label} → ${pid?(P(pid)?.name||"jogador"):"todos"}`);
      if(window.hhMesa?.joined()&&(!pid||pid===M().player))setTimeout(()=>window.hhMesa.pullGrants(),600);
      setTimeout(()=>refresh(true),6000);
    }catch(e){ui.err=e.message;}
    ui.busy=false;paint();
  }
  const monOf=(pid,mid)=>roster(pid).find(m=>m.id===mid);
  function bind(){
    root.addEventListener("click",async e=>{
      const b=e.target.closest("[data-gm]");if(!b||b.tagName==="FORM")return;const a=b.dataset.gm,pid=b.dataset.pid,mid=b.dataset.mid;
      if(a==="close")close();
      else if(a==="refresh")refresh();
      else if(a==="clr"){ui.err="";paint();}
      else if(a==="chalet-open"){if(!window.hhChalet){toast("O Chalé ainda está carregando.");return;}close();window.hhChalet.open();return;}
      else if(a==="chalet"){const on=!ui.chalet?.unlocked;if(!confirm(on?"Destrancar o Chalé para todos da mesa?\n(Normalmente depois dos 5 ginásios.)":"Trancar o Chalé? Os jogadores param de ver, mas nada se perde."))return;
        try{ui.chalet=await rpc("hh_gm_chalet",{...cred(),p_unlock:on});toast(on?"🏡 Chalé destrancado para a mesa!":"Chalé trancado.");}catch(err){ui.err=err.message;}paint();}
      else if(a==="view"){ui.view=b.dataset.v;ui.err="";if(ui.view==="log")refresh();else paint("top");}
      else if(a==="player"){ui.view="player";ui.pid=b.dataset.id;paint("top");await loadSheet(ui.pid,true);paint();}
      else if(a==="reload"){await loadSheet(pid,true);paint();}
      else if(a==="copy")navigator.clipboard?.writeText(b.dataset.v).then(()=>toast("Código copiado!"),()=>{});
      else if(a==="kind"){ui.kind=b.dataset.v;paint();}
      else if(a==="give-to"){ui.to=b.dataset.id;ui.view="give";paint("top");}
      else if(a==="filter"){ui.filter=b.dataset.v;paint();}
      else if(a==="hp")edit(pid,{t:"mon",id:mid,hp:{add:Number(b.dataset.v)}});
      else if(a==="hpn")edit(pid,{t:"mon",id:mid,hp:{add:Number(b.dataset.sign)*Math.max(1,ui.step)}});
      else if(a==="ppg")edit(pid,{t:"mon",id:mid,ppg:{add:Number(b.dataset.v)}});
      else if(a==="ko")edit(pid,{t:"mon",id:mid,hp:{set:0}});
      else if(a==="heal")edit(pid,{t:"mon",id:mid,heal:true});
      else if(a==="grp")edit(pid,{t:"mon",id:mid,group:b.dataset.v});
      else if(a==="release"){const m=monOf(pid,mid);if(m&&confirm(`Soltar ${m.name}? Ele sai da ficha de ${P(pid)?.name||"jogador"}.`))edit(pid,{t:"mon",id:mid,release:true});}
      else if(a==="healall")edit(pid,{t:"healAll"});
      else if(a==="healall-all"){if(confirm("Curar a equipe de todos os jogadores (HP cheio e sem status)?"))players().forEach(p=>edit(p.id,{t:"healAll"}));}
      else if(a==="money"){const inp=root.querySelector(`[data-ed=mval][data-pid="${pid}"]`),n=Math.round(Number(inp?.value));if(!(n>=0)||inp.value===""){inp?.focus();return toast("Digite um valor.");}
        edit(pid,{t:"money",v:b.dataset.op==="set"?{set:n}:{add:b.dataset.op==="sub"?-n:n}});}
      else if(a==="vida"){const s=trainerOf(pid);edit(pid,{t:"vida",v:b.dataset.v==="max"?{set:s.vida?.max||0}:{add:Number(b.dataset.v)}});}
      else if(a==="bag")edit(pid,{t:"bag",slug:b.dataset.slug,v:b.dataset.v==="0"?{set:0}:{add:Number(b.dataset.v)}});
      else if(a==="inv")edit(pid,{t:"inv",name:b.dataset.name,v:b.dataset.v==="0"?{set:0}:{add:Number(b.dataset.v)}});
      else if(a==="pren"){const p=P(b.dataset.id);const n=p&&prompt("Nome do jogador (só na mesa):",p.name);if(n&&n.trim()){try{await rpc("hh_gm_rename_player",{...cred(),p_player:p.id,p_name:n.trim()});refresh();}catch(err){ui.err=err.message;paint();}}}
      else if(a==="kick"){const p=P(b.dataset.id);if(p&&confirm(`Remover ${p.name} da mesa? A cópia da ficha na nuvem é apagada (a do aparelho dele continua).`)){try{await rpc("hh_gm_kick",{...cred(),p_player:p.id});refresh();}catch(err){ui.err=err.message;paint();}}}
      else if(a==="rename"){ui.renaming=true;paint();const i=root.querySelector(".gm7-rename input");if(i){i.focus();i.select();}}
      else if(a==="rename-cancel"){ui.renaming=false;paint();}
    });
    root.addEventListener("change",e=>{
      const t=e.target;
      if(t.name==="to"){ui.to=t.value;root.querySelectorAll(".gm7-who label").forEach(l=>l.classList.toggle("on",l.querySelector("input")?.checked));return;}
      const k=t.dataset.ed;if(!k)return;const pid=t.dataset.pid,mid=t.dataset.mid,m=mid&&monOf(pid,mid);
      if(k==="step"){ui.step=Math.max(1,Math.round(Number(t.value)||1));root.querySelectorAll("[data-ed=step]").forEach(x=>{if(x!==t)x.value=ui.step;});return;}
      if(!m)return;
      if(k==="status")edit(pid,{t:"mon",id:mid,status:t.value});
      else if(k==="name"&&t.value.trim()&&t.value.trim()!==m.name)edit(pid,{t:"mon",id:mid,name:t.value.trim()});
      else if(k==="level"){const n=clamp(Math.round(Number(t.value)||1),1,100);if(n!==m.level)edit(pid,{t:"mon",id:mid,level:n});}
      else if(k==="hpset")edit(pid,{t:"mon",id:mid,hp:{set:clamp(Math.round(Number(t.value)||0),0,m.max||0)}});
      else if(k==="ppgset")edit(pid,{t:"mon",id:mid,ppg:{set:Math.max(0,Math.round(Number(t.value)||0))}});
      else if(k==="item"&&t.value.trim()!==(m.item||""))edit(pid,{t:"mon",id:mid,item:t.value.trim()});
    });
    root.addEventListener("focusout",()=>{setTimeout(()=>{if(ui.stale&&!root.contains(document.activeElement))paint(true);},50);});
    root.addEventListener("keydown",e=>{if(e.key==="Escape"&&e.target.closest(".gm7-rename")){e.stopPropagation();ui.renaming=false;paint();}});
    root.addEventListener("submit",async e=>{
      const rf=e.target.closest("[data-gm-form=rename]");
      if(rf){e.preventDefault();const n=String(new FormData(rf).get("name")||"").trim();if(!n){toast("Dê um nome para a mesa.");return;}
        try{await rpc("hh_gm_rename",{...cred(),p_name:n});const st=M();st.gmName=n;if(ui.data)ui.data.name=n;window.hhMesa?.save?.();ui.renaming=false;paint();toast(`✎ A mesa agora se chama “${n}”. Os jogadores veem o nome novo em até 1 minuto.`);refresh();}
        catch(err){toast(err.message||String(err));}
        return;}
      e.preventDefault();const f=e.target,g=f.dataset.gm,pid=f.dataset.pid,v=k=>String(f.querySelector(`[name=${k}]`)?.value||"").trim();
      if(g==="give")give(f);
      else if(g==="givemon"){if(!v("species"))return;await grant(pid,"mon",{species:v("species"),level:Number(v("level")||5),nick:v("nick"),group:v("group"),shiny:!!f.querySelector("[name=shiny]")?.checked,label:`Pokémon: ${v("nick")||v("species")} Lv. ${v("level")||5}`},null);}
      else if(g==="additem"){const pl=itemPayload(v("item"),v("n"));if(pl)await grant(pid,"item",pl,null);}
    });
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!root.hidden&&!/INPUT|SELECT/.test(document.activeElement?.tagName||"")){if(ui.view==="player"){ui.view="mesa";paint("top");}else close();}});
  }
  function open(){
    if(!M().gm){window.hhMesa?.open();return;}
    if(!root){root=document.createElement("div");root.className="gm7";document.body.appendChild(root);bind();}
    root.hidden=false;document.documentElement.classList.add("gm7-on");refresh();
    clearInterval(timer);timer=setInterval(()=>{if(!root.hidden&&!document.hidden)refresh(true);},8000);
  }
  function close(){if(root)root.hidden=true;clearInterval(timer);document.documentElement.classList.remove("gm7-on");}
  window.hhGmPanel={open,close,refresh,get ui(){return ui;}};
})();
