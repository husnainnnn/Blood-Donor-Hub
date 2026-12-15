# Blood Donor Hub

Find blood donors by blood group, register as a donor, and post urgent blood
requests. Built for students and the Blood Donation Society.

Live site: https://husnainnnn.github.io/Blood-Donor-Hub/

## Features

- **Home** — animated stats (registered donors, available now, blood groups
  covered), blood-group overview, registered donor cards with live eligibility.
- **Donor registration** — name, blood group, city/campus, phone and last
  donation date. The 3-month rule is applied automatically: the hub works out
  your next eligible date when you register.
- **Donor search + filters** — search donors by blood group, name, city and
  campus, with an "available now" toggle (3-month rule applied). Home-page
  blood-group chips link straight into a pre-filtered search.
- **Blood request board** — post a blood request (patient, hospital, blood
  group, units needed, urgency: critical / urgent / normal) and browse
  requests by status (open / fulfilled / cancelled). Your own requests can be
  marked fulfilled or cancelled; the home page flags open and critical
  requests.
- **Donor profiles + eligibility** — every donor has a profile page with
  their details, 3-month rule status and next eligible date, auto-calculated
  from the last donation date, with a waiting-period progress bar. Donors you
  register on this device can log a new donation from their profile, which
  updates their next eligible date. A recently-donated demo donor shows the
  "not yet eligible" state.
- **Matching + SOS alerts** — every open request shows its matching donors
  (compatible blood groups only, eligible donors first, same-city first),
  and each request has a detail page listing all matches plus compatible
  donors who become eligible soon. Critical open requests get an SOS flag on
  the card and an SOS alert banner on the home page and the request board.
- **Donation history + badges + certificates** — every donor profile shows
  a donation history timeline, milestone badges (First Drop, Regular Donor,
  Lifesaver, Hero Donor, Legend Donor) with progress to the next badge, and
  a downloadable certificate for each donation. Donations you log from your
  profile join the history and count towards badges; donor cards and the
  home stats show donation counts too.
- **Camps + WhatsApp connect** — a camps page lists upcoming donation
  camps (date, time, venue, target units) with RSVP: donors confirm with
  their name and blood group, see how many are going, and can cancel;
  societies can list their own camp. Donors who tick the WhatsApp consent
  box at registration get a WhatsApp button on their card and profile
  that opens a chat with a ready-made polite message — no consent, no
  button.
- **Compatibility chart + hospital directory + leaderboard** — a guide page
  with an interactive chart (pick a group: who it can receive from / give
  to, how many compatible donors are available, and the full 8×8 matrix),
  a searchable directory of the hospitals and blood banks our requests and
  camps work with (filter by city and type; contact numbers are clearly
  marked demo placeholders), and a top-donors leaderboard ranked by
  recorded donations with badges and lives-helped estimates. The home page
  links into all three.
- **Eligible-again reminders + polish** — a reminders page counts the
  90 days after every donation: donors registered on your device show as
  waiting, due soon (lead time you choose: on the day, or 3 / 7 / 14 days
  before) or eligible now, with a waiting-period progress bar, dismiss /
  restore per donation cycle, and a downloadable calendar file (.ics)
  with an alarm so your phone reminds you even with the hub closed.
  Optional browser notifications (off until you turn them on and grant
  permission) fire once per cycle when you open the hub. The home page
  and nav badge flag due reminders; donor profiles and the registration
  thank-you screen link into them. Demo donors are shown as a preview of
  each state. Polish: shorter nav with a reminders badge and footer
  links, keyboard focus rings, and richer page metadata.
- **Demo mode** — all data lives in the browser (localStorage). Seven fictional
  demo donors are included so the hub never looks empty.
- **Final polish** — custom 404 page with links back into the hub, blood-drop
  favicon, skip-to-content link for keyboard users, and social-share
  metadata (Open Graph / Twitter card) so shared links preview properly.

Built one feature a day, 6–15 December 2026, for the Blood Donation Society.
Every page was verified live after each day's deploy.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

Static export (`output: "export"`), deployed to GitHub Pages on every push to
`main` via `.github/workflows/deploy.yml`.

## Demo login

None needed — the app runs in demo mode in the browser, no account required.

## Tech

Next.js 16 + TypeScript + Tailwind CSS 4. Clean red-and-white theme, solid
colours only, tasteful animations. No API keys or secrets in this repo; demo
seed data only (fictional donors, never real phone numbers).
