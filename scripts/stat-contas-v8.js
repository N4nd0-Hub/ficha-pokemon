/* ============================================================
   V8 — Contas dos atributos para as telas de Nature e de Status. Só leitura:
   nada aqui muda a ficha. Roda no Node (tests/stat-contas.test.cjs).
   Regra da casa: 6 pontos por nível a partir do Lv. 6, no máximo +3 por atributo no
   nível e +20 por dezena. A Nature dá +1 por nível, sempre, no atributo favorecido, e
   tira 1 do ganho do outro em cada nível em que ele recebe pontos.
   ============================================================ */
(function(root){
  "use strict";
  const KEYS=["hp","atk","def","spa","spd","spe"],n=v=>Number(v)||0,zero=()=>({hp:0,atk:0,def:0,spa:0,spd:0,spe:0});
  const Q_AT=[50,76,101,126,151,176,201,226],quality=v=>Q_AT.filter(q=>v>=q).length;
  const QDS=["d4","d6","d8","d10","d12","d12+d4","d12+d6","d20"],qd=g=>g<0?"d4":QDS[Math.min(7,g+1)],media=q=>q.split("+").reduce((a,d)=>a+(Number(d.slice(1))+1)/2,0);
  const bloco=l=>{const s=Math.floor((l-1)/10)*10+1;return `${s}-${s+9}`;},soma=o=>KEYS.reduce((a,k)=>a+n(o?.[k]),0);
  const nat=p=>{const o=zero(),b=p?.natureBonus;if(b?.stat&&KEYS.includes(b.stat))o[b.stat]=n(b.amount);return o;};
  /* de onde vem cada atributo: base da espécie, Nature e pontos investidos */
  function partes(p){const N=nat(p);return KEYS.map(k=>{const base=n(p?.baseStats?.[k]),total=n(p?.stats?.[k]);return {k,base,nature:N[k],inv:total-base-N[k],total,q:quality(total)};});}
  const pontos=l=>Math.max(0,n(l)-5)*6;
  /* os atributos de hoje com outra Nature (a perda do outro só vale daqui para a frente) */
  function troca(p,z){const N=nat(p),lv=Math.max(1,Math.min(100,Math.round(n(p?.level)||1))),o={};for(const k of KEYS)o[k]=Math.max(1,n(p?.stats?.[k])-N[k]+(z?.plus===k?lv:0));return o;}
  /* um nível adiante, igual ao botão de subir de nível */
  function plano(p,l,gasto){
    const g=gasto[bloco(l)]=gasto[bloco(l)]||zero(),A=zero(),pr=p.progression||{};if(l<=5)return A;
    if(pr.auto!==false){let r=6;for(const k of pr.priorityOrder?.length?pr.priorityOrder:KEYS){const q=Math.max(0,Math.min(3,20-n(g[k]),r));A[k]=q;r-=q;}}
    else for(const k of KEYS)A[k]=Math.max(0,Math.min(n(pr.preset?.[k]),20-n(g[k])));
    for(const k of KEYS)g[k]=n(g[k])+A[k];return A;}
  /* curva do Lv. 1 ao 100: o que já foi (pelo histórico, ou estimado sem ele) e o que vem se nada mudar */
  function curva(p){
    const lv=Math.max(1,Math.min(100,Math.round(n(p.level)||1))),P=partes(p),plus=p.naturePlus||"",minus=p.natureMinus||"",H=new Map();
    for(const h of p.progression?.history||[])if(h&&n(h.level)<=lv&&n(h.level)>5)H.set(n(h.level),h);
    const ini=Object.fromEntries(P.map(q=>[q.k,q.inv]));let falta=0;for(let l=6;l<=lv;l++)if(!H.has(l))falta++;
    const veio=zero();for(const h of H.values())for(const k of KEYS){const i=n(h.invested?.[k]);veio[k]+=i>0?i-(h.natureMinus===k?1:0):0;}
    const L=[],inv=zero();
    for(let l=1;l<=lv;l++){if(l>5)for(const k of KEYS){const h=H.get(l);if(h){const i=n(h.invested?.[k]);inv[k]+=i>0?i-(h.natureMinus===k?1:0):0;}else inv[k]+=(ini[k]-veio[k])/falta;}
      L.push({l,est:l>5&&!H.has(l),v:Object.fromEntries(P.map(q=>[q.k,Math.max(0,Math.round(q.base+(falta||l<=5?inv[q.k]:inv[q.k]+ini[q.k]-veio[q.k])+(plus===q.k?l:0)))]))});}
    L[lv-1]={l:lv,est:false,hoje:1,v:Object.fromEntries(P.map(q=>[q.k,q.total]))};
    const gasto={};for(const b in p.progression?.blockSpent||{})gasto[b]={...zero(),...p.progression.blockSpent[b]};
    const v={...L[lv-1].v};for(let l=lv+1;l<=100;l++){const A=plano(p,l,gasto);for(const k of KEYS)v[k]+=Math.max(0,A[k]-(A[k]>0&&minus===k?1:0))+(plus===k?1:0);L.push({l,fut:1,v:{...v}});}
    return L;}
  /* Natures que combinam: melhoram o ataque que ele usa (ou o ponto forte) sem gastar o que importa */
  function combina(p,NATS){
    const b=p?.baseStats||{},M=(p?.moves||[]).filter(m=>m?.active&&n(m.power)>0),f=M.filter(m=>/^phys/i.test(m.category||"")).length,e=M.filter(m=>/^spec/i.test(m.category||"")).length;
    const fis=f!==e?f>e:n(b.atk)>=n(b.spa),of=fis?"atk":"spa",outro=fis?"spa":"atk",misto=f>0&&e>0,fraca=n(b.def)<=n(b.spd)?"def":"spd",forte=fraca==="def"?"spd":"def",cai=misto?fraca:outro;
    const pq=M.length?`Os golpes dele são ${misto?"mistos":fis?"físicos":"especiais"}`:`A base dele é mais ${fis?"física":"especial"}`,tanque=n(b.def)+n(b.spd)>Math.max(n(b.atk),n(b.spa))+n(b.spe);
    const acha=(x,y)=>(NATS||[]).find(q=>q.plus===x&&q.minus===y),L=[[of,cai,pq],["spe",cai,"Para agir primeiro"],[tanque?forte:fraca,cai==="def"||cai==="spd"?(tanque?outro:"spe"):cai,tanque?"Reforça a melhor defesa":"Cobre a defesa mais fraca"]];if(tanque)L.unshift(L.pop());
    return L.map(([x,y,w])=>({z:acha(x,y),w})).filter(q=>q.z);}
  const api={KEYS,Q_AT,QDS,quality,qd,media,partes,pontos,soma,troca,curva,combina,bloco};
  root.hhStatContas=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
