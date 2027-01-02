/* ============================================================
   V8 — Frostrine: a névoa que fecha a região, o frio, o acampamento, as emboscadas
   em horda, os quatro guardiões e a porta do trono. Contas em frostrine-regras-v8.js,
   mapas em world-maps-frostrine.js. explore-v7.js chama hhFrost(ctx).
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhFrostRegras;if(!R)return;
  window.hhFrost=c=>{
    const W=()=>window.hhWorld,AT=window.hhWorldAtlas||{},{ui,esc,toast,sfx,gm}=c,T=24,REG="frostrine",ENTRADA=["frostrine",65,150];
    const est=()=>{const w=c.wst();return w.frost=R.limpa(w.frost);},aqui=()=>W()?.cur,dentro=()=>c.X().region===REG,preso=()=>!gm.on&&R.preso(c.wst().frost||{}),pick=L=>L[Math.floor(Math.random()*L.length)];
    const fora=m=>m.kind==="out"&&!m.fundo,castelo=m=>/^frost-(castelo|trono)$/.test(m.id),vivos=()=>c.teamState().filter(q=>!q.fainted);
    const amigos={};// fogueiras dos amigos: id → camp
    const fogos=()=>[est().camp,...Object.values(amigos)].filter(q=>R.aceso(q)),pertoFogo=(m,x,y)=>fogos().some(q=>R.perto(q,m.id,x,y)),brasa=()=>vivos().some(q=>[q.p.type1,q.p.type2].some(t=>/^fire$/i.test(t||"")));

    /* ---------- a névoa ---------- */
    const TXT=["A névoa fecha o caminho. Não dá para ver a própria mão.","Você anda em linha reta e volta para o mesmo lugar."];
    function nevoa(){const f=est();W().stop();sfx("error");W().say("",[...TXT,f.lider?"Ela está mais fina do que antes. Mas ainda não abriu.":"Alguém, no castelo, não quer que ninguém saia."]);}
    /* true = não passa */
    function barra(m,w){
      if(w.trono){if(gm.on||R.trono(est()))return false;const n=R.guardas(est());sfx("error");W().say("",["A porta do trono tem quatro lacres de gelo.",n?`${n} já ${n>1?"se partiram":"se partiu"}. ${4-n===1?"Falta um guardião.":`Faltam ${4-n} guardiões.`}`:"Cada lacre responde a um guardião, em algum lugar do castelo."]);return true;}
      const to=W().map(w.to);if(!to)return false;if(m.region===REG&&to.region!==REG&&preso()){nevoa();return true;}
      if(w.to==="frost-castelo"&&m.id===REG)semente();return false;
    }
    /* as salas mudam de tempos em tempos; o sorteio é o mesmo para todo o grupo */
    function semente(){const s=R.semente();if(s!==window.hhFrostSemente){window.hhFrostSemente=s;W().drop("frost-castelo");W().drop("frost-trono");}VAL?.sinc();}
    /* amigos podem estar além do que eu já abri: ir até eles não pula a história */
    const veta=id=>!gm.on&&(id==="frost-trono"&&!R.trono(est())||id==="frost-jardim"&&!est().lider)?"Você ainda não abriu esse caminho.":"";
    const fala=()=>"A névoa não deixa ninguém sair de Frostrine.";
    function onMap(m){
      VAL?.sinc();hud();luz();if(m.region!==REG){const f=c.wst().frost;if(f&&preso()&&m.region!=="chale"){setTimeout(()=>{if(aqui()?.region!==REG&&preso())W().enter(...ENTRADA,"up",{now:1}).then(()=>W().say("",["A névoa trouxe você de volta."]));},60);}else if(f?.preso&&m.region!=="chale")f.preso=0;return;}
      const f=est();if(!f.preso&&!R.livre(f)){f.preso=Date.now();c.save();setTimeout(()=>{sfx("encounter");W().say("",["Não há Centro Pokémon, nem loja, nem ninguém para pedir ajuda.","O frio já achou você. Junte lenha."]);},900);}
      if(m.guardas)for(const [x,y,g] of m.guardas)if(f.g[g])for(const q of [0,1]){m.solid[y*m.w+x+q]=0;m.acts.delete(y*m.w+x+q);}else bicho(g,m.guardas.find(q=>q[2]===g)[3]);
      if(R.aceso(f.camp))W().tell("fr",{m:f.camp.map,x:f.camp.x,y:f.camp.y,a:f.camp.ate,b:f.camp.b});
    }
    /* ordem do Mestre: "abre" (vale para quem venceu a líder), "forca" (abre para todos), "fecha" */
    function ordem(v){const f=est();if(v==="fecha"){f.solta=0;f.forca=0;f.preso=dentro()?Date.now():0;}else if(v==="forca")f.forca=Date.now();else f.solta=Date.now();c.save();hud();const L=R.livre(f);if(dentro()&&aqui())setTimeout(()=>{sfx(L?"level":"page");W().say("",v==="fecha"?["A névoa engrossa outra vez."]:L?["A névoa se abre devagar. Dá para ver a estrada.","O caminho está livre."]:["A névoa ficou mais fina. Mas alguém ainda a segura."]);},300);return v==="fecha"?"A névoa de Frostrine se fechou":L?"A névoa de Frostrine se abriu":"A névoa de Frostrine ficou mais fina";}

    /* ---------- frio ---------- */
    let seg=0,sal=0,aviso=0,cond={};
    function tick(dt,m){
      if(m.region!==REG||m.id===undefined)return;const f=est();seg+=dt;if(seg<.5)return;const d=seg;seg=0;if(gm.on&&gm.life||W().talking||c.blocked())return hud();
      const p=W().pos;if(!p)return;const C=c.cond(),o={onde:fora(m)?"fora":castelo(m)?"castelo":m.fundo?"castelo":"ruina",noite:C.tk==="night",nevasca:C.wk==="snow",tempestade:m.mood==="storm",fogo:pertoFogo(m,p.x,p.y),brasa:brasa()};cond=o;
      const antes=f.frio,r=R.passa(f,window.hhEquip?.passivo("vento")&&R.ritmo(o)>0?d*.5:d,o);if(r){c.setHp(c.hpNow()-Math.ceil(c.maxHp()*.1));c.paintHp();sfx("error");W().emote("🥶");c.save();const n=R.vivas(f).length;W().call(`<b>Hipotermia!</b> Sua Vida máxima caiu ${n*10}% por 30 minutos.${n>=3?" Volte para perto do fogo agora.":""}`,"",null,9000);if(c.hpNow()<1)c.endExpedition("O frio venceu você.");}
      else if(antes<70&&f.frio>=70&&Date.now()-aviso>4e4){aviso=Date.now();sfx("error");W().call("<b>Você está congelando.</b> Acenda uma fogueira ou entre em alguma ruína.","",null,7000);}
      if((sal+=d)>12){sal=0;c.save();}hud();
    }
    let ele=null,sig="";
    function hud(){
      const m=aqui(),on=dentro()&&m?.region===REG&&c.ui.view==="world";if(!on){ele?.remove();ele=null;sig="";return;}
      const f=est(),h=R.vivas(f),p=Math.round(f.frio),v=R.ritmo(cond),q=[p,h.length,f.lenha,f.pano,v>0?1:0,R.aceso(f.camp)?Math.ceil((f.camp.ate-Date.now())/6e4):0,f.camp?.b].join();if(q===sig&&ele?.isConnected)return;sig=q;
      if(!ele?.isConnected){ele?.remove();ele=document.createElement("div");ele.className="fr8";ele.addEventListener("click",e=>{if(e.target.closest("button"))menu();});(W().lat||W().el).prepend(ele);}
      const ic=n=>{const u=W().art(n);return u?`<img src="${u}" alt="">`:"";};
      ele.innerHTML=`<div class="fr8-t${p>=70?" mal":""}" title="Frio"><i class="fr8-i" aria-hidden="true"></i><span class="fr8-b" role="img" aria-label="Frio ${p}%"><u style="width:${p}%"></u></span><b>${p}%</b></div>${h.length?`<p>Vida máxima −${h.length*10}%<small>${c.fmtTime(Math.max(...h)-Date.now())}</small></p>`:""}<div class="fr8-m"><span title="Lenha">${ic("lenha")}${f.lenha}</span><span title="Pano">${ic("pano")}${f.pano}</span><button type="button">${R.aceso(f.camp)?`Fogo ${Math.ceil((f.camp.ate-Date.now())/6e4)} min`:"Acampar"}</button></div>`;
    }

    /* ---------- acampamento ---------- */
    const junto=f=>{const p=W().pos;return R.aceso(f.camp)&&f.camp.map===aqui()?.id&&p&&Math.hypot(f.camp.x-p.x,f.camp.y-p.y)<=R.FOGO.raio;};
    function lugar(){const m=aqui(),p=W().pos,ok=(x,y)=>{const k=y*m.w+x;return x>0&&y>0&&x<m.w-1&&y<m.h-1&&!m.solid[k]&&!m.warps.has(k)&&!m.acts.has(k)&&!m.stair[k]&&m.mat[k]!==2&&m.reach[k];};return [[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1]].map(([a,b])=>[p.x+a,p.y+b]).find(([x,y])=>ok(x,y));}
    const conta=()=>{const f=est();W().tell("fr",{m:f.camp.map,x:f.camp.x,y:f.camp.y,a:f.camp.ate,b:f.camp.b});};
    function menu(){
      if(c.blocked()||W().talking||W().moving)return;const f=est(),j=junto(f),O=[],F=R.FOGO,B=R.BARRACA;W().stop();
      if(!j)O.push(["fogo",`Acender uma fogueira (${F.lenha} de lenha)`]);else{O.push(["mais",`Pôr lenha no fogo (${F.mais})`]);if(!f.camp.b)O.push(["tenda",`Montar a barraca (${B.pano} panos e ${B.lenha} de lenha)`]);else O.push(["dorme",R.dormeEm(f)?`Descansar (em ${c.fmtTime(R.dormeEm(f))})`:"Descansar na barraca"]);}
      O.push(["come","Comer"],["n","Agora não"]);
      W().say("",[j?`O fogo ainda dura ${c.fmtTime(f.camp.ate-Date.now())}. Você tem ${f.lenha} de lenha e ${f.pano} ${f.pano===1?"pano":"panos"}.`:`Você tem ${f.lenha} de lenha e ${f.pano} ${f.pano===1?"pano":"panos"}. Galhos secos ficam no chão, em volta das árvores.`],faz,O);
    }
    function faz(v){
      const f=est(),diz=t=>W().say("",[].concat(t));
      if(v==="fogo"){if(f.lenha<R.FOGO.lenha)return diz(`Faltam galhos: você tem ${f.lenha} de ${R.FOGO.lenha}.`);const p=lugar();if(!p)return diz("Não dá para acender fogo aqui.");R.acende(f,aqui().id,...p);c.save();conta();sfx("level");luz();hud();W().call("<b>Fogueira acesa.</b> Fique perto dela para o frio passar.","",null,6000);}
      else if(v==="mais"){if(!R.alimenta(f))return diz(`Faltam galhos: você tem ${f.lenha} de ${R.FOGO.mais}.`);c.save();conta();sfx("select");hud();}
      else if(v==="tenda"){if(!R.barraca(f))return diz(`Para a barraca: ${R.BARRACA.pano} panos e ${R.BARRACA.lenha} de lenha. Você tem ${f.pano} e ${f.lenha}. Panos ficam nas ruínas da cidade.`);c.save();conta();sfx("level");hud();W().call("<b>Barraca de pé.</b> Agora dá para descansar.","",null,5000);}
      else if(v==="dorme"){if(R.dormeEm(f))return diz(`Você acabou de acordar. Dá para descansar de novo em ${c.fmtTime(R.dormeEm(f))}.`);const h=R.vivas(f).length;if(!R.dorme(f))return;(async()=>{ui.busy=true;await c.cover("tech");c.setHp(c.hpNow()+Math.ceil(c.maxHp()*.35));c.paintHp();c.save();ui.busy=false;await c.reveal();sfx("heal");hud();diz(["Você dormiu um pouco, com as costas para o fogo.",`+35% da Vida${h?", e uma hipotermia passou":""}. Seus Pokémon descansaram, mas as feridas continuam: só itens curam aqui.`]);})();}
      else if(v==="come"){ui.camp="eat";c.render();}
    }
    function comeu(){const f=est();f.frio=Math.max(0,f.frio-35);hud();}
    function luz(){const m=aqui();if(!m)return;m.L=(m.L||[]).filter(l=>!l.fr);if(m.region!==REG)return;for(const q of fogos())if(q.map===m.id){const l=[q.x*T+12,q.y*T+8,132,"f"];l.fr=1;m.L.push(l);}if(m.guardas)for(const [x,y,g] of m.guardas)if(!est().g[g]){const l=[x*T+24,y*T-10,110,"v"];l.fr=1;m.L.push(l);}}
    function peer(p,o){const a=Number(p.a);if(!/^frost[a-z-]*$/.test(p.m||"")||!(a>Date.now()))return;amigos[o.id]={map:p.m,x:p.x|0,y:p.y|0,ate:Math.min(a,Date.now()+R.FOGO.teto),b:p.b?1:0};luz();}

    /* ---------- lenha e pano no chão ---------- */
    const chao=m=>m.region===REG?[...(m.lenha||[]).map(q=>["lenha",...q]),...(m.pano||[]).map(q=>["pano",...q])].filter(([k,x,y])=>R.tem(est(),k,`${m.id}:${x},${y}`)):[];
    const no=(m,x,y)=>chao(m).find(q=>q[1]===x&&q[2]===y);
    function pega(m,q){if(!R.colhe(est(),q[0],`${m.id}:${q[1]},${q[2]}`))return;c.save();sfx("coin");hud();toast(q[0]==="lenha"?"+1 lenha":"+1 pano");}
    const fogoEm=(m,x,y)=>fogos().find(q=>q.map===m.id&&(q.x===x&&q.y===y));
    function use(m,x,y,a){
      if(m.region!==REG)return false;if(a?.t==="valeria"){window.hhValeria?.gelo();return true;}if(a?.t==="guarda"){guardiao(m,a.g);return true;}
      const q=no(m,x,y);if(q){pega(m,q);return true;}if(fogoEm(m,x,y)){menu();return true;}return false;
    }
    const hint=(m,x,y,a)=>m.region!==REG?"":a?.t==="guarda"?"Desafiar":a?.t==="valeria"?"Olhar":no(m,x,y)?"Pegar":fogoEm(m,x,y)?"Acampamento":"";

    /* ---------- a cada passo ---------- */
    let passos=0,mal=0;
    function onStep(m,x,y,tall,surf){
      if(m.region!==REG)return;const q=no(m,x,y);if(q)pega(m,q);passos++;mal++;const f=est(),noite=c.cond().tk==="night";
      if(m.espelho?.some(([a,b])=>a===x&&b===y)&&mal>6){mal=0;espelho(m);return "stop";}
      if(fora(m)&&!surf&&!pertoFogo(m,x,y)&&vivos().length&&Math.random()<R.horda(passos,noite)*(tall?1.4:1)){passos=0;horda(m);return "stop";}
      if(m.id==="frost-castelo"&&mal>70&&Math.random()<.02){mal=0;sfx("error");W().emote("❗");W().call(pick(["Uma porta bateu, em algum lugar.","Passos no andar de cima. O castelo não tem andar de cima.","As velas se apagaram, e voltaram.","Alguém disse o seu nome bem baixinho."]),"",null,6500,{tipo:"Castelo"});}
    }
    async function espelho(m){
      W().stop();ui.busy=true;sfx("encounter");await c.cover("tech");const p=W().pos,L=(m.salas||[]).filter(s=>!["entrada","vestibulo","guarda"].includes(s.k)&&Math.abs(s.x+7-p.x)+Math.abs(s.y+8-p.y)>18),K=(x,y)=>y*m.w+x;let at=null;
      for(let i=0;i<40&&!at&&L.length;i++){const s=pick(L),x=s.x+3+Math.floor(Math.random()*10),y=s.y+5+Math.floor(Math.random()*7);if(m.reach[K(x,y)]&&!m.solid[K(x,y)]&&!m.acts.has(K(x,y)))at=[x,y];}
      if(at)await W().enter(m.id,...at,"down",{now:1,quiet:1});ui.busy=false;await c.reveal();W().say("",["O espelho puxou você pela manga.","Esta não é a mesma sala."]);
    }

    /* ---------- emboscada em horda ---------- */
    const TIPOS={frostrine:["Ghost","Ice"],"frost-encostas":["Ice","Rock","Dark"],"frost-floresta":["Ghost","Ice","Grass"],"frost-lago":["Ice","Water","Flying"]};
    async function makeHorda(m,n){
      const S=window.hhArenaSurvival,tp=TIPOS[m.id]||["Ice","Ghost"],lv0=Math.max(14,Math.min(40,c.teamAvg()-(n>3?14:n>2?11:7)));
      const um=async i=>{for(let k=0;k<2;k++)try{const q=await S.makeWild({types:tp,level:lv0+Math.floor(Math.random()*4),bstCap:n>2?430:480,bonus:0,prefer:tp[i%tp.length]});if(q)return q;}catch(e){}return null;};
      return (await Promise.all(Array.from({length:n},(_,i)=>um(i)))).filter(Boolean);
    }
    async function horda(m,n=R.quantos(Math.random())){
      if(ui.fighting||ui.busy)return;W().stop();W().alert(1.2);sfx("encounter");ui.busy=true;const F=await makeHorda(m,n);ui.busy=false;if(aqui()!==m)return;if(F.length<2){passos=20;return;}
      const v=vivos().length,foge=Math.max(20,70-F.length*12),nm=F.map(q=>q.name).join(", ");
      W().say("",[`Emboscada! ${F.length} Pokémon saíram da neve e cercaram você.`,nm+"."],async r=>{
        if(r==="foge"){if(Math.random()*100<foge){sfx("select");passos=15;W().say("",["Você achou uma brecha e correu!"]);return;}W().say("",["Eles fecharam o caminho!"],()=>luta(m,F,v>1));return;}
        luta(m,F,r==="dois");
      },[["um","Enviar 1 Pokémon"],...(v>1?[["dois","Enviar 2 Pokémon"]]:[]),["foge",`Fugir (${foge}%)`]]);
    }
    const cena=m=>m.id==="frost-lago"?"water":m.id==="frost-floresta"?"forest":"mountain";
    async function luta(m,F,dois){
      await c.life.fight({foe:F[0],foes:F,trainer:"Horda",horda:1,dbl:dois,scene:cena(m),weather:c.cond().w.battle||"snow",ia:2},"boss",res=>{
        passos=0;c.render();if(res.won){const G=[],n=F.length;for(let i=0;i<Math.max(1,n-1);i++){const l=c.rollLoot("ground",TIPOS[m.id]||["Ice"]);if(l.slug){c.giveItem(l.slug,l.n);G.push({...l,name:c.itemName(l.slug)});}}const cura=pick(["potion","super-potion","super-potion","revive","full-heal"]);c.giveItem(cura,1);G.push({slug:cura,n:1,name:c.itemName(cura)});const f=est();f.lenha=Math.min(99,f.lenha+1);c.log(`Você venceu uma horda de ${n}.`,"good");c.save();hud();c.showGot(G,"A horda deixou para trás");return;}
        if(res.outcome==="fled"){c.setHp(c.hpNow()-Math.ceil(c.maxHp()*.08));c.paintHp();c.save();if(vivos().length&&c.hpNow()>=1){W().say("",["Você fugiu, mas levou uns arranhões."]);return;}}
        else c.setHp(c.hpNow()-Math.ceil(c.maxHp()*.15));c.save();if(!vivos().length||c.hpNow()<1)c.endExpedition("A horda passou por cima de vocês.");else W().say("",["A horda foi embora. Desta vez."]);
      });
    }

    /* ---------- os quatro guardiões: raids que só somem quando vencidas pela primeira vez ---------- */
    const BI={},NOMES=["Aegislash","Chandelure","Dusknoir","Avalugg"];
    function bicho(g,sp){if(BI[g])return;BI[g]={};fetch(`https://pokeapi.co/api/v2/pokemon/${sp}`).then(q=>q.json()).then(d=>{const im=new Image();im.onload=()=>{BI[g].im=im;W().redraw?.();};im.src=d.sprites?.front_default||"";}).catch(()=>{delete BI[g];});}
    const raid=(m,g)=>{const q=m.guardas.find(z=>z[2]===g);return {key:"frost-g"+g,map:m.id,sp:q[3],stars:5,end:Date.now()+3e8,fixa:1};};
    function guardiao(m,g){const f=est();if(f.g[g]){W().say("",["O gelo do chão está partido. O guardião não volta."]);return;}const q=m.guardas.find(z=>z[2]===g);W().say("",[`${NOMES[g]} guarda a ${q[4]}. Um dos quatro lacres do trono está com ele.`],v=>{if(v==="y")setTimeout(()=>c.life.openRaid(m,raid(m,g)),40);},[["y","Desafiar"],["n","Recuar"]]);}
    function ev(e){
      if(e.k==="raid"&&/^frost-g[0-3]$/.test(e.key||"")){const f=est(),g=+e.key.slice(-1);if(f.g[g])return;f.g[g]=Date.now();c.save();const m=aqui();if(m?.guardas)onMap(m);const n=R.guardas(f);setTimeout(()=>{sfx("level");W().call(n===4?"<b>O quarto lacre se partiu.</b> A porta do trono está aberta.":`<b>Um lacre se partiu.</b> ${n} de 4.`,"",null,9000);},1500);}
      if(e.k==="lider"&&e.gin==="nevasca"){const f=est();if(f.lider)return;f.lider=Date.now();c.save();setTimeout(()=>W().call(R.livre(f)?"<b>A névoa se abriu.</b> Já dá para sair de Frostrine.":"A névoa ficou mais fina. <b>Alguma coisa ainda a segura.</b>","",null,12000),2500);}
    }

    /* ---------- cair em Frostrine: sem Centro, você acorda nas cinzas do acampamento ---------- */
    function cai(msg,onde,acorda){
      const e=c.exp(),f=est(),L=c.teamState();e.boss=null;ui.ev=null;ui.q=[];if(!L.some(q=>!q.fainted)&&L[0]){const id=L[0].p.id;e.teamHp[id]={...(e.teamHp[id]||{}),pct:.25,fainted:false,status:""};}
      c.setHp(Math.max(c.hpNow(),Math.ceil(c.maxHp()*.3)));f.frio=35;passos=0;c.log(msg||"Você desmaiou.","bad");c.save();c.render();const k=onde||(f.camp&&W().maps().includes(f.camp.map)?[f.camp.map,f.camp.x,f.camp.y+1]:ENTRADA);
      W().enter(k[0],k[1],k[2],"up").then(()=>W().say("",[msg||"Você desmaiou.",acorda?acorda:f.camp?"Você acordou nas cinzas do último acampamento.":"Você acordou no portão das ruínas.","Só um dos seus Pokémon conseguiu ficar de pé. Cuide do resto com itens."]));return e;
    }

    /* ---------- desenho ---------- */
    function ents(E,q,m){
      if(m.region!==REG)return;const t=q.t,{g,px}=q,vis=(x,y,a=2)=>x>=q.x0-a&&x<=q.x1+a&&y>=q.y0-a&&y<=q.y1+a;
      for(const [k,x,y] of chao(m)){const a=AT[k];if(a&&vis(x,y))E.push({z:(y+1)*T-3,fn(){q.spr(a,x*T-a[4],(y+1)*T-a[5]);if(!q.L&&(t+x*.7)%2.4<.25)q.star(x*T+17,y*T+8);}});}
      for(const f of fogos())if(f.map===m.id&&vis(f.x,f.y,4)){const a=AT.frfogo,b=AT.frbarraca;if(f.b&&b)E.push({z:f.y*T+2,fn(){q.spr(b,(f.x-3)*T-b[4]-4,f.y*T-b[5]+6);}});
        if(a)E.push({z:(f.y+1)*T-2,fn(){const X=f.x*T+12,Y=(f.y+1)*T-8,n=q.L?0:Math.floor(t*10),s=Math.min(1,.45+(f.ate-Date.now())/3e5);q.spr(a,f.x*T-a[4],(f.y+1)*T-a[5]);
          for(const [w,h,co] of [[8,24,"#d8401c"],[6,18,"#ff7a28"],[4,12,"#ffc23c"],[2,6,"#fff6b0"]])for(let j=0;j<h*s;j++){const u=j/(h*s),l=Math.max(1,Math.round(w*Math.pow(1-u,.75)*(.84+.22*Math.sin(n*1.7+j*.6)))),d=Math.round(Math.sin(n*.8+j*.35)*u*3);px(X-l+d,Y-j,l*2,1,co);}
          if(!q.L)for(let i=0;i<5;i++){const k=(t*.6+i*.2)%1;g.globalAlpha=1-k;px(Math.round(X+Math.sin(k*7+i*2)*9),Math.round(Y-16-k*40),2,2,i%2?"#ffd84c":"#ff9430");}g.globalAlpha=1;}});}
      if(m.guardas)for(const [x,y,i] of m.guardas){if(est().g[i]||!vis(x,y,6))continue;E.push({z:(y+1)*T+1,fn(){const X=x*T+24,Y=(y+1)*T,im=BI[i]?.im,b=q.L?0:Math.sin(t*1.8)*2;for(let k=0;k<3;k++){g.globalAlpha=.12+.05*Math.sin(t*2+k);const w=34-k*9;for(let j=0;j<120;j+=3)px(X-w,Y-10-j,w*2,3,"#a48cff");}g.globalAlpha=1;q.shadow(X,Y-4,26);if(im)g.drawImage(im,Math.round(X-im.width/2-q.cam.x),Math.round(Y-im.height+12+b-q.cam.y));for(let k=0;k<5;k++){const sx=X-24+k*12,sy=Y-100+Math.sin(t*3+k*.7)*2;px(sx-1,sy-4,2,9,"#c8b4ff");px(sx-4,sy-1,9,3,"#c8b4ff");px(sx-2,sy-2,5,5,"#ffffff");}}});}
      if(m.porta){const [x,y]=m.porta;if(vis(x,y,5))E.push({z:(y+1)*T+.5,fn(){const f=est();for(let i=0;i<4;i++){const X=x*T+24+i*16,Y=(y+1)*T-52,on=!!f.g[i];if(on){g.globalAlpha=.35+.15*Math.sin(t*2+i);px(X-7,Y-7,14,14,"#54d0f4");g.globalAlpha=1;px(X-4,Y-5,8,10,"#a8f4ff");px(X-5,Y-4,10,8,"#a8f4ff");px(X-2,Y-3,4,4,"#ffffff");}}if(R.trono(f)){g.globalAlpha=.5+.2*Math.sin(t*2);px(x*T+47,(y+1)*T-84,2,84,"#e8ffff");g.globalAlpha=1;}}});}
      VAL?.ents(E,q,m);
      // a barreira: colunas de névoa subindo na boca da estrada
      if(preso())for(const [k,w] of m.warps){if(!w.vala)continue;const x=k%m.w,y=k/m.w|0;if(!vis(x,y,8))continue;const sul=y>m.h/2;E.push({z:1e6-1,fn(){for(let i=0;i<7;i++){const s=(x*7+i*13)%17,X=x*T+12+Math.sin(t*.7+s)*16,Y=(sul?y*T-i*13+10:y*T+i*13+14)+Math.sin(t*.9+s*2)*5,r=22-i*1.6;g.globalAlpha=.34-i*.035;for(let j=-r;j<r;j+=3){const l=Math.sqrt(r*r-j*j)*1.5;px(Math.round(X-l),Math.round(Y+j*.62),Math.round(l*2),2,i%3?"#dcecfa":"#ffffff");}}g.globalAlpha=1;}});}
      if(q.hd){const f=est();q.hd.frio=f.frio>45?(f.frio-45)/55:0;}else if(!q.L){const f=est();if(f.frio>45)E.push({z:2e6,fn(){const k=(f.frio-45)/55,w=g.canvas.width,h=g.canvas.height,n=Math.round(10+k*26);g.globalAlpha=.16+k*.4;for(let i=0;i<w;i+=6){const a=(Math.sin(i*.37)*.5+.5)*n*.7+n*.3;px(q.cam.x+i,q.cam.y,6,a,"#eaf6ff");px(q.cam.x+i,q.cam.y+h-a,6,a,"#eaf6ff");}for(let j=0;j<h;j+=6){const a=(Math.sin(j*.41+2)*.5+.5)*n*.7+n*.3;px(q.cam.x,q.cam.y+j,a,6,"#eaf6ff");px(q.cam.x+w-a,q.cam.y+j,a,6,"#eaf6ff");}g.globalAlpha=1;}});}
    }
    const VAL=window.hhValeriaCria?.({...c,est,cai:(...a)=>cai(...a),R})||null;
    const self={veta,barra,onMap,tick,use,hint,onStep,ents,ev,cai,peer,menu,ordem,preso,fechada:()=>!R.livre(est()),dentro,comeu,fala,nevoa,horda:()=>horda(aqui()),corte:x=>x?.region===REG&&Array.isArray(x.world?.frost?.hip)&&!(gm.on&&gm.life)?R.corte(x.world.frost):0,zera(){c.wst().frost=null;if(c.wst().gin)delete c.wst().gin.nevasca;const r=c.wst().raids||{};for(const k in r)if(/^frost-g/.test(k))delete r[k];est();VAL?.sinc();c.save();hud();},guardas(){const f=est();for(const i of [0,1,2,3])f.g[i]=f.g[i]||Date.now();c.save();if(aqui())onMap(aqui());},_:{gm:()=>gm.on,est,makeHorda,luta,espelho}};
    window.hhFrost.api=self;return self;
  };
})();
