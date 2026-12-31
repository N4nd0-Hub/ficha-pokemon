/* ============================================================
   V8 — Companheiro: item segurado e vínculo na aba Info; diário na aba Arquivo.
   • Item: a prateleira mostra o que dá para segurar da Mochila; um toque entrega.
   • Vínculo: faça carinho no Pokémon; os corações enchem e mostram o que liberam.
   • Diário: um livro aberto, com a lista de um lado e a página de escrever do outro.
   Os campos antigos (#heldItem, #happiness) seguem na página, escondidos, com os mesmos eventos.
   ============================================================ */
(()=>{
  "use strict";
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},cur=()=>{try{return current;}catch(e){return null;}};
  const num=v=>Number(v)||0,ico=(n,z=24)=>window.hhIcons?.has?.(n)?window.hhIcons.svg(n,z):"",calmo=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,low=s=>String(s||"").trim().toLowerCase(),limpa=s=>low(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const poe=(id,v)=>{const x=document.getElementById(id);if(!x)return;x.value=v;for(const e of ["input","change"])x.dispatchEvent(new Event(e,{bubbles:true}));};
  const slot=n=>document.querySelector(`#sumScreen [data-slot="${n}"]`),sprite=s=>{try{return window.hhItemIcone?.(s)||pokeApiItemSpriteUrl(s);}catch(e){return "";}};
  const S1=slot("item"),S2=slot("happiness");if(!S1||!S2)return;
  for(const n of [...S1.children,...S2.children])if(n.id!=="lf7Diary")n.classList.add("cmp8-velho");
  const nova=(s,id,cl)=>{const d=document.createElement("section");d.id=id;d.className="cmp8 "+cl;s.prepend(d);return d;};
  const I=nova(S1,"cpItem","cmp8-item"),V=nova(S2,"cpLaco","cmp8-laco"),D=document.createElement("section");D.id="cpDiario";D.className="cmp8 cmp8-diario";(document.querySelector('#page3 [data-view="diario"]')||S2).append(D);
  const troca=(n,h)=>{if(n._h!==h){n._h=h;n.innerHTML=h;return true;}return false;};
  let pid=null;const outro=p=>{if(pid===p.id)return;pid=p.id;busca=null;sel=null;ed=null;rasc={kind:"moment",title:"",text:""};filtro="";};

  /* ---------------- item segurado ---------------- */
  let busca=null;
  const U=()=>window.hhItemsUI,img=(x,z=48)=>x.img?`<img src="${E(x.img)}" alt="" width="${z}" height="${z}" loading="lazy">`:ico("bag",z);
  const seguraveis=()=>{let L=[];try{L=U().owned().filter(x=>/^(held|berry)$/.test(U().groupOf(x))||x.invCat==="held");}catch(e){}return L;};
  const texto=t=>String(t||"").replace(/^Segurad[oa]:\s*/i,"").replace(/^./,c=>c.toUpperCase());
  function item(){
    const p=cur();if(!p||!U())return;outro(p);const nome=String(p.heldItem||"").trim(),r=nome?U().recordOf(p,nome):null,sl=r?.apiName||"",cap=nome?{img:r?.custom?r.img:sprite(sl||low(nome).replace(/['’.]/g,"").replace(/[^a-z0-9]+/g,"-"))}:null,L=seguraveis();
    const mega=nome&&/mega/i.test(nome)&&!r?.description?"Libera a Mega Evolução.":"";
    if(!troca(I,`<div class="cmp8-base ${nome?"":"vazio"}">${nome?img(cap,72):`<span></span>`}</div>
      <div class="cmp8-it"><small>Item segurado</small><h3>${E(nome||"Nenhum item")}</h3>${nome?`<p>${E(texto(r?.description||r?.desc)||mega||"Sem efeito registrado.")}</p>`:`<p>Toque num item da prateleira para entregar.</p>`}
        <div class="cmp8-acts">${nome?`<button type="button" class="cmp8-b" data-cp="guarda">Guardar na Mochila</button>`:""}<button type="button" class="cmp8-lk" data-cp="busca" aria-expanded="${busca!=null}">${busca!=null?"Fechar a busca":"Procurar outro item"}</button></div></div>
      <div class="cmp8-prat">${busca!=null?`<input type="search" class="cmp8-in" placeholder="Nome ou efeito" aria-label="Procurar item" value="${E(busca)}"><div class="cmp8-res"></div>`
        :`<small>Na sua Mochila</small><div class="cmp8-fila">${L.map(x=>`<button type="button" data-cp="da" data-id="${E(x.id)}" title="${E(x.name)}: ${E(texto(x.description))}">${img(x,40)}${x.qty>1?`<em>${x.qty}</em>`:""}<span>${E(x.name)}</span></button>`).join("")||`<p>Nenhum item para segurar na Mochila. <button type="button" class="cmp8-lk" data-it-open="shop">Ir à Loja</button></p>`}</div>`}</div>`))return;
    I.querySelectorAll("img").forEach(m=>{m.onerror=()=>{m.outerHTML=ico("bag",m.width||40);};});if(busca!=null)resultados();
  }
  let CATA=null;
  function resultados(){
    if(!CATA)try{CATA=[...POKEAPI_ITEM_BY_SLUG.values()].filter(i=>/^(held|berry|power)$/.test(U().groupOf(i))&&!/^Item registrado/.test(i.description||""));}catch(e){CATA=[];}
    const q=limpa(busca),L=CATA.filter(i=>!q||limpa(i.name+" "+i.description).includes(q)).sort((a,b)=>(limpa(b.name).startsWith(q)-limpa(a.name).startsWith(q))||a.name.localeCompare(b.name)).slice(0,24),bx=I.querySelector(".cmp8-res");
    bx.innerHTML=L.map(i=>`<button type="button" data-cp="poe" data-id="${E(i.apiName)}">${img({img:sprite(i.apiName)},40)}<span><b>${E(i.name)}</b><small>${E(texto(i.description))}</small></span></button>`).join("")||(q?`<button type="button" data-cp="livre"><span><b>${E(busca.trim())}</b><small>Usar este nome</small></span></button>`:"");
    bx.querySelectorAll("img").forEach(m=>{m.onerror=()=>{m.outerHTML=ico("bag",40);};});
  }
  function caiu(){const b=I.querySelector(".cmp8-base>*");if(b&&!calmo())b.animate([{transform:"translateY(-46px)"},{transform:"translateY(0) scaleY(.82)"},{transform:"translateY(-10px)"},{transform:"none"}],{duration:420,easing:"steps(9)"});}
  I.addEventListener("click",e=>{const b=e.target.closest("[data-cp]"),p=cur();if(!b||!p)return;const a=b.dataset.cp;
    if(a==="da"){const x=seguraveis().find(q=>q.id===b.dataset.id);if(x){U().giveTo(p,x);item();caiu();}}
    else if(a==="guarda"){U().takeFrom(p);item();}
    else if(a==="busca"){busca=busca==null?"":null;item();sfx("select");I.querySelector(".cmp8-in")?.focus({preventScroll:true});}
    else if(a==="poe"){try{registerOfficialItem(b.dataset.id,{equip:true});}catch(x){}const i=POKEAPI_ITEM_BY_SLUG.get(b.dataset.id);if(low(p.heldItem)!==low(i.name))poe("heldItem",i.name);busca=null;fecha();}
    else if(a==="livre"){poe("heldItem",busca.trim());busca=null;fecha();}
    function fecha(){U().reconcile?.(p);try{renderAll();saveState();}catch(x){}item();caiu();sfx("select");}
  });
  I.addEventListener("input",e=>{if(e.target.matches(".cmp8-in")){busca=e.target.value;resultados();I._h=null;}});

  /* ---------------- vínculo ---------------- */
  const COR=["..ooo.ooo..",".oxxxoxxxo.","oxhhxxxxxxo","oxhxxxxxxdo","oxxxxxxxxdo",".oxxxxxxdo.","..oxxxxdo..","...oxxdo...","....odo....",".....o....."];
  /* coração em pixel cheio até a coluna n (0 a 11) */
  const coracao=n=>{let r="";COR.forEach((l,y)=>{for(let x=0;x<l.length;x++){const c=l[x];if(c==="."||x&&l[x-1]===c&&(x<n)===(x-1<n))continue;let w=1;while(l[x+w]===c&&(x+w<n)===(x<n))w++;const f=c==="o"?"#181a24":x<n?{x:"#ff4f7e",h:"#ffb3c7",d:"#c42a57"}[c]:{x:"#4a5163",h:"#626a80",d:"#3a4050"}[c];r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${f}"/>`;}});return `<svg viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;};
  let foto="";
  function laco(){
    const p=cur();if(!p)return;outro(p);const v=Math.max(0,Math.min(255,Math.round(num(p.happiness)))),t=window.hhHappiness?.tierOf?.(v)||{label:"",line:"%s"},nome=(p.name||"Seu Pokémon").trim(),B=window.hhLife?.BOND||[];
    if(!V._h){V._h=1;V.innerHTML=`<button type="button" class="cmp8-cena" aria-label="Fazer carinho"><span class="cmp8-sol"></span><span class="cmp8-nuv"></span><span class="cmp8-chao"></span><img alt="" draggable="false"><span class="cmp8-voa"></span><em>Faça carinho</em></button>
      <div class="cmp8-lc"><div class="cmp8-lt"><div><small>Vínculo</small><h3></h3><p></p></div><div class="cmp8-num"><button type="button" data-fel="-5" aria-label="Tirar 5">−</button><input type="number" min="0" max="255" inputmode="numeric" aria-label="Felicidade, de 0 a 255"><button type="button" data-fel="5" aria-label="Somar 5">+</button></div></div>
        <div class="cmp8-cor"><div></div><input type="range" min="0" max="255" aria-label="Felicidade"></div><ul></ul><details><summary>O que aumenta a Felicidade</summary><p>Subir de nível dá 3. Andar na exploração dá 1 a cada 5 passos. Vencer batalhas lá dá 2, e descansar com o Kit de Acampamento, 5. Desmaiar tira 2.</p></details></div>`;}
    const $=s=>V.querySelector(s);let im="";try{im=displayPokemonImage(p)||"";}catch(e){}if(im!==foto||!$("img").src){foto=im;$("img").hidden=!im;if(im)$("img").src=im;}
    $("h3").textContent=t.label;$(".cmp8-lt p").textContent=t.line.replace("%s",nome);$(".cmp8-cor>div").innerHTML=Array.from({length:10},(_,i)=>coracao(Math.round(Math.max(0,Math.min(1,v/25.5-i))*11))).join("");
    for(const x of [$(".cmp8-num input"),$(".cmp8-cor input")])if(document.activeElement!==x||x.type==="range")x.value=v;
    $('[data-fel="-5"]').disabled=v<=0;$('[data-fel="5"]').disabled=v>=255;
    $("ul").innerHTML=B.map(b=>`<li class="${v>=b.min?"tem":""}">${coracao(v>=b.min?11:0)}<span><b>${E(b.label)}</b><small>${E(b.perk)}</small></span><em>${v>=b.min?"Liberado":`Faltam ${b.min-v}`}</em></li>`).join("");
  }
  const fel=v=>{poe("happiness",Math.max(0,Math.min(255,Math.round(num(v)))));laco();};
  let ult=0;
  function carinho(x,y){
    const p=cur(),t=performance.now();if(!p||t-ult<260)return;ult=t;if(num(p.happiness)<255)fel(num(p.happiness)+1);sfx("select");
    const im=V.querySelector("img"),vo=V.querySelector(".cmp8-voa"),r=V.querySelector(".cmp8-cena").getBoundingClientRect();if(calmo())return;
    im.animate([{transform:"none"},{transform:"scale(1.06,.93)"},{transform:"scale(.97,1.05) translateY(-7px)"},{transform:"none"}],{duration:300,easing:"steps(6)"});
    for(let i=0;i<3;i++){const h=document.createElement("i");h.innerHTML=coracao(11);h.style.left=`${x-r.left+(i-1)*17}px`;h.style.top=`${y-r.top-8}px`;h.style.animationDelay=`${i*60}ms`;vo.append(h);setTimeout(()=>h.remove(),900);}
  }
  /* toque ou esfregue */
  let esf=null;
  V.addEventListener("pointerdown",e=>{if(e.target.closest(".cmp8-cena")){esf={x:e.clientX,y:e.clientY,d:0};carinho(e.clientX,e.clientY);}});
  V.addEventListener("pointermove",e=>{if(!esf||!e.target.closest(".cmp8-cena"))return;esf.d+=Math.hypot(e.clientX-esf.x,e.clientY-esf.y);esf.x=e.clientX;esf.y=e.clientY;if(esf.d>60){esf.d=0;carinho(e.clientX,e.clientY);}});
  for(const n of ["pointerup","pointercancel"])addEventListener(n,()=>{esf=null;});
  V.addEventListener("click",e=>{const b=e.target.closest("[data-fel]");if(b){fel(num(cur()?.happiness)+num(b.dataset.fel));sfx("select");}else if(e.detail===0&&e.target.closest(".cmp8-cena")){const r=V.querySelector(".cmp8-cena").getBoundingClientRect();carinho(r.left+r.width/2,r.top+r.height/2);}});
  V.addEventListener("input",e=>{if(e.target.matches("input"))fel(e.target.value);});
  V.addEventListener("focusout",()=>setTimeout(laco,0));

  /* ---------------- diário ---------------- */
  const TIPO={moment:["Momento","star"],story:["História","leaf"],scar:["Cicatriz","heartbreak"],auto:["Registro","pokeball"]};
  let sel=null,ed=null,rasc={kind:"moment",title:"",text:""},filtro="";
  const dia=t=>window.hhLife.fmtDate(t),L=()=>window.hhLife;
  /* níveis seguidos viram uma linha só ("Do Lv. 10 ao 40") */
  function junta(p){
    const o=[];for(const e of [...L().diary(p)].sort((a,b)=>b.at-a.at)){const n=e.kind==="auto"&&/^Lv\. (\d+)$/.exec(e.title||"")?.[1],u=o.at(-1);if(n&&u?.lv){u.lv.push(num(n));u.ids.push(e.id);continue;}o.push({id:e.id,ids:[e.id],e,at:e.at,kind:e.kind,lv:n?[num(n)]:null});}
    return o.map(x=>{if(!x.lv)return {...x,t:x.e.title||TIPO[x.kind]?.[0]||"",x:x.e.text||""};const a=Math.min(...x.lv),b=Math.max(...x.lv);return {...x,t:a===b?`Lv. ${b}`:`Do Lv. ${a} ao ${b}`,x:a===b?x.e.text:`${p.name} passou pelos níveis ${[...x.lv].sort((q,w)=>q-w).join(", ").replace(/, (\d+)$/," e $1")}.`};});
  }
  function diario(){
    const p=cur();if(!p||!L()?.diary)return;outro(p);const qt=document.getElementById("ar8Diario"),n=L().diary(p).length;if(qt){qt.textContent=n;qt.hidden=!n;}const T=junta(p),F=T.filter(x=>!filtro||x.kind===filtro),a=sel&&T.find(x=>x.id===sel);if(sel&&!a)sel=null;
    const selo=x=>x.lv?`<span class="cmp8-selo lv">${Math.max(...x.lv)}</span>`:`<span class="cmp8-selo k-${E(x.kind)}">${ico(/evoluiu/i.test(x.t)?"star":TIPO[x.kind]?.[1]||"star",24)}</span>`;
    const pag=a&&!ed?`<article class="cmp8-ler"><header>${selo(a)}<div><time>${dia(a.at)}</time><h4>${E(a.t)}</h4></div></header><p>${E(a.x)||"Sem texto."}</p><div class="cmp8-acts"><button type="button" class="cmp8-b go" data-di="novo">Escrever</button>${a.ids.length===1?`<button type="button" class="cmp8-b" data-di="edita">Editar</button><button type="button" class="cmp8-lk" data-di="apaga">Apagar</button>`:""}</div></article>`
      :`<form class="cmp8-esc"><h4>${ed?"Editar registro":`O que aconteceu com ${E(p.name)}?`}</h4><div class="cmp8-tipos">${["moment","story","scar"].map(k=>`<button type="button" data-tipo="${k}" class="${rasc.kind===k?"on":""}" aria-pressed="${rasc.kind===k}">${ico(TIPO[k][1],20)}${TIPO[k][0]}</button>`).join("")}</div>
        <input class="cmp8-in" name="title" maxlength="80" placeholder="Título" aria-label="Título" value="${E(rasc.title)}"><textarea class="cmp8-in" name="text" rows="4" maxlength="1200" placeholder="Escreva aqui" aria-label="Texto">${E(rasc.text)}</textarea><div class="cmp8-acts"><button class="cmp8-b go">${ed?"Salvar":"Guardar no diário"}</button>${ed?`<button type="button" class="cmp8-lk" data-di="sai">Cancelar</button>`:""}</div></form>`;
    const foco=D.contains(document.activeElement)&&document.activeElement.name,html=`<div class="cmp8-pag esq"><header><h3>Diário</h3><nav aria-label="Filtrar">${[["","Tudo"],["moment","Momentos"],["story","Histórias"],["scar","Cicatrizes"]].map(([k,n])=>`<button type="button" data-fi="${k}" class="${filtro===k?"on":""}">${n}</button>`).join("")}</nav></header>
        ${F.length?`<ol>${F.map(x=>`<li><button type="button" data-ab="${E(x.id)}" class="${x.id===sel?"on":""}">${selo(x)}<span><b>${E(x.t)}</b><time>${dia(x.at)}</time></span></button></li>`).join("")}</ol>`:`<p class="cmp8-nada">${filtro?"Nada deste tipo ainda.":"O diário está em branco."}</p>`}</div><div class="cmp8-pag dir">${pag}</div>`;
    if(D._h===html)return;const rol=D.querySelector("ol")?.scrollTop||0;troca(D,html);
    const ol=D.querySelector("ol");if(ol)ol.scrollTop=rol;if(foco)D.querySelector(`[name=${foco}]`)?.focus({preventScroll:true});
  }
  const vira=()=>{const d=D.querySelector(".dir>*");if(d&&!calmo())d.animate([{transform:"perspective(900px) rotateY(-70deg)",transformOrigin:"left"},{transform:"none",transformOrigin:"left"}],{duration:260,easing:"steps(7)"});sfx("page");if(matchMedia("(max-width:820px)").matches)D.querySelector(".dir").scrollIntoView({block:"nearest",behavior:calmo()?"auto":"smooth"});};
  D.addEventListener("click",e=>{const b=e.target.closest("button"),p=cur();if(!b||!p)return;const x=b.dataset;
    if(x.fi!=null){filtro=x.fi;diario();sfx("select");}
    else if(x.ab){sel=sel===x.ab?null:x.ab;ed=null;diario();vira();}
    else if(x.tipo){rasc.kind=x.tipo;diario();sfx("select");}
    else if(x.di==="novo"){sel=null;ed=null;rasc={kind:"moment",title:"",text:""};diario();vira();D.querySelector("[name=title]")?.focus({preventScroll:true});}
    else if(x.di==="edita"){const r=L().diary(p).find(q=>q.id===sel);ed=sel;rasc={kind:r.kind,title:r.title||"",text:r.text||""};diario();vira();}
    else if(x.di==="sai"){ed=null;rasc={kind:"moment",title:"",text:""};diario();vira();}
    else if(x.di==="apaga"&&confirm("Apagar este registro do diário?")){p.diary=L().diary(p).filter(q=>q.id!==sel);sel=null;L().save();diario();vira();}
  });
  D.addEventListener("input",e=>{if(e.target.name in rasc)rasc[e.target.name]=e.target.value;});
  D.addEventListener("submit",e=>{e.preventDefault();const p=cur(),t=rasc.title.trim(),x=rasc.text.trim();if(!p)return;if(!t&&!x){D.querySelector("[name=title]")?.focus();try{showToast("Escreva alguma coisa.");}catch(q){}return;}
    if(ed){const r=L().diary(p).find(q=>q.id===ed);if(r)Object.assign(r,{kind:rasc.kind,title:t,text:x});sel=ed;ed=null;}
    else{L().addEntry(p,{kind:rasc.kind,title:t,text:x});sel=L().diary(p).at(-1).id;if(filtro&&filtro!==rasc.kind)filtro="";}
    rasc={kind:"moment",title:"",text:""};L().save();diario();vira();});

  const tudo=()=>{for(const f of [item,laco,diario])try{f();}catch(e){console.error(e);}};
  for(const v of ["hh:render","hh:pokemonchange"])document.addEventListener(v,tudo);
  document.getElementById("happiness")?.addEventListener("input",()=>setTimeout(laco,0));document.getElementById("heldItem")?.addEventListener("change",()=>setTimeout(item,0));
  window.hhCompanheiro={item,laco,diario};tudo();setTimeout(tudo,1500);
})();
