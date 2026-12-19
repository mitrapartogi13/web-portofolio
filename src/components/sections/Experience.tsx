import Image from "next/image";
import { site } from "@/data/site";
import Reveal from "../Reveal";
import SplitText from "../SplitText";

type Role = {
  name: string;
  /** The organisation first, then tools or topics. */
  tags: readonly string[];
  image: string;
  period?: string;
  summary?: string;
};
type YearGroup = { year: string; items: readonly Role[] };

const years: readonly YearGroup[] = site.experience.years;

/** Rows past this many in a year arrive together. */
const MAX_STAGGER = 5;

/**
 * Experience as a plain list grouped by start year, newest first. Normal
 * page flow: no pinning and no scroll handlers. From tablet up the year sits
 * in a left column and sticks below the header while its roles scroll past;
 * on phones it sits above its group. One accent colour (year, dots, line);
 * the line fills with scroll in CSS alone where scroll-driven animations
 * exist (see `.xp-fill` in globals.css).
 */
export default function Experience() {
  return (
    <section
      id="experience"
      className="xp relative scroll-mt-[4vw] bg-base px-[5vw] pt-[24vw] pb-[18vw] md:scroll-mt-[5vw] md:pt-[13vw] md:pb-[6vw] lg:scroll-mt-0 lg:px-[4vw] lg:pt-[11vw] lg:pb-[4vw]"
    >
      <SplitText
        lines={site.experience.title}
        className="mb-[10vw] text-[9vw] leading-[1.2] md:mb-[6vw] md:text-[7vw] lg:mb-[4vw] lg:text-[5.5vw]"
      />

      <ol>
        {years.map((group) => (
          <li
            key={group.year}
            className="grid grid-cols-1 not-last:pb-[8vw] md:grid-cols-[14vw_minmax(0,1fr)] md:not-last:pb-0 lg:grid-cols-[16vw_minmax(0,1fr)]"
          >
            {/* Written once per group; sticks below the header from tablet up. */}
            <Reveal
              as="h3"
              className="xp-year rise mb-[2vw] text-[4.6vw] leading-[1.3] font-medium tabular-nums md:sticky md:top-[12vw] md:mb-0 md:self-start md:pt-[3vw] md:text-[2.6vw] lg:top-[6vw] lg:pt-[2vw] lg:text-[max(15px,1.3vw)]"
            >
              {group.year}
            </Reveal>

            <div className="relative">
              <span aria-hidden className="xp-track absolute inset-y-0 left-0 w-[2px] -translate-x-1/2" />
              <span aria-hidden className="xp-fill absolute inset-y-0 left-0 w-[2px] -translate-x-1/2" />
              <ol>
                {group.items.map((role, k) => (
                  <RoleRow key={role.name} role={role} delay={Math.min(k, MAX_STAGGER) * 0.06} />
                ))}
              </ol>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function RoleRow({ role, delay }: { role: Role; delay: number }) {
  const [org, ...topics] = role.tags;

  return (
    <Reveal
      as="li"
      delay={delay}
      className="rise relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-[4vw] border-b border-fg/10 py-[5vw] pl-[6vw] md:gap-x-[3vw] md:py-[3vw] md:pl-[4vw] lg:gap-x-[3vw] lg:py-[2vw] lg:pl-[2.5vw]"
    >
      {/* Centred on the first line of the role name: padding-top + 0.65 × its font size. */}
      <span
        aria-hidden
        className="xp-dot absolute top-[8.5vw] left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full md:top-[5.35vw] lg:top-[3.05vw]"
      />

      <div className="min-w-0 lg:max-w-[46vw]">
        <h4 className="text-[5.4vw] leading-[1.3] break-words md:text-[3.6vw] lg:text-[1.6vw]">{role.name}</h4>
        <p className="mt-[1.5vw] text-[max(12px,3.6vw)] leading-[1.5] text-fg/65 md:mt-[0.8vw] md:text-[2.2vw] lg:mt-[0.4vw] lg:text-[max(13px,0.95vw)]">
          {role.period && <span className="text-fg/85 tabular-nums">{role.period} · </span>}
          <span className="text-fg/85">{org}</span>
          {topics.length > 0 && ` · ${topics.join(" · ")}`}
        </p>
      </div>

      <div className="relative row-span-1 aspect-[4/3] w-[22vw] overflow-hidden rounded-[2vw] bg-cream md:row-span-2 md:w-[18vw] md:rounded-[1.4vw] lg:w-[11vw] lg:rounded-[0.8vw]">
        <Image
          src={role.image}
          alt={`${role.name}, ${org}`}
          fill
          sizes="(min-width: 1025px) 11vw, (min-width: 768px) 18vw, 22vw"
          className="object-cover"
        />
      </div>

      {role.summary && (
        <p className="col-span-2 mt-[3vw] text-[4vw] leading-[1.5] text-fg/75 md:col-span-1 md:mt-[1.2vw] md:text-[2.6vw] lg:mt-[0.6vw] lg:max-w-[46vw] lg:text-[max(14px,1.1vw)]">
          {role.summary}
        </p>
      )}
    </Reveal>
  );
}
