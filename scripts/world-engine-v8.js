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
  const T=24,V="20261223s1",{canGo,TALL_NAME,TALL_K,DIRS}=BD;
  const atlas=new Image(),npcs=new Image();let loaded=false;
  function load(){if(loaded)return;loaded=true;atlas.src="assets/world/atlas.png?v="+V;npcs.src="assets/world/npcs.png?v="+V;}
  const NPC=["enfermeira","vendedor","ferreiro","guarda","senhora","menino","moca","minerador","anciao","encapuzado","viuva","caseiro","coveiro","crianca","cavaleira"];
  let H={};                                   // ganchos
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const TS=()=>window.hhTrainerSprites,rnd=(a,b)=>a+Math.random()*(b-a),sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[m]));

  /* ---------- tela ---------- */
  const el=document.createElement("div");el.className="w8";
  el.innerHTML=`<canvas class="w8-cv" tabindex="0" aria-label="Mapa: ande com as setas, Z ou Espaço para falar"></canvas><i class="w8-frost" aria-hidden="true"></i>
    <div class="w8-place" aria-live="polite" hidden></div><div class="w8-emotes" hidden></div>
    <canvas class="w8-mini" hidden></canvas>
    <div class="w8-dlg" role="dialog" hidden><b></b><p></p><span class="w8-opts"></span><i class="w8-next" aria-hidden="true"></i></div>
    <div class="w8-pad"><div class="w8-dpad">${[["up","▲"],["left","◀"],["right","▶"],["down","▼"]].map(([d,c])=>`<button type="button" data-d="${d}" aria-label="${d}">${c}</button>`).join("")}</div><div class="w8-btns"><button type="button" data-b="run" aria-label="Correr" aria-pressed="false">B</button><button type="button" data-b="act" aria-label="Falar ou pegar">A</button></div></div>
    <i class="w8-fade" aria-hidden="true"></i>`;
  const cv=el.querySelector(".w8-cv"),g=cv.getContext("2d"),$=q=>el.querySelector(q),dlg=$(".w8-dlg"),fade=$(".w8-fade"),mini=$(".w8-mini"),place=$(".w8-place");
  const lc=document.createElement("canvas"),lg=lc.getContext("2d");

  /* ---------- mapa atual ---------- */
  const HOME={altamuralha:"altamuralha",frostrine:"frostrine",sylphora:"sylphora",nerona:"nerona",aelora:"aelora",typhon:"typhon",lethe:"lethe",neoastra:"neoastra"};
  const maps={};let m=null,Z=3,vw=480,vh=300,t=0,last=0,raf=0,busy=false,cam={x:0,y:0},buckets=[],parts=[],walkers=[],crows=[],ghost=null,shown=null;
  let D=null;
  const P={x:0,y:0,px:0,py:0,dir:"down",mv:null,run:false,step:0,alert:0,emote:"",et:0};
  const F={x:0,y:0,px:0,py:0,dir:"down",img:null,ok:false,key:"",step:0};
  const getMap=id=>maps[id]||(DEF[id]?maps[id]=DEF[id]():null);

  /* ---------- pedaços do chão ---------- */
  const CS=240,chunks=new Map(),pend=new Set();let worker=null,wOk=null;const sent=new Set();
  function startWorker(){if(wOk!==null)return;wOk=false;try{worker=new Worker("scripts/world-worker-v8.js?v="+V);wOk=true;worker.onmessage=e=>{const d=e.data,key=d.id+"|"+d.k;pend.delete(key);put(key,d.b,d.w,d.h);};worker.onerror=()=>{wOk=false;worker=null;pend.clear();};}catch(e){worker=null;}}
  function put(key,buf,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(buf),w,h),0,0);chunks.set(key,c);if(chunks.size>110){for(const k of chunks.keys()){if(chunks.size<=80)break;if(!k.startsWith(m?.id+"|"))chunks.delete(k);}if(chunks.size>140)chunks.delete(chunks.keys().next().value);}}
  function chunk(cx,cy,now){
    const x=cx*CS,y=cy*CS,w=Math.min(CS,m.w*T-x),h=Math.min(CS,m.h*T-y);if(w<=0||h<=0||x<0||y<0)return true;const k=cx+","+cy,key=m.id+"|"+k;
    const c=chunks.get(key);if(c)return c;
    if(worker){if(!sent.has(m.id)){sent.add(m.id);const {w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy}=m;worker.postMessage({id:m.id,map:{w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy}});}
      if(!pend.has(key)){pend.add(key);worker.postMessage({id:m.id,k,x,y,w,h});}return null;}
    if(!now)return null;put(key,G.paint(m,x,y,w,h).buffer,w,h);return chunks.get(key);
  }
  const visible=(pad=0)=>{const o=[];for(let y=Math.floor((cam.y-pad)/CS);y<=Math.floor((cam.y+vh+pad)/CS);y++)for(let x=Math.floor((cam.x-pad)/CS);x<=Math.floor((cam.x+vw+pad)/CS);x++)o.push([x,y]);return o;};
  async function ready(){const lim=performance.now()+6000;while(performance.now()<lim){const miss=visible().filter(([x,y])=>!chunk(x,y,!worker));if(!miss.length&&atlas.complete&&atlas.naturalWidth)return;await new Promise(r=>setTimeout(r,30));}}

  /* ---------- entrar em um mapa ---------- */
  function build(id){
    m=getMap(id);buckets=Array.from({length:m.h+2},()=>[]);
    for(const o of m.objs){const a=A[o.n];if(!a)continue;const d=a[8]||{},flat=o.flat||d.flat;if(o.crow)continue;
      const e={a,d,x:o.x*T-a[4],y:(o.y+1)*T-a[5]+(o.dy||0),z:flat?-1:(o.y+1)*T-(d.wall?T:0),o};buckets[Math.max(0,Math.min(m.h+1,o.y+1))].push(e);
      if(d.mill)e.mill=[o.x*T+d.mill[0],(o.y+1)*T+d.mill[1]];}
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const k=m.tall[y*m.w+x];if(!k||k===7)continue;const a=A[TALL_NAME[k]+((x*7+y*13)%3)];buckets[y+1].push({a,d:{},x:x*T-a[4],y:(y+1)*T-a[5],z:k===5||k===6||k===11?-1:(y+1)*T-1,g:1,tx:x,ty:y});}
    buckets.forEach(b=>b.sort((p,q)=>p.z-q.z));
    walkers=m.npcs.map((n,i)=>({...n,i,sx:n.x,sy:n.y,px:n.x*T,py:n.y*T,dir:n.face,mv:null,wait:rnd(1,4),step:0}));
    crows=m.objs.filter(o=>o.crow).map(o=>({x:o.x*T,y:o.y*T,f:0,fly:0,vx:0,vy:0}));
    // luzes fixas
    m.L=[];for(const o of m.objs){if(!A[o.n])continue;const d=A[o.n][8]||{};const bx=o.x*T,by=(o.y+1)*T;if(d.lamp)m.L.push([bx+d.lamp[0],by+d.lamp[1],62,d.lamp[2]?"b":"w"]);if(d.lit)for(const [x,y] of d.lit)m.L.push([bx+x,by+y,o.n==="castelo"?46:34,/^(fcasa1|capela|castelo)$/.test(o.n)?"b":"w",1]);if(d.light)m.L.push([bx+A[o.n][6]*12,by-22,58,d.light]);if(d.fire)m.L.push([bx+d.fire[0],by+d.fire[1],78,"f"]);if(o.n==="vitral")m.L.push([bx+12,by+20,54,"b"]);if(o.n==="flareira")m.L.push([bx+30,by-8,40,"b"]);if(o.n==="janela")m.L.push([bx+12,by+24,46,"d"]);if(o.n==="maquina")m.L.push([bx+24,by-30,40,"g"]);}
    {let n=0;for(let i=0;i<m.mat.length;i++)if(m.mat[i]===18&&++n%7===0)m.L.push([i%m.w*T+12,(i/m.w|0)*T+12,58,"f"]);}
    m.sm=[];for(const o of m.objs){const d=A[o.n][8]||{};if(d.smoke)m.sm.push([o.x*T+d.smoke[0],(o.y+1)*T+d.smoke[1]]);if(o.n==="refugio")m.sm.push([o.x*T+126,(o.y+1)*T-118]);}
    parts=[];ghost=null;m.seenGhost={};
    if(!m.sec){m.sw=Math.ceil(m.w/8);m.sec=[];const c={};for(let i=0;i<m.reach.length;i++)if(m.reach[i]&&!m.warps.has(i)){const s=Math.floor((i/m.w|0)/8)*m.sw+Math.floor(i%m.w/8);c[s]=(c[s]||0)+1;}m.sec=Object.keys(c).filter(s=>c[s]>=9).map(Number);}
    miniPaint();
  }
  async function enter(id,x,y,face="down",opt={}){
    load();startWorker();if(!DEF[id])return false;busy=true;P.mv=null;path=null;goal=null;if(D){clearInterval(D.iv);D=null;dlg.hidden=true;}const same=m?.id===id;
    if(!opt.now&&m){fade.className="w8-fade on"+(opt.door?" door":"");await new Promise(r=>setTimeout(r,lite()?60:230));}else fade.className="w8-fade on now";
    if(!same||opt.force)build(id);
    if(x==null){[x,y]=m.spawn;face="up";}
    if(m.solid[y*m.w+x]||!m.reach[y*m.w+x]&&!opt.free){[x,y]=m.spawn;}
    Object.assign(P,{x,y,px:x*T,py:y*T,dir:face});const [dx,dy]=DIRS[face];Object.assign(F,{x:x-dx,y:y-dy,px:(x-dx)*T,py:(y-dy)*T,dir:face,hide:1});
    el.dataset.mood=m.mood||"";el.dataset.kind=m.kind;size();snap();see();
    H.onMap?.(m,P);frame(0);
    await ready();draw();fade.className="w8-fade";busy=false;last=0;go();send(true);
    if(!opt.quiet&&shown!==m.name){shown=m.name;place.textContent=m.name;place.hidden=false;place.classList.remove("show");void place.offsetWidth;place.classList.add("show");clearTimeout(place._t);place._t=setTimeout(()=>place.hidden=true,2600);}
    return true;
  }
  function size(){const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(3,window.devicePixelRatio||1),W=r.width*dpr,Hh=r.height*dpr;Z=Math.max(1,Math.round(Math.min(W/(r.width<560?300:620),Hh/(r.width<560?320:350))));if(m?.kind==="in"&&m.w*T<W/Z*.62&&m.h*T<Hh/Z*.72)Z++;vw=Math.ceil(W/Z);vh=Math.ceil(Hh/Z);if(cv.width!==vw||cv.height!==vh){cv.width=lc.width=vw;cv.height=lc.height=vh;g.imageSmoothingEnabled=false;}cv.style.width=vw*Z/dpr+"px";cv.style.height=vh*Z/dpr+"px";}
  function snap(){const W=m.w*T,Hh=m.h*T,cx=P.px+T/2-vw/2,cy=P.py-vh/2-4;cam.x=Math.round(W<=vw?(W-vw)/2:Math.max(0,Math.min(W-vw,cx)));cam.y=Math.round(Hh<=vh?(Hh-vh)/2:Math.max(0,Math.min(Hh-vh,cy)));}

  /* ---------- Pokémon que segue ---------- */
  function follower(){
    const f=H.follow?.();const key=f?f.key:"";if(key===F.key)return;F.key=key;F.ok=false;F.img=null;if(!f)return;
    const list=[...f.urls];const im=new Image();const next=()=>{const u=list.shift();if(!u)return;im.src=u;};im.onerror=next;im.onload=()=>{if(F.key!==key)return;F.img=trim(im);F.ok=true;};if(f.cors)im.crossOrigin="anonymous";next();
  }
  /* reduz a arte para o tamanho do mundo */
  function trim(im){const max=im.naturalWidth<=70?40:36,k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const q=c.getContext("2d");q.imageSmoothingEnabled=k<1;q.imageSmoothingQuality="high";q.drawImage(im,0,0,c.width,c.height);return c;}

  /* ---------- andar ---------- */
  const keys=[];let path=null,goal=null,holdRun=false,padRun=false,bump=0;
  const paused=()=>busy||!dlg.hidden||!!H.blocked?.();
  const others=new Map();
  function npcAt(x,y){return walkers.find(n=>visibleNpc(n)&&((n.x===x&&n.y===y)||(n.mv&&n.mv.x===x&&n.mv.y===y)));}
  const visibleNpc=n=>!n.night||H.cond?.().tk!=="day";
  const bossHere=()=>m.boss&&H.boss?.(m)||null;
  function tryMove(d,auto){
    P.dir=d;const to=canGo(m,P.x,P.y,d);
    if(!to||(!to.warp&&(npcAt(to.x,to.y)||(bossHere()&&m.boss[0]===to.x&&m.boss[1]===to.y)))||((!to.warp)&&H.canStep&&!H.canStep(m,to))){path=null;if(!auto&&performance.now()-bump>420){bump=performance.now();}
      // encostou em porta trancada: lê o aviso
      const [dx,dy]=DIRS[d],a=m.acts.get((P.y+dy)*m.w+P.x+dx);if(d==="up"&&a?.t==="say"&&!auto&&bump&&keys.length&&!P.read){P.read=1;act();}
      return false;}
    P.read=0;F.hide=0;F.from={x:F.x,y:F.y};F.to={x:P.x,y:P.y};F.dir=F.x<P.x?"right":F.x>P.x?"left":F.y<P.y?"down":F.y>P.y?"up":F.dir;
    P.mv={x:to.x,y:to.y,fx:P.x,fy:P.y,t:0,dur:to.hop?.34:(holdRun||padRun||P.slide)?.115:.19,hop:to.hop,warp:to.warp};
    if(to.hop)sfx("select");send();return true;
  }
  function arrive(){
    const mv=P.mv;P.mv=null;P.x=mv.x;P.y=mv.y;P.px=P.x*T;P.py=P.y*T;P.step^=1;if(F.to){F.x=F.to.x;F.y=F.to.y;if(mv.hop){F.x=mv.x;F.y=mv.y-1;}F.px=F.x*T;F.py=F.y*T;}
    const k=P.y*m.w+P.x,w=m.warps.get(k);see();
    if(w){path=null;P.slide=0;warp(w);return;}
    const ice=m.mat[k]===G.MAT.ice;
    if(ice&&!lite()&&Math.random()<.8)for(let i=0;i<3;i++)parts.push({x:P.px+12+rnd(-6,6),y:P.py+22,vx:rnd(-16,16),vy:rnd(-22,-6),g:60,l:0,life:.4,c:"#ffffff",s:1});
    if(m.tall[k]){rustle(P.x,P.y);}else if(m.mat[k]===G.MAT.snow&&!lite())for(let i=0;i<2;i++)parts.push({x:P.px+12+rnd(-7,7),y:P.py+22,vx:rnd(-9,9),vy:rnd(-16,-6),g:50,l:0,life:.45,c:i?"#ffffff":"#c4d5ec",s:1});
    for(const q of m.ghosts||[])if(P.y<=q[3]&&!m.seenGhost[q[3]]){m.seenGhost[q[3]]=1;ghost={x:q[0]*T+12,y:q[1]*T,t:0};sfx("error");break;}
    const it=m.items.findIndex(p=>p[0]===P.x&&p[1]===P.y);if(it>=0&&H.itemThere?.(m,it)){path=null;H.takeItem?.(m,it);return;}
    const slide=ice&&canGo(m,P.x,P.y,P.dir)&&!npcAt(P.x+DIRS[P.dir][0],P.y+DIRS[P.dir][1]);
    const r=H.onStep?.(m,P.x,P.y,m.tall[k]?TALL_K[m.tall[k]]:"",!!ice);if(r==="stop"){path=null;P.slide=0;return;}
    if(slide){path=null;P.slide=1;if(!tryMove(P.dir,1))P.slide=0;else return;}P.slide=0;
  }
  function rustle(x,y){if(lite())return;const c=m.biome==="frost"||m.biome==="castelo"?["#e4f2fc","#a4bfd8"]:m.kind==="cave"?["#80788e","#5c5a80"]:["#b8ea72","#74c44e","#4a9e44"];for(let i=0;i<5;i++)parts.push({x:x*T+12+rnd(-9,9),y:y*T+18,vx:rnd(-26,26),vy:rnd(-46,-18),g:130,l:0,life:.5,c:c[i%c.length],s:i%2+1});m.rs=[x,y,t];}
  async function warp(w){
    if(w.to[0]==="#"){if(w.need&&!H.known?.(w.need)){back(w);H.locked?.(w.need);return;}back(w);H.leave?.(w.to.slice(1));return;}
    const to=getMap(w.to);if(to.region!==m.region&&!H.known?.(to.region)){back(w);H.locked?.(to.region);return;}
    if(w.door)sfx("page");await enter(w.to,w.x,w.y,w.face,{door:1});
  }
  function back(w){const [dx,dy]=DIRS[P.dir];P.x-=dx;P.y-=dy;P.px=P.x*T;P.py=P.y*T;P.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir];F.hide=1;snap();}
  /* caminho mais curto até um toque */
  function findPath(tx,ty,near){
    const s=P.y*m.w+P.x,prev=new Map([[s,null]]),q=[[P.x,P.y]];let end=null;const okEnd=(x,y)=>near?Math.abs(x-tx)+Math.abs(y-ty)===1||(near===2&&x===tx&&y-ty===2):x===tx&&y===ty;
    if(okEnd(P.x,P.y))return [];
    for(let i=0;i<q.length&&i<9000;i++){const [x,y]=q[i];for(const d in DIRS){const to=canGo(m,x,y,d);if(!to)continue;const k=to.y*m.w+to.x;if(prev.has(k))continue;if(!to.warp&&npcAt(to.x,to.y))continue;prev.set(k,[y*m.w+x,d]);if(okEnd(to.x,to.y)){end=k;break;}if(!m.warps.has(k)&&m.mat[k]!==G.MAT.ice)q.push([to.x,to.y]);else if(m.mat[k]===G.MAT.ice)q.push([to.x,to.y]);}if(end!=null)break;}
    if(end==null)return null;const o=[];let k=end;while(prev.get(k)){const [p,d]=prev.get(k);o.unshift(d);k=p;}return o;
  }

  /* ---------- falar e mexer nas coisas ---------- */
  function act(){
    if(!dlg.hidden){nextLine();return;}if(paused()||P.mv)return;
    const [dx,dy]=DIRS[P.dir];let x=P.x+dx,y=P.y+dy;
    let n=npcAt(x,y);const a=m.acts.get(y*m.w+x);
    if(!n&&a?.t==="npc")n=walkers[a.i];
    if(n){talk(n);return;}
    const o=[...others.values()].find(q=>q.map===m.id&&q.x===x&&q.y===y);if(o){say(o.name,["Oi!"]);return;}
    if(bossHere()&&m.boss[0]===x&&m.boss[1]===y){H.fightBoss?.(m);return;}
    if(a){if(a.t==="say"||a.t==="sign"){sfx("select");say("",a.say);}else H.act?.(a.t,m,x,y);return;}
    // conversar com o próprio Pokémon
    if(F.ok&&!F.hide&&F.x===x&&F.y===y){H.pet?.();P.emote="❤️";P.et=t;sfx("heal");}
  }
  function talk(n){const f={up:"down",down:"up",left:"right",right:"left"}[P.dir];n.dir=f;n.wait=3;sfx("select");say(H.npcName?.(n)||"",n.say,()=>{if(n.act)H.npcAct?.(n.act,m);});}
  function say(name,lines,cb,opts){D={name,lines:[].concat(lines),i:0,n:0,cb,opts};dlg.hidden=false;keys.length=0;path=null;line();go();}
  function line(){const s=D.lines[D.i];dlg.querySelector("b").textContent=D.name||"";dlg.querySelector("b").hidden=!D.name;const p=dlg.querySelector("p"),op=dlg.querySelector(".w8-opts");op.innerHTML="";D.full=s;D.n=lite()?s.length:0;p.textContent=s.slice(0,D.n);clearInterval(D.iv);const end=()=>{dlg.classList.add("done");if(D.opts&&D.i===D.lines.length-1){op.innerHTML=D.opts.map(([k,l])=>`<button type="button" data-o="${esc(k)}">${esc(l)}</button>`).join("");op.querySelector("button")?.focus({preventScroll:true});}};dlg.classList.remove("done");if(D.n>=s.length){end();return;}D.iv=setInterval(()=>{D.n+=2;p.textContent=s.slice(0,D.n);if(D.n>=s.length){clearInterval(D.iv);end();}},24);}
  function nextLine(){if(!D)return;if(D.n<D.full.length){D.n=D.full.length;clearInterval(D.iv);dlg.querySelector("p").textContent=D.full;const i=D.i;D.opts&&i===D.lines.length-1?line2():dlg.classList.add("done");return;}if(D.i<D.lines.length-1){D.i++;line();return;}if(D.opts)return;closeDlg();}
  function line2(){const op=dlg.querySelector(".w8-opts");dlg.classList.add("done");op.innerHTML=D.opts.map(([k,l])=>`<button type="button" data-o="${esc(k)}">${esc(l)}</button>`).join("");op.querySelector("button")?.focus({preventScroll:true});}
  function closeDlg(v){const cb=D?.cb;clearInterval(D?.iv);D=null;dlg.hidden=true;cv.focus({preventScroll:true});cb?.(v);}
  dlg.addEventListener("click",e=>{e.stopPropagation();const o=e.target.closest("[data-o]");if(o){closeDlg(o.dataset.o);return;}nextLine();});

  /* ---------- mapinha ---------- */
  const MC=["#0c0b12","#3f8fd2","#a8e0f4","#dcb274","#f0dca0","#d9c49e","#86c456","#eef5fd","#80788e","#c48c52","#d6c6aa","#c8433f","#ba844c","#2e2938","#8d9bb8","#ecdcc8","#9ccc5e","#f4f4ff","#ff7a28","#33406e"];
  function miniPaint(){if(!m)return;mini.width=m.w;mini.height=m.h;const q=mini.getContext("2d"),seen=H.seen?.(m)||{},in_=!m.area||m.kind==="in";
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const k=y*m.w+x;if(!in_&&!seen[(y>>3)*m.sw+(x>>3)]){q.fillStyle=(x+y)%2?"#20243a":"#262b44";q.fillRect(x,y,1,1);continue;}let c=MC[m.mat[k]];if(m.warps.has(k))c="#ff4a5c";else if(m.tall[k])c="#3f8f42";else if(m.solid[k]&&m.mat[k]!==1)c=m.mat[k]===13?"#2e2938":"#54607a";q.fillStyle=c;q.fillRect(x,y,1,1);}
    for(const o of m.objs)if(o.n==="centro"||o.n==="refugio"){q.fillStyle="#ff6a8c";q.fillRect(o.x+2,o.y-2,3,3);}
  }
  function miniDot(){if(mini.hidden||!m)return;const q=mini.getContext("2d");if(t-(mini._t||0)>.45){mini._t=t;miniPaint();mini._b=!mini._b;}q.fillStyle=mini._b?"#ffffff":"#ffd23f";q.fillRect(P.x-1,P.y-1,3,3);for(const o of others.values())if(o.map===m.id){q.fillStyle="#54f0ff";q.fillRect(o.x-1,o.y-1,2,2);}}
  function see(){if(!m.sec)return;const s=H.seen?.(m);if(!s)return;let ch=false;for(const [a,b] of [[0,0],[4,0],[-4,0],[0,4],[0,-4]]){const x=P.x+a,y=P.y+b;if(x<0||y<0||x>=m.w||y>=m.h)continue;const k=(y>>3)*m.sw+(x>>3);if(!s[k]){s[k]=1;ch=true;}}if(ch)H.onSeen?.(m,m.sec.filter(k=>s[k]).length/Math.max(1,m.sec.length));}

  /* ---------- desenho ---------- */
  const spr=(a,x,y)=>g.drawImage(atlas,a[0],a[1],a[2],a[3],Math.round(x-cam.x),Math.round(y-cam.y),a[2],a[3]);
  const FR=[1,0,2,0],px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x-cam.x),Math.round(y-cam.y),w,h);};
  function shadow(x,y,r=9){g.globalAlpha=.28;g.fillStyle="#141428";const X=Math.round(x-cam.x),Y=Math.round(y-cam.y);g.fillRect(X-r,Y-2,r*2,4);g.fillRect(X-r+2,Y-3,r*2-4,6);g.globalAlpha=1;}
  function person(id,dir,fr,x,y,npcRow){
    const X=Math.round(x-4-cam.x),Y=Math.round(y-26-cam.y);
    if(npcRow!=null){if(!npcs.complete||!npcs.naturalWidth)return;const c=({down:0,left:4,right:4,up:8})[dir]+fr;if(dir==="right"){g.save();g.translate(X+32,Y);g.scale(-1,1);g.drawImage(npcs,c*32,npcRow*48,32,48,0,0,32,48);g.restore();}else g.drawImage(npcs,c*32,npcRow*48,32,48,X,Y,32,48);}
    else{const c=TS()?.canvas(id,dir,fr);if(c)g.drawImage(c,0,0,c.width,c.height,X,Y,32,48);}
  }
  function bubble(x,y,e){g.font="14px system-ui";g.textAlign="center";const X=Math.round(x+12-cam.x),Y=Math.round(y-36-cam.y);g.fillStyle="#181a24";g.fillRect(X-12,Y-13,24,20);g.fillRect(X-2,Y+7,4,4);g.fillStyle="#fffdf3";g.fillRect(X-10,Y-11,20,16);g.fillRect(X-1,Y+5,2,4);if(e==="!"){g.fillStyle="#e0405a";g.fillRect(X-2,Y-9,4,8);g.fillRect(X-2,Y+1,4,3);}else{g.fillStyle="#222";g.fillText(e,X,Y+2);}}
  function tag(x,y,n){g.font="700 8px system-ui";g.textAlign="center";const X=Math.round(x+12-cam.x),Y=Math.round(y-30-cam.y),w=Math.ceil(g.measureText(n).width)+6;g.fillStyle="rgba(20,22,36,.78)";g.fillRect(X-w/2,Y-8,w,11);g.fillStyle="#fff";g.fillText(n,X,Y);}
  function draw(){
    if(!m)return;const C=H.cond?.()||{wk:"clear",tk:"day"},out=m.kind==="out",L=lite();
    g.globalAlpha=1;g.fillStyle="#0c0b12";g.fillRect(0,0,vw,vh);
    for(const [x,y] of visible()){const c=chunk(x,y,true);if(c&&c!==true)g.drawImage(c,x*CS-cam.x,y*CS-cam.y);}
    const x0=Math.floor(cam.x/T),x1=Math.ceil((cam.x+vw)/T),y0=Math.floor(cam.y/T),y1=Math.ceil((cam.y+vh)/T);
    // água brilhando e cachoeiras
    if(!L)for(let y=Math.max(0,y0);y<Math.min(m.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(m.w,x1);x++){const k=m.mat[y*m.w+x];if(k===1){const h=(x*73+y*151)%97,q=(t*.6+h/97)%1;if(q<.32){g.globalAlpha=1-Math.abs(q-.16)*6;px(x*T+h%14,y*T+(h*7)%20,5+h%5,1,"#d8f4fb");g.globalAlpha=1;}}else if(k===2){const h=(x*37+y*91)%211;const q=(t*.35+h/211)%1;if(q<.05){px(x*T+h%20,y*T+(h*3)%20-1,1,3,"#ffffff");px(x*T+h%20-1,y*T+(h*3)%20,3,1,"#ffffff");}}}
    for(const [fx,fy,fw,fh] of m.falls){const X=fx*T,Y=fy*T,W=fw*T,Hh=fh*T;if(X>cam.x+vw||X+W<cam.x||Y>cam.y+vh||Y+Hh+10<cam.y)continue;px(X,Y-2,W,Hh+2,"#4a95d6");for(let i=0;i<W;i+=3){const h=(i*37)%29,o=((t*70+h*9)%34);for(let y=-34+o;y<Hh;y+=34){const a=Math.max(0,y),b=Math.min(Hh,y+12+h%10);if(b>a)px(X+i,Y+a,i%2?1:2,b-a,h%3?"#bfe8fb":"#ffffff");}}px(X,Y-2,W,3,"#d8f4fb");for(let i=0;i<W;i+=5){const h=Math.sin(t*6+i)*2;px(X+i-1,Y+Hh-3+h,6,5,i%2?"#ffffff":"#d8f4fb");}}
    // camadas
    const by=Math.max(0,y0-1),ey=Math.min(m.h+1,y1+21),flat=[],up=[];
    for(let j=by;j<=ey;j++)for(const e of buckets[j]){const a=e.a;if(e.x>cam.x+vw+60||e.x+a[2]<cam.x-60||e.y>cam.y+vh+40||e.y+a[3]<cam.y-40)continue;(e.z<0?flat:up).push(e);}
    for(const e of flat)spr(e.a,e.x,e.y);
    // névoa rasteira do castelo
    for(let y=Math.max(0,y0);y<Math.min(m.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(m.w,x1);x++)if(m.tall[y*m.w+x]===7){const h=(x*31+y*17)%13;if((x+y)%2)continue;g.globalAlpha=.55+.25*Math.sin(t+h);const o=L?0:Math.sin(t*.4+h)*9;g.drawImage(fogOf(h),0,0,260,90,Math.round(x*T-32+o-cam.x),Math.round(y*T-8+h%5-cam.y),88,40);g.globalAlpha=1;}
    const E=[...up];
    // itens no chão
    m.items.forEach(([x,y],i)=>{if(x<x0-1||x>x1||y<y0-1||y>y1+1||!H.itemThere?.(m,i))return;const a=A.achado;E.push({z:(y+1)*T,fn(){spr(a,x*T-a[4],(y+1)*T-a[5]);if(!L&&(t*.7+i*.31)%1<.22)star(x*T+16,y*T+4);}});});
    for(const n of walkers){if(!visibleNpc(n)||n.px<cam.x-40||n.px>cam.x+vw+40||n.py<cam.y-60||n.py>cam.y+vh+60)continue;const fr=n.mv?FR[Math.floor(t*7)%4]:((t+n.i*1.7)%4<.13?3:0);E.push({z:n.py+T-1,fn(){if(n.ghost){g.globalAlpha=.62+.14*Math.sin(t*2);person("",n.dir,0,n.px,n.py+Math.sin(t*1.6)*2-2,NPC.indexOf(n.id));g.globalAlpha=1;}else{shadow(n.px+12,n.py+22);person("",n.dir,fr,n.px,n.py,NPC.indexOf(n.id));}}});}
    for(const o of others.values()){if(o.map!==m.id)continue;E.push({z:o.py+T-1,fn(){shadow(o.px+12,o.py+22);person(o.look,o.dir,o.mvT>t?FR[Math.floor(t*8)%4]:0,o.px,o.py);tag(o.px,o.py,o.name);if(o.et&&t-o.et<3)bubble(o.px,o.py-8,o.emote);}});}
    for(const c of crows)E.push({z:c.y+T+(c.fly?400:0),fn(){const a=A["corvo"+(c.fly?1+Math.floor(t*9)%2:0)];spr(a,c.x-a[4],c.y+T-a[5]);}});
    const bz=bossHere();if(bz&&m.boss){const x=m.boss[0]*T+12,y=(m.boss[1]+1)*T;E.push({z:y,fn(){shadow(x,y-3,22);if(bz.img){const k=L?0:Math.sin(t*2)*1.5;const im=bz.img;g.drawImage(im,Math.round(x-im.width/2-cam.x),Math.round(y-im.height+(bz.pad||0)-cam.y+k),im.width,im.height);}const cy=y-(bz.img?bz.img.height-(bz.pad||0)*2:40)-10+Math.sin(t*3)*2;px(x-7,cy,14,5,"#ffd95a");px(x-7,cy-4,3,4,"#ffd95a");px(x-1,cy-5,3,5,"#ffd95a");px(x+5,cy-4,3,4,"#ffd95a");px(x-7,cy+4,14,1,"#b8741e");}});}
    if(F.ok&&!F.hide&&F.img){const im=F.img,b=L?0:Math.abs(Math.sin(t*(P.mv?11:3)))*(P.mv?3:1);E.push({z:F.py+T-2,fn(){shadow(F.px+12,F.py+21,8);const X=Math.round(F.px+12-im.width/2-cam.x),Y=Math.round(F.py+T-1-im.height-b-cam.y);if(F.dir==="right"){g.save();g.translate(X+im.width,Y);g.scale(-1,1);g.drawImage(im,0,0);g.restore();}else g.drawImage(im,X,Y);}});}
    const hop=P.mv?.hop?Math.sin(P.mv.t/P.mv.dur*Math.PI)*14:0,fr=P.mv&&!P.slide?FR[(Math.floor(P.mv.t/P.mv.dur*2)+P.step*2)%4]:(t%3.6<.12?3:0),pz=P.py+T-1.5;
    E.push({z:pz,fn(){shadow(P.px+12,P.py+22);person(H.look?.()||"ranger",P.dir,fr,P.px,P.py-hop);}});
    E.sort((a,b)=>a.z-b.z);
    const pl=P.px+2,pr=P.px+22,pt=P.py-20,pb=P.py+18;
    for(const e of E){if(e.fn){e.fn();continue;}
      const a=e.a,big=a[3]>58&&!e.g&&e.z>pz&&e.x+8<pr&&e.x+a[2]-8>pl&&e.y+6<pb&&e.y+a[3]-8>pt;if(big&&!e.d.gap)g.globalAlpha=.45;
      if(e.g&&m.rs&&m.rs[0]===e.tx&&m.rs[1]===e.ty&&t-m.rs[2]<.35&&!L)spr(a,e.x+Math.sin(t*40)*1.4,e.y);else spr(a,e.x,e.y);
      if(e.mill){const q=A["pas"+(L?0:Math.floor(t*5)%4)];spr(q,e.mill[0]-q[4],e.mill[1]-q[5]);}g.globalAlpha=1;}
    if(ghost){const a=A["bruxa"+Math.floor(t*4)%2],q=ghost.t/2.6;g.globalAlpha=Math.min(1,Math.sin(Math.min(1,q)*Math.PI)*1.2);spr(a,ghost.x-a[2]/2,ghost.y-a[3]+20-q*16);g.globalAlpha=1;}
    for(const p of parts){g.globalAlpha=Math.min(1,(p.life-p.l)*3)*(p.a||1);px(p.x,p.y,p.s,p.s,p.c);}g.globalAlpha=1;
    if(P.alert>t)bubble(P.px,P.py-10,"!");else if(P.et&&t-P.et<3)bubble(P.px,P.py-8,P.emote);
    light(C);weather(C,out);miniDot();
  }
  function star(x,y){px(x,y-2,1,5,"#ffffff");px(x-2,y,5,1,"#ffffff");}
  /* ---------- luz ---------- */
  const COL={w:[255,196,110],b:[96,196,255],f:[255,150,70],v:[190,130,255],a:[110,235,240],r:[255,140,190],g:[120,255,190],d:[255,244,214],p:[255,232,190]};
  function ambient(C){
    const d=C.tk,mo=m.mood;if(mo==="sea")return [128,186,232];if(m.kind==="cave")return m.region==="typhon"?[150,96,110]:[92,84,140];if(mo==="castle")return [96,108,172];if(m.kind==="in")return m.biome==="casafria"?[150,158,196]:d==="night"?[214,196,190]:null;
    if(m.region==="frostrine")return mo==="dark"?({day:[136,150,198],dusk:[112,110,170],night:[66,78,138]})[d]:mo==="haunt"?({day:[164,178,218],dusk:[136,128,186],night:[86,100,166]})[d]:({day:[190,204,236],dusk:[160,150,206],night:[84,98,164]})[d];
    if(m.region==="typhon")return ({day:[255,222,206],dusk:[246,170,146],night:[132,92,132]})[d];
    let c=({day:null,dusk:[255,206,164],night:[92,104,176]})[d];if(!c&&(C.wk==="rain"||C.wk==="fog"))c=[206,212,226];return c;
  }
  const fogs=[];
  function fogOf(i){if(fogs.length)return fogs[i%3];for(let q=0;q<3;q++){const w=260,h=90,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),im=x.createImageData(w,h),n=G.pnoise(6,300+q),n2=G.pnoise(18,310+q);for(let v=0;v<h;v++)for(let u=0;u<w;u++){const k=(v*2%192)*192+u%192,e=1-Math.pow(Math.abs(u/w*2-1),2.2)-Math.pow(Math.abs(v/h*2-1),2),a=e*(.45+n[k]*.75+n2[k]*.3)-.25,l=Math.max(0,Math.min(5,Math.floor(a*6+((u+v*2)%4)/4-.4)));const p=(v*w+u)*4;im.data[p]=im.data[p+1]=im.data[p+2]=255;im.data[p+3]=l*22;}x.putImageData(im,0,0);fogs.push(c);}return fogs[i%3];}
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
  /* ---------- clima ---------- */
  function weather(C,out){
    if(m.mood==="sea"&&!lite()){for(let i=0;i<22;i++){const x=((i*97-cam.x*.9)%(vw+60)+vw+60)%(vw+60)-30+Math.sin(t*1.5+i)*4,y=vh-((i*53+t*(16+i%4*6)+cam.y*.9)%(vh+40)+vh+40)%(vh+40)+20;g.globalAlpha=.5;g.fillStyle="#d8fbff";const s=2+i%3;g.fillRect(Math.round(x),Math.round(y),s,1);g.fillRect(Math.round(x),Math.round(y)+s,s,1);g.fillRect(Math.round(x)-1,Math.round(y)+1,1,s-1);g.fillRect(Math.round(x)+s,Math.round(y)+1,1,s-1);}g.globalAlpha=.10;g.fillStyle="#e8ffff";for(let i=0;i<7;i++){const x=((i*131-cam.x*.6+Math.sin(t*.4+i)*20)%(vw+160)+vw+160)%(vw+160)-80;for(let y=0;y<vh;y+=3)g.fillRect(Math.round(x+y*.35),y,14+i%3*8,3);}g.globalAlpha=1;return;}
    if(!out)return;const fr=m.region==="frostrine",storm=m.mood==="storm"||C.wk==="snow";const n=k=>Math.round(k*vw*vh/150000*(lite()?.4:1));const W=vw+60,Hh=vh+40;
    if(fr||C.wk==="snow"){const q=n(storm?150:80);for(let i=0;i<q;i++){const s=1+i%3,vx=storm?-60-s*22:-10-s*6,vy=26+s*16;const x=((i*97.3+t*vx-cam.x*(.6+s*.2))%W+W)%W-30+Math.sin(t*1.4+i)*4,y=((i*61.7+t*vy-cam.y*(.6+s*.2))%Hh+Hh)%Hh-20;g.globalAlpha=.55+.15*s;g.fillStyle="#fff";g.fillRect(Math.round(x),Math.round(y),s>2?2:1,s>2?2:1);}g.globalAlpha=1;}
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
    if(P.mv){const v=P.mv;v.t+=dt;const k=Math.min(1,v.t/v.dur);P.px=(v.fx+(v.x-v.fx)*k)*T;P.py=(v.fy+(v.y-v.fy)*k)*T;if(F.to&&!F.hide){F.px=(F.from.x+(F.to.x-F.from.x)*k)*T;F.py=(F.from.y+(F.to.y-F.from.y)*k)*T;}if(k>=1)arrive();}
    if(!P.mv&&!paused()){const d=keys[keys.length-1];if(d){path=null;goal=null;if(P.dir!==d&&performance.now()-(keys.t||0)<70&&!holdRun)P.dir=d;else tryMove(d);}else if(path){const n=path.shift();if(n){if(!tryMove(n,1)){path=null;}}else{path=null;if(goal){const q=goal;goal=null;const dx=q[0]-P.x,dy=q[1]-P.y;P.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");act();}}}}
    // moradores
    if(!lite()&&dlg.hidden)for(const n of walkers){if(n.mv){n.mv.t+=dt;const k=Math.min(1,n.mv.t/.36);n.px=(n.x+(n.mv.x-n.x)*k)*T;n.py=(n.y+(n.mv.y-n.y)*k)*T;if(k>=1){n.x=n.mv.x;n.y=n.mv.y;n.mv=null;n.wait=rnd(1,4);}}else if(n.walk){n.wait-=dt;if(n.wait<0){n.wait=rnd(1,4);const d=["up","down","left","right"][Math.random()*4|0];n.dir=d;const to=canGo(m,n.x,n.y,d);if(to&&!to.hop&&!to.warp&&!m.warps.has(to.y*m.w+to.x)&&Math.abs(to.x-n.sx)<=n.walk&&Math.abs(to.y-n.sy)<=n.walk&&!npcAt(to.x,to.y)&&!(to.x===P.x&&to.y===P.y)&&!(P.mv&&P.mv.x===to.x&&P.mv.y===to.y)&&!m.tall[to.y*m.w+to.x])n.mv={x:to.x,y:to.y,t:0};}}}
    for(const c of crows){if(!c.fly&&Math.hypot(c.x-P.px,c.y-P.py)<64){c.fly=1;c.vx=c.x<P.px?-70:70;c.vy=-50;}if(c.fly){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy-=40*dt;}}crows=crows.filter(c=>c.y>P.py-500);
    if(ghost){ghost.t+=dt;if(ghost.t>2.6)ghost=null;}
    for(const o of others.values()){const k=Math.min(1,dt*9);const dx=o.x*T-o.px,dy=o.y*T-o.py;if(Math.abs(dx)+Math.abs(dy)>T*6){o.px=o.x*T;o.py=o.y*T;}else{o.px+=dx*k;o.py+=dy*k;}if(Date.now()-o.at>16000)others.delete(o.id);}
    // fumaça das chaminés
    if(!lite()&&m.sm.length&&Math.random()<dt*5){const [x,y]=m.sm[Math.random()*m.sm.length|0];if(Math.abs(x-P.px)<vw&&Math.abs(y-P.py)<vh)parts.push({x,y,vx:rnd(3,9),vy:rnd(-15,-9),g:0,l:0,life:2.4,c:"#e8ebf4",s:3,a:.5});}
    for(const p of parts){p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}parts=parts.filter(p=>p.l<p.life).slice(-160);
    snap();
  }
  function loop(now){raf=0;if(!el.isConnected||!m){last=0;return;}if(document.hidden||el.offsetParent===null&&el.getClientRects().length===0){last=0;setTimeout(go,400);return;}
    const dt=last?Math.min(.05,(now-last)/1000):0;
    if(!lite()||P.mv||keys.length||path||parts.length||now-(loop.d||0)>500){last=now;loop.d=now;frame(dt);draw();}else last=now;
    if(now-(loop.p||0)>120&&!P.mv){loop.p=now;const q=visible(CS*.6).find(([x,y])=>!chunk(x,y,false));if(q&&!worker)chunk(q[0],q[1],true);}else if(worker)visible(CS*.6).forEach(([x,y])=>chunk(x,y,false));
    if(now-(loop.s||0)>4000){loop.s=now;send(true);follower();}
    go();}
  const go=()=>{if(!raf&&el.isConnected)raf=requestAnimationFrame(loop);};
  new ResizeObserver(()=>{if(m){size();snap();draw();}}).observe(el);

  /* ---------- controles ---------- */
  const KEY={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",W:"up",S:"down",A:"left",D:"right"};
  const live=()=>el.isConnected&&el.getClientRects().length>0&&!H.blocked?.();
  const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||"");
  function press(d){if(!dlg.hidden)return;const i=keys.indexOf(d);if(i<0){keys.push(d);keys.t=performance.now();}go();}
  function release(d){const i=keys.indexOf(d);if(i>=0)keys.splice(i,1);P.read=0;}
  window.addEventListener("keydown",e=>{if(!live()||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="Shift"){holdRun=true;return;}const d=KEY[e.key];if(d){e.preventDefault();e.stopPropagation();if(!e.repeat)press(d);return;}
    if(["z","Z"," ","Enter","e","E"].includes(e.key)){if(e.target.closest?.("button")&&e.key!=="z"&&e.key!=="Z"&&!el.contains(e.target))return;if(e.target.closest?.("[data-o]"))return;e.preventDefault();e.stopPropagation();if(!e.repeat)act();}
    else if(e.key==="m"||e.key==="M"){e.preventDefault();toggleMini();}},true);
  window.addEventListener("keyup",e=>{if(e.key==="Shift")holdRun=false;const d=KEY[e.key];if(d)release(d);},true);
  window.addEventListener("blur",()=>{keys.length=0;holdRun=false;});
  $(".w8-dpad").addEventListener("pointerdown",e=>{e.preventDefault();const pad=$(".w8-dpad");try{pad.setPointerCapture(e.pointerId);}catch(x){}let cur="";
    const mv=ev=>{const q=pad.getBoundingClientRect(),x=ev.clientX-q.left-q.width/2,y=ev.clientY-q.top-q.height/2,d=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");if(d!==cur){if(cur)release(cur);pad.querySelectorAll(".on").forEach(z=>z.classList.remove("on"));cur=d;press(d);pad.querySelector(`[data-d=${d}]`).classList.add("on");}};mv(e);
    const end=()=>{release(cur);pad.querySelectorAll(".on").forEach(z=>z.classList.remove("on"));pad.removeEventListener("pointermove",mv);pad.removeEventListener("pointerup",end);pad.removeEventListener("pointercancel",end);};pad.addEventListener("pointermove",mv);pad.addEventListener("pointerup",end);pad.addEventListener("pointercancel",end);});
  $(".w8-btns").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(!b)return;if(b.dataset.b==="act")act();else{padRun=!padRun;b.setAttribute("aria-pressed",padRun);}});
  el.addEventListener("contextmenu",e=>e.preventDefault());
  cv.addEventListener("click",e=>{cv.focus({preventScroll:true});if(!dlg.hidden){nextLine();return;}if(paused())return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*vw+cam.x,Y=(e.clientY-r.top)/r.height*vh+cam.y;let x=Math.floor(X/T),y=Math.floor(Y/T);if(x<0||y<0||x>=m.w||y>=m.h)return;
    let n=npcAt(x,y)||npcAt(x,y+1);const B=bossHere();let near=0;if(n){x=n.x;y=n.y;near=n.counter?2:1;}else if(B&&Math.abs(x-m.boss[0])<2&&y<=m.boss[1]&&y>m.boss[1]-3){[x,y]=m.boss;near=1;}
    else{for(const q of [0,1,2]){const k=(y+q)*m.w+x;if(y+q<m.h&&(m.acts.has(k)||m.warps.get(k)?.door)&&m.solid[k]){y+=q;near=m.warps.has(k)?0:1;break;}}}
    if(x===P.x&&y===P.y)return;const p=findPath(x,y,near);if(!p){goal=null;path=null;return;}path=p;goal=near?[x,y]:null;for(let i=0;i<4;i++)parts.push({x:x*T+12,y:y*T+14,vx:[-20,20,0,0][i],vy:[0,0,-20,20][i],g:0,l:0,life:.3,c:"#ffffff",s:2});go();});
  function toggleMini(v){mini.hidden=v==null?!mini.hidden:!v;miniPaint();H.onMini?.(!mini.hidden);}

  /* ---------- outros jogadores (mesma mesa) ---------- */
  let ch=null,lastSend=0;
  async function connect(){const M=window.hhMesa;if(ch||!M?.channel||!M.joined?.())return;ch="…";try{const c=await M.channel(`hh-world-${M.state.mesa||M.state.gmCode||M.state.player}`);
      c.on("broadcast",{event:"p"},({payload:p})=>{if(!p||p.id===M.state.player)return;let o=others.get(p.id);const nw=!o;if(!o){o={id:p.id,px:p.x*T,py:p.y*T};others.set(p.id,o);}if(o.x!==p.x||o.y!==p.y)o.mvT=t+.3;if(o.map!==p.m){o.px=p.x*T;o.py=p.y*T;}Object.assign(o,{name:String(p.n||"").slice(0,18),look:String(p.l||"ranger"),map:p.m,x:+p.x,y:+p.y,dir:DIRS[p.d]?p.d:"down",at:Date.now()});if(nw){send(true);H.onPeers?.([...others.values()]);}});
      c.on("broadcast",{event:"e"},({payload:p})=>{const o=others.get(p?.id);if(o){o.emote=String(p.e).slice(0,4);o.et=t;}});c.on("broadcast",{event:"bye"},({payload:p})=>{others.delete(p?.id);H.onPeers?.([...others.values()]);});c.subscribe();ch=c;}catch(e){ch=null;}}
  function send(force){if(!ch||ch==="…"||!m)return;const n=performance.now();if(!force&&n-lastSend<100)return;lastSend=n;const q=P.mv||P;try{ch.send({type:"broadcast",event:"p",payload:{id:window.hhMesa.state.player,n:H.name?.()||"",l:H.look?.()||"ranger",m:m.id,x:q.x,y:q.y,d:P.dir}})?.catch?.(()=>{});}catch(e){}}
  function emote(e){P.emote=e;P.et=t||.001;$(".w8-emotes").hidden=true;try{if(ch&&ch!=="…")ch.send({type:"broadcast",event:"e",payload:{id:window.hhMesa.state.player,e}})?.catch?.(()=>{});}catch(x){}}
  $(".w8-emotes").innerHTML=["👋","❤️","😄","❗","❓","😱"].map(e=>`<button type="button" data-e="${e}">${e}</button>`).join("");$(".w8-emotes").addEventListener("click",e=>{const b=e.target.closest("[data-e]");if(b)emote(b.dataset.e);});

  window.hhWorld={el,setup(h){H=h;},has:r=>!!HOME[r]&&!!DEF[HOME[r]],home:HOME,center:{altamuralha:["alta-centro",6,7],frostrine:["frost-refugio",6,7],sylphora:["syl-centro",6,7],nerona:["ner-centro",6,7],aelora:["ael-centro",6,7],typhon:["typ-centro",6,7],lethe:["let-centro",6,7],neoastra:["neo-centro",6,7]},
    enter,say,map:id=>getMap(id),maps:()=>Object.keys(DEF),get pos(){return m?{map:m.id,x:P.x,y:P.y,face:P.dir}:null;},get cur(){return m;},get moving(){return !!P.mv;},
    mount(slot){load();slot.replaceWith(el);size();if(m){snap();draw();}go();connect();},focus(){cv.focus({preventScroll:true});},alert(s=.9){P.alert=t+s;draw();},stop(){keys.length=0;path=null;goal=null;},
    toggleMini,miniOn:()=>!mini.hidden,emotes(){const q=$(".w8-emotes");q.hidden=!q.hidden;},redraw(){if(m)draw();},follow:follower,bye(){try{if(ch&&ch!=="…")ch.send({type:"broadcast",event:"bye",payload:{id:window.hhMesa.state.player}})?.catch?.(()=>{});}catch(e){}},get peers(){return [...others.values()];},
    _:{P,F,others,findPath,set t(v){t=v;},get chunks(){return chunks.size;}}};
})();
