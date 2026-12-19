"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** In-page links shown in the header. Contact is left out below desktop: the CTA does the same job. */
export const NAV_LINKS = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "awards", label: "Awards" },
  { id: "contact", label: "Contact", desktopOnly: true },
] as const;

/**
 * Header menu with an active-section marker. A thin band across the middle
 * of the viewport decides which section is "current": whichever linked
 * section crosses it. Sections not in the menu (hero, why, stack, trusted)
 * leave no link marked. The links are plain hashes; Lenis (anchors: true)
 * turns them into smooth scrolls and the browser handles them without it.
 */
export default function Nav({ className }: { className?: string }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const targets = NAV_LINKS.map((l) => document.getElementById(l.id));
    const hit = new Array<boolean>(targets.length).fill(false);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = targets.indexOf(e.target as HTMLElement);
          if (i >= 0) hit[i] = e.isIntersecting;
        }
        // The band is thin, so at most one section crosses it; React skips
        // the render when the index has not changed.
        setActive(hit.indexOf(true));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((t) => t && io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className={className}>
      <ul className="flex items-center gap-[2.4vw] lg:gap-[2.2vw]">
        {NAV_LINKS.map((link, i) => (
          <li key={link.id} className={"desktopOnly" in link ? "hidden lg:block" : undefined}>
            <a
              href={`#${link.id}`}
              aria-current={i === active ? "true" : undefined}
              className={cn(
                "nav-link relative block rounded-sm py-1 text-[2vw] leading-none transition-colors duration-200 ease-[cubic-bezier(0.2,0,0,1)] lg:text-[max(13px,1.05vw)]",
                "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg",
                i === active ? "text-fg" : "text-fg/65 hover:text-fg",
              )}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
