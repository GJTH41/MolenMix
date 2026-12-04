import test from 'node:test';
import assert from 'node:assert/strict';
import {meterFraction,meterSegments,METER_SEGMENTS} from '../src/domain/meter.ts';
test('Meter gives hum 1–2 LEDs, preserves headroom and reaches full scale at 0 dBFS',()=>{
  for(const db of [-72,-69.9,-68,-66,-65.6,-60])assert.ok(meterSegments(db)>=1&&meterSegments(db)<=2,`${db} dBFS`);
  assert.equal(meterSegments(-100),0);assert.equal(meterSegments(-Infinity),0);assert.equal(meterSegments(NaN),0);
  assert.equal(meterSegments(0),METER_SEGMENTS);assert.equal(meterSegments(3),METER_SEGMENTS);
  assert.ok(meterFraction(-24)>.4);assert.ok(meterFraction(-12)>=.7);assert.ok(meterFraction(-6)>=.85);
  let previous=0;for(let db=-120;db<=3;db+=.1){const value=meterFraction(db);assert.ok(value>=previous&&value<=1);previous=value;}
});
