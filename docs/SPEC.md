# Seed starting planner: v1 spec

Status: draft for review. No code yet.

## Goal

Enter transplant dates, work backwards to start dates, and see **how many trays need light each week**.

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
| Harden-off suggestion | Start 14 to 7 days before transplant |
| Outside-for-good suggestion | 3 days before transplant (**placeholder**) |
| Tray spots per planting | Plants ÷ plants per tray, rounded up, × spots per tray. User can override the plants per tray or the final tray count on any planting, e.g. ½ for a shared tray |
| Light space used | From start date until outside for good, or until transplant if that was not added |
| Weekly total | Each planting's highest tray count that week (Monday start), summed |

The weekly total can slightly overstate a week in which one planting leaves and another arrives.

## Potting up

- Container size is compared by plants per tray: more plants per tray means a smaller cell. A 72-cell flat is smaller than a 50-cell flat.
- Chosen container smaller than typical: suggest a pot-up date halfway between start and transplant.
- Otherwise: no suggestion. The user can still add a pot-up.
- Example: tomatoes (typical 50-cell) started in a 72-cell flat on Mar 27 for May 15 get a suggestion of Apr 20. Started in a 50-cell flat, they get none.
- Show this note beside every pot-up: "Go by the plant, not just the date. Ready when it has at least one or two sets of true leaves and the roots hold the soil together." Source: [Seed Savers Exchange](https://seedsavers.org/potting-up-seedlings/).

## Warnings

| Warning | When |
|---|---|
| Too early outside | Transplant or outside-for-good date is before the crop's earliest set-out date (table below, relative to average last frost) |
| Frost still possible | Crop set out on or after the frost-free date is outside before the safe last frost |
| Plant age | Weeks from start to transplant fall outside the crop's range |
| Date order | Dates are out of sequence |
| No hardening off | Quiet note only |
| Over capacity | Weekly total exceeds trays that fit under lights |

## Screens

1. **Plantings**: list and timeline editor
2. **Weekly trays**: table of trays needing light by week, over-capacity weeks flagged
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

## Crops (editable, users can add their own)

Crop list from [Johnny's calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html), vegetables only. Timing combines Johnny's with [UNH Extension](https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet): where they differ, the default range covers both. Read 2026-12-29.

Set-out is relative to last frost. Typical container is the flat Johnny's chart recommends, unless marked.

| Crop | Weeks before set-out | Set-out | Typical container | Sources |
|---|---|---|---|---|
| Artichoke | 8–12 | On last frost | 50 | Johnny's only |
| Beets* | 5–6 | 2 weeks before | 128 ‡ | Johnny's only |
| Broccoli | 3–6 | 2–4 weeks before | 72 | Differ: J 3–4, 2 before; UNH 4–6, 2–4 before |
| Brussels sprouts | 4–6 | 2–4 weeks before | 72 ‡ | Differ: J 2 before; UNH 2–4 before |
| Cabbage | 4–6 | 4 weeks before | 72 | Agree |
| Cauliflower | 4–6 | 2 weeks before | 72 † | Agree |
| Celery & celeriac | 10–12 | 0–1 week after | 128 ‡ | Differ: J 1 after; UNH "after last frost" |
| Collards | 4–6 | 4 weeks before | 72 ‡ | Johnny's only |
| Cucumber | 3–4 | 1–2 weeks after | 50 | Agree |
| Eggplant | 6–10 | 2–3 weeks after | 50 † | Differ: J 6–8; UNH 8–10 |
| Kale | 4–6 | 4 weeks before | 72 | Agree |
| Kohlrabi* | 4–6 | 4 weeks before | 72 ‡ | Agree |
| Leeks | 8–10 | 2–4 weeks before | 128 ‡ | Differ: J 2 before; UNH 4 before |
| Lettuce | 4–5 | 3–4 weeks before | 128 | Agree |
| Melons | 3–4 | 2 weeks after | 50 | Agree |
| Okra* | 4–6 | 2–4 weeks after | 50 ‡ | Johnny's only |
| Onions | 8–10 | 4 weeks before | 128 | Agree |
| Peppers | 8–10 | 2 weeks after | 50 | Differ: J 8; UNH 8–10 |
| Pumpkins | 3–4 | 2 weeks after | 50 ‡ | Agree |
| Spinach | 4–6 | 3–6 weeks before | 128 ‡ | Agree |
| Squash | 3–4 | 2 weeks after | 50 | Agree |
| Swiss chard | 4–6 | 2 weeks before | 72 | Differ: J 5–6; UNH 4–6 |
| Tomatoes | 5–8 | 1–2 weeks after | 50 | Differ: J 5–6; UNH 6–8 |
| Watermelon | 3–4 | 2 weeks after | 50 † | Johnny's only |

\* Johnny's: usually direct-sown, but can be started indoors.
† From [University of Delaware](https://sites.udel.edu/weeklycropupdate/?p=24042), largest size listed.
‡ Our guess from similar crops. No source found.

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
