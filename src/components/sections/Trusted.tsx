"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/data/site";
import { clamp, docTop, prefersReducedMotion, subscribeScroll } from "@/lib/scroll";
import SplitText from "../SplitText";

// Two waves of the same logos.
const count = site.trusted.logos.length;
const logos = [...site.trusted.logos, ...site.trusted.logos];
/**
 * Flight lanes as [x in viewport widths, y in bands]; the headline sits between
 * the two bands. Four neighbours always use four different corners, so the
 * logos in focus never cover each other or the headline.
 */
const lanes = [
  [-0.27, -1], [0.25, 1.02], [0.28, -0.96], [-0.28, 0.98],
  [-0.2, -1.04], [0.28, 0.96], [0.2, -1.03], [-0.22, 1.04],
];
const FLIGHT = 0.35;
// Start of each logo's flight on section progress, evenly spaced. The last one
// lands just before the section ends: a logo still visible when the sticky
// layer scrolls away would be cut off at the section's edge.
const FIRST = 0.03;
const LAST = 0.98 - FLIGHT;
const starts = logos.map((_, i) => FIRST + (i / (logos.length - 1)) * (LAST - FIRST));

/** Opacity peaks near z = -400 and reaches 0 at both ends of the flight (-2200, 1700). */
function opacityAt(z: number) {
  return clamp(z > -400 ? 1 - (z + 400) / 2100 : 1 - (-400 - z) * 0.00065);
}

/** Distance from the screen centre to a band of logos, clear of the headline. */
function bandOffset(vw: number, vh: number) {
  return Math.min(vw * (vw >= 1025 ? 0.17 : vw >= 768 ? 0.23 : 0.32), vh * 0.4);
}

/** Reduced motion: one still row above the headline and one below. */
function stillPosition(i: number) {
  const row = i % 2;
  const inRow = row ? Math.floor(count / 2) : Math.ceil(count / 2);
  return [(Math.floor(i / 2) - (inRow - 1) / 2) * 0.22, row ? 1 : -1];
}

/**
 * 240vh section: sticky headline with a second sticky layer on top where
 * logos fly from z = -2200 towards the viewer (perspective 5040px),
 * coming into focus as they near the front.
 */
export default function Trusted() {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    let top = 0;
    let height = 0;
    let measuredAt = "";
    return subscribeScroll((y) => {
      const section = sectionRef.current;
      if (!section) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Re-measure when the page height changes too, not only the width:
      // the Projects filter (or a hot reload) above shifts this section.
      const key = `${vw}:${document.documentElement.scrollHeight}`;
      if (measuredAt !== key) {
        top = docTop(section);
        height = section.offsetHeight;
        measuredAt = key;
      }
      const p = clamp((y - top) / (height - vh));
      const band = bandOffset(vw, vh);
      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        if (reduce) {
          const [x, row] = stillPosition(i);
          el.style.transform = `translate(-50%, -50%) translate(${x * vw}px, ${row * band}px) scale(${vw >= 768 ? 1 : 0.6})`;
          el.style.opacity = i < count ? "1" : "0";
          (el.lastElementChild as HTMLElement | null)?.style.setProperty("opacity", "1");
          return;
        }
        const [x, row] = lanes[i % lanes.length];
        const z = -2200 + 3900 * clamp((p - starts[i]) / FLIGHT);
        const op = opacityAt(z);
        el.style.transform = `translate(-50%, -50%) translate3d(${x * vw}px, ${row * band}px, ${z}px)`;
        el.style.opacity = String(op);
        // Depth of field without a live blur filter: the sharp logo fades in
        // over its pre-blurred twin (public/images/logos/*-blur.webp).
        const sharp = el.lastElementChild as HTMLElement | null;
        if (sharp) sharp.style.opacity = String(clamp((op - 0.35) / 0.6));
      });
    });
  }, []);

  return (
    <section ref={sectionRef} id="trusted" className="relative z-[2] h-[240vh] bg-base">
      <div className="sticky top-0 flex h-screen items-center justify-center">
        <SplitText
          lines={site.trusted.title}
          className="w-[80vw] text-center text-[8vw] leading-[1.2] md:text-[7vw] lg:w-[60vw] lg:text-[5.5vw]"
        />
      </div>

      <ul className="sr-only">
        {site.trusted.logos.map((l) => (
          <li key={l.name}>{l.name}</li>
        ))}
      </ul>
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 z-20 -mt-[100vh] h-screen overflow-hidden [perspective:5040px]"
      >
        {logos.map((logo, i) => (
          <div
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="absolute top-1/2 left-1/2 h-[18vw] w-[34vw] opacity-0 will-change-transform md:h-[11vw] md:w-[20vw] lg:h-[8vw] lg:w-[15vw]"
          >
            <Image
              src={logo.image.replace(".webp", "-blur.webp")}
              alt=""
              fill
              sizes="(min-width: 768px) 12vw, 22vw"
              className="scale-[1.12] object-contain"
            />
            <div className="absolute inset-0 opacity-0">
              <Image src={logo.image} alt="" fill sizes="(min-width: 768px) 24vw, 45vw" className="object-contain" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
