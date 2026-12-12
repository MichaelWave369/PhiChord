import {arrange,totalBeats} from './music.js';
const hz=n=>440*2**((n-69)/12);
function bus(ctx,destination,volume){const master=ctx.createGain();master.gain.value=volume*.55;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=8;master.connect(limiter);limiter.connect(destination);return master;}
function voice(ctx,out,e,when,seconds){
 const dur=Math.max(.025,seconds);const amp=ctx.createGain();amp.connect(out);
 const drum=e.track==='drums';const peak=e.velocity*(drum?.42:e.track==='bass'?.31:.15);const attack=e.track==='pad'?.16:drum?.003:.012;
 amp.gain.setValueAtTime(.0001,when);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),when+Math.min(attack,dur*.4));amp.gain.exponentialRampToValueAtTime(.0001,when+dur+.025);
 let source;
 if(drum&&e.note!==36){const length=Math.ceil(ctx.sampleRate*(dur+.04));const buffer=ctx.createBuffer(1,length,ctx.sampleRate);const data=buffer.getChannelData(0);let seed=523;for(let i=0;i<length;i++){seed=(seed*16807)%2147483647;data[i]=seed/1073741824-1;}source=ctx.createBufferSource();source.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type='highpass';filter.frequency.value=e.note===42?6500:900;source.connect(filter);filter.connect(amp);}
 else{source=ctx.createOscillator();source.type=drum?'sine':e.track==='bass'?'triangle':e.track==='pad'?'sine':e.track==='arp'?'triangle':e.track==='melody'?'sine':'triangle';source.frequency.setValueAtTime(drum?145:hz(e.note),when);if(drum)source.frequency.exponentialRampToValueAtTime(42,when+.12);source.connect(amp);}
 source.start(when);source.stop(when+dur+.04);source.onended=()=>{source.disconnect();amp.disconnect();};
}
export class Player{
 constructor(){this.ctx=null;this.timer=null;this.out=null;this.previewOut=null;this.generation=0;}
 async ensure(){if(!this.ctx)this.ctx=new AudioContext();await this.ctx.resume();return this.ctx;}
 stop(){this.generation++;clearInterval(this.timer);this.timer=null;if(this.out){this.out.disconnect();this.out=null;}}
 async start(p,onBeat,onEnd){this.stop();const token=this.generation;const ctx=await this.ensure();if(token!==this.generation)return;const out=this.out=bus(ctx,ctx.destination,p.volume);const events=arrange(p),spb=60/p.bpm,duration=totalBeats(p)*spb;let cycle=0,index=0;const origin=ctx.currentTime+.09;
 const tick=()=>{const now=ctx.currentTime,elapsed=now-origin;if(elapsed>=duration&&!p.loop){this.stop();onEnd();return;}onBeat(Math.max(0,elapsed/spb)%totalBeats(p));
 if(!events.length)return;
 while(true){if(index>=events.length){if(!p.loop)break;index=0;cycle++;}const e=events[index];const when=origin+cycle*duration+e.beat*spb;if(when>now+.15)break;index++;if(when>=now-.06)voice(ctx,out,e,Math.max(now,when),e.duration*spb);}
 };tick();this.timer=setInterval(tick,25);}
 async preview(p,notes){const ctx=await this.ensure();if(this.previewOut)this.previewOut.disconnect();const out=this.previewOut=bus(ctx,ctx.destination,p.volume);for(const note of notes)voice(ctx,out,{track:'keys',note,velocity:.65},ctx.currentTime+.02,.65);setTimeout(()=>{out.disconnect();if(this.previewOut===out)this.previewOut=null;},900);}
}
export async function renderWav(p){const seconds=totalBeats(p)*60/p.bpm+.1;if(seconds>180)throw Error('WAV export is limited to 3 minutes; use MIDI for longer projects.');const rate=44100;const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),out=bus(ctx,ctx.destination,p.volume);const spb=60/p.bpm;for(const e of arrange(p))voice(ctx,out,e,e.beat*spb,e.duration*spb);return encodeWav(await ctx.startRendering());}
export function encodeWav(buffer){const channels=buffer.numberOfChannels,length=buffer.length,bytes=new ArrayBuffer(44+length*channels*2),v=new DataView(bytes);const str=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));str(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,buffer.sampleRate,true);v.setUint32(28,buffer.sampleRate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*channels*2,true);const arrays=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));let off=44;for(let i=0;i<length;i++)for(const a of arrays){const x=Math.max(-1,Math.min(1,a[i]));v.setInt16(off,x<0?x*32768:x*32767,true);off+=2;}return bytes;}
