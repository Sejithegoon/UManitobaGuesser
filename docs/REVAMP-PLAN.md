# Revamp plan

Written December 22, 2026. All four steps are built. My Degree covers Science; other faculties come next.

**Goal:** a simpler site U of M students open every week, with the game one tap away.

## Where we stand

- About 2 to 3 visits a day in December, 95 since Nov 6. 13 people have games on record.
- 50 of 82 recorded games were abandoned. 23 were finished.
- The Class Calendar loads both terms (1.35 MB). Winter alone is 0.64 MB.
- The database is 14 MB.

## Step 1: holiday update and honest visit counts (before Dec 25)

- **Visits:** a visit starts when someone opens the site, covers every tab, and ends after 30 minutes away. Today every new tab counts as a new visit, on every page except 404.
- Count new visitors and which pages get used. Daily totals only, no personal data, about 10 small rows a day.
- A way to leave our own devices out of the count. Update the privacy page.
- **Christmas:** snow with an off switch, Santa hat on the bison, and a present hidden on each page. Find them all to unlock a festive pin. Ends by itself on Jan 5. No motion for people who turn motion off.

## Step 2: Winter 2027 calendar (before classes start Jan 7)

- Quick links at the top: Aurora (https://aurora.umanitoba.ca/) and UM Learn (https://universityofmanitoba.desire2learn.com/d2l/home).
- Show Winter 2027 only. Fall 2026 classes and exams are archived, not deleted.
- Replace the long instructions at the bottom with one "How do I add this?" button.
- Key dates: classes Jan 7 to Apr 12, fees due Feb 3, break Feb 15 to 19. Check each on the official page first.
- Exam lookup comes back when the Registrar posts April exams.
- Next school year: rebuild with `tools/build_courses.py`.

## Step 3: simpler look and better motion

- Home page: one big Play button. Difficulty and rounds move behind "Options".
- Less text on every page, one clear action per screen, checked on a phone first.
- Motion that means something: smooth page changes, pins that drop, scores that count up, confetti on a Bullseye.
- Find out why games get abandoned and fix the cause.

## Step 4: My Degree

- Pick a program, see its courses year by year, tick off what's done, see what's left.
- Tap a course to see its Winter sections and add it to the calendar.
- Saved in the student's browser, no account needed.
- **Source:** the program pages on catalog.umanitoba.ca. Don't use the converted PDF (`2026-2027-ug.md`): its two-column tables came out scrambled, so requirements would be wrong.
- Start with Science, check each program by hand, then add faculties.
- Ad-free, marked unofficial, and linked to the official program page and an advisor.
