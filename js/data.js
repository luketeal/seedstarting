// Suggested weeks and set-out come from Johnny's Seed-Starting Date Calculator.
// weeks: before transplant. setOut: weeks relative to last frost (negative = before).
// typical: plants per tray of the smallest container recommended for the crop.
// sprout: days to germinate, and who says so. cool: germinates best below heat mat temperatures.
// See docs/SPEC.md for sources.
const crop = (id, name, weeks, setOut, typical, sprout, sproutFrom, cool = false) => ({ id, name, weeks, setOut, typical, sprout, sproutFrom, cool });

export const CROPS = [
  crop('artichoke', 'Artichoke', [8, 12], [0, 0], 50, [8, 12], 'Johnny’s'),
  crop('beets', 'Beets', [5, 6], [-2, -2], 128, [5, 8], 'Iowa State'),
  crop('broccoli', 'Broccoli', [3, 4], [-2, -2], 72, [7, 10], 'UMaine'),
  crop('brussels-sprouts', 'Brussels sprouts', [4, 6], [-2, -2], 72, [5, 8], 'Iowa State'),
  crop('cabbage', 'Cabbage', [4, 6], [-4, -4], 72, [4, 10], 'UMaine'),
  crop('cauliflower', 'Cauliflower', [4, 6], [-2, -2], 72, [4, 7], 'Iowa State'),
  crop('celery', 'Celery & celeriac', [10, 12], [1, 1], 72, [9, 21], 'Johnny’s and UMaine'),
  crop('collards', 'Collards', [4, 6], [-4, -4], 72, [5, 6], 'Delaware'),
  crop('cucumber', 'Cucumber', [3, 4], [1, 2], 50, [6, 10], 'UMaine'),
  crop('eggplant', 'Eggplant', [6, 8], [2, 3], 50, [6, 10], 'UMaine'),
  crop('kale', 'Kale', [4, 6], [-4, -4], 72, [4, 7], 'Iowa State'),
  crop('kohlrabi', 'Kohlrabi', [4, 6], [-4, -4], 72, [4, 7], 'Iowa State'),
  crop('leeks', 'Leeks', [8, 10], [-2, -2], 128, [7, 12], 'Colorado State'),
  crop('lettuce', 'Lettuce', [4, 5], [-4, -3], 128, [6, 8], 'UMaine', true),
  crop('melons', 'Melons', [3, 4], [2, 2], 50, [6, 8], 'UMaine'),
  crop('okra', 'Okra', [4, 6], [2, 4], 50, [13, 17], 'Delaware'),
  crop('onions', 'Onions', [8, 10], [-4, -4], 128, [7, 10], 'UMaine'),
  crop('peppers', 'Peppers', [8, 8], [2, 2], 50, [7, 14], 'Johnny’s and UMaine'),
  crop('pumpkins', 'Pumpkins', [3, 4], [2, 2], 50, [5, 10], 'Iowa State'),
  crop('spinach', 'Spinach', [4, 6], [-6, -3], 128, [6, 14], 'Colorado State', true),
  crop('squash', 'Squash', [3, 4], [2, 2], 50, [4, 6], 'UMaine'),
  crop('swiss-chard', 'Swiss chard', [5, 6], [-2, -2], 72, [7, 10], 'Colorado State'),
  crop('tomatoes', 'Tomatoes', [5, 6], [1, 2], 50, [5, 12], 'Johnny’s and UMaine'),
  crop('watermelon', 'Watermelon', [3, 4], [2, 2], 50, [3, 10], 'Iowa State'),
];

// per: plants per tray. spots: tray spots used under the lights.
export const CONTAINERS = [
  { id: 'c18', name: '18-cell flat', per: 18, spots: 1 },
  { id: 'c24', name: '24-cell flat', per: 24, spots: 1 },
  { id: 'c36', name: '36-cell insert', per: 36, spots: 1 },
  { id: 'c38', name: '38-cell flat', per: 38, spots: 1 },
  { id: 'c50', name: '50-cell flat', per: 50, spots: 1 },
  { id: 'c72', name: '72-cell flat', per: 72, spots: 1 },
  { id: 'c128', name: '128-cell flat', per: 128, spots: 1 },
  { id: 'c200', name: '200-cell flat', per: 200, spots: 1 },
  { id: 'p350', name: '3½" pots', per: 18, spots: 1 },
  { id: 'p525', name: '5¼" pots', per: 8, spots: 1 },
];

export const HARDEN_DAYS = 7;
export const OUTSIDE_DAYS = 3;
