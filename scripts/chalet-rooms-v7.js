/* ============================================================
   V7 — 🛏 Quartos do Chalé (estilo Base Secreta / Picrew)
   Cada jogador decora o próprio quarto escolhendo uma peça por
   camada (parede, piso, tapete, cama, cortina, pôster, móvel,
   planta, luz e duas pelúcias de Pokémon). Tudo é pixel art em SVG
   (160×120), então não há sobreposição errada: cada camada tem o seu
   lugar. A janela mostra o céu ao vivo de Brasília (variáveis --sky1
   e --sky2 do chalé) e a luz acende de noite (--glow).
   Exportar: desenha o mesmo SVG num canvas e baixa um PNG.
   ============================================================ */
(function(){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const BASE={k:"#181a24",w:"#f4f6fb",n:"#8a5a34",N:"#5e3a1e",r:"#e3262f",R:"#9c1820",y:"#ffd23f",Y:"#e09a12",b:"#4f8de8",B:"#2b3a67",c:"#9fd8ff",
    G:"#4cbf6a",g:"#2f8a4a",o:"#c0703a",m:"#e8d7a8",d:"#68718c",s:"#aab3c8",p:"#a070e0"};
  const shade=(hex,f)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f)))).map(v=>v.toString(16).padStart(2,"0")).join("");
  /* desenha uma grade de pixels em retângulos (junta pixels iguais na linha) */
  function px(rows,pal,X,Y,S=2){
    let out="";rows.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(!pal[c]){x++;continue;}let w=1;while(row[x+w]===c)w++;
      out+=`<rect x="${X+x*S}" y="${Y+y*S}" width="${w*S}" height="${S}" fill="${pal[c]}"/>`;x+=w;}});return out;
  }
  const bottom=(rows,pal,X,floorY,S=2)=>px(rows,pal,X,floorY-rows.length*S,S);

  /* ---------- peças ---------- */
  const BED={
    cama:["kkkk..........................","knnk..........................","knnk..........................","knnkkkkkkkkkkkkkkkkkkkkkkkkkk.",
      "knnkwwwwwkXXXXXXXXXXXXXXXXXXk.","knnkwwwwwkXXXXXXXXXXXXXXXXXXk.","knnkkkkkkkXXXXXXXXXXXXXXXXXXk.","knnkXXXXXXXXXXXXXXXXXXXXXXXXk.",
      "knnkxxxxxxxxxxxxxxxxxxxxxxxxk.","knnkkkkkkkkkkkkkkkkkkkkkkkkkk.","knnnnnnnnnnnnnnnnnnnnnnnnnnnk.","kNNNNNNNNNNNNNNNNNNNNNNNNNNNk.","kNk.......................kNk.","kkk.......................kkk."],
    futon:["kkkkkkkkkkkkkkkkkkkkkkkkkkkkk.","kwwwwwkXXXXXXXXXXXXXXXXXXXXXk.","kwwwwwkXXXXXXXXXXXXXXXXXXXXXk.","kkkkkkkXXXXXXXXXXXXXXXXXXXXXk.","kxxxxxxxxxxxxxxxxxxxxxxxxxxxk.","kmmmmmmmmmmmmmmmmmmmmmmmmmmmk.","kkkkkkkkkkkkkkkkkkkkkkkkkkkkk."],
    pokebola:null,
    rede:["k............................k","kk..........................kk",".kkk......................kkk.","..kXXk..................kXXk..","...kXXXkk............kkXXXk...","....kxXXXXkkkkkkkkkkXXXXxk....",".....kkxxXXXXXXXXXXXXxxkk.....",".......kkkxxxxxxxxxxkkk.......","..........kkkkkkkkkk.........."]
  };
  const DESK={
    pc:["....kkkkkkkk........","....kbbbbbbk........","....kbcbbbbk........","....kbbbbbbk........","....kkkkkkkk........","......kdk...........","...kkkkkkkk.........",
      "kkkkkkkkkkkkkkkkkkkk","knnnnnnnnnnnnnnnnnnk","kNNNNNNNNNNNNNNNNNNk","kNk..........kNNNNNk","kNk..........knnnnnk","kNk..........kNNyNNk","kNk..........knnnnnk","kNk..........kNNNNNk","kkk..........kkkkkkk"],
    estante:["kkkkkkkkkkkkkkkk","knnnnnnnnnnnnnnk","knrrbbGGyyrbbGnk","knrrbbGGyyrbbGnk","knrrbbGGyyrbbGnk","knnnnnnnnnnnnnnk","knGyyrrbbGGyyrnk","knGyyrrbbGGyyrnk","knGyyrrbbGGyyrnk",
      "knnnnnnnnnnnnnnk","knbbGrr.kkk.yGnk","knbbGrr.kwk.yGnk","knbbGrr.kkk.yGnk","knnnnnnnnnnnnnnk","kkkkkkkkkkkkkkkk"],
    bau:["..kkkkkkkkkkkk..",".knnnnnnnnnnnnk.","knnnnnnnnnnnnnnk","kkkkkkkyykkkkkkk","kNNNNNNyyNNNNNNk","knnnnnnnnnnnnnnk","kNNNNNNNNNNNNNNk","knnnnnnnnnnnnnnk","kkkkkkkkkkkkkkkk"],
    tv:["kkkkkkkkkkkkkkkkkk","kddddddddddddddddk","kdcccccccccccccbdk","kdccccwcccccccbbdk","kdcccccccccccbbbdk","kdccccccccccbbbbdk","kdcccccccccbbbbbdk","kddddddddddddddddk","kkkkkkkkkkkkkkkkkk",
      ".......kddk.......","..kkkkkkkkkkkkkk..","..knnnnnnnnnnnnk..","..kNNkNNNNNNkNNk..","..knnknnyynnknnk..","..kNNkNNNNNNkNNk..","..kkkkkkkkkkkkkk.."]
  };
  const PLANT={
    vaso:["..G..G..",".GGG.GG.","GGGGGGGG",".GGgGGG.","..GGGG..","...GG...",".kkkkkk.",".kooook.",".kooook.","..kook..","..kkkk.."],
    cacto:["...GG...","..GGGG..","G.GgGG..","GGGGGG.G",".GGGGGGG","..GGGG..","..GGGG..",".kkkkkk.",".kmmmmk.","..kmmk..","..kkkk.."],
    girassol:[".y.y.y..","yyYYYyy.",".yYnnYy.","yyYnnYyy",".yyYYyy.","y..G..y.","..GGG...","...G....",".kkkkkk.",".kooook.","..kkkk.."],
    bonsai:["..gGGg..",".gGGGGg.","gGGGGGGg",".gGnGGg.","...n.Gg.","...nn...","....n...","kkkkkkkk",".kmmmmk.","..kkkk.."]
  };
  const POSTER={
    pokebola:{bg:"#fff8e6",g:[".........","...kkk...","..krrrk..",".krwrrrk.",".krrrrrk.",".kkkwkkk.",".kwwkwwk.",".kwwwwwk.","..kwwwk..","...kkk...",".........","........."]},
    montanha:{bg:"#9fd8ff",g:["ccccccccc","ccccccyyc","ccccccyyc","ccccwcccc","cccwswccc","ccwssswcc","cwssssswc","wsssdsssw","ssssddsss","GGGGGGGGG","GgGGGgGGG","GGGGGGGGG"]},
    estrela:{bg:"#2b3a67",g:["BBBBBBBBB","BBBByBBBB","BBBByBBBB","ByyyyyyyB","BByyyyyBB","BBByyyBBB","BByyByyBB","ByyBBByyB","BBBBBBBBB","BwBBBBBwB","BBBBwBBBB","BBBBBBBBB"]},
    mapa:{bg:"#e8d7a8",g:["mmmmmmmmm","mbbmmmGGm","mbGGmGGGm","mmGGGGmmm","mmmrmmmbm","mGmmmmbbm","mGGmmmbbm","mmGGmmmmm","mmmmmrmmm","mbbmmmmGm","mbbbmmGGm","mmmmmmmmm"]},
    insignia:{bg:"#fff8e6",g:[".........","..kkkkk..",".kyyyyyk.","kyywyyYYk","kyywyyYYk","kyyyyyYYk",".kyyyYYk.","..kyyYk..","...kYk...","....k....",".r.....r.","rr.....rr"]}
  };
  const OPTS=[
    ["wall","Parede",[["listras","Listras"],["flores","Florido"],["estrelas","Estrelado"],["madeira","Madeira"],["xadrez","Xadrez"],["ondas","Ondas"],["lisa","Lisa"]]],
    ["floor","Piso",[["madeira","Madeira"],["pedra","Pedra"],["tatame","Tatame"],["carpete","Carpete"],["xadrez","Xadrez"],["parquet","Taco"]]],
    ["rug","Tapete",[["redondo","Redondo"],["pokebola","Pokébola"],["listrado","Listrado"],["nenhum","Nenhum"]]],
    ["bed","Cama",[["cama","Cama"],["futon","Futon"],["pokebola","Pokébola"],["rede","Rede"]]],
    ["curtain","Cortina",[["cor","Na cor do quarto"],["branca","Branca"],["nenhuma","Nenhuma"]]],
    ["poster","Pôster",[["pokebola","Pokébola"],["montanha","Montanhas"],["estrela","Estrela"],["mapa","Mapa"],["insignia","Insígnia"],["nenhum","Nenhum"]]],
    ["desk","Móvel",[["pc","Mesa com PC"],["estante","Estante"],["tv","TV e rack"],["bau","Baú"],["nenhum","Nenhum"]]],
    ["plant","Planta",[["vaso","Samambaia"],["cacto","Cacto"],["girassol","Girassol"],["bonsai","Bonsai"],["nenhuma","Nenhuma"]]],
    ["lamp","Luz",[["abajur","Abajur"],["pendente","Pendente"],["pisca","Pisca-pisca"],["nenhuma","Nenhuma"]]]
  ];
  const DEF={wall:"listras",floor:"madeira",rug:"redondo",bed:"cama",curtain:"cor",poster:"pokebola",desk:"pc",plant:"vaso",lamp:"abajur",dollA:null,dollB:null,color:""};
  const clean=d=>{const o={...DEF,...(d||{})};for(const [k,,list] of OPTS)if(!list.some(x=>x[0]===o[k]))o[k]=DEF[k];
    for(const k of ["dollA","dollB"])o[k]=o[k]&&Number(o[k].id)>0?{id:Number(o[k].id),name:String(o[k].name||"").slice(0,24)}:null;
    o.color=/^#[0-9a-f]{6}$/i.test(o.color||"")?o.color:"";return o;};
  const dollSrc=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  /* ---------- o quarto inteiro ---------- */
  function wallSvg(t,base,acc){
    let o=`<rect x="0" y="0" width="160" height="78" fill="${base}"/>`;const a=shade(acc,1.25),l=shade(base,1.06),dk=shade(base,.9);
    if(t==="listras")for(let x=2;x<160;x+=10)o+=`<rect x="${x}" y="0" width="4" height="78" fill="${l}"/><rect x="${x+4}" y="0" width="1" height="78" fill="${dk}"/>`;
    if(t==="flores")for(let y=6;y<74;y+=12)for(let x=(y/12%2?10:4);x<160;x+=14)o+=`<rect x="${x}" y="${y}" width="2" height="2" fill="${a}"/><rect x="${x-2}" y="${y}" width="2" height="2" fill="${l}"/><rect x="${x+2}" y="${y}" width="2" height="2" fill="${l}"/><rect x="${x}" y="${y-2}" width="2" height="2" fill="${l}"/><rect x="${x}" y="${y+2}" width="2" height="2" fill="${l}"/>`;
    if(t==="estrelas")for(let i=0;i<34;i++){const x=(i*37)%156+2,y=(i*23)%70+3;o+=`<rect x="${x}" y="${y}" width="2" height="2" fill="#ffe58a"/>${i%3?"":`<rect x="${x-2}" y="${y}" width="6" height="2" fill="#ffe58a" opacity=".55"/><rect x="${x}" y="${y-2}" width="2" height="6" fill="#ffe58a" opacity=".55"/>`}`;}
    if(t==="madeira")for(let y=0;y<78;y+=8){o+=`<rect x="0" y="${y}" width="160" height="1" fill="${dk}"/>`;for(let x=(y/8%2)*20+6;x<160;x+=40)o+=`<rect x="${x}" y="${y}" width="1" height="8" fill="${dk}"/>`;}
    if(t==="xadrez")for(let y=0;y<78;y+=8)for(let x=((y/8)%2)*8;x<160;x+=16)o+=`<rect x="${x}" y="${y}" width="8" height="8" fill="${l}"/>`;
    if(t==="ondas")for(let y=8;y<78;y+=14)for(let x=0;x<160;x+=8)o+=`<rect x="${x}" y="${y+(x/8%2?2:0)}" width="8" height="2" fill="${a}" opacity=".55"/>`;
    return o+`<rect x="0" y="0" width="160" height="4" fill="${shade(base,.78)}"/><rect x="0" y="74" width="160" height="5" fill="#5e3a1e"/><rect x="0" y="74" width="160" height="1" fill="#8a5a34"/>`;
  }
  function floorSvg(t,acc){
    const Y=79,H=41;let o="";
    if(t==="madeira"||t==="parquet"){o=`<rect x="0" y="${Y}" width="160" height="${H}" fill="#b07a48"/>`;for(let y=Y;y<120;y+=6){o+=`<rect x="0" y="${y}" width="160" height="1" fill="#8a5a34"/>`;for(let x=((y-Y)/6%2)*18+4;x<160;x+=36)o+=`<rect x="${x}" y="${y}" width="1" height="6" fill="#8a5a34"/>`;}}
    else if(t==="pedra"){o=`<rect x="0" y="${Y}" width="160" height="${H}" fill="#aab3c8"/>`;for(let y=Y;y<120;y+=10)for(let x=((y-Y)/10%2)*10;x<160;x+=20)o+=`<rect x="${x}" y="${y}" width="19" height="9" fill="#bcc4d6"/><rect x="${x}" y="${y+8}" width="19" height="1" fill="#8a93aa"/>`;}
    else if(t==="tatame"){o=`<rect x="0" y="${Y}" width="160" height="${H}" fill="#c9c27a"/>`;for(let x=0;x<160;x+=40)o+=`<rect x="${x}" y="${Y}" width="2" height="${H}" fill="#2f4a2a"/>`;o+=`<rect x="0" y="${Y+20}" width="160" height="2" fill="#2f4a2a"/>`;for(let y=Y+2;y<120;y+=3)o+=`<rect x="0" y="${y}" width="160" height="1" fill="#b8b06a"/>`;}
    else if(t==="carpete"){const c=shade(acc,.75);o=`<rect x="0" y="${Y}" width="160" height="${H}" fill="${c}"/>`;for(let y=Y+2;y<120;y+=4)for(let x=((y-Y)/4%2)*2;x<160;x+=4)o+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${shade(c,1.15)}"/>`;}
    else{o=`<rect x="0" y="${Y}" width="160" height="${H}" fill="#f4f6fb"/>`;for(let y=Y;y<120;y+=8)for(let x=((y-Y)/8%2)*8;x<160;x+=16)o+=`<rect x="${x}" y="${y}" width="8" height="8" fill="#2b2f45"/>`;}
    return o+`<rect x="0" y="${Y}" width="160" height="2" fill="rgba(0,0,0,.22)"/>`;
  }
  function rugSvg(t,acc){
    if(t==="nenhum")return "";
    const cx=86,cy=106,rx=26,ry=8;let o="";
    if(t==="listrado"){for(let i=0;i<14;i+=2)o+=`<rect x="${cx-26}" y="${cy-8+i}" width="52" height="2" fill="${i%4?"#fff8e6":acc}"/>`;return o+`<rect x="${cx-28}" y="${cy-8}" width="2" height="14" fill="#fff8e6"/><rect x="${cx+26}" y="${cy-8}" width="2" height="14" fill="#fff8e6"/>`;}
    for(let y=-ry;y<ry;y++){const hw=Math.round(rx*Math.sqrt(1-((y+.5)/ry)**2));
      let col=t==="pokebola"?(y<-1?"#e3262f":y<1?"#181a24":"#f4f6fb"):(Math.abs(y)>=ry-2?shade(acc,.7):Math.abs(y)>=ry-4?"#fff8e6":acc);
      o+=`<rect x="${cx-hw}" y="${cy+y}" width="${hw*2}" height="1" fill="${col}"/>`;}
    if(t==="pokebola")o+=`<rect x="${cx-4}" y="${cy-3}" width="8" height="6" fill="#181a24"/><rect x="${cx-2}" y="${cy-2}" width="4" height="4" fill="#f4f6fb"/>`;
    return o;
  }
  function windowSvg(curtain,acc,live,sky){
    const x=14,y=12,w=38,h=30;
    const s1=live?`style="stop-color:var(--sky1,#4aa0e8)"`:`stop-color="${sky.top}"`,s2=live?`style="stop-color:var(--sky2,#bfe6ff)"`:`stop-color="${sky.bot}"`;
    let o=`<defs><linearGradient id="rsky${live?"L":"E"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${s1}/><stop offset="1" ${s2}/></linearGradient></defs>
      <rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" fill="#5e3a1e"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rsky${live?"L":"E"})"/>`;
    /* sol ou lua e estrelas dentro da janela */
    const night=sky.stars>.5;
    if(night){for(const [a,b] of [[4,5],[12,3],[27,7],[33,4],[20,12],[8,15]])o+=`<rect class="rm-star" x="${x+a}" y="${y+b}" width="1" height="1" fill="#fff"/>`;o+=`<rect x="${x+26}" y="${y+5}" width="6" height="6" fill="#f4f1d0"/><rect x="${x+28}" y="${y+5}" width="4" height="4" ${live?'style="fill:var(--sky1)"':`fill="${sky.top}"`}/>`;}
    else o+=`<rect x="${x+27}" y="${y+5}" width="6" height="6" fill="#ffe58a"/><rect x="${x+5}" y="${y+9}" width="10" height="3" fill="#fff" opacity=".85"/><rect x="${x+8}" y="${y+7}" width="5" height="2" fill="#fff" opacity=".85"/>`;
    o+=`<rect x="${x}" y="${y+22}" width="${w}" height="8" fill="#4cbf6a" opacity=".55"/><rect x="${x+w/2-1}" y="${y}" width="2" height="${h}" fill="#5e3a1e"/><rect x="${x}" y="${y+h/2-1}" width="${w}" height="2" fill="#5e3a1e"/>
      <rect x="${x-5}" y="${y+h+3}" width="${w+10}" height="3" fill="#8a5a34"/>`;
    if(curtain!=="nenhuma"){const c=curtain==="branca"?"#f4f6fb":acc,d=shade(c,.8);
      o+=`<rect x="${x-8}" y="${y-6}" width="${w+16}" height="3" fill="#5e3a1e"/>`;
      for(const cx of [x-8,x+w-2])o+=`<rect x="${cx}" y="${y-3}" width="10" height="${h+8}" fill="${c}"/><rect x="${cx+3}" y="${y-3}" width="1" height="${h+8}" fill="${d}"/><rect x="${cx+7}" y="${y-3}" width="1" height="${h+8}" fill="${d}"/>`;}
    return o;
  }
  function lampSvg(t,live,glow){
    const g=live?`style="opacity:var(--glow,0)"`:`opacity="${glow}"`;
    if(t==="abajur")return `<circle cx="104" cy="56" r="20" fill="url(#rglow)" ${g}/>${bottom(["..kkkkkk..",".kyyyyyyk.","kyyyyyyyyk","kkkkkkkkkk","....kk....","....kk....","....kk....","....kk....","....kk....","....kk....","....kk....","....kk....","....kk....","...kkkk...","..kddddk..",".kkkkkkkk."],{...BASE},94,96,2)}`;
    if(t==="pendente")return `<circle cx="104" cy="22" r="22" fill="url(#rglow)" ${g}/><rect x="103" y="0" width="1" height="14" fill="#181a24"/>${px(["..kkkk..",".kddddk.","kddddddk","kkkkkkkk","..kyyk..","...kk..."],BASE,96,12,2)}`;
    if(t==="pisca"){let o=`<path d="M0 6 Q20 14 40 6 T80 6 T120 6 T160 6" stroke="#2f4a2a" stroke-width="1" fill="none"/>`;
      const cols=["#ffd23f","#e3262f","#4f8de8","#4cbf6a","#f08aff"];for(let i=0;i<16;i++){const x=5+i*10,y=6+Math.round(Math.sin(i*1.57)*3)+3;o+=`<rect class="rm-bulb" style="--d:${(i%5)*.3}s" x="${x}" y="${y}" width="3" height="3" fill="${cols[i%5]}"/><circle cx="${x+1.5}" cy="${y+1.5}" r="3.5" fill="${cols[i%5]}" ${live?`style="opacity:calc(var(--glow,0)*.3)"`:`opacity="${(glow*.3).toFixed(2)}"`}/>`;}return o;}
    return "";
  }
  /* look = {color, hair, skin, shirt, pants}; opts.live = usa as variáveis de céu do chalé */
  function svg(deco,look,opts={}){
    const d=clean(deco),acc=d.color||look.color||"#e0393e",live=opts.live!==false,sky=opts.sky||{top:"#4aa0e8",bot:"#bfe6ff",stars:0,glow:0};
    const wallBase=d.wall==="estrelas"?"#2b2f55":d.wall==="madeira"?"#c08a58":mixW(acc,.78);
    const pal={...BASE,X:acc,x:shade(acc,.7)};
    let o=`<svg class="rm-svg" viewBox="0 0 160 120" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
      <defs><radialGradient id="rglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>`;
    o+=wallSvg(d.wall,wallBase,acc)+floorSvg(d.floor,acc)+windowSvg(d.curtain,acc,live,sky);
    if(POSTER[d.poster]){const P=POSTER[d.poster];o+=`<rect x="66" y="14" width="22" height="28" fill="#181a24"/><rect x="68" y="16" width="18" height="24" fill="${P.bg}"/>${px(P.g,{...BASE,B:"#2b3a67"},68,16,2)}`;}
    o+=lampSvg(d.lamp,live,sky.glow||0);
    o+=rugSvg(d.rug,acc);
    if(DESK[d.desk])o+=bottom(DESK[d.desk],pal,d.desk==="estante"?122:d.desk==="bau"?124:116,97,2);
    if(PLANT[d.plant])o+=bottom(PLANT[d.plant],pal,142,118,2);
    const bedRows=d.bed==="pokebola"?BED.cama:BED[d.bed];
    const bedPal=d.bed==="pokebola"?{...pal,X:"#e3262f",x:"#f4f6fb"}:pal;
    if(d.bed==="rede")o+=`<rect x="4" y="44" width="2" height="54" fill="#5e3a1e"/><rect x="62" y="44" width="2" height="54" fill="#5e3a1e"/>`+px(bedRows,bedPal,4,62,2);
    else o+=bottom(bedRows,bedPal,4,112,2);
    /* treinador e pelúcias */
    const doll=(dl,x,y,s)=>dl?`<image class="rm-doll" href="${dollSrc(dl.id)}" xlink:href="${dollSrc(dl.id)}" x="${x}" y="${y}" width="${s}" height="${s}" style="image-rendering:pixelated"/>`:"";
    o+=doll(d.dollA,d.bed==="rede"?22:30,d.bed==="futon"?80:d.bed==="rede"?54:72,24);
    const sp=look&&(look.sprite||window.hhTrainerSprites?.byName?.(look.n)?.id);
    if(sp&&opts.trainer!==false)o+=`<g class="rm-trainer"><image href="${window.hhTrainerSprites.url(sp)}" x="72" y="86" width="16" height="24" style="image-rendering:pixelated"/></g>`;
    else if(look&&opts.trainer!==false)o+=`<g class="rm-trainer">${px(["..kkkk..",".kHHHHk.","kHHHHHHk","kHSSSSHk","kSkSSkSk",".kSSSSk.","..kCCk..",".kCCCCk.","kSCCCCSk",".kPPPPk.",".kPkkPk.",".kk..kk."],{k:"#181a24",H:look.hair,S:look.skin,C:look.shirt,P:look.pants},72,88,2)}</g>`;
    o+=doll(d.dollB,92,88,26);
    /* noite: o quarto escurece um pouco (menos onde a luz bate) */
    o+=`<rect x="0" y="0" width="160" height="120" fill="#0a0e2c" ${live?`style="opacity:calc((1 - var(--dim,1))*.55)"`:`opacity="${((1-(sky.dim??1))*.55).toFixed(2)}"`} pointer-events="none"/>`;
    return o+`</svg>`;
  }
  function mixW(hex,t){return "#"+[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return Math.round(v+(255-v)*t).toString(16).padStart(2,"0");}).join("");}
  /* PNG: desenha o SVG (sem as imagens de fora) e depois as pelúcias por cima */
  async function exportPng(deco,look,sky,fileName){
    const d=clean(deco),S=6;
    const base=svg({...d,dollA:null,dollB:null},look,{live:false,sky});
    const img=new Image();const url=URL.createObjectURL(new Blob([base],{type:"image/svg+xml"}));
    await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url;});
    const c=document.createElement("canvas");c.width=160*S;c.height=120*S;const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
    const put=async(dl,x,y,s)=>{if(!dl)return;try{const im=new Image();im.crossOrigin="anonymous";await new Promise((ok,ko)=>{im.onload=ok;im.onerror=ko;im.src=dollSrc(dl.id);});g.drawImage(im,x*S,y*S,s*S,s*S);}catch(e){}};
    await put(d.dollA,d.bed==="rede"?22:30,d.bed==="futon"?80:d.bed==="rede"?54:72,24);
    await put(d.dollB,92,88,26);
    const a=document.createElement("a");a.download=fileName||"quarto-chale.png";a.href=c.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();
  }
  window.hhChaletRooms={svg,exportPng,OPTS,DEF,clean,dollSrc};
})();
