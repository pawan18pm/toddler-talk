# toddler talk — core user flows

Six journeys the product must nail, plus two supporting flows. Version 3, 6 Dec 2026: review decisions 22–40 applied (see Decisions), Big sis / Little sis renamed Maya / Ivy to match the screens, and flows 7 and 8 added for screens that had no flow.

| # | Journey | In one line |
|---|---|---|
| 1 | First run | From install to the first saved answer in about a minute. Account and paywall come after that moment, not before. |
| 2 | The daily loop | The everyday habit: one nudge, one question, one clip. Skipping is always fine. |
| 3 | Several children | One parent, one Little Book per child, questions for each child's age. One nudge covers everyone. |
| 4 | Anniversary re-ask | The payoff for keeping going: the same question a year later, then and now side by side. |
| 5 | Relive and share | Find a memory, hear her voice again, and get it to grandparents in a couple of taps. |
| 6 | Subscription | Trial reminder, staying or cancelling, and coming back. A child's voice is never held hostage. |
| 7 | Questions and settings | Browse and star questions, and manage children, family, nudge, plan and account. |
| 8 | Sign in and join | A returning parent, a partner joining, or the back-up nudge for an answer still only on the phone. |

### How to read the diagrams

Every diagram uses the same five kinds of box, coloured to match the Shape Pals palette:

| Box | Colour | Means |
|---|---|---|
| Screen | White | A screen the parent sees and acts on |
| System or notification | Ocean blue | Something the app or phone does: a push, a reminder, a system prompt |
| Decision | Tangerine diamond | A choice the parent makes, or a check the app makes |
| Saved or outcome | Leaf green | The result the journey exists for |
| Other path | Bubblegum pink | Skipping, saying no, or something going wrong |

Arrow labels say what the parent does. Each diagram stays at 12 boxes or fewer.

---

## 1. First run

**Goal:** from install to her first saved answer in about a minute. The account and the paywall both come *after* the magic moment, not before.

### 1a. Main flow: to the first saved answer

```mermaid
flowchart TD
    Open("Open the app: one question a day, her voice kept for good") -->|"tap Get started"| Pals("Meet the pals: four pals, four kinds of question")
    Pals -->|"tap Next"| Child("Add your child: name, birthday, pick her pal")
    Child -->|"add another, or tap Done"| Nudge("Pick your nudge: a time, plus good moments like bath or dinner")
    Nudge -->|"allow alerts"| First("First question: let's try one now")
    First -->|"tap Not now"| NotNow("Not right now: the question waits for tonight's nudge")
    First -->|"tap Record"| Mic{"Mic allowed?"}
    Mic -->|"no"| MicOff("Mic is off: how to turn it on")
    MicOff -->|"returns with mic on"| Record
    Mic -->|"yes"| Record("Record the chat: ask, follow up, tap Stop. Both voices in one clip.")
    Record --> Keep{"Keep it?"}
    Keep -->|"redo"| Record
    Keep -->|"keep"| Saved("First answer saved: her Little Book begins")
    Saved --> Safe[["Keep it safe sub-flow"]]
    NotNow -->|"setup carries on"| Safe

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Open,Pals,Child,Nudge,First,Record,Safe screen
    class Mic,Keep decision
    class Saved saved
    class NotNow,MicOff other
```

### 1b. Sub-flow: keep it safe (account, then paywall)

```mermaid
flowchart TD
    Account("Back it up: create an account with Google or an email code") -->|"no connection"| Offline("You're offline: the answer stays on this phone. Retry.")
    Offline -->|"tap Retry"| Account
    Account -->|"account made"| Paywall("Plans: 7 days free, then [YEARLY PRICE] a year, or [WEEKLY PRICE] a week")
    Paywall --> Plan{"Picks a plan?"}
    Plan -->|"yearly"| Trial("Free week starts: reminder on day 5")
    Plan -->|"weekly"| Paid("Weekly plan starts, no trial")
    Plan -->|"closes the app"| Leaves("Leaves without paying: app reopens on the plans. The first answer stays in their account.")
    Trial --> Today("Today: tonight's question is ready")
    Paid --> Today

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Account,Paywall,Today screen
    class Plan decision
    class Trial,Paid system
    class Offline,Leaves other
```

Returning parents, and a partner joining an existing family, tap **I already have an account** on Open the app (see flow 8). They sign in, skip the paywall if the family already has a plan, and land on Today with the family's Little Books.

### Edge cases

| Situation | What happens |
|---|---|
| Not the right moment for the first question | "Not now" keeps the question for tonight's nudge. Setup still finishes. |
| Mic refused | A short screen explains how to turn it on. Nothing else is blocked. |
| Quits before making an account, or taps "Do it later" | The first answer is kept on the phone. The app opens on Today, with a gentle back-up card from the next day (2.2b). No deletion warning. |
| Refuses alerts | Setup carries on. Today still shows the question whenever the app opens. Settings shows "Nudges are off" with how to turn them on. |
| Taps "Skip for now" on Pick your nudge | No nudge is set. The question waits on Today. The nudge can be set later in Settings. |
| Picks weekly | Same screen as "Free week starts", with the copy "Your weekly plan has started." No trial. |
| No connection at sign-up | The answer stays on the phone. Retry when back online. |
| Leaves at the paywall | The app reopens on the plans. The first answer stays in their account, never deleted. |

### Screens

Open the app · Meet the pals · Add your child · Pick your nudge · First question · Not right now · Mic is off · Record the chat · First answer saved · Back it up · You're offline · Plans · Leaves without paying · Today

### What the user must feel

**"That was magic, and I've got it."** They hear their own child's answer saved before anyone asks for an account or money.

---

## 2. The daily loop

**Goal:** the everyday habit. Two minutes, one question, one clip. Skipping is always fine.

```mermaid
flowchart TD
    Nudge("The nudge at 6:30pm: a good one for dinner tonight") -->|"tap Not today"| NotToday("Not today: skipped with no guilt, no broken streak")
    Nudge -->|"open it"| Today("Today's question: Tri asks 'What colour is a happy day?' with a follow-up tip")
    Today --> Fits{"Fits today?"}
    Fits -->|"no, swap"| Swap("Swap question: one tap for another in her age band")
    Swap --> Today
    Fits -->|"yes"| Record("Record the chat: ask, follow up, tap Stop. Up to 2 minutes.")
    Record -->|"call or app closes"| Kept("Recording interrupted: what you got is kept")
    Kept -->|"review it"| Listen
    Record --> Listen("Listen back: keep it or redo, tag one or both girls, fix the words")
    Listen -->|"redo"| Record
    Listen -->|"keep"| Saved("Saved to her Little Book: question, date, pal and clip")
    Saved --> Tomorrow("See you tomorrow: a calm done screen and this week's shapes")
    NotToday --> Tomorrow

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Today,Record,Listen,Tomorrow screen
    class Nudge system
    class Fits decision
    class Saved saved
    class NotToday,Swap,Kept other
```

### Edge cases

| Situation | What happens |
|---|---|
| Skips the day | No streak to break and no red badge. The week strip just shows an empty dot. |
| Question doesn't suit today | Swap for another in the same age band. |
| Mic turned off since setup | The "Mic is off" screen from First run, then straight back to recording. |
| Phone rings, app closes, or recording fails | Audio up to that point is kept and offered on Listen back |
| Runs long | A gentle warning at 1:45, and it stops at 2:00 |
| No internet | Saved on the phone, synced later. The parent sees "saved" either way. |
| Both girls answer | Tag both on Listen back. The clip appears in both Little Books. |
| Opens the app without the nudge | Today shows the same question. The nudge is a reminder, not a gate. |

### Screens

The nudge · Not today · Today's question · Swap question · Record the chat · Recording interrupted · Listen back · Saved · See you tomorrow

### What the user must feel

**"Got it. That one's safe."** And on the days they skip: **"No problem, tomorrow's fine."**

---

## 3. Several children

**Goal:** one parent, one Little Book per child, each child with questions for her own age. One nudge covers everyone.

```mermaid
flowchart TD
    Nudge("One nudge: 2 questions waiting, Maya and Ivy") -->|"open it"| TodayA("Today, for Maya: opens on the child who has waited longest")
    TodayA -->|"record and save"| SavedA("Saved to Maya's Little Book")
    SavedA -->|"tap the name chip"| Switch("Switch child: sheet shows each child as done, skipped or waiting")
    TodayA -->|"tap the name chip"| Switch
    Switch --> Added{"Already added?"}
    Added -->|"no, add"| Add("Add a child: name, birthday, pal, then straight to her first question")
    Add --> TodayB
    Added -->|"yes"| TodayB("Ivy's question: her own age band, e.g. pick-one for 1–2s")
    TodayB -->|"record and save"| SavedB("Saved to Ivy's Little Book")
    TodayA -->|"both answer together"| Both("One clip tagged to both girls: shows in both Books")

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class TodayA,Switch,TodayB screen
    class Nudge system
    class Added decision
    class SavedA,SavedB,Both saved
    class Add other
```

### Edge cases

| Situation | What happens |
|---|---|
| Only one child answered today | The other shows as "waiting" on the switch sheet. No extra alert. |
| A child was skipped today | She shows as "skipped" on the switch sheet. Her question can still be asked. |
| A child too young for open questions | Her age band uses pick-one questions ("Is teddy sleepy or hungry?") |
| Child has a birthday | Her questions move up an age band automatically |
| Second parent records for the other child | Both parents see the same switch sheet, so nothing is asked twice |
| Removing a child | Her Little Book is kept and can be exported. Asked to confirm twice. |

### Screens

One nudge · Today (per child) · Switch child sheet · Add a child · Saved

### What the user must feel

**"Each of my girls gets her own book, and it's no extra work."**

---

## 4. Anniversary re-ask

**Goal:** the payoff for keeping going. The same question a year later, then and now side by side.

```mermaid
flowchart TD
    Ago("A year ago today: Maya answered this. Ask it again tonight?") -->|"tap Not tonight"| Snooze("Snooze it: moves to tomorrow's nudge. A re-ask never expires.")
    Snooze -->|"next day"| Ago
    Ago -->|"open it"| Same("Same question: asked fresh. Last year's clip stays locked so you don't steer her.")
    Same -->|"tap Record"| Record("Record this year: ask, follow up, tap Stop")
    Record -->|"keep"| Pair("Then and now: last year's clip unlocks. Play age 2 and age 3 side by side.")
    Pair --> Saved("Saved as a pair: one page holds both clips, marked one year on")
    Saved --> Every("Every year after: the question returns, building a set of her voice")
    Pair -->|"tap Share"| Share[["Share sub-flow, journey 5"]]

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Same,Record,Pair,Share screen
    class Ago,Every system
    class Saved saved
    class Snooze other
```

### Edge cases

| Situation | What happens |
|---|---|
| Not tonight | Snoozed to tomorrow's nudge. It never expires. |
| A re-ask and a daily question on the same day | The re-ask replaces that day's question, so there's still only one nudge |
| Last year's answer was for both girls | Each girl gets her own re-ask, on the same day |
| She doesn't answer this year | Keep last year's clip alone. The question comes back next year. |
| Plan has ended | The re-ask still plays last year's clip (journey 6: never held hostage). Recording a new one needs a plan. |

### Screens

A year ago today · Same question · Record this year · Then and now · Saved as a pair

### What the user must feel

**"Listen to how much she's grown."** This is the long-term reason to keep the app, and to keep paying.

---

## 5. Relive and share

**Goal:** find a memory, hear her voice again, and get it to grandparents in a couple of taps.

### 5a. Main flow: browse and play

```mermaid
flowchart TD
    Book("Little Book tab") --> Any{"Any memories for this child?"}
    Any -->|"none yet"| Empty("Empty Book: her pal invites the first question")
    Empty -->|"tap Ask a question"| Today("Today's question")
    Any -->|"yes"| List("Little Book: week strip, memory cards, then-and-now pairs")
    List -->|"switch child, filter, Favourites"| List
    List -->|"tap a card"| Detail("Memory: words, question, date, age, play")
    Detail -->|"tap Play"| Audio{"Audio on this phone, or online?"}
    Audio -->|"yes"| Playing("Playing: her voice, waveform moving")
    Audio -->|"no"| NoAudio("Offline: the words still show, audio plays later")
    Detail -->|"tap Share"| Share[["Share sub-flow"]]

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Book,List,Detail,Today,Share screen
    class Any,Audio decision
    class Playing saved
    class Empty,NoAudio other
```

### 5b. Sub-flow: share, and what Grandma sees

```mermaid
flowchart TD
    Sheet("Share: family circle or a private link") --> Circle{"Family circle set up?"}
    Circle -->|"no"| Invite("Invite family: name, relationship, send by WhatsApp, SMS or email")
    Invite --> Sent
    Circle -->|"yes"| Sent("Shared: sends now, or when back online")
    Sent --> Push("Grandma gets the link")
    Push --> Valid{"Link still on?"}
    Valid -->|"switched off by parent"| Gone("No longer shared: a kind page, never an error")
    Valid -->|"yes"| Web("Listening page: pal card, words, play. No app needed.")
    Web -->|"tap a heart"| Heart("Heart shows on the memory for the parent")
    Web -->|"tap Get every new memory"| Join("Join the family in the app: listen and react only")

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Sheet,Invite,Web,Join screen
    class Push system
    class Circle,Valid decision
    class Sent,Heart saved
    class Gone other
```

### Edge cases

| Situation | What happens |
|---|---|
| Empty Book | Her pal invites the first question, linked straight to Today |
| Offline while browsing | Clips saved on the phone play. Others show their words with an "offline" note. |
| Offline while sharing | The share is queued and goes out when the connection returns |
| Invite not accepted yet | Shown as "Invited" in the family circle. Memories wait for them. |
| Link switched off | A kind "no longer shared" page. Links never expire on their own. |
| Family member wants to forward it | Not possible. Family can listen and react. Only parents share, invite or record. |

### Screens

Little Book · Empty Book · Memory · Playing · Offline · Share · Invite family · Shared · Listening page · No longer shared · Join the family

### What the user must feel

**"I can hear her at three, any time, and so can Grandma."** Sharing must feel private and safe, never like posting a child's voice to the internet.

---

## 6. Subscription

**Goal:** life after the paywall: the trial reminder, staying or cancelling, and coming back. Their child's voice is never held hostage.

```mermaid
flowchart TD
    Day5("Trial day 5: your free week ends Tuesday. Then yearly starts at [YEARLY PRICE].") -->|"open it"| Plan("Your plan: free week so far, clips saved. Keep yearly, switch to weekly, or cancel.")
    Plan --> Stay{"Stay?"}
    Stay -->|"yes"| Carries("Plan carries on: daily questions, re-asks, backup and sharing")
    Carries -->|"payment fails"| Grace("Payment didn't go through: 7 days to fix it, nothing pauses")
    Grace -->|"fixed"| Carries
    Grace -->|"not fixed"| Ends
    Stay -->|"cancels"| Ends("Plan ends: questions pause at the end of the period. Nothing is deleted.")
    Ends --> Yours("Still yours: every clip backed up and playable. Export any time, free.")
    Yours -->|"30 days later, on a milestone"| WinBack("Win-back nudge: Maya turns 4 next week")
    WinBack -->|"open it"| PickUp("Pick up again: same plans, no second trial, every clip intact")
    PickUp -->|"subscribes"| Welcome("Welcome back: questions start again tonight")

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef system fill:#2E5BEA,stroke:#1B1A33,color:#FFFFFF
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Plan,Yours,PickUp screen
    class Day5,WinBack system
    class Stay decision
    class Carries,Welcome saved
    class Ends,Grace other
```

### Edge cases

| Situation | What happens |
|---|---|
| Cancels during the free week | Never charged. Questions pause on day 7. Every clip stays. |
| Plan ends | No new questions or re-ask recordings. Playback, the Book, export and existing family links keep working. |
| Payment fails | A 7-day grace period. Nothing pauses while they fix it. |
| Switches yearly ↔ weekly | Takes effect at the end of the current period |
| Partner's account | One plan covers the whole family. Either parent can manage it. |
| Comes back | Same plans, no second free week. Their Little Books pick up where they stopped. |

### Screens

Trial day 5 · Your plan · Plan carries on · Payment didn't go through · Plan ends · Still yours · Win-back nudge · Pick up again · Welcome back

### What the user must feel

**"I'm paying because I want to, not because they've got my kid's voice."**

---

## 7. Questions and settings

**Goal:** find a good question for the right moment, and keep the family's set-up right without hunting for it.

```mermaid
flowchart TD
    QTab("Questions tab: questions for her age band, by pal") -->|"tap the star"| Starred("Starred: kept for the car, the bath or bedtime")
    QTab -->|"none starred yet"| NoStar("No starred questions yet: tap a star to keep one")
    Starred -->|"tap Ask today"| Today("Today's question: the starred one")
    Gear("Settings, from the gear on Today") --> Nudge("Nudge time: one reminder a day, good moments")
    Gear --> Kids("Children: each with her age band and pal")
    Kids -->|"tap a child"| Edit("Edit a child: name, birthday, her pal. Remove her.")
    Gear --> Family("Family members: parents, and family who listen")
    Family -->|"tap Remove"| Remove("Remove a family member: her links stop working")
    Gear --> Delete("Delete account: download everything first")
    Delete -->|"confirm"| Scheduled("Deletion scheduled: 30 days to change your mind")

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class QTab,Starred,Today,Gear,Nudge,Kids,Edit,Family screen
    class NoStar,Remove,Delete,Scheduled other
```

### Edge cases

| Situation | What happens |
|---|---|
| Removing a child | Asked to confirm twice. Her Little Book is kept and can be exported. |
| Removing a family member | The links they received are switched off. Recordings stay in the Book (decision 20). |
| Deleting the account | "Download everything" is offered first. Nothing is deleted for 30 days, and signing in cancels it (decision 19). |
| Nudges are off | Settings shows it, with how to turn them on for that phone or browser |

### Screens

Q.1 Browse questions · Q.2 Starred · Q.3 No starred yet · S.1 Settings · S.2 Nudge time · S.3 Children · S.4 Edit a child · S.4b Remove a child · S.5 Family members · S.6 Remove a family member · S.7 Delete account · S.8 Deletion scheduled · T.1 Edit words (from Play a memory)

---

## 8. Sign in and join

**Goal:** a returning parent or a partner gets to the family's Little Books in under a minute, and an answer that's only on the phone gets backed up.

```mermaid
flowchart TD
    Open("Open the app") -->|"tap I already have an account"| Welcome("Welcome back: Google or email")
    Welcome -->|"email"| Check("Check your email: enter the 6-digit code")
    Check -->|"enter the code"| Which{"Invited by a partner?"}
    Welcome -->|"Google"| Which
    Which -->|"yes"| Joined("Joined the family: the family plan covers you")
    Which -->|"no"| Today("Today, with the family's Little Books")
    Joined --> Today
    Later("Did 'Do it later' at Back it up") -->|"next day"| Card("Today, back-up card: her first answer is only on this phone")
    Card -->|"tap Back it up"| Account("Back it up, flow 1")

    classDef screen fill:#FFFFFF,stroke:#1B1A33,color:#1B1A33
    classDef decision fill:#FF6A3D,stroke:#1B1A33,color:#1B1A33
    classDef saved fill:#23B26D,stroke:#1B1A33,color:#1B1A33
    classDef other fill:#FF9ED2,stroke:#1B1A33,color:#1B1A33
    class Open,Welcome,Check,Today,Account screen
    class Which decision
    class Joined saved
    class Later,Card other
```

### Screens

1.1 Open the app · A.1 Welcome back · A.2 Check your email · A.3 Joined the family · 2.2b Today, back-up reminder

---

## Decisions

### Confirmed 30 Nov–1 Dec 2026

| # | Topic | Decision |
|---|---|---|
| 1 | Journeys | Six: First run, The daily loop, Several children, Anniversary re-ask, Relive and share, Subscription |
| 2 | Account timing | **Changed 1 Dec:** the account is created *after* the first saved answer, not before. It is still required to keep using the app. Apple, Google or email. |
| 3 | Paywall | **New 1 Dec:** a hard paywall right after the account. 7 days free on yearly, or weekly with no trial. Prices are placeholders until decided. |
| 4 | Plan ending | Nothing is ever deleted or locked. Playback, the Book, export and existing links keep working. Only new questions pause. |
| 5 | Parents | Both parents can join one family. A partner signs in with "I already have an account". One plan covers the family. |
| 6 | Child profile | Name, birthday and a chosen pal. The birthday sets her question age band and stamps each memory with her age. |
| 7 | Recording | One clip holds both voices (parent and child). It can be tagged to one or both girls. Up to 2 minutes, with a warning at 1:45. |
| 8 | Storage | Saved on the phone first, then backed up privately to the cloud |
| 9 | Recipients | A private link opens a web listening page with no app or account. Joining the app is optional. |
| 10 | Link lifetime | Links work until a parent switches them off |
| 11 | Family members | Listen and react only. Only parents record, invite or share. |
| 12 | Reminders | **Changed 1 Dec:** the daily nudge, plus the anniversary re-ask (which replaces that day's question). Still one nudge a day. Family reaction alerts are not in version 1. |
| 13 | Transcripts | Answers are turned into text automatically, and the parent can edit the words |

### Confirmed 5 Dec 2026

| # | Topic | Decision |
|---|---|---|
| 14 | Design version | Build in Version 2 (Unbounded + Figtree). Screen 1.1 "Open the app" still needs drawing in Version 2. |
| 15 | Questions tab | Browse questions by category for the child's age band, and star ones to ask later |
| 16 | Question bank | Claude drafts about 60 questions (age band, category, pal, follow-up tip). The parent edits them. |
| 17 | Age bands | Yearly: 1–2, 2–3, 3–4, 4–5 |
| 18 | Before the account exists | After the first answer, a gentle nudge: "Save it to your account so it's never lost". No deletion warning. |
| 19 | Account deletion | Offer "Download everything" first, then delete recordings and switch off all links after a 30-day grace period |
| 20 | Removing a family member | Also switches off the links that person received |
| 21 | Prototype dead ends | "I already have an account" → sign-in, then load the family's Book (also covers partner sign-in). "Add another child" → the add-child screen, then back. "Do it later" → Today, with a reminder card the next day. "Play Maya's first answer" → that memory in the Little Book. |

### Confirmed 6 Dec 2026 (review before build)

| # | Topic | Decision |
|---|---|---|
| 22 | Pals | Two roles. **Her pal** is a child's avatar and colour (avatar chip, week dots, Book cover), one per child. **Question hosts** are the four category pals (Bloop feelings, Tri imagination, Squish silly, Arch big ideas), and all four ask every child. Changing her pal changes her colour and avatar, not her questions. |
| 23 | First test release | A website (added to the iPhone Home Screen) and an Android APK, for about 5–10 friend families. No app stores. Payments simulated. |
| 24 | Release scope | **All eight flows are in the first test release.** Flows 4 and 6 are built for real. A hidden tester menu only fast-forwards time and plan status so they can be tested. |
| 25 | Sign-in for the test | Email (magic link) and Google. Apple sign-in and "Restore purchase" are hidden until the App Store release. |
| 26 | Also in the first release | Favourite a memory, remove a child (confirm twice, Book kept), delete account with a 30-day grace period. |
| 27 | Not in the first release | Real payments and prices, a list of every shared link (switch off from the memory), the partner managing the plan, family reaction alerts. |
| 28 | Quitting before the account | Today, with a back-up card the next day (2.2b). Replaces "next open goes to Back it up". |
| 29 | "I already have an account" | On Open the app (1.1), not Meet the pals |
| 30 | Who is who in the screens | Sam is the main parent. Alex is the partner who joins. |
| 31 | Weekly plan | Reuses "Free week starts" with weekly copy. No new screen. |
| 32 | Alerts refused / nudge skipped | Setup carries on. Today shows the question when opened. Settings can turn the nudge on later. |
| 33 | Switch sheet | Shows answered, skipped and waiting |
| 34 | Today screen | Always has the Settings gear, read-aloud and Swap |
| 35 | Switching child | By the avatar, top right |
| 36 | Read-aloud | Yes, on the question card |
| 37 | Sharing | One memory at a time |
| 38 | Questions per day | One a day, with Swap. Starring a question in the Questions tab and tapping "Ask today" makes it today's question. |
| 39 | Sharing after a plan ends | Allowed: existing and new links. A child's voice is never held hostage. |
| 41 | Sign-in method | **Changes 25:** Google first, then a 6-digit email code (not a magic link). Apple later. A.2 becomes "Enter the code". |
| 42 | Transcription | Groq Whisper (free tier), English only. Named in the privacy note. |
| 43 | App build | One Expo app: a website on Vercel and a native Android APK. Stores later. See `docs/04-engineering/architecture.md`. |
| 40 | Question bank | The app uses the child's name instead of "she/her". Q33 (sister) only for families with more than one child. Q47 (worries) kept, with the softer tip. Swap rotates the pals through the week. 60 questions for the test, about 400 for a real launch. |

### Still to decide

1. **Prices.** The yearly and weekly prices, and whether 7 days is the right trial length. Not needed for the friends-and-family test, where payments are simulated.
