/* ============================================================
   V7 — Vida do Pokémon: Amizade, Diário e Creche/Ovos
   • Amizade: a Felicidade sobe ao subir de nível, andar e vencer na
     exploração e cai ao desmaiar. Com 200+ o Pokémon aguenta um golpe
     fatal com 1 HP (1× por batalha, na Arena); 220+ libera as
     evoluções por amizade (o card de Evolução já confere).
   • Diário: cada Pokémon tem marcas/cicatrizes, histórias e momentos.
     A ficha registra sozinha captura, níveis redondos, evolução e laços.
   • Creche: dois Pokémon do PC que combinam (mesmo grupo de ovo ou
     Ditto) deixam um ovo depois de alguns passos na exploração; o ovo
     choca andando e o filhote vai para o PC.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const uid=()=>Math.random().toString(36).slice(2,11);
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||(state.trainer={});}};
  const mons=()=>state.pokemon||[];
  const byId=id=>mons().find(p=>p.id===id);
  const cur=()=>{try{return current;}catch(e){return null;}};
  const img=p=>{try{return (typeof displayPokemonImage==="function"?displayPokemonImage(p):"")||p.imageUrl||"";}catch(e){return p?.imageUrl||"";}};
  const pretty=s=>String(s||"").split("-").map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
  const fmtDate=t=>new Date(t).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
  const save=()=>{try{saveState();}catch(e){}};

  /* ---------------- Amizade ---------------- */
  const BOND=[{min:200,label:"Laço forte",perk:"Aguenta um golpe fatal com 1 HP (1× por batalha)"},{min:220,label:"Amizade de verdade",perk:"Libera evoluções por amizade"},{min:255,label:"Melhores amigos",perk:"Felicidade no máximo"}];
  function addHappy(p,n,why){
    if(!p||!n)return 0;
    const b=clamp(Number(p.happiness||0),0,255),a=clamp(b+n,0,255);
    p.happiness=a;
    for(const t of BOND)if(b<t.min&&a>=t.min)addEntry(p,{kind:"auto",title:`${t.label}!`,text:`${p.name} chegou a ${t.min} de Felicidade: ${t.perk.toLowerCase()}.`});
    return a-b;
  }
  /* explore chama: a cada passo, após batalha */
  let stepAcc=0;
  /* só anda com ovos, creche e amizade quem explora: dentro de casa, ginásio e Centro não conta,
     e pisar de novo num dos últimos 40 quadrados também não (ir e voltar no mesmo lugar) */
  const pisei=[];
  function passoVale(m,x,y){
    if(!m||m.kind==="in"&&!m.area)return false;const k=m.id+":"+x+","+y,i=pisei.indexOf(k);
    if(i>=0){pisei.splice(i,1);pisei.push(k);return false;}
    pisei.push(k);if(pisei.length>40)pisei.shift();return true;
  }
  /* Bolsa de Ovo (Mochila): cada passo vale por dois e o tempo ruim não atrapalha. Sem ela, chuva, neve e areia esfriam o ovo: meio passo */
  const temBolsa=()=>{try{return (window.hhItemsUI?.ownedQty?.("bolsa-de-ovo")||0)>0;}catch(e){return false;}};
  const passoOvo=(bolsa,wx)=>bolsa?2:/^(rain|snow|sand)$/.test(wx||"")?.5:1;
  function onStep(team,cost,wx){
    stepAcc++;
    if(stepAcc%5===0)team.forEach(p=>addHappy(p,1,"walk"));
    const msgs=[];
    // creche
    const d=daycare();
    if(d.ids.length===2&&d.ok&&!d.egg){d.steps=(d.steps||0)+1;if(d.steps>=25){d.steps=0;d.egg=d.baby;msgs.push({kind:"egg-ready"});}}
    // ovos chocando
    const v=passoOvo(eggs().length&&temBolsa(),wx);for(const e of eggs()){e.steps=(e.steps||0)+v;if(e.steps>=e.need&&!e.hatching){e.hatching=true;msgs.push({kind:"hatch",egg:e});}}
    return msgs;
  }
  function onBattle(team,teamHp,won){
    team.forEach(p=>{const h=teamHp?.[p.id];if(h?.fainted){addHappy(p,-2);}else if(won)addHappy(p,2);});
  }

  /* ---------------- Diário ---------------- */
  const KINDS={moment:{label:"Momento",ico:"⭐"},story:{label:"História",ico:"📖"},scar:{label:"Marca / cicatriz",ico:"🩹"},auto:{label:"Registro",ico:"🗒"}};
  const diary=p=>{if(!Array.isArray(p.diary))p.diary=[];return p.diary;};
  function addEntry(p,{kind="moment",title="",text="",at}={}){
    const d=diary(p);d.push({id:uid(),at:at||Date.now(),kind,title:String(title).slice(0,80),text:String(text).slice(0,1200)});
    if(d.length>120)p.diary=d.slice(-120);
  }
  /* registros automáticos: olha o que mudou entre um save e outro */
  function watch(){
    for(const p of mons()){
      const L=p._life||(p._life={});
      const lv=Number(p.level||1),evo=(p.evolutionHistory||[]).slice(-1)[0];
      if(L.lv==null){ // primeira vez que a ficha vê este Pokémon
        L.lv=lv;L.evoAt=evo?.at||0;
        if(!diary(p).length){const m=String(p.notes||"").match(/Capturado com ([^.\n]+)/);addEntry(p,{kind:"auto",title:m?"Capturado":"Entrou no time",text:m?`Capturado com ${m[1]}.`:`${p.name} começou a jornada com você no Lv. ${lv}.`});}
        continue;
      }
      if(lv>L.lv){
        addHappy(p,3*(lv-L.lv));
        for(let x=L.lv+1;x<=lv;x++)if(x%10===0)addEntry(p,{kind:"auto",title:`Lv. ${x}`,text:`${p.name} chegou ao nível ${x}.`});
      }
      L.lv=lv;
      if(evo&&evo.at>(L.evoAt||0)){L.evoAt=evo.at;addEntry(p,{kind:evo.story?"story":"auto",title:"Evoluiu!",text:`${evo.fromName} evoluiu para ${evo.toName}${evo.story?` pela história, no Lv. ${evo.level}`:""}.`});}
    }
  }
  function hookSave(){
    if(typeof window.saveState!=="function"||window.saveState.__life)return;
    const orig=window.saveState;
    const w=function(...a){try{watch();}catch(e){console.error(e);}return orig.apply(this,a);};
    Object.keys(orig).forEach(k=>{w[k]=orig[k];});w.__life=true;window.saveState=w;try{saveState=w;}catch(e){}
  }

  /* card "Diário" na página 01: faixa larga logo depois da Felicidade (o laço e o diário andam juntos) */
  let card=null;
  const anchor=()=>document.getElementById("generalHappinessStrip")||document.getElementById("evo7Card")||document.querySelector("#sumScreen .sum-hpbox");
  function ensureCard(){
    const ref=anchor();if(!ref)return null;
    if(!card){card=document.createElement("section");card.className="lf7-card";card.id="lf7Diary";card.setAttribute("aria-label","Diário do Pokémon");}
    if(card.previousElementSibling!==ref)ref.insertAdjacentElement("afterend",card);
    card.classList.toggle("wide",ref.id==="generalHappinessStrip");card.classList.toggle("panel",ref.id==="generalHappinessStrip");
    return card;
  }
  function renderCard(){
    const p=cur(),c=ensureCard();if(!p||!c)return;
    const d=diary(p),scars=d.filter(x=>x.kind==="scar"),last=[...d].filter(x=>x.kind!=="scar").sort((a,b)=>b.at-a.at).slice(0,4);
    const h=Number(p.happiness||0),next=BOND.find(b=>h<b.min),cur_=[...BOND].reverse().find(b=>h>=b.min);
    const html=`<div class="lf7-side"><span class="lf7-book" aria-hidden="true"><i></i></span><div><small>HISTÓRIA DO POKÉMON</small><b>Diário</b><em>${d.length} registro${d.length===1?"":"s"}</em></div></div>
      <div class="lf7-main">
        ${scars.length?`<div class="lf7-scars">${scars.map(s=>`<button type="button" data-lf="edit" data-v="${esc(s.id)}" title="${esc(s.text)}">🩹 ${esc(s.title||"Marca")}</button>`).join("")}</div>`:""}
        ${last.length?`<ol class="lf7-tl">${last.map(e=>`<li class="k-${esc(e.kind)}"><button type="button" data-lf="edit" data-v="${esc(e.id)}" title="Clique para editar"><span class="lf7-dot">${KINDS[e.kind]?.ico||"•"}</span><span class="lf7-txt"><time>${fmtDate(e.at)}</time><b>${esc(e.title||KINDS[e.kind]?.label||"")}</b>${e.text?`<em>${esc(e.text)}</em>`:""}</span><span class="lf7-pen" aria-hidden="true">✎</span></button></li>`).join("")}</ol>`
          :`<p class="lf7-empty">Nada escrito ainda. Marque cicatrizes, histórias e momentos importantes.</p>`}
      </div>
      <div class="lf7-foot"><span class="lf7-bond" title="Felicidade ${h}/255">♥ ${h}${cur_?` · ${esc(cur_.label)}`:""}${next?`<small>${esc(next.label)} em ${next.min-h}</small>`:"<small>laço máximo</small>"}</span>
        <button type="button" class="lf7-btn" data-lf="new">✎ Escrever</button><button type="button" class="lf7-btn go" data-lf="open">Abrir diário</button></div>`;
    if(c._html!==html){c._html=html;c.innerHTML=html;}
  }
  /* janela do diário */
  let modal=null,editing=null;
  function openDiary(editId){
    const p=cur();if(!p)return;
    if(!modal){modal=document.createElement("div");modal.className="lf7-modal";document.body.appendChild(modal);
      modal.addEventListener("click",e=>{if(e.target===modal)return closeDiary();const b=e.target.closest("[data-lf]");if(b)act(b.dataset.lf,b.dataset.v);});
      modal.addEventListener("submit",e=>{e.preventDefault();const f=e.target,p2=cur();if(!p2)return;const v=k=>String(f.querySelector(`[name=${k}]`)?.value||"").trim();
        if(!v("title")&&!v("text"))return toast("Escreva alguma coisa.");
        if(editing){const it=diary(p2).find(x=>x.id===editing);if(it){Object.assign(it,{kind:v("kind")||it.kind,title:v("title"),text:v("text")});if(v("date")){const t=new Date(v("date")+"T12:00").getTime();if(!isNaN(t)&&new Date(it.at).toISOString().slice(0,10)!==v("date"))it.at=t;}}editing=null;}
        else addEntry(p2,{kind:v("kind"),title:v("title"),text:v("text"),at:v("date")?new Date(v("date")+"T12:00").getTime():Date.now()});
        save();sfx("select");drawModal();renderCard();});}
    editing=typeof editId==="string"?editId:null;modal.hidden=false;drawModal();
    if(editing){const f=modal.querySelector(".lf7-form");f?.scrollIntoView({block:"nearest"});f?.classList.add("flash");modal.querySelector("[name=text]")?.focus();}
  }
  function closeDiary(){if(modal)modal.hidden=true;editing=null;}
  function drawModal(){
    const p=cur();if(!p||!modal)return;
    const d=[...diary(p)].sort((a,b)=>b.at-a.at),ed=editing?diary(p).find(x=>x.id===editing):null;
    const h=Number(p.happiness||0);
    modal.innerHTML=`<div class="lf7-win" role="dialog" aria-label="Diário de ${esc(p.name)}">
      <header><span class="lf7-face">${img(p)?`<img src="${esc(img(p))}" alt="">`:""}</span><div><b>Diário de ${esc(p.name)}</b><small>Lv. ${Number(p.level||1)} · ♥ ${h}/255</small></div><button type="button" class="lf7-x" data-lf="close" aria-label="Fechar">✕</button></header>
      <section class="lf7-bondbox"><b>Laço</b><ul>${BOND.map(b=>`<li class="${h>=b.min?"on":""}"><i>${h>=b.min?"♥":"♡"}</i><span><b>${b.min}+ · ${b.label}</b><small>${esc(b.perk)}</small></span></li>`).join("")}</ul>
        <p>Ganha Felicidade subindo de nível (+3), andando na exploração (+1 a cada 5 passos), vencendo batalhas na exploração (+2) e descansando com Kit de Acampamento (+5). Desmaiar tira 2.</p></section>
      <form class="lf7-form${ed?" editing":""}">${ed?`<b class="lf7-edlabel">✎ Editando: ${esc(ed.title||KINDS[ed.kind]?.label||"registro")}</b>`:""}<div class="lf7-kinds">${(ed?.kind==="auto"?["auto","moment","story","scar"]:["moment","story","scar"]).map(k=>`<label><input type="radio" name="kind" value="${k}" ${(ed?.kind||"moment")===k?"checked":""}><span>${KINDS[k].ico} ${KINDS[k].label}</span></label>`).join("")}</div>
        <input name="title" maxlength="80" placeholder="Título (ex.: Cicatriz no olho esquerdo, A luta contra o Onix)" value="${esc(ed?.title||"")}">
        <textarea name="text" rows="3" maxlength="1200" placeholder="O que aconteceu?">${esc(ed?.text||"")}</textarea>
        <div class="lf7-row"><label class="lf7-date">Data <input type="date" name="date" value="${new Date(ed?ed.at:Date.now()).toISOString().slice(0,10)}"></label><span></span>${ed?`<button type="button" class="lf7-btn" data-lf="cancel">Cancelar</button>`:""}<button class="lf7-btn go">${ed?"Salvar":"Escrever no diário"}</button></div></form>
      <ol class="lf7-list">${d.map(e=>`<li class="k-${esc(e.kind)}"><i>${KINDS[e.kind]?.ico||"•"}</i><div><b>${esc(e.title||KINDS[e.kind]?.label||"")}</b><time>${fmtDate(e.at)}</time>${e.text?`<p>${esc(e.text)}</p>`:""}</div>
        <span class="lf7-acts"><button type="button" data-lf="edit" data-v="${esc(e.id)}" title="Editar">✎</button><button type="button" data-lf="del" data-v="${esc(e.id)}" title="Apagar">🗑</button></span></li>`).join("")||`<li class="lf7-empty">O diário está em branco.</li>`}</ol></div>`;
  }
  function act(a,v){
    const p=cur();
    if(a==="open")openDiary();
    else if(a==="new"){openDiary();modal?.querySelector("[name=title]")?.focus();}
    else if(a==="edit"&&(!modal||modal.hidden)){openDiary(v);}
    else if(a==="close")closeDiary();
    else if(a==="edit"){editing=v;drawModal();modal.querySelector("[name=title]")?.focus();}
    else if(a==="cancel"){editing=null;drawModal();}
    else if(a==="del"&&p){if(confirm("Apagar este registro do diário?")){p.diary=diary(p).filter(x=>x.id!==v);save();drawModal();renderCard();}}
  }
  document.addEventListener("click",e=>{const b=e.target.closest("#lf7Diary [data-lf]");if(b)act(b.dataset.lf,b.dataset.v);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal&&!modal.hidden)closeDiary();});

  /* ---------------- Creche e ovos ---------------- */
  function daycare(){const t=T();if(!t.daycare||typeof t.daycare!=="object")t.daycare={ids:[],steps:0};const d=t.daycare;d.ids=(d.ids||[]).filter(id=>{const p=byId(id);return p&&(p.storageGroup||"team")!=="team";});if(d.ids.length<2){d.ok=false;d.egg=d.egg&&d.ids.length===2?d.egg:null;}return d;}
  function eggs(){const t=T();if(!Array.isArray(t.eggs))t.eggs=[];return t.eggs;}
  const speciesKey=p=>String(p.apiData?.speciesName||p.apiData?.pokemonName||p.name||"").toLowerCase().trim().replace(/\s+/g,"-");
  const official=p=>!!(p.apiData?.pokemonId||/pok[eé]api/i.test(p.apiData?.source||""));
  const spCache=new Map();
  async function speciesInfo(name){
    if(spCache.has(name))return spCache.get(name);
    const pr=(async()=>{
      let r=await fetch(`https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(name)}`);
      if(!r.ok){const pk=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`).then(x=>x.ok?x.json():null);if(!pk)throw new Error("Espécie não encontrada na PokéAPI.");r=await fetch(pk.species.url);}
      const sp=await r.json();
      let base=sp.name;try{const ch=await fetch(sp.evolution_chain.url).then(x=>x.json());base=ch.chain.species.name;}catch(e){}
      let baseId=0;try{baseId=Number((await fetch(`https://pokeapi.co/api/v2/pokemon-species/${base}`).then(x=>x.json())).id)||0;}catch(e){}
      return {name:sp.name,groups:(sp.egg_groups||[]).map(g=>g.name),hatch:Number(sp.hatch_counter||20),base,baseId};
    })();
    spCache.set(name,pr);pr.catch(()=>spCache.delete(name));return pr;
  }
  async function checkPair(){
    const d=daycare();d.ok=false;d.why="";d.baby="";
    if(d.ids.length<2){save();return;}
    const [a,b]=d.ids.map(byId);
    try{
      if(!official(a)||!official(b)){
        const same=speciesKey(a)===speciesKey(b);
        d.ok=same;d.why=same?"Os dois são da mesma espécie.":"Fakemon só deixam ovo com outro da mesma espécie.";d.baby=same?JSON.stringify({gm:true,name:a.name}):"";d.need=40;
      }else{
        const [A,B]=await Promise.all([speciesInfo(speciesKey(a)),speciesInfo(speciesKey(b))]);
        const no=x=>x.groups.includes("no-eggs");const dA=A.name==="ditto",dB=B.name==="ditto";
        if(no(A)||no(B)){d.why="Um deles não pode ter filhotes.";}
        else if(dA&&dB){d.why="Dois Ditto não deixam ovo.";}
        else if(dA||dB){d.ok=true;const m=dA?B:A;d.baby=m.base;d.need=clamp(m.hatch*2,20,120);d.why="Com o Ditto, qualquer um deixa ovo.";}
        else{const g=A.groups.filter(x=>B.groups.includes(x));if(g.length){d.ok=true;d.baby=A.base;d.need=clamp(A.hatch*2,20,120);d.why=`Mesmo grupo de ovo: ${g.map(pretty).join(", ")}.`;}else d.why="Eles não combinam (grupos de ovo diferentes).";}
      }
    }catch(e){d.why=e.message||"Não consegui consultar a PokéAPI.";}
    save();
  }
  function collectEgg(){
    const d=daycare();if(!d.egg)return;
    if(eggs().length>=6)return toast("Você já carrega 6 ovos.");
    let name=d.egg,gm=false;try{const j=JSON.parse(d.egg);if(j.gm){gm=true;name=j.name;}}catch(e){}
    eggs().push({id:uid(),species:name,gm,need:Number(d.need||40),steps:0,at:Date.now(),from:d.ids.map(id=>byId(id)?.name).filter(Boolean)});
    d.egg=null;save();sfx("level");toast("🥚 Você pegou um ovo! Ele choca enquanto você anda na exploração.");
  }
  /* cria um filhote de Lv. 1 no PC. strict: sem internet não nasce (devolve null) */
  async function birth(species,{gm,official,lucky,strict,note,title,text}={}){
    if(typeof createBlankPokemon!=="function")return null;const back=cur(),app=document.getElementById("app"),open=app?.classList.contains("drawer-open");let p=null;
    const home=()=>{if(back&&mons().includes(back)){current=back;state.currentId=back.id;}if(!open)app?.classList.remove("drawer-open");};
    try{
      createBlankPokemon();p=cur();
      let ok=false;
      if(gm){let sp=null;try{sp=(window.HH_GM_CATALOG_BRIDGE?.getCatalog()||[]).find(s=>String(s.name).toLowerCase()===String(species).toLowerCase());}catch(e){}
        if(sp){await searchPokemonFromApi(sp.id,{});ok=true;}}
      else{try{await searchPokemonFromApi(species,{official:true});ok=true;}catch(e){}}
      if(strict&&(!ok||!p.apiData?.pokemonId&&!p.type1)){state.pokemon=mons().filter(x=>x!==p);home();try{renderAll();}catch(e){}save();return null;}
      if(!ok||!p.name)p.name=pretty(species);
      window.hhPorydex?.pegou(p);p.storageGroup="box";p.level=1;p.happiness=120;if(Math.random()<(lucky?1/32:1/64))p.shiny=true;
      try{syncLevelDependentData(p);}catch(e){}
      p.currentHp=Number(p.maxHp||p.currentHp||1);
      p.notes=[p.notes,note].filter(Boolean).join("\n");
      p._life={lv:1,evoAt:0};
      addEntry(p,{kind:"story",title,text});
      home();try{renderAll();}catch(e){}save();
      return p;
    }catch(e){console.error(e);if(strict&&p)state.pokemon=mons().filter(x=>x!==p);home();return null;}
  }
  async function hatch(egg){
    if(!eggs().includes(egg))return null;const from=egg.from?.length?egg.from.join(" e "):"";
    const p=await birth(egg.species,{gm:egg.gm,lucky:egg.lucky,note:`Nasceu de um ovo${from?` (pais: ${from})`:""}.`,title:"Nasceu!",text:`Saiu do ovo depois de ${Math.floor(egg.steps)} passos${from?`. Pais: ${from}`:""}.`});
    if(!p){egg.hatching=false;return null;}
    T().eggs=eggs().filter(x=>x!==egg);save();return p;
  }
  /* bloco da Creche dentro da Exploração (tela do mapa) */
  function daycareHtml(){
    const d=daycare(),pc=mons().filter(p=>(p.storageGroup||"team")!=="team"),E=eggs();
    const slot=i=>{const p=byId(d.ids[i]);return p?`<div class="lf7-slot"><img src="${esc(img(p))}" alt=""><b>${esc(p.name)}</b><small>Lv. ${Number(p.level||1)}</small><button type="button" class="ex7-mini" data-ex="life" data-v="out:${esc(p.id)}">tirar</button></div>`
      :`<label class="lf7-slot empty"><span>＋</span><select data-life-pick="${i}"><option value="">Deixar um Pokémon do PC…</option>${pc.filter(p=>!d.ids.includes(p.id)).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · Lv. ${Number(p.level||1)}</option>`).join("")}</select></label>`;};
    return `<section class="lf7-day"><h3>🥚 Creche e ovos</h3>
      <div class="lf7-pair">${slot(0)}<i>${d.ok?"♥":"·"}</i>${slot(1)}</div>
      <p class="lf7-why ${d.ok?"ok":""}">${d.ids.length<2?"Deixe dois Pokémon do PC. Se combinarem, aparece um ovo depois de alguns passos na exploração. Dentro de prédios e andando em círculos não conta.":esc(d.why||"Conferindo…")}${d.ok&&!d.egg?` · ${d.steps||0}/25 passos`:""}</p>
      ${d.egg?`<button type="button" class="ex7-btn primary" data-ex="life" data-v="egg">🥚 Pegar o ovo</button>`:""}
      ${E.length?`<ul class="lf7-eggs">${E.map(e=>`<li><span class="lf7-egg" style="--p:${Math.round(100*Math.min(1,e.steps/e.need))}%"></span><span><b>Ovo${e.from?.length?` de ${esc(e.from[0])}`:""}</b><small>${e.steps>=e.need*.8?"Está se mexendo!":e.steps>=e.need*.4?"Faz barulhinhos às vezes.":"Ainda vai demorar."} ${Math.floor(e.steps)}/${e.need} passos</small></span></li>`).join("")}</ul><p class="lf7-why">${temBolsa()?"Bolsa de Ovo: cada passo vale por dois, em qualquer clima.":"Na chuva, na neve e na areia o ovo esfria: cada passo vale metade. A Bolsa de Ovo resolve."}</p>`:""}
    </section>`;
  }
  async function handle(v){
    if(v==="egg"){collectEgg();return;}
    if(v.startsWith("out:")){const d=daycare();d.ids=d.ids.filter(x=>x!==v.slice(4));d.ok=false;d.egg=null;d.steps=0;save();return;}
    if(v.startsWith("in:")){const [,i,id]=v.split(":");const d=daycare();if(!id)return;d.ids=d.ids.filter(x=>x!==id);d.ids[Number(i)]=id;d.ids=d.ids.filter(Boolean).slice(0,2);d.steps=0;d.egg=null;save();await checkPair();}
  }

  /* ---------------- ligar ---------------- */
  function boot(){hookSave();try{watch();}catch(e){}renderCard();}
  ["hh:render","hh:pokemonchange"].forEach(ev=>document.addEventListener(ev,()=>{try{renderCard();}catch(e){}}));
  window.hhLife={addHappy,addEntry,onStep,passoVale,passoOvo,temBolsa,onBattle,daycareHtml,handle,hatch,birth,eggs,daycare,checkPair,BOND,openDiary};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,500));else setTimeout(boot,500);
})();
