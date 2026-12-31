/* ============================================================
   V8 — Frostrine: as contas da sobrevivência, sem tela (tests/frostrine.test.cjs).
   Frio de 0 a 100. No 100 vem a hipotermia: menos 10% da Vida máxima por meia hora, até 5 vezes.
   Estado em world.frost: {preso, solta, lider, g:{0..3}, frio, hip:[fim], lenha, pano, camp, col:{}}
   ============================================================ */
(function(root){
  "use strict";
  const MIN=6e4,HIP={ate:30*MIN,max:5,corte:.1},FOGO={lenha:3,mais:2,dura:10*MIN,soma:6*MIN,teto:20*MIN,raio:5},BARRACA={pano:2,lenha:2},DORME=20*MIN,VOLTA={lenha:15*MIN,pano:60*MIN},SALA=6*36e5;
  const novo=()=>({frio:0,hip:[],lenha:0,pano:0,g:{},col:{},camp:null});
  function limpa(f){f=f&&typeof f==="object"?f:{};const n=novo();for(const k in n)if(f[k]==null)f[k]=n[k];f.frio=Math.max(0,Math.min(100,Number(f.frio)||0));f.hip=Array.isArray(f.hip)?f.hip.map(Number).filter(Boolean).slice(-HIP.max):[];f.lenha=Math.max(0,Math.min(99,f.lenha|0));f.pano=Math.max(0,Math.min(99,f.pano|0));return f;}
  /* preso até as duas coisas acontecerem: a líder cair e o Mestre abrir a névoa */
  const livre=f=>!!f.forca||!!(f.lider&&f.solta),preso=f=>!!f.preso&&!livre(f);
  /* quanto o frio anda por segundo. onde: "fora" | "ruina" | "castelo"; ~4 min ao relento de dia, ~2 na nevasca da noite */
  function ritmo({onde="fora",noite=false,nevasca=false,tempestade=false,fogo=false,brasa=false}={}){
    if(fogo)return -7;if(onde==="ruina")return -1.4;if(onde==="castelo")return .12*(brasa?.6:1);
    return .42*(noite?1.35:1)*(nevasca?1.4:1)*(tempestade?1.2:1)*(brasa?.65:1);
  }
  const vivas=(f,t=Date.now())=>f.hip.filter(q=>q>t),corte=(f,t=Date.now())=>Math.min(HIP.max,vivas(f,t).length)*HIP.corte;
  /* anda dt segundos; devolve "hipotermia" quando passa do limite */
  function passa(f,dt,o,t=Date.now()){const v=ritmo(o);f.frio=Math.max(0,Math.min(100,f.frio+v*Math.min(2,dt)));f.hip=vivas(f,t);if(f.frio>=100){f.frio=55;f.hip.push(t+HIP.ate);if(f.hip.length>HIP.max)f.hip.shift();return "hipotermia";}return "";}
  const aceso=(c,t=Date.now())=>!!c&&c.ate>t,perto=(c,map,x,y,t=Date.now())=>aceso(c,t)&&c.map===map&&Math.hypot(c.x-x,c.y-y)<=FOGO.raio;
  function acende(f,map,x,y,t=Date.now()){if(f.lenha<FOGO.lenha)return false;f.lenha-=FOGO.lenha;f.camp={map,x,y,ate:t+FOGO.dura,b:0};return true;}
  function alimenta(f,t=Date.now()){if(!f.camp||f.lenha<FOGO.mais)return false;f.lenha-=FOGO.mais;f.camp.ate=Math.min(t+FOGO.teto,Math.max(t,f.camp.ate)+FOGO.soma);return true;}
  function barraca(f,t=Date.now()){if(!aceso(f.camp,t)||f.camp.b||f.pano<BARRACA.pano||f.lenha<BARRACA.lenha)return false;f.pano-=BARRACA.pano;f.lenha-=BARRACA.lenha;f.camp.b=1;return true;}
  const dormeEm=(f,t=Date.now())=>Math.max(0,Number(f.dorme||0)+DORME-t);
  function dorme(f,t=Date.now()){if(!aceso(f.camp,t)||!f.camp.b||dormeEm(f,t))return false;f.dorme=t;f.frio=0;f.hip=vivas(f,t).slice(1);return true;}
  const colhe=(f,k,id,t=Date.now())=>{const c=k+":"+id;if((f.col[c]||0)+VOLTA[k]>t)return false;f.col[c]=t;const L=Object.entries(f.col).filter(([q,at])=>at+VOLTA[q.split(":")[0]]>t);f.col=Object.fromEntries(L);f[k]=Math.min(99,f[k]+1);return true;};
  const tem=(f,k,id,t=Date.now())=>(f.col[k+":"+id]||0)+VOLTA[k]<=t;
  const guardas=f=>[0,1,2,3].filter(i=>f.g[i]).length,trono=f=>guardas(f)===4;
  /* chance de emboscada por passo ao ar livre, depois de alguns passos de folga */
  const horda=(passos,noite)=>passos<38?0:noite?.032:.022;
  const quantos=r=>r<.30?2:r<.65?3:4;
  const semente=(t=Date.now())=>1+Math.floor(t/SALA)%9973;
  const R={HIP,FOGO,BARRACA,DORME,VOLTA,novo,limpa,livre,preso,ritmo,vivas,corte,passa,aceso,perto,acende,alimenta,barraca,dorme,dormeEm,colhe,tem,guardas,trono,horda,quantos,semente};
  root.hhFrostRegras=R;root.hhFrostSemente=root.hhFrostSemente||semente();if(typeof module!=="undefined")module.exports=R;
})(typeof window!=="undefined"?window:globalThis);
