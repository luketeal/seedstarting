// Pure planning rules. Dates are 'YYYY-MM-DD' strings; days are whole-day numbers (UTC).
import { HARDEN_DAYS, OUTSIDE_DAYS, WIDER, SOW } from './data.js';

export const toDay = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5);
export const toISO = (day) => new Date(day * 864e5).toISOString().slice(0, 10);
export const addDays = (iso, n) => toISO(toDay(iso) + n);

export function startRange(crop, transplant) {
  if (!crop?.weeks || !transplant) return null;
  return [addDays(transplant, -7 * crop.weeks[1]), addDays(transplant, -7 * crop.weeks[0])];
}

export function setOutRange(crop, lastFrost) {
  if (!crop?.setOut || !lastFrost) return null;
  return crop.setOut.map((w) => addDays(lastFrost, 7 * w));
}

// A planting with `sow` goes straight in the garden: `transplant` is the day it is sown, and it has no
// start date, trays or stages.
export const firstDay = (p) => (p.sow ? p.transplant : p.start);
// Sources that only say "after last frost" give the average and safe dates.
export function sowRange(crop, { frostAvg, frostSafe }) {
  const s = SOW[crop?.id];
  if (!s?.weeks || !frostAvg) return null;
  if (s.after) return [frostAvg, frostSafe].filter((d) => d >= frostAvg);
  return s.weeks.map((w) => addDays(frostAvg, 7 * w));
}

// Only suggested when some of the chosen cells are smaller than the crop typically needs.
export const needsPotUp = (crop, container) => !!crop?.typical && !!container && container.per / container.spots > crop.typical;
export function potUpSuggestion(crop, sizes, start, transplant) {
  if (!start || !transplant || start >= transplant || !sizes.some((s) => needsPotUp(crop, s.container))) return null;
  const a = toDay(start);
  return toISO(a + Math.floor((toDay(transplant) - a) / 2));
}

// Off the heat mat: [soonest, latest]. The latest is the default, so a mat is not counted as free too early.
export function matRange(crop, start) {
  if (!crop?.sprout || !start) return null;
  return crop.sprout.map((n) => addDays(start, n));
}

export const hardenSuggestion = (transplant) => (transplant ? addDays(transplant, -HARDEN_DAYS) : null);
export const outsideSuggestion = (transplant) => (transplant ? addDays(transplant, -OUTSIDE_DAYS) : null);

// Trays and plants convert both ways. Plants round up to the next half tray.
export const traysFor = (plants, per) => Math.ceil((2 * plants) / per) / 2;
export const plantsFor = (trays, per) => Math.round(trays * per);

// sizes: [{container, trays, plants}], one entry per container size in a planting.
// Seeds to sow: one plant per cell, several seeds in each.
export const SEEDS_PER_CELL = 3;
// Seeds sown in the garden are counted only if a number was entered.
export const seedsFor = (p) => (p.sow ? p.seeds || 0 : totalPlants(p.sizes) * (p.seeds ?? SEEDS_PER_CELL));

// Plants and seeds by crop, then variety. Repeat plantings of a variety are added together.
// nameOf gives a planting's crop name. Spelling differences in capitals or spaces don't split a line.
export function seedList(plantings, nameOf) {
  const crops = new Map();
  const at = (map, name) => {
    const key = name.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!map.has(key)) map.set(key, { name: name.trim(), plants: 0, seeds: 0 });
    return map.get(key);
  };
  for (const p of plantings) {
    const crop = at(crops, nameOf(p));
    crop.varieties ||= new Map();
    for (const line of [crop, at(crop.varieties, p.variety || '')]) {
      line.plants += totalPlants(p.sizes);
      line.seeds += seedsFor(p);
    }
  }
  const sorted = (map) => [...map.values()].sort((a, b) => !a.name - !b.name || a.name.localeCompare(b.name));
  return sorted(crops).map((c) => ({ ...c, varieties: sorted(c.varieties) }));
}

export const totalPlants = (sizes) => sizes.reduce((n, s) => n + (s.plants || 0), 0);
export const lightSpace = (sizes) => sizes.reduce((n, s) => n + s.trays * s.container.spots, 0);

// Tray spots a planting uses, as [{from, to, trays}] with `to` exclusive (day numbers).
export function lightSpans(p) {
  if (p.sow) return [];
  const start = toDay(p.start);
  const transplant = toDay(p.transplant);
  const end = p.outside ? Math.min(toDay(p.outside), transplant) : transplant;
  if (start >= end) return [];
  const first = lightSpace(p.sizes);
  if (!p.potUp) return [{ from: start, to: end, trays: first }];
  const second = lightSpace(p.potUp.sizes);
  const pot = Math.min(Math.max(toDay(p.potUp.date), start), end);
  return [{ from: start, to: pot, trays: first }, { from: pot, to: end, trays: second }].filter((s) => s.from < s.to);
}

// Tray spots on heat mats. Mats sit under the lights, so lightSpans counts these trays too.
export function matSpans(p) {
  if (p.sow || !p.mat) return [];
  const from = toDay(p.start);
  const to = Math.min(...[p.mat, p.potUp?.date, p.outside, p.transplant].filter(Boolean).map(toDay));
  return from < to ? [{ from, to, trays: lightSpace(p.sizes) }] : [];
}

// Date ranges with the same total. `to` is inclusive. `parts` shows which plantings use the
// space, and has more than one entry if the mix changes while the total stays the same.
export function trayRanges(plantings, spansOf = lightSpans) {
  const spans = plantings.flatMap((p) => spansOf(p).map((s) => ({ ...s, planting: p })));
  const edges = [...new Set(spans.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b);
  const ranges = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const uses = spans.filter((s) => s.from <= edges[i] && s.to > edges[i]).map(({ planting, trays }) => ({ planting, trays }));
    const total = uses.reduce((n, u) => n + u.trays, 0);
    const part = { from: edges[i], to: edges[i + 1] - 1, uses };
    const last = ranges.at(-1);
    if (last && last.total === total) {
      last.to = part.to;
      last.parts.push(part);
    } else ranges.push({ from: part.from, to: part.to, total, parts: [part] });
  }
  return ranges;
}

// Trays by type over the whole season. Cells are only used once, so every tray filled counts, and one
// that is potted up counts in both sizes. Trays kept as they are when the rest are potted up count once.
export function trayTypes(plantings) {
  const keyOf = (c) => `${c.per} ${c.name}`;
  const types = new Map();
  for (const p of plantings) {
    const own = new Map();
    for (const sizes of [p.sizes, p.potUp?.sizes || []]) {
      const now = new Map();
      for (const { container: c, trays } of sizes) {
        const key = keyOf(c);
        now.set(key, (now.get(key) || 0) + trays);
        if (!types.has(key)) types.set(key, { name: c.name, per: c.per, trays: 0 });
      }
      for (const [key, n] of now) own.set(key, Math.max(own.get(key) || 0, n));
    }
    for (const [key, n] of own) types.get(key).trays += n;
  }
  return [...types.values()].sort((a, b) => b.per - a.per || a.name.localeCompare(b.name));
}

// Everything to do, by date: [{date, jobs: [{kind, planting}]}].
// The stage each job belongs to. A planting's `done` has the jobs that are ticked: { start: true }.
const JOB_STAGE = { sow: 'sow', start: 'start', mat: 'mat', pot: 'potUp', harden: 'harden', outside: 'outside', transplant: 'transplant' };
// Ticks for stages the planting still has.
export const keepDone = (p) => Object.fromEntries(Object.keys(p.done || {}).filter((k) => p[JOB_STAGE[k]] && (!p.sow || k === 'sow')).map((k) => [k, true]));

export function toDos(plantings) {
  const jobs = plantings.flatMap((p) => (p.sow ? [['sow', p.transplant]] : [
    ['start', p.start], ['mat', p.mat], ['pot', p.potUp?.date], ['harden', p.harden], ['outside', p.outside], ['transplant', p.transplant],
  ]).map(([kind, date], order) => ({ kind, date, order, planting: p })).filter((j) => j.date));
  jobs.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  const days = [];
  for (const { kind, date, planting } of jobs) {
    if (days.at(-1)?.date !== date) days.push({ date, jobs: [] });
    days.at(-1).jobs.push({ kind, planting });
  }
  return days;
}

// Plain-language notes about dates that are out of sequence. These never block saving.
export function orderNotes(p) {
  if (p.sow) return [];
  const notes = [];
  const { start, transplant, harden, outside, mat } = p;
  const pot = p.potUp?.date;
  if (start && transplant && start >= transplant) notes.push('The start date is not before the transplant date.');
  if (mat && start && mat <= start) notes.push('Coming off the heat mat is not after the start date.');
  if (mat && transplant && mat > transplant) notes.push('Coming off the heat mat is after the transplant date.');
  if (mat && pot && mat > pot) notes.push('Coming off the heat mat is after potting up.');
  if (mat && outside && mat > outside) notes.push('Coming off the heat mat is after the plants go outside for good.');
  if (pot && start && pot <= start) notes.push('Potting up is not after the start date.');
  if (pot && transplant && pot >= transplant) notes.push('Potting up is not before the transplant date.');
  if (pot && outside && pot > outside) notes.push('Potting up is after the plants go outside for good.');
  if (harden && start && harden < start) notes.push('Hardening off begins before the start date.');
  if (harden && transplant && harden >= transplant) notes.push('Hardening off does not begin before the transplant date.');
  if (harden && outside && harden > outside) notes.push('Hardening off begins after the plants go outside for good.');
  if (outside && start && outside < start) notes.push('Outside for good is before the start date.');
  if (outside && transplant && outside > transplant) notes.push('Outside for good is after the transplant date.');
  return notes;
}

// Changes shared by several plantings, applied to one of them. Always worked out from the original in
// this order, so it doesn't matter which was entered first.
// edits: { days, along, dates: {}, add: {}, remove: {}, seeds, notes }. suggest(stage, planting) fills in added stages.
export const NOTE = '[current note]';
export function bulkEdit(p, edits, suggest) {
  if (p.sow) {
    // Only the parts that make sense without trays.
    const { days = 0, dates = {}, place = p.place, notes } = edits;
    return { ...p, place, transplant: dates.transplant || addDays(p.transplant, days), notes: notes == null ? p.notes : notes.split(NOTE).join(p.notes || '').trim() };
  }
  const { days = 0, along, dates = {}, add = {}, remove = {}, place, seeds, notes } = edits;
  const move = (x, n) => {
    const by = (d) => d && addDays(d, n);
    return { ...x, start: by(x.start), transplant: by(x.transplant), mat: by(x.mat), harden: by(x.harden), outside: by(x.outside), potUp: x.potUp && { ...x.potUp, date: by(x.potUp.date) } };
  };
  let q = move(p, days);
  if (dates.transplant) q = along ? move(q, toDay(dates.transplant) - toDay(q.transplant)) : { ...q, transplant: dates.transplant };
  if (dates.start) q.start = dates.start;
  for (const k of ['mat', 'potUp', 'harden', 'outside']) {
    if (remove[k]) q[k] = null;
    if (add[k] && !q[k]) q[k] = suggest(k, q);
    // Potting up needs a container, so a date alone can't add it.
    if (dates[k]) q[k] = k === 'potUp' ? q.potUp && { ...q.potUp, date: dates[k] } : dates[k];
  }
  if (place) q.place = place;
  if (seeds) q.seeds = seeds;
  if (q.done) q.done = keepDone(q);
  if (notes != null) q.notes = notes.split(NOTE).join(p.notes || '').trim();
  return q;
}

// The season being planned: the year of the latest transplant still to come, else the next spring.
export function frostSeason(today, transplants) {
  const last = transplants.filter((d) => d >= today).sort().at(-1);
  const [year, month] = today.split('-').map(Number);
  return last ? Number(last.slice(0, 4)) : month > 6 ? year + 1 : year;
}
// In warm places the last freeze can fall in December, before the season's new year.
// In cold ones it can be as late as July.
export const frostDate = (monthDay, season) => `${monthDay >= '10' ? season - 1 : season}-${monthDay === '02-29' ? '02-28' : monthDay}`;
// A frost date is a month and day that comes round every year, so whatever year was typed is ignored.
export const frostIn = ({ frostAvg, frostSafe }, season) => ({ frostAvg: frostAvg && frostDate(frostAvg.slice(5), season), frostSafe: frostSafe && frostDate(frostSafe.slice(5), season) });

// Reads one ZIP code from a js/frost file: nearest stations first.
export function stationsFor(file, zip) {
  const row = file.zips[zip];
  if (!row) return null;
  return row.flatMap((n, i) => (i % 2 ? [] : [file.stations[n]].map(([name, feet, avg, safe]) => ({ name, feet, avg, safe, miles: row[i + 1] }))));
}

// Advice about timing. These never block saving either. `at` is the date each one is about.
export function warnings(crop, p, { frostAvg, frostSafe }) {
  const found = [];
  if (!crop || !p.transplant) return found;
  const { weeks: sowWeeks, ...sow } = SOW[crop.id] || {};
  const limits = p.sow ? { earliest: sowWeeks?.[0], earliestBy: sow.by, ...sow } : { weeks: crop.weeks, earliest: crop.setOut?.[0], ...WIDER[crop.id] };
  const { start, transplant, outside } = p;

  if (start && limits.weeks) {
    const weeks = Math.round((toDay(transplant) - toDay(start)) / 7); // so a few days over is fine
    const [min, max] = limits.weeks;
    if (weeks > 0 && (weeks < min || weeks > max)) found.push({ at: 'start', kind: weeks < min ? 'young' : 'old', weeks, range: limits.weeks, by: limits.weeksBy });
  }

  // A frost date from another year says nothing about this planting.
  const sameSeason = (frost) => frost && Math.abs(toDay(transplant) - toDay(frost)) < 182;
  if (limits.earliest != null) {
    let early = false;
    if (sameSeason(frostAvg)) {
      const ok = addDays(frostAvg, 7 * limits.earliest);
      // The usual few days outside before transplanting are not early.
      const at = transplant < ok ? 'transplant' : outside && outside < addDays(ok, -OUTSIDE_DAYS) ? 'outside' : null;
      if (at) { early = true; found.push({ at, kind: 'early', ok, earliest: limits.earliest, by: limits.earliestBy }); }
    }
    if (!early && limits.earliest >= 0 && sameSeason(frostSafe)) {
      const at = outside && outside < transplant ? 'outside' : 'transplant';
      if (p[at] < frostSafe) found.push({ at, kind: 'frost' });
    }
  }
  if (!p.sow && !p.harden) found.push({ at: 'harden', kind: 'noHarden', quiet: true });
  return found;
}
