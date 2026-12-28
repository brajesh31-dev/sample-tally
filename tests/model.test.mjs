import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync
} from 'node:fs';
import {
  validate,
  allowed,
  enumerate,
  distribution,
  initial,
  toggle,
  next,
  undo,
  selectedStats,
  sizes
} from '../site/model.mjs';
const cases = JSON.parse(readFileSync(new URL('../site/scenarios.json', import.meta.url))), [contrast,
mixed, constant] = cases;

function oracle(s, n, method) {
  const v = s.a.concat(s.b),
  truth = v.reduce((a, b) => a + b, 0) / 12,
  bins = new Map(),
  means = [];
  for (let mask = 0; mask < 4096; mask++) {
    let a = 0,
    b = 0,
    sum = 0;
    for (let i = 0; i < 12; i++) if (mask & (1 << i)) {
      if (i < 6) a++;
      else b++;
      sum += v[i]
    }
    if (a + b !== n || method === 'balanced' && a !== b) continue;
    bins.set(sum, (bins.get(sum) || 0) + 1);
    means.push(sum / n)
  }
  const expected = means.reduce((a, b) => a + b, 0) / means.length;
  return {
    total: means.length,
    bins: [...bins].sort((a, b) => a[0] - b[0]),
    expected,
    truth,
    variance: means.reduce((a, b) => a + (b - expected) ** 2, 0) / means.length,
    mae: means.reduce((a, b) => a + Math.abs(b - truth), 0) / means.length
  }
}
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, JSON.stringify([a, b]));
test('three fixed fictional populations, valid integer token bounds', () => {
  assert.equal(cases.length, 3);
  cases.forEach(validate);
  assert.throws(() => validate({
    ...contrast,
    a: [1]
  }));
  assert.throws(() => validate({
    ...contrast,
    b: [1, 2, 3, 4, 5, 99]
  }))
});
test('independent 4096-mask enumeration across 36 scenario/design/size cases and exact distributions',
() => {
  let total = 0;
  for (const s of cases) for (const n of sizes) for (const method of ['all', 'balanced']) {
    const a = distribution(s, n, method),
    b = oracle(s, n, method);
    assert.equal(a.total, b.total);
    assert.deepEqual(a.bins.map(x => [x.sum, x.count]), b.bins);
    close(a.truth, b.truth);
    close(a.expected, b.expected);
    close(a.variance, b.variance);
    close(a.mae, b.mae);
    close(a.bias, 0);
    for (const sample of a.samples) {
      assert.equal(sample.indices.length, n);
      assert.equal(new Set(sample.indices).size, n);
      assert.equal(allowed(sample.indices, n, method, true), true)
    }
    total += a.total
  }
  assert.equal(total, 3 * ((2 ** 11 - 1) + (924 - 1)))
});
test('known counts and contrast design variability', () => {
  const a = distribution(contrast, 4, 'all'),
  b = distribution(contrast, 4, 'balanced');
  assert.equal(a.total, 495);
  assert.equal(b.total, 225);
  assert.equal(a.truth, 5.5);
  assert.ok(b.sd < a.sd);
  assert.ok(b.mae < a.mae)
});
test('closed form simple sample and balanced variance', () => {
  for (const s of cases) for (const n of sizes) {
    const xs = s.a.concat(s.b),
    mean = xs.reduce((a, b) => a + b, 0) / 12,
    variance = xs.reduce((a, x) => a + (x - mean) ** 2, 0) / 11;
    close(distribution(s, n, 'all').variance, (1 - n / 12) * variance / n);
    const k = n / 2,
    vs = [s.a, s.b].map(a => {
      const m = a.reduce((a, b) => a + b, 0) / 6;
      return a.reduce((t, x) => t + (x - m) ** 2, 0) / 5
    });
    close(distribution(s, n, 'balanced').variance, 0.25 * (1 - k / 6) * (vs[0] + vs[1]) / k)
  }
});
test('constant, census and repeated value positions', () => {
  for (const method of ['all', 'balanced']) {
    const a = distribution(constant, 4, method);
    assert.deepEqual(a.bins, [{
      sum: 20,
      mean: 5,
      count: a.total
    }]);
    assert.equal(a.sd, 0);
    assert.equal(a.mae, 0);
    const b = distribution(mixed, 12, method);
    assert.equal(b.total, 1);
    assert.equal(b.sd, 0)
  }
});
test('selection validation and immutable undo, partial mean', () => {
  const a = initial(),
  b = toggle(a, 0, 4, 'balanced'),
  c = toggle(b, 1, 4, 'balanced');
  assert.deepEqual(a.selected, []);
  assert.deepEqual(c.selected, [0, 1]);
  assert.throws(() => toggle(c, 2, 4, 'balanced'));
  assert.deepEqual(undo(c).selected, b.selected);
  assert.equal(allowed([0, 0], 4, 'all'), false);
  assert.equal(selectedStats(contrast, [], 4, 'all').mean, null);
  assert.equal(selectedStats(contrast, [0, 1], 4, 'all').complete, false);
  assert.equal(selectedStats(contrast, [0, 1], 4, 'all').mean, 1.5)
});
test('deterministic sample browsing wraps and restores manual state', () => {
  const samples = enumerate(contrast, 4, 'balanced'),
  a = toggle(initial(), 0, 4, 'balanced'),
  b = next(a, 1, samples);
  assert.deepEqual(b.selected, samples[0].indices);
  assert.deepEqual(undo(b).selected, a.selected);
  const last = next(initial(), - 1, samples);
  assert.equal(last.cursor, samples.length - 1);
  assert.equal(next(last, 1, samples).cursor, 0);
  assert.throws(() => enumerate(contrast, 3, 'all'));
  assert.throws(() => enumerate(contrast, 4, 'bad'))
});
test('static privacy, canonical, source and 404', () => {
  const h = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(h, /connect-src 'self'/);
  assert.match(h, /rel="canonical"/);
  assert.match(h, /not real survey data/);
  assert.doesNotMatch(h, /<script[^>]+src="https?:/);
  assert.match(readFileSync(new URL('../site/404.html', import.meta.url), 'utf8'), /noindex/)
});
