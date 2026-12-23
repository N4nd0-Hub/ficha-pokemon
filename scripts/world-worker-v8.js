/* pinta o chão fora da tela principal, para andar sem engasgar */
importScripts("world-ground-v8.js"+self.location.search);
const M={};
onmessage=e=>{const d=e.data;if(d.map){M[d.id]=d.map;return;}const m=M[d.id];if(!m)return;const p=hhWorldGround.paint(m,d.x,d.y,d.w,d.h);postMessage({id:d.id,k:d.k,w:d.w,h:d.h,b:p.buffer},[p.buffer]);};
