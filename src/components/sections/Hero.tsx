"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { site } from "@/data/site";
import CtaButton from "../CtaButton";
import { clamp, docTop, easeInOutCubic, prefersReducedMotion, subscribeScroll } from "@/lib/scroll";

const work = site.work.images; // files in public/work/
// Column 1 takes items 1, 3, 5…, column 2 takes 2, 4, 6…. Time scales with
// the image count so speed stays the same whatever the number of photos.
const columns = [0, 1].map((c) => {
  const images = work.filter((_, i) => i % 2 === c);
  return { images, dur: `${images.length * (c ? 9 : 5)}s`, delay: "-6.1s" };
});

// Photo box (desktop shifted right so the
// face sits beside the headline). Shared by the photo and its light layers.
// Phones and tablets stack the text above the photo: the box starts low
// enough that the head (≈14% down the cut-out) clears the text block
// (≈130vw tall on phones, ≈92vw on tablets), or at mid-screen on tall screens.
const GEO =
  "absolute top-[max(calc(50vh_-_8vw),96vw)] left-[58vw] h-[250vw] w-[200vw] -translate-x-1/2 md:top-[max(calc(50vh_-_10vw),72vw)] md:left-[62vw] md:h-[150vw] md:w-[130vw] lg:top-[-16vh] lg:left-[57vw] lg:h-[180vh] lg:w-[180vw]";

// The same silhouette, blurred once (public/hero-shadow.png, padded 48px left
// and right so "contain" keeps the scale). A live CSS blur here cost frames
// on every scroll step while the card shrinks.
const SHADOW: CSSProperties = {
  maskImage: "url(/hero-shadow.png)",
  WebkitMaskImage: "url(/hero-shadow.png)",
  maskSize: "contain",
  WebkitMaskSize: "contain",
  maskPosition: "center",
  WebkitMaskPosition: "center",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

// Alpha mask of the cut-out (public/hero-mask.png, 15 KB) so lights only
// touch the subject. Sized/positioned like the object-contain photo.
const SILHOUETTE: CSSProperties = {
  maskImage: "url(/hero-mask.png)",
  WebkitMaskImage: "url(/hero-mask.png)",
  maskSize: "contain",
  WebkitMaskSize: "contain",
  maskPosition: "center",
  WebkitMaskPosition: "center",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

/**
 * 250vh section (tablet and desktop). The backdrop card is sticky and
 * shrinks from scale 1 to 0.6 over the first 1.5 viewport heights
 * (easeInOutCubic), uncovering a wall of project shots drifting upwards.
 * Phones and reduced motion get a plain one-screen hero: no pin, no wall
 * (heights in globals.css, `.hero-pin` / `.hero-wall`).
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  // Load sequence. The text is in the HTML and rises in on its own (CSS
  // `hero-in`, first paint, no script needed). The portrait fades in once
  // its file has loaded, in parallel, never holding the text back.
  useEffect(() => {
    const root = document.documentElement;
    const show = () => {
      root.dataset.intro = "photo";
    };
    if (prefersReducedMotion()) {
      show();
      return;
    }

    const img = imgRef.current?.querySelector("img");
    if (img?.complete && img.naturalWidth > 0) {
      show();
      return;
    }
    img?.addEventListener("load", show, { once: true });
    img?.addEventListener("error", show, { once: true });
    // Never leave the portrait out on a very slow connection.
    const fallback = window.setTimeout(show, 2500);

    return () => {
      window.clearTimeout(fallback);
      img?.removeEventListener("load", show);
      img?.removeEventListener("error", show);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let top = 0;
    let measuredAt = -1;
    const pinned = window.matchMedia("(min-width: 48rem)");
    return subscribeScroll((y) => {
      const section = sectionRef.current;
      const card = cardRef.current;
      if (!section || !card) return;
      if (!pinned.matches) {
        card.style.transform = "";
        section.removeAttribute("data-wall-on");
        return;
      }
      if (measuredAt !== window.innerWidth) {
        top = docTop(section);
        measuredAt = window.innerWidth;
      }
      const p = clamp((y - top) / (1.5 * window.innerHeight));
      card.style.transform = `scale(${1 - 0.4 * easeInOutCubic(p)})`;
      // The wall drifts only once the card has started to uncover it. While
      // hidden it would still make the browser redraw the screen every frame.
      section.toggleAttribute("data-wall-on", p > 0.001 && y < top + section.offsetHeight);
    });
  }, []);

  // Mouse parallax: the text row drifts up to
  // 12px and the portrait up to 30px against the pointer (offset normalised
  // to the viewport half-size), eased exponentially with τ = 660ms. It keeps
  // its last position when the pointer leaves.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const TAU = 660;
    const depthEls = cardRef.current?.querySelectorAll<HTMLElement>('[data-depth="30"]') ?? [];
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = last ? now - last : 16;
      last = now;
      const k = 1 - Math.exp(-dt / TAU);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      const text = `translate3d(${-12 * cx}px, ${-12 * cy}px, 0)`;
      if (textRef.current) textRef.current.style.transform = text;
      if (metaRef.current) metaRef.current.style.transform = text;
      depthEls.forEach((el) => {
        el.style.transform = `translate3d(${-30 * cx}px, ${-30 * cy}px, 0)`;
      });
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005) raf = requestAnimationFrame(step);
      else raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hw = window.innerWidth / 2;
      const hh = window.innerHeight / 2;
      tx = (e.clientX - hw) / hw;
      ty = (e.clientY - hh) / hh;
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} id="hero" className="hero-pin relative">
      {/* Work wall, revealed as the card shrinks */}
      <div aria-hidden className="hero-wall absolute inset-0 bg-wall">
        <div className="sticky top-0 flex h-screen gap-[2.5vw] overflow-hidden px-[5vw] lg:px-[4vw]">
          {columns.map((col, c) => (
            <div
              key={c}
              className="wall-col flex h-max flex-1 flex-col gap-[2.5vw] self-start"
              style={{ "--wall-gap": "2.5vw", "--wall-dur": col.dur, "--wall-delay": col.delay } as CSSProperties}
            >
              {[...col.images, ...col.images, ...col.images].map((src, i) => (
                <div key={i} className="relative aspect-[644/389] w-full shrink-0 overflow-hidden">
                  <Image src={src} alt="" fill sizes="50vw" loading="eager" className="object-cover" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hero card */}
      <div
        ref={cardRef}
        className="bg-hero sticky top-0 z-[2] flex h-screen origin-center flex-col overflow-hidden px-[5vw] pt-[24vw] shadow-[0_40px_120px_rgb(15_20_25/0.14)] will-change-transform md:pt-[20vw] lg:flex-row lg:items-center lg:px-[4vw] lg:pt-0"
      >
        {/* Contact shadow: a blurred, slightly offset silhouette behind the
            subject so the cut-out sits on the light backdrop. */}
        <div aria-hidden className={`${GEO} intro-photo`}>
          <div data-depth="30" className="absolute inset-0 will-change-transform">
            <div
              className="absolute inset-0 translate-x-[1.2vw] translate-y-[0.8vw] scale-[1.03] bg-fg opacity-[0.16]"
              style={SHADOW}
            />
          </div>
        </div>

        {/* Portrait. The lower body dissolves into the backdrop. The shadow
            and light layers around it stay hidden from screen readers. */}
        <div className={`${GEO} intro-photo`}>
          <div ref={imgRef} data-depth="30" className="absolute inset-0 will-change-transform">
            <Image
              src={site.hero.image}
              alt="Portrait of Mitra Partogi"
              fill
              priority
              // The portrait is the page's focal point: high quality, and sizes
              // match the rendered width (≈64vw desktop, ≈84vw tablet, ≈141vw
              // mobile) so the browser never picks a file that is too small.
              quality={90}
              sizes="(min-width: 1025px) 64vw, (min-width: 768px) 90vw, 145vw"
              className="object-contain saturate-[0.9] contrast-[1.06] [mask-image:linear-gradient(to_bottom,black_62%,transparent_97%)]"
            />
          </div>
        </div>

        {/* Studio lights: a soft white key from the left and a rim from the
            top right, screened onto the subject only. */}
        <div aria-hidden className={`${GEO} intro-photo mix-blend-screen`}>
          <div data-depth="30" className="absolute inset-0 will-change-transform">
            <div
              className="hero-light absolute inset-0 bg-[radial-gradient(28%_22%_at_36%_30%,rgb(255_255_255/0.32)_0%,transparent_70%),radial-gradient(22%_26%_at_64%_24%,rgb(255_255_255/0.22)_0%,transparent_70%),radial-gradient(40%_18%_at_45%_52%,rgb(255_255_255/0.12)_0%,transparent_70%)]"
              style={SILHOUETTE}
            />
          </div>
        </div>

        {/* Text column. Not a stacking context itself (no z-index, transform
            or opacity), so the blended wrapper inside still sees the photo. */}
        <div className="flex w-full flex-col">
          {/* Desktop: the name is white with mix-blend-mode: difference, so it
              reads near black on the light backdrop and flips to its opposite
              where it crosses the photo (light on the black jacket, black on
              the shirt). The blend sits on this wrapper: it is the stacking
              context (its parallax transform), so a blend set further in would
              only see an empty backdrop. Phones and tablets keep plain dark
              text: there the name sits above the photo, and some Android GPUs
              blend it badly. */}
          <div
            ref={textRef}
            className="relative z-10 flex w-full flex-col text-fg will-change-transform lg:flex-row lg:justify-between lg:text-white lg:mix-blend-difference"
          >
            {/* Real text from the first paint: each line rises 20px and fades in. */}
            <h1 className="hero-title">
              <span
                className="hero-in block text-[5.5vw] leading-[1.3] text-fg/65 md:text-[3.4vw] lg:text-[2vw] lg:text-white/75"
                style={{ "--d": "0s" } as CSSProperties}
              >
                {site.hero.greeting}
              </span>{" "}
              <span className="mt-[2vw] block text-[20vw] leading-[0.95] tracking-[-0.02em] uppercase md:mt-[1.2vw] md:text-[19vw] lg:mt-[0.8vw] lg:text-[10vw]">
                <span className="hero-in block" style={{ "--d": "0.06s" } as CSSProperties}>
                  {site.name.first}
                </span>{" "}
                <span className="hero-in block" style={{ "--d": "0.12s" } as CSSProperties}>
                  {site.name.last}
                </span>
              </span>
            </h1>
            {/* Roles: one compact line (slash-separated) on phones and
                tablets, a right-hand column spread along the name on desktop. */}
            <div className="mt-[3vw] flex flex-wrap gap-x-[1.6vw] gap-y-[0.5vw] text-[3.8vw] leading-[1.35] md:mt-[2vw] md:gap-x-[1vw] md:text-[2.4vw] lg:mt-0 lg:flex-col lg:flex-nowrap lg:justify-between lg:gap-0 lg:text-right lg:text-[1.25vw] lg:leading-[1.15]">
              {site.hero.side.map((lines, b) => (
                <p
                  key={b}
                  className="flex gap-[0.28em] after:text-fg/35 after:content-['/'] last:after:content-none lg:flex-col lg:gap-0 lg:after:content-none"
                >
                  {lines.map((line, l) => (
                    <span key={l} className="hero-in block" style={{ "--d": `${0.18 + b * 0.06 + l * 0.03}s` } as CSSProperties}>
                      {line}{" "}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* Intro, availability and CV. Kept out of the blended wrapper so the
              small text stays plain dark grey (a difference blend would make
              it shimmer). On desktop it is narrow enough to stay left of the
              portrait. */}
          <div
            ref={metaRef}
            className="relative z-10 mt-[5vw] max-w-[90vw] will-change-transform md:mt-[3vw] md:max-w-[80vw] lg:mt-[1.8vw] lg:max-w-[27vw]"
          >
            <p
              className="hero-in text-[4vw] leading-[1.45] text-fg/75 md:text-[2.5vw] lg:text-[max(15px,1.15vw)] lg:leading-[1.5]"
              style={{ "--d": "0.18s" } as CSSProperties}
            >
              {site.hero.intro}
            </p>
            <div
              className="hero-in mt-[5vw] flex items-center gap-[4vw] md:mt-[3vw] md:gap-[3vw] lg:mt-[1.8vw] lg:gap-[1.4vw]"
              style={{ "--d": "0.24s" } as CSSProperties}
            >
              <CtaButton
                label={site.cv.label}
                href={site.cv.href}
                download
                variant="outline"
                className="h-[11vw] px-[5.5vw] text-[3.8vw] md:h-[6vw] md:px-[3.4vw] md:text-[2.2vw] lg:h-[max(40px,3vw)] lg:px-[max(20px,1.6vw)] lg:text-[max(13px,1vw)]"
              />
              <p className="flex min-w-0 flex-1 items-start gap-[0.6em] text-[3.5vw] leading-[1.4] text-fg/75 md:text-[2.1vw] lg:text-[max(13px,0.95vw)]">
                {/* Green "available" dot */}
                <span aria-hidden className="mt-[0.45em] size-[0.55em] shrink-0 rounded-full bg-[#1a7f4b]" />
                {site.hero.status}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
