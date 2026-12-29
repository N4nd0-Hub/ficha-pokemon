/* =========================================================================
   Novidades — V8. O Pory conta o que mudou na aba Pokémon, uma novidade por
   vez. Lido (ou guardado), o cartão voa para a Enciclopédia, onde a aba
   Novidades guarda todos os patches. Textos: scripts/novidades-data-v8.js.
   Visual: styles/novidades-v8.css. Animações: assets/webp/pory/pory.webp.
   ========================================================================= */
(()=>{
  "use strict";
  const P=window.HH_PATCHES,AN=window.hhPoryAnim;if(!P?.length||!AN||typeof state==="undefined")return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const calmo=()=>document.documentElement.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion: reduce)").matches,sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const TIPO={novo:"Novo",melhor:"Melhorou",regra:"Regra",certo:"Corrigido"},NOME={novo:["novidade","novidades"],melhor:["melhoria","melhorias"],regra:["regra","regras"],certo:["correção","correções"]},atual=P.find(p=>!p.quieto)||P[0]; // "quieto": só na Enciclopédia, o Pory não avisa
  /* ---------- lido: na ficha (vai no backup) e no aparelho ---------- */
  const K="hh_patch_lido",guardado=()=>{try{return localStorage.getItem(K)||"";}catch(e){return "";}},num=v=>{const q=String(v||"").split(/[/.]/).map(Number);return q.length===3?q[0]*1e6+q[1]*1e3+q[2]:0;},lido=()=>Math.max(num(state.patchLido),num(guardado()))>=num(atual.id);
  const marca=()=>{state.patchLido=atual.id;try{localStorage.setItem(K,atual.id);}catch(e){}try{debouncedSave();}catch(e){}};
  /* ---------- ícones 11 × 11 ---------- */
  const IC={
    novo:["#ffd84c","#a8640c",["....###....","....#+#....","....#+#....","#####+#####","#+++++++++#",".##+++++##.","..#+++++#..",".#+++++++#.",".#++###++#.","#++#...#++#","###.....###"]],
    melhor:["#8cf08c","#1c6c3c",[".....#.....","....#+#....","...#+++#...","..#+++++#..",".#+++++++#.","####+++####","...#+++#...","...#####...","...........","...#####...","...#####..."]],
    regra:["#fff0c4","#84502c",["..########.",".#++++++++#","#+######++#","#+++++++++#","#+#####+++#","#+++++++++#","#+######++#","#+++++++++#","#+####++##.","#+++++##...","#######...."]],
    certo:["#8ce4ff","#1c5c94",["........###",".......#++#","......#++#.",".....#++##.","##..#++#...","#+##++#....","#++++#.....",".#++#......","..##.......","...........","..........."]]};
  const ico=k=>{const [a,b,L]=IC[k];return `<img class="nv-ic" alt="" width="33" height="33" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" shape-rendering="crispEdges">${L.map((l,y)=>[...l].map((c,x)=>c==="."?"":`<path fill="${c==="+"?a:b}" d="M${x} ${y}h1v1h-1z"/>`).join("")).join("")}</svg>`)}">`;};
  /* ---------- o Pory num canvas ---------- */
  let folha=null;
  function pory(cv,nome){
    if(!folha){folha=new Image();folha.src="assets/webp/pory/pory.webp?v=20261224bf1";}
    const g=cv.getContext("2d"),X=12,Y=12,q={n:"parado",t0:performance.now(),fila:null};let ult="",id=0;
    q.faz=(n,dep)=>{q.n=AN[n]?n:"parado";q.t0=performance.now();q.fila=dep||null;};q.faz(nome||"parado");
    const passo=t=>{if(!cv.isConnected&&q.viu){cancelAnimationFrame(id);return;}if(cv.isConnected)q.viu=true;id=requestAnimationFrame(passo);if(!folha.complete||!folha.naturalWidth||!cv.offsetWidth)return;
      const [l,c,f,rep]=AN[q.n],k=(t-q.t0)/1000;let i=calmo()?0:Math.floor(Math.max(0,k)*f);if(!rep&&i>=c){if(q.fila)q.faz(q.fila);i=c-1;}i%=c;const s=q.n+i;if(s===ult)return;ult=s;g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);g.drawImage(folha,i*128+X,l*128+Y,cv.width,cv.height,0,0,cv.width,cv.height);};
    id=requestAnimationFrame(passo);return q;
  }
  /* leva até onde a novidade está */
  function vai(ir){
    const aba=p=>(document.querySelector(`.tab[data-page="${p}"]`)||document.querySelector(`[data-mobile-page="${p}"]`))?.click();
    if(/^page/.test(ir))return aba(ir);aba("page4");setTimeout(()=>{if(ir==="dominios"||ir==="novidades")document.querySelector(`#page4 [data-en9="${ir}"]`)?.click();else window.hhEncy?.abre(ir);document.querySelector("#page4 .en9-visor")?.scrollIntoView({block:"start"});},160);
  }
  const irB=(ir,c)=>ir?`<button type="button" class="${c}" data-nv="ir" data-v="${E(ir)}">Ver</button>`:"";

  /* ---------- aba da Enciclopédia ---------- */
  const conta=p=>Object.keys(TIPO).map(k=>[k,p.itens.filter(i=>i[0]===k).length]).filter(x=>x[1]);
  function html(id){
    const p=P.find(x=>x.id===id)||atual;
    return `<div class="en9-reg nv"><nav class="nv-lista" aria-label="Patches">${P.map(x=>`<button type="button" class="en9-bt" data-en9="patch" data-v="${x.id}" aria-pressed="${x===p}"><b>${x.id}</b><small>${E(x.nome)}</small></button>`).join("")}</nav>
      <header class="en9-capa nv-capa" style="--tc:#3cb4f0;--te:#0a1e40"><canvas class="nv-pory" width="104" height="104" data-nv="cutuca" role="img" aria-label="Pory"></canvas><div><h2>Patch ${p.id}</h2><p>${E(p.nome)}, ${p.data}</p><p class="nv-conta">${conta(p).map(([k,n])=>`<span class="${k}">${n} ${NOME[k][n>1?1:0]}</span>`).join("")}</p></div></header>
      ${conta(p).map(([k])=>`<section class="en9-cx nv-gr ${k}"><h4>${ico(k)}${TIPO[k]}</h4><ul>${p.itens.filter(i=>i[0]===k).map(([,t,x,ir])=>`<li><div><b>${E(t)}</b><p>${E(x)}</p></div>${ir==="novidades"?"":irB(ir,"en9-bt")}</li>`).join("")}</ul></section>`).join("")}</div>`;
  }
  function monta(R){const c=R.querySelector(".nv-pory");if(c)c._q=pory(c,"leitura");}
  document.getElementById("page4")?.addEventListener("click",e=>{const b=e.target.closest("[data-nv]");if(!b)return;if(b.dataset.nv==="ir")vai(b.dataset.v);else graca(b);});
  const GR=["giro","cambalhota","borracha","careta","espirro","tombo","bugou"];let gi=0;
  const graca=c=>{sfx("select");c._q?.faz(GR[gi++%GR.length],c._base||"parado");};

  /* ---------- cartão na aba Pokémon ---------- */
  let card=null,i=-1,q=null,dig=0;
  const FALA=["fala","feliz","leitura","amor","danca"];
  function escreve(el,t){clearInterval(dig);if(calmo()){el.textContent=t;return;}el.innerHTML=`<span>${E(t)}</span>`;const s=el.firstChild;s.textContent="";const resto=document.createElement("i");resto.textContent=t;el.append(resto);let k=0;dig=setInterval(()=>{k+=2;s.textContent=t.slice(0,k);resto.textContent=t.slice(k);if(k>=t.length)clearInterval(dig);},22);}
  function tela(){
    const n=atual.itens.length,b=card.querySelector(".nv-txt"),x=i>=0?atual.itens[i]:null;card.dataset.fase=i<0?"oi":i<n?"le":"fim";
    if(x){
      b.innerHTML=`<header><span class="nv-tag ${x[0]}">${ico(x[0])}${TIPO[x[0]]}</span><small>${i+1} de ${n}</small></header><h3>${E(x[1])}</h3><p aria-live="polite"></p>
        <div class="nv-pips" aria-hidden="true">${atual.itens.map((_,k)=>`<i class="${k<i?"foi":k===i?"on":""}"></i>`).join("")}</div>
        <footer><button type="button" class="nv-bt" data-nv="volta" ${i?"":"disabled"}>Voltar</button><button type="button" class="nv-bt ouro" data-nv="vai">${i===n-1?"Terminar":"Próxima"}</button></footer>`;
      escreve(b.querySelector("p"),x[2]);q.faz(FALA[i%FALA.length]);card._cv._base="parado";
    }else{
      b.innerHTML=`<header><span class="nv-tag novo">Patch ${atual.id}</span><small>${atual.data}</small></header><h3>${E(atual.nome)}</h3><p>Bip! A ficha mudou. Quer que eu mostre as novidades?</p>
        <footer><button type="button" class="nv-bt" data-nv="guarda">Agora não</button><button type="button" class="nv-bt ouro" data-nv="vai">Mostrar</button></footer>`;q.faz("tchau");card._cv._base="tchau";
    }
  }
  function some(){
    clearInterval(dig);marca();const b=card.querySelector(".nv-txt");card.dataset.fase="fim";b.innerHTML=`<h3>Tudo guardado!</h3><p>Está na aba Novidades da Enciclopédia, com os patches antigos.</p>`;q.faz("feliz");sfx("level");
    const el=card;setTimeout(()=>{
      const alvo=[...document.querySelectorAll('.tab[data-page="page4"],[data-mobile-page="page4"]')].find(x=>x.offsetWidth),a=el.getBoundingClientRect(),z=alvo?.getBoundingClientRect(),fim=()=>{el.remove();card=null;if(alvo){alvo.classList.add("nv-chegou");setTimeout(()=>alvo.classList.remove("nv-chegou"),2600);}};
      if(calmo()||!z||!el.animate||!el.offsetWidth)return fim();
      const h=el.offsetHeight,dx=z.left+z.width/2-a.left-a.width/2,dy=z.top+z.height/2-a.top-a.height/2;q.faz("giro");el.style.zIndex=60;el.style.pointerEvents="none";
      el.animate([{transform:"none",opacity:1},{transform:"translateY(-14px) scale(1.02)",opacity:1,offset:.2},{transform:`translate(${dx}px,${dy}px) scale(.06)`,opacity:.9}],{duration:900,easing:"steps(18)",fill:"forwards"});
      el.animate([{marginBottom:getComputedStyle(el).marginBottom},{marginBottom:-h+"px"}],{duration:420,delay:620,fill:"forwards",easing:"ease-out"}).onfinish=fim;
    },calmo()?1600:2100);
  }
  function abre(){
    if(card||lido()||window.hhVerFicha||window.hhSim)return;const pg=document.getElementById("page1");if(!pg)return;
    card=document.createElement("section");card.className="nv-card";card.setAttribute("aria-label","Novidades da ficha");i=-1;
    card.innerHTML=`<div class="nv-sala"><canvas width="104" height="104" data-nv="cutuca" role="img" aria-label="Pory"></canvas></div><div class="nv-txt"></div>`;pg.prepend(card);card._cv=card.querySelector("canvas");
    // o aparelho do Modo Pokédex se põe no começo da página: o cartão volta para cima dele
    const el=card,ob=new MutationObserver(()=>{if(!el.isConnected)return ob.disconnect();if(pg.firstElementChild!==el&&el.dataset.fase==="oi")pg.prepend(el);});ob.observe(pg,{childList:true});q=card._cv._q=pory(card._cv);tela();
    card.addEventListener("click",e=>{const b=e.target.closest("[data-nv]");if(!b||card.dataset.fase==="fim")return;const k=b.dataset.nv;if(k==="cutuca")return graca(b);sfx("page");if(k==="guarda")return some();if(k==="volta"){i=Math.max(0,i-1);return tela();}if(k==="vai"){if(++i>=atual.itens.length)return some();tela();card.querySelector("[data-nv=vai]")?.focus({preventScroll:true});}});
  }
  window.hhNovidades={P,html,monta,lido,abre,vai,conta:()=>P.length};
  // outro aparelho ou backup pode trazer a marca de lido depois
  setTimeout(()=>{abre();document.addEventListener("hh:render",()=>{if(card&&i<0&&lido()){card.remove();card=null;}});},900);
})();
