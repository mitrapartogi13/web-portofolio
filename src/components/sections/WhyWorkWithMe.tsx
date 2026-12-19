import { Cpu, GraduationCap, Trophy } from "lucide-react";
import { site } from "@/data/site";
import CountUp from "../CountUp";
import SplitText from "../SplitText";
import Reveal from "../Reveal";

const icons = { trophy: Trophy, graduation: GraduationCap, cpu: Cpu } as const;

/**
 * Short About: heading, one paragraph, three key numbers (count up once in
 * view) and three compact strengths. Left-aligned.
 */
export default function WhyWorkWithMe() {
  const { title, subtitle, about, stats, cards } = site.why;

  return (
    <section
      id="why"
      className="relative bg-base px-[5vw] pt-[24vw] pb-[10vw] md:pt-[13vw] lg:px-[4vw] lg:pt-[11vw] lg:pb-[10vw]"
    >
      <div className="mb-[8vw] md:mb-[5vw] lg:mb-[4vw]">
        <SplitText lines={title} className="text-[9vw] leading-[1.3] md:text-[7vw] lg:text-[5.5vw]" />
        <Reveal as="p" className="rise mt-[1.5vw] text-[4.5vw] leading-[1.5] text-fg/75 md:text-[2.5vw] lg:text-[1.25vw]">
          {subtitle}
        </Reveal>
      </div>

      <div className="grid grid-cols-1 gap-[10vw] md:gap-[6vw] lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-[6vw]">
        <Reveal
          as="p"
          className="rise text-[4.4vw] leading-[1.6] md:text-[2.8vw] lg:text-[1.5vw]"
        >
          {about}
        </Reveal>

        <dl className="grid grid-cols-3 gap-[4vw] md:gap-[3vw] lg:gap-[2vw]">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={0.06 * (i + 1)} className="rise flex flex-col-reverse">
              <dt className="mt-[1.5vw] text-[3.4vw] leading-[1.4] text-fg/60 md:text-[2.1vw] lg:mt-[0.6vw] lg:text-[1vw]">
                {s.label}
              </dt>
              <dd>
                <CountUp
                  value={s.value}
                  decimals={s.decimals}
                  className="block text-[11vw] leading-none tracking-[-0.03em] md:text-[7.5vw] lg:text-[4.5vw]"
                />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>

      <ul className="mt-[12vw] grid grid-cols-1 border-t border-fg/15 md:mt-[8vw] lg:mt-[6vw] lg:grid-cols-3">
        {cards.map((card, i) => {
          const Icon = icons[card.icon];
          return (
            <Reveal
              as="li"
              key={card.title}
              delay={i * 0.06}
              className="rise border-b border-fg/15 py-[6vw] md:py-[4vw] lg:border-b-0 lg:py-[2.5vw] lg:pr-[3vw] lg:not-first:border-l lg:not-first:pl-[3vw]"
            >
              <Icon aria-hidden size={32} strokeWidth={1.5} className="mb-[3vw] text-fg md:mb-[2vw] lg:mb-[1.2vw]" />
              <h3 className="mb-[2vw] text-[5.4vw] leading-[1.4] md:text-[3.6vw] lg:mb-[0.8vw] lg:text-[1.6vw]">
                {card.title}
              </h3>
              <p className="text-[4vw] leading-[1.5] text-fg/75 md:text-[2.6vw] lg:text-[1.1vw]">{card.text}</p>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
