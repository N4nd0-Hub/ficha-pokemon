/* ============================================================
   V8 — Ginásios da Aventura: Sylphora (Sylvana, Grass), Nerona (Sunny, Water) e Altamuralha (Sebastian, Rock).
   Primeiro desafio: time fixo, até o nível "ate" do líder. Depois de vencer, abre o modo
   Implacável: seis Pokémon do Lv. 65 ao 100, conforme a Equipe de quem desafia.
   Mapas: syl-ginasio, ner-ginasio (world-maps-helikon.js) e alta-salao (world-maps-altamuralha.js). Batalha: arena-online-v7.js.
   explore-v7.js chama hhGinasio(ctx), como faz com o Coliseu.
   ============================================================ */
(function(root){
  "use strict";
  /* "@nome" = fakemon de fakemon-lideres-v8.js, com a lista de golpes "um" ou "imp" de lá */
  /* time: [espécie, nível (1º desafio) ou diferença do nível-base (Implacável), Ability, item, estilo, golpes] */
  const L={sylvana:{n:"Sylvana",t:"Líder do Ginásio de Sylphora",ty:"Grass",cena:"arvore",mapa:"syl-ginasio",ate:16,pre:3200,a:"a",cor:["#2eae78","#1f8660","#f8b830","#1f6044"],
    um:[["@chubansho",10,"","","speedy","um"],["@magnome",12,"","","bruiser","um"],["@trollossal",12,"","","tank","um"],["@cactombar",12,"","","attacker","um"],["@tsarperina",16,"","Sitrus Berry","special","um"]],
    imp:[["@chubansho",-1,"","Focus Sash","speedy","imp"],["@magnome",0,"","Soft Sand","bruiser","imp"],["breloom",0,"Technician","Life Orb","attacker","bullet-seed,mach-punch,rock-tomb,spore"],["@trollossal",0,"","Leftovers","tank","imp"],["@cactombar",1,"","Life Orb","attacker","imp"],["@tsarperina",2,"","Miracle Seed","special","imp"]],
    oi:["Chegou até aqui em cima? Então a Árvore gostou de você.","Eu sou a Sylvana. Cuido deste Ginásio e de tudo que cresce nele."],
    volta:["Olha só quem voltou! Da outra vez eu estava só regando.","Agora eu vou podar."],
    vence:["Ah! Você passou por mim como vento de primavera.","Gostei. Volte quando quiser me ver sem segurar nada."],venceI:["Nem a tempestade derrubou você… Que raízes!","Você venceu o meu Implacável. Pouca gente pode dizer isso."],
    perde:["Raiz curta não segura árvore alta. Treine e suba de novo."],perdeI:["Eu avisei que ia podar. Descanse, cresça e volte."]},
  sunny:{n:"Sunny",t:"Líder do Ginásio de Nerona",ty:"Water",cena:"concha",mapa:"ner-ginasio",ate:24,pre:4800,a:"o",cor:["#3cbcd0","#2488b0","#ffd04c","#1c5c80"],
    um:[["@superbeon",22,"","","special","um"],["@vaporage",22,"","","special","um"],["@blastoise",23,"","","tank","um"],["@empoleon",24,"","","bruiser","um"],["@laperion",22,"","Sitrus Berry","tank","um"],["@greninja",22,"","Greninjite","speedy","um"]],
    imp:[["@superbeon",-1,"","Life Orb","special","imp"],["@vaporage",0,"","Damp Rock","special","imp"],["@blastoise",0,"","Mystic Water","tank","imp"],["@empoleon",0,"","Shuca Berry","bruiser","imp"],["@laperion",1,"","Leftovers","tank","imp"],["@greninja",2,"","Greninjite","speedy","imp"]],
    oi:["Opa! Desceu até aqui sem prender a respiração? Já gostei de você!","Eu sou o Sunny. O mar entrou nesta concha faz uns mil anos e nunca mais quis sair. Eu também não."],
    volta:["Voltou! A água estava com saudade.","Da outra vez a gente brincou na beira. Quer ver como é lá no fundo?"],
    vence:["Hahaha! Que onda foi essa?","Você nada bem. Volte quando quiser conhecer a minha maré cheia."],venceI:["Uau… A maré virou, e fui eu que fiquei na areia!","Você venceu o meu Implacável. Isso merece uma flor."],
    perde:["Tomou caldo, hein? Acontece. Respira, seca o cabelo e tenta de novo!"],perdeI:["Maré cheia não perdoa. Descanse e volte, eu deixo a luz acesa."]},
  sebastian:{n:"Sebastian",t:"Líder do Ginásio de Altamuralha",ty:"Rock",cena:"catedral",mapa:"alta-salao",ate:32,pre:6400,a:"o",cor:["#6c84a4","#48607e","#dce4f0","#263444"],
    um:[["nosepass",28,"Sturdy","","tank","rock-slide,thunder-wave,spark,rest"],["boldore",29,"Sturdy","","attacker","rock-blast,headbutt,iron-defense,mud-slap"],["onix",30,"Rock Head","","tank","rock-slide,dragon-breath,bind,stealth-rock"],["rhyhorn",31,"Lightning Rod","","bruiser","bulldoze,smack-down,stomp,scary-face"],["lycanroc-midnight",32,"Vital Spirit","Sitrus Berry","attacker","rock-slide,crunch,counter,sucker-punch"]],
    imp:[["glimmora",-1,"Toxic Debris","Focus Sash","special","power-gem,sludge-wave,earth-power,spiky-shield"],["tyranitar",0,"Sand Stream","Smooth Rock","bruiser","stone-edge,crunch,ice-punch,stealth-rock"],["aerodactyl",0,"Tough Claws","Life Orb","speedy","stone-edge,dual-wingbeat,earthquake,fire-fang"],["garganacl",0,"Purifying Salt","Leftovers","tank","salt-cure,body-press,recover,iron-defense"],["lycanroc-dusk",0,"Tough Claws","Hard Stone","attacker","accelerock,close-combat,psychic-fangs,swords-dance"],["rhyperior",2,"Solid Rock","Assault Vest","bruiser","stone-edge,earthquake,megahorn,ice-punch"]],
    oi:["Você atravessou a nave inteira sem olhar para trás. Bom sinal.","Sebastian. Esta arena é minha, e esta gente veio ver se você aguenta."],
    volta:["De novo aqui. Achei que você tinha aprendido.","Na primeira vez eu segurei o peso. Hoje a montanha desce."],
    vence:["Hm. Faz tempo que ninguém me tira do lugar.","Guarde esse barulho na memória. É por você que estão gritando."],venceI:["…Nem uma avalanche. Impressionante.","Você venceu o meu Implacável. Esta areia não vai esquecer o seu nome."],
    perde:["Pedra não tem pressa. Volte quando você também não tiver."],perdeI:["Caiu de pé, pelo menos. Levante e volte."]},
  /* Frostrine: no trono está a Froslass com o rosto da princesa Valeria. A virada, a chefe, o jardim e o despertar ficam em valeria-v8.js */
  nevasca:{n:"Valeria Hiemys",t:"Líder de Frostrine",ty:"Ice",cena:"night",mapa:"frost-trono",ate:42,fixo:42,pre:16800,a:"a",cor:["#7cc4f0","#4a7cb8","#eaf6ff","#1c2748"],
    um:[["abomasnow",42,"Snow Warning","","tank","blizzard,wood-hammer,ice-shard,aurora-veil"],["mismagius",42,"Levitate","","special","shadow-ball,mystical-fire,will-o-wisp,power-gem"],["weavile",42,"Pressure","","speedy","icicle-crash,night-slash,ice-shard,swords-dance"],["dusknoir",42,"Pressure","","tank","shadow-punch,ice-punch,will-o-wisp,shadow-sneak"],["frosmoth",42,"Ice Scales","","special","ice-beam,bug-buzz,quiver-dance,giga-drain"],["@enormash",42,"","Sitrus Berry","bruiser","um"]],
    imp:[["ninetales-alola",-1,"Snow Warning","Light Clay","speedy","blizzard,moonblast,aurora-veil,encore"],["weavile",0,"Pressure","Life Orb","speedy","triple-axel,knock-off,ice-shard,swords-dance"],["@enormash",1,"","Leftovers","bruiser","imp"],["baxcalibur",0,"Thermal Exchange","Loaded Dice","bruiser","icicle-spear,glaive-rush,earthquake,dragon-dance"],["frosmoth",1,"Ice Scales","Leftovers","special","ice-beam,bug-buzz,quiver-dance,giga-drain"],["froslass-mega",2,"Snow Warning","","speedy","blizzard,shadow-ball,thunderbolt,destiny-bond"]],
    oi:["Você veio de fora. Ele também tinha vindo.","O povo daqui sorria para ele, no começo. Sorria muito.","Eu aprendi. Quem sorri também trai.","Daqui, ninguém sai."],
    volta:["Hoje as flores abriram um pouco mais."],
    vence:["Obrigada por não levantar a mão para ela."],venceI:["Meu pai teria gostado de você. Ele só ria quando perdia.","Volte quando quiser. Faz bem ouvir barulho de gente outra vez."],
    perde:["O gelo guarda tudo. Vai guardar você também."],perdeI:["Meu pai dizia que perder aqui era tradição. Tente de novo."]},
  /* Pináculo: o fundador da Equipe Balance matou o sumo sacerdote e ficou com o Ginásio. Time do Mestre.
     O Porygon2 segura a pancada, cresce (e toma os itens X) e passa tudo no Baton Pass; quem entra acaba com a luta.
     ia 5 = lê a jogada (arena-leitura-v8.js); bolsa = itens que ele gasta, por desafio. */
  vellkar:{n:"Aureon Vellkar",t:"Líder do Pináculo de Arceus",ty:"Normal",cena:"night",mapa:"pin-ginasio",ate:95,pre:50000,a:"o",cor:["#2f5fc0","#1c2f6c","#e4b850","#141428"],ia:5,
    bolsa:{um:[["full-restore",3],["max-revive",1],["max-mushrooms",2],["x-attack",2],["x-speed",2],["x-sp-atk",1]],imp:[["full-restore",5],["max-revive",2],["max-mushrooms",3],["x-attack",3],["x-speed",3],["x-sp-atk",2]]},
    um:[["porygon2",92,"Download","Eviolite","tank","tri-attack,agility,recover,baton-pass"],["snorlax",93,"Thick Fat","Leftovers","tank","body-slam,earthquake,curse,rest"],["slaking",93,"Truant","Life Orb","attacker","giga-impact,earthquake,throat-chop,ice-punch"],["ursaluna",94,"Guts","Flame Orb","bruiser","facade,headlong-rush,fire-punch,swords-dance"],["ursaluna-bloodmoon",94,"Mind's Eye","Life Orb","special","blood-moon,earth-power,vacuum-wave,calm-mind"],["maushold-family-of-four",95,"Technician","Loaded Dice","speedy","population-bomb,tidy-up,bite,encore"]],
    imp:[["porygon2",0,"Download","Eviolite","tank","tri-attack,agility,recover,baton-pass"],["snorlax",1,"Thick Fat","Leftovers","tank","body-slam,earthquake,curse,rest"],["slaking",1,"Truant","Life Orb","attacker","giga-impact,earthquake,throat-chop,ice-punch"],["ursaluna",1,"Guts","Flame Orb","bruiser","facade,headlong-rush,fire-punch,swords-dance"],["ursaluna-bloodmoon",1,"Mind's Eye","Life Orb","special","blood-moon,earth-power,vacuum-wave,calm-mind"],["maushold-family-of-four",3,"Technician","Loaded Dice","speedy","population-bomb,tidy-up,bite,encore"]],
    oi:["Eu também recebi o convite. Uma medalha, um time e a promessa de um pedido.","Todos sobem esta montanha para se ajoelhar. Eu subi para ver quem está no alto.","Um único ser pesa mais que todos os mundos juntos, e chamam isso de equilíbrio.","Vença, e a coroa é sua. Perca, e o meu pedido vai ser feito com Arceus de joelhos."],
    volta:["De volta ao prato. Ótimo. A balança não gosta de conta pela metade."],
    vence:["Então é você que pesa.","Guarde esta sensação. No alto da montanha ela não vai servir de nada."],venceI:["Duas vezes. Nem ele responderia por isso."],
    perde:["O prato desce. Sempre desce.","Levante-se. Quero que você esteja de pé quando ele se ajoelhar."],perdeI:["Ainda leve demais."]}};
  /* nível-base do Implacável: fica entre a média e o mais forte da Equipe, de 65 a 100 */
  const base=niv=>{const n=niv.map(Number).filter(v=>v>0);if(!n.length)return 65;const m=n.reduce((a,b)=>a+b,0)/n.length;return Math.max(65,Math.min(100,Math.round((m+Math.max(...n))/2)+1));};
  const time=(k,modo,niv)=>{const b=base(niv);return L[k][modo].map(([sp,lv,ab,it,es,mv])=>({sp,ab,it,es,mv:mv.split(","),lv:modo==="um"?lv:Math.max(65,Math.min(100,b+lv))}));};
  const premio=(k,modo,lv)=>modo==="um"?L[k].pre:lv*400;
  root.hhGinasioData={L,base,time,premio};
  if(typeof module!=="undefined")module.exports=root.hhGinasioData;
  if(!root.document)return;

  root.hhGinasio=function(c){
    const W=()=>root.hhWorld,{ui,esc,sfx,save}=c,dia=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR");
    const st=k=>{const w=c.wst();w.gin=w.gin||{};return w.gin[k]=w.gin[k]||{};},niveis=()=>c.team().map(p=>Number(p.level||1)),mod=v=>{ui.gin=v;c.render();};
    const arte=k=>k==="nevasca"&&st(k).um?"valeria":k;
    const data=t=>new Date(t).toLocaleDateString("pt-BR");
    function talk(n){const k=n.gin,l=L[k];if(!l)return false;const s=st(k);if(k==="nevasca"&&root.hhValeria?.talk?.(!!s.um))return true;W().say(l.n,s.um?l.volta:l.oi,()=>{sfx("page");mod({k,modo:s.um?"imp":"um"});});return true;}
    async function chama(k,modo){
      const S=root.hhArenaSurvival,A=root.hhArena;if(!S?.makeSpecies||!A?.wild)return null;
      const um=async q=>{for(let i=0;i<2;i++)try{const F=q.sp[0]==="@"&&root.hhFakemonLideres?.[q.sp.slice(1)];if(F)return await S.makeCustom(F,q.lv,modo==="um"?4:30,F[q.mv[0]],{fiel:modo==="um",build:q.es,abilityText:A.abil(F.ability),item:q.it?A.item(q.it):null});return await S.makeSpecies(q.sp,q.lv,modo==="um"?4:30,q.mv,{build:q.es,ability:q.ab,abilityText:A.abil(q.ab),item:q.it?A.item(q.it):null});}catch(e){}return null;};
      const F=await Promise.all(time(k,modo,niveis()).map(um));return F.every(Boolean)?F:null;
    }
    async function luta(v){
      if(v.st||!c.team().length)return;v.st="chama";v.erro=0;c.render();const foes=await chama(v.k,v.modo);if(ui.gin!==v)return;
      if(!foes){v.st="";v.erro=1;c.render();return;}
      const l=L[v.k],fr=v.k==="nevasca"&&v.modo==="um";mod(null);
      /* Valeria: a primeira vez vale a Vida real do time, como tudo em Frostrine */
      await c.fight({foe:foes[0],foes,trainer:v.k==="nevasca"?l.n:`Líder ${l.n}`,look:arte(v.k),scene:l.cena,...(fr?{}:{teamHp:{},keep:1}),weather:"",ia:l.ia||(v.modo==="imp"?4:2),...(l.ia?{fundo:v.modo==="imp"?30:6}:{}),...(l.bolsa&&root.hhLeitura?{bolsa:root.hhLeitura.bolsa(l.bolsa[v.modo])}:{})},"versus",res=>fim(v,foes,res));
    }
    function fim(v,foes,res){
      const l=L[v.k],s=st(v.k),I=v.modo==="imp";c.render();
      if(v.k==="nevasca"&&!I&&!v.final&&root.hhValeria?.fim){root.hhValeria.fim(!!res.won,l);return;}
      if(!res.won){W().say(l.n,[...(I?l.perdeI:l.perde),"Seu time voltou inteiro. Tente de novo quando quiser."]);return;}
      const nova=!s[v.modo],F=[];c.fato?.({k:"lider",gin:v.k});s[v.modo]=s[v.modo]||Date.now();s["n"+v.modo]=Number(s["n"+v.modo]||0)+1;if(nova)s["eq"+v.modo]=c.team().map(p=>String(p.name||"").slice(0,24));
      F.push(...(I?l.venceI:l.vence));
      if(nova||I&&s.dia!==dia()){const pay=premio(v.k,v.modo,Math.max(...foes.map(f=>f.level)))*(window.hhItensUso?.dinheiro(1,c.team())||1),t=c.trainer(),got=[];t.money=Number(t.money||0)+pay;s.dia=dia();for(let i=0;i<(I?3:1);i++){const q=c.rollLoot("boss",[l.ty]);if(q.slug){c.giveItem(q.slug,q.n);got.push(`${c.itemName(q.slug)} ×${q.n}`);}}F.push(`Você ganhou ${br(pay)}${got.length?` e ${got.join(", ")}`:""}.`);}
      else F.push("O prêmio do Implacável é um por dia. Hoje valeu pela batalha.");
      if(nova&&!I)F.push("O modo Implacável foi liberado!");
      c.log(`Você venceu ${v.k==="nevasca"?l.n:`${l.a} Líder ${l.n}`}${I?" no modo Implacável":""}.`,"good");save();c.renderAll();c.render();sfx("level");W().say(l.n,F);
    }
    function modal(){
      const v=ui.gin;if(!v)return "";const l=L[v.k],s=st(v.k),b=base(niveis()),P=root.hhPainel,src=root.hhTreinador?.src(arte(v.k),"frente")||"",oc=v.st==="chama";
      const cartao=(modo,nome,lv,n,extra,aberto)=>`<button type="button" class="gn8-m ${modo}${v.modo===modo?" on":""}" data-ex="gin-modo" data-v="${modo}" aria-pressed="${v.modo===modo}" ${aberto&&!oc?"":"disabled"}><b>${nome}</b><span><small>Nível</small><em>${lv}</em></span><span><small>Time</small><em class="bl">${"<i></i>".repeat(n)}</em></span><p>${extra}</p></button>`;
      return `<div class="ex7-modal gn8 gn8-${v.k}" style="--ga:${l.cor[0]};--gb:${l.cor[1]};--gc:${l.cor[2]};--gd:${l.cor[3]}" role="dialog" aria-label="Desafiar ${esc(l.n)}"><div class="gn8-c"><div class="gn8-f" aria-hidden="true"><i style="background-image:url('${esc(src)}')"></i></div>
        <div class="gn8-d"><header>${P?.gema(l.ty,44)||""}<div><h3>${esc(l.n)}</h3><small>${esc(l.t)}</small></div></header>
          <div class="gn8-ms">${cartao("um","Desafio",l.fixo?String(l.fixo):`até ${l.ate}`,L[v.k].um.length,s.um?`Vencido em ${data(s.um)}`:"Vença para liberar o Implacável",!s.um)}${cartao("imp","Implacável",s.um?`${Math.max(65,b-1)} a ${Math.min(100,b+2)}`:"65 a 100",L[v.k].imp.length,s.imp?`Vencido em ${data(s.imp)}`:s.um?"O nível acompanha a sua Equipe":"Bloqueado",!!s.um)}</div>
          ${v.erro?`<p class="gn8-e">A PokéAPI não respondeu. Tente de novo.</p>`:!c.team().length?`<p class="gn8-e">Sua Equipe está vazia.</p>`:""}
          <div class="gn8-a"><button type="button" class="nao" data-ex="gin-sai">Agora não</button><button type="button" class="sim" data-ex="gin-luta" ${oc||!c.team().length?"disabled":""}>${oc?"Chamando o time…":"Batalhar"}</button></div></div></div></div>`;
    }
    function click(a,val){const v=ui.gin;if(!v)return;if(a==="gin-sai")mod(null);else if(a==="gin-modo"&&!v.st&&(val==="um"?!st(v.k).um:!!st(v.k).um)){v.modo=val;sfx("select");c.render();}else if(a==="gin-luta")luta(v);}
    /* a vida dentro da concha: Pokémon e cardumes entram por uma boca, passeiam e saem pela outra.
       [espécie, y do caminho, altura do vaivém, velocidade, atraso, para que lado (1 = direita), tamanho] */
    const NADA=[[226,1010,46,34,0,1,1],[458,1050,40,34,58,1,.8],[370,1180,30,26,500,-1,1],[370,1204,30,26,522,-1,1],[223,1100,54,44,900,1,.8],[223,1122,54,44,926,1,.8],[223,1086,54,44,948,1,.8],[116,1240,22,17,1100,1,1],[230,960,34,21,300,-1,1],[131,1300,20,15,200,-1,1],[456,1160,60,30,1300,1,.9],[594,1330,26,19,760,1,1]],PARA=[[222,13,44],[222,44,55],[366,40,41],[120,17,53],[341,45,52],[90,10,48],[223,20,16]],bs={};
    function peixe(q,x,y,rt,c,c2){const f=rt?1:-1;q.px(x,y,5,2,c);q.px(x+1,y-1,3,1,c2);q.px(x+(f>0?-2:5),y-1+(q.t*8+x&1),2,2,c);q.px(x+(f>0?4:0),y,1,1,"#142036");}
    function mar(E,q,m){
      const B=root.hhBicho,W_=m.w*24,vai=W_+260;if(!B)return;
      for(const [i,[id,y0,am,v,at,dir,k]] of NADA.entries()){const d=(q.t*v+at)%vai,x=dir>0?d-130:W_+130-d,y=y0+Math.sin(d/90+i)*am;if(x<q.cam.x-90||x>q.cam.x+q.g.canvas.width+90||y<q.cam.y-20||y>q.cam.y+q.g.canvas.height+110)continue;
        E.push({z:y+50,fn(){const im=B.arte(id);if(!im)return;const w=Math.round(im.width*k),h=Math.round(im.height*k),X=Math.round(x-w/2-q.cam.x),Y=Math.round(y-h-q.cam.y+Math.sin(q.t*2+i)*2),c=q.g;q.shadow(x,y+16,Math.min(16,w*.3));c.save();if(dir>0){c.translate(X+w,Y);c.scale(-1,1);c.drawImage(im,0,0,w,h);}else c.drawImage(im,X,Y,w,h);c.restore();}});}
      for(const [i,[id,x,y]] of PARA.entries())E.push({z:y*24+23,fn(){const im=B.arte(id);if(im)q.bicho(bs[i]=bs[i]||{j:B.jeito?.(id),i},im,x*24,y*24,Math.sin(q.t*.4+i*2)>0,false);}});
      E.push({z:1e6,fn(){for(let c=0;c<7;c++){const dir=c%2?1:-1,d=(q.t*(26+c*5)+c*311)%vai,X=dir>0?d-60:W_+60-d,Y=[250,520,930,1080,1190,1330,1640][c]+Math.sin(q.t*.5+c)*40,C=[["#ffd04c","#fff0a8"],["#ff8c74","#ffd0b8"],["#8ce4f4","#e4ffff"]][c%3];for(let n=0;n<9;n++)peixe(q,Math.round(X+n*37%46-n*3),Math.round(Y+n*29%30+Math.sin(q.t*3+n)*2),dir>0,C[0],C[1]);}}});
    }
    /* a catedral: o fundo inteiro é uma imagem e a plateia é gente de verdade, de frente para a areia. Mesmas ovais de build-catedral.py */
    let FUNDO=null,GENTE=null;
    const fundo=()=>{if(!FUNDO){FUNDO=new Image();FUNDO.src="assets/webp/world/catedral.webp?v=20261228b1";}return FUNDO;};
    function gente(){
      if(GENTE)return GENTE;GENTE=[];const Q=[1,2,3,4,5,6,7,8,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,33,34,35],rd=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v);},ESC=[-2.42,-.72,.72,2.42,0,Math.PI,-Math.PI];let n=0;
      for(let k=0;k<5;k++){const rx=326+(k+.6)*34,ry=218+(k+.6)*30,cy=636-10*k,N=Math.round(Math.PI*(rx+ry)/29);
        for(let i=0;i<N;i++){n++;const a=(i+(k%2)*.5)/N*Math.PI*2-Math.PI,x=588+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;if(rd(n)<.16||Math.abs(x-588)<(y>636?66:126)||ESC.some(e=>Math.abs(Math.atan2(Math.sin(a-e),Math.cos(a-e)))*rx<19))continue;
          const s=Math.sin(a);GENTE.push({x:Math.round(x),y:Math.round(y),a,k,i:n,f:rd(n+900),r:Q[Math.floor(rd(n+400)*Q.length)],d:s<-.42?"down":s>.42?"up":Math.cos(a)<0?"right":"left"});}}
      return GENTE;
    }
    function catedral(E,q,m){
      const im=fundo(),c=q.cam,vw=q.g.canvas.width,vh=q.g.canvas.height;
      E.push({z:-1e9,fn(){if(im.complete&&im.naturalWidth)q.g.drawImage(im,c.x,c.y,vw,vh,0,0,vw,vh);else q.px(c.x,c.y,vw,vh,"#646a88");}});
      for(const p of gente()){if(p.x<c.x-20||p.x>c.x+vw+20||p.y<c.y-4||p.y>c.y+vh+52)continue;
        /* a "ola" dá a volta na arena; fora dela, alguém pula sozinho de vez em quando */
        let o=0,b=0;if(!q.L){const w=Math.sin(p.a-q.t*.9),z=(q.t*.35+p.f*9)%9;if(w>.93)o=Math.sin((w-.93)/.07*Math.PI/2)*7;else if(z<.5)o=Math.abs(Math.sin(z*4*Math.PI))*5;b=(q.t+p.f*20)%4.3<.14?3:0;}
        E.push({z:p.y,fn(){q.person("",p.d,b,p.x-12,p.y-22-Math.round(o),p.r);}});}
      for(const [i,o] of m.objs.entries())if(o.n==="seb_brasa"){const x=o.x*24+12,y=(o.y+1)*24-59;if(x<c.x-30||x>c.x+vw+30||y<c.y-10||y>c.y+vh+60)continue;
        E.push({z:(o.y+1)*24+.5,fn(){const t=q.L?0:Math.floor(q.t*9)+i*3;for(const [w,h,co] of [[13,26,"#e8602c"],[10,20,"#ff9430"],[6,13,"#ffd84c"],[3,7,"#fff8d0"]])for(let j=0;j<h;j+=2){const u=j/h,l=Math.max(1,Math.round(w*Math.pow(1-u,.8)*(.86+.2*Math.sin(t*1.9+j*.5)))),d=Math.round(Math.sin(t*.9+j*.32)*u*3.4);q.px(x-l+d,y-j,l*2,2,co);}
          if(!q.L)for(let z=0;z<4;z++){const k=(q.t*.8+z*.25+i*.13)%1;q.g.globalAlpha=1-k;q.px(Math.round(x+Math.sin(k*6+z*2)*8),Math.round(y-20-k*34),2,2,z%2?"#ffd84c":"#ff9430");}q.g.globalAlpha=1;}});}
      if(q.L)return;
      E.push({z:1e6,fn(){const g=q.g;for(const [x,w,k,co] of [[520,26,.34,"#ffe0a0"],[572,34,.12,"#fff4d0"],[628,28,-.2,"#bfe4ff"]]){g.globalAlpha=.075+.02*Math.sin(q.t*.8+x);for(let y=150;y<720;y+=3)q.px(Math.round(x-(y-150)*k),y,Math.round(w+(y-150)*.12),3,co);}
        for(let i=0;i<34;i++){const x=420+((i*97+q.t*(4+i%3*2))%340),y=170+((i*61+q.t*(5+i%4*2))%520);g.globalAlpha=.35+.35*Math.sin(q.t*1.7+i);q.px(Math.round(x),Math.round(y),i%4?1:2,i%4?1:2,"#fff0c0");}g.globalAlpha=1;}});
    }
    /* pétalas caindo sobre a arena */
    const COR=["#f2606c","#ff9c90","#e4a8f0","#bc78d0","#ffe468","#94d858"];
    function ents(E,q,m){if(m.id==="alta-salao")return catedral(E,q,m);if(m.id==="altamuralha"){fundo();return;}if(q.L)return;if(m.id==="ner-ginasio")return mar(E,q,m);if(m.id!=="syl-ginasio")return;E.push({z:1e6,fn(){const w=m.w*24,h=m.h*24;for(let i=0;i<54;i++){const f=i*1.7,x=((i*173.3+q.t*(9+i%5*4)+Math.sin(q.t*1.3+f)*14)%w+w)%w,y=((i*291.7+q.t*(16+i%4*5))%h+h)%h,g=Math.sin(q.t*3+f)>0;q.px(Math.round(x),Math.round(y),g?3:2,g?2:3,COR[i%6]);q.px(Math.round(x),Math.round(y),1,1,"#fff4e8");}}});}
    return {talk,abre:(k,modo)=>mod({k,modo}),premia:k=>fim({k,modo:"um",final:1},[{level:L[k].ate}],{won:true}),modal,click,ents,name:n=>L[n.gin]?.n||"",get aberto(){return !!ui.gin;}};
  };
})(typeof window!=="undefined"?window:globalThis);
