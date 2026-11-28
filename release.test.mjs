import test from 'node:test';
import assert from 'node:assert/strict';
import { createRelease } from './release.mjs';
import { scenarios } from './scenarios.mjs';

for (const scenario of scenarios) {
  test(scenario.id + ' can roll forward and safely roll back', () => {
    const release = createRelease(scenario.steps);
    const initial = release.empty();
    assert.throws(() => release.complete(initial, 'release'), /prerequisites/);
    const order = release.plan().flat();
    const shipped = order.reduce(release.complete, initial);
    assert.equal(shipped.completed.length, scenario.steps.length);
    const start = order[0];
    const reverted = release.rollback(shipped, start);
    assert.ok(!reverted.completed.includes('release'));
    assert.ok(!reverted.completed.includes(start));
    for (const id of shipped.completed) {
      assert.equal(reverted.completed.includes(id), !release.impact(start).includes(id));
    }
    assert.match(reverted.history[0], /^Rolled back/);
    assert.doesNotThrow(() => release.inspect(reverted));
  });
}
test('saved data must satisfy dependency invariants', () => {
  const release = createRelease(scenarios[0].steps);
  assert.throws(() => release.inspect({completed:['release'], history:[]}), /unfinished prerequisites/);
  assert.throws(() => release.inspect({completed:[], history:[null]}), /Invalid release state/);
  assert.throws(() => release.rollback(release.empty(), 'contract'), /Only verified/);
});
