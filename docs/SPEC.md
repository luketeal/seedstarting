# Seed starting planner: v1 spec

Status: stage 1 built (plantings, Gantt with tray counts, containers, typed frost dates, backup). Print, warnings, tips and sources, and ZIP lookup are built.

## Goal

Enter transplant dates, work backwards to start dates, and see **how many trays need light, and for which dates**.

Static site on GitHub Pages. No accounts. Data is saved in the browser, with export/import to a file.

## Setup (entered once)

| Field | Notes |
|---|---|
| Plan name | Optional. Used as the title on screen and on paper, and in the backup file name |
| Trays that fit under lights | One number |
| Trays that fit on heat mats | One number. Mats sit under the lights |
| Gardens | One or more, each with a name, ZIP code and frost dates |
| ZIP code | Optional. Used to look up frost dates |
| Average last frost | From lookup or typed in. 50% chance of a later 32°F freeze |
| Safe last frost | From lookup or typed in. 10% chance of a later 32°F freeze |

Both dates are always editable. Typed dates override looked-up dates.

## Planting timeline

1. User picks a crop and sets the **transplant date**. App shows a suggested start range.
2. User sets the **start date and one or more tray sizes** (e.g. 2½ 72-cell flats plus one 50-cell flat). The plan is now complete.
3. User may add any of these, in any combination:
   - **Heat mat**: date trays come off the mat. Uses mat space and light space from the start date until then
   - **Pot up**: date and new tray sizes. Starts with the number of plants started and follows it until edited. Tray sizes already big enough stay as they are
   - **Harden off**: start date. Still uses light space
   - **Outside for good**: date. Light space is released

Rules:

- The transplant date never moves unless the user moves it.
- Dates the user sets stay put. Only suggestions recalculate.
- Warnings never block or change anything.

## Calculations

| Output | Rule |
|---|---|
| Start range | Transplant date minus the crop's max suggested weeks, to transplant date minus its min. Peppers have a single value, so one date |
| Off-the-mat suggestion | Start date plus the crop's longest days to germinate (see Heat mats). The shortest is offered too |
| Pot-up suggestion | Only when the chosen container is smaller than the crop's typical container (see Potting up). Date is halfway between start and transplant |
| Harden-off suggestion | Start 7 days before transplant, all crops. The info panel notes that UNH suggests 1 to 2 weeks, UNH about 10 days for tomatoes, and UMaine 2 to 3 days for artichokes |
| Outside-for-good suggestion | 3 days before transplant (**placeholder**) |
| Trays and plants | Linked both ways for each tray size. Typing trays sets plants (trays × plants per tray). Typing plants sets trays, rounded up to the next half tray. Changing the container keeps whichever was typed last |
| Tray spots per planting | Sum of trays × spots per tray across its tray sizes |
| Light space used | From start date until outside for good, or until transplant if that was not added |
| Mat space used | From start date until off the mat, or until potted up if that is sooner. Counted by date range the same way as lights |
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

## Heat mats

- Mats sit under the lights, so a tray on a mat uses both.
- Note beside the date: move trays off once about half have sprouted. Source: [UMaine #2751](https://extension.umaine.edu/publications/2751e/), which also says mats warm the mix to about 70°F.
- Lettuce and spinach show that a mat may not help. Johnny's says lettuce germinates best below 70°F and spinach in cool soil.
- Days vary with soil temperature. Sources in order: Johnny's (combined with UMaine where both give days), UMaine, Iowa State, Colorado State, Delaware.

| Crop | Days to germinate | Source |
|---|---|---|
| Artichoke | 8–12 | Johnny's |
| Beets | 5–8 | Iowa State |
| Broccoli | 7–10 | UMaine |
| Brussels sprouts | 5–8 | Iowa State |
| Cabbage | 4–10 | UMaine |
| Cauliflower | 4–7 | Iowa State |
| Celery & celeriac | 9–21 | Johnny's and UMaine |
| Collards | 5–6 | Delaware |
| Cucumber | 6–10 | UMaine |
| Eggplant | 6–10 | UMaine |
| Kale | 4–7 | Iowa State |
| Kohlrabi | 4–7 | Iowa State |
| Leeks | 7–12 | Colorado State |
| Lettuce | 6–8 | UMaine |
| Melons | 6–8 | UMaine |
| Okra | 13–17 | Delaware |
| Onions | 7–10 | UMaine |
| Peppers (hot and sweet) | 7–14 | Johnny's and UMaine |
| Pumpkins | 5–10 | Iowa State |
| Spinach | 6–14 | Colorado State |
| Squash | 4–6 | UMaine |
| Swiss chard | 7–10 | Colorado State |
| Tomatoes | 5–12 | Johnny's and UMaine |
| Watermelon | 3–10 | Iowa State |

- Johnny's own figures: [artichoke](https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dw47d5cfbd/assets/information/artichoke-globe-growing-instructions.pdf) 8–12 days at 70–80°F, celery 2–3 weeks, [peppers](https://www.johnnyseeds.com/growers-library/vegetables/peppers/growing-tips-successful-pepper-transplants.html) 7–8 days at 80–90°F, tomatoes 5–7 days. No days were found for its other vegetables.
- Habaneros and superhots have no crop of their own, only notes under Peppers: Hot. [Maryland](https://extension.umd.edu/resource/growing-peppers-home-garden): "8 to 10 weeks before the average frost-free date (some types and cultivars require 12 weeks)", without naming the types. "Habanero types ripen 90-120 days from transplanting." [New Mexico State](https://cpi.nmsu.edu/chile-info/growing-chile-pages/special-seed-starting-instructions.html): sow 8–10 weeks before it is safe to plant; the chinense species "may even take up to 5 weeks to germinate". Its [ghost pepper page](https://cpi.nmsu.edu/chile-info/growing-chile-pages/special-bhut-jolokia-growing-tips.html): up to 36 days, sometimes 70. [UNH](https://extension.unh.edu/blog/2019/03/what-best-way-start-growing-my-own-hot-peppers): 8 weeks before last frost for hot peppers.
- Hot and sweet peppers are separate only so they can be told apart on the plan. Johnny's, UNH and Minnesota give one timing for both.
- Tomatoes: Indeterminate and Tomatoes: Determinate use the same dates as Tomatoes, which is for when the type isn't known. Johnny's and [Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes) describe both types and give one start time, 5–6 weeks. The types differ in spacing, support and harvest, so only the tips differ.
- UMaine's: celery 9–21, peppers 9–14, tomatoes 6–12.
- [Iowa State](https://yardandgarden.extension.iastate.edu/how-to/germination-requirements-annuals-and-vegetables), [Colorado State](https://extension.colostate.edu/resource/vegetable-planting-guide/).
- [Delaware](https://sites.udel.edu/weeklycropupdate/?p=17705) lists days by soil temperature: collards at 68–77°F, okra at 77–86°F. Okra is slower on a 70°F mat: 27 days at 68°F.

## Warnings

| Warning | When |
|---|---|
| Too early outside | Transplant date is before the crop's earliest set-out date (table below, relative to average last frost). Outside for good may be 3 days earlier than that, since that is the app's own default |
| Frost still possible | Crop set out on or after the frost-free date is outside before the safe last frost. Only shown when "too early" is not |
| Plant age | Weeks from start to transplant, rounded, fall outside the crop's "no age warning" range |
| Date order | Dates are out of sequence |
| No hardening off | Quiet note in the editor only |
| Over capacity | Trays needing light, or trays on heat mats, exceed trays that fit. Worded as the space that is short, e.g. "Short on lights for 2 trays, Apr 10 – Apr 30" |

- Warnings show on the plan under the planting, and in the editor beside the date they are about, with links to the sources for the limit.
- Frost warnings only apply when the frost date is within 26 weeks of the transplant date.
- Timing warnings are hidden while dates are out of order.
- Herbs and flowers use Johnny's range alone, the only source read for their dates.
- UVM counts from "the frost-free date" and does not say how cautious that is. It is treated as the average last frost here.

## Screens

### 1. Plan

One plan, two views, Gantt first. **Phone in portrait is the main target.** The whole season fits the screen width with no sideways scrolling or rotating. Crop names sit above their bars, and tray counts stay visible at the bottom.

**Gantt view**: one bar per planting, with tray counts lined up underneath on the same dates.

```
          Mar 20        Apr 18      May 12
Tomatoes     ●━━━━━━━━━━◆━━━━━━━━━▒▒░░★
Peppers   ●━━━━━━━━━━━━━━━━━━━━◆━━━━━━━━━▒▒▒▒★
          ─────────────────────────────────────
Trays     1  2          3      4!   2

● start   ◆ pot up   ▒ harden off   ░ outside for good   ★ transplant   ! over capacity
```

- Two green lines mark spring frost, for each garden: dashed for the average last frost, solid for the safe one (10% chance of a later frost). Each shows only when it falls within the chart, and is named with its date in the legend. The patterns keep them apart in black and white.
- The tray row is numbers, not a separate chart.
- Tap a bar to edit the planting.
- Tap a tray count to see which plantings are using that space, and step to the dates before and after.

**To-do**: a page with every job in date order, one month at a time.

- Shortages of lights and heat mats come first, with the trays and dates. It states the gap, not how to fix it.
- The month calendar has a dot on days with something left to do, and shades every day that is short. Tap a day to jump to it.
- It opens on the current month, or the first with a job if the season hasn't begun.
- Jobs have a box to tick. Ticking changes no dates. Jobs past their date and not ticked are also listed at the top as overdue.
- Ticks are saved on the planting by stage (`done`). Removing a stage forgets its tick, and copies start with none.

**Gardens**: each has its own frost dates. They are `places` in the code and saved plan. Lights and heat mats are shared.

- Setup always has at least one garden. With one, it is not named anywhere and there is nothing to choose.
- With more, each has a name, ZIP lookup and frost dates, and each planting has a Garden. New plantings start with the garden of the last one saved.
- Suggestions, warnings and frost lines use the planting's own garden. Changing the garden moves no dates.
- The chart, on screen and printed, is grouped by garden in Setup's order, by start date within each. Each group has its own title, months and frost lines, on one shared time scale so bars line up with the tray counts.
- To-dos stay in date order and name the garden. Frost dates are listed for gardens that have plantings.
- Plants, seeds and trays adds up all gardens.
- Removing a garden that has plantings asks whether to move them to another garden (the default) or delete them.

**Print**: opens a preview with a checkbox each for the Gantt chart, the to-do calendar, plants and seeds, and notes. Any mix can be printed, each starting on its own page except notes, which follow the last one. Notes are on by default, can print alone, and the checkbox shows only when a planting has notes.

- Chart: one row per planting, tray counts underneath, and every tray count by date range written out. Stages differ by pattern as well as color, for black and white printers.
- To-do calendar: one page per month with something in it, the calendar on top and that month's jobs below with a box to tick, e.g. "Start Peppers. 72 plants: 1 tray, 72-cell flat". Calendar days show counts such as "Start 9". Short days have a thick border and "!", for black and white printers. The first and last weeks are filled out with gray days from the months either side, with their counts but not their jobs. Shortages and both frost dates are listed.

**Banner and pages**: a banner with the menu button and plan name stays at the top of every page. The menu has Home (the plan), To-do, Plants, seeds and trays, Print and Setup. Each page has its own address, so the back button or swipe returns to the plan, where it was scrolled to. Adding or editing plantings still opens over the page with Cancel and Save, without the banner, so half-finished changes are not left by accident.

### 2. Add/edit planting

Dates (date pickers), tray sizes, optional stages, and notes. Two lines of the notes show under the bar on the plan, and all of them print once after the last section, unless Notes is unchecked. Tapping a suggested date fills it in without opening the date picker. A preview of the planting's bar and the whole plan's tray counts stays at the top and updates with every change. **Save and copy** saves the planting and opens a new one with everything the same except a blank variety. Includes the plant info panel below.

### 3. Setup

Lights, heat mats, frost dates, containers, crop defaults, export/import.

## Plant info panel

Shown while adding or editing a planting:

- **Quick facts**: suggested start and set-out dates, typical container, and what other sources say where they differ, each with its source
- **Tips**: short notes in our own words, each with its source
- **Learn more**: links to every source for that crop, opening in a new tab

We link to guides and do not copy their text. Custom crops can have the user's own notes and links.

## Containers (editable, users can add their own)

Standard sizes are built in. Users can add custom containers with any plants per tray, for mixed or non-standard trays.

Each needs a name, plants per tray, and tray spots used (default 1). The standard is a 1020 tray, 11" × 21" actual footprint.

| Container | Plants per tray |
|---|---|
| 18-cell flat | 18 |
| 24-cell flat | 24 |
| 36-cell insert (six 6-packs) | 36 |
| 38-cell flat | 38 |
| 50-cell flat | 50 |
| 72-cell flat | 72 |
| 128-cell flat | 128 |
| 200-cell flat | 200 |
| 3½" square pots | 18 |
| 5¼" square pots | 8 |

Source: [Johnny's comparison chart](https://www.johnnyseeds.com/growers-library/methods-tools-supplies/seed-starting-transplanting/domes-flats-trays-comparison-chart-pdf.html) for flats; pot counts via search summary. The 18-cell flat is not sold by Johnny's; the project owner uses one that fits a 1020 tray.

## Sources and what each is used for

| Purpose | Source |
|---|---|
| Suggested start and set-out dates | [Johnny's calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html), for every crop |
| Typical container | Johnny's crop guides, then its tray chart, then other sources |
| Hardening-off default | 1 week before transplant, all crops (project owner's experience) |
| Warnings | The wider range across Johnny's and the extension figure, so following either gets no warning |
| Info panel | Every source, linked in this order: UNH, UMaine, UVM, Johnny's, others including The Old Farmer's Almanac |

## Crops (editable, users can add their own)

Vegetables. Herbs and flowers are in their own section below. Suggested columns are Johnny's calculator. Set-out is relative to last frost. Read 2026-12-29.

Timing is stored in weeks because that is how the sources give it. The app always shows it as calendar dates, e.g. "Start Apr 3 – Apr 10".

| Crop | Suggested weeks before set-out | Suggested set-out | No age warning within | Earliest set-out without warning | Typical container | Other sources say (shown in info panel) |
|---|---|---|---|---|---|---|
| Artichoke | 8–12 | On last frost | 6–12 | On last frost | 50 | UMaine: 6–12 weeks before last frost, set out after frost |
| Beets* | 5–6 | 2 weeks before | 5–6 | 2 weeks before | 128 |  |
| Broccoli | 3–4 | 2 weeks before | 3–6 | 6 weeks before | 72 | UNH: 4–6 weeks, set out 2–4 weeks before. UVM: 4–6 weeks before |
| Brussels sprouts | 4–6 | 2 weeks before | 4–6 | 4 weeks before | 72 | UNH: set out 2–4 weeks before |
| Cabbage | 4–6 | 4 weeks before | 4–6 | 6 weeks before | 72 | UNH agrees. UVM: set out 4–6 weeks before |
| Cauliflower | 4–6 | 2 weeks before | 4–6 | 3 weeks before | 72 | UNH agrees. UVM: set out 2–3 weeks before |
| Celery & celeriac | 10–12 | 1 week after | 10–12 | On last frost | 72 | UNH: set out after last frost |
| Collards | 4–6 | 4 weeks before | 4–6 | 4 weeks before | 72 |  |
| Cucumber* | 3–4 | 1–2 weeks after | 3–4 | 1 week after | 50 | UNH agrees |
| Eggplant | 6–8 | 2–3 weeks after | 6–10 | 1 week after | 50 | UNH: 8–10 weeks. UVM: set out 1–2 weeks after |
| Kale | 4–6 | 4 weeks before | 4–6 | 4 weeks before | 72 | UNH agrees |
| Kohlrabi | 4–6 | 4 weeks before | 4–6 | 4 weeks before | 72 † | UNH agrees |
| Leeks | 8–10 | 2 weeks before | 8–10 | 4 weeks before | 128 ‡ | UNH: set out 4 weeks before |
| Lettuce | 4–5 | 3–4 weeks before | 4–5 | 4 weeks before | 128 | UNH agrees. Johnny's guide: 3–4 weeks for head lettuce |
| Melons* | 3–4 | 2 weeks after | 3–4 | 1 week after | 50 | UNH agrees. UVM: set out 1–2 weeks after |
| Okra | 4–6 | 2–4 weeks after | 4–6 | 2 weeks after | 50 | Johnny's guide: 4–5 weeks |
| Onions | 8–10 | 4 weeks before | 8–10 | 4 weeks before | 128 | UNH agrees. Johnny's guide: sow 6–8 weeks before last frost |
| Peppers (hot and sweet) | 8 | 2 weeks after | 8–10 | 1 week after | 50 | UNH: 8–10 weeks. UVM: set out 1–2 weeks after. Hot peppers: no age warning up to 12 weeks, see below |
| Pumpkins* | 3–4 | 2 weeks after | 3–4 | 1 week after | 50 | UNH agrees. Johnny's guide: about 3 weeks. UVM: set out 1–2 weeks after |
| Spinach* | 4–6 | 3–6 weeks before | 4–6 | 6 weeks before | 128 † | UNH agrees |
| Squash* | 3–4 | 2 weeks after | 3–4 | 2 weeks after | 50 | UNH agrees. Johnny's winter squash guide: 3 weeks |
| Swiss chard* | 5–6 | 2 weeks before | 4–6 | 2 weeks before | 72 | UNH: 4–6 weeks |
| Tomatoes (all three entries) | 5–6 | 1–2 weeks after | 5–8 | 1 week after | 50 | UNH: 6–8 weeks |
| Watermelon* | 3–4 | 2 weeks after | 3–4 | 1 week after | 50 | UVM: set out 1–2 weeks after |

\* Show the note "Does not transplant well; often better direct-sown." UMaine #2410 says this of beets, chard and cucurbits. UNH's older Chapter 10 marks beets, chard and spinach "transplants not recommended".
† Guess from similar crops, no size found.
‡ From a [West Virginia table](https://extension.wvu.edu/files/d/afd82393-94a4-45b9-bdfd-d763c0f0d2c6/vegetable-seeding-transplanting.pdf) read via search summary only; the file refused direct access.

Where Johnny's gives a container range such as 50- to 72-cell, the smaller cell is used as typical.

## Herbs and flowers

All from Johnny's, read 2026-12-30. A dash means Johnny's gives nothing, so the app suggests nothing.

- Dates: [Johnny's calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html), which covers 7 herbs and every flower here. The other herbs use Johnny's own crop guides ([index](https://www.johnnyseeds.com/growers-library/herbs/key-growing-information-herbs-index.html)), which count weeks back from last frost.
- Germination: [herb chart](https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dw2b7fa1a1/assets/information/herb-growing-guide-comparison-chart.pdf) and [flower guide](https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dweed6cbb6/assets/information/flower-growing-guide.pdf). Zinnia combines 3–5 days at 80–85°F with 5–7 days at 70–75°F.
- Typical container: the flower guide, smaller cell where it gives a range. No herb guide read gives a tray cell count.
- The "may not need a mat" note shows where the best germination temperature is entirely below 70°F.
- The calculator marks some, such as basil, cosmos and sunflowers, as usually direct-sown. The app does not show that yet.

### Herbs

| Plant | Weeks before set-out | Set-out | Days to germinate | Typical container | Dates from |
|---|---|---|---|---|---|
| Basil | 6 | 1 week after | 5–10 | — | calculator |
| Catnip | 6–8 | On last frost | 7–10 | — | guide |
| Chamomile | 4–6 | 1 week after | 10–14 | — | calculator |
| Chives | 6–8 | On last frost | 7–14 | — | guide |
| Cilantro | — | See note | 7–10 | — | guide |
| Dill | — | See note | 7–21 | — | guide |
| Lavender | 8–10 | On last frost | 14–21 | — | guide |
| Lemon balm | 6–8 | On last frost | 7–14 | — | guide |
| Marjoram | 8–10 | On last frost | 7–14 | — | guide |
| Mint | 6–8 | See note | 10–14 | — | guide |
| Oregano | 8–10 | 1 week after | 7–14 | — | calculator |
| Parsley | 9–10 | 1 week after | 14–30 | — | calculator |
| Rosemary | 10–12 | 1 week after | 14–21 | — | calculator |
| Sage | 6–8 | 1 week after | 7–21 | — | calculator |
| Stevia | 6–8 | On last frost | 7–21 | — | guide |
| Thyme | 8–10 | 1 week after | 14–21 | — | calculator |

Mint: early spring, young plants can take some freezing. Cilantro and dill: Johnny's recommends sowing in the garden. See Sowing in the garden.

### Flowers

| Plant | Weeks before set-out | Set-out | Days to germinate | Typical container |
|---|---|---|---|---|
| Ageratum | 6–8 | On last frost | 7–10 | — |
| Alyssum | 4–5 | 1 week after | 8–10 | — |
| Amaranthus | 4–6 | 1 week after | 7–10 | — |
| Ammobium | 5–6 | 1 week after | 4–8 | — |
| Aster, China | 6–8 | On last frost | 10–14 | 72 |
| Atriplex | 4–6 | 1 week after | 7–14 | — |
| Bachelor’s button (centaurea) | 3–4 | On last frost | 7–14 | — |
| Bee balm (monarda) | 7–9 | On last frost | 10–14 | — |
| Bells of Ireland | 6–8 | On last frost | 12–21 | — |
| Black-eyed Susan (rudbeckia) | 5–7 | On last frost | 7–14 | 72 |
| Butterfly weed (asclepias) | 7–9 | On last frost | 14–21 | — |
| Calendula | 4–5 | On last frost | 7–14 | — |
| Cardoon | 6–8 (Johnny's; Wisconsin agrees) | On last frost | 10–20 ([Territorial](https://territorialseed.com/pages/growing-guide/artichoke-cardoon)) | 50 |
| Celosia | 6–8 | 1 week after | 8–14 | 72 |
| Cerinthe | 6 | 1 week after | 5–21 | — |
| Clarkia | 4 | 1 week after | 5–10 | — |
| Columbine | 8–10 | 1 week after | 21–28 | — |
| Corn cockle (agrostemma) | 4–5 | On last frost | 7–14 | — |
| Cosmos | 5–7 | On last frost | 7–10 | 50 |
| Dahlia (from seed) | 4–5 | 1 week after | 3–5 | — |
| Delphinium | 10–16 | On last frost | 10–20 | — |
| Didiscus | 4–6 | 1 week after | 14–21 | — |
| Drumstick flower (craspedia) | 6–8 | On last frost | 14–18 | — |
| Dusty miller | 8–10 | 1 week after | 7–10 | — |
| Echinacea | 8–10 | 1 week after | 10–15 | — |
| Echinops | 6–8 | 1 week after | 14–21 | 50 |
| Eryngium | 10–16 | 1 week after | 7–10 | — |
| Eucalyptus | 8–10 | On last frost | 14–21 | 128 |
| False Queen Anne’s lace (ammi) | 4–6 | On last frost | 12–16 | — |
| Forget-me-not (cynoglossum) | 3–4 | On last frost | 5–8 | — |
| Foxglove (digitalis) | 10–12 | On last frost | 14–21 | — |
| Geranium | 7–9 | 1 week after | 7–10 | 288 |
| Globe amaranth (gomphrena) | 6–8 | On last frost | 5–14 | 72 |
| Gypsophila | 6–8 | 1 week after | 7–14 | — |
| Helipterum | 6–8 | 1 week after | 14–21 | — |
| Hibiscus | 6–8 | 1 week after | 3–5 | — |
| Hyacinth bean | 4–6 | 1 week after | 5–12 | — |
| Kale, ornamental | 4–6 | On last frost | 10–14 | — |
| Larkspur | 5–7 | On last frost | 14–21 | 72 |
| Lisianthus | 12–13 | On last frost | 10–15 | 288 |
| Lupine | 4–8 | 2 weeks before | 14–21 | — |
| Marigold | 4–6 | 1 week after | 4–7 | 72 |
| Matricaria (feverfew) | 5–7 | 1 week after | 10–14 | — |
| Mexican sunflower (tithonia) | 6 | 1 week after | 7–14 | — |
| Morning glory | 3–4 | 1 week after | 5–14 | — |
| Nasturtium | 3–4 | 1 week after | 7–14 | — |
| Nicotiana | 5–6 | 1 week after | 7–14 | 72 |
| Nigella | 4–6 | On last frost | 10–14 | — |
| Pansy (viola) | 7–9 | 1–2 weeks before | 4–7 | — |
| Petunia | 4–6 | 1 week after | 6–10 | 288 |
| Phlox | 4–6 | 1–2 weeks before | 5–10 | — |
| Pincushion flower (scabiosa) | 4–8 | On last frost | 10–12 | — |
| Poppy, California | 2–3 | On last frost | 14–21 | — |
| Poppy, Iceland | 6–8 | On last frost | 7–12 | 128 |
| Portulaca | 4–6 | 1 week after | 3–5 | 288 |
| Safflower (carthamus) | 4–5 | On last frost | 10–14 | 50 |
| Salvia | 6–8 | On last frost | 5–12 | 72 |
| Scarlet runner bean | 2–3 | See note | 4–7 | — |
| Snapdragon | 8–10 | On last frost | 7–14 | 128 |
| Snow-on-the-mountain (euphorbia) | 4–6 | On last frost | 10–14 | — |
| Statice | 5–6 | On last frost | 5–14 | 50 |
| Stock | 5–6 | On last frost | 7–14 | 128 |
| Strawflower | 4–6 | On last frost | 7–10 | 72 |
| Sunflower | 2–3 | On last frost | 7–14 | 72 |
| Sunflower, perennial (Helianthus maximiliani) | 8–10 | On last frost | 14 | — |
| Sweet Annie (artemisia) | 5–6 | On last frost | 7–21 | — |
| Sweet pea | 4–6 | 1–2 weeks before | 14–21 | 72 |
| Sweet William (dianthus) | 6–8 | 1–2 weeks before | 7–14 | — |
| Verbena | 8–12 | On last frost | 14–28 | — |
| Xeranthemum | 5–8 | 1 week after | 7–14 | 72 |
| Yarrow | 8–10 | On last frost | 10–14 | 72 |
| Zinnia | 4 | 1 week after | 3–7 | 72 |

Scarlet runner bean: once soil reaches 60°F.

## Plant info: tips and links

All links below returned a working page on 2026-12-29.

Every crop shows its own guides from the table, plus these general guides:

| Source | Guides |
|---|---|
| UNH | [When to Plant](https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet), [Starting Plants from Seed](https://extension.unh.edu/resource/starting-plants-seed-fact-sheet) |
| UMaine | [Starting Seeds at Home](https://extension.umaine.edu/publications/2751e/), [Plant from Spring to Fall](https://extension.umaine.edu/gardening/manual/propagation/plant-from-spring-to-fall/), [Plant Propagation](https://extension.umaine.edu/publications/2410e/) |
| UVM | [Planting the Garden](https://www.uvm.edu/d10-files/documents/2024-10/Planting_the_Garden.pdf), [Growing Good Transplants](https://www.uvm.edu/vtvegandberry/factsheets/growingtransplants.html), [Hardening Off](https://www.uvm.edu/d10-files/documents/2026-04/HardeningOffTransplants_factsheet.pdf) |
| Johnny's | [Seed-Starting Date Calculator](https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator.html) |
| Delaware | [Transplant times and tray sizes](https://sites.udel.edu/weeklycropupdate/?p=24042) |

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
| Peppers: Hot | Pot up when the first true leaves appear. Habaneros and superhots are slower. | [UNH](https://extension.unh.edu/blog/2019/03/what-best-way-start-growing-my-own-hot-peppers) · [Maryland](https://extension.umd.edu/resource/growing-peppers-home-garden) · [New Mexico State](https://cpi.nmsu.edu/chile-info/growing-chile-pages/special-seed-starting-instructions.html) · [ghost peppers](https://cpi.nmsu.edu/chile-info/growing-chile-pages/special-bhut-jolokia-growing-tips.html) · [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/peppers/peppers-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/jalapeno-peppers) |
| Peppers: Sweet | Pot up when the first true leaves appear. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/peppers/peppers-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/bell-peppers) |
| Pumpkins | 2–3 seeds per cell, thinned to 1. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/pumpkins/pumpkins-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/pumpkins) |
| Spinach | None yet. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/spinach/spinach-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/spinach) |
| Squash | Winter squash: 2–3 seeds per cell, thinned to 1–2. | [Johnny's summer](https://www.johnnyseeds.com/growers-library/vegetables/summer-squash/summer-squash-key-growing-information.html), [winter](https://www.johnnyseeds.com/growers-library/vegetables/winter-squash/winter-squash-key-growing-information.html) | [Almanac zucchini](https://www.almanac.com/plant/zucchini), [winter](https://www.almanac.com/plant/winter-squash) |
| Swiss chard | 2–3 seeds per cell, thinned to 1–2. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/swiss-chard/swiss-chard-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/swiss-chard) |
| Tomatoes | Pot up at the first true leaf. Starting too early gives leggy, root-bound plants. Bring in below 60°F while hardening off (UNH). | [UNH](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/tomatoes/tomatoes-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/tomatoes) |
| Tomatoes: Indeterminate | Vining plants that ripen over a long season. Stake, trellis or cage them, and space them 24–36" apart (Johnny’s). Pot up at the first true leaf. Starting too early gives leggy, root-bound plants. Bring in below 60°F while hardening off (UNH). | [UNH](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes), [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/tomatoes/tomatoes-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/tomatoes) |
| Tomatoes: Determinate | Bush plants that ripen within a short period. Support is optional. Space them 12–24" apart. For a longer harvest, start another planting of short types every 4–6 weeks (Johnny’s). Pot up at the first true leaf. Starting too early gives leggy, root-bound plants. Bring in below 60°F while hardening off (UNH). | [UNH](https://extension.unh.edu/resource/growing-vegetables-tomatoes-fact-sheet-1), [Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes), [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/tomatoes/tomatoes-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/tomatoes) |
| Watermelon | Start no more than a month ahead. Do not disturb the roots. | [Johnny's](https://www.johnnyseeds.com/growers-library/vegetables/watermelons/watermelons-key-growing-information.html) | [Almanac](https://www.almanac.com/plant/watermelons) |

## Editor order

Transplant is at the top because suggestions count back from it. The form then runs backward in time: outside for good, harden off, pot up, heat mat, start seeds. A stage not added yet is a line at its place, showing the date it would add.

## Sowing in the garden

A planting is either started in trays or sown in the garden. The choice is at the top of the editor. A new planting of a crop that is nearly always sown (beans, carrots, dill and so on, marked `sown` in `js/data.js`) switches to sowing by itself until the user picks one.

- Sown plantings have a crop, variety, garden, date, notes and an optional number of seeds. They use no trays, light or heat mat, and have no other stages. In the saved plan: `sow: true`, the date in `transplant`, `sizes: []`, and `seeds` as a total or null.
- Chart: a diamond on the date. To-do: "Sow Carrots, Bolero. 400 seeds". Plants and seeds counts the seeds only if a number was entered.
- Edit several: dates, garden and notes apply to both kinds. Stages, start dates and seeds per cell apply only to those in trays.
- Suggested dates are in `SOW` in `js/data.js`, as weeks from **average** last frost, each with its source. Where a source says only "after last frost", both the average and safe dates are offered. Where it gives no weeks, its words are shown and the user types a date.
- A date is called early only if it is before the earliest any source allows. There is no such warning where a source says "as soon as the soil can be worked".

Sources, in order of preference:

1. Extension services for vegetables: Colorado State, Vermont (UVM), Cornell, Purdue, UNH. Colorado's weeks are used where it lists the crop, because it names the average last frost. Purdue counts from its 10% ("safe") date, about two weeks after the average, so its 4 to 6 weeks before is entered as 2 to 4 before average. UVM does not say which frost date it means.
2. Johnny's flower guide.
3. Seed and plant sellers for what is left: Botanical Interests, then Bonnie Plants. Read on their pages: arugula, basil, chives, dill, thyme, parsley (earliest), zinnia, marigold, nasturtium, sweet pea, poppy. The site limited further requests, so these came from search summaries of its pages and have not been checked word for word: chamomile, cilantro, alyssum, bachelor's button, bells of Ireland, black-eyed Susan, calendula (earliest), clarkia, larkspur, lupine, Mexican sunflower, nigella, pincushion flower, salvia. Bonnie's parsley and cilantro are also from summaries. Gurney's gives only "after frost" for cilantro and no weeks for the other herbs.

No date was found for bee balm, cardoon, catnip, lavender, lemon balm, marjoram, mint, oregano, rosemary, sage, stevia or artichoke.

## Edit several

"Edit several", under the plan's legend, puts a checkbox beside each planting. "Edit" then opens all the ticked ones together: their timelines and the tray counts on top, updating with every change, and one list of edits below. Nothing is saved until Save. Undo is offered right after saving.

- Move every date: a day or a week at a time, either way.
- A date field shows the date they share. If they differ it is empty and the range is shown. A date entered is given to all of them.
- A new transplant date leaves the other dates alone unless "Move their other dates with it" is checked.
- Adding a stage gives each planting its own suggested date. Pot up is only added where the container is smaller than the crop's usual one.
- Seeds per cell works the same way as dates: the shared number, or empty with the range. The seed total for the ticked plantings shows under it.
- In notes, `[current note]` stands for each planting's own note. Without it, the note is replaced.
- Edits are worked out from the original plantings in a fixed order (move, transplant, start, stages, seeds per cell, notes), so the order they are entered in doesn't matter.

## Plants, seeds and trays

Trays by type lists each container with how many are filled over the whole season. Cells are only used once, so nothing is taken off for reuse. A planting that is potted up counts in both sizes. Half trays add up.

- Each planting has seeds per cell, 3 unless changed. Seeds = plants × seeds per cell, counting one plant per cell. No germination rates: they differ from one seed lot to the next.
- "Plants, seeds and trays" in the menu lists plants and seeds by crop, then variety, with repeat plantings of a variety added together. It is also a print choice, off by default.

## Home screen and saved data

- `apple-touch-icon.png` is `icon.svg` with square corners at 180 px. iPhone rounds the corners. iOS 26 [opens any site added to the home screen as a web app](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), so no manifest is needed.
- Safari [deletes a site's saved data after 7 days of Safari use without interaction with the site](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/). [Home screen apps are exempt, and their data is separate from Safari's](https://webkit.org/tracking-prevention/). Setup says so beside the backup buttons, except when opened from the home screen.

## Frost lookup

ZIP → the three nearest NOAA stations within 50 miles → the user taps one → both frost dates are filled in. Nothing changes until then.

- Dates: [NOAA NCEI 1991–2020 annual normals](https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/), last 32°F freeze. Average is the 50% date (`ANN-TMIN-PRBLST-T32FP50`), safe the 10% date (`…FP10`). NOAA's documentation words these as "or earlier", but the 10% dates fall after the 50% ones, so they mean "or later".
- Stations whose dates NOAA marks as estimated (flag E) are left out. 6,539 remain.
- ZIP locations: Census Bureau 2024 ZCTA gazetteer, 33,791 codes. PO-box-only ZIP codes are not in it.
- Half of ZIP codes have a station within 8 miles, 99% within 24. 304 have none within 50, mostly in Hawaii, Puerto Rico, the Pacific islands, south Florida and Alaska.
- Distance and elevation are shown because the nearest station can be thousands of feet higher or lower.
- Only the month and day of a frost date count, looked up or typed. The year is the one being planned: from the latest transplant still to come, else the next spring.
- `scripts/frost.py` builds `js/frost/`, one file of about 20 KB or less per first two digits. The app loads only the one it needs, and the full ZIP code never leaves the device. NOAA next updates its normals after 2030.

## Later

See [IDEAS.md](IDEAS.md).

## Assumptions

- Set-out offsets use the average last frost. UNH counts from "last frost" with mostly the same offsets as Johnny's, but neither says how cautious that date should be. UNH calls Memorial Day "a conservative estimate" for central NH. The safe date drives a separate warning, and the user can edit both.
- Outside for good, 3 days before transplant, is a placeholder.
