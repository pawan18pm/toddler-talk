# toddler talk: user stories

Status: draft for review, 6 Dec 2026. One section per flow in `flows/user-flows.md`. Screen numbers match the prototype in `prototypes/screens-by-flow/`. Each story has acceptance criteria (AC), which the build plan uses as "done".

Roles: **parent** (records, shares, invites, manages), **family member** (listens and reacts only), **tester** (uses the hidden tester menu).

---

## Flow 1 · First run

**1.1 Get to a first answer fast.** As a new parent, I want to save my child's first answer before making an account, so I see the magic before I commit. *(1.1–1.10)*
- AC1: From Open the app to First answer saved takes no account and no payment screen.
- AC2: Meet the pals shows the four pals and their kinds of question.
- AC3: The answer is stored on the device, and survives closing and reopening the app or page.

**1.2 Add my children.** As a parent, I want to add each child with a name, birthday and pal, so her questions fit her age. *(1.3)*
- AC1: Name and birthday are required. The birthday sets the age band (1–2, 2–3, 3–4, 4–5) and is shown, e.g. "Age 3 · questions for 3–4s".
- AC2: A pal already taken by another child can't be picked.
- AC3: "+ Add another child" opens the same form again, then returns to the list.

**1.3 Pick a nudge.** As a parent, I want one daily reminder at a time that suits us. *(1.4, 1.5)*
- AC1: I can set a time (default 6:30pm) and good moments (dinner, bath, car, bedtime).
- AC2: "Skip for now" sets no nudge, and setup carries on.
- AC3: Refusing alerts doesn't block setup. Settings later shows "Nudges are off" with how to turn them on.

**1.4 Try one now, or not.** As a parent, I want to try the first question straight away, or save it for tonight. *(1.6, 1.14)*
- AC1: "Not right now" keeps the question for tonight's nudge, and setup carries on to Back it up.

**1.5 Handle the mic.** As a parent, I want clear help if the mic is blocked. *(1.7, 1.16)*
- AC1: Refusing the mic shows Mic is off, with steps for that phone or browser.
- AC2: When I come back with the mic allowed, recording starts. Browsing questions and the Book still works without the mic.

**1.6 Keep or redo.** As a parent, I want to hear the answer back and keep it or redo it. *(1.8, 1.9)*
- AC1: Listen back plays the clip and shows the words, which I can edit.
- AC2: Redo returns to recording. Only the kept take is saved.

**1.7 Back it up.** As a parent, I want to save to an account so the answer is never lost. *(1.10, 1.11, 1.17)*
- AC1: Sign-in with Google (first) or a 6-digit email code. No Apple button.
- AC2: After sign-in, the on-device answer uploads, and appears on another device signed in to the same account.
- AC3: Offline at sign-up shows "You're offline", keeps the answer, and Try again retries. "Do it later" goes to Today.

**1.8 See the plans.** As a parent, I want to choose a plan after backing up. *(1.12, 1.13, 1.15)*
- AC1: Yearly (7 days free) or weekly (no trial). Prices show as placeholders. No money is taken.
- AC2: Starting either plan lands on Today with the next question. Weekly shows "Your weekly plan has started."
- AC3: Closing the app on Plans reopens on Plans, with "Play Maya's first answer" working. The answer is never deleted.

## Flow 2 · The daily loop

**2.1 Get one nudge.** As a parent, I want one gentle nudge a day with tonight's question. *(2.1, 2.8)*
- AC1: At the set time, one notification arrives (Android and Home-Screen web app), naming the child and question.
- AC2: "Not today" skips with no streak, no red badge, and the week strip shows an empty dot.
- AC3: Opening the app without the nudge shows the same question on Today.

**2.2 See today's question.** As a parent, I want a question for my child's age with a follow-up tip. *(2.2, 2.3)*
- AC1: Today shows the child, the host pal and category, age, question, and a "Then try" tip, plus the Settings gear, read-aloud and Swap.
- AC2: Read-aloud speaks the question.
- AC3: Swap shows another question from the same age band, rotating pals, with Undo.
- AC4: The question uses the child's name, not "she/her".

**2.3 Record the chat.** As a parent, I want to record both of us in one clip. *(2.4)*
- AC1: One tap to start and to stop. A timer shows. A warning at 1:45, and it stops at 2:00.
- AC2: Cancel discards nothing already kept.

**2.4 Listen back and keep.** As a parent, I want to check the answer before it's saved. *(2.5, 2.6, 2.7)*
- AC1: Keep, redo, tag one or several children, and fix the words.
- AC2: Words appear automatically within about a minute (or show "words coming" until then).
- AC3: Saved shows the Book entry. See you tomorrow shows the week strip with no streak.

**2.5 Recover from problems.** As a parent, I never want to lose what she said. *(2.9–2.12)*
- AC1: A very short or silent clip offers Ask again, Swap, or Keep anyway.
- AC2: Re-record shows both takes. Only the kept take is saved.
- AC3: A call, app close or tab close mid-recording keeps the audio so far and offers it on Listen back.
- AC4: Offline save shows "Saved on this phone" and uploads by itself when back online.

## Flow 3 · Several children

**3.1 One nudge for all.** As a parent of several children, I want one nudge, not one per child. *(3.1)*
- AC1: The nudge says how many questions are waiting.

**3.2 Ask each child.** As a parent, I want each child's own question and Book. *(3.2–3.6, 3.9)*
- AC1: Today opens on the child who has waited longest.
- AC2: Tapping the avatar opens the switch sheet, showing each child as answered, skipped or waiting. *(3.4, 3.4b)*
- AC3: A child aged 1–2 gets pick-one questions with two choice buttons.
- AC4: Each saved answer goes only to the tagged child's Book.

**3.3 Both answer together.** As a parent, I want one clip to count for both children. *(3.7)*
- AC1: Tagging both shows the clip in both Books, stored once.

**3.4 Add a child later.** As a parent, I want to add a child and go straight to her first question. *(3.8, 3.9)*
- AC1: After adding, her empty Book invites the first question.

**3.5 Birthdays move bands.** As a parent, I want questions to grow with my child.
- AC1: On her birthday, the next question comes from the new age band, with no action needed.

## Flow 4 · Anniversary re-ask

**4.1 Re-ask a year on.** As a parent, I want the same question again a year later. *(4.1, 4.2, 4.7)*
- AC1: On the anniversary of a ★ re-ask answer, the nudge says "A year ago today" and replaces that day's question. Still one nudge.
- AC2: "Not tonight" snoozes it to tomorrow. It never expires.
- AC3: Last year's clip stays locked until this year's answer is kept.
- AC4: If last year's answer was for two children, each gets her own re-ask on the same day.

**4.2 Then and now.** As a parent, I want to hear both answers side by side. *(4.3–4.6)*
- AC1: After keeping, Then and now plays both clips, with ages.
- AC2: Saved as a pair shows one Book page with both clips, marked "one year on". Share works from it.
- AC3: If she doesn't answer, last year's clip stays alone, and the question returns next year.
- AC4 (tester): with the date fast-forwarded a year, all of the above can be tested.

## Flow 5 · Relive and share

**5.1 Browse the Book.** As a parent, I want to find and replay any memory. *(5.1, 5.2, 5.9, 5.10)*
- AC1: The Book shows the week strip and memory cards, filtered by All, Favourites, Then & now.
- AC2: A memory shows the words, question, date, age and pal, and plays. I can favourite it and edit its words (T.1).
- AC3: An empty Book invites the first question and links to Today.
- AC4: Offline, the last 30 days play from the phone. Older clips show their words and "plays when you're back online".

**5.2 Share one memory privately.** As a parent, I want to send one memory to family without posting it publicly. *(5.3–5.5)*
- AC1: Share offers the family circle or a private link.
- AC2: Invite family asks for name and relationship and sends via the phone's share sheet (WhatsApp, text, email) or copy link.
- AC3: "Shared" shows the person as Invited until they listen. Offline shares go out when back online.
- AC4: "Switch this link off" stops the link at once.

**5.3 Grandma listens with no app.** As a family member, I want to open a link and hear the memory. *(5.6, 5.7, 5.11)*
- AC1: The link opens a web page with the pal card, words and play button. No app, no account.
- AC2: A heart shows on the parent's memory.
- AC3: A switched-off link shows a kind "no longer shared" page, never an error.
- AC4: The page can't share, forward or download the clip.

**5.4 Join the family.** As a family member, I want every new shared memory. *(5.8)*
- AC1: Joining (Google or email) gives listen and react only. Free, covered by the parent's plan.

## Flow 6 · Subscription (simulated)

**6.1 Trial reminder.** As a parent, I want a reminder before the free week ends. *(6.1, 6.2)*
- AC1: On day 5, one notification, and Your plan shows answers saved so far, with keep yearly, switch to weekly, or cancel.

**6.2 Stay, switch or cancel.** *(6.3, 6.4)*
- AC1: Keep shows "You're all set". Switch takes effect at the end of the period.
- AC2: Cancel pauses new questions at the end of the period. Nothing is deleted.

**6.3 Still mine after the plan ends.** As a parent, I want my child's voice to stay mine. *(6.4, 6.5)*
- AC1: After the plan ends: playback, the Book, Download everything, existing links and new share links all keep working. Only new questions and new re-ask recordings pause.
- AC2: Download everything produces a zip of every clip with its words.

**6.4 Payment problem.** *(6.9)*
- AC1: A simulated failed payment shows a 7-day grace period, and nothing pauses.

**6.5 Come back.** *(6.6–6.8)*
- AC1: 30 days after ending, on a milestone (e.g. a birthday next week), one win-back nudge.
- AC2: Pick up again offers the same plans with no second free week. Every clip is intact, and questions start that night.
- AC3 (tester): plan status and the date can be set from the tester menu.

## Flow 7 · Questions and settings

**7.1 Browse and star questions.** *(Q.1–Q.3)*
- AC1: Questions for the selected child's age band, filtered by pal.
- AC2: Starring keeps a question. "Ask today" makes it today's question.
- AC3: No starred questions shows an empty state that links to Browse.

**7.2 Change the nudge.** *(S.1, S.2)*
- AC1: Changing the time reschedules the one daily nudge.

**7.3 Manage children.** *(S.3, S.4, S.4b)*
- AC1: Edit name, birthday (updates the band) and pal (changes her colour and avatar only).
- AC2: Remove asks for a second confirmation. Her answers stay in the family's data and in Download everything.

**7.4 Manage family members.** *(S.5, S.6)*
- AC1: Parents are listed separately from family who listen.
- AC2: Removing a family member switches off every link they received.

**7.5 Delete the account.** *(S.7, S.8)*
- AC1: Download everything is offered first.
- AC2: Deletion happens after 30 days. Signing in before then cancels it. After that, recordings, words and links are gone for good.

**7.6 Edit words.** *(T.1)*
- AC1: Only the words change. The audio is never edited. Tags can be changed.

## Flow 8 · Sign in and join

**8.1 Return on a new phone.** *(1.1, A.1, A.2)*
- AC1: "I already have an account" → Google or email link → Today with the family's Books, skipping Plans if the family has a plan.

**8.2 Partner joins.** *(A.1–A.3)*
- AC1: A partner invited by email signs in with that email and joins as a parent, covered by the family plan.
- AC2: Both parents see the same children, Books and switch sheet.

**8.3 Back-up reminder.** *(2.2b)*
- AC1: If the first answer is only on the phone, Today shows a back-up card from the next day, until backed up. No deletion warning.

## Across every flow

- **X1 No guilt:** no streaks, no red badges, no "you missed" copy anywhere.
- **X2 Never held hostage:** no feature removes or locks existing answers.
- **X3 Private by default:** audio is never public. Links are unguessable and revocable.
- **X4 Every button goes somewhere,** including the browser and Android back buttons.
- **X5 Design:** Version 2 only. Unbounded for headings, questions and answers; Figtree for everything else. Prices stay placeholders.
- **X6 Feedback:** testers can send feedback from inside the app.
