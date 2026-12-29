const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const { cases, budget } = new Function(
  fs.readFileSync('src/model.js', 'utf8') + ';return {cases,budget}',
)();
test('Two equal areas conserve total mass and each layer shares the tendency', () => {
  for (let l = -6; l <= 6; l += 0.5)
    for (let u = -6; u <= 6; u += 0.5) {
      const { centre, outer, vertical, change } = budget(0, l, u, 1);
      assert.equal(centre + outer, 2026);
      assert.equal(l - vertical, change / 2);
      assert.equal(vertical - u, change / 2);
    }
});
test('Steady and filling lows both have ascent', () => {
  for (let i of [1, 2]) {
    const b = budget(i, cases[i][3], cases[i][4], 1);
    assert.equal(b.kind, 'Low');
    assert.ok(b.vertical > 0);
    assert.equal(b.change, i === 1 ? 0 : 3);
  }
});
test('Opposite imbalances build different pressure patterns from a level start', () => {
  assert.equal(budget(0, 2, 6, 0).kind, 'Level');
  assert.equal(budget(0, 2, 6, 1).kind, 'Low');
  assert.equal(budget(3, -2, -6, 1).kind, 'High');
  assert.equal(budget(5, -5, -2, 1).kind, 'High');
  assert.ok(budget(5, -5, -2, 1).change < 0);
});
test('Pressure tendency and pressure relative to nearby air are independent', () => {
  const b = budget(2, 5, 2, 0.5);
  assert.equal(b.kind, 'Low');
  assert.equal(b.change, 1.5);
  assert.equal(b.vertical, 3.5);
  assert.equal(budget(0, 0, 0, 1).vertical, 0);
});
