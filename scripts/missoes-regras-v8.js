/* ============================================================
   V8 — Missões do Mestre: as contas, sem tela nem rede.
   s.missoes (estado da mesa) = lista de missões; o andamento de cada um fica na
   ficha dele (world.miss[id] = {p, e, at, ok}); quem terminou, em feito[id do jogador].
   obj é a primeira etapa; mais = as seguintes, em ordem (até 5 no total).
   ============================================================ */
(function(root){
  "use strict";
  const MAX=40,OBJ={falar:"Falar com alguém",entregar:"Entregar um item",vencer:"Vencer selvagens",capturar:"Capturar Pokémon",treinador:"Vencer treinadores",batalhar:"Batalhar contra quem pede",ir:"Ir até um lugar",achar:"Achar alguma coisa",teste:"Passar num teste"},ETAPAS=5;
  const TIPOS=["Normal","Fire","Water","Grass","Electric","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const tx=(v,n)=>String(v??"").replace(/\r/g,"").trim().slice(0,n),num=(v,a,b,d=a)=>{const n=Math.round(Number(v));return Number.isFinite(n)?Math.max(a,Math.min(b,n)):d;},DIR=["down","up","left","right"];
  const quem=q=>({id:tx(q?.id,24),nome:tx(q?.nome,20)}),onde=p=>p&&p.map?{map:tx(p.map,30),x:num(p.x,0,400),y:num(p.y,0,400),d:DIR.includes(p.d)?p.d:"down"}:null;
  const slug=v=>tx(v,40).toLowerCase().replace(/[^a-z0-9-]/g,"");
  const PERI=["atletismo","acrobacia","furtividade","percepcao","investigacao","sobrevivencia","medicina","adestramento","persuasao","intimidacao","enganacao","ocultismo"],DIFI=["facil","normal","dificil","extrema"];
  /* uma etapa. entregar e batalhar podem ter outra pessoa (npc + em); sem ela, é com quem pediu */
  function etapa(o){
    o=o||{};const k=OBJ[o.k]?o.k:"falar",q={k};if(k==="falar"||(k==="entregar"||k==="batalhar")&&(o.outro||o.npc?.id||o.em)){q.npc=quem(o.npc);q.em=onde(o.em);q.fala=tx(o.fala,400);if(k!=="falar")q.outro=1;}if(k==="ir")q.em=onde(o.em);if(k==="entregar"){q.s=slug(o.s);q.n=num(o.n,1,99,1);}
    if(k==="achar"||k==="teste"){q.em=onde(o.em);q.fala=tx(o.fala,400);}if(k==="achar")q.oq=tx(o.oq,40);if(k==="teste"){q.per=PERI.includes(o.per)?o.per:"investigacao";q.dif=DIFI.includes(o.dif)?o.dif:"normal";}
    if(["vencer","capturar","treinador"].includes(k))q.n=num(o.n,1,50,1);if(["vencer","capturar"].includes(k))q.tipo=TIPOS.includes(o.tipo)?o.tipo:"";
    if(k==="batalhar"){q.esp=(Array.isArray(o.esp)?o.esp:String(o.esp||"").split(/[,;\n]/)).map(slug0).filter(Boolean).slice(0,6);q.tipo=TIPOS.includes(o.tipo)?o.tipo:"";q.n=num(o.n,1,6,2);q.dif=num(o.dif,0,2,1);}
    return q;
  }
  const etapas=m=>[m.obj,...(m.mais||[])],naE=p=>Math.max(0,Number(p?.e||0)),agora=(m,p)=>{const L=etapas(m);return L[Math.min(L.length-1,naE(p))];};
  function limpa(m){
    const r={id:tx(m.id,16)||Date.now().toString(36),t:tx(m.t,40),npc:quem(m.npc),em:onde(m.em),fala:tx(m.fala,600),meio:tx(m.meio,200),fim:tx(m.fim,400),
      obj:etapa(m.obj),mais:(Array.isArray(m.mais)?m.mais:[]).slice(0,ETAPAS-1).map(etapa),ate:num(m.ate,0,9e15,0),pm:num(m.pm,0,100000,0),pi:(Array.isArray(m.pi)?m.pi:[]).map(i=>({s:slug(i?.s),n:num(i?.n,1,99,1)})).filter(i=>i.s).slice(0,3),para:(Array.isArray(m.para)?m.para:[]).map(q=>tx(q,60)).filter(Boolean).slice(0,12),dep:tx(m.dep,16),rep:m.rep?1:0,on:m.on===0||m.on===false?0:1,feito:m.feito&&typeof m.feito==="object"?m.feito:{},at:num(m.at,0,9e15,0)||Date.now()};
    return r;
  }
  const slug0=v=>slug(String(v||"").trim().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/♀/g,"-f").replace(/♂/g,"-m").replace(/[ _]+/g,"-"));
  /* o que falta para publicar */
  const faltaE=o=>{const L=[],p=o.k==="falar"||o.outro;if(p&&!o.npc?.id)L.push(o.k==="falar"?"com quem falar":o.k==="entregar"?"para quem entregar":"contra quem batalhar");if((p||["ir","achar","teste"].includes(o.k))&&!o.em)L.push("o lugar do objetivo");if(o.k==="entregar"&&!o.s)L.push("o item");if(o.k==="achar"&&!o.oq)L.push("o que achar");return L;};
  function falta(m){const L=[],E=etapas(m);if(!m.t)L.push("um título");if(!m.npc.id)L.push("quem pede");if(!m.em)L.push("onde a pessoa fica");if(!m.fala)L.push("a fala");E.forEach((o,i)=>L.push(...faltaE(o).map(q=>E.length>1?`${q} (etapa ${i+1})`:q)));if(!m.pm&&!m.pi.length)L.push("um prêmio");return L;}
  const dia=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()*400+d.getMonth()*32+d.getDate();};
  const fez=(m,eu)=>!!m.feito?.[eu],hoje=(m,eu,t)=>fez(m,eu)&&(!m.rep||dia(m.feito[eu].at)===dia(t));
  /* nova | meio | pronta | feita | "" (não aparece) */
  function estado(m,eu,miss={},todas=[],t=Date.now()){
    if(!m.on||m.para.length&&!m.para.includes(eu))return "";if(m.dep){const d=todas.find(q=>q.id===m.dep);if(d&&!fez(d,eu))return "";}
    if(hoje(m,eu,t))return "feita";const p=miss[m.id];if(!p)return m.ate&&t>m.ate?"":"nova";return p.ok?"pronta":"meio";
  }
  const total=(m,p)=>{const o=agora(m,p);return ["entregar","vencer","capturar","treinador"].includes(o.k)?o.n:1;};
  /* termina a etapa de agora: "etapa" (tem outra) ou "fim" (falta voltar a quem pediu) */
  function passa(m,p){const n=etapas(m).length;if(naE(p)>=n-1){p.p=total(m,p);p.ok=1;return "fim";}p.e=naE(p)+1;p.p=0;return "etapa";}
  /* um acontecimento do jogo: devolve as missões que andaram */
  function anda(L,eu,miss,ev,t=Date.now()){
    const o=[];for(const m of L){if(estado(m,eu,miss,L,t)!=="meio")continue;const p=miss[m.id],q=agora(m,p),n=total(m,p);let v=0,f="";
      if(q.k===ev.k&&["vencer","capturar"].includes(q.k))v=!q.tipo||(ev.tipos||[]).includes(q.tipo)?1:0;if(q.k==="treinador"&&ev.k==="treinador")v=1;
      if(q.k==="ir"&&ev.k==="passo"&&q.em&&q.em.map===ev.map&&Math.abs(q.em.x-ev.x)+Math.abs(q.em.y-ev.y)<=2)v=1;
      if(v){p.p=Math.min(n,Number(p.p||0)+v);if(p.p>=n)f=passa(m,p);o.push(m);o.fez=o.fez||{};o.fez[m.id]=f;}}
    return o;
  }
  const paginas=s=>String(s||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).flatMap(l=>{const o=[];while(l.length>150){let i=l.lastIndexOf(" ",150);if(i<60)i=150;o.push(l.slice(0,i));l=l.slice(i).trim();}o.push(l);return o;});
  const API={MAX,OBJ,TIPOS,ETAPAS,PERI,DIFI,limpa,etapa,etapas,agora,passa,falta,faltaE,estado,total,anda,paginas,dia,slug:slug0};root.hhMissoesRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
