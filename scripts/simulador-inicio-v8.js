/* =========================================================================
   Simulador do Pokédex GM — preparo (V8)
   Com ?sim=1 no endereço, a página vira só a batalha, aberta dentro do
   Pokédex GM. Save, banco local, cookies e canais são de mentira: nada do que
   acontece aqui chega na ficha, na Mesa ou na nuvem de ninguém.
   Precisa ser o primeiro script da página. Continua em scripts/simulador-v8.js.
   ========================================================================= */
(()=>{
  "use strict";
  if(new URLSearchParams(location.search).get("sim")!=="1")return;
  const loja=()=>{const M=new Map();return {getItem:k=>M.has(String(k))?M.get(String(k)):null,setItem(k,v){M.set(String(k),String(v));},removeItem(k){M.delete(String(k));},clear(){M.clear();},key:i=>[...M.keys()][i]??null,get length(){return M.size;}};};
  const LS=loja(),SS=loja();let ok=true;
  try{Object.defineProperty(window,"localStorage",{configurable:true,get:()=>LS});Object.defineProperty(window,"sessionStorage",{configurable:true,get:()=>SS});ok=window.localStorage===LS&&window.sessionStorage===SS;}catch(e){ok=false;}
  try{Object.defineProperty(document,"cookie",{configurable:true,get:()=>"",set(){}});}catch(e){ok=false;}
  // sem isolamento garantido, não abre
  if(!ok){document.documentElement.innerHTML="<body style='font:16px monospace;padding:30px;background:#141820;color:#e8ecf2'>Este navegador não deixa abrir o simulador separado da ficha.</body>";throw new Error("sim: sem isolamento");}
  // um nome fixo, apagado ao abrir: o banco do simulador nunca guarda nada de antes
  const F=IDBFactory.prototype,abre=F.open,apaga=F.deleteDatabase,ns="sim_"+Math.random().toString(36).slice(2,8)+"_";
  F.open=function(n,v){return v===undefined?abre.call(this,ns+n):abre.call(this,ns+n,v);};F.deleteDatabase=function(n){return apaga.call(this,ns+n);};
  const usados=new Set(),reg=F.open;F.open=function(n,v){usados.add(ns+n);return reg.call(this,n,v);};
  addEventListener("pagehide",()=>{for(const n of usados)try{apaga.call(indexedDB,n);}catch(e){}});
  try{indexedDB.databases?.().then(L=>{for(const d of L)if(/^sim_/.test(d.name||"")&&!d.name.startsWith(ns))apaga.call(indexedDB,d.name);}).catch(()=>{});}catch(e){}
  if(window.BroadcastChannel){const B=window.BroadcastChannel;window.BroadcastChannel=class extends B{constructor(n){super(ns+n);}};}
  // na nuvem só pode ler
  const nuvem=u=>{try{return /\.supabase\.co$/.test(new URL(u,location.href).hostname);}catch(e){return false;}},f0=window.fetch;
  window.fetch=function(a,o){const m=String(o?.method||a?.method||"GET").toUpperCase();if(nuvem(a?.url||a)&&!/^(GET|HEAD)$/.test(m))return Promise.reject(new TypeError("simulador: sem gravar na nuvem"));return f0.apply(this,arguments);};
  const X=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){if(nuvem(u)&&!/^(GET|HEAD)$/i.test(m))throw new Error("simulador: sem gravar na nuvem");return X.apply(this,arguments);};
  const W=window.WebSocket;if(W)window.WebSocket=class extends W{constructor(u,p){if(nuvem(String(u).replace(/^ws/,"http")))throw new Error("simulador: sem mesa");super(u,p);}};
  try{navigator.sendBeacon=()=>false;}catch(e){}
  window.hhSim={ns};document.documentElement.classList.add("sim");
})();
