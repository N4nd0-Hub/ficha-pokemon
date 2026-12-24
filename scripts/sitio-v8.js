/* ============================================================
   V8 — Sítio do Chalé: limpar o mato, cortar árvore, quebrar pedra, arar,
   plantar, regar, colher e construir, com todo mundo da mesa junto.
   O terreno vem de world-maps-sitio.js e quem anda é o world-engine-v8.js.
   Cada quadrado mexido é salvo sozinho (hh_farm); duas pessoas mexendo em
   lugares diferentes nunca se atrapalham, e no mesmo lugar vale a primeira.
   ============================================================ */
(function(){
  "use strict";
  const W=()=>window.hhWorld,SM=window.hhSitioMap,AT=window.hhWorldAtlas,BD=window.hhWorldBuilder,A=()=>window.hhChalet?.api,WK=window.hhChaletWork,CA=()=>window.hhCasa,TS=()=>window.hhTrainerSprites;
  if(!SM||!AT||!BD||!window.hhWorld)return;
  const T=24,H=36e5,h2=SM.h2,R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=s=>{try{showToast(s);}catch(e){}},sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const mesa=()=>window.hhMesa,trainer=()=>{try{return ensureTrainerData();}catch(e){return {};}},money=()=>Number(trainer().money||0);
  const save=()=>{try{saveState();renderAll();}catch(e){}};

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
  const kindOf=n=>/^(rock[01]|tronco|toco|cepo)$/.test(n)?n:n.replace(/\d$/,"");
  /* construir: nome, custo, sprites; w = largura, path = chão, pass = dá para passar */
  const BUILD={
    cterra:{n:"Caminho de terra",c:{},path:1},cpedra:{n:"Caminho de pedra",c:{pedra:1},path:1},ctabua:{n:"Tábuas",c:{madeira:1},path:1},ctijolo:{n:"Tijolos",c:{pedra:2},path:1},
    cerca:{n:"Cerca",c:{madeira:1}},portao:{n:"Portão",c:{madeira:3},pass:1},lampiao:{n:"Lampião",c:{madeira:2,pedra:3}},fogueira:{n:"Fogueira",c:{madeira:6,pedra:6}},
    aspersor:{n:"Aspersor",c:{pedra:12,madeira:4}},espantalho:{n:"Espantalho",c:{madeira:5,fibra:6}},placa:{n:"Placa",c:{madeira:3}},banco:{n:"Banco",c:{madeira:5},w:2},mesa:{n:"Mesa",c:{madeira:6},w:2},
    flor0:{n:"Flores vermelhas",c:{madeira:1,fibra:3}},flor1:{n:"Flores amarelas",c:{madeira:1,fibra:3}},flor2:{n:"Flores azuis",c:{madeira:1,fibra:3}},flor3:{n:"Flores rosas",c:{madeira:1,fibra:3}},girassol:{n:"Girassol",c:{fibra:4}},
    bush0:{n:"Arbusto",c:{fibra:3}},bush2:{n:"Arbusto florido",c:{fibra:4}},vaso:{n:"Vaso",c:{pedra:2,fibra:2}},barril:{n:"Barril",c:{madeira:4}},feno:{n:"Feno",c:{fibra:6}},arcoflor:{n:"Arco de flores",c:{madeira:12,fibra:10},w:3},
    fonte:{n:"Fonte",c:{pedra:80,madeira:10},w:4,d:2},muda:{n:"Muda de árvore",c:{pinha:1}}};
  const OBRAS={ponte:{n:"Ponte do rio",c:{madeira:60,pedra:20},d:"Abre o Bosque das Flores, do outro lado do rio."},trilha:{n:"Trilha da mata",c:{madeira:15,pedra:40},d:"Tira as pedras da escada e abre a mata do norte."},
    poco:{n:"Poço",c:{madeira:20,pedra:40},d:"Regador maior: rega 3 quadrados de uma vez."},pier:{n:"Píer do lago",c:{madeira:45},d:"Um lugar bom para pescar. Os achados melhoram."},celeiro:{n:"Reforma do celeiro",c:{madeira:90,pedra:50,fibra:30},d:"Ferramentas melhores (metade dos golpes) e mais 15 plantas no campo."}};
  const PRIZE=[["sitrus-berry",2],["great-ball",3],["super-potion",2],["lum-berry",1],["ultra-ball",2],["rare-candy",1],["pp-up",1],["star-piece",1],["revive",1],["full-heal",2]];
  const WET=8*H,SLOT=3*H;

  /* ---------- dados: quadrados salvos na mesa ---------- */
  let CM=null;                                // mapa sendo montado (a cena do menu monta um só dela)
  const S={cells:{},store:{},rev:-1,q:[],busy:false,loaded:false,err:""};
  const OUT={sitio:"s","sitio-oeste":"w","sitio-norte":"n","sitio-leste":"l","sitio-sul":"u"},OUTM=Object.fromEntries(Object.entries(OUT).map(([k,v])=>[v,k])),isOut=m=>!!OUT[m?.id],LK=SM.LK,lotOf=id=>/^sitio-estufa-(\d)$/.exec(id||"")?.[1],mapOf=k=>k[0]==="e"?{id:"sitio-estufa",wetAll:1}:LK.includes(k[0])?{id:"sitio-estufa-"+LK.indexOf(k[0]),wetAll:1}:{id:OUTM[k[0]]},inGlass=()=>/^sitio-estufa/.test(W().cur?.id||"");
  const PR=k=>A()?.pr?.(k)||0;
  const px_=m=>OUT[m.id]||(lotOf(m.id)!=null?LK[lotOf(m.id)]:"")||(m.id==="sitio-mina"?"g":"e"),key=(x,y,m=CM||W().cur)=>`${px_(m)}:${x},${y}`,cell=(x,y)=>S.cells[key(x,y)];
  const gm=()=>!mesa()?.joined?.()&&!!mesa()?.isGm?.();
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
  let ROW=[],FLAT=[],OCC=new Map(),baseSolid=null,baseMap=null,fx=[],shake=new Map(),hits=new Map(),flagKey="",RS=[];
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
    const o=compose(m,baseSolid);({ROW,FLAT,OCC}=o);W().lights(o.L);
  }
  const dropAll=()=>{for(const k in OUT)W().drop(k);W().drop("sitio-mina");};
  /* lote: plantas na estufa dele, coleta do dia e as opções de quem chega perto */
  const lotCrops=i=>Object.keys(S.cells).filter(k=>k.startsWith(LK[i]+":")&&S.cells[k].t==="c").length;
  /* mato que o vento traz todo dia, por área */
  const DAYW={sitio:[34,0],"sitio-oeste":[24,1],"sitio-norte":[26,2],"sitio-leste":[40,3],"sitio-sul":[16,0]};
  const dayKind=(t,q,i)=>t===2?(q<.6?"mush"+i%4:q<.85?"mato"+i%3:"galho1"):t===3?(q<.6?"rock0":q<.8?"rock1":"mato"+i%3):t===1?(q<.7?"mato"+i%3:q<.9?"galho"+i%2:"rock0"):q<.42?"mato"+i%3:q<.62?"galho"+i%2:q<.86?"rock0":"mush"+i%4;
  /* junta o terreno com o que a mesa mudou */
  function compose(m,baseSolid){
    CM=m;let ROW,FLAT,OCC;try{m.solid.set(baseSolid);ROW=Array.from({length:m.h+1},()=>[]);FLAT=[];OCC=new Map();const L=[],w=m.w,t=now();
    const add=(x,y,n,o={})=>{const e={x,y,n,a:AT[n],dx:0,...o};if(!e.a)return;(ROW[y]||ROW[0]).push(e);const ww=o.w||1,dd=o.d||1;for(let j=0;j<dd;j++)for(let i=0;i<ww;i++){const k=(y-j)*w+x+i;if(o.occ)OCC.set(k,e);if(o.solid!==0)m.solid[k]=1;}return e;};
    for(const [k,n] of m.wild){const x=k%w,y=k/w|0,v=S.cells[key(x,y,m)],ww=SM.W2[n]||1;if(!v)add(x,y,n,{w:ww,occ:1,wild:1,kind:kindOf(n)});}
    // a cada dia o vento traz um pouco de mato novo
    if(DAYW[m.id]){const d=dayN(),[dn,dt]=DAYW[m.id];for(let i=0;i<dn;i++){const x=6+Math.floor(h2(d,i,11+dt*20)*(w-12)),y=6+Math.floor(h2(d,i,12)*(m.h-12)),k=y*w+x,v=S.cells[key(x,y,m)];if(m.wild.has(k)||m.wild.has(k-1)||!SM.open({...m,solid:baseSolid},x,y)||(v&&!(v.t==="x"&&v.d!==d))||OCC.has(k))continue;const q=h2(d,i,13);let n=dayKind(dt,q,i);if(SM.W2[n]&&(m.solid[k+1]||m.wild.has(k+1)))n="rock0";add(x,y,n,{w:SM.W2[n]||1,occ:1,kind:kindOf(n),day:d});}}
    const pre=px_(m)+":";
    for(const kk in S.cells){if(!kk.startsWith(pre))continue;const v=S.cells[kk],c=kk.slice(2).split(","),x=+c[0],y=+c[1];if(!(x>=0&&y>=0&&x<w&&y<m.h))continue;
      if(v.t==="q"||v.t==="c"){FLAT.push([AT[(wetNow(v,x,y)?"molh":"solo")+mask(x,y,isSoil)],x,y]);if(v.t==="c"){const q=grown(v,x,y,t)/durOf(v),st=stage(q);add(x,y,"pl_"+PL(v.c)+st,{solid:0,crop:v,ripe:st===4,sway:1});}}
      else if(v.t==="p"&&BUILD[v.o]?.path)FLAT.push([AT[v.o+mask(x,y,q=>q?.t==="p"&&q.o===v.o)],x,y]);
      else if(v.t==="st"){const ww=SM.W2[m.wild.get(y*w+x)]||1;add(x,y,"cepo",{w:ww,dx:ww>1?12:0,occ:1,kind:"cepo",wild:m.wild.has(y*w+x)?1:0});}
      else if(v.t==="m"){const q=(t-v.a)/(48*H),n=q<.4?"muda0":q<1?"muda1":AT[v.n]?v.n:"tree0";add(x,y,n,{dx:0,cx:1,occ:1,kind:q<1?"muda":kindOf(n)});}
      else if(v.t==="o"){const b=BUILD[v.o];if(!b)continue;
        if(v.o==="cerca"||v.o==="portao"){const F=q=>q?.t==="o"&&(q.o==="cerca"||q.o==="portao");if(F(cell(x+1,y))&&v.o==="cerca"&&cell(x+1,y).o==="cerca")ROW[y].push({x,y,n:"crailh",a:AT.crailh,dx:12,under:1});if(v.o==="cerca"&&cell(x,y+1)?.o==="cerca"&&F(cell(x,y+1)))ROW[y].push({x,y,n:"crailv",a:AT.crailv,dx:0,dy:12,under:1});
          add(x,y,v.o==="cerca"?"cpost":"cporta0",{occ:1,obj:v,solid:v.o==="cerca"?1:0});}
        else{const n=v.o==="fogueira"?"fogueira0":v.o,e=add(x,y,n,{w:b.w||1,d:b.d||1,occ:1,obj:v});if(v.o==="arcoflor")m.solid[y*w+x+1]=baseSolid[y*w+x+1];
          if(v.o==="lampiao")L.push([x*T+12,(y+1)*T-52,62,"w"]);if(v.o==="fogueira"){e.fire=1;L.push([x*T+12,(y+1)*T-14,80,"f"]);}}}
    }
    // achados do dia (de cada treinador), a marca do tesouro e as árvores da Matrix
    for(const q of m.nodes||[])if(!nodeUsed(q.id)){const e=add(q.x,q.y,q.n,{w:AT[q.n]?.[6]||1,node:q});if(e&&/veio|gema/.test(q.k))L.push([q.x*T+24,q.y*T+8,34,["a","f","v"][+q.n.slice(-1)]||"a"]);}
    if(m.dig&&nodeUsed("s"+m.nodes.findIndex(q=>q.k==="garrafa"))&&!nodeUsed("tesouro")){const [x,y]=digSpot(m);FLAT.push([AT.xis,x,y]);}
    if(m.ring&&PR("matriz")){(A().trees()||[]).forEach((q,i)=>{if(!q||!m.ring[i])return;const [x,y]=m.ring[i],first=!q.harvests&&t<q.next,k=(t-q.start)/Math.max(1,q.next-q.start),e=add(x,y,first?(k<.5?"muda0":"muda1"):"tree3",{w:2,dx:first?12:0});if(e&&t>=q.next)e.fruit=A().APRS.find(z=>z.k===q.c)?.c||"#e0393e";L.push([x*T+24,y*T-8,46,i%2?"v":"a"]);});L.push([42*T,33*T,150,"a"]);}
    if(m.id==="sitio"){const s=A()?.state;if(s){
      SM.CRN.forEach(([x,y],i)=>{if(A().pens()[i]&&A().eggOk(i))ROW[y].push({x,y,n:"ovocr",a:AT.ovocr,dx:12,dy:-7,ripe:1,z:2});});if(PR("crsorte"))L.push([38*T,52*T,120,"v"]);
      m.beds.forEach(([x,y],i)=>{const p=s.plots[i];if(!p)return;const st=stage((t-p.start)/Math.max(1,p.end-p.start));for(const q of [0,1])ROW[y].push({x:x+q,y,n:"",a:AT["pl_"+PL(p.slug)+st],dx:0,dy:-6,sway:1,ripe:st===4&&!q});});
      const tr=(L2,at,col)=>L2.forEach((q,i)=>{if(!q)return;const [x,y]=at[i],first=!q.harvests&&t<q.next,k=(t-q.start)/Math.max(1,q.next-q.start),n=first?(k<.5?"muda0":"muda1"):"tree0",e=add(x,y,n,{w:2,dx:first?12:0});if(e&&t>=q.next)e.fruit=col(q);});
      if(m.aprs.length)tr(s.trees,m.aprs,q=>A().APRS.find(z=>z.k===q.c)?.c||"#e0393e");tr(s.orchard,m.orcs,q=>window.hhFarmArt?.BERRY?.[q.slug]?.c||"#e3343a");}}
    return {ROW,FLAT,OCC,L};}finally{CM=null;}
  }

  /* ---------- desenho por cima do mapa ---------- */
  function resEnts(E,q,m){const g=q.g,t=q.t;
      for(const r of RS){if(!r.im||r.map!==m.id)continue;E.push({z:r.py+T-2,fn(){const b=q.L?0:Math.abs(Math.sin(t*(r.mv?10:2.6)+r.i))*(r.mv?3:1),j=t-(r.joy||-9)<1.2?Math.abs(Math.sin(t*12))*8:0;q.shadow(r.px+12,r.py+21,8);q.flip(r.im,r.px,r.py,r.dir==="right",b+j);if(t-(r.et||-9)<2.4)q.bubble(r.px,r.py+6-(r.im.height>34?8:0),r.e);else if(r.tool&&!q.L&&!r.mv&&(t*.22+r.i*.37)%1<.24)q.bubble(r.px,r.py+6-(r.im.height>34?8:0),r.tool);if(r.wat&&t-r.wat<.9&&!q.L)for(let i=0;i<8;i++){const k=(t-r.wat)/.9;q.px(r.px+12+(r.wx*T-r.px)*k+(i%4)*3-4,r.py+8+(r.wy*T-r.py)*k-Math.sin(k*Math.PI)*16+(i>>2)*3,2,2,i%2?"#bfeaff":"#5fb4ea");}}});}
  }
  const H_draw={
    flat(q,m){if(m.casa){clock=q.t;CA()?.draw.flat(q,m);return;}for(const [a,x,y] of (q.D?.FLAT||FLAT))if(a&&x>=q.x0-1&&x<=q.x1&&y>=q.y0-1&&y<=q.y1)q.spr(a,x*T,y*T);
      if(q.D)return;const g=q.g;if(ui.tool==="pa"&&!W().moving){const [x,y]=front(),r=removable(x,y);if(r){const b=BUILD[r[2].o];g.globalAlpha=.35+.12*Math.sin(q.t*6);q.px(r[0]*T,(r[1]-(b?.d||1)+1)*T,(b?.w||1)*T,(b?.d||1)*T,"#ff8a5c");g.globalAlpha=1;}}
      else if(ui.tool==="martelo"&&ui.build&&!W().moving){const [x,y]=front(),b=BUILD[ui.build],ok=canBuild(x,y);g.globalAlpha=.35+.12*Math.sin(q.t*6);q.px(x*T,(y-(b?.d||1)+1)*T,(b?.w||1)*T,(b?.d||1)*T,ok?"#a8ff8c":"#ff6a5c");g.globalAlpha=1;}
      else if(/enxada|regador|sementes/.test(ui.tool)&&!W().moving){const [x,y]=front(),k=probe(x,y);if(/till|water|plant/.test(k||"")){const c="#ffffff";g.globalAlpha=.75;for(const [a,b,w,h] of [[1,1,6,2],[1,1,2,6],[17,1,6,2],[21,1,2,6],[1,21,6,2],[1,17,2,6],[17,21,6,2],[21,17,2,6]])q.px(x*T+a,y*T+b,w,h,c);g.globalAlpha=1;}}},
    ents(E,q,m){if(m.casa){clock=q.t;CA()?.draw.ents(E,q,m);resEnts(E,q,m);return;}
      const ROW=q.D?.ROW||ROWS(),g=q.g,t=q.t,P=q.P;
      for(let y=Math.max(0,q.y0-1);y<=Math.min(m.h-1,q.y1+4);y++)for(const e of ROW[y]||[]){if(e.x<q.x0-4||e.x>q.x1+3||!e.a)continue;
        const X=e.x*T-e.a[4]+e.dx-(e.cx&&e.a[6]>1?12:0),Y=(e.y+1)*T-e.a[5]+(e.dy||0),z=(e.y+1)*T-(e.crop?4:e.under?1.2:.5);
        E.push({z,fn(){const s=shake.get(e.y*m.w+e.x);let o=0;if(s!=null){const k=t-s;if(k<.3)o=Math.round(Math.sin(k*46)*2.4*(1-k/.3));}else if(e.sway&&!q.L)o=Math.sin(t*1.4+e.x*.8+e.y)*.7;
          const hide=e.a[3]>58&&z>P.py+T&&X+8<P.px+22&&X+e.a[2]-8>P.px+2&&Y+6<P.py+18&&Y+e.a[3]-8>P.py-20;if(hide)g.globalAlpha=.45;
          let a=e.a;if(e.fire)a=AT["fogueira"+(q.L?0:Math.floor(t*6+e.x)%2)];if(e.obj?.o==="portao"&&P.x===e.x&&P.y===e.y)a=AT.cporta1;q.spr(a,X+o,Y);
          if(e.fruit)for(const [fx_,fy] of [[14,18],[34,14],[24,28],[44,26],[10,32],[36,38]]){q.px(X+fx_-1,Y+fy-1,7,7,"#2c1b18");q.px(X+fx_,Y+fy,5,5,e.fruit);q.px(X+fx_,Y+fy,2,2,"#ffffff");}
          if(e.obj?.o==="aspersor"&&!q.L)for(let i=0;i<8;i++){const k=(t*1.2+i/8)%1,an=i*.785+t;q.px(e.x*T+12+Math.cos(an)*k*30,e.y*T+8+Math.sin(an)*k*18-Math.sin(k*Math.PI)*10,2,2,"#bfeaff");}
          g.globalAlpha=1;if(e.ripe&&!q.L&&(t*.6+e.x*.37)%1<.25)q.star(e.x*T+18,e.y*T-4);const h=hits.get(e.y*m.w+e.x);if(h&&t-h.t<2.2){q.px(e.x*T+(e.a[6]>1?12:0)-1,(e.y+1)*T+1,26,5,"#181a24");q.px(e.x*T+(e.a[6]>1?12:0),(e.y+1)*T+2,Math.round(24*(1-h.n/h.max)),3,"#ffd23f");}}});}
      resEnts(E,q,m);
      if(m.id==="sitio-norte"&&PR("matriz")&&!q.L){for(let i=0;i<16;i++){const k=(t*.16+i*.137)%1,an=i*2.4+t*.25;E.push({z:43*T,fn(){g.globalAlpha=Math.sin(k*Math.PI)*.9;q.px(42*T+Math.cos(an)*(50+i*8),42*T-k*150+Math.sin(an)*30,2,2,i%3?"#8cf4d8":"#d0b0ff");g.globalAlpha=1;}});}}
      if(q.D)return;for(const f of fx){const k=t-f.t;if(f.k==="fall"){const a=f.a;E.push({z:f.y*T+T+2,fn(){const X=Math.round(f.x*T+f.w*12-q.cam.x),Y=Math.round((f.y+1)*T-6-q.cam.y),an=Math.min(1.5,Math.pow(k/.55,2.2)*1.5)*f.d;g.save();g.translate(X,Y);g.rotate(an);g.translate(-X,-Y);g.globalAlpha=k>.6?Math.max(0,1-(k-.6)/.3):1;q.spr(a,f.x*T-a[4]+f.dx,(f.y+1)*T-a[5]);g.restore();g.globalAlpha=1;}});}
        else if(f.k==="drop"){E.push({z:1e7,fn(){const u=Math.min(1,k/1.1),x=f.x*T+12+f.o*18*Math.min(1,k*3),y=f.y*T-Math.sin(Math.min(1,k*2.4)*Math.PI)*16-(k>.6?(k-.6)*26:0)-6;g.globalAlpha=u>.8?(1-u)*5:1;if(f.img){if(f.img.complete&&f.img.naturalWidth)g.drawImage(f.img,Math.round(x-13-q.cam.x),Math.round(y-13-q.cam.y),26,26);}else q.spr(AT["ic_"+f.ic],x-13,y-13);g.font="800 11px system-ui";g.textAlign="left";const X=Math.round(x+9-q.cam.x),Y=Math.round(y+8-q.cam.y);g.lineWidth=3;g.strokeStyle="#181a24";g.strokeText("+"+f.n,X,Y);g.fillStyle="#fff";g.fillText("+"+f.n,X,Y);g.globalAlpha=1;}});}}
      const tt=t;fx=fx.filter(f=>tt-f.t<(f.k==="fall"?.9:1.1));clock=t;
    }};
  let clock=0;const ROWS=()=>ROW;
  const dust=(x,y,cols,n=9,up=60)=>{if(lite())return;for(let i=0;i<n;i++)W().at(x*T+12+(Math.random()-.5)*16,y*T+14,{vx:(Math.random()-.5)*70,vy:-20-Math.random()*up,g:170,l:0,life:.4+Math.random()*.3,c:pick(cols),s:1+i%3});};
  const DUST={wood:["#d9a468","#946038","#f4d8a4"],stone:["#c8c2ba","#847e80","#ffffff"],leaf:["#c4dc6c","#66883a","#8ed058"],dirt:["#9c6a46","#66402c","#b8845a"],water:["#bfeaff","#5fb4ea","#ffffff"]};
  const pop=(x,y,ic,n,o=0,img=null)=>fx.push({k:"drop",x,y,ic,n,o,img,t:clock});

  /* ---------- ferramentas ---------- */
  const ui={tool:"mao",seed:"",build:"cerca",bcat:"util",water:20,modal:""};
  const wmax=()=>PR("regador")?90:S.cells["o:poco"]?45:20;
  /* os 9 quadrados em volta (os de Prestígio trabalham em 3 × 3) */
  const nine=(x,y,on)=>{const o=[[x,y]];if(on)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(i||j)o.push([x+i,y+j]);return o;};
  const front=()=>{const p=W().pos,d=BD.DIRS[p.face];return [p.x+d[0],p.y+d[1]];};
  const inMap=(m,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h;
  function canTill(x,y){const m=W().cur,k=y*m.w+x;if(!inMap(m,x,y)||m.solid[k]||m.keep[k]||m.warps.has(k)||m.stair[k]||cell(x,y)&&cell(x,y).t!=="x")return false;return isOut(m)?(m.mat[k]===6&&x>4&&y>4&&x<m.w-5&&y<m.h-5):m.mat[k]===3;}
  function canBuild(x,y){const m=W().cur,b=BUILD[ui.build];if(!b||!isOut(m))return false;for(let j=0;j<(b.d||1);j++)for(let i=0;i<(b.w||1);i++){const a=x+i,c=y-j,k=c*m.w+a,v=inMap(m,a,c)&&cell(a,c);if(!inMap(m,a,c)||m.solid[k]||m.warps.has(k)||m.acts.has(k)||m.stair[k]||![3,4,5,6].includes(m.mat[k])||(v&&v.t!=="x")||a<5||c<5||a>m.w-6||c>m.h-5)return false;
      if([[0,-1],[0,-2]].some(([p,q])=>m.warps.get((c+q)*m.w+a+p)?.door)||(b.path?0:[...W().peers.filter(o=>o.map===m.id),W().pos].some(o=>o.x===a&&o.y===c)))return false;}return true;}
  function removable(x,y){const v=cell(x,y);if(v&&["q","p","o"].includes(v.t))return [x,y,v];const o=OCC.get(y*W().cur.w+x);if(o?.obj)return [o.x,o.y,o.obj];if(o?.kind==="muda")return [o.x,o.y,cell(o.x,o.y)];return null;}
  /* o que o botão A faz neste quadrado */
  function probe(x,y){
    const m=W().cur;if(!inMap(m,x,y))return null;const k=y*m.w+x,o=OCC.get(k),v=cell(x,y);
    if(ui.tool==="martelo")return canBuild(x,y)?"build":null;
    if(ui.tool==="pa"&&removable(x,y))return "remove";if(ui.tool==="pa"&&m.dig&&nodeUsed("s"+m.nodes.findIndex(q=>q.k==="garrafa"))&&!nodeUsed("tesouro")&&digSpot(m).join()===x+","+y)return "dig";
    if(o&&!o.obj&&o.kind!=="muda")return "hit";
    if(v?.t==="c"){if(grown(v,x,y)>=durOf(v))return "harvest";return ui.tool==="pa"||wetNow(v,x,y)?null:"water";}
    if(v?.t==="q"){if(ui.tool==="mao")return null;if(ui.tool==="regador")return wetNow(v,x,y)?null:"water";return "plant";}
    if(m.wet?.[k]&&ui.tool==="regador"&&ui.water<wmax())return "fill";
    if((ui.tool==="enxada"||ui.tool==="sementes")&&canTill(x,y))return "till";
    return null;
  }
  const HINT={hit:o=>({machado:"Cortar",picareta:"Quebrar",foice:"Roçar",mao:"Colher"})[HIT[o?.kind]?.[0]]||"Limpar",harvest:"Colher",water:"Regar",plant:"Plantar",till:"Arar",fill:"Encher o regador",build:"Construir",remove:"Tirar",dig:"Cavar"};
  const ACTN={correio:"Correio",mural:"Mural",poco:"Encher o regador",canteiro:"Canteiro",pomar:"Árvore",apricorn:"Árvore",forja:"Forja",celeiro:"Celeiro",obra:"Obra",terreno:"Terreno",espantalho:"Olhar",spring:"Beber",posto:"Ver o posto",cesto:"Cesto",prest:"Ver a obra",moinho:"Moinho",feira:"Feira",matriz:"Matrix",ancia:"Tocar",termas:"Entrar",fadas:"Olhar",lapida:"Lapidar",farol:"Farol",lote:"Ver o lote",creche:"Creche",ninho:"Ninho",brincar:"Brincar",coleta:"Usar",estatua:"Tocar"};
  function hit(o){
    const [tool,max0,drop,snd,luck]=HIT[o.kind]||HIT.mato,m=W().cur,k=o.y*m.w+o.x,max=Math.max(1,S.cells["o:celeiro"]?Math.ceil(max0/2):max0);
    W().swing(tool,()=>{
      const h=hits.get(k)||{n:0,max};h.max=max;h.n+=PR("equip")&&/machado|picareta/.test(tool)?2:1;h.t=clock;hits.set(k,h);shake.set(k,clock);noise(snd);const big=/^(tree|pine)$/.test(o.kind);dust(o.x+(o.w>1?.5:0),o.y,DUST[snd]);if(big)dust(o.x+.5,o.y-2,DUST.leaf,7,20);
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
    W().swing("regador",()=>{noise("water");const p=W().pos,[dx,dy]=BD.DIRS[p.face],c={};const Q=PR("regador")?nine(x,y,1):Array.from({length:S.cells["o:poco"]?3:1},(_,i)=>[x+dx*i,y+dy*i]);for(const [i,[a,b]] of Q.entries()){if(ui.water<1)break;const v=cell(a,b);if(!isSoil(v)||(i&&wetNow(v,a,b)))continue;c[key(a,b)]=v.t==="c"?{...v,g:Math.round(grown(v,a,b)),u:now(),w:now()+WET}:{t:"q",w:now()+WET};ui.water--;dust(a,b,DUST.water,6,20);}
      keepW();if(Object.keys(c).length){change(c);tally("regar",Object.keys(c).length);}hud();});
  }
  const keepW=()=>{try{localStorage.setItem("hh-sitio-agua",ui.water);}catch(e){}};
  function fill(){W().swing("regador",()=>{ui.water=wmax();keepW();noise("water");hud();W().emote("💧");});}
  function plant(x,y){
    const c=crop(ui.seed);if(!c||ui.tool!=="sementes"){setTool("sementes");ui.did="";return;}
    if(planted()>=cap()){W().say("",[`O campo já tem ${cap()} plantas. Colha algumas, ou reforme o chalé e o celeiro para caber mais.`]);return;}
    if(money()<c.cost){W().say("",[`Faltam sementes: ${c.name} custa ₽ ${c.cost}.`]);return;}
    W().swing("sementes",()=>{const v=cell(x,y);if(v?.t!=="q")return;noise("dirt");trainer().money=money()-c.cost;hud();change({[key(x,y)]:{t:"c",c:ui.seed,g:0,u:now(),w:v.w||0,b:A().myName().slice(0,18)}}).then(ok=>{if(!ok)trainer().money=money()+c.cost;else tally("plantar");save();hud();});});
  }
  /* ---------- achados do dia: cada treinador pega os seus ---------- */
  const mine_=()=>{const t=trainer(),d=today();if(t.sitioDia?.d!==d)t.sitioDia={d,no:[],n:{},ok:[]};return t.sitioDia;};
  const nodeUsed=id=>mine_().no.includes(id),nodeUse=id=>{mine_().no.push(id);try{saveState();}catch(e){}refresh();};
  const digSpot=m=>{const s=String(A()?.me?.()||"x");let q=0;for(const c of s)q=(q*31+c.charCodeAt(0))|0;return m.dig[Math.floor(h2(dayN(),q&4095,71)*m.dig.length)];};
  const okItem=k=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"||POKEAPI_ITEM_BY_SLUG.has(k);
  const NODE={pena:{t:"mao",L:["pretty-feather","sharp-beak","pretty-feather","silk-scarf","health-feather","swift-feather"],s:"leaf",v:"Colher"},mel:{t:"mao",st:["mel",2,3],s:"leaf",v:"Colher"},cogu:{t:"mao",L:["tiny-mushroom","tiny-mushroom","big-mushroom","tiny-mushroom","big-root","balm-mushroom"],s:"leaf",v:"Colher"},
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
    const c=crop(v.c);(f=>f())(()=>{noise("leaf");dust(x,y,DUST.leaf,10,50);change({[key(x,y)]:{t:"q",w:v.w||0}}).then(ok=>{if(!ok)return;tally("colher");if(!c){sfx("coin");return;}const pk=perks(),{n,stolen}=WK.yieldOf(c.y,{late:lateOf(v,x,y),scare:scare(),banana:pk.banana,guard:pk.guard});if(stolen)W().say("",["Algum bicho beliscou esta planta: sobrou só uma fruta. Um espantalho no campo espanta os ladrões."]);
      if(c.store){change({},{[c.store]:n}).then(q=>{if(q)pop(x,y,c.store,n);hud();});sfx("coin");return;}
      if(c.custom){try{window.hhTrainerInventory?.add({name:c.name,icon:c.icon||"🌱",category:"other",desc:c.desc||"Colhido no Sítio do Chalé.",price:Math.round(Number(c.cost||0)/2)},n);}catch(e){}save();pop(x,y,"sementes",n);sfx("coin");}else give(v.c,n,x,y);});});
  }
  function till(x,y){W().swing("enxada",()=>{const c={};for(const [a,b] of nine(x,y,PR("equip")))if(canTill(a,b)){c[key(a,b)]={t:"q"};dust(a,b,DUST.dirt,6);}if(!Object.keys(c).length)return;noise("dirt");change(c);});}
  function pay(c){for(const k in c)if((S.store[k]||0)<c[k]){W().say("",[`Falta ${MN[k].toLowerCase()}: precisa de ${c[k]} e o celeiro tem ${S.store[k]||0}.`]);return null;}const i={};for(const k in c)i[k]=-c[k];return i;}
  function build(x,y,txt){
    const b=BUILD[ui.build],k=ui.build;if(!canBuild(x,y))return;const i=pay(b.c);if(!i)return;
    if(k==="placa"&&txt==null){askText("O que escrever na placa?",60,s=>build(x,y,s||"…"));return;}
    W().swing("martelo",()=>{if(!canBuild(x,y))return;noise(b.c.pedra?"stone":b.path?"dirt":"wood");dust(x,y,DUST[b.c.pedra?"stone":b.path?"dirt":"wood"],7);
      change({[key(x,y)]:k==="muda"?{t:"m",a:now(),n:pick(["tree0","tree1","tree2","tree3","pine0","pine2"])}:{t:b.path?"p":"o",o:k,...(k==="placa"?{x:txt.slice(0,60)}:{})}},Object.keys(i).length?i:null).then(hud);});
  }
  /* quadrado limpo: sem isto, a pedra ou o tronco que existia ali antes voltaria. O dia evita mato novo hoje */
  const bare=()=>isOut(W().cur)?{t:"x",d:dayN()}:null;
  function remove(x,y){const r=removable(x,y);if(!r)return;const [a,b,v]=r,c=v.t==="m"?{pinha:1}:BUILD[v.o]?.c||{};W().swing(ui.tool==="martelo"?"martelo":"pa",()=>{if(cell(a,b)!==v)return;noise(v.t==="o"?"wood":"dirt");dust(x,y,DUST.dirt);change({[key(a,b)]:bare()},Object.keys(c).length?{...c}:null).then(ok=>{if(ok){let n=0;for(const q in c)pop(a,b,q,c[q],n++-.5);}hud();});});}
  function info(o,x,y){
    if(o?.kind==="muda"){W().say("",["Uma muda crescendo. Vira árvore em uns dois dias."]);return true;}
    const v=o?.obj;if(v){if(v.o==="placa")W().say("Placa",[v.x||"…"]);else if(v.o==="fogueira")W().say("",["O fogo estala. Que quentinho…"],()=>W().emote("😄"));else if(v.o==="espantalho")W().say("",["O espantalho está de olho no campo."]);else if(v.o==="aspersor")W().say("",["Rega sozinho os quadrados em volta."]);else return false;return true;}
    const c=cell(x,y);if(c?.t==="c"){W().say("",[`${A().cropName(c.c)}${c.b?`, plantado por ${c.b}`:""}. Falta ${left(c,x,y)}.`]);return true;}return false;
  }
  function use(m,x,y,a){
    if(a)return actOn(a,x,y);const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y);if(r){pet(r);return true;}
    const k=probe(x,y),o=OCC.get(y*m.w+x);if(!k)return info(o,x,y);ui.did=k;
    ({hit:()=>hit(o),harvest:()=>harvest(x,y),water:()=>water(x,y),plant:()=>plant(x,y),till:()=>till(x,y),fill,build:()=>build(x,y),remove:()=>remove(x,y),dig:()=>dig(x,y)})[k]();return true;
  }

  /* ---------- lugares do sítio ---------- */
  const time=ms=>{const m=Math.ceil(ms/6e4);return m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`;};
  async function run(f){try{await f();}catch(e){toast(e.message||String(e));}refresh();hud();try{W().tell("home",{});}catch(e){}}
  function actOn(a,x,y){
    const c=A(),s=c.state,i=a.i;c.ui.rect=null;
    if(a.t==="poco"){if(ui.water>=wmax()){W().say("",["O regador já está cheio."]);return true;}ui.tool="regador";fill();return true;}
    if(a.t==="spring"){W().say("",["Uma nascente de água doce. Dá até para ver o fundo."],()=>W().emote("😄"));return true;}
    if(a.t==="espantalho"){W().say("",["O espantalho guarda a horta. Dizem que ele pisca quando ninguém está olhando…"]);return true;}
    if(a.t==="correio"){if(s.mail[c.myKey()]===c.BRT().day){W().say("",["A caixa está vazia. O carteiro passa de novo amanhã."]);return true;}
      run(async()=>{await c.openMail();const g=c.ui.mailGift;if(g)W().got(itemImg(g.slug),[`Carta para ${c.myKey()}! Dentro tinha ${c.itemName(g.slug)} ×${g.n}${g.money?` e ₽ ${g.money}`:""}.`]);});return true;}
    if(a.t==="mural"){muralModal();return true;}
    if(a.t==="posto"){const P=WK.POSTS[a.v],L=s.residents.filter(r=>r.trab?.k===a.v).map(r=>r.name);W().say(P.n,[L.length?`${L.join(" e ")} ${L.length>1?"cuidam":"cuida"} daqui.${s.residents.filter(r=>r.trab?.k===a.v).map(r=>{const q=c.nextOf(r);return q?` ${r.name} traz ${q.name} em ${time(Math.max(0,q.at-now()))}.`:"";}).join("")}`:`Ninguém trabalha aqui ainda. Este posto dá ${P.give}.`],v=>{if(v==="y")c.openOver("trabalho");},[["y","Escolher quem trabalha"],["n","Agora não"]]);return true;}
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
      if(now()>=q.next){shake.set(y*W().cur.w+(x-1),clock);shake.set(y*W().cur.w+x,clock);noise("leaf");dust(x,y-2,DUST.leaf,14,20);run(()=>ap?c.harvestTree(i):c.harvestOrchard(i));return true;}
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
    const s=A()?.state;if(!s)return;const AK=A().acad?.all?.()||[],live=[...s.residents.filter(r=>!r.job),...[...AK,...(A().lab?.mons?.()||[])].filter((q,i,L)=>!s.residents.some(r=>r.key===q.key)&&L.findIndex(z=>z.key===q.key)===i).map(q=>({...q,owner:q.by,ownerName:q.byName}))],ids=new Set(live.map(r=>r.key));RS=RS.filter(q=>ids.has(q.key));
    live.forEach((r,i)=>{const h=homeOf(r,i);let q=RS.find(z=>z.key===r.key);if(q&&q.map===h[0]&&q.at===h.join()){q.r=r;return;}
      if(!q){q={key:r.key,i,dir:"left",wait:Math.random()*3,job:20+Math.random()*30,im:null};const im=new Image();if(/^https?:/.test(r.img||""))im.crossOrigin="anonymous";im.onload=()=>{q.im=W().crop(im,38);};if(r.img)im.src=r.img;RS.push(q);}
      Object.assign(q,{r,at:h.join(),map:h[0],hx:h[1],hy:h[2],hr:h[3],tool:h[4]||"",box:h[5]||null,mv:null,x:h[1],y:h[2]});const m=W().map(h[0]),L=[];for(let y=h[2]-3;y<=h[2]+3;y++)for(let x=h[1]-4;x<=h[1]+4;x++)if(m&&x>0&&y>0&&x<m.w&&y<m.h&&m.reach[y*m.w+x]&&!m.solid[y*m.w+x]&&!m.warps.has(y*m.w+x)&&(!h[5]||x>=h[5][0]&&y>=h[5][1]&&x<=h[5][2]&&y<=h[5][3])&&!RS.some(z=>z!==q&&z.map===h[0]&&z.x===x&&z.y===y))L.push([x,y]);if(L.length)[q.x,q.y]=L[Math.floor(h2(i,h[1],41)*L.length)];q.px=q.x*T;q.py=q.y*T;});
  }
  /* onde cada morador fica: no posto, no campo, ou descansando dentro de casa */
  const POST={rancho:["sitio",16,55,3,"🥛"],pomar:["sitio",27,24,5,"🍎"],apiario:["sitio",38,26,3,"🍯"],mina:["sitio",29,19,3,"⛏️"],mata:["sitio",12,33,5,"🪵"],regar:["sitio",56,48,9,"💧"],colher:["sitio",56,48,9,"🧺"],plantar:["sitio",56,48,9,"🌱"],cozinha:["sitio-casa",7,6,3,"🍳"]};
  /* na Academia: quem vê TM senta na frente do telão, os outros ficam nos tatames */
  const MATS_=[[10,9],[13,10],[16,9],[19,10],[12,11],[18,11]];
  const LABS_=[[14,7],[17,7],[15,12],[6,8],[7,11],[12,12]];
  function homeOf(r,i){const lm=A()?.lab?.mons?.()||[],li=lm.findIndex(q=>q.key===r.key);if(li>=0){const q=LABS_[li%6];return ["sitio-lab",q[0],q[1],2,"🔬"];}const ac=A()?.acad?.info?.(r.key);if(ac){const n=A().acad.all().filter(q=>(q.k==="tv")===(ac.k==="tv")).findIndex(q=>q.key===r.key);if(ac.k==="tv")return ["sitio-academia",3+n%3,8,1,"📺",[3,7,6,9]];const q=MATS_[n%6];return ["sitio-academia",q[0],q[1],2,ac.k==="abil"?"✨":"💪",[9,8,19,12]];}const pn=A()?.pens?.().findIndex(d=>d.a===r.key||d.b===r.key);if(pn>=0)return ["sitio",pn?40:37,53,2,A().pens()[pn].ok?"❤️":"",SM.CRB];const k=r.trab?.k;if(POST[k])return POST[k];const q=h2(i+3,Math.floor(now()/(3*H)),9),nt=dayTk()==="night",L=[...(A()?.state?.build?.toca?["sitio-toca"]:[]),...SM.LOTS.map((_,j)=>A()?.state?.lots?.[j]?.o==="toca"?"sitio-toca-"+j:"").filter(Boolean)];return q<(nt?.8:.35)?(L.length?[L[i%L.length],10,9,7]:["sitio-casa",8,21,5]):["sitio",50,36,16];}
  const leader=()=>{const me=window.hhParty?.id?.()||"";return !(W().peers||[]).some(o=>o.id<me);};
  function stepRes(dt,m){
    for(const q of RS){if(q.map!==m.id)continue;
      if(q.mv){q.k+=dt/.34;const k=Math.min(1,q.k);q.px=(q.x+(q.mv.x-q.x)*k)*T;q.py=(q.y+(q.mv.y-q.y)*k)*T;if(k>=1){q.x=q.mv.x;q.y=q.mv.y;q.mv=null;}continue;}
      // Pokémon de Água rega sozinho o que estiver seco por perto
      q.job-=dt;if(q.job<0&&m.id==="sitio"&&!role("regar")&&!q.r.trab){q.job=26+Math.random()*30;if((q.r.types||[]).includes("Water")&&leader()){let b=null,bd=12;for(const kk in S.cells){const v=S.cells[kk];if(v.t!=="c"||kk[0]!=="s")continue;const [x,y]=kk.slice(2).split(",").map(Number),d=Math.abs(x-q.x)+Math.abs(y-q.y);if(d<bd&&!wetNow(v,x,y)){b=[x,y,v];bd=d;}}if(b&&on){const [x,y,v]=b;q.wat=clock;q.wx=x;q.wy=y;q.e="💧";q.et=clock;change({[key(x,y)]:{...v,g:Math.round(grown(v,x,y)),u:now(),w:now()+WET}});continue;}}}
      q.wait-=dt;if(q.wait>0)continue;q.wait=.2+Math.random()*2.6;const home=Math.abs(q.x-q.hx)+Math.abs(q.y-q.hy)>q.hr,d=home&&Math.random()<.75?(Math.abs(q.x-q.hx)>Math.abs(q.y-q.hy)?(q.x>q.hx?"left":"right"):(q.y>q.hy?"up":"down")):pick(["up","down","left","right"]);
      const n=BD.canGo(m,q.x,q.y,d);if(d==="left"||d==="right")q.dir=d;if(n&&(!q.box||n.x>=q.box[0]&&n.y>=q.box[1]&&n.x<=q.box[2]&&n.y<=q.box[3])&&!n.warp&&!n.hop&&!m.warps.has(n.y*m.w+n.x)){q.mv=n;q.k=0;if(Math.random()<.6)q.wait=0;}
    }
  }
  function pet(q){q.joy=clock;q.e="❤️";q.et=clock;q.wait=2.5;sfx("select");const t=trainer(),d=today(),mine=q.r.owner===A().me();let more="";
    if(mine){const c=t.sitioPet=t.sitioPet?.d===d?t.sitioPet:{d,k:[]};if(!c.k.includes(q.r.mon)){c.k.push(q.r.mon);const p=(state.pokemon||[]).find(z=>z.id===q.r.mon);if(p){try{window.hhLife?.addHappy(p,1);more=" Felicidade +1.";}catch(e){}save();}}}
    W().say(q.r.name,[pick([q.r.trab?`${q.r.name} parou o serviço um minutinho para te ver.`:`${q.r.name} está adorando o sítio.`,`${q.r.name} se encostou em você.`,`${q.r.name} fez uma dancinha!`])+more,...(z=>z?[`Próxima entrega: ${z.name} em ${time(Math.max(0,z.at-now()))}.`]:[])(A().nextOf(A().state.residents.find(z=>z.key===q.key))),...(z=>z?[`${z.k==="tv"?"Assistindo ao TM de":"Treinando"} ${z.w}: aula ${z.n} de ${z.req}. Aprende em ${time(Math.max(0,z.end-now()))}.`]:[])(A().acad.info(q.key))]);}

  /* ---------- pedido do dia ---------- */
  function order(){const d=dayN(),q=h2(d,5,21),pr=PRIZE[Math.floor(h2(d,6,22)*PRIZE.length)];if(q<.5){const C=A().CROPS.slice(0,6),c=C[Math.floor(h2(d,7,23)*C.length)];return {slug:c.slug,n:4+Math.floor(h2(d,8,24)*5),pr,d};}const k=["madeira","pedra","fibra"][Math.floor(h2(d,7,23)*3)];return {mat:k,n:15+5*Math.floor(h2(d,8,24)*5),pr,d};}
  const orderDone=()=>S.cells["o:pedido"]?.d===dayN();
  async function deliver(){const o=order(),c=A();if(orderDone())return;if(o.slug&&c.ownQ(o.slug)<o.n){toast(`Você tem ${c.ownQ(o.slug)} de ${o.n}.`);return;}if(o.mat&&!can({[o.mat]:o.n})){toast("O celeiro ainda não tem o bastante.");return;}const i=o.mat?{[o.mat]:-o.n}:null;
    if(on&&ui.modal)closeModal();const ok=await change({"o:pedido":{t:"pd",d:o.d,b:c.myName().slice(0,18)}},i);if(!ok)return;if(o.slug){c.spendItem(o.slug,o.n);save();}c.give(o.pr[0],o.pr[1]);const m_=`Pedido entregue! Em troca, você ganhou ${c.itemName(o.pr[0])} ×${o.pr[1]}.`;if(on&&!hidden())W().got(itemImg(o.pr[0]),[m_]);else{sfx("level");toast(m_);}hud();}

  /* ---------- pesca e surf ---------- */
  const team=()=>(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team");
  function surfer(){const p=team().find(p=>(p.moves||[]).some(q=>String(q?.name||"").trim().toLowerCase()==="surf"));if(!p)return null;let id=0;try{id=Number(officialPokedexId(p))||0;}catch(e){}return {id:/mega|gmax|alola|galar|hisui|paldea/i.test(p.name||"")?0:id,shiny:!!p.shiny,name:p.name,url:A()?.pImg?.(p)||p.imageUrl||""};}
  const EX=()=>window.hhExplore,vidaPill=()=>EX()?.hpNow?`<span class="st8-vida" title="Sua Vida, a mesma da Aventura. Pescar gasta ${EX().fishVida()}">${window.hhIcons?.svg("heart",24)||""}<b>${Math.floor(EX().hpNow())}/${EX().maxHp()}</b></span>`:"";
  let lastFish=[];
  function fished(){const FS=window.hhLoot.FISH;tally("pescar");const r=window.hhLoot?.roll({source:"fish",luck:(S.cells["o:pier"]?.t?.length?FS.pier:0)+(PR("farol")?dayTk()==="night"?FS.farolN:FS.farol:0),avoid:lastFish,ok:k=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"||POKEAPI_ITEM_BY_SLUG.has(k)});if(!r||Math.random()>FS.chale){const n=1;change({},{madeira:n}).then(ok=>{if(ok){const p=W().pos;pop(p.x,p.y-1,"madeira",n);hud();}});W().say("",["Só um galho molhado. Pelo menos serve de lenha."]);return;}lastFish=[r.slug,...lastFish].slice(0,5);A().give(r.slug,r.n);W().got(itemImg(r.slug),[`Você pescou ${A().itemName(r.slug)}${r.n>1?` ×${r.n}`:""}!`]);}

  /* ---------- tela ---------- */
  let on=false,root=null,prev=null,iv=0;
  const icon=n=>{icon.c=icon.c||{};if(!root)make();if(icon.c[n])return icon.c[n];const im=icon.im=icon.im||Object.assign(new Image(),{src:document.querySelector('script[src*="sitio-v8"]')?"assets/world/atlas.png?v="+(W().version||""):"assets/world/atlas.png"});const a=AT[n];if(!a)return "";if(!im.complete||!im.naturalWidth){if(!icon.w){icon.w=1;im.addEventListener("load",()=>{hud();try{document.dispatchEvent(new CustomEvent("hh:sitio-icons"));}catch(e){}if(ui.modal)ui.repaint?.();});}return "";}const c=document.createElement("canvas"),k=Math.max(26,a[2],a[3]);c.width=c.height=k;const g=c.getContext("2d");g.drawImage(im,a[0],a[1],a[2],a[3],Math.round((k-a[2])/2),Math.round((k-a[3])/2),a[2],a[3]);return icon.c[n]=c.toDataURL();};
  const ico=(n,s=26)=>`<img src="${icon(n)}" alt="" width="${s}" height="${s}">`;
  const cropImg=s=>{const c=crop(s);return !c?ico("ic_sementes"):c.custom?`<i class="emo">${esc(c.icon||"🌱")}</i>`:c.store?ico("ic_"+c.store,30):`<img src="${esc(A().itemSprite(s))}" alt="" width="30" height="30">`;};
  const TOOLS=[["mao","Mão"],["enxada","Enxada"],["regador","Regador"],["sementes","Sementes"],["pa","Pá"],["martelo","Construir"]];
  const BCAT=[["chao","Caminhos",["cterra","cpedra","ctabua","ctijolo"]],["util","Úteis",["cerca","portao","lampiao","aspersor","espantalho","placa","muda"]],["flor","Plantas",["flor0","flor1","flor2","flor3","girassol","bush0","bush2","vaso"]],["deco","Enfeites",["banco","mesa","fogueira","barril","feno","arcoflor","fonte"]]];
  const SEEDS=()=>{const c=A(),mo=PR("moinho");return [...Object.keys(WK.GRAINS).filter(k=>WK.GRAINS[k].lv<=mo),...c.CROPS.map(q=>q.slug),...(c.state.customCrops||[]).map(q=>`c:${q.id}`)];};
  const mem=(k,v)=>{try{if(v==null)return localStorage.getItem("hh-sitio-"+k)||"";localStorage.setItem("hh-sitio-"+k,v);}catch(e){}return "";};
  function make(){
    root=document.createElement("div");root.className="st8";root.hidden=true;
    root.innerHTML=`<div class="w8-wrap"><div data-slot></div><div class="w8-top"><div class="w8-info"><b>Sítio</b></div><div class="w8-sky"></div><div class="st8-mats"></div><div class="w8-bar"></div></div><div class="st8-cats" hidden></div><div class="st8-build" hidden></div><div class="st8-hot"></div><div class="st8-modal" hidden></div><div class="st8-load"><i></i><b>Entrando no chalé…</b></div></div>`;
    document.body.appendChild(root);root.addEventListener("click",click);
    root.addEventListener("submit",e=>{e.preventDefault();const f=e.target.dataset.f,i=e.target.querySelector("input");if(f==="note"&&i.value.trim()){const v=i.value;closeModal();run(async()=>{await A().postMural(v);W().say("",["Recado pregado no mural!"]);});}if(f==="text"){const cb=ui.cb;closeModal();cb?.(i.value.trim());}});
    window.addEventListener("keydown",e=>{if(!on||hidden()||ui.pory||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||"")&&e.key!=="Escape")return;
      if(e.key==="Escape"){if(ui.modal){e.preventDefault();closeModal();}else if(ui.tool!=="mao")setTool("mao");return;}if(ui.modal)return;
      if(W().cur?.casa||W().talking)return;const i="123456".indexOf(e.key);if(i>=0&&e.key){e.preventDefault();tool(TOOLS[i][0]);}else if(e.key==="q"||e.key==="Q"){e.preventDefault();cycle(1);}else if(e.key==="["||e.key==="]"){e.preventDefault();cycleOpt(e.key==="]"?1:-1);}},true);
    /* roda do mouse: troca a ferramenta no mapa; em cima da faixa, corre a faixa */
    root.addEventListener("wheel",e=>{if(ui.modal||ui.pory||CA()?.editing||W().cur?.casa)return;const q=e.target.closest(".st8-build");if(q){if(!e.deltaX){q.scrollLeft+=e.deltaY;e.preventDefault();}return;}if(!e.target.closest(".st8-hot,.w8-cv")||e.ctrlKey||performance.now()-(ui.wh||0)<90||Math.abs(e.deltaY)<4)return;ui.wh=performance.now();e.preventDefault();cycle(e.deltaY>0?1:-1);},{passive:false});
    PORY=porySetup();
  }
  /* o mesmo Pory da exploração: PC, cura e venda, com a Vida da equipe e os "comprar de volta" que valem lá */
  let PORY=null;
  function porySetup(){const X=()=>window.hhExplore?.state||{};return window.hhPory?.({ui,X,save,render:hud,renderAll:()=>renderAll(),trainer,exp:()=>X().exp||null,invItems:()=>trainer().inventory?.items||[],itemSprite:s=>A().itemSprite(s),
    catalog:()=>typeof POKEAPI_ITEM_BY_SLUG==="undefined"?null:POKEAPI_ITEM_BY_SLUG,pImg:p=>A()?.pImg?.(p)||p.imageUrl||"",dexOf:p=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}},esc,sfx,blocked:()=>HOOKS.blocked()})||null;}
  const hidden=()=>document.body.classList.contains("ch7-open")||document.body.classList.contains("cg7-open")||!root||root.hidden;
  /* tocar na ferramenta que já está na mão guarda ela */
  function tool(k){setTool(ui.tool===k&&k!=="mao"?"mao":k);sfx("select");W().focus();}
  function setTool(k){if(!TOOLS.some(q=>q[0]===k))k="mao";ui.tool=k;if(k==="sementes"&&!crop(ui.seed))ui.seed=SEEDS()[0];mem("ferramenta",k);mem("semente",ui.seed||"");ui.see=1;hud();}
  function cycle(n){const i=TOOLS.findIndex(q=>q[0]===ui.tool);setTool(TOOLS[(i+n+TOOLS.length)%TOOLS.length][0]);sfx("select");}
  /* troca a semente ou a construção sem abrir nada: teclas [ e ] */
  function cycleOpt(n){const L=ui.tool==="sementes"?SEEDS():ui.tool==="martelo"?BCAT.find(q=>q[0]===ui.bcat)[2]:null;if(!L)return;const k=ui.tool==="sementes"?"seed":"build";ui[k]=L[(L.indexOf(ui[k])+n+L.length)%L.length];if(k==="seed")mem("semente",ui.seed);ui.see=1;sfx("select");hud();}
  /* ícones em pixel art da ficha */
  const P8=(n,z=32)=>window.hhIcons?.svg(n,z)||"";
  function hud(){
    if(!on||!root)return;const inC=!!W().cur?.casa;root.classList.toggle("inc",inC);const b=A().BRT(),wx=skyNow(),tk=dayTk();
    root.querySelector(".w8-info").innerHTML=`<b>${inC?esc(CA().here()?CA().title(CA().here()):W().cur.name):inGlass()?"Estufa":W().cur?.id==="sitio"?"Sítio":esc(W().cur?.name||"")}</b>${inC?"":`<small>${planted()}/${cap()} plantas</small>`}`;
    root.querySelector(".w8-sky").innerHTML=`<span title="${({rain:"Chuva: rega tudo sozinha",wind:"Vento",fog:"Neblina",clear:"Céu limpo",neve:wxAt(now())==="rain"?"Neve de Natal: hoje ela rega tudo sozinha":"Neve de Natal"})[wx]||""}">${P8(({rain:"rain",wind:"leaf",fog:"ex_cloud",neve:"flake"})[wx]||(tk==="night"?"moon":tk==="dusk"?"auto":"sun"),24)}</span><small>${String(b.h).padStart(2,"0")}:${String(b.m).padStart(2,"0")}</small>`;
    root.querySelector(".st8-mats").innerHTML=MATS.map(k=>`<span title="${MN[k]}">${ico("ic_"+k,26)}<b>${S.store[k]||0}</b></span>`).join("")+`<span title="Seu dinheiro">${P8("coin",24)}<b>${money().toLocaleString("pt-BR")}</b></span>`+vidaPill();
    const peers=(W().peers||[]).length;
    root.querySelector(".w8-bar").innerHTML=[["panel","house","Chalé",panelOn()],...(inC?[]:[["map","map","Mapa",W().miniOn()]]),["deco","sofa","Decorar"],...(PORY?[["pory","","Pory"]]:[]),["tempos","clock","Tempos"],["emote",peers?"people":"chat",peers?`Grupo ${peers+1}`:"Falar"],["run","it_shoes","Correr",W().running],["exit","door","Sair"]].map(([k,i,n,p])=>`<button type="button" data-st="${k}" ${k==="pory"?`class="py-call" title="Chamar o Pory: PC, cura, depósito do Chalé, trocas e venda"`:""} ${p!=null?`aria-pressed="${!!p}"`:""}><i>${i?P8(i):""}</i><span>${n}</span>${k==="pory"&&window.hhTrade?.count()?`<em class="py-dot">${window.hhTrade.count()}</em>`:""}</button>`).join("");
    root.querySelector(".st8-hot").innerHTML=TOOLS.map(([k,n],i)=>`<button type="button" data-st="tool" data-v="${k}" aria-pressed="${ui.tool===k}" aria-label="${n}" title="${n} (${i+1})">${k==="sementes"&&crop(ui.seed)?cropImg(ui.seed):ico("ic_"+k,34)}${k==="regador"?`<em><i style="width:${Math.round(100*ui.water/wmax())}%"></i></em>`:""}<small>${i+1}</small><b>${n}</b></button>`).join("");
    // faixa de cima: sementes ou construções, sempre à mão
    const q=root.querySelector(".st8-build"),out=isOut(W().cur),sd=ui.tool==="sementes"&&(out||inGlass()),sh=ui.tool==="martelo"&&out;q.hidden=!sh&&!sd;root.classList.toggle("bld",sh||sd);root.classList.toggle("cats",sh);
    const ct=root.querySelector(".st8-cats");ct.hidden=!sh;if(sh)ct.innerHTML=BCAT.map(([k,n])=>`<button type="button" data-st="bcat" data-v="${k}" aria-pressed="${ui.bcat===k}">${n}</button>`).join("");
    if(sd||sh){const x=q.scrollLeft;
      q.innerHTML=sd?SEEDS().map(s=>{const c=crop(s);return `<button type="button" data-st="pickseed" data-v="${esc(s)}" class="${money()<c.cost?"no":""}" aria-pressed="${ui.seed===s}">${cropImg(s)}<b>${esc(c.name.replace(/ Berry$/,""))}</b><small>₽ ${c.cost} · ${String(Math.round(durOf({c:s})/H*10)/10).replace(".",",")}h</small></button>`;}).join("")
        :BCAT.find(z=>z[0]===ui.bcat)[2].map(k=>{const o=BUILD[k],c=Object.entries(o.c),ok=c.every(([m,n])=>(S.store[m]||0)>=n);return `<button type="button" data-st="build" data-v="${k}" class="${ok?"":"no"}" aria-pressed="${ui.build===k}">${ico(o.path?k+"0":k==="cerca"?"cpost":k==="portao"?"cporta0":k==="fogueira"?"fogueira0":k==="muda"?"muda0":k,38)}<b>${o.n}</b><small>${c.length?c.map(([m,n])=>`${ico("ic_"+m,16)}${n}`).join(" "):"grátis"}</small></button>`;}).join("");
      root.style.setProperty("--tray",q.offsetHeight+"px");q.scrollLeft=x;if(ui.see){ui.see=0;const b=q.querySelector('[aria-pressed="true"]');if(b)q.scrollLeft=b.offsetLeft-(q.clientWidth-b.offsetWidth)/2;}}
  }
  function modal(title,html,re){ui.modal=title;ui.repaint=re||null;const q=root.querySelector(".st8-modal");q.hidden=false;q.innerHTML=`<div class="st8-card" role="dialog" aria-label="${esc(title)}"><header><b>${esc(title)}</b><button type="button" data-st="close" aria-label="Fechar">✕</button></header>${html}</div>`;W().stop();q.querySelector("button[data-st]:not([data-st=close]):not([disabled]),input")?.focus({preventScroll:true});}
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
  function temposModal(){const L=A().clocks(),tp=window.hhTempo,g=tp?.get();
    modal("Tempos",`<section class="st8-clk"><h4>Próximas entregas</h4>${L.length?L.map(q=>`<button type="button" data-st="clk" data-v="${q.tab}" class="${q.ok?"ok":""}">${q.h}<span><b>${esc(q.t)}</b><small>${esc(q.sub)}</small>${q.from&&!q.ok?`<i class="bar"><i style="width:${Math.max(2,Math.min(100,Math.round(100*(now()-q.from)/Math.max(1,q.at-q.from))))}%"></i></i>`:""}</span>${clkT(q)}</button>`).join(""):"<p>Nada em andamento agora.</p>"}</section>${tp?tp.html():""}`,temposModal);}
  function paintClk(){let d=false;for(const e of root.querySelectorAll(".st8-modal .ch7-t")){const t=Number(e.dataset.end)-now();if(t>0)e.textContent=time(t);else if(e.textContent!=="pronto")d=true;}if(d&&ui.modal==="Tempos"){const c=root.querySelector(".st8-card"),y=c.scrollTop;temposModal();root.querySelector(".st8-card").scrollTop=y;}}
  /* entregas dos postos chegando enquanto se joga */
  async function deliverPosts(){const L=await A().settle();const K=await A().acad.sync(),LK=await A().lab.sync();if(!on)return;if(LK.length){syncRes();W().call(LK.map(q=>`<b>${esc(q.t)}</b> ${esc(q.sub)}`).join("<br>"),"",null,9000);}if(K.length){syncRes();const F=K.filter(q=>q.end);if(F.length)W().call(F.map(q=>`<b>${esc(q.name)}</b> aprendeu ${esc(q.w)}!`).join("<br>"),"",null,9000);}if(!L?.length)return;for(const g of L){const q=RS.find(z=>z.key===g.key);if(q){q.joy=clock;q.e="🎁";q.et=clock;}}
    const nm=k=>WK.PN[k]||MN[k]||A().itemName(k.slice(1)+"-berry");W().call(L.slice(0,3).map(g=>`<b>${esc(g.name)}</b> trouxe ${[...Object.entries(g.store).map(([k,n])=>`${esc(nm(k))} ×${n}`),...Object.entries(g.items).map(([k,n])=>`${esc(A().itemName(k))} ×${n}`)].join(", ")}`).join("<br>"),"",null,6000);hud();}
  function barnModal(){modal("Celeiro",`<section><h4>Guardado</h4><div class="st8-store">${MATS.map(k=>`<span>${ico("ic_"+k,38)}<b>${S.store[k]||0}</b><small>${MN[k]}</small></span>`).join("")}</div></section><section><h4>Obras do sítio</h4><ul class="st8-obras">${Object.entries(OBRAS).map(([k,o])=>`<li class="${S.cells["o:"+k]?"ok":""}"><b>${o.n}</b><small>${S.cells["o:"+k]?"Pronta":Object.entries(o.c).map(([q,n])=>`${n} ${MN[q].toLowerCase()}`).join(", ")}</small></li>`).join("")}</ul></section>`,barnModal);}
  const panelOn=()=>document.body.classList.contains("ch7-open");
  function click(e){
    if(panelOn()){const q=e.target.closest("[data-st]");window.hhChalet.close();if(!q||q.dataset.st==="panel")return;}
    if(e.target.classList.contains("st8-modal")){closeModal();return;}const b=e.target.closest("[data-st]");if(!b||b.disabled)return;const k=b.dataset.st,v=b.dataset.v;
    if(k==="close")closeModal();else if(k==="tool")tool(v);else if(k==="build"){ui.build=v;sfx("select");hud();W().focus();}
    else if(k==="pickseed"){ui.seed=v;mem("semente",v);sfx("select");hud();W().focus();}else if(k==="bcat"){ui.bcat=v;const L=BCAT.find(q=>q[0]===v)[2];if(!L.includes(ui.build))ui.build=L[0];ui.see=1;sfx("select");hud();W().focus();}
    else if(k==="seed"){const cb=ui.cb;closeModal();sfx("select");cb?.(v);}
    else if(k==="deliver")deliver();else if(k==="fair")fairSell(Number(v));else if(k==="gem")gem(v);else if(k==="aprp")A().aprPut().then(basketModal);else if(k==="aprt")A().aprTake(v).then(basketModal);else if(k==="lote"){const [i,o]=v.split(":");run(async()=>{if(await A().lotBuild(Number(i),o))closeModal();});}else if(k==="miss"){missGet(Number(v));if(ui.modal)muralModal();}
    else if(k==="panel")A().openOver(A().ui.tab||"inicio");else if(k==="deco")W().cur?.casa?CA().edit():CA().hub();else if(k==="casago")CA().visit(v);else if(k==="casalook"){closeModal();CA().look();}else if(k==="casaroupa"){closeModal();CA().closet();}else if(k==="map"){W().toggleMini();hud();W().focus();}else if(k==="emote")W().emotes();else if(k==="tempos")temposModal();else if(k==="clk"){closeModal();A().openOver(v);}else if(k==="run"){W().toggleRun();hud();W().focus();}else if(k==="pory")PORY?.call();else if(k==="exit")close();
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
  const HOOKS={
    open:()=>on,blocked:()=>!on||hidden()||!!ui.modal||!!ui.pory||!S.loaded||!!CA()?.editing,ghost:()=>!!window.hhParty?.hidden&&gm(),gm,
    channel:()=>on?`hh-sitio-${mesa()?.state?.mesa||mesa()?.state?.gmCode||""}`:"",
    name:()=>A()?.myName?.()||"",look:()=>{const c=A(),a=c?.avatarOf?.(),id=(a&&TS()?.all?.some(q=>q.id===a)?a:TS()?.byName?.(c?.myName?.())?.id)||(gm()?"lyra":"ranger");return window.hhRoupa?.dress(id)||id;},life:()=>null,
    cond:()=>({wk:skyNow(),tk:dayTk()}),known:()=>true,
    follow(){const p=team().find(q=>Number(q.apiData?.pokemonId||0)>0)||team()[0];if(!p)return null;const id=(()=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}})(),u=A()?.pImg?.(p)||p.imageUrl||"";const S_="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";return {key:p.id+u.slice(-20),id,shiny:!!p.shiny,urls:[...(id&&id<=807?[`${S_}versions/generation-vii/icons/${id}.png`]:[]),...(id&&id<=905?[`${S_}versions/generation-viii/icons/${id}.png`]:[]),...(id?[`${S_}${id}.png`]:[]),u].filter(Boolean)};},
    pet(){},surfer,fished,use(m,x,y,a){if(!m.casa)return use(m,x,y,a);const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y);if(r){pet(r);return true;}return CA().use(m,x,y,a);},
    /* no celular a faixa de sementes e construções ocupa o meio: a câmera sobe o treinador */
    lift:()=>innerWidth<700&&root?.classList.contains("bld")&&!root.classList.contains("inc")?(root.classList.contains("cats")?.17:.1):0,
    cam:(...a)=>CA()?.cam(...a)||panCam(...a),point:(...a)=>CA()?.point(...a),tap:()=>CA()?.tap(),onStep(m){if(m.casa){const k=CA().here();if(k!==HOOKS.zk){HOOKS.zk=k;hud();}}},
    hint(m,x,y,a){if(a?.t==="no"){const q=m.nodes[a.i];return nodeUsed(q.id)?"":NODE[q.k].v;}if(m.casa)return RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y)?"Fazer carinho":CA().hint(m,x,y,a);if(a)return a.t==="canteiro"?(()=>{const s=A().state,p=s.plots[a.i];return a.i>=s.plots.length?"Olhar":!p?"Plantar":now()>=p.end?"Colher":now()-Number(p.wt||0)>4*H?"Regar":"Olhar";})():ACTN[a.t]||"";if(RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.round(q.py/T)===y))return "Fazer carinho";const k=probe(x,y),o=OCC.get(y*m.w+x);if(k)return k==="hit"?HINT.hit(o):HINT[k];if(o?.obj)return ({placa:"Ler",fogueira:"Olhar",aspersor:"Olhar",espantalho:"Olhar"})[o.obj.o]||"";return cell(x,y)?.t==="c"?"Olhar":"";},
    /* segurar o A repete o golpe */
    again(){if(W().cur?.casa)return false;const [x,y]=front(),k=probe(x,y);return k==="hit"||(k==="remove"&&cell(x,y)?.t!=="o")||(k==="plant"&&ui.tool==="sementes"&&ui.did==="plant")||(k==="water"&&ui.water>0)||(k==="till"&&ui.tool==="enxada");},
    /* toque: árvore alta conta pela base */
    pick(m,x,y){if(m.casa){const r=RS.find(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.abs(q.py/T-y-.5)<1.1);return r?[x,Math.round(r.py/T)]:CA().pick(m,x,y);}for(const j of [0,1,2]){const o=OCC.get((y+j)*m.w+x);if(o&&(j===0||o.a[3]>40+j*12))return [x,y+j];}const v=cell(x,y);if(v?.t==="c"||v?.t==="q"||(v&&/martelo|pa/.test(ui.tool)))return [x,y];if(RS.some(q=>q.map===m.id&&Math.round(q.px/T)===x&&Math.abs(q.py/T-y-.5)<1.1))return [x,Math.round(RS.find(q=>Math.round(q.px/T)===x).py/T)];return null;},
    water(m,{surf,fish}){const su=!surf&&surfer(),O=[];if(fish)O.push(["fish",`Pescar (${EX()?.fishVida?.()||4} de Vida)`]);if(su)O.push(["surf",`Surfar com ${su.name}`]);const go=v=>{if(v==="fish"){if(EX()&&!EX().tireFish())return;hud();setTimeout(()=>W().fish(1),40);}else if(v==="surf")setTimeout(()=>W().surf(su),40);};if(O.length===1){go(O[0][0]);return;}if(O.length)W().say("",["O que fazer?"],go,[...O,["no","Nada"]]);},
    onMap(m){if(m.id==="sitio")setTimeout(oi,900);PORY?.onMap();baseMap=null;refresh();hud();},tick(dt,m){stepRes(dt,m);},onMini:hud,onRun:hud,onPeers(){hud();vilaSync();},
    people:vilaPeople,npcName:n=>n.nm||(n.id==="vendedor"?"Feirante":""),npcAct(a){if(a==="feira")fairModal();else if(a==="academia"||a==="lab")A().openOver(a);},
    leave(k){if(k==="sair"){close();return;}if(k==="casa"){sfx("page");CA().go();}else if(k==="fora"){sfx("page");W().enter("sitio",52,31,"down",{door:1});}},
    friend(o){W().say(o.name,["Oi! Bora trabalhar?"],()=>{W().emote("👋");});},
    peer(k,p,o){if(k==="trade")window.hhTrade?.sync();else if(k==="farm")fromPeer(p);else if(k==="home"){A().load().then(()=>{syncRes();refresh();hud();}).catch(()=>{});}else if(k==="movel")CA()?.peerUse?.(p);else if(k==="say")W().call(`<b>${esc(o.name)}</b>: ${esc(String(p.s||"").slice(0,70))}`,"",null,7000);},
    ...H_draw,ents(E,q,m){H_draw.ents(E,q,m);PORY?.ents(E,q,m);}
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
    const wait=pull();await Promise.race([wait,new Promise(r=>setTimeout(r,5000))]);if(!on)return;if(!S.loaded){toast(S.err||"O sítio não abriu. Tente de novo.");close();return;}
    window.hhSitioFlags=flags();flagKey=JSON.stringify(flags());dropAll();
    W().mount(root.querySelector("[data-slot]"));for(const k of ["sitio-casa","sitio-cima"])W().drop(k);if(dest)await CA().go(dest,{now:1,force:1});else{const q=spot();if(q)await W().enter(q.map,q.x,q.y,q.face,{now:1,force:1});else await CA().go("z-sala",{now:1,force:1});}root.classList.remove("wait");W().connect();W().follow();hud();W().focus();sfx("page");if(dest&&build)CA().edit(dest);autoWork();
    clearInterval(iv);let n=0;iv=setInterval(()=>{if(!on){clearInterval(iv);return;}if(document.hidden)return;n++;hud();keepSpot();paintClk();if(n%4===0)deliverPosts().catch(()=>{});if(n%2===0)refresh();if(n%5===0)pull().then(()=>{if(leader())autoWork();});if(n%9===0)A().load().then(()=>{syncRes();refresh();}).catch(()=>{});},3000);
  }
  function close(){if(!on)return;keepSpot();CA()?.leave(true);on=false;flush();clearInterval(iv);if(ui.modal)closeModal();root.hidden=true;document.body.classList.remove("st8-open");W().vanish();W().stop();W().setup(prev&&prev!==HOOKS?prev:{});W().connect();W().el.remove();const w=root.querySelector(".w8-wrap");if(!w.querySelector("[data-slot]")){const d=document.createElement("div");d.dataset.slot="";w.prepend(d);}try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  /* resumo do campo para o menu do chalé */
  function info_(){let ripe=0,dry=0,n=0;const m=menuMap(),gw={};CM=m;try{for(const k in S.cells){const v=S.cells[k];if(v.t!=="c")continue;n++;const [x,y]=k.slice(2).split(",").map(Number);CM=mapOf(k);const g=grown(v,x,y),d=durOf(v),wt=wetNow(v,x,y);if(g>=d)ripe++;else{if(!wt)dry++;const e=now()+(d-g)/(wt?1:.4);(gw[v.c]=gw[v.c]||[]).push(e);}}}finally{CM=null;}
    let clear=0;for(const k of m.wild.keys())if(S.cells[`s:${k%m.w},${k/m.w|0}`])clear++;const grow=Object.entries(gw).map(([c,L])=>{L.sort((a,b)=>a-b);const f=L.filter(e=>e-L[0]<6e5).length;return {c,at:Math.ceil(L[0]/6e4)*6e4,n:f,more:L.length-f};});return {n,grow,cap:cap(),ripe,dry,clean:m.wild.size?clear/m.wild.size:0,store:MATS.map(k=>({k,n:MN[k],q:S.store[k]||0})),obras:Object.entries(OBRAS).map(([k,o])=>({k,...o,done:!!S.cells["o:"+k],can:can(o.c),c:Object.entries(o.c).map(([q,n])=>({k:q,n,name:MN[q],have:S.store[q]||0}))})),order:{...order(),done:orderDone(),by:S.cells["o:pedido"]?.b||"",mn:MN},loaded:S.loaded,wx:skyNow(),tk:dayTk()};}
  /* mapa só do menu: segue as obras e reformas sem mexer no jogo */
  let mm=null,mk="",mb=null;
  function menuMap(){const f=A()?.state?flags():{},k=JSON.stringify(f);if(!mm||k!==mk){const old=window.hhSitioFlags;window.hhSitioFlags=f;mm=window.hhWorldDefs.sitio();window.hhSitioFlags=old;mk=k;mb=mm.solid.slice();mm.key=k;}return mm;}
  const menuScene=()=>{const m=menuMap();return {m,D:compose(m,mb)};};
  window.hhSitio={missions:()=>S.loaded?missions():null,missGet,lotCrops,reflag(){refresh();},open,close,rebase,stock,autoWork,role,arrive:()=>deliverPosts(),$:{hud,modal,closeModal},get store(){return S.store;},icon,info:info_,buildObra,deliver,pull,menuScene,draw:H_draw,step:stepRes,sync:syncRes,wxAt,natal,skyNow,dayTk,get on(){return on;},_:{look:()=>HOOKS.look(),S,ui,refresh,grown,durOf,probe,use,change,pull,flush,BUILD,OBRAS,get RS(){return RS;},get OCC(){return OCC;},hits,order,wxAt,set wx(v){fakeWx=v;}}};
})();
