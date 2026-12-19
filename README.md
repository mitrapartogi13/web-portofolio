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
- `lenis` for smooth scroll and anchor links. One rAF loop (`src/lib/scroll.ts`) drives
  every scroll-linked effect by writing styles directly — no React state per frame.
- Headings and reveals are server components; a single `InViewObserver` adds the reveal classes.
- Light theme ("Cool Mist") tokens in `globals.css`: `fg` #0f1419 (text, lines, accent fills), `base` #f1f3f6 (sections),
  `paper` #ffffff (raised surfaces and cards), `wall` #dfe3ea (behind the hero card). `bg-brand` is the accent fill.
- Hero: the name, intro line, status and CV button are real HTML and rise in with a CSS animation
  (600ms, no waiting for the photo); the portrait fades in as soon as it loads. On tablet and desktop the
  hero card shrinks from 1 to 0.6 over 1.5 screens to uncover the wall of shots; phones and reduced motion
  get a plain one-screen hero. The header turns frosted once you leave the top and has a section menu.
- Selected Projects is a scroll-driven timeline: the line's head sits at 62% of the viewport and
  toggles `.in` on each item as it passes the node; nodes are buttons that jump to their project.
  Every card shares one hover; only cards with a public link show the "View" cursor and arrow.
- Experience is a plain list in normal page flow (no pinning, no scroll handlers), grouped by
  start year, newest first (`site.experience.years`). Each role has a name, the organisation and
  tags, an optional `period` and one-line `summary`, and a small thumbnail. From tablet up the year
  sits in a left column and sticks below the header while its roles pass; on phones it sits above
  its group. One accent colour (#5b5bd6) for years, dots and the timeline line, which fills with
  scroll through CSS `animation-timeline: view()` where supported (drawn full otherwise and for
  reduced motion).
- Tech Stack is three 3D keyboards in a normal-height section (no pinned scroll;
  `src/components/keyboard/engine.ts`, plain three.js). Tabs (Web & Backend / AI & ML / Algorithms, arrow keys
  when focused) switch boards without moving the page. three.js loads once the page is idle (or when the section
  is near), frames are drawn only while something moves, and the resolution steps down on slow devices. The tools
  are also a list: shown until the 3D is ready and wherever WebGL is missing (the canvas then takes no room), and
  kept for screen readers otherwise. Keycap mesh and sounds are from Naresh Khatri's MIT-licensed 3d-portfolio; keep
  `public/keyboard/LICENSE.txt`.
- Organizations (`Trusted.tsx`) is a plain row of logos: grey by default, full colour on hover.
- About (`WhyWorkWithMe.tsx`) is a short paragraph, three numbers that count up once, and three cards.
- CV: `personalInfo.resumeUrl` points to `public/cv-mitra-partogi.pdf`; add that file before publishing.
- Custom cursor (`src/components/CustomCursor.tsx`, mouse only): black outline, thin white inner
  line, clear middle. Arrow → pointing hand on links and buttons, open hand / fist on
  `[data-cursor="grab"]`, press squish and a small tilt with speed. Touch keeps native behaviour.
- `prefers-reduced-motion`: no Lenis, no wall drift, no scroll scaling, text shown immediately.

```
src/components/sections/   Hero, WhyWorkWithMe (About), Projects, Experience, Awards, TechStack, Trusted,
                           Testimonials, Faq, Footer
src/components/            Header, CtaButton, Logo, SplitText, Reveal, SmoothScroll, InViewObserver
src/lib/                   scroll engine, Lenis bridge, utils
```
