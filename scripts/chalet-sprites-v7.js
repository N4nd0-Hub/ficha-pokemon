/* ============================================================
   Sprites dos treinadores (Chalé e Exploração): 32×48, 3 direções.
   A folha assets/chalet/trainers-v2.png sai de scripts/build-trainer-sprites.py:
   linha = personagem; colunas = frente 0-3, lado 4-7, costas 8-11;
   quadros: 0 parado, 1 e 2 passos, 3 piscando. Enquanto ela carrega (ou se
   falhar), vale o desenho por código de 16×24, ampliado.
   API: hhTrainerSprites.list (Chalé) · all (Exploração) · canvas/url(id,dir,quadro)
        · strip(id,dir) = passo completo em 8 quadros · still(t) = quadro de parado
   ============================================================ */
(function(){
  "use strict";
  const W=16,H=24,SW=32,SH=48,OUT="#1b1a24";
  const SK={light:["#ffe0c8","#f0c0a0"],fair:["#f6d2b0","#e2b08a"],tan:["#c98e5e","#a8703f"],deep:["#8a5a3a","#6e4428"]};

  /* cada desenho recebe R(x,y,w,h,cor), P(x,y,cor), a direção (down/up/left), o quadro (0,1,2) e o personagem */
  function base(R,P,d,f,c){
    const S=c.skin[0],s=c.skin[1];
    /* pernas */
    const up1=f===1?1:0,up2=f===2?1:0;
    const leg=(x,lift)=>{for(let y=17;y<21-lift;y++)R(x,y,2,1,y<c.split?c.pants:c.lower);R(x,21-lift,2,1,c.shoes);R(d==="left"?x-1:x,22-lift,3,1,c.shoes);};
    if(d==="left"){leg(f===1?5:6,f===2?1:0);leg(f===1?9:8,f===1?1:0);}
    else{leg(5,up1);leg(9,up2);}
    /* tronco */
    R(5,11,6,6,c.shirt);
    /* braços */
    if(d==="left"){const sw=f===1?-1:f===2?1:0;R(7+sw,11,2,5,c.sleeve);R(7+sw,16,2,1,S);}
    else{const a=f===1?1:0,b=f===2?1:0;R(3,11+a,2,5,c.sleeve);R(3,16+a,2,1,S);R(11,11+b,2,5,c.sleeve);R(11,16+b,2,1,S);}
    /* cabeça */
    if(d==="down"){R(4,3,8,8,S);R(4,10,8,1,s);P(5,7,OUT);P(5,8,c.eye);P(10,7,OUT);P(10,8,c.eye);P(7,9,s);P(8,9,s);}
    else if(d==="up"){R(4,3,8,8,S);}
    else{R(4,3,7,8,S);R(4,10,7,1,s);P(5,7,OUT);P(5,8,c.eye);P(4,9,s);}
  }
  const LIST=[
    {id:"virgil",n:"Virgil",skin:SK.deep,eye:"#3fb8c8",shirt:"#26242c",sleeve:"#26242c",pants:"#e0701e",lower:"#e0701e",split:99,shoes:"#2a2a30",color:"#4a5bd0",
      draw(R,P,d,f){const H="#2a2430",h="#4a4054",hood="#3a3842",hd="#18171c";
        if(d==="down"){R(4,2,8,2,H);P(5,2,h);P(8,2,h);R(4,4,1,2,H);R(11,4,1,2,H);
          /* dreads caindo atrás, aparecendo dos lados */R(2,5,1,5,H);R(13,5,1,5,H);P(2,9,h);P(13,9,h);R(3,4,1,4,h);R(12,4,1,4,h);
          /* capuz em volta do pescoço */R(3,10,10,2,hood);R(5,10,6,1,hd);R(6,12,1,2,"#c8c8d4");R(9,12,1,2,"#c8c8d4");
          R(5,15,6,1,hd);}
        else if(d==="up"){R(4,2,8,4,H);P(5,2,h);P(9,3,h);for(const x of [4,6,8,10]){R(x,6,1,6,x%4?h:H);R(x+1,6,1,5,H);}R(3,10,10,2,hood);R(4,12,8,3,hood);R(5,15,6,1,hd);}
        else{R(4,2,7,2,H);P(6,2,h);R(9,4,3,2,H);for(const [x,l] of [[9,7],[10,8],[11,6],[12,5]])R(x,5,1,l,x%2?h:H);R(4,10,7,2,hood);R(8,11,3,3,hood);R(5,15,6,1,hd);}}},
    {id:"faye",n:"Faye",skin:SK.light,eye:"#e0447a",shirt:"#f0f0f6",sleeve:"#d9c29a",pants:"#8a8f9c",lower:"#ffe0c8",split:19,shoes:"#3a3346",color:"#a070e0",
      draw(R,P,d,f){const H="#ecd8f2",h="#d6b6e6",pk="#e58ad0",band="#2d3b7a";
        if(d==="down"){R(3,2,10,3,H);R(4,5,8,1,H);P(7,5,"#ffe0c8");R(3,4,2,12,H);R(11,4,2,12,H);R(3,13,2,3,pk);R(11,12,2,4,pk);R(3,2,10,1,band);P(5,2,"#fff");
          /* sobretudo aberto e gola alta */R(6,10,4,1,"#f0f0f6");R(5,11,1,7,"#d9c29a");R(10,11,1,7,"#d9c29a");R(5,17,6,2,"#8a8f9c");
          /* bolsa */P(6,12,band);P(7,13,band);P(8,14,band);P(9,15,band);R(10,15,2,2,"#3a3346");}
        else if(d==="up"){R(3,1,10,16,H);R(4,13,8,4,h);R(3,14,10,3,pk);R(3,3,10,1,band);R(5,17,6,2,"#d9c29a");}
        else{R(4,2,8,3,H);R(7,4,5,12,H);R(8,12,4,4,pk);R(4,5,3,1,H);R(4,2,8,1,band);R(5,11,2,6,"#d9c29a");R(5,17,6,2,"#8a8f9c");}}},
    {id:"juniper",n:"Juniper",skin:SK.fair,eye:"#e0344a",shirt:"#2a2a32",sleeve:"#f6d2b0",pants:"#c23a62",lower:"#2a2a32",split:19,shoes:"#2a2a32",color:"#4fa65a",
      draw(R,P,d,f){const H="#a8e04a",h="#7ab52e";
        if(d==="down"){R(3,2,10,2,H);R(4,4,8,3,H);P(5,6,h);P(8,6,h);R(3,4,2,12,H);R(11,4,2,12,H);R(3,14,2,2,h);R(11,14,2,2,h);
          R(5,15,6,1,"#f6d2b0");R(7,12,2,2,"#b8bcc8");P(7,13,"#2a2a32");}
        else if(d==="up"){R(3,2,10,14,H);R(3,14,10,2,h);R(5,15,6,1,"#f6d2b0");}
        else{R(4,2,8,2,H);R(3,4,3,3,H);R(7,4,5,12,H);R(9,13,3,3,h);R(5,15,6,1,"#f6d2b0");}
        /* cinto, corrente, munhequeiras, cadarços */R(5,16,6,1,"#1b1a24");if(d!=="up"){P(7,16,"#e8e8f0");P(10,17,"#b8bcc8");P(11,18,"#b8bcc8");}
        if(d!=="left"){R(3,15,2,1,"#1b1a24");R(11,15+(f===2?1:0),2,1,"#1b1a24");}
        for(const x of [5,9])for(const y of [19,20])P(d==="left"?x+(f===1&&x===5?0:f===1?0:0):x,y,"#d8d8e0");}},
    {id:"owen",n:"Owen",skin:SK.tan,eye:"#5a7a5a",shirt:"#a83a3a",sleeve:"#a83a3a",pants:"#3a4048",lower:"#3a4048",split:99,shoes:"#b8903a",color:"#e08a12",
      draw(R,P,d,f){const cap="#b8333a",br="#c9a03a",Hh="#22222c",sc="#5a78a8";
        if(d==="down"){R(3,4,2,4,Hh);R(11,4,2,4,Hh);P(2,6,Hh);P(13,6,Hh);P(2,8,Hh);P(13,8,Hh);R(4,4,8,1,Hh);
          R(4,1,8,3,cap);R(3,4,10,1,br);P(7,2,br);P(8,2,br);
          R(3,10,10,2,sc);P(6,12,"#8fd0d8");P(7,13,"#8fd0d8");P(8,14,"#8fd0d8");P(9,15,"#8fd0d8");P(8,15,"#a83a3a");}
        else if(d==="up"){R(3,3,10,7,Hh);P(2,7,Hh);P(13,7,Hh);R(4,1,8,3,cap);R(3,10,10,2,sc);R(5,12,6,5,sc);R(6,16,4,1,"#4a68a0");}
        else{R(7,4,5,5,Hh);P(12,6,Hh);P(12,8,Hh);R(4,1,8,3,cap);R(1,4,6,1,br);R(4,10,8,2,sc);R(8,12,3,4,sc);}
        if(d!=="left"){R(3,15,2,1,"#a83a3a");R(11,15+(f===2?1:0),2,1,"#a83a3a");}
        /* tiras das botas */for(const x of d==="left"?[]:[5,9])P(x,20,"#3a2a1e");}},
    {id:"adson",n:"Adson",skin:SK.fair,eye:"#4aa0ff",shirt:"#1e1e26",sleeve:"#d8dce6",pants:"#1e1e26",lower:"#1e1e26",split:99,shoes:"#1e1e26",color:"#e0393e",
      draw(R,P,d,f){const H="#f0e0a8",h="#c9b070",band="#1e1e26",coat="#d8dce6",cs="#a8adbb",pu="#8a4ae0";
        if(d==="down"){R(3,1,10,3,H);P(2,1,H);P(13,2,H);P(4,0,H);P(7,0,H);P(11,0,H);P(5,1,h);P(9,1,h);R(3,4,2,2,H);R(11,4,2,2,H);
          R(3,5,10,2,band);R(4,9,8,2,band);
          R(4,11,1,7,coat);R(11,11,1,7,coat);P(5,11,pu);P(10,11,pu);R(4,17,8,1,coat);}
        else if(d==="up"){R(3,1,10,5,H);P(2,1,H);P(13,2,H);P(4,0,H);P(7,0,H);P(11,0,H);R(3,5,10,2,band);R(4,7,8,3,h);R(4,9,8,2,band);R(4,11,8,7,coat);R(4,16,8,1,cs);}
        else{R(4,1,8,3,H);P(3,0,H);P(6,0,H);P(10,1,H);P(12,2,H);R(8,4,4,4,H);R(4,5,8,2,band);R(4,9,7,2,band);R(5,11,6,7,coat);R(5,11,1,7,pu);}
        /* sapato roxo */if(d!=="up"){P(5,22-(f===1?1:0),pu);P(9,22-(f===2?1:0),pu);}}},
    {id:"kiichi",n:"Kiichi",skin:SK.light,eye:"#1e2a5a",shirt:"#f0f0f6",sleeve:"#1f6e7a",pants:"#2a5a6a",lower:"#2a5a6a",split:99,shoes:"#2a2a3a",color:"#1f97a8",
      draw(R,P,d,f){const pk="#ec8a8a",bl="#6ab4d8",Hh="#e0703a",jk="#1f6e7a";
        const hat=(x0,w)=>{for(let y=1;y<6;y++)R(x0,y,w,1,y%2?pk:bl);};
        if(d==="down"){hat(3,10);R(3,0,2,1,pk);R(11,0,2,1,pk);R(4,6,8,1,Hh);P(4,7,Hh);P(11,7,Hh);
          R(5,7,2,2,"#1e2a5a");R(9,7,2,2,"#1e2a5a");P(5,7,"#fff");P(9,7,"#fff");
          R(2,8,2,8,Hh);R(12,8,2,8,Hh);P(2,11,pk);P(12,11,pk);P(2,14,bl);P(12,14,bl);
          R(5,11,1,6,jk);R(10,11,1,6,jk);R(5,16,6,1,"#8a4a2a");}
        else if(d==="up"){hat(3,10);R(3,0,2,1,pk);R(11,0,2,1,pk);R(4,6,8,5,Hh);R(2,8,2,8,Hh);R(12,8,2,8,Hh);R(5,11,6,6,jk);}
        else{hat(3,9);R(3,0,2,1,pk);R(10,0,2,1,pk);R(7,6,5,4,Hh);R(4,6,3,1,Hh);R(10,9,2,7,Hh);P(10,12,pk);
          R(4,7,2,2,"#1e2a5a");P(4,7,"#fff");R(5,11,2,6,jk);R(5,16,6,1,"#8a4a2a");}}},
    {id:"ken",n:"Ken",color:"#c02836"}
  ];
  /* só na Exploração, para quem não é um dos personagens da mesa */
  const EXTRA=[{id:"ranger",n:"Explorador",color:"#4f9a6a"},{id:"scout",n:"Exploradora",color:"#3fb8b8"}];
  /* só o Mestre pode escolher */
  const GMS=[{id:"lyra",n:"Lyra",color:"#4f8df0",gm:1},{id:"kleon",n:"Kleon",color:"#7ccc3c",gm:1},{id:"adrien",n:"Adrien",color:"#5a90c8",gm:1},{id:"haruto",n:"Haruto",color:"#f79a4e",gm:1},{id:"sylvana",n:"Sylvana",color:"#2eae78",gm:1},{id:"sunny",n:"Sunny",color:"#3cbcd0",gm:1},{id:"sebastian",n:"Sebastian",color:"#6c84a4",gm:1}];
  /* roupas: mesma pessoa, outra linha da folha (id "faye:natal"). Ficam em `all`, marcadas com outfit, para valer em qualquer tela */
  const OUTFITS=["frio","natal","banho"],DRESSED=["virgil","faye","juniper","owen","adson","kiichi","lyra","kleon","adrien","haruto","ken"];
  const ALL=[...LIST,...EXTRA,...GMS];for(const b of DRESSED){const c=ALL.find(q=>q.id===b);for(const k of OUTFITS)ALL.push({...c,id:`${b}:${k}`,outfit:k,base:b});}
  const ORDER=["virgil","faye","juniper","owen","adson","kiichi","ranger","scout","lyra","kleon","adrien",...DRESSED.filter(b=>b!=="haruto"&&b!=="ken").flatMap(b=>["frio","natal"].map(k=>`${b}:${k}`)),"haruto","haruto:frio","haruto:natal",...DRESSED.filter(b=>b!=="ken").map(b=>`${b}:banho`),"sylvana","sunny","sebastian","ken","ken:frio","ken:natal","ken:banho"],COL={down:0,left:4,right:4,up:8};
  const sheet=new Image(),poses=new Image(),runs=new Image(),rests=new Image(),flows=new Image();let sheetOk=false,posesOk=false,runsOk=false,restsOk=false,flowOk=false;
  const POSE={run1:4,run2:5,up:6,rod:7,ride:8,swim1:9,swim2:10,sleep:11,wave1:12,wave2:13,run:14,   // run: 14 a 21, ciclo de 8 quadros
    floor:22,cross:23,hug:24,chair:25,clap1:26,clap2:27,cry:28,armsx:29,point:30,think:31,
    walk:32,idle:40,swim:44,wave:50,clap:54,weep:58,blink:60,av:100,em:200,co:300};   // sentar e gestos: trainer-rest.png
  function loadPoses(){if(poses.src)return;poses.onload=()=>{posesOk=true;for(const [key,c] of cache){const [id,dir,fr]=key.split("|");if(fr>=4&&fr<14)paintSheet(c,id,dir,Number(fr));}};poses.src="assets/webp/chalet/trainer-poses.webp?v=20270101z1";
    grande("virgil","down",POSE.co);grande("virgil","down",POSE.av);runs.onload=()=>{runsOk=true;for(const [key,c] of cache){const [id,dir,fr]=key.split("|");if(fr>=14&&fr<22)paintSheet(c,id,dir,Number(fr));}};runs.src="assets/webp/chalet/trainer-run.webp?v=20270101z1";
    rests.onload=()=>{restsOk=true;for(const [key,c] of cache){const [id,dir,fr]=key.split("|");if(fr>=22)paintSheet(c,id,dir,Number(fr));}};rests.src="assets/webp/chalet/trainer-rest.webp?v=20270101z1";
    flows.onload=()=>{flowOk=true;for(const key of [...cache.keys()])if(Number(key.split("|")[2])>=32)cache.delete(key);urls.clear();strips.clear();};flows.src="assets/webp/chalet/trainer-flow.webp?v=20270101z1";}
  /* enquanto a folha nova não chega, cada quadro dela cai no mais parecido das antigas */
  const OLD=f=>f<40?[1,1,0,0,2,2,0,0][f-32]:f<44?0:f<50?9+((f-44)/3|0):f<54?12+((f-50)/2|0):f<58?26+((f-54)%2):f<60?28:3;
  /* parado: respira devagar e pisca de vez em quando. t em segundos */
  function still(t){if(!flowOk)return t%3.6<.12?3:0;const c=t/2.4,p=c%1*2.4;return Math.floor(c)%2&&p<.13?60:40+[0,0,0,1,2,2,2,3][Math.floor(c%1*8)];}
  function paintSheet(c,id,dir,frame){
    const row=ORDER.indexOf(id);if(row<0||!sheetOk)return false;
    const g=c.getContext("2d");g.clearRect(0,0,SW,SH);g.imageSmoothingEnabled=false;
    // quadros 4 em diante são as poses do mundo (correr, erguer, pescar, montar, nadar, dormir, acenar)
    if(frame>=32&&!flowOk)frame=OLD(frame);const flow=frame>=32;if(!flow&&frame>=22&&!restsOk)frame=frame<=25?8:0;const rest=!flow&&frame>=22;
    if(!flow&&!rest&&frame>=14&&!runsOk)frame=4+(Math.floor((frame-14)/4)&1);const run=!flow&&!rest&&frame>=14,pose=!flow&&!run&&!rest&&frame>=4&&posesOk;if(!flow&&!run&&!rest&&frame>=4&&!pose)frame=0;g.save();
    if(dir==="right"){g.translate(SW,0);g.scale(-1,1);}
    if(flow)g.drawImage(flows,(({down:0,left:29,right:29,up:58})[dir]+Math.min(28,frame-32))*SW,row*SH,SW,SH,0,0,SW,SH);else if(rest)g.drawImage(rests,(({down:0,left:10,right:10,up:20})[dir]+Math.min(9,frame-22))*SW,row*SH,SW,SH,0,0,SW,SH);else if(run)g.drawImage(runs,(({down:0,left:8,right:8,up:16})[dir]+Math.min(7,frame-14))*SW,row*SH,SW,SH,0,0,SW,SH);else if(pose)g.drawImage(poses,(({down:0,left:10,right:10,up:20})[dir]+Math.min(9,frame-4))*SW,row*SH,SW,SH,0,0,SW,SH);else g.drawImage(sheet,((COL[dir]??0)+Math.max(0,Math.min(3,frame|0)))*SW,row*SH,SW,SH,0,0,SW,SH);g.restore();return true;
  }
  sheet.onload=()=>{sheetOk=true;
    for(const [key,c] of cache){const [id,dir,fr]=key.split("|");paintSheet(c,id,dir,Number(fr));}
    urls.clear();strips.clear();try{dispatchEvent(new CustomEvent("hh:trainer-sprites"));}catch(e){}};
  sheet.src="assets/webp/chalet/trainers-v2.webp?v=20270101z1";
  /* de rodas: quadros de 48 × 60 (0 a 7 bicicleta, 8 a 15 patins). null enquanto a folha não chega */
  const whl=new Image(),wCache=new Map();
  function wheels(id,dir="down",f=0){if(!whl.src)whl.src="assets/webp/chalet/trainer-wheels.webp?v=20270101z1";if(!whl.complete||!whl.naturalWidth)return null;const row=ORDER.indexOf(id);if(row<0)return null;
    const key=`${id}|${dir}|${f}`;let c=wCache.get(key);if(c)return c;c=document.createElement("canvas");c.width=48;c.height=60;const g=c.getContext("2d");if(dir==="right"){g.translate(48,0);g.scale(-1,1);}g.drawImage(whl,(({down:0,left:16,right:16,up:32})[dir]+f)*48,row*60,48,60,0,0,48,60);wCache.set(key,c);return c;}
  /* usando ferramenta: corpo e ferramenta juntos, 8 quadros de 72 × 76 (corpo em 20,24), um arquivo por personagem.
     t = ms de cada quadro; hit = quando o golpe acerta (ms). Desenho: scripts/build-trainer-tools.py */
  const FERR={mao:{l:0,hit:210,t:[40,50,60,60,60,60,60,50]},enxada:{l:1,hit:205,t:[40,50,50,40,25,70,80,60]},regador:{l:2,hit:190,t:[45,50,55,85,85,85,70,45]},sementes:{l:3,hit:255,t:[45,50,60,50,50,60,60,50]},pa:{l:4,hit:150,t:[40,50,60,60,60,50,60,60]},
    martelo:{l:5,hit:220,t:[30,50,50,40,50,60,60,50]},machado:{l:6,hit:205,t:[40,50,50,40,25,75,70,60]},picareta:{l:7,hit:205,t:[40,50,50,40,25,75,70,60]},foice:{l:8,hit:175,t:[40,45,45,40,40,60,70,50]}};
  for(const k in FERR)FERR[k].dur=FERR[k].t.reduce((a,b)=>a+b,0);
  const FV="20270101z1",fIm=new Map();
  /* folha do personagem: null enquanto não chega (vale o gesto antigo) */
  function ferr(id){let i=fIm.get(id);if(!i){if(!ORDER.includes(id))return null;i=new Image();i.onerror=()=>setTimeout(()=>fIm.delete(id),2e4);i.src=`assets/webp/chalet/ferramentas/${id.replace(":","-")}.webp?v=${FV}`;fIm.set(id,i);}return i.complete&&i.naturalWidth?i:null;}
  /* desenha em g com o corpo (32 × 48) em x,y. ms desde o começo do golpe. false = não deu ou já acabou */
  function usa(g,id,k,dir,ms,x,y){
    const F=FERR[k],im=F&&ms<F.dur&&ferr(id);if(!im)return false;let f=0;for(let s=F.t[0];f<7&&ms>=s;)s+=F.t[++f];
    const sx=(({down:0,left:8,right:8,up:16})[dir]+f)*72;g.save();g.imageSmoothingEnabled=false;if(dir==="right"){g.translate(x+16,0);g.scale(-1,1);x=-16;}g.drawImage(im,sx,F.l*76,72,76,x-20,y-24,72,76);g.restore();return true;
  }
  /* quadros grandes de 56 × 60 (corpo em 12,10): 100 em diante = agachar, escalar e saltar; 200 em diante = emotes de corpo inteiro; 300 em diante = corrida, arrancada e freada.
     null enquanto a folha não chega. Desenho: scripts/build-trainer-aventura.py */
  const GR={1:["aventura",26],2:["emotes",54],3:["corrida",32]},gIm={},gCache=new Map();
  function grande(id,dir,fr){
    const k=fr/100|0,[n,tot]=GR[k]||[],row=ORDER.indexOf(id);if(!n||row<0||fr%100>=tot)return null;const key=`${id}|${dir==="right"}|${fr}`;let c=gCache.get(key);if(c)return c;
    let i=gIm[k];if(!i){i=gIm[k]=new Image();i.onerror=()=>setTimeout(()=>{delete gIm[k];},2e4);i.src=`assets/webp/chalet/trainer-${n}.webp?v=20270101z1`;}if(!i.complete||!i.naturalWidth)return null;
    c=document.createElement("canvas");c.width=56;c.height=60;const g=c.getContext("2d");if(dir==="right"){g.translate(56,0);g.scale(-1,1);}g.drawImage(i,fr%100*56,row*60,56,60,0,0,56,60);gCache.set(key,c);return c;
  }
  const cache=new Map(),urls=new Map();
  function canvas(id,dir="down",frame=0){
    if(frame>=100){const q=grande(id,dir,frame);if(q)return q;frame=frame>=300&&frame<324?POSE.run+(frame-300)%8:0;}
    const key=`${id}|${dir}|${frame}`;let c=cache.get(key);if(c)return c;
    const ch=ALL.find(x=>x.id===id)||LIST[0];const d=dir==="right"?"left":dir;
    if(sheetOk&&ORDER.includes(ch.id)){c=document.createElement("canvas");c.width=SW;c.height=SH;paintSheet(c,ch.id,dir,frame);cache.set(key,c);return c;}
    const old=ch.draw?ch:LIST[3];
    const grid=Array.from({length:H},()=>Array(W).fill(null));
    const R=(x,y,w,h,col)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)grid[j][i]=col;};
    const P=(x,y,col)=>R(x,y,1,1,col);
    base(R,P,d,frame%3,old);old.draw(R,P,d,frame%3);
    /* sombra suave na borda direita (dá volume) e brilho no alto da cabeça */
    const dk=(hex,f)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,"0")).join("");
    const sh=grid.map(r=>r.slice());
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const col=grid[y][x];if(!col||col===OUT||col.length!==7)continue;
      if(!grid[y][x+1])sh[y][x]=dk(col,.8);
      else if(y<10&&!grid[y-1]?.[x])sh[y][x]=dk(col,1.12);}
    grid.splice(0,H,...sh);
    /* contorno automático */
    const out=grid.map(r=>r.slice());
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(grid[y][x])continue;
      if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>grid[y+b]?.[x+a]&&grid[y+b][x+a]!==OUT))out[y][x]=OUT;}
    c=document.createElement("canvas");c.width=SW;c.height=SH;const g=c.getContext("2d");
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const col=out[y][x];if(!col)continue;g.fillStyle=col;g.fillRect((dir==="right"?W-1-x:x)*2,y*2,2,2);}
    cache.set(key,c);return c;
  }
    const url=(id,dir="down",frame=0)=>{const k=`${id}|${dir}|${frame}`;let u=urls.get(k);if(!u){u=canvas(id,dir,frame).toDataURL();urls.set(k,u);}return u;};
  const byName=n=>{const f=String(n||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();return LIST.find(x=>f===x.id||f.split(/\s+/).includes(x.id)||f.startsWith(x.id))||null;};
  const strips=new Map();
  function strip(id,dir="down"){const k=id+"|"+dir;let u=strips.get(k);if(!u){const c=document.createElement("canvas");c.width=SW*8;c.height=SH;const g=c.getContext("2d");for(let i=0;i<8;i++)g.drawImage(canvas(id,dir,POSE.walk+i),i*SW,0);u=c.toDataURL();strips.set(k,u);}return u;}
  window.hhTrainerSprites={wheels,FERR,ferr,usa,still,POSE,loadPoses,list:LIST,gms:GMS,all:ALL,canvas,url,strip,byName,outfits:b=>DRESSED.includes(b)?OUTFITS:[],W:SW,H:SH};
})();
