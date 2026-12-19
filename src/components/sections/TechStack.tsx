"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { site } from "@/data/site";
import { prefersReducedMotion } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import type { Keyboards } from "../keyboard/engine";
import SplitText from "../SplitText";
import Reveal from "../Reveal";
import TechIcon from "../TechIcon";

const { boards } = site.stack;
/** Physical keys, in the order of the keys on screen. */
const CODES = [..."QWERTASDFGZXCVB"].map((k) => `Key${k}`);
const tabId = (i: number) => `stack-tab-${i}`;

// WebGL support, checked once on the client. The server (and the first
// client render) assume none, so the list shows until we know better.
let webgl: boolean | undefined;
const hasWebGL = () => {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
};
const noSubscribe = () => () => {};

/**
 * Tech stack as three interactive 3D keyboards in one normal-height section
 * (no pinned scroll). The tabs switch boards; hover, tap or type Q to B to
 * press a key, and its name and note appear behind the board.
 * three.js loads once the page is idle, or as soon as the section is near.
 * Until it is ready, and wherever WebGL is missing, the same tools show as a
 * list; the canvas only takes room when a keyboard is going to render.
 */
export default function TechStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Keyboards | null>(null);
  const activeRef = useRef(0);
  const soundRef = useRef<((down: boolean) => void) | null>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sound, setSound] = useState(false);
  const canRender = useSyncExternalStore(noSubscribe, hasWebGL, () => false);
  const mode = !canRender || failed ? "list" : ready ? "3d" : "pending";

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const list = listRef.current;
    if (!canRender || !section || !canvas || !list) return;
    let engine: Keyboards | null = null;
    let requested = false;
    let gone = false;
    let visible = false;
    let shown = false;

    // Keys rain down the first time the keyboard is actually seen.
    const show = () => {
      if (!engine || !visible || shown) return;
      shown = true;
      engine.setActive(activeRef.current);
    };

    const load = async () => {
      if (requested) return;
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
            insets: () => ({ top: 0, bottom: 0 }),
            onPress: (down) => soundRef.current?.(down),
          },
        );
        if (gone) return made.dispose();
        engine = engineRef.current = made;
        engine.setOnScreen(visible);
        show();
        setReady(true);
      } catch (error) {
        console.warn("3D keyboard unavailable, showing the list instead", error);
        if (!gone) setFailed(true);
      }
    };

    // Build the keyboards while the browser is idle after the page has loaded,
    // so the work never lands in the middle of someone's scroll. Coming close
    // to the section (two screens away) still starts it right away.
    let idle = 0;
    const whenIdle = () => {
      const run = () => void load();
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(run, { timeout: 4000 })
        : window.setTimeout(run, 2000);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && void load(), {
      rootMargin: "200% 0px",
    });
    near.observe(section);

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

    // ---- physical keyboard, only while the keyboard is in the middle of the screen ----
    const held = new Set<string>();
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const i = CODES.indexOf(e.code);
      if (!engine || i < 0 || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const r = canvas.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.bottom < window.innerHeight * 0.4) return;
      held.add(e.code);
      engine.press(e.code, i);
    };
    const onKeyUp = (e: globalThis.KeyboardEvent) => held.delete(e.code) && engine?.release(e.code);
    const onBlur = () => {
      held.forEach((code) => engine?.release(code));
      held.clear();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    const size = new ResizeObserver(() => engine?.resize());
    size.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      engine?.setOnScreen(visible);
      show();
    });
    seen.observe(canvas);

    return () => {
      gone = true;
      window.removeEventListener("load", whenIdle);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      near.disconnect();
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
      engineRef.current = null;
    };
  }, [canRender]);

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

  /** Show board i. Only the tabs and their arrow keys call this; the page never scrolls. */
  const select = (i: number) => {
    activeRef.current = i;
    setActive(i);
    engineRef.current?.setActive(i);
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = boards.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus({ preventScroll: true });
  };

  return (
    <section ref={sectionRef} id="stack" className="relative bg-base py-[15vw] md:py-[10vw] lg:py-[7vw]">
      <div className="px-[5vw] lg:px-[4vw]">
        <SplitText lines={site.stack.title} className="text-[9vw] leading-[1.2] md:text-[7vw] lg:text-[5.5vw]" />
        <Reveal
          as="p"
          className="rise mt-[5vw] text-[4.5vw] leading-[1.5] text-fg/75 md:w-[75vw] md:text-[2.5vw] lg:mt-[1.5vw] lg:w-[42vw] lg:text-[1.25vw]"
        >
          {site.stack.text}
        </Reveal>

        <div className="mt-[8vw] flex flex-wrap items-center gap-2 md:mt-[5vw] lg:mt-[3vw]">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Tech stack"
            onKeyDown={onTabKey}
            className="flex max-w-full flex-wrap gap-2"
          >
            {boards.map((board, i) => (
              <button
                key={board.tab}
                id={tabId(i)}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="stack-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  "rounded-full border px-4 py-2.5 text-[14px] leading-none whitespace-nowrap transition-colors duration-(--dur-micro) ease-(--ease-standard) md:px-5 md:text-[15px]",
                  i === active ? "border-brand bg-brand text-paper" : "border-fg/12 bg-paper text-fg/70 hover:text-fg",
                )}
              >
                {board.tab}
              </button>
            ))}
          </div>
          {mode === "3d" && (
            <button
              type="button"
              aria-pressed={sound}
              aria-label="Key sounds"
              onClick={() => setSound((on) => !on)}
              className="grid size-11 place-items-center rounded-full border border-fg/12 bg-paper text-fg/70 transition-colors duration-(--dur-micro) ease-(--ease-standard) hover:text-fg"
            >
              {sound ? <Volume2 aria-hidden className="size-[18px]" /> : <VolumeX aria-hidden className="size-[18px]" />}
            </button>
          )}
        </div>
      </div>

      <div id="stack-panel" role="tabpanel" aria-labelledby={tabId(active)} className="mt-[6vw] md:mt-[4vw] lg:mt-[2.5vw]">
        <h3
          key={active}
          className="px-[5vw] text-[7vw] leading-[1.25] tracking-[-0.02em] motion-safe:animate-[fade-in_280ms_cubic-bezier(0.2,0,0,1)_both] md:text-[4.5vw] lg:px-[4vw] lg:text-[2.5vw]"
        >
          {boards[active].title}
        </h3>

        {/* One cell: the list and the canvas sit on top of each other. The cell
            only reserves the keyboard's height while one is going to render. */}
        <div className={cn("grid", mode !== "list" && "min-h-[72vw] md:min-h-[55vw] lg:min-h-[min(36vw,560px)]")}>
          {/* The same tools as text: for screen readers, and for everyone until
              (or unless) the 3D is ready. The engine prints the logos from here. */}
          <div
            ref={listRef}
            className={cn(
              "col-start-1 row-start-1 px-[5vw] lg:px-[4vw]",
              mode === "3d" ? "sr-only" : "relative z-10 self-center",
            )}
          >
            {boards.map((board, b) => (
              <ul
                key={board.title}
                aria-label={board.title}
                hidden={b !== active}
                className="mt-[5vw] flex max-w-[60rem] flex-wrap gap-2 motion-safe:animate-[fade-in_280ms_cubic-bezier(0.2,0,0,1)_both] md:mt-[3vw] lg:mt-[1.5vw] lg:gap-3"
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

          {/* Absolute, so the canvas's own pixel size never feeds back into the row height. */}
          <div className={cn("relative col-start-1 row-start-1", mode === "list" && "hidden")}>
            <canvas
              ref={canvasRef}
              aria-hidden
              className={cn(
                "absolute inset-0 size-full touch-pan-y transition-opacity duration-(--dur-reveal) ease-(--ease-standard)",
                mode === "pending" && "opacity-0",
              )}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
