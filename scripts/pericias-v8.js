/* ============================================================
   V8 — Perícias no mundo: a rolagem na tela. Contas em pericias-regras-v8.js.
   explore-v7.js chama hhPericias(ctx). Quem precisa de um teste faz
     const r=await PER.testa({p:"furtividade",dif:"dificil",por:"Passar pelo vigia",bonus:[["No mato",15]]});   r.ok, r.r
   O Mestre também pede testes para o grupo pelo painel dele (pede / peer).
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhPericiasRegras;if(!R)return;
  /* desenhos de 11 × 11: # claro, + escuro */
  const IC={atletismo:"....##.....|...####....|...###.....|..####..##.|.######.###|.###.#####+|##..+####+.|#...++##+..|....+++#+..|.....+##+..|......##...",acrobacia:"........##.|.......####|........##.|..#..###...|.##.####...|##.###+....|..###+.....|.###++#....|###..+##...|##....+##..|#......+##.",furtividade:"...#####...|..#######..|.#########.|.###+++###.|.##+++++##.|.#+#+++#+#.|.#+++++++#.|.##+++++##.|..###+###..|.#########.|###########",
    percepcao:"...........|...........|...#####...|.##.....##.|#...+++...#|#..+###+..#|#...+++...#|.##.....##.|...#####...|...........|...........",investigacao:"..####.....|.#++++#....|#+....+#...|#+....+#...|#+....+#...|#+....+#...|.#++++#....|..######...|......+##..|.......+##.|........++.",sobrevivencia:".....#.....|....###....|....###....|...##+##...|...#+++#...|..##+#+##..|..#++#++#..|.##+###+##.|.#++++++++.|....+#+....|..#######..",
    medicina:"...........|....###....|....###....|....###....|.#########.|.#########.|.####+####.|....###+...|....###....|....+++....|...........",adestramento:"..##...##..|..##...##..|#.##...##.#|##...#...##|.#..###..#.|...#####...|..#######..|..#######..|..###+###..|...#+++#...|...........",persuasao:"...........|.#########.|###########|##+#+#+#+##|###########|##+#+#+####|###########|.#########.|...###+....|...##......|...#.......",
    intimidacao:"#.........#|##.......##|.##.....##.|..##...##..|...........|.###...###.|.####.####.|..##...##..|...........|.#.#.#.#.#.|.#########.",enganacao:"..#######..|.#########.|#+++###+++#|#++#####++#|###########|####+#+####|##+#####+##|.##+++++##.|..#######..|...#####...|....###....",ocultismo:"....###....|..##...##..|.#...#...#.|.#..###..#.|#..#+#+#..#|#.##+++##.#|#...###...#|.#...#...#.|.#.......#.|..##...##..|....###...."};
  const cIc={};
  function icone(k,cor="#ffd86a",esc="#a8641c"){const q=k+cor;if(cIc[q])return cIc[q];const c=document.createElement("canvas");c.width=c.height=11;const g=c.getContext("2d");(IC[k]||IC.percepcao).split("|").forEach((l,y)=>[...l].forEach((v,x)=>{if(v===".")return;g.fillStyle=v==="#"?cor:esc;g.fillRect(x,y,1,1);}));return cIc[q]=c.toDataURL();}
  const NR={critico:"CRÍTICO!",sucesso:"SUCESSO",falha:"FALHA",desastre:"DESASTRE"};
  window.hhPericias=c=>{
    const {esc,sfx}=c,W=()=>window.hhWorld,lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia("(prefers-reduced-motion: reduce)").matches,nota=(f,ms,o)=>{try{window.hhClassicSfx?.nota?.(f,ms,o);}catch(e){}};
    let on=null;const EQ=window.hhEquip,time=()=>c.teamState().map(q=>({nome:q.p.name||q.p.speciesName||"",tipos:[q.p.type1,q.p.type2].filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1).toLowerCase()),fora:q.fainted}));
    /* equipamento passivo, sapatos e clima entram sozinhos */
    const clima=()=>{const m=W()?.cur;return m?.kind==="out"&&!c.root.hidden?c.cond().wk:"";};
    function conta(p,o={}){const q=R.conta(c.trainer(),p,{time:time(),...o,bonus:[...(EQ?EQ.ajustes(EQ.tem,p,{clima:clima(),corre:o.corre}):[]),...(o.bonus||[])]});const k=EQ?.passivo("critico")||0;if(k)q.critico=Math.min(q.alvo,q.critico+k);return q;}
    const chance=(p,o)=>conta(p,o).chance,rot=(txt,p,o)=>`${txt} · ${R.P[p].n} ${chance(p,o)}%`;
    /* ---------- a tela do teste: o dado no meio, os bônus embaixo ---------- */
    async function testa(o){
      if(on)return {ok:false,r:"falha",dados:[],vale:100};const {p,dif="normal",por="",uso="",corre=0}=o,bonus=[...(o.bonus||[])];W()?.stop();
      const attr=R.acha(c.trainer(),p)?.attribute||R.P[p].a,leve=lite(),box=document.createElement("div");box.className="pts8";box.setAttribute("role","dialog");box.setAttribute("aria-label",`Teste de ${R.P[p].n}`);box.tabIndex=-1;
      (W()?.el?.isConnected&&!c.root.hidden?W().el:document.body).append(box);on=box;
      const D=window.hhDadoTeste?.cria({lite:leve});let q=conta(p,{dif,bonus,corre}),r=null,gasto=0;
      const ouve={};const tecla=e=>{const z=["z","Z"," ","Enter","e","E"].includes(e.key);if(z&&document.activeElement?.closest?.(".pts8 button")&&e.key!=="z"&&e.key!=="Z")return;if(z||["Escape","x","X"].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)ouve.f?.();}else if(/^Arrow|^[wasdcm]$/i.test(e.key)){e.preventDefault();e.stopPropagation();if(/^Arrow(Left|Right)/.test(e.key)){const L=[...box.querySelectorAll("button:not(:disabled)")],i=L.indexOf(document.activeElement);L[(i+(e.key==="ArrowRight"?1:-1)+L.length)%L.length]?.focus();}}};
      window.addEventListener("keydown",tecla,true);for(const t of ["pointerdown","pointerup","click"])box.addEventListener(t,e=>e.stopPropagation());
      const sinal=(n,v)=>`<span>${esc(n)}</span><b class="${v<0?"n":""}">${v>0?"+":"−"}${Math.abs(v)}</b>`;
      const veste=()=>{
        const G=EQ&&!o.semItem?EQ.gastos(EQ.tem,p,attr,uso).filter(i=>i.tipo!=="bonus"||!gasto):[];
        box.innerHTML=`<div class="pts8-t"><i style="background-image:url(${icone(p)})"></i><b>${esc(q.n)}</b><small>${esc(por)}</small></div>
          <div class="pts8-alvo"><small>Tire até</small><b>${q.alvo}</b></div>
          <div class="pts8-mesa"><div class="pts8-raio" aria-hidden="true"></div><div class="pts8-dados"></div><strong hidden></strong></div>
          <p class="pts8-dica">${leve?"Role o dado":matchMedia("(pointer:coarse)").matches?"Toque no dado para rolar":"Clique no dado para rolar"}</p>
          <ul>${q.partes.map(([n,v],i)=>`<li style="--i:${i}">${i?sinal(n,v):`<span>${esc(n)}</span><b class="b">${v}</b>`}</li>`).join("")}<li class="g" style="--i:${q.partes.length}"><span>${q.grau?`${esc(q.pericia)} ${q.grau}`:"Sem treino"}</span><b class="b">${q.dados} dado${q.dados>1?q.pior?"s, o pior":"s, o menor":""}</b></li></ul>
          ${G.length?`<nav>${G.map(i=>`<button type="button" data-i="${i.key}"><img src="${EQ.sprite(i.key)}" alt="" width="30" height="30"><span><b>${esc(i.name)}</b><small>${i.tipo==="bonus"?`+${i.mais}`:"Sem rolar"} · ×${EQ.tem(i.key)}</small></span></button>`).join("")}</nav>`:""}`;
        const M=box.querySelector(".pts8-dados");for(let i=0;i<q.dados;i++){const b=document.createElement("button");b.type="button";b.className="pts8-dado";b.setAttribute("aria-label","Rolar o dado");const z=D?.novo(i);if(z)b.append(z.cv);else b.textContent="?";b._d=z;b.addEventListener("click",()=>ouve.f?.());M.append(b);}M.dataset.n=q.dados;
      };
      const espera=()=>new Promise(ok=>{ouve.f=()=>ok("");box.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>ok(b.dataset.i)));box.querySelector(".pts8-dado")?.focus({preventScroll:true});});
      const dorme=ms=>new Promise(ok=>{const t=setTimeout(ok,ms);ouve.f=()=>{clearTimeout(t);ok(1);};});
      const fecha=()=>{window.removeEventListener("keydown",tecla,true);D?.fim();box.remove();on=null;W()?.focus?.();c.save();if(corre&&r&&!r.auto&&EQ?.tem("runningshoes")&&c.hpNow()>6){c.setHp(c.hpNow()-5);c.paintHp();c.toast("Sapatos de Corrida: −5 de Vida.");}};
      sfx("select");
      try{for(;;){
        veste();const k=await espera();
        if(k&&EQ.I[k]){if(!EQ.gasta(k))continue;c.save();const i=EQ.I[k];if(i.tipo==="bonus"){gasto=1;bonus.push([i.name,i.mais]);q=conta(p,{dif,bonus,corre});sfx("coin");continue;}r={ok:true,r:"sucesso",auto:1,dados:[],vale:0,conta:q};const S=box.querySelector("strong");box.classList.add("fim","ok");S.hidden=false;S.className="sucesso";S.textContent=i.name.toUpperCase();box.querySelector(".pts8-dica").textContent="";sfx("level");await dorme(leve?600:1000);return r;}
        r={...R.rola(q),conta:q};box.classList.add("rola");box.querySelector(".pts8-dica").textContent="";box.querySelector("nav")?.remove();const B=[...box.querySelectorAll(".pts8-dado")],vence=r.dados.indexOf(r.vale);
        if(!leve&&D){let pula=0;ouve.f=()=>{pula=1;};await Promise.all(B.map((b,i)=>b._d.rola(r.dados[i],900+i*170,()=>pula,()=>{nota(150+i*35,45,{v:.07});b.classList.add("caiu");})));}else B.forEach((b,i)=>b._d?b._d.para(r.dados[i]):b.textContent=r.dados[i]);
        B.forEach((b,i)=>b.classList.add(i===vence?"vale":"resto"));box.classList.remove("rola");if(!leve&&B.length>1)await dorme(260);
        if(B[vence]&&!leve){const M=box.querySelector(".pts8-mesa").getBoundingClientRect(),z=B[vence].getBoundingClientRect();B[vence].style.setProperty("--dx",Math.round(M.left+M.width/2-z.left-z.width/2)+"px");B[vence].style.setProperty("--dy",Math.round(M.top+M.height/2-z.top-z.height/2-34)+"px");}const S=box.querySelector("strong");S.hidden=false;S.className=r.r;S.textContent=NR[r.r];box.classList.add("fim",r.ok?"ok":"mal");if(B[vence]?._d)B[vence]._d.cor(r.ok?r.r==="critico"?"ouro":"verde":"rubro");sfx(r.r==="critico"?"level":r.ok?"coin":"error");
        if(!r.ok&&EQ?.tem("eq-talisma")&&!o.semItem){const nv=document.createElement("nav");nv.innerHTML=`<button type="button" data-r="1"><img src="${EQ.sprite("eq-talisma")}" alt="" width="30" height="30"><span><b>Rolar de novo</b><small>Talismã da Sorte · ×${EQ.tem("eq-talisma")}</small></span></button><button type="button" data-r=""><span><b>Aceitar</b><small>Seguir com a falha</small></span></button>`;box.append(nv);
          const z=await new Promise(ok=>{ouve.f=()=>ok(document.activeElement?.dataset?.r==="1");nv.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>ok(!!b.dataset.r)));setTimeout(()=>nv.lastChild.focus({preventScroll:true}),30);});if(z&&EQ.gasta("eq-talisma")){box.className="pts8";continue;}return r;}
        await dorme(r.r==="critico"||r.r==="desastre"?1700:1300);return r;
      }}finally{fecha();}
    }
    const resumo=(r,q)=>`${q.n}: ${r.vale} (até ${q.alvo}), ${({critico:"sucesso crítico",sucesso:"sucesso",falha:"falha",desastre:"desastre"})[r.r]}`;
    /* ---------- pedido do Mestre ---------- */
    const nomeDif=[["facil","Fácil"],["normal","Normal"],["dificil","Difícil"],["extrema","Muito difícil"]];
    const painel=()=>`<details class="w8-tp pts8-gm"><summary>Pedir um teste ao grupo</summary><form data-pts8><select name="p" aria-label="Perícia">${Object.entries(R.P).map(([k,q])=>`<option value="${k}">${q.n}</option>`).join("")}</select><select name="d" aria-label="Dificuldade">${nomeDif.map(([k,n])=>`<option value="${k}"${k==="normal"?" selected":""}>${n}</option>`).join("")}</select><input name="t" maxlength="60" placeholder="Para quê? (opcional)" autocomplete="off"><button type="submit" class="ex7-btn primary">Pedir</button></form></details>`;
    function pede(f){const d=new FormData(f),p=String(d.get("p")),dif=String(d.get("d")),t=String(d.get("t")||"").slice(0,60);if(!R.P[p])return;const n=(W()?.peers||[]).length;if(!n||!W().tell("pt",{p,d:dif,t})){c.toast(n?"O grupo não recebeu. Se você está invisível, apareça primeiro.":"Não há ninguém do grupo na Aventura agora.");return;}c.toast(`Teste de ${R.P[p].n} pedido ao grupo.`);}
    let fila=0;function peer(p,o){if(!o?.gm||!R.P[p.p]||fila||Date.now()-(peer.t||0)<1500)return;peer.t=Date.now();fila=1;const dif=R.DIF[p.d]!==undefined?p.d:"normal",por=String(p.t||"").slice(0,60)||"Pedido do Mestre",t0=Date.now();
      const vai=async()=>{if(c.blocked()||W().talking){if(Date.now()-t0>9e4)fila=0;else setTimeout(vai,700);return;}fila=0;const r=await testa({p:p.p,dif,por});W().chat?.(resumo(r,r.conta));};vai();}
    document.addEventListener("submit",e=>{const f=e.target.closest?.("form[data-pts8]");if(!f||!c.gm.on)return;e.preventDefault();e.stopPropagation();pede(f);},true);
    return {get on(){return !!on||!!EQ?.on;},testa,conta,chance,rot,resumo,painel,peer,P:R.P};
  };
  window.hhPericias.icone=n=>{const k=Object.keys(R.P).find(k=>k===n||R.P[k].n===n);return k?icone(k):"";};
  /* na ficha: o nome da perícia sugere as que o mundo conhece */
  const lista=()=>{if(document.getElementById("pts8-lista"))return;const d=document.createElement("datalist");d.id="pts8-lista";d.innerHTML=Object.values(R.P).map(q=>`<option value="${q.n}">${q.v}</option>`).join("");document.body.append(d);};
  document.addEventListener("focusin",e=>{if(e.target.matches?.(".trainer-skill-name")){lista();e.target.setAttribute("list","pts8-lista");}});
})();
