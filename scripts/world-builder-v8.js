/* ============================================================
   V8 — Mundo: construtor de mapas. Pinta material/altura, põe construções,
   árvores, moradores e passagens, e calcula por onde dá para andar.
   Também roda no Node (tests/world-maps.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const G=root.hhWorldGround||(node?require("./world-ground-v8.js"):null),A=root.hhWorldAtlas||(node?require("./world-atlas-data.js"):null);
  const M=G.MAT;
  const TALL={tg:1,tr:2,ts:3,tv:4,gv:5,gs:6,mist:7,tk:8,td:9,tn:10,gl:11,tf:12},TALL_NAME=["","tg","tr","ts","tv","gv","gs","mist","tk","td","tn","gl","tf"],TALL_K=["","grass","grass","snow","flower","cave","snow","cave","water","sand","tech","lava","grass"];
  const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  function Builder(id,o){
    const w=o.w,h=o.h,n=w*h,r=G.rng(o.seed||id.split("").reduce((a,c)=>a*31+c.charCodeAt(0)|0,7));
    const m={id,name:o.name,region:o.region,area:o.area||null,w,h,biome:o.biome,kind:o.kind||"out",icy:!!o.icy,mood:o.mood||"",mat:new Uint8Array(n).fill(M[o.base]),lvl:new Uint8Array(n),fs:new Uint8Array(n),stair:new Uint8Array(n),
      solid:new Uint8Array(n),tall:new Uint8Array(n),ledge:new Uint8Array(n),objs:[],npcs:[],warps:new Map(),acts:new Map(),items:[],boss:null,maxLvl:0,spawn:o.spawn||null,title:o.title||"",falls:[],lights:[],wet:new Uint8Array(n),dives:new Map(),beams:[]};
    const keep=new Uint8Array(n),K=(x,y)=>y*w+x,ok=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
    const each=(x,y,a,b,f)=>{for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)if(ok(i,j))f(K(i,j),i,j);};
    const nA=G.pnoise(24,(o.seed||3)+17),nz=(x,y)=>nA[((y*5)%192)*192+((x*5)%192)];
    const b={m,r,w,h,K,ok,keep,each:(...a)=>{each(...a);return b;},
      R:(a,c)=>a+Math.floor(r()*(c-a+1)),
      pick:a=>a[Math.floor(r()*a.length)],
      fill(x,y,a,c,mat,k=0){each(x,y,a,c,i=>{m.mat[i]=M[mat];if(k)keep[i]=1;});return b;},
      blob(cx,cy,rx,ry,mat,rough=.5,k=0,only=null){each(Math.floor(cx-rx-2),Math.floor(cy-ry-2),Math.ceil(rx*2+5),Math.ceil(ry*2+5),(i,x,y)=>{if(((x-cx)/rx)**2+((y-cy)/ry)**2+(nz(x,y)-.5)*rough*2<1&&(!only||only(i,x,y))){m.mat[i]=M[mat];if(k)keep[i]=1;}});return b;},
      /* caminho por pontos, em linhas retas ou diagonais */
      path(pts,wd,mat,k=1){for(let q=1;q<pts.length;q++){const [x0,y0]=pts[q-1],[x1,y1]=pts[q],s=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2;for(let t=0;t<=s;t++){const x=Math.round(x0+(x1-x0)*t/s-(wd-1)/2),y=Math.round(y0+(y1-y0)*t/s-(wd-1)/2);each(x,y,wd,wd,i=>{if(mat)m.mat[i]=M[mat];if(k)keep[i]=1;});}}return b;},
      level(x,y,a,c,l,style=null){each(x,y,a,c,i=>{m.lvl[i]=l;if(style!==null)m.fs[i]=style;});m.maxLvl=Math.max(m.maxLvl,l);return b;},
      hill(cx,cy,rx,ry,l,rough=.3){each(Math.floor(cx-rx-2),Math.floor(cy-ry-2),Math.ceil(rx*2+5),Math.ceil(ry*2+5),(i,x,y)=>{if(Math.pow(Math.abs(x-cx)/rx,2.6)+Math.pow(Math.abs(y-cy)/ry,2.6)+(nz(x,y)-.5)*rough<1)m.lvl[i]=Math.max(m.lvl[i],l);});m.maxLvl=Math.max(m.maxLvl,l);return b;},
      /* escada: x,y = primeira linha do paredão; ocupa 2 linhas por nível */
      stairs(x,y,a,kind=1,lv=1){each(x,y,a,2*lv,i=>{m.stair[i]=kind;keep[i]=1;});each(x,y-1,a,1,i=>keep[i]=1);each(x,y+2*lv,a,1,i=>keep[i]=1);return b;},
      /* escada natural no primeiro paredão abaixo de (x,y) */
      climb(x,y,a=2,kind=2){let q=y;while(q<h&&!(m.lvl[K(x,q-1)]>m.lvl[K(x,q)]))q++;const hi=m.lvl[K(x,q-1)],lo=m.lvl[K(x,q)];each(x-1,q-2,a+2,2,i=>m.lvl[i]=hi);each(x-1,q,a+2,2*(hi-lo)+1,i=>m.lvl[i]=lo);b.stairs(x,q,a,kind,hi-lo);return b;},
      /* cavernas: sala oval e túnel no nível do chão */
      room(cx,cy,rx,ry,mat){each(Math.floor(cx-rx),Math.floor(cy-ry),Math.ceil(rx*2)+1,Math.ceil(ry*2)+1,(i,x,y)=>{if(Math.pow(Math.abs(x-cx)/rx,2.4)+Math.pow(Math.abs(y-cy)/ry,2.4)<1.02&&x>1&&y>3&&x<w-2&&y<h-2){m.lvl[i]=0;m.mat[i]=M[mat];}});return b;},
      tunnel(pts,wd,mat){for(let q=1;q<pts.length;q++){const [x0,y0]=pts[q-1],[x1,y1]=pts[q],s=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2;for(let t=0;t<=s;t++)each(Math.round(x0+(x1-x0)*t/s)-1,Math.round(y0+(y1-y0)*t/s)-1,wd,wd+1,i=>{m.lvl[i]=0;if(m.mat[i]===M.rocktop)m.mat[i]=M[mat];});}return b;},
      spot(kind,x,y){if(kind==="spring"){b.obj("fonteviva",x,y);b.act(x,y,{t:"spring"});b.act(x+1,y,{t:"spring"});}else if(kind==="clam"){b.obj("ostra1",x,y);b.act(x,y,{t:"clam",x,y});b.act(x+1,y,{t:"clam",x,y});}else{b.obj(kind==="nest"?"ninho":"bau",x,y);b.act(x,y,{t:kind});}return b;},
      /* água funda: com Dive dá para descer; no fundo, a coluna de luz leva de volta */
      dive(x,y,to,tx,ty){for(let j=0;j<2;j++)for(let i=0;i<3;i++)m.dives.set(K(x+i,y+j),{to,x:tx,y:ty});return b;},
      beam(x,y,to,tx,ty){m.beams.push([x,y]);for(let j=0;j<1;j++)for(let i=0;i<2;i++){const k=K(x+i,y+j);m.warps.set(k,{to,x:tx,y:ty,face:"down",surf:1});keep[k]=1;m.solid[k]=0;}return b;},
      lamps(n2,L){for(const [x,y] of L)if(!m.solid[K(x,y)])b.obj(n2,x,y);return b;},
      free(x,y){return ok(x,y)&&!m.solid[K(x,y)]&&!keep[K(x,y)]&&m.mat[K(x,y)]!==M.water&&m.mat[K(x,y)]!==M.lava&&!m.stair[K(x,y)]&&!G.faceAt(m,x,y);},
      obj(name,x,y,ex={}){const a=A[name];if(!a)throw new Error("sprite "+name);const [, , , , , ,fw,fd,d={}]=a;if(d.wall)ex={...ex,dy:a[3]-22};m.objs.push({n:name,x,y,...ex});
        if(!d.wall&&!d.flat&&!ex.ghost)each(x,y-fd+1,fw,fd,(i,xx)=>{if(d.gap&&xx-x>=d.gap[0]&&xx-x<d.gap[0]+d.gap[1])keep[i]=1;else m.solid[i]=1;});
        return b;},
      /* construção com porta: to = [mapa,x,y,direção] ou texto quando trancada */
      house(name,x,y,to,lane=0,mat="dirt",wd=1){b.obj(name,x,y);const d=A[name][8]||{},dx=x+(d.door||0),dw=d.dw||1;for(let q=0;q<dw;q++){if(Array.isArray(to))m.warps.set(K(dx+q,y),{to:to[0],x:to[1]+(to[4]?q:0),y:to[2],face:to[3]||"up",door:1});else if(to)m.acts.set(K(dx+q,y),{t:"say",say:[].concat(to)});if(ok(dx+q,y+1))keep[K(dx+q,y+1)]=1;}
        if(lane)b.path([[dx+(dw-1)/2+(wd>1?0:0),y+1],[dx+(dw-1)/2,y+lane]],Math.max(wd,dw),mat);return b;},
      warp(x,y,a,c,to,tx,ty,face,ex={}){each(x,y,a,c,(i,xx,yy)=>{m.warps.set(i,{to,x:tx+(ex.slide!=="y"&&!ex.same?xx-x:0),y:ty+(ex.slide==="y"?yy-y:0),face,...ex});keep[i]=1;m.solid[i]=0;});return b;},
      fall(x,y,a,c){m.falls.push([x,y,a,c]);each(x,y,a,c,i=>m.solid[i]=1);return b;},
      act(x,y,a){m.acts.set(K(x,y),a);return b;},
      sign(x,y,say,name="placa"){b.obj(name,x,y);m.acts.set(K(x,y),{t:"sign",say:[].concat(say)});return b;},
      npc(id2,x,y,say,ex={}){if(m.solid[K(x,y)])for(const o2 of m.objs.filter(q=>q.sc)){const [, , , , , ,fw,fd]=A[o2.n];if(x>=o2.x&&x<o2.x+fw&&y<=o2.y&&y>o2.y-fd){m.objs.splice(m.objs.indexOf(o2),1);each(o2.x,o2.y-fd+1,fw,fd,i=>m.solid[i]=0);}}m.npcs.push({id:id2,x,y,face:"down",say:[].concat(say),...ex});keep[K(x,y)]=1;return b;},
      tall(kind,cx,cy,rx,ry,rough=.55){each(Math.floor(cx-rx-1),Math.floor(cy-ry-1),Math.ceil(rx*2+3),Math.ceil(ry*2+3),(i,x,y)=>{if(((x-cx)/rx)**2+((y-cy)/ry)**2+(nz(x+3,y+5)-.5)*rough*2<1&&!m.solid[i]&&m.mat[i]!==M.water&&m.mat[i]!==M.lava&&!(m.biome==="copa"&&m.mat[i]===M.rocktop)&&!m.stair[i]&&!keep[i]&&!G.faceAt(m,x,y))m.tall[i]=TALL[kind];});return b;},
      ledge(x,y,a,name="degrau"){for(let i=x;i<x+a;i++){m.ledge[K(i,y)]=1;m.objs.push({n:name,x:i,y,ghost:1,flat:1});keep[K(i,y)]=1;if(ok(i,y+1))keep[K(i,y+1)]=1;if(ok(i,y-1))keep[K(i,y-1)]=1;}return b;},
      /* espalha objetos: passo da grade, chance, filtro */
      scatter(names,x,y,a,c,{dx=2,dy=2,p=.8,test=null,pad=0,stag=1}={}){for(let j=y;j<y+c;j+=dy)for(let i=x+(stag&&((j-y)/dy)%2?Math.floor(dx/2):0);i<x+a;i+=dx){if(r()>p)continue;const n2=b.pick(names),[, , , , , ,fw,fd]=A[n2];let good=true;for(let q=-pad;q<fw+pad;q++)for(let v=0;v<fd;v++)if(!b.free(i+q,j-v)||m.tall[K(i+q,j-v)]&&r()<.7)good=false;if(!good||(test&&!test(i,j)))continue;b.obj(n2,i,j,{sc:1});for(let q=0;q<fw;q++)for(let v=0;v<fd;v++)m.tall[K(i+q,j-v)]=0;}return b;},
      /* linha de objetos encostados (muros, cercas, grades) */
      row(name,x,y,a,skip=null){for(let i=x;i<x+a;i++)if(!skip||!skip(i))b.obj(name,i,y);return b;},
      col(name,x,y,c,skip=null){for(let j=y;j<y+c;j++)if(!skip||!skip(j))b.obj(name,x,j);return b;},
      decor(names,n2,test=null){for(let q=0;q<n2*6&&n2>0;q++){const x=b.R(1,w-2),y=b.R(1,h-2);if(!b.free(x,y)||m.tall[K(x,y)]||(test&&!test(x,y)))continue;m.objs.push({n:b.pick(names),x,y,ghost:1,flat:1});n2--;}return b;},
      done(){
        // cercas de madeira se ligam: 1 cima, 2 direita, 4 baixo, 8 esquerda
        {const CE=/^(f?)cercav?$/,F=new Set();for(const o of m.objs)if(CE.test(o.n))F.add(o.x+","+o.y);if(F.size){const q=(x,y)=>F.has(x+","+y);for(const o of m.objs){const c=CE.exec(o.n);if(c&&A["cerca_0"])o.n=c[1]+"cerca_"+(q(o.x,o.y-1)*1+q(o.x+1,o.y)*2+q(o.x,o.y+1)*4+q(o.x-1,o.y)*8);}}}
        // casas bloqueadas pelo relevo e pela água (wet = dá para surfar)
        each(0,0,w,h,(i,x,y)=>{if(m.mat[i]===M.water&&!m.solid[i]&&!m.stair[i]&&!G.faceAt(m,x,y))m.wet[i]=1;});
        each(0,0,w,h,(i,x,y)=>{if(m.mat[i]===M.water||m.mat[i]===M.void||m.mat[i]===M.lava||(m.biome==="copa"&&m.mat[i]===M.rocktop)||G.faceAt(m,x,y))m.solid[i]=1;if(m.solid[i])m.tall[i]=0;});
        for(const [k] of m.warps)if(!m.warps.get(k).door)m.solid[k]=0;
        m.sectors=null;m.reach=reach(m);m.reachS=reach(m,null,canGoS);
        // achados: longe do caminho principal, espalhados
        const want=o.items||0,cand=[];each(1,1,w-2,h-2,(i,x,y)=>{if(m.reach[i]&&!keep[i]&&!m.tall[i]&&!m.warps.has(i)&&!m.acts.has(i)&&!m.ledge[i]&&m.mat[i]!==M.ice)cand.push([x,y]);});
        for(let q=0;q<want*40&&m.items.length<want&&cand.length;q++){const [x,y]=b.pick(cand);if(m.items.every(p=>Math.hypot(p[0]-x,p[1]-y)>w/Math.sqrt(want)*.62))m.items.push([x,y]);}
        // barris boiando: só surfando
        const sea=[];each(1,1,w-2,h-2,(i,x,y)=>{if(m.wet[i]&&m.reachS[i]&&!m.dives.has(i))sea.push([x,y]);});m.sea=sea.length;const wf=m.mood==="sea"?0:Math.min(7,Math.floor(sea.length/110));
        for(let q=0,c=0;q<wf*40&&c<wf;q++){const [x,y]=b.pick(sea);if(m.items.every(p=>Math.hypot(p[0]-x,p[1]-y)>7)){m.items.push([x,y,1]);c++;}}
        m.keep=keep;return m;}
    };
    return b;
  }
  /* pode ir de (x,y) para a direção d? devolve o destino ou null */
  function canGo(m,x,y,d){
    const [dx,dy]=DIRS[d],nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=m.w||ny>=m.h)return null;const a=y*m.w+x,b=ny*m.w+nx;
    if(m.ledge[b]){if(d!=="down")return null;const c=(ny+1)*m.w+nx;return ny+1<m.h&&!m.solid[c]?{x:nx,y:ny+1,hop:1}:null;}
    if(m.warps.has(b)&&m.warps.get(b).door)return d==="up"?{x:nx,y:ny,warp:1}:null;
    if(m.solid[b])return null;
    if(m.lvl[a]!==m.lvl[b]&&!m.stair[a]&&!m.stair[b]&&!G.slope(m,a,b))return null;
    if((m.stair[a]||m.stair[b])&&dx&&m.stair[a]!==m.stair[b])return null;
    return {x:nx,y:ny};
  }
  /* montado no Pokémon que sabe Surf: água livre e volta para a margem no mesmo nível */
  function canGoS(m,x,y,d){
    const [dx,dy]=DIRS[d],nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=m.w||ny>=m.h)return null;const a=y*m.w+x,b=ny*m.w+nx;
    if(m.wet[b])return m.lvl[a]===m.lvl[b]&&!m.stair[a]?{x:nx,y:ny,wet:1}:null;
    if(!m.wet[a])return canGo(m,x,y,d);
    if(m.solid[b]||m.ledge[b]||m.warps.has(b)||m.lvl[a]!==m.lvl[b]||m.stair[b])return null;
    return {x:nx,y:ny,land:1};
  }
  function reach(m,from=null,go=canGo){
    const s=from||m.spawn,o=new Uint8Array(m.w*m.h);if(!s)return o;const q=[[s[0],s[1]]];o[s[1]*m.w+s[0]]=1;
    while(q.length){const [x,y]=q.pop();for(const d in DIRS){const t=go(m,x,y,d);if(!t)continue;const k=t.y*m.w+t.x;if(o[k])continue;o[k]=1;if(!m.warps.has(k))q.push([t.x,t.y]);}}
    return o;
  }
  root.hhWorldBuilder={Builder,canGo,canGoS,reach,TALL,TALL_NAME,TALL_K,DIRS};
  if(typeof module!=="undefined")module.exports=root.hhWorldBuilder;
})(typeof window!=="undefined"?window:globalThis);
