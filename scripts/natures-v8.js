/* ============================================================
   V8 — Escolher a Nature: uma roda com os seis atributos (toque em quem sobe e depois
   em quem desce, ou arraste de um para o outro), a prévia do que muda no Pokémon,
   as que combinam com ele e a lista completa. O campo original (#pokemonNature)
   continua sendo quem grava.
   ============================================================ */
(function(){
  "use strict";
  const C=window.hhStatContas;if(!C||typeof POKEMON_NATURES==="undefined")return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},cur=()=>{try{return current;}catch(e){return null;}};
  const NM={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Ataque Especial",spd:"Defesa Especial",spe:"Velocidade"},CU={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Atq. Esp.",spd:"Def. Esp.",spe:"Veloc."},COR={hp:"#4fe36f",atk:"#ff9538",def:"#5c98ff",spa:"#bd7dff",spd:"#5cdcf4",spe:"#ffd84a"};
  /* ícones 11 × 11: k contorno, c cor, w brilho, d sombra */
  const PX={hp:["...........",".kkk...kkk.","kwwck.kccck","kwccckccccck".slice(0,11),"kccccccccck","kccccccccdk",".kcccccccdk".slice(0,11),"..kccccdk..","...kccdk...","....kdk....",".....k....."],
    atk:["........kkk",".......kwck","......kwcck",".....kwcck.","....kwcck..","kk.kwcck...","kckwcck....",".kccck.....",".kkcck.....","kdkkkck....","kkk..kk...."],
    def:["kkkkkkkkkkk","kwwwwcccccK".toLowerCase(),"kwcccccccdk","kwcccwcccdk","kwccwwwccdk","kwcccwcccdk","kwcccccccdk",".kccccccdk.","..kccccdk..","...kccdk...","....kkk...."],
    spa:[".....k.....","....kwk....","....kwk....","kkkkwwckkkk",".kwwwwccck.","..kwwcccck.".slice(0,11),"..kwccccdk.","..kccccdk..",".kccckccdk.",".kcck.kcdk.",".kkk...kkk."],
    spd:["...kkkkk...",".kkwwccckk.",".kwwccccdk.","kwwckkkccdk","kwckwwckcdk","kcckwcckcdk","kcckccckddk","kccckkkcddk",".kccccccdk.",".kkcccddkk.","...kkkkk..."],
    spe:["...kkkkk...","...kwcck...","...kwcck...","k..kwcck...","kk.kwccck..","kwkkwcccck.",".kwkwccccck",".kkkcccccdk","..kddddddk.","..kkkkkkkk.","..........."]};
  const icone=(k,z=30,cor=COR[k])=>{const G=PX[k];let s="";G.forEach((l,y)=>[...l].forEach((c,x)=>{const f=c==="k"?"#15161f":c==="c"?cor:c==="w"?"#ffffff":c==="d"?`color-mix(in srgb,${cor} 62%,#15161f)`:"";if(f)s+=`<rect x="${x}" y="${y}" width="1.04" height="1.04" style="fill:${f}"/>`;}));return `<svg class="rn8-ic" viewBox="0 0 11 11" width="${z}" height="${z}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;};
  window.hhStatIcone=icone;
  const K=C.KEYS,acha=(a,b)=>POKEMON_NATURES.find(z=>z.plus===a&&z.minus===b),por=nome=>POKEMON_NATURES.find(z=>z.name.toLowerCase()===String(nome||"").toLowerCase())||null;
  const POS=K.map((_,i)=>{const a=-Math.PI/2+i*Math.PI/3;return [50+Math.cos(a)*36,50+Math.sin(a)*37];});
  let box=null,pid=null,plus="",prev=null,arrasta=null;
  const sel=()=>document.getElementById("pokemonNature");
  const usa=()=>{const p=cur();return por(p?.natureName);};
  function aplica(nome){const s=sel();if(!s)return;const o=[...s.options].find(q=>q.value===nome);if(!o)return;if(s.value!==nome||(cur()?.natureName||"")!==nome){s.value=nome;s.dispatchEvent(new Event("change",{bubbles:true}));s.dispatchEvent(new Event("input",{bubbles:true}));sfx("page");try{typeof renderStats==="function"&&renderStats();window.renderSummaryScreen?.();}catch(e){}}prev=null;plus="";pinta();box?.querySelector(".rn8-nome")?.classList.add("bate");}
  function escolhe(a,b){const z=acha(a,b);if(!z){sfx("cancel");return false;}prev=z;plus="";sfx("select");pinta();return true;}
  function roda(z){
    const ativo=plus?{plus,minus:""}:z||{},p1=ativo.plus?POS[K.indexOf(ativo.plus)]:null,p2=ativo.minus?POS[K.indexOf(ativo.minus)]:null;let seta="";
    if(p1&&p2){const dx=p2[0]-p1[0],dy=p2[1]-p1[1],L=Math.hypot(dx,dy),n=Math.round((L-26)/5.2),ux=dx/L,uy=dy/L;for(let i=0;i<=n;i++){const t=13+i*(L-26)/n,x=p1[0]+ux*t,y=p1[1]+uy*t;seta+=`<rect x="${(x-1.3).toFixed(1)}" y="${(y-1.3).toFixed(1)}" width="2.6" height="2.6" style="--i:${i};fill:color-mix(in srgb,${COR[ativo.minus]} ${Math.round(100*i/n)}%,${COR[ativo.plus]})"/>`;}}
    return `<div class="rn8-roda${plus?" espera":""}"><svg class="rn8-fio" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${POS.map(q=>q.join()).join(" ")}"/><g>${seta}</g><line class="rn8-solta" x1="0" y1="0" x2="0" y2="0"/></svg>
      ${K.map((k,i)=>{const s=ativo.plus===k?"sobe":ativo.minus===k?"desce":"",nao=plus&&plus!==k&&!acha(plus,k);return `<button type="button" class="rn8-orb ${s}" data-orb="${k}" ${nao?"disabled":""} style="left:${POS[i][0]}%;top:${POS[i][1]}%;--c:${COR[k]}" aria-label="${NM[k]}${s==="sobe"?", sobe":s==="desce"?", desce":""}">${icone(k,34)}<b>${CU[k]}</b>${s?`<i>${s==="sobe"?"▲":"▼"}</i>`:""}</button>`;}).join("")}
      <div class="rn8-meio">${plus?`<small>▲ ${CU[plus]}</small><b>Quem desce?</b>`:z?`<small>${usa()===z?"Em uso":"Prévia"}</small><b class="rn8-nome">${E(z.name)}</b>${z.plus?"":"<small>Neutra</small>"}`:`<b>Quem sobe?</b>`}</div></div>
      <p class="rn8-dica">${plus?"Agora toque em quem desce.":"Toque em quem sobe e depois em quem desce. Também dá para arrastar."}</p>`;}
  function painel(z,p){
    const u=usa(),lv=Math.max(1,Number(p?.level)||1),novo=C.troca(p,z||{}),mx=Math.max(120,...K.map(k=>Math.max(novo[k],Number(p?.stats?.[k])||0)));
    const barras=K.map(k=>{const a=Number(p?.stats?.[k])||0,b=novo[k],d=b-a;return `<li style="--c:${COR[k]}">${icone(k,18)}<span>${CU[k]}</span><i class="rn8-b"><i style="width:${100*Math.min(a,b)/mx}%"></i>${d?`<em class="${d>0?"mais":"menos"}" style="width:${100*Math.abs(d)/mx}%"></em>`:""}</i><b>${b}</b><small class="${d>0?"mais":d<0?"menos":""}">${d?(d>0?"+":"−")+Math.abs(d):""}</small></li>`;}).join("");
    const muda=z!==u;
    return `<div class="rn8-topo"><div><small>${!z?"Sem Nature":muda?"Prévia":"Nature em uso"}</small><h4>${z?E(z.name):"Escolha uma Nature"}</h4></div>${muda&&z?`<button type="button" class="rn8-usar" data-usar="${E(z.name)}">Usar ${E(z.name)}</button>`:z?`<button type="button" class="rn8-tirar" data-usar="">Tirar</button>`:""}</div>
      ${z?.plus?`<div class="rn8-ef"><p style="--c:${COR[z.plus]}">${icone(z.plus,26)}<span><b>▲ ${NM[z.plus]}</b>+1 por nível, sempre. No Lv. ${lv}: <strong>+${lv}</strong></span></p><p style="--c:${COR[z.minus]}">${icone(z.minus,26)}<span><b>▼ ${NM[z.minus]}</b>−1 a cada nível em que receber pontos</span></p></div>`:z?`<div class="rn8-ef um"><p style="--c:#9aa6bc"><span><b>Neutra</b>Nenhum atributo ganha nem perde pontos.</span></p></div>`:`<div class="rn8-ef um"><p style="--c:#9aa6bc"><span><b>▲ e ▼</b>Um atributo ganha +1 por nível, sempre. Outro perde 1 quando recebe pontos.</span></p></div>`}
      <ul class="rn8-st">${barras}</ul>
      <div class="rn8-comb"><small>Combina com ${E(p?.name||"ele")}</small><div>${C.combina(p,POKEMON_NATURES).map(({z:q,w})=>`<button type="button" class="${q===z?"on":""}" data-ver="${E(q.name)}"><b>${E(q.name)}</b><em><u style="--c:${COR[q.plus]}">▲ ${CU[q.plus]}</u><u style="--c:${COR[q.minus]}">▼ ${CU[q.minus]}</u></em><span>${E(w)}</span></button>`).join("")}</div></div>`;}
  function lista(z){const u=usa(),b=q=>`<button type="button" class="${q===z?"on":""}${q===u?" uso":""}" data-ver="${E(q.name)}" title="${E(q.name)}${q.minus?`: −${NM[q.minus]}`:""}"><b>${E(q.name)}</b>${q.minus?`<u style="--c:${COR[q.minus]}">▼ ${CU[q.minus]}</u>`:""}</button>`;
    return K.map(k=>{const L=POKEMON_NATURES.filter(q=>q.plus===k).sort((a,c)=>K.indexOf(a.minus)-K.indexOf(c.minus));return L.length?`<div class="rn8-col" style="--c:${COR[k]}"><h5>${icone(k,20,"#f4f6fb")}▲ ${CU[k]}</h5>${L.map(b).join("")}</div>`:"";}).join("")+`<div class="rn8-col neutras" style="--c:#aab4c6"><h5>Neutras</h5>${POKEMON_NATURES.filter(q=>!q.plus).map(b).join("")}</div>`;}
  function pinta(){
    const slot=document.querySelector('.np-slot[data-slot="nature"]'),p=cur();if(!slot||!p||!sel())return;
    // fora da tela espera a página abrir; igual ao que já está, não refaz
    if(window.hhDefer?.("page1",pinta))return;
    const chave=JSON.stringify([p.id,p.name,p.natureName,p.level,p.stats,p.baseStats,p.natureBonus,plus,prev?.name,(p.moves||[]).filter(m=>m?.active).map(m=>[m.power,m.category])]);if(box&&slot.contains(box)&&box.dataset.c===chave)return;
    if(!box||!slot.contains(box)){slot.querySelector(".p8-nat")?.remove();box=document.createElement("div");box.className="rn8";slot.prepend(box);liga();}
    if(pid!==p.id){pid=p.id;plus="";prev=null;}
    const z=prev||usa(),h=`<div class="rn8-cima"><div class="rn8-esq">${roda(z)}</div><div class="rn8-dir">${painel(z,p)}</div></div><details class="rn8-todas" ${aberta?"open":""}><summary>Todas as Natures <em>${POKEMON_NATURES.length}</em></summary><div class="rn8-lista">${lista(z)}</div></details>`;
    box.dataset.c=chave;const f=box.contains(document.activeElement)?document.activeElement:null,k=f&&["orb","ver","usar"].find(q=>f.dataset?.[q]!==undefined),v=k&&f.dataset[k],y=box.querySelector(".rn8-lista")?.scrollLeft;box.innerHTML=h;if(k)box.querySelector(`[data-${k}="${v}"]`)?.focus({preventScroll:true});if(y)box.querySelector(".rn8-lista").scrollLeft=y;}
  let aberta=innerWidth>760;
  function liga(){
    box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.usar!==undefined){aplica(b.dataset.usar);return;}
      if(b.dataset.ver){prev=por(b.dataset.ver);plus="";sfx("select");pinta();return;}
      if(b.dataset.orb){if(arrasta?.fez){arrasta=null;return;}const k=b.dataset.orb;if(!plus){plus=k;sfx("select");pinta();}else if(plus===k){plus="";sfx("cancel");pinta();}else escolhe(plus,k);}});
    box.addEventListener("toggle",e=>{if(e.target.matches(".rn8-todas"))aberta=e.target.open;},true);
    const xy=e=>{const r=box.querySelector(".rn8-roda").getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];};
    box.addEventListener("pointerdown",e=>{const o=e.target.closest("[data-orb]");arrasta=o?{k:o.dataset.orb,x:e.clientX,y:e.clientY,fez:0}:null;});
    box.addEventListener("pointermove",e=>{if(!arrasta||!e.buttons)return;if(!arrasta.fez&&Math.hypot(e.clientX-arrasta.x,e.clientY-arrasta.y)<9)return;arrasta.fez=1;const q=POS[K.indexOf(arrasta.k)],[x,y]=xy(e),l=box.querySelector(".rn8-solta");if(l){l.setAttribute("x1",q[0]);l.setAttribute("y1",q[1]);l.setAttribute("x2",x);l.setAttribute("y2",y);l.style.stroke=COR[arrasta.k];l.classList.add("on");}
      const d=document.elementFromPoint(e.clientX,e.clientY)?.closest?.("[data-orb]");box.querySelectorAll(".rn8-orb.alvo").forEach(z=>z.classList.remove("alvo"));if(d&&d.dataset.orb!==arrasta.k&&acha(arrasta.k,d.dataset.orb))d.classList.add("alvo");});
    window.addEventListener("pointerup",e=>{if(!arrasta?.fez)return;const d=document.elementFromPoint(e.clientX,e.clientY)?.closest?.("[data-orb]"),k=arrasta.k;box.querySelector(".rn8-solta")?.classList.remove("on");box.querySelectorAll(".alvo").forEach(z=>z.classList.remove("alvo"));if(d&&d.dataset.orb!==k)escolhe(k,d.dataset.orb);setTimeout(()=>{arrasta=null;},0);});
  }
  document.addEventListener("change",e=>{if(e.target.id==="pokemonNature")setTimeout(()=>{prev=null;pinta();},0);});
  window.hhNatures={pinta,_:{escolhe,aplica,ver:n=>{prev=por(n);pinta();}}};
})();
