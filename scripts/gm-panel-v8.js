/* =========================================================================
   V8 — Painel do Mestre
   Mesa (visão geral e alertas), Combate (HP/status ao vivo e ordem de Speed),
   ficha de cada jogador (equipe, PC, mochila) com o Pokémon completo: status
   com base/investido/Nature, tipos, golpes e Ability, tudo editável, e a
   troca de versão que mantém o investimento. Entregas e Histórico.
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
  const itemSprite=k=>window.hhZ?.info(k)?window.pokeApiItemSpriteUrl(k):window.hhItemIcone?.(k)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(k)}.png`;
  const ago=t=>{const s=Math.max(0,Math.round((Date.now()-new Date(t).getTime())/1000));return s<60?"agora":s<3600?`há ${Math.round(s/60)} min`:s<86400?`há ${Math.round(s/3600)} h`:`há ${Math.round(s/86400)} d`;};
  const money=n=>"₽ "+Number(n||0).toLocaleString("pt-BR");
  const online=p=>Date.now()-new Date(p.updatedAt).getTime()<150000;
  const artOf=p=>{const u=String(p?.imageUrl||"");if(u)return u;const id=Number(p?.apiData?.pokemonId||0)||Number(String(p?.dex||"").replace(/\D/g,""))||0;return id&&id<1100?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`:"";};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const numOp=(cur,o)=>o==null?cur:typeof o==="object"?("set" in o?Number(o.set):Number(cur||0)+Number(o.add||0)):Number(o);
  const G=window.hhGmPatch;
  const px=(n,sz=18)=>window.hhIcons?.has(n)?window.hhIcons.svg(n,sz,"gp-px"):"";
  const gem=(t,c="s")=>window.hhTypes?.gem?.(t,c)||"";
  const STATS=[["hp","HP"],["atk","Attack"],["def","Defense"],["spa","Sp. Atk"],["spd","Sp. Def"],["spe","Speed"]];
  const natures=()=>{try{return POKEMON_NATURES;}catch(e){return [];}};
  const SHORT={hp:"HP",atk:"Atk",def:"Def",spa:"SpA",spd:"SpD",spe:"Spe"};
  const natLabel=n=>n.plus?`${n.name} (+${SHORT[n.plus]}, −${SHORT[n.minus]})`:`${n.name} (neutra)`;
  const nk=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"");
  const initials=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
  const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h;};

  let root=null,timer=null;
  const ui={view:"mesa",pid:null,data:null,log:null,busy:false,err:"",to:"all",kind:"money",filter:"",sheets:{},codes:{},over:{},stale:false,step:10,tab:"team",mtab:"stats",mon:{},swap:null,q:"",field:(()=>{try{return JSON.parse(localStorage.getItem("hh_gp_field")||"[]");}catch(e){return [];}})()};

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
      if(ui.view==="combat")await Promise.all(players().map(p=>loadSheet(p.id)));
      ui.err="";
    }catch(e){ui.err=e.message;}
    ui.busy=false;paint(silent);
  }
  async function loadSheet(pid,force){
    const p=P(pid);if(!p)return;
    const sig=JSON.stringify({...(p.summary||{}),at:0,vida:0});
    const c=ui.sheets[pid];if(c&&c.sig===sig&&!force)return;
    try{const r=await rpc("hh_gm_sheet",{...cred(),p_player:pid});ui.sheets[pid]={sig,sheet:r?.sheet||null,at:r?.updatedAt};}catch(e){ui.err=e.message;}
  }

  /* ---------- edições do Mestre (fila + prévia) ---------- */
  function over(pid){return ui.over[pid]||(ui.over[pid]={sent:[],inflight:[],queue:[],timer:0});}
  /* mudanças ainda não refletidas na ficha (cada entrega sai da lista quando o jogador confirma) */
  function opsOf(pid){const o=ui.over[pid];if(!o)return [];const ap=P(pid)?.summary?.applied||[];
    return [...o.sent.filter(x=>!ap.includes(x.id)).flatMap(x=>x.ops),...o.inflight,...o.queue];}
  /* mudanças que só a ficha atualizada sabe aplicar */
  const NEW=["swap","undoSwap","nature","invest","types","ability","happy","shiny","tera","move"];
  const canNew=pid=>(P(pid)?.summary?.caps||[]).includes("edit2");
  function edit(pid,op){
    if(op.t==="mon"&&NEW.some(k=>k in op)&&!canNew(pid)&&online(P(pid))){toast(`A ficha de ${P(pid)?.name||"esse jogador"} está aberta numa versão antiga do site. Peça para recarregar a página e tente de novo.`);paint();return false;}
    const o=over(pid),last=o.queue[o.queue.length-1];
    if(last&&op.t==="mon"&&last.t==="mon"&&last.id===op.id&&Object.keys(op).length===3&&op.hp?.add!=null&&Object.keys(last).length===3&&last.hp?.add!=null){
      last.hp.add+=op.hp.add;
    }else o.queue.push(op);
    clearTimeout(o.timer);o.timer=setTimeout(()=>flush(pid),900);
    try{window.hhClassicSfx?.select?.();}catch(e){}
    paint();return true;
  }
  function describe(pid,ops){
    const R=roster(pid,true),nm=id=>R.find(m=>m.id===id)?.name||"Pokémon";
    const sg=n=>(n>0?"+":"−")+Math.abs(n);
    return ops.map(op=>{
      if(op.t==="mon"){const n=nm(op.id),b=[];
        if(op.release)return `${n} solto`;
        if(op.swap)return op.swap.pv?.name&&op.swap.pv.name!==n?`${n} virou ${op.swap.pv.name}, com o investimento mantido`:`${n} atualizado para a versão nova, com o investimento mantido`;
        if(op.undoSwap)return `${n}: troca de versão desfeita`;
        if("nature" in op)b.push(`Nature ${op.nature}`);if(op.invest)b.push(Object.entries(op.invest).map(([k,v])=>`${v} pontos em ${SHORT[k]}`).join(", "));
        if(op.types)b.push(op.types.filter(Boolean).join("/"));if(op.ability)b.push(`Ability ${op.ability.name}`);if(op.happy!=null)b.push(`felicidade ${op.happy}`);
        if("shiny" in op)b.push(op.shiny?"shiny":"cor normal");if("tera" in op)b.push(op.tera?`Tera ${op.tera} fixo`:"sem Tera fixo");
        if(op.move)b.push(`${op.move.name} ${op.move.on?"equipado":"guardado"}`);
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
    const x=m.raw;if(!x)return;
    /* mesma conta que a ficha do jogador faz, para a prévia bater com o resultado */
    x.name=m.name;x.level=m.level;x.currentHp=m.hp;x.maxHp=m.max;x.heldItem=m.item;x.currentPpg=m.ppg;
    if(op.swap){const v=op.swap.pv,inv=op.swap.invest?{...G.investOf(x),...op.swap.invest}:G.investOf(x);
      x.type1=v.types[0];x.type2=v.types[1]||"";x.baseStats={...v.base};if(v.img)x.imageUrl=v.img;x.name=op.swap.name||v.name;
      if(op.swap.ability!=="keep"){x.abilityName=v.ability;x.abilityText=v.abilityText;}
      G.setStats(x,G.totals(x,v.base,inv));}
    if("nature" in op){const n=natures().find(z=>z.name===op.nature);if(n){const inv=G.investOf(x);x.natureName=n.name;x.natureBonus=n.plus?{stat:n.plus,amount:Number(x.level)}:{stat:"",amount:0};G.setStats(x,G.totals(x,x.baseStats,inv));}}
    if(op.invest)G.setStats(x,G.totals(x,x.baseStats,{...G.investOf(x),...op.invest}));
    if(op.types){x.type1=op.types[0]||x.type1;x.type2=op.types[1]&&op.types[1]!==x.type1?op.types[1]:"";}
    if(op.ability){x.abilityName=op.ability.name;x.abilityText=op.ability.text||textOf(op.ability.name)||"";}
    if(op.happy!=null)x.happiness=clamp(op.happy,0,255);
    if("shiny" in op)x.shiny=op.shiny;
    if("tera" in op){x.gimmicks=x.gimmicks||{};x.gimmicks.tera={...(x.gimmicks.tera||{}),fixed:op.tera};}
    if(op.move)for(const z of x.moves||[])if(String(z.id)===String(op.move.id))z.active=op.move.on;
    const {hp,max,...rest}=fromRaw(x);Object.assign(m,rest,{group:m.group,status:m.status,...(op.swap||op.invest||"nature" in op?{hp,max}:{})});
  }
  const textOf=n=>{try{return findCustomAbility(n)?.description||"";}catch(e){return "";}};
  /* Mega/Tera ligados na ficha: as contas de troca usam a forma normal */
  function plain(x){const y=JSON.parse(JSON.stringify(x));const g=y.gimmicks||{};
    for(const k of ["tera","mega"])if(g[k]?.active&&g[k].snapshot){const {currentHp,...sn}=g[k].snapshot;Object.assign(y,sn);g[k].active=false;}return y;}
  const fromRaw=x=>({id:x.id,name:x.name||"Pokémon",level:Number(x.level||1),hp:Number(x.currentHp||0),max:Number(x.maxHp||0),
        status:(Array.isArray(x.conditions)&&x.conditions[0])||"",ppg:Number(x.currentPpg||0),item:x.heldItem||"",types:[x.type1,x.type2].filter(Boolean),
        img:artOf(x),group:(x.storageGroup||"team")==="team"?"team":"box",stats:x.stats||{},ability:x.abilityName||"",nature:x.natureName||"",shiny:!!x.shiny,raw:x});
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
      list=sh.pokemon.map(x=>fromRaw(raw?x:JSON.parse(JSON.stringify(x))));
      // o resumo é mais novo para HP/status da equipe
      for(const t of s.team||[]){const m=list.find(x=>x.id===t.id);if(m)Object.assign(m,{hp:t.hp,max:t.max,status:t.status||m.status,ppg:t.ppg,level:t.level,name:t.name,item:t.item??m.item});}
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
  const tc=m=>TYPE_COLOR[m?.types?.[0]]||"#8a90a0";
  const at=(pid,mid)=>`data-pid="${esc(pid)}" data-mid="${esc(mid)}"`;
  const face=(m,cls="")=>`<span class="gp-face ${cls}" style="--t:${tc(m)}">${m.img?`<img src="${esc(m.img)}" alt="" loading="lazy">`:`<i>${esc((m.name||"?")[0])}</i>`}</span>`;
  const typeTag=t=>`<span class="gp-type">${gem(t)}${esc(t)}</span>`;
  const types=m=>(m.types||[]).map(typeTag).join("");
  const pct=m=>m.max?clamp(Math.round(m.hp/m.max*100),0,100):0;
  const hpc=m=>m.hp<=0?"ko":pct(m)<=25?"low":pct(m)<=50?"mid":"";
  const hpbar=m=>`<i class="gp-hp ${hpc(m)}"><em style="width:${pct(m)}%"></em></i>`;
  const stIcon=s=>px({Queimado:"st_burn",Envenenado:"st_poison",Toxic:"st_toxic",Paralisado:"st_paralyzed",Dormindo:"st_sleep",Congelado:"st_frozen",Confuso:"st_confused","Deep Burn":"st_deepburn","Exaustão":"st_exhausted"}[s],16);
  const stPill=s=>s?`<span class="gp-st">${stIcon(s)}${esc(s)}</span>`:"";
  const dot=p=>`<i class="gp-on ${online(p)?"yes":""}" title="${online(p)?"Ficha aberta agora":"Ficha fechada, vista "+ago(p.updatedAt)}"></i>`;
  const avatar=(p,big)=>{const ph=p.summary?.photo;return `<span class="gp-ava${big?" big":""}" style="--h:${hue(p.name)}">${ph?`<img src="${esc(ph)}" alt="">`:esc(initials(p.name))}</span>`;};
  const pendTag=p=>pending(p.id)?`<span class="gp-pend" title="O painel já mostra o valor novo. A ficha do jogador aplica sozinha.">${online(p)?"Aplicando na ficha…":"Espera o jogador abrir a ficha"}</span>`:"";
  const statusSel=(pid,m)=>`<select class="gp-sel" data-ed="status" ${at(pid,m.id)} aria-label="Status de ${esc(m.name)}"><option value="">Sem status</option>${STATUS().map(s=>`<option value="${esc(s)}" ${m.status===s?"selected":""}>${esc(s)}</option>`).join("")}</select>`;
  /* um controle de HP só: atalhos dos lados, valor livre no meio */
  const hpCtl=(pid,m)=>`<div class="gp-hpctl" role="group" aria-label="HP de ${esc(m.name)}">
      ${[-10,-5,-1].map(n=>`<button type="button" class="dmg" data-gm="hp" ${at(pid,m.id)} data-v="${n}">−${-n}</button>`).join("")}
      <button type="button" class="dmg wide" data-gm="hpn" data-sign="-1" ${at(pid,m.id)}>Dano</button>
      <input type="number" min="1" step="1" value="${ui.step}" data-ed="step" data-k="${esc(m.id)}" aria-label="Valor de dano ou cura">
      <button type="button" class="heal wide" data-gm="hpn" data-sign="1" ${at(pid,m.id)}>Cura</button>
      ${[1,5,10].map(n=>`<button type="button" class="heal" data-gm="hp" ${at(pid,m.id)} data-v="${n}">+${n}</button>`).join("")}</div>`;
  const head=(t,extra="")=>`<h3 class="gp-h">${t}${extra?`<small>${extra}</small>`:""}</h3>`;

  /* ---------- Mesa ---------- */
  function alerts(){
    const out=[];
    for(const p of players())for(const m of roster(p.id).filter(x=>x.group==="team"&&x.max)){
      const w=m.hp<=0?["ko","desmaiado"]:pct(m)<=25?["low",`${m.hp} de ${m.max} HP`]:m.status?["st",m.status]:null;
      if(w)out.push({p,m,k:w[0],t:w[1]});
    }
    return out.sort((a,b)=>"ko low st".indexOf(a.k)-"ko low st".indexOf(b.k));
  }
  function mesaView(){
    const ps=players(),code=esc(ui.data?.mesa||M().gmCode);
    if(!ps.length)return `<div class="gp-empty">${px("crown",56)}<b>Ninguém na mesa ainda</b><p>Passe o código <button type="button" class="gp-code" data-gm="copy" data-v="${code}">${code}</button> para os jogadores. Eles tocam em <b>Mesa</b> no topo da ficha e entram com o código e o nome.</p></div>`;
    const mons=ps.flatMap(p=>p.summary?.team||[]),avg=mons.length?Math.round(mons.reduce((a,m)=>a+m.level,0)/mons.length):0,A=alerts();
    return `<div class="gp-top">
        <p class="gp-line"><b>${ps.length}</b> ${ps.length===1?"jogador":"jogadores"}, <b>${ps.filter(online).length}</b> com a ficha aberta. Equipes no nível médio <b>${avg}</b>. A mesa tem <b>${money(ps.reduce((a,p)=>a+Number(p.summary?.money||0),0))}</b>.</p>
        <label class="gp-search">${px("compass",16)}<input type="search" data-in="q" value="${esc(ui.q)}" placeholder="Achar um Pokémon da mesa" autocomplete="off" aria-label="Achar um Pokémon da mesa"></label><button type="button" class="gp-btn" data-gm="fall" title="Um .zip com o .json de cada jogador">Baixar todas as fichas</button></div>
      <div id="gpFound">${foundHtml()}</div>
      ${A.length?`<section class="gp-alerts">${head("Precisam de atenção",String(A.length))}<div>${A.slice(0,12).map(({p,m,k,t})=>`<button type="button" class="k-${k}" data-gm="mon" data-id="${esc(p.id)}" data-mid="${esc(m.id)}">${face(m,"sm")}<span><b>${esc(m.name)}</b><small>${esc(p.name)}: ${esc(t)}</small></span></button>`).join("")}</div></section>`:""}
      <div class="gp-grid">${ps.map(playerCard).join("")}</div>`;
  }
  function foundHtml(){
    const q=nk(ui.q);if(!q)return "";
    const L=players().flatMap(p=>roster(p.id).map(m=>({p,m}))).filter(({p,m})=>[m.name,m.item,m.status,...(m.types||[])].some(x=>nk(x).includes(q))).slice(0,18);
    return `<section class="gp-alerts found">${head("Encontrados",String(L.length))}${L.length?`<div>${L.map(({p,m})=>`<button type="button" data-gm="mon" data-id="${esc(p.id)}" data-mid="${esc(m.id)}">${face(m,"sm")}<span><b>${esc(m.name)}</b><small>${esc(p.name)}, Lv. ${m.level}${m.group==="box"?", no PC":""}</small></span></button>`).join("")}</div>`:`<p class="gp-muted">Nenhum Pokémon com esse nome, tipo, item ou status.</p>`}</section>`;
  }
  function playerCard(p){
    const s=trainerOf(p.id),team=roster(p.id).filter(m=>m.group==="team").slice(0,6),id=esc(p.id);
    const items=(s.bag||[]).reduce((a,x)=>a+x.q,0)+(s.inv||[]).reduce((a,x)=>a+x.q,0);
    return `<article class="gp-player" style="--h:${hue(p.name)}">
      <header>${avatar(p)}<div><b>${esc(p.name)} ${dot(p)}</b><small>${s.trainer?`${esc(s.trainer)}, `:""}visto ${ago(p.updatedAt)}</small></div>${pendTag(p)}
        <button type="button" class="gp-btn go" data-gm="player" data-id="${id}">Abrir ficha</button></header>
      <ul class="gp-team">${team.map(m=>`<li><button type="button" class="${hpc(m)}" data-gm="mon" data-id="${id}" data-mid="${esc(m.id)}" title="${esc(m.name)}, Lv. ${m.level}, ${m.hp}/${m.max} HP${m.status?", "+esc(m.status):""}">
          ${face(m)}<b>${esc(m.name)}</b><small>Lv. ${m.level}</small>${hpbar(m)}${m.status?`<u>${stIcon(m.status)}</u>`:""}</button></li>`).join("")||`<li class="gp-muted">Sem equipe ainda</li>`}</ul>
      <footer><span class="money">${money(s.money)}</span>${s.vida?`<span>Vida ${s.vida.now}/${s.vida.max}</span>`:""}<span>${items} ${items===1?"item":"itens"}</span>${s.box?`<span>${s.box} no PC</span>`:""}${s.dex?.caught?`<span>Pokédex ${s.dex.caught}</span>`:""}${(s.badges||[]).length?`<span title="${esc(s.badges.join(", "))}">${s.badges.length} ${s.badges.length===1?"insígnia":"insígnias"}</span>`:""}
        <i></i><button type="button" class="gp-icon" data-gm="give-to" data-id="${id}" title="Entregar algo">${px("bag",16)}</button><button type="button" class="gp-icon" data-gm="pren" data-id="${id}" title="Trocar o nome do jogador na mesa">✎</button><button type="button" class="gp-icon x" data-gm="kick" data-id="${id}" title="Remover da mesa">✕</button></footer>
    </article>`;
  }

  /* ---------- Combate ---------- */
  function combatView(){
    const ps=players();if(!ps.length)return mesaView();
    const all=ps.flatMap(p=>roster(p.id).filter(m=>m.group==="team").slice(0,6).map(m=>({p,m})));
    const on=all.filter(x=>ui.field.includes(x.m.id)).sort((a,b)=>Number(b.m.stats?.spe||0)-Number(a.m.stats?.spe||0));
    return `<div class="gp-field"><div class="gp-fhead">${head("Em campo",on.length?"do mais rápido para o mais lento":"")}<button type="button" class="gp-btn" data-gm="healall-all">Curar todas as equipes</button></div>
        ${on.length?`<ol>${on.map(({p,m},i)=>`<li class="${hpc(m)}" style="--t:${tc(m)}"><em>${i+1}</em>${face(m)}<span><b>${esc(m.name)}</b><small>${esc(p.name)}</small></span><strong>${m.stats?.spe?Number(m.stats.spe):"—"}<small>Speed</small></strong>${hpbar(m)}<button type="button" class="gp-icon" data-gm="field" data-mid="${esc(m.id)}" title="Tirar de campo">✕</button></li>`).join("")}</ol>`:`<p class="gp-muted">Toque em <b>Em campo</b> nos Pokémon que estão lutando para ver aqui quem age primeiro.</p>`}</div>
      ${ps.map(p=>{const team=roster(p.id).filter(m=>m.group==="team").slice(0,6);
        return `<section class="gp-cplayer" style="--h:${hue(p.name)}"><header>${avatar(p)}<b>${esc(p.name)} ${dot(p)}</b>${pendTag(p)}<i></i><button type="button" class="gp-btn" data-gm="healall" data-pid="${esc(p.id)}">Curar equipe</button></header>
          <div class="gp-ctiles">${team.map(m=>{const f=ui.field.includes(m.id);return `<div class="gp-ctile ${hpc(m)}${f?" on":""}" style="--t:${tc(m)}">
            <div class="gp-chead"><button type="button" class="gp-open" data-gm="mon" data-id="${esc(p.id)}" data-mid="${esc(m.id)}" title="Abrir ${esc(m.name)}">${face(m)}<span><b>${esc(m.name)}</b><small>Lv. ${m.level}</small></span></button><button type="button" class="gp-tog" data-gm="field" data-mid="${esc(m.id)}" aria-pressed="${f}">Em campo</button></div>
            <div class="gp-hpline">${hpbar(m)}<b>${m.hp}<small>/${m.max}</small></b></div>${hpCtl(p.id,m)}
            <div class="gp-crow">${statusSel(p.id,m)}<span class="gp-ppg"><button type="button" data-gm="ppg" ${at(p.id,m.id)} data-v="-1" aria-label="Menos PPg">−</button><b>${m.ppg||0}</b><small>PPg</small><button type="button" data-gm="ppg" ${at(p.id,m.id)} data-v="1" aria-label="Mais PPg">+</button></span>
              ${m.hp>0?`<button type="button" class="gp-btn sm x" data-gm="ko" ${at(p.id,m.id)}>Desmaiar</button>`:`<button type="button" class="gp-btn sm go" data-gm="heal" ${at(p.id,m.id)}>Reviver</button>`}</div></div>`;}).join("")||`<p class="gp-muted">Sem equipe.</p>`}</div></section>`;}).join("")}`;
  }

  /* ---------- Jogador ---------- */
  function playerView(){
    const p=P(ui.pid);if(!p)return `<p class="gp-empty">Jogador não encontrado.</p>`;
    const s=trainerOf(p.id),R=roster(p.id),team=R.filter(m=>m.group==="team"),box=R.filter(m=>m.group==="box"),sh=ui.sheets[p.id]?.sheet,pid=esc(p.id);
    const nBag=s.bag.length+s.inv.length;
    const tabs=[["team","Equipe",team.length],["box","PC",box.length],["bag","Mochila",nBag],["give","Dar Pokémon",""]];
    const body=ui.tab==="box"?boxView(p,box,team):ui.tab==="bag"?bagView(p,s,sh):ui.tab==="give"?giveMonView(p,team):teamView(p,team,sh);
    return `<div class="gp-phero" style="--h:${hue(p.name)}">${avatar(p,true)}
        <div class="gp-pinfo"><b>${esc(p.name)} ${dot(p)} <button type="button" class="gp-icon" data-gm="pren" data-id="${pid}" title="Trocar o nome do jogador na mesa">✎</button></b>
          <small>${s.trainer?`${esc(s.trainer)}, `:""}ficha vista ${ago(p.updatedAt)}${s.dex?.seen?`. Pokédex: ${s.dex.caught} capturados, ${s.dex.seen} vistos`:""}${(s.badges||[]).length?`. Insígnias: ${esc(s.badges.join(", "))}`:""}</small>${pendTag(p)}</div>
        <div class="gp-wallet"><span>Dinheiro</span><b>${money(s.money)}</b>
          <div><input type="number" min="0" step="1" placeholder="valor" data-ed="mval" data-pid="${pid}" aria-label="Valor em dinheiro"><button type="button" class="heal" data-gm="money" data-op="add" data-pid="${pid}">Dar</button><button type="button" class="dmg" data-gm="money" data-op="sub" data-pid="${pid}">Tirar</button><button type="button" data-gm="money" data-op="set" data-pid="${pid}" title="Trocar o total por esse valor">Definir</button></div></div>
        ${s.vida?`<div class="gp-wallet"><span>Vida de exploração</span><b>${s.vida.now}<small>/${s.vida.max}</small></b>
          <div><button type="button" class="dmg" data-gm="vida" data-v="-5" data-pid="${pid}">−5</button><button type="button" class="dmg" data-gm="vida" data-v="-1" data-pid="${pid}">−1</button><button type="button" class="heal" data-gm="vida" data-v="1" data-pid="${pid}">+1</button><button type="button" class="heal" data-gm="vida" data-v="max" data-pid="${pid}">Encher</button></div></div>`:""}
      </div>
      <nav class="gp-tabs" role="tablist">${tabs.map(([k,l,n])=>`<button type="button" role="tab" aria-selected="${ui.tab===k}" data-gm="tab" data-v="${k}">${l}${n!==""?`<small>${n}</small>`:""}</button>`).join("")}<i></i>
        <button type="button" class="gp-btn" data-gm="healall" data-pid="${pid}">Curar equipe</button><button type="button" class="gp-btn" data-gm="give-to" data-id="${pid}">Entregar</button></nav>
      <div class="gp-guarda"><span><b>Ficha completa</b>Abre numa aba separada. O que você mudar lá chega à ficha de ${esc(p.name)}.</span>
        <a class="gp-btn go" href="${esc(window.hhFichas?.link(p.id)||"#")}" target="_blank" rel="noopener">Abrir como ficha normal</a>
        <button type="button" class="gp-btn" data-gm="fjson" data-id="${pid}">Baixar .json</button>
        <button type="button" class="gp-btn" data-gm="fcode" data-id="${pid}" aria-expanded="${!!ui.codes[p.id]}">${ui.codes[p.id]?"Esconder código":"Código de recuperação"}</button>
        ${ui.codes[p.id]?`<div class="gp-rcode"><b>${esc(ui.codes[p.id])}</b><button type="button" class="gp-btn sm" data-gm="copy" data-v="${esc(ui.codes[p.id])}">Copiar</button><small>${esc(p.name)} digita em <b style="font:inherit;letter-spacing:0;color:#fff">Mesa › Outro aparelho</b> e a ficha volta. O código antigo continua valendo. Quem tem este código entra na ficha: mande só para ${esc(p.name)}.</small></div>`:""}</div>
      ${!sh?`<p class="gp-note">${p.summary?"Mostrando só o resumo. Status, tipos e golpes aparecem quando o jogador enviar a ficha completa.":"Esse jogador ainda não enviou a ficha."}</p>`:""}
      ${body}`;
  }
  const selMon=(pid,team)=>{const all=roster(pid);return all.find(m=>m.id===ui.mon[pid])||team[0]||all[0];};
  function teamView(p,team,sh){
    if(!team.length&&!roster(p.id).length)return `<p class="gp-muted">Sem Pokémon ainda.</p>`;
    const m=selMon(p.id,team);
    return `<div class="gp-duo"><aside class="gp-slots">${[...team,...(m.group==="box"?[m]:[])].map(x=>`<button type="button" class="gp-slot ${hpc(x)}" style="--t:${tc(x)}" aria-current="${x.id===m.id}" data-gm="mon" data-id="${esc(p.id)}" data-mid="${esc(x.id)}">${face(x)}<span><b>${esc(x.name)}</b><small>Lv. ${x.level}${x.group==="box"?", no PC":x.status?`, ${esc(x.status)}`:""}</small>${x.max?hpbar(x):""}</span></button>`).join("")}</aside>${monView(p.id,m)}</div>
      ${sh?threats(team):""}`;
  }
  /* que tipos ameaçam a equipe toda (ajuda a montar encontros) */
  function threats(team){
    const D=team.filter(m=>m.raw&&m.types.length).map(m=>({m,d:defOf(m)})).filter(x=>x.d);if(D.length<2)return "";
    const L=Object.keys(TYPE_COLOR).map(t=>({t,weak:D.filter(x=>x.d[t].v>=2).map(x=>x.m.name),safe:D.filter(x=>x.d[t].v<1).map(x=>x.m.name)}));
    const bad=[...L].sort((a,b)=>(b.weak.length-b.safe.length)-(a.weak.length-a.safe.length)).filter(x=>x.weak.length).slice(0,5),good=[...L].sort((a,b)=>(b.safe.length-b.weak.length)-(a.safe.length-a.weak.length)).filter(x=>x.safe.length).slice(0,5);
    const row=(x,k)=>`<li>${gem(x.t)}<b>${x.t}</b><span>${k==="weak"?`machuca mais ${x.weak.length} de ${D.length}`:`${x.safe.length} de ${D.length} seguram`}</span><small>${esc(x[k].join(", "))}</small></li>`;
    return `<section class="gp-threat"><div>${head("O que mais ameaça a equipe")}<ul>${bad.map(x=>row(x,"weak")).join("")||"<li>Nada em especial.</li>"}</ul></div><div>${head("O que a equipe segura bem")}<ul>${good.map(x=>row(x,"safe")).join("")||"<li>Nada em especial.</li>"}</ul></div></section>`;
  }
  const defOf=m=>{try{return window.hhTypes.defense(m.raw);}catch(e){return null;}};

  function monView(pid,m){
    const a=at(pid,m.id),x=m.raw,team=roster(pid).filter(z=>z.group==="team");
    const tabs=[["stats","Status"],["types","Tipos"],["moves","Golpes"],["more","Ability e extras"]];
    const h=x?(x.evolutionHistory||[]).slice(-1)[0]:null;
    return `<article class="gp-mon ${hpc(m)}" style="--t:${tc(m)}">
      <header class="gp-mhead">${face(m,"xl")}
        <div class="gp-mid"><input class="gp-name" value="${esc(m.name)}" maxlength="40" data-ed="name" ${a} aria-label="Nome ou apelido"><div class="gp-tags">${types(m)}${m.shiny?`<span class="gp-type">✦ Shiny</span>`:""}${stPill(m.status)}</div>
          ${x?`<div class="gp-swapbar"><button type="button" class="gp-btn gold" data-gm="swap" ${a}>${px("refresh",16)}Trocar versão</button>${h?.gm?`<button type="button" class="gp-btn" data-gm="undo" ${a} title="Volta para ${esc(h.fromName||"a versão anterior")}">Desfazer troca</button>`:""}<small>Mantém nível, pontos, Nature e golpes.</small></div>`:""}</div>
        <div class="gp-quick"><label>Nível<input type="number" min="1" max="100" value="${m.level}" data-ed="level" ${a}></label><label>PPg<input type="number" min="0" max="15" value="${m.ppg||0}" data-ed="ppgset" ${a}></label>
          <label class="w">Item<input value="${esc(m.item||"")}" list="gpItems" placeholder="nenhum" data-ed="item" ${a}></label><label class="w">Status${statusSel(pid,m)}</label></div></header>
      ${m.max!=null?`<div class="gp-hpbox"><div class="gp-hpline big">${hpbar(m)}<label><input type="number" min="0" max="${m.max}" value="${m.hp}" data-ed="hpset" ${a} aria-label="HP atual"><small>/${m.max}</small></label></div>${hpCtl(pid,m)}</div>`:""}
      ${x?`<nav class="gp-mtabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" aria-selected="${ui.mtab===k}" data-gm="mtab" data-v="${k}">${l}</button>`).join("")}</nav>
      <div class="gp-mbody">${ui.mtab==="types"?typesTab(pid,m):ui.mtab==="moves"?movesTab(pid,m):ui.mtab==="more"?moreTab(pid,m):statsTab(pid,m)}</div>`:`<p class="gp-note">${m.group==="box"?"Os detalhes aparecem quando a ficha completa chegar.":"Carregando a ficha completa…"}</p>`}
      <footer>${m.max!=null?`${m.hp>0?`<button type="button" class="gp-btn sm" data-gm="ko" ${a}>Desmaiar</button>`:""}<button type="button" class="gp-btn sm go" data-gm="heal" ${a}>Curar tudo</button>`:""}<i></i>
        ${m.group==="team"?`<button type="button" class="gp-btn sm" data-gm="grp" data-v="box" ${a}>Mandar para o PC</button>`:`<button type="button" class="gp-btn sm" data-gm="grp" data-v="team" ${a} ${team.length>=6?"disabled title='A equipe está cheia'":""}>Pôr na equipe</button>`}
        <button type="button" class="gp-btn sm x" data-gm="release" ${a}>Soltar</button></footer>
    </article>`;
  }
  /* base + pontos + Nature = total; os pontos dá para editar na hora */
  function statsTab(pid,m){
    const x=m.raw,inv=G.investOf(x),used=G.sum(inv),exp=G.expected(m.level),mx=Math.max(160,...STATS.map(([k])=>Number(x.stats?.[k]||0))),n=natures().find(z=>z.name===x.natureName),d=used-exp;
    const formOn=x.gimmicks?.mega?.active;
    return `<div class="gp-stats"><div class="gp-shead"><span></span><span>Base</span><span>Pontos</span><span>Nature</span><span></span><span>Total</span></div>
      ${STATS.map(([k,l])=>{const b=Number(x.baseStats?.[k]||0),na=G.nat(x,k),t=Number(x.stats?.[k]||0),w=v=>(100*Math.max(0,v)/mx).toFixed(1);
        return `<div class="gp-srow s-${k}"><b class="${n?.plus===k?"up":n?.minus===k?"dn":""}">${l}</b><span>${b}</span><input type="number" min="0" max="999" value="${inv[k]}" data-ed="invest" data-k="${k}" ${at(pid,m.id)} ${formOn?"disabled":""} aria-label="Pontos em ${l}"><span>${na?"+"+na:""}</span><i><u style="width:${w(Math.min(b,t))}%"></u><u class="p" style="width:${w(Math.min(inv[k],t-b))}%"></u><u class="n" style="width:${w(na)}%"></u></i><strong>${t}</strong></div>`;}).join("")}
      <div class="gp-srow tot"><b>Soma</b><span>${G.sum(x.baseStats)}</span><span>${used}</span><span></span><i></i><strong>${G.sum(x.stats)}</strong></div></div>
      <p class="gp-legend"><span><u></u>Base da espécie</span><span><u class="p"></u>Pontos de treino</span><span><u class="n"></u>Bônus da Nature</span></p>
      <p class="gp-check ${Math.abs(d)>6?"warn":"ok"}">${formOn?"Está Mega Evoluído: estes são os números da Mega. Volte à forma normal para mexer nos pontos.":Math.abs(d)<=0?`Os ${used} pontos batem com o Lv. ${m.level} (6 por nível a partir do 6).`:`Tem ${used} pontos. Pela regra de 6 por nível a partir do 6, o Lv. ${m.level} daria ${exp}: ${Math.abs(d)} ${d>0?"a mais":"a menos"}.`}</p>
      <label class="gp-natl">Nature<select data-ed="nature" ${at(pid,m.id)}><option value="" disabled ${n?"":"selected"}>Sem Nature</option>${natures().map(z=>`<option value="${z.name}" ${n===z?"selected":""}>${esc(natLabel(z))}</option>`).join("")}</select><small>Aumenta o atributo favorito em 1 por nível.</small></label>`;
  }
  const LAB=v=>v===0?"0":v===.5?"½":v===.25?"¼":"×"+v;
  function typesTab(pid,m){
    const D=defOf(m),opt=(sel,none)=>`${none?`<option value="">Só um tipo</option>`:""}${Object.keys(TYPE_COLOR).map(t=>`<option ${t===sel?"selected":""}>${t}</option>`).join("")}`;
    const L=D?Object.keys(TYPE_COLOR).map(t=>({t,...D[t]})):[],grp=[["Machuca muito",x=>x.v>=4,"x4"],["Machuca mais",x=>x.v>=2&&x.v<4,"x2"],["Machuca menos",x=>x.v>0&&x.v<1,"h"],["Não faz nada",x=>x.v===0,"z"]];
    const t2=m.raw.type2||"",tera=m.raw.gimmicks?.tera?.fixed||"";
    return `<div class="gp-def">${grp.map(([l,f,c])=>{const g=L.filter(f);return g.length?`<section class="${c}"><h4>${l}</h4><div>${g.map(x=>`<span title="${esc((x.why||[]).map(w=>`${w.n}: ${w.s}`).join("; "))}">${gem(x.t)}<b>${x.t}</b><em>${LAB(x.v)}</em></span>`).join("")}</div></section>`:"";}).join("")||`<p class="gp-muted">Sem tipos definidos.</p>`}</div>
      <p class="gp-muted">A conta já inclui Ability e item. O resto causa dano normal.</p>
      <div class="gp-form3"><label>Tipo 1<select data-ed="type1" ${at(pid,m.id)}>${opt(m.raw.type1)}</select></label><label>Tipo 2<select data-ed="type2" ${at(pid,m.id)}>${opt(t2,true)}</select></label>
        <label>Tera fixo<select data-ed="tera" ${at(pid,m.id)}><option value="">Nenhum</option>${Object.keys(TYPE_COLOR).map(t=>`<option ${t===tera?"selected":""}>${t}</option>`).join("")}</select></label></div>`;
  }
  const catPt=c=>/^phys/i.test(c)?"Físico":/^spec/i.test(c)?"Especial":"Status";
  function movesTab(pid,m){
    const all=m.raw.moves||[],on=all.filter(z=>z.active),off=all.filter(z=>!z.active);
    const dice=z=>{try{return window.hhDamageMatrix.profile(z,m.raw)?.short||"";}catch(e){return "";}};
    const card=z=>`<li style="--t:${TYPE_COLOR[z.type]||"#8a90a0"}"><div><b>${esc(z.name)}</b>${typeTag(z.type||"Normal")}<span>${catPt(z.category)}</span>${m.types.includes(z.type)&&catPt(z.category)!=="Status"?`<span class="stab">STAB</span>`:""}</div>
        <p class="nums">${Number(z.power)>0?`<span>Power <b>${z.power}</b></span>`:""}${dice(z)?`<span title="Contra defesa de ${window.hhDamageMatrix.settings().targetDef||"100"}">Dano <b>${esc(dice(z))}</b></span>`:""}<span>Precisão <b>${Number(z.accuracy)>0?z.accuracy+"%":"não erra"}</b></span></p>
        ${z.description?`<p>${esc(typeof translateMoveEffectPt==="function"?translateMoveEffectPt(z.description):z.description).slice(0,420)}</p>`:""}
        <button type="button" class="gp-btn sm" data-gm="mvoff" data-v="${esc(z.id)}" ${at(pid,m.id)}>Guardar</button></li>`;
    return `<ul class="gp-moves">${on.map(card).join("")||`<li class="gp-muted">Nenhum golpe equipado.</li>`}</ul>
      ${off.length?`<details class="gp-mem"${ui.mem?" open":""}><summary data-gm="mem">Memória de golpes <small>${off.length}</small></summary>${on.length>=5?`<p class="gp-muted">Já tem 5 equipados. Guarde um para equipar outro.</p>`:""}<div>${off.slice().sort((a,b)=>Number(a.learnLevel||0)-Number(b.learnLevel||0)).map(z=>{const lock=z.autoLearnset&&Number(z.learnLevel||0)>m.level;return `<button type="button" data-gm="mvon" data-v="${esc(z.id)}" ${at(pid,m.id)} ${on.length>=5||lock?"disabled":""} title="${esc(z.description||"")}">${gem(z.type)}<b>${esc(z.name)}</b><small>${lock?`Lv. ${z.learnLevel}`:Number(z.power)>0?z.power:catPt(z.category)}</small></button>`;}).join("")}</div></details>`:""}`;
  }
  function moreTab(pid,m){
    const x=m.raw,a=at(pid,m.id),mem=[...new Set((x.abilityMemory||[]).map(z=>z.name).filter(Boolean))].filter(z=>z!==x.abilityName),megas=(x.gimmicks?.mega?.customForms||[]).map(f=>f.name),z=x.gimmicks?.zMove?.crystal;
    const facts=[["Mega",megas.join(", ")],["Cristal Z",z],["Espécie",x.apiData?.source==="IntegratedCustomSpecies"?"Pokédex GM":x.apiData?.source==="PokeAPI"?"Oficial":"Feita à mão"],["Dex",x.dex],["Notas",x.notes]].filter(f=>f[1]);
    return `<form class="gp-abil" data-gm="abil" ${a}><label>Ability<input name="name" value="${esc(x.abilityName||"")}" maxlength="60" list="gpAbil" autocomplete="off"></label><datalist id="gpAbil">${mem.map(z=>`<option value="${esc(z)}">`).join("")}</datalist>
        <label>O que ela faz<textarea name="text" rows="5" maxlength="3000" placeholder="Deixe vazio para usar o texto do Compêndio">${esc(x.abilityText||"")}</textarea></label><button class="gp-btn go">Salvar Ability</button></form>
      <div class="gp-form3"><label>Felicidade (0 a 255)<input type="number" min="0" max="255" value="${Number(x.happiness||0)}" data-ed="happy" ${a}></label><label class="gp-checkl"><input type="checkbox" data-ed="shiny" ${a} ${x.shiny?"checked":""}> Shiny</label></div>
      ${facts.length?`<dl class="gp-facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v).slice(0,600)}</dd></div>`).join("")}</dl>`:""}`;
  }
  function boxView(p,box,team){
    const pid=esc(p.id);
    return box.length?`<div class="gp-pc">${box.map(m=>`<div class="gp-pcm" style="--t:${tc(m)}"><button type="button" class="gp-open" data-gm="mon" data-id="${pid}" data-mid="${esc(m.id)}" title="Abrir ${esc(m.name)}">${face(m)}<span><b>${esc(m.name)}</b><small>Lv. ${m.level}${m.types?.length?`, ${esc(m.types.join("/"))}`:""}</small></span></button>
        <button type="button" class="gp-btn sm" data-gm="grp" data-v="team" ${at(p.id,m.id)} ${team.length>=6?"disabled title='A equipe está cheia'":""}>Pôr na equipe</button></div>`).join("")}</div>`:`<p class="gp-muted">O PC está vazio.</p>`;
  }
  function giveMonView(p,team){
    return `<form class="gp-form" data-gm="givemon" data-pid="${esc(p.id)}">
        <label>Espécie<input name="species" list="gpSpecies" placeholder="Eevee, Puffler…" required autocomplete="off"></label>
        <label>Nível<input name="level" type="number" min="1" max="100" value="${Math.max(5,Math.round(team.reduce((a,m)=>a+m.level,0)/(team.length||1))||5)}"></label>
        <label>Apelido (opcional)<input name="nick" maxlength="40"></label>
        <label>Vai para<select name="group"><option value="team">Equipe (se tiver vaga)</option><option value="box">PC</option></select></label>
        <label class="gp-checkl"><input type="checkbox" name="shiny"> Shiny</label>
        <button class="gp-btn go">Dar Pokémon</button></form><p class="gp-note">Vale espécie oficial ou publicada no Pokédex GM.</p>`;
  }
  function bagView(p,s,sh){
    const pid=esc(p.id),notes=sh?.trainer?.notes||"";
    const row=(ic,nm,q,k,v)=>`<li>${ic}<span>${esc(nm)}</span><b>×${q}</b><button type="button" class="dmg" data-gm="${k}" ${v} data-v="-1" data-pid="${pid}" aria-label="Tirar 1">−</button><button type="button" class="heal" data-gm="${k}" ${v} data-v="1" data-pid="${pid}" aria-label="Dar 1">+</button><button type="button" data-gm="${k}" ${v} data-v="0" data-pid="${pid}" title="Tirar todos" aria-label="Tirar todos">✕</button></li>`;
    return `<form class="gp-form" data-gm="additem" data-pid="${pid}"><label class="w">Adicionar item<input name="item" list="gpItems" placeholder="Nome do Itemdex ou nome livre" required></label><label>Quantidade<input name="n" type="number" min="1" value="1"></label><button class="gp-btn go">Adicionar</button></form>
      <ul class="gp-bag">${s.bag.map(x=>row(`<img src="${itemSprite(x.slug)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`,itemName(x.slug),x.q,"bag",`data-slug="${esc(x.slug)}"`)).join("")}${s.inv.map(x=>row(px("it_campkit",22)||"<i></i>",x.name,x.q,"inv",`data-name="${esc(x.name)}"`)).join("")}${!s.bag.length&&!s.inv.length?`<li class="gp-muted">A Mochila está vazia.</li>`:""}</ul>
      ${notes?`${head("Anotações do treinador")}<p class="gp-notes">${esc(notes).slice(0,1500)}</p>`:""}`;
  }

  /* ---------- Trocar versão ---------- */
  let official=[];
  const catalog=()=>{try{return (window.HH_GM_CATALOG_BRIDGE?.getCatalog()||[]).filter(s=>!s.megaOnly);}catch(e){return [];}};
  const swMon=()=>ui.swap&&roster(ui.swap.pid).find(m=>m.id===ui.swap.mid);
  async function openSwap(pid,mid){
    const m=roster(pid).find(x=>x.id===mid);if(!m?.raw)return;
    ui.swap={pid,mid,q:"",sync:true,t:null};paint();speciesOptions();
    try{await window.HH_GM_CATALOG_BRIDGE?.refresh(true);}catch(e){}
    if(ui.swap?.mid===mid){ui.swap.sync=false;paint();}
  }
  function swapList(){
    const w=ui.swap,m=swMon();if(!m)return "";const q=nk(w.q||""),nm=nk(m.name),x=m.raw,mine=nk(x.apiData?.gmCatalogId||x.apiData?.integratedSpeciesId||"");
    const isMe=s=>nk(s.name)===nm||(mine&&(nk(s.gmId)===mine||nk(s.id)===mine));
    const gm=catalog().filter(s=>!q||[s.name,...s.types].some(z=>nk(z).includes(q))).sort((a,b)=>isMe(b)-isMe(a)||String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0,q?24:12);
    const of=q.length>=2?official.filter(o=>nk(o.name).includes(q)).slice(0,12):[];
    const none=!w.sync&&!q&&!catalog().some(isMe);
    return `${none?`<p class="gp-check warn">${esc(m.name)} ainda não está publicado no Pokédex GM. Depois de publicar, toque em Atualizar lista e ele aparece aqui.</p>`:""}
      ${head("Pokédex GM",w.sync?"buscando o que foi publicado…":q?"":"seus e mais recentes primeiro")}<div class="gp-pick">${gm.map(s=>`<button type="button" class="${isMe(s)?"me":""}" data-gm="swpick" data-src="gm" data-v="${esc(s.gmId)}" style="--t:${TYPE_COLOR[s.types[0]]||"#888"}">${s.image.dataUrl?`<img src="${esc(s.image.dataUrl)}" alt="" loading="lazy">`:`<i>?</i>`}<b>${esc(s.name)}</b><small>${isMe(s)?"versão deste Pokémon":esc(s.types.join("/"))}</small></button>`).join("")||`<p class="gp-muted">${w.sync?"Buscando…":"Nada publicado com esse nome."}</p>`}</div>
      ${q.length>=2?`${head("Oficiais")}<div class="gp-pick">${of.map(o=>`<button type="button" data-gm="swpick" data-src="official" data-v="${o.id}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${o.id}.png" alt="" loading="lazy"><b>${esc(o.name)}</b><small>Nº ${o.id}</small></button>`).join("")||`<p class="gp-muted">Nenhum oficial com esse nome.</p>`}</div>`:`<p class="gp-muted">Digite um nome para procurar também entre os oficiais.</p>`}`;
  }
  async function pickSwap(src,id){
    const w=ui.swap,m=swMon();if(!m)return;let t=null;
    if(src==="gm"){const s=catalog().find(z=>String(z.gmId)===id);if(!s)return;
      t={src,id:s.gmId,rev:s.revision,name:s.name,types:s.types,base:s.baseStats,img:s.image.dataUrl,abilities:(s.abilities||[]).filter(a=>a.name),moves:(s.moves||[]).length};}
    else{w.sync=true;w.err="";paint();
      try{const d=await (await fetch(`https://pokeapi.co/api/v2/pokemon/${id}/`)).json(),rw=findPokemonRework(d.name)||findPokemonRework(d.id),b={};
        (d.stats||[]).forEach(z=>{const k={hp:"hp",attack:"atk",defense:"def","special-attack":"spa","special-defense":"spd",speed:"spe"}[z.stat.name];if(k)b[k]=z.base_stat;});
        const ab=rw?[rw.abilityName]:(d.abilities||[]).sort((a,c)=>a.is_hidden-c.is_hidden||a.slot-c.slot).map(z=>officialAbilityEnglishName(z.ability.name));
        t={src,id:String(d.id),name:official.find(o=>String(o.id)===String(id))?.name||d.name,types:rw?rw.types:d.types.map(z=>z.type.name[0].toUpperCase()+z.type.name.slice(1)),base:rw?rw.baseStats:b,img:bestPokemonImage(d),abilities:ab.map(n=>({name:n,description:textOf(n)})),moves:null};
      }catch(e){w.err="Não consegui buscar esse Pokémon. Confira a internet e tente de novo.";}
      w.sync=false;}
    if(!t||ui.swap!==w){paint();return;}
    const x=plain(m.raw),sp=(()=>{try{return findIntegratedCustomSpecies(x.apiData?.integratedSpeciesId)?.name||(x.apiData?.source==="PokeAPI"?x.apiData.speciesName:"")||"";}catch(e){return "";}})();
    w.t=t;w.invest=null;w.nick=!!sp&&nk(sp)!==nk(m.name)&&nk(m.name)!==nk(t.name);w.name=w.nick?m.name:t.name;w.ability=t.abilities[0]?.name||"keep";paint();
  }
  function swapView(){
    const w=ui.swap;if(!w)return "";const m=swMon(),p=P(w.pid);if(!m?.raw){ui.swap=null;return "";}
    let body="";
    if(!w.t)body=`<div class="gp-swtools"><label class="gp-search">${px("compass",16)}<input type="search" data-in="sw" value="${esc(w.q)}" placeholder="Nome ou tipo" autocomplete="off" aria-label="Procurar a versão nova"></label><button type="button" class="gp-btn" data-gm="swsync" ${w.sync?"disabled":""}>Atualizar lista</button></div>${w.err?`<p class="gp-check warn">${esc(w.err)}</p>`:""}<div id="gpSwap">${swapList()}</div>`;
    else{
      const x=plain(m.raw),t=w.t,inv={...G.investOf(x),...(w.invest||{})},now=x.stats||{},nw=G.totals(x,t.base,inv),used=G.sum(inv),exp=G.expected(m.level),d=used-exp;
      const df=(a,b)=>{const v=b-a;return v?`<em class="${v>0?"up":"dn"}">${v>0?"+":"−"}${Math.abs(v)}</em>`:`<em></em>`;};
      body=`<div class="gp-vs"><span>${face({...m,types:[x.type1]},"xl")}<b>${esc(m.name)}</b><small>agora</small><span class="gp-tags">${[x.type1,x.type2].filter(Boolean).map(typeTag).join("")}</span></span><i>➜</i><span>${face({img:t.img,types:t.types,name:t.name},"xl")}<b>${esc(t.name)}</b><small>${t.src==="gm"?`Pokédex GM, revisão ${t.rev}`:"oficial"}</small><span class="gp-tags">${t.types.filter(Boolean).map(typeTag).join("")}</span></span></div>
        <table class="gp-cmp"><thead><tr><th></th><th>Base</th><th>Pontos</th><th>Nature</th><th>Total</th></tr></thead><tbody>${STATS.map(([k,l])=>`<tr><th>${l}</th><td>${Number(x.baseStats?.[k]||0)} ➜ <b>${Number(t.base[k]||0)}</b></td><td><input type="number" min="0" max="999" value="${inv[k]}" data-sw="inv" data-k="${k}" aria-label="Pontos em ${l}"></td><td>${G.nat(x,k)?"+"+G.nat(x,k):""}</td><td>${Number(now[k]||0)} ➜ <b>${nw[k]}</b> ${df(Number(now[k]||0),nw[k])}</td></tr>`).join("")}</tbody>
          <tfoot><tr><th>Soma</th><td>${G.sum(x.baseStats)} ➜ <b>${G.sum(t.base)}</b></td><td>${used}</td><td></td><td>${G.sum(now)} ➜ <b>${G.sum(nw)}</b> ${df(G.sum(now),G.sum(nw))}</td></tr></tfoot></table>
        <p class="gp-check ${Math.abs(d)>6?"warn":"ok"}">${Math.abs(d)>6?`Os pontos somam ${used}, mas o Lv. ${m.level} daria ${exp}. Se a base antiga estava errada na ficha, corrija os pontos aqui antes de trocar.`:`Os ${used} pontos investidos continuam no lugar${G.KEYS.some(k=>G.nat(x,k))?`, e o bônus da Nature ${esc(x.natureName)} também`:""}.`}</p>
        <div class="gp-form3"><label>Nome na ficha<input value="${esc(w.name)}" maxlength="40" data-sw="name"></label>
          <label>Ability<select data-sw="ability">${t.abilities.map(a=>`<option value="${esc(a.name)}" ${w.ability===a.name?"selected":""}>${esc(a.name)}</option>`).join("")}<option value="keep" ${w.ability==="keep"?"selected":""}>Manter ${esc(x.abilityName||"a atual")}</option></select></label></div>
        <ul class="gp-keep"><li>Continuam: nível, Nature, item, PPg, felicidade, Tera e cristal Z.</li><li>Golpes equipados continuam equipados: ${esc((x.moves||[]).filter(z=>z.active).map(z=>z.name).join(", ")||"nenhum")}. ${t.moves?`Os outros golpes da versão nova entram na memória.`:"Os golpes por nível da espécie entram na memória."}</li><li>HP cheio continua cheio. Se estiver ferido, mantém o dano que já levou.</li><li>Dá para desfazer pelo painel depois.</li></ul>
        ${!canNew(w.pid)?`<p class="gp-check warn">${online(p)?`A ficha de ${esc(p.name)} está aberta numa versão antiga do site. Peça para recarregar a página antes de trocar.`:`${esc(p.name)} ainda não abriu a versão nova do site. A troca entra quando a ficha for aberta.`}</p>`:""}
        <div class="gp-swacts"><button type="button" class="gp-btn" data-gm="swback">Escolher outro</button><button type="button" class="gp-btn go big" data-gm="swgo" ${!canNew(w.pid)&&online(p)?"disabled":""}>Trocar para ${esc(t.name)}</button></div>`;}
    return `<div class="gp-dlg" data-gm="swbg"><section role="dialog" aria-modal="true" aria-label="Trocar versão de ${esc(m.name)}"><header><b>Trocar versão de ${esc(m.name)}</b><button type="button" class="gp-icon" data-gm="swclose" aria-label="Fechar">✕</button></header><div class="gp-dbody">${body}</div></section></div>`;
  }
  function doSwap(){
    const w=ui.swap,t=w?.t,m=swMon();if(!t||!m)return;
    const ab=t.abilities.find(a=>a.name===w.ability);
    const okImg=/^https?:/.test(t.img||"")?t.img:"";
    const op={t:"mon",id:w.mid,swap:{src:t.src,id:t.id,rev:t.rev||1,name:w.name.trim()||t.name,ability:w.ability,abilityText:t.src==="official"?(ab?.description||""):"",...(w.invest?{invest:w.invest}:{}),
      pv:{name:t.name,types:t.types.filter(Boolean),base:t.base,img:okImg,ability:ab?.name||m.ability,abilityText:(ab?.description||(ab?"":m.raw.abilityText)||"").slice(0,3000)}}};
    if(edit(w.pid,op)===false)return;
    ui.swap=null;ui.mtab="stats";paint();toast(`${m.name} vai virar ${t.name}. O investimento foi mantido.`);
  }
  function giveView(){
    const ps=players(),k=ui.kind;
    const opts=[["money","Dinheiro","star"],["item","Item","bag"],["mon","Pokémon","pokeball"],["ppg","PPg","gm_z"],["vida","Vida cheia","heart"],["badge","Insígnia","medal"],["quest","Missão","archive"],["note","Recado","mail"],["frost","Névoa","ex_snow"]];
    let fields="";
    if(k==="money")fields=`<label>Quanto<input name="n" type="number" min="1" step="1" value="500" required></label>`;
    else if(k==="item")fields=`<label>Item do Itemdex (ou um nome livre)<input name="item" list="gpItems" placeholder="Ex.: Poké Ball, Potion, Leftovers" required></label><label>Quantidade<input name="n" type="number" min="1" value="1" required></label>`;
    else if(k==="mon")fields=`<label>Espécie<input name="species" list="gpSpecies" placeholder="Ex.: Eevee" required autocomplete="off"></label><label>Nível<input name="level" type="number" min="1" max="100" value="5"></label><label>Vai para<select name="group"><option value="team">Equipe (se tiver vaga)</option><option value="box">PC</option></select></label><label class="gp-checkl"><input type="checkbox" name="shiny"> Shiny</label><p class="gp-note">Cada jogador escolhido recebe um.</p>`;
    else if(k==="ppg")fields=`<label>PPg para cada Pokémon da equipe<input name="n" type="number" min="1" value="3" required></label>`;
    else if(k==="frost")fields=`<label>Frostrine<select name="fv"><option value="abre">Abrir a névoa para quem já libertou a Valeria</option><option value="forca">Abrir a névoa para quem receber, mesmo sem vencer</option><option value="fecha">Fechar a névoa de novo</option></select></label>`;
    else if(k==="vida")fields=`<p class="gp-note">Enche a Vida de exploração de quem receber.</p>`;
    else if(k==="badge")fields=`<label>Nome da insígnia<input name="bname" maxlength="40" placeholder="Ex.: Insígnia Rocha" required></label><label>Tipo<select name="btype"><option value="">—</option>${Object.keys(TYPE_COLOR).map(t=>`<option>${t}</option>`).join("")}</select></label><label>Forma<select name="bforma"><option value="">Insígnia</option><option value="verdadeira">Forma verdadeira (venceu o Implacável)</option></select></label><label>Onde / de quem (opcional)<input name="bnote" maxlength="80" placeholder="Ex.: Ginásio de Altamuralha"></label><p class="gp-note">Acende no estojo de insígnias do Cartão de Treinador.</p>`;
    else if(k==="quest")fields=`<label>Título<input name="title" maxlength="60" placeholder="Ex.: Ervas para a Enfermeira" required></label><label>O que fazer<input name="goal" maxlength="160" placeholder="Ex.: Trazer 3 Oran Berry"></label><label>Recompensa (₽)<input name="reward" type="number" min="0" step="1" value="300"></label>`;
    else fields=`<label>Recado<input name="text" maxlength="200" placeholder="Ex.: Boa sessão! Encontrem-se no Centro Pokémon." required></label>`;
    return `<form class="gp-give" data-gm="give">
      <section>${head("Para quem")}<div class="gp-who">
        <label class="${ui.to==="all"?"on":""}"><input type="radio" name="to" value="all" ${ui.to==="all"?"checked":""}>Todos</label>
        ${ps.map(p=>`<label class="${ui.to===p.id?"on":""}"><input type="radio" name="to" value="${esc(p.id)}" ${ui.to===p.id?"checked":""}> ${esc(p.name)}</label>`).join("")}</div></section>
      <section>${head("O quê")}<div class="gp-kinds">${opts.map(([v,l,ic])=>`<button type="button" aria-pressed="${k===v}" data-gm="kind" data-v="${v}">${px(ic,22)}${l}</button>`).join("")}</div></section>
      <section class="gp-fields">${fields}<label>Bilhete (opcional)<input name="note" maxlength="200" placeholder="Aparece junto da entrega"></label></section>
      <button class="gp-btn go big" ${ui.busy?"disabled":""}>Entregar</button>
      <p class="gp-note">Chega em poucos segundos se a ficha estiver aberta; se não, na próxima vez que o jogador abrir.</p></form>`;
  }
  function logView(){
    const L=ui.log||[],f=ui.filter;
    const list=L.filter(x=>!f||x.player===f||(f==="gm"&&x.kind==="gm"));
    const names=[...new Set(L.map(x=>x.player).filter(Boolean))];
    const ico={money:"star",level:"dumbbell",evo:"refresh",team:"pokeball",items:"bag",badge:"medal",gm:"crown",join:"door",leave:"door"};
    const day=t=>new Date(t).toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"});
    let last="";
    return `<nav class="gp-filter"><button type="button" class="${!f?"on":""}" data-gm="filter" data-v="">Tudo</button><button type="button" class="${f==="gm"?"on":""}" data-gm="filter" data-v="gm">Do Mestre</button>${names.map(n=>`<button type="button" class="${f===n?"on":""}" data-gm="filter" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</nav>
      ${list.length?`<ul class="gp-log">${list.map(x=>{const d=day(x.at),h=d!==last?`<li class="gp-day">${esc(d)}</li>`:"";last=d;
        return h+`<li class="k-${esc(x.kind)}"><i>${px(ico[x.kind]||"note",18)}</i><span>${x.kind==="gm"||!x.player?"":`<b>${esc(x.player)}</b> `}${esc(x.text)}</span><time title="${esc(new Date(x.at).toLocaleString("pt-BR"))}">${new Date(x.at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</time></li>`;}).join("")}</ul>`
        :`<p class="gp-empty">Nada registrado ainda. Subir de nível, evoluir, ganhar ou gastar dinheiro e itens aparece aqui.</p>`}`;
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
      official=(j.results||[]).map(x=>({name:nice(x.name),id:Number(x.url.match(/\/(\d+)\/$/)?.[1]||0)})).filter(x=>x.id);
      if(ui.swap&&!ui.swap.t){const el=document.getElementById("gpSwap");if(el)el.innerHTML=swapList();}
      const all=[...new Set([...gm,...(j.results||[]).map(x=>nice(x.name))])];
      speciesOpts=all.map(n=>`<option value="${esc(n)}">`).join("");
      const dl=document.getElementById("gpSpecies");if(dl)dl.innerHTML=speciesOpts;
    }).catch(()=>{speciesOpts=gm.map(n=>`<option value="${esc(n)}">`).join("");});
    return speciesOpts;
  }
  const VIEWS=[["mesa","people","Mesa"],["combat","swords","Combate"],["give","bag","Entregar"],["log","archive","Histórico"]];
  const focusKey=e=>e&&root.contains(e)&&/INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY/.test(e.tagName)?["gm","ed","in","sw","k","v","pid","mid","id","src","sign","op","slug","name"].map(k=>e.dataset[k]!=null?`[data-${k}="${CSS.escape(e.dataset[k])}"]`:"").join("")||(e.name?`[name="${CSS.escape(e.name)}"]`:""):"";
  function paint(silent){
    if(!root||root.hidden)return;
    const a=document.activeElement;
    if(silent&&a&&root.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)){ui.stale=true;return;}
    ui.stale=false;
    const d=ui.data,scroll=root.querySelector(".gp-body")?.scrollTop||0,ds=root.querySelector(".gp-dbody")?.scrollTop||0,sl=root.querySelector(".gp-slots")?.scrollLeft||0,fk=focusKey(a),had=!!root.querySelector(".gp-dlg");
    const body=ui.view==="player"?playerView():ui.view==="combat"?combatView():ui.view==="give"?giveView():ui.view==="log"?logView():mesaView();
    const title=ui.view==="player"?(P(ui.pid)?.name||"Jogador"):VIEWS.find(v=>v[0]===ui.view)?.[2]||"",code=esc(d?.mesa||M().gmCode);
    const html=`<div class="gp-win v-${ui.view}">
      <aside class="gp-side">
        <div class="gp-brand"><span class="gp-crown">${px("crown",30)}</span><div><small>Painel do Mestre</small>${ui.renaming?`<form class="gp-rename" data-gm-form="rename"><input name="name" maxlength="60" value="${esc(d?.name||M().gmName||"")}" aria-label="Nome da mesa" autocomplete="off"><button type="submit" class="gp-icon ok" title="Salvar">✓</button><button type="button" class="gp-icon" data-gm="rename-cancel" title="Cancelar">✕</button></form>`
          :`<button type="button" class="gp-mesa" data-gm="rename" title="Mudar o nome da mesa">${esc(d?.name||M().gmName||"Mesa")}</button>`}</div></div>
        <button type="button" class="gp-codebox" data-gm="copy" data-v="${code}" title="Copiar o código da mesa"><span>Código da mesa</span><b>${code}</b></button>
        <nav class="gp-nav">${VIEWS.map(([k,i,l])=>`<button type="button" ${ui.view===k?'aria-current="page"':""} data-gm="view" data-v="${k}">${px(i,20)}<span>${l}</span></button>`).join("")}</nav>
        <div class="gp-plist"><small>Jogadores</small>${players().map(p=>{const t=roster(p.id).filter(m=>m.group==="team").slice(0,6);return `<button type="button" ${ui.view==="player"&&ui.pid===p.id?'aria-current="page"':""} data-gm="player" data-id="${esc(p.id)}">${avatar(p)}<span><b>${esc(p.name)}</b><u>${t.map(m=>`<i class="${hpc(m)}" title="${esc(m.name)}"></i>`).join("")}</u></span>${dot(p)}</button>`;}).join("")||`<em>Ninguém ainda</em>`}</div>
        <div class="gp-chalet">${px("house",22)}<span><b>Chalé</b><small>aberto para a mesa</small></span><button type="button" data-gm="chalet-open" title="Entrar como Mestre">Entrar</button></div>
      </aside>
      <section class="gp-main">
        <header class="gp-head">${ui.view==="player"?`<button type="button" class="gp-icon" data-gm="view" data-v="mesa" title="Voltar para a mesa" aria-label="Voltar">←</button>`:""}<h2>${esc(title)}</h2>
          <span class="gp-sync">${ui.busy?"Atualizando…":"Ao vivo"}</span>
          <button type="button" class="gp-icon" data-gm="refresh" title="Atualizar agora" aria-label="Atualizar agora">${px("refresh",18)}</button><button type="button" class="gp-btn" data-gm="close">Fechar</button></header>
        ${ui.err?`<p class="gp-err">${esc(ui.err)} <button type="button" class="gp-icon" data-gm="clr" aria-label="Fechar aviso">✕</button></p>`:""}
        <main class="gp-body${ui.busy&&!d?" busy":""}">${!d&&ui.busy?`<p class="gp-empty">Carregando a mesa…</p>`:body}</main>
      </section>
      <datalist id="gpItems">${itemOptions()}</datalist><datalist id="gpSpecies">${speciesOptions()}</datalist>${swapView()}</div>`;
    // atualização automática sem mudança nenhuma: não redesenha (evita piscar as imagens)
    if(html===lastHtml)return;lastHtml=html;
    root.innerHTML=html;
    const b=root.querySelector(".gp-body");if(b&&silent!=="top")b.scrollTop=scroll;
    const db=root.querySelector(".gp-dbody");if(db){db.scrollTop=ds;if(!had)db.closest(".gp-dlg").classList.add("in");}
    const sb=root.querySelector(".gp-slots");if(sb)sb.scrollLeft=sl;
    if(fk)try{root.querySelector(fk)?.focus({preventScroll:true});}catch(e){}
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
    else if(k==="frost"){const fv=v("fv")||"abre";payload={frost:fv,label:{abre:"A névoa de Frostrine pode abrir",forca:"A névoa de Frostrine se abre",fecha:"A névoa de Frostrine se fecha"}[fv]};}
    else if(k==="badge"){if(!v("bname"))return;const vd=v("bforma")==="verdadeira";payload={name:v("bname"),type:v("btype"),note:v("bnote"),...(vd?{verdadeira:true}:{}),label:`${vd?"Forma verdadeira":"Insígnia"} ${v("bname")}`};}
    else if(k==="quest"){if(!v("title"))return;payload={id:"q"+Date.now().toString(36),title:v("title"),goal:v("goal"),reward:Number(v("reward")||0),label:`Missão: ${v("title")}`};}
    else{if(!v("text"))return;payload={text:v("text"),label:`Recado: ${v("text")}`};}
    if(!payload)return;
    await grant(to==="all"?null:to,k==="frost"?"note":k,payload,v("note")||null);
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
      toast(`${payload.label} → ${pid?(P(pid)?.name||"jogador"):"todos"}`);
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
      else if(a==="fjson"||a==="fcode"||a==="fall"){const F=window.hhFichas,id=b.dataset.id;if(a==="fcode"&&ui.codes[id]){delete ui.codes[id];paint();return;}b.disabled=true;
        try{if(a==="fjson"){const x=await F.baixa(id);toast(`Ficha de ${x.name} baixada.`);}else if(a==="fall"){const x=await F.baixaTodas(players());toast(`${x.n} ${x.n===1?"ficha baixada":"fichas baixadas"}.${x.falta.length?` Sem cópia na nuvem: ${x.falta.join(", ")}.`:""}`);}else{ui.codes[id]=await F.codigo(id);paint();}}
        catch(err){ui.err=err.message||String(err);paint();}b.disabled=false;}
      else if(a==="chalet-open"){if(!window.hhChalet){toast("O Chalé ainda está carregando.");return;}close();window.hhChalet.open();return;}
      else if(a==="view"){ui.view=b.dataset.v;ui.err="";if(ui.view==="log")refresh();else{paint("top");if(ui.view==="combat"){await Promise.all(players().map(p=>loadSheet(p.id)));paint();}}}
      else if(a==="mon"){const same=ui.view==="player"&&ui.pid===b.dataset.id&&ui.tab==="team";ui.view="player";ui.pid=b.dataset.id;ui.tab="team";ui.mon[ui.pid]=mid;paint(same?undefined:"top");await loadSheet(ui.pid);paint();}
      else if(a==="tab"){ui.tab=b.dataset.v;paint();}
      else if(a==="mtab"){ui.mtab=b.dataset.v;paint();}
      else if(a==="mem"){e.preventDefault();ui.mem=!ui.mem;paint();}
      else if(a==="field"){ui.field=ui.field.includes(mid)?ui.field.filter(x=>x!==mid):[...ui.field,mid];try{localStorage.setItem("hh_gp_field",JSON.stringify(ui.field.slice(-40)));}catch(x){}paint();}
      else if(a==="mvon"||a==="mvoff"){const z=monOf(pid,mid)?.raw?.moves?.find(q=>String(q.id)===b.dataset.v);if(z)edit(pid,{t:"mon",id:mid,move:{id:z.id,name:z.name,on:a==="mvon"}});}
      else if(a==="swap")openSwap(pid,mid);
      else if(a==="undo"){const m=monOf(pid,mid),h=(m?.raw?.evolutionHistory||[]).slice(-1)[0];if(h&&confirm(`Voltar ${m.name} para ${h.fromName}? Ele fica como estava antes da troca (Lv. ${h.snap?.level||"?"}). O que mudou depois da troca se perde.`))edit(pid,{t:"mon",id:mid,undoSwap:true});}
      else if(a==="swpick")pickSwap(b.dataset.src,b.dataset.v);
      else if(a==="swback"){ui.swap.t=null;paint();}
      else if(a==="swgo")doSwap();
      else if(a==="swsync"){ui.swap.sync=true;paint();try{await window.HH_GM_CATALOG_BRIDGE?.refresh(true);}catch(x){}if(ui.swap){ui.swap.sync=false;paint();}}
      else if(a==="swclose"||(a==="swbg"&&e.target===b)){ui.swap=null;paint();}
      else if(a==="player"){ui.view="player";ui.pid=b.dataset.id;ui.tab="team";paint("top");await loadSheet(ui.pid,true);paint();}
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
      else if(a==="rename"){ui.renaming=true;paint();const i=root.querySelector(".gp-rename input");if(i){i.focus();i.select();}}
      else if(a==="rename-cancel"){ui.renaming=false;paint();}
    });
    root.addEventListener("change",e=>{
      const t=e.target;
      if(t.name==="to"){ui.to=t.value;root.querySelectorAll(".gp-who label").forEach(l=>l.classList.toggle("on",l.querySelector("input")?.checked));return;}
      if(t.dataset.sw&&ui.swap){const w=ui.swap;if(t.dataset.sw==="inv")w.invest={...(w.invest||{}),[t.dataset.k]:clamp(Math.round(Number(t.value)||0),0,999)};else if(t.dataset.sw==="name")w.name=t.value;else w.ability=t.value;paint();return;}
      const k=t.dataset.ed;if(!k)return;const pid=t.dataset.pid,mid=t.dataset.mid,m=mid&&monOf(pid,mid);
      if(k==="step"){ui.step=Math.max(1,Math.round(Number(t.value)||1));root.querySelectorAll("[data-ed=step]").forEach(x=>{if(x!==t)x.value=ui.step;});return;}
      if(!m)return;
      if(k==="status")edit(pid,{t:"mon",id:mid,status:t.value});
      else if(k==="name"&&t.value.trim()&&t.value.trim()!==m.name)edit(pid,{t:"mon",id:mid,name:t.value.trim()});
      else if(k==="level"){const n=clamp(Math.round(Number(t.value)||1),1,100);if(n!==m.level)edit(pid,{t:"mon",id:mid,level:n});}
      else if(k==="hpset")edit(pid,{t:"mon",id:mid,hp:{set:clamp(Math.round(Number(t.value)||0),0,m.max||0)}});
      else if(k==="ppgset")edit(pid,{t:"mon",id:mid,ppg:{set:Math.max(0,Math.round(Number(t.value)||0))}});
      else if(k==="invest")edit(pid,{t:"mon",id:mid,invest:{[t.dataset.k]:clamp(Math.round(Number(t.value)||0),0,999)}});
      else if(k==="nature"&&t.value)edit(pid,{t:"mon",id:mid,nature:t.value});
      else if(k==="type1"||k==="type2")edit(pid,{t:"mon",id:mid,types:k==="type1"?[t.value,m.raw?.type2||""]:[m.raw?.type1||"",t.value]});
      else if(k==="tera")edit(pid,{t:"mon",id:mid,tera:t.value});
      else if(k==="happy")edit(pid,{t:"mon",id:mid,happy:clamp(Math.round(Number(t.value)||0),0,255)});
      else if(k==="shiny")edit(pid,{t:"mon",id:mid,shiny:t.checked});
      else if(k==="item"&&t.value.trim()!==(m.item||""))edit(pid,{t:"mon",id:mid,item:t.value.trim()});
    });
    root.addEventListener("input",e=>{const k=e.target.dataset.in;
      if(k==="q"){ui.q=e.target.value;const el=document.getElementById("gpFound");if(el)el.innerHTML=foundHtml();}
      else if(k==="sw"&&ui.swap){ui.swap.q=e.target.value;const el=document.getElementById("gpSwap");if(el)el.innerHTML=swapList();}});
    root.addEventListener("focusout",()=>{setTimeout(()=>{if(ui.stale&&!root.contains(document.activeElement))paint(true);},50);});
    root.addEventListener("keydown",e=>{if(e.key==="Escape"&&e.target.closest(".gp-rename")){e.stopPropagation();ui.renaming=false;paint();}});
    root.addEventListener("submit",async e=>{
      const rf=e.target.closest("[data-gm-form=rename]");
      if(rf){e.preventDefault();const n=String(new FormData(rf).get("name")||"").trim();if(!n){toast("Dê um nome para a mesa.");return;}
        try{await rpc("hh_gm_rename",{...cred(),p_name:n});const st=M();st.gmName=n;if(ui.data)ui.data.name=n;window.hhMesa?.save?.();ui.renaming=false;paint();toast(`A mesa agora se chama “${n}”. Os jogadores veem o nome novo em até 1 minuto.`);refresh();}
        catch(err){toast(err.message||String(err));}
        return;}
      e.preventDefault();const f=e.target,g=f.dataset.gm,pid=f.dataset.pid,v=k=>String(f.querySelector(`[name=${k}]`)?.value||"").trim();
      if(g==="abil"){const mid=f.dataset.mid,m=monOf(pid,mid),name=v("name"),text=String(f.querySelector("[name=text]").value||"").trim();if(!name||!m)return;const keepOld=text===String(m.raw?.abilityText||"").trim();if(name===m.ability&&keepOld)return;edit(pid,{t:"mon",id:mid,ability:{name,text:name!==m.ability&&keepOld?"":text}});}
      else if(g==="give")give(f);
      else if(g==="givemon"){if(!v("species"))return;await grant(pid,"mon",{species:v("species"),level:Number(v("level")||5),nick:v("nick"),group:v("group"),shiny:!!f.querySelector("[name=shiny]")?.checked,label:`Pokémon: ${v("nick")||v("species")} Lv. ${v("level")||5}`},null);}
      else if(g==="additem"){const pl=itemPayload(v("item"),v("n"));if(pl)await grant(pid,"item",pl,null);}
    });
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!root.hidden&&ui.swap){ui.swap=null;paint();return;}if(e.key==="Escape"&&root&&!root.hidden&&!/INPUT|SELECT/.test(document.activeElement?.tagName||"")){if(ui.view==="player"){ui.view="mesa";paint("top");}else close();}});
  }
  function open(){
    if(!M().gm){window.hhMesa?.open();return;}
    if(!root){root=document.createElement("div");root.className="gp";document.body.appendChild(root);bind();}
    root.hidden=false;document.documentElement.classList.add("gp-on");refresh();
    clearInterval(timer);timer=setInterval(()=>{if(!root.hidden&&!document.hidden)refresh(true);},8000);
  }
  function close(){if(root)root.hidden=true;clearInterval(timer);document.documentElement.classList.remove("gp-on");}
  window.hhGmPanel={open,close,refresh,get ui(){return ui;}};
})();
