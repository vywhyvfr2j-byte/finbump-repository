# FinBump — Beta Test Checklist

**Use this before opening the app to the public.** Hand it to 5–10 beta
testers plus one admin (you) on the Production database, and ask each tester
to work through the sections for the features they care about.

Test on at least: **iPhone (Safari + installed app)**, **Android (Chrome +
installed app)**, and **desktop Chrome** at full width. If something fails on
only one of them, note which.

> **Rule of thumb:** if a tester can't finish the flow without asking you how,
> that's a bug in the app, not in the tester.

---

## 0. Before you invite testers

- [ ] Production database is the live target (editor switch on **Production**)
- [ ] Test data is cleared or clearly marked (no "test person" records left)
- [ ] A real admin account exists and can log in
- [ ] Support inbox (`SupportMessage` / `SUPPORT_EMAIL`) is monitored
- [ ] You have a shared place for testers to report issues (see template at the bottom)

---

## 1. First run, sign-up and access

- [ ] Landing page (`/welcome`) loads for a logged-out visitor, no login wall
- [ ] Features, Privacy and Terms pages open without an account
- [ ] Sign up with email + password: verification code arrives, code works
- [ ] Sign in with Google and with Apple (both complete, no dead end)
- [ ] Forgot password → reset link → new password works
- [ ] Two-factor sign-in (if enabled) completes
- [ ] New account sees the **access gate** and can request access
- [ ] Access code / invite path lets an approved tester in
- [ ] Admin bypasses the access gate
- [ ] Signed-out deep link returns to the same page after login

## 2. Onboarding

- [ ] Onboarding completes end to end on a brand-new account
- [ ] Name / nickname entered shows on Home afterwards
- [ ] First act of support saves and appears on Home
- [ ] People and pets added during onboarding appear in Connections
- [ ] Faith tradition / encouragement choices are reflected on Home
- [ ] Skipping a step works and doesn't block finishing
- [ ] Nothing in onboarding mentions a feature that doesn't exist yet

## 3. Home

- [ ] Masthead, greeting and seasonal icon render correctly
- [ ] Greeting uses the saved nickname (not the login handle)
- [ ] Today's list shows the acts due today; completing one updates immediately
- [ ] Overdue items read "Don't forget!"
- [ ] Quick reminder box: create an act, then complete and delete it
- [ ] Filters (All / per person / partner) return the right acts
- [ ] "More to notice" expands and collapses without layout jumps
- [ ] Notification bell opens the sheet, badge count is accurate
- [ ] Pull-to-refresh works on Home
- [ ] Empty state appears on a brand-new account (no blank cards)

## 4. Connections (people, pets, relationships)

- [ ] Add a person with birthday, anniversary, notes and photo
- [ ] Add a pet (including directly from the connection picker)
- [ ] Link a relationship (spouse, child, parent, pet) both directions
- [ ] Search and filter people; remembrance filter hides/shows correctly
- [ ] Person page shows acts, gifts, notes, photos and timeline
- [ ] Edit and delete a person — related entries don't break
- [ ] Photo upload works (stored privately) and displays after reload
- [ ] Import contacts (vCard / Google / Outlook) if enabled for you

## 5. Occasions, calendar and reminders

- [ ] Occasions list shows upcoming birthdays/anniversaries with correct dates
- [ ] Calendar month view navigates, and day details open
- [ ] Add an event/milestone and confirm it shows in both places
- [ ] Reminder cadences save and re-open with the saved values
- [ ] Snooze hides a reminder until the chosen time
- [ ] Remembering a person/pet replaces reminders with one annual remembrance
- [ ] Timezones: a birthday on "today" shows as today (America/Chicago)

## 6. Acts of support

- [ ] Create an act from scratch and from a template
- [ ] Complete an act — streak/history update, toast confirms
- [ ] Edit an act (cadence, recipient, tags) and verify it persists
- [ ] Bulk select → bulk edit → bulk delete
- [ ] Acts page filters and sorts correctly
- [ ] Acts list paginates / loads more without duplicates

## 7. Cards, messages and gifts

- [ ] Card builder: pick occasion, write or generate a message, choose a template
- [ ] Send a card to another FinBump user — they receive it and can open it
- [ ] Sending to a non-user shows the honest "unavailable" state (no fake success)
- [ ] Message writer / AI suggestions return within a few seconds with a limit in place
- [ ] Gift tracker: add an idea, set a budget, mark purchased
- [ ] Gift links open in a new tab with the affiliate disclosure visible
- [ ] Saved items and favorites persist across reloads

## 8. Meals (group gatherings)

- [ ] Create a meal and invite 2–3 people by email
- [ ] Invitee opens their private link, RSVPs, answers preferences
- [ ] Host sees responses update live
- [ ] AI plan suggestion returns and "confirm plan" locks the venue/date
- [ ] Reminder emails reach invitees and stop when they opt out
- [ ] Cancel a meal — invitees aren't emailed again

## 9. Trips (vacation planner)

- [ ] Create a trip with dates, destination and travelers
- [ ] Traveler opens their invite link and submits preferences
- [ ] AI plan generates with an itinerary, stays, eats and a fit score
- [ ] Travelers can add and remove reservation suggestions
- [ ] Packing list, flights, hotels and budget sections save
- [ ] Share toggle and share link work; unshared trips stay private

## 10. Memory Moments and Remembering

- [ ] Evening prompt appears; saving a memory works once per day
- [ ] Photo attached to a memory displays (stored privately)
- [ ] Memory timeline lists entries newest first
- [ ] "Year in Moments" summary renders (premium) with real data
- [ ] Appreciation notes save and appear on the appreciation calendar
- [ ] Remembering screen lists remembered people/pets and their dates
- [ ] Nothing about remembrance feels gamified (no confetti, quiet markers only)

## 11. Prayer and encouragement

- [ ] Prayer page: add a prayer request, mark it prayed, snooze it
- [ ] Personal needs list saves
- [ ] Daily encouragement / scripture changes day to day and respects the faith tradition
- [ ] Scripture text is correct for the current season (Advent, Holy Week, etc.)

## 12. Progress, history and search

- [ ] Progress hub tabs all render (History, Timeline, Progress)
- [ ] Charts and stats match the acts actually completed
- [ ] History log lists completions with correct dates
- [ ] Search finds a person, act and note
- [ ] Every section search box returns sensible empty states

## 13. Settings and personalization

- [ ] Settings page opens with every section rendering
- [ ] Nickname saves and shows on Home after reload
- [ ] Theme picker: every theme applies; dark mode is readable on every page
- [ ] High contrast and reduce motion settings actually take effect
- [ ] Language switch translates the UI and persists
- [ ] Quiet hours stop reminders inside the window
- [ ] Evening reminder toggle silences the memory prompt
- [ ] Push notification toggle off → no pushes; on → pushes arrive
- [ ] Data export produces a file with your data
- [ ] Account deletion request records correctly (don't delete your own admin account)

## 14. Membership, trial and payments

- [ ] Paywall shows the right prices and plan names
- [ ] Start the 7-day trial → trial dashboard shows days left
- [ ] Upgrade flow redirects to checkout and returns to the Thank You page
- [ ] After payment, premium features unlock (and stay unlocked after reload)
- [ ] Cancel subscription → access remains until the period ends, then reverts
- [ ] Family pass / access code redemption works
- [ ] Premium gates hide features for free users and show them for premium
- [ ] No premium feature is reachable by a free user through a direct URL

## 15. Emails, notifications and offline

- [ ] Invite email lands (check spam/promotions) and its link works
- [ ] Daily digest email arrives and its links open the right page
- [ ] Little Steps lesson email arrives on the right day
- [ ] Contact form message reaches the support inbox
- [ ] Turn off the network: cached data still shows with the offline banner
- [ ] Turn the network back on: writes queued offline eventually save
- [ ] Installed app opens offline without a blank screen

## 16. Privacy and cross-user checks (do this with two accounts)

- [ ] Account B cannot see Account A's people, notes, memories or photos
- [ ] Account B cannot open Account A's private invite or card link without a token
- [ ] Signed-out visitor can't reach any in-app route (all redirect to login)
- [ ] Private photos never load from a public URL
- [ ] Admin can see everything (expected) — confirm you're comfortable with that

## 17. Polish and accessibility

- [ ] No horizontal scroll at 375px on any page
- [ ] Tap targets are comfortable (44px) — no tiny icon-only buttons
- [ ] Text is at least 14px and legible on every card
- [ ] Keyboard focus ring is visible; tab order is sensible on desktop
- [ ] No text over busy images without a scrim
- [ ] Page transitions feel quick (no jank, no white flashes)
- [ ] No console errors on Home, Settings, People, Calendar or Meals

## 18. Final go / no-go

- [ ] Zero open **blocker** bugs (crash, data loss, payment failure, privacy leak)
- [ ] Zero open **major** bugs in the sign-up → onboarding → first act path
- [ ] Minor bugs are logged and triaged, not silently dropped
- [ ] At least 3 testers finished onboarding unaided
- [ ] At least 1 tester completed a full week of the daily loop (acts + memory)
- [ ] Support inbox has an owner and a response time you can keep
- [ ] Publish, then watch the live app and the logs for the first hour

---

## Bug report template (give this to testers)

```
What I was trying to do:
What I did (steps):
What I expected:
What actually happened:
Screenshot / screen recording:
Device + browser (e.g. iPhone 14, Safari, installed app):
Account email (so we can look it up):
How bad: Blocker / Major / Minor / Cosmetic
```

**Severity guide**
- **Blocker** — can't sign up, can't log in, data lost, payment broken, another user's private data visible
- **Major** — a core flow can't be finished (onboarding, adding a person, sending a card, RSVP, saving a memory)
- **Minor** — works but confusing, wrong copy, slow, needs a workaround
- **Cosmetic** — spacing, alignment, color, animation

---

## Suggested beta schedule (2 weeks)

| Day | Focus |
|-----|-------|
| 1–2 | Sign-up, access, onboarding, Home — one fresh account per tester |
| 3–4 | Connections, occasions, acts, cards |
| 5–6 | Meals and trips (needs 2–3 testers together) |
| 7 | Memory Moments, Remembering, appreciation — start the daily habit |
| 8–9 | Settings, themes, notifications, offline, emails |
| 10 | Payments and premium gating (use a real low-value plan) |
| 11 | Two-account privacy pass + accessibility pass |
| 12–14 | Fix blockers and majors, re-test those exact flows, then go/no-go |
