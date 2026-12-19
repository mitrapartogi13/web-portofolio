"use client";

import type Lenis from "lenis";
import { prefersReducedMotion } from "@/lib/scroll";

/** Holds the single Lenis instance so sections can scroll through it. */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

/**
 * Smooth-scroll to a document Y, through Lenis when it is running. With
 * reduced motion (no Lenis) it jumps: an explicit "smooth" would override the
 * global `scroll-behavior: auto`.
 */
export function scrollToY(y: number) {
  if (instance) instance.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
