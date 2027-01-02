/* ============================================================
   V8 — Avisos do canto da Aventura: cartão com figura, assunto, tempo e botão.
   world-engine-v8.js chama hhAvisos.monta(caixa,{…}) e usa o poe(html,botão,função,ms,{tipo,ic}).
   O assunto e a figura saem do próprio texto quando ninguém diz.
   ============================================================ */
(function(root){
  "use strict";
  /* [assunto, cor, ícone de pixel-icons-v8, quando] — vale o primeiro que servir */
  const T=[["Raid","raid","star",/^raid |para uma raid|chefe <b>/i],["Castelo","assombra","moon",/^$/],["Perigo","perigo","abyss",/hipotermia|congelando|equipe balance|cercou/i],["Batalha","luta","swords",/quer batalhar|batalhando|está vindo ajudar|outro lado da quadra/i],["Concurso","raid","medal",/concurso/i],
    ["Missão","","mail",/miss[ãa]o|volte até|volte a falar|recado do dia|: feito!|<\/b>: \d+ de \d+|<\/b> \d+\/\d+|agora volte/i],["Prêmio","premio","gift",/presente|deu <b>|dividiu com você|sua parte|ficou pronta|você pescou/i],["Cidade","cidade","house",/tem pedidos|desconto|mural/i],
    ["Acampamento","luta","it_tent2",/fogueira|barraca/i],["Tempo","info","clock",/aventura:<\/b>|chalé:<\/b>/i],["Grupo","grupo","people",/está em|foi para|está chamando|sessão|tocou aqui|dividiu 10|vai voar|vai usar|vai /i]];
  const tipoDe=(h,amigo)=>{const q=T.find(z=>z[3].test(h));return amigo&&(!q||q[0]==="Cidade")?T[T.length-1]:q||["Aviso","info","chat"];};
  const API={tipoDe,T};if(typeof module!=="undefined"&&module.exports)module.exports=API;root.hhAvisos=API;if(!root.document)return;
  API.monta=(box,{esc,sfx,amigo})=>{
    const sai=q=>{if(q._f)return;q._f=1;clearTimeout(q._t);q.classList.add("sai");setTimeout(()=>q.remove(),240);};
    function poe(html,btn,cb,ms=14000,op={}){
      const am=amigo?.(html),[n,cor,ic]=op.tipo?T.find(z=>z[0]===op.tipo)||T[T.length-1]:tipoDe(html,am),I=root.hhIcons;
      const ig=[...box.children].find(q=>q._h===html&&!q._f);if(ig){ig._n=(ig._n||1)+1;let e=ig.querySelector("em");if(!e){e=document.createElement("em");ig.querySelector("small").append(e);}e.textContent="×"+ig._n;tempo(ig,ms);return ig;}
      const q=document.createElement("div");q.className="av8 "+cor;q._h=html;q.setAttribute("role","status");q.innerHTML=`<i aria-hidden="true">${!am&&I?.has(op.ic||ic)?I.svg(op.ic||ic,40):""}</i><div><small>${esc(op.rotulo||n)}</small><p>${html}</p>${btn?`<button type="button" data-y>${esc(btn)}</button>`:""}</div><button type="button" data-n aria-label="Fechar">✕</button><u></u>`;
      if(am){const c=document.createElement("canvas");c.width=c.height=20;const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(am,6,5,20,20,0,0,20,20);q.querySelector("i").append(c);}
      q.addEventListener("click",e=>{e.stopPropagation();if(e.target.closest("[data-y]"))cb?.();if(e.target.closest("button"))sai(q);});q.addEventListener("mouseenter",()=>{clearTimeout(q._t);q._r=Math.max(1200,q._fim-Date.now());});q.addEventListener("mouseleave",()=>{q._fim=Date.now()+q._r;q._t=setTimeout(()=>sai(q),q._r);});
      box.append(q);while([...box.children].filter(z=>!z._f).length>(innerWidth<861?2:3))sai([...box.children].find(z=>!z._f));tempo(q,ms);if(btn)sfx?.("page");return q;
    }
    function tempo(q,ms){clearTimeout(q._t);q._fim=Date.now()+ms;q._t=setTimeout(()=>sai(q),ms);const u=q.querySelector("u");u.style.setProperty("--t",ms+"ms");u.replaceWith(u.cloneNode());}
    return {poe,limpa(){for(const q of [...box.children])sai(q);}};
  };
})(typeof window!=="undefined"?window:globalThis);
