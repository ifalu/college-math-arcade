# College Math Arcade

Optional practice for the Madison College **College Mathematics** OER course shell (MyOpenMath). Every assigned section has three things:

| Page | What it is | Link pattern |
|---|---|---|
| Explore | A guided, hands-on activity (sliders, diagrams, step-by-step questions) in the spirit of GeoGebra and Desmos activities | `explore.html?s=7.2` |
| Play | A short tutorial, three practice levels (Warm-up, Build, 90-second Challenge) with stars and scores, plus two arcade games: **Meteor Defense** and **Target Gallery** | `game.html?s=7.2`, or straight to an arcade game with `game.html?s=7.2&mode=meteor` / `&mode=gallery` |
| Textbook Tutor | A chat that explains concepts from the open textbooks and coaches students through problems one step at a time (equations, inequalities, order of operations, fractions, percents, unit and angle conversions, Pythagorean theorem, mean/median/mode/range). The student does each step; it checks the work and offers hints, reasons and "show me" | `tutor.html` or `tutor.html?s=7.2` |

The home page (`index.html`) lists every section in course order, plus a **College Math+** area for fractions, rounding, integers, order of operations and percents.

## Music, sound and high scores

- The **Sound** button in the top bar turns on optional background music (Focus, Arcade or Calm) and game sound effects. Music is off by default. Everything is generated in the browser with the Web Audio API, so there are no audio files to license or download.
- Every level and arcade game keeps a top-5 high-score table per section, with 3-letter initials. Scores stay on the student's device; there is no shared class leaderboard, because that would require a server.

## Privacy

Everything runs in the student's browser. There is no server, no account, no analytics, and no AI service. A Content Security Policy (`connect-src 'none'`) blocks the pages from sending data anywhere. Fonts are bundled locally. Progress (stars) is kept only in the browser's local storage and can be reset from the home page.

## Section ids

`1.1 1.2 1.3 5 7.1 7.2 7.3 7.5 7.6 10.1 10.2 10.3 10.4 8.2 3.1 3.2 17.2 17.4 18.1 18.2 19.1 19.2 4.1 4.2 4.4 4.5 6.1 6.2 6.3`

College Math+: `plus-fractions plus-rounding plus-integers plus-order plus-percent plus-mix`

## Adding it to MyOpenMath

1. Publish the repo with GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).
2. In each MyOpenMath block, add a **Link** item, for example
   `https://<user>.github.io/college-math-arcade/explore.html?s=7.2` (Explore) and `.../game.html?s=7.2` (Play).
   Mark them optional / not graded.
3. To embed instead, use a Text item with
   `<iframe src="https://<user>.github.io/college-math-arcade/tutor.html" width="100%" height="720" style="border:0"></iframe>`.

## Teaching the tutor the full textbook

Out of the box the tutor answers from the section notes, worked examples, key terms and concept explanations in `assets/js/`. To give it the full text of *Technical Mathematics 2e*:

1. Download the book's HTML (or XHTML) export from its Pressbooks page.
2. Run `python3 tools/build_index.py path/to/export` from the repo root.
3. Commit the regenerated `assets/js/kb-textbook.js`.

The build step happens once on your computer. The tutor still runs offline in the browser.

## Editing content

- Questions and lesson notes: `assets/js/sections-a.js`, `sections-b.js`, `sections-c.js`. Each section has a `learn` block and a `gen(level)` question generator.
- Explore activities: `assets/js/explore-a.js`, `explore-b.js`, `explore-c.js`.
- Extra tutor explanations: `assets/js/kb-extra.js`.
- Course order and chapter names: `assets/js/ui.js`.

## Licenses

- Code: MIT.
- Textbook excerpts and links: *Technical Mathematics 2e* (Morgan Chase) and *Intermediate Algebra 2e* (OpenStax), CC BY-NC-SA 4.0 / CC BY 4.0 as stated by each publisher.
- Fonts: Barlow and Barlow Condensed, SIL Open Font License.
