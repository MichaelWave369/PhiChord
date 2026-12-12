import {arrange,totalBeats} from './music.js';
const ppq=480;
const be=(n,size)=>Array.from({length:size},(_,i)=>(n>>>((size-i-1)*8))&255);
const ascii=s=>[...s].map(c=>c.charCodeAt(0));
function vlq(n){const bytes=[n&127];while((n>>=7)>0)bytes.unshift((n&127)|128);return bytes;}
const programs={keys:[0,4],bass:[1,38],pad:[2,89],arp:[3,81],melody:[4,80],drums:[9,0]};
export function encodeMidi(p){const events=[];const tempo=Math.round(60000000/p.bpm);events.push({tick:0,order:0,data:[255,81,3,...be(tempo,3)]},{tick:0,order:0,data:[255,88,4,p.meter,2,24,8]});for(const [ch,program] of Object.values(programs))if(ch!==9)events.push({tick:0,order:0,data:[192+ch,program]});
 for(const e of arrange(p)){const [ch]=programs[e.track];const tick=Math.round(e.beat*ppq);events.push({tick,order:2,data:[144+ch,e.note,Math.max(1,Math.round(e.velocity*127))]},{tick:Math.max(tick+1,Math.round((e.beat+e.duration)*ppq)),order:1,data:[128+ch,e.note,0]});}
 events.sort((a,b)=>a.tick-b.tick||a.order-b.order);let last=0;const track=[];for(const e of events){track.push(...vlq(e.tick-last),...e.data);last=e.tick;}track.push(...vlq(Math.max(0,Math.round(totalBeats(p)*ppq)-last)),255,47,0);
 return Uint8Array.from([...ascii('MThd'),...be(6,4),0,0,0,1,...be(ppq,2),...ascii('MTrk'),...be(track.length,4),...track]);}
