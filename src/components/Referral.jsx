import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import logo from "../assets/logo.png";

/* ============================ Settings ============================ */

const BACK_PAGE = "/dashboard";
const WELLNESS_GOALS_PATH = "/wellness-needs";

// TEMP: test codes until the backend is ready. Delete when the real API is connected.
const DEMO_CODES = ["LEMORA2026" , "FRIEND123"];

const CODE_RE = /^[A-Z0-9]{4,20}$/;

const LANGS = [
  { id: "en", label: "EN" },
  { id: "ta", label: "தமிழ்" },
];

const COPY = {
  en: {
    langLabel: "Language",
    back: "← Dashboard",
    brand: "Lemora Vanam",
    title: "Verify your code",
    subtitle: "Enter the referral code a friend shared with you and unlock your rewards.",
    codeLabel: "Referral code",
    placeholder: "YOUR CODE",
    submit: "Verify and continue",
    verifying: "Verifying",
    verified: "Verified",
    steps: [
      { title: "Share", text: "Send your code to friends" },
      { title: "Join", text: "They sign up with your code" },
      { title: "Reward", text: "You both receive a gift" },
    ],
    notice: {
      empty: "Type your referral code to continue.",
      format: "A code has 4 to 20 letters or numbers.",
      invalid: "This code was not found. Check it and try again.",
      success: "Code verified. Opening your product page…",
      failed: "Could not verify right now. Please try again.",
    },
  },
  ta: {
    langLabel: "மொழி",
    back: "← டாஷ்போர்டு",
    brand: "லெமோரா வனம்",
    title: "உங்கள் குறியீட்டைச் சரிபார்க்கவும்",
    subtitle: "நண்பர் பகிர்ந்த பரிந்துரைக் குறியீட்டை உள்ளிட்டு பரிசுகளைப் பெறுங்கள்.",
    codeLabel: "பரிந்துரைக் குறியீடு",
    placeholder: "குறியீடு",
    submit: "சரிபார்த்து தொடரவும்",
    verifying: "சரிபார்க்கிறது",
    verified: "சரிபார்க்கப்பட்டது",
    steps: [
      { title: "பகிருங்கள்", text: "உங்கள் குறியீட்டை நண்பர்களுக்கு அனுப்புங்கள்" },
      { title: "இணையுங்கள்", text: "அவர்கள் உங்கள் குறியீட்டுடன் பதிவு செய்கிறார்கள்" },
      { title: "பரிசு", text: "உங்கள் இருவருக்கும் பரிசு கிடைக்கும்" },
    ],
    notice: {
      empty: "தொடர உங்கள் பரிந்துரைக் குறியீட்டை உள்ளிடவும்.",
      format: "குறியீட்டில் 4 முதல் 20 எழுத்துகள் அல்லது எண்கள் இருக்க வேண்டும்.",
      invalid: "இந்தக் குறியீடு கிடைக்கவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      success: "குறியீடு சரிபார்க்கப்பட்டது. உங்கள் தயாரிப்பு பக்கத்தைத் திறக்கிறது…",
      failed: "இப்போது சரிபார்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    },
  },
};

const GLOW = 460;
const SMOOTH = 0.12;

async function verifyCode(code) {
  // TODO: real API call
  // const res = await fetch(`/api/referral/verify?code=${encodeURIComponent(code)}`, { credentials: "include" });
  // if (!res.ok) return false;
  // const data = await res.json();
  // return data.valid === true;

  await new Promise((r) => setTimeout(r, 200)); // short demo delay
  return DEMO_CODES.includes(code);
}

/* ============================== Styles ============================= */

/* Load fonts once in index.html. The @import is only a fallback. */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:wght@500;600&display=swap");

.lv-head { font-family: 'Cinzel', serif; }
.lv-body { font-family: 'Cormorant Garamond', serif; }
.lv-shadow { text-shadow: 0 1px 10px rgba(0,0,0,.65); }

@keyframes lv-float { 0% { transform: translateY(0); opacity: 0 } 15% { opacity: .9 } 100% { transform: translateY(-105vh); opacity: 0 } }
@keyframes lv-rise  { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes lv-fade  { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes lv-shake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-8px) } 50% { transform: translateX(7px) } 75% { transform: translateX(-3px) } }
@keyframes lv-spin  { to { transform: rotate(360deg) } }
@keyframes lv-draw  { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes lv-breathe { 0%,100% { box-shadow: 0 0 0 0 rgba(255,200,90,.0), 0 6px 22px rgba(232,184,74,.35) } 50% { box-shadow: 0 0 0 10px rgba(255,200,90,.0), 0 6px 34px rgba(255,200,90,.6) } }

/* ---- logo: centred above the title, flips in, shines, orbit rings ---- */
@keyframes lv-logo-flip  { 0% { opacity: 0; transform: rotateY(-180deg) scale(.5) }
                           55% { opacity: 1; transform: rotateY(18deg) scale(1.1) }
                           80% { transform: rotateY(-6deg) scale(.98) }
                           100% { opacity: 1; transform: rotateY(0) scale(1) } }
@keyframes lv-logo-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
@keyframes lv-logo-spin  { to { transform: rotate(360deg) } }
@keyframes lv-logo-shine { 0%,45% { background-position: 0% 0 } 100% { background-position: 100% 0 } }
@keyframes lv-logo-halo  { 0%,100% { opacity: .7; scale: 1 } 50% { opacity: 1; scale: 1.12 } }

.lv-logo-stage { display: flex; justify-content: center; margin: 0 auto clamp(8px, 2vh, 22px); perspective: 800px; }
.lv-logo-float { position: relative; display: grid; place-items: center; }
.lv-logo-flip  { position: relative; transform-style: preserve-3d; cursor: pointer;
                 animation: lv-logo-flip 1.1s cubic-bezier(.2,.8,.2,1) both; }
.lv-logo-img   { display: block; width: clamp(64px, 11vh, 130px); height: auto; object-fit: contain;
                 user-select: none; -webkit-user-drag: none; filter: drop-shadow(0 6px 18px rgba(255,200,90,.45)); }
.lv-logo-halo  { position: absolute; inset: -18%; border-radius: 50%; z-index: -1; pointer-events: none;
                 background: radial-gradient(circle, rgba(255,214,120,.38) 0%, rgba(255,200,90,.12) 45%, transparent 70%); }
.lv-logo-flip::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,.85) 50%, transparent 58%);
  background-size: 300% 100%;
  -webkit-mask: var(--lv-logo-mask) center / contain no-repeat;
          mask: var(--lv-logo-mask) center / contain no-repeat;
  animation: lv-logo-shine 4.2s ease-in-out 1.6s infinite;
}
.lv-logo-orbit { position: absolute; inset: -14%; border-radius: 50%; z-index: -1; pointer-events: none;
                 border: 1px dashed rgba(255,214,120,.28); }
.lv-logo-orbit::before { content: ""; position: absolute; left: 50%; top: 0; width: 7px; height: 7px; border-radius: 50%;
                 transform: translate(-50%,-50%); background: #ffe29a; box-shadow: 0 0 12px 4px rgba(255,200,90,.6); }
.lv-logo-orbit2 { inset: -28%; border-style: dotted; border-color: rgba(255,214,120,.2); }
.lv-logo-orbit2::before { width: 5px; height: 5px; top: 50%; left: 100%; }
.lv-paused .lv-logo-flip::after { animation-play-state: paused !important; }

.lv-shaking { animation: lv-shake .42s ease; }
.lv-paused .lv-loop { animation-play-state: paused !important; }

/* gold shimmer on the title */
@keyframes lv-shimmer { to { background-position: -200% 0 } }
.lv-gold-text {
  background: linear-gradient(100deg, #f5e7c8 0%, #ffe29a 22%, #fffaf0 40%, #e8b84a 62%, #f5e7c8 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent;
  text-shadow: none; filter: drop-shadow(0 2px 12px rgba(0,0,0,.55));
}

/* step icons: each one moves differently */
@keyframes lv-ico-wave  { 0%,100% { opacity: .2 } 40% { opacity: 1 } }
@keyframes lv-ico-l     { 0%,100% { transform: translateX(-5px) } 50% { transform: translateX(3px) } }
@keyframes lv-ico-r     { 0%,100% { transform: translateX(5px) }  50% { transform: translateX(-3px) } }
@keyframes lv-ico-lid   { 0%,55%,100% { transform: translateY(0) } 72% { transform: translateY(-5px) } }
@keyframes lv-ico-spark { 0%,100% { opacity: .15; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.1) } }
.lv-ico-wave  { animation: lv-ico-wave 2.1s ease-in-out infinite; }
.lv-ico-l     { animation: lv-ico-l 3.2s ease-in-out infinite; }
.lv-ico-r     { animation: lv-ico-r 3.2s ease-in-out infinite; }
.lv-ico-lid   { animation: lv-ico-lid 2.8s ease-in-out infinite; }
.lv-ico-spark { animation: lv-ico-spark 1.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.lv-paused .lv-ico * { animation-play-state: paused !important; }

/* light sweep across the button on hover */
.lv-btn { position: relative; overflow: hidden; isolation: isolate; }
.lv-btn::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.65) 50%, transparent 65%);
  transform: translateX(-120%); transition: transform .7s ease;
}
.lv-btn:hover:not(:disabled)::before { transform: translateX(120%); }

/* Tamil glyphs are not in Cinzel/Cormorant, so use a Tamil-capable stack */
.referral-ta .lv-head,
.referral-ta .lv-body { font-family: 'Noto Sans Tamil', 'Nirmala UI', 'Tamil Sangam MN', 'Latha', system-ui, sans-serif; }
.referral-ta .lv-head { letter-spacing: 0; }

@media (prefers-reduced-motion: reduce) {
  .lv-root *, .lv-root *::before, .lv-root *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .lv-loop { display: none !important; }
}
`;
const STYLE_TAG = <style>{css}</style>;

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const GLOW_STYLE = {
  width: GLOW,
  height: GLOW,
  background: "radial-gradient(circle, rgba(241,214,157,.13), transparent 65%)",
};
/* ======================== 3D background scene ======================= */

/* Classes prefixed "lv-s3" / "lv-gyro" / "lv-floor" belong to the scene only.
   .lv-paused (already set on <main> while the tab is hidden) pauses every scene loop. */
const SCENE_CSS = `
@keyframes lv-s3-tumble { from { transform: rotateX(0) rotateY(0) } to { transform: rotateX(360deg) rotateY(360deg) } }
@keyframes lv-s3-grid   { from { background-position: 0 0 } to { background-position: 0 64px } }
@keyframes lv-s3-sun    { 0%,100% { opacity: .7; scale: 1 } 50% { opacity: 1; scale: 1.12 } }

.lv-scene { perspective: 1100px; perspective-origin: 50% 42%; }
.lv-3d    { transform-style: preserve-3d; }
.lv-world { will-change: transform; }

/* moving perspective floor */
.lv-floor {
  position: absolute; left: -60%; width: 220%; top: 50%; height: 150%;
  transform-origin: 50% 0; transform: rotateX(72deg);
  background-image:
    linear-gradient(rgba(241,200,100,.34) 1px, transparent 1px),
    linear-gradient(90deg, rgba(241,200,100,.34) 1px, transparent 1px);
  background-size: 64px 64px;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
  animation: lv-s3-grid 3.2s linear infinite;
}

/* gyroscope: three great circles forming a sphere */
.lv-gyro { position: relative; width: 100%; height: 100%; }
.lv-gyro i {
  position: absolute; inset: 0; border-radius: 50%;
  border: 1px solid rgba(252,211,77,.32);
  box-shadow: 0 0 18px rgba(252,211,77,.12), inset 0 0 18px rgba(252,211,77,.08);
}
.lv-gyro i:nth-child(1) { transform: rotateY(0deg); }
.lv-gyro i:nth-child(2) { transform: rotateY(60deg); }
.lv-gyro i:nth-child(3) { transform: rotateY(120deg); }

/* sun ripples: thin circles that expand from the sun and fade out */
@keyframes lv-s3-ripple { 0% { transform: scale(.4); opacity: .55 } 100% { transform: scale(2.6); opacity: 0 } }
.lv-ripple {
  --r: min(340px, 70vmin); position: absolute; left: 50%; top: 34%; width: var(--r); height: var(--r); margin: calc(var(--r) / -2) 0 0 calc(var(--r) / -2);
  border-radius: 50%; border: 1px solid rgba(255,214,120,.5); opacity: 0; pointer-events: none;
  animation: lv-s3-ripple 7s ease-out infinite;
}
.lv-gyro-sm i { border-color: rgba(255,214,120,.38); }

/* save battery: nothing loops while the tab is hidden */
.lv-paused .lv-s3, .lv-paused .lv-floor { animation-play-state: paused !important; }

/* reduced motion: keep the still scene, stop every loop */
@media (prefers-reduced-motion: reduce) {
  .lv-s3, .lv-floor { animation: none !important; }
}
`;
const SCENE_STYLE_TAG = <style>{SCENE_CSS}</style>;

// Deep emerald night (replaces the old background image)
const SCENE_BG = "radial-gradient(ellipse at 50% 40%, #123b2f 0%, #08201a 42%, #030a08 100%)";
const SUN_STYLE = {
  background: "radial-gradient(circle, rgba(255,214,120,.5), rgba(255,170,60,.12) 45%, transparent 70%)",
  animation: "lv-s3-sun 8s ease-in-out infinite",
};

const rise = (delay) => ({ animation: `lv-rise .5s cubic-bezier(.2,.8,.2,1) ${delay}s backwards` });

const FIREFLIES = Array.from({ length: 8 }, (_, i) => ({
  left: 6 + ((i * 37) % 88),
  dur: 10 + (i % 5) * 2,
  delay: (i % 6) * 1.2,
}));

/* ============================== Hooks ============================== */

const reducedMotion =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

function useCursorGlow(mainRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, glow = glowRef.current;
    if (!main || !glow) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotion?.matches) return;

    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, seen = false;
    const tick = () => {
      x += (tx - x) * SMOOTH;
      y += (ty - y) * SMOOTH;
      glow.style.transform = `translate3d(${x - GLOW / 2}px, ${y - GLOW / 2}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => { glow.style.opacity = "0"; seen = false; };

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [mainRef, glowRef]);
}

function usePauseWhenHidden(mainRef) {
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const sync = () => el.classList.toggle("lv-paused", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [mainRef]);
}

/* 3D parallax: the whole scene turns a little with the mouse (depth effect). */
function useParallax(mainRef, worldRef) {
  useEffect(() => {
    const main = mainRef.current, world = worldRef.current;
    if (!main || !world) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotion?.matches) return;

    let raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      world.style.transform =
        `translate3d(${(-x * 22).toFixed(1)}px, ${(-y * 12).toFixed(1)}px, 0) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      start();
    };
    const onLeave = () => { tx = 0; ty = 0; start(); };

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [mainRef, worldRef]);
}

/* ========================== 3D background ========================== */

// Whole background: emerald night, golden sun, moving floor and gyroscope
const Scene3D = memo(function Scene3D({ worldRef }) {
  return (
    <div
      aria-hidden="true"
      className="lv-scene pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      style={{ background: SCENE_BG }}
    >
      {/* sun glow on the horizon */}
      <div
        className="lv-s3 absolute left-1/2 top-[34%] h-[min(340px,70vmin)] w-[min(340px,70vmin)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={SUN_STYLE}
      />

      {/* ripples from the sun */}
      {[0, -2.3, -4.6].map((d) => (
        <div key={d} className="lv-s3 lv-ripple" style={{ animationDelay: `${d}s` }} />
      ))}

      <div ref={worldRef} className="lv-world lv-3d absolute inset-0">
        <div className="lv-floor" />

        {/* gyroscope sphere behind the content */}
        <div
          className="lv-3d absolute left-1/2 top-1/2 h-[min(460px,92vmin)] w-[min(460px,92vmin)]"
          style={{ transform: "translate3d(-50%, -50%, -300px)" }}
        >
          <div className="lv-gyro lv-3d lv-s3" style={{ animation: "lv-s3-tumble 55s linear infinite" }}>
            <i /><i /><i />
          </div>
        </div>

        {/* smaller gyroscope, counter-rotating */}
        <div
          className="lv-3d absolute left-1/2 top-1/2 h-[min(260px,54vmin)] w-[min(260px,54vmin)]"
          style={{ transform: "translate3d(-50%, -50%, -300px)" }}
        >
          <div className="lv-gyro lv-gyro-sm lv-3d lv-s3" style={{ animation: "lv-s3-tumble 38s linear infinite reverse" }}>
            <i /><i /><i />
          </div>
        </div>
      </div>
    </div>
  );
});

/* ============================== Logo =============================== */

/* Flips in on load and again whenever the cursor touches it. Floats gently while idle.
   If logo.png can't load, a small ✦ is shown instead. */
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
    <div className="lv-logo-stage" onPointerEnter={reflip}>
      <div className="lv-loop lv-logo-float" style={{ animation: "lv-logo-float 5s ease-in-out 1.2s infinite" }}>
        <span aria-hidden="true" className="lv-loop lv-logo-halo" style={{ animation: "lv-logo-halo 4s ease-in-out infinite" }} />
        <span aria-hidden="true" className="lv-loop lv-logo-orbit" style={{ animation: "lv-logo-spin 16s linear infinite" }} />
        <span aria-hidden="true" className="lv-loop lv-logo-orbit lv-logo-orbit2" style={{ animation: "lv-logo-spin 26s linear infinite reverse" }} />
        <div
          key={spin}
          className="lv-logo-flip"
          style={{ "--lv-logo-mask": `url(${logo})` }}
          onAnimationEnd={(e) => e.target === e.currentTarget && setFlipping(false)}
        >
          {failed ? (
            <span aria-hidden="true" className="text-6xl text-amber-300">✦</span>
          ) : (
            <img src={logo} alt="Lemora Vanam logo" className="lv-logo-img" draggable={false} onError={() => setFailed(true)} />
          )}
        </div>
      </div>
    </div>
  );
});

/* ============================ Step icons =========================== */

const SVG_PROPS = {
  viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 2,
  strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
};

// 1. Share: a dot sending out signal waves
const ShareIcon = (props) => (
  <svg {...SVG_PROPS} {...props}>
    <circle cx="12" cy="24" r="4" fill="currentColor" />
    <path className="lv-ico-wave" style={{ animationDelay: "0s" }} d="M22 17a10 10 0 0 1 0 14" />
    <path className="lv-ico-wave" style={{ animationDelay: ".35s" }} d="M29 12a17 17 0 0 1 0 24" />
    <path className="lv-ico-wave" style={{ animationDelay: ".7s" }} d="M36 7a24 24 0 0 1 0 34" />
  </svg>
);

// 2. Join: two circles sliding together and apart
const JoinIcon = (props) => (
  <svg {...SVG_PROPS} {...props}>
    <circle className="lv-ico-l" cx="18" cy="24" r="10" />
    <circle className="lv-ico-r" cx="30" cy="24" r="10" />
  </svg>
);

// 3. Reward: a gift whose lid pops, with twinkling sparks
const RewardIcon = (props) => (
  <svg {...SVG_PROPS} {...props}>
    <g className="lv-ico-lid">
      <rect x="9" y="17" width="30" height="8" rx="1.5" />
      <path d="M24 17v8M24 17c-5-7-11-3-7 0M24 17c5-7 11-3 7 0" />
    </g>
    <rect x="12" y="25" width="24" height="15" rx="1.5" />
    <path d="M24 25v15" />
    <path className="lv-ico-spark" d="M41 7v6M38 10h6" />
    <path className="lv-ico-spark" style={{ animationDelay: ".9s" }} d="M7 6v4M5 8h4" />
  </svg>
);

const STEP_ICONS = [ShareIcon, JoinIcon, RewardIcon];

// one colour per step (full class names so Tailwind can see them)
const STEP_TONE = [
  "border-amber-300/70 text-amber-200 shadow-[0_0_16px_rgba(255,200,90,.35)] group-hover/step:shadow-[0_0_26px_rgba(255,200,90,.65)]",
  "border-emerald-300/70 text-emerald-200 shadow-[0_0_16px_rgba(110,231,183,.3)] group-hover/step:shadow-[0_0_26px_rgba(110,231,183,.6)]",
  "border-orange-300/70 text-orange-200 shadow-[0_0_16px_rgba(253,186,116,.3)] group-hover/step:shadow-[0_0_26px_rgba(253,186,116,.6)]",
];
const STEP_TEXT = ["text-amber-200", "text-emerald-200", "text-orange-200"];

/* ============================== Page =============================== */

export default function Referral() {
  const mainRef = useRef(null);
  const glowRef = useRef(null);
  const worldRef = useRef(null);
  const inputRef = useRef(null);
  const doneTimer = useRef(0);
  const scrambleRaf = useRef(0);
  const shakeTimer = useRef(0);
  const alive = useRef(true);
  const navigate = useNavigate();

  useCursorGlow(mainRef, glowRef);
  useParallax(mainRef, worldRef);
  usePauseWhenHidden(mainRef);

  const [code, setCode] = useState(DEMO_CODES[0]);
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [notice, setNotice] = useState(null);   // { key, error }
  const [shaking, setShaking] = useState(false);
  const { lang, setLang } = useLang();

  const t = COPY[lang];

  useEffect(() => {
    alive.current = true;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      alive.current = false;
      clearTimeout(doneTimer.current);
      clearTimeout(shakeTimer.current);
      cancelAnimationFrame(scrambleRaf.current);
    };
  }, []);

  const fail = useCallback((key) => {
    setNotice({ key, error: true });
    setShaking(true);
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShaking(false), 450);
    inputRef.current?.focus();
  }, []);

  // decode the verified code before moving on
  const scrambleTo = (final) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const started = performance.now();
    const tick = (now) => {
      if (!alive.current) return;
      const p = Math.min(1, (now - started) / 520);
      const reveal = Math.floor(p * final.length);
      setCode(
        final
          .split("")
          .map((ch, i) => (i < reveal ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join(""),
      );
      if (p < 1) scrambleRaf.current = requestAnimationFrame(tick);
    };
    scrambleRaf.current = requestAnimationFrame(tick);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;
    setNotice(null);

    const c = code.trim();
    if (!c) return fail("empty");
    if (!CODE_RE.test(c)) return fail("format");

    setStatus("loading");
    try {
      const ok = await verifyCode(c);
      if (!alive.current) return;
      if (!ok) {
        setStatus("idle");
        return fail("invalid");
      }
      setStatus("done");
      setNotice({ key: "success", error: false });
      scrambleTo(c);
      doneTimer.current = setTimeout(() => {
        if (alive.current) navigate(WELLNESS_GOALS_PATH, { state: { referralCode: c } });
      }, 900);
    } catch {
      if (!alive.current) return;
      setStatus("idle");
      fail("failed");
    }
  };

  const busy = status !== "idle";

  return (
    <main
      ref={mainRef}
      data-i18n-managed
      className={`lv-root lv-body lv-shadow relative isolate flex min-h-dvh flex-col overflow-clip bg-[#050d0b] px-6 py-[clamp(.75rem,2.5vh,1.5rem)] text-center ${lang === "ta" ? "referral-ta" : ""}`}
    >
      {STYLE_TAG}
      {SCENE_STYLE_TAG}

      {/* background: animated 3D scene (no image) + vignette so text reads without a box */}
      <Scene3D worldRef={worldRef} />
      <div
        className="pointer-events-none fixed inset-0 -z-10 lm-veil"
        aria-hidden="true"
      />

      <div className="lv-loop pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {FIREFLIES.map(({ left, dur, delay }, i) => (
          <span
            key={i}
            className="lv-loop absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)]"
            style={{ left: `${left}%`, animation: `lv-float ${dur}s linear ${delay}s infinite` }}
          />
        ))}
      </div>

      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 -z-10 rounded-full opacity-0 transition-opacity duration-500"
        style={GLOW_STYLE}
      />

      {/* top bar */}
      <div className="flex items-center justify-between gap-3" style={rise(0.1)}>
        <button
          type="button"
          onClick={() => navigate(BACK_PAGE)}
          className={`rounded border-0 bg-transparent p-1 text-xl text-amber-200 transition hover:text-white ${FOCUS}`}
        >
          {t.back}
        </button>
        <div className="flex items-center gap-3">
          <p className="lv-head m-0 hidden text-xl font-bold tracking-wide text-amber-200 min-[430px]:block">
            {t.brand}
          </p>
          <div
            role="group"
            aria-label={t.langLabel}
            className="flex items-center rounded-full border border-amber-200/25 bg-black/25 p-0.5 backdrop-blur-sm"
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                lang={l.id}
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                className={`rounded-full px-3 py-1.5 text-sm tracking-wide transition ${lang === l.id
                    ? "bg-amber-300 font-semibold text-[#1a1305]"
                    : "text-amber-200/80 hover:text-white"
                  } ${FOCUS}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* centre stage */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-2">
        <BrandLogo />
        <h1
          className={`lv-head lv-gold-text m-0 font-bold leading-tight ${lang === "ta"
              ? "text-[clamp(1.5rem,min(8.5vw,6vh),3.25rem)]"
              : "text-[clamp(1.9rem,min(7vw,6.5vh),3.75rem)]"
            }`}
          style={{ animation: "lv-rise .5s cubic-bezier(.2,.8,.2,1) .2s backwards, lv-shimmer 7s linear 1s infinite" }}
        >
          {t.title}
        </h1>
        <p className="mb-0 mt-3 max-w-lg text-[clamp(1.25rem,3.6vw,1.6rem)] leading-snug text-stone-100/85" style={rise(0.35)}>
          {t.subtitle}
        </p>

        <div aria-hidden="true" className="mt-[clamp(.75rem,2.5vh,1.5rem)] flex items-center gap-3" style={rise(0.42)}>
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-300/60" />
          <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_10px_2px_rgba(255,200,90,.6)]" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-300/60" />
        </div>

        <form onSubmit={handleSubmit} noValidate className={`mt-[clamp(.5rem,2vh,1.5rem)] w-full ${shaking ? "lv-shaking" : ""}`} style={rise(0.5)}>
          <label htmlFor="referral-code" className="sr-only">{t.codeLabel}</label>

          <div className="group/field relative mx-auto max-w-lg">
            <input
              ref={inputRef}
              id="referral-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                if (notice?.error) setNotice(null);
              }}
              placeholder={t.placeholder}
              maxLength={20}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              disabled={busy}
              aria-invalid={notice?.error ? true : undefined}
              className="lv-head h-[clamp(3.5rem,9vh,5rem)] w-full border-0 bg-transparent text-center text-[clamp(1.4rem,6vw,2.75rem)] font-bold tracking-[2px] sm:tracking-[4px] text-amber-200 caret-amber-300 outline-none placeholder:font-medium placeholder:tracking-[2px] sm:placeholder:tracking-[4px] placeholder:text-stone-200/30 disabled:opacity-70"
            />
            <span
              className={`absolute bottom-0 left-0 right-0 h-px ${notice?.error ? "bg-red-400/80" : status === "done" ? "bg-emerald-400/80" : "bg-amber-200/40"
                }`}
            />
            <span className="absolute bottom-0 left-0 right-0 h-[2px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-amber-300 to-transparent transition-transform duration-700 group-focus-within/field:scale-x-100" />
          </div>

          <div aria-live="polite" className="flex min-h-[2rem] items-center justify-center pt-1">
            {notice && (
              <p
                key={notice.key}
                role={notice.error ? "alert" : "status"}
                className={`m-0 text-xl ${notice.error ? "text-red-300" : "text-emerald-300"}`}
                style={{ animation: "lv-fade .3s ease backwards" }}
              >
                {notice.error ? "" : "✓ "}{t.notice[notice.key]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            aria-busy={status === "loading"}
            className={`lv-loop lv-btn mt-2 inline-flex min-h-[3.5rem] min-w-[220px] max-w-full py-2 items-center justify-center gap-3 rounded-full border border-amber-100/60 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] font-bold text-[#1a1305] [text-shadow:none] transition duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${lang === "ta" ? "px-6 text-base sm:px-10 sm:text-lg" : "px-10 text-xl"
              } ${FOCUS}`}
            style={{ animation: busy ? "none" : "lv-breathe 3.2s ease-in-out 1.5s infinite" }}
          >
            {status === "loading" && (
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]"
                style={{ animation: "lv-spin .7s linear infinite" }}
              />
            )}
            {status === "done" && (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "lv-draw .45s ease .1s backwards" }} />
              </svg>
            )}
            {status === "idle" ? (
              <span>{t.submit}</span>
            ) : (
              <span className="sr-only">{status === "loading" ? t.verifying : t.verified}</span>
            )}
          </button>
        </form>
      </div>

      {/* how it works, one line along the bottom */}
      <ol
        className="m-0 mx-auto grid w-full max-w-3xl list-none grid-cols-1 gap-5 p-0 pb-4 sm:grid-cols-3 sm:gap-8"
        style={rise(0.8)}
      >
        {t.steps.map((s, i) => (
          <li key={i} className="group/step relative flex items-center gap-4 text-left transition duration-300 hover:-translate-y-1 sm:block sm:text-center">
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-[clamp(1.375rem,3.5vh,1.75rem)] hidden h-px w-full bg-gradient-to-r from-amber-300/50 to-amber-300/10 sm:block ${i === t.steps.length - 1 ? "!hidden" : ""}`}
            />
            <span aria-hidden="true" className={`lv-ico relative grid h-14 w-14 shrink-0 sm:mx-auto sm:h-[clamp(2.75rem,7vh,3.5rem)] sm:w-[clamp(2.75rem,7vh,3.5rem)] place-items-center rounded-full border bg-[#07140f] transition duration-300 group-hover/step:scale-110 ${STEP_TONE[i]}`}>
              {React.createElement(STEP_ICONS[i], { className: "h-7 w-7" })}
            </span>
            <div>
              <p className={`lv-head m-0 text-lg font-bold sm:mt-3 ${STEP_TEXT[i]}`}>{s.title}</p>
              <p className="m-0 mt-1 text-xl leading-snug text-stone-100/80">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}