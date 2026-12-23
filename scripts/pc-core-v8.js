/* =========================================================================
   V8 — Regras do PC de Pokémon (sem tela)
   A Equipe é a ordem dos Pokémon em state.pokemon. Nas caixas cada um guarda
   o próprio lugar em p.pc={b:caixa,s:espaço}; quem não tem lugar (capturado,
   recebido, vindo de ficha antiga) vai para o primeiro espaço livre.
   ========================================================================= */
(function(root){
  "use strict";
  const SIZE=30,TEAM=6,MAX=24;
  const WALLS=["floresta","praia","caverna","neve","vulcao","noite","cidade","laboratorio"];
  const inTeam=p=>(p.storageGroup||"team")==="team";
  const team=st=>st.pokemon.filter(inTeam);
  const boxed=st=>st.pokemon.filter(p=>!inTeam(p));
  /* nomes e papéis de parede ficam na ficha do treinador, então vão junto no backup */
  function boxes(st){
    st.trainer=st.trainer||{};const t=st.trainer;
    if(!t.pc||typeof t.pc!=="object"||!Array.isArray(t.pc.boxes))t.pc={boxes:[]};
    const need=Math.max(3,Math.ceil(boxed(st).length/SIZE));
    while(t.pc.boxes.length<Math.min(MAX,need))t.pc.boxes.push(blank(t.pc.boxes.length));
    return t.pc.boxes;
  }
  const blank=i=>({n:`Caixa ${i+1}`,w:WALLS[i%WALLS.length]});
  function layout(st){
    const B=boxes(st),grid=B.map(()=>Array(SIZE).fill(null)),lost=[];
    for(const p of boxed(st)){const c=p.pc;
      if(c&&Number.isInteger(c.b)&&Number.isInteger(c.s)&&grid[c.b]&&c.s>=0&&c.s<SIZE&&!grid[c.b][c.s])grid[c.b][c.s]=p;else lost.push(p);}
    for(const p of lost){
      let b=grid.findIndex(g=>g.includes(null));
      if(b<0){B.push(blank(B.length));grid.push(Array(SIZE).fill(null));b=grid.length-1;}
      const s=grid[b].indexOf(null);grid[b][s]=p;p.pc={b,s};
    }
    return grid;
  }
  function setTeam(st,list){const rest=st.pokemon.filter(p=>!list.includes(p));st.pokemon=[...list,...rest];}
  /* dest: {team:índice} | {b,s} | {b} (primeiro espaço livre). Ocupado = trocam de lugar. */
  function place(st,p,dest){
    const grid=layout(st),T=team(st),from=T.indexOf(p);
    if("team" in dest){
      const q=T[dest.team];
      if(q===p)return {ok:false};
      if(from>=0){if(q){T[from]=q;T[dest.team]=p;}else{T.splice(from,1);T.push(p);}setTeam(st,T);return {ok:true,swap:q||null};}
      if(q){q.storageGroup="box";q.pc={...p.pc};p.storageGroup="team";T[dest.team]=p;setTeam(st,T);return {ok:true,swap:q};}
      if(T.length>=TEAM)return {ok:false,why:"A equipe já tem seis Pokémon. Solte em cima de um deles para trocar."};
      p.storageGroup="team";T.push(p);setTeam(st,T);return {ok:true};
    }
    const g=grid[dest.b];if(!g)return {ok:false};
    let s=dest.s;
    if(s==null){if(from<0&&p.pc?.b===dest.b)return {ok:false};s=g.indexOf(null);if(s<0)return {ok:false,why:"Essa caixa está cheia."};}
    const q=g[s];if(q===p)return {ok:false};
    if(q){
      if(from>=0){q.storageGroup="team";T[from]=q;p.storageGroup="box";p.pc={b:dest.b,s};setTeam(st,T);return {ok:true,swap:q};}
      q.pc={...p.pc};
    }
    p.storageGroup="box";p.pc={b:dest.b,s};return {ok:true,swap:q||null};
  }
  const SORT={
    level:(a,b)=>Number(b.level||0)-Number(a.level||0),
    name:(a,b)=>String(a.name||"").localeCompare(String(b.name||""),"pt-BR"),
    dex:(a,b)=>(Number(String(a.dex||"").replace(/\D/g,""))||9999)-(Number(String(b.dex||"").replace(/\D/g,""))||9999),
    type:(a,b)=>String(a.type1||"~").localeCompare(String(b.type1||"~"))||String(a.type2||"").localeCompare(String(b.type2||"")),
    fav:(a,b)=>!!b.favorite-!!a.favorite
  };
  /* arruma uma caixa (b) ou todas (b=null). key "pack" só fecha os buracos. Devolve como desfazer. */
  function sort(st,key,b=null){
    const grid=layout(st),before=boxed(st).map(p=>[p,{...p.pc}]),f=SORT[key];
    const run=(list,at)=>{if(f)list=list.map((p,i)=>[p,i]).sort((x,y)=>f(x[0],y[0])||SORT.name(x[0],y[0])||x[1]-y[1]).map(x=>x[0]);list.forEach((p,i)=>{p.pc=at(i);});};
    if(b==null)run(grid.flat().filter(Boolean),i=>({b:Math.floor(i/SIZE),s:i%SIZE}));
    else run(grid[b].filter(Boolean),i=>({b,s:i}));
    return ()=>{for(const [p,c] of before)if(!inTeam(p))p.pc=c;};
  }
  function addBox(st){const B=boxes(st);if(B.length>=MAX)return -1;B.push(blank(B.length));return B.length-1;}
  /* só remove caixa vazia; as seguintes andam uma casa */
  function removeBox(st,b){
    const grid=layout(st),B=boxes(st);if(B.length<=1||!grid[b]||grid[b].some(Boolean))return false;
    B.splice(b,1);boxed(st).forEach(p=>{if(p.pc.b>b)p.pc={...p.pc,b:p.pc.b-1};});return true;
  }
  const api={SIZE,TEAM,MAX,WALLS,inTeam,team,boxed,boxes,layout,place,sort,addBox,removeBox};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.hhPcCore=api;
})(typeof window!=="undefined"?window:globalThis);
