/* ============================================================
   V8 — Tela de pixels (golpes, clima e Domínios)
   Os efeitos em pixel art pintam milhares de quadradinhos por
   quadro. Mandar um por um ao canvas trava a placa de vídeo de PC
   mais fraco: o Domínio de Ice passava de 58 mil por quadro.
   hhTela(ctx) devolve um contexto com o mesmo jeito de usar, que
   junta os quadradinhos na memória e entrega tudo de uma vez.
   O que não é quadradinho liso (degradê, recorte, imagem) segue
   para o canvas de verdade, na ordem certa.
   hhRitmo(min) dá o intervalo entre quadros: se desenhar está
   pesado neste aparelho, espaça os quadros em vez de travar.
   ============================================================ */
(function(root){
  "use strict";
  const LE=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  const CORES=new Map();
  /* cor em texto → [azul-verde-vermelho juntos, transparência de 0 a 255]; null = não é cor lisa conhecida */
  function cor(s){
    if(typeof s!=="string")return null;let v=CORES.get(s);if(v!==undefined)return v;v=null;
    {
      let r,g,b,a=255,m;
      if(s[0]==="#"){const h=s.slice(1);
        if(/^[0-9a-f]+$/i.test(h)){if(h.length===3||h.length===4){[r,g,b]=[0,1,2].map(i=>parseInt(h[i]+h[i],16));if(h.length===4)a=parseInt(h[3]+h[3],16);}
          else if(h.length===6||h.length===8){[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));if(h.length===8)a=parseInt(h.slice(6),16);}}}
      else if((m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.e-]+)\s*)?\)$/i.exec(s))){[r,g,b]=[m[1],m[2],m[3]].map(n=>Math.min(255,Math.round(+n)));if(m[4]!=null)a=Math.round(Math.max(0,Math.min(1,+m[4]))*255);}
      if(r!==undefined&&!Number.isNaN(r+g+b+a))v=[r|g<<8|b<<16,a];
    }
    if(CORES.size>6000)CORES.clear();CORES.set(s,v);return v;
  }
  class Tela{
    constructor(ctx){this.r=ctx;this.canvas=ctx.canvas;this._s="#000000";this._c=[0,255];this._a=1;this._p=[];this.W=0;this.H=0;this.livre();}
    livre(){this.x0=1e9;this.y0=1e9;this.x1=-1;this.y1=-1;}
    /* o canvas mudou de tamanho: o rascunho acompanha */
    mede(){const W=this.canvas.width,H=this.canvas.height;if(W===this.W&&H===this.H)return;this.W=W;this.H=H;this.limpa=true;this.livre();if(!W||!H){this.b=null;return;}
      this.t=this.t||document.createElement("canvas");this.t.width=W;this.t.height=H;this.g=this.g||this.t.getContext("2d",{willReadFrequently:true});this.i=this.g.createImageData(W,H);this.b=new Uint32Array(this.i.data.buffer);}
    get fillStyle(){return this._s;}
    set fillStyle(s){if(s===this._s)return;this._s=s;this._c=cor(s);}
    get globalAlpha(){return this._a;}
    set globalAlpha(a){if(a>=0&&a<=1)this._a=a;}
    clearRect(x,y,w,h){this.mede();if(this.limpa&&this.x1<0)return;if(x<=0&&y<=0&&w>=this.W&&h>=this.H){if(this.b&&this.x1>=0)this.b.fill(0);this.livre();}else{this.solta();return this.r.clearRect(x,y,w,h);}this.r.clearRect(x,y,w,h);this.limpa=true;}
    fillRect(x,y,w,h){
      const c=this._c;if(this.canvas.width!==this.W||this.canvas.height!==this.H)this.mede();
      if(!c||!LE||!this.b)return this.direto(x,y,w,h);
      let X=Math.round(x),Y=Math.round(y),A=Math.round(x+w),B=Math.round(y+h);const W=this.W,H=this.H;
      if(X<0)X=0;if(Y<0)Y=0;if(A>W)A=W;if(B>H)B=H;if(!(A>X&&B>Y))return;
      const al=this._a===1?c[1]:Math.round(c[1]*this._a);if(al<=0)return;
      // um véu do tamanho da tela é um comando só: melhor ir direto
      if(al<255&&(A-X)*(B-Y)>W*H*.4)return this.direto(x,y,w,h);
      if(this.x1<0&&!this.q){this.q=true;queueMicrotask(()=>{this.q=false;this.solta();});}// quem desenhou não precisa lembrar de entregar
      if(X<this.x0)this.x0=X;if(Y<this.y0)this.y0=Y;if(A>this.x1)this.x1=A;if(B>this.y1)this.y1=B;
      const b=this.b;
      if(al>=255){const v=(c[0]|0xff000000)>>>0;if(A-X===1)for(let p=Y*W+X;Y<B;Y++,p+=W)b[p]=v;else for(;Y<B;Y++)b.fill(v,Y*W+X,Y*W+A);return;}
      const sr=c[0]&255,sg=c[0]>>8&255,sb=c[0]>>16&255;
      for(;Y<B;Y++)for(let p=Y*W+X,f=Y*W+A;p<f;p++){const d=b[p],da=d>>>24;
        if(!da){b[p]=(c[0]|al<<24)>>>0;continue;}
        if(da===255){const k=al/255,n=1-k;b[p]=(sr*k+(d&255)*n+.5|(sg*k+(d>>8&255)*n+.5)<<8|(sb*k+(d>>16&255)*n+.5)<<16|0xff000000)>>>0;continue;}
        const n=da*(255-al)/255,o=al+n;b[p]=((sr*al+(d&255)*n)/o+.5|((sg*al+(d>>8&255)*n)/o+.5)<<8|((sb*al+(d>>16&255)*n)/o+.5)<<16|Math.round(o)<<24)>>>0;}
    }
    direto(x,y,w,h){this.solta();this.limpa=false;this.r.globalAlpha=this._a;this.r.fillStyle=this._s;this.r.fillRect(x,y,w,h);}
    /* entrega o que está guardado, só o pedaço que mudou */
    solta(){
      if(this.x1<0)return;const {x0,y0,W}=this,w=this.x1-x0,h=this.y1-y0;
      this.limpa=false;this.g.putImageData(this.i,0,0,x0,y0,w,h);
      const r=this.r,a=r.globalAlpha,s=r.imageSmoothingEnabled;r.globalAlpha=1;r.imageSmoothingEnabled=false;r.drawImage(this.t,x0,y0,w,h,x0,y0,w,h);r.globalAlpha=a;r.imageSmoothingEnabled=s;
      for(let y=y0;y<this.y1;y++)this.b.fill(0,y*W+x0,y*W+this.x1);this.livre();
    }
    save(){this.solta();this._p.push([this._s,this._a]);this.r.save();}
    restore(){this.solta();const p=this._p.pop();if(p){this.fillStyle=p[0];this._a=p[1];}this.r.restore();}
    fill(...a){this.solta();this.limpa=false;this.r.globalAlpha=this._a;this.r.fillStyle=this._s;this.r.fill(...a);}
    drawImage(...a){this.solta();this.limpa=false;this.r.globalAlpha=this._a;this.r.drawImage(...a);}
  }
  for(const k of ["translate","scale","rotate","setTransform","resetTransform","clip","putImageData","getImageData"])Tela.prototype[k]=function(...a){this.solta();return this.r[k](...a);};
  for(const k of ["beginPath","closePath","moveTo","lineTo","rect","arc","ellipse","createLinearGradient","createRadialGradient","createPattern","createImageData"])Tela.prototype[k]=function(...a){return this.r[k](...a);};
  for(const k of ["globalCompositeOperation","imageSmoothingEnabled","filter"])Object.defineProperty(Tela.prototype,k,{get(){return this.r[k];},set(v){if(this.r[k]===v)return;this.solta();this.r[k]=v;}});
  const JA=new WeakMap();
  const hhTela=ctx=>{if(!ctx||ctx instanceof Tela)return ctx;let t=JA.get(ctx);if(!t)JA.set(ctx,t=new Tela(ctx));return t;};
  /* desenhar pode ocupar perto de um terço do tempo; o resto fica para a página */
  function hhRitmo(min,max=100){let m=0;return {conta(ms){m+=(ms-m)*(ms>m?.3:.06);},get passo(){return Math.min(max,Math.max(min,m*3));},get custo(){return m;}};}
  hhTela.cor=cor;hhTela.Tela=Tela;root.hhTela=hhTela;root.hhRitmo=hhRitmo;
  if(typeof module!=="undefined"&&module.exports)module.exports={hhTela,hhRitmo,cor,Tela};
})(typeof window!=="undefined"?window:globalThis);
