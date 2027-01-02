/* ============================================================
   V8 — Oponente que lê a jogada (ia: 5). Só para quem o Mestre quer impossível: hoje, o líder do Ginásio Normal.
   Na hora de decidir, a escolha de quem joga já está em b.sides.p1.pending. Ele copia a luta, responde a ESSA
   jogada de todo jeito que pode (golpe, troca, esquiva, item da bolsa), deixa a cópia correr alguns turnos e fica
   com a resposta que terminou melhor. Não mexe na sorte: dado, Precisão e crítico continuam valendo para os dois.
   hhLeitura.escolhe(b,engine,"p2",regras,bolsa,{ms,turnos}) → ação · hhLeitura.bolsa([[slug,n]…]) → itens
   ============================================================ */
(function(root){
  "use strict";
  const ITENS={"full-restore":["Full Restore",{kind:"fullRestore"}],"max-revive":["Max Revive",{kind:"reviveFull"}],"max-mushrooms":["Max Mushrooms",{kind:"stageAll",amount:1}],
    "x-attack":["X Attack",{kind:"stage",stat:"atk",amount:1}],"x-sp-atk":["X Sp. Atk",{kind:"stage",stat:"spa",amount:1}],"x-speed":["X Speed",{kind:"stage",stat:"spe",amount:1}]};
  const bolsa=L=>(L||[]).filter(([s])=>ITENS[s]).map(([slug,n])=>({slug,n,name:ITENS[slug][0],effect:ITENS[slug][1]}));
  /* cópia da luta: os Pokémon (b.teams) nunca mudam por dentro, só são trocados; o resto é copiado até o fundo */
  const fundo=(o,k)=>{if(!o||typeof o!=="object"||k==="formBase")return o;if(Array.isArray(o))return o.map(x=>fundo(x));if(o instanceof Set)return new Set(o);if(o instanceof Map)return new Map(o);const p=Object.getPrototypeOf(o);if(p&&Object.getPrototypeOf(p))return o;const r={};for(const q in o)r[q]=fundo(o[q],q);return r;};
  const copia=b=>{const r={};for(const k in b)r[k]=k==="teams"?Object.fromEntries(Object.entries(b.teams).map(([s,t])=>[s,t.slice()])):k==="events"?[]:fundo(b[k]);return r;};
  const K=m=>String(m?.name||"").toLowerCase().replace(/-/g," "),vivo=t=>!t.fainted&&t.hp>0;
  const pivo=(b,e,s)=>e.activeMon(b,s).moves.findIndex(m=>K(m)==="baton pass");
  /* ---------- quanto um golpe tira, por alto ---------- */
  const baixa=x=>String(x||"").toLowerCase();
  /* p = quem bate, D = quem leva; atk/def já com o que subiu. Conta vários acertos (Population Bomb com Loaded Dice), Technician, Facade e a folga do Truant */
  function golpe(g,p,D,R,at,df,ms){
    const c=baixa(g.category);if(c==="status"||!(g.power>0))return 0;const ab=baixa(p.ability),st=baixa(p.item?.name),ty=R.normalizeType(g.type),ft=(D.types||[]).map(R.normalizeType),h=g.fx?.hits,fis=c==="physical";let w=Number(g.power);
    if(ab==="technician"&&w<=60)w*=1.5;if(h)w*=/loaded dice/.test(st)?h.max:Math.max(h.min,Math.ceil(h.max/2));if(K(g)==="facade"&&(ms?.status||/^(flame|toxic) orb$/.test(st)))w*=2;
    let x=ft.length?R.typeMultiplier(ty,ft):1;if(!x&&/^(mind's eye|scrappy)$/.test(ab)&&/Normal|Fighting/.test(ty))x=R.typeMultiplier(ty,ft.filter(t=>t!=="Ghost"));if(x&&D.abil?.immune?.types?.has?.(ty)&&!p.abil?.breakImmune)x=0;if(x&&D.abil?.absorb?.[ty]!=null)x=0;
    const a=Math.min(340,fis?at.atk*(ab==="guts"&&(ms?.status||/^(flame|toxic) orb$/.test(st))?1.5:1):at.spa),d=fis?df.def:df.spd,pr=g.accuracy==null?1:Math.min(1,g.accuracy/100);
    return .55*w*x*((p.types||[]).map(R.normalizeType).includes(ty)?1.5:1)*(a+40)/(d+40)*pr*(ab==="truant"||g.fx?.mech?.recharge?.5:1);
  }
  /* 340: acima disso a Qualidade do atributo não sobe mais, e estágio sobrando não aumenta o dano */
  const efet=(b,e,s)=>({atk:e.effStat(b,s,"atk"),def:e.effStat(b,s,"def"),spa:e.effStat(b,s,"spa"),spd:e.effStat(b,s,"spd")});
  const danos=(b,e,s,R)=>{const o=s==="p1"?"p2":"p1",p=e.activeMon(b,s),D=e.activeMon(b,o),A=efet(b,e,s),B=efet(b,e,o),ms=e.activeState(b,s);return p.moves.map(g=>golpe(g,p,D,R,A,B,ms));};
  /* fração da Vida do outro que sai por turno */
  const pressao=(b,e,s,R)=>{const o=e.activeState(b,s==="p1"?"p2":"p1");return Math.max(0,...danos(b,e,s,R))/Math.max(1,o.hp);};
  /* quem do banco responde melhor a quem está na frente. Com "extra", já conta os atributos que vão ser passados */
  function melhor(b,e,s,R,extra=0,so=0){
    const o=s==="p1"?"p2":"p1",t=b.sides[s],ms=e.activeState(b,s),F=e.activeMon(b,o),fs=e.activeState(b,o),fe=efet(b,e,o);let m=null;
    const q=k=>1+.5*(extra?Math.max(0,e.stageTotal(ms,k)):0);
    t.team.forEach((z,i)=>{if(!vivo(z)||i===t.active)return;const p=b.teams[s][i],A={atk:p.stats.atk*q("atk"),spa:p.stats.spa*q("spa"),def:p.stats.def*q("def"),spd:p.stats.spd*q("spd")};
      const sai=Math.max(0,...p.moves.map(g=>golpe(g,p,F,R,A,fe,z)))/Math.max(1,fs.hp),leva=Math.max(0,...F.moves.map(g=>golpe(g,F,p,R,fe,A,fs)))/Math.max(1,z.hp),f=Math.min(1.2,sai)*(extra?2:1)-Math.min(1.2,leva)*(so?.3:1);if(so&&sai<.25)return;if(!m||f>m.f)m={i,f};});return m;
  }
  const subiu=(e,ms)=>Math.max(0,e.stageTotal(ms,"atk"))+Math.max(0,e.stageTotal(ms,"spa"))+Math.max(0,e.stageTotal(ms,"spe"))*.7+Math.max(0,e.stageTotal(ms,"def")+e.stageTotal(ms,"spd"))*.25;
  /* quanto a luta está boa para s: gente de pé, Vida, quem ameaça quem e o que ainda pode ser passado */
  function nota(b,e,s,R){
    if(b.phase==="end")return b.winner===s?9:-9;const o=s==="p1"?"p2":"p1";
    const lado=x=>b.sides[x].team.reduce((a,t)=>a+(vivo(t)?.5+.5*t.hp/Math.max(1,t.maxHp)-(t.status?.05:0):0),0);
    const at=x=>{const ms=e.activeState(b,x);return vivo(ms)?(R?Math.min(.5,pressao(b,e,x,R)*.6):0)+(pivo(b,e,x)>=0?Math.min(.6,subiu(e,ms)*.1):0):0;};
    return lado(s)-lado(o)+at(s)-at(o);
  }
  /* jogada rápida, para deixar a cópia correr */
  function rapida(b,e,s,R){
    const ms=e.activeState(b,s);if(b.phase==="switch"){const m=melhor(b,e,s,R,ms.baton?1:0);return m?{kind:"switch",idx:m.i}:null;}
    const v=e.view(b,s);if(v.forcedIdx!=null)return {kind:"move",idx:v.forcedIdx};if(v.lock!=null)return {kind:"move",idx:v.lock};
    const p=e.activeMon(b,s),vida=ms.hp/Math.max(1,ms.maxHp),D=danos(b,e,s,R),k=D.indexOf(Math.max(...D)),pr=D[k]/Math.max(1,e.activeState(b,s==="p1"?"p2":"p1").hp);
    if(pr<1){
      if(vida<.45){const c=p.moves.findIndex((g,i)=>(g.fx?.heal||K(g)==="rest")&&baixa(g.category)==="status"&&v.curas?.[i]!==0);if(c>=0&&Math.random()<.8)return {kind:"move",idx:c};}
      const q=pivo(b,e,s);if(q>=0&&subiu(e,ms)>=2&&(vida<.6||subiu(e,ms)>=3.5)&&melhor(b,e,s,R))return {kind:"move",idx:q};
      if(pr<.5&&vida>.6&&subiu(e,ms)<2.5){const u=p.moves.findIndex(g=>baixa(g.category)==="status"&&(g.fx?.stages?.some(x=>x.who==="self"&&x.n>0)||g.fx?.mech?.selfStages||g.fx?.mech?.curse));if(u>=0&&Math.random()<.5)return {kind:"move",idx:u};}
      if(D[k]<=0||pr<.06){const m=melhor(b,e,s,R);if(m&&m.f>.15&&!v.trapped&&Math.random()<.6)return {kind:"switch",idx:m.i};}
    }
    return {kind:"move",idx:Math.max(0,k)};
  }
  function joga(b,e,s,a){
    if(a)e.submit(b,s,a);if(b.sides[s].pending)return true;
    const L=b.phase==="switch"?b.sides[s].team.map((_,idx)=>({kind:"switch",idx})):[...e.activeMon(b,s).moves.map((_,idx)=>({kind:"move",idx})),{kind:"evade"}];
    for(const x of L){e.submit(b,s,x);if(b.sides[s].pending)return true;}return false;
  }
  function corre(b,e,s,R,turnos){
    const o=s==="p1"?"p2":"p1",fim=b.turn+turnos;
    for(let k=0;k<turnos*3&&b.phase!=="end"&&b.turn<fim;k++){for(const x of [o,s])if(e.canAct(b,x)&&!b.sides[x].pending)joga(b,e,x,rapida(b,e,x,R));e.resolve(b);b.events=[];}
    return nota(b,e,s,R);
  }
  /* tudo o que dá para responder */
  function respostas(b,e,s,B,R){
    const t=b.sides[s],L=[],ms=e.activeState(b,s),o=s==="p1"?"p2":"p1",pa=b.sides[o].pending,quem=pa?.kind==="switch"?pa.idx:b.sides[o].active,D=b.teams[o][quem],eu=e.activeMon(b,s),um={atk:100,def:100,spa:100,spd:100};
    /* ataque que não pega em quem vai estar na frente nem entra na conta */
    const inutil=g=>!!R&&baixa(g.category)!=="status"&&g.power>0&&golpe(g,eu,D,R,um,um,ms)<=0,passa=pivo(b,e,s)>=0,temPasse=b.teams[s].some((p,i)=>vivo(t.team[i])&&p.moves.some(m=>K(m)==="baton pass"));
    if(b.phase==="switch"){t.team.forEach((q,i)=>{if(vivo(q)&&i!==t.active)L.push({kind:"switch",idx:i});});return L;}
    eu.moves.forEach((g,i)=>!(inutil(g)&&eu.moves.some(x=>!inutil(x)))&&L.push({kind:"move",idx:i,...((ms.evadeStreak||0)<2?{react:true}:{})}));
    t.team.forEach((q,i)=>{if(vivo(q)&&i!==t.active)L.push({kind:"switch",idx:i});});
    if((ms.evadeStreak||0)<2)L.push({kind:"evade"});
    if(t.items)for(const it of B||[]){if(it.n<1)continue;const p=i=>L.push({kind:"item",target:i,slug:it.slug,name:it.name,effect:it.effect}),k=it.effect.kind;
      if(k==="reviveFull"){let m=-1;t.team.forEach((q,i)=>{if(q.fainted&&(m<0||b.teams[s][i].level>b.teams[s][m].level))m=i;});if(m>=0)p(m);}
      else if(k==="fullRestore"){if(vivo(ms)&&ms.hp<ms.maxHp*.7)p(t.active);let m=-1;t.team.forEach((q,i)=>{if(i!==t.active&&vivo(q)&&q.hp<q.maxHp*.45&&(m<0||q.hp/q.maxHp<t.team[m].hp/t.team[m].maxHp))m=i;});if(m>=0)p(m);}
      else if((passa||!temPasse)&&(k==="stage"?e.stageTotal(ms,it.effect.stat)<3:e.stageTotal(ms,"atk")<3))p(t.active);}
    return L;
  }
  const memo=new Map();
  const agora=()=>root.performance?.now?.()??Date.now();
  function escolhe(b,e,s,R,B,o={}){
    const ms=o.ms||350,turnos=o.turnos||4,t0=agora(),outro=s==="p1"?"p2":"p1";
    let L=respostas(b,e,s,B,R).map(a=>({a,n:0,v:0}));if(!L.length)return null;if(L.length===1)return L[0].a;
    /* passando o bastão: entra quem aproveita */
if(b.phase==="switch"&&e.activeState(b,s).baton&&subiu(e,e.activeState(b,s))>=1){const h=melhor(b,e,s,R,1);if(h)return {kind:"switch",idx:h.i};}
    /* sem enrolação: trocar e esquivar custam, e custam mais a cada turno sem ninguém cair; o golpe que machuca vale mais */
    const pe=["p1","p2"].reduce((a,x)=>a+b.sides[x].team.filter(vivo).length,0),M=memo.get(b.id+s)||{pe,t:b.turn};if(M.pe!==pe||M.t>b.turn){M.pe=pe;M.t=b.turn;}if(memo.size>4)memo.clear();memo.set(b.id+s,M);
    const calmo=b.turn-M.t,pressa=Math.max(0,Math.min(1,(calmo-5)/12)),ferve=b.phase==="switch"?[]:danos(b,e,s,R),hp=Math.max(1,e.activeState(b,outro).hp),viva=b.sides[outro].pending?.kind!=="switch";
    /* batendo em parede: quem do banco abre caminho */
    const fura=pressa>0&&b.phase!=="switch"&&Math.max(0,...ferve)/hp<.25?melhor(b,e,s,R,0,1):null;
    if(b.phase!=="switch")for(const x of L){const k=x.a.kind;x.custo=k==="evade"?.07+pressa*.5:k==="switch"?.05+pressa*.25:k==="move"&&!ferve[x.a.idx]?pressa*.12:0;if(k==="switch"&&fura&&x.a.idx===fura.i)x.custo-=.05+pressa*.9;if(k==="move"&&viva)x.custo-=Math.min(1,ferve[x.a.idx]/hp)*(.08+pressa*.5);}
    const val=x=>x.v/Math.max(1,x.n)-(x.custo||0);
    const uma=x=>{
      const c=copia(b);c.sides[s].pending=null;e.submit(c,s,x.a);if(!c.sides[s].pending)return false;
      if(e.canAct(c,outro)&&!c.sides[outro].pending&&(c.phase!=="switch"||c.sides[outro].needSwitch))joga(c,e,outro,rapida(c,e,outro,R));
      e.resolve(c);c.events=[];x.v+=corre(c,e,s,R,turnos);x.n++;return true;};
    for(let r=0;r<(o.max||60);r++){
      L=L.filter(x=>{try{return uma(x);}catch(err){x.erros=(x.erros||0)+1;return x.erros<3;}});if(!L.length)return null;
      if(r>=3&&r%3===0&&L.length>2){L.sort((x,y)=>val(y)-val(x));L=L.slice(0,Math.max(2,Math.ceil(L.length*.6)));}
      if(r>=4&&agora()-t0>ms)break;
    }
    L.sort((x,y)=>val(y)-val(x));api.rodadas=L[0].n;return L[0].a;
  }
  const api={rodadas:0,escolhe,bolsa,copia,nota,respostas,ITENS};root.hhLeitura=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
