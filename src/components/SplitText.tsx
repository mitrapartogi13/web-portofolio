import { Fragment, type CSSProperties, type ElementType } from "react";

interface SplitTextProps {
  /** One string per visual line; lines break explicitly. */
  lines: readonly string[];
  as?: ElementType;
  className?: string;
  /**
   * "view" (default): reveal when scrolled into view.
   * "mount": reveal right after hydration.
   * "manual": the parent adds `split-in` itself (hero intro sequence).
   */
  trigger?: "view" | "mount" | "manual";
  /** Unit that rises: whole words (default) or single letters. */
  by?: "word" | "letter";
  /** Seconds before the first unit moves. */
  delay?: number;
  /** Seconds between units. Default: 0.06 per word (--stagger), 0.022 per letter. */
  stagger?: number;
}

/** Words past this many arrive together, so long headings do not drag. */
const MAX_STAGGERED_WORDS = 6;

/*
 * Mask around each unit. The bottom padding (cancelled by the negative margin,
 * so layout does not move) leaves room for descenders; `.split-letter` starts
 * one full height plus that padding lower, fully hidden.
 */
const MASK = "relative -mx-[0.04em] -mb-[0.12em] inline-block overflow-clip px-[0.04em] pb-[0.12em] align-bottom";

/**
 * Heading reveal: each word (or letter, with `by="letter"`) rises out of its
 * own mask. Server-rendered; InViewObserver adds `split-in`. Real spaces stay
 * between words and lines, so copied or crawled text reads normally, and
 * screen readers get the plain sentence from aria-label.
 */
export default function SplitText({
  lines,
  as: Tag = "h2",
  className,
  trigger = "view",
  by = "word",
  delay = 0,
  stagger,
}: SplitTextProps) {
  const step = stagger ?? (by === "letter" ? 0.022 : 0.06);
  let i = 0;
  const unit = (text: string, d: number, key: string) => (
    <span key={key} className={MASK}>
      <span className="split-letter" style={{ "--d": `${d}s` } as CSSProperties}>
        {text}
      </span>
    </span>
  );

  return (
    <Tag data-split={trigger === "view" ? "" : trigger} aria-label={lines.join(" ")} className={className}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block">
          {line.split(" ").map((word, wi, words) => {
            const space = wi < words.length - 1 && " ";
            if (by === "word") {
              const d = delay + Math.min(i++, MAX_STAGGERED_WORDS) * step;
              return (
                <Fragment key={wi}>
                  {unit(word, d, "w")}
                  {space}
                </Fragment>
              );
            }
            return (
              <span key={wi} className="inline-block whitespace-nowrap">
                {[...word].map((ch, ci) => unit(ch, delay + i++ * step, `${ci}`))}
                {space}
              </span>
            );
          })}
          {/* Keeps "Selected Projects" from reading as "SelectedProjects". */}
          {li < lines.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
