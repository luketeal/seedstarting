import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CROPS, CONTAINERS, WIDER, SOW } from '../js/data.js';
import { SOURCES, GENERAL, GUIDES } from '../js/guides.js';
import * as c from '../js/calc.js';

const crop = (id) => CROPS.find((x) => x.id === id);
const box = (id) => CONTAINERS.find((x) => x.id === id);
const summary = (ps) => c.trayRanges(ps).map((r) => [c.toISO(r.from), c.toISO(r.to), r.total]);
const one = (id, plants, trays) => [{ container: box(id), plants, trays }];
const tomatoes = {
  start: '2027-03-27', transplant: '2027-05-15', sizes: one('c72', 72, 1),
  potUp: { date: '2027-04-18', sizes: one('p350', 36, 2) }, outside: '2027-05-12',
};
const peppers = {
  start: '2027-03-20', transplant: '2027-05-29', sizes: one('c72', 72, 1),
  potUp: { date: '2027-05-01', sizes: one('p350', 36, 2) },
};

test('start range counts back from transplant', () => {
  assert.deepEqual(c.startRange(crop('tomatoes'), '2027-05-15'), ['2027-04-03', '2027-04-10']);
  assert.deepEqual(c.startRange(crop('peppers'), '2027-05-29'), ['2027-04-03', '2027-04-03']);
});

test('set-out range is relative to last frost', () => {
  assert.deepEqual(c.setOutRange(crop('tomatoes'), '2027-05-08'), ['2027-05-15', '2027-05-22']);
  assert.deepEqual(c.setOutRange(crop('lettuce'), '2027-05-08'), ['2027-04-10', '2027-04-17']);
});

test('pot-up is suggested halfway, only from cells smaller than typical', () => {
  const s = (id) => c.potUpSuggestion(crop('tomatoes'), [].concat(id).flatMap((x) => one(x, 1, 1)), '2027-03-27', '2027-05-15');
  assert.equal(s('c72'), '2027-04-20');
  assert.equal(s('c50'), null);
  assert.equal(s('p350'), null);
  assert.equal(s(['c50', 'c128']), '2027-04-20');
});

test('hardening off is one week before transplant', () => {
  assert.equal(c.hardenSuggestion('2027-05-15'), '2027-05-08');
  assert.equal(c.outsideSuggestion('2027-05-15'), '2027-05-12');
});

test('trays and plants convert both ways, in half trays', () => {
  assert.equal(c.plantsFor(2.5, 72), 180);
  assert.equal(c.traysFor(180, 72), 2.5);
  assert.equal(c.traysFor(36, 72), 0.5);
  assert.equal(c.traysFor(37, 72), 1);
  assert.equal(c.traysFor(73, 72), 1.5);
  for (const { per } of CONTAINERS) for (let n = 1; n <= 12; n++) assert.equal(c.traysFor(c.plantsFor(n / 2, per), per), n / 2);
});

test('a planting can mix tray sizes, and big containers use more space', () => {
  const sizes = [...one('c72', 144, 2), ...one('c50', 25, 0.5), { container: { per: 10, spots: 2 }, plants: 10, trays: 1 }];
  assert.equal(c.totalPlants(sizes), 179);
  assert.equal(c.lightSpace(sizes), 4.5);
});

test('tray counts by date range match the spec example', () => {
  assert.deepEqual(summary([tomatoes, peppers]), [
    ['2027-03-20', '2027-03-26', 1],
    ['2027-03-27', '2027-04-17', 2],
    ['2027-04-18', '2027-04-30', 3],
    ['2027-05-01', '2027-05-11', 4],
    ['2027-05-12', '2027-05-28', 2],
  ]);
});

test('crop ids are unique and every range runs low to high', () => {
  assert.equal(new Set(CROPS.map((k) => k.id)).size, CROPS.length);
  for (const k of CROPS) {
    for (const r of [k.weeks, k.setOut, k.sprout]) if (r) assert.ok(r.length === 2 && r[0] <= r[1], k.id);
    assert.ok((k.weeks && k.setOut) || k.outNote, k.id);
  }
});

test('crops with no suggested timing or container give no suggestions', () => {
  const cilantro = crop('cilantro');
  assert.equal(c.startRange(cilantro, '2027-05-15'), null);
  assert.equal(c.setOutRange(cilantro, '2027-05-08'), null);
  assert.equal(c.potUpSuggestion(cilantro, one('c200', 200, 1), '2027-03-27', '2027-05-15'), null);
});

test('every crop has germination days, and the later date is the default', () => {
  for (const k of CROPS.filter((x) => x.sprout || x.weeks)) assert.ok(k.sprout[0] > 0 && k.sprout[0] <= k.sprout[1] && k.sproutFrom, k.id);
  assert.deepEqual(c.matRange(crop('peppers'), '2027-03-20'), ['2027-03-27', '2027-04-03']);
  assert.equal(c.matRange(null, '2027-03-20'), null);
});

test('trays on a heat mat count on the mat and still under the lights', () => {
  const a = { ...peppers, mat: '2027-04-03' };
  const b = { ...tomatoes, mat: '2027-04-08' };
  const mats = c.trayRanges([a, b], c.matSpans).map((r) => [c.toISO(r.from), c.toISO(r.to), r.total]);
  assert.deepEqual(mats, [['2027-03-20', '2027-03-26', 1], ['2027-03-27', '2027-04-02', 2], ['2027-04-03', '2027-04-07', 1]]);
  assert.deepEqual(summary([a, b]), summary([peppers, tomatoes]));
  assert.deepEqual(c.trayRanges([peppers], c.matSpans), []);
});

test('potting up ends time on the mat, and a late mat date gives a note', () => {
  const p = { ...tomatoes, mat: '2027-05-01' };
  assert.equal(c.toISO(c.matSpans(p)[0].to), '2027-04-18');
  assert.equal(c.orderNotes(p).length, 1);
});

test('hardening off alone does not free light space', () => {
  const p = { ...tomatoes, potUp: null, outside: null, harden: '2027-05-08' };
  assert.deepEqual(summary([p]), [['2027-03-27', '2027-05-14', 1]]);
});

test('space freed on a date is reused that date, and equal totals merge', () => {
  const a = { start: '2027-03-01', transplant: '2027-04-01', sizes: one('c50', 50, 1) };
  const b = { start: '2027-04-01', transplant: '2027-05-01', sizes: one('c50', 50, 1) };
  const r = c.trayRanges([a, b]);
  assert.deepEqual(summary([a, b]), [['2027-03-01', '2027-04-30', 1]]);
  assert.equal(r[0].parts.length, 2);
});

test('a gap between plantings shows as zero', () => {
  const a = { start: '2027-03-01', transplant: '2027-04-01', sizes: one('c50', 50, 1) };
  const b = { start: '2027-04-10', transplant: '2027-05-01', sizes: one('c50', 50, 1) };
  assert.deepEqual(summary([a, b])[1], ['2027-04-01', '2027-04-09', 0]);
});

test('to-dos run in date order, and in stage order within a day', () => {
  const p = { ...tomatoes, mat: '2027-04-08', harden: '2027-05-12' };
  const days = c.toDos([p, peppers]);
  assert.deepEqual(days.map((d) => [d.date, ...d.jobs.map((j) => j.kind)]), [
    ['2027-03-20', 'start'], ['2027-03-27', 'start'], ['2027-04-08', 'mat'], ['2027-04-18', 'pot'], ['2027-05-01', 'pot'],
    ['2027-05-12', 'harden', 'outside'], ['2027-05-15', 'transplant'], ['2027-05-29', 'transplant'],
  ]);
});

test('out-of-order dates give notes and do not crash', () => {
  const p = { ...tomatoes, start: '2027-06-01' };
  assert.ok(c.orderNotes(p).length > 0);
  assert.deepEqual(c.trayRanges([p]), []);
  assert.deepEqual(c.orderNotes(tomatoes), []);
});

const kinds = (id, p, frost = {}) => c.warnings(crop(id), { harden: '2027-05-01', ...p }, { frostAvg: '2027-05-08', frostSafe: '', ...frost }).map((w) => `${w.at} ${w.kind}`);

test('following a suggestion never causes a warning', () => {
  for (const k of CROPS.filter((x) => x.weeks && x.setOut)) {
    for (const transplant of c.setOutRange(k, '2027-05-08')) {
      for (const start of c.startRange(k, transplant)) {
        const p = { start, transplant, harden: c.hardenSuggestion(transplant), outside: c.outsideSuggestion(transplant) };
        assert.deepEqual(c.warnings(k, p, { frostAvg: '2027-05-08', frostSafe: '' }), [], k.id);
      }
    }
  }
});

test('warns when a crop goes outside early', () => {
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-14' }), ['transplant early']);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-15' }), []);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-20', outside: '2027-05-08' }), ['outside early']);
  assert.deepEqual(kinds('cabbage', { transplant: '2027-03-27' }), []); // UVM allows 6 weeks before
  assert.deepEqual(kinds('cabbage', { transplant: '2027-03-26' }), ['transplant early']);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-01' }, { frostAvg: '' }), []);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-01' }, { frostAvg: '2028-05-08' }), []);
});

test('warns about frost only for crops that wait for it', () => {
  const late = { frostSafe: '2027-05-22' };
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-15' }, late), ['transplant frost']);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-22' }, late), []);
  assert.deepEqual(kinds('tomatoes', { transplant: '2027-05-01' }, late), ['transplant early']);
  assert.deepEqual(kinds('cabbage', { transplant: '2027-05-01' }, late), []);
});

test('warns about seedlings that would be too young or too old', () => {
  const weeks = (n) => kinds('tomatoes', { start: c.addDays('2027-05-29', -7 * n), transplant: '2027-05-29' });
  assert.deepEqual(weeks(4), ['start young']);
  assert.deepEqual(weeks(5), []);
  assert.deepEqual(weeks(8), []); // UNH allows 8
  assert.deepEqual(weeks(9), ['start old']);
});

test('no hardening off is a quiet note, and unknown crops give nothing', () => {
  const [w] = c.warnings(crop('tomatoes'), { transplant: '2027-05-22' }, {});
  assert.ok(w.quiet && w.kind === 'noHarden');
  assert.deepEqual(c.warnings(null, { transplant: '2027-05-22' }, {}), []);
});

test('the three tomato entries share dates and warnings', () => {
  const [any, ...types] = ['tomatoes', 'tomatoes-indeterminate', 'tomatoes-determinate'].map((id) => {
    const { id: _, name, ...rest } = crop(id);
    return { name, rest, wide: WIDER[id] };
  });
  assert.deepEqual([any, ...types].map((x) => x.name), ['Tomatoes', 'Tomatoes: Indeterminate', 'Tomatoes: Determinate']);
  for (const x of types) assert.deepEqual([x.rest, x.wide], [any.rest, any.wide]);
});

test('hot and sweet peppers suggest the same dates, but hot ones may start earlier', () => {
  const { id, name, ...sweet } = crop('peppers');
  const { id: hotId, name: hotName, startNote, matNote, ...hot } = crop('hot-peppers');
  assert.deepEqual([name, hotName], ['Peppers: Sweet', 'Peppers: Hot']);
  assert.deepEqual(hot, sweet);
  assert.ok(startNote && matNote);
  const weeks = (id, n) => kinds(id, { start: c.addDays('2027-05-22', -7 * n), transplant: '2027-05-22' });
  assert.deepEqual([weeks('hot-peppers', 12), weeks('hot-peppers', 13)], [[], ['start old']]);
  assert.deepEqual([weeks('peppers', 10), weeks('peppers', 12)], [[], ['start old']]);
});

test('every crop has guides, and every named source exists', () => {
  for (const k of CROPS) {
    const links = GUIDES[k.id].slice(1);
    assert.ok(links.length, k.id);
    for (const [name, url] of links) assert.ok(name && url.startsWith('https://'), k.id);
    assert.ok(GENERAL[k.group].every((x) => SOURCES[x]));
  }
  for (const [id, w] of Object.entries(WIDER)) for (const by of [w.weeksBy, w.earliestBy]) assert.ok(crop(id) && (!by || SOURCES[by]), id);
});

test('looked-up frost dates land in the season being planned', () => {
  assert.equal(c.frostSeason('2026-12-30', []), 2027);
  assert.equal(c.frostSeason('2027-03-01', []), 2027);
  assert.equal(c.frostSeason('2027-03-01', ['2027-05-01', '2028-05-01']), 2028);
  assert.equal(c.frostSeason('2026-12-30', ['2025-05-20']), 2027);
  assert.equal(c.frostDate('05-08', 2027), '2027-05-08');
  assert.equal(c.frostDate('07-13', 2027), '2027-07-13');
  assert.equal(c.frostDate('12-20', 2027), '2026-12-20');
});

test('every ZIP code file reads correctly', () => {
  const dir = new URL('../js/frost/', import.meta.url);
  let zips = 0;
  for (const name of readdirSync(dir)) {
    const file = JSON.parse(readFileSync(new URL(name, dir)));
    for (const zip of Object.keys(file.zips)) {
      zips += 1;
      assert.ok(/^\d{5}$/.test(zip) && name === `${zip.slice(0, 2)}.json`, zip);
      let last = 0;
      for (const s of c.stationsFor(file, zip)) {
        assert.ok(s.name && s.miles >= last && s.miles <= 50, zip);
        assert.ok(c.frostDate(s.avg, 2027) <= c.frostDate(s.safe, 2027), `${zip} ${s.name}`);
        last = s.miles;
      }
    }
  }
  assert.ok(zips > 33000);
  assert.equal(c.stationsFor({ stations: [], zips: {} }, '00000'), null);
});

test('shared edits to several plantings', () => {
  const full = { ...peppers, mat: '2027-04-03', potUp: { ...peppers.potUp, date: '2027-05-01' }, harden: '2027-05-22', outside: null, notes: 'Front bed' };
  const suggest = (k, p) => (k === 'outside' ? c.outsideSuggestion(p.transplant) : null);
  const edit = (e) => c.bulkEdit(full, e, suggest);
  const dates = (p) => [p.start, p.mat, p.potUp?.date, p.harden, p.outside, p.transplant];
  assert.deepEqual(edit({}), full);
  assert.deepEqual(dates(edit({ days: 7 })), ['2027-03-27', '2027-04-10', '2027-05-08', '2027-05-29', null, '2027-06-05']);
  assert.deepEqual(edit({ dates: { transplant: '2027-06-05' }, along: true }), edit({ days: 7 }));
  assert.deepEqual(edit({ dates: { transplant: '2027-06-05' } }), { ...full, transplant: '2027-06-05' });
  assert.equal(edit({ days: 7, add: { outside: true } }).outside, '2027-06-02'); // suggested from the new transplant
  assert.equal(edit({ dates: { harden: '2027-05-20' } }).harden, '2027-05-20');
  assert.equal(edit({ remove: { harden: true } }).harden, null);
  assert.equal(edit({ seeds: 1 }).seeds, 1);
  assert.deepEqual(edit({ dates: { potUp: '2027-05-02' } }).potUp, { ...full.potUp, date: '2027-05-02' });
  assert.equal(edit({ remove: { potUp: true }, add: { potUp: true }, dates: { potUp: '2027-05-02' } }).potUp, null);
});

test('shared notes can keep each current note', () => {
  const note = (notes, text) => c.bulkEdit({ ...peppers, notes }, { notes: text }).notes;
  assert.equal(note('Front bed', `2027: ${c.NOTE}, water daily`), '2027: Front bed, water daily');
  assert.equal(note('Costs $& more', `${c.NOTE}\nNew`), 'Costs $& more\nNew');
  assert.equal(note(undefined, `${c.NOTE}\nNew`), 'New');
  assert.equal(note('Front bed', 'New'), 'New');
  assert.equal(note('Front bed', ''), '');
});

test('seeds: 3 per cell unless the planting says otherwise, listed by crop then variety', () => {
  const p = (cropName, variety, plants, seeds) => ({ cropName, variety, seeds, sizes: [{ plants, trays: 1 }] });
  assert.equal(c.seedsFor(p('x', '', 72)), 216);
  assert.equal(c.seedsFor(p('x', '', 72, 1)), 72);
  const list = c.seedList([p('Tomatoes', 'Sungold', 36), p('Onions', '', 10), p('Tomatoes', '', 5), p('Tomatoes', ' sungold', 4, 1), p('Tomatoes', 'Amish Paste', 2)], (x) => x.cropName);
  assert.deepEqual(list, [
    { name: 'Onions', plants: 10, seeds: 30, varieties: [{ name: '', plants: 10, seeds: 30 }] },
    { name: 'Tomatoes', plants: 47, seeds: 133, varieties: [
      { name: 'Amish Paste', plants: 2, seeds: 6 }, { name: 'Sungold', plants: 40, seeds: 112 }, { name: '', plants: 5, seeds: 15 }] },
  ]);
});

test('ticks are kept through edits, but not for a removed stage', () => {
  const p = { ...tomatoes, harden: '2027-05-08', done: { start: true, pot: true, harden: true } };
  assert.deepEqual(c.keepDone(p), { start: true, pot: true, harden: true });
  assert.deepEqual(c.bulkEdit(p, { days: 7 }).done, { start: true, pot: true, harden: true });
  assert.deepEqual(c.bulkEdit(p, { remove: { harden: true, potUp: true } }).done, { start: true });
  assert.deepEqual(c.keepDone({}), {});
});

test('Edit several can change the place without moving dates', () => {
  const p = { ...tomatoes, place: 'a' };
  assert.deepEqual(c.bulkEdit(p, { place: 'b' }), { ...c.bulkEdit(p, {}), place: 'b' });
  assert.equal(c.bulkEdit(p, {}).place, 'a');
});

test('the year of a frost date is ignored', () => {
  assert.equal(c.frostSeason('2026-12-30', ['2026-04-18']), 2027);
  assert.equal(c.frostSeason('2026-12-30', ['2026-04-18', '2027-05-01']), 2027);
  assert.deepEqual(c.frostIn({ frostAvg: '2026-05-04', frostSafe: '' }, 2027), { frostAvg: '2027-05-04', frostSafe: '' });
  assert.deepEqual(c.frostIn({ frostAvg: '2024-02-29', frostSafe: '2020-12-20' }, 2027), { frostAvg: '2027-02-28', frostSafe: '2026-12-20' });
});

test('sowing in the garden has a date, no trays, and its own to-do', () => {
  const p = { id: 's', crop: 'cucumber', transplant: '2027-05-26', sow: true, sizes: [], seeds: null };
  const tray = { id: 't', crop: 'tomatoes', start: '2027-04-10', transplant: '2027-05-22', sizes: one('c72', 72, 1) };
  assert.deepEqual([c.lightSpans(p), c.matSpans({ ...p, mat: '2027-06-01' }), c.orderNotes(p)], [[], [], []]);
  assert.deepEqual(c.trayRanges([p, tray]).map((r) => r.total), c.trayRanges([tray]).map((r) => r.total));
  assert.deepEqual(c.toDos([p, tray]).map((d) => [d.date, ...d.jobs.map((j) => j.kind)]), [['2027-04-10', 'start'], ['2027-05-22', 'transplant'], ['2027-05-26', 'sow']]);
  assert.equal(c.seedsFor(p), 0);
  assert.equal(c.seedsFor({ ...p, seeds: 40 }), 40);
  assert.deepEqual(c.keepDone({ ...p, done: { start: true, transplant: true, sow: true } }), { sow: true });
  assert.deepEqual(c.keepDone({ ...tray, done: { start: true, sow: true } }), { start: true });
  const moved = c.bulkEdit(p, { days: 7, add: { harden: true }, dates: { start: '2027-01-01' }, seeds: 5, notes: 'x' }, () => '2027-01-01');
  assert.deepEqual(moved, { ...p, place: undefined, transplant: '2027-06-02', notes: 'x' });
});

test('sowing suggestions and warnings', () => {
  const frost = { frostAvg: '2027-05-16', frostSafe: '2027-05-28' };
  assert.deepEqual(c.sowRange(crop('cucumber'), frost), ['2027-05-23', '2027-05-30']);
  assert.deepEqual(c.sowRange(crop('peas'), frost), ['2027-04-18', '2027-05-02']);
  assert.deepEqual(c.sowRange(crop('beans'), frost), ['2027-05-16', '2027-05-28']);
  assert.deepEqual(c.sowRange(crop('beans'), { frostAvg: '2027-05-16', frostSafe: '' }), ['2027-05-16']);
  assert.equal(c.sowRange(crop('tomatoes'), frost), null);
  assert.equal(c.sowRange(crop('peas'), { frostAvg: '', frostSafe: '' }), null);
  const kinds = (id, transplant) => c.warnings(crop(id), { transplant, sow: true, sizes: [] }, frost).map((w) => [w.kind, w.ok, w.by].filter(Boolean).join(' '));
  assert.deepEqual(kinds('peas', '2027-04-04'), []); // 6 weeks before, which Vermont allows
  assert.deepEqual(kinds('peas', '2027-04-03'), ['early 2027-04-04 uvmPlanting']);
  assert.deepEqual(kinds('melons', '2027-05-20'), ['early 2027-05-23 cornellMelons']);
  assert.deepEqual(kinds('beans', '2027-05-20'), ['frost']);
  assert.deepEqual(kinds('beans', '2027-05-28'), []);
  assert.deepEqual(kinds('larkspur', '2027-03-01'), []); // "as soon as the soil can be worked"
  assert.deepEqual(kinds('tomatoes', '2027-04-01'), []);
});

test('sowing data is complete and names real sources', () => {
  for (const [id, s] of Object.entries(SOW)) {
    assert.ok(crop(id), id);
    assert.ok(SOURCES[s.by], `${id} ${s.by}`);
    assert.ok(s.weeks || s.note, id);
    for (const k of [s.soilBy, s.earliestBy]) if (k) assert.ok(SOURCES[k], `${id} ${k}`);
    if (s.weeks) assert.ok(s.weeks[0] <= s.weeks[1], id);
    if (s.earliest != null) assert.ok(s.earliest < s.weeks[0] && s.earliestBy, id);
  }
  for (const k of CROPS.filter((x) => x.sown)) assert.ok(SOW[k.id], k.id);
  assert.equal(new Set(Object.values(SOURCES).map(([, url]) => url)).size, Object.keys(SOURCES).length);
});

test('trays by type counts every tray filled', () => {
  const p = (start, transplant, sizes, more = {}) => ({ start, transplant, sizes, ...more });
  const list = [
    p('2027-03-01', '2027-04-10', one('c72', 72, 2), { outside: '2027-04-07' }),
    p('2027-04-08', '2027-05-15', one('c72', 36, 0.5)),
    p('2027-04-10', '2027-05-15', one('c72', 72, 1), { potUp: { date: '2027-05-01', sizes: [...one('p350', 72, 4)] } }),
    { transplant: '2027-05-15', sow: true, sizes: [] },
  ];
  const get = (x) => c.trayTypes(x).map((t) => [t.per, t.trays]);
  assert.deepEqual(get(list), [[72, 3.5], [18, 4]]);
  // A tray kept as it is when the others are potted up is filled once.
  assert.deepEqual(get([p('2027-03-01', '2027-05-01', [...one('c72', 72, 1), ...one('c24', 24, 1)], { potUp: { date: '2027-04-01', sizes: [...one('p350', 72, 4), ...one('c24', 24, 1)] } })]), [[72, 1], [24, 1], [18, 4]]);
  assert.deepEqual(c.trayTypes([]), []);
});
