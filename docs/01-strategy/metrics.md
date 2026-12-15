# toddler talk: metrics for the test release

Status: **approved 6 Dec 2026; reorganised 15 Dec 2026** into north star → activation → engagement → retention, with backup moved out of activation (see "Changes on 15 Dec" at the end). Linked to `outcomes.md`. Everything is measured from our own `events` table and database (no third-party analytics), weekly, by hand at first.

## North star

**Answers kept per active family, per week.** Each kept answer is a memory saved in the child's own voice, which is the value toddler talk exists to deliver (as nights booked is for Airbnb, or hours watched for Netflix). It is a direction to grow, not a single target. Opens and nudges sent can grow without any value delivered, so they are not the north star. Count only **kept** answers longer than 3 seconds, once per clip.

## Who counts

- **A family** is the unit, not a person: one plan, one nudge, shared Little Books.
- **Excluded from every number:** our own family, any family with `is_tester_family`, and any event made while the tester menu had moved the date.
- With 10–20 users (about 5–10 families), one family is 10–20% of every number. Read the numbers alongside what testers say, never alone.

## Activation

A family is **activated** when, within **7 days of first opening the app**, it has saved answers on **2 different days** (the first answer is the magic moment, O1; the second day is the first sign of a habit, O2). Backing up is a business step, not value to the parent, so it is a supporting measure, not part of activation.

| Measure | Target |
|---|---|
| **Aha moment:** first open → first answer saved, same session | **≥ 80%** of families |
| Time from first open to first answer saved | Median ≤ 2 minutes (the flow promises "about a minute") |
| First answer → account created (backed up) | ≥ 70% |
| **Activation rate** (answers on 2 different days within 7 days) | **≥ 60%** |

## Engagement

| Measure | Tells us | Target |
|---|---|---|
| **Weekly active families:** families that keep at least one answer in a week | Asking is becoming a light habit (weekly, not daily: the product has no streaks, so daily active users would reward the pressure it rejects) | Read from the first test week |
| Answers kept per active family, per week (the north star) | How much value each family gets | Watch the trend |
| Nudge → answer saved the same day | The nudge time fits family life | Baseline from the first test week |
| Little Book replays per active family | Keeping the answers matters to parents | Baseline from the first test week |

## Retention

Measured per **activated** family, counted from the day of its first saved answer (day 0).

| Measure | Definition | Target |
|---|---|---|
| **Day 7 retention** | Saved at least one answer on day 7–13 (week 2) | **≥ 50%** |
| **Day 30 retention** | Saved at least one answer on day 28–34 (week 5) | **≥ 30%** |
**Why a week-wide window and not one exact day:** the product promises "skipping is always fine". A family that asks four times a week is healthy even if it skipped day 7 itself.

## Guardrails (must not get worse)

| Guardrail | Target |
|---|---|
| Lost or stuck uploads | **Zero** |
| Families switching the daily nudge off | Low; a rising rate means the nudge annoys parents |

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

## Changes on 15 Dec 2026

- Added a **north star**: answers kept per active family, per week. It is named as a direction, with no fixed number. The old "≥ 3 a week" retention row is folded into it.
- **Engagement** is measured as **weekly active families**, not daily active users, because the product deliberately doesn't push daily use.
- **Activation** is now "answers on 2 different days within 7 days". Backing up moved out of it and stays as a supporting measure (≥ 70%), because activation should measure value to the parent.
- Added an **engagement** section (north star, nudge → answer, Little Book replays) and **guardrails** (zero lost recordings, low nudge opt-out).
- Day 7 and Day 30 retention targets are unchanged. The case study (page 4) shows the metric names and definitions; the targets stay in this document.
