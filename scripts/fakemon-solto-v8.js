/* ============================================================
   V8 — Fakemons soltos: quem do Pokédex GM aparece no jogo e com que chance.
   Lê o catálogo publicado (pokedex-gm-bridge.js) e a tabela pokedex_wild,
   que o Mestre edita na tela Aparições do GM. Sem ajuste do Mestre vale o
   automático: evolução final e espécie muito forte não aparecem.
   O site do GM carrega este mesmo arquivo para mostrar as mesmas regras.
   ============================================================ */
(function(root){
  "use strict";
  /* chance: % por encontro numa área do tipo dele; r = raridade usada pela captura */
  const RAR={comum:{n:"Comum",c:3,r:"common"},incomum:{n:"Incomum",c:2,r:"uncommon"},raro:{n:"Raro",c:1,r:"rare"},muitoraro:{n:"Muito Raro",c:.4,r:"veryrare"}};
  const LOCAIS={explorar:"Explorar",semfim:"Desafio Sem Fim",bots:"Times dos bots"};
  const TETO=30,BST_MAX=480,BST_SO=420,NV_EVO=16;
  const key=s=>String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const refs=v=>(Array.isArray(v)?v:String(v||"").split(/→|->|;|\n|\|/)).map(x=>key(x&&typeof x==="object"?x.name||x.speciesId||x.id:x)).filter(x=>x&&!/^(nenhum|nenhuma|none|nao|n-a|forma-final|null)$/.test(x));
  const bst=s=>Object.values(s.baseStats||{}).reduce((a,b)=>a+Number(b||0),0),idDe=s=>String(s.gmId||s.id||"");
  const num=(v,a,b)=>v==null||v===""||!Number.isFinite(Number(v))?null:Math.max(a,Math.min(b,Number(v)));
  /* o que o Mestre salvou, conferido */
  function limpa(d){d=d&&typeof d==="object"?d:{};const o={raridade:RAR[d.raridade]||d.raridade==="nunca"?d.raridade:"auto",chance:num(d.chance,0,100),nivel:num(d.nivel,1,100)};if(o.nivel!=null)o.nivel=Math.round(o.nivel);for(const k in LOCAIS)o[k]=d[k]!==false;return o;}
  /* posição na linha: olha os dois lados, porque às vezes só uma ponta foi ligada */
  function linhas(L){
    const tem={},vem={};for(const s of L){const e=s.evolution||{},eu=[idDe(s),key(s.name),key(s.slug)].map(key);const ant=[...refs(e.previousId),...refs(e.previous||e.evolvesFrom)],prox=[...refs(e.nextIds),...refs(e.next||e.evolvesTo)];if(prox.length)eu.forEach(k=>tem[k]=1);if(ant.length)eu.forEach(k=>vem[k]=1);ant.forEach(k=>tem[k]=1);prox.forEach(k=>vem[k]=1);}
    return s=>{const eu=[idDe(s),s.name,s.slug].map(key).filter(Boolean);return {evolui:eu.some(k=>tem[k]),evoluiu:eu.some(k=>vem[k])};};
  }
  /* a situação de cada fakemon: aparece ou não, por quê, chance, raridade e nível mínimo */
  function avalia(L,conf={}){
    L=L.filter(s=>s&&!s.megaOnly&&(s.classification||"fakemon")==="fakemon");const pos=linhas(L);
    return L.map(s=>{
      const c=limpa(conf[idDe(s)]),B=bst(s),{evolui,evoluiu}=pos(s),dano=(s.moves||[]).some(m=>Number(m.power)>0),manual=!!RAR[c.raridade];
      const auto=B<=330?"comum":B<=420?"incomum":B<=460?"raro":"muitoraro",r=manual?c.raridade:auto;
      let motivo="";if(!dano)motivo="Sem golpe de dano";else if(c.raridade==="nunca")motivo="Não aparece";else if(!manual&&!(c.chance>0)){if(evoluiu&&!evolui)motivo="Evolução final";else if(B>BST_MAX)motivo="Muito forte";else if(!evolui&&B>BST_SO)motivo="Muito forte";}
      if(!motivo&&c.chance===0)motivo="Chance 0%";
      const lv=parseInt((s.evolution||{}).level,10);
      return {s,id:idDe(s),nome:s.name,bst:B,conf:c,manual:manual||c.chance>0,raridade:r,auto,chance:c.chance??RAR[r].c,propria:c.chance!=null,nivel:c.nivel??(evoluiu?lv>0?lv:NV_EVO:1),dentro:!motivo,motivo};
    });
  }
  /* os que podem sair agora, com a chance já no limite: os automáticos dividem até 30%, os do Mestre valem inteiros */
  function lista(A,{local="explorar",types=null,level=100,bstCap=999}={}){
    const P=A.filter(a=>a.dentro&&a.conf[local]&&a.nivel<=level&&(a.manual||a.bst<=bstCap)&&(!types||(a.s.types||[]).some(t=>types.includes(t))));
    const auto=P.filter(a=>!a.propria).reduce((n,a)=>n+a.chance,0),dele=P.filter(a=>a.propria).reduce((n,a)=>n+a.chance,0),fa=auto>TETO?TETO/auto:1,L=P.map(a=>({a,p:a.propria?a.chance:a.chance*fa})),t=dele+auto*fa;
    if(t>100)L.forEach(x=>x.p*=100/t);return L;
  }
  function sorteia(L,rnd=Math.random,cheio=false){let r=rnd()*(cheio?L.reduce((n,x)=>n+x.p,0):100);for(const x of L){r-=x.p;if(r<0)return x.a;}return null;}
  /* golpes do nível: até 3 de dano com tipos diferentes (STAB na frente) e 1 de Status */
  function golpes(s,level,rnd=Math.random){
    const T=s.types||[],M=(s.moves||[]).filter(m=>m&&m.name),lv=m=>m.learnLevel==null?(/inicial|evolu/i.test(m.learnMethod||"")?1:999):m.learnLevel;let P=M.filter(m=>lv(m)<=level);
    if(P.length<4||!P.some(m=>m.power>0))P=[...M].sort((a,b)=>lv(a)-lv(b)).slice(0,8);if(!P.some(m=>m.power>0)){const d=M.filter(m=>m.power>0).sort((a,b)=>lv(a)-lv(b)||a.power-b.power)[0];if(d)P.push(d);}
    const f=m=>m.power*(T.includes(m.type)?1.5:1)*(.75+rnd()*.5),D=P.filter(m=>m.power>0).map(m=>[f(m),m]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),S=P.filter(m=>!(m.power>0)),R=[];
    for(const m of D){if(R.length>=3)break;if(!R.some(x=>x.type===m.type))R.push(m);}if(S.length)R.push(S[Math.floor(rnd()*S.length)]);for(const m of D){if(R.length>=4)break;if(!R.includes(m))R.push(m);}
    return R.slice(0,4).map(m=>({name:m.name,type:m.type,category:m.category,power:Number(m.power||0),accuracy:m.accuracy==null?null:Number(m.accuracy),alwaysHits:!!m.alwaysHits&&m.category!=="Status",desc:String(m.description||"").slice(0,900)}));
  }
  /* a "outra forma" de uma espécie do GM: a primeira que não é Mega, com a diferença de Base Stats */
  function outraForma(s){const f=(s?.forms||[]).find(x=>!/mega|primal|shiny|gigantamax/.test(x.formType||x.kind||""));if(!f)return null;const st={};for(const k in f.baseStats||{}){const d=Number(f.baseStats[k]||0)-Number(s.baseStats?.[k]||0);if(d)st[k]=d;}return {name:f.name,types:[...(f.types||[])],img:f.image?.dataUrl||"",...(Object.keys(st).length?{st}:{})};}
  /* formas com gatilho escrito nas regras ("Quando o HP cai para metade ou menos, vira esta forma."), prontas para a luta */
  const TEM_G=/\b(?:n?esta|n?essa) forma\b|\bforma normal\b|\b(?:time|equipe|aliados)\b.*derrotad/i;
  function formasGm(s){const LE=typeof module!=="undefined"&&module.exports?require("./arena-leitor-v8.js"):root.hhLeitor;if(!LE?.lerForma)return [];
    return (s?.forms||[]).filter(f=>!/mega|primal|shiny|gigantamax/.test(f.formType||f.kind||"")).map(f=>{const regras=[].concat(f.specialRules||[]).join(" ").slice(0,900);if(!TEM_G.test(regras)||!LE.lerForma(regras).regras.length)return null;const u=outraForma({baseStats:s.baseStats,forms:[f]}),a=f.ability||{};return {...u,ability:a.name||"",abilityText:String(a.description||"").slice(0,900),regras};}).filter(Boolean);}
  root.hhOutraForma=outraForma;root.hhFormasGm=formasGm;
  /* dados no formato de makeCustom (arena-survival-v7.js) */
  function dados(a,level,rnd=Math.random){const s=a.s,H=(s.abilities||[]).filter(x=>x.name),h=H[Math.floor(rnd()*H.length)]||{name:"",description:""},b=s.baseStats,fis=b.atk>=b.spa,E=b.hp+b.def+b.spd>b.atk+b.spa+b.spe+40?"tank":b.spe>=95?"speedy":fis?b.spe<60?"bruiser":"attacker":"special";
    return {name:s.name,types:[...s.types],base:{...b},ability:h.name,abilityText:String(h.description||"").slice(0,900),img:s.image?.dataUrl||"",build:E,nature:"",um:golpes(s,level,rnd)};}
  async function monta(a,level,bonus=0,opt=null){const f=await root.hhArenaSurvival.makeCustom(dados(a,level),level,bonus,null,opt);const of=/forma/i.test(f.abilityText||"")?outraForma(a.s):null,fs=formasGm(a.s);return {...f,...(of?{outraForma:of}:{}),...(fs.length?{formas:fs}:{}),gmId:"gm-"+a.id,rarity:RAR[a.raridade].r,special:""};}

  /* ---------- no site: catálogo + ajustes do Mestre ---------- */
  const API="https://eoteckuikfmhfmkbbndc.supabase.co/rest/v1/",PUB="sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8",GUARDA="hh-fakemon-solto";let conf=null,lido=0,indo=null;
  function carrega(){
    if(!conf){try{conf=JSON.parse(root.localStorage.getItem(GUARDA)||"null");}catch(e){}}
    if(indo||Date.now()-lido<120000)return indo||Promise.resolve();
    const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
    return indo=root.fetch(API+"pokedex_wild?select=species_id,data&limit=1000",{headers:{apikey:PUB,Accept:"application/json"},cache:"no-store",signal:c.signal}).then(r=>r.ok?r.json():Promise.reject(Error(r.status))).then(L=>{conf=Object.fromEntries(L.map(x=>[x.species_id,x.data]));lido=Date.now();try{root.localStorage.setItem(GUARDA,JSON.stringify(conf));}catch(e){}}).catch(()=>{lido=Date.now()-90000;}).finally(()=>{clearTimeout(t);indo=null;});
  }
  /* sem ter lido os ajustes nenhuma vez, ninguém aparece: não atropela um "Não aparece" do Mestre */
  async function pool(q){const B=root.HH_GM_CATALOG_BRIDGE;if(!B)return [];await carrega();if(!conf)return [];return lista(avalia(B.getCatalog(),conf),q);}
  async function encontro(q){try{const a=sorteia(await pool(q));return a?await monta(a,q.level,q.bonus||0):null;}catch(e){console.warn("Fakemon solto:",e);return null;}}
  /* bots: um fakemon troca de lugar com alguém do time que divida um tipo com ele. Elite e Competitivo só usam os fortes. */
  const BOT={1:[.5,0],2:[.4,0],3:[.25,450],4:[.25,500]};
  async function noTime(foes,{d=1,level=50,bonus=0,fixos=0}={},rnd=Math.random){
    try{const [ch,min]=BOT[d]||BOT[1];if(rnd()>=ch)return foes;const L=(await pool({local:"bots",level})).filter(x=>x.a.bst>=min&&foes.some((f,i)=>i>=fixos&&f.types.some(t=>x.a.s.types.includes(t))));const a=sorteia(L,rnd,true);if(!a)return foes;
      const I=foes.map((f,i)=>i).filter(i=>i>=fixos&&foes[i].types.some(t=>a.s.types.includes(t))),i=I[Math.floor(rnd()*I.length)],n=[...foes];n[i]=await monta(a,level,bonus,foes[i].item?{item:foes[i].item}:null);return n;}catch(e){console.warn("Fakemon solto:",e);return foes;}
  }
  const api={RAR,LOCAIS,TETO,limpa,avalia,lista,sorteia,golpes,dados,outraForma,formasGm,encontro,noTime,carrega,bst};root.hhFakemonSolto=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root.document&&!root.POKEDEX_GM_MOVES)root.setTimeout(carrega,6000);
})(typeof window!=="undefined"?window:globalThis);
