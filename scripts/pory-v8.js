/* ============================================================
   V8 — Pory: o aparelho que atende o jogador na exploração. Aparece em pixel no
   mapa e abre o PC (trocar a equipe), a cura com itens e a venda. No painel, ele fica
   na sala digital ou no lugar onde foi chamado (hhWorld.foto), à escolha, e faz graça
   sozinho ou quando cutucam.
   explore-v7.js chama hhPory(ctx). As regras de preço também rodam no Node
   (tests/pory.test.cjs). Sem ser chamado, ele espia de um
   canto da tela. Arte: scripts/build-pory-sprites.py e build-pory-classico.py.
   ============================================================ */
(function(root){
  "use strict";
  /* ---------- preços ---------- */
  const LEGEND=new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721,772,773,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,888,889,890,891,892,893,894,895,896,897,898,905,1001,1002,1003,1004,1007,1008,1009,1010,1014,1015,1016,1017,1020,1021,1022,1023,1024,1025]);
  const RAR={common:{n:"Comum",s:1,base:100,lv:12},uncommon:{n:"Incomum",s:2,base:200,lv:22},rare:{n:"Raro",s:3,base:400,lv:40},veryrare:{n:"Muito Raro",s:4,base:900,lv:75},legendary:{n:"Lendário",s:5,base:5000,lv:200}};
  /* mesma régua da captura (soma dos atributos base). Sem atributos base, vale como Raro */
  function rarityOf(p,dex=0){if(LEGEND.has(Number(dex)))return "legendary";const b=Object.values(p?.baseStats||{}).reduce((a,v)=>a+(Number(v)||0),0);return b<150?"rare":b<=330?"common":b<=420?"uncommon":b<=480?"rare":"veryrare";}
  /* clone vale um décimo: senão clonar viraria dinheiro */
  function monPrice(p,dex=0){const r=RAR[rarityOf(p,dex)],lv=Math.max(1,Math.min(100,Math.floor(Number(p?.level)||1)));return Math.round((r.base+lv*r.lv)*(p?.shiny?2:1)*(p?.clone?.1:1)/10)*10;}
  /* metade do valor oficial; sem valor oficial, metade da base da loja (até ₽ 5.000) */
  const NOSELL=new Set(["master-ball"]);
  function itemPrice({slug="",cost=0,base=0,price=0}={}){if(NOSELL.has(slug))return 0;const v=slug?(Number(cost)>0?Number(cost):Math.min(10000,Number(base)||0)):Number(price)||0;return Math.floor(v/20)*10;}
  /* quanto de Vida (0 a 1) o item devolve; null = não serve agora */
  function healed(spec,{pct=1,fainted=false,max=1}={}){
    const k=spec?.kind||"",rev=/^revive/.test(k);if(rev!==!!fainted)return null;if(rev)return k==="reviveFull"?1:Math.max(.01,Number(spec.num||1)/Number(spec.den||2));
    if(pct>=1)return null;if(k==="healFull"||k==="fullRestore")return 1;if(k==="healFlat")return Math.min(1,pct+Number(spec.amount||0)/Math.max(1,max));if(k==="healFraction")return Math.min(1,pct+Number(spec.num||0)/Number(spec.den||1));return null;
  }
  const rules={rarityOf,monPrice,itemPrice,healed,RAR,LEGEND};
  if(typeof module!=="undefined"&&module.exports){module.exports=rules;return;}
  if(typeof document==="undefined")return;

  const VER="20261224bf1",AN=root.hhPoryAnim,CW=128,CH=128,FX=64,FY=114,MW=88,MH=84,KN=root.hhPoryCanto,cant=new Image(),old=new Image(),big=new Image(),mini=new Image();let loaded=false;
  const load=()=>{if(loaded)return;loaded=true;cant.src="assets/webp/pory/pory-canto.webp?v="+VER;mini.src="assets/webp/pory/pory-mini.webp?v="+VER;};
  /* a folha grande só baixa quando o fundo dela é usado */
  const folha=sala=>{const im=sala?old:big;if(!im.src)im.src=`assets/webp/pory/${sala?"pory-classico":"pory"}.webp?v=${VER}`;return im;};let DONO=null;
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const noise=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const ease=q=>1-(1-q)**3;
  /* quadro de uma animação depois de k segundos; dur = quanto ela leva */
  const frameOf=(n,k)=>{const [,c,f,l]=AN[n],i=Math.floor(Math.max(0,k)*f);return l?i%c:Math.min(c-1,i);},dur=n=>AN[n][1]/AN[n][2];
  /* as graças: animação, quantas voltas e o que ele fala se foi cutucado */
  const GRACA=[["giro",1,"Uhuu!"],["danca",2,"Essa é a minha música!"],["cambalhota",1,"Olha essa!"],["espirro",1,"Atchim! Poeira de pixel."],["soneca",1,"Zzz…"],["bugou",1,"B-b-bip… já voltei."],["careta",1,"Blééé!"],["borracha",1,"Boing!"],["tombo",1,"Quem deixou esse cabo aqui?"],["tonto",2,"Tudo rodando…"],["amor",2,"Bip, bip! ♥"],["tchau",2,"Oi, oi!"]];
  /* no mapa: a cada 6 segundos pode sair uma graça, igual para todos que olham */
  function solto(t,seed){const c=Math.floor(t/6),k=t-c*6,a=noise(c+seed,3);if(a<.5)return ["parado",t];const [n,v]=GRACA[Math.floor(noise(c*3+seed,7)*GRACA.length)];return k<dur(n)*v?[n,k]:["parado",t];}

  root.hhPory=Object.assign(function(c){
    const W=()=>window.hhWorld,C=window.hhPcCore,{ui,esc,sfx}=c;if(!C)return null;
    const br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR"),T=()=>c.trainer(),cash=()=>Number(T().money||0),byId=id=>state.pokemon.find(p=>String(p.id)===String(id)),dex=p=>c.dexOf(p);
    const hpOf=p=>{const h=c.exp()?.teamHp?.[p.id];return {pct:h?h.pct:1,fainted:h?!!h.fainted:false,max:Math.max(1,Number(p.maxHp||1))};};
    const changed=()=>{c.save();try{c.renderAll();}catch(e){}W()?.follow();};
    const price=p=>monPrice(p,dex(p)),SAY={hello:["Bip! Pory na área. Do que você precisa?","Conexão com o PC: ótima. Humor: melhor ainda.","Chamou? Eu já estava a caminho!"],bye:["Bip bip! Até mais.","Qualquer coisa, é só chamar."]},pick=l=>l[Math.floor(Math.random()*l.length)];

    /* ================= no mapa: o Pory se monta pixel por pixel ================= */
    let M=null;                       // {x,y,at,ph:"in"|"on"|"out"}
    const IN=1.15,OUT=.7,now=()=>performance.now()/1000;
    function spotNear(){const p=W().pos,m=W().cur,F=W().people(),ok=(x,y)=>{const k=y*m.w+x;return x>0&&y>0&&x<m.w&&y<m.h&&!m.solid[k]&&!m.warps.has(k)&&m.lvl[k]===m.lvl[p.y*m.w+p.x]&&!F.some(n=>n.x===x&&n.y===y);};
      const d={up:[[1,0],[-1,0]],down:[[1,0],[-1,0]],left:[[-1,0],[1,0]],right:[[1,0],[-1,0]]}[p.face]||[[1,0],[-1,0]];return [...d,[0,-1],[0,1]].map(([a,b])=>[p.x+a,p.y+b]).find(q=>ok(...q))||[p.x+1,p.y];}
    /* desenha o quadro com q de 0 (nada) a 1 (inteiro): sobe uma linha de luz e os pixels chegam voando */
    function assemble(g,im,sx,sy,w,h,X,Y,q,cell=2){
      if(q>=1){g.drawImage(im,sx,sy,w,h,X,Y,w,h);return;}if(q<=0)return;const edge=h*(1-q*1.25);
      for(let y=0;y<h;y+=cell){const d=(y-edge)/(h*.25);if(d<=0)continue;if(d>=1){g.drawImage(im,sx,sy+y,w,cell,X,Y+y,w,cell);continue;}
        for(let x=0;x<w;x+=cell)if(noise(x,y)<d){const f=(1-d)*(noise(y,x)-.5)*26;g.drawImage(im,sx+x,sy+y,cell,cell,Math.round(X+x+f),Math.round(Y+y-(1-d)*14*noise(x,y+9)),cell,cell);}}
    }
    function ents(E,q,m){
      if(W().solo)return;DONO=CANTO;CANTO.vive();const {px,g,T:S,cam,shadow}=q,t=now();
      const body=(x,y,k,at,ph)=>{const cx=x*S+12,by=(y+1)*S,[an,ak]=q.L?["parado",0]:ph==="in"?["giro",Math.min(k,dur("giro"))]:ph==="out"?["giro",dur("giro")-k*1.5]:at&&k<IN+1.4?["tchau",k-IN]:solto(t,x*7+y);
        const e=ph==="in"?Math.min(1,k/IN):ph==="out"?1-Math.min(1,k/OUT):1,pop=ph==="in"&&k>IN*.8?Math.max(0,Math.sin((k-IN*.8)*11))*Math.max(0,1-(k-IN*.8)*1.6)*7:0;
        if(e<1&&!q.L){for(let i=0;i<3;i++){const r=((t*1.6+i/3)%1)*22;g.globalAlpha=(1-r/22)*.9;for(let a=0;a<20;a++){const A=a/20*6.283;px(cx+Math.cos(A)*r,by-4+Math.sin(A)*r*.36,2,1,"#7ce4f8");}}g.globalAlpha=.5*(1-e)+.15;px(cx-13,by-64,26,62,"#8fe6ff");g.globalAlpha=1;
          const yy=by-6-56*Math.min(1,e*1.25);px(cx-19,yy,38,1,"#ffffff");px(cx-15,yy+1,30,1,"#7ce4f8");for(let i=0;i<10;i++){const z=(t*1.3+i*.137)%1;px(cx-20+(i*17)%40,by-z*66,2,2,i%3?"#7ce4f8":"#fdca69");}}
        else shadow(cx,by-3,8);
        load();if(mini.naturalWidth)assemble(g,mini,frameOf(an,ak)*MW,AN[an][0]*MH,MW,MH,Math.round(cx-MW/2-cam.x),Math.round(by-79-pop-cam.y),q.L?1:e);};
      if(M&&M.map===m.id){const k=t-M.at;if(M.ph==="out"&&k>OUT)M=null;else E.push({z:(M.y+1)*S-.5,fn(){body(M.x,M.y,k,M.at,M.ph);}});}
      const s=m._pory===undefined?(m._pory=[...m.acts].find(([,a])=>a.t==="pory")?.[0]??null):m._pory;if(s!=null){const x=s%m.w,y=s/m.w|0;E.push({z:(y+1)*S+.3,fn(){body(x,y-.35,9,0,"on");}});}
    }
    async function call(){
      if(ui.pory||ui.busy||ui.fighting||c.blocked()||W().moving||W().talking)return;const p=W().pos,[x,y]=spotNear();W().stop();ui.pory={ph:"call"};
      M={x,y,at:now(),ph:"in",map:W().cur.id};W().face(x>p.x?"right":x<p.x?"left":y<p.y?"up":"down");sfx("throw");W().redraw();
      const kick=setInterval(()=>W().redraw(),40);setTimeout(()=>sfx("level"),lite()?0:850);await new Promise(r=>setTimeout(r,lite()?80:1500));clearInterval(kick);if(!M||!W().el.isConnected){M=ui.pory=null;return;}M.ph="on";open();
    }

    /* ================= no canto da tela, esperando ser chamado ================= */
    const CANTO=(()=>{
      const cx=document.createElement("div");cx.className="py-canto";cx.hidden=true;cx.innerHTML=`<canvas width="112" height="108"></canvas><button type="button" tabindex="-1" aria-label="Chamar o Pory" title="Chamar o Pory"></button>`;
      const cv2=cx.firstElementChild,q=cv2.getContext("2d"),bt=cx.lastElementChild,o={on:true};try{o.on=localStorage.getItem("hh-pory-canto")!=="0";}catch(e){}
      let iv=0,an="olha",at=0,voltas=1,fora=1,lugar=null,visto=0,ativo=now(),prox=now()+6,pisca=now()+3,mouse=null,relance=null,perto=false,ult="";
      const toca=(n,v=1)=>{an=n;at=now();voltas=v;},dura=n=>KN[n][1]/KN[n][2],sorte=(a,b)=>a+Math.random()*(b-a);
      const FAZ=[["bate",1],["aceno",1],["espera",1],["bocejo",1],["assobia",2],["careta",1]];
      for(const k of ["keydown","pointerdown","pointermove"])window.addEventListener(k,e=>{ativo=now();if(k==="pointermove"&&e.pointerType!=="touch")mouse={x:e.clientX,y:e.clientY,t:ativo};},{passive:true});
      bt.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"&&an!=="cochilo"){perto=true;toca("oba",99);}});bt.addEventListener("pointerleave",()=>{perto=false;if(an==="oba")toca("olha");});
      bt.addEventListener("click",e=>{e.stopPropagation();perto=false;if(an!=="oba")toca("oba",9);call();});for(const k of ["pointerdown","pointerup"])bt.addEventListener(k,e=>e.stopPropagation());
      /* cantos possíveis, do melhor para o pior: nunca em cima de botão, aviso ou do treinador */
      function escolhe(R){
        const pq=R.width<=860,k=pq?1.5:2,pad=W().el.querySelector(".w8-pad"),pr=pad&&getComputedStyle(pad).display!=="none"&&pad.getBoundingClientRect(),alto=pr&&pr.height>20?R.bottom-pr.top+14:0,w=60*k,h=74*k;
        const L=alto?[[0,alto],[1,alto],[0,alto+110],[1,alto+110]]:[[0,-16*k],[1,-16*k],[0,150],[1,150]],me=W().tela;
        const livre=([d,b])=>{const x0=d?R.right-w:R.left,y1=R.bottom-Math.max(0,b),y0=y1-h;if(y0<R.top+70)return false;if(me&&me.x>x0-R.left-26&&me.x<x0-R.left+w+26&&me.y>y0-R.top-10&&me.y<y1-R.top+50)return false;
          for(const fx of [.12,.5,.88])for(const fy of [.08,.36,.64,.94]){const a=document.elementsFromPoint(x0+w*fx,y0+h*fy).find(z=>!cx.contains(z));if(a&&!/w8-(cv|frost|fade|pad)|\bw8\b/.test(String(a.className)))return false;}return true;};
        const c0=lugar&&L.find(z=>z[0]===lugar.d&&z[1]===lugar.b),z=c0&&livre(c0)?c0:L.find(livre);return z?{d:z[0],b:z[1],k}:null;
      }
      function passo(){
        if(DONO!==o){cx.hidden=true;return;}load();const w=W().el;if(!w?.isConnected||document.hidden)return;const t=now(),R=w.getBoundingClientRect(),L=lite();if(!R.width)return;if(cx.parentNode!==w)w.append(cx);
        const quer=o.on&&!ui.pory&&!M&&!ui.fighting&&!c.blocked()&&!W().talking;
        if(quer&&t-visto>.6){visto=t;const z=escolhe(R);if(!z||(lugar&&(z.d!==lugar.d||z.b!==lugar.b))){if(fora<1)o.sai=1;else lugar=z;}else{lugar=z;o.sai=0;}}
        const alvo=quer&&lugar&&!o.sai?0:1;fora=L?alvo:Math.max(0,Math.min(1,fora+(alvo?.16:-.1)));if(fora>=1){o.sai=0;if(quer&&alvo)lugar=null;if(!cx.hidden){cx.hidden=true;toca("olha");}prox=t+sorte(5,9);return;}
        const {d,b,k}=lugar,f=fora*fora*(3-2*fora),dorme=an==="cochilo";cx.hidden=false;
        // o que fazer agora
        if(L)an="olha";else if(dorme){if(t-ativo<1)toca("susto");}
        else if(an!=="olha"){if(t-at>=dura(an)*voltas)toca("olha");}
        else if(t-ativo>40)toca("cochilo",1e9);else if(t>prox){const e=FAZ.filter(z=>z[0]!==ult),z=e[Math.floor(Math.random()*e.length)];ult=z[0];toca(z[0],z[1]);prox=t+dura(z[0])*z[1]+sorte(8,15);}else if(t>pisca){toca("pisca");pisca=t+sorte(2.2,5);}
        // para onde olha: o mouse, o treinador ou um relance qualquer
        const X=d?R.width-30*k:30*k,Y=R.height-Math.max(0,b)-44*k,me=W().tela;let a=mouse&&t-mouse.t<2.5?{x:mouse.x-R.left,y:mouse.y-R.top}:me;if(!relance||t>relance.f+sorte(4,8))relance={f:t+sorte(.7,1.3),x:sorte(0,R.width),y:sorte(0,R.height)};if(t<relance.f&&!(mouse&&t-mouse.t<2.5))a=relance;
        const dx=(a.x-X)*(d?-1:1),dy=a.y-Y,m=Math.hypot(dx,dy)||1,lx=dx/m>.38?1:dx/m<-.38?-1:0,ly=dy/m>.34?1:dy/m<-.34?-1:0,[r0,n,fps,lp]=KN[an],i=an==="olha"?((ly+1)*3+lx+1)*8+(L?0:Math.floor(t*fps)%8):lp?Math.floor((t-at)*fps)%n:Math.min(n-1,Math.floor((t-at)*fps));
        cx.style.cssText=`--k:${k};bottom:${b}px;${d?"right:0;transform:scaleX(-1)":"left:0"}`;cv2.style.transform=`translateX(${Math.round((-(perto||k<2?14:27)-66*f)*k)}px)`;q.clearRect(0,0,112,108);if(cant.naturalWidth)q.drawImage(cant,i%24*112,(r0+Math.floor(i/24))*108,112,108,0,0,112,108);
      }
      o.vive=()=>{if(!iv)iv=setInterval(passo,50);};o.liga=v=>{o.on=v;try{localStorage.setItem("hh-pory-canto",v?"1":"0");}catch(e){}};Object.defineProperty(o,"faz",{get:()=>an});o.toca=toca;return o;
    })();
    /* ================= painel ================= */
    const el=document.createElement("section");el.className="py";el.setAttribute("role","dialog");el.setAttribute("aria-label","Pory");
    el.innerHTML=`<div class="py-win"><div class="py-stage"><canvas></canvas><button type="button" class="py-poke" data-py="poke" aria-label="Cutucar o Pory"></button><b class="py-cash"></b><button type="button" class="py-b py-fundo" data-py="fundo" title="Trocar o fundo" aria-label="Trocar o fundo"><svg viewBox="0 0 16 14" width="24" height="21" shape-rendering="crispEdges" aria-hidden="true"><path fill="#181a24" d="M0 0h16v14H0z"/><path fill="#8fd0ee" d="M1 1h14v12H1z"/><path fill="#fdca69" d="M11 2h3v3h-3z"/><path fill="#5cae5c" d="M1 9h2V8h1V7h1V6h2v1h1v1h1v1h1V8h2v1h1v1h2v3H1z"/><path fill="#3c844c" d="M1 11h14v2H1z"/></svg></button><p aria-live="polite"></p></div><div class="py-main"><div class="py-scr"><nav></nav><div class="py-body"></div><div class="py-visor" hidden></div><button type="button" class="py-x" data-py="close" aria-label="Fechar">✕</button></div><div class="py-rod"><i class="py-led"></i><i class="py-led b"></i><i class="py-led c"></i><b>PORY.DEX</b><i class="py-gr"></i><button type="button" class="py-olho" data-py="canto" title="O Pory espiando no canto do mapa">${window.hhIcons?.svg("eye",18)||""}<span></span></button><time aria-hidden="true"></time></div></div></div>`;
    const cv=el.querySelector("canvas"),g=cv.getContext("2d"),line=el.querySelector("p"),nav=el.querySelector("nav"),body=el.querySelector(".py-body"),visor=el.querySelector(".py-visor"),scr=el.querySelector(".py-scr"),win=el.firstElementChild,rel=el.querySelector("time"),grana=el.querySelector(".py-cash");
    let S=null,raf=0,A={m:"parado",at:0,until:0,next:0,in:0,fx:[]},typeT=0,fundo=null,pokes=[],sala=true;try{sala=localStorage.getItem("hh-pory-fundo")!=="lugar";}catch(e){}
    const TR=()=>window.hhTrade,SH=()=>window.hhStash,tabs=()=>[["pc","Equipe e PC","PC","pokeball"],["heal","Curar","Curar","heart"],["stash","Chalé","Chalé","house"],...(TR()?.S.on?[["trade","Trocas","Trocas","refresh"]]:[]),["items","Vender itens","Itens","bag"],["mons","Vender Pokémon","Pokémon","coin"],["dex","Porydex","Porydex","cards"]].filter(q=>!window.hhFrost?.api?.dentro?.()||window.hhFrost.api._.gm()||/^(heal|dex|pokedex)$/.test(q[0])),hora=()=>{const d=new Date();return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;};
    function open(){S={tab:tabs()[0][0],box:0,sel:null,item:"",qty:{},cat:"",ask:null,sort:"price",g:"",tr:null};TR()?.sync();ui.pory={ph:"open"};W().el.append(el);win.classList.add("liga");setTimeout(()=>win.classList.remove("liga"),lite()?0:560);A={m:"giro",at:now(),until:0,next:now()+7,in:now(),fx:[]};pokes=[];size();paint();loop();setTimeout(()=>S&&speak(pick(SAY.hello)),lite()?0:750);el.querySelector("nav button")?.focus({preventScroll:true});}
    function close(){if(!S)return;if(G_){const q=G_;G_=null;clearTimeout(q.t);clearTimeout(q.cx);q.el?.remove();}S=null;ui.pory=null;cancelAnimationFrame(raf);clearInterval(typeT);visor._k="";el.remove();sfx("select");if(M){M.ph="out";M.at=now();const k=setInterval(()=>{W().redraw();if(!M)clearInterval(k);},50);W().emote("👋");}c.render();W().focus();}
    /* começa uma animação: d = segundos; sem d, ela toca uma vez */
    function act(n,d=0){A.m=n;A.at=now();A.until=A.at+(d||dur(n));A.next=A.until+3.5+Math.random()*4.5;}
    function poke(){const t=now();pokes=pokes.filter(q=>t-q<4);pokes.push(t);sfx("select");if(pokes.length>=5){pokes=[];speak("Ei! Assim eu fico tonto!","tonto",dur("tonto")*2);return;}const L=GRACA.filter(q=>q[0]!==A.m),[n,v,f]=pick(L);speak(f,n,dur(n)*v);}
    function speak(s,mood="talk",ms){clearInterval(typeT);let i=0;const n=s.length;const mv=mood==="happy"?pick(["feliz","feliz","giro","danca","cambalhota"]):mood==="talk"?"fala":mood==="scan"?"leitura":mood;act(mv,ms||(AN[mv][3]?Math.max(1.1,n*.045):0));if(lite()){line.textContent=s;return;}line.textContent="";typeT=setInterval(()=>{i+=2;line.textContent=s.slice(0,i);if(i>=n)clearInterval(typeT);},26);}
    function size(){const r=cv.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(3,devicePixelRatio||1),lado=line.offsetLeft>r.width*.4,k=Math.max(1,Math.floor(Math.min(r.width/(lado?160:126),r.height/(lado?104:168))*d));
      const w=cv.width=Math.ceil(r.width*d/k),h=cv.height=Math.ceil(r.height*d/k);cv.style.width=w*k/d+"px";cv.style.height=h*k/d+"px";g.imageSmoothingEnabled=false;
      S.cx=lado?Math.round(w*.27):w>>1;S.fl=h-(lado?7:Math.round(Math.max(22,Math.min(70,(h-120)*.42))));
      // o cenário é o próprio lugar do jogo, com o Pory no quadrado em que apareceu
      const q=M&&M.map===W().cur.id?M:W().pos;fundo=null;if(!sala)try{fundo=W().foto(w,h,q.x+Math.round((w/2-S.cx)/24),q.y,S.fl+2);}catch(e){}}
    new ResizeObserver(()=>{if(S){size();draw();}}).observe(el.querySelector(".py-stage"));
    function loop(){if(!S)return;draw();const h=hora();if(rel.textContent!==h)rel.textContent=h;raf=requestAnimationFrame(loop);}
    const box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h);};
    function ballAt(x,y,k=0){box(x-4,y-5,8,10,"#161c2e");box(x-5,y-4,10,8,"#161c2e");box(x-4,y-4,8,4,k?"#50a4c9":"#dd5a6c");box(x-4,y,8,4,"#f6fafc");box(x-4,y-1,8,1,"#161c2e");box(x-1,y-2,2,3,"#f6fafc");}
    /* sala digital: grade em perspectiva e dados subindo */
    function digital(w,h,cx,fl,t,L){
      const y0=fl-22,H_=h-y0,n=Math.ceil(w/14)+2;box(0,0,w,h,"#16283c");for(let y=0;y<y0;y+=12)for(let x=(y/12%2)*6;x<w;x+=12)box(x,y+4,1,1,"#28506c");box(0,y0,w,h,"#1d3a52");box(0,y0,w,1,"#50a4c9");
      for(let i=-n;i<=n;i++){const a=cx+i*14,b=cx+i*34;for(let y=0;y<H_;y+=2)box(a+(b-a)*(y/H_),y0+y,1,2,"#2a5a78");}for(const y of [5,13,25,42,64,90])if(y0+y<h)box(0,y0+y,w,1,"#2a5a78");
      if(!L)for(let i=0;i<14;i++){const z=(t*.12+i*.173)%1;box((i*53)%w,fl-24-z*(h-40),i%3?1:2,i%3?3:2,i%4?"#3c84a8":"#fdca69");}
    }
    function draw(){
      const w=cv.width,h=cv.height,t=now(),L=lite(),cx=S.cx,fl=S.fl;if(sala)digital(w,h,cx,fl,t,L);else if(fundo)g.drawImage(fundo,0,0);else box(0,0,w,h,"#8cc474");
      const k=t-A.in,e=L?1:Math.min(1,k/.75);if(t>=A.until&&A.m!=="parado"){A.m="parado";A.at=t;}
      if(A.m==="parado"&&t>A.next&&!L&&!document.hidden){const [n,v]=pick(GRACA);act(n,dur(n)*v);}
      g.globalAlpha=.3;for(let i=0;i<4;i++)box(cx-24+i*3,fl-2+i,48-i*6,1,sala?"#04080f":"#141428"),box(cx-24+i*3,fl-3-i,48-i*6,1,sala?"#04080f":"#141428");g.globalAlpha=1;
      const im=folha(sala),[iw,ih,ix,iy]=sala?[152,132,80,115]:[CW,CH,FX,FY],fr=L?0:frameOf(A.m,t-A.at),X=cx-ix,Y=fl-iy;
      if(e<1){g.globalAlpha=.35;box(cx-30,0,60,fl,"#7ce4f8");g.globalAlpha=1;const yy=Y+ih*(1-Math.min(1,e*1.25));box(cx-52,yy,104,1,"#fff");box(cx-44,yy+2,88,1,"#7ce4f8");}
      if(im.naturalWidth)assemble(g,im,fr*iw,AN[A.m][0]*ih,iw,ih,X,Y,e,4);
      // efeitos: bolas trocando de lado, cura e moedas
      A.fx=A.fx.filter(f=>t-f.at<f.d);for(const f of A.fx){const q=(t-f.at)/f.d;if(q<0)continue;
        if(f.k==="ball"){const z=ease(q),x=f.r?cx+56-112*z:cx-56+112*z,y=fl-46-Math.sin(z*3.14)*62;if(q>.05&&q<.95)for(let i=1;i<4;i++)box(x-(f.r?-1:1)*i*7,y+i*2,2,2,"#7ce4f8");ballAt(x,y,f.r);}
        else if(f.k==="heal"){for(let i=0;i<9;i++){const z=(q*1.5+i*.11)%1,x=cx-46+(i*37)%92,y=fl-10-z*96;g.globalAlpha=1-z;box(x-1,y-3,2,7,"#a4f4cc");box(x-3,y-1,7,2,"#a4f4cc");g.globalAlpha=1;}}
        else if(f.k==="coin"){for(let i=0;i<11;i++){const a=(i-5)*9,z=q*1.1,x=cx+a*z*1.7,y=fl-70-Math.sin(Math.min(1,z)*3.14)*(38+i%3*12)+z*46,s=Math.abs(Math.cos(t*9+i))*4+1;box(x-s,y-5,s*2,10,"#94682c");box(x-s+1,y-4,Math.max(1,s*2-2),8,"#fdca69");}}}
    }
    const fx=(k,d=.9,o={})=>{if(!lite())A.fx.push({k,d,at:now()+(o.w||0),...o});};

    /* ---------- peças ---------- */
    const bar=h=>`<i class="py-hp${h.fainted?" ko":h.pct<=.25?" low":h.pct<=.5?" mid":""}"><u style="width:${h.fainted?0:Math.max(3,Math.round(h.pct*100))}%"></u></i>`,img=p=>{const u=c.pImg(p);return u?`<img src="${esc(u)}" alt="" loading="lazy" draggable="false">`:`<b>?</b>`;};
    const COR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#e0b820",Grass:"#62b444",Ice:"#6cc0c4",Fighting:"#d0403a",Poison:"#a33ea1",Ground:"#c89a4c",Flying:"#8f7cf0",Psychic:"#f95587",Bug:"#90a01a",Rock:"#a08a34",Ghost:"#7d60a8",Dragon:"#6f35fc",Dark:"#7c604e",Steel:"#8a8ab0",Fairy:"#d6709c"},cor=t=>COR[String(t||"").replace(/^./,q=>q.toUpperCase())]||"#2f7396";
    const same=(a,b)=>a!=null&&String(a)===String(b);
    const tile=(p,o="")=>`<button type="button" class="py-mon${same(S.sel,p.id)?" on":""}" data-py="mon" data-id="${esc(p.id)}" style="--t:${cor(p.type1)}" ${o}><span>${img(p)}</span><b>${esc(p.name||"Sem nome")}${p.shiny?" ✦":""}</b><small>Lv. ${Number(p.level||1)}</small>${bar(hpOf(p))}</button>`;
    function pcHtml(){
      const G=C.layout(state),B=C.boxes(state);S.box=Math.min(S.box,G.length-1);const tm=C.team(state),s=byId(S.sel),mine=s&&C.inTeam(s);
      return `<h3>Equipe <small>${tm.length} de 6</small></h3><div class="py-team">${Array.from({length:6},(_,i)=>tm[i]?tile(tm[i],`data-t="${i}"`):`<button type="button" class="py-mon free" data-py="slot" data-t="${i}" aria-label="Espaço livre na equipe">+</button>`).join("")}</div>
        <div class="py-bh"><button type="button" class="py-b" data-py="box" data-v="-1" aria-label="Caixa anterior">◀</button><b>${esc(B[S.box].n)}</b><small>${G[S.box].filter(Boolean).length} de ${C.SIZE}</small><button type="button" class="py-b" data-py="box" data-v="1" aria-label="Próxima caixa">▶</button></div>
        <div class="py-box" style="--bg:url(../assets/pc/${esc(B[S.box].w)}.png)">${G[S.box].map((p,i)=>p?`<button type="button" class="py-slot${same(S.sel,p.id)?" on":""}${hpOf(p).fainted?" ko":""}" data-py="mon" data-id="${esc(p.id)}" data-s="${i}" title="${esc(p.name)}, Lv. ${Number(p.level||1)}">${img(p)}<small>${Number(p.level||1)}</small></button>`:`<button type="button" class="py-slot" data-py="slot" data-s="${i}" ${s?"":"disabled"} aria-label="Espaço livre"></button>`).join("")}</div>`;
    }
    /* leitor embaixo do visor: quem está escolhido ou sob o cursor */
    const toque=()=>!!window.matchMedia?.("(hover: none)")?.matches;
    function paintVisor(){
      visor.hidden=!S||S.tab!=="pc";if(visor.hidden)return;const s=byId(S.sel),p=byId(S.hov)||s,h=p&&hpOf(p),tm=C.team(state);
      const acts=s?`<div class="py-acts"><button type="button" class="py-b go" data-py="${C.inTeam(s)?"store":"join"}">${C.inTeam(s)?"Guardar no PC":tm.length<6?"Pôr na equipe":"Escolha quem sai"}</button><button type="button" class="py-b" data-py="unsel">Cancelar</button></div>`:window.hhTradePc?`<div class="py-acts"><button type="button" class="py-b" data-py="trade">Clube de Troca</button></div>`:"";
      const k=(p?p.id+"|"+h.pct+"|"+C.inTeam(p):"")+"|"+acts;if(visor._k===k)return;visor._k=k;
      visor.innerHTML=p?`<div class="py-holo">${img(p)}</div><div class="py-info"><b>${esc(p.name||"Sem nome")}${p.shiny?" ✦":""}<small>Lv. ${Number(p.level||1)}</small></b><div class="py-tags">${[p.type1,p.type2].filter(Boolean).map(t=>`<i style="--t:${cor(t)}">${esc(t)}</i>`).join("")}<small class="py-hab">${esc([p.abilityName,p.heldItem].filter(Boolean).join(" · "))}</small></div><div class="py-vida">${bar(h)}<small>${h.fainted?"Desmaiado":`${Math.max(1,Math.round(h.pct*h.max))}/${h.max} HP`}</small></div></div>${acts}`
        :`<div class="py-holo"><b>?</b></div><p class="py-dica">${toque()?"Toque em um Pokémon para ver a ficha. Segure e arraste para trocar de lugar.":"Passe por cima de um Pokémon para ver a ficha. Arraste para trocar de lugar."}</p>${acts}`;
    }
    const hov=e=>{if(!S||S.tab!=="pc"||e.pointerType==="touch")return;const b=e.target.closest?.('[data-py="mon"]'),id=b?.dataset.id||"";if(id!==S.hov){S.hov=id;paintVisor();}};
    body.addEventListener("pointerover",hov);body.addEventListener("pointerleave",()=>{if(S?.hov){S.hov="";paintVisor();}});body.addEventListener("focusin",e=>{if(e.target.matches?.(":focus-visible"))hov(e);});
    scr.addEventListener("pointermove",e=>{const q=scr.getBoundingClientRect();scr.style.setProperty("--mx",e.clientX-q.left+"px");scr.style.setProperty("--my",e.clientY-q.top+"px");});
    /* arrastar: com o mouse é direto; no toque, segura um instante (senão a tela rola) */
    let G_=null,solto_=0;
    const alvo=(x,y)=>document.elementFromPoint(x,y)?.closest?.('.py-body [data-py="mon"],.py-body [data-py="slot"],.py-body [data-py="box"]');
    function pega(){const p=byId(G_.id);if(!p)return;G_.on=1;S.sel=null;const q=document.createElement("div");q.className="py-ghost";q.innerHTML=img(p);document.body.append(q);G_.el=q;G_.b.classList.add("leva");leva(G_.x,G_.y);sfx("select");}
    function leva(x,y){G_.el.style.transform=`translate(${x}px,${y}px)`;const a=alvo(x,y);if(a===G_.a)return;G_.a?.classList.remove("drop");G_.a=a;clearTimeout(G_.cx);if(!a||same(a.dataset.id,G_.id))return;a.classList.add("drop");if(a.dataset.py==="box"){const vira=()=>{const n=C.boxes(state).length;S.box=(S.box+Number(a.dataset.v)+n)%n;sfx("select");paint();G_.a=null;leva(G_.x,G_.y);};G_.cx=setTimeout(vira,550);}}
    function larga(ok){const q=G_;G_=null;if(!q)return;clearTimeout(q.t);clearTimeout(q.cx);if(!q.on)return;q.el.remove();solto_=performance.now();const p=byId(q.id),a=ok&&q.a;
      if(!p||!a||a.dataset.py==="box"||same(a.dataset.id,q.id)){paint();return;}move(p,a.dataset.t!=null?{team:Number(a.dataset.t)}:{b:S.box,s:Number(a.dataset.s)});}
    body.addEventListener("pointerdown",e=>{if(!S||S.tab!=="pc"||e.button||G_)return;const b=e.target.closest('[data-py="mon"]');if(!b)return;G_={id:b.dataset.id,b,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,pid:e.pointerId,touch:e.pointerType==="touch"};if(G_.touch)G_.t=setTimeout(()=>{if(G_&&!G_.on)pega();},280);});
    window.addEventListener("pointermove",e=>{if(!G_||e.pointerId!==G_.pid)return;G_.x=e.clientX;G_.y=e.clientY;const d=Math.hypot(G_.x-G_.x0,G_.y-G_.y0);if(G_.on)leva(G_.x,G_.y);else if(d>8){if(G_.touch)larga(false);else pega();}});
    window.addEventListener("pointerup",e=>{if(G_&&e.pointerId===G_.pid)larga(true);});window.addEventListener("pointercancel",()=>larga(false));
    body.addEventListener("touchmove",e=>{if(G_?.on)e.preventDefault();},{passive:false});body.addEventListener("contextmenu",e=>{if(G_?.touch)e.preventDefault();});body.addEventListener("dragstart",e=>e.preventDefault());
    el.addEventListener("click",e=>{if(performance.now()-solto_<80){e.stopPropagation();e.preventDefault();}},true);
    const meds=()=>{try{return window.hhArena?.bag({between:true})||[];}catch(e){return [];}};
    const icon=(slug,ic)=>slug?`<img src="${esc(c.itemSprite(slug))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:`<i>${esc(/^[a-z:]+$/i.test(ic||"")?"◆":ic||"◆")}</i>`;
    function healHtml(){
      const L=meds(),it=L.find(q=>q.slug===S.item)||null;if(!it)S.item="";const tm=C.team(state);
      return `<h3>Itens de cura</h3>${L.length?`<div class="py-meds">${L.map(q=>`<button type="button" class="${q.slug===S.item?"on":""}" data-py="med" data-v="${esc(q.slug)}" title="${esc(q.desc)}">${q.slug.startsWith("inv:")?(q.img?`<img src="${esc(q.img)}" alt="">`:`<i>${esc(q.icon||"◆")}</i>`):icon(q.slug)}<b>${esc(q.name)}</b><small>×${q.qty}</small></button>`).join("")}</div>`:`<p class="py-none">Você não tem itens de cura.</p>`}
        <h3>Equipe</h3><div class="py-team">${tm.map(p=>{const h=hpOf(p),n=it?healed(it.spec,h):null;return `<button type="button" class="py-mon${it&&n==null?" dim":""}" data-py="use" data-id="${esc(p.id)}" ${n==null?"disabled":""}><span>${img(p)}</span><b>${esc(p.name)}</b><small>${h.fainted?"Desmaiado":`${Math.max(1,Math.round(h.pct*h.max))}/${h.max}`}${n!=null?` <em>→ ${Math.round(n*h.max)}</em>`:""}</small>${bar(h)}</button>`;}).join("")}</div>`;
    }
    /* tudo que dá para vender: Bolsa e Inventário de Viagem */
    function wares(){
      const o=[],U=window.hhItemsUI,cat=c.catalog();const val=(it,x={})=>itemPrice({slug:it?.apiName||"",cost:it?.cost,base:it?U?.basePrice?.(it):0,...x});
      try{BAG_CONSUMABLE_BY_SLUG.forEach((it,slug)=>{const q=bagQuantity(slug);if(q>0)o.push({id:"bag:"+slug,slug,name:it.name,q,v:val(cat?.get(slug)||it),kind:it.bagGroup==="balls"?"ball":"use"});});}catch(e){}
      for(const i of c.invItems()){const q=Math.floor(Number(i.qty||0));if(q<1)continue;let it=i.apiName?cat?.get(i.apiName):null;if(!it)try{it=officialItemByQuery(i.name);if(it&&String(it.name).toLowerCase()!==String(i.name).toLowerCase())it=null;}catch(e){}
        o.push({id:"inv:"+i.id,slug:it?.apiName||"",ic:i.icon,name:i.name,q,v:it?val(it):itemPrice({price:i.price}),kind:i.category==="balls"?"ball":i.category==="consumables"?"use":"etc"});}
      return o.sort((a,b)=>(b.v>0)-(a.v>0)||a.name.localeCompare(b.name,"pt-BR"));
    }
    function itemsHtml(){
      const all=wares(),L=all.filter(w=>!S.cat||w.kind===S.cat);
      return `<div class="py-cats">${[["","Tudo"],["use","Consumíveis"],["ball","Poké Balls"],["etc","Outros"]].map(([k,l])=>`<button type="button" class="py-b${S.cat===k?" go":""}" data-py="cat" data-v="${k}">${l}</button>`).join("")}</div>
        ${L.length?`<ul class="py-list">${L.map(w=>{const n=Math.min(w.q,S.qty[w.id]||1);return `<li class="qt${w.v?"":" off"}">${icon(w.slug,w.ic)}<span><b>${esc(w.name)}</b><small>×${w.q}${w.v?` · ${br(w.v)} cada`:" · não vendo por aqui"}</small></span>${w.v?`<div class="py-q"><button type="button" class="py-b" data-py="q" data-v="${esc(w.id)}" data-d="-1" aria-label="Menos">−</button><b>${n}</b><button type="button" class="py-b" data-py="q" data-v="${esc(w.id)}" data-d="1" aria-label="Mais">+</button><button type="button" class="py-b" data-py="q" data-v="${esc(w.id)}" data-d="all">Tudo</button></div><button type="button" class="py-b go" data-py="sell" data-v="${esc(w.id)}">${br(w.v*n)}</button>`:""}</li>`;}).join("")}</ul>`:`<p class="py-none">Nada para vender aqui.</p>`}`;
    }
    /* ---------- depósito do Chalé: a despensa, o cesto e o celeiro da mesa, de qualquer lugar ---------- */
    const pic=q=>q.a?icon(q.a):(u=>u?`<img src="${u}" alt="">`:`<i>${esc(q.i.icon)}</i>`)(window.hhSitio?.icon("ic_"+q.k));
    function stashHtml(){
      if(S.st==null){S.st="…";SH()?.load().then(e=>{if(S){S.st=e||"ok";if(S.tab==="stash")paint();}});}
      if(S.st==="…")return `<p class="py-none">Abrindo o depósito…</p>`;if(S.st!=="ok")return `<p class="py-none">${esc(S.st)}</p>`;
      const H=SH(),L=H.LIST.map(q=>({q,a:H.store(q),b:H.mine(q)})).filter(o=>(o.a||o.b)&&(!S.g||o.q.g===S.g)),any=H.LIST.some(q=>H.mine(q));
      return `<div class="py-cats">${[["","Tudo"],["fruta","Frutas"],["apricorn","Apricorns"],["cozinha","Cozinha"],["material","Materiais"]].map(([k,l])=>`<button type="button" class="py-b${S.g===k?" go":""}" data-py="sg" data-v="${k}">${l}</button>`).join("")}${any?`<button type="button" class="py-b" data-py="sall">Guardar tudo que é do Chalé</button>`:""}</div>
        ${L.length?`<ul class="py-list">${L.map(({q,a,b})=>{const n=Math.max(1,Math.min(Math.max(a,b),S.qty["s:"+q.k]||1));return `<li class="qt st">${pic(q)}<span><b>${esc(H.name(q))}</b><small>Chalé ${a} · com você ${b}</small></span><div class="py-q"><button type="button" class="py-b" data-py="sq" data-v="${q.k}" data-d="-1" aria-label="Menos">−</button><b>${n}</b><button type="button" class="py-b" data-py="sq" data-v="${q.k}" data-d="1" aria-label="Mais">+</button><button type="button" class="py-b" data-py="sq" data-v="${q.k}" data-d="10">+10</button></div><button type="button" class="py-b go" data-py="sget" data-v="${q.k}" ${a?"":"disabled"}>Pegar</button><button type="button" class="py-b go" data-py="sput" data-v="${q.k}" ${b?"":"disabled"}>Guardar</button></li>`;}).join("")}</ul>`:`<p class="py-none">Nada aqui ainda.</p>`}`;
    }
    async function stashMove(k,dir){const H=SH(),q=H.LIST.find(z=>z.k===k);if(!q||S.wait)return;const n=Math.max(1,Math.min(Math.max(H.store(q),H.mine(q)),S.qty["s:"+k]||1));S.wait=1;let r=0;try{r=await H[dir](q,n);}catch(e){}if(!S)return;S.wait=0;delete S.qty["s:"+k];sfx(r?"coin":"error");paint();speak(r?dir==="get"?`${H.name(q)} ×${r} na sua Mochila.`:`${H.name(q)} ×${r} guardado no Chalé.`:"Não consegui agora. Confira o depósito.",r?"happy":"talk");}
    async function stashAll(){const H=SH();if(S.wait)return;S.wait=1;let n=0;for(const q of H.LIST){const b=H.mine(q);if(b)try{n+=await H.give(q,b);}catch(e){}}if(!S)return;S.wait=0;sfx(n?"coin":"error");paint();speak(n?`Guardei ${n} ${n===1?"item":"itens"} no Chalé.`:"Não consegui guardar agora.",n?"happy":"talk");}

    /* ---------- trocas entre jogadores ---------- */
    const itm=q=>`<span class="py-it">${q.a==="money"?"<i>₽</i>":q.a?icon(q.a):icon(q.i.sprite||"",/^(px|ball):/.test(q.i.icon)?"":q.i.icon)}<b>${esc(TR().nameOf(q))}</b>${q.a==="money"?"":`<small>×${q.n}</small>`}</span>`,side=(who,L,none)=>`<div><small>${esc(who)}</small>${L?.length?L.map(itm).join(""):`<p>${none}</p>`}</div>`;
    /* da linha da Mochila para o formato da troca */
    function pack(id,n){const w=wares().find(q=>q.id===id);if(!w)return null;n=Math.min(n,w.q,999);if(id.startsWith("bag:"))return {a:w.slug,n};const r=T().inventory.items.find(x=>"inv:"+x.id===id);if(w.slug&&TR().okSlug(w.slug))return {a:w.slug,n};const i=TR().custom(r);return i?{i,n}:null;}
    const picked=()=>[...Object.entries(S.tr.sel).map(([id,n])=>pack(id,n)).filter(Boolean),...(S.tr.money>0?[{a:"money",n:Math.min(cash(),S.tr.money)}]:[])].filter(q=>q.n>0);
    function tradeHtml(){
      const H=TR(),X=H.S,me=X.me;if(S.tr){const o=S.tr,L=wares(),n=Object.keys(o.sel).length;return `<h3>${o.id?`Responder a ${esc(o.name)}`:`Troca com ${esc(o.name)}`}</h3>
          <div class="py-pick">${L.map(w=>{const k=o.sel[w.id]||0;return `<div class="${k?"on":""}"><button type="button" data-py="tp" data-v="${esc(w.id)}" data-d="1" title="${esc(w.name)}">${icon(w.slug,w.ic)}<b>${esc(w.name)}</b><small>${k?`${k} de ${w.q}`:`×${w.q}`}</small></button>${k?`<span><button type="button" class="py-b" data-py="tp" data-v="${esc(w.id)}" data-d="-1" aria-label="Menos">−</button><button type="button" class="py-b" data-py="tp" data-v="${esc(w.id)}" data-d="all">Tudo</button></span>`:""}</div>`;}).join("")||`<p class="py-none">Sua Mochila está vazia.</p>`}</div>
          <div class="py-form"><label>Dinheiro <input type="number" min="0" max="${cash()}" step="50" inputmode="numeric" data-tf="money" value="${o.money||""}" placeholder="0"></label>${o.id?"":`<label>Recado <input maxlength="80" data-tf="note" value="${esc(o.note)}" placeholder="Queria uma Ultra Ball"></label>`}</div>
          <footer><span>${n||o.money?`${n} ${n===1?"item":"itens"}${o.money?` e ${br(o.money)}`:""}`:"Toque nos itens que você vai dar."}</span>${o.id?`<button type="button" class="py-b go" data-py="tsend">Enviar resposta</button>`:`<button type="button" class="py-b" data-py="tsend" data-v="gift">Dar de presente</button><button type="button" class="py-b go" data-py="tsend">Propor troca</button>`}<button type="button" class="py-b" data-py="tback">Voltar</button></footer>`;}
      return `${X.err?`<p class="py-none">${esc(X.err)}</p>`:""}${X.trades.length?`<h3>Em andamento</h3><div class="py-trs">${X.trades.map(t=>{const mine=t.from===me,o=mine?t.toName:t.fromName,a=H.mineTurn(t);return `<article class="${a?"now":""}"><div class="py-sides">${side(mine?"Você dá":`${t.fromName} dá`,t.give,"Nada")}<i>⇄</i>${side(mine?`${t.toName} dá`:"Você dá",t.back,mine?"Ainda não respondeu":"Sua vez de escolher")}</div>${t.note?`<p>“${esc(t.note)}”</p>`:""}<footer>${a?t.status==="open"?`<button type="button" class="py-b go" data-py="treply" data-v="${esc(t.id)}">Escolher meus itens</button>`:`<button type="button" class="py-b go" data-py="tok" data-v="${esc(t.id)}">Aceitar a troca</button>`:`<small>Esperando ${esc(o)}</small>`}<button type="button" class="py-b" data-py="tno" data-v="${esc(t.id)}">${a?"Recusar":"Cancelar"}</button></footer></article>`;}).join("")}</div>`:""}
        <h3>Nova troca</h3>${X.players.length?`<div class="py-cats">${X.players.map(p=>`<button type="button" class="py-b" data-py="tnew" data-v="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div>`:`<p class="py-none">Ainda não tem outro jogador na sua mesa.</p>`}`;
    }
    async function trade(f,ok,no){if(S.wait)return;S.wait=1;line.textContent="…";let e=null;try{await f();}catch(x){e=x;}if(!S)return;S.wait=0;if(!e){S.tr=null;fx("ball",.8);fx("ball",.8,{r:true,w:.12});}sfx(e?"error":"level");if(S.tab==="trade")paint(true);speak(e?e.message||no:ok,e?"talk":"happy");}
    TR()?.on(()=>{if(S){if(S.tab==="trade"&&!S.tr&&!S.wait)paint();else if(!body.contains(document.activeElement))paintNav();}});
    el.addEventListener("input",e=>{const k=e.target.dataset?.tf;if(!k||!S?.tr)return;S.tr[k]=k==="money"?Math.max(0,Math.min(cash(),Math.floor(Number(e.target.value)||0))):e.target.value;});
    el.addEventListener("keydown",e=>{if(e.target.dataset?.tf&&e.key!=="Escape")e.stopPropagation();});
    /* por que este Pokémon não pode ser vendido ("" = pode) */
    function why(p){if(state.pokemon.length<2)return "É o seu único Pokémon.";if(C.inTeam(p)&&C.team(state).length<2)return "A equipe não pode ficar vazia.";if(p.favorite)return "É um favorito.";if((T().daycare?.ids||[]).some(i=>same(i,p.id)))return "Está na creche.";const A8=window.hhChalet?.api;if((A8?.state?.residents||[]).some(r=>same(r.mon,p.id)&&r.owner===A8.me()))return "Mora no Chalé.";return "";}
    const sold=()=>{const x=c.X();x.pory=x.pory||{};return x.pory.sold=Array.isArray(x.pory.sold)?x.pory.sold:[];};
    function monsHtml(){
      const L=state.pokemon.map(p=>({p,v:price(p),r:RAR[rarityOf(p,dex(p))]})),f={price:(a,b)=>a.v-b.v,level:(a,b)=>Number(a.p.level||1)-Number(b.p.level||1),rar:(a,b)=>a.r.s-b.r.s||a.v-b.v}[S.sort];L.sort(f);const a=S.ask&&byId(S.ask),av=a&&price(a),K=sold();
      return `<div class="py-cats">${[["price","Preço"],["level","Nível"],["rar","Raridade"]].map(([k,l])=>`<button type="button" class="py-b${S.sort===k?" go":""}" data-py="sort" data-v="${k}">${l}</button>`).join("")}</div>
        ${a?`<div class="py-ask"><span>${img(a)}</span><p><b>Vender ${esc(a.name)} por ${br(av)}?</b><small>${"★".repeat(RAR[rarityOf(a,dex(a))].s)} ${RAR[rarityOf(a,dex(a))].n} · Lv. ${Number(a.level||1)}${a.shiny?" · Shiny":""}${a.heldItem?` · ${esc(a.heldItem)} volta para a Mochila`:""}</small></p><button type="button" class="py-b go" data-py="monyes">Vender</button><button type="button" class="py-b" data-py="monno">Não</button></div>`:""}
        ${K.length?`<h3>Comprar de volta</h3><div class="py-back">${K.map((q,i)=>`<button type="button" data-py="back" data-v="${i}" ${cash()<q.v?"disabled":""}>${img(q.p)}<b>${esc(q.p.name)}</b><small>${br(q.v)}</small></button>`).join("")}</div>`:""}
        <ul class="py-list">${L.map(({p,v,r})=>{const w=why(p);return `<li class="${w?"off":""}"><span class="py-im">${img(p)}</span><span><b>${esc(p.name||"Sem nome")}${p.shiny?" ✦":""}</b><small>Lv. ${Number(p.level||1)} · <em>${"★".repeat(r.s)}</em> ${r.n}${C.inTeam(p)?" · Equipe":""}</small></span>${w?`<small class="py-why">${w}</small>`:`<button type="button" class="py-b go" data-py="monask" data-id="${esc(p.id)}">${br(v)}</button>`}</li>`;}).join("")}</ul>`;
    }
    document.addEventListener("hh:sitio-icons",()=>{if(S?.tab==="stash")paint();});
    function paintNav(){nav.innerHTML=tabs().map(([k,l,cu,ic])=>`<button type="button" data-py="tab" data-v="${k}" aria-pressed="${S.tab===k}" aria-label="${l}">${window.hhIcons?.svg(ic,26)||""}<span class="lg">${l}</span><span class="cu">${cu}</span>${k==="trade"&&TR().count()?`<em class="py-dot">${TR().count()}</em>`:""}</button>`).join("");grana.textContent=br(cash());const o=el.querySelector(".py-olho");o.setAttribute("aria-pressed",CANTO.on);o.lastElementChild.textContent=CANTO.on?"No canto":"Escondido";}
    function paint(top){
      if(!S)return;const y=body.scrollTop;paintNav();
      body.innerHTML={pc:pcHtml,heal:healHtml,stash:stashHtml,trade:tradeHtml,items:itemsHtml,mons:monsHtml}[S.tab]();body.scrollTop=top?0:y;S.hov="";paintVisor();if(top&&!lite()){scr.querySelector(".py-varre")?.remove();const v=document.createElement("i");v.className="py-varre";scr.append(v);setTimeout(()=>v.remove(),430);}
    }

    /* ---------- ações ---------- */
    function move(p,dest){
      const wasTeam=C.inTeam(p),before=C.team(state).length;if(wasTeam&&!("team" in dest)&&before<2&&!(dest.s!=null&&C.layout(state)[dest.b][dest.s])){speak("Alguém precisa ficar com você!");sfx("error");return;}
      const r=C.place(state,p,dest);S.sel=null;if(!r.ok){if(r.why){speak(r.why);sfx("error");}paint();return;}
      const now2=C.inTeam(p),cross=wasTeam!==now2;if(cross){fx("ball",.8,{r:!now2});if(r.swap)fx("ball",.8,{r:now2,w:.12});}
      sfx(cross?"throw":"select");changed();paint();speak(r.swap?`${p.name} e ${r.swap.name} trocaram de lugar.`:cross?now2?`${p.name} entrou na equipe!`:`${p.name} foi para o PC.`:"Pronto!",cross?"happy":"talk");
    }
    function sellMon(){
      const p=byId(S.ask);S.ask=null;if(!p||why(p)){paint();return;}const v=price(p);
      try{if(p.heldItem)window.hhItemsUI?.takeFrom(p);if(p.gimmicks?.zMove?.crystal)window.hhItemsUI?.takeZ(p);}catch(e){}
      const K=sold();K.unshift({p:JSON.parse(JSON.stringify(p)),v,at:Date.now()});K.length=Math.min(5,K.length);
      state.pokemon=state.pokemon.filter(x=>x!==p);if(state.currentId===p.id)state.currentId=state.pokemon[0].id;try{current=getCurrent();}catch(e){}
      if(c.exp()?.teamHp)delete c.exp().teamHp[p.id];T().money=cash()+v;fx("ball",.8,{r:true});fx("coin",1.2,{w:.4});sfx("coin");changed();paint();speak(`Vendido! ${br(v)} na sua conta. Vou cuidar bem de ${p.name}.`,"happy");
    }
    function buyBack(i){
      const K=sold(),q=K[i];if(!q||cash()<q.v)return;K.splice(i,1);T().money=cash()-q.v;const p=q.p;if(byId(p.id))p.id="p"+Date.now().toString(36);p.storageGroup="box";delete p.pc;state.pokemon.push(p);C.layout(state);fx("ball",.8);sfx("throw");changed();paint();speak(`${p.name} voltou! Está no PC.`,"happy");
    }
    function sellItem(id){
      const w=wares().find(q=>q.id===id);if(!w||!w.v)return;const n=Math.min(w.q,S.qty[id]||1);delete S.qty[id];
      if(id.startsWith("bag:"))setBagQuantity(w.slug,bagQuantity(w.slug)-n,{render:false,save:false});else{const I=T().inventory.items,i=I.find(x=>"inv:"+x.id===id);i.qty=Number(i.qty)-n;if(i.qty<1)I.splice(I.indexOf(i),1);}
      T().money=cash()+w.v*n;fx("coin",1.2);sfx("coin");changed();paint();speak(`${w.name} ×${n}: ${br(w.v*n)}!`,"happy");
    }
    function useMed(id){
      const it=meds().find(q=>q.slug===S.item),p=byId(id),e=c.exp();if(!it||!p||!e)return;const h=hpOf(p),n=healed(it.spec,h);if(n==null)return;
      if(it.slug.startsWith("inv:")){const i=c.invItems().find(x=>"inv:"+x.id===it.slug);if(!i||!(i.qty>0))return;i.qty=Number(i.qty)-1;}else setBagQuantity(it.slug,bagQuantity(it.slug)-1,{render:false,save:false});
      e.teamHp[p.id]={...(e.teamHp[p.id]||{}),pct:n,fainted:false};fx("heal",1.3);sfx("heal");changed();paint();speak(h.fainted?`${p.name} está de pé de novo!`:n>=1?`${p.name}: energia em 100%.`:`${p.name} recuperou ${Math.round((n-h.pct)*h.max)} HP.`,"scan",1.5);
    }
    el.addEventListener("click",e=>{
      e.stopPropagation();if(!S)return;const b=e.target.closest("[data-py]");if(!b)return;const a=b.dataset.py,v=b.dataset.v,id=b.dataset.id,s=byId(S.sel);
      if(a==="close")return close();if(a==="poke")return poke();if(a==="canto"){CANTO.liga(!CANTO.on);sfx("select");paintNav();speak(CANTO.on?"Vou ficar de olho lá do canto!":"Tudo bem, espero você chamar.","talk");return;}if(a==="fundo"){sala=!sala;try{localStorage.setItem("hh-pory-fundo",sala?"sala":"lugar");}catch(e){}sfx("select");size();A.in=now();return;}
      if(a==="tab"&&v==="dex"){window.hhPorydex?.open("reg");return;}
      if(a==="tab"&&v==="trade"&&window.hhClube){sfx("select");window.hhClube.open();return;}
      if(a==="tab"){S.tab=v;S.sel=S.ask=S.tr=null;if(v==="stash")S.st=null;if(v==="trade")TR()?.sync();sfx("select");paint(true);const hurt=C.team(state).some(p=>hpOf(p).pct<1);speak({pc:"Quem vai com você agora?",heal:hurt?"Escolha o item e depois quem vai receber.":"O time está inteiro!",stash:"O depósito do Chalé, direto daqui!",trade:"Trocas entre amigos. Eu seguro os itens até os dois toparem.",items:"Pago metade do preço de tabela.",mons:"O preço depende do nível e da raridade."}[v]);nav.querySelector(`[data-v="${v}"]`)?.focus({preventScroll:true});return;}
      if(a==="box"){const n=C.boxes(state).length;S.box=(S.box+Number(v)+n)%n;sfx("select");paint();return;}
      if(a==="mon"){if(!s){S.sel=id;sfx("select");paint();return;}if(same(s.id,id)){S.sel=null;paint();return;}const q=byId(id);if(b.dataset.t!=null)return move(s,{team:Number(b.dataset.t)});if(C.inTeam(s))return move(s,{b:S.box,s:Number(b.dataset.s)});if(!C.inTeam(q)){S.sel=id;sfx("select");paint();return;}}
      if(a==="slot"){if(!s){if(b.dataset.t!=null)speak("Escolha alguém do PC para entrar.");return;}return move(s,b.dataset.t!=null?{team:Number(b.dataset.t)}:{b:S.box,s:Number(b.dataset.s)});}
      if(a==="store"&&s){const G=C.layout(state);let bx=G[S.box].includes(null)?S.box:G.findIndex(q=>q.includes(null));if(bx<0)bx=C.addBox(state);if(bx<0){speak("O PC está cheio!");return;}S.box=bx;return move(s,{b:bx});}
      if(a==="join"&&s){const n=C.team(state).length;if(n>=6){speak(`Toque em quem vai dar lugar a ${s.name}.`);return;}return move(s,{team:n});}
      if(a==="unsel"){S.sel=null;paint();return;}
      if(a==="trade"){window.hhTradePc.open();return;}
      if(a==="med"){S.item=S.item===v?"":v;sfx("select");paint();return;}
      if(a==="use")return useMed(id);
      if(a==="sg"){S.g=v;sfx("select");paint(true);return;}
      if(a==="sq"){const H=SH(),q=H.LIST.find(z=>z.k===v),m=Math.max(H.store(q),H.mine(q));S.qty["s:"+v]=Math.max(1,Math.min(m,(S.qty["s:"+v]||1)+Number(b.dataset.d)));sfx("select");paint();return;}
      if(a==="sget")return stashMove(v,"get");if(a==="sput")return stashMove(v,"give");if(a==="sall")return stashAll();
      if(a==="tnew"){const p=TR().S.players.find(q=>q.id===v);if(p){S.tr={to:p.id,name:p.name,sel:{},money:0,note:""};sfx("select");paint(true);speak(`O que você quer oferecer para ${p.name}?`);}return;}
      if(a==="treply"){const t=TR().S.trades.find(q=>q.id===v);if(t){S.tr={id:t.id,name:t.fromName,sel:{},money:0,note:""};sfx("select");paint(true);speak(`O que você dá em troca para ${t.fromName}?`);}return;}
      if(a==="tback"){S.tr=null;sfx("select");paint(true);return;}
      if(a==="tp"){const w=wares().find(q=>q.id===v),o=S.tr.sel;if(!w)return;let n=o[v]||0;if(!n&&Object.keys(o).length>=8){speak("Cabem 8 itens diferentes por troca.");return;}n=b.dataset.d==="all"?w.q:n+Number(b.dataset.d);n=Math.min(w.q,999,n);if(n<1)delete o[v];else o[v]=n;sfx("select");paint();return;}
      if(a==="tsend"){const o=S.tr,L=picked(),gift=v==="gift";if(!L.length){speak("Escolha pelo menos um item.");sfx("error");return;}if(gift&&!confirm(`Dar ${L.map(TR().label).join(", ")} para ${o.name}? Não volta.`))return;return trade(()=>o.id?TR().reply(o.id,L):TR().make(o.to,L,{gift,note:o.note}),gift?`Presente entregue para ${o.name}!`:o.id?`Resposta enviada! Agora ${o.name} confirma.`:`Proposta enviada para ${o.name}! Seus itens ficam comigo até lá.`,"Não consegui enviar.");}
      if(a==="tok"){const t=TR().S.trades.find(q=>q.id===v);if(!t||!confirm(`Trocar ${t.give.map(TR().label).join(", ")} por ${t.back.map(TR().label).join(", ")}?`))return;return trade(()=>TR().accept(v),"Troca feita!","Não consegui confirmar.");}
      if(a==="tno")return trade(()=>TR().refuse(v),"Troca desfeita. Os itens voltaram para os donos.","Não consegui cancelar.");
      if(a==="cat"){S.cat=v;sfx("select");paint(true);return;}
      if(a==="q"){const w=wares().find(q=>q.id===v);if(!w)return;const n=Math.min(w.q,S.qty[v]||1);S.qty[v]=b.dataset.d==="all"?w.q:Math.max(1,Math.min(w.q,n+Number(b.dataset.d)));sfx("select");paint();[...body.querySelectorAll('[data-py="q"]')].find(q=>q.dataset.v===v&&q.dataset.d===b.dataset.d)?.focus({preventScroll:true});return;}
      if(a==="sell")return sellItem(v);
      if(a==="sort"){S.sort=v;sfx("select");paint(true);return;}
      if(a==="monask"){S.ask=id;sfx("select");paint(true);speak("Tem certeza? Dá para comprar de volta depois.");body.querySelector('[data-py="monno"]')?.focus({preventScroll:true});return;}
      if(a==="monno"){S.ask=null;paint();return;}
      if(a==="monyes")return sellMon();
      if(a==="back")return buyBack(Number(v));
    });
    window.addEventListener("keydown",e=>{if(S&&e.key==="Escape"&&!document.body.classList.contains("tp-open")){e.preventDefault();e.stopPropagation();if(S.sel||S.ask||S.tr){S.sel=S.ask=S.tr=null;paint();}else close();}},true);
    return {call,ents,canto:CANTO,station(){if(ui.pory)return;W().stop();open();},onMap(){M=null;},hint:a=>a?.t==="pory"?"Falar com o Pory":""};
  },{rules});
})(typeof window!=="undefined"?window:globalThis);
