/* =========================================================================
   Fichas dos jogadores nas mãos do Mestre — V8
   hhFichas: baixar o .json de um jogador ou de todos (num .zip), abrir a
   ficha numa aba separada e pegar o código de recuperação.
   Na aba separada (?verficha), busca a ficha da nuvem e mostra a faixa.
   ========================================================================= */
(()=>{
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),toast=m=>{try{showToast(m);}catch(e){}};
  const rpc=(f,a)=>window.hhMesa.rpc(f,a),V=window.hhVerFicha;
  const cred=()=>V?{p_code:V.gm.code,p_gm:V.gm.gm}:{p_code:window.hhMesa?.state?.gmCode,p_gm:window.hhMesa?.state?.gm};
  const pega=async id=>{const r=await rpc("hh_gm_sheet",{...cred(),p_player:id});if(!r)throw new Error("Jogador não está mais na mesa.");if(!validSavedState(r.sheet))throw new Error(`${r.name} ainda não enviou a ficha completa para a nuvem.`);return r;};
  const arq=r=>{const n=String(r.name||"jogador").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"jogador";let t="";try{t=portableTrainerExportFileName(r.sheet).replace(/^pokemon-v5-/,"");}catch(e){t="ficha.json";}return `${n}_${t}`;};
  function salva(blob,nome){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12e4);}
  const texto=s=>JSON.stringify(s,null,2);
  /* .zip simples, sem compressão */
  function zip(L){
    const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?3988292384^n>>>1:n>>>1;return n;}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^c>>>8;return ~c>>>0;},enc=new TextEncoder(),out=[],dir=[];let p=0;const d=new Date(),hm=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,dt=d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate();
    for(const [nome,txt] of L){const n=enc.encode(nome),b=enc.encode(txt),c=crc(b);
      const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(10,hm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);
      const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,2048,true);e.setUint16(12,hm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,b.length,true);e.setUint32(24,b.length,true);e.setUint16(28,n.length,true);e.setUint32(42,p,true);
      out.push(h.buffer,n,b);dir.push(e.buffer,n);p+=30+n.length+b.length;}
    const t=dir.reduce((a,x)=>a+x.byteLength,0),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,L.length,true);f.setUint16(10,L.length,true);f.setUint32(12,t,true);f.setUint32(16,p,true);
    return new Blob([...out,...dir,f.buffer],{type:"application/zip"});
  }
  const hoje=()=>{const d=new Date(),q=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${q(d.getMonth()+1)}-${q(d.getDate())}`;};
  window.hhFichas={
    async baixa(id){const r=await pega(id);salva(new Blob([texto(r.sheet)],{type:"application/json;charset=utf-8"}),arq(r));return r;},
    async baixaTodas(ids){const L=[],falta=[];for(const p of ids){try{const r=await pega(p.id);let n=arq(r),k=2;while(L.some(x=>x[0]===n))n=arq(r).replace(/\.json$/,`-${k++}.json`);L.push([n,texto(r.sheet)]);}catch(e){falta.push(p.name);}}
      if(!L.length)throw new Error("Nenhum jogador enviou a ficha completa ainda.");salva(zip(L),`fichas-da-mesa-${hoje()}.zip`);return {n:L.length,falta};},
    async codigo(id){return (await rpc("hh_gm_player_code",{...cred(),p_player:id})).code;},
    link:id=>`${location.pathname}?verficha=${encodeURIComponent(id)}`,zip
  };

  /* ---------- a aba separada ---------- */
  if(!V)return;
  const bar=document.createElement("section");bar.className="vf-bar";bar.setAttribute("aria-label","Ficha aberta pelo Mestre");document.body.prepend(bar);let R=null,busy=false;
  const hora=t=>{const d=new Date(t);return Number.isNaN(+d)?"":d.toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});};
  const pinta=(err="")=>{bar.innerHTML=`<div><b>${err?"Não deu para abrir":R?`Ficha de ${esc(R.name)}`:"Abrindo a ficha…"}</b><small>${err?esc(err):R?`Cópia da nuvem de ${hora(R.updatedAt)}. O que você mudar aqui não chega ao jogador.`:"Buscando na nuvem."}</small></div><nav>${R?`<button type="button" data-vf="json">Baixar .json</button>`:""}<button type="button" data-vf="nova" ${busy?"disabled":""}>Buscar de novo</button><button type="button" data-vf="fecha">Fechar</button></nav>`;};
  async function abre(forca){
    busy=true;pinta();
    try{if(!V.gm.gm)throw new Error("Este navegador não está conectado como Mestre. Entre em Mesa, na aba Sou o Mestre, e abra de novo.");
      const r=await pega(V.id);if(forca||!V.carregada()){applyRestoredLocalState(r.sheet);await flushLocalSave({reason:"Ficha aberta pelo Mestre"});V.marca();}
      R=r;document.title=`${r.name} · ficha aberta pelo Mestre`;busy=false;pinta();
    }catch(e){busy=false;pinta(e.message||String(e));}
  }
  bar.addEventListener("click",e=>{const k=e.target.closest("[data-vf]")?.dataset.vf;if(!k)return;
    if(k==="fecha"){window.close();setTimeout(()=>{location.href=location.pathname;},150);}
    else if(k==="nova"){if(!R||confirm("Buscar a ficha mais nova? O que você mudou nesta aba se perde."))abre(true);}
    // baixa o que está na tela, com as mudanças feitas aqui
    else if(k==="json"){const s=JSON.parse(JSON.stringify(state));salva(new Blob([texto(s)],{type:"application/json;charset=utf-8"}),arq({name:R.name,sheet:s}));toast("JSON baixado.");}});
  pinta();let n=0;const espera=setInterval(()=>{if(localSaveLoading&&++n<100)return;clearInterval(espera);abre(false);},100);
})();
