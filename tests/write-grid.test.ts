import test from 'node:test';import assert from 'node:assert/strict';
import {canonicalWrite,encodeValue} from '../src/domain/protocol.ts';
import {BUILTIN_VIEWS} from '../src/domain/model.ts';
test('XR18 send and fader requests use their distinct hardware grids',()=>{
  assert.equal(canonicalWrite('/ch/11/mix/05/level',.853),136/160);
  assert.equal(canonicalWrite('/ch/11/mix/fader',.853),Math.round(.853*1023)/1023);
  assert.equal(encodeValue('/ch/11/mix/05/level',-7.2),Math.round((22.8/40)*160)/160);
  assert.equal(canonicalWrite('/ch/11/mix/on',1),1);assert.equal(canonicalWrite('/ch/11/config/name','Gitaar'),'Gitaar');
});
test('Aux 17/18 is included in both protected Total and Aux/FX views',()=>{
  assert.equal(BUILTIN_VIEWS.find(v=>v.id==='total')!.members.at(-1),'auxin');
  assert.ok(BUILTIN_VIEWS.find(v=>v.id==='returns')!.members.includes('auxin'));
});
