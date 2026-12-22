# UManitoba Guesser logbook

What changed on the site, push by push. **Newest first.**

**Before every push:** move what's under "Waiting to be pushed" into a new entry at the top of the log. Keep it to what a person would notice, plus anything we'd need to undo it. Never write exact coordinates or which photo is where: this repo may be public.

---

## Where things stand

*Checked December 22, 2026*

| | |
|---|---|
| Locations in the game | 104 |
| Visits since Nov 6 | 95 |
| Games played, all time | 55 |
| Accounts | 2 (1 UM-verified) |
| Database tests | 219, all passing on Dec 22 |

**Live:** solo game, Daily Challenge, friend lobbies (Party and Duels), accounts, ranked leaderboard, Class Calendar (Winter 2027), My Degree (Science), holiday event until Jan 5.

## Waiting to be pushed

Nothing right now.

## Open items

- Fall exams end Dec 23, and the home page banner hides itself after that. The exam data needs rebuilding for April.
- Old copies of the answer list are still in the GitHub history. They're off the website.

---

# The log

## December 22, 2026: the revamp

- **My Degree (new page):** all 44 Science programs from the official catalogue. Pick yours, tick off what's done, see what's left, and jump to a course's Winter sections. Saved in the browser only, unofficial, ad-free.
- **Class Calendar is Winter 2027 only,** so it downloads about half as much. Added Aurora and UM Learn links, key dates, and one "How do I add this?" section. Fall files are kept in `tools/archive/`.
- **Simpler home page:** one Play button, with difficulty and rounds under "Change".
- **Game feel:** shorter intro, smooth page changes, confetti on a Bullseye, and on phones a clock that stays in view and an easier-to-reach Guess button.
- **Daily Challenge:** the "already played" popup no longer keeps reopening.
- **Dropped connections no longer end a game:** the game retries twice, then offers "Try again". A guess that already reached the server still counts. If a new round's photo gets lost on the way, that round scores 0.
- **Clearer game messages:** the 30-games-an-hour limit now says so, and the Daily links to the Daily leaderboard.
- **Lobbies:** the player list stops flickering, refreshing keeps the final standings, and old results can't cover a rematch.
- **Photo viewer:** double-tap zoom works, clicking the photo no longer closes it, and the Close button is no longer stuck under the menu bar.
- **Account page:** "You're verified!" and other messages stay on screen, connection errors are explained, and scores load sooner.
- **Leaderboard:** switching filters quickly can't show the wrong scores.
- **Wording:** removed two leftover "no accounts" lines and added the lobby nickname to the privacy page.
- **Tidier folders:** brag videos are in `brag/`, old data and unused images are in `tools/archive/`. No database changes.

## December 22, 2026: holiday update and honest visit counts

- **Holiday update:** snow (with an off switch), string lights, a Santa hat on the bison, and a hunt for six hidden presents that unlocks a candy cane pin for solo games. Switches itself off on Jan 5, 2027 (`festiveUntil` in `static/config.js`).
- **Honest visit counts:** a visit now covers all tabs and ends after 30 minutes away. Before, every new tab was a new visit, so expect lower numbers from here on. Also counts first-time browsers and page opens, as daily totals only. Open any page with `?count=off` to leave a device out.
- **Database update goes first:** `20261222000100_visits_and_pages.sql`, then the website. The old counter still works for cached pages.
- **Calendar:** the exam schedule link in "Good to know" is readable in dark mode.
- **Revamp plan** in `docs/REVAMP-PLAN.md`.
- **Exam search filters as you type:** partial codes ("comp 10") and course names ("calculus") now work in the exam lookup.
- **Safer publishing:** `sync_locations.py` checks the Supabase login before it uploads anything.
- **This logbook.**
- **Corrected two outdated answers** on How to Play and About: scores are saved on the server, there is a public leaderboard, and accounts store an email address.

## December 22, 2026: 14 new locations
`06e3746`

- Added 14 photos, taking the game from 90 to 104 locations.
- First batch added with the new Photo Locator (see "Tools on this computer").
- Per-day visit and game counts are now switched on in the database.

## November 28, 2026: final exams and a faster site
`1f898ca`

- **Final exams in the Class Calendar:** 883 Fall exams from the Registrar's public schedule. Look up a course, see your exams in date order, get warned about clashes, and download them with reminders.
- **Calendar page is ad-free,** because U of M only allows non-commercial reuse of its content.
- **Home page banner** pointing to the exam lookup.
- **Faster pages:** the logo went from 84 KB to 21 KB and the answer pin from 84 KB to 6 KB.
- **Database:** per-day visit and game totals.

## November 6, 2026: lobby and home page cleanup
`05e79b2`

- Lobby scoreboard shows full names, with each player's round result underneath.
- Fixed the Start button staying greyed out for 2 seconds after making a lobby.
- Tidier stats and mode cards on the home page.

## November 6, 2026: play with friends
`8c5c5ae`

- **Friend lobbies:** share a 6-letter code, up to 8 players, a pin colour each. Party and Duels modes.
- **Daily Challenge:** the same 5 photos for everyone, one try a day, with its own leaderboard.
- **Results map** and a better share card at the end of a game.
- **Visit and games-played counters** on the home page.
- **Security fix:** the full answer list was public on the website. It was removed, along with the old in-browser game that used it, so `serverGame: false` no longer brings back a working game.
- **Pin fix:** the tip of the pin now marks the exact spot that's scored. It was about 14 pixels off.

## October 14, 2026: accounts and leaderboard
`de37464` to `0b53e49`

- **Accounts:** sign in with an emailed code, no password. Guests keep their games when they sign up.
- **UM verification** with a @myumanitoba.ca or @umanitoba.ca email, needed for ranked games.
- **Ranked leaderboard,** plus your last 5 games and top 5 scores.
- Live "players online" count and branded emails.
- `sync_locations.py`: one command to add new locations to the live game.

## October 14, 2026: version 2.0, the game moves to a server
`71d1c98` to `c8c81e2`

- **The server now runs every game:** it picks photos, keeps the clock and scores guesses, so scores can't be faked.
- Database set up on Supabase in Canada, with visitors blocked from reading the answers.
- Photos renamed so the file name no longer gives away the building.
- Bot check for guests, and inactive guest data deleted after 30 days.
- Fixed a duplicate ENG11 location.

## October 14, 2026: new look
`2713d57`

- One shared design for buttons, cards and menus on every page.
- Yellow highlight on the current page, and a cleaner menu.
- Better dark mode contrast.

## October 5, 2026: Class Calendar
`90fdde8` to `5cd8737`

- **Class Calendar:** search UM courses, see your week, and download it to your phone or computer calendar.
- Mobile menu, plus new About, Privacy, How to Play and 404 pages.
- Ads removed from the game screen to follow AdSense rules.
- Fixed the squashed "Way off" banner.

## June to September 2026: ads, dark mode and more photos
`ce962d6` to `c8cbd85`

- Dark mode and a new mode picker (version 2.1, August 27).
- AdSense set up (June).
- Several batches of new locations.

## May 14, 2026: UI update 2.0
`498eedc`, `0536150`

- Redesigned interface, and fixes to choosing a mode.

## March 31 to April 16, 2026: first version
`5425331` to `f81d636`

- The first working game, the umanitobaguesser.ca domain, and Discord and Instagram links.
- First batches of campus photos.

---

# Tools on this computer

These live in `tools/`, which never goes on GitHub or the website.

| Tool | What it does | Added |
|---|---|---|
| Code graders | One grades every file out of 100, the other writes and tests 3 versions of anything under 85 | Dec 2026 |
| `tests/run.sh` | 99 browser checks of the whole site in about a minute | Dec 2026 |
| `build_degrees.py` | Rebuilds the programs for My Degree | Dec 2026 |
| Photo Locator | Add photos from your phone, then `publish.py` puts them live | Dec 2026 |
| `build_exams.py` | Rebuilds the exam schedule from the Registrar's page | Nov 2026 |
| Discord bot | Add locations from Discord | Oct 2026 |
| `build_courses.py` | Rebuilds the course list for the Class Calendar | Oct 2026 |

**Instagram videos:** friends update (Nov 6) in `brag/2-friends-lobbies`, final exams (Nov 28) in `brag/3-final-exams`. An earlier one is in `brag/1-launch`. The Christmas script is in `brag/4-christmas`.

---

# Blank entry

```markdown
## Month day, year: short title
`commit`

- **What changed:** what a visitor notices.
- **Fixed:** what was broken.
- **Database:** any change, or leave this line out.
```
