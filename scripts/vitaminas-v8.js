/* ============================================================
   V8 — Vitaminas, Penas e Exp. Candy: quanto cada uma vale e os limites.
   Vitamina: +5 no atributo. Pena: +1. Somadas, até +15 por atributo e +30 por Pokémon.
   Exp. Candy: PPg conforme o tamanho; a reserva guarda até 15 e nada é gasto à toa.
   Os pontos ficam em p.vitaminas e não entram na conta dos 6 por nível.
   Roda no Node (tests/vitaminas.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const n=v=>Math.max(0,Math.round(Number(v)||0)),POR=15,TOTAL=30,PPG=15,KEYS=["hp","atk","def","spa","spd","spe"],NOME={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Ataque Especial",spd:"Defesa Especial",spe:"Velocidade"};
  const VIT={"hp-up":"hp",protein:"atk",iron:"def",calcium:"spa",zinc:"spd",carbos:"spe"},PENA={"health-wing":"hp","muscle-wing":"atk","resist-wing":"def","genius-wing":"spa","clever-wing":"spd","swift-wing":"spe"},CANDY={"exp-candy-xs":1,"exp-candy-s":2,"exp-candy-m":3,"exp-candy-l":5,"exp-candy-xl":8};
  /* doces e mochis dos jogos novos, com o mesmo teto */
  const DOCE={};for(const [a,m,k] of [["health","health","hp"],["mighty","muscle","atk"],["tough","resist","def"],["smart","genius","spa"],["courage","clever","spd"],["quick","swift","spe"]]){DOCE[a+"-candy"]=[k,1];DOCE[a+"-candy-l"]=[k,3];DOCE[a+"-candy-xl"]=[k,5];DOCE[m+"-mochi"]=[k,3];}
  /* os nomes novos dos jogos (health-feather) valem o mesmo item */
  const slugDe=s=>{s=String(s||"");const w=s.replace(/-feather$/,"-wing");return PENA[w]||w==="pretty-wing"?w:s;};
  const spec=s=>{s=slugDe(s);return VIT[s]?{kind:"vitamina",stat:VIT[s],amount:5}:PENA[s]?{kind:"vitamina",stat:PENA[s],amount:1}:DOCE[s]?{kind:"vitamina",stat:DOCE[s][0],amount:DOCE[s][1]}:CANDY[s]?{kind:"ppg",amount:CANDY[s]}:null;};
  const texto=s=>{const q=spec(s);return !q?"":q.kind==="ppg"?`Dá ${q.amount} PPg ao Pokémon.`:`Aumenta ${NOME[q.stat]} em ${q.amount}, para sempre. Vitaminas e Penas somam até ${POR} por atributo e ${TOTAL} por Pokémon.`;};
  const tem=(p,k)=>Math.min(POR,n(p?.vitaminas?.[k])),soma=p=>KEYS.reduce((a,k)=>a+tem(p,k),0);
  const pts=v=>`${v} ponto${v===1?"":"s"}`;
  /* confere antes de gastar: devolve o motivo quando não dá */
  function erro(p,q){
    const nome=p?.name||"O Pokémon";
    if(q.kind==="ppg"){const c=PPG-n(p?.currentPpg);return c<=0?`${nome} já está com a reserva cheia (${PPG} PPg). Suba um nível antes.`:c<q.amount?`Só cabe${c===1?"":"m"} ${c} PPg na reserva de ${nome}. Suba um nível antes.`:"";}
    if(p?.gimmicks?.mega?.active||p?.gimmicks?.dynamax?.active)return `Desfaça a transformação de ${nome} antes de usar.`;
    const a=POR-tem(p,q.stat),b=TOTAL-soma(p);
    if(b<=0)return `${nome} já recebeu todos os ${TOTAL} pontos de Vitaminas e Penas.`;
    if(a<=0)return `${NOME[q.stat]} já recebeu os ${POR} pontos de Vitaminas e Penas.`;
    const c=Math.min(a,b);return c<q.amount?`Só cabe${c===1?"":"m"} mais ${pts(c)}. Use Penas para completar.`:"";
  }
  /* muda a ficha e devolve a frase, ou {erro} sem mexer em nada */
  function usa(p,q){
    const e=erro(p,q);if(e)return {erro:e};
    if(q.kind==="ppg"){p.currentPpg=n(p.currentPpg)+q.amount;return {ok:`${p.name} ganhou ${q.amount} PPg (${p.currentPpg} de ${PPG}).`,curto:`+${q.amount} PPg`};}
    const k=q.stat;p.vitaminas={...(p.vitaminas||{}),[k]:tem(p,k)+q.amount};p.stats[k]=(Number(p.stats[k])||0)+q.amount;
    if(k==="hp"){p.maxHp=Math.max(1,(Number(p.maxHp)||0)+q.amount);if(Number(p.currentHp)>0)p.currentHp=Number(p.currentHp)+q.amount;}
    return {ok:`${p.name}: +${q.amount} de ${NOME[k]} (${tem(p,k)} de ${POR} neste atributo).`,curto:`+${q.amount} ${NOME[k]}`};
  }
  const resumo=(p,q)=>q.kind==="ppg"?`${n(p?.currentPpg)}/${PPG} PPg`:`${tem(p,q.stat)}/${POR}`;
  const api={VIT,PENA,CANDY,POR,TOTAL,NOME,slugDe,spec,texto,tem,soma,erro,usa,resumo};
  if(typeof module==="object"&&module.exports)module.exports=api;
  root.hhVitaminas=api;
  /* o catálogo passa a dizer o que cada um faz */
  if(root.document)for(const M of [typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"?BAG_CONSUMABLE_BY_SLUG:null,typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG:null])if(M)for(const s of [VIT,PENA,DOCE,CANDY].flatMap(Object.keys)){const i=M.get(s);if(i)i.description=texto(s);}
})(typeof window!=="undefined"?window:globalThis);
