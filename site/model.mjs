export const sizes = [2, 4, 6, 8, 10, 12];

export function validate(s) {
  if (!s || typeof s.id !== 'string' || typeof s.title !== 'string' || !Array.isArray(s.a) || !Array.isArray(s.b) ||
    s.a.length !== 6 || s.b.length !== 6 || ![...s.a, ...s.b].every(x => Number.isInteger(x) && x >= 0 &&
    x <= 10)) throw Error('Expected two six-token trays with integer values 0–10');
  return s
}

export function values(s) {
  validate(s);
  return [...s.a, ...s.b]
}

export function config(n, method) {
  if (!sizes.includes(n) || !['all', 'balanced'].includes(method)) throw Error('Invalid sample design');
  return true
}

export function allowed(selection, n, method, complete = false) {
  config(n, method);
  if (!Array.isArray(selection) || new Set(selection).size !== selection.length || !selection.every(i => Number.isInteger(i) &&
    i >= 0 && i < 12) || selection.length > n) return false;
  if (complete && selection.length !== n) return false;
  if (method === 'balanced') {
    const a = selection.filter(i => i < 6).length,
      b = selection.length - a;
    if (a > n / 2 || b > n / 2 || complete && (a !== n / 2 || b !== n / 2)) return false
  }
  return true
}

export function enumerate(s, n, method) {
  const xs = values(s);
  config(n, method);
  const samples = [];
  function walk(start, list) {
    if (list.length === n) {
      if (allowed(list, n, method, true)) samples.push({
        indices: [...list],
        sum: list.reduce((t, i) => t + xs[i], 0)
      });
      return
    }
    for (let i = start; i <= 12 - (n - list.length); i++) {
      list.push(i);
      if (allowed(list, n, method)) walk(i + 1, list);
      list.pop()
    }
  }
  walk(0, []);
  return samples
}

export function distribution(s, n, method) {
  const xs = values(s),
    samples = enumerate(s, n, method),
    total = samples.length,
    truth = xs.reduce((a, b) => a + b, 0) / 12,
    counts = new Map();
  let sum = 0,
    sumSquares = 0,
    error = 0;
  for (const sample of samples) {
    counts.set(sample.sum, (counts.get(sample.sum) || 0) + 1);
    const mean = sample.sum / n;
    sum += sample.sum;
    sumSquares += sample.sum ** 2;
    error += Math.abs(mean - truth)
  }
  const expected = sum / (total * n),
    variance = (sumSquares * total - sum * sum) / (total * total * n * n);
  return {
    samples,
    bins: [...counts].sort((a, b) => a[0] - b[0]).map(([sum, count]) => ({
      sum,
      mean: sum / n,
      count
    })),
    total,
    truth,
    expected,
    bias: expected - truth,
    variance,
    sd: Math.sqrt(variance),
    mae: error / total
  }
}

export function initial() {
  return {
    selected: [],
    cursor: -1,
    previous: null
  }
}

export function toggle(state, i, n, method) {
  if (!Number.isInteger(i) || i < 0 || i >= 12) throw Error('Unknown token');
  const selected = state.selected.includes(i) ? 
    state.selected.filter(x => x !== i) :
    [...state.selected, i].sort((a, b) => a - b);
  if (!allowed(selected, n, method)) throw Error('Selection exceeds design limits');
  return {
    selected,
    cursor: -1,
    previous: {
      selected: state.selected,
      cursor: state.cursor
    }
  }
}

export function next(state, direction, samples) {
  if (![1, - 1].includes(direction) || !samples.length) throw Error('Invalid browsing direction');
  const cursor = state.cursor < 0
    ? (direction === 1 ? 0 : samples.length - 1)
    : (state.cursor + direction + samples.length) % samples.length;
  return {
    selected: [...samples[cursor].indices],
    cursor,
    previous: {
      selected: state.selected,
      cursor: state.cursor
    }
  }
}

export function undo(state) {
  return state.previous ? {
    ...state.previous,
    previous: null
  } : state
}

export function selectedStats(s, selected, n, method) {
  if (!allowed(selected, n, method)) throw Error('Invalid selection');
  const xs = values(s),
    sum = selected.reduce((t, i) => t + xs[i], 0),
    truth = xs.reduce((t, v) => t + v, 0) / 12;
  return {
    count: selected.length,
    a: selected.filter(i => i < 6).length,
    b: selected.filter(i => i >= 6).length,
    complete: allowed(selected, n, method, true),
    sum,
    mean: selected.length ? sum / selected.length : null,
    error: selected.length ? sum / selected.length - truth : null
  }
}
