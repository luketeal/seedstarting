import test from 'node:test';
import assert from 'node:assert/strict';
import { CROPS, CONTAINERS } from '../js/data.js';
import * as c from '../js/calc.js';

const crop = (id) => CROPS.find((x) => x.id === id);
const box = (id) => CONTAINERS.find((x) => x.id === id);
const summary = (ps) => c.trayRanges(ps).map((r) => [c.toISO(r.from), c.toISO(r.to), r.total]);
const tomatoes = {
  start: '2027-03-27', transplant: '2027-05-15', count: 36, container: box('c72'),
  potUp: { date: '2027-04-18', count: 36, container: box('p350') }, outside: '2027-05-12',
};
const peppers = {
  start: '2027-03-20', transplant: '2027-05-29', count: 36, container: box('c72'),
  potUp: { date: '2027-05-01', count: 36, container: box('p350') },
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
  const s = (id) => c.potUpSuggestion(crop('tomatoes'), box(id), '2027-03-27', '2027-05-15');
  assert.equal(s('c72'), '2027-04-20');
  assert.equal(s('c50'), null);
  assert.equal(s('p350'), null);
});

test('hardening off is one week before transplant', () => {
  assert.equal(c.hardenSuggestion('2027-05-15'), '2027-05-08');
  assert.equal(c.outsideSuggestion('2027-05-15'), '2027-05-12');
});

test('trays round up, multiply by spots, and can be overridden', () => {
  assert.equal(c.traysFor(72, box('c72')), 1);
  assert.equal(c.traysFor(73, box('c72')), 2);
  assert.equal(c.traysFor(36, box('p350')), 2);
  assert.equal(c.traysFor(10, { per: 10, spots: 2 }), 2);
  assert.equal(c.traysFor(36, box('c72'), 0.5), 0.5);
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

test('hardening off alone does not free light space', () => {
  const p = { ...tomatoes, potUp: null, outside: null, harden: '2027-05-08' };
  assert.deepEqual(summary([p]), [['2027-03-27', '2027-05-14', 1]]);
});

test('space freed on a date is reused that date, and equal totals merge', () => {
  const a = { start: '2027-03-01', transplant: '2027-04-01', count: 10, container: box('c50') };
  const b = { start: '2027-04-01', transplant: '2027-05-01', count: 10, container: box('c50') };
  const r = c.trayRanges([a, b]);
  assert.deepEqual(summary([a, b]), [['2027-03-01', '2027-04-30', 1]]);
  assert.equal(r[0].parts.length, 2);
});

test('a gap between plantings shows as zero', () => {
  const a = { start: '2027-03-01', transplant: '2027-04-01', count: 10, container: box('c50') };
  const b = { start: '2027-04-10', transplant: '2027-05-01', count: 10, container: box('c50') };
  assert.deepEqual(summary([a, b])[1], ['2027-04-01', '2027-04-09', 0]);
});

test('out-of-order dates give notes and do not crash', () => {
  const p = { ...tomatoes, start: '2027-06-01' };
  assert.ok(c.orderNotes(p).length > 0);
  assert.deepEqual(c.trayRanges([p]), []);
  assert.deepEqual(c.orderNotes(tomatoes), []);
});
