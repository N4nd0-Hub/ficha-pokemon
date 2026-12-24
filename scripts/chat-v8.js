/* ============================================================
   V8 — Conversa do grupo com histórico de 24 horas.
   Quem está numa mesa: a mesa guarda (hh_chat) e apaga sozinha o que passou
   de um dia. O que chega pela sala ao vivo aparece na hora e se junta ao que
   a mesa devolve. Fora de uma mesa vale só o que este aparelho ouviu.
   API: hhChat.send(texto) · hear(nome,texto) · show(lista) · hide() · unread
   ============================================================ */
(function(root){
  "use strict";
  const DAY=864e5,MAX=300,NEAR=6e5;
  const clean=n=>String(n||"").replace(/^♛\s*/,"").trim();
  /* junta a lista da mesa com o que só este aparelho ouviu, sem repetir a mesma fala */
  function merge(server,local,now){
    const used=new Set(),out=server.filter(q=>now-q.t<DAY);
    for(const l of local){if(now-l.t>=DAY)continue;const i=out.findIndex((q,n)=>!used.has(n)&&!q.loc&&q.s===l.s&&(clean(q.n)===clean(l.n)||(q.me&&l.me))&&Math.abs(q.t-l.t)<NEAR);if(i>=0){used.add(i);continue;}out.push({...l,loc:1});}
    return out.sort((a,b)=>a.t-b.t).slice(-MAX);
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={merge,DAY};return;}
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const mesa=()=>root.hhMesa,st=()=>mesa()?.state||{},joined=()=>!!mesa()?.joined?.(),gm=()=>!joined()&&!!mesa()?.isGm?.();
  const room=()=>String(joined()?st().mesa||st().player||"m":gm()?st().gmCode:"solo");
  let server=[],local=[],cur="",el=null,seen=0,busy=false,err="",timer=0;
  const kL=()=>"hh-fala-"+room(),kS=()=>"hh-fala-lida-"+room();
  function swap(){const r=room();if(r===cur)return;cur=r;server=[];local=[];err="";try{local=(JSON.parse(localStorage.getItem(kL())||"[]")||[]).filter(q=>q&&typeof q.s==="string"&&Number.isFinite(q.t)).slice(-MAX);seen=Number(localStorage.getItem(kS())||0);}catch(e){}}
  const keep=()=>{local=local.filter(q=>Date.now()-q.t<DAY).slice(-MAX);try{localStorage.setItem(kL(),JSON.stringify(local));}catch(e){}};
  const list=()=>merge(server,local,Date.now());
  const unread=()=>list().filter(q=>!q.me&&q.t>seen).length;
  const read=()=>{const L=list();seen=Math.max(seen,L.length?L[L.length-1].t:0);try{localStorage.setItem(kS(),seen);}catch(e){}};
  function paint(){
    if(el&&!el.isConnected)el=null;if(el&&el.closest("[hidden]"))el=null;
    if(el)read();document.body.classList.toggle("hh-fala-nova",unread()>0);if(!el)return;
    const L=list(),end=el.scrollHeight-el.scrollTop-el.clientHeight<40||!el.dataset.ok,f=t=>new Date(t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});let day="";
    el.innerHTML=(L.length?L.map((q,i)=>{const d=new Date(q.t).toLocaleDateString("pt-BR"),h=d!==day?`<li class="d">${d===new Date().toLocaleDateString("pt-BR")?"Hoje":"Ontem"}</li>`:"",same=!h&&L[i-1]&&clean(L[i-1].n)===clean(q.n)&&q.t-L[i-1].t<18e4;day=d;return `${h}<li class="${q.me?"me":""}${q.p==="gm"?" gm":""}">${same?"":`<b>${q.p==="gm"?"♛ ":""}${esc(clean(q.n))}</b>`}<p>${esc(q.s)}</p><time>${f(q.t)}</time></li>`;}).join(""):`<li class="v">Ninguém falou nada nas últimas 24 horas.</li>`)+(err?`<li class="v">${esc(err)}</li>`:"");
    if(end)el.scrollTop=el.scrollHeight;el.dataset.ok="1";
  }
  async function call(text){
    if(!joined()&&!gm())return false;const r0=cur,a=text==null?{}:{p_text:text};
    const r=joined()?await mesa().prpc("hh_chat_do",a):await mesa().rpc("hh_gm_chat_do",{p_code:st().gmCode,p_gm:st().gm,...a});
    if(cur!==r0||!Array.isArray(r))return false;const mine=joined()?String(st().player):"gm";
    server=r.map(q=>({i:q.i,p:q.p,n:String(q.n||"Amigo"),s:String(q.s||""),t:Number(q.t),me:String(q.p)===mine}));return true;
  }
  async function pull(){swap();if(busy)return;busy=true;try{await call(null);err="";}catch(e){err="Sem conexão com a mesa agora. Mostrando o que este aparelho guardou.";}busy=false;paint();}
  function add(n,s,me){swap();local.push({n:clean(n)||"Amigo",s:String(s).slice(0,140),t:Date.now(),...(me?{me:1}:{}),...(me&&gm()?{p:"gm"}:{})});keep();paint();}
  async function send(s){
    s=String(s||"").trim().slice(0,140);if(!s)return;const W=root.hhWorld;add(W?.hooks?.name?.()||st().name||"Eu",s,1);if(el){el.scrollTop=el.scrollHeight;}
    if(!joined()&&!gm())return;try{await call(s);err="";}catch(e){err=e?.message&&/muit|devagar|calma/i.test(e.message)?e.message:"A última fala não foi guardada na mesa.";}paint();if(el)el.scrollTop=el.scrollHeight;
  }
  function hear(n,s){if(!String(s||"").trim())return;add(n,s);clearTimeout(timer);timer=setTimeout(pull,1500);}
  root.hhChat={send,hear,show(e){swap();el=e;delete el.dataset.ok;paint();pull();},hide(){el=null;},list:()=>{swap();return list();},pull,get unread(){swap();return unread();}};
  setInterval(()=>{if(!document.hidden&&root.hhWorld?.hooks?.open?.())pull();},30000);
  setTimeout(()=>{if(root.hhWorld?.hooks?.open?.())pull();},4000);
})(typeof window!=="undefined"?window:globalThis);
