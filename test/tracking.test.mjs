import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GestureStabilizer, classifyHands, bendDeg, OneEuro, CFG } from '../public/tracking.js';

test('transient finger miscounts do not switch the visible shape', () => {
  const voter = new GestureStabilizer();
  for (let i = 0; i < CFG.voteNeed - 1; i++) assert.equal(voter.update('2', i / 30), null);
  assert.equal(voter.update('2', 5 / 30), '2');
  assert.equal(voter.update('5', 6 / 30), '2');
  assert.equal(voter.update('2', 7 / 30), '2');
});
test('tracking loss clears the shape and old votes do not revive it', () => {
  const voter = new GestureStabilizer();
  for (let i = 0; i < 9; i++) voter.update('2', i / 30);
  assert.equal(voter.update('none', 0.9), null);
  assert.equal(voter.update('5', 1), null);
  for (let i = 1; i < 6; i++) voter.update('5', 1 + i / 30);
  assert.equal(voter.gesture, '5');
  voter.reset();
  assert.equal(voter.gesture, null);
});
test('two-hand mode requires two open palms; fists and one-hand counts stay separate', () => {
  assert.equal(classifyHands([]), 'none');
  assert.equal(classifyHands([{count:0}]), 'fist');
  assert.equal(classifyHands([{count:3}]), '3');
  assert.equal(classifyHands([{count:5},{count:3}]), '5');
  assert.equal(classifyHands([{count:5},{count:4}]), 'two');
});
test('3D finger angles are independent of palm orientation', () => {
  const a = {x:0,y:0,z:0}, b = {x:1,y:0,z:0}, c = {x:2,y:0,z:0};
  assert.ok(bendDeg(a,b,c) < 0.01);
  const turn = p => ({x:p.z,y:p.x,z:p.y});
  assert.ok(bendDeg(turn(a),turn(b),turn(c)) < 0.01);
  assert.ok(Math.abs(bendDeg(a,b,{x:1,y:1,z:0}) - 90) < 0.01);
});
test('position smoothing handles initial samples and repeated timestamps without NaN', () => {
  const filter = new OneEuro(CFG.filterMinCutoff, CFG.filterBeta);
  assert.equal(filter.filter(100,0),100);
  const smoothed = filter.filter(300,0.033);
  assert.ok(smoothed > 100 && smoothed < 300);
  assert.ok(Number.isFinite(filter.filter(400,0.033)));
});
