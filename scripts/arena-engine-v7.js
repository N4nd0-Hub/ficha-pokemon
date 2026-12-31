/* ============================================================
   V7 — Arena Online: motor de batalha
   Resolve os turnos de uma batalha 1 contra 1 (até 6 Pokémon por
   lado) com as regras da ficha:
   • ordem: trocas → prioridade → Speed efetiva (estágios, Paralysis,
     clima) → empate no dado;
   • acerto: 1d100 ≤ precisão (teto de 90%, estágios de Precisão/Evasão);
     01–05 é Crítico Natural (dados de Power no máximo, ignora 1 dado de
     defesa); crítico aumentado (Focus Energy, golpes de crítico alto)
     amplia a margem em 5 por estágio e vale 4 por dado de Power;
   • dano: dados de Power + Attack/Sp.Atk efetivos + STAB (+1d6);
     super efetivo +1d6 e metade da defesa (4×: +2d6 e sem defesa);
     resistido perde metade do bônus e −1d6 (¼×: sem bônus e −2d6);
     imune: 0. Defesa efetiva tira dados; nunca abaixo de 1d6;
   • estágios −6…+6: +1 fica até sair de campo, +2 ou mais dura 2 rodadas,
     reduções duram 3 rodadas (regra 9 da ficha);
   • status da ficha (dano + nível÷5): Burn (1d6/turno, físico −1 dado),
     Deep Burn (1d10), Poison (1d8), Toxic (+1d8 por rodada), Paralysis
     (Speed −50%, 1d4=1 perde a ação), Sleep (1d3 turnos), Freeze (5–6 no
     1d6 descongela), Confusion (1d3 turnos; 1–3 no 1d6 se fere em 1d8 e
     perde a ação);
   • clima: Chuva (Water +1d6, Fire −1d6), Sol (o contrário),
     Tempestade de areia e Granizo (1d6 por turno em quem não resiste);
   • efeitos dos textos de golpes e abilities lidos por arena-rules-v7.js;
   • Evasão (regra 3): Reativa (junto do golpe, Precisão inimiga −25) e
     Ativa (gasta a ação, −50). Depois de 3 evasões seguidas cada nova
     custa 1/16 do HP Máximo (com Pressure do rival: depois de 2, 1/8). Crítico
     natural ignora; Freeze e Sleep impedem;
   • gimmicks (uma de cada por time na batalha): Mega Evolução (nova
     forma: tipos, atributos e ability), Terastalização (vira o Tera Type,
     STAB do Tera Type +2d6) e Z-Move (golpe do tipo do Cristal Z com
     Power turbinado que não erra). Mega e Tera não vão no mesmo Pokémon;
   • itens da Bolsa (só nos modos solo): curas, reviver, curar status;
   • item segurado (lido por item-rules-v7.js): Leftovers, Life Orb, Choice,
     itens de tipo (+1 dado da QD), bagas de HP baixo, bagas de resistência,
     Focus Sash, Rocky Helmet, Scope Lens, Air Balloon, Weakness Policy…
   Não depende da tela: recebe as funções de regra por injeção.
   ============================================================ */
(function(root){
  "use strict";
  const RULES=(typeof module!=="undefined"&&module.exports)?require("./arena-rules-v7.js"):root.hhArenaRules;
  // mesma chave das tabelas de golpes ("Kings Shield" → "king's shield", "U Turn" → "u-turn")
  const key=s=>{const k=key0(s);return RULES?.canon?RULES.canon(k):k;};
  const ITEMS=(typeof module!=="undefined"&&module.exports)?require("./item-rules-v7.js"):root.hhItemRules;
  const EFX=(typeof module!=="undefined"&&module.exports)?require("./arena-efeitos-v8.js"):root.hhEfeitos;
  const key0=s=>String(s||"").toLowerCase().replace(/[^a-z0-9' -]/g,"").trim();

  function movePriority(move){
    if(move?.fx)return move.fx.priority||0;
    return RULES.parseMove(move).priority||0;
  }

  const STAT_KEYS=["atk","def","spa","spd","spe","acc","eva"];
  const MAJOR=new Set(["psn","tox","brn","dbrn","par","slp","frz"]);

  function create(rules){
    let X=null; // efeitos de golpes e Abilities (arena-efeitos-v8.js), ligado no fim de create
    const rand=rules.rand||Math.random;
    const d=(n)=>1+Math.floor(rand()*n);
    const roll=(n,f=6)=>Array.from({length:Math.max(0,n)},()=>d(f));
    const sum=a=>a.reduce((x,y)=>x+y,0);
    const chance=p=>p>=100||d(100)<=p;
    const powerDice=p=>{const t=rules.powerToDice(p);const m=/^(\d+)d6$/.exec(String(t));return m?Number(m[1]):0;};
    const normT=t=>rules.normalizeType(t)||"";
    /* Posições em campo: simples usa "p1" e "p2"; dupla usa também "p1b" e "p2b"
       (o segundo Pokémon de cada treinador). other(s) é o alvo atual de s. */
    let CB=null;
    const baseOf=s=>String(s).slice(0,2);
    const opp=s=>baseOf(s)==="p1"?"p2":"p1";
    /* Horda: até quatro selvagens de uma vez contra um ou dois Pokémon do treinador (posições p2, p2b, p2c, p2d) */
    const POSD=["p1","p1b","p2","p2b"],POSH=[...POSD,"p2c","p2d"],lugares=b=>b.horda?POSH:b.dbl?POSD:["p1","p2"];
    const posOf=b=>b.dbl?lugares(b).filter(x=>b.sides[x]&&!b.sides[x].empty):["p1","p2"];
    const foesOf=(b,s)=>posOf(b).filter(x=>baseOf(x)!==baseOf(s));
    const allyOf=(b,s)=>b.dbl?(posOf(b).find(x=>x!==s&&baseOf(x)===baseOf(s))||null):null;
    const upAt=(b,x)=>!!(x&&b.sides[x]&&!b.sides[x].empty&&!b.sides[x].team[b.sides[x].active]?.fainted);
    const other=s=>{
      const b=CB;if(!b||!b.dbl)return opp(s);
      const t=b._tg?.[s];
      if(t&&t!==s&&upAt(b,t))return t;
      const fs=foesOf(b,s);
      return fs.find(x=>(x.length===2)===(String(s).length===2)&&upAt(b,x))||fs.find(x=>upAt(b,x))||fs[0]||opp(s);
    };
    /* quem pode entrar na posição s (não desmaiado e fora de campo) */
    const benchOf=(b,s)=>{const sd=b.sides[s],fora=new Set([sd.active]);
      if(b.dbl)for(const x of lugares(b))if(x!==s&&baseOf(x)===baseOf(s)&&b.sides[x]&&!b.sides[x].empty)fora.add(b.sides[x].active);
      return sd.team.map((t,i)=>i).filter(i=>!sd.team[i].fainted&&!fora.has(i));};

    /* ---------- Preparação ---------- */
    function prepMon(m){
      const moves=(m.moves||[]).map(mv=>({...mv,fx:RULES.parseMove(mv)}));
      const g=m.gimmick||{};
      const gimmick={megaForms:(g.megaForms||[]).filter(f=>f&&f.name&&f.stats).slice(0,6),teraType:normT(g.teraType)||"",crest:g.crest&&(Number(g.crest.x)||Number(g.crest.y))?{x:Number(g.crest.x)||0,y:Number(g.crest.y)||0}:null,zType:normT(g.zType)||"",zOnly:String(g.zOnly||"").slice(0,40),zTitle:String(g.zTitle||"").slice(0,48)};
      // item segurado: o leitor de itens transforma o texto em efeito de batalha
      let item=null;
      if(m.item&&m.item.name&&ITEMS){
        const r=ITEMS.interpret(m.item);item={name:String(m.item.name),...r.battle};
        if(item.species?.length){const who=`${m.name} ${m.species||""}`.toLowerCase();if(!item.species.some(x=>who.includes(String(x).toLowerCase())))item.inactive=true;}
      }
      let types=m.types||[];
      // Memory / Drive / Plate: muda o tipo do golpe exclusivo (e do Pokémon) de quem conhece o golpe
      if(item&&!item.inactive&&item.form){
        const fk=key(item.form.move);const knows=moves.some(mv=>key(mv.name)===fk);
        if(knows){moves.forEach(mv=>{if(key(mv.name)===fk)mv.type=item.form.type;});if(item.form.setTypes)types=[item.form.type];}
      }
      return {...m,types,moves,gimmick,item,origTypes:types.map(normT).filter(Boolean),abil:RULES.parseAbility(m.ability||"",m.abilityText||"")};
    }
    function monState(m){
      const hp=Math.max(1,Number(m.maxHp||m.stats?.hp||1));
      return {hp,maxHp:hp,fainted:false,status:null,slp:0,tox:0,cnf:0,stages:[],persist:{},crit:0,
        aegis:[],aegisUse:0,aegisT:"",flinch:false,enteredTurn:1,lastMove:"",lastType:"",fury:0,swagger:0,nextPhys:0,nextDouble:null,nextHalf:false,
        hurt:{phys:0,spec:0,any:false},used:{},protectStreak:0,abilStages:[],evadeStreak:0,part:false,itemGone:false,lock:null,metro:{k:"",n:0},
        semi:null,charge:null,recharge:false,sub:0,destiny:false,perish:0,cursed:false,seeded:null,taunt:0,encore:null,disable:null,yawn:0,tar:null,lastIdx:-1,baton:false};
    }
    function newBattle({id,format,p1,p2,damage:dmgMode,slots,endless,deep,horda}){
      const side=(info)=>({id:info.id,name:info.name,active:0,needSwitch:false,pending:null,hazards:{tspikes:0,rocks:false,spikes:0,web:false},field:{},faintedLastTurn:false,
        gim:{mega:null,tera:null,z:false},items:!!info.items,healMult:info.healMult??1,
        team:info.team.map(monState)});
      const b={id,format,turn:1,phase:"choose",winner:null,reason:"",weather:null,terrain:null,trickRoom:0,damage:dmgMode==="matrix"?"matrix":"classic",
        sides:{p1:side(p1),p2:side(p2)},teams:{p1:p1.team.map(prepMon),p2:p2.team.map(prepMon)},events:[],dbl:slots===2||!!horda,horda:!!horda,endless:!!endless,deep:!!deep,_tg:{}};
      if(b.dbl){
        // segundo Pokémon de cada treinador: herda time, perigos, campo e gimmicks do lado
        for(const k of ["p1","p2"]){
          const sd=b.sides[k];sd.slot=0;
          const sb=Object.create(sd);
          // desejos e substituto deixado são de cada posição, não do time
          Object.assign(sb,{active:Math.min(1,sd.team.length-1),needSwitch:false,pending:null,slot:1,empty:sd.team.length<2,wish:null,wishOk:0,healWish:false,passSub:0});
          if(horda&&k==="p1"&&slots!==2)sb.empty=true;
          b.sides[k+"b"]=sb;b.teams[k+"b"]=b.teams[k];
          if(horda&&k==="p2")for(const [q,n] of [["c",2],["d",3]]){const sx=Object.create(sd);Object.assign(sx,{active:Math.min(n,sd.team.length-1),needSwitch:false,pending:null,slot:n,empty:sd.team.length<=n,wish:null,wishOk:0,healWish:false,passSub:0});b.sides[k+q]=sx;b.teams[k+q]=b.teams[k];}
        }
      }
      CB=b;
      const events=[];
      // as abilities de entrada dos primeiros, na ordem de Speed
      const order=posOf(b).sort((x,y)=>effSpeed(b,y)-effSpeed(b,x));
      for(const s of order)onEnter(b,s,events,true);
      b.events=events;
      return b;
    }

    const activeMon=(b,s)=>b.teams[s][b.sides[s].active];
    const activeState=(b,s)=>b.sides[s].team[b.sides[s].active];
    const alive=(b,s)=>b.sides[s].team.some(m=>!m.fainted);
    const typesOf=(b,s)=>[...new Set((activeMon(b,s).types||[]).map(normT).filter(Boolean))];
    const abil=(b,s)=>activeMon(b,s).abil;
    const t_=(b,s)=>typesOf(b,s);
    /* item segurado ativo (não consumido e da espécie certa) */
    /* golpes de cura têm usos contados por batalha (RULES.curaUsos) */
    const curaResta=(b,s,m)=>{const n=RULES.curaUsos(m);return n?Math.max(0,n-(activeState(b,s).curas?.[key(m.name)]||0)):null;};
    const curaGasta=(b,s,m)=>{const ms=activeState(b,s);ms.curas=ms.curas||{};ms.curas[key(m.name)]=(ms.curas[key(m.name)]||0)+1;};
    /* Leppa e Hopo Berry seguradas: devolvem o uso do golpe de cura que acabou */
    const curaRepoe=(b,s,m,ev)=>{const it=itemOf(b,s),ms=activeState(b,s),k=key(m.name);if(!it?.usos||curaResta(b,s,m)!==0||X.semBaga(b,s))return;useUpItem(b,s,ev,"foi comido");ms.curas[k]=Math.max(0,ms.curas[k]-it.usos);ev.push({k:"info",text:`${m.name} de ${activeMon(b,s).name} recuperou ${it.usos} uso.`});};
    const itemOf=(b,s)=>{const it=activeMon(b,s).item;return it&&!it.inactive&&!activeState(b,s).itemGone&&!X.pesaItem(b,s)?it:null;};
    /* Laço: com a amizade no máximo (255), cada golpe fatal tem 25% de chance de deixar com 1 HP, até dar certo uma vez na batalha */
  /* Unsealed Soul: uma vez por batalha, o dano que derrubaria deixa com 1 de HP */
  function soulHold(side,T,tS,events){
    if(!T?.abil?.soulOnce||tS.soulUsed||tS.fainted)return false;
    tS.soulUsed=true;events.push({k:"ability",side,mon:T.name,name:T.abil.name});events.push({k:"info",text:`A alma de ${T.name} segurou a casca: ficou com 1 de HP!`});return true;
  }
  function bondHold(b,side,T,tS,events){
    if(!(tS.sub>0)&&(soulHold(side,T,tS,events)||X.segura(b,side,events)))return true;
    if(!T||Number(T.bond||0)<255||tS.bondUsed||tS.hp<=1||!chance(25))return false;
    tS.bondUsed=true;events.push({k:"info",text:`${T.name} aguentou firme com 1 HP para não decepcionar o treinador! (Laço)`});return true;
  }
  function useUpItem(b,s,events,text){
      const it=itemOf(b,s);if(!it)return;
      activeState(b,s).itemGone=true;activeState(b,s).gastou=true;
      events.push({k:"held",side:s,mon:activeMon(b,s).name,item:it.name,text:text||"foi consumido"});
      X.perdeuItem(b,s,events,it);
    }
    /* ainda tem alguém no banco para entrar? */
    const canEject=(b,s)=>benchOf(b,s).length>0&&!activeState(b,s).fainted&&!cercado(b,s);
    /* Domínio da Selva: o lado inimigo do dono não troca enquanto ele durar (quem desmaia sai normalmente) */
    const cercado=(b,s)=>key(abil(b,s).name)!=="sweet escape"&&(!!(b.domain?.trap&&!domAlly(b,s))||activeState(b,s).tar?.trap>0);
    const trapped=(b,s)=>cercado(b,s)||X.preso(b,s);
    /* item que um golpe do inimigo consegue tirar, e a Ability que não deixa (Sticky Mud, Sticky Hold) */
    const soltavel=(b,s)=>{const it=activeMon(b,s).item;return !activeState(b,s).itemGone&&RULES.tiravel(it)?it:null;};
    function grudado(b,s,by,events){
      const D=abil(b,s);if(!D.stick)return false;
      events.push({k:"ability",side:s,mon:activeMon(b,s).name,name:D.name,text:`não deixou soltar o ${activeMon(b,s).item?.name||"item"}!`});
      if(D.stick.spe&&by&&!activeState(b,by).fainted)addStage(b,by,"spe",-D.stick.spe,events,{src:D.name,fromFoe:true,rounds:3});
      return true;
    }
    const grounded=(b,s)=>!!(b.domain?.groundAll&&!domAlly(b,s))||b.campo?.gravity>0||!!activeState(b,s).raiz||!!activeState(b,s).derrubado||!(activeState(b,s).ima>0)&&key(abil(b,s).name)!=="eelevate"&&!typesOf(b,s).includes("Flying")&&key(abil(b,s).name)!=="levitate"&&!itemOf(b,s)?.groundImmune;
    const marca=(move,k)=>RULES.marca(move,k),isSound=move=>!!move?.fx?.sound||marca(move,"som");
    const isPunch=move=>marca(move,"soco"),contato=move=>marca(move,"contato");
    /* Condição escrita na ability (ver RULES.moveCond). who = quem tem a ability (HP cheio). */
    function condOk(c,b,atk,who,move,mtype,physical){
      if(!c)return true;
      if(c.types&&!c.types.includes(mtype))return false;
      if(c.cat&&c.cat!==(physical?"physical":"special"))return false;
      if(c.contact&&!contato(move))return false;
      if(c.punch&&!isPunch(move))return false;
      if(c.bite&&!marca(move,"mordida"))return false;
      if(c.sound&&!isSound(move))return false;
      if(c.slice&&!marca(move,"corte"))return false;
      if(c.pulse&&!marca(move,"pulso"))return false;
      if(c.recoil&&!(move?.fx?.recoil||move?.fx?.mech?.selfKO))return false;
      if(c.semi&&!move?.fx?.mech?.semi)return false;
      if(c.superEff&&typeMult(b,atk,mtype)<2)return false;
      if(c.overHalf){const ms=activeState(b,who);if(ms.hp*2<=ms.maxHp)return false;}
      if(c.fullHp){const ms=activeState(b,who);if(ms.hp<ms.maxHp)return false;}
      return true;
    }
    function heldSay(b,s,events,text){const it=itemOf(b,s);if(it)events.push({k:"held",side:s,mon:activeMon(b,s).name,item:it.name,text});}

    /* ---------- Estágios ---------- */
    function stageTotal(ms,stat){
      const v=ms.stages.filter(x=>x.stat===stat).reduce((a,x)=>a+x.n,0)+(ms.persist[stat]||0);
      return Math.max(-6,Math.min(6,v));
    }
    function stageMult(stat,st){
      const acc=stat==="acc"||stat==="eva";
      return st>=0?(acc?(3+st)/3:(2+st)/2):(acc?3/(3-st):2/(2-st));
    }
    /* o.semPos ignora estágios positivos (Unaware); o.semTudo ignora todos (Sacred Sword) */
    function effStat(b,s,stat,o){
      const m=activeMon(b,s),ms=activeState(b,s);let stg=stageTotal(ms,stat);if(o?.semTudo||o?.semPos&&stg>0)stg=0;
      let v=Math.floor(Math.max(0,Number(m.stats?.[stat]||0))*stageMult(stat,stg));
      const it=itemOf(b,s);
      if(it?.statMult?.[stat])v=Math.floor(v*it.statMult[stat]);
      // Protosynthesis / Quark Drive
      if(ms.protoOn&&m.abil?.proto){if(stat===ms.protoStat)v=Math.floor(v*(stat==="spe"?m.abil.proto.speMult:m.abil.proto.mult));if(stat==="spe"&&m.abil.proto.speedFlat)v+=m.abil.proto.speedFlat;}
      // auras do rival (Sword of Ruin e abilities iguais): reduzem o atributo de quem está do outro lado
      {const o=other(s),om=activeMon(b,o);if(om&&!activeState(b,o).fainted)for(const r of om.abil?.ruin||[])if(r.stat===stat&&!(m.abil?.ruin||[]).some(x=>x.stat===stat))v=Math.floor(v*(1-r.pct/100));}
      // Areia: Rock ganha SP.DEF ×1,5 · Neve: Ice ganha DEF ×1,5
      if(sandOn(b)&&stat==="spd"&&typesOf(b,s).includes("Rock"))v=Math.floor(v*1.5);
      if(tempo(b)?.kind==="snow"&&stat==="def"&&typesOf(b,s).includes("Ice"))v=Math.floor(v*1.5);
      {const B=b.domain?.statBuff;if(B&&B.stats.includes(stat)&&typesOf(b,s).includes(b.domain.type)&&(!B.allyOnly||domAlly(b,s)))v=Math.floor(v*B.mult);}
      if(stat==="spe"){
        if(ms.status==="par"&&key(m.abil?.name)!=="quick feet")v=Math.floor(v/2);
        if(tempo(b)&&(m.abil.weatherSpeed===tempo(b).kind||(m.abil.weatherSpeed==="hail"&&tempo(b).kind==="snow")))v*=2;
        else if(m.abil.weatherSpeed==="sand"&&b.domain?.sand)v*=2;
        if(m.abil.terrainSpeed&&b.terrain?.kind===m.abil.terrainSpeed)v*=2;
        if(b.sides[s].field.tailwind>0||(b.domain?.tailwind&&domAlly(b,s)))v*=2;
      }
      return X.stat(b,s,stat,v);
    }
    function effSpeed(b,s){return effStat(b,s,"spe");}
    /* aplica um estágio respeitando limites, imunidades e duração da ficha */
    function addStage(b,s,stat,n,events,{src="",cap=null,rounds,persist=false,fromFoe=false,monIdx,noMirror=false}={}){
      const side=b.sides[s],idx=monIdx??side.active,ms=side.team[idx],mon=b.teams[s][idx];
      if(!n||ms.fainted)return 0;
      if(stat==="all"){let t=0;for(const x of ["atk","def","spa","spd","spe"])t+=addStage(b,s,x,n,events,{src,cap,rounds,persist,fromFoe,monIdx,noMirror});return t;}
      // Contrary inverte as mudanças de estágio; Simple dobra
      {const ak=key(mon.abil?.name||""),n0=n;
        if(ak==="majestic reversal"){if(n0<0&&fromFoe&&chance(50)){const q=b.quem&&b.quem!==s?b.quem:other(s);events.push({k:"ability",side:s,mon:mon.name,name:mon.abil.name,text:"devolveu a redução!"});if(!b.espel){b.espel=1;addStage(b,q,stat,-1,events,{src:mon.abil.name,rounds:3});b.espel=0;}return 0;}n=-n;}
        else if(ak==="contrary"){n=-n;if(n0<0&&idx===side.active)X.roda(b,s,"virou",events,null,{});}else if(ak==="simple")n=Math.max(-6,Math.min(6,n*2));}
      if(n<0&&fromFoe&&idx===side.active&&itemOf(b,s)?.clearAmulet){heldSay(b,s,events,"impediu a redução");return 0;}
      if(n<0&&fromFoe){
        if(!furado(b,s)&&mon.abil.immune.statDrop||(ms.swagger>0&&mon.abil.critMode?.immuneDrops?.includes(stat))){
          events.push({k:"stage",side:s,mon:mon.name,stat,n,applied:0,blocked:true,total:stageTotal(ms,stat),src:mon.abil.name});return 0;
        }
        if(stat==="def"&&mon.abil.sandCore&&ms.used.sandCore&&!furado(b,s)){events.push({k:"stage",side:s,mon:mon.name,stat,n,applied:0,blocked:true,total:stageTotal(ms,stat),src:mon.abil.name});return 0;}
        if((b.domain?.guard?.includes(stat)&&domAlly(b,s))||(b.domain?.kinGuard?.includes(stat)&&domKin(b,s))){events.push({k:"stage",side:s,mon:mon.name,stat,n,applied:0,blocked:true,total:stageTotal(ms,stat),src:b.domain.name});return 0;}
        // imune só à queda de um atributo (Sire Pheromone) ou protegido por um aliado em campo (Queen Fragrancy)
        const guard=furado(b,s)?null:idx===side.active&&mon.abil.immune.stats?.includes(stat)?mon:matesUp(b,s).map(x=>activeMon(b,x)).find(m=>m.abil.immune.teamStats?.includes(stat));
        if(guard){events.push({k:"stage",side:s,mon:mon.name,stat,n,applied:0,blocked:true,total:stageTotal(ms,stat),src:guard.abil.name});return 0;}
      }
      if(idx===side.active&&X.trava(b,s,stat,n,src,fromFoe,events))return 0;
      const cur=stageTotal(ms,stat);
      let applied=n>0?Math.min(n,6-cur):Math.max(n,-6-cur);
      if(cap!=null&&n>0)applied=Math.max(0,Math.min(applied,cap-cur));
      if(applied===0){events.push({k:"stage",side:s,mon:mon.name,stat,n,applied:0,total:cur,src});return 0;}
      if(persist)ms.persist[stat]=(ms.persist[stat]||0)+applied;
      else ms.stages.push({stat,n:applied,rounds:rounds!==undefined?rounds:(applied<0?3:applied>=2?2:null)});
      if(idx===side.active)events.push({k:"stage",side:s,mon:mon.name,stat,n,applied,total:stageTotal(ms,stat),src});
      if(idx===side.active){
        // Eject Pack: estágio reduzido → sai de campo no fim do turno
        if(applied<0&&itemOf(b,s)?.ejectPack&&canEject(b,s)){useUpItem(b,s,events,"tirou o Pokémon de campo");ms.eject=true;}
        // Mirror Herb do outro lado: copia o aumento
        const o=other(s);
        if(applied>0&&!noMirror&&!activeState(b,o).fainted&&itemOf(b,o)?.mirrorHerb){useUpItem(b,o,events,"copiou o aumento");addStage(b,o,stat,applied,events,{src:"Mirror Herb",noMirror:true});}
      }
      if(applied>0)stageHeal(b,s,idx,stat,events);
      if(idx===side.active){if(applied<0&&fromFoe)X.caiu(b,s,stat,applied,src,events);if(applied>0)X.subiu(b,s,stat,applied,src,events,ms.stages[ms.stages.length-1]?.rounds);}
      // Defiant: queda causada pelo inimigo. Ability e Sticky Web só valem no começo do turno seguinte
      if(applied<0&&fromFoe&&idx===side.active&&mon.abil.defiant&&!ms.fainted){
        if(src==="Sticky Web"||src===b.domain?.name||foesOf(b,s).some(x=>activeMon(b,x).abil?.name===src))ms.defiant=true;else defiant(b,s,events);}
      return applied;
    }
    function defiant(b,s,events){
      const ms=activeState(b,s),nm=activeMon(b,s).abil.name;ms.defiant=false;ms.defiantTurn=b.turn;
      ms.stages=ms.stages.filter(x=>!x.defiant);events.push({k:"ability",side:s,mon:activeMon(b,s).name,name:nm});
      const n=ms.stages.length;addStage(b,s,"atk",2,events,{src:nm,rounds:2});if(ms.stages.length>n)ms.stages[ms.stages.length-1].defiant=true;
    }
    const matesUp=(b,s)=>posOf(b).filter(x=>baseOf(x)===baseOf(s)&&upAt(b,x));
    /* "aumento de Estágios cura a equipe": uma vez por ação, mesmo que ela suba vários atributos */
    function stageHeal(b,s,idx,stat,events){
      for(const x of matesUp(b,s)){
        const A=activeMon(b,x).abil,H=A.stageHeal;if(!H||(H.stats.length&&!H.stats.includes(stat))||(!H.team&&(x!==s||idx!==b.sides[x].active)))continue;
        let done=false;for(let i=events.length-1;i>=0&&/^(stage|heal|teamheal|info|ability)$/.test(events[i].k);i--)if(events[i].stageHeal===x){done=true;break;}
        if(done)continue;
        const T=b.sides[x].team,act=new Map(matesUp(b,x).map(p=>[b.sides[p].active,p]));if(!T.some(m=>!m.fainted&&m.hp<m.maxHp))continue;
        events.push({k:"ability",side:x,mon:activeMon(b,x).name,name:A.name,stageHeal:x});
        if(healLocked(b,x,events))continue;
        const list=[];T.forEach((m,i)=>{
          if(m.fainted||m.hp>=m.maxHp)return;const n=Math.max(1,Math.floor(m.maxHp*H.frac));if(act.has(i)){heal(b,act.get(i),n,events,A.name);return;}
          const was=m.hp;m.hp=Math.min(m.maxHp,m.hp+Math.max(1,Math.floor(n*(b.sides[x].healMult??1))));list.push({idx:i,amount:m.hp-was,hp:m.hp});});
        if(list.length)events.push({k:"teamheal",side:x,src:A.name,list});
      }
    }

    /* ---------- Status ---------- */
    /* quem está atacando ignora Abilities (Mold Breaker, Aggressive Cuteness…): a imunidade que vem da Ability do alvo não segura */
    const furado=(b,s)=>!!(b.quem&&baseOf(b.quem)!==baseOf(s)&&abil(b,b.quem).breakImmune);
    function canStatus(b,s,st){
      const ms=activeState(b,s),mon=activeMon(b,s),types=typesOf(b,s);
      if(ms.fainted)return "fainted";
      {const fu=furado(b,s);if(!fu&&mon.abil.immune.status.has(st)||X.semStatus(b,s,st,fu))return "ability";}
      if(b.domain?.ward&&domAlly(b,s))return "domain";
      if(b.terrain?.kind==="misty"&&grounded(b,s)&&(MAJOR.has(st)||st==="cnf"))return "terrain";
      if(b.terrain?.kind==="electric"&&st==="slp"&&grounded(b,s))return "terrain";
      if((st==="brn"||st==="dbrn")&&types.includes("Fire"))return "type";
      if(st==="par"&&types.includes("Electric"))return "type";
      if((st==="psn"||st==="tox")&&(types.includes("Poison")||types.includes("Steel"))&&!(b.quem&&(key(abil(b,b.quem).name)==="corrosion"||X.tem(b,b.quem,"corrosao"))))return "type";
      if(st==="frz"&&types.includes("Ice"))return "type";
      if(st==="cnf")return ms.cnf>0?"already":"";
      if(ms.status)return "already";
      return "";
    }
    function giveStatus(b,s,st,events,src){
      const why=canStatus(b,s,st);const ms=activeState(b,s),mon=activeMon(b,s);
      if(mon?.raid&&/^(slp|frz|cnf)$/.test(st)&&!why){events.push({k:"info",text:`${mon.name} resistiu: chefe de raid não dorme, não congela e não fica confuso.`});return false;}
      if(!why&&X.protegeStatus(b,s,st,src)){events.push({k:"info",text:`O Safeguard protegeu ${mon.name}!`});return false;}
      if(!why&&/psn|tox/.test(st)&&X.roda(b,s,"absorveVeneno",events,null,{}))return false;
      if(why)X.barrouStatus(b,s,st,why,events);
      if(why){if(why==="ability"||why==="type")events.push({k:"status",side:s,mon:mon.name,st,fail:why,src:why==="ability"?mon.abil.name:""});
        else if(why==="domain")events.push({k:"info",text:`O ${b.domain.name} protegeu ${mon.name}!`});
        else if(why==="terrain")events.push({k:"info",text:`O ${T_LABEL()[b.terrain.kind]} protegeu ${mon.name}!`});return false;}
      if(st==="cnf")ms.cnf=d(3);
      else{ms.status=st;if(st==="slp")ms.slp=d(3);ms.frzHold=st==="frz"?b.domain?.frzHold||0:0;if(st==="tox")ms.tox=1;}
      events.push({k:"status",side:s,mon:mon.name,st,src});
      ms.stLock=!!(b.domain?.lockStatus&&src===b.domain.name);
      X.ganhouStatus(b,s,st,src,events);
      // bagas que curam status na hora (Lum, Cheri…) e Mental Herb (confusão)
      const it=itemOf(b,s);
      if(st==="cnf"&&it?.mentalHerb){ms.cnf=0;useUpItem(b,s,events,"curou a confusão");events.push({k:"statusEnd",side:s,mon:mon.name,st});return true;}
      if(it?.cure&&(it.cure==="any"||it.cure.includes(st))&&!statusLocked(b,ms)){
        if(st==="cnf")ms.cnf=0;else{ms.status=null;ms.slp=0;ms.tox=0;}
        useUpItem(b,s,events,`curou ${st==="cnf"?"a confusão":"o status"}`);events.push({k:"statusEnd",side:s,mon:mon.name,st});
      }
      return true;
    }

    /* ---------- Domínios ---------- */
    const WX_PT={rain:"a Chuva",sun:"o Sol forte",sand:"a Tempestade de areia",hail:"o Granizo",snow:"a Neve"};
    const baseSide=x=>String(x||"").replace(/[bcd]$/,"");
    /* o dono do Domínio e os aliados do tipo dele */
    const domKin=(b,x)=>domAlly(b,x)&&((b.domain.side===x&&b.domain.idx===b.sides[x].active)||typesOf(b,x).includes(b.domain.type));
    /* Domínio das Almas: o outro lado não recupera HP (avisa uma vez por rodada) */
    function healLocked(b,x,events,name){if(!b.domain?.noHeal||domAlly(b,x))return false;const S=b.sides[x];if(events&&S.noHealTurn!==b.turn){S.noHealTurn=b.turn;events.push({k:"info",text:`O ${b.domain.name} não deixa ${name||activeMon(b,x).name} recuperar HP!`});}return true;}
    /* Domínio do Conto de Fadas: tira as condições de quem está do lado do dono */
    function wardCure(b,x,events){const ms=activeState(b,x);if(ms.fainted||!(ms.status||ms.cnf>0))return;const st=ms.status||"cnf";ms.status=null;ms.slp=0;ms.tox=0;ms.cnf=0;events.push({k:"statusEnd",side:x,mon:activeMon(b,x).name,st});}
    const domAlly=(b,x)=>!!b.domain&&baseSide(x)===baseSide(b.domain.side);
    /* clima que está valendo: Air Lock suspende os efeitos, mas a duração continua correndo */
    const tempo=b=>b.weather&&!X.semTempo(b)?b.weather:null;
    const sandOn=b=>tempo(b)?.kind==="sand"||!!b.domain?.sand;
    /* foto dos perigos no último evento: a tela tira ou põe o desenho na hora, sem esperar a rodada acabar */
    function marcaHz(b,events){const e=events[events.length-1];if(e){e.hz={p1:{...b.sides.p1.hazards},p2:{...b.sides.p2.hazards}};e.fl={p1:{...b.sides.p1.field},p2:{...b.sides.p2.field}};}}
    /* Perigos: poePerigo coloca (Scorching Rocks põe todas as camadas e trava), tiraPerigos limpa só o que não está travado. */
    const HZ_MAX={rocks:1,spikes:3,tspikes:2,web:1},HZ_NOME={rocks:"Stealth Rock",spikes:"Spikes",tspikes:"Toxic Spikes",web:"Sticky Web"};
    function poePerigo(b,s,x,kind,events){
      const H=b.sides[x].hazards,max=HZ_MAX[kind],fixo=!!abil(b,s).hazFixo,n=Number(H[kind])||0;
      if(n>=max&&(!fixo||H.fixo?.[kind]))return false;
      const novo=fixo?max:n+1;H[kind]=max===1?true:novo;
      if(fixo){H.fixo={...(H.fixo||{}),[kind]:true};events.push({k:"ability",side:s,mon:activeMon(b,s).name,name:abil(b,s).name,text:`${HZ_NOME[kind]} no máximo, e ninguém retira!`});}
      return true;
    }
    function tiraPerigos(b,x,so){const H=b.sides[x]?.hazards;let any=false;if(H)for(const k of Object.keys(HZ_MAX))if((!so||so.includes(k))&&H[k]&&!H.fixo?.[k]){any=true;H[k]=HZ_MAX[k]===1?false:0;}return any;}
    /* Rapid Spin e Mortal Spin: soltam o usuário e limpam o lado dele, mesmo quando batem num Substitute */
    function gira(b,s,move,events){
      const aS=activeState(b,s),A=activeMon(b,s);if(aS.fainted)return;
      if(tiraPerigos(b,s)){events.push({k:"info",text:`${A.name} limpou os perigos do seu lado!`});marcaHz(b,events);}
      if(aS.seeded){aS.seeded=null;events.push({k:"info",text:`${A.name} se livrou do Leech Seed!`});}
      if(aS.aperto){aS.aperto=null;events.push({k:"info",text:`${A.name} se soltou!`});}
      if(key(move.name)==="rapid spin"&&!move.fx.stages.some(x=>x.who==="self"&&x.stat==="spe"))addStage(b,s,"spe",1,events,{src:move.name});
    }
    /* Stone Axe e Ceaseless Edge: o perigo fica depois do acerto, mesmo se o alvo desmaiar */
    function deixaPerigo(b,s,M,events){
      const x=other(s);if(!M?.deixa||activeState(b,s).fainted||baseSide(x)===baseSide(s))return;
      if(hazardBlocked(b,x)){events.push({k:"info",text:`O ${b.domain.name} não deixa perigos ali.`});return;}
      const H=b.sides[x].hazards;if(!poePerigo(b,s,x,M.deixa,events))return;
      events.push({k:"info",text:M.deixa==="rocks"?`Pedras pontiagudas flutuam no lado de ${activeMon(b,x).name}!`:`Spikes espalhados no lado de ${activeMon(b,x).name} (${H.spikes}/3)!`});marcaHz(b,events);
    }
    function clearHazards(b,sides,events,why){let any=false;for(const x of sides){if(tiraPerigos(b,x)){any=true;events.push({k:"hazard",side:x,kind:"all",layers:0,cleared:true});}}
      if(any){events.push({k:"info",text:why});marcaHz(b,events);}}
    const hazardBlocked=(b,x)=>!!b.domain?.blockHazards&&(b.domain.blockHazards==="all"||domAlly(b,x));
    function invokeDomain(b,s,D,events){
      const side=b.sides[s],mon=activeMon(b,s);
      if(b.domain&&!(b.domain.side===s&&b.domain.idx===side.active))endDomain(b,events,"foi substituído");
      b.domain={...D,side:s,idx:side.active,owner:mon.name};
      events.push({k:"domain",kind:D.kind,side:s,mon:mon.name,name:D.name});
      if(D.sweep)clearHazards(b,D.sweep==="all"?posOf(b):posOf(b).filter(x=>baseSide(x)===baseSide(s)),events,D.sweep==="all"?`As marés do ${D.name} lavaram todos os perigos do campo!`:`O ${D.name} varreu os perigos do lado de ${mon.name}!`);
      if(b.weather&&D.blockWeather?.includes(b.weather.kind)){const w=b.weather.kind;b.weather=null;events.push({k:"weather",kind:w,turns:0,end:true});events.push({k:"info",text:`O ${D.name} dissipou ${WX_PT[w]||w}!`});for(const x of posOf(b))if(b.sides[x].active!=null)paradoxCheck(b,x,events);}
      if(D.hail)setWeather(b,"hail",99,events,D.name);
      if(D.flatten){for(const x of posOf(b))if(!b.sides[x].empty){const m=activeState(b,x);m.stages=[];m.abilStages=[];m.persist={};}events.push({k:"info",text:`O ${D.name} zerou os estágios de todos!`});}
      if(D.blockTerrain&&b.terrain){events.push({k:"terrain",kind:b.terrain.kind,turns:0,end:true});b.terrain=null;for(const x of posOf(b))if(b.sides[x].active!=null)paradoxCheck(b,x,events);}
      if(D.ward)for(const x of posOf(b))if(domAlly(b,x)&&upAt(b,x))wardCure(b,x,events);
      for(const x of posOf(b)){if(x===s||!upAt(b,x))continue;
        if(D.burnOnInvoke&&d(100)<=D.burnOnInvoke)giveStatus(b,x,D.status,events,D.name);}
    }
    /* cura de fim de rodada do Domínio: o lado do dono, só um tipo ou também o banco */
    function domainHeal(b,events){
      const D=b.domain,H=D?.turnHeal;if(!H)return;const dono=baseSide(D.side);for(const x of H.all?[dono,opp(dono)]:[dono]){const T=b.sides[x].team,list=[];
      const act=new Map(posOf(b).filter(p=>baseSide(p)===x&&upAt(b,p)).map(p=>[b.sides[p].active,p]));
      T.forEach((m,i)=>{
        if(m.fainted||m.hp>=m.maxHp)return;const n=Math.max(1,Math.floor(m.maxHp*H.frac));
        if(act.has(i)){const p=act.get(i);if(!H.type||typesOf(b,p).includes(H.type))heal(b,p,n,events,D.name);return;}
        if(!H.bench||x!==dono)return;const was=m.hp;m.hp=Math.min(m.maxHp,m.hp+Math.max(1,Math.floor(n*(b.sides[x].healMult??1))));list.push({idx:i,amount:m.hp-was,hp:m.hp});});
      if(list.length)events.push({k:"teamheal",side:x,src:D.name,list});}
    }
    function statusLocked(b,ms){return !!(ms?.stLock&&b.domain?.lockStatus);}
    function endDomain(b,events,why){
      const D=b.domain;if(!D)return;b.domain=null;
      if(D.hail&&b.weather?.kind==="hail"){b.weather=null;events.push({k:"weather",kind:"hail",turns:0,end:true});}
      if(D.lockStatus)for(const x of Object.keys(b.sides))for(const t of b.sides[x].team||[])t.stLock=false;
      events.push({k:"domain",kind:D.kind,side:D.side,mon:D.owner,name:D.name,end:true,why});X.estados(b,events);
    }
    /* ---------- Entrada em campo ---------- */
    function setWeather(b,kind,turns,events,src,s){
      if(b.domain?.blockWeather?.includes(kind)){events.push({k:"info",text:`O ${b.domain.name} impede ${WX_PT[kind]||kind}!`});return false;}
      if(X.barraClima(b,s,kind,events))return false;
      if(s&&itemOf(b,s)?.weatherTurns)turns=Math.max(turns,itemOf(b,s).weatherTurns);
      if(s&&(/^(rain|sun)$/.test(kind)&&key(abil(b,s).name)==="steam veil"||X.tem(b,s,"climaX")))turns*=2;
      if(b.weather&&b.weather.kind===kind){b.weather.turns=Math.max(b.weather.turns,turns);}
      else b.weather={kind,turns,...(s?{por:s}:{})};
      events.push({k:"weather",kind,turns,src});
      for(const x of posOf(b))if(b.sides[x].active!=null)paradoxCheck(b,x,events);
      X.mudouClima(b,events);
    }
    const T_LABEL=()=>RULES.TERRAIN_LABEL||{electric:"Electric Terrain",grassy:"Grassy Terrain",psychic:"Psychic Terrain",misty:"Misty Terrain"};
    const onTerrain=(b,s,kind)=>b.terrain?.kind===kind&&grounded(b,s);
    function setTerrain(b,kind,turns,events,src,s){
      if(b.domain?.blockTerrain){events.push({k:"info",text:`O ${b.domain.name} não deixa nenhum Terrain se formar!`});return false;}
      if(b.campo?.silencio>0){events.push({k:"info",text:"Nenhum Terrain consegue se formar agora."});return false;}
      if(s&&/terrain extender/i.test(itemOf(b,s)?.name||""))turns=Math.max(turns,8);
      if(s&&X.tem(b,s,"climaX"))turns*=2;
      if(b.terrain&&b.terrain.kind===kind){b.terrain.turns=Math.max(b.terrain.turns,turns);}
      else b.terrain={kind,turns};
      events.push({k:"terrain",kind,turns:b.terrain.turns,src});
      for(const x of posOf(b))if(b.sides[x].active!=null)paradoxCheck(b,x,events);
      X.mudouTerreno(b,events);
      return true;
    }
    // status em todos os inimigos em campo ao entrar (Toxic Aura)
    function enterStatus(b,s,A,events,say){
      const st=A.onEnter.foeStatus;if(!st||activeState(b,s).fainted)return;
      const foes=foesOf(b,s).filter(x=>upAt(b,x));if(foes.length)say();
      for(const f of foes)giveStatus(b,f,st,events,A.name);
    }
    function onEnter(b,s,events,start){
      activeState(b,s).twinReady=!!abil(b,s).twin;
      const side=b.sides[s],ms=activeState(b,s),mon=activeMon(b,s),A=mon.abil,foe=other(s);
      ms.part=true;
      ms.enteredTurn=start?1:(b.phase==="switch"?b.turn:b.turn+1);
      // Domínio de Pedra: aliados Rock ignoram perigos; inimigos sofrem perigos mais fortes
      const bastion=!!(b.domain?.bastion&&domAlly(b,s)&&typesOf(b,s).includes("Rock"));
      const sharp=!!(b.domain?.hazardBoost&&!domAlly(b,s));
      if(bastion&&(side.hazards.tspikes||side.hazards.rocks||side.hazards.spikes||side.hazards.web))events.push({k:"info",text:`O Bastião de pedra protegeu ${mon.name} dos perigos!`});
      // Toxic Spikes: quem é Poison absorve, mesmo de Heavy-Duty Boots ou protegido pelo Bastião
      if(side.hazards.tspikes>0&&!side.hazards.fixo?.tspikes&&typesOf(b,s).includes("Poison")){side.hazards.tspikes=0;events.push({k:"hazard",side:s,kind:"tspikes",layers:0,cleared:true,mon:mon.name});marcaHz(b,events);}
      else if(bastion){}
      else if(side.hazards.tspikes>0&&itemOf(b,s)?.boots)heldSay(b,s,events,"protegeu dos espinhos");
      else if(side.hazards.tspikes>0&&!X.semPerigo(b,s,"tspikes")){
        const t=typesOf(b,s);
        if(grounded(b,s)&&!t.includes("Steel"))giveStatus(b,s,side.hazards.tspikes>=2||sharp?"tox":"psn",events,"Toxic Spikes");
      }
      // Stealth Rock, Spikes e Sticky Web
      if(!itemOf(b,s)?.boots&&!bastion){
        const H=side.hazards;
        if(H.rocks&&!X.semPerigo(b,s,"rocks")){const m=rules.typeMultiplier("Rock",typesOf(b,s));const dmg=Math.max(1,Math.floor(ms.maxHp*(sharp?0.25:0.125)*m));events.push({k:"info",text:`Pedras pontiagudas acertaram ${mon.name}!`});hurt(b,s,dmg,events,"Stealth Rock");}
        if(!ms.fainted&&grounded(b,s)){
          if(H.spikes>0&&!X.semPerigo(b,s,"spikes")){const f=(sharp?[0,1/6,1/4,1/3]:[0,1/8,1/6,1/4])[Math.min(3,H.spikes)];events.push({k:"info",text:`${mon.name} pisou nos Spikes!`});hurt(b,s,Math.max(1,Math.floor(ms.maxHp*f)),events,"Spikes");}
          if(!ms.fainted&&H.web&&!X.tem(b,s,"semTeia")&&!X.semPerigo(b,s,"web")){events.push({k:"info",text:`${mon.name} ficou preso na Sticky Web!`});addStage(b,s,"spe",sharp?-2:-1,events,{src:"Sticky Web",fromFoe:true});}
        }
      }
      // Fragmentos do Domínio de Pedra
      if(!start&&!ms.fainted&&b.domain?.shards&&!domAlly(b,s)&&!itemOf(b,s)?.boots){const m=rules.typeMultiplier("Rock",typesOf(b,s));
        if(m>0){const dmg=Math.max(1,Math.floor(sum(roll(1))*m));events.push({k:"info",text:`Fragmentos do ${b.domain.name} cortaram ${mon.name}!`});hurt(b,s,dmg,events,b.domain.name);}}
      if(side.healWish&&!ms.fainted&&!statusLocked(b,ms)){side.healWish=false;ms.status=null;ms.slp=0;ms.tox=0;events.push({k:"info",text:`O desejo de cura envolveu ${mon.name}!`});heal(b,s,ms.maxHp,events,"Healing Wish");}
      // Campo Real do outro lado: −1 Speed em quem entra
      if(!start&&b.sides[foe].field.royal>0)addStage(b,s,"spe",-1,events,{src:"Campo Real",fromFoe:true});
      // entrou com um Domínio já ativo: recebe o efeito na hora
      if(!start&&b.domain&&!(b.domain.side===s&&b.domain.idx===side.active)&&b.domain.burnOnEntry&&!ms.fainted){
        events.push({k:"info",text:`${mon.name} entrou no ${b.domain.name}!`});giveStatus(b,s,b.domain.status,events,b.domain.name);}
      // Domínio do Enxame: o inimigo que entra cai na teia e perde a próxima ação
      if(!start&&b.domain&&!domAlly(b,s)&&!ms.fainted){const Dw=b.domain;
        if(Dw.webEntry&&!X.tem(b,s,"semTeia")&&!itemOf(b,s)?.boots&&!(side.hazards.web&&grounded(b,s))){events.push({k:"info",text:`${mon.name} caiu nas teias do ${Dw.name}!`});addStage(b,s,"spe",-1,events,{src:Dw.name,fromFoe:true});}
        if(Dw.entryStun&&key(abil(b,s).name)!=="sweet escape")ms.webbed=true;
        for(const [q,n] of Dw.foeEntry||[])addStage(b,s,q,n,events,{src:Dw.name,fromFoe:true});}
      if(b.domain?.ward&&domAlly(b,s))wardCure(b,s,events);
      const shown=[];
      const say=()=>{if(!shown.length){shown.push(1);events.push({k:"ability",side:s,mon:mon.name,name:A.name});}};
      if(A.domain&&!ms.fainted){say();invokeDomain(b,s,A.domain,events);}
      if(A.onEnter.weather){say();setWeather(b,A.onEnter.weather.kind,A.onEnter.weather.turns,events,A.name,s);}
      if(A.onEnter.terrain){say();setTerrain(b,A.onEnter.terrain.kind,A.onEnter.terrain.turns,events,A.name,s);}
      if(A.onEnter.field?.kind==="royal"){say();side.field.royal=A.onEnter.field.turns;side.field.royalOwner=side.active;events.push({k:"field",side:s,kind:"royal",turns:side.field.royal});
        if(!activeState(b,foe).fainted)addStage(b,foe,"spe",-1,events,{src:"Campo Real",fromFoe:true});}
      enterStatus(b,s,A,events,say);
      for(const st of A.onEnter.stages){
        say();
        if(st.who==="self")addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap});
        else if(st.who==="foe")for(const foe of (b.dbl?foesOf(b,s).filter(x=>upAt(b,x)):[other(s)])){
          const F=abil(b,foe);
          if(F.immune.intimidate&&st.n<0){events.push({k:"stage",side:foe,mon:activeMon(b,foe).name,stat:st.stat,n:st.n,applied:0,blocked:true,total:stageTotal(activeState(b,foe),st.stat),src:F.name});}
          else if(!activeState(b,foe).fainted){addStage(b,foe,st.stat,st.n,events,{src:A.name,fromFoe:true,rounds:st.rounds});
            if(st.n<0&&key(A.name)==="intimidate"&&itemOf(b,foe)?.adrenaline){useUpItem(b,foe,events,"reagiu ao Intimidate");addStage(b,foe,"spe",itemOf(b,foe)?.adrenaline||1,events,{src:"Adrenaline Orb"});}}
        }else if(st.who==="team"){
          side.team.forEach((t,i)=>{if(!t.fainted)addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap??3,persist:true,monIdx:i});});
          events.push({k:"info",text:`${mon.name} inspirou o time: +${st.n} de ${RULES.STAT_LABEL[st.stat]} para todos (máx. +${st.cap??3}).`});
        }
      }
      if(itemOf(b,s)?.booster&&A.proto&&!(A.proto.weather&&b.weather?.kind===A.proto.weather)){
        useUpItem(b,s,events,`ativou ${A.name}`);ms.boosterOn=true;
      }
      paradoxCheck(b,s,events);
      if(itemOf(b,s)?.auraAcc)heldSay(b,s,events,`cobre o campo: os inimigos têm −${itemOf(b,s).auraAcc} de Precisão enquanto ${mon.name} estiver em campo`);
      if(A.ruin?.length){const L={atk:"Attack",def:"Defense",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed"};events.push({k:"ability",side:s,mon:mon.name,name:A.name});events.push({k:"info",text:`${A.name}: ${A.ruin.map(r=>`${L[r.stat]} −${r.pct}%`).join(", ")} em todos os outros Pokémon.`});}
      if(A.onEnter.foeAccFirstTurn&&!activeState(b,foe).fainted){say();addStage(b,foe,"acc",A.onEnter.foeAccFirstTurn,events,{src:A.name,fromFoe:true,rounds:1});}
      X.entra(b,s,events,start);
    }
    /* ---------- Protosynthesis e formas por gatilho ---------- */
    const PSTAT={atk:"Attack",def:"Defense",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed"};
    function bestStat(mon){return ["atk","def","spa","spd","spe"].reduce((x,y)=>Number(mon.stats?.[y]||0)>Number(mon.stats?.[x]||0)?y:x,"atk");}
    function paradoxCheck(b,s,events){
      const ms=activeState(b,s);if(!ms||ms.fainted)return;
      const mon=activeMon(b,s),P=mon.abil?.proto;
      if(P){
        const on=!!((P.weather&&b.weather?.kind===P.weather)||(P.terrain&&b.terrain?.kind===P.terrain)||ms.boosterOn);
        if(on&&!ms.protoOn){
          ms.protoOn=true;ms.protoStat=bestStat(mon);
          events.push({k:"ability",side:s,mon:mon.name,name:mon.abil.name});
          const extra=[P.boost?`+${P.boost.dice} QD em golpes ${P.boost.cat==="physical"?"físicos ":P.boost.cat==="special"?"especiais ":""}${(P.boost.types||[]).join("/")}`:"",P.speedFlat?`+${P.speedFlat} de Speed`:""].filter(Boolean);
          events.push({k:"info",text:`${mon.abil.name} despertou: ${PSTAT[ms.protoStat]} ×${ms.protoStat==="spe"?P.speMult:P.mult}${extra.length?" · "+extra.join(" · "):""}.`});
          if(P.firstGuard&&!ms.protoGuardUsed){ms.protoGuardUsed=true;ms.protoGuardTurn=b.turn;events.push({k:"info",text:`${mon.name} se protege: −${P.firstGuard.dice} QD no dano ${P.firstGuard.cat==="special"?"especial":"físico"} recebido neste turno.`});}
        }else if(!on&&ms.protoOn){ms.protoOn=false;events.push({k:"info",text:`${mon.abil.name} de ${mon.name} se apagou.`});}
      }
      formCheck(b,s,events);
    }
    /* Formas que mudam sozinhas (arte/tipos) por gatilho: clima, Booster Energy, HP baixo ou a própria Protosynthesis */
    function formCheck(b,s,events){
      const side=b.sides[s],idx=side.active,ms=activeState(b,s);if(!ms||ms.fainted)return;
      const base=ms.formOn?ms.formBase:activeMon(b,s),tf=base?.trigForm;if(!tf)return;
      const T=tf.trigger||{};
      const on=!!(((T.weather||[]).includes(b.weather?.kind))||(ms.boosterOn&&(T.items||[]).some(i=>/booster/i.test(i)))||(T.ability&&ms.protoOn)||(T.hpBelow&&ms.hp/ms.maxHp<=T.hpBelow));
      if(on&&!ms.formOn){
        const types=(tf.types||[]).map(normT).filter(Boolean);
        const next={...base,name:tf.name||base.name,img:tf.img||base.img,types:types.length?types:base.types,origTypes:types.length?types:base.origTypes,stats:tf.stats?{...base.stats,...tf.stats}:base.stats,baseName:base.name};
        ms.formBase=base;ms.formOn=true;b.teams[s][idx]=next;
        events.push({k:"gimmick",kind:"form",side:s,idx,mon:base.name,to:next.name,img:next.img,types:next.types,ability:next.ability,hp:ms.hp,maxHp:ms.maxHp});X.roda(b,s,"mudouForma",events,null,{});
      }else if(!on&&ms.formOn){
        const back=ms.formBase;ms.formOn=false;ms.formBase=null;b.teams[s][idx]=back;
        events.push({k:"gimmick",kind:"unform",side:s,idx,mon:tf.name||back.name,to:back.name,img:back.img,types:back.types,ability:back.ability,hp:ms.hp,maxHp:ms.maxHp});
      }
    }
    function resetVolatile(ms){
      ms.stages=[];ms.cnf=0;ms.crit=0;ms.flinch=false;ms.eject=false;ms.nextAcc=0;ms.nextFirst=false;ms.fury=0;ms.swagger=0;ms.protectStreak=0;ms.abilStages=[];ms.nextDouble=null;ms.nextHalf=false;ms.evadeStreak=0;ms.lock=null;ms.metro={k:"",n:0};
      ms.webbed=false;ms.eclipse=false;ms.boosterOn=false;ms.protoOn=false;ms.protoGuardTurn=0;
      ms.semi=null;ms.charge=null;ms.recharge=false;ms.sub=0;ms.subMax=0;ms.destiny=false;ms.perish=0;ms.cursed=false;ms.seeded=null;ms.taunt=0;ms.encore=null;ms.disable=null;ms.yawn=0;ms.tar=null;ms.aegis=[];ms.aegisUse=0;ms.aegisT="";ms.reef=false;ms.defiant=false;ms.lastIdx=-1;ms.baton=false;
      if(ms.status==="tox")ms.tox=1;
      X.zera(ms);
    }

    /* ---------- Ações ---------- */
    function canAct(b,s){
      const side=b.sides[s];
      if(!side||b.phase==="end"||side.empty)return false;
      if(b.dbl&&b.phase!=="switch"&&side.team[side.active]?.fainted)return false;
      if(b.phase==="switch")return side.needSwitch&&!side.pending;
      return !side.pending;
    }
    function submit(b,s,action){
      if(!canAct(b,s))return false;
      const side=b.sides[s];
      if(action.kind==="forfeit"){side.pending=action;return true;}
      if(action.kind==="switch"){
        const t=side.team[action.idx];
        if(!t||t.fainted||action.idx===side.active)return false;
        if(b.phase!=="switch"&&trapped(b,s))return false;
        if(b.dbl){const al=allyOf(b,s);if(al&&(b.sides[al].active===action.idx||(b.sides[al].pending?.kind==="switch"&&b.sides[al].pending.idx===action.idx)))return false;}
        action={kind:"switch",idx:action.idx};
      }else if(action.kind==="move"){
        if(b.phase==="switch")return false;
        const mon=activeMon(b,s);if(!mon?.moves?.[action.idx]&&action.idx!==-1)return false;
        const lk=activeState(b,s).lock,preso=itemOf(b,s)?.choiceLock||X.tem(b,s,"trava");if(lk!=null&&preso&&action.idx!==lk)return false;
        // cura sem usos: recusa enquanto houver outro golpe (preso por Choice ou Encore, ele sai e falha)
        if(action.idx>=0&&curaResta(b,s,mon.moves[action.idx])===0&&!(lk!=null&&preso)&&!activeState(b,s).encore&&mon.moves.some(m=>curaResta(b,s,m)!==0))return false;
        // o Z-Move não gasta a vez dos outros poderes: pode vir junto com Tera ou Mega
        const wantZ=action.gimmick==="z"||!!action.z;
        const g=(action.gimmick||wantZ)&&gimmickOptions(b,s);
        if(wantZ&&!(g.z&&zMoveOk(mon,mon.moves[action.idx],g.z)))return false;
        const okG=!action.gimmick||(action.gimmick==="mega"&&g.mega.length&&g.mega[Number(action.form)||0])||(action.gimmick==="tera"&&g.tera)||action.gimmick==="z";
        if(!okG)return false;
        action={kind:"move",idx:action.idx,react:!!action.react,gimmick:action.gimmick||"",z:wantZ,form:Number(action.form)||0,target:b.dbl&&b.sides[action.target]?action.target:"",revive:Number.isInteger(action.revive)?action.revive:-1};
        side.reviveIdx=action.revive;
      }else if(action.kind==="evade"){
        if(b.phase==="switch")return false;
        action={kind:"evade"};
      }else if(action.kind==="item"){
        if(b.phase==="switch"||!side.items)return false;
        const t=side.team[action.target];const e=action.effect||{};
        if(!t||!e.kind)return false;
        const revive=/^revive/.test(e.kind);
        if(revive!==!!t.fainted)return false;
        action={kind:"item",target:action.target,name:String(action.name||"Item").slice(0,40),slug:String(action.slug||""),effect:{...e}};
      }else return false;
      side.pending=action;
      return ready(b);
    }

    /* todos os que precisam escolher já escolheram? */
    function ready(b){
      if(b.phase==="switch")return posOf(b).every(x=>!b.sides[x].needSwitch||b.sides[x].pending);
      return posOf(b).every(x=>b.sides[x].pending||activeState(b,x).fainted);
    }
    /* ---------- Gimmicks ---------- */
    /* O que o Pokémon ativo ainda pode usar nesta batalha */
    function gimmickOptions(b,s){
      const side=b.sides[s],mon=activeMon(b,s),g=mon.gimmick||{},idx=side.active;
      return {
        mega:side.gim.mega==null&&side.gim.tera!==idx&&!mon.mega?(g.megaForms||[]):[],
        tera:side.gim.tera==null&&side.gim.mega!==idx&&!mon.mega&&g.teraType?g.teraType:"",
        z:!side.gim.z&&g.zType?g.zType:""
      };
    }
    function zMoveOk(mon,move,zType){
      return !!move&&String(move.category||"").toLowerCase()!=="status"&&normT(move.type)===zType&&(!mon?.gimmick?.zOnly||key(move.name)===key(mon.gimmick.zOnly));
    }
    /* Power do Z-Move (tabela oficial) */
    function zPower(p){
      p=Number(p||0);
      return p<=55?100:p<=65?120:p<=75?140:p<=85?160:p<=95?175:p<=100?180:p<=110?185:p<=125?190:p<=130?195:200;
    }
    /* Dados do Z-Move: 1 a cada 20 de Power, sem o limite de 6 dos golpes comuns */
    const zDice=p=>Math.max(1,Math.ceil(Number(p||0)/20));
    function megaEvolve(b,s,formIdx,events){
      const side=b.sides[s],idx=side.active,mon=activeMon(b,s),ms=activeState(b,s);
      const f=(mon.gimmick.megaForms||[])[formIdx]||mon.gimmick.megaForms[0];if(!f)return;
      const from=mon.name;
      const types=(f.types||[]).map(normT).filter(Boolean);
      const next={...mon,name:f.name,types:types.length?types:mon.types,origTypes:types.length?types:mon.origTypes,stats:{...mon.stats,...f.stats},
        ability:f.ability||mon.ability,abilityText:f.abilityText||(f.ability?"":mon.abilityText),img:f.img||mon.img,mega:true,baseName:from};
      next.abil=RULES.parseAbility(next.ability||"",next.abilityText||"");
      const newMax=Math.max(1,Number(f.maxHp||f.stats?.hp||ms.maxHp));
      if(newMax>ms.maxHp){ms.hp+=newMax-ms.maxHp;ms.maxHp=newMax;}
      b.teams[s][idx]=next;side.gim.mega=idx;
      events.push({k:"gimmick",kind:"mega",side:s,idx,mon:from,to:next.name,img:next.img,types:next.types,ability:next.ability,hp:ms.hp,maxHp:ms.maxHp});
      abEntrou(b,s,events);
    }
    /* a Ability que chega com a Mega ou com a forma nova também "entra em campo" */
    function abEntrou(b,s,events){
      const side=b.sides[s],ms=activeState(b,s),next=activeMon(b,s),A=next.abil;
      ms.twinReady=!!A.twin;
      let said=false;const say=()=>{if(!said){said=true;events.push({k:"ability",side:s,mon:next.name,name:A.name});}};
      if(A.onEnter.weather){say();setWeather(b,A.onEnter.weather.kind,A.onEnter.weather.turns,events,A.name);}
      if(A.onEnter.terrain){say();setTerrain(b,A.onEnter.terrain.kind,A.onEnter.terrain.turns,events,A.name,s);}
      enterStatus(b,s,A,events,say);
      // a Ability nova também "entra em campo" ao Mega Evoluir (Intimidate, All Glamour…)
      for(const st of A.onEnter.stages){
        if(st.who==="self"){say();addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap});}
        else if(st.who==="foe")for(const foe of (b.dbl?foesOf(b,s).filter(x=>upAt(b,x)):[other(s)])){
          if(activeState(b,foe).fainted)continue;say();const F=abil(b,foe);
          if(F.immune.intimidate&&st.n<0)events.push({k:"stage",side:foe,mon:activeMon(b,foe).name,stat:st.stat,n:st.n,applied:0,blocked:true,total:stageTotal(activeState(b,foe),st.stat),src:F.name});
          else addStage(b,foe,st.stat,st.n,events,{src:A.name,fromFoe:true,rounds:st.rounds});}
        else if(st.who==="team"){say();side.team.forEach((t,i)=>{if(!t.fainted)addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap??3,persist:true,monIdx:i});});
          events.push({k:"info",text:`${next.name} inspirou o time: +${st.n} de ${RULES.STAT_LABEL[st.stat]} para todos (máx. +${st.cap??3}).`});}
      }
      if(A.domain){say();invokeDomain(b,s,A.domain,events);}
      if(A.onEnter.foeAccFirstTurn)for(const foe of foesOf(b,s))if(upAt(b,foe)){say();addStage(b,foe,"acc",A.onEnter.foeAccFirstTurn,events,{src:A.name,fromFoe:true,rounds:1});}
      X.entra(b,s,events,false,true);
    }
    function terastallize(b,s,events){
      const side=b.sides[s],idx=side.active,mon=activeMon(b,s);
      const t=mon.gimmick.teraType;if(!t)return;
      b.teams[s][idx]={...mon,types:[t],tera:t};side.gim.tera=idx;
      events.push({k:"gimmick",kind:"tera",side:s,idx,mon:mon.name,type:t,types:[t]});
      X.roda(b,s,"terastal",events,null,{});
    }
    /* STAB: tipo atual ou original (+1d6); Tera Type +2d6 */
    function stabDice(b,s,mtype){
      if(b.domain?.stabOnly&&mtype!==b.domain.stabOnly)return 0;
      const mon=activeMon(b,s);
      if(mon.tera&&mon.tera===mtype)return 2;
      return typesOf(b,s).includes(mtype)||(mon.origTypes||[]).includes(mtype)?1:0;
    }

    /* ---------- Itens da Bolsa ---------- */
    const COND_CODE={"Envenenado":["psn","tox"],"Queimado":["brn","dbrn"],"Congelado":["frz"],"Dormindo":["slp"],"Paralisado":["par"],"Confuso":["cnf"]};
    function useItem(b,s,a,events){
      const side=b.sides[s],ms=side.team[a.target],mon=b.teams[s][a.target],e=a.effect;
      if(!ms)return;
      const ev={k:"item",side:s,idx:a.target,mon:mon.name,item:a.name,slug:a.slug};
      const isActive=a.target===side.active;
      const healTo=n=>{if(healLocked(b,s,events,mon.name)){ev.healed=0;return;}const before=ms.hp;ms.hp=Math.min(ms.maxHp,ms.hp+Math.max(0,Math.floor(n)));ev.healed=ms.hp-before;};
      const cure=(codes)=>{let did=false;if(ms.status&&(!codes||codes.includes(ms.status))&&!statusLocked(b,ms)){ms.status=null;ms.slp=0;ms.tox=0;did=true;}if((!codes||codes.includes("cnf"))&&ms.cnf>0){ms.cnf=0;did=true;}if(did)ev.cured=true;};
      if(e.kind==="reviveFraction"||e.kind==="reviveFull"){
        if(!ms.fainted){ev.fail=true;events.push(ev);return;}
        ms.fainted=false;ms.status=null;ms.hp=e.kind==="reviveFull"?ms.maxHp:Math.max(1,Math.floor(ms.maxHp*(e.num||1)/(e.den||2)));ev.revived=true;
      }else if(ms.fainted){ev.fail=true;events.push(ev);return;}
      else if(e.kind==="healFlat")healTo(e.amount||20);
      else if(e.kind==="healFraction")healTo(ms.maxHp*(e.num||1)/(e.den||4));
      else if(e.kind==="healFull")healTo(ms.maxHp);
      else if(e.kind==="fullRestore"){healTo(ms.maxHp);cure(null);}
      else if(e.kind==="cureCondition")cure(COND_CODE[e.condition]||null);
      else if(e.kind==="cureAll")cure(null);
      else if(e.kind==="ball"){ev.ball=true;events.push(ev);return;}
      else if(e.kind==="stage"&&isActive){const st=e.stat==="accuracy"?"acc":e.stat==="evasion"?"eva":e.stat;events.push(ev);addStage(b,s,st,Number(e.amount||1),events,{src:a.name});return;}
      /* itens-uso-v8.js: Ether e parentes, Guard Spec., Dire Hit, Max Mushrooms, Reset Urge e Red Flute */
      else if(e.kind==="usos"){const c=ms.curas||{},k=Object.keys(c).filter(x=>c[x]>0);if(!k.length)ev.fail=true;else{for(const x of k)c[x]=Math.max(0,c[x]-Number(e.amount||1));ev.cured=true;}}
      else if(e.kind==="nevoa"){const L=X.lado(b,s);if(L.nevoa>0)ev.fail=true;else{L.nevoa=5;events.push(ev,{k:"info",text:`Uma névoa protege os atributos do time de ${mon.name} por 5 rodadas!`});return;}}
      else if(e.kind==="crit"&&isActive){ms.crit=(ms.crit||0)+Number(e.amount||1);events.push(ev,{k:"info",text:`${mon.name} se concentrou: crítico aumentado!`});return;}
      else if(e.kind==="stageAll"&&isActive){events.push(ev);for(const x of ["atk","def","spa","spd","spe"])addStage(b,s,x,Number(e.amount||1),events,{src:a.name});return;}
      else if(e.kind==="zera"&&isActive){events.push(ev);for(const x of ["atk","def","spa","spd","spe","acc","eva"]){const q=stageTotal(ms,x);if(q)addStage(b,s,x,-q,events,{src:a.name});}return;}
      else if(e.kind==="randomStage"&&isActive){events.push(ev);addStage(b,s,["atk","def","spa","spd","spe"][d(5)-1],Number(e.amount||2),events,{src:a.name});return;}
      else if(e.kind==="mira"&&isActive){ms.nextAcc=Number(e.amount||20);events.push(ev,{k:"info",text:`O próximo golpe de ${mon.name} ganha +${ms.nextAcc} de Precisão.`});return;}
      else if(e.kind==="antes"&&isActive){ms.nextFirst=true;events.push(ev,{k:"info",text:`${mon.name} vai agir primeiro no próximo golpe.`});return;}
      else if(e.kind==="amor"){if(!ms.amor)ev.fail=true;else{ms.amor=null;ev.cured=true;}}
      else{ev.fail=true;}
      ev.hp=ms.hp;ev.maxHp=ms.maxHp;ev.status=ms.status||null;ev.cnf=ms.cnf>0;
      events.push(ev);
    }

    /* ---------- Evasão (regra 3) ---------- */
    function declareEvade(b,s,kind,events,ctx){
      const side=b.sides[s],ms=activeState(b,s),mon=activeMon(b,s);
      if(ms.fainted)return;
      if(ms.status==="frz"||ms.status==="slp"){events.push({k:"evade",side:s,mon:mon.name,kind,fail:true,why:ms.status});ms.evadeStreak=0;return;}
      const pressure=key(abil(b,other(s)).name)==="pressure";
      const limit=pressure?2:3;
      const tired=ms.evadeStreak>=limit;
      ms.evadeStreak++;ms.evadedThisTurn=true;
      const pen=kind==="active"?50:25;
      ctx.evade[s]=Math.max(ctx.evade[s]||0,pen);
      events.push({k:"evade",side:s,mon:mon.name,kind,pen,streak:ms.evadeStreak,limit,tired});
      if(tired)hurt(b,s,Math.max(1,Math.floor(ms.maxHp*(pressure?2:1)/16)),events,"evade");
    }

    /* ---------- Dano ---------- */
    /* Wonder Guard: só golpe super efetivo causa dano. Struggle (sem tipo) e Mold Breaker passam */
    const wonderBlocks=(b,atkSide,move,mult)=>{const D=abil(b,other(atkSide));return !!D.wonder&&mult<=1&&!abil(b,atkSide).breakImmune&&key(move.name)!=="struggle";};
    /* Unsealed Soul: quem teve o golpe bloqueado perde parte do HP */
    function wonderBack(b,s,tSide,events){const D=abil(b,tSide);if(!D.wonderHurt||activeState(b,s).fainted)return;events.push({k:"ability",side:tSide,mon:activeMon(b,tSide).name,name:D.name});hurt(b,s,Math.max(1,Math.floor(activeState(b,s).maxHp*D.wonderHurt)),events,D.name);}
    /* golpe de dois tipos (Sky Gallop): multiplica a eficácia dos dois; imune a um deles, não leva nada */
    function typeMult(b,atkSide,mtype,semLente=false){
      const t2=activeState(b,atkSide).tipo2;if(!t2||t2===mtype)return typeMult1(b,atkSide,mtype,semLente);
      const m=typeMult1(b,atkSide,mtype,true)*typeMult1(b,atkSide,t2,true);
      return !semLente&&abil(b,atkSide).tinted&&m>0&&m<1?Math.min(1,m*2):m;
    }
    const stab2=(b,s,move)=>{const t=RULES.tipo2(move,abil(b,s).name);return t?stabDice(b,s,t):0;};
    function typeMult1(b,atkSide,mtype,semLente=false){
      const defTypes=typesOf(b,other(atkSide));
      let mult=defTypes.length?rules.typeMultiplier(mtype,defTypes):1;
      if(mult===0&&itemOf(b,other(atkSide))?.ringTarget)mult=defTypes.reduce((x,t)=>{const v=rules.typeMultiplier(mtype,[t]);return x*(v===0?1:v);},1);
      const P=b.domain?.pierce,foeDown=mtype==="Ground"&&b.domain?.groundAll&&!domAlly(b,other(atkSide));
      if(P&&P.type===mtype&&defTypes.includes(P.def))mult=defTypes.reduce((x,t)=>x*(t===P.def?1:rules.typeMultiplier(mtype,[t])),1);
      if(foeDown&&mult===0)mult=defTypes.reduce((x,t)=>x*(t==="Flying"?1:rules.typeMultiplier(mtype,[t])),1);
      if(b.domain?.immuneSelf&&mtype===b.domain.type&&defTypes.includes(mtype))mult=0;
      if(abil(b,other(atkSide)).immune.types.has(mtype)&&!abil(b,atkSide).breakImmune&&!(foeDown&&key(abil(b,other(atkSide)).name)==="levitate"))mult=0;
      if(mtype==="Ground"&&!foeDown&&itemOf(b,other(atkSide))?.groundImmune)mult=0;
      if(mult===0&&abil(b,atkSide).pierceImmune)mult=abil(b,atkSide).pierceImmune;
      mult=X.eficacia(b,atkSide,other(atkSide),mtype,mult);
      if(!semLente&&abil(b,atkSide).tinted&&mult>0&&mult<1)mult=Math.min(1,mult*2);
      return mult;
    }
    function damage(b,atkSide,move,ev,{crit,critKind,power}){
      const defSide=other(atkSide);
      const A=activeMon(b,atkSide),D=activeMon(b,defSide),aS=activeState(b,atkSide),dS=activeState(b,defSide);
      const cat=String(move.category||"").toLowerCase(),physical=cat==="physical";
      const atkTypes=typesOf(b,atkSide);
      const mtype=normT(move.type)||"Normal";
      const mult=typeMult(b,atkSide,mtype);
      ev.mult=mult;
      if(mult===0){ev.amount=0;ev.immune=true;return 0;}
      if(wonderBlocks(b,atkSide,move,mult)){ev.amount=0;ev.immune=true;ev.guard=abil(b,other(atkSide)).name;return 0;}
      const [offA,defA]=X.atributos(b,atkSide,defSide,move,physical);aS.multAgora=mult;
      let base=move.zBase?zDice(power):powerDice(power);
      const bonusStat=rules.statDice(offA);
      const sd=stabDice(b,atkSide,mtype)+stab2(b,atkSide,move),stab=sd>0;
      let bonusDice=bonusStat.dice+sd,fixed=bonusStat.fixed;
      ev.stab=stab;if(sd>1)ev.tera=true;
      let add=0,pen=0;
      if(mult>=4)add=2;else if(mult>=2)add=1;
      else if(mult<=.25){bonusDice=0;fixed=0;pen=2;}
      else if(mult<=.5){bonusDice=Math.floor(bonusDice/2);pen=1;}
      const ex=extraMods(b,atkSide,move,mtype,physical,crit);add+=ex.add+(ex.qs||0);pen+=ex.pen;const notes=ex.notes;
      const def=rules.statDice(defA);
      let defDice=def.dice,defFixed=def.fixed;
      if(mult>=4){defDice=0;defFixed=0;}else if(mult>=2){defDice=Math.floor(defDice/2);defFixed=Math.floor(defFixed/2);}
      let critFixed=0;
      if(crit){critFixed=base*(critKind==="natural"?6:4);base=0;if(critKind==="natural")defDice=Math.max(0,defDice-1);}
      let dice=Math.max(0,base+bonusDice+add-pen-defDice);
      if(plateUp(b,defSide,physical)&&dice>1){dice=Math.floor(dice/2);notes.push(`${abil(b,defSide).name} ½ dos dados`);}
      if(dice<=0&&!critFixed)dice=1;
      const rolls=roll(dice);
      let total=Math.max(1,sum(rolls)+fixed+critFixed-defFixed);
      total=finalMods(b,atkSide,cat,physical,total+(ex.flat||0),notes,mult,move);
      ev.dice=(ev.dice||0)+dice;ev.rolls=[...(ev.rolls||[]),...rolls];ev.fixed=(ev.fixed||0)+fixed+critFixed-defFixed;
      if(notes.length)ev.notes=[...new Set([...(ev.notes||[]),...notes])];
      return total;
    }
    /* Bônus e penalidades em d6 que valem nos dois modos de dano */
    function extraMods(b,atkSide,move,mtype,physical,crit){
      const defSide=other(atkSide);
      const A=activeMon(b,atkSide),D=activeMon(b,defSide),aS=activeState(b,atkSide),dS=activeState(b,defSide);
      let add=0,pen=0;const notes=[];
      // bônus de abilities/itens: no sistema de QD viram dados da QD do golpe
      let qa=0,qp=0;const q=(n,label)=>{if(n>0)qa+=n;else qp-=n;notes.push(label);};
      // Tinted Lens: avisa quando ignorou uma resistência
      if(A.abil.tinted){const r=typeMult(b,atkSide,mtype,true);if(r>0&&r<1)notes.push(`${A.abil.name}: resistência ignorada`);}
      // Aggressive Cuteness e Abilities escritas assim: a resistência inteira some, e o registro diz
      else if(RULES.semResist(A.abil,{...move,type:mtype})&&typeMult(b,atkSide,mtype)===1){const T=typesOf(b,defSide),t2=aS.tipo2,r=T.length?rules.typeMultiplier(mtype,T)*(t2&&t2!==mtype?rules.typeMultiplier(t2,T):1):1;if(r>0&&r<1)notes.push(`${A.abil.name}: resistência ignorada`);}
      // clima
      const umb=itemOf(b,atkSide)?.umbrella||itemOf(b,defSide)?.umbrella;
      if(tempo(b)&&umb&&(tempo(b).kind==="rain"||tempo(b).kind==="sun"))notes.push("Utility Umbrella: sem clima");
      else if(tempo(b)){
        const w=tempo(b).kind;
        if((w==="rain"&&mtype==="Water")||(w==="sun"&&mtype==="Fire")){add+=1;notes.push(RULES.WEATHER_LABEL[w]+" +1 QD");}
        if((w==="rain"&&mtype==="Fire")||(w==="sun"&&mtype==="Water")){pen+=1;notes.push(RULES.WEATHER_LABEL[w]+" −1 QD");}
        for(const wb of A.abil.weatherBoost)if((wb.weather===w||(wb.weather==="hail"&&w==="snow"))&&(!wb.types?.length||wb.types.includes(mtype)))q(wb.dice,`${A.abil.name} +${wb.dice} QD`);
      }
      if(b.terrain){const tk=b.terrain.kind,TT={electric:"Electric",grassy:"Grass",psychic:"Psychic"}[tk],L=T_LABEL()[tk];
        if(TT===mtype&&grounded(b,atkSide)){add+=1;notes.push(`${L} +1 QD`);}
        if(tk==="misty"&&mtype==="Dragon"&&grounded(b,defSide)){pen+=1;notes.push(`${L} −1 QD`);}}
      if(b.domain?.sand&&tempo(b)?.kind!=="sand")for(const wb of A.abil.weatherBoost)if(wb.weather==="sand"&&(!wb.types?.length||wb.types.includes(mtype)))q(wb.dice,`${A.abil.name} +${wb.dice} QD`);
      // abilities e efeitos do atacante
      if(A.abil.pinch===mtype&&aS.hp*3<=aS.maxHp)q(A.abil.forcaN||2,`${A.abil.name} +${A.abil.forcaN||2} QD`);
      if(A.abil.royal&&b.sides[atkSide].field.royal>0&&(mtype==="Bug"||mtype==="Fairy"))q(1,"Campo Real +1 QD");
      if(aS.heroiUse)q(1,`${A.abil.name} +1 QD`);
      if(A.abil.aegis&&aS.aegisUse)q(aS.aegisUse,`${A.abil.name} +${aS.aegisUse} QD`);
      if(physical&&aS.nextPhys){q(aS.nextPhys,`${A.abil.name} +${aS.nextPhys} QD`);aS.nextPhys=0;}
      if(physical&&aS.swagger>0)q(A.abil.critMode?.physDice||1,`Swagger Mode +${A.abil.critMode?.physDice||1} QD`);
      if(physical&&A.abil.aerial&&aS.lastType==="Flying")q(1,`${A.abil.name} +1 QD`);
      if(physical&&(aS.status==="brn")&&!A.abil.guts){pen+=1;notes.push("Burn −1 QD");}
      if(physical&&A.abil.defiant&&aS.defiantTurn===b.turn)q(1,`${A.abil.name} +1 QD`);
      if(physical&&A.abil.guts&&aS.status)q(A.abil.forcaN||2,`Guts +${A.abil.forcaN||2} QD`);
      // abilities do defensor
      {const P=A.abil?.proto;if(aS.protoOn&&P?.boost&&(!P.boost.cat||(P.boost.cat==="physical")===physical)&&(!P.boost.types?.length||P.boost.types.includes(mtype)))q(P.boost.dice,`${A.abil.name} +${P.boost.dice} QD`);}
      {const P=D.abil?.proto;if(P?.firstGuard&&dS.protoGuardTurn===b.turn&&(!P.firstGuard.cat||(P.firstGuard.cat==="physical")===physical))q(-P.firstGuard.dice,`${D.abil.name} −${P.firstGuard.dice} QD`);}
      if(b.domain){const Dm=b.domain;
        if(Dm.rainGuard&&tempo(b)?.kind==="rain"&&domAlly(b,defSide)&&typesOf(b,defSide).includes("Water"))q(-Dm.rainGuard,`${Dm.name} (Chuva) −${Dm.rainGuard} QD`);
        if(Dm.bastion&&physical&&domAlly(b,defSide)&&typesOf(b,defSide).includes("Rock"))q(-1,`${Dm.name} (Bastião) −1 QD`);
        if(Dm.kinDice&&domKin(b,defSide))q(-Dm.kinDice,`${Dm.name} −${Dm.kinDice} QD`);}
      if(physical&&aS.tar?.dmg>0)q(-1,"Preso em Piche −1 QD");
      if(D.abil.sandCore&&dS.used.sandCore)q(-1,`${D.abil.name} −1 QD`);
      {const w=A.abil.deepBoost;if(w&&w.type===mtype&&(tempo(b)?.kind==="rain"&&!umb||b.deep||b.domain?.kind==="water")&&w.dice)q(w.dice,`${A.abil.name} +${w.dice} QD`);}
      for(const t of D.abil.dmgTaken)if((!t.type||t.type===mtype)&&(!t.fullHp||dS.hp>=dS.maxHp))q(t.dice,`${D.abil.name} ${t.dice} QD`);
      // abilities escritas na ficha: "Moves Dark causam +1 dado da QD", "golpes físicos contra o usuário sofrem −1"
      for(const x of A.abil.dmgBoost||[])if(condOk(x.cond,b,atkSide,atkSide,move,mtype,physical))q(x.dice,`${A.abil.name} +${x.dice} QD`);
      for(const x of D.abil.guard||[])if(condOk(x.cond,b,atkSide,defSide,move,mtype,physical))q(-x.dice,`${D.abil.name} ${x.dice>0?"−":"+"}${Math.abs(x.dice)} QD`);
      // bônus que crescem com atributo/estágio ("para cada 100 de Velocidade…", "para cada estágio positivo de Speed…")
      let qs=0;
      const SCALE_CAP=3; // efeitos que crescem com atributo/estágio/turno de entrada: no máximo +3 cada
      const STN={atk:"Attack",def:"Defense",spa:"Sp. Atk",spd:"Sp. Def",spe:"Speed",acc:"Precisão",eva:"Evasão"};
      const scaled=(x,src)=>{
        const k=x.perStage?Math.max(0,x.neg?-stageTotal(aS,x.stat):stageTotal(aS,x.stat)):Math.floor(effStat(b,atkSide,x.stat)/Math.max(1,x.per));
        const amt=Math.min(SCALE_CAP,k*x.n);if(amt<=0)return;const capped=k*x.n>SCALE_CAP;
        const why=x.perStage?`${k} estágio${k>1?"s":""} de ${STN[x.stat]}`:`${STN[x.stat]} ${effStat(b,atkSide,x.stat)}`;
        const lim=capped?", máx. +3":"";
        if(x.kind==="step"){qs+=amt;notes.push(`${src} +${amt} degrau${amt>1?"s":""} (${why}${lim})`);}else q(amt,`${src} +${amt} QD (${why}${lim})`);
      };
      for(const x of move.fx?.scale||[])scaled(x,move.name);
      for(const x of A.abil.scale||[])scaled(x,A.abil.name);
      if(A.abil.entryTurn&&aS.enteredTurn===b.turn){const e={...A.abil.entryTurn,n:Math.min(SCALE_CAP,A.abil.entryTurn.n)};if(e.kind==="step"){qs+=e.n;notes.push(`${A.abil.name} +${e.n} degrau (acabou de entrar)`);}else q(e.n,`${A.abil.name} +${e.n} QD (acabou de entrar)`);}
      // item segurado do atacante
      let flat=0;const it=itemOf(b,atkSide);
      {const w=A.abil.deepBoost;if(w?.flat&&w.type===mtype&&(tempo(b)?.kind==="rain"&&!umb||b.deep||b.domain?.kind==="water")){flat+=w.flat;notes.push(`${A.abil.name} +${w.flat}`);}
        const r=A.abil.reef;if(r&&r.type===mtype&&contato(move)&&!it?.pads&&!(it?.punch&&isPunch(move))&&(aS.reef||stageTotal(aS,"def")>=r.min)){flat+=r.flat;aS.reef=true;notes.push(`${A.abil.name} +${r.flat}`);}}
      if(it){
        if(it.typeQD&&it.typeQD.types.includes(mtype))q(it.typeQD.n,`${it.name} +${it.typeQD.n} QD`);
        if(it.allQD)q(it.allQD,`${it.name} +${it.allQD} QD`);
        if(it.priQD&&movePriority(move)>0)q(it.priQD,`${it.name} +${it.priQD} QD (prioridade)`);
        if(it.seQD&&typeMult(b,atkSide,mtype)>=2)q(it.seQD,`${it.name} +${it.seQD} QD`);
        if(it.catFlat&&it.catFlat.cat===(physical?"physical":"special")){flat+=it.catFlat.n;notes.push(`${it.name} +${it.catFlat.n}`);}
        if(it.punch&&isPunch(move))q(it.punch,`${it.name} +${it.punch} QD`);
        if(it.metronome&&aS.metro.n>1){const n=Math.min(3,aS.metro.n-1);q(n,`${it.name} +${n} QD`);}
      }
      X.dados(b,atkSide,move,mtype,physical,q,(n,nm)=>{if(!n)return;qs+=n;notes.push(`${nm} ${n>0?"+":"−"}${Math.abs(n)} degrau${Math.abs(n)>1?"s":""}`);},(n,nm)=>{if(!n)return;flat+=n;notes.push(`${nm} ${n>0?"+":"−"}${Math.abs(n)}`);},!!crit);
      // no dano da ficha (clássico) o dado é sempre d6
      if(b.damage!=="matrix"){add+=qa;pen+=qp;qa=0;qp=0;}
      if(D.abil.seFlat&&typeMult(b,atkSide,mtype)>=2){flat-=D.abil.seFlat;notes.push(`${D.abil.name} −${D.abil.seFlat}`);}
      return {add,pen,notes,qa,qp,flat,qs};
    }
    // couraça inteira (Battle Armor): só o primeiro golpe físico da batalha
    const plateUp=(b,x,physical)=>physical&&abil(b,x).plate&&!activeState(b,x).used.plate&&!(activeState(b,x).sub>0);
    function finalMods(b,atkSide,cat,physical,total,notes,mult,move){
      const aS=activeState(b,atkSide),dS=activeState(b,other(atkSide));
      {const DA=abil(b,other(atkSide));if(DA.neutralGuard&&mult===1){total=Math.max(1,Math.floor(total*DA.neutralGuard));notes.push(`${DA.name} ×${+DA.neutralGuard.toFixed(2)}`);}}
      if(physical&&aS.status==="dbrn"){total=Math.max(1,Math.floor(total/2));notes.push("Deep Burn ½");}
      if(aS.nextDouble&&(aS.nextDouble==="any"||aS.nextDouble===cat)){total*=2;notes.push("dano dobrado");aS.nextDouble=null;}
      if(dS.nextHalf){total=Math.max(1,Math.floor(total/2));notes.push("defesa reforçada ½");dS.nextHalf=false;}
      if(X.dobro(b,other(atkSide))){total*=2;notes.push("exposto: dano dobrado");}
      {const dA=abil(b,other(atkSide));if(X.metade(b,atkSide,other(atkSide))){total=Math.max(1,Math.floor(total/2));notes.push(`${dA.name} ½`);}}
      if(aS.corteX){total=Math.max(1,Math.floor(total*aS.corteX));notes.push(`${abil(b,other(atkSide)).name} ×${+aS.corteX.toFixed(2)}`);}
      if(aS.furaX){total=Math.max(1,Math.floor(total*aS.furaX));notes.push(`${abil(b,atkSide).name} ×${aS.furaX}`);}
      const F=key(abil(b,atkSide).name)==="infiltrator"||key(move.name)==="tectonic ruin"&&key(abil(b,atkSide).name)==="subterranean instinct"&&activeState(b,atkSide).hv?.terra>=b.turn?{}:b.sides[other(atkSide)].field;
      if(physical&&(F.reflect>0||F.veil>0)){total=Math.max(1,Math.floor(total/2));notes.push(F.veil>0?"Aurora Veil ½":"Reflect ½");}
      else if(!physical&&(F.light>0||F.veil>0)){total=Math.max(1,Math.floor(total/2));notes.push(F.veil>0?"Aurora Veil ½":"Light Screen ½");}
      return total;
    }

    /* ---------- Dano experimental (Damage Matrix v0.2 da ficha) ----------
       Poder efetivo (Technician, Tough Claws, Mega Launcher, vários acertos)
       define quantos dados; a Qualidade do ATK/SP.ATK atual menos a da
       DEF/SP.DEF atual do alvo define o dado (QD d4…d20). Efetividade
       em passos (×2 = 1, ×4 = 2, ×½ = −1, ×¼ = −2): cada passo mexe a QD
       um degrau e 1 dado; o que estoura a escala vira dado. Imune 0.
       STAB +1d6 (Adaptability 1+⌈dados/2⌉), + nível÷5 fixo. Crítico
       natural: dados da QD no máximo; crítico aumentado: rola 2 vezes cada
       dado da QD e fica com o maior. Bônus/penalidades em d6 (clima,
       Burn, abilities) somam ou tiram d6 extras. */
    const QDS=["d4","d6","d8","d10","d12","d12+d4","d12+d6","d20"];
    /* Efetividade em passos: ×2 = 1, ×4 = 2, ×½ = −1, ×¼ = −2. Cada passo mexe
       a QD um degrau E soma/tira 1 dado. Passo que não cabe na escala (acima
       de d20 ou abaixo de d4) vira mais 1 dado ganho/perdido. Mínimo 1 dado. */
    function effShift(qi,n,mult){
      const steps=mult>=4?2:mult>=2?1:mult>0&&mult<=.25?-2:mult>0&&mult<1?-1:0;
      let q=qi+steps,over=0;if(q>7){over=q-7;q=7;}else if(q<0){over=q;q=0;}
      return {qi:q,n:Math.max(1,n+steps+over),steps};
    }
    const QD_SIDES={d4:[4],d6:[6],d8:[8],d10:[10],d12:[12],"d12+d4":[12,4],"d12+d6":[12,6],d20:[20]};
    const quality=v=>v<=49?0:v<=75?1:v<=100?2:v<=125?3:v<=150?4:v<=175?5:v<=200?6:v<=225?7:8;
    const pdice=p=>p<=0?0:Math.max(1,Math.ceil(p/20)); // 1 dado a cada 20 de Power, sem teto
    function matrixDamage(b,atkSide,move,ev,{crit,critKind,power,hits,follow=false}){
      const defSide=other(atkSide);
      const A=activeMon(b,atkSide);
      const cat=String(move.category||"").toLowerCase(),physical=cat==="physical";
      const mtype=normT(move.type)||"Normal";
      const mult=typeMult(b,atkSide,mtype);
      ev.mult=mult;ev.mode="matrix";
      if(mult===0){ev.amount=0;ev.immune=true;return 0;}
      if(wonderBlocks(b,atkSide,move,mult)){ev.amount=0;ev.immune=true;ev.guard=abil(b,other(atkSide)).name;return 0;}
      const ab=key(A.abil.name);
      let bp=power;
      if(ab==="technician"&&bp<=60)bp=Math.floor(bp*1.5);
      if(ab==="tough claws"&&physical)bp=Math.floor(bp*1.3);
      if(ab==="mega launcher"&&/(pulse|aura)/i.test(move.name||""))bp=Math.floor(bp*1.5);
      const bpDice=move.zBase?zDice(bp):pdice(bp*hits);
      const [offV,defV]=X.atributos(b,atkSide,defSide,move,physical);activeState(b,atkSide).multAgora=mult;
      const offQ=quality(offV),defQ=quality(defV);
      const gap=offQ-defQ;
      let qi=gap<0?0:Math.min(7,gap+1),count=bpDice;
      const ex=extraMods(b,atkSide,move,mtype,physical,crit);
      if(ex.qs<0)qi=Math.max(0,qi+ex.qs);
      // degraus de qualidade vindos do texto: sobem a QD; o que passar de d20 vira dado
      if(ex.qs>0){let q2=qi+ex.qs;if(q2>7){count+=q2-7;q2=7;}qi=q2;ev.qualitySteps=ex.qs;}
      {const sh=effShift(qi,count,mult);qi=sh.qi;count=sh.n;ev.effSteps=sh.steps;}
      const qd=QDS[qi];
      const sd=stabDice(b,atkSide,mtype);
      // STAB, clima e bônus de abilities/itens: tudo em dados da QD (o mesmo dado do golpe)
      let stab=sd?(ab==="adaptability"||sd>1?2:1):0;if(sd>1)ev.tera=true;
      stab+=stab2(b,atkSide,move);
      count=Math.max(1,count+stab+(ex.qa||0)-(ex.qp||0)+(ex.add||0)-(ex.pen||0));
      if(plateUp(b,defSide,physical)&&count>1){count=Math.floor(count/2);ex.notes.push(`${abil(b,defSide).name} ½ dos dados`);}
      const extra=0;
      // acertos seguintes de um golpe de vários acertos não somam o bônus fixo de nível
      const level=follow?0:Math.floor(Number(A.level||1)/5);
      const rolls=[];let total=0;
      for(const sides of QD_SIDES[qd])for(let i=0;i<count;i++){
        let v=critKind==="natural"&&crit?sides:d(sides);
        if(crit&&critKind==="boosted")v=Math.max(v,d(sides));
        rolls.push(v);total+=v;
      }
      const d6=roll(extra);rolls.push(...d6);total+=sum(d6)+level+(ex.flat||0);
      // atributo acima de 175: dano fixo a mais de quem ataca, a menos em quem defende (uma vez por golpe)
      const hiA=follow?0:RULES.highStat(offV),hiD=follow?0:Math.min(RULES.highStat(defV),Math.floor((total+hiA)/2));
      total+=hiA-hiD;
      if(hiA>0){ex.notes.push(`${physical?"Attack":"Sp.Atk"} ${offV}: +${hiA} fixo`);ev.statPlus=hiA;}
      if(hiD>0){ex.notes.push(`${physical?"Defense":"Sp.Def"} ${defV}: −${hiD} fixo`);ev.statCut=hiD;}
      total=Math.max(1,finalMods(b,atkSide,cat,physical,total,ex.notes,mult,move));
      if(stab)ex.notes.unshift(`STAB +${stab} QD`);
      ev.stab=stab>0;ev.qd=qd;ev.count=count;ev.extra=extra;ev.level=level;ev.gap=gap;ev.offQ=offQ;ev.defQ=defQ;
      ev.expr=`${QD_SIDES[qd].map(x=>`${count}d${x}`).join("+")}${extra?` +${extra}d6`:""}${level?` +${level}`:""}`;
      ev.dice=count*QD_SIDES[qd].length+extra;ev.rolls=rolls;ev.fixed=level;
      if(ex.notes.length)ev.notes=[...new Set([...(ev.notes||[]),...ex.notes])];
      return total;
    }

    function hpEvent(events,k,s,b,amount,src){const ms=activeState(b,s);events.push({k,side:s,mon:activeMon(b,s).name,amount,hp:ms.hp,src});}
    /* Chefe de raid (mon.raid={base,dr}): a Vida é multiplicada, então o que tira ou cura uma parte do HP
       máximo conta sobre a Vida normal dele; e a couraça corta uma parte de todo golpe. */
    const boss=(b,s)=>activeMon(b,s)?.raid||null,part=(b,s)=>{const r=boss(b,s);return r?Math.min(1,Math.max(1,Number(r.base)||1)/activeState(b,s).maxHp):1;};
    /* Forge Belly / Kiln Shell: o primeiro golpe físico da rodada perde 1d6 */
    function shellCut(b,s,move,a,h){
      const D=abil(b,s),ms=activeState(b,s);if(!D.shell||!(a>0)||String(move.category||"").toLowerCase()!=="physical"||ms.sub>0||ms.shellAt===b.turn)return a;
      ms.shellAt=b.turn;ms.shellHit=true;const c=d(6);h.notes=[...(h.notes||[]),`${D.name} −${c}`];return Math.max(1,a-c);
    }
    function plate(b,s,a,h){const r=boss(b,s),dr=Math.min(.8,Math.max(0,Number(r?.dr)||0));if(!dr||!(a>0))return a;h.notes=[...(h.notes||[]),`Couraça −${Math.round(dr*100)}%`];return Math.max(1,Math.round(a*(1-dr)));}
    function heal(b,s,amount,events,src){
      const ms=activeState(b,s);if(ms.fainted||amount<=0)return 0;if(ms.hp<ms.maxHp&&healLocked(b,s,events))return 0;
      if(X.bloqueiaCura(b,s)){if(ms.hp<ms.maxHp&&ms.avisoCura!==b.turn){ms.avisoCura=b.turn;events.push({k:"info",text:`${activeMon(b,s).name} não pode recuperar HP agora!`});}return 0;}
      amount=X.curaX(b,s,amount);amount=Math.max(1,Math.round(amount*part(b,s)));
      const hm=b.sides[s].healMult??1;if(hm!==1)amount=Math.max(1,Math.floor(amount*hm));
      const before=ms.hp;ms.hp=Math.min(ms.maxHp,ms.hp+amount);
      if(ms.hp>before){hpEvent(events,"heal",s,b,ms.hp-before,src);X.curouHp(b,s,events,ms.hp-before);}
      return ms.hp-before;
    }
    /* Escudos que punem quem encosta (golpe físico sem Protective Pads) */
    const SHIELD_HIT={"king's shield":{stat:"atk",n:-1},"obstruct":{stat:"def",n:-2},"silk trap":{stat:"spe",n:-1},"spiky shield":{hurt:1/8},"baneful bunker":{st:"psn"},"burning bulwark":{st:"brn"}};
    /* ---------- mecânicas escritas no texto do golpe (arena-leitor-v8.js) ---------- */
    const noClima=(b,w)=>{const k=tempo(b)?.kind;return k===w||/^(hail|snow)$/.test(w)&&/^(hail|snow)$/.test(k||"");};
    const protCasa=(b,s,t,m,f)=>{const c=String(m.category||"").toLowerCase();return !(f.cat&&f.cat!==c||f.contato&&!contato(m)||f.prio&&!(movePriority(m)>0)||f.area&&!emArea(b,m)||f.tipos&&!f.tipos.includes(normT(m.type)));};
    function protBloqueou(b,t,events,ctx){X.bloqueou(b,t,events,ctx);const p=ctx.protM?.[t]?.b;if(!p||activeState(b,t).fainted)return;const src=ctx.protM[t].nome;if(p.cura)heal(b,t,Math.max(1,Math.floor(activeState(b,t).maxHp*p.cura)),events,src);if(p.stat)addStage(b,t,p.stat,p.n,events,{src});}
    /* motivo para o golpe falhar; sem motivo, conta o uso */
    function mecFalha(b,s,t,move,M){
      const a=activeState(b,s),z=activeState(b,t),st=(L,q)=>L.some(y=>y==="cnf"?q.cnf>0:q.status===y||y==="psn"&&q.status==="tox"||y==="brn"&&q.status==="dbrn");
      for(const e of M.exige||[]){
        if(e.clima&&!e.clima.some(w=>noClima(b,w)||w==="sun"&&X.tem(b,s,"solProprio")))return `precisa de ${e.clima.map(w=>({sun:"Sol forte",rain:"Chuva",sand:"Tempestade de areia",hail:"Granizo",snow:"Neve"})[w]).join(" ou ")}`;
        if(e.terr&&b.terrain?.kind!==e.terr)return `precisa de ${({electric:"Electric",grassy:"Grassy",psychic:"Psychic",misty:"Misty"})[e.terr]} Terrain`;
        if(e.cheio&&a.hp<a.maxHp)return "precisa estar com o HP cheio";if(e.hpMax&&a.hp>a.maxHp*e.hpMax+.001)return "ainda tem HP demais";if(e.ahpMax&&z.hp>z.maxHp*e.ahpMax+.001)return "o alvo ainda tem HP demais";
        if(e.meuSt&&!st(e.meuSt,a)||e.alvoSt&&!st(e.alvoSt,z))return e.meuSt?"o usuário não está com o status certo":"o alvo não está com o status certo";
        if(e.comItem&&!itemOf(b,s)||e.alvoItem&&!itemOf(b,t))return "falta o item";if(e.aliado&&!(allyOf(b,s)&&upAt(b,allyOf(b,s))))return "precisa de um aliado em campo";
      }
      if(M.vezes||M.espera||M.naoRepete){const k=key(move.name),u=(a.mecUso=a.mecUso||{})[k];
        if(M.vezes&&u?.n>=M.vezes)return "os usos nesta batalha acabaram";if(M.naoRepete&&u&&b.turn-u.t<=1)return "não pode ser usado em turnos seguidos";
        if(M.espera&&u&&b.turn-u.t<=M.espera)return `volta em ${M.espera-(b.turn-u.t)+1} turno${M.espera-(b.turn-u.t)?"s":""}`;
        a.mecUso[k]={n:(u?.n||0)+1,t:b.turn};}
      return "";
    }
    function shieldContact(b,s,tSide,move,events,ctx){
      const sh=ctx.protM?.[tSide]?.c||SHIELD_HIT[ctx.shield?.[tSide]];
      if(!sh||!contato(move)||X.semContato(b,s)||itemOf(b,s)?.pads||activeState(b,s).fainted)return;
      const src=activeMon(b,tSide).moves.find(m=>key(m.name)===ctx.shield[tSide])?.name||ctx.protM?.[tSide]?.nome||"Escudo";
      if(sh.stat)addStage(b,s,sh.stat,sh.n,events,{src,fromFoe:true});
      if(sh.hurt)hurt(b,s,Math.max(1,Math.floor(activeState(b,s).maxHp*sh.hurt)),events,src);
      if(sh.st)giveStatus(b,s,sh.st,events,src);
    }
    function hurt(b,s,amount,events,src,raw){
      const ms=activeState(b,s);if(ms.fainted)return;if(X.semDano(b,s,src,events))return;if(!raw)amount=Math.max(1,Math.round(amount*part(b,s)));
      if(amount>=ms.hp&&soulHold(s,activeMon(b,s),ms,events)){amount=ms.hp-1;if(!amount)return;}
      ms.hp=Math.max(0,ms.hp-amount);hpEvent(events,"sdmg",s,b,amount,src);
      if(!checkFaint(b,s,events))X.indireto(b,s,src,events);
    }
    function checkFaint(b,s,events){
      const ms=activeState(b,s);
      if(ms.hp<=0&&!ms.fainted){ms.fainted=true;ms.status=null;events.push({k:"faint",side:s,mon:activeMon(b,s).name});b.sides[s].faintedThisTurn=true;X.alguemMorreu(b,s,events);
        if(b.domain&&b.domain.side===s&&b.domain.idx===b.sides[s].active)endDomain(b,events,"desmaiou");return true;}
      return false;
    }
    function lowHpCheck(b,s,events){
      const ms=activeState(b,s),A=abil(b,s);
      if(A.sandCore&&!ms.fainted&&!ms.used.sandCore&&ms.hp*2<ms.maxHp){ms.used.sandCore=true;events.push({k:"ability",side:s,mon:activeMon(b,s).name,name:A.name,text:"se cobriu de poeira rochosa!"});}
      if(!A.lowHp||ms.fainted)return;
      if(A.lowHp.once&&ms.used.lowHp)return;
      if(ms.hp*100<=ms.maxHp*A.lowHp.pct&&!ms.used.lowHpNow){
        ms.used.lowHp=true;ms.used.lowHpNow=true;
        events.push({k:"ability",side:s,mon:activeMon(b,s).name,name:A.name});
        A.lowHp.stages.forEach(st=>addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap}));
      }
    }
    function critMargin(b,s,move){
      return 5+5*Math.max(0,(move.fx?.critStage||0)+(activeState(b,s).crit||0)+(itemOf(b,s)?.crit||0));
    }

    /* ---------- Usar um golpe ---------- */
    function useMove(b,s,idx,events,ctx,opt={}){
      const antes=events.length,quem=b.quem,mv0=ctx.mvAtual;b.quem=s;const aS=activeState(b,s);
      try{usaGolpe(b,s,idx,events,ctx,opt);}finally{b.quem=quem;if(ctx.susp){ctx.susp.forEach(x=>ctx.protected.add(x));ctx.susp=null;}}
      if(opt.emprestado)ctx.mvAtual=mv0;
      if(opt.follow||opt.emprestado||ctx.trocou===s)return;
      const ev=events.slice(antes).find(e=>e.k==="move"&&e.side===s);
      if(ev&&!ev.semiStart&&!ev.chargeStart&&ctx.mvAtual?.s===s&&activeState(b,s)===aS)X.fecha(b,s,ctx.mvAtual.move,ev,events,ctx,idx);
    }
    /* golpe de status que mira o inimigo (o texto nem sempre diz: Taunt, Soak, Skill Swap…) */
    const miraInim=(mv,M)=>String(mv.category||"").toLowerCase()!=="status"||mv.fx.stages.some(x=>x.who==="foe")||mv.fx.status.some(x=>x.who==="foe")||!!(M.taunt||M.encore||M.disable||M.leechSeed||M.yawn||M.painSplit||M.swapItems||M.foeStages||M.clearFoeScreens)||X.miraInim(key(mv.name))||!!mv.fx.leitor?.some(r=>r.ef.some(e=>/foe/.test(e.w||"")||/^(rouba|tiraItem|expulsa|copia|mexe|transforma|anulaAb|copiaAb)$/.test(e.k)));
    function usaGolpe(b,s,idx,events,ctx,opt){
      let A=activeMon(b,s);const aS=activeState(b,s),livre=opt.follow||opt.emprestado;// 2º alvo ou golpe copiado: já passou por estes testes
      if(aS.fainted)return;
      if(!opt.follow)ctx.selfDone=null;
      const tSide=other(s);
      let move=opt.emprestado&&aS.emprestado?aS.emprestado:A.moves[idx]||{name:"Struggle",type:"Normal",category:"Physical",power:50,accuracy:null,fx:RULES.parseMove({name:"Struggle",category:"Physical"})};
      const isZ=ctx.z?.has(s)&&zMoveOk(A,move,A.gimmick?.zType);
      if(isZ){b.sides[s].gim.z=true;move={...move,name:"Z-"+move.name,power:zPower(move.power),accuracy:null,alwaysHits:true,zBase:move.name,
        // golpe único e limpo: sem carregar, recarregar, vários acertos ou efeitos do golpe original
        fx:RULES.parseMove({name:"Z-Move",type:move.type,category:move.category,power:zPower(move.power),desc:""})};}
      move=RULES.convertMove(move,abil(b,s),normT(move.type));
      let fx=move.fx;
      const cat=String(move.category||"").toLowerCase();
      const k=key(move.name);
      const M=fx.mech||{};
      // pode agir? (Sleep Talk e Snore funcionam dormindo). No 2º alvo de um golpe em área já agiu.
      if(livre){}
      else if(aS.status==="slp"&&!opt.asleepOK&&(M.sleepTalk||M.snore)&&aS.slp>0){aS.slp--;opt={...opt,asleep:true};}
      else if(aS.status==="slp"&&!opt.asleepOK){
        if(aS.slp>0){aS.slp--;aS.nextDouble=null;events.push({k:"cant",side:s,mon:A.name,reason:"slp"});return;}
        aS.status=null;events.push({k:"statusEnd",side:s,mon:A.name,st:"slp"});X.roda(b,s,"acordou",events,ctx,{});
      }
      if(aS.status==="frz"&&!livre){
        const held=aS.frzHold>0;if(held)aS.frzHold--;
        if(!held&&d(6)>=5){aS.status=null;events.push({k:"statusEnd",side:s,mon:A.name,st:"frz"});}
        else{aS.nextDouble=null;events.push({k:"cant",side:s,mon:A.name,reason:"frz"});return;}
      }
      if(aS.flinch&&!livre){aS.flinch=false;aS.nextDouble=null;events.push({k:"cant",side:s,mon:A.name,reason:"flinch"});X.hesitou(b,s,events,ctx);return;}
      if(aS.status==="par"&&!livre&&d(4)===1){events.push({k:"cant",side:s,mon:A.name,reason:"par"});if(b.domain?.parHurt)hurt(b,s,Math.max(1,Math.floor(aS.maxHp*b.domain.parHurt)),events,b.domain.name);return;}
      if(aS.cnf>0&&!livre){
        aS.cnf--;
        if(d(6)<=3||(b.domain?.cnfHurt&&!domAlly(b,s))){const dmg=sum(roll(1,8))+Math.floor(Number(A.level||1)/5);events.push({k:"cant",side:s,mon:A.name,reason:"cnf"});hurt(b,s,dmg,events,"cnf");return;}
        if(aS.cnf===0)events.push({k:"statusEnd",side:s,mon:A.name,st:"cnf"});
      }
      if(b.domain?.charm&&!livre&&!opt.asleepOK&&!domAlly(b,s)&&d(100)<=b.domain.charm){aS.nextDouble=null;events.push({k:"cant",side:s,mon:A.name,reason:"charm"});return;}
      if(!opt.follow&&!opt.asleepOK&&!opt.emprestado&&X.impedido(b,s,events,ctx,move)){aS.nextDouble=null;aS.furia=null;return;}
      if(opt.follow&&ctx.mvAtual?.s===s)move=ctx.mvAtual.move;else{X.registra(b,s,move,idx);move=X.anuncia(b,s,move,events,ctx);if(!move.fx)move={...move,fx};fx=move.fx;ctx.mvAtual={s,move};A=activeMon(b,s);if(aS.fainted)return;}
      aS.golpeK=k;b.golpeFis=String(move.category||"").toLowerCase()==="physical";
      const ev={k:"move",side:s,mon:A.name,move:move.name,type:move.type,category:move.category};if(move.conv)ev.conv=move.conv;aS.tipo2=RULES.tipo2(move,A.abil.name);
      // Aegis Sovereign: o ataque leva todas as cargas; se errar, elas se perdem
      if(!opt.follow){aS.heroiUse=!!aS.heroiDado&&String(move.category||"").toLowerCase()!=="status";if(aS.heroiUse)aS.heroiDado=false;}
      if(!opt.follow){aS.aegisUse=0;if(A.abil.aegis&&aS.aegis?.length&&String(move.category||"").toLowerCase()!=="status"){aS.aegisUse=aS.aegis.reduce((x,y)=>x+y,0);aS.aegis=[];}}
      if(aS.tipo2)ev.type2=aS.tipo2;
      if(CB?.dbl){ev.target=tSide;if(opt.spread)ev.spread=true;if(opt.follow)ev.follow=true;}
      if(isZ){ev.z=true;ev.power=move.power;if(A.gimmick?.zTitle)ev.zTitle=A.gimmick.zTitle;}
      // item: Choice prende no golpe; Metronome conta usos seguidos
      const myItem=itemOf(b,s);
      if((myItem?.choiceLock||X.tem(b,s,"trava"))&&aS.lock==null&&A.moves[idx])aS.lock=idx;
      const mk=key(move.name);if(!opt.follow&&!opt.emprestado)aS.metro=aS.metro.k===mk?{k:mk,n:aS.metro.n+1}:{k:mk,n:1};
      events.push(ev);
      if(myItem?.priDef&&myItem.priQD&&movePriority(move)>0&&cat!=="status")addStage(b,s,"def",-myItem.priDef,events,{src:myItem.name,rounds:1});
      const prevMove=aS.lastMove;aS.lastMove=k;
      const prevType=aS.lastType;aS.lastType=normT(move.type);
      aS.destiny=false;aS.rancor=false;if(idx>=0)aS.lastIdx=idx;
      const fail=why=>{ev.fail=true;ev.why=why;return true;};
      // Sleep Talk / Snore
      if(M.snore&&!opt.asleep&&!opt.asleepOK){fail("só funciona dormindo");return;}
      if(M.sleepTalk){
        if(!opt.asleep){fail("só funciona dormindo");return;}
        const opts=A.moves.map((m,i)=>i).filter(i=>i!==idx&&!(A.moves[i].fx?.mech?.semi||A.moves[i].fx?.mech?.charge||A.moves[i].fx?.mech?.sleepTalk));
        if(!opts.length){fail("nenhum golpe para usar");return;}
        useMove(b,s,opts[Math.floor(rand()*opts.length)],events,ctx,{asleepOK:true});return;
      }
      // Taunt / Disable
      if(aS.taunt>0&&cat==="status"){fail("está provocado (Taunt) e só pode atacar");return;}
      if(aS.disable&&aS.disable.idx===idx){fail("o golpe está bloqueado (Disable)");return;}
      if(!opt.follow&&!aS.charge){const w=X.falha(b,s,move,ctx,events,tSide)||mecFalha(b,s,tSide,move,M);if(w){fail(w);return;}}
      if(X.rouba(b,s,move,events,ctx,ev))return;
      if(M.futuro){if(activeState(b,tSide).fainted){ev.noTarget=true;return;}X.futuro(b,s,tSide,move,events,ev);return;}
      // golpes de dois turnos (Fly, Dig, Dive, Phantom Force, Solar Beam…)
      if((M.semi||M.charge)&&!aS.charge){
        const skip=M.skipIn&&[].concat(M.skipIn).some(w=>noClima(b,w)||w==="sun"&&X.tem(b,s,"solProprio"))||X.tem(b,s,"semCarga");
        const herb=!skip&&/power herb/i.test(itemOf(b,s)?.name||"");
        if(M.chargeStage)addStage(b,s,M.chargeStage.stat,M.chargeStage.n,events,{src:move.name});
        if(herb)useUpItem(b,s,events,"fez o golpe sair na hora");
        else if(!skip){aS.charge={idx,name:move.name};if(M.semi){aS.semi=M.semi;ev.semiStart=M.semi;}else ev.chargeStart=true;events.push({k:"info",text:`${A.name} ${M.say||"está se preparando!"}`});return;}
      }else if(aS.charge){if(aS.semi)ev.fromSemi=aS.semi;else ev.fromCharge=true;aS.charge=null;aS.semi=null;}
      // Focus Punch: perde a concentração se levou dano antes
      if(M.focus&&aS.hurt.any){fail("perdeu a concentração e não atacou");return;}
      // Sucker Punch / Thunderclap / Upper Hand: dependem da ação do alvo
      if(M.needFoeAttack||M.needFoePriority){
        const fa=ctx.P?.[tSide],fm=fa?.kind==="move"?activeMon(b,tSide).moves[fa.idx]:null;
        const ok=fm&&!ctx.acted.has(tSide)&&(M.needFoePriority?movePriority(fm)>0:String(fm.category||"").toLowerCase()!=="status");
        if(!ok){fail(M.needFoePriority?"só funciona contra um golpe de prioridade":"só funciona se o alvo for atacar");return;}
      }
      if(b.terrain?.kind==="psychic"&&grounded(b,tSide)&&baseSide(tSide)!==baseSide(s)&&movePriority(move)>0&&cat!=="status"){fail("o Psychic Terrain protegeu o alvo de golpes de prioridade");return;}
      if(b.domain?.prioShield&&domAlly(b,tSide)&&!domAlly(b,s)&&movePriority(move)>0&&cat!=="status"){fail(`o ${b.domain.name} desviou o golpe de prioridade`);return;}
      if(M.selfKO)ctx.selfKO.add(s);
      // falhas de condição
      if(fx.firstTurnOnly&&aS.enteredTurn!==b.turn){ev.fail=true;ev.why="só funciona no primeiro turno em campo";aS.lastType=prevType;return;}
      if(fx.protect){
        const ok=prevMove&&A.moves.some(m=>key(m.name)===prevMove&&m.fx.protect)?d(3)===1:true;
        if(ok){ctx.shield=ctx.shield||{};ctx.protM=ctx.protM||{};for(const x of [s,M.prot?.time&&allyOf(b,s)])if(x&&upAt(b,x)){ctx.protected.add(x);ctx.shield[x]=k;ctx.protM[x]=M.prot||M.protC||M.protB?{nome:move.name,f:M.prot?.f,c:M.protC,b:M.protB}:null;}ev.protect=true;aS.protectStreak++;X.protegeu(b,s,events,ctx);}else{ev.fail=true;ev.why="falhou (uso seguido)";}
        if(cat==="status"||!ok)return;
      }
      const tS=activeState(b,tSide),T=activeMon(b,tSide);
      const affectsFoe=miraInim(move,M);
      if(M.endure&&cat!=="status")ctx.endure.add(s);
      // proteção que só barra um tipo de golpe: os outros passam (useMove devolve a proteção depois)
      if(ctx.protected.has(tSide)&&ctx.protM?.[tSide]?.f&&!protCasa(b,s,tSide,move,ctx.protM[tSide].f)){ctx.protected.delete(tSide);(ctx.susp=ctx.susp||[]).push(tSide);}
      const shin=k==="aqua shuriken final form"&&aS.hv?.shin>0;
      if(affectsFoe&&ctx.protected.has(tSide)&&(M.breakProtect||shin)){ctx.protected.delete(tSide);events.push({k:"info",text:`${A.name} quebrou a proteção de ${T.name}!`});}
      const fura=contato(move)&&!itemOf(b,s)?.pads&&X.tem(b,s,"atravessa")||0;
      const thru=contato(move)&&(b.domain?.kinPierceProtect&&domKin(b,s)&&!itemOf(b,s)?.pads||fura);
      aS.furaX=fura&&fura<1&&affectsFoe&&ctx.protected.has(tSide)?fura:0;
      if(thru&&affectsFoe&&ctx.protected.has(tSide))events.push({k:"info",text:`${A.name} atravessou a proteção de ${T.name}!`});
      if(affectsFoe&&!thru&&ctx.protected.has(tSide)&&cat!=="status"){events.push({k:"blocked",side:tSide});shieldContact(b,s,tSide,move,events,ctx);protBloqueou(b,tSide,events,ctx);X.tombo(b,s,move,events,ctx);return;}
      // Wide Guard e Quick Guard valem para o lado inteiro
      {const Gd=ctx.guard?.[baseOf(tSide)];if(Gd&&cat!=="status"&&!M.breakProtect&&(Gd.mat||Gd.wide&&emArea(b,move)||Gd.quick&&movePriority(move)>0&&baseOf(s)!==baseOf(tSide))){events.push({k:"blocked",side:tSide});return;}}
      // alvo no ar, debaixo da terra, na água ou sumido
      let semiMult=1;
      if(tS.semi&&!tS.fainted&&(affectsFoe||M.phaze||M.taunt||M.encore||M.disable||M.leechSeed||M.yawn||M.swapItems)){
        const hm=RULES.SEMI_HIT?.[tS.semi]?.[k];
        if(!hm&&!X.certeiro(b,s,tSide)){ev.miss=true;ev.why={fly:"está no ar",dig:"está debaixo da terra",dive:"está debaixo d'água",phantom:"sumiu de vista"}[tS.semi];events.push({k:"info",text:`${T.name} ${ev.why}: o golpe não alcançou.`});return;}
        semiMult=hm||1;
        if(M.grounds&&tS.semi==="fly"){tS.semi=null;tS.charge=null;events.push({k:"info",text:`${T.name} foi derrubado no chão!`});}
      }
      // Substitute bloqueia golpes de status no alvo (som atravessa)
      if(cat==="status"&&tS.sub>0&&!isSound(move)&&!M.phaze&&!M.clearHazards&&(fx.stages.some(x=>x.who==="foe")||fx.status.some(x=>x.who==="foe")||affectsFoe||M.foeStages)&&key(abil(b,s).name)!=="infiltrator"){fail(`o substituto de ${T.name} bloqueou`);return;}
      if(fx.powder&&(typesOf(b,tSide).includes("Grass")||abil(b,tSide).immune.powder||itemOf(b,tSide)?.goggles)){const gg=itemOf(b,tSide)?.goggles&&!typesOf(b,tSide).includes("Grass")&&!abil(b,tSide).immune.powder;events.push({k:"cant",side:tSide,mon:T.name,reason:"powder",src:gg?itemOf(b,tSide).name:abil(b,tSide).immune.powder?abil(b,tSide).name:"Grass"});return;}

      // Ability do alvo que barra o golpe (Bulletproof, Good as Gold, Dazzling…), Magic Bounce e Crafty Shield
      if((affectsFoe||cat==="status"&&(M.phaze||M.hazard||fx.hazard))&&tSide!==s&&!tS.fainted&&!ctx.protected.has(tSide)){
        const w=M.hazard||fx.hazard?"":X.barra(b,s,tSide,move,ctx,events,Math.floor(ctx.prio?.[s]??movePriority(move)));
        if(w){fail(w);X.tombo(b,s,move,events,ctx);return;}
        const rf=cat==="status"&&X.reflete(b,s,tSide,move,ctx);
        if(rf){events.push(rf==="Magic Bounce"?{k:"ability",side:tSide,mon:T.name,name:rf,text:"devolveu o golpe!"}:{k:"info",text:`O ${rf} de ${T.name} devolveu o golpe!`});ev.fail=true;ev.why="foi devolvido";
          if(rf==="Magic Bounce"&&!tS.used.bounce){tS.used.bounce=true;addStage(b,tSide,"spd",1,events,{src:rf});}
          const tg=b._tg?.[tSide],mv0=ctx.mvAtual;ctx.refletindo=true;tS.emprestado=move;if(b.dbl)(b._tg=b._tg||{})[tSide]=s;useMove(b,tSide,-2,events,ctx,{emprestado:true});tS.emprestado=null;ctx.refletindo=false;ctx.mvAtual=mv0;if(b.dbl){if(tg)b._tg[tSide]=tg;else delete b._tg[tSide];}return;}
      }
      // golpes de status
      if(cat==="status"){
        if(affectsFoe&&!X.certeiro(b,s,tSide)&&!tS.fainted&&move.accuracy!=null&&!move.alwaysHits&&!fx.neverMiss&&!M.clearHazards&&(fx.stages.some(x=>x.who==="foe")||fx.status.some(x=>x.who==="foe")||fx.leitor?.length)){
          const acc=accuracyFor(b,s,move,ctx);const r=d(100);ev.roll=r;ev.acc=acc;
          aS.nextAcc=0;
          if(r>acc&&r>5){ev.miss=true;if(ctx.evade?.[tSide]&&r<=acc+ctx.evade[tSide])ev.dodged=true;blunder(b,s,events);X.errou(b,s,tSide,move,events,ctx,ev);return;}
        }
        if(ctx.protected.has(tSide)&&affectsFoe){events.push({k:"blocked",side:tSide});protBloqueou(b,tSide,events,ctx);return;}
        const cU=curaResta(b,s,move);
        if(cU!=null){
          if(cU===0){fail("os usos nesta batalha acabaram");return;}
          const par=/^(life dew|jungle healing|lunar blessing|heal pulse|floral healing)$/.test(k)||fx.leitor?.some(r=>r.ef.some(e=>e.k==="cura"&&/^(ali|time|um)$/.test(e.w||"")))?allyOf(b,s):null,cheio=x=>activeState(b,x).hp>=activeState(b,x).maxHp;
          // golpe do Mestre que só cura o aliado
          const lt=(fx.leitor||[]).flatMap(r=>r.ef),soAli=lt.length&&!fx.heal&&!M.wish&&!fx.stages.length&&!fx.status.length&&lt.every(e=>/^(cura|limpa)$/.test(e.k)&&e.w==="ali");
          if(soAli&&!(allyOf(b,s)&&upAt(b,allyOf(b,s)))){fail("não há aliado em campo");return;}
          const mais=lt.some(e=>e.k!=="cura"&&(e.k!=="limpa"||[s,allyOf(b,s)].some(x=>x&&upAt(b,x)&&activeState(b,x).status)));
          if(soAli&&!mais&&cheio(allyOf(b,s))){fail("a Vida do aliado já está cheia");return;}
          const temQue=k==="purify"?tS.status:/^(jungle healing|lunar blessing)$/.test(k)&&[s,allyOf(b,s)].some(x=>x&&upAt(b,x)&&activeState(b,x).status);
          if(!temQue&&!M.wish&&!mais&&cheio(s)&&!(par&&upAt(b,par)&&!cheio(par))&&!fx.stages.length&&!fx.status.length){fail("a Vida já está cheia");return;}
          if(!(M.wish&&b.sides[s].wish)){curaGasta(b,s,move);curaRepoe(b,s,move,events);}
          if(par&&upAt(b,par)&&k==="life dew")heal(b,par,Math.ceil(activeState(b,par).maxHp*fx.heal/100),events,move.name);
        }
        if(fx.leitor?.length)X.usaTexto(b,s,tSide,move,events,ctx);
        if(X.temStatus(k)){X.status(b,s,move,events,ctx,ev);if(isSound(move))throatSpray(b,s,events);return;}
        if(fx.mech&&statusMech(b,s,idx,move,M,events,ctx,ev))return;
        applySecondary(b,s,move,events,{hit:true,status:true});
        if(fx.heal){
          // Synthesis, Moonlight e Morning Sun: 2/3 no Sol, 1/4 em outros climas
          let pct=fx.heal;const w=tempo(b)?.kind;
          if(w&&/^(synthesis|moonlight|morning sun)$/.test(k))pct=w==="sun"?66.7:25;
          if(sandOn(b)&&k==="shore up")pct=66.7;
          heal(b,s,Math.ceil(aS.maxHp*pct/100),events,move.name);
        }
        if(fx.rest){aS.status="slp";aS.slp=2;heal(b,s,aS.maxHp,events,move.name);events.push({k:"status",side:s,mon:A.name,st:"slp",src:move.name});}
        if(fx.selfCrit){aS.crit+=fx.selfCrit;events.push({k:"info",text:`${A.name} se concentrou: crítico aumentado em ${fx.selfCrit} estágio${fx.selfCrit>1?"s":""}.`});}
        if(fx.weather)setWeather(b,fx.weather.kind,fx.weather.turns,events,move.name,s);
        if(fx.terrain)setTerrain(b,fx.terrain.kind,fx.terrain.turns,events,move.name,s);
        if(fx.hazard==="tspikes"&&hazardBlocked(b,tSide))events.push({k:"info",text:`O ${b.domain.name} não deixa perigos ali.`});
        else if(fx.hazard==="tspikes"){const h=b.sides[tSide].hazards;poePerigo(b,s,tSide,"tspikes",events);events.push({k:"hazard",side:tSide,kind:"tspikes",layers:h.tspikes});marcaHz(b,events);}
        if(fx.haze){for(const x of posOf(b)){const q=activeState(b,x);if(q.stages.length){q.stages=[];X.marcaEst({b,ev:events},x);}}events.push({k:"info",text:"Todos os estágios foram zerados."});}
        if(fx.nextDouble){aS.nextDouble=fx.nextDouble;events.push({k:"info",text:`O próximo golpe ${fx.nextDouble==="physical"?"físico ":fx.nextDouble==="special"?"especial ":""}de ${A.name} causa o dobro do dano.`});}
        if(fx.nextHalf){aS.nextHalf=true;events.push({k:"info",text:`O próximo dano que ${A.name} receber cai pela metade.`});}
        // Campo Real
        const side=b.sides[s];
        if(fx.field==="royal"){
          if(side.field.royal>0){side.field.royal+=2;events.push({k:"field",side:s,kind:"royal",turns:side.field.royal,extended:true});}
          else{side.field.royal=3;events.push({k:"field",side:s,kind:"royal",turns:3});if(!tS.fainted)addStage(b,tSide,"spe",-1,events,{src:"Campo Real",fromFoe:true});}
          heal(b,s,Math.max(1,Math.floor(aS.maxHp/16)),events,"Royal Command");
        }else if(A.abil.royal&&side.field.royal>0&&k==="quiver dance"){side.field.royal+=2;events.push({k:"field",side:s,kind:"royal",turns:side.field.royal,extended:true});}
        if(isSound(move))throatSpray(b,s,events);
        if(!fx.leitor?.length&&!fx.stages.length&&!fx.status.length&&!fx.heal&&!fx.rest&&!fx.selfCrit&&!fx.weather&&!fx.terrain&&!fx.hazard&&!fx.haze&&!fx.field&&!fx.nextDouble&&!fx.nextHalf&&!(A.abil.royal&&k==="quiver dance")){
          ev.status=true;ev.desc=String(move.desc||"").slice(0,160);
        }
        return;
      }

      if(tS.fainted){ev.noTarget=true;return;}
      // precisão e crítico
      const r=d(100);
      const acc=X.certeiro(b,s,tSide)||move.accuracy==null||move.alwaysHits||fx.neverMiss||weatherSure(b,move)||(b.domain?.windSure&&marca(move,"vento"))?null:accuracyFor(b,s,move,ctx);
      aS.nextAcc=0;
      ev.roll=r;ev.acc=acc;
      const natural=r<=5;
      b.critNat=natural;
      let crit=natural||(r<=critMargin(b,s,move)+X.margem(b,s,move,tSide)&&(acc==null||r<=acc));
      if(!crit&&(acc==null||r<=acc)&&X.critico(b,s,tSide,move))crit=true;
      ev.crit=crit;ev.critKind=natural?"natural":crit?"boosted":"";
      // "crítico automático" escrito na ability (ex.: golpes com invulnerabilidade)
      if(!crit&&(acc==null||r<=acc)&&(A.abil.autoCrit||[]).some(c=>condOk(c,b,s,s,move,normT(move.type)||"Normal",String(move.category||"").toLowerCase()==="physical"))){
        crit=true;ev.crit=true;ev.critKind="boosted";events.push({k:"ability",side:s,mon:A.name,name:A.abil.name});
      }
      // Domínio do Eclipse: o inimigo que errou leva crítico do próximo golpe Dark
      if(b.domain?.missCrit&&tS.eclipse&&normT(move.type)===b.domain.type&&(crit||acc==null||r<=acc)){tS.eclipse=false;if(!crit){crit=true;ev.crit=true;ev.critKind="boosted";events.push({k:"info",text:`${T.name} errou no escuro e ficou exposto!`});}}
      if(crit&&b.domain?.kinNoCrit&&domKin(b,tSide)&&tSide!==s){crit=false;ev.crit=false;ev.critKind="";if(!(acc!=null&&r>acc))events.push({k:"info",text:`O ${b.domain.name} impediu o golpe crítico!`});}
      if(crit&&X.semCritico(b,tSide)&&baseSide(tSide)!==baseSide(s)){crit=false;ev.crit=false;ev.critKind="";events.push({k:"info",text:`O Lucky Chant protegeu ${T.name} do crítico!`});}
      if(crit&&(abil(b,tSide).noCrit||X.tem(b,tSide,"semCrit"))&&!abil(b,s).breakImmune&&tSide!==s){crit=false;ev.crit=false;ev.critKind="";if(!(acc!=null&&r>acc))events.push({k:"ability",side:tSide,mon:T.name,name:abil(b,tSide).name,text:"impediu o golpe crítico!"});}
      if(!crit&&acc!=null&&r>acc){
        ev.miss=true;aS.fury=0;if(ctx.evade?.[tSide]&&r<=acc+ctx.evade[tSide])ev.dodged=true;blunder(b,s,events);
        if(A.abil.keepOnMiss&&aS.abilStages.length){aS.stages=aS.stages.filter(x=>!aS.abilStages.includes(x));aS.abilStages=[];events.push({k:"info",text:`${A.name} errou e perdeu o embalo da ${A.abil.name}.`});}
        X.errou(b,s,tSide,move,events,ctx,ev);
        return;
      }
      // Power
      let power=Number(move.power||0);
      if(M.bide&&!(aS.bide>0)){fail("não levou dano para devolver");return;}
      if(fx.counter||M.metalBurst||M.bide){
        const cm=M.metalBurst?"any":fx.counter;
        const got=M.bide?aS.bide:cm==="physical"?aS.hurt.phys:cm==="special"?aS.hurt.spec:(aS.hurt.phys+aS.hurt.spec);
        if(!got){ev.fail=true;ev.why="não recebeu dano para devolver";return;}
        const amount=M.metalBurst?Math.floor(got*1.5):got*2;const hit={k:"hit",side:tSide,crit:false,mult:1,amount,fixed:amount,dice:0,rolls:[],notes:[M.metalBurst?"devolveu 1,5×":"devolveu o dobro"]};
        hit.lost=Math.min(amount,tS.hp);tS.hp=Math.max(0,tS.hp-amount);hit.hp=tS.hp;events.push(hit);afterHit(b,s,move,events,hit,amount,ctx);return;
      }
      if(!power)power=60;
      // Power que depende da situação
      const hpR=aS.hp/aS.maxHp;
      if(M.power==="reversal")power=hpR<=.0417?200:hpR<=.104?150:hpR<=.208?100:hpR<=.354?80:hpR<=.6875?40:20;
      if(M.power==="hpHigh")power=Math.max(1,Math.floor(150*hpR));
      if(M.power==="boosts")power=20+20*["atk","def","spa","spd","spe","acc","eva"].reduce((t,x)=>t+Math.max(0,stageTotal(aS,x)),0);
      if(M.power==="acrobatics"&&!itemOf(b,s))power*=2;
      if(M.power==="brine"&&tS.hp*2<=tS.maxHp)power*=2;
      if(b.terrain){const tk=b.terrain.kind,TT={electric:"Electric",grassy:"Grass",psychic:"Psychic",misty:"Fairy"}[tk];
        if(k==="terrain pulse"&&grounded(b,s)){power*=2;move={...move,type:TT};}
        if(k==="rising voltage"&&tk==="electric"&&grounded(b,tSide))power*=2;
        if(k==="expanding force"&&tk==="psychic"&&grounded(b,s))power=Math.floor(power*1.5);
        if(k==="misty explosion"&&tk==="misty"&&grounded(b,s))power=Math.floor(power*1.5);
        if(tk==="grassy"&&/^(earthquake|bulldoze|magnitude)$/.test(k)&&grounded(b,tSide))power=Math.floor(power/2);}
      if(M.power==="weather"&&!tempo(b)&&b.domain?.sand){power*=2;move={...move,type:"Rock"};}
      if(M.power==="weather"&&tempo(b)){power*=2;const wt={sun:"Fire",rain:"Water",sand:"Rock",hail:"Ice",snow:"Ice"}[b.weather.kind];if(wt)move={...move,type:wt};}
      if(M.knockOff&&soltavel(b,tSide)){power*=2;ev.itemX2=true;}
      if(ctx.help?.[s]){power=Math.floor(power*Math.pow(1.5,ctx.help[s]));ev.helped=true;}
      if(semiMult>1)power*=semiMult;
      {const pf=RULES.forcaPct(A.abil,move,normT(move.type));if(pf)power=Math.round(power*(1+pf/100));}
      X.perfura(b,s,move);
      power=X.power(b,s,move,power,events,ctx,()=>typeMult(b,s,normT(move.type)));if(!power)return;
      if(X.anula(b,s,tSide,move,events,ctx)){ev.anulado=true;return;}
      if(move.convPct)power=Math.round(power*(1+move.convPct/100));
      if((k==="solar beam"||k==="solar blade")&&tempo(b)&&tempo(b).kind!=="sun"){power=Math.floor(power/2);}
      if(b.domain){const D=b.domain,mt=normT(move.type);
        if(mt===D.type&&D.powerPct){const pct=D.rainPowerPct&&b.weather?.kind==="rain"?D.rainPowerPct:D.powerPct;power=Math.round(power*(1+pct/100));}
        if(D.weaken?.types.includes(mt))power=Math.max(1,Math.round(power*(1-D.weaken.pct/100)));}
      if(M.breakScreens){const F=b.sides[tSide].field;if(F.reflect>0||F.light>0||F.veil>0){F.reflect=0;F.light=0;F.veil=0;events.push({k:"info",text:`${A.name} quebrou as barreiras de ${T.name}!`});marcaHz(b,events);}}
      // dano fixo, nocaute e golpes que custam a vida
      if(M.fixed||M.ohko||M.gambit||M.endeavor){
        if(typeMult(b,s,normT(move.type))===0){events.push({k:"hit",side:tSide,crit:false,mult:0,amount:0,immune:true,hp:tS.hp});aegisGuarda(b,s,tSide,move,true,events);if(abil(b,tSide).immuneHeal)heal(b,tSide,Math.ceil(tS.maxHp*abil(b,tSide).immuneHeal/100),events,abil(b,tSide).name);return;}
        if(wonderBlocks(b,s,move,typeMult(b,s,normT(move.type)))){events.push({k:"hit",side:tSide,crit:false,mult:1,amount:0,immune:true,guard:abil(b,tSide).name,hp:tS.hp});wonderBack(b,s,tSide,events);return;}
        let amount=0;
        if(M.ohko){
          if(boss(b,tSide)){fail(`${T.name} é forte demais para isso`);return;}
          const al=Number(A.level||1),tl=Number(T.level||1);
          if(tl>al){fail("o alvo tem nível maior");return;}
          const r2=d(100),acc2=30+al-tl;ev.roll=r2;ev.acc=acc2;
          if(r2>acc2){ev.miss=true;return;}
          amount=tS.hp;if(abil(b,tSide).sturdy&&!furado(b,tSide)){amount=0;fail(`${abil(b,tSide).name} impediu o nocaute`);return;}
          events.push({k:"info",text:"É um nocaute de um golpe!"});
        }
        else if(M.gambit)amount=aS.hp;
        else if(M.endeavor){if(boss(b,tSide)){fail(`${T.name} é forte demais para isso`);return;}amount=Math.max(0,tS.hp-aS.hp);if(!amount){fail("o alvo não tem mais HP que o usuário");return;}}
        else if(M.fixed==="level")amount=Number(A.level||1);
        else if(M.fixed==="half")amount=Math.max(1,Math.floor(boss(b,tSide)?Math.min(tS.hp,boss(b,tSide).base)/2:tS.hp/2));
        else if(M.fixed==="psywave")amount=Math.max(1,Math.floor(Number(A.level||1)*(50+d(101)-1)/100));
        else amount=Number(M.fixed)||1;
        if(ctx.endure.has(tSide)&&amount>=tS.hp){amount=tS.hp-1;events.push({k:"info",text:`${T.name} aguentou firme!`});}
        if(amount>=tS.hp&&bondHold(b,tSide,T,tS,events))amount=tS.hp-1;
        if(subAbsorb(b,s,move,amount,events))return afterSub(b,s,move,M,events,amount);
        const hit={k:"hit",side:tSide,crit:false,mult:1,amount,fixed:amount,dice:0,rolls:[],notes:["dano fixo"]};
        hit.lost=Math.min(amount,tS.hp);tS.hp=Math.max(0,tS.hp-amount);hit.hp=tS.hp;events.push(hit);afterHit(b,s,move,events,hit,amount,ctx);return;
      }
      const gemIt=itemOf(b,s);
      if(gemIt?.gem&&gemIt.gem.type===normT(move.type)){power=Math.round(power*gemIt.gem.x);useUpItem(b,s,events,`deu Power ×${String(gemIt.gem.x).replace(".",",")} ao golpe`);}
      if(!X.temPower(k))for(const c of fx.doubleIf){
        if(c.cond==="targetStatus"&&tS.status&&c.st.some(x=>x===tS.status||(x==="psn"&&tS.status==="tox")||(x==="tox"&&tS.status==="psn")))power*=2;
        if(c.cond==="targetHurt"&&tS.hurt.any)power*=2;
        if(c.cond==="allyFainted"&&b.sides[s].faintedLastTurn)power*=2;
        if(c.cond==="userStatus"&&aS.status)power*=2;
        if(c.cond==="consecutive"){if(prevMove===k&&aS.fury>0)power=Math.min(power*2**aS.fury,160);aS.fury++;}
      }
      if(!fx.doubleIf.some(c=>c.cond==="consecutive"))aS.fury=0;
      // vários acertos
      let hits=1;
      if(fx.hits&&myItem?.loaded&&!A.abil.maxHits)heldSay(b,s,events,"garantiu o máximo de acertos");
      if(fx.hits){
        const H=fx.hits,maxed=A.abil.maxHits||myItem?.loaded;
        if(maxed||H.min===H.max)hits=H.max;
        // Heaven & Hell: 2–5 acertos = 3 fixos, 5 no Crítico Natural
        else if(H.min===2&&H.max===5)hits=ev.critKind==="natural"?5:3;
        else if(H.max===10)hits=ev.critKind==="natural"?10:Math.max(H.min,Math.ceil(H.max/2));
        else hits=H.min+Math.floor(rand()*(H.max-H.min+1));
        // Power que cresce a cada acerto (Triple Axel/Kick): usa a soma
        if(k==="high noon burst"&&(aS.contT===b.turn||aS.contT===b.turn-1))hits=Math.min(7,hits+1);
        if(H.perHit){const per=H.perHit.slice(0,hits);power=Math.round(per.reduce((x,y)=>x+y,0)/hits);}
      }
      if(fx.hits&&hits>1&&hits<10&&A.abil.pinch===normT(move.type)&&A.abil.pinch==="Bug"&&aS.hp*3<=aS.maxHp)hits++;
      // vários acertos: cada acerto rola o próprio dano e desce a vida separado
      if(hits>1){
        const per=fx.hits?.perHit;let total=0,last=null,lost=0;
        for(let i=0;i<hits;i++){
          if(tS.fainted)break;
          const h={k:"hit",side:tSide,crit,hitNo:i+1,of:hits};
          aS.hitNo=i+1;
          const pw=per?.[i]??(per?power:power),mvI=k==="high noon burst"&&i%2?{...move,type:"Fire"}:move;if(mvI!==move)h.type="Fire";
          let a=b.damage==="matrix"?matrixDamage(b,s,mvI,h,{crit,critKind:ev.critKind,power:per?per[i]:power,hits:1,follow:i>0}):damage(b,s,mvI,h,{crit,critKind:ev.critKind,power:per?per[i]:power});
          if(h.immune&&k==="high noon burst"){h.amount=0;h.hp=tS.hp;events.push(h);continue;}
          if(h.immune){h.amount=0;h.hp=tS.hp;events.push(h);if(h.guard)wonderBack(b,s,tSide,events);
            const ab=abil(b,tSide);const mt=normT(move.type);
            if(ab.absorb?.[mt])heal(b,tSide,Math.ceil(tS.maxHp*ab.absorb[mt]/100),events,ab.name);
            else if(ab.immuneHeal&&h.guard==null)heal(b,tSide,Math.ceil(tS.maxHp*ab.immuneHeal/100),events,ab.name);
            X.imune(b,s,tSide,move,events,ctx,h);
            return;}
          void pw;a=X.segura1(b,s,tSide,move,shellCut(b,tSide,move,plate(b,tSide,a,h),h),h,ctx);
          if(abil(b,tSide).sturdy&&!furado(b,tSide)&&tS.hp>=tS.maxHp&&a>=tS.hp){a=tS.hp-1;h.notes=[...(h.notes||[]),abil(b,tSide).name];tS.segurou=true;}
          const ti=itemOf(b,tSide);
          if(i===0&&ti?.resist&&ti.resist.type===normT(move.type)&&(!ti.resist.se||h.mult>=2)&&a>0){a=Math.max(1,Math.floor(a/2));h.notes=[...(h.notes||[]),`${ti.name} ½`];useUpItem(b,tSide,events,"diminuiu o dano pela metade");}
          if(ti&&!tS.itemGone&&ti.sash&&tS.hp>=tS.maxHp&&a>=tS.hp){a=tS.hp-1;useUpItem(b,tSide,events,"aguentou com 1 HP");}
          if(ctx.endure.has(tSide)&&a>=tS.hp){a=tS.hp-1;events.push({k:"info",text:`${T.name} aguentou firme (Endure)!`});}
          if(a>=tS.hp&&bondHold(b,tSide,T,tS,events))a=tS.hp-1;
          if(subAbsorb(b,s,move,a,events)){total+=0;continue;}
          if(fx.falseSwipe&&a>=tS.hp)a=Math.max(0,tS.hp-1);
          h.amount=a;lost+=Math.min(a,tS.hp);tS.hp=Math.max(0,tS.hp-a);h.hp=tS.hp;total+=a;
          events.push(h);last=h;if(a>0)X.acerto(b,s,tSide,move);
          if(tS.hp<=0)break;
        }
        const done=last?last.hitNo:0;
        if(done>1)events.push({k:"info",text:`Acertou ${done} vez${done>1?"es":""}! (${total} de dano no total)`});
        aS.hitNo=0;
        if(!last)return afterSub(b,s,move,M,events,0);
        last.lost=lost;
        afterHit(b,s,move,events,last,total,ctx);
        return;
      }
      const hit={k:"hit",side:tSide,crit};
      let amount=0;
      if(b.damage==="matrix")amount=matrixDamage(b,s,move,hit,{crit,critKind:ev.critKind,power,hits});
      else for(let i=0;i<hits;i++)amount+=damage(b,s,move,hit,{crit,critKind:ev.critKind,power});
      if(hits>1)hit.hits=hits;
      if(hit.immune){hit.amount=0;hit.hp=tS.hp;events.push(hit);if(!hit.guard&&hit.mult===0)aegisGuarda(b,s,tSide,move,true,events);if(hit.guard)wonderBack(b,s,tSide,events);
        const ab=abil(b,tSide);const mt=normT(move.type);
        if(ab.absorb?.[mt])heal(b,tSide,Math.ceil(tS.maxHp*ab.absorb[mt]/100),events,ab.name);
        else if(ab.immuneHeal&&hit.guard==null)heal(b,tSide,Math.ceil(tS.maxHp*ab.immuneHeal/100),events,ab.name);
        X.imune(b,s,tSide,move,events,ctx,hit);
        return;}
      amount=X.segura1(b,s,tSide,move,shellCut(b,tSide,move,plate(b,tSide,amount,hit),hit),hit,ctx);
      // Tyrant Stinger: o Toxic que já corre no alvo rola os dados do turno e soma no golpe
      if(k==="tyrant stinger"&&tS.status==="tox"&&!(tS.sub>0)){const x=X.tomaStatus(b,tSide,sum(roll(Math.max(1,tS.tox),8))+Math.floor(Number(T.level||1)/5));if(x>0){amount+=x;hit.toxina=x;hit.notes=[...(hit.notes||[]),`Toxic +${x}`];}}
      if(opt.spread&&amount>0){amount=Math.max(1,Math.floor(amount*.75));hit.notes=[...(hit.notes||[]),"vários alvos ×0,75"];}
      if(fx.falseSwipe&&amount>=tS.hp)amount=Math.max(0,tS.hp-1);
      if(abil(b,tSide).sturdy&&!furado(b,tSide)&&tS.hp>=tS.maxHp&&amount>=tS.hp){amount=tS.hp-1;hit.notes=[...(hit.notes||[]),abil(b,tSide).name];tS.segurou=true;}
      // itens do alvo antes do dano
      const tIt=itemOf(b,tSide);
      if(tIt?.resist&&tIt.resist.type===normT(move.type)&&(!tIt.resist.se||hit.mult>=2)&&amount>0){amount=Math.max(1,Math.floor(amount/2));hit.notes=[...(hit.notes||[]),`${tIt.name} ½`];useUpItem(b,tSide,events,"diminuiu o dano pela metade");}
      if(tIt&&!tS.itemGone&&tIt.sash&&tS.hp>=tS.maxHp&&amount>=tS.hp){amount=tS.hp-1;useUpItem(b,tSide,events,"aguentou com 1 HP");}
      else if(tIt&&tIt.band&&amount>=tS.hp&&chance(tIt.band)){amount=tS.hp-1;heldSay(b,tSide,events,"aguentou com 1 HP");}
      if(ctx.endure.has(tSide)&&amount>=tS.hp){amount=tS.hp-1;events.push({k:"info",text:`${T.name} aguentou firme (Endure)!`});}
      if(amount>=tS.hp&&bondHold(b,tSide,T,tS,events))amount=tS.hp-1;
      if(subAbsorb(b,s,move,amount,events))return afterSub(b,s,move,M,events,amount);
      hit.amount=amount;
      hit.lost=Math.min(amount,tS.hp);tS.hp=Math.max(0,tS.hp-amount);hit.hp=tS.hp;
      events.push(hit);
      // Parental Bond: um segundo acerto com 25% do Power
      {const db=X.tem(b,s,"dobra");if(db&&!move.zBase&&!opt.spread&&amount>0&&tS.hp>0&&!M.semi&&!M.charge&&!M.selfKO){const h2={k:"hit",side:tSide,crit:false,hitNo:2,of:2};let a2=b.damage==="matrix"?matrixDamage(b,s,move,h2,{crit:false,critKind:"",power:Math.max(1,power*db),hits:1,follow:true}):damage(b,s,move,h2,{crit:false,critKind:"",power:Math.max(20,power*db)});a2=plate(b,tSide,a2,h2);
        h2.amount=a2;hit.lost+=Math.min(a2,tS.hp);tS.hp=Math.max(0,tS.hp-a2);h2.hp=tS.hp;h2.notes=[...(h2.notes||[]),A.abil.name];events.push(h2);amount+=a2;}}
      afterHit(b,s,move,events,hit,amount,ctx);
    }
    /* Substitute: o boneco leva o dano no lugar (golpes de som atravessam) */
    function subAbsorb(b,s,move,amount,events){
      const tSide=other(s),tS=activeState(b,tSide),T=activeMon(b,tSide);
      if(!(tS.sub>0)||isSound(move)||key(move.name)==="aqua shuriken final form"&&activeState(b,s).hv?.shin>0)return false;
      const took=Math.min(tS.sub,amount);tS.sub-=took;
      if(tS.sub<=0)tS.sub=0;
      events.push({k:"info",text:`O substituto de ${T.name} levou ${took} de dano${tS.sub<=0?" e quebrou!":"."}`,sub:{lado:tSide,hp:tS.sub,max:tS.subMax||took,dano:took,cena:tS.sub?"bate":"quebra"}});
      return true;
    }
    /* Abyssal Reef: depois do golpe Dark reforçado, os estágios de Defense são gastos */
    /* Aegis Sovereign: guarda uma carga por golpe recebido (não por acerto) */
    function aegisGuarda(b,s,tSide,move,imune,events){
      const T=activeMon(b,tSide),tS=activeState(b,tSide),G=T.abil.aegis,t=normT(move.type);if(!G||tS.fainted||baseSide(s)===baseSide(tSide))return;
      let ev=null;for(let i=events.length-1;i>=0&&!ev;i--)if(events[i].k==="move")ev=events[i];
      if(ev){if(ev.aegis===tSide)return;ev.aegis=tSide;}
      const C=tS.aegis=[...(tS.aegis||[])],n=imune?G.immune:G.resist;
      if(C.length<G.max)C.push(n);else{const i=C.indexOf(Math.min(...C));if(C[i]<n)C[i]=n;}
      events.push({k:"ability",side:tSide,mon:T.name,name:T.abil.name,text:`próximo ataque com +${C.reduce((x,y)=>x+y,0)} dados!`});
      if(imune){if(tS.hp<tS.maxHp)heal(b,tSide,Math.max(1,Math.floor(tS.maxHp*G.heal)),events,T.abil.name);return;}
      if(tS.aegisT&&tS.aegisT!==t){tS.aegisT="";addStage(b,tSide,G.stage,1,events,{src:T.abil.name,rounds:null});}else tS.aegisT=t;
    }
    function gastaReef(b,s,events){const ms=activeState(b,s);if(!ms.reef)return;ms.reef=false;const n=stageTotal(ms,"def");if(n<=0)return;
      ms.stages=ms.stages.filter(x=>x.stat!=="def");if(ms.persist)ms.persist.def=0;
      const A=activeMon(b,s);events.push({k:"ability",side:s,mon:A.name,name:A.abil.name,text:"gastou a Defense acumulada!"},{k:"stage",side:s,mon:A.name,stat:"def",n:-n,applied:-n,total:stageTotal(ms,"def"),src:A.abil.name});}
    function afterSub(b,s,move,M,events,amount){
      const aS=activeState(b,s);gastaReef(b,s,events);
      if(move.fx.recoil&&amount>0)hurt(b,s,Math.max(1,Math.floor(amount*move.fx.recoil/100)),events,"recoil");
      if(M.recharge&&!aS.fainted)aS.recharge=true;
      if(M.halfCost&&!aS.fainted)hurt(b,s,Math.max(1,Math.ceil(aS.maxHp/2)),events,move.name);
      if(M.pivot&&!aS.fainted&&canEject(b,s)){aS.eject=true;}
      // o boneco protege o alvo, não quem atacou: Fleur Cannon e companhia continuam baixando os atributos do usuário
      if(!aS.fainted)applySecondary(b,s,move,events,{hit:true,fainted:true,boneco:true});
      if(M.selfStages&&!aS.fainted)M.selfStages.forEach(x=>addStage(b,s,x.stat,x.n,events,{src:move.name}));
      deixaPerigo(b,s,M,events);
      if(M.clearHazards==="self"&&amount>0)gira(b,s,move,events);
    }
    /* Roar, Whirlwind, Dragon Tail: o alvo é trocado por um aleatório */
    function forceOut(b,t,events,ctx){
      const side=b.sides[t];
      const opts=benchOf(b,t);
      if(!opts.length)return false;
      if(X.firme(b,t,events,ctx))return true;
      events.push({k:"info",text:`${activeMon(b,t).name} foi arrastado para fora!`});
      applySwitch(b,t,opts[Math.floor(rand()*opts.length)],events);
      ctx.forced=ctx.forced||new Set();ctx.forced.add(t);
      return true;
    }
    /* Golpes de status com mecânica própria. Devolve true se cuidou do golpe. */
    function statusMech(b,s,idx,move,M,events,ctx,ev){
      const tSide=other(s),A=activeMon(b,s),aS=activeState(b,s),T=activeMon(b,tSide),tS=activeState(b,tSide);
      const say=t=>events.push({k:"info",text:t});
      const fail=w=>{ev.fail=true;ev.why=w;return true;};
      const side=b.sides[s],foeSide=b.sides[tSide];
      /* Revival Blessing: traz de volta um Pokémon desmaiado do time com metade do HP.
         Uma vez por batalha por treinador (mesmo em duplas, o time é um só). */
      if(M.revival){
        const base=String(s).replace(/[bcd]$/,"");b.revivalUsed=b.revivalUsed||{};
        if(b.revivalUsed[base])return fail("só pode ser usado uma vez por batalha");
        const onField=new Set([b.sides[base]?.active,b.sides[base+"b"]?.active].filter(x=>x!=null));
        const down=side.team.map((m,i)=>({m,i})).filter(x=>x.m.fainted&&!onField.has(x.i));
        if(!down.length)return fail("não há Pokémon desmaiado para reviver");
        const want=Number(side.reviveIdx);
        const pick=down.find(x=>x.i===want)||down.slice().sort((x,y)=>y.m.maxHp-x.m.maxHp)[0];
        const ms=pick.m;ms.fainted=false;ms.status=null;ms.slp=0;ms.tox=0;ms.hp=Math.max(1,Math.floor(ms.maxHp/2));
        b.revivalUsed[base]=true;side.reviveIdx=-1;
        events.push({k:"revive",side:s,idx:pick.i,mon:b.teams[s][pick.i].name,hp:ms.hp,maxHp:ms.maxHp,src:move.name});
        return true;
      }
      if(M.substitute){
        if(aS.sub>0)return fail("já tem um substituto");
        const cost=Math.floor(aS.maxHp*part(b,s)/4);if(aS.hp<=cost)return fail("não tem HP para o substituto");
        hurt(b,s,cost,events,"Substitute",true);aS.sub=aS.subMax=cost;events.push({k:"info",text:`${A.name} criou um substituto (${cost} HP)!`,sub:{lado:s,hp:cost,max:cost,cena:"surge"}});return true;
      }
      if(M.curse){
        if(typesOf(b,s).includes("Ghost")){
          if(tS.cursed)return fail("o alvo já está amaldiçoado");
          hurt(b,s,Math.max(1,Math.floor(aS.maxHp/2)),events,"Curse");tS.cursed=true;say(`${A.name} cortou a própria vida e amaldiçoou ${T.name}!`);
        }else{addStage(b,s,"atk",1,events,{src:"Curse"});addStage(b,s,"def",1,events,{src:"Curse"});addStage(b,s,"spe",-1,events,{src:"Curse"});}
        return true;
      }
      if(M.bellyDrum){
        const cost=Math.floor(aS.maxHp/2);if(aS.hp<=cost)return fail("não tem HP suficiente");
        hurt(b,s,cost,events,"Belly Drum");addStage(b,s,"atk",12,events,{src:"Belly Drum"});say(`${A.name} cortou o HP e maximizou o Attack!`);return true;
      }
      if(M.destiny){aS.destiny=true;say(`${A.name} quer levar o rival junto se for derrotado!`);return true;}
      if(M.perish){let any=false;for(const x of [s,tSide]){const ms=activeState(b,x);if(!ms.fainted&&!ms.perish&&!boss(b,x)&&!(x===tSide&&key(abil(b,x).name)==="soundproof")){ms.perish=4;any=true;}}
        if(!any)return fail("todos já ouviram a canção");say("Todos que ouviram a canção vão desmaiar em 3 turnos!");return true;}
      if(M.endure){const ok=aS.protectStreak>0?d(3)===1:true;if(!ok){aS.protectStreak=0;return fail("falhou (uso seguido)");}ctx.endure.add(s);aS.protectStreak++;say(`${A.name} se preparou para aguentar!`);return true;}
      if(M.painSplit){if(boss(b,tSide)||boss(b,s))return fail(`${T.name} é forte demais para isso`);const avg=Math.floor((aS.hp+tS.hp)/2);aS.hp=healLocked(b,s)?Math.min(aS.hp,avg):Math.min(aS.maxHp,avg);tS.hp=healLocked(b,tSide)?Math.min(tS.hp,avg):Math.min(tS.maxHp,avg);
        events.push({k:"heal",side:s,mon:A.name,amount:0,hp:aS.hp,src:"Pain Split"},{k:"sdmg",side:tSide,mon:T.name,amount:0,hp:tS.hp,src:"Pain Split"});say(`${A.name} e ${T.name} dividiram o HP (${avg}).`);return true;}
      if(M.taunt){if(tS.taunt>0)return fail("o alvo já está provocado");tS.taunt=3;say(`${T.name} caiu na provocação: só pode atacar por 3 turnos!`);return true;}
      if(M.encore){const li=tS.lastIdx;if(li<0||tS.encore)return fail("o alvo não tem golpe para repetir");tS.encore={idx:li,n:3};say(`${T.name} ficou preso no bis: só usa ${T.moves[li]?.name} por 3 turnos!`);return true;}
      if(M.disable){const li=tS.lastIdx;if(li<0||tS.disable)return fail("o alvo não tem golpe para bloquear");tS.disable={idx:li,n:4};say(`${T.moves[li]?.name} de ${T.name} foi bloqueado por 4 turnos!`);return true;}
      if(M.leechSeed){if(typesOf(b,tSide).includes("Grass"))return fail("Pokémon Grass são imunes");if(abil(b,tSide).immune.seed)return fail(`${T.name} é imune (${abil(b,tSide).name})`);if(tS.seeded)return fail("o alvo já tem sementes");tS.seeded=s;say(`${T.name} foi semeado!`);return true;}
      if(M.yawn){if(tS.status||tS.yawn)return fail("não funcionou");tS.yawn=2;say(`${T.name} ficou com sono…`);return true;}
      if(M.trickRoom){b.trickRoom=b.trickRoom>0?0:5;say(b.trickRoom?"As dimensões se distorceram: os mais lentos agem primeiro por 5 turnos!":"As dimensões voltaram ao normal.");for(const x of posOf(b))if(upAt(b,x))X.sementes(b,x,events);return true;}
      if(M.tailwind){if(side.field.tailwind>0)return fail("o vento já está soprando");side.field.tailwind=4;say(`Um vento a favor soprou para o time de ${A.name}! (4 turnos)`);for(const x of [s,allyOf(b,s)])if(x&&upAt(b,x))X.roda(b,x,"ventoAFavor",events,ctx,{});return true;}
      if(M.screen){
        if(M.screen==="veil"&&!(b.weather&&(b.weather.kind==="hail"||b.weather.kind==="snow")))return fail("só funciona com granizo/neve");
        if(side.field[M.screen]>0)return fail("a barreira já está ativa");
        side.field[M.screen]=/light clay/i.test(itemOf(b,s)?.name||"")?8:5;say(`${move.name} protege o time de ${A.name} por ${side.field[M.screen]} turnos!`);return true;
      }
      if(M.hazard&&hazardBlocked(b,tSide))return fail(`o ${b.domain.name} não deixa perigos ali`);
      if(M.hazard){const H=foeSide.hazards;
        if(M.hazard==="rocks"){if(!poePerigo(b,s,tSide,"rocks",events))return fail("já há pedras");say(`Pedras pontiagudas flutuam no lado de ${T.name}!`);}
        if(M.hazard==="spikes"){if(!poePerigo(b,s,tSide,"spikes",events))return fail("já há 3 camadas");say(`Spikes espalhados no lado de ${T.name} (${H.spikes}/3)!`);}
        if(M.hazard==="web"){if(!poePerigo(b,s,tSide,"web",events))return fail("já há uma teia");say(`Uma teia pegajosa cobre o lado de ${T.name}!`);}
        marcaHz(b,events);return true;}
      if(M.clearHazards==="both"){let tirou=[s,tSide].map(x=>tiraPerigos(b,x)).some(Boolean);const foi=[];
        if(M.clearFoeScreens){
          if(!tS.fainted&&!(tS.sub>0))addStage(b,tSide,"eva",-1,events,{src:move.name,fromFoe:true});
          // barreiras, Safeguard e Mist do lado do alvo, e o Terrain do campo
          const F=foeSide.field,L=X.lado(b,tSide);for(const [q,n] of [["reflect","Reflect"],["light","Light Screen"],["veil","Aurora Veil"]]){if(F[q]>0)foi.push(n);F[q]=0;}
          for(const [q,n] of [["salva","Safeguard"],["nevoa","Mist"]])if(L[q]>0){L[q]=0;foi.push(n);}
          if(b.terrain){events.push({k:"terrain",kind:b.terrain.kind,turns:0,end:true});b.terrain=null;}
        }else for(const x of posOf(b)){const q=activeState(b,x);if(q.sub>0&&!q.fainted){q.sub=0;events.push({k:"info",text:`O substituto de ${activeMon(b,x).name} foi varrido!`,sub:{lado:x,hp:0,max:q.subMax||1,dano:0,cena:"quebra"}});}}
        if(foi.length)say(`${foi.join(", ").replace(/, ([^,]+)$/," e $1")} de ${T.name}: acabou!`);
        if(M.selfStages)M.selfStages.forEach(x=>addStage(b,s,x.stat,x.n,events,{src:move.name}));
        const preso=[s,tSide].some(x=>Object.values(b.sides[x].hazards.fixo||{}).some(Boolean));
        say(tirou?"Os perigos de campo foram limpos!":preso?"Os perigos travados pela Ability continuam no campo.":"Não havia perigos no campo.");marcaHz(b,events);return true;}
      if(M.wish){if(side.wish)return fail("já há um desejo");side.wish={turns:2,amount:Math.floor(aS.maxHp/2)};say(`${A.name} fez um desejo!`);return true;}
      if(M.swapItems){const ai=A.item&&!aS.itemGone?A.item:null,ti=T.item&&!tS.itemGone?T.item:null;if(!ai&&!ti)return fail("ninguém tem item");if(ti&&grudado(b,tSide,s,events)||ai&&abil(b,s).stick&&grudado(b,s,null,events))return true;
        A.item=ti?{...ti}:null;T.item=ai?{...ai}:null;aS.itemGone=false;tS.itemGone=false;aS.lock=null;tS.lock=null;say(`${A.name} trocou de item com ${T.name}!`);return true;}
      // golpes de dupla: puxar os ataques, ajudar o parceiro e proteger o lado
      if(M.follow){if(!b.dbl||!allyOf(b,s)||!upAt(b,allyOf(b,s)))return fail("não há parceiro para proteger");(ctx.follow=ctx.follow||{})[baseOf(s)]={s,powder:M.follow==="powder"};say(`${A.name} chamou toda a atenção para si!`);return true;}
      if(M.help){const al=allyOf(b,s);if(!al||!upAt(b,al)||ctx.acted.has(al))return fail("o parceiro não pode ser ajudado agora");ctx.help=ctx.help||{};ctx.help[al]=(ctx.help[al]||0)+1;say(`${A.name} vai ajudar ${activeMon(b,al).name}!`);return true;}
      if(M.guard){const ok=aS.protectStreak>0?d(3)===1:true;if(!ok){aS.protectStreak=0;return fail("falhou (uso seguido)");}aS.protectStreak++;ctx.guard=ctx.guard||{};(ctx.guard[baseOf(s)]=ctx.guard[baseOf(s)]||{})[M.guard]=true;say(M.guard==="wide"?`${A.name} protegeu o time dos golpes que acertam vários!`:`${A.name} protegeu o time dos golpes com prioridade!`);return true;}
      if(M.phaze){if(!forceOut(b,tSide,events,ctx))return fail("o alvo não tem quem entrar");return true;}
      if(M.growth){const n=b.weather?.kind==="sun"?2:1;addStage(b,s,"atk",n,events,{src:move.name});addStage(b,s,"spa",n,events,{src:move.name});return true;}
      if(M.selfStages&&M.charge){M.selfStages.forEach(x=>addStage(b,s,x.stat,x.n,events,{src:move.name}));return true;}
      if(M.selfKO){
        if(M.foeStages&&!tS.fainted)M.foeStages.forEach(x=>addStage(b,tSide,x.stat,x.n,events,{src:move.name,fromFoe:true}));
        if(M.healWish){side.healWish=true;say(`${A.name} deixou um desejo de cura para quem entrar!`);}
        return true;// o desmaio vem depois do golpe (ctx.selfKO)
      }
      if(M.pivot){
        if(M.foeStages&&!tS.fainted){let caiu=0;M.foeStages.forEach(x=>{if(addStage(b,tSide,x.stat,x.n,events,{src:move.name,fromFoe:true})<0)caiu++;});if(caiu){const mv=events.filter(e=>e.k==="move"&&e.side===s).pop();if(mv)mv.pegou=true;}}
        if(!canEject(b,s))return M.foeStages?true:fail("não tem quem entrar");
        if(M.shedTail){const cost=Math.ceil(aS.maxHp/2);if(aS.hp<=cost)return fail("não tem HP suficiente");hurt(b,s,cost,events,"Shed Tail");side.passSub=Math.floor(aS.maxHp/4);}
        if(M.baton){aS.baton=true;aS.batonBio=aS.biorelay>=b.turn;}
        aS.eject=true;say(`${A.name} vai trocar de lugar${M.baton?" passando os estágios":""}!`);return true;
      }
      return false;
    }
    function blunder(b,s,events){
      const it=itemOf(b,s);if(!it?.blunder||activeState(b,s).fainted)return;
      useUpItem(b,s,events,"ativou depois do erro");addStage(b,s,"spe",it.blunder,events,{src:it.name});
    }
    function throatSpray(b,s,events){
      const it=itemOf(b,s);if(!it?.throatSpray||activeState(b,s).fainted)return;
      useUpItem(b,s,events,"ativou com o golpe de som");addStage(b,s,"spa",it.throatSpray,events,{src:it.name});
    }
    // Thunder/Hurricane não erram na chuva; Blizzard não erra no granizo/neve
    const weatherSure=(b,move)=>{const w=tempo(b)?.kind,k=key(move.name);return (w==="rain"&&(k==="thunder"||k==="hurricane"||k==="bleakwind storm"||k==="wildbolt storm"||k==="sandsear storm"))||((w==="hail"||w==="snow")&&k==="blizzard");};
    function accuracyFor(b,s,move,ctx){
      const k0=key(move.name);
      const base=tempo(b)?.kind==="sun"&&(k0==="thunder"||k0==="hurricane")?50:Math.max(1,Math.min(100,Number(move.accuracy)||100));
      const net=Math.max(-6,Math.min(6,stageTotal(activeState(b,s),"acc")-stageTotal(activeState(b,other(s)),"eva")));
      const acc=Math.max(1,Math.min(90,Math.floor(base*stageMult("acc",net))));
      const ev=ctx?.evade?.[other(s)]||0;
      const mine=itemOf(b,s),theirs=itemOf(b,other(s));
      let bonus=(activeState(b,s).nextAcc||0)+(mine?.acc||0)+(mine?.accLate&&ctx?.acted?.has(other(s))?mine.accLate:0)-(theirs?.foeAcc||0)
        -foesOf(b,s).filter(x=>upAt(b,x)).reduce((n,x)=>n+(itemOf(b,x)?.auraAcc||0),0);
      if(b.domain?.dust&&!typesOf(b,s).some(x=>["Rock","Ground","Steel"].includes(x)))bonus-=b.domain.dust;
      if(b.domain?.foeAcc&&!domAlly(b,s))bonus-=b.domain.foeAcc;
      bonus+=X.precisao(b,s,other(s),move,ctx);
      const teto=String(move.category||"").toLowerCase()==="status"&&!abil(b,s).breakImmune&&X.tem(b,other(s),"tetoStatus");
      const out=teto?Math.min(teto,acc+bonus):acc+bonus;
      return Math.max(1,Math.min(bonus>0?100:acc,out)-ev);
    }
    /* bagas de HP baixo (Sitrus, Oran, Liechi…) */
    function itemPinch(b,s,events){
      const it=itemOf(b,s),ms=activeState(b,s);
      if(!it?.pinch||ms.fainted)return;
      if(ms.hp>ms.maxHp*(key(abil(b,s).name)==="gluttony"?Math.max(.5,it.pinch.at):it.pinch.at)||X.semBaga(b,s)&&X.baga(it))return;
      const p=it.pinch;
      if(p.consume!==false)useUpItem(b,s,events,"foi comido");else heldSay(b,s,events,"ativou");
      if(p.healFrac)heal(b,s,Math.max(1,Math.floor(ms.maxHp*p.healFrac)),events,it.name);
      if(p.healFlat)heal(b,s,p.healFlat,events,it.name);
      if(p.nextAcc)ms.nextAcc=p.nextAcc;
      if(p.nextFirst)ms.nextFirst=true;
      if(p.crit){ms.crit=(ms.crit||0)+p.crit;events.push({k:"info",text:`${activeMon(b,s).name} se concentrou: crítico aumentado em ${p.crit} estágios.`});}
      if(p.odeia&&activeMon(b,s).natMinus===p.odeia&&!ms.fainted)giveStatus(b,s,"cnf",events,it.name);
      if(p.stage){const st=p.stage.stat==="random"?["atk","def","spa","spd","spe"][d(5)-1]:p.stage.stat;addStage(b,s,st,p.stage.n,events,{src:it.name});}
    }
    function afterHit(b,s,move,events,hit,amount,ctx){
      const tSide=other(s),A=activeMon(b,s),aS=activeState(b,s),T=activeMon(b,tSide),tS=activeState(b,tSide);
      const fx=move.fx,cat=String(move.category||"").toLowerCase(),physical=cat==="physical",mtype=normT(move.type);
      if(amount>0){
        tS.hurt.any=true;if(physical)tS.hurt.phys+=amount;else tS.hurt.spec+=amount;
        if(tS.status==="slp"&&physical&&d(6)>=5){tS.status=null;tS.slp=0;events.push({k:"statusEnd",side:tSide,mon:T.name,st:"slp"});}
      }
      gastaReef(b,s,events);aS.furaX=0;
      if(amount>0)X.marcaDano(b,s,tSide,move,amount,hit,events);
      if(amount>0&&abil(b,tSide).aegis&&hit.mult!=null&&!hit.immune){if(hit.mult>0&&hit.mult<1&&tS.hp>0)aegisGuarda(b,s,tSide,move,false,events);else if(hit.mult>=1)tS.aegisT="";}
      // Pixilate e Aerilate: o 1º alvo atingido no turno perde estágio
      {const C=move.conv&&abil(b,s).convert;if(C?.drop&&amount>0&&aS.convTurn!==b.turn){aS.convTurn=b.turn;if(!tS.fainted&&tS.hp>0)addStage(b,tSide,C.drop.stat,C.drop.n,events,{src:abil(b,s).name,rounds:C.drop.rounds,fromFoe:true});}}
      // Sharpness e Strong Jaw: o 1º alvo atingido no turno perde 1 estágio de Defense por 3 rodadas
      if(amount>0&&aS.forcaTurn!==b.turn&&RULES.forca(abil(b,s),move,mtype)?.drop){aS.forcaTurn=b.turn;if(!tS.fainted&&tS.hp>0)addStage(b,tSide,"def",-1,events,{src:abil(b,s).name,rounds:3,fromFoe:true});}
      // dreno e recuo
      if(fx.drain&&amount>0){
        if(abil(b,tSide).immune.drain)events.push({k:"info",text:`${T.name} não pode ser drenado (${abil(b,tSide).name}).`});
        else if(X.drenou(b,s,tSide,Math.max(1,Math.floor(amount*fx.drain/100)),events)){}
        else heal(b,s,Math.max(1,Math.floor(amount*fx.drain/100*(itemOf(b,s)?.bigRoot||1)*(b.domain?.drainX||1))),events,move.name);
      }
      const curse=b.domain?.lastCurse&&tSide!==s&&b.domain.side===tSide&&b.domain.idx===b.sides[tSide].active?{f:b.domain.lastCurse,n:b.domain.name}:null;
      const kinKo=b.domain?.kinKo&&domKin(b,s)?b.domain.kinKo:null,spikes=b.domain?.kinSpikes&&domKin(b,tSide)&&tSide!==s?{f:b.domain.kinSpikes,n:b.domain.name}:null;
      const fainted=checkFaint(b,tSide,events);
      if(fainted&&curse&&!aS.fainted&&!boss(b,s)){events.push({k:"info",text:`As almas do ${curse.n} cobraram o preço de ${A.name}!`});hurt(b,s,aS.hp-Math.max(1,Math.floor(aS.hp*curse.f)),events,curse.n,true);}
      if(fainted&&kinKo&&!aS.fainted&&baseSide(tSide)!==baseSide(s))addStage(b,s,kinKo.stat,kinKo.n,events,{src:b.domain?.name||""});
      if(!fainted&&amount>0&&b.domain?.upgrade&&mtype===b.domain.type&&d(100)<=b.domain.upgrade.chance){
        const up=b.domain.upgrade.st;
        if(tS.status===b.domain.status&&canStatus(b,tSide,up)==="already"&&!abil(b,tSide).immune.status.has(up)){tS.status=up;if(up==="tox")tS.tox=1;if(b.domain.lockStatus)tS.stLock=true;events.push({k:"status",side:tSide,mon:T.name,st:up,src:b.domain.name});}
        else giveStatus(b,tSide,up,events,b.domain.name);
      }
      if(fx.recoil&&amount>0){const rc=X.recuo(b,s,Math.max(1,Math.floor(amount*fx.recoil/100)),fainted);if(rc>0)hurt(b,s,rc,events,"recoil");}
      // efeitos secundários
      let flinched=false;
      if(!aS.fainted||!fainted){applySecondary(b,s,move,events,{hit:true,fainted,follow:ctx.selfDone===s});ctx.selfDone=s;}
      if(!fainted){
        const fl=X.flinch(b,s,tSide,move,fx.flinch);
        if(fl&&!itemOf(b,tSide)?.cloak&&!ctx.acted.has(tSide)&&(furado(b,tSide)||!abil(b,tSide).immune.flinch)&&!(b.domain?.kinFlinch&&domKin(b,tSide))&&chance(fl)){tS.flinch=true;flinched=true;}
        lowHpCheck(b,tSide,events);
        const D=abil(b,tSide);
        if(D.plate&&physical&&amount>0&&!tS.used.plate){tS.used.plate=true;events.push({k:"ability",side:tSide,mon:T.name,name:D.name,text:"segurou o golpe, mas a couraça rachou!"});}
        const H=D.hurtStage,aI=itemOf(b,s);if(H&&amount>0&&H.cat===cat&&!(H.contato&&(!contato(move)||aI?.pads||aI?.punch&&isPunch(move)))&&!(H.cap&&stageTotal(tS,H.stat)>=H.cap)){events.push({k:"ability",side:tSide,mon:T.name,name:D.name});addStage(b,tSide,H.stat,H.n,events,{src:D.name,cap:H.cap||null});}
      }
      // ability do atacante ao acertar
      for(const h of A.abil.onHit){
        const c=h.cond;
        if(c.cat&&c.cat!==cat)continue;
        if(c.contact&&!contato(move))continue;
        if(c.types&&!c.types.includes(mtype))continue;
        if(c.crit&&!hit.crit)continue;
        if(c.flinch&&!flinched)continue;
        if(aS.fainted)continue;
        const before=aS.stages.length;
        const ap=addStage(b,s,h.stage.stat,h.stage.n,events,{src:A.abil.name,cap:h.stage.cap});
        if(ap&&A.abil.keepOnMiss&&aS.stages.length>before)aS.abilStages.push(aS.stages[aS.stages.length-1]);
      }
      if(hit.crit&&A.abil.critMode&&!aS.fainted){aS.swagger=A.abil.critMode.turns+1;events.push({k:"ability",side:s,mon:A.name,name:A.abil.name,text:"entrou em Swagger Mode!"});}
      // ao derrotar
      if(fainted&&!aS.fainted){
        const K=A.abil.onKO;
        if(K.stages.length||K.healPct||K.nextPhys)events.push({k:"ability",side:s,mon:A.name,name:A.abil.name});
        K.stages.forEach(st=>addStage(b,s,st.stat,st.n,events,{src:A.abil.name,cap:st.cap}));
        if(K.healPct)heal(b,s,Math.max(1,Math.floor(aS.maxHp*K.healPct/100)),events,A.abil.name);
        if(K.nextPhys)aS.nextPhys+=K.nextPhys;
      }
      // ---- itens segurados depois do golpe
      const aIt=itemOf(b,s),dIt=itemOf(b,tSide);
      if(amount>0&&aIt?.drain&&!aS.fainted)heal(b,s,Math.max(1,Math.floor(amount*aIt.drain)),events,aIt.name);
      if(amount>0&&aIt?.flinch&&!fx.flinch&&!fainted&&!dIt?.cloak&&!ctx.acted.has(tSide)&&(furado(b,tSide)||!abil(b,tSide).immune.flinch)&&!(b.domain?.kinFlinch&&domKin(b,tSide))&&chance(aIt.flinch))tS.flinch=true;
      if(amount>0&&dIt&&!tS.fainted){
        if(dIt.groundImmune)useUpItem(b,tSide,events,"estourou");
        else if(dIt.weakPolicy&&hit.mult>=2){useUpItem(b,tSide,events,"ativou");addStage(b,tSide,"atk",dIt.weakPolicy,events,{src:dIt.name});addStage(b,tSide,"spa",dIt.weakPolicy,events,{src:dIt.name});}
        else if(dIt.seHeal&&hit.mult>=2){useUpItem(b,tSide,events,"foi comido");heal(b,tSide,Math.max(1,Math.floor(tS.maxHp*dIt.seHeal)),events,dIt.name);}
        else if(dIt.hitStage&&(dIt.hitStage.on.toLowerCase()===cat||dIt.hitStage.on===mtype)){useUpItem(b,tSide,events,"ativou");addStage(b,tSide,dIt.hitStage.stat,dIt.hitStage.n,events,{src:dIt.name});}
        else if(dIt.hitRecoil&&dIt.hitRecoil.cat===cat&&!aS.fainted){useUpItem(b,tSide,events,"machucou o atacante");hurt(b,s,Math.max(1,Math.floor(aS.maxHp*dIt.hitRecoil.frac)),events,dIt.name);}
        itemPinch(b,tSide,events);
      }
      const contact=contato(move)&&!X.semContato(b,s)&&!aIt?.pads&&!(aIt?.punch&&isPunch(move));
      if(amount>0&&contact&&dIt?.contactHurt&&!aS.fainted){heldSay(b,tSide,events,"machucou quem encostou");hurt(b,s,Math.max(1,Math.floor(aS.maxHp*dIt.contactHurt)),events,dIt.name);}
      if(amount>0&&contact&&spikes&&!aS.fainted){events.push({k:"info",text:`${A.name} se feriu nas defesas do ${spikes.n}!`});hurt(b,s,Math.max(1,Math.floor(aS.maxHp*spikes.f)),events,spikes.n);}
      if(amount>0&&aIt?.recoil&&!aS.fainted){heldSay(b,s,events,"cobrou o preço");hurt(b,s,Math.max(1,Math.floor(aS.maxHp*aIt.recoil)),events,aIt.name);}
      if(!aS.fainted)itemPinch(b,s,events);
      // Sticky Mud: quem encosta fica Preso em Piche; outro contato só reinicia a duração
      {const D=abil(b,tSide);if(D.tar&&contact&&amount>0&&!aS.fainted){
        const ja=!!aS.tar,dm=/elegoop/i.test(`${T.name} ${T.species||""}`)?1:D.tar.dmg;aS.tar={dmg:dm+1,trap:D.tar.trap+1};// +1: o turno do contato não conta
        if(!ja)events.push({k:"ability",side:tSide,mon:T.name,name:D.name,text:`${A.name} ficou Preso em Piche!`});}}
      if(tS.shellHit){tS.shellHit=false;const D=abil(b,tSide);
        if(D.shell&&D.shell.frac&&amount>0&&!aS.fainted){
          events.push({k:"ability",side:tSide,mon:T.name,name:D.name,text:"segurou parte do golpe e devolveu o calor!"});
          hurt(b,s,Math.max(1,Math.floor(aS.maxHp*D.shell.frac)),events,D.name);
          if(contact&&!aS.fainted&&chance(D.shell.burn))giveStatus(b,s,"brn",events,D.name);}}
      // revide da ability do alvo: fração do HP Máximo do atacante ou do dano que entrou
      if(amount>0)for(const r of abil(b,tSide).hitBack){
        if(aS.fainted)break;
        if(r.cat&&r.cat!==cat||r.contact&&!contact||r.types&&!r.types.includes(mtype)||!chance(r.chance))continue;
        const nm=abil(b,tSide).name;
        events.push({k:"ability",side:tSide,mon:T.name,name:nm,text:r.of==="dealt"&&r.frac?"devolveu parte do dano!":"revidou o golpe!"});
        if(r.frac)hurt(b,s,Math.max(1,Math.floor(r.of==="dealt"?(hit.lost??amount)*r.frac:aS.maxHp*r.frac)),events,nm);
        if(r.stage&&!aS.fainted)addStage(b,s,r.stage.stat,r.stage.n,events,{src:nm,fromFoe:true});
      }
      // contato contra ability do alvo (Static, Toxic Shell…)
      if(contact&&amount>0&&!aS.fainted){
        for(const o of abil(b,tSide).onHurtContact){
          if(chance(o.chance)){events.push({k:"ability",side:tSide,mon:T.name,name:abil(b,tSide).name});giveStatus(b,s,o.st,events,abil(b,tSide).name);}
        }
      }
      if(isSound(move))throatSpray(b,s,events);
      const M=fx.mech||{};
      if(fainted&&tS.destiny&&!aS.fainted&&!boss(b,s)){events.push({k:"info",text:`${T.name} levou ${A.name} junto (Destiny Bond)!`});aS.hp=0;checkFaint(b,s,events);}
      if(M.recharge&&!aS.fainted)aS.recharge=true;
      if(M.halfCost&&!aS.fainted)hurt(b,s,Math.max(1,Math.ceil(aS.maxHp/2)),events,move.name);
      if(amount>0)deixaPerigo(b,s,M,events);
      if(M.knockOff&&amount>0&&!tS.fainted&&!(tS.sub>0)&&soltavel(b,tSide)&&!grudado(b,tSide,s,events)){const nm=soltavel(b,tSide).name;tS.itemGone=true;tS.gastou=false;X.roda(b,tSide,"item",events,ctx,{});events.push({k:"info",text:`${A.name} derrubou o ${nm} de ${T.name}!`});}
      if(M.stealItem&&amount>0&&!aS.fainted&&!itemOf(b,s)&&itemOf(b,tSide)&&soltavel(b,tSide)&&!grudado(b,tSide,s,events)){const it=itemOf(b,tSide);A.item={...it};aS.itemGone=false;tS.itemGone=true;events.push({k:"info",text:`${A.name} roubou o ${it.name} de ${T.name}!`});}
      if(M.clearHazards==="self")gira(b,s,move,events);
      if(M.selfStages&&!aS.fainted)M.selfStages.forEach(x=>addStage(b,s,x.stat,x.n,events,{src:move.name}));
      X.acertou(b,s,tSide,move,hit,amount,ctx,events,fainted);
      if(M.phaze&&amount>0&&!tS.fainted&&tS.sub<=0)forceOut(b,tSide,events,ctx);
      if(M.pivot&&!aS.fainted&&canEject(b,s)){aS.eject=true;events.push({k:"info",text:`${A.name} vai voltar para a Pokébola.`});}
      // Eject Button: quem levou o golpe sai no fim do turno
      if(amount>0&&!tS.fainted&&itemOf(b,tSide)?.ejectButton&&canEject(b,tSide)){useUpItem(b,tSide,events,"tirou o Pokémon de campo");tS.eject=true;}
      // Red Card: o atacante é trocado por um aleatório
      else if(amount>0&&!tS.fainted&&!aS.fainted&&itemOf(b,tSide)?.redCard&&canEject(b,s)){
        useUpItem(b,tSide,events,`mostrou o cartão para ${A.name}`);
        const opts=benchOf(b,s);
        applySwitch(b,s,opts[Math.floor(rand()*opts.length)],events);ctx.forced=ctx.forced||new Set();ctx.forced.add(s);
      }
    }
    /* estágios e status do texto do golpe */
    function applySecondary(b,s,move,events,o={}){
      const fx=move.fx,tSide=other(s);
      const rollFor=new Map();// mesma chance = mesma rolagem (ex.: "10% de reduzir Sp.Def")
      const happens=c=>{if(c>=100)return true;if(!rollFor.has(c))rollFor.set(c,d(100)<=c);return rollFor.get(c);};
      const cloak=move.category&&String(move.category).toLowerCase()!=="status"&&(itemOf(b,tSide)?.cloak||X.semSec(b,s,tSide,move,events));let secou=false;
      for(const st of fx.stages){
        if(cloak&&st.who==="foe")continue;
        // com o alvo derrotado só valem os efeitos em quem usou; em área, uma vez por golpe
        if(o.fainted&&st.who==="foe"||st.onKO&&(!o.fainted||o.boneco)||o.follow&&st.who!=="foe")continue;
        if(!happens(X.chanceSec(b,s,tSide,st.chance??100,st.who)))continue;
        if(st.who==="foe"&&(st.chance??100)<100)secou=true;
        if(st.who==="foe"){if(!activeState(b,tSide).fainted)addStage(b,tSide,st.stat,st.n,events,{src:move.name,fromFoe:true,cap:st.cap});}
        else addStage(b,s,st.stat,st.n,events,{src:move.name,cap:st.cap});
      }
      for(const st of fx.status){
        if(cloak&&st.who!=="self"||o.fainted&&st.who!=="self"||o.follow&&st.who==="self")continue;
        {const c0=X.chanceSec(b,s,tSide,st.chance??100,st.who);if(!happens(st.st==="frz"&&b.domain?.frzMax?Math.min(b.domain.frzMax,c0):c0))continue;}
        if(st.who!=="self"&&(st.chance??100)<100)secou=true;
        const target=st.who==="self"?s:tSide;
        if(!activeState(b,target).fainted)giveStatus(b,target,X.pioraStatus(b,s,move,st.st),events,move.name);
      }
      if(secou)X.roda(b,s,"secAtivou",events,null,{},tSide);
    }

    /* Zero to Hero: quem saiu de pé volta na Hero Form e fica nela até o fim da batalha */
    function viraHeroi(b,s,events){
      const side=b.sides[s],idx=side.active,ms=activeState(b,s),mon=activeMon(b,s),H=RULES.HEROI;if(!ms.heroiVem||ms.heroi||ms.fainted)return;
      ms.heroiVem=false;ms.heroi=true;ms.heroiDado=true;
      const stats={...mon.stats};for(const k in H.delta)stats[k]=Number(stats[k]||0)+H.delta[k];
      const next={...mon,name:H.nome(mon.name),img:H.arte(mon.img),stats,baseName:mon.name};b.teams[s][idx]=next;
      events.push({k:"ability",side:s,mon:mon.name,name:mon.abil.name},{k:"gimmick",kind:"form",heroi:true,side:s,idx,mon:mon.name,to:next.name,de:mon.img||"",img:next.img,types:next.types,ability:next.ability,stats,hp:ms.hp,maxHp:ms.maxHp});
      addStage(b,s,"spe",1,events,{src:mon.abil.name});
    }
    function applySwitch(b,s,idx,events,junto){
      {const m=activeMon(b,s),q=activeState(b,s);if(m.abil?.heroi&&!q.heroi&&!q.fainted&&q.hp>0&&RULES.HEROI.serve(m))q.heroiVem=true;}
      const side=b.sides[s];
      if(!side.needSwitch&&!activeState(b,s).fainted)for(const x of foesOf(b,s))if(upAt(b,x))X.roda(b,x,"inimSai",events,null,{em:s},s);
      const doce=key(abil(b,s).name)==="sweet escape"&&activeState(b,s).hv?.doce||0;
      const bast=activeState(b,s).baton?(key(abil(b,s).name)==="current bloom"?1:0)+(activeState(b,s).batonBio?1:0):0;
      X.sai(b,s,events);
      const fromMs=activeState(b,s);
      const from=activeMon(b,s).name,tired=!fromMs.fainted&&fromMs.hp>0;
      const pass=fromMs.baton?{stages:fromMs.stages.map(x=>({...x})),persist:{...fromMs.persist},sub:fromMs.sub,subMax:fromMs.subMax,crit:fromMs.crit}:null;
      if(fromMs.formOn&&fromMs.formBase){b.teams[s][side.active]=fromMs.formBase;fromMs.formOn=false;fromMs.formBase=null;}
      resetVolatile(fromMs);
      if(b.domain&&b.domain.side===s&&b.domain.idx===side.active)endDomain(b,events,"saiu de campo");
      side.active=idx;side.needSwitch=false;
      events.push({k:"switch",side:s,from,to:activeMon(b,s).name,hp:activeState(b,s).hp});
      {const ns=activeState(b,s);
        if(pass){ns.stages=pass.stages;ns.persist=pass.persist;ns.sub=pass.sub;ns.subMax=pass.subMax;ns.crit=pass.crit;if(ns.sub>0)events.push({k:"info",text:`${activeMon(b,s).name} recebeu o substituto!`,sub:{lado:s,hp:ns.sub,max:ns.subMax||ns.sub,cena:"surge"}});}
        if(side.passSub){ns.sub=ns.subMax=side.passSub;side.passSub=0;events.push({k:"info",text:`${activeMon(b,s).name} recebeu o substituto!`,sub:{lado:s,hp:ns.sub,max:ns.sub,cena:"surge"}});}}
      viraHeroi(b,s,events);
      if(junto)junto.push(s);else onEnter(b,s,events,false);
      if(side.wishOk){const n=side.wishOk;side.wishOk=0;if(!activeState(b,s).fainted){events.push({k:"info",text:"O desejo se realizou!"});heal(b,s,n,events,"Wish");}}
      if(doce&&!activeState(b,s).fainted)events.push({k:"info",side:s,doce,text:`${activeMon(b,s).name} recebeu o presente de ${from}!`});
      if(doce&&!activeState(b,s).fainted)for(const x of ["atk","spa"])addStage(b,s,x,doce,events,{src:"Sweet Escape",rounds:null});
      if(bast&&!activeState(b,s).fainted)heal(b,s,Math.max(1,Math.floor(activeState(b,s).maxHp*bast/16)),events,"Baton Pass");
      // Terra Partida: quem trocou (sem ser por desmaio) paga 1/8 do HP Máximo
      {const D=b.domain;if(D?.switchHurt&&tired&&!domAlly(b,s)&&!activeState(b,s).fainted){events.push({k:"info",text:`O chão se abriu embaixo de ${activeMon(b,s).name}!`});hurt(b,s,Math.max(1,Math.floor(activeState(b,s).maxHp*D.switchHurt)),events,D.name);}}
    }

    function finish(b,events){
      for(const s of ["p1","p2"]){
        // Desafio Sem Fim: sem oponentes de pé o turno termina normalmente e outro time chega (reinforce)
        if(s==="p2"&&b.endless)continue;
        if(!alive(b,s)){b.phase="end";b.winner=opp(s);b.reason="ko";events.push({k:"end",winner:b.winner});return true;}
      }
      return false;
    }

    /* ---------- Fim do turno ---------- */
    function endTurn(b,events){
      b.quem=null;
      const order=posOf(b).sort((x,y)=>effSpeed(b,y)-effSpeed(b,x));
      for(const s of order){
        const ms=activeState(b,s),mon=activeMon(b,s),side=b.sides[s];
        if(ms.fainted)continue;
        // status
        // V7: dano de status acompanha o nível (nível÷5, como o fixo da QD)
        const lv=Math.floor(Number(mon?.level||1)/5);
        const stD=n=>X.tomaStatus(b,s,n);
        if(X.curaVeneno(b,s,events)){}
        else if(ms.status==="brn")hurt(b,s,stD(sum(roll(1,6))+lv),events,"brn");
        else if(ms.status==="dbrn")hurt(b,s,stD(sum(roll(1,10))+lv),events,"dbrn");
        else if(ms.status==="psn")hurt(b,s,stD(sum(roll(1,8))+lv),events,"psn");
        else if(ms.status==="tox"){hurt(b,s,stD(sum(roll(Math.max(1,ms.tox),8))+lv),events,"tox");if(!X.tem(b,s,"toxLento")||b.turn%2===0)ms.tox+=b.domain?.toxDouble?2:1;}
        if(ms.fainted)continue;
        // clima
        if(tempo(b)){
          const t=typesOf(b,s);
          if(itemOf(b,s)?.goggles||X.semClima(b,s,tempo(b).kind)){}
          else if(tempo(b).kind==="sand"&&!t.some(x=>["Rock","Ground","Steel"].includes(x)))hurt(b,s,sum(roll(1)),events,"sand");
          else if(tempo(b).kind==="hail"&&!t.includes("Ice"))hurt(b,s,sum(roll(1)),events,"hail");
        }
        if(!ms.fainted&&b.terrain?.kind==="grassy"&&grounded(b,s)&&ms.hp<ms.maxHp)heal(b,s,Math.max(1,Math.floor(ms.maxHp/16)),events,"Grassy Terrain");
        if(!ms.fainted&&b.domain?.sand&&b.weather?.kind!=="sand"&&!itemOf(b,s)?.goggles&&!typesOf(b,s).some(x=>["Rock","Ground","Steel"].includes(x)))hurt(b,s,sum(roll(1)),events,b.domain.name);
        if(ms.fainted)continue;
        // item segurado no fim da rodada
        const eIt=itemOf(b,s);
        if(eIt){
          if(eIt.endHeal&&(!eIt.endHealType||t_(b,s).includes(eIt.endHealType)))heal(b,s,Math.max(1,Math.floor(ms.maxHp*eIt.endHeal)),events,eIt.name);
          else if(eIt.endHurt){heldSay(b,s,events,"machucou o usuário");hurt(b,s,Math.max(1,Math.floor(ms.maxHp*eIt.endHurt)),events,eIt.name);}
          if(ms.fainted)continue;
          if(eIt.selfStatus&&!ms.status)giveStatus(b,s,eIt.selfStatus,events,eIt.name);
          if(eIt.clearDrops&&ms.stages.some(x=>x.n<0)){ms.stages=ms.stages.filter(x=>x.n>=0);useUpItem(b,s,events,"zerou os estágios reduzidos");}
          itemPinch(b,s,events);
        }
        // maldição, sementes, sono do Yawn
        if(ms.cursed){events.push({k:"info",text:`${mon.name} sofre com a maldição!`});hurt(b,s,Math.max(1,Math.floor(ms.maxHp/4)),events,"Curse");if(ms.fainted)continue;}
        if(ms.seeded){const src=ms.seeded,dmg=Math.max(1,Math.floor(ms.maxHp*part(b,s)/8));hurt(b,s,dmg,events,"Leech Seed",true);if(!activeState(b,src).fainted){if(!X.drenou(b,src,s,dmg,events))heal(b,src,dmg*(b.domain?.drainX||1),events,"Leech Seed");}if(ms.fainted)continue;}
        if(ms.yawn>0){ms.yawn--;if(ms.yawn===0&&!ms.status)giveStatus(b,s,"slp",events,"Yawn");}
        // Campo Real cura os aliados
        if(side.field.royal>0)heal(b,s,Math.max(1,Math.floor(ms.maxHp/16)),events,"Campo Real");
        // ability de fim de turno
        const A=mon.abil;
        A.endTurn.stages.forEach(st=>addStage(b,s,st.stat,st.n,events,{src:A.name,cap:st.cap}));
        if(A.endTurn.healPct)heal(b,s,Math.max(1,Math.floor(ms.maxHp*A.endTurn.healPct/100)),events,A.name);
        lowHpCheck(b,s,events);
        if(!ms.fainted)X.fim(b,s,events);
      }
      X.fimCampo(b,events);
      domainHeal(b,events);
      // Perish Song, Wish e contadores
      for(const s of order){
        const ms=activeState(b,s),side=b.sides[s];
        if(!ms.fainted&&ms.perish>0){ms.perish--;events.push({k:"info",text:`${activeMon(b,s).name}: contagem da Perish Song ${ms.perish}.`});if(ms.perish===0){ms.hp=0;checkFaint(b,s,events);}}
        if(side.wish){side.wish.turns--;if(side.wish.turns<=0){
          // quem usou U-turn, Baton Pass… está de saída: a cura é de quem entra no lugar
          if(!ms.fainted&&ms.eject&&canEject(b,s))side.wishOk=side.wish.amount;
          else if(!ms.fainted){events.push({k:"info",text:"O desejo se realizou!"});heal(b,s,side.wish.amount,events,"Wish");}
          else if(!side.empty)events.push({k:"info",text:"O desejo se realizou, mas não havia ninguém de pé para receber a cura."});
          side.wish=null;}}
        if(ms.tar){ms.tar.dmg=Math.max(0,ms.tar.dmg-1);ms.tar.trap=Math.max(0,ms.tar.trap-1);if(!ms.tar.dmg&&!ms.tar.trap){ms.tar=null;events.push({k:"info",text:`${activeMon(b,s).name} se soltou do piche.`});}}
        if(ms.taunt>0){ms.taunt--;if(!ms.taunt)events.push({k:"info",text:`${activeMon(b,s).name} não está mais provocado.`});}
        if(ms.encore){ms.encore.n--;if(ms.encore.n<=0)ms.encore=null;}
        if(ms.disable){ms.disable.n--;if(ms.disable.n<=0)ms.disable=null;}
        if(b.dbl&&s.length>2&&!b.sides[baseOf(s)].empty)continue;
        // Domínio da Mente: as barreiras só gastam um turno a cada duas rodadas
        side.scrHold=b.domain?.screens2?!side.scrHold:false;
        for(const f of ["reflect","light","veil","tailwind"])if(side.field[f]>0&&!(side.scrHold&&f!=="tailwind")){side.field[f]--;if(!side.field[f])events.push({k:"info",text:`${{reflect:"Reflect",light:"Light Screen",veil:"Aurora Veil",tailwind:"O vento a favor"}[f]} acabou para o time de ${side.name}.`});}
      }
      if(b.trickRoom>0){b.trickRoom--;if(!b.trickRoom)events.push({k:"info",text:"As dimensões voltaram ao normal."});}
      // durações
      for(const s of posOf(b)){
        const side=b.sides[s];
        if(b.dbl&&s.length>2&&!b.sides[baseOf(s)].empty){const ms2=activeState(b,s);if(ms2.swagger>0){ms2.swagger--;if(ms2.swagger===0&&!ms2.fainted)events.push({k:"info",text:`${activeMon(b,s).name} saiu do Swagger Mode.`});}continue;}
        side.team.forEach(ms=>{
          ms.stages=ms.stages.filter(x=>{if(x.rounds==null)return true;x.rounds--;return x.rounds>0;});
          ms.used.lowHpNow=false;ms.hurt={phys:0,spec:0,any:false};ms.flinch=false;
        });
        const ms=activeState(b,s);
        if(ms.swagger>0){ms.swagger--;if(ms.swagger===0&&!ms.fainted)events.push({k:"info",text:`${activeMon(b,s).name} saiu do Swagger Mode.`});}
        if(side.field.royal>0){side.field.royal--;if(side.field.royal===0)events.push({k:"field",side:s,kind:"royal",turns:0,end:true});}
        side.faintedLastTurn=!!side.faintedThisTurn;side.faintedThisTurn=false;
      }
      if(b.terrain){b.terrain.turns--;if(b.terrain.turns<=0){events.push({k:"terrain",kind:b.terrain.kind,turns:0,end:true});b.terrain=null;for(const x of posOf(b))if(b.sides[x].active!=null)paradoxCheck(b,x,events);}}
      if(b.weather&&!b.domain?.holdWeather?.includes(b.weather.kind)){b.weather.turns--;if(b.weather.turns<=0){events.push({k:"weather",kind:b.weather.kind,turns:0,end:true});b.weather=null;for(const x of posOf(b))paradoxCheck(b,x,events);}}
      X.estados(b,events);// o clima ou o Terrain pode ter acabado agora
    }

    /* Golpes que acertam vários alvos na dupla (dano ×0,75 em cada um) */
    const SPREAD_FOES=new Set(["rock slide","heat wave","blizzard","hyper voice","dazzling gleam","icy wind","snarl","muddy water","eruption","water spout","electroweb","struggle bug","breaking swipe","razor leaf","make it rain","glacial lance","astral barrage","origin pulse","precipice blades","diamond storm","air cutter","bubble","acid","powder snow","twister","swift","leer","growl","tail whip","string shot","sweet scent","cotton spore","poison gas","captivate","venom drench","bleakwind storm","wildbox storm","sandsear storm","springtide storm","matcha gotcha","overdrive","burning jealousy","clanging scales","core enforcer","dragon energy","hyperspace fury","thousand arrows","thousand waves","fiery wrath","mortal spin","relic song","disarming voice","icicle crash"].filter(x=>x!=="icicle crash"));
    const SPREAD_ALL=new Set(["earthquake","surf","discharge","explosion","self-destruct","bulldoze","magnitude","lava plume","sludge wave","boomburst","parabolic charge","petal blizzard","searing shot","mind blown","misty explosion","synchronoise","brutal swing","teeter dance","corrosive gas"]);
    for(const S of [SPREAD_FOES,SPREAD_ALL])for(const x of [...S])S.add(x.replace(/'/g,"").replace(/-/g," "));
    /* Domínio dos Trovões: golpes Electric que atingem alguém pegam todos em volta */
    const domSpread=(D,m)=>!!(D?.spreadType&&m&&normT(m.type)===D.type&&(String(m.category||"").toLowerCase()!=="status"||(m.fx?.status||[]).some(x=>x.who==="foe")||(m.fx?.stages||[]).some(x=>x.who==="foe")));
    const emArea=(b,m)=>{const k=key(m?.name);return !!m?.fx?.mech?.area||SPREAD_FOES.has(k)||SPREAD_ALL.has(k)||domSpread(b.domain,m);};
    /* Follow Me e Rage Powder: o golpe de um alvo só vai para quem chamou a atenção */
    function puxado(b,s,mv,ctx){
      {const w=X.atrai(b,s,mv,emArea(b,mv));if(w)return w;}
      const F=ctx.follow?.[opp(baseOf(s))];if(!b.dbl||!F||!upAt(b,F.s)||emArea(b,mv))return null;
      if(F.powder&&(typesOf(b,s).includes("Grass")||abil(b,s).immune.powder||itemOf(b,s)?.goggles))return null;
      if(/^(stalwart|propeller tail)$/.test(key(abil(b,s).name))||key(mv?.name)==="snipe shot")return null;
      if(F.um){if(F.de&&F.de!==s)return null;F.de=s;}
      return F.s;
    }
    function targetsOf(b,s,move){
      if(!b.dbl)return null;
      const k=key(move?.name);
      if(domSpread(b.domain,move))return posOf(b).filter(x=>x!==s&&upAt(b,x));
      const ar=move?.fx?.mech?.area;if(ar)return (ar==="foes"?foesOf(b,s):posOf(b).filter(x=>x!==s)).filter(x=>upAt(b,x));
      if(SPREAD_FOES.has(k))return foesOf(b,s).filter(x=>upAt(b,x));
      if(SPREAD_ALL.has(k))return posOf(b).filter(x=>x!==s&&upAt(b,x));
      return null;
    }
    /* Resolve o turno (ou a troca obrigatória) com as ações pendentes. */
    function resolve(b){
      CB=b;b._tg={};
      const events=[];
      const POS=posOf(b);
      const P={};POS.forEach(x=>{P[x]=b.sides[x].pending;});
      const clearPending=()=>{for(const x of lugares(b))if(b.sides[x])b.sides[x].pending=null;};
      for(const s of POS)if(P[s]?.kind==="forfeit"){
        b.phase="end";b.winner=opp(s);b.reason="forfeit";events.push({k:"forfeit",side:baseOf(s)},{k:"end",winner:b.winner});
        clearPending();b.events=events;return events;
      }
      if(b.phase==="switch"&&b.meio){
        // U-turn, Emergency Exit…: quem saiu no meio da rodada é trocado agora, e a rodada continua de onde parou
        const {ctx,order}=b.meio,vem=POS.filter(s=>b.sides[s].needSwitch&&P[s]?.kind==="switch"),junto=vem.length>1?[]:null;
        b.meio=null;b.phase="choose";clearPending();X.liga(ctx);
        for(const s of vem){b.sides[s].needSwitch=false;for(const z of ["protected","endure","z","selfKO"])ctx[z]?.delete?.(s);if(ctx.evade)delete ctx.evade[s];ctx.acted.add(s);applySwitch(b,s,P[s].idx,events,junto);}
        if(junto)for(const s of junto.sort((x,y)=>effSpeed(b,y)-effSpeed(b,x)))if(!activeState(b,s).fainted)onEnter(b,s,events,false);
        // quem entrou não age nesta rodada, nem usa a ação de quem saiu
        return segue(b,ctx,order.filter(o=>!vem.includes(o.s)),events,clearPending);
      }
      if(b.phase==="switch"){
        // dois entrando ao mesmo tempo: primeiro todos em campo, depois as Abilities, na ordem de Speed (Hospitality acha o aliado)
        const vem=POS.filter(s=>b.sides[s].needSwitch&&P[s]?.kind==="switch"),junto=vem.length>1?[]:null;
        for(const s of vem)applySwitch(b,s,P[s].idx,events,junto);
        if(junto)for(const s of junto.sort((x,y)=>effSpeed(b,y)-effSpeed(b,x)))if(!activeState(b,s).fainted)onEnter(b,s,events,false);
        clearPending();
        if(!finish(b,events))settle(b,events,false);
        floorClear(b);b.events=events;return events;
      }
      for(const s of POS)if(activeState(b,s).defiant&&!activeState(b,s).fainted)defiant(b,s,events);
      const ties={};POS.forEach(x=>{ties[x]=rand();});
      // ações forçadas: recarga, segundo turno de Fly/Dig/Solar Beam e Encore
      for(const s of POS){
        const ms=activeState(b,s),a=P[s];if(!a||ms.fainted)continue;
        if(ms.webbed){ms.webbed=false;if(b.domain?.entryStun&&!domAlly(b,s)){ms.recharge=false;P[s]={kind:"webbed"};events.push({k:"cant",side:s,mon:activeMon(b,s).name,reason:"web"});continue;}}
        if(ms.recharge)P[s]={kind:"recharge"};
        else if(ms.charge)P[s]={kind:"move",idx:ms.charge.idx,react:false,target:a.target||""};
        else if(a.kind==="move"&&ms.furia&&activeMon(b,s).moves[ms.furia.idx])P[s]={kind:"move",idx:ms.furia.idx,react:false,target:a.target||""};
        else if(a.kind==="move"&&ms.encore&&activeMon(b,s).moves[ms.encore.idx])P[s]={...a,idx:ms.encore.idx};
      }
      for(const s of POS)if(P[s]?.kind==="recharge"){activeState(b,s).recharge=false;events.push({k:"cant",side:s,mon:activeMon(b,s).name,reason:"recharge"});}
      const ctx={protected:new Set(),acted:new Set(),evade:{},z:new Set(),P,selfKO:new Set(),endure:new Set()};X.liga(ctx);X.comeco(b,events,ctx);
      // Pursuit pega quem está trocando antes de sair
      for(const t of POS)if(P[t]?.kind==="switch"&&!activeState(b,t).fainted)for(const s of foesOf(b,t)){const a=P[s];if(a?.kind==="move"&&!a.z&&key(activeMon(b,s).moves[a.idx]?.name)==="pursuit"&&upAt(b,s)&&upAt(b,t)&&(!b.dbl||!a.target||a.target===t)){ctx.fuga=t;b._tg[s]=t;useMove(b,s,a.idx,events,ctx);delete b._tg[s];ctx.fuga=null;ctx.acted.add(s);P[s]={kind:"feito"};}}
      if(finish(b,events)){clearPending();b.quem=null;X.liga(null);b.events=events;return events;}
      for(const s of POS)if(P[s]?.kind==="switch"&&!activeState(b,s).fainted)applySwitch(b,s,P[s].idx,events);
      for(const s of POS)if(P[s]?.kind==="item")useItem(b,s,P[s],events);
      // gimmicks antes dos golpes (mais rápido primeiro)
      for(const s of [...POS].sort((x,y)=>effSpeed(b,y)-effSpeed(b,x)||ties[y]-ties[x])){
        const a=P[s];if(a?.kind!=="move"||!(a.gimmick||a.z)||activeState(b,s).fainted)continue;
        const g=gimmickOptions(b,s);
        if(a.gimmick==="mega"&&g.mega.length)megaEvolve(b,s,a.form,events);
        else if(a.gimmick==="tera"&&g.tera)terastallize(b,s,events);
        if((a.gimmick==="z"||a.z)&&g.z)ctx.z.add(s);
      }
      // evasão declarada (Ativa gasta a ação; Reativa vem junto do golpe)
      for(const s of POS){
        const a=P[s];activeState(b,s).evadedThisTurn=false;
        if(a?.kind==="evade")declareEvade(b,s,"active",events,ctx);
        else if(a?.kind==="move"&&a.react)declareEvade(b,s,"react",events,ctx);
      }
      for(const s of POS){const ms=activeState(b,s);if(!ms.evadedThisTurn)ms.evadeStreak=0;}
      const order=POS.filter(s=>P[s]?.kind==="move"&&!activeState(b,s).fainted).map(s=>{
        const mon=activeMon(b,s),mv=mon.moves[P[s].idx]||{};
        const ms=activeState(b,s);
        const qc=itemOf(b,s)?.quick;const quick=(qc&&d(10000)<=qc*100)||ms.nextFirst;
        if(ms.nextFirst){ms.nextFirst=false;events.push({k:"info",text:`${mon.name} agiu primeiro pela Custap Berry.`});}
        else if(quick)heldSay(b,s,events,"agiu primeiro");
        const slow=!quick&&itemOf(b,s)?.slow;
        const ap=(mon.abil?.prio||[]).filter(x=>condOk(x.cond,b,s,s,mv,normT(mv.type)||"Normal",String(mv.category||"").toLowerCase()==="physical")).reduce((m,x)=>Math.max(m,x.n),0);
        const gg=key(mv.name)==="grassy glide"&&b.terrain?.kind==="grassy"&&grounded(b,s)?1:0;
        const px=movePriority(mv)+ap+gg+X.prio(b,s,mv);(ctx.prio=ctx.prio||{})[s]=px;
        return {s,prio:px+(quick?.5:slow||X.tem(b,s,"ultimo")?-.5:0),spe:effSpeed(b,s),tie:ties[s]};
      }).sort((x,y)=>y.prio-x.prio||(b.trickRoom>0?x.spe-y.spe:y.spe-x.spe)||y.tie-x.tie);
      b.pausas=0;return segue(b,ctx,order,events,clearPending);
    }
    /* alguém precisa sair de campo já: guarda o resto da rodada e espera a escolha */
    function pausa(b,ctx,order,events,clearPending){
      if(b.phase==="end"||!["p1","p2"].every(s=>alive(b,s)||s==="p2"&&b.endless))return false;
      const sai=posOf(b).filter(s=>!b.sides[s].empty&&activeState(b,s).eject&&!activeState(b,s).fainted);if(!sai.length)return false;
      let n=0;for(const s of sai){activeState(b,s).eject=false;const al=b.dbl&&allyOf(b,s);
        // na dupla, dois do mesmo time saindo com um só no banco: sai o primeiro
        if(!canEject(b,s)||al&&b.sides[al]?.needSwitch&&benchOf(b,s).length<2){b.sides[s].needSwitch=false;continue;}b.sides[s].needSwitch=true;n++;}
      if(!n)return false;
      clearPending();b.quem=null;b.meio={ctx,order};b.pausas=(b.pausas||0)+1;b.phase="switch";X.liga(null);b.events=events;return true;
    }
    /* as ações da rodada, uma por vez, e o fim dela */
    function segue(b,ctx,order,events,clearPending){
      const P=ctx.P;ctx.fila=order;// After You e Quash mudam esta mesma lista no meio do caminho
      for(let i=0;i<order.length;i++){
        if(b.phase==="end")break;
        if(pausa(b,ctx,order.slice(i),events,clearPending))return events;
        const o=order[i];
        if(activeState(b,o.s).fainted||activeState(b,o.s).eject||ctx.forced?.has(o.s))continue;
        const a=P[o.s];
        if(a.target)b._tg[o.s]=a.target;else delete b._tg[o.s];
        const mv=activeMon(b,o.s).moves[a.idx];
        const tg=targetsOf(b,o.s,mv),px=puxado(b,o.s,mv,ctx);if(px)b._tg[o.s]=px;
        const strike=()=>{if(tg&&tg.length>1)tg.forEach((t,i)=>{if(b.phase==="end"||activeState(b,o.s).fainted&&i>0)return;b._tg[o.s]=t;useMove(b,o.s,a.idx,events,ctx,{spread:true,follow:i>0});});else useMove(b,o.s,a.idx,events,ctx);};
        const at=events.length;strike();
        const marks=()=>{if(b.domain?.missCrit&&!domAlly(b,o.s)&&events.slice(at).some(e=>e.k==="move"&&e.side===o.s&&e.miss))activeState(b,o.s).eclipse=true;};marks();
        // Twin Strike: o primeiro golpe depois de entrar (ou de Mega Evoluir) sai de novo na hora
        {const ms=activeState(b,o.s);if(ms.twinReady&&abil(b,o.s).twin&&!ms.fainted&&!ms.charge&&events.slice(at).some(e=>e.k==="move"&&e.side===o.s)){
          ms.twinReady=false;const fx=mv?.fx||{},st=String(mv?.category||"").toLowerCase()==="status",up=(tg&&tg.length?tg:[other(o.s)]).some(t=>upAt(b,t));
          if(!ctx.z.has(o.s)&&!fx.protect&&!ctx.selfKO.has(o.s)&&(st||up)){events.push({k:"ability",side:o.s,mon:activeMon(b,o.s).name,name:abil(b,o.s).name});strike();marks();}}}
        delete b._tg[o.s];
        if(ctx.selfKO.has(o.s)){const ms=activeState(b,o.s);if(!ms.fainted){ms.hp=0;checkFaint(b,o.s,events);}ctx.selfKO.delete(o.s);}
        ctx.acted.add(o.s);
        if(finish(b,events))break;
      }
      if(pausa(b,ctx,[],events,clearPending))return events;
      clearPending();b.quem=null;
      if(b.phase!=="end"&&!finish(b,events)){
        endTurn(b,events);
        if(!finish(b,events)){settle(b,events,true);b.turn+=1;}
      }
      X.liga(null);floorClear(b);b.events=events;
      return events;
    }
    /* Depois do turno: quem desmaiou ou foi ejetado precisa de substituto.
       Na dupla, uma posição sem ninguém no banco fica vazia. */
    function settle(b,events,ejects){
      let needs=false;
      for(const s of posOf(b)){
        const ms=activeState(b,s),side=b.sides[s];
        if(ms.fainted){
          if(b.dbl&&!benchOf(b,s).length){side.empty=true;side.needSwitch=false;continue;}
          side.needSwitch=true;needs=true;
        }else if(ejects&&ms.eject){ms.eject=false;if(canEject(b,s)){side.needSwitch=true;needs=true;events.push({k:"info",text:`${activeMon(b,s).name} vai sair de campo: escolha quem entra.`});}}
        else side.needSwitch=false;
      }
      // na dupla, se as duas posições precisam do mesmo último Pokémon, só uma recebe
      if(b.dbl)for(const k of ["p1","p2"]){
        const A=b.sides[k],Bs=b.sides[k+"b"];
        if(A.needSwitch&&Bs.needSwitch&&!A.empty&&!Bs.empty){
          const free=A.team.map((t,i)=>i).filter(i=>!A.team[i].fainted&&i!==A.active&&i!==Bs.active);
          if(free.length<2){Bs.needSwitch=false;Bs.empty=true;}
        }
      }
      b.phase=needs&&posOf(b).some(x=>b.sides[x].needSwitch)?"switch":"choose";
    }

    /* ---------- Desafio Sem Fim: uma batalha só, com um time novo a cada andar ---------- */
    function floorClear(b){if(b.endless&&b.phase!=="end"&&!alive(b,"p2")&&alive(b,"p1"))b.phase="clear";}
    /* Chega o próximo oponente. Turno, clima, terreno, perigos, barreiras, estágios,
       status, Tera e Mega ficam como estavam; só o time do lado 2 é novo. */
    function reinforce(b,{team,name}){
      if(b.phase!=="clear"||!team?.length)return null;
      const events=[],sd=b.sides.p2;
      if(b.domain&&baseSide(b.domain.side)==="p2")endDomain(b,events,"saiu de campo");
      b.teams.p2=team.map(prepMon);
      Object.assign(sd,{name:name||sd.name,team:team.map(monState),active:0,needSwitch:false,pending:null,empty:false,gim:{mega:null,tera:null,z:false},healWish:false,passSub:0,wish:null,wishOk:0});
      if(b.revivalUsed)delete b.revivalUsed.p2;
      for(const t of b.sides.p1.team)t.curas=null; // andar novo: os golpes de cura voltam a ter todos os usos
      if(b.dbl){b.teams.p2b=b.teams.p2;Object.assign(b.sides.p2b,{active:1,needSwitch:false,pending:null,empty:team.length<2,wish:null,wishOk:0,healWish:false,passSub:0});
        // alguém voltou à luta entre os andares: a posição vazia pode ser ocupada de novo
        for(const x of ["p1","p1b"])if(b.sides[x].empty&&benchOf(b,x).length)b.sides[x].empty=false;}
      b.phase="switch";
      events.push({k:"reinforce",side:"p2",name:sd.name,mons:team,mon:team[0].name,level:team[0].level,team:sd.team.map(t=>({hp:t.hp,maxHp:t.maxHp,fainted:false,status:null}))});
      for(const s of posOf(b).filter(x=>baseOf(x)==="p2").sort((x,y)=>effSpeed(b,y)-effSpeed(b,x)))onEnter(b,s,events,false);
      if(!finish(b,events))settle(b,events,false);
      floorClear(b);b.events=events;return events;
    }
    /* Prêmio entre andares: cura, reviver (idx) ou treino, direto na batalha */
    function aid(b,kind,{pct=35,idx=-1,max=3}={}){
      if(b.phase!=="clear")return null;
      const sd=b.sides.p1,T=sd.team;let text="";
      if(kind==="heal"){T.forEach(t=>{if(!t.fainted)t.hp=Math.min(t.maxHp,t.hp+Math.ceil(t.maxHp*pct/100));});text=`Todos os que estão de pé recuperaram ${pct}% do HP.`;}
      else if(kind==="revive"){const i=T[idx]?.fainted?idx:T.findIndex(t=>t.fainted),t=T[i];if(!t)return null;
        resetVolatile(t);Object.assign(t,{fainted:false,status:null,slp:0,tox:0,hp:Math.max(1,Math.ceil(t.maxHp/2))});text=`${b.teams.p1[i].name} voltou com metade do HP!`;}
      else if(kind==="train"){if((b.trained||0)>=max)return null;b.trained=(b.trained||0)+1;
        T.forEach(t=>{for(const k of ["atk","spa"])t.persist[k]=(t.persist[k]||0)+1;});text="O time treinou: +1 estágio de Attack e Sp.Atk para todos.";}
      else return null;
      return b.events=[{k:"aid",side:"p1",kind,text,team:T.map(t=>({hp:t.hp,maxHp:t.maxHp,fainted:t.fainted,status:t.status||null}))}];
    }

    /* Raid e ajuda de amigos: dano que vem de fora da batalha, entre um turno e outro.
       Sem `kill`, o alvo fica com pelo menos 1 de HP. */
    function allied(b,amount,src,kill=true){
      if(!["choose","switch"].includes(b.phase))return null;const ms=activeState(b,"p2");if(ms.fainted)return null;
      const n=Math.min(Math.max(0,Math.round(amount)),kill?ms.hp:ms.hp-1);if(n<1)return null;
      const events=[];hurt(b,"p2",n,events,src,true);finish(b,events);return b.events=events;
    }
    /* o chefe da raid fica furioso na metade da Vida */
    function rage(b){if(b.phase!=="choose"||activeState(b,"p2").fainted)return null;const events=[{k:"info",text:`${activeMon(b,"p2").name} ficou furioso!`}];for(const k of ["atk","spa"])addStage(b,"p2",k,1,events,{src:"Fúria"});return b.events=events;}

    /* Um erro no meio do turno não pode prender a luta: descarta as ações e volta para a escolha. */
    function recover(b){
      const events=[{k:"info",text:"O turno se perdeu na poeira. Escolha de novo."}];
      b.meio=null;for(const x of lugares(b))if(b.sides[x])b.sides[x].pending=null;
      if(b.phase!=="end"&&!finish(b,events))settle(b,events,false);
      floorClear(b);return b.events=events;
    }

    /* Saída de um jogador: vitória por W.O. para o outro. */
    function walkover(b,leftSide){
      if(b.phase==="end")return [];
      b.phase="end";b.winner=opp(leftSide);b.reason="left";
      return b.events=[{k:"left",side:leftSide},{k:"end",winner:b.winner}];
    }

    /* Resumo do lado para a tela (estágios do ativo, status, campo) */
    function view(b,s){
      const side=b.sides[s],ms=activeState(b,s);
      const stg={};STAT_KEYS.forEach(k=>{const v=stageTotal(ms,k);if(v)stg[k]=v;});
      return {stg,heroi:!!ms.heroiDado,cnf:ms.cnf>0,crit:ms.crit||0,swagger:ms.swagger>0,field:{...side.field},hazards:{...side.hazards},gim:{...side.gim},items:side.items,evadeStreak:ms.evadeStreak||0,lock:itemOf(b,s)?.choiceLock||X.tem(b,s,"trava")?ms.lock:null,itemGone:!!ms.itemGone,
        semi:ms.semi||null,curas:(activeMon(b,s).moves||[]).map(m=>curaResta(b,s,m)),aegis:abil(b,s).aegis?(ms.aegis||[]).reduce((x,y)=>x+y,0):0,trapped:trapped(b,s),tar:ms.tar?{...ms.tar}:null,eclipse:!!(ms.eclipse&&b.domain?.missCrit),efs:X.selos(b,s),...(s==="p1"?{campo:X.doCampo(b)}:{}),forced:ms.webbed&&b.domain?.entryStun&&!domAlly(b,s)?"web":ms.recharge?"recharge":ms.charge?ms.charge.name:ms.furia?activeMon(b,s).moves[ms.furia.idx]?.name||null:null,forcedIdx:ms.charge?ms.charge.idx:ms.furia?ms.furia.idx:null,sub:ms.sub||0,subMax:ms.subMax||0,perish:ms.perish>0?ms.perish:0,
        cursed:!!ms.cursed,seeded:!!ms.seeded,taunt:ms.taunt||0,encore:ms.encore?ms.encore.idx:null,disable:ms.disable?ms.disable.idx:null,yawn:ms.yawn||0,trick:b.trickRoom||0,domain:b.domain?{kind:b.domain.kind,side:b.domain.side,owner:b.domain.owner,name:b.domain.name}:null,revivalUsed:!!b.revivalUsed?.[String(s).replace(/b$/,"")]};
    }

    /* dano de um golpe sem passar pelo resto do turno (Future Sight, tombo do Jump Kick) */
    function dano(b,s,move){const h={},o={crit:false,critKind:"",power:Number(move.power)||60,hits:1};return Math.max(1,b.damage==="matrix"?matrixDamage(b,s,move,h,o):damage(b,s,move,h,o));}
    X=EFX.monta({RULES,rules,rand,d,roll,sum,chance,normT,key,posOf,foesOf,allyOf,upAt,other,baseOf,opp,activeState,activeMon,typesOf,abil,itemOf,useUpItem,addStage,stageTotal,effStat,heal,hurt,giveStatus,canStatus,grounded,isSound,isPunch,checkFaint,benchOf,typeMult1,typeMult,setWeather,setTerrain,useMove,dano,part,soltavel,grudado,marcaHz,poePerigo,tiraPerigos,invokeDomain,endDomain,abEntrou,canEject,boss,marca,emArea,movePriority,applySwitch,forceOut});
    const W=f=>(b,...a)=>{CB=b;return f(b,...a);};
    return {newBattle,reinforce:W(reinforce),aid:W(aid),allied:W(allied),rage:W(rage),submit:W(submit),resolve:W(resolve),recover:W(recover),walkover:W(walkover),canAct:W(canAct),movePriority,activeMon,activeState,view:W(view),stageTotal,effStat:W(effStat),previa:W((b,s,t,m)=>X.previa(b,s,t||other(s),m)),gimmickOptions:W(gimmickOptions),zMoveOk,zPower,zDice,
      posOf,foesOf,allyOf,benchOf:W(benchOf),targetsOf:W(targetsOf),baseOf,
      spreadKind:(name,m,D)=>{const k=key(name);if(D?.kind==="electric"&&domSpread({spreadType:true,type:"Electric"},m))return "all";if(m?.fx?.mech?.area)return m.fx.mech.area;return SPREAD_FOES.has(k)?"foes":SPREAD_ALL.has(k)?"all":null;}};
  }

  const api={create,movePriority};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.hhArenaEngine=api;
})(typeof window!=="undefined"?window:globalThis);
