import {NOTES,TRACKS,arrange,label,totalBeats,validate} from './music.js';

export const DIRECTIONS = [
 {id:'cathedral',name:'Cathedral Reverie',genre:'Sacred neoclassical organ instrumental',mood:'Reverent, luminous, contemplative',instruments:'Pipe organ, expressive strings, sustained instrumental harmonies',groove:'Free-flowing, gentle phrasing with no percussion',structure:'Intimate opening, gradual harmonic expansion, soaring climax, peaceful resolution',production:'Spacious cathedral acoustics, long natural reverb, warm dynamics',exclude:'Drums, percussion, vocals, spoken word'},
 {id:'darksynth',name:'Neon Overdrive',genre:'Dark industrial synthwave, electro-industrial',mood:'Menacing, exhilarating, relentless',instruments:'Distorted analog bass, aggressive detuned synth leads, punchy electronic drums',groove:'Driving four-on-the-floor pulse, syncopated bass and arpeggios',structure:'Tension-building intro, escalating riff, explosive drop, contrasting breakdown, final reprise',production:'Gritty saturation, gated drums, cinematic stereo synth textures',exclude:'Vocals, acoustic folk instruments, cheerful pop'},
 {id:'house',name:'Midnight Floor',genre:'Deep melodic house',mood:'Hypnotic, soulful, nocturnal',instruments:'Warm electric piano, rounded sub bass, analog pads, crisp house percussion',groove:'Steady club kick, shuffling hi-hats, syncopated bass',structure:'DJ-friendly introduction, progressive layering, breakdown, full groove, mix-out',production:'Clean low end, wide pads, subtle sidechain movement',exclude:'Vocals, harsh distortion'},
 {id:'trance',name:'Beyond the Horizon',genre:'Uplifting progressive trance',mood:'Euphoric, hopeful, expansive',instruments:'Layered supersaws, sequenced arpeggios, rolling bass, electronic drums',groove:'Driving four-on-the-floor with rising rhythmic energy',structure:'Extended build, spacious breakdown, melodic climax, resolved outro',production:'Wide stereo, clear kick and bass separation, sweeping transitions',exclude:'Vocals, abrupt genre changes'},
 {id:'cinematic',name:'Celestial Voyage',genre:'Cinematic orchestral electronic score',mood:'Wonder, suspense, triumphant release',instruments:'Orchestral strings, low brass, piano, evolving synthesizers',groove:'Slow-burning rhythmic pulse with selective orchestral percussion',structure:'Sparse opening, rising tension, thematic development, dramatic climax, reflective ending',production:'Dynamic orchestral space, detailed soundstage, cinematic depth',exclude:'Vocals, trap hi-hats'},
 {id:'jazz',name:'After Hours',genre:'Modern jazz, neo-soul instrumental',mood:'Intimate, smoky, sophisticated',instruments:'Electric piano, upright bass, brushed drums, mellow saxophone',groove:'Loose pocket, supple syncopation, expressive phrasing',structure:'Theme statement, instrumental variation, solo passage, theme return',production:'Warm room ambience, natural transients, intimate ensemble',exclude:'Vocals, hard electronic kicks'},
 {id:'ambient',name:'Weightless',genre:'Atmospheric ambient soundscape',mood:'Still, spacious, dreamlike',instruments:'Soft evolving pads, resonant piano, gentle sustained textures',groove:'Unhurried, minimal pulse, slowly evolving harmony',structure:'Gradual emergence, layered textures, suspended middle, gentle fade',production:'Deep spatial reverb, subtle modulation, soft dynamics',exclude:'Drums, vocals, abrupt transitions'},
 {id:'hiphop',name:'Analog Dust',genre:'Instrumental boom bap and lo-fi hip-hop',mood:'Nostalgic, relaxed, soulful',instruments:'Dusty keys, warm bass, crunchy sampled-style drums synthesized originally',groove:'Laid-back swung breakbeat, offbeat accents',structure:'Short intro, main beat, stripped interlude, beat return, outro',production:'Tape warmth, subdued highs, focused bass and snare',exclude:'Vocals, trap rolls, piercing synth leads'},
 {id:'funk',name:'Pocket Machine',genre:'Electro-funk, modern disco instrumental',mood:'Playful, kinetic, confident',instruments:'Funky bass guitar, electric piano, rhythmic guitar, analog synth, tight drums',groove:'Syncopated bassline, crisp backbeat, sixteenth-note pocket',structure:'Hook intro, main groove, breakdown, instrumental variations, final hook',production:'Punchy clean mix, warm analog color, bright rhythmic accents',exclude:'Vocals, excessive reverb'}
];
export const SEEDS = {
 mix:{name:'Current mix',tracks:null},
 harmony:{name:'Harmony only (keys + pad)',tracks:['keys','pad']},
 keys:{name:'Keys only',tracks:['keys']},
 bass:{name:'Bass only',tracks:['bass']},
 rhythm:{name:'Drums only',tracks:['drums']},
 arpeggio:{name:'Arpeggio only',tracks:['arp']},
 melody:{name:'Melody only',tracks:['melody']}
};
export const APPROACHES={
 preserve:{name:'Preserve the motif',instruction:'Retain the recognizable harmonic motif and rhythmic phrasing; develop it into a fuller composition.',sliders:{weirdness:25,style:75,audio:80}},
 reinterpret:{name:'Reinterpret in a new style',instruction:'Use the harmonic motif as the starting point, reimagine the arrangement and instrumentation, and retain a recognizable musical connection.',sliders:{weirdness:50,style:70,audio:55}},
 explore:{name:'Explore freely',instruction:'Treat this seed as inspiration, explore surprising textures and musical development while retaining a subtle connection to the original.',sliders:{weirdness:75,style:55,audio:35}}
};
export const DEFAULT_DIRECTION=DIRECTIONS[0];
export function seedProject(project,selection='mix'){
 const p=validate(project);const mode=SEEDS[selection];if(!mode)throw Error('Unknown seed selection');
 if(mode.tracks)p.tracks=p.tracks.map(t=>({...t,enabled:mode.tracks.includes(t.id),level:mode.tracks.includes(t.id)&&t.level===0?TRACKS.find(x=>x.id===t.id).level:t.level}));
 return p;
}
export function seedInfo(p){
 const ev=arrange(p);const tracks=TRACKS.filter(t=>ev.some(e=>e.track===t.id)).map(t=>t.name);
 const beats=totalBeats(p),seconds=beats*60/p.bpm;
 return {title:p.title,tempo:p.bpm,selectedKey:NOTES[p.key]+' '+p.mode,meter:p.meter+'/4',beats,bars:beats/p.meter,seconds,sourceStyle:p.style,progression:p.chords.map(c=>({chord:label(c),beats:c.beats,inversion:c.inversion})),layers:tracks,eventCount:ev.length,master:p.volume};
}
const tidy=(s,max=300)=>String(s??'').trim().replace(/\s+/g,' ').slice(0,max);
const sentence=s=>s?String(s).trim().replace(/[.!?]+$/,'')+'.':'';
export function compilePrompt(project,options={}){
 const {direction=DEFAULT_DIRECTION,approach='reinterpret',selection='mix',model='v6',instrumental=true,input='wav'}=options;
 if(!Object.hasOwn(APPROACHES,approach))throw Error('Unknown creative approach');
 if(!['v6','v6-wild','v6-mini'].includes(model)||!['wav','midi'].includes(input))throw Error('Unknown target model or input');
 const seed=seedProject(project,selection),info=seedInfo(seed),intent=APPROACHES[approach];
 const fields=Object.fromEntries(['genre','mood','instruments','groove','structure','production','exclude'].map(key=>[key,tidy(direction[key])]));
 const title=tidy(options.title??direction.name,120)||'PhiChord Seed';
 const exclude=[...new Set([...fields.exclude.split(',').map(x=>x.trim()).filter(Boolean),...(instrumental?['Vocals','Spoken word']:[])].map(x=>x.toLowerCase()))].join(', ');
 const progression=info.progression.slice(0,16).map(c=>c.chord+' ('+c.beats+' beats'+(c.inversion?', inversion '+c.inversion:'')+')').join(' → ')+(info.progression.length>16?' → … (full sequence in manifest)':'');
 const role=selection==='rhythm'?({preserve:'Retain the rhythmic motif and phrasing; build new harmony around the uploaded pattern.',reinterpret:'Reimagine the instrumentation and groove while keeping a recognizable rhythmic connection.',explore:'Use the uploaded rhythm as a loose reference; explore new grooves and harmony.'}[approach]):selection==='bass'?({preserve:'Retain the bass motif and timing; build harmony around it.',reinterpret:'Reimagine the arrangement while retaining a recognizable bass motif.',explore:'Use the uploaded bass figure as loose inspiration; explore new melodic and rhythmic directions.'}[approach]):intent.instruction;
 const context='Source: '+info.tempo+' BPM, '+info.meter+', selected key '+info.selectedKey+'. '+(selection==='rhythm'?'Rhythm-only seed.':'Chord plan: '+progression+'.')+' Actual source layers: '+(info.layers.join(', ')||'none')+'.';
 const style=[fields.genre,fields.mood,fields.instruments,fields.groove,fields.structure,fields.production,role,context,instrumental?'Instrumental':''].filter(Boolean).map(sentence).join(' ');
 const simple=[role,context,sentence(fields.genre),sentence(fields.mood),fields.instruments&&'Instrumentation: '+sentence(fields.instruments),fields.groove&&'Rhythm: '+sentence(fields.groove),fields.structure&&'Development: '+sentence(fields.structure),fields.production&&'Production: '+sentence(fields.production),instrumental?'Make it instrumental.':'',exclude&&'Avoid: '+sentence(exclude)].filter(Boolean).join(' ');
 const sliders={};for(const key of ['weirdness','style','audio']){const v=options.sliders?.[key];sliders[key]=Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):intent.sliders[key];}
 const warnings=[];
 if(!info.eventCount||(input==='wav'&&info.master===0))warnings.push('The chosen seed has no audible content. Enable a layer and raise its level/master before exporting audio.');
 if(input==='wav'&&info.seconds<6)warnings.push('Seed is shorter than six seconds. Suno documentation has historically required at least six seconds; lengthen the progression before upload.');
 if(input==='wav'&&info.seconds>60)warnings.push('Long seed: Suno documents a 60-second Basic limit and longer uploads on paid plans. Check the current account limit.');
 if(input==='wav'&&info.seconds+.1>180)warnings.push('PhiChord WAV export is capped at three minutes. Shorten the progression or switch to MIDI.');
 if(input==='midi')warnings.push('Suno MIDI upload is documented for desktop web, Simple Mode, on Pro/Premier. The sliders below apply only where available for audio Custom Mode.');
 if(!instrumental&&/\b(vocals?|spoken word)\b/i.test(exclude))warnings.push('Instrumental is off but the exclusion field still contains vocal-related terms.');
 return {version:1,title,model,input,selection,approach,instrumental,seed:info,fields,seedDirection:role,simple,style,exclude,sliders,warnings};
}
export function promptText(compiled){
 const c=compiled;
 return ['ΦChord — Suno seed package',c.title,'','Suggested model: '+c.model,'Input: '+c.input.toUpperCase()+' / '+SEEDS[c.selection].name,'Instrumental: '+(c.instrumental?'On':'Off'),'','SIMPLE MODE',c.simple,'','CUSTOM MODE (audio upload, where available)','Styles: '+c.style,'Seed direction: '+c.seedDirection,'Exclude: '+(c.exclude||'(none)'),'Suggested sliders: Weirdness '+c.sliders.weirdness+'%, Style Influence '+c.sliders.style+'%, Audio Influence '+c.sliders.audio+'%','These are experimental starting values, not Suno guarantees.','', 'SOURCE METADATA',c.seed.tempo+' BPM • '+c.seed.meter+' • selected key '+c.seed.selectedKey+' • '+c.seed.seconds.toFixed(2)+' seconds of music',c.seed.progression.map(x=>x.chord+' / '+x.beats+' beats / inversion '+x.inversion).join('\n'),'Layers: '+c.seed.layers.join(', '),'',...c.warnings,'','Upload your own original seed at https://suno.com/create. Paste the relevant prompt. No Suno request is sent by PhiChord.'].join('\n');
}
export function comparisonPlan(project,options={}){
 return DIRECTIONS.map(direction=>compilePrompt(project,{...options,direction,title:direction.name}));
}
