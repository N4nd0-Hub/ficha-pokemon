/* V8 — Substitute em campo: o boneco de treino na frente do Pokémon, com a vida dele.
   Folha: scripts/build-substitute.py. A luta manda em cada evento ev.sub = {lado,hp,max,dano,cena}. */
(function(){
  "use strict";
  const pc=(hp,max)=>Math.max(hp>0?1:0,Math.min(100,Math.round(100*hp/Math.max(1,max||hp)))),cor=p=>p<=25?"low":p<=50?"mid":"",gasto=p=>p<=34?2:p<=67?1:0;
  /* do meu lado aparecem os números; do rival, a porcentagem, igual à barra de HP */
  const num=(hp,max,cls)=>/^me/.test(cls)?`${hp}/${max}`:`${pc(hp,max)}%`;
  function html(s,cls,cena=""){
    if(!(s?.sub>0))return "";const max=Math.max(s.subMax||0,s.sub),p=pc(s.sub,max);
    return `<div class="ar7-sub ${cls} g${gasto(p)}${cena?" "+cena:""}" role="img" aria-label="Substitute: ${p}% da vida"><div class="sb8-hp ${cor(p)}"><b>Substitute</b><i style="--w:${p}%"></i><small>${num(s.sub,max,cls)}</small></div><div class="sb8-b"></div></div>`;
  }
  const limpa=e=>e.classList.remove("surge","bate","quebra");
  function barra(e,hp,max,cls){
    const p=pc(hp,max),h=e.querySelector(".sb8-hp");h.className="sb8-hp "+cor(p);h.querySelector("i").style.setProperty("--w",p+"%");h.querySelector("small").textContent=num(hp,max,cls);
    if(hp>0){e.classList.remove("g0","g1","g2");e.classList.add("g"+gasto(p));}e.setAttribute("aria-label",`Substitute: ${p}% da vida`);
  }
  /* deixa o campo igual ao estado: põe, tira ou só atualiza a barra */
  function acerta(sp,s,cls){
    if(!sp)return;const e=sp.querySelector(".ar7-sub");
    if(!(s?.sub>0)){if(e&&!e.classList.contains("quebra")&&!e.dataset.cai)e.remove();return;}
    if(!e)sp.insertAdjacentHTML("beforeend",html(s,cls));else if(!e.classList.contains("quebra"))barra(e,s.sub,Math.max(s.subMax||0,s.sub),cls);
  }
  function cena(sp,q,cls,som){
    if(!sp)return 0;let e=sp.querySelector(".ar7-sub");
    if(q.cena==="surge"){e?.remove();sp.insertAdjacentHTML("beforeend",html({sub:q.hp,subMax:q.max},cls,"surge"));e=sp.querySelector(".ar7-sub");som?.("page");setTimeout(()=>e.classList.remove("surge"),1020);return 1100;}
    if(!e){sp.insertAdjacentHTML("beforeend",html({sub:q.hp+q.dano,subMax:q.max},cls));e=sp.querySelector(".ar7-sub");void e.offsetWidth;}
    limpa(e);void e.offsetWidth;barra(e,q.hp,q.max,cls);
    const n=document.createElement("b");n.className="ar7-p sb8-dano";n.textContent="-"+q.dano;e.append(n);setTimeout(()=>n.remove(),1000);
    if(q.cena==="quebra"){e.classList.add("quebra");som?.("cancel");setTimeout(()=>e.remove(),1080);return 1150;}
    e.classList.add("bate");som?.("type");setTimeout(()=>e.classList.remove("bate"),560);return 760;
  }
  window.hhSub={html,acerta,cena};
})();
