/* ============================================================
   V8 — Treinadores, Pokéstops, raids e Pokéassaltos no mapa.
   Lugares e sorteios: world-life-v8.js. Batalha: arena-online-v7.js.
   explore-v7.js chama hhExploreLife(ctx) e usa o que ele devolve.
   ============================================================ */
(function(){
  "use strict";
  window.hhExploreLife=function(c){
    const L=window.hhWorldLife,W=()=>window.hhWorld,{ui,wst,save,esc,sfx,gm}=c;if(!L)return null;
    const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=l=>l[Math.floor(Math.random()*l.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms)),br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR");
    const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),hour=()=>new Date().getHours(),tk=()=>c.cond().tk;
    const money=n=>{const t=c.trainer();t.money=Math.max(0,Number(t.money||0)+Math.round(n));},cash=()=>Number(c.trainer().money||0);
    const st=()=>{const w=wst();for(const k of ["beat","raids"])w[k]=w[k]||{};return w;};
    const alive=()=>c.teamState().filter(x=>!x.fainted).length,refresh=()=>{save();try{c.renderAll();}catch(e){}};
    const typesOf=m=>c.regions[m.region]?.areas.find(a=>a.id===m.area)?.types||(m.fundo?["Water"]:["Normal","Flying"]);
    const bkey=tr=>tr.bal?`${day()}.${hour()}`:String(day()),beaten=n=>st().beat[n.tr.key]===bkey(n.tr);

    /* ---------- quem está no mapa ---------- */
    function people(m){const b=st().beat;for(const k in b)if(!String(b[k]).startsWith(String(day())))delete b[k];return L.people(m,{day:day(),hour:hour(),night:tk()==="night",types:typesOf(m),bp:c.bal?.()?.presenca(m)??null}).filter(n=>!(n.tr.bal&&beaten(n)));}
    async function makeFoes(tr,n=tr.n){
      const S=window.hhArenaSurvival,r=c.region();if(!S?.makeWild)return [];
      const one=async i=>{const level=clamp(c.teamAvg()+R(-3,0)+tr.hard+(i===n-1?1:0),r.lv[0],r.lv[1]+tr.hard);for(let k=0;k<2;k++)try{const f=await S.makeWild({types:tr.types,level,bstCap:r.bst+tr.hard*12,bonus:Math.round((level-r.lv[0])*1.5)+tr.hard*2,prefer:tr.types[0]});if(f)return f;}catch(e){}return null;};
      return (await Promise.all(Array.from({length:n},(_,i)=>one(i)))).filter(Boolean).sort((a,b)=>a.level-b.level);
    }
    /* abre a batalha da Arena por cima do mapa e volta para ele no fim */
    async function fight(opt,cv,onEnd){
      if(!window.hhArena?.wild){c.toast("A Arena ainda está carregando.");return false;}
      ui.busy=true;await c.cover(cv);ui.busy=false;ui.fighting=true;document.body.classList.add("ex7-battle");c.root.hidden=true;document.body.classList.remove("ex7-open");
      const back=()=>{ui.fighting=false;document.body.classList.remove("ex7-battle");c.root.hidden=false;document.body.classList.add("ex7-open");};
      const ok=await window.hhArena.wild({scene:/^frost-(castelo|trono)$/.test(W().cur?.id||"")?"night":c.scene(),area:c.area()?.name||"",teamHp:c.exp().teamHp,weather:c.cond().w.battle||"",boost:window.hhFood?.boost(),...opt,onEnd:res=>{back();const e=c.exp();if(e&&!opt.keep)Object.assign(e.teamHp,res.teamHp||{});try{window.hhLife?.onBattle(c.team(),e.teamHp,!!res.won);}catch(err){}onEnd(res);}});
      if(!ok)back();await c.reveal();return ok;
    }
    const gains=res=>(res.gains||[]).map(x=>`${x.m.name} +${x.n} PPg`).join(", ");
    /* se ninguém ficou de pé (ou a Vida acabou), volta para o Centro */
    function fall(msg){if(c.hpNow()<=0||!alive()){c.endExpedition(msg);return true;}return false;}

    /* ---------- treinadores ---------- */
    let grace=0,chk=0;
    const free=()=>!ui.busy&&!ui.fighting&&!c.blocked()&&!W().talking;
    function look(m){
      if(!m.trs||!free()||W().surfing||grace>0||!alive())return false;const p=W().pos,F=W().people();
      for(const n of F){if(!n.tr||n.tmp||n.path||beaten(n))continue;const d=L.sees(m,n,p.x,p.y,(x,y)=>F.some(q=>q!==n&&q.x===x&&q.y===y));if(d){spot(m,n,d);return true;}}
      return false;
    }
    const FACE={up:"down",down:"up",left:"right",right:"left"};
    async function spot(m,n,d){
      ui.busy=true;W().stop();n.em="!";sfx("encounter");n.foes=foesOf(n.tr);n.home=[n.x,n.y];n.hd=n.dir;await wait(650);n.em="";
      const [dx,dy]=window.hhWorldBuilder.DIRS[n.dir],path=[];for(let i=1;i<d;i++)path.push([n.x+dx*i,n.y+dy*i]);
      W().march(n,path,()=>{W().face(FACE[n.dir]);ui.busy=false;W().say(n.tr.name,[n.tr.say],()=>duel(n));});
    }
    const foesOf=tr=>makeFoes(tr,Math.min(tr.n,alive()+1));
    function talk(n){
      if(!n.tr)return false;
      if(beaten(n)||!alive()){W().say(n.tr.name,[beaten(n)?n.tr.after:n.tr.bal?"Seu time já está no chão. Não há o que recolher.":"Seu time precisa descansar. Volte depois!"]);return true;}
      if(n.tmp)return true;n.foes=foesOf(n.tr);n.home=[n.x,n.y];W().say(n.tr.name,[n.tr.say],()=>duel(n));return true;
    }
    async function duel(n,crew=[n]){
      const tr=n.tr;ui.busy=true;const foes=await (n.foes||foesOf(tr));n.foes=null;ui.busy=false;
      if(!foes.length){grace=6;W().say(tr.name,["Deixa para depois. (Sem conexão com a PokéAPI.)"],()=>home(n));return;}
      await fight({foe:foes[0],foes,trainer:tr.name,look:tr.bal?n.id:"",art:crew.map(q=>W().npcArt(q.id)).filter(Boolean)},"versus",res=>after(n,crew,foes,res));
    }
    function home(n){if(n.tmp||!n.home)return;const p=[],[x,y]=n.home;for(let a=n.x,b=n.y;(a!==x||b!==y)&&p.length<8;){if(a!==x)a+=Math.sign(x-a);else b+=Math.sign(y-b);p.push([a,b]);}W().march(n,p,()=>{n.dir=n.hd||n.dir;});}
    function after(n,crew,foes,res){
      const tr=n.tr,bal=!!tr.bal,lv=Math.max(...foes.map(f=>f.level)),lines=[];grace=5;
      if(res.won){
        st().beat[tr.key]=bkey(tr);c.fato?.({k:"treinador"});const win=Math.round(lv*20*foes.length*(tr.hard?1.5:1)*(window.hhFood?.has("ouro")?1.5:1)/10)*10*(window.hhItensUso?.dinheiro(1,c.team())||1);money(win);
        lines.push(tr.win,`Você ganhou ${br(win)}${gains(res)?`. ${gains(res)}`:""}.`);
        let got=null;if(Math.random()<(bal||tr.hard?.6:.25)){const l=c.rollLoot(tr.hard?"chest":"wild",tr.types);if(l.slug){c.giveItem(l.slug,l.n);got={...l,name:c.itemName(l.slug)};lines.push(`${tr.name} deixou ${got.name} ×${l.n} com você.`);}}
        if(bal&&foes.length)lines.push(`A Dark Ball de ${foes[foes.length-1].name} se parte. Ele olha em volta, como quem acorda, e vai embora livre.`);if(bal){const w=st();w.bal=Number(w.bal||0)+1;if(tr.bal===2)w.balX=w.bal;const s=w.stolen;if(s&&(s.money||Object.keys(s.items||{}).length)){if(s.money)money(s.money);for(const k in s.items)c.giveItem(k,s.items[k]);lines.push(`Você recuperou o que a Balance tinha levado: ${lootText(s)}.`);delete w.stolen;}}
        c.log(`Você venceu ${tr.name}: ${br(win)}.`,"good");if(bal){const P=c.bal?.()?.pegou(W().cur);if(P?.length)lines.push(...P);}refresh();c.render();
        W().say(tr.name,lines,()=>{if(bal)away(crew);else home(n);});return;
      }
      c.setHp(c.hpNow()-6);let msg;
      if(bal){const s=steal();msg=lootText(s)?`A Equipe Balance levou ${lootText(s)}. Vença qualquer membro da Balance para recuperar.`:"A Equipe Balance não achou nada para levar.";}
      else{const n2=Math.min(cash(),lv*10);money(-n2);msg=`Você perdeu para ${tr.name}${n2?` e pagou ${br(n2)}`:""}.`;}
      c.log(msg,"bad");refresh();c.render();
      if(fall(`${msg} O time foi curado no Centro Pokémon.`))return;
      W().say(tr.name,[bal?pick(L.BSAY.l):"Foi uma boa batalha!",msg],()=>{if(bal)away(crew);else home(n);});
    }

    /* ---------- Equipe Balance ---------- */
    const lootText=s=>[s?.money?br(s.money):"",...Object.entries(s?.items||{}).map(([k,n])=>`${c.itemName(k)} ×${n}`)].filter(Boolean).join(", ");
    /* leva até 10% do dinheiro (no máximo ₽ 3.000) e um item. Nunca Pokémon nem Master Ball */
    function steal(part=1){
      const w=st(),s=w.stolen=w.stolen||{money:0,items:{}},t={money:Math.min(3000,Math.floor(cash()*.1*part)),items:{}};money(-t.money);s.money+=t.money;
      const L2=c.giftable().filter(g=>g.slug!=="master-ball");if(L2.length){const g=pick(L2);if(c.takeOne(g.slug)){t.items[g.slug]=1;s.items[g.slug]=(s.items[g.slug]||0)+1;}}
      refresh();return t;
    }
    /* os capangas correm para longe e somem */
    function away(crew){const m=W().cur,p=W().pos;for(const n of crew){const q=L.ambush(m,n.x,n.y,4,(x,y)=>x===p.x&&y===p.y||W().people().some(o=>o!==n&&o.x===x&&o.y===y))[0];if(q)W().march(n,[...q.path].reverse(),()=>W().despawn(n),1);else W().despawn(n);}}
    let steps=0,helps=new Set(),robbing=false;
    async function rob(m,force){
      const w=st(),p=W().pos,busy=(x,y)=>W().people().some(n=>n.x===x&&n.y===y)||!!m.acts.get(y*m.w+x),night=tk()==="night";
      const boss=Math.random()<(night?.12:.05)||Number(w.bal||0)-Number(w.balX||0)>=5,A=L.ambush(m,p.x,p.y,boss?3:R(2,3),busy);if(!A.length)return false;
      w.robAt=Date.now();save();robbing=true;helps.clear();ui.busy=true;W().stop();
      const crew=A.map((a,i)=>{const id=boss&&!i?(a.path[0][0]+a.path[0][1])%2?"balancac":"balancax":i%2?"balancaf":"balancam",[x,y]=a.path[0];return Object.assign(W().spawn({id,x,y,face:"down",em:"bal",say:["…"],tr:L.grunt(id,k=>k==="n"?1:Math.random(),"rob")}),{way:a.path.slice(1)});});
      const lead=crew[0],near=W().near(14),n=Math.max(2,(boss?4:crew.length+1)-Math.min(2,near.length));lead.tr={...lead.tr,n:Math.min(n,alive()+1)};lead.foes=makeFoes(lead.tr);
      W().alert(1.2);sfx("encounter");banner();W().tell("rob",{m:m.id});await wait(900);
      await Promise.all(crew.map(q=>new Promise(r=>W().march(q,q.way,()=>{const v=W().pos;q.dir=Math.abs(v.x-q.x)>Math.abs(v.y-q.y)?(v.x>q.x?"right":"left"):(v.y>q.y?"down":"up");r();},1))));
      crew.forEach(q=>q.em="");W().face(FACE[lead.dir]);ui.busy=false;
      const run=clamp(25+Math.round(c.body()/2),30,80);
      W().say(lead.tr.name,[lead.tr.say,"Ninguém vai ouvir você daqui."],async v=>{
        const end=()=>{robbing=false;};
        if(v==="run"&&Math.random()*100<run){ui.busy=true;sfx("select");await c.cover("tech");crew.forEach(q=>W().despawn(q));ui.busy=false;grace=8;await c.reveal();end();W().say("",["Você escapou pelo meio deles!"]);return;}
        const go=()=>{for(const k of helps)if(lead.tr.n>1)lead.tr.n--;lead.foes=lead.foes.then(f=>f.slice(0,Math.max(1,lead.tr.n)));duel(lead,crew).then(()=>{});end();};
        if(v==="run")W().say(lead.tr.name,["Fechem o círculo."],go);else go();
      },[["fight","Lutar"],["run",`Fugir (${run}%)`]]);
      return true;
    }
    function banner(){const u=W().art("ic_balanca"),d=document.createElement("div");d.className="w8-bal";d.innerHTML=`${u?`<img src="${u}" alt="">`:""}<b>Emboscada</b><span>Equipe Balance</span>`;W().el.append(d);setTimeout(()=>d.remove(),1900);}

    /* ---------- a cada passo e a cada instante ---------- */
    function onStep(m,surf){
      steps++;if(grace>0)grace--;if(surf||!m.area)return;
      if(look(m))return "stop";
      if(!m.bals?.length||steps<25||grace||!free()||!alive())return;const T=tk(),w=st();
      if(c.bal?.()?.livre(m.region)||Date.now()-Number(w.robAt||0)<(T==="night"?15:30)*6e4)return;
      if(Math.random()<L.robOdds(T)){steps=0;rob(m);return "stop";}
    }
    function tick(dt,m){if((chk+=dt)<.18)return;chk=0;if(m.trs&&!W().moving)look(m);}

    /* ---------- Pokéstop ---------- */
    let spin={k:"",t:0};
    function stop(m,x,y){
      const l=c.spotLeft("stop",m,x,y);if(l){W().say("",[`Este Pokéstop volta a girar em ${c.fmtTime(l)}.`]);return;}
      c.spotUse("stop",m,x,y);spin={k:x+","+y,t:performance.now()};sfx("page");ui.busy=true;
      setTimeout(()=>{ui.busy=false;const lv=c.region().lv[1],ball=Math.random()<.15?"ultra-ball":Math.random()<(lv>40?.6:.35)?"great-ball":"poke-ball",n=ball==="poke-ball"?R(3,5):R(1,3);c.giveItem(ball,n);
        const O=[{slug:ball,n,name:c.itemName(ball),tier:"c"}],e=c.exp();for(let i=0,q=R(1,2);i<q;i++){const g=c.rollLoot("ground",typesOf(m));if(g.money){money(g.money);O.push({money:g.money,name:br(g.money)});}else{c.giveItem(g.slug,g.n);O.push({...g,name:c.itemName(g.slug)});}}
        e?.found.push({slug:ball,name:c.itemName(ball),n});c.setHp(c.hpNow()+3);c.paintHp();refresh();c.showGot(O,"O Pokéstop deu");},900);
    }

    /* ---------- raids ---------- */
    const forced={},LIM=20*6e4,DEXC={};let RD=null,beatT=0;
    const raidNow=m=>m?.den&&(forced[m.id]&&forced[m.id].end>Date.now()?forced[m.id]:L.raidOf(m))||null;
    const raidOpen=m=>{const r=raidNow(m);return r&&!st().raids[r.key]?r:null;};
    async function dex(sp){if(DEXC[sp])return DEXC[sp];try{const d=await (await fetch(`https://pokeapi.co/api/v2/pokemon/${sp}`)).json();return DEXC[sp]={name:d.species.name.replace(/(^|-)./g,x=>x.toUpperCase()).replace("-Z"," Z"),img:d.sprites?.other?.["official-artwork"]?.front_default||d.sprites?.front_default||"",types:d.types.map(t=>t.type.name[0].toUpperCase()+t.type.name.slice(1))};}catch(e){return {name:sp[0].toUpperCase()+sp.slice(1),img:"",types:[]};}}
    const myId=()=>W().id||"eu",mem=()=>RD?Object.entries(RD.mem).map(([id,q])=>({id,...q})).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1)).slice(0,4):[];
    function openRaid(m,r=raidNow(m)){
      if(!r){W().say("",["A toca está vazia. As raids mudam a cada 2 horas."]);return;}
      if(st().raids[r.key]){W().say("",["Você já venceu esta raid.",`A próxima pode aparecer em ${c.fmtTime(r.end-Date.now())}.`]);return;}
      if(!alive()){W().say("",["Seu time precisa de cura antes da raid."]);return;}
      W().stop();const at=Date.now();RD=ui.raid={...r,at,phase:"lobby",mem:{[myId()]:{name:c.myName(),look:c.myLook(),lv:c.teamAvg(),at,seen:Infinity,d:0,st:"f"}},info:null,won:false};
      dex(r.sp).then(d=>{if(RD?.key===r.key){RD.info=d;c.render();}});sfx("page");hi();clearInterval(beatT);beatT=setInterval(()=>{if(!RD){clearInterval(beatT);return;}if(RD.phase!=="lobby")return;hi();let ch=0;for(const k in RD.mem)if(Date.now()-RD.mem[k].seen>7500){delete RD.mem[k];ch=1;}if(ch)c.render();},2500);
      c.render();
    }
    const say=(op,d={})=>RD&&W().tell("raid",{op,key:RD.key,...d}),hi=()=>say("hi",{at:RD.at,lv:c.teamAvg(),lk:c.myLook()});
    function closeRaid(){if(!RD)return;say("bye");RD=ui.raid=null;clearInterval(beatT);c.render();}
    async function startRaid(){
      const M=mem();if(!RD||RD.phase!=="lobby"||M[0]?.id!==myId())return;RD.phase="load";c.render();const r=c.region(),S=window.hhArenaSurvival,n=M.length,level=clamp(Math.round(M.reduce((a,q)=>a+q.lv,0)/n)+RD.stars,r.lv[0],r.lv[1]+3);let foe=null;
      try{foe=await S.makeSpecies(RD.sp,level,Math.round((level-r.lv[0])*1.8)+RD.stars*3);}catch(e){}
      if(!RD)return;if(!foe){RD.phase="lobby";c.toast("A PokéAPI não respondeu. Tente de novo.");c.render();return;}
      foe.base=foe.maxHp;foe.maxHp=L.raidHp(foe.base,RD.stars,n);foe.stats={...foe.stats,hp:foe.maxHp};foe.raid={base:foe.base,dr:L.PLATE[RD.stars]||.2};foe.shiny=false;foe.rarity="veryrare";
      const ids=M.map(q=>q.id);say("go",{foe,ids});begin(foe,ids);
    }
    async function begin(foe,ids){
      const K=RD;if(!K||K.phase==="fight")return;K.phase="fight";K.foe=foe;for(const k in K.mem)if(!ids.includes(k))delete K.mem[k];for(const k in K.mem)if(k!==myId())K.mem[k].seen=Date.now()+15000;
      const me=myId(),oth=()=>Object.entries(K.mem).filter(([k])=>k!==me).map(([,q])=>q);let last=0,ld=-1;ui.raid=null;c.render();
      const ok=await fight({foe,raid:{stars:K.stars,end:Date.now()+LIM,others:()=>oth().reduce((a,q)=>a+q.d,0),party:()=>mem().filter(q=>q.id!==me).map(q=>({id:q.id,name:q.name,look:c.TS().url(q.look),d:q.d,st:q.st,on:Date.now()-q.seen<15000,a:q.a||null})),solo:Object.keys(K.mem).length<2,isWon:()=>K.won,alive:()=>oth().some(q=>q.st==="f"&&Date.now()-q.seen<15000),mates:()=>mem().map(q=>({name:q.id===me?"Você":q.name,d:q.d,st:q.st})),
        report(d,s,a){const q=K.mem[me],k=d+s+JSON.stringify(a||0);q.d=d;q.st=s;if(k!==ld||Date.now()-last>3000){ld=k;last=Date.now();say("d",{d,s,a});}},arte(k,d){say("art",{ak:k,d});},onWon(){if(!K.won){K.won=true;}say("win");}}},"boss",res=>raidEnd(K,res));
      if(!ok){RD=null;c.render();}
    }
    function raidEnd(K,res){
      RD=null;clearInterval(beatT);const f=K.foe,foe={...f,maxHp:f.base,stats:{...f.stats,hp:f.base},raid:undefined},won=!!res.won;grace=5;
      if(!won){c.setHp(c.hpNow()-5);const msg=res.outcome==="timeout"?`O tempo acabou e ${f.name} foi embora.`:`${f.name} foi forte demais desta vez.`;c.log(msg,"bad");refresh();c.render();if(!fall(`${msg} O time foi curado no Centro Pokémon.`))W().say("",[msg,K.fixa?"Ele continua de guarda. Cure o time com itens e volte.":"Dá para tentar de novo enquanto a toca estiver brilhando."]);return;}
      c.fato?.({k:"raid",key:K.key});st().raids={[K.key]:1,...Object.fromEntries(Object.entries(st().raids).slice(-20))};const n=Math.round(f.level*K.stars*30*(window.hhFood?.has("ouro")?1.5:1))*(window.hhItensUso?.dinheiro(1,c.team())||1);money(n);const O=[];for(let i=0;i<K.stars-1;i++){const l=c.rollLoot("boss",f.types);if(l.slug){c.giveItem(l.slug,l.n);O.push({...l,name:c.itemName(l.slug)});}}
      c.team().forEach(p=>{if(!c.exp().teamHp[p.id]?.fainted)window.hhLife?.addHappy(p,3);});c.log(`Raid vencida: ${f.name}! ${br(n)}${O.length?` e ${O.map(l=>`${l.name} ×${l.n}`).join(", ")}`:""}.`,"good");ui.drop={L:[...O,{money:n,name:br(n)}],text:"A raid deu"};refresh();lights(W().cur);
      if(res.outcome==="catch")c.openCapture({foe,info:{...(res.foe||{}),pct:0,fainted:true},inBattle:false});else c.render();
    }
    /* arte do Pokémon do amigo: só dos endereços que o site já usa */
    const ARTES={},okImg=u=>/^#[a-z0-9]{1,9}$/.test(String(u||""))?ARTES[u]||"":/^https:\/\/(raw\.githubusercontent\.com\/PokeAPI|eoteckuikfmhfmkbbndc\.supabase\.co|play\.pokemonshowdown\.com|n4nd0-hub\.github\.io)\/[^\s"'<>()]{1,260}$/.test(String(u||""))?String(u):"";
    /* mensagens do grupo */
    function peer(p,o){
      const op=p.op;if(op==="inv"){const m=W().maps().includes(p.m)&&W().map(p.m);const fx=/^frost-g[0-3]$/.test(String(p.key));if(!m||!m.den&&!(fx&&c.region().id==="frostrine")||!c.known(m.region)||RD||!/^[a-z-]{3,20}$/.test(p.sp||""))return;const r={key:String(p.key).slice(0,60),map:m.id,sp:p.sp,stars:clamp(p.stars|0,3,5),end:Date.now()+clamp(p.left|0,6e4,L.SLOT)};if(st().raids[r.key])return;sfx("level");W().call(`<b>${esc(o.name)}</b> chamou você para uma raid ${"★".repeat(r.stars)} em ${esc(m.name)}`,"Ir",()=>join(m,r),40000);return;}
      if(!RD||p.key!==RD.key)return;const q=RD.mem[o.id];
      if(op==="hi"&&RD.phase==="lobby"){const nw=!q;if(nw&&Object.keys(RD.mem).length>=8)return;RD.mem[o.id]={name:String(o.name).slice(0,18),look:c.okLook(p.lk)||"ranger",lv:clamp(p.lv|0,1,100),at:Number(p.at)||Date.now(),seen:Date.now(),d:0,st:"f"};if(nw){hi();sfx("select");c.render();}}
      else if(op==="bye"&&q){if(RD.phase==="lobby")delete RD.mem[o.id];else q.st="o";c.render();}
      else if(op==="go"&&RD.phase==="lobby"&&Array.isArray(p.ids)&&p.ids.includes(myId())&&p.ids[0]===o.id&&p.foe?.moves)begin(p.foe,p.ids.slice(0,4));
      else if(op==="d"&&q){q.d=Math.max(q.d,Math.max(0,p.d|0));q.st=p.s==="o"?"o":"f";q.seen=Date.now();const a=p.a;if(a&&typeof a==="object")q.a={ai:String(a.i||"").slice(0,12),n:String(a.n||"").slice(0,24),i:okImg(a.i),h:clamp(a.h|0,0,100),lv:clamp(a.lv|0,1,100),up:clamp(a.up|0,0,6),mv:String(a.mv||"").slice(0,28),t:/^[A-Z][a-z]{2,8}$/.test(a.t||"")?a.t:"Normal",k:a.k|0};}
      else if(op==="art"&&q&&/^#[a-z0-9]{1,9}$/.test(p.ak||"")&&String(p.d||"").length<60000&&/^data:image\/(webp|png);base64,[\w+/=]+$/.test(p.d)&&Object.keys(ARTES).length<60){ARTES[p.ak]=p.d;for(const z of Object.values(RD.mem))if(z.a?.ai===p.ak)z.a.i=p.d;}
      else if(op==="win"&&RD.phase==="fight")RD.won=true;
    }
    async function join(m,r){
      if(ui.fighting||ui.busy||RD)return;const k=c.mayGo({map:m.id});if(k!==true){c.toast(k);return;}if(!/^frost-g/.test(r.key))forced[m.id]=r;const den=m.den||(m.guardas||[]).find(q=>"frost-g"+q[2]===r.key);if(!den)return;
      if(W().cur?.id!==m.id||Math.abs(W().pos.x-den[0])+Math.abs(W().pos.y-den[1])>6){ui.busy=true;W().stop();await window.hhEncFx?.cover("tech");if(m.region!==c.X().region)c.goRegion(m.region);const at=[1,0,2].find(i=>!(W().peers||[]).some(o=>o.map===m.id&&o.x===den[0]+i&&o.y===den[1]+1))??1;await W().enter(m.id,den[0]+at,den[1]+1,"up",{now:1});ui.busy=false;await c.reveal();}
      openRaid(m,r);
    }
    function invite(){if(!RD)return;const m=W().cur;W().tell("raid",{op:"inv",key:RD.key,m:m.id,sp:RD.sp,stars:RD.stars,left:RD.end-Date.now()});c.toast("Chamado enviado para o grupo.");}
    function modal(){
      if(!RD||RD.phase==="fight")return "";const d=RD.info,M=mem(),host=M[0]?.id===myId(),inn=M.some(q=>q.id===myId()),slots=Array.from({length:4},(_,i)=>M[i]),mates=(W().peers||[]).length;
      return `<div class="ex7-modal" role="dialog" aria-label="Raid"><div class="ex7-card w8-raid"><header><b>${esc(d?.name||"…")}</b><em>${"★".repeat(RD.stars)}</em><span>${(d?.types||[]).map(c.chip).join("")}</span>${RD.fixa?"":`<time>${c.fmtTime(RD.end-Date.now())}</time>`}</header>
        <div class="w8-raidart">${d?.img?`<img src="${esc(d.img)}" alt="">`:""}</div>
        <ul>${slots.map(q=>q?`<li><img src="${c.TS().url(q.look)}" alt=""><b>${esc(q.id===myId()?"Você":q.name)}</b><small>Lv. ${q.lv}</small></li>`:`<li class="off"><i>+</i></li>`).join("")}</ul>
        <div class="ex7-acts"><button type="button" class="ex7-btn ghost" data-ex="raid-out">Sair</button>${mates?`<button type="button" class="ex7-btn" data-ex="raid-inv">Chamar grupo</button>`:""}<button type="button" class="ex7-btn primary" data-ex="raid-go" ${host&&RD.phase==="lobby"?"":"disabled"}>${RD.phase==="load"?"Entrando…":host?M.length>1?`Começar com ${M.length}`:"Começar sozinho":inn?`${esc(M[0]?.name||"")} começa`:"Grupo cheio"}</button></div></div></div>`;
    }

    /* ---------- desenho no mapa ---------- */
    function lights(m){const r=raidOpen(m);W().lights(r?[[m.den[0]*24+36,m.den[1]*24,96,"r"]]:[]);}
    let told="";
    function onMap(m){
      steps=0;grace=Math.max(grace,3);lights(m);const r=raidOpen(m);if(r&&told!==r.key){told=r.key;dex(r.sp).then(d=>{if(W().cur?.id===m.id)W().call(`Raid ${"★".repeat(r.stars)} nesta área: <b>${esc(d.name)}</b>`,"",null,7000);});}
    }
    function ents(E,q,m){
      const {px,t,T,x0,x1,y0,y1}=q;
      for(const [x,y] of m.stops||[]){if(x<x0-1||x>x1||y<y0-1||y>y1+3)continue;const off=c.spotLeft("stop",m,x,y)>0,s=spin.k===x+","+y&&performance.now()-spin.t<1600;
        E.push({z:(y+1)*T+.2,fn(){const cx=x*T+12,cy=(y+1)*T-62+(q.L?0:Math.sin(t*2+x)*1.6),w=Math.abs(Math.cos(q.L?.5:t*(s?16:1.5)+x)),C=off&&!s?["#48306c","#9460cc","#e4c4ff"]:["#164a78","#34b4e4","#d8fbff"];
          for(let j=-13;j<=13;j++){const r=Math.sqrt(169-j*j),h=Math.max(1.5,r*w);px(cx-h-1,cy+j,h*2+2,1,"#0c2440");if(Math.abs(j)<12){const a=Math.sqrt(144-j*j)*w;px(cx-a,cy+j,a*2,1,j<-4?C[2]:C[1]);}if(Math.abs(j)<8){const a=Math.sqrt(64-j*j)*w;px(cx-a,cy+j,a*2,1,C[0]);}if(Math.abs(j)<4){const a=(4-Math.abs(j))*w;px(cx-a,cy+j,a*2,1,"#ffffff");}}
          if(s&&!q.L)for(let i=0;i<6;i++){const a=t*7+i;px(cx+Math.cos(a)*20,cy+Math.sin(a)*14,2,2,i%2?"#ffffff":"#7ce4f8");}}});}
      const r=m.den&&raidOpen(m);if(r){const [x,y]=m.den;if(x>x0-4&&x<x1+1&&y>y0-1&&y<y1+9)E.push({z:(y+1)*T+.2,fn(){const g=q.g,cx=x*T+36;if(!q.L)for(let i=0;i<3;i++){g.globalAlpha=.13+.05*Math.sin(t*2+i);const w=26-i*7;for(let k=0;k<190;k+=3)px(cx-w,(y+1)*T-40-k,w*2,3,"#ff8cd8");}g.globalAlpha=1;for(let i=0;i<r.stars;i++){const sx=cx-(r.stars-1)*6+i*12,sy=(y+1)*T-92+Math.sin(t*3+i*.7)*2;px(sx-1,sy-4,2,9,"#ffd23f");px(sx-4,sy-1,9,3,"#ffd23f");px(sx-2,sy-2,5,5,"#fff2a8");}}});}
    }

    return {fight,makeFoes,people,talk,onStep,tick,onMap,ents,stop,openRaid,modal,peer,used:(m,t)=>t==="raid"?!!raidOpen(m):null,
      hint:a=>a?.t==="stop"?"Girar":a?.t==="raid"?"Raid":"",name:n=>n.tr?.name||"",
      click(a){if(a==="raid-out")closeRaid();else if(a==="raid-inv")invite();else if(a==="raid-go")startRaid();else return false;return true;},
      robbed(p,o){const m=W().maps().includes(p.m)&&W().map(p.m);if(!m||!c.known(m.region))return;sfx("encounter");W().call(`A Equipe Balance cercou <b>${esc(o.name)}</b> em ${esc(m.name)}`,"Ajudar",()=>{W().tell("help",{},o.id);if(!ui.fighting)c.goTo(o.id);},20000);},
      help(p,o){if(helps.has(o.id))return;if(robbing){helps.add(o.id);W().call(`<b>${esc(o.name)}</b> está vindo ajudar`);}else if(ui.fighting&&window.hhArena?.battle&&!helps.has(o.id)&&Date.now()-Number(st().robAt||0)<3e5){helps.add(o.id);window.hhArena.aid(`ajuda de ${String(o.name).slice(0,18)}`,.35);}},
      gmRob(){const m=W().cur;if(m?.trs&&m.kind!=="in"&&m.region!=="chale")setTimeout(()=>rob(m,1),300);},
      gmRaid(){const m=W().cur;if(!m?.den){c.toast("Este lugar não tem toca de raid.");return;}const r=L.raidOf(m,Date.now(),true);delete st().raids[r.key];forced[m.id]=r;save();lights(m);W().call("A toca de raid acendeu nesta área.");},
      gmReset(){const w=st();w.beat={};w.robAt=0;for(const k in w.rest)if(k.startsWith("stop:"))delete w.rest[k];save();},
      get raid(){return RD;}};
  };
})();
