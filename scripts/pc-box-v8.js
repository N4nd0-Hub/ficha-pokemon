/* =========================================================================
   V8 — PC de Pokémon (barra lateral e tela cheia)
   Equipe e caixa na mesma tela. Dá para arrastar qualquer Pokémon para outro
   espaço, para a equipe ou para outra caixa (ocupado = trocam de lugar), dar
   nome e papel de parede às caixas, procurar, filtrar por tipo, ordenar e
   mexer em vários de uma vez. Regras em scripts/pc-core-v8.js.
   ========================================================================= */
(function(){
  "use strict";
  if(typeof state==="undefined"||typeof renderDrawer!=="function"||!window.hhPcCore)return;
  const inner=document.querySelector(".drawer .drawer-inner");if(!inner)return;
  const C=window.hhPcCore,E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const say=t=>{try{showToast(t);}catch(e){}};
  const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const px=(n,s=18)=>window.hhIcons?.has(n)?window.hhIcons.svg(n,s,"pk-px"):"";
  const gem=(t,c="s")=>window.hhTypes?.gem?.(t,c)||"";
  const pic=p=>{try{return displayPokemonImage(p)||"";}catch(e){return p.imageUrl||"";}};
  const norm=t=>{try{return t?normalizeTypeName(t):"";}catch(e){return t||"";}};
  const types=p=>[...new Set([norm(p.type1),norm(p.type2)].filter(Boolean))];
  const col=p=>{try{return moveTypePalette(types(p)[0]||"Normal").main;}catch(e){return "#8a90a0";}};
  const nk=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const TYPES=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const WNAME={floresta:"Floresta",praia:"Praia",caverna:"Caverna",neve:"Neve",vulcao:"Vulcão",noite:"Noite",cidade:"Cidade",laboratorio:"Laboratório"};
  const ST={Queimado:"st_burn",Envenenado:"st_poison",Toxic:"st_toxic",Paralisado:"st_paralyzed",Dormindo:"st_sleep",Congelado:"st_frozen",Confuso:"st_confused","Deep Burn":"st_deepburn","Exaustão":"st_exhausted"};
  const statusOf=p=>(Array.isArray(p.conditions)&&p.conditions[0])||"";
  const byId=id=>state.pokemon.find(p=>String(p.id)===String(id));
  const mem={get(k,d){try{return localStorage.getItem(k)??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  const ui={box:Math.max(0,Number(mem.get("hh_pc_box","0"))||0),sel:null,cur:null,q:"",type:"",only:"",menu:"",carry:null,multi:null,big:false,undo:null,rename:false};

  const root=document.createElement("section");root.className="pk";root.setAttribute("aria-label","PC de Pokémon");
  inner.classList.add("has-pc-box");
  root.innerHTML=`<header class="pk-head"><span class="pk-logo">${px("pokeball",26)||"◓"}</span><h2>PC de Pokémon</h2>
      <button type="button" class="pk-ib pk-grow" data-pk="big" title="Abrir em tela cheia" aria-label="Abrir em tela cheia">⤢</button><button type="button" class="pk-btn go" data-pk="new">+ Novo</button></header>
    <div class="pk-tools"><label class="pk-search">${px("compass",16)}<input type="search" placeholder="Nome, tipo ou item" autocomplete="off" aria-label="Procurar Pokémon"></label>
      <button type="button" class="pk-btn" data-pk="menu" data-v="filter">Filtrar</button><button type="button" class="pk-btn" data-pk="menu" data-v="sort">Organizar</button></div>
    <div class="pk-pop" data-part="pop"></div>
    <div class="pk-body"><div class="pk-l" data-part="team"></div><div class="pk-c"><div data-part="head"></div><div data-part="wall"></div><div data-part="strip"></div></div>
      <div class="pk-r"><div data-part="info"></div></div></div>
    <footer class="pk-foot"><button type="button" class="pk-btn" data-pk="trade">${window.hhTradePc?.icon?.(20)||px("people",20)}Clube de Troca<em class="cdt8-conta" hidden></em></button><button type="button" class="pk-btn" data-pk="extras">${px("cards",20)}Porydex</button></footer>
    <div class="pk-bar" data-part="bar"></div>`;
  inner.appendChild(root);
  const part=n=>root.querySelector(`[data-part="${n}"]`),last={};
  const put=(n,h)=>{if(last[n]===h)return;last[n]=h;part(n).innerHTML=h;};

  /* ---------- peças ---------- */
  const hp=p=>{const m=Math.max(1,Number(p.maxHp||1)),c=Math.max(0,Number(p.currentHp||0)),v=Math.min(100,c/m*100);return {c,m,v,k:c<=0?"ko":v<=25?"low":v<=50?"mid":""};};
  const bar=p=>{const h=hp(p);return `<i class="pk-hp ${h.k}"><u style="width:${h.v}%"></u></i>`;};
  const img=p=>pic(p)?`<img src="${E(pic(p))}" alt="" loading="lazy" decoding="async" draggable="false">`:`<b class="pk-q">?</b>`;
  const filtering=()=>!!(ui.q.trim()||ui.type||ui.only);
  function hit(p){
    if(ui.type&&!types(p).includes(ui.type))return false;
    if(ui.only==="fav"&&!p.favorite||ui.only==="shiny"&&!p.shiny||ui.only==="item"&&!p.heldItem||ui.only==="hurt"&&!(hp(p).v<100||statusOf(p)))return false;
    const q=nk(ui.q.trim());return !q||[p.name,p.heldItem,p.abilityName,...types(p)].some(x=>nk(x).includes(q));
  }
  const cls=p=>`${String(p.id)===String(ui.sel)?" sel":""}${String(p.id)===String(state.currentId)?" cur":""}${ui.carry===String(p.id)?" up":""}${ui.multi?.has(String(p.id))?" pick":""}${filtering()&&!hit(p)?" dim":""}`;
  const marks=p=>`${p.favorite?`<em class="fav" title="Favorito">★</em>`:""}${p.shiny?`<em class="shy" title="Shiny">✦</em>`:""}`;
  const tip=p=>`${p.name||"Sem nome"}, Lv. ${Number(p.level||1)}${types(p).length?", "+types(p).join("/"):""}${p.heldItem?", segura "+p.heldItem:""}`;

  function teamHtml(){
    const T=C.team(state);
    return `<h3 class="pk-h">Equipe <small>${T.length} de ${C.TEAM}</small></h3><div class="pk-team">${Array.from({length:C.TEAM},(_,i)=>{const p=T[i];
      return p?`<button type="button" class="pk-mate${cls(p)}" data-id="${E(p.id)}" data-team="${i}" style="--t:${col(p)}" title="${E(tip(p))}"><span class="pk-spr">${img(p)}</span><span class="pk-mi"><b>${E(p.name||"Sem nome")}</b><small>Lv. ${Number(p.level||1)}<span>${marks(p)}${ST[statusOf(p)]?px(ST[statusOf(p)],14):""}</span></small>${bar(p)}</span></button>`
        :`<button type="button" class="pk-mate free" data-team="${i}" aria-label="Espaço livre na equipe"><span>Livre</span></button>`;}).join("")}</div>`;
  }
  function headHtml(grid){
    const B=C.boxes(state),b=B[ui.box],n=grid[ui.box].filter(Boolean).length;
    if(filtering()){const k=state.pokemon.filter(hit).length;return `<div class="pk-bh"><b class="pk-found">${k?`${k} ${k===1?"encontrado":"encontrados"}`:"Nada encontrado"}</b><button type="button" class="pk-btn" data-pk="clear">Limpar busca</button></div>`;}
    return `<div class="pk-bh"><button type="button" class="pk-ib" data-pk="nav" data-v="-1" aria-label="Caixa anterior">◀</button>
      ${ui.rename?`<form class="pk-ren"><input maxlength="18" value="${E(b.n)}" aria-label="Nome da caixa"><button class="pk-btn go">Salvar</button></form>`
        :`<button type="button" class="pk-bname" data-pk="menu" data-v="box" aria-expanded="${ui.menu==="box"}" title="Nome e papel de parede"><b>${E(b.n)}</b><small>${n} de ${C.SIZE}</small></button>`}
      <button type="button" class="pk-ib" data-pk="nav" data-v="1" aria-label="Próxima caixa">▶</button></div>
      ${ui.menu==="box"&&!ui.rename?`<div class="pk-wsel"><div>${C.WALLS.map(w=>`<button type="button" data-pk="wall" data-v="${w}" aria-pressed="${b.w===w}" style="background-image:url(assets/pc/${w}.png)"><span>${WNAME[w]}</span></button>`).join("")}</div>
        <p><button type="button" class="pk-btn" data-pk="rename">Mudar o nome</button>${n===0&&B.length>1?`<button type="button" class="pk-btn no" data-pk="delbox">Remover caixa vazia</button>`:""}</p></div>`:""}`;
  }
  const slot=(p,s)=>p?`<button type="button" class="pk-slot${cls(p)}" data-id="${E(p.id)}" data-s="${s}" style="--t:${col(p)}" aria-label="${E(tip(p))}">${img(p)}${marks(p)}<small>${Number(p.level||1)}</small></button>`
    :`<button type="button" class="pk-slot free" data-s="${s}" tabindex="${ui.carry?0:-1}" aria-label="Espaço livre"></button>`;
  function wallHtml(grid){
    const B=C.boxes(state);
    if(filtering()){const L=state.pokemon.filter(hit).slice(0,60);
      return `<div class="pk-list">${L.map(p=>`<button type="button" class="pk-row${cls(p)}" data-id="${E(p.id)}" data-row="1" style="--t:${col(p)}"><span class="pk-spr">${img(p)}</span><span class="pk-mi"><b>${E(p.name)}${marks(p)}</b><small>Lv. ${Number(p.level||1)}${p.heldItem?`, ${E(p.heldItem)}`:""}</small></span><em>${C.inTeam(p)?"Equipe":E(B[p.pc?.b]?.n||"Caixa")}</em></button>`).join("")||`<p class="pk-none">Nenhum Pokémon combina com essa busca. Tente outro nome ou tire o filtro.</p>`}</div>`;}
    const w=C.WALLS.includes(B[ui.box].w)?B[ui.box].w:"floresta";
    return `<div class="pk-wall w-${w}" style="background-image:url(assets/pc/${w}.png)"><div class="pk-grid">${grid[ui.box].map(slot).join("")}</div>${!state.pokemon.some(p=>!C.inTeam(p))?`<p class="pk-hint">Arraste um Pokémon da equipe para cá.</p>`:""}</div>`;
  }
  function stripHtml(grid){
    const B=C.boxes(state);
    return `<div class="pk-strip" role="tablist" aria-label="Caixas">${B.map((b,i)=>{const n=grid[i].filter(Boolean).length;
      return `<button type="button" role="tab" aria-selected="${i===ui.box&&!filtering()}" data-pk="box" data-b="${i}" title="${E(b.n)}: ${n} de ${C.SIZE}"><span class="pk-mini" style="background-image:url(assets/pc/${E(b.w)}.png)">${grid[i].map(p=>p?`<i style="background:${col(p)}"></i>`:"<i></i>").join("")}</span><small>${E(b.n)}</small></button>`;}).join("")}${B.length<C.MAX?`<button type="button" class="add" data-pk="addbox" title="Nova caixa" aria-label="Nova caixa">+</button>`:""}</div>`;
  }
  const STATS=[["hp","HP"],["atk","Atk"],["def","Def"],["spa","SpA"],["spd","SpD"],["spe","Spe"]];
  function infoHtml(){
    const p=byId(ui.sel);if(!p)return "";
    const h=hp(p),me=C.inTeam(p),open=String(p.id)===String(state.currentId),mx=Math.max(150,...STATS.map(([k])=>Number(p.stats?.[k]||0))),id=E(p.id),w=C.boxes(state)[me?ui.box:p.pc?.b]?.w||"floresta";
    return `<article class="pk-info" style="--t:${col(p)}">
      <div class="pk-stage" style="background-image:url(assets/pc/${E(w)}.png)"><span>${img(p)}</span></div>
      <div class="pk-id"><b>${E(p.name||"Sem nome")}</b><small>Lv. ${Number(p.level||1)}${p.natureName?`, ${E(p.natureName)}`:""}${p.shiny?", Shiny":""}${p.heldItem&&!ui.big?`, ${E(p.heldItem)}`:""}</small>
        <span class="pk-ty">${types(p).map(t=>`<span>${gem(t)}${t}</span>`).join("")}</span></div>
      <button type="button" class="pk-ib star" data-pk="fav" data-id="${id}" aria-pressed="${!!p.favorite}" title="${p.favorite?"Tirar dos favoritos":"Favoritar"}" aria-label="Favorito">${p.favorite?"★":"☆"}</button>
      <div class="pk-hpl">${bar(p)}<b>${h.c}<small>/${h.m}</small></b></div>
      <dl><div><dt>Item</dt><dd>${E(p.heldItem||"nenhum")}</dd></div><div><dt>Ability</dt><dd>${E(p.abilityName||"nenhuma")}</dd></div>${statusOf(p)?`<div><dt>Status</dt><dd>${E(statusOf(p))}</dd></div>`:""}</dl>
      <div class="pk-st">${STATS.map(([k,l])=>{const v=Number(p.stats?.[k]||0);return `<span title="${l} ${v}"><i><u style="height:${Math.round(100*v/mx)}%"></u></i><b>${v}</b><small>${l}</small></span>`;}).join("")}</div>
      <div class="pk-acts"><button type="button" class="pk-btn go" data-pk="open" data-id="${id}">${ui.big?"Abrir ficha":"Ficha"}</button>
        <button type="button" class="pk-btn" data-pk="${me?"store":"join"}" data-id="${id}">${me?"Guardar":ui.big?"Pôr na equipe":"À equipe"}</button>
        <button type="button" class="pk-btn" data-pk="carry" data-id="${id}">Mover</button><button type="button" class="pk-btn no" data-pk="free" data-id="${id}">Soltar</button></div>
    </article>`;
  }
  function popHtml(){
    if(ui.menu==="filter")return `<div class="pk-chips">${[["fav","Favoritos"],["shiny","Shiny"],["item","Com item"],["hurt","Feridos"]].map(([k,l])=>`<button type="button" data-pk="only" data-v="${k}" aria-pressed="${ui.only===k}">${l}</button>`).join("")}</div>
      <div class="pk-gems">${TYPES.map(t=>`<button type="button" data-pk="type" data-v="${t}" aria-pressed="${ui.type===t}" title="${t}" aria-label="${t}">${gem(t)||t}</button>`).join("")}</div>`;
    if(ui.menu==="sort"){const o=[["level","Nível"],["name","Nome"],["dex","Nº da Pokédex"],["type","Tipo"],["fav","Favoritos primeiro"],["pack","Só fechar buracos"]];
      return `<p class="pk-lbl">Ordenar ${ui.all?"todas as caixas":"esta caixa"} por</p><div class="pk-chips">${o.map(([k,l])=>`<button type="button" data-pk="sort" data-v="${k}">${l}</button>`).join("")}</div>
      <label class="pk-chk"><input type="checkbox" data-all ${ui.all?"checked":""}> Vale para todas as caixas</label>
      <p class="pk-two"><button type="button" class="pk-btn" data-pk="multi">Selecionar vários</button>${ui.undo?`<button type="button" class="pk-btn" data-pk="undo">Desfazer ordenação</button>`:""}</p>`;}
    return "";
  }
  function barHtml(){
    if(ui.carry){const p=byId(ui.carry);return p?`<div class="pk-carry">${img(p)}<span>Escolha onde pôr <b>${E(p.name)}</b></span><button type="button" class="pk-btn" data-pk="cancel">Cancelar</button></div>`:"";}
    if(ui.multi){const n=ui.multi.size,B=C.boxes(state);return `<div class="pk-carry multi"><span>${n?`<b>${n}</b> ${n===1?"escolhido":"escolhidos"}`:"Toque nos Pokémon"}</span>
      <select data-mv aria-label="Mover os escolhidos para" ${n?"":"disabled"}><option value="">Mover para…</option>${B.map((b,i)=>`<option value="${i}">${E(b.n)}</option>`).join("")}</select>
      <button type="button" class="pk-btn" data-pk="mfav" ${n?"":"disabled"}>★</button><button type="button" class="pk-btn go" data-pk="cancel">Pronto</button></div>`;}
    return "";
  }
  function render(){
    if(drag?.on)return;
    const grid=C.layout(state);ui.box=Math.min(ui.box,grid.length-1);
    if(ui.cur!==String(state.currentId)){ui.cur=String(state.currentId);ui.sel=ui.cur;}
    if(!byId(ui.sel))ui.sel=state.currentId;if(ui.carry&&!byId(ui.carry))ui.carry=null;
    root.classList.toggle("carrying",!!ui.carry);root.classList.toggle("multi",!!ui.multi);
    root.querySelectorAll('.pk-tools [data-pk="menu"]').forEach(b=>{const v=b.dataset.v;b.setAttribute("aria-expanded",ui.menu===v);b.classList.toggle("on",v==="filter"&&!!(ui.type||ui.only));});
    put("pop",popHtml());put("team",teamHtml());put("head",headHtml(grid));put("wall",wallHtml(grid));put("strip",stripHtml(grid));put("info",infoHtml());put("bar",barHtml());
  }

  /* ---------- ações ---------- */
  function sync(){// a mudança de equipe aparece no combate, no treinador e na barra do topo
    window.renderDrawer();try{renderCombatParty();}catch(e){}try{renderTrainerParty();}catch(e){}debouncedSave();
  }
  function openSheet(p){
    state.currentId=p.id;current=getCurrent();ui.sel=String(p.id);if(ui.big)setBig(false);
    renderAll();try{setDrawerOpen(false);}catch(e){}debouncedSave();
  }
  function drop(id,dest){
    const p=byId(id);if(!p)return false;const wasTeam=C.inTeam(p),r=C.place(state,p,dest);
    if(!r.ok){if(r.why){say(r.why);sfx("error");}ui.carry=null;render();return false;}
    ui.carry=null;ui.sel=String(p.id);ui.cur=String(state.currentId);
    if(!("team" in dest)&&dest.s==null)say(`${p.name} foi para ${C.boxes(state)[dest.b].n}.`);
    else if(wasTeam!==C.inTeam(p))say(r.swap?`${p.name} e ${r.swap.name} trocaram de lugar.`:C.inTeam(p)?`${p.name} entrou na equipe!`:`${p.name} foi guardado.`);
    sfx("select");sync();land(p.id);if(r.swap)land(r.swap.id);return true;
  }
  function land(id){if(calm())return;const el=[...root.querySelectorAll("[data-id]")].find(x=>x.dataset.id===String(id)&&/pk-(slot|mate)/.test(x.className));
    el?.querySelector("img")?.animate([{transform:"translateY(-14px) scale(1.12)"},{transform:"translateY(0) scale(1.06,.88)",offset:.55},{transform:"none"}],{duration:300,easing:"ease-in"});}
  function go(b){ui.box=(b+C.boxes(state).length)%C.boxes(state).length;mem.set("hh_pc_box",ui.box);ui.menu=ui.menu==="box"?"":ui.menu;ui.rename=false;}
  function slide(d){if(!calm())part("wall").querySelector(".pk-grid")?.animate([{transform:`translateX(${d*36}px)`,opacity:.2},{transform:"none",opacity:1}],{duration:190,easing:"cubic-bezier(.2,.7,.3,1)"});}
  function turn(d){go(ui.box+d);sfx("page");render();slide(d);}
  function clear(){ui.q="";ui.type="";ui.only="";root.querySelector(".pk-search input").value="";}
  let backdrop=null;
  function setBig(on){
    ui.big=on;root.classList.toggle("big",on);
    if(on){backdrop=document.createElement("div");backdrop.className="pk-over";document.body.appendChild(backdrop);backdrop.appendChild(root);backdrop.addEventListener("pointerdown",e=>{if(e.target===backdrop)setBig(false);});}
    else{inner.appendChild(root);backdrop?.remove();backdrop=null;}
    const g=root.querySelector(".pk-grow");g.textContent=on?"✕":"⤢";g.title=on?"Fechar a tela cheia":"Abrir em tela cheia";g.setAttribute("aria-label",g.title);render();
  }
  function release(p){
    if(state.pokemon.length===1){say("É preciso manter ao menos uma ficha.");sfx("error");return;}
    if(!confirm(`Soltar ${p.name||"este Pokémon"}? A ficha dele é apagada e não dá para desfazer.`))return;
    state.pokemon=state.pokemon.filter(x=>x!==p);if(state.currentId===p.id)state.currentId=state.pokemon[0].id;
    current=getCurrent();ui.sel=null;renderAll();try{saveState();}catch(e){}say(`Tchau, ${p.name||"Pokémon"}!`);
  }
  function tap(el){
    const id=el.dataset.id;
    if(ui.carry){
      if(el.dataset.row)return;
      return void drop(ui.carry,el.dataset.team!=null?{team:Number(el.dataset.team)}:{b:ui.box,s:Number(el.dataset.s)});
    }
    if(!id)return;const p=byId(id);if(!p)return;
    if(ui.multi){if(C.inTeam(p)){say("Selecione os que estão nas caixas.");return;}ui.multi.has(id)?ui.multi.delete(id):ui.multi.add(id);sfx("select");render();return;}
    if(el.dataset.row&&!C.inTeam(p))go(p.pc.b);
    ui.sel=id;sfx("select");
    render();// um toque mostra o resumo; dois, ou o botão, abrem a ficha
    const im=root.querySelector(".pk-stage img");if(im&&!calm())im.animate([{transform:"translateY(0)"},{transform:"translateY(-10px)"},{transform:"translateY(0)"}],{duration:280});
  }
  let skip=false;
  root.addEventListener("click",e=>{
    if(skip){skip=false;return;}
    const b=e.target.closest("[data-pk]");
    if(!b){const s=e.target.closest(".pk-slot,.pk-mate,.pk-row");if(s)tap(s);return;}
    const a=b.dataset.pk,v=b.dataset.v,p=b.dataset.id&&byId(b.dataset.id);
    if(a==="new"){if(ui.big)setBig(false);document.getElementById("drawerNewBtn")?.click();return;}
    if(a==="trade"){if(ui.big)setBig(false);window.hhTradePc?.open?window.hhTradePc.open():document.getElementById("importBtn")?.click();return;}
    if(a==="extras"){if(ui.big)setBig(false);window.hhPorydex?.open("reg");return;}
    if(a==="big"){setBig(!ui.big);sfx("page");return;}
    if(a==="nav")return turn(Number(v));
    if(a==="box"){const i=Number(b.dataset.b);if(ui.carry)return void drop(ui.carry,{b:i});const d=i<ui.box?-1:1,same=i===ui.box;if(filtering())clear();go(i);sfx("page");render();if(!same)slide(d);return;}
    if(a==="open"&&p)return openSheet(p);
    if(a==="fav"&&p){p.favorite=!p.favorite;sync();return;}
    if(a==="free"&&p)return release(p);
    if(a==="store"&&p){const g=C.layout(state);let i=ui.box;if(!g[i].includes(null))i=g.findIndex(x=>x.includes(null));if(i<0)i=C.addBox(state);if(i<0)return say("Todas as caixas estão cheias.");go(i);return void drop(p.id,{b:i});}
    if(a==="join"&&p)return void drop(p.id,{team:C.team(state).length});
    if(a==="carry"&&p){ui.carry=String(p.id);if(filtering())clear();ui.multi=null;ui.menu="";}
    else if(a==="cancel"){ui.carry=null;ui.multi=null;}
    else if(a==="menu"){ui.menu=ui.menu===v?"":v;}
    else if(a==="only")ui.only=ui.only===v?"":v;
    else if(a==="type")ui.type=ui.type===v?"":v;
    else if(a==="clear")clear();
    else if(a==="sort"){ui.undo=C.sort(state,v,ui.all?null:ui.box);debouncedSave();sfx("page");render();slide(1);say(ui.all?"Caixas organizadas.":"Caixa organizada.");return;}
    else if(a==="undo"){ui.undo?.();ui.undo=null;debouncedSave();}
    else if(a==="multi"){ui.multi=new Set();ui.menu="";ui.carry=null;}
    else if(a==="mfav"){const L=[...ui.multi].map(byId).filter(Boolean),on=L.some(x=>!x.favorite);L.forEach(x=>{x.favorite=on;});debouncedSave();}
    else if(a==="wall"){C.boxes(state)[ui.box].w=v;debouncedSave();}
    else if(a==="rename"){ui.rename=true;render();const i=root.querySelector(".pk-ren input");i?.focus();i?.select();return;}
    else if(a==="addbox"){const i=C.addBox(state);if(i>=0){go(i);debouncedSave();}}
    else if(a==="delbox"){if(C.removeBox(state,ui.box)){go(Math.max(0,ui.box-1));debouncedSave();}}
    sfx("select");render();
  });
  root.addEventListener("dblclick",e=>{const s=e.target.closest(".pk-slot[data-id],.pk-mate[data-id],.pk-row");if(s&&!ui.multi&&!ui.carry){const p=byId(s.dataset.id);if(p)openSheet(p);}});
  root.addEventListener("submit",e=>{e.preventDefault();const n=root.querySelector(".pk-ren input").value.trim();if(n)C.boxes(state)[ui.box].n=n.slice(0,18);ui.rename=false;ui.menu="";debouncedSave();render();});
  root.addEventListener("input",e=>{if(e.target.closest(".pk-search")){ui.q=e.target.value;render();}});
  root.addEventListener("change",e=>{
    if(e.target.matches("[data-all]")){ui.all=e.target.checked;render();}
    if(e.target.matches("[data-mv]")&&e.target.value!==""){const b=Number(e.target.value);let n=0,full=false;
      for(const id of ui.multi){const p=byId(id);if(!p)continue;const r=C.place(state,p,{b});if(r.ok)n++;else if(r.why){full=true;break;}}
      say(`${n} ${n===1?"foi":"foram"} para ${C.boxes(state)[b].n}.${full?" A caixa encheu.":""}`);ui.multi=null;go(b);sync();}
  });
  /* teclado: setas andam pela grade; Esc cancela */
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){if(ui.carry||ui.multi||ui.rename){ui.carry=null;ui.multi=null;ui.rename=false;render();e.stopPropagation();}else if(ui.big&&!document.querySelector(".modal-backdrop.open"))setBig(false);return;}
    const el=e.target.closest?.(".pk .pk-slot"),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];if(!el||!d)return;
    const L=[...root.querySelectorAll(".pk-slot")];let i=Number(el.dataset.s)+d;
    if(!ui.carry)while(L[i]&&!L[i].dataset.id)i+=d;
    if(L[i]){L[i].focus();e.preventDefault();}
  },true);

  /* ---------- arrastar e soltar (mouse na hora; no toque, segurando) ---------- */
  let drag=null;
  const target=(x,y)=>{const el=document.elementFromPoint(x,y)?.closest?.(".pk-slot,.pk-mate,.pk-strip [data-b],.pk-bh [data-pk='nav']");return el&&root.contains(el)?el:null;};
  function lift(){
    if(!drag||drag.on)return;const p=byId(drag.id);if(!p)return;
    drag.on=true;ui.carry=null;const g=document.createElement("div");g.className="pk-ghost";g.innerHTML=img(p);document.body.appendChild(g);drag.g=g;
    drag.el.classList.add("up");root.classList.add("dragging");sfx("select");try{navigator.vibrate?.(12);}catch(e){}follow(drag.x,drag.y);
  }
  function follow(x,y){
    if(!drag?.on)return;drag.x=x;drag.y=y;drag.g.style.transform=`translate(${x-40}px,${y-58}px)`;
    const t=target(x,y);if(t===drag.t)return;
    drag.t?.classList.remove("over");clearTimeout(drag.wait);drag.t=t;if(!t)return;t.classList.add("over");
    // parado sobre outra caixa (ou nas setas): ela abre
    if(t.dataset.b!=null||t.dataset.v)drag.wait=setTimeout(()=>{if(!drag?.on)return;const n=t.dataset.b!=null?Number(t.dataset.b):ui.box+Number(t.dataset.v);
      go(n);const grid=C.layout(state);last.wall=null;put("wall",wallHtml(grid));last.head=null;put("head",headHtml(grid));root.querySelectorAll(".pk-strip [data-b]").forEach(b=>b.setAttribute("aria-selected",Number(b.dataset.b)===ui.box));sfx("page");drag.t=null;},520);
  }
  function end(ok){
    const d=drag;drag=null;clearTimeout(d?.hold);clearTimeout(d?.wait);if(!d?.on)return;
    root.classList.remove("dragging");d.t?.classList.remove("over");d.g.remove();for(const k in last)last[k]=null;
    skip=true;setTimeout(()=>{skip=false;},60);
    const t=ok&&d.t;
    if(!t||t.dataset.v)return render();
    drop(d.id,t.dataset.b!=null?{b:Number(t.dataset.b)}:t.dataset.team!=null?{team:Number(t.dataset.team)}:{b:ui.box,s:Number(t.dataset.s)});
  }
  root.addEventListener("pointerdown",e=>{
    const el=e.target.closest(".pk-slot[data-id],.pk-mate[data-id]");if(!el||e.button||ui.multi||ui.carry)return;
    drag={id:el.dataset.id,el,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,touch:e.pointerType!=="mouse",pid:e.pointerId};
    if(drag.touch)drag.hold=setTimeout(lift,260);
  });
  addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    if(!drag.on){const far=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0);
      if(drag.touch){if(far>10){clearTimeout(drag.hold);drag=null;}return;}
      if(far<6)return;drag.x=e.clientX;drag.y=e.clientY;lift();}
    follow(e.clientX,e.clientY);
  });
  addEventListener("pointerup",e=>{if(drag&&e.pointerId===drag.pid)end(true);});
  addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.pid)end(false);});
  document.addEventListener("touchmove",e=>{if(drag?.on)e.preventDefault();},{passive:false});
  root.addEventListener("contextmenu",e=>{if(drag&&e.target.closest(".pk-slot,.pk-mate"))e.preventDefault();});

  /* redesenha junto com a gaveta original */
  const orig=window.renderDrawer;
  window.renderDrawer=function(){const r=orig.apply(this,arguments);try{render();}catch(e){console.error("PC",e);}return r;};
  window.hhPc={render,open:()=>setBig(true),get ui(){return ui;}};
  render();setTimeout(()=>{for(const k in last)last[k]=null;render();},900);// medalhões de tipo chegam depois
})();
