# Session template

Copy this into the chat at the start of each build session, and fill in the blanks.

## Keep token use low, and ship fast

**Rules for every session:**
- **Start a fresh session for each task.** Don't continue a long chat: `CLAUDE.md`, `decisions.md` and `build-plan.md` carry the memory.
- **Read only today's files:** the slice's flow section, its stories, and only the prototype screens being built today. Not every doc.
- **Short answers:** brief plans and brief end notes. Explanations in a line or two, unless asked.
- **No subagents or parallel sessions** unless the user asks.
- **The user tests on their phone and reports in one batched message** (text or a screenshot). Claude doesn't loop on screenshots.
- **Ship every working change:** Vercel deploys on push. (APK and `eas update` only in the bonus slice.)
- **Test in Android Chrome while building.** Check iPhone Safari once, before marking the slice done.
- **Pick the model before starting:** see section 7 of `progress.md`.
- **Never skip** the 🔒 reviews or the recording tests.

---

## Start

> We're working on **Slice [N] · [journey name]** from `docs/05-build/build-plan.md`.
> Today's goal: [one sentence, e.g. "the recording risk check and the Record screen on both platforms"].

**Claude, before planning:**
1. Read `CLAUDE.md`, the slice in `build-plan.md`, and the last entry in `docs/04-engineering/decisions.md`.
2. Read the slice's flow section in `user-flows.md`, its stories in `stories.md`, and its prototype files.
3. Check the security-checklist items this slice touches.
4. Enter **Plan Mode**, and propose a plan for today only. Mark every 🔒 step (auth, secrets, RLS, storage, share links, personal data).
5. Tell me anything in the flow, prototype or stories that's unclear or contradicts. Ask, don't guess. Nothing outside `scope.md`.

## During

- Build only what today's plan says, inside the current slice.
- After each screen: compare it side by side with its prototype (fonts, colours, spacing, copy).
- Explain each key decision in a sentence or two.
- Stop and show me any 🔒 change before it's merged.

## Check before finishing

- [ ] Works on the live site in **Android Chrome** and **iPhone Safari**
- [ ] The slice's acceptance criteria covered today pass
- [ ] Tests pass (Jest, plus RLS tests if a table or policy changed)
- [ ] No secrets in the code or the app bundle. No new dependency without a reason in `decisions.md`.
- [ ] Every button leads somewhere, including the back button

## End

**Claude:**
1. Append to `docs/04-engineering/decisions.md`:
   ```
   ## [date]: Slice [N], [short title]
   **Built** …
   **Decided** …
   **Assumed (to confirm)** …
   ```
2. Update the slice's status in `build-plan.md` (Not started / In progress / Done) and note what's left.
3. Commit with a clear message, and tell me what to test on my phone.
4. Say what the next session should start with.
