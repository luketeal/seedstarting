import test from 'node:test';
import assert from 'node:assert/strict';
import { CROPS, CONTAINERS } from '../js/data.js';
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
  assert.equal(c.matRange(crop('cardoon'), '2027-03-20'), null);
});

test('every crop has germination days, and the later date is the default', () => {
  for (const k of CROPS.filter((x) => x.id !== 'cardoon')) assert.ok(k.sprout[0] > 0 && k.sprout[0] <= k.sprout[1] && k.sproutFrom, k.id);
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
