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

1. **Plantings**: list and timeline editor
2. **Trays under lights**: table of date ranges with trays needing light, over-capacity ranges flagged
3. **Setup**: lights, frost dates, containers, crop defaults, export/import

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
5. Other sources

Applied per value, not per crop: the highest source that states a value is used as is. Source ranges are not blended. Within a source, a crop-specific guide outranks a general table. Each default shows its source in the app.

## Crops (editable, users can add their own)

The crop list is the vegetables in [Johnny's calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html). Set-out is relative to last frost. Read 2026-12-29.

Timing is stored in weeks because that is how the sources give it. The app always shows it as calendar dates, e.g. "Start Mar 20 – Apr 3".

| Crop | Weeks before set-out | Source | Set-out | Source | Typical container | Source |
|---|---|---|---|---|---|---|
| Artichoke | 6–12 | UMaine | After last frost | UMaine | 50 | UMaine |
| Beets* | 5–6 | Johnny's | 2 weeks before | Johnny's | 128 | WVU |
| Broccoli | 4–6 | UNH | 2–4 weeks before | UNH | 72 | Johnny's |
| Brussels sprouts | 4–6 | UNH | 2–4 weeks before | UNH | 72 | Guess |
| Cabbage | 4–6 | UNH | 4 weeks before | UNH | 72 | Johnny's |
| Cauliflower | 4–6 | UNH | 2 weeks before | UNH | 72 | UD |
| Celery & celeriac | 10–12 | UNH | After last frost | UNH | 128 | WVU |
| Collards | 4–6 | Johnny's | 4 weeks before | Johnny's | 72 | WVU |
| Cucumber* | 3–4 | UNH | 1–2 weeks after | UNH | 50 | Johnny's |
| Eggplant | 8–10 | UNH | 2–3 weeks after | UNH | 50 | UD |
| Kale | 4–6 | UNH | 4 weeks before | UNH | 72 | Johnny's |
| Kohlrabi | 4–6 | UNH | 4 weeks before | UNH | 72 | Guess |
| Leeks | 8–10 | UNH | 4 weeks before | UNH | 128 | WVU |
| Lettuce | 4–5 | UNH | 3–4 weeks before | UNH | 128 | Johnny's |
| Melons* | 3–4 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Okra | 4–6 | Johnny's | 2–4 weeks after | Johnny's | 50 | Guess |
| Onions | 8–10 | UNH | 4 weeks before | UNH | 128 | Johnny's |
| Peppers | 8–10 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Pumpkins* | 3–4 | UNH | 2 weeks after | UNH | 50 | WVU |
| Spinach* | 4–6 | UNH | 3–6 weeks before | UNH | 128 | Guess |
| Squash* | 3–4 | UNH | 2 weeks after | UNH | 50 | Johnny's |
| Swiss chard* | 4–6 | UNH | 2 weeks before | UNH | 72 | Johnny's |
| Tomatoes | 6–8 | UNH | 1–2 weeks after | UNH | 50 | Johnny's |
| Watermelon* | 3–4 | Johnny's | 1–2 weeks after | UVM | 50 | UD |

\* Show the note "Does not transplant well; often better direct-sown." UMaine #2410 says this of beets, chard and cucurbits. UNH's older Chapter 10 marks beets, chard and spinach "transplants not recommended", although UNH's current table gives transplant timing for spinach and chard.

Sources:

- UNH: [When to Plant](https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet), [Starting Plants from Seed](https://extension.unh.edu/resource/starting-plants-seed-fact-sheet), [Tomatoes](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Chapter 10](https://extension.unh.edu/sites/default/files/migrated_unmanaged_files/Resource003548_Rep5077.pdf)
- UMaine: [#2075 Artichokes](https://extension.umaine.edu/publications/2075e/), [#2751 Starting Seeds](https://extension.umaine.edu/publications/2751e/), [#2410 Propagation](https://extension.umaine.edu/publications/2410e/)
- UVM: [Planting the Garden](https://www.uvm.edu/d10-files/documents/2024-10/Planting_the_Garden.pdf), [Growing Good Transplants](https://www.uvm.edu/vtvegandberry/factsheets/growingtransplants.html)
- UD (Delaware): [transplant table](https://sites.udel.edu/weeklycropupdate/?p=24042), largest cell size listed
- WVU (West Virginia): [transplant table](https://extension.wvu.edu/files/d/afd82393-94a4-45b9-bdfd-d763c0f0d2c6/vegetable-seeding-transplanting.pdf), **read via search summary only**; page refused direct access
- Guess: from similar crops, no source found

Not used: UVM's [Indoor Seed Sowing](https://pss.uvm.edu/ppp/pubs/oh90sowv.html) chart. The site could not be reached. Per a search summary, its weeks are for cell packs, with 2 weeks added when moving to a 4-inch pot.

## Frost lookup

ZIP → coordinates (zippopotam.us) → nearby stations (ACIS `StnMeta`) → freeze dates (NOAA NCEI 1991–2020 normals). All three are keyless and returned `Access-Control-Allow-Origin: *` when tested.

- Skip stations with no data (`-9999`).
- Show the nearest few stations with distance and elevation, and let the user choose.
- Save the result, so the services are only called on lookup.
- If lookup fails or finds nothing, the user types dates in.

## Later

To-do list, planned vs. actual dates, copy last year's plan, herbs and flowers, calendar export, device sync.

## Assumptions

- Set-out offsets use the average last frost. UNH counts from "last frost" with mostly the same offsets as Johnny's, but neither says how cautious that date should be. UNH calls Memorial Day "a conservative estimate" for central NH. The safe date drives a separate warning, and the user can edit both.
- Outside for good, 3 days before transplant, is a placeholder.
