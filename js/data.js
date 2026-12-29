// Suggested weeks and set-out come from Johnny's Seed-Starting Date Calculator.
// weeks: before transplant. setOut: weeks relative to last frost (negative = before).
// typical: plants per tray of the smallest container recommended for the crop.
// See docs/SPEC.md for sources.
const crop = (id, name, weeks, setOut, typical) => ({ id, name, weeks, setOut, typical });

export const CROPS = [
  crop('artichoke', 'Artichoke', [8, 12], [0, 0], 50),
  crop('beets', 'Beets', [5, 6], [-2, -2], 128),
  crop('broccoli', 'Broccoli', [3, 4], [-2, -2], 72),
  crop('brussels-sprouts', 'Brussels sprouts', [4, 6], [-2, -2], 72),
  crop('cabbage', 'Cabbage', [4, 6], [-4, -4], 72),
  crop('cauliflower', 'Cauliflower', [4, 6], [-2, -2], 72),
  crop('celery', 'Celery & celeriac', [10, 12], [1, 1], 72),
  crop('collards', 'Collards', [4, 6], [-4, -4], 72),
  crop('cucumber', 'Cucumber', [3, 4], [1, 2], 50),
  crop('eggplant', 'Eggplant', [6, 8], [2, 3], 50),
  crop('kale', 'Kale', [4, 6], [-4, -4], 72),
  crop('kohlrabi', 'Kohlrabi', [4, 6], [-4, -4], 72),
  crop('leeks', 'Leeks', [8, 10], [-2, -2], 128),
  crop('lettuce', 'Lettuce', [4, 5], [-4, -3], 128),
  crop('melons', 'Melons', [3, 4], [2, 2], 50),
  crop('okra', 'Okra', [4, 6], [2, 4], 50),
  crop('onions', 'Onions', [8, 10], [-4, -4], 128),
  crop('peppers', 'Peppers', [8, 8], [2, 2], 50),
  crop('pumpkins', 'Pumpkins', [3, 4], [2, 2], 50),
  crop('spinach', 'Spinach', [4, 6], [-6, -3], 128),
  crop('squash', 'Squash', [3, 4], [2, 2], 50),
  crop('swiss-chard', 'Swiss chard', [5, 6], [-2, -2], 72),
  crop('tomatoes', 'Tomatoes', [5, 6], [1, 2], 50),
  crop('watermelon', 'Watermelon', [3, 4], [2, 2], 50),
];

// per: plants per tray. spots: tray spots used under the lights.
export const CONTAINERS = [
  { id: 'c36', name: '36-cell insert', per: 36, spots: 1 },
  { id: 'c50', name: '50-cell flat', per: 50, spots: 1 },
  { id: 'c72', name: '72-cell flat', per: 72, spots: 1 },
  { id: 'c128', name: '128-cell flat', per: 128, spots: 1 },
  { id: 'c200', name: '200-cell flat', per: 200, spots: 1 },
  { id: 'p350', name: '3½" pots', per: 18, spots: 1 },
  { id: 'p525', name: '5¼" pots', per: 8, spots: 1 },
];

export const HARDEN_DAYS = 7;
export const OUTSIDE_DAYS = 3;
