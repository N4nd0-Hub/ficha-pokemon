/* =========================================================================
   Ficha de um jogador aberta pelo Mestre — preparo (V8)
   Com ?verficha=<jogador> no endereço, esta aba vira um navegador à parte:
   save, banco local, cookies e canais próprios. Assim a ficha do jogador abre
   inteira sem encostar na ficha do Mestre, na Mesa nem no backup dele.
   Precisa ser o primeiro script da página. Continua em scripts/ver-ficha-v8.js.
   ========================================================================= */
(()=>{
  "use strict";
  const id=new URLSearchParams(location.search).get("verficha")||"";if(!/^[0-9a-f-]{36}$/i.test(id))return;
  let gm={};try{const v=JSON.parse(localStorage.getItem("hh_mesa_v1")||"{}")||{};gm={code:v.gmCode||"",gm:v.gm||"",mesa:v.gmName||""};}catch(e){}
  if(!gm.gm)try{const c=JSON.parse(decodeURIComponent((document.cookie.match(/(?:^|;\s*)hh_mesa=([^;]*)/)||[])[1]||"{}"));gm={code:c.gmCode||"",gm:c.gm||"",mesa:""};}catch(e){}
  // cada aba tem o seu espaço, que sobrevive a recarregar e some depois
  const SK="hh_verficha";let s=null;try{s=JSON.parse(sessionStorage.getItem(SK)||"null");}catch(e){}
  const nova=!s||s.id!==id;if(nova)s={id,ns:`ver_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}_`};
  const guarda=()=>{try{sessionStorage.setItem(SK,JSON.stringify(s));}catch(e){}};guarda();
  const F=IDBFactory.prototype,abre=F.open,apaga=F.deleteDatabase;
  F.open=function(n,v){return v===undefined?abre.call(this,s.ns+n):abre.call(this,s.ns+n,v);};F.deleteDatabase=function(n){return apaga.call(this,s.ns+n);};
  try{indexedDB.databases?.().then(L=>{for(const d of L){const t=/^ver_([0-9a-z]+)_/.exec(d.name||"");if(t&&!d.name.startsWith(s.ns)&&Date.now()-parseInt(t[1],36)>6*36e5)apaga.call(indexedDB,d.name);}}).catch(()=>{});}catch(e){}
  const M=new Map(),LS={getItem:k=>M.has(String(k))?M.get(String(k)):null,setItem(k,v){M.set(String(k),String(v));},removeItem(k){M.delete(String(k));},clear(){M.clear();},key:i=>[...M.keys()][i]??null,get length(){return M.size;}};
  let ok=true;
  try{Object.defineProperty(window,"localStorage",{configurable:true,get:()=>LS});ok=window.localStorage===LS;}catch(e){ok=false;}
  try{Object.defineProperty(document,"cookie",{configurable:true,get:()=>"",set(){}});}catch(e){ok=false;}
  if(window.BroadcastChannel){const B=window.BroadcastChannel;window.BroadcastChannel=class extends B{constructor(n){super(s.ns+n);}};}
  // sem isolamento garantido, não abre: melhor parar do que misturar as fichas
  if(!ok){document.documentElement.innerHTML="<body style='font:18px system-ui;padding:30px'>Este navegador não deixa abrir a ficha separada. Use o botão Baixar .json no Painel do Mestre.</body>";throw new Error("verficha: sem isolamento");}
  window.hhVerFicha={id,gm,nova,carregada:()=>!!s.ok,marca(){s.ok=1;guarda();}};
  document.documentElement.classList.add("ver-ficha");
})();
