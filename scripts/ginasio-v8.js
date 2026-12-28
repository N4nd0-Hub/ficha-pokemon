/* ============================================================
   V8 — Ginásios da Aventura. Por enquanto, Sylphora (Sylvana, tipo Grass).
   Primeiro desafio: time fixo, até o Lv. 16. Depois de vencer, abre o modo
   Implacável: seis Pokémon do Lv. 65 ao 100, conforme a Equipe de quem desafia.
   Mapa: syl-ginasio (world-maps-helikon.js). Batalha: arena-online-v7.js.
   explore-v7.js chama hhGinasio(ctx), como faz com o Coliseu.
   ============================================================ */
(function(root){
  "use strict";
  /* time: [espécie, nível (1º desafio) ou diferença do nível-base (Implacável), Ability, item, estilo, golpes] */
  const L={sylvana:{n:"Sylvana",t:"Líder do Ginásio de Sylphora",ty:"Grass",cena:"arvore",mapa:"syl-ginasio",
    um:[["cherubi",13,"Chlorophyll","","special","magical-leaf,leech-seed,tackle,growth"],["shroomish",14,"Effect Spore","","tank","mega-drain,headbutt,stun-spore,leech-seed"],["roselia",15,"Poison Point","","special","mega-drain,acid,magical-leaf,stun-spore"],["tropius",16,"Chlorophyll","Sitrus Berry","bruiser","razor-leaf,gust,stomp,growth"]],
    imp:[["whimsicott",-1,"Prankster","Focus Sash","speedy","moonblast,giga-drain,leech-seed,stun-spore"],["ferrothorn",-1,"Iron Barbs","Leftovers","tank","power-whip,gyro-ball,leech-seed,stealth-rock"],["breloom",0,"Technician","Life Orb","attacker","bullet-seed,mach-punch,rock-tomb,spore"],["rillaboom",0,"Grassy Surge","Miracle Seed","attacker","wood-hammer,knock-off,drain-punch,u-turn"],["venusaur",0,"Chlorophyll","Black Sludge","special","sludge-bomb,giga-drain,earth-power,sleep-powder"],["tsareena",2,"Queenly Majesty","Assault Vest","bruiser","trop-kick,high-jump-kick,play-rough,triple-axel"]],
    oi:["Chegou até aqui em cima? Então a Árvore gostou de você.","Eu sou a Sylvana. Cuido deste Ginásio e de tudo que cresce nele."],
    volta:["Olha só quem voltou! Da outra vez eu estava só regando.","Agora eu vou podar."],
    vence:["Ah! Você passou por mim como vento de primavera.","Gostei. Volte quando quiser me ver sem segurar nada."],venceI:["Nem a tempestade derrubou você… Que raízes!","Você venceu o meu Implacável. Pouca gente pode dizer isso."],
    perde:["Raiz curta não segura árvore alta. Treine e suba de novo."],perdeI:["Eu avisei que ia podar. Descanse, cresça e volte."]}};
  /* nível-base do Implacável: fica entre a média e o mais forte da Equipe, de 65 a 100 */
  const base=niv=>{const n=niv.map(Number).filter(v=>v>0);if(!n.length)return 65;const m=n.reduce((a,b)=>a+b,0)/n.length;return Math.max(65,Math.min(100,Math.round((m+Math.max(...n))/2)+1));};
  const time=(k,modo,niv)=>{const b=base(niv);return L[k][modo].map(([sp,lv,ab,it,es,mv])=>({sp,ab,it,es,mv:mv.split(","),lv:modo==="um"?lv:Math.max(65,Math.min(100,b+lv))}));};
  const premio=(modo,lv)=>modo==="um"?3200:lv*400;
  root.hhGinasioData={L,base,time,premio};
  if(typeof module!=="undefined")module.exports=root.hhGinasioData;
  if(!root.document)return;

  root.hhGinasio=function(c){
    const W=()=>root.hhWorld,{ui,esc,sfx,save}=c,dia=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR");
    const st=k=>{const w=c.wst();w.gin=w.gin||{};return w.gin[k]=w.gin[k]||{};},niveis=()=>c.team().map(p=>Number(p.level||1)),mod=v=>{ui.gin=v;c.render();};
    const data=t=>new Date(t).toLocaleDateString("pt-BR");
    function talk(n){const k=n.gin,l=L[k];if(!l)return false;const s=st(k);W().say(l.n,s.um?l.volta:l.oi,()=>{sfx("page");mod({k,modo:s.um?"imp":"um"});});return true;}
    async function chama(k,modo){
      const S=root.hhArenaSurvival,A=root.hhArena;if(!S?.makeSpecies||!A?.wild)return null;
      const um=async q=>{for(let i=0;i<2;i++)try{return await S.makeSpecies(q.sp,q.lv,modo==="um"?4:30,q.mv,{build:q.es,ability:q.ab,abilityText:A.abil(q.ab),item:q.it?A.item(q.it):null});}catch(e){}return null;};
      const F=await Promise.all(time(k,modo,niveis()).map(um));return F.every(Boolean)?F:null;
    }
    async function luta(v){
      if(v.st||!c.team().length)return;v.st="chama";v.erro=0;c.render();const foes=await chama(v.k,v.modo);if(ui.gin!==v)return;
      if(!foes){v.st="";v.erro=1;c.render();return;}
      const l=L[v.k];mod(null);
      await c.fight({foe:foes[0],foes,trainer:`Líder ${l.n}`,look:v.k,scene:l.cena,teamHp:{},keep:1,weather:"",ia:v.modo==="imp"?4:2},"versus",res=>fim(v,foes,res));
    }
    function fim(v,foes,res){
      const l=L[v.k],s=st(v.k),I=v.modo==="imp";c.render();
      if(!res.won){W().say(l.n,[...(I?l.perdeI:l.perde),"Seu time voltou inteiro. Tente de novo quando quiser."]);return;}
      const nova=!s[v.modo],F=[];s[v.modo]=s[v.modo]||Date.now();s["n"+v.modo]=Number(s["n"+v.modo]||0)+1;if(nova)s["eq"+v.modo]=c.team().map(p=>String(p.name||"").slice(0,24));
      F.push(...(I?l.venceI:l.vence));
      if(nova||I&&s.dia!==dia()){const pay=premio(v.modo,Math.max(...foes.map(f=>f.level))),t=c.trainer(),got=[];t.money=Number(t.money||0)+pay;s.dia=dia();for(let i=0;i<(I?3:1);i++){const q=c.rollLoot("boss",[l.ty]);if(q.slug){c.giveItem(q.slug,q.n);got.push(`${c.itemName(q.slug)} ×${q.n}`);}}F.push(`Você ganhou ${br(pay)}${got.length?` e ${got.join(", ")}`:""}.`);}
      else F.push("O prêmio do Implacável é um por dia. Hoje valeu pela batalha.");
      if(nova&&!I)F.push("O modo Implacável foi liberado!");
      c.log(`Você venceu a Líder ${l.n}${I?" no modo Implacável":""}.`,"good");save();c.renderAll();c.render();sfx("level");W().say(l.n,F);
    }
    function modal(){
      const v=ui.gin;if(!v)return "";const l=L[v.k],s=st(v.k),b=base(niveis()),P=root.hhPainel,src=root.hhTreinador?.src(v.k,"frente")||"",oc=v.st==="chama";
      const cartao=(modo,nome,lv,n,extra,aberto)=>`<button type="button" class="gn8-m ${modo}${v.modo===modo?" on":""}" data-ex="gin-modo" data-v="${modo}" aria-pressed="${v.modo===modo}" ${aberto&&!oc?"":"disabled"}><b>${nome}</b><span><small>Nível</small><em>${lv}</em></span><span><small>Time</small><em class="bl">${"<i></i>".repeat(n)}</em></span><p>${extra}</p></button>`;
      return `<div class="ex7-modal gn8" role="dialog" aria-label="Desafiar ${esc(l.n)}"><div class="gn8-c"><div class="gn8-f" aria-hidden="true"><i style="background-image:url('${esc(src)}')"></i></div>
        <div class="gn8-d"><header>${P?.gema(l.ty,44)||""}<div><h3>${esc(l.n)}</h3><small>${esc(l.t)}</small></div></header>
          <div class="gn8-ms">${cartao("um","Desafio","até 16",L[v.k].um.length,s.um?`Vencido em ${data(s.um)}`:"Vença para liberar o Implacável",!s.um)}${cartao("imp","Implacável",s.um?`${Math.max(65,b-1)} a ${Math.min(100,b+2)}`:"65 a 100",L[v.k].imp.length,s.imp?`Vencido em ${data(s.imp)}`:s.um?"O nível acompanha a sua Equipe":"Bloqueado",!!s.um)}</div>
          ${v.erro?`<p class="gn8-e">A PokéAPI não respondeu. Tente de novo.</p>`:!c.team().length?`<p class="gn8-e">Sua Equipe está vazia.</p>`:""}
          <div class="gn8-a"><button type="button" class="nao" data-ex="gin-sai">Agora não</button><button type="button" class="sim" data-ex="gin-luta" ${oc||!c.team().length?"disabled":""}>${oc?"Chamando o time…":"Batalhar"}</button></div></div></div></div>`;
    }
    function click(a,val){const v=ui.gin;if(!v)return;if(a==="gin-sai")mod(null);else if(a==="gin-modo"&&!v.st&&(val==="um"?!st(v.k).um:!!st(v.k).um)){v.modo=val;sfx("select");c.render();}else if(a==="gin-luta")luta(v);}
    /* pétalas caindo sobre a arena */
    const COR=["#f2606c","#ff9c90","#e4a8f0","#bc78d0","#ffe468","#94d858"];
    function ents(E,q,m){if(m.id!=="syl-ginasio"||q.L)return;E.push({z:1e6,fn(){const w=m.w*24,h=m.h*24;for(let i=0;i<54;i++){const f=i*1.7,x=((i*173.3+q.t*(9+i%5*4)+Math.sin(q.t*1.3+f)*14)%w+w)%w,y=((i*291.7+q.t*(16+i%4*5))%h+h)%h,g=Math.sin(q.t*3+f)>0;q.px(Math.round(x),Math.round(y),g?3:2,g?2:3,COR[i%6]);q.px(Math.round(x),Math.round(y),1,1,"#fff4e8");}}});}
    return {talk,modal,click,ents,name:n=>L[n.gin]?.n||"",get aberto(){return !!ui.gin;}};
  };
})(typeof window!=="undefined"?window:globalThis);
