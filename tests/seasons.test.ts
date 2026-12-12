import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seasonOn, type Season } from '../src/data/seasons.ts';

test('season boundaries', () => {
  const at = (m: number, d: number) => seasonOn(m - 1, d);
  assert.equal(at(11, 1), 'winter');
  assert.equal(at(12, 25), 'winter');
  assert.equal(at(1, 1), 'winter');
  assert.equal(at(2, 14), 'winter');
  assert.equal(at(2, 15), 'spring');
  assert.equal(at(3, 31), 'spring');
  assert.equal(at(4, 1), 'summer');
  assert.equal(at(6, 15), 'summer');
  assert.equal(at(6, 16), 'monsoon');
  assert.equal(at(9, 15), 'monsoon');
  assert.equal(at(9, 16), 'autumn');
  assert.equal(at(10, 31), 'autumn');
});

test('every day 2026–2050 has a season and the order never goes backwards', () => {
  const order: Season[] = ['winter', 'spring', 'summer', 'monsoon', 'autumn'];
  for (let y = 2026; y <= 2050; y++) {
    let last = -1;
    const seen = new Set<Season>();
    for (let d = new Date(y, 0, 1); d.getFullYear() === y; d.setDate(d.getDate() + 1)) {
      const s = seasonOn(d.getMonth(), d.getDate());
      assert.ok(order.includes(s));
      let i = order.indexOf(s);
      if (s === 'winter' && d.getMonth() >= 10) i = 5; // winter returns after autumn
      assert.ok(i >= last, `${y}-${d.getMonth() + 1}-${d.getDate()} went backwards`);
      last = i;
      seen.add(s);
    }
    assert.equal(seen.size, 5, `all five seasons occur in ${y}`);
  }
});
