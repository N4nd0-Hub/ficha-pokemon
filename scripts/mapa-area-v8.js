/* ============================================================
   V8 — Mapa da área: miniatura desenhada com a arte do próprio mapa (6 pontos por quadrado), mapinha no canto que
   acompanha o treinador e mapa grande com zoom, arrastar, lista de lugares, marcador e "Ir até aqui".
     hhMapaArea.monta(api)   → o do jogador, ligado em world-engine-v8.js
     hhMapaArea.escolhe({…}) → escolher um lugar em qualquer mapa (criador de missões)
   ============================================================ */
(function(root){
  "use strict";
  const S=6,T=24,RX=[[/centro/,"centro"],[/loja/,"loja"],[/ginasio/,"gin"],[/arena|coliseu|teatro/,"arena"]];
  const AC={chest:["bau","Baú"],clam:["bau","Ostra"],spring:["fonte","Fonte"],nest:["ninho","Ninho"],stop:["parada","Pokéstop"],raid:["raid","Toca de raid"],mural:["mural","Mural"],cmural:["mural","Mural da praça"],dive:["mergulho","Ponto de mergulho"]};
  const CAT=[["missao","Missões"],["amigo","Amigos"],["saida","Saídas"],["lugar","Lugares"],["achado","Achados"],["gente","Pessoas"]];
  /* conta pura: tudo que tem marca no mapa. nome(id) → nome do destino ou "" */
  function marcas(m,nome=()=>""){
    const o=[],vi=new Set(),w=m.w;
    for(const [k,q] of m.warps){if(vi.has(k))continue;const F=[k],G=[];vi.add(k);while(F.length){const i=F.pop();G.push(i);for(const d of [1,-1,w,-w]){const z=i+d,r=m.warps.get(z);if(r&&!vi.has(z)&&r.to===q.to&&Math.abs(z%w-i%w)<=1){vi.add(z);F.push(z);}}}
      const x=G.reduce((a,i)=>a+i%w,0)/G.length,y=G.reduce((a,i)=>a+(i/w|0),0)/G.length,id=String(q.to);if(id==="#volta"){o.push({c:"saida",i:"saida",x,y,n:"Saída"});continue;}
      const t=RX.find(r=>r[0].test(id)),casa=q.door||/-(casa|centro|loja|ginasio)/.test(id);o.push({c:casa?"lugar":"saida",i:casa?t?.[1]||"casa":x<3?"oeste":x>w-4?"leste":y<4?"norte":y>m.h-5?"sul":"saida",x:Math.round(x),y:Math.round(y),n:nome(id)||(casa?"Casa":"Caminho desconhecido"),to:id});}
    const ja=new Set();for(const [k,a] of m.acts){const t=AC[a.t];if(!t)continue;const x=a.x??k%w,y=a.y??(k/w|0),id=a.t+x+","+y;if(ja.has(id)||o.some(q=>q.t===a.t&&Math.abs(q.x-x)+Math.abs(q.y-y)<4))continue;ja.add(id);o.push({c:/mural/.test(a.t)?"lugar":"achado",i:t[0],x,y,n:t[1],t:a.t});}
    if(m.boss)o.push({c:"achado",i:"chefe",x:m.boss[0],y:m.boss[1],n:"Chefe da área",t:"boss"});return o;
  }
  /* quadrado bom para pôr alguém: livre, alcançável e sem tampar porta */
  function livre(m,x,y){const k=y*m.w+x;return x>0&&y>0&&x<m.w-1&&y<m.h-1&&!m.solid[k]&&!m.wet?.[k]&&!!m.reach[k]&&!m.warps.has(k)&&!m.acts.has(k)&&!m.stair?.[k]&&!m.ledge?.[k]&&!m.npcs.some(n=>n.x===x&&n.y===y);}
  function perto(m,x,y,ok=livre,r=7){let b=null;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.abs(i)+Math.abs(j);if((!b||d<b[2])&&ok(m,x+i,y+j))b=[x+i,y+j,d];}return b;}
  /* lugares prontos para pôr alguém, com nome que se entende */
  function sugere(m,nome){
    const o=[],poe=(n,x,y)=>{const p=perto(m,Math.round(x),Math.round(y));if(p&&!o.some(q=>Math.abs(q.x-p[0])+Math.abs(q.y-p[1])<3))o.push({n,x:p[0],y:p[1]});};if(m.mural)poe("Perto do mural",m.mural[0]+2,m.mural[1]+2);poe("Perto da entrada",m.spawn[0]+2,m.spawn[1]-1);
    for(const q of marcas(m,nome))if(q.i==="mural")poe("Perto do mural",q.x+2,q.y+2);else if(q.c==="lugar")poe(`Na frente: ${q.n}`,q.x+2,q.y+2);else if(q.c==="saida")poe(`Saída: ${q.n}`,q.x+(q.i==="oeste"?4:q.i==="leste"?-4:2),q.y+(q.i==="norte"?4:q.i==="sul"?-4:1));else if(q.i==="fonte"||q.i==="chefe")poe(`Perto: ${q.n}`,q.x+2,q.y+2);return o.slice(0,14);
  }
  const API={marcas,livre,perto,sugere,CAT,S};if(typeof module!=="undefined"&&module.exports)module.exports=API;root.hhMapaArea=API;if(!root.document)return;

  /* ---------- arte ---------- */
  const esc=s=>String(s??"").replace(/[&<>"]/g,q=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[q])),novo=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,w);c.height=Math.max(1,h);return c;},lite=()=>document.documentElement.classList.contains("hh-lite");
  const PAL={k:"#181028",w:"#fff8e0",r:"#e05048",R:"#a02c34",y:"#ffd84c",Y:"#c8862c",b:"#5cb4f0",B:"#2c68b0",g:"#7cc858",G:"#3c8440",p:"#f08cc8",P:"#a83c8c",n:"#a8703c",N:"#68401f",s:"#c8ccdc",d:"#7c84a0"};
  /* ícones de 11 × 11 */
  const IC={centro:"...kkkkk...|..krrrrrk..|.krrrwrrrk.|krrrrwrrrrk|krrwwwwwrrk|krrrrwrrrrk|krwwwwwwwrk|.kwwwwwwwk.|.kwwkkkwwk.|.kwwkkkwwk.|.kkkkkkkkk.",loja:"...kkkkk...|..kbbbbbk..|.kbbbbbbbk.|kbwbwbwbwbk|kwbwbwbwbwk|kkkkkkkkkkk|.kwwwwwwwk.|.kwBBwkkwk.|.kwBBwkkwk.|.kwwwwkkwk.|.kkkkkkkkk.",casa:".....k.....|....knk....|...knnnk...|..knnnnnk..|.knnnnnnnk.|knnnnnnnnnk|kkwwwwwwwkk|.kwBBwNNwk.|.kwBBwNNwk.|.kwwwwNNwk.|.kkkkkkkkk.",
    gin:"kk.......kk|kykkkkkkkyk|kyyyyyyyyyk|.kYyyyyyYk.|..kYyyyYk..|..kkYyYkk..|.kwwkkkwwk.|.kwwwwwwwk.|.kwkwwwkwk.|.kwwwwwwwk.|.kkkkkkkkk.",arena:"...kkkkk...|.kkpppppkk.|kpppwpwpppk|kpwpppppwpk|kPPPPPPPPPk|kwkwkwkwkwk|kwkwkwkwkwk|kwwwwwwwwwk|kwkkwkwkkwk|kwkkwkwkkwk|kkkkkkkkkkk",
    saida:"...kkkkk...|..kgggggk..|.kggwwwggk.|kggwggwwggk|kggggggwggk|kggggwwgggk|kggggwggggk|kgggggggggk|.kggwwgggk.|..kGGGGGk..|...kkkkk...",norte:"...........|.....k.....|....kyk....|...kyyyk...|..kyyyyyk..|.kyyyyyyyk.|kkkkyyykkkk|...kyyyk...|...kYYYk...|...kkkkk...|...........",
    bau:"...........|..kkkkkkk..|.knnnnnnnk.|knnnnnnnnnk|knnnkkknnnk|kkkkkykkkkk|kNNNkkkNNNk|kNNNNNNNNNk|kNNNNNNNNNk|.kkkkkkkkk.|...........",fonte:".....k.....|....kbk....|...kbbbk...|..kbbbbbk..|..kbbbbbk..|.kbwbbbbBk.|.kbwbbbbBk.|.kbbwbbBBk.|..kbbbBBk..|...kkkkk...|...........",ninho:"...........|...kkkkk...|..kwkwkwk..|.kwwkwkwwk.|.kwwkwkwwk.|knnnnnnnnnk|kNnNnNnNnNk|.kNnNnNnNk.|..kNNNNNk..|...kkkkk...|...........",
    parada:"...kkkkk...|..kbbbbbk..|.kbbwwwbbk.|.kbwbbbwbk.|.kbwbwbwbk.|.kbwbbbwbk.|.kbbwwwbbk.|..kBBBBBk..|...kkkkk...|....ksk....|...kdddk...",raid:"...kkkkk...|.kkPPPPPkk.|.kPPpppPPk.|kPPpkkkpPPk|kPpkkkkkpPk|kPpkkkkkpPk|kPpkkkkkpPk|kPpkkkkkpPk|kPpkkkkkpPk|kkkkkkkkkkk|...........",chefe:"...........|k....k....k|kyk.kyk.kyk|kyyykyykyyk|kyyyyyyyyyk|kyrybyrybyk|kYYYYYYYYYk|kYYYYYYYYYk|kkkkkkkkkkk|...........|...........",mural:"..kkkkkkk..|.knnnnnnnk.|kkkkkkkkkkk|knwwnyynwnk|knwwnyynwnk|knnnnnnnnnk|knwwwnwwnnk|knwwwnwwnnk|kkkkkkkkkkk|..kN...Nk..|..kN...Nk..",mergulho:"...kkkkk...|..kBBBBBk..|.kBBbbbBBk.|kBBbwwwbBBk|kBbwkkkwbBk|kBbwkkkwbBk|kBbwkkkwbBk|kBBbwwwbBBk|.kBBbbbBBk.|..kBBBBBk..|...kkkkk...",
    marca:".kk........|.kskkkkk...|.ksrrrrrkk.|.ksrrrrrrrk|.ksrrwwrrrk|.ksrrrrrrrk|.ksrrrrrkk.|.kskkkkk...|.ksk.......|.ksk.......|.kkk.......",acamp:".....k.....|....kyk....|....krk....|...krrrk...|...krkrk...|..krrkrrk..|..krkNkrk..|.krrkNkrrk.|.krkNNNkrk.|krrkNNNkrrk|kkkkkkkkkkk",gente:"...kkkkk...|..kNNNNNk..|.kNNNNNNNk.|.kNwwwwwNk.|.kwkwwwkwk.|.kwwwwwwwk.|..kwwwwwk..|.kbbbbbbbk.|kbbbbbbbbbk|kbbbbbbbbbk|kkkkkkkkkkk",missao:"..kkkkkkk..|.kyyyyyyyk.|kyyyykkyyyk|kyyyykkyyyk|kyyyykkyyyk|kyyyykkyyyk|kyyyyyyyyyk|kyyyykkyyyk|.kYYYYYYYk.|..kkkYkkk..|.....k.....",alvo:"..kkkkkkk..|.krrrrrrrk.|krrwwwwwrrk|krwwrrrwwrk|krwrrwrrwrk|krwrwwwrwrk|krwrrwrrwrk|krwwrrrwwrk|.krwwwwwrk.|..krrrrrk..|...kkkkk..."};
  const giraN=(L,n)=>{let M=L.split("|").map(l=>[...l]);for(let i=0;i<n;i++)M=M[0].map((_,x)=>M.map(r=>r[x]).reverse());return M.map(r=>r.join("")).join("|");};IC.leste=giraN(IC.norte,1);IC.sul=giraN(IC.norte,2);IC.oeste=giraN(IC.norte,3);
  const cI={};function icone(n){if(cI[n])return cI[n];const c=novo(11,11),g=c.getContext("2d");(IC[n]||IC.casa).split("|").forEach((l,y)=>[...l].forEach((v,x)=>{if(PAL[v]){g.fillStyle=PAL[v];g.fillRect(x,y,1,1);}}));return cI[n]=c;}
  const urlI={},icUrl=n=>urlI[n]=urlI[n]||icone(n).toDataURL();
  /* cabeça de alguém em 16 × 16 */
  function cabeca(src){const c=novo(16,16),g=c.getContext("2d");g.imageSmoothingEnabled=true;try{g.drawImage(src,4,4,24,24,0,0,16,16);}catch(e){}return c;}

  /* ---------- miniatura: o chão vem de um trabalhador próprio; as peças, da folha do mundo ---------- */
  let wk=null,fila=new Map(),mini=new Map();
  function trab(){if(wk!==null)return wk;try{wk=new Worker("scripts/world-worker-v8.js?v="+(root.hhWorld?.version||"1"));wk.onmessage=e=>{const d=e.data;fila.get(d.id+"|"+d.k)?.(d);fila.delete(d.id+"|"+d.k);};wk.onerror=()=>{wk=false;for(const f of fila.values())f(null);fila.clear();};}catch(e){wk=false;}return wk;}
  function miniatura(m,eng){
    const id=(m.id||"m")+(m.vn||""),ja=mini.get(id);if(ja&&ja.m===m){mini.delete(id);mini.set(id,ja);return ja;}
    const o={m,c:novo(m.w*S,m.h*S),pronta:0,n:0,tot:0,ouve:new Set()},g=o.c.getContext("2d");g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";mini.set(id,o);for(const k of mini.keys()){if(mini.size<=5)break;if(k!==id)mini.delete(k);}
    const MC=eng.MC;for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){g.fillStyle=MC[m.mat[y*m.w+x]]||"#86c456";g.fillRect(x*S,y*S,S,S);}
    const avisa=()=>{for(const f of o.ouve)f();};
    const pecas=()=>{for(const [a,x,y] of eng.pecas(m)){const [f,sy]=eng.folha(a);if(!f?.naturalWidth)continue;g.drawImage(f,a[0],sy,a[2],a[3],x/4,y/4,a[2]/4,a[3]/4);}
      /* um tom a mais de contraste, para a miniatura não ficar lavada */
      const im=g.getImageData(0,0,o.c.width,o.c.height),d=im.data;for(let i=0;i<d.length;i+=4){const l=(d[i]*3+d[i+1]*6+d[i+2])/10;for(let j=0;j<3;j++){const v=l+(d[i+j]-l)*1.16;d[i+j]=Math.round(((v-128)*1.1+124)/6)*6;}}g.putImageData(im,0,0);o.pronta=1;avisa();};
    (async()=>{const B=240,L=[];for(let y=0;y<m.h*T;y+=B)for(let x=0;x<m.w*T;x+=B)L.push([x,y]);o.tot=L.length;const tm=novo(B,B),tg=tm.getContext("2d"),w=trab(),wid="ma:"+id;
      const poe=(x,y,W,H,b)=>{tg.putImageData(new ImageData(new Uint8ClampedArray(b),W,H),0,0);g.drawImage(tm,0,0,W,H,x/4,y/4,W/4,H/4);o.n++;if(o.n%6===0)avisa();};
      if(w){const {w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy,penhasco}=m;w.postMessage({id:wid,map:{w:mw,h:mh,mat,lvl,fs,stair,maxLvl,biome,icy,penhasco}});
        await Promise.all(L.map(([x,y])=>new Promise(ok=>{const W=Math.min(B,m.w*T-x),H=Math.min(B,m.h*T-y),k=x+","+y;fila.set(wid+"|"+k,d=>{if(d)poe(x,y,W,H,d.b);ok();});w.postMessage({id:wid,k,x,y,w:W,h:H});})));}
      else for(const [x,y] of L){const W=Math.min(B,m.w*T-x),H=Math.min(B,m.h*T-y);poe(x,y,W,H,root.hhWorldGround.paint(m,x,y,W,H).buffer);await new Promise(r=>setTimeout(r,8));}
      await eng.folhas(m);pecas();})().catch(e=>{console.warn("mapa:",e);o.pronta=1;avisa();});
    return o;
  }
  /* névoa do que falta explorar: nuvem em pontos, com a borda comida */
  const ruido=(x,y)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],macio=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return(ruido(a,b)*(1-p)+ruido(a+1,b)*p)*(1-q)+(ruido(a,b+1)*(1-p)+ruido(a+1,b+1)*p)*q;};
  /* ant: a névoa de antes, da mesma área. Só refaz em volta dos pedaços que acabaram de ser vistos: a névoa inteira dava um tranco ao explorar. */
  function nevoa(m,seen,ant){const q=2,W=m.w*S/q,H=m.h*S/q,sw=m.sw,sh=Math.ceil(m.h/8),B=8*S/q,c=ant||novo(W,H),g=c.getContext("2d");let x0=0,y0=0,x1=W,y1=H;
    if(ant){const N=Object.keys(seen).filter(k=>seen[k]&&!ant.vi.has(+k)).map(Number);if(!N.length)return c;const X=N.map(k=>k%sw),Y=N.map(k=>Math.floor(k/sw));x0=Math.max(0,(Math.min(...X)-1)*B);y0=Math.max(0,(Math.min(...Y)-1)*B);x1=Math.min(W,(Math.max(...X)+2)*B);y1=Math.min(H,(Math.max(...Y)+2)*B);}
    c.vi=new Set(Object.keys(seen).filter(k=>seen[k]).map(Number));const w=Math.max(1,x1-x0),im=g.createImageData(w,Math.max(1,y1-y0)),d=im.data,v=(x,y)=>x<0||y<0||x>=sw||y>=sh?0:seen[y*sw+x]?1:0;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const fx=x/B-.5,fy=y/B-.5,ix=Math.floor(fx),iy=Math.floor(fy),a=fx-ix,b=fy-iy,s=(v(ix,iy)*(1-a)+v(ix+1,iy)*a)*(1-b)+(v(ix,iy+1)*(1-a)+v(ix+1,iy+1)*a)*b,n=ruido(x>>2,y>>2)*.18+ruido(x,y)*.14;if(s+n>.52)continue;const i=((y-y0)*w+x-x0)*4,f=macio(x/26,y/15)*.62+macio(x/11+9,y/7)*.38+(BAY[(y&3)*4+(x&3)]/16-.5)*.1,t=s+n>.34?3:f>.64?2:f>.47?1:0,C=[[26,30,56],[34,39,70],[44,50,86],[74,82,128]][t];d[i]=C[0];d[i+1]=C[1];d[i+2]=C[2];d[i+3]=t===3&&(x+y)%2?150:255;}g.putImageData(im,x0,y0);return c;}

  /* ---------- uma vista com zoom e arrasto ---------- */
  function vista(cv,o){
    const g=cv.getContext("2d");let z=2,cx=0,cy=0,W=0,H=0,raf=0,viva=1,alvo=null;const V={m:null,mi:null,nev:null};
    const dpr=()=>Math.min(2,root.devicePixelRatio||1),fit=()=>Math.min(W/(V.m.w*S),H/(V.m.h*S));
    const lim=()=>{const a=W/2/z/S,b=H/2/z/S;cx=V.m.w<=a*2?V.m.w/2:Math.max(a-2,Math.min(V.m.w-a+2,cx));cy=V.m.h<=b*2?V.m.h/2:Math.max(b-2,Math.min(V.m.h-b+2,cy));};
    const tela=(x,y)=>[(x-cx)*S*z+W/2,(y-cy)*S*z+H/2],mapa=(X,Y)=>[(X-W/2)/z/S+cx,(Y-H/2)/z/S+cy];
    function mede(){const r=cv.getBoundingClientRect();if(!r.width)return false;const k=dpr();W=r.width;H=r.height;const a=Math.round(W*k),b=Math.round(H*k);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;}return true;}
    function des(){raf=0;if(!viva||!V.m||!mede())return;const k=dpr(),t=performance.now()/1000;if(alvo){const q=lite()?1:.2;z+=(alvo[2]-z)*q;cx+=(alvo[0]-cx)*q;cy+=(alvo[1]-cy)*q;if(Math.abs(alvo[2]-z)<.01&&Math.hypot(alvo[0]-cx,alvo[1]-cy)<.05){[cx,cy,z]=alvo;alvo=null;}}lim();
      g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;g.fillStyle="#1e223e";g.fillRect(0,0,W,H);const [X,Y]=tela(0,0),gr=S*8*z;g.fillStyle="#282e50";for(let x=(X%gr+gr)%gr;x<W;x+=gr)for(let y=0;y<H;y+=8)g.fillRect(x|0,y,2,4);for(let y=(Y%gr+gr)%gr;y<H;y+=gr)for(let x=0;x<W;x+=8)g.fillRect(x,y|0,4,2);
      const w=V.m.w*S*z,h=V.m.h*S*z;g.fillStyle="#120c20";g.fillRect(X-5,Y-5,w+10,h+10);g.fillStyle="#c8963c";g.fillRect(X-3,Y-3,w+6,h+6);g.drawImage(V.mi.c,X,Y,w,h);if(V.nev)g.drawImage(V.nev,X,Y,w,h);
      o.desenha?.({g,tela,z,t,W,H,V});if(alvo||o.vivo?.())pede(alvo||!lite()?0:400);}
    let tm=0;function pede(ms=0){if(raf||!viva)return;if(ms){clearTimeout(tm);tm=setTimeout(()=>{if(!raf&&viva)raf=requestAnimationFrame(des);},ms);}else raf=requestAnimationFrame(des);}
    const zoom=(n,X=W/2,Y=H/2)=>{const a=mapa(X,Y),lo=Math.min(fit()*.96,1),nz=Math.max(lo,Math.min(6,n));z=nz;alvo=null;cx=a[0]-(X-W/2)/z/S;cy=a[1]-(Y-H/2)/z/S;pede();};
    /* dedo e mouse */
    const P=new Map();let ini=null,mexeu=0;
    cv.addEventListener("pointerdown",e=>{cv.setPointerCapture?.(e.pointerId);P.set(e.pointerId,[e.offsetX,e.offsetY]);mexeu=P.size>1?9:0;ini={cx,cy,z,p:[...P.values()].map(q=>[...q])};alvo=null;e.preventDefault();cv.focus?.({preventScroll:true});});
    cv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId)){o.passa?.(...mapa(e.offsetX,e.offsetY),e.offsetX,e.offsetY);return;}P.set(e.pointerId,[e.offsetX,e.offsetY]);const A=[...P.values()];if(A.length===1&&ini.p.length===1){const dx=A[0][0]-ini.p[0][0],dy=A[0][1]-ini.p[0][1];mexeu=Math.max(mexeu,Math.hypot(dx,dy));if(mexeu>5){cx=ini.cx-dx/z/S;cy=ini.cy-dy/z/S;cv.classList.add("arr");pede();}}else if(A.length>1&&ini.p.length>1){const d=q=>Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);zoom(ini.z*d(A)/Math.max(10,d(ini.p)),(A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2);mexeu=9;}});
    const solta=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);cv.classList.remove("arr");if(!P.size&&mexeu<=5&&e.type==="pointerup")o.clica?.(...mapa(e.offsetX,e.offsetY),e.offsetX,e.offsetY);if(P.size)ini={cx,cy,z,p:[...P.values()].map(q=>[...q])};};cv.addEventListener("pointerup",solta);cv.addEventListener("pointercancel",solta);cv.addEventListener("pointerleave",()=>o.passa?.(-99,-99,0,0));
    cv.addEventListener("wheel",e=>{e.preventDefault();e.stopPropagation();zoom(z*(e.deltaY<0?1.25:.8),e.offsetX,e.offsetY);},{passive:false});
    const ro=new ResizeObserver(()=>pede());ro.observe(cv);
    return Object.assign(V,{tela,mapa,pede,zoom,get z(){return z;},abre(m,mi,nev,foco){V.m?.__ma&&0;if(V.mi)V.mi.ouve.delete(pede);V.m=m;V.mi=mi;V.nev=nev;mi.ouve.add(pede);mede();const f=fit();z=foco&&foco[2]?foco[2]:Math.max(Math.min(4,f*.96),Math.min(2,Math.max(1,f)));cx=foco?foco[0]:m.w/2;cy=foco?foco[1]:m.h/2;alvo=null;pede();},vai(x,y,nz){alvo=[x+.5,y+.5,nz||Math.max(z,2)];pede();},mexe(a,b){cx+=a/z;cy+=b/z;alvo=null;pede();},fim(){viva=0;ro.disconnect();V.mi?.ouve.delete(pede);}});
  }
  const pin=(g,ic,X,Y,e=2,pulo=0)=>{const w=ic.width*e;g.globalAlpha=.35;g.fillStyle="#120c20";g.fillRect(Math.round(X-w*.3),Math.round(Y+w*.4),Math.round(w*.6),3);g.globalAlpha=1;g.drawImage(ic,Math.round(X-w/2),Math.round(Y-w/2-pulo),w,ic.height*e);};
  const placa=(g,t,X,Y,cor="#fff8e0")=>{g.font='800 12px "Inter",system-ui,sans-serif';g.textAlign="center";const w=Math.ceil(g.measureText(t).width)+12;X=Math.max(w/2+6,Math.min((g.canvas.width/(g.getTransform().a||1))-w/2-6,X));g.fillStyle="#120c20";g.fillRect(Math.round(X-w/2)-2,Y-2,w+4,20);g.fillStyle="#2a2048";g.fillRect(Math.round(X-w/2),Y,w,16);g.fillStyle=cor;g.fillText(t,Math.round(X),Y+12);};

  /* ---------- o mapa do jogador ---------- */
  API.monta=E=>{
    const {el,mini:box,H}=E;box.innerHTML='<button type="button" class="ma8-m" aria-label="Abrir o mapa grande"><canvas></canvas><i>N</i><u></u></button>';const cv=box.querySelector("canvas"),g=cv.getContext("2d");let sujo=1,nev=null,nevM=null,tt=0,big=null,cab={};
    const m=()=>E.m,chale=q=>q.region==="chale",visto=(q,x,y)=>{if(!q.area||q.kind==="in")return true;const s=H().seen?.(q)||{};return !!s[(y>>3)*q.sw+(x>>3)];};
    const nome=id=>{const q=E.map(id);return q&&(!H().known||H().known(q.region)||q.kind==="in")?q.name:"";};
    let rasM=null,ras=null;const arte=q=>q.casa?{c:rasa(q),ouve:new Set(),pronta:1}:miniatura(q,E);
    function rasa(q){if(rasM===q&&!sujo)return ras;rasM=q;const c=novo(q.w*S,q.h*S),G=c.getContext("2d");for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const k=y*q.w+x;G.fillStyle=q.warps.has(k)?"#ff4a5c":q.tall[k]?"#3f8f42":q.solid[k]&&q.mat[k]!==1?"#54607a":E.MC[q.mat[k]];G.fillRect(x*S,y*S,S,S);}return ras=c;}
    const neb=q=>{if(!q.area||q.kind==="in"||!q.sec)return null;if(nevM!==q||sujo){nev=nevoa(q,H().seen?.(q)||{},nevM===q?nev:null);nevM=q;sujo=0;}return nev;};
    const head=(k,f)=>{if(cab[k])return cab[k];const s=f();return s?cab[k]=cabeca(s):null;},eu=()=>{const l=H().look?.()||"ranger";return head("t:"+l,()=>root.hhTrainerSprites?.canvas(l,"down",0));};
    const npc=n=>n.skin?head("t:"+n.skin,()=>root.hhTrainerSprites?.canvas(n.skin,"down",0)):head("n:"+n.id,()=>{const r=E.npcRow(n.id),f=E.npcs;if(r<0||!f.naturalWidth)return null;const c=novo(32,48);c.getContext("2d").drawImage(f,0,r*48,32,48,0,0,32,48);return c;});
    const marca=()=>{const q=H().marcador?.();return q&&q.map===m().id?q:null;},extra=()=>H().noMapa?.(m())||[];
    function lista(){const q=m(),o=marcas(q,nome).filter(a=>visto(q,Math.round(a.x),Math.round(a.y))||a.c==="lugar"&&!q.area).filter(a=>a.t!=="raid"||H().used?.(q,"raid",a.x,a.y)).filter(a=>a.t!=="boss"||!!H().boss?.(q));
      const EX=extra().map(a=>({...a}));for(const n of E.gente())if(!n.kid&&visto(q,n.x,n.y)){const e=EX.find(a=>a.x===n.x&&a.y===n.y);if(e){e.cara=e.ref=n;continue;}o.push({c:"gente",i:"gente",n:H().npcName?.(n)||(n.tr?.name)||({enfermeira:"Enfermeira",vendedor:"Vendedor",guarda:"Guarda"})[n.id]||"Morador",x:n.x,y:n.y,cara:n,ref:n,nm:!!(H().npcName?.(n)||n.tr)});}
      for(const a of EX)o.push({c:"missao",i:a.i||"alvo",n:a.n,x:a.x,y:a.y,cara:a.cara});for(const a of E.outros())if(a.map===q.id)o.push({c:"amigo",i:"gente",n:a.name,x:a.x,y:a.y,look:a.look,ref:a});const k=marca();if(k)o.push({c:"missao",i:"marca",n:"Seu marcador",x:k.x,y:k.y,mk:1});return o;}
    const fig=a=>a.cara?npc(a.cara):a.look?head("t:"+a.look,()=>root.hhTrainerSprites?.canvas(a.look,"down",0)):icone(a.i);

    /* ---------- mapinha ---------- */
    /* A lista e a porcentagem mudam pouco: são refeitas duas vezes por segundo. O desenho acompanha cada quadro do jogo.
       O chão anda em pixels inteiros da tela, e os ícones presos a ele andam junto: sem isso tudo treme. */
    let tam=[0,0],cache=null,cT=-9,cM=null;new ResizeObserver(e=>{const q=e[0].contentRect;tam=[q.width,q.height];}).observe(cv);
    function pequeno(t){
      const q=m(),[W,Hh]=tam;if(!q||!W)return;const k=Math.min(2,root.devicePixelRatio||1);if(cv.width!==Math.round(W*k)||cv.height!==Math.round(Hh*k)){cv.width=Math.round(W*k);cv.height=Math.round(Hh*k);}
      if(!cache||cM!==q||t<cT||t-cT>.5){cache=lista();cT=t;cM=q;const v=H().seen?.(q)||{},s=q.area&&q.sec?Math.round(100*q.sec.filter(i=>v[i]).length/Math.max(1,q.sec.length)):-1,u=box.querySelector("u"),tx=s>=0?s+"%":"";if(u.textContent!==tx)u.textContent=tx;}
      const P=E.P,px=P.px/T+.5,py=P.py/T+.5,z=q.w*S<W*.7?Math.min(3,Math.floor(Math.min(W/(q.w*S),Hh/(q.h*S)))||1):1,e=S*z,a=W/2/e,b=Hh/2/e,cx=q.w<=a*2?q.w/2:Math.max(a,Math.min(q.w-a,px)),cy=q.h<=b*2?q.h/2:Math.max(b,Math.min(q.h-b,py)),rd=n=>Math.round(n*k)/k,ox=rd(W/2-cx*e),oy=rd(Hh/2-cy*e),X=(x,y)=>[ox+x*e,oy+y*e];
      g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;g.fillStyle="#1e223e";g.fillRect(0,0,W,Hh);
      /* só o pedaço que aparece */
      const u0=Math.max(0,Math.floor(-ox/z)),v0=Math.max(0,Math.floor(-oy/z)),uw=Math.min(q.w*S-u0,Math.ceil(W/z)+2),vh=Math.min(q.h*S-v0,Math.ceil(Hh/z)+2),poe=c=>g.drawImage(c,u0,v0,uw,vh,ox+u0*z,oy+v0*z,uw*z,vh*z);poe(arte(q).c);const n=neb(q);if(n)poe(n);
      const fora=[];for(const o of cache){if(o.c==="gente"&&!o.nm)continue;const v=o.ref,[x,y]=v&&Number.isFinite(v.px)?X(v.px/T+.5,v.py/T+.5):X(o.x+.5,o.y+.5),f=fig(o);if(!f)continue;if(x<7||y<7||x>W-7||y>Hh-7){if(o.c==="missao"||o.c==="amigo")fora.push([x,y,o]);continue;}const w=f.width>11?16:11;g.drawImage(f,rd(x-w/2),rd(y-w/2),w,w);}
      for(const [x,y,o] of fora){const dx=x-W/2,dy=y-Hh/2,f=Math.min((W/2-9)/Math.abs(dx||1e-6),(Hh/2-9)/Math.abs(dy||1e-6)),A=rd(W/2+dx*f),B=rd(Hh/2+dy*f);g.fillStyle="#120c20";g.fillRect(A-6,B-6,12,12);g.fillStyle=o.c==="amigo"?"#5cd8ff":o.mk?"#e05048":"#ffd84c";g.fillRect(A-4,B-4,8,8);}
      /* o jogador sai da câmera sem arredondar: no meio do mapinha ele fica parado de verdade */
      const x=rd((px-cx)*e+W/2),y=rd((py-cy)*e+Hh/2),pu=lite()?0:(t*.7)%1;g.strokeStyle=`rgba(255,240,170,${(1-pu)*.9})`;g.lineWidth=2;const R=9+pu*9;g.strokeRect(rd(x-R),rd(y-R),rd(R*2),rd(R*2));const f=eu();g.fillStyle="#120c20";g.fillRect(x-10,y-10,20,20);g.fillStyle="#ffd84c";g.fillRect(x-9,y-9,18,18);if(f)g.drawImage(f,x-8,y-8,16,16);
      const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir]||[0,1];g.fillStyle="#120c20";g.fillRect(x+D[0]*12-4,y+D[1]*12-4,8,8);g.fillStyle="#fff8e0";g.fillRect(x+D[0]*12-2,y+D[1]*12-2,4,4);
    }
    box.addEventListener("click",e=>{e.stopPropagation();abre();});

    /* ---------- mapa grande ---------- */
    let sel=null,hov=null;const des1=new Set();
    function abre(){
      if(big||!m()||E.ocupado())return;E.para();const q=m();big=document.createElement("div");big.className="ma8";big.setAttribute("role","dialog");big.setAttribute("aria-label","Mapa da área");const s=q.area&&q.sec?Math.round(100*q.sec.filter(i=>(H().seen?.(q)||{})[i]).length/Math.max(1,q.sec.length)):-1;
      big.innerHTML=`<header><div><b>${esc(q.name)}</b>${s>=0?`<span class="ma8-p" title="Área explorada"><i style="width:${s}%"></i></span><small>${s}% explorado</small>`:""}</div><label class="ma8-t"><input type="checkbox" ${quer?"checked":""}><span>Mapinha na tela</span></label><button type="button" data-k="x" aria-label="Fechar">✕</button></header>
        <div class="ma8-v"><canvas tabindex="0" aria-label="Mapa: arraste para mover, use a roda para aproximar"></canvas><div class="ma8-z"><button type="button" data-k="+" aria-label="Aproximar">+</button><button type="button" data-k="-" aria-label="Afastar">−</button><button type="button" data-k="eu" aria-label="Onde estou"><img src="${icUrl("marca")}" alt="" hidden><b>Eu</b></button></div><div class="ma8-c" hidden></div></div>
        <aside><nav>${CAT.map(([k,n])=>`<button type="button" data-f="${k}" aria-pressed="true">${n}</button>`).join("")}</nav><ul></ul></aside>`;
      el.append(big);const c2=big.querySelector("canvas");
      const vivos=()=>lista().filter(a=>!des1.has(a.c)),acha=(x,y,X,Y)=>{let b=null,bd=18;for(const a of vivos()){if(!fig(a))continue;const [A,B]=v.tela(a.x+.5,a.y+.5),d=Math.hypot(A-X,B-Y);if(d<bd){bd=d;b=a;}}return b;};
      const v=vista(c2,{vivo:()=>!!big,clica(x,y,X,Y){const a=acha(x,y,X,Y);cartao(a||{x:Math.floor(x),y:Math.floor(y),chao:1});},passa(x,y,X,Y){const a=x<-50?null:acha(x,y,X,Y);if(a!==hov){hov=a;c2.classList.toggle("mao",!!a);}},
        desenha({g,tela,z,t}){const L=vivos().sort((a,b)=>a.y-b.y||(a.c==="missao")-(b.c==="missao")),N=[];for(const a of L){const f=fig(a);if(!f)continue;if(a.c==="gente"&&!a.nm&&z<1.6)continue;const [X,Y]=tela(a.x+.5,a.y+.5),on=hov&&hov.x===a.x&&hov.y===a.y&&hov.n===a.n||sel&&sel.x===a.x&&sel.y===a.y,e=f.width>11?on?1.75:1.5:on?2.5:2,pu=a.c==="missao"&&!lite()?Math.round(Math.abs(Math.sin(t*3+a.x))*4):0;pin(g,f,X,Y,e,pu);if(on||a.c==="saida"&&z>=1.4||a.c==="amigo")N.push([on,a.n,X,Math.round(Y+15),a.c==="amigo"?"#8ce4ff":a.c==="missao"?"#ffe48c":"#fff8e0"]);}
          const P=E.P,[X,Y]=tela(P.px/T+.5,P.py/T+.5),p=lite()?0:(t*1.1)%1,R=14+p*16,f=eu();g.strokeStyle=`rgba(255,236,150,${1-p})`;g.lineWidth=3;g.strokeRect(Math.round(X-R),Math.round(Y-R),Math.round(R*2),Math.round(R*2));g.fillStyle="#120c20";g.fillRect(Math.round(X-15),Math.round(Y-15),30,30);g.fillStyle="#ffd84c";g.fillRect(Math.round(X-13),Math.round(Y-13),26,26);if(f)g.drawImage(f,Math.round(X-12),Math.round(Y-12),24,24);
          for(const [,...q] of N.sort((a,b)=>!!a[0]-!!b[0]))placa(g,...q);
          if(sel?.chao){const [A,B]=tela(sel.x,sel.y),w=S*z;g.strokeStyle="#ffe48c";g.lineWidth=3;g.strokeRect(A,B,w,w);}}});
      big._v=v;if(chale(q))mini.delete((q.id||"m")+(q.vn||""));/* o Chalé muda: desenha de novo ao abrir */v.abre(q,arte(q),neb(q),[E.P.px/T,E.P.py/T]);
      const ul=big.querySelector("ul");const enche=()=>{const L=lista().filter(a=>!des1.has(a.c)&&(a.c!=="gente"||a.nm));ul.innerHTML=CAT.map(([k,n])=>{const A=L.filter(a=>a.c===k).sort((a,b)=>a.n.localeCompare(b.n));return A.length?`<li class="h">${n}</li>`+A.map(a=>{const f=fig(a);return `<li><button type="button" data-l="${L.indexOf(a)}"><img src="${f?f.toDataURL():icUrl("casa")}" alt=""><span>${esc(a.n)}</span><small>${(n=>n+(n===1?" passo":" passos"))(Math.round(Math.hypot(a.x-E.P.x,a.y-E.P.y)))}</small></button></li>`;}).join(""):"";}).join("")||'<li class="v">Nada descoberto aqui ainda. Explore para preencher o mapa.</li>';big._L=L;};enche();
      function cartao(a){sel=a;const b=big.querySelector(".ma8-c"),q=m(),seen=visto(q,Math.round(a.x),Math.round(a.y));if(a.x<0||a.y<0||a.x>=q.w||a.y>=q.h){sel=null;b.hidden=true;return;}const d=Math.round(Math.hypot(a.x-E.P.x,a.y-E.P.y)),mk=marca();
        b.innerHTML=`<div><b>${esc(a.chao?seen?"Este ponto":"Ainda não explorado":a.n)}</b><small>${d?`a ${d} passo${d>1?"s":""} de você`:"você está aqui"}</small></div><button type="button" class="ok" data-k="ir" ${d&&seen?"":"disabled"}>Ir até aqui</button><button type="button" data-k="mk">${mk&&(a.mk||mk.x===a.x&&mk.y===a.y)?"Tirar o marcador":"Pôr marcador"}</button>`;b.hidden=false;v.pede();}
      big.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b)return;const d=b.dataset;E.sfx("select");if(d.f){des1.has(d.f)?des1.delete(d.f):des1.add(d.f);b.setAttribute("aria-pressed",!des1.has(d.f));enche();v.pede();}
        else if(d.l!=null){const a=big._L[+d.l];cartao(a);v.vai(a.x,a.y,Math.max(2.4,v.z));}else if(d.k==="x")fecha();else if(d.k==="+")v.zoom(v.z*1.4);else if(d.k==="-")v.zoom(v.z/1.4);else if(d.k==="eu")v.vai(E.P.x,E.P.y,3);
        else if(d.k==="ir"){const a=sel;fecha();if(!E.irPara(Math.round(a.x),Math.round(a.y)))H().aviso?.("Não achei um caminho a pé até lá.");}
        else if(d.k==="mk"){const k=marca();H().marca?.(k&&(sel.mk||k.x===sel.x&&k.y===sel.y)?null:{map:m().id,x:Math.round(sel.x),y:Math.round(sel.y)});enche();cartao(sel);}});
      big.querySelector("input").addEventListener("change",e=>{mostra(e.target.checked);});for(const t of ["pointerdown","pointerup","wheel"])big.addEventListener(t,e=>e.stopPropagation(),{passive:true});c2.focus({preventScroll:true});E.sfx("page");
    }
    function fecha(){if(!big)return;big._v.fim();big.remove();big=null;sel=hov=null;E.foco();}
    function tecla(e){const k=e.key,v=big?._v;if(!v)return;if(k==="Escape"||/^m$/i.test(k)){e.preventDefault();e.stopPropagation();fecha();return;}const D={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[k];if(D&&!e.target.closest?.("aside")){e.preventDefault();v.mexe(...D);}else if(k==="+"||k==="=")v.zoom(v.z*1.3);else if(k==="-")v.zoom(v.z/1.3);}
    let quer=true;const sem=()=>!!m()?.semMapa;
    function mostra(v){quer=!!v;box.hidden=!v||sem();try{localStorage.setItem("hh-mapinha",v?"1":"0");}catch(e){}if(v)tt=0;}
    try{const s=localStorage.getItem("hh-mapinha");quer=s===null?matchMedia("(min-width:861px)").matches:s==="1";box.hidden=!quer;}catch(e){}
    return {sujo(){sujo=1;if(big){big._v.nev=neb(m());big._v.pede();}},muda(){sujo=1;cache=null;if(big)fecha();box.hidden=!quer||sem();},tique(t){if(box.hidden||big)return;if(lite()&&t-tt<(E.P.mv?.033:.25)&&t>=tt)return;tt=t;pequeno(t);},abre,fecha,tecla,mostra,troca(){if(big)fecha();else if(sem()){E.sfx("error");H().aviso?.("O mapa não mostra nada aqui dentro.");}else abre();},get on(){return !!big;},get mini(){return !box.hidden;}};
  };

  /* recorte da miniatura em volta de um lugar, com o alfinete (o criador de missões usa) */
  API.retrato=(E,em,w,h,pronto)=>{const m=E.map(em.map);if(!m)return;m.id=m.id||em.map;const mi=miniatura(m,E),f=()=>{if(!mi.pronta)return;mi.ouve.delete(f);const c=novo(w,h),g=c.getContext("2d"),X=Math.max(0,Math.min(Math.max(0,mi.c.width-w),Math.round(em.x*S+3-w/2))),Y=Math.max(0,Math.min(Math.max(0,mi.c.height-h),Math.round(em.y*S+3-h/2)));g.fillStyle="#1e223e";g.fillRect(0,0,w,h);const ox=Math.max(0,(w-mi.c.width)>>1),oy=Math.max(0,(h-mi.c.height)>>1);g.drawImage(mi.c,X,Y,w,h,ox,oy,w,h);g.drawImage(icone("marca"),em.x*S-X+ox+1,em.y*S-Y+oy-8);pronto(c);};mi.ouve.add(f);f();};
  /* um quadrado livre qualquer do mapa, longe das bordas */
  API.sorteia=(m,r=Math.random)=>{const L=[];for(let y=3;y<m.h-3;y++)for(let x=3;x<m.w-3;x++)if(livre(m,x,y)&&!m.tall[y*m.w+x])L.push([x,y]);return L.length?L[Math.floor(r()*L.length)]:null;};
  /* ---------- escolher um lugar em qualquer mapa ---------- */
  API.escolhe=({E,regioes,mapas,em,cara,titulo,pisa=false,fim})=>{
    /* regioes [[id,nome]] · mapas(reg) → [[id,nome]] · cara: canvas de quem vai ficar ali · pisa: o jogador chega em cima (sem direção) */
    const d=document.createElement("div");d.className="ma8 esc";d.setAttribute("role","dialog");d.setAttribute("aria-label",titulo);let id=em?.map||"",pos=em?{x:em.x,y:em.y,d:em.d||"down"}:null,hov=null,S2=[];
    const OK=(m,x,y)=>livre(m,x,y)||em&&m.id===em.map&&x===em.x&&y===em.y;
    d.innerHTML=`<header><div><b>${esc(titulo)}</b></div><button type="button" data-k="x" aria-label="Fechar">✕</button></header><div class="ma8-v"><canvas tabindex="0"></canvas><div class="ma8-z"><button type="button" data-k="+" aria-label="Aproximar">+</button><button type="button" data-k="-" aria-label="Afastar">−</button></div><div class="ma8-c" hidden></div></div><aside><input type="search" placeholder="Procurar um mapa" aria-label="Procurar um mapa"><ul></ul></aside>`;
    (document.fullscreenElement||document.body).append(d);const c=d.querySelector("canvas"),ul=d.querySelector("ul"),bar=d.querySelector(".ma8-c"),f=cara?cabeca(cara):icone("alvo"),DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    const nome=i=>E.map(i)?.name||"";
    const v=vista(c,{vivo:()=>d.isConnected,passa(x,y){hov=x<0?null:[Math.floor(x),Math.floor(y)];v.pede();},clica(x,y){const m=v.m,p=perto(m,Math.floor(x),Math.floor(y),OK);if(!p){aviso("Aqui não cabe ninguém. Toque num lugar aberto.");return;}pos={x:p[0],y:p[1],d:pos?.d||"down"};E.sfx("select");barra();},
      desenha({g,tela,z,t}){const m=v.m,N=[];for(const a of marcas(m,nome)){if(a.c==="achado"&&z<1.5)continue;const [X,Y]=tela(a.x+.5,a.y+.5);pin(g,icone(a.i),X,Y,2);if(z>=1.3&&a.c!=="achado")N.push([a.n,X,Math.round(Y+15)]);}for(const q of N)placa(g,...q);
        for(const n of m.npcs){const [X,Y]=tela(n.x+.5,n.y+.5);g.fillStyle="#120c20";g.fillRect(X-5,Y-5,10,10);g.fillStyle="#8cd0ff";g.fillRect(X-3,Y-3,6,6);}
        if(hov&&m){const ok=OK(m,...hov),[A,B]=tela(...hov),w=S*z;g.strokeStyle=ok?"#a8f08c":"#ff8c78";g.lineWidth=2;g.strokeRect(A,B,w,w);}
        if(pos){const [X,Y]=tela(pos.x+.5,pos.y+.5),p=lite()?0:(t*1.2)%1,R=16+p*18;g.strokeStyle=`rgba(255,228,120,${1-p})`;g.lineWidth=3;g.strokeRect(X-R,Y-R,R*2,R*2);g.fillStyle="#120c20";g.fillRect(X-17,Y-17,34,34);g.fillStyle="#ffd84c";g.fillRect(X-15,Y-15,30,30);g.drawImage(f,Math.round(X-14),Math.round(Y-14),28,28);if(!pisa){const [a,b]=DV[pos.d];g.fillStyle="#120c20";g.fillRect(X+a*24-6,Y+b*24-6,12,12);g.fillStyle="#fff8e0";g.fillRect(X+a*24-4,Y+b*24-4,8,8);}}}});
    let av=0;const aviso=t=>{bar.hidden=false;bar.innerHTML=`<div><b>${esc(t)}</b></div>`;clearTimeout(av);av=setTimeout(barra,1800);};
    function barra(){clearTimeout(av);if(!v.m){bar.hidden=true;return;}bar.hidden=false;bar.innerHTML=pos?`<div><b>${esc(nome(id))}</b><small>${pisa?"o jogador precisa chegar aqui":"quem fica aqui olha para"}</small></div>${pisa?"":`<span class="ma8-d">${[["up","▲"],["left","◀"],["down","▼"],["right","▶"]].map(([k,s])=>`<button type="button" data-d="${k}" aria-pressed="${pos.d===k}" aria-label="${k}">${s}</button>`).join("")}</span>`}<button type="button" class="ok" data-k="ok">Usar este lugar</button>`:"<div><b>Toque no mapa para escolher o lugar</b></div>";v.pede();}
    function carrega(i,foco){id=i;const m=E.map(i);if(!m)return;m.id=m.id||i;if(!em||em.map!==i||!foco)pos=foco?pos:null;S2=sugere(m,nome);v.abre(m,miniatura(m,E),null,foco&&pos?[pos.x,pos.y,2.5]:null);lista();barra();}
    const nor=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();let busca="";
    function lista(){const q=nor(busca),y=ul.scrollTop;ul.innerHTML=(id&&S2.length&&!q?`<li class="h">Lugares prontos em ${esc(nome(id))}</li>${S2.map((a,i)=>`<li><button type="button" data-s="${i}"><img src="${icUrl("marca")}" alt=""><span>${esc(a.n)}</span></button></li>`).join("")}`:"")+regioes.map(([r,n])=>{const L=mapas(r).filter(z=>!q||nor(z[1]+" "+n).includes(q));return L.length?`<li class="h">${esc(n)}</li>`+L.map(([i,a])=>`<li><button type="button" data-m="${i}" aria-pressed="${i===id}"><img src="${icUrl(RX.find(t=>t[0].test(i))?.[1]||(/casa/.test(i)?"casa":"norte"))}" alt=""><span>${esc(a)}</span></button></li>`).join(""):"";}).join("");ul.scrollTop=y;}
    const fecha=r=>{v.fim();d.remove();removeEventListener("keydown",tk,true);fim(r);},tk=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fecha(null);}else if(!/^(INPUT)$/.test(e.target?.tagName||""))e.stopPropagation();};addEventListener("keydown",tk,true);
    d.querySelector("input").addEventListener("input",e=>{busca=e.target.value;ul.scrollTop=0;lista();});
    d.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b)return;const k=b.dataset;E.sfx("select");if(k.k==="x")fecha(null);else if(k.k==="+")v.zoom(v.z*1.4);else if(k.k==="-")v.zoom(v.z/1.4);else if(k.d){pos.d=k.d;barra();}else if(k.m){if(k.m!==id)carrega(k.m);ul.scrollTop=0;}else if(k.s!=null){const a=S2[+k.s];pos={x:a.x,y:a.y,d:pos?.d||"down"};v.vai(a.x,a.y,2.6);barra();}else if(k.k==="ok"&&pos)fecha({map:id,x:pos.x,y:pos.y,d:pos.d});});
    lista();if(id||em)carrega(id,!!em);return d;
  };
})(typeof window!=="undefined"?window:globalThis);
