/* ============================================================
   V8 — Porydex: a Pokédex do jogador, apresentada pelo Pory.
   Registro (oficiais por região), Extras (criações do Pokédex GM, em linhas
   evolutivas) e Prêmios. O que o personagem ainda não viu fica escondido, a não
   ser com a senha dos Extras (criada aqui mesmo, no Modo Mestre) ou no Modo Mestre.
   Contas e prêmios: porydex-regras-v8.js. Quem avisa que viu ou capturou:
   hhPorydex.viu(m), .pegou(p), .campo(luta, meu lado), chamados pelo Explorar e pela Arena.
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhPoryRegras;if(typeof state==="undefined"||!R)return;
  const D=document,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}},diz=t=>{try{showToast(t);}catch(e){}};
  const ART=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,ITEM=s=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${s}.png`,API="https://pokeapi.co/api/v2/";
  const B=()=>window.HH_GM_CATALOG_BRIDGE,cat=()=>{try{return B()?.getCatalog()||[];}catch(e){return [];}},T=()=>state.trainer=state.trainer||{},reg=()=>R.registro(T()),gema=(t,s)=>window.hhPainel?.gema(t,s)||"",br=n=>"₽ "+Number(n).toLocaleString("pt-BR");
  const T18=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"],GENS=[["Kanto",1,151],["Johto",152,251],["Hoenn",252,386],["Sinnoh",387,493],["Unova",494,649],["Kalos",650,721],["Alola",722,809],["Galar",810,905],["Hisui",0,0],["Paldea",906,1025],["Outras formas",0,0],["Elysius",0,0]],FM=window.hhFormas;
  const ST=[["hp","HP"],["atk","Attack"],["def","Defense"],["spa","Sp. Atk"],["spd","Sp. Def"],["spe","Speed"]],SAPI={hp:"hp",attack:"atk",defense:"def","special-attack":"spa","special-defense":"spd",speed:"spe"},nome=n=>String(n||"").split("-").map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
  const COR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#e8c020",Grass:"#62b444",Ice:"#6cc0c4",Fighting:"#d0403a",Poison:"#a33ea1",Ground:"#c89a4c",Flying:"#8f7cf0",Psychic:"#f95587",Bug:"#90a01a",Rock:"#a08a34",Ghost:"#7d60a8",Dragon:"#6f35fc",Dark:"#7c604e",Steel:"#8a8ab0",Fairy:"#d6709c"};
  const lite=()=>D.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  /* ---------- registro ---------- */
  let L=[],LF=[],I={id:{},nome:{}},tem=new Map(),lista=null;
  function carrega(){return lista=lista||fetch("assets/pokemon-list.json?v=1").then(r=>r.json()).then(x=>{L=x.filter(q=>q[3]&&q[0]<=R.TOTAL).map(q=>({k:String(q[2]),num:q[2],nome:nome(q[1]),tipos:(String(q[4]).match(/\d\d/g)||[]).map(n=>T18[+n]),img:ART(q[0])}));LF=(FM?.LISTA||[]).map(q=>({k:"f"+q.id,num:q.dex,nome:nome(q.api),tipos:q.tipos,img:ART(q.id),rg:q.rg}));tem=new Map([...L,...LF].map(q=>[q.k,q]));I=R.indice(x);confere();pinta();}).catch(()=>{lista=null;});}
  const chave=m=>R.chave(m,cat(),I),chaveF=m=>R.chaveForma(m),duas=(m,f)=>{let n="";for(const k of [chave(m),chaveF(m)])if(k&&f(T(),k))n=k;return n;};
  let salva=0;const guarda=()=>{try{D.dispatchEvent(new Event("hh-dex-muda"));}catch(e){}clearTimeout(salva);salva=setTimeout(()=>{try{saveState();}catch(e){}},400);};
  const rot=k=>k[0]==="g"?cat().find(s=>R.chaveGm(s)===k)?.name||"":tem.get(k)?.nome||"";
  function novidade(k,pegou){guarda();const n=R.premios(T()).some(t=>t.L.some(p=>p.pode&&p.q===t.tem));aviso(rot(k),pegou?"capturado":"visto",n);pinta();}
  const FILA=[];
  const pronto=f=>{if(L.length)return f();FILA.length<60&&FILA.push(f);carrega().then(()=>FILA.splice(0).forEach(q=>q()));};
  function viu(m){if(!m)return;pronto(()=>{const k=duas(m,R.viu);if(k)novidade(k);});}
  function pegou(p){if(!p)return;delete p.dexManual;pronto(()=>{const k=duas(p,R.pegou);if(k)novidade(k,1);});}
  /* quem está em campo na Arena; os meus deixam de ser "feito à mão" */
  let ultimo="";
  function campo(s,meu=""){
    if(!s?.sides)return;const q=[];for(const [l,x] of Object.entries(s.sides)){if(!x||x.empty)continue;const m=s.teams?.[l]?.[x.active];if(m)q.push([l,m]);}
    const a=s.id+q.map(([l,m])=>l+m.name).join();if(a===ultimo)return;ultimo=a;
    for(const [l,m] of q){if(meu&&l.startsWith(meu)){const p=(state.pokemon||[]).find(z=>String(z.id)===String(m.fid));if(p?.dexManual)pegou(p);}else viu(m);}
  }
  let sinal="";
  function confere(){if(!L.length||typeof state==="undefined")return;const M=state.pokemon||[],s=(T().name||"")+M.map(p=>p.id+p.name+(p.apiData?.pokemonId||p.apiData?.gmCatalogId||"")+(p.dexManual||"")).join()+cat().length;if(s===sinal)return;sinal=s;if(R.confere(T(),M,chave)+R.confere(T(),M,chaveF)){guarda();pinta();}}

  /* ---------- tranca ---------- */
  const URLB="https://eoteckuikfmhfmkbbndc.supabase.co/rest/v1/rpc/",PUB="sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8";let trava=null;
  const rpc=(f,b)=>fetch(URLB+f,{method:"POST",headers:{apikey:PUB,"content-type":"application/json"},body:JSON.stringify(b||{})}).then(r=>r.ok?r.json():Promise.reject(Error(r.status)));
  const mestre=()=>!!window.hhGm?.isOn?.(),livre=()=>mestre()||reg().livre>0&&(!trava||trava.rev===reg().livre&&trava.tem);
  const visto=k=>livre()||reg().v.includes(k),capt=k=>reg().c.includes(k);
  const leTrava=()=>rpc("pokedex_lock_info").then(x=>{trava=x;pinta();}).catch(()=>{});
  async function senha(v){v=v.trim();if(!v)return "Digite a senha.";if(await window.hhGm?.unlock?.(v))return "";try{const r=await rpc("pokedex_unlock",{p_pass:v});if(r>0){reg().livre=r;trava={tem:true,rev:r};guarda();return "";}return "Senha errada. Confira com o Mestre.";}catch(e){return "Sem conexão para conferir a senha.";}}

  /* só no Modo Mestre: define (ou tira) a senha que o Mestre dá aos jogadores */
  async function define(m,v){if(!m)return "Digite a senha do Modo Mestre.";if(v!=null&&v.length<4)return "A senha nova precisa de 4 letras ou mais.";try{const r=await rpc("pokedex_set_lock",{p_mestre:m,p_pass:v});if(!r)return "Senha do Modo Mestre errada.";trava={tem:v!=null,rev:r};return "";}catch(e){return "Sem conexão para salvar.";}}

  /* ---------- tela ---------- */
  const el=D.createElement("section");el.id="hhPorydex";el.className="pd8";el.hidden=true;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Porydex");
  el.innerHTML=`<canvas class="pd8-pele" aria-hidden="true"></canvas><div class="pd8-casco"><header class="pd8-topo"><button type="button" class="pd8-cara" data-pd="cutuca" aria-label="Cutucar o Pory"></button><h2>Porydex</h2><nav></nav><button type="button" class="pd8-x" data-pd="fecha" aria-label="Fechar">✕</button></header>
    <div class="pd8-corpo"><aside class="pd8-pory"><p class="pd8-fala" aria-live="polite"></p><div class="pd8-placar"></div><div class="pd8-ult"></div><div class="pd8-tranca"></div></aside>
    <div class="pd8-meio"><div class="pd8-filtros"></div><div class="pd8-lista" tabindex="-1"></div></div><section class="pd8-ficha" aria-live="polite"></section></div><i class="pd8-queixo" aria-hidden="true"></i></div>`;
  D.body.append(el);const $=s=>el.querySelector(s);
  const ui={aba:"reg",gen:0,q:"",tipo:"",st:"",cl:"fakemon",sel:"",forma:"",pede:false};let foco=null,det=new Map(),dono="";
  const ABAS=[["reg","Registro"],["ext","Extras"],["pre","Prêmios"]];

  /* ---------- o Pory: o casco é o corpo dele (porydex-corpo-v8.js) ---------- */
  const cv=$(".pd8-pele"),g=cv.getContext("2d"),agora=()=>performance.now()/1000,memo={k:""};let raf=0,tq=0,ut=0,H={m:"",ate:0},falando=false,giro=0,vg=0,rato=null,sai=null;
  el.addEventListener("pointermove",e=>{rato=[e.clientX,e.clientY,agora()];},{passive:true});
  function faz(m,d=1.6){H={m:/feliz|tchau|amor/.test(m)?"feliz":/careta|tonto/.test(m)?"careta":/leitura/.test(m)?"le":"",ate:agora()+d};if(H.m==="feliz")vg=9;}
  function fala(s,m="fala"){clearInterval(tq);const p=$(".pd8-fala");faz(m,m==="fala"?0:1.8);falando=false;if(lite()){p.textContent=s;return;}let i=0;p.textContent="";falando=true;tq=setInterval(()=>{i+=2;p.textContent=s.slice(0,i);if(i>=s.length){clearInterval(tq);falando=false;}},24);}
  const sua=(a,b,q)=>a+(b-a)*q;
  /* geometria do corpo a partir da tela; na abertura, cresce do botão até o tamanho cheio */
  function molde(k){const C=$(".pd8-casco").getBoundingClientRect(),c=$(".pd8-cara").getBoundingClientRect(),pq=innerWidth<=1000,cab=$(".pd8-topo").getBoundingClientRect();return {x:C.left/k,y:C.top/k,w:C.width/k-(pq?0:4),h:C.height/k,cab:(cab.bottom-C.top)/k-1,quei:pq?13:18,lado:pq?6:8,ox:(c.left+c.width/2)/k,oy:(c.top+c.height*.5)/k,or:Math.min(c.height/k*.4,c.width/k*.2),luva:pq?0:13};}
  function pele(n){
    if(el.hidden)return;raf=requestAnimationFrame(pele);if(n-ut<(sai?28:62))return;ut=n;const k=innerWidth<=1000?2:3,w=Math.ceil(innerWidth/k),h=Math.ceil(innerHeight/k),t=agora(),L=lite();if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}g.clearRect(0,0,w,h);
    let o=molde(k),v={t:L?0:t,humor:t<H.ate?H.m:"",fala:falando,pisca:!L&&t%4.7<.14,olho:[0,0]};
    if(vg>.05){giro+=vg*.066;vg*=.93;}v.giro=giro;if(R.premios(T()).some(q=>q.L.some(p=>p.pode))&&!L&&t%7<1.6)v.aceno=.5+.4*Math.sin(t*11);
    if(H.m==="le"&&t<H.ate)v.olho=[1,1];else if(rato&&t-rato[2]<4){const dx=rato[0]/k-o.ox,dy=rato[1]/k-o.oy,m=Math.hypot(dx,dy)||1;v.olho=[Math.abs(dx/m)>.3?Math.sign(dx):0,Math.abs(dy/m)>.3?Math.sign(dy):0];}else if(!L)v.olho=[Math.sin(t*.8)>.5?1:Math.sin(t*.6)<-.7?-1:0,0];
    if(sai){const q=t-sai.t,B=sai.b,a=1-(1-Math.min(1,q/.34))**3,b=Math.max(0,Math.min(1,(q-.5)/.26)),z=b*b*(3-2*b),M={w:46,h:66};M.x=w/2-23;M.y=h/2-33;
      const F={x:sua(B.left/k,M.x,a),y:sua(B.top/k,M.y,a),w:sua(Math.max(40,B.width/k),M.w,a),h:sua(Math.max(30,B.height/k),M.h,a)},p=c=>sua(F[c],o[c],z);const G={x:p("x"),y:p("y"),w:p("w"),h:p("h")};
      const m={cab:20,quei:14,lado:5,or:7,luva:8};for(const c in m)G[c]=sua(m[c],o[c],z);G.ox=sua(F.x+F.w/2,o.ox,z);G.oy=sua(F.y+13,o.oy,z);g.fillStyle=`rgba(6,10,18,${Math.min(.9,q*2.6)})`;g.fillRect(0,0,w,h);v={...v,olho:[0,0],humor:q>.26?"feliz":"",giro:q*14,aceno:0,luz:q>.4?Math.min(.85,(q-.4)*3)*(1-z*.6):0};
      if(q>.3&&q<.62)for(let i=0;i<16;i++){const an=i/16*6.283,d=44+(q-.3)*170;g.fillStyle=i%2?"#fff0c4":"#c4e8f2";for(let s=0;s<3;s++)g.fillRect(Math.round(w/2+Math.cos(an)*(d+s*4)),Math.round(h/2+Math.sin(an)*(d+s*4)),2,2);}
      window.hhPoryCorpo.desenha(g,G,v);if(q>=.8){sai=null;el.classList.remove("abrindo");$("nav button[aria-pressed=true]")?.focus({preventScroll:true});}return;}
    window.hhPoryCorpo.desenha(g,{...o,memo},v);
  }

  /* ---------- entradas ---------- */
  const extras=()=>cat().map(s=>{const k=R.chaveGm(s),of=s.megaOnly?tem.get(k):null;return {k,uid:s.gmId,s,num:of?.num||s.dex,nome:of?.nome||s.name,tipos:s.types.length?s.types:of?.tipos||[],img:s.image?.dataUrl||of?.img||"",cl:s.megaOnly?"mega":s.classification==="fakemon"?"fakemon":"rework"};});
  const passa=e=>{const v=visto(e.k),q=R.nk(ui.q);if(ui.st==="v"&&!v||ui.st==="c"&&!capt(e.k)||ui.st==="n"&&reg().v.includes(e.k))return false;if(ui.aba==="ext"&&ui.cl&&!ui.q&&e.cl!==ui.cl)return false;if((ui.tipo||q)&&!v)return !!q&&/^\d+$/.test(q)&&String(e.num)===String(+q);if(ui.tipo&&!e.tipos.includes(ui.tipo))return false;return !q||R.nk(e.nome).includes(q)||String(e.num)===String(+q);};
  /* Elysius: os fakemons, na mesma grade das outras regiões */
  const ELY=()=>GENS[ui.gen][0]==="Elysius"&&!ui.q;
  const N=n=>n?"Nº "+String(n).padStart(4,"0"):"Nº ----";
  function carta(e){const v=visto(e.k),c=capt(e.k),id=e.uid||e.k;return `<button type="button" class="pd8-c${v?"":" pd8-nv"}${c?" ok":""}${ui.sel===id?" on":""}" data-pd="abre" data-v="${esc(id)}" style="--t:${v?COR[e.tipos[0]]||"#5c7488":"#33485a"}" aria-label="${v?esc(e.nome):"Ainda não visto, "+N(e.num)}"><small>${N(e.num)}</small>${v?`<img src="${esc(e.img)}" alt="" loading="lazy" decoding="async">`:`<i class="pd8-q"></i>`}<b>${v?esc(e.nome):"?????"}</b><span>${v?e.tipos.map(t=>gema(t,18)).join(""):""}</span>${c?`<i class="pd8-bola" title="Capturado"></i>`:""}</button>`;}
  function listaHtml(){
    if(ui.aba==="reg"){if(!L.length)return `<p class="pd8-nada">Abrindo o registro…</p>`;const [,a,b]=GENS[ui.gen],fk=()=>extras().filter(e=>e.cl==="fakemon").sort((x,y)=>(x.num||9e9)-(y.num||9e9)||x.nome.localeCompare(y.nome)),rg=GENS[ui.gen][0],E=ELY()?fk().filter(passa):(ui.q?[...L,...LF,...fk()]:[...L.filter(e=>e.num>=a&&e.num<=b),...LF.filter(e=>e.rg===rg)]).filter(passa).slice(0,220);return E.length?`<div class="pd8-g">${E.map(carta).join("")}</div>`:`<p class="pd8-nada">Nenhum Pokémon aqui.</p>`;}
    const E=extras(),M=new Map(E.map(e=>[e.uid,e]));if(!E.length)return `<p class="pd8-nada">Buscando os Extras…</p>`;
    const linhas=(B()._evolutionLines(E.filter(e=>!e.s.megaOnly).map(e=>e.s))||[]).map(l=>l.members.map(s=>M.get(s.gmId))),so=E.filter(e=>e.s.megaOnly).map(e=>[e]);
    const H=[...linhas,...so].filter(l=>l.some(passa)).map(l=>`<section class="pd8-linha${l.length>1?"":" so"}" style="--n:${l.length}">${l.map(e=>(passa(e)?carta(e):carta(e).replace('class="pd8-c','class="pd8-c ap'))).join('<i class="pd8-seta"></i>')}</section>`).join("");
    return H?`<div class="pd8-linhas">${H}</div>`:`<p class="pd8-nada">Nenhum Pokémon aqui.</p>`;
  }
  const NI=s=>{try{return POKEAPI_ITEM_BY_SLUG.get(s)?.name||nome(s);}catch(e){return nome(s);}};
  function premiosHtml(){const P=R.premios(T()),n=P.flatMap(t=>t.L).filter(p=>p.pode).length;return `<div class="pd8-pt"><h3>Prêmios</h3><button type="button" class="pd8-b ouro" data-pd="tudo" ${n?"":"disabled"}>${n?`Pegar ${n>1?`os ${n}`:""} agora`:"Nada para pegar"}</button></div>${P.map(t=>{const px=t.L.find(p=>p.q>t.tem);return `<section class="pd8-tr"><header><b>${t.n}</b><em>${t.tem}</em><small>${px?`faltam ${px.q-t.tem} para o próximo`:"trilha completa"}</small></header><div class="pd8-cam">${t.L.map((p,i)=>{const a=i?t.L[i-1].q:0,f=Math.max(0,Math.min(1,(t.tem-a)/(p.q-a)));return `<article class="${p.pego?"pego":p.pode?"pode":""}"><i class="pd8-fio"><u style="width:${Math.round(f*100)}%"></u></i><b>${p.q}</b><div>${p.it.map(([s,q])=>`<span title="${NI(s)}"><img src="${ITEM(s)}" alt="" loading="lazy">×${q}</span>`).join("")}</div><small>${p.it.map(([s])=>NI(s)).join(", ")}</small><small class="din">${br(p.din)}</small>${p.pego?`<em>Pego</em>`:`<button type="button" class="pd8-b${p.pode?" ouro":""}" data-pd="pega" data-v="${p.id}" ${p.pode?"":"disabled"}>${p.pode?"Pegar":"Trancado"}</button>`}</article>`;}).join("")}</div></section>`;}).join("")}`;}

  /* ---------- ficha do escolhido ---------- */
  const acha=()=>ui.sel?ui.aba==="ext"?extras().find(e=>e.uid===ui.sel):tem.get(ui.sel)||extras().find(e=>e.uid===ui.sel):null;
  async function busca(e){if(e.s||det.has(e.k))return;det.set(e.k,null);try{const j=await fetch(API+"pokemon/"+e.k.replace(/^f/,"")).then(r=>r.ok?r.json():Promise.reject());const b={};j.stats.forEach(s=>b[SAPI[s.stat.name]]=s.base_stat);det.set(e.k,{b,hab:j.abilities.map(a=>({name:nome(a.ability.name),h:a.is_hidden,description:window.hhArena?.abil?.(nome(a.ability.name))||""})),alt:j.height/10,peso:j.weight/10,som:j.cries?.latest||""});}catch(x){det.delete(e.k);det.set(e.k,{erro:1});setTimeout(()=>det.get(e.k)?.erro&&det.delete(e.k),4000);}if(acha()?.k===e.k)ficha();}
  function dadosDe(e){
    if(!e.s){const d=det.get(e.k);return d&&!d.erro?{...d,tipos:e.tipos,img:e.img,nome:e.nome}:{tipos:e.tipos,img:e.img,nome:e.nome,espera:!d,erro:d?.erro};}
    const s=e.s,F=s.forms.find(f=>f.id===ui.forma)||(s.megaOnly&&abreForma(e)?s.forms[0]:null);
    return F?{F,nome:F.name,tipos:F.types,b:F.baseStats,base:s.megaOnly?null:s.baseStats,hab:F.abilities?.length?F.abilities:[F.ability],img:F.image?.dataUrl||e.img,regras:F.specialRules}:{nome:e.nome,tipos:e.tipos,b:s.megaOnly?null:s.baseStats,hab:s.abilities?.length?s.abilities:[s.ability],img:e.img,regras:s.specialRules,desc:s.description};
  }
  const abreForma=e=>livre()||capt(e.k);
  let scan="";
  function ficha(){
    const f=$(".pd8-ficha"),e=acha();el.classList.toggle("com",!!e);if(!e){f.innerHTML=`<div class="pd8-vazio"><i class="pd8-q"></i><p>Escolha um Pokémon.</p></div>`;scan="";return;}
    const v=visto(e.k),c=capt(e.k);
    if(!v){f.innerHTML=`<button type="button" class="pd8-volta" data-pd="solta">◀ Voltar</button><div class="pd8-palco pd8-nv"><i class="pd8-q pd8-gr"></i></div><h3>?????</h3><p class="pd8-num">${N(e.num)}</p><p class="pd8-aviso">Encontre este Pokémon para liberar os dados.</p>`;scan="";return;}
    busca(e);const d=dadosDe(e),tot=d.b?Object.values(d.b).reduce((a,b)=>a+Number(b||0),0):0;let fr=[];try{fr=T18.map(t=>[t,defensiveMultiplier(t,d.tipos)]);}catch(x){}
    const fx=(n,q)=>q.length?`<div class="pd8-fr"><small>${n}</small>${q.map(([t,m])=>`<span title="${t} ×${m}">${gema(t,24)}${m===4||m===.25?`<em>×${m===4?4:"¼"}</em>`:""}</span>`).join("")}</div>`:"";
    const fm=e.s?.forms||[],mov=e.s?[...e.s.moves].sort((a,b)=>(a.learnLevel??999)-(b.learnLevel??999)):[],lin=e.s&&!e.s.megaOnly?(B()._evolutionLines(cat().filter(s=>!s.megaOnly)).find(l=>l.members.some(s=>s.gmId===e.uid))?.members||[]):[],X=new Map(extras().map(x=>[x.uid,x]));
    const mg=d.F?.formType==="mega",at=typeof current!=="undefined"&&current;
    const irmas=e.s?[]:[tem.get(String(e.num)),...LF.filter(q=>q.num===e.num)].filter(Boolean);
    const novo=e.k+ui.forma;f.innerHTML=`<button type="button" class="pd8-volta" data-pd="solta">◀ Voltar</button>
      <div class="pd8-palco${scan!==novo&&!lite()?" le":""}" style="--t:${COR[d.tipos[0]]||"#5c7488"}"><img src="${esc(d.img)}" alt="${esc(d.nome)}" data-pd="pula"><i class="pd8-scan"></i>${c?`<i class="pd8-bola pd8-gr" title="Capturado"></i>`:""}${d.som?`<button type="button" class="pd8-som" data-pd="som" aria-label="Ouvir o grito"></button>`:""}</div>
      <h3>${esc(d.nome)}</h3><p class="pd8-num">${N(e.num)}<em class="${c?"c":"v"}">${c?"Capturado":reg().v.includes(e.k)?"Visto":"Liberado"}</em>${e.cl?`<em>${{fakemon:"Fakemon",rework:"Rework",mega:"Mega"}[e.cl]}</em>`:""}</p>
      <div class="pd8-tp">${d.tipos.map(t=>`<span>${gema(t,22)}${t}</span>`).join("")}</div>
      ${fm.length?`<div class="pd8-fm" role="group" aria-label="Formas">${e.s.megaOnly?"":`<button type="button" class="pd8-b${d.F?"":" on"}" data-pd="forma" data-v="">Normal</button>`}${fm.map(q=>abreForma(e)?`<button type="button" class="pd8-b${d.F?.id===q.id?" on":""}" data-pd="forma" data-v="${esc(q.id)}">${esc(q.name)}</button>`:`<button type="button" class="pd8-b" disabled title="Capture para ver">${q.formType==="mega"?"Mega ?":"Forma ?"}</button>`).join("")}</div>`:""}
      ${irmas.length>1?`<div class="pd8-fm" role="group" aria-label="Formas">${irmas.map(q=>visto(q.k)?`<button type="button" class="pd8-b${q.k===e.k?" on":""}" data-pd="abre" data-v="${q.k}">${esc(q.k===String(q.num)?"Normal":q.nome.slice((tem.get(String(q.num))?.nome.split(" ")[0]||"").length).trim())}</button>`:`<button type="button" class="pd8-b" disabled title="Encontre para ver">Forma ?</button>`).join("")}</div>`:""}
      ${d.espera?`<p class="pd8-aviso">Lendo os dados…</p>`:d.erro?`<p class="pd8-aviso">Sem conexão com a PokéAPI.</p>`:""}
      ${d.b?`<div class="pd8-st"><canvas aria-hidden="true"></canvas><ul>${ST.map(([k,l])=>{const n=Number(d.b[k]||0),z=d.base?n-Number(d.base[k]||0):0;return `<li><span>${l}</span><b>${n}</b>${z?`<em class="${z>0?"up":"dn"}">${z>0?"+":""}${z}</em>`:""}<i><u style="width:${Math.min(100,n/1.8)}%;--c:${n>=110?"#58d078":n>=80?"#b4d84c":n>=55?"#fcc83c":"#f07848"}"></u></i></li>`;}).join("")}<li class="t"><span>BST</span><b>${tot}</b></li></ul></div>`:""}
      ${fx("Fraco contra",fr.filter(q=>q[1]>1).sort((a,b)=>b[1]-a[1]))}${fx("Resiste a",fr.filter(q=>q[1]<1&&q[1]>0))}${fx("Imune a",fr.filter(q=>q[1]===0))}
      ${(d.hab||[]).filter(a=>a?.name).map(a=>`<details class="pd8-hb" ${a.description&&e.s?"open":""}><summary>${esc(a.name)}${a.h?" <small>oculta</small>":""}</summary>${a.description?`<p>${esc(a.description)}</p>`:""}</details>`).join("")}
      ${d.alt?`<p class="pd8-md"><span>Altura <b>${String(d.alt).replace(".",",")} m</b></span><span>Peso <b>${String(d.peso).replace(".",",")} kg</b></span></p>`:""}
      ${mov.length&&!d.F?`<details class="pd8-mv"><summary>Moves <small>${mov.length}</small></summary><ol>${mov.map(m=>`<li>${gema(m.type,20)}<b>${esc(m.name)}</b><small>${m.learnLevel!=null?"Lv. "+m.learnLevel:esc(m.learnMethod||"")}</small><em>${m.power||"—"}</em></li>`).join("")}</ol></details>`:""}
      ${lin.length>1?`<div class="pd8-ev">${lin.map(s=>carta(X.get(s.gmId))).join('<i class="pd8-seta"></i>')}</div>`:""}
      ${e.s?`<div class="pd8-ac">${mg||e.s.megaOnly?(at&&B()._matches(at,e.s)&&abreForma(e)?`<button type="button" class="pd8-b ouro" data-pd="mega">Registrar Mega na ficha</button>`:""):d.F?.formType==="trigger"?"":`<button type="button" class="pd8-b ouro" data-pd="cria">Nova ficha</button><button type="button" class="pd8-b" data-pd="aplica">Aplicar à atual</button>`}</div>`:""}`;
    const h=f.querySelector(".pd8-st canvas");if(h)try{window.hhDexArte.hexagono(h,ST.map(([k])=>Math.min(1,Number(d.b[k]||0)/160)),COR[d.tipos[0]]||"#58c8e8",-1,d.base?ST.map(([k])=>Math.min(1,Number(d.base[k]||0)/160)):null);}catch(x){}
    if(scan!==novo){f.scrollTop=0;scan=novo;}
  }
  function comenta(e){
    if(!visto(e.k))return fala("Esse aqui eu ainda não tenho no arquivo.","careta");const d=dadosDe(e);let m="";if(d.b){const [k,l]=[...ST].sort((a,b)=>d.b[b[0]]-d.b[a[0]])[0];m=` O ponto forte é ${l}, com ${d.b[k]}.`;}
    fala(capt(e.k)?`${e.nome}! Esse você já capturou.${m}`:`${e.nome}: visto, mas ainda não capturado.${m}`,"leitura");
  }

  /* ---------- pintura ---------- */
  function filtros(){
    const tp=`<div class="pd8-tipos" role="group" aria-label="Tipo">${T18.map(t=>`<button type="button" class="${ui.tipo===t?"on":""}" data-pd="tipo" data-v="${t}" aria-pressed="${ui.tipo===t}" title="${t}" aria-label="${t}">${gema(t,26)}</button>`).join("")}</div>`,op=(k,L2)=>L2.map(([v,n])=>`<button type="button" class="pd8-b${ui[k]===v?" on":""}" data-pd="${k}" data-v="${v}" aria-pressed="${ui[k]===v}">${n}</button>`).join("");
    if(ui.aba==="pre")return "";
    return `<div class="pd8-l1"><input id="pd8Busca" type="search" placeholder="Nome ou número" aria-label="Buscar" value="${esc(ui.q)}" autocomplete="off"><div>${op("st",[["","Todos"],["v","Vistos"],["c","Capturados"],["n","Faltam"]])}</div></div>${ui.aba==="reg"?`<div class="pd8-l2">${op("gen",GENS.map((q,i)=>[i,q[0]]))}</div>`:`<div class="pd8-l2">${op("cl",[["fakemon","Fakemons"],["rework","Reworks"],["mega","Novas Megas"],["","Tudo"]])}</div>`}${tp}`;
  }
  function placar(){const n=R.conta(T()),E=extras().filter(e=>e.cl==="fakemon").length,b=(l,a,t,c)=>`<div style="--c:${c}"><span>${l}</span><b>${a}<small>/${t||"…"}</small></b><i><u style="width:${t?Math.min(100,a/t*100):0}%"></u></i></div>`;return b("Vistos",n.v,R.TOTAL,"#58c8e8")+b("Capturados",n.c,R.TOTAL,"#f04858")+b("Formas capturadas",n.fc,LF.length,"#7cd884")+b("Extras vistos",n.ev,E,"#c08cf8")+b("Extras capturados",n.ec,E,"#fcc83c");}
  const ultimos=()=>{const X=extras();return reg().v.slice(-8).reverse().map(k=>k[0]==="g"?X.find(e=>e.k===k):tem.get(k)).filter(Boolean);};
  function tranca(){if(mestre())return `<p class="ok">Modo Mestre: tudo liberado</p>${ui.pede?`<form class="nova"><input type="password" id="pd8Mestre" placeholder="Senha do Modo Mestre" aria-label="Senha do Modo Mestre" autocomplete="off" maxlength="120"><input type="text" id="pd8Senha" placeholder="Senha para os jogadores" aria-label="Senha para os jogadores" autocomplete="off" maxlength="80"><button class="pd8-b ouro">Salvar</button>${trava?.tem?`<button type="button" class="pd8-b" data-pd="semSenha">Remover senha</button>`:""}</form><p class="msg" role="status"></p>`:`<button type="button" class="pd8-b" data-pd="pede"><i class="pd8-cad"></i>${trava?.tem?"Trocar a senha":"Criar senha"}</button>`}`;if(livre())return `<p class="ok">Liberado com senha</p><button type="button" class="pd8-b" data-pd="tranca">Trancar de novo</button>`;return ui.pede?`<form><input type="password" id="pd8Senha" placeholder="Senha" aria-label="Senha" autocomplete="off" maxlength="80"><button class="pd8-b ouro">Abrir</button></form><p class="msg" role="status"></p>`:`<button type="button" class="pd8-b" data-pd="pede"><i class="pd8-cad"></i>Revelar com senha</button>`;}
  function pinta(tudo){
    if(el.hidden)return;const pode=R.premios(T()).some(t=>t.L.some(p=>p.pode));
    $("nav").innerHTML=ABAS.map(([k,n])=>`<button type="button" data-pd="aba" data-v="${k}" aria-pressed="${ui.aba===k}">${n}${k==="pre"&&pode?"<em></em>":""}</button>`).join("");
    $(".pd8-placar").innerHTML=placar();const U=ultimos();$(".pd8-ult").innerHTML=U.length?`<small>Últimos registros</small><div>${U.map(e=>`<button type="button" data-pd="vai" data-v="${esc(e.uid||e.k)}" title="${esc(e.nome)}" aria-label="${esc(e.nome)}"><img src="${esc(e.img)}" alt="" loading="lazy"></button>`).join("")}</div>`:"";if(tudo||!el.contains(D.activeElement)||!D.activeElement.closest(".pd8-tranca form"))$(".pd8-tranca").innerHTML=tranca();
    if(tudo||D.activeElement?.id!=="pd8Busca")$(".pd8-filtros").innerHTML=filtros();
    const l=$(".pd8-lista"),y=l.scrollTop;l.innerHTML=ui.aba==="pre"?premiosHtml():listaHtml();l.scrollTop=tudo?0:y;el.dataset.aba=ui.aba;ficha();
  }
  function abre(aba){
    if(el.hidden){foco=D.activeElement;el.hidden=false;D.body.classList.add("pd8-on");const b=D.getElementById("hhDexBtn"),z=b?.offsetWidth?b.getBoundingClientRect():null;if(!lite()){sai={t:agora(),b:z&&z.bottom>0&&z.top<innerHeight?z:{left:innerWidth/2-60,top:innerHeight,width:120,height:100}};el.classList.add("abrindo");}}
    if(aba&&aba!==ui.aba){ui.aba=aba;ui.sel="";ui.forma="";ui.tipo=ui.st="";ui.q="";}carrega();confere();pinta(true);cancelAnimationFrame(raf);raf=requestAnimationFrame(pele);sfx("page");leTrava();try{B()?.refresh(false)?.then?.(()=>{confere();pinta();});}catch(e){}
    const n=R.conta(T()),p=R.premios(T()).some(t=>t.L.some(x=>x.pode));fala(p?"Bip! Tem prêmio esperando por você.":n.v?`Já registramos ${n.v+n.ev} Pokémon juntos.`:"Vamos encher este arquivo?","tchau");
    if(!sai)$("nav button[aria-pressed=true]")?.focus({preventScroll:true});
  }
  function fecha(){if(el.hidden)return;el.hidden=true;sai=null;el.classList.remove("abrindo");ui.pede=false;D.body.classList.remove("pd8-on");cancelAnimationFrame(raf);clearInterval(tq);foco?.isConnected&&foco.focus?.({preventScroll:true});}

  function recebe(ids){
    const G=[];for(const id of ids){const p=R.pega(T(),id);if(!p)continue;T().money=Number(T().money||0)+p.din;for(const [s,q] of p.it)window.hhExplore?.premio?.(s,q);G.push(p);}
    if(!G.length)return;const it={};let din=0;G.forEach(p=>{din+=p.din;p.it.forEach(([s,q])=>it[s]=(it[s]||0)+q);});try{saveState();renderAll();}catch(e){}sfx("level");pinta();fala(`Prontinho! ${br(din)} e ${Object.entries(it).map(([s,q])=>`${NI(s)} ×${q}`).join(", ")}.`,"feliz");
  }
  el.addEventListener("pointerdown",()=>{if(sai)sai.t-=1;});
  el.addEventListener("click",e=>{
    const b=e.target.closest("[data-pd]");if(!b)return;const a=b.dataset.pd,v=b.dataset.v;
    if(a==="fecha")fecha();
    else if(a==="aba"){ui.aba=v;ui.sel=ui.forma=ui.q=ui.tipo=ui.st="";sfx("page");pinta(true);fala({reg:"Escolha uma região e um Pokémon.",ext:"Estes só existem por aqui!",pre:"Quanto mais Pokémon, melhor o prêmio!"}[v],v==="pre"?"feliz":"fala");$(`nav [data-v=${v}]`)?.focus();}
    else if(a==="abre"){ui.sel=v;ui.forma="";sfx("select");for(const c of el.querySelectorAll(".pd8-lista .pd8-c"))c.classList.toggle("on",c.dataset.v===v);ficha();const x=acha();if(x)comenta(x);}
    else if(a==="vai"){const x=tem.get(v)||extras().find(e=>e.uid===v);if(!x)return;ui.aba="reg";ui.q=ui.tipo=ui.st="";ui.gen=x.uid?GENS.length-1:x.rg?GENS.findIndex(q=>q[0]===x.rg):Math.max(0,GENS.findIndex(q=>x.num>=q[1]&&x.num<=q[2]));ui.sel=v;ui.forma="";sfx("select");pinta(true);el.querySelector(".pd8-lista .pd8-c.on")?.scrollIntoView({block:"center"});comenta(x);}
    else if(a==="solta"){const s=ui.sel;ui.sel="";pinta();el.querySelector(`.pd8-lista [data-v="${CSS.escape(s)}"]`)?.focus({preventScroll:true});}
    else if(["st","tipo","cl","gen"].includes(a)){ui[a]=a==="gen"?+v:ui[a]===v&&a==="tipo"?"":v;if(a==="gen")ui.q="";sfx("select");pinta(true);el.querySelector(`.pd8-filtros [data-pd="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});}
    else if(a==="forma"){ui.forma=v;sfx("select");ficha();}
    else if(a==="cutuca"){sfx("select");const [q,h]=[["Ei! Isso faz cócegas!","feliz"],["Cuidado com os óculos!","careta"],["Bip, bip!","feliz"],["Eu sou todo Porydex agora.","feliz"],["Tudo rodando…","tonto"]][Math.floor(Math.random()*5)];vg=22;fala(q,h);}
    else if(a==="pula"){b.classList.remove("pula");void b.offsetWidth;b.classList.add("pula");}
    else if(a==="som"){try{const s=new Audio(det.get(acha().k).som);s.volume=.35;s.play();}catch(x){}}
    else if(a==="pega")recebe([v]);
    else if(a==="tudo")recebe(R.premios(T()).flatMap(t=>t.L).filter(p=>p.pode).map(p=>p.id));
    else if(a==="pede"){ui.pede=true;pinta(true);$(".pd8-tranca input")?.focus();}
    else if(a==="semSenha")salvaSenha(null);
    else if(a==="tranca"){reg().livre=0;ui.pede=false;guarda();pinta(true);}
    else if(a==="cria"||a==="aplica"||a==="mega"){const x=acha();if(!x?.s||!visto(x.k))return;fecha();if(a==="mega")B()._addMegas(x.s,false);else B()._apply(x.s,a==="aplica"?"current":"new",ui.forma||undefined);}
  });
  async function salvaSenha(v){const M=$(".pd8-tranca .msg");M.textContent="Salvando…";const m=await define($("#pd8Mestre").value.trim(),v);if(m){M.textContent=m;sfx("error");return;}ui.pede=false;D.activeElement?.blur?.();sfx("level");pinta(true);fala(v==null?"Senha removida.":"Senha salva! Agora é só passar para os jogadores.","feliz");}
  el.addEventListener("submit",async e=>{e.preventDefault();if(mestre())return salvaSenha($("#pd8Senha").value.trim());const i=$("#pd8Senha"),b=e.target.querySelector("button");b.disabled=true;const m=await senha(i.value);b.disabled=false;if(m){$(".pd8-tranca .msg").textContent=m;sfx("error");i.select();fala("Hmm… essa não abre.","careta");return;}ui.pede=false;i.blur();sfx("level");pinta(true);fala("Acesso liberado! Agora dá para ver tudo.","feliz");});
  let tb=0;el.addEventListener("input",e=>{if(e.target.id==="pd8Busca"){ui.q=e.target.value;clearTimeout(tb);tb=setTimeout(()=>{$(".pd8-lista").scrollTop=0;pinta();},130);}});
  D.addEventListener("keydown",e=>{
    if(el.hidden)return;if(sai){sai.t-=1;}if(e.key==="Escape"){e.stopPropagation();e.preventDefault();ui.sel&&matchMedia("(max-width:1000px)").matches?$("[data-pd=solta]")?.click():fecha();return;}
    if(e.key==="Tab"){const F=[...el.querySelectorAll("button:not(:disabled),input,summary")].filter(x=>x.getClientRects().length);if(!F.length)return;if(e.shiftKey&&D.activeElement===F[0]){e.preventDefault();F[F.length-1].focus();}else if(!e.shiftKey&&D.activeElement===F[F.length-1]){e.preventDefault();F[0].focus();}return;}
    if(/^Arrow/.test(e.key)&&D.activeElement?.matches?.(".pd8-lista .pd8-c")){const C=[...el.querySelectorAll(".pd8-lista .pd8-c")],i=C.indexOf(D.activeElement),r=C[i].getBoundingClientRect();let j=e.key==="ArrowRight"?i+1:e.key==="ArrowLeft"?i-1:-1;if(j<0||/Up|Down/.test(e.key)){const s=e.key==="ArrowDown"?1:-1;if(/Up|Down/.test(e.key))j=C.map((c,n)=>[n,c.getBoundingClientRect()]).filter(([,q])=>s>0?q.top>r.bottom-4:q.bottom<r.top+4).sort((a,b)=>Math.abs(a[1].top-r.top)*4+Math.abs(a[1].left-r.left)-Math.abs(b[1].top-r.top)*4-Math.abs(b[1].left-r.left))[0]?.[0]??-1;}if(C[j]){e.preventDefault();C[j].focus();}}
    e.stopPropagation();
  },true);

  /* aviso curto de registro novo, sem atrapalhar a luta */
  let av=null,ta=0;function aviso(n,q,p){if(!n||!el.hidden)return;if(!av){av=D.createElement("div");av.className="pd8-nota";av.setAttribute("role","status");D.body.append(av);}av.innerHTML=`<i></i><span><b>${esc(n)}</b><small>${q==="capturado"?"Capturado: registrado na Porydex":"Novo na Porydex"}${p?" · prêmio liberado":""}</small></span>`;av.classList.remove("vai");void av.offsetWidth;av.classList.add("vai");clearTimeout(ta);ta=setTimeout(()=>av.classList.remove("vai"),3400);}

  window.hhPorydex={tem:m=>{try{return reg().c.includes(chaveF(m)||chave(m));}catch(e){return false;}},open:abre,close:fecha,viu,pegou,campo,chave:m=>chaveF(m)||chave(m),visto:k=>visto(k),vistoGm:s=>visto(R.chaveGm(s)),livre,conta:()=>R.conta(T()),pendentes:()=>R.premios(T()).flatMap(t=>t.L).filter(p=>p.pode).length,confere};
  setTimeout(carrega,2500);setInterval(()=>{if(!D.hidden)confere();},5000);
  D.addEventListener("hh-gm-catalog",()=>{confere();pinta();});
})();
