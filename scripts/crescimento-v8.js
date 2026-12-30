/* ============================================================
   V8 — Crescimento: a trilha de níveis e a ordem dos pontos num painel só.
   Arraste até o nível que quer; cada linha mostra o que o atributo ganha.
   Automático: a ordem das linhas é a prioridade. Manual: três quadrados por linha.
   Quem sobe o nível continua sendo o botão original (confirmMultipleLevelsBtn).
   ============================================================ */
(()=>{
  "use strict";
  const C=window.hhStatContas,cx=document.getElementById("hhCresce");if(!C?.sobe||!cx)return;
  const K=C.KEYS,CU={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Atq. Esp.",spd:"Def. Esp.",spe:"Veloc."},COR={hp:"#4fe36f",atk:"#ff9538",def:"#5c98ff",spa:"#bd7dff",spd:"#5cdcf4",spe:"#ffd84a"};
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),$=s=>cx.querySelector(s),el=i=>document.getElementById(i);
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},cur=()=>{try{return current;}catch(e){return null;}},ic=(k,z=22)=>window.hhStatIcone?.(k,z)||"",num=v=>Number(v)||0,calmo=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lista=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" e "+a.at(-1);
  let alvo=0,pid=null,volta=null,anima=0,hist=false,arr=null;
  const lvDe=p=>Math.max(1,Math.min(100,Math.round(num(p?.level)||1))),PR=p=>p.progression||(p.progression={}),auto=p=>PR(p).auto!==false;
  const ordem=p=>auto(p)&&PR(p).priorityOrder?.length===6?PR(p).priorityOrder:K;
  /* níveis em que ele evolui, para marcar na trilha */
  const evos=p=>{let o=[];try{o=window.hhEvolution?.optionsOf?.(p)||[];}catch(e){}if(!o.length&&p.nextEvolution?.level)o=[p.nextEvolution];return o.filter(x=>num(x.level)>lvDe(p)&&num(x.level)<=100).map(x=>({l:num(x.level),n:x.name}));};
  const chave=p=>JSON.stringify([p.id,p.level,K.map(k=>num(p.stats?.[k]))]);

  cx.innerHTML=`<header class="cr8-topo"><div><h3>Crescimento</h3><p data-frase></p></div><div class="cr8-modo" role="radiogroup" aria-label="Quem distribui os pontos"><button type="button" role="radio" data-cr="auto">Automático</button><button type="button" role="radio" data-cr="manual">Manual</button></div></header>
    <div class="cr8-trilha"><div class="cr8-lv"><span><small>Agora</small><b data-de></b></span><i aria-hidden="true"></i><span class="ate"><small>Vai para</small><b data-ate></b></span></div>
      <div class="cr8-regua"><button type="button" data-cr="menos" aria-label="Um nível a menos">−</button><div class="cr8-pista"><span class="cr8-feito"></span><span class="cr8-vai"></span><span class="cr8-marcas"></span><input type="range" min="1" max="100" step="1" aria-label="Nível de destino"></div><button type="button" data-cr="mais" aria-label="Um nível a mais">+</button></div>
      <div class="cr8-atalhos"></div></div>
    <p class="cr8-cab">Pontos nesta dezena</p><ol class="cr8-linhas"></ol><p class="cr8-aviso" aria-live="polite"></p>
    <footer class="cr8-pe"><button type="button" class="cr8-ir" data-cr="sobe"></button><button type="button" class="cr8-desf" data-cr="desfaz" hidden>Desfazer</button><button type="button" class="cr8-lk" data-cr="base">Ordenar pelos melhores atributos</button><button type="button" class="cr8-lk" data-cr="hist" aria-expanded="false">Histórico</button></footer><div class="cr8-hist" hidden></div>`;
  const faixa=$("input[type=range]");

  function acerta(p){const lv=lvDe(p);if(pid!==p.id){pid=p.id;alvo=0;volta=null;}if(alvo<=lv)alvo=Math.min(100,lv+1);}
  function linhas(p,R,V,lvv){ // V: valores mostrados (na animação ainda não são os finais)
    const A=auto(p),O=ordem(p),pr=PR(p).preset||{},top=Math.max(150,...K.map(k=>Math.max(num(p.stats?.[k]),R.v[k]))),d=C.sobe(p,lvDe(p)).dezena,usa=C.soma(pr);
    const ol=$(".cr8-linhas");
    ol.className="cr8-linhas "+(A?"auto":"manual");
    ol.innerHTML=O.map((k,i)=>{const hoje=V?V[k]:num(p.stats?.[k]),g=V?0:R.ganho[k],liv=20-num(d.g[k]),nat=p.naturePlus===k?`<em class="mais" title="Favorecido pela Nature">▲</em>`:p.natureMinus===k?`<em class="menos" title="Prejudicado pela Nature">▼</em>`:"";
      return `<li data-k="${k}" style="--c:${COR[k]}" class="${g>0?"ganha":""}">${A?`<button type="button" class="cr8-pega" data-pega aria-label="${CU[k]}: ${i+1}º da ordem. Arraste ou use as setas do teclado"><span>${i+1}º</span></button>`:""}<span class="cr8-nome">${ic(k)}<b>${CU[k]}</b>${nat}</span>
        <span class="cr8-bar"><i style="width:${Math.min(100,hoje/top*100)}%"></i><u style="width:${Math.max(0,Math.min(100-hoje/top*100,g/top*100))}%"></u></span>
        <span class="cr8-val"><b>${hoje}</b>${g>0?`<span>${R.v[k]}</span>`:""}</span><span class="cr8-g">${g>0?`+${g}`:""}</span>
        ${A?`<span class="cr8-setas"><button type="button" data-cr="cima" ${i?"":"disabled"} aria-label="Subir ${CU[k]}">▲</button><button type="button" data-cr="baixo" ${i<5?"":"disabled"} aria-label="Descer ${CU[k]}">▼</button></span>`
          :`<span class="cr8-pts" role="group" aria-label="Pontos por nível em ${CU[k]}">${[1,2,3].map(v=>`<button type="button" data-pt="${v}" class="${num(pr[k])>=v?"on":""}" ${v>liv||(v>num(pr[k])&&v-num(pr[k])>6-usa)?"disabled":""} aria-label="${v} por nível" aria-pressed="${num(pr[k])>=v}"></button>`).join("")}</span>`}
        <small class="cr8-dez${liv<=0?" cheio":""}" title="Pontos nesta dezena (Lv. ${d.b.replace("-"," a ")}). O limite é 20.">${num(d.g[k])}/20</small></li>`;}).join("");
  }
  function pinta(){
    const p=cur();if(!p||!p.stats||anima||arr)return;acerta(p);
    const lv=lvDe(p),A=auto(p),cheio=lv>=100,R=C.sobe(p,alvo),pr=PR(p).preset||{},usa=C.soma(pr),ev=evos(p),falta=!A&&alvo>5&&usa!==6;
    $("[data-frase]").textContent=A?"Seis pontos por nível, do primeiro da lista para o último.":"Marque seis pontos por nível, até três em cada atributo.";
    cx.querySelectorAll(".cr8-modo button").forEach(b=>{const on=(b.dataset.cr==="auto")===A;b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
    $("[data-de]").textContent=lv;$("[data-ate]").textContent=cheio?100:alvo;$(".cr8-lv").classList.toggle("fim",cheio);
    trilha(lv,cheio?100:alvo,R,ev);
    const dez=Math.min(100,Math.floor(lv/10)*10+10),at=[[lv+1,"+1"],[lv+5,"+5"],...(dez>lv+1?[[dez,`Lv. ${dez}`]]:[]),...ev.filter(x=>x.l<100).slice(0,2).map(x=>[x.l,`Evolui no ${x.l}`,x.n]),[100,"Lv. 100"]].filter((x,i,T)=>x[0]<=100&&T.findIndex(y=>y[0]===x[0]&&!x[2])>=(x[2]?-1:i));
    $(".cr8-atalhos").innerHTML=cheio?"":at.map(([l,t,n])=>`<button type="button" data-lv="${l}" class="${l===alvo?"on":""}${n?" evo":""}" ${n?`title="${E(n)}"`:""}>${E(t)}</button>`).join("");
    linhas(p,cheio?C.sobe(p,lv):R);
    const T=R.trava,av=$(".cr8-aviso");let tx="";
    if(!cheio&&falta)tx=usa<6?`Falta marcar ${6-usa} ponto${6-usa>1?"s":""} por nível.`:"São mais de seis pontos por nível.";
    else if(!cheio&&T)tx=T.cheios.length?`${lista(T.cheios.map(k=>CU[k]))} ${T.cheios.length>1?"chegam":"chega"} a 20 pontos nesta dezena. Dá para subir até o Lv. ${R.ate}; depois, marque outro atributo.`:"";
    av.textContent=tx;av.hidden=!tx;
    const ir=$(".cr8-ir"),ate=R.ate;ir.disabled=cheio||ate<=lv;ir.textContent=cheio?"Nível máximo":ate<=lv?"Marque os pontos":`Subir para o Lv. ${ate}`;
    $(".cr8-desf").hidden=!(volta&&volta.depois===chave(p));$("[data-cr=base]").hidden=!A;
    if(hist)historico(p);
  }
  function trilha(lv,ate,R,ev){
    const x=l=>`${(l-1)/99*100}%`,pi=$(".cr8-pista");pi.style.setProperty("--de",x(lv));pi.style.setProperty("--ate",x(ate));faixa.value=ate;faixa.disabled=lv>=100;faixa.setAttribute("aria-valuetext",`Lv. ${ate}`);
    $(".cr8-marcas").innerHTML=[10,20,30,40,50,60,70,80,90].map(l=>`<i style="left:${x(l)}" class="${l<=lv?"foi":""}"><small>${l}</small></i>`).join("")+ev.map(e=>`<em style="left:${x(e.l)}" title="${E(e.n)} no Lv. ${e.l}">★</em>`).join("")+(R?.trava&&R.ate<ate?`<s style="left:${x(R.ate)}"></s>`:"");
    $("[data-cr=menos]").disabled=ate<=lv+1;$("[data-cr=mais]").disabled=ate>=100;
  }
  function historico(p){
    const H=[...(PR(p).history||[])].reverse(),bx=$(".cr8-hist");
    bx.innerHTML=`<ul class="cr8-regra"><li>Os pontos começam no Lv. 6.</li><li>Cada atributo recebe até 3 por nível e até 20 por dezena de níveis. Cheio, ele espera a próxima.</li><li>A Nature soma 1 por nível no atributo dela, sem gastar pontos.</li></ul>
      ${H.length?`<ol>${H.slice(0,100).map(h=>`<li><b>Lv. ${num(h.level)}</b><span>${K.filter(k=>num(h.invested?.[k])>0).map(k=>`<i style="--c:${COR[k]}">${CU[k]} +${num(h.invested[k])}</i>`).join("")||"<i>Sem pontos</i>"}</span><small>${h.createdAt?new Date(h.createdAt).toLocaleDateString("pt-BR"):""}</small></li>`).join("")}</ol>`:`<p>Nenhum nível subido por aqui ainda.</p>`}`;
  }
  const grava=()=>{try{renderNatureProgression();}catch(e){pinta();}try{debouncedSave();}catch(e){}};
  function modo(a){const p=cur(),t=el("autoProgression");if(!p||auto(p)===a)return;t.checked=a;t.dispatchEvent(new Event("change",{bubbles:true}));sfx("select");pinta();}
  function troca(k,d){const p=cur(),O=[...ordem(p)],i=O.indexOf(k),j=i+d;if(j<0||j>5)return;[O[i],O[j]]=[O[j],O[i]];poeOrdem(O);sfx("page");}
  function poeOrdem(O){const antes=new Map([...cx.querySelectorAll(".cr8-linhas li")].map(l=>[l.dataset.k,l.getBoundingClientRect().top]));PR(cur()).priorityOrder=O;grava();desliza(antes);}
  function desliza(antes){if(calmo())return;cx.querySelectorAll(".cr8-linhas li").forEach(l=>{const d=(antes.get(l.dataset.k)??0)-l.getBoundingClientRect().top;if(Math.abs(d)>2)l.animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:200,easing:"steps(6)"});});}

  function sobe(){
    const p=cur(),lv=lvDe(p),R=C.sobe(p,alvo),q=R.ate-lv;if(q<1||anima)return;
    const vol={id:p.id,s:JSON.stringify({level:p.level,stats:p.stats,maxHp:p.maxHp,currentHp:p.currentHp,progression:p.progression,natureBonus:p.natureBonus}),fel:num(p.happiness),di:new Set((p.diary||[]).map(d=>d.id)),lv},antes=Object.fromEntries(K.map(k=>[k,num(p.stats[k])]));
    const inp=el("levelBatchAmount");inp.disabled=false;inp.max=99;inp.value=q;anima=1;
    try{el("confirmMultipleLevelsBtn").disabled=false;el("confirmMultipleLevelsBtn").click();}finally{anima=0;}
    if(lvDe(p)<=lv){pinta();return;}
    vol.fel=num(p.happiness)-vol.fel;vol.depois=chave(p);volta=vol;alvo=0;sfx("level");festa(p,antes,lv);
  }
  /* o nível corre na trilha e cada barra enche em degraus */
  function festa(p,antes,de){
    const ate=lvDe(p),dep=Object.fromEntries(K.map(k=>[k,num(p.stats[k])]));if(calmo()){pinta();return;}
    const n=Math.min(24,Math.max(8,(ate-de)*3)),R=C.sobe(p,ate),id=p.id,tk=++festa.n;let i=0;anima=1;cx.classList.add("subindo");
    const passo=()=>{if(tk!==festa.n)return;i++;const f=i/n,l=Math.round(de+(ate-de)*f),V=Object.fromEntries(K.map(k=>[k,Math.round(antes[k]+(dep[k]-antes[k])*f)]));
      if(cur()?.id!==id||i>n){fim();return;}
      $("[data-de]").textContent=l;trilha(l,ate,null,[]);linhas(p,R,V);cx.querySelectorAll(".cr8-linhas li").forEach(li=>{const g=dep[li.dataset.k]-antes[li.dataset.k];if(g>0){li.classList.add("ganha");li.querySelector(".cr8-g").textContent=`+${Math.round(g*f)}`;}});setTimeout(passo,45);};
    const fim=()=>{setTimeout(()=>{if(tk!==festa.n)return;anima=0;cx.classList.remove("subindo");pinta();},cur()?.id===id?900:0);};passo();
  }
  festa.n=0;
  function desfaz(){
    const p=cur();if(!p||!volta||volta.depois!==chave(p))return;const v=JSON.parse(volta.s),hp=num(p.currentHp);
    Object.assign(p,v);p.currentHp=Math.min(num(v.maxHp),hp);p.happiness=Math.max(0,num(p.happiness)-Math.max(0,volta.fel));
    if(Array.isArray(p.diary))p.diary=p.diary.filter(d=>volta.di.has(d.id)||d.kind!=="auto"||!/^Lv\. \d+$/.test(d.title||""));
    volta=null;alvo=0;try{setVal("level",p.level);renderAll();}catch(e){}try{saveState();}catch(e){}sfx("cancel");pinta();
  }
  function ponto(k,v){const p=cur(),pr=PR(p).preset||(PR(p).preset={}),at=num(pr[k]);pr[k]=at===v?v-1:v;if(C.soma(pr)>6)pr[k]=at;sfx("select");grava();}

  faixa.addEventListener("input",()=>{const p=cur();alvo=Math.max(Math.min(100,lvDe(p)+1),num(faixa.value));pinta();});
  faixa.addEventListener("change",()=>sfx("select"));
  cx.addEventListener("click",e=>{
    const b=e.target.closest("button"),p=cur();if(!b||!p||anima)return;
    if(b.dataset.lv){alvo=num(b.dataset.lv);sfx("select");pinta();return;}
    if(b.dataset.pt){ponto(b.closest("li").dataset.k,num(b.dataset.pt));return;}
    const a=b.dataset.cr,k=b.closest("li")?.dataset.k;
    if(a==="auto"||a==="manual")modo(a==="auto");else if(a==="mais"||a==="menos"){alvo+=a==="mais"?1:-1;acerta(p);alvo=Math.min(100,alvo);sfx("select");pinta();}
    else if(a==="cima"||a==="baixo"){troca(k,a==="cima"?-1:1);cx.querySelector(`li[data-k="${k}"] [data-cr=${a}]:not(:disabled)`)?.focus({preventScroll:true});}
    else if(a==="sobe")sobe();else if(a==="desfaz")desfaz();
    else if(a==="base"){const B=p.baseStats||{};poeOrdem([...K].sort((x,y)=>num(B[y])-num(B[x])));sfx("page");}
    else if(a==="hist"){hist=!hist;b.setAttribute("aria-expanded",hist);$(".cr8-hist").hidden=!hist;if(hist)historico(p);sfx("select");}
  });
  /* arrastar a linha pela alça (mouse e toque) */
  cx.addEventListener("pointerdown",e=>{const h=e.target.closest("[data-pega]");if(!h||anima)return;e.preventDefault();const li=h.closest("li");arr={li,y:e.clientY,id:e.pointerId,mexeu:false};h.focus({preventScroll:true});li.classList.add("arr");try{cx.setPointerCapture(e.pointerId);}catch(x){}});
  cx.addEventListener("pointermove",e=>{if(!arr||e.pointerId!==arr.id)return;const ol=arr.li.parentElement;
    let d=e.clientY-arr.y;const vz=d<0?arr.li.previousElementSibling:arr.li.nextElementSibling;
    if(vz&&Math.abs(d)>vz.offsetHeight/2){const t0=arr.li.offsetTop;d<0?ol.insertBefore(arr.li,vz):ol.insertBefore(vz,arr.li);const s=arr.li.offsetTop-t0;arr.y+=s;d-=s;arr.mexeu=true;sfx("type");[...ol.children].forEach((l,i)=>{const n=l.querySelector(".cr8-pega span");if(n)n.textContent=`${i+1}º`;});}
    arr.li.style.transform=`translateY(${d}px)`;});
  const larga=e=>{if(!arr||e.pointerId!==arr.id)return;const O=[...arr.li.parentElement.children].map(l=>l.dataset.k),m=arr.mexeu;arr.li.style.transform="";arr.li.classList.remove("arr");arr=null;if(m){PR(cur()).priorityOrder=O;sfx("page");grava();}else pinta();};
  cx.addEventListener("pointerup",larga);cx.addEventListener("pointercancel",larga);
  cx.addEventListener("keydown",e=>{const h=e.target.closest?.("[data-pega]");if(!h||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const k=h.closest("li").dataset.k;troca(k,e.key==="ArrowUp"?-1:1);cx.querySelector(`li[data-k="${k}"] [data-pega]`)?.focus({preventScroll:true});});
  ["hh:render","hh:pokemonchange"].forEach(v=>document.addEventListener(v,()=>{try{pinta();}catch(e){console.error(e);}}));
  el("level")?.addEventListener("input",()=>setTimeout(pinta,0));
  window.hhCresce={pinta};pinta();setTimeout(pinta,1500);
})();
