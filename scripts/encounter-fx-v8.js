/* ============================================================
   V8 — Transições de combate: a tela fecha em pixel art conforme o lugar
   (folhas, onda, pedras, neve, areia, brasas, circuitos) e abre de novo na batalha.
   hhEncFx.cover(tipo) espera fechar; hhEncFx.reveal() abre.
   ============================================================ */
(function(){
  "use strict";
  const W=256,cv=document.createElement("canvas"),g=cv.getContext("2d");cv.className="w8-fx";cv.setAttribute("aria-hidden","true");cv.hidden=true;let H=144,raf=0,cur="grass",R=[];
  const slow=()=>document.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,cl=t=>Math.max(0,Math.min(1,t));
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
  /* cada desenho recebe k de 0 (aberto) a 1 (tudo coberto) */
  const FX={
    /* o mato sobe em camadas, do fundo escuro para a frente clara */
    grass(k){const C=[["#16342a","#1f4a34"],["#1f4a34","#2b6340"],["#2b6340","#3a7f3f"],["#3a7f3f","#54993f"],["#4c9440","#7cc050"]];
      for(let l=0;l<5;l++){const q=ease(cl(k*1.55-l*.13)),top=H+34-q*(H+(l<4?44+(4-l)*16:-H*.42));if(top>H+30)continue;for(let x=-8+(l*5)%9;x<W+8;x+=9){const h=((x*31+l*47)%17+17)%17,y=top+h*.9,tilt=Math.sin(k*11+x*.07+l)*4;for(let j=0;j<26;j++){const w=1+j*.34,cx=x+tilt*(1-j/26)*(1-j/26)*1.6;box(cx-w/2,y+j,w,1,C[l][0]);if(j>3)box(cx-w/2,y+j,Math.max(1,w*.36),1,C[l][1]);}}box(0,top+34,W,H*2,C[l][0]);}},
    water(k,a){a=a||["#0c2c50","#1c5c98","#3f8fd2","#83c9ee","#ffffff"];const top=H+18-ease(k)*(H+44);for(let x=0;x<W;x+=2){const w=Math.sin(x*.05+k*9)*8+Math.sin(x*.13-k*13)*4,y=Math.round(top+w);box(x,y,2,H*2,a[1]);for(let b=0;b<9;b++){const z=y+18+b*24+Math.sin(x*.07+b*2+k*6)*5;box(x,z,2,12,a[0]);if((x+b*14)%46<16)box(x,z+13,2,1,a[2]);}box(x,y+5,2,5,a[2]);box(x,y,2,3,a[4]);box(x,y+3,2,2,a[3]);}for(const [x,y,s] of R){const Y=top+20+((y*H*1.4-k*90)%H+H)%H;if(Y<H)box(x*W,Y,1+s*3,1+s*3,a[3]);}},
    lava(k){FX.water(k,["#341018","#84281c","#e8601c","#ffc23c","#fff6b8"]);},
    /* pedras despencam e fecham a passagem */
    cave(k){const bw=26,bh=17,n=Math.ceil(H/bh);for(let r=0;r<n;r++)for(let c=-1;c<=W/bw+1;c++){const h=((c*53+r*31)%19+19)%19/19,q=cl(k*2.1-(r/n)*.75-h*.32);if(q<=0)continue;const Y=H-(r+1)*bh,y=Y-(1-q*q)*(H+40),x=c*bw+(r%2)*13,t=((c*3+r*5)%4+4)%4,B=["#4a4466","#3e3858","#544e74","#38324e"][t];
        box(x+1,y,bw-2,bh,"#141121");box(x,y+1,bw,bh-2,"#141121");box(x+1,y+1,bw-2,bh-2,B);box(x+2,y+1,bw-6,2,"#8c86b2");box(x+1,y+2,2,bh-7,"#6c668f");box(x+4,y+bh-4,bw-6,2,"#2a2540");box(x+bw-4,y+4,2,bh-7,"#2a2540");if(t===1)box(x+9,y+6,6,1,"#2a2540");if(t===2)box(x+14,y+9,4,1,"#8c86b2");}},
    snow(k){const q=ease(k);for(let y=0;y<H;y+=8)for(let x=0;x<W;x+=8){const h=((x*37+y*61)%97)/97,s=cl((q*1.7-h*.7-(1-y/H)*.0)*1.2);if(s<=0)continue;const z=Math.ceil(s*5);if(s>.6)box(x,y,8,8,(x+y)%16?"#94b8dc":"#a4c6e6");box(x+4-z,y+3,z*2,2,"#e6f4ff");box(x+3,y+4-z,2,z*2,"#ffffff");}},
    sand(k){const n=Math.ceil(H/6);for(let i=0;i<n;i++){const q=ease(cl(k*1.7-((i*7)%11)*.065)),L=q*(W+30);box(W-L+20,i*6,L,6,["#ecc88a","#d0a464","#f4dcae","#b98048"][i%4]);for(let j=0;j<5;j++)box(W-L+20-j*7,i*6+(j*5+i)%6,4-j*.6,1,"#fff0c8");}},
    tech(k){const q=ease(k);for(let y=0;y<H;y+=12)for(let x=0;x<W;x+=16){const h=((x*53+y*29)%89)/89;if(q*1.25<h)continue;box(x,y,16,12,"#0c1a3c");box(x,y,16,1,"#1c4c8c");box(x,y,1,12,"#1c4c8c");if((x+y)%3===0){box(x+5,y+4,6,4,"#54d0f4");box(x+7,y+5,2,2,"#ffffff");}if(q*1.25-h<.12)box(x,y,16,12,"#a8f4ff");}},
    night(k){FX.cave(k);},
    boss(k){const q=ease(cl(k*1.15)),o=q*(W*.72);for(let y=0;y<H;y++){const s=(y-H/2)*.55;box(0,y,Math.max(0,o+s+((y>>2)%2)*3-20),1,"#5c1020");box(0,y,Math.max(0,o+s+((y>>2)%2)*3-30),1,"#28060f");const a=W-(o-s)+20-((y>>2)%2)*3;if(a<W){box(a,y,W-a,1,"#5c1020");box(a+10,y,W,1,"#28060f");}}
      if(k>.5){const z=cl((k-.5)*2.6),cx=W/2,cy=H/2-6;for(let i=0;i<3;i++){const x=cx-34+i*34;for(let j=0;j<z*70;j++){const w=9-Math.abs(j-35)/4.4;box(x+22-j*.55-w/2,cy-34+j,w,1,"#ff7a28");box(x+22-j*.55-w/4,cy-34+j,w/2,1,"#fff6b8");};}}},
    versus(k){const q=ease(k),o=q*W*.64;for(let y=0;y<H;y++){const s=(H/2-y)*.5,a=o+s-28,b=W-o+s+28;if(a>0){box(0,y,a,1,"#24407c");box(a-6,y,6,1,"#ffffff");}if(b<W){box(b,y,W-b,1,"#8c2438");box(b,y,6,1,"#ffffff");}}
      for(let i=0;i<14;i++){const y=(i*37)%H,x=((i*61+k*420)%(W*1.4))-40;if(x<o-40+(H/2-y)*.5)box(x,y,18,1,"#5a94de");const x2=W-((i*47+k*420)%(W*1.4));if(x2>W-o+40)box(x2,y,18,1,"#e05c48");}}
  };
  FX.stone=FX.cave;FX.path=FX.grass;FX.tree=FX.flower=FX.grass;FX.rock=FX.cave;FX.cloud=FX.snow;
  function size(){H=Math.max(110,Math.min(420,Math.round(W*innerHeight/Math.max(1,innerWidth))));cv.width=W;cv.height=H;}
  function run(from,to,ms){return new Promise(res=>{cancelAnimationFrame(raf);const t0=performance.now();let done=false;const end=()=>{if(done)return;done=true;cancelAnimationFrame(raf);paint(to);res();};
    const f=now=>{if(done)return;const k=cl((now-t0)/ms);paint(from+(to-from)*k);if(k<1)raf=requestAnimationFrame(f);else end();};raf=requestAnimationFrame(f);setTimeout(end,ms+250);});}
  function paint(k){g.globalAlpha=1;g.clearRect(0,0,W,H);if(k<=0)return;if(slow()){g.globalAlpha=k;box(0,0,W,H,"#0c0b12");g.globalAlpha=1;return;}(FX[cur]||FX.grass)(k);if(k>=1){g.globalCompositeOperation="destination-over";box(0,0,W,H,"#181a24");g.globalCompositeOperation="source-over";}}
  let on=false,guard=0;
  async function cover(kind="grass"){if(on)return;on=true;cur=FX[kind]?kind:"grass";R=Array.from({length:26},()=>[Math.random(),Math.random(),Math.random()]);size();if(!cv.isConnected)document.body.appendChild(cv);cv.hidden=false;clearTimeout(guard);guard=setTimeout(()=>{if(on)reveal();},15000);
    // dois clarões suaves antes de fechar
    if(!slow()){cv.classList.remove("hit");void cv.offsetWidth;cv.classList.add("hit");await new Promise(r=>setTimeout(r,340));}
    await run(0,1,slow()?160:kind==="boss"?760:620);}
  async function reveal(){if(!on)return;clearTimeout(guard);cv.classList.remove("hit");await run(1,0,slow()?160:460);cv.hidden=true;on=false;}
  window.hhEncFx={cover,reveal,get on(){return on;},_:{paint(kind,k){cur=kind;size();paint(k);return cv;}}};
})();
