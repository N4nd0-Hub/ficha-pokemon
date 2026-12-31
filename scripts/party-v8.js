/* ============================================================
   V8 — Sessões da Aventura: quem anda junto no mesmo mundo.
   • "@CÓDIGO" é a sessão da Mesa (todo mundo da mesa cai nela sozinho);
     cinco letras é uma sessão criada na hora, aberta por código ou link.
   • O saguão da Mesa avisa quem está online e leva os convites, mesmo com
     a Aventura fechada. Tudo ao vivo (Realtime), nada vai para o banco.
   ============================================================ */
(function(){
  "use strict";
  const KEY="hh_adv_session",ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",OK=/^[A-HJ-NP-Z2-9]{5}$/;
  const M=()=>window.hhMesa,st=()=>M()?.state||{},isGm=()=>!!(st().gm&&st().gmCode),joined=()=>!!M()?.joined?.();
  const mem=k=>{try{return localStorage.getItem(k)||"";}catch(e){return "";}},put=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch(e){}};
  let S=null,cbs=[],hidden=false,world=()=>({});
  const rnd=()=>{let s="";const a=new Uint32Array(5);crypto.getRandomValues(a);for(const v of a)s+=ABC[v%ABC.length];return s;};
  let vid=mem("hh_adv_id");if(!/^v-[A-Z2-9]{10}$/.test(vid)){vid=`v-${rnd()}${rnd()}`;put("hh_adv_id",vid);}
  const id=()=>joined()?String(st().player):vid;
  const name=()=>{let t="";try{t=state.trainer?.name||"";}catch(e){}return String((joined()&&st().name)||(isGm()?"Mestre":t)||"Treinador").slice(0,18);};
  const mesas=()=>[...new Set([joined()?st().mesa:"",isGm()?st().gmCode:""].filter(Boolean).map(String))];
  const home=()=>mesas()[0]?`@${mesas()[0]}`:"";
  const clean=v=>String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  /* sessão escolhida: vale por 12 horas, mesmo atualizando a página */
  try{const q=JSON.parse(mem(KEY)||"null");if(q&&Date.now()-q.at<432e5&&(OK.test(q.s)||/^@/.test(q.s)))S=q.s;}catch(e){}
  const session=()=>{if(S&&S[0]==="@"&&!mesas().includes(S.slice(1)))S=null;return S||home();};
  const channel=()=>{const s=session();return !s?"":s[0]==="@"?`hh-world-${s.slice(1)}`:`hh-world-s-${s}`;};
  const tellAll=()=>cbs.forEach(f=>{try{f();}catch(e){}});
  function join(v){const s=String(v||"");if(s[0]!=="@"&&s&&!OK.test(clean(s)))return false;S=!s?null:s[0]==="@"?s:clean(s);put(KEY,S?JSON.stringify({s:S,at:Date.now()}):"");hello();tellAll();return true;}
  const create=()=>{const c=rnd();join(c);return c;};
  const link=()=>{const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("aventura",session());return u.href;};

  /* ---------- saguão da Mesa ---------- */
  const chans=new Map(),people=new Map();
  const cast=(event,p,code)=>{for(const [k,c] of chans)if((!code||code===k)&&c!=="…")try{c.send({type:"broadcast",event,payload:{id:id(),n:name(),...p}})?.catch?.(()=>{});}catch(e){}};
  const card=()=>{const w=world()||{};return {s:session(),w:w.on?1:0,m:w.map||"",l:w.look||"",g:isGm()&&!joined()?1:0};};
  function hello(){if(!hidden)cast("h",card());}
  function seen(p,code){if(!p?.id||p.id===id())return;const s=String(p.s||"");people.set(String(p.id),{id:String(p.id),name:String(p.n||"Treinador").slice(0,18),s:OK.test(s)||/^@[A-Z0-9]{3,10}$/.test(s)?s:"",on:!!p.w,map:String(p.m||"").slice(0,30),look:String(p.l||"").slice(0,20),gm:!!p.g,mesa:code,at:Date.now()});if(people.size>60)people.delete(people.keys().next().value);tellAll();}
  async function lobby(){
    if(!M()?.channel)return;const want=mesas();
    for(const [k,c] of chans)if(!want.includes(k)){try{c.unsubscribe?.();}catch(e){}chans.delete(k);}
    for(const code of want)if(!chans.has(code)){chans.set(code,"…");try{const c=await M().channel(`hh-adv-${code}`);
      c.on("broadcast",{event:"h"},({payload:p})=>seen(p,code));
      c.on("broadcast",{event:"q"},({payload:p})=>{if(p?.id!==id()){seen(p,code);hello();}});
      c.on("broadcast",{event:"b"},({payload:p})=>{if(people.delete(p?.id))tellAll();});
      c.on("broadcast",{event:"i"},({payload:p})=>{if(!p||p.to!==id()||p.id===id())return;const s=String(p.s||"");if(!OK.test(s)&&!(s[0]==="@"&&mesas().includes(s.slice(1))))return;seen({...p,w:1},code);invited({id:String(p.id),name:String(p.n||"Um amigo").slice(0,18),s});});
      c.on("broadcast",{event:"t"},({payload:p})=>{if(!p||p.to!==id()||p.id===id())return;try{onTroca?.({...p,id:String(p.id),n:String(p.n||"Treinador").slice(0,18)});}catch(e){console.error("troca:",e);}});
      chans.set(code,c);c.subscribe(x=>{if(x==="SUBSCRIBED"&&!hidden)cast("q",card(),code);});}catch(e){chans.delete(code);}}
  }
  function invite(to){const o=people.get(to);if(!o||!session())return false;cast("i",{to,s:session(),...card()},o.mesa);return true;}
  let onInvite=null,onTroca=null;const last={};
  /* recado do Clube de Troca para uma pessoa da Mesa (scripts/troca-viva-v8.js) */
  function troca(to,d){const o=people.get(to);cast("t",{...d,to},o?.mesa);return !!o;}
  function invited(q){if(Date.now()-(last[q.id]||0)<4000)return;last[q.id]=Date.now();if(onInvite?.(q))return;popup(q);}
  /* convite com a Aventura fechada: um cartão no canto, em qualquer aba da ficha */
  function popup(q){
    document.querySelector(".w8-invite")?.remove();const d=document.createElement("div");d.className="w8-invite";d.setAttribute("role","alertdialog");d.setAttribute("aria-label","Convite para a Aventura");
    const p=document.createElement("p"),b=document.createElement("b");b.textContent=q.name;p.append(b," chamou você para a Aventura");const y=document.createElement("button"),n=document.createElement("button");y.type=n.type="button";y.textContent="Entrar";n.textContent="Agora não";n.className="no";
    y.onclick=()=>{d.remove();window.hhExplore?.accept?.(q);};n.onclick=()=>d.remove();d.append(p,y,n);document.body.append(d);setTimeout(()=>d.remove(),45000);
  }
  const list=()=>{const t=Date.now();for(const [k,o] of people)if(t-o.at>65000)people.delete(k);return [...people.values()];};
  /* sessões criadas por gente da Mesa, menos a minha */
  const open=()=>{const g=new Map();for(const o of list())if(o.s&&o.s[0]!=="@"&&o.s!==session()&&o.on){const e=g.get(o.s)||{s:o.s,names:[]};e.names.push(o.name);g.set(o.s,e);}return [...g.values()];};
  function hide(v){hidden=!!v;if(hidden)cast("b",{});else hello();tellAll();}
  setTimeout(lobby,3000);setInterval(lobby,12000);setInterval(hello,20000);
  window.addEventListener("pagehide",()=>cast("b",{}));
  /* link de convite: ?aventura=CÓDIGO */
  window.addEventListener("load",()=>{const u=new URL(location.href),c=clean(u.searchParams.get("aventura"));if(!u.searchParams.has("aventura"))return;u.searchParams.delete("aventura");try{history.replaceState(history.state,"",u.href);}catch(e){}if(OK.test(c))setTimeout(()=>window.hhExplore?.accept?.({s:c,name:"",id:""}),900);});
  window.hhParty={id,name,isGm,mesas,home,session,channel,join,create,link,invite,list,open,hide,get hidden(){return hidden;},isPrivate:()=>{const s=session();return !!s&&s[0]!=="@";},valid:c=>OK.test(clean(c)),on(f){cbs.push(f);},onInvite(f){onInvite=f;},troca,onTroca(f){onTroca=f;},setWorld(f){world=f;},hello,lobby};
})();
