/* Categorias do golpe: contato, soco, corte, mordida, som, pulso, vento, dança, bola e pó.
   A regra mora em arena-rules-v7.js (RULES.marcas); aqui ficam os selos e o seletor dos editores.
   O Pokédex GM abre este mesmo arquivo. window.hhMarcas = {lista, selos, nomes, alterna, resto, monta, ler, poe} */
(()=>{
  "use strict";
  const R=()=>window.hhArenaRules,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const DIZ={contato:"Encosta no alvo: Rough Skin, Rocky Helmet e afins reagem.",soco:"Iron Fist e Punching Glove valem.",corte:"Sharpness vale.",mordida:"Strong Jaw vale.",som:"Passa por Substitute; Soundproof anula; Punk Rock vale.",pulso:"Mega Launcher vale.",vento:"Wind Rider e Wind Power reagem.",danca:"Dancer reage.",bola:"Bulletproof anula.",po:"Grass, Overcoat e Safety Goggles são imunes."};
  const COR={contato:"#d9894a",soco:"#d3543f",corte:"#8fa6b8",mordida:"#b9574f",som:"#9a74c9",pulso:"#4d9fd6",vento:"#6fb7a6",danca:"#d66f9c",bola:"#5d7286",po:"#8aa84a"};
  const G={
    contato:["...##......","...##.##...","...##.##.#.","...##.##.##","...##.##.##",".#.########","###########",".##########","..########.","..########.","...######.."],
    soco:["...######..","..##.##.##.","..##.##.##.","..##.##.##.",".#########.","##......##.","##.#######.",".#########.","..#######..","...#####...","...#####..."],
    corte:[".........##","........###",".......###.","......###..",".....###...","....###....","#..###.....","##.##......",".###.......","..###......",".#..##....."],
    mordida:["###########","###########",".##.###.##.",".#..###..#.",".....#.....","...........",".....#.....",".#..###..#.",".##.###.##.","###########","###########"],
    som:["....#......","...##...#..","..###....#.","#####.#..##","#####..#.##","#####..#.##","#####..#.##","#####.#..##","..###....#.","...##...#..","....#......"],
    pulso:["...#####...","..#.....#..",".#..###..#.","#..#...#..#","#.#..#..#.#","#.#.###.#.#","#.#..#..#.#","#..#...#..#",".#..###..#.","..#.....#..","...#####..."],
    vento:["......###..",".....#...#.",".........#.","#########..","...........","###########","...........","#######....",".......#...",".......#...",".....##...."],
    danca:["....###....","....###....",".....#...##",".########..","#..###.....","#..###.....","...####....","..##..##...",".##....##..","##......##.","#........##"],
    bola:["...#####...","..#######..",".##..#####.","##..#######","##.########","###########","###########","###########",".#########.","..#######..","...#####..."],
    po:["..#.....#..",".......#...",".#..#.....#","......#....","..#.....#..","....##.....","...####..#.","..######...",".########..","##########.","###########"]};
  const icone=k=>`<svg class="mk8-i" viewBox="0 0 11 11" width="11" height="11" shape-rendering="crispEdges" aria-hidden="true">${(G[k]||[]).map((l,y)=>[...l.matchAll(/#+/g)].map(m=>`<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1"/>`).join("")).join("")}</svg>`;
  const nome=k=>R()?.MARCAS?.find(x=>x[0]===k)?.[1]||k;
  const lista=m=>{try{const S=R().marcas(m);return R().MARCAS.map(x=>x[0]).filter(k=>S.has(k));}catch(e){return [];}};
  const nomes=m=>lista(m).map(nome);
  const selos=m=>{const L=lista(m);return L.length?`<span class="mk8">${L.map(k=>`<span style="--mc:${COR[k]}" title="${esc(DIZ[k])}">${icone(k)}${esc(nome(k))}</span>`).join("")}</span>`:"";};
  /* etiquetas que não são categoria (Setup, Exclusivo…) */
  const resto=T=>(T||[]).filter(t=>!R()?.marcaDe?.(t));
  /* liga ou desliga uma categoria: guarda só o que difere do que o golpe já teria sozinho */
  function alterna(m,k){const tem=lista(m).includes(k),T=(m.tags||[]).filter(t=>R().marcaDe(t)?.[0]!==k),base=lista({...m,tags:T}).includes(k);return base===!tem?T:[...T,tem?"Sem "+nome(k).toLowerCase():nome(k)];}
  const F=new Map();
  /* seletor: el recebe os botões; dados() devolve {name,category,description}; muda(tags) avisa quem guarda */
  function monta(id,el,dados,{tags=[],muda}={}){
    estilo();const S={el,dados,muda,tags:[...tags]};F.set(id,S);
    el.classList.add("mk8-sel");el.onclick=e=>{const b=e.target.closest("[data-mk8]");if(!b)return;e.preventDefault();S.tags=alterna({...S.dados(),tags:S.tags},b.dataset.mk8);desenha(S);S.muda?.([...S.tags]);};
    desenha(S);return S;}
  function desenha(S){const on=lista({...S.dados(),tags:S.tags}),B=S.el.querySelectorAll("[data-mk8]");/* só troca o estado: redesenhar no meio do clique engoliria o botão */if(B.length){B.forEach(b=>b.setAttribute("aria-pressed",String(on.includes(b.dataset.mk8))));return;}S.el.innerHTML=(R()?.MARCAS||[]).map(([k,n])=>`<button type="button" data-mk8="${k}" aria-pressed="${on.includes(k)}" style="--mc:${COR[k]}" title="${esc(DIZ[k])}">${icone(k)}${esc(n)}</button>`).join("");}
  const ler=(id,p=[])=>F.has(id)?[...F.get(id).tags]:[...p],poe=(id,t=[])=>{const S=F.get(id);if(S){S.tags=[...(t||[])];desenha(S);}},atualiza=id=>{const S=F.get(id);if(S)desenha(S);};
  function estilo(){if(document.getElementById("mk8Css"))return;const s=document.createElement("style");s.id="mk8Css";s.textContent=`.mk8{display:flex;flex-wrap:wrap;gap:4px}.mk8>span,.mk8-sel button{display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:12px;line-height:1;color:#fff;background:color-mix(in srgb,var(--mc) 55%,#1a1e26);border:2px solid #0e1116;padding:4px 7px 4px 5px;border-radius:0;box-shadow:inset 0 2px 0 color-mix(in srgb,var(--mc) 80%,#fff)}.mk8-i{fill:currentColor;flex:none}.mk8-sel{display:flex;flex-wrap:wrap;gap:6px}.mk8-sel button{cursor:pointer;min-height:32px;padding:6px 9px 6px 7px;font-size:13px}.mk8-sel button[aria-pressed=false]{background:#2a303b;color:#a9b2bf;box-shadow:inset 0 -2px 0 #1c212a}.mk8-sel button:hover{filter:brightness(1.15)}.mk8-sel button:focus-visible{outline:2px solid #ffd34d;outline-offset:2px}.mk8-tit{display:block;margin:0 0 6px}.mk8-campo,.mk8-campo+.field{grid-column:1/-1!important}.mk8-campo>.mk8-sel{padding:0;margin:0;border:0;background:none;box-shadow:none;min-height:0}@media(max-width:700px){.mk8-sel button{min-height:40px}}`;document.head.append(s);}
  window.hhMarcas={lista,nomes,selos,alterna,resto,monta,ler,poe,atualiza,estilo,nome,icone};
  /* editores da Ficha: golpe novo, golpe da memória e treino */
  function editor(id,pre,antes,campos){
    const ref=document.getElementById(antes);if(!ref||document.getElementById("mk8_"+id))return;const f=ref.closest(".field")||ref.parentElement,d=document.createElement("div");d.className="field wide wide-edit mk8-campo";d.innerHTML=`<label class="mk8-tit">Conta como</label><div id="mk8_${id}" role="group" aria-label="Categorias do golpe"></div>`;f.before(d);
    const v=c=>document.getElementById(campos[c])?.value||"";monta(id,d.lastChild,()=>({name:v("name"),category:v("category"),description:v("description")}));
    for(const c in campos){const el=document.getElementById(campos[c]);el?.addEventListener("input",()=>atualiza(id));el?.addEventListener("change",()=>atualiza(id));}
  }
  function boot(){estilo();
    editor("memory","move","moveDescription",{name:"moveName",category:"moveCategory",description:"moveDescription"});
    editor("edit","editMove","editMoveDescription",{name:"editMoveName",category:"editMoveCategory",description:"editMoveDescription"});
    editor("training","training","trainingDescription",{name:"trainingMoveName",category:"trainingCategory",description:"trainingDescription"});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
