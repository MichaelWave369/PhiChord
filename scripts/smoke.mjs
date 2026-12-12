import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {unzipSync,strFromU8} from 'fflate';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'ignore'});
let browser;
try{
 for(let n=0;n<100;n++){try{if((await fetch('http://127.0.0.1:4173')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173');
 await page.getByRole('button',{name:'+ Chord',exact:true}).click();assert.equal(await page.locator('.chord').count(),5);
 await page.getByLabel('Quality',{exact:true}).selectOption('maj9');
 assert.match(await page.locator('.chord.selected').innerText(),/maj9/);
 await page.getByRole('button',{name:'▶ Play',exact:true}).click();
 await page.waitForTimeout(850);assert.notEqual(await page.locator('.counter b').innerText(),'01.01');
 await page.getByRole('button',{name:'■ Stop',exact:true}).click();
 for(const [button,extension] of [['↓ MIDI','.mid'],['↓ WAV','.wav'],['Save project','.json']]){const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:button,exact:true}).click()]);assert.ok(d.suggestedFilename().endsWith(extension));const stream=await d.createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);const data=Buffer.concat(chunks);assert.ok(data.length>40);if(extension==='.wav'){assert.equal(data.toString('ascii',0,4),'RIFF');assert.ok(data.subarray(44).some(x=>x!==0));}if(extension==='.mid')assert.equal(data.toString('ascii',0,4),'MThd');}
 await page.getByLabel('Seed source',{exact:true}).selectOption('harmony');
 await page.getByRole('button',{name:/Neon Overdrive/}).click();
 assert.match(await page.getByLabel('Simple Mode prompt').inputValue(),/Dark industrial synthwave/);
 assert.match(await page.getByLabel('Simple Mode prompt').inputValue(),/124 BPM/);
 async function downloadZip(button){const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:button,exact:true}).click()]);assert.ok(d.suggestedFilename().endsWith('.zip'));const chunks=[];for await(const chunk of await d.createReadStream())chunks.push(chunk);return unzipSync(new Uint8Array(Buffer.concat(chunks)));}
 const audioZip=await downloadZip('↓ Suno Seed ZIP');
 const audioManifest=JSON.parse(strFromU8(audioZip['seed-manifest.json']));
 assert.equal(audioManifest.title,'Neon Overdrive');
 assert.deepEqual(audioManifest.seed.layers,['Electric keys','Atmospheric pad']);
 const wav=Object.entries(audioZip).find(([name])=>name.endsWith('.wav'))[1];assert.equal(strFromU8(wav.subarray(0,4)),'RIFF');assert.ok(wav.subarray(44).some(x=>x!==0));
 assert.match(strFromU8(audioZip['SUNO-PROMPT.txt']),/Dark industrial synthwave/);
 const seedProject=JSON.parse(strFromU8(audioZip['seed-project.phichord.json']));assert.deepEqual(seedProject.tracks.filter(t=>t.enabled).map(t=>t.id),['keys','pad']);assert.equal(seedProject.chords.length,5);
 await page.getByLabel('Upload format').selectOption('midi');
 const testZip=await downloadZip('↓ Nine Directions ZIP');
 const midi=Object.entries(testZip).find(([name])=>name.endsWith('.mid'))[1];assert.equal(strFromU8(midi.subarray(0,4)),'MThd');assert.equal(Object.keys(testZip).filter(n=>n.startsWith('directions/')).length,9);assert.equal(strFromU8(testZip['comparison-log.csv']).split('\n').length,19);
 await page.reload();assert.equal(await page.locator('.chord').count(),5);
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await page.locator('.piano').evaluate(p=>{const r=p.getBoundingClientRect();return [...p.querySelectorAll('.black')].every(k=>{const b=k.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom;});}));
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await page.context().setOffline(true);await page.reload();await page.locator('.chord').first().waitFor();assert.equal(await page.locator('.chord').count(),5);assert.match(await page.getByLabel('Simple Mode prompt').inputValue(),/124 BPM/);
 assert.deepEqual(errors,[]);console.log('Chromium smoke passed: editing, transport, MIDI, non-silent WAV, project export, autosave, responsive layout, offline reload, Suno WAV/MIDI ZIP packages.');
}finally{await browser?.close();server.kill();}
