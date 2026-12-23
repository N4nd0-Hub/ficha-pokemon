/* =========================================================================
   V8 — Contas das mudanças do Mestre (usadas pelo painel e pela ficha)
   Investimento = atributo atual − base − bônus de Nature. É ele que precisa
   sobreviver quando o Mestre troca a versão de um Pokémon.
   ========================================================================= */
(function(root){
  "use strict";
  const KEYS=["hp","atk","def","spa","spd","spe"];
  const n=v=>Number(v||0);
  const nat=(p,k)=>p?.natureBonus&&p.natureBonus.stat===k?n(p.natureBonus.amount):0;
  /* pontos investidos (sem a Nature); nunca negativo */
  const investOf=p=>Object.fromEntries(KEYS.map(k=>[k,Math.max(0,n(p?.stats?.[k])-n(p?.baseStats?.[k])-nat(p,k))]));
  const sum=o=>KEYS.reduce((a,k)=>a+n(o?.[k]),0);
  /* a progressão dá 6 pontos por nível a partir do Lv. 6 */
  const expected=level=>Math.max(0,n(level)-5)*6;
  /* atributos com uma base nova, mantendo investimento e Nature */
  function totals(p,base,invest){const inv=invest||investOf(p);return Object.fromEntries(KEYS.map(k=>[k,Math.max(1,n(base?.[k])+n(inv[k])+nat(p,k))]));}
  /* muda os atributos e ajusta o HP: cheio continua cheio, ferido mantém o dano que levou */
  function setStats(p,stats){
    const oldMax=Math.max(1,n(p.maxHp)||n(p.stats?.hp)||1),cur=n(p.currentHp),max=Math.max(1,n(stats.hp));
    p.stats={...stats};p.maxHp=max;
    p.currentHp=cur>=oldMax?max:cur<=0?0:Math.max(1,Math.min(max,max-(oldMax-cur)));
    return p;
  }
  const mkey=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"");
  /* golpes depois da troca: os equipados continuam equipados e na mesma ordem.
     Se a versão nova traz o mesmo golpe (e o nível permite), vale o texto novo. */
  function mergeMoves(before,after,level){
    const rest=[...(after||[])],top=[];
    for(const o of (before||[]).filter(m=>m&&m.active)){
      const i=rest.findIndex(m=>mkey(m.name)===mkey(o.name)),x=i>=0?rest.splice(i,1)[0]:null;
      const lv=n(x?.learnLevel??x?.requiredLevel);
      top.push(x&&lv<=n(level)?{...x,id:o.id||x.id,active:true}:{...o,active:true});
    }
    // golpes que o jogador ensinou à mão e que a troca tiraria da lista
    const have=new Set([...top,...rest].map(m=>mkey(m.name)));
    const own=(before||[]).filter(m=>m&&!m.active&&!m.systemIntegratedSpecies&&!m.autoLearnset&&!have.has(mkey(m.name)));
    return [...top,...rest.map(m=>({...m,active:false})),...own];
  }
  const api={KEYS,nat,investOf,sum,expected,totals,setStats,mergeMoves};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.hhGmPatch=api;
})(typeof window!=="undefined"?window:globalThis);
