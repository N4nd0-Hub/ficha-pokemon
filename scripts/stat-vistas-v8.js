/* ============================================================
   V8 — Vistas da aba Status: Radar (stat-chart-v7.js), Distribuição (base, Nature e
   pontos investidos, com a prévia da evolução), Torres, Crescimento (Lv. 1 a 100) e
   Dados (o que se rola contra cada Qualidade). Só mostram; quem edita continua sendo
   o campo de cada atributo. Contas em stat-contas-v8.js.
   ============================================================ */
(function(){
  "use strict";
  const C=window.hhStatContas,root=document.querySelector(".radar-box .sc7");if(!C||!root||!window.hhStatChart)return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},cur=()=>{try{return current;}catch(e){return null;}};
  const K=C.KEYS,CU={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Atq. Esp.",spd:"Def. Esp.",spe:"Veloc."},COR={hp:"#4fe36f",atk:"#ff9538",def:"#5c98ff",spa:"#bd7dff",spd:"#5cdcf4",spe:"#ffd84a"},ic=(k,z=20,c)=>window.hhStatIcone?.(k,z,c)||"";
  const VI=[["radar","Radar"],["dist","Distribuição"],["torres","Torres"],["cresc","Crescimento"],["dados","Dados"]];
  let vista="radar",evo=-1,evoD=new Map(),foco="",vs="",nivel=0,some=new Set(),alvo=4,pid=null;
  try{const v=localStorage.getItem("hh_stat_vista");if(VI.some(q=>q[0]===v))vista=v;}catch(e){}
  root.insertAdjacentHTML("afterbegin",`<div class="sv8-abas" role="tablist" aria-label="Vistas dos status">${VI.map(([k,n])=>`<button type="button" role="tab" data-sv="${k}">${n}</button>`).join("")}</div>`);
  root.insertAdjacentHTML("beforeend",`<div class="sv8" hidden></div>`);const box=root.querySelector(".sv8");
  const time=()=>{const p=cur();return (state.pokemon||[]).filter(q=>(q.storageGroup||"team")==="team"&&q!==p&&q.stats);};
  const quem=()=>time().find(q=>String(q.id)===vs)||null;

  /* ---------- distribuição ---------- */
  let ed=null,motivo="",historia=false;
  const mudou=(r)=>K.filter(k=>Number(r.para[k]||0)!==Number(r.de[k]||0)).map(k=>{const d=Number(r.para[k]||0)-Number(r.de[k]||0);return `<span class="${d>0?"mais":"menos"}">${CU[k]} ${d>0?"+":"−"}${Math.abs(d)}</span>`;}).join("");
  const igual=(a,b)=>K.every(k=>Number(a?.[k]||0)===Number(b?.[k]||0));
  /* o que foi mudado à mão, do mais novo para o mais antigo */
  function registro(p){const L=[...(p.redist||[])].sort((a,b)=>b.at-a.at);if(!L.length)return "";const hoje=Object.fromEntries(C.partes(p).map(q=>[q.k,q.inv])),ult=L.find(r=>!r.desfeita);
    return `<details class="sv8-hist" ${historia?"open":""}><summary>Mudanças manuais <em>${L.length}</em></summary><ol>${L.map(r=>`<li class="${r.desfeita?"desf":""}"><div><b>${new Date(r.at).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})}</b><small>Lv. ${r.lv}${r.por?`, por ${E(r.por)}`:""}${r.desfeita?" · desfeita":""}</small></div><p>${mudou(r)}</p>${r.motivo?`<q>${E(r.motivo)}</q>`:""}${r===ult&&igual(r.para,hoje)?`<button type="button" data-desfaz="${E(r.id)}">Desfazer</button>`:""}</li>`).join("")}</ol></details>`;}
  function grava(p,stats,bs){
    window.hhGmPatch.setStats(p,stats);if(bs){p.progression=p.progression||{};p.progression.blockSpent=bs;}
    try{renderAll();}catch(e){}try{saveState();window.hhFichaDepois?.();}catch(e){}}
  function aplica(){
    const p=cur(),r=ed&&C.redistribui(p,ed.g);if(!r)return;if(r.erro){sfx("cancel");try{showToast(r.erro);}catch(e){}return;}
    const antes=JSON.parse(JSON.stringify(p.progression?.blockSpent||{})),reg={id:"rd"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),lv:Number(p.level)||1,de:r.de,para:r.para,motivo:motivo.trim().slice(0,140),por:String(state.trainer?.name||"").slice(0,40),antes};
    p.redist=[...(Array.isArray(p.redist)?p.redist:[]),reg].slice(-40);
    const txt=K.filter(k=>r.para[k]!==r.de[k]).map(k=>`${CU[k]} ${r.de[k]} → ${r.para[k]}`).join(", ");
    try{window.hhLife?.addEntry(p,{kind:"moment",title:"Pontos redistribuídos à mão",text:`Lv. ${reg.lv}. ${txt}.${reg.motivo?` ${reg.motivo}`:""}`});}catch(e){}
    ed=null;motivo="";historia=true;grava(p,r.stats,r.blockSpent);sfx("level");try{showToast("Pontos redistribuídos. A mudança ficou registrada.");}catch(e){}pinta();}
  function desfaz(id){
    const p=cur(),r=(p.redist||[]).find(q=>q.id===id),P=C.partes(p);if(!r||r.desfeita||p.gimmicks?.mega?.active||!igual(r.para,Object.fromEntries(P.map(q=>[q.k,q.inv])))){sfx("cancel");return;}
    r.desfeita=Date.now();const bs=r.lv===Number(p.level)?r.antes:C.porBloco(Object.fromEntries(K.map(k=>[k,C.gasto(p,k,r.de[k])])),Number(p.level));
    try{window.hhLife?.addEntry(p,{kind:"moment",title:"Redistribuição desfeita",text:`Os pontos voltaram ao que eram antes de ${new Date(r.at).toLocaleDateString("pt-BR")}.`});}catch(e){}
    grava(p,Object.fromEntries(P.map(q=>[q.k,q.base+q.nature+Number(r.de[q.k]||0)])),bs);sfx("page");pinta();}
  /* tela de mexer nos pontos */
  function editor(p){
    const M=C.mesaDe(p),g=ed.g,sobra=M.total-C.soma(g),P=C.partes(p),mx=Math.max(120,...P.map(q=>q.base+q.nature+q.vit+C.rende(p,q.k,M.max[q.k])));
    return `<div class="sv8-ed"><div class="sv8-livre${sobra?" tem":""}"><b>${sobra}</b><span>${sobra?`${sobra>1?"pontos livres":"ponto livre"} para colocar`:"Todos os pontos colocados"}</span></div>
      <table class="sv8-tab ed"><tbody>${P.map(q=>{const k=q.k,v=g[k],mexeu=v!==M.g[k],ef=mexeu?C.rende(p,k,v):q.inv,t=q.base+q.nature+q.vit+ef,d=t-q.total,b=(n,l,off)=>`<button type="button" data-pt="${k}:${n}" ${off?"disabled":""} aria-label="${l} em ${CU[k]}">${n>0?"+":"−"}${Math.abs(n)>1?Math.abs(n):""}</button>`;
        return `<tr style="--c:${COR[k]}"><th>${ic(k,20)}<span>${CU[k]}</span></th><td class="barra"><i class="sv8-b"><i class="b" style="width:${100*q.base/mx}%"></i>${q.nature?`<i class="n" style="width:${100*q.nature/mx}%"></i>`:""}<i class="i" style="width:${100*Math.max(0,ef)/mx}%"></i></i>${p.natureMinus===k?`<small>3 pontos rendem 2</small>`:""}</td>
        <td class="pts">${b(-5,"Tirar 5",v<1)}${b(-1,"Tirar 1",v<1)}<b>${v}<small>/${M.max[k]}</small></b>${b(1,"Pôr 1",!sobra||v>=M.max[k])}${b(5,"Pôr 5",!sobra||v>=M.max[k])}</td><td class="tot"><b>${t}</b>${d?` <em class="${d>0?"mais":"menos"}">${d>0?"+":"−"}${Math.abs(d)}</em>`:""} <u>Q${C.quality(t)}</u></td></tr>`;}).join("")}</tbody></table>
      <label class="sv8-mot">Motivo <input type="text" maxlength="140" data-motivo value="${E(motivo)}" placeholder="Opcional, fica no registro"></label>
      <div class="sv8-fim"><button type="button" data-ed="nao">Cancelar</button><button type="button" data-ed="zera">Tirar todos</button><button type="button" data-ed="volta">Voltar ao que era</button><button type="button" class="ok" data-ed="ok" ${sobra||K.every(k=>g[k]===M.g[k])?"disabled":""}>Aplicar</button></div>
      <p class="sv8-av">Cada atributo recebe até +3 por nível e +20 por dezena. No Lv. ${Number(p.level)||1}, o limite é ${C.teto(p.level)}.</p></div>`;}
  function dist(p){
    if(ed&&(ed.id!==p.id||ed.lv!==p.level))ed=null;if(ed)return editor(p);
    const L=C.partes(p),lv=Number(p.level)||1,inv=L.reduce((a,q)=>a+q.inv,0),deve=C.pontos(lv),op=window.hhEvolution?.optionsOf?.(p)||[];if(evo>=op.length)evo=-1;
    const o=evo>=0?op[evo]:null,d=o&&evoD.get(p.id+"|"+o.name);if(o&&d===undefined){evoD.set(p.id+"|"+o.name,null);window.hhEvolution.targetData(o).then(t=>evoD.set(p.id+"|"+o.name,t?.baseStats&&C.soma(t.baseStats)?t:false)).catch(()=>evoD.set(p.id+"|"+o.name,false)).then(()=>vista==="dist"&&pinta());}
    const nb=d?.baseStats,F=L.map(q=>{const b=nb?Number(nb[q.k]||0):q.base,t=b+q.nature+q.vit+q.inv;return {...q,b0:q.base,base:b,t0:q.total,total:t,q:C.quality(t)};}),mx=Math.max(120,...F.map(q=>Math.max(q.total,q.t0))),tot=F.reduce((a,q)=>a+q.total,0),t0=F.reduce((a,q)=>a+q.t0,0),pos=Math.max(1,F.reduce((a,q)=>a+Math.max(0,q.inv),0));
    const s=v=>v>0?"+"+v:v<0?"−"+Math.abs(v):"0";
    return `${op.length?`<div class="sv8-op"><button type="button" data-evo="-1" aria-pressed="${evo<0}">Agora</button>${op.map((q,i)=>`<button type="button" data-evo="${i}" aria-pressed="${evo===i}">Como ${E(q.name)}</button>`).join("")}</div>`:""}
      ${o&&d===null?`<p class="sv8-av">Buscando ${E(o.name)}…</p>`:o&&d===false?`<p class="sv8-av">Não consegui buscar os atributos de ${E(o.name)} agora.</p>`:""}
      <div class="sv8-pts"><div><b>${inv}</b><span>pontos investidos</span></div><div><b>${deve}</b><span>dados pelo Lv. ${lv}</span></div><div><b>${tot}</b><span>total${nb&&tot!==t0?` <em class="${tot>t0?"mais":"menos"}">${s(tot-t0)}</em>`:""}</span></div></div>
      <div class="sv8-fita" aria-label="Para onde foram os pontos">${F.filter(q=>q.inv>0).map(q=>`<button type="button" data-foco="${q.k}" class="${foco===q.k?"on":""}" style="--c:${COR[q.k]};flex:${q.inv}" title="${CU[q.k]}: ${q.inv} pontos">${q.inv/pos>.09?`${ic(q.k,16,"#f4f6fb")}${q.inv/pos>.09&&(innerWidth>620||q.inv/pos>.2)?`<b>${Math.round(100*q.inv/pos)}%</b>`:""}`:""}</button>`).join("")||`<span>Nenhum ponto investido ainda</span>`}</div>
      <table class="sv8-tab"><thead><tr><th>Atributo</th><th class="barra"><span class="lg b">Base</span><span class="lg n">Nature</span><span class="lg i">Investido</span>${F.some(q=>q.vit)?`<span class="lg v">Vitaminas</span>`:""}</th><th>Base</th><th>Nature</th><th>Investido</th>${F.some(q=>q.vit)?"<th>Vitaminas</th>":""}<th>Total</th></tr></thead><tbody>${F.map(q=>`<tr data-foco="${q.k}" class="${foco===q.k?"on":""}" style="--c:${COR[q.k]}"><th>${ic(q.k,20)}<span>${CU[q.k]}</span></th>
        <td class="barra"><i class="sv8-b"><i class="b" style="width:${100*q.base/mx}%"></i>${q.nature?`<i class="n" style="width:${100*q.nature/mx}%"></i>`:""}${q.inv>0?`<i class="i" style="width:${100*q.inv/mx}%"></i>`:""}${q.vit?`<i class="v" style="width:${100*q.vit/mx}%"></i>`:""}</i></td>
        <td data-l="Base">${nb&&q.base!==q.b0?`<s>${q.b0}</s> <b>${q.base}</b>`:q.base}</td><td data-l="Nature">${q.nature?s(q.nature):"—"}${p.natureMinus===q.k?` <em class="menos" title="−1 nos níveis em que recebe pontos">▼</em>`:""}</td><td data-l="Investido">${s(q.inv)}</td>${F.some(x=>x.vit)?`<td data-l="Vitaminas">${q.vit?s(q.vit):"—"}</td>`:""}<td data-l="Total"><b>${q.total}</b>${nb&&q.total!==q.t0?` <em class="${q.total>q.t0?"mais":"menos"}">${s(q.total-q.t0)}</em>`:""} <u>Q${q.q}</u></td></tr>`).join("")}</tbody></table>${evo<0&&F.some(q=>q.inv>0)?`<button type="button" class="sv8-mexer" data-ed="abre">Redistribuir pontos</button>`:""}${registro(p)}`;}

  /* ---------- torres: cada bloco vale 10 ---------- */
  function torres(p){
    const L=C.partes(p),o=quem(),O=o&&C.partes(o),mx=Math.max(100,...L.map(q=>q.total),...(O||[]).map(q=>q.total)),n=Math.ceil(mx/10)+1;
    return `<label class="sv8-vs">Comparar com <select data-vs><option value="">ninguém</option>${time().map(q=>`<option value="${E(q.id)}" ${String(q.id)===vs?"selected":""}>${E(q.name)}</option>`).join("")}</select></label>
      <div class="sv8-torres" style="--n:${n}"><div class="sv8-faixas" aria-hidden="true">${C.Q_AT.map((v,i)=>v<n*10?`<span style="bottom:${100*v/(n*10)}%"><b>Q${i+1}</b></span>`:"").join("")}</div>${L.map((q,j)=>{const x=O?.[j],B=[];for(let i=0;i<Math.ceil(q.total/10);i++){const m=Math.min(q.total,i*10+5),t=m<=q.base?"b":m<=q.base+q.nature?"n":"i",h=Math.min(10,q.total-i*10)/10;B.push(`<i class="${t}" style="--h:${h};--i:${i}"></i>`);}
        return `<button type="button" data-foco="${q.k}" class="${foco===q.k?"on":""}" style="--c:${COR[q.k]}" aria-label="${CU[q.k]} ${q.total}${x?`, ${E(o.name)} ${x.total}`:""}"><span class="col">${B.join("")}<strong style="bottom:${100*q.total/(n*10)}%">${q.total}</strong>${x?`<span class="outro" style="bottom:${100*x.total/(n*10)}%"><em>${x.total}</em></span>`:""}</span>${ic(q.k,24)}<b>${CU[q.k]}</b>${x?`<small class="${q.total>x.total?"mais":q.total<x.total?"menos":""}">${q.total===x.total?"igual":(q.total>x.total?"+":"−")+Math.abs(q.total-x.total)}</small>`:`<small>Q${q.q}</small>`}</button>`;}).join("")}</div>
      <p class="sv8-leg"><span class="lg b">Base</span><span class="lg n">Nature</span><span class="lg i">Investido</span>${o?`<span class="lg o">${E(o.name)}</span>`:""}</p>`;}

  /* ---------- crescimento ---------- */
  const GW=560,GH=290,GX=38,GY=14,GB=26;let CV=null,CVk="";
  const gx=l=>GX+(l-1)/99*(GW-GX-10);
  function curva(p){const k=JSON.stringify([p.id,p.level,p.stats,p.baseStats,p.natureName,p.progression?.priorityOrder,p.progression?.auto,p.progression?.preset,p.progression?.history?.length]);if(k!==CVk){CVk=k;CV=C.curva(p);}return CV;}
  function cresc(p){
    const L=curva(p),lv=Math.max(1,Math.min(100,Number(p.level)||1)),V=K.filter(k=>!some.has(k)),mx=Math.ceil(Math.max(100,...V.map(k=>L[99].v[k]))/50)*50,gy=v=>GH-GB-(v/mx)*(GH-GB-GY);if(!nivel)nivel=lv;
    let g="";for(let v=0;v<=mx;v+=mx>300?100:50)g+=`<line x1="${GX}" x2="${GW-10}" y1="${gy(v)}" y2="${gy(v)}" class="gr"/><text x="${GX-6}" y="${gy(v)+3}" class="ey">${v}</text>`;for(const l of [1,20,40,60,80,100])g+=`<text x="${gx(l)}" y="${GH-8}" class="ex">${l}</text>`;
    const li=(k,a,b)=>L.slice(a-1,b).map(q=>`${gx(q.l).toFixed(1)},${gy(q.v[k]).toFixed(1)}`).join(" ");
    const q=L[nivel-1],est=L.slice(0,lv).some(z=>z.est);
    return `<div class="sv8-op">${K.map(k=>`<button type="button" data-linha="${k}" aria-pressed="${!some.has(k)}" style="--c:${COR[k]}">${ic(k,16)}${CU[k]}</button>`).join("")}</div>
      <svg class="sv8-graf" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Atributos do nível 1 ao 100">${g}<rect x="${gx(lv)}" y="${GY}" width="${Math.max(0,GW-10-gx(lv))}" height="${GH-GB-GY}" class="fut"/>${V.map(k=>`<polyline points="${li(k,1,lv)}" style="stroke:${COR[k]}" class="${est?"est":""}"/>${lv<100?`<polyline points="${li(k,lv,100)}" style="stroke:${COR[k]}" class="vem"/>`:""}`).join("")}
        <line x1="${gx(lv)}" x2="${gx(lv)}" y1="${GY}" y2="${GH-GB}" class="hj"/><text x="${gx(lv)+(lv>85?-5:5)}" y="${GY+10}" class="hjt" text-anchor="${lv>85?"end":"start"}">HOJE</text><line x1="${gx(nivel)}" x2="${gx(nivel)}" y1="${GY}" y2="${GH-GB}" class="cu"/>${V.map(k=>`<rect x="${gx(nivel)-4}" y="${gy(q.v[k])-4}" width="8" height="8" style="fill:${COR[k]}" class="pt"/>`).join("")}</svg>
      <div class="sv8-reg"><button type="button" data-hoje>Hoje</button><input type="range" min="1" max="100" value="${nivel}" data-nivel aria-label="Nível"><b>Lv. ${nivel}</b></div>
      <div class="sv8-nv">${K.map(k=>{const d=q.v[k]-L[lv-1].v[k];return `<div style="--c:${COR[k]}">${ic(k,20)}<span>${CU[k]}</span><b>${q.v[k]}</b><small class="${d>0?"mais":d<0?"menos":""}">${d?(d>0?"+":"−")+Math.abs(d):"Q"+C.quality(q.v[k])}</small></div>`;}).join("")}</div>
      <p class="sv8-av">${nivel>lv?`Previsão com a ${p.progression?.auto!==false?"ordem de prioridade":"distribuição manual"} e a Nature de agora, sem contar evolução.`:est&&nivel<lv?"Estimado: esta ficha não guardou todos os níveis que já subiu.":nivel===lv?"Arraste a barra para ver os próximos níveis.":"Do histórico da ficha."}</p>`;}

  /* ---------- dados contra cada Qualidade ---------- */
  function dados(p){
    const L=Object.fromEntries(C.partes(p).map(q=>[q.k,q])),R=[["atk","Você ataca (físico)",1],["spa","Você ataca (especial)",1],["def","Você defende (físico)",0],["spd","Você defende (especial)",0]],qs=[0,1,2,3,4,5,6,7,8];
    const cel=(k,at,x)=>C.qd(at?L[k].q-x:x-L[k].q);
    return `<p class="sv8-av">Escolha a Qualidade do outro lado e veja o dado de cada golpe, antes de fraquezas e bônus.</p>
      <div class="sv8-reg q"><span>Qualidade do outro</span><input type="range" min="0" max="8" value="${alvo}" data-alvo aria-label="Qualidade do outro"><b>Q${alvo}</b></div>
      <div class="sv8-duelo">${R.map(([k,n,at])=>{const d=cel(k,at,alvo);return `<div class="${at?"at":"df"}" style="--c:${COR[k]}">${ic(k,30)}<span><small>${n}</small><b>${CU[k]} ${L[k].total} · Q${L[k].q}</b></span><strong>${d}</strong><small>${at?"você rola":"ele rola"} · média ${String(C.media(d)).replace(".",",")} por dado</small></div>`;}).join("")}</div>
      <div class="sv8-mapa" role="table" aria-label="Dado contra cada Qualidade"><div class="cab" role="row"><span></span>${qs.map(x=>`<button type="button" data-q="${x}" class="${x===alvo?"on":""}">Q${x}</button>`).join("")}</div>${R.map(([k,,at])=>`<div role="row" style="--c:${COR[k]}"><span>${ic(k,18)}</span>${qs.map(x=>{const d=cel(k,at,x),f=C.QDS.indexOf(d);return `<button type="button" data-q="${x}" class="${x===alvo?"on":""} ${at?"at":"df"}" style="--f:${f}">${d.replace("+","<wbr>+")}</button>`;}).join("")}</div>`).join("")}</div>
      <p class="sv8-leg"><span class="lg at">Quanto mais forte, melhor para você</span><span class="lg df">Quanto mais forte, pior para você</span></p>`;}

  const PINTA={dist,torres,cresc,dados};
  function pinta(){
    const p=cur();root.dataset.vista=vista;root.querySelectorAll("[data-sv]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.sv===vista)));box.hidden=vista==="radar";if(vista==="radar"||!p)return;
    if(pid!==p.id){pid=p.id;evo=-1;nivel=0;vs="";foco="";}
    if(box.contains(document.activeElement)&&document.activeElement.matches("[data-motivo]")&&ed)return;const a=box.contains(document.activeElement)?document.activeElement:null,sel=a&&["vs","nivel","alvo","hoje"].find(k=>a.dataset[k]!==undefined),sk=a&&!sel&&["foco","evo","linha","q","pt","ed"].find(k=>a.dataset[k]!==undefined),sv=sk&&a.dataset[sk];
    box.className="sv8 v-"+vista;box.innerHTML=PINTA[vista](p);
    if(sel)box.querySelector(`[data-${sel}]`)?.focus({preventScroll:true});else if(sk)box.querySelector(`[data-${sk}="${CSS.escape(sv)}"]`)?.focus({preventScroll:true});}
  root.addEventListener("click",e=>{
    const t=e.target.closest("[data-sv]");if(t){vista=t.dataset.sv;try{localStorage.setItem("hh_stat_vista",vista);}catch(x){}sfx("select");pinta();if(vista==="radar")window.hhStatChart.render(false);return;}
    if(!box.contains(e.target))return;const b=e.target.closest("[data-evo],[data-linha],[data-q],[data-hoje],[data-foco],[data-pt],[data-ed],[data-desfaz]");if(!b)return;const d=b.dataset;
    if(d.ed){const p=cur();if(d.ed==="ok"){aplica();return;}if(d.ed==="abre"){if(p.gimmicks?.mega?.active){sfx("cancel");try{showToast("Desfaça a Mega Evolução antes de mexer nos pontos.");}catch(x){}return;}ed={id:p.id,lv:p.level,g:{...C.mesaDe(p).g}};motivo="";}else if(d.ed==="nao")ed=null;else if(d.ed==="zera")for(const k of K)ed.g[k]=0;else ed.g={...C.mesaDe(p).g};}
    else if(d.pt){const [k,n]=d.pt.split(":"),M=C.mesaDe(cur()),livre=M.total-C.soma(ed.g);ed.g[k]=Math.max(0,Math.min(M.max[k],ed.g[k]+Math.min(Number(n),livre)));}
    else if(d.desfaz){desfaz(d.desfaz);return;}
    else if(d.evo!==undefined)evo=Number(d.evo);else if(d.linha){some.has(d.linha)?some.delete(d.linha):some.size<5&&some.add(d.linha);}else if(d.q!==undefined)alvo=Number(d.q);else if(d.hoje!==undefined)nivel=0;
    else if(d.foco){const k=d.foco;if(foco===k)foco="";else foco=k;document.querySelectorAll("#statEditor .stat-row").forEach(r=>r.classList.toggle("radar-linked",r.dataset.stat===foco));}
    sfx("select");pinta();});
  /* arrastar a barra não pode trocar o próprio controle: atualiza só o que está em volta */
  const troca=(el,html)=>{const n=document.createElement("div");n.innerHTML=html;const v=[...box.children],w=[...n.children];v.forEach((q,i)=>{if(!w[i])return;if(q.contains(el)){q.querySelector("b").textContent=w[i].querySelector("b").textContent;}else q.replaceWith(w[i]);});};
  box.addEventListener("toggle",e=>{if(e.target.matches(".sv8-hist"))historia=e.target.open;},true);
  box.addEventListener("input",e=>{const d=e.target.dataset;if(d.motivo!==undefined){motivo=e.target.value;return;}if(d.nivel!==undefined){nivel=Number(e.target.value);troca(e.target,cresc(cur()));}else if(d.alvo!==undefined){alvo=Number(e.target.value);troca(e.target,dados(cur()));}});
  box.addEventListener("change",e=>{if(e.target.dataset.vs!==undefined){vs=e.target.value;pinta();}});
  /* tocar no gráfico também escolhe o nível */
  const noGraf=e=>{const s=e.target.closest(".sv8-graf");if(!s||e.type==="pointermove"&&!e.buttons)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*GW;nivel=Math.max(1,Math.min(100,Math.round((x-GX)/(GW-GX-10)*99)+1));const i=box.querySelector("[data-nivel]");if(i){i.value=nivel;troca(i,cresc(cur()));}};
  box.addEventListener("pointerdown",noGraf);box.addEventListener("pointermove",noGraf);
  const velho=window.hhStatChart.render,novo=function(...a){velho(...a);pinta();};window.hhStatChart.render=novo;
  try{window.drawRadar=()=>novo(true);}catch(e){}try{drawRadar=window.drawRadar;}catch(e){}
  ["hh:render","hh:pokemonchange"].forEach(k=>document.addEventListener(k,()=>pinta()));document.addEventListener("input",e=>{if(e.target.closest?.("#statEditor"))setTimeout(pinta,0);});
  pinta();window.hhStatVistas={pinta,ir(v){vista=v;pinta();}};
})();
