import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import profilePhoto from "../assets/profile.png"; // profile icon image (unchanged)
import logo from "../assets/logo.png";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ======================================================================
   1. SETTINGS
   ====================================================================== */

const PLAN = { name: "Lemora Premium Membership", amount: 999, period: "/ Year" };
const REFERRAL_PAGE = "/referral";
const ACCOUNT_PAGE = "/account";

// Pointer effect tuning
const BASE_SCALE = 1.1, ZOOM_RANGE = 0.1, PAN = 3, SMOOTH = 0.08, GLOW = 180;

const BENEFITS = [
  "Access to product information",
  "Personalized wellness questionnaire",
  "Nutrition-related product guidance",
  "Member account access",
  "Purchase code access after approval",
];

const TERMS = [
  "Membership details and validity",
  "Payment confirmation conditions",
  "Subscription terms",
  "Refund and cancellation policy",
  "Purchase code approval process",
  "Privacy and user information policy",
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* ======================================================================
   2. 3D BACKGROUND: STYLES + DATA
   ====================================================================== */

/* Classes prefixed "s3-" belong to the 3D scene only, so nothing here can clash with
   your global CSS / Tailwind animations (amb, amb-hide, fx, animate-* ... all unchanged).
   .s3-paused is set on <main> while the browser tab is hidden. */
const SCENE_CSS = `
@keyframes s3-bob      { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-26px) } }
@keyframes s3-spin     { from { transform: rotateX(-16deg) rotateY(0) } to { transform: rotateX(-16deg) rotateY(360deg) } }
@keyframes s3-tumble   { from { transform: rotateX(0) rotateY(0) } to { transform: rotateX(360deg) rotateY(360deg) } }
@keyframes s3-grid     { from { background-position: 0 0 } to { background-position: 0 64px } }
@keyframes s3-sun      { 0%,100% { opacity: .7; scale: 1 } 50% { opacity: 1; scale: 1.12 } }

.s3-scene { perspective: 1100px; perspective-origin: 50% 42%; }
.s3-3d    { transform-style: preserve-3d; }
.s3-world { will-change: transform; }

/* moving perspective floor */
.s3-floor {
  position: absolute; left: -60%; width: 220%; top: 50%; height: 150%;
  transform-origin: 50% 0; transform: rotateX(72deg);
  background-image:
    linear-gradient(rgba(241,200,100,.34) 1px, transparent 1px),
    linear-gradient(90deg, rgba(241,200,100,.34) 1px, transparent 1px);
  background-size: 64px 64px;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
  animation: s3-grid 3.2s linear infinite;
}

/* glowing triangle: gold fill + dark inner cut-out = outlined triangle (flat, spins in 3D) */
.s3-tri { position: relative; width: 110px; height: 100px; }
.s3-tri i { position: absolute; clip-path: polygon(50% 0, 0 100%, 100% 100%); }
.s3-tri i:nth-child(1) {
  inset: 0;
  background: linear-gradient(180deg, #fff3c4 0%, #e0a73a 55%, #9a6d1f 100%);
  opacity: .9;
  filter: drop-shadow(0 0 10px rgba(255,200,90,.5));
}
.s3-tri i:nth-child(2) {
  inset: 26px 20px 9px;
  background: linear-gradient(180deg, rgba(10,36,29,.92), rgba(5,18,14,.96));
}

/* glass cube with glowing edges */
.s3-cube { position: relative; width: 60px; height: 60px; }
.s3-cube i {
  position: absolute; inset: 0;
  border: 1px solid rgba(252,211,77,.7);
  background: linear-gradient(135deg, rgba(252,211,77,.16), rgba(252,211,77,.02));
  box-shadow: inset 0 0 14px rgba(252,211,77,.25);
}
.s3-cube i:nth-child(1) { transform: translateZ(30px); }
.s3-cube i:nth-child(2) { transform: rotateY(90deg)  translateZ(30px); }
.s3-cube i:nth-child(3) { transform: rotateY(180deg) translateZ(30px); }
.s3-cube i:nth-child(4) { transform: rotateY(270deg) translateZ(30px); }
.s3-cube i:nth-child(5) { transform: rotateX(90deg)  translateZ(30px); }
.s3-cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(30px); }

/* gyroscope: three great circles forming a sphere */
.s3-gyro { position: relative; width: 460px; height: 460px; }
.s3-gyro i {
  position: absolute; inset: 0; border-radius: 50%;
  border: 1px solid rgba(252,211,77,.32);
  box-shadow: 0 0 18px rgba(252,211,77,.12), inset 0 0 18px rgba(252,211,77,.08);
}
.s3-gyro i:nth-child(1) { transform: rotateY(0deg); }
.s3-gyro i:nth-child(2) { transform: rotateY(60deg); }
.s3-gyro i:nth-child(3) { transform: rotateY(120deg); }

/* ---- logo: big, flips in, floats, glows ---- */
@keyframes lg-flip  { 0% { opacity: 0; transform: rotateY(-180deg) scale(.5) }
                      55% { opacity: 1; transform: rotateY(18deg) scale(1.1) }
                      80% { transform: rotateY(-6deg) scale(.98) }
                      100% { opacity: 1; transform: rotateY(0) scale(1) } }
@keyframes lg-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
.lg-stage { display: flex; justify-content: flex-start; margin: 0 0 14px; perspective: 800px; }
.lg-float { position: relative; display: grid; place-items: center; }
.lg-flip  { position: relative; transform-style: preserve-3d; cursor: pointer;
            animation: lg-flip 1.1s cubic-bezier(.2,.8,.2,1) both; }
.lg-img   { display: block; width: clamp(110px, 14vw, 170px); height: auto; max-height: 22vh;
            object-fit: contain; user-select: none; -webkit-user-drag: none;
            filter: drop-shadow(0 6px 18px rgba(255,200,90,.45)); }
.lg-halo  { position: absolute; inset: -18%; border-radius: 50%; z-index: -1; pointer-events: none;
            background: radial-gradient(circle, rgba(255,214,120,.38) 0%, rgba(255,200,90,.12) 45%, transparent 70%); }

/* ---- fit the whole page inside the screen height (desktop) ----
   Everything below scales with the viewport height (vh), so nothing needs scrolling. */
@media (min-width: 1024px) {
  .fit-left  { padding-top: clamp(10px, 3vh, 40px); padding-bottom: clamp(10px, 3vh, 40px); }
  .fit-right { padding-top: clamp(8px, 2vh, 40px);  padding-bottom: clamp(8px, 2vh, 40px); }

  .fit-left .lg-stage { margin-bottom: clamp(4px, 1vh, 14px); }
  .fit-left .lg-img   { width: clamp(64px, 15vh, 160px); max-height: none; }
  .fit-left h1        { margin-top: clamp(6px, 1.6vh, 16px); font-size: clamp(1.6rem, 5.4vh, 3.5rem); }
  .fit-left h1 + p    { margin-top: clamp(6px, 1.6vh, 16px); font-size: clamp(.8rem, 1.9vh, 1rem); line-height: 1.6; }
  .fit-left h1 + p + div { margin-top: clamp(8px, 2.4vh, 28px); }
  .fit-left h2        { margin-top: clamp(8px, 2.4vh, 28px); margin-bottom: clamp(2px, 1vh, 12px); }
  .fit-left li        { padding-top: clamp(4px, 1.1vh, 14px); padding-bottom: clamp(4px, 1.1vh, 14px); }

  .fit-right .fit-gap   { margin-top: clamp(8px, 2.4vh, 32px); }
  .fit-right .fit-pad   { padding-top: clamp(8px, 1.8vh, 24px); }
  .fit-right .fit-price { font-size: clamp(2.2rem, 7vh, 3.75rem); line-height: 1.1; }
  .fit-right .fit-btn button { height: clamp(42px, 6.4vh, 58px); }
  .fit-right .fit-foot  { margin-top: clamp(6px, 1.6vh, 24px); }
  .fit-right ul li      { padding-top: clamp(3px, .8vh, 8px); padding-bottom: clamp(3px, .8vh, 8px); }
}

/* no side scrollbar from the 3D scene / animations on desktop */
@media (min-width: 1024px) {
  html:has(.s3-scene), body:has(.s3-scene) { overflow: hidden; }
}

/* ---- extra effects ---- */
@property --edge-a { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
@keyframes lg-spin  { to { transform: rotate(360deg) } }
@keyframes lg-shine { 0%,45% { background-position: 0% 0 } 100% { background-position: 100% 0 } }
@keyframes edge-spin { to { --edge-a: 360deg } }

/* light sweeping across the logo shape only */
.lg-flip::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,.85) 50%, transparent 58%);
  background-size: 300% 100%;
  -webkit-mask: var(--lg-mask) center / contain no-repeat;
          mask: var(--lg-mask) center / contain no-repeat;
  animation: lg-shine 4.2s ease-in-out 1.6s infinite;
}

/* two dashed rings turning around the logo, each carrying a glowing dot */
.lg-orbit { position: absolute; inset: -14%; border-radius: 50%; z-index: -1; pointer-events: none;
            border: 1px dashed rgba(255,214,120,.28); }
.lg-orbit::before { content: ""; position: absolute; left: 50%; top: 0; width: 7px; height: 7px; border-radius: 50%;
            transform: translate(-50%,-50%); background: #ffe29a; box-shadow: 0 0 12px 4px rgba(255,200,90,.6); }
.lg-orbit2 { inset: -28%; border-style: dotted; border-color: rgba(255,214,120,.2); }
.lg-orbit2::before { width: 5px; height: 5px; top: 50%; left: 100%; }

/* a band of gold light running around the edge of the membership card */
.lg-edge { position: absolute; inset: 0; border-radius: 28px; padding: 1px; pointer-events: none;
  background: conic-gradient(from var(--edge-a), transparent 0 62%, rgba(255,214,120,.95) 82%, transparent 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  animation: edge-spin 6s linear infinite; }

/* save battery: nothing loops while the tab is hidden */
.s3-paused .s3-loop, .s3-paused .s3-floor, .s3-paused .lg-float, .s3-paused .lg-halo, .s3-paused .lg-orbit, .s3-paused .lg-edge, .s3-paused .lg-flip::after { animation-play-state: paused !important; }

/* reduced motion: keep the still scene, stop every loop */
@media (prefers-reduced-motion: reduce) {
  .s3-loop, .s3-floor, .lg-float, .lg-halo, .lg-orbit, .lg-edge, .lg-flip::after { animation: none !important; }
  .lg-flip { animation-duration: .01ms !important; }
}
`;
// Created once, so React never rebuilds it
const SCENE_STYLE_TAG = <style>{SCENE_CSS}</style>;

// Deep emerald night (replaces the old background image)
const SCENE_BG = "radial-gradient(ellipse at 62% 40%, #123b2f 0%, #08201a 42%, #030a08 100%)";
const SUN_STYLE = {
  background: "radial-gradient(circle, rgba(255,214,120,.5), rgba(255,170,60,.12) 45%, transparent 70%)",
  animation: "s3-sun 8s ease-in-out infinite",
};

/* Soft colour blobs (they use your existing drift1..drift4 keyframes) */
const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.22)", anim: "drift1", dur: 22 },
  { left: "55%", top: "-5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
  { left: "10%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30, extra: true },
  { left: "60%", top: "58%", size: 520, color: "rgba(241,214,157,.18)", anim: "drift4", dur: 24, extra: true },
];

/* Floating 3D objects.
   left/top = position (%), z = depth (px, negative = further away), k = scale,
   spin / bob = seconds per rotation / float, extra = hidden on small screens */
const SOLIDS = [
  { kind: "triangle", left: "46%", top: "14%", z: -160, k: 1.2, spin: 28, bob: 7, delay: 0 },
  { kind: "triangle", left: "90%", top: "20%", z: -280, k: 1.6, spin: 36, bob: 9, delay: -3 },
  { kind: "triangle", left: "42%", top: "70%", z: 40, k: 0.7, spin: 22, bob: 6, delay: -2, extra: true },
  { kind: "triangle", left: "3%", top: "76%", z: -60, k: 0.6, spin: 24, bob: 8, delay: -5, extra: true },
  { kind: "cube", left: "93%", top: "74%", z: -80, k: 0.9, spin: 20, bob: 8, delay: -1 },
  { kind: "cube", left: "50%", top: "44%", z: -220, k: 0.7, spin: 26, bob: 10, delay: -4, extra: true },
  { kind: "cube", left: "4%", top: "8%", z: 80, k: 0.5, spin: 18, bob: 7, delay: -6, extra: true },
];

/* ======================================================================
   3. BACKGROUND DATA (fireflies, card sparkles)
   ====================================================================== */

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
  extra: i >= 12,
}));

const SPARKLES = Array.from({ length: 6 }, (_, i) => ({
  left: (i * 29 + 8) % 96,
  top: (i * 47 + 5) % 94,
  size: 2 + (i % 3),
  dur: 2.5 + (i % 4) * 0.7,
  delay: i * 0.45,
}));

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* ======================================================================
   4. HOOKS
   ====================================================================== */

/* Pointer effects: the 3D world turns / drifts with the mouse, the card tilts, and a
   soft light follows the cursor. One animation loop that stops once everything settled. */
function usePointerFx(mainRef, worldRef, panelRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, world = worldRef.current, panel = panelRef.current, glow = glowRef.current;
    if (!main || !world || !panel || !glow) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotionQuery?.matches) return;

    let tx = 0, ty = 0, ts = BASE_SCALE, tgx = 0, tgy = 0, tgo = 0, trx = 0, tryy = 0;
    let x = 0, y = 0, s = BASE_SCALE, gx = 0, gy = 0, go = 0, mx = 0, my = 0, rx = 0, ry = 0;
    let raf = 0, seen = false, mainRect = null, panelRect = null;

    const invalidate = () => { mainRect = null; panelRect = null; };

    const tick = () => {
      x += (tx - x) * SMOOTH; y += (ty - y) * SMOOTH; s += (ts - s) * SMOOTH;
      gx += (tgx - gx) * 0.12; gy += (tgy - gy) * 0.12; go += (tgo - go) * 0.12;
      rx += (trx - rx) * 0.14; ry += (tryy - ry) * 0.14;

      // 3D world: slide, turn a little, and push forward when the mouse is near the centre
      world.style.transform =
        `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, ${((s - BASE_SCALE) * 400).toFixed(1)}px) ` +
        `rotateX(${(y * 1.6).toFixed(2)}deg) rotateY(${(-x * 2).toFixed(2)}deg)`;
      glow.style.transform = `translate3d(${(gx - GLOW / 2).toFixed(1)}px, ${(gy - GLOW / 2).toFixed(1)}px, 0)`;
      glow.style.opacity = go.toFixed(3);
      panel.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      panel.style.setProperty("--mx", `${mx.toFixed(0)}px`);
      panel.style.setProperty("--my", `${my.toFixed(0)}px`);
      const settled =
        Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001 &&
        Math.abs(tgx - gx) < 0.1 && Math.abs(tgy - gy) < 0.1 && Math.abs(tgo - go) < 0.002 &&
        Math.abs(trx - rx) < 0.01 && Math.abs(tryy - ry) < 0.01;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      mainRect ||= main.getBoundingClientRect();
      panelRect ||= panel.getBoundingClientRect();
      const nx = ((e.clientX - mainRect.left) / mainRect.width - 0.5) * 2;
      const ny = ((e.clientY - mainRect.top) / mainRect.height - 0.5) * 2;
      tx = -nx * PAN; ty = -ny * PAN;
      ts = BASE_SCALE + ZOOM_RANGE * (1 - Math.min(1, Math.hypot(nx, ny)));
      tgx = e.clientX - mainRect.left; tgy = e.clientY - mainRect.top; tgo = 1;
      if (!seen) { gx = tgx; gy = tgy; seen = true; }
      mx = e.clientX - panelRect.left; my = e.clientY - panelRect.top;
      const px = (mx / panelRect.width - 0.5) * 2;
      const py = (my / panelRect.height - 0.5) * 2;
      trx = -py * 5; tryy = px * 7;
      start();
    };
    const onLeave = () => { tx = 0; ty = 0; ts = BASE_SCALE; tgo = 0; trx = 0; tryy = 0; seen = false; start(); };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidate) : null;
    ro?.observe(panel);
    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [mainRef, worldRef, panelRef, glowRef]);
}

/* Pauses the 3D scene loops while the browser tab is hidden */
/* Fit to screen: if the content is taller than the window (desktop), both columns are
   scaled down together with CSS zoom so the whole page fits without scrolling. */
function useFitZoom(gridRef, deps) {
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof CSS === "undefined" || !CSS.supports("zoom", "1")) return;
    const cols = Array.from(grid.children);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const apply = () => {
      cols.forEach((c) => { c.style.zoom = ""; });
      if (!desktop.matches) return;
      const need = Math.max(...cols.map((c) => c.offsetHeight)); // layout height (ignores animations)
      const avail = grid.clientHeight;
      if (need > avail + 1) {
        const z = Math.max(0.5, avail / need).toFixed(3);
        cols.forEach((c) => { c.style.zoom = z; });
      }
    };
    apply();
    window.addEventListener("resize", apply);
    document.fonts?.ready.then(apply);
    return () => window.removeEventListener("resize", apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function usePauseWhenHidden(mainRef) {
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const sync = () => el.classList.toggle("s3-paused", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [mainRef]);
}

/* Payment button gently follows the cursor (mouse only, off for reduced motion) */
function useMagnet() {
  const ref = useRef(null);
  const onPointerMove = useCallback((e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || reducedMotionQuery?.matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--bx", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1)}px`);
    el.style.setProperty("--by", `${(((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(1)}px`);
  }, []);
  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--bx", "0px");
    el.style.setProperty("--by", "0px");
  }, []);
  return { ref, onPointerMove, onPointerLeave };
}

/* ======================================================================
   5. COMPONENTS
   ====================================================================== */

/* ---- 3D background ---- */

// One floating, spinning solid (triangle or cube). Three nested layers:
// position/depth  ->  up-down float  ->  spin
const Solid = memo(function Solid({ kind, left, top, z, k, spin, bob, delay = 0, extra }) {
  const isCube = kind === "cube";
  return (
    <div
      className={`s3-3d absolute ${extra ? "hidden md:block" : ""}`}
      style={{ left, top, transform: `translateZ(${z}px) scale(${k})` }}
    >
      <div className="s3-3d s3-loop" style={{ animation: `s3-bob ${bob}s ease-in-out ${delay}s infinite` }}>
        <div
          className={`s3-3d s3-loop ${isCube ? "s3-cube" : "s3-tri"}`}
          style={{ animation: `${isCube ? "s3-tumble" : "s3-spin"} ${spin}s linear ${delay}s infinite` }}
        >
          {Array.from({ length: isCube ? 6 : 2 }, (_, i) => <i key={i} />)}
        </div>
      </div>
    </div>
  );
});

// Whole background: emerald night, colour blobs, golden sun, moving floor, gyroscope and solids
const Scene3D = memo(function Scene3D({ worldRef }) {
  return (
    <div
      aria-hidden="true"
      className="s3-scene pointer-events-none fixed inset-0 -z-20 overflow-hidden lg:absolute"
      style={{ background: SCENE_BG }}
    >
      {/* sun glow on the horizon */}
      <div
        className="s3-loop absolute left-1/2 top-[34%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full lg:left-[68%]"
        style={SUN_STYLE}
      />

      <div ref={worldRef} className="s3-world s3-3d absolute inset-0">
        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`amb absolute rounded-full will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left, top: o.top, width: o.size, height: o.size,
              background: `radial-gradient(circle, ${o.color}, transparent 68%)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate`,
            }}
          />
        ))}

        <div className="s3-floor" />

        {/* gyroscope sphere behind the card */}
        <div
          className="s3-3d absolute left-1/2 top-1/2 h-[460px] w-[460px] lg:left-[70%]"
          style={{ transform: "translate3d(-50%, -50%, -300px)" }}
        >
          <div className="s3-gyro s3-3d s3-loop" style={{ animation: "s3-tumble 55s linear infinite" }}>
            <i /><i /><i />
          </div>
        </div>

        {SOLIDS.map((s, i) => <Solid key={i} {...s} />)}
      </div>
    </div>
  );
});

/* ---- Small parts ---- */

const AnimatedTitle = memo(function AnimatedTitle({ text }) {
  const { lang } = useLang();
  const display = translateText(text, lang);
  let n = 0;
  const words = String(display).split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {splitGraphemes(word).map((ch, ci) => (
              <span key={ci} className="inline-block"
                style={{ animation: `letter .45s cubic-bezier(.2,.8,.2,1) ${0.08 + n++ * 0.012}s backwards` }}>
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </>
  );
});

const CountUp = memo(function CountUp({ to, delay = 600, duration = 1300 }) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (reducedMotionQuery?.matches) return;
    let raf = 0, t0 = 0;
    setValue(0);
    const step = (now) => {
      t0 ||= now;
      const p = Math.min(1, (now - t0) / duration);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    const id = setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
    return () => { clearTimeout(id); cancelAnimationFrame(raf); };
  }, [to, delay, duration]);
  return <>{value.toLocaleString("en-IN")}</>;
});

/* Logo: flips in on load, flips again each time the cursor touches it, floats gently while idle. */
const BrandLogo = memo(function BrandLogo() {
  const [failed, setFailed] = useState(false);
  const [spin, setSpin] = useState(0);
  const [flipping, setFlipping] = useState(true);

  const reflip = () => {
    if (flipping) return;
    setFlipping(true);
    setSpin((n) => n + 1);
  };

  return (
    <div className="lg-stage" onPointerEnter={reflip}>
      <div className="lg-float" style={{ animation: "lg-float 5s ease-in-out 1.2s infinite" }}>
        <span aria-hidden="true" className="lg-halo" style={{ animation: "s3-sun 4s ease-in-out infinite" }} />
        <span aria-hidden="true" className="lg-orbit" style={{ animation: "lg-spin 16s linear infinite" }} />
        <span aria-hidden="true" className="lg-orbit lg-orbit2" style={{ animation: "lg-spin 26s linear infinite reverse" }} />
        <div
          key={spin}
          className="lg-flip"
          style={{ "--lg-mask": `url(${logo})` }}
          onAnimationEnd={(e) => e.target === e.currentTarget && setFlipping(false)}
        >
          {failed ? (
            <span aria-hidden="true" className="text-6xl text-amber-300">✦</span>
          ) : (
            <img src={logo} alt="Lemora Vanam logo" className="lg-img" draggable={false} onError={() => setFailed(true)} />
          )}
        </div>
      </div>
    </div>
  );
});

/* Profile shortcut: one avatar button, no menu. Goes straight to the profile page. (unchanged) */
function ProfileButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(ACCOUNT_PAGE)}
      aria-label="Open profile"
      title="Open profile"
      className={`group absolute right-4 top-4 z-40 rounded-full p-1 transition duration-300 hover:-translate-y-0.5 active:scale-95 sm:right-6 sm:top-6 ${FOCUS}`}
    >
      <span className="flex h-11 w-11 items-center justify-center transition duration-300 group-hover:drop-shadow-[0_0_10px_rgba(241,214,157,.6)]">
        <img src={profilePhoto} alt="" decoding="async" className="h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,.45)]" />
      </span>
    </button>
  );
}

/* ======================================================================
   6. PAGE
   ====================================================================== */

export default function Dashboard() {
  /* ---- refs ---- */
  const mainRef = useRef(null), worldRef = useRef(null), panelRef = useRef(null), glowRef = useRef(null);
  const timer = useRef(0), shakeTimer = useRef(0), navTimer = useRef(0);
  const magnet = useMagnet();
  const navigate = useNavigate();

  /* ---- state ---- */
  const [leaving, setLeaving] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [needAgree, setNeedAgree] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [status, setStatus] = useState("idle");
  const [rip, setRip] = useState(null);

  /* ---- lifecycle ---- */
  useLayoutEffect(() => {
    const el = document.scrollingElement;
    if (el) el.scrollTop = 0;
  }, []);

  usePointerFx(mainRef, worldRef, panelRef, glowRef);
  usePauseWhenHidden(mainRef);

  useEffect(() => () => {
    clearTimeout(timer.current); clearTimeout(shakeTimer.current); clearTimeout(navTimer.current);
  }, []);

  /* ---- handlers ---- */

  /* PAYMENT */
  const handleProceed = () => {
    if (status !== "idle") return;
    if (!agreed) {
      setNeedAgree(true);
      setShaking(true);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => setShaking(false), 480);
      return;
    }
    // Replace with your actual payment API.
    setStatus("loading");
    timer.current = setTimeout(() => setStatus("done"), 600);
  };

  /* REFERRAL */
  const handleReferral = () => {
    if (leaving) return;
    if (reducedMotionQuery?.matches) { navigate(REFERRAL_PAGE); return; }
    setLeaving(true);
    navTimer.current = setTimeout(() => navigate(REFERRAL_PAGE), 200);
  };

  /* RIPPLE */
  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  const gridRef = useRef(null);
  useFitZoom(gridRef, [status, needAgree]);

  /* ---- render ---- */
  return (
    <main ref={mainRef}
      className={`fx relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-black transition-opacity duration-300 ease-in lg:h-screen lg:overflow-hidden ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}>

      {SCENE_STYLE_TAG}

      {/* BACKGROUND: animated 3D scene (no image) */}
      <Scene3D worldRef={worldRef} />

      {/* darkens the left side so the text stays readable */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-black/25 to-black/5" />

      {/* Fireflies */}
      <div aria-hidden="true" className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {PARTICLES.map(({ left, dur, delay, extra }, i) => (
          <span key={i}
            className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,.5)] will-change-transform ${extra ? "hidden md:block" : ""}`}
            style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s 1 both` }} />
        ))}
      </div>

      {/* Soft light that follows the cursor */}
      <div ref={glowRef} aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 h-[180px] w-[180px] rounded-full opacity-0 will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)" }} />

      {/* MAIN GRID */}
      <div ref={gridRef} className="grid w-full min-w-0 grid-cols-1 overflow-x-clip lg:h-full lg:grid-cols-[1.1fr_1fr] lg:overflow-y-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden">

        {/* LEFT SECTION */}
        <section className="fit-left flex min-w-0 flex-col justify-start px-8 py-10 lg:justify-center lg:px-14 xl:px-24">
          {/* LOGO */}
          <BrandLogo />

          <p className="animate-rise text-[10px] tracking-[5px] text-amber-200">LEMORA VANAM</p>

          <h1 className="mt-4 max-w-xl font-cinzel text-4xl font-bold leading-tight text-[#f5e7c8] xl:text-5xl 2xl:text-6xl fx-text-hero"
            style={{ perspective: 600 }}>
            <span className="sr-only">Become a Part of Lemora Vanam</span>
            <span aria-hidden="true"><AnimatedTitle text="Become a Part of Lemora Vanam" /></span>
          </h1>

          <p className="mt-4 max-w-lg animate-rise text-sm leading-7 text-stone-200 [animation-delay:200ms] xl:text-base">
            Join our wellness community and take the next step towards a more informed approach to everyday nutrition.
          </p>

          <div className="mt-7 flex w-fit items-center gap-4 text-amber-300" aria-hidden="true">
            <span className="h-px w-16 origin-right animate-grow bg-amber-300/50 [animation-delay:300ms]" />
            <span className="animate-pop [animation-delay:450ms]">✧</span>
            <span className="h-px w-16 origin-left animate-grow bg-amber-300/50 [animation-delay:300ms]" />
          </div>

          <h2 className="mb-3 mt-7 animate-rise text-xs tracking-[3px] text-amber-300 [animation-delay:350ms]">YOUR MEMBERSHIP INCLUDES</h2>

          {/* numbered rows instead of boxes */}
          <ul className="max-w-xl">
            {BENEFITS.map((text, i) => {
              const delay = 0.2 + i * 0.05;
              return (
                <li key={text}
                  className="group/item relative flex animate-field-in items-baseline gap-5 py-3.5 text-sm text-[#f5e7c8] transition-colors duration-300 hover:text-white"
                  style={{ animationDelay: `${delay}s` }}>
                  <span aria-hidden="true" className="animate-pop font-cinzel text-base text-amber-300"
                    style={{ animationDelay: `${delay + 0.1}s` }}>0{i + 1}</span>
                  {text}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-amber-200/15" />
                  <span aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-amber-300 to-transparent transition-transform duration-500 group-hover/item:scale-x-100" />
                </li>
              );
            })}
          </ul>
        </section>

        {/* RIGHT SECTION: floating glass card (tilts in 3D with the mouse) */}
        <section className="fit-right flex min-w-0 items-center justify-center px-6 py-10 lg:px-12">
          <div ref={panelRef}
            className="group/card relative w-full max-w-lg p-2 [text-shadow:0_1px_10px_rgba(0,0,0,.75)] sm:p-4"
            style={{ animation: status === "done" ? "panelglow 1.6s ease-in-out 1" : "slide-in .9s cubic-bezier(.2,.8,.2,1) backwards" }}>

            <span aria-hidden="true" className="pointer-events-none absolute -inset-16 -z-10 bg-[radial-gradient(closest-side,rgba(5,13,11,.62),transparent)]" />
            <span aria-hidden="true" className="lg-edge amb" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
              style={{ background: "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.12), transparent 60%)" }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 mix-blend-screen group-hover/card:opacity-100"
              style={{ background: "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,225,.22), transparent 55%)" }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity duration-300 mix-blend-overlay group-hover/card:opacity-100">
              <span className="absolute inset-y-[-30%] left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ transform: "translateX(calc(var(--mx, 0px) - 50%))" }} />
            </span>

            {SPARKLES.map((s, i) => (
              <span key={i} aria-hidden="true"
                className="amb-hide pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
                style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size,
                  animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
            ))}

            {/* MEMBERSHIP INFORMATION: the price is the hero */}
            <div className="relative animate-rise text-center" style={{ animationDelay: "0.5s" }}>
              <h2 className="text-[11px] tracking-[4px] text-amber-200 fx-text-glow">MEMBERSHIP PLAN</h2>
              <p className="mt-2 font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">{PLAN.name}</p>

              <h2 className="fit-gap mt-7 text-[11px] tracking-[4px] text-amber-200 fx-text-glow">SUBSCRIPTION AMOUNT</h2>
              <p className="mt-1 flex items-baseline justify-center gap-3">
                <span className="sr-only">₹{PLAN.amount.toLocaleString("en-IN")} {PLAN.period}</span>
                <span aria-hidden="true" className="fit-price amb animate-shimmer bg-gradient-to-r from-[#fff3c4] via-[#e9b95a] to-[#fff3c4] bg-[length:200%_100%] bg-clip-text font-cinzel text-5xl font-bold text-transparent sm:text-6xl">
                  ₹<CountUp to={PLAN.amount} />
                </span>
                <span aria-hidden="true" className="text-xs tracking-[3px] text-amber-100/80">{PLAN.period}</span>
              </p>

              <span aria-hidden="true" className="fit-gap mx-auto mt-7 block h-px w-3/4 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
            </div>

            {/* TERMS AND CONDITIONS */}
            <div className="fit-gap relative mt-8">
              <h2 className="animate-rise text-xs tracking-[3px] text-amber-300 [animation-delay:150ms]">PAYMENT TERMS &amp; CONDITIONS</h2>
              <p className="mt-2 animate-rise text-xs leading-6 text-stone-200 [animation-delay:250ms]">
                Please review the membership and payment conditions before proceeding.
              </p>
              <ul className="mt-4 grid gap-x-6 text-xs text-[#f5e7c8] sm:grid-cols-2">
                {TERMS.map((text, i) => (
                  <li key={text}
                    className="group/term flex animate-field-in items-center gap-2.5 border-b border-amber-200/10 py-2 transition-all duration-300 hover:translate-x-1 hover:text-white"
                    style={{ animationDelay: `${0.25 + i * 0.04}s` }}>
                    <span className="text-amber-300 transition-transform duration-500 group-hover/term:rotate-180" aria-hidden="true">✧</span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            {/* AGREEMENT AND PAYMENT */}
            <div className="fit-gap fit-pad relative mt-8 animate-rise border-t border-amber-200/15 pt-6" style={{ animationDelay: "1.4s" }}>
              <div className={shaking ? "animate-shake" : ""}>
                <label className="group/check flex cursor-pointer select-none items-start gap-3 text-sm text-amber-100">
                  <input type="checkbox" checked={agreed}
                    onChange={(e) => { setAgreed(e.target.checked); if (e.target.checked) setNeedAgree(false); }}
                    aria-invalid={needAgree} aria-describedby={needAgree ? "agree-err" : undefined}
                    className="peer sr-only" />
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] text-transparent transition-all duration-300 peer-checked:scale-110 peer-checked:border-amber-300 peer-checked:bg-amber-300 peer-checked:text-[#18241c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300 group-hover/check:border-amber-300 ${needAgree ? "border-red-400" : "border-amber-200/50"}`}>
                    ✓
                  </span>
                  I have read and agree to the Terms &amp; Conditions.
                </label>
                <div aria-live="polite">
                  {needAgree && <p id="agree-err" className="mt-2 animate-rise pl-8 text-xs text-red-300">Accept the Terms &amp; Conditions to continue.</p>}
                </div>
              </div>

              {/* MAGNETIC PAYMENT BUTTON */}
              <div ref={magnet.ref} onPointerMove={magnet.onPointerMove} onPointerLeave={magnet.onPointerLeave}
                className="mt-5 transition-transform duration-200 ease-out"
                style={{ transform: "translate(var(--bx, 0px), var(--by, 0px))" }}>
                <div className="fit-btn amb animate-glow-pulse rounded-full">
                  <button type="button" onClick={handleProceed} onPointerDown={onButtonDown}
                    disabled={status === "loading"} aria-busy={status === "loading"}
                    className={`group relative flex h-[58px] w-full items-center justify-center gap-4 overflow-hidden rounded-full border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-[13px] font-bold tracking-[2.5px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS} ${agreed ? "" : "saturate-50"}`}>
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]" />

                    {rip && (
                      <span key={rip.k} aria-hidden="true" onAnimationEnd={clearRipple}
                        className="amb-hide pointer-events-none absolute h-72 w-72 animate-ripple rounded-full bg-white/60"
                        style={{ left: rip.x, top: rip.y }} />
                    )}

                    {status === "loading" && (
                      <span aria-hidden="true" className="relative h-5 w-5 animate-spin rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]" />
                    )}

                    {status === "done" && (
                      <svg className="relative animate-pop" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1305"
                        strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                      </svg>
                    )}

                    {status === "idle" ? (
                      <span className="relative flex items-center gap-3">
                        PROCEED TO PAYMENT
                        <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1305]/10 transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                      </span>
                    ) : (
                      <span className="sr-only">{status === "loading" ? "Please wait" : "Done"}</span>
                    )}
                  </button>
                </div>
              </div>

              {status === "done" && (
                <p role="status" className="mt-3 animate-pop text-center text-xs leading-6 text-green-300">
                  Membership request submitted. Connect your payment gateway to complete the payment.
                </p>
              )}

              {/* REFERRAL */}
              <div className="mt-4 animate-rise text-center" style={{ animationDelay: "1.6s" }}>
                <button type="button" onClick={handleReferral}
                  className={`text-xs text-amber-200 underline underline-offset-4 transition duration-300 hover:text-white ${FOCUS}`}>
                  Enter referral code
                </button>
              </div>

              <p className="fit-foot mt-6 flex items-center justify-center gap-3 text-[10px] tracking-[3px] text-amber-100/80">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                YOUR JOURNEY BEGINS HERE
                <span className="text-amber-300" aria-hidden="true">✧</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* PROFILE ICON (unchanged) */}
      <ProfileButton />
    </main>
  );
}