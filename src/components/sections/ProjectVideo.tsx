"use client";

import { useEffect, useRef } from "react";
import type { ProjectVideo as ProjectVideoData } from "@/lib/content/types";

/** Start when at least half the video is visible. */
const PLAY_AT = 0.5;
/**
 * Pause only once it is mostly out of view. The gap between the two thresholds stops
 * small scrolls near the edge from repeatedly toggling playback.
 */
const PAUSE_BELOW = 0.2;

/* ---------------------------------------------------------------------------
 * Page-wide coordinator: only one video plays at a time.
 * When several are visible (e.g. side by side), the first in page order plays;
 * when it ends or scrolls away, the next visible one starts. A video the viewer
 * starts manually pauses whichever one is playing.
 * ------------------------------------------------------------------------- */
interface Player {
  el: HTMLVideoElement;
  /** In view (≥ PLAY_AT) and allowed to autoplay (not user-paused / finished / opted out). */
  canAutoPlay: () => boolean;
  start: () => void;
  stop: () => void;
  /** Called by the shared observer with the latest visible ratio. */
  onVisibility: (ratio: number) => void;
  /** Auto-started and now less than half visible: may hand over to a better-placed video. */
  canYield: () => boolean;
}
const players = new Set<Player>();

function inPageOrder(list: Player[]) {
  return list.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

/**
 * Start the first eligible visible video, unless one is already playing.
 * Exception: in a swipeable row the previous video can stay slightly in view, so an
 * auto-started video that is now less than half visible gives way to one that is in view.
 * (A video the viewer started themselves is never interrupted this way.)
 */
function scheduleNext() {
  const all = inPageOrder([...players]);
  const next = all.find((p) => p.canAutoPlay());
  const playing = all.find((p) => !p.el.paused);
  if (playing) {
    if (!next || !playing.canYield()) return;
    playing.stop();
  }
  next?.start();
}

/**
 * Pick the next video once the current round of visibility changes has settled. Coalescing
 * matters: side-by-side videos enter the viewport together, and deciding after the first
 * update alone could start video 2 before video 1 is known to be visible. The short delay
 * also lets pause() calls from the same round take effect first.
 */
let scheduled = false;
function queueScheduleNext() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    scheduleNext();
  }, 0);
}

/** One observer for every video, so simultaneous changes arrive (and are applied) together. */
let sharedObserver: IntersectionObserver | null = null;
const byElement = new WeakMap<Element, Player>();
function observe(player: Player) {
  sharedObserver ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => byElement.get(e.target)?.onVisibility(e.intersectionRatio));
      queueScheduleNext();
    },
    { threshold: [0, PAUSE_BELOW, PLAY_AT, 1] },
  );
  byElement.set(player.el, player);
  sharedObserver.observe(player.el);
}
function unobserve(player: Player) {
  sharedObserver?.unobserve(player.el);
  byElement.delete(player.el);
}

/**
 * Project footage that plays silently when scrolled into view and pauses when scrolled away.
 * - Starts muted (browsers only allow muted autoplay); the viewer can unmute with the controls.
 * - Never autoplays before the viewer reaches it, and resumes where it left off (no restarts).
 * - A manual pause is respected: it won't auto-resume until the viewer presses play again.
 * - Once it has finished it doesn't auto-replay; the viewer can replay with the controls.
 * - Only one video plays at a time across the page (see coordinator above).
 * - Skipped for prefers-reduced-motion and data-saver users (they can still press play).
 */
export function ProjectVideo({ video, title, tone = "dark" }: { video: ProjectVideoData; title: string; tone?: "dark" | "light" }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // React doesn't reliably reflect the `muted` prop to the DOM attribute, so set it directly.
    el.muted = true;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const autoplayAllowed = !reduceMotion && !saveData && "IntersectionObserver" in window;

    let visible = false;
    let userPaused = false; // viewer pressed pause: don't auto-resume
    let finished = false; // played to the end: don't auto-replay
    // play/pause events fire asynchronously, so each automatic action leaves a one-shot
    // marker that its event handler consumes; any other play/pause came from the viewer.
    let expectAutoPlay = false;
    let expectAutoPause = false;
    let lastRatio = 0;
    let autoStarted = false; // current playback was started by the coordinator, not the viewer

    const player: Player = {
      el,
      canAutoPlay: () => autoplayAllowed && visible && !userPaused && !finished && el.paused,
      start: () => {
        autoStarted = true;
        expectAutoPlay = true;
        el.play().catch(() => {
          // Browser refused autoplay (strict policy): leave playback to the viewer.
          expectAutoPlay = false;
        });
      },
      stop: () => {
        if (el.paused) return;
        expectAutoPause = true;
        el.pause();
      },
      canYield: () => autoStarted && lastRatio < PLAY_AT,
      onVisibility: (ratio) => {
        lastRatio = ratio;
        if (ratio >= PLAY_AT) visible = true;
        else if (ratio < PAUSE_BELOW) {
          visible = false;
          player.stop();
        }
        // Between the thresholds: keep the current state (avoids flicker at the edge).
      },
    };
    players.add(player);

    const onPause = () => {
      if (expectAutoPause) {
        expectAutoPause = false;
        return;
      }
      if (!el.ended) userPaused = true;
    };
    const onPlay = () => {
      if (expectAutoPlay) {
        expectAutoPlay = false;
        return;
      }
      // Viewer pressed play (or replay): this one takes over; pause any other playing video.
      autoStarted = false;
      userPaused = false;
      finished = false;
      players.forEach((p) => p !== player && p.stop());
    };
    const onEnded = () => {
      finished = true;
      queueScheduleNext(); // hand over to the next visible video
    };

    el.addEventListener("pause", onPause);
    el.addEventListener("play", onPlay);
    el.addEventListener("ended", onEnded);

    if (autoplayAllowed) observe(player);

    return () => {
      unobserve(player);
      players.delete(player);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("ended", onEnded);
    };
  }, [video.src]);

  // Player takes the footage's shape (from the poster frame): wide stays full width,
  // vertical phone footage is shown as a centred portrait player.
  const w = video.poster?.width ?? 16;
  const h = video.poster?.height ?? 9;
  const portrait = h > w;

  return (
    <figure className={portrait ? "mx-auto w-full max-w-[380px]" : undefined}>
      <div
        className={`relative overflow-hidden rounded-sm bg-navy-900 ${tone === "dark" ? "shadow-lift ring-1 ring-white/10" : "shadow-card ring-1 ring-concrete-200"}`}
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full bg-black object-contain"
          controls
          muted
          playsInline
          // With a poster, nothing downloads until the video is about to play (lazy); without one, fetch just metadata.
          preload={video.poster ? "none" : "metadata"}
          poster={video.poster?.src}
          aria-label={title}
          width={video.poster?.width ?? 1280}
          height={video.poster?.height ?? 720}
        >
          <source src={video.src} type="video/mp4" />
          <p className="p-6 text-white">
            Your browser can&apos;t play this video.{" "}
            <a href={video.src} className="underline">
              Download it instead
            </a>
            .
          </p>
        </video>
      </div>
      <figcaption className={tone === "dark" ? "mt-4 text-sm text-white/65" : "mt-3 text-sm text-concrete-600"}>
        {title}. Plays silently when in view; use the controls to unmute, pause or replay.
      </figcaption>
    </figure>
  );
}
