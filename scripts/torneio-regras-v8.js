/* ============================================================
   V8 — Torneio da quadra do Chalé: as contas, sem tela nem rede.
   Tudo fica no estado da mesa: s.torneio (o de agora), s.credito (dinheiro de
   aposta a receber), s.temporada (pontos do mês), s.cinto e s.hall.
   Jogador é o nome (até 18 letras), como no placar da quadra.
   ============================================================ */
(function(root){
  "use strict";
  const N=v=>String(v||"").trim().slice(0,18),MIN=2,MAX=8,
    /* formatos: 1, 3 e 6 são simples; acima de 20 é luta em dupla com aquele número de Pokémon */
    FMT={1:"1 contra 1",3:"3 contra 3",6:"Time todo",22:"Dupla com 2",24:"Dupla com 4",26:"Dupla, time todo"},dupla=f=>+f>20,APOSTA=[100,250,500,1000,2000],
    /* valores de aposta pela dificuldade do bot mais forte do jogo (0 = só jogadores) */
    FICHAS={0:APOSTA,1:APOSTA,2:[250,500,1000,2000,5000],3:[500,1000,2000,5000,10000],4:[1000,2000,5000,10000,25000]},
    /* quanto paga: contra bot, depende de quão difícil ele é; entre bots, da diferença de força (o sorteio usa a mesma chance) */
    PAGA={1:{j:1.3,b:4},2:{j:1.6,b:2.6},3:{j:2,b:2},4:{j:3,b:1.5}},CHANCE=[.5,.66,.8,.88],PTS=[10,6,3,1];
  const mes=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  const cria=(nome,f,por)=>({id:Date.now().toString(36),nome:String(nome||"").trim().slice(0,30)||"Torneio da Quadra",f:FMT[+f]?+f:3,por:N(por),st:"insc",ins:[N(por)],jogos:[],ap:{},at:Date.now()});
  const inscreve=(t,n)=>{n=N(n);if(t?.st!=="insc"||!n||t.ins.includes(n)||t.ins.length>=MAX)return false;t.ins.push(n);return true;};
  const sai=(t,n)=>{n=N(n);if(t?.st!=="insc"||!t.ins.includes(n))return false;t.ins=t.ins.filter(q=>q!==n);return true;};
  const bot=(t,n)=>Number(t?.bots?.[n]||0);
  const botEntra=(t,n,d)=>{n=N(n);if(t?.st!=="insc"||!n||![1,2,3,4].includes(+d)||t.ins.includes(n)||t.ins.length>=MAX)return false;t.bots=t.bots||{};t.bots[n]=+d;t.ins.push(n);return true;};
  const botSai=(t,n)=>{if(!bot(t,n)||!sai(t,n))return false;delete t.bots[N(n)];return true;};
  /* chance de A num jogo entre bots */
  const chance=(t,a,b)=>{const x=bot(t,a),y=bot(t,b),c=CHANCE[Math.min(3,Math.abs(x-y))];return x>=y?c:1-c;};
  const fichas=(t,g)=>FICHAS[Math.max(bot(t,g.a),bot(t,g.b))]||APOSTA;
  /* multiplicador da aposta em "em" */
  function paga(t,g,em){const x=bot(t,g.a),y=bot(t,g.b);if(!x&&!y)return 2;
    if(x&&y){const p=em===g.a?chance(t,g.a,g.b):1-chance(t,g.a,g.b);return Math.max(1.1,Math.floor(10/p)/10);}
    return PAGA[x||y][bot(t,em)?"b":"j"];}
  /* os dois são bots: o jogo é sorteado pela chance de cada um */
  function rola(s,r,j,rnd=Math.random){const t=s.torneio,g=t?.jogos?.[r]?.[j];if(!g||g.v||!bot(t,g.a)||!bot(t,g.b))return "";const n=rnd()<chance(t,g.a,g.b)?g.a:g.b;return vence(s,r,j,n)?n:"";}
  /* sorteio: quem fica sem par na primeira fase passa direto, e nunca há dois sem par no mesmo jogo */
  function comeca(t,rnd=Math.random){
    if(t?.st!=="insc"||t.ins.length<MIN)return false;const L=t.ins.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
    let z=1;while(z<L.length)z*=2;const m=z/2,a=L.slice(0,m),b=L.slice(m);t.jogos=[Array.from({length:m},(_,i)=>({a:a[i],b:b[i]||"",v:""}))];
    /* espalha os que passam direto pelos dois lados da chave */
    const ord=[];for(let i=0;i<m;i++)ord.push(i%2?m-1-(i>>1):i>>1);const J=t.jogos[0].slice();ord.forEach((p,i)=>{t.jogos[0][p]=J[i];});
    for(let q=m/2;q>=1;q/=2)t.jogos.push(Array.from({length:q},()=>({a:"",b:"",v:""})));t.st="on";t.jogos[0].forEach((g,i)=>{if(!g.b){g.v=g.a;g.wo=1;sobe(t,0,i);}});return true;
  }
  const sobe=(t,r,j)=>{const p=t.jogos[r+1]?.[j>>1];if(p)p[j%2?"b":"a"]=t.jogos[r][j].v;};
  const chave=(r,j)=>r+"-"+j,FASE=(t,r)=>["Final","Semifinal","Quartas de final"][t.jogos.length-1-r]||"Primeira fase";
  const abertos=t=>{const o=[];if(t?.st==="on")t.jogos.forEach((L,r)=>L.forEach((g,j)=>{if(g.a&&g.b&&!g.v)o.push({r,j,...g});}));return o;};
  const meu=(t,n)=>abertos(t).find(g=>g.a===N(n)||g.b===N(n))||null,par=(t,a,b)=>abertos(t).find(g=>[g.a,g.b].sort().join("|")===[N(a),N(b)].sort().join("|"))||null;
  const credita=(s,n,v)=>{if(v>0){s.credito=s.credito||{};s.credito[n]=Math.round(Number(s.credito[n]||0)+v);}};
  /* aposta: entre jogadores paga o dobro e ninguém aposta no próprio jogo; contra bot, quem luta pode apostar só em si. Uma por jogo */
  function aposta(s,r,j,n,em,val){const t=s.torneio,g=t?.jogos?.[r]?.[j],k=chave(r,j);n=N(n);em=N(em);if(t?.st!=="on"||!g||g.v||!g.a||!g.b||![g.a,g.b].includes(em)||!fichas(t,g).includes(+val)||t.ap[k]?.[n])return false;if((g.a===n||g.b===n)&&(em!==n||!bot(t,g.a===n?g.b:g.a)))return false;t.ap[k]=t.ap[k]||{};t.ap[k][n]={em,val:+val,x:paga(t,g,em)};return true;}
  function temporada(s,m=mes()){if(s.temporada?.m!==m){const v=s.temporada,L=Object.entries(v?.pts||{}).sort((a,b)=>b[1]-a[1]);if(L.length)s.hall=[{m:v.m,n:L[0][0],p:L[0][1]},...(s.hall||[])].slice(0,12);s.temporada={m,pts:{}};}return s.temporada;}
  /* resultado de um jogo; wo = decidido fora da quadra: aposta volta sem lucro */
  function vence(s,r,j,n,wo=false,m){
    const t=s.torneio,g=t?.jogos?.[r]?.[j];n=N(n);if(t?.st!=="on"||!g||g.v||!g.a||!g.b||(n!==g.a&&n!==g.b))return false;g.v=n;if(wo)g.wo=1;
    for(const [q,a] of Object.entries(t.ap[chave(r,j)]||{}))credita(s,q,wo?a.val:a.em===n?a.val*(a.x||2):0);
    if(r<t.jogos.length-1){sobe(t,r,j);return true;}
    t.st="fim";t.camp=n;t.vice=g.a===n?g.b:g.a;t.fim=Date.now();const T=temporada(s,m),semi=(t.jogos[t.jogos.length-2]||[]).filter(q=>!q.wo||q.b).map(q=>q.v===q.a?q.b:q.a).filter(Boolean);
    for(const q of t.ins)if(!bot(t,q))T.pts[q]=(T.pts[q]||0)+(q===n?PTS[0]:q===t.vice?PTS[1]:semi.includes(q)?PTS[2]:PTS[3]);
    if(bot(t,n))return true; // bot não leva o cinturão nem pontua na temporada
    s.cinto=s.cinto?.n===n?{...s.cinto,def:Number(s.cinto.def||0)+1}:{n,at:Date.now(),def:0};s.campeoes=[{n,t:t.nome,at:Date.now()},...(s.campeoes||[])].slice(0,20);return true;
  }
  function cancela(s){const t=s.torneio;if(!t||t.st==="fim")return false;for(const [k,L] of Object.entries(t.ap||{})){const [r,j]=k.split("-");if(!t.jogos[r]?.[j]?.v)for(const q in L)credita(s,q,L[q].val);}delete s.torneio;return true;}
  const API={FMT,dupla,N,MIN,MAX,APOSTA,FICHAS,PTS,bot,botEntra,botSai,chance,fichas,paga,rola,mes,cria,inscreve,sai,comeca,FASE,chave,abertos,meu,par,aposta,vence,cancela,temporada};
  root.hhTorneioRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
