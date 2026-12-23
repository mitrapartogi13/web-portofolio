"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { site } from "@/data/site";
import { scrollToY } from "@/lib/lenis";
import { clamp, docTop, prefersReducedMotion, subscribeScroll } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import type { Keyboards } from "../keyboard/engine";
import SplitText from "../SplitText";
import Reveal from "../Reveal";
import TechIcon from "../TechIcon";

const { boards } = site.stack;
/** Viewport heights of scroll per keyboard. */
const STEP = 1.15;
/** Physical keys, in the order of the keys on screen. */
const CODES = [..."QWERTASDFGZXCVB"].map((k) => `Key${k}`);

/**
 * Tech stack as three 3D keyboards, one full screen each. Scrolling (or the
 * tabs) slides the next keyboard in and its keys rain down into place. Hover,
 * tap or type to press a key; its name and note appear behind the board.
 * three.js loads once the page is idle, or as soon as the section is near. Until then, and without
 * WebGL, the same tools show as a plain list.
 */
export default function TechStack() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const soundRef = useRef<((down: boolean) => void) | null>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const list = listRef.current;
    if (!track || !canvas || !list) return;
    let engine: Keyboards | null = null;
    let requested = false;
    let gone = false;
    let current = -1;

    const load = async () => {
      requested = true;
      try {
        const { createKeyboards } = await import("../keyboard/engine");
        const mouse = window.matchMedia("(hover: hover)").matches;
        const lists = list.querySelectorAll("ul");
        const made = await createKeyboards(
          canvas,
          boards.map((board, b) => ({
            idle: { name: "Press any key", note: mouse ? "Hover, click, or type Q to B" : "Tap one to see where I use it" },
            keys: board.keys.map((key, i) => ({
              ...key,
              svg: lists[b].children[i].querySelector("svg"),
            })),
          })),
          {
            reduce: prefersReducedMotion(),
            insets: () => ({ top: headRef.current?.offsetHeight ?? 0, bottom: footRef.current?.offsetHeight ?? 0 }),
            onPress: (down) => soundRef.current?.(down),
          },
        );
        if (gone) return made.dispose();
        engine = made;
        engine.setActive(current);
        setReady(true);
      } catch (error) {
        console.warn("3D keyboard unavailable, showing the list instead", error); // the list stays
      }
    };

    // Build the keyboards while the browser is idle after the page has loaded,
    // so the work never lands in the middle of someone's scroll. Scrolling
    // close to the section still starts it right away.
    let idle = 0;
    const whenIdle = () => {
      const run = () => !requested && void load();
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(run, { timeout: 4000 })
        : window.setTimeout(run, 2000);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    const unsubscribe = subscribeScroll((y) => {
      const vh = window.innerHeight;
      const top = docTop(track);
      if (!requested && y > top - 2 * vh) void load();
      const next = y < top - 0.55 * vh ? -1 : clamp(Math.floor((y - top) / (STEP * vh)), 0, boards.length - 1);
      if (next === current) return;
      current = next;
      engine?.setActive(next);
      if (next >= 0) setActive(next);
    });

    // ---- mouse, touch and pen -------------------------------------------------
    const onMove = (e: PointerEvent) => {
      if (!engine || e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      engine.lean(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      const i = engine.pick(e.clientX, e.clientY);
      canvas.dataset.cursor = i >= 0 ? "pointer" : "";
      if (i >= 0) engine.press("hover", i);
      else engine.release("hover");
    };
    const onDown = (e: PointerEvent) => {
      const i = engine?.pick(e.clientX, e.clientY) ?? -1;
      if (i >= 0) engine?.press(`pointer${e.pointerId}`, i);
    };
    // After a tap the label stays, so it can still be read.
    const onUp = (e: PointerEvent) => engine?.release(`pointer${e.pointerId}`, e.pointerType !== "mouse");
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      engine?.release("hover");
      engine?.lean(0, 0);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // ---- physical keyboard, only while a keyboard fills the screen --------------
    const held = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const i = CODES.indexOf(e.code);
      if (i < 0 || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const r = track.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.3 || r.bottom < window.innerHeight * 0.7) return;
      held.add(e.code);
      engine?.press(e.code, i);
    };
    const onKeyUp = (e: KeyboardEvent) => held.delete(e.code) && engine?.release(e.code);
    const onBlur = () => {
      held.forEach((code) => engine?.release(code));
      held.clear();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    const size = new ResizeObserver(() => engine?.resize());
    size.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => engine?.setOnScreen(entry.isIntersecting));
    seen.observe(canvas);

    return () => {
      gone = true;
      window.removeEventListener("load", whenIdle);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      unsubscribe();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      size.disconnect();
      seen.disconnect();
      engine?.dispose();
    };
  }, []);

  // Key clicks: off until asked for; the two small files load then.
  useEffect(() => {
    if (!sound) return;
    const context = new AudioContext();
    const clips: Partial<Record<"press" | "release", AudioBuffer>> = {};
    (["press", "release"] as const).forEach((name) => {
      fetch(`/keyboard/${name}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((b) => context.decodeAudioData(b))
        .then((b) => (clips[name] = b))
        .catch(() => {}); // silent keys are fine
    });
    soundRef.current = (down) => {
      const clip = clips[down ? "press" : "release"];
      if (!clip) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = 0.4;
      source.buffer = clip;
      source.connect(gain).connect(context.destination);
      source.start();
    };
    return () => {
      soundRef.current = null;
      void context.close().catch(() => {});
    };
  }, [sound]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (track) scrollToY(docTop(track) + (i + 0.4) * STEP * window.innerHeight);
  };

  return (
    <section id="stack" className="relative bg-base">
      <div className="px-[5vw] pt-[30vh] md:w-[85vw] lg:w-[60vw] lg:px-[4vw] lg:pt-[30vh]">
        <SplitText lines={site.stack.title} className="text-[9vw] leading-[1.2] md:text-[7vw] lg:text-[5.5vw]" />
        <Reveal
          as="p"
          className="rise mt-[5vw] text-[4.5vw] leading-[1.5] md:w-[75vw] md:text-[2.5vw] lg:mt-[1.5vw] lg:w-[42vw] lg:text-[1.25vw]"
        >
          {site.stack.text}
        </Reveal>
      </div>

      <div ref={trackRef} className="relative" style={{ height: `${(boards.length * STEP + 0.85) * 100}vh` }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <canvas
            ref={canvasRef}
            aria-hidden
            className={cn("absolute inset-0 size-full touch-pan-y transition-opacity duration-500", !ready && "opacity-0")}
          />

          <div ref={headRef} className="pointer-events-none relative pt-[88px] pb-2 text-center lg:pt-[5vw]">
            <p className="text-[3.4vw] text-fg/60 tabular-nums md:text-[2vw] lg:text-[1vw]">
              {String(active + 1).padStart(2, "0")} / {String(boards.length).padStart(2, "0")}
            </p>
            <div className="grid justify-items-center overflow-clip">
              {boards.map((board, i) => (
                <h3
                  key={board.title}
                  aria-hidden={i !== active}
                  className={cn(
                    "col-start-1 row-start-1 text-[8vw] leading-[1.25] tracking-[-0.02em] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:text-[6vw] lg:text-[4vw]",
                    i < active && "-translate-y-full opacity-0",
                    i > active && "translate-y-full opacity-0",
                  )}
                >
                  {board.title}
                </h3>
              ))}
            </div>
          </div>

          {/* The same tools as text: for screen readers, and for everyone until the 3D is ready. */}
          <div ref={listRef} className={ready ? "sr-only" : "relative"}>
            {boards.map((board, b) => (
              <ul
                key={board.title}
                aria-label={board.title}
                className={cn(
                  "mx-auto mt-[8vw] flex max-w-[88vw] flex-wrap justify-center gap-2 md:mt-[5vw] lg:max-w-[60vw] lg:gap-3",
                  !ready && b !== active && "hidden",
                )}
              >
                {board.keys.map((key) => (
                  <li key={key.name} className="flex items-center gap-2 rounded-full border border-fg/15 bg-paper px-4 py-2 text-[15px]">
                    {"icon" in key && <TechIcon name={key.icon} className="size-[1.1em] shrink-0" />}
                    {key.name}
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <div
            ref={footRef}
            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] lg:pb-[2vw]"
          >
            <div role="group" aria-label="Choose a keyboard" className="pointer-events-auto flex rounded-full border border-fg/12 bg-paper p-1">
              {boards.map((board, i) => (
                <button
                  key={board.tab}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => goTo(i)}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-[14px] leading-none transition-colors duration-300 md:px-5 md:text-[15px]",
                    i === active ? "bg-brand text-paper" : "text-fg/70 hover:text-fg",
                  )}
                >
                  {board.tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={sound}
              aria-label="Key sounds"
              onClick={() => setSound((on) => !on)}
              className={cn(
                "pointer-events-auto grid size-11 place-items-center rounded-full border border-fg/12 bg-paper text-fg/70 transition-colors hover:text-fg",
                !ready && "hidden",
              )}
            >
              {sound ? <Volume2 aria-hidden className="size-[18px]" /> : <VolumeX aria-hidden className="size-[18px]" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
