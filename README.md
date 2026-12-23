# Portfolio — Mitra Partogi

Single-page portfolio built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and TypeScript.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm build && pnpm start
```

## Editing content

- **All copy:** `src/data/site.ts` (built from `src/data/portfolio.ts`). Items marked `DUMMY` or
  `PLACEHOLDER` must be replaced before publishing (testimonials).
- **Hero photo:** `public/hero.webp` (cut-out, transparent background) plus `public/hero-mask.png`,
  its alpha mask used for the stage lights. Regenerate the mask if you change the photo.
- **Experience, Projects, Awards:** taken from the CV. A project with `href: "#"` has no
  public page, so its card is shown without a link. Images live in
  `public/images/{experience,projects,awards}/`; see `public/images/README.md` for names and
  sizes (replace a file under the same name).
- **Tech stack:** `site.stack.boards` in `src/data/site.ts`: up to 15 keys per keyboard, each with
  a colour, a note and an `icon` (add new logos to `src/components/TechIcon.tsx`) or a text `legend`.
- **Project shots:** `public/work/*.webp` (1920×1080). They were rendered from HTML mocks; replace
  them with real screenshots at the same size.

## How it is built

- Three fluid canvases, sizes in `vw`: mobile `< 768px` (390 design),
  tablet `768–1024px` (768 design), desktop `≥ 1025px` (1440 design; custom `lg` breakpoint).
- `lenis` for smooth scroll and snap (experience cards). One rAF loop (`src/lib/scroll.ts`) drives
  every scroll-linked effect by writing styles directly — no React state per frame.
- Headings and reveals are server components; a single `InViewObserver` adds the reveal classes.
- Light theme ("Cool Mist") tokens in `globals.css`: `fg` #0f1419 (text, lines, accent fills), `base` #f1f3f6 (sections),
  `paper` #ffffff (raised surfaces and cards), `wall` #dfe3ea (behind the hero card). `bg-brand` is the accent fill.
- Hero load sequence: `<html data-intro>` goes `wait → photo → text`;
  the portrait fades in first, then the title letters, side lines and header follow.
- About is one paragraph (`site.about.text`) whose words darken as it is scrolled through.
- Selected Projects is a scroll-driven timeline on a winding line, built from the real position of the nodes
  (phones: a small weave in the left margin). The line's head sits at 62% of the viewport; an item gets `.in` when
  the head reaches its top and `.on` at its node. Nodes are buttons that jump to their project.
- Experience sizes use `--u` (`.xp-stage`): 1vw, or less on a low screen, so the whole card always fits.
- Experience is a looping film reel of years, newest first (`site.experience.years`). Vertical
  scroll plays the items of the year on screen (list rail + stacked cards), then moves on. Years
  change by swipe / drag, horizontal trackpad scroll, arrow keys or a click on a side frame; the
  reel follows a spring. Each year's `accent` colours its glow, rail, dots and watermark; the
  centre frame tilts towards the cursor. `InViewObserver` also picks up headings mounted later.
- Tech Stack is three 3D keyboards, one screen each (`src/components/keyboard/engine.ts`, plain
  three.js). three.js loads once the page is idle (or when the section is near), frames are drawn only while something
  moves, and the resolution steps down on slow devices. Without WebGL the same tools show as a list.
  Keycap mesh and sounds are from Naresh Khatri's MIT-licensed 3d-portfolio; keep
  `public/keyboard/LICENSE.txt`.
- Custom cursor (`src/components/CustomCursor.tsx`, mouse only): black outline, thin white inner
  line, clear middle. Arrow → pointing hand on links and buttons, open hand / fist on
  `[data-cursor="grab"]`, press squish and a small tilt with speed. Touch keeps native behaviour.
- `prefers-reduced-motion`: no Lenis, no wall drift, no scroll scaling, text shown immediately.

```
src/components/sections/   Hero, About, Experience, TechStack, Projects, Awards, Trusted,
                           Testimonials, Faq, Footer
src/components/            Header, CtaButton, Logo, SplitText, Reveal, SmoothScroll, InViewObserver
src/lib/                   scroll engine, Lenis bridge, utils
```
