# Design System — Ernest Son Portfolio

> Single source of truth for all styling decisions.
> Tokens defined in `src/app/globals.css` via the Tailwind v4 `@theme` block.

---

## Colors

### Text

| Token                  | Value     | Utility              | Usage                              |
| ---------------------- | --------- | -------------------- | ---------------------------------- |
| `--color-text-primary`   | `#222222` | `text-text-primary`    | Headings, primary content          |
| `--color-text-secondary` | `#696969` | `text-text-secondary`  | Subtitles, labels                  |
| `--color-text-muted`     | `#676767` | `text-text-muted`      | Body copy, descriptions, metadata  |

### Accent

| Token                  | Value     | Utility              | Usage                              |
| ---------------------- | --------- | -------------------- | ---------------------------------- |
| `--color-accent`         | `#F23505` | `text-accent` `bg-accent` | CTAs, links, highlights, selection |
| `--color-accent-hover`   | `#F23205` | `bg-accent-hover`    | Hover/active states on accent      |
| `--color-accent-ink`     | `#CE2D04` | `text-accent-ink`    | Accent text at `text-small`, any screen. 5.2:1 on white, 4.5:1 on the cutout gray |
| `--color-accent-bold`    | ink, then `#F23505` from 1088px | `text-accent-bold` `bg-accent-bold` | Bold body text in or on the accent (buttons, "More details"). Below 1088px body text is too small for the brand orange to read at AA |
| `--color-accent-bold-hover` | `#B92804`, then `#F23205` | `bg-accent-bold-hover` | Hover on those buttons |

### Background

| Token                  | Value     | Utility              | Usage                              |
| ---------------------- | --------- | -------------------- | ---------------------------------- |
| `--color-bg-primary`     | `#FFFFFF` | `bg-bg-primary`      | Page background, card surfaces     |
| `--color-bg-secondary`   | `#EFEFEF` | `bg-bg-secondary`    | Alternate section backgrounds      |

### Border

| Token                  | Value     | Utility              | Usage                              |
| ---------------------- | --------- | -------------------- | ---------------------------------- |
| `--color-border`         | `#E5E5E5` | `border-border`      | Dividers, card borders, separators |

---

## Typography

One family: Hanken Grotesk. Five styles, two weights (regular and bold). Each style is one class that sets size, line height, tracking and weight. Sizes are fluid, so there are no `md:` or `lg:` variants.

| Style   | Class                    | Phone to desktop | Use for                                  |
| ------- | ------------------------ | ---------------- | ---------------------------------------- |
| H1      | `text-h1`                | 28 to 46px       | One per page                             |
| H2      | `text-h2`                | 20 to 26px       | Section headings, card titles, Wheelhouse |
| Body    | `text-body`              | 16 to 20px       | Everything you read, nav, buttons        |
| Small   | `text-small`             | 13 to 16px       | Captions, badges, fine print             |
| Eyebrow | `text-eyebrow uppercase` | 13 to 16px       | All-caps section labels                  |

Minor headings are `text-body font-bold`.

---

## Paper

The page is a sheet of white paper. Every gray surface is a hole cut in it.

| Token             | Default | What it does                          |
| ----------------- | ------- | ------------------------------------- |
| `--shadow-cutout` | built from the tokens below | The shadow inside every hole |
| `--cutout-x`, `--cutout-y` | -6px, 17px | Direction and depth             |
| `--cutout-blur`   | 20px    | Softness                              |
| `--cutout-spread` | -7px    | Spread                                |
| `--cutout-opacity` | 0.1    | Darkness                              |
| `--cutout-edge`   | 0       | The thin cut edge of the paper        |

Use `<Window>` (`window.tsx`), or the `cutout` class when the element has to be a button or grid cell. Never write a shadow by hand.

### Logo pattern

The logo, tiled in a slightly darker gray on every cutout (`public/logo-tile.svg`). Never on white. Skipped where a cutout holds a video, because the video's own background would interrupt it.

| Token                | Default | What it does     |
| -------------------- | ------- | ---------------- |
| `--pattern-on`       | 1       | 1 is on, 0 is off |
| `--pattern-size`     | 600px   | Size of one logo |
| `--pattern-strength` | 0.015   | Darkness         |

### Waves

Orange rings that run under the paper. Add `waves` to a `<Window>`, wrap the group in `<WaveField>`, and mark where the sound comes from with `data-wave-origin="x,y"` (fractions of that element). Rings move only on scroll. Use `waves="source"` on the window the sound comes from: its rings never fade, and the others fade from there.

| Token             | Default | What it does                       |
| ----------------- | ------- | ---------------------------------- |
| `--wave-count`    | 10      | How many (up to 16)                |
| `--wave-weight`   | 1.4px   | Thickness                          |
| `--wave-strength` | 0.9     | Overall opacity                    |
| `--wave-fade`     | 2       | How fast they fade with distance   |
| `--wave-speed`    | 1.68    | How far they move per scroll       |

### Hero (`hero.tsx`, words in `src/data/hero.ts`)

| State          | Behavior                                                                          |
| -------------- | --------------------------------------------------------------------------------- |
| Load           | The design window opens like a cut in the paper, alone and centered on the screen. |
| Desk toys | Click the drink and I drink it. Then an iris opens in the table and a pipe comes up, bends over and refills it (`src/components/spout.tsx`). Cups follow the photo's camera angle: about 46 degrees. Click my hand and I draw; my other hand adds it to the pile. Only real sketches get drawn. I'm a plywood puppet: the photo is cut into my body, the chair (a jigsaw piece that mates up to me), my right upper arm and both forearms, each mounted on 1/4" ply. The photo's white cutout border is gone; the wood is the edge. Seen from straight above, the wood shows as an even rim about 2 px wide all round, cut into the pictures by `scripts/puppet/pieces.py` (rerun it after changing a cut). Each layer floats a little over the one under it (`--ply-lift`, `--ply-shade`), with brass pins at the joints (`--ply-brass`). Joints are cut as arcs around their pins, so pieces turn without gaps. The right arm is a two-joint robot arm: the shoulder and elbow work out together where the pen goes; to drink, only the elbow swings. The left forearm hinges at the elbow to shove sheets onto the pile. Sheets can be thrown. Pens change the ink: each is a color, a nib and a feel under `[data-pen]` (`--desk-toys`). |
| Cover | A photo set like a magazine cover (`<Cover>` in `src/components/about/cover.tsx`): pass a photo, the person cut out of it, a title and the words. The person is a layer above the title, so type always runs behind them, wherever it moves. `behind="all"` puts the whole title behind; `behind="last-letters"` only the end of its first line (`--about-tuck`), for when the rest would be unreadable. Titles are sized and placed as a share of the photo's width (`cqi`), so letters and cutout meet at the same spot on every screen, and they're part of the picture, not a sixth type style. In `.about-covers`, covers sit side by side from 1024px and stack below that; side by side, the words share one grid row, so all their headings line up, a set distance from the bottom (`--about-words-bottom`, from the spacing scale). |
| Hood | Pull the handle, which hangs open and wiggles (`--hood-ajar`, `--hood-wiggle`). The white sheet opens on the navigation line, then the gray one opens and rests on it. The engine is 3D (`src/lib/engine-bay.ts`, three.js, loaded on first use): pick a drink, a pen and a drawing, then shut it (`--hood`). Not on phones or short windows. Shutting it, each printed label stays until the hood's front edge passes over it. |
| Case study hood | `<CaseHood>` puts the same lid and handle on a case study, over the story behind a decision. Works on phones. |
| Page | The `page` class sets the width and side margins everywhere. Space inside it comes from one scale: 5, 10, 15, 20, 30, 40, 50, 60, 80, 100, 120, 160, 200. The build fails on anything else. |
| Spacing | `--hero-below`, `--section-gap` and `--case-gap` set the space between big sections and between case studies. Every section break on the home page (hero, walkthroughs, case studies, beyond the screen) is the same, measured from the last thing you see to the next section title: 200 px, or 160 px on a phone. Case studies sit exactly half that apart, 100 px or 80 px on a phone, so the sections read as groups. |
| Word toys | “designer” tries on typefaces, “builds” is made of blocks (`--word-toys`). The one exception to the single-typeface rule. |
| Guitar box off | The default. One window, nothing pinned (`--hero-music`).                 |
| Always         | Rings drift slowly out of the notebook and the guitar at the same speed (`--wave-drift`). |
| Scroll         | Music comes up under it at scroll speed with Wheelhouse inside. Then the page scrolls on. |
| Phone, or a window under 720px tall | No pin.                           |
| Reduced motion | No pin. Rings still, Wheelhouse out.                                       |

Every line in the hero uses `--wave-count` and `--wave-weight`. Rings that share a center never cross.

### Outcomes (`outcomes.tsx`, numbers in each case study's `outcomes`)

The results on each home page card. The numbers count once, the first time they're on screen; the symbols keep moving while they're visible. Every result is a win, so every symbol is `text-accent`; the arrow shows direction. Each sits on a `raised` card: white paper lying on top of the page (`--shadow-raised`), the opposite of a cutout. Use it for results only.

| Trend   | Symbol and motion                                         |
| ------- | --------------------------------------------------------- |
| `up`    | Arrow flies out the top and back in the bottom, number counts |
| `down`  | Same, the other way                                       |
| `fewer` | Five dots, four go poof, number counts down               |
| Reduced motion | Finished state, no animation                       |

Labels name the result, not the feature: "backlog reduction", "team adoption". A score sets `outOf`, which shows a big 4 and a small, regular-weight `/5`.

### Tweak panel

On preview deploys and local dev, the Tweak button changes these tokens live. Copy settings gives CSS to paste into the `:root` block of `globals.css`. It never appears in production.

---

## Enforcement

`npm run check:design` fails on hex colors, off-scale type, extra weights and hand-written cutouts. It runs before every build, so a violation blocks the deploy. It reads the components, the plain `.ts` files and `globals.css`: a hex color may only appear where a token is named, and a size that's on the scale has to use its token (`w-20`, not `w-[20px]`). Raw numbers are fine for things that aren't spacing or type: how big one drawing is, the hood's machinery, the engraved words on it. `src/components/homedepot/` and `src/components/yonas-media/` are exempt because they recreate other products.

Decisions and the before/after baseline are in `docs/design-system/`.

---

## Spacing

Pixel-based scale defined as `--spacing-{n}`.

| Token | Value | Tailwind class |
| ----- | ----- | -------------- |
| `0`   | 0px   | `p-0` `m-0`   |
| `5`   | 5px   | `p-5` `gap-5`  |
| `10`  | 10px  | `p-10` `gap-10` |
| `20`  | 20px  | `p-20` `gap-20` |
| `30`  | 30px  | `p-30` `gap-30` |
| `40`  | 40px  | `p-40` `gap-40` |
| `50`  | 50px  | `p-50` `gap-50` |
| `60`  | 60px  | `p-60` `gap-60` |
| `80`  | 80px  | `p-80` `gap-80` |
| `100` | 100px | `p-100`        |
| `120` | 120px | `p-120`        |
| `160` | 160px | `p-160`        |
| `200` | 200px | `p-200`        |

---

## Border Radius

| Token          | Value | Utility      | Usage                        |
| -------------- | ----- | ------------ | ---------------------------- |
| `--radius-sm`  | 10px  | `rounded-sm` | Buttons, small elements      |
| `--radius-md`  | 20px  | `rounded-md` | Cards, containers            |
| `--radius-lg`  | 30px  | `rounded-lg` | Hero images, large elements  |

---

## Breakpoints (reference)

| Name         | Width    | Description                |
| ------------ | -------- | -------------------------- |
| Small Mobile | < 390px  | Compact single column      |
| Mobile       | 390px+   | Standard single column     |
| Tablet       | 810px+   | Two column where needed    |
| Desktop      | 1200px+  | Full layout                |

> In code, use Tailwind's `sm:` (640px), `md:` (768px) and `lg:` (1024px) breakpoints
> as close approximations, or add a custom `xs:` (390px) breakpoint if needed.

---

## Components

### Button (`button-link.tsx`)

A link that looks like a button. `kind="primary"` (default) is orange, for the one thing to do; `kind="secondary"` is outlined and sits beside it. Position it with `className`; never write the button's own classes again (the design check stops it).

### Walkthrough card (`walkthroughs-section.tsx`)

Home page video card: 16:9 thumbnail, title, subtitle. Data in `src/data/walkthroughs.ts`.

| Part           | Tokens                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Thumbnail      | `cutout aspect-video`          |
| Play button    | 56px mobile / 72px md+, `rounded-full bg-accent text-bg-primary`         |
| Duration chip  | `rounded-sm bg-text-primary text-bg-primary px-10 py-5`, `text-small`    |
| Title          | `text-h2 text-text-primary`                            |
| Subtitle       | `text-body` `text-text-muted`                                           |
| Details line   | `text-small` `text-text-secondary`                                    |
| Card gap       | `gap-20` thumbnail to text, `gap-5` title to subtitle                   |
| Grid           | 1 column, `gap-40`; 2 columns at `md:`, `gap-30`                         |

States:

| State        | Behavior                                                                 |
| ------------ | ------------------------------------------------------------------------ |
| Not recorded | No `loomId`. Play button `bg-text-secondary`, chip reads "Coming soon", button disabled. Section hidden in production until every card is recorded. |
| Default      | Poster (or plain surface), accent play button, duration chip.            |
| Hover        | Play button `bg-accent-hover`, scales to 105%.                          |
| Focus        | Inset `ring-2 ring-accent` on the thumbnail button.                     |
| Playing      | Thumbnail swaps for the Loom embed (autoplay). Details line and optional link pill appear under the subtitle. Fires GA4 `walkthrough_play` once per video. |

## Hero parts

The hero's parts are shared components, shown live on `/system` ("The hero, taken apart"): `HoodHandle`, `Iris`, `Blocks`, `Typefaces`, `Window`. Use the hood for the hero and one Home Depot moment only. Other case studies get at most one thing to do.

Home-page case study cards are visual: three or four visuals, then the outcome. Anything to read or play with goes on the case study page.

### Case study card heading (`work-card.tsx`)

Company and years sit on the right, across from the title (768px and up). Where they line up depends on the badges:

- **With AI badges** (Figma Make, Claude): company and years move down to the badge row and share the badges' text baseline (`.card-chips`, `align-items: baseline`).
- **No badges** (Delta / AKQA): company and years sit on the title's last line (`.card-head`, `align-items: last baseline`), so a title that wraps still lines up at the bottom.

On phones they stack above the title either way.

## The hero photo

Ernest sits in the vertical middle of the cutout: the same space over his head as under the chair, at any window height. The machinery under the hood is placed from the photo, so it follows. (He was once pinned to the bottom edge, which left a big gap over his head on tall windows.)

## The way out of the hood

"Shut the hood and watch" is always in the middle, 24px up from the bay's near edge (or the window's, if that comes first). The bay makes room for it: on a laptop the drinks, pump and cup servo move up (`lift` in `engine-bay.ts`). Never move the button to fit the machinery. A phone is the one exception: its bay is full, so the button sits in the gap above the drinks, still in the middle.

## Case study title (`case-study-title.tsx`, `picture` in each case study)

The title block sits on a picture of the world the work is used in: a job site, a band on stage, an airplane at the gate, credit cards, a race car. Three are Ernest's own photos; use his over stock whenever there is one. The product screens are already on the home page, so they don't repeat here.

1. **Readable first.** Every line passes AA against the brightest spot behind it, from 320 to 1920 wide. A test measures it (`tests/interactions.spec.ts`); axe can't see text over a picture.
2. **Sharp and in color.** No blur. The picture darkens only where there are words.
3. **The dark is organic.** Seven soft circles, placed by hand and different for each picture, overlap behind the words. Never a straight gradient.
4. **Short.** The words set the height: about 240px on a phone, 370px on a desktop, and they fill about three quarters of it.
5. **Calm behind the words.** Put a picture's busiest or brightest part away from the text (on Cardlytics the dark cards are on the left).

Each picture has two settings, `phone` (below 768px) and `desktop`: `at` (what part shows), `zoom`, `bright`, `color`, and `circles` as `[x, y, size, darkness, softness]`. x and size are percents of the page's width (1440 at most), y a percent of the height. Inside `.case-title` the text tokens turn light (white, and 90% white for small text), so components need no dark version.

Order: company (and year on a phone), title, role (with type and year from tablet up), results. Images are `public/images/openers/*-title.webp`; originals are in `source-images/case-study-openings` on Ernest's Mac. `wide` gives a different picture from 768px up (Autotrader). Yonas is cropped below the band's faces, in the file itself.

## Project colors

One cutout per case study card can open onto the project's own color: set `color` on its media item. The tokens are `--color-project-*`; Home Depot uses the accent.

`--card-color` sets how strong it is: `0` gray (default), `1` a soft, grainy glow, `2` solid.

## Texture

`--texture` lays a neutral texture on every cutout: `none` (default), or `paper` or `brushed` from `public/textures`. Tune it with `--texture-strength` and `--texture-size`.
