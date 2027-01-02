/* ============================================================
   V8 — Acampamento no mapa: a Barraca, a Manta e o Kit do Inventário de Viagem armam um acampamento de verdade, com
   fogueira e o time em volta. Dá para descansar, comer, e fazer testes de noite. Quem desmaia na região acorda nele.
   Os amigos veem e podem usar. Em Frostrine vale o acampamento de lá (frostrine-v8.js). Andamento: world.acamp
   ============================================================ */
(function(){
  "use strict";
  window.hhAcampa=c=>{
    const W=()=>window.hhWorld,AT=window.hhWorldAtlas||{},EQ=window.hhEquip,PER=c.per,{esc,toast,sfx,ui}=c,T=24,HORA=36e5,MIN=6e4,lite=()=>document.documentElement.classList.contains("hh-lite");
    const inv=()=>{const t=c.trainer();return Array.isArray(t.inventory?.items)?t.inventory.items:[];},tem=k=>inv().some(i=>i.key===k&&Number(i.qty)>0),wait=ms=>new Promise(r=>setTimeout(r,ms));
    const meu=()=>{const a=c.wst().acamp;return a&&a.ate>Date.now()?a:null;},amigos={},todos=m=>[meu()&&{...meu(),eu:1},...Object.values(amigos)].filter(q=>q&&q.ate>Date.now()&&q.map===m.id);
    const serve=m=>!!m&&(m.kind==="out"||m.kind==="cave")&&!!m.area&&!m.fundo&&!m.exped&&!m.casa&&m.region!=="chale"&&m.region!=="frostrine",perto=(m,p,n=6)=>todos(m).sort((a,b)=>(b.eu||0)-(a.eu||0)).find(q=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y)<=n);
    const TIPO={tentplus:["Barraca Avançada",100,10],tent:["Barraca Simples",50,5],blanket:["Manta de Sobrevivência",25,0],none:["Fogueira",10,2]};
    function lugar(m,p){
      const ok=(x,y)=>{const l=m.lvl[p.y*m.w+p.x];for(let j=-2;j<2;j++)for(let i=-3;i<2;i++){const a=x+i,b=y+j,k=b*m.w+a;if(a<1||b<1||a>=m.w-1||b>=m.h-1||m.solid[k]||!m.reach[k]||m.stair[k]||m.ledge[k]||m.warps.has(k)||m.acts.has(k)||m.lvl[k]!==l||m.mat[k]===2||m.wet?.[k])return false;if(a===p.x&&b===p.y)return false;}return !(W().people()||[]).some(n=>n.x>=x-3&&n.x<=x+1&&n.y>=y-2&&n.y<=y+1);};
      let b=null;for(let j=-4;j<=4;j++)for(let i=-3;i<=6;i++){const x=p.x+i,y=p.y+j,d=Math.abs(i-1)+Math.abs(j)+(j>0?1:0);if((!b||d<b[2])&&ok(x,y))b=[x,y,d];}return b;
    }
    /* ---------- menu ---------- */
    const pausa=k=>{const a=Number(c.wst().acx?.[k]||0);return Math.max(0,a+HORA-Date.now());},marca=k=>{const w=c.wst();w.acx=w.acx||{};w.acx[k]=Date.now();c.save();};
    const noite=()=>c.cond().tk!=="day";
    /* true = cuidou do pedido; false = quem chamou abre a tela antiga */
    function menu(){
      const m=W()?.cur,p=W()?.pos;if(!serve(m)||!p||W().surfing)return false;if(W().talking||W().moving)return true;W().stop();const a=perto(m,p);if(a){roda(a);return true;}
      const O=[];for(const k of ["tentplus","tent","blanket"])if(tem(k))O.push([k,`Armar: ${TIPO[k][0]}`]);O.push(["none","Só acender uma fogueira"],["come","Comer"],["no","Agora não"]);
      const v=meu();W().say("",[v?"Você já tem um acampamento em outro lugar. Se armar aqui, aquele é desfeito.":tem("campkit")?"Bom lugar para parar. O Kit de Acampamento já está à mão.":"Bom lugar para parar um pouco."],k=>{if(k==="come")come();else if(TIPO[k])arma(k);},O);return true;
    }
    const come=()=>{ui.camp="eat";c.render();};
    async function arma(k){
      const m=W().cur,p=W().pos,l=lugar(m,p);if(!l){W().say("",["Não há espaço plano aqui. Procure um lugar mais aberto."]);return;}
      const r=await PER.testa({p:"sobrevivencia",dif:"facil",por:"Escolher bem o lugar e armar o acampamento"});W().gesto("joelho");sfx("throw");await wait(650);W().stand();
      const w=c.wst();w.acamp={map:m.id,x:l[0],y:l[1],k,bom:r.r==="critico"?2:r.ok?1:0,ate:Date.now()+(r.ok?90:45)*MIN,px:p.x,py:p.y};c.save();conta();luz();for(let i=0;i<22&&!lite();i++)W().at(l[0]*T-20+Math.random()*70-35,l[1]*T+10-Math.random()*16,{vx:Math.random()*50-25,vy:-10-Math.random()*20,g:26,l:0,life:.8,c:i%2?"#e8dcc0":"#ffffff",s:2+i%2});
      sfx("level");toast(r.ok?"Lugar perfeito: o descanso aqui rende mais e o acampamento dura 90 min.":"Acampamento de pé por 45 min.");
    }
    function roda(a){
      const O=[],L=(k,t)=>pausa(k)?null:[k,t],gasta=c.descansoEm();O.push(["dorme",gasta?`Descansar (em ${c.fmtTime(gasta)})`:"Descansar"],["come","Comer"]);
      for(const q of [L("time",PER.rot("Cuidar do time","adestramento")),L("vigia",PER.rot("Ficar de vigia","percepcao")),tem("campkit")?L("cozinha",PER.rot("Cozinhar com o Kit","sobrevivencia")):null,noite()?L("ceu",PER.rot("Escutar a noite","ocultismo")):null])if(q)O.push(q);
      if(a.eu)O.push(["sai","Desmontar"]);O.push(["no","Sair"]);W().say("",[a.eu?`O fogo ainda dura ${c.fmtTime(a.ate-Date.now())}.`:`Acampamento de ${a.nome||"um amigo"}. Tem lugar para mais um.`],v=>faz(v,a),O);
    }
    async function faz(v,a){
      if(v==="come")return come();if(v==="sai"){delete c.wst().acamp;c.save();conta();luz();sfx("page");return;}
      if(v==="dorme"){if(c.descansoEm()){W().say("",[`Você acabou de descansar. Dá para dormir de novo em ${c.fmtTime(c.descansoEm())}.`]);return;}await dorme(a);return;}
      if(v==="time"){marca(v);const r=await PER.testa({p:"adestramento",por:"Uma noite com o time",uso:"acalmar"}),n=r.r==="critico"?8:r.ok?5:1;for(const q of c.team())q.happiness=Math.min(255,Number(q.happiness||0)+n);c.save();W().gesto(r.ok?"risada":"think");W().say("",[r.ok?"Teve briga por lugar perto do fogo, e no fim todo mundo dormiu amontoado.":"O time está cansado e cada um ficou no seu canto.",`+${n} de Felicidade para cada um.`]);return;}
      if(v==="vigia"){marca(v);const r=await PER.testa({p:"percepcao",por:"Ficar de olho no escuro"});if(r.ok){const L=[];for(let i=0;i<(r.r==="critico"?2:1);i++){const l=c.rollLoot("chest");if(l.slug){c.giveItem(l.slug,l.n);L.push({...l,name:c.itemName(l.slug)});}}c.save();W().say("",["Alguém chegou perto da sua mochila. Quando você se levantou, a pessoa largou tudo e correu."],()=>L.length&&c.showGot(L,"Ficou para trás"));}else{const t=c.trainer(),n=Math.min(200,Number(t.money||0));t.money=Number(t.money||0)-n;c.save();W().say("",["Você cochilou sentado.",n?`De manhã, faltavam ₽ ${n} na carteira.`:"Por sorte, não havia nada para levar."]);}return;}
      if(v==="cozinha"){marca(v);const r=await PER.testa({p:"sobrevivencia",por:"Cozinhar com o que tem"});if(!r.ok){W().say("",["Queimou. Nem os Pokémon quiseram."]);return;}const n=r.r==="critico"?3:1,e=inv().find(i=>i.key==="food");if(e)e.qty=Number(e.qty||0)+n;else inv().push({id:"ac"+Date.now().toString(36),key:"food",name:"Comida Comum",icon:"px:it_food",category:"consumables",price:50,usable:true,qty:n,desc:"Para o treinador. Evita desgaste em viagens longas.\nNa Exploração: recupera 30% da Vida (1 refeição por hora)."});c.setHp(c.hpNow()+Math.ceil(c.maxHp()*.1));c.paintHp();for(const q of c.team())q.happiness=Math.min(255,Number(q.happiness||0)+2);c.save();sfx("heal");W().say("",["O cheiro bom tomou conta do lugar.",`+10% da Vida, +2 de Felicidade para o time e ${n} Comida Comum para depois.`]);return;}
      if(v==="ceu"){marca(v);const r=await PER.testa({p:"ocultismo",por:"Alguma coisa responde, lá longe"});if(r.ok){const e=EQ?.I[r.r==="critico"?"eq-talisma":"eq-incenso"];if(e)EQ.da(e.key);c.save();W().say("",["As brasas mudam de cor por um instante. Tem algo novo ao lado da sua bolsa."],()=>e&&c.showGot([{slug:e.sprite,n:1,name:e.name,tier:"r"}],"Você achou"));}else W().say("",["Só o vento. Ou quase só."]);}
    }
    /* a noite passa: escurece, o fogo baixa, amanhece */
    async function dorme(a){
      const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],t=TIPO[a.k]||TIPO.none,n=document.createElement("div");n.className="acp8";n.innerHTML="<canvas width='240' height='150'></canvas>";ui.busy=true;W().gesto("soneca");await wait(lite()?100:500);W().el.append(n);sfx("heal");
      const g=n.firstChild.getContext("2d"),E=Array.from({length:70},(_,i)=>[(i*67+13)%240,(i*41+7)%110,i%5]),t0=performance.now(),D=lite()?700:2900;
      await new Promise(ok=>{const q=()=>{const k=Math.min(1,(performance.now()-t0)/D);g.clearRect(0,0,240,150);const C=["#0a0820","#141038","#241a50","#4a2c62","#8c4a64","#e08c5c"],s=Math.max(0,(k-.66)/.34);for(let y=0;y<150;y+=2){const b=y/150*2.2+s*3.4;g.fillStyle=C[Math.max(0,Math.min(5,Math.floor(b)))];g.fillRect(0,y,240,2);const f=b-Math.floor(b),n=Math.min(5,Math.floor(b)+1);g.fillStyle=C[n];for(let x=0;x<240;x+=2)if((BAY[(y/2&3)*4+(x/2&3)]+.5)/16<f)g.fillRect(x,y,2,2);}
        g.fillStyle="#fff";for(const [x,y,z] of E)if(s<.5&&(z||Math.floor(k*20+x)%3))g.fillRect((x+k*22)%240|0,y,z>3?2:1,z>3?2:1);const X=20+k*200,Y=90-Math.sin(k*Math.PI)*66;for(let j=-8;j<=8;j++){const w=Math.round(Math.sqrt(64-j*j));g.fillStyle=s>.3?"#ffd86a":"#f4f0d8";g.fillRect(X-w|0,Y+j|0,w*2,1);}if(s<=.3){g.fillStyle="#d8d0b0";for(const [i,j,r] of [[-3,-2,2],[2,3,2],[3,-4,1]])g.fillRect(X+i|0,Y+j|0,r,r);}
        const Z=s>.3?"#2c1838":"#0c0818";g.fillStyle=s>.3?"#50284c":"#181030";for(let x=0;x<240;x++){const h=22+Math.sin(x*.031)*9+Math.sin(x*.083+2)*4;g.fillRect(x,150-h|0,1,h+1);}g.fillStyle=Z;for(let i=0;i<26;i++){const x=i*10-4+(i*37%7),h=18+(i*53%17);if(x>92&&x<156)continue;for(let j=0;j<h;j++){const w=Math.max(1,(j%7+1)*.5+j*.17)|0;g.fillRect(x-w,150-12-h+j,w*2,1);}}g.fillRect(0,138,240,12);for(let j=0;j<26;j++)g.fillRect(122-j,112+j,j*2+2,1);g.fillStyle=Math.floor(k*26)%2?"#ffb43c":"#ff8c28";g.fillRect(150,132,4,6);g.fillRect(151,129,2,3);g.fillStyle="#fff0a0";g.fillRect(151,134,2,3);g.fillStyle=s>.3?"#8c4a30":"#5c2c1c";g.fillRect(116,124,12,14);
        k<1?requestAnimationFrame(q):ok();};q();});
      ui.busy=false;n.classList.add("sai");setTimeout(()=>n.remove(),320);W().stand();const pct=Math.min(100,t[1]+(EQ?.passivo("sono")||0)+(a.bom?a.bom*10:0));c.dorme({name:t[0],pct,hp:t[2]});
    }
    /* ---------- no mapa ---------- */
    const cel=(q,x,y)=>x===q.x&&y===q.y||q.k!=="none"&&x>=q.x-3&&x<q.x&&y===q.y-1,em=(m,x,y)=>serve(m)?todos(m).find(q=>cel(q,x,y)):null;
    const use=(m,x,y)=>{const a=em(m,x,y);if(!a)return false;roda(a);return true;},hint=(m,x,y)=>em(m,x,y)?"Acampamento":"",passa=(m,to)=>!em(m,to.x,to.y),pega=(m,x,y)=>em(m,x,y)?[x,y]:null;
    function luz(){const m=W()?.cur;if(!m)return;m.L=(m.L||[]).filter(l=>!l.ac);if(serve(m))for(const q of todos(m)){const l=[q.x*T+12,q.y*T+8,120,"f"];l.ac=1;m.L.push(l);}}
    const FOGO=["...a....|..aa.a..|..abba..|.abbba..|.abccba.|.abccba.|..bccb..","....a...|.a.aa...|..abba..|..abbba.|.abccba.|.abccba.|..bccb..","...a....|..aa..a.|.abba...|.abbba..|..bccba.|.abccba.|..bccb.."],FC={a:"#e0482c",b:"#ff9c2c",c:"#fff0a0"},bic={};
    function ents(E,q,m){
      if(!serve(m))return;for(const a of todos(m)){const X=a.x*T,Y=a.y*T;if(a.x<q.x0-6||a.x>q.x1+6||a.y<q.y0-3||a.y>q.y1+5)continue;
        if(a.k==="tent"||a.k==="tentplus"){const b=AT.frbarraca;if(b)E.push({z:Y+2,fn(){q.spr(b,X-3*T-b[4]-4,Y-b[5]+6);if(a.k==="tentplus"){q.px(X-37,Y-77,2,15,"#3a2c3a");const o=q.L?0:Math.floor(q.t*4)%2;q.px(X-35,Y-77,11,4+o,"#ffd23f");q.px(X-35,Y-73+o,8,2,"#d8901c");}}});}
        else if(a.k==="blanket")E.push({z:Y+2,fn(){q.px(X-66,Y-14,58,18,"#2c1c2c");q.px(X-65,Y-13,56,16,"#a84838");for(let i=0;i<5;i++)q.px(X-60+i*10,Y-13,4,16,"#d8a048");q.px(X-64,Y-12,13,14,"#f0e6d0");q.px(X-64,Y-1,13,3,"#c8b898");}});
        E.push({z:Y+T-3,fn(){const f=FOGO[q.L?0:Math.floor(q.t*9)%3];for(const [i,j,w] of [[1,17,22],[4,14,16]]){q.px(X+i,Y+j,w,4,"#4a2c1c");q.px(X+i,Y+j,w,1,"#7c4c2c");}for(const i of [-1,5,11,17,21])q.px(X+i,Y+20,5,4,i%2?"#8c8c9c":"#6c6c80");f.split("|").forEach((l,j)=>[...l].forEach((z,i)=>{if(FC[z])q.px(X+4+i*2,Y+j*2+1,2,2,FC[z]);}));if(!q.L&&Math.random()<.12)q.parts.push({x:X+12+Math.random()*8-4,y:Y,vx:Math.random()*8-4,vy:-18-Math.random()*14,g:0,l:0,life:1,c:Math.random()<.5?"#ffc23c":"#ff7a28",s:1});}});
        if(a.eu)c.team().slice(0,4).forEach((p,i)=>{const id=c.dexOf(p);if(!id)return;const im=W().mon(id,!!p.shiny);if(!im)return;const [dx,dy,rt]=[[32,2,0],[-26,14,1],[30,-16,0],[-6,26,1]][i],b=bic[p.id]=bic[p.id]||{i,j:window.hhBicho?.jeito?.(id)||null};b.fa=noite()||i===1?"dorme":"";b.f0=b.f0||q.t;E.push({z:Y+dy+T-1,q:{px:X+dx,py:Y+dy},fn(){q.bicho(b,im,X+dx,Y+dy,!!rt,false);}});});}
    }
    const conta=()=>{const a=meu();W()?.tell("ac",a?{m:a.map,x:a.x,y:a.y,q:a.k,a:a.ate,b:a.bom}:{m:""});};
    function peer(p,o){if(!o?.id)return;const a=Number(p.a);if(!p.m||!(a>Date.now())||!TIPO[p.q]){delete amigos[o.id];luz();return;}amigos[o.id]={map:String(p.m),x:p.x|0,y:p.y|0,k:p.q,bom:p.b===2?2:p.b?1:0,ate:Math.min(a,Date.now()+90*MIN),nome:o.name};luz();}
    function onMap(m){luz();if(meu())conta();}
    /* onde acordar depois de desmaiar: o acampamento, se for na mesma região */
    const volta=reg=>{const a=meu();if(!a)return null;const m=W().map(a.map);return m?.region===reg?[a.map,a.px,a.py]:null;};
    return {menu,noMapa:m=>serve(m)?todos(m).map(q=>({i:"acamp",n:q.eu?"Seu acampamento":`Acampamento de ${q.nome||"um amigo"}`,x:q.x,y:q.y})):[],use,hint,passa,pega,ents,peer,onMap,volta,serve,_:{meu,arma,lugar,roda,dorme,todos}};
  };
})();
