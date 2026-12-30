/* ============================================================
   V8 — Modelos e personalização do Trainer Card
   • 8 modelos para a frente: Clássico, Passaporte, Pôster, Liga,
     Colecionável, Hall da Fama, Pokédex e Portátil.
   • Paletas, texturas, acabamento, enquadramento da foto, moldura
     da equipe, parceiro, título, frase e o que aparece no cartão.
   • Até 3 visuais salvos. Tudo fica em trainer.cardAppearance;
     sem nada salvo, o cartão é o mesmo de sempre.
   ============================================================ */
(function(){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const HEX=/^#[0-9a-f]{6}$/i;
  const DEF={front:"#4aa078",back:"#4a70b8",border:"#181a24"};

  /* Miniaturas: esquema de cada modelo (f = cor do cartão, p = papel, k = tinta) */
  const R=(x,y,w,h,c,r=1,o="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${o}/>`;
  const dots=(x,y,n,g,c,r=2.6)=>Array.from({length:n},(_,i)=>`<circle cx="${x+i*g}" cy="${y}" r="${r}" class="${c}"/>`).join("");
  const LAYOUTS={
    classico:{label:"Clássico",desc:"O cartão dos jogos",svg:R(0,0,64,44,"f",4)+R(4,4,56,5,"p")+R(4,11,40,14,"p")+R(46,11,14,14,"k")+dots(9,31,6,9.2,"p",3.4)+R(4,37,56,4,"g")},
    passaporte:{label:"Passaporte",desc:"Documento com carimbos",svg:R(0,0,64,44,"p",4)+R(0,0,64,8,"f",4)+R(5,12,15,19,"k")+R(24,13,30,2.5,"l")+R(24,19,22,2.5,"l")+R(24,25,26,2.5,"l")+`<circle cx="52" cy="25" r="6" class="s"/>`+R(5,35,54,2,"k")+R(5,39,54,2,"k")},
    poster:{label:"Pôster",desc:"Foto grande e nome gigante",svg:R(0,0,64,44,"f",4)+R(34,2,28,40,"k",3)+R(5,18,34,7,"p")+R(5,28,20,3,"p")+dots(8,37,6,6,"p",2.2)},
    liga:{label:"Liga",desc:"Transmissão de torneio",svg:R(0,0,64,44,"d",4)+`<path d="M0 4Q0 0 4 0H30L18 44H4Q0 44 0 40Z" class="f"/>`+R(33,4,26,6,"p")+[0,1,2].map(r=>[0,1].map(c=>`<path d="M${33-r*2.6+c*14} ${14+r*9}h12l-1.8 7h-12z" class="${c?"g":"f"}"/>`).join("")).join("")},
    colecionavel:{label:"Colecionável",desc:"Carta em pé com moldura",svg:R(16,0,32,44,"g",4)+R(18.5,2.5,27,39,"f",2)+R(21,5,22,3,"p")+R(21,10,22,15,"k")+R(21,27,22,7,"p")+dots(23.5,38,6,3.4,"p",1.4)},
    hall:{label:"Hall da Fama",desc:"Palco, holofotes e pódio",svg:R(0,0,64,44,"d",4)+`<path d="M10 0L24 40H40L54 0Z" class="lt"/>`+R(25,7,14,22,"g",7)+R(27,9,10,18,"k",5)+[4,11,18].map((x,i)=>R(x,30-i*4,6,14+i*4,"f")).join("")+[54,47,40].map((x,i)=>R(x,30-i*4,6,14+i*4,"f")).join("")+R(18,34,28,6,"g")},
    pokedex:{label:"Pokédex",desc:"Registro no aparelho",svg:R(0,0,64,44,"r",4)+`<circle cx="8" cy="7" r="4.5" class="p"/><circle cx="8" cy="7" r="3.2" class="bl"/>`+dots(17,5,3,5,"g",1.5)+R(31,12,2,32,"k",0)+R(4,14,24,18,"p",2)+R(6.5,16.5,19,13,"k",1)+R(4,36,7,4,"k")+R(14,35,13,6,"lc")+R(36,5,24,18,"k",2)+R(39,8,14,2,"lc")+R(39,12,18,1.5,"l")+R(39,16,16,1.5,"l")+[0,1,2].map(c=>R(36+c*8.3,26,7,5,"bl")+R(36+c*8.3,33,7,5,"bl")).join("")},
    portatil:{label:"Portátil",desc:"Tela de 4 tons",svg:R(8,0,48,44,"d",4)+R(12,4,40,32,"f",1)+R(15,7,12,13,"k")+R(30,7,19,3,"k")+R(30,12,14,2,"k")+R(30,16,16,2,"k")+dots(18,28,5,7,"k",2.5)+R(12,39,14,2,"l")}
  };
  const PALETTES=[
    ["Esmeralda","#4aa078","#4a70b8","#181a24"],["Rubi","#d8434e","#8a2f4a","#3a0d18"],["Safira","#3f7fd8","#2c4a92","#101c3c"],["Âmbar","#eaa32c","#b5652a","#46250c"],
    ["Ametista","#8a5cd0","#5a3f9e","#22143e"],["Cerejeira","#ee8fb0","#b0648f","#5a2440"],["Geleira","#7fcbe4","#4e8fb4","#1d3d54"],["Meia-noite","#33406b","#232c50","#0c1022"],
    ["Vulcão","#c4502a","#5a2c2a","#24100c"],["Folha","#8bbf3f","#4f8a3c","#1f3614"],["Areia","#d6b878","#a98a58","#4e3c20"],["Titânio","#8b98a8","#5f6b7c","#232a34"]
  ];
  const PATTERNS={listras:"Listras",quadriculado:"Quadriculado",liso:"Liso",bolinhas:"Bolinhas",hexagonos:"Hexágonos",raios:"Raios de sol",ondas:"Ondas",losangos:"Losangos",estrelas:"Estrelas",circuito:"Circuito"};
  const FINISHES={brilho:"Brilho",fosco:"Fosco",holo:"Holográfico",ouro:"Folha de ouro",purpurina:"Purpurina"};
  const FRAMES={circulo:"Círculo",quadrado:"Quadrado",esfera:"Esfera",solto:"Sem moldura"};
  const HIDE={player:"Jogador",region:"Origem",age:"Idade",money:"Dinheiro",count:"Total de Pokémon",party:"Equipe",stats:"Números",badges:"Insígnias",stars:"Estrelas"};
  const TYPE={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const pick=(o,v,d)=>Object.hasOwn(o,v)?v:d;
  const num=(v,lo,hi,d)=>{const n=Number(v);return v===""||v==null||!Number.isFinite(n)?d:Math.max(lo,Math.min(hi,n));};

  /* Lê o que está salvo e devolve sempre valores válidos */
  function read(a){
    a=a&&typeof a==="object"?a:{};
    const c=k=>HEX.test(a[k]||"")?a[k]:null;
    return {front:c("front"),back:c("back"),border:c("border"),layout:pick(LAYOUTS,a.layout==="jornal"?"pokedex":a.layout,"classico"),pattern:pick(PATTERNS,a.pattern,"listras"),finish:pick(FINISHES,a.finish,"brilho"),
      frame:pick(FRAMES,a.frame,"circulo"),names:!!a.names,partner:String(a.partner||""),title:String(a.title||"").slice(0,40),phrase:String(a.phrase||"").slice(0,140),
      px:num(a.px,0,100,50),py:num(a.py,0,100,50),pz:num(a.pz,100,250,100),hide:a.hide&&typeof a.hide==="object"?a.hide:{}};
  }
  function light(hex){const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];}
  function apply(card,raw){
    const a=read(raw);
    ["front","back","border"].forEach(k=>a[k]?card.style.setProperty(`--tc-${k}`,a[k]):card.style.removeProperty(`--tc-${k}`));
    const on=light(a.front||DEF.front)>.4;
    card.style.setProperty("--tc-on",on?"#16181f":"#ffffff");
    card.style.setProperty("--px",a.px+"%");card.style.setProperty("--py",a.py+"%");card.style.setProperty("--pz",a.pz/100);
    Object.assign(card.dataset,{layout:a.layout,pattern:a.pattern,finish:a.finish,frame:a.frame});
  }

  /* ---------- Peças usadas por todos os modelos ---------- */
  function parts(t,x){
    const a=read(t.cardAppearance),show=k=>!a.hide[k],party=x.team,earned=(t.badges||[]).filter(b=>b.earned).length;
    const name=String(t.name||"").trim()||"—",src=p=>x.img(p),dex=t.dex||{};
    const photoImg=t.photo?`<img src="${esc(t.photo)}" alt="" draggable="false">`:`<span class="tc-photo-empty">${esc(String(t.name||"TR").slice(0,2).toUpperCase())}</span>`;
    const pt=a.partner?party.find(p=>String(p.id)===a.partner):null,ps=pt&&src(pt);
    const partner=ps?`<img class="tcl-partner" src="${esc(ps)}" alt="Parceiro: ${esc(pt.name)}" title="Parceiro: ${esc(pt.name)}" draggable="false">`:"";
    const mon=(p,extra="")=>{
      if(!p)return `<span class="tcl-slot empty"><span class="tc-ball" aria-hidden="true"></span></span>`;
      const s=src(p);
      return `<span class="tcl-slot" style="--ty:${TYPE[p.type1]||"#9aa0ae"}"><span class="tc-mon" title="${esc(p.name)} • Lv. ${Number(p.level||1)}">${s?`<img src="${esc(s)}" alt="${esc(p.name)}" loading="lazy" draggable="false">`:"◓"}</span>${a.names||extra?`<span class="tcl-mname"><b>${esc(p.name)}</b><small>Lv. ${Number(p.level||1)}</small></span>`:""}</span>`;
    };
    const slots=(force)=>Array.from({length:6},(_,i)=>mon(party[i],force));
    const fields=[["player","JOGADOR",esc(t.player||"—")],["region","ORIGEM",esc(t.region||"—")],["age","IDADE",esc(t.age||"—")],["money","DINHEIRO",`₽ ${Number(t.money||0).toLocaleString("pt-BR")}`],["count","POKÉMON",String(x.count??state.pokemon.length)]].filter(f=>show(f[0]));
    const size=v=>typeof v==="number"?v:Object.keys(v||{}).length,seen=dex.v?dex.v.length:size(dex.seen),caught=dex.c?dex.c.length:size(dex.caught);
    const nums=[["POKÉDEX",caught,"/"+seen],["INSÍGNIAS",earned,"/"+Math.max(8,(t.badges||[]).length)],["RECORDE",Number(x.best??state.arenaSurvivalBest??0)," andares"],["EQUIPE",party.length,"/6"]];
    const badges=[...(t.badges||[])].sort((p,q)=>(q.earned?1:0)-(p.earned?1:0)).slice(0,8);
    return {t,a,show,name,earned,count:x.count??state.pokemon.length,party,partner,slots,fields,nums,photoImg,idno:x.id,n:x.stars,region:String(t.region||"").trim(),
      photo:`<div class="tc-photo">${photoImg}</div>`,
      stars:show("stars")?`<span class="tc-stars" aria-label="${x.stars} estrelas">${"★".repeat(x.stars)}<i>${"★".repeat(5-x.stars)}</i></span>`:"",
      title:a.title?`<span class="tcl-title">${esc(a.title)}</span>`:"",phrase:a.phrase?`<p class="tcl-phrase">“${esc(a.phrase)}”</p>`:"",
      dl:(withName)=>`<dl class="tc-lines">${withName?`<dt>NOME</dt><dd>${esc(name)}</dd>`:""}${fields.map(([k,l,v])=>`<dt>${l}</dt><dd${k==="money"?' class="tc-money"':""}>${v}</dd>`).join("")}</dl>`,
      partyRow:(force)=>show("party")?`<div class="tc-party">${slots(force).join("")}</div>`:"",
      stats:show("stats")?`<div class="tc-stats">${nums.map(([k,v,s])=>`<span><small>${k}</small><b>${v}<small>${s}</small></b></span>`).join("")}</div>`:"",
      badges:show("badges")?`<div class="tc-badgecase"><small>ESTOJO DE INSÍGNIAS</small><div>${badges.map(b=>`<span class="tc-badge${b.earned?" earned":""}" style="--b:${TYPE[b.type]||"#c0c4d0"}" title="${esc(b.name)}${b.type?` • ${esc(b.type)}`:""}${b.earned?" • conquistada":" • não conquistada"}"></span>`).join("")}</div></div>`:"",
      hint:`<footer class="tc-hint">Clique no cartão para ver o verso ▶</footer>`};
  }
  const mrz=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g,"<");
  const VIEW={
    classico:p=>`<header class="tc-head"><b>TRAINER CARD</b>${p.stars}<span class="tc-idno">IDNo. ${p.idno}</span></header>
      ${p.title||p.phrase?`<div class="tcl-banner">${p.title}${p.phrase}</div>`:""}
      <div class="tc-body">${p.dl(true)}<div class="tcl-pw">${p.photo}${p.partner}</div></div>${p.partyRow()}${p.stats}${p.badges}${p.hint}`,
    passaporte:p=>`<header class="tcl-ph"><span class="tcl-crest" aria-hidden="true"></span><div><small>${esc(p.region||"Região")}</small><b>PASSAPORTE DE TREINADOR</b></div>${p.stars}</header>
      <div class="tcl-pb"><div class="tcl-pw">${p.photo}${p.partner}</div>
        <div class="tcl-pf"><div class="tcl-pname"><small>NOME</small><b>${esc(p.name)}</b>${p.title}</div>${p.dl(false)}${p.phrase}<div class="tcl-sign"><i>${esc(p.name)}</i><small>ASSINATURA DO PORTADOR</small></div></div>
        ${p.earned?`<span class="tcl-stamp" aria-hidden="true"><b>${p.earned}</b><small>${p.earned===1?"INSÍGNIA":"INSÍGNIAS"}</small></span>`:""}</div>
      ${p.show("party")?`<h5 class="tcl-h">COMPANHEIROS DE VIAGEM</h5>${p.partyRow(true)}`:""}${p.stats}${p.badges}
      <div class="tcl-mrz" aria-hidden="true"><span>${esc((`P<TRN${mrz(p.name)}<<${mrz(p.region)}`).padEnd(44,"<").slice(0,44))}</span><span>${esc((`${p.idno}<${p.earned}INS${p.count}PKM`).padEnd(44,"<").slice(0,44))}</span></div>${p.hint}`,
    poster:p=>`<div class="tcl-bg" aria-hidden="true">${p.t.photo?p.photoImg:""}</div><div class="tcl-hero">${p.photo}</div>
      <div class="tcl-pt"><header>${p.stars}<span class="tc-idno">IDNo. ${p.idno}</span></header>
        <div class="tcl-big">${p.title}<h3>${esc(p.name)}</h3>${p.phrase}<ul class="tcl-chips">${p.fields.map(([k,l,v])=>`<li><small>${l}</small><b${k==="money"?' class="tc-money"':""}>${v}</b></li>`).join("")}</ul></div>
        ${p.partner}</div>${p.partyRow()}${p.stats}${p.badges}${p.hint}`,
    liga:p=>`<div class="tcl-lg"><div class="tcl-lp">${p.photo}${p.partner}<span class="tcl-tick">IDNo. ${p.idno}</span></div>
        <div class="tcl-lr"><header>${p.title||'<span class="tcl-title">Treinador</span>'}<h3>${esc(p.name)}</h3>${p.stars}</header>${p.phrase}
          <ul class="tcl-chips">${p.fields.map(([k,l,v])=>`<li><small>${l}</small><b${k==="money"?' class="tc-money"':""}>${v}</b></li>`).join("")}</ul>
          ${p.show("party")?`<div class="tc-party tcl-lineup">${p.slots(true).join("")}</div>`:""}</div></div>${p.stats}${p.badges}${p.hint}`,
    colecionavel:p=>`<div class="tcl-cc"><header><div>${p.title}<h3>${esc(p.name)}</h3></div>${p.stars}</header>
        <div class="tcl-art">${p.photo}${p.partner}</div><p class="tcl-strip">${[p.show("region")&&p.region,p.show("age")&&p.t.age&&`${p.t.age} anos`,p.show("player")&&p.t.player&&`Jogador: ${p.t.player}`].filter(Boolean).map(esc).join(" · ")||"Treinador"}</p>
        ${p.phrase}${p.partyRow()}${p.stats}${p.badges}<footer class="tcl-cf"><span>Nº ${p.idno}</span>${p.show("money")?`<span class="tc-money">₽ ${Number(p.t.money||0).toLocaleString("pt-BR")}</span>`:""}</footer></div>${p.hint}`,
    hall:p=>{const s=p.slots(true),order=[4,2,0,1,3,5];const pod=i=>`<div class="tcl-pod h${Math.floor(i/2)}">${s[i]}<i></i></div>`;
      return `<div class="tcl-stage"><i class="tcl-beam a"></i><i class="tcl-beam b"></i>
        <header><small>★ HALL DA FAMA ★</small></header>
        <div class="tcl-row">${p.show("party")?`<div class="tcl-pods">${order.slice(0,3).map(pod).join("")}</div>`:""}<div class="tcl-arch">${p.photo}${p.partner}</div>${p.show("party")?`<div class="tcl-pods">${order.slice(3).map(pod).join("")}</div>`:""}</div>
        <div class="tcl-plate"><h3>${esc(p.name)}</h3>${p.title}${p.stars}</div>${p.phrase}</div>
        <ul class="tcl-chips">${[["id","IDNo.",p.idno],...p.fields].map(([k,l,v])=>`<li><small>${l}</small><b${k==="money"?' class="tc-money"':""}>${v}</b></li>`).join("")}</ul>${p.stats}${p.badges}${p.hint}`;},
    pokedex:p=>{
      // sem frase escrita, o registro se descreve com o que está à mostra
      const n=p.party.length,auto=[p.show("region")&&p.region?`Treinador de ${p.region}.`:"Treinador em jornada.",[p.show("party")&&n?`viaja com ${n} Pokémon na equipe`:"",p.show("badges")&&p.earned?`já soma ${p.earned} ${p.earned===1?"insígnia":"insígnias"}`:""].filter(Boolean).join(" e ")].filter(Boolean);
      if(auto[1])auto[1]=auto[1][0].toUpperCase()+auto[1].slice(1)+".";
      return `<div class="tcl-dx"><div class="tcl-dtop"><i class="lens" aria-hidden="true"></i><span aria-hidden="true"><i></i><i></i><i></i></span><b>POKÉDEX</b><small>REGISTRO DE TREINADOR</small></div>
        <div class="tcl-dl"><div class="tcl-dscreen"><div class="tcl-dview">${p.photo}${p.partner}<em aria-hidden="true"></em></div><div class="tcl-dvent" aria-hidden="true"><i></i><span></span></div></div>
          <div class="tcl-dctl"><i class="knob" aria-hidden="true"></i><div class="tcl-dlcd"><small>Nº ${p.idno}</small><b>${esc(p.name)}</b></div><i class="pad" aria-hidden="true"></i></div></div>
        <i class="tcl-hinge" aria-hidden="true"></i>
        <div class="tcl-dr"><div class="tcl-ddata"><header><div><h3>${esc(p.name)}</h3>${p.title||'<span class="tcl-title">Treinador</span>'}</div>${p.stars}</header>${p.dl(false)}<p class="tcl-dtxt">${p.a.phrase?esc(p.a.phrase):esc(auto.join(" "))}</p></div>
          ${p.show("party")?`<div class="tc-party tcl-keys">${p.slots(true).join("")}</div>`:""}</div></div>${p.stats}${p.badges}${p.hint}`;},
    portatil:p=>`<div class="tcl-gb"><div class="tcl-lcd"><div class="tcl-gt">${p.photo}<div><h3>${esc(p.name)}</h3>${p.title}${p.stars}<small>IDNo. ${p.idno}</small></div>${p.partner}</div>${p.dl(false)}${p.phrase}${p.partyRow()}${p.stats}</div>
        <div class="tcl-pad" aria-hidden="true"><i class="d"></i><span></span><i></i><i></i></div></div>${p.badges}${p.hint}`
  };
  function front(t,x){const p=parts(t,x);return VIEW[p.a.layout](p);}

  /* ---------- Escolha de modelo e painel ---------- */
  const TABS=[["cores","Cores"],["acab","Textura"],["foto","Foto"],["equipe","Equipe"],["texto","Texto"],["mostrar","Mostrar"],["salvos","Salvos"]];
  let tab="cores";
  const KEYS=["front","back","border","layout","pattern","finish","frame","names","partner","title","phrase","px","py","pz","hide"];
  function mount({custom,strip,getT,team,img,changed}){
    const box=document.createElement("div");box.className="tcl-panel";
    custom.querySelector(".tc-custom-fields").replaceWith(box);
    const cur=()=>getT().cardAppearance||{};
    const set=(patch,o={})=>{const t=getT();t.cardAppearance={...cur(),...patch};changed(o.light);if(!o.keep){draw();drawStrip();}};
    const thumb=k=>`<svg viewBox="0 0 64 44" aria-hidden="true">${LAYOUTS[k].svg}</svg>`;
    const vars=a=>`--f:${a.front||DEF.front};--d:${a.border||DEF.border}${a.front?`;--r:${a.front}`:""}`;
    let rolou=0;strip.addEventListener("scroll",e=>{if(e.target.classList?.contains("tcl-models"))rolou=e.target.scrollLeft;},true);
    function drawStrip(){
      const a=read(cur()),had=strip.contains(document.activeElement),old=rolou;
      strip.innerHTML=`<div class="tcl-models" role="radiogroup" aria-label="Modelo do cartão" style="${vars(a)}">${Object.entries(LAYOUTS).map(([k,l])=>`<button type="button" role="radio" aria-checked="${k===a.layout}" tabindex="${k===a.layout?0:-1}" data-l="${k}" title="${l.desc}">${thumb(k)}<b>${l.label}</b><small>${l.desc}</small></button>`).join("")}</div>`;
      const m=strip.querySelector(".tcl-models"),on=m.querySelector('[aria-checked="true"]');requestAnimationFrame(()=>{if(!m.isConnected)return;m.scrollLeft=old;
      if(on.offsetLeft<m.scrollLeft||on.offsetLeft+on.offsetWidth>m.scrollLeft+m.clientWidth)m.scrollLeft=on.offsetLeft-20;});
      if(had)on.focus({preventScroll:true});
    }
    const chips=(name,list,v)=>`<div class="tcl-opts" role="group">${Object.entries(list).map(([k,l])=>`<button type="button" data-set="${name}" data-v="${k}" aria-pressed="${k===v}"${name==="pattern"?` class="pt" data-pattern="${k}"`:name==="finish"?` class="fi" data-finish="${k}"`:""}>${name==="pattern"||name==="finish"?"<i></i>":""}${l}</button>`).join("")}</div>`;
    const range=(k,l,lo,hi,v)=>`<label class="tcl-range"><span>${l}</span><input type="range" name="${k}" min="${lo}" max="${hi}" value="${v}"><output>${v}%</output></label>`;
    function body(a){
      if(tab==="cores")return `<div class="tcl-pals">${PALETTES.map(([n,f,b,d],i)=>`<button type="button" data-pal="${i}" aria-pressed="${f===(a.front||DEF.front)&&b===(a.back||DEF.back)&&d===(a.border||DEF.border)}"><i style="background:linear-gradient(120deg,${f} 55%,${b} 55%);border-color:${d}"></i>${n}</button>`).join("")}</div>
        <div class="tcl-cols">${[["front","Frente"],["back","Verso"],["border","Moldura"]].map(([k,l])=>`<label>${l}<input type="color" name="${k}" value="${a[k]||DEF[k]}"></label>`).join("")}</div>`;
      if(tab==="acab")return `<h5>Textura</h5>${chips("pattern",PATTERNS,a.pattern)}<h5>Acabamento</h5>${chips("finish",FINISHES,a.finish)}`;
      if(tab==="foto")return getT().photo?`${range("pz","Zoom",100,250,a.pz)}${range("px","Horizontal",0,100,a.px)}${range("py","Vertical",0,100,a.py)}<button type="button" class="tcl-btn" data-act="center">Centralizar foto</button>`:`<p>Sem foto ainda. Coloque uma em “Editar dados” para poder enquadrar.</p>`;
      if(tab==="equipe"){const tm=team();return `<h5>Moldura dos Pokémon</h5>${chips("frame",FRAMES,a.frame)}<label class="tcl-chk"><input type="checkbox" name="names" ${a.names?"checked":""}>Mostrar nome e nível</label><h5>Parceiro ao lado da foto</h5><div class="tcl-opts">${[["","Nenhum",""],...tm.map(p=>[String(p.id),p.name,img(p)])].map(([v,l,s])=>`<button type="button" data-set="partner" data-v="${esc(v)}" aria-pressed="${v===a.partner}">${s?`<img src="${esc(s)}" alt="">`:""}${esc(l)}</button>`).join("")}</div>`;}
      if(tab==="texto")return `<label class="tcl-txt">Título<input type="text" name="title" maxlength="40" value="${esc(a.title)}" placeholder="Ex.: Promessa de Elysium"></label><label class="tcl-txt">Frase<textarea name="phrase" maxlength="140" rows="3" placeholder="Um lema ou uma fala do personagem">${esc(a.phrase)}</textarea></label>`;
      if(tab==="mostrar")return `<p>O que aparece na frente do cartão.</p><div class="tcl-checks">${Object.entries(HIDE).map(([k,l])=>`<label class="tcl-chk"><input type="checkbox" data-show="${k}" ${a.hide[k]?"":"checked"}>${l}</label>`).join("")}</div>`;
      const looks=Array.isArray(cur().looks)?cur().looks:[];
      return `<p>Guarde até 3 visuais e troque quando quiser.</p>${[0,1,2].map(i=>{const l=looks[i],r=l&&read(l);return `<div class="tcl-save"${r?` style="${vars(r)}"`:""}>${r?thumb(r.layout):'<span class="tcl-none"></span>'}<b>${r?LAYOUTS[r.layout].label:`Espaço ${i+1}`}</b>${r?`<button type="button" class="tcl-btn" data-use="${i}">Usar</button>`:""}<button type="button" class="tcl-btn" data-save="${i}">${r?"Substituir":"Salvar atual"}</button></div>`;}).join("")}`;
    }
    function draw(){
      const a=read(cur()),f=box.contains(document.activeElement)?document.activeElement:null;
      const sel=f&&["data-set","data-v","data-pal","data-tab","data-show","data-save","data-act","name"].filter(k=>f.hasAttribute(k)).map(k=>`[${k}="${CSS.escape(f.getAttribute(k))}"]`).join("");
      box.innerHTML=`<div class="tcl-tabs" role="tablist">${TABS.map(([k,l])=>`<button type="button" role="tab" aria-selected="${k===tab}" data-tab="${k}">${l}</button>`).join("")}</div><div class="tcl-body" role="tabpanel">${body(a)}</div>
        <div class="tcl-foot"><button type="button" class="tcl-btn" data-act="random">🎲 Surpreenda</button><button type="button" class="tcl-btn" data-act="reset" data-tc-reset>Restaurar padrão</button></div>`;
      if(sel)box.querySelector(sel)?.focus({preventScroll:true});
    }
    const snap=()=>{const o={};KEYS.forEach(k=>{if(cur()[k]!==undefined)o[k]=cur()[k];});return JSON.parse(JSON.stringify(o));};
    const replace=o=>{const t=getT(),looks=cur().looks;t.cardAppearance={...o,...(looks?{looks}:{})};changed();draw();drawStrip();};
    strip.addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(b){set({layout:b.dataset.l});sfx("page");}});
    strip.addEventListener("keydown",e=>{
      const s=/^Arrow(Right|Down)$/.test(e.key)?1:/^Arrow(Left|Up)$/.test(e.key)?-1:0;if(!s)return;e.preventDefault();
      const k=Object.keys(LAYOUTS),i=k.indexOf(read(cur()).layout);set({layout:k[(i+s+k.length)%k.length]});sfx("select");
    });
    box.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;const d=b.dataset;sfx("select");
      if(d.tab){tab=d.tab;draw();}
      else if(d.set)set({[d.set]:d.v});
      else if(d.pal){const [,front,back,border]=PALETTES[+d.pal];set({front,back,border});}
      else if(d.save){const looks=[0,1,2].map(i=>(cur().looks||[])[i]||null);looks[+d.save]=snap();set({looks});}
      else if(d.use)replace(JSON.parse(JSON.stringify(cur().looks[+d.use])));
      else if(d.act==="center")set({px:50,py:50,pz:100});
      else if(d.act==="reset")replace({});
      else if(d.act==="random"){const r=o=>{const k=Array.isArray(o)?o:Object.keys(o);return k[Math.floor(Math.random()*k.length)];},[,front,back,border]=r(PALETTES);set({front,back,border,layout:r(LAYOUTS),pattern:r(PATTERNS),finish:r(FINISHES),frame:r(FRAMES)});}
    });
    box.addEventListener("input",e=>{
      const c=e.target;e.stopPropagation();
      if(c.dataset.show){const hide={...(cur().hide||{})};if(c.checked)delete hide[c.dataset.show];else hide[c.dataset.show]=true;set({hide},{keep:true});return;}
      if(!c.name)return;
      if(c.type==="range"&&c.nextElementSibling)c.nextElementSibling.textContent=c.value+"%";
      set({[c.name]:c.type==="checkbox"?c.checked:c.type==="range"?Number(c.value):c.value},{keep:true,light:c.type==="range"||c.type==="color"});
      if(c.type==="color")drawStrip();
    });
    box.addEventListener("change",e=>{e.stopPropagation();if(e.target.type==="color")draw();});
    let sig="";
    const sync=()=>{drawStrip();const s=tab==="equipe"?team().map(p=>p.id+img(p).slice(-40)).join():tab==="foto"?String(!!getT().photo):"";if(!box.contains(document.activeElement)||s!==sig){sig=s;draw();}};
    draw();drawStrip();
    return {sync};
  }
  window.hhCardLooks={front,apply,read,mount,LAYOUTS,PALETTES,PATTERNS,FINISHES,FRAMES};
})();
