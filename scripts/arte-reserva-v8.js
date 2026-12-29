/* ============================================================
   V8 — Imagens da PokeAPI que não somem. O sw.js guarda cada uma no aparelho; aqui a página
   • tenta de novo por outro endereço antes de mostrar o quadradinho quebrado;
   • segura na memória as que já abriram: redesenhar a tela não pede de novo;
   • com tempo livre, já deixa guardadas as da equipe, do PC e da Mochila.
   Vem antes dos outros scripts: precisa ouvir o erro primeiro.
   ============================================================ */
(function(root){
  "use strict";
  const RX=/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/(?:master|main)\/(sprites\/[^?]+)/,EX=/^https:\/\/cdn\.jsdelivr\.net\/gh\/PokeAPI\/sprites@master\/(sprites\/[^?]+)/;
  const espelho=u=>{const m=RX.exec(u||"");return m?"https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/"+m[1]:"";};
  const caminho=u=>(RX.exec(u||"")||EX.exec(u||"")||[])[1]||"";
  /* depois do erro n, para onde ir e quanto esperar */
  function proxima(u,n){const c=caminho(u);if(!c)return null;const J="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/"+c,R="https://raw.githubusercontent.com/PokeAPI/sprites/master/"+c;return [[J,0],[R+"?t=1",900],[J+"?t=2",2600]][n]||null;}
  if(typeof module!=="undefined"&&module.exports){module.exports={espelho,proxima};return;}
  const vez=new WeakMap(),memo=new Map(),N=root.Image;
  function troca(i,e){
    const c=caminho(i.currentSrc||i.src);if(!c)return;const v=vez.get(i),n=v?.c===c?v.n:0,q=proxima(i.src,n);if(!q)return;
    e.stopImmediatePropagation();vez.set(i,{c,n:n+1});const era=i.src;
    if(!q[1]){i.src=q[0];return;}
    i.setAttribute("data-arte-espera","");setTimeout(()=>{if(i.src===era)i.src=q[0];},q[1]);
  }
  function segura(i){i.removeAttribute?.("data-arte-espera");const u=i.currentSrc||i.src;if(!caminho(u))return;const k=u+(i.crossOrigin||"");if(memo.has(k))return;const g=new N();if(i.crossOrigin!=null)g.crossOrigin=i.crossOrigin;g.src=u;memo.set(k,g);if(memo.size>260)memo.delete(memo.keys().next().value);}
  root.addEventListener("error",e=>{if(e.target instanceof HTMLImageElement)troca(e.target,e);},true);
  root.addEventListener("load",e=>{if(e.target instanceof HTMLImageElement)segura(e.target);},true);
  /* imagem criada no código não passa pelos ouvintes da página */
  if(N){const I=function(w,h){const i=new N(w,h);i.addEventListener("error",e=>{if(!i.isConnected)troca(i,e);});return i;};I.prototype=N.prototype;root.Image=I;}
  const st=document.createElement("style");st.textContent="img[data-arte-espera]{visibility:hidden!important}";document.head.append(st);
  /* guarda antes de precisar, duas por vez, só com o sw.js no comando */
  async function adianta(){
    if(!navigator.serviceWorker?.controller||navigator.connection?.saveData||!root.caches)return;
    try{
      const L=new Set();for(const p of state.pokemon||[]){if(RX.test(p.imageUrl||""))L.add(p.imageUrl);const d=Number(String(p.dex||"").replace(/\D/g,""));if(d>0&&d<1026)L.add(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.shiny?"shiny/":""}${d}.png`);}
      for(const q of Object.keys(state.combatBag||{}).slice(0,150))if(/^[a-z0-9-]+$/.test(q)&&root.POKEAPI_ITEM_BY_SLUG?.has?.(q)!==false)L.add(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${q}.png`);
      const c=await caches.open("hh-artes-1"),tem=new Set((await c.keys()).map(r=>r.url)),F=[...L].filter(u=>!tem.has(u)).slice(0,260);
      const vai=async()=>{while(F.length){if(document.hidden){await new Promise(r=>setTimeout(r,3000));continue;}await fetch(F.shift(),{mode:"no-cors"}).catch(()=>{});}};await Promise.all([vai(),vai()]);
    }catch(e){}
  }
  root.addEventListener("load",()=>setTimeout(()=>(root.requestIdleCallback||setTimeout)(adianta),7000));
})(typeof window!=="undefined"?window:globalThis);
