/* =========================================================================
   Enciclopédia — V8 (tela nova)
   Abilities, Domínios, Moves, Regras e o Desafio. O texto vira fichas curtas
   com símbolos, os termos do sistema abrem a regra deles, e os golpes e os
   Domínios são demonstrados com as mesmas animações da Arena.
   O estado e as ações de salvar continuam em app-core.js (data-ency-action).
   Dados de tipo, poder e quem tem cada Ability: assets/ency/dados.json.
   Nome de golpe, Ability, item, tipo e Pokémon nunca é traduzido.
   ========================================================================= */
(()=>{
  "use strict";
  if(typeof renderEncyclopediaDetail!=="function"||typeof encyclopediaState==="undefined")return;
  const S=encyclopediaState,V="20261225l1",E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),$=q=>document.querySelector(q),page=$("#page4");
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},calmo=()=>matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||!!window.hhLite?.on,salva=()=>{try{debouncedSave();}catch(e){}};
  const ORD=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const TINT={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const CENA={Fire:"volcanic",Water:"water",Grass:"forest",Bug:"forest",Fairy:"forest",Electric:"city",Steel:"city",Ice:"mountain",Dragon:"mountain",Rock:"cave",Poison:"cave",Ground:"desert",Ghost:"night",Dark:"night",Psychic:"temple",Flying:"sky",Fighting:"quadra",Normal:"standard"};
  const DOMK={Fire:"fire",Flying:"wind",Rock:"rock",Poison:"poison",Water:"water",Bug:"bug",Electric:"electric",Grass:"grass",Ice:"ice",Dark:"dark",Psychic:"psychic",Normal:"normal",Fighting:"fighting",Ground:"ground",Ghost:"ghost",Dragon:"dragon",Steel:"steel",Fairy:"fairy"},DOMCLIMA={Ice:"hail"};
  const CAT={physical:"Physical",special:"Special",status:"Status"},catOf=c=>{c=String(c||"").toLowerCase();return /^(phys|fís|fis|p$)/.test(c)?"physical":/^(spec|esp|e$)/.test(c)?"special":"status";};
  const norm=t=>{try{return normalizeTypeName(t)||"";}catch(e){return t||"";}},slug=v=>{try{return normalizeApiSlug(v);}catch(e){return String(v||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");}},fixPt=t=>{try{return window.hhFixEffectPt?.(t)||t;}catch(e){return t;}};
  const gema=(t,k=26)=>{const i=ORD.indexOf(t);return i<0?"":`<i class="en9-gema" style="--s:${k}px;--gx:${i%6};--gy:${i/6|0}" title="${t}"></i>`;};
  const DOM=()=>window.HH_DOMAINS||[],ehDom=n=>DOM().find(d=>d.name===n);
  /* ---------- símbolos 11 × 11 ---------- */
  const G={
    dano:["....#......","....##...#.",".##.###.##.","..######...","...######..","##########.","..#######..","..######...",".###.####..",".#...#..##.",".....#....."],
    defesa:["###########","#+++++++++#","#+++++++++#","#++++#++++#","#+++###+++#","#++#####++#","#+++###+++#",".#+++#+++#.",".#+++++++#.","..#++++##..","...####...."],
    vez:["#########..",".#+++++#...",".#+###+#...","..#+#+#....","...###.....","....#......","...#+#.....","..#+++#....",".#+###+#...",".#######...","#########.."],
    cura:["....###....","....#+#....","....#+#....",".####+####.",".#+++++++#.",".#+++++++#.",".####+####.","....#+#....","....#+#....","....###....","..........."],
    sobe:[".....#.....","....#+#....","...#+++#...","..#+++++#..",".#+++++++#.","####+++####","...#+++#...","...#+++#...","...#+++#...","...#####...","..........."],
    desce:["...#####...","...#+++#...","...#+++#...","...#+++#...","####+++####",".#+++++++#.","..#+++++#..","...#+++#...","....#+#....",".....#.....","..........."],
    clima:["....###....","..##+++##..",".#+++++++#.","#+++++++++#","#+++++++++#",".#########.","...........",".#..#..#...","#..#..#..#.","...#..#..#.","..#..#....."],
    dado:["..#######..",".#+++++++#.","#+##+++##+#","#+##+++##+#","#+++++++++#","#+++##++++#","#+++##++++#","#+##+++##+#","#+##+++##+#",".#+++++++#.","..#######.."],
    entra:[".######....",".#++++#....",".#++++#.#..",".#++++#.##.",".#+++######",".#+++######",".#++++#.##.",".#++++#.#..",".#++++#....",".######....","..........."],
    mal:["..#######..",".#+++++++#.","#+++++++++#","#+##+++##+#","#+##+++##+#","#++++#++++#",".#+++++++#.","..##+#+##..","..#+#+#+#..","..#######..","..........."],
    mira:["....###....","..##.#.##..",".#...#...#.",".#...#...#.","#....#....#","###.###.###","#....#....#",".#...#...#.",".#...#...#.","..##.#.##..","....###...."],
    nota:["..########.",".#++++++++#","#+######++#","#+++++++++#","#+#####+++#","#+++++++++#","#+######++#","#+++++++++#","#+####++##.","#+++++##...","#######...."]
  },SIM={};
  const COR={dano:["#ff8a4c","#ffd84c"],defesa:["#1c3c7c","#7cc0ff"],vez:["#5c3c14","#ffd84c"],cura:["#1c5c34","#8cf08c"],sobe:["#1c5c34","#8cf08c"],desce:["#5c1c3c","#ff8cac"],clima:["#5ca4e0","#c4ecff"],dado:["#3c2c5c","#f4ecff"],entra:["#5c3c14","#ffc86c"],mal:["#3c1c54","#dca0ff"],mira:["#ff6c6c","#ffd84c"],nota:["#4c3c24","#fff0c4"]};
  const sim=(k,z=33)=>{if(!SIM[k]){const [a,b]=COR[k];SIM[k]="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" shape-rendering="crispEdges">${G[k].map((l,y)=>[...l].map((c,x)=>c==="."?"":`<path fill="${c==="+"?b:a}" d="M${x} ${y}h1v1h-1z"/>`).join("")).join("")}</svg>`);}return `<img class="en9-sim" src="${SIM[k]}" width="${z}" height="${z}" alt="">`;};
  const QUAL=[[/imune|imunid|não pode ser|nunca é|protege|bloquei|barreira|reduz.*dano|dano recebido|Defense/i,"defesa"],[/recupera|cura\b|curar|restaura/i,"cura"],[/Burn|Poison|Toxic|Paraly|paralis|Sleep|dorm|Freeze|congel|Confus|Flinch|Preso|envenen|queim/i,"mal"],[/\bclima|Chuva|Sol forte|Granizo|Tempestade|Terrain|Terreno|Domínio dur/i,"clima"],[/entra(r)? em campo|ao entrar|troca|sair de campo/i,"entra"],[/estágio.*(perde|reduz|−|-)|reduz|perde.*(Speed|Attack|Def)|−\d+ estágio/i,"desce"],[/estágio|aumenta|\+\d+ estágio|dobra|×2/i,"sobe"],[/Precisão|nunca err|erra/i,"mira"],[/QD|\bdado|\d+d\d+/i,"dado"],[/dano|Power|crítico|golpe/i,"dano"],[/turno|rodada/i,"vez"]];
  const simDe=t=>(QUAL.find(([r])=>r.test(t))||[0,"nota"])[1];
  /* ---------- termos do sistema: explicação que já existe na ficha ---------- */
  const regra=id=>{try{return encyclopediaRuleById(id);}catch(e){return null;}},meta=k=>{try{return STATUS_CONDITION_META[k];}catch(e){return null;}};
  const TERMOS=[["Deep Burn","s:Deep Burn"],["Burn","s:Queimado"],["Toxic(?! Spikes)","s:Toxic"],["Poisoned","s:Envenenado"],["Paralyzed|Paralysis|paralisia|paralisad[oa]","s:Paralisado"],["Asleep|Sleep","s:Dormindo"],["Frozen|Freeze","s:Congelado"],["Confused|Confusion|confus[oa]s?","s:Confuso"],["STAB","rule-07"],["QD","rule-04"],["críticos?","rule-08"],["estágios?","rule-09"],["Precisão|Evasiva","rule-03"],["Reflect|Light Screen|Aurora Veil","rule-12"],["Chuva|Sol forte|Granizo|Tempestade de areia|climas?|Terrain","rule-13"],["hazards?|Stealth Rock|Toxic Spikes|Spikes|Sticky Web","rule-14"],["Multi-Hit","rule-10"]];
  const RX=new RegExp("(?<![\\wÀ-ÿ])(?:"+TERMOS.map(([r],i)=>`(?<t${i}>${r})`).join("|")+")(?![\\wÀ-ÿ])","g");
  /* marca termos e números sem deixar passar html do texto */
  function rico(t){
    let o="",p=0;const num=s=>E(s).replace(/([+−-]?\d+(?:d\d+)?(?:\/\d+)?(?:%|×)?|×\d+(?:,\d+)?)/g,"<b>$1</b>"),vi=new Set();
    for(const m of String(t).matchAll(RX)){const i=Object.entries(m.groups).find(([,v])=>v)?.[0].slice(1),id=TERMOS[i]?.[1];o+=num(t.slice(p,m.index));o+=vi.has(id)?E(m[0]):`<button type="button" class="en9-termo" data-en9="termo" data-v="${id}">${E(m[0])}</button>`;vi.add(id);p=m.index+m[0].length;}
    return o+num(String(t).slice(p));
  }
  const frases=t=>String(t||"").replace(/\r/g,"").split(/\n+|(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9+−])/).map(q=>q.trim()).filter(Boolean).reduce((o,q)=>{if(o.length&&(o[o.length-1].length<22||/\b(Sp|Def|Atk|vs|ex|Nv|Lv)\.$/.test(o[o.length-1])))o[o.length-1]+=" "+q;else o.push(q);return o;},[]);
  const leitura=t=>{const F=frases(t);return `<ol class="en9-ler">${F.map((q,i)=>`<li style="--i:${i}">${sim(simDe(q))}<p>${rico(q)}</p></li>`).join("")}</ol>`;};
  /* ---------- dados ---------- */
  let D=null,pedindo=null;
  const dados=()=>pedindo=pedindo||fetch(`assets/ency/dados.json?v=${V}`).then(r=>r.json()).then(d=>{D=d;if(page.classList.contains("active")){filtros();renderEncyclopediaList();renderEncyclopediaDetail();}return d;}).catch(()=>{pedindo=null;return null;});
  const doMove=m=>{const q=D?.m[slug(m.apiName||m.name)];return q?{type:D.t[q[0]],cat:{p:"physical",e:"special",s:"status"}[q[1]],power:q[2],acc:q[3],pp:q[4],pri:q[5],f:q[6]}:null;};
  const tipoDe=m=>norm(m.type)||doMove(m)?.type||"",catDe=m=>m.category?catOf(m.category):doMove(m)?.cat||"";
  const FLAG={c:["Faz contato","Encosta no alvo. Abilities e itens de contato podem reagir."],p:["Soco",""],b:["Mordida",""],s:["Som",""],u:["Pó",""],l:["Pulso",""],k:["Projétil",""],d:["Dança",""],g:["Carrega antes",""],r:["Descansa depois",""]};
  const eq=()=>(Array.isArray(state.pokemon)?state.pokemon:[]).filter(p=>(p.storageGroup||"team")==="team").slice(0,6),foto=p=>{try{return displayPokemonImage(p)||"";}catch(e){return "";}},tiposP=p=>[norm(p.type1),norm(p.type2)].filter(Boolean);
  /* ---------- estado da tela ---------- */
  const ui={dom:false,quiz:null,nov:"",tipos:new Set(),cat:"",fav:false,hist:[],indo:false,recorde:()=>Number(state.encyQuiz?.recorde||0)};
  const favs=()=>state.encyFav=Array.isArray(state.encyFav)?state.encyFav:[],chave=()=>S.mode==="moves"?"m:"+S.selectedMove:S.mode==="rules"?"r:"+S.selectedRule:"a:"+S.selectedAbility;
  const origF=window.encyclopediaFilteredEntries;
  window.encyclopediaFilteredEntries=function(){
    let L=origF.apply(this,arguments);if(S.mode==="rules")return L;
    if(S.mode==="abilities"&&ui.dom)L=L.filter(a=>ehDom(a.name));
    if(S.mode==="moves"){if(ui.tipos.size)L=L.filter(m=>ui.tipos.has(tipoDe(m)));if(ui.cat)L=L.filter(m=>catDe(m)===ui.cat);}
    if(ui.fav){const F=new Set(favs()),k=S.mode==="moves"?"m:":"a:";L=L.filter(x=>F.has(k+x.encyKey));}
    return L;
  };
  function filtros(){
    const b=$("#encyFiltros");if(!b)return;const mv=S.mode==="moves",rg=S.mode==="rules";
    b.innerHTML=rg?"":`${mv?`<div class="en9-tipos" role="group" aria-label="Tipo do golpe">${ORD.map(t=>`<button type="button" data-en9="tipo" data-v="${t}" aria-pressed="${ui.tipos.has(t)}" title="${t}" aria-label="${t}">${gema(t,30)}</button>`).join("")}</div><div class="en9-cats" role="group" aria-label="Categoria">${Object.entries(CAT).map(([k,n])=>`<button type="button" data-en9="cat" data-v="${k}" aria-pressed="${ui.cat===k}">${n}</button>`).join("")}</div>`:""}<div class="en9-cats"><button type="button" data-en9="fav" aria-pressed="${ui.fav}">★ Favoritos</button></div>`;
    page.dataset.en9=ui.nov?"novidades":ui.quiz?"quiz":ui.dom&&S.mode==="abilities"?"dominios":S.mode;$("#encyRecorde").textContent=ui.recorde();$("#encyDominios").textContent=DOM().length;
    const pt=$("#encyPatch");if(pt)pt.textContent=(window.HH_PATCHES?.[0].id||"").split("/")[1]||"";const M=ui.nov?"novidades":ui.quiz?"quiz":ui.dom&&S.mode==="abilities"?"dominios":S.mode;page.querySelectorAll(".en9-abas button").forEach(q=>{const k=q.dataset.encyMode||q.dataset.en9||"rules",on=k===M;q.classList.toggle("active",on);q.setAttribute("aria-selected",String(on));});
  }
  /* ---------- índice ---------- */
  /* ler a rolagem na hora de desenhar obrigava a montar a página inteira: ela fica anotada */
  let rolou=0;$("#encyclopediaList")?.addEventListener("scroll",e=>{rolou=e.currentTarget.scrollTop;},{passive:true});
  const origList=window.renderEncyclopediaList;
  window.renderEncyclopediaList=function(){
    if(!page.classList.contains("active"))return;filtros();const box=$("#encyclopediaList"),y=rolou;const r=origList.apply(this,arguments);if(!box)return r;
    try{
      if(S.mode!=="rules"){const mv=S.mode==="moves",map=mv?new Map(encyclopediaMoveEntries().map(x=>[x.encyKey,x])):null,F=new Set(favs());$("#encyclopediaIndexTitle").textContent=mv?"Moves":ui.dom?"Domínios":"Abilities";
        box.querySelectorAll(".encyclopedia-entry").forEach(b=>{const k=b.dataset.encyKey,c=b.querySelector(".encyclopedia-entry-code"),me=b.querySelector(".encyclopedia-entry-meta");
          if(mv){const m=map.get(k),t=m&&tipoDe(m),d=m&&doMove(m),w=Number(m?.power||d?.power||0);b.style.setProperty("--tc",TINT[t]||"#5a6378");c.innerHTML=t?gema(t,34):"?";me.textContent=t?`${CAT[catDe(m)]||""}${w?`, Power ${w}`:""}${m.gm?", da Pokédex GM":m.encySource==="system"?", do sistema":""}`:"Golpe oficial";}
          else{const q=ehDom(k),t=q?.type;b.style.setProperty("--tc",TINT[t]||"#4fb0e8");c.innerHTML=t?gema(t,34):sim(simDe(k&&(COMPENDIUM_ABILITIES.find(a=>a.name===k)?.description||"").split(".")[0]),28);if(q)me.textContent=q.domain;else me.textContent=me.textContent.replace("By N4nd0_0","Criação do Mestre").replace(" • Atualizadas & Adaptadas","").replace("Atualizadas & Adaptadas","Adaptada ao sistema");}
          if(F.has((mv?"m:":"a:")+k))b.classList.add("fav");if((mv?map.get(k):COMPENDIUM_ABILITIES.find(a=>a.name===k))?.novo)b.classList.add("en9-novo");});
        const n=$("#encyclopediaResultCount");n.textContent=n.textContent.toLowerCase();}
      else box.querySelectorAll(".encyclopedia-entry-meta").forEach(q=>q.textContent=q.textContent.replace(" • ",", "));
      if(y)box.scrollTop=y;
    }catch(e){console.error(e);}
    return r;
  };
  /* ---------- telinha ---------- */
  const BONECO=(()=>{let u="";return ()=>{if(u)return u;const c=document.createElement("canvas");c.width=34;c.height=44;const g=c.getContext("2d"),r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);},I="#241822";
    r(15,26,5,18,I);r(16,27,3,16,"#a06a3a");r(16,27,1,16,"#c98d50");r(8,41,19,3,I);r(9,41,17,2,"#784a2a");r(2,17,30,7,I);r(3,18,28,5,"#c98d50");r(3,18,28,1,"#e8b87c");r(3,22,28,1,"#a06a3a");
    r(8,14,18,18,I);r(9,15,16,16,"#dcb468");r(9,15,16,2,"#f8e0a4");r(9,28,16,3,"#b48844");for(const [x,y] of [[11,19],[20,18],[14,24],[22,25],[10,27]])r(x,y,2,1,"#b48844");for(let q=5;q>0;q-=2){r(17-q,23-q,q*2,q*2,q%4===1?"#e4503f":"#fffaf0");}
    r(9,1,16,14,I);r(10,2,14,12,"#dcb468");r(10,2,14,2,"#f8e0a4");r(10,11,14,3,"#b48844");r(13,6,2,3,I);r(19,6,2,3,I);r(14,10,6,1,I);r(9,13,16,2,"#b8323a");return u=c.toDataURL();};})();
  const meuMon=()=>{try{return current;}catch(e){return eq()[0];}};
  /* data-fx e data-weather são lidos por field-fx-v8.js, igual na Arena */
  function palco({tipo,dom,me,foe,rot}){
    const cena=CENA[tipo]||"standard",fx=dom?{me:{},foe:{},trick:false,terrain:"",domain:{kind:dom,side:"me"}}:null;
    return `<div class="en9-palco"><div class="ar7-field en9-campo" data-scene="${cena}" data-weather="" ${fx?`data-dom='${E(JSON.stringify(fx))}'`:""} data-fx="{}"><div class="ar7-mon me"><img src="${E(me.img)}" alt="${E(me.nome)}"></div><div class="ar7-mon foe${foe.boneco?" boneco":""}"><img src="${E(foe.img)}" alt="${E(foe.nome)}"></div></div><button type="button" class="en9-play" data-en9="play">${rot}</button></div>`;
  }
  let tocando=0,relo=[];
  const para=()=>{relo.forEach(clearTimeout);relo=[];tocando=0;},daqui=(f,ms)=>relo.push(setTimeout(f,ms));
  function toca(){
    const f=$("#encyclopediaReader .en9-campo"),AF=window.hhArenaFx;if(!f||tocando||!AF)return;tocando=1;const bt=$(".en9-play");bt.disabled=true;const ctx={pos:s=>String(s).startsWith("p2")||s==="foe"?"foe":"me"},fim=ms=>daqui(()=>{tocando=0;bt.disabled=false;},ms);
    if(f.dataset.dom){const d=ehDom(S.selectedAbility);f.dataset.fx="{}";f.dataset.weather="";sfx("encounter");let t=0;try{t=AF.play(f,{k:"domain",kind:DOMK[d.type],name:d.domain,mon:nomeDom(d),side:"p1"},ctx)||0;}catch(e){console.error(e);}daqui(()=>{f.dataset.fx=f.dataset.dom;f.dataset.weather=DOMCLIMA[d.type]||"";},Math.min(700,t));fim(Math.max(1800,t));return;}
    let m=moveAtual(),ty,ct,cv="";
    if(f.dataset.conv){const C=converte(S.selectedAbility),q=CONVDEMO[(ui.cd=(ui.cd??-1)+1)%CONVDEMO.length];m={name:q[0]};ty=C.to;ct=q[1];cv=C.kind;$(".en9-golpe").textContent=q[0];}
    else{if(!m)return para();ty=tipoDe(m)||"Normal";ct=catDe(m)||"status";const q=window.hhArenaRules?.convertMove?.({name:m.name,type:ty},{convert:converte(meuMon()?.abilityName||"")},ty);if(q?.conv){ty=q.type;cv=q.conv;}}
    sfx("select");let t=0;try{t=AF.play(f,{k:"move",conv:cv,type:ty,category:ct,move:m.name,side:"p1",target:"p2",mon:"",ev:1},ctx)||500;if(ct!=="status")daqui(()=>{try{AF.play(f,{k:"hit",side:"p2",mult:1,dmg:0},ctx);}catch(e){}f.querySelector(".ar7-mon.foe img")?.animate([{transform:"translateX(0)"},{transform:"translateX(12px)"},{transform:"translateX(-9px)"},{transform:"translateX(0)"}],{duration:360,easing:"steps(6)"});},t);}catch(e){console.error(e);}fim(t+900);
  }
  /* Abilities que convertem golpes (Pixilate) são demonstradas com Hyper Beam */
  const converte=n=>window.hhArenaRules?.parseAbility?.(n,"")?.convert||null,CONVDEMO=[["Hyper Beam","special"],["Hyper Voice","special"],["Swift","special"],["Double-Edge","physical"]];
  const moveAtual=()=>S.moveDetails.get(S.selectedMove)||encyclopediaMoveEntries().find(x=>x.encyKey===S.selectedMove);
  /* quem mostra o Domínio: alguém seu daquele tipo, ou o Pokémon aberto na ficha */
  const quemDom=d=>(Array.isArray(state.pokemon)?state.pokemon:[]).find(p=>String(p.abilityName||"")===d.name)||(Array.isArray(state.pokemon)?state.pokemon:[]).find(p=>tiposP(p).includes(d.type))||meuMon(),nomeDom=d=>quemDom(d)?.name||"";
  /* ---------- registros ---------- */
  const estrela=()=>{const on=favs().includes(chave());return `<button type="button" class="en9-bt" data-en9="favorita" aria-pressed="${on}">${on?"★ Favorito":"☆ Favoritar"}</button>`;},copia='<button type="button" class="en9-bt" data-en9="copia">Copiar</button>';
  const caixa=(t,h,c="")=>h?`<section class="en9-cx ${c}"><h4>${t}</h4>${h}</section>`:"";
  const monP=(id,oc)=>`<button type="button" data-en9="mon" data-v="${id}" data-n="${E(D.n[id-1])}" title="${E(D.n[id-1])}${oc?" (Ability oculta)":""}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png" alt="" width="72" height="72" loading="lazy"><small>${E(D.n[id-1])}</small>${oc?"<em>oculta</em>":""}</button>`;
  /* donos da Pokédex GM: ency-gm-v8.js */
  const gmMons=(L,lv)=>L.length?`<div class="en9-mons">${L.slice(0,ui.todos?999:16).map(x=>`<span>${x.img?`<img src="${E(x.img)}" alt="" loading="lazy">`:""}<small>${E(x.name)}</small>${lv&&x.lv>1?`<em>Lv. ${x.lv}</em>`:""}</span>`).join("")}</div>${L.length>16&&!ui.todos?`<button type="button" class="en9-bt" data-en9="todos">Mostrar todos</button>`:""}`:"";
  function deQuem(nome){
    const meus=(Array.isArray(state.pokemon)?state.pokemon:[]).filter(p=>String(p.abilityName||"").toLowerCase()===nome.toLowerCase()),L=D?.a[slug(nome)]||[];
    return caixa("Na sua ficha",meus.length?`<div class="en9-mons">${meus.slice(0,8).map(p=>`<span><img src="${E(foto(p))}" alt="" loading="lazy"><small>${E(p.name)}</small></span>`).join("")}</div>`:"")+caixa(`Quem tem${L.length?` <small>${L.length}</small>`:""}`,L.length?`<div class="en9-mons">${L.slice(0,ui.todos?999:16).map(q=>monP(Math.abs(q),q<0)).join("")}</div>${L.length>16&&!ui.todos?`<button type="button" class="en9-bt" data-en9="todos">Mostrar todos</button>`:""}`:"")+(()=>{const G=window.hhEncyGm?.donosA?.(nome)||[];return caixa(`${L.length?"Fakemons que têm":"Quem tem"}${G.length?` <small>${G.length}</small>`:""}`,gmMons(G));})();
  }
  function abilityHtml(a){
    if(!a)return '<p class="en9-vazio">Escolha uma Ability na lista.</p>';const d=ehDom(a.name);if(d)return dominioHtml(d,a);
    const txt=fixPt(a.description)||"Sem descrição registrada.",k=simDe(frases(txt)[0]||""),me=meuMon(),nando=(()=>{try{return encyclopediaAbilityIsNando(a);}catch(e){return false;}})();
    return `<div class="en9-reg ab"><header class="en9-capa" style="--tc:${COR[k][1]};--te:${COR[k][0]}"><span class="en9-selo">${sim(k,88)}</span><div><h2>${E(a.name)}</h2><p>${nando?"Criação do Mestre":E(String((()=>{try{return encyclopediaAbilityMetaLabel(a);}catch(e){return "";}})()).replace(" • Atualizadas & Adaptadas",", adaptada ao sistema").replace("Atualizadas & Adaptadas","Adaptada ao sistema"))}</p></div></header>
      ${(()=>{const C=converte(a.name);if(!C)return "";const p=(Array.isArray(state.pokemon)?state.pokemon:[]).find(q=>String(q.abilityName||"").toLowerCase()===a.name.toLowerCase()),t=palco({tipo:C.to,me:p?{img:foto(p),nome:p.name}:{img:"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/700.png",nome:"Sylveon"},foe:{img:BONECO(),nome:"Boneco de treino",boneco:1},rot:"Ver a conversão"});return t.replace('class="ar7-field en9-campo"','class="ar7-field en9-campo" data-conv="1"').replace("</div><button",'<b class="en9-golpe"></b></div><button');})()}
      ${caixa("O que ela faz",leitura(txt),"txt")}${a.distribution?caixa("Distribuição",`<p>${E(a.distribution)}</p>`):""}${deQuem(a.name)}
      <div class="en9-acoes"><button class="en9-bt ouro" type="button" data-ency-action="equip-ability">Usar em ${E(me?.name||"seu Pokémon")}</button><button class="en9-bt" type="button" data-ency-action="remember-ability">Guardar na memória</button>${estrela()}${copia}</div></div>`;
  }
  function dominioHtml(d,a){
    const p=quemDom(d),fr=frases(d.description).filter(q=>!/^Domínio \(exclusivo/.test(q)),tem=(Array.isArray(state.pokemon)?state.pokemon:[]).filter(q=>String(q.abilityName||"")===d.name);
    return `<div class="en9-reg dom" style="--tc:${TINT[d.type]}"><header class="en9-capa" style="--tc:${TINT[d.type]};--te:#1c1028"><span class="en9-selo">${gema(d.type,92)}</span><div><h2>${E(d.name)}</h2><p>${E(d.domain)}. Só Pokémon Apex têm.</p></div></header>
      ${palco({tipo:d.type,dom:DOMK[d.type],me:{img:foto(p),nome:p?.name||""},foe:{img:BONECO(),nome:"Boneco de treino",boneco:1},rot:"Invocar o Domínio"})}
      ${caixa("O que ele faz",leitura(fr.join("\n")),"txt")}${caixa("Na sua ficha",tem.length?`<div class="en9-mons">${tem.map(q=>`<span><img src="${E(foto(q))}" alt=""><small>${E(q.name)}</small></span>`).join("")}</div>`:"")}
      <div class="en9-acoes"><button class="en9-bt ouro" type="button" data-ency-action="equip-ability">Usar em ${E(meuMon()?.name||"seu Pokémon")}</button><button class="en9-bt" type="button" data-ency-action="remember-ability">Guardar na memória</button>${estrela()}${copia}</div></div>`;
  }
  const medidor=(n,v,k,t)=>`<div><small>${n}</small><span class="en9-gb ${k}" role="img" aria-label="${E(t)}">${Array.from({length:10},(_,i)=>`<i class="${i<Math.round(v*10)?"on":""}"></i>`).join("")}</span><b>${E(t)}</b></div>`;
  function moveHtml(m,key){
    if(!m)return `<p class="en9-vazio">${S.officialMovesLoading?"Carregando os golpes oficiais.":"Escolha um golpe na lista."}</p>`;
    const d=S.moveDetails.get(key)||m,q=doMove(d)||{},loading=m.encySource==="official"&&!S.moveDetails.has(key),t=tipoDe(d)||"Normal",c=catDe(d)||"status",pw=Number(d.power)||(loading?q.power:0)||0,ac=Number(d.accuracy)||(loading?q.acc:0)||0,pp=Number(d.pp||d.maxPp||q.pp||0),me=meuMon();
    const pwL=(()=>{try{return !loading&&encyclopediaMovePower(d);}catch(e){}})()||(pw||"-"),X=T=>{try{return defensiveMultiplier(t,[T]);}catch(e){return 1;}},bom=ORD.filter(T=>X(T)>1),mau=ORD.filter(T=>X(T)<1&&X(T)>0),zero=ORD.filter(T=>X(T)===0),fl=[...(q.f||"")].filter(k=>FLAG[k]&&(!window.hhMarcas||/[gr]/.test(k)));
    const usa=c==="status"?[]:eq().filter(p=>tiposP(p).includes(t)),sabe=(Array.isArray(state.pokemon)?state.pokemon:[]).filter(p=>(p.moves||[]).some(z=>slug(z.name)===slug(d.name))),par=encyclopediaMoveEntries().filter(z=>z.encyKey!==key&&tipoDe(z)===t&&catDe(z)===c).sort((a,b)=>Math.abs(Number(a.power||doMove(a)?.power||0)-pw)-Math.abs(Number(b.power||doMove(b)?.power||0)-pw)).slice(0,6);
    const mk=loading?"":window.hhMarcas?.selos({...d,category:c})||"",tg=(window.hhMarcas?.resto(d.tags)||d.tags||[]).filter(z=>!/^(especial|físico|status|special|physical)$/i.test(z));
    return `<div class="en9-reg mv" style="--tc:${TINT[t]}"><header class="en9-capa" style="--tc:${TINT[t]};--te:#1c1028"><span class="en9-selo">${gema(t,92)}</span><div><h2>${E(d.name)}</h2><p>${t}, ${CAT[c]}${d.encySource==="official"||m.encySource==="official"?"":m.gm?", criação do Mestre":", do sistema"}</p></div></header>
      ${palco({tipo:t,me:{img:foto(me),nome:me?.name||""},foe:{img:BONECO(),nome:"Boneco de treino",boneco:1},rot:"Ver o golpe"})}
      <div class="en9-med">${medidor("Power",Math.min(1,pw/150),"pw",String(pwL))}${medidor("Precisão",ac?ac/100:1,"ac",ac?ac+"%":"Não erra")}${pp?medidor("PP",Math.min(1,pp/40),"pp",String(pp)):""}${q.pri?`<p class="en9-pri">${sim(q.pri>0?"sobe":"desce",26)} Prioridade ${q.pri>0?"+":"−"}${Math.abs(q.pri)}: ${q.pri>0?"age antes dos golpes comuns.":"age depois dos golpes comuns."}</p>`:""}</div>
      ${caixa("O que ele faz",loading?'<p class="en9-esp">Consultando o registro oficial<i>.</i><i>.</i><i>.</i></p>':leitura(fixPt(d.description)||"Este golpe não tem descrição no arquivo atual."),"txt")}
      ${mk}${fl.length||tg.length?`<div class="en9-tags">${fl.map(k=>`<span title="${E(FLAG[k][1])}">${FLAG[k][0]}</span>`).join("")}${tg.map(z=>`<span>${E(z)}</span>`).join("")}</div>`:""}
      ${c==="status"?"":caixa("Contra cada tipo",`<div class="en9-contra">${bom.length?`<p><b>×2</b>${bom.map(T=>gema(T,34)).join("")}</p>`:""}${mau.length?`<p class="m"><b>×½</b>${mau.map(T=>gema(T,34)).join("")}</p>`:""}${zero.length?`<p class="z"><b>×0</b>${zero.map(T=>gema(T,34)).join("")}</p>`:""}</div>`)}
      ${caixa("Na sua equipe",[sabe.length?`<p>Já ${sabe.length>1?"sabem":"sabe"}: ${E(sabe.map(p=>p.name).join(", "))}.</p>`:"",usa.length?`<p>${E(usa.map(p=>p.name).join(", "))} ${usa.length>1?"ganham":"ganha"} STAB com ele.</p>`:""].join(""))}
      ${(()=>{const G=window.hhEncyGm?.donosM?.(d.name)||[];return caixa(`Fakemons que aprendem <small>${G.length}</small>`,gmMons(G,1));})()}
      ${!m.gm&&((d.learnableBy||[]).length||d.learnRule)?caixa("Quem aprende",`<p>${E((d.learnableBy||[]).join(", "))}</p>${d.learnRule?`<p>${E(d.learnRule)}</p>`:""}`):""}
      ${par.length?caixa("Parecidos",`<div class="en9-par">${par.map(z=>`<button type="button" data-en9="abre" data-v="${E(z.encyKey)}">${gema(t,26)}<b>${E(z.name)}</b><small>${Number(z.power||doMove(z)?.power||0)||"-"}</small></button>`).join("")}</div>`):""}
      <div class="en9-acoes"><button class="en9-bt ouro" type="button" data-ency-action="remember-move" ${loading?"disabled":""}>Guardar em ${E(me?.name||"seu Pokémon")}</button>${estrela()}${copia}</div></div>`;
  }
  /* ---------- desafio ---------- */
  function sorteia(){
    const L=COMPENDIUM_ABILITIES.filter(a=>String(a.description||"").length>40),r=()=>L[Math.floor(Math.random()*L.length)],c=r(),O=new Set([c.name]);while(O.size<4)O.add(r().name);
    ui.quiz={c:c.name,o:[...O].sort(()=>Math.random()-.5),t:c.description,p:ui.quiz?.p||0,r:""};
  }
  function quizHtml(){
    const q=ui.quiz,esc=q.c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),tx=frases(q.r?q.t:q.t.replace(new RegExp(esc,"gi"),"▮▮▮▮▮")).slice(0,q.r?9:3).join("\n");
    return `<div class="en9-reg qz"><header class="en9-capa" style="--tc:#ffd84c;--te:#5c3c14"><span class="en9-selo">${sim("dado",88)}</span><div><h2>Que Ability é essa?</h2><p>Sequência ${q.p}. Seu recorde é ${ui.recorde()}.</p></div></header>${caixa("O efeito",leitura(tx),"txt")}
      <div class="en9-op">${q.o.map(n=>`<button type="button" data-en9="resp" data-v="${E(n)}" ${q.r?"disabled":""} class="${q.r?n===q.c?"certo":n===q.r?"errado":"":""}">${E(n)}</button>`).join("")}</div>${q.r?`<p class="en9-fim">${q.r===q.c?"Acertou!":`Era ${E(q.c)}.`}</p><div class="en9-acoes"><button type="button" class="en9-bt ouro" data-en9="outra">${q.r===q.c?"Próxima":"Tentar de novo"}</button><button type="button" class="en9-bt" data-en9="ver" data-v="${E(q.c)}">Abrir ${E(q.c)}</button></div>`:""}</div>`;
  }
  /* ---------- leitor ---------- */
  let ult="";
  const origDetail=window.renderEncyclopediaDetail;
  window.renderEncyclopediaDetail=function(){
    const R=$("#encyclopediaReader");if(!R)return;let k=chave();
    if(ui.nov){para();R.innerHTML=window.hhNovidades?.html(ui.nov)||"";window.hhNovidades?.monta(R);ult="";return;}
    if(ui.quiz){para();R.innerHTML=quizHtml();ult="";return;}
    if(S.mode==="rules"){para();origDetail.apply(this,arguments);R.querySelectorAll(".encyclopedia-page-number,.encyclopedia-emblem").forEach(q=>q.remove());}
    else if(S.mode==="abilities"){if(ui.dom&&!ehDom(S.selectedAbility)){S.selectedAbility=DOM()[0]?.name||S.selectedAbility;k=chave();}
      if(k!==ult)ui.todos=false;else if(tocando)return;R.innerHTML=abilityHtml(COMPENDIUM_ABILITIES.find(x=>x.name===S.selectedAbility));}
    else{const h=S.moveDetails.has(S.selectedMove)?"+":"";if(k+h===ult&&tocando)return;R.innerHTML=moveHtml(encyclopediaMoveEntries().find(x=>x.encyKey===S.selectedMove),S.selectedMove);}
    if(k!==ult){const novo=ult&&!ui.indo;if(novo)ui.hist=[...ui.hist,ult].slice(-30);ui.indo=false;ult=k;para();R.scrollTop=0;R.firstElementChild?.classList.add("entra");if(S.mode==="abilities"&&ehDom(S.selectedAbility)&&page.classList.contains("active")&&!calmo())daqui(toca,350);}
    const v=page.querySelector("[data-en9=volta]");if(v)v.disabled=!ui.hist.length;
  };
  function abre(k){
    const [m,...r]=[k.slice(0,1),k.slice(2)],id=r[0];ui.quiz=null;ui.nov="";if(m==="m"){S.mode="moves";S.selectedMove=id;ui.dom=false;}else if(m==="r"){S.mode="rules";S.selectedRule=id;ui.dom=false;}else{S.mode="abilities";S.selectedAbility=id;if(!ehDom(id))ui.dom=false;}
    S.query="";S.filter="all";S.letter="all";ui.fav=false;ui.tipos.clear();ui.cat="";renderEncyclopedia();if(m==="m")loadEncyclopediaMoveDetails(id);$("#encyclopediaList .encyclopedia-entry.active")?.scrollIntoView({block:"nearest"});
  }
  function termo(b){
    page.querySelector(".en9-dica")?.remove();const v=b.dataset.v;let t="",x="",id="rule-11";if(v.startsWith("s:")){const q=meta(v.slice(2));t=q?.label||"";x=q?.description||"";}else{const q=regra(v);t=q?.title||"";x=q?.summary||"";id=v;}
    if(!x)return;const c=document.createElement("div");c.className="en9-dica";c.setAttribute("role","note");c.innerHTML=`<b>${E(t)}</b><p>${E(x)}</p><button type="button" class="en9-bt" data-en9="regra" data-v="${id}">Abrir a regra</button><button type="button" class="en9-fx" data-en9="fecha" aria-label="Fechar">×</button>`;b.closest("li").after(c);sfx("select");c.scrollIntoView({block:"nearest"});
  }
  document.addEventListener("click",e=>{
    const md=e.target.closest("#page4 [data-ency-mode],#page4 #encyclopediaRulesBtn");if(md&&e.isTrusted!==undefined){ui.quiz=null;ui.nov="";ui.dom=false;ui.fav=false;}
  },true);
  page.addEventListener("click",async e=>{
    const b=e.target.closest("[data-en9]");if(!b||b.disabled)return;const a=b.dataset.en9,v=b.dataset.v,R=$("#encyclopediaReader");
    if(a==="play")return toca();if(a==="termo")return b.parentNode.closest("li").nextElementSibling?.classList.contains("en9-dica")?page.querySelector(".en9-dica").remove():termo(b);if(a==="fecha")return b.closest(".en9-dica").remove();
    if(a==="regra")return abre("r:"+v);if(a==="abre"){sfx("select");return abre("m:"+v);}
    if(a==="novidades"||a==="patch"){ui.quiz=null;ui.dom=false;ui.nov=v||window.HH_PATCHES?.[0].id||"";sfx("page");if(a==="patch"){const L=R.querySelector(".nv-lista")?.scrollLeft||0;renderEncyclopediaDetail();const n=R.querySelector(".nv-lista");if(n)n.scrollLeft=L;return;}renderEncyclopedia();return;}
    if(a==="dominios"){ui.quiz=null;ui.nov="";ui.dom=true;ui.fav=false;S.mode="abilities";S.query="";S.filter="all";S.letter="all";renderEncyclopedia();return;}
    if(a==="quiz"){ui.dom=false;ui.nov="";if(S.mode!=="abilities"){S.mode="abilities";}sorteia();renderEncyclopedia();return;}
    if(a==="outra"){if(ui.quiz.r!==ui.quiz.c)ui.quiz.p=0;sorteia();return renderEncyclopediaDetail();}
    if(a==="resp"){const q=ui.quiz;q.r=v;if(v===q.c){q.p++;sfx("level");if(q.p>ui.recorde()){state.encyQuiz={recorde:q.p};salva();}}else sfx("error");filtros();return renderEncyclopediaDetail();}
    if(a==="ver")return abre("a:"+v);
    if(a==="volta"){const k=ui.hist.pop();if(k){ui.indo=true;abre(k);}return;}
    if(a==="sorte"){ui.quiz=null;const L=encyclopediaFilteredEntries();if(!L.length)return;const x=L[Math.floor(Math.random()*L.length)],k=S.mode==="rules"?x.id:x.encyKey;S[S.mode==="moves"?"selectedMove":S.mode==="rules"?"selectedRule":"selectedAbility"]=k;sfx("page");renderEncyclopediaList();renderEncyclopediaDetail();if(S.mode==="moves")loadEncyclopediaMoveDetails(k);$("#encyclopediaList .encyclopedia-entry.active")?.scrollIntoView({block:"nearest"});return;}
    if(a==="tipo"||a==="cat"||a==="fav"){if(a==="tipo")ui.tipos.has(v)?ui.tipos.delete(v):ui.tipos.add(v);else if(a==="cat")ui.cat=ui.cat===v?"":v;else ui.fav=!ui.fav;sfx("select");$("#encyclopediaList").scrollTop=0;return renderEncyclopediaList();}
    if(a==="favorita"){const F=favs(),k=chave(),i=F.indexOf(k);if(i>=0)F.splice(i,1);else F.push(k);salva();sfx("select");b.outerHTML=estrela();return renderEncyclopediaList();}
    if(a==="todos"){ui.todos=true;const y=R.scrollTop;para();renderEncyclopediaDetail();R.scrollTop=y;return;}
    if(a==="mon"){if(document.documentElement.dataset.sheetMode==="pokedex"&&window.hhDexDevice?.consulta){document.querySelector('.tab[data-page="page1"]')?.click();setTimeout(()=>window.hhDexDevice.consulta(Number(v),b.dataset.n),120);}else{b.classList.toggle("on");sfx("select");}return;}
    if(a==="copia"){const n=R.querySelector("h2")?.textContent||"",t=[...R.querySelectorAll(".txt .en9-ler p")].map(q=>q.textContent).join("\n");try{await navigator.clipboard.writeText(`${n}\n${t}`);b.textContent="Copiado";}catch(err){b.textContent="Não deu para copiar";}setTimeout(()=>{b.textContent="Copiar";},1400);}
  });
  document.getElementById("encyclopediaClearBtn")?.addEventListener("click",()=>{ui.tipos.clear();ui.cat="";ui.fav=false;renderEncyclopediaList();});
  $("#encyclopediaSearch")?.addEventListener("input",()=>{if(ui.quiz){ui.quiz=null;filtros();}});
  $("#encyclopediaList")?.addEventListener("click",e=>{if(e.target.closest("[data-ency-key]")){ui.quiz=null;if(innerWidth<=900)setTimeout(()=>$(".en9-visor").scrollIntoView({block:"start",behavior:calmo()?"auto":"smooth"}),60);}},true);
  document.addEventListener("hh:pagechange",e=>{if(e.detail?.to==="page4")dados();else para();});
  if(page.classList.contains("active"))dados();
  window.hhEncy={oficiaisA:()=>D?.a?Object.keys(D.a):[],abre,ui,dados,toca,frases,rico};
  try{renderEncyclopediaList();renderEncyclopediaDetail();}catch(e){console.error(e);}
})();
