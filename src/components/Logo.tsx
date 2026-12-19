import { site } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Two-tone wordmark: first name in ink, last name in a lighter grey that
 * still reads at 5.5:1 on base (#f1f3f6) and 5.8:1 on paper (#ffffff).
 */
export default function Logo({ size = "header" }: { size?: "header" | "footer" }) {
  return (
    <span
      className={cn(
        "block whitespace-nowrap leading-none tracking-[-0.01em]",
        size === "header"
          ? "text-[5.9vw] md:text-[3.4vw] lg:text-[2.1vw]"
          : "text-[8vw] md:text-[6vw] lg:text-[3.85vw]",
      )}
    >
      {site.name.first}
      {/* A space for screen readers and copy-paste; the wordmark itself stays joined. */}
      <span className="sr-only"> </span>
      <span className="text-fg/65">{site.name.last}</span>
    </span>
  );
}
