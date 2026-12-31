/* ============================================================
   V8 — O botão da Porydex: um Pory-aparelho no topo da ficha (no celular, numa
   faixa embaixo da barra), que segue o mouse com os olhos e mostra o placar.
   Clicado, ele sai do lugar, cresce e vira a tela (porydex-v8.js faz a abertura).
   ============================================================ */
(function(){
  "use strict";
  const D=document,P=()=>window.hhPorydex,C=window.hhPoryCorpo;if(!P()||!C)return;
  const calmo=()=>D.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const bt=D.createElement("button");bt.type="button";bt.id="hhDexBtn";bt.className="pdb8";bt.innerHTML=`<canvas aria-hidden="true"></canvas><span><b>Porydex</b><small></small></span><em hidden></em>`;
  const cv=bt.firstElementChild,g=cv.getContext("2d"),tx=bt.querySelector("small"),em=bt.querySelector("em"),memo={k:""};let quer=0,ut=0,ult="",rato=null,desde=0;
  const mq=matchMedia("(max-width:900px)");
  function lugar(){const top=D.querySelector(".topbar");if(!top)return;
    // no vão entre o nome do site e os botões, do tamanho que couber; sem vão (e no celular), numa faixa embaixo da barra
    let v=0,ini=0;if(!mq.matches){const a=top.querySelector(".brand"),z=D.getElementById("hhArenaBtn");if(a&&z?.offsetWidth){ini=(a.firstElementChild||a).getBoundingClientRect().right+22;v=z.getBoundingClientRect().left-ini-10;}}
    const c=v>=300?"":v>=210?"medio":v>=112?"mini":"faixa";if(bt.dataset.t!==c)bt.dataset.t=c;
    if(c==="faixa"){if(top.nextElementSibling!==bt)top.after(bt);}else{const a=top.querySelector(".brand");if(a.nextElementSibling!==bt)a.after(bt);}
    const m=c==="faixa"?0:Math.round(ini-bt.getBoundingClientRect().left+(parseFloat(bt.style.marginLeft)||0));if(m!==(parseFloat(bt.style.marginLeft)||0))bt.style.marginLeft=m?m+"px":"";}
  window.addEventListener("resize",()=>lugar());
  mq.addEventListener?.("change",()=>setTimeout(lugar,40));
  function placar(){const c=P().conta(),n=P().pendentes(),v=c.v+c.ev,k=c.c+c.ec,s=`${v} ${v===1?"visto":"vistos"} · ${k} ${k===1?"capturado":"capturados"}`;if(tx.textContent!==s)tx.textContent=s;em.hidden=!n;if(n)em.textContent=n;bt.setAttribute("aria-label",`Abrir a Porydex: ${s}${n?`, ${n} ${n>1?"prêmios":"prêmio"} para pegar`:""}`);}
  window.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")rato=[e.clientX,e.clientY,performance.now()];},{passive:true});
  /* tamanho e visibilidade vêm dos observadores: medir a página em todo quadro custava caro */
  let tam=[0,0],naTela=true,B=null,medido=null;const mede=()=>{tam=[bt.offsetWidth,bt.clientHeight];};
  if(window.ResizeObserver)new ResizeObserver(mede).observe(bt);if(window.IntersectionObserver)new IntersectionObserver(e=>{naTela=e.at(-1).isIntersecting;}).observe(bt);
  function quadro(n){
    requestAnimationFrame(quadro);if(D.hidden||!bt.isConnected||n-ut<66||D.body.matches(".ar7-open,.ex7-open,.pd8-on"))return;const w=Math.floor(tam[0]/2),h=Math.floor(tam[1]/2);if(!w||!naTela)return;ut=n;const t=n/1000,L=calmo();
    const k=[w,h,quer].join();if(L&&k===ult)return;ult=k;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}g.clearRect(0,0,w,h);
    let ol=[Math.sin(t*.7)>.6?1:Math.sin(t*.5)<-.7?-1:0,0];if(rato&&n-rato[2]<3000){if(rato!==medido){medido=rato;B=bt.getBoundingClientRect();}const dx=rato[0]-B.left-46,dy=rato[1]-B.top-B.height/2,m=Math.hypot(dx,dy)||1;ol=[dx/m,dy/m].map(q=>Math.abs(q)>.35?Math.sign(q):0);}
    C.desenha(g,{memo,x:8,y:6,w:w-21,h:h-8,cab:12,quei:5,lado:4,topo:3,ox:25,oy:6+Math.round((h-8)*.44),or:7,luva:5,rb:6,ant:.55,emb:w>120?[w-25,6+Math.round((h-9)*.5),7]:null},{t:L?0:t,olho:L?[0,0]:ol,humor:quer?"feliz":"",pisca:!L&&t%4.3<.14,giro:quer?t*5:0,aceno:quer&&!L?.7+.25*Math.sin(t*12):0});
  }
  bt.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")quer=1;});bt.addEventListener("pointerleave",()=>{quer=0;});bt.addEventListener("focus",()=>{if(bt.matches(":focus-visible"))quer=1;});bt.addEventListener("blur",()=>{quer=0;});
  bt.addEventListener("click",()=>{quer=0;P().open("reg");});
  /* o mesmo aparelho, pequeno, para a barra do Explorar */
  {const c=D.createElement("canvas");c.width=c.height=34;C.desenha(c.getContext("2d"),{memo:{k:""},x:9,y:7,w:15,h:23,cab:9,quei:6,lado:2,topo:3,ox:16.5,oy:13,or:4,luva:4,rb:6},{t:0,olho:[0,0]});D.documentElement.style.setProperty("--pd-ic",`url(${c.toDataURL()})`);}
  lugar();placar();mede();requestAnimationFrame(quadro);setInterval(()=>{lugar();placar();},2500);D.addEventListener("hh-dex-muda",()=>setTimeout(placar,0));
})();
