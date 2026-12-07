# toddler talk: data model

Status: **approved 6 Dec 2026** (with the architecture). Derived from `flows/user-flows.md` (decisions 1–40) and `stories.md`. Postgres on Supabase, plus local storage on the phone (SQLite on Android, IndexedDB on web). 🔒 = holds personal or child data.

## The big picture

```mermaid
erDiagram
    families ||--o{ family_members : has
    families ||--o{ children : has
    families ||--o{ invites : sends
    families ||--o{ recordings : owns
    children ||--o{ daily_questions : "gets one per day"
    questions ||--o{ daily_questions : fills
    recordings ||--|| answers : "becomes"
    answers ||--o{ answer_children : "tagged to"
    children ||--o{ answer_children : "appears in"
    answers ||--o{ share_links : "shared by"
    answers ||--o{ reactions : receives
    children ||--o{ starred_questions : stars
    family_members ||--o{ push_subscriptions : "has devices"
```

**In plain words:** a **family** has parents and family members, and one or more **children**. Each child gets one **daily question** a day. When a parent records, the audio is a **recording**, and the kept take becomes an **answer**, tagged to one or more children. Answers can be **shared** by private link and get **reactions** (hearts).

## Tables

### families 🔒
One per household. Holds the plan and the nudge, because one plan and one nudge cover everyone (decisions 5, 12).

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| created_at | timestamptz | |
| time_zone | text | Default `Asia/Kolkata` |
| nudge_time | time | Null = no nudge ("Skip for now", decision 32) |
| nudge_moments | text[] | dinner, bath, car, bedtime |
| plan_status | enum | `none`, `trial`, `yearly`, `weekly`, `grace`, `ended`. Simulated for now. |
| plan_period_end | timestamptz | When the trial or period ends |
| trial_used | boolean | No second free week (Flow 6) |
| plan_change_at_period_end | enum, null | A pending switch to `yearly` or `weekly` |
| deletion_scheduled_for | timestamptz, null | 30-day grace (decision 19) |
| tester_day_offset | int | Tester menu only: fast-forwards "today" for Flows 4 and 6 |
| is_tester_family | boolean | Shows the hidden tester menu |

### family_members 🔒
Links a signed-in user to a family, with a role.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| family_id | uuid → families | |
| user_id | uuid → auth.users | One user belongs to one family (for now) |
| role | enum | `parent` (record, share, invite) or `family` (listen and react only, decision 11) |
| display_name | text | "Sam", "Grandma Jo" |
| relationship | enum, null | grandparent, aunt_uncle, friend (family role only) |
| joined_at | timestamptz | |
| removed_at | timestamptz, null | Removing someone also switches off their links (decision 20) |

### invites 🔒
For a partner (parent) or family member who hasn't joined yet. Shown as "Invited" (Flow 5).

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| family_id | uuid | |
| role | enum | `parent` or `family` |
| name, relationship | text | |
| email | text, null | Needed for a partner (A.1: "use the email they invited") |
| token_hash | text | The link holds the token. Only its hash is stored. |
| status | enum | `invited`, `accepted`, `revoked` |
| invited_by | uuid → family_members | |
| created_at, accepted_at | timestamptz | |

### children 🔒

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| family_id | uuid | |
| name | text | |
| birthday | date | Sets the age band (decisions 6, 17) |
| pal | enum | `bloop`, `tri`, `squish`, `arch`: her avatar and colour (decision 22). Unique per family among children who aren't removed. |
| created_at | timestamptz | |
| removed_at | timestamptz, null | Soft remove: her answers stay (Flow 7, S.4b) |

The **age band** isn't stored. It's worked out from `birthday` and today's date, so a birthday moves her up a band with no job (story 3.5).

### questions
The bank (`docs/03-scope/question-bank.md`), loaded by a seed file. Not personal data.

| Column | Type | Notes |
|---|---|---|
| id | text | `Q01`…`Q60` |
| age_band | enum | `1-2`, `2-3`, `3-4`, `4-5` |
| host_pal | enum | Category: Bloop feelings, Tri imagination, Squish silly, Arch big ideas |
| kind | enum | `open` or `pick_one` |
| text | text | Uses `{name}` where the child's name goes (decision 40) |
| choices | text[], null | For pick-one: ["Sleepy", "Hungry"] |
| follow_up_tip | text | "Then try…" |
| is_reask | boolean | ★ in the bank |
| needs_sibling | boolean | Q33 only shows to families with 2+ children |
| active | boolean | |

### daily_questions
Exactly one row per child per day. It drives Today, Swap, the switch sheet and "one nudge a day".

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| child_id | uuid | |
| for_date | date | In the family's time zone. Unique with `child_id`. |
| question_id | text | Changes on Swap or "Ask today" from Starred |
| source | enum | `daily`, `swap`, `starred`, `reask` |
| status | enum | `waiting`, `answered`, `skipped` (switch sheet, decision 33) |
| reask_of_answer_id | uuid, null | Set on an anniversary day (Flow 4) |
| snoozed_from | date, null | A re-ask moved from an earlier day |

### starred_questions
Primary key (`child_id`, `question_id`), plus `created_at`. "Questions for Maya" are per child (Q.1).

### recordings 🔒
The audio file. Kept separate from the answer, so a re-record can replace it before saving.

| Column | Type | Notes |
|---|---|---|
| id | uuid | Made **on the phone**, so retried uploads never duplicate |
| family_id | uuid | |
| storage_path | text | `families/{family_id}/{id}.m4a` (Android) or `.webm` / `.mp4` (web), in the private bucket |
| mime_type | text | `audio/mp4` (Android AAC, Safari) or `audio/webm` (Chrome) |
| duration_ms, size_bytes | int | Max 2 minutes. The upload is refused over about 3 MB. |
| recorded_by | uuid → family_members | |
| recorded_at | timestamptz | When it was made on the phone, not when it was uploaded |
| was_interrupted | boolean | Flow 2: call or app close |

### answers 🔒
A kept take: what shows in the Little Book.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| family_id | uuid | |
| recording_id | uuid, unique | |
| question_id | text | Snapshot of the question text too (`question_text`), so editing the bank never changes old memories |
| asked_on | date | |
| transcript | text, null | Automatic, editable (decision 13) |
| transcript_status | enum | `pending`, `done`, `failed`, `edited` |
| picked_choice | text, null | For pick-one questions |
| is_favourite | boolean | 5.1 Favourites filter |
| reask_of_answer_id | uuid, null | Makes a then-and-now pair (Flow 4) |
| shared_with_circle_at | timestamptz, null | Family members can see it once shared to the circle |
| created_at | timestamptz | |

### answer_children 🔒
Primary key (`answer_id`, `child_id`), plus `age_months_at_answer`. One clip, several children (decision 7). The age stamp is stored, so "age 3" never changes later.

### share_links 🔒

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| answer_id | uuid | One memory per link (decision 37) |
| token_hash | text | The URL has a 128-bit random token. Only its SHA-256 hash is stored. |
| recipient_member_id | uuid, null | Set when sent to someone in the family circle |
| created_by | uuid | A parent |
| created_at | timestamptz | |
| switched_off_at | timestamptz, null | "Switch this link off", or the person was removed. Links never expire on their own (decision 10). |
| first_opened_at | timestamptz, null | "Invited · hasn't listened yet" |

### reactions
`id`, `answer_id`, `share_link_id` (null if from the app), `member_id` (null if from a link), `kind` = `heart`, `created_at`. One heart per link or per member per answer.

### push_subscriptions 🔒
**Web only.** `id`, `member_id`, `endpoint`, `p256dh`, `auth`, `user_agent`, `created_at`, `failed_at`. One per browser. Removed when the browser rejects it. Android nudges are local notifications scheduled by the app, so they need no row here.

### notifications_sent
`family_id`, `kind` (`daily`, `reask`, `trial_day5`, `winback`, `payment`), `for_date`, `sent_at`. Unique on (`family_id`, `kind`, `for_date`). This makes "one nudge a day" impossible to break, even if the job runs twice.

### events
`id`, `family_id`, `member_id`, `name`, `props` (jsonb, **no child names or transcripts**), `at`. Used for `metrics.md` (activation, Day 7, Day 30).

### feedback 🔒
`id`, `member_id`, `screen`, `text`, `created_at`.

## On the phone (SQLite + files on Android, IndexedDB on web, behind one `LocalStore` interface)

| Store | Holds | Cleared when |
|---|---|---|
| `pending_recordings` 🔒 | The audio file (Android: in the app's private folder; web: a blob) plus everything needed to create the recording and answer rows | The server confirms the upload |
| `pre_account` 🔒 | The family, child and first answer before an account exists (Flow 1) | Uploaded after sign-in |
| `clip_cache` 🔒 | Audio from the last 30 days, for offline play (5.10) | Older than 30 days, or sign-out |
| `app_cache` | Today's questions, Book list | Refreshed when online |

## Who can see what (Row Level Security)

| Data | Parent in the family | Family member | Grandma's link (no sign-in) | Anyone else |
|---|---|---|---|---|
| Family, children, nudge, plan | Read, write | Read child names only | — | — |
| Answers and audio | Read, write | Read **only** answers shared with the circle | The one answer behind that link, through the server | — |
| Share links, invites | Create, switch off | — | — | — |
| Reactions | Read | Create, read their own | Create one heart | — |
| Questions | Read | Read | — | — |

Grandma's page is the only path with no sign-in. It runs on the server, looks up the token's hash, checks `switched_off_at` is empty, and returns the words plus a one-hour signed link to the audio.

## Rules the data enforces

- One daily question per child per day: unique (`child_id`, `for_date`).
- One nudge per family per day: unique on `notifications_sent`.
- Two children can't share a pal: a partial unique index on (`family_id`, `pal`) where `removed_at` is null.
- Answers are never deleted by plan changes (decision 4). Only account deletion, after 30 days, removes rows and files.
- A pick-one answer must match one of the question's choices.

## Jobs (pg_cron, every 15 minutes)

1. **Daily questions and web nudges:** each night, create the next 7 days of `daily_questions` per child (re-asks replace the daily one), so the Android app can schedule its local nudges with the right question. At each family's nudge time, send one Web Push to their web devices, and record it in `notifications_sent`.
2. **Re-asks:** for each ★ answer from exactly one year ago (by the family's date + `tester_day_offset`), set that day's question to a re-ask. A snoozed re-ask moves to tomorrow.
3. **Plan clock (simulated):** trial day 5, period end → `ended`, grace end, win-back after 30 days on a milestone.
4. **Deletion:** families past `deletion_scheduled_for` → delete their storage files, then their rows.
5. **Transcription retry:** answers stuck in `pending` for more than 10 minutes.
