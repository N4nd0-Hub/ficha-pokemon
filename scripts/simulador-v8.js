/* =========================================================================
   Simulador do Pokédex GM (V8): a batalha do site com um time vindo de fora
   hhSim.luta({eu:[…],foe:[…],dbl,cena,clima,ia}) abre a luta de verdade
   hhSim.varias({eu,foe,n}) joga n lutas inteiras, computador × computador
   Um Pokémon: {name,types,baseStats,level,estilo,ability,abilityText,moves,img,item,megas,tera,species}
   ou {especie:"garchomp",level} para buscar um Pokémon oficial.
   ========================================================================= */
(()=>{
  "use strict";
  const S=window.hhSim;if(!S)return;
  const K=["hp","atk","def","spa","spd","spe"],SV=()=>window.hhArenaSurvival,A=()=>window.hhArena,espera=ms=>new Promise(r=>setTimeout(r,ms));
  const T=t=>{try{return normalizeTypeName(t);}catch(e){return t||"";}};
  /* 6 pontos por nível a partir do 6, no máximo 3 por nível no mesmo atributo */
  function pontos(level,estilo){
    const n=Math.max(0,(level-5)*6),teto=Math.max(0,(level-5)*3),w=(SV().BUILDS[estilo]||SV().BUILDS.balanced).w,out=Object.fromEntries(K.map(k=>[k,0]));
    for(let i=0;i<n;i++){let m=null,v=Infinity;for(const k of K){if(out[k]>=teto)continue;const q=(out[k]+1)/w[k];if(q<v){v=q;m=k;}}if(!m)break;out[m]++;}
    return out;
  }
  const soma=(b,p)=>Object.fromEntries(K.map(k=>[k,Math.max(1,Number(b?.[k]||0)+Number(p[k]||0))]));
  const golpe=m=>({name:m.name,type:T(m.type)||"Normal",category:/^s/i.test(m.category||"")&&/status/i.test(m.category)?"Status":/special|especial/i.test(m.category||"")?"Special":/phys|f[ií]s/i.test(m.category||"")?"Physical":"Status",power:Number(m.power||0),
    accuracy:m.alwaysHits||m.accuracy==null||m.accuracy===""?null:Number(m.accuracy),alwaysHits:!!m.alwaysHits,desc:String(m.text||m.description||m.desc||"").slice(0,900),...(Number(m.effectChance)>0?{effectChance:Number(m.effectChance)}:{}),...(m.tags?.length?{tags:m.tags.slice(0,12).map(x=>String(x).slice(0,40))}:{}),...(m.mechanic?{mechanic:m.mechanic}:{}),...(Number(m.priority)?{priority:Number(m.priority)}:{})});
  /* pontos escolhidos no Pokédex GM (m.pontos) ou pelo estilo; a Nature dá +1 por nível, como na ficha */
  function distribui(m,level){const p=m.pontos?Object.fromEntries(K.map(k=>[k,Math.max(0,Math.min(999,Math.round(Number(m.pontos[k])||0)))])):pontos(level,m.estilo);if(K.includes(m.nature))p[m.nature]+=level;return p;}
  let ordem=0;
  async function monta(m){
    const level=Math.max(1,Math.min(100,Number(m.level)||50));
    if(m.especie){const f=await SV().makeSpecies(m.especie,level,0,null,{build:m.estilo||"balanced"});return {...f,abilityText:A().abil(f.ability),fid:"s"+(++ordem),bond:0,gimmick:{megaForms:[],teraType:f.types[0]}};}
    const p=distribui(m,level),stats=soma(m.baseStats,p),types=(m.types||[]).map(T).filter(Boolean);
    const megas=(m.megas||[]).map(f=>{const st=soma(f.baseStats,p);return {name:f.name,types:(f.types||[]).map(T).filter(Boolean),stats:st,maxHp:st.hp,ability:f.ability||"",abilityText:String(f.abilityText||"").slice(0,900),img:f.img||m.img||""};});
    const moves=(m.moves||[]).filter(x=>x?.name).slice(0,5).map(golpe);
    return {name:m.name||"Fakemon",level,types:types.length?types:["Normal"],stats,maxHp:stats.hp,ability:m.ability||"",abilityText:String(m.abilityText||(m.ability?A().abil(m.ability):"")||"").slice(0,900),img:m.img||"",fid:"s"+(++ordem),bond:0,trigForm:null,...(m.formas?.length?{formas:m.formas.map(f=>({...f,types:(f.types||[]).map(T).filter(Boolean)}))}:{}),...(m.outraForma?{outraForma:{...m.outraForma,types:(m.outraForma.types||[]).map(T).filter(Boolean)}}:{}),
      gimmick:{megaForms:megas,teraType:T(m.tera)||types[0]||"Normal",crest:null},item:m.item?A().item(m.item)||{name:m.item,apiName:"",description:"",automation:null}:null,species:m.species||"",moves:moves.length?moves:[{name:"Struggle",type:"Normal",category:"Physical",power:50,accuracy:null,desc:""}]};
  }
  const times=async o=>Promise.all([Promise.all(o.eu.map(monta)),Promise.all(o.foe.map(monta))]);
  S.monta=monta;S.pontos=pontos;
  let ult=null,auto=0,vez=0;
  /* ao recomeçar, a luta antiga fecha calada: avisar o Pokédex GM faria ele cobrir a luta nova com a tela de montagem */
  let calado=false;
  const encerra=()=>{vez++;auto=0;if(A()?.sim.B)A().sim.fim();};
  S.fecha=encerra;
  S.auto=v=>{auto=v===undefined?!auto:!!v;pinta();return auto;};
  S.luta=async o=>{
    calado=true;try{encerra();}finally{calado=false;}const eu=vez;ult=o;let t,f;try{[t,f]=await times(o);}catch(e){if(eu===vez)try{S.aoFim?.({outcome:"erro"});}catch(_){}throw e;}if(eu!==vez)return false;
    const ok=await A().wild({sim:1,semPpg:1,time:t,foe:f[0],foes:f,trainer:o.dbl||f.length>1?"Time rival":f[0].name,scene:o.cena||"standard",weather:o.clima||"",dbl:!!o.dbl,ia:3,onEnd:r=>{auto=0;if(!calado)try{S.aoFim?.(r);}catch(e){}}});
    auto=!!o.auto;pinta();return ok;
  };
  S.denovo=()=>ult&&S.luta({...ult,auto});
  // o computador joga também pelo seu lado
  setInterval(()=>{
    const s=A()?.sim,B=s?.B;if(!auto||!B?.view||B.playing||B.queue?.length||B.intro)return;
    for(const p of s.pos("p1"))if(s.falta(p)&&!B.done?.has(p)){let a=null;try{a=SV().choose(B.state,s.engine,p,{...s.ai,nivel:3});}catch(e){}const n=B.state.sides[p];
      if(B.view.phase==="switch"){const i=n.team.findIndex((q,j)=>!q.fainted&&j!==n.active);a=a?.kind==="switch"?a:{kind:"switch",idx:i};}
      if(B.state.dbl&&a?.kind==="move"&&!a.target){const F=s.engine.foesOf(B.state,p).filter(x=>!B.state.sides[x].team[B.state.sides[x].active]?.fainted);if(F.length)a.target=F[0];}
      s.act(a||{kind:"move",idx:0},p);return;}
  },700);
  let barra=null;
  function pinta(){if(!barra){barra=document.createElement("div");barra.className="sim-barra";barra.innerHTML=`<button type="button" data-sim="auto"></button><button type="button" data-sim="denovo">↻ Recomeçar</button>`;document.body.appendChild(barra);barra.addEventListener("click",e=>{const k=e.target.closest("[data-sim]")?.dataset.sim;if(k==="auto")S.auto();if(k==="denovo")S.denovo();});}
    const b=barra.firstChild;b.textContent=auto?"❚❚ Eu jogo":"▶ Automático";b.classList.toggle("on",!!auto);}
  /* lutas inteiras sem tela, para medir força e achar erro */
  S.varias=async(o,aoAndar)=>{
    const n=Math.max(1,Math.min(200,o.n||40)),s=A().sim,[t,f]=await times(o),R={n:0,v:0,e:0,turnos:0,erros:[],golpes:{},vida:0},J=JSON.stringify;
    for(let i=0;i<n;i++){
      try{
        const b=s.engine.newBattle({id:"v"+i,format:6,damage:"matrix",slots:o.dbl&&t.length>1&&f.length>1?2:1,p1:{id:"a",name:"Seu time",team:JSON.parse(J(t))},p2:{id:"b",name:"Rival",team:JSON.parse(J(f))}});
        let k=0;for(;k<90&&b.phase!=="end";k++){
          for(const p of s.engine.posOf(b)){if(!s.engine.canAct(b,p))continue;let a=null;try{a=SV().choose(b,s.engine,p,{...s.ai,nivel:3});}catch(e){}
            if(b.dbl&&a?.kind==="switch"){const L=s.engine.benchOf(b,p);a=L.length?{kind:"switch",idx:L.includes(a.idx)?a.idx:L[0]}:null;}
            if(b.dbl&&a?.kind==="move"&&!a.target){const F=s.engine.foesOf(b,p).filter(x=>!b.sides[x].team[b.sides[x].active]?.fainted);if(F.length)a.target=F[Math.floor(Math.random()*F.length)];}
            if(a)s.engine.submit(b,p,a);
            if(!b.sides[p].pending){const q=b.sides[p],L=b.phase==="switch"?q.team.map((_,idx)=>({kind:"switch",idx})):[0,1,2,3,4].map(idx=>({kind:"move",idx})).concat({kind:"evade"});for(const x of L){s.engine.submit(b,p,x);if(b.sides[p].pending)break;}}}
          for(const e of s.engine.resolve(b)||[])if(e.k==="move"&&String(e.side).startsWith("p1")){const g=R.golpes[e.move]=R.golpes[e.move]||{usos:0};g.usos++;}
          b.events=[];
        }
        R.n++;R.turnos+=b.turn||k;if(b.phase!=="end"||!/^p[12]$/.test(b.winner||""))R.e++;else if(b.winner==="p1"){R.v++;R.vida+=b.sides.p1.team.reduce((a,q)=>a+(q.fainted?0:q.hp/q.maxHp),0)/b.sides.p1.team.length;}
      }catch(e){if(R.erros.length<5)R.erros.push(String(e.message||e));console.error("sim",e);}
      if(i%4===3){aoAndar?.(i+1,n);await espera(0);}
    }
    return {...R,pct:R.n?Math.round(100*R.v/R.n):0,turnos:R.n?Math.round(R.turnos/R.n*10)/10:0,vida:R.v?Math.round(100*R.vida/R.v):0,stats:{eu:t.map(x=>x.stats),foe:f.map(x=>({nome:x.name,...x.stats}))}};
  };
  S.cenas=()=>{try{return Object.entries(COMBAT_ARENAS).map(([v,o])=>({v,n:o.label}));}catch(e){return [];}};
  /* itens que dá para segurar, com ícone e efeito, para a escolha do Pokédex GM */
  S.itens=()=>{try{const U=window.hhItemsUI;return [...POKEAPI_ITEM_BY_SLUG.values()].filter(i=>/^(held|berry)$/.test(U.groupOf(i))&&!/^Item registrado/.test(i.description||"")).map(i=>({slug:i.apiName,nome:i.name,desc:String(i.description||"").replace(/^Segurad[oa]:\s*/,""),img:window.pokeApiItemSpriteUrl(i.apiName)}));}catch(e){return [];}};
  S.pronto=true;try{window.parent!==window&&window.parent.postMessage({hhSim:"pronto"},location.origin);}catch(e){}
})();
