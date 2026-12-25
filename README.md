# Refactor the World

Website for **Refactor the World**, a nonprofit running free, online, seasonal hackathons (four a year) where students build technology for the public good.

Plain HTML, CSS and JavaScript with no build step, so it can be hosted for free on GitHub Pages.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: code globe hero, a hackathon as a git branch, award tracks, students and sponsors, FAQ. Mentions no specific event, so it never goes stale |
| `hackathons.html` | What's next, the standing rules, that hackathon's judging rubric, link to the archive |
| `archive.html` | Every past hackathon grouped by year, with running totals and optional winners |
| `sponsor.html` | Reach, ways to help, sponsorship packages, contact |
| `about.html` | Mission, the name, values, team (hidden until filled in) |
| `credits.html` | Thank-you page: every judge and sponsor across all hackathons, built from `events.js` |
| `404.html` | Not-found page (GitHub Pages serves it automatically) |

## Adding or updating a hackathon

Edit **`assets/js/events.js`**. It's the only file you need to touch. The field list is at the top of the file.

- The soonest `"upcoming"` event is featured on the Hackathons page, and its date shows in the home page status bar. When there isn't one, both say the next hackathon is coming soon.
- `"past"` events fill the Archive page, grouped by year, newest first.
- Build numbers (`build #001`, `#002`, ...) and release tags (`v2026.10`) are worked out from the dates.
- Running totals (hackathons run, registrations, prizes) are added up from every past event's `participants` and `prizes`, and appear on the Archive, Hackathons and Sponsor pages. Participants are totaled as "registrations" because the same person can enter more than one hackathon. The numbers typed into those pages are fallbacks for visitors without JavaScript, so update them when an event ends.

Each hackathon can have its own judging rubric (`judging`). The next hackathon's rubric is drawn to scale on the Hackathons page as soon as you add it; until then the page says the rubric is published with the theme.

List each hackathon's `judges` and `sponsors` in the same entry. They're thanked on the Credits page (one entry per person, with every hackathon they helped), shown as "Meet the judges" on the Hackathons page for the next event, and named in the archive. Sponsor sections stay hidden until the first sponsor is added. Put sponsor logos in `assets/img/sponsors/`; they're shown on light tiles, so logos made for white backgrounds work as-is. The next hackathon's sponsors and what they give also appear on the Hackathons page. Year-round sponsors (currently Active IT Prep) need an entry under each hackathon they cover.

When a hackathon ends, change its `status` to `"past"`, fill in `participants`, `prizes` and optionally `projects` and `winners`, and add the next season's event as `"upcoming"`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Merge into `main`.
2. In the repo on GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.

The site is served at **https://refactortheworld.org** (set by the `CNAME` file). DNS: four A records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, plus a `www` CNAME to `cloakde.github.io`.

## Placeholders to fill in

Search the code for `TODO` to find them all.

- **Social links:** footer of every page (Discord, Instagram, LinkedIn, ...).
- **Next hackathon:** date, theme and Devpost link in `assets/js/events.js`.
- **Team:** names, roles and bios on `about.html` (a commented-out section is ready to fill in).
- **Sponsorship packages:** pricing and specific benefits on `sponsor.html`.
- **Donations:** add a donation link once the nonprofit can accept them.

## Editing tips

- All pages share one stylesheet, `assets/css/site.css`. The color and font tokens are at the top.
- `assets/js/site.js` runs on every page: it fills in event details from `events.js`, plus the small animations.
- The home page also loads `globe.js`, which draws the hero globe from the land map in `land.js` (Natural Earth data).
- `assets/img/` holds the logo as the tab icon (`favicon-32/64.png`), phone home-screen icons (`icon-180/512.png`) and the social preview card (`og.png`, 1200×630) used when links are shared.
- `sitemap.xml`, `robots.txt` and `site.webmanifest` are for search engines and phones. Add any new page to `sitemap.xml`.
- The header and footer (including the phone menu) are repeated in each page. If you change one, update it in all seven HTML files.
