/* ============================================================
   V8 — Coliseu de Helikon: os oito Mestres, o mural dos amigos
   e o duelo entre dois jogadores dentro da Aventura.
   Mapas: world-maps-helikon.js (hel-arena, hel-coliseu).
   Cartões: public-card-v8.js. Batalhas: arena-online-v7.js.
   explore-v7.js chama hhColiseu(ctx) e usa o que ele devolve.
   ============================================================ */
(function(root){
  "use strict";
  /* time: "nome final | formas:nível a partir do qual aparecem | golpes" */
  const M={
    ferro:{n:"Calista",t:"Mestra do Bronze",ty:["Fighting","Steel"],c:"#b8743a",lay:"liga",hard:2,ph:"Escudo erguido, passo firme.",say:"Meu escudo já aguentou coisa pior. Quer tentar?",win:"Rachou o meu escudo! Isso merece respeito.",lose:"Firme nos pés da próxima vez.",after:"Vou mandar polir o escudo. Volte amanhã.",team:["machop:1,machoke:28,machamp:38|cross-chop,rock-slide,knock-off,bulk-up","pawniard:1,bisharp:45|iron-head,night-slash,brick-break,swords-dance","honedge:1,doublade:35,aegislash-shield:45|shadow-claw,iron-head,sacred-sword,swords-dance","beldum:1,metang:20,metagross:45|meteor-mash,zen-headbutt,earthquake,bullet-punch","riolu:1,lucario:25|aura-sphere,flash-cannon,dragon-pulse,extreme-speed"]},
    fogo:{n:"Bronteu",t:"Mestre da Forja",ty:["Fire","Ground"],c:"#c4502c",lay:"liga",hard:2,ph:"Tudo que presta passou pelo fogo.",say:"Chegue mais perto. A fornalha ainda está acesa.",win:"Esquentou de verdade! Faz tempo que eu não suava assim.",lose:"Você ainda está cru. Mais um pouco de fogo resolve.",after:"A fornalha apagou por hoje. Amanhã eu acendo de novo.",team:["numel:1,camerupt:33|earth-power,lava-plume,rock-slide,will-o-wisp","drilbur:1,excadrill:31|earthquake,iron-head,rock-slide,swords-dance","cyndaquil:1,quilava:14,typhlosion:36|flamethrower,shadow-ball,focus-blast,will-o-wisp","litwick:1,lampent:41,chandelure:50|flamethrower,shadow-ball,energy-ball,calm-mind","growlithe:1,arcanine:30|flare-blitz,extreme-speed,wild-charge,play-rough"]},
    mata:{n:"Dáfnia",t:"Mestra do Bosque",ty:["Grass","Poison"],c:"#4f9a4c",lay:"liga",hard:2,ph:"A flor mais bonita é a que tem espinho.",say:"Cuidado onde pisa. Aqui tudo está vivo, e tudo está ouvindo.",win:"Você passou pelos espinhos sem se machucar. Que raro.",lose:"Os espinhos avisaram.",after:"Preciso regar as mudas. Venha me ver amanhã.",team:["shroomish:1,breloom:23|seed-bomb,mach-punch,rock-tomb,spore","bounsweet:1,steenee:18,tsareena:29|power-whip,high-jump-kick,play-rough,u-turn","venipede:1,whirlipede:22,scolipede:30|megahorn,poison-jab,earthquake,swords-dance","roselia:1,roserade:28|petal-dance,sludge-bomb,dazzling-gleam,toxic","bulbasaur:1,ivysaur:16,venusaur:32|giga-drain,sludge-bomb,earth-power,sleep-powder"]},
    sombra:{n:"Melina",t:"Mestra do Crepúsculo",ty:["Ghost","Dark"],c:"#54407a",lay:"liga",hard:2,ph:"Nem toda sombra é sua.",say:"Eu já estava aqui antes de você entrar. Não reparou?",win:"Você enxerga bem no escuro. Gostei.",lose:"Durma de luz acesa hoje.",after:"O sol já está alto demais para mim. Amanhã.",team:["houndour:1,houndoom:24|flamethrower,dark-pulse,sludge-bomb,nasty-plot","absol:1|night-slash,psycho-cut,play-rough,swords-dance","misdreavus:1,mismagius:30|shadow-ball,dazzling-gleam,mystical-fire,will-o-wisp","eevee:1,umbreon:22|foul-play,moonlight,toxic,dark-pulse","gastly:1,haunter:25,gengar:36|shadow-ball,sludge-bomb,thunderbolt,hypnosis"]},
    mar:{n:"Nérion",t:"Mestre das Marés",ty:["Water","Ice"],c:"#2f8fb4",lay:"liga",hard:2,ph:"A maré sempre volta.",say:"O mar não tem pressa. Eu também não.",win:"Fui levado pela correnteza. Bela batalha!",lose:"A maré subiu depressa demais para você.",after:"A maré baixou. Ela volta amanhã, e eu também.",team:["staryu:1,starmie:25|surf,psychic,thunderbolt,recover","lapras:1|ice-beam,surf,thunderbolt,body-slam","horsea:1,seadra:32,kingdra:42|hydro-pump,dragon-pulse,ice-beam,dragon-dance","magikarp:1,gyarados:20|waterfall,crunch,earthquake,dragon-dance","feebas:1,milotic:20|scald,ice-beam,dragon-pulse,recover"]},
    raio:{n:"Keros",t:"Mestre da Tempestade",ty:["Electric","Flying"],c:"#d8a020",lay:"liga",hard:2,ph:"Piscou, perdeu.",say:"Ouviu o trovão? Então já é tarde.",win:"Você foi mais rápido que o raio. Como?!",lose:"Eu avisei. Já era tarde.",after:"Descarreguei tudo. Amanhã tem mais trovão.",team:["starly:1,staravia:14,staraptor:34|brave-bird,close-combat,u-turn,quick-attack","fletchling:1,fletchinder:17,talonflame:35|flare-blitz,brave-bird,u-turn,swords-dance","elekid:1,electabuzz:30,electivire:42|wild-charge,ice-punch,cross-chop,earthquake","mareep:1,flaaffy:15,ampharos:30|thunderbolt,dragon-pulse,focus-blast,thunder-wave","shinx:1,luxio:15,luxray:30|wild-charge,crunch,ice-fang,play-rough"]},
    oraculo:{n:"Sibila",t:"Oráculo do Coliseu",ty:["Psychic","Fairy"],c:"#b064c4",lay:"liga",hard:2,ph:"Eu já vi o fim desta luta.",say:"Sonhei com você ontem. No sonho, você hesitava.",win:"Isso não estava na visão. Que maravilha!",lose:"Foi igualzinho ao sonho.",after:"As visões cansam. Volte amanhã; eu já sei que você volta.",team:["clefairy:1,clefable:30|moonblast,flamethrower,calm-mind,moonlight","eevee:1,espeon:22|psychic,shadow-ball,dazzling-gleam,calm-mind","hatenna:1,hattrem:32,hatterene:42|psychic,dazzling-gleam,mystical-fire,giga-drain","abra:1,kadabra:16,alakazam:36|psychic,shadow-ball,focus-blast,recover","ralts:1,kirlia:20,gardevoir:30|moonblast,psychic,thunderbolt,will-o-wisp"]},
    campeao:{n:"Aristeu",t:"Campeão do Coliseu",ty:["Dragon"],c:"#b83838",lay:"liga",hard:4,ph:"A coroa pesa. Venha sentir.",say:"Sete Mestres, e você passou por todos. Então mostre a oitava batalha.",win:"Escute. Todo o Coliseu está gritando o seu nome.",lose:"Você caiu de pé. Isso também é raro por aqui.",after:"Deixe a multidão descansar. Amanhã a areia é nossa de novo.",team:["togepi:1,togetic:20,togekiss:35|air-slash,dazzling-gleam,flamethrower,nasty-plot","snorlax:1|body-slam,earthquake,crunch,rest","axew:1,fraxure:38,haxorus:48|dragon-claw,earthquake,poison-jab,dragon-dance","larvitar:1,pupitar:30,tyranitar:55|stone-edge,crunch,earthquake,ice-punch","gible:1,gabite:24,garchomp:48|dragon-claw,earthquake,stone-edge,swords-dance","dratini:1,dragonair:30,dragonite:55|outrage,extreme-speed,earthquake,dragon-dance"]}
  };
  const SETE=Object.keys(M).filter(k=>k!=="campeao"),FMT={1:"1 contra 1",3:"3 contra 3",6:"time todo",22:"dupla com 2",24:"dupla com 4",26:"dupla, time todo"};
  /* forma e golpes de cada um do time para um nível */
  function build(k,avg){const m=M[k],n=m.team.length;return m.team.map((s,i)=>{const [L,mv]=s.split("|"),lv=Math.max(5,Math.min(100,Math.round(avg)+m.hard-1+(i===n-1?1:0)));let sp="";for(const q of L.split(",")){const [a,b]=q.split(":");if(lv+(k==="campeao"?10:5)>=+b)sp=a;}return {sp,lv,moves:mv.split(",")};});}
  const prize=(k,lv)=>Math.round(lv*(k==="campeao"?500:180)/10)*10;
  root.hhColiseuData={MASTERS:M,SETE,build,prize};
  if(typeof document==="undefined")return;

  root.hhColiseu=function(c){
    const W=()=>root.hhWorld,{ui,esc,sfx,save}=c,day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
    const st=()=>{const w=c.wst();w.col=w.col||{};w.col.day=w.col.day||{};w.col.med=w.col.med||{};return w.col;};
    const won=k=>st().day[k]===day(),left=()=>SETE.filter(k=>!st().med[k]),br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR");
    const mod=v=>{ui.col=v;c.render();};

    /* ---------- Mestres ---------- */
    const photos={};
    function photo(k){
      if(photos[k])return photos[k];const u=W().npcArt("gr_"+k);if(!u)return Promise.resolve("");
      return photos[k]=new Promise(ok=>{const im=new Image();im.onload=()=>{const q=document.createElement("canvas");q.width=144;q.height=272;const g=q.getContext("2d");g.imageSmoothingEnabled=false;const F=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};F("#f6ecd6",0,0,144,272);F("#ecdcbc",0,0,144,40);for(const x of [0,112]){F("#fffdf4",x,28,32,180);F("#e0cfb0",x+20,28,12,180);F("#b9a283",x,24,32,4);}F("#e2c684",0,208,144,64);F("#c8a860",0,208,144,4);F("#c8a860",28,238,88,8);g.drawImage(im,8,50,128,192);ok(q.toDataURL());};im.onerror=()=>ok("");im.src=u;});
    }
    async function team(k){
      const S=root.hhArenaSurvival,L=build(k,c.teamAvg());if(!S?.makeSpecies)return null;
      const F=await Promise.all(L.map(async q=>{for(let i=0;i<2;i++)try{return await S.makeSpecies(q.sp,q.lv,M[k].hard*4,q.moves);}catch(e){}return null;}));return F.every(Boolean)?F:null;
    }
    const cardOf=(k,ph,foes)=>{const m=M[k];return {n:m.n,rg:"Helikon",id:String(10007+Object.keys(M).indexOf(k)*8111),st:k==="campeao"?5:4,px:1,ph,ap:{layout:m.lay,front:m.c,title:m.t,phrase:m.ph,names:true},bn:[0,0],
      tm:(foes||build(k,c.teamAvg()).map(q=>({name:"…",level:q.lv,types:m.ty,img:""}))).map((f,i)=>[String(i),f.name,f.types[0],f.level,f.img])};};
    function talk(n){
      const k=n.ar,m=M[k];if(!m)return false;const say=(l,cb)=>W().say(m.n,[].concat(l),cb);
      if(won(k)){say(m.after);return true;}
      if(k==="campeao"&&left().length){const L=left();say([L.length===SETE.length?"Eu sou o Campeão. Antes de mim, a areia tem sete Mestres.":"A plateia já está decorando o seu nome.",`Vença ${L.length>1?"estes Mestres":"este Mestre"} e volte: ${L.map(q=>M[q].n).join(", ")}.`]);return true;}
      say(m.say,()=>open(k));return true;
    }
    async function open(k){
      const v={kind:"npc",k,card:cardOf(k,""),foes:null,err:0};mod(v);sfx("page");
      const [ph,foes]=await Promise.all([photo(k),team(k)]);if(ui.col!==v)return;v.card=cardOf(k,ph,foes);v.foes=foes;v.err=foes?0:1;c.render();
    }
    async function fightNpc(v){
      const {k,foes}=v,m=M[k];if(!foes)return;mod(null);
      await c.fight({foe:foes[0],foes,trainer:m.n,scene:"coliseum",teamHp:{},keep:1,weather:"",art:[W().npcArt("gr_"+k)].filter(Boolean)},"versus",res=>after(k,foes,res));
    }
    function after(k,foes,res){
      const m=M[k];c.render();
      if(!res.won){W().say(m.n,[m.lose,"Seu time voltou inteiro da arena. Tente de novo quando quiser."]);return;}
      const s=st(),first=!s.med[k],pay=prize(k,Math.max(...foes.map(f=>f.level)))*(window.hhItensUso?.dinheiro(1,c.team())||1),t=c.trainer(),got=[];t.money=Number(t.money||0)+pay;s.day[k]=day();s.med[k]=s.med[k]||Date.now();s.wins=Number(s.wins||0)+1;
      for(let i=0;i<(k==="campeao"?3:1);i++){const l=c.rollLoot("boss",m.ty);if(l.slug){c.giveItem(l.slug,l.n);got.push(`${c.itemName(l.slug)} ×${l.n}`);}}
      c.log(`Você venceu ${m.n} no Coliseu: ${br(pay)}.`,"good");save();c.renderAll();c.render();sfx("level");
      const L=[m.win,`Você ganhou ${br(pay)}${got.length?` e ${got.join(", ")}`:""}.`],r=left().length;
      if(first)L.push(k==="campeao"?"Você venceu o Campeão do Coliseu!":r?`Mestres vencidos: ${SETE.length-r} de ${SETE.length}.`:"Você venceu os sete Mestres. O Campeão está esperando no alto da areia.");
      W().say(m.n,L);
    }

    /* ---------- amigos ---------- */
    const tell=(op,d,id)=>W().tell("duel",{op,...d},id),mine=()=>root.hhPubCard.mine();
    let timer=0;
    function friend(o){if(ui.fighting||ui.col)return;const v={kind:"friend",id:o.id,name:o.name,st:"view",at:Date.now()};mod(v);sfx("page");if(tell("req",{},o.id)===false){v.off=1;c.render();return;}wait(v);}
    const wait=v=>setTimeout(()=>{if(ui.col===v&&!v.card){v.late=1;c.render();}},7000);
    async function ask(f){
      const v=ui.col;if(v?.kind!=="friend"||v.st!=="view")return;Object.assign(v,{st:"wait",f,did:"c"+Math.random().toString(36).slice(2,10)});c.render();
      const card=await mine().catch(()=>null);if(ui.col!==v)return;if(tell("inv",{did:v.did,f,card,dx:c.duel?.dex(),tn:c.duel?.vale?.(v.name,f)?1:0},v.id)===false){v.off=1;v.st="view";c.render();return;}
      clearTimeout(timer);timer=setTimeout(()=>{if(ui.col===v&&v.st==="wait"){tell("cancel",{did:v.did},v.id);mod(null);c.toast(`${v.name} não respondeu.`);}},45000);
    }
    function close(){const v=ui.col;if(!v)return;clearTimeout(timer);if(v.st==="wait")tell("cancel",{did:v.did},v.id);if(v.st==="inv")tell("no",{did:v.did},v.id);mod(null);}
    async function versus(v,role){
      clearTimeout(timer);mod(null);W().stop();ui.busy=true;await c.cover("versus");const D=c.duel;await D?.antes(v,role);ui.busy=false;ui.fighting=true;document.body.classList.add("ex7-battle");if(D)D.sai();else{c.root.hidden=true;document.body.classList.remove("ex7-open");}
      const back=()=>{if(D){document.body.classList.remove("ex7-battle");D.volta();return;}ui.fighting=false;document.body.classList.remove("ex7-battle");c.root.hidden=false;document.body.classList.add("ex7-open");c.render();};
      const me=c.myName(),ok=await root.hhArena.duel({id:v.did,role,format:v.f>20?v.f-20:v.f,dbl:v.f>20,scene:D?.scene||"coliseum",names:role==="p1"?{p1:me,p2:v.name}:{p1:v.name,p2:me},onEnd:r=>{D?.acaba(v,role,r);back();W().say("",[r.noGo?"A batalha não chegou a começar.":!r.ended?"Você saiu da batalha.":r.won?`Você venceu ${v.name}!`:`${v.name} venceu desta vez.`]);}});
      if(!ok)back();else D?.comeca(v,role);await c.reveal();
    }
    function peer(p,o){
      const v=ui.col,id=o.id;
      if(p.op==="live"||p.op==="fim"){c.duel?.aviso(p,o);return;}
      if(p.op==="req"){mine().then(card=>tell("card",{card},id)).catch(()=>{});return;}
      if(p.op==="card"){if(v?.kind==="friend"&&v.id===id){v.card=root.hhPubCard.clean(p.card);c.render();}return;}
      const did=/^c[a-z0-9]{3,10}$/.test(p.did||"")?p.did:"";if(!did)return;
      if(p.op==="inv"){
        const same=v?.kind==="friend"&&v.id===id&&v.st==="view";if(ui.fighting||ui.raid||(v&&!same)||root.hhArena?.busy){tell("no",{did,busy:1},id);return;}
        const q={kind:"friend",id,name:String(o.name).replace(/^♛ /,"").slice(0,18),st:"inv",did,f:FMT[p.f]?+p.f:6,dx:p.dx,tn:p.tn?1:0,card:root.hhPubCard.clean(p.card)};sfx("encounter");
        const show=()=>{if(ui.fighting||(ui.col&&ui.col!==v))return;W().stop();mod(q);clearTimeout(timer);timer=setTimeout(()=>{if(ui.col===q)mod(null);},46000);};
        if(same||(!c.blocked()&&!W().talking))show();else W().call(`<b>${esc(q.name)}</b> quer batalhar com você`,"Ver cartão",show,40000);return;
      }
      if(!v||v.id!==id||v.did!==did)return;
      if(p.op==="yes"&&v.st==="wait"){v.dx=p.dx;versus(v,"p1");}
      if(p.op==="no"&&v.st==="wait"){clearTimeout(timer);mod(null);c.toast(p.busy?`${v.name} está ocupado agora.`:`${v.name} não quis batalhar.`);}
      if(p.op==="cancel"&&v.st==="inv"){clearTimeout(timer);mod(null);c.toast(`${v.name} desistiu do desafio.`);}
    }
    function mural(){
      const L=(W().peers||[]).slice(0,8);if(!L.length){W().say("",["O mural guarda os nomes de quem está na Aventura agora.","Nenhum amigo apareceu ainda."]);return;}
      W().say("",["Quem você quer chamar para a arena?"],id=>{const o=(W().peers||[]).find(q=>q.id===id);if(o)friend(o);},[...L.map(o=>[o.id,o.name]),["","Ninguém"]]);
    }

    /* ---------- janela do cartão ---------- */
    function modal(){
      const v=ui.col;if(!v)return "";const B=(k,l,x="",d="")=>`<button type="button" class="ex7-btn ${x}" data-ex="col-${k}" ${d}>${l}</button>`;
      const box=(t,body,acts)=>`<div class="ex7-modal" role="dialog" aria-label="${esc(t)}"><div class="ex7-card pc8-box"><b class="pc8-t">${esc(t)}</b>${body}<div class="ex7-acts">${acts}</div></div></div>`;
      if(v.kind==="npc")return box(`${M[v.k].n} aceita o desafio`,root.hhPubCard.html(v.card)+(v.err?`<p class="pc8-wait">A PokéAPI não respondeu. Tente de novo.</p>`:""),B("no","Agora não","ghost")+(v.err?B("retry","Tentar de novo","primary"):B("npc",v.foes?"Batalhar":"Carregando…","primary",v.foes?"":"disabled")));
      const card=v.card?root.hhPubCard.html(v.card):`<p class="pc8-wait">${v.off?"Você está invisível para a mesa. Apareça para desafiar alguém.":v.late?"O cartão não chegou. Seu amigo pode precisar recarregar a página.":"Buscando o cartão…"}</p>`;
      if(v.st==="inv")return box(`${v.tn?"Torneio: ":""}${v.name} quer batalhar: ${FMT[v.f]}`,card,B("no","Recusar","ghost")+B("yes","Aceitar","primary"));
      if(v.st==="wait")return box(`Esperando ${v.name} responder`,card,B("no","Cancelar","ghost"));
      return box(v.name,card,B("no","Fechar","ghost")+(v.off?"":[1,3,6,22,24,26].map(f=>B("ask",FMT[f][0].toUpperCase()+FMT[f].slice(1),"primary",`data-v="${f}"`)).join("")));
    }
    function click(a,val){
      const v=ui.col;if(!v)return;if(a==="col-no")close();else if(a==="col-npc")fightNpc(v);else if(a==="col-retry")open(v.k);else if(a==="col-ask"&&FMT[val])ask(+val);
      else if(a==="col-yes"&&v.st==="inv"){tell("yes",{did:v.did,dx:c.duel?.dex()},v.id);versus(v,"p2");}
    }
    return {talk,peer,mural,friend,desafia(o,f){friend(o);if(ui.col?.id===o.id)ask(f);},modal,click,name:n=>M[n.ar]?.n||"",hint:a=>a?.t==="mural"?"Desafiar amigo":""};
  };
})(typeof window!=="undefined"?window:globalThis);
if(typeof module!=="undefined")module.exports=globalThis.hhColiseuData;
