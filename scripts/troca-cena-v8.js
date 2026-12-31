/* ============================================================
   V8 — Cena do Clube de Troca
   Fundo: assets/troca/sala.png (scripts/build-troca-sala.py). Por cima, duas telas:
   c1 na resolução do aparelho (Pokémon e treinadores) e c2 em 384×192 (efeitos em pixel).
   filme(): os dois lados viram luz, entram nas Poké Balls, sobem pelo cano, cruzam no anel
   e saem do outro lado. Sem movimento quando o aparelho pede calma.
   ============================================================ */
(function(){
  "use strict";
  const W=384,Hh=192,TAU=Math.PI*2,{sin,cos,min,max,round,floor,abs,hypot}=Math;
  const GEO={eu:116,ele:268,cx:192,cy:66,topo:46,pe:133,cano:15,gx:{eu:40,ele:344},gy:176};
  const calma=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,seg=(t,a,b)=>max(0,min(1,(t-a)/(b-a))),suave=k=>k*k*(3-2*k);
  const BOLA=["..kkkkk..",".krrRRrk.","krwrrRRrk","krrrkkRRk","kkkkwwkkk","kwwwkkwgk","kwwwwwwgk",".kwwwwgk.","..kkkkk.."],CB={k:"#10131c",r:"#e2453c",R:"#a82430",w:"#f4f2ea",g:"#b4b4bc"};
  const CAIXA=["kkkkkkkkk","kolllmmok","kollmmmok","koooooook","kmmkykmmk","kllkkkmmk","kllmmmddk","klmmmmddk","kkkkkkkkk"],CC={k:"#10131c",o:"#c8923a",l:"#a87844",m:"#84582c",d:"#5c3a1c",y:"#f6d873"};
  window.hhTrocaCena=function(palco){
    const c1=palco.querySelector(".cdt8-c1"),c2=palco.querySelector(".cdt8-c2"),g=c1.getContext("2d"),r2=c2.getContext("2d");c2.width=W;c2.height=Hh;const f=window.hhTela?window.hhTela(r2):r2;
    const ims=new Map(),luz=new WeakMap();let raf=0,ult=0,on=false,F=null,ofertas={eu:[],ele:[]},chega={eu:-1e9,ele:-1e9},P={eu:null,ele:null},pts=[],esc=1;
    const img=u=>{if(!u)return null;let i=ims.get(u);if(!i){i=new Image();i.onerror=()=>{i.ruim=1;};i.src=u;ims.set(u,i);if(ims.size>60)ims.delete(ims.keys().next().value);}return i.complete&&i.naturalWidth?i:null;};
    const itemArte=s=>s?window.hhItemIcone?.(s)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(s)}.png`:"";
    const urlDe=q=>q.p?q.p.img:q.a==="money"?"":itemArte(q.a||(/^[a-z0-9-]+$/.test(q.i?.sprite||"")?q.i.sprite:""));
    /* a mesma figura toda branca */
    function branca(i){let c=luz.get(i);if(!c){c=document.createElement("canvas");const k=min(1,320/max(i.naturalWidth,i.naturalHeight));c.width=max(1,round(i.naturalWidth*k));c.height=max(1,round(i.naturalHeight*k));const x=c.getContext("2d");x.drawImage(i,0,0,c.width,c.height);x.globalCompositeOperation="source-in";x.fillStyle="#eafcff";x.fillRect(0,0,c.width,c.height);luz.set(i,c);}return c;}
    function mede(){const w=palco.clientWidth,d=min(2,devicePixelRatio||1);if(!w)return false;const cw=round(w*d),ch=round(w*d/2);if(c1.width!==cw||c1.height!==ch){c1.width=cw;c1.height=ch;}esc=cw/W;return true;}
    const px=(c,x,y,w=1,h=1,a=1)=>{f.globalAlpha=a;f.fillStyle=c;f.fillRect(round(x),round(y),w,h);};
    const peca=(D,C,x,y,z=1)=>D.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]!=="."&&C[l[i]])px(C[l[i]],x+(i-l.length/2)*z,y+(j-D.length/2)*z,z,z);});
    const faisca=(x,y,vx,vy,c,l=26,gr=0)=>{if(pts.length<260)pts.push({x,y,vx,vy,c,l,i:0,g:gr});};
    /* a oferta dentro da cápsula. k = tamanho, b = quanto já virou luz */
    function oferta(lado,L,k,b,dy=0,al=1){
      if(!L.length||k<=0)return;const X=GEO[lado],mons=L.filter(q=>q.p),its=L.filter(q=>!q.p),s=mons.length>1?.66:1,pos=mons.length>2?[[-13,-34],[13,-30],[0,1]]:mons.length>1?[[-9,-34],[9,1]]:[[0,0]];
      const poe=(i,x,pe,w,h,pixel)=>{const z=min(w/i.naturalWidth,h/i.naturalHeight)*k,a=i.naturalWidth*z,c=i.naturalHeight*z;g.imageSmoothingEnabled=!pixel;g.globalAlpha=al;g.drawImage(i,(x-a/2)*esc,(pe-c)*esc,a*esc,c*esc);if(b>0){g.globalAlpha=al*b;g.drawImage(branca(i),(x-a/2)*esc,(pe-c)*esc,a*esc,c*esc);}g.globalAlpha=1;};
      const cy=GEO.pe-34,centra=y=>cy+(y-cy)*(.35+.65*k)+dy;
      mons.forEach((q,n)=>{const i=img(urlDe(q)),[ox,oy]=pos[n];if(!i)return;g.fillStyle="rgba(4,10,18,.45)";g.beginPath();g.ellipse((X+ox*k)*esc,(GEO.pe-2+oy+dy)*esc,20*s*k*esc,3.4*s*k*esc,0,0,TAU);if(b<.5)g.fill();poe(i,X+ox*k,centra(GEO.pe-1+oy),62*s,78*s);});
      const n=min(4,its.length);its.slice(0,4).forEach((q,j)=>{const x=X+(j-(n-1)/2)*(n>3?15:19)*k,pe=centra(mons.length?GEO.pe+1:GEO.pe-22-abs(j-(n-1)/2)*3),t=mons.length?14:n===1?30:20,i=img(urlDe(q));
        if(i)poe(i,x,pe,t,t,true);else{g.globalAlpha=al;g.fillStyle="#f6d873";g.strokeStyle="#5a3418";g.lineWidth=1.2*esc;const R=t*.4*k*esc;g.beginPath();g.arc(x*esc,(pe-t/2)*esc,max(.1,R),0,TAU);g.fill();g.stroke();g.fillStyle="#5a3418";g.font=`700 ${round(t*.5*k*esc)}px Silkscreen,monospace`;g.textAlign="center";g.textBaseline="middle";g.fillText(q.a==="money"?"₽":"?",x*esc,(pe-t/2)*esc);g.globalAlpha=1;}
        if(k===1&&b===0){const s=q.a==="money"?(q.n>=1e4?`${floor(q.n/1e3)}mil`:String(q.n)):`×${q.n}`;g.font=`400 ${round(5.4*esc)}px Silkscreen,monospace`;g.textAlign="center";g.textBaseline="alphabetic";g.lineWidth=1.8*esc;g.strokeStyle="#0a1220";g.strokeText(s,x*esc,(pe+4)*esc);g.fillStyle="#fff";g.fillText(s,x*esc,(pe+4)*esc);}});
      if(its.length>4&&k===1&&!b){g.font=`400 ${round(6*esc)}px Silkscreen,monospace`;g.textAlign="center";g.fillStyle="#f6d873";g.fillText(`+${its.length-4}`,(X+24)*esc,(GEO.pe-4)*esc);}
    }
    function treinador(lado,q,now){
      if(!q)return;const x=GEO.gx[lado],y=GEO.gy;let i=q.arte&&img(q.arte);g.imageSmoothingEnabled=false;
      if(i){const l=i.naturalWidth/2,h=82,fr=floor(now/620)%2,vira=lado==="ele";g.save();g.translate(x*esc,y*esc);if(vira)g.scale(-1,1);g.drawImage(i,fr*l,0,l,i.naturalHeight,-h/2*esc,-h*esc,h*esc,h*esc);g.restore();}
      else if(q.mini){const c=q.mini,h=62,w=h*c.width/c.height;g.drawImage(c,(x-w/2)*esc,(y-h)*esc,w*esc,h*esc);}
    }
    /* anel: energia girando. v = força */
    function anel(now,v){
      const t=now/1000*(1+v*3);for(let i=0;i<26+v*50;i++){const a=i*2.399+t*(i%2?1.2:-.8),r=((i*7.3+t*9)%24),k=1-r/25;px(["#3cc0a4","#7cf0d0","#2a7c94","#d8fff4"][i%4],GEO.cx+cos(a)*r,GEO.cy+sin(a)*r,k>.6?2:1,1,.35+k*.5);}
      if(v>0)for(let i=0;i<3;i++){let a=t*2+i*2.1,x=GEO.cx+cos(a)*30,y=GEO.cy+sin(a)*30;for(let j=0;j<11;j++){px(j%2?"#ffffff":"#7cf0d0",x,y,2,1,v);x+=(GEO.cx-x)/(11-j)+(Math.random()*8-4);y+=(GEO.cy-y)/(11-j)+(Math.random()*8-4);}}
    }
    function capsula(lado,now,v,c="#7cf0d0"){const X=GEO[lado];
      for(let i=0;i<8+v*26;i++){const k=((now/(2600-v*1700)+i*.137)%1),x=X+sin(i*4.7+now/900)*25;px(c,x,GEO.pe-2-k*84,1,v>.4?3:1,(1-k)*(.35+v*.5));}
      if(v>0)for(let y=GEO.topo;y<GEO.pe;y+=3)px(c,X-28,y+floor(now/50)%3,57,1,v*.16);
      for(let i=0;i<7;i++)if(floor(now/140)%7===i||v>.5)px("#d8fff4",X-27+i*9,143+round(Math.sqrt(max(0,1-((i*9-27)/34)**2))*4),2,1);}
    /* caminho da bola: cápsula → cano → anel → cano → a outra cápsula */
    function rota(de,k){const A=GEO[de],B=GEO[de==="eu"?"ele":"eu"],s=de==="eu"?1:-1,Q=[[A,100],[A,GEO.cano],[GEO.cx-s*24,GEO.cano],[GEO.cx,GEO.cy+s*0],[GEO.cx+s*24,GEO.cano],[B,GEO.cano],[B,100]],L=[];let T=0;for(let i=1;i<Q.length;i++){const d=hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);L.push(d);T+=d;}let r=k*T;for(let i=0;i<L.length;i++){if(r<=L[i]||i===L.length-1){const u=min(1,r/L[i]);return [Q[i][0]+(Q[i+1][0]-Q[i][0])*u,Q[i][1]+(Q[i+1][1]-Q[i][1])*u,i];}r-=L[i];}}
    const FIM=6600;
    function quadroFilme(now){
      const t=now-F.t0,lados=[["eu",F.a],["ele",F.b]];let forca=seg(t,1700,3000)*(1-seg(t,3900,4600));
      for(const [l,L] of lados){const out=l==="eu"?F.b:F.a,vira=seg(t,0,900),some=suave(seg(t,850,1450)),vem=suave(seg(t,5150,5900));
        capsula(l,now,L.length&&t<1700?seg(t,0,700):out.length&&t>4600?1-seg(t,5900,6500):.05,t>4600?"#f6d873":"#7cf0d0");
        if(t<1450)oferta(l,L,1-some*.98,vira);else if(t>5150)oferta(l,out,.02+vem*.98,1-seg(t,5750,6300));
        if(L.length&&t>1300&&t<5250){const k=seg(t,1700,4700),e=k<.5?2*k*k:1-((-2*k+2)**2)/2,[x,y,tr]=rota(l,e),X=x,Y=y+(k===0?sin(t/60)*1:0)+(k===1?-abs(sin(t/110))*3:0),caixa=!L.some(q=>q.p);
          if(k>0&&k<1)for(let j=1;j<9;j++){const [a,b]=rota(l,max(0,e-j*.012));px(l==="eu"?"#7cf0d0":"#f6d873",a-3+(j%3),b-3+(j%4),6-floor(j/2),6-floor(j/2),.75-j*.08);}
          // dentro do cano só o brilho aparece; fora dele, a bola
          if(tr===1||tr===4&&k<1||y<34&&tr!==2&&tr!==3){px("#ffffff",X-6,Y-3,12,6,.85);px(l==="eu"?"#7cf0d0":"#f6d873",X-9,Y-5,18,10,.35);}else if(caixa)peca(CAIXA,CC,X,Y,2);else peca(BOLA,CB,X,Y,2);
          if(t<1500)for(let i=0;i<3;i++)faisca(X+Math.random()*30-15,Y+Math.random()*50-25,(Math.random()-.5)*.6,-.3,"#d8fff4",18);}
        if(out.length&&t>5080&&!F["b"+l]){F["b"+l]=1;for(let i=0;i<54;i++){const a=i/54*TAU,v=1+Math.random()*2.2;faisca(GEO[l],100,cos(a)*v,sin(a)*v,["#ffffff","#f6d873","#7cf0d0"][i%3],34);}window.hhClassicSfx?.page?.();}}
      anel(now,forca);if(abs(t-3200)<170)px("#ffffff",0,0,W,Hh,.42*(1-abs(t-3200)/170));
      if(t>=FIM){const ok=F.ok;F=null;ofertas={eu:ofertas.ele,ele:ofertas.eu};ok();}
    }
    function quadro(now){
      raf=0;if(!on)return;raf=requestAnimationFrame(quadro);if(document.hidden||now-ult<(F?30:calma()?400:66))return;ult=now;if(!mede())return;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c1.width,c1.height);f.clearRect(0,0,W,Hh);
      treinador("eu",P.eu,now);treinador("ele",P.ele,now);
      if(F)quadroFilme(now);else{for(const l of ["eu","ele"]){const k=calma()?1:suave(seg(now-chega[l],0,320));capsula(l,now,ofertas[l].length?.25*(1-seg(now-chega[l],0,700))+.05:0);oferta(l,ofertas[l],.55+.45*k,1-k);}anel(now,0);}
      pts=pts.filter(p=>{p.i++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.96;p.vy*=.96;px(p.c,p.x,p.y,p.i<p.l/2?2:1,p.i<p.l/2?2:1,1-p.i/p.l);return p.i<p.l;});
      f.globalAlpha=1;f.solta?.();
    }
    const quem=(look,nome)=>{const id=window.hhTreinador?.who?.(look,nome)||"",T=window.hhTrainerSprites;let mini=null;if(!id)try{const k=(T?.all||[]).some(q=>q.id===look)?look:T?.byName?.(nome)?.id||"ranger";mini=T.canvas(k,"down",0);}catch(e){}return {arte:id?window.hhTreinador.src(id,"frente"):"",mini};};
    let ass="";
    return {
      liga(){on=true;if(!raf)raf=requestAnimationFrame(quadro);},para(){on=false;if(raf)cancelAnimationFrame(raf);raf=0;},
      limpa(){ofertas={eu:[],ele:[]};pts=[];if(F){const ok=F.ok;F=null;ok();}},
      troca(l,L){ofertas[l]=(L||[]).slice();chega[l]=performance.now();},
      gente(look,nome,com){const k=[look,nome,com?.look,com?.nome].join("|");if(k===ass)return;ass=k;P={eu:quem(look,nome),ele:com?quem(com.look,com.nome):null};},
      filme(a,b){for(const q of [...a,...b])img(urlDe(q));ofertas={eu:a.slice(),ele:b.slice()};if(calma()||!on){ofertas={eu:b.slice(),ele:a.slice()};return Promise.resolve();}return new Promise(ok=>{F={a,b,ok,t0:performance.now()};});},
      _:{GEO,rota,set t(v){if(F)F.t0=performance.now()-v;}}
    };
  };
})();
