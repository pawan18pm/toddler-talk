Create static, screen-by-screen designs for **toddler talk** on a new design canvas. This is not a clickable prototype and not an index.html. I want to scroll through the screens and see each flow from start to end.

**Use these as the only sources:**

1. **Product brief:** `docs/PROJECT_BRIEF.md`. It describes a mobile app that gives a parent an interesting question to ask their young child and records the answer as audio, so it's never lost.
2. **User journeys:** `docs/user-flows.md`, along with its boards on the Key Journeys canvas (https://claude.ai/artifact/DiF433Uk1Fg2YabLW7gvFt). It defines six flows. Read it first, including its Decisions table, and design every flow in it. Don't skip any and don't add new ones.
3. **Design system:** the **Version 2 · Unbounded + Figtree** rows on the Shape Pals canvas (https://claude.ai/artifact/Aq79qYy2axp1WVE2NvN1eS).
   - Use only its components, colours, fonts and spacing: Sunshine, Tangerine, Ocean, Leaf, Bubblegum, White and Ink; Unbounded for headings, questions and answers; Figtree for everything else; borderless flat cards and pill buttons.
   - Use its four pals (Bloop, Tri, Squish and Arch) as the characters.
   - Use its three existing screens (Today, Recording, Little Book) as the starting point, and don't invent new styles.
   - Ignore the Version 1 rows.

**Layout:**

- One labelled row per flow, in the same order and with the same names as `user-flows.md`:
  1. First run
  2. The daily loop
  3. Several children
  4. Anniversary re-ask
  5. Relive and share
  6. Subscription
- Within each row, one artboard per step, left to right, numbered in order (for example "1.3 · Pick your nudge").
- Mobile size: 390×844.
- For system steps (a push notification, a system permission prompt), show it over the screen it appears on. Don't draw a fake phone status bar.

**For every flow:**

- Cover each step of the journey, from the first screen to the final outcome, including its "Other path" (pink) steps.
- Add the missing states that apply, as their own artboards at the end of the row:
  - **No mic access:** Mic is off, with a link to Settings.
  - **Child says nothing:** a silent or very short recording on Listen back, offering redo or swap.
  - **Re-record:** Listen back after tapping redo.
  - **Error:** recording interrupted, no internet ("saved on this phone"), payment failed.
  - **Empty:** an empty Little Book, a brand-new child, no family invited yet.
- Use realistic placeholder data:
  - two daughters, Maya (3) and Ivy (1), with Maya's pal Tri and Ivy's pal Bloop;
  - a parent named Sam;
  - nudge times such as 6:30pm;
  - real toddler-style questions and answers;
  - prices left as [YEARLY PRICE] and [WEEKLY PRICE].
  - No "Lorem ipsum".
- Keep the copy short and warm. Never guilt-trip: no streaks, no red badges.

**At the end:**

1. List each flow with its screen count.
2. Flag any step in the journeys that the brief doesn't cover or that isn't clear.
3. Check these four open questions against the screens and suggest an answer for each:
   - Is the child switched by an avatar or a name chip?
   - Does the question card have a read-aloud button?
   - Does Share apply to the whole Little Book or to one memory?
   - Is there one question a day with Swap, or several to swipe through?
