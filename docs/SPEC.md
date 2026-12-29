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

Typed dates always override looked-up dates.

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
| Pot-up suggestion | Counted forward from the start date (3 to 4 weeks, **placeholder, no good source found**) |
| Harden-off suggestion | Start 14 to 7 days before transplant |
| Outside-for-good suggestion | 3 days before transplant (**placeholder**) |
| Tray spots per planting | Plants ÷ plants per tray, rounded up, × spots per tray. User can override, e.g. ½ for a shared tray |
| Light space used | From start date until outside for good, or until transplant if that was not added |
| Weekly total | Each planting's highest tray count that week (Monday start), summed |

The weekly total can slightly overstate a week in which one planting leaves and another arrives.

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

Each needs a name, plants per tray, and tray spots used (default 1). The standard is a 1020 tray, 11" × 21" actual footprint.

| Container | Plants per tray |
|---|---|
| 50-cell flat | 50 |
| 72-cell flat | 72 |
| 128-cell flat | 128 |
| 200-cell flat | 200 |
| 3½" square pots | 18 |
| 5¼" square pots | 8 |

Source: Johnny's Selected Seeds comparison charts and product pages, read via search summaries. Check against current product pages before launch.

## Crops (editable, users can add their own)

Read directly from [Johnny's Seed-Starting Date Calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html) on 2026-12-29. Vegetables only. Set-out is relative to the frost-free date.

| Crop | Weeks before set-out | Set-out |
|---|---|---|
| Artichoke | 8–12 | On frost-free date |
| Beets* | 5–6 | 2 weeks before |
| Broccoli (standard) | 3–4 | 2 weeks before |
| Brussels sprouts | 4–6 | 2 weeks before |
| Cabbage | 4–6 | 4 weeks before |
| Cauliflower | 4–6 | 2 weeks before |
| Celery & celeriac | 10–12 | 1 week after |
| Collards | 4–6 | 4 weeks before |
| Cucumber | 3–4 | 1–2 weeks after |
| Eggplant | 6–8 | 2–3 weeks after |
| Kale | 4–6 | 4 weeks before |
| Kohlrabi* | 4–6 | 4 weeks before |
| Leeks | 8–10 | 2 weeks before |
| Lettuce | 4–5 | 3–4 weeks before |
| Melons | 3–4 | 2 weeks after |
| Okra* | 4–6 | 2–4 weeks after |
| Onions | 8–10 | 4 weeks before |
| Peppers | 8 | 2 weeks after |
| Pumpkins | 3–4 | 2 weeks after |
| Spinach | 4–6 | 3–6 weeks before |
| Squash | 3–4 | 2 weeks after |
| Swiss chard | 5–6 | 2 weeks before |
| Tomatoes | 5–6 | 1–2 weeks after |
| Watermelon | 3–4 | 2 weeks after |

\* Usually direct-sown, but can be started indoors.

## Frost lookup

ZIP → coordinates (zippopotam.us) → nearby stations (ACIS `StnMeta`) → freeze dates (NOAA NCEI 1991–2020 normals). All three are keyless and returned `Access-Control-Allow-Origin: *` when tested.

- Skip stations with no data (`-9999`).
- Show the nearest few stations with distance and elevation, and let the user choose.
- Save the result, so the services are only called on lookup.
- If lookup fails or finds nothing, the user types dates in.

## Later

To-do list, planned vs. actual dates, copy last year's plan, herbs and flowers, calendar export, device sync.

## Open questions

1. Is "average last frost" the right match for Johnny's "frost-free date"? The page does not define it. The spec assumes yes.
2. What pot-up timing should be the default?
