"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { subscribeScroll } from "@/lib/scroll";
import { site } from "@/data/site";
import CtaButton from "./CtaButton";
import Logo from "./Logo";
import Nav from "./Nav";

// "MITRA PARTOGI" → "Mitra Partogi", so screen readers do not spell it out.
const fullName = [site.name.first, site.name.last].map((w) => w[0] + w.slice(1).toLowerCase()).join(" ");

/**
 * Fixed header that slides away on scroll down and returns on scroll up.
 * At the very top it sits clear over the hero; anywhere else it gets a
 * frosted paper background (`data-solid`) so it never collides with the
 * photo wall, project shots or sticky controls below it. z-[99] keeps it
 * above every section layer (hero card z-2, Experience z-3, Trusted z-20,
 * sticky Tech Stack controls); only the skip link (z-100) and the custom
 * cursor sit higher.
 */
export default function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let prev = window.scrollY;
    return subscribeScroll((y) => {
      const el = ref.current;
      if (!el) return;
      const hide = y > prev && y > 80 && !el.contains(document.activeElement);
      el.style.transform = hide ? "translateY(-100%)" : "translateY(0)";
      el.toggleAttribute("data-solid", y > 16);
      prev = y;
    });
  }, []);

  return (
    <header
      ref={ref}
      id="header"
      className="site-header fixed inset-x-0 top-0 z-[99] flex items-center justify-between border-b border-transparent px-[5vw] py-4 md:px-[5vw] md:py-[3vw] lg:px-[4vw] lg:py-[1.5vw]"
    >
      {/* Inner wrapper takes the intro drop-in so it never fights the
          hide-on-scroll transform on <header>. */}
      <div className="intro-header flex w-full items-center justify-between" style={{ "--d": "0.15s" } as CSSProperties}>
        <a
          href="#hero"
          aria-label={`${fullName}, back to top`}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
        >
          <Logo />
        </a>
        <div className="flex items-center gap-[4vw] lg:gap-[3vw]">
          {/* Phones keep just the logo and the CTA. */}
          <Nav className="hidden md:block" />
          <CtaButton
            label={site.cta}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg md:h-[6vw] md:px-[3.4vw] md:text-[2.2vw]"
          />
        </div>
      </div>
      {/* Reading progress, driven by CSS alone (animation-timeline: scroll()).
          It hangs just below the header, so it stays at the top of the
          screen when the header slides away. */}
      <div aria-hidden className="header-progress pointer-events-none absolute inset-x-0 top-full h-[2px]" />
    </header>
  );
}
