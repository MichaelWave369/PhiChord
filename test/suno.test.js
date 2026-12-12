import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,arrange} from '../src/music.js';
import {DIRECTIONS,SEEDS,APPROACHES,seedProject,seedInfo,compilePrompt,promptText,comparisonPlan} from '../src/suno.js';
test('default seed matches actual composition and duration',()=>{
 const p=fresh(), c=compilePrompt(p);
 assert.equal(c.seed.tempo,124);
 assert.equal(c.seed.selectedKey,'C minor');
 assert.equal(c.seed.meter,'4/4');
 assert.equal(c.seed.beats,16);
 assert.equal(c.seed.seconds,16*60/124);
 assert.deepEqual(c.seed.progression.map(x=>x.chord),['Cm9','A♭maj7','E♭maj7','B♭13']);
 assert.match(c.simple,/124 BPM/);
 assert.match(c.style,/124 BPM/);
 assert.match(c.exclude,/drums/);
 assert.ok(c.instrumental);
 assert.equal(JSON.stringify(p),JSON.stringify(fresh()));
});
test('isolation uses only chosen track, without modifying project',()=>{
 const p=fresh();p.tracks.find(t=>t.id==='melody').enabled=false;p.tracks.find(t=>t.id==='melody').level=0;
 const original=JSON.stringify(p);
 for(const [id,mode] of Object.entries(SEEDS)){const seed=seedProject(p,id);const actual=new Set(arrange(seed).map(e=>e.track));
  if(mode.tracks)assert.deepEqual([...actual].sort(),[...mode.tracks].sort());}
 assert.equal(JSON.stringify(p),original);
});
test('each of nine preset directions is unique and shares identical seed metadata',()=>{
 const p=fresh(), dirs=comparisonPlan(p,{selection:'harmony'});
 assert.equal(dirs.length,9);assert.equal(new Set(dirs.map(d=>d.simple)).size,9);assert.equal(new Set(dirs.map(d=>d.title)).size,9);
 for(const d of dirs){assert.deepEqual(d.seed,dirs[0].seed);assert.equal(d.seed.layers.length,2);}
 assert.match(dirs[0].simple,/organ/);assert.match(dirs[1].simple,/industrial/);
});
test('creative intent and control overrides are explicit and bounded',()=>{
 const p=fresh();for(const approach of Object.keys(APPROACHES)){const c=compilePrompt(p,{approach});assert.deepEqual(c.sliders,APPROACHES[approach].sliders);}
 const c=compilePrompt(p,{sliders:{audio:999,style:-1,weirdness:42.6},input:'midi',model:'v6-wild'});
 assert.deepEqual(c.sliders,{audio:100,style:0,weirdness:43});
 assert.ok(c.warnings.some(w=>w.includes('desktop web')));
 assert.throws(()=>compilePrompt(p,{selection:'unknown'}));assert.throws(()=>compilePrompt(p,{model:'fake'}));
});
test('warns on silent, too short, long, or conflicting settings',()=>{
 const p=fresh();p.chords=[{...p.chords[0],beats:1}];p.volume=0;
 const c=compilePrompt(p);assert.ok(c.warnings.some(w=>w.includes('six seconds')));assert.ok(c.warnings.some(w=>w.includes('no audible')));
 const long=fresh();long.bpm=40;long.chords=Array.from({length:64},()=>({...long.chords[0],beats:16}));
 assert.ok(compilePrompt(long).warnings.some(w=>w.includes('three minutes')));
 const vocal=compilePrompt(fresh(),{instrumental:false});assert.ok(vocal.warnings.some(w=>w.includes('Instrumental is off')));
});
test('prompt reflects source changes and custom text; manifest retains full plan',()=>{
 const p=fresh();p.bpm=140;p.chords=Array.from({length:20},()=>({...p.chords[0]}));const c=compilePrompt(p,{direction:{...DIRECTIONS[2],genre:'Experimental electro'},title:'My seed'});
 assert.equal(c.title,'My seed');assert.match(c.simple,/140 BPM/);assert.match(c.simple,/Experimental electro/);assert.equal(c.seed.progression.length,20);
 assert.match(promptText(c),/CUSTOM MODE/);assert.match(promptText(c),/No Suno request/);
 assert.deepEqual(seedInfo(p),c.seed);
});
