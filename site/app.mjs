import {
  validate,
  distribution,
  initial,
  toggle,
  next,
  undo,
  selectedStats,
  values
} from './model.mjs';
const $ = id => document.getElementById(id), el = (tag, text) => {
  const e = document.createElement(tag);
  e.textContent = text;
  return e
}, fmt = x => x === null ? '—' : (Math.abs(x) < 1e-10 ? 0 : x).toFixed(3);
let scenarios, s, state, model;
const n = () => Number($('size').value), method = () => $('method').value;

function note(t) {
  $('message').textContent = t
}

function setup(id) {
  s = scenarios.find(x => x.id === id);
  $('title').textContent = s.title;
  $('description').textContent = s.description;
  state = initial();
  $('bins').value = 'all';
  rebuild()
}

function rebuild() {
  model = distribution(s, n(), method());
  render()
}

function chart(stats) {
  const bins = $('bins').value === 'all'
    ? model.bins
    : stats.complete ? model.bins.filter(b => b.sum === stats.sum) : [];
  const max = Math.max(...model.bins.map(x => x.count));
  $('histogram').replaceChildren(...bins.map(b => {
    const tr = el('tr', ''),
      meter = document.createElement('meter');
    meter.min = 0;
    meter.max = max;
    meter.value = b.count;
    meter.setAttribute('aria-label', b.count + ' of maximum ' + max + ' combinations at this mean');
    const cell = el('td', '');
    cell.append(meter);
    tr.append(el('td', fmt(b.mean) + (stats.complete && b.sum === stats.sum ? ' · selected' : '')),
      el('td', String(b.count)), el('td', (b.count / model.total * 100).toFixed(2) + '%'), cell);
    return tr
  }));
  $('hist-note').textContent = bins.length + ' of ' + model.bins.length +
    ' mean values visible; probability denominator is ' + model.total + ' complete combinations.';
  $('empty').hidden = bins.length !== 0
}

function render(focus) {
  const xs = values(s),
    stats = selectedStats(s, state.selected, n(), method());
  for (const [side, start] of [['a', 0], ['b', 6]]) $(side).replaceChildren(...xs.slice(start, start + 6).map((v, j) => {
    const i = start + j,
      label = el('label', ''),
      input = document.createElement('input'),
      token = el('span', '');
    input.type = 'checkbox';
    input.id = 'token-' + i;
    input.checked = state.selected.includes(i);
    token.append(el('small', side.toUpperCase() + (j + 1)), el('strong', String(v)));
    input.setAttribute('aria-label', 'Tray ' + side.toUpperCase() + ', token ' + (j + 1) + ', value ' + v);
    input.addEventListener('change', () => {
      try {
        state = toggle(state, i, n(), method());
        render(input.id);
        note('Selection updated')
      } catch (e) {
        render(input.id);
        note(e.message)
      }
    });
    label.append(input, token);
    return label
  }));
  $('selection').textContent = stats.count + ' / ' + n() + ' selected · Tray A ' + stats.a + ' · Tray B ' + stats.b;
  $('truth').textContent = fmt(model.truth);
  $('mean').textContent = fmt(stats.mean);
  $('error').textContent = fmt(stats.error);
  $('complete').textContent = stats.complete
    ? 'Complete valid sample.'
    : stats.count ? 'Incomplete sample — not included in the complete design distribution.' : 'No selected tokens.';
  $('index').textContent = state.cursor < 0
    ? 'Manual selection or empty.'
    : 'Browsing combination ' + (state.cursor + 1) + ' of ' + model.total + '.';
  $('undo').disabled = state.previous === null;
  $('clear').disabled = !stats.count;
  $('total').textContent = model.total;
  $('expected').textContent = fmt(model.expected);
  $('bias').textContent = fmt(model.bias);
  $('sd').textContent = fmt(model.sd);
  $('mae').textContent = fmt(model.mae);
  chart(stats);
  if (focus) $(focus).focus()
}

async function load() {
  $('loading').hidden = false;
  $('failure').hidden = true;
  try {
    const res = await fetch('./scenarios.json');
    if (!res.ok) throw Error('Missing catalogue');
    scenarios = await res.json();
    if (!Array.isArray(scenarios) || !scenarios.length || new Set(scenarios.map(s => s.id)).size !== scenarios.length) throw Error('Invalid scenarios');
    scenarios.forEach(validate);
    $('scenario').replaceChildren(...scenarios.map(s => {
      const o = el('option', s.title);
      o.value = s.id;
      return o
    }));
    setup(scenarios[0].id);
    $('loading').hidden = true;
    $('lab').hidden = false
  } catch {
    $('loading').hidden = true;
    $('failure').hidden = false;
    $('lab').hidden = true
  }
}
$('retry').addEventListener('click', load);
$('scenario').addEventListener('change', () => {
  setup($('scenario').value);
  note('Scenario changed')
});
for (const id of ['method', 'size']) $(id).addEventListener('change', () => {
  state = initial();
  rebuild();
  note('Design changed; selection reset')
});
for (const [id, d] of [['next', 1], ['previous', -1]]) $(id).addEventListener('click', () => {
  state = next(state, d, model.samples);
  render();
  note('Valid complete sample loaded')
});
$('undo').addEventListener('click', () => {
  state = undo(state);
  render();
  $('next').focus();
  note('Selection restored')
});
$('clear').addEventListener('click', () => {
  state = initial();
  render();
  $('next').focus();
  note('Selection cleared')
});
$('bins').addEventListener('change', () => chart(selectedStats(s, state.selected, n(), method())));
load();
