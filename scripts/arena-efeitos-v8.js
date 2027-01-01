/* ============================================================
   V8 — Efeitos de golpes e Abilities na Arena
   O motor (arena-engine-v7.js) chama este arquivo em pontos fixos do turno: ao
   anunciar o golpe, calcular Power e dados, acertar, errar, aplicar status, entrar,
   sair e no fim da rodada. Aqui ficam as tabelas dos golpes; as das Abilities estão
   em arena-habilidades-v8.js.

   h = quem age: {b, s (posição), t (alvo), a / d (estados), A / T (Pokémon), ev, ctx} e ajudantes.
   c = o que está acontecendo: {k (golpe), move, tipo, fis, mult, p (Power)…}.
   Estado que se guarda precisa ser JSON puro: a batalha viaja pela rede.
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  /* espécies da mesa, que a PokéAPI não tem */
  const PESO_MESA={enormash:386.8,snowittle:14.5};
  const PESO=node?require("./arena-pesos-v8.js"):root.hhPesos||{};

  function monta(E){
    const {RULES,rand,d,roll,sum,chance,normT,key,posOf,foesOf,allyOf,upAt,other,baseOf,opp,activeState:S,activeMon:Mo,typesOf,abil,itemOf,useUpItem,addStage,stageTotal,effStat,heal,hurt,giveStatus,canStatus,grounded,isSound,checkFaint,benchOf,typeMult1}=E;
    const HAB=(node?require("./arena-habilidades-v8.js"):root.hhHabilidades).monta(E,()=>api);
    const TIPOS=["Normal","Fire","Water","Grass","Electric","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
    const POS=["atk","def","spa","spd","spe"];
    const LAB={atk:"Attack",def:"Defense",spa:"Sp. Atk",spd:"Sp. Def",spe:"Speed",acc:"Accuracy",eva:"Evasion"};
    const LE=node?require("./arena-leitor-v8.js"):root.hhLeitor,feitas=new WeakMap();
    const dyn=(L,golpe)=>{let r=feitas.get(L);if(!r){r=LE?LE.compila(L,E,()=>api,golpe):{};feitas.set(L,r);}return r;};
    /* regra da Ability: a escrita à mão ou a que o leitor montou do texto */
    const habAb=(b,x)=>{const a=abil(b,x);return HAB[key(a.name)]||(a.leitor?.length?dyn(a.leitor):undefined);};
    /* gatilhos das formas (Pokédex GM): rodam junto com a Ability, mesmo que ela mude ou seja anulada */
    const juntas=new WeakMap(),VAZIA={};
    const formasDe=F=>{let r=juntas.get(F);if(!r){const L=LE?.gatilhosDeForma?.(F)||[];r={H:L.length?LE.compila(L,E,()=>api):null,m:new WeakMap()};juntas.set(F,r);}return r;};
    const hab=(b,x)=>{const a=habAb(b,x),F=Mo(b,x).formas;if(!F?.length)return a;const r=formasDe(F);if(!r.H)return a;let u=r.m.get(a||VAZIA);
      if(!u){u={...a};for(const g in r.H){const f=r.H[g],o=a?.[g];if(typeof f==="function")u[g]=(h,c)=>{const v=o?.(h,c);if(!(g==="entra"&&h.b.formando))f(h,c||{});return v;};}r.m.set(a||VAZIA,u);}return u;};
    /* o mesmo para golpes criados pelo GM */
    const doGolpe=(m,g,h,c)=>{const L=m?.fx?.leitor;if(!L?.length||m.zBase)return undefined;const f=dyn(L,{st:String(m.category||"").toLowerCase()==="status"})[g];if(!f)return undefined;h.src=h.nome=m.name;return f(h,{...c,doGolpe:true});};
    let CTX=null;
    const sorteia=a=>a[Math.floor(rand()*a.length)];
    /* efeitos do lado (Safeguard, Mist…) e do campo inteiro (Gravity, Magic Room…), em rodadas */
    const lado=(b,s)=>{const q=b.sides[baseOf(s)];return q.lado=q.lado||{};};
    const campo=b=>b.campo=b.campo||{};
    const LADO_FIM={salva:"O Safeguard acabou para o time de",nevoa:"A Mist se desfez no lado de",sorte:"O Lucky Chant acabou para o time de",arco:"O arco-íris sumiu do lado de",fogo:"O mar de fogo apagou no lado de",pantano:"O pântano secou no lado de",calma:"A Calm Current se desfez no lado de",decreto:"O Royal Decree perdeu a força para o time de",magico:"O encanto do Magical Terrain acabou para o time de"};
    const CAMPO_FIM={gravity:"A gravidade voltou ao normal.",mud:"O Mud Sport acabou.",water:"O Water Sport acabou.",magic:"O Magic Room acabou: os itens voltam a funcionar.",wonder:"O Wonder Room acabou.",tranca:"",silencio:"Climas e Terrains podem voltar a aparecer."};

    /* troca temporária (tipo, Ability, atributos, golpes): volta ao normal quando sai de campo */
    function muda(b,x,p,ev){
      const q=S(b,x),sd=b.sides[x],m=Mo(b,x);q.tmp=q.tmp||{};q.tmpMega=q.tmpMega??!!m.mega;
      for(const k in p)if(!(k in q.tmp))q.tmp[k]=m[k]??null;
      b.teams[x][sd.active]={...m,...p};
      if(ev){const v={...p};delete v.abil;ev.push({k:"muda",side:x,idx:sd.active,patch:v});}
    }
    function desfaz(b,x){const q=S(b,x),m=Mo(b,x);if(!q.tmp)return;if(!!m.mega===!!q.tmpMega)b.teams[x][b.sides[x].active]={...m,...q.tmp};else if(q.tmp.moves)b.teams[x][b.sides[x].active]={...m,moves:q.tmp.moves};q.tmp=null;q.tmpMega=null;}
    const FIXA=/^(zero to hero|stance change|multitype|rks system|schooling|disguise|comatose|power construct|shields down|battle bond|ice face|gulp missile|zen mode|as one.*|tera shift|tera shell|teraform zero|embody aspect.*|commander|hunger switch|poison puppeteer|wonder guard|neutralizing gas|forecast|imposter|illusion|protosynthesis|quark drive|unsealed soul)$/;
    /* Domínio não pode ser copiado nem trocado, mas pode ser anulado */
    const presaAb=m=>/ability shield/i.test(m.item?.name||"")||FIXA.test(key(m.ability||m.abil?.name||"")),fixaAb=m=>presaAb(m)||!!m.abil?.domain;
    const SEM_AB="Ability anulada",semAb=m=>m.ability===SEM_AB;
    /* Gastro Acid, Core Enforcer e golpes do GM: anula a Ability (por n turnos ou até sair de campo) e desfaz o Domínio dela */
    function tiraAb(b,x,ev,n){
      const q=S(b,x),m=Mo(b,x);if(q.fainted||!m.ability||semAb(m)||presaAb(m))return false;
      const antes={ability:m.ability,abilityText:m.abilityText,abil:m.abil},D=b.domain;daAb(b,x,SEM_AB,"",ev);q.abOff=n?{n,antes}:null;
      ev.push({k:"info",text:`A Ability de ${m.name} foi anulada${n?` por ${n} turno${n>1?"s":""}`:""}!`});
      if(antes.abil?.domain&&D&&D.side===x&&D.idx===b.sides[x].active)E.endDomain(b,ev,"perdeu a Ability");
      return true;
    }
    function daAb(b,x,nome,txt,ev){muda(b,x,{ability:nome,abilityText:txt||"",abil:RULES.parseAbility(nome,txt||"")},ev);}
    /* Formas alternativas: soma a diferença dos Base Stats e troca tipo e arte */
    const ART="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/";
    function forma(b,x,F,ev){
      const m=Mo(b,x),q=S(b,x);if((q.forma||"")===F.id||m.mega||b.formando>2)return false;
      const base=q.formaBase||(q.formaBase={stats:{...m.stats},types:m.types,origTypes:m.origTypes,name:m.name,img:m.img||"",maxHp:q.maxHp,ability:m.ability,abilityText:m.abilityText,abil:m.abil});
      const st={...base.stats};if(F.st)for(const k in F.st)st[k]=Number(st[k]||0)+F.st[k];
      const p={stats:st,types:F.tipos||base.types,origTypes:F.tipos||base.origTypes,name:F.id?(F.nome||base.name):base.name,img:F.arte||(F.img?ART+F.img+".png":base.img)};
      if(F.st?.hp){const nm=base.maxHp+F.st.hp;if(nm>q.maxHp)q.hp+=nm-q.maxHp;q.maxHp=nm;}else if(!F.id&&q.maxHp!==base.maxHp){q.maxHp=base.maxHp;q.hp=Math.min(q.hp,q.maxHp);}
      if(m.tera)p.types=m.types;// Terastalizado continua do Tera Type
      const ab=novaAb(b,x,F);if(ab)Object.assign(p,ab);
      b.teams[x][b.sides[x].active]={...m,...p};q.forma=F.id;
      ev.push({k:"gimmick",kind:F.id?"form":"unform",side:x,idx:b.sides[x].active,mon:m.name,to:p.name,img:p.img,types:p.types,ability:p.ability||m.ability,stats:st,hp:q.hp,maxHp:q.maxHp});if(F.id)roda(b,x,"mudouForma",ev,null,{});
      if(ab){const D=b.domain;if(m.abil?.domain&&D&&D.side===x&&D.idx===b.sides[x].active)E.endDomain(b,ev,"mudou de forma");
        if(F.id){b.formando=(b.formando||0)+1;try{E.abEntrou(b,x,ev);}finally{b.formando--;}}else if(ab.abil.domain)E.invokeDomain(b,x,ab.abil.domain,ev);}
      return true;
    }
    /* a Ability da forma. Se um golpe anulou ou trocou a dele, essa mudança fica */
    function novaAb(b,x,F){
      const m=Mo(b,x),q=S(b,x),o=q.formaBase;if("ability" in (q.tmp||{})){if(!F.id&&q.formaAb){Object.assign(q.tmp,{ability:o.ability,abilityText:o.abilityText,abil:o.abil});if(q.abOff)q.abOff.antes={ability:o.ability,abilityText:o.abilityText,abil:o.abil};q.formaAb=false;}return null;}
      if(F.id&&F.ability){if(key(F.ability)===key(m.ability||""))return null;q.formaAb=true;return {ability:F.ability,abilityText:F.abilityText||"",abil:RULES.parseAbility(F.ability,F.abilityText||"")};}
      if(q.formaAb){q.formaAb=false;return {ability:o.ability,abilityText:o.abilityText,abil:o.abil};}
      return null;
    }
    const formaGm=i=>"gm"+i;
    /* forma do Pokédex GM pelo número dela na lista do Pokémon */
    function formaDoGm(b,x,i,ev){const F=Mo(b,x).formas?.[i];return !!F&&forma(b,x,{id:formaGm(i),nome:F.name||"",tipos:F.types?.length?F.types:null,arte:F.img||"",st:F.st||null,ability:F.ability||"",abilityText:F.abilityText||""},ev);}
    const formaFica=(b,x)=>{const i=/^gm(\d+)$/.exec(S(b,x).forma||"")?.[1];return i!=null&&!!LE?.lerForma?.(Mo(b,x).formas?.[i]?.regras).fica;};
    const peso=(b,x)=>{const m=Mo(b,x),q=S(b,x),n=String(m.species||"").toLowerCase()||key(m.name).replace(/ /g,"-");let w=Number(m.kg)||PESO_MESA[key(m.name)]||PESO[n]||PESO[key(m.name).replace(/ /g,"-")]||PESO[n+"-normal"]||60;if(q.nevePeso)w*=1+.25*q.nevePeso;const ab=key(abil(b,x).name);if(ab==="heavy metal")w*=2;if(ab==="light metal")w/=2;if(itemOf(b,x)&&/float stone/i.test(itemOf(b,x).name))w/=2;return Math.max(.1,w-(q.leve||0));};
    const baga=it=>!!it&&(/berry|berries|baga/i.test(it.name||"")||/-berry$/.test(it.apiName||""));

    function H(b,s,ev,ctx,t){
      t=t||other(s);const h={b,s,t,ev,ctx:ctx||CTX||{},a:S(b,s),d:S(b,t),A:Mo(b,s),T:Mo(b,t)};
      h.info=x=>{ev.push({k:"info",text:x});return true;};
      h.say=x=>{ev.push({k:"ability",side:s,mon:Mo(b,s).name,name:abil(b,s).name,...(x?{text:x}:{})});return true;};
      h.st=(x,stat,n,o={})=>addStage(b,x,stat,n,ev,{src:o.src||h.src||abil(b,s).name,fromFoe:baseOf(x)!==baseOf(s),...(o.r!==undefined?{rounds:o.r}:{}),...(o.cap?{cap:o.cap}:{})});
      h.eu=(stat,n,o)=>h.st(s,stat,n,o);h.ele=(stat,n,o)=>S(b,t).fainted?0:h.st(t,stat,n,o);
      h.cura=(f,x=s,src)=>heal(b,x,Math.max(1,Math.floor(S(b,x).maxHp*f)),ev,src||h.src||abil(b,s).name);
      h.fere=(f,x=t,src)=>{if(!S(b,x).fainted)hurt(b,x,Math.max(1,Math.floor(S(b,x).maxHp*f)),ev,src||h.src||abil(b,s).name);};
      h.cond=(x,st,p=100,src)=>!S(b,x).fainted&&chance(p)&&giveStatus(b,x,st,ev,src||h.src||abil(b,s).name);
      h.limpa=(x=s)=>{const q=S(b,x);if(!q.status&&!(q.cnf>0))return false;if(q.status){const st=q.status;ev.push({k:"statusEnd",side:x,mon:Mo(b,x).name,st});q.status=null;q.slp=0;q.tox=0;roda(b,x,"curouStatus",ev,ctx,{st});}if(q.cnf>0){q.cnf=0;ev.push({k:"statusEnd",side:x,mon:Mo(b,x).name,st:"cnf"});}return true;};
      /* "1 vez por turno": vale para todos os acertos do mesmo golpe */
      h.turno=n=>{const q=S(b,s);q.ht=q.ht||{};const u=q.ht[n];if(u&&u.t===b.turn&&u.g!==b.golpe)return false;if(!u||u.t!==b.turn)q.ht[n]={t:b.turn,g:b.golpe||0};return true;};
      h.umaTurno=n=>{const q=S(b,s);q.hu=q.hu||{};if(q.hu[n]===b.turn)return false;q.hu[n]=b.turn;return true;};
      h.uma=n=>{const q=S(b,s);q.hb=q.hb||{};if(q.hb[n])return false;q.hb[n]=1;return true;};
      h.v=(h.a.hv=h.a.hv||{});h.clima=(...w)=>!api.semTempo(b)&&w.includes(b.weather?.kind);h.foes=()=>foesOf(b,s).filter(x=>upAt(b,x));h.ali=()=>{const x=allyOf(b,s);return x&&upAt(b,x)?x:null;};
      h.agiu=x=>!!h.ctx.acted?.has(x);
      h.fail=w=>{const m=h.mv;if(m){m.fail=true;m.why=w;}return true;};
      return h;
    }

    /* ---------- Power ---------- */
    const uso=(h,n)=>{const q=h.a;q.usos=q.usos||{};return q.usos[n]||0;};
    const enterrado=h=>key(abil(h.b,h.s).name)==="subterranean instinct"&&h.a.hv?.terra>=h.b.turn;
    /* Caustic Avalanche: as cinco faixas de peso do alvo → Power e chance de Badly Poison */
    const faixa=h=>({40:25,60:35,80:45,100:55,120:65})[razaoPeso(h)];
    const POW={
      "caustic avalanche":h=>razaoPeso(h),
      "tectonic ruin":(h,c)=>enterrado(h)?90:c.p,
      hex:(h,c)=>h.d.status||comatoso(h.b,h.t)?c.p*2:c.p,"infernal parade":(h,c)=>h.d.status?c.p*2:c.p,
      venoshock:(h,c)=>/psn|tox/.test(h.d.status||"")?c.p*2:c.p,"barb barrage":(h,c)=>/psn|tox/.test(h.d.status||"")?c.p*2:c.p,
      facade:(h,c)=>/psn|tox|brn|par/.test(h.a.status||"")?c.p*2:c.p,"smelling salts":(h,c)=>h.d.status==="par"?c.p*2:c.p,"wake-up slap":(h,c)=>h.d.status==="slp"||comatoso(h.b,h.t)?c.p*2:c.p,
      payback:(h,c)=>h.ctx.acted?.has(h.t)?c.p*2:c.p,assurance:(h,c)=>h.d.hurt.any?c.p*2:c.p,avalanche:(h,c)=>h.a.hurt.any?c.p*2:c.p,revenge:(h,c)=>h.a.hurt.any?c.p*2:c.p,
      "bolt beak":(h,c)=>h.ctx.acted?.has(h.t)?c.p:c.p*2,"fishious rend":(h,c)=>h.ctx.acted?.has(h.t)?c.p:c.p*2,
      "stomping tantrum":(h,c)=>h.a.antesFalha?c.p*2:c.p,"temper flare":(h,c)=>h.a.antesFalha?c.p*2:c.p,"lash out":(h,c)=>h.a.caiu===h.b.turn?c.p*2:c.p,
      retaliate:(h,c)=>h.b.sides[baseOf(h.s)].faintedLastTurn?c.p*2:c.p,"last respects":(h,c)=>c.p+50*h.b.sides[h.s].team.filter(x=>x.fainted).length,"rage fist":(h,c)=>Math.min(350,c.p+50*(h.a.levou||0)),
      "echoed voice":(h,c)=>{const e=h.b.eco;return Math.min(200,c.p*(e&&e.t===h.b.turn-1?e.n+1:e&&e.t===h.b.turn?e.n:1));},
      "fury cutter":(h,c)=>Math.min(160,c.p*2**Math.max(0,h.a.metro.n-1)),rollout:(h,c)=>c.p*2**Math.min(4,(h.a.metro.n-1)%5),"ice ball":(h,c)=>c.p*2**Math.min(4,(h.a.metro.n-1)%5),
      round:(h,c)=>h.b.usados?.t===h.b.turn&&h.b.usados.l.filter(x=>x==="round").length>1?c.p*2:c.p,
      "fusion bolt":(h,c)=>h.b.usados?.t===h.b.turn&&h.b.usados.l.includes("fusion flare")?c.p*2:c.p,"fusion flare":(h,c)=>h.b.usados?.t===h.b.turn&&h.b.usados.l.includes("fusion bolt")?c.p*2:c.p,
      "electro ball":h=>{const r=effStat(h.b,h.s,"spe")/Math.max(1,effStat(h.b,h.t,"spe"));return r>=4?150:r>=3?120:r>=2?80:r>=1?60:40;},
      "gyro ball":h=>Math.max(1,Math.min(150,Math.floor(25*effStat(h.b,h.t,"spe")/Math.max(1,effStat(h.b,h.s,"spe")))+1)),
      "grass knot":h=>porPeso(peso(h.b,h.t)),"low kick":h=>porPeso(peso(h.b,h.t)),"heavy slam":h=>razaoPeso(h),"heat crash":h=>razaoPeso(h),
      "crush grip":h=>1+Math.floor(120*h.d.hp/h.d.maxHp),"wring out":h=>1+Math.floor(120*h.d.hp/h.d.maxHp),"hard press":h=>Math.max(1,Math.floor(100*h.d.hp/h.d.maxHp)),
      punishment:h=>Math.min(200,60+20*[...POS,"acc","eva"].reduce((n,k)=>n+Math.max(0,stageTotal(h.d,k)),0)),
      "trump card":h=>[40,50,60,80,200][Math.min(4,uso(h,"trump card")-1)]||40,return:h=>Math.max(1,Math.min(102,Math.round(Number(h.A.bond||0)/2.5))),frustration:h=>Math.max(1,Math.min(102,Math.round((255-Math.min(255,Number(h.A.bond||0)))/2.5))),
      "spit up":h=>100*(h.a.estoque||0),magnitude:h=>{const r=d(100),[n,p]=r<=5?[4,10]:r<=15?[5,30]:r<=35?[6,50]:r<=65?[7,70]:r<=85?[8,90]:r<=95?[9,110]:[10,150];h.info(`Magnitude ${n}!`);return p;},
      "fickle beam":(h,c)=>chance(30)?(h.info("Todas as cabeças atacaram juntas: Power dobrado!"),c.p*2):c.p,
      psyblade:(h,c)=>h.b.terrain?.kind==="electric"?c.p*1.5:c.p,"hydro steam":(h,c)=>h.clima("sun")?c.p*1.5:c.p,
      "collision course":(h,c)=>c.mult()>=2?c.p*4/3:c.p,"electro drift":(h,c)=>c.mult()>=2?c.p*4/3:c.p,
      pluck:(h,c)=>baga(itemOf(h.b,h.t))?c.p*2:c.p,"bug bite":(h,c)=>baga(itemOf(h.b,h.t))?c.p*2:c.p,
      "beat up":h=>Math.max(5,Math.floor(Number(h.A.stats?.atk||80)/10)+5),
      fling:h=>{const n=key(itemOf(h.b,h.s)?.name||"");return /iron ball/.test(n)?130:/plate|deep sea tooth|hard stone|room service/.test(n)?90:/weight|power |macho brace|assault vest|heavy.duty|rocky helmet|weakness policy/.test(n)?80:/fang|poison barb/.test(n)?70:/orb|electirizer|magmarizer|light ball|razor/.test(n)?60:/berry|band|scarf|specs|leftovers|herb|sash/.test(n)?10:30;},
      "natural gift":(h,c)=>c.p>1?c.p:80,"hidden power":(h,c)=>c.p>1?c.p:60,pursuit:(h,c)=>h.ctx.fuga===h.t?c.p*2:c.p,
      "fire pledge":(h,c)=>juramento(h,c),"water pledge":(h,c)=>juramento(h,c),"grass pledge":(h,c)=>juramento(h,c),
      present:h=>[40,80,120][h.presente||0]
    };
    const comatoso=(b,x)=>key(abil(b,x).name)==="comatose";
    const porPeso=w=>w<10?20:w<25?40:w<50?60:w<100?80:w<200?100:120;
    const razaoPeso=h=>{const r=peso(h.b,h.s)/peso(h.b,h.t);return r>=5?120:r>=4?100:r>=3?80:r>=2?60:40;};
    function juramento(h,c){const u=h.b.usados,al=allyOf(h.b,h.s);if(!al||u?.t!==h.b.turn)return c.p;const o=u.l.find(x=>/pledge/.test(x)&&x!==c.k);if(!o)return c.p;
      const p=[o,c.k].sort().join("+"),L=lado(h.b,p==="fire pledge+water pledge"?h.s:h.t);if(p==="fire pledge+water pledge"){L.arco=4;h.info("Um arco-íris apareceu: os efeitos secundários do time ficam 2× mais prováveis!");}else if(p==="fire pledge+grass pledge"){L.fogo=4;h.info("Um mar de fogo cercou o lado inimigo!");}else{L.pantano=4;h.info("Um pântano se formou: Speed do lado inimigo pela metade!");}return 150;}

    /* ---------- Quando o golpe não funciona ---------- */
    const FALHA={
      "aqua shuriken final form":h=>key(abil(h.b,h.s).name)!=="perfect forme"&&"só a Mega Greninja consegue formar essa shuriken",
      belch:h=>!h.a.comeuBaga&&"só depois de comer uma Berry","last resort":h=>{const o=h.A.moves.filter(m=>key(m.name)!=="last resort");return (!o.length||o.some(m=>!uso(h,key(m.name))))&&"só depois de usar todos os outros golpes";},
      poltergeist:h=>!itemOf(h.b,h.t)&&"o alvo não tem item","shell trap":h=>!h.a.hurt.phys&&"só explode se levar um golpe físico antes",synchronoise:h=>!typesOf(h.b,h.t).some(t=>typesOf(h.b,h.s).includes(t))&&"o alvo não tem um tipo em comum",
      "burn up":h=>!typesOf(h.b,h.s).includes("Fire")&&"só funciona se o usuário for Fire","double shock":h=>!typesOf(h.b,h.s).includes("Electric")&&"só funciona se o usuário for Electric",
      "gigaton hammer":h=>h.a.ultK==="gigaton hammer"&&"não pode ser usado em dois turnos seguidos","blood moon":h=>h.a.ultK==="blood moon"&&"não pode ser usado em dois turnos seguidos",
      "steel roller":h=>!h.b.terrain&&"não há Terrain em campo","dream eater":h=>h.d.status!=="slp"&&!comatoso(h.b,h.t)&&"o alvo não está dormindo","spit up":h=>!h.a.estoque&&"não há energia acumulada",
      fling:h=>!itemOf(h.b,h.s)&&"não está segurando nada","natural gift":h=>!baga(itemOf(h.b,h.s))&&"precisa de uma Berry","fake out":h=>h.a.enteredTurn!==h.b.turn&&"só funciona no primeiro turno em campo","first impression":h=>h.a.enteredTurn!==h.b.turn&&"só funciona no primeiro turno em campo"
    };

    /* ---------- Tipo do golpe ---------- */
    const daCoisa=(h,t)=>itemOf(h.b,h.s)?.typeQD?.types?.[0]||t;
    const TIPO={
      judgment:(h,t)=>daCoisa(h,t),"multi-attack":(h,t)=>daCoisa(h,t),"techno blast":(h,t)=>daCoisa(h,t),"natural gift":(h,t)=>itemOf(h.b,h.s)?.resist?.type||t,
      "revelation dance":(h,t)=>typesOf(h.b,h.s)[0]||t,"tera blast":(h,t)=>h.A.tera||t,"ivy cudgel":(h,t)=>(h.A.origTypes||[]).find(x=>x!=="Grass")||t,"raging bull":(h,t)=>(h.A.origTypes||[]).find(x=>x==="Water"||x==="Fire")||(h.A.origTypes||[]).find(x=>x==="Fighting")||t
    };
    /* usa o maior entre Attack e Sp. Atk */
    const MAIOR=new Set(["photon geyser","tera blast","tera starstorm","shell side arm"]);
    /* ataca com outro atributo ou acerta outra defesa */
    const OUTRO={"body press":{de:"def"},"foul play":{de:"alvo"},psyshock:{em:"def"},psystrike:{em:"def"},"secret sword":{em:"def"},"chip away":{limpo:1},"darkest lariat":{limpo:1},"sacred sword":{limpo:1},"nihil light":{limpo:1}};
    const CRITICO=new Set(["frost breath","storm throw","surging strikes","wicked blow","flower trick","zippy zap"]);
    const PERFURA=new Set(["moongeist beam","sunsteel strike","photon geyser","light that burns the sky","searing sunraze smash","menacing moonraze maelstrom"]);
    const FURIA={outrage:1,thrash:1,"petal dance":1,"raging fury":1,uproar:2,rollout:3,"ice ball":3};
    const PRENDE={bind:"foi apertado",wrap:"foi enrolado","fire spin":"ficou preso num redemoinho de fogo",whirlpool:"ficou preso num redemoinho",clamp:"foi preso pela concha","sand tomb":"ficou preso na areia","magma storm":"ficou preso no magma",infestation:"foi infestado","snap trap":"caiu numa armadilha","thunder cage":"ficou preso numa jaula elétrica"};
    const SEGURA=new Set(["anchor shot","spirit shackle","thousand waves","jaw lock"]);
    const prende=(h,x,extra)=>{const q=S(h.b,x);if(q.fainted||q.preso||typesOf(h.b,x).includes("Ghost"))return false;q.preso={por:h.s,idx:h.b.sides[h.s].active,...(extra||{})};h.info(`${Mo(h.b,x).name} não pode mais sair de campo!`);return true;};

    /* ---------- Depois de acertar ---------- */
    const comeBaga=(h,it,x=h.s)=>{const q=S(h.b,x);q.comeuBaga=true;const p=it.pinch;if(p?.stage)h.st(x,p.stage.stat==="random"?sorteia(POS):p.stage.stat,p.stage.n,{src:it.name});else if(it.cure)h.limpa(x);else if(p?.crit)q.crit=(q.crit||0)+p.crit;else if(p?.nextAcc)q.nextAcc=p.nextAcc;else if(p?.nextFirst)q.nextFirst=true;else if(p?.healFlat)h.cura((p.healFlat+.01)/Math.max(1,q.maxHp),x,it.name);else if(p?.healFrac||/^(enigma|sitrus)/i.test(it.name||""))h.cura(p?.healFrac||1/4,x,it.name);else if(/^kee/i.test(it.name||""))h.st(x,"def",1,{src:it.name});else if(/^maranga/i.test(it.name||""))h.st(x,"spd",1,{src:it.name});};
    const bloqueia=(h,n,por)=>{const li=h.d.lastIdx;if(li<0||h.d.disable||!h.T.moves[li])return false;h.d.disable={idx:li,n};h.info(`${h.T.moves[li].name} de ${h.T.name} ficou bloqueado${por?` (${por})`:""}!`);return true;};
    const HIT={
      "clear smog":h=>{if(h.d.stages.length){h.d.stages=[];marcaEst(h,h.t);h.info(`Os estágios de ${h.T.name} voltaram a zero!`);}},"core enforcer":h=>{if(h.ctx.acted?.has(h.t))tiraAb(h.b,h.t,h.ev);},
      "throat chop":h=>{h.d.semSom=3;h.info(`${h.T.name} não consegue usar golpes de som por 2 turnos!`);},incinerate:h=>{const it=itemOf(h.b,h.t);if(baga(it))useUpItem(h.b,h.t,h.ev,"virou cinzas");},
      pluck:h=>{const it=itemOf(h.b,h.t);if(baga(it)){useUpItem(h.b,h.t,h.ev,`foi comido por ${h.A.name}`);comeBaga(h,it);}},"bug bite":h=>HIT.pluck(h),
      "burn up":h=>semTipo(h,"Fire"),"double shock":h=>semTipo(h,"Electric"),"smelling salts":h=>{if(h.d.status==="par")h.limpa(h.t);},"wake-up slap":h=>{if(h.d.status==="slp")h.limpa(h.t);},"sparkling aria":h=>{if(h.d.status==="brn")h.limpa(h.t);},
      "psychic noise":h=>{h.d.semCura=3;h.info(`${h.T.name} não pode recuperar HP por 2 turnos!`);},"salt cure":h=>{if(!h.d.salgado){h.d.salgado=true;h.info(`${h.T.name} foi coberto de sal!`);}},"syrup bomb":h=>{h.d.xarope=3;h.info(`${h.T.name} ficou coberto de calda!`);},
      "ice spinner":h=>semTerreno(h),"steel roller":h=>semTerreno(h),"plasma fists":h=>{campo(h.b).ion=h.b.turn;},rage:h=>{h.a.raiva=true;},"glaive rush":h=>{h.a.exposto=true;},
      "order up":h=>h.eu(sorteia(["atk","def","spe"]),1),"eerie spell":h=>bloqueia(h,2,"Eerie Spell"),"genesis supernova":h=>E.setTerrain(h.b,"psychic",5,h.ev,"Genesis Supernova",h.s),
      "pay day":h=>h.info("Moedas se espalharam pelo chão!"),struggle:h=>h.fere(1/4,h.s,"Struggle"),"flame burst":h=>{const x=allyOf(h.b,h.t);if(x&&upAt(h.b,x))h.fere(1/16,x,"Flame Burst");},
      "relic song":h=>{if(/meloetta/i.test(`${h.A.species} ${h.A.name}`))forma(h.b,h.s,h.a.forma==="pirouette"?{id:""}:{id:"pirouette",nome:"Meloetta Pirouette",img:10018,tipos:["Normal","Fighting"],st:{atk:51,def:13,spa:-51,spd:-51,spe:38}},h.ev);},
      "tri attack":h=>h.cond(h.t,sorteia(["brn","frz","par"]),20),"dire claw":h=>h.cond(h.t,sorteia(["psn","par","slp"]),50),"secret power":h=>{const k=h.b.terrain?.kind;if(chance(30)){if(k==="electric")h.cond(h.t,"par");else if(k==="grassy")h.cond(h.t,"slp");else if(k==="misty")h.ele("spa",-1);else if(k==="psychic")h.ele("spe",-1);else h.cond(h.t,"par");}},
      "sappy seed":h=>{if(!h.d.seeded&&!typesOf(h.b,h.t).includes("Grass")&&!abil(h.b,h.t).immune.seed){h.d.seeded=h.s;h.info(`${h.T.name} foi semeado!`);}},"glitzy glow":h=>{const F=h.b.sides[h.s].field;if(!(F.light>0)){F.light=5;h.info("Light Screen protege o time!");}},"baddy bad":h=>{const F=h.b.sides[h.s].field;if(!(F.reflect>0)){F.reflect=5;h.info("Reflect protege o time!");}},
      "sparkly swirl":h=>curaTime(h),"freezy frost":h=>{for(const x of posOf(h.b))S(h.b,x).stages=[];h.info("Todos os estágios foram zerados.");},
      fling:h=>{const it=itemOf(h.b,h.s);if(!it)return;useUpItem(h.b,h.s,h.ev,"foi arremessado");const n=key(it.name);if(/flame orb/.test(n))h.cond(h.t,"brn");else if(/toxic orb/.test(n))h.cond(h.t,"tox");else if(/light ball/.test(n))h.cond(h.t,"par");else if(/poison barb/.test(n))h.cond(h.t,"psn");else if(/kings rock|king's rock|razor fang/.test(n)&&!h.ctx.acted?.has(h.t))h.d.flinch=true;else if(baga(it))comeBaga(h,it,h.t);},
      "natural gift":h=>useUpItem(h.b,h.s,h.ev,"foi usado no golpe"),"spit up":h=>gastaEstoque(h),uproar:h=>{for(const x of posOf(h.b))if(S(h.b,x).status==="slp"){S(h.b,x).status=null;h.ev.push({k:"statusEnd",side:x,mon:Mo(h.b,x).name,st:"slp"});}},
      "spectral thief":()=>{}, "meteor assault":()=>{},
      /* time do Sunny */
      "aqua shuriken final form":(h,c)=>{if(!c.ko&&!h.agiu(h.t)&&!abil(h.b,h.t).immune.flinch&&chance(20))h.d.flinch=true;if(!h.a.fainted)h.eu("spd",-1);},
      /* time da Sylvana */
      "royal decree":h=>{const D=h.b.domain;if(D?.kind!=="grass"||baseOf(D.side)!==baseOf(h.s))return;h.info(`${h.A.name} deu uma ordem à selva!`);for(const x of [h.s,h.ali()])if(x)h.cura(1/16,x,"Royal Decree");const B=h.b.sides[h.s];B.team.forEach((q,i)=>{if(!q.fainted&&!posOf(h.b).some(x=>baseOf(x)===baseOf(h.s)&&h.b.sides[x].active===i)&&q.hp<q.maxHp)q.hp=Math.min(q.maxHp,q.hp+Math.max(1,Math.floor(q.maxHp/16)));});for(const x of h.foes())h.st(x,"spe",-1);lado(h.b,h.s).decreto=2;},
      "tectonic ruin":h=>{let n=0;if(h.b.weather){n++;h.ev.push({k:"weather",kind:h.b.weather.kind,turns:0,end:true});h.b.weather=null;}if(h.b.terrain){n++;semTerreno(h);}if(n)h.info("As camadas da terra engoliram o campo!");for(const x of posOf(h.b))if(upAt(h.b,x))h.st(x,"spe",-1,{r:2});},
      "high noon burst":(h,c)=>{if(!c.ko&&!h.agiu(h.t)&&!abil(h.b,h.t).immune.flinch&&chance(Math.round(100*(1-.9**Math.max(1,c.hit?.hitNo||1)))))h.d.flinch=true;}
    };
    const semTipo=(h,t)=>{const ts=typesOf(h.b,h.s).filter(x=>x!==t);muda(h.b,h.s,{types:ts,origTypes:(h.A.origTypes||[]).filter(x=>x!==t)},h.ev);h.info(`${h.A.name} perdeu o tipo ${t}!`);};
    const semTerreno=h=>{if(h.b.terrain){h.ev.push({k:"terrain",kind:h.b.terrain.kind,turns:0,end:true});h.b.terrain=null;}};
    const curaTime=h=>{const T=h.b.sides[h.s].team;let n=0;T.forEach((m,i)=>{if(m.status&&!m.fainted){n++;const x=[baseOf(h.s),baseOf(h.s)+"b"].find(p=>h.b.sides[p]&&h.b.sides[p].active===i);if(x)h.ev.push({k:"statusEnd",side:x,mon:Mo(h.b,x).name,st:m.status});m.status=null;m.slp=0;m.tox=0;}});return n;};
    const gastaEstoque=h=>{const n=h.a.estoque||0;h.a.estoque=0;if(n){h.eu("def",-n);h.eu("spd",-n);}};

    /* ---------- Golpes de status ---------- */
    const nada=t=>h=>h.info(t||"Mas nada aconteceu!");
    const nomeAb=(b,x)=>abil(b,x).name;
    const trocaEst=(h,ks,t)=>{const f=q=>q.stages.filter(x=>ks.includes(x.stat)),a=f(h.a),e=f(h.d);h.a.stages=[...h.a.stages.filter(x=>!ks.includes(x.stat)),...e.map(x=>({...x}))];h.d.stages=[...h.d.stages.filter(x=>!ks.includes(x.stat)),...a.map(x=>({...x}))];marcaEst(h,h.s);marcaEst(h,h.t);return h.info(t);};
    /* avisa a tela de como ficaram os estágios */
    const marcaEst=(h,x)=>{const q=S(h.b,x),g={};for(const k of [...POS,"acc","eva"]){const n=stageTotal(q,k);if(n)g[k]=n;}h.ev.push({k:"stgs",side:x,stg:g});};
    const media=(h,ks,t)=>{const p={},q={};for(const k of ks){const m=Math.floor((Number(h.A.stats[k]||0)+Number(h.T.stats[k]||0))/2);p[k]=q[k]=m;}muda(h.b,h.s,{stats:{...h.A.stats,...p}},h.ev);muda(h.b,h.t,{stats:{...h.T.stats,...q}},h.ev);return h.info(t);};
    const usaOutro=(h,mv,t)=>{h.info(t);h.a.emprestado={...mv,fx:mv.fx||RULES.parseMove(mv)};E.useMove(h.b,h.s,-2,h.ev,h.ctx,{emprestado:true});h.a.emprestado=null;return true;};
    const NAO_COPIA=/^(metronome|mimic|mirror move|copycat|assist|sketch|sleep talk|me first|struggle|transform|nature power|protect|detect|endure|counter|mirror coat|focus punch|follow me|rage powder|snatch|magic coat|destiny bond|helping hand|instruct|celebrate|hold hands|revival blessing|trick|switcheroo|thief|covet|bestow|chatter|belch|beak blast|shell trap)$/;
    const ultimo=h=>{const m=h.T.moves[h.d.lastIdx];return m&&!NAO_COPIA.test(key(m.name))?m:null;};
    const tipoDe=(h,x,ts,t)=>{if(Mo(h.b,x).tera)return h.fail("não funciona em quem está Terastallized");muda(h.b,x,{types:ts,origTypes:ts},h.ev);return h.info(t);};
    /* tira barreiras, perigos e prisões; w: foe, eu ou todos. É o que o leitor do GM chama em "Remove Reflect e Safeguard do alvo" */
    const DES_N={reflect:"Reflect",light:"Light Screen",veil:"Aurora Veil",tailwind:"Tailwind",salva:"Safeguard",nevoa:"Mist",sorte:"Lucky Chant",rocks:"Stealth Rock",spikes:"Spikes",tspikes:"Toxic Spikes",web:"Sticky Web",trick:"Trick Room",sub:"Substitute",seed:"Leech Seed",prende:"Prisão",taunt:"Taunt",encore:"Encore",disable:"Disable"};
    const desliga=(h,c,w)=>{
      const b=h.b,me=baseOf(h.s),fo=me==="p1"?"p2":"p1",L=w==="todos"?["p1","p2"]:w==="eu"?[me]:[fo],foi=new Set();
      for(const x of L){const F=b.sides[x].field,Q=lado(b,x);for(const k of c){if(/^(reflect|light|veil|tailwind)$/.test(k)&&F[k]>0){F[k]=0;foi.add(k);}if(/^(salva|nevoa|sorte)$/.test(k)&&Q[k]>0){Q[k]=0;foi.add(k);}if(/^(rocks|t?spikes|web)$/.test(k)&&E.tiraPerigos(b,x,[k]))foi.add(k);}}
      if(c.includes("trick")&&b.trickRoom>0){b.trickRoom=0;foi.add("trick");}
      let quebra=null;for(const x of w==="foe"?[h.t]:[...new Set([h.s,h.ali(),...h.foes()])].filter(x=>x&&L.includes(baseOf(x))&&(w!=="eu"||x===h.s))){const q=S(b,x);if(q.fainted)continue;
        if(c.includes("sub")&&q.sub>0){quebra={lado:x,hp:0,max:q.subMax||1,dano:0,cena:"quebra"};q.sub=0;foi.add("sub");}if(c.includes("seed")&&q.seeded){q.seeded=null;foi.add("seed");}if(c.includes("prende")&&(q.aperto||q.preso)){q.aperto=null;q.preso=null;foi.add("prende");}
        for(const k of ["taunt","encore","disable"])if(c.includes(k)&&q[k]){q[k]=k==="taunt"?0:null;foi.add(k);}}
      if(foi.size){h.info(`${[...foi].map(k=>DES_N[k]).join(", ").replace(/, ([^,]+)$/," e $1")}: acabou!`);const e=h.ev[h.ev.length-1];if(quebra)e.sub=quebra;E.marcaHz(b,h.ev);}
      return foi.size;};
    const daLado=(h,x,k,n,t,ja)=>{const L=lado(h.b,x);if(L[k]>0)return h.fail(ja||"já está ativo");L[k]=n;return h.info(t);};
    const daCampo=(h,k,n,t,liga)=>{const C=campo(h.b);if(C[k]>0){if(!liga)return h.fail("já está ativo");C[k]=0;return h.info(CAMPO_FIM[k]);}C[k]=n;return h.info(t);};
    const RESISTE=t=>TIPOS.filter(x=>E.rules.typeMultiplier(t,[x])<1);
    const METR=[["Flamethrower","Fire","Special",90],["Ice Beam","Ice","Special",90],["Thunderbolt","Electric","Special",90],["Surf","Water","Special",90],["Energy Ball","Grass","Special",90],["Psychic","Psychic","Special",90],["Shadow Ball","Ghost","Special",80],["Dark Pulse","Dark","Special",80],["Moonblast","Fairy","Special",95],["Dragon Pulse","Dragon","Special",85],["Flash Cannon","Steel","Special",80],["Sludge Bomb","Poison","Special",90],["Bug Buzz","Bug","Special",90],["Air Slash","Flying","Special",75],["Earthquake","Ground","Physical",100],["Rock Slide","Rock","Physical",75],["Close Combat","Fighting","Physical",120],["Body Slam","Normal","Physical",85],["Explosion","Normal","Physical",250],["Hyper Beam","Normal","Special",150],["Swords Dance","Normal","Status",0],["Recover","Normal","Status",0],["Toxic","Poison","Status",0],["Spore","Grass","Status",0],["Splash","Normal","Status",0],["Dragon Dance","Dragon","Status",0]];
    const golpe=([name,type,category,power],desc="")=>({name,type,category,power,accuracy:null,alwaysHits:true,desc,fx:RULES.parseMove({name,type,category,power,description:desc})});
    const alvoAli=h=>h.ali()||h.s;
    const ST={
      splash:nada(),celebrate:nada("Parabéns!"),"hold hands":nada("Eles deram as mãos!"),"happy hour":nada("Uma chuva de moedas caiu no campo!"),
      safeguard:h=>daLado(h,h.s,"salva",5,`Um véu protege o time de ${h.A.name} de status por 5 turnos!`),mist:h=>daLado(h,h.s,"nevoa",5,`Uma névoa protege os atributos do time de ${h.A.name} por 5 turnos!`),"lucky chant":h=>daLado(h,h.s,"sorte",5,`O time de ${h.A.name} não leva crítico por 5 turnos!`),
      gravity:h=>{if(campo(h.b).gravity>0)return h.fail("já está ativo");for(const x of posOf(h.b)){const q=S(h.b,x);if(q.semi==="fly"){q.semi=null;q.charge=null;}q.ima=0;}return daCampo(h,"gravity",5,"A gravidade aumentou: ninguém voa por 5 turnos e ficou mais fácil acertar!");},
      "mud sport":h=>daCampo(h,"mud",5,"Golpes Electric causam menos dano por 5 turnos!"),"water sport":h=>daCampo(h,"water",5,"Golpes Fire causam menos dano por 5 turnos!"),
      "magic room":h=>daCampo(h,"magic",5,"Os itens segurados não funcionam por 5 turnos!",true),"wonder room":h=>daCampo(h,"wonder",5,"Defense e Sp. Def de todos trocaram de lugar por 5 turnos!",true),
      "fairy lock":h=>{campo(h.b).tranca=2;return h.info("Ninguém pode sair de campo no próximo turno!");},"ion deluge":h=>{campo(h.b).ion=h.b.turn;return h.info("Golpes Normal viram Electric neste turno!");},
      acupressure:h=>{const ks=[...POS,"acc","eva"].filter(k=>stageTotal(h.a,k)<6);return ks.length?(h.eu(sorteia(ks),2),true):h.fail("não pode subir mais");},
      "after you":h=>fila(h,0),quash:h=>fila(h,1),instruct:h=>{const x=h.ali()||h.t,m=Mo(h.b,x).moves[S(h.b,x).lastIdx];if(!m||NAO_COPIA.test(key(m.name))||x===h.s)return h.fail("não há golpe para repetir");h.info(`${Mo(h.b,x).name} repetiu ${m.name} a pedido de ${h.A.name}!`);E.useMove(h.b,x,S(h.b,x).lastIdx,h.ev,h.ctx,{});return true;},
      "ally switch":h=>{const x=h.ali();if(!x)return h.fail("não há parceiro para trocar");trocaLugar(h,x);return true;},
      "aqua ring":h=>{if(h.a.anel)return h.fail("já está ativo");h.a.anel=true;return h.info(`${h.A.name} se cercou de um véu de água!`);},ingrain:h=>{if(h.a.raiz)return h.fail("já está enraizado");h.a.raiz=true;return h.info(`${h.A.name} criou raízes!`);},
      aromatherapy:h=>{curaTime(h);return h.info("Um aroma curou os status do time inteiro!");},"heal bell":h=>{curaTime(h);return h.info("Um sino curou os status do time inteiro!");},refresh:h=>/brn|par|psn|tox|dbrn/.test(h.a.status||"")?h.limpa(h.s):h.fail("não tem o que curar"),
      "mat block":h=>{if(h.a.enteredTurn!==h.b.turn)return h.fail("só funciona no primeiro turno em campo");const g=h.ctx.guard=h.ctx.guard||{};(g[baseOf(h.s)]=g[baseOf(h.s)]||{}).mat=true;return h.info(`${h.A.name} levantou o tatame e protegeu o time dos golpes de dano!`);},
      /* golpes criados para a mesa */
      "aerial tag":h=>{const f=benchOf(h.b,h.s);if(!f.length||!E.canEject(h.b,h.s))return h.fail("não tem quem entrar");h.info(`${h.A.name} tocou a mão do parceiro!`);h.ctx.trocou=h.s;E.applySwitch(h.b,h.s,f[0],h.ev);const n=Mo(h.b,h.s),m=n.moves[0];if(m&&!S(h.b,h.s).fainted&&!(m.fx?.mech?.ohko)&&key(m.name)!=="aerial tag"){S(h.b,h.s).emprestado={...m};E.useMove(h.b,h.s,-2,h.ev,h.ctx,{emprestado:true});S(h.b,h.s).emprestado=null;}return true;},
      "steadfast guard":h=>{if(h.a.hp*2<=h.a.maxHp)return h.fail("precisa estar acima de metade do HP");const n=h.a.firmeza?.n||0;if(n>=3)return h.fail("a guarda já está no máximo");h.a.firmeza={n:n+1,t:h.b.turn};return h.info(`${h.A.name} firmou a guarda: −${5*(n+1)} de dano por golpe!`);},
      "tectonic shell":h=>{h.a.casca=2;return h.info(`${h.A.name} se fechou numa crosta de rocha!`);},
      "calm current":h=>{lado(h.b,h.s).calma=2;return h.info(`Uma corrente calma protege o time de ${h.A.name} de golpes críticos!`);},
      "magical terrain":h=>{if(!E.setTerrain(h.b,"misty",5,h.ev,"Magical Terrain",h.s))return true;lado(h.b,h.s).magico=5;return h.info(`Golpes Fairy do time de ${h.A.name} causam +1 dado enquanto o campo durar!`);},
      biorelay:h=>{h.cura(1/16);h.eu("atk",1);h.eu("spd",1);h.eu("spe",h.b.terrain?.kind==="electric"?2:1);h.a.biorelay=h.b.turn+1;return h.info(`${h.A.name} guardou energia para passar adiante!`);},
      "mossy barrier":h=>{h.a.musgo=3;h.eu("def",1);h.eu("spd",1);h.info(`${h.A.name} se cobriu de musgo!`);const x=h.ali();if(x){(h.ctx.follow=h.ctx.follow||{})[baseOf(h.s)]={s:h.s,um:1};h.info(`${h.A.name} vai entrar na frente do próximo golpe contra ${Mo(h.b,x).name}!`);}return true;},
      "mind partition":h=>{if(h.a.ultK==="mind partition")return h.fail("precisa de um turno de recarga");(h.ctx.divide=h.ctx.divide||{})[h.s]=true;return h.info(`${h.A.name} ergueu uma parede mental: o dano será dividido!`);},
      "chilly reception":h=>{E.setWeather(h.b,"snow",5,h.ev,"Chilly Reception",h.s);if(E.canEject(h.b,h.s)){h.a.eject=true;h.info(`${h.A.name} vai trocar de lugar!`);}return true;},
      "take heart":h=>{h.limpa(h.s);h.eu("spa",1);h.eu("spd",1);return true;},"jungle healing":h=>{for(const x of [h.s,h.ali()])if(x){h.cura(1/4,x);h.limpa(x);}return true;},"lunar blessing":h=>{for(const x of [h.s,h.ali()])if(x){h.cura(1/4,x);h.limpa(x);}return true;},
      purify:h=>{if(!h.d.status)return h.fail("o alvo não tem status");h.limpa(h.t);h.cura(1/2,h.s);return true;},"floral healing":h=>{const x=alvoAli(h);h.cura(h.b.terrain?.kind==="grassy"?2/3:1/2,x);return true;},"heal pulse":h=>{h.cura(key(nomeAb(h.b,h.s))==="mega launcher"?3/4:1/2,alvoAli(h));return true;},
      attract:h=>{if(h.d.amor)return h.fail("o alvo já está apaixonado");if(h.A.gender&&h.A.gender===h.T.gender)return h.fail("não funciona no mesmo gênero");if(/^(oblivious|aroma veil)$/.test(key(nomeAb(h.b,h.t))))return h.fail(`${nomeAb(h.b,h.t)} protegeu o alvo`);h.d.amor=h.s;h.info(`${h.T.name} se apaixonou por ${h.A.name}!`);if(/destiny knot/i.test(itemOf(h.b,h.t)?.name||"")&&!h.a.amor){h.a.amor=h.t;h.info(`O Destiny Knot de ${h.T.name} fez ${h.A.name} se apaixonar também!`);}return true;},
      block:h=>prende(h,h.t)||h.fail("não funcionou"),"mean look":h=>prende(h,h.t)||h.fail("não funcionou"),"spider web":h=>prende(h,h.t)||h.fail("não funcionou"),octolock:h=>prende(h,h.t,{polvo:true})||h.fail("não funcionou"),"no retreat":h=>{if(h.a.semSaida)return h.fail("só funciona uma vez");h.a.semSaida=true;for(const k of POS)h.eu(k,1);return h.info(`${h.A.name} não vai recuar!`);},
      bestow:h=>{const it=itemOf(h.b,h.s);if(!it||h.T.item&&!h.d.itemGone)return h.fail("não dá para entregar o item");h.T.item={...it};h.d.itemGone=false;h.a.itemGone=true;return h.info(`${h.A.name} deu o ${it.name} a ${h.T.name}!`);},
      "corrosive gas":h=>{const it=E.soltavel(h.b,h.t);if(!it)return h.fail("o alvo não tem item");if(E.grudado(h.b,h.t,h.s,h.ev))return true;h.d.itemGone=true;return h.info(`O ${it.name} de ${h.T.name} derreteu!`);},embargo:h=>{if(h.d.embargo>0)return h.fail("já está ativo");h.d.embargo=5;return h.info(`${h.T.name} não pode usar o item por 5 turnos!`);},
      recycle:h=>{if(!h.a.itemGone||!h.A.item)return h.fail("não há item para recuperar");h.a.itemGone=false;return h.info(`${h.A.name} recuperou o ${h.A.item.name}!`);},teatime:h=>{let n=0;for(const x of posOf(h.b)){const it=itemOf(h.b,x);if(baga(it)){n++;useUpItem(h.b,x,h.ev,"foi comido na hora do chá");comeBaga(h,it,x);}}return n?true:h.fail("ninguém tem Berry");},
      "stuff cheeks":h=>{const it=itemOf(h.b,h.s);if(!baga(it))return h.fail("precisa de uma Berry");useUpItem(h.b,h.s,h.ev,"foi comido");comeBaga(h,it);h.eu("def",2);return true;},
      camouflage:h=>tipoDe(h,h.s,[{electric:"Electric",grassy:"Grass",psychic:"Psychic",misty:"Fairy"}[h.b.terrain?.kind]||"Normal"],`${h.A.name} se misturou ao ambiente!`),conversion:h=>{const t=sorteia(h.A.moves.map(m=>normT(m.type)).filter(Boolean))||"Normal";return tipoDe(h,h.s,[t],`${h.A.name} virou do tipo ${t}!`);},
      "conversion 2":h=>{const m=h.T.moves[h.d.lastIdx];if(!m)return h.fail("o alvo ainda não atacou");const o=RESISTE(normT(m.type)),t=sorteia(o.length?o:["Normal"]);return tipoDe(h,h.s,[t],`${h.A.name} virou do tipo ${t}!`);},"reflect type":h=>tipoDe(h,h.s,[...typesOf(h.b,h.t)],`${h.A.name} copiou os tipos de ${h.T.name}!`),
      soak:h=>tipoDe(h,h.t,["Water"],`${h.T.name} virou do tipo Water!`),"magic powder":h=>tipoDe(h,h.t,["Psychic"],`${h.T.name} virou do tipo Psychic!`),"trick-or-treat":h=>tipoDe(h,h.t,[...new Set([...typesOf(h.b,h.t),"Ghost"])],`${h.T.name} ganhou o tipo Ghost!`),"forest's curse":h=>tipoDe(h,h.t,[...new Set([...typesOf(h.b,h.t),"Grass"])],`${h.T.name} ganhou o tipo Grass!`),
      copycat:h=>{const m=h.b.ultGolpe;return m&&!NAO_COPIA.test(key(m.name))?usaOutro(h,m,`${h.A.name} copiou ${m.name}!`):h.fail("não há golpe para copiar");},"mirror move":h=>{const m=ultimo(h);return m?usaOutro(h,m,`${h.A.name} espelhou ${m.name}!`):h.fail("o alvo ainda não atacou");},
      assist:h=>{const T=h.b.teams[h.s].filter((m,i)=>i!==h.b.sides[h.s].active).flatMap(m=>m.moves).filter(m=>!NAO_COPIA.test(key(m.name)));return T.length?(m=>usaOutro(h,m,`${h.A.name} usou ${m.name} de um parceiro!`))(sorteia(T)):h.fail("o time não tem golpes para emprestar");},
      metronome:h=>{const m=golpe(sorteia(METR));return usaOutro(h,m,`O dedo de ${h.A.name} escolheu ${m.name}!`);},"nature power":h=>{const m=golpe({electric:["Thunderbolt","Electric","Special",90],grassy:["Energy Ball","Grass","Special",90],misty:["Moonblast","Fairy","Special",95],psychic:["Psychic","Psychic","Special",90]}[h.b.terrain?.kind]||["Tri Attack","Normal","Special",80]);return usaOutro(h,m,`Nature Power virou ${m.name}!`);},
      "me first":h=>{const a=h.ctx.P?.[h.t],m=a?.kind==="move"?h.T.moves[a.idx]:null;if(!m||h.ctx.acted?.has(h.t)||String(m.category).toLowerCase()==="status"||NAO_COPIA.test(key(m.name)))return h.fail("o alvo não vai atacar");return usaOutro(h,{...m,power:Math.floor(Number(m.power||0)*1.5)},`${h.A.name} usou ${m.name} primeiro!`);},
      mimic:h=>aprende(h),sketch:h=>aprende(h),"court change":h=>{const A=h.b.sides[baseOf(h.s)],T=h.b.sides[baseOf(h.t)];for(const k of ["hazards","lado"]){const x=A[k];A[k]=T[k]||{};T[k]=x||{};}for(const k of ["reflect","light","veil","tailwind"]){const x=A.field[k]||0;A.field[k]=T.field[k]||0;T.field[k]=x;}h.info(`${h.A.name} trocou os efeitos dos dois lados do campo!`);E.marcaHz(h.b,h.ev);return true;},
      "crafty shield":h=>{(h.ctx.guarda=h.ctx.guarda||{})[baseOf(h.s)]=true;return h.info(`${h.A.name} protegeu o time de golpes de status!`);},"magic coat":h=>{(h.ctx.espelho=h.ctx.espelho||{})[h.s]=true;return h.info(`${h.A.name} se cobriu com Magic Coat!`);},snatch:h=>{h.ctx.rouba=h.s;return h.info(`${h.A.name} espera para roubar um golpe!`);},
      powder:h=>{(h.ctx.po=h.ctx.po||{})[h.t]=true;return h.info(`${h.T.name} foi coberto de pólvora!`);},electrify:h=>{if(h.ctx.acted?.has(h.t))return h.fail("o alvo já agiu");(h.ctx.eletrico=h.ctx.eletrico||{})[h.t]=true;return h.info(`O golpe de ${h.T.name} vai virar Electric!`);},
      doodle:h=>{if(!h.T.ability||fixaAb(h.T))return h.fail("essa Ability não pode ser copiada");for(const x of [h.s,h.ali()])if(x&&!fixaAb(Mo(h.b,x)))daAb(h.b,x,h.T.ability,h.T.abilityText,h.ev);return h.info(`${h.A.name} copiou ${h.T.ability}!`);},"role play":h=>{if(!h.T.ability||fixaAb(h.T)||fixaAb(h.A))return h.fail("essa Ability não pode ser copiada");daAb(h.b,h.s,h.T.ability,h.T.abilityText,h.ev);return h.info(`${h.A.name} copiou ${h.T.ability}!`);},
      entrainment:h=>{if(!h.A.ability||fixaAb(h.T)||fixaAb(h.A))return h.fail("a Ability não pode ser trocada");daAb(h.b,h.t,h.A.ability,h.A.abilityText,h.ev);return h.info(`${h.T.name} ficou com ${h.A.ability}!`);},"skill swap":h=>{if(!h.A.ability||!h.T.ability||fixaAb(h.T)||fixaAb(h.A))return h.fail("a Ability não pode ser trocada");const a=[h.A.ability,h.A.abilityText],t=[h.T.ability,h.T.abilityText];daAb(h.b,h.s,...t,h.ev);daAb(h.b,h.t,...a,h.ev);return h.info(`${h.A.name} e ${h.T.name} trocaram de Ability!`);},
      "simple beam":h=>{if(fixaAb(h.T))return h.fail("a Ability não pode ser trocada");daAb(h.b,h.t,"Simple","",h.ev);return h.info(`${h.T.name} ficou com Simple!`);},"worry seed":h=>{if(fixaAb(h.T))return h.fail("a Ability não pode ser trocada");daAb(h.b,h.t,"Insomnia","",h.ev);if(h.d.status==="slp")h.limpa(h.t);return h.info(`${h.T.name} ficou com Insomnia!`);},"gastro acid":h=>{return tiraAb(h.b,h.t,h.ev)||h.fail("a Ability não pode ser anulada");},
      foresight:h=>visto(h,"Ghost"),"odor sleuth":h=>visto(h,"Ghost"),"miracle eye":h=>visto(h,"Dark"),"lock-on":h=>{h.a.mira=2;return h.info(`${h.A.name} travou a mira em ${h.T.name}!`);},"mind reader":h=>ST["lock-on"](h),telekinesis:h=>{h.d.teleci=3;h.d.ima=3;return h.info(`${h.T.name} foi erguido no ar!`);},"magnet rise":h=>{if(h.a.ima>0||campo(h.b).gravity>0)return h.fail("não funcionou");h.a.ima=5;return h.info(`${h.A.name} flutua por 5 turnos!`);},
      "laser focus":h=>{h.a.foco=2;return h.info(`${h.A.name} se concentrou: o próximo golpe será crítico!`);},"dragon cheer":h=>{const x=h.ali();if(!x)return h.fail("não há parceiro para animar");S(h.b,x).crit+=typesOf(h.b,x).includes("Dragon")?2:1;return h.info(`${Mo(h.b,x).name} se animou: mais chance de crítico!`);},
      grudge:h=>{h.a.rancor=true;return h.info(`${h.A.name} guardou rancor!`);},spite:h=>bloqueia(h,2,"Spite")||h.fail("o alvo ainda não atacou"),torment:h=>{if(h.d.tormento)return h.fail("já está atormentado");h.d.tormento=true;return h.info(`${h.T.name} não pode repetir o mesmo golpe!`);},imprison:h=>{h.a.selo=true;return h.info(`${h.A.name} selou os golpes em comum!`);},"heal block":h=>{for(const x of h.foes())S(h.b,x).semCura=5;return h.info("O lado inimigo não pode recuperar HP por 5 turnos!");},
      nightmare:h=>{if(h.d.status!=="slp"&&!comatoso(h.b,h.t))return h.fail("o alvo não está dormindo");if(h.d.pesadelo)return h.fail("já está ativo");h.d.pesadelo=true;return h.info(`${h.T.name} caiu num pesadelo!`);},"tar shot":h=>{h.ele("spe",-1);if(!h.d.alcatrao){h.d.alcatrao=true;h.info(`${h.T.name} ficou mais fraco contra Fire!`);}return true;},
      "guard split":h=>media(h,["def","spd"],"As defesas foram divididas por igual!"),"power split":h=>media(h,["atk","spa"],"O poder de ataque foi dividido por igual!"),"speed swap":h=>{const a=h.A.stats.spe,t=h.T.stats.spe;muda(h.b,h.s,{stats:{...h.A.stats,spe:t}},h.ev);muda(h.b,h.t,{stats:{...h.T.stats,spe:a}},h.ev);return h.info("Os dois trocaram de Speed!");},
      "power trick":h=>{muda(h.b,h.s,{stats:{...h.A.stats,atk:h.A.stats.def,def:h.A.stats.atk}},h.ev);return h.info(`${h.A.name} trocou Attack e Defense entre si!`);},"power shift":h=>ST["power trick"](h),
      "guard swap":h=>trocaEst(h,["def","spd"],"Os estágios de Defense e Sp. Def trocaram de dono!"),"power swap":h=>trocaEst(h,["atk","spa"],"Os estágios de Attack e Sp. Atk trocaram de dono!"),"heart swap":h=>trocaEst(h,[...POS,"acc","eva"],"Todos os estágios trocaram de dono!"),
      "psych up":h=>{h.a.stages=h.d.stages.map(x=>({...x}));marcaEst(h,h.s);return h.info(`${h.A.name} copiou os estágios de ${h.T.name}!`);},"topsy-turvy":h=>{if(!h.d.stages.length)return h.fail("o alvo não tem estágios");h.d.stages.forEach(x=>x.n=-x.n);marcaEst(h,h.t);return h.info(`Os estágios de ${h.T.name} se inverteram!`);},
      "psycho shift":h=>{const st=h.a.status;if(!st||canStatus(h.b,h.t,st))return h.fail("não dá para passar o status");giveStatus(h.b,h.t,st,h.ev,"Psycho Shift");h.limpa(h.s);return true;},
      stockpile:h=>{if((h.a.estoque||0)>=3)return h.fail("já acumulou 3 vezes");h.a.estoque=(h.a.estoque||0)+1;h.info(`${h.A.name} acumulou energia (${h.a.estoque}/3)!`);h.eu("def",1);h.eu("spd",1);return true;},swallow:h=>{const n=h.a.estoque||0;if(!n)return h.fail("não há energia acumulada");h.cura([1/4,1/2,1][n-1]);gastaEstoque(h);return true;},
      "flower shield":h=>{let n=0;for(const x of posOf(h.b))if(typesOf(h.b,x).includes("Grass")){h.st(x,"def",1);n++;}return n?true:h.fail("não há Pokémon Grass em campo");},rototiller:h=>{let n=0;for(const x of posOf(h.b))if(typesOf(h.b,x).includes("Grass")&&grounded(h.b,x)){h.st(x,"atk",1);h.st(x,"spa",1);n++;}return n?true:h.fail("não há Pokémon Grass em campo");},
      transform:h=>transforma(h),"venom drench":h=>/psn|tox/.test(h.d.status||"")?(h.ele("atk",-1),h.ele("spa",-1),h.ele("spe",-1),true):h.fail("o alvo não está envenenado"),captivate:h=>h.A.gender&&h.A.gender===h.T.gender?h.fail("não funciona no mesmo gênero"):(h.ele("spa",-2),true),
      "strength sap":h=>{if(stageTotal(h.d,"atk")<=-6)return h.fail("o Attack do alvo não pode cair mais");const n=effStat(h.b,h.t,"atk");h.ele("atk",-1);heal(h.b,h.s,n,h.ev,"Strength Sap");return true;},
      coaching:h=>{const x=h.ali();if(!x)return h.fail("não há parceiro");h.st(x,"atk",1);h.st(x,"def",1);return true;},"aromatic mist":h=>{const x=h.ali();return x?(h.st(x,"spd",1),true):h.fail("não há parceiro");},decorate:h=>{const x=h.ali()||h.t;h.st(x,"atk",2);h.st(x,"spa",2);return true;},
      "gear up":h=>magnetico(h,"atk","spa"),"magnetic flux":h=>magnetico(h,"def","spd"),"spicy extract":h=>{h.ele("atk",2);h.ele("def",-2);return true;},"clangorous soul":h=>{const n=Math.floor(h.a.maxHp/3);if(h.a.hp<=n)return h.fail("não tem HP suficiente");hurt(h.b,h.s,n,h.ev,"Clangorous Soul");for(const k of POS)h.eu(k,1);return true;},
      "fillet away":h=>{const n=Math.floor(h.a.maxHp/2);if(h.a.hp<=n)return h.fail("não tem HP suficiente");hurt(h.b,h.s,n,h.ev,"Fillet Away");for(const k of ["atk","spa","spe"])h.eu(k,2);return true;}
    };
    ST["topsy turvy"]=ST["topsy-turvy"];ST["conversion-2"]=ST["conversion 2"];ST["trick or treat"]=ST["trick-or-treat"];ST["lock on"]=ST["lock-on"];
    const magnetico=(h,a,z)=>{let n=0;for(const x of [h.s,h.ali()])if(x&&/^(plus|minus)$/.test(key(nomeAb(h.b,x)))){h.st(x,a,1);h.st(x,z,1);n++;}return n?true:h.fail("ninguém no time tem Plus ou Minus");};
    const visto=(h,t)=>{h.d.visto=t;h.d.stages=h.d.stages.filter(x=>x.stat!=="eva");return h.info(`${h.T.name} foi identificado!`);};
    const aprende=h=>{const m=ultimo(h);if(!m)return h.fail("o alvo ainda não atacou");const i=h.a.lastIdx,mv=[...h.A.moves];if(i<0||!mv[i])return h.fail("não funcionou");mv[i]={...m};muda(h.b,h.s,{moves:mv},h.ev);return h.info(`${h.A.name} aprendeu ${m.name}!`);};
    const transforma=h=>{const T=h.T,A=h.A;if(h.d.sub>0||T.raid)return h.fail("não funcionou");muda(h.b,h.s,{name:A.name,img:T.img,types:[...T.types],origTypes:[...(T.origTypes||T.types)],stats:{...T.stats,hp:A.stats.hp},ability:T.ability,abilityText:T.abilityText,abil:RULES.parseAbility(T.ability||"",T.abilityText||""),moves:T.moves.map(m=>({...m}))},h.ev);
      h.a.stages=h.d.stages.map(x=>({...x}));marcaEst(h,h.s);h.a.transformado=true;h.a.lock=null;h.a.encore=null;h.a.disable=null;return h.info(`${A.name} se transformou em ${T.name}!`);};
    const fila=(h,fim)=>{const F=h.ctx.fila,x=h.ali()||h.t,i=F?F.findIndex(o=>o.s===x):-1,eu=F?F.findIndex(o=>o.s===h.s):-1;if(i<0||i<=eu)return h.fail("o alvo já agiu");const [o]=F.splice(i,1);if(fim)F.push(o);else F.splice(eu+1,0,o);return h.info(fim?`${Mo(h.b,x).name} vai agir por último!`:`${Mo(h.b,x).name} vai agir em seguida!`);};
    const trocaLugar=(h,x)=>{const A=h.b.sides[h.s],Z=h.b.sides[x],i=A.active,j=Z.active;A.active=j;Z.active=i;const P=h.ctx.P;[P[h.s],P[x]]=[P[x],P[h.s]];for(const o of h.ctx.fila||[])o.s=o.s===h.s?x:o.s===x?h.s:o.s;if(h.ctx.acted){const a=h.ctx.acted.has(x);h.ctx.acted.add(x);if(a)h.ctx.acted.add(h.s);else h.ctx.acted.delete(h.s);h.ctx.trocou=h.s;}
      h.ev.push({k:"switch",side:h.s,from:Mo(h.b,x).name,to:Mo(h.b,h.s).name,idx:j,hp:S(h.b,h.s).hp},{k:"switch",side:x,from:Mo(h.b,h.s).name,to:Mo(h.b,x).name,idx:i,hp:S(h.b,x).hp});h.info("Os dois trocaram de lugar!");};

    /* ============================================================ pontos chamados pelo motor ============================================================ */
    const roda=(b,s,g,ev,ctx,c,t)=>{const f=hab(b,s)?.[g];return f?f(H(b,s,ev,ctx,t),c||{}):undefined;};
    for(const T of [POW,FALHA,TIPO,OUTRO,HIT,ST,FURIA,PRENDE])for(const k of Object.keys(T)){const c=key(k);if(c!==k&&!(c in T))T[c]=T[k];}
    for(const T of [MAIOR,CRITICO,PERFURA,SEGURA])for(const k of [...T])T.add(key(k));
    const temNo=(b,g)=>posOf(b).some(x=>upAt(b,x)&&hab(b,x)?.[g]);
    const EXPLODE=/^(explosion|self-destruct|misty explosion|mind blown)$/,IMPACTO=/tackle|headbutt|head |slam|charge|take down|double-edge|skull bash|zen headbutt|body press|giga impact|brave bird|flare blitz|crash/;
    const MIRA=new Set("attract|block|mean look|spider web|octolock|embargo|corrosive gas|soak|magic powder|trick-or-treat|forests curse|simple beam|worry seed|gastro acid|entrainment|skill swap|foresight|odor sleuth|miracle eye|telekinesis|spite|torment|heal block|nightmare|tar shot|guard split|power split|speed swap|guard swap|power swap|heart swap|topsy-turvy|psycho shift|venom drench|captivate|strength sap|spicy extract|powder|electrify|quash|purify".split("|").map(x=>key(x)));
    /* o que não é dano indireto para Magic Guard: custo que o próprio golpe cobra */
    const CUSTO=/^(cnf|evade|Substitute|Belly Drum|Shed Tail|Clangorous Soul|Fillet Away|Struggle|Pain Split)$/;
    const api={HAB,forma,formaDoGm,
      liga(c){CTX=c;},semTempo:b=>temNo(b,"semTempo"),
      /* mexer nos estágios, no HP, no item e na Ability dos dois (textos do GM) */
      mexe(h,x){
        if(h.d.fainted&&x!=="dobra")return;
        if(x==="troca")return ST["heart swap"](h);if(x==="inverte")return ST["topsy-turvy"](h);if(x==="trocaAb")return ST["skill swap"](h);
        if(x==="passaNeg"){const n=h.a.stages.filter(z=>z.n<0);if(!n.length)return h.fail("não há estágios negativos");h.a.stages=h.a.stages.filter(z=>z.n>=0);h.d.stages=[...h.d.stages,...n.map(z=>({...z}))];marcaEst(h,h.s);marcaEst(h,h.t);return h.info(`${h.A.name} passou os estágios negativos para ${h.T.name}!`);}
        if(x==="dobra"){const L=["atk","def","spa","spd","spe","acc","eva"].map(k=>[k,stageTotal(h.a,k)]).filter(z=>z[1]>0);if(!L.length)return h.fail("não há estágios positivos");L.forEach(([k,n])=>h.eu(k,Math.min(n,6-n)));return true;}
        if(x==="trocaItem"){const a=itemOf(h.b,h.s),t=itemOf(h.b,h.t);if(!a&&!t)return h.fail("ninguém tem item");h.A.item=t?{...t}:null;h.T.item=a?{...a}:null;h.a.itemGone=false;h.d.itemGone=false;h.a.lock=null;h.d.lock=null;return h.info(`${h.A.name} trocou de item com ${h.T.name}!`);}
        if(x==="divide"){if(h.T.raid||h.A.raid)return h.fail("o chefe é forte demais para isso");const m=Math.floor((h.a.hp+h.d.hp)/2);for(const [y,M,q] of [[h.s,h.A,h.a],[h.t,h.T,h.d]]){const v=Math.min(q.maxHp,m),d0=v-q.hp;q.hp=v;h.ev.push({k:d0>=0?"heal":"sdmg",side:y,mon:M.name,amount:Math.abs(d0),hp:v,src:"divisão de HP"});}return h.info(`${h.A.name} e ${h.T.name} dividiram o HP.`);}
      },
      tem(b,s,g){const v=hab(b,s)?.[g];return typeof v==="function"?v(H(b,s,[],null)):v||false;},
      miraInim:k=>MIRA.has(k),baga,
      semContato:(b,s)=>key(abil(b,s).name)==="long reach"||!!hab(b,s)?.semContato,
      /* limite de dano por golpe e golpe anulado, escritos no texto da Ability */
      segura1(b,s,t,move,n,hit,ctx){const T=hab(b,t);if(!(n>0)||!T||!(T.teto||T.escudo)||abil(b,s).breakImmune||S(b,t).sub>0)return n;const h=H(b,t,[],ctx,s),c={move,k:key(move.name),tipo:normT(move.type),fis:String(move.category).toLowerCase()==="physical",mult:hit.mult,crit:!!hit.crit,hit};
        if(T.escudo?.(h,c)){hit.notes=[...(hit.notes||[]),`${abil(b,t).name}: sem dano`];return 0;}
        const f=T.teto?.(h)||0,mx=f?Math.max(1,Math.floor(S(b,t).maxHp*f)):0;if(mx&&n>mx){hit.notes=[...(hit.notes||[]),`${abil(b,t).name}: no máximo ${mx}`];return mx;}return n;},
      trava(b,s,stat,n,src,foe,ev){
        if(n<0&&foe&&api.baixa(b,s,stat,n,src,ev,b.sides[s].active)===false)return true;
        if(n<0&&!foe&&roda(b,s,"baixaPropria",ev,null,{stat,n,src})===false)return true;
        if(n>0&&roda(b,s,"sobe",ev,null,{stat,n,src})===false){ev.push({k:"info",text:`${Mo(b,s).name} não pode ter ${LAB[stat]} aumentada!`});return true;}
        if(n>0&&foesOf(b,s).some(x=>upAt(b,x)&&hab(b,x)?.travaAum)){ev.push({k:"info",text:`${Mo(b,s).name} não consegue aumentar os atributos!`});return true;}
        if(n>0&&stat==="acc")for(const x of foesOf(b,s))if(upAt(b,x)&&roda(b,x,"sobeInim",ev,null,{stat,n,src})===false){H(b,x,ev,null).say("impediu o aumento de Accuracy!");return true;}
        return false;},
      semStatus(b,s,st,fura){
        if(st==="slp"&&posOf(b).some(x=>S(b,x).furia?.k==="uproar"&&upAt(b,x)))return true;if(fura)return false;
        const al=allyOf(b,s),n=al&&upAt(b,al)?key(abil(b,al).name):"";if(n&&hab(b,al)?.imStatusAli?.includes(st))return true;if(n==="sweet veil"&&st==="slp"||n==="pastel veil"&&/psn|tox/.test(st)||n==="aroma veil"&&st==="cnf"&&false)return true;
        return roda(b,s,"cond0",[],null,{st})===false;},
      barrouStatus(b,s,st,why,ev){if(why==="ability")roda(b,s,"barrouSt",ev,null,{st});
        if(why==="terrain"&&b.terrain?.kind==="misty"&&temNo(b,"brumaCura")){const h=H(b,s,ev,null);if(h.uma("misty"))h.cura(1/16,s,"Misty Terrain");}},
      barraClima(b,s,kind,ev){
        for(const x of posOf(b))if(x!==s&&upAt(b,x)&&b.sides[x].team.length){const T=hab(b,x)||{};if(T.travaClima&&b.weather&&b.weather.kind!==kind||T.barraClima?.(H(b,x,ev,null))){H(b,x,ev,null).say("não deixou o clima mudar!");return true;}}
        if(campo(b).silencio>0){ev.push({k:"info",text:"Nenhum clima consegue se formar agora."});return true;}return false;},
      rouba(b,s,move,ev,ctx,E0){const l=ctx.rouba;if(!l||l===s||!upAt(b,l)||String(move.category||"").toLowerCase()!=="status")return false;const fx=move.fx||{};
        if(!(fx.heal||fx.selfCrit||fx.stages?.some(x=>x.who==="self")||fx.mech?.screen||fx.mech?.tailwind||fx.mech?.substitute||/^(safeguard|mist|aqua ring|ingrain|refresh|aromatherapy|heal bell|stockpile|swallow|magnet rise|lucky chant|acupressure)$/.test(key(move.name))))return false;
        ctx.rouba=null;E0.fail=true;E0.why="foi roubado";ev.push({k:"info",text:`${Mo(b,l).name} roubou ${move.name}!`});S(b,l).emprestado=move;E.useMove(b,l,-2,ev,ctx,{emprestado:true});S(b,l).emprestado=null;return true;},
      tombo(b,s,move,ev,ctx){const k=key(move.name),h=H(b,s,ev,ctx);if(!/^(jump kick|high jump kick|axe kick|supercell slam)$/.test(k)||h.a.fainted)return;h.info(`${h.A.name} errou e caiu com tudo!`);h.fere(1/2,s,move.name);},
      anula(b,s,t,move,ev,ctx){if(S(b,t).sub>0||abil(b,s).breakImmune||baseOf(s)===baseOf(t)&&false)return false;const m=E.typeMult(b,s,normT(move.type));if(m===0)return false;return roda(b,t,"zera",ev,ctx,{move,fis:String(move.category).toLowerCase()==="physical"},s)===true;},
      firme(b,t,ev,ctx){const T=hab(b,t)||{},h=H(b,t,ev,ctx);if(S(b,t).raiz){h.info(`${h.A.name} está enraizado e não saiu do lugar!`);return true;}if(!T.fixo&&!T.fixoSe?.(h))return false;if(T.resistiu)T.resistiu(h);else h.say("não saiu do lugar!");return true;},
      marcaDano(b,s,t,move,n,hit,ev){const q=S(b,t),fis=String(move.category).toLowerCase()==="physical";q.levou=(q.levou||0)+1;if(E.marca(move,"contato")&&!itemOf(b,s)?.pads)q.contT=b.turn;q.ultDano={n,perdeu:hit.lost||n,fis:fis&&!api.semContato(b,s)&&!itemOf(b,s)?.pads,de:s};q.ultStatus=q.status||"";if(q.charge?.name==="Bide")q.bide=(q.bide||0)+n;if(q.segurou){q.segurou=false;roda(b,t,"segurou",ev,null,{});}},
      metade:(b,s,t)=>!!CTX?.divide?.[t]||!abil(b,s).breakImmune&&!!hab(b,t)?.metade?.(H(b,t,[],null,s)),
      curaX:(b,s,n)=>{const x=hab(b,s)?.curaMais;return x&&b.quem===s?Math.floor(n*x):n;},
      semDano(b,s,src,ev){const k=key(abil(b,s).name);if(k!=="magic guard"&&!hab(b,s)?.semIndireto||CUSTO.test(String(src))||src==="Curse"&&!S(b,s).cursed)return false;roda(b,s,"evitou",ev,null,{});return true;},
      semClima:(b,s,k)=>!!hab(b,s)?.imClima?.some(x=>x===k||x==="hail"&&k==="snow")||/^(overcoat|sand force|sand rush|sand veil|sand stream|slush rush|snow cloak|ice body)$/.test(key(abil(b,s).name))&&(/overcoat/.test(key(abil(b,s).name))||(k==="sand")===/sand/.test(key(abil(b,s).name))),
      curaVeneno(b,s,ev){if(key(abil(b,s).name)!=="poison heal"||!/psn|tox/.test(S(b,s).status||""))return false;H(b,s,ev,null).cura(1/8);return true;},
      atrai(b,s,mv,area){if(!b.dbl||!mv||area||String(mv.category||"").toLowerCase()==="status"&&!(mv.fx?.status||[]).some(x=>x.who==="foe"))return null;if(/^(stalwart|propeller tail)$/.test(key(abil(b,s).name))||key(mv.name)==="snipe shot")return null;return foesOf(b,s).find(x=>upAt(b,x)&&hab(b,x)?.atrai===normT(mv.type))||null;},
      flinch(b,s,t,move,n){const f=hab(b,s)?.flinch?.(H(b,s,[],null,t),{fis:String(move.category).toLowerCase()==="physical"});if(f)n=Math.min(Math.max(f[1],n||0),(n||0)+f[0]);if(!n||api.semSec(b,s,t,move)&&n<100)return 0;return api.chanceSec(b,s,t,n,"foe");},
      pioraStatus:(b,s,move,st)=>st==="brn"&&key(abil(b,s).name)==="blaze"&&S(b,s).hp*3<=S(b,s).maxHp?"dbrn":st,
      imune(b,s,t,move,ev,ctx,hit){api.tombo(b,s,move,ev,ctx);if(!S(b,t).fainted)roda(b,t,"absorveu",ev,ctx,{move,tipo:normT(move.type)},s);},
      /* efeitos do campo e dos lados, com as rodadas que faltam */
      doCampo(b){const o=[],nm={gravity:"Gravity",magic:"Magic Room",wonder:"Wonder Room",mud:"Mud Sport",water:"Water Sport"},L={salva:"Safeguard",nevoa:"Mist",sorte:"Lucky Chant",arco:"Arco-íris",fogo:"Mar de fogo",pantano:"Pântano",decreto:"Royal Decree",calma:"Calm Current",magico:"Magical Terrain"};
        for(const k in nm)if(b.campo?.[k]>0)o.push({n:nm[k],t:b.campo[k]});for(const s of ["p1","p2"]){for(const k in L)if(b.sides[s].lado?.[k]>0)o.push({n:L[k],t:b.sides[s].lado[k],s});for(const f of b.sides[s].futuro||[])o.push({n:f.nome,t:f.n,s});}return o;},
      /* conta sem usar o golpe: Power do momento e se ele falharia. O computador e o botão do golpe usam. */
      previa(b,s,t,m){const h=H(b,s,[],{},t),k=key(m.name),st=String(m.category||"").toLowerCase()==="status";let p=Number(m.power)||0,falha="";
        if(FALHA[k]&&k!=="shell trap")falha=FALHA[k](h)||"";
        if(!st&&POW[k]&&!/^(present|magnitude|fickle beam|fire pledge|water pledge|grass pledge)$/.test(k)){h.a.metro=h.a.metro||{k:"",n:0};const n=h.a.metro;h.a.metro={k,n:n.k===k?n.n+1:1};try{p=POW[k](h,{move:m,k,p:p||60,mult:()=>1,tipo:normT(m.type)});}finally{h.a.metro=n;}}
        return {power:Math.round(p),falha,vale:st&&ST[k]?vale(h,k):null};},
      /* selos que a tela mostra ao lado do Pokémon */
      selos(b,s){const q=S(b,s),o=[],p=(c,t)=>{if(c)o.push(t);};
        p(q.firmeza,`Steadfast Guard −${5*(q.firmeza?.n||0)}`);p(q.anel,"Aqua Ring");p(q.casca>0,`Tectonic Shell (${q.casca})`);p(q.musgo>0,`Mossy Barrier (${q.musgo})`);p(q.hv?.terra>=b.turn,"Enterrado");p(q.raiz,"Ingrain");p(q.aperto,q.aperto?.nome);p(q.preso||q.semSaida,"Sem fuga");p(q.amor,"Attract");p(q.semCura>0,"Heal Block");p(q.semSom>0,"Throat Chop");p(q.salgado,"Salt Cure");p(q.xarope>0,"Syrup Bomb");p(q.pesadelo,"Nightmare");p(q.embargo>0,"Embargo");p(q.tormento,"Torment");p(q.ima>0,"Flutuando");p(q.alcatrao,"Tar Shot");p(q.estoque>0,`Stockpile ${q.estoque}`);p(q.carregado>0,"Charged");p(q.mira>0,"Lock-On");return o;},ST,POW,HIT,FALHA,H,roda,lado,campo,forma,muda,desfaz,daAb,fixaAb,tiraAb,peso,baga,comeBaga,marcaEst,desliga,sorteia,comatoso,transforma,prende,
      /* pode agir? */
      impedido(b,s,ev,ctx,mv){
        const q=S(b,s),m=Mo(b,s);q.exposto=false;
        if(q.amor&&upAt(b,q.amor)){if(d(2)===1){ev.push({k:"info",text:`${m.name} está apaixonado e não conseguiu atacar!`});return true;}}else if(q.amor)q.amor=null;
        return roda(b,s,"age",ev,ctx,{mv})===false;
      },
      /* golpe anunciado: devolve o golpe (talvez mudado) */
      anuncia(b,s,move,ev,ctx,E0){
        const h=H(b,s,ev,ctx),k=key(move.name);let t=normT(move.type);const t0=t;
        if(!move.zBase){if(TIPO[k])t=TIPO[k](h,t)||t;if(t==="Normal"&&b.campo?.ion===b.turn)t="Electric";if(ctx.eletrico?.[s])t="Electric";}
        let mv=t!==t0?{...move,type:t}:move;
        if(MAIOR.has(k)&&!(k==="tera blast"&&!h.A.tera))mv={...mv,category:effStat(b,s,"atk")>effStat(b,s,"spa")?"Physical":"Special"};
        if(k==="beat up"){const n=b.sides[s].team.filter(x=>!x.fainted).length;mv={...mv,fx:{...(mv.fx||{}),hits:{min:n,max:n}}};}
        return roda(b,s,"usa",ev,ctx,{move:mv,k,tipo:t,status:String(move.category||"").toLowerCase()==="status"})||mv;
      },
      /* contas de quem usou o quê */
      registra(b,s,move,idx){
        const q=S(b,s),k=key(move.zBase||move.name);b.golpe=(b.golpe||0)+1;q.usos=q.usos||{};q.usos[k]=(q.usos[k]||0)+1;
        if(!b.usados||b.usados.t!==b.turn)b.usados={t:b.turn,l:[]};b.usados.l.push(k);
        if(k==="echoed voice"){const e=b.eco;b.eco={t:b.turn,n:e&&e.t===b.turn-1?Math.min(5,e.n+1):e&&e.t===b.turn?e.n:1};}
        if(idx>=0&&!NAO_COPIA.test(k))b.ultGolpe={name:move.name,type:move.type,category:move.category,power:move.power,accuracy:move.accuracy??null,alwaysHits:!!move.alwaysHits,desc:move.desc||move.description||""};
      },
      /* motivo para o golpe falhar antes de tudo */
      falha(b,s,move,ctx,ev,t){
        const h=H(b,s,ev,ctx,t),k=key(move.zBase?"":move.name),cat=String(move.category||"").toLowerCase(),q=h.a;
        if(q.semSom>0&&isSound(move))return "não consegue usar golpes de som";
        if(q.tormento&&q.ultK===k&&k!=="struggle")return "está atormentado e não pode repetir o golpe";
        for(const x of h.foes())if(S(b,x).selo&&Mo(b,x).moves.some(m=>key(m.name)===k))return `${Mo(b,x).name} selou esse golpe (Imprison)`;
        if(campo(b).gravity>0&&/^(fly|bounce|sky drop|jump kick|high jump kick|flying press|magnet rise|telekinesis|splash)$/.test(k))return "a gravidade não deixa";
        if(q.semCura>0&&(move.fx?.heal||move.fx?.rest||move.fx?.drain))return "não pode recuperar HP";
        if(ctx.po?.[s]&&normT(move.type)==="Fire"){ev.push({k:"info",text:`A pólvora explodiu em ${h.A.name}!`});h.fere(1/4,s,"Powder");return "a pólvora explodiu";}
        if(EXPLODE.test(k)&&posOf(b).some(x=>upAt(b,x)&&key(abil(b,x).name)==="damp"))return "Damp não deixa nada explodir";
        if(cat!=="status"&&b.weather)for(const [n,w,ty] of [["desolate land","sun","Water"],["primordial sea","rain","Fire"]])if(b.weather.kind===w&&normT(move.type)===ty&&posOf(b).some(x=>upAt(b,x)&&key(abil(b,x).name)===n))return ty==="Water"?"a água evaporou no calor":"a chuva forte apagou o fogo";
        if(FALHA[k]){const w=FALHA[k](h);if(w)return w;}
        return "";
      },
      /* o alvo barra o golpe? devolve o texto */
      barra(b,s,t,move,ctx,ev,prio){
        const cat=String(move.category||"").toLowerCase(),c={move,k:key(move.name),tipo:normT(move.type),status:cat==="status",fis:cat==="physical",prio,s};
        if(baseOf(s)===baseOf(t))return key(abil(b,t).name)==="telepathy"&&!c.status?`${Mo(b,t).name} previu o golpe do parceiro`:"";
        if(c.status&&ctx.guarda?.[baseOf(t)])return "o Crafty Shield protegeu o alvo";
        if(prio>0&&c.status&&typesOf(b,t).includes("Dark")&&key(abil(b,s).name)==="prankster")return "Pokémon Dark não são afetados por Prankster";
        const fura=abil(b,s).breakImmune||key(abil(b,s).name)==="mycelium might"&&c.status||S(b,s).perfura;
        for(const x of [t,allyOf(b,t)])if(x&&upAt(b,x)&&!fura){const f=hab(b,x)?.[x===t?"imune":"imuneAli"];const w=f&&f(H(b,x,ev,ctx,s),c);if(w){H(b,x,ev,ctx,s).say(typeof w==="string"?w:"anulou o golpe!");return "não teve efeito";}}
        return "";
      },
      /* Magic Bounce e Magic Coat devolvem o golpe de status */
      reflete(b,s,t,move,ctx){if(ctx.refletindo||baseOf(s)===baseOf(t))return "";if(ctx.espelho?.[t])return "Magic Coat";if(key(abil(b,t).name)==="magic bounce"&&!abil(b,s).breakImmune)return "Magic Bounce";if(!abil(b,s).breakImmune&&hab(b,t)?.refleteMv?.(H(b,t,[],null,s)))return abil(b,t).name;return "";},
      status(b,s,move,ev,ctx,E0){const k=key(move.name),f=ST[k];if(!f)return false;const h=H(b,s,ev,ctx);h.mv=E0;h.src=move.name;return f(h,{move,k})!==false;},
      temStatus:k=>!!ST[k],
      power(b,s,move,p,ev,ctx,mult){
        const h=H(b,s,ev,ctx),k=key(move.zBase||move.name),c={move,k,p,mult,tipo:normT(move.type),fis:String(move.category).toLowerCase()==="physical"};h.src=move.name;
        if(k==="present"){const r=d(10);if(r<=2&&!move.zBase){h.cura(1/4,h.t);h.info("Era um presente de verdade!");return 0;}h.presente=r<=6?0:r<=9?1:2;}
        if(!move.zBase&&POW[k])p=POW[k](h,c);
        if(b.campo?.mud>0&&c.tipo==="Electric"||b.campo?.water>0&&c.tipo==="Fire")p=Math.max(1,Math.floor(p/2));
        // Spectral Thief leva os aumentos do alvo antes de bater
        if(k==="spectral thief"){const up=h.d.stages.filter(x=>x.n>0);if(up.length){h.d.stages=h.d.stages.filter(x=>x.n<=0);h.a.stages=[...h.a.stages,...up.map(x=>({...x}))];marcaEst(h,h.s);marcaEst(h,h.t);h.info(`${h.A.name} roubou os aumentos de ${h.T.name}!`);}}
        c.p=p;let pct=(roda(b,s,"pct",ev,ctx,c)||0)+(doGolpe(move,"pct",h,c)||0);const al=h.ali();if(al)pct+=roda(b,al,"pctAli",ev,ctx,{...c,quem:s})||0;
        if(S(b,s).carregado&&c.tipo==="Electric"){pct+=S(b,s).carregado;S(b,s).carregado=0;}
        return Math.max(1,Math.round(p*(1+pct/100)));
      },
      temPower:k=>!!POW[k],
      /* atributos usados na conta */
      atributos(b,s,t,move,fis){
        const k=key(move.zBase?"":move.name),O=OUTRO[k]||{},un=key(abil(b,t).name)==="unaware"&&!abil(b,s).breakImmune,meu=key(abil(b,s).name)==="unaware";
        let de=O.de==="def"?"def":fis?"atk":"spa",em=O.em||(fis?"def":"spd");if(b.campo?.wonder>0)em=em==="def"?"spd":"def";
        {const u=move.fx?.leitor?.flatMap(r=>r.ef).find(e=>e.k==="usaStat");if(u)de=u.st;else{const g=hab(b,s)?.usaStat?.(fis);if(g)de=g;}if(de==="maior"||de==="menor"||de==="sorte"){const L=["atk","def","spa","spd","spe"].sort((x,y)=>effStat(b,s,y)-effStat(b,s,x));de=de==="menor"?L[4]:L[0];}}
        const off=O.de==="alvo"?effStat(b,t,"atk",{semPos:false}):effStat(b,s,de,{semPos:un}),def=effStat(b,t,em,{semTudo:!!O.limpo||!!hab(b,s)?.semEst||!!move.fx?.leitor?.some(r=>r.ef.some(e=>e.k==="semEst")),semPos:meu||S(b,s).critAgora});
        return [Math.max(1,off),Math.max(1,def)];
      },
      critico:(b,s,t,move)=>{const q=S(b,s);if(q.foco>0&&!move.zBase){q.foco=0;return true;}return CRITICO.has(key(move.name))||doGolpe(move,"criticoCerto",H(b,s,[],null,t),{move,k:key(move.name)})===true||roda(b,s,"criticoCerto",[],null, {move,k:key(move.name)},t)===true;},
      semCritico:(b,t)=>lado(b,t).sorte>0,
      perfura:(b,s,move)=>{S(b,s).perfura=PERFURA.has(key(move.name));},
      /* eficácia do tipo */
      eficacia(b,s,t,tipo,m){
        const q=S(b,t),me=S(b,s),k=me.golpeK||"",ts=typesOf(b,t),R=E.rules.typeMultiplier,ab=key(abil(b,s).name),sem=x=>ts.reduce((n,y)=>n*(y===x?1:R(tipo,[y])),1);
        if(m===0&&ts.includes("Ghost")&&/Normal|Fighting/.test(tipo)&&(q.visto==="Ghost"||/^(scrappy|mind's eye|minds eye)$/.test(ab)))m=sem("Ghost");
        if(m===0&&tipo==="Psychic"&&q.visto==="Dark")m=sem("Dark");if(m===0&&k==="nihil light")m=sem("Fairy");
        if(k==="freeze dry"||k==="freeze-dry"){if(ts.includes("Water"))m=sem("Water")*2;}
        if(tipo==="Ground"){if((k==="thousand arrows"||b.campo?.gravity>0||q.raiz||q.derrubado)&&ts.includes("Flying")&&m===0)m=sem("Flying");else if(q.ima>0&&!(b.campo?.gravity>0)&&k!=="thousand arrows")m=0;}
        if(q.alcatrao&&tipo==="Fire")m*=2;
        if(CTX?.divide?.[t]&&m>0)m=1;
        const mvG=Mo(b,s).moves?.find(x=>key(x.name)===k)||null;
        const f=hab(b,t)?.efic;if(f&&!abil(b,s).breakImmune&&!me.perfura)m=f(H(b,t,[],null,s),{tipo,m,k,ts,move:mvG})??m;
        if(k==="steam eruption"&&ab==="steam veil"&&b.weather?.kind==="rain"&&m>0&&m<1)m=1;
        const g=hab(b,s)?.eficAtk;if(g)m=g(H(b,s,[],null,t),{tipo,m,k,ts,move:mvG})??m;if(mvG?.fx?.leitor)m=doGolpe(mvG,"eficAtk",H(b,s,[],null,t),{tipo,m,k,ts,move:mvG})??m;
        if(b.weather?.vento&&ts.includes("Flying")&&/Rock|Electric|Ice/.test(tipo)&&m>1)m/=2;
        return m;
      },
      /* dados, degraus e fixos */
      /* efeitos do golpe escritos no texto */
      usaTexto(b,s,t,move,ev,ctx){const h=H(b,s,ev,ctx,t),c={move,k:key(move.name),tipo:normT(move.type),status:true,E0:{}};doGolpe(move,"depois",h,c);if(!S(b,s).fainted)vida(b,s,ev,ctx,null);},
      segura(b,s,ev){const f=hab(b,s)?.segura;if(!f||!f(H(b,s,ev,null)))return false;H(b,s,ev,null).say("aguentou com 1 de HP!");return true;},
      semPerigo:(b,s,k)=>!!hab(b,s)?.semPerigo?.includes(k),
      dados(b,s,move,tipo,fis,q,step,flat,crit){
        const t=other(s),h=H(b,s,[],null,t),k=key(move.zBase||move.name),c={move,k,tipo,fis,crit,mult:S(b,s).multAgora??1,q:(n,w)=>q(n,`${w||""} ${n>0?"+":"−"}${Math.abs(n)} QD`.trim()),som:isSound(move)};
        const com=(x,nome,g,hh)=>{const f=hab(b,x)?.[g];if(!f)return;const nm=abil(b,x).name;f(hh,{...c,q:n=>n&&q(n,`${nm} ${n>0?"+":"−"}${Math.abs(n)} QD`),step:n=>step(n,nm),flat:n=>flat(n,nm)});};
        com(s,"","atk",h);com(t,"","def",H(b,t,[],null,s));
        const al=allyOf(b,s);if(al&&upAt(b,al))com(al,"","atkAli",H(b,al,[],null,t));const ta=allyOf(b,t);if(ta&&upAt(b,ta)&&ta!==s)com(ta,"","defAli",H(b,ta,[],null,s));
        if(k==="hydro steam"&&b.weather?.kind==="sun")q(1,"Hydro Steam: sem a penalidade do Sol");
        {const L=b.sides[baseOf(s)].lado||{};if(tipo==="Fairy"&&L.decreto>0)c.q(1,"Royal Decree");if(tipo==="Fairy"&&L.magico>0&&b.terrain?.kind==="misty")c.q(1,"Magical Terrain");}
        if(k==="echo resonance"){const B=b.sides[s],n=Math.min(2,B.team.filter((x,i)=>i!==B.active&&!x.fainted&&(b.teams[s][i].types||[]).map(normT).includes("Water")).length);if(n)c.q(n,"Echo Resonance");}
        if(k==="steam eruption"&&b.weather?.kind==="rain"&&key(abil(b,s).name)==="steam veil")c.q(1,"Steam Eruption");
        if(k==="aqua shuriken final form"&&!h.agiu(t))c.q(1,"Aqua Shuriken");
        if(fis&&S(b,t).casca>0)c.q(-2,"Tectonic Shell");if(crit&&lado(b,t).calma>0)c.q(-2,"Calm Current");
        if(k==="tectonic ruin"){const n=(b.weather?1:0)+(b.terrain?1:0);if(n)c.q(n,"Tectonic Ruin");}
        // Grease Kick: acertou antes do alvo agir, +1 dado; em Swagger Mode, +2
        if(k==="grease kick"&&!move.zBase&&!h.agiu(t))c.q(h.a.swagger>0?2:1,"Grease Kick");
        doGolpe(move,"atk",H(b,s,[],null,t),{...c,q:n=>n&&q(n,`${move.name} ${n>0?"+":"−"}${Math.abs(n)} QD`),step:n=>step(n,move.name),flat:n=>flat(n,move.name)});
        {const v=roda(b,t,"cortes",[],null,{...c,cont:undefined},s)||0;S(b,s).corteX=v?Math.max(.1,1+v/100):0;}
        const G=S(b,t).firmeza;if(G&&G.t<b.turn){const n=5*G.n;flat(-n,"Steadfast Guard");}
      },
      dobro:(b,t)=>!!S(b,t).exposto,
      stat(b,s,k,v){
        const f=hab(b,s)?.stat;if(f)v=Math.floor(v*(f(H(b,s,[],null),k)||1));
        for(const x of foesOf(b,s))if(upAt(b,x)){const g=hab(b,x)?.statInim;if(g)v=Math.max(1,Math.floor(v*(g(H(b,x,[],null,s),k)||1)));}
        if(k==="spe"&&b.sides[baseOf(s)].lado?.pantano>0)v=Math.floor(v/2);return v;
      },
      precisao(b,s,t,move,ctx){let n=roda(b,s,"prec",[],ctx,{move,k:key(move.name),tipo:normT(move.type),fis:String(move.category).toLowerCase()==="physical",status:String(move.category).toLowerCase()==="status"},t)||0;n+=doGolpe(move,"prec",H(b,s,[],ctx,t),{move,k:key(move.name),tipo:normT(move.type)})||0;n-=roda(b,t,"eva",[],ctx,{move,k:key(move.name),tipo:normT(move.type),status:String(move.category).toLowerCase()==="status"},s)||0;if(b.campo?.gravity>0)n+=20;return n;},
      certeiro:(b,s,t)=>S(b,s).mira>0||S(b,t).teleci>0||S(b,t).exposto||[s,t].some(x=>key(abil(b,x).name)==="no guard"),
      margem:(b,s,move,t)=>(key(move.name)==="high noon burst"?5:0)+(doGolpe(move,"margem",H(b,s,[],null,t),{move,k:key(move.name)})||0)+(roda(b,s,"margem",[],null, {move,k:key(move.name)},t)||0),
      /* chance do efeito secundário */
      chanceSec(b,s,t,n,quem){if(n>=100||quem==="self"&&n>=100)return n;if(quem!=="self"&&S(b,s).golpeK==="caustic avalanche")n=faixa({b,s,t});const ab=key(abil(b,s).name);if(ab==="serene grace")n=Math.min(60,Math.max(n,n+20));{const x=quem!=="self"&&hab(b,s)?.secX;if(x)n=Math.min(100,Math.round(n*x));}if(b.sides[baseOf(s)].lado?.arco>0)n=Math.min(100,n*2);const g=hab(b,t)?.menosSec;if(g&&quem!=="self"&&!abil(b,s).breakImmune)n=Math.max(0,n-g);return n;},
      semSec(b,s,t,move,ev){if(b.semSec===b.golpe&&b.golpe)return true;if(abil(b,s).breakImmune)return false;
        const T=hab(b,t);if(key(abil(b,t).name)==="shield dust"){const fx=move.fx||{};if(ev&&((fx.status||[]).some(x=>x.who!=="self")||(fx.stages||[]).some(x=>x.who==="foe")))roda(b,t,"barrouSec",ev,null,{});return true;}
        return !!T?.semSecDef?.(H(b,t,[],null,s),{mult:S(b,s).multAgora,som:isSound(move)});},
      /* status: barreiras e reações */
      protegeStatus(b,s,st,src){if(lado(b,s).salva>0&&src!=="self"&&b.quem&&baseOf(b.quem)!==baseOf(s)&&key(abil(b,b.quem).name)!=="infiltrator")return "salva";return "";},
      ganhouStatus(b,s,st,src,ev){const x=b.quem&&baseOf(b.quem)!==baseOf(s)?b.quem:null;roda(b,s,"cond",ev,null, {st,src,de:x},x||undefined);if(x&&upAt(b,x))roda(b,x,"condF",ev,null, {st,src,em:s},s);for(const y of foesOf(b,s))if(upAt(b,y))roda(b,y,"condInim",ev,null, {st,src,em:s},s);},
      /* estágio prestes a cair por causa do inimigo; false = bloqueado, objeto = refletido */
      baixa(b,s,stat,n,src,ev,idx){
        if(idx!==b.sides[s].active)return true;if(lado(b,s).nevoa>0&&!/Sticky Web/.test(src)&&key(abil(b,b.quem||other(s)).name)!=="infiltrator"){ev.push({k:"info",text:`A Mist protegeu ${Mo(b,s).name}!`});return false;}
        if(b.quem&&baseOf(b.quem)!==baseOf(s)&&abil(b,b.quem).breakImmune)return true;
        const r=roda(b,s,"baixa",ev,null, {stat,n,src},b.quem&&baseOf(b.quem)!==baseOf(s)?b.quem:undefined);if(r===false)return false;
        const al=allyOf(b,s);if(al&&upAt(b,al)&&roda(b,al,"baixaAli",ev,null, {stat,n,src,em:s})===false)return false;return true;
      },
      caiu(b,s,stat,n,src,ev){S(b,s).caiu=b.turn;
        // Sweet Escape: baixou um atributo inimigo → guarda +1 para quem entrar depois (1 por rodada, até 2)
        {const x=b.quem;if(x&&baseOf(x)!==baseOf(s)&&key(abil(b,x).name)==="sweet escape"){const v=S(b,x).hv=S(b,x).hv||{};if(v.doceT!==b.turn&&(v.doce||0)<2){v.doceT=b.turn;v.doce=(v.doce||0)+1;H(b,x,ev,null).say("deixou um presente para quem vier depois!");}}}
        roda(b,s,"caiu",ev,null, {stat,n,src});for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"caiuInim",ev,null,{stat,n,src},s);},
      subiu(b,s,stat,n,src,ev,rounds){roda(b,s,"subi",ev,null,{stat,n});if(b.copiando)return;b.copiando=true;try{for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"subiuInim",ev,null, {stat,n,src,rounds},s);}finally{b.copiando=false;}},
      /* golpe de vários acertos: a cada um deles, antes do próximo rolar */
      acerto(b,s,t,move){roda(b,s,"acerto",[],null,{move,fis:String(move.category).toLowerCase()==="physical"},t);},
      /* depois do golpe */
      acertou(b,s,t,move,hit,n,ctx,ev,fainted){
        const h=H(b,s,ev,ctx,t),k=key(move.zBase?"":move.name),fis=String(move.category).toLowerCase()==="physical",ab=key(abil(b,s).name),it=itemOf(b,s),cont=E.marca(move,"contato")&&!it?.pads&&!(it?.punch&&E.isPunch(move))&&!api.semContato(b,s);
        h.src=move.name;const c={move,k,tipo:normT(move.type),fis,cont,n,hit,crit:!!hit.crit,mult:hit.mult,ko:fainted,som:isSound(move),de:s};
        if(n>0&&cont){const m=ctx.P?.[t]?.kind==="move"&&!ctx.acted?.has(t)&&Mo(b,t).moves[ctx.P[t].idx];if(m&&key(m.name)==="beak blast"&&!S(b,s).fainted){h.info(`O bico de ${h.T.name} está em brasa!`);h.cond(s,"brn",100,"Beak Blast");}}
        if(n>0&&HIT[k]&&!(fainted&&/^(throat chop|psychic noise|salt cure|syrup bomb|tri attack|dire claw|secret power|sappy seed|eerie spell|clear smog|core enforcer|smelling salts|wake-up slap|sparkling aria)$/.test(k)))HIT[k](h,c);
        if(n>0&&!fainted){if(PRENDE[k]&&!S(b,t).aperto){S(b,t).aperto={n:/grip claw/i.test(itemOf(b,s)?.name||"")?7:1+d(4),x2:/binding band/i.test(itemOf(b,s)?.name||"")?2:1,por:s,idx:b.sides[s].active,nome:move.name};h.info(`${h.T.name} ${PRENDE[k]}!`);}if(SEGURA.has(k)){prende(h,t);if(k==="jaw lock"&&!S(b,s).fainted)prende(H(b,t,ev,ctx,s),s);}
          if(S(b,t).raiva){h.info(`A raiva de ${h.T.name} cresce!`);addStage(b,t,"atk",1,ev,{src:"Rage"});}}
        h.src="";if(n>0&&ctx.divide?.[t]&&!S(b,s).fainted){h.info("A parede mental dividiu o dano!");hurt(b,s,n,ev,"Mind Partition");}
        if(n>0&&!move.zBase&&move.fx?.weather&&!LE?.oficial(move.name))E.setWeather(b,move.fx.weather.kind,move.fx.weather.turns,ev,move.name,s);
        if(n>0&&!move.zBase&&move.fx?.leitor){const semS=api.semSec(b,s,t,move);doGolpe(move,"hit",H(b,s,ev,ctx,t),{...c,semSec:semS||fainted});if(fainted&&!S(b,s).fainted)doGolpe(move,"ko",H(b,s,ev,ctx,t),c);}
        if(n>0){S(b,s).acertos=(S(b,s).acertos||0)+1;if(!S(b,s).fainted)roda(b,s,"hit",ev,ctx,c,t);}
        if(n>0){roda(b,t,"lev",ev,ctx,c,s);const al=allyOf(b,t);if(al&&al!==s&&upAt(b,al))roda(b,al,"aliLev",ev,ctx,c,s);}
        if(n>0)for(const x of posOf(b))if(x!==s&&x!==t&&upAt(b,x))roda(b,x,"viu",ev,ctx,{...c,em:t},t);
        if(fainted){if(S(b,t).rancor&&!S(b,s).fainted){const i=S(b,s).lastIdx;if(i>=0){S(b,s).disable={idx:i,n:99};h.info(`O rancor de ${h.T.name} bloqueou ${Mo(b,s).moves[i]?.name}!`);}}if(!S(b,s).fainted)roda(b,s,"ko",ev,ctx,c,t);}
        if(!S(b,t).fainted)vida(b,t,ev,ctx,s);
      },
      /* o alvo é imune ao golpe por tipo, Ability ou proteção */
      errou(b,s,t,move,ev,ctx,E0){
        const k=key(move.name);api.tombo(b,s,move,ev,ctx);
        S(b,s).furia=null;doGolpe(move,"erro",H(b,s,ev,ctx,t),{move,k});roda(b,s,"erro",ev,ctx,{move,k,tipo:normT(move.type)},t);if(!S(b,t).fainted)roda(b,t,"esquiva",ev,ctx,{move,k,fis:String(move.category).toLowerCase()==="physical"},s);
      },
      /* fim do uso do golpe */
      fecha(b,s,move,E0,ev,ctx,idx){
        const q=S(b,s),k=key(move.zBase||move.name);q.antesFalha=!!(E0.fail||E0.miss);q.ultK=k;q.mira=Math.max(0,(q.mira||0)-(k==="lock-on"||k==="mind reader"?0:q.mira?1:0));q.perfura=false;
        if(FURIA[k]&&!move.zBase&&!q.fainted){if(E0.fail||E0.miss)q.furia=null;else if(!q.furia)q.furia={idx,n:FURIA[k]===3?4:FURIA[k]===2?2:1+(d(2)-1),k};else{q.furia.n--;}
          if(q.furia&&q.furia.n<=0){q.furia=null;if(FURIA[k]===1){ev.push({k:"info",text:`${Mo(b,s).name} cansou da fúria!`});giveStatus(b,s,"cnf",ev,move.name);}}}
        q.golpeK="";q.multAgora=null;if(k==="bide")q.bide=0;
        const foe=other(s),st0=String(move.category||"").toLowerCase()==="status";
        if(!E0.fail&&!E0.miss){if(isSound(move))for(const x of posOf(b))if(upAt(b,x))roda(b,x,"ouviu",ev,ctx,{});
          if(st0&&upAt(b,foe)&&(MIRA.has(k)||(move.fx?.stages||[]).concat(move.fx?.status||[]).some(x=>x.who==="foe"))){roda(b,foe,"alvoStatus",ev,ctx,{},s);if(!q.fainted)roda(b,s,"usouStatus",ev,ctx,{k},foe);}}
        if(q.metro?.n>=2&&idx>=0&&!move.zBase)for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"inimRepetiu",ev,ctx,{em:s,k,idx});
        if(!E0.fail){S(b,s).usouT=b.turn;if(!st0)S(b,s).atacouT=b.turn;
          const cG={move,k,E0,tipo:normT(move.type),status:st0,fis:String(move.category||"").toLowerCase()==="physical",em:s};
          for(const x of posOf(b))if(x!==s&&upAt(b,x))roda(b,x,baseOf(x)===baseOf(s)?"aliUsa":"inimUsa",ev,ctx,cG,s);}
        roda(b,s,"depois",ev,ctx,{move,k,E0,status:String(move.category||"").toLowerCase()==="status",fis:String(move.category||"").toLowerCase()==="physical",tipo:normT(move.type)});
        const dança=/dance|^(aqua step|clangorous soul|dragon dance|fiery dance|lunar dance|petal dance|revelation dance|victory dance|quiver dance|swords dance|teeter dance|feather dance)$/;
        if(dança.test(k)&&!ctx.dancando&&!E0.fail&&!E0.miss)for(const x of posOf(b))if(x!==s&&upAt(b,x)&&key(abil(b,x).name)==="dancer"&&b.phase!=="end"){ctx.dancando=true;H(b,x,ev,ctx).say("entrou na dança!");S(b,x).emprestado={...move};E.useMove(b,x,-2,ev,ctx,{emprestado:true});S(b,x).emprestado=null;ctx.dancando=false;break;}
      },
      furiaDe:q=>q.furia,
      /* prioridade a mais */
      prio(b,s,mv){const c={move:mv,k:key(mv.name),tipo:normT(mv.type),status:String(mv.category||"").toLowerCase()==="status"};return roda(b,s,"prio",[],null,c)||0;},
      preso(b,s){
        const q=S(b,s);if(key(abil(b,s).name)==="sweet escape"||typesOf(b,s).includes("Ghost")||/shed shell/i.test(itemOf(b,s)?.name||""))return false;
        if(q.preso&&upAt(b,q.preso.por)&&b.sides[q.preso.por].active===q.preso.idx)return true;if(q.aperto&&upAt(b,q.aperto.por)&&b.sides[q.aperto.por].active===q.aperto.idx)return true;
        if(q.raiz||q.semSaida||q.furia||b.campo?.tranca>0)return true;if(key(abil(b,s).name)==="run away"&&!(q.hb?.fuga))return false;
        return foesOf(b,s).some(x=>upAt(b,x)&&hab(b,x)?.prende?.(H(b,x,[],null,s),{s}));
      },
      entra(b,s,ev,start,mega){if(!mega)api.sementes(b,s,ev);
        const q=S(b,s),sd=b.sides[baseOf(s)];if(q.fainted)return;b.quem=null;
        if(sd.guardiao&&!mega){sd.guardiao=false;H(b,s,ev,null).info(`${Mo(b,s).name} herdou a guarda de Harvest Guardian!`);addStage(b,s,"def",1,ev,{src:"Harvest Guardian"});addStage(b,s,"spd",1,ev,{src:"Harvest Guardian"});}
        if(q.status&&api.semStatus(b,s,q.status)||q.status&&abil(b,s).immune.status.has(q.status)){const h=H(b,s,ev,null);h.say();h.limpa();}
        roda(b,s,"entra",ev,null,{start});api.estados(b,ev,s);
        if(!start&&!mega)for(const x of posOf(b))if(x!==s&&upAt(b,x)&&!S(b,s).fainted)roda(b,x,baseOf(x)===baseOf(s)?"entrouAli":"entrouInim",ev,{}, {em:s},s);
      },
      sai(b,s,ev){const q=S(b,s);if(!q.fainted)roda(b,s,"sai",ev,null,{});desfaz(b,s);if(q.forma&&q.formaBase&&!HAB[key(Mo(b,s).ability||"")]?.guardaForma&&!formaFica(b,s)){const m=Mo(b,s),f=q.formaBase;b.teams[s][b.sides[s].active]={...m,stats:f.stats,types:m.tera?m.types:f.types,origTypes:f.origTypes,name:f.name,img:f.img,...(q.formaAb?{ability:f.ability,abilityText:f.abilityText,abil:f.abil}:{})};q.forma="";q.formaAb=false;if(q.maxHp!==f.maxHp){q.maxHp=f.maxHp;q.hp=Math.min(q.hp,q.maxHp);}q.formaBase=null;}},
      /* tudo que some ao sair de campo */
      zera(q){for(const k of ["amor","preso","aperto","anel","musgo","casca","biorelay","contT","raiz","semSaida","semSom","semCura","salgado","xarope","raiva","exposto","tormento","selo","embargo","visto","mira","teleci","ima","foco","rancor","pesadelo","alcatrao","estoque","furia","carregado","transformado","emprestado","derrubado","antesFalha","ultK","hv","ht","semSecAgora","critAgora","multAgora","golpeK","perfura","furaX","hitNo","bide","segurou","comGas","pesou","firmeza","resid","corteX","corr","tc","farol","apito","mumia","abVolta"])if(k in q)q[k]=null;},
      pesaItem(b,s){return b.campo?.magic>0||S(b,s).embargo>0||key(Mo(b,s).abil?.name||"")==="klutz"||foesOf(b,s).some(x=>upAt(b,x)&&hab(b,x)?.travaItem);},
      perdeuItem(b,s,ev,it){const q=S(b,s);if(baga(it))q.comeuBaga=true;roda(b,s,"item",ev,null, {it,baga:baga(it)});const al=allyOf(b,s);if(al&&upAt(b,al))roda(b,al,"itemAli",ev,null, {it,de:s});for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"itemInim",ev,null,{it,de:s},s);},
      semBaga(b,s){return foesOf(b,s).some(x=>upAt(b,x)&&/^(unnerve|as one.*)$/.test(key(abil(b,x).name)));},
      bloqueiaCura:(b,s)=>S(b,s).semCura>0||foesOf(b,s).some(x=>upAt(b,x)&&hab(b,x)?.travaCura),
      /* fim da rodada de cada Pokémon */
      fim(b,s,ev){
        const q=S(b,s),m=Mo(b,s),h=H(b,s,ev,{});b.quem=null;
        if(q.anel)h.cura(1/16,s,"Aqua Ring");if(q.casca>0)q.casca--;if(q.musgo>0){q.musgo--;h.cura(1/16,s,"Mossy Barrier");}if(q.raiz)h.cura(1/16,s,"Ingrain");
        if(q.aperto){if(!upAt(b,q.aperto.por)||b.sides[q.aperto.por].active!==q.aperto.idx)q.aperto=null;else{hurt(b,s,Math.max(1,Math.floor(q.maxHp*E.part(b,s)*(q.aperto.x2||1)/16)),ev,q.aperto.nome,true);q.aperto.n--;if(q.aperto.n<=0){q.aperto=null;h.info(`${m.name} se soltou!`);}}if(q.fainted)return;}
        if(q.preso?.polvo&&api.preso(b,s)){h.st(s,"def",-1,{src:"Octolock"});h.st(s,"spd",-1,{src:"Octolock"});}
        if(q.salgado){hurt(b,s,Math.max(1,Math.floor(q.maxHp*E.part(b,s)/(typesOf(b,s).some(t=>t==="Water"||t==="Steel")?4:8))),ev,"Salt Cure",true);if(q.fainted)return;}
        if(q.xarope>0){q.xarope--;h.st(s,"spe",-1,{src:"Syrup Bomb"});}
        if(q.pesadelo){if(q.status!=="slp")q.pesadelo=null;else{h.fere(1/4,s,"Nightmare");if(q.fainted)return;}}
        if(lado(b,s).fogo>0&&!typesOf(b,s).includes("Fire")){h.fere(1/8,s,"Mar de fogo");if(q.fainted)return;}
        for(const [k,t] of [["semSom",""],["semCura","pode recuperar HP de novo"],["embargo","pode usar o item de novo"],["teleci",""],["ima","voltou ao chão"],["foco",""]])if(q[k]>0){q[k]--;if(!q[k]&&t)h.info(`${m.name} ${t}.`);}
        if(q.mira>0)q.mira--;
        if(q.abVolta&&b.turn>=q.abVolta){q.abVolta=0;q.mumia="";const o=q.tmp;if(o?.abil){b.teams[s][b.sides[s].active]={...Mo(b,s),ability:o.ability,abilityText:o.abilityText,abil:o.abil};h.info(`${m.name} recuperou a própria Ability.`);}}
        for(const r of q.resid||[]){r.t--;const v=r.f?Math.max(1,Math.floor(q.maxHp*r.f)):Math.round(r.n);if(r.k==="cura")heal(b,s,v,ev,r.nome);else hurt(b,s,v,ev,r.nome);if(q.fainted)return;}if(q.resid)q.resid=q.resid.filter(r=>r.t>0);
        if(q.firmeza&&q.hp*2<q.maxHp){q.firmeza=null;h.info(`${m.name} perdeu a guarda firme.`);}
        if(q.tipoT&&--q.tipoT.n<=0){const v=q.tipoT;q.tipoT=null;if(!m.tera&&typesOf(b,s).join()===v.posto){muda(b,s,v.antes,ev);h.info(`${m.name} voltou a ser do tipo ${typesOf(b,s).join("/")}.`);}}
        if(q.abOff&&--q.abOff.n<=0){const v=q.abOff.antes;q.abOff=null;if(semAb(Mo(b,s))){muda(b,s,v,ev);h.info(`A Ability de ${m.name} voltou!`);if(v.abil?.domain)E.invokeDomain(b,s,v.abil.domain,ev);}}
        roda(b,s,"fim",ev,null,{});if(!q.fainted)vida(b,s,ev,{},null);
      },
      fimCampo(b,ev){
        for(const s of ["p1","p2"]){const L=b.sides[s].lado;if(L)for(const k in L)if(L[k]>0){L[k]--;if(!L[k])ev.push({k:"info",text:`${LADO_FIM[k]} ${b.sides[s].name}.`});}
          const F=b.sides[s].futuro;if(F)for(let i=F.length-1;i>=0;i--){F[i].n--;if(F[i].n<=0){const f=F.splice(i,1)[0],x=[s,s+"b"].find(q=>upAt(b,q));if(x){ev.push({k:"info",text:`${Mo(b,x).name} foi atingido pelo ${f.nome}!`});const m=E.rules.typeMultiplier(f.tipo,typesOf(b,x));if(m>0)hurt(b,x,Math.max(1,Math.floor(f.dano*(m>1?1.5:m<1?.6:1))),ev,f.nome,true);else ev.push({k:"info",text:"Não teve efeito…"});}}}}
        const C=b.campo;if(C)for(const k in CAMPO_FIM)if(C[k]>0){C[k]--;if(!C[k]&&CAMPO_FIM[k])ev.push({k:"info",text:CAMPO_FIM[k]});}
      },
      futuro(b,s,t,move,ev,E0){const L=b.sides[baseOf(t)];L.futuro=L.futuro||[];if(L.futuro.length){E0.fail=true;E0.why="já há um ataque a caminho";return;}
        const m=E.rules.typeMultiplier(normT(move.type),typesOf(b,t))||1,n=E.dano(b,s,move);L.futuro.push({n:3,nome:move.name,tipo:normT(move.type),dano:Math.max(1,Math.round(n/(m>1?1.5:m<1?.6:1)))});ev.push({k:"info",text:`${Mo(b,s).name} previu um ataque: ${move.name} chega em 2 turnos!`});},
      alguemMorreu(b,s,ev){for(const x of posOf(b))if(x!==s&&upAt(b,x))roda(b,x,baseOf(x)===baseOf(s)?"aliMorreu":"inimMorreu",ev,{}, {quem:s},s);for(const x of posOf(b))if(x!==s&&upAt(b,x))roda(b,x,"alguemMorreu",ev,null, {quem:s});roda(b,s,"morreu",ev,null, {});},
      comeco(b,ev,ctx){for(const x of posOf(b))if(upAt(b,x))roda(b,x,"comeco",ev,ctx,{});api.estados(b,ev);},
      /* efeitos que valem "enquanto" algo durar: confere de novo se ligam ou desligam */
      estados(b,ev,s){for(const x of s?[s]:posOf(b))if(upAt(b,x))roda(b,x,"estado",ev,null,{});},
      indireto(b,s,src,ev){if(!CUSTO.test(String(src||""))&&upAt(b,s))roda(b,s,"indireto",ev,null,{src:String(src||"")});},
      bloqueou(b,t,ev,ctx,s){if(upAt(b,t))roda(b,t,"bloqueou",ev,ctx,{},s);},
      protegeu(b,s,ev,ctx){roda(b,s,"protegeu",ev,ctx,{});for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"inimProtegeu",ev,ctx,{},s);},
      hesitou(b,s,ev,ctx){roda(b,s,"recuou",ev,ctx,{});for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"inimRecuou",ev,ctx,{},s);},
      curouHp(b,s,ev,n){roda(b,s,"curou",ev,null,{n});for(const x of foesOf(b,s))if(upAt(b,x))roda(b,x,"curouInim",ev,null,{n},s);},
      mudouClima(b,ev){for(const x of posOf(b))if(upAt(b,x))roda(b,x,"clima",ev,null, {});api.estados(b,ev);},
      /* Seeds e Room Service: gastos quando o Terrain ou o Trick Room está valendo */
      sementes(b,x,ev){const it=itemOf(b,x);if(!it)return;const n=String(it.name).toLowerCase(),m=/^(electric|psychic|misty|grassy) seed$/.exec(n);if(m&&b.terrain?.kind===m[1]){useUpItem(b,x,ev,"reagiu ao Terrain");addStage(b,x,/electric|grassy/.test(m[1])?"def":"spd",1,ev,{src:it.name});}else if(n==="room service"&&b.trickRoom>0){useUpItem(b,x,ev,"reagiu ao Trick Room");addStage(b,x,"spe",-1,ev,{src:it.name});}},
      mudouTerreno(b,ev){for(const x of posOf(b))if(upAt(b,x)){roda(b,x,"terreno",ev,null, {});api.sementes(b,x,ev);}api.estados(b,ev);},
      vida:(b,s,ev,ctx,de)=>vida(b,s,ev,ctx,de),
      drenou(b,s,t,n,ev){return roda(b,t,"drenado",ev,null, {n},s)===true;},
      recuo:(b,s,n,ko)=>{const T=hab(b,s)||{};if(ko&&T.semRecuoKO)return 0;return T.recuo?T.recuo(n):n;},
      tomaStatus:(b,s,n)=>{const f=hab(b,s)?.danoStatus;return f?f(H(b,s,[],null),n):n;}
    };
    /* nota de um golpe de status para o computador: 0 = não adianta agora */
    function vale(h,k){
      const L=h.b.sides[baseOf(h.s)].lado||{},C=h.b.campo||{},hp=h.a.hp/h.a.maxHp,sobe=q=>[...POS,"acc","eva"].reduce((n,x)=>n+stageTotal(q,x),0),ali=!!h.ali(),bom=sobe(h.a)<4&&hp>.6;
      if(/^(splash|celebrate|hold hands|happy hour|bestow|sketch|quash|after you|ally switch|instruct|assist|snatch|ion deluge|camouflage)$/.test(k))return .1;
      const T={safeguard:L.salva>0?0:35,mist:L.nevoa>0?0:20,"lucky chant":L.sorte>0?0:20,gravity:C.gravity>0?0:15,"magic room":0,"wonder room":0,"fairy lock":5,"mud sport":typesOf(h.b,h.t).includes("Electric")&&!(C.mud>0)?50:0,"water sport":typesOf(h.b,h.t).includes("Fire")&&!(C.water>0)?50:0,
        acupressure:bom?70:5,"aqua ring":h.a.anel?0:hp>.4?80:20,ingrain:h.a.raiz?0:hp>.4?70:20,aromatherapy:h.b.sides[h.s].team.some(x=>x.status&&!x.fainted)?130:0,"heal bell":h.b.sides[h.s].team.some(x=>x.status&&!x.fainted)?130:0,refresh:h.a.status?120:0,"take heart":bom||h.a.status?150:5,purify:h.d.status&&hp<.5?200:0,
        attract:h.d.amor?0:70,block:h.d.preso?0:20,"mean look":h.d.preso?0:20,"spider web":h.d.preso?0:20,octolock:h.d.preso?0:90,"no retreat":h.a.semSaida?0:bom?200:20,"corrosive gas":itemOf(h.b,h.t)?60:0,embargo:itemOf(h.b,h.t)&&!h.d.embargo?35:0,recycle:h.a.itemGone&&h.A.item?70:0,teatime:0,"stuff cheeks":baga(itemOf(h.b,h.s))?90:0,
        transform:h.a.transformado?0:160,metronome:45,copycat:30,"mirror move":h.d.lastIdx>=0?35:0,"me first":30,mimic:15,"nature power":80,"mat block":h.a.enteredTurn===h.b.turn?40:0,"crafty shield":8,"magic coat":12,powder:typesOf(h.b,h.t).includes("Fire")?60:3,electrify:8,"court change":10,
        doodle:0,"role play":10,"skill swap":10,entrainment:10,"simple beam":15,"worry seed":15,"gastro acid":!h.T.ability||semAb(h.T)||presaAb(h.T)?0:h.T.abil?.domain?75:35,foresight:typesOf(h.b,h.t).includes("Ghost")&&!h.d.visto?40:0,"odor sleuth":typesOf(h.b,h.t).includes("Ghost")&&!h.d.visto?40:0,"miracle eye":typesOf(h.b,h.t).includes("Dark")&&!h.d.visto?40:0,"lock-on":20,"mind reader":20,telekinesis:15,"magnet rise":h.a.ima>0?0:20,"laser focus":h.a.foco>0?0:40,"dragon cheer":ali?70:0,
        grudge:hp<.3?50:3,spite:h.d.lastIdx>=0&&!h.d.disable?60:0,torment:h.d.tormento?0:35,imprison:h.a.selo?0:15,"heal block":h.d.semCura>0?0:25,nightmare:h.d.status==="slp"&&!h.d.pesadelo?150:0,"tar shot":h.d.alcatrao?0:50,"guard split":15,"power split":15,"speed swap":effStat(h.b,h.t,"spe")>effStat(h.b,h.s,"spe")*1.3?60:0,"power trick":0,"power shift":0,
        "guard swap":0,"power swap":0,"heart swap":sobe(h.d)-sobe(h.a)>1?150:0,"psych up":sobe(h.d)-sobe(h.a)>1?140:0,"topsy-turvy":sobe(h.d)>1?160:0,"psycho shift":h.a.status&&!h.d.status?150:0,stockpile:(h.a.estoque||0)<3?90:0,swallow:h.a.estoque&&hp<.6?180:0,"flower shield":0,rototiller:typesOf(h.b,h.s).includes("Grass")&&bom?130:0,"venom drench":/psn|tox/.test(h.d.status||"")?110:0,captivate:40,
        "strength sap":hp<.7?220:40,coaching:ali?120:0,"aromatic mist":ali?60:0,decorate:ali?140:0,"gear up":0,"magnetic flux":0,"spicy extract":5,"clangorous soul":bom&&hp>.7?190:0,"fillet away":bom&&hp>.8?190:0,"heal pulse":(ali?S(h.b,h.ali()).hp/S(h.b,h.ali()).maxHp:hp)<.5?220:0,"floral healing":(ali?S(h.b,h.ali()).hp/S(h.b,h.ali()).maxHp:hp)<.5?220:0,"jungle healing":hp<.6||h.a.status?170:0,"lunar blessing":hp<.6||h.a.status?170:0,
        "chilly reception":45,biorelay:bom&&!(h.a.biorelay>=h.b.turn)?165:15,"tectonic shell":h.a.casca>0?0:hp>.4?60:20,"calm current":L.calma>0?0:15,"mossy barrier":h.a.musgo>0?5:hp>.25?120:40,"magical terrain":h.b.terrain?.kind==="misty"?0:85,"aerial tag":40,"steadfast guard":hp>.6&&(h.a.firmeza?.n||0)<3?80:0,"mind partition":h.a.ultK==="mind partition"?0:40};
      return T[k]??T[k.replace(/-/g," ")]??15;
    }
    function vida(b,s,ev,ctx,de){if(!S(b,s).fainted)roda(b,s,"vida",ev,ctx||{}, {de,r:S(b,s).hp/S(b,s).maxHp},de||undefined);if(!S(b,s).fainted)roda(b,s,"estado",ev,null,{});}
    return api;
  }
  const out={monta};
  if(node)module.exports=out;else root.hhEfeitos=out;
})(typeof window!=="undefined"?window:globalThis);
