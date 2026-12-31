import { CROPS, CROP_GROUPS, CONTAINERS, SOW } from './data.js';
import * as calc from './calc.js';
import { SOURCES, GENERAL, GUIDES } from './guides.js';

const KEY = 'seedstarting.v2';
const $ = (id) => document.getElementById(id);
const PLACE = { id: 'first', name: '', zip: '', frostAvg: '', frostSafe: '' };
const blank = () => ({ version: 2, name: '', capacity: null, mats: null, places: [{ ...PLACE }], containers: [], plantings: [] });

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
const okSizes = (list) => Array.isArray(list) && list.length > 0 && list.every((s) => s && isBox(s.container) && s.plants > 0 && s.trays >= 0);
function readPlan(text) {
  const d = JSON.parse(text);
  if (d?.version !== 2 || !Array.isArray(d.plantings) || !Array.isArray(d.containers)) throw new Error('not a plan');
  const isText = (v) => v == null || typeof v === 'string';
  // A plan from before places has one set of frost dates.
  const { frostAvg = '', frostSafe = '', zip = '', places = [{ ...PLACE, frostAvg, frostSafe, zip }], ...rest } = d;
  const okPlace = (x) => x && x.id && typeof x.name === 'string' && typeof x.zip === 'string' && [x.frostAvg, x.frostSafe].every((v) => v === '' || isDate(v));
  if (!Array.isArray(places) || !places.length || !places.every(okPlace)) throw new Error('bad places');
  const ok = (p) => isText(p.notes) && isText(p.place) && p.id && p.crop && isDate(p.transplant) && (p.sow ? Array.isArray(p.sizes) : isDate(p.start) && okSizes(p.sizes))
    && (p.seeds == null || (Number.isInteger(p.seeds) && p.seeds > 0))
    && (p.done == null || typeof p.done === 'object')
    && (!p.potUp || (isDate(p.potUp.date) && okSizes(p.potUp.sizes)))
    && (!p.mat || isDate(p.mat)) && (!p.harden || isDate(p.harden)) && (!p.outside || isDate(p.outside));
  if (!isText(d.name) || !d.plantings.every(ok) || !d.containers.every((c) => isBox(c) && c.id)) throw new Error('bad plan');
  return { ...blank(), ...rest, places };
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
const shortName = (crop) => crop?.name.replace(/ \(.*\)$/, '');
const nameOf = (p) => (p.crop === 'other' ? p.cropName : shortName(cropOf(p.crop)) || p.crop);
const fullName = (p) => nameOf(p) + (p.variety ? `, ${p.variety}` : '');
const seedsText = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'seed' : 'seeds'}`;
// The name with how many: plants from trays, or seeds sown in the garden if a number was entered.
const nameAndCount = (p) => fullName(p) + (!p.sow ? ` (${calc.totalPlants(p.sizes)})` : p.seeds ? ` (${seedsText(p.seeds)})` : '');
const whenText = (p) => (p.sow ? `Sow ${show(p.transplant)}` : `${show(p.start)} to ${show(p.transplant)}`);
// Places are what the app calls gardens, each with its own frost dates. With only one, the app doesn't mention them.
const manyPlaces = () => state.places.length > 1;
const placeOf = (p) => state.places.find((x) => x.id === p.place) || state.places[0];
// A place's frost dates in a planting's year, in the plan's latest year, and in the season being planned.
const yearOf = (p) => Number(p.transplant.slice(0, 4));
const nextSeason = (more = []) => calc.frostSeason(calc.toISO(today()), [...state.plantings.map((p) => p.transplant), ...more]);
const frostFor = (p) => calc.frostIn(placeOf(p), p.transplant ? yearOf(p) : nextSeason());
const planFrost = (x) => calc.frostIn(x, state.plantings.length ? Math.max(...state.plantings.map(yearOf)) : nextSeason());
const placeName = (x) => x.name.trim() || `Garden ${state.places.indexOf(x) + 1}`;
const nameAndPlace = (p) => fullName(p) + (manyPlaces() ? ` (${placeName(placeOf(p))})` : '');
const usedPlaces = (plants) => (manyPlaces() ? state.places.filter((x) => plants.some((p) => placeOf(p) === x)) : state.places);
const placeOptions = () => state.places.map((x) => h('option', { value: x.id }, placeName(x)));
const planName = () => (state.name || '').trim();
const over = (total, room = state.capacity) => room != null && total > room;
const usesMats = (plants) => plants.some((p) => p.mat);
const worstOf = (ranges) => ranges.reduce((a, r) => (!a || r.total > a.total ? r : a), null);

// In-page confirmation: some hosts block the browser's own confirm box.
function ask(text, yes, no, extra = '') {
  $('ask-text').textContent = text;
  $('ask-extra').replaceChildren(extra);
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

// ---------- Chart ----------
// Shared by the plan and the preview in the editor. Positions are percentages of the season.
function scaleFor(plants) {
  const days = plants.flatMap((p) => [p.start, p.transplant].filter(Boolean).map(calc.toDay));
  const from = Math.min(...days) - 2;
  const to = Math.max(...days) + 3;
  const pct = (d) => (100 * (Math.min(Math.max(d, from), to) - from)) / (to - from);
  const box = (a, b, cls) => h('span', { className: cls, style: { left: pct(a) + '%', width: pct(b) - pct(a) + '%' } });
  return { from, to, pct, box };
}

// `dates` are the frost dates to draw lines for, if any.
function axis({ from, to, pct }, dates) {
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
  // Which frost lines are on the chart: average, and safe (1 year in 10 has a later one).
  const frost = {};
  for (const [k, date, cls] of [['avg', dates?.frostAvg, 'frost'], ['safe', dates?.frostSafe, 'frost safe']]) {
    if (!date || !inView(calc.toDay(date))) continue;
    frost[k] = true;
    lines.append(h('i', { className: cls, style: { left: pct(calc.toDay(date)) + '%' } }));
  }
  const now = inView(today());
  if (now) lines.append(h('i', { className: 'today', style: { left: pct(today()) + '%' } }));
  return { months, lines, frost, now };
}

const frostText = (x) => [x.frostAvg && `Average last frost ${show(x.frostAvg)}`, x.frostSafe && `safe ${show(x.frostSafe)}`].filter(Boolean).join(', ').replace(/^s/, 'S');

// Rows for some plantings, grouped by place, each with its own title, months and frost lines.
function gantt(plants, scale, row) {
  const only = manyPlaces() ? null : state.places[0];
  const { months, lines, frost, now } = axis(scale, only && planFrost(only));
  if (only) return { el: h('div', { className: 'gantt' }, months, lines, ...plants.map(row)), frost, now };
  const groups = usedPlaces(plants).map((x) => {
    const own = axis(scale, planFrost(x));
    Object.assign(frost, own.frost);
    return h('section', { className: 'place' }, own.lines, h('div', { className: 'place-head' }, h('h2', {}, placeName(x), h('small', {}, frostText(x))), own.months), ...plants.filter((p) => placeOf(p) === x).map(row));
  });
  return { el: h('div', { className: 'gantt' }, ...groups), frost, now };
}

function bar(p, { pct, box }) {
  const track = h('span', { className: 'track', 'aria-hidden': 'true' });
  const start = p.start && calc.toDay(p.start);
  const end = p.transplant && calc.toDay(p.transplant);
  if (start && end && start < end) {
    const cut = (iso) => Math.min(Math.max(calc.toDay(iso), start), end);
    const pot = p.potUp ? cut(p.potUp.date) : end;
    const out = p.outside ? cut(p.outside) : end;
    const hard = p.harden ? Math.min(cut(p.harden), out) : out;
    const add = (a, b, cls) => a < b && track.append(box(a, b, cls));
    const warm = p.mat ? Math.min(cut(p.mat), pot, hard) : start;
    add(start, warm, 'mat');
    add(warm, Math.min(pot, hard), 'cells');
    add(pot, hard, 'potted');
    add(hard, Math.max(hard, Math.min(pot, out)), 'cells harden');
    add(Math.max(hard, pot), out, 'potted harden');
    add(out, end, 'outside');
  }
  if (end) track.append(h('span', { className: p.sow ? 'end sow' : 'end', style: { left: pct(end) + '%' } }));
  return track;
}

function stripTrack(ranges, { box }, room = state.capacity) {
  const strip = h('span', { className: 'track', 'aria-hidden': 'true' });
  for (const r of ranges) {
    const seg = box(r.from, r.to + 1, `seg${over(r.total, room) ? ' over' : ''}${r.total ? '' : ' none'}`);
    seg.dataset.n = num(r.total);
    strip.append(seg);
  }
  return strip;
}

const inOrder = () => [...state.plantings].sort((a, b) => calc.firstDay(a).localeCompare(calc.firstDay(b)) || fullName(a).localeCompare(fullName(b)));

// ---------- Plan ----------
function render() {
  $('plan-name').textContent = planName() || 'Seed starting';
  document.title = planName() || 'Seed Starting'; // also names a saved PDF
  const plants = inOrder();
  const ranges = calc.trayRanges(plants);
  const mats = calc.trayRanges(plants, calc.matSpans);
  renderSummary(plants, ranges, mats);
  $('open-print').hidden = $('open-seeds').hidden = $('open-todo').hidden = !plants.length;
  const plan = $('plan');
  if (!plants.length) {
    plan.replaceChildren(h('div', { className: 'empty' },
      h('h2', {}, 'Start with a transplant date'),
      h('p', {}, 'Add a crop and the day you want it in the garden. You’ll get dates for starting seeds and a count of the trays that need light.')));
    return;
  }
  const scale = scaleFor(plants);
  const { el: chart, frost, now } = gantt(plants, scale, (p) => {
    const stages = [p.mat && `off the heat mat ${show(p.mat)}`, p.potUp && `pot up ${show(p.potUp.date)}`, p.harden && `harden off ${show(p.harden)}`, p.outside && `outside for good ${show(p.outside)}`].filter(Boolean);
    const notes = calc.orderNotes(p);
    // With dates out of order, timing advice would only confuse.
    const advice = notes.length ? [] : calc.warnings(cropOf(p.crop), p, frostFor(p)).filter((w) => !w.quiet);
    const pick = picked ? { role: 'checkbox', 'aria-checked': String(picked.has(p.id)), 'data-id': p.id } : {};
    return h('button', { type: 'button', className: 'row', ...pick, onclick: () => (picked ? togglePick(p.id) : openEditor(p)) },
      h('span', { className: 'top' },
        h('span', { className: 'name' }, picked ? h('span', { className: 'tick' }) : null, nameAndCount(p)),
        h('span', { className: 'when' }, whenText(p))),
      stages.length ? h('span', { className: 'sr' }, stages.join(', ')) : null,
      bar(p, scale),
      ...notes.slice(0, 1).concat(advice.map((w) => warnText(w, p))).map((x) => h('span', { className: 'note' }, x)),
      p.notes ? h('span', { className: 'memo' }, p.notes) : null);
  });

  const cap = (text, room) => text + (room == null ? '' : `, room for ${num(room)}`);
  plan.replaceChildren(
    chart,
    ...(!ranges.length ? [] : [h('button', { type: 'button', className: 'strip', onclick: tapStrip },
      ...(mats.length ? [h('span', { className: 'cap' }, cap('Trays on heat mats', state.mats)), h('span', { className: 'track-of', 'data-kind': 'mats' }, stripTrack(mats, scale, state.mats))] : []),
      h('span', { className: 'cap' }, h('span', {}, cap('Trays under lights', state.capacity)), h('b', {}, 'See plantings')), h('span', { className: 'track-of', 'data-kind': 'lights' }, stripTrack(ranges, scale)))]),
    legend(plants, frost, now),
    ...(plants.length > 1 && !picked ? [h('button', { type: 'button', className: 'btn', id: 'edit-several', onclick: startPicking }, 'Edit several')] : []));
  if (picked) renderPicks();
  fitNumbers();
}

// Shrink a tray number when its slot is narrow, and hide it when even that won't fit. The dates sheet always has them all.
function fitNumbers() {
  for (const seg of document.querySelectorAll('.strip .seg')) {
    // The printed page is not laid out yet, so use its width on portrait paper.
    const width = seg.closest('#paper') ? (parseFloat(seg.style.width) / 100) * 460 : seg.clientWidth;
    const fits = (digit) => width >= seg.dataset.n.length * digit + 2;
    const full = fits(9.5);
    seg.classList.toggle('small', !full);
    seg.textContent = full || fits(7.5) ? seg.dataset.n : '';
  }
}

function legend(plants, frost, now) {
  const only = manyPlaces() ? null : state.places[0];
  const item = (cls, text) => h('span', {}, h('span', { className: 'swatch ' + cls }), text);
  return h('div', { className: 'legend' },
    usesMats(plants) ? item('mat', 'On a heat mat, under lights') : null,
    plants.some((p) => !p.sow) ? item('cells', 'Under lights') : null,
    plants.some((p) => p.potUp) ? item('potted', 'Potted up') : null,
    plants.some((p) => p.harden) ? item('potted harden', 'Hardening off') : null,
    plants.some((p) => p.outside) ? item('outside', 'Outside for good') : null,
    plants.some((p) => !p.sow) ? item('end', 'Transplant') : null,
    plants.some((p) => p.sow) ? item('end sow', 'Sow in the garden') : null,
    frost.avg ? item('frost', `Average last frost${only ? `, ${show(only.frostAvg)}` : ''}`) : null,
    frost.safe ? item('frost safe', `Safe last frost${only ? `, ${show(only.frostSafe)}` : ''} (10% chance later)`) : null,
    now ? item('today', 'Today') : null);
}

// What's short is the space, not the trays.
const shortOn = (what, n) => `Short on ${what} for ${trayText(n)}`;

function renderSummary(plants, ranges, mats) {
  const el = $('summary');
  el.replaceChildren();
  if (plants.length && ranges.length) {
    const peak = Math.max(...ranges.map((r) => r.total));
    const at = ranges.filter((r) => r.total === peak);
    const bad = ranges.filter((r) => over(r.total));
    if (bad.length) {
      el.append(h('p', { className: 'peak over' }, `${shortOn('lights', peak - state.capacity)}, ${span(at[0].from, at[0].to)}`));
      el.append(h('p', {}, `You’ll have ${trayText(peak)} and room for ${num(state.capacity)}.${bad.length > 1 ? ` ${bad.length} date ranges are over.` : ''}`));
    } else {
      el.append(h('p', { className: 'peak' }, `Up to ${trayText(peak)}, ${span(at[0].from, at[0].to)}`));
      if (state.capacity != null) el.append(h('p', {}, `It all fits under your lights, which hold ${trayText(state.capacity)}.`));
    }
  }
  if (mats.length) {
    const { total, from, to } = worstOf(mats);
    const short = over(total, state.mats);
    const text = short ? shortOn('heat mats', total - state.mats) : `Heat mats: up to ${trayText(total)}`;
    el.append(h('p', { className: short ? 'over' : '' }, `${text}, ${span(from, to)}.`));
  }
  const noFrost = state.places.filter((x) => !x.frostAvg).map((x) => (manyPlaces() ? `the last frost for ${placeName(x)}` : 'your last frost'));
  const missing = [state.capacity == null && (ranges.length || !plants.length) && 'how many trays fit under your lights', mats.length && state.mats == null && 'how many fit on your heat mats', ...noFrost].filter(Boolean);
  if (missing.length) el.append(h('button', { type: 'button', className: 'link', onclick: () => go('setup') }, `Set ${new Intl.ListFormat('en').format(missing)}`));
}

// Which plantings are using the lights or heat mats, one date range at a time.
const SPACE = { lights: ['Under lights', 'lights', 'capacity', calc.lightSpans], mats: ['On heat mats', 'heat mats', 'mats', calc.matSpans] };
let space = null;
const spaceRanges = (kind) => calc.trayRanges(inOrder(), SPACE[kind][3]);
function tapStrip(e) {
  const kind = e.target.closest('.track-of')?.dataset.kind || 'lights';
  const seg = e.target.closest('.seg');
  openSpace(kind, seg ? [...seg.parentNode.children].indexOf(seg) : null);
}
function openSpace(kind, i) {
  const list = spaceRanges(kind);
  space = { kind, i: i ?? list.indexOf(worstOf(list)) };
  renderSpace();
  if (!$('ranges').open) $('ranges').showModal();
}
function renderSpace() {
  const { kind, i } = space;
  const [title, what, key] = SPACE[kind];
  const list = spaceRanges(kind);
  const r = list[i];
  const short = over(r.total, state[key]);
  const step = (n, text) => h('button', { type: 'button', className: 'btn', disabled: !list[i + n], onclick: () => { space.i += n; renderSpace(); } }, text);
  const other = kind === 'lights' ? 'mats' : 'lights';
  const others = spaceRanges(other);
  $('ranges-title').textContent = title;
  $('ranges-body').replaceChildren(
    h('div', { className: `range${short ? ' over' : ''}` },
      h('h4', {}, h('span', {}, span(r.from, r.to)), h('span', {}, trayText(r.total))),
      h('p', {}, short ? `${shortOn(what, r.total - state[key])}.` : state[key] == null ? '' : `Room for ${num(state[key])}.`)),
    ...r.parts.map((x) => h('div', { className: 'uses' },
      r.parts.length > 1 ? h('h4', {}, span(x.from, x.to)) : null,
      ...(x.uses.length ? x.uses.map((u) => h('p', {}, h('span', {}, nameAndPlace(u.planting)), h('span', {}, num(u.trays)))) : [h('p', {}, 'Empty')]))),
    h('div', { className: 'pair' }, step(-1, 'Earlier'), step(1, 'Later')),
    others.length ? h('button', { type: 'button', className: 'btn', onclick: () => { const at = others.findIndex((x) => x.to >= r.from); openSpace(other, at < 0 ? null : at); } }, SPACE[other][0]) : '');
  $('ranges-body').scrollTop = 0;
}

// ---------- Plants and seeds ----------
function seedTable(plants) {
  const n = (x) => (x ? x.toLocaleString('en-US') : '–');
  const line = (cls, name, x) => h('tr', { className: cls }, h('th', { scope: 'row' }, name), h('td', {}, n(x.plants)), h('td', {}, n(x.seeds)));
  const list = calc.seedList(plants, nameOf);
  const sum = (k) => list.reduce((t, c) => t + c[k], 0);
  const col = (text) => h('th', { scope: 'col' }, text);
  return h('table', { className: 'seed-table' },
    h('thead', {}, h('tr', {}, col('Crop'), col('Plants'), col('Seeds'))),
    ...list.map((c) => h('tbody', {}, line('crop', c.name, c),
      ...(c.varieties.some((v) => v.name) ? c.varieties.map((v) => line('variety', v.name || 'No variety', v)) : []))),
    h('tfoot', {}, line('crop', 'Total', { plants: sum('plants'), seeds: sum('seeds') })));
}
function trayTable(plants) {
  const types = calc.trayTypes(plants);
  if (!types.length) return '';
  const col = (text) => h('th', { scope: 'col' }, text);
  return h('div', { className: 'tray-types' }, h('h3', {}, 'Trays by type'),
    h('table', { className: 'seed-table' }, h('thead', {}, h('tr', {}, col('Type'), col('Trays'))),
      h('tbody', {}, ...types.map((t) => h('tr', {}, h('th', { scope: 'row' }, t.name), h('td', {}, num(t.trays)))))),
    h('p', { className: 'hint' }, 'Every tray you fill over the season, since cells are only used once. Plants you pot up count in both sizes.'));
}
const seedNote = (plants) => {
  const trays = plants.filter((p) => !p.sow);
  const own = trays.some((p) => (p.seeds ?? calc.SEEDS_PER_CELL) !== calc.SEEDS_PER_CELL);
  return [trays.length && (own ? 'Uses the seeds per cell set on each planting.' : `${calc.SEEDS_PER_CELL} seeds per cell.`),
    trays.length < plants.length && 'Seeds sown in the garden are counted if you entered a number.'].filter(Boolean).join(' ');
};
function openSeeds() {
  const plants = inOrder();
  $('seeds-body').replaceChildren(seedTable(plants), h('p', { className: 'hint' }, `${seedNote(plants)} To change them, open a planting.`), trayTable(plants));
}
const paperSeeds = (plants) => h('section', {}, paperTitle('plants, seeds and trays'),
  h('p', { className: 'facts' }, `${seedNote(plants)} Printed ${show(today())}.`), seedTable(plants), trayTable(plants));

// ---------- Print ----------
const sizesText = (sizes) => `${calc.totalPlants(sizes)} plants: ${sizes.map((x) => `${trayText(x.trays)}, ${x.container.name}`).join('; ')}`;
const JOBS = {
  sow: (p) => ['Sow ', p.seeds ? `. ${seedsText(p.seeds)}` : ''],
  start: (p) => ['Start ', `. ${sizesText(p.sizes)}${p.mat ? ', on a heat mat' : ''}`],
  mat: () => ['Move ', ' off the heat mat once about half have sprouted'],
  pot: (p) => ['Pot up ', `. ${sizesText(p.potUp.sizes)}`],
  harden: () => ['Begin hardening off ', ''],
  outside: () => ['Leave ', ' outside for good'],
  transplant: () => ['Transplant ', ''],
};

// ---------- To-do ----------
const inUTC = (options) => { const f = new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }); return (date) => f.format(new Date(calc.toDay(date) * 864e5)); };
const dayName = inUTC({ weekday: 'short', month: 'short', day: 'numeric' });
const longDay = inUTC({ weekday: 'long', month: 'long', day: 'numeric' });
const monthOnly = inUTC({ month: 'long', year: 'numeric' });
const monthName = (m) => monthOnly(`${m}-01`);
const monthOf = (day) => (typeof day === 'number' ? calc.toISO(day) : day).slice(0, 7);
const nextMonth = (m) => monthOf(calc.toDay(`${m}-01`) + 32);
const COUNTS = { sow: 'Sow', start: 'Start', mat: 'Off mat', pot: 'Pot up', harden: 'Harden', outside: 'Outside', transplant: 'Transplant' };
const isDone = ({ kind, planting }) => !!planting.done?.[kind];
const jobText = ({ kind, planting }) => { const [a, b] = JOBS[kind](planting); return [a, h('b', {}, fullName(planting)), manyPlaces() ? ` (${placeName(placeOf(planting))})` : '', b]; };

// Everything with a date: jobs, frost dates, and when lights or heat mats are short.
function agenda(plants) {
  const jobs = new Map(calc.toDos(plants).map((d) => [d.date, d.jobs]));
  const short = Object.entries(SPACE).flatMap(([kind, [, what, key, spans]]) => calc.trayRanges(plants, spans)
    .map((r, i) => ({ kind, i, from: r.from, to: r.to, by: r.total - state[key], text: `${shortOn(what, r.total - state[key])}, ${span(r.from, r.to)}`, bad: over(r.total, state[key]) })).filter((r) => r.bad));
  const mark = (x, text) => (manyPlaces() ? `${placeName(x)}: ${text.toLowerCase()}` : text);
  const marks = usedPlaces(plants).flatMap((x) => { const f = planFrost(x); return [[f.frostAvg, mark(x, 'Average last frost')], [f.frostSafe, mark(x, 'Safe last frost (10% chance later)')]]; }).filter(([d]) => d);
  const dates = [...jobs.keys()].sort();
  const months = [];
  for (let m = monthOf(dates[0]); m <= monthOf(dates.at(-1)); m = nextMonth(m)) months.push(m);
  // A month's days in order. A shortage carried over from the month before is listed on the 1st.
  const items = (m) => {
    const days = new Map();
    const at = (date) => { if (!days.has(date)) days.set(date, { jobs: [], marks: [], short: [] }); return days.get(date); };
    for (const [date, list] of jobs) if (monthOf(date) === m) at(date).jobs = list;
    for (const [date, text] of marks) if (monthOf(date) === m) at(date).marks.push(text);
    for (const r of short) if (monthOf(r.from) <= m && monthOf(r.to) >= m) at(calc.toISO(Math.max(r.from, calc.toDay(`${m}-01`)))).short.push(r.text);
    return [...days].sort(([a], [b]) => a.localeCompare(b));
  };
  return { jobs, short, months, items, isShort: (day) => short.some((r) => r.from <= day && r.to >= day) };
}

// The month as a grid. On paper a day has counts such as "Start 9"; on a phone there is only room for a dot.
function monthGrid(plan, m, paper) {
  const first = calc.toDay(`${m}-01`);
  const days = calc.toDay(`${nextMonth(m)}-01`) - first;
  const lead = ((first + 4) % 7 + 7) % 7; // blank days before the 1st: day 0 was a Thursday
  const items = new Map(plan.items(m));
  // On paper the first and last weeks are filled out with days from the months either side, in gray.
  const before = paper ? lead : 0;
  const after = paper ? (14 - (lead + days) % 7) % 7 : 0;
  const cells = Array.from({ length: before + days + after }, (_, i) => {
    const n = i - before;
    const out = n < 0 || n >= days;
    const date = calc.toISO(first + n);
    const jobs = plan.jobs.get(date) || [];
    const short = plan.isShort(first + n);
    const left = jobs.filter((j) => !isDone(j)).length;
    const cls = `cell${out ? ' out' : ''}${short && !out ? ' short' : ''}${!paper && first + n === today() ? ' now' : ''}`;
    const style = n || paper ? {} : { gridColumn: String(lead + 1) };
    if (paper) {
      const lines = Object.entries(COUNTS).map(([k, text]) => [text, jobs.filter((j) => j.kind === k).length]).filter(([, c]) => c);
      return h('div', { className: cls, style }, h('b', {}, !i && out || n === days ? show(first + n) : String(Number(date.slice(8))), short ? h('i', {}, '!') : null),
        ...lines.map(([text, c]) => h('span', {}, `${text} ${c}`)), jobs.length ? h('em', {}, String(jobs.length)) : null);
    }
    if (!jobs.length && !short && !items.has(date)) return h('span', { className: cls, style }, String(n + 1));
    const label = [longDay(date), jobs.length && (left ? `${left} to do` : 'all done'), short && 'short on space'].filter(Boolean).join(', ');
    return h('button', { type: 'button', className: cls, style, 'aria-label': label, onclick: () => jumpTo(date) }, String(n + 1), left ? h('span', { className: 'dot' }) : null);
  });
  return h('div', { className: 'cal' }, ...['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => h('span', { className: 'dow', 'aria-hidden': 'true' }, d)), ...cells);
}
// To that day in the list, or for a short day with nothing on it, to where the shortage is listed.
function jumpTo(date) {
  const days = [...$('todo-list').querySelectorAll('[data-date]')];
  const el = days.find((x) => x.dataset.date === date) || days.findLast((x) => x.dataset.date < date && x.querySelector('.bad'));
  el?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

let month = null;
function openTodo() {
  const { months } = agenda(inOrder());
  const now = monthOf(today());
  month = now < months[0] ? months[0] : now > months.at(-1) ? months.at(-1) : now;
  renderTodo();
}
function tick(job, on, el) {
  const { id } = job.planting;
  const key = el.dataset.job;
  const top = el.getBoundingClientRect().top;
  const inList = !!el.closest('#todo-list');
  state.plantings = state.plantings.map((p) => {
    if (p.id !== id) return p;
    const { [job.kind]: _, ...done } = p.done || {};
    return { ...p, done: on ? { ...done, [job.kind]: true } : done };
  });
  save();
  renderTodo();
  // The overdue list above may have changed length: keep the ticked line where it was.
  const same = [...$('todo-body').querySelectorAll('[data-job]')].filter((x) => x.dataset.job === key).find((x) => !!x.closest('#todo-list') === inList);
  if (same) { scrollBy(0, same.getBoundingClientRect().top - top); same.focus({ preventScroll: true }); }
}
function renderTodo() {
  const plants = inOrder();
  if (!plants.length) { go('home'); return; }
  const plan = agenda(plants);
  if (!plan.months.includes(month)) month = plan.months[0];
  const item = (job) => {
    const box = h('input', { type: 'checkbox', checked: isDone(job), 'data-job': `${job.planting.id} ${job.kind}`, onchange: (e) => tick(job, e.target.checked, e.target) });
    return h('li', {}, h('label', { className: `check todo${isDone(job) ? ' done' : ''}` }, box, h('span', {}, ...jobText(job))));
  };
  const day = (date, x) => h('section', { className: 'todo-day', 'data-date': date }, h('h3', {}, calc.toDay(date) === today() ? `Today, ${dayName(date)}` : dayName(date)),
    ...x.short.map((t) => h('p', { className: 'bad' }, t)), ...x.marks.map((t) => h('p', { className: 'mark' }, t)),
    x.jobs.length ? h('ul', {}, ...x.jobs.map(item)) : null);
  const late = [...plan.jobs].filter(([date]) => calc.toDay(date) < today()).map(([date, jobs]) => [date, jobs.filter((j) => !isDone(j))]).filter(([, jobs]) => jobs.length);
  const at = plan.months.indexOf(month);
  const step = (n, label, text) => h('button', { type: 'button', className: 'btn', 'aria-label': label, disabled: !plan.months[at + n], onclick: () => { month = plan.months[at + n]; renderTodo(); $('todo-body').querySelector(`[aria-label="${label}"]`).focus({ preventScroll: true }); } }, text);
  const shortage = (kind) => {
    const list = plan.short.filter((r) => r.kind === kind);
    if (!list.length) return null;
    const most = Math.max(...list.map((r) => r.by));
    const line = (r) => h('button', { type: 'button', className: 'link', onclick: () => openSpace(kind, r.i) }, `${trayText(r.by)}, ${span(r.from, r.to)}${list.length > 1 && r.by === most ? ' (the most)' : ''}`);
    const main = list.length > 3 ? list.filter((r) => r.by === most).slice(0, 1) : list;
    const rest = list.filter((r) => !main.includes(r));
    return h('div', { className: 'shortage' }, h('h3', {}, `Short on ${SPACE[kind][1]}`), ...main.map(line),
      rest.length ? h('details', {}, h('summary', {}, `${rest.length} more date ranges`), ...rest.map(line)) : null);
  };
  const items = plan.items(month);
  $('todo-body').replaceChildren(...[
    shortage('lights'), shortage('mats'),
    late.length ? h('div', { className: 'late' }, h('h3', {}, 'Overdue'), ...late.map(([date, jobs]) => h('div', {}, h('h4', {}, dayName(date)), h('ul', {}, ...jobs.map(item))))) : null,
    h('div', { className: 'month-head' }, step(-1, 'Previous month', '‹'), h('h3', { 'aria-live': 'polite' }, monthName(month)), step(1, 'Next month', '›')),
    monthGrid(plan, month),
    plan.short.length ? h('p', { className: 'cal-key' }, h('span', { className: 'cell short' }), 'Short on lights or heat mats') : null,
    h('div', { id: 'todo-list' }, ...(items.length ? items.map(([date, x]) => day(date, x)) : [h('p', { className: 'hint' }, 'Nothing to do this month.')])),
  ].filter(Boolean));
}

const paperTitle = (kind) => h('h2', {}, planName() ? `${planName()}: ${kind}` : `Seed starting ${kind}`);
function paperNotes(plants) {
  return h('ul', {}, ...plants.filter((p) => p.notes).map((p) => h('li', {}, h('b', {}, nameAndPlace(p)), `: ${p.notes}`)));
}
function paperFacts(plants) {
  const facts = [
    state.capacity != null && `Lights hold ${trayText(state.capacity)}`,
    state.mats != null && `heat mats hold ${trayText(state.mats)}`,
    ...usedPlaces(plants).filter((x) => x.frostAvg).map((x, i) => `${i ? '' : 'average last frost '}${show(x.frostAvg)}${manyPlaces() ? ` at ${placeName(x)}` : ''}`),
    `printed ${show(today())}`,
  ].filter(Boolean).join(', ');
  return h('p', { className: 'facts' }, facts[0].toUpperCase() + facts.slice(1));
}

function paperChart(plants, ranges, mats) {
  const scale = scaleFor(plants);
  const only = manyPlaces() ? null : state.places[0];
  const frost = {};
  const linesFor = (x) => { const own = axis(scale, x && planFrost(x)); own.lines.querySelector('.today')?.remove(); Object.assign(frost, own.frost); return own.lines; };
  const shared = linesFor(only);
  const row = (cls, head, ...cell) => h('tr', { className: cls }, h('th', { scope: 'row' }, ...head), h('td', {}, shared.cloneNode(true), ...cell));
  const rowsFor = (list, lines) => list.map((p) => h('tr', {}, h('th', { scope: 'row' }, h('b', {}, nameAndCount(p)), ' ', h('span', {}, whenText(p))), h('td', {}, lines.cloneNode(true), bar(p, scale))));
  // A table for each garden, so its name and months repeat at the top if it runs onto another page.
  const head = (name, note) => h('thead', {}, h('tr', { className: name ? 'place' : '' }, h('th', {}, ...(name ? [h('b', {}, name), ' ', h('span', {}, note)] : [])), h('td', {}, axis(scale).months)));
  const strip = (name, all, room) => row('trays', [h('b', {}, name), room == null ? null : h('span', {}, ` room for ${num(room)}`)], h('div', { className: 'strip' }, stripTrack(all, scale, room)));
  const counts = (title, all, room) => [h('h3', {}, title), h('ul', { className: 'counts' }, ...all.map((r) => h('li', { className: over(r.total, room) ? 'bad' : '' },
    h('span', {}, span(r.from, r.to)), h('span', {}, num(r.total) + (over(r.total, room) ? `, ${num(r.total - room)} over` : '')))))];
  const trays = h('tbody', { className: 'keep' },
    mats.length ? strip('Trays on heat mats', mats, state.mats) : null,
    strip('Trays under lights', ranges, state.capacity));
  return h('section', {},
    paperTitle('chart'), paperFacts(plants),
    ...(only ? [h('table', {}, head(), h('tbody', {}, ...rowsFor(plants, shared)), ranges.length ? trays : null)]
      : [...usedPlaces(plants).map((x) => h('table', {}, head(placeName(x), frostText(x)), h('tbody', {}, ...rowsFor(plants.filter((p) => placeOf(p) === x), linesFor(x))))),
        ranges.length ? h('table', { className: 'keep' }, head('Trays', 'for all gardens'), trays) : null]),
    legend(plants, frost, false),
    ...(mats.length ? counts('Trays on heat mats', mats, state.mats) : []),
    ...(ranges.length ? counts('Trays under lights', ranges, state.capacity) : []));
}

// One page per month that has something in it.
function paperMonths(plants) {
  const plan = agenda(plants);
  return plan.months.filter((m) => plan.items(m).length).map((m, i) => h('section', {},
    h('h2', {}, `${planName() ? `${planName()}: ` : ''}${monthName(m)}`), i ? null : paperFacts(plants),
    monthGrid(plan, m, true),
    ...plan.items(m).map(([date, x]) => h('div', { className: 'day' },
      h('h3', {}, dayName(date)),
      h('ul', {},
        ...x.short.map((t) => h('li', { className: 'bad' }, `! ${t}`)),
        ...x.marks.map((t) => h('li', { className: 'mark' }, t)),
        ...x.jobs.map((job) => h('li', { className: `job${isDone(job) ? ' done' : ''}` }, ...jobText(job))))))));
}

function renderPaper() {
  const plants = inOrder();
  const ranges = calc.trayRanges(plants);
  const mats = calc.trayRanges(plants, calc.matSpans);
  const pages = () => (plants.length ? [
    $('print-chart').checked ? paperChart(plants, ranges, mats) : null,
    $('print-list').checked ? paperMonths(plants) : null,
    $('print-seeds').checked ? paperSeeds(plants) : null,
  ].flat().filter(Boolean) : []);
  // Notes are printed once, after the last section, or by themselves.
  const noted = plants.some((p) => p.notes);
  $('print-notes-row').hidden = !noted;
  const withNotes = (list) => {
    if (!noted || !$('print-notes').checked) return list;
    if (!list.length) return [h('section', { className: 'notes' }, paperTitle('notes'), paperNotes(plants))];
    list.at(-1).append(h('div', { className: 'notes' }, h('h3', {}, 'Notes'), paperNotes(plants)));
    return list;
  };
  $('paper').replaceChildren(...withNotes(pages()));
  $('print-preview').replaceChildren(...withNotes(pages()));
  $('print-now').disabled = !$('paper').children.length;
  $('print-preview').hidden = $('print-now').disabled;
  fitNumbers();
}
// ---------- Editor ----------
let editing = null; // the planting being edited, or null when adding
let on = {}; // optional stages that are switched on
let before = '';
let autoSow = false; // a new planting follows how its crop is usually started, until that is chosen by hand
const sowing = () => $('how-sow').checked;
const STAGES = { mat: 'mat-set', pot: 'pot', harden: 'harden-set', outside: 'outside-set' };
const allContainers = () => [...CONTAINERS, ...state.containers];

const whole = (input) => { const n = Number(input.value); return input.value !== '' && Number.isInteger(n) && n > 0 ? n : null; };
const amount = (input) => { const n = Number(input.value); return input.value !== '' && n >= 0 ? n : null; };

// One row per tray size: container, trays and plants. Changing trays sets plants, and the reverse.
// Changing the container keeps whichever of the two was typed last.
const rows = { start: [], pot: [] };
let potFollows = false; // potted plants still track the number started
let rowId = 0;

function sizeRow(group, size) {
  const id = `size${++rowId}`;
  const list = allContainers();
  const c = size.container;
  // Keep a container that has since been removed from Setup.
  if (c && c.id !== 'custom' && !list.some((x) => x.id === c.id)) list.push(c);
  const select = h('select', { id: id + '-box' }, ...list.map((x) => h('option', { value: x.id }, x.name)), h('option', { value: 'custom' }, 'Other cell count'));
  select.value = c ? c.id : 'custom';
  const number = (name, value, mode, step) => h('input', { id: `${id}-${name}`, type: 'number', inputMode: mode, min: '0', step, value: value == null ? '' : num(value) });
  const per = number('per', c?.id === 'custom' ? c.per : null, 'numeric', '1');
  const trays = number('trays', size.trays, 'decimal', '0.5');
  const plants = number('plants', size.plants, 'numeric', '1');
  let typed = c && size.plants != null && size.plants !== calc.plantsFor(size.trays, c.per) ? 'plants' : 'trays';

  const container = () => {
    if (select.value !== 'custom') { const x = list.find((y) => y.id === select.value); return { id: x.id, name: x.name, per: x.per, spots: x.spots }; }
    const n = whole(per);
    return n ? { id: 'custom', name: `${n} per tray`, per: n, spots: 1 } : null;
  };
  const sync = () => {
    const x = container();
    if (!x) return;
    if (typed === 'trays') { const n = amount(trays); plants.value = n == null ? '' : calc.plantsFor(n, x.per); }
    else { const n = whole(plants); trays.value = n == null ? '' : num(calc.traysFor(n, x.per)); }
  };
  const edited = () => { if (group === 'pot') potFollows = false; };
  const nudge = (dir) => {
    const n = amount(trays) ?? 0;
    trays.value = num(Math.max(0.5, dir > 0 ? Math.floor(n * 2 + 1) / 2 : Math.ceil(n * 2 - 1) / 2));
    typed = 'trays';
    edited();
    sync();
    refresh();
  };
  trays.addEventListener('input', () => { typed = 'trays'; edited(); sync(); });
  plants.addEventListener('input', () => { typed = 'plants'; edited(); sync(); });
  select.addEventListener('input', sync);
  per.addEventListener('input', sync);

  const perRow = h('label', {}, 'Plants per tray', per);
  const remove = h('button', { type: 'button', className: 'btn quiet', onclick: () => { edited(); rows[group] = rows[group].filter((x) => x !== row); el.remove(); refresh(); } }, 'Remove', h('span', { className: 'sr' }, ' this tray size'));
  const el = h('div', { className: 'size' },
    h('div', { className: 'which' }, h('label', {}, 'Container', select), remove),
    perRow,
    h('div', { className: 'qty' },
      h('div', { className: 'field' }, h('label', { htmlFor: trays.id }, 'Trays'),
        h('div', { className: 'step' },
          h('button', { type: 'button', className: 'btn', 'aria-label': 'Half a tray less', onclick: () => nudge(-1) }, '−'),
          trays,
          h('button', { type: 'button', className: 'btn', 'aria-label': 'Half a tray more', onclick: () => nudge(1) }, '+'))),
      h('label', {}, 'Plants', plants)));
  const row = {
    el, per, trays, plants,
    get: () => ({ container: container(), trays: amount(trays), plants: whole(plants) }),
    set: (n) => { typed = 'plants'; plants.value = n || ''; sync(); },
    show: (only) => { perRow.hidden = select.value !== 'custom'; remove.hidden = only; },
  };
  return row;
}
function setRows(group, sizes) {
  rows[group] = sizes.map((x) => sizeRow(group, x));
  $(group === 'pot' ? 'pot-sizes' : 'sizes').replaceChildren(...rows[group].map((x) => x.el));
}
const box = (id) => CONTAINERS.find((c) => c.id === id);
const fullTray = (c) => ({ container: c, trays: 1, plants: c.per });

function openEditor(p) {
  $('copied').textContent = '';
  editing = p || null;
  $('editor-title').textContent = p ? 'Edit planting' : 'Add planting';
  $('delete').hidden = !p;
  autoSow = !p;
  fill(p || { crop: 'tomatoes', place: state.lastPlace, sizes: [fullTray(box('c72'))] });
  for (const el of $('form').querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  if (!$('editor').open) $('editor').showModal();
  refresh();
  $('form').querySelector('.sheet-body').scrollTop = 0;
  before = JSON.stringify(read());
}

function fill(p) {
  $(p.sow ? 'how-sow' : 'how-trays').checked = true;
  $('sow-seeds').value = (p.sow && p.seeds) || '';
  $('crop').value = p.crop;
  $('crop-name').value = p.cropName || '';
  $('variety').value = p.variety || '';
  $('notes').value = p.notes || '';
  $('place').replaceChildren(...placeOptions());
  $('place').value = placeOf(p).id;
  $('place-row').hidden = !manyPlaces();
  $('transplant').value = p.transplant || '';
  $('start').value = p.start || '';
  setRows('start', p.sizes.length ? p.sizes : [fullTray(box('c72'))]);
  on = { mat: p.mat != null, pot: !!p.potUp, harden: p.harden != null, outside: p.outside != null };
  $('pot-date').value = p.potUp?.date || '';
  setRows('pot', p.potUp?.sizes || []);
  potFollows = rows.pot.length === 1 && calc.totalPlants(p.sizes) === p.potUp.sizes[0].plants;
  $('seeds-per').value = (!p.sow && p.seeds) || calc.SEEDS_PER_CELL;
  $('mat').value = p.mat || '';
  $('harden').value = p.harden || '';
  $('outside').value = p.outside || '';
}

function read() {
  const v = readAll();
  if (!sowing()) return v;
  const { crop, cropName, variety, notes, place, transplant } = v;
  return { crop, cropName, variety, notes, place, transplant, sow: true, sizes: [], seeds: $('sow-seeds').value === '' && !$('sow-seeds').validity.badInput ? null : Number($('sow-seeds').value) };
}
function readAll() {
  return {
    crop: $('crop').value,
    cropName: $('crop').value === 'other' ? $('crop-name').value.trim() : '',
    variety: $('variety').value.trim(),
    notes: $('notes').value.trim(),
    place: $('place').value,
    transplant: $('transplant').value,
    start: $('start').value,
    sizes: rows.start.map((x) => x.get()),
    seeds: Number($('seeds-per').value),
    mat: on.mat ? $('mat').value : null,
    potUp: on.pot ? { date: $('pot-date').value, sizes: rows.pot.map((x) => x.get()) } : null,
    harden: on.harden ? $('harden').value : null,
    outside: on.outside ? $('outside').value : null,
  };
}

// Suggestions only ever fill a field when tapped. Focus stays on the button, because focusing a
// date field opens the phone's date picker.
function hint(id, text, input, dates) {
  const el = $(id);
  const list = [...new Set(dates || [])];
  if (el.dataset.key !== text + list) {
    el.dataset.key = text + list;
    el.replaceChildren(...(text ? [h('div', {}, text)] : []));
    if (list.length) {
      el.append(h('div', { className: 'chips' }, ...list.map((d) => {
        const chip = h('button', { type: 'button', className: 'chip', onclick: () => { $(input).value = d; $(input).removeAttribute('aria-invalid'); refresh(); } }, show(d));
        chip.dataset.date = d;
        return chip;
      })));
    }
  }
  for (const chip of el.querySelectorAll('.chip')) chip.setAttribute('aria-pressed', String(chip.dataset.date === $(input).value));
}
const about = ([a, b]) => {
  const w = (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'week' : 'weeks'}`;
  if (a === 0 && b === 0) return 'on your last frost date';
  const side = a < 0 ? 'before' : 'after';
  const [lo, hi] = [Math.min(Math.abs(a), Math.abs(b)), Math.max(Math.abs(a), Math.abs(b))];
  return `${lo === hi ? w(lo) : lo ? `${lo} to ${w(hi)}` : `up to ${w(hi)}`} ${side} last frost`;
};
const weeksText = ([a, b]) => (a === b ? `${a} weeks` : `${a} to ${b} weeks`);

function warnText(w, p) {
  const crop = shortName(cropOf(p.crop))?.replace(/^(.*): (.*)$/, (_, kind, type) => `${type} ${kind.toLowerCase()}`); // "Hot peppers"
  if (w.kind === 'young' || w.kind === 'old') return `${w.weeks} ${w.weeks === 1 ? 'week' : 'weeks'} from start to transplant is ${w.kind === 'old' ? 'long' : 'short'} for ${crop}. Suggested: ${weeksText(w.range)}.`;
  if (w.kind === 'early') return `${p.sow ? 'Sowing' : w.at === 'outside' ? 'Outside for good' : 'Transplanting'} ${show(p[w.at])} is early for ${crop}. Suggested: ${show(w.ok)} or later, ${w.earliest ? '' : 'which is '}${about([w.earliest, w.earliest])}.`;
  if (w.kind === 'frost') return `Frost is still possible until ${show(placeOf(p).frostSafe)}, ${manyPlaces() ? `the safe last frost at ${placeName(placeOf(p))}` : 'your safe last frost'}. Be ready to protect them.`;
  return 'No hardening off is planned.';
}
const link = ([name, href]) => h('a', { href, target: '_blank', rel: 'noopener' }, name);
const johnnys = (crop) => (crop.byGuide ? GUIDES[crop.id].slice(1).find(([, url]) => url.includes('johnnyseeds')) : SOURCES.calculator);

function renderWarnings(crop, v) {
  const all = calc.orderNotes(v).length ? [] : calc.warnings(crop, v, frostFor(v));
  for (const at of ['transplant', 'start', 'outside', 'harden']) {
    const el = $('warn-' + at);
    const mine = all.filter((w) => w.at === at);
    const texts = mine.map((w) => warnText(w, v));
    const key = v.crop + !!v.sow + texts.join();
    if (el.dataset.key === key) continue; // leave links alone while typing elsewhere
    el.dataset.key = key;
    el.replaceChildren(...mine.map((w, i) => {
      const from = w.kind === 'frost' ? [] : w.kind === 'noHarden' ? [SOURCES.unhSeed, SOURCES.uvmHarden] : v.sow ? [SOURCES[w.by]] : [johnnys(crop), w.by && SOURCES[w.by]].filter(Boolean);
      return h('div', { className: `warn${w.quiet ? ' quiet' : ''}` }, h('b', {}, texts[i]), from.length ? h('div', { className: 'from' }, ...from.map(link)) : null);
    }));
  }
}

const SPROUT_FROM = { UMaine: 'umaineSeeds', 'Iowa State': 'iowa', 'Colorado State': 'colorado', Delaware: 'delaware' };
function sproutSources(crop) {
  if (!crop.sprout) return [];
  if (crop.id === 'cardoon') return [SOURCES.territorialCardoon];
  if (crop.group === 'Herbs') return [SOURCES.herbChart];
  if (crop.group === 'Flowers') return [SOURCES.flowerGuide];
  const guide = { artichoke: SOURCES.artichokeSheet, peppers: SOURCES.pepperTips, 'hot-peppers': SOURCES.pepperTips }[crop.id] || GUIDES[crop.id].slice(1).find(([, url]) => url.includes('johnnyseeds'));
  return crop.sproutFrom.split(' and ').map((name) => (SPROUT_FROM[name] ? SOURCES[SPROUT_FROM[name]] : guide));
}
// What the sources say about sowing a crop in the garden, and the dates that gives.
const sourceName = (key) => SOURCES[key][0].split(':')[0].replace(/’s .*/, '’s');
const sowSources = (crop) => { const s = SOW[crop.id] || {}; return [...new Set([s.by, s.soilBy, s.earliestBy])].filter(Boolean).map((k) => SOURCES[k]); };
function hintSow(crop, v) {
  const s = SOW[crop?.id];
  if (!s) { hint('hint-transplant', crop ? 'No suggested date for sowing this in the garden. Type your own.' : '', 'transplant'); return; }
  const soil = s.soil && (s.soilBy ? `${sourceName(s.soilBy)} says the soil should be at least ${s.soil}°F.` : `Soil should be at least ${s.soil}°F.`);
  const season = calc.frostIn(placeOf(v), nextSeason([v.transplant]));
  const dates = calc.sowRange(crop, season);
  const when = s.weeks && (s.after ? `${sourceName(s.by)} says after last frost${dates ? `: average ${show(dates[0])}${dates[1] ? `, safe ${show(dates[1])}` : ''}` : ''}.` : `${sourceName(s.by)} suggests ${about(s.weeks)}${dates ? `: ${span(...dates)}` : ''}.`);
  const add = s.weeks && !dates && `Add ${manyPlaces() ? `the frost date for ${placeName(placeOf(v))}` : 'your frost date'} in Setup to see dates.`;
  hint('hint-transplant', [when, s.note, soil, add].filter(Boolean).join(' '), 'transplant', dates);
}
function renderGuides(crop) {
  const el = $('guides');
  el.hidden = !crop;
  const sow = sowing();
  if (!crop || el.dataset.crop === crop.id + sow) return;
  el.dataset.crop = crop.id + sow;
  const [tip, ...own] = GUIDES[crop.id];
  const isJohnnys = ([, url]) => url.includes('johnnyseeds') || url.includes('almanac.com');
  const list = (items) => h('ul', {}, ...items.map((x) => h('li', {}, link(x))));
  el.querySelector('summary').textContent = `${tip && !sow ? 'Tips and sources' : 'Sources'} for ${shortName(crop)}`;
  const sprout = sow ? [] : sproutSources(crop);
  const dates = sow ? sowSources(crop) : crop.weeks ? [johnnys(crop)] : [];
  $('guides-body').replaceChildren(...[
    tip && !sow && h('p', {}, /\)\.?$/.test(tip) ? tip : `${tip} (Johnny’s)`),
    h('h3', {}, 'Growing guides'),
    list([...own.filter((x) => !isJohnnys(x)), ...GENERAL[crop.group].map((k) => SOURCES[k]), ...own.filter(isJohnnys)]),
    dates.length && h('h3', {}, 'Suggested dates'),
    dates.length && list(dates),
    sprout.length && h('h3', {}, 'Days to sprout'),
    sprout.length && list(sprout),
  ].filter(Boolean));
}

function refresh() {
  $('light').textContent = '';
  if (on.pot && potFollows) rows.pot[0].set(calc.totalPlants(rows.start.map((x) => x.get())));
  const v = read();
  const crop = cropOf(v.crop);
  $('crop-name-row').hidden = v.crop !== 'other';
  for (const el of document.querySelectorAll('.for-trays')) el.hidden = !!v.sow;
  $('sow-seeds-row').hidden = !v.sow;
  $('when-title').textContent = v.sow ? 'Sow in the garden' : 'Transplant';
  if (v.sow) {
    hintSow(crop, v);
    renderGuides(crop);
    renderWarnings(crop, v);
    renderPreview(v);
    return;
  }
  for (const list of [rows.start, rows.pot]) list.forEach((x) => x.show(list.length === 1));
  for (const [k, id] of Object.entries(STAGES)) {
    $(id).hidden = !on[k];
    document.querySelector(`[data-add="${k}"]`).hidden = !!on[k];
  }

  const set = calc.setOutRange(crop, calc.frostIn(placeOf(v), nextSeason([v.transplant])).frostAvg);
  if (!crop?.setOut) hint('hint-transplant', crop?.outNote || '', 'transplant');
  else if (set) hint('hint-transplant', `Johnny’s suggests ${about(crop.setOut)}: ${span(...set)}.`, 'transplant', set);
  else hint('hint-transplant', `Johnny’s suggests ${about(crop.setOut)}. Add ${manyPlaces() ? `the frost date for ${placeName(placeOf(v))}` : 'your frost date'} in Setup to see dates.`, 'transplant');

  const range = calc.startRange(crop, v.transplant);
  if (range) hint('hint-start', `Johnny’s suggests ${weeksText(crop.weeks)} before transplant: ${span(...range)}.${crop.startNote ? ` ${crop.startNote}` : ''}`, 'start', range);
  else hint('hint-start', crop?.weeks && !v.transplant ? 'Set the transplant date to see when to start.' : '', 'start');

  const total = (sizes) => (sizes.length > 1 ? `Total: ${calc.totalPlants(sizes)} plants in ${trayText(sizes.reduce((n, x) => n + (x.trays || 0), 0))}` : '');
  $('total').textContent = total(v.sizes);
  const cells = calc.totalPlants(v.sizes);
  $('hint-seeds').textContent = cells && v.seeds > 0 ? `${calc.seedsFor(v).toLocaleString('en-US')} seeds for ${cells.toLocaleString('en-US')} cells. Thin to one plant in each.` : '';
  $('pot-total').textContent = on.pot ? total(v.potUp.sizes) : '';

  const off = calc.matRange(crop, v.start);
  // Each line says the date it would add.
  const slot = (k, text, d) => { document.querySelector(`[data-add="${k}"] span`).textContent = d ? `${text} ${show(d)}` : text; };
  if (crop?.cool) slot('mat', 'Heat mat (not usually needed)');
  else slot('mat', off ? 'Heat mat until' : 'Heat mat', off?.[1]);
  hint('hint-mat', [
    crop?.cool && `${shortName(crop)} germinates best in cool soil, below 70°F, so a mat may not help.`,
    crop?.sprout && `Takes ${[...new Set(crop.sprout)].join(' to ')} days to sprout (${crop.sproutFrom}).`,
    crop?.matNote,
    'Move trays off once about half have sprouted. They count as under lights the whole time.',
  ].filter(Boolean).join(' '), 'mat', off);

  const halfway = calc.potUpSuggestion(crop, v.sizes, v.start, v.transplant);
  slot('pot', 'Pot up', halfway);
  hint('hint-pot', `${halfway ? 'Halfway between start and transplant. ' : ''}Go by the plant: seedlings can move once they have one or two sets of true leaves.`, 'pot-date', halfway && [halfway]);
  const hs = calc.hardenSuggestion(v.transplant);
  slot('harden', 'Harden off', hs);
  slot('outside', 'Outside for good', calc.outsideSuggestion(v.transplant));
  hint('hint-harden', `${hs ? '1 week before transplant. ' : ''}Still counts as under lights, since plants come back in.`, 'harden', hs && [hs]);
  const os = calc.outsideSuggestion(v.transplant);
  hint('hint-outside', 'Frees their space under the lights.', 'outside', os && [os]);

  renderGuides(crop);
  renderWarnings(crop, v);
  renderPreview(v, range);
}

// The worst shortage on dates the plantings being edited are part of.
function shortfall(name, all, own, room) {
  const r = own.length && worstOf(all.filter((x) => over(x.total, room) && x.to >= own[0].from && x.from <= own.at(-1).to));
  return r ? `${shortOn(name, r.total - room)}, ${span(r.from, r.to)}` : null;
}

// The planting being edited, drawn against the rest of the plan as dates are filled in.
function renderPreview(v, range) {
  const el = $('preview');
  if (!v.transplant) { el.replaceChildren(`Your timeline appears here once you set a ${v.sow ? 'sowing' : 'transplant'} date.`); return; }
  const ready = (sizes) => sizes.every((x) => x.container && x.plants && x.trays != null);
  const draft = { ...v, potUp: v.potUp?.date && ready(v.potUp.sizes) ? v.potUp : null };
  const others = state.plantings.filter((p) => p.id !== editing?.id);
  const guess = !v.start && range ? { start: range[0], transplant: v.transplant } : null;
  const scale = scaleFor([...others, draft, ...(guess ? [guess] : [])]);
  const { months, lines } = axis(scale, frostFor(v));
  const track = bar(draft, scale);
  if (guess) track.prepend(scale.box(calc.toDay(guess.start), calc.toDay(guess.transplant), 'ghost'));
  const counted = !v.sow && v.start && ready(v.sizes);
  const ranges = calc.trayRanges(counted ? [...others, draft] : others);
  const notes = calc.orderNotes(v);
  const mine = counted ? calc.trayRanges([draft]) : [];
  const mats = calc.trayRanges(counted ? [...others, draft] : others, calc.matSpans);
  const myMats = counted ? calc.trayRanges([draft], calc.matSpans) : [];
  const problems = [shortfall('heat mats', mats, myMats, state.mats), shortfall('lights', ranges, mine, state.capacity)].filter(Boolean);
  let text = 'Trays under lights for your whole plan';
  if (notes.length) text = notes[0];
  else if (v.sow) text = `Sown in the garden, so it uses no trays.${ranges.length ? ' These are for the rest of your plan.' : ''}`;
  else if (!v.start) text = guess ? 'Dashed: the suggested start. Set a start date.' : 'Set a start date.';
  else if (problems.length) text = '';
  else if (state.capacity != null && counted) text = `Fits under your lights, which hold ${trayText(state.capacity)}.`;
  const showMats = on.mat && mats.length;
  el.replaceChildren(
    h('div', { className: 'gantt' }, months, lines, h('div', { className: 'draft' }, track)),
    ranges.length || !v.sow ? h('div', { className: 'strip' },
      ...(showMats ? [h('span', { className: 'cap' }, 'Heat mats'), stripTrack(mats, scale, state.mats), h('span', { className: 'cap' }, 'Lights')] : []),
      stripTrack(ranges, scale)) : '',
    ...(text ? [text] : problems).map((x) => h('div', { className: `cap2${notes.length || !text ? ' over' : ''}` }, x)));
  fitNumbers();
}

// Cells that are already big enough stay as they are. The rest move up to the crop's usual size if
// that is a real step up, otherwise to pots.
function potFor(v) {
  const crop = cropOf(v.crop);
  const small = v.sizes.filter((x) => calc.needsPotUp(crop, x.container));
  const keep = small.length ? v.sizes.filter((x) => x.container && !small.includes(x)) : [];
  const to = (small.length && CONTAINERS.find((c) => c.per === crop.typical)) || box('p350');
  const plants = calc.totalPlants(small.length ? small : v.sizes);
  return { date: calc.potUpSuggestion(crop, v.sizes, v.start, v.transplant), sizes: [{ container: to, plants, trays: calc.traysFor(plants, to.per) }, ...keep], keep };
}

function addStage(k) {
  const v = read();
  const crop = cropOf(v.crop);
  on[k] = true;
  if (k === 'pot') {
    const { date, sizes, keep } = potFor(v);
    $('pot-date').value = date || '';
    setRows('pot', sizes);
    potFollows = !keep.length;
  }
  if (k === 'mat') $('mat').value = calc.matRange(crop, v.start)?.[1] || '';
  if (k === 'harden') $('harden').value = calc.hardenSuggestion(v.transplant) || '';
  if (k === 'outside') $('outside').value = calc.outsideSuggestion(v.transplant) || '';
  refresh();
  $(STAGES[k]).scrollIntoView({ block: 'nearest' });
}

function addSize(group) {
  const used = rows[group].map((x) => x.get().container?.id);
  const next = ['c72', 'c50', 'p350', 'c128', 'c38', 'c36', 'c24', 'c18', 'c200', 'p525'].find((id) => !used.includes(id)) || 'c72';
  const row = sizeRow(group, fullTray(box(next)));
  rows[group].push(row);
  $(group === 'pot' ? 'pot-sizes' : 'sizes').append(row.el);
  if (group === 'pot') potFollows = false;
  refresh();
  row.el.scrollIntoView({ block: 'nearest' });
}

// Saves the form into the plan. Returns the planting, or null if something is missing.
function savePlanting() {
  const v = read();
  const bad = [];
  const need = (ok, el, text) => { if (ok) el.removeAttribute('aria-invalid'); else { el.setAttribute('aria-invalid', 'true'); bad.push([el, text]); } };
  const needSizes = (list) => list.forEach((x) => {
    const got = x.get();
    need(got.container, x.per, 'Enter how many plants fit in a tray.');
    need(got.plants, x.plants, 'Enter trays or plants, as a whole number of plants.');
    need(got.trays != null, x.trays, 'Enter how many trays.');
  });
  need(v.crop !== 'other' || v.cropName, $('crop-name'), 'Enter a crop name.');
  need(v.transplant, $('transplant'), `Choose a ${v.sow ? 'sowing' : 'transplant'} date.`);
  if (v.sow) need(v.seeds == null || (Number.isInteger(v.seeds) && v.seeds > 0), $('sow-seeds'), 'Enter seeds as a whole number, or leave it blank.');
  else {
    need(v.start, $('start'), 'Choose a start date.');
    needSizes(rows.start);
    need(Number.isInteger(v.seeds) && v.seeds > 0, $('seeds-per'), 'Enter seeds per cell as a whole number, 1 or more.');
    if (on.mat) need(v.mat, $('mat'), 'Choose when trays come off the heat mat, or remove it.');
    if (v.potUp) {
      need(v.potUp.date, $('pot-date'), 'Choose a pot-up date, or remove potting up.');
      needSizes(rows.pot);
    }
    if (on.harden) need(v.harden, $('harden'), 'Choose when hardening off begins, or remove it.');
    if (on.outside) need(v.outside, $('outside'), 'Choose when plants go outside for good, or remove it.');
  }
  $('light').textContent = bad.length ? bad[0][1] : '';
  if (bad.length) {
    const el = bad[0][0];
    el.scrollIntoView({ block: 'center' });
    if (el.type !== 'date') el.focus({ preventScroll: true }); // focusing a date opens its picker
    return null;
  }
  const saved = { ...v, id: editing?.id || newId() };
  if (editing?.done) saved.done = calc.keepDone({ ...v, done: editing.done });
  if (editing) state.plantings = state.plantings.map((p) => (p.id === saved.id ? saved : p));
  else state.plantings.push(saved);
  state.lastPlace = saved.place;
  save();
  render();
  return saved;
}
function submit(e) {
  e.preventDefault();
  if (savePlanting()) $('editor').close();
}
// Plantings often differ only by variety, so a copy keeps everything else.
function saveAndCopy() {
  const saved = savePlanting();
  if (!saved) return;
  openEditor();
  autoSow = false;
  fill({ ...saved, variety: '' });
  refresh();
  before = JSON.stringify(read());
  $('editor-title').textContent = 'New copy';
  $('copied').textContent = `Saved ${fullName(saved)}. This copy isn’t saved yet. Change the variety or anything else that’s different.`;
}
const changed = () => JSON.stringify(read()) !== before;
async function closeEditor() {
  if (!changed() || await ask('Discard your changes to this planting?', 'Discard', 'Keep editing')) $('editor').close();
}

// ---------- Edit several ----------
let picked = null; // ids ticked on the plan, or null when not choosing
let edits = {};
let undo = null;
const noEdits = () => ({ days: 0, along: false, dates: {}, add: {}, remove: {}, place: null, seeds: null, notes: null });
const BULK = {
  outside: ['Outside for good', 'From'],
  harden: ['Harden off', 'Begins'],
  potUp: ['Pot up', 'Date'],
  mat: ['Heat mat', 'Off the mat'],
};
const chosen = () => inOrder().filter((p) => picked?.has(p.id));
function suggestStage(k, p) {
  if (k === 'potUp') { const pot = potFor(p); return pot.date ? { date: pot.date, sizes: pot.sizes } : null; }
  if (k === 'mat') return calc.matRange(cropOf(p.crop), p.start)?.[1] || null;
  return (k === 'harden' ? calc.hardenSuggestion : calc.outsideSuggestion)(p.transplant);
}
function showBar(id) { for (const x of ['bar', 'pick-bar', 'undo-bar']) $(x).hidden = x !== id; $('open-menu').hidden = id === 'pick-bar'; }
function startPicking() { picked = new Set(); showBar('pick-bar'); render(); }
function stopPicking() { picked = null; showBar('bar'); render(); }
function togglePick(id) { if (!picked.delete(id)) picked.add(id); render(); $('plan').querySelector(`[data-id="${id}"]`)?.focus({ preventScroll: true }); }
function renderPicks() {
  const n = chosen().length;
  $('pick-all').textContent = n === state.plantings.length ? 'None' : 'All';
  $('pick-edit').disabled = !n;
  $('pick-edit').textContent = n ? `Edit ${n}` : 'Tick plantings';
}

function openBulk() {
  edits = noEdits();
  const n = chosen().length;
  $('bulk-title').textContent = `Edit ${n} ${n === 1 ? 'planting' : 'plantings'}`;
  const set = (id, title, ...kids) => h('fieldset', { id }, h('legend', {}, title), ...kids);
  const date = (k, label) => h('label', {}, label, h('input', { id: `b-${k}`, type: 'date', oninput: (e) => { edits.dates[k] = e.target.value; renderBulk(); } }));
  const hintFor = (k) => h('div', { className: 'hint', id: `b-${k}-hint` });
  const moves = [[-7, '−1 week'], [-1, '−1 day'], [1, '+1 day'], [7, '+1 week']];
  const sown = chosen().filter((p) => p.sow).length;
  $('bulk-body').replaceChildren(
    set('b-move', 'Move every date',
      h('div', { className: 'moves' }, ...moves.map(([d, text]) => h('button', { type: 'button', className: 'btn', onclick: () => { edits.days += d; renderBulk(); } }, text))),
      hintFor('days')),
    manyPlaces() ? set('b-place-set', 'Garden', h('select', { id: 'b-place', 'aria-label': 'Garden', oninput: (e) => { edits.place = e.target.value || null; renderBulk(); } },
      new Set(chosen().map(placeOf)).size > 1 ? h('option', { value: '' }, 'Leave as they are') : null, ...placeOptions()), h('div', { className: 'hint' }, 'Dates stay the same. Suggestions and frost warnings use this garden’s frost dates.')) : '',
    set('b-transplant-set', sown === n ? 'Sow in the garden' : sown ? 'Transplant or sow in the garden' : 'Transplant', date('transplant', 'Date'), hintFor('transplant'),
      h('label', { className: 'check', hidden: sown === n }, h('input', { id: 'b-along', type: 'checkbox', onchange: (e) => { edits.along = e.target.checked; renderBulk(); } }), 'Move their other dates with it')),
    ...Object.entries(BULK).flatMap(([k, [title, label]]) => {
      const add = () => { edits.add[k] = true; renderBulk(); };
      return [
        h('button', { type: 'button', className: 'slot', id: `b-${k}-slot`, onclick: add }, h('span', {}, title)),
        set(`b-${k}-set`, title,
          h('button', { type: 'button', className: 'btn quiet remove', onclick: () => { edits.remove[k] = true; edits.add[k] = false; delete edits.dates[k]; renderBulk(); } }, 'Remove', h('span', { className: 'sr' }, ` ${title}`)),
          date(k, label), hintFor(k), h('button', { type: 'button', className: 'btn', id: `b-${k}-more`, onclick: add })),
      ];
    }),
    set('b-start-set', 'Start seeds', date('start', 'Date'), hintFor('start'),
      h('label', {}, 'Seeds per cell', h('input', { id: 'b-seeds', type: 'number', inputMode: 'numeric', min: 1, step: 1, oninput: readSeeds, onblur: renderBulk })), hintFor('seeds')),
    set('b-notes-set', 'Notes',
      h('label', {}, 'New note', h('textarea', { id: 'b-notes', rows: 3, value: calc.NOTE, oninput: readNotes })),
      h('div', { className: 'chips' }, h('button', { type: 'button', className: 'chip', onclick: () => { const el = $('b-notes'); el.setRangeText(calc.NOTE, el.selectionStart, el.selectionEnd, 'end'); readNotes(); } }, 'Insert current note')),
      hintFor('notes')));
  if (manyPlaces()) $('b-place').value = new Set(chosen().map(placeOf)).size > 1 ? '' : placeOf(chosen()[0]).id;
  $('b-start-set').hidden = sown === n;
  $('bulk').showModal();
  renderBulk();
  $('bulk-body').scrollTop = 0;
  $('bulk-gantt').scrollTop = 0;
}
function readSeeds() {
  const n = Number($('b-seeds').value);
  edits.seeds = Number.isInteger(n) && n > 0 ? n : null; // blank leaves them as they are
  renderBulk();
}
function readNotes() {
  const text = $('b-notes').value;
  edits.notes = text === calc.NOTE ? null : text;
  renderBulk();
}
const bulkDrafts = () => chosen().map((p) => calc.bulkEdit(p, edits, suggestStage));
const bulkChanged = () => JSON.stringify(bulkDrafts()) !== JSON.stringify(chosen().map((p) => calc.bulkEdit(p, noEdits(), suggestStage)));

function renderBulk() {
  const list = bulkDrafts();
  const n = list.length;
  const others = state.plantings.filter((p) => !picked.has(p.id));
  const all = [...others, ...list];
  const scale = scaleFor(all);
  $('bulk-gantt').replaceChildren(gantt(list, scale, (p) => {
    const problem = calc.orderNotes(p)[0] || calc.warnings(cropOf(p.crop), p, frostFor(p)).filter((w) => !w.quiet).map((w) => warnText(w, p))[0];
    return h('div', { className: 'draft' }, h('b', {}, nameAndCount(p)), bar(p, scale), problem ? h('small', {}, problem) : null);
  }).el);
  const ranges = calc.trayRanges(all);
  const mats = calc.trayRanges(all, calc.matSpans);
  const problems = [shortfall('heat mats', mats, calc.trayRanges(list, calc.matSpans), state.mats), shortfall('lights', ranges, calc.trayRanges(list), state.capacity)].filter(Boolean);
  $('bulk-strip').replaceChildren(
    !ranges.length ? '' : h('div', { className: 'strip' },
      ...(list.some((p) => p.mat) ? [h('span', { className: 'cap' }, 'Heat mats'), stripTrack(mats, scale, state.mats), h('span', { className: 'cap' }, 'Lights')] : []),
      stripTrack(ranges, scale)),
    ...(problems.length ? problems : !ranges.length ? [] : ['Trays under lights for your whole plan']).map((x) => h('div', { className: `cap2${problems.length ? ' over' : ''}` }, x)));

  const { days } = edits;
  $('b-days-hint').textContent = days ? `Moved ${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ${days > 0 ? 'later' : 'earlier'}.` : 'Includes transplant and every stage.';
  // A field shows the date they share. When they differ it is empty and the hint gives the range.
  const field = (k, dates, scope) => {
    const sorted = [...dates].sort();
    const same = sorted[0] === sorted.at(-1);
    const el = $(`b-${k}`);
    const value = (same && sorted[0]) || '';
    if (el.value !== value && document.activeElement !== el) el.value = value;
    $(`b-${k}-hint`).textContent = [sorted.length && !same && `Now ${span(sorted[0], sorted.at(-1))}. A date here is given to ${scope}.`].filter(Boolean).join(' ');
  };
  const everyone = n === 1 ? 'this planting' : `all ${n}`;
  field('transplant', list.map((p) => p.transplant), everyone);
  // Everything from here to the notes is only for the ones started in trays.
  const inTrays = list.filter((p) => !p.sow);
  const trayed = inTrays.length;
  const allTrays = trayed === n ? everyone : trayed === 1 ? 'the one in trays' : `the ${trayed} in trays`;
  field('start', inTrays.map((p) => p.start), allTrays);
  for (const k of Object.keys(BULK)) {
    const dates = list.map((p) => (k === 'potUp' ? p.potUp?.date : p[k])).filter(Boolean);
    const missing = trayed - dates.length;
    const open = dates.length > 0 || !!edits.add[k];
    $(`b-${k}-slot`).hidden = open || !trayed;
    $(`b-${k}-set`).hidden = !open;
    field(k, dates, k === 'potUp' && missing ? 'the ones that have it' : allTrays);
    const more = $(`b-${k}-more`);
    more.hidden = !missing || !!edits.add[k];
    more.textContent = `Add to the other ${missing}`;
    if (missing && open) {
      const why = !edits.add[k] ? `${dates.length} of ${trayed} have this.`
        : k === 'potUp' ? `${missing} of ${trayed} already start in a big enough container. Add pot up to those one at a time.`
          : `${missing} of ${trayed} have no suggested date. Set one here.`;
      $(`b-${k}-hint`).textContent = `${why} ${$(`b-${k}-hint`).textContent}`.trim();
    }
  }
  const per = inTrays.map((p) => p.seeds ?? calc.SEEDS_PER_CELL).sort((a, b) => a - b);
  const same = per[0] === per.at(-1);
  const el = $('b-seeds');
  const bad = el.validity.badInput || (el.value !== '' && !edits.seeds && document.activeElement === el);
  if (document.activeElement !== el && !bad) el.value = same ? per[0] ?? '' : '';
  el.setAttribute('aria-invalid', String(bad));
  const count = (x) => x.toLocaleString('en-US');
  $('b-seeds-hint').textContent = bad ? 'Enter a whole number, 1 or more.'
    : `${same ? '' : `Now ${per[0]} to ${per.at(-1)}. A number here is given to ${allTrays}. `}${count(inTrays.reduce((t, p) => t + calc.seedsFor(p), 0))} seeds for ${count(inTrays.reduce((t, p) => t + calc.totalPlants(p.sizes), 0))} cells.`;
  const text = $('b-notes').value;
  const sample = list.find((p) => p.notes && state.plantings.find((x) => x.id === p.id).notes) || list[0];
  $('b-notes-hint').textContent = (text.includes(calc.NOTE) ? `${calc.NOTE} stands for each planting’s own note.` : text.trim() ? 'Replaces each planting’s current note.' : 'Removes each planting’s current note.')
    + (edits.notes?.trim() ? ` ${fullName(sample)}: “${sample.notes}”` : '');
  $('bulk-save').disabled = bad || !bulkChanged();
  fitNumbers();
}
function saveBulk() {
  undo = state.plantings;
  const n = picked.size;
  state.plantings = state.plantings.map((p) => (picked.has(p.id) ? calc.bulkEdit(p, edits, suggestStage) : p));
  save();
  picked = null;
  $('bulk').close();
  render();
  $('undo-text').textContent = `Changed ${n} ${n === 1 ? 'planting' : 'plantings'}.`;
  showBar('undo-bar');
}
async function closeBulk() {
  if (!bulkChanged() || await ask('Discard your changes to these plantings?', 'Discard', 'Keep editing')) $('bulk').close();
}

// ---------- Setup ----------
function openSetup() {
  $('name').value = state.name || '';
  $('capacity').value = state.capacity ?? '';
  $('mats').value = state.mats ?? '';
  $('backup-note').textContent = '';
  $('c-error').textContent = '';
  renderContainers();
  renderPlaces();
}

// One set of frost fields per place. The name and Remove only show once there is more than one.
function renderPlaces() { $('places').replaceChildren(...state.places.map(placeFields)); }
function placeFields(place, i) {
  const id = (x) => (i ? `${x}-${i + 1}` : x);
  const many = manyPlaces();
  const legend = h('legend', {}, many ? placeName(place) : 'Spring frost');
  const found = h('div', { className: 'frost-found', id: id('frost-found'), role: 'status' });
  const shown = calc.frostIn(place, nextSeason()); // the year typed doesn't matter, so show the one being planned
  const field = (key, name, props) => h('input', { id: id(name), value: shown[key] ?? place[key], ...props });
  const mark = () => { for (const el of found.querySelectorAll('.station')) el.setAttribute('aria-pressed', el.isChosen()); };
  const typed = (key) => (e) => { place[key] = e.target.value; save(); render(); mark(); };
  const fix = (key) => (e) => { e.target.value = calc.frostIn(place, nextSeason())[key]; }; // after typing, not during
  const avg = field('frostAvg', 'frost-avg', { type: 'date', oninput: typed('frostAvg'), onblur: fix('frostAvg') });
  const safe = field('frostSafe', 'frost-safe', { type: 'date', oninput: typed('frostSafe'), onblur: fix('frostSafe') });
  const choose = (a, b) => { place.frostAvg = avg.value = a; place.frostSafe = safe.value = b; save(); render(); mark(); };
  const look = () => lookUpFrost(place, found, choose, mark);
  const zip = field('zip', 'zip', { type: 'text', inputMode: 'numeric', autocomplete: many ? 'off' : 'postal-code', maxLength: 5, placeholder: 'Optional',
    oninput: (e) => { place.zip = e.target.value = e.target.value.replace(/\D/g, ''); save(); look(); } });
  look();
  return h('fieldset', {}, legend,
    many ? h('button', { type: 'button', className: 'btn quiet remove', onclick: () => removePlace(place) }, 'Remove', h('span', { className: 'sr' }, ` ${placeName(place)}`)) : null,
    many ? h('label', {}, 'Garden name', field('name', 'place-name', { type: 'text', autocomplete: 'off', placeholder: `Garden ${i + 1}`, oninput: (e) => { place.name = e.target.value; legend.textContent = placeName(place); save(); render(); } })) : null,
    h('label', {}, 'ZIP code, to look up dates', zip), found,
    h('label', {}, 'Average last frost', avg), h('label', {}, 'Safe last frost', safe));
}
function addPlace() {
  state.places.push({ ...PLACE, id: newId() });
  save();
  render();
  renderPlaces();
  // The first place has no name until there is a second one.
  const el = $(state.places[0].name ? `place-name-${state.places.length}` : 'place-name');
  el.focus({ preventScroll: true });
  el.closest('fieldset').scrollIntoView({ block: 'start' });
}
async function removePlace(place) {
  const others = state.places.filter((x) => x !== place);
  const n = state.plantings.filter((p) => placeOf(p) === place).length;
  const what = `${n} ${n === 1 ? 'planting' : 'plantings'}`;
  let to = others[0].id; // null deletes them
  const option = (value, text) => h('label', { className: 'check' }, h('input', { type: 'radio', name: 'move-to', checked: value === to, onchange: () => {
    to = value;
    $('ask-yes').textContent = to ? 'Remove' : 'Delete';
    note.textContent = to ? 'Their dates stay the same.' : `This deletes ${placeName(place)} and its ${what}. It can’t be undone.`;
  } }), text);
  const note = h('p', { className: 'hint' }, 'Their dates stay the same.');
  const choices = n ? h('div', { role: 'radiogroup', 'aria-labelledby': 'ask-text' }, ...others.map((x) => option(x.id, `Move to ${placeName(x)}`)), option(null, `Delete ${n === 1 ? 'it' : 'them'}`), note) : '';
  if (!await ask(n ? `Remove ${placeName(place)}? Choose what to do with its ${what}.` : `Remove ${placeName(place)} and its frost dates?`, 'Remove', 'Keep it', choices)) return;
  state.plantings = state.plantings.flatMap((p) => (placeOf(p) !== place ? [p] : to ? [{ ...p, place: to }] : []));
  state.places = others;
  save();
  render();
  renderPlaces();
}

// Frost dates come from this site's own files, one per first two digits. The full ZIP code is never sent.
async function lookUpFrost(place, el, choose, mark) {
  const { zip } = place;
  const tell = (...x) => el.replaceChildren(...x);
  const note = (text) => h('p', { className: 'hint' }, text);
  if (!/^\d{5}$/.test(zip)) { tell(); return; }
  let found;
  try {
    const res = await fetch(new URL(`./frost/${zip.slice(0, 2)}.json`, import.meta.url));
    if (!res.ok && res.status !== 404) throw new Error(res.status);
    found = res.ok ? calc.stationsFor(await res.json(), zip) : null;
  } catch {
    if (place.zip === zip) tell(note('Frost dates could not be loaded. Check your connection and enter the ZIP code again.'));
    return;
  }
  if (place.zip !== zip) return; // a slow answer to an earlier ZIP code
  if (!found) { tell(note(`${zip} is not in the list. If it is only for PO boxes, try the ZIP code of a nearby street address.`)); return; }
  if (!found.length) { tell(note(`No weather station within 50 miles of ${zip} has frost dates. Frost may be rare there. You can still type your own dates.`)); return; }
  const season = nextSeason();
  const buttons = found.map((s) => {
    const avg = calc.frostDate(s.avg, season);
    const safe = calc.frostDate(s.safe, season);
    const button = h('button', { type: 'button', className: 'station', onclick: () => choose(avg, safe) },
      h('b', {}, s.name),
      h('span', {}, `${s.miles < 1 ? 'Under 1 mile' : s.miles === 1 ? '1 mile' : `${s.miles} miles`} away${s.feet == null ? '' : `, ${s.feet.toLocaleString('en-US')} ft elevation`}`),
      h('span', {}, `Average ${show(avg)}, safe ${show(safe)}`));
    button.isChosen = () => place.frostAvg.slice(5) === avg.slice(5) && place.frostSafe.slice(5) === safe.slice(5);
    return button;
  });
  tell(note('Tap the station most like your garden. Elevation matters as well as distance.'), ...buttons,
    h('p', { className: 'hint' }, 'From ', link(SOURCES.noaa), ', 1991–2020. Your own garden may differ.'));
  mark();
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
  const slug = planName().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
  const name = `${slug || 'seed-starting'}-${calc.toISO(today())}.json`;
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
  openSetup();
  $('backup-note').textContent = 'Plan loaded.';
}

// ---------- Pages ----------
// The page is in the address (#/setup), so the phone's back button or swipe returns to the plan.
const PAGES = { home: render, todo: openTodo, seeds: openSeeds, print: renderPaper, setup: openSetup };
let page = 'home';
let homeScroll = 0;
history.scrollRestoration = 'manual';
function go(to) {
  if (to === page) { scrollTo(0, 0); return; }
  history.pushState(null, '', to === 'home' ? '#/' : `#/${to}`);
  route(); // now, rather than waiting for hashchange, which covers back and forward
}
function route() {
  const asked = location.hash.slice(2);
  let to = Object.hasOwn(PAGES, asked) ? asked : 'home';
  if (!state.plantings.length && ['todo', 'seeds', 'print'].includes(to)) to = 'home'; // nothing to list yet
  const moved = to !== page;
  if (moved && page === 'home') { homeScroll = scrollY; if (picked) stopPicking(); }
  page = to;
  for (const p of Object.keys(PAGES)) {
    $(p).hidden = p !== to;
    if (p === to) $(`open-${p}`).setAttribute('aria-current', 'page'); else $(`open-${p}`).removeAttribute('aria-current');
  }
  $('bars').hidden = to !== 'home';
  PAGES[to]();
  if (!moved) return;
  scrollTo(0, to === 'home' ? homeScroll : 0);
  (to === 'home' ? $('open-menu') : $(`${to}-title`)).focus({ preventScroll: true });
}

// ---------- Wiring ----------
const { built } = $('version').dataset; // set by scripts/collect.sh
if (built) $('version').textContent = `App updated ${new Date(built).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
$('crop').append(...Object.entries(CROP_GROUPS).map(([label, list]) => h('optgroup', { label }, ...list.map((c) => h('option', { value: c.id }, c.name)))), h('option', { value: 'other' }, 'Other crop'));
$('add').onclick = () => openEditor();
$('open-menu').onclick = () => $('menu').showModal();
$('menu').onclick = (e) => { if (e.target === $('menu')) $('menu').close(); }; // a tap outside the panel
for (const p of Object.keys(PAGES)) $(`open-${p}`).onclick = () => { $('menu').close(); go(p); };
for (const b of document.querySelectorAll('[data-home]')) b.onclick = () => go('home');
addEventListener('hashchange', route);
$('print-chart').onchange = renderPaper;
$('print-list').onchange = renderPaper;
$('print-seeds').onchange = renderPaper;
$('print-notes').onchange = renderPaper;
$('print-now').onclick = () => window.print();
addEventListener('beforeprint', renderPaper); // the browser's own print command works too
$('form').addEventListener('submit', submit);
$('form').addEventListener('input', (e) => {
  e.target.removeAttribute('aria-invalid');
  if (e.target.name === 'how') autoSow = false;
  if (e.target === $('crop') && autoSow) $(cropOf($('crop').value)?.sown ? 'how-sow' : 'how-trays').checked = true;
  refresh(); });
$('form').addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  const remove = e.target.closest('[data-remove]');
  const size = e.target.closest('[data-size]');
  if (add) addStage(add.dataset.add);
  if (size) addSize(size.dataset.size);
  if (remove) { on[remove.dataset.remove] = false; refresh(); }
});
$('pick-cancel').onclick = stopPicking;
$('pick-all').onclick = () => { picked = new Set(chosen().length === state.plantings.length ? [] : state.plantings.map((p) => p.id)); render(); };
$('pick-edit').onclick = openBulk;
$('bulk-cancel').onclick = closeBulk;
$('bulk').addEventListener('cancel', (e) => { if (bulkChanged()) { e.preventDefault(); closeBulk(); } });
$('bulk-save').onclick = saveBulk;
$('undo').onclick = () => { state.plantings = undo; save(); showBar('bar'); render(); };
$('undo-ok').onclick = () => showBar('bar');
$('copy').onclick = saveAndCopy;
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
$('name').oninput = (e) => { state.name = e.target.value; save(); render(); };
$('capacity').oninput = (e) => { state.capacity = amount(e.target); save(); render(); };
$('mats').oninput = (e) => { state.mats = amount(e.target); save(); render(); };
$('add-place').onclick = addPlace;
$('container-form').addEventListener('submit', addContainer);
$('export').onclick = exportPlan;
$('import').onclick = () => $('file').click();
$('file').onchange = importPlan;
addEventListener('resize', fitNumbers);
// Another tab changed the plan: show that version instead of overwriting it later.
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && !$('editor').open && !$('bulk').open) { state = load(); render(); if (page === 'todo') renderTodo(); if (page === 'setup') openSetup(); } });
navigator.storage?.persist?.().catch(() => {});
render();
route();

// On claude.ai a new version reloads the page. Bring back a half-finished planting.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ($('editor').open ? { id: editing?.id ?? null, draft: read() } : {}));
hot?.ready?.((d) => {
  if (!d?.draft?.sizes || $('editor').open) return;
  openEditor(state.plantings.find((p) => p.id === d.id));
  fill(d.draft);
  refresh();
});
