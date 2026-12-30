/* ============================================================
   V8 — Página 04 · Arquivo
   A pasta do Pokémon: divisórias Treinos · TMs · Abilities ·
   Anotações, com a foto presa por um clipe na lateral.
   • Treinos: o de hoje em destaque com anel de progresso, os outros
     em fichas com pinos clicáveis, "Novo treino" com prévia e aviso
     de legalidade, e o registro do que já foi aprendido.
   Os dados são os de sempre (trainingMoves, abilityMemory, notes);
   novo só trainingLog, a lista dos golpes aprendidos em treino.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const $=id=>document.getElementById(id),page=$("page3");if(!page)return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const cur=()=>{try{return current;}catch(e){return null;}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const type=t=>{try{return normalizeTypeName(t)||"Normal";}catch(e){return t||"Normal";}};
  const color=t=>{try{return moveTypePalette(type(t)).main;}catch(e){return "#8a8a8a";}};
  const PX=(n,s)=>{try{return window.hhArenaPix?.svg(n,s)||"";}catch(e){return "";}};
  const CAT={Physical:"Físico",Special:"Especial",Status:"Status"};
  const KIND={natural:"Natural",tm:"TM legal","tm-illegal":"TM ilegal",rare:"Ilegal, ovo ou TM raro"};
  const same=(a,b)=>String(a||"").trim().toLowerCase()===String(b||"").trim().toLowerCase();
  const plural=(n,a,b)=>`${n} ${n===1?a:b}`;
  const VIEWS=["treino","tms","abil","diario","notas"];
  let view=(()=>{try{const v=localStorage.getItem("hh_ar8_view");return VIEWS.includes(v)?v:"treino";}catch(e){return "treino";}})();
  let openNew=null,asking=null,askT=0,again=0,pop=null;


  /* ---------- divisórias ---------- */
  function show(v,focus){
    view=v;page.dataset.ar8View=v;try{localStorage.setItem("hh_ar8_view",v);}catch(e){}
    page.querySelectorAll("[data-ar8-tab]").forEach(b=>{const on=b.dataset.ar8Tab===v;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
    page.querySelectorAll(".ar8-view").forEach(s=>{s.hidden=s.dataset.view!==v;});
    if(v==="notas")grow();
  }
  page.querySelector(".ar8-tabs").addEventListener("keydown",e=>{
    const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();show(VIEWS[(VIEWS.indexOf(view)+d+VIEWS.length)%VIEWS.length],true);});

  /* ---------- peças ---------- */
  const facts=m=>[CAT[m.category]||"Físico",Number(m.power)||m.powerLabel?`Power ${m.powerLabel||Number(m.power)}`:"",m.accuracyLabel||(m.alwaysHits?"Não erra":Number(m.accuracy)?`Precisão ${Number(m.accuracy)}%`:""),Number(m.effectChance)>0?`Efeito ${Number(m.effectChance)}%`:"",...(m.name&&window.hhMarcas?window.hhMarcas.nomes(m):[])].filter(Boolean).map(esc).join(" · ");
  const chip=t=>`<span class="ar8-type" style="--t:${color(t)}">${esc(type(t))}</span>`;
  const prog=t=>{const req=Math.max(1,Number(t.required||5)),got=Math.max(0,Math.min(req,Number(t.successes||0)));return {req,got,done:got>=req};};
  /* cada pino marca até ali; clicar no último aceso desmarca */
  function pins(t){const {req,got}=prog(t);
    return `<div class="ar8-pins" role="group" aria-label="${got} de ${req} sucessos" style="--n:${Math.min(req,10)}">${Array.from({length:req},(_,i)=>`<button type="button" class="${i<got?"on":""}" data-a="pin" data-n="${i+1}" aria-label="Marcar ${plural(i+1,"sucesso","sucessos")}"></button>`).join("")}</div>`;}
  const desc=t=>{if(!t.description)return "";let x=t.description;try{x=translateMoveEffectPt(x);}catch(e){}return x;};
  const cancel=t=>`<button type="button" class="ar8-x${asking===t.id?" ask":""}" data-a="drop" aria-label="Cancelar o treino de ${esc(t.name)}" title="Cancelar este treino">${asking===t.id?"Cancelar treino?":"✕"}</button>`;

  function todayCard(t){
    const {req,got,done}=prog(t),C=2*Math.PI*52,left=req-got;
    return `<article class="ar8-today${done?" done":""}" data-id="${esc(t.id)}" style="--t:${color(t.elementType)}">
      <span class="ar8-ribbon">Treino de hoje</span>${cancel(t)}
      <div class="ar8-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-got/req)).toFixed(1)}"/></svg><b>${got}<small>/${req}</small></b></div>
      <div class="ar8-today-in"><h4>${esc(t.name)}</h4><p class="ar8-facts">${chip(t.elementType)}${facts(t)}</p>
        ${desc(t)?`<p class="ar8-desc">${esc(desc(t))}</p>`:""}
        ${pins(t)}
        <p class="ar8-left">${done?"Treino completo. O golpe já pode ser aprendido.":`${left===1?"Falta":"Faltam"} ${plural(left,"sucesso","sucessos")}. ${esc(KIND[t.trainingType]||KIND.rare)}${t.fromTm?` · ${esc(t.fromTm)}`:""}.`}</p>
        <div class="ar8-acts">${done?`<button type="button" class="ar8-btn go big" data-a="learn">Aprender ${esc(t.name)}</button><button type="button" class="ar8-btn" data-a="minus">Desfazer</button>`
          :`<button type="button" class="ar8-btn go big" data-a="plus">+1 sucesso</button><button type="button" class="ar8-btn crit big" data-a="crit">Crítico +2</button><button type="button" class="ar8-btn" data-a="minus" ${got?"":"disabled"}>Desfazer</button><button type="button" class="ar8-btn" data-a="today">Tirar de hoje</button>`}</div></div>
    </article>`;
  }
  function card(t){
    const {req,got,done}=prog(t);
    return `<article class="ar8-card${done?" done":""}" data-id="${esc(t.id)}" style="--t:${color(t.elementType)}">
      <header><h4>${esc(t.name)}</h4>${cancel(t)}</header><p class="ar8-facts">${chip(t.elementType)}${facts(t)}</p>
      ${pins(t)}<p class="ar8-left"><b>${got}/${req}</b> ${esc(KIND[t.trainingType]||KIND.rare)}</p>
      ${desc(t)?`<details><summary>Efeito</summary><p class="ar8-desc">${esc(desc(t))}</p></details>`:""}
      <div class="ar8-acts">${done?`<button type="button" class="ar8-btn go" data-a="learn">Aprender</button>`:`<button type="button" class="ar8-btn sun" data-a="today">Treinar hoje</button><button type="button" class="ar8-btn" data-a="plus">+1</button><button type="button" class="ar8-btn" data-a="crit" title="Um crítico vale dois sucessos">Crítico +2</button>`}</div>
    </article>`;
  }

  /* ---------- desenho ---------- */
  function sideCard(p,list){
    const box=$("ar8Id");let img="";try{img=displayPokemonImage(p)||"";}catch(e){}
    let types="";try{types=[p.type1,p.type2].filter(Boolean).map(chip).join("");}catch(e){}
    const ready=list.filter(t=>prog(t).done).length,act=list.find(t=>t.active);
    const h=`<figure><i class="ar8-clip" aria-hidden="true"></i><div>${img?`<img src="${esc(img)}" alt="">`:PX("ball",64)}</div><figcaption>${esc(p.name||"Pokémon")}</figcaption></figure>
      <div class="ar8-idt"><p>Lv. ${Number(p.level||1)}</p><p>${types}</p></div>
      <dl><div><dt>Hoje</dt><dd>${act?esc(act.name):"Nenhum treino"}</dd></div><div><dt>Prontos</dt><dd>${ready?plural(ready,"golpe","golpes"):"Nenhum"}</dd></div></dl>`;
    if(box.dataset.h!==h){box.dataset.h=h;box.innerHTML=h;}
  }
  function render(){
    const p=cur();if(!p)return;
    const list=Array.isArray(p.trainingMoves)?p.trainingMoves:[],log=Array.isArray(p.trainingLog)?p.trainingLog:[];
    const act=list.find(t=>t.active),rate=t=>{const x=prog(t);return x.got/x.req;};
    const rest=list.filter(t=>t!==act).sort((a,b)=>rate(b)-rate(a)),ready=list.filter(t=>prog(t).done).length;
    const f=page.contains(document.activeElement)?document.activeElement:null,fk=f?.dataset.a?[f.closest("[data-id]")?.dataset.id,f.dataset.a,f.dataset.n||""]:null;
    page.querySelectorAll("[data-ico]:empty").forEach(e=>{e.innerHTML=PX(e.dataset.ico,20);});// o desenhista de ícones carrega depois
    $("miscOverviewTraining").textContent=list.length;
    sideCard(p,list);
    $("ar8Sub").textContent=list.length?`${plural(list.length,"golpe em treino","golpes em treino")}${ready?`, ${plural(ready,"pronto","prontos")} para aprender`:""}.`:`${p.name||"Este Pokémon"} não está treinando nenhum golpe.`;
    $("ar8Today").innerHTML=act?todayCard(act):rest.length?`<div class="ar8-pick"><b>Qual é o treino de hoje?</b><p>Só um golpe treina por descanso.</p><div>${rest.filter(t=>!prog(t).done).map(t=>`<button type="button" class="ar8-btn" data-a="today" data-id="${esc(t.id)}" style="--t:${color(t.elementType)}"><i></i>${esc(t.name)}</button>`).join("")||"Todos os treinos estão completos."}</div></div>`:"";
    $("trainingMovesList").innerHTML=(rest.length&&act?"<h5>Outros treinos</h5>":"")+rest.map(card).join("");
    $("ar8Log").innerHTML=log.length?`<h5>Aprendidos em treino</h5><ul class="ar8-log">${[...log].reverse().map(x=>{const d=new Date(x.at);return `<li style="--t:${color(x.type)}"><b>${esc(x.name)}</b><small>${isNaN(d)?"":d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short"})}</small></li>`;}).join("")}</ul>`:"";
    panel(openNew??!list.length);
    paintTms();paintActive();paintNotes();
    if(fk){const root=[...page.querySelectorAll("[data-id]")].find(e=>e.dataset.id===fk[0]);[...(root?.querySelectorAll?.(`[data-a="${fk[1]}"]`)||[])].find(e=>(e.dataset.n||"")===fk[2])?.focus({preventScroll:true});}
    if(pop){const e=[...page.querySelectorAll("article[data-id]")].find(x=>x.dataset.id===pop.id);const at=e?.querySelector(".ar8-ring")||e?.querySelector(".ar8-pins");
      if(at&&!calm()){const s=document.createElement("span");s.className="ar8-pop"+(pop.crit?" crit":"");s.textContent=pop.text;at.appendChild(s);setTimeout(()=>s.remove(),900);}pop=null;}
  }

  /* ---------- novo treino ---------- */
  function panel(on){$("ar8New").hidden=!on;const b=$("ar8NewBtn");b.setAttribute("aria-expanded",String(on));b.textContent=on?"Fechar":"Novo treino";b.classList.toggle("go",!on);if(on)preview();}
  const val=id=>$(id).value;
  function preview(){
    const name=val("trainingMoveName").trim(),t=type(val("trainingElementType")),k=val("trainingMoveType"),n=k==="natural"?5:10;
    page.querySelectorAll("[data-kind]").forEach(b=>{const on=b.dataset.kind===k;b.setAttribute("aria-checked",String(on));b.tabIndex=on?0:-1;});
    $("addTrainingMoveBtn").disabled=!name;
    const m={category:val("trainingCategory"),power:val("trainingPower"),accuracy:val("trainingAccuracy"),effectChance:val("trainingEffectChance")};
    $("ar8Preview").innerHTML=`<article class="ar8-card prev${name?"":" blank"}" style="--t:${name?color(t):"#a8a090"}"><header><h4>${esc(name||"Escolha um golpe")}</h4></header>${name?`<p class="ar8-facts">${chip(t)}${facts(m)}</p>`:""}<div class="ar8-pins" style="--n:${n}" aria-hidden="true">${"<i></i>".repeat(n)}</div><p class="ar8-left"><b>0/${n}</b> ${esc(KIND[k])}</p>${name&&val("trainingDescription")?`<p class="ar8-desc clip">${esc(desc({description:val("trainingDescription")}))}</p>`:""}</article>`;
    legal(name);
  }
  /* a lista da espécie já é conferida para os TMs: aproveita para sugerir o tipo de treino */
  let suggested="",legalT=0;
  function legal(name){
    const el=$("ar8Legal"),p=cur();clearTimeout(legalT);
    const known=name&&(p.moves||[]).some(m=>same(m.name,name)),busy=name&&(p.trainingMoves||[]).some(m=>same(m.name,name));
    if(!name||name.length<3||!/^✓/.test($("trainingMoveApiLookupStatus").textContent)&&!known&&!busy){el.textContent="";return;}
    if(known||busy){el.className="ar8-legal warn";el.textContent=`${p.name} já ${known?"sabe":"está treinando"} ${name}.`;return;}
    const v=window.hhTmForge?.verdict(p,{name});if(!v){el.textContent="";return;}
    if(v.pending){el.className="ar8-legal";el.textContent="Conferindo se a espécie aprende este golpe…";legalT=setTimeout(()=>{if(val("trainingMoveName").trim()===name)preview();},700);return;}
    if(v.unknown){el.className="ar8-legal";el.textContent="Não achei a lista de golpes desta espécie. Escolha o tipo de treino.";return;}
    const k=v.legal?"natural":"rare",key=p.id+name;
    el.className="ar8-legal "+(v.legal?"ok":"warn");el.textContent=v.legal?`${name} está na lista de golpes de ${p.name}.`:`${name} não está na lista de golpes de ${p.name}.`;
    if(suggested!==key){suggested=key;if(val("trainingMoveType")!==k){$("trainingMoveType").value=k;preview();}}
  }
  new MutationObserver(()=>preview()).observe($("trainingMoveApiLookupStatus"),{childList:true,characterData:true,subtree:true});
  $("ar8New").addEventListener("input",preview);
  page.querySelector(".ar8-kinds").addEventListener("keydown",e=>{if(!/^Arrow/.test(e.key))return;e.preventDefault();const s=$("trainingMoveType");s.value=s.value==="natural"?"rare":"natural";preview();page.querySelector(`[data-kind="${s.value}"]`).focus();});
  $("addTrainingMoveBtn").addEventListener("click",()=>{// roda depois do addTrainingMove, que limpa os campos
    if(val("trainingMoveName").trim())return;openNew=false;$("trainingMoveApiLookup").value="";$("trainingMoveApiLookupStatus").textContent="";$("trainingMoveType").value="natural";suggested="";$("ar8Manual").open=false;sfx("select");render();});

  /* ---------- TMs ---------- */
  function paintTms(){
    const p=cur(),box=$("ar8TmList"),tms=window.hhTmForge?.tms?.()||[];
    $("ar8Tms").textContent=tms.reduce((a,i)=>a+Number(i.qty||0),0);
    if(!tms.length){box.innerHTML=`<p class="ar8-none">Nenhum TM na Mochila. Grave um no Criador de TM e ele aparece aqui.</p>`;return;}
    let wait=false;
    box.innerHTML=tms.map(it=>{const mv=it.tm.move,v=window.hhTmForge.verdict(p,mv);if(v.pending)wait=true;
      const has=(p.moves||[]).some(m=>same(m.name,mv.name)),busy=(p.trainingMoves||[]).some(t=>same(t.name,mv.name));
      return `<article class="ar8-disc" style="--t:${color(mv.type)}"><i class="ar8-cd" aria-hidden="true"></i><div><h4>${esc(mv.name)}</h4><p class="ar8-facts">${chip(mv.type)}${facts(mv)}</p>
        <p class="ar8-left">${has?"Já sabe este golpe":busy?"Já está em treino":v.pending?"Conferindo a espécie…":v.legal?"Legal: 1 sucesso":v.unknown?"Espécie sem lista de golpes: 3 treinos":"Ilegal: 3 treinos"} · ${plural(Number(it.qty),"disco","discos")}</p></div>
        <button type="button" class="ar8-btn go" data-tm="${esc(it.id)}" ${v.pending||has||busy?"disabled":""}>Usar TM</button></article>`;}).join("");
    if(wait){clearTimeout(again);again=setTimeout(paintTms,1200);}
  }
  /* ---------- Abilities e anotações ---------- */
  function paintActive(){const p=cur();
    $("ar8Active").innerHTML=p.abilityName?`<article class="ar8-active"><small>Ability ativa</small><h4>${esc(p.abilityName)}</h4><p>${esc(p.abilityText||"Sem descrição.")}</p></article>`:`<p class="ar8-none">Nenhuma Ability ativa. Guarde uma aqui embaixo e toque em “Usar como ativa”.</p>`;}
  const notes=$("pokemonNotes");
  function grow(){notes.style.height="auto";notes.style.height=Math.max(384,Math.min(1200,notes.scrollHeight+34))+"px";}
  function paintNotes(){
    const n=(notes.value.trim().match(/\S+/g)||[]).length,e=$("ar8NotesCount");e.hidden=!n;e.textContent=n>999?"999+":n;e.title=plural(n,"palavra","palavras");
    $("ar8NotesInfo").textContent=n?`${plural(n,"palavra","palavras")}. Salva sozinho enquanto você escreve.`:"Salva sozinho enquanto você escreve.";
    if(view==="notas"&&page.classList.contains("active"))grow();
  }
  notes.addEventListener("input",paintNotes);

  /* ---------- ações ---------- */
  function learn(p,t,quiet){
    if(!(p.moves||[]).some(m=>same(m.name,t.name)))p.moves.push({id:uid(),name:t.name,type:t.elementType||"Normal",category:t.category||"Physical",power:Number(t.power||0),powerLabel:t.powerLabel||"",
      accuracy:Number(t.accuracy||90),accuracyLabel:t.accuracyLabel||"",alwaysHits:!!t.alwaysHits,effectChance:Math.max(0,Math.min(100,Number(t.effectChance||0))),description:t.description||"",source:t.source||"",
      tags:[...(t.tags||[])],learnableBy:[...(t.learnableBy||[])],learnRule:t.learnRule||"",active:false});
    p.trainingMoves=p.trainingMoves.filter(x=>x.id!==t.id);
    p.trainingLog=[...(Array.isArray(p.trainingLog)?p.trainingLog:[]),{name:t.name,type:type(t.elementType),at:new Date().toISOString()}].slice(-30);
    renderTrainingMoves();try{renderMoves();}catch(e){}
    if(quiet)return;showToast(`${p.name} aprendeu ${t.name}! Está na Memória de Moves; ative em Golpes & Habilidade.`);sfx("page");saveState();
  }
  page.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;const d=b.dataset,p=cur();
    if(d.ar8Tab){show(d.ar8Tab);sfx("select");return;}
    if(d.kind){$("trainingMoveType").value=d.kind;preview();sfx("select");return;}
    if(d.tm){window.hhTmForge?.teach(d.tm,p);renderTrainingMoves();show("treino");return;}
    if(d.stamp){const x=d.stamp==="@data"?new Date().toLocaleDateString("pt-BR"):d.stamp.toUpperCase(),v=notes.value,at=document.activeElement===notes||notes.selectionStart?notes.selectionStart:v.length;
      const pre=at&&!v.slice(0,at).endsWith("\n\n")?(v.slice(0,at).endsWith("\n")?"\n":"\n\n"):"",ins=`${pre}${x}\n`;notes.setRangeText(ins,at,at,"end");notes.focus();notes.dispatchEvent(new Event("input",{bubbles:true}));return;}
    if(b.id==="ar8NewBtn"){openNew=$("ar8New").hidden;panel(openNew);sfx("page");if(openNew)$("trainingMoveApiLookup").focus();return;}
    if(b.id==="ar8TmOpen"){window.hhItemsUI?.open?.("tm");return;}
    if(!d.a)return;
    const id=b.closest("[data-id]")?.dataset.id,t=(p.trainingMoves||[]).find(x=>String(x.id)===id);if(!t)return;
    const {req,got}=prog(t),set=n=>{t.successes=Math.max(0,Math.min(req,n));};
    if(d.a==="drop"){
      if(asking!==t.id){asking=t.id;clearTimeout(askT);askT=setTimeout(()=>{asking=null;render();},3500);render();return;}
      asking=null;clearTimeout(askT);p.trainingMoves=p.trainingMoves.filter(x=>x!==t);sfx("cancel");
    }else if(d.a==="learn"){learn(p,t);return;}
    else if(d.a==="today"){const on=!t.active;p.trainingMoves.forEach(x=>{x.active=false;});t.active=on;sfx("select");}
    else if(d.a==="pin"){const n=Number(d.n);set(n===got?n-1:n);sfx("type");}
    else if(d.a==="minus"){set(got-1);sfx("type");}
    else{const crit=d.a==="crit";set(got+(crit?2:1));pop={id:t.id,text:crit?"Crítico! +2":"+1",crit};sfx(t.successes>=req?"page":"select");}
    renderTrainingMoves();debouncedSave();
  });
  const rules=$("ar8Rules");rules.open=window.innerWidth>900;

  document.addEventListener("hh:render",render);document.addEventListener("hh:pokemonchange",()=>{openNew=null;asking=null;render();});
  show(view);
  window.hhArchive={render,show,learn};
  setTimeout(render,300);
})();
