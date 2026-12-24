# Portfolio

[![CI/CD](https://github.com/victorperezpiqueras/victorperezpiqueras.github.io/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/victorperezpiqueras/victorperezpiqueras.github.io/actions/workflows/ci-cd.yml)

Personal portfolio — <https://victorperezpiqueras.github.io>

React 19 + TypeScript + Vite, styled entirely with Tailwind CSS. Mobile-first,
dark-only, and driven by a single content file.

## Scripts

| Command                     | What it does                             |
| --------------------------- | ---------------------------------------- |
| `npm start` / `npm run dev` | Dev server                               |
| `npm run cv`                | Generates the CV PDF from its template   |
| `npm run build`             | Generates the CV and builds into `dist/` |
| `npm run preview`           | Serve the production build locally       |
| `npm run typecheck`         | `tsc --noEmit` (strict)                  |
| `npm run lint`              | ESLint (TS, react-hooks, jsx-a11y)       |
| `npm test`                  | Browser tests (Playwright)               |
| `npm run format`            | Prettier write · `format:check` verifies |

CI runs `format:check`, `lint`, `typecheck`, `build` and `test` on every PR and
every push to `main`. If they all pass, a push to `main` also deploys `dist/` to
GitHub Pages.

The tests in [`tests`](tests) check the behaviour described in
[`openspec/specs`](openspec/specs) at 375px (touch) and 1280px. They build the
site first and answer every external request locally, so nothing reaches Google
Analytics.

The CV and the tests need a browser: run `npx playwright install chromium` once
before the first build.

## Editing content

All copy lives in [`src/assets/data.json`](src/assets/data.json); the components
only render it. The shapes are typed in [`src/models`](src/models), so a mismatch
fails `npm run typecheck` rather than breaking silently.

- **Experience** — `highlights` are shown on the website and in the CV. Add
  `cvHighlights` with a shorter version when they don't fit in the CV.
- **CV** — see [below](#cv). It shares the photo, texts and section titles with
  the website. `cvTitle` is the one-line version of an entry that is too long for
  the CV, and achievements are only in the CV if they have a `cv` title and year.
  What only the CV shows, like the skills, is in `cv`.
- **Projects** — `demoFile` is a basename in `src/assets/projectsDemos/`, needing
  a `<name>.webp` still. With `hasDemo: true` it also needs a `<name>.mp4`
  capture. Tags must match a key in `TECHNOLOGIES`
  (`src/shared/ui/TechBadge.tsx`).
- **Technologies** — to add one, add its tag, label and icon to `TECHNOLOGIES`,
  inside its stack layer, which goes from languages, styling and runtimes to
  frameworks, libraries and tools. `tags` and `labels` are the core technologies of a
  project and a role: its main languages, frameworks, platform and database. The
  others go in `extraTags` and `extraLabels`, shown behind a "+N" badge, unless
  there are six or fewer in total. Badges are displayed in the order of that list, so the
  order of the tags in `data.json` doesn't matter.
  Icons load from a CDN, so no image file is needed. They come from
  [Devicon](https://devicon.dev/). Use [Simple Icons](https://simpleicons.org/)
  only for a technology missing there, as it doesn't cover all of them either. Add
  `isDark: true` when a single-colour icon is too dark to see on the badge.
- **Achievements** — `image` is a filename in `src/assets/achievements/`. Portrait
  or square images are shown whole, landscape ones fill the frame.
- **Library** — `cover` is a filename in `src/assets/bookCovers/`. `size` is the
  physical book in millimetres: height, cover width and thickness (the width of
  the spine, which booksellers list as the third dimension). In `spine`, `fontSize` and `start` (where the text begins,
  from the top) are percentages of the book's height. `npm test` checks that the
  text fits. The shelves are drawn by
  [bookshelf-3d](https://github.com/victorperezpiqueras/bookshelf-3d). Every CI
  build uses its latest release, and a daily one publishes it. To get it locally, run
  `npm update bookshelf-3d`.
- **Images** — after adding one to Projects, Achievements or Library, run
  `npm run images`. It resizes it, converts it to WebP and deletes the original, so
  use the `.webp` name in `data.json`. `npm test` fails if an image is over the
  limits of its folder, in [`scripts/imageLimits.json`](scripts/imageLimits.json).
- **Bookshelf repository** — `bookshelfRepo` has the texts and the link of the card
  under the shelves.
- **Research** — set `published: false` to hide an entry without deleting it.

## CV

The CV is generated from `data.json` too, so it is never edited by hand.
[`cv/Cv.tsx`](cv/Cv.tsx) and [`cv/cv.css`](cv/cv.css) are its template, and
[`cv/generate.ts`](cv/generate.ts) prints it to `src/assets/cv.pdf`, which git
ignores. Every build regenerates it, and fails if the content doesn't fit on one
page.

To edit the template, open `/cv/` in the dev server: it updates as you save. The
"View CV" button only works in the dev server after running `npm run cv` once.

## Adding a book from an issue

Open an issue with the **New book** form. It gets the `new-book` label, which runs
[`new-book.md`](.github/workflows/new-book.md), a
[GitHub Agentic Workflow](https://github.github.com/gh-aw/): an agent finds the
cover, the size and the look of the spine, and opens a PR with a preview. It can't
search the web, only read the sites listed in the workflow, so the size and a photo of
the spine in the issue give the best result. Review the data that it marks as estimated
before merging. Only the repo admin can run it. To
run it again, remove the label and add it back.

It needs these repository secrets:

| Secret                   | What it is                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `COPILOT_GITHUB_TOKEN`   | Fine-grained token of your account with the "Copilot Requests" permission                   |
| `GH_AW_CI_TRIGGER_TOKEN` | Fine-grained token with "Contents: write" on this repo. Without it, CI skips the agent's PR |

After editing `new-book.md`, run `gh aw compile` and commit the `.lock.yml` file that
it generates. `npm run preview:book -- "<title>" <folder>` takes the pictures of the
preview.

## Layout of the source

```
cv/                 CV template, its images and the PDF generator
src/
  assets/           content (data.json), images
  models/           types for data.json
  pages/            one folder per section
  shared/
    hooks/          useMediaQuery, useInView, useCopyToClipboard
    lib/            analytics, date formatting, asset URLs
    ui/             design-system primitives (Card, Chip, Timeline, Tooltip, …)
  styles/
    tokens.css      the design tokens — colours, radii, shadows, motion
    index.css       Tailwind layers + base element styles
```

Design tokens are the Tailwind theme, defined in CSS in `src/styles/tokens.css`.
Its colours give the `surface-*`, `content-*`, `accent-*`, `edge-*` and `hue-*`
utilities. Change a colour there and it changes everywhere.
