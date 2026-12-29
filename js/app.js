import { CROPS, CONTAINERS } from './data.js';
import * as calc from './calc.js';

const KEY = 'seedstarting.v1';
const $ = (id) => document.getElementById(id);
const blank = () => ({ version: 1, capacity: null, frostAvg: '', frostSafe: '', containers: [], plantings: [] });

// ---------- Storage ----------
let canSave = true;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { canSave = false; }
  if (!raw) return blank();
  try { return readPlan(raw); } catch {
    // Keep the unreadable copy rather than overwriting it on the next save.
    try { localStorage.setItem(KEY + '.unreadable', raw); } catch { /* nothing more to try */ }
    banner('Your saved plan could not be read, so this is an empty one. The old data was kept in this browser.');
    return blank();
  }
}
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const isBox = (c) => c && typeof c.name === 'string' && c.per > 0 && c.spots > 0;
const okTrays = (n) => n == null || n >= 0;
function readPlan(text) {
  const d = JSON.parse(text);
  const okPlanting = (p) => p && p.id && p.crop && isDate(p.start) && isDate(p.transplant) && p.count > 0 && isBox(p.container) && okTrays(p.trays)
    && (!p.potUp || (isDate(p.potUp.date) && p.potUp.count > 0 && isBox(p.potUp.container) && okTrays(p.potUp.trays)))
    && (!p.harden || isDate(p.harden)) && (!p.outside || isDate(p.outside));
  if (d?.version !== 1 || !Array.isArray(d.plantings) || !Array.isArray(d.containers)) throw new Error('not a plan');
  if (!d.plantings.every(okPlanting) || !d.containers.every((c) => isBox(c) && c.id)) throw new Error('bad plan');
  return { ...blank(), ...d };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch { canSave = false; }
  if (!canSave) banner('This browser is not saving your plan. Private browsing may be on. Use Setup, then Save a copy, before you leave.');
}
function banner(text) { $('banner').textContent = text; $('banner').hidden = false; }

// ---------- Helpers ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'style') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.filter((x) => x != null));
  return el;
}
const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const show = (d) => fmt.format(new Date((typeof d === 'number' ? d : calc.toDay(d)) * 864e5));
const span = (a, b) => (show(a) === show(b) ? show(a) : `${show(a)} – ${show(b)}`);
const num = (n) => String(Math.round(n * 100) / 100);
const trayText = (n) => `${num(n)} ${n > 0 && n <= 1 ? 'tray' : 'trays'}`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const cropOf = (id) => CROPS.find((c) => c.id === id) || null;
const nameOf = (p) => (p.crop === 'other' ? p.cropName : cropOf(p.crop)?.name || p.crop);
const fullName = (p) => nameOf(p) + (p.variety ? `, ${p.variety}` : '');
const over = (total) => state.capacity != null && total > state.capacity;

// In-page confirmation: some hosts block the browser's own confirm box.
function ask(text, yes, no) {
  $('ask-text').textContent = text;
  $('ask-yes').textContent = yes;
  $('ask-no').textContent = no;
  const box = $('ask');
  return new Promise((done) => {
    let answer = false;
    $('ask-yes').onclick = () => { answer = true; box.close(); };
    $('ask-no').onclick = () => box.close();
    box.addEventListener('close', () => done(answer), { once: true });
    box.showModal();
  });
}

let state = load();

// ---------- Plan ----------
function render() {
  const plants = [...state.plantings].sort((a, b) => a.start.localeCompare(b.start) || fullName(a).localeCompare(fullName(b)));
  const ranges = calc.trayRanges(plants);
  renderSummary(plants, ranges);
  const plan = $('plan');
  if (!plants.length) {
    plan.replaceChildren(h('div', { className: 'empty' },
      h('h2', {}, 'Start with a transplant date'),
      h('p', {}, 'Add a crop and the day you want it in the garden. You’ll get dates for starting seeds and a count of the trays that need light.')));
    return;
  }
  const from = Math.min(...plants.flatMap((p) => [p.start, p.transplant].map(calc.toDay))) - 2;
  const to = Math.max(...plants.flatMap((p) => [p.start, p.transplant].map(calc.toDay))) + 3;
  const pct = (d) => (100 * (Math.min(Math.max(d, from), to) - from)) / (to - from);
  const box = (a, b, cls) => h('span', { className: cls, style: { left: pct(a) + '%', width: pct(b) - pct(a) + '%' } });

  const months = h('div', { className: 'months', 'aria-hidden': 'true' });
  const lines = h('div', { className: 'lines', 'aria-hidden': 'true' });
  const firsts = [];
  const d = new Date(from * 864e5);
  d.setUTCDate(1);
  for (; d.getTime() / 864e5 < to; d.setUTCMonth(d.getUTCMonth() + 1)) firsts.push(d.getTime() / 864e5);
  const every = Math.ceil(firsts.length / 9); // long seasons label every other month
  firsts.forEach((day, i) => {
    const a = pct(day);
    const b = pct(firsts[i + 1] ?? to);
    if (day > from) lines.append(h('i', { style: { left: a + '%' } }));
    if (b - a > 7 / every && i % every === 0) months.append(h('span', { style: { left: a + '%' } }, new Date(day * 864e5).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })));
  });
  const inView = (day) => day > from && day < to;
  const frost = state.frostAvg && inView(calc.toDay(state.frostAvg));
  if (frost) lines.append(h('i', { className: 'frost', style: { left: pct(calc.toDay(state.frostAvg)) + '%' } }));
  const now = inView(today());
  if (now) lines.append(h('i', { className: 'today', style: { left: pct(today()) + '%' } }));

  const rows = plants.map((p) => {
    const start = calc.toDay(p.start);
    const end = calc.toDay(p.transplant);
    const cut = (iso) => Math.min(Math.max(calc.toDay(iso), start), end);
    const pot = p.potUp ? cut(p.potUp.date) : end;
    const out = p.outside ? cut(p.outside) : end;
    const hard = p.harden ? Math.min(cut(p.harden), out) : out;
    const track = h('span', { className: 'track', 'aria-hidden': 'true' });
    if (start < end) {
      const add = (a, b, cls) => a < b && track.append(box(a, b, cls));
      add(start, Math.min(pot, hard), 'cells');
      add(pot, hard, 'potted');
      add(hard, Math.max(hard, Math.min(pot, out)), 'cells harden');
      add(Math.max(hard, pot), out, 'potted harden');
      add(out, end, 'outside');
    }
    track.append(h('span', { className: 'end', style: { left: pct(end) + '%' } }));
    const stages = [p.potUp && `pot up ${show(p.potUp.date)}`, p.harden && `harden off ${show(p.harden)}`, p.outside && `outside for good ${show(p.outside)}`].filter(Boolean);
    const notes = calc.orderNotes(p);
    return h('button', { type: 'button', className: 'row', onclick: () => openEditor(p) },
      h('span', { className: 'top' },
        h('span', { className: 'name' }, `${fullName(p)} (${p.count})`),
        h('span', { className: 'when' }, `${show(p.start)} to ${show(p.transplant)}`)),
      stages.length ? h('span', { className: 'sr' }, stages.join(', ')) : null,
      track,
      notes.length ? h('span', { className: 'note' }, notes[0]) : null);
  });

  const strip = h('span', { className: 'track', 'aria-hidden': 'true' });
  for (const r of ranges) {
    const seg = box(r.from, r.to + 1, `seg${over(r.total) ? ' over' : ''}${r.total ? '' : ' none'}`);
    seg.dataset.n = num(r.total);
    strip.append(seg);
  }
  const room = state.capacity == null ? 'Trays under lights' : `Trays under lights, room for ${num(state.capacity)}`;
  plan.replaceChildren(
    h('div', { className: 'gantt' }, months, lines, ...rows),
    h('button', { type: 'button', className: 'strip', onclick: () => openRanges(ranges) },
      h('span', { className: 'cap' }, h('span', {}, room), h('b', {}, 'See dates')), strip),
    legend(plants, frost, now));
  fitNumbers();
}

// Hide a tray number when its slot is too narrow to read. The dates sheet always has them all.
function fitNumbers() {
  for (const seg of document.querySelectorAll('.strip .seg')) {
    seg.textContent = seg.clientWidth >= seg.dataset.n.length * 9 + 3 ? seg.dataset.n : '';
  }
}

function legend(plants, frost, now) {
  const item = (cls, text) => h('span', {}, h('span', { className: 'swatch ' + cls }), text);
  return h('div', { className: 'legend' },
    item('cells', 'Under lights'),
    plants.some((p) => p.potUp) ? item('potted', 'Potted up') : null,
    plants.some((p) => p.harden) ? item('potted harden', 'Hardening off') : null,
    plants.some((p) => p.outside) ? item('outside', 'Outside for good') : null,
    item('end', 'Transplant'),
    frost ? item('frost', `Average last frost, ${show(state.frostAvg)}`) : null,
    now ? item('today', 'Today') : null);
}

function renderSummary(plants, ranges) {
  const el = $('summary');
  el.replaceChildren();
  if (plants.length && ranges.length) {
    const peak = Math.max(...ranges.map((r) => r.total));
    const at = ranges.filter((r) => r.total === peak);
    const bad = ranges.filter((r) => over(r.total));
    if (bad.length) {
      el.append(h('p', { className: 'peak over' }, `Short by ${trayText(peak - state.capacity)}, ${span(at[0].from, at[0].to)}`));
      el.append(h('p', {}, `You need ${num(peak)} and have room for ${num(state.capacity)}.${bad.length > 1 ? ` ${bad.length} date ranges are over.` : ''}`));
    } else {
      el.append(h('p', { className: 'peak' }, `Up to ${trayText(peak)}, ${span(at[0].from, at[0].to)}`));
      if (state.capacity != null) el.append(h('p', {}, `Everything fits. You have room for ${num(state.capacity)}.`));
    }
  }
  const missing = [state.capacity == null && 'how many trays fit under your lights', !state.frostAvg && 'your last frost'].filter(Boolean);
  if (missing.length) el.append(h('button', { type: 'button', className: 'link', onclick: openSetup }, `Set ${missing.join(' and ')}`));
}

function openRanges(ranges) {
  const uses = (part) => part.uses.map((u) => `${fullName(u.planting)} ${num(u.trays)}`).join(' · ') || 'Lights are empty';
  $('ranges-body').replaceChildren(...ranges.map((r) => h('div', { className: `range${over(r.total) ? ' over' : ''}` },
    h('h3', {}, h('span', {}, span(r.from, r.to)), h('span', {}, trayText(r.total) + (over(r.total) ? `, ${num(r.total - state.capacity)} over` : ''))),
    ...(r.parts.length === 1 ? [h('p', {}, uses(r.parts[0]))] : r.parts.map((x) => h('p', {}, `${span(x.from, x.to)}: ${uses(x)}`))))));
  $('ranges').showModal();
}

// ---------- Editor ----------
let editing = null; // the planting being edited, or null when adding
let on = {}; // optional stages that are switched on
let before = '';
const STAGES = { pot: 'pot', harden: 'harden-set', outside: 'outside-set' };
const allContainers = () => [...CONTAINERS, ...state.containers];

function fillContainers(select, current) {
  const list = allContainers();
  // Keep a container that has since been removed from Setup.
  if (current && current.id !== 'custom' && !list.some((c) => c.id === current.id)) list.push(current);
  select.replaceChildren(...list.map((c) => h('option', { value: c.id }, c.name)), h('option', { value: 'custom' }, 'Other cell count'));
  select.list = list;
  select.value = current?.id || 'c72';
}
function getContainer(select, per) {
  if (select.value !== 'custom') {
    const { id, name, per: n, spots } = select.list.find((c) => c.id === select.value);
    return { id, name, per: n, spots };
  }
  const n = whole(per);
  return n ? { id: 'custom', name: `${n} per tray`, per: n, spots: 1 } : null;
}
const whole = (input) => { const n = Number(input.value); return input.value !== '' && Number.isInteger(n) && n > 0 ? n : null; };
const amount = (input) => { const n = Number(input.value); return input.value !== '' && n >= 0 ? n : null; };

function openEditor(p) {
  editing = p || null;
  $('editor-title').textContent = p ? 'Edit planting' : 'Add planting';
  $('delete').hidden = !p;
  $('crop').value = p?.crop || 'tomatoes';
  $('crop-name').value = p?.cropName || '';
  $('variety').value = p?.variety || '';
  $('transplant').value = p?.transplant || '';
  $('start').value = p?.start || '';
  $('count').value = p?.count ?? '';
  fillContainers($('container'), p?.container);
  $('per').value = p?.container.id === 'custom' ? p.container.per : '';
  $('trays').value = p?.trays ?? '';
  on = { pot: !!p?.potUp, harden: !!p?.harden, outside: !!p?.outside };
  $('pot-date').value = p?.potUp?.date || '';
  $('pot-count').value = p?.potUp?.count ?? '';
  fillContainers($('pot-container'), p?.potUp?.container || CONTAINERS.find((c) => c.id === 'p350'));
  $('pot-per').value = p?.potUp?.container.id === 'custom' ? p.potUp.container.per : '';
  $('pot-trays').value = p?.potUp?.trays ?? '';
  $('harden').value = p?.harden || '';
  $('outside').value = p?.outside || '';
  for (const el of $('form').querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  refresh();
  $('editor').showModal();
  $('form').querySelector('.sheet-body').scrollTop = 0;
  before = JSON.stringify(read());
}

function read() {
  return {
    crop: $('crop').value,
    cropName: $('crop').value === 'other' ? $('crop-name').value.trim() : '',
    variety: $('variety').value.trim(),
    transplant: $('transplant').value,
    start: $('start').value,
    count: whole($('count')),
    container: getContainer($('container'), $('per')),
    trays: amount($('trays')),
    potUp: on.pot ? { date: $('pot-date').value, count: whole($('pot-count')), container: getContainer($('pot-container'), $('pot-per')), trays: amount($('pot-trays')) } : null,
    harden: on.harden ? $('harden').value : null,
    outside: on.outside ? $('outside').value : null,
  };
}

// Suggestions only ever fill a field when tapped.
function hint(id, text, input, dates) {
  const el = $(id);
  const chips = [...new Set(dates || [])].filter((d) => d !== $(input).value);
  el.replaceChildren(...(text ? [h('div', {}, text)] : []));
  if (chips.length) {
    el.append(h('div', { className: 'chips' }, ...chips.map((d) => h('button', {
      type: 'button', className: 'chip', onclick: () => { $(input).value = d; $(input).removeAttribute('aria-invalid'); refresh(); $(input).focus({ preventScroll: true }); },
    }, `Use ${show(d)}`))));
  }
}
const about = ([a, b]) => {
  const w = (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'week' : 'weeks'}`;
  if (a === 0 && b === 0) return 'on your last frost date';
  const side = b < 0 ? 'before' : 'after';
  const [lo, hi] = [Math.min(Math.abs(a), Math.abs(b)), Math.max(Math.abs(a), Math.abs(b))];
  return `${lo === hi ? w(lo) : `${lo} to ${w(hi)}`} ${side} last frost`;
};
const weeksText = ([a, b]) => (a === b ? `${a} weeks` : `${a} to ${b} weeks`);

function refresh() {
  const v = read();
  const crop = cropOf(v.crop);
  $('crop-name-row').hidden = v.crop !== 'other';
  $('per-row').hidden = $('container').value !== 'custom';
  $('pot-per-row').hidden = $('pot-container').value !== 'custom';
  for (const [k, id] of Object.entries(STAGES)) {
    $(id).hidden = !on[k];
    document.querySelector(`[data-add="${k}"]`).hidden = !!on[k];
  }
  $('adders').hidden = Object.keys(STAGES).every((k) => on[k]);

  const set = calc.setOutRange(crop, state.frostAvg);
  if (!crop) hint('hint-transplant', '', 'transplant');
  else if (set) hint('hint-transplant', `Johnny’s suggests ${about(crop.setOut)}: ${span(...set)}.`, 'transplant', set);
  else hint('hint-transplant', `Johnny’s suggests ${about(crop.setOut)}. Add your frost date in Setup to see dates.`, 'transplant');

  const range = calc.startRange(crop, v.transplant);
  if (range) hint('hint-start', `Johnny’s suggests ${weeksText(crop.weeks)} before transplant: ${span(...range)}.`, 'start', range);
  else hint('hint-start', crop && !v.transplant ? 'Set the transplant date to see when to start.' : '', 'start');

  const auto = (count, box, id) => {
    const n = count && box ? calc.traysFor(count, box) : null;
    $(id).placeholder = n == null ? '' : num(n);
    return n == null ? '' : `Leave blank for ${num(n)}. Type 0.5 if it shares a tray.`;
  };
  $('hint-trays').textContent = auto(v.count, v.container, 'trays');
  $('hint-pot-trays').textContent = on.pot ? auto(v.potUp.count, v.potUp.container, 'pot-trays') : '';

  const halfway = calc.potUpSuggestion(crop, v.container, v.start, v.transplant);
  const potBtn = document.querySelector('[data-add="pot"]');
  potBtn.textContent = halfway ? `Add pot up (suggested ${show(halfway)})` : 'Add pot up';
  hint('hint-pot', `${halfway ? 'Halfway between start and transplant. ' : ''}Go by the plant: seedlings can move once they have one or two sets of true leaves.`, 'pot-date', halfway && [halfway]);
  const hs = calc.hardenSuggestion(v.transplant);
  hint('hint-harden', `${hs ? '1 week before transplant. ' : ''}Still counts as under lights, since plants come back in.`, 'harden', hs && [hs]);
  const os = calc.outsideSuggestion(v.transplant);
  hint('hint-outside', 'Frees their space under the lights.', 'outside', os && [os]);

  const light = $('light');
  light.className = '';
  const notes = calc.orderNotes(v);
  if (notes.length) { light.textContent = notes[0]; light.className = 'error'; } else if (v.start && v.transplant && v.count && v.container && (!v.potUp || (v.potUp.date && v.potUp.count && v.potUp.container))) {
    light.textContent = 'Under lights: ' + calc.trayRanges([v]).map((r) => `${trayText(r.total)} ${span(r.from, r.to)}`).join(', ');
  } else light.textContent = '';
}

function addStage(k) {
  const v = read();
  const crop = cropOf(v.crop);
  on[k] = true;
  if (k === 'pot') {
    const s = calc.potUpSuggestion(crop, v.container, v.start, v.transplant);
    $('pot-date').value = s || '';
    $('pot-count').value = v.count ?? '';
    // Move up to the crop's usual size if it is a real step up, otherwise to pots.
    const usual = s && CONTAINERS.find((c) => c.per === crop.typical);
    $('pot-container').value = usual ? usual.id : 'p350';
    $('pot-trays').value = '';
  }
  if (k === 'harden') $('harden').value = calc.hardenSuggestion(v.transplant) || '';
  if (k === 'outside') $('outside').value = calc.outsideSuggestion(v.transplant) || '';
  refresh();
  $(STAGES[k]).scrollIntoView({ block: 'nearest' });
}

function submit(e) {
  e.preventDefault();
  const v = read();
  const bad = [];
  const need = (ok, id, text) => { $(id).toggleAttribute('aria-invalid', false); if (!ok) { $(id).setAttribute('aria-invalid', 'true'); bad.push([id, text]); } };
  const okAmount = (id) => $(id).validity.badInput === false && ($(id).value === '' || Number($(id).value) >= 0);
  need(v.crop !== 'other' || v.cropName, 'crop-name', 'Enter a crop name.');
  need(v.transplant, 'transplant', 'Choose a transplant date.');
  need(v.start, 'start', 'Choose a start date.');
  need(v.count, 'count', 'Enter how many plants, as a whole number.');
  need(v.container, 'per', 'Enter how many plants fit in a tray.');
  need(okAmount('trays'), 'trays', 'Trays used must be 0 or more.');
  if (v.potUp) {
    need(v.potUp.date, 'pot-date', 'Choose a pot-up date, or remove potting up.');
    need(v.potUp.count, 'pot-count', 'Enter how many plants you will pot up.');
    need(v.potUp.container, 'pot-per', 'Enter how many plants fit in a tray after potting up.');
    need(okAmount('pot-trays'), 'pot-trays', 'Trays used must be 0 or more.');
  }
  if (on.harden) need(v.harden, 'harden', 'Choose when hardening off begins, or remove it.');
  if (on.outside) need(v.outside, 'outside', 'Choose when plants go outside for good, or remove it.');
  if (bad.length) {
    $('light').textContent = bad[0][1];
    $('light').className = 'error';
    $(bad[0][0]).focus();
    return;
  }
  if (editing) state.plantings = state.plantings.map((p) => (p.id === editing.id ? { ...v, id: p.id } : p));
  else state.plantings.push({ ...v, id: newId() });
  save();
  $('editor').close();
  render();
}
const changed = () => JSON.stringify(read()) !== before;
async function closeEditor() {
  if (!changed() || await ask('Discard your changes to this planting?', 'Discard', 'Keep editing')) $('editor').close();
}

// ---------- Setup ----------
function openSetup() {
  $('capacity').value = state.capacity ?? '';
  $('frost-avg').value = state.frostAvg;
  $('frost-safe').value = state.frostSafe;
  $('backup-note').textContent = '';
  $('c-error').textContent = '';
  renderContainers();
  $('setup').showModal();
}
function renderContainers() {
  $('custom-list').replaceChildren(...state.containers.map((c) => h('li', {},
    h('span', {}, `${c.name}: ${c.per} per tray${c.spots === 1 ? '' : `, ${trayText(c.spots)} of space`}`),
    h('button', { type: 'button', className: 'btn quiet', 'aria-label': `Remove ${c.name}`, onclick: () => { state.containers = state.containers.filter((x) => x.id !== c.id); save(); renderContainers(); } }, 'Remove'))));
}
function addContainer(e) {
  e.preventDefault();
  const name = $('c-name').value.trim();
  const per = whole($('c-per'));
  const spots = amount($('c-spots'));
  $('c-error').textContent = !name ? 'Give the container a name.' : !per ? 'Enter how many plants fit in a tray.' : !spots ? 'Tray spots must be more than 0.' : '';
  if ($('c-error').textContent) return;
  state.containers.push({ id: newId(), name, per, spots });
  save();
  $('container-form').reset();
  renderContainers();
}
async function exportPlan() {
  const name = `seed-starting-${calc.toISO(today())}.json`;
  const data = JSON.stringify(state, null, 2);
  if (window.claude?.use) {
    // Hosted on claude.ai, which only allows its own save.
    $('backup-note').textContent = 'Preparing your copy.';
    try {
      const downloads = await window.claude.use('downloads');
      if (!downloads) throw new Error('unavailable');
      await downloads.save({ filename: name, data });
      $('backup-note').textContent = `Saved ${name}.`;
    } catch { $('backup-note').textContent = 'The copy was not saved. Your plan is still in this browser.'; }
    return;
  }
  const file = new File([data], name, { type: 'application/json' });
  const phone = matchMedia('(pointer: coarse)').matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (err) { if (err.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file);
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  $('backup-note').textContent = `Saved ${name}.`;
}
async function importPlan() {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  let next;
  try { next = readPlan(await file.text()); } catch {
    $('backup-note').textContent = 'That file is not a seed starting plan. Nothing was changed.';
    return;
  }
  const n = state.plantings.length;
  if (n && !await ask(`Replace the ${n} ${n === 1 ? 'planting' : 'plantings'} on this device with the ${next.plantings.length} in this file?`, 'Replace', 'Keep mine')) return;
  state = next;
  save();
  render();
  openSetupValues();
  $('backup-note').textContent = 'Plan loaded.';
}
function openSetupValues() { $('setup').close(); openSetup(); }

// ---------- Wiring ----------
$('crop').append(...CROPS.map((c) => h('option', { value: c.id }, c.name)), h('option', { value: 'other' }, 'Other crop'));
$('add').onclick = () => openEditor();
$('open-setup').onclick = openSetup;
$('form').addEventListener('submit', submit);
$('form').addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); refresh(); });
$('form').addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  const remove = e.target.closest('[data-remove]');
  if (add) addStage(add.dataset.add);
  if (remove) { on[remove.dataset.remove] = false; refresh(); }
});
$('cancel').onclick = closeEditor;
$('editor').addEventListener('cancel', (e) => { if (changed()) { e.preventDefault(); closeEditor(); } });
$('delete').onclick = async () => {
  if (!await ask(`Delete ${fullName(editing)}?`, 'Delete', 'Keep it')) return;
  state.plantings = state.plantings.filter((p) => p.id !== editing.id);
  save();
  $('editor').close();
  render();
};
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
$('capacity').oninput = (e) => { state.capacity = amount(e.target); save(); render(); };
$('frost-avg').oninput = (e) => { state.frostAvg = e.target.value; save(); render(); };
$('frost-safe').oninput = (e) => { state.frostSafe = e.target.value; save(); render(); };
$('container-form').addEventListener('submit', addContainer);
$('export').onclick = exportPlan;
$('import').onclick = () => $('file').click();
$('file').onchange = importPlan;
addEventListener('resize', fitNumbers);
// Another tab changed the plan: show that version instead of overwriting it later.
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && !$('editor').open) { state = load(); render(); } });
navigator.storage?.persist?.().catch(() => {});
render();

// On claude.ai a new version reloads the page. Bring back a half-finished planting.
const FIELDS = ['crop', 'crop-name', 'variety', 'transplant', 'start', 'count', 'container', 'per', 'trays', 'pot-date', 'pot-count', 'pot-container', 'pot-per', 'pot-trays', 'harden', 'outside'];
const hot = window.claude?.hot;
hot?.snapshot?.(() => ($('editor').open ? { id: editing?.id ?? null, on, values: FIELDS.map((id) => $(id).value) } : {}));
hot?.ready?.((d) => {
  if (!d?.values || $('editor').open) return;
  openEditor(state.plantings.find((p) => p.id === d.id));
  FIELDS.forEach((id, i) => { $(id).value = d.values[i]; });
  on = { ...d.on };
  refresh();
});
