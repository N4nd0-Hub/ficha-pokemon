/* ============================================================
   V8 — Tempo de jogo: quanto cada treinador passou na Aventura e no Chalé.
   Conta só com a página à vista, e para depois de 10 minutos sem ninguém mexer.
   Fica na ficha: trainer.tempo = {av, ch, d, hav, hch} (segundos; h* = só hoje).
   ============================================================ */
(function(root){
  "use strict";
  const IDLE=10*6e4,MAX=30;
  /* soma dt segundos no lugar w ("av" ou "ch"); vira o dia sozinho */
  function add(t,w,dt,day){
    const n=k=>Math.max(0,Number(t[k])||0);if(t.d!==day){t.d=day;t.hav=0;t.hch=0;}
    if((w==="av"||w==="ch")&&dt>0){dt=Math.min(MAX,dt);t[w]=Math.round((n(w)+dt)*10)/10;t["h"+w]=Math.round((n("h"+w)+dt)*10)/10;}return t;
  }
  const text=s=>{const m=Math.floor(Math.max(0,Number(s)||0)/60);return m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`;};
  if(typeof module!=="undefined"){module.exports={add,text,MAX};return;}
  const day=()=>new Date(Date.now()-3*36e5).toISOString().slice(0,10);
  const T=()=>{try{const t=ensureTrainerData();return t.tempo=t.tempo&&typeof t.tempo==="object"?t.tempo:{};}catch(e){return null;}};
  const where=()=>{const c=document.body.classList;return c.contains("ch7-open")||c.contains("st8-open")?"ch":c.contains("ex7-open")||c.contains("ex7-battle")?"av":"";};
  let last=performance.now(),seen=Date.now(),dirty=0,was="";
  for(const e of ["pointerdown","pointermove","keydown","touchstart","wheel"])addEventListener(e,()=>{seen=Date.now();},{passive:true,capture:true});
  const save=()=>{if(!dirty)return;dirty=0;try{saveState();}catch(e){}};
  function tick(){
    const n=performance.now(),dt=(n-last)/1000;last=n;const w=where();
    if(w&&!document.hidden&&Date.now()-seen<IDLE){const t=T();if(t){add(t,w,dt,day());dirty+=dt;}}
    if(dirty>=60||(was&&!w))save();was=w;paint();
  }
  const get=()=>{const t=T()||{},on=t.d===day();const g={av:t.av||0,ch:t.ch||0,hav:on&&t.hav||0,hch:on&&t.hch||0};g.all=g.av+g.ch;return g;};
  const fmt=k=>text(get()[k]);
  const cells=I=>[["av","Aventura"],["ch","Chalé"]].map(([k,n])=>`<div>${I?.[k]?`<i class="q">${I[k]}</i>`:""}<small>${n}</small><b data-tempo="${k}">${fmt(k)}</b><small>hoje <span data-tempo="h${k}">${fmt("h"+k)}</span></small></div>`).join("");
  const html=I=>`<section class="tmp8"><h4>Seu tempo de jogo</h4><div>${cells(I)}</div></section>`;
  function paint(){document.querySelectorAll("[data-tempo]").forEach(e=>{const v=fmt(e.dataset.tempo);if(e.textContent!==v)e.textContent=v;});}
  setInterval(tick,5000);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){tick();save();}else last=performance.now();});
  addEventListener("pagehide",()=>{tick();save();});
  root.hhTempo={get,fmt,text,html,paint,tick};
})(typeof window!=="undefined"?window:globalThis);
