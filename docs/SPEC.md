# Seed starting planner: v1 spec

Status: draft for review. No code yet.

## Goal

Enter transplant dates, work backwards to start dates, and see **how many trays need light, and for which dates**.

Static site on GitHub Pages. No accounts. Data is saved in the browser, with export/import to a file.

## Setup (entered once)

| Field | Notes |
|---|---|
| Trays that fit under lights | One number |
| ZIP code | Optional. Used to look up frost dates |
| Average last frost | From lookup or typed in. 50% chance of a later 32°F freeze |
| Safe last frost | From lookup or typed in. 10% chance of a later 32°F freeze |

Both dates are always editable. Typed dates override looked-up dates.

## Planting timeline

1. User picks a crop and sets the **transplant date**. App shows a suggested start range.
2. User sets the **start date, plant count and container**. The plan is now complete.
3. User may add any of these, in any combination:
   - **Pot up**: date, new container, and plant count (defaults to the count started)
   - **Harden off**: start date. Still uses light space
   - **Outside for good**: date. Light space is released

Rules:

- The transplant date never moves unless the user moves it.
- Dates the user sets stay put. Only suggestions recalculate.
- Warnings never block or change anything.

## Calculations

| Output | Rule |
|---|---|
| Start range | Transplant date minus the crop's max weeks, to transplant date minus its min weeks |
| Pot-up suggestion | Only when the chosen container is smaller than the crop's typical container (see Potting up). Date is halfway between start and transplant |
| Harden-off suggestion | Start 14 to 7 days before transplant (UNH). Crop guides override: tomatoes about 10 days (UNH), artichokes 2 to 3 days (UMaine) |
| Outside-for-good suggestion | 3 days before transplant (**placeholder**) |
| Tray spots per planting | Plants ÷ plants per tray, rounded up, × spots per tray. User can override the plants per tray or the final tray count on any planting, e.g. ½ for a shared tray |
| Light space used | From start date until outside for good, or until transplant if that was not added |
| Trays needing light | Sum of tray spots across plantings for each day, with consecutive days at the same total merged into one date range |

### Tray counts by date range

A new range begins only when the total changes: a start, pot-up, outside-for-good or transplant date.

- A planting counts from its start date through the day before it goes outside for good, or is transplanted.
- On the pot-up date, the new tray count applies.
- Space freed on a date can be reused that same date.

Example:

- Tomatoes: start Mar 27 (1 tray), pot up Apr 18 (2 trays), outside for good May 12
- Peppers: start Mar 20 (1 tray), pot up May 1 (2 trays), transplant May 29

| Dates | Tomatoes | Peppers | Trays needing light |
|---|---|---|---|
| Mar 20 – Mar 26 | 0 | 1 | 1 |
| Mar 27 – Apr 17 | 1 | 1 | 2 |
| Apr 18 – Apr 30 | 2 | 1 | 3 |
| May 1 – May 11 | 2 | 2 | 4 |
| May 12 – May 28 | 0 | 2 | 2 |

With room for 3 trays, the app flags May 1 – May 11 as 1 tray over.

## Potting up

- Container size is compared by plants per tray: more plants per tray means a smaller cell. A 72-cell flat is smaller than a 50-cell flat.
- Chosen container smaller than typical: suggest a pot-up date halfway between start and transplant.
- Otherwise: no suggestion. The user can still add a pot-up.
- Example: tomatoes (typical 50-cell) started in a 72-cell flat on Mar 27 for May 15 get a suggestion of Apr 20. Started in a 50-cell flat, they get none.
- Show this note beside every pot-up: "Go by the plant, not just the date. Seedlings can move once they have one or two sets of true leaves." Source: UNH Chapter 10. UMaine #2751 says the same.
- That stage may come before the halfway date, so potting up earlier than suggested gets no warning.

## Warnings

| Warning | When |
|---|---|
| Too early outside | Transplant or outside-for-good date is before the crop's earliest set-out date (table below, relative to average last frost) |
| Frost still possible | Crop set out on or after the frost-free date is outside before the safe last frost |
| Plant age | Weeks from start to transplant fall outside the crop's range |
| Date order | Dates are out of sequence |
| No hardening off | Quiet note only |
| Over capacity | Trays needing light exceed trays that fit. Shows the date range and how many over |

## Screens

### 1. Plan

One plan, two views. Computers open to the Gantt view, phones to the list.

**Gantt view**: one bar per planting, with tray counts lined up underneath on the same dates.

```
          Mar 20        Apr 18      May 12
Tomatoes     ●━━━━━━━━━━◆━━━━━━▒▒▒▒▒░░★
Peppers   ●━━━━━━━━━━━━━━━━━━━━◆━━━━━━━━▒▒▒▒▒★
          ─────────────────────────────────────
Trays     1  2          3      4!   2

● start   ◆ pot up   ▒ harden off   ░ outside for good   ★ transplant   ! over capacity
```

- The tray row is numbers, not a separate chart.
- Tap a bar to edit the planting.
- Tap a tray count to see its exact dates and the plantings using the space.

**List view**: every action in date order, e.g. "Mar 20: start peppers, 1 tray", with over-capacity ranges flagged. Printable.

### 2. Add/edit planting

Dates (date pickers), plant count, container, optional stages. Suggested dates appear as faint markers. Includes the plant info panel below.

### 3. Setup

Lights, frost dates, containers, crop defaults, export/import.

## Plant info panel

Shown while adding or editing a planting:

- **Quick facts**: suggested start and set-out dates, typical container, each with its source
- **Tips**: short notes in our own words, each with its source
- **Learn more**: links to every source for that crop, opening in a new tab

We link to guides and do not copy their text. Custom crops can have the user's own notes and links.

## Containers (editable, users can add their own)

Standard sizes are built in. Users can add custom containers with any plants per tray, for mixed or non-standard trays.

Each needs a name, plants per tray, and tray spots used (default 1). The standard is a 1020 tray, 11" × 21" actual footprint.

| Container | Plants per tray |
|---|---|
| 36-cell insert (six 6-packs) | 36 |
| 50-cell flat | 50 |
| 72-cell flat | 72 |
| 128-cell flat | 128 |
| 200-cell flat | 200 |
| 3½" square pots | 18 |
| 5¼" square pots | 8 |

Source: [Johnny's comparison chart](https://www.johnnyseeds.com/growers-library/methods-tools-supplies/seed-starting-transplanting/domes-flats-trays-comparison-chart-pdf.html) for flats; pot counts via search summary.

## Source priority

1. UNH Extension
2. UMaine Extension
3. UVM Extension
4. Johnny's Selected Seeds
5. Other sources, including The Old Farmer's Almanac

Applied per value, not per crop: the highest source that states a value is used as is. Source ranges are not blended. Within a source, a crop-specific guide outranks a general table. Each default shows its source in the app.

## Crops (editable, users can add their own)

The crop list is the vegetables in [Johnny's calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html). Set-out is relative to last frost. Read 2026-12-29.

Timing is stored in weeks because that is how the sources give it. The app always shows it as calendar dates, e.g. "Start Mar 20 – Apr 3".

| Crop | Weeks before set-out | Source | Set-out | Source | Typical container | Source |
|---|---|---|---|---|---|---|
| Artichoke | 6–12 | UMaine | After last frost | UMaine | 50 | UMaine |
| Beets* | 5–6 | Johnny's | 2 weeks before | Johnny's | 128 | Johnny's |
| Broccoli | 4–6 | UNH | 2–4 weeks before | UNH | 72 | Johnny's |
| Brussels sprouts | 4–6 | UNH | 2–4 weeks before | UNH | 72 | Johnny's |
| Cabbage | 4–6 | UNH | 4 weeks before | UNH | 72 | Johnny's |
| Cauliflower | 4–6 | UNH | 2 weeks before | UNH | 72 | Johnny's |
| Celery & celeriac | 10–12 | UNH | After last frost | UNH | 72 | Johnny's |
| Collards | 4–6 | Johnny's | 4 weeks before | Johnny's | 72 | Johnny's |
| Cucumber* | 3–4 | UNH | 1–2 weeks after | UNH | 50 | Johnny's |
| Eggplant | 8–10 | UNH | 2–3 weeks after | UNH | 50 | Johnny's |
| Kale | 4–6 | UNH | 4 weeks before | UNH | 72 | Johnny's |
| Kohlrabi | 4–6 | UNH | 4 weeks before | UNH | 72 | Guess |
| Leeks | 8–10 | UNH | 4 weeks before | UNH | 128 | WVU |
| Lettuce | 4–5 | UNH | 3–4 weeks before | UNH | 128 | Johnny's |
| Melons* | 3–4 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Okra | 4–5 | Johnny's | 2–4 weeks after | Johnny's | 50 | Johnny's |
| Onions | 8–10 | UNH | 4 weeks before | UNH | 128 | Johnny's |
| Peppers | 8–10 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Pumpkins* | 3–4 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Spinach* | 4–6 | UNH | 3–6 weeks before | UNH | 128 | Guess |
| Squash* | 3–4 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Swiss chard* | 4–6 | UNH | 2 weeks before | UNH | 72 | Johnny's |
| Tomatoes | 6–8 | UNH | 1–2 weeks after | UNH | 50 | Johnny's |
| Watermelon* | 3–4 | Johnny's | 1–2 weeks after | UVM | 50 | Johnny's |

\* Show the note "Does not transplant well; often better direct-sown." UMaine #2410 says this of beets, chard and cucurbits. UNH's older Chapter 10 marks beets, chard and spinach "transplants not recommended", although UNH's current table gives transplant timing for spinach and chard.

Sources:

- UNH: [When to Plant](https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet), [Starting Plants from Seed](https://extension.unh.edu/resource/starting-plants-seed-fact-sheet), [Tomatoes](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Chapter 10](https://extension.unh.edu/sites/default/files/migrated_unmanaged_files/Resource003548_Rep5077.pdf)
- UMaine: [#2075 Artichokes](https://extension.umaine.edu/publications/2075e/), [#2751 Starting Seeds](https://extension.umaine.edu/publications/2751e/), [#2410 Propagation](https://extension.umaine.edu/publications/2410e/)
- UVM: [Planting the Garden](https://www.uvm.edu/d10-files/documents/2024-10/Planting_the_Garden.pdf), [Growing Good Transplants](https://www.uvm.edu/vtvegandberry/factsheets/growingtransplants.html)
- Johnny's: crop guides (linked under Plant info), then the calculator and tray chart. Where a guide gives a range such as 50- to 72-cell, the smaller cell is used as typical
- WVU (West Virginia): [transplant table](https://extension.wvu.edu/files/d/afd82393-94a4-45b9-bdfd-d763c0f0d2c6/vegetable-seeding-transplanting.pdf), **read via search summary only**; page refused direct access
- Guess: from similar crops, no source found

Not used: UVM's [Indoor Seed Sowing](https://pss.uvm.edu/ppp/pubs/oh90sowv.html) chart. The site could not be reached. Per a search summary, its weeks are for cell packs, with 2 weeks added when moving to a 4-inch pot.

## Plant info: tips and links

All links returned a working page on 2026-12-29. Every crop also links to UNH's [When to Plant](https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet) and [Starting Plants from Seed](https://extension.unh.edu/resource/starting-plants-seed-fact-sheet). UNH tips below come from its crop guide.

| Crop | Tips (from Johnny's guide unless noted) | Growing guides | Almanac |
|---|---|---|---|
| Artichoke | Needs a cool spell (35–50°F) to flower. (UMaine) | [UMaine](https://extension.umaine.edu/publications/2075e/), [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/artichokes/artichoke-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/artichokes) |
| Beets | 2–3 seeds per cell. Transplants may be less uniform than direct-sown. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/beets/beets-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/beets) |
| Broccoli | 2 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/broccoli/broccoli-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/broccoli) |
| Brussels sprouts | 2–3 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/brussels-sprouts/brussels-sprouts-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/brussels-sprouts) |
| Cabbage | 2 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/cabbage/cabbage-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/cabbage) |
| Cauliflower | Best set out no older than 4–5 weeks. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/cauliflower/cauliflower-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/cauliflower) |
| Celery & celeriac | Pot up at 2 true leaves. Harden off by reducing water, not temperature. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/celery-and-celeriac/celery-and-celeriac-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/celery) |
| Collards | 2 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/collards/collards-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/collards) |
| Cucumber | 1–2 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/cucumbers/cucumber-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/cucumbers) |
| Eggplant | Pot up after true leaves form. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/eggplant/eggplant-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/eggplants) |
| Kale | 2 seeds per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/kale/kale-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/kale) |
| Kohlrabi | 2 seeds per cell, thinned to 1. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/kohlrabi/kohlrabi-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/kohlrabi) |
| Leeks | Thin to 1 plant per cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/leeks/leeks-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/leeks) |
| Lettuce | Properly hardened plants can survive about 20°F. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/lettuce/lettuce-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/lettuce) |
| Melons | Start no more than a month ahead. Tender even after hardening off. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/melons/melons-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/cantaloupes) |
| Okra | 3 seeds per cell, thinned to 1. Do not disturb the roots. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/okra/okra-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/okra) |
| Onions | 1 seed per 128-cell, or 3 seeds per 1½" cell. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/onions/onions-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/onions) |
| Peppers | Pot up when the first true leaves appear. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/peppers/peppers-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/bell-peppers) |
| Pumpkins | 2–3 seeds per cell, thinned to 1. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/pumpkins/pumpkins-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/pumpkins) |
| Spinach | None yet. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/spinach/spinach-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/spinach) |
| Squash | Winter squash: 2–3 seeds per cell, thinned to 1–2. | [Johnny's summer](https://www.johnnyseeds.com/growers-library/vegetables/summer-squash/summer-squash-key-growing-information.html), [winter](https://www.johnnyseeds.com/growers-library/vegetables/winter-squash/winter-squash-key-growing-information.html) | [Almanac zucchini](https://www.almanac.com/plant/zucchini), [winter](https://www.almanac.com/plant/winter-squash) |
| Swiss chard | 2–3 seeds per cell, thinned to 1–2. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/swiss-chard/swiss-chard-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/swiss-chard) |
| Tomatoes | Pot up at the first true leaf. Starting too early gives leggy, root-bound plants. Bring in below 60°F while hardening off (UNH). | [UNH](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/tomatoes/tomatoes-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/tomatoes) |
| Watermelon | Start no more than a month ahead. Do not disturb the roots. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/watermelons/watermelons-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/watermelons) |

## Frost lookup

ZIP → coordinates (zippopotam.us) → nearby stations (ACIS `StnMeta`) → freeze dates (NOAA NCEI 1991–2020 normals). All three are keyless and returned `Access-Control-Allow-Origin: *` when tested.

- Skip stations with no data (`-9999`).
- Show the nearest few stations with distance and elevation, and let the user choose.
- Save the result, so the services are only called on lookup.
- If lookup fails or finds nothing, the user types dates in.

## Later

Dragging bars to change dates.

To-do list, planned vs. actual dates, copy last year's plan, herbs and flowers, calendar export, device sync.

## Assumptions

- Set-out offsets use the average last frost. UNH counts from "last frost" with mostly the same offsets as Johnny's, but neither says how cautious that date should be. UNH calls Memorial Day "a conservative estimate" for central NH. The safe date drives a separate warning, and the user can edit both.
- Outside for good, 3 days before transplant, is a placeholder.
