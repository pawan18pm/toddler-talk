# toddler talk: review before roadmap and build plan

Status: **reviewed 6 Dec 2026.** Every recommendation below was accepted, with one change to A5: **all six flows are in the first test release**, built for real. Flows 4 and 6 depend on time passing, so a hidden tester menu fast-forwards time (and plan status) for testing. It doesn't replace them. Payments in Flow 6 stay simulated (A3).

How to review: for each item, tick **Agree** or write your answer next to it. Every item has a recommendation, so "agree to all" is a valid answer.

---

## Part A: Decisions that block the architecture and build plan

These change the data model or what gets built, so they come first.

### A1. What is a "pal"? (most important)
- **Conflict:** Decision 6 says each child picks her own pal. But the question bank, 2.7 and 3.2 use the pal as the question's category, so Bloop (feelings) asks Maya even though Tri is her pal. S.4 says a new pal "changes who asks her questions", which can't be true in both models.
- **Recommendation:** two separate things.
  - **Child's pal** = her avatar and colour (on the avatar chip, week dots and Book cover). Two children can't share one.
  - **Question host** = the category pal (Bloop feelings, Tri imagination, Squish silly, Arch big ideas). All four ask every child.
  - Change the S.4 copy to: "A new pal changes her colour and avatar. Her Book stays the same."
- [ ] Agree  [ ] Other: ______

### A2. Scope and user stories don't exist as files
- **Gap:** you listed customer understanding, outcomes, scope and stories as done, but they aren't in this folder. The build plan needs scope (what's in and out) and stories (acceptance criteria).
- **Recommendation:** I draft `scope.md` (in/out for the friends-and-family test), `stories.md` (grouped by flow, with acceptance criteria) and a short `outcomes.md`, all taken from the flows and decisions. You review them. If they already exist elsewhere (Notion, Google Docs), point me to them instead.
- [ ] Draft them  [ ] They're at: ______

### A3. What's being built first
- **From the existing build plan:** a website on Vercel (iPhone users add it to the Home Screen) plus an Android APK, for about 5–10 friend families. No app stores and no real payments.
- **Recommendation:** keep this as the target. Step 2 will confirm the stack.
- [ ] Agree  [ ] Change: ______

### A4. Sign-in options for the test
- **Conflict:** the screens show Apple, Google and email (1.11, 5.8, A.1), but Apple sign-in on the web needs the $99 Apple account.
- **Recommendation:** email (magic link) and Google only, for the test. Hide the Apple button and "Restore purchase" (1.12) in the build, and keep them in the prototypes for later.
- [ ] Agree  [ ] Other: ______

### A5. Which flows and edge cases are in the first test release?
- **Recommendation:**

| In | Out for now (later, or reached through a hidden tester menu) |
|---|---|
| Flow 1 First run, Flow 2 Daily loop, Flow 3 Several children, Flow 5 Relive and share | Flow 4 Anniversary and Flow 6 Subscription: need time to pass, so they're driven by a tester menu |
| Questions tab, Settings, sign-in, Edit words | Real payments, prices, App Store and Play release |
| Favourite a memory (needs a heart on 5.2) | A list of every shared link (switch off from the memory instead) |
| Remove a child (confirm twice, Book kept) | Partner managing the plan (payments are simulated) |
| Delete account with 30-day grace | Family reaction alerts (decision 12) |

- [ ] Agree  [ ] Change: ______

---

## Part B: Flow and screen contradictions to settle

These are small, but each one needs one answer so the flow doc, prototype and code agree.

| # | Conflict | Recommendation | Your call |
|---|---|---|---|
| B1 | Quits before making an account. The flow says the next open goes to Back it up. Decision 21 and 2.2b say Today, with a back-up card the next day. | Use decision 21 (gentler). Fix the flow doc. | |
| B2 | "I already have an account": the flow says it's on Meet the pals, but the prototype has it on 1.1. | Keep it on 1.1, as the prototype has it. Fix the flow doc. | |
| B3 | Who is "you"? 1.15 says Sam. S.5 says "Alex (you)" with Sam as partner. A.3 says Alex invited you. | Sam = the main parent. Alex = the partner who joins. Fix S.5 and A.3. | |
| B4 | Weekly plan (no trial) has no screen. | Reuse 1.13 with "Your weekly plan has started." No new screen. | |
| B5 | Refusing alerts (1.5) has no defined result. | Carry on as normal. Today still shows the question when opened. Settings shows "Nudges are off" with how to turn them on. | |
| B6 | "Skip for now" on Pick your nudge (1.4) isn't in the flow. | No nudge is set. The question waits on Today. Set it later in Settings. | |
| B7 | The switch sheet (3.4) shows done and waiting, but not "skipped". | Add the skipped state. | |
| B8 | 2.2 has read-aloud but no Settings gear. 2.2b has the gear but no read-aloud. | Both get both. | |
| B9 | Questions tab, Settings, sign-in and Edit words screens aren't in any flow. | Add "Flow 7 · Questions and settings" and "Sign-in" to `user-flows.md`. | |
| B10 | The flow docs say "Big sis / Little sis", but the screens say Maya / Ivy. | Use Maya / Ivy everywhere in the docs. | |

---

## Part C: The four open design questions

The screens already answer these. Confirm them, and I'll write them into the Decisions table.

| Question | What the screens do | Your call |
|---|---|---|
| Switch child by avatar or name chip? | Avatar, top right | |
| Read-aloud button on the question card? | Yes | |
| Share the whole Book or one memory? | One memory | |
| One question a day with Swap, or swipe through several? | One a day, with Swap | |

---

## Part D: Can wait until after the build plan

| Item | Recommendation |
|---|---|
| Prices and trial length | Keep [YEARLY PRICE] and [WEEKLY PRICE]. Not needed for a simulated test. |
| Sharing *new* links after a plan ends | Allow it, in the spirit of "never held hostage". |
| Question bank pronouns | The app fills in the child's name instead of "she/her". |
| Q33 (sister) | Show only to families with more than one child. |
| Q47 (worries) | Keep it, with the softer follow-up tip. |
| Swap order | Rotate the pals through the week. |
| Questions needed | 60 is enough for testers. About 400 for a real launch. |

---

## What happens after your review

1. `git init`, then move the files into the new structure (as approved).
2. Update `user-flows.md` with the Part B and C answers (new decisions 22 onward), and add Flow 7 and Sign-in.
3. Fix the prototype screens that change (2.2, 3.4, S.4, S.5, A.3), in Version 2 only.
4. Draft `scope.md`, `stories.md` and `outcomes.md` for your review (if A2 = draft).
5. Step 2: architecture questions, then `architecture.md`, `data-model.md` and `security-checklist.md`.
6. Step 4: the roadmap and slice-based build plan.
