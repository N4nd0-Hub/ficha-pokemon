/* ============================================================
   V8 — Mundo: andar pelas cidades e áreas. Câmera, boneco, Pokémon que segue,
   moradores, conversa, clima, luz e os outros jogadores da mesa ao vivo.
   As regras (encontros, Vida, itens) ficam em explore-v7.js, que passa os
   ganchos em hhWorld.setup({...}).
   ============================================================ */
(function(){
  "use strict";
  const G=window.hhWorldGround,A=window.hhWorldAtlas,BD=window.hhWorldBuilder,DEF=window.hhWorldDefs;
  if(!G||!A||!BD||!DEF)return;
  const T=24,V="20261231r1",{canGo,canGoS,TALL_NAME,TALL_K,DIRS}=BD;
  const atlas=new Image(),atlasK=new Image(),npcs=new Image(),npcw=new Image();let loaded=false;
  function load(){if(loaded)return;loaded=true;atlas.src="assets/webp/world/atlas.webp?v="+V;npcs.src="assets/webp/world/npcs.webp?v="+V;npcw.src="assets/webp/world/npcs-walk.webp?v="+V;TS()?.loadPoses?.();}
  const NPC=["enfermeira","vendedor","ferreiro","guarda","senhora","menino","moca","minerador","anciao","encapuzado","viuva","caseiro","coveiro","crianca","cavaleira","campista","montanhista","pescador","nadadora","insetos","carateca","medium","dragoes","esquiadora","cientista","punk","motoqueiro","jardineira","corredor","veterano","dancarina","arqueologa","mergulhadora","balancam","balancaf","balancax","gr_ferro","gr_mar","gr_fogo","gr_mata","gr_raio","gr_oraculo","gr_sombra","gr_campeao","cc_apre","cc_rec","cc_juri","ark_evander","ark_damon","ark_callista","ark_irene","ark_orestes","ark_melina","ark_corin","ark_silas","ark_dafne","ark_thalia","ark_nikos","ark_febe","ark_linus","ark_ione","ark_leo","ark_mia","ark_theo","ark_zoe","ark_niko","ark_kira","valeria_fria","valeria","bal_sylphora","bal_nerona","bal_altamuralha","bal_frostrine","bal_aelora","bal_typhon","bal_lethe","bal_neoastra","balancac"];
  let H={};                                   // ganchos
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const TS=()=>window.hhTrainerSprites,rnd=(a,b)=>a+Math.random()*(b-a),sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[m]));

  /* ---------- tela ---------- */
  const el=document.createElement("div");el.className="w8";
  el.innerHTML=`<canvas class="w8-cv" tabindex="0" aria-label="Mapa: ande com as setas, Z ou Espaço para falar"></canvas><canvas class="w8-hd" aria-hidden="true" hidden></canvas><i class="w8-frost" aria-hidden="true"></i>
    <div class="w8-place" aria-live="polite" hidden></div><div class="w8-emotes" hidden></div>
    <div class="w8-lat"><div class="w8-mini" hidden></div></div><div class="w8-hint" aria-live="polite" hidden></div><div class="w8-calls"></div>
    <div class="w8-dlg" role="dialog" hidden></div><div class="w8-cheg" hidden></div>
    <div class="w8-pad"><div class="w8-dpad">${[["up","▲"],["left","◀"],["right","▶"],["down","▼"]].map(([d,c])=>`<button type="button" data-d="${d}" aria-label="${d}">${c}</button>`).join("")}</div><div class="w8-btns"><button type="button" data-b="aga" aria-label="Agachar">C</button><button type="button" data-b="run" aria-label="Como andar" aria-pressed="false">B</button><button type="button" data-b="act" aria-label="Falar ou pegar">A</button></div></div>
    <i class="w8-moldura" aria-hidden="true" hidden><b></b><b></b><b></b><b></b></i><i class="w8-fade" aria-hidden="true"></i>`;
  const cv=el.querySelector(".w8-cv"),g=cv.getContext("2d"),$=q=>el.querySelector(q),dlg=$(".w8-dlg"),fade=$(".w8-fade"),mini=$(".w8-mini"),place=$(".w8-place");
  const mold=$(".w8-moldura"),mb=[...mold.children];
  /* balança de leve com a câmera: o que está mais perto anda mais */
  function moldura(){if(mold.hidden)return;const u=Math.sin(P.px/260)*26+Math.sin(P.px/97)*7,v=Math.sin(P.py/230)*20+Math.sin(P.py/83)*6;for(let i=0;i<4;i++){const k=i<2?1:1.5;mb[i].style.transform=`translate3d(${(-u*k).toFixed(1)}px,${(-v*k).toFixed(1)}px,0)${i%2?" scaleX(-1)":""}`;}}
  const lc=document.createElement("canvas"),lg=lc.getContext("2d");

  /* ---------- mapa atual ---------- */
  const HOME={altamuralha:"altamuralha",frostrine:"frostrine",sylphora:"sylphora",nerona:"nerona",aelora:"aelora",typhon:"typhon",lethe:"lethe",neoastra:"neoastra",hydralis:"hydralis",erebos:"erebos",asphodel:"asphodel",oneiros:"oneiros",drakonthea:"drakonthea",charis:"charis",chalybe:"chalybe",agon:"agon",pinaculo:"pinaculo",khrysalis:"khrysalis"};
  const maps={};let m=null,Z=3,vw=480,vh=300,t=0,last=0,raf=0,busy=false,cam={x:0,y:0},buckets=[],parts=[],walkers=[],crows=[],ghost=null,shown=null;
  let D=null;
  const P={x:0,y:0,px:0,py:0,dir:"down",mv:null,run:false,step:0,alert:0,emote:"",et:0,surf:null,act:"",at:0,idle:0,fol:""};
  let solo=false;                              // foto(): desenha o lugar vazio
  let FI=null;                                // linha na água
  const F={x:0,y:0,px:0,py:0,dir:"down",img:null,ok:false,key:"",step:0};
  const getMap=id=>maps[id]||(DEF[id]?maps[id]=DEF[id]():null);

  /* ---------- pedaços do chão ---------- */
  const ck=()=>m?m.id+(m.vn||""):"";let vn=0;
  const CS=240,chunks=new Map(),pend=new Set();let worker=null,wOk=null;const sent=new Set();
  function startWorker(){if(wOk!==null)return;wOk=false;try{worker=new Worker("scripts/world-worker-v8.js?v="+V);wOk=true;worker.onmessage=e=>{const d=e.data,key=d.id+"|"+d.k;pend.delete(key);put(key,d.b,d.w,d.h);};worker.onerror=()=>{wOk=false;worker=null;pend.clear();};}catch(e){worker=null;}}
  function put(key,buf,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(buf),w,h),0,0);chunks.set(key,c);if(chunks.size>110){for(const k of chunks.keys()){if(chunks.size<=80)break;if(!k.startsWith(ck()+"|"))chunks.delete(k);}if(chunks.size>140)chunks.delete(chunks.keys().next().value);}}
  function chunk(cx,cy,now){
    const x=cx*CS,y=cy*CS,w=Math.min(CS,m.w*T-x),h=Math.min(CS,m.h*T-y);if(w<=0||h<=0||x<0||y<0)return true;const k=cx+","+cy,key=ck()+"|"+k;
    const c=chunks.get(key);if(c)return c;
    if(worker){if(!sent.has(ck())){sent.add(ck());const {w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy,penhasco}=m;worker.postMessage({id:ck(),map:{w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy,penhasco}});}
      if(!pend.has(key)){pend.add(key);worker.postMessage({id:ck(),k,x,y,w,h});}return null;}
    if(!now)return null;put(key,G.paint(m,x,y,w,h).buffer,w,h);return chunks.get(key);
  }
  const visible=(pad=0)=>{const o=[];for(let y=Math.floor((cam.y-pad)/CS);y<=Math.floor((cam.y+vh+pad)/CS);y++)for(let x=Math.floor((cam.x-pad)/CS);x<=Math.floor((cam.x+vw+pad)/CS);x++)o.push([x,y]);return o;};
  /* a folha de Kyklos só é baixada quando o mapa usa peças dela */
  const usaK=m=>m.usaK??(m.usaK=m.objs.some(o=>A[o.n]?.[1]>=8192)),pedeK=()=>{if(!atlasK.src)atlasK.src="assets/webp/world/atlas-k.webp?v="+V;},folhaDe=a=>a[1]>=8192?[atlasK,a[1]-8192]:[atlas,a[1]];
  async function ready(){if(usaK(m))pedeK();const lim=performance.now()+6000;while(performance.now()<lim){const miss=visible().filter(([x,y])=>!chunk(x,y,!worker));if(!miss.length&&atlas.complete&&atlas.naturalWidth&&(!usaK(m)||atlasK.complete&&atlasK.naturalWidth))return;await new Promise(r=>setTimeout(r,30));}}

  /* ---------- entrar em um mapa ---------- */
  /* esquece um mapa que mudou: na próxima entrada ele é refeito */
  function drop(id){delete maps[id];}
  const walker=(n,i)=>({...n,i,sx:n.x,sy:n.y,px:n.x*T,py:n.y*T,dir:n.face,mv:null,wait:rnd(1,4),step:0});
  function build(id){
    const nw=!maps[id];m=getMap(id);if(nw&&(m.region==="chale"||m.muda))m.vn="~"+(++vn);buckets=Array.from({length:m.h+2},()=>[]);
    for(const o of m.objs){const a=A[o.n];if(!a)continue;const d=a[8]||{},flat=o.flat||d.flat;if(o.crow)continue;
      const e={a,d,x:o.x*T-a[4],y:(o.y+1)*T-a[5]+(o.dy||0),z:flat?-1:(o.y+1)*T-(d.wall?T:0),o};buckets[Math.max(0,Math.min(m.h+1,o.y+1))].push(e);
      if(d.mill)e.mill=[o.x*T+d.mill[0],(o.y+1)*T+d.mill[1]];}
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const k=m.tall[y*m.w+x];if(!k||k===7)continue;const a=A[TALL_NAME[k]+((x*7+y*13)%3)];buckets[y+1].push({a,d:{},x:x*T-a[4],y:(y+1)*T-a[5],z:k===5||k===6||k===11?-1:(y+1)*T-1,g:1,tx:x,ty:y});}
    buckets.forEach(b=>b.sort((p,q)=>p.z-q.z));
    walkers=[...m.npcs,...(H.people?.(m)||[])].map(walker);
    crows=m.objs.filter(o=>o.crow).map(o=>({x:o.x*T,y:o.y*T,f:0,fly:0,vx:0,vy:0}));
    // luzes fixas
    m.L=[];for(const o of m.objs){if(!A[o.n])continue;const d=A[o.n][8]||{};const bx=o.x*T,by=(o.y+1)*T;if(d.lamp)m.L.push([bx+d.lamp[0],by+d.lamp[1],62,d.lamp[2]?"b":"w",0,by]);if(d.lit)for(const [x,y] of d.lit)m.L.push([bx+x,by+y,o.n==="castelo"?46:34,d.lk||(/^(fcasa1|capela|castelo)$/.test(o.n)?"b":"w"),1,by+5]);if(d.light)m.L.push([bx+A[o.n][6]*12,by-22,58,d.light,0,by]);if(d.fire)m.L.push([bx+d.fire[0],by+d.fire[1],78,"f",0,by]);if(o.n==="vitral")m.L.push([bx+12,by+20,54,"b"]);if(o.n==="flareira")m.L.push([bx+30,by-8,40,"b"]);if(o.n==="janela")m.L.push([bx+12,by+24,46,"d"]);if(o.n==="maquina")m.L.push([bx+24,by-30,40,"g"]);}
    {let n=0;for(let i=0;i<m.mat.length;i++)if(m.mat[i]===18&&++n%7===0)m.L.push([i%m.w*T+12,(i/m.w|0)*T+12,58,"f"]);}
    m.sm=[];for(const o of m.objs){const d=A[o.n][8]||{};if(d.smoke)m.sm.push([o.x*T+d.smoke[0],(o.y+1)*T+d.smoke[1]]);if(o.n==="refugio")m.sm.push([o.x*T+126,(o.y+1)*T-118]);}
    parts=[];ghost=null;m.seenGhost={};
    if(!m.sec){m.sw=Math.ceil(m.w/8);m.sec=[];const c={};for(let i=0;i<m.reach.length;i++)if(m.reach[i]&&!m.warps.has(i)){const s=Math.floor((i/m.w|0)/8)*m.sw+Math.floor(i%m.w/8);c[s]=(c[s]||0)+1;}m.sec=Object.keys(c).filter(s=>c[s]>=9).map(Number);}
    m.L0=m.L.slice();MA?.muda();
  }
  async function enter(id,x,y,face="down",opt={}){
    load();startWorker();if(!DEF[id])return false;busy=true;P.mv=null;P.aga=0;path=null;goal=null;FI=null;stand();if(D){clearInterval(D.iv);D=null;DG.fecha();}if(opt.door&&keys.length&&keys[keys.length-1]!==face)keys.length=0;const same=m?.id===id;
    if(!opt.now&&m){fade.className="w8-fade on"+(opt.door?" door":"");await new Promise(r=>setTimeout(r,lite()?60:230));}else fade.className="w8-fade on now";
    if(!same||opt.force)build(id);
    if(x==null){[x,y]=m.spawn;face="up";}
    const kk=y*m.w+x;
    if(m.wet[kk]&&m.reachS[kk])P.surf=P.surf||mount(H.surfer?.());
    else{P.surf=null;if(m.solid[kk]||!m.reachS[kk]&&!opt.free)[x,y]=m.spawn;}
    Object.assign(P,{x,y,px:x*T,py:y*T,dir:face});const [dx,dy]=DIRS[face];Object.assign(F,{x:x-dx,y:y-dy,px:(x-dx)*T,py:(y-dy)*T,dir:face,hide:1});
    el.dataset.mood=m.mood||"";mold.hidden=!m.moldura;mold.dataset.t=m.moldura||"";el.dataset.kind=m.kind;size();snap();see();
    H.onMap?.(m,P);frame(0);shareSeen(1);
    await ready();draw();fade.className="w8-fade";busy=false;last=0;go();send(true);
    const fora=m.kind!=="in"&&m.region!=="chale",card=opt.quiet?null:window.hhChegada.decide(veio,m,H.regiao?.(m.region),Object.values(HOME).includes(m.id)||m.id==="helikon");if(fora){veio.reg=m.region;veio.fora=m.id;}
    if(card){shown=m.name;place.hidden=true;CH.mostra({...card,presos:card.tipo==="gelo"&&!!H.presos?.()});}
    else if(!opt.quiet&&shown!==m.name){shown=m.name;CH.acaba();place.textContent=m.name;place.hidden=false;place.classList.remove("show");void place.offsetWidth;place.classList.add("show");clearTimeout(place._t);place._t=setTimeout(()=>place.hidden=true,2600);}
    return true;
  }
  function size(){const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(3,window.devicePixelRatio||1),W=r.width*dpr,Hh=r.height*dpr;Z=Math.max(1,Math.round(Math.min(W/(r.width<560?300:620),Hh/(r.width<560?320:350))));if(m?.kind==="in"&&m.w*T<W/Z*.62&&m.h*T<Hh/Z*.72)Z++;vw=Math.ceil(W/Z);vh=Math.ceil(Hh/Z);if(!hdAt&&(cv.width!==vw||cv.height!==vh)){cv.width=lc.width=vw;cv.height=lc.height=vh;g.imageSmoothingEnabled=false;}cv.style.width=vw*Z/dpr+"px";cv.style.height=vh*Z/dpr+"px";{const k=Math.min(1,Math.sqrt((r.width<700?1.5e6:2.6e6)/(W*Hh)))*hdEsc;hdQ=k;const a=Math.round(W*k),b=Math.round(Hh*k);if(hc.width!==a||hc.height!==b){hc.width=a;hc.height=b;}}}
  function snap(){const hc=H.cam?.(m,vw,vh,Z);if(hc){cam.x=Math.round(hc.x);cam.y=Math.round(hc.y);return;}const W=m.w*T,Hh=m.h*T,cx=Math.round(P.px)+T/2-Math.floor(vw/2),cy=Math.round(P.py)-Math.floor(vh/2)-4+Math.round(vh*(H.lift?.()||0));cam.x=Math.round(W<=vw?(W-vw)/2:Math.max(0,Math.min(W-vw,cx)));cam.y=Math.round(Hh<=vh?(Hh-vh)/2:Math.max(0,Math.min(Hh-vh+Math.round(vh*(H.fundo?.()||0)),cy)));}

  /* ---------- Pokémon que segue ---------- */
  function follower(){
    const f=H.follow?.();const key=f?f.key:"";if(key===F.key)return;F.key=key;F.ok=false;F.img=null;if(!f)return;
    const list=[...f.urls];const im=new Image();const next=()=>{const u=list[0];if(!u)return;if(f.cors||/^https?:/.test(u)&&im.getAttribute("crossorigin")===null&&im.dataset.u!==u){im.dataset.u=u;im.crossOrigin="anonymous";if(f.cors)list.shift();}else{im.removeAttribute("crossorigin");list.shift();}im.src=u;};im.onerror=next;im.onload=()=>{if(F.key!==key)return;F.img=trim(im);F.j=window.hhBicho?.jeito(f.id,f.types);F.tp=f.types?.[0]||"Normal";F.id=f.id;F.vira=!!f.vira;F.sh=f.shiny;F.u=f.id?"":f.urls[f.urls.length-1]||"";F.ok=true;};next();
  }
  /* folga entre o treinador e quem segue: cresce com o tamanho do Pokémon e encolhe se tiver parede atrás */
  function folga(o,im,x,y,px,py){const lim=v=>Math.max(-1,Math.min(1,v/T)),dx=lim(x-px),dy=lim(y-py),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),k=(Math.round(y/T)+Math.round(dy))*m.w+Math.round(x/T)+Math.round(dx),mx=m.solid[k]?4:16;
    const a=dx*Math.min(mx,cl(im.width/2-8,5,16)),b=dy*Math.min(mx,dy>0?cl(im.height-28,5,12):6),dt=t-(o.ot??-9);o.ot=t;const q=dt<0||dt>.3?1:Math.min(1,dt*9);o.ox=(o.ox||0)+(a-(o.ox||0))*q;o.oy=(o.oy||0)+(b-(o.oy||0))*q;return [x+o.ox,y+o.oy];}
  /* reduz a arte para o tamanho do mundo */
  function trim(im){const max=im.naturalWidth<=70?40:36,k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const q=c.getContext("2d");q.imageSmoothingEnabled=k<1;q.imageSmoothingQuality="high";q.drawImage(im,0,0,c.width,c.height);return c;}

  /* ---------- andar ---------- */
  const keys=[];let path=null,goal=null,holdRun=false,padRun=false,bump=0;
  const paused=()=>busy||!dlg.hidden||CH.cena||MA?.on||!!H.blocked?.();
  const others=new Map();
  function npcAt(x,y){return walkers.find(n=>visibleNpc(n)&&((n.x===x&&n.y===y)||(n.mv&&n.mv.x===x&&n.mv.y===y)));}
  /* ---------- rodas: patins e bicicleta. Só ao ar livre, em cavernas também; dentro de casa e na água o treinador fica a pé ---------- */
  const RODA={skate:.088,bike:.07},rodaLivre=()=>!!m&&m.kind!=="in"&&!m.fundo&&!m.casa&&!P.surf&&!H.molha?.(P.x,P.y);
  const rodaOf=o=>o!==P?o.wv||"":P.wv&&!FI&&!P.sc&&!P.aga&&(!P.act||P.act==="giro")&&rodaLivre()?P.wv:"";
  function modo(k){if(k!==undefined){const w=RODA[k]?k:"",run=k==="run";P.wv=w;padRun=run;$('[data-b="run"]').setAttribute("aria-pressed",run||!!w);try{localStorage.setItem("hh-world-run",run?"1":"");localStorage.setItem("hh-world-wheels",w);}catch(e){}if(m){if(w&&!rodaLivre())H.semRoda?.(w);send(true);go();}H.onRun?.(k);}return P.wv||(padRun?"run":"walk");}
  const visibleNpc=n=>!n.night||H.cond?.().tk!=="day";
  const bossHere=()=>m.boss&&H.boss?.(m)||null;
  function tryMove(d,auto){
    P.dir=d;const to=(P.surf?canGoS:canGo)(m,P.x,P.y,d);
    if(!to||(!to.warp&&(npcAt(to.x,to.y)||(bossHere()&&m.boss[0]===to.x&&m.boss[1]===to.y)))||((!to.warp)&&H.canStep&&!H.canStep(m,to))){path=null;if(!auto&&performance.now()-bump>420){bump=performance.now();}
      // encostou em porta trancada: lê o aviso
      const [dx,dy]=DIRS[d],a=m.acts.get((P.y+dy)*m.w+P.x+dx);if(d==="up"&&a?.t==="say"&&!auto&&bump&&keys.length&&!P.read){P.read=1;act();}
      // segurar contra a água sobe no Pokémon que sabe Surf
      const wt=!P.surf&&!auto&&m.wet[(P.y+dy)*m.w+P.x+dx]&&m.lvl[(P.y+dy)*m.w+P.x+dx]===m.lvl[P.y*m.w+P.x],n=performance.now();if(!wt||P.pd!==d||n-(P.pl||0)>200)P.p0=n;P.pd=d;P.pl=n;if(wt&&n-P.p0>420){P.p0=n+1e4;const q=H.surfer?.();if(q)surf(q);}
      return false;}
    P.read=0;F.hide=P.surf?1:0;F.from={x:F.x,y:F.y};F.to={x:P.x,y:P.y};F.dir=F.x<P.x?"right":F.x>P.x?"left":F.y<P.y?"down":F.y>P.y?"up":F.dir;
    P.mv={x:to.x,y:to.y,fx:P.x,fy:P.y,t:0,dur:to.hop||to.land?.34:P.surf?(holdRun||padRun||P.wv?.105:.15):rodaOf(P)&&!P.slide?RODA[P.wv]:(holdRun||padRun||P.slide||(P.fol&&padRunF))?H.veloz?.()&&!P.slide?.094:.115:.19,hop:to.hop||to.land,warp:to.warp,land:to.land};if(P.aga&&!P.surf&&!P.mv.hop&&!P.slide)P.mv.dur=.31;if(H.molha&&!P.surf){const a=H.molha(P.x,P.y),b=H.molha(to.x,to.y);if(a!==b){P.mv.hop=1;P.mv.dur=.34;P.mv.ag=b?1:2;}else if(b)P.mv.dur*=1.35;}
    P.run=!P.surf&&!P.slide&&!P.aga&&!rodaOf(P)&&(holdRun||padRun||(!!P.fol&&padRunF));P.idle=0;
    if(to.hop)sfx("select");send();return true;
  }
  function arrive(){
    const mv=P.mv;P.mv=null;P.me=performance.now();P.pose=0;P.x=mv.x;P.y=mv.y;P.px=P.x*T;P.py=P.y*T;P.step^=1;if(F.to){F.x=F.to.x;F.y=F.to.y;if(mv.hop&&!mv.land&&!mv.ag){F.x=mv.x;F.y=mv.y-1;}F.px=F.x*T;F.py=F.y*T;}
    const k=P.y*m.w+P.x,w=m.warps.get(k);see();
    if(mv.land){P.surf=null;F.hide=1;F.x=P.x;F.y=P.y;F.px=P.px;F.py=P.py;sfx("select");}if(P.surf)F.hide=1;
    if(P.surf&&!lite())for(let i=0;i<4;i++)parts.push({x:P.px+12+rnd(-14,14),y:P.py+20+rnd(-2,3),vx:rnd(-20,20),vy:rnd(-22,-4),g:70,l:0,life:.5,c:i%2?"#ffffff":"#d8f4fb",s:1+i%2});
    if((P.run||rodaOf(P))&&!lite()&&!m.fundo&&!H.nada?.(P))for(let i=0;i<(P.run?3:1);i++)parts.push({x:P.px+12+rnd(-5,5),y:P.py+22,vx:rnd(-14,14),vy:rnd(-14,-4),g:20,l:0,life:.4,c:"#e8dcc0",s:2,a:.6});
    if(m.fundo&&!lite()&&Math.random()<.5)parts.push({x:P.px+12+rnd(-4,4),y:P.py-10,vx:rnd(-4,4),vy:rnd(-34,-20),g:0,l:0,life:1.4,c:"#e8ffff",s:2,a:.7});
    if(mv.ag){H.splash?.(P.px+12,P.py+20,mv.ag);send(true);}
    if(w){path=null;P.slide=0;warp(w);return;}
    const ice=m.mat[k]===G.MAT.ice;
    if(ice&&!lite()&&Math.random()<.8)for(let i=0;i<3;i++)parts.push({x:P.px+12+rnd(-6,6),y:P.py+22,vx:rnd(-16,16),vy:rnd(-22,-6),g:60,l:0,life:.4,c:"#ffffff",s:1});
    if(m.tall[k]){rustle(P.x,P.y);}else if(m.mat[k]===G.MAT.snow&&!lite())for(let i=0;i<2;i++)parts.push({x:P.px+12+rnd(-7,7),y:P.py+22,vx:rnd(-9,9),vy:rnd(-16,-6),g:50,l:0,life:.45,c:i?"#ffffff":"#c4d5ec",s:1});
    for(const q of m.ghosts||[])if(P.y<=q[3]&&!m.seenGhost[q[3]]){m.seenGhost[q[3]]=1;ghost={x:q[0]*T+12,y:q[1]*T,t:0};sfx("error");break;}
    const it=m.items.findIndex(p=>p[0]===P.x&&p[1]===P.y);if(it>=0&&H.itemThere?.(m,it)){path=null;H.takeItem?.(m,it);return;}
    const slide=ice&&canGo(m,P.x,P.y,P.dir)&&!npcAt(P.x+DIRS[P.dir][0],P.y+DIRS[P.dir][1]);
    const r=H.onStep?.(m,P.x,P.y,P.surf?"water":m.tall[k]?TALL_K[m.tall[k]]:"",!!ice,!!P.surf);if(r==="stop"){path=null;P.slide=0;return;}
    if(slide){path=null;P.slide=1;if(!tryMove(P.dir,1))P.slide=0;else return;}P.slide=0;
  }
  function rustle(x,y){if(lite())return;const c=m.biome==="frost"||m.biome==="castelo"?["#e4f2fc","#a4bfd8"]:m.kind==="cave"?["#80788e","#5c5a80"]:["#b8ea72","#74c44e","#4a9e44"];for(let i=0;i<5;i++)parts.push({x:x*T+12+rnd(-9,9),y:y*T+18,vx:rnd(-26,26),vy:rnd(-46,-18),g:130,l:0,life:.5,c:c[i%c.length],s:i%2+1});m.rs=[x,y,t];}
  async function warp(w){
    if(H.barra?.(m,w)){back(w);return;}
    if(w.to[0]==="#"){if(w.need&&!H.known?.(w.need)){back(w);H.locked?.(w.need);return;}back(w);H.leave?.(w.to.slice(1));return;}
    if(w.surf){busy=true;await window.hhEncFx?.cover("water");await enter(w.to,w.x,w.y,"down",{now:1});await window.hhEncFx?.reveal();return;}
    const to=getMap(w.to);if(to.region!==m.region&&!H.known?.(to.region)){back(w);H.locked?.(to.region);return;}
    if(w.door)sfx("page");await enter(w.to,w.x,w.y,w.face,{door:1});
  }
  function back(w){const [dx,dy]=DIRS[P.dir];P.x-=dx;P.y-=dy;P.px=P.x*T;P.py=P.y*T;P.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir];F.hide=1;snap();}
  /* caminho mais curto até um toque */
  function findPath(tx,ty,near){
    const s=P.y*m.w+P.x,prev=new Map([[s,null]]),q=[[P.x,P.y]];let end=null;const okEnd=(x,y)=>near?Math.abs(x-tx)+Math.abs(y-ty)===1||(near===2&&x===tx&&y-ty===2):x===tx&&y===ty;
    if(okEnd(P.x,P.y))return [];
    for(let i=0;i<q.length&&i<60000;i++){const [x,y]=q[i];for(const d in DIRS){const to=(P.surf?canGoS:canGo)(m,x,y,d);if(!to)continue;const k=to.y*m.w+to.x;if(prev.has(k))continue;if(!to.warp&&npcAt(to.x,to.y))continue;prev.set(k,[y*m.w+x,d]);if(okEnd(to.x,to.y)){end=k;break;}if(!m.warps.has(k)&&m.mat[k]!==G.MAT.ice)q.push([to.x,to.y]);else if(m.mat[k]===G.MAT.ice)q.push([to.x,to.y]);}if(end!=null)break;}
    if(end==null)return null;const o=[];let k=end;while(prev.get(k)){const [p,d]=prev.get(k);o.unshift(d);k=p;}return o;
  }

  /* ---------- falar e mexer nas coisas ---------- */
  function act(){
    if(!dlg.hidden){nextLine();return;}if(FI){hook();return;}if(paused()||P.mv||P.lock>t)return;stand();P.idle=0;P.fol="";
    const [dx,dy]=DIRS[P.dir];let x=P.x+dx,y=P.y+dy;
    let n=npcAt(x,y);const a=m.acts.get(y*m.w+x);
    if(!n&&a?.t==="npc")n=walkers[a.i];
    if(n){talk(n);return;}
    const o=[...others.values()].find(q=>q.map===m.id&&q.x===x&&q.y===y);if(o){if(H.friend)H.friend(o);else say(o.name,["Oi!"]);return;}
    if(bossHere()&&m.boss[0]===x&&m.boss[1]===y){H.fightBoss?.(m);return;}
    if(H.use?.(m,x,y,a))return;
    if(a){if(a.t==="say"||a.t==="sign"){sfx("select");say("",a.say,null,null,a.t==="sign"?{tipo:"placa"}:{});}else H.act?.(a.t,m,x,y);return;}
    // conversar com o próprio Pokémon
    if(F.ok&&!F.hide&&F.x===x&&F.y===y){if(H.pet?.(F)===1)return;P.emote="❤️";P.et=t;F.joy=t;F.fe="amor";F.fet=t;sfx("heal");return;}
    const k=y*m.w+x,dv=P.surf&&m.dives.get(P.y*m.w+P.x);if(dv||(x>=0&&y>=0&&x<m.w&&y<m.h&&m.wet[k]))H.water?.(m,{surf:!!P.surf,dive:dv||null,fish:!!m.wet[k]});
    else if(rodaOf(P)==="skate"){P.act="giro";P.at=t;P.au=t+.55;P.lock=t+.55;sfx("select");send(true);go();}else if(rodaOf(P)==="bike"&&t-(P.et||-9)>1.2){sfx("coin");emote("🔔");}
  }
  const stand=()=>{P.act="";P.im=null;};
  /* o que o botão A faz agora */
  let hintT="";
  function hint(){
    let h="";if(FI)h=FI.ph==="bite"?"Puxe!":"";else if(dlg.hidden&&!paused()&&!P.mv&&!path){const [dx,dy]=DIRS[P.dir],x=P.x+dx,y=P.y+dy,k=y*m.w+x,a=m.acts.get(k),n=npcAt(x,y),o=[...others.values()].find(q=>q.map===m.id&&q.x===x&&q.y===y);
      const hh=!n&&!o&&H.hint?.(m,x,y,a);if(hh)h=hh;else if(P.surf&&m.dives.get(P.y*m.w+P.x))h="Mergulhar";else if(n||a?.t==="npc")h="Falar";else if(o)h=o.name;else if(a)h=({sign:"Ler",chest:"Abrir",clam:"Abrir",nest:"Olhar",spring:"Beber",dive:"Mergulhar"})[a.t]||"";else if(x>=0&&y>=0&&x<m.w&&y<m.h&&m.wet[k]){const v=window.hhLoot?.FISH?.vida,c=v?` (${v} de Vida)`:"";h=!P.surf&&H.surfer?.()?"Pescar ou surfar":"Pescar"+c;}}
    if(h===hintT)return;hintT=h;const q=$(".w8-hint");q.hidden=!h;if(h){const z=/^(.+) · (.+) (\d+)%$/.exec(h),K=`<kbd>${matchMedia("(pointer:coarse)").matches?"A":"Z"}</kbd>`,v=z?+z[3]:100;q.innerHTML=z?`${K}<span>${esc(z[1])}</span><span class="h-p"><img src="${window.hhPericias?.icone?.(z[2])||""}" alt=""><em>${esc(z[2])}<u><i style="width:${v}%"></i></u></em></span><span class="h-c">${v}%</span>`:`${K}<span>${esc(h)}</span>`;q.className=`w8-hint${FI?" hot":""}${v<35?" b":v<65?" m":""}`;q.style.animation="none";void q.offsetWidth;q.style.animation="";}
  }

  /* ---------- Surf ---------- */
  const mons={};
  /* arte de um Pokémon pequena o bastante para o mundo; b = de costas */
  function mon(id,shiny,big,back){const key=[id,shiny?1:0,big?1:0,back?1:0].join();let e=mons[key];if(e)return e.im;e=mons[key]={im:null};const S="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",L=big?[`${S}${back?"back/":""}${shiny?"shiny/":""}${id}.png`,`${S}${id}.png`]:[...(id<=807?[`${S}versions/generation-vii/icons/${id}.png`]:[]),...(id<=905?[`${S}versions/generation-viii/icons/${id}.png`]:[]),`${S}${id}.png`],im=new Image();im.crossOrigin="anonymous";im.onerror=()=>{const u=L.shift();if(u)im.src=u;};im.onload=()=>{e.im=big?crop(im,60):trim(im);};im.onerror();return null;}
  function crop(im,max){const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const q=c.getContext("2d");q.drawImage(im,0,0);let x0=0,y0=0,x1=c.width,y1=c.height;try{const d=q.getImageData(0,0,c.width,c.height).data;x0=c.width;y0=c.height;x1=y1=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);}if(x1<=x0)return c;}catch(e){x0=y0=0;x1=c.width;y1=c.height;}const w=x1-x0,h=y1-y0,k=Math.min(1,max/Math.max(w,h)),o=document.createElement("canvas");o.width=Math.max(1,Math.round(w*k));o.height=Math.max(1,Math.round(h*k));const z=o.getContext("2d");z.imageSmoothingEnabled=k<.95;z.drawImage(im,x0,y0,w,h,0,0,o.width,o.height);return o;}
  /* quem não tem número na PokéAPI (fakemon, forma da mesa) usa a própria arte, refeita em pontos. vira = a arte olha para a direita */
  const artes=new Map();
  function daMesa(url,vira){if(!url)return null;const k=(vira?">":"")+url;let e=artes.get(k);if(e)return e.im;e={im:null,fim:0};artes.set(k,e);const im=new Image(),cors=/^https?:/.test(url);if(cors)im.crossOrigin="anonymous";
    im.onload=()=>{let c=null;try{c=window.hhBicho?.pontos?.(im,58,24);}catch(_){}c=c||crop(im,60);if(vira){const n=document.createElement("canvas"),q=n.getContext("2d");n.width=c.width;n.height=c.height;q.translate(c.width,0);q.scale(-1,1);q.drawImage(c,0,0);c=n;}e.im=c;e.fim=1;};
    im.onerror=()=>{if(im.crossOrigin!=null){im.removeAttribute("crossorigin");im.src=url;}else e.fim=1;};im.src=url;return null;}
  /* a arte grande de quem carrega o treinador (Surf, Fly, Extreme Speed, Teleport) */
  const montaria=(q,back)=>!q?null:q.id?mon(q.id,q.shiny,1,back):daMesa(q.url,q.vira);
  const prepara=async(q,ms=1800)=>{for(const f=performance.now()+ms;!montaria(q)&&performance.now()<f;)await new Promise(ok=>setTimeout(ok,40));return montaria(q);};
  /* endereço de arte que vai e vem pela rede: só dos lugares onde a mesa guarda arte */
  const artePub=u=>{try{const v=new URL(String(u||"").slice(0,400),document.baseURI);return u&&v.protocol==="https:"&&(v.hostname==="n4nd0-hub.github.io"||v.hostname==="raw.githubusercontent.com"&&v.pathname.startsWith("/PokeAPI/")||v.hostname==="eoteckuikfmhfmkbbndc.supabase.co"&&v.pathname.startsWith("/storage/v1/object/public/"))?v.origin+v.pathname:"";}catch(e){return "";}};
  function mount(q){const o={id:+q?.id||0,shiny:!!q?.shiny,name:q?.name||"",url:q?.id?"":q?.url||"",vira:!!q?.vira};montaria(o);if(o.id)montaria(o,1);return o;}
  function surf(q){if(P.surf||P.mv||busy)return false;const [dx,dy]=DIRS[P.dir],x=P.x+dx,y=P.y+dy;if(!m.wet[y*m.w+x]||npcAt(x,y))return false;stand();path=null;P.surf=mount(q);P.mv={x,y,fx:P.x,fy:P.y,t:0,dur:.36,hop:1,land:0,surfUp:1};F.to=null;F.hide=1;sfx("throw");send(true);go();return true;}
  /* desenha quem está montado: o Pokémon na água, com espuma, e o treinador em cima */
  function rider(id,dir,X,Y,q,mv,sw){
    const b=lite()?0:Math.sin(t*2.6+X*.05)*1.6,cx=X+12,cy=Y+20,im=montaria(q,dir==="up");
    g.globalAlpha=.55;for(let i=0;i<3;i++){const w=22+i*7+Math.sin(t*3+i)*2;px(cx-w,cy+i*2+1,w*2,1,i%2?"#d8f4fb":"#ffffff");}g.globalAlpha=1;
    if(mv&&!lite()){const [dx,dy]=DIRS[dir];for(let i=1;i<5;i++){g.globalAlpha=.7-i*.14;px(cx-dx*i*9-(dy?i*3+8:0),cy-dy*i*8+(dx?i*2:0),dy?4:7,2,"#ffffff");px(cx-dx*i*9+(dy?i*3+6:0),cy-dy*i*8-(dx?i*2:0),dy?4:7,2,"#ffffff");}g.globalAlpha=1;}
    let seat=12;if(im){const sk=Math.round(im.height*.26);seat=Math.max(6,Math.min(22,Math.round(im.height*.34)));const x=Math.round(cx-im.width/2-cam.x),y=Math.round(cy+4+sk-im.height+b-cam.y);g.save();g.beginPath();g.rect(x-2,y-20,im.width+4,Math.round(cy+4-cam.y)-y+20);g.clip();if(dir==="right"){g.translate(x+im.width,y);g.scale(-1,1);g.drawImage(im,0,0);}else g.drawImage(im,x,y);g.restore();}
    else{px(cx-17,cy-5+b,34,9,"#4c2f22");px(cx-16,cy-6+b,32,7,"#b98048");for(let i=0;i<4;i++)px(cx-16+i*8,cy-6+b,1,7,"#6e452b");seat=5;}
    person(id,dir,TS()?.POSE?.ride??0,X,Y-seat+b+(sw||0));px(cx-15,cy+3,30,2,"#d8f4fb");
  }

  /* ---------- pescar ---------- */
  const bobOf=(o,mm)=>{const [dx,dy]=DIRS[o.dir];const far=mm.wet[(o.y+dy*2)*mm.w+o.x+dx*2]?2:1;return [(o.x+dx*far)*T+12,(o.y+dy*far)*T+13];};
  function fish(win=.9){if(P.mv||busy||FI)return false;const [dx,dy]=DIRS[P.dir];if(!m.wet[(P.y+dy)*m.w+P.x+dx])return false;path=null;P.act="fish";P.at=t;FI={ph:"cast",t:0,next:.55,nib:Math.random()<.45?1:0,win,b:bobOf(P,m)};sfx("throw");send(true);go();return true;}
  function fishStep(dt){
    const f=FI;f.t+=dt;if(keys.length&&f.ph!=="reel"){stopFish();return;}if(f.t<f.next)return;f.t=0;
    if(f.ph==="cast"){f.ph="wait";f.next=rnd(1.3,3.6);splash(f.b,5);}
    else if(f.ph==="wait"){if(f.nib-->0){f.ph="nib";f.next=.32;}else{f.ph="bite";f.next=f.win;P.alert=t+f.win;splash(f.b,10);sfx("encounter");}}
    else if(f.ph==="nib"){f.ph="wait";f.next=rnd(.8,2.2);}
    else if(f.ph==="bite"){stopFish();say("",["Escapou… Aperte assim que a boia afundar."]);}
    else if(f.ph==="reel"){stopFish();H.fished?.(m);}
    send(true);
  }
  function hook(){if(!FI)return;if(FI.ph==="bite"){FI.ph="reel";FI.t=0;FI.next=.6;P.alert=0;splash(FI.b,12);sfx("coin");send(true);}else if(FI.ph==="wait"||FI.ph==="nib"){stopFish();say("",["Cedo demais. A linha voltou vazia."]);}}
  function stopFish(){FI=null;stand();P.alert=0;send(true);}
  function splash(b,n){if(lite())return;onda(b[0],b[1],1);for(let i=0;i<n;i++)parts.push({x:b[0]+rnd(-4,4),y:b[1],vx:rnd(-30,30),vy:rnd(-62,-24),g:170,l:0,life:.6,c:i%3?"#d8f4fb":"#ffffff",s:1+i%2});}
  function rod(o,X,Y,b,ph,k){
    const L=o.dir==="left"?-1:o.dir==="right"?1:0,sx=X+12+L*9+(L?0:4),sy=Y+(L?4:7),pull=ph==="reel"?-6:ph==="bite"?Math.sin(t*40)*1.5:0,tx=X+12+(L?L*27:21),ty=Y-15+pull+(L?0:o.dir==="down"?-1:-6);
    line2p(sx-1,sy-1,tx-1,ty-1,"#2c1b18",3);line2p(sx,sy,tx,ty,"#d9a468",1);
    let bx=b[0],by=b[1];if(ph==="cast"){const q=Math.min(1,k/.5);bx=tx+(b[0]-tx)*q;by=ty+(b[1]-ty)*q-Math.sin(q*Math.PI)*22;}else if(ph==="reel"){const q=Math.min(1,k/.55);bx=b[0]+(tx-b[0])*q;by=b[1]+(ty+8-b[1])*q;}else by+=ph==="bite"?4:ph==="nib"?2+Math.sin(t*30):Math.sin(t*3)*1.2;
    const n=Math.ceil(Math.hypot(bx-tx,by-ty)*1.2);for(let i=0;i<=n;i++){const q=i/n;px(tx+(bx-tx)*q,ty+(by-ty)*q+Math.sin(q*Math.PI)*(ph==="bite"||ph==="reel"?0:6),1,1,"#f4f8ff");}
    if(ph!=="reel"){if(ph!=="cast"){const w=6+(t*8%6);g.globalAlpha=.6;px(bx-w,by+3,w*2,1,"#ffffff");g.globalAlpha=1;}if(ph!=="bite")px(bx-2,by-4,5,3,"#e0403c");px(bx-2,by-1,5,3,"#ffffff");px(bx-3,by-3,1,4,"#28304c");px(bx+3,by-3,1,4,"#28304c");}
  }
  function line2p(x0,y0,x1,y1,c,w){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,c);}

  /* ---------- gestos ---------- */
  const GEST={"👋":["wave",1.8],"😄":["cheer",1.6],"❤️":["cheer",1.6],"💃":["dance",3.2],"🕺":["dance",3.2],"💤":["sleep",9],"👏":["clap",2.4],"😭":["cry",3],"😢":["cry",2.4],"😡":["armsx",3],"😤":["armsx",3],"🤔":["think",3.4],"👉":["point",2.4],"🥳":["cheer",2.4],"🎉":["jump",1.6],"🤣":["risada",2.6],"😂":["risada",2.2],"🌀":["spin",1.4],"😴":["soneca",9],"🤯":["susto",1.8],"😱":["susto",1.8],"🏆":["vitoria",2.6],"🙏":["reverencia",1.9],"💪":["vitoria",2.2],"🔥":["vem",2.6],"⚔️":["vem",2.6],"🫶":["coracao",3],"😍":["coracao",2.6],"🥰":["coracao",2.6],"😳":["vergonha",2.6],"🥺":["vergonha",2.6],"😅":["vergonha",2],"🥶":["medo",3],"👻":["medo",3],"🥵":["cansado",3.4],"🤢":["cansado",3]};
  /* emotes de corpo inteiro (folha trainer-emotes): quadros na ordem, quadros por segundo e, se r, volta ao quadro r em vez do começo */
  const EMT={risada:{q:[0,1,2,3],v:9},raiva:{q:[4,5,6,7],v:8},medo:{q:[8,9,10,11],v:15},vitoria:{q:[12,13,14,15,16,17],v:9,r:5},reverencia:{q:[18,19,20,20,20,20,20,19,18],v:6,r:8},polichinelo:{q:[22,23,24,25],v:8},vergonha:{q:[26,27],v:3},balanco:{q:[28,29,30,31,32,33,34,35],v:9},joelho:{q:[36,37,38],v:8,r:2},vem:{q:[39,40,39,40,39,41,42,42],v:8},coracao:{q:[43,44,43,45],v:4},cansado:{q:[46,47,48,49],v:4},susto:{q:[50,50,51],v:7,r:2},sentido:{q:[52,52,52,53],v:2}};
  const emq=(a,k)=>{const e=EMT[a],i=Math.floor(k*e.v);return e.q[i<e.q.length?i:e.r===undefined?i%e.q.length:e.r];};
  /* ações: as sem tempo ficam até o treinador andar; as com tempo acabam sozinhas. Todas aparecem para o grupo */
  const ACOES=[["Sentar e deitar",[["floor","Sentar"],["cross","Pernas cruzadas"],["hug","Abraçar os joelhos"],["ceu","Deitar de costas"],["lado","Deitar de lado"],["barriga","Deitar de bruços"],["soneca","Tirar uma soneca"]]],
    ["Gestos",[["wave","Acenar",1.8],["clap","Bater palmas",2.4],["point","Apontar",2.6],["think","Pensar",3.6],["armsx","Cruzar os braços",4],["reverencia","Reverência",1.9],["sentido","Sentido!"],["vem","Chamar para a briga",3],["joelho","Ajoelhar"]]],["Sentimentos",[["risada","Gargalhar",3.2],["raiva","Bater o pé",3],["medo","Tremer de medo",3.4],["vergonha","Ficar com vergonha",3.2],["susto","Levar um susto",1.8],["cry","Chorar",3.2],["coracao","Coração",3.4],["cansado","Ofegar"]]],["Animação",[["cheer","Comemorar",1.8],["vitoria","Soco no ar",2.8],["jump","Pular",1.6],["spin","Girar",1.4],["dance","Dançar",4.2],["balanco","Gingar",5.4],["polichinelo","Polichinelo",5],["merg","Mergulhar",1.9]]]];
  const ACT=/^(esc|pul|cai|risada|raiva|medo|vitoria|reverencia|polichinelo|vergonha|balanco|joelho|vem|coracao|cansado|susto|sentido|fish|sleep|item|tool|sit|lie|floor|cross|hug|ceu|lado|barriga|soneca|cama|reto|salto|merg|wave|clap|cry|armsx|point|think|cheer|jump|spin|dance|giro|voa|pousa|foge|chega|some|surge)$/,TRIP=/^(voa|pousa|foge|chega|some|surge)$/,LAY=/^(ceu|lado|barriga|soneca|cama)$/,PER=/^(sit|lie|cama|reto)$/;
  function gesto(k){const q=ACOES.flatMap(z=>z[1]).find(z=>z[0]===k);if(!q||!m||P.surf||FI||P.mv||paused())return false;if(P.act===k){stand();send(true);go();return true;}if(k==="merg"&&!H.nada?.(P)){H.seco?.();return false;}path=null;goal=null;P.aga=0;P.act=k;P.at=t;P.au=q[2]?t+q[2]:0;P.idle=0;send(true);go();return true;}
  function gest(o,e){const q=GEST[e];if(q&&!o.surf&&!o.aga&&o.act!=="fish"&&!PER.test(o.act)&&!LAY.test(o.act)&&!/^(floor|cross|hug)$/.test(o.act)){o.act=q[0];o.at=t;o.au=t+q[1];}}
  function got(img,lines,cb,itens){stand();P.act="item";P.im=img;P.at=t;P.dir="down";sfx("coin");send(true);if(!itens&&img?.src)itens=[{img:img.src,nome:/([A-ZÀ-Ú][^,.!]*?) ×\d+/.exec(lines[0])?.[1]?.split(" ").slice(-3).join(" ")||"",n:0}].filter(o=>o.nome);say("",lines,v=>{stand();send(true);cb?.(v);},null,{itens});}
  /* quadro, direção e altura do boneco conforme o que ele está fazendo */
  /* andar e correr: uma passada completa (8 quadros) a cada 2,4 quadrados */
  const STRIDE=2.4,VOLTA=9.6;
  function pose(o,moving,run,ph,sea){
    const Q=TS()?.POSE||{},a=o.act,k=t-(o.at||0);let d=o.dir,f=0,y=0;
    /* quando começou e quando parou de correr: arrancada e freada */
    const cor=moving&&run&&!sea;if(cor&&!o.cr){o.cr=1;o.ci=t;o.cf=0;}else if(!cor&&o.cr){o.cr=0;o.cf=!moving&&t-o.ci>.4?t:0;if(o.cf&&!lite()&&!a){const [dx,dy]=DIRS[d];for(let i=0;i<6;i++)parts.push({x:o.px+12+dx*7+rnd(-4,4),y:o.py+22,vx:dx*rnd(14,40)+rnd(-8,8),vy:-rnd(4,14)+dy*6,g:24,l:0,life:.45,c:"#e8dcc0",s:2,a:.7});}}
    if(a==="item")return ["down",Q.up,0];if(a==="fish")return [d,Q.rod,0];if(a==="tool"){const e=o===P?P.tl:o.ph;return [d,k<.15&&!/regador|sementes|mao/.test(e)?Q.up:Q.rod,0];}if(a==="sit"&&!moving)return [d,Q.chair??Q.ride??0,d==="up"?-9:-7];if(a==="lie"&&!moving)return ["down",Q.sleep,-14];if(a==="sleep"&&!moving)return [d==="up"?"down":d,Q.sleep,0];
    if(a==="esc")return ["up",Q.av+12+Math.floor(k*7)%4,0];if(a==="pul"||a==="cai"){const i=a==="cai"?1:k<.07?0:1;return [d,Q.av+(d==="down"?16+i:d==="up"?23+i:19+(i?1+(k>.3?1:0):0)),0];}
    if(o.aga&&!o.surf&&!a)return [d,Q.av+({down:0,left:4,right:4,up:8})[d]+(moving?Math.floor((o.rd||0)/STRIDE*6)%4:0),0];
    if(!moving&&EMT[a])return ["down",Q.em+emq(a,k),0];
    if(!moving){const zz=t%4.2<.13?3:0;
      if(a==="salto")return [d,Q.av+(d==="down"?17:d==="up"?24:20+(k>.35?1:0)),o===P?0:-Math.sin(Math.min(1,k/.7)*Math.PI)*20];if(a==="merg")return ["down",Q.up,0];
      if(a==="floor"||a==="cross"||a==="hug")return [d,Q[a],0];if(a==="ceu"||a==="cama")return ["down",zz,0];if(a==="reto")return ["down",3,2];if(a==="lado")return ["left",zz,0];if(a==="barriga")return ["up",0,0];if(a==="soneca")return ["down",3,0];
      if(a==="clap")return [d==="up"?"down":d,Q.clap+Math.floor(k*14)%4,0];if(a==="cry")return [d==="up"?"down":d,Q.weep+Math.floor(k*6)%2,0];if(a==="armsx"||a==="point"||a==="think")return [d==="up"&&a!=="point"?"down":d,Q[a],0];
      if(a==="spin")return [["down","left","up","right"][Math.floor(k*12)%4],0,0];if(a==="jump"){const s=Math.abs(Math.sin(k*5.9)),cai=Math.cos(k*5.9)*Math.sin(k*5.9)<0;return [d,Q.av+(d==="left"||d==="right"?s<.3?cai?22:19:cai?21:20:(d==="up"?23:16)+(s<.3?cai?2:0:1)),-s*13];}}
    if(!moving&&a==="wave")return ["down",Q.wave+Math.floor(k*11)%4,0];
    if(!moving&&a==="cheer")return ["down",Q.up,-Math.abs(Math.sin(k*8))*7];
    if(!moving&&a==="dance"){const i=Math.floor(k*5);return [["down","left","up","right"][i%4],i%2?Q.up:Q.wave1,i%2?-3:0];}
    if(sea)return [d,Q.swim+Math.floor(moving?(o.rd||0)*2.5:t*4)%6,lite()?0:Math.sin(t*2.2)*2-3];
    const ld=d==="left"||d==="right";
    if(o===P&&P.mv?.hop){const q=P.mv.t/P.mv.dur;return [d,Q.av+(ld?19+(q<.1?0:q<.5?1:q<.86?2:3):(d==="up"?23:16)+(q<.1?0:q<.86?1:2)),0];}
    if(cor){const k2=t-o.ci;if(k2<.15)return [d,Q.co+(ld?k2<.07?25:26:d==="up"?27:24),0];return [d,Q.co+({down:0,left:8,right:8,up:16})[d]+Math.floor((o.rd||0)/STRIDE*8)%8,0];}
    if(!moving&&!a&&o.cf&&t-o.cf<.26)return [d,Q.co+(ld?t-o.cf<.13?29:30:d==="up"?31:28),0];
    if(moving)return [d,(Q.walk||0)+Math.floor((o.rd||0)/STRIDE*8)%8,0];return [d,lite()?0:TS()?.still?.(t+(o===P?0:o.x*.7))??0,y];
  }
  /* deitado: o próprio desenho do treinador virado de lado, com a cabeça para onde ele olhava */
  /* ---------- viagem rápida: Fly (voa, pousa) e Extreme Speed (foge, chega) ---------- */
  const TRIPS={voa:1.75,pousa:1.35,foge:1,chega:.9,some:1.25,surge:1.05};
  function viagem(k,q){path=null;goal=null;keys.length=0;P.fol="";P.sc=null;FI=null;P.surf=null;P.tq=mount(q);P.act=k;P.at=t;P.au=0;P.lock=t+TRIPS[k]+.1;F.hide=1;if(k==="foge"||k==="chega")P.dir="right";else if(k==="some"||k==="surge")P.dir="down";sfx("throw");send(true);go();
    return new Promise(ok=>{const t0=performance.now(),iv=setInterval(()=>{if(P.act!==k||t-P.at>=TRIPS[k]||performance.now()-t0>TRIPS[k]*1000+1500){clearInterval(iv);ok();}},30);});}
  function pousado(){if(TRIP.test(P.act)){stand();P.lock=0;F.hide=1;send(true);go();}}
  function trip(o,id,x,y){
    const k=o.act,q=t-(o.at||0),im=montaria(o.tq),D_=TRIPS[k],L=lite(),cl=(a,b)=>Math.max(0,Math.min(1,(q-a)/(b-a))),io=v=>v*v*(3-2*v),H_=im?.height||30,W_=im?.width||30,gx=x+12,gy=y+22;
    const M=(mx,my,rt,sy=1,al=1)=>{g.globalAlpha=al;if(im){const h=Math.round(H_*sy),X=Math.round(mx-W_/2-cam.x),Y=Math.round(my-h-cam.y);if(rt){g.save();g.translate(X+W_,Y);g.scale(-1,1);g.drawImage(im,0,0,W_,h);g.restore();}else g.drawImage(im,X,Y,W_,h);}else{px(mx-14,my-12,28,8,"#ffffff");px(mx-20,my-16,8,5,"#e4f4ff");px(mx+12,my-16,8,5,"#e4f4ff");}g.globalAlpha=1;};
    const TR=(tx,ty,d,al=1)=>{const c=TS()?.canvas(id,d,TS()?.POSE?.ride??0);if(!c)return;g.globalAlpha=al;g.drawImage(c,Math.round(tx-16-cam.x),Math.round(ty-48-cam.y),32,48);g.globalAlpha=1;},st=(d,f=0,yy=0)=>person(id,d,f,x,y+yy),seat=Math.round(H_*.6),flap=L?1:1+Math.sin(t*20)*.07;
    if(k==="some"||k==="surge"){   // Teleport: o treinador afina, estica e vira um feixe de luz (ou o contrário)
      const out=k==="some",v=out?io(cl(.55,1.15)):1-io(cl(0,.5)),al=out?cl(0,.3)*(1-cl(.75,1.1)):cl(.35,.55)*(1-cl(.75,D_)),c=TS()?.canvas(id,"down",0),lz=Math.min(1,out?cl(.3,.7)*(1-cl(1.1,D_)):1-cl(.45,.9));
      if(!L)for(let i=0;i<3;i++){const z=(t*1.6+i/3)%1,R=8+z*22;g.globalAlpha=(1-z)*lz;for(let j=0;j<22;j++){const a=j/22*6.283;px(gx+Math.cos(a)*R,gy-1+Math.sin(a)*R*.42,2,1,i%2?"#ff8ad8":"#c8a0ff");}}g.globalAlpha=1;
      if(v<.9)shadow(gx,gy,Math.max(3,Math.round(9*(1-v))));if(al>0)M(gx+30,gy-3-(L?0:Math.sin(t*6)*2),0,1,al);
      if(lz>0){const H2=vh*.8*Math.max(.25,v),w=6+Math.round(14*lz*(1-v*.7));g.globalAlpha=.28*lz;px(gx-w,gy-H2,w*2,H2,"#d8a8ff");g.globalAlpha=.5*lz;px(gx-w*.5,gy-H2,w,H2,"#ffffff");g.globalAlpha=1;}
      if(c&&v<1){const w=Math.max(1,Math.round(32*(1-v))),h=Math.round(48*(1+v*1.7));g.globalAlpha=1-v*.5;g.drawImage(c,Math.round(gx-w/2-cam.x),Math.round(gy-1-h-v*18-cam.y),w,h);g.globalAlpha=1;}
      if(!L)for(let i=0;i<8;i++){const z=(t*1.5+i*.13)%1;g.globalAlpha=(1-z)*lz;px(gx+Math.sin(i*2.1)*15,gy-z*64,2,3,i%2?"#ffffff":"#ffb0e8");}g.globalAlpha=1;return;}
    if(k==="voa"){const a=io(cl(0,.55)),j=cl(.55,.8),u=cl(.85,D_),up=u*u*(vh*.72),sw=L?0:Math.sin(u*5)*14*u;
      if(j<1){shadow(gx,gy,9);M(gx+(1-a)*150+a*26*(1-j),gy-4-(1-a)*170,0,flap);if(!j)st("right");else{const h=Math.sin(j*Math.PI)*16;TR(gx,gy-j*(seat-6)-h,"left");}}
      else{g.globalAlpha=1;shadow(gx,gy,Math.max(3,Math.round(14*(1-u))));TR(gx+sw,gy-up-seat+4,"left");M(gx+sw,gy-4-up,0,flap);
        if(!L)for(let i=0;i<7;i++){const z=(t*2.4+i*.19)%1;g.globalAlpha=(1-z)*.8;px(gx+Math.cos(i*.9)*(12+z*26),gy-3-z*6-up*.25*(i%3),i%2?3:5,1,"#ffffff");}g.globalAlpha=1;}}
    else if(k==="pousa"){const d=1-io(cl(0,.75)),j=cl(.75,.95),f=cl(.98,D_);
      if(j<1){shadow(gx,gy,Math.round(6+8*(1-d)));M(gx+(L?0:Math.sin(d*4)*18*d),gy-4-d*vh*.72,1,flap);if(!j)TR(gx+(L?0:Math.sin(d*4)*18*d),gy-d*vh*.72-seat+6,"right");else TR(gx,gy-(1-j)*(seat-6)-Math.sin(j*Math.PI)*12,"right");if(d<.12&&!L)for(let i=0;i<6;i++){const z=(t*2+i*.21)%1;g.globalAlpha=1-z;px(gx+(i%2?1:-1)*(10+z*24),gy-2-z*5,4,2,"#e8dcc0");}g.globalAlpha=1;}
      else{shadow(gx,gy);M(gx+f*f*170,gy-8-f*f*190,1,flap,1-f*f);st("down",0);}}
    else{const out=k==="foge",a=io(cl(0,.26)),j=cl(.28,.42),u=out?cl(.46,D_):0,b=out?0:1-Math.pow(cl(0,.5),.55),off=out?u*u*u*(vw*.9):-b*vw*.7,end=out?0:cl(.62,D_);
      if(!out&&end>0){st("down");shadow(gx,gy);const q2=end*end*vw*.6;for(let i=2;i>=0;i--)M(gx+q2-i*16*end,gy-3,1,1,(1-end)*(1-i*.3));return;}
      if(out&&j<1){shadow(gx,gy);M(gx-(1-a)*160,gy-3,1,1,.4+.6*a);if(!j)st("right");else TR(gx,gy-j*(seat-6)-Math.sin(j*Math.PI)*14,"right");return;}
      const v=out?u:b;if(!L){for(let i=5;i>0;i--)M(gx+off-i*13*v*(out?1.4:1.2),gy-3,1,1,.16+.05*(5-i));for(let i=0;i<9;i++){const z=(i*37)%46;g.globalAlpha=Math.min(1,v*1.6)*.8;px(gx+off-40-((t*900+i*71)%110),gy-z,26+i%4*9,i%3?1:2,i%3?"#ffffff":"#ffe88c");}g.globalAlpha=1;}
      shadow(gx+off,gy,14);TR(gx+off,gy-seat+4-(L?0:Math.abs(Math.sin(t*26))*3),"right");M(gx+off,gy-3-(L?0:Math.abs(Math.sin(t*26))*3),1);}
  }
  /* na água o treinador usa a roupa de banho do armário, se tiver */
  const banho=id=>{const b=String(id).split(":")[0];return TS()?.outfits?.(b)?.includes("banho")?b+":banho":id;};
  const fita=(X,Y,w,c1="#e4faff",c2="#54b0e4")=>{g.fillStyle=c1;g.fillRect(X-w,Y,w*2,2);g.fillStyle=c2;g.fillRect(X-w+3,Y+2,w*2-6,1);};
  function body(o,id,d,f,x,y,mv){
    if(m.region==="chale")TS()?.ferr?.(id);   // adianta a folha das ferramentas de quem está no Chalé
    if(H.veste?.(o))id=banho(id);const em=H.embalo?.(o);if(em){x+=em[0];y+=em[1];}
    if(o.rv){const k=Math.min(1,(t-o.rv.t)/.2);if(k>=1||lite())o.rv=null;else{x+=o.rv.x*(1-k);y+=o.rv.y*(1-k)-Math.sin(k*Math.PI)*8;}}
    if(H.nada?.(o)){
      const X=Math.round(x+12-cam.x),L=Math.round(y+14-cam.y),w=lite()?0:Math.round(Math.sin(t*3+(o.px||0))*2),q=banho(id);
      if(!mv&&LAY.test(o.act)){const rt=o.dir==="right",c=TS()?.canvas(q,d==="left"&&rt?"right":d,f);if(!c)return;const b=lite()?0:Math.round(Math.sin(t*2)*1.4);g.save();g.translate(X,L-6+b);g.rotate(rt?Math.PI/2:-Math.PI/2);g.drawImage(c,0,0,32,48,-16,-24,32,48);g.restore();g.globalAlpha=.55;g.fillStyle="#74c8f0";g.fillRect(X-22,L+2+b,44,7);g.globalAlpha=1;fita(X,L+2+b,20+w);return;}
      let ht=32;if(o.act==="merg"){const k=t-(o.at||0);ht=k<.35?Math.round(32*(1-k/.35)):k<1.55?0:Math.min(32,Math.round(32*(k-1.55)/.3));if(!ht&&!lite())for(let i=0;i<5;i++){const z=(t*1.3+i*.21)%1;g.globalAlpha=1-z;g.fillStyle="#ffffff";g.fillRect(X-8+i*4,L-Math.round(z*12),2,2);g.globalAlpha=1;}}
      const c=TS()?.canvas(q,d,f);if(c&&ht>0)g.drawImage(c,0,0,32,ht,X-16,L-ht,32,ht);if(ht||(t*3|0)%2)fita(X,L-1,(ht?13:8)+w);return;}
    if(TRIP.test(o.act)){trip(o,id,x,y);return;}
    const rw=(!o.act||o.act==="giro")&&rodaOf(o),wc=rw&&TS()?.wheels;
    if(rw&&wc){let dd=o.dir,h=o===P?(P.mv?.hop?Math.sin(P.mv.t/P.mv.dur*Math.PI)*14:0):0;const k=(t-(o.at||0))/.55;if(o.act==="giro"&&k<1){dd=["down","left","up","right"][Math.floor(k*8)%4];h+=Math.sin(k*Math.PI)*20;}
      const f=rw==="bike"?(mv?Math.floor((o.rd||0)/4.8*8)%8:0):8+(o.act==="giro"?0:mv?Math.floor((o.rd||0)/9.6*8)%8:0),c=wc(id,dd,f);
      if(c){const s=dd==="left"||dd==="right";shadow(o.px+12,o.py+22,rw==="bike"&&s?17:10);const b=mv&&rw==="bike"&&!lite()&&Math.floor((o.rd||0)*3)%2?1:0;g.drawImage(c,0,0,48,60,Math.round(o.px-12-cam.x),Math.round(o.py-35-h-b-cam.y),48,60);if(mv&&!lite()&&rw==="bike"){const [dx,dy]=DIRS[dd];g.globalAlpha=.5;for(let i=0;i<3;i++){const q=(t*4+i*.37)%1;px(o.px+12-dx*(18+q*16)+(dy?(i-1)*9:0),o.py+6-dy*(12+q*16)+(dx?(i-1)*9:0),dx?7:1,dy?7:1,"#ffffff");}g.globalAlpha=1;}return;}}
    if(mv||!LAY.test(o.act)){if(mv||o.act!=="reto")shadow(o.px+12,o.py+22);person(id,d,f,x,y);return;}
    const bd=o.act==="cama";if(bd){x+=12;y-=9;}const rt=!bd&&o.dir==="right",c=TS()?.canvas(id,d==="left"&&rt?"right":d,f);if(!c)return;const X=Math.round(x+12-cam.x),Y=Math.round(y+8-cam.y);
    if(!bd){g.globalAlpha=.26;g.fillStyle="#141428";g.fillRect(X-22,Y+9,44,5);g.fillRect(X-19,Y+8,38,7);g.globalAlpha=1;}g.save();g.translate(X,Y);g.rotate(rt?Math.PI/2:-Math.PI/2);g.drawImage(c,0,0,c.width,c.height,-16,-24,32,48);g.restore();
  }
  const hiOf=o=>LAY.test(o.act)?-16:/^(floor|cross|hug)$/.test(o.act)?-6:0,dorme=a=>a==="reto"||a==="sleep"||a==="lie"||a==="soneca";
  /* ferramenta na mão: gira de cima para a frente. O regador só inclina e solta água */
  const TOOLC={machado:["#e05c48","#e8f0ff"],picareta:["#747c94","#e8f0ff"],enxada:["#747c94","#a0a8bc"],pa:["#747c94","#e8f0ff"],foice:["#a0a8bc","#e8f0ff"],martelo:["#747c94","#a0a8bc"]};
  function tool(o,X,Y,k,q){
    q=Math.min(1,Math.max(0,q));const D=o.dir,L=D==="left"?-1:1,sx=X+12+(D==="left"?-7:D==="right"?7:D==="up"?5:-5),sy=Y+(D==="up"?0:6);
    if(k==="regador"){const x=sx+L*4,y=sy-2;px(x-5,y-1,10,8,"#0c2a4c");px(x-4,y,8,6,"#54d4dc");px(x-4,y,3,6,"#a8f6f0");line2p(x+L*4,y+4,x+L*10,y-1+q*4,"#2894b4",2);if(!lite())for(let i=0;i<7;i++){const z=(q*2+i*.14)%1;px(x+L*(10+i%3*2+z*5),y+2+q*3+z*16,1,3,i%2?"#d8f4fb":"#83c9ee");}return;}
    if(k==="sementes"){for(let i=0;i<6;i++)px(sx+L*(4+i*2*q),sy+q*q*14+(i%3)*2-2,2,2,"#f4e0a8");return;}if(k==="mao"||!TOOLC[k])return;
    const e=1-(1-q)**3,s=D==="up"?-1:1,a=D==="left"||D==="right"?(-1.9+e*2.3):(-2.2+e*(D==="up"?1.1:3.4)),ln=k==="foice"?19:17,c=TOOLC[k],hx=D==="up"||D==="down"?Math.cos(a)*.45*ln*(D==="up"?1:-1):Math.cos(a)*L*ln,hy=Math.sin(a)*ln,tx=sx+hx,ty=sy+hy,n=Math.hypot(hx,hy)||1,ux=hx/n,uy=hy/n,vx=-uy,vy=ux;
    line2p(sx-1,sy-1,tx-1,ty-1,"#2c1b18",3);line2p(sx,sy,tx,ty,"#d9a468",1);
    const w=k==="picareta"?8:k==="foice"?11:5,both=k==="picareta"||k==="martelo",f=L*(D==="up"?-1:1);line2p(tx-(both?vx*w:0)-1,ty-(both?vy*w:0)-1,tx+vx*w*f-1,ty+vy*w*f-1,"#20182c",k==="machado"||k==="martelo"?6:4);line2p(tx-(both?vx*w:0),ty-(both?vy*w:0),tx+vx*w*f,ty+vy*w*f,c[0],k==="machado"||k==="martelo"?4:2);px(tx+vx*w*f,ty+vy*w*f,2,2,c[1]);
    if(q<.75&&q>.15&&!lite()){g.globalAlpha=.5*(1-q);for(let i=1;i<5;i++){const b=a-i*.22;px(sx+(D==="up"||D==="down"?Math.cos(b)*.45*ln*(D==="up"?1:-1):Math.cos(b)*L*ln),sy+Math.sin(b)*ln,2,2,"#ffffff");}g.globalAlpha=1;}
  }
  /* golpe de ferramenta: trava o passo por um instante e mostra para os outros */
  function swing(k,cb){const F=TS()?.FERR?.[k],h=F?F.hit/1000:.17,d=F?F.dur/1000:.36;P.act="tool";P.tl=k;P.at=t;P.au=t+d;P.lock=t+Math.min(d,h+.17);P.idle=0;path=null;send(true);setTimeout(()=>{if(m){cb?.();go();}},h*1000);go();}
  /* corpo + ferramenta na mesma arte. false: a folha do personagem ainda não chegou, vale o gesto simples */
  const usando=(o,id,k)=>{if(o.act!=="tool"||H.nada?.(o))return false;const q=H.veste?.(o)?banho(id):id,x=Math.round(o.px+12-16-cam.x),y=Math.round(o.py-26-cam.y);if(!TS()?.ferr?.(q)||!TS().FERR[k])return false;shadow(o.px+12,o.py+22);if((t-o.at)*1000>=TS().FERR[k].dur){person(q,o.dir,0,o.px,o.py);return true;}return TS().usa(g,q,k,o.dir,(t-o.at)*1000,x,y);};
  /* senta ou deita num móvel: o próximo passo levanta */
  function rest(x,y,d,a,z){path=null;goal=null;P.rv={x:P.px-x*T,y:P.py-y*T,t};P.x=x;P.y=y;P.px=x*T;P.py=y*T;P.dir=d;P.act=a;P.at=t;P.au=0;P.idle=0;P.rz=z||4;F.hide=1;send(true);go();}
  /* passos animados fora da grade: cada ponto tem x,y em pixels, tempo, altura do arco e gesto */
  function roteiro(L,cb){if(!m||P.mv||P.surf||FI||!L.length)return false;path=null;goal=null;keys.length=0;P.fol="";P.sc={L,i:-1,cb};P.lock=t+L.reduce((a,q)=>a+q.dur,0)+.1;F.hide=1;prox();go();return true;}
  function prox(){const s=P.sc,q=s.L[++s.i];if(!q){P.sc=null;P.hp=0;P.px=P.x*T;P.py=P.y*T;P.act="";F.x=P.x;F.y=P.y;F.px=P.px;F.py=P.py;F.hide=0;send(true);s.cb?.();return;}s.t=0;s.fx=P.px;s.fy=P.py;P.act=q.act||"";P.at=t;P.au=0;if(q.dir)P.dir=q.dir;P.x=Math.max(0,Math.min(m.w-1,Math.round(q.x/T)));P.y=Math.max(0,Math.min(m.h-1,Math.round(q.y/T)));q.on?.();send(true);}
  /* anda por uma lista de quadrados (treinador que vem desafiar, capanga que cerca ou foge) */
  function march(n,path,cb,run){n.path=path.map(q=>[q[0],q[1]]);n.fast=!!run;n.cb=cb;go();}
  function spawn(n){const w=walker({look:null,...n},walkers.length+7);w.tmp=1;walkers.push(w);return w;}
  function leave1(n){walkers=walkers.filter(q=>q!==n);go();}
  /* ---------- conversa: a caixa em si é de dialogo-v8.js ---------- */
  const CH=window.hhChegada.monta($(".w8-cheg"),{lite}),veio={reg:"",fora:""};   // letreiros de cidade e região: chegada-v8.js
  const DG=window.hhDialogo.monta(dlg,{lite,sfx,voz(f){try{window.hhClassicSfx?.voz?.(f);}catch(e){}},ativo:d=>D===d,segura:()=>hold,
    /* rosto de frente, 32 × 48: morador da folha, ou a arte de treinador */
    retrato(q,pisca){if(q.look){const c=TS()?.canvas(q.look,"down",pisca?3:0);if(!c)return null;const o=retratoDe(c);return [o,0,0];}const r=NPC.indexOf(q.id);return r<0||!npcs.naturalWidth?null:[npcs,pisca?96:0,r*48];}});
  const rt_=new WeakMap();function retratoDe(c){if(c.width===32&&c.height===48)return c;let o=rt_.get(c);if(!o){o=document.createElement("canvas");o.width=32;o.height=48;const q=o.getContext("2d");q.imageSmoothingEnabled=false;q.drawImage(c,0,0,32,48);rt_.set(c,o);}return o;}
  let falando=null;
  function talk(n){const f={up:"down",down:"up",left:"right",right:"left"}[P.dir];n.dir=f;n.wait=3;sfx("select");falando=n;if(H.talk?.(n,m))return;say(H.npcName?.(n)||"",n.say,()=>{if(n.act)H.npcAct?.(n.act,m);},null,{quem:n});}
  /* quem está falando: o morador da conversa, um treinador do mapa com esse nome ou um amigo da mesa */
  const rotulo=n=>({caseiro:"Morador",senhora:"Senhora",moca:"Moça",menino:"Menino",encapuzado:"Encapuzado"})[n.id]||window.hhWorldLife?.CLASSES?.[n.id]?.n||"";
  function dono(name){if(!name)return null;const nm=n=>n.tr?.name===name||H.npcName?.(n)===name;if(falando&&walkers.includes(falando)&&nm(falando))return falando;const w=walkers.find(nm);if(w)return w;const o=[...others.values()].find(q=>q.name===name);if(o)return {look:o.look,id:o.id||name};return falando&&walkers.includes(falando)&&Math.abs(falando.x-P.x)+Math.abs(falando.y-P.y)<3?falando:null;}
  const sem=s=>[...String(s||"")].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
  function say(name,lines,cb,opts,ex={}){
    if(CH.cena){CH.depois(()=>say(name,lines,cb,opts,ex));return;}   // espera a cena de chegada acabar
    const w=ex.quem||dono(name),q=!w?null:walkers.includes(w)?w.skin?{look:w.skin}:{id:w.id}:/* em morador, look é para onde ele olha; só em jogador é a aparência */w.look?{look:w.look}:{id:w.id},k=sem(name||w?.id);if(!name&&!ex.quem)falando=null;
    D={name,lines:[].concat(lines),i:0,n:0,cb,opts};keys.length=0;path=null;
    DG.abre(D,{tema:window.hhDialogo.temaDe(m),tipo:ex.tipo,quem:q,rotulo:q?.id&&!name?rotulo(w):"",semente:k%7,voz:q?(/menino|crianca/.test(q.id||"")?720:/anciao|ferreiro|guarda|coveiro|minerador|montanhista/.test(q.id||"")?250:380)+k%90:0,itens:ex.itens});go();}
  function nextLine(){if(!D)return;const r=DG.avanca(D);if(!r)return;if(r.passa){D.i++;DG.linha(D);return;}closeDlg(r.resp);}
  function closeDlg(v){const cb=D?.cb;clearInterval(D?.iv);D=null;DG.fecha();cv.focus({preventScroll:true});cb?.(v);}
  dlg.addEventListener("click",e=>{e.stopPropagation();const o=e.target.closest("[data-o]");if(o){closeDlg(o.dataset.o);return;}if(e.target.closest(".w8-opts"))return;nextLine();});

  /* ---------- mapinha ---------- */
  const MC=["#0c0b12","#3f8fd2","#a8e0f4","#dcb274","#f0dca0","#d9c49e","#86c456","#eef5fd","#80788e","#c48c52","#d6c6aa","#c8433f","#ba844c","#2e2938","#8d9bb8","#ecdcc8","#9ccc5e","#f4f4ff","#ff7a28","#33406e"];
  /* peças do mapa em ordem de profundidade: [peça, x, y] em pontos do jogo. Usado pela miniatura */
  function pecas(q){const o=[];for(const e of q.objs){const a=A[e.n];if(!a||e.crow)continue;const d=a[8]||{},f=e.flat||d.flat;o.push([a,e.x*T-a[4],(e.y+1)*T-a[5]+(e.dy||0),f?-1:(e.y+1)*T]);}for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const k=q.tall[y*q.w+x];if(!k||k===7)continue;const a=A[TALL_NAME[k]+((x*7+y*13)%3)];if(a)o.push([a,x*T-a[4],(y+1)*T-a[5],(y+1)*T-1]);}return o.sort((p,q)=>p[3]-q[3]);}
  const folhas=q=>{load();if(usaK(q))pedeK();const ok=im=>im.complete&&im.naturalWidth?0:new Promise(r=>{im.addEventListener("load",r,{once:true});im.addEventListener("error",r,{once:true});});return Promise.all([ok(atlas),usaK(q)?ok(atlasK):0,ok(npcs)]);};
  const ME={get m(){return m;},P,MC,el,mini,H:()=>H,map:id=>getMap(id),pecas,folha:folhaDe,folhas,npcs,npcRow:id=>NPC.indexOf(id),gente:()=>walkers,outros:()=>others.values(),sfx,irPara,foco:()=>cv.focus({preventScroll:true}),ocupado:()=>paused()||!!P.mv&&false,para(){keys.length=0;path=null;goal=null;}};
  const MA=window.hhMapaArea?.monta(ME);
  const miniPaint=()=>MA?.sujo(),miniDot=()=>MA?.tique(t);
  /* anda até (x,y), ou até o quadrado livre mais perto */
  function irPara(x,y){if(!m||paused()||P.surf)return false;let p=findPath(x,y,0),q=null;if(!p){p=findPath(x,y,1);q=[x,y];}for(let r=1;r<5&&!p;r++)for(let j=-r;j<=r&&!p;j++)for(let i=-r;i<=r&&!p;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&x+i>=0&&y+j>=0&&x+i<m.w&&y+j<m.h&&!m.solid[(y+j)*m.w+x+i]){p=findPath(x+i,y+j,0);q=null;}if(!p)return false;path=p;goal=null;P.fol="";go();return true;}
  function see(){if(!m.sec)return;const s=H.seen?.(m);if(!s)return;let ch=false;for(const [a,b] of [[0,0],[4,0],[-4,0],[0,4],[0,-4]]){const x=P.x+a,y=P.y+b;if(x<0||y<0||x>=m.w||y>=m.h)continue;const k=(y>>3)*m.sw+(x>>3);if(!s[k]){s[k]=1;ch=true;(P.ns=P.ns||[]).push(k);}}if(ch){shareSeen(0,P.ns);P.ns=null;miniPaint();}if(ch)H.onSeen?.(m,m.sec.filter(k=>s[k]).length/Math.max(1,m.sec.length));}

  /* ---------- desenho ---------- */
  const spr=(a,x,y)=>{const [f,sy]=folhaDe(a);if(f.naturalWidth)g.drawImage(f,a[0],sy,a[2],a[3],Math.round(x-cam.x),Math.round(y-cam.y),a[2],a[3]);};
  const SWAP={bau:["bau1","chest"],ostra1:["ostra0","clam"],parada:["parada1","stop"],covil0:["covil","raid"]},FR=[1,0,2,0],px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x-cam.x),Math.round(y-cam.y),w,h);};
  function shadow(x,y,r=9){if(capt){if(capt.mede)capt.som.push([x,y,r]);return;}g.globalAlpha=.28;g.fillStyle="#141428";const X=Math.round(x-cam.x),Y=Math.round(y-cam.y);g.fillRect(X-r,Y-2,r*2,4);g.fillRect(X-r+2,Y-3,r*2-4,6);g.globalAlpha=1;}
  function person(id,dir,fr,x,y,npcRow){
    const X=Math.round(x-4-cam.x),Y=Math.round(y-26-cam.y);
    if(npcRow!=null){if(!npcs.complete||!npcs.naturalWidth)return;const w8=fr>3&&npcw.naturalWidth,sh=w8?npcw:npcs;if(fr>3&&!w8)fr=FR[(fr-4)>>1];const c=w8?({down:0,left:8,right:8,up:16})[dir]+fr-4:({down:0,left:4,right:4,up:8})[dir]+fr;if(dir==="right"){g.save();g.translate(X+32,Y);g.scale(-1,1);g.drawImage(sh,c*32,npcRow*48,32,48,0,0,32,48);g.restore();}else g.drawImage(sh,c*32,npcRow*48,32,48,X,Y,32,48);}
    else{const c=TS()?.canvas(id,dir,fr);if(c?.width===56)g.drawImage(c,0,0,56,60,X-12,Y-10,56,60);else if(c)g.drawImage(c,0,0,c.width,c.height,X,Y,32,48);}
  }
  function bubble(x,y,e){if(capt&&!capt.ui){if(capt.mede)capt.txt.push(()=>bubble(x,y,e));return;}g.font="14px system-ui";g.textAlign="center";const X=Math.round(x+12-cam.x),Y=Math.round(y-36-cam.y);g.fillStyle="#181a24";g.fillRect(X-12,Y-13,24,20);g.fillRect(X-2,Y+7,4,4);g.fillStyle="#fffdf3";g.fillRect(X-10,Y-11,20,16);g.fillRect(X-1,Y+5,2,4);if(e==="!"){g.fillStyle="#e0405a";g.fillRect(X-2,Y-9,4,8);g.fillRect(X-2,Y+1,4,3);}else{g.fillStyle="#222";g.fillText(e,X,Y+2);}}
  /* Pokémon do mapa: b guarda o jeito, a pose (fa/f0) e o balão (fe/fet) dele */
  function bicho(b,im,x,y,rt,mv,v=2.3){const B=window.hhBicho;if(!B){shadow(x+12,y+21,8);flip(im,x,y,rt);return null;}const act=b.fa||(b.joy&&t-b.joy<1.3?"feliz":""),a0=b.fa?b.f0:b.joy||0,leve=lite();
    const q=B.desenha(g,im,x+12-cam.x,y+T-1-cam.y,{j:b.j,act,a0,mv:mv&&!act,t,ph:t*v,i:b.i||0,rt,tipo:b.tp,leve,sombra:r=>shadow(x+12,y+21,r)},b);if(q.act==="truque"&&!leve){const k=q.u/B.DUR.truque;B.porCima(g,b.tp,k,q.u,q.X,y+T-1-cam.y,q.w,im.height);B.solta((x,y,o)=>parts.push({x,y,...o}),b.tp,k,b.ft&&t-b.ft<.1?t-b.ft:.016,x+12,y+T-1,q.sg,q.w,im.height);b.ft=t;}
    const Y=y+T-4-q.topo-cam.y;if(q.act==="dorme"&&!leve)B.zzz(g,x+16-cam.x,Y+4,t+(b.i||0));if(b.fe&&t-b.fet<2.4){if(!B.balao(g,x+12-cam.x,Y,b.fe,t-b.fet))bubble(x,Y+cam.y+29,b.fe);}return q;}
  function flip(im,x,y,rt,b=0){const X=Math.round(x+12-im.width/2-cam.x),Y=Math.round(y+T-1-im.height-b-cam.y);if(rt){g.save();g.translate(X+im.width,Y);g.scale(-1,1);g.drawImage(im,0,0);g.restore();}else g.drawImage(im,X,Y);}
  function speech(x,y,s){if(capt&&!capt.ui){if(capt.mede)capt.txt.push(()=>speech(x,y,s));return;}g.font="700 9px system-ui";g.textAlign="center";const L=[];let l="";for(const w of s.split(" ")){if((l+" "+w).trim().length>24&&l){L.push(l);l=w;}else l=(l+" "+w).trim();}L.push(l);const n=L.slice(0,7),w=Math.ceil(Math.max(...n.map(q=>g.measureText(q).width)))+12,h=n.length*11+7,X=Math.round(Math.max(w/2+3,Math.min(vw-w/2-3,x+12-cam.x))),Y=Math.round(y-30-h-cam.y);g.fillStyle="#181a24";g.fillRect(Math.round(X-w/2)-2,Y-2,w+4,h+4);g.fillStyle="#fffdf3";g.fillRect(Math.round(X-w/2),Y,w,h);g.fillRect(Math.round(x+10-cam.x),Y+h,4,4);g.fillStyle="#1d1f29";n.forEach((q,i)=>g.fillText(q,X,Y+12+i*11));}
  function tag(x,y,n,v){if(capt&&!capt.ui){if(capt.mede)capt.txt.push(()=>tag(x,y,n,v));return;}g.font="700 8px system-ui";g.textAlign="center";const X=Math.round(x+12-cam.x),Y=Math.round(y-30-cam.y),w=Math.ceil(g.measureText(n).width)+6;g.fillStyle="rgba(20,22,36,.78)";g.fillRect(X-w/2,Y-8,w,11);g.fillStyle="#fff";g.fillText(n,X,Y);if(v!=null&&v<100){g.fillStyle="#181a24";g.fillRect(X-13,Y+3,26,4);g.fillStyle=v>40?"#3fae5c":"#e0564a";g.fillRect(X-12,Y+4,Math.round(24*v/100),2);}}
  function draw(){
    if(!m)return;moldura();const C=H.cond?.()||{wk:"clear",tk:"day"},out=m.kind==="out",L=lite();
    if(hdVale()){if(drawHD(C,L))return;}else hdMostra(false);
    chao(C,L);const {E,pz}=figuras(C,L);
    E.sort((a,b)=>a.z-b.z);
    const pl=P.px+2,pr=P.px+22,pt=P.py-20,pb=P.py+18;
    for(const e of E){if(e.fn){e.fn();continue;}
      const a=e.a,big=a[3]>58&&!e.g&&e.z>pz&&e.x+8<pr&&e.x+a[2]-8>pl&&e.y+6<pb&&e.y+a[3]-8>pt;if(big&&!e.d.gap)g.globalAlpha=.45;
      if(e.g&&m.rs&&m.rs[0]===e.tx&&m.rs[1]===e.ty&&t-m.rs[2]<.35&&!L)spr(a,e.x+Math.sin(t*40)*1.4,e.y);else{const sw=e.o&&SWAP[e.o.n],a2=sw&&H.used?.(m,sw[1],e.o.x,e.o.y)?A[sw[0]]:null;if(a2)spr(a2,e.o.x*T-a2[4],(e.o.y+1)*T-a2[5]);else spr(a,e.x,e.y);}
      if(e.mill){const q=A["pas"+(L?0:Math.floor(t*5)%4)];spr(q,e.mill[0]-q[4],e.mill[1]-q[5]);}g.globalAlpha=1;}
    if(ghost){const a=A["bruxa"+Math.floor(t*4)%2],q=ghost.t/2.6;g.globalAlpha=Math.min(1,Math.sin(Math.min(1,q)*Math.PI)*1.2);spr(a,ghost.x-a[2]/2,ghost.y-a[3]+20-q*16);g.globalAlpha=1;}
    for(const p of parts){g.globalAlpha=Math.min(1,(p.life-p.l)*3)*(p.a||1);px(p.x,p.y,p.s,p.s,p.c);}g.globalAlpha=1;
    falaP();
    light(C);if(m.lume)lumeira();
    for(const [bx,by] of m.beams||[]){const X=(bx+1)*T,Y=(by+1)*T;for(let i=0;i<4;i++){g.globalAlpha=.15+.04*Math.sin(t*1.6+i);const w=30-i*6;for(let y=0;y<150;y+=3)px(X-w+y*.10,Y-y,w*2-y*.20,3,"#f4ffff");}g.globalAlpha=.7;for(let i=0;i<4;i++){const q=(t*.3+i*.25)%1;px(X-16+i*10,Y-q*90,2,2,"#ffffff");}g.globalAlpha=1;}
    if(!solo){weather(C,out);miniDot();}
  }
  /* o chão e tudo que fica deitado nele */
  function chao(C,L){
    g.globalAlpha=1;g.fillStyle="#0c0b12";g.fillRect(0,0,vw,vh);
    for(const [x,y] of visible()){const c=chunk(x,y,true);if(c&&c!==true)g.drawImage(c,x*CS-cam.x,y*CS-cam.y);}
    const x0=Math.floor(cam.x/T),x1=Math.ceil((cam.x+vw)/T),y0=Math.floor(cam.y/T),y1=Math.ceil((cam.y+vh)/T);
    // água brilhando e cachoeiras
    if(!L&&!capt)for(let y=Math.max(0,y0);y<Math.min(m.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(m.w,x1);x++){const k=m.mat[y*m.w+x];if(k===1){const h=(x*73+y*151)%97,q=(t*.6+h/97)%1;if(q<.32){g.globalAlpha=1-Math.abs(q-.16)*6;px(x*T+h%14,y*T+(h*7)%20,5+h%5,1,"#d8f4fb");g.globalAlpha=1;}}else if(k===2){const h=(x*37+y*91)%211;const q=(t*.35+h/211)%1;if(q<.05){px(x*T+h%20,y*T+(h*3)%20-1,1,3,"#ffffff");px(x*T+h%20-1,y*T+(h*3)%20,3,1,"#ffffff");}}}
    for(const [fx,fy,fw,fh] of m.falls){const X=fx*T,Y=fy*T,W=fw*T,Hh=fh*T;if(X>cam.x+vw||X+W<cam.x||Y>cam.y+vh||Y+Hh+10<cam.y)continue;px(X,Y-2,W,Hh+2,"#4a95d6");for(let i=0;i<W;i+=3){const h=(i*37)%29,o=((t*70+h*9)%34);for(let y=-34+o;y<Hh;y+=34){const a=Math.max(0,y),b=Math.min(Hh,y+12+h%10);if(b>a)px(X+i,Y+a,i%2?1:2,b-a,h%3?"#bfe8fb":"#ffffff");}}px(X,Y-2,W,3,"#d8f4fb");for(let i=0;i<W;i+=5){const h=Math.sin(t*6+i)*2;px(X+i-1,Y+Hh-3+h,6,5,i%2?"#ffffff":"#d8f4fb");}}
    for(const [k] of m.dives){const x=k%m.w,y=k/m.w|0;if(x<x0-1||x>x1||y<y0-1||y>y1)continue;if(m.dives.has(k-1)||m.dives.has(k-m.w))continue;const X=x*T+36,Y=y*T+24;for(let j=-19;j<20;j++){const q=1-(j/19)**2,w=Math.sqrt(Math.max(0,q))*37+Math.sin(t*1.5+j*.45)*2.2+Math.sin(j*1.3)*1.6;if(w<4)continue;g.globalAlpha=.36;px(X-w,Y+j,w*2,1,"#123c78");if(w>14&&Math.abs(j)<14){g.globalAlpha=.42;px(X-w+9,Y+j,w*2-18,1,"#0c2450");}}g.globalAlpha=.8;if(!L)for(let i=0;i<5;i++){const q=(t*.5+i*.23)%1;px(X-22+i*11+Math.sin(t*3+i)*2,Y+8-q*22,2,2,q<.8?"#d8f4fb":"#ffffff");}g.globalAlpha=1;}
    // camadas
    const flat=vistos(y0,y1,0);
    for(const e of flat)spr(e.a,e.x,e.y);
    H.flat?.({spr,px,A,g,T,cam,t,L,x0,x1,y0,y1},m);
    // névoa rasteira do castelo
    for(let y=Math.max(0,y0);y<Math.min(m.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(m.w,x1);x++)if(m.tall[y*m.w+x]===7){const h=(x*31+y*17)%13;if((x+y)%2)continue;g.globalAlpha=.55+.25*Math.sin(t+h);const o=L?0:Math.sin(t*.4+h)*9;g.drawImage(fogOf(h),0,0,260,90,Math.round(x*T-32+o-cam.x),Math.round(y*T-8+h%5-cam.y),88,40);g.globalAlpha=1;}
    if(capt)for(const q of pegadas){const k=1-(t-q.t)/14;if(k<=0)continue;g.globalAlpha=.30*k;px(q.x,q.y,3,2,q.c);g.globalAlpha=1;}
  }
  const vistos=(y0,y1,em)=>{const o=[],by=Math.max(0,y0-1),ey=Math.min(m.h+1,y1+21);for(let j=by;j<=ey;j++)for(const e of buckets[j]){const a=e.a;if(e.z<0===!!em||e.x>cam.x+vw+60||e.x+a[2]<cam.x-60||e.y>cam.y+vh+40||e.y+a[3]<cam.y-40)continue;o.push(e);}return o;};
  /* tudo que fica em pé */
  /* quem tem desenho próprio no mapa, parado: assets/webp/treinadores/<nome>-mapa.webp */
  const FG={},figu=k=>{let i=FG[k];if(!i){i=FG[k]=new Image();i.onload=()=>go();i.src=`assets/webp/treinadores/${k}-mapa.webp?v=${V}`;}return i.complete&&i.naturalWidth?i:null;};
  function figuras(C,L){
    const x0=Math.floor(cam.x/T),x1=Math.ceil((cam.x+vw)/T),y0=Math.floor(cam.y/T),y1=Math.ceil((cam.y+vh)/T);
    const E=vistos(y0,y1,1),API=H.ents?{hd:capt,spr,px,shadow,flip,bicho,bubble,star,person,tag,A,g,T,cam,t,L,parts,x0,x1,y0,y1,P}:null;if(API)H.ents(E,API,m);
    // itens no chão
    m.items.forEach(([x,y,sea],i)=>{if(x<x0-1||x>x1||y<y0-1||y>y1+1||!H.itemThere?.(m,i))return;const a=sea?A["boiando"+(Math.floor(t*1.3+i)%2)]:A.achado;E.push({z:(y+1)*T-(sea?6:0),fn(){spr(a,x*T-a[4],(y+1)*T-a[5]+(sea&&!L?Math.sin(t*2+i)*1.5:0));if(!L&&(t*.7+i*.31)%1<.22)star(x*T+16,y*T+4);}});});
    for(const n of walkers){if(!visibleNpc(n)||n.px<cam.x-40||n.px>cam.x+vw+40||n.py<cam.y-60||n.py>cam.y+vh+60)continue;const fr=n.mv?4+Math.floor(t*17)%8:n.skin&&!lite()?TS()?.still?.(t+n.i*1.7)??0:((t+n.i*1.7)%4<.13?3:0),fs=n.mv&&n.skin?(TS()?.POSE?.walk||0)+fr-4:fr;E.push({z:n.py+T-1,q:n,fn(){if(n.fig){const f=figu(n.fig);shadow(n.px+12,n.py+22,13);if(f){const y=Math.round(n.py+24-f.height-cam.y),x=Math.round(n.px+12-f.width/2-cam.x);if(n.dir==="right"){g.save();g.translate(x+f.width,y);g.scale(-1,1);g.drawImage(f,0,0);g.restore();}else g.drawImage(f,x,y);}}else if(n.ghost){g.globalAlpha=.62+.14*Math.sin(t*2);person("",n.dir,0,n.px,n.py+Math.sin(t*1.6)*2-2,NPC.indexOf(n.id));g.globalAlpha=1;}else{shadow(n.px+12,n.py+22);person(n.skin||"",n.dir,fs,n.px,n.py,n.skin?null:NPC.indexOf(n.id));}if(n.em==="bal"){const a=A.ic_balanca;g.drawImage(atlas,a[0],a[1],a[2],a[3],Math.round(n.px+12-14-cam.x),Math.round(n.py-52-cam.y),28,28);}else if(n.em)bubble(n.px,n.py-10,n.em);}});}
    for(const o of others.values()){if(o.map!==m.id)continue;if(o.au&&t>o.au){o.au=0;o.act="";}const mv=o.mvT>t;
      if((o.f||o.fu)&&!o.surf&&!m.fundo&&o.tr){const fx=o.tx,fy=o.ty;E.push({z:fy+T-2,q:{px:fx,py:fy},fn(){const fm=window.hhBicho?.arte(o.f,o.fs,o.fu,o.fv)||(o.f?mon(o.f,o.fs):null);if(!fm)return;o.fj=o.fj||{};if(o.fj.id!==(o.f||o.fu))Object.assign(o.fj,{id:o.f||o.fu,j:window.hhBicho?.jeito(o.f)});const [gx,gy]=folga(o.fj,fm,fx,fy,o.px,o.py);bicho(o.fj,fm,gx,gy,o.dir==="right",mv,o.run?3.6:2.3);}});}
      E.push({q:o,z:o.py+T-1+(TRIP.test(o.act)?500:0)+(o.act==="sit"?4:o.act==="lie"||o.act==="cama"||o.act==="reto"?28:0),fn(){if(o.surf)rider(o.look,o.dir,o.px,o.py,o.surf,mv);else{const [d,f,dy]=pose(o,mv,o.run,t*4,m.fundo||H.nada?.(o)),fs=o.act==="fish",b=fs&&bobOf(o,m);if(fs&&o.dir==="up")rod(o,o.px,o.py,b,o.ph||"wait",1);if(usando(o,o.look,o.ph))return;if(o.act==="tool"&&o.dir==="up")tool(o,o.px,o.py-4,o.ph,(t-o.at)/.34);body(o,o.look,d,f,o.px,o.py+dy-(o.hA&&t-o.hA<.3?Math.sin((t-o.hA)/.3*Math.PI)*12:0),mv);if(fs&&o.dir!=="up")rod(o,o.px,o.py,b,o.ph||"wait",1);if(o.act==="tool"&&o.dir!=="up")tool(o,o.px,o.py,o.ph,(t-o.at)/.34);}
        tag(o.px,o.py-(o.surf?14:0),o.name,o.v);const by=o.py-17-(o.surf?14:0)-hiOf(o);if(o.txt&&t-o.tt<6)speech(o.px,by,o.txt);else if(o.st==="b")bubble(o.px,by,"⚔️");else if(dorme(o.act))bubble(o.px,by,"💤");else if(o.et&&t-o.et<3)bubble(o.px,by,o.emote);}});}
    for(const c of crows)E.push({z:c.y+T+(c.fly?400:0),fn(){const a=A["corvo"+(c.fly?1+Math.floor(t*9)%2:0)];spr(a,c.x-a[4],c.y+T-a[5]);}});
    const bz=bossHere();if(bz&&m.boss){const x=m.boss[0]*T+12,y=(m.boss[1]+1)*T;E.push({z:y,fn(){shadow(x,y-3,22);if(bz.img){const k=L?0:Math.sin(t*2)*1.5;const im=bz.img;g.drawImage(im,Math.round(x-im.width/2-cam.x),Math.round(y-im.height+(bz.pad||0)-cam.y+k),im.width,im.height);}const cy=y-(bz.img?bz.img.height-(bz.pad||0)*2:40)-10+Math.sin(t*3)*2;px(x-7,cy,14,5,"#ffd95a");px(x-7,cy-4,3,4,"#ffd95a");px(x-1,cy-5,3,5,"#ffd95a");px(x+5,cy-4,3,4,"#ffd95a");px(x-7,cy+4,14,1,"#b8741e");}});}
    if(F.ok&&!F.hide&&!solo&&F.img){const im=window.hhBicho?.arte(F.id,F.sh,F.u,F.vira)||F.img;E.push({z:F.py+T-2,q:F,fn(){if(H.nada?.(F)){const b=L?0:Math.abs(Math.sin(t*3)),X=Math.round(F.px+12-im.width/2-cam.x);shadow(F.px+12,F.py+21,8);const h=Math.ceil(im.height*.68),y1=Math.round(F.py+14-cam.y);g.save();if(F.dir==="right"){g.translate(X*2+im.width,0);g.scale(-1,1);}g.drawImage(im,0,0,im.width,h,X,y1-h,im.width,h);g.restore();fita(X+(im.width>>1),y1-1,im.width/2-2|0);return;}const [gx,gy]=folga(F,im,F.px,F.py,P.px,P.py);bicho(F,im,gx,gy,F.dir==="right",!!P.mv&&!!F.to,P.run||rodaOf(P)?3.6:2.3);}});}
    const hop=(P.mv?.hop?Math.sin(P.mv.t/P.mv.dur*Math.PI)*14:0)+(P.hp||0),ph=P.mv?P.mv.t/P.mv.dur+P.step:0,pz=P.py+T-1.5+(P.sc?P.sc.L[P.sc.i]?.z||0:0);
    let [pd,fr,pdy]=pose(P,!!P.mv&&!P.slide,P.run,ph,m.fundo||H.nada?.(P));if(!P.mv&&!P.act&&!P.pose&&P.idle>6&&P.idle%9<1.7)pd=P.idle%9<.85?"left":"right";
    E.push({q:P,eu:1,z:pz+(TRIP.test(P.act)?500:0)+(PER.test(P.act)?P.rz||4:0),fn(){if(solo)return;const me=H.look?.()||"ranger";if(P.surf)rider(me,P.dir,P.px,P.py,P.surf,!!P.mv,-hop);else{if(FI&&P.dir==="up")rod(P,P.px,P.py,FI.b,FI.ph,FI.t);if(usando(P,me,P.tl))return;if(P.act==="tool"&&P.dir==="up")tool(P,P.px,P.py-4,P.tl,(t-P.at)/.34);body(P,me,pd,fr,P.px,P.py-hop+pdy,!!P.mv);if(FI&&P.dir!=="up")rod(P,P.px,P.py,FI.b,FI.ph,FI.t);if(P.act==="tool"&&P.dir!=="up")tool(P,P.px,P.py,P.tl,(t-P.at)/.34);
      if(P.act==="item"&&P.im?.complete&&P.im.naturalWidth){const k=Math.min(1,(t-P.at)*5),y=P.py-50+(1-k)*16;g.imageSmoothingEnabled=false;if(!L)for(let i=0;i<8;i++){const a=i*Math.PI/4+t*1.4;for(let q=13;q<19;q+=2)px(P.px+12+Math.cos(a)*q,y+12+Math.sin(a)*q,1,1,"#fff6b8");}g.drawImage(P.im,Math.round(P.px+12-13-cam.x),Math.round(y-1-cam.y),26,26);}}}});
    return {E,pz};
  }
  function falaP(){
    const hi=(P.surf?14:0)+hiOf(P);if(solo){}else if(P.txt&&t-P.tt<6)speech(P.px,P.py-8-hi,P.txt);else if(dorme(P.act))bubble(P.px,P.py-6-hiOf(P),"💤");else if(P.alert>t)bubble(P.px,P.py-10-hi,"!");else if(P.et&&t-P.et<3)bubble(P.px,P.py-8-hi,P.emote);
  }
  function star(x,y){px(x,y-2,1,5,"#ffffff");px(x-2,y,5,1,"#ffffff");}
  /* ---------- luz ---------- */
  const COL={w:[255,196,110],b:[96,196,255],f:[255,150,70],v:[190,130,255],a:[110,235,240],r:[255,140,190],g:[120,255,190],d:[255,244,214],p:[255,232,190]};
  function ambient(C){
    const d=C.tk,mo=m.mood;if(mo==="sea")return m.biome==="concha"?[178,218,240]:[128,186,232];if(m.kind==="cave")return m.region==="typhon"?[150,96,110]:[92,84,140];if(mo==="jardim")return [214,222,250];if(mo==="castle")return [96,108,172];if(m.kind==="in")return m.biome==="casafria"?[150,158,196]:m.region==="chale"?({day:null,dusk:[255,226,200],night:[164,150,186]})[d]:d==="night"?[214,196,190]:null;
    if(m.region==="frostrine")return mo==="dark"?({day:[136,150,198],dusk:[112,110,170],night:[66,78,138]})[d]:mo==="haunt"?({day:[164,178,218],dusk:[136,128,186],night:[86,100,166]})[d]:({day:[190,204,236],dusk:[160,150,206],night:[84,98,164]})[d];
    if(m.region==="typhon")return ({day:[255,222,206],dusk:[246,170,146],night:[132,92,132]})[d];
    let c=({day:null,dusk:[255,206,164],night:[92,104,176]})[d];if(!c&&(C.wk==="rain"||C.wk==="fog"))c=[206,212,226];return c;
  }
  const fogs=[];
  function fogOf(i){if(fogs.length)return fogs[i%3];for(let q=0;q<3;q++){const w=260,h=90,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),im=x.createImageData(w,h),n=G.pnoise(6,300+q),n2=G.pnoise(18,310+q);for(let v=0;v<h;v++)for(let u=0;u<w;u++){const k=(v*2%192)*192+u%192,e=1-Math.pow(Math.abs(u/w*2-1),2.2)-Math.pow(Math.abs(v/h*2-1),2),a=e*(.45+n[k]*.75+n2[k]*.3)-.25,l=Math.max(0,Math.min(5,Math.floor(a*6+((u+v*2)%4)/4-.4)));const p=(v*w+u)*4;im.data[p]=im.data[p+1]=im.data[p+2]=255;im.data[p+3]=l*22;}x.putImageData(im,0,0);fogs.push(c);}return fogs[i%3];}
  /* vista de cima: as clareiras ficam claras e a mata em volta escurece */
  function lumeira(){let c=m._lum;if(!c){c=document.createElement("canvas");c.width=m.w;c.height=m.h;const q=c.getContext("2d"),d=q.createImageData(m.w,m.h),s=m.sombra||[.3,.36,.5];for(let i=0;i<m.lume.length;i++){const v=Math.min(1,m.lume[i]/200*.94+.06);for(let k=0;k<3;k++)d.data[i*4+k]=255*(s[k]*.9*(1-v)+v);d.data[i*4+3]=255;}q.putImageData(d,0,0);Object.defineProperty(m,"_lum",{value:c,enumerable:false,configurable:true});}
    g.save();g.globalCompositeOperation="multiply";g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(c,-cam.x,-cam.y,m.w*T,m.h*T);g.restore();}
  const glow={};
  function glowOf(k,r){const id=k+r;let c=glow[id];if(c)return c;c=document.createElement("canvas");c.width=c.height=r*2;const q=c.getContext("2d"),[R,Gr,B]=COL[k];for(let i=0;i<7;i++){const f=1-i/7;q.globalAlpha=.055+.03*i;q.fillStyle=`rgb(${R},${Gr},${B})`;const rr=Math.round(r*f);for(let y=-rr;y<rr;y+=2){const w=Math.floor(Math.sqrt(rr*rr-y*y)/2)*2;q.fillRect(r-w,r+y,w*2,2);}}return glow[id]=c;}
  function light(C){
    const a=ambient(C);if(!a)return;const dark=(a[0]+a[1]+a[2])/3;lg.globalCompositeOperation="source-over";lg.globalAlpha=1;lg.fillStyle=`rgb(${a})`;lg.fillRect(0,0,vw,vh);lg.globalCompositeOperation="lighter";
    const put=(x,y,r,k,s)=>{x-=cam.x;y-=cam.y;if(x<-r||y<-r||x>vw+r||y>vh+r)return;const c=glowOf(k,r);lg.globalAlpha=s;lg.drawImage(c,Math.round(x-r),Math.round(y-r));};
    const str=Math.min(1,(255-dark)/120);let i=0;for(const [x,y,r,k,win] of m.L){i++;if(win&&C.tk==="day"&&m.region!=="frostrine")continue;const fl=lite()?1:k==="f"||k==="b"?.86+.14*Math.sin(t*(5+i%4)+i*2):1;put(x,y,r,k,str*fl);}
    if(m.kind==="cave"||m.mood==="castle"||(C.tk==="night"&&m.kind==="out")||m.mood==="dark")put(P.px+12,P.py+4,m.kind==="cave"||m.mood==="castle"?92:70,"p",m.kind==="cave"?.95:.7);
    if(ghost)put(ghost.x,ghost.y-10,70,"b",Math.sin(Math.min(1,ghost.t/2.6)*Math.PI));
    g.globalCompositeOperation="multiply";g.globalAlpha=1;g.drawImage(lc,0,0);g.globalCompositeOperation="source-over";
    // brilho por cima
    g.globalCompositeOperation="lighter";for(const [x,y,r,k,win] of m.L){if(win&&C.tk==="day"&&m.region!=="frostrine")continue;const X=x-cam.x,Y=y-cam.y;if(X<-r||Y<-r||X>vw+r||Y>vh+r)continue;g.globalAlpha=.20*str;g.drawImage(glowOf(k,Math.round(r*.5)),Math.round(X-r*.5),Math.round(Y-r*.5));}
    g.globalAlpha=1;g.globalCompositeOperation="source-over";
  }
  /* ---------- vista 2D com 3D (world-hd-v8.js) ---------- */
  const hc=el.querySelector(".w8-hd");let hd=null,hdEsc=1,hdErro=false,hdQ=1,hdLento=0,hdN=0,hdAt=false,capt=null,ondas=[],pegadas=[],folhaH=0,raio=null;
  /* agachado: passo lento, sem rodas e mais difícil de ver */
  function agacha(v=!P.aga){if(!m||v&&(P.surf||FI||P.sc||m.fundo||m.casa))return false;v=!!v;if(!!P.aga===v)return v;if(v)stand();P.aga=v?1:0;P.idle=0;send(true);H.agachou?.(v);go();return v;}
  const hdQuer=()=>{try{return localStorage.getItem("hh-vista")||"3d";}catch(e){return "3d";}};
  function hdVale(){if(hdErro||solo||!root3()||hdQuer()==="2d"||lite()&&hdQuer()!=="3d!"||!m||m.casa||m.hd===0||H.cam?.(m,vw,vh,Z)||el.closest(".bld,.deco"))return false;
    if(!hd){try{hd=window.hhWorldHD.cria(hc);}catch(e){console.warn(e.message);}if(!hd){hdErro=true;return false;}hc.addEventListener("webglcontextlost",e=>{e.preventDefault();hdErro=true;hdMostra(false);if(m)draw();});}return !hd.perdeu();}
  const root3=()=>!!window.hhWorldHD;
  function hdMostra(v){if(hdAt===v)return;hdAt=v;hc.hidden=!v;cv.style.opacity=v?"0":"";el.classList.toggle("hd",v);if(!v&&(cv.width!==vw||cv.height!==vh)){cv.width=lc.width=vw;cv.height=lc.height=vh;g.imageSmoothingEnabled=false;}}
  const BALANCA=[[/^arvorona/,2.6],[/^(tree|qtree|o_t(betula|ipe|azul|cerejeira|jacaranda|salgueiro|roxa|bordo|macieira|limoeiro|palmeira|carvalho|natal|neve)|apr_|palma|oliveira)/,2],[/^(pine|dpine|o_tcipreste|o_bamboogrove)/,1.3],[/^(jard|girassol|o_lavender|sebe|moita|alga|coral|h_sunflower|ark_(milho|trigo)|pl_)/,1.1],[/^(dead|o_tseca)/,.6]];
  const balanco=e=>{if(e.sw!==undefined)return e.sw;let v=0;if(e.g)v=-2;else if(e.o)for(const [q,a] of BALANCA)if(q.test(e.o.n)){v=a;break;}return e.sw=v;};
  /* mede o que uma figura vai desenhar, sem desenhar */
  let cx0,cy0,cx1,cy1;
  const junta=(x,y,w,h)=>{const q=g.getTransform();for(const [a,b] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){const X=q.a*a+q.c*b+q.e,Y=q.b*a+q.d*b+q.f;if(X<cx0)cx0=X;if(X>cx1)cx1=X;if(Y<cy0)cy0=Y;if(Y>cy1)cy1=Y;}};
  const MEDE={fillRect:junta,strokeRect:junta,clearRect(){},drawImage(i,...a){if(a.length>=8)junta(a[4],a[5],a[6],a[7]);else junta(a[0],a[1],a[2]??i.width,a[3]??i.height);},fillText(s,x,y){const w=g.measureText(s).width;junta(x-w/2-1,y-12,w+2,16);},strokeText(s,x,y){MEDE.fillText(s,x,y);},
    arc(x,y,r){junta(x-r,y-r,r*2,r*2);},ellipse(x,y,a,b){const r=Math.max(a,b);junta(x-r,y-r,r*2,r*2);},moveTo(x,y){junta(x,y,0,0);},lineTo(x,y){junta(x,y,0,0);},quadraticCurveTo(a,b,x,y){junta(a,b,0,0);junta(x,y,0,0);},bezierCurveTo(a,b,c,d,x,y){junta(a,b,0,0);junta(c,d,0,0);junta(x,y,0,0);},fill(){},stroke(){}};
  /* a vista 3D só aceita imagem que o navegador deixa copiar. Imagem de outro site sem essa permissão ganha uma cópia permitida; se nem assim der, entra uma Poké Bola no lugar */
  const PURO=new WeakMap(),DI=CanvasRenderingContext2D.prototype.drawImage;let prova=null;
  function limpinha(im){try{prova=prova||document.createElement("canvas").getContext("2d",{willReadFrequently:true});DI.call(prova,im,0,0,1,1);prova.getImageData(0,0,1,1);return true;}catch(e){if(e.name!=="SecurityError")return true;prova=null;return false;}}
  function puro(im){let e=PURO.get(im);if(e)return e.ok?im:e.im;if(im instanceof HTMLImageElement){if(!im.complete||!im.naturalWidth)return im;}e={ok:limpinha(im),im:null};PURO.set(im,e);if(e.ok)return im;
    if(im instanceof HTMLImageElement){const c=new Image();c.crossOrigin="anonymous";c.onload=()=>{e.im=c;go();};c.src=im.src;}return null;}
  function pinta(im,...a){const q=hdQuer()==="2d"||hdErro||!root3()||lite()&&hdQuer()!=="3d!"?im:puro(im);if(q)return DI.call(g,q,...a);
    const [x,y,w,h]=a.length>=8?a.slice(4):[a[0],a[1],a[2]??im.width,a[3]??im.height];if(w<20||h<20)return;const X=Math.round(x+w/2)-7,Y=Math.round(y+h)-14;for(const [n,o,l] of [[4,0,6],[2,1,10],[1,2,12],[0,4,14],[0,9,14],[1,11,12],[2,12,10],[4,13,6]])px(X+n,Y+o,l,1,"#1c1d2b");for(let i=1;i<13;i++){const b=[5,3,2,1,1,1,1,1,1,1,2,3,5][i-1];px(X+b,Y+i,14-b*2,1,i<6?"#e04848":i<8?"#1c1d2b":"#f4f2ea");}px(X+5,Y+5,4,4,"#1c1d2b");px(X+6,Y+6,2,2,"#f4f2ea");}
  g.drawImage=pinta;
  function mede(fn){cx0=cy0=1e9;cx1=cy1=-1e9;g.save();for(const k in MEDE)g[k]=MEDE[k];try{fn();}finally{for(const k in MEDE)delete g[k];g.drawImage=pinta;g.restore();g.globalAlpha=1;}return cx1>cx0&&cy1>cy0;}
  function drawHD(C,L){
    const sv=[cam.x,cam.y,vw,vh],W=hc.width,Hh=hc.height,k=Z*hdQ*(m.kind==="out"?.84:.94);if(!W||!Hh)return false;
    const alt=hd.altura(m),ez=alt.em(P.px+12,P.py+16);drawHD.z=drawHD.m!==m.id||Math.abs(drawHD.z-ez)>70?ez:drawHD.z+(ez-drawHD.z)*.16;drawHD.m=m.id;
    const R=hd.camera(m,P.px+12,P.py+6,W,Hh,k,{z:drawHD.z});let ok=false;
    const c0=performance.now();try{
      cam.x=R.x;cam.y=R.y;vw=R.w;vh=R.h;const FW=Math.max(1024,R.w);if(cv.width!==FW||cv.height<R.h+64||cv.height!==folhaH){folhaH=Math.max(folhaH,R.h+560);cv.width=FW;cv.height=folhaH;g.imageSmoothingEnabled=false;}
      capt={som:[],txt:[],ui:0,mede:0,frio:0};chao(C,L);g.clearRect(0,R.h,FW,cv.height);g.clearRect(R.w,0,FW,R.h);
      const {E}=figuras(C,L);E.sort((a,b)=>a.z-b.z);hd.limpa();
      const noite=C.tk==="night"||m.kind==="cave"||m.mood==="castle"||m.mood==="dark"?1:C.tk==="dusk"||m.region==="frostrine"||m.kind==="in"?.7:0;
      const LZ=[],IL=noite?[]:null;{let i=0;const str=noite?noite:.0;if(str)for(const [x,y,r,c,win,gy] of m.L){i++;const fy=gy??y+20;if(x<R.x-120||x>R.x+R.w+120||fy<R.y-120||fy>R.y+R.h+120)continue;const fl=L?1:c==="f"||c==="b"?.86+.14*Math.sin(t*(5+i%4)+i*2):1,f=(win?.13:.92)*str*fl;LZ.push([x,fy,r*(win?1.3:1.9),c,f]);if(!win)IL.push([x,fy,r*1.9]);}
        if(noite===1)LZ.push([P.px+12,P.py+16,m.kind==="cave"||m.mood==="castle"?150:96,"p",m.kind==="cave"?.62:.34]);if(ghost)LZ.push([ghost.x,ghost.y,110,"b",Math.sin(Math.min(1,ghost.t/2.6)*Math.PI)]);}
      const el_=(x,y)=>alt.em(x,y),eu=hd.proj(P.px+12,P.py+21,ez);let sil=-1,X=0,Y=R.h+1,lin=0;const topo=[];
      const luzSom=(x,y,z,o)=>{/* sombra que foge do poste mais perto */if(!IL)return;let b=null,bd=1e9;for(const q of IL){const d=Math.hypot(x-q[0],y-q[1]);if(d<bd&&d<q[2]&&d>9){bd=d;b=q;}}if(!b)return;const f=.62*(1-bd/b[2])*noite,v=Math.min(1.5,bd/46);o[12]=(x-b[0])/bd*v;o[13]=(y-b[1])/bd*v;o[14]=0;o[15]=f;o[18]=0;o[17]=0;o[19]=3;hd.poe(...o);};
      const celula=(fn,e,ui)=>{/* desenha uma figura no canto livre da folha */
        const n0=parts.length;capt.ui=ui;capt.mede=1;capt.som.length=0;if(!ui)capt.txt=[];if(!mede(fn)){capt.mede=0;return;}capt.mede=0;const txt=capt.txt,som=capt.som.slice();
        const q=e.q,fx=q?q.px-Math.floor(q.px):0,fy=q?q.py-Math.floor(q.py):0;let wx=cx0+cam.x-1,wy=cy0+cam.y-1;const w=Math.ceil(cx1-cx0)+3,h=Math.ceil(cy1-cy0)+3;if(w>FW-2||w*h>520000)return;wx=Math.floor(wx-fx)+fx;wy=Math.floor(wy-fy)+fy;
        if(X+w+1>FW){X=0;Y+=lin+1;lin=0;}if(Y+h+1>cv.height){folhaH=Math.min(4000,Math.max(folhaH,Y+h+260));return;}
        const sx=cam.x,sy=cam.y,cxq=X,cyq=Y;X+=w+1;lin=Math.max(lin,h);cam.x=wx-cxq;cam.y=wy-cyq;const n1=parts.length;g.save();g.beginPath();g.rect(cxq,cyq,w,h);g.clip();fn();g.restore();g.globalAlpha=1;parts.length=n1;cam.x=sx;cam.y=sy;
        const base=wy+h-2;let pe=e.pe??e.z,cimaDe=null;if(pe>=1e5||pe-base>90){/* aviso sobre a cabeça de alguém */const mx=wx+w/2;for(const n of walkers)if(Math.abs(n.px+12-mx)<18&&n.py+22>base&&n.py+22-base<86)cimaDe=n;pe=cimaDe?cimaDe.py+22:base+(pe>=1e5?22:4);}
        const solta=e.z>=1e5,z=el_(wx+w/2,pe-2)+(e.alto||0),i=hd.poe(wx+w/2,pe,z,0,-w/2,pe-wy,w,h,cxq,cyq,w,h,1,1,1,1,1,ui||solta&&!cimaDe?1:0,0,ui||solta?0:1);
        if(e.eu)sil=i;if(!ui&&!solta){if(!L&&h<160)luzSom(wx+w/2,pe,z,[wx+w/2,pe,z,0,-w/2,pe-wy,w,h,cxq,cyq,w,h,1,1,1,1,1,0,0,1]);}
        for(const [a,b,r] of som)hd.poe(a,b,el_(a,b-2),0,-r-1,0,r*2+2,1,0,0,1,1,1,1,1,1,1,0,0,2);
        if(!ui)for(const f of txt)topo.push([f,pe,e]);return i;};
      const eP=[eu[0]-12*eu[2]**-1,eu[0]+12/eu[2],eu[1]-44/eu[2],eu[1]];
      for(const e of E)if(e.z<=-1e8&&e.fn){g.save();g.beginPath();g.rect(0,0,R.w,R.h);g.clip();e.fn();g.restore();}
      for(const e of E){if(e.z>=2e6||e.z<=-1e8)continue;if(e.fn){celula(e.fn,e,0);continue;}
        let a=e.a,ex=e.x,ey=e.y;const sw=e.o&&SWAP[e.o.n],a2=sw&&H.used?.(m,sw[1],e.o.x,e.o.y)?A[sw[0]]:null;if(a2){a=a2;ex=e.o.x*T-a2[4];ey=(e.o.y+1)*T-a2[5];}
        const pe=e.z,mx=ex+a[2]/2,z=el_(Math.max(2,Math.min(m.w*T-2,e.o?e.o.x*T+(e.a[6]||1)*12:mx)),pe-3),d=e.d;let al=1;
        if(a[3]>58&&!e.g&&!d.gap&&pe>P.py+T){const q=hd.proj(mx,pe,z),w2=a[2]/2/q[2]-8,y1=q[1]+(a[3]-(pe-ey)),y0=q[1]-(pe-ey)/q[2]+8;if(q[0]-w2<eP[1]&&q[0]+w2>eP[0]&&y0<eP[3]&&y1>eP[2])al=.42;}
        let bx=0;if(e.g&&m.rs&&m.rs[0]===e.tx&&m.rs[1]===e.ty&&t-m.rs[2]<.35&&!L)bx=Math.sin(t*40)*1.4;
        const jan=noite&&!/^(ginasioE|ginasioG|palacioA|salao)$/.test(e.o?.n)&&(d.lit||d.lamp||d.fire||d.light)?d.lit&&a[3]>58&&!d.lamp&&!d.fire?-noite:noite:0,o=[mx,pe,z,L?0:balanco(e),-a[2]/2+bx,pe-ey,a[2],a[3],a[0],a[1],a[2],a[3],1,1,1,al,0,0,jan,e.g?0:1];hd.poe(...o);
        if(IL&&!e.g&&a[3]<150&&!d.lamp&&!d.fire&&!d.lit&&!L)luzSom(mx,pe,z,o.slice());
        if(e.mill){const q=A["pas"+(L?0:Math.floor(t*5)%4)];hd.poe(mx,pe,z,0,e.mill[0]-q[4]-mx,pe-(e.mill[1]-q[5]),q[2],q[3],q[0],q[1],q[2],q[3],1,1,1,al,0,0,0,1);}}
      if(ghost){const a=A["bruxa"+Math.floor(t*4)%2],q=ghost.t/2.6;hd.poe(ghost.x,ghost.y+20,el_(ghost.x,ghost.y+18),0,-a[2]/2,a[3]+q*16,a[2],a[3],a[0],a[1],a[2],a[3],1,1,1,Math.min(1,Math.sin(Math.min(1,q)*Math.PI)*1.2),0,0,1,0);}
      for(const p of parts){if(p.y0===undefined)p.y0=Math.max(p.y+2,Math.abs(p.x-P.px-12)<40&&Math.abs(p.y-P.py)<50?P.py+22:p.y+2);const c=hd.cor(p.c);hd.poe(p.x,p.y0,el_(p.x,p.y0-2),0,0,p.y0-p.y,p.s,p.s,0,0,1,1,c[0],c[1],c[2],Math.min(1,(p.life-p.l)*3)*(p.a||1),2,0,0,0);}
      for(const [bx,by] of m.beams||[])celula(()=>{const X=(bx+1)*T,Y=(by+1)*T;for(let i=0;i<4;i++){g.globalAlpha=.15+.04*Math.sin(t*1.6+i);const w=30-i*6;for(let y=0;y<150;y+=3)px(X-w+y*.10,Y-y,w*2-y*.20,3,"#f4ffff");}g.globalAlpha=.7;for(let i=0;i<4;i++){const q=(t*.3+i*.25)%1;px(X-16+i*10,Y-q*90,2,2,"#ffffff");}g.globalAlpha=1;},{z:(by+1)*T},1);
      capt.mede=1;capt.txt=[];falaP();for(const f of capt.txt)topo.push([f,P.py+21,{q:P}]);
      for(const [f,pe,e] of topo)celula(f,{q:e.q,pe,z:e.z??pe},1);
      /* ondas: quem anda ou nada na água empurra a água */
      ondas=ondas.filter(o=>t-o.t<1.9&&o.t<=t).slice(-28);const ON=ondas.map(o=>[o.x,o.y,t-o.t,o.f]);
      if(!L&&C.wk==="rain"&&m.kind==="out"){if(!raio||t>raio+26||raio>t+40)raio=t+9+Math.random()*16;}else raio=null;const rz=raio&&t>raio?t-raio:9,cl=rz<.5?.20*Math.exp(-rz*9)+(rz>.16?.13*Math.exp(-(rz-.16)*8):0):0;
      drawHD.ms=performance.now()-c0;drawHD.n=E.length;
      ok=hd.quadro({m,t,C,folha:cv,reg:R,atlas,atlasK,luzes:LZ,ondas:ON,jog:[P.px+12,P.py+20],frio:capt.frio||0,leve:L||hdQ<.56,sil,clarao:cl});
    }catch(e){ok=false;if(e.name==="SecurityError"&&!drawHD.sujo){drawHD.sujo=1;cv.width=0;folhaH++;}else{console.warn("vista 3D:",e);hdErro=true;}}
    finally{capt=null;[cam.x,cam.y,vw,vh]=sv;}
    if(ok){hdMostra(true);miniDot();}else if(hdErro)hdMostra(false);return ok;
  }
  function onda(x,y,f=1){if(!hdAt||lite())return;ondas.push({x,y,t,f});if(ondas.length>28)ondas.shift();}
  /* passos: na água abrem anéis, na neve e na areia deixam pegada */
  function rastro(o,mv,na){if(!hdAt||!mv)return;const x=o.px+12,y=o.py+19,d=Math.abs(x-(o.rx??-99))+Math.abs(y-(o.ry??-99));if(d<(na?9:8))return;o.rx=x;o.ry=y;const k=Math.floor(y/T)*m.w+Math.floor(x/T),q=m.mat[k];if(na||q===G.MAT.water)onda(x,y,na===2?1:.7);else if(q===G.MAT.snow||q===G.MAT.frost||q===G.MAT.sand){o.pl=!o.pl;const v=o.dir==="up"||o.dir==="down";pegadas.push({x:x-1+(v?(o.pl?-4:3):0),y:y+(v?0:o.pl?-2:2),t,c:q===G.MAT.sand?"#8a5a30":"#4a6aa4"});if(pegadas.length>90)pegadas.shift();}}
  function toqueHD(cx,cy){const r=hc.getBoundingClientRect(),q=hd.cam,sx=(cx-r.left)/r.width*q.vw,sy=(cy-r.top)/r.height*q.vh;const al=hd.altura(m),[X,Y]=hd.toque(m,sx,sy);let n=null,b=0;for(const w of walkers){if(!visibleNpc(w))continue;const p=hd.proj(w.px+12,w.py+22,al.em(w.px+12,w.py+20));if(Math.abs(sx-p[0])<14/p[2]&&sy<p[1]+3&&sy>p[1]-46/p[2]&&p[1]>b){b=p[1];n=w;}}return {X,Y,n};}
  /* ---------- clima ---------- */
  function weather(C,out){
    if(m.mood==="sea"&&!lite()){for(let i=0;i<22;i++){const x=((i*97-cam.x*.9)%(vw+60)+vw+60)%(vw+60)-30+Math.sin(t*1.5+i)*4,y=vh-((i*53+t*(16+i%4*6)+cam.y*.9)%(vh+40)+vh+40)%(vh+40)+20;g.globalAlpha=.5;g.fillStyle="#d8fbff";const s=2+i%3;g.fillRect(Math.round(x),Math.round(y),s,1);g.fillRect(Math.round(x),Math.round(y)+s,s,1);g.fillRect(Math.round(x)-1,Math.round(y)+1,1,s-1);g.fillRect(Math.round(x)+s,Math.round(y)+1,1,s-1);}g.globalAlpha=.10;g.fillStyle="#e8ffff";for(let i=0;i<7;i++){const x=((i*131-cam.x*.6+Math.sin(t*.4+i)*20)%(vw+160)+vw+160)%(vw+160)-80;for(let y=0;y<vh;y+=3)g.fillRect(Math.round(x+y*.35),y,14+i%3*8,3);}g.globalAlpha=1;return;}
    if(!out)return;const fr=m.region==="frostrine",storm=m.mood==="storm"||C.wk==="snow";const n=k=>Math.round(k*vw*vh/150000*(lite()?.4:1));const W=vw+60,Hh=vh+40;
    if(fr||C.wk==="snow"||C.wk==="neve"){const q=n(storm?150:C.wk==="neve"&&!fr?300:80);for(let i=0;i<q;i++){const s=1+i%3,vx=storm?-60-s*22:-10-s*6,vy=26+s*16;const x=((i*97.3+t*vx-cam.x*(.6+s*.2))%W+W)%W-30+Math.sin(t*1.4+i)*4,y=((i*61.7+t*vy-cam.y*(.6+s*.2))%Hh+Hh)%Hh-20;g.globalAlpha=.55+.15*s;const z=(s>2?2:1)+(C.wk==="neve"&&i%2?1:0);g.fillStyle="#fff";g.fillRect(Math.round(x),Math.round(y),z,z);}g.globalAlpha=1;}
    if(C.wk==="rain"&&!fr){g.fillStyle="#cfe6ff";for(let i=0;i<n(110);i++){const x=((i*83.1-t*90-cam.x)%W+W)%W-30,y=((i*47.9+t*420-cam.y)%Hh+Hh)%Hh-20;g.globalAlpha=.55;g.fillRect(Math.round(x),Math.round(y),1,7);}g.globalAlpha=1;}
    if((C.wk==="wind"||m.mood==="wind")&&!fr){for(let i=0;i<n(26);i++){const x=((i*131.7+t*(90+i%5*14)-cam.x)%W+W)%W-30,y=((i*71.3+Math.sin(t*2+i)*12+t*12-cam.y)%Hh+Hh)%Hh-20;g.fillStyle=["#8edc68","#ffe88c","#ffc0da","#ffffff"][i%4];g.fillRect(Math.round(x),Math.round(y),i%3?2:3,1+(Math.floor(t*6+i)%2));}g.globalAlpha=.4;g.fillStyle="#fff";for(let i=0;i<n(6);i++){const x=((i*211+t*260)%(W+80))-60,y=(i*67+cam.y*.3)%vh;g.fillRect(Math.round(x),Math.round(y),34,1);}g.globalAlpha=1;}
    if((C.wk==="sand"||m.mood==="sandy")&&!fr){g.globalAlpha=.5;for(let i=0;i<n(80);i++){const x=((i*91+t*230-cam.x)%W+W)%W-30,y=((i*53+t*20-cam.y)%Hh+Hh)%Hh-20;g.fillStyle=i%2?"#f0dca0":"#d8a860";g.fillRect(Math.round(x),Math.round(y),4,1);}g.globalAlpha=1;}
    if(m.mood==="ash"){for(let i=0;i<n(90);i++){const e=i%4===0,x=((i*89.3+t*(e?14:-12)-cam.x*.95)%W+W)%W-30+Math.sin(t*1.3+i)*5,y=((i*57.1+t*(e?-34:16)-cam.y*.95)%Hh+Hh)%Hh-20;g.globalAlpha=e?.9:.5;g.fillStyle=e?["#ffc23c","#ff7a28"][i%8?1:0]:"#8c8490";g.fillRect(Math.round(x),Math.round(y),i%3?1:2,1);}g.globalAlpha=1;}
    if(m.mood==="spore"){for(let i=0;i<n(40);i++){const x=((i*89.3-cam.x*.95)%W+W)%W-30+Math.sin(t*.7+i)*12,y=((i*57.1-t*6-cam.y*.95)%Hh+Hh)%Hh-20;g.globalAlpha=.4+.4*Math.sin(t*2+i);g.fillStyle=["#c8ffb4","#e4c4ff","#ffffff"][i%3];g.fillRect(Math.round(x),Math.round(y),2,2);}g.globalAlpha=1;}
    if(m.mood==="dome"&&!lite()){g.fillStyle="#bff4ff";const o=(t*60)%(vw+300)-200;for(let y=0;y<vh;y+=2){g.globalAlpha=.10;g.fillRect(Math.round(o+(vh-y)*.4),y,26,2);g.fillRect(Math.round(o+44+(vh-y)*.4),y,8,2);}g.globalAlpha=1;}
    if(C.wk==="fog"||m.mood==="haunt"||m.mood==="mist"||m.mood==="dark"){const k=C.wk==="fog"||m.mood==="mist"?1:.72,W2=vw+560,H2=vh+200;for(let i=0;i<10;i++){const x=((i*217+t*(7+i%3*4)-cam.x*.92)%W2+W2)%W2-280,y=((i*131-cam.y*.92)%H2+H2)%H2-100;g.globalAlpha=k*(lite()?.7:1);g.drawImage(fogOf(i),Math.round(x),Math.round(y));}g.globalAlpha=1;}
  }

  /* ---------- laço ---------- */
  function frame(dt){
    t+=dt;if(!m)return;
    let carry=0;
    if(P.mv){const v=P.mv;P.rd=((P.rd||0)+Math.min(dt,Math.max(0,v.dur-v.t))/v.dur)%VOLTA;v.t+=dt;carry=v.t-v.dur;const k=Math.min(1,v.t/v.dur);P.px=(v.fx+(v.x-v.fx)*k)*T;P.py=(v.fy+(v.y-v.fy)*k)*T;if(F.to&&!F.hide){F.px=(F.from.x+(F.to.x-F.from.x)*k)*T;F.py=(F.from.y+(F.to.y-F.from.y)*k)*T;}if(k>=1)arrive();}
    if(P.sc){const s=P.sc,q=s.L[s.i];s.t+=dt;const k=Math.min(1,s.t/q.dur),e=q.ease?k*k:k;P.px=s.fx+(q.x-s.fx)*e;P.py=s.fy+(q.y-s.fy)*e;P.hp=Math.sin(k*Math.PI)*(q.h||0);if(q.gira&&!lite())P.dir=["down","left","up","right"][Math.floor(s.t*11)%4];if(k>=1)prox();}
    if(FI)fishStep(dt);else if(P.act&&P.au&&t>P.au){P.au=0;if(P.act!=="item"){const ac=P.act;stand();if(ac!=="tool")send(true);}}
    if(!P.mv&&!FI&&P.act!=="item"&&!(P.lock>t)){if(keys.length||path){P.idle=0;if(P.act)stand();if(keys.length)P.fol="";}else if((P.idle+=dt)>38&&!P.act&&!H.cam?.(m,vw,vh,Z)&&!P.surf&&!m.fundo&&dlg.hidden){P.act="sleep";P.au=0;send(true);}}
    if(P.fol&&!P.mv&&!path&&!paused()&&t-(P.ft||0)>.12){P.ft=t;chase();}hint();H.tick?.(dt,m);
    if(hold&&!P.mv&&!P.act&&!(P.lock>t)&&!keys.length&&!paused()&&H.again?.())act();
    if(!P.mv&&!FI&&!(P.lock>t)&&!paused()){const d=keys[keys.length-1];if(d){path=null;goal=null;if(!(keys.tw===d&&performance.now()-keys.t<(keys.ms||130)&&!holdRun)){keys.tw="";tryMove(d);}}else if(path){const n=path.shift();if(n){if(!tryMove(n,1)){path=null;}}else{path=null;if(goal){const q=goal;goal=null;const dx=q[0]-P.x,dy=q[1]-P.y;P.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");act();}}}}
    // o tempo que sobrou do passo anterior entra no próximo: sem isso o boneco dá um tranco a cada quadrado
    if(P.mv&&P.mv.t===0&&carry>0){const v=P.mv,k=Math.min(.9,carry/v.dur);v.t=k*v.dur;P.px=(v.fx+(v.x-v.fx)*k)*T;P.py=(v.fy+(v.y-v.fy)*k)*T;P.rd=((P.rd||0)+k)%VOLTA;if(F.to&&!F.hide){F.px=(F.from.x+(F.to.x-F.from.x)*k)*T;F.py=(F.from.y+(F.to.y-F.from.y)*k)*T;}}
    if(!P.mv)P.rd=0;
    // moradores
    for(const n of [...walkers]){if(!n.path)continue;if(!n.mv){const q=n.path.shift();if(!q){const cb=n.cb;n.path=n.cb=null;cb?.();continue;}n.dir=q[0]>n.x?"right":q[0]<n.x?"left":q[1]<n.y?"up":"down";n.mv={x:q[0],y:q[1],t:0};}n.mv.t+=dt;const k=Math.min(1,n.mv.t/(n.fast?.13:.21));n.px=(n.x+(n.mv.x-n.x)*k)*T;n.py=(n.y+(n.mv.y-n.y)*k)*T;if(k>=1){n.x=n.mv.x;n.y=n.mv.y;n.mv=null;}}
    if(dlg.hidden)for(const n of walkers)if(n.look?.length>1&&!n.path&&(n.wait-=dt)<0){n.wait=rnd(1.6,4.5);n.dir=n.look[Math.random()*n.look.length|0];}
    if(!lite()&&dlg.hidden)for(const n of walkers){if(n.path||n.look)continue;if(n.mv){n.mv.t+=dt;const k=Math.min(1,n.mv.t/.36);n.px=(n.x+(n.mv.x-n.x)*k)*T;n.py=(n.y+(n.mv.y-n.y)*k)*T;if(k>=1){n.x=n.mv.x;n.y=n.mv.y;n.mv=null;n.wait=rnd(1,4);}}else if(n.walk){n.wait-=dt;if(n.wait<0){n.wait=rnd(1,4);const d=["up","down","left","right"][Math.random()*4|0];n.dir=d;const to=canGo(m,n.x,n.y,d);if(to&&!to.hop&&!to.warp&&!m.warps.has(to.y*m.w+to.x)&&Math.abs(to.x-n.sx)<=n.walk&&Math.abs(to.y-n.sy)<=n.walk&&!npcAt(to.x,to.y)&&!(to.x===P.x&&to.y===P.y)&&!(P.mv&&P.mv.x===to.x&&P.mv.y===to.y)&&!m.tall[to.y*m.w+to.x])n.mv={x:to.x,y:to.y,t:0};}}}
    for(const c of crows){if(!c.fly&&Math.hypot(c.x-P.px,c.y-P.py)<64){c.fly=1;c.vx=c.x<P.px?-70:70;c.vy=-50;}if(c.fly){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy-=40*dt;}}crows=crows.filter(c=>c.y>P.py-500);
    if(hdAt&&!lite()){rastro(P,!!P.mv,P.surf?2:H.nada?.(P)?1:0);for(const o of others.values())if(o.map===m.id)rastro(o,o.mvT>t,o.surf?2:H.nada?.(o)?1:0);if(FI&&t-(FI.on||0)>1.1){FI.on=t;onda(FI.b[0],FI.b[1],FI.ph==="bite"?1:.4);}if(P.surf&&!P.mv&&t-(P.ro||0)>1.3){P.ro=t;onda(P.px+12,P.py+19,.45);}}
    if(ghost){ghost.t+=dt;if(ghost.t>2.6)ghost=null;}
    for(const o of others.values()){if(H.molha&&o.map===m.id){const b=H.molha(Math.round(o.px/T),Math.round(o.py/T));if(o.ag!==undefined&&o.ag!==b){o.hA=t;H.splash?.(o.px+12,o.py+20,b?1:2);}o.ag=b;}const tx=o.x*T,ty=o.y*T,dx=tx-o.px,dy=ty-o.py,ds=Math.abs(dx)+Math.abs(dy);if(ds>T*7){o.px=tx;o.py=ty;}else if(ds>.01){const v=T/(RODA[o.wv]||(o.run||o.surf?.115:.19))*(ds>T*1.4?1.7:1)*dt,k=Math.min(1,v/ds);o.px+=dx*k;o.py+=dy*k;o.mvT=t+.09;o.rd=((o.rd||0)+Math.min(v,ds)/T)%VOLTA;}
      if(o.tr){const a=o.tr[0]*T-o.tx,b=o.tr[1]*T-o.ty,q=Math.abs(a)+Math.abs(b);if(q>T*7){o.tx=o.tr[0]*T;o.ty=o.tr[1]*T;}else if(q>.01){const k=Math.min(1,T/.15*dt/q);o.tx+=a*k;o.ty+=b*k;}}
      if(Date.now()-o.at0>20000){others.delete(o.id);H.onPeers?.([...others.values()]);}}
    // fumaça das chaminés
    if(!lite()&&m.sm.length&&Math.random()<dt*5){const [x,y]=m.sm[Math.random()*m.sm.length|0];if(Math.abs(x-P.px)<vw&&Math.abs(y-P.py)<vh)parts.push({x,y,vx:rnd(3,9),vy:rnd(-15,-9),g:0,l:0,life:2.4,c:"#e8ebf4",s:3,a:.5});}
    for(const p of parts){p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}parts=parts.filter(p=>p.l<p.life).slice(-160);
    snap();
  }
  function loop(now){raf=0;if(!el.isConnected||!m){last=0;return;}if(document.hidden||el.offsetParent===null&&el.getClientRects().length===0){last=0;setTimeout(go,400);return;}
    const dt=last?Math.min(.05,(now-last)/1000):0;
    if(!lite()||P.mv||keys.length||path||parts.length||FI||P.act||P.surf||others.size||walkers.some(n=>n.path)||now-(loop.d||0)>500){last=now;loop.d=now;frame(dt);draw();if(hdAt&&dt)ritmo(dt);}else last=now;
    if(now-(loop.p||0)>120&&!P.mv){loop.p=now;const q=visible(CS*.6).find(([x,y])=>!chunk(x,y,false));if(q&&!worker)chunk(q[0],q[1],true);}else if(worker)visible(CS*.6).forEach(([x,y])=>chunk(x,y,false));
    if(now-(loop.s||0)>4000){loop.s=now;send(true);follower();}
    go();}
  /* computador ou celular lento: diminui a resolução aos poucos e, no limite, volta para a vista simples */
  function ritmo(dt){if(hdQuer()==="3d!")return;hdN++;hdLento+=dt>.038?1:0;if(hdN<90)return;const k=hdLento/hdN;hdN=hdLento=0;if(k<.5)return;if(hdEsc>.45){hdEsc*=.8;size();}else{hdErro=true;hdMostra(false);size();H.vistaCaiu?.();}}
  let hold=false;
  const go=()=>{if(!raf&&el.isConnected)raf=requestAnimationFrame(loop);};
  new ResizeObserver(()=>{if(m){size();snap();draw();}}).observe(el);

  /* ---------- controles ---------- */
  const KEY={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",W:"up",S:"down",A:"left",D:"right"};
  const live=()=>el.isConnected&&el.getClientRects().length>0&&!H.blocked?.();
  const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||"");
  function press(d,touch){if(!dlg.hidden){DG.move(d);return;}const i=keys.indexOf(d);if(i<0){const n=performance.now(),still=!P.mv&&!path&&!P.slide&&n-(P.me||0)>110;keys.push(d);keys.t=n;keys.tw="";
      // parado, um toque rápido só vira o treinador; segurar anda
      if(still&&d!==P.dir&&!FI&&!paused()){keys.tw=d;keys.ms=touch?180:130;turn(d);}}go();}
  function turn(d){stand();P.dir=d;P.idle=0;P.pose=1;P.fol="";send(true);go();}
  const spin=()=>{if(m&&!P.mv&&!FI&&!paused()&&dlg.hidden){path=null;turn({down:"left",left:"up",up:"right",right:"down"}[P.dir]);}};
  function release(d){const i=keys.indexOf(d);if(i>=0)keys.splice(i,1);P.read=0;}
  window.addEventListener("keydown",e=>{if(!live()||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;if(MA?.on){MA.tecla(e);return;}
    if(e.key==="Shift"){if(!e.repeat){if(P.aga)agacha(false);holdRun=true;shT=performance.now();}return;}const d=KEY[e.key];if(d){e.preventDefault();e.stopPropagation();if(!e.repeat)press(d);return;}
    if(["z","Z"," ","Enter","e","E"].includes(e.key)){if(e.target.closest?.("button")&&e.key!=="z"&&e.key!=="Z"&&!el.contains(e.target))return;if(e.target.closest?.("[data-o]")&&!/^z$/i.test(e.key))return;e.preventDefault();e.stopPropagation();if(!e.repeat){hold=true;act();}}
    else if((e.key==="r"||e.key==="R")&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)spin();}
    else if(e.key==="t"||e.key==="T"){e.preventDefault();if(dlg.hidden)epOpen(true,"fala");}
    else if(/^[bn]$/i.test(e.key)){e.preventDefault();const w=/b/i.test(e.key)?"bike":"skate";modo(P.wv===w?"walk":w);}
    else if(/^c$/i.test(e.key)&&dlg.hidden){e.preventDefault();if(!e.repeat)agacha();}
    else if(/^f$/i.test(e.key)&&H.viajar&&dlg.hidden){e.preventDefault();H.viajar();}
    else if(/^v$/i.test(e.key)&&dlg.hidden){e.preventDefault();andar();}
    else if(/^h$/i.test(e.key)&&!dlg.hidden){e.preventDefault();DG.historico();}
    else if(e.key==="m"||e.key==="M"){e.preventDefault();toggleMini();}},true);
  window.addEventListener("keyup",e=>{if(e.key==="Shift"){if(holdRun&&performance.now()-shT<260&&live()&&!typing(e))toggleRun();holdRun=false;}const d=KEY[e.key];if(d)release(d);else hold=false;},true);
  window.addEventListener("blur",()=>{keys.length=0;holdRun=hold=false;});
  /* corrida ligada: um toque no Shift, o botão Correr ou o B. Segurar o Shift também corre */
  let shT=0;
  function toggleRun(v=!(padRun||P.wv),quiet=false){padRun=!!v;P.wv="";try{localStorage.setItem("hh-world-wheels","");}catch(e){}if(m)send(true);$('[data-b="run"]').setAttribute("aria-pressed",padRun);try{localStorage.setItem("hh-world-run",padRun?"1":"");}catch(e){}if(!quiet)H.onRun?.(padRun);}
  try{const w=localStorage.getItem("hh-world-wheels");if(RODA[w]){P.wv=w;$('[data-b="run"]').setAttribute("aria-pressed",true);}else if(localStorage.getItem("hh-world-run"))toggleRun(true,true);}catch(e){}
  $(".w8-dpad").addEventListener("pointerdown",e=>{e.preventDefault();const pad=$(".w8-dpad");try{pad.setPointerCapture(e.pointerId);}catch(x){}let cur="";
    const mv=ev=>{const q=pad.getBoundingClientRect(),x=ev.clientX-q.left-q.width/2,y=ev.clientY-q.top-q.height/2,d=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");if(d!==cur){if(cur)release(cur);pad.querySelectorAll(".on").forEach(z=>z.classList.remove("on"));cur=d;press(d,1);pad.querySelector(`[data-d=${d}]`).classList.add("on");}};mv(e);
    const end=()=>{release(cur);pad.querySelectorAll(".on").forEach(z=>z.classList.remove("on"));pad.removeEventListener("pointermove",mv);pad.removeEventListener("pointerup",end);pad.removeEventListener("pointercancel",end);};pad.addEventListener("pointermove",mv);pad.addEventListener("pointerup",end);pad.addEventListener("pointercancel",end);});
  $('[data-b="act"]').addEventListener("pointerdown",()=>{hold=true;});for(const q of ["pointerup","pointercancel","pointerleave"])$('[data-b="act"]').addEventListener(q,()=>{hold=false;});
  $(".w8-btns").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(!b)return;if(b.dataset.b==="act")act();else if(b.dataset.b==="aga")agacha();else andar();});
  el.addEventListener("contextmenu",e=>e.preventDefault());
  for(const n of ["down","move","up","cancel"])cv.addEventListener("pointer"+n,e=>{if(!m||!H.point)return;const r=cv.getBoundingClientRect();{const q=hdAt?toqueHD(e.clientX,e.clientY):null;H.point(n,q?q.X:(e.clientX-r.left)/r.width*vw+cam.x,q?q.Y:(e.clientY-r.top)/r.height*vh+cam.y,e,r.width/vw);}});
  cv.addEventListener("click",e=>{if(H.tap?.())return;cv.focus({preventScroll:true});if(!dlg.hidden){nextLine();return;}if(FI){hook();return;}if(paused())return;P.fol="";const r=cv.getBoundingClientRect(),q3=hdAt?toqueHD(e.clientX,e.clientY):null,X=q3?q3.X:(e.clientX-r.left)/r.width*vw+cam.x,Y=q3?q3.Y:(e.clientY-r.top)/r.height*vh+cam.y;let x=Math.floor(X/T),y=Math.floor(Y/T);if(x<0||y<0||x>=m.w||y>=m.h)return;
    let n=q3?.n||npcAt(x,y)||npcAt(x,y+1);const B=bossHere();let near=0;if(n){x=n.x;y=n.y;near=n.counter?2:1;}else if(B&&Math.abs(x-m.boss[0])<2&&y<=m.boss[1]&&y>m.boss[1]-3){[x,y]=m.boss;near=1;}
    else{for(const q of hdAt?[0,1,2,3]:[0,1,2]){const k=(y+q)*m.w+x;if(y+q<m.h&&(m.acts.has(k)||m.warps.get(k)?.door)&&m.solid[k]){y+=q;near=m.warps.has(k)?0:1;break;}}}
    {const q=!near&&H.pick?.(m,x,y);if(q){[x,y]=q;near=1;}}
    if(x===P.x&&y===P.y){act();return;}if(!near&&!P.surf&&m.wet[y*m.w+x])near=1;const fr=[...others.values()].find(q=>q.map===m.id&&q.x===x&&(q.y===y||q.y===y+1));if(fr){x=fr.x;y=fr.y;near=1;}const p=findPath(x,y,near);if(!p){goal=null;path=null;return;}path=p;goal=near?[x,y]:null;for(let i=0;i<4;i++)parts.push({x:x*T+12,y:y*T+14,vx:[-20,20,0,0][i],vy:[0,0,-20,20][i],g:0,l:0,life:.3,c:"#ffffff",s:2});go();});
  /* sem dizer nada, abre ou fecha o mapa grande; com true ou false, mostra ou esconde o mapinha */
  function toggleMini(v){if(v==null)MA?.troca();else MA?.mostra(v);H.onMini?.(!mini.hidden);}

  /* ---------- outros jogadores (mesma mesa) ---------- */
  let ch=null,lastSend=0;const me=()=>window.hhParty?.id?.()||window.hhMesa?.state?.player||"",num=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
  let chName="",beat=0;
  const cast=(event,payload)=>{if(!ch||ch==="…"||(H.ghost?.()&&event!=="bye"))return false;try{ch.send({type:"broadcast",event,payload:{id:me(),...payload}})?.catch?.(()=>{});return true;}catch(e){return false;}};
  /* recado para a mesa toda ou só para um amigo (to) */
  const tell=(k,d={},to="")=>cast("x",{k,to,n:H.name?.()||"",...d});
  /* liga na sessão atual (hhParty); trocar de sessão sai da antiga */
  async function connect(){const M=window.hhMesa,nm=(H.channel?H.channel():window.hhParty?.channel?.())||"";if(!M?.channel||nm===chName)return;
    if(ch&&ch!=="…"){cast("bye",{});try{ch.unsubscribe?.();}catch(e){}}others.clear();P.fol="";chName=nm;ch=null;H.onPeers?.([]);if(!nm)return;ch="…";
    try{const c=await M.channel(nm);if(chName!==nm)return;const on=c.on.bind(c);c.on=(a,b,f)=>on(a,b,q=>{if(chName===nm)f(q);});
      c.on("broadcast",{event:"p"},({payload:p})=>{
        if(!p||!p.id||p.id===me()||!DEF[p.m])return;let o=others.get(p.id);const nw=!o;if(nw){if(others.size>=24)return;o={id:p.id,px:p.x*T,py:p.y*T,tx:p.x*T,ty:p.y*T};others.set(p.id,o);}
        const x=num(p.x,0,400),y=num(p.y,0,400),ot=o.map;if(ot!==p.m){o.px=o.tx=x*T;o.py=o.ty=y*T;o.tr=null;}else if(o.x!==x||o.y!==y)o.tr=[o.x,o.y];
        Object.assign(o,{name:(p.g?"♛ ":"")+(String(p.n||"").slice(0,18)||"Amigo"),gm:!!p.g,look:String(p.l||"ranger").slice(0,20),map:p.m,x,y,dir:DIRS[p.d]?p.d:"down",run:!!p.r,aga:p.c?1:0,wv:["","skate","bike"][num(p.w,0,2)]||"",tq:{id:num(p.tm,0,1400),shiny:!!p.ts,url:artePub(p.tu),vira:!!p.tv},f:num(p.f,0,1400),fs:!!p.fs,fu:artePub(p.fu),fv:!!p.fv,v:p.v==null?null:num(p.v,0,100),st:p.st==="b"?"b":"",ph:String(p.ph||""),at0:Date.now()});
        if(p.s!=null){const su=artePub(p.su);if(!o.surf||o.surf.id!==num(p.s,0,1400)||o.surf.url!==su)o.surf={id:num(p.s,0,1400),shiny:!!p.ss,url:su,vira:!!p.sv};}else o.surf=null;
        const a=ACT.test(p.a)?p.a:"";if(a){if(a==="tool"||a!==o.act)o.at=t;o.act=a;o.au=0;o.sa=1;}else if(o.sa){o.act="";o.sa=0;}
        if(nw){send(true);shareSeen(1);}if(nw||ot!==p.m)H.onPeers?.([...others.values()],o,nw);});
      c.on("broadcast",{event:"e"},({payload:p})=>{const o=others.get(p?.id);if(o){o.emote=String(p.e).slice(0,8);o.et=t||.001;gest(o,o.emote);}});
      c.on("broadcast",{event:"x"},({payload:p})=>{if(!p||p.id===me()||(p.to&&p.to!==me()))return;const o=others.get(p.id);
        if(p.k==="say"){if(!o)return;o.txt=String(p.s||"").slice(0,140);o.tt=t;window.hhChat?.hear(o.name,o.txt);if(o.map!==m?.id)H.peer?.("say",p,o);return;}
        if(p.k==="seen"){const M2=DEF[p.m]&&Array.isArray(p.s)&&getMap(p.m);if(!M2||!H.known?.(M2.region))return;const S=H.seen?.(M2)||{};let ch2=0;for(const k of p.s.slice(0,400)){const v=num(k,0,2000);if(!S[v]){S[v]=1;ch2=1;}}if(ch2&&m?.id===p.m&&m.sec){miniPaint();H.onSeen?.(m,m.sec.filter(k=>S[k]).length/Math.max(1,m.sec.length));}return;}
        H.peer?.(String(p.k),p,o||{id:p.id,name:String(p.n||"Amigo").slice(0,18)});});
      c.on("broadcast",{event:"bye"},({payload:p})=>{const o=others.get(p?.id);others.delete(p?.id);H.onPeers?.([...others.values()]);if(o&&P.fol===o.id)P.fol="";});
      c.subscribe(s=>{if(s==="SUBSCRIBED")send(true);});ch=c;beat=beat||setInterval(()=>{if(m&&H.open?.())send(true);},5000);}catch(e){if(chName===nm){ch=null;chName="";}}}
  const arteDe=(q,k)=>{const u=q&&!q.id?artePub(q.url):"";return u?{[k+"u"]:u,...(q.vira?{[k+"v"]:1}:{})}:{};};
  function send(force){if(!ch||ch==="…"||!m)return;const n=performance.now();if(!force&&n-lastSend<90)return;lastSend=n;const q=P.mv||P,f=P.surf?null:H.follow?.();cast("p",{n:H.name?.()||"",g:H.gm?.()?1:0,l:H.look?.()||"ranger",m:m.id,x:q.x,y:q.y,d:P.dir,r:P.run&&P.mv?1:0,...(rodaOf(P)?{w:P.wv==="bike"?2:1}:{}),...(P.aga?{c:1}:{}),...(TRIP.test(P.act)?{tm:P.tq?.id||0,ts:P.tq?.shiny?1:0,...arteDe(P.tq,"t")}:{}),f:F.ok&&f?.id||0,...(F.ok&&f&&!f.id?arteDe({url:f.urls?.[f.urls.length-1],vira:f.vira},"f"):{}),fs:f?.shiny?1:0,...(P.surf&&!P.mv?.land?{s:P.surf.id||0,ss:P.surf.shiny?1:0,...arteDe(P.surf,"s")}:{}),a:ACT.test(P.act)?P.act:"",ph:FI?.ph||(P.act==="tool"?P.tl:""),v:H.life?.(),st:H.fighting?.()?"b":""});}
  /* a névoa do mapa some para todo o grupo */
  function shareSeen(all,ks){if(!m?.sec||!others.size||![...others.values()].some(o=>o.map===m.id))return;const s=ks||Object.keys(H.seen?.(m)||{}).map(Number);if(s.length)tell("seen",{m:m.id,s});}
  /* seguir um amigo, inclusive pelas portas */
  function chase(){const o=others.get(P.fol);if(!o){P.fol="";return;}if(o.map!==m.id){if(H.mayGo?.(o)===true)enter(o.map,o.x,o.y,o.dir);else{P.fol="";H.lost?.(o);}return;}
    const d=Math.abs(o.x-P.x)+Math.abs(o.y-P.y);if(d<=1)return;if(o.surf&&!P.surf&&m.wet[o.y*m.w+o.x]){const q=H.surfer?.();if(!q){P.fol="";H.lost?.(o);return;}const [dx,dy]=DIRS[P.dir];if(m.wet[(P.y+dy)*m.w+P.x+dx]){surf(q);return;}}
    const p=findPath(o.x,o.y,1);if(p?.length){padRunF=d>3;path=p.slice(0,3);}else if(d>12)enter(o.map,o.x,o.y,o.dir);}
  let padRunF=false;
  function chat(s){s=String(s||"").replace(/\s+/g," ").trim().slice(0,140);if(!s)return;P.txt=s;P.tt=t;tell("say",{s});window.hhChat?.send(s);go();}
  function emote(e){P.emote=e;P.et=t||.001;if(!P.mv)gest(P,e);P.idle=0;cast("e",{e});go();}
  /* painel de falar: conversa das últimas 24 horas, emojis e ações */
  const EMO=[["Mais usados","👋❤️😄💃❗❓😱💤👍👏🎉🔥"],["Carinhas","😀😂🤣😊😍🥰😎🤩🥳😜🤔🙄😅😬😳🥺😢😭😤😡🤯🥶🥵🤢🤡👻💀🤖😴😇"],["Mãos e corpo","👍👎👌✌️🤞🤝🙏💪👉👀🫶🕺"],["Aventura","⚔️🛡️🎯🎣🏆💰💎🎁🔑🗺️🧭⛺🏕️🚀⭐🌀"],["Natureza e comida","🌱🌻🌳🍄🌧️❄️☀️🌙🍎🍓🍕🍔🍰☕🥤🍪"],["Sinais","❗❓‼️💬💡✅❌⏳🔔🎵💔💢💦✨"]];
  const seg=s=>typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter("pt",{granularity:"grapheme"}).segment(s)].map(q=>q.segment):[...s];
  const EP=$(".w8-emotes");let epTab="";try{epTab=localStorage.getItem("hh-fala-aba")||"";}catch(e){}
  EP.innerHTML=`<header><nav role="tablist">${[["fala","Conversa"],["emo","Emojis"],["acao","Ações"]].map(([k,n])=>`<button type="button" role="tab" data-ep="${k}">${n}</button>`).join("")}</nav><button type="button" data-ex="1" aria-label="Fechar">✕</button></header>
    <ol class="w8-log" data-p="fala" aria-live="polite"></ol><div class="w8-emo" data-p="emo">${EMO.map(([n,s])=>`<h5>${n}</h5><span>${seg(s).map(e=>`<button type="button" data-e="${e}">${e}</button>`).join("")}</span>`).join("")}</div>
    <div class="w8-acao" data-p="acao">${ACOES.map(([n,L])=>`<h5>${n}</h5><span>${L.map(([k,l])=>`<button type="button" data-g="${k}"><canvas width="56" height="60"></canvas><b>${l}</b></button>`).join("")}</span>`).join("")}</div>
    <form><input maxlength="140" placeholder="Falar com o grupo" aria-label="Falar com o grupo" autocomplete="off"><button type="submit">Enviar</button></form>`;
  function epGo(k){epTab=/^(fala|emo|acao)$/.test(k)?k:"fala";try{localStorage.setItem("hh-fala-aba",epTab);}catch(e){}EP.querySelectorAll("[data-ep]").forEach(b=>b.setAttribute("aria-selected",b.dataset.ep===epTab));EP.querySelectorAll("[data-p]").forEach(b=>b.hidden=b.dataset.p!==epTab);
    if(epTab==="fala")window.hhChat?.show(EP.querySelector(".w8-log"));else window.hhChat?.hide();if(epTab==="acao")epArt();}
  function epArt(){const id=H.look?.()||"ranger",Q=TS()?.POSE||{};for(const b of EP.querySelectorAll("[data-g]")){const k=b.dataset.g,c=b.querySelector("canvas"),q=c.getContext("2d"),[d,f]=EMT[k]?["down",Q.em+emq(k,performance.now()/1000%3)]:({floor:["down",Q.floor],cross:["down",Q.cross],hug:["left",Q.hug],ceu:["down",0],lado:["left",0],barriga:["up",0],soneca:["down",3],wave:["down",Q.wave2],clap:["down",Q.clap1],point:["left",Q.point],think:["down",Q.think],armsx:["down",Q.armsx],cry:["down",Q.cry],cheer:["down",Q.up],jump:["left",Q.up],spin:["up",0],dance:["down",Q.wave1],merg:["down",Q.swim1]})[k],im=TS()?.canvas(id,d,f||0);
    q.clearRect(0,0,56,60);q.imageSmoothingEnabled=false;if(!im)continue;if(im.width===56)q.drawImage(im,0,0);else if(LAY.test(k)){q.save();q.translate(28,38);q.rotate(-Math.PI/2);q.drawImage(im,-16,-24);q.restore();}else q.drawImage(im,12,10);}
    clearTimeout(epArt.t);if(!EP.hidden&&epTab==="acao"&&EP.isConnected)epArt.t=setTimeout(epArt,lite()?900:110);}
  function epOpen(v,tab){EP.hidden=!v;if(v){keys.length=0;epGo(tab||epTab||"fala");H.onMini?.(null);if(EP.offsetParent&&matchMedia("(hover:hover)").matches&&epTab==="fala")EP.querySelector("input").focus({preventScroll:true});}else window.hhChat?.hide();}
  EP.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.ep)epGo(d.ep);else if(d.ex){epOpen(false);cv.focus({preventScroll:true});}else if(d.e){emote(d.e);epOpen(false);cv.focus({preventScroll:true});}else if(d.g){if(gesto(d.g)){sfx("select");epOpen(false);cv.focus({preventScroll:true});}}});
  EP.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
  EP.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();epOpen(false);cv.focus({preventScroll:true});}});
  $(".w8-emotes form").addEventListener("submit",e=>{e.preventDefault();const i=e.target.querySelector("input");if(!i.value.trim()){epOpen(false);cv.focus({preventScroll:true});return;}chat(i.value);i.value="";epGo("fala");if(matchMedia("(hover:none)").matches)i.blur();});
  /* escolher como andar: a pé, correndo, de patins ou de bicicleta */
  const MODOS=[["walk","A pé",""],["run","Correr","Shift"],["skate","Patins","N"],["bike","Bicicleta","B"]];let AP=null;
  function andar(v){
    if(AP){AP.remove();AP=null;if(v!==true){cv.focus({preventScroll:true});return;}}if(v===false)return;epOpen(false);keys.length=0;
    AP=document.createElement("div");AP.className="w8-andar";AP.setAttribute("role","dialog");AP.setAttribute("aria-label","Como andar");const id=H.look?.()||"ranger",at=modo();
    AP.innerHTML=`<header><b>Como andar</b><button type="button" data-n aria-label="Fechar">✕</button></header><div>${MODOS.map(([k,n,q])=>`<button type="button" data-m="${k}" aria-pressed="${k===at}"><canvas width="48" height="60"></canvas><b>${n}</b>${q?`<kbd>${q}</kbd>`:""}</button>`).join("")}</div>${H.viajar?'<footer><button type="button" data-f><i></i><b>Viagem rápida</b><kbd>F</kbd></button></footer>':""}`;
    const pinta=()=>{const A_=AP;if(!A_)return;const f=Math.floor(performance.now()/90);for(const b of A_.querySelectorAll("[data-m]")){const k=b.dataset.m,q=b.querySelector("canvas").getContext("2d");q.clearRect(0,0,48,60);q.imageSmoothingEnabled=false;if(k==="walk"||k==="run"){const c=TS()?.canvas(id,"left",k==="run"?(TS()?.POSE?.co||0)+8+f%8:(TS()?.POSE?.walk||0)+f%8);if(c?.width===56)q.drawImage(c,-4,0);else if(c)q.drawImage(c,8,9);}else{const c=TS()?.wheels?.(id,"left",k==="bike"?f%8:8+(f>>1)%8);if(c)q.drawImage(c,0,0);}}if(!lite())setTimeout(pinta,90);};
    AP.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b)return;if(b.dataset.m)modo(b.dataset.m);andar(false);if("f" in b.dataset)H.viajar?.();else cv.focus({preventScroll:true});});
    AP.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();andar(false);cv.focus({preventScroll:true});}});el.append(AP);pinta();AP.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});
  }
  cv.addEventListener("pointerdown",()=>{if(AP)andar(false);});
  $(".w8-hint").addEventListener("click",e=>{e.stopPropagation();act();cv.focus({preventScroll:true});});
  /* avisos do canto: avisos-v8.js */
  const AV=window.hhAvisos.monta($(".w8-calls"),{esc,sfx,amigo:h=>{const n=/^<b>([^<]+)<\/b>/.exec(h)?.[1],o=n&&[...others.values()].find(q=>esc(q.name)===n);return o?TS()?.canvas(o.look||"ranger","down",0):null;}}),call=AV.poe;

  window.hhWorld={el,setup(h){H=h;},get hooks(){return H;},version:V,crop,drop,swing,at:(x,y,o)=>parts.push({x,y,...o}),lights(L){if(m)m.L=[...(m.L0||[]),...L];},has:r=>!!HOME[r]&&!!DEF[HOME[r]],home:HOME,center:{altamuralha:["alta-centro",6,7],frostrine:["frostrine",65,150],sylphora:["syl-centro",6,7],nerona:["ner-centro",6,7],aelora:["ael-centro",6,7],typhon:["typ-centro",6,7],lethe:["let-centro",6,7],neoastra:["neo-centro",6,7],hydralis:["hyd-centro",6,7],erebos:["ere-centro",6,7],asphodel:["asp-centro",6,7],oneiros:["one-centro",6,7],drakonthea:["dra-centro",6,7],charis:["cha-centro",6,7],chalybe:["cly-centro",6,7],agon:["ago-centro",6,7],pinaculo:["pin-centro",6,7],khrysalis:["kry-centro",6,7]},
    people:()=>walkers,npcRow:id=>NPC.indexOf(id),march,spawn,despawn:leave1,face(d){P.dir=d;go();},get id(){return me();},get talking(){return !dlg.hidden;},
    /* arte do morador e das peças do mapa em forma de imagem, para as telas fora do mapa */
    npcs:()=>NPC,npcArt(id,dir="down"){const i=NPC.indexOf(id);if(i<0||!npcs.naturalWidth)return "";const c=document.createElement("canvas");c.width=32;c.height=48;c.getContext("2d").drawImage(npcs,({down:0,left:4,up:8})[dir]*32,i*48,32,48,0,0,32,48);return c.toDataURL();},
    art(n){const a=A[n],[f,sy]=a?folhaDe(a):[];if(!a||!f.naturalWidth)return "";const c=document.createElement("canvas");c.width=a[2];c.height=a[3];c.getContext("2d").drawImage(f,a[0],sy,a[2],a[3],0,0,a[2],a[3]);return c.toDataURL();},
    enter,say,letreiro:CH,map:id=>getMap(id),maps:()=>Object.keys(DEF).filter(k=>!/^(sitio|exp-)/.test(k)),get pos(){return m?{map:m.id,x:P.x,y:P.y,face:P.dir}:null;},get cur(){return m;},get tela(){if(hdAt&&hd){const k=cv.clientWidth/hd.cam.vw,q=hd.proj(P.px+12,P.py+21,hd.altura(m).em(P.px+12,P.py+19),23);return {x:q[0]*k,y:q[1]*k,z:k/q[2]};}const z=cv.clientWidth/vw;return {x:(P.px+12-cam.x)*z,y:(P.py-2-cam.y)*z,z};},get pxy(){return {x:P.px,y:P.py};},get moving(){return !!P.mv;},
    mount(slot){load();slot.replaceWith(el);size();if(m){snap();draw();}go();connect();},focus(){cv.focus({preventScroll:true});},alert(s=.9){P.alert=t+s;draw();},stop(){keys.length=0;path=null;goal=null;P.fol="";},
    connect,vanish(){cast("bye",{});},show(){send(true);},get online(){return !!ch&&ch!=="…";},
    toggleRun,modo,andar,viagem,pousado,mon,montaria,prepara,artePub,modoNome:()=>MODOS.find(q=>q[0]===modo())[1],get running(){return padRun||!!P.wv;},spin,toggleMini,miniOn:()=>!!MA?.on,mapa:ME,get lat(){return $(".w8-lat");},irPara,emotes(tab){epOpen(tab?true:EP.hidden,tab);},gesto,surf,fish,got,rest,roteiro,call,tell,chat,emote,stand(){stand();},agacha,get agachado(){return !!P.aga;},get correndo(){return !!P.run&&!!P.mv;},follow1(id){P.fol=id;P.ft=0;go();},get surfing(){return !!P.surf;},get following(){return P.fol;},near:(n=14)=>[...others.values()].filter(o=>o.map===m?.id&&Math.abs(o.x-P.x)+Math.abs(o.y-P.y)<=n),redraw(){if(m)draw();},vista(v){if(v){drawHD.sujo=0;try{localStorage.setItem("hh-vista",v);}catch(e){}hdErro=false;hdEsc=1;if(m){size();draw();}}const q=hdQuer();return hdErro||q==="2d"||lite()&&q!=="3d!"||!root3()?"2d":"3d";},
    /* foto do lugar em w × h pontos do jogo, com o quadrado (x,y) no pé da imagem, a "fl" pontos do topo. Sem o treinador e quem segue ele */
    foto(w,h,x,y,fl){if(!m||!g)return null;const k={vw,vh,x:cam.x,y:cam.y},W_=m.w*T,H_=m.h*T,fit=(a,n,t_)=>n<=t_?Math.round((n-t_)/2):Math.max(0,Math.min(n-t_,Math.round(a)));let o=null;
      try{solo=true;vw=w;vh=h;cv.width=lc.width=w;cv.height=lc.height=h;g.imageSmoothingEnabled=false;cam.x=fit(x*T+T/2-w/2,W_,w);cam.y=fit((y+1)*T-fl,H_,h);draw();o=document.createElement("canvas");o.width=w;o.height=h;o.getContext("2d").drawImage(cv,0,0);}catch(e){o=null;}
      finally{solo=false;folhaH=0;vw=k.vw;vh=k.vh;cv.width=lc.width=vw;cv.height=lc.height=vh;g.imageSmoothingEnabled=false;cam.x=k.x;cam.y=k.y;draw();}return o;},get solo(){return solo;},follow:follower,get bicho(){return F.ok&&!F.hide?F:null;},bye(){cast("bye",{});},get peers(){return [...others.values()];},
    _:{P,F,gente:()=>walkers,get hd(){return {on:!!hdAt,onde(x,y){const q=hd.proj(x,y,hd.altura(m).em(x,y)),r=hc.getBoundingClientRect();return [r.left+q[0]/hd.cam.vw*r.width,r.top+q[1]/hd.cam.vh*r.height];},ms:drawHD.ms,n:drawHD.n,folha:[cv.width,cv.height],tela:[hc.width,hc.height],esc:hdEsc};},get FI(){return FI;},hook,frame,draw,others,findPath,set t(v){t=v;},get chunks(){return chunks.size;}}};
})();
