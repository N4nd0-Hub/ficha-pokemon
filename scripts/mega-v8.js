/* =========================================================================
   Mega Evolução — página nova (V8)
   Antes → depois no topo, a pedra num encaixe, as formas em cartões e a
   comparação de atributos, tipos e Ability. O criador mostra a prévia ao vivo.
   As contas e a gravação continuam no app-core (activateMegaEvolution,
   activateCustomMegaEvolution, createCustomMegaEvolution, revert…).
   ========================================================================= */
(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  const root=$("mg8"),modal=$("megaGimmickModal");if(!root||!modal)return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const norm=t=>{try{return t?normalizeTypeName(t):"";}catch(e){return t||"";}};
  const KEYS=[["hp","HP"],["atk","Attack"],["def","Defense"],["spa","Sp. Atk"],["spd","Sp. Def"],["spe","Speed"]];
  const IDS={hp:"customMegaHp",atk:"customMegaAtk",def:"customMegaDef",spa:"customMegaSpa",spd:"customMegaSpd",spe:"customMegaSpe"};
  const N=v=>Number(v||0),sum=o=>KEYS.reduce((a,[k])=>a+N(o?.[k]),0);
  const gem=t=>window.hhTypes?.gem?.(t,"s")||"";
  const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" e "+a[a.length-1];
  const color=t=>{try{return moveTypePalette(t).main;}catch(e){return "#9a7bd6";}};
  const pic=p=>{try{return displayPokemonImage(p)||p.imageUrl||"";}catch(e){return p?.imageUrl||"";}};
  const M=()=>{try{ensureGimmicks();}catch(e){}return current?.gimmicks?.mega||{};};
  const ui={sel:null,mode:"view",edit:null,off:[],load:false,err:"",pid:null,job:0,kill:null};
  const abil=new Map();

  /* ---------- Formas ---------- */
  function forms(){
    const own=(M().customForms||[]).map(f=>({id:"c:"+f.id,raw:f,name:f.name,img:f.imageUrl||"",types:[norm(f.type1),norm(f.type2)].filter(Boolean),base:f.baseStats||{},ability:f.abilityName||"",text:f.abilityText||"",
      tag:f.gmCatalogFormId?"Pokédex GM":f.systemIntegrated?"Do sistema":"Sua",mine:!f.gmCatalogFormId&&!f.systemIntegrated}));
    return [...ui.off.map(o=>({id:"o:"+o.apiName,api:o.apiName,name:o.displayName,img:o.imageUrl||"",types:o.types.map(norm).filter(Boolean),base:o.baseStats,ability:o.abilityName||"",text:abil.get(o.abilityApiName)||"",abApi:o.abilityApiName,tag:"Oficial"})),...own];
  }
  function draft(){
    const g=id=>$(id)?.value||"",url=g("customMegaImage").trim();let up="";try{up=portablePendingImages.mega||"";}catch(e){}
    return {id:"new",name:g("customMegaName").trim()||"Nova Mega",img:up||(/^(https?:|data:|assets\/)/i.test(url)?url:""),types:[norm(g("customMegaType1")),norm(g("customMegaType2"))].filter((t,i,a)=>t&&a.indexOf(t)===i),
      base:Object.fromEntries(KEYS.map(([k])=>[k,Math.max(1,N(g(IDS[k])))])),ability:g("customMegaAbilityName").trim(),text:g("customMegaAbilityText").trim(),tag:"Prévia"};
  }
  /* antes e depois, já com os pontos investidos (mesma conta do app-core) */
  function sides(){
    const m=M(),p=current;
    if(m.active&&m.snapshot){const s=m.snapshot;
      return {live:true,a:{name:s.name,img:pic({...p,...s,apiData:{...(p.apiData||{}),activeMegaForm:null},gimmicks:null}),types:[norm(s.type1),norm(s.type2)].filter(Boolean),stats:s.stats||{},ability:s.abilityName},
        b:{name:p.name,img:pic(p),types:[norm(p.type1),norm(p.type2)].filter(Boolean),stats:p.stats||{},ability:p.abilityName,text:p.abilityText}};}
    const a={name:p.name,img:pic(p),types:[norm(p.type1),norm(p.type2)].filter(Boolean),stats:p.stats||{},ability:p.abilityName};
    const f=ui.mode==="build"?draft():forms().find(x=>x.id===ui.sel);if(!f)return {a,b:null};
    const stats=Object.fromEntries(KEYS.map(([k])=>[k,N(f.base[k])+Math.max(0,N(p.stats?.[k])-N(p.baseStats?.[k]))]));
    return {a,b:{...f,img:f.img||a.img,stats,ability:f.ability||p.abilityName,text:f.text||(!f.ability?p.abilityText:"")}};
  }

  /* ---------- Desenho ---------- */
  const chips=(ts,old)=>ts.map(t=>`<span class="${old&&!old.includes(t)?"new":""}">${gem(t)}${E(t)}</span>`).join("");
  const helix=()=>`<div class="mg8-helix" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--n:${i}"></i>`).join("")}</div>`;
  function stage(S){
    const {a,b,live}=S,el=$("mg8Stage");
    el.style.setProperty("--a",color(a.types[0]));el.style.setProperty("--b",b?color(b.types[0]):"#6b5b95");
    el.className="mg8-stage"+(live?" live":"")+(b?"":" none");
    el.innerHTML=`<div class="mg8-bg" aria-hidden="true"><i class="sky"></i><i class="aur"></i><i class="scn"></i><i class="rk"></i><i class="rk b"></i><span class="mg8-sparks">${[-30,-19,-8,3,14,25,-24,9,31].map((d,n)=>`<i style="--n:${n};--d:${d}"></i>`).join("")}</span></div>
      <div class="mg8-side"><span class="mg8-mon">${a.img?`<img src="${E(a.img)}" alt="">`:""}</span><b>${E(a.name)}</b><span class="mg8-types">${chips(a.types)}</span></div>
      <div class="mg8-core">${helix()}<span class="mg8-orb"><img src="${E(window.hhMegaStone?.icon||"assets/items/mega-stone.png?v=2")}" alt=""></span><small>${live?"Mega ativa":b?"Mega Evolução":""}</small></div>
      <div class="mg8-side mega">${b?`<span class="mg8-mon">${b.img?`<img src="${E(b.img)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{className:'mg8-q',textContent:'?'}))">`:`<i class="mg8-q">?</i>`}</span><b>${E(b.name)}</b><span class="mg8-types">${chips(b.types,a.types)}</span>`
        :`<span class="mg8-mon"><i class="mg8-q">?</i></span><b>${ui.load?"Procurando formas":"Nenhuma forma ainda"}</b><span class="mg8-types"><small>${ui.load?"Consultando a PokéAPI e o Pokédex GM":"Crie a primeira logo abaixo"}</small></span>`}</div>`;
  }
  function spareStone(){
    try{const H=window.hhMegaStone.holds,L=window.hhItemsUI.owned().filter(e=>H({...current,itemMemory:[...(current.itemMemory||[]),{name:e.name,description:e.description||""}],heldItem:e.name}));
      return L.find(e=>e.apiName&&e.apiName!=="mega-stone")||L[0]||null;}catch(e){return null;}
  }
  function stone(){
    const el=$("mg8Stone"),m=M(),ok=m.active||window.hhMegaStone?.holds?.(current)!==false,held=String(current.heldItem||"").trim(),sp=ok?null:spareStone();
    const rec=ok&&held?window.hhItemsUI?.recordOf?.(current,held):null,src=rec?.apiName&&rec.apiName!=="mega-stone"?window.hhItemsUI.sprite(rec.apiName):window.hhMegaStone?.icon;
    el.className="mg8-stone"+(ok?" on":"");
    el.innerHTML=`<span class="mg8-socket">${ok?`<img src="${E(src)}" alt="" onerror="this.src='${E(window.hhMegaStone?.icon||"")}'">`:""}</span><span><b>${ok?(held?E(held):"Mega liberada"):"Falta a pedra Mega"}</b><small>${m.active?"A pedra está brilhando.":ok?`${E(current.name)} está segurando a pedra.`:sp?`Você tem ${E(sp.name)} na Mochila.${held?` ${E(held)} volta para lá.`:""}`:held?`${E(current.name)} segura ${E(held)}, que não é uma pedra Mega.`:"Segure uma Mega Stone, ou a pedra da espécie."}</small></span>
      ${ok?"":sp?`<button type="button" data-mg="give">Segurar ${E(sp.name)}</button>`:`<button type="button" data-mg="bag">Abrir a Mochila</button>`}`;
    return ok;
  }
  function cards(){
    const F=forms(),act=M().active,el=$("mg8Forms");
    el.innerHTML=F.map(f=>{const d=sum(f.base)-sum(current.baseStats),k=ui.kill===f.id;return `<div class="mg8-card${ui.mode==="view"&&ui.sel===f.id?" on":""}" style="--t:${color(f.types[0])}"><button type="button" class="mg8-sel" data-mg="sel" data-id="${E(f.id)}" aria-pressed="${ui.mode==="view"&&ui.sel===f.id}">
        <span class="mg8-thumb">${f.img||pic(current)?`<img src="${E(f.img||pic(current))}" alt="" loading="lazy">`:"?"}</span><span><b>${E(f.name)}</b><small>${E(f.types.join(" / "))}</small><small>Total ${sum(f.base)}${act?"":` (${d>=0?"+":"−"}${Math.abs(d)})`}</small></span><em>${E(f.tag)}</em></button>
        ${f.mine?`<span class="mg8-tools"><button type="button" data-mg="edit" data-id="${E(f.id)}">Editar</button><button type="button" class="${k?"sure":""}" data-mg="del" data-id="${E(f.id)}">${k?"Excluir mesmo?":"Excluir"}</button></span>`:""}</div>`;}).join("")
      +(ui.load?`<div class="mg8-card wait" aria-hidden="true"></div>`:"")+(act?"":`<button type="button" class="mg8-new${ui.mode==="build"&&!ui.edit?" on":""}" data-mg="new"><i>＋</i><b>Criar forma</b><small>${F.length?"Uma Mega só sua":"Faça a Mega deste Pokémon"}</small></button>`);
    $("megaGimmickStatus").textContent=act?"Volte à forma normal para trocar de Mega.":ui.load?"Procurando Megas oficiais…":ui.err||(!ui.off.length?"Esta espécie não tem Mega oficial na PokéAPI.":"");
  }
  function info(S){
    const {a,b}=S,el=$("mg8Info");if(!b){el.innerHTML="";return;}
    const top=Math.max(200,...KEYS.map(([k])=>Math.max(N(a.stats[k]),N(b.stats[k]))));
    const rows=KEYS.map(([k,l])=>{const x=N(a.stats[k]),y=N(b.stats[k]),d=y-x,lo=Math.min(x,y);return `<div class="mg8-row ${d>0?"up":d<0?"down":""}"><span>${l}</span><div><i style="width:${100*lo/top}%"></i><u style="left:${100*lo/top}%;width:${100*Math.abs(d)/top}%"></u></div><b>${x===y?y:`${x} <i>→</i> ${y}`}</b><em>${d?`${d>0?"+":"−"}${Math.abs(d)}`:"="}</em></div>`;}).join("");
    const T0=sum(a.stats),T1=sum(b.stats);let ty="";
    try{const D=window.hhTypes.defense,A=S.live?D({...current,type1:a.types[0]||"",type2:a.types[1]||"",abilityName:M().snapshot?.abilityName||"",abilityText:M().snapshot?.abilityText||""}):D(current),
        B=D({...current,type1:b.types[0]||"",type2:b.types[1]||"",abilityName:b.ability||"",abilityText:b.text||""}),K=Object.keys(A),get=f=>K.filter(f);
      const L=[["bad","Fica fraco a",get(t=>B[t].v>=2&&A[t].v<2)],["good","Deixa de ser fraco a",get(t=>A[t].v>=2&&B[t].v<2)],["good","Passa a resistir a",get(t=>B[t].v>0&&B[t].v<1&&A[t].v>=1&&A[t].v<2)],["bad","Perde a resistência a",get(t=>A[t].v<1&&B[t].v===1)],["good","Fica imune a",get(t=>B[t].v===0&&A[t].v!==0)]].filter(x=>x[2].length);
      ty=`<section class="mg8-box"><h3>Tipos</h3>${L.length?L.map(([c,l,x])=>`<p class="mg8-ty ${c}"><b>${l}</b><span>${x.map(t=>`<span>${gem(t)}${t}</span>`).join("")}</span></p>`).join(""):"<p>As fraquezas e resistências continuam iguais.</p>"}</section>`;}catch(e){}
    el.innerHTML=`<section class="mg8-box stats"><h3>Atributos <em class="${T1>=T0?"up":"down"}">${T1===T0?"mesmo total":`${T1>T0?"+":"−"}${Math.abs(T1-T0)} no total`}</em></h3>${rows}<small>Já com os pontos que você investiu.</small></section>
      <div>${ty}<section class="mg8-box"><h3>Ability</h3><p class="mg8-ab">${a.ability&&a.ability!==b.ability?`<s>${E(a.ability)}</s> <i>→</i> `:""}<b>${E(b.ability||"Nenhuma")}</b></p>${b.text?`<p>${E(b.text)}</p>`:b.abApi?"<p>Carregando a descrição…</p>":""}</section></div>`;
  }
  function paint(){
    if(!current)return;const m=M();
    if(m.active)ui.mode="view";
    const F=forms();if(ui.mode==="view"&&!F.some(f=>f.id===ui.sel))ui.sel=F[0]?.id||null;
    const f=document.activeElement,q=root.contains(f)&&f.dataset.mg?`[data-mg="${f.dataset.mg}"]${f.dataset.id?`[data-id="${CSS.escape(f.dataset.id)}"]`:""}`:"";
    const S=sides(),ok=stone();stage(S);cards();info(S);
    const go=$("evolveMegaBtn"),bk=$("revertMegaBtn");go.hidden=!!m.active;bk.hidden=!m.active;bk.disabled=!m.active;
    go.disabled=!ok||ui.mode==="build"||!S.b||!!current.gimmicks?.tera?.active;
    go.title=current.gimmicks?.tera?.active?"Desfaça a Terastalização primeiro":ui.mode==="build"?"Salve a forma primeiro":"";
    root.querySelector(".mg8-pick").hidden=!!m.active||ui.mode==="build";
    artBtn.hidden=!activeOwn();root.classList.toggle("building",ui.mode==="build");
    root.classList.toggle("ready",!go.disabled||!!m.active);
    $("mg8Build").hidden=ui.mode!=="build";$("mg8BuildTitle").textContent=ui.edit?"Editar forma Mega":"Nova forma Mega";$("saveCustomMegaBtn").textContent=ui.edit?"Salvar mudanças":"Salvar forma";
    if(q)root.querySelector(q)?.focus({preventScroll:true});
    const s=F.find(x=>x.id===ui.sel);
    if(s?.abApi&&!abil.has(s.abApi)){abil.set(s.abApi,"");Promise.resolve(fetchAbilityDescription(s.abApi)).then(t=>{abil.set(s.abApi,String(t||"Sem descrição na PokéAPI."));if(modal.classList.contains("open"))info(sides());}).catch(()=>abil.set(s.abApi,"Não consegui carregar a descrição agora."));}
  }
  /* a forma nova surge num clarão */
  function pop(){
    if(calm())return;const e=root.querySelector(".mg8-side.mega .mg8-mon"),o=root.querySelector(".mg8-orb");
    e?.animate([{filter:"brightness(6) saturate(0)",transform:"scale(.72)"},{filter:"brightness(2.4)",transform:"scale(1.1)",offset:.45},{filter:"none",transform:"none"}],{duration:480,easing:"ease-out"});
    o?.animate([{transform:"scale(1)"},{transform:"scale(1.35) rotate(180deg)"},{transform:"scale(1) rotate(360deg)"}],{duration:520,easing:"ease-out"});
  }
  async function load(force){
    const job=++ui.job,pid=current?.id;ui.off=[];ui.err="";
    if(M().active){ui.load=false;paint();return;}
    if(force)try{MEGA_OPTIONS_CACHE.delete(normalizeSpeciesKey(current.apiData?.speciesName||current.apiData?.pokemonName||""));}catch(e){}
    ui.load=true;paint();let off=[],err="";
    try{off=await getMegaOptions()||[];}catch(e){err=/fetch|network|variedades/i.test(e?.message||"")?"Não consegui falar com a PokéAPI. Tente buscar de novo.":"Megas oficiais só existem para Pokémon carregados da PokéAPI. Aqui você pode criar a sua.";}
    if(job!==ui.job||current?.id!==pid)return;
    ui.off=off;ui.err=err;ui.load=false;if(!ui.sel||!forms().some(f=>f.id===ui.sel))ui.sel=null;paint();if(off.length)pop();
  }

  /* ---------- Criador ---------- */
  function syncNums(){root.querySelectorAll(".mg8-num input[type=range]").forEach(r=>{r.value=$(r.dataset.for).value;});
    const d=draft(),t=sum(d.base),n=t-sum(current.baseStats);$("mg8Bst").innerHTML=`Total <b>${t}</b>, ${n===0?"igual à forma atual":`${Math.abs(n)} ${n>0?"a mais":"a menos"} que a forma atual`}. Megas oficiais ganham 100.`;}
  function live(){syncNums();const S=sides();stage(S);info(S);}
  function openBuild(f){
    ui.mode="build";ui.edit=f?.raw.id||null;ui.kill=null;
    fillCustomMegaFromCurrent();
    if(f){const r=f.raw;$("customMegaName").value=r.name||"";$("customMegaType1").value=norm(r.type1)||"Normal";$("customMegaType2").value=norm(r.type2)||"";
      const data=/^data:/i.test(r.imageUrl||"");try{portablePendingImages.mega=data?r.imageUrl:"";}catch(e){}$("customMegaImage").value=data?"[imagem já salva nesta forma]":(r.imageUrl||"");$("megaPortableImageNote").textContent=data?"✓ Arte salva nesta forma.":"Envie uma imagem para ela ir junto no JSON.";
      KEYS.forEach(([k])=>$(IDS[k]).value=N(r.baseStats?.[k])||1);$("customMegaAbilityName").value=r.abilityName||"";$("customMegaAbilityText").value=r.abilityText||"";}
    paint();syncNums();$("mg8Build").scrollIntoView({block:"start",behavior:calm()?"auto":"smooth"});$("customMegaName").focus({preventScroll:true});
  }
  /* grava direto na forma: editar troca só ela, sem criar outra no caminho */
  function save(){
    const m=M(),d=draft(),name=$("customMegaName").value.trim();if(!name){showToast("Dê um nome para a Mega.");$("customMegaName").focus();return;}
    const L=m.customForms=m.customForms||[],old=ui.edit?L.find(x=>x.id===ui.edit):null;
    const data={name,imageUrl:d.img,type1:d.types[0]||"Normal",type2:d.types[1]||"",baseStats:d.base,abilityName:d.ability,abilityText:d.text};
    const f=old?Object.assign(old,data):{id:uid(),...data,createdAt:new Date().toISOString()};if(!old)L.push(f);
    try{portablePendingImages.mega="";}catch(e){}
    ui.mode="view";ui.edit=null;ui.sel="c:"+f.id;saveState();showToast(old?`${f.name} atualizada.`:`${f.name} salva.`);
    paint();pop();sfx("level");root.closest(".modal")?.querySelector(".modal-body")?.scrollTo({top:0,behavior:calm()?"auto":"smooth"});modal.querySelector(".modal")?.scrollTo({top:0});
  }
  /* Mega ligada: dá para trocar só a imagem, sem voltar ao normal */
  const artBtn=document.createElement("button"),artIn=document.createElement("input");
  artBtn.type="button";artBtn.className="mg8-artbtn";artBtn.textContent="Trocar a imagem desta Mega";artIn.type="file";artIn.accept="image/png,image/jpeg,image/webp,image/gif,image/avif";artIn.hidden=true;artIn.id="mg8ArtInput";
  root.querySelector(".mg8-act").after(artBtn,artIn);
  const activeOwn=()=>{const m=M(),f=m.active&&(m.customForms||[]).find(x=>m.formName==="custom:"+x.id);return f&&!f.gmCatalogFormId&&!f.systemIntegrated?f:null;};
  artBtn.onclick=()=>artIn.click();
  artIn.addEventListener("change",async()=>{const file=artIn.files?.[0],p=current;artIn.value="";if(!file||!activeOwn())return;
    try{p.imageUrl=await portableReadImageFile(file);keepMegaArt(p);renderAll();saveState();if(current===p)paint();pop();showToast("Imagem da Mega trocada.");}catch(e){showToast(e.message||"Não consegui abrir essa imagem.");}});
  // o campo de link mostra um aviso quando a arte é arquivo: ao tocar, seleciona tudo para colar por cima
  $("customMegaImage").addEventListener("focus",e=>{if(/^\[/.test(e.target.value))e.target.select();});
  $("customMegaImage").addEventListener("input",e=>{const v=e.target.value.replace(/^\[[^\]]*\]?\s*/,"");if(v!==e.target.value)e.target.value=v;},true);
  // o cenário acompanha o mouse em profundidade
  $("mg8Stage").addEventListener("pointermove",e=>{if(e.pointerType==="touch"||calm())return;const s=$("mg8Stage"),r=s.getBoundingClientRect();s.style.setProperty("--mx",(((e.clientX-r.left)/r.width-.5)*2).toFixed(2));});
  $("mg8Stage").addEventListener("pointerleave",()=>$("mg8Stage").style.setProperty("--mx",0));
  root.addEventListener("input",e=>{
    if(!e.target.closest("#mg8Build"))return;
    if(e.target.type==="range")$(e.target.dataset.for).value=e.target.value;
    live();
  });
  root.addEventListener("change",e=>{
    // Ability conhecida: puxa a descrição dela, em vez de deixar a da antiga
    if(e.target.id==="customMegaAbilityName"){const n=e.target.value.trim();let t="";try{t=findCustomAbility(n)?.description||"";}catch(x){}if(t){$("customMegaAbilityText").value=t;live();}}
    if(e.target.id==="megaPortableImageInput")[150,700,1800].forEach(t=>setTimeout(()=>ui.mode==="build"&&live(),t));});
  root.addEventListener("click",e=>{
    const b=e.target.closest("[data-mg]");if(!b){if(ui.kill){ui.kill=null;cards();}return;}
    const a=b.dataset.mg,id=b.dataset.id;if(a!=="del")ui.kill=null;
    if(a==="sel"){if(M().active)return;const was=ui.sel;ui.mode="view";ui.edit=null;ui.sel=id;paint();sfx("select");if(was!==id)pop();}
    else if(a==="new"){sfx("page");openBuild(null);}
    else if(a==="edit"){sfx("page");openBuild(forms().find(f=>f.id===id));}
    else if(a==="del"){const m=M(),x=id.slice(2);if(m.active&&m.formName==="custom:"+x){showToast("Volte à forma normal antes de excluir esta Mega.");return;}
      if(ui.kill!==id){ui.kill=id;cards();root.querySelector(`[data-mg=del][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true});return;}
      ui.kill=null;const f=m.customForms.find(y=>y.id===x);m.customForms=m.customForms.filter(y=>y.id!==x);if(ui.edit===x){ui.mode="view";ui.edit=null;}saveState();showToast(`${f?.name||"Forma"} excluída.`);sfx("cancel");paint();}
    else if(a==="give"){const s=spareStone();if(!s)return;window.hhItemsUI.giveTo(current,s);paint();sfx("coin");
      if(!calm())root.querySelector(".mg8-socket img")?.animate([{transform:"translateY(-60px) rotate(-180deg) scale(1.6)",opacity:0},{transform:"translateY(4px) scale(.9)",opacity:1,offset:.7},{transform:"none"}],{duration:480,easing:"ease-in"});}
    else if(a==="bag"){modal.classList.remove("open");window.hhItemsUI?.open?.("bag");}
  });
  $("mg8Cancel").onclick=()=>{ui.mode="view";ui.edit=null;paint();sfx("cancel");};
  $("saveCustomMegaBtn").onclick=save;
  $("fillCustomMegaFromCurrentBtn").onclick=()=>{const n=$("customMegaName").value;fillCustomMegaFromCurrent();if(ui.edit)$("customMegaName").value=n;live();sfx("select");};
  $("refreshMegaOptionsBtn").onclick=()=>{sfx("select");load(true);};

  function evolve(){
    const f=forms().find(x=>x.id===ui.sel);if(!f)return;
    f.api?window.activateMegaEvolution(f.api):window.activateCustomMegaEvolution(f.raw.id);
  }
  const hold=()=>window.hhGimmicks?.holdButton?.("evolveMegaBtn",evolve,"Mega Evoluir");
  if(window.hhGimmicks?.holdButton)hold();else $("evolveMegaBtn").onclick=evolve;
  $("revertMegaBtn").onclick=()=>{window.revertMegaEvolution();sfx("cancel");ui.sel=null;load(false);};

  /* abrir: a busca é feita aqui; Megas do Pokédex GM chegam depois e redesenham a lista */
  new MutationObserver(()=>{
    const on=modal.classList.contains("open");if(on===ui.open)return;ui.open=on;if(!on)return;
    if(ui.pid!==current?.id){ui.pid=current?.id;ui.sel=null;}
    ui.mode="view";ui.edit=null;ui.kill=null;load(false);
  }).observe(modal,{attributes:true,attributeFilter:["class"]});
  const r0=window.renderCustomMegaOptions;
  if(typeof r0==="function")window.renderCustomMegaOptions=function(){const r=r0.apply(this,arguments);if(modal.classList.contains("open")&&ui.open&&ui.mode==="view")paint();return r;};
})();
