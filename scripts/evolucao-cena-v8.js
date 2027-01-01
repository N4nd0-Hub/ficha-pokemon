/* ============================================================
   V8 — A cena da evolução, quadro a quadro em pixel (Aventura e ficha).
   Dois canvas de baixa resolução, um atrás e um na frente do Pokémon: a hélice de luz passa
   por trás e pela frente dele. A troca só acontece no clarão (aplica), então dá para parar antes.
   hhEvoCena.toca({de:{nome,img}, para:{nome,img}, tipo, tipo2, pode, aplica}) → "ok" | "parou" | "falhou"
   ============================================================ */
(function(){
  "use strict";
  const C={Normal:["#3c3a34","#8c8870","#d8d4b4","#ffffff"],Fire:["#4c1008","#d8401c","#ff9a30","#ffe88c"],Water:["#0c2458","#2c70d0","#6cbcf8","#e0f8ff"],Electric:["#4c3804","#d8a014","#ffe04c","#ffffff"],Grass:["#103c20","#3c9444","#8cdc60","#f0ffb8"],Ice:["#14406c","#58acdc","#b4ecff","#ffffff"],Fighting:["#4c100c","#b83428","#ff8c50","#ffe4c0"],Poison:["#30103c","#8c38a0","#d080e4","#fbdcff"],Ground:["#40280c","#a07030","#e0b468","#fff0c4"],Flying:["#242c6c","#7088e0","#b8ccff","#ffffff"],Psychic:["#54103c","#dc4488","#ff98c4","#ffe8f4"],Bug:["#303c08","#889c1c","#c8dc4c","#f8ffb8"],Rock:["#382c18","#8c7444","#ccb474","#fff4cc"],Ghost:["#1c1438","#5c4494","#a084e0","#ece0ff"],Dragon:["#180c5c","#5034d8","#8c8cff","#e4dcff"],Dark:["#100c18","#443850","#8c7898","#e0d4e8"],Steel:["#28303c","#748498","#c0ccdc","#ffffff"],Fairy:["#581844","#dc60a4","#ffacdc","#fff0fa"]};
  /* o que voa em volta: um desenho por tipo. a = claro, b = médio, c = escuro, w = branco */
  const S={Normal:["..w..",".waw.","waaaw",".waw.","..w.."],Fire:["...b..","..bb..",".baab.",".bawab","baawab",".baab."],Water:["..b..","..b..",".bab.","bawab","baaab",".bbb."],Electric:["..aaa",".aaa.","aaaa.","..aa.",".aa..",".a..."],Grass:["...bb",".bbab","bbabb","babb.","bb..."],Ice:["..w..","w.a.w",".awa.","w.a.w","..w.."],Fighting:["b...b",".bab.",".awa.",".bab.","b...b"],Poison:[".bbb.","bwaab","baaab","baaab",".bbb."],Ground:[".bbb.","baabb","babbc",".bcc."],Flying:["....w","..waa",".waab","waab.","ab..."],Psychic:[".bbb.","b...b","b.w.b","b...b",".bbb."],Bug:["b.b.b",".bab.","baaab",".bab.","b.b.b"],Rock:["..bb.",".baab","baabc",".bcc."],Ghost:[".aaa.","awawa","aaaaa","aaaaa","a.a.a"],Dragon:["a...a",".aba.","..b..",".aba.","a...a"],Dark:[".bb..","bb...","bb...","bb..b",".bbb."],Steel:["..w..",".wab.","waabc",".abc.","..c.."],Fairy:[".a.a.","awaaa","aaaaa",".aaa.","..a.."]};
  let ac=null;
  const nota=(f,ms,at=0,o={})=>{if(!window.hhClassicSfx?.on)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();const t=ac.currentTime+at/1000,x=ac.createOscillator(),g=ac.createGain();x.type=o.t||"square";x.frequency.setValueAtTime(f,t);if(o.ate)x.frequency.exponentialRampToValueAtTime(o.ate,t+ms/1000);g.gain.setValueAtTime(o.g||.03,t);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);x.connect(g).connect(ac.destination);x.start(t);x.stop(t+ms/1000+.02);}catch(e){}};
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),espera=ms=>new Promise(r=>setTimeout(r,ms)),PI=Math.PI;
  const calmo=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,leve=()=>document.documentElement.classList.contains("hh-lite");
  const carrega=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);i.src=src;setTimeout(()=>r(false),6000);});
  let aberta=false;
  async function toca(o){
    if(aberta)return "falhou";aberta=true;const T=C[o.tipo]?o.tipo:"Normal",T2=C[o.tipo2]?o.tipo2:T,K=C[T],K2=C[T2],foco=document.activeElement;
    const el=document.createElement("div");el.className="ev8";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",`${o.de.nome} está evoluindo`);el.style.cssText=`--a:${K[0]};--b:${K[1]};--c:${K[2]};--d:${K[3]}`;
    el.innerHTML=`<canvas class="ev8-f" aria-hidden="true"></canvas><div class="ev8-p" aria-hidden="true"><img class="a" alt="" src="${esc(o.de.img)}"><img class="b" alt="" src="${esc(o.para.img)}"></div><canvas class="ev8-n" aria-hidden="true"></canvas><i class="ev8-l" aria-hidden="true"></i><div class="ev8-t"><p aria-live="assertive"></p><div class="ev8-x"></div></div>`;
    document.body.append(el);const A=el.querySelector(".a"),B=el.querySelector(".b"),P=el.querySelector(".ev8-p"),L=el.querySelector(".ev8-l"),tx=el.querySelector("p"),X=el.querySelector(".ev8-x"),cs=[...el.querySelectorAll("canvas")],g=cs.map(c=>c.getContext("2d"));
    let W=0,H=0,cx=0,cy=0,R=0;const mede=()=>{const z=innerWidth<700?3:4;W=Math.ceil(innerWidth/z);H=Math.ceil(innerHeight/z);for(const c of cs){c.width=W;c.height=H;}const r=P.getBoundingClientRect();cx=(r.left+r.width/2)/z;cy=(r.top+r.height/2)/z;R=Math.min(r.width,r.height)/z/2;};mede();addEventListener("resize",mede);
    /* estado que a linha do tempo mexe e o pintor lê */
    const E={hel:0,vel:1,aura:0,col:0,raio:0,orb:0,t:0,onda:-1,chuva:0},pt=[];let vivo=true,raf=0,ult=0,q=0;
    const px=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h);};
    const des=(c,x,y,tp,al=1)=>{const m=S[tp],k=C[tp],w=m[0].length;c.globalAlpha=al;x=Math.round(x-w/2);y=Math.round(y-m.length/2);m.forEach((l,j)=>[...l].forEach((ch,i)=>{if(ch!==".")px(c,x+i,y+j,1,1,ch==="w"?"#fff":ch==="a"?k[3]:ch==="b"?k[2]:k[1]);}));c.globalAlpha=1;};
    const disco=(c,x,y,r,k,al)=>{c.globalAlpha=al;c.fillStyle=k;for(let j=-Math.ceil(r);j<=r;j+=2){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))/2)*2;c.fillRect(Math.round(x-w),Math.round(y+j),w*2,2);}c.globalAlpha=1;};
    const solta=(n,v,y0=cy,tp=null)=>{for(let i=0;i<n;i++){const a=Math.random()*2*PI,s=v*(.35+Math.random()*.9);pt.push({x:cx,y:y0,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.85-.4,g:.035,f:.975,i:0,n:34+Math.random()*34|0,tp:tp||(i%3?T:T2)});}};
    function pinta(ms){
      if(!vivo)return;raf=requestAnimationFrame(pinta);if(ms-ult<(leve()?90:55))return;ult=ms;q++;const [f,n]=g;n.clearRect(0,0,W,H);
      // fundo: degraus de cor com pontilhado, e um túnel de anéis que corre para o centro
      const fx=[K[0],K[0],K[1]];px(f,0,0,W,H,"#07060f");for(let i=7;i>0;i--){const r=R*(.9+i*.62)+((q*.35*E.vel)%(R*.62));disco(f,cx,cy,r,i%2?K[0]:"#07060f",.16+.07*E.aura);}
      if(E.aura>0)for(const [k,a] of [[1.9,.16],[1.5,.2],[1.15,.28]])disco(f,cx,cy,R*k*(1+Math.sin(q*.25)*.03),K[1],a*E.aura);
      // riscos de velocidade vindos de fora
      if(E.hel>.2)for(let i=0;i<26;i++){const a=i/26*2*PI+(i%3)*.11,d=1-((q*.03*E.vel+i*.37)%1),r0=R*(1.2+d*3),l=R*(.12+.3*d);f.globalAlpha=(1-d)*.8*E.hel;for(let u=0;u<l;u+=2)px(f,cx+Math.cos(a)*(r0+u),cy+Math.sin(a)*(r0+u),2,2,i%4?K[2]:"#ffffff");}f.globalAlpha=1;
      // raios girando, na revelação
      if(E.raio>0)for(let i=0;i<14;i++){const a=i/14*2*PI+q*.018,ab=i%2?.07:.11;f.globalAlpha=(i%2?.35:.5)*E.raio;for(let r=R*.5;r<Math.max(W,H);r+=3){const w=r*ab;f.fillStyle=i%2?K[1]:K[2];f.fillRect(Math.round(cx+Math.cos(a)*r-w/2),Math.round(cy+Math.sin(a)*r-w/2),Math.ceil(w)+1,Math.ceil(w)+1);}}f.globalAlpha=1;
      // plataforma de luz
      const py=cy+R*.96;for(let k=3;k>=0;k--){const rx=R*(1.1-k*.2);f.globalAlpha=.3+.15*k;for(let j=-rx*.2;j<=rx*.2;j+=1){const w=Math.sqrt(Math.max(0,1-(j/(rx*.2))**2))*rx;px(f,cx-w,py+j,w*2,1,K[k]);}}f.globalAlpha=1;
      // coluna de luz
      if(E.col>0){const w=R*1.25*E.col;for(let x=-w;x<=w;x+=2){const b=Math.abs(x)/w,k=b<.3?"#ffffff":b<.55?K[3]:b<.8?K[2]:K[1];f.globalAlpha=(1-b*.55)*(.75+.25*Math.sin(q*.9+x));px(f,cx+x,0,2,py+2,k);}f.globalAlpha=1;for(let i=0;i<10;i++){const y=H-((q*9+i*47)%H);px(n,cx+Math.sin(i*9.1)*w*.9,y,2,7,"#ffffff");}}
      // hélice dupla: metade atrás, metade na frente
      if(E.hel>0)for(let s=0;s<2;s++)for(let i=0;i<30;i++){const u=i/30,a=u*4*PI+s*PI+q*.13*E.vel,z=Math.sin(a),x=cx+Math.cos(a)*R*(.98-.25*E.orb)*(.75+.25*Math.sin(u*PI)),y=cy+R*(1-u*2.05),c=z>0?n:f,k=Math.min(1,E.hel*2-u);if(k<=0)continue;c.globalAlpha=k*(z>0?1:.55);const r=z>.3?3:2;px(c,x-r/2,y-r/2,r+1,r+1,s?K2[2]:K[2]);px(c,x-r/2,y-r/2,r-1,r-1,z>0?"#ffffff":K[3]);if(i%5===2)for(let t=1;t<5;t++)px(c,x-Math.cos(a+PI/2)*t*2,y+t,1,1,s?K2[2]:K[2]);}f.globalAlpha=n.globalAlpha=1;
      // esfera de luz
      if(E.orb>0){const r=R*(1.05-.25*E.orb)+Math.sin(q*.9)*2;disco(n,cx,cy,r+6,K[2],.35*E.orb);disco(n,cx,cy,r+2,K[3],.65*E.orb);disco(n,cx,cy,r*.9,"#ffffff",E.orb);}
      // onda de choque
      if(E.onda>=0){for(const [d,k] of [[0,"#ffffff"],[5,K[3]],[10,K[2]]]){const r=E.onda*R*.42-d;if(r>0)for(let i=0;i<120;i++){const a=i/120*2*PI;px(n,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8,2,2,k);}}E.onda++;if(E.onda>22)E.onda=-1;}
      // chuva do tipo
      if(E.chuva&&q%2===0&&pt.length<160)pt.push({x:Math.random()*W,y:T==="Fire"||T==="Ghost"||T==="Poison"?H+4:-4,vx:(Math.random()-.5)*.5,vy:(T==="Fire"||T==="Ghost"||T==="Poison"?-1:1)*(.5+Math.random()*.7),g:0,f:1,i:0,n:H*1.6|0,tp:Math.random()<.7?T:T2,sx:1});
      if(E.aura>0&&E.hel>0&&q%2===0){const a=Math.random()*2*PI,d=R*(1.6+Math.random()*.9),v=22;pt.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:-Math.cos(a)*d/v,vy:-Math.sin(a)*d/v,g:0,f:1,i:0,n:v,tp:Math.random()<.6?T:T2});}
      for(let i=pt.length-1;i>=0;i--){const b=pt[i];b.vy+=b.g;b.vx*=b.f;b.vy*=b.f;b.x+=b.vx+(b.sx?Math.sin(q*.1+b.n)*.4:0);b.y+=b.vy;if(++b.i>b.n||b.y>H+12||b.y<-14){pt.splice(i,1);continue;}des(b.sx&&b.n%2?f:n,b.x,b.y,b.tp,b.sx?.9:cl((b.n-b.i)/12));}
    }
    raf=requestAnimationFrame(pinta);
    let parar=false;const fala=(t,ms=900)=>{tx.textContent=t;return espera(ms);};
    const tecla=e=>{e.stopPropagation();if(/^(b|x|escape|backspace)$/i.test(e.key)&&X.querySelector("[data-para]")){e.preventDefault();parar=true;}else if(/^(z|enter| )$/i.test(e.key)){e.preventDefault();if(!e.repeat)X.querySelector("[data-fim]")?.click();}else if(e.key!=="Tab")e.preventDefault();};addEventListener("keydown",tecla,true);
    const sai=r=>{vivo=false;cancelAnimationFrame(raf);removeEventListener("resize",mede);removeEventListener("keydown",tecla,true);el.classList.add("fora");setTimeout(()=>el.remove(),420);aberta=false;try{foco?.focus?.({preventScroll:true});}catch(e){}return r;};
    const luz=(k="")=>{L.className="ev8-l";void L.offsetWidth;L.className="ev8-l on "+k;};
    await Promise.all([carrega(o.de.img),carrega(o.para.img)]);mede();el.classList.add("on");
    if(o.pode){X.innerHTML=`<button type="button" data-para><kbd>B</kbd>Parar a evolução</button>`;X.firstChild.onclick=()=>{parar=true;};}
    const volta=async(t,r)=>{X.innerHTML="";E.hel=E.aura=E.orb=E.col=0;A.className="a";B.className="b";A.style.transform="";A.hidden=false;nota(330,120);nota(247,220,130);await fala(t,1700);return sai(r);};
    /* 1 · percebe */
    nota(523,90);nota(659,90,110);nota(784,160,220);await fala(`O quê? ${o.de.nome} está evoluindo!`,calmo()?900:1500);if(parar)return volta(`${o.de.nome} parou de evoluir.`,"parou");
    /* 2 · vira luz, e a hélice sobe */
    for(let i=1;i<=8;i++){E.hel=i/8;E.aura=i/8;await espera(calmo()?20:70);if(i===4)A.classList.add("luz");}
    /* 3 · alterna as duas formas, cada vez mais rápido */
    if(!calmo()){let ms=520,lado=0,tom=262;B.classList.add("luz");for(let i=0;i<17;i++){if(parar)return volta(`${o.de.nome} parou de evoluir.`,"parou");lado^=1;A.classList.toggle("some",!!lado);B.classList.toggle("vem",!!lado);E.vel=1+i*.22;nota(tom*(lado?1.5:1),Math.min(120,ms*.7),0,{g:.022});tom*=1.045;if(i>11)el.classList.add("treme");await espera(ms);ms=Math.max(85,ms*.84);}}
    if(parar)return volta(`${o.de.nome} parou de evoluir.`,"parou");
    /* 4 · esfera e coluna: daqui não volta. A ficha muda agora */
    X.innerHTML="";nota(300,1100,0,{t:"sawtooth",ate:1800,g:.02});let pronto=null,erro=false;const ap=Promise.resolve(o.aplica?.()).then(r=>{pronto=r||{};}).catch(e=>{console.error(e);erro=true;});
    for(let i=1;i<=9;i++){E.orb=i/9;E.col=cl((i-3)/6);await espera(60);}A.classList.add("some");B.className="b";B.hidden=true;let t0=Date.now();while(!pronto&&!erro&&Date.now()-t0<20000)await espera(80);await espera(calmo()?100:420);el.classList.remove("treme");
    if(erro||!pronto||pronto.ok===false){luz();A.classList.remove("some");return volta("A luz se apagou antes da hora. Confira a internet e tente de novo.","falhou");}
    /* 5 · clarão e revelação */
    if(pronto.img&&pronto.img!==B.getAttribute("src"))B.src=pronto.img;luz("forte");nota(1046,500,0,{g:.035});nota(1318,500,40,{g:.03});await espera(180);E.orb=0;E.hel=0;E.onda=0;B.hidden=false;B.className="b luz vem novo";solta(calmo()?10:54,3.4);
    for(let i=0;i<7;i++){E.col=1-i/6;E.raio=(i+1)/7;await espera(60);}B.classList.remove("luz");B.classList.add("cor");E.chuva=1;E.vel=.6;E.onda=0;solta(calmo()?0:26,2.2);
    [[523,0],[523,110],[523,220],[659,330],[587,500],[659,620],[784,740]].forEach(([f,a],i)=>{nota(f,i>5?520:100,a,{g:.032});nota(f*.75,i>5?520:100,a,{g:.018,t:"triangle"});});
    tx.innerHTML=`Parabéns! <b>${esc(o.de.nome)}</b> evoluiu para <b>${esc(o.para.nome)}</b>!`;await espera(calmo()?200:1100);
    const D=pronto.stats||[];X.innerHTML=`${D.length?`<dl>${D.map(([n,a,b],i)=>`<div style="--i:${i}" class="${b>a?"mais":b<a?"menos":""}"><dt>${esc(n)}</dt><dd>${b}<small>${b===a?"=":(b>a?"+":"−")+Math.abs(b-a)}</small></dd></div>`).join("")}</dl>`:""}${pronto.ability?`<p class="ev8-ab">Nova Ability: <b>${esc(pronto.ability)}</b></p>`:""}<button type="button" data-fim>Continuar</button>`;
    const bt=X.querySelector("[data-fim]");bt.focus({preventScroll:true});await new Promise(r=>{bt.onclick=r;});window.hhClassicSfx?.select?.();return sai("ok");
  }
  window.hhEvoCena={toca,get aberta(){return aberta;},C};
})();
