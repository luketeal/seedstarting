// Suggested weeks and set-out come from Johnny's Seed-Starting Date Calculator.
// weeks: before transplant. setOut: weeks relative to last frost (negative = before).
// typical: plants per tray of the smallest container recommended for the crop.
// sprout: days to germinate, and who says so. cool: germinates best below heat mat temperatures.
// Any of these is null where the source gives nothing. outNote then says what it does say.
// A name's part in brackets is only shown in the menu.
// startNote and matNote: shown with the start and heat mat suggestions, for types that differ.
// byGuide: dates are from Johnny's crop guide, because its calculator does not list the crop.
// See docs/SPEC.md for sources.
const crop = (id, name, weeks, setOut, typical, sprout, sproutFrom, more = {}) => ({ id, name, weeks, setOut, typical, sprout, sproutFrom, ...more });

const VEGETABLES = [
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
  crop('lettuce', 'Lettuce', [4, 5], [-4, -3], 128, [6, 8], 'UMaine', { cool: true }),
  crop('melons', 'Melons', [3, 4], [2, 2], 50, [6, 8], 'UMaine'),
  crop('okra', 'Okra', [4, 6], [2, 4], 50, [13, 17], 'Delaware'),
  crop('onions', 'Onions', [8, 10], [-4, -4], 128, [7, 10], 'UMaine'),
  crop('hot-peppers', 'Peppers: Hot', [8, 8], [2, 2], 50, [7, 14], 'Johnny’s and UMaine', {
    startNote: 'Habaneros and superhots may need up to 12 weeks.',
    matNote: 'Habaneros can take up to 5 weeks, and ghost peppers sometimes longer.',
  }),
  crop('peppers', 'Peppers: Sweet', [8, 8], [2, 2], 50, [7, 14], 'Johnny’s and UMaine'),
  crop('pumpkins', 'Pumpkins', [3, 4], [2, 2], 50, [5, 10], 'Iowa State'),
  crop('spinach', 'Spinach', [4, 6], [-6, -3], 128, [6, 14], 'Colorado State', { cool: true }),
  crop('squash', 'Squash', [3, 4], [2, 2], 50, [4, 6], 'UMaine'),
  crop('swiss-chard', 'Swiss chard', [5, 6], [-2, -2], 72, [7, 10], 'Colorado State'),
  crop('tomatoes', 'Tomatoes', [5, 6], [1, 2], 50, [5, 12], 'Johnny’s and UMaine'),
  crop('tomatoes-indeterminate', 'Tomatoes: Indeterminate', [5, 6], [1, 2], 50, [5, 12], 'Johnny’s and UMaine'),
  crop('tomatoes-determinate', 'Tomatoes: Determinate', [5, 6], [1, 2], 50, [5, 12], 'Johnny’s and UMaine'),
  crop('watermelon', 'Watermelon', [3, 4], [2, 2], 50, [3, 10], 'Iowa State'),
];

const HERBS = [
  crop('basil', 'Basil', [6, 6], [1, 1], null, [5, 10], 'Johnny’s'),
  crop('catnip', 'Catnip', [6, 8], [0, 0], null, [7, 10], 'Johnny’s', { byGuide: true }),
  crop('chamomile', 'Chamomile', [4, 6], [1, 1], null, [10, 14], 'Johnny’s'),
  crop('chives', 'Chives', [6, 8], [0, 0], null, [7, 14], 'Johnny’s', { byGuide: true }),
  crop('cilantro', 'Cilantro', null, null, null, [7, 10], 'Johnny’s', { outNote: 'Johnny’s recommends sowing this straight in the garden, so there are no suggested dates.' }),
  crop('dill', 'Dill', null, null, null, [7, 21], 'Johnny’s', { outNote: 'Johnny’s recommends sowing this straight in the garden, so there are no suggested dates.' }),
  crop('lavender', 'Lavender', [8, 10], [0, 0], null, [14, 21], 'Johnny’s', { byGuide: true }),
  crop('lemon-balm', 'Lemon balm', [6, 8], [0, 0], null, [7, 14], 'Johnny’s', { byGuide: true }),
  crop('marjoram', 'Marjoram', [8, 10], [0, 0], null, [7, 14], 'Johnny’s', { byGuide: true }),
  crop('mint', 'Mint', [6, 8], null, null, [10, 14], 'Johnny’s', { byGuide: true, outNote: 'Johnny’s says early spring. Young plants can take some freezing.' }),
  crop('oregano', 'Oregano', [8, 10], [1, 1], null, [7, 14], 'Johnny’s'),
  crop('parsley', 'Parsley', [9, 10], [1, 1], null, [14, 30], 'Johnny’s'),
  crop('rosemary', 'Rosemary', [10, 12], [1, 1], null, [14, 21], 'Johnny’s'),
  crop('sage', 'Sage', [6, 8], [1, 1], null, [7, 21], 'Johnny’s'),
  crop('stevia', 'Stevia', [6, 8], [0, 0], null, [7, 21], 'Johnny’s', { byGuide: true }),
  crop('thyme', 'Thyme', [8, 10], [1, 1], null, [14, 21], 'Johnny’s'),
];

const FLOWERS = [
  crop('ageratum', 'Ageratum', [6, 8], [0, 0], null, [7, 10], 'Johnny’s'),
  crop('alyssum', 'Alyssum', [4, 5], [1, 1], null, [8, 10], 'Johnny’s'),
  crop('amaranthus', 'Amaranthus', [4, 6], [1, 1], null, [7, 10], 'Johnny’s'),
  crop('ammobium', 'Ammobium', [5, 6], [1, 1], null, [4, 8], 'Johnny’s'),
  crop('aster-china', 'Aster, China', [6, 8], [0, 0], 72, [10, 14], 'Johnny’s'),
  crop('atriplex', 'Atriplex', [4, 6], [1, 1], null, [7, 14], 'Johnny’s'),
  crop('bachelors-button', 'Bachelor’s button (centaurea)', [3, 4], [0, 0], null, [7, 14], 'Johnny’s', { cool: true }),
  crop('bee-balm', 'Bee balm (monarda)', [7, 9], [0, 0], null, [10, 14], 'Johnny’s'),
  crop('bells-of-ireland', 'Bells of Ireland', [6, 8], [0, 0], null, [12, 21], 'Johnny’s', { cool: true }),
  crop('black-eyed-susan', 'Black-eyed Susan (rudbeckia)', [5, 7], [0, 0], 72, [7, 14], 'Johnny’s'),
  crop('butterfly-weed', 'Butterfly weed (asclepias)', [7, 9], [0, 0], null, [14, 21], 'Johnny’s'),
  crop('calendula', 'Calendula', [4, 5], [0, 0], null, [7, 14], 'Johnny’s'),
  crop('cardoon', 'Cardoon', [6, 8], [0, 0], 50, [10, 20], 'Territorial'),
  crop('celosia', 'Celosia', [6, 8], [1, 1], 72, [8, 14], 'Johnny’s'),
  crop('cerinthe', 'Cerinthe', [6, 6], [1, 1], null, [5, 21], 'Johnny’s'),
  crop('clarkia', 'Clarkia', [4, 4], [1, 1], null, [5, 10], 'Johnny’s'),
  crop('columbine', 'Columbine', [8, 10], [1, 1], null, [21, 28], 'Johnny’s'),
  crop('corn-cockle', 'Corn cockle (agrostemma)', [4, 5], [0, 0], null, [7, 14], 'Johnny’s'),
  crop('cosmos', 'Cosmos', [5, 7], [0, 0], 50, [7, 10], 'Johnny’s'),
  crop('dahlia', 'Dahlia (from seed)', [4, 5], [1, 1], null, [3, 5], 'Johnny’s'),
  crop('delphinium', 'Delphinium', [10, 16], [0, 0], null, [10, 20], 'Johnny’s'),
  crop('didiscus', 'Didiscus', [4, 6], [1, 1], null, [14, 21], 'Johnny’s'),
  crop('drumstick-flower', 'Drumstick flower (craspedia)', [6, 8], [0, 0], null, [14, 18], 'Johnny’s'),
  crop('dusty-miller', 'Dusty miller', [8, 10], [1, 1], null, [7, 10], 'Johnny’s'),
  crop('echinacea', 'Echinacea', [8, 10], [1, 1], null, [10, 15], 'Johnny’s'),
  crop('echinops', 'Echinops', [6, 8], [1, 1], 50, [14, 21], 'Johnny’s'),
  crop('eryngium', 'Eryngium', [10, 16], [1, 1], null, [7, 10], 'Johnny’s'),
  crop('eucalyptus', 'Eucalyptus', [8, 10], [0, 0], 128, [14, 21], 'Johnny’s'),
  crop('false-queen-annes-lace', 'False Queen Anne’s lace (ammi)', [4, 6], [0, 0], null, [12, 16], 'Johnny’s', { cool: true }),
  crop('forget-me-not', 'Forget-me-not (cynoglossum)', [3, 4], [0, 0], null, [5, 8], 'Johnny’s'),
  crop('foxglove', 'Foxglove (digitalis)', [10, 12], [0, 0], null, [14, 21], 'Johnny’s'),
  crop('geranium', 'Geranium', [7, 9], [1, 1], 288, [7, 10], 'Johnny’s'),
  crop('globe-amaranth', 'Globe amaranth (gomphrena)', [6, 8], [0, 0], 72, [5, 14], 'Johnny’s'),
  crop('gypsophila', 'Gypsophila', [6, 8], [1, 1], null, [7, 14], 'Johnny’s'),
  crop('helipterum', 'Helipterum', [6, 8], [1, 1], null, [14, 21], 'Johnny’s'),
  crop('hibiscus', 'Hibiscus', [6, 8], [1, 1], null, [3, 5], 'Johnny’s'),
  crop('hyacinth-bean', 'Hyacinth bean', [4, 6], [1, 1], null, [5, 12], 'Johnny’s'),
  crop('kale-ornamental', 'Kale, ornamental', [4, 6], [0, 0], null, [10, 14], 'Johnny’s'),
  crop('larkspur', 'Larkspur', [5, 7], [0, 0], 72, [14, 21], 'Johnny’s', { cool: true }),
  crop('lisianthus', 'Lisianthus', [12, 13], [0, 0], 288, [10, 15], 'Johnny’s'),
  crop('lupine', 'Lupine', [4, 8], [-2, -2], null, [14, 21], 'Johnny’s'),
  crop('marigold', 'Marigold', [4, 6], [1, 1], 72, [4, 7], 'Johnny’s'),
  crop('matricaria', 'Matricaria (feverfew)', [5, 7], [1, 1], null, [10, 14], 'Johnny’s'),
  crop('mexican-sunflower', 'Mexican sunflower (tithonia)', [6, 6], [1, 1], null, [7, 14], 'Johnny’s'),
  crop('morning-glory', 'Morning glory', [3, 4], [1, 1], null, [5, 14], 'Johnny’s'),
  crop('nasturtium', 'Nasturtium', [3, 4], [1, 1], null, [7, 14], 'Johnny’s', { cool: true }),
  crop('nicotiana', 'Nicotiana', [5, 6], [1, 1], 72, [7, 14], 'Johnny’s'),
  crop('nigella', 'Nigella', [4, 6], [0, 0], null, [10, 14], 'Johnny’s', { cool: true }),
  crop('pansy', 'Pansy (viola)', [7, 9], [-2, -1], null, [4, 7], 'Johnny’s', { cool: true }),
  crop('petunia', 'Petunia', [4, 6], [1, 1], 288, [6, 10], 'Johnny’s'),
  crop('phlox', 'Phlox', [4, 6], [-2, -1], null, [5, 10], 'Johnny’s', { cool: true }),
  crop('pincushion-flower', 'Pincushion flower (scabiosa)', [4, 8], [0, 0], null, [10, 12], 'Johnny’s'),
  crop('poppy-california', 'Poppy, California', [2, 3], [0, 0], null, [14, 21], 'Johnny’s', { cool: true }),
  crop('poppy-iceland', 'Poppy, Iceland', [6, 8], [0, 0], 128, [7, 12], 'Johnny’s'),
  crop('portulaca', 'Portulaca', [4, 6], [1, 1], 288, [3, 5], 'Johnny’s'),
  crop('safflower', 'Safflower (carthamus)', [4, 5], [0, 0], 50, [10, 14], 'Johnny’s'),
  crop('salvia', 'Salvia', [6, 8], [0, 0], 72, [5, 12], 'Johnny’s'),
  crop('scarlet-runner-bean', 'Scarlet runner bean', [2, 3], null, null, [4, 7], 'Johnny’s', { outNote: 'Johnny’s says once the soil reaches 60°F.' }),
  crop('snapdragon', 'Snapdragon', [8, 10], [0, 0], 128, [7, 14], 'Johnny’s'),
  crop('snow-on-the-mountain', 'Snow-on-the-mountain (euphorbia)', [4, 6], [0, 0], null, [10, 14], 'Johnny’s'),
  crop('statice', 'Statice', [5, 6], [0, 0], 50, [5, 14], 'Johnny’s'),
  crop('stock', 'Stock', [5, 6], [0, 0], 128, [7, 14], 'Johnny’s'),
  crop('strawflower', 'Strawflower', [4, 6], [0, 0], 72, [7, 10], 'Johnny’s'),
  crop('sunflower', 'Sunflower', [2, 3], [0, 0], 72, [7, 14], 'Johnny’s'),
  crop('sunflower-perennial', 'Sunflower, perennial (Helianthus maximiliani)', [8, 10], [0, 0], null, [14, 14], 'Johnny’s'),
  crop('sweet-annie', 'Sweet Annie (artemisia)', [5, 6], [0, 0], null, [7, 21], 'Johnny’s'),
  crop('sweet-pea', 'Sweet pea', [4, 6], [-2, -1], 72, [14, 21], 'Johnny’s', { cool: true }),
  crop('sweet-william', 'Sweet William (dianthus)', [6, 8], [-2, -1], null, [7, 14], 'Johnny’s'),
  crop('verbena', 'Verbena', [8, 12], [0, 0], null, [14, 28], 'Johnny’s'),
  crop('xeranthemum', 'Xeranthemum', [5, 8], [1, 1], 72, [7, 14], 'Johnny’s'),
  crop('yarrow', 'Yarrow', [8, 10], [0, 0], 72, [10, 14], 'Johnny’s'),
  crop('zinnia', 'Zinnia', [4, 4], [1, 1], 72, [3, 7], 'Johnny’s'),
];

export const CROP_GROUPS = { Vegetables: VEGETABLES, Herbs: HERBS, Flowers: FLOWERS };
export const CROPS = Object.entries(CROP_GROUPS).flatMap(([group, list]) => list.map((c) => ({ ...c, group })));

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

// Where an extension service allows more than Johnny's, warnings use the wider limit.
// weeks: from start to transplant. earliest: weeks after last frost. The By fields name a source.
const TOMATOES = { weeks: [5, 8], weeksBy: 'unhWhen' };
const PEPPERS = { weeks: [8, 10], weeksBy: 'unhWhen', earliest: 1, earliestBy: 'uvmPlanting' };
export const WIDER = {
  artichoke: { weeks: [6, 12], weeksBy: 'umaineArtichoke' },
  broccoli: { weeks: [3, 6], weeksBy: 'unhWhen', earliest: -6, earliestBy: 'uvmPlanting' },
  'brussels-sprouts': { earliest: -4, earliestBy: 'unhWhen' },
  cabbage: { earliest: -6, earliestBy: 'uvmPlanting' },
  cauliflower: { earliest: -3, earliestBy: 'uvmPlanting' },
  celery: { earliest: 0, earliestBy: 'unhWhen' },
  eggplant: { weeks: [6, 10], weeksBy: 'unhWhen', earliest: 1, earliestBy: 'uvmPlanting' },
  leeks: { earliest: -4, earliestBy: 'unhWhen' },
  melons: { earliest: 1, earliestBy: 'uvmPlanting' },
  'hot-peppers': { ...PEPPERS, weeks: [8, 12], weeksBy: 'umdPeppers' },
  peppers: PEPPERS,
  pumpkins: { earliest: 1, earliestBy: 'uvmPlanting' },
  'swiss-chard': { weeks: [4, 6], weeksBy: 'unhWhen' },
  tomatoes: TOMATOES,
  'tomatoes-indeterminate': TOMATOES,
  'tomatoes-determinate': TOMATOES,
  watermelon: { earliest: 1, earliestBy: 'uvmPlanting' },
};

export const HARDEN_DAYS = 7;
export const OUTSIDE_DAYS = 3;
