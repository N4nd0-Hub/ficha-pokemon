/* Cozinhar com as próprias mãos: cada receita vira uma sequência curta de etapas (cortar, bater, fritar, assar, enfeitar).
   Os ingredientes já saíram da Despensa e o prato já está no fogo quando isto abre: sair no meio não perde nada,
   ele só fica pronto no tempo normal. As estrelas do final encurtam a espera (chalet-v7.js, cookHand). */
(function(){
  "use strict";
  const AT=window.hhCozinhaArte||{},V="20261225a1",TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)];
  const lite=()=>document.documentElement.classList.contains("hh-lite")||document.body.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion:reduce)").matches;
  const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  /* ---------- receitas: etapas em ordem; toda receita termina em enfeitar ---------- */
  const C=(...L)=>["corta",{L}],O=n=>["ovo",{n}],B=(c,o={})=>["bate",{c,...o}],F=(c,o={})=>["fogo",{c,...o}],J=(L,c)=>["joga",{L,c}],D=c=>["despeja",{c}];
  const REC={
    suco:[C("fruta0","fruta1"),B("#9c78e0",{luz:"#d8c4fc"}),D("#9c78e0")],
    limonada:[C("fruta2","fruta2"),J(["mel","leite"],"#ffe88c"),D("#ffd84c")],
    malasada:[O(1),B("#f6dcaa"),["frita",{m:"malasada"}]],
    cookie:[O(1),J(["mel","rod1","rod0"],"#e0ba7c"),["forno",{m:"cookie"}]],
    gateau:[O(2),B("#7c4c36",{luz:"#a87454"}),["forno",{m:"bolo"}],C("fruta1")],
    casquinha:[B("#fff6e4",{luz:"#ffffff"}),["empilha",{k:"sorvete",n:4}]],
    galette:[O(1),B("#f6dcaa"),["frita",{m:"galette"}],["empilha",{k:"galette",n:4}]],
    sable:[O(1),B("#f6dcaa"),["abre",{}],["forno",{m:"sable"}]],
    split:[C("banana"),B("#f8a8c8",{luz:"#ffe0ec"}),["empilha",{k:"bola",n:3}]],
    banquete:[O(2),B("#f6dcaa"),C("fruta0","fruta1","fruta2"),["forno",{m:"bolo"}]],
    d_pao:[J(["farinha","leite","farinha"],"#f6dcaa"),["abre",{}],["forno",{m:"pao"}]],
    d_risoto:[C("fruta1"),J(["arroz","leite","rod1"],"#f8f6ec"),F("#f8f0d8",{g:"#ffffff"})],
    d_mochi:[F("#f8f6ec",{g:"#ffffff"}),B("#f8a8c8",{luz:"#ffe0ec"}),C("fruta0"),["empilha",{k:"mochi",n:3}]],
    d_cha:[C("ervaceleste"),F("#64b4e8",{g:"#b4e4fa"}),D("#64b4e8")],
    d_curry:[C("ervarubra"),J(["arroz","picrubra","oleo","picrubra"],"#d8602c"),F("#d8602c",{g:"#f89c50"})],
    d_ensopado:[C("milho","ervaverde"),J(["rodmilho","picverde","sal","rodmilho"],"#58b858"),F("#58b858",{g:"#a4e890"})],
    d_tempura:[J(["farinha","ervaceleste","oleo"],"#f6dcaa"),B("#fff2d4"),["frita",{m:"tempura"}]],
    d_torta:[O(2),["abre",{}],C("fruta1","fruta0"),["forno",{m:"torta"}]],
    d_moqueca:[C("coco"),J(["lascacoco","oleo","sal","arroz"],"#f8a848"),F("#f8a848",{g:"#ffd884"})],
    d_banquete:[O(2),C("ervarubra","ervaverde"),J(["arroz","tempero","oleo","tempero"],"#eaa850"),F("#eaa850",{g:"#ffdc98"}),["forno",{m:"pao"}]]};
  const ENF=[["enf_hortela","Hortelã"],["enf_cereja","Cereja"],["enf_creme","Creme"],["enf_flor","Flor"],["enf_estrela","Estrela"],["enf_coracao","Coração"],["enf_fruta","Rodela"],["enf_choco","Chocolate"],["enf_granulado","Granulado"],["enf_bandeira","Bandeirinha"]];
  /* pedaço que cada ingrediente vira na tábua */
  const PED={fruta0:"rod0",fruta1:"rod1",fruta2:"rod2",banana:"rodbanana",coco:"lascacoco",milho:"rodmilho",ervaverde:"picverde",ervarubra:"picrubra",ervaceleste:"picceleste"};
  /* ---------- arte ---------- */
  let sheet=null,bg=null,wait=null;
  const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;});
  const load=()=>wait=wait||Promise.all([img("assets/webp/cozinha/cozinha.webp?v="+V),img("assets/webp/cozinha/fundo.webp?v="+V)]).then(([a,b])=>{sheet=a;bg=b;}).catch(e=>{wait=null;throw e;});
  let K=null,cv=null,g=null,VW=300,VH=180,VX=90,VY=78,TY=78;
  const X0=240;
  function A(n,x,y,o={}){const a=AT[n];if(!a||!sheet)return;x=Math.round(x);y=Math.round(y);
    if(o.a||o.sx||o.sy||o.al!=null){g.save();if(o.al!=null)g.globalAlpha*=o.al;g.translate(x,y);if(o.a)g.rotate(o.a);g.scale(o.sx||1,o.sy||1);g.drawImage(sheet,a[0],a[1],a[2],a[3],-a[4],-a[5],a[2],a[3]);g.restore();return;}
    g.drawImage(sheet,a[0],a[1],a[2],a[3],x-a[4],y-a[5],a[2],a[3]);}
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  /* elipse de pixels inteiros */
  function E(cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-Math.floor(ry);y<=ry;y++){const w=rx*Math.sqrt(Math.max(0,1-(y/ry)**2));if(w>.5)g.fillRect(Math.round(cx-w),Math.round(cy+y),Math.round(w*2),1);}}
  const mix=(a,b,k)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),p=h(a),q=h(b);return "#"+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,"0")).join("");};
  /* ---------- sons curtos feitos na hora ---------- */
  let ac=null,sz=null;
  const mute=()=>{try{return localStorage.getItem("hh_classic_sound")==="off";}catch(e){return false;}};
  function noise(d,f,v,q=1,type="bandpass"){if(mute())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),D=b.getChannelData(0);for(let i=0;i<n;i++)D[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),G=ac.createGain();s.buffer=b;l.type=type;l.frequency.value=f;l.Q.value=q;G.gain.value=v;s.connect(l).connect(G).connect(ac.destination);s.start();}catch(e){}}
  function tone(f,d=.12,v=.05,to=f,type="triangle"){if(mute())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const o=ac.createOscillator(),G=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);G.gain.setValueAtTime(v,t);G.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(G).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
  function sizzle(on){try{if(!on||mute()){if(sz){sz.G.gain.linearRampToValueAtTime(0,ac.currentTime+.15);const s=sz.s;setTimeout(()=>{try{s.stop();}catch(e){}},220);sz=null;}return;}if(sz)return;ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),D=b.getChannelData(0);for(let i=0;i<D.length;i++)D[i]=(Math.random()*2-1)*(Math.random()<.04?1:.25);const s=ac.createBufferSource(),l=ac.createBiquadFilter(),G=ac.createGain();s.buffer=b;s.loop=true;l.type="highpass";l.frequency.value=3200;G.gain.value=.035;s.connect(l).connect(G).connect(ac.destination);s.start();sz={s,G};}catch(e){}}
  const chop=()=>{noise(.09,900,.5,.8);tone(170,.07,.08,80);};
  /* ---------- partículas e aviso ---------- */
  function part(x,y,n,o={}){if(!K||lite()&&!o.must)return;for(let i=0;i<n&&K.fx.length<160;i++)K.fx.push({x:x+rnd(-(o.w||4),o.w||4),y:y+rnd(-2,2),vx:rnd(-(o.s||40),o.s||40),vy:rnd(-(o.u||60),-(o.u||60)*.3),g:o.g??190,l:0,life:rnd(.35,o.life||.7),c:Array.isArray(o.c)?pick(o.c):o.c||"#ffffff",z:o.z||2,spr:o.spr});}
  const steam=(x,y,w=20)=>{if(Math.random()<.16)part(x,y,1,{w,s:5,u:26,g:-12,c:["#ffffff","#f2f4fa"],life:1.2});};
  const nota=v=>v>=.88?"Perfeito!":v>=.6?"Muito bom!":v>=.35?"Bom!":"Quase!";
  function pop(v,x=X0,y=TY+46){K.box.querySelectorAll(".cz8-pop").forEach(q=>q.remove());const t=typeof v==="string"?v:nota(v),e=document.createElement("b");e.className="cz8-pop"+(typeof v==="number"?v>=.88?" top":v<.35?" low":"":"");e.textContent=t;const r=K.box.querySelector(".cz8-cv");e.style.left=cl((x-VX)/VW*100,18,82)+"%";e.style.top=cl((y-VY)/VH*100,10,86)+"%";r.append(e);setTimeout(()=>e.remove(),900);
    if(typeof v==="number"){if(v>=.88){part(x,y+6,12,{s:70,u:70,c:["#ffd84c","#fff6b4","#ffffff"],z:2});tone(780,.1,.05,1180);K.joy=1;}else if(v>=.35)tone(560,.09,.045,700);else{tone(200,.14,.05,140,"square");K.shake=lite()?0:.2;}}}
  /* régua com a faixa certa: o alvo (a,b) e o ponteiro p vão de 0 a 1 */
  function gauge(p,a,b,o={}){const w=o.w||124,x=X0-w/2,y=TY+(o.y||12);R(x-2,y-2,w+4,12,"#241822");R(x,y,w,8,"#4c3a44");const G=o.grad;if(G)for(let i=0;i<w;i++)R(x+i,y,1,8,G(i/w));R(x+w*a,y,w*(b-a),8,"#7cc848");R(x+w*a,y,w*(b-a),2,"#c8f08c");const m=(a+b)/2,k=(b-a)*.32;R(x+w*(m-k/2),y,w*k,8,"#ffd84c");R(x+w*(m-k/2),y,w*k,2,"#fff6b4");const q=Math.round(x+w*cl(p));R(q-3,y-5,6,4,"#241822");R(q-2,y-4,4,3,"#ffffff");R(q-1,y-1,2,11,"#241822");R(q,y,1,8,"#ffffff");}
  const bar=(k,c="#ffd84c")=>{const w=124,x=X0-w/2,y=TY+12;R(x-2,y-2,w+4,10,"#241822");R(x,y,w,6,"#4c3a44");R(x,y,w*cl(k),6,c);R(x,y,w*cl(k),2,mix(c,"#ffffff",.5));};
  const hit=(p,a,b)=>{const m=(a+b)/2,h=(b-a)/2,d=Math.abs(p-m);return d<=h*.4?1:d<=h?.9-.35*(d-h*.4)/(h*.6):Math.max(.1,.5-(d-h)*2);};
  /* líquido girando dentro da vasilha */
  function caldo(cx,cy,rx,ry,c,luz,a,sw,lvl=1){E(cx,cy+2,rx,ry,mix(c,"#241822",.28));E(cx,cy+3-lvl*2,rx-1,ry-1,c);g.fillStyle=luz;for(let r=.25;r<.95;r+=.23)for(let i=0;i<26;i++){const t=a+r*5+i*.085,k=1-i/26;if(k*sw<.25)continue;g.fillRect(Math.round(cx+Math.cos(t)*rx*r),Math.round(cy+1+Math.sin(t)*ry*r),2,1);}}
  const FY=172;/* boca da vasilha */
  function vaso(n,dentro,meio,frente){A(n+"_t",X0,FY);dentro?.();meio?.();A(n+"_f",X0,FY);frente?.();}
  function fogao(on=1){A("boca",X0,224);if(on)A("fogo"+(Math.floor(K.t*9)%4),X0,240);}
  const mao=(x,y)=>{const b=Math.sin(K.t*6)*2;R(x-1,y+b,3,8,"#ffffff");R(x-3,y+6+b,7,2,"#ffffff");R(x-1,y+9+b,3,2,"#ffffff");};
  /* ---------- etapas: cada uma devolve {dica, tick, draw, down, move, up, soco} e termina com fim(nota) ---------- */
  const ET={
    /* cortar: a faca vai e volta, toque quando passar em cima de um risco */
    corta(o,fim){let i=0,it,x=0,dir=1,down=0,out=0,sc=[],pile=[];const N=4;
      const nova=()=>{const n=o.L[i],a=AT[n],w=a[2]-8;it={n,a,w,cuts:Array.from({length:N},(_,k)=>({x:-w/2+w*(k+1)/(N+1),done:0})),in:0};x=-w/2-6;dir=1;};nova();
      return {dica:"Toque quando a faca passar em cima de um risco",
        tick(d){it.in=Math.min(1,it.in+d*4);if(down>0)down-=d*5;else if(!out){x+=dir*d*(46+i*7);if(Math.abs(x)>it.w/2+8)dir=-Math.sign(x);}
          if(out){out+=d*1.7;if(out>1.5){for(let k=0;k<5;k++)pile.push([PED[it.n],rnd(-9,9),rnd(-3,3)]);out=0;i++;if(i>=o.L.length)fim(sc.reduce((a,b)=>a+b,0)/sc.length);else nova();}}},
        down(){if(down>0||out||it.in<1)return;const C=it.cuts.filter(c=>!c.done),c=C.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(!c)return;const e=Math.abs(c.x-x),v=e<=2.2?1:e<=5?.75:e<=9?.45:.15;c.done=1;c.x=e<9?x:c.x;down=1;sc.push(v);chop();part(X0+x,214,7,{c:["#ffffff",({fruta0:"#64b4e8",fruta1:"#e4503f",fruta2:"#ffd84c",banana:"#fff6b4",coco:"#ffffff",milho:"#ffd84c",ervaverde:"#4cd088",ervarubra:"#ee4f58",ervaceleste:"#5cb8f4"})[it.n]||"#ffffff"],s:50});pop(v,X0+x,168);if(C.length===1)out=.01;},
        draw(){A("tabua",X0,212);pile.forEach(([n,a,b],k)=>A(n,X0+68+a*.8,214+b-Math.floor(k/5)*3));const{a,cuts}=it,L=cuts.filter(c=>c.done).map(c=>c.x+a[4]).sort((p,q)=>p-q),E_=[0,...L,a[2]],y0=228-a[3]-(1-it.in)**2*60;
          for(let k=0;k<E_.length-1;k++){const u=Math.round(E_[k]),w=Math.round(E_[k+1])-u;if(w<1)continue;const gap=(k-(E_.length-2)/2)*(2.4+out*5),fly=out?Math.sin(cl(out)*Math.PI)*-26:0,X=X0-a[4]+u+gap+(out?cl(out-.2)*78:0);g.save();if(out>1)g.globalAlpha=cl(1.5-out)*2;g.drawImage(sheet,a[0]+u,a[1],w,a[3],Math.round(X),Math.round(y0+fly),w,a[3]);g.restore();}
          if(!out)for(const c of cuts)if(!c.done)for(let y=y0-6;y<232;y+=5){R(X0+c.x-1,y,3,3,"#241822");R(X0+c.x,y,1,3,"#ffffff");}
          if(!out||out<.3){const h=down>0?Math.sin(cl(down)*Math.PI)*16:0;A("faca",X0+x-4,204-a[3]*.55+h+(down>0?16:0));if(down<=0){R(X0+x,206-a[3]*.55+30,1,3,"#ffffff");}}},
        ia(){const c=it.cuts.filter(c=>!c.done).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];return !out&&down<=0&&c&&Math.abs(c.x-x)<1.4;}};},
    /* ovos: bater com a força certa */
    ovo(o,fim){let i=0,t=0,cr=0,v=0,sc=[],y=[],sh=[];const a=.56,b=.8,p=()=>.5-.5*Math.cos(t*(2.7+i*.5));
      return {dica:"Toque na força certa para quebrar o ovo",
        tick(d){if(cr){cr+=d*1.25;if(cr>=1.35){y.push([v>=.6?0:1+(v<.35),rnd(-24,24),rnd(-3,4)]);if(v<.35)sh.push([rnd(-22,22),rnd(-3,3)]);cr=0;i++;t=0;if(i>=o.n)fim(sc.reduce((q,w)=>q+w,0)/o.n);}}else t+=d;},
        down(){if(cr||i>=o.n)return;v=hit(p(),a,b);sc.push(v);cr=.01;noise(.12,2600,.35,.7);pop(v,X0,132);part(X0,152,6,{c:["#ffffff","#84d8ac"],s:36});},
        draw(){vaso("bacia",()=>{E(X0,FY+3,60,16,"#3f86c4");y.forEach(([k,a,b])=>A("gema"+k,X0+a,FY+5+b));sh.forEach(([a,b])=>{R(X0+a,FY+b,4,3,"#ffffff");R(X0+a+1,FY+b+3,4,1,"#dcd4c0");});});
          for(let k=i+1;k<o.n;k++)A("ovo",X0+92+(k-i-1)*18,236);
          if(cr){const k=cl(cr*1.7);A("casca0",X0-3-k*22,136-k*10,{a:-k*.9});A("casca1",X0+3+k*22,150-k*6,{a:k*.9});if(cr<1.3)A("gema"+(v>=.6?0:1),X0,146+cl((cr-.2)/.9)**2*28);}
          else{const q=p(),sx=i<o.n?Math.sin(t*20)*q*1.4:0;A("ovo",X0+sx,164-q*10);gauge(q,a,b);}},
        ia:()=>!cr&&Math.abs(p()-(a+b)/2)<.035&&i<o.n};},
    /* bater: girar o dedo na tigela, nem devagar nem rápido demais */
    bate(o,fim){let a=0,w=0,last=null,pr=0,ok=0,tot=0,T=0;const lo=.42,hi=.78;
      const soma=k=>{w=Math.min(16,w+k);};
      return {dica:"Gire em círculos na tigela, sem parar e sem exagerar",giro:1,
        tick(d){T+=d;w*=Math.exp(-d*1.9);a+=w*d;const s=w/13;if(s>.12){pr+=d*(s<lo?.55:s<=hi?1:.8)/5.2;tot+=d;if(s>=lo&&s<=hi)ok+=d;if(s>hi&&Math.random()<d*14)part(X0+rnd(-50,50),FY-2,1,{c:[o.c,o.luz||"#ffffff"],s:50,u:80});}if(w>2&&Math.floor(a/TAU*2)!==Math.floor((a-w*d)/TAU*2))noise(.1,1500+s*900,.10,1.4);if(pr>=1){const v=cl(.25+ok/Math.max(.1,tot)*.85);pop(v);fim(v);pr=-9;}},
        move(x,y){const n=Math.atan2((y-FY)*2.6,x-X0);if(last!=null){let q=n-last;if(q>Math.PI)q-=TAU;if(q<-Math.PI)q+=TAU;soma(Math.min(1.5,Math.abs(q)*1.35));}last=n;},up(){last=null;},down(x,y){last=Math.atan2((y-FY)*2.6,x-X0);soma(.9);},soco(){soma(2.6);},
        draw(){const k=cl(pr<0?1:pr),c=mix("#fff2d4",o.c,.35+k*.65);vaso("bacia",()=>caldo(X0,FY+2,60,16,c,o.luz||"#ffffff",a,cl(w/9),1),()=>A("fouet",X0+Math.cos(a)*34,FY+8+Math.sin(a)*8,{a:Math.cos(a)*-.22}));gauge(w/13,lo,hi);const W=124;R(X0-W/2,TY+24,W,3,"#241822");R(X0-W/2,TY+24,W*k,3,"#ffffff");if(T<3&&!lite()){const q=T*4;mao(X0+Math.cos(q)*74,FY+Math.sin(q)*26);}},
        ia:()=>w/13<.6};},
    /* jogar na panela no ritmo: o anel fecha em cima do alvo */
    joga(o,fim){const N=o.L.length+1,Q=[...o.L,o.L[0]],P=.95;let t=-.5,i=0,sc=[],fl=[],lv=.25,z=0;
      const at=k=>(k+1)*P;
      const joga=v=>{const n=Q[i];sc.push(v);fl.push({n,k:0,v});i++;pop(v,X0,150);noise(.08,700,.2);if(i>=N)z=.01;};
      return {dica:"Toque quando o anel encostar no alvo",
        tick(d){t+=d;if(z&&(z+=d)>.75){z=0;fim(sc.reduce((a,b)=>a+b,0)/N);}if(i<N&&t>at(i)+.3)joga(.1);for(const f of fl){if(f.k<1&&f.k+d*2>=1){lv=Math.min(1,lv+.75/N);part(X0+rnd(-12,12),FY,8,{c:[o.c,"#ffffff"],s:46,u:80});noise(.16,500,.25,.7,"lowpass");}f.k+=d*2;}steam(X0,FY-6,36);},
        down(){if(i>=N)return;const e=Math.abs(t-at(i));if(t<at(i)-.5)return;joga(e<.07?1:e<.14?.8:e<.24?.5:.2);},
        draw(){fogao();vaso("panela",()=>caldo(X0,FY+2,57,15,mix("#cfe6f4",o.c,lv),mix(o.c,"#ffffff",.45),K.t*1.4,.7,lv),()=>{for(const f of fl)if(f.k<1){const n=AT[f.n];const X=X0+92-92*f.k,Y=196-Math.sin(f.k*Math.PI)*78-24*f.k;A(f.n,X,Y,{a:f.k*(n&&n[2]>24?-2.2:5),sx:1-f.k*.25,sy:1-f.k*.25});}});
          if(i<N){const k=cl((at(i)-t)/P,0,1),r=11+k*26,cy=TY+38;const an=(R_,c)=>{g.fillStyle=c;for(let j=0;j<72;j++){const q=j/72*TAU;g.fillRect(Math.round(X0+Math.cos(q)*R_),Math.round(cy+Math.sin(q)*R_),2,2);}};E(X0,cy,12,12,"#241822");E(X0,cy,10,10,k<.09?"#ffd84c":"#7cc848");an(r+1,"#241822");an(r,"#ffffff");A(Q[i],X0+92,232);for(let j=i+1;j<N;j++)A(Q[j],X0+92+(j-i)*30,238,{sx:.8,sy:.8,al:.85});}},
        ia:()=>i<N&&t>=at(i)-.01};},
    /* fogo: segurar aumenta a chama, soltar abaixa */
    fogo(o,fim){let h=.2,z=.45,on=0,pr=0,ok=0,tot=0,T=0,vz=0,a=0;const W=.12;
      return {dica:"Segure para aumentar o fogo e fique na faixa verde",seg:1,
        tick(d){T+=d;h=cl(h+(on?.52:-.42)*d);vz+=(Math.sin(T*.9)*.34+Math.sin(T*2.1)*.1-(z-.5)*.6)*d*1.4;vz*=Math.exp(-d*1.5);z=cl(z+vz*d*1.7,.2,.8);a+=d*2;if(T<1)return;tot+=d;const dd=Math.abs(h-z);if(dd<W)ok+=d*(dd<W*.6?1:.85);pr+=d/7;if(h>.45)steam(X0,FY-8,40);if(h>z+W&&Math.random()<d*16)part(X0+rnd(-46,46),FY,1,{c:[o.c,"#ffffff"],s:30,u:90});sizzle(h>.5);if(pr>=1){pr=-9;sizzle(0);const v=cl(ok/tot*1.12);pop(v);fim(v);}},
        down(){on=1;},up(){on=0;},
        draw(){A("boca",X0,224);A("fogo"+(Math.floor(K.t*10)%4),X0,240,{sx:.75+h*.3,sy:.45+h*.95});
          vaso("panela",()=>{caldo(X0,FY+2,57,15,o.c,o.g||"#ffffff",a,.8,1);g.fillStyle=o.g||"#ffffff";const N=Math.round(h*16);for(let j=0;j<N;j++){const q=(K.t*(1.2+h)+j*.37)%1,r=1+q*3;const x=X0+Math.sin(j*12.9)*48,y=FY+3+Math.cos(j*7.7)*10;E(x,y,r,r*.6,q>.85?"#ffffff":mix(o.c,"#ffffff",.4));}},()=>A("colher",X0+Math.cos(a)*30,FY+10+Math.sin(a)*7,{a:Math.cos(a)*-.2}));
          gauge(h,z-W,z+W,{grad:k=>mix("#3f86c4","#e4503f",k)});const q=124;R(X0-q/2,TY+24,q,3,"#241822");R(X0-q/2,TY+24,q*cl(pr<0?1:pr),3,"#ffffff");},
        ia:()=>h<z?"seg":"solta",limpa:()=>sizzle(0)};},
    /* abrir a massa até a linha */
    abre(o,fim){let s=.3,x=0,vx=0,last=null,done=0,T=0;const A0=.92,A1=1.06;const mais=k=>{if(done)return;s+=k;if(s>=A1+.12)acaba();};
      const acaba=()=>{if(done)return;done=1;const v=s>=A0&&s<=A1?1:s<A0?cl(.8-(A0-s)*2,.1):cl(.85-(s-A1)*3,.2);pop(v);fim(v);};
      return {dica:"Arraste o rolo de um lado para o outro e solte quando a massa chegar na linha",
        tick(d){T+=d;x+=(vx-x)*Math.min(1,d*14);},
        down(X){last=X;},move(X,Y,seg){if(!seg||done)return;if(last!=null){const q=Math.abs(X-last);if(q){mais(q*.00105);if(Math.random()<.16)noise(.08,420,.12,.8,"lowpass");if(Math.random()<.3)part(X0+rnd(-60,60)*s,214,1,{c:"#ffffff",s:20,u:30});}}last=X;vx=cl(X-X0,-46,46);},up(){last=null;if(s>=A0)acaba();},soco(){vx=vx>0?-40:40;mais(.055);noise(.08,420,.12,.8,"lowpass");clearTimeout(this.tm);if(s>=A0)this.tm=setTimeout(acaba,500);},
        draw(){A("tabua",X0,212);E(X0-50,220,10,3,"#fff6e4");E(X0+58,205,8,2,"#fff6e4");const k=s;if(k<.42)A("bolamassa",X0,226,{sx:.8+k*.7,sy:1.25-k*.7});else A("discomassa",X0,213,{sx:k*.88,sy:k*.95});
          for(let j=0;j<44;j++){const q=j/44*TAU;if(j%2)continue;R(X0+Math.cos(q)*66,213+Math.sin(q)*21,3,2,s>=A0?"#7cc848":"#ffffff");}
          A("rolo",X0+x,206+Math.sin(x*.12)*7);bar(s/A1,s>=A0?(s<=A1?"#7cc848":"#e4503f"):"#ffd84c");if(T<2.5&&s<.4)mao(X0+Math.sin(T*5)*40,232);},
        ia:()=>s<.96?"abre":"solta"};},
    /* fritar: virar quando dourar, duas vezes */
    frita(o,fim){let t=0,lado=0,sc=[],fl=0,sai=0;const a=.56,b=.76;const p=()=>cl(t/3.6);
      return {dica:"Vire quando ficar dourado",
        tick(d){if(sai){sai+=d;if(sai>.8&&sai<9){sai=9;fim((sc[0]+sc[1])/2);}return;}if(fl>0){fl-=d*1.7;if(fl<=0){t=0;if(lado>1){sai=.01;sizzle(0);}else noise(.3,3000,.25);}return;}t+=d*(1+lado*.2);sizzle(1);steam(X0,190,34);if(Math.random()<d*9)part(X0+rnd(-40,40),200,1,{c:["#ffd84c","#fff6b4"],s:26,u:60});if(p()>=1)this.down();},
        down(){if(fl>0||sai)return;const v=hit(p(),a,b);sc.push(v);lado++;fl=1;pop(v,X0,136);noise(.2,2400,.3);},
        draw(){fogao();const k=p(),q=fl>0?1-fl:0,h=Math.sin(q*Math.PI)*62,sy=fl>0?Math.cos(q*TAU):1;A("frig_t",X0,196-(fl>0?Math.sin(q*Math.PI)*-4:0));E(X0,198,58,18,"#eab84c");E(X0,197,56,16,"#f4cc6c");for(let j=0;j<12;j++){const z=(K.t*2+j*.31)%1;E(X0+Math.cos(j*2.1)*(44+z*6),198+Math.sin(j*2.1)*12,1+z*2,1+z,"#fff6b4");}
          const base=fl>0?(q<.5?[k]:[.02]):[lado&&!sai?k:k],cor=sai?.66:base[0],y=214-h;g.save();g.translate(X0,y);g.scale(1,Math.abs(sy)<.12?.12:Math.abs(sy));tom(o.m,cor,0,0);g.restore();gauge(k,a,b,{grad:u=>u<.5?mix("#fff2d4","#eaa850",u*2):mix("#eaa850","#42302e",(u-.5)*2)});},
        ia:()=>fl<=0&&!sai&&Math.abs(p()-(a+b)/2)<.02,limpa:()=>sizzle(0)};},
    /* forno: tirar no ponto */
    forno(o,fim){let t=0,ab=1,sai=0,v=0;const a=.62,b=.8,dur=rnd(4.6,5.8),p=()=>cl((t/dur)**1.25);
      return {dica:"Olhe pela porta e tire quando estiver dourado",
        tick(d){if(ab>0&&!sai){ab-=d*1.6;return;}if(sai){sai+=d;if(sai>1.5&&sai<9){sai=9;fim(v);}if(sai<9)steam(X0,160,36);return;}t+=d;if(p()>=1)this.down();},
        down(){if(sai||ab>0)return;v=hit(p(),a,b);sai=.01;tone(1320,.25,.06,1320);setTimeout(()=>tone(1760,.3,.05,1760),110);pop(v,X0,130);},
        draw(){A(sai?"forno0":"forno",X0,256);const k=p(),q=sai?cl(sai*1.6):0;if(!sai){g.save();g.beginPath();g.rect(X0-67,175-4,134,62);g.clip();tom(o.m,k,X0,223);g.globalAlpha=.16;for(let j=0;j<4;j++)R(X0-60+j*38,171+((K.t*14+j*17)%50),12,2,"#ffe88c");g.restore();}
          else{const y=223+q*12-Math.sin(q*Math.PI)*24;R(X0-46,y-2,92,5,"#241822");R(X0-45,y-1,90,3,"#94a2ba");tom(o.m,k,X0,y);}
          gauge(k,a,b,{grad:u=>u<.6?mix("#fff2d4","#eaa850",u/.6):mix("#eaa850","#42302e",(u-.6)/.4)});},
        ia:()=>ab<=0&&!sai&&Math.abs(p()-(a+b)/2)<.02};},
    /* despejar até a marca */
    despeja(o,fim){let l=0,on=0,v=-1,gl=0,T=0;const m=rnd(.66,.8),w=.05;
      const solta=()=>{on=0;if(l<.12||v>=0)return;v=hit(l,m-w*1.6,m+w*1.6);pop(v,X0,136);gl=.01;};
      return {dica:"Segure para encher e solte na marca",seg:1,
        tick(d){T+=d;if(on&&v<0){l+=d*(.3+l*.18);if(Math.random()<d*12)noise(.06,600+l*900,.12,3);if(l>=1.04){l=1.04;part(X0,160,14,{c:o.c,s:60});solta();}}if(gl){gl+=d;if(gl>.9&&gl<9){gl=9;fim(v);}}},
        down(){if(v<0)on=1;},up:solta,
        draw(){const Y=238,h=70*cl(l);A("copo_t",X0,Y);for(let y=0;y<h;y++){const q=y/74,w=Math.round(33+q*10);R(X0-w/2,Y-5-y,w,1,y>h-3?mix(o.c,"#ffffff",.55):q<.12?mix(o.c,"#241822",.18):o.c);}if(l>.1)for(let j=0;j<6;j++){const z=(K.t*.6+j*.19)%1;if(z*70<h-4)R(X0-12+j*5,Y-6-z*70,2,2,mix(o.c,"#ffffff",.6));}
          const my=Y-5-70*m;for(let x=-24;x<24;x+=6)R(X0+x,my,4,2,"#e4503f");R(X0+24,my-3,6,7,"#241822");R(X0+25,my-2,4,5,"#ffd84c");A("copo_f",X0,Y);
          const tl=on?-.75:-.12;if(on)for(let y=153;y<Y-6-h;y++)R(X0+Math.sin(y*.3+K.t*20)*.8-2,y,4,1,y%7<2?mix(o.c,"#ffffff",.4):o.c);A("bule",X0+(on?54:66),on?152:150,{a:tl,sx:-1});},
        ia:()=>v<0&&l<m-.004?"seg":"solta"};},
    /* empilhar: a peça balança, toque para soltar */
    empilha(o,fim){let pl=[],t=0,cai=null,sc=[],fimt=0;const alt={sorvete:11,galette:9,bola:0,mochi:0}[o.k],tw=o.k==="bola"||o.k==="mochi",alvo=()=>tw?X0+(pl.length-1)*32:X0+(pl.length?pl[pl.length-1].x-X0:0)*.5,topo=()=>(({sorvete:192,galette:226,bola:216,mochi:222})[o.k])-pl.length*alt,x=()=>alvo()+Math.sin(t*(2.2+pl.length*.35))*52;
      const COR=[["#fff6e4","#ccb492","#ffffff"],["#f8a8c8","#dc789c","#ffe0ec"],["#acdc88","#7cb860","#e0f8c4"],["#7c4c36","#5a3428","#a87454"]];
      const peca=(k,X,Y,s=1)=>{const c=COR[k%4];if(o.k==="galette"){E(X,Y+1,32,10,"#241822");E(X,Y,31,9,"#c47c34");E(X,Y-2,31,8,"#eaa850");g.fillStyle="#c47c34";for(let j=-26;j<27;j+=7)g.fillRect(Math.round(X+j),Math.round(Y-4),4,1);return;}const r=o.k==="sorvete"?20-k*3.6:o.k==="bola"?15:15,ry=o.k==="sorvete"?r*.62:12;E(X,Y,r+1,ry+1,"#241822");E(X,Y,r,ry,c[1]);E(X-1,Y-1.5,r-1.5,ry-1.5,c[0]);E(X-r*.35,Y-ry*.45,r*.25,ry*.22,c[2]);};
      return {dica:"Toque para soltar bem em cima",
        tick(d){if(fimt){fimt+=d;if(fimt>.7&&fimt<9){fimt=9;fim(sc.reduce((a,b)=>a+b,0)/o.n);}return;}if(cai){cai.v+=d*520;cai.y+=cai.v*d;if(cai.y>=cai.to){const e=Math.abs(cai.x-cai.a),v=e<3?1:e<7?.8:e<13?.5:.2;sc.push(v);pl.push({x:cai.a+cl(cai.x-cai.a,-14,14)});pop(v,X0,130);noise(.1,340,.3,.8,"lowpass");part(cai.x,cai.to,6,{c:COR[(pl.length-1)%4][0],s:36,u:30});cai=null;t=rnd(0,3);if(pl.length>=o.n)fimt=.01;}}else t+=d;},
        down(){if(cai||fimt)return;cai={x:x(),y:TY+42,v:20,to:topo(),a:alvo()};},
        draw(){if(o.k==="sorvete"){E(X0,240,22,5,"#434860");A("cone",X0,202);}else if(o.k==="bola"){R(X0-56,221,112,5,"#241822");}else{E(X0,o.k==="mochi"?234:236,64,10,"#4a5270");E(X0,o.k==="mochi"?232:234,63,9,"#f2f3f8");E(X0,o.k==="mochi"?232:234,54,7,"#ffffff");}
          pl.forEach((p,k)=>peca(k,p.x,(({sorvete:192,galette:226,bola:216,mochi:222})[o.k])-k*alt));if(o.k==="bola"){for(let y=0;y<18;y++)R(X0-54+y*.9,222+y,108-y*1.8,1,y<3?"#b4e4fa":y>14?"#2c5e98":"#64b4e8");R(X0-14,240,28,5,"#3f86c4");}
          const k=pl.length;if(cai)peca(k,cai.x,cai.y);else if(!fimt){const X=x();R(X,TY,1,30,"#5a3428");peca(k,X,TY+42);for(let y=TY+60;y<topo()-14;y+=7)R(alvo(),y,1,3,"#ffffff");}},
        ia:()=>!cai&&!fimt&&Math.abs(x()-alvo())<1.8};},
    /* enfeitar: livre, sem nota ruim */
    enfeita(o,fim){let P=[],sel=ENF[0][0],cur=null;const tray=K.box.querySelector(".cz8-tray");
      const ui=()=>{tray.innerHTML=ENF.map(([k,n])=>`<button type="button" data-cz="enf" data-v="${k}" class="${k===sel?"on":""}" title="${n}" aria-label="${n}" aria-pressed="${k===sel}">${thumb(k)}</button>`).join("")+`<button type="button" data-cz="undo" class="txt" ${P.length?"":"disabled"}>Tirar</button><button type="button" data-cz="servir" class="txt gold">Servir</button>`;tray.hidden=false;};ui();
      const q=K.ui={enf(v){sel=v;tone(660,.06,.04);ui();},undo(){P.pop();ui();},servir(){K.enf=P;K.ui=null;tray.hidden=true;fim(null);}};
      return {dica:"Escolha um enfeite e toque no prato",livre:1,P,
        tick(){steam(X0,160,30);},move(x,y){cur=[x,y];},down(x,y){if(P.length>=14)return;P.push([sel,cl(x,X0-70,X0+70),cl(y,130,246)]);P.sort((a,b)=>a[2]-b[2]);tone(620+P.length*40,.08,.05,900);part(x,y,6,{c:["#ffffff","#ffd84c"],s:34,u:40});ui();},
        draw(){A("p_"+K.id,X0,238);for(const[n,x,y]of P)A(n,x,y);if(cur&&matchMedia("(hover:hover)").matches)A(sel,cur[0],cur[1],{al:.6});},ia:()=>P.length<3?"poe":"servir",q};}
  };
  /* massa entre cru, dourado e queimado */
  function tom(m,k,x,y){const n="m_"+m;A(n+0,x,y);if(k>.18)A(n+1,x,y,{al:cl((k-.18)/.42)});if(k>.76)A(n+2,x,y,{al:cl((k-.76)/.22)});}
  const TH={};function thumb(n){if(!TH[n]){const a=AT[n],c=document.createElement("canvas");c.width=a[2];c.height=a[3];c.getContext("2d").drawImage(sheet,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);TH[n]=c.toDataURL();}const a=AT[n];return `<img src="${TH[n]}" width="${a[2]*1.5}" height="${a[3]*1.5}" alt="">`;}
  /* ---------- quadro ---------- */
  function size(){if(!cv)return;const box=K.box.querySelector(".cz8-cv").getBoundingClientRect(),r=box.width/Math.max(1,box.height);if(r>=1.25){VH=180;VW=Math.min(460,Math.round(180*r));}else{VW=208;VH=Math.min(460,Math.round(208/r));}VX=Math.round(X0-VW/2);VY=260-VH;if(VH>250)VY=10-Math.round((VH-250)*.5);TY=Math.max(VY,58);cv.width=VW;cv.height=VH;g=cv.getContext("2d");g.imageSmoothingEnabled=false;}
  function poke(){const m=K.mon;if(!m)return;const j=K.joy>0?Math.abs(Math.sin(K.joy*Math.PI*3))*9:Math.abs(Math.sin(K.t*1.6))*1.2,x=VW>260?X0-Math.min(118,VW/2-30):VX+22;g.drawImage(m,Math.round(x-m.width/2),Math.round(176-m.height-j+4));}
  function draw(){
    g.setTransform(1,0,0,1,0,0);const s=K.shake>0?Math.round(Math.sin(K.t*70)*2):0;g.translate(-VX+s,-VY);if(VY<0)for(let y=-1;y*24+24>VY;y--)g.drawImage(bg,0,144,480,24,y%2?24:0,y*24,480,24),y%2&&g.drawImage(bg,432,144,24,24,0,y*24,24,24);g.drawImage(bg,0,0);if(VY+VH>270){R(0,270,480,200,"#6c4028");R(0,270,480,3,"#241822");for(let x=48;x<480;x+=96){R(x,280,88,90,"#241822");R(x+2,282,84,86,"#8f5a36");R(x+2,282,84,3,"#b87c4c");R(x+12,294,64,64,"#784a2a");R(x+40,286,8,5,"#ffd84c");}}poke();
    if(K.fim){const k=K.fim.t,Y=238;E(X0,Y-2,70,9,"#8f5a36");A("p_"+K.id,X0,Y);for(const[n,x,y]of K.enf||[])A(n,x,y);if(k<1.1){const u=cl((k-.35)/.6);A("campanula",X0,Y+2-u*u*150);}if(k>.5&&k<3){g.save();g.globalAlpha=.35*cl(3-k);g.translate(X0,200);g.fillStyle="#ffe88c";for(let j=0;j<10;j++){g.rotate(TAU/10);g.beginPath();g.moveTo(0,0);g.lineTo(-7,-110);g.lineTo(7,-110);g.fill();}g.restore();A("p_"+K.id,X0,Y);for(const[n,x,y]of K.enf||[])A(n,x,y);if(k<1.1)A("campanula",X0,Y+2-cl((k-.35)/.6)**2*150);}}
    else K.et?.draw();
    for(const p of K.fx){g.globalAlpha=cl((p.life-p.l)*3);R(p.x,p.y,p.z,p.z,p.c);}g.globalAlpha=1;
  }
  function tick(d){K.t+=d;if(K.shake>0)K.shake-=d;if(K.joy>0)K.joy-=d*.9;for(const p of K.fx){p.l+=d;p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;}K.fx=K.fx.filter(p=>p.l<p.life);
    if(K.fim){K.fim.t+=d;if(K.fim.t>.7&&!K.fim.b){K.fim.b=1;part(X0,190,40,{s:120,u:130,c:["#ffd84c","#ffffff","#f8a8c8","#64b4e8","#7cc848"],life:1.3,must:1});}return;}
    K.et?.tick(d);}
  function loop(now){if(!K)return;if(!K.pausa){const d=Math.min(.05,(now-K.last)/1000);K.last=now;tick(d);if(K)draw();}K&&(K.raf=requestAnimationFrame(loop));}
  /* ---------- sequência ---------- */
  const NOME={corta:"Cortar",ovo:"Ovos",bate:"Bater",joga:"Misturar",fogo:"Fogo",abre:"Abrir a massa",frita:"Fritar",forno:"Assar",despeja:"Servir",empilha:"Montar",enfeita:"Enfeitar"};
  function go(i){
    K.et?.limpa?.();K.i=i;K.preso=false;const[k,o]=K.steps[i];let ja=false;K.nome=k;
    K.et=ET[k](o,v=>{if(ja||!K)return;ja=true;const me=K;if(v!=null)K.notas.push(v);pips();setTimeout(()=>{if(K!==me)return;if(i+1<K.steps.length)go(i+1);else end();},k==="enfeita"?0:650);});
    pips();const h=K.box.querySelector(".cz8-hint");h.innerHTML=`<b>${NOME[k]}</b><span>${esc(K.et.dica)}</span>`;h.classList.remove("in");void h.offsetWidth;h.classList.add("in");
  }
  function pips(){K.box.querySelector(".cz8-pips").innerHTML=K.steps.map(([k],j)=>{const v=K.notas[j];return `<i class="${j<K.i||v!=null?"ok":j===K.i?"on":""}${v>=.88?" top":""}" title="${NOME[k]}"></i>`;}).join("");}
  const estrelas=v=>v>=.8?3:v>=.5?2:1;
  const best=(id,v)=>{let m={};try{m=JSON.parse(localStorage.getItem("hh-cozinha")||"{}");if(v>(m[id]||0)){m[id]=v;localStorage.setItem("hh-cozinha",JSON.stringify(m));}}catch(e){}return m[id]||0;};
  function end(){
    K.et=null;const m=K.notas.reduce((a,b)=>a+b,0)/Math.max(1,K.notas.length),s=estrelas(m);K.fim={t:0,s,m};K.joy=3;best(K.id,s);noise(.35,1800,.12,.6);
    const me=K;setTimeout(()=>{if(K!==me)return;sfx("level");const h=K.box.querySelector(".cz8-hint");h.classList.remove("in");h.innerHTML=`<div class="cz8-st" role="img" aria-label="${s} de 3 estrelas">${[1,2,3].map(n=>`<i class="${n<=s?"on":""}" style="--d:${n*.18}s">★</i>`).join("")}</div><span>${esc(K.o.frase?.(s)||"")}</span><button type="button" class="gold" data-cz="ok">Pronto</button>`;h.querySelector("button").focus();},900);
    Promise.resolve(K.o.done?.(s,m)).catch(()=>{});
  }
  function close(){if(!K)return;const k=K;k.et?.limpa?.();sizzle(0);cancelAnimationFrame(k.raf);K=null;removeEventListener("resize",size);removeEventListener("keydown",key,true);removeEventListener("keyup",keyup,true);k.box.remove();cv=null;k.o.close?.(!!k.fim);}
  const pt=e=>{const r=cv.getBoundingClientRect();return [VX+(e.clientX-r.left)/r.width*VW,VY+(e.clientY-r.top)/r.height*VH];};
  function key(e){if(!K)return;if(e.key==="Tab")return;e.stopPropagation();if(e.key==="Escape"){e.preventDefault();close();return;}const b=e.target.closest?.(".cz8 button");if(b&&/^(Enter| )$/.test(e.key))return;if(!/^( |Enter|Arrow)/.test(e.key))return;e.preventDefault();if(e.repeat||!K.et||K.et.livre&&!/ |Enter/.test(e.key))return;if(K.et.soco)K.et.soco();else if(K.et.livre)K.et.down(X0+rnd(-30,30),rnd(170,205));else K.et.down(X0,200);}
  function keyup(e){if(K&&/^( |Enter|Arrow)/.test(e.key)&&K.et?.seg)K.et.up?.();}
  /* o ajudante no balcão: quem trabalha na cozinha ou o primeiro do time */
  function mon(id){if(!(id>0))return;const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{if(K)K.mon=window.hhWorld?.crop?.(i,38)||null;};i.src=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;}
  async function open(id,o={}){
    if(K||!REC[id])return false;const box=document.createElement("section");box.className="cz8";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",`Cozinhar: ${o.nome||""}`);
    box.innerHTML=`<header><b>${esc(o.nome||"Cozinha")}</b><span class="cz8-pips"></span><button type="button" data-cz="x" aria-label="Sair">✕</button></header><div class="cz8-cv"><canvas tabindex="0" aria-label="Bancada"></canvas></div><div class="cz8-tray" hidden></div><div class="cz8-hint" aria-live="polite"><span>Separando os ingredientes…</span></div>`;
    (document.fullscreenElement||document.body).append(box);K={id,o,box,steps:[...REC[id],["enfeita",{}]],i:0,notas:[],t:0,fx:[],joy:0,shake:0,enf:[],last:performance.now()};const me=K;
    box.addEventListener("click",e=>{const b=e.target.closest("[data-cz]");if(!b||!K)return;const a=b.dataset.cz;if(a==="x"||a==="ok")close();else K.ui?.[a]?.(b.dataset.v);});for(const t of ["pointerdown","keydown","wheel","touchstart"])box.addEventListener(t,e=>e.stopPropagation(),{passive:true});
    try{await load();}catch(e){if(K===me){K=null;box.remove();o.close?.(false);}window.showToast?.("A cozinha não carregou. O prato segue no fogo.");return false;}if(K!==me)return false;
    cv=box.querySelector("canvas");size();addEventListener("resize",size);addEventListener("keydown",key,true);addEventListener("keyup",keyup,true);mon(o.mon);
    cv.addEventListener("pointerdown",e=>{e.preventDefault();cv.focus({preventScroll:true});cv.setPointerCapture?.(e.pointerId);if(K){K.preso=true;K.et?.down?.(...pt(e));}});cv.addEventListener("pointermove",e=>{if(!K)return;const[x,y]=pt(e);if(K.et?.giro&&!K.preso)return;K.et?.move?.(x,y,K.preso);});for(const t of ["pointerup","pointercancel"])cv.addEventListener(t,()=>{if(K){K.preso=false;K.et?.up?.();}});
    cv.focus({preventScroll:true});go(0);K.last=performance.now();K.raf=requestAnimationFrame(loop);return true;
  }
  window.hhCozinha={open,close,REC,best,get on(){return !!K;},estrelas,arte:load,
    _:{get K(){return K;},tick,draw,ET,AT}};
})();
