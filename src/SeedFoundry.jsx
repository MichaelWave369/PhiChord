import React,{useMemo,useState} from 'react';
import {zipSync,strToU8} from 'fflate';
import {DIRECTIONS,SEEDS,APPROACHES,DEFAULT_DIRECTION,compilePrompt,seedProject,promptText,comparisonPlan} from './suno.js';
import {renderWav} from './audio.js';
import {encodeMidi} from './midi.js';

const FIELDS=[['genre','Genre / musical direction'],['mood','Mood & energy'],['instruments','Instrumentation'],['groove','Groove & phrasing'],['structure','Song development'],['production','Production & soundstage'],['exclude','Exclude']];
const MODELS=['v6','v6-wild','v6-mini'];
const stem=s=>s.trim().replace(/[^a-z0-9_-]+/gi,'-').slice(0,70)||'PhiChord';
const readme=comp=>['PHICHORD / FIRST SEED','1. Visit https://suno.com/create and attach the seed file.','2. For MIDI use Simple Mode on eligible desktop web plans. For WAV, use Simple Mode or Audio Upload / Custom where available.','3. Copy the matching prompt from SUNO-PROMPT.txt. For Custom use Styles and Exclude separately; turn Instrumental on if specified.','4. Adjust suggested sliders manually if available. These are hypotheses, not calibrated model parameters.','5. Listen, record observations and refine one variable at a time.','','The exported seed and prompt describe the same snapshot of the PhiChord project. No request was sent to Suno.','Only upload material you own or may use. Account limits, features and controls may change.','Model suggestions: '+comp.model].join('\n');
const worksheet=(model,file)=>['direction,model,seed_file,take,output_url,motif_retention_1_to_5,style_match_1_to_5,arrangement_1_to_5,production_1_to_5,notes',...DIRECTIONS.flatMap(d=>[1,2].map(t=>d.id+','+model+','+file+','+t+',,,,,,'))].join('\n');
export default function SeedFoundry({project,download,setStatus}){
 const [direction,setDirection]=useState({...DEFAULT_DIRECTION});
 const [title,setTitle]=useState(DEFAULT_DIRECTION.name),[selection,setSelection]=useState('mix'),[approach,setApproach]=useState('reinterpret'),[model,setModel]=useState('v6'),[input,setInput]=useState('wav'),[instrumental,setInstrumental]=useState(true),[sliders,setSliders]=useState({...APPROACHES.reinterpret.sliders}),[busy,setBusy]=useState(false);
 const compiled=useMemo(()=>compilePrompt(project,{direction,title,selection,approach,model,input,instrumental,sliders}),[project,direction,title,selection,approach,model,input,instrumental,sliders]);
 const copy=async(value)=>{try{await navigator.clipboard.writeText(value);setStatus('Prompt copied');}catch{setStatus('Clipboard unavailable — select and copy the prompt text manually.');}};
 const selectDirection=id=>{const selected=DIRECTIONS.find(x=>x.id===id);setDirection({...selected});setTitle(selected.name);};
 const selectable=compiled.seed.eventCount>0&&(input==='midi'||(compiled.seed.master>0&&compiled.seed.seconds+.1<=180));
 const exportPack=async compare=>{setBusy(true);setStatus('Preparing local seed package…');try{
  const snapshot=seedProject(project,selection),c=compiled,base=stem(project.title)+'-seed',name=base+(input==='wav'?'.wav':'.mid');
  const bytes=input==='wav'?new Uint8Array(await renderWav(snapshot)):encodeMidi(snapshot);
  const files={[name]:bytes,'SUNO-PROMPT.txt':strToU8(promptText(c)),'seed-manifest.json':strToU8(JSON.stringify(c,null,2)),'seed-project.phichord.json':strToU8(JSON.stringify(snapshot,null,2)),'START-HERE.txt':strToU8(readme(c))};
  if(compare){for(const prompt of comparisonPlan(project,{selection,approach,model,input,instrumental,sliders}))files['directions/'+stem(prompt.title)+'.txt']=strToU8(promptText(prompt));files['comparison-log.csv']=strToU8(worksheet(model,name));}
  download(zipSync(files,{level:0}),base+(compare?'-nine-directions':'-suno')+'.zip','application/zip');setStatus(compare?'Nine-direction comparison package exported':'Suno seed package exported');
 }catch(e){setStatus(e.message);}finally{setBusy(false);}};
 return <section className="panel seed-foundry" aria-label="Suno Seed Foundry">
  <div className="section-head"><div><div className="eyebrow">07 / OPERATION FIRST SEED</div><h2>Φ Seed Foundry <span className="sub">/ SUNO PROMPT COMPILER</span></h2><p>One musical idea. Nine possible worlds. Shape a prompt from your actual notes and export everything together.</p></div><a className="suno-link" href="https://suno.com/create" target="_blank" rel="noopener noreferrer">Open Suno ↗</a></div>
  <div className="seed-meta"><div><small>TEMPO</small><strong>{compiled.seed.tempo} BPM</strong></div><div><small>SELECTED KEY</small><strong>{compiled.seed.selectedKey}</strong></div><div><small>METER / BEATS</small><strong>{compiled.seed.meter} · {compiled.seed.beats}</strong></div><div><small>SEED DURATION</small><strong>{compiled.seed.seconds.toFixed(2)} s</strong></div></div>
  <div className="seed-progression"><small>ACTUAL CHORD PLAN</small><p>{compiled.seed.progression.map((c,i)=><span key={i}>{c.chord} <small>{c.beats}b{c.inversion?'/inv '+c.inversion:''}</small></span>)}</p><small>EXPORTED LAYERS: {compiled.seed.layers.join(' · ')||'None'}</small></div>
  <div className="seed-controls">
   <label>Seed source<select aria-label="Seed source" value={selection} onChange={e=>setSelection(e.target.value)}>{Object.entries(SEEDS).map(([id,s])=><option key={id} value={id}>{s.name}</option>)}</select></label>
   <label>Upload format<select aria-label="Upload format" value={input} onChange={e=>setInput(e.target.value)}><option value="wav">WAV audio</option><option value="midi">MIDI (desktop Pro/Premier)</option></select></label>
   <label>Suggested model<select aria-label="Suggested model" value={model} onChange={e=>setModel(e.target.value)}>{MODELS.map(m=><option key={m}>{m}</option>)}</select></label>
   <label>Creative Intent<select aria-label="Creative intent" value={approach} onChange={e=>{setApproach(e.target.value);setSliders({...APPROACHES[e.target.value].sliders});}}>{Object.entries(APPROACHES).map(([id,a])=><option key={id} value={id}>{a.name}</option>)}</select></label>
  </div>
  <div className="seed-presets"><h3>Choose a musical world</h3><div className="seed-preset-grid">{DIRECTIONS.map(d=><button type="button" aria-pressed={direction.id===d.id} className={direction.id===d.id?'chosen':''} key={d.id} onClick={()=>selectDirection(d.id)}><strong>{d.name}</strong><small>{d.genre}</small></button>)}</div></div>
  <div className="seed-columns">
   <div className="seed-fields"><h3>Creative brief</h3><label>Song title<input aria-label="Seed title" maxLength="120" value={title} onChange={e=>setTitle(e.target.value)}/></label>{FIELDS.map(([id,name])=><label key={id}>{name}<textarea aria-label={name} rows="2" maxLength="300" value={direction[id]} onChange={e=>setDirection(old=>({...old,[id]:e.target.value}))}/></label>)}<label className="toggle"><input type="checkbox" checked={instrumental} onChange={e=>setInstrumental(e.target.checked)}/> Instrumental (suggested Suno setting)</label></div>
   <div className="seed-output">
    <h3>Ready-to-paste output</h3>
    <label>Simple Mode · complete creative instruction<textarea aria-label="Simple Mode prompt" readOnly rows="8" value={compiled.simple}/></label><button onClick={()=>copy(compiled.simple)}>Copy Simple prompt</button>
    <label>Custom Mode · Styles<textarea aria-label="Custom Styles prompt" readOnly rows="6" value={compiled.style}/></label><button onClick={()=>copy(compiled.style)}>Copy Styles</button>
    <label>Custom Mode · Exclude<textarea aria-label="Exclude prompt" readOnly rows="2" value={compiled.exclude}/></label><button onClick={()=>copy(compiled.exclude)}>Copy Exclude</button>
    <h3>Suggested starting controls</h3><p>Manual audio Custom Mode settings, if available. Not proven optimal; compare results.</p>
    {Object.entries({weirdness:'Weirdness',style:'Style Influence',audio:'Audio Influence'}).map(([key,name])=><label className="range" key={key}><span>{name}<b>{sliders[key]}%</b></span><input aria-label={name} type="range" min="0" max="100" value={sliders[key]} onChange={e=>setSliders(old=>({...old,[key]:+e.target.value}))}/></label>)}
   </div>
  </div>
  {!!compiled.warnings.length&&<div className="seed-warnings" role="note">{compiled.warnings.map(w=><p key={w}>{w}</p>)}</div>}
  <div className="seed-export"><div><h3>Export the experiment</h3><p>Each ZIP contains the selected WAV or MIDI seed, matching prompts, manifest and original seed project. Nine Directions adds nine preset briefs and a two-take comparison worksheet using the same seed.</p></div><div className="actions"><button onClick={()=>download(promptText(compiled),stem(title)+'-suno.txt','text/plain')}>↓ Prompt TXT</button><button className="accent" disabled={!selectable||busy} onClick={()=>exportPack(false)}>{busy?'Preparing…':'↓ Suno Seed ZIP'}</button><button disabled={!selectable||busy} onClick={()=>exportPack(true)}>↓ Nine Directions ZIP</button></div></div>
  <p className="seed-disclaimer">All work stays in ΦChord until you manually upload your own seed to Suno. Prompts guide, but cannot guarantee exact harmony, instrumentation, timing, or style.</p>
 </section>;
}
