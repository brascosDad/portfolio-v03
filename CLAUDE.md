# Portfolio v03 — Project Guide

## Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4.2.1 — CSS-first configuration via `@theme` in `globals.css`
- **PostCSS:** `@tailwindcss/postcss` (see `postcss.config.mjs`)
- **Animation:** Motion (Framer Motion v12)
- **Linting:** ESLint with `next/core-web-vitals` + `next/typescript`
- **Utilities:** `clsx` for conditional class merging

## Important: No `tailwind.config.js`

This project uses Tailwind v4's CSS-first approach. All design tokens live in `src/app/globals.css` inside the `@theme` block. Do NOT create a `tailwind.config.js` or `tailwind.config.ts`.

## Design System

**Source of truth:** `DESIGN_SYSTEM.md` at the project root. Always reference it for token names, values, and usage patterns.

### Colors (quick ref)

| Utility             | Hex       | Use for                        |
| ------------------- | --------- | ------------------------------ |
| `text-text-primary`   | `#222222` | Headings, primary content      |
| `text-text-secondary` | `#696969` | Subtitles, labels              |
| `text-text-muted`     | `#676767` | Body copy, descriptions        |
| `text-accent`         | `#F23505` | Links, highlights              |
| `bg-accent`           | `#F23505` | Shapes and icons (not under text) |
| `bg-accent-hover`     | `#F23205` | Hover state on accent buttons  |
| `*-accent-bold`       | responsive | Bold body text in or on orange (buttons, links): passes AA at every width |
| `text-accent-ink`     | `#CE2D04` | Small orange text              |
| `bg-bg-primary`       | `#FFFFFF` | Page background, card surfaces |
| `bg-bg-secondary`     | `#F7F7F7` | Alternate section backgrounds  |
| `border-border`       | `#E5E5E5` | Dividers, card borders         |

### Typography

- **Hanken Grotesk** only. Five styles: `text-h1`, `text-h2`, `text-body`, `text-small`, `text-eyebrow uppercase`. Two weights: regular and `font-bold`.
- The other families in `layout.tsx` exist for the product prototypes. Don't use them in the site.

### Paper

- Every gray surface is a cutout: `<Window>` or the `cutout` class. Its shadow is the `--shadow-cutout` token. Never write a shadow by hand.
- Run `npm run check:design` before you finish. It also runs before every build and blocks the deploy.

### Radii

- `rounded-sm` (10px) — buttons, small elements
- `rounded-md` (20px) — cards, containers
- `rounded-lg` (30px) — hero images, large elements

## Project Structure

```
src/
├── app/
│   ├── globals.css                  # Tailwind @theme tokens + global styles
│   ├── layout.tsx                   # Root layout, font loading, Nav, GA4
│   ├── page.tsx                     # Home page
│   ├── about/page.tsx               # About page (full-bleed logo background)
│   └── work/                        # All case studies live under /work/
│       ├── akqaqt/page.tsx
│       ├── atqt/page.tsx
│       ├── cdlxqt/page.tsx
│       ├── homedepot/page.tsx       # Password-gated full version at /work/homedepot/full
│       └── yonas-media/page.tsx
├── components/
│   ├── nav.tsx                      # Sticky navigation
│   ├── hero.tsx                     # Bento hero (words in data/hero.ts)
│   ├── window.tsx                   # Paper cutout
│   ├── waves.tsx, wave-field.tsx    # Orange rings under the paper
│   ├── system/                      # Tweak panel and /system page pieces
│   ├── work-section.tsx             # Case study grid
│   ├── work-card.tsx                # Individual case study card
│   ├── case-study-page.tsx          # Case study detail layout
│   ├── case-study-block.tsx         # Content block within case study
│   ├── case-study-meta.tsx          # Meta sidebar (company, role, etc.)
│   ├── case-study-cta.tsx           # Bottom CTA on case studies
│   ├── hardware-section.tsx         # Hardware/tools grid
│   ├── hardware-card.tsx            # Individual hardware card
│   ├── marquee.tsx                  # Scrolling text marquee
│   ├── footer.tsx                   # Footer with contact CTA
│   ├── caption.tsx                  # Shared left-bordered caption block (bold label + body)
│   ├── auto-carousel.tsx            # Auto-advancing carousel with per-slide caption + selection badge
│   ├── lightbox.tsx                 # Modal full-size image viewer
│   ├── placeholder-image.tsx
│   ├── homedepot/                   # HD-specific blocks (sprint structure, prototypes, etc.)
│   └── yonas-media/                 # Yonas-specific blocks (journey maps, MVP table, reel/)
├── data/
│   ├── site.ts                      # Site-wide data (name, email, links)
│   ├── case-studies.ts              # Case study meta/sections
│   ├── hardware.ts
│   └── skills.ts
└── lib/
    ├── types.ts                     # Shared TypeScript interfaces
    ├── analytics.ts                 # GA4 helpers + measurement ID
    └── use-is-lg.ts                 # Hook for lg-breakpoint media query
```

## Conventions

### Components
- One exported component per file, named export (not default)
- Use `interface` for props, defined in the same file
- Use `clsx` for conditional/merged class names

### Styling
- Use Tailwind utility classes. Avoid inline styles.
- Use design system tokens — don't hardcode hex values in components.
- For conditional classes, use `clsx()` (already a dependency).

### Data
- Site-wide data lives in `src/data/site.ts` (name, email, LinkedIn, etc.)
- Case study data is co-located or imported per route.
- Types are in `src/lib/types.ts`.

### Path aliases
- `@/*` maps to `./src/*` (configured in `tsconfig.json`)

## Do NOT

- Create `tailwind.config.js` or `tailwind.config.ts`
- Apply `font-display` (Tektur) to anything other than the name/logo
- Apply `font-heading` to h1-h6 tags globally (this was removed intentionally)
- Hardcode color values — always use the token utilities
- Add dependencies without asking first

## Commands

```bash
npm run dev     # Start dev server
npm run build   # Production build
npm run lint    # ESLint check
```

## Reference

- Framer reference site: https://ernestleeson.com
- Design tokens: `DESIGN_SYSTEM.md`
- Favicon/logo source: `public/logo.svg` (accent orange `#F23505`)
