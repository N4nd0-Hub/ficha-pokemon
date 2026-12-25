/* ============================================================
   V8 — Torneio da quadra do Chalé: as contas, sem tela nem rede.
   Tudo fica no estado da mesa: s.torneio (o de agora), s.credito (dinheiro de
   aposta a receber), s.temporada (pontos do mês), s.cinto e s.hall.
   Jogador é o nome (até 18 letras), como no placar da quadra.
   ============================================================ */
(function(root){
  "use strict";
  const N=v=>String(v||"").trim().slice(0,18),MIN=2,MAX=8,APOSTA=[100,250,500,1000,2000],PTS=[10,6,3,1];
  const mes=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  const cria=(nome,f,por)=>({id:Date.now().toString(36),nome:String(nome||"").trim().slice(0,30)||"Torneio da Quadra",f:[1,3,6].includes(+f)?+f:3,por:N(por),st:"insc",ins:[N(por)],jogos:[],ap:{},at:Date.now()});
  const inscreve=(t,n)=>{n=N(n);if(t?.st!=="insc"||!n||t.ins.includes(n)||t.ins.length>=MAX)return false;t.ins.push(n);return true;};
  const sai=(t,n)=>{n=N(n);if(t?.st!=="insc"||!t.ins.includes(n))return false;t.ins=t.ins.filter(q=>q!==n);return true;};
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
  /* aposta: paga o dobro. Não vale no próprio jogo, e só uma por jogo */
  function aposta(s,r,j,n,em,val){const t=s.torneio,g=t?.jogos?.[r]?.[j],k=chave(r,j);n=N(n);em=N(em);if(t?.st!=="on"||!g||g.v||!g.a||!g.b||g.a===n||g.b===n||![g.a,g.b].includes(em)||!APOSTA.includes(+val)||t.ap[k]?.[n])return false;t.ap[k]=t.ap[k]||{};t.ap[k][n]={em,val:+val};return true;}
  function temporada(s,m=mes()){if(s.temporada?.m!==m){const v=s.temporada,L=Object.entries(v?.pts||{}).sort((a,b)=>b[1]-a[1]);if(L.length)s.hall=[{m:v.m,n:L[0][0],p:L[0][1]},...(s.hall||[])].slice(0,12);s.temporada={m,pts:{}};}return s.temporada;}
  /* resultado de um jogo; wo = decidido fora da quadra: aposta volta sem lucro */
  function vence(s,r,j,n,wo=false,m){
    const t=s.torneio,g=t?.jogos?.[r]?.[j];n=N(n);if(t?.st!=="on"||!g||g.v||!g.a||!g.b||(n!==g.a&&n!==g.b))return false;g.v=n;if(wo)g.wo=1;
    for(const [q,a] of Object.entries(t.ap[chave(r,j)]||{}))credita(s,q,wo?a.val:a.em===n?a.val*2:0);
    if(r<t.jogos.length-1){sobe(t,r,j);return true;}
    t.st="fim";t.camp=n;t.vice=g.a===n?g.b:g.a;t.fim=Date.now();const T=temporada(s,m),semi=(t.jogos[t.jogos.length-2]||[]).filter(q=>!q.wo||q.b).map(q=>q.v===q.a?q.b:q.a).filter(Boolean);
    for(const q of t.ins)T.pts[q]=(T.pts[q]||0)+(q===n?PTS[0]:q===t.vice?PTS[1]:semi.includes(q)?PTS[2]:PTS[3]);
    s.cinto=s.cinto?.n===n?{...s.cinto,def:Number(s.cinto.def||0)+1}:{n,at:Date.now(),def:0};s.campeoes=[{n,t:t.nome,at:Date.now()},...(s.campeoes||[])].slice(0,20);return true;
  }
  function cancela(s){const t=s.torneio;if(!t||t.st==="fim")return false;for(const [k,L] of Object.entries(t.ap||{})){const [r,j]=k.split("-");if(!t.jogos[r]?.[j]?.v)for(const q in L)credita(s,q,L[q].val);}delete s.torneio;return true;}
  const API={N,MIN,MAX,APOSTA,PTS,mes,cria,inscreve,sai,comeca,FASE,chave,abertos,meu,par,aposta,vence,cancela,temporada};
  root.hhTorneioRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
