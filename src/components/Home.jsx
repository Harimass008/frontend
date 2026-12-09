import React, { useEffect, useRef, useState } from "react";
import background from "../assets/main.png";
import second from "../assets/second.png";
import logo from "../assets/Logo-mark.png";

/* ============================ Settings ============================ */

const DURATION = "1.62s";   // intro length (once). Bigger = slower
const LOGO_DURATION = "2.6s"; // logo zoom-in / zoom-out (slow, but no mid-animation pause)
const NEXT_PAGE = "/user";  // page opened by the button
const SIDE = "left";        // screen 2 content side: "left" | "right"
const REVEAL_GAP = 0.18;    // seconds between each text block

// Auto zoom (works without a cursor)
const ZOOM_MIN = 1;
const ZOOM_MAX = 1.12;
const ZOOM_TIME = "14s";    // one direction. Bigger = slower

// Cursor zoom + pan (runs on top of the auto zoom)
const BASE_SCALE = 1.05;    // keep >= 1 + 2 * PAN / 100 so edges never show
const ZOOM_RANGE = 0.05;    // extra zoom when the cursor is at the center
const PAN = 1.5;            // max pan in %
const SMOOTH = 0.08;        // 0.04 = very smooth/slow, 0.2 = fast

// Custom cursor
const RING_SMOOTH = 0.18;   // 0.1 = lazy ring, 0.4 = snappy ring
const TRAIL_GAP = 30;       // px of mouse movement between sparkles
const MAX_SPARKLES = 24;    // cap on sparkles alive at once

/* ============================== Styles ============================= */

const css = `
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}

/* Screen 1: every intro animation plays ONCE and holds its final frame */
.lv * { animation-duration: var(--d); animation-iteration-count: 1;
        animation-timing-function: linear; animation-fill-mode: both; }

@keyframes lv-shade  { 0%,20% { opacity: 0 } 60%,100% { opacity: 1 } }
@keyframes lv-ring   { 0%,8%   { stroke-dashoffset: 100; opacity: 0 }
                       12%     { opacity: 1 }
                       38%     { stroke-dashoffset: 0; opacity: 1 }
                       52%     { opacity: .7 }
                       68%,100%{ stroke-dashoffset: -40; opacity: 0 } }
/* Logo starts big behind the title, then slowly settles into its original size */
@keyframes lv-emblem { 0%     { opacity: 0; transform: scale(2.8) }
                       25%    { opacity: 1; transform: scale(2.6) }
                       100%   { opacity: 1; transform: none } }
@keyframes lv-title  { 0%,30%  { opacity: 0; transform: scale(.94); filter: blur(4px) }
                       58%,100%{ opacity: 1; transform: none; filter: blur(0) } }
@keyframes lv-line   { 0%,36%  { opacity: 0; transform: scaleX(0) }
                       54%,100%{ opacity: 1; transform: scaleX(1) } }
@keyframes lv-tag    { 0%,52%  { opacity: 0; transform: translateY(40%) }
                       68%,100%{ opacity: 1; transform: none } }
@keyframes lv-frame  { 0%,16%  { opacity: 0; clip-path: inset(10% 9% 10% 9%); transform: scale(1.06) }
                       54%,100%{ opacity: 1; clip-path: inset(0 0 0 0); transform: none } }
@keyframes lv-sheen  { 0%,60% { opacity: 0 } 78%,100% { opacity: .7 } }

/* Ambient motion that starts after the intro (applied inline, because
   ".lv *" forces one iteration on everything inside screen 1) */
@keyframes bg-zoom   { from { transform: scale(${ZOOM_MIN}) } to { transform: scale(${ZOOM_MAX}) } }
@keyframes lv-float  { 0%,100% { transform: translateY(0) rotate(0deg) }
                       50%     { transform: translateY(-3%) rotate(1.2deg) } }
@keyframes lv-flip   { 0%,60%  { transform: perspective(700px) rotateY(0deg) }
                       82%     { transform: perspective(700px) rotateY(180deg) }
                       100%    { transform: perspective(700px) rotateY(360deg) } }
@keyframes lv-glow   { 0%,100% { opacity: .35; transform: scale(.96) }
                       50%     { opacity: .8;  transform: scale(1.04) } }
@keyframes cue-bob   { 0%,100% { transform: translateY(0) }
                       50%     { transform: translateY(4px) } }

.bgz { will-change: transform; }

/* Screen 2: play once (starts when the section scrolls into view) */
@keyframes fx-mist     { 0% { opacity: 0; transform: translateX(-15%) }
                         30% { opacity: 1 }
                         100% { opacity: .7; transform: translateX(15%) } }
@keyframes fx-ripple   { 0% { opacity: 0; transform: scale(.3) } 40% { opacity: .7 }
                         100% { opacity: 0; transform: scale(1.8) } }
@keyframes fx-particle { 0% { opacity: 0; transform: translateY(0) } 20%,80% { opacity: 1 }
                         100% { opacity: 0; transform: translateY(-100vh) } }
@keyframes fx-sun      { from { opacity: 0 } to { opacity: .7 } }
.fx { will-change: transform, opacity; }

/* Screen 2 text: slide in from the side */
@keyframes tx-left  { from { opacity: 0; transform: translateX(-90px); filter: blur(6px) }
                      to   { opacity: 1; transform: none; filter: blur(0) } }
@keyframes tx-right { from { opacity: 0; transform: translateX(90px);  filter: blur(6px) }
                      to   { opacity: 1; transform: none; filter: blur(0) } }
@keyframes tx-shine { from { background-position: 0% 50% } to { background-position: 200% 50% } }
.rv { will-change: transform, opacity; }
.shine { background-size: 200% auto; animation: tx-shine 4s linear infinite; }

/* Looping animations pause while their section is off screen */
[data-paused="true"] .bgz,
[data-paused="true"] .ambient,
[data-paused="true"] .shine { animation-play-state: paused !important; }

/* Keyboard focus */
.gold-focus:focus-visible { outline: 2px solid #f2c66d; outline-offset: 4px; border-radius: 9999px; }

@media (prefers-reduced-motion: reduce) {
  .fx { display: none !important; }
  .bgz, .ambient, .shine { animation: none !important; }
  .lv * { animation-duration: 1ms !important; animation-delay: 0s !important; }
  .rv { animation: none !important; opacity: 1 !important; transform: none !important; filter: none !important; }
}
`;

// Inline so these beat the ".lv *" rule (which forces 1 iteration)
const BG_ANIM = { animation: `bg-zoom ${ZOOM_TIME} ease-in-out infinite alternate` };
const AMBIENT_AFTER_INTRO = `calc(${DURATION} + 0.4s)`;
const FLOAT_ANIM = { animation: `lv-float 7s ease-in-out calc(${LOGO_DURATION} + 0.15s) infinite` };
const FLIP_ANIM = { animation: `lv-flip 5s ease-in-out calc(${LOGO_DURATION} + 1.5s) infinite both` };
const GLOW_ANIM = { animation: `lv-glow 5s ease-in-out ${AMBIENT_AFTER_INTRO} infinite both` };
const CUE_ANIM = { animation: `cue-bob 1.8s ease-in-out ${AMBIENT_AFTER_INTRO} infinite` };

// Stable style objects (so React never resets the transform the hook writes)
const LAYER_STYLE = { transform: `scale(${BASE_SCALE})` };

const GOLD_TEXT =
  "bg-gradient-to-b from-[#fff3c4] via-[#e9b95a] to-[#a86f1f] bg-clip-text text-transparent";
const LABEL = "mt-10 text-sm tracking-[0.35em] text-[#f2c66d]";
const BODY = "mt-4 font-['Cormorant_Garamond',serif] text-xl italic text-[#fff1cf]";

/* ============================ Static data ========================== */

const MIST = [
  { top: "top-[30%]", dur: 12, delay: 0 },
  { top: "top-[50%]", dur: 16, delay: 1 },
  { top: "top-[68%]", dur: 20, delay: 2 },
];
// Extra items are hidden on small screens to keep phones smooth
const RIPPLES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 17) % 100,
  top: (i * 23) % 90,
  delay: i * 0.4,
  extra: i >= 5,
}));
const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
  extra: i >= 12,
}));

/* ============================== Hooks ============================== */

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Cursor-follow zoom + pan. Writes straight to the DOM (no re-renders) and
// the animation loop stops itself once the movement settles.
function useCursorZoom() {
  const sectionRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const layer = layerRef.current;
    if (!section || !layer) return;
    if (prefersReducedMotion() || window.matchMedia("(pointer: coarse)").matches) return;

    let tx = 0, ty = 0, ts = BASE_SCALE; // target
    let x = 0, y = 0, s = BASE_SCALE;    // current
    let raf = 0;
    let rect = null;                     // cached, so moving never forces layout

    const tick = () => {
      x += (tx - x) * SMOOTH;
      y += (ty - y) * SMOOTH;
      s += (ts - s) * SMOOTH;
      layer.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${s})`;
      const settled =
        Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const invalidate = () => { rect = null; };

    const onMove = (e) => {
      rect ||= section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;  // -1 .. 1
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;  // -1 .. 1
      const d = Math.min(1, Math.hypot(nx, ny));                    // 0 center, 1 edge
      tx = -nx * PAN;
      ty = -ny * PAN;
      ts = BASE_SCALE + ZOOM_RANGE * (1 - d); // center = zoom in, edge = zoom out
      start();
    };
    const onLeave = () => {
      tx = 0; ty = 0; ts = BASE_SCALE;
      start();
    };

    section.addEventListener("mousemove", onMove, { passive: true });
    section.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      cancelAnimationFrame(raf);
    };
  }, []);

  return [sectionRef, layerRef];
}

// Becomes true the first time the element is visible, then stays true.
function useInView(ref, threshold = 0.25) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

// Pauses looping animations while the section is off screen (DOM only, no re-render).
function usePauseOffscreen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.paused = String(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/* ============================== Cursor ============================= */

/* Custom cursor: gold dot + trailing ring.
   - ring grows and shows a label over links / buttons (data-cursor="LABEL")
   - ring shrinks when pressed, and a petal burst plays on click
   - gold sparkles trail behind the mouse
   Only active on mouse / trackpad devices. Updated directly in the DOM,
   so React never re-renders while the mouse moves. */
export function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current, ring = ringRef.current, label = labelRef.current;
    if (!dot || !ring || !label) return;

    const reduced = prefersReducedMotion();
    const html = document.documentElement;
    html.classList.add("cur-on");

    const p = { x: 0, y: 0 };  // pointer
    const r = { x: 0, y: 0 };  // ring (smoothed)
    let seen = false, raf = 0, lastX = 0, lastY = 0, alive = 0, lastTarget = null;
    const both = [dot, ring];
    const setClass = (name, on) => both.forEach((el) => el.classList.toggle(name, on));

    const tick = () => {
      r.x += (p.x - r.x) * (reduced ? 1 : RING_SMOOTH);
      r.y += (p.y - r.y) * (reduced ? 1 : RING_SMOOTH);
      ring.style.transform = `translate3d(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px, 0)`;
      raf = Math.abs(p.x - r.x) > 0.1 || Math.abs(p.y - r.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };

    // Small gold dot that drifts down and fades
    const sparkle = (x, y) => {
      if (alive >= MAX_SPARKLES) return;
      alive++;
      const s = document.createElement("span");
      const size = 2 + Math.random() * 3;
      Object.assign(s.style, {
        position: "fixed", left: "0", top: "0", zIndex: "9998", pointerEvents: "none",
        width: `${size}px`, height: `${size}px`, borderRadius: "9999px",
        background: "#ffe39a", boxShadow: "0 0 8px 2px rgba(255,201,77,.6)",
      });
      document.body.appendChild(s);
      const dx = (Math.random() - 0.5) * 24, dy = 12 + Math.random() * 20;
      s.animate(
        [
          { opacity: 0.9, transform: `translate3d(${x}px, ${y}px, 0) scale(1)` },
          { opacity: 0, transform: `translate3d(${x + dx}px, ${y + dy}px, 0) scale(.2)` },
        ],
        { duration: 700 + Math.random() * 400, easing: "ease-out" }
      ).onfinish = () => { s.remove(); alive--; };
    };

    // Petals fly outward on click
    const burst = (x, y) => {
      const frag = document.createDocumentFragment();
      const petals = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const el = document.createElement("span");
        Object.assign(el.style, {
          position: "fixed", left: "0", top: "0", zIndex: "9998", pointerEvents: "none",
          width: "4px", height: "10px", borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%",
          background: "linear-gradient(#fff3c4,#c58a2c)",
        });
        frag.appendChild(el);
        petals.push({ el, a });
      }
      document.body.appendChild(frag);
      petals.forEach(({ el, a }) => {
        const d = 30 + Math.random() * 14;
        const rot = (a * 180) / Math.PI + 90;
        el.animate(
          [
            { opacity: 1, transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(1)` },
            { opacity: 0, transform: `translate3d(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d}px, 0) rotate(${rot}deg) scale(.3)` },
          ],
          { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }
        ).onfinish = () => el.remove();
      });
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (!seen) {
        seen = true;
        r.x = p.x; r.y = p.y; lastX = p.x; lastY = p.y;
        setClass("cur-show", true);
      }
      dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      if (!raf) raf = requestAnimationFrame(tick);

      if (!reduced && Math.hypot(p.x - lastX, p.y - lastY) > TRAIL_GAP) {
        lastX = p.x; lastY = p.y;
        sparkle(p.x, p.y);
      }
    };

    const onOver = (e) => {
      if (e.target === lastTarget) return; // skip repeated work on the same element
      lastTarget = e.target;
      const el = e.target instanceof Element ? e.target.closest("a, button, [data-cursor]") : null;
      setClass("cur-link", !!el);
      label.textContent = el ? el.dataset.cursor || "" : "";
    };
    const onDown = () => setClass("cur-down", true);
    const onUp = () => setClass("cur-down", false);
    const onClick = (e) => { if (!reduced) burst(e.clientX, e.clientY); };
    const onLeave = () => setClass("cur-show", false);
    const onEnter = () => { if (seen) setClass("cur-show", true); };

    const passive = { passive: true };
    window.addEventListener("pointermove", onMove, passive);
    window.addEventListener("pointerover", onOver, passive);
    window.addEventListener("pointerdown", onDown, passive);
    window.addEventListener("pointerup", onUp, passive);
    window.addEventListener("click", onClick, passive);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("click", onClick);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      cancelAnimationFrame(raf);
      html.classList.remove("cur-on");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true">
      <div ref={ringRef} className="cur-root">
        <div className="cur-ring">
          <span ref={labelRef} className="cur-label" />
        </div>
      </div>
      <div ref={dotRef} className="cur-root">
        <div className="cur-dot" />
      </div>
    </div>
  );
}

/* ============================ Components =========================== */

// Slides a block in from the side. i = order number (for the stagger).
function Reveal({ i = 0, run, as: Tag = "div", className = "", children }) {
  return (
    <Tag
      className={`rv ${className}`}
      style={{
        animation: `tx-${SIDE} 1.1s cubic-bezier(.2,.8,.2,1) ${(i * REVEAL_GAP + 0.3).toFixed(2)}s 1 both`,
        animationPlayState: run,
      }}
    >
      {children}
    </Tag>
  );
}

function Divider({ children }) {
  return (
    <div className="relative flex w-[48cqw] items-center justify-center [animation-name:lv-line]">
      <span className="h-[0.25cqw] flex-1 bg-gradient-to-r from-transparent to-[#f2c66d]" />
      <span className="mx-[0.5cqw] flex justify-center">{children}</span>
      <span className="h-[0.25cqw] flex-1 bg-gradient-to-l from-transparent to-[#f2c66d]" />
    </div>
  );
}

/* ============================== Page =============================== */

export default function Home() {
  const [homeRef, homeLayer] = useCursorZoom();
  const [exploreRef, exploreLayer] = useCursorZoom();
  const inView = useInView(exploreRef);
  const state = inView ? "running" : "paused";
  usePauseOffscreen(homeRef);
  usePauseOffscreen(exploreRef);

  return (
    <main className="w-full max-w-full overflow-x-hidden bg-black">
      <style>{css}</style>

      {/* ===== Screen 1: intro animation (plays once) ===== */}
      <section
        ref={homeRef}
        aria-label="Lemora Vanam"
        className="lv relative flex h-screen w-full items-center justify-center overflow-hidden bg-black"
        style={{ "--d": DURATION }}
      >
        {/* shared gold gradient */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <linearGradient id="lv-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3c4" />
              <stop offset="1" stopColor="#c58a2c" />
            </linearGradient>
          </defs>
        </svg>

        {/* OUTER: cursor zoom + pan */}
        <div ref={homeLayer} className="absolute inset-0 will-change-transform" style={LAYER_STYLE}>
          {/* INNER: auto zoom in / out */}
          <div className="bgz h-full w-full" style={BG_ANIM}>
            <img
              src={background}
              alt=""
              decoding="async"
              fetchPriority="high"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-0 [animation-name:lv-shade]"
          style={{
            background:
              "radial-gradient(ellipse 38% 36% at 54% 45%, rgba(0,15,20,0.7), transparent), linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,10,8,0.18) 45%, rgba(0,10,8,0.6) 100%)",
          }}
        />

        <div className="pointer-events-none relative aspect-[553/308] w-[min(100%,179vh)] shrink-0 [container-type:inline-size]">
          {/* golden light ring */}
          <svg
            viewBox="0 0 553 308"
            className="absolute inset-0 h-full w-full drop-shadow-[0_0_6px_#ffc94d]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M255 245 C340 262 418 190 416 125 C414 65 375 35 305 48"
              pathLength="100"
              strokeDasharray="100 100"
              stroke="#ffe39a"
              strokeWidth="3"
              strokeLinecap="round"
              className="[animation-name:lv-ring]"
            />
          </svg>

          {/* logo + text */}
          <div className="absolute left-[54%] top-[21%] flex w-[60cqw] -translate-x-1/2 flex-col items-center fx-text-glow">
            {/* soft breathing glow behind the title (after the intro) */}
            <span
              aria-hidden="true"
              className="ambient absolute inset-x-[8%] top-[22%] h-[55%] rounded-full bg-[radial-gradient(ellipse,rgba(255,201,77,0.22),transparent_70%)] blur-xl"
              style={GLOW_ANIM}
            />

            <h1 className="relative z-10 mt-[0.8cqw] whitespace-nowrap drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] fx-text-shadow [animation-name:lv-title]">
              <span className={`${GOLD_TEXT} font-['Cinzel',serif] text-[5.6cqw] font-bold leading-none`}>
                LEMORA VANAM
              </span>
            </h1>

            {/* logo sits centred between the title and the tagline */}
            <div className="relative z-0 my-[0.8cqw]">
              <Divider>
                <div
                  className="relative z-10 flex items-center justify-center will-change-transform [animation-name:lv-emblem]"
                  style={{ animationDuration: LOGO_DURATION, animationTimingFunction: "ease-out" }}
                >
                  {/* gentle float (after the intro) */}
                  <div className="ambient relative" style={FLOAT_ANIM}>
                    {/* two faces keep the logo looking correct through the flip */}
                    <div
                      className="ambient relative w-fit [transform-style:preserve-3d]"
                      style={FLIP_ANIM}
                    >
                      <img
                        src={logo}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        decoding="async"
                        className="block h-[7cqw] max-h-[120px] w-auto select-none drop-shadow-[0_0_24px_rgba(255,201,77,0.55)] [backface-visibility:hidden]"
                      />
                      <img
                        src={logo}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        decoding="async"
                        className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_0_24px_rgba(255,201,77,0.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                      />
                    </div>
                  </div>
                </div>
              </Divider>
            </div>

            <p className="relative z-10 whitespace-nowrap font-['Cormorant_Garamond',serif] text-[3cqw] font-semibold italic text-[#fff1cf] drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] fx-text-shadow [animation-name:lv-tag]">
              Nourishment for Every Generation
            </p>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent px-6 py-5 text-xs tracking-[0.25em] text-[#fff1cf]">
          <span>ANCIENT • MYSTERY • NATURE</span>
          <a href="#explore" data-cursor="SCROLL" className="gold-focus">
            SCROLL TO EXPLORE{" "}
            <span aria-hidden="true" className="ambient inline-block" style={CUE_ANIM}>↓</span>
          </a>
        </div>
      </section>

      {/* ===== Screen 2: content (effects play once on scroll-in) ===== */}
      <section
        id="explore"
        ref={exploreRef}
        className="relative flex min-h-screen w-full min-w-0 items-center overflow-hidden px-6 py-20 md:px-20"
      >
        {/* OUTER: cursor zoom + pan */}
        <div ref={exploreLayer} className="absolute inset-0 will-change-transform" style={LAYER_STYLE}>
          {/* INNER: auto zoom in / out (lazy image = same look as bg-cover bg-center) */}
          <div className="bgz h-full w-full" style={BG_ANIM}>
            <img
              src={second}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        {/* dark overlay: always darker on the text side */}
        <div
          className={`pointer-events-none absolute inset-0 ${
            SIDE === "right" ? "bg-gradient-to-l" : "bg-gradient-to-r"
          } from-black/90 via-black/65 to-black/20`}
        />

        {/* decorative effects (hidden from assistive tech) */}
        <div aria-hidden="true">
          {/* mist (once) */}
          {MIST.map(({ top, dur, delay }) => (
            <div
              key={top}
              className={`fx pointer-events-none absolute inset-x-0 ${top} h-32 rounded-full bg-white/10 blur-3xl`}
              style={{
                animation: `fx-mist ${dur}s ease-in-out ${delay}s 1 both`,
                animationPlayState: state,
              }}
            />
          ))}

          {/* water ripples (once) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5">
            {RIPPLES.map(({ left, top, delay, extra }, i) => (
              <span
                key={i}
                className={`fx absolute h-3 w-16 rounded-[50%] border border-cyan-100/60 opacity-0 ${
                  extra ? "hidden sm:block" : ""
                }`}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  animation: `fx-ripple 4s ease-out ${delay}s 1 both`,
                  animationPlayState: state,
                }}
              />
            ))}
          </div>

          {/* gold particles (once) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {PARTICLES.map(({ left, dur, delay, extra }, i) => (
              <span
                key={i}
                className={`fx absolute bottom-0 h-1 w-1 rounded-full bg-[#ffe39a] opacity-0 shadow-[0_0_8px_2px_#ffc94d] ${
                  extra ? "hidden md:block" : ""
                }`}
                style={{
                  left: `${left}%`,
                  animation: `fx-particle ${dur}s linear ${delay}s 1 both`,
                  animationPlayState: state,
                }}
              />
            ))}
          </div>

          {/* sunlight (fades in once, then holds) */}
          <div
            className="fx pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(255,205,110,0.6),transparent_45%)]"
            style={{ animation: "fx-sun 3s ease-out 1 both", animationPlayState: state }}
          />
        </div>

        {/* content: slides in from the side, one block after another */}
        <div className={`relative max-w-2xl text-white ${SIDE === "right" ? "ml-auto" : ""}`}>
          <Reveal i={0} run={state} as="span" className="block text-sm tracking-[0.35em] text-[#f2c66d]">
            ✦ NOURISHMENT FOR EVERY GENERATION ✦
          </Reveal>

          <Reveal i={1} run={state} as="h2" className="mt-6 font-['Cinzel',serif] text-5xl font-bold leading-tight md:text-7xl">
            LEMORA
            <br />
            <span
              className="shine bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(90deg,#a86f1f,#fff3c4,#e9b95a,#a86f1f)" }}
            >
              VANAM
            </span>
          </Reveal>

          <Reveal i={2} run={state} as="p" className="mt-6 max-w-lg font-['Cormorant_Garamond',serif] text-2xl italic text-[#fff1cf]">
            A journey towards better everyday nutrition, wellness and healthy
            living. Discover a nutritional experience designed around the
            diverse needs of modern families.
          </Reveal>

          <Reveal i={3} run={state} as="h3" className={LABEL}>ABOUT US</Reveal>
          <Reveal i={4} run={state} as="p" className={BODY}>
            At Lemora Vanam, we believe that good nutrition is an essential part of everyday wellness. Every individual has different nutritional needs depending on their age, lifestyle and daily activities.
          </Reveal>
          <Reveal i={5} run={state} as="p" className={BODY}>
            Our vision is to make nutritional wellness accessible and convenient for people across different stages of life, from growing children to active adults and senior citizens.
          </Reveal>

          <Reveal i={6} run={state} as="h3" className={LABEL}>OUR MISSION</Reveal>
          <Reveal i={7} run={state} as="p" className={BODY}>
            To encourage better nutritional habits through thoughtfully developed nutritional products.
          </Reveal>

          <Reveal i={8} run={state} as="h3" className={LABEL}>OUR VISION</Reveal>
          <Reveal i={9} run={state} as="p" className={BODY}>
            To become a trusted name in everyday nutrition.
          </Reveal>

          <Reveal i={10} run={state}>
            <a
              href={NEXT_PAGE}
              data-cursor="GO"
              className="gold-focus group relative mt-10 inline-block overflow-hidden rounded-full border border-[#f2c66d] px-8 py-4 text-[#fff1cf] transition duration-300 ease-out hover:-translate-y-1 hover:bg-[#f2c66d] hover:text-black hover:shadow-[0_8px_28px_-6px_rgba(242,198,109,0.6)] active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {/* light sweep on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[200%] motion-reduce:hidden"
              />
              <span className="relative">
                Begin Your Family Wellness{" "}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1 motion-reduce:transition-none"
                >
                  ↗
                </span>
              </span>
            </a>
          </Reveal>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap justify-between gap-2 px-6 py-5 text-xs tracking-[0.25em] text-[#fff1cf] md:px-20"
        >
          <span>ANCIENT • MYSTERY • NATURE</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>
    </main>
  );
}