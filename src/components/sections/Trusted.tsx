import Image from "next/image";
import { site } from "@/data/site";
import SplitText from "../SplitText";
import Reveal from "../Reveal";

/** Rendered logo height in CSS pixels on desktop; images are sized for it at 1x and 2x. */
const LOGO_H = 40;

/**
 * Organizations I've worked with: a still, wrapped row of logos at one
 * height. Grey and slightly faded by default, full colour on hover (200ms).
 */
export default function Trusted() {
  const { title, logos } = site.trusted;

  return (
    <section id="trusted" className="relative bg-base px-[5vw] py-[15vw] md:py-[10vw] lg:px-[4vw] lg:py-[8vw]">
      <SplitText lines={title} className="text-[9vw] leading-[1.2] md:text-[7vw] lg:text-[5.5vw]" />

      <Reveal
        as="ul"
        className="rise mt-[10vw] flex flex-wrap items-center gap-x-[10vw] gap-y-[8vw] md:mt-[6vw] md:gap-x-[6vw] md:gap-y-[5vw] lg:mt-[4vw] lg:gap-x-[4.5vw] lg:gap-y-[3vw]"
      >
        {logos.map((logo) => (
          <li key={logo.name} className="flex">
            <Image
              src={logo.image}
              alt={logo.name}
              width={Math.round((LOGO_H * logo.width) / logo.height)}
              height={LOGO_H}
              className="h-8 w-auto opacity-70 grayscale transition-[filter,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:opacity-100 hover:grayscale-0 md:h-9 lg:h-10"
            />
          </li>
        ))}
      </Reveal>
    </section>
  );
}
