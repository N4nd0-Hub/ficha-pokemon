/* ============================================================
   V8 — Painel de ações da batalha: golpes, visor, o que vai junto do golpe,
   o que gasta o turno e a equipe. Só monta a tela: as contas e as jogadas são
   de arena-online-v7.js, que lê os mesmos data-ar.
   ============================================================ */
(function(root){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T18="Normal Fire Water Electric Grass Ice Fighting Poison Ground Flying Psychic Bug Rock Ghost Dragon Dark Steel Fairy".split(" ");
  const gema=(t,s=26)=>{const i=T18.indexOf(t);return i<0?"":`<i class="gm8" style="--s:${s}px;--gx:${i%6};--gy:${i/6|0}" role="img" aria-label="${t}"></i>`;};
  const CAT=c=>/^phys/i.test(c)?["fis","Físico"]:/^spec/i.test(c)?["esp","Especial"]:["sta","Status"];
  /* o que o golpe faz com o alvo: classe, frase e marca */
  const efeito=q=>!q?["","",""]:q.label==="imune"?["imu","Sem efeito","✕"]:q.mult>=4?["se","Super efetivo ×4","▲▲"]:q.mult>1?["se","Super efetivo ×2","▲"]:q.mult<=.25?["ne","Pouco efetivo ×¼","▼▼"]:q.mult<1?["ne","Pouco efetivo ×½","▼"]:["","Dano normal",""];
  const mira=(acc,z)=>z||acc==null?`<span class="pl8-mi"><b>não erra</b></span>`:`<span class="pl8-mi" title="Precisão ${acc}%"><u>${[0,1,2,3,4].map(i=>`<i${acc>i*20+9?' class="on"':""}></i>`).join("")}</u><b>${acc}%</b></span>`;
  function golpe(m){const [ck,cn]=CAT(m.cat),[ek,ef,es]=efeito(m.q),dano=ck!=="sta";
    return `<button type="button" class="mv8${m.z?" z":""}${ek?" "+ek:""}${dano?"":" st"}" data-ar="move" data-idx="${m.i}" data-vi="g${m.i}" ${ek&&m.q?`data-mira="${ek}"`:dano?`data-mira="ok"`:""} ${m.off?"disabled":""} style="--t:${m.cor};--td:${m.esc}" aria-label="${esc(`${m.nome}, ${m.tipo}, ${cn}${m.q?`, ${m.q.label}, ${ef}`:""}${m.acc!=null&&!m.z?`, precisão ${m.acc}%`:""}${m.off&&m.porque?`. ${m.porque}`:""}`)}">
      <span class="mv8-a">${gema(m.tipo,28)}<b>${m.z?"Z-":""}${esc(m.nome)}</b>${m.i<9?`<kbd>${m.i+1}</kbd>`:""}</span>
      <span class="mv8-b"><i class="ct8 ${ck}" title="${cn}"></i>${m.q?`<em>${esc(m.q.label)}</em>${es?`<strong>${es}</strong>`:""}`:`<em class="s">${cn}</em>`}${m.selo?`<small class="mv8-s">${esc(m.selo)}</small>`:""}${m.cura?`<small class="mv8-s cu">${m.cura[0]}/${m.cura[1]}</small>`:""}${mira(m.acc,m.z)}</span></button>`;}
  /* visor: uma linha de números e o texto do que está sob o mouse, o dedo ou o foco */
  function visorGolpe(m){const [,cn]=CAT(m.cat),[ek,ef]=efeito(m.q);
    return `<div class="vs8-t">${gema(m.tipo,34)}<div><b>${m.z?"Z-":""}${esc(m.nome)}</b><small>${esc(m.tipo)}${m.conv?` · ${esc(m.conv)}`:""} · ${cn}${m.marcas?.length?` · ${esc(m.marcas.join(", "))}`:""}</small></div>${m.poder?`<span><small>Power</small><b>${m.poder}</b></span>`:""}<span><small>Precisão</small><b>${m.z||m.acc==null?"não erra":m.acc+"%"}</b></span></div>
      <p>${m.off&&m.porque?`<em class="ne">${esc(m.porque)}</em> `:m.q?`<em class="${ek}">${ef}${m.stab?` · STAB`:""}</em> `:""}${esc(m.desc||(m.q?m.q.title:""))}</p>`;}
  const visorTexto=(n,t,ic="")=>`<div class="vs8-t">${ic}<div><b>${esc(n)}</b></div></div><p>${esc(t)}</p>`;
  const visorMon=m=>`<div class="vs8-t">${m.img?`<img src="${esc(m.img)}" alt="" width="34" height="34">`:""}<div><b>${esc(m.nome)}</b><small>${m.tipos.map(t=>gema(t,16)+esc(t)).join(" ")}</small></div><span><small>HP</small><b>${m.fora?"0":m.hp}/${m.max}</b></span></div><p>${m.porque?esc(m.porque):m.contra?`<em class="${m.contra[0]}">${esc(m.contra[1])}</em>`:"Troca normal: nem vantagem nem desvantagem de tipo."}</p>`;
  const hpc=p=>p>50?"":p>20?" mid":" low";
  function mon(m,grande){const p=m.max?Math.max(0,Math.min(100,100*m.hp/m.max)):0;
    return `<button type="button" class="eq8${m.fora?" ko":""}${m.ativo?" at":""}${grande?" gr":""}" data-ar="switch" data-idx="${m.i}" data-vi="t${m.i}" ${m.off?"disabled":""} aria-label="${esc(`${m.ativo?"Em campo: ":"Trocar para "}${m.nome}, ${m.fora?"desmaiado":`${m.hp} de ${m.max} HP`}`)}"><span class="eq8-f">${m.img?`<img src="${esc(m.img)}" alt="" width="40" height="40">`:`<b>${esc(m.nome.slice(0,1))}</b>`}${m.contra&&!m.fora&&!m.ativo?`<u class="${m.contra[0]}"></u>`:""}</span><b class="eq8-n">${esc(m.nome)}</b><i class="eq8-h${hpc(p)}"><i style="width:${m.fora?0:Math.max(3,p)}%"></i></i>${grande?`<small>${m.fora?"desmaiado":`${m.hp}/${m.max}`}</small>`:""}</button>`;}
  const tecla=(o)=>`<button type="button" class="ac8 ${o.k}${o.on?" on":""}" data-ar="${o.ar}" ${o.v?`data-v="${o.v}"`:""} ${o.form!=null?`data-form="${o.form}"`:""} data-vi="${o.vi}" ${o.on!=null?`aria-pressed="${!!o.on}"`:""} ${o.cor?`style="--t:${o.cor}"`:""}>${o.on!=null?`<s></s>`:""}${o.ic}<span><b>${esc(o.nome)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:""}</span></button>`;
  let V={};
  /* monta tudo. d: {pergunta, alvos, golpes, junto, gasta, aviso, time, titulo, forcado, escolhe} */
  function monta(d,visto){V={};
    for(const m of d.golpes||[])V["g"+m.i]=visorGolpe(m);for(const m of d.time||[])V["t"+m.i]=visorMon(m);for(const o of [...(d.junto||[]),...(d.gasta||[])])V[o.vi]=visorTexto(o.nome,o.texto||"",o.ic);
    const pad=d.golpes?.length?"g"+(d.golpes.find(m=>!m.off)||d.golpes[0]).i:d.time?.length?"t"+(d.time.find(m=>!m.off)||d.time[0]).i:"";const morto=d.escolhe&&d.time?.some(m=>m.off&&"t"+m.i===visto);d.visto=V[visto]&&!morto?visto:pad;
    return `<div class="pl8${d.escolhe?" escolhe":""}">${d.pergunta}${d.alvos||""}${d.forcado||""}
      ${d.golpes?.length?`<div class="ar7-moves pl8-g">${d.golpes.map(golpe).join("")}</div>`:""}
      ${d.visto?`<div class="vs8" aria-live="off">${V[d.visto]}</div>`:""}
      ${d.junto?.length?`<div class="pl8-l"><h5>Junto do golpe</h5><div class="pl8-j">${d.junto.map(tecla).join("")}</div></div>`:""}
      ${d.gasta?.length?`<div class="pl8-l"><h5>Gasta o turno</h5><div class="pl8-x" style="--n:${d.gasta.length}">${d.gasta.map(tecla).join("")}</div></div>`:""}
      ${d.aviso?`<p class="ar9-tired">${d.aviso}</p>`:""}
      ${d.time?.length?`<div class="pl8-l"><h5>${d.titulo}</h5><div class="pl8-t">${d.time.map(m=>mon(m,d.escolhe)).join("")}</div></div>`:""}</div>`;}
  const api={monta,efeito,gema,T18};
  if(typeof module!=="undefined")module.exports=api;
  if(!root.document)return;
  /* ícones de categoria e de sair, desenhados à mão */
  const BM={fis:["..1..1..1..","...1.1.1...","....222....",".112232211.","....222....","...1.1.1...","..1..1..1.."],esp:["...11111...","..1.....1..",".1..222..1.",".1.2.3.2.1.",".1..222..1.","..1.....1..","...11111..."],sta:["..1111111..",".122222331.","12222233331","12212233231","12222233331",".122222331.","..1111111.."],
    foge:["....11111....","....12221....","....12221....","....12221....","....122211...","....1222221..","1.1.12222221.",".1..12222221.","1.1.33333333.","....3.3.3.3.."],bandeira:[".1...........",".1222222.....",".12222222222.",".12222222222.",".12222222222.",".1....222222.",".1...........",".1...........",".1...........","111.........."]},
    CO={fis:["#ffd08a","#ff9a4c","#fff6d0"],esp:["#a8c8ff","#6c94ff","#ffffff"],sta:["#c4bcd8","#a69cc0","#eeeaf8"],foge:["#2a1810","#c88850","#f0d8a8"],bandeira:["#d8c8a0","#f4f6fb","#c0c4d4"]};
  const st=root.document.documentElement.style;for(const k in BM){const L=BM[k],c=root.document.createElement("canvas");c.width=L[0].length;c.height=L.length;const g=c.getContext("2d");L.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=="."){g.fillStyle=CO[k][q-1];g.fillRect(x,y,1,1);}}));st.setProperty("--p8-"+k,`url(${c.toDataURL()})`);}
  /* visor e mira no campo ao passar o mouse, focar ou segurar o dedo */
  const doc=root.document;let aberto="",segura=0,comeu=false;
  const tiraMira=()=>doc.querySelectorAll(".mira8").forEach(q=>q.remove());
  function mostra(b){const vi=b?.dataset.vi,box=b?.closest(".pl8")?.querySelector(".vs8");if(!box||!V[vi])return;if(aberto!==vi||!box.dataset.k||box.dataset.k!==vi){aberto=vi;box.dataset.k=vi;box.innerHTML=V[vi];box.classList.remove("muda");void box.offsetWidth;box.classList.add("muda");}
    tiraMira();const k=b.dataset.mira;if(!k||b.disabled)return;const cls=api.alvo?.()||["foe"];for(const c of cls){const e=doc.querySelector(`.ar7-field .ar7-mon.${c}`);if(e&&!e.classList.contains("fainted")){const i=doc.createElement("i");i.className="mira8 "+k;i.innerHTML="<b></b><b></b><b></b><b></b>";e.append(i);}}}
  doc.addEventListener("pointerover",e=>{if(e.pointerType==="touch")return;const b=e.target.closest?.(".pl8 [data-vi]");if(b)mostra(b);else if(!e.target.closest?.(".pl8"))tiraMira();});
  doc.addEventListener("focusin",e=>{const b=e.target.closest?.(".pl8 [data-vi]");if(b&&b.matches(":focus-visible"))mostra(b);});
  doc.addEventListener("pointerdown",e=>{comeu=false;const b=e.target.closest?.(".pl8 [data-vi]");if(!b||e.pointerType!=="touch")return;clearTimeout(segura);segura=setTimeout(()=>{comeu=true;mostra(b);try{root.navigator.vibrate?.(12);}catch(_){}},320);});
  for(const n of ["pointerup","pointercancel"])doc.addEventListener(n,()=>clearTimeout(segura));
  doc.addEventListener("pointermove",e=>{if(e.pointerType==="touch"&&(Math.abs(e.movementX)+Math.abs(e.movementY))>8)clearTimeout(segura);});
  doc.addEventListener("contextmenu",e=>{if(e.target.closest?.(".pl8 [data-vi]"))e.preventDefault();});
  /* segurou para ler: soltar não usa o golpe */
  doc.addEventListener("click",e=>{if(comeu&&e.target.closest?.(".pl8")){comeu=false;e.preventDefault();e.stopPropagation();}else tiraMira();},true);
  /* 1 a 9 usam o golpe */
  doc.addEventListener("keydown",e=>{if(!/^[1-9]$/.test(e.key)||e.repeat||e.ctrlKey||e.metaKey||e.altKey||root.hhAbertura?.atual||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;const b=[...doc.querySelectorAll(".pl8 .mv8")].find(q=>q.offsetParent&&q.dataset.idx===String(e.key-1));if(b&&!b.disabled){e.preventDefault();b.click();}});
  api.visto=()=>aberto;root.hhPainel=api;
})(typeof window!=="undefined"?window:globalThis);
