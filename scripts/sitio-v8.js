/* ============================================================
   V8 — Sítio do Chalé: limpar o mato, cortar árvore, quebrar pedra, arar,
   plantar, regar, colher e construir, com todo mundo da mesa junto.
   O terreno vem de world-maps-sitio.js e quem anda é o world-engine-v8.js.
   Cada quadrado mexido é salvo sozinho (hh_farm); duas pessoas mexendo em
   lugares diferentes nunca se atrapalham, e no mesmo lugar vale a primeira.
   ============================================================ */
(function(){
  "use strict";
  const W=()=>window.hhWorld,SM=window.hhSitioMap,AT=window.hhWorldAtlas,BD=window.hhWorldBuilder,A=()=>window.hhChalet?.api,WK=window.hhChaletWork,CA=()=>window.hhCasa,J=window.hhJardim,PS=window.hhPisos,TS=()=>window.hhTrainerSprites;
  if(!SM||!AT||!BD||!J||!PS||!window.hhWorld)return;
  const T=24,H=36e5,h2=SM.h2,R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=s=>{try{showToast(s);}catch(e){}},sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const mesa=()=>window.hhMesa,trainer=()=>{try{return ensureTrainerData();}catch(e){return {};}},money=()=>Number(trainer().money||0);
  const save=()=>{try{saveState();hhFichaDepois();}catch(e){}};

  /* ---------- sons: batida de madeira, pedra, terra e água ---------- */
  let ac=null;
  function noise(kind){
    try{if(localStorage.getItem("hh_classic_sound")==="off")return;ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
      const [f,ms,vol,type]=({wood:[420,70,.16,"bandpass"],stone:[1900,60,.11,"bandpass"],dirt:[260,110,.16,"lowpass"],water:[1300,240,.05,"bandpass"],leaf:[3200,90,.05,"highpass"],fall:[160,420,.24,"lowpass"]})[kind],n=Math.floor(ac.sampleRate*ms/1000),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type=type;q.frequency.value=f;q.Q.value=1.1;g.gain.value=vol;s.connect(q).connect(g).connect(ac.destination);s.start();}catch(e){}
  }

  /* ---------- regras ---------- */
  const MATS=["madeira","pedra","fibra","pinha"],MN={madeira:"Madeira",pedra:"Pedra",fibra:"Fibra",pinha:"Pinha"};
  /* o que dá para limpar: ferramenta, golpes, materiais, chance de achar algo */
  const HIT={mato:["foice",1,{fibra:[1,2]},"leaf",.015],galho:["machado",1,{madeira:[1,2]},"wood",.015],rock0:["picareta",2,{pedra:[1,3]},"stone",.03],rock1:["picareta",4,{pedra:[5,8]},"stone",.12],tronco:["machado",3,{madeira:[4,6]},"wood",.08],toco:["machado",3,{madeira:[2,3]},"wood",.04],cepo:["machado",2,{madeira:[2,3]},"wood",.02],tree:["machado",5,{madeira:[6,9]},"wood",.05],pine:["machado",5,{madeira:[5,8]},"wood",.05],mush:["mao",1,{},"leaf",0]};
  const FIND={mato:["miracle-seed","honey","oran-berry","silver-powder"],galho:["stick","honey"],rock:["hard-stone","everstone","smooth-rock","stardust","star-piece","heart-scale"],tronco:["tiny-mushroom","big-mushroom","big-root"],tree:["honey","sitrus-berry","leaf-stone","big-root"]};
  const kindOf=n=>/^(rock[01]|tronco|toco|cepo)$/.test(n)?n:/^o_t/.test(n)?(/natal|azul|neve|cipreste/.test(n)?"pine":"tree"):n.replace(/\d$/,"");
  /* construir: nome, custo, sprites; w = largura, path = chão, pass = dá para passar */
  const BUILD={
    cterra:{n:"Caminho de terra",c:{},path:1},cpedra:{n:"Caminho de pedra",c:{pedra:1},path:1},ctabua:{n:"Tábuas",c:{madeira:1},path:1},ctijolo:{n:"Tijolos",c:{pedra:2},path:1},
    cerca:{n:"Cerca",c:{madeira:1}},portao:{n:"Portão",c:{madeira:3},pass:1},lampiao:{n:"Lampião",c:{madeira:2,pedra:3}},fogueira:{n:"Fogueira",c:{madeira:6,pedra:6}},
    aspersor:{n:"Aspersor",c:{pedra:12,madeira:4}},espantalho:{n:"Espantalho",c:{madeira:5,fibra:6}},placa:{n:"Placa",c:{madeira:3}},banco:{n:"Banco",c:{madeira:5},w:2},mesa:{n:"Mesa",c:{madeira:6},w:2},
    flor0:{n:"Flores vermelhas",c:{madeira:1,fibra:3}},flor1:{n:"Flores amarelas",c:{madeira:1,fibra:3}},flor2:{n:"Flores azuis",c:{madeira:1,fibra:3}},flor3:{n:"Flores rosas",c:{madeira:1,fibra:3}},girassol:{n:"Girassol",c:{fibra:4}},
    bush0:{n:"Arbusto",c:{fibra:3}},bush2:{n:"Arbusto florido",c:{fibra:4}},vaso:{n:"Vaso",c:{pedra:2,fibra:2}},barril:{n:"Barril",c:{madeira:4}},feno:{n:"Feno",c:{fibra:6}},arcoflor:{n:"Arco de flores",c:{madeira:12,fibra:10},w:3},
    fonte:{n:"Fonte",c:{pedra:80,madeira:10},w:4,d:2},muda:{n:"Muda surpresa",c:{pinha:1}}};
  BUILD.banco.seat=1;BUILD.lampiao.luz=BUILD.fogueira.luz=1;BUILD.fonte.agua=1;Object.assign(BUILD,J.ITEMS);
  const dimOf=v=>J.dim(BUILD[v?.o],v),costOf=v=>J.cost(BUILD[v?.o]||{c:{}},v?.z|0),sprOf=v=>{const b=BUILD[v.o];return v.o==="o_kidpool"?"o_kidpool"+(v.z||""):b?.r?b.r[v.r|0]||b.r[0]:b?.s||v.o;},pathOf=v=>v?.t==="p"?v.o:v?.u||"",hexOf=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"";
  const OBRAS={ponte:{n:"Ponte do rio",c:{madeira:60,pedra:20},d:"Abre o Bosque das Flores, do outro lado do rio."},trilha:{n:"Trilha da mata",c:{madeira:15,pedra:40},d:"Tira as pedras da escada e abre a mata do norte."},
    poco:{n:"Poço",c:{madeira:20,pedra:40},d:"Regador maior: rega 3 quadrados de uma vez."},pier:{n:"Píer do lago",c:{madeira:45},d:"Um lugar bom para pescar. Os achados melhoram."},celeiro:{n:"Reforma do celeiro",c:{madeira:90,pedra:50,fibra:30},d:"Ferramentas melhores (metade dos golpes) e mais 15 plantas no campo."}};
  const PRIZE=[["sitrus-berry",2],["great-ball",3],["super-potion",2],["lum-berry",1],["ultra-ball",2],["rare-candy",1],["pp-up",1],["star-piece",1],["revive",1],["full-heal",2]];
  const WET=8*H,SLOT=3*H;

  /* ---------- dados: quadrados salvos na mesa ---------- */
  let CM=null;                                // mapa sendo montado (a cena do menu monta um só dela)
  const S={cells:{},store:{},rev:-1,q:[],busy:false,loaded:false,err:""};
  const OUT={sitio:"s","sitio-oeste":"w","sitio-norte":"n","sitio-leste":"l","sitio-sul":"u"},OUTM=Object.fromEntries(Object.entries(OUT).map(([k,v])=>[v,k])),isOut=m=>!!OUT[m?.id],LK=SM.LK,lotOf=id=>/^sitio-estufa-(\d)$/.exec(id||"")?.[1],mapOf=k=>k[0]==="e"?{id:"sitio-estufa",wetAll:1}:LK.includes(k[0])?{id:"sitio-estufa-"+LK.indexOf(k[0]),wetAll:1}:{id:OUTM[k[0]]},inGlass=()=>/^sitio-estufa/.test(W().cur?.id||"");
  const PR=k=>A()?.pr?.(k)||0;
  /* cada mapa tem a sua gaveta; mapa sem plantação (Arkadora, casas, Toca) fica em "-", sempre vazia */
  const px_=m=>OUT[m.id]||(lotOf(m.id)!=null?LK[lotOf(m.id)]:"")||({"sitio-mina":"g","sitio-estufa":"e"})[m.id]||"-",key=(x,y,m=CM||W().cur)=>`${px_(m)}:${x},${y}`,cell=(x,y)=>{const v=S.cells[key(x,y)];return v?.t==="p"&&typeof v.o==="number"?undefined:v;};/* "p" com número é sobra de planta tirada com a Pá: conta como terra livre */
  const gm=()=>!mesa()?.joined?.()&&!!mesa()?.isGm?.();
  /* o Mestre manda na horta mesmo quando está na mesa com uma ficha */
  const mestre=()=>!!mesa()?.isGm?.();
  const rpc=ops=>gm()?mesa().rpc("hh_gm_farm_do",{p_code:mesa().state.gmCode,p_gm:mesa().state.gm,p_rev:S.rev,p_ops:ops}):mesa().prpc("hh_farm_do",{p_rev:S.rev,p_ops:ops});
  const put=(c,i,sg=1)=>{if(c)for(const k in c){if(c[k]==null)delete S.cells[k];else S.cells[k]=c[k];}if(i)for(const k in i)S.store[k]=Math.max(0,Number(S.store[k]||0)+i[k]*sg);};
  /* muda na hora aqui e manda para a mesa; se outro chegou antes, desfaz. Devolve se valeu */
  function change(c,i,quiet){
    const o={c:{},i:i||undefined},v={};for(const k in c){const n=c[k]&&{...c[k],s:Math.random().toString(36).slice(2,7)};o.c[k]={w:S.cells[k]?.s||null,v:n};v[k]=n;}
    if(!Object.keys(c||{}).length)delete o.c;
    return new Promise(ok=>{S.q.push({o,v,i,ok,quiet});put(v,i);refresh();clearTimeout(S.t);S.t=setTimeout(flush,S.q.length>30?0:220);});
  }
  async function flush(){
    if(S.busy||!S.q.length)return;S.busy=true;const L=S.q.splice(0,40),r0=S.rev;
    try{const r=await rpc(L.map(q=>q.o)),oks=r.ok||[];const c={},i={};let any=0;
      L.forEach((q,n)=>{if(oks[n]){any=1;Object.assign(c,q.v);for(const k in q.i||{})i[k]=(i[k]||0)+q.i[k];}});
      if(any&&on)W().tell("farm",{r:r.rev,c,i});
      take(r);L.forEach((q,n)=>q.ok(!!oks[n]));S.err="";
      if(L.some((q,n)=>!oks[n]&&!q.quiet))toast("Alguém mexeu aí primeiro.");
    }catch(e){L.forEach(q=>{q.ok(false);});S.err=e.message||"";S.rev=-1;S.q.forEach(q=>q.ok(false));S.q=[];toast(e.message||"Sem conexão. Tente de novo.");setTimeout(pull,1500);}
    S.busy=false;if(S.q.length)flush();
  }
  function take(r){if(!r)return;if(r.cells){S.cells=r.cells;S.rev=r.rev;}else if(r.rev!=null)S.rev=r.rev;if(r.store)S.store=r.store;S.loaded=true;
    // o que ainda não foi enviado continua valendo por cima
    if(r.cells)S.q.forEach(q=>put(q.v));if(r.store)S.q.forEach(q=>put(null,q.i));refresh();hud();}
  async function pull(){if(S.busy||S.q.length)return;S.busy=true;try{take(await rpc([]));S.err="";}catch(e){S.err=e.message||"Sem conexão.";}S.busy=false;if(S.q.length)flush();}
  const OKK=/^[a-z]{1,12}:[a-z0-9,]{1,16}$/;
  function fromPeer(p){
    if(!p||typeof p.c!=="object"||S.busy||S.q.length||p.r!==S.rev+1){clearTimeout(fromPeer.t);fromPeer.t=setTimeout(pull,900+Math.random()*900);return;}
    const c={};for(const k of Object.keys(p.c||{}).slice(0,200))if(OKK.test(k)&&(p.c[k]===null||typeof p.c[k]==="object"))c[k]=p.c[k];const i={};for(const k of Object.keys(p.i||{}).slice(0,12))if(/^[a-z]{1,16}$/.test(k)&&Number.isFinite(p.i[k]))i[k]=p.i[k];
    put(c,i);S.rev=p.r;refresh();hud();
  }

  /* ---------- hora e clima ---------- */
  let fakeWx="";try{fakeWx=new URLSearchParams(location.search).get("sitioClima")||"";}catch(e){}
  const now=()=>Date.now(),wxAt=t=>{if(fakeWx)return fakeWx;const q=h2(Math.floor(t/SLOT),77,1);return q<.2?"rain":q<.28?"wind":q<.33?"fog":"clear";};
  /* Natal de 2026: árvore na sala e neve do lado de fora até o fim do dia 26 (hora de Brasília). Só muda o que se vê: a chuva de cada dia continua regando */
  const NATAL_FIM=Date.UTC(2026,11,27,3);let fakeNt="";try{fakeNt=new URLSearchParams(location.search).get("natal")||"";}catch(e){}
  const natal=()=>fakeNt?fakeNt==="1":now()<NATAL_FIM,skyNow=()=>natal()?"neve":wxAt(now());
  const dayTk=()=>{const h=A()?.BRT?.().hf??12;return h<5||h>=19?"night":h<6.5||h>=17?"dusk":"day";};
  const today=()=>A()?.BRT?.().day||new Date().toISOString().slice(0,10),dayN=()=>Math.floor(Date.parse(today())/864e5);

  /* ---------- plantas ---------- */
  const crop=slug=>A()?.cropOf?.(slug)||null,GROW=[1,.9,.9,.75];
  const durOf=v=>(crop(v.c)?.h||3)*1.5*H*(GROW[A()?.state?.build?.farm||0]||1)*(perks().guard?.85:1)*(WK.HERA[PR("heraldica")]||1);
  const cap=()=>30+15*(A()?.state?.level||0)+(S.cells["o:celeiro"]?15:0)+15*(A()?.lotN?.("silo")||0)+20*(A()?.lotN?.("estufa")||0),planted=()=>Object.values(S.cells).filter(v=>v.t==="c").length;
  /* quem está em cada serviço, e as abilities de quem mora no chalé */
  const role=k=>(A()?.state?.residents||[]).find(r=>r.trab?.k===k),perks=()=>WK.perks(A()?.state?.residents);
  const auto=(x,y)=>{const m=CM||W().cur;if(m?.wetAll||(isOut(m)&&role("regar")))return true;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(cell(x+i,y+j)?.o==="aspersor")return true;return false;};
  /* regada (ou na chuva) cresce no ritmo normal; seca, a menos da metade */
  function grown(v,x,y,t=now()){
    let g=Number(v.g||0),a=Number(v.u||t);if(auto(x,y))return g+Math.max(0,t-a);let n=0;
    while(a<t&&n++<400){const e=Math.min(t,(Math.floor(a/SLOT)+1)*SLOT),rain=wxAt(a)==="rain",w=Number(v.w||0),wet=rain?e-a:Math.max(0,Math.min(e,w)-a);g+=wet+(e-a-wet)*.4;a=e;}
    return g;
  }
  const wetNow=(v,x,y)=>Number(v?.w||0)>now()||wxAt(now())==="rain"||auto(x,y);
  const stage=q=>q>=1?4:q>=.62?3:q>=.3?2:q>=.08?1:0,PL=slug=>{const n=String(slug).replace("-berry","").replace("g:","");return AT["pl_"+n+"0"]?n:"outra";};
  const left=(v,x,y)=>{const d=(durOf(v)-grown(v,x,y))/(wetNow(v,x,y)?1:.4),q=Math.ceil(d/6e4);return q>=60?`${Math.floor(q/60)}h${String(q%60).padStart(2,"0")}`:`${q} min`;};

  /* ---------- o que está em cima do terreno ---------- */
  let ROW=[],FLAT=[],OCC=new Map(),COV=[],POOL=new Set(),baseSolid=null,baseMap=null,fx=[],shake=new Map(),hits=new Map(),flagKey="",RS=[];
  const mask=(x,y,f)=>(f(cell(x,y-1))?1:0)|(f(cell(x+1,y))?2:0)|(f(cell(x,y+1))?4:0)|(f(cell(x-1,y))?8:0);
  const isSoil=v=>v&&(v.t==="q"||v.t==="c");
  function flags(){const s=A()?.state;if(!s)return {};const o={lv:s.level||0,farm:s.build?.farm||0,apr:s.build?.apricorn||0,forge:s.build?.forge||0,toca:s.build?.toca||0,academia:s.build?.academia||0,lab:A()?.lab?.lv?.()||0,lotes:SM.LOTS.map((_,i)=>s.lots?.[i]?.o||"").join(","),beds:s.plots.length,trees:PR("matriz")?0:s.trees.length,orch:s.orchard.length,...Object.fromEntries(["moinho","matriz","termas","mina","farol","estatua","crcasa","crninho","crchoca","crlago","crsorte"].map(k=>[k,PR(k)]))};for(const k in OBRAS)o[k]=S.cells["o:"+k]?1:0;return o;}
  function refresh(){
    const m=W().cur;if(!on||!m||m.region!=="chale")return;
    {const q=/^sitio-(estufa|toca)-(\d)$/.exec(m.id);if(q&&A()?.state&&A().lots()[q[2]]?.o!==q[1]&&!W().moving){const [x,y]=SM.LOTS[q[2]];W().enter("sitio",x+3,y+2,"down",{now:1,quiet:1});return;}}
    if(m.casa){CA()?.refresh();return;}
    // o chão sem nada em cima fica guardado no próprio mapa: voltar da casa não pode copiar o que já estava ocupado
    if(baseMap!==m){baseMap=m;baseSolid=m.base0=m.base0||m.solid.slice();}
    const f=JSON.stringify(flags());if((isOut(m)||m.id==="sitio-mina")&&f!==flagKey&&!W().moving&&!W().talking){flagKey=f;window.hhSitioFlags=flags();dropAll();const p=W().pos;W().enter(m.id,p.x,p.y,p.face,{now:1,force:1,quiet:1});return;}
    const o=compose(m,baseSolid);({ROW,FLAT,OCC,COV,POOL}=o);W().lights(o.L);
  }
  const dropAll=()=>{for(const k in OUT)W().drop(k);W().drop("sitio-mina");};
  /* lote: plantas na estufa dele, coleta do dia e as opções de quem chega perto */
  const lotCrops=i=>Object.keys(S.cells).filter(k=>k.startsWith(LK[i]+":")&&S.cells[k].t==="c").length;
  /* mato que o vento traz todo dia, por área */
  const DAYW={sitio:[34,0],"sitio-oeste":[24,1],"sitio-norte":[26,2],"sitio-leste":[40,3],"sitio-sul":[16,0]};
  const dayKind=(t,q,i)=>t===2?(q<.6?"mush"+i%4:q<.85?"mato"+i%3:"galho1"):t===3?(q<.6?"rock0":q<.8?"rock1":"mato"+i%3):t===1?(q<.7?"mato"+i%3:q<.9?"galho"+i%2:"rock0"):q<.42?"mato"+i%3:q<.62?"galho"+i%2:q<.86?"rock0":"mush"+i%4;
  /* Apricorn: flor, fruto verde e maduro, conforme o tempo que falta */
  const aprSt=(q,t)=>{const k=t>=q.next?1:1-(q.next-t)/Math.max(1,(A().treeH?.()||4)*H);return {c:q.c,s:k>=1?2:k>.45?1:0,k:Math.max(0,k)};};
  /* junta o terreno com o que a mesa mudou */
  function compose(m,baseSolid){
    CM=m;let ROW,FLAT,OCC;const LO=[],HI=[],COV=[],POOL=new Set(),BLK=new Set(),PW=new Set();try{m.solid.set(baseSolid);ROW=Array.from({length:m.h+1},()=>[]);FLAT=[];OCC=new Map();const L=[],w=m.w,t=now();
    const add=(x,y,n,o={})=>{const e={x,y,n,a:AT[n],dx:0,...o};if(!e.a)return;(ROW[y]||ROW[0]).push(e);const ww=o.w||1,dd=o.d||1;for(let j=0;j<dd;j++)for(let i=0;i<ww;i++){const k=(y-j)*w+x+i;if(o.occ)OCC.set(k,e);if(o.solid!==0)m.solid[k]=1;}return e;};
    for(const [k,n] of m.wild){const x=k%w,y=k/w|0,v=S.cells[key(x,y,m)],ww=SM.W2[n]||1;if(!v)add(x,y,n,{w:ww,occ:1,wild:1,kind:kindOf(n)});}
    for(const kk in S.cells){const v=S.cells[kk];if(v.t!=="o"||!kk.startsWith(px_(m)+":")||!BUILD[v.o])continue;const c=kk.slice(2).split(","),[bw,bd]=dimOf(v);for(let j=0;j<bd;j++)for(let i=0;i<bw;i++){const k=(+c[1]-j)*w+(+c[0])+i;BLK.add(k);if(v.o==="o_pool")PW.add(k);}}
    const srcT=n=>CA()?.tint?.(n,"")?.c,tipo=(x,y)=>{if(PW.has(y*w+x))return "o_agua";const v=cell(x,y);return pathOf(v)||(isSoil(v)?"solo":"");};
    const piso=(k,x,y,L)=>{const g=k==="molh"?"solo":k;let a=0,b=0,c=0;PS.D8.forEach(([dx,dy],i)=>{const q=tipo(x+dx,y+dy);if(q===g)a|=1<<i;else if(q)b|=1<<i;else if(i<4&&g!=="solo"&&m.mat[y*w+x]===6&&m.mat[(y+dy)*w+x+dx]===5&&!baseSolid[(y+dy)*w+x+dx])c|=1<<i;});const fr=PS.tile(k,x,y,a,b,c,srcT);if(fr)L.push([{fr},x,y]);if(k==="o_agua")POOL.add(y*w+x);};
    // a cada dia o vento traz um pouco de mato novo
    if(DAYW[m.id]){const d=dayN(),[dn,dt]=DAYW[m.id];for(let i=0;i<dn;i++){const x=6+Math.floor(h2(d,i,11+dt*20)*(w-12)),y=6+Math.floor(h2(d,i,12)*(m.h-12)),k=y*w+x,v=S.cells[key(x,y,m)];if(m.wild.has(k)||m.wild.has(k-1)||!SM.open({...m,solid:baseSolid},x,y)||(v&&!(v.t==="x"&&v.d!==d))||OCC.has(k)||BLK.has(k)||BLK.has(k+1))continue;const q=h2(d,i,13);let n=dayKind(dt,q,i);if(SM.W2[n]&&(m.solid[k+1]||m.wild.has(k+1)))n="rock0";add(x,y,n,{w:SM.W2[n]||1,occ:1,kind:kindOf(n),day:d});}}
    const pre=px_(m)+":";
    for(const kk in S.cells){if(!kk.startsWith(pre))continue;const v=S.cells[kk],c=kk.slice(2).split(","),x=+c[0],y=+c[1];if(!(x>=0&&y>=0&&x<w&&y<m.h))continue;
      if(v.t==="q"||v.t==="c"){piso(wetNow(v,x,y)?"molh":"solo",x,y,FLAT);if(v.t==="c"){const q=grown(v,x,y,t)/durOf(v),st=stage(q);add(x,y,"pl_"+PL(v.c)+st,{solid:0,crop:v,ripe:st===4,sway:1});}}
      const pk=pathOf(v);if(pk&&BUILD[pk]?.path&&!PW.has(y*w+x))piso(pk,x,y,FLAT);
      if(v.t==="p"||v.t==="q"||v.t==="c")continue;
      if(v.t==="st"){const ww=SM.W2[m.wild.get(y*w+x)]||1;add(x,y,"cepo",{w:ww,dx:ww>1?12:0,occ:1,kind:"cepo",wild:m.wild.has(y*w+x)?1:0});}
      else if(v.t==="m"){const q=(t-v.a)/(48*H),n=q<.4?"muda0":q<1?"muda1":AT[v.n]?v.n:"tree0";add(x,y,n,{dx:0,cx:1,occ:1,kind:q<1?"muda":kindOf(n)});}
      else if(v.t==="o"){const b=BUILD[v.o];if(!b)continue;
        if(v.o==="cerca"){const F=(i,j)=>{const q=cell(x+i,y+j);return q?.t==="o"&&(q.o==="cerca"||!j&&q.o==="portao")?1:0;};add(x,y,"cerca_"+(F(0,-1)+F(1,0)*2+F(0,1)*4+F(-1,0)*8),{occ:1,obj:v,solid:1});}
        else if(v.o==="portao")add(x,y,"cporta0",{occ:1,obj:v,solid:0});
        else if(b.cov){const [bw,bd]=dimOf(v),n="o_"+v.o+(v.z|0),col=hexOf(v.c)||b.col,q={x,y,w:bw,d:bd,obj:v,col,cov:1,n,dx:0};if(!AT[n])continue;for(const [a,c2] of J.posts(x,y,bw,bd)){const k=c2*w+a;OCC.set(k,q);m.solid[k]=1;}COV.push(q);
          if(AT[n+"_f"])LO.push([AT[n+"_f"],x,y,1,n+"_f",col]);LO.push([null,x,y,bw,bd]);ROW[y].push({...q,a:AT[n],roof:1},{...q,n:n+"_p",a:AT[n+"_p"],zz:.6},{...q,n:n+"_b",a:AT[n+"_b"],zz:(bd-1)*T+.6});const lm=AT[n][8]?.lamp;if(lm)L.push([x*T+lm[0],(y+1)*T+lm[1]+40,60+bw*14,"w"]);}
        else if(b.f){const F=(i,j)=>cell(x+i,y+j)?.o===v.o,k=F(0,-1)*1+F(1,0)*2+F(0,1)*4+F(-1,0)*8,n=v.o+"_k"+k;add(x,y,AT[n]?n:v.o,{occ:1,obj:v,sideF:!(k&10)&&k>0});}
        else if(b.flat){const [bw,bd]=dimOf(v),col=hexOf(v.c)||b.col||"";const sn=sprOf(v);if(v.o==="o_pool"){for(let j=0;j<bd;j++)for(let i=0;i<bw;i++)piso("o_agua",x+i,y-j,FLAT);HI.push([{esc:1},x,y-bd+1]);}else HI.push([AT[sn],x,y,1,sn,col]);const e={x,y,n:sn,a:AT[sn],dx:0,w:bw,d:bd,obj:v,col};for(let j=0;j<bd;j++)for(let i=0;i<bw;i++){const k=(y-j)*w+x+i;if(!OCC.get(k)?.obj)OCC.set(k,e);if(b.nada)POOL.add(k);}}
        else{const [bw,bd]=dimOf(v),n=v.o==="fogueira"?"fogueira0":sprOf(v),e=add(x,y,n,{w:bw,d:bd,occ:1,obj:v,col:hexOf(v.c)||b.col||""});if(!e)continue;e.sway=/^(flor\d|girassol|o_lavender)$/.test(v.o)?.6:0;if(b.gap)for(let i=1;i<bw-1;i++){m.solid[y*w+x+i]=baseSolid[y*w+x+i];OCC.delete(y*w+x+i);}
          if(b.luz&&AT[n][8]?.lamp&&!v.f&&v.o!=="lampiao"){const lm=AT[n][8].lamp;L.push([x*T+lm[0],(y+1)*T+lm[1],v.o==="o_stringlights"?96:64,"w"]);}if(b.fire){if(!v.f)L.push([x*T+b.fire[0],(y+1)*T+b.fire[1],70,"f"]);e.chama=!v.f&&b.fire;}if(b.glow)L.push([x*T+24,y*T,60,"a"]);if(v.o==="arcoflor")m.solid[y*w+x+1]=baseSolid[y*w+x+1];
          if(v.o==="lampiao"&&!v.f)L.push([x*T+12,(y+1)*T-52,62,"w"]);if(v.o==="fogueira"&&!v.f){e.fire=1;L.push([x*T+12,(y+1)*T-14,80,"f"]);}}}
    }
    // achados do dia (de cada treinador), a marca do tesouro e as árvores da Matrix
    for(const q of m.nodes||[])if(!nodeUsed(q.id)){const e=add(q.x,q.y,q.n,{w:AT[q.n]?.[6]||1,node:q});if(e&&/veio|gema/.test(q.k))L.push([q.x*T+24,q.y*T+8,34,["a","f","v"][+q.n.slice(-1)]||"a"]);}
    if(m.dig&&nodeUsed("s"+m.nodes.findIndex(q=>q.k==="garrafa"))&&!nodeUsed("tesouro")){const [x,y]=digSpot(m);FLAT.push([AT.xis,x,y]);}
    if(m.ring&&PR("matriz")){(A().trees()||[]).forEach((q,i)=>{if(!q||!m.ring[i])return;const [x,y]=m.ring[i],first=!q.harvests&&t<q.next,k=(t-q.start)/Math.max(1,q.next-q.start),e=add(x,y,first?(k<.5?"aprs0":"aprs1_"+q.c):"apr_"+q.c,{w:2});if(e&&!first)e.apr=aprSt(q,t);L.push([x*T+24,y*T-8,46,i%2?"v":"a"]);});L.push([42*T,33*T,150,"a"]);}
    if(m.id==="sitio"){const s=A()?.state;if(s){
      SM.CRN.forEach(([x,y],i)=>{if(A().pens()[i]&&A().eggOk(i))ROW[y].push({x,y,n:"ovocr",a:AT.ovocr,dx:12,dy:-7,ripe:1,z:2});});if(PR("crsorte"))L.push([38*T,52*T,120,"v"]);
      m.beds.forEach(([x,y],i)=>{const p=s.plots[i];if(!p)return;const st=stage((t-p.start)/Math.max(1,p.end-p.start));for(const q of [0,1])ROW[y].push({x:x+q,y,n:"",a:AT["pl_"+PL(p.slug)+st],dx:0,dy:-6,sway:1,ripe:st===4&&!q});});
      const tr=(L2,at,col)=>L2.forEach((q,i)=>{if(!q)return;const [x,y]=at[i],first=!q.harvests&&t<q.next,k=(t-q.start)/Math.max(1,q.next-q.start),n=first?(k<.5?"muda0":"muda1"):"tree0",e=add(x,y,n,{w:2,dx:first?12:0});if(e&&t>=q.next)e.fruit=col(q);});
      if(m.aprs.length)s.trees.forEach((q,i)=>{if(!q)return;const [x,y]=m.aprs[i],first=!q.harvests&&t<q.next,k=(t-q.start)/Math.max(1,q.next-q.start),e=add(x,y,first?(k<.5?"aprs0":"aprs1_"+q.c):"apr_"+q.c,{w:2});if(e&&!first)e.apr=aprSt(q,t);});tr(s.orchard,m.orcs,q=>window.hhFarmArt?.BERRY?.[q.slug]?.c||"#e3343a");}}
    return {ROW,FLAT:[...LO,...FLAT,...HI],OCC,L,COV,POOL};}finally{CM=null;}
  }

  /* ---------- desenho por cima do mapa ---------- */
  function arteDe(r){return window.hhBicho?.arte(r.ico,r.shiny,r.r.img,window.hhBicho.virado(r.r.name,r.r.species))||r.im;}
  function lanchePinta(q,r,sg){const k=(clock-r.lanche.t)/2.3,I=r.lanche.im,im=I.complete!==undefined?I:null;if(k>=1){r.lanche=null;return;}if(!im?.complete||!im.naturalWidth)return;const n=k<.15?16:k<.45?12:k<.75?8:4,x=r.px+12-sg*(r.lg||30)*.44,y=r.py+T-1-(r.bo||12)+3;q.g.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*n/16,Math.round(x-8-q.cam.x),Math.round(y-8+16-n-q.cam.y),16,n);if(k>.15&&Math.random()<.12&&!q.L)W().at(x,y,{vx:R(-20,20),vy:-24,g:140,l:0,life:.4,c:pick(["#ffd890","#f08060","#fff4d0"]),s:1});}
  const am_=e=>e.x*.9+e.y*.5;
  /* os frutos pendem da copa e balançam cada um no seu tempo; ao tocar na árvore, chacoalham */
  function aprPinta(q,e,X,Y,ph){const n=e.apr.s===2?"aprf_"+e.apr.c:e.apr.s?"aprm":"aprb_"+e.apr.c,a=AT[n],F=e.a[8]?.fr;if(!a||!F)return;const s=shake.get(e.y*CMw+e.x),b=s!=null&&q.t-s<.6?3*(1-(q.t-s)/.6):0,am=(skyNow()==="wind"?2.2:1)*1.5;
    F.forEach(([x,y],i)=>{if(e.apr.s===0&&i%2&&e.apr.k<.2)return;const w=q.L?0:Math.sin(q.t*1.5+ph)*am*(1-y/e.a[3])+Math.sin(q.t*2.3+i*1.9)*(e.apr.s===2?.8:.4)+Math.sin(q.t*34+i)*b;q.spr(a,X+x+Math.round(w)-(a[2]>>1),Y+y-3-(e.apr.s?0:4));if(e.apr.s===2&&!q.L&&((q.t*.5+i*.31+ph)%2)<.14)q.star(X+x+Math.round(w)+3,Y+y);});}
  let CMw=1;
  function resEnts(E,q,m){const g=q.g,t=q.t;
      if(BL&&BL.m===m.id&&!q.D)E.push({z:BL.fase==="voa"?1e6:BL.q.py+T+(BL.fase==="boca"?-1:1),fn(){if(BL)bolaPinta(q);}});
      for(const r of RS){if(r.map!==m.id)continue;const im=arteDe(r);if(!im)continue;if(r.px<q.cam.x-60||r.px>q.cam.x+q.g.canvas.width+60||r.py<q.cam.y-80||r.py>q.cam.y+q.g.canvas.height+90)continue;E.push({z:r.py+T-2,fn(){const d=q.bicho(r,im,r.px,r.py,r.dir==="right",!!r.mv,r.vel<.2?3.6:2.3);if(!d)return;r.lg=d.w;r.bo=d.boca;
        if(r.lanche)lanchePinta(q,r,d.sg);
        if(!(t-(r.fet??-9)<2.4)&&r.tool&&!q.L&&!r.mv&&r.fa!=="dorme"&&(t*.22+r.i*.37)%1<.24)q.bubble(r.px,r.py+T+4-d.topo+22,r.tool);
        if(r.wat&&t>=r.wat&&t-r.wat<.9&&!q.L)for(let i=0;i<14;i++){const k=(t-r.wat)/.9-(i%5)*.05;if(k<0)continue;q.px(r.px+12+(r.wx*T-r.px)*k+(i%4)*3-4,r.py+8+(r.wy*T-r.py)*k-Math.sin(k*Math.PI)*18+(i>>2)*3,1+i%3,1+i%3,i%3?"#5fb4ea":"#e0f6ff");}}});}
  }
  /* desenha a peça na cor escolhida (a cinza da folha vira a cor) */
  const paint=(q,n,col,X,Y)=>{const r=col&&CA()?.tint?.(n,col);if(r)q.g.drawImage(r.c,Math.round(X-q.cam.x),Math.round(Y-q.cam.y));else if(AT[n])q.spr(AT[n],X,Y);};
  const FD=new Map(),mixc=(c,k)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k))).toString(16).padStart(2,"0")).join("");
  /* anéis na água e pegadas no chão fofo */
  let AN=[],PG=[];
  const anel=(x,y,r=12)=>{AN.push({x,y,r,t:clock});if(AN.length>60)AN.shift();};
  function respinga(x,y,n=1){noise("water");for(let i=0;i<n;i++)AN.push({x,y,r:14+i*9,t:clock+i*.12});if(lite())return;for(let i=0;i<10+n*8;i++)W().at(x+(Math.random()-.5)*20,y-2,{vx:(Math.random()-.5)*90,vy:-40-Math.random()*(50+n*25),g:230,l:0,life:.45+Math.random()*.35,c:pick(DUST.water),s:1+i%3});}
  function marcas(q,m){
    PG=PG.filter(z=>z.m===m.id&&q.t-z.t<7);for(const z of PG){q.g.globalAlpha=.34*Math.min(1,(7-(q.t-z.t))/3);const v=/up|down/.test(z.d);q.px(z.x+(v?6:8),z.y+(v?14:15),v?4:5,v?6:3,z.c);q.px(z.x+(v?14:14),z.y+(v?18:19),v?4:5,v?6:3,z.c);}q.g.globalAlpha=1;
    AN=AN.filter(z=>q.t-z.t<1.1);if(!q.L)for(const z of AN){const k=(q.t-z.t)/1.1;if(k<0)continue;const R=4+z.r*k,n=26;q.g.globalAlpha=(1-k)*.9;for(let i=0;i<n;i++){const a=i/n*6.283;q.px(z.x+Math.cos(a)*R,z.y+Math.sin(a)*R*.5,2,1,"#ffffff");}}q.g.globalAlpha=1;
  }
  let onda=0;
  function nadadores(dt,m){onda-=dt;const mv=W().moving;if(onda>0)return;onda=.34;for(const o of [W()._.P,...W().peers.filter(z=>z.map===m.id),W()._.F]){if(!o||o.hide||!HOOKS.nada(o))continue;const an=o===W()._.P?mv:o.mvT>clock;o.an=(o.an||0)+1;if(an||o.an%4===0)anel(o.px+12,o.py+16,an?15:11);}}
  /* balança uma peça por faixas: o pé fica parado, o alto acompanha o vento (ou o contrário, para o que pende) */
  function ondula(q,e,X,Y,off,yMax){const a=e.a,src=e.col&&CA()?.tint?.(e.n,e.col)?.c,h=a[3];let y0=0,o0=off(0);for(let y=3;y<h+3;y+=3){const o=y>=h?null:y>yMax?0:off(y);if(o!==o0||y>=h){const y1=Math.min(h,y);if(src)q.g.drawImage(src,0,y0,a[2],y1-y0,Math.round(X+o0-q.cam.x),Math.round(Y+y0-q.cam.y),a[2],y1-y0);else q.spr([a[0],a[1]+y0,a[2],y1-y0],X+o0,Y+y0);y0=y1;o0=o;}}}
  const VENTO=n=>/^(tree|apr_|aprs1|o_t[a-z]|pine)/.test(n)&&!/^o_(target|torch|totem|top|tire|toboagua|trampolim)/.test(n)?1.5:/^(mato|flor\d|girassol|o_lavender|o_bamboogrove|bush|arcoflor)/.test(n)?1:0;
  const sentado=e=>[W()._.P,...W().peers.filter(z=>z.map===W().cur.id)].some(o=>o.act==="sit"&&o.x>=e.x&&o.x<e.x+(e.w||1)&&o.y===e.y);
  const gang=t=>(Math.sin(t*2.6)+1)/2;
  /* quem está numa peça que se mexe acompanha o movimento */
  function embalo(o){if(!POOL.size&&!ROW.length||!/^(sit|cama)$/.test(o.act||""))return null;const m=W().cur;if(!m||m.casa)return null;const e=OCC.get(Math.round(o.py/T)*m.w+Math.round(o.px/T)),k=e?.obj?.o;if(!k)return null;const t=lite()?0:clock;
    if(k==="o_seesaw"){const g=gang(t)*12;return o.x===e.x?[0,-g-2]:[0,g-14];}if(k==="o_tireswing")return [Math.round(Math.sin(t*2.6)*5)+2,-5];if(k==="o_salvavidas")return [0,-34];if(k==="o_boia"||k==="o_colchao")return [0,Math.round(Math.sin(t*2+e.x)*1.4)+(k==="o_boia"?9:0)];if(k==="o_patoboia")return [12,Math.round(Math.sin(t*2+e.x)*1.4)+5];return null;}
  /* peças que se mexem: bandeira, cata-ventos, fogo e água */
  function vivo(q,e,X,Y){
    const v=e.obj,t=q.t,cx=e.x*T,by=(e.y+1)*T,col=e.col||"#e0484a",s=q.L?0:1;
    if(v.o==="o_flagpole"){for(let i=0;i<22;i++){const y=by-82+Math.round(Math.sin(t*5*s-i*.42)*i*.09);q.px(cx+17+i,y-1,1,16,"#1d1f29");q.px(cx+17+i,y,1,14,mixc(col,Math.cos(t*5*s-i*.42)>.35?1:.82));q.px(cx+17+i,y+5,1,3,"#fffdf3");}q.px(cx+39,by-82+Math.round(Math.sin(t*5*s-22*.42)*2),1,14,"#1d1f29");}
    else if(v.o==="o_pinwheel"||v.o==="o_wmill"){const big=v.o==="o_wmill",R_=big?19:11,n=big?8:4,oy=by-(big?61:34),a0=t*(big?1.6:3.4)*s+(s?0:.4),g=q.g,ox=cx+(big?12:12);for(let i=0;i<n;i++){const a=a0+i*Math.PI*2/n;g.beginPath();const P0=[ox-q.cam.x,oy-q.cam.y],pt=(r,b)=>[Math.round(P0[0]+Math.cos(b)*r),Math.round(P0[1]+Math.sin(b)*r)];g.moveTo(...pt(2,a));g.lineTo(...pt(R_,a-.16));g.lineTo(...pt(R_*.9,a+(big?.28:.5)));g.closePath();g.fillStyle=i%2?"#f6f2ea":col;g.fill();g.lineWidth=1;g.strokeStyle="#1d1f29";g.stroke();}q.px(ox-2,oy-2,4,4,"#ffd23f");}
    else if(e.chama){const [fx_,fy]=e.chama,k=s*Math.floor(t*8+e.x),h=v.o==="o_caldron"?7:13,x=cx+fx_,y=by+fy;q.px(x-4,y-h+5+k%2,8,h-4,"#f0702c");q.px(x-3+(k%3===0?1:0),y-h+(k%2),5,h,"#f0702c");q.px(x-2,y-h+6-k%2,4,h-6,"#ffc23c");q.px(x-1,y-4,2,4,"#fff6b8");}
    else if((v.o==="o_fountain"||v.o==="o_cascade")&&s){const f=v.o==="o_fountain";for(let i=0;i<10;i++){const k=(t*(f?.9:1.5)+i/10)%1,an=i*.63;if(f)q.px(cx+24+Math.cos(an)*k*17,by-54+k*k*34-Math.sin(k*Math.PI)*9+Math.sin(an)*3,2,2,i%2?"#ffffff":"#a8e4fa");else q.px(cx+27+(i*7)%19,by-60+k*46,1,5,"#ffffff");}}
    if(v.o==="o_caldron"&&!v.f&&s)for(let i=0;i<4;i++){const k=(t*.5+i/4)%1;q.g.globalAlpha=(1-k)*.5;q.px(cx+9+i*2+Math.sin(t*2+i)*3,by-26-k*22,3,3,"#dcffe4");q.g.globalAlpha=1;}
  }
  /* bichinhos e folhas no ar: borboletas de dia, vaga-lumes à noite, folhas soltas das árvores */
  function ar(E,q,m){
    if(q.L||!isOut(m)&&m.id!=="sitio-arkadora"||q.D)return;const t=q.t,sk=skyNow(),nt=dayTk()!=="day",g=q.g,Wd=(q.x1-q.x0+2)*T,Hg=(q.y1-q.y0+2)*T,wr=(v,c,n)=>((v-c)%n+n)%n+c;
    if(sk==="clear"&&!nt)for(let i=0;i<7;i++){const x=wr(i*211+Math.sin(t*.31+i*2)*90+t*(i%2?7:-6),q.x0*T,Wd),y=wr(i*157+Math.cos(t*.43+i)*60,q.y0*T,Hg)-14-Math.sin(t*2+i)*6,c=["#ffd23f","#ff9ec4","#8fc8ff","#ffffff"][i%4],o=Math.sin(t*14+i)>0;E.push({z:y+40,fn(){q.px(x,y,1,4,"#2c2430");if(o){q.px(x-3,y-1,3,3,c);q.px(x+1,y-1,3,3,c);q.px(x-2,y+2,2,2,c);q.px(x+1,y+2,2,2,c);}else{q.px(x-1,y-1,1,4,c);q.px(x+1,y-1,1,4,c);}}});}
    if(nt&&sk!=="rain"&&sk!=="neve")for(let i=0;i<26;i++){const x=wr(i*97+Math.sin(t*.5+i*3)*34,q.x0*T,Wd),y=wr(i*139+Math.cos(t*.4+i*1.7)*26,q.y0*T,Hg),a=Math.sin(t*1.6+i*2.3);if(a>0)E.push({z:y+30,fn(){g.globalAlpha=a*.35;q.px(x-2,y-2,6,6,"#d8ff7c");g.globalAlpha=a;q.px(x,y,2,2,"#fbffd0");g.globalAlpha=1;}});}
    const tr=[];for(let y=Math.max(0,q.y0);y<=Math.min(m.h-1,q.y1+3);y++)for(const e of ROW[y]||[])if(/^(tree|o_t(cer|ipe|bor|rox|jac|car|bet))/.test(e.n)&&e.x>=q.x0-2&&e.x<=q.x1+1)tr.push(e);
    for(let i=0;i<Math.min(16,tr.length*2);i++){const e=tr[(i*7)%tr.length],k=(t*.22+i*.37+e.x*.13)%1,c={tree2:"#f2b04a",tree3:"#ffc0da",o_tcerejeira:"#ffc0da",o_tipe:"#ffe04c",o_tbordo:"#f0603c",o_troxa:"#c490f0",o_tjacaranda:"#a4b0f8"}[e.n]||"#a6d060",x=e.x*T+24+((i*31)%40-20)+Math.sin(t*2+i)*7+k*14,y=(e.y+1)*T-48+k*50;E.push({z:(e.y+1)*T+4,fn(){g.globalAlpha=k>.8?(1-k)*5:1;q.px(x,y,3,2,c);g.globalAlpha=1;}});}
  }
  const H_draw={
    flat(q,m){if(m.casa){clock=q.t;CA()?.draw.flat(q,m);return;}for(const [a,x,y,f,n,col] of (q.D?.FLAT||FLAT)){if(x<q.x0-6||x>q.x1||y<q.y0-1||y>q.y1+4)continue;if(a?.fr){q.g.drawImage(a.fr[a.fr.length>1&&!q.L?Math.floor(q.t*2.4)%a.fr.length:0],Math.round(x*T-8-q.cam.x),Math.round(y*T-8-q.cam.y));continue;}if(a?.esc){for(const i of [8,18]){q.px(x*T+30+i,y*T+1,2,16,"#e8ecf4");q.px(x*T+31+i,y*T+1,1,16,"#8d95a8");}for(const i of [7,12])q.px(x*T+38,y*T+i,12,2,"#c4cad8");continue;}if(!a){if(f){q.g.globalAlpha=.15;q.px(x*T-4,(y-n+1)*T-2,f*T+8,n*T+4,"#141428");q.g.globalAlpha=1;}}else if(!f)q.spr(a,x*T,y*T);else if(col)paint(q,n,col,x*T-a[4],(y+1)*T-a[5]);else q.spr(a,x*T-a[4],(y+1)*T-a[5]);}
      marcas(q,m);
      if(q.D)return;const g=q.g;if(ui.tool==="pa"&&!W().moving){const [x,y]=front(),r=removable(x,y),D_=r&&ui.dm&&ui.dm!==1&&demoOn()?demoAlvo(x,y):[];if(D_.length){g.globalAlpha=.35+.12*Math.sin(q.t*6);for(const [a,c] of D_)q.px(a*T,c*T,T,T,"#ff5c4c");g.globalAlpha=1;}else if(r){const [bw,bd]=r[2].t==="o"?dimOf(r[2]):[1,1];g.globalAlpha=.35+.12*Math.sin(q.t*6);q.px(r[0]*T,(r[1]-bd+1)*T,bw*T,bd*T,"#ff8a5c");g.globalAlpha=1;}}
      else if(ui.tool==="martelo"&&ui.build){const b=BUILD[ui.build],pul=.35+.12*Math.sin(q.t*6);
        if(stroke){for(const [x,y] of strokeCells()){g.globalAlpha=.55;const er=ui.br.m==="apagar",ok=er?!!pathOf(cell(x,y))||BUILD[cell(x,y)?.o]?.f:strokeOk(x,y);q.px(x*T+1,y*T+1,T-2,T-2,er?(ok?"#ff8a5c":"#ffffff33"):ok?"#fff6b8":"#ff6a5c");if(ok&&!er){g.globalAlpha=.8;if(b.path){const c=CA()?.tint?.(texOf(ui.build),"")?.c;if(c)g.drawImage(c,(x&1)*24,(y&1)*24,24,24,Math.round(x*T-q.cam.x),Math.round(y*T-q.cam.y),24,24);}else{const a=AT[b.f?ui.build:"cpost"];q.spr(a,x*T-a[4],(y+1)*T-a[5]);}}}g.globalAlpha=1;}
        else if(!W().moving||ui.at){const [x,y]=goal(),[bw,bd]=dimOf(neu()),ok=canBuild(x,y);g.globalAlpha=pul;q.px(x*T,(y-bd+1)*T,bw*T,bd*T,ok?"#a8ff8c":"#ff6a5c");if(b.cov)for(const [a,c] of J.posts(x,y,bw,bd)){g.globalAlpha=.7;q.px(a*T+2,c*T+2,T-4,T-4,ok?"#3fae5c":"#c8433f");}g.globalAlpha=1;}}
      else if(/enxada|regador|sementes/.test(ui.tool)&&!W().moving){const [x,y]=front(),k=probe(x,y);if(/till|water|plant/.test(k||"")){const c="#ffffff";g.globalAlpha=.75;for(const [a,b,w,h] of [[1,1,6,2],[1,1,2,6],[17,1,6,2],[21,1,2,6],[1,21,6,2],[1,17,2,6],[17,21,6,2],[21,17,2,6]])q.px(x*T+a,y*T+b,w,h,c);g.globalAlpha=1;}}},
    ents(E,q,m){if(m.casa){clock=q.t;CA()?.draw.ents(E,q,m);resEnts(E,q,m);return;}
      const ROW=q.D?.ROW||ROWS(),g=q.g,t=q.t,P=q.P;CMw=m.w;
      for(let y=Math.max(0,q.y0-1);y<=Math.min(m.h-1,q.y1+4);y++)for(const e of ROW[y]||[]){if(e.x<q.x0-6||e.x>q.x1+3||!e.a)continue;
        const X=e.x*T-e.a[4]+e.dx-(e.cx&&e.a[6]>1?12:0),Y=(e.y+1)*T-e.a[5]+(e.dy||0),z=(e.y+1)*T-(e.zz??(e.crop?4:e.under?1.2:.5));
        E.push({z,fn(){const s=shake.get(e.y*m.w+e.x);let o=0;if(s!=null){const k=t-s;if(k<.3)o=Math.round(Math.sin(k*46)*2.4*(1-k/.3));}else if(e.sway&&!q.L)o=Math.sin(t*1.4+e.x*.8+e.y)*.7;
          if(e.roof){const k=m.id+e.x+","+e.y,in_=P.x>=e.x&&P.x<e.x+e.w&&P.y<=e.y&&P.y>e.y-e.d,bh=!in_&&P.y<=e.y-e.d&&X+8<P.px+22&&X+e.a[2]-8>P.px+2&&Y+6<P.py+18,to=in_?.14:bh?.42:1,al=FD.get(k)??to,v=q.L?to:al+(to-al)*.14;FD.set(k,v);g.globalAlpha=v;paint(q,e.n,e.col,X,Y);g.globalAlpha=1;return;}
          const hide=!e.cov&&!P.sc&&P.act!=="sit"&&e.a[3]>58&&z>P.py+T&&X+8<P.px+22&&X+e.a[2]-8>P.px+2&&Y+6<P.py+18&&Y+e.a[3]-8>P.py-20;if(hide)g.globalAlpha=.45;
          let a=e.a;if(e.fire)a=AT["fogueira"+(q.L?0:Math.floor(t*6+e.x)%2)];if(e.obj?.o==="portao"&&P.x===e.x&&P.y===e.y)a=AT.cporta1;const nm=e.n,vt=!q.L&&s==null&&VENTO(nm),b8=BUILD[e.obj?.o];
          if(vt){const ph=e.x*.9+e.y*.5,am=(skyNow()==="wind"?2.2:1)*vt;ondula(q,e,X,Y,y=>Math.round(Math.sin(t*1.5+ph)*am*(1-y/a[3])),a[3]-14);}
          else if(nm==="o_tireswing"&&!q.L&&sentado(e))ondula(q,e,X,Y,y=>y<10?0:Math.round(Math.sin(t*2.6)*5*(y-10)/(a[3]-10)),a[3]-7);
          else if(nm==="o_seesaw"&&!q.L&&sentado(e)){const c=CA()?.tint?.(nm,e.col)?.c,g=gang(t);if(c){for(let x=0;x<a[2];x+=4){const dy=Math.round((x-a[2]/2)/(a[2]/2)*7*2*g);q.g.drawImage(c,x,0,4,a[3]-(Math.abs(x-a[2]/2)<10?0:5),Math.round(X+x-q.cam.x),Math.round(Y+(Math.abs(x-a[2]/2)<10?0:dy)-q.cam.y),4,a[3]-(Math.abs(x-a[2]/2)<10?0:5));}}}
          else{const by=b8?.nagua&&!q.L?Math.round(Math.sin(t*2+e.x)*1.4):0;if(e.col)paint(q,nm,e.col,X+o,Y+by);else q.spr(a,X+o,Y+by);}if(e.obj&&!e.cov)vivo(q,e,X,Y);
          if(e.apr)aprPinta(q,e,X+o,Y,am_(e));
          if(e.fruit)for(const [fx_,fy] of [[14,18],[34,14],[24,28],[44,26],[10,32],[36,38]]){q.px(X+fx_-1,Y+fy-1,7,7,"#2c1b18");q.px(X+fx_,Y+fy,5,5,e.fruit);q.px(X+fx_,Y+fy,2,2,"#ffffff");}
          if(e.obj?.o==="aspersor"&&!q.L)for(let i=0;i<8;i++){const k=(t*1.2+i/8)%1,an=i*.785+t;q.px(e.x*T+12+Math.cos(an)*k*30,e.y*T+8+Math.sin(an)*k*18-Math.sin(k*Math.PI)*10,2,2,"#bfeaff");}
          g.globalAlpha=1;if(e.ripe&&!q.L&&(t*.6+e.x*.37)%1<.25)q.star(e.x*T+18,e.y*T-4);const h=hits.get(e.y*m.w+e.x);if(h&&t-h.t<2.2){q.px(e.x*T+(e.a[6]>1?12:0)-1,(e.y+1)*T+1,26,5,"#181a24");q.px(e.x*T+(e.a[6]>1?12:0),(e.y+1)*T+2,Math.round(24*(1-h.n/h.max)),3,"#ffd23f");}}});}
      resEnts(E,q,m);ar(E,q,m);
      if(m.id==="sitio-norte"&&PR("matriz")&&!q.L){for(let i=0;i<16;i++){const k=(t*.16+i*.137)%1,an=i*2.4+t*.25;E.push({z:43*T,fn(){g.globalAlpha=Math.sin(k*Math.PI)*.9;q.px(42*T+Math.cos(an)*(50+i*8),42*T-k*150+Math.sin(an)*30,2,2,i%3?"#8cf4d8":"#d0b0ff");g.globalAlpha=1;}});}}
      if(q.D)return;
      if(ui.tool==="martelo"&&ui.build&&isOut(m)&&!stroke&&(!W().moving||ui.at)){const b=BUILD[ui.build],v=neu(),[x,y]=goal(),[bw,bd]=dimOf(v),col=v.c||b.col||"",L=b.cov?["_b","_p",""].map(k=>"o_"+ui.build+(v.z|0)+k):b.path||ui.build==="o_pool"?[]:[b.tree||({cerca:"cerca_0",portao:"cporta0",fogueira:"fogueira0",muda:"muda0"})[ui.build]||sprOf(v)];
        E.push({z:(y+1)*T+(b.flat||b.path?-T:0),fn(){if(!L.length){const c=CA()?.tint?.(texOf(ui.build),"")?.c;if(c){g.globalAlpha=canBuild(x,y)?.8:.4;for(let j=0;j<bd;j++)for(let i=0;i<bw;i++)g.drawImage(c,((x+i)&1)*24,((y-j)&1)*24,24,24,Math.round((x+i)*T-q.cam.x),Math.round((y-j)*T-q.cam.y),24,24);g.globalAlpha=1;}}for(const n of L){const a=AT[n];if(!a)continue;g.globalAlpha=canBuild(x,y)?.72:.4;paint(q,n,col,x*T-a[4]-(b.tree&&a[6]>1?12:0),(y+1)*T-a[5]);}g.globalAlpha=1;}});}
      for(const f of fx){const k=t-f.t;if(f.k==="fall"){const a=f.a;E.push({z:f.y*T+T+2,fn(){const X=Math.round(f.x*T+f.w*12-q.cam.x),Y=Math.round((f.y+1)*T-6-q.cam.y),an=Math.min(1.5,Math.pow(k/.55,2.2)*1.5)*f.d;g.save();g.translate(X,Y);g.rotate(an);g.translate(-X,-Y);g.globalAlpha=k>.6?Math.max(0,1-(k-.6)/.3):1;q.spr(a,f.x*T-a[4]+f.dx,(f.y+1)*T-a[5]);g.restore();g.globalAlpha=1;}});}
        else if(f.k==="apr"){if(k<0){E.push({z:1e6,fn(){q.spr(AT[f.n],f.x-7,f.y-3);}});continue;}E.push({z:1e6,fn(){const h=f.ch-f.y,q1=Math.sqrt(2*h/420),a=AT[f.n];let x=f.x+f.vx*Math.min(k,q1+.42),y;if(k<q1)y=f.y+210*k*k;else{const z=k-q1;y=f.ch-(z<.28?Math.sin(z/.28*Math.PI)*11:z<.42?Math.sin((z-.28)/.14*Math.PI)*4:0);}const v=k-1.05;if(v>0){const u=Math.min(1,v/.32),p=q.P;x+=(p.px+12-x)*u*u;y+=(p.py+4-y)*u*u-Math.sin(u*Math.PI)*14;if(u>=1)return;}else if(k>=q1)q.shadow(x,f.ch+1,4);q.spr(a,x-(a[2]>>1),y-a[3]);}});}
        else if(f.k==="bola"){E.push({z:1e7,fn(){const u=Math.min(1,k/.7),x=f.x0+(f.x1-f.x0)*u,y=f.y0+(f.y1-f.y0)*u-Math.sin(u*Math.PI)*f.h;q.px(x-4,y-4,9,9,"#1d1f29");q.px(x-3,y-3,7,7,f.c);q.px(x-2,y-2,2,2,"#ffffff");}});}
        else if(f.k==="drop"){E.push({z:1e7,fn(){const u=Math.min(1,k/1.1),x=f.x*T+12+f.o*18*Math.min(1,k*3),y=f.y*T-Math.sin(Math.min(1,k*2.4)*Math.PI)*16-(k>.6?(k-.6)*26:0)-6;g.globalAlpha=u>.8?(1-u)*5:1;if(f.img){if(f.img.complete&&f.img.naturalWidth)g.drawImage(f.img,Math.round(x-13-q.cam.x),Math.round(y-13-q.cam.y),26,26);}else q.spr(AT["ic_"+f.ic],x-13,y-13);g.font="800 11px system-ui";g.textAlign="left";const X=Math.round(x+9-q.cam.x),Y=Math.round(y+8-q.cam.y);g.lineWidth=3;g.strokeStyle="#181a24";g.strokeText("+"+f.n,X,Y);g.fillStyle="#fff";g.fillText("+"+f.n,X,Y);g.globalAlpha=1;}});}}
      const tt=t;fx=fx.filter(f=>tt-f.t<(f.k==="fall"?.9:f.k==="apr"?1.5:f.k==="bola"?.75:1.1));clock=t;
    }};
  let clock=0;const ROWS=()=>ROW;
  /* frutos maduros: soltam da copa, quicam no chão e vêm para a Mochila */
  function caiApr(x,y,c){const e=(ROW[y]||[]).find(e=>e.apr&&(e.x===x||e.x===x-1)),F=e?.a?.[8]?.fr;if(!F||lite())return;const X=e.x*T-e.a[4],Y=(e.y+1)*T-e.a[5];F.forEach(([a,b],i)=>fx.push({k:"apr",n:"aprf_"+c,x:X+a,y:Y+b,ch:(e.y+1)*T+4+(i*5)%9,vx:((i*37)%11-5)*2.2,t:clock+.08+i*.07}));for(let i=0;i<4;i++)setTimeout(()=>{if(on)noise("dirt");},420+i*110);setTimeout(()=>{if(on)sfx("coin");},1250);}
  const dust=(x,y,cols,n=9,up=60)=>{if(lite())return;for(let i=0;i<n;i++)W().at(x*T+12+(Math.random()-.5)*16,y*T+14,{vx:(Math.random()-.5)*70,vy:-20-Math.random()*up,g:170,l:0,life:.4+Math.random()*.3,c:pick(cols),s:1+i%3});};
  const DUST={wood:["#d9a468","#946038","#f4d8a4"],stone:["#c8c2ba","#847e80","#ffffff"],leaf:["#c4dc6c","#66883a","#8ed058"],dirt:["#9c6a46","#66402c","#b8845a"],water:["#bfeaff","#5fb4ea","#ffffff"]};
  const pop=(x,y,ic,n,o=0,img=null)=>fx.push({k:"drop",x,y,ic,n,o,img,t:clock});

  /* ---------- ferramentas ---------- */
  const ui={tool:"mao",seed:"",build:"cerca",bcat:"chao",water:20,modal:"",at:null,rot:{},size:0,sz:{},cols:{},br:{m:"livre",n:1}};
  const wmax=()=>PR("regador")?90:S.cells["o:poco"]?45:20;
  /* os 9 quadrados em volta (os de Prestígio trabalham em 3 × 3) */
  const nine=(x,y,on)=>{const o=[[x,y]];if(on)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(i||j)o.push([x+i,y+j]);return o;};
  const front=()=>{const p=W().pos,d=BD.DIRS[p.face];return [p.x+d[0],p.y+d[1]];};
  const inMap=(m,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h;
  function canTill(x,y){const m=W().cur,k=y*m.w+x;if(!inMap(m,x,y)||m.solid[k]||m.keep[k]||m.warps.has(k)||m.stair[k]||cell(x,y)&&cell(x,y).t!=="x")return false;return isOut(m)?(m.mat[k]===6&&x>4&&y>4&&x<m.w-5&&y<m.h-5):inGlass()&&m.mat[k]===3;}
  /* a peça que está na mão, já com giro, tamanho e cor */
  const texOf=k=>k==="o_pool"?"pt_o_agua0":"pt_"+k+(PS.TIPO[k]?.fr?"0":""),zOf=k=>BUILD[k]?.cov?ui.size:BUILD[k]?.sz?ui.sz[k]||1:0;
  const neu=()=>{const k=ui.build,b=BUILD[k],v={t:b.path?"p":"o",o:k};if(b.sz)v.z=zOf(k);if(b.cov&&ui.size)v.z=ui.size;if(b.r&&ui.rot[k])v.r=ui.rot[k];if(b.col&&hexOf(ui.cols[k])&&ui.cols[k]!==b.col)v.c=ui.cols[k];return v;};
  /* onde ela vai: no quadrado apontado, ou na frente do treinador sem cair em cima dele */
  function goal(){const [w,d]=dimOf(neu()),cx=Math.floor((w-1)/2),cy=Math.floor((d-1)/2);if(ui.at)return [ui.at[0]-cx,ui.at[1]+cy];const [x,y]=front(),f=W().pos.face;return f==="left"?[x-w+1,y+cy]:f==="right"?[x,y+cy]:f==="up"?[x-cx,y]:[x-cx,y+d-1];}
  const naQuadra=(m,a,c)=>{const q=m.quadra;return !!q&&a>=q.x&&a<q.x+q.w&&c>=q.y&&c<q.y+q.h;};
  const lugar=(m,a,c)=>{const k=c*m.w+a;return inMap(m,a,c)&&!naQuadra(m,a,c)&&a>=5&&c>=5&&a<=m.w-6&&c<=m.h-5&&[3,4,5,6].includes(m.mat[k])&&!(baseSolid&&baseMap===m&&baseSolid[k])&&!m.warps.has(k)&&!m.acts.has(k)&&!m.stair[k]&&![1,2].some(q=>m.warps.get((c-q)*m.w+a)?.door);};
  const coberto=(a,c)=>COV.find(q=>a>=q.x&&a<q.x+q.w&&c<=q.y&&c>q.y-q.d);
  /* caminho entra em chão livre, por cima de outro caminho e por baixo das peças */
  function canPath(x,y,k){const m=W().cur;if(!isOut(m)||!lugar(m,x,y))return false;const o=OCC.get(y*m.w+x);if(o&&!o.obj)return false;const v=cell(x,y);if(v&&!/^[xpo]$/.test(v.t))return false;return pathOf(v)!==k;}
  function canBuild(x,y){const m=W().cur,b=BUILD[ui.build];if(!b||!isOut(m))return false;if(b.path)return canPath(x,y,ui.build);
    const [w,d]=dimOf(neu()),P=b.cov?new Set(J.posts(x,y,w,d).map(q=>q.join())):null,gente=[...W().peers.filter(o=>o.map===m.id),W().pos];
    for(let j=0;j<d;j++)for(let i=0;i<w;i++){const a=x+i,c=y-j;if(!lugar(m,a,c))return false;const k=c*m.w+a,v=cell(a,c),o=OCC.get(k),pe=!P||P.has(a+","+c);
      if(pe){if(b.nagua?!POOL.has(k)||m.solid[k]||(o&&!BUILD[o.obj?.o]?.nada):POOL.has(k))return false;if(m.solid[k]||(o&&!b.nagua)||(v&&!/^[xp]$/.test(v.t))||(!b.flat&&gente.some(q=>q.x===a&&q.y===c)))return false;}
      else if(o&&(!o.obj||o.cov))return false;else if(v&&!/^[xpo]$/.test(v.t))return false;
      if(P&&coberto(a,c))return false;}return true;}
  function removable(x,y){const o=OCC.get(y*W().cur.w+x);if(o?.obj)return [o.x,o.y,o.obj];const v=cell(x,y);if(v&&(["q","p"].includes(v.t)||v.t==="c"&&mestre()))return [x,y,v];if(o?.kind==="muda")return [o.x,o.y,cell(o.x,o.y)];return null;}
  /* ---------- pincel: arrastar no mapa pinta caminho e cerca ---------- */
  let stroke=null;
  const pintavel=()=>{const b=BUILD[ui.build];return ui.tool==="martelo"&&(b?.path||b?.f||ui.build==="cerca")&&isOut(W().cur);},LONGE=11;
  function strokeCells(){if(!stroke)return [];const b=BUILD[ui.build],n=b.path||ui.br.m==="apagar"?ui.br.n:1;return stroke.c||(stroke.c=(ui.br.m==="area"?J.area(stroke.a,stroke.b,!b.path):J.fat(ui.br.m==="reta"?J.line(stroke.a,Math.abs(stroke.a[0]-stroke.b[0])>=Math.abs(stroke.a[1]-stroke.b[1])?[stroke.b[0],stroke.a[1]]:[stroke.a[0],stroke.b[1]]):stroke.L,n)).slice(0,260));}
  const strokeOk=(x,y)=>canBuild(x,y);
  function strokeEnd(){
    const L=strokeCells(),er=ui.br.m==="apagar",k=ui.build,b=BUILD[k];stroke=null;let C={},I={},n=0,tot=0,falta="";const left_={...S.store},J_=[];
    const soma=(c,sg)=>{for(const q in c){I[q]=(I[q]||0)+c[q]*sg;left_[q]=(left_[q]||0)+c[q]*sg;}},vai=()=>{if(!n)return;const i=Object.fromEntries(Object.entries(I).filter(q=>q[1]));J_.push(change(C,Object.keys(i).length?i:null));C={};I={};n=0;};
    for(const [x,y] of L){const v=cell(x,y),kk=key(x,y),old=pathOf(v);
      if(er){if(v?.t==="o"&&(BUILD[v.o]?.f||v.o==="cerca")){C[kk]=v.u?{t:"p",o:v.u}:bare();soma(costOf(v),1);}else if(old){if(v.t==="p")C[kk]=bare();else{const q={...v};delete q.u;C[kk]=q;}soma(BUILD[old].c,1);}else continue;}
      else{if(!strokeOk(x,y))continue;const f=Object.keys(b.c).find(q=>(left_[q]||0)<b.c[q]);if(f){falta=f;break;}soma(b.c,-1);if(b.path){if(old)soma(BUILD[old].c,1);C[kk]=v?.t==="o"?{...v,u:k}:{t:"p",o:k};}else C[kk]={t:"o",o:k,...(old?{u:old}:{})};}
      n++;tot++;if(tot%3===1)dust(x,y,DUST[b.c.pedra?"stone":"dirt"],4);if(n>=14)vai();}
    vai();if(falta)toast(`Acabou ${MN[falta].toLowerCase()}: coube só uma parte.`);if(!tot)return;noise(b.c.pedra?"stone":b.f?"wood":"dirt");if(!W().moving)W().swing(er?"pa":"martelo");Promise.all(J_).then(hud);
  }
  const perto=(x,y)=>{const p=W().pos;return Math.max(Math.abs(p.x-x),Math.abs(p.y-y))<=LONGE;};
  function pointOut(n,X,Y,e){
    const x=Math.floor(X/T),y=Math.floor(Y/T);if(ui.tool!=="martelo"||!ui.build||!isOut(W().cur)||ui.modal||W().talking){stroke=null;ui.at=null;return;}
    if(pintavel()){ui.at=e.pointerType==="mouse"&&!stroke&&perto(x,y)?[x,y]:null;
      if(n==="down"&&e.button===0&&perto(x,y)){stroke={a:[x,y],b:[x,y],L:[[x,y]],id:e.pointerId};ui.tap=1;try{e.target.setPointerCapture(e.pointerId);}catch(err){}}
      else if(n==="move"&&stroke&&stroke.id===e.pointerId&&perto(x,y)){if(x!==stroke.b[0]||y!==stroke.b[1]){stroke.L=[...stroke.L,...J.line(stroke.b,[x,y]).slice(1)];stroke.b=[x,y];stroke.c=null;}}
      else if(n==="up"&&stroke&&stroke.id===e.pointerId)strokeEnd();else if(n==="cancel")stroke=null;W().redraw();return;}
    if(n==="move"&&e.pointerType==="mouse"){ui.at=perto(x,y)?[x,y]:null;W().redraw();}
    else if(n==="down"&&e.button===0&&perto(x,y)){ui.tap=1;ui.ds=[x,y];}
    else if(n==="up"&&ui.ds){const [a,c]=ui.ds;ui.ds=null;if(a!==x||c!==y)return;if(e.pointerType==="mouse"||(ui.at&&ui.at[0]===x&&ui.at[1]===y)){ui.at=[x,y];const g=goal();if(canBuild(...g))build(...g);else if(pintar(x,y));else sfx("error");if(e.pointerType!=="mouse")ui.at=null;}else{ui.at=[x,y];if(!mem("toque")){mem("toque","1");toast("Toque de novo no mesmo lugar para construir.");}}W().redraw();}
  }
  /* martelo numa peça pronta: passa a cor escolhida, sem custo */
  const pintaOnde=(x,y)=>{const o=OCC.get(y*W().cur.w+x),v=o?.obj,b=BUILD[v?.o];if(!b?.col||!BUILD[ui.build]?.col)return null;const c=hexOf(ui.cols[ui.build])||BUILD[ui.build].col;return (hexOf(v.c)||b.col)===c?null:[o,v,c];};
  function pintar(x,y){const q=pintaOnde(x,y);if(!q)return false;const [o,v,c]=q;sfx("select");dust(x,y,[c,"#ffffff"],8);change({[key(o.x,o.y)]:{...v,c}}).then(hud);return true;}
  /* o que o botão A faz neste quadrado */
  function probe(x,y){
    const m=W().cur;if(!inMap(m,x,y))return null;const k=y*m.w+x,o=OCC.get(k),v=cell(x,y);
    if(ui.tool==="martelo")return canBuild(...goal())?"build":pintaOnde(x,y)?"pinta":null;
    if(ui.tool==="pa"&&removable(x,y))return "remove";if(ui.tool==="pa"&&m.dig&&nodeUsed("s"+m.nodes.findIndex(q=>q.k==="garrafa"))&&!nodeUsed("tesouro")&&digSpot(m).join()===x+","+y)return "dig";
    if(o&&!o.obj&&o.kind!=="muda")return "hit";
    if(v?.t==="c"){if(grown(v,x,y)>=durOf(v))return "harvest";return ui.tool==="pa"||wetNow(v,x,y)?null:"water";}
    if(v?.t==="q"){if(ui.tool==="mao")return null;if(ui.tool==="regador")return wetNow(v,x,y)?null:"water";return "plant";}
    if(m.wet?.[k]&&ui.tool==="regador"&&ui.water<wmax())return "fill";
    if((ui.tool==="enxada"||ui.tool==="sementes")&&canTill(x,y))return "till";
    return null;
  }
  const HINT={hit:o=>({machado:"Cortar",picareta:"Quebrar",foice:"Roçar",mao:"Colher"})[HIT[o?.kind]?.[0]]||"Limpar",harvest:"Colher",water:"Regar",plant:"Plantar",till:"Arar",fill:"Encher o regador",build:"Construir",pinta:"Pintar",remove:"Tirar",dig:"Cavar"};
  const ACTN={correio:"Correio",mural:"Mural",poco:"Encher o regador",canteiro:"Canteiro",pomar:"Árvore",apricorn:"Árvore",forja:"Forja",celeiro:"Celeiro",obra:"Obra",terreno:"Terreno",espantalho:"Olhar",spring:"Beber",posto:"Ver o posto",cesto:"Cesto",prest:"Ver a obra",moinho:"Moinho",feira:"Feira",matriz:"Matrix",ancia:"Tocar",termas:"Entrar",fadas:"Olhar",lapida:"Lapidar",farol:"Farol",lote:"Ver o lote",creche:"Creche",ninho:"Ninho",brincar:"Brincar",coleta:"Usar",estatua:"Tocar",quadra:"Quadra"};
  function hit(o){
    const [tool,max0,drop,snd,luck]=HIT[o.kind]||HIT.mato,m=W().cur,k=o.y*m.w+o.x,max=Math.max(1,S.cells["o:celeiro"]?Math.ceil(max0/2):max0);
    W().swing(tool,()=>{
      const h=hits.get(k)||{n:0,max};h.max=max;h.n+=PR("equip")&&/machado|picareta/.test(tool)?2:1;h.t=clock;hits.set(k,h);shake.set(k,clock);noise(snd);plateia(o.x,o.y,h.n>=max);const big=/^(tree|pine)$/.test(o.kind);dust(o.x+(o.w>1?.5:0),o.y,DUST[snd]);if(big)dust(o.x+.5,o.y-2,DUST.leaf,7,20);
      if(h.n<max)return;hits.delete(k);
      const i={},c={},kk=key(o.x,o.y);for(const q in drop)i[q]=R(...drop[q]);if(big&&Math.random()<.45)i.pinha=1;
      const planted_=!o.wild&&o.day==null;c[kk]=big&&o.wild?{t:"st"}:big&&planted_?{t:"st"}:o.day!=null?{t:"x",d:o.day}:o.wild?{t:"x"}:bare();
      if(big){fx.push({k:"fall",x:o.x,y:o.y,w:o.w||1,dx:o.dx-(o.cx&&o.a[6]>1?12:0),a:o.a,d:W().pos.x<=o.x?1:-1,t:clock});setTimeout(()=>noise("fall"),420);}
      const x=o.x,y=o.y;change(c,i).then(ok=>{if(!ok)return;tally(tool==="machado"?"madeira":tool==="picareta"?"pedra":"mato");let n=0;for(const q in i)pop(x,y,q,i[q],n++*1.9-.9);hud();
        const list=FIND[o.kind]||FIND[o.kind.replace(/\d/,"")]||(big?FIND.tree:null);if(o.kind==="mush")give(pick(["tiny-mushroom","tiny-mushroom","big-mushroom"]),1,x,y);else if(list&&Math.random()<luck)give(pick(list),1,x,y,1);});
    });
  }
  const itemImg=s=>{const i=new Image();i.src=A().itemSprite(s);return i;};
  function give(slug,n,x,y,rare){A().give(slug,n);if(rare)W().got(itemImg(slug),[`Você achou ${A().itemName(slug)}!`]);else{pop(x,y,"",n,.5,itemImg(slug));sfx("coin");}}
  function water(x,y){
    if(ui.water<1){setTool("regador");W().say("",["O regador está vazio. Encha no poço, no rio ou no lago."]);return;}
    W().swing("regador",()=>{noise("water");const p=W().pos,[dx,dy]=BD.DIRS[p.face],c={};const Q=PR("regador")?nine(x,y,1):Array.from({length:S.cells["o:poco"]?3:1},(_,i)=>[x+dx*i,y+dy*i]);for(const [i,[a,b]] of Q.entries()){if(ui.water<1)break;const v=cell(a,b);if(!isSoil(v)||(i&&wetNow(v,a,b)))continue;const mo=WET*(window.hhItensUso?.usaAdubo("agua")?.agua||1);c[key(a,b)]=v.t==="c"?{...v,g:Math.round(grown(v,a,b)),u:now(),w:now()+mo}:{t:"q",w:now()+mo};ui.water--;dust(a,b,DUST.water,6,20);}
      keepW();if(Object.keys(c).length){change(c);tally("regar",Object.keys(c).length);}hud();});
  }
  const keepW=()=>{try{localStorage.setItem("hh-sitio-agua",ui.water);}catch(e){}};
  function fill(){W().swing("regador",()=>{ui.water=wmax();keepW();noise("water");hud();W().emote("💧");});}
  function plant(x,y){
    const c=crop(ui.seed);if(!c||ui.tool!=="sementes"){setTool("sementes");ui.did="";return;}
    if(planted()>=cap()){W().say("",[`O campo já tem ${cap()} plantas. Colha algumas, ou reforme o chalé e o celeiro para caber mais.`]);return;}
    if(money()<c.cost){W().say("",[`Faltam sementes: ${c.name} custa ₽ ${c.cost}.`]);return;}
    W().swing("sementes",()=>{const v=cell(x,y);if(v?.t!=="q")return;noise("dirt");trainer().money=money()-c.cost;hud();change({[key(x,y)]:{t:"c",c:ui.seed,g:Math.round(durOf({c:ui.seed})*(window.hhItensUso?.usaAdubo("comeca")?.comeca||0)),u:now(),w:v.w||0,b:A().myName().slice(0,18)}}).then(ok=>{if(!ok)trainer().money=money()+c.cost;else tally("plantar");save();hud();});});
  }
  /* ---------- achados do dia: cada treinador pega os seus ---------- */
  const mine_=()=>{const t=trainer(),d=today();if(t.sitioDia?.d!==d)t.sitioDia={d,no:[],n:{},ok:[]};return t.sitioDia;};
  const nodeUsed=id=>mine_().no.includes(id),nodeUse=id=>{mine_().no.push(id);try{saveState();}catch(e){}refresh();};
  const digSpot=m=>{const s=String(A()?.me?.()||"x");let q=0;for(const c of s)q=(q*31+c.charCodeAt(0))|0;return m.dig[Math.floor(h2(dayN(),q&4095,71)*m.dig.length)];};
  const okItem=k=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"||POKEAPI_ITEM_BY_SLUG.has(k);
  const NODE={pena:{t:"mao",L:["pretty-wing","sharp-beak","pretty-wing","silk-scarf","health-wing","swift-wing"],s:"leaf",v:"Colher"},mel:{t:"mao",st:["mel",2,3],s:"leaf",v:"Colher"},cogu:{t:"mao",L:["tiny-mushroom","tiny-mushroom","big-mushroom","tiny-mushroom","big-root","balm-mushroom"],s:"leaf",v:"Colher"},
    veio:{t:"picareta",h:3,L:["hard-stone","stardust","everstone","smooth-rock","iron-ball","star-piece","fire-stone","thunder-stone"],st:["pedra",4,8],cr:.45,s:"stone",v:"Minerar"},gema:{t:"picareta",h:4,L:["star-piece","nugget","moon-stone","sun-stone","dusk-stone","dawn-stone","shiny-stone","rare-bone","ice-stone"],st:["cristal",1,2],s:"stone",v:"Minerar"},
    sal:{t:"mao",st:["sal",2,4],s:"dirt",v:"Juntar sal"},coco:{t:"machado",h:2,st:["coco",1,2],s:"wood",v:"Derrubar coco"},concha:{t:"mao",L:["pearl","pearl","heart-scale","shoal-shell","big-pearl","shell-bell","stardust"],s:"dirt",v:"Pegar"},garrafa:{t:"mao",s:"dirt",v:"Abrir"}};
  function useNode(m,i){
    const q=m.nodes[i],N=q&&NODE[q.k];if(!N||nodeUsed(q.id))return false;const k=q.y*m.w+q.x;
    W().swing(N.t,()=>{if(nodeUsed(q.id))return;noise(N.s);shake.set(k,clock);dust(q.x+(AT[q.n]?.[6]>1?.5:0),q.y,DUST[N.s]||DUST.dirt);if(N.h){const h=hits.get(k)||{n:0,max:N.h};h.n+=PR("equip")?2:1;h.t=clock;hits.set(k,h);if(h.n<N.h)return;hits.delete(k);}
      nodeUse(q.id);tally("achado");
      if(q.k==="garrafa"){sfx("page");W().say("",["Dentro da garrafa tem um mapa molhado: um X nesta praia!","Ache o X na areia e cave com a Pá."]);return;}
      const i={};if(N.st)i[N.st[0]]=R(N.st[1],N.st[2]);if(N.cr&&Math.random()<N.cr)i.cristal=1;if(Object.keys(i).length)change({},i).then(ok=>{if(!ok)return;let n=0;for(const s in i)pop(q.x,q.y,s,i[s],n++*1.9-.4);hud();});
      if(N.L&&(q.k!=="veio"||Math.random()<.55)){const L=N.L.filter(okItem);if(L.length)give(pick(L),1,q.x,q.y);}});return true;}
  function dig(x,y){W().swing("pa",()=>{noise("dirt");dust(x,y,DUST.dirt,14);if(nodeUsed("tesouro"))return;nodeUse("tesouro");const n=R(8,18)*50;trainer().money=money()+n;const L=[];for(let i=0;i<2;i++){const r=window.hhLoot?.roll({source:"chest",luck:.5,avoid:L.map(q=>q.slug),ok:okItem});if(r){L.push(r);A().give(r.slug,r.n);}}save();hud();
    W().got(L[0]?itemImg(L[0].slug):null,[`Um baú enterrado! Tinha ₽ ${n}${L.map(r=>`, ${A().itemName(r.slug)} ×${r.n}`).join("")}.`]);});}
  /* ---------- missões do dia ---------- */
  const MIS=[["madeira","Corte 5 galhos, troncos ou árvores",5,"ic_machado"],["pedra","Quebre 6 pedras",6,"ic_picareta"],["mato","Roce 8 matos",8,"ic_foice"],["regar","Regue 10 plantas",10,"ic_regador"],["plantar","Plante 5 sementes",5,"ic_sementes"],["colher","Colha 6 plantas",6,"ic_mao"],["achado","Pegue 5 achados nas áreas",5,"veio0"],["pescar","Pesque 3 vezes",3,"barco0"]];
  function missions(){const d=dayN(),D=mine_(),L=[];for(let i=0;L.length<3&&i<30;i++){const q=MIS[Math.floor(h2(d,i,91)*MIS.length)];if(!L.includes(q))L.push(q);}return L.map((q,i)=>({k:q[0],t:q[1],n:q[2],ic:q[3],have:Number(D.n[q[0]]||0),money:300+100*Math.floor(h2(d,i,92)*4),done:D.ok.includes(q[0])}));}
  function tally(k,n=1){const D=mine_(),was=Number(D.n[k]||0);D.n[k]=was+n;try{saveState();}catch(e){}const q=missions().find(z=>z.k===k&&!z.done);if(q&&was<q.n&&q.have>=q.n&&on)W().call(`Missão pronta: <b>${esc(q.t)}</b>`,"Receber",()=>missGet(missions().findIndex(z=>z.k===k)),12000);}
  function missGet(i){const q=missions()[i];if(!q||q.done||q.have<q.n)return;const D=mine_();D.ok.push(q.k);let n=q.money;const all=missions().every(z=>z.done);if(all)n+=500;trainer().money=money()+n;const r=all&&window.hhLoot?.roll({source:"chest",luck:.5,ok:okItem});if(r)A().give(r.slug,r.n);save();sfx("coin");toast(`+₽ ${n}${r?` e ${A().itemName(r.slug)} ×${r.n} por fazer as três`:""}.`);if(on)hud();}
  /* ---------- Feira do Vale: três encomendas por dia para a mesa ---------- */
  const WORTH={madeira:12,pedra:10,fibra:14,leite:60,ovo:60,mel:70,trigo:45,arroz:55,milho:75,farinha:110,oleo:230,sal:55,coco:90};
  function fair(){const d=dayN(),mo=PR("moinho"),P=["madeira","pedra","fibra","leite","ovo","mel","sal","coco",...(mo?["trigo","arroz","farinha"]:[]),...(mo>1?["milho","oleo"]:[])],o=[];for(let i=0,j=0;i<3&&j<40;j++){const k=P[Math.floor(h2(d,j,81)*P.length)];if(o.some(q=>q.k===k))continue;const bulk=/^(madeira|pedra|fibra)$/.test(k),n=bulk?20+10*Math.floor(h2(d,j,82)*4):4+Math.floor(h2(d,j,82)*7);o.push({i,k,n,pay:Math.round(WORTH[k]*n*1.6/10)*10,done:S.cells["fe:"+i]?.d===d,by:S.cells["fe:"+i]?.b||""});i++;}return o;}
  const nmOf=k=>MN[k]||WK.PN[k]||k;
  function fairModal(){modal("Feira do Vale",`<section class="st8-ord"><h4>Encomendas de hoje</h4>${fair().map(o=>`<div>${ico("ic_"+o.k,34)}<span><b>${o.n} × ${esc(nmOf(o.k))}</b><small>O celeiro tem ${S.store[o.k]||0}</small></span><em>→</em><b>₽ ${o.pay.toLocaleString("pt-BR")}</b>${o.done?`<small>Entregue por ${esc(o.by)}</small>`:`<button type="button" class="go" data-st="fair" data-v="${o.i}" ${(S.store[o.k]||0)<o.n?"disabled":""}>Vender</button>`}</div>`).join("")}</section>`,fairModal);}
  async function fairSell(i){const o=fair()[i];if(!o||o.done||(S.store[o.k]||0)<o.n)return;const ok=await change({["fe:"+i]:{t:"fe",d:dayN(),b:A().myName().slice(0,18)}},{[o.k]:-o.n});if(!ok)return;trainer().money=money()+o.pay;save();sfx("coin");toast(`Vendido! +₽ ${o.pay}.`);hud();if(ui.modal)fairModal();}
  /* ---------- lapidaria e cesto ---------- */
  const GEMS=["fire-stone","water-stone","thunder-stone","leaf-stone","ice-stone","moon-stone","sun-stone","shiny-stone","dusk-stone","dawn-stone"];
  function gemModal(){const have=S.store.cristal||0;modal("Lapidaria",`<section><p>5 cristais viram uma pedra de evolução. O celeiro tem <b>${have}</b>.</p><div class="st8-grid">${GEMS.filter(okItem).map(s=>`<button type="button" data-st="gem" data-v="${s}" ${have<5?"disabled":""}><img src="${esc(A().itemSprite(s))}" alt="" width="30" height="30"><span><b>${esc(A().itemName(s))}</b></span></button>`).join("")}</div></section>`,gemModal);}
  async function gem(s){if(!GEMS.includes(s)||!await change({},{cristal:-5}))return;A().give(s,1);closeModal();noise("stone");W().got(itemImg(s),[`${A().itemName(s)} saiu da lapidaria!`]);hud();}
  function basketModal(){const c=A();modal("Cesto de Apricorns",`<section><div class="st8-store apr">${c.APRS.map(a=>`<span><img src="${esc(c.itemSprite(c.aprSlug(a.k)))}" alt="" width="38" height="38"><b>${c.aprStore(a.k)}</b><small>com você: ${c.ownQ(c.aprSlug(a.k))}</small><button type="button" data-st="aprt" data-v="${a.k}" ${c.aprStore(a.k)?"":"disabled"}>Pegar</button></span>`).join("")}</div></section><button type="button" class="go" data-st="aprp" ${c.APRS.some(a=>c.ownQ(c.aprSlug(a.k)))?"":"disabled"}>Guardar todos os meus</button>`,basketModal);}
  /* uma vez por dia para cada treinador */
  const daily=(k,f,again)=>{if(nodeUsed(k)){W().say("",[again]);return;}f(()=>nodeUse(k));};
  const scare=()=>Object.values(S.cells).some(v=>v.o==="espantalho"),lateOf=(v,x,y)=>(grown(v,x,y)-durOf(v))/H;
  /* quem colhe e quem planta trabalham sozinhos: roda quando alguém abre o sítio ou o menu */
  const lotsLeft=()=>Object.entries(A()?.lots?.()||{}).filter(([i,o])=>WK.LOTES[o?.o]?.give&&S.cells["lc:"+i]?.d!==dayN());
  const cropKey=c=>WK.GRAINS[c]?WK.GRAINS[c].k:WK.fk(String(c).replace("-berry","")),keyCrop=k=>Object.keys(WK.GRAINS).find(g=>WK.GRAINS[g].k===k)||k.slice(1)+"-berry";
  async function autoWork(){
    if(!S.loaded||S.q.length||S.busy||autoWork.on||!A()?.state)return;const co=role("colher"),pl=role("plantar");if(!co&&!pl)return;autoWork.on=1;
    let again=false;
    try{const pk=perks(),got={},J=[],m=menuMap(),sem=A().state.sem||"";let n=0,sown=0;const old=CM;
      if(co)for(const [i,o] of lotsLeft())J.push(change({["lc:"+i]:{t:"lc",d:dayN(),b:co.name.slice(0,18)}},{...WK.LOTES[o.o].give},1).then(ok=>{if(ok)got[o.o]=1;}));
      for(const k of Object.keys(S.cells)){if(J.length>=40){again=true;break;}const v=S.cells[k],[x,y]=k.slice(2).split(",").map(Number);if(k[1]!==":"||!(k[0]==="e"||LK.includes(k[0])||OUTM[k[0]]))continue;CM=mapOf(k);
        try{if(v.t==="c"&&co&&(String(v.c).endsWith("-berry")||WK.GRAINS[v.c])){const c=crop(v.c),d=durOf(v),g=grown(v,x,y);if(!c||g<d)continue;const f=c.store||WK.fk(v.c.replace("-berry",""));let q=0,use_="",nv={t:"q",w:v.w||0};
            if(pl){const cy=Math.min(8,Math.floor(g/d));q=cy*(pk.banana?2:1);nv={t:"c",c:v.c,g:Math.round(Math.min(d*.98,g-cy*d)),u:now(),w:v.w||0,b:pl.name.slice(0,18)};if(sem&&sem!==f&&S.store[sem]>0){nv={t:"c",c:keyCrop(sem),g:0,u:now(),w:v.w||0,b:pl.name.slice(0,18)};use_=sem;}}else q=WK.yieldOf(c.y,{banana:pk.banana,guard:pk.guard}).n;
            J.push(change({[k]:nv},{[f]:q,...(use_?{[use_]:-1}:{})},1).then(ok=>{if(ok){n+=q;got[f]=1;}}));}
          else if(v.t==="q"&&pl&&planted()+sown<cap()){const L=WK.fruits(S.store),f=sem&&S.store[sem]>0?sem:L[0]?.[0];if(!f)continue;sown++;J.push(change({[k]:{t:"c",c:keyCrop(f),g:0,u:now(),w:v.w||0,b:pl.name.slice(0,18)}},{[f]:-1},1));}
        }finally{CM=old;}}
      await Promise.all(J);if(n){const q=RS.find(z=>z.key===co.key);if(q){q.joy=clock;}toast(`${co.name} colheu ${n} ${n===1?"planta":"plantas"} para a Despensa.`);}
    }catch(e){console.error(e);again=false;}autoWork.on=0;if(again)setTimeout(autoWork,900);
  }
  /* antes de trocar quem rega, fecha a conta do que já cresceu */
  async function rebase(){const J=[];for(const k in S.cells){const v=S.cells[k];if(!OUTM[k[0]]||k[1]!==":"||v.t!=="c")continue;const [x,y]=k.slice(2).split(",").map(Number);CM=mapOf(k);let g;try{g=Math.round(grown(v,x,y));}finally{CM=null;}J.push(change({[k]:{...v,g,u:now()}},null,1));}await Promise.all(J);}
  /* guarda ou tira da Despensa; as contas passam pela mesa, então ninguém tira o que não tem */
  async function stock(i,eat){const K=Object.keys(i).filter(k=>i[k]);let ok=true;for(let n=0;n<K.length;n+=8){const o={};for(const k of K.slice(n,n+8))o[k]=i[k];if(!await change({},o,1))ok=false;else if(eat)for(const k in o)delete i[k];}return ok;}
  function harvest(x,y){W().swing("mao",()=>{for(const [a,b] of nine(x,y,PR("luvas"))){const v=cell(a,b);if(v?.t==="c"&&grown(v,a,b)>=durOf(v))harvest1(a,b,v);}});}
  function harvest1(x,y,v){
    const c=crop(v.c);(f=>f())(()=>{noise("leaf");dust(x,y,DUST.leaf,10,50);change({[key(x,y)]:{t:"q",w:v.w||0}}).then(ok=>{if(!ok)return;tally("colher");if(!c){sfx("coin");return;}const pk=perks(),{n,stolen}=WK.yieldOf(c.y,{late:lateOf(v,x,y),scare:scare(),banana:pk.banana,guard:pk.guard}),ad=window.hhItensUso?.usaAdubo("mais")||window.hhItensUso?.usaAdubo("outra"),nn=n+(ad?.mais||0);if(ad?.outra&&Math.random()<ad.outra){const L=["oran-berry","pecha-berry","cheri-berry","sitrus-berry","lum-berry","leppa-berry"].filter(q=>q!==v.c),q=L[Math.floor(Math.random()*L.length)];setTimeout(()=>give(q,1,x,y),400);}if(stolen)W().say("",["Algum bicho beliscou esta planta: sobrou só uma fruta. Um espantalho no campo espanta os ladrões."]);
      if(c.store){change({},{[c.store]:nn}).then(q=>{if(q)pop(x,y,c.store,nn);hud();});sfx("coin");return;}
      if(c.custom){try{window.hhTrainerInventory?.add({name:c.name,icon:c.icon||"🌱",category:"other",desc:c.desc||"Colhido no Sítio do Chalé.",price:Math.round(Number(c.cost||0)/2)},n);}catch(e){}save();pop(x,y,"sementes",n);sfx("coin");}else give(v.c,nn,x,y);});});
  }
  function till(x,y){W().swing("enxada",()=>{const c={};for(const [a,b] of nine(x,y,PR("equip")))if(canTill(a,b)){c[key(a,b)]={t:"q"};dust(a,b,DUST.dirt,6);}if(!Object.keys(c).length)return;noise("dirt");change(c);});}
  function pay(c){for(const k in c)if((S.store[k]||0)<c[k]){W().say("",[`Falta ${MN[k].toLowerCase()}: precisa de ${c[k]} e o celeiro tem ${S.store[k]||0}.`]);return null;}const i={};for(const k in c)i[k]=-c[k];return i;}
  function build(x,y,txt){
    const b=BUILD[ui.build],k=ui.build;if(!canBuild(x,y))return;const v=neu(),old=pathOf(cell(x,y)),i=pay(costOf(v));if(!i)return;
    if((k==="placa"||b.ler)&&txt==null){askText("O que escrever na placa?",60,s=>build(x,y,s||"…"));return;}
    if(b.path&&old)for(const q in BUILD[old].c)i[q]=(i[q]||0)+BUILD[old].c[q];const snd=b.c.pedra?"stone":b.path?"dirt":b.c.madeira?"wood":"leaf";
    W().swing("martelo",()=>{if(!canBuild(x,y))return;noise(snd);const [w]=dimOf(v);for(let q=0;q<w;q++)dust(x+q,y,DUST[snd]||DUST.dirt,7);const c=cell(x,y);
      change({[key(x,y)]:b.path?(c?.t==="o"?{...c,u:k}:v):k==="muda"||b.tree?{t:"m",a:now(),n:b.tree||pick(["tree0","tree1","tree2","tree3","pine0","pine2"]),...(old?{u:old}:{}),...(b.tree?{k}:{})}:{...v,...(old?{u:old}:{}),...(txt!=null?{x:txt.slice(0,60)}:{})}},Object.values(i).some(Boolean)?Object.fromEntries(Object.entries(i).filter(q=>q[1])):null).then(hud);});
  }
  /* quadrado limpo: sem isto, a pedra ou o tronco que existia ali antes voltaria. O dia evita mato novo hoje */
  const bare=()=>isOut(W().cur)?{t:"x",d:dayN()}:null;
  function remove(x,y){const r=removable(x,y);if(!r)return;const [a,b,v]=r,c=v.t==="m"?BUILD[v.k]?.c||{pinha:1}:v.t==="o"||v.t==="p"?costOf(v):{};W().swing(ui.tool==="martelo"?"martelo":"pa",()=>{if(cell(a,b)!==v)return;noise(v.t==="o"?"wood":"dirt");dust(x,y,DUST.dirt);change({[key(a,b)]:v.t==="o"&&v.u?{t:"p",o:v.u}:bare()},Object.keys(c).length?{...c}:null).then(ok=>{if(ok){let n=0;for(const q in c)pop(a,b,q,c[q],n++-.5);}hud();});});}
  /* ---------- Mestre: a Pá também demole plantação viva, num quadrado, em 3 × 3 ou no canteiro inteiro ---------- */
  const ehHorta=v=>v?.t==="c"||v?.t==="q",demoOn=()=>ui.tool==="pa"&&mestre()&&(isOut(W().cur)||inGlass());
  function demoAlvo(x,y){
    if(ui.dm===3)return nine(x,y,1).filter(q=>ehHorta(cell(...q)));if(ui.dm!==9)return ehHorta(cell(x,y))?[[x,y]]:[];
    if(!ehHorta(cell(x,y)))return [];const L=[[x,y]],vi=new Set([x+","+y]);
    for(let i=0;i<L.length&&L.length<500;i++)for(const q of nine(...L[i],1)){const k=q.join(),v=cell(...q);if(vi.has(k)||!(ehHorta(v)||v?.o==="aspersor"))continue;vi.add(k);L.push(q);}
    return L;
  }
  function demolir(L){
    W().swing("pa",()=>{let C={},I={},n=0;const J_=[],vai=()=>{if(n)J_.push(change(C,Object.keys(I).length?I:null));C={};I={};n=0;};noise("leaf");noise("dirt");
      L.forEach(([x,y],i)=>{const v=cell(x,y);if(!ehHorta(v)&&v?.o!=="aspersor")return;if(v.t==="o"){const c=costOf(v);for(const q in c)I[q]=(I[q]||0)+c[q];}C[key(x,y)]=v.t==="o"&&v.u?{t:"p",o:v.u}:bare();n++;if(i<60)dust(x,y,v.t==="c"?DUST.leaf:DUST.dirt,5);if(n>=14)vai();});
      vai();Promise.all(J_).then(hud);});
  }
  function demoPede(x,y){
    const L=demoAlvo(x,y);if(!L.length)return remove(x,y);if(ui.dm!==9)return demolir(L);
    const V=L.map(q=>cell(...q)),pl=V.filter(v=>v.t==="c"),as=V.filter(v=>v.t==="o").length,de=[...new Set(pl.map(v=>v.b).filter(Boolean))];
    ui.demo=L;modal("Demolir o canteiro",`<section class="st8-demo"><p>${[pl.length?`${pl.length} ${pl.length>1?"plantas":"planta"}`:`${V.length-as} quadrados de terra`,as?`${as} ${as>1?"aspersores":"aspersor"}`:""].filter(Boolean).join(" e ")}${de.length?`, de ${esc(de.slice(0,4).join(", "))}`:""}. Ninguém recebe a colheita${as?", e o material dos aspersores volta para o celeiro":""}.</p><div><button type="button" data-st="close">Deixar</button><button type="button" class="no" data-st="demo">Demolir tudo</button></div></section>`);root.querySelector(".st8-demo button")?.focus({preventScroll:true});
  }
  function info(o,x,y){
    if(o?.kind==="muda"){W().say("",["Uma muda crescendo. Vira árvore em uns dois dias."]);return true;}
    if(o?.obj)return mexer(o,x,y);
    const c=cell(x,y);if(c?.t==="c"){W().say("",[`${A().cropName(c.c)}${c.b?`, plantado por ${c.b}`:""}. Falta ${left(c,x,y)}.`]);return true;}return false;
  }
  const BD_livre=(x,y)=>{const m=W().cur,k=y*m.w+x;return inMap(m,x,y)&&!m.solid[k]&&!m.wet?.[k]&&!m.warps.has(k);};
  /* o que cada peça faz quando alguém aperta A nela */
  const LUZ=/^(lampiao|fogueira)$/,BRINCA={o_hoopost:["🏀","#f08a3a",14,-66,["Cesta!","Bateu no aro…","Quase!"]],o_goal:["⚽","#ffffff",36,-14,["Gol!","Na trave…","Passou raspando!"]],o_target:["🎯","#d9a468",15,-24,["Na mosca!","Boa!","Pegou na borda."]]};
  const verbo=v=>{const b=BUILD[v.o]||{};return b.nagua&&b.seat?"Boiar":b.seat?"Sentar":b.deita||b.bed||b.chao==="reto"?"Deitar":b.chao?"Sentar":b.luz||b.fire?(v.f?"Acender":"Apagar"):b.agua?(ui.water<wmax()?"Encher o regador":"Beber"):BRINCA[v.o]?({o_hoopost:"Arremessar",o_goal:"Chutar",o_target:"Atirar"})[v.o]:({placa:"Ler",o_signpost:"Ler",aspersor:"Olhar",espantalho:"Olhar",o_wishwell:"Jogar moeda",o_slide:"Escorregar",o_toboagua:"Descer",o_trampolim:"Saltar",o_climber:"Brincar",o_kite:"Empinar",o_snowman:"Olhar",o_sundial:"Ver as horas",o_birdhouse:"Espiar",o_mailboxes:"Abrir"})[v.o]||"";};
  function mexer(o,x,y){
    const v=o.obj,b=BUILD[v.o]||{},i=x-o.x,j=o.y-y,m=W().cur,livre=(a,c)=>!W().peers.some(q=>q.map===m.id&&q.x===a&&q.y===c);
    if(b.seat){const L=b.seat===1?Array.from({length:b.w||1},(_,q)=>[q,0,"down",4]):b.seat[v.r|0]||b.seat[0],q=[...L].sort((p,z)=>Math.abs(p[0]-i)+Math.abs(p[1]-j)-Math.abs(z[0]-i)-Math.abs(z[1]-j)).find(p=>livre(o.x+p[0],o.y-p[1]));if(!q){W().say("",["Não tem lugar livre."]);return true;}W().rest(o.x+q[0],o.y-q[1],q[2],"sit",q[3]);return true;}
    if(b.deita){W().rest(o.x,o.y,"left","cama",6);return true;}
    if(b.bed){if(v.r)W().rest(o.x,o.y,"left","cama",6);else W().rest(o.x,o.y,"down","reto",8);return true;}
    if(b.chao){W().rest(x,b.chao==="reto"?o.y:y,"down",b.chao,b.chao==="reto"?8:4);return true;}
    if(b.luz||b.fire){const q={...v};if(q.f)delete q.f;else q.f=1;sfx("select");change({[key(o.x,o.y)]:q},null,1);return true;}
    if(b.agua){if(ui.water<wmax()){ui.tool="regador";fill();}else{sfx("heal");W().emote("💧");}return true;}
    if(BRINCA[v.o]){const [em,c,dx,dy,T_]=BRINCA[v.o],p=W().pxy,ok=Math.random();W().swing("mao",()=>{fx.push({k:"bola",x0:p.x+12,y0:p.y,x1:o.x*T+dx+(ok<.5?0:(ok<.75?-9:9)),y1:(o.y+1)*T+dy,h:v.o==="o_goal"?4:v.o==="o_target"?6:34,c,t:clock});setTimeout(()=>{W().emote(ok<.5?em:"😅");toast(T_[ok<.5?0:ok<.75?1:2]);if(ok<.5)sfx("coin");},700);});return true;}
    const F={espantalho:()=>W().say("",["O espantalho está de olho no campo."]),aspersor:()=>W().say("",["Rega sozinho os quadrados em volta."]),o_slide:()=>{const X=q=>o.x*T+q-16,Y=q=>(o.y+1)*T+q-22,z=30;W().roteiro([{x:X(16),y:Y(-4),dur:.25,h:6,z,dir:"up"},{x:X(16),y:Y(-52),dur:.6,z,dir:"up"},{x:X(30),y:Y(-52),dur:.2,z,dir:"right",act:"floor"},{x:X(47),y:Y(2),dur:.42,ease:1,z,dir:"right",act:"floor",on:()=>sfx("throw")},{x:(o.x+2)*T,y:(o.y+1)*T,dur:.24,h:8,z,dir:"down"}].map((q,i)=>i===4&&!BD_livre(o.x+2,o.y+1)?{...q,x:W().pos.x*T,y:W().pos.y*T}:q),()=>W().emote("🥳"));},
      o_toboagua:()=>{const X=q=>o.x*T+q-16,Y=q=>(o.y+1)*T+q-22,z=60,at=[[3,0],[3,1],[2,1],[3,-1],[4,0]].map(([a,c])=>[o.x+a,o.y+c]),f=at.find(([a,c])=>POOL.has(c*m.w+a))||at.find(([a,c])=>BD_livre(a,c));if(!f){W().say("",["A saída está bloqueada."]);return;}W().roteiro([{x:X(16),y:Y(-4),dur:.25,h:6,z,dir:"up"},{x:X(16),y:Y(-78),dur:.9,z,dir:"up"},...[[30,-78,.2],[46,-70,.2],[63,-56,.2],[66,-42,.16],[54,-30,.16],[47,-18,.14],[54,-6,.14],[68,-1,.12]].map(([a,c,d],i)=>({x:X(a),y:Y(c),dur:d,z,dir:a<56&&c>-32&&c<-10?"left":"right",act:"floor",on:i?null:()=>{sfx("throw");noise("water");}})),{x:f[0]*T,y:f[1]*T,dur:.34,h:16,z,act:"salto",dir:"down"}],()=>{if(POOL.has(f[1]*m.w+f[0]))respinga(f[0]*T+12,f[1]*T+20,3);W().emote("🥳");});},
      o_trampolim:()=>{const f=[4,5,3].map(q=>[o.x,o.y-q]).find(([a,c])=>POOL.has(c*m.w+a)&&!m.solid[c*m.w+a]);if(!f){W().say("",["O trampolim precisa de uma piscina logo acima dele."]);return;}const Y=q=>(o.y+1)*T+q-22,z=40;W().roteiro([{x:o.x*T,y:Y(-14),dur:.28,h:10,z,dir:"up"},{x:o.x*T,y:Y(-50),dur:.45,z,dir:"up"},{x:o.x*T,y:Y(-50),dur:.22,h:7,z,dir:"up"},{x:o.x*T,y:Y(-50),dur:.26,h:12,z,dir:"up",act:"salto"},{x:f[0]*T,y:f[1]*T,dur:.72,h:44,z,act:"salto",gira:1,on:()=>sfx("throw")}],()=>{respinga(f[0]*T+12,f[1]*T+20,3);W().stand();W().gesto("merg");});},
      o_climber:()=>W().gesto("jump"),o_kite:()=>W().emote("🪁"),o_snowman:()=>W().emote("⛄"),o_birdhouse:()=>W().say("",[pick(["Tem um ninho lá dentro.","Um passarinho espia pela porta.","Está vazia agora."])]),o_mailboxes:()=>W().say("",["Vazia. O correio do Chalé chega na caixa perto da porta."]),
      o_sundial:()=>{const t=A().BRT();W().say("",[dayTk()==="night"?"Sem sol, sem hora.":`A sombra marca umas ${t.h} horas.`]);},
      o_wishwell:()=>{if(money()<10){W().say("",["Falta uma moeda de ₽ 10."]);return;}trainer().money=money()-10;save();sfx("coin");noise("water");hud();W().say("",[pick(["Plim! O pedido foi feito.","A moeda afunda girando.","Plim! Agora é só esperar."])],()=>W().emote("✨"));}}[v.o];
    if(v.o==="placa"||b.ler){W().say("Placa",[v.x||"…"],q=>{if(q==="e")askText("O que escrever na placa?",60,s=>{if(s)change({[key(o.x,o.y)]:{...v,x:s.slice(0,60)}});});},[["n","Fechar"],["e","Reescrever"]]);return true;}
    if(!F)return false;F();return true;
  }
  function use(m,x,y,a){
    if(a)return actOn(a,x,y);if(CID()?.pega(x,y))return true;const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y);if(r){pet(r);return true;}
    const k=probe(x,y),o=OCC.get(y*m.w+x);if(!k)return info(o,x,y);ui.did=k;
    ({hit:()=>hit(o),harvest:()=>harvest(x,y),water:()=>water(x,y),plant:()=>plant(x,y),till:()=>till(x,y),fill,build:()=>build(...goal()),pinta:()=>pintar(x,y),remove:()=>demoOn()&&ehHorta(cell(x,y))?demoPede(x,y):remove(x,y),dig:()=>dig(x,y)})[k]();return true;
  }

  /* ---------- lugares do sítio ---------- */
  const time=ms=>{const m=Math.ceil(ms/6e4);return m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`;};
  async function run(f){try{await f();}catch(e){toast(e.message||String(e));}refresh();hud();try{W().tell("home",{});}catch(e){}}
  function actOn(a,x,y){
    const c=A(),s=c.state,i=a.i;c.ui.rect=null;
    if(a.t==="poco"){if(ui.water>=wmax()){W().say("",["O regador já está cheio."]);return true;}ui.tool="regador";fill();return true;}
    if(a.t==="quadra")return cell(x,y)&&removable(x,y)&&ui.tool==="pa"?(demoOn()&&ehHorta(cell(x,y))?demoPede(x,y):remove(x,y),true):QD()?.usar()??false;
    if(a.t==="spring"){W().say("",["Uma nascente de água doce. Dá até para ver o fundo."],()=>W().emote("😄"));return true;}
    if(a.t==="espantalho"){W().say("",["O espantalho guarda a horta. Dizem que ele pisca quando ninguém está olhando…"]);return true;}
    if(a.t==="correio"){if(s.mail[c.myKey()]===c.BRT().day){W().say("",["A caixa está vazia. O carteiro passa de novo amanhã."]);return true;}
      run(async()=>{await c.openMail();const g=c.ui.mailGift;if(g)W().got(itemImg(g.slug),[`Carta para ${c.myKey()}! Dentro tinha ${c.itemName(g.slug)} ×${g.n}${g.money?` e ₽ ${g.money}`:""}.`]);});return true;}
    if(a.t==="mural"){muralModal();return true;}
    if(a.t==="posto"){const P=WK.POSTS[a.v],L=s.residents.filter(r=>r.trab?.k===a.v).map(r=>r.name);W().say(P.n,[L.length?`${L.join(" e ")} ${L.length>1?"cuidam":"cuida"} daqui.${s.residents.filter(r=>r.trab?.k===a.v).map(r=>{const q=c.nextOf(r);return q?` ${r.name} traz ${q.name} em ${time(Math.max(0,q.at-now()))}.`:"";}).join("")}`:`Ninguém trabalha aqui ainda. Este posto dá ${P.give}.`],v=>{if(v==="y")c.openOver("trabalho");},[["y","Escolher quem trabalha"],["n","Agora não"]]);return true;}
    if(a.t==="ark")return CID()?.act(a,x,y)??false;
    if(a.t==="no")return useNode(W().cur,a.i);
    if(a.t==="cesto"){basketModal();return true;}
    if(a.t==="feira"){fairModal();return true;}
    if(a.t==="lapida"){gemModal();return true;}
    if(a.t==="moinho"||a.t==="matriz"&&0){c.openOver("prestigio");return true;}
    if(a.t==="prest"){const P=WK.PREST[a.v],L=P.lv[0];W().say(P.n,[L.d],v=>{if(v==="y")c.openOver("prestigio");},[["y","Ver o Prestígio"],["n","Agora não"]]);return true;}
    if(a.t==="matriz"){const n=c.trees().filter(q=>q&&now()>=q.next).length;W().say("Matrix de Apricorn",[n?`${n} ${n===1?"árvore brilha":"árvores brilham"} com frutos.`:"A luz pulsa devagar. Nenhum fruto pronto ainda."],v=>{if(v==="y")run(()=>c.harvestMatrix());},n?[["y","Colher tudo"],["n","Agora não"]]:undefined);return true;}
    if(a.t==="farol"){W().say("",["A luz do Farol chama os peixes. Pesque no píer: à noite é ainda melhor."]);return true;}
    if(a.t==="ancia"){daily("ancia",ok=>W().say("Árvore Anciã",["O tronco é morno. Parece que ela está ouvindo."],()=>{ok();window.hhFood?.give("sorte",H);c.feed(2);W().emote("❤️");W().call("Sorte por 1h na exploração, e Felicidade +2 para o time");}),"As folhas balançam. Volte amanhã.");return true;}
    if(a.t==="estatua"){daily("estatua",ok=>{ok();window.hhFood?.give("sorte",2*H);window.hhFood?.give("ouro",2*H);sfx("level");W().emote("😄");W().say("Estátua Dourada",["A estátua brilhou! Sorte e Ouro por 2 horas na exploração."]);},"A mesa construiu isto junta. A bênção volta amanhã.");return true;}
    if(a.t==="termas"){daily("termas",ok=>W().say("Fonte Termal",["Entrar na água quente?"],v=>{if(v!=="y")return;ok();window.hhExplore?.restore?.({vida:1,team:true});c.feed(2);noise("water");sfx("heal");W().emote("😄");W().say("",["Ahhh… Sua Vida e o time da exploração estão novinhos. Felicidade +2."]);},[["y","Entrar"],["n","Agora não"]]),"Você já tomou banho hoje. A água fica boa de novo amanhã.");return true;}
    if(a.t==="fadas"){daily("fadas",ok=>W().say("Círculo das Fadas",["Três cogumelos acendem em volta da água. Qual você toca?"],v=>{if(!v)return;ok();const q=Math.random();dust(x,y,["#ffd0e8","#d4fff0","#fff6b8"],16,80);if(q<.34){const n=R(4,12)*50;trainer().money=money()+n;save();hud();sfx("coin");W().say("",[`Uma risadinha… e ₽ ${n} caem da folha!`]);}else if(q<.7){const r=window.hhLoot?.roll({source:"chest",luck:.4,ok:okItem});if(r){c.give(r.slug,r.n);W().got(itemImg(r.slug),[`As fadas deixaram ${c.itemName(r.slug)} ×${r.n}.`]);}}else{c.feed(4);sfx("heal");W().say("",["Uma luz dança em volta do seu time. Felicidade +4!"]);}},[["a","O vermelho"],["b","O azul"],["c","O roxo"]]),"O círculo está quieto. As fadas voltam amanhã.");return true;}
    if(a.t==="forja"){c.openOver("forja");return true;}
    if(a.t==="celeiro"){barnModal();return true;}
    if(a.t==="creche"){c.openOver("creche");return true;}
    if(a.t==="ninho"){const d=c.pens()[i],nm=k=>s.residents.find(r=>r.key===k)?.name;if(!d)return true;
      if(c.eggOk(i)){W().swing("mao",()=>run(async()=>{if(await c.takeEgg(i,1))W().got(ico("ic_ovo",40),["Um ovo quentinho! Ele choca enquanto você anda na Exploração."]);}));return true;}
      W().say("Ninho",[d.a&&d.b?d.ok?`${nm(d.a)} e ${nm(d.b)} estão cuidando do ninho. Ovo em ${time(c.eggAt(i)-now())}.`:`${nm(d.a)} e ${nm(d.b)} ficaram de costas um para o outro. ${d.why||""}`:"Um ninho de palha fofinha, esperando um casal."],v=>{if(v==="y")c.openOver("creche");},[["y","Abrir a Creche"],["n","Agora não"]]);return true;}
    if(a.t==="brincar"){daily("creche",ok=>{ok();c.feed(3);noise("leaf");dust(x,y,["#ffd23f","#e888a8","#7cd0a8"],14,60);sfx("heal");W().emote("😄");W().say("",["Bola, corrida e muita bagunça! Felicidade +3 para o seu time."]);},"Todo mundo cansou de brincar por hoje.");return true;}
    if(a.t==="lote"){lotAsk(i);return true;}
    if(a.t==="coleta"){lotGet(i,x,y);return true;}
    if(a.t==="obra"){obra(a.v);return true;}
    if(a.t==="terreno"){const B=c.BUILDS[a.v],L=B.levels;W().say("",[a.v==="toca"?`Aqui cabe a Casa dos Pokémon: ${L[1].desc}`:a.v==="academia"?`Aqui cabe a Academia: ${L[1].desc}`:a.v==="lab"?`Aqui cabe o Laboratório: ${L[1].desc} Nos próximos níveis: fósseis, clones e a troca de tipo.`:a.v==="farm"?"Aqui cabe uma estufa. Ela vem com a Horta no nível 4.":`Terreno da ${a.v==="forge"?"Forja":"fazenda de Apricorn"}: ${L[1].desc}`],v=>{if(v==="y")c.openOver("construir");},[["y","Ver melhorias"],["n","Agora não"]]);return true;}
    if(a.t==="canteiro"){if(i>=s.plots.length){W().say("",["Este canteiro ainda está coberto de mato. Uma reforma do chalé libera mais."]);return true;}
      const p=s.plots[i];if(!p){seedModal(v=>run(()=>c.plant(i,v)),1);return true;}
      if(now()>=p.end){W().swing("mao",()=>{noise("leaf");dust(x,y,DUST.leaf);});run(()=>c.harvest(i));return true;}
      if(now()-Number(p.wt||0)>4*H&&ui.water>0){W().swing("regador",()=>{noise("water");dust(x,y,DUST.water,6,20);ui.water--;keepW();hud();});run(()=>c.waterPlot(i));return true;}
      W().say("",[`${c.cropName(p.slug)}, plantado por ${p.byName||"alguém"}. Falta ${time(p.end-now())}.`]);return true;}
    if(a.t==="pomar"||a.t==="apricorn"){const ap=a.t==="apricorn",L=ap?c.trees():s.orchard,q=L[i];
      if(!q){treeModal(ap,v=>run(()=>ap?c.plantTree(i,v):c.plantOrchard(i,v)));return true;}
      if(now()>=q.next){shake.set(y*W().cur.w+(x-1),clock);shake.set(y*W().cur.w+x,clock);noise("leaf");dust(x,y-2,DUST.leaf,14,20);if(ap)caiApr(x,y,q.c);plateia(x,y,1);run(()=>ap?c.harvestTree(i):c.harvestOrchard(i));return true;}
      {const w=W().cur.w;shake.set(y*w+x-1,clock);shake.set(y*w+x,clock);noise("leaf");dust(x,y-2,ap&&(q.harvests||now()>=q.next)?[...DUST.leaf,(c.APRS.find(z=>z.k===q.c)||{}).c||"#fff"]:DUST.leaf,8,16);plateia(x,y,0);}
      W().say("",[`${ap?`Apricorn ${c.APRS.find(z=>z.k===q.c)?.n||""}`:`Árvore de ${c.itemName(q.slug)}`}, plantada por ${q.byName||"alguém"}. Frutos em ${time(q.next-now())}.`]);return true;}
    return false;
  }
  function lotModal(i){const c=A(),L=WK.LOTES;modal(`Lote ${i+1}`,`<section class="st8-ord st8-lots">${Object.entries(L).map(([k,q])=>{const no=q.need&&!c.state.build[q.need],ok=!no&&money()>=q.c&&can(q.m);return `<div>${ico(q.ic,44)}<span><b>${esc(q.n)} · ₽ ${q.c.toLocaleString("pt-BR")}</b><small>${no?"Precisa da Forja principal.":esc(q.d)}</small><small class="${can(q.m)?"":"no"}">${Object.entries(q.m).map(([m,n])=>`${n} ${MN[m].toLowerCase()} (tem ${S.store[m]||0})`).join(", ")}</small></span><button type="button" class="go" data-st="lote" data-v="${i}:${k}" ${ok?"":"disabled"}>Construir</button></div>`;}).join("")}</section>`,()=>lotModal(i));}
  function lotAsk(i){const o=A().lots()[i],L=WK.LOTES[o?.o];if(!L){lotModal(i);return;}const by=o.by?` Obra de ${o.by}.`:"";W().say(`Lote ${i+1}: ${L.n}`,[L.d+by],v=>{if(v==="d")run(()=>A().lotClear(i));},[["n","Fechar"],["d","Desmontar"]]);}
  /* apiário e curral: uma vez por dia para a mesa; praça: uma vez por dia para cada treinador */
  function lotGet(i,x,y){const o=A().lots()[i],L=WK.LOTES[o?.o];if(!L)return;if(o.o==="praca"){daily("fonte"+i,ok=>{ok();noise("water");dust(x,y,DUST.water,10,40);A().feed(2);W().emote("😄");W().say("Praça",["Plim! A moeda afundou. Felicidade +2 para o seu time."]);},"A moeda de hoje ainda brilha no fundo.");return;}
    const c=S.cells["lc:"+i];if(c?.d===dayN()){W().say(L.n,[`${c.b||"Alguém"} já recolheu hoje. Amanhã tem mais.`]);return;}
    W().swing("mao",()=>change({["lc:"+i]:{t:"lc",d:dayN(),b:A().myName().slice(0,18)}},{...L.give}).then(ok=>{if(!ok)return;sfx("coin");let n=0;for(const k in L.give)pop(x,y,k,L.give[k],n++-.5);W().say(L.n,[`${Object.entries(L.give).map(([k,q])=>`${WK.PN[k]} ×${q}`).join(" e ")} para a Despensa.`]);hud();}));}
  /* ---------- Lyra, Kleon e Adrien: moram na Casa da Vila e passeiam por perto ---------- */
  const VILA=[{id:"lyra",n:"Lyra",z:"z-vlyra",say:["Fica à vontade. Só não mexe no meu violão.","A mesa anda caprichando neste sítio, hein?","Se cansar da estrada, tem sofá aqui."]},{id:"kleon",n:"Kleon",z:"z-vkleon",say:["As plantas daqui estão mais bonitas a cada dia.","Já deu água para a horta hoje?","O Haruto deu choque na minha samambaia. Sem querer, ele jura."]},{id:"adrien",n:"Adrien",z:"z-vadrien",say:["Eu estava lendo sobre os ventos de Helikon.","Aquela Rua dos Lotes vai longe, pode anotar.","Silêncio bom, o desta casa."]},{id:"haruto",n:"Haruto",z:"z-vharuto",say:["Sabia que dá para ver Helikon inteira lá de cima? Um dia eu te levo.","Não encosta na bobina! …Tá, pode encostar. Mas é por sua conta.","Falta pouco para o meu foguete sair do papel. Uns dois anos, acho.","Um raio tem cinco vezes o calor da superfície do Sol. Legal, né?"]}];
  /* se o Mestre está jogando com um deles, ele não aparece em dobro */
  const bs=id=>String(id||"").split(":")[0],asPlayer=id=>bs(HOOKS.look())===bs(id)||(W().peers||[]).some(o=>bs(o.look)===bs(id)&&o.map);
  function vilaPeople(m){if(m.id==="sitio-academia")return [{id:"carateca",nm:"Instrutor",x:13,y:6,face:"down",walk:0,say:[A().acad.all().length?"Postura firme! Eles estão indo bem.":"O tatame está vazio. Traga alguém para treinar!"],act:"academia"}];const labM=m.id==="sitio-lab";if(m.id!=="sitio"&&m.id!=="sitio-vila"&&!labM)return [];const nt=dayTk()==="night",sl=Math.floor(now()/(2*H)),L=[];if(labM)L.push({id:"cientista",nm:"Assistente",x:15,y:11,face:"down",walk:0,say:[A().lab.all().length?"As máquinas estão a todo vapor!":"Tudo ligado e calibrado. O que vamos fazer hoje?"],act:"lab"});
    VILA.forEach((q,i)=>{if(asPlayer(q.id))return;const r=h2(sl,i,55),at=nt||r<.3?q.z:q.id==="haruto"&&A().lab.lv()&&r<.85?"z-lab":r<.65?"z-vsala":"fora";let p=null;if(labM!==(at==="z-lab"))return;
      if(m.id==="sitio"){if(at!=="fora")return;const S_=[];for(let y=28;y<35;y++)for(let x=62;x<71;x++)if(m.reach[y*m.w+x]&&!m.solid[y*m.w+x]&&!m.warps.has(y*m.w+x)&&!L.some(o=>o.x===x&&o.y===y))S_.push([x,y]);p=S_[Math.floor(h2(sl,i,56)*S_.length)];}
      else if(at!=="fora"){const S_=(CA()?.spots(at)||[]).filter(([x,y])=>!L.some(o=>o.x===x&&o.y===y));p=S_[Math.floor(h2(sl,i,57)*S_.length)];}
      if(p)L.push({id:"vila-"+q.id,skin:natal()?q.id+":natal":q.id,nm:q.n,x:p[0],y:p[1],face:"down",walk:nt?0:2,say:[q.say[Math.floor(h2(sl,i,58)*q.say.length)]]});});return L;}
  const vilaSync=()=>{for(const n of [...(W().people?.()||[])])if(n.skin&&asPlayer(n.skin))W().despawn(n);};
  function obra(k){const o=OBRAS[k];if(!o||S.cells["o:"+k])return;const have=Object.entries(o.c).every(([q,n])=>(S.store[q]||0)>=n),cost=Object.entries(o.c).map(([q,n])=>`${n} de ${MN[q].toLowerCase()} (tem ${S.store[q]||0})`).join(", ");
    W().say(o.n,[o.d,`Precisa de ${cost}.`],v=>{if(v!=="y")return;const i=pay(o.c);if(!i)return;busyFx(()=>finish(k,i));},have?[["y","Construir"],["n","Agora não"]]:undefined);}
  async function finish(k,i){const o=OBRAS[k];if(!await change({["o:"+k]:{t:"w",b:A().myName().slice(0,18)}},i))return false;sfx("level");if(on){W().call(`<b>${esc(o.n)}</b> ficou pronta!`);W().emote("😄");}else toast(`${o.n} ficou pronta!`);A().mutate(s=>{A().say(s,`${A().myName()} terminou uma obra: ${o.n}!`);}).catch(()=>{});return true;}
  const can=c=>Object.entries(c).every(([k,n])=>(S.store[k]||0)>=n);
  async function buildObra(k){const o=OBRAS[k];if(!o||S.cells["o:"+k]||!can(o.c))return false;const i={};for(const q in o.c)i[q]=-o.c[q];return finish(k,i);}
  function busyFx(f){f();for(let i=0;i<5;i++)setTimeout(()=>noise(i%2?"wood":"stone"),i*140);}

  /* ---------- moradores: os Pokémon que moram no chalé passeiam e ajudam ---------- */
  function syncRes(){
    const s=A()?.state;if(!s)return;const AK=A().acad?.all?.()||[],live=[...s.residents.filter(r=>!r.job),...[...AK,...(A().lab?.mons?.()||[])].filter((q,i,L)=>!s.residents.some(r=>r.key===q.key)&&L.findIndex(z=>z.key===q.key)===i).map(q=>({...q,owner:q.by,ownerName:q.byName})),...(CID()?.rebanho()||[])],ids=new Set(live.map(r=>r.key));RS=RS.filter(q=>ids.has(q.key));
    live.forEach((r,i)=>{const h=homeOf(r,i);let q=RS.find(z=>z.key===r.key);if(q){q.r=r;if(q.seg||(q.map===h[0]&&q.at===h.join()))return;}
      if(!q){q={key:r.key,i,dir:"left",wait:Math.random()*3,job:20+Math.random()*30,im:null};const im=new Image();if(/^https?:/.test(r.img||""))im.crossOrigin="anonymous";im.onload=()=>{q.im=W().crop(im,38);};if(r.img)im.src=r.img;const id=window.hhBicho?.idDe(r.img)||0;q.shiny=!!r.shiny||/shiny/.test(r.img||"");q.ico=id;q.j=window.hhBicho?.jeito(id,r.types);q.tp=(r.types||[])[0]||"Normal";RS.push(q);}
      Object.assign(q,{r,at:h.join(),map:h[0],hx:h[1],hy:h[2],hr:h[3],tool:h[4]||"",box:h[5]||null,mv:null,rota:null,fimR:null,jogo:0,fa:"",x:h[1],y:h[2]});const m=W().map(h[0]),L=[];for(let y=h[2]-3;y<=h[2]+3;y++)for(let x=h[1]-4;x<=h[1]+4;x++)if(m&&x>0&&y>0&&x<m.w&&y<m.h&&m.reach[y*m.w+x]&&!m.solid[y*m.w+x]&&!m.warps.has(y*m.w+x)&&(!h[5]||x>=h[5][0]&&y>=h[5][1]&&x<=h[5][2]&&y<=h[5][3])&&!RS.some(z=>z!==q&&z.map===h[0]&&z.x===x&&z.y===y))L.push([x,y]);if(L.length)[q.x,q.y]=L[Math.floor(h2(i,h[1],41)*L.length)];q.px=q.x*T;q.py=q.y*T;});
  }
  /* onde cada morador fica: no posto, no campo, ou descansando dentro de casa */
  const POST={rancho:["sitio",16,55,3,"🥛"],pomar:["sitio",27,24,5,"🍎"],apiario:["sitio",38,26,3,"🍯"],mina:["sitio",29,19,3,"⛏️"],mata:["sitio",12,33,5,"🪵"],regar:["sitio",56,48,9,"💧"],colher:["sitio",56,48,9,"🧺"],plantar:["sitio",56,48,9,"🌱"],cozinha:["sitio-casa",7,6,3,"🍳"]};
  /* na Academia: quem vê TM senta na frente do telão, os outros ficam nos tatames */
  const MATS_=[[10,9],[13,10],[16,9],[19,10],[12,11],[18,11]];
  const LABS_=[[14,7],[17,7],[15,12],[8,8],[7,11],[12,12]];
  function homeOf(r,i){if(r.casa)return r.casa;const lm=A()?.lab?.mons?.()||[],li=lm.findIndex(q=>q.key===r.key);if(li>=0){const q=LABS_[li%6];return ["sitio-lab",q[0],q[1],2,"🔬"];}const ac=A()?.acad?.info?.(r.key);if(ac){const n=A().acad.all().filter(q=>(q.k==="tv")===(ac.k==="tv")).findIndex(q=>q.key===r.key);if(ac.k==="tv")return ["sitio-academia",3+n%3,8,1,"📺",[3,7,6,9]];const q=MATS_[n%6];return ["sitio-academia",q[0],q[1],2,ac.k==="abil"?"✨":"💪",[9,8,19,12]];}const pn=A()?.pens?.().findIndex(d=>d.a===r.key||d.b===r.key);if(pn>=0)return ["sitio",pn?40:37,53,2,A().pens()[pn].ok?"❤️":"",SM.CRB];const k=r.trab?.k;if(POST[k])return POST[k];const q=h2(i+3,Math.floor(now()/(3*H)),9),nt=dayTk()==="night",L=[...(A()?.state?.build?.toca?["sitio-toca"]:[]),...SM.LOTS.map((_,j)=>A()?.state?.lots?.[j]?.o==="toca"?"sitio-toca-"+j:"").filter(Boolean)];return q<(nt?.8:.35)?(L.length?[L[i%L.length],10,9,7]:["sitio-casa",8,21,5]):["sitio",50,36,16];}
  const leader=()=>{const me=window.hhParty?.id?.()||"";return !(W().peers||[]).some(o=>o.id<me);};
  /* ---------- moradores: o que cada um faz ---------- */
  const BI=()=>window.hhBicho,bemP=(a,b,n)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=n,meu=q=>q.r.owner===A()?.me?.(),emo=(q,k)=>{q.fe=k;q.fet=clock;};
  /* pose com começo, meio e fim. Dormir e sentar duram até "ate" */
  function faz(q,act,ate=0){q.fa=act;q.f0=clock;q.ate=ate?clock+ate:0;q.zzz=act==="dorme";}
  const livre=q=>!q.fa||(BI()?.DUR[q.fa]?clock-q.f0>=BI().DUR[q.fa]:q.ate&&clock>=q.ate);
  const solto=q=>!q.mv&&!q.rota?.length&&!q.jogo&&livre(q);
  const viraP=(q,x)=>{if(x!==q.x)q.dir=x>q.x?"right":"left";};
  const avisa=(q,a,e="",x="")=>{try{W().tell("bicho",{q:q.key||"",a,e,x});}catch(_){}};
  /* caminho até (x,y); bemP=1 para do lado */
  function caminho(m,q,x,y,lado=0,max=500){
    const w=m.w,k0=q.y*w+q.x,fim=(a,b)=>lado?Math.abs(a-x)+Math.abs(b-y)===1:a===x&&b===y;if(fim(q.x,q.y))return [];const de=new Map([[k0,-1]]),F=[k0];
    for(let i=0;i<F.length&&i<max;i++){const k=F[i],cx=k%w,cy=k/w|0;for(const d of ["left","right","up","down"]){const n=BD.canGo(m,cx,cy,d);if(!n||n.warp||n.hop)continue;const kk=n.y*w+n.x;if(de.has(kk)||m.warps.has(kk)||!dentro(q,n.x,n.y))continue;de.set(kk,k);if(fim(n.x,n.y)){const L=[];for(let c=kk;c!==k0;c=de.get(c))L.unshift({x:c%w,y:c/w|0});return L;}F.push(kk);}}
    return null;
  }
  const dentro=(q,x,y)=>q.seg||!q.box||(x>=q.box[0]&&y>=q.box[1]&&x<=q.box[2]&&y<=q.box[3]);
  function vai(m,q,x,y,{lado=0,v=.34,cb}={}){const L=caminho(m,q,x,y,lado);if(!L)return false;q.fa="";q.rota=L;q.vel=v;q.cb=cb||null;if(!L.length){q.cb=null;cb?.();}return true;}
  const ocup=(q,x,y)=>RS.some(z=>z!==q&&z.map===q.map&&z.x===x&&z.y===y)||(W().pos?.x===x&&W().pos?.y===y);
  /* serviço: o gesto de cada posto */
  const LIDA={regar:"truque",colher:"fareja",plantar:"cavuca",mina:"bate",mata:"bate",cozinha:"danca",rancho:"olha",pomar:"pulo",apiario:"fareja"};
  let BL=null,oiT=-99;/* a bola da brincadeira; quando foi o último cumprimento */
  function stepRes(dt,m){
    const P=W().pos,noite=dayTk()==="night",wk=skyNow();
    for(const q of RS){
      if(q.seg&&q.map!==m.id&&P){q.map=m.id;q.x=P.x;q.y=P.y;q.px=q.x*T;q.py=q.y*T;q.mv=null;q.rota=null;q.fa="";}
      if(q.map!==m.id)continue;
      if(q.mv){q.k+=dt/(q.vel||.34);const k=Math.min(1,q.k);q.px=(q.x+(q.mv.x-q.x)*k)*T;q.py=(q.y+(q.mv.y-q.y)*k)*T;if(k>=1){q.x=q.mv.x;q.y=q.mv.y;q.mv=null;}else continue;}
      if(q.rota?.length){const n=q.rota.shift();if(n.x!==q.x)q.dir=n.x>q.x?"right":"left";q.mv=n;q.k=0;if(!q.rota.length){const cb=q.cb;q.cb=null;q.rota=null;if(cb)q.fimR=cb;}continue;}
      if(q.fimR){const f=q.fimR;q.fimR=null;f();continue;}
      if(q.jogo)continue;
      if(!livre(q)){q.wait=Math.max(q.wait,.3);continue;}
      if(q.zzz){q.zzz=false;faz(q,"espreguica");continue;}q.fa="";
      if(q.seg&&P){const d=Math.abs(P.x-q.x)+Math.abs(P.y-q.y);if(d>1){const L=caminho(m,q,P.x,P.y,1,900);if(L){q.rota=L.slice(0,Math.max(1,Math.min(L.length,3)));q.vel=d>4?.13:d>2?.18:.26;}else if(d>12){q.x=P.x;q.y=P.y;q.px=q.x*T;q.py=q.y*T;}continue;}viraP(q,P.x);}
      // Pokémon de Água rega sozinho o que estiver seco por perto
      q.job-=dt;if(q.job<0&&m.id==="sitio"&&!role("regar")&&!q.r.trab){q.job=26+Math.random()*30;if((q.r.types||[]).includes("Water")&&leader()){let b=null,bd=12;for(const kk in S.cells){const v=S.cells[kk];if(v.t!=="c"||kk[0]!=="s")continue;const [x,y]=kk.slice(2).split(",").map(Number),d=Math.abs(x-q.x)+Math.abs(y-q.y);if(d<bd&&!wetNow(v,x,y)){b=[x,y,v];bd=d;}}if(b&&on){const [x,y,v]=b;viraP(q,x);faz(q,"truque");q.wat=clock+.6;q.wx=x;q.wy=y;emo(q,"gota");change({[key(x,y)]:{...v,g:Math.round(grown(v,x,y)),u:now(),w:now()+WET}});continue;}}}
      // viu o próprio treinador: vem correndo dar oi
      if(P&&meu(q)&&!q.r.trab&&!q.seg&&!q.box&&clock-(q.oi??-999)>150&&clock-oiT>9&&bemP(q,P,6)&&!W().moving&&!W().talking){q.oi=oiT=clock;emo(q,"excl");faz(q,"susto");q.fimR=()=>vai(m,q,P.x,P.y,{lado:1,v:.17,cb:()=>{const z=W().pos;if(z)viraP(q,z.x);faz(q,"feliz");emo(q,"amor");}});continue;}
      q.wait-=dt;if(q.wait>0)continue;q.wait=.3+Math.random()*2.4;
      if(ocio(q,m,P,noite,wk))continue;
      const home=!q.seg&&Math.abs(q.x-q.hx)+Math.abs(q.y-q.hy)>q.hr,D=["up","down","left","right"];if(q.seg)continue;
      // anda um trecho inteiro, não um passo de cada vez
      const d=home&&Math.random()<.8?(Math.abs(q.x-q.hx)>Math.abs(q.y-q.hy)?(q.x>q.hx?"left":"right"):(q.y>q.hy?"up":"down")):pick(D),n=1+Math.floor(Math.random()*4),L=[];let x=q.x,y=q.y,e=d;
      for(let i=0;i<n;i++){if(i&&Math.random()<.3)e=pick(D);const z=BD.canGo(m,x,y,e);if(!z||z.warp||z.hop||m.warps.has(z.y*m.w+z.x)||!dentro(q,z.x,z.y)||ocup(q,z.x,z.y))break;L.push({x:z.x,y:z.y});x=z.x;y=z.y;}
      if(L.length){q.rota=L;q.vel=.3+(q.i%4)*.04;}else if(d==="left"||d==="right")q.dir=d;
    }
    passaBola(dt,m);
  }
  /* parado, cada um arruma o que fazer: olha a volta, cochila, cheira flor, brinca com o vizinho */
  function ocio(q,m,P,noite,wk){
    const tr=q.r.trab?.k,z=Math.random(),tp=q.r.types||[],fora=isOut(m)||m.id==="sitio-arkadora";
    if(tr){if(z<.5){faz(q,LIDA[tr]||"olha");if(LIDA[tr]==="bate")setTimeout(()=>{if(on&&q.map===W().cur?.id)dust(q.x+(q.dir==="right"?.6:-.6),q.y,tr==="mina"?DUST.stone:DUST.wood,6,30);},420);else if(LIDA[tr]==="cavuca")dust(q.x,q.y,DUST.dirt,6,26);return true;}return false;}
    const ac=A()?.acad?.info?.(q.key);if(ac){if(ac.k==="tv")faz(q,z<.25?"olha":"senta",z<.25?0:5+z*6);else faz(q,z<.6?"bate":z<.8?"pulo":"espreguica");return true;}
    if(z<(noite?.42:.05)&&!q.seg){faz(q,"dorme",noite?25+Math.random()*50:12+Math.random()*16);return true;}
    if(fora&&wk==="rain"&&z<.3){if(tp.includes("Water")||tp.includes("Grass")){faz(q,"danca");emo(q,"nota");}else if(tp.includes("Fire")||tp.includes("Rock")||tp.includes("Ground")){faz(q,"sacode");emo(q,"suor");}else return false;return true;}
    // vizinho parado por perto: brincam juntos
    const v=z>.55&&RS.find(o=>o!==q&&o.map===q.map&&!o.r.trab&&(!o.box||o.r.cid)&&solto(o)&&bemP(o,q,3));
    if(v){const k=Math.random();if(k<.45){viraP(q,v.x);viraP(v,q.x);faz(q,"danca");faz(v,"danca");v.f0=clock+.0;emo(q,"nota");setTimeout(()=>emo(v,"nota"),500);v.wait=q.wait=1;return true;}
      if(k<.8&&!q.seg&&!v.seg){const L=[];for(let i=0;i<12&&!L.length;i++){const x=q.x+R(-6,6),y=q.y+R(-5,5),c=x>0&&y>0&&x<m.w&&y<m.h&&!m.solid[y*m.w+x]&&!m.warps.has(y*m.w+x)&&caminho(m,q,x,y);if(c&&c.length>4&&c.length<14)L.push(...c);}if(L.length){emo(v,"excl");faz(v,"susto");q.rota=L.slice();q.vel=.16;q.cb=()=>{faz(q,"feliz");emo(q,"nota");};const f=L[L.length-2];v.fimR=()=>{vai(m,v,f.x,f.y,{v:.17,cb:()=>{viraP(v,q.x);faz(v,"pulo");}});};return true;}}
      viraP(q,v.x);viraP(v,q.x);faz(q,"olha");setTimeout(()=>{if(solto(v))faz(v,"pulo");},900);return true;}
    if(fora)for(const [i,j] of [[1,0],[-1,0],[0,-1],[0,1]]){const o=OCC.get((q.y+j)*m.w+q.x+i)||(ROW[q.y+j]||[]).find(e=>e.apr&&(e.x===q.x+i||e.x===q.x+i-1));if(!o)continue;const n=o.obj?.o||o.n||"";if(z<.4&&/^(flor|girassol|o_lavender|arcoflor)/.test(n)){viraP(q,q.x+i);faz(q,"fareja");return true;}if(z<.5&&/^(fogueira|o_campfire)/.test(n)){viraP(q,q.x+i);faz(q,"senta",9+z*12);return true;}if(z<.3&&/^(tree|pine|apr_)/.test(n)){viraP(q,q.x+i);faz(q,"pulo");shake.set(o.y*m.w+o.x,clock);dust(o.x+.5,o.y-2,DUST.leaf,5,16);return true;}}
    if(z<.5){faz(q,z<.12?"olha":z<.2?"fareja":z<.27?"coca":z<.33?"espreguica":z<.38?"sacode":z<.44?"pulo":"senta",z>=.44?6+z*8:0);return true;}
    return false;
  }
  /* alguém bateu ferramenta por perto: quem está à toa vira para olhar e torce */
  function plateia(x,y,fim){for(const q of RS)if(q.map===W().cur?.id&&!q.r.trab&&solto(q)&&bemP(q,{x,y},5)&&Math.random()<(fim?.8:.3)){viraP(q,x);faz(q,fim?"feliz":"olha");if(fim)emo(q,"nota");}}

  /* ---------- brincar com um deles ---------- */
  const petD=()=>{const t=trainer(),d=today();return t.sitioPet=t.sitioPet?.d===d?t.sitioPet:{d,k:[]};};
  /* felicidade: uma vez por dia por brincadeira, só para o dono */
  function alegra(mon,k,n){const c=petD(),id=k?k+":"+mon:mon;if(c.k.includes(id))return "";const p=(state.pokemon||[]).find(z=>z.id===mon);if(!p)return "";c.k.push(id);try{window.hhLife?.addHappy(p,n);}catch(e){return "";}save();return ` Felicidade +${n}.`;}
  const nota=q=>[...(z=>z?[`Próxima entrega: ${z.name} em ${time(Math.max(0,z.at-now()))}.`]:[])(A().nextOf(A().state.residents.find(z=>z.key===q.key))),...(z=>z?[`${z.k==="tv"?"Assistindo ao TM de":"Treinando"} ${z.w}: aula ${z.n} de ${z.req}. Aprende em ${time(Math.max(0,z.end-now()))}.`]:[])(A().acad.info(q.key))];
  function carinho(q){CID()?.carinho(q);faz(q,"feliz");emo(q,"amor");q.wait=2.5;sfx("heal");avisa(q,"feliz","amor");}
  function pet(q){
    if(CID()?.pet(q))return;
    const P=W().pos,dorm=q.zzz&&!livre(q);q.rota=null;q.cb=null;q.wait=3;if(P)viraP(q,P.x);
    if(BL&&BL.q===q&&BL.fase==="pronta"){lanca(q);return;}
    if(dorm){faz(q,"acorda");q.zzz=false;emo(q,"duvida");}else{faz(q,"olha");}sfx("select");
    const lida=!!q.r.trab||!!q.box||W().cur.casa,n=q.r.name;
    W().say(n,[...nota(q),dorm?`${n} acordou agorinha.`:q.r.trab?`${n} parou o serviço um minutinho para te ver.`:q.seg?`${n} está passeando com você.`:`${n} olha para você.`],v=>{
      if(v==="c"){carinho(q);W().say(n,[pick([`${n} se encostou em você.`,`${n} fechou os olhos e sorriu.`,`${n} não quer que você pare.`])+(meu(q)?alegra(q.r.mon,"",1):"")]);}
      else if(v==="f")frutas(q,n,meu(q)?q.r.mon:"");
      else if(v==="b")lanca(q);
      else if(v==="t")truq(q,n);
      else if(v==="p"){q.seg=!q.seg;if(q.seg){for(const o of RS)if(o!==q&&o.seg){o.seg=0;o.map="";}faz(q,"feliz");emo(q,"nota");toast(`${n} vai passear com você.`);}else{q.at="";q.map="";syncRes();toast(`${n} voltou para o canto dele.`);}}
      else if(v==="n")q.wait=.4;
    },[["c","Carinho"],["f","Dar fruta"],...(lida?[]:[["b","Jogar bola"]]),["t","Ver um truque"],...(q.r.trab||q.box?[]:[["p",q.seg?"Pode ficar":"Passear comigo"]]),["n","Tchau"]]);
  }
  function truq(q,n){faz(q,"truque");sfx("coin");avisa(q,"truque");const k=BI()?.truque(q.tp)[0];if(k==="cava")setTimeout(()=>noise("dirt"),350);else if(k==="pedra")setTimeout(()=>noise("stone"),500);else if(q.tp==="Water")setTimeout(()=>noise("water"),500);else if(k==="folha")setTimeout(()=>noise("leaf"),400);setTimeout(()=>{if(on){emo(q,"estrela");W().emote("😄");}},1900);}
  /* o companheiro que anda atrás do treinador também brinca */
  function petSeg(F){const p=team().find(q=>Number(q.apiData?.pokemonId||0)>0)||team()[0];if(!p||!F)return 0;F.fa="olha";F.f0=clock;F.tp=p.type1||"Normal";sfx("select");const eu={get key(){return "";},set fa(v){F.fa=v;F.joy=0;},get fa(){return F.fa;},set f0(v){F.f0=v;},set fe(v){F.fe=v;},set fet(v){F.fet=v;},set ate(v){},set zzz(v){},set wait(v){},set lanche(v){F.lanche=v;},get tp(){return F.tp;}};
    W().say(p.name,[pick([`${p.name} está pronto para continuar.`,`${p.name} olha para você.`,`${p.name} gosta de andar por aqui.`])],v=>{if(v==="c"){carinho(eu);W().say(p.name,[`${p.name} se encostou em você.`+alegra(p.id,"",1)]);}else if(v==="f")frutas(eu,p.name,p.id);else if(v==="t")truq(eu,p.name);},[["c","Carinho"],["f","Dar fruta"],["t","Ver um truque"],["n","Vamos"]]);return 1;}
  /* fruta: o gosto vem da Nature, igual aos petiscos dos Concursos */
  function frutas(q,n,mon){
    const c=A(),CR=window.hhConcursoRegras,L=(CR?.frutas||c.CROPS.map(z=>z.slug)).filter(s=>c.ownQ(s)>0);if(!L.length){W().say("",["Você não tem nenhuma fruta na Mochila."]);return;}
    ui.cb=s=>{if(c.ownQ(s)<1)return;const p=(state.pokemon||[]).find(z=>z.id===mon),g=CR?.ganho(s),k=g&&Object.keys(g).sort((a,b)=>g[b]-g[a])[0],st=k&&CR.CAT[k].st,mais=p?.naturePlus&&p.naturePlus!==p.natureMinus?p.naturePlus:"",menos=mais?p.natureMinus:"",r=st&&st===mais?2:st&&st===menos?0:1;
      c.spendItem(s,1);save();hud();const im=itemImg(s);q.lanche={im,t:clock};faz(q,"come");avisa(q,"come","",s);noise("leaf");
      setTimeout(()=>{if(!on)return;if(r===0){faz(q,"recusa");emo(q,"suor");}else{faz(q,r===2?"danca":"feliz");emo(q,r===2?"amor":"nota");}sfx(r===2?"heal":"select");W().say(n,[(r===2?`${n} adorou a ${c.itemName(s)}!`:r===1?`${n} comeu a ${c.itemName(s)} todinha.`:`${n} fez careta. Não gosta muito de ${c.itemName(s)}.`)+(mon&&r?alegra(mon,"f",r):"")]);},2450);};
    modal("Dar uma fruta",`<div class="st8-grid">${L.map(s=>`<button type="button" data-st="seed" data-v="${esc(s)}"><img src="${esc(c.itemSprite(s))}" alt="" width="30" height="30"><span><b>${esc(c.itemName(s).replace(/ Berry$/,""))}</b><small>${c.ownQ(s)} na Mochila</small></span></button>`).join("")}</div>`);
  }
  /* bola: o treinador joga, ele corre, pega e traz de volta */
  function lanca(q){
    const m=W().cur,P=W().pos;if(!m||!P)return;let b=null;const F=W().pos.face,D=[F,...["left","right","down","up"].filter(d=>d!==F)];
    for(const d of D){let x=P.x,y=P.y,n=0;while(n<6){const z=BD.canGo(m,x,y,d);if(!z||z.warp||z.hop||m.warps.has(z.y*m.w+z.x))break;x=z.x;y=z.y;n++;}if(n>=2&&(!b||n>b.n+(b.d===F?2:0))&&caminho(m,q,x,y,0,900))b={x,y,n,d};}
    if(!b){W().say("",["Não tem espaço para jogar a bola aqui."]);return;}
    W().face(b.d);viraP(q,b.x);q.jogo=1;q.rota=null;faz(q,"pulo");emo(q,"excl");BL={q,m:m.id,x:b.x,y:b.y,x0:P.x,y0:P.y,t:clock+.3,fase:"mao",n:(BL?.q===q?BL.n:0)+1};
    W().swing("mao",()=>{if(!BL)return;BL.fase="voa";BL.t=clock;sfx("select");});
    setTimeout(()=>{if(on&&BL?.q===q&&BL.fase==="mao"){BL.fase="voa";BL.t=clock;}},700);
    setTimeout(()=>{if(!on||BL?.q!==q)return;q.jogo=0;if(!vai(m,q,b.x,b.y,{v:.14,cb:()=>{q.jogo=1;BL.fase="boca";faz(q,"pulo");noise("leaf");setTimeout(()=>{q.jogo=0;const z=W().pos;if(!on||BL?.q!==q||W().cur?.id!==m.id||!z){BL=null;return;}const volta=()=>{const e=W().pos;viraP(q,e.x);BL.fase="pronta";BL.t=clock;BL.x=q.x;BL.y=q.y;faz(q,"feliz");emo(q,"bola");q.wait=6;W().emote("😄");const g=meu(q)?alegra(q.r.mon,"b",1):"";if(BL.n===1)toast(`${q.r.name} trouxe a bola!${g} Fale com ele para jogar de novo.`);};if(!vai(m,q,z.x,z.y,{lado:1,v:.18,cb:volta}))volta();},650);}}))BL=null;},620);
  }
  function passaBola(dt,m){if(!BL)return;if(BL.m!==m.id||BL.q.map!==m.id||(BL.fase==="pronta"&&clock-BL.t>14)||clock-BL.t>40){BL.q.jogo=0;BL=null;}}
  function bolaXY(){const b=BL,q=b.q,L=b.x0*T+12,A_=b.y0*T-4;if(b.fase==="mao")return null;if(b.fase==="voa"){const k=clock-b.t,u=Math.min(1,k/.55),x1=b.x*T+12,y1=b.y*T+18;let x=L+(x1-L)*u,y=A_+(y1-A_)*u-Math.sin(u*Math.PI)*26;if(u>=1){const z=k-.55;y=y1-(z<.3?Math.sin(z/.3*Math.PI)*8:z<.5?Math.sin((z-.3)/.2*Math.PI)*3:0);}return [x,y,Math.floor(k*14)&3];}if(b.fase==="boca")return [q.px+12+(q.dir==="right"?1:-1)*(q.lg||30)*.42,q.py+T-1-(q.bo||14),0];return [q.px+12+(q.dir==="right"?13:-13),q.py+T-3,0];}
  function bolaPinta(q){const p=bolaXY();if(!p)return;const x=Math.round(p[0]),y=Math.round(p[1]),r=p[2];if(BL.fase==="voa")q.shadow(x,BL.y*T+21,4);q.px(x-3,y-4,7,9,"#1a1c28");q.px(x-4,y-3,9,7,"#1a1c28");q.px(x-3,y-3,7,7,"#f0b030");q.px(x-2,y-3,3,2,"#fff0a0");q.px(r&1?x-3:x-1,r&1?y-1:y-3,r&1?7:2,r&1?2:7,"#e85048");q.px(x+2,y+1,2,2,"#b06818");}

  /* ---------- pedido do dia ---------- */
  function order(){const d=dayN(),q=h2(d,5,21),pr=PRIZE[Math.floor(h2(d,6,22)*PRIZE.length)];if(q<.5){const C=A().CROPS.slice(0,6),c=C[Math.floor(h2(d,7,23)*C.length)];return {slug:c.slug,n:4+Math.floor(h2(d,8,24)*5),pr,d};}const k=["madeira","pedra","fibra"][Math.floor(h2(d,7,23)*3)];return {mat:k,n:15+5*Math.floor(h2(d,8,24)*5),pr,d};}
  const orderDone=()=>S.cells["o:pedido"]?.d===dayN();
  async function deliver(){const o=order(),c=A();if(orderDone())return;if(o.slug&&c.ownQ(o.slug)<o.n){toast(`Você tem ${c.ownQ(o.slug)} de ${o.n}.`);return;}if(o.mat&&!can({[o.mat]:o.n})){toast("O celeiro ainda não tem o bastante.");return;}const i=o.mat?{[o.mat]:-o.n}:null;
    if(on&&ui.modal)closeModal();const ok=await change({"o:pedido":{t:"pd",d:o.d,b:c.myName().slice(0,18)}},i);if(!ok)return;if(o.slug){c.spendItem(o.slug,o.n);save();}c.give(o.pr[0],o.pr[1]);const m_=`Pedido entregue! Em troca, você ganhou ${c.itemName(o.pr[0])} ×${o.pr[1]}.`;if(on&&!hidden())W().got(itemImg(o.pr[0]),[m_]);else{sfx("level");toast(m_);}hud();}

  /* ---------- pesca e surf ---------- */
  const team=()=>(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team");
  function surfer(){const p=team().find(p=>(p.moves||[]).some(q=>String(q?.name||"").trim().toLowerCase()==="surf"));if(!p)return null;let id=0;try{id=Number(officialPokedexId(p))||0;}catch(e){}return {id:/mega|gmax|alola|galar|hisui|paldea/i.test(p.name||"")?0:id,shiny:!!p.shiny,name:p.name,url:A()?.pImg?.(p)||p.imageUrl||"",vira:!!window.hhBicho?.virado(p.name,p.speciesName,p.apiData?.speciesName)};}
  const EX=()=>window.hhExplore,vidaPill=()=>EX()?.hpNow?`<span class="st8-vida" title="Sua Vida, a mesma da Aventura. Pescar gasta ${EX().fishVida()}">${window.hhIcons?.svg("heart",24)||""}<b>${Math.floor(EX().hpNow())}/${EX().maxHp()}</b></span>`:"";
  let lastFish=[];
  function fished(){const FS=window.hhLoot.FISH;tally("pescar");const r=window.hhLoot?.roll({source:"fish",luck:(S.cells["o:pier"]?.t?.length?FS.pier:0)+(PR("farol")?dayTk()==="night"?FS.farolN:FS.farol:0),avoid:lastFish,ok:k=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"||POKEAPI_ITEM_BY_SLUG.has(k)});if(!r||Math.random()>FS.chale){const n=1;change({},{madeira:n}).then(ok=>{if(ok){const p=W().pos;pop(p.x,p.y-1,"madeira",n);hud();}});W().say("",["Só um galho molhado. Pelo menos serve de lenha."]);return;}lastFish=[r.slug,...lastFish].slice(0,5);A().give(r.slug,r.n);W().got(itemImg(r.slug),[`Você pescou ${A().itemName(r.slug)}${r.n>1?` ×${r.n}`:""}!`]);}

  /* ---------- tela ---------- */
  let on=false,root=null,prev=null,iv=0;
  const icon=n=>{icon.c=icon.c||{};if(!root)make();if(icon.c[n])return icon.c[n];const im=icon.im=icon.im||Object.assign(new Image(),{src:document.querySelector('script[src*="sitio-v8"]')?"assets/webp/world/atlas.webp?v="+(W().version||""):"assets/webp/world/atlas.webp"});const a=AT[n];if(!a)return "";if(!im.complete||!im.naturalWidth){if(!icon.w){icon.w=1;im.addEventListener("load",()=>{hud();try{document.dispatchEvent(new CustomEvent("hh:sitio-icons"));}catch(e){}if(ui.modal)ui.repaint?.();});}return "";}const c=document.createElement("canvas"),k=Math.max(26,a[2],a[3]);c.width=c.height=k;const g=c.getContext("2d");g.drawImage(im,a[0],a[1],a[2],a[3],Math.round((k-a[2])/2),Math.round((k-a[3])/2),a[2],a[3]);return icon.c[n]=c.toDataURL();};
  const ico=(n,s=26)=>`<img src="${icon(n)}" alt="" width="${s}" height="${s}">`;
  const cropImg=s=>{const c=crop(s);return !c?ico("ic_sementes"):c.custom?`<i class="emo">${esc(c.icon||"🌱")}</i>`:c.store?ico("ic_"+c.store,30):`<img src="${esc(A().itemSprite(s))}" alt="" width="30" height="30">`;};
  const TOOLS=[["mao","Mão"],["enxada","Enxada"],["regador","Regador"],["sementes","Sementes"],["pa","Pá"],["martelo","Construir"]];
  const BCAT=J.CATS;
  const SEEDS=()=>{const c=A(),mo=PR("moinho");return [...Object.keys(WK.GRAINS).filter(k=>WK.GRAINS[k].lv<=mo),...c.CROPS.map(q=>q.slug),...(c.state.customCrops||[]).map(q=>`c:${q.id}`)];};
  const mem=(k,v)=>{try{if(v==null)return localStorage.getItem("hh-sitio-"+k)||"";localStorage.setItem("hh-sitio-"+k,v);}catch(e){}return "";};
  function make(){
    root=document.createElement("div");root.className="st8";root.hidden=true;
    root.innerHTML=`<div class="w8-wrap"><div data-slot></div><div class="w8-top"><div class="w8-info"><b>Sítio</b></div><div class="w8-sky"></div><button type="button" class="w8-sky mu8-mini" data-musica="painel" title="Som" aria-label="Som">${P8("note",24)}</button><div class="st8-mats"></div><div class="w8-bar"></div></div><div class="st8-opt" hidden></div><div class="st8-cats" hidden></div><div class="st8-build" hidden></div><div class="st8-hot"></div><div class="st8-modal" hidden></div><div class="st8-load"><i></i><b>Entrando no chalé…</b></div></div>`;
    document.body.appendChild(root);root.addEventListener("click",click);
    root.addEventListener("submit",e=>{e.preventDefault();const f=e.target.dataset.f,i=e.target.querySelector("input");if(f==="note"&&i.value.trim()){const v=i.value;closeModal();run(async()=>{await A().postMural(v);W().say("",["Recado pregado no mural!"]);});}if(f==="text"){const cb=ui.cb;closeModal();cb?.(i.value.trim());}});
    window.addEventListener("keydown",e=>{if(!on||hidden()||ui.pory||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||"")&&e.key!=="Escape")return;
      if(e.key==="Escape"){if(ui.modal){e.preventDefault();closeModal();}else if(ui.tool!=="mao")setTool("mao");return;}if(ui.modal)return;
      if(W().cur?.casa||W().talking)return;const i="123456".indexOf(e.key);if(i>=0&&e.key){e.preventDefault();tool(TOOLS[i][0]);}else if(e.key==="q"||e.key==="Q"){e.preventDefault();cycle(1);}else if((e.key==="g"||e.key==="G")&&ui.tool==="martelo"&&BUILD[ui.build]?.r){e.preventDefault();ui.rot[ui.build]=((ui.rot[ui.build]|0)+1)%BUILD[ui.build].r.length;sfx("select");hud();}else if(e.key==="["||e.key==="]"){e.preventDefault();cycleOpt(e.key==="]"?1:-1);}},true);
    /* roda do mouse: troca a ferramenta no mapa; em cima da faixa, corre a faixa */
    root.addEventListener("wheel",e=>{if(ui.modal||ui.pory||CA()?.editing||W().cur?.casa)return;const q=e.target.closest(".st8-build,.st8-cats,.st8-opt");if(q){if(!e.deltaX){q.scrollLeft+=e.deltaY;e.preventDefault();}return;}if(!e.target.closest(".st8-hot,.w8-cv")||e.ctrlKey||performance.now()-(ui.wh||0)<90||Math.abs(e.deltaY)<4)return;ui.wh=performance.now();e.preventDefault();cycle(e.deltaY>0?1:-1);},{passive:false});
    PORY=porySetup();
  }
  /* o mesmo Pory da exploração: PC, cura e venda, com a Vida da equipe e os "comprar de volta" que valem lá */
  let PORY=null;
  function porySetup(){const X=()=>window.hhExplore?.state||{};return window.hhPory?.({ui,X,save,render:hud,renderAll:()=>renderAll(),trainer,exp:()=>X().exp||null,invItems:()=>trainer().inventory?.items||[],itemSprite:s=>A().itemSprite(s),
    catalog:()=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"?null:POKEAPI_ITEM_BY_SLUG,pImg:p=>A()?.pImg?.(p)||p.imageUrl||"",dexOf:p=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}},esc,sfx,blocked:()=>HOOKS.blocked()})||null;}
  const hidden=()=>document.body.classList.contains("ch7-open")||document.body.classList.contains("cg7-open")||!root||root.hidden;
  /* tocar na ferramenta que já está na mão guarda ela */
  function tool(k){setTool(ui.tool===k&&k!=="mao"?"mao":k);sfx("select");W().focus();}
  function setTool(k){if(!TOOLS.some(q=>q[0]===k))k="mao";ui.tool=k;ui.at=null;stroke=null;if(k==="sementes"&&!crop(ui.seed))ui.seed=SEEDS()[0];mem("ferramenta",k);mem("semente",ui.seed||"");ui.see=1;hud();}
  function cycle(n){const i=TOOLS.findIndex(q=>q[0]===ui.tool);setTool(TOOLS[(i+n+TOOLS.length)%TOOLS.length][0]);sfx("select");}
  /* troca a semente ou a construção sem abrir nada: teclas [ e ] */
  function cycleOpt(n){const L=ui.tool==="sementes"?SEEDS():ui.tool==="martelo"?BCAT.find(q=>q[0]===ui.bcat)[2]:null;if(!L)return;const k=ui.tool==="sementes"?"seed":"build";ui[k]=L[(L.indexOf(ui[k])+n+L.length)%L.length];if(k==="seed")mem("semente",ui.seed);ui.see=1;sfx("select");hud();}
  /* ícones em pixel art da ficha */
  const P8=(n,z=32)=>window.hhIcons?.svg(n,z)||"";
  /* sem centavos; na tela estreita, milhões e muitos mil encurtam */
  const grana=n=>{const v=Math.floor(n);return innerWidth>699||v<1e5?v.toLocaleString("pt-BR"):v<1e6?`${Math.floor(v/1e3)} mil`:`${(Math.floor(v/1e5)/10).toLocaleString("pt-BR")} mi`;};
  function hud(){
    if(!on||!root)return;const inC=!!W().cur?.casa;root.classList.toggle("inc",inC);const b=A().BRT(),wx=skyNow(),tk=dayTk();
    root.querySelector(".w8-info").innerHTML=`<b>${inC?esc(CA().here()?CA().title(CA().here()):W().cur.name):inGlass()?"Estufa":W().cur?.id==="sitio"?"Sítio":esc(W().cur?.name||"")}</b>${inC||/^sitio-ark/.test(W().cur?.id||"")?"":`<small>${planted()}/${cap()} plantas</small>`}`;
    root.querySelector(".w8-sky").innerHTML=`<span title="${({rain:"Chuva: rega tudo sozinha",wind:"Vento",fog:"Neblina",clear:"Céu limpo",neve:wxAt(now())==="rain"?"Neve de Natal: hoje ela rega tudo sozinha":"Neve de Natal"})[wx]||""}">${P8(({rain:"rain",wind:"leaf",fog:"ex_cloud",neve:"flake"})[wx]||(tk==="night"?"moon":tk==="dusk"?"auto":"sun"),24)}</span><small>${String(b.h).padStart(2,"0")}:${String(b.m).padStart(2,"0")}</small>`;
    root.querySelector(".st8-mats").innerHTML=MATS.map(k=>`<span title="${MN[k]}">${ico("ic_"+k,26)}<b>${S.store[k]||0}</b></span>`).join("")+`<span title="Seu dinheiro: ₽ ${money().toLocaleString("pt-BR")}">${P8("coin",24)}<b>${grana(money())}</b></span>`+vidaPill();
    const peers=(W().peers||[]).length;
    root.querySelector(".w8-bar").innerHTML=[["panel","house","Chalé",panelOn()],...(inC?[]:[["map","map","Mapa",W().miniOn()]]),["deco","sofa","Decorar"],...(PORY?[["pory","","Pory"]]:[]),["tempos","clock","Tempos"],["emote",peers?"people":"chat",peers?`Grupo ${peers+1}`:"Falar"],["run","it_shoes",({walk:"Andar",run:"Correr",skate:"Patins",bike:"Bike"})[W().modo()],W().running],["exit","door","Sair"]].map(([k,i,n,p])=>`<button type="button" data-st="${k}" ${k==="pory"?`class="py-call" title="Chamar o Pory: PC, cura, depósito do Chalé, trocas e venda"`:""} ${p!=null?`aria-pressed="${!!p}"`:""}><i>${i?P8(i):""}</i><span>${n}</span>${k==="pory"&&window.hhTrade?.count()?`<em class="py-dot">${window.hhTrade.count()}</em>`:""}</button>`).join("");
    root.querySelector(".st8-hot").innerHTML=TOOLS.map(([k,n],i)=>`<button type="button" data-st="tool" data-v="${k}" aria-pressed="${ui.tool===k}" aria-label="${n}" title="${n} (${i+1})">${k==="sementes"&&crop(ui.seed)?cropImg(ui.seed):ico("ic_"+k,34)}${k==="regador"?`<em><i style="width:${Math.round(100*ui.water/wmax())}%"></i></em>`:""}<small>${i+1}</small><b>${n}</b></button>`).join("");
    // faixa de cima: sementes ou construções, sempre à mão
    const q=root.querySelector(".st8-build"),out=isOut(W().cur),sd=ui.tool==="sementes"&&(out||inGlass()),sh=ui.tool==="martelo"&&out;q.hidden=!sh&&!sd;root.classList.toggle("bld",sh||sd);root.classList.toggle("cats",sh);
    const ct=root.querySelector(".st8-cats");ct.hidden=!sh;optBar(sh);if(sh&&ct.dataset.k!==ui.bcat)ct.dataset.k=ui.bcat,ct.innerHTML=BCAT.map(([k,n])=>`<button type="button" data-st="bcat" data-v="${k}" aria-pressed="${ui.bcat===k}">${n}</button>`).join("");
    if(sd||sh){const x=q.scrollLeft;
      q.innerHTML=sd?SEEDS().map(s=>{const c=crop(s);return `<button type="button" data-st="pickseed" data-v="${esc(s)}" class="${money()<c.cost?"no":""}" aria-pressed="${ui.seed===s}">${cropImg(s)}<b>${esc(c.name.replace(/ Berry$/,""))}</b><small>₽ ${c.cost} · ${String(Math.round(durOf({c:s})/H*10)/10).replace(".",",")}h</small></button>`;}).join("")
        :BCAT.find(z=>z[0]===ui.bcat)[2].map(k=>{const o=BUILD[k],c=Object.entries(J.cost(o,zOf(k))),ok=c.every(([m,n])=>(S.store[m]||0)>=n);return `<button type="button" data-st="build" data-v="${k}" class="${ok?"":"no"}" aria-pressed="${ui.build===k}"><img src="${thumb(k)}" alt="" width="44" height="44"><b>${o.n}</b><small>${c.length?c.map(([m,n])=>`${ico("ic_"+m,16)}${n}`).join(" "):"grátis"}</small></button>`;}).join("");
      root.style.setProperty("--tray",q.offsetHeight+"px");q.scrollLeft=x;if(ui.see){ui.see=0;const b=q.querySelector('[aria-pressed="true"]');if(b)q.scrollLeft=b.offsetLeft-(q.clientWidth-b.offsetWidth)/2;}}
  }
  /* desenho da peça para a faixa, na cor e no lado escolhidos */
  function thumb(k){
    const b=BUILD[k],col=b.col?hexOf(ui.cols[k])||b.col:"",r0=ui.rot[k]|0,id=[k,col,r0].join("|"),C=thumb.c=thumb.c||new Map();if(C.has(id))return C.get(id);
    if(b.path||k==="o_pool"){const src=n=>CA()?.tint?.(n,"")?.c,M=[[0,0,2|4|32],[1,0,8|4|64],[0,1,1|2|16],[1,1,1|8|128]],c=document.createElement("canvas");c.width=c.height=50;const g=c.getContext("2d");for(const [x,y,n] of M){const t=PS.tile(k==="o_pool"?"o_agua":k,x,y,n,0,0,src);if(!t)return "";g.drawImage(t[0],x*24-7,y*24-7);}const u=c.toDataURL();C.set(id,u);return u;}
    const L=b.cov?["_f","_b","_p",""].map(q=>"o_"+k+"0"+q).filter(n=>AT[n]):[b.path?k+"0":({cerca:"cerca_0",portao:"cporta0",fogueira:"fogueira0",muda:"muda0"})[k]||b.tree||sprOf({o:k,r:r0})],R_=L.map(n=>[n,CA()?.tint?.(n,col||"#c8c8c9"),AT[n]]);
    if(R_.some(q=>!q[1]))return "";let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [,,a] of R_){x0=Math.min(x0,-a[4]);y0=Math.min(y0,-a[5]);x1=Math.max(x1,a[2]-a[4]);y1=Math.max(y1,a[3]-a[5]);}
    const n=Math.max(26,x1-x0,y1-y0),c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d"),ox=Math.floor((n-x1+x0)/2)-x0,oy=Math.floor((n-y1+y0)/2)-y0;for(const [,t,a] of R_)g.drawImage(t.c,ox-a[4],oy-a[5]);const u=c.toDataURL();C.set(id,u);if(C.size>400)C.delete(C.keys().next().value);return u;
  }
  /* opções da peça na mão: pincel, tamanho, giro e cor */
  function optBar(sh){
    const q=root.querySelector(".st8-opt"),b=BUILD[ui.build];let h="";
    if(sh&&b){const bt=(k,v,n,on_)=>`<button type="button" data-st="${k}" data-v="${v}" aria-pressed="${!!on_}">${n}</button>`;h+=`<button type="button" class="fim" data-st="fim">Pronto</button>`;
      if(b.path||b.f||ui.build==="cerca"){h+=`<span>${[["livre","Pincel"],["reta","Reta"],["area",b.path?"Área":"Cercado"],["apagar","Borracha"]].map(([k,n])=>bt("bm",k,n,ui.br.m===k)).join("")}</span>`;if((b.path||ui.br.m==="apagar")&&ui.br.m!=="area")h+=`<span>${[1,2,3].map(n=>bt("bn",n,`<i style="width:${4+n*4}px;height:${4+n*4}px"></i>`,ui.br.n===n)).join("")}</span>`;h+="<em>Arraste no chão</em>";}
      if(b.cov)h+=`<span>${J.SN.map((n,i)=>bt("bz",i,n,ui.size===i)).join("")}</span>`;
      if(b.sz)h+=`<span>${b.sn.map((n,i)=>i?bt("bz",i,`${n} <small>${b.sz[i].join("×")}</small>`,zOf(ui.build)===i):"").join("")}</span>`;
      if(b.r)h+=`<span>${bt("br","","Girar")}</span>`;
      if(b.tree||ui.build==="muda")h+="<em>Vira árvore em dois dias</em>";
      if(b.col){const c=hexOf(ui.cols[ui.build])||b.col;h+=`<span class="cor">${[...new Set([b.col,...J.COLORS])].map(k=>`<button type="button" data-st="bc" data-v="${k}" style="--c:${k}" aria-label="Cor ${k}" aria-pressed="${c===k}"></button>`).join("")}</span>`;}}
    if(demoOn())h+=`<b class="mst">Mestre</b><span>${[[1,"1 × 1"],[3,"3 × 3"],[9,"Canteiro todo"]].map(([k,n])=>`<button type="button" data-st="dm" data-v="${k}" aria-pressed="${(ui.dm||1)===k}">${n}</button>`).join("")}</span><em>Demole plantas</em>`;
    q.classList.toggle("baixo",!sh);q.classList.toggle("so",!/<span|<em/.test(h));q.hidden=!h;if(q.dataset.h!==h){q.dataset.h=h;q.innerHTML=h;}root.classList.toggle("opt",/<span|<em/.test(h));
  }
  /* desenho na placa de cada janela: da barra de cima ou do mapa */
  const pic=(n,z)=>window.hhIcons?.has(n)?window.hhIcons.svg(n,z):ico(n,z);
  const MIC={Tempos:"clock",Sementes:"ic_sementes","Mural do sítio":"mural",Celeiro:"celeiro1","Armazém":"ic_farinha",Quitanda:"ic_fruta",Leiteria:"ic_leite",Selaria:"ic_ferradura","Antiquário":"anfora","Mural de Arkadora":"ark_mural","Cesto de Apricorns":"tree4","Muda de Apricorn":"tree4","Árvore do pomar":"tree4",Lote:"lote","Dar uma fruta":"ic_fruta"};
  function modal(title,html,re){ui.modal=title;ui.repaint=re||null;const q=root.querySelector(".st8-modal");q.hidden=false;q.innerHTML=`<div class="st8-card${html.includes('class="st8-demo"')?" demo":""}" role="dialog" aria-label="${esc(title)}"><header>${MIC[title.replace(/ \d.*$/,"").replace(/ · .*$/,"")]?`<i class="lugar">${pic(MIC[title.replace(/ \d.*$/,"").replace(/ · .*$/,"")],38)}</i>`:""}<b>${esc(title)}</b><button type="button" data-st="close" aria-label="Fechar">✕</button></header>${html}</div>`;W().stop();q.querySelector("button[data-st]:not([data-st=close]):not([disabled]),input")?.focus({preventScroll:true});}
  function closeModal(){ui.modal="";const q=root.querySelector(".st8-modal");q.hidden=true;q.innerHTML="";W().focus();}
  function askText(t,max,cb){ui.cb=cb;modal(t,`<form data-f="text"><input maxlength="${max}" autocomplete="off"><button type="submit">Pronto</button></form>`);root.querySelector(".st8-modal input").focus();}
  function seedModal(cb,bed){ui.cb=cb;const c=A(),hrs=(s,q)=>{const h=bed?q.h:durOf({c:s})/H;return `${String(Math.round(h*10)/10).replace(".",",")}h`;};modal("Sementes",`<div class="st8-grid">${[...c.CROPS.map(q=>q.slug),...(c.state.customCrops||[]).map(q=>`c:${q.id}`)].map(s=>{const q=crop(s);return `<button type="button" data-st="seed" data-v="${esc(s)}" ${money()<q.cost?"disabled":""}>${cropImg(s)}<span><b>${esc(q.name.replace(/ Berry$/,""))}</b><small>₽ ${q.cost} · ${hrs(s,q)}</small></span></button>`;}).join("")}</div>`,()=>seedModal(cb,bed));}
  function treeModal(ap,cb){ui.cb=cb;const c=A();modal(ap?`Muda de Apricorn · ₽ ${c.TREE_COST}`:"Árvore do pomar",`<div class="st8-grid">${ap?c.APRS.map(q=>`<button type="button" data-st="seed" data-v="${q.k}"><img src="${esc(c.itemSprite(c.aprSlug(q.k)))}" alt="" width="30" height="30"><span><b>${esc(q.n)}</b></span></button>`).join(""):c.CROPS.map(q=>`<button type="button" data-st="seed" data-v="${q.slug}">${cropImg(q.slug)}<span><b>${esc(c.itemName(q.slug).replace(/ Berry$/,""))}</b><small>₽ ${q.cost*5}</small></span></button>`).join("")}</div>`);}
  function muralModal(){const c=A(),s=c.state,o=order(),done=orderDone(),have=o.slug?c.ownQ(o.slug):S.store[o.mat]||0;
    modal("Mural do sítio",`<section class="st8-ord"><h4>Pedido de hoje</h4>${done?`<p>Entregue por ${esc(S.cells["o:pedido"].b||"alguém")}. Amanhã tem outro.</p>`:`<div>${o.slug?cropImg(o.slug):ico("ic_"+o.mat,34)}<span><b>${o.n} × ${esc(o.slug?c.itemName(o.slug):MN[o.mat])}</b><small>${o.slug?"Você tem":"O celeiro tem"} ${have}</small></span><em>→</em><img src="${esc(c.itemSprite(o.pr[0]))}" alt="" width="34" height="34"><span><b>${esc(c.itemName(o.pr[0]))} ×${o.pr[1]}</b></span></div><button type="button" class="go" data-st="deliver" ${have<o.n?"disabled":""}>Entregar</button>`}</section>
      <section class="st8-ord"><h4>Missões de hoje</h4>${missions().map((q,i)=>`<div>${ico(q.ic,34)}<span><b>${q.t}</b><small>${Math.min(q.n,q.have)}/${q.n} · ₽ ${q.money}</small></span>${q.done?"<em>✓</em>":`<button type="button" class="go" data-st="miss" data-v="${i}" ${q.have<q.n?"disabled":""}>Receber</button>`}</div>`).join("")}</section>
      <section><h4>Recados</h4>${s.mural.length?`<ul>${s.mural.slice(0,8).map(n=>`<li style="--c:${/^#[0-9a-f]{3,8}$/i.test(n.color)?n.color:"#4a86d8"}">${esc(n.text)}<small>${esc(n.name)}</small></li>`).join("")}</ul>`:"<p>Nenhum recado ainda.</p>"}<form data-f="note"><input maxlength="160" placeholder="Escreva um recado" autocomplete="off"><button type="submit">Pregar</button></form></section>`,muralModal);}
  /* tudo o que está em andamento, e o tempo de jogo */
  const clkT=q=>`<em class="ch7-t" data-end="${q.at}">${q.ok?"pronto":time(q.at-now())}</em>`;
  /* cada produção no seu grupo: [id, nome, ícone, cor, quem entra] */
  const PRODS=[["planta","Plantações","pl_oran4","#4f8a2e",q=>q.tab==="horta"||q.tab==="campo"],["rancho","Rancho","balde","#b0602a",q=>q.tab==="trabalho"&&q.sub==="Rancho"],["coleta","Coletas","tronco","#5d6684",q=>q.tab==="trabalho"],["cozinha","Cozinha e Moinho","h_stove","#cc5a28",q=>q.tab==="cozinha"||q.tab==="prestigio"],["creche","Creche","ninho","#8258ac",q=>q.tab==="creche"],["apricorn","Apricorn e Forja","tree4","#2f8a5c",q=>q.tab==="apricorn"],["lab","Laboratório","h_microscopio","#2b7f96",q=>q.tab==="lab"],["academia","Academia","ic_haltere","#c4413a",q=>q.tab==="academia"],["outros","Correio","correio","#2f6cba",()=>true]];
  const clkSub=(q,n)=>q.sub===n?"":q.sub.startsWith(n+", ")?q.sub.slice(n.length+2).replace(/^./,x=>x.toUpperCase()):q.sub;
  const clkRow=(q,n="")=>`<button type="button" data-st="clk" data-v="${q.tab}" class="${q.ok?"ok":""}">${q.h}<span><b>${esc(q.t)}</b>${clkSub(q,n)?`<small>${esc(clkSub(q,n))}</small>`:""}${q.from&&!q.ok?`<i class="bar"><i style="width:${Math.max(2,Math.min(100,Math.round(100*(now()-q.from)/Math.max(1,q.at-q.from))))}%"></i></i>`:""}</span>${clkT(q)}</button>`;
  function temposModal(){
    const L=A().clocks(),tp=window.hhTempo,G=PRODS.map(P=>({P,L:[]})),VE=4,ab=ui.clkAb=ui.clkAb||{};for(const q of L)G.find(g=>g.P[4](q)).L.push(q);
    const on_=G.filter(g=>g.L.length),h=on_.map(({P:[id,n,ic_,c],L})=>{const ok=L.filter(q=>q.ok).length,all=ab[id]||L.length<=VE+1;
      return `<article style="--c:${c}"><header>${ico(ic_,32)}<b>${n}</b>${ok?`<em class="ok">${ok} ${ok>1?"prontos":"pronto"}</em>`:`<em>${L.length}</em>`}</header><div class="st8-clk">${(all?L:L.slice(0,VE)).map(q=>clkRow(q,n)).join("")}${L.length>VE+1?`<button type="button" class="mais" data-st="clkab" data-v="${id}">${all?"Mostrar menos":`Mais ${L.length-VE}`}</button>`:""}</div></article>`;}).join("");
    modal("Tempos",`${tp?tp.html({av:pic("map",36),ch:ico("chale0",36)}):""}${h?`<section class="tp8${on_.length<2?" um":""}">${h}</section>`:`<p class="tp8v">Nada em andamento agora.</p>`}`,temposModal);
    const c=root.querySelector(".st8-card");c.classList.add("tempos");}
  function paintClk(){let d=false;for(const e of root.querySelectorAll(".st8-modal .ch7-t")){const t=Number(e.dataset.end)-now();if(t>0)e.textContent=time(t);else if(e.textContent!=="pronto")d=true;}if(d&&ui.modal==="Tempos"){const c=root.querySelector(".st8-card"),y=c.scrollTop;temposModal();root.querySelector(".st8-card").scrollTop=y;}}
  /* entregas dos postos chegando enquanto se joga */
  async function deliverPosts(){const L=await A().settle();const K=await A().acad.sync(),LK=await A().lab.sync();if(!on)return;if(LK.length){syncRes();W().call(LK.map(q=>`<b>${esc(q.t)}</b> ${esc(q.sub)}`).join("<br>"),"",null,9000);}if(K.length){syncRes();const F=K.filter(q=>q.end);if(F.length)W().call(F.map(q=>`<b>${esc(q.name)}</b> aprendeu ${esc(q.w)}!`).join("<br>"),"",null,9000);}if(!L?.length)return;for(const g of L){const q=RS.find(z=>z.key===g.key);if(q){q.joy=clock;q.fa="";q.fe="🎁";q.fet=clock;}}
    const nm=k=>WK.PN[k]||MN[k]||A().itemName(k.slice(1)+"-berry");W().call(L.slice(0,3).map(g=>`<b>${esc(g.name)}</b> trouxe ${[...Object.entries(g.store).map(([k,n])=>`${esc(nm(k))} ×${n}`),...Object.entries(g.items).map(([k,n])=>`${esc(A().itemName(k))} ×${n}`)].join(", ")}`).join("<br>"),"",null,6000);hud();}
  function barnModal(){modal("Celeiro",`<section><h4>Guardado</h4><div class="st8-store">${MATS.map(k=>`<span>${ico("ic_"+k,38)}<b>${S.store[k]||0}</b><small>${MN[k]}</small></span>`).join("")}</div></section><section><h4>Obras do sítio</h4><ul class="st8-obras">${Object.entries(OBRAS).map(([k,o])=>`<li class="${S.cells["o:"+k]?"ok":""}"><b>${o.n}</b><small>${S.cells["o:"+k]?"Pronta":Object.entries(o.c).map(([q,n])=>`${n} ${MN[q].toLowerCase()}`).join(", ")}</small></li>`).join("")}</ul></section>`,barnModal);}
  const panelOn=()=>document.body.classList.contains("ch7-open");
  function click(e){
    if(panelOn()){const q=e.target.closest("[data-st]");window.hhChalet.close();if(!q||q.dataset.st==="panel")return;}
    if(e.target.classList.contains("st8-modal")){closeModal();return;}const b=e.target.closest("[data-st]");if(!b||b.disabled)return;const k=b.dataset.st,v=b.dataset.v;
    if(k==="ark")CID()?.click(v);else if(k==="dm"){ui.dm=Number(v)||1;sfx("select");hud();W().focus();}else if(k==="demo"){const L=ui.demo||[];ui.demo=null;closeModal();if(mestre())demolir(L);}else if(k==="close")closeModal();else if(k==="tool")tool(v);else if(k==="bm"||k==="bn"||k==="bz"||k==="br"||k==="bc"){if(k==="bm")ui.br.m=v;else if(k==="bn")ui.br.n=Number(v)||1;else if(k==="bz"){if(BUILD[ui.build]?.sz)ui.sz[ui.build]=Number(v)||1;else ui.size=Number(v)||0;}else if(k==="br")ui.rot[ui.build]=((ui.rot[ui.build]|0)+1)%BUILD[ui.build].r.length;else ui.cols[ui.build]=v;sfx("select");hud();W().focus();}
    else if(k==="fim"){setTool("mao");W().focus();}else if(k==="build"){ui.build=v;ui.at=null;sfx("select");hud();W().focus();}
    else if(k==="pickseed"){ui.seed=v;mem("semente",v);sfx("select");hud();W().focus();}else if(k==="bcat"){ui.bcat=v;const L=BCAT.find(q=>q[0]===v)[2];if(!L.includes(ui.build))ui.build=L[0];ui.see=1;sfx("select");hud();W().focus();}
    else if(k==="seed"){const cb=ui.cb;closeModal();sfx("select");cb?.(v);}
    else if(k==="deliver")deliver();else if(k==="fair")fairSell(Number(v));else if(k==="gem")gem(v);else if(k==="aprp")A().aprPut().then(basketModal);else if(k==="aprt")A().aprTake(v).then(basketModal);else if(k==="lote"){const [i,o]=v.split(":");run(async()=>{if(await A().lotBuild(Number(i),o))closeModal();});}else if(k==="miss"){missGet(Number(v));if(ui.modal)muralModal();}
    else if(k==="panel")A().openOver(A().ui.tab||"inicio");else if(k==="deco")W().cur?.casa?CA().edit():CA().hub();else if(k==="casago")CA().visit(v);else if(k==="casalook"){closeModal();CA().look();}else if(k==="casaroupa"){closeModal();CA().closet();}else if(k==="map"){W().toggleMini();hud();W().focus();}else if(k==="emote")W().emotes();else if(k==="tempos"){ui.clkAb=null;temposModal();}else if(k==="clkab"){const y=root.querySelector(".st8-card").scrollTop;ui.clkAb[v]=!ui.clkAb[v];temposModal();root.querySelector(".st8-card").scrollTop=y;root.querySelector(`[data-st=clkab][data-v="${v}"]`)?.focus({preventScroll:true});}else if(k==="clk"){closeModal();A().openOver(v);}else if(k==="run"){W().andar();}else if(k==="pory")PORY?.call();else if(k==="exit")close();
  }

  /* ---------- ligação com o motor ---------- */
  /* com o painel aberto a câmera anda para o lado: o treinador fica à vista no espaço que sobra */
  const PAN={k:0,at:0,r:0,b:0};
  function panCam(m,vw,vh,Z){
    const on_=panelOn(),n=performance.now(),dt=Math.min(.05,(n-PAN.at)/1000);if(!on_&&PAN.k<.004){PAN.k=0;PAN.at=n;return null;}
    if(n-PAN.at>8){PAN.at=n;PAN.k+=((on_?1:0)-PAN.k)*(1-Math.exp(-dt*11));}
    if(on_){const q=document.querySelector(".cm8.over .cm8-panel")?.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1)/Z;if(q){const mob=innerWidth<861;PAN.r=mob?0:(innerWidth-q.left)*d;PAN.b=mob?(innerHeight-q.top)*d:118*d;PAN.t=mob?120*d:0;}}
    const p=W().pxy,W_=m.w*T,H_=m.h*T,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    const ax=W_<=vw?(W_-vw)/2:cl(p.x+T/2-vw/2,0,W_-vw),ay=H_<=vh?(H_-vh)/2:cl(p.y-vh/2-4+vh*HOOKS.lift(),0,H_-vh);
    const fw=vw-PAN.r,fh=vh-PAN.b-(PAN.t||0),bx=W_<=fw?(W_-fw)/2:cl(p.x+T/2-fw/2,0,W_-fw),by=(H_<=fh?(H_-fh)/2:cl(p.y-fh/2,0,H_-fh))-(PAN.t||0);
    return {x:ax+(bx-ax)*PAN.k,y:ay+(by-ay)*PAN.k};
  }
  /* quadra de batalha (quadra-v8.js) */
  let QUAD=null;const QD=()=>QUAD=QUAD||(root&&window.hhQuadra?.({esc,toast,sfx,save,host:()=>root.querySelector(".w8-wrap"),name:()=>HOOKS.name(),state:()=>A().state,mutate:f=>A().mutate(f),load:()=>A().load(),trainer,gm:()=>!!gm(),blocked:()=>!on||hidden()||!!ui.modal||!!ui.pory||!S.loaded||!!CA()?.editing}))||null;
  /* Arkadora, a cidade vizinha (cidade-v8.js) */
  let CIDADE=null;const CID=()=>CIDADE=CIDADE||(root&&window.hhCidade?.({W,A,S,ui,esc,toast,sfx,save,trainer,money,modal,closeModal,hud,ico,itemImg,change,dayN,today,h2,pick,nmOf,okItem,syncRes,daily,noise,dust,DUST,faz,emo}))||null;
  const HOOKS={
    talk:(n,m)=>CID()?.talk(n,m)||false,
    open:()=>on,blocked:()=>!on||hidden()||!!ui.modal||!!ui.pory||!S.loaded||!!CA()?.editing||!!QUAD?.ocupado||!!window.hhNatal?.on,ghost:()=>!!window.hhParty?.hidden&&gm(),gm,fighting:()=>!!QUAD?._.ui.fighting,
    channel:()=>on?`hh-sitio-${mesa()?.state?.mesa||mesa()?.state?.gmCode||""}`:"",
    name:()=>A()?.myName?.()||"",look:()=>{const c=A(),a=c?.avatarOf?.(),id=(a&&TS()?.all?.some(q=>q.id===a)?a:TS()?.byName?.(c?.myName?.())?.id)||(gm()?"lyra":"ranger");return window.hhRoupa?.dress(id)||id;},life:()=>null,
    cond:()=>({wk:skyNow(),tk:dayTk()}),known:()=>true,
    follow(){const p=team().find(q=>Number(q.apiData?.pokemonId||0)>0)||team()[0];if(!p)return null;const id=(()=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}})(),u=A()?.pImg?.(p)||p.imageUrl||"";const S_="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";return {key:p.id+u.slice(-20),id,vira:!!window.hhBicho?.virado(p.name,p.speciesName,p.apiData?.speciesName),shiny:!!p.shiny,urls:[...(id&&id<=807?[`${S_}versions/generation-vii/icons/${id}.png`]:[]),...(id&&id<=905?[`${S_}versions/generation-viii/icons/${id}.png`]:[]),...(id?[`${S_}${id}.png`]:[]),u].filter(Boolean)};},
    pet:F=>petSeg(F),surfer,fished,use(m,x,y,a){if(!m.casa)return use(m,x,y,a);const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y);if(r){pet(r);return true;}return CA().use(m,x,y,a);},
    /* no celular a faixa de sementes e construções ocupa o meio: a câmera sobe o treinador */
    lift:()=>innerWidth<700&&root?.classList.contains("bld")&&!root.classList.contains("inc")?(root.classList.contains("cats")?.17:.1):innerWidth>=700&&root?.classList.contains("cats")&&!root.classList.contains("inc")?.13:0,
    // no toque, a câmera desce um pouco além da parede: o treinador na porta não fica embaixo dos botões
    fundo:()=>W().cur?.casa&&innerWidth<=860&&matchMedia("(pointer:coarse)").matches?.2:0,
    cam:(...a)=>CA()?.cam(...a)||panCam(...a),point:(...a)=>W().cur?.casa?CA()?.point(...a):pointOut(...a),tap(){if(W().cur?.casa)return CA()?.tap();const k=ui.tap;ui.tap=0;return !!k;},nada:o=>!!POOL.size&&!W().cur?.casa&&!/^(sit|lie|cama|reto|salto|floor)$/.test(o.act||"")&&!o.sc&&!o.mv?.ag&&!(o.hA&&clock-o.hA<.28)&&POOL.has(Math.round(o.py/T)*(W().cur?.w||0)+Math.round(o.px/T)),molha:(x,y)=>!!POOL.size&&!W().cur?.casa&&POOL.has(y*(W().cur?.w||0)+x),splash:(x,y,k)=>respinga(x,y,k===1?2:1),seco:()=>toast("Só dá para mergulhar dentro da piscina."),embalo,veste:o=>!W().cur?.casa&&(o.act==="salto"||(o.sc&&o.sc.L.some(q=>q.act==="salto"))||(!!POOL.size&&POOL.has(Math.round(o.py/T)*(W().cur?.w||0)+Math.round(o.px/T)))),onStep(m,x,y){if(!m.casa&&!lite()){const k=y*m.w+x,c=/^o_c(neve|areia)|^cterra/.exec(pathOf(cell(x,y))||"")?.[0]||(m.mat[k]===4?"o_careia":"");if(c&&!POOL.has(k)){PG.push({m:m.id,x:x*T,y:y*T,d:W().pos.face,t:clock,c:c==="o_cneve"?"#8fa8cc":"#8a6636"});if(PG.length>50)PG.shift();}}if(ui.at&&matchMedia("(hover:none)").matches)ui.at=null;if(m.casa){const k=CA().here();if(k!==HOOKS.zk){HOOKS.zk=k;hud();}}},
    hint(m,x,y,a){if(a?.t==="ark")return CID()?.hint(a)||"";if(!a&&CID()?.perdido(x,y))return "Pegar";if(a?.t==="no"){const q=m.nodes[a.i];return nodeUsed(q.id)?"":NODE[q.k].v;}if(m.casa)return RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y)?(BL?.fase==="pronta"?"Jogar de novo":"Brincar"):CA().hint(m,x,y,a);if(a?.t==="quadra")return QD()?.hint()||"";if(a)return a.t==="canteiro"?(()=>{const s=A().state,p=s.plots[a.i];return a.i>=s.plots.length?"Olhar":!p?"Plantar":now()>=p.end?"Colher":now()-Number(p.wt||0)>4*H?"Regar":"Olhar";})():ACTN[a.t]||"";if(RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y))return (BL?.fase==="pronta"?"Jogar de novo":"Brincar");const k=probe(x,y),o=OCC.get(y*m.w+x);if(k)return k==="hit"?HINT.hit(o):k==="remove"&&demoOn()&&ehHorta(cell(x,y))?"Demolir":HINT[k];if(o?.obj)return verbo(o.obj);return cell(x,y)?.t==="c"?"Olhar":"";},
    /* segurar o A repete o golpe */
    again(){if(W().cur?.casa)return false;const [x,y]=front(),k=probe(x,y);return k==="hit"||(k==="remove"&&removable(x,y)?.[2].t!=="o"&&!(ui.dm===9&&demoOn()))||(k==="build"&&BUILD[ui.build].path)||(k==="plant"&&ui.tool==="sementes"&&ui.did==="plant")||(k==="water"&&ui.water>0)||(k==="till"&&ui.tool==="enxada");},
    /* toque: árvore alta conta pela base */
    pick(m,x,y){if(m.casa){const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.abs(q.py/T-y-.5)<1.1);return r?[x,Math.round(r.py/T)]:CA().pick(m,x,y);}for(const j of [0,1,2]){const o=OCC.get((y+j)*m.w+x);if(o&&(j===0||o.a[3]>40+j*12))return [x,y+j];}const v=cell(x,y);if(v?.t==="c"||v?.t==="q"||(v&&/martelo|pa/.test(ui.tool)))return [x,y];if(RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.abs(q.py/T-y-.5)<1.1))return [x,Math.round(RS.find(q=>Math.round(q.px/T)===x).py/T)];return null;},
    water(m,{surf,fish}){const su=!surf&&surfer(),O=[];if(fish)O.push(["fish",`Pescar (${EX()?.fishVida?.()||4} de Vida)`]);if(su)O.push(["surf",`Surfar com ${su.name}`]);const go=v=>{if(v==="fish"){if(EX()&&!EX().tireFish())return;hud();setTimeout(()=>W().fish(1),40);}else if(v==="surf")setTimeout(()=>W().surf(su),40);};if(O.length===1){go(O[0][0]);return;}if(O.length)W().say("",["O que fazer?"],go,[...O,["no","Nada"]]);},
    onMap(m){if(m.id==="sitio")setTimeout(oi,900);PORY?.onMap();CID()?.onMap(m);baseMap=null;refresh();hud();window.hhNatal?.aviso();setTimeout(()=>QD()?.acerta(),3000);},tick(dt,m){stepRes(dt,m);if(m.quadra&&clock-(HOOKS.qd||0)>.6){HOOKS.qd=clock;QD()?.passo();}CID()?.tick(dt,m);if(!m.casa&&POOL.size)nadadores(dt,m);},onMini:hud,onRun:hud,semRoda:()=>toast("Aqui dentro é a pé. As rodas voltam lá fora."),onPeers(){hud();vilaSync();QUAD?.peers();},
    people:vilaPeople,npcName:n=>n.nm||(n.id==="vendedor"?"Feirante":""),npcAct(a){if(a==="feira")fairModal();else if(a==="academia"||a==="lab")A().openOver(a);},
    leave(k){if(k==="sair"){close();return;}if(k==="casa"){sfx("page");CA().go();}else if(k==="fora"){sfx("page");W().enter("sitio",52,31,"down",{door:1});}},
    friend(o){W().say(o.name,["Oi! Bora trabalhar?"],v=>{if(v==="d")QD()?.friend(o);else W().emote("👋");},[["n","Acenar"],["d","Desafiar"]]);},
    peer(k,p,o){if(k==="trade")window.hhTrade?.sync();else if(k==="duel")QD()?.peer(p,o);else if(k==="tn")QD()?.avisoTn(p,o);else if(k==="farm")fromPeer(p);else if(k==="bicho"){const a=String(p.a||"");if(!BI()?.DUR[a])return;const q=p.q?RS.find(z=>z.key===p.q):o?.fj;if(!q||q.jogo)return;q.rota=null;if(p.q)faz(q,a);else{q.fa=a;q.f0=clock;q.tp=q.tp||"Normal";}if(BI().tem(p.e))emo(q,p.e);if(a==="come"&&/^[a-z-]{3,30}$/.test(p.x||""))q.lanche={im:itemImg(p.x),t:clock};}else if(k==="home"){A().load().then(()=>{syncRes();refresh();hud();}).catch(()=>{});}else if(k==="movel")CA()?.peerUse?.(p);else if(k==="say")W().call(`<b>${esc(o.name)}</b>: ${esc(String(p.s||"").slice(0,140))}`,"",null,7000);},
    ...H_draw,ents(E,q,m){H_draw.ents(E,q,m);PORY?.ents(E,q,m);QUAD?.ents(E,q,m);CID()?.ents(E,q,m);}
  };
  /* onde o treinador parou, por mesa: o Chalé reabre ali */
  const mesaId=()=>String(mesa()?.state?.mesa||mesa()?.state?.gmCode||"");
  function keepSpot(){const p=W().pos;if(!on||!S.loaded||!p||!/^sitio/.test(p.map)||W().cur?.wet?.[p.y*W().cur.w+p.x])return;mem("lugar",JSON.stringify([mesaId(),p.map,p.x,p.y,p.face]));}
  function spot(){try{const [id,map,x,y,face]=JSON.parse(mem("lugar")||"[]");if(id!==mesaId()||!/^sitio/.test(map||"")||![x,y].every(Number.isInteger)||!/^(up|down|left|right)$/.test(face))return null;const m=W().map(map),k=y*m?.w+x;return m&&x>=0&&y>=0&&x<m.w&&y<m.h&&!m.warps.has(k)&&!m.wet?.[k]?{map,x,y,face}:null;}catch(e){return null;}}
  function oi(){
    if(!on||W().cur?.id!=="sitio"||W().talking)return;try{if(localStorage.getItem("hh-sitio-oi"))return;localStorage.setItem("hh-sitio-oi","1");}catch(e){return;}
    W().say("",["Este é o Sítio do Chalé. Faz tempo que ninguém cuida: tem mato, pedra e tronco por todo lado.","Chegue perto e aperte A (ou Z). A ferramenta certa sai sozinha. Segurar o botão continua batendo.","Com a Enxada, prepare a terra. Depois plante e regue. Planta seca cresce bem devagar. A Pá desfaz terra arada, caminho e enfeite.","Madeira, pedra e fibra vão para o celeiro de todos. No Construir dá para fazer cerca, caminho, lampião e mais.","As placas amarelas com martelo são obras: elas abrem lugares novos."]);
  }
  async function open(dest,build){
    if(typeof dest!=="string")dest="";const c=A();if(!c?.state){toast("Abra o chalé primeiro.");return;}if(!root)make();if(on){if(dest){await CA().go(dest);if(build)CA().edit(dest);}return;}
    window.hhChalet.close();try{ui.water=Math.min(wmax(),Number(localStorage.getItem("hh-sitio-agua")??20));}catch(e){}
    ui.seed=crop(mem("semente"))?mem("semente"):"";{const k=mem("ferramenta");ui.tool=TOOLS.some(q=>q[0]===k)?k:"mao";ui.see=1;}
    on=true;prev=W().hooks;root.hidden=false;root.classList.add("wait");document.body.classList.add("st8-open");W().stop();W().setup(HOOKS);S.rev=-1;S.loaded=false;flagKey="";RS=[];syncRes();
    const wait=pull();await Promise.race([wait,new Promise(r=>setTimeout(r,15000))]);if(!on)return;if(!S.loaded){toast(S.err||"O sítio não abriu. Tente de novo.");close();return;}
    window.hhSitioFlags=flags();flagKey=JSON.stringify(flags());dropAll();
    W().mount(root.querySelector("[data-slot]"));for(const k of ["sitio-casa","sitio-cima"])W().drop(k);if(dest)await CA().go(dest,{now:1,force:1});else{const q=spot();if(q)await W().enter(q.map,q.x,q.y,q.face,{now:1,force:1});else await CA().go("z-sala",{now:1,force:1});}root.classList.remove("wait");W().connect();W().follow();hud();W().focus();sfx("page");if(dest&&build)CA().edit(dest);autoWork();
    clearInterval(iv);let n=0;iv=setInterval(()=>{if(!on){clearInterval(iv);return;}if(document.hidden)return;n++;hud();keepSpot();paintClk();if(n%4===0)deliverPosts().catch(()=>{});if(n%2===0)refresh();if(n%5===0)pull().then(()=>{if(leader())autoWork();});if(n%9===0)A().load().then(()=>{syncRes();refresh();}).catch(()=>{});},3000);
  }
  function close(){if(!on)return;QUAD?.sair();keepSpot();CA()?.leave(true);on=false;flush();clearInterval(iv);if(ui.modal)closeModal();root.hidden=true;document.body.classList.remove("st8-open");W().vanish();W().stop();W().setup(prev&&prev!==HOOKS?prev:{});W().connect();W().el.remove();const w=root.querySelector(".w8-wrap");if(!w.querySelector("[data-slot]")){const d=document.createElement("div");d.dataset.slot="";w.prepend(d);}try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  /* resumo do campo para o menu do chalé */
  function info_(){let ripe=0,dry=0,n=0;const m=menuMap(),gw={};CM=m;try{for(const k in S.cells){const v=S.cells[k];if(v.t!=="c")continue;n++;const [x,y]=k.slice(2).split(",").map(Number);CM=mapOf(k);const g=grown(v,x,y),d=durOf(v),wt=wetNow(v,x,y);if(g>=d)ripe++;else{if(!wt)dry++;const e=now()+(d-g)/(wt?1:.4);(gw[v.c]=gw[v.c]||[]).push(e);}}}finally{CM=null;}
    let clear=0;for(const k of m.wild.keys())if(S.cells[`s:${k%m.w},${k/m.w|0}`])clear++;const grow=Object.entries(gw).map(([c,L])=>{L.sort((a,b)=>a-b);const f=L.filter(e=>e-L[0]<6e5).length;return {c,at:Math.ceil(L[0]/6e4)*6e4,n:f,more:L.length-f};});return {n,grow,cap:cap(),ripe,dry,clean:m.wild.size?clear/m.wild.size:0,store:MATS.map(k=>({k,n:MN[k],q:S.store[k]||0})),obras:Object.entries(OBRAS).map(([k,o])=>({k,...o,done:!!S.cells["o:"+k],can:can(o.c),c:Object.entries(o.c).map(([q,n])=>({k:q,n,name:MN[q],have:S.store[q]||0}))})),order:{...order(),done:orderDone(),by:S.cells["o:pedido"]?.b||"",mn:MN},loaded:S.loaded,wx:skyNow(),tk:dayTk()};}
  /* mapa só do menu: segue as obras e reformas sem mexer no jogo */
  let mm=null,mk="",mb=null;
  function menuMap(){const f=A()?.state?flags():{},k=JSON.stringify(f);if(!mm||k!==mk){const old=window.hhSitioFlags;window.hhSitioFlags=f;mm=window.hhWorldDefs.sitio();window.hhSitioFlags=old;mk=k;mb=mm.solid.slice();mm.key=k;}return mm;}
  const menuScene=()=>{const m=menuMap();return {m,D:compose(m,mb)};};
  document.addEventListener("hh:sitio-icons",()=>{thumb.c?.clear();if(on){refresh();hud();}});
  window.hhSitio={missions:()=>S.loaded?missions():null,missGet,lotCrops,reflag(){refresh();},open,close,rebase,stock,autoWork,role,arrive:()=>deliverPosts(),$:{hud,modal,closeModal},get store(){return S.store;},icon,info:info_,buildObra,deliver,pull,menuScene,draw:H_draw,step:stepRes,sync:syncRes,wxAt,natal,skyNow,dayTk,get on(){return on;},_:{CID,look:()=>HOOKS.look(),QD:()=>QD(),S,ui,refresh,grown,durOf,probe,use,change,pull,flush,BUILD,OBRAS,neu,goal,canBuild,hud,get COV(){return COV;},get RS(){return RS;},get OCC(){return OCC;},hits,order,wxAt,set wx(v){fakeWx=v;}}};
})();
