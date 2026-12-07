# toddler talk: metrics for the test release

Status: **approved 6 Dec 2026.** Linked to `outcomes.md`. Everything is measured from our own `events` table and database (no third-party analytics), weekly, by hand at first.

## Who counts

- **A family** is the unit, not a person: one plan, one nudge, shared Little Books.
- **Excluded from every number:** our own family, any family with `is_tester_family`, and any event made while the tester menu had moved the date.
- With 10–20 users (about 5–10 families), one family is 10–20% of every number. Read the numbers alongside what testers say, never alone.

## Activation

A family is **activated** when, within **7 days of first opening the app**, it has:
1. saved its first answer (the magic moment, O1), **and**
2. backed it up to an account, **and**
3. saved a **second answer on a different day** (the first sign of a habit, O2).

| Supporting measure | Target |
|---|---|
| First open → first answer saved, same session | ≥ 80% of families |
| Time from first open to first answer saved | Median ≤ 2 minutes (the flow promises "about a minute") |
| First answer → account created | ≥ 70% |
| **Activation rate** (all three steps within 7 days) | **≥ 60%** |

## Retention

Measured per **activated** family, counted from the day of its first saved answer (day 0).

| Measure | Definition | Target |
|---|---|---|
| **Day 7 retention** | Saved at least one answer on day 7–13 (week 2) | **≥ 50%** |
| **Day 30 retention** | Saved at least one answer on day 28–34 (week 5) | **≥ 30%** |
| Answers per retained family | Average answers saved per week, weeks 2–5 | ≥ 3 a week |

**Why a week-wide window and not one exact day:** the product promises "skipping is always fine". A family that asks four times a week is healthy even if it skipped day 7 itself.

## Signals to watch (not targets)

| Signal | Tells us | Outcome |
|---|---|---|
| Nudge → answer saved that evening | Whether the nudge time and question fit family life | O2 |
| Swaps per question shown | Which questions don't land, by age band and pal | Question quality |
| Answers kept after a re-record or silent answer | Whether recovery states work | O2 |
| Families with 2+ children recording for each | Several children works without extra effort | O3 |
| Memories shared → links opened → hearts | Whether Grandma actually listens | O5 |
| Lost or stuck uploads | Must be **zero** | O6 |
| Re-asks answered (with dates fast-forwarded) | The anniversary flow works end to end | O4 |
| Tester feedback, tagged by theme | The "why" behind every number | All |

## What a false positive looks like

A number that looks good but doesn't mean the product is working:

| Looks good | But really | How we catch it |
|---|---|---|
| High activation | Friends saving answers to be nice to you, in the first week only | Watch week 2–5 behaviour, and ask "would you keep using it if I stopped asking?" |
| Many answers saved | Re-records, silent clips or test clips counted as answers | Count only **kept** answers longer than 3 seconds, once per clip |
| Strong Day 7 | Driven by you reminding testers by WhatsApp | Note every manual reminder. Compare with and without. |
| Lots of app opens | Opening from the nudge, then leaving without asking | Measure answers saved, not opens |
| Many shared links | One link forwarded around a family group, or opened only by the parent | Count unique share links opened by someone other than the sender |
| Great retention numbers | Our own family, or tester-menu time travel, inside the data | The exclusions above, checked every week |
| "Everyone loves it" in feedback | Polite feedback from friends | Ask for one thing they'd change, and one moment they didn't use it |
| Strong numbers overall | 5 families is too few to trust a percentage | Report counts ("3 of 5 families"), not just percentages |

## When we read the results

- **Week 2 of testing:** activation and time to first answer.
- **Week 3:** Day 7 retention.
- **Week 6:** Day 30 retention, and a go/no-go note for the go-to-market launch.
