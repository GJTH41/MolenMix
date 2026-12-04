import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import os from 'node:os';
import {LiveMixer} from '../desktop/live-mixer.ts';import {Library} from '../desktop/library.ts';import {mockXr18} from './mock-xr18.ts';
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
test('Native stereo toggles directly, keeps live armed and refreshes affected sends without touching masters', {timeout:25000},async()=>{
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'molenmix-stereo-')),library=new Library(tmp),mock=await mockXr18('127.0.0.1',10025),mixer=new LiveMixer(()=>{},library,{host:'127.0.0.1',port:10025});
  try{await mixer.connect({host:'127.0.0.1',mode:'ethernet'});for(let i=0;i<600&&mixer.snapshot.backup?.state!=='ready';i++)await wait(20);assert.equal(mixer.snapshot.backup?.state,'ready');await assert.rejects(()=>mixer.setStereoLink('bus',5,false));mixer.armLive(true);await assert.rejects(()=>mixer.setStereoLink('bus',2,true));
    mock.values['/ch/01/mix/06/level']=.22;await mixer.setStereoLink('bus',5,false);for(let i=0;i<250&&Math.abs(Number(mixer.snapshot.values['/ch/01/mix/06/level'])-.22)>.0001;i++)await wait(20);assert.ok(Math.abs(Number(mixer.snapshot.values['/ch/01/mix/06/level'])-.22)<.0001,'unlink must re-read the previously hidden even send');assert.equal(mixer.snapshot.liveArmed,true);assert.deepEqual(mock.writes,[{path:'/config/buslink/5-6',value:0}]);
    await mixer.writeChanges({'/ch/01/mix/on':1});for(let i=0;i<200&&mock.writes.length<2;i++)await wait(20);assert.equal(mixer.snapshot.liveArmed,true);assert.equal(mock.values['/ch/01/mix/on'],1);
    mock.values['/ch/02/eq/2/g']=.2;mock.update('/config/chlink/1-2',1);for(let i=0;i<200&&Math.abs(Number(mixer.snapshot.values['/ch/02/eq/2/g'])-.2)>.0001;i++)await wait(20);assert.ok(Math.abs(Number(mixer.snapshot.values['/ch/02/eq/2/g'])-.2)<.0001);assert.equal(mock.writes.length,2,'external link changes must only cause reads');
    mixer.disconnect();await assert.rejects(()=>mixer.setStereoLink('channel',3,true));assert.equal(mock.writes.length,2);
  }finally{mixer.disconnect();mock.close();assert.ok(path.resolve(tmp).startsWith(path.resolve(os.tmpdir())+path.sep));await fs.rm(tmp,{recursive:true,force:true});}
});
