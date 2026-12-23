"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";
import { clamp, prefersReducedMotion, subscribeScroll } from "@/lib/scroll";
import SplitText from "../SplitText";

const words = site.about.text.split(" ");
const FAINT = 0.16;

/**
 * About me in one large paragraph. The words darken one after another while
 * it is scrolled through, at reading pace. Without script, or with reduced
 * motion, the text is simply there.
 */
export default function About() {
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const p = textRef.current;
    if (!p || prefersReducedMotion()) return;
    const spans = [...p.children] as HTMLElement[];
    const shown = new Array<number>(spans.length).fill(-1);
    return subscribeScroll(() => {
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh * 1.5 || r.bottom < -vh) return;
      // Starts when the first line is well in view, done with the text at mid-screen.
      const from = vh * 0.86;
      const to = vh * 0.5 - r.height / 2;
      const head = clamp((from - r.top) / (from - to)) * (spans.length + 3);
      spans.forEach((el, i) => {
        const o = FAINT + (1 - FAINT) * clamp((head - i) / 4);
        if (o === shown[i]) return;
        shown[i] = o;
        el.style.opacity = o.toFixed(3);
      });
    });
  }, []);

  return (
    <section id="about" className="relative bg-base px-[5vw] pt-[24vw] pb-[34vw] md:pt-[14vw] md:pb-[30vw] lg:px-[4vw] lg:pt-[9vw] lg:pb-[13vw]">
      <SplitText lines={site.about.title} className="text-[9vw] leading-[1.2] md:text-[7vw] lg:text-[5.5vw]" />
      <p
        ref={textRef}
        className="mt-[7vw] text-[6.6vw] leading-[1.3] tracking-[-0.015em] text-pretty md:mt-[4vw] md:text-[4.6vw] lg:mt-[2.4vw] lg:w-[88vw] lg:text-[3.8vw] lg:leading-[1.25]"
      >
        {words.map((w, i) => (
          <span key={i}>{w} </span>
        ))}
      </p>
    </section>
  );
}
