/* Quarto vivo: clima, luz, música e o Pokémon que mora no cômodo, e os móveis e tapetes que reagem.
   Quem chama é casa-v8.js. O que cada cômodo escolheu fica em deco (amb, luz, som, pet), junto da arrumação. */
(function(){
  "use strict";
  const T=24,W=()=>window.hhWorld,TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pick=L=>L[Math.floor(Math.random()*L.length)],h=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
  const lite=()=>document.documentElement.classList.contains("hh-lite")||document.body.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion:reduce)").matches;
  const AMB={estrelas:"Céu estrelado",vagalumes:"Vaga-lumes",aurora:"Aurora",petalas:"Pétalas",neve:"Neve",bolhas:"Bolhas",borboletas:"Borboletas",lanternas:"Lanternas",folhas:"Folhas",coracoes:"Corações",confete:"Confete",raios:"Raios de sol"};
  const LUZ={vela:"Luz de vela",tarde:"Fim de tarde",noite:"Noite",mar:"Fundo do mar",mata:"Mata",neon:"Neon",festa:"Festa"};
  const SOM={calma:"Calma",ninar:"Ninar",caixinha:"Caixinha",cafe:"Café",aventura:"Aventura",misterio:"Mistério",chuva:"Chuva",mar:"Ondas",fogo:"Lareira",mata:"Passarinhos"};
  const okA=v=>AMB[v]?v:"",okL=v=>LUZ[v]?v:"",okS=v=>SOM[v]?v:"",okP=p=>p&&Number(p.id)>0&&Number(p.id)<1300?{id:Number(p.id),n:String(p.n||"").slice(0,24)}:null;
  const limpa=d=>{const o={};if(okA(d.amb))o.amb=d.amb;if(okL(d.luz))o.luz=d.luz;if(okS(d.som))o.som=d.som;const p=okP(d.pet);if(p)o.pet=p;return o;};

  /* ---------- clima: cada floco sai de uma conta com o tempo, sem guardar nada ---------- */
  const seg=(t,i,v)=>((t*v+h(i,7))%1+1)%1;
  const CL={
    estrelas(q,X,Y,w,H,t){for(let i=0;i<34;i++){const x=X+h(i,1)*w,y=Y+h(i,2)*H,s=Math.sin(t*(1+h(i,3)*2)+i*2);if(s<-.3)continue;q.g.globalAlpha=.35+.55*cl(s);const c=["#ffffff","#fff6b8","#bfe0ff"][i%3];q.px(x,y,2,2,c);if(s>.75){q.px(x-2,y,6,1,c);q.px(x,y-2,1,6,c);}}const k=(t*.16)%1;if(k<.22){const a=k/.22;for(let j=0;j<9;j++){q.g.globalAlpha=(1-j/9)*.9;q.px(X+w*(.1+a*.8)-j*4,Y+H*(.05+a*.35)-j*2,3,2,"#ffffff");}}},
    vagalumes(q,X,Y,w,H,t){for(let i=0;i<16;i++){const x=X+w*(.5+.47*Math.sin(t*(.13+h(i,1)*.12)+i*2.4)),y=Y+H*(.5+.45*Math.sin(t*(.17+h(i,2)*.13)+i*1.7)),s=.5+.5*Math.sin(t*2.2+i*1.9);q.g.globalAlpha=.22*s;q.px(x-4,y-3,9,7,"#e8ff7c");q.g.globalAlpha=.25+.75*s;q.px(x-1,y-1,3,3,"#f8ffb0");}},
    aurora(q,X,Y,w,H,t){for(let b=0;b<3;b++)for(let x=0;x<w;x+=4){const y=Y+10+b*15+Math.sin(x*.03+t*.6+b*2)*9+Math.sin(x*.011-t*.3)*7,a=.5+.5*Math.sin(x*.02+t*.8+b);q.g.globalAlpha=.10+.17*a;q.px(X+x,y,4,26,["#5cf0b0","#6cc8ff","#c08cff"][b]);q.g.globalAlpha=.22+.25*a;q.px(X+x,y+22,4,3,["#c8ffe4","#d8f0ff","#f0dcff"][b]);}CL.estrelas(q,X,Y,w,40,t);},
    petalas(q,X,Y,w,H,t,L=["#ffc8de","#f898be","#ffeef6"]){for(let i=0;i<20;i++){const k=seg(t,i,.09+h(i,4)*.06),x=X+((h(i,1)*w+k*70+Math.sin(t*1.4+i)*9)%w),y=Y+k*H,f=Math.sin(t*3+i)>0;q.g.globalAlpha=cl((1-k)*5)*cl(k*8);q.px(x,y,f?4:3,f?2:3,L[i%3]);q.px(x+1,y+(f?2:-1),2,1,L[(i+1)%3]);}},
    folhas(q,X,Y,w,H,t){CL.petalas(q,X,Y,w,H,t*.9,["#f2b04a","#d9622e","#c8a03c"]);},
    neve(q,X,Y,w,H,t){for(let i=0;i<38;i++){const k=seg(t,i,.10+h(i,4)*.08),z=i%3?2:3;q.g.globalAlpha=.9*cl((1-k)*6);q.px(X+((h(i,1)*w+Math.sin(t+i)*8+w)%w),Y+k*H,z,z,"#ffffff");}},
    bolhas(q,X,Y,w,H,t){for(let i=0;i<18;i++){const k=seg(t,i,.07+h(i,4)*.07),r=2+(i%4),x=X+h(i,1)*w+Math.sin(t*1.6+i)*5,y=Y+H-k*H;q.g.globalAlpha=.7*cl((1-k)*5)*cl(k*8);q.px(x-r+1,y-r,r*2-2,1,"#dff6ff");q.px(x-r+1,y+r,r*2-2,1,"#8cd4f4");q.px(x-r,y-r+1,1,r*2-1,"#dff6ff");q.px(x+r-1,y-r+1,1,r*2-1,"#8cd4f4");q.px(x-r+2,y-r+2,1,1,"#ffffff");}},
    borboletas(q,X,Y,w,H,t){for(let i=0;i<7;i++){const x=X+w*(.5+.46*Math.sin(t*(.19+i*.023)+i*2.1)),y=Y+H*(.45+.38*Math.sin(t*(.27+i*.031)+i))+Math.sin(t*5+i)*3,o=Math.abs(Math.sin(t*9+i))>.4,c=["#ff9ad0","#6cc8ff","#ffd84c","#b48cff"][i%4];q.g.globalAlpha=1;q.px(x-(o?5:2),y-3,o?4:2,4,c);q.px(x+1,y-3,o?4:2,4,c);q.px(x-(o?4:2),y+1,o?3:2,2,c);q.px(x+1,y+1,o?3:2,2,c);q.px(x-1,y-3,2,6,"#2a2030");}},
    lanternas(q,X,Y,w,H,t){for(let i=0;i<7;i++){const k=seg(t,i,.03+h(i,3)*.015),x=X+w*(.08+.84*((i*.618)%1))+Math.sin(t*.7+i)*6,y=Y+H-k*(H+10);q.g.globalAlpha=.16*cl((1-k)*4)*cl(k*6);q.px(x-10,y-10,20,21,"#ffb84c");q.g.globalAlpha=cl((1-k)*4)*cl(k*6);q.px(x-4,y-6,9,11,"#c8502c");q.px(x-3,y-5,7,9,"#ff9a4c");q.px(x-1,y-3,3,6,"#fff0a8");q.px(x-3,y+5,7,1,"#7c2c20");}},
    coracoes(q,X,Y,w,H,t){for(let i=0;i<12;i++){const k=seg(t,i,.08+h(i,4)*.05),x=X+h(i,1)*w+Math.sin(t*1.5+i)*6,y=Y+H-k*H,c=i%2?"#ff7a9c":"#ffb0cc";q.g.globalAlpha=.9*cl((1-k)*4)*cl(k*7);q.px(x-3,y-2,3,3,c);q.px(x+1,y-2,3,3,c);q.px(x-2,y+1,5,1,c);q.px(x-1,y+2,3,1,c);q.px(x-2,y-1,5,2,c);q.px(x-2,y-1,1,1,"#ffffff");}},
    confete(q,X,Y,w,H,t){for(let i=0;i<34;i++){const k=seg(t,i,.12+h(i,4)*.1),f=Math.sin(t*6+i*2)>0;q.g.globalAlpha=cl((1-k)*5);q.px(X+((h(i,1)*w+Math.sin(t*2+i)*7+w)%w),Y+k*H,f?4:2,f?2:4,["#ff7a8c","#ffd45c","#8ef08c","#54d0ff","#c08cff"][i%5]);}},
    raios(q,X,Y,w,H,t){for(let i=0;i<4;i++){const x=X+w*(.12+i*.22);q.g.globalAlpha=.07+.04*Math.sin(t*.7+i);for(let y=0;y<H;y+=3)q.px(x+y*.42,Y+y,18+y*.12,3,"#fff0a8");}for(let i=0;i<16;i++){const k=seg(t,i,.035);q.g.globalAlpha=.6*Math.sin(k*Math.PI);q.px(X+h(i,1)*w+Math.sin(t*.4+i)*12,Y+(h(i,2)*H+k*30)%H,2,2,"#fff8d0");}}};
  /* ---------- luz ---------- */
  const COR={vela:[255,216,164],tarde:[255,208,188],noite:[108,120,200],mar:[148,208,240],mata:[206,240,190]};
  const cor=(l,t)=>{if(COR[l])return COR[l];if(l==="neon"){const k=.5+.5*Math.sin(t*.5);return [190+50*k,150+24*(1-k),244-16*k];}const a=t*.9;return [200+50*Math.sin(a),190+50*Math.sin(a+2.1),205+48*Math.sin(a+4.2)];};
  let halo=null;
  const glow=()=>{if(halo)return halo;halo=document.createElement("canvas");halo.width=halo.height=64;const g=halo.getContext("2d"),G=g.createRadialGradient(32,32,2,32,32,32);G.addColorStop(0,"rgba(255,214,140,.85)");G.addColorStop(.5,"rgba(255,184,104,.28)");G.addColorStop(1,"rgba(255,170,90,0)");g.fillStyle=G;g.fillRect(0,0,64,64);return halo;};
  function luz(q,l,R,L,t){const g=q.g,[r,G,b]=cor(l,q.L?0:t),cx=q.cam.x,cy=q.cam.y,x=R.x-cx,y=R.y-cy;g.save();g.beginPath();g.rect(x,y,R.w,R.h);g.clip();g.globalCompositeOperation="multiply";g.fillStyle=`rgb(${r|0},${G|0},${b|0})`;g.fillRect(x,y,R.w,R.h);g.globalCompositeOperation="lighter";
    for(const [a,c,z] of L)if(a>R.x-20&&a<R.x+R.w+20&&c>R.y-20&&c<R.y+R.h+20){const s=z*(l==="noite"?1.25:1);g.globalAlpha=(l==="noite"?.8:.42)*(q.L?1:.94+.06*Math.sin(t*7+a));g.drawImage(glow(),a-cx-s,c-cy-s,s*2,s*2);}
    if(l==="mar"&&!q.L){g.globalAlpha=.13;for(let i=0;i<9;i++)for(let j=0;j<R.w;j+=6){const Y=y+i*R.h/9+Math.sin(j*.05+t*1.3+i*1.8)*6+Math.sin(j*.11-t+i)*4;g.fillStyle="#bff4ff";g.fillRect(x+j,Y,6,2);}}
    if(l==="festa"&&!q.L)for(let i=0;i<5;i++){const a=t*.8+i*1.3;g.globalAlpha=.2;g.fillStyle=["#ff5c9c","#5cd0ff","#ffe05c","#7cff9c","#c08cff"][i];const X=x+R.w*(.5+.4*Math.cos(a)),Y=y+R.h*(.55+.33*Math.sin(a*1.4));for(let k=-12;k<=12;k+=3){const w=Math.sqrt(144-k*k)*1.8;g.fillRect(X-w,Y+k,w*2,3);}}
    g.restore();}
  /* ---------- música: melodias feitas na hora, bem baixinhas ---------- */
  let ac=null,mix=null,tocando="",prox=0,passo=0,ruido=null,previa=0;
  const mute=()=>{try{return localStorage.getItem("hh_classic_sound")==="off";}catch(e){return true;}};
  const hz=n=>440*2**((n-69)/12);
  function nota(n,at,d,v,type="triangle"){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.0004,at+d);o.connect(g).connect(mix);o.start(at);o.stop(at+d+.05);}
  /* acordes de cada estilo; a melodia sorteia notas do acorde, com o mesmo sorteio para o mesmo compasso */
  const M={calma:{b:.42,ch:[[60,64,67,71],[57,60,64,67],[65,69,72,76],[67,71,74,77]],w:"sine",v:.05,o:12,d:.5},ninar:{b:.5,ch:[[60,64,67],[65,69,72],[60,64,67],[67,71,74]],w:"sine",v:.05,o:12,d:.55},caixinha:{b:.24,ch:[[72,76,79],[69,72,76],[77,81,84],[79,83,86]],w:"triangle",v:.032,o:12,d:.8},
    cafe:{b:.33,ch:[[62,65,69,72],[67,71,74,77],[60,64,67,71],[57,61,64,67]],w:"triangle",v:.045,o:12,d:.5,baixo:1},aventura:{b:.17,ch:[[60,64,67],[62,65,69],[67,71,74],[60,64,67]],w:"square",v:.014,o:12,d:.75,baixo:1},misterio:{b:.46,ch:[[57,60,64],[56,60,63],[53,57,60],[52,56,59]],w:"sine",v:.05,o:12,d:.45}};
  function agenda(){
    if(!M[tocando]){if(tocando==="mata"&&ac.currentTime>prox){prox=ac.currentTime+.6+Math.random()*2.6;const n=88+Math.floor(Math.random()*8);for(let i=0;i<2+Math.random()*3;i++)nota(n+(i%2?3:0),ac.currentTime+.05+i*.11,.09,.018,"sine");}
      if(tocando==="fogo"&&Math.random()<.7){const o=ac.createBufferSource(),g=ac.createGain();o.buffer=ruido;g.gain.setValueAtTime(.09*Math.random(),ac.currentTime);g.gain.exponentialRampToValueAtTime(.0004,ac.currentTime+.05);o.connect(g).connect(mix);o.start(ac.currentTime,Math.random());o.stop(ac.currentTime+.06);}return;}
    const s=M[tocando];while(prox<ac.currentTime+1.2){const c=s.ch[Math.floor(passo/8)%s.ch.length],i=passo%8,r=h(passo%64,tocando.length);if(i===0)c.forEach((n,k)=>nota(n-12,prox+k*.02,s.b*7,s.v*.42,"sine"));if(s.baixo&&i%4===0)nota(c[0]-24,prox,s.b*2,s.v*(s.w==="square"?2.4:1),"triangle");if(r<s.d||i===0)nota(c[Math.floor(r*37)%c.length]+(r>.3&&r<.4?s.o:0)+(s.w==="square"?0:0)+12*(h(passo%64,9)>.8?1:0),prox,s.b*(s.w==="square"?1.2:3.4),s.v,s.w);prox+=s.b;passo++;}
  }
  let cama=null;
  function toca(k){
    if(k===tocando)return;if(mix){const m=mix;try{m.gain.linearRampToValueAtTime(0,ac.currentTime+.5);}catch(e){}setTimeout(()=>{try{m.disconnect();}catch(e){}},700);mix=null;}try{cama?.stop(ac.currentTime+.6);}catch(e){}cama=null;tocando=k;if(!k)return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();mix=ac.createGain();mix.gain.setValueAtTime(0,ac.currentTime);mix.gain.linearRampToValueAtTime(1,ac.currentTime+1);mix.connect(ac.destination);prox=ac.currentTime+.1;passo=0;
      if(!ruido){ruido=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const D=ruido.getChannelData(0);for(let i=0;i<D.length;i++)D[i]=Math.random()*2-1;}
      if(/^(chuva|mar|fogo|mata)$/.test(k)){const s=cama=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;f.type=k==="chuva"?"highpass":"lowpass";f.frequency.value={chuva:1800,mar:620,fogo:240,mata:380}[k];g.gain.value={chuva:.016,mar:.05,fogo:.06,mata:.012}[k];if(k==="mar"){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=.11;q.gain.value=.035;o.connect(q).connect(g.gain);o.start();s.onended=()=>o.stop();}s.connect(f).connect(g).connect(mix);s.start();}}catch(e){tocando="";}
  }
  setInterval(()=>{let k="";try{const w=W(),c=ctx;if(previa>Date.now())k=tocando;else if(c&&w?.cur?.casa&&window.hhSitio?.on&&!document.hidden&&!mute()&&!window.hhCozinha?.on){const z=c.E?.k||c.here();if(z)k=okS(c.decoOf(z).som);}}catch(e){}if(k!==tocando)toca(k);if(tocando&&mix)try{agenda();}catch(e){}},220);
  /* ---------- quem mora no quarto ---------- */
  const PET=new Map();
  function pet(k,d,t){
    const p=okP(d.pet);if(!p){PET.delete(k);return null;}let s=PET.get(k);const C=ctx.C;
    if(!s||s.id!==p.id){s={id:p.id,n:p.n,at:t+1,fim:0};PET.set(k,s);}s.n=p.n;
    if(s.C!==C){s.C=C;s.L=ctx.spots(k);s.K=new Set(s.L.map(q=>q.join()));if(!s.L.length)return null;if(s.x==null||!s.K.has(s.x+","+s.y)){const q=s.L[Math.floor(h(p.id,k.length)*s.L.length)];s.x=s.ox=q[0];s.y=s.oy=q[1];}const z=ctx.zoneOf(k),b=ctx.layoutOf(k).find(o=>o.t==="petbed");s.cama=b?[z.x+b.x,z.y+b.y+1]:null;}
    if(!s.L?.length)return null;
    const P=W().pos,la=ctx.here()===k,dorme=ctx.night()&&!(t<s.fim);
    if(t>s.at){s.ox=s.x;s.oy=s.y;let to=null;const alvo=dorme?s.cama:la&&Math.hypot(P.x-s.x,P.y-s.y)>2.3&&h(Math.floor(t),p.id)<.7?[P.x,P.y]:null,V=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[s.x+a,s.y+b]).filter(q=>s.K.has(q.join())&&!(P.x===q[0]&&P.y===q[1]));
      if(alvo&&(s.x!==alvo[0]||s.y!==alvo[1])){/* caminho mais curto dentro do quarto */const D=new Map([[s.x+","+s.y,null]]),F=[[s.x,s.y]];let best=[s.x,s.y],bd=1e9;while(F.length){const q=F.shift(),dd=Math.abs(q[0]-alvo[0])+Math.abs(q[1]-alvo[1]);if(dd<bd){bd=dd;best=q;}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[q[0]+a,q[1]+b],i=n.join();if(!D.has(i)&&s.K.has(i)){D.set(i,q);F.push(n);}}}let q=best;while(D.get(q.join())&&D.get(q.join()).join()!==s.x+","+s.y)q=D.get(q.join());if(q.join()!==s.x+","+s.y&&!(P.x===q[0]&&P.y===q[1]))to=q;}
      else if(!dorme&&!alvo&&V.length&&Math.random()<.6)to=pick(V);
      s.z=dorme&&!to;if(to){if(to[0]!==s.x)s.dir=to[0]>s.x?1:-1;s.x=to[0];s.y=to[1];s.at=t+.42;s.t0=t;if(!alvo)s.at+=Math.random()<.5?0:1+Math.random()*2.4;}else{s.at=t+.8+Math.random()*1.6;s.t0=-9;s.ox=s.x;s.oy=s.y;if(la&&!s.z&&!lite())s.dir=P.x>s.x?1:-1;}}
    return s;
  }
  function petDraw(q,s,t){const c=ctx.doll(s.id);if(!c)return;const g=q.g,k=cl((t-(s.t0??-9))/.4),x=(s.ox+(s.x-s.ox)*k)*T+12,y=(s.oy+(s.y-s.oy)*k+1)*T-3,feliz=t<s.fim,j=k<1?Math.sin(k*Math.PI)*6:feliz?Math.abs(Math.sin(t*9))*7:0,br=q.L||s.z?0:Math.sin(t*2.6)>.4?1:0;
    g.globalAlpha=.28;q.px(x-8,y-1,17,3,"#181420");q.px(x-6,y-2,13,5,"#181420");g.globalAlpha=1;g.save();g.translate(Math.round(x-q.cam.x),Math.round(y+2-j-q.cam.y));if(s.dir>0)g.scale(-1,1);const hh=c.height-br-(s.z?4:0);g.drawImage(c,-Math.round(c.width/2),-hh,c.width,hh);g.restore();
    if(s.z&&!q.L)for(let i=0;i<2;i++){const a=(t*.5+i*.5)%1;g.globalAlpha=1-a;const X=x+8+a*7,Y=y-c.height-a*13;q.px(X,Y,5,1,"#ffffff");q.px(X+2,Y+2,1,1,"#ffffff");q.px(X+1,Y+3,1,1,"#ffffff");q.px(X+3,Y+1,1,1,"#ffffff");q.px(X,Y+4,5,1,"#ffffff");g.globalAlpha=1;}
    if(feliz)for(let i=0;i<3;i++){const a=(t*1.1+i*.33)%1,X=x-9+i*8,Y=y-c.height-a*16;g.globalAlpha=1-a;q.px(X-2,Y-1,2,2,"#ff6a8c");q.px(X+1,Y-1,2,2,"#ff6a8c");q.px(X-2,Y+1,5,1,"#ff6a8c");q.px(X-1,Y+2,3,1,"#ff6a8c");g.globalAlpha=1;}}
  const petAt=(x,y)=>{if(!ctx)return null;const k=ctx.here();const s=PET.get(k);return s&&s.x===x&&s.y===y?s:null;};
  function carinho(s){s.fim=ctx.clock()+3;s.at=s.fim;s.z=false;const p=W().pos;s.dir=p.x>s.x?1:-1;try{window.hhClassicSfx?.heal?.();}catch(e){}W().emote("❤️");
    /* uma vez por dia, o carinho conta para a amizade de quem é seu */
    let mais="";try{const d=new Date().toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"}),K="hh-quarto-carinho",m=(state.pokemon||[]).find(q=>Number(q.apiData?.pokemonId||0)===s.id&&(!s.n||q.name===s.n));if(m&&localStorage.getItem(K)!==d){localStorage.setItem(K,d);window.hhLife?.addHappy(m,2);saveState();renderAll();mais=" Felicidade +2.";}}catch(e){}
    W().say(s.n||"",[pick([`${s.n} se encosta em você.`,`${s.n} dá uma voltinha de alegria.`,`${s.n} fecha os olhos e fica ali, quietinho.`,`${s.n} quer mais.`])+mais]);W().redraw();}

  /* ---------- tapetes que reagem ---------- */
  let tecla="";const TX={};
  function som1(n,type="triangle"){if(mute())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const m=mix;mix=mix||ac.destination;nota(n,ac.currentTime+.01,.5,.07,type);mix=m;}catch(e){}}
  function tapetes(q,t){const P=W().pos,g=q.g;let pisou="";for(const p of ctx.C?.flats||[]){const k=p.o.t,X=p.x*T,Y=(p.y-p.F.h+1)*T,w=p.F.w*T,H=p.F.h*T,em=P.x>=p.x&&P.x<p.x+p.F.w&&P.y>p.y-p.F.h&&P.y<=p.y;
      if(k==="pianorug"){const i=em?(P.x-p.x)*2+(P.face==="right"||P.moving&&P.face==="right"?1:0):-1;if(em){const id=X+"|"+P.x+"|"+P.y;pisou=id;if(id!==tecla)som1([60,64,67,72][P.x-p.x],"triangle");g.globalAlpha=.65;q.px(X+3+i*11,Y+3,10,17,["#ff7a8c","#ffd45c","#8ef08c","#54d0ff","#c08cff","#ff9ad0","#ffb45c","#7cf0e0"][i%8]);g.globalAlpha=1;}}
      else if(k==="discorug")for(let i=0;i<9;i++){const a=i%3,b=Math.floor(i/3),lit=(Math.floor(t*2.2)+a*2+b*5)%4===0,me=em&&P.x-p.x===a&&P.y-(p.y-2)===b;if(!lit&&!me||q.L&&!me)continue;g.globalAlpha=me?.75:.4;q.px(X+3+a*23,Y+3+b*23,20,20,"#ffffff");g.globalAlpha=1;}
      else if(q.L)continue;
      else if(k==="galaxyrug")for(let i=0;i<9;i++){const a=t*.35+i*.7,r=.18+.09*i;if(Math.sin(t*3+i*2)<-.2)continue;q.px(X+w/2+Math.cos(a)*r*w*.48,Y+H/2+Math.sin(a)*r*H*.48,2,2,i%3?"#ffffff":"#ffe88c");}
      else if(k==="lakerug"){for(let i=0;i<3;i++){const a=(t*.3+i*.33)%1;g.globalAlpha=.7*(1-a);const c=em?[P.x*T+12,P.y*T+16]:[X+w*(.3+i*.2),Y+H*(.35+.2*(i%2))],r=em?5+a*16:3+a*8;q.px(c[0]-r,c[1]-r*.35,r*2,1,"#ffffff");q.px(c[0]-r,c[1]+r*.35,r*2,1,"#ffffff");q.px(c[0]-r-1,c[1]-r*.3,1,r*.6,"#ffffff");q.px(c[0]+r,c[1]-r*.3,1,r*.6,"#ffffff");}g.globalAlpha=1;}
      else if(k==="lavarug")for(let i=0;i<5;i++){const a=(t*.5+i*.21)%1,x=X+12+h(i,3)*(w-24),y=Y+10+h(i,5)*(H-20);g.globalAlpha=1-a;q.px(x,y-a*9,2+(i%2),2+(i%2),i%2?"#fff6b8":"#ffc23c");g.globalAlpha=1;}}
    tecla=pisou;}
  /* ---------- móveis novos em movimento ---------- */
  function alive(q,p,t,go){const k=p.o.t,X=p.x*T,by=(p.y+1)*T-(p.up||0),g=q.g,m=X+p.F.w*T/2,a=g.globalAlpha,arc=(x,y,c,n,s,r=12)=>{for(let i=0;i<n;i++){let A=s+i*1.7+h(Math.floor(t*11)+i,1)*.7,x0=x,y0=y;for(let j=0;j<5;j++){const x1=x+Math.cos(A)*r*(j+1)/5+(h(Math.floor(t*14)+j,i)-.5)*4,y1=y+Math.sin(A)*r*(j+1)/5+(h(Math.floor(t*14)+j,i+4)-.5)*4;for(let z=0;z<3;z++)q.px(x0+(x1-x0)*z/3,y0+(y1-y0)*z/3,j<2?2:1,1,j<2?"#ffffff":c);x0=x1;y0=y1;}}};
    if(k==="plasma")arc(m,by-22,"#ff9cf4",go?7:3,t*.9,go?12:10);
    else if(k==="portal"){for(let i=0;i<16;i++){const u=(t*(go?.8:.28)+i/16)%1,A=i*2.4+t*1.4+u*3,r=1-u;g.globalAlpha=.3+.7*u;q.px(m+Math.cos(A)*r*14,by-44+Math.sin(A)*r*24,2,2,i%2?"#ffffff":"#a8f6f0");}}
    else if(k==="bubbler"){for(let i=0;i<(go?12:6);i++){const u=(t*.28+i*.17)%1,r=1+i%3;g.globalAlpha=.8*(1-u);q.px(m+Math.sin(t*1.4+i*2)*8*(1+u)-r,by-20-u*54,r*2+1,1,"#ffffff");q.px(m+Math.sin(t*1.4+i*2)*8*(1+u)-r,by-20-u*54+r*2,r*2+1,1,"#a8e4fa");q.px(m+Math.sin(t*1.4+i*2)*8*(1+u)-r,by-20-u*54,1,r*2,"#ffffff");q.px(m+Math.sin(t*1.4+i*2)*8*(1+u)+r,by-20-u*54,1,r*2,"#a8e4fa");}}
    else if(k==="racesim"){const v=t*(go?7:1.6);for(let i=0;i<3;i++){const u=(v+i/3)%1;q.px(X+28-u,by-50+u*9,1+u*2,2,"#fff6b8");}const c=X+28+Math.sin(t*1.3)*7;q.px(c-3,by-43,7,3,"#e0393e");q.px(c-2,by-45,5,2,"#ff8c84");}
    else if(k==="airhockey"){const u=t*(go?5:1.2),x=X+28+Math.sin(u)*15,y=by-28+Math.sin(u*1.7)*7;q.px(x-2,y-1,4,3,"#28242c");}
    else if(k==="puppets"&&go){const d=Math.sin(t*6)*3;q.px(X+18+d,by-44-Math.abs(d),7,9,"#ffd84c");q.px(X+19+d,by-42-Math.abs(d),1,2,"#28242c");q.px(X+23+d,by-42-Math.abs(d),1,2,"#28242c");q.px(X+31-d,by-42-Math.abs(d),7,9,"#8ef08c");q.px(X+32-d,by-40-Math.abs(d),1,2,"#28242c");q.px(X+36-d,by-40-Math.abs(d),1,2,"#28242c");}
    else if(k==="projector"&&p.z){const Y=(p.z.y-1.55)*T,x=cl(X-30,p.z.x*T+4,(p.z.x+p.z.w)*T-88);g.globalAlpha=.16;for(let y=by-38;y>Y+34;y-=3){const u=(by-38-y)/(by-38-Y-34);const l=(m-3)*(1-u)+x*u,r=(m+3)*(1-u)+(x+84)*u;q.px(l,y-3,r-l,3,"#fff6d0");}g.globalAlpha=.94;q.px(x-2,Y-2,88,36,"#22222e");q.px(x,Y,84,32,"#f4ecd4");g.globalAlpha=1;
      const s=Math.floor(t/5)%3;if(s===0){q.px(x,Y+22,84,10,"#c8b898");const u=(t*16)%100-10;q.px(x+cl(u,0,72),Y+14,cl(12,0,84-cl(u,0,72)),8,"#5c5048");for(let i=0;i<4;i++)q.px(x+((i*26-t*22)%104+104)%104*.8,Y+6+i%2*4,7,2,"#dcd0b4");}else if(s===1){for(let r=11;r>2;r-=4){q.px(x+42-r,Y+16-r*.9,r*2,r*1.8,r%3?"#a89878":"#e4d8b8");}q.px(x+41,Y,1,32,"#7c7060");q.px(x,Y+16,84,1,"#7c7060");q.px(x+40,Y+13,4,7,"#3c3430");}else{q.px(x,Y+24,84,8,"#8c8068");const j=Math.abs(Math.sin(t*4))*8;q.px(x+36,Y+14-j,11,11,"#5c5048");q.px(x+39,Y+17-j,2,2,"#f4ecd4");q.px(x+43,Y+17-j,2,2,"#f4ecd4");}g.globalAlpha=.25;q.px(x+(t*47)%84,Y,1,32,"#3c3430");}
    else if(k==="musicbox"){const u=go?t*7:t*1.4,d=Math.sin(u)*4;q.px(m+d-1,by-24,3,2,"#ffffff");if(go)for(let i=0;i<3;i++){const z=(t*.6+i*.33)%1;g.globalAlpha=1-z;q.px(m-10+i*9+Math.sin(t*3+i)*3,by-34-z*20,2,5,"#ffffff");q.px(m-12+i*9+Math.sin(t*3+i)*3,by-30-z*20,3,2,"#ffffff");}}
    else if(k==="chocofonte")for(let i=0;i<7;i++){const u=(t*1.2+i/7)%1;q.px(m+(i%2?1:-1)*(5+(i%3)*3),by-32+u*22,1,3,"#c89070");}
    else if(k==="zengarden"&&go)for(let i=0;i<5;i++)q.px(X+8,by-24+i*3,cl((t*30)%60,0,40),1,"#fff8e0");
    else if(k==="eggnest"||k==="dracoovo"){if(Math.sin(t*(go?14:1.1)+p.x)>(go?0:.93)){g.globalAlpha=.6;q.px(k==="dracoovo"?m-4:X+19,by-(k==="dracoovo"?26:19),2,2,"#ffffff");q.px(m-1,by-(k==="dracoovo"?36:26),1,3,"#ffffff");}if(k==="dracoovo"){g.globalAlpha=.10+.08*Math.sin(t*2);q.px(m-9,by-30,18,22,"#ffb84c");}}
    else if(k==="mordida"){const u=go?Math.abs(Math.sin(t*10)):cl(Math.sin(t*.9+p.x)*6-5);if(u>.3){q.px(m-10,by-46,21,5*u,"#c8343c");q.px(m-10,by-46+5*u-1,21,1,"#8c2030");}}
    else if(k==="sakura")for(let i=0;i<6;i++){const u=(t*.16+i/6)%1;g.globalAlpha=1-u;q.px(m-22+((i*17)%44)+Math.sin(t*1.5+i)*5,by-54+u*52,3,2,i%2?"#ffc8de":"#f898be");}
    else if(k==="cristalarvore"||k==="geode")for(let i=0;i<4;i++){const s=Math.sin(t*2.2+i*1.9+p.x);if(s<.6)continue;const x=m-8+((i*7)%17),y=by-(k==="geode"?10:30)-((i*5)%14);q.px(x-2,y,5,1,"#ffffff");q.px(x,y-2,1,5,"#ffffff");}
    else if(k==="firefly")for(let i=0;i<5;i++){const s=.5+.5*Math.sin(t*2.4+i*1.7);g.globalAlpha=s;q.px(m-1+Math.sin(t*.9+i*2)*6,by-13+Math.cos(t*.7+i*1.4)*7,2,2,"#f8ffa0");}
    else if(k==="nuvem"){for(let i=0;i<5;i++){const u=(t*1.3+i*.2)%1;q.px(m-10+i*5,by-40+u*34,1,3,"#8cc8ff");}if((t*.4+h(p.x,2))%1<.05){g.globalAlpha=.6;q.px(m-13,by-60,26,20,"#ffffff");}}
    else if(k==="startree")for(let i=0;i<3;i++){const s=.5+.5*Math.sin(t*2+i*2);g.globalAlpha=.25*s;const [x,y]=[[-7,-48],[8,-40],[-7,-28]][i];q.px(m+x-6,by+y-4,13,11,"#fff0a8");}
    else if(k==="caldeirao")for(let i=0;i<6;i++){const u=(t*.6+i/6)%1;g.globalAlpha=1-u;q.px(m-7+((i*5)%14),by-28-u*(go?26:12),2+i%2,2+i%2,i%2?"#c8f08c":"#7cc848");}
    else if(k==="blender"&&go){for(let i=0;i<8;i++)q.px(m-5+h(Math.floor(t*20)+i,1)*10,by-24+h(Math.floor(t*20)+i,2)*11,2,2,"#ffffff");}
    else if(k==="toaster"&&go){const u=cl(((t*1)%1.6)*1.4),y=Math.sin(u*Math.PI)*17;q.px(m-7,by-18-y,6,7,"#eaa850");q.px(m+1,by-18-y,6,7,"#eaa850");q.px(m-6,by-17-y,4,5,"#ffdc98");q.px(m+2,by-17-y,4,5,"#ffdc98");}
    else if(k==="pizzaoven")for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;g.globalAlpha=.5*(1-u);q.px(m-3+Math.sin(t+i*2)*4,by-68-u*20,4,4,"#e8e8f0");}
    else if(k==="moonswing")for(let i=0;i<3;i++){if(Math.sin(t*2+i*2.2)<.3)continue;q.px(X+[34,44,30][i],by-[52,34,38][i],2,2,"#fff6b8");}
    else if(k==="janespaco"){const Y=by-42;for(let i=0;i<4;i++)if(Math.sin(t*3+i*2)>0)q.px(X+[7,15,22,40][i],Y+[5,10,4,4][i],1,1,"#ffffff");const u=(t*.22)%1;if(u<.4){q.px(X+5+u*90,Y+5+u*24,5,1,"#ffffff");q.px(X+9+u*90,Y+6+u*24,2,1,"#a8f6f0");}}
    else if(k==="janmar"){const Y=by-42;for(let i=0;i<3;i++){const u=((t*(.09+i*.03)+i*.37)%1),d=i%2?1:-1,x=X+5+(d>0?u:1-u)*34,y=Y+8+i*5+Math.sin(t*2+i);q.px(x,y,4,2,["#ffb04c","#ffe45c","#ff8cb4"][i]);q.px(x+(d>0?-1:4),y-1,1,4,["#ffb04c","#ffe45c","#ff8cb4"][i]);}for(let i=0;i<3;i++){const u=(t*.3+i/3)%1;q.px(X+11+i*11,Y+26-u*22,1,1,"#ffffff");}}
    else if(k==="janvulcao"){const Y=by-42;for(let i=0;i<8;i++){const u=(t*.7+i/8)%1,s=i%2?1:-1;q.px(X+24+s*u*(4+i),Y+9-Math.sin(u*2.6)*9+u*u*12,2,2,u<.4?"#fff6b8":"#ff8a3c");}g.globalAlpha=.5+.3*Math.sin(t*4);q.px(X+20,Y+8,9,2,"#fff6b8");}
    else if(k==="jansakura"){const Y=by-42;for(let i=0;i<6;i++){const u=(t*.2+i/6)%1;q.px(X+5+((i*13+u*26)%37),Y+4+u*22,2,1,i%2?"#ffffff":"#f898be");}}
    else if(k==="jancidade"){const Y=by-42;for(let i=0;i<6;i++)if(h(Math.floor(t*.8)+i,p.x)>.5)q.px(X+[6,15,18,33,36,25][i],Y+[19,14,21,12,20,22][i],2,2,"#fff6b8");const u=(t*.12)%1;q.px(X+4+u*38,Y+5,2,1,Math.sin(t*8)>0?"#ff7a8c":"#ffffff");}
    else if(k==="neonlua"){g.globalAlpha=.12+.08*Math.sin(t*2);q.px(X-2,by-46,28,34,"#ffe88c");}
    g.globalAlpha=a;}

  /* ---------- ganchos de casa-v8.js ---------- */
  let ctx=null;
  const rect=k=>{const z=ctx.zoneOf(k);return {x:z.x*T,y:(z.y-2)*T,w:z.w*T,h:(z.h+2)*T};};
  function ents(L,q,m){const t=q.t;for(const k of ctx.zonesOf(m.id)){const z=ctx.zoneOf(k);if(z.x>q.x1+1||z.x+z.w<q.x0-1||z.y-2>q.y1+1||z.y+z.h<q.y0-1)continue;const d=ctx.decoOf(k)||{},R=rect(k);
      if(d.pet&&!(ctx.E?.k===k&&ctx.E.tab!=="vivo")){const s=pet(k,d,t);if(s)L.push({z:(s.y+1)*T-1,fn(){petDraw(q,s,t);}});}
      if(okA(d.amb)&&!q.L)L.push({z:8e5,fn(){const g=q.g;g.save();g.beginPath();g.rect(R.x-q.cam.x,R.y-q.cam.y,R.w,R.h);g.clip();CL[d.amb](q,R.x,R.y,R.w,R.h,t);g.restore();g.globalAlpha=1;}});
      if(okL(d.luz))L.push({z:7e5,fn(){luz(q,d.luz,R,ctx.C?.L||[],t);}});}}
  window.hhQuarto={AMB,LUZ,SOM,limpa,ligar(c){ctx=c;},ents,tapetes,alive,petAt,carinho,previa(k){if(!okS(k)||mute())return;previa=0;},_:{PET,toca,get tocando(){return tocando;}}};
})();
