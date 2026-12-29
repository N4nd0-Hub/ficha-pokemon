/* ============================================================
   V8 — Imagem da PokeAPI que não abriu: tenta o espelho uma vez antes de desistir.
   O sw.js já faz isso para tudo; aqui é para quem está sem ele (primeira visita, aba anônima).
   Vem antes dos outros scripts: precisa ouvir o erro primeiro.
   ============================================================ */
(function(root){
  "use strict";
  const RX=/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/(?:master|main)\/(sprites\/.+)$/;
  const espelho=u=>{const m=RX.exec(u||"");return m?"https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/"+m[1]:"";};
  if(typeof module!=="undefined"&&module.exports){module.exports={espelho};return;}
  /* solta = imagem criada no código, que não passa pelo ouvinte da página */
  const troca=(i,e)=>{const u=espelho(i.currentSrc||i.src);if(!u)return;e.stopImmediatePropagation();i.src=u;};
  root.addEventListener("error",e=>{if(e.target instanceof HTMLImageElement)troca(e.target,e);},true);
  const N=root.Image;if(N){const I=function(w,h){const i=new N(w,h);i.addEventListener("error",e=>{if(!i.isConnected)troca(i,e);});return i;};I.prototype=N.prototype;root.Image=I;}
})(typeof window!=="undefined"?window:globalThis);
