/* ============================================================
   V8 — Viagem rápida na Aventura.
   Fly: a céu aberto, para as cidades das regiões descobertas e os lugares ao ar
   livre já visitados. Extreme Speed: de qualquer chão firme (caverna, prédio),
   para os lugares da região atual, cavernas inclusive. Teleport: de qualquer lugar,
   até do fundo do mar, para as cidades das regiões descobertas. Pede um Pokémon de pé na
   Equipe com o golpe. Quem está perto recebe um convite para ir junto.
   ============================================================ */
(function(root){
  "use strict";
  const CID=["helikon"],LADO={elysius:[446,270],typhon:[10,282],kyklos:[262,398]};   // por onde se passa de um mapa ao outro
  /* o que impede de sair daqui: "" = pode */
  function trava(k,m,surf){if(!m)return "Não dá para sair daqui.";if(k==="tp")return "";if(m.fundo)return "Primeiro volte para a superfície.";if(k==="fly")return m.kind==="out"?"":"Fly só funciona a céu aberto.";return surf?"Extreme Speed precisa de chão firme.":"";}
  /* lista de destinos: {id,city,ok} — ok = já pode ir */
  function destinos(k,maps,o){
    const L=[];for(const m of maps){if(m.kind==="in"||m.fundo||m.id===o.here||!o.known(m.region))continue;if(m.wet?.[m.spawn[1]*m.w+m.spawn[0]])continue;if(k==="fly"&&m.kind!=="out")continue;if(k==="es"&&m.region!==o.region)continue;
      const city=o.home[m.region]===m.id||CID.includes(m.id);if(k==="tp"&&!city)continue;L.push({id:m.id,region:m.region,name:m.name,city,cave:m.kind==="cave",ok:city||!!o.seen(m.id)});}
    return L.sort((a,b)=>b.city-a.city);
  }
  /* pousa na frente do Centro Pokémon quando há um; senão, na entrada do lugar */
  function chegada(m,centers){for(const [k,w] of m.warps)if(w.door&&centers.includes(w.to)){const x=k%m.w,y=(k/m.w|0)+1,q=y*m.w+x;if(y<m.h&&!m.solid[q]&&m.reachS[q]&&!m.warps.has(q))return [x,y];}return m.spawn;}
  if(typeof module!=="undefined"&&module.exports){module.exports={trava,destinos,chegada};return;}

  root.hhViagem=function(C){
    const {ui,X,wst,render,regions:R,known,goRegion,gm,esc,toast,sfx,knows,maps:MP,order,px,keepPos,busyOk}=C,W=()=>root.hhWorld,MOVE={fly:"fly",es:"extreme speed",tp:"teleport"},NOME={fly:"Fly",es:"Extreme Speed",tp:"Teleport"},KS=["fly","es","tp"],IDA={fly:"voa",es:"foge",tp:"some"},VOLTA={fly:"pousa",es:"chega",tp:"surge"},VERBO={fly:"voar",es:"correr",tp:"se teleportar"},okK=v=>KS.includes(v)?v:"fly";
    const lite=()=>document.documentElement.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion:reduce)").matches;
    const visto=id=>gm.on||Object.keys(wst().seen[id]||{}).length>0;
    const lista=k=>destinos(k,W().maps().map(id=>{const m=W().map(id);m.id=m.id||id;return m;}),{here:W().cur.id,region:X().region,home:W().home,known:r=>known(r)||gm.on,seen:visto});
    const porque=k=>trava(k,W().cur,W().surfing)||(knows(MOVE[k])?"":`Nenhum Pokémon de pé na Equipe sabe ${NOME[k]}.`);
    function open(k){W().stop();ui.viag=k||KS.find(z=>!porque(z))||"fly";for(const z of KS)W().montaria(knows(MOVE[z]));sfx("page");render();}
    function modal(){
      const k=ui.viag,no=porque(k),L=no?[]:lista(k),q=knows(MOVE[k]),reg=order.filter(r=>L.some(d=>d.region===r));reg.sort((a,b)=>(b===X().region)-(a===X().region));
      return `<div class="ex7-modal fv8" role="dialog" aria-label="Viagem rápida"><div class="ex7-card fv8-card">
        <header><nav role="tablist">${KS.map(t=>{const p=knows(MOVE[t]);return `<button type="button" role="tab" aria-selected="${t===k}" class="t-${t}" data-ex="fv-tab" data-v="${t}">${p?`<img src="${esc(p.url)}" alt="" width="44" height="44">`:`<i class="w"></i>`}<span><b>${NOME[t]}</b><small>${p?esc(p.name):"ninguém sabe"}</small></span></button>`;}).join("")}</nav><button type="button" class="x" data-ex="fv-x" aria-label="Fechar">✕</button></header>
        <div class="fv8-list">${no?`<p class="v">${esc(no)}</p>`:reg.length?reg.map(r=>{const D=L.filter(d=>d.region===r),A=D.filter(d=>d.ok),n=D.length-A.length;return `<section style="--c:${R[r].color}"><h4>${px(R[r].icon,18)} ${esc(R[r].name)}</h4><div>${A.map(d=>`<button type="button" data-ex="fv-go" data-v="${d.id}"${d.city?' class="city"':""}><i>${d.city?"🏙️":d.cave?"⛰️":"🌿"}</i><b>${esc(d.name)}</b></button>`).join("")}</div>${n?`<small>${n===1?"Falta 1 lugar para conhecer a pé":`Faltam ${n} lugares para conhecer a pé`}</small>`:""}</section>`;}).join(""):`<p class="v">Nenhum outro lugar conhecido por aqui ainda.</p>`}</div></div></div>`;
    }
    const centers=()=>[...Object.values(W().center).map(c=>c[0]),"hel-centro"];
    async function go(id,k,o={}){
      if(!W().maps().includes(id)||ui.busy)return;const m=W().map(id),q=o.mon||knows(MOVE[k]);if(!q||(!known(m.region)&&!gm.on))return;const de=X().region,at=o.at||chegada(m,centers()),viz=o.mon?[]:W().near(24).filter(p=>p.map===W().cur.id);
      ui.viag="";ui.busy=true;W().stop();render();
      for(const p of viz)W().tell("viaj",{m:id,v:k,i:q.id||0,s:q.shiny?1:0,...(q.id?{}:{u:W().artePub(q.url),r:q.vira?1:0}),x:at[0],y:at[1]},p.id);
      try{
        await W().prepara(q);
        await W().viagem(IDA[k],q);
        const entra=async()=>{if(m.region!==X().region)goRegion(m.region);await W().enter(id,at[0],at[1],"down",{now:1,quiet:1});};
        if(lite())await entra();else await cena(k,de,m,q,entra);
        await W().viagem(VOLTA[k],q);
      }catch(e){console.warn("viagem",e);}
      finally{W().pousado();ui.busy=false;keepPos(true);render();toast(`📍 ${m.name}`);W().focus();}
    }
    /* convite que chega de um amigo */
    function peer(p,o){
      const k=okK(p.v),id=String(p.m||"");if(!W().maps().includes(id))return;const m=W().map(id);if(!known(m.region)&&!gm.on)return;if(trava(k,W().cur,W().surfing))return;
      W().call(`<b>${esc(o.name)}</b> vai ${VERBO[k]} para ${esc(m.name)}`,"Ir junto",()=>{if(C.blocked()){toast("Termine o que está fazendo primeiro.");return;}const x=Math.max(0,Math.min(m.w-1,p.x|0)),y=Math.max(0,Math.min(m.h-1,p.y|0)),lado=[[1,0],[-1,0],[0,1],[2,0],[-2,0]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>{const z=b*m.w+a;return a>=0&&b>=0&&a<m.w&&b<m.h&&!m.solid[z]&&m.reachS[z]&&!m.warps.has(z)&&!m.wet[z];});go(id,k,{mon:{id:Math.max(0,Math.min(1400,p.i|0)),shiny:!!p.s,url:W().artePub(p.u),vira:!!p.r},...(lado?{at:lado}:{})});},14000);
    }
    /* ---------- a cena no caminho ---------- */
    const img=u=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u;setTimeout(()=>ok(i.complete&&i.naturalWidth?i:null),2500);});
    async function cena(k,de,m,q,entra){
      const box=document.createElement("div");box.className="fv8-cena";box.innerHTML=`<canvas></canvas><p><small>${NOME[k]}</small><b>${esc(m.name)}</b></p>`;(root.document.querySelector(".ex7-win")||document.body).append(box);
      const cv=box.querySelector("canvas"),g=cv.getContext("2d"),r=box.getBoundingClientRect(),Z=r.width<620?2:3,Wd=cv.width=Math.ceil(r.width/Z),Hg=cv.height=Math.ceil(r.height/Z);g.imageSmoothingEnabled=false;
      const pt=x=>R[x]?.pos||[240,150],ma=C.mapOf(de),mb=C.mapOf(m.region),same=de===m.region,B=pt(m.region),A=same?[Math.max(20,B[0]-70),Math.min(280,B[1]+34)]:pt(de),T_=k==="tp"?1150:k==="es"?1500:same?1700:ma===mb?2500:3300;
      const art={};if(k==="fly")for(const x of new Set([ma,mb]))art[x]={im:await img(MP[x].img),fog:(await Promise.all((x==="elysius"?["frostrine","aelora"]:x==="kyklos"?[]:["typhon","lethe","neoastra"]).filter(z=>!known(z)).map(z=>img(`assets/explore/fog-${z}.webp`)))).filter(Boolean)};
      const night=C.cond().tk==="night",cor=R[m.region].color,SC=2.4,rc=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));},nuvem=(x,y,s)=>{rc(x-13*s,y,26*s,5*s,"#ffffff");rc(x-8*s,y-4*s,13*s,5*s,"#ffffff");rc(x+1*s,y-2*s,9*s,4*s,"#ffffff");rc(x-13*s,y+4*s,26*s,1.4*s,"#cfe0f4");};
      const TS=root.hhTrainerSprites;
      const quem=(x,y,rt,t,al=1)=>{const im=W().montaria(q),tr=TS?.canvas(C.myLook(),rt?"right":"left",TS.POSE?.ride??0),s=2,h=im?.height||24,w=im?.width||30;g.globalAlpha=al;if(tr)g.drawImage(tr,Math.round(x-32),Math.round(y-h*s*.62-82),64,96);if(im){const f=1+(k==="fly"?Math.sin(t*20)*.07:0),hh=Math.round(h*s*f);g.save();g.translate(Math.round(x),Math.round(y-hh));if(rt)g.scale(-1,1);g.drawImage(im,Math.round(-w*s/2),0,w*s,hh);g.restore();}else nuvem(x,y-20,2.2);g.globalAlpha=1;};
      let skip=0;box.addEventListener("click",()=>{skip=1;});const t0=performance.now();let ent=null;
      await new Promise(fim=>{const passo=now=>{
        let el=now-t0;if(skip&&!ent)el=Math.max(el,T_*.8);const K=Math.min(1,el/T_),t=now/1000;
        if(k==="fly"){
          const two=ma!==mb,seg=two&&K>=.5?1:0,u=two?(K-seg*.5)*2:K,e=two?u:u*u*(3-2*u),mp=two&&seg?mb:ma,a=two&&seg?LADO[mb]:A,b=two?(seg?B:LADO[ma]):B,x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e;
          const mw=MP[mp].w*SC,mh=MP[mp].h*SC,cx=mw<=Wd?mw/2-Wd/2:Math.max(0,Math.min(mw-Wd,x*SC-Wd/2)),cy=mh<=Hg?mh/2-Hg/2:Math.max(0,Math.min(mh-Hg-5,y*SC-Hg/2+20)),sx=x*SC-cx,sy=Math.max(y*SC-cy,Math.min(Hg*.8,200)),rt=b[0]>=a[0];
          rc(0,0,Wd,Hg,mp==="elysius"?"#1f4a94":"#3a2a4c");if(art[mp]?.im){g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(art[mp].im,-cx,-cy,mw,mh);for(const f of art[mp].fog)g.drawImage(f,-cx,-cy,mw,mh);g.imageSmoothingEnabled=false;}if(night){g.globalAlpha=.42;rc(0,0,Wd,Hg,"#101a4c");g.globalAlpha=1;}
          g.globalAlpha=.3;rc(sx-16,sy+34,32,6,"#0c1430");rc(sx-11,sy+32,22,10,"#0c1430");g.globalAlpha=1;
          const dir=rt?-1:1;for(let i=0;i<9;i++){const s=1+i%3*.6,W2=Wd+160,nx=((i*173+dir*t*(70+s*70))%W2+W2)%W2-80,ny=(i*97)%Hg;if(i%3===2)continue;g.globalAlpha=.55;nuvem(nx,ny,s);}g.globalAlpha=1;
          quem(sx,sy-4+Math.sin(t*4)*4,rt,t);
          for(let i=2;i<9;i+=3){const s=2.6,W2=Wd+260,nx=((i*211+dir*t*300)%W2+W2)%W2-130;g.globalAlpha=.8;nuvem(nx,(i*131)%Hg,s);}
          g.globalAlpha=.7;for(let i=0;i<8;i++){const nx=((i*137+dir*t*620)%(Wd+80)+Wd+80)%(Wd+80)-40;rc(nx,(i*71)%Hg,26,1,"#ffffff");}g.globalAlpha=1;if(two){const f=1-Math.min(1,Math.abs(K-.5)/.07);if(f>0){g.globalAlpha=f;rc(0,0,Wd,Hg,"#ffffff");g.globalAlpha=1;}}
        }else if(k==="tp"){
          rc(0,0,Wd,Hg,"#1c1040");const cx=Wd/2,cy=Hg/2,mx=Math.max(Wd,Hg);for(let i=0;i<9;i++){const z=((t*.9+i/9)%1),R_=z*z*mx*.8,w=2+z*9;g.globalAlpha=Math.min(1,z*2)*.75;g.fillStyle=["#ff8ad8","#a070ff","#6ce0ff"][i%3];g.fillRect(Math.round(cx-R_),Math.round(cy-R_*.62),Math.round(R_*2),Math.round(w));g.fillRect(Math.round(cx-R_),Math.round(cy+R_*.62),Math.round(R_*2),Math.round(w));g.fillRect(Math.round(cx-R_),Math.round(cy-R_*.62),Math.round(w),Math.round(R_*1.24));g.fillRect(Math.round(cx+R_),Math.round(cy-R_*.62),Math.round(w),Math.round(R_*1.24+w));}
          for(let i=0;i<34;i++){const a=i*2.4,z=(t*1.3+i*.137)%1;g.globalAlpha=z;rc(cx+Math.cos(a)*z*mx*.6,cy+Math.sin(a)*z*mx*.4,2+z*3,2+z*3,i%3?"#ffffff":cor);}g.globalAlpha=1;
          quem(cx,cy+70+Math.sin(t*5)*5,false,t);const f=Math.max(0,1-K/.14,(K-.86)/.14);if(f>0){g.globalAlpha=Math.min(.7,f*.7);rc(0,0,Wd,Hg,"#d8b8f4");g.globalAlpha=1;}
        }else{
          const hz=Math.round(Hg*.52),o=t*520;rc(0,0,Wd,hz,night?"#1c2452":"#8fd4f8");rc(0,hz-46,Wd,46,night?"#2c3670":"#c4ecff");
          for(const [am,v,hh,c] of [[16,.12,40,night?"#2c4a5c":"#7cb4a4"],[10,.3,22,night?"#24503c":"#5a9e5c"]])for(let x=0;x<Wd;x+=3){const y=hz-hh-Math.sin((x+o*v)*.021)*am-Math.sin((x+o*v)*.05)*am*.5;rc(x,y,3,hz-y,c);}
          rc(0,hz,Wd,Hg-hz,night?"#285038":"#78ba4e");for(let i=0;i<7;i++){const y=hz+i*i*4.2+2;if(y>Hg)break;const n=60+i*26;for(let x=-((o*(.6+i*.35))%n);x<Wd;x+=n)rc(x,y,n*.45,2+i*1.6,night?"#1f4430":"#5a9e46");}
          rc(0,hz+Hg*.13,Wd,Hg*.13,night?"#6a5444":"#dcb274");rc(0,hz+Hg*.13,Wd,2,night?"#8a7058":"#f4d49c");for(let x=-((o*1.6)%70);x<Wd;x+=70)rc(x,hz+Hg*.2,24,2,night?"#544034":"#b88c54");
          const ex=K<.16?-60+(Wd*.46+60)*(K/.16):K>.84?Wd*.46+(Wd*.7)*((K-.84)/.16):Wd*.46+Math.sin(t*5)*6,gy=hz+Hg*.22,b=Math.abs(Math.sin(t*22))*5;
          for(let i=4;i>0;i--)quem(ex-i*26,gy-b,true,t,.12+.03*(4-i));g.globalAlpha=.3;rc(ex-24,gy-2,48,6,"#141428");g.globalAlpha=1;quem(ex,gy-b,true,t);
          for(let i=0;i<16;i++){const L=40+i%5*24,x=Wd-((o*(2.4+i%4*.5)+i*151)%(Wd+L*2));g.globalAlpha=.35+.1*(i%4);rc(x,(i*53)%Hg,L,i%4?1:2,i%3?"#ffffff":cor);}g.globalAlpha=1;
        }
        if(K>=.72&&!ent)ent=entra();
        if(K<1)requestAnimationFrame(passo);else fim();};requestAnimationFrame(passo);setTimeout(fim,T_+2500);});
      if(!ent)ent=entra();await ent;box.classList.add("sai");setTimeout(()=>box.remove(),260);
    }
    function click(a,v){if(a==="fv-x"){ui.viag="";render();W().focus();}else if(a==="fv-tab"){ui.viag=okK(v);sfx("select");render();}else if(a==="fv-go"){const k=ui.viag;if(porque(k)){render();return;}if(lista(k).some(d=>d.id===v&&d.ok))go(v,k);}
      else if(a==="fv-pin"){const z=["fly","tp"].find(q=>!porque(q));if(!z){toast(porque("fly"));return;}ui.pin="";ui.view="world";render();setTimeout(()=>go(W().home[v],z),60);}}
    return {open,modal,click,peer,pode:k=>!porque(k),_:{lista,go}};
  };
})(typeof window!=="undefined"?window:globalThis);
