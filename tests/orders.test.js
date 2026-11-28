import test from 'node:test';
import assert from 'node:assert/strict';
import { restore, advance, insidePen } from '../dist/orders.js';
test('twenty distinct orders require pen, feed, pet in that order', () => {
  const s = restore(null);
  for (let i = 0; i < 20; i++) {
    assert.equal(advance(s, 'pet'), false);
    assert.equal(advance(s, 'feed'), false);
    assert.equal(advance(s, 'pen'), true);
    assert.equal(advance(s, 'pen'), false);
    assert.equal(advance(s, 'pet'), false);
    assert.equal(advance(s, 'feed'), true);
    assert.equal(advance(s, 'feed'), false);
    assert.equal(advance(s, 'pet'), true);
    assert.equal(advance(s, 'pet'), false);
    assert.equal(s.count, i + 1);
  }
  assert.equal(s.phase, 'complete'); assert.equal(s.total, 20);
  for (const a of ['pen', 'feed', 'pet']) assert.equal(advance(s, a), false);
});
test('reload restores in-progress phase and validates corrupt saves', () => {
  assert.deepEqual(restore({count:8,total:28,phase:'fed',sound:false,scene:'sunset'}), {count:8,total:28,phase:'fed',sound:false,scene:'sunset'});
  const s = restore({count:20,phase:'hungry'}); assert.equal(s.phase,'complete');
  assert.equal(restore({count:-1,total:Infinity,phase:'oops'}).count,0);
  assert.equal(restore(null).phase,'outside');
});
test('drop zone accepts a small near miss but rejects distant drops', () => {
  const r={left:100,right:300,top:100,bottom:300};
  assert.equal(insidePen(200,200,r),true);
  assert.equal(insidePen(90,200,r),true);
  assert.equal(insidePen(50,200,r),false);
  assert.equal(insidePen(200,330,r),false);
});
