"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/scroll";

const DURATION = 600;
/** Fast start, soft landing (close to the reveal curve). */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * A number that counts up from 0 once, over 600ms, the first time it is
 * scrolled into view. The final value is server-rendered (no JS, no wait),
 * frames write textContent directly (no React state per frame), and reduced
 * motion keeps the final value. Screen readers get the final value only.
 */
export default function CountUp({
  value,
  decimals = 0,
  className,
}: {
  value: number;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = value.toFixed(decimals);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let raf = 0;
    el.textContent = (0).toFixed(decimals);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          el.textContent = (value * easeOut(t)).toFixed(decimals);
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = final;
    };
  }, [value, decimals, final]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden className="tabular-nums">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
