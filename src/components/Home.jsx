import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { Leaf, Sprout, ArrowRight, RotateCcw, Check } from "lucide-react";
import male from "../assets/Male.png";
import female from "../assets/Female.png";
import logo from "../assets/logo.png"; // brand logo
import { useLang } from "../i18n/context";

/* ============================ Settings ============================ */

const NEXT_PAGE = "/user"; // opened by CONTINUE (gets ?gender=male|female)
const LEAVE_MS = 450; // page fade-out; navigation waits for exactly this long

const OPTIONS = [
  { id: "male", img: male, side: "left", depth: -16, blob: "radial-gradient(closest-side, rgba(168,214,132,.6), rgba(168,214,132,.16) 60%, rgba(168,214,132,0))" },
  { id: "female", img: female, side: "right", depth: -11, blob: "radial-gradient(closest-side, rgba(247,205,115,.65), rgba(247,205,115,.16) 60%, rgba(247,205,115,0))" },
];

/* All visible text lives here so English and Tamil stay in sync. */
const COPY = {
  en: {
    title: "Choose Your Path",
    subtitle: "Select one to personalize your wellness journey.",
    group: "Choose male or female",
    hint: "TAP A FIGURE TO BEGIN",
    select: "SELECT",
    selected: "SELECTED",
    again: "Choose again",
    label: { male: "MALE", female: "FEMALE" },
    aria: { male: "Male", female: "Female" },
    line: { male: "Strength, rooted in nature", female: "Balance, grown from the earth" },
    cont: { male: "CONTINUE AS MALE", female: "CONTINUE AS FEMALE" },
  },
  ta: {
    title: "உங்கள் பாதையைத் தேர்ந்தெடுங்கள்",
    subtitle: "உங்கள் நல வாழ்வுப் பயணத்தைத் தனிப்பயனாக்க ஒன்றைத் தேர்ந்தெடுங்கள்.",
    group: "ஆண் அல்லது பெண்ணைத் தேர்ந்தெடுக்கவும்",
    hint: "தொடங்க ஒரு உருவத்தைத் தொடவும்",
    select: "தேர்வு செய்",
    selected: "தேர்ந்தெடுக்கப்பட்டது",
    again: "மீண்டும் தேர்ந்தெடு",
    label: { male: "ஆண்", female: "பெண்" },
    aria: { male: "ஆண்", female: "பெண்" },
    line: { male: "இயற்கையில் வேரூன்றிய வலிமை", female: "மண்ணில் வளர்ந்த சமநிலை" },
    cont: { male: "ஆணாகத் தொடரவும்", female: "பெண்ணாகத் தொடரவும்" },
  },
};

const BLOBS = [
  "60% 40% 55% 45% / 50% 60% 40% 50%",
  "42% 58% 46% 54% / 58% 44% 56% 42%",
];

// 8 leaves only; the last 4 are hidden on small screens
const LEAVES = Array.from({ length: 8 }, (_, i) => ({
  left: (i * 37 + 5) % 100,
  size: 7 + (i % 4) * 3,
  dur: 16 + (i % 5) * 3,
  delay: -((i * 2.3) % 16),
  sway: (i % 2 ? 1 : -1) * (24 + (i % 4) * 10),
}));

// Gold fireflies: 14 total, the last 6 hidden on small screens
const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 29 + 7) % 96,
  top: 20 + ((i * 17) % 65),
  size: 3 + (i % 3) * 1.5,
  dur: 9 + (i % 5) * 2.2,
  delay: -((i * 1.9) % 12),
  fx: (i % 2 ? 1 : -1) * (30 + (i % 4) * 18),
  fy: -(40 + (i % 5) * 22),
}));

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&family=Hanken+Grotesk:wght@400;500;600&display=swap";
const SERIF = "font-['Fraunces',Georgia,serif]";
const SANS = "font-['Hanken_Grotesk',system-ui,sans-serif]";

/* Only transform + opacity are animated, so everything runs on the GPU compositor. */
const STYLE_TAG = (
  <style>{`
@keyframes gd-drift { 0%,100% { transform: translate3d(0,0,0) rotate(0deg) } 50% { transform: translate3d(0,-24px,0) rotate(20deg) } }
@keyframes gd-leaf  { 0% { transform: translate3d(0,0,0) rotate(0); opacity: 0 } 15% { opacity: .8 } 50% { transform: translate3d(var(--sway),-55vh,0) rotate(160deg) } 85% { opacity: .8 } 100% { transform: translate3d(0,-110vh,0) rotate(320deg); opacity: 0 } }
@keyframes gd-float { 0%,100% { transform: translate3d(0,0,0) } 50% { transform: translate3d(0,-8px,0) } }
@keyframes gd-ring  { from { transform: translate(-50%,-50%) scale(.56); opacity: .6 } to { transform: translate(-50%,-50%) scale(1.22); opacity: 0 } }
@keyframes gd-glow  { 0%,100% { opacity: .4 } 50% { opacity: .95 } }
/* Logo: zoom in -> zoom out + full 3D flip, looping. Only transform/opacity, so no flicker. */
@keyframes gd-zoomflip {
  0%   { transform: scale(1)    rotateY(0deg) }
  25%  { transform: scale(1.18) rotateY(0deg) }
  55%  { transform: scale(1)    rotateY(360deg) }
  75%  { transform: scale(.92)  rotateY(360deg) }
  100% { transform: scale(1)    rotateY(360deg) }
}
.gd-zoomflip { animation: gd-zoomflip 3.5s cubic-bezier(.45,.05,.2,1) infinite; will-change: transform; transform-style: preserve-3d }
@keyframes gd-halo { 0%,100% { opacity: .35; transform: scale(.9) } 50% { opacity: .95; transform: scale(1.18) } }
.gd-halo { animation: gd-halo 3.6s ease-in-out infinite }

/* --- Background effects (transform + opacity only) --- */
@keyframes gd-aurora { 0% { transform: translate3d(-12%,0,0) skewY(-6deg) } 100% { transform: translate3d(12%,-6%,0) skewY(5deg) } }
.gd-aurora { animation: gd-aurora 18s ease-in-out infinite alternate; will-change: transform }
@keyframes gd-ray { 0%,100% { opacity: .25; transform: rotate(var(--r)) } 50% { opacity: .7; transform: rotate(calc(var(--r) + 4deg)) } }
.gd-ray { transform-origin: 50% 0; animation: gd-ray 9s ease-in-out infinite }
@keyframes gd-mist { from { transform: translate3d(-8%,0,0) } to { transform: translate3d(8%,0,0) } }
.gd-mist { animation: gd-mist 26s ease-in-out infinite alternate; will-change: transform }
@keyframes gd-fly {
  0%   { transform: translate3d(0,0,0); opacity: 0 }
  15%  { opacity: 1 }
  50%  { transform: translate3d(var(--fx),var(--fy),0) }
  85%  { opacity: 1 }
  100% { transform: translate3d(calc(var(--fx) * -.6),calc(var(--fy) * 1.6),0); opacity: 0 }
}
.gd-fly { opacity: 0; animation: gd-fly ease-in-out infinite; will-change: transform, opacity }
@keyframes gd-floor { to { transform: translate3d(0,56px,0) } }
.gd-floor { animation: gd-floor 3.4s linear infinite }
.gd-glow  { animation: gd-glow 4s ease-in-out infinite }
.gd-drift { animation: gd-drift 28s ease-in-out infinite; will-change: transform }
.gd-leaf  { opacity: 0; animation: gd-leaf linear infinite; will-change: transform, opacity }
.gd-float { animation: gd-float 6s ease-in-out infinite }
.gd-ring  { animation: gd-ring 2.4s ease-out infinite }
@media (prefers-reduced-motion: reduce) {
  .gd-drift, .gd-float, .gd-glow, .gd-zoomflip, .gd-halo, .gd-aurora, .gd-ray, .gd-mist, .gd-floor { animation: none }
  .gd-leaf, .gd-ring, .gd-fly { display: none }
}
`}</style>
);

/* ============================ Background =========================== */
/* Pure colour + soft gradient shapes (no image, no blur filters). Memoised: never re-renders. */

const BG = "#0a1c1e";

const Backdrop = memo(function Backdrop({ px, py }) {
  // two depth layers shift against the cursor (far moves little, near moves more)
  const farX = useTransform(px, (v) => v * -10);
  const farY = useTransform(py, (v) => v * -6);
  const nearX = useTransform(px, (v) => v * -26);
  const nearY = useTransform(py, (v) => v * -16);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh] overflow-hidden"
      style={{ backgroundColor: BG }}
    >
      {/* base atmosphere (every gradient fades to the same colour at 0 alpha) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, #16463e 0%, rgba(22,70,62,.55) 35%, rgba(22,70,62,0) 70%)," +
            "radial-gradient(ellipse at 88% 92%, rgba(229,187,114,.20) 0%, rgba(229,187,114,0) 55%)," +
            "radial-gradient(ellipse at 8% 8%, rgba(47,154,107,.22) 0%, rgba(47,154,107,0) 50%)",
        }}
      />

      {/* FAR layer: aurora band + light rays */}
      <motion.div className="absolute inset-0" style={{ x: farX, y: farY }}>
        <div className="absolute -inset-x-1/4 top-[6%] h-[46%]">
          <div
            className="gd-aurora h-full w-full opacity-70"
            style={{
              background:
                "linear-gradient(100deg, rgba(47,154,107,0) 0%, rgba(47,154,107,.30) 22%, rgba(127,200,169,.22) 42%, rgba(229,187,114,.22) 62%, rgba(229,187,114,0) 85%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 0%, rgba(0,0,0,0) 70%)",
              maskImage: "radial-gradient(ellipse at 50% 50%, #000 0%, rgba(0,0,0,0) 70%)",
            }}
          />
        </div>
        {[
          { l: "18%", r: "-14deg", w: "9rem", d: "0s" },
          { l: "46%", r: "-4deg", w: "12rem", d: "-3s" },
          { l: "74%", r: "9deg", w: "8rem", d: "-6s" },
        ].map(({ l, r, w, d }, i) => (
          <span
            key={i}
            className={`gd-ray absolute -top-10 h-[75%] ${i === 2 ? "hidden md:block" : ""}`}
            style={{
              left: l,
              width: w,
              "--r": r,
              animationDelay: d,
              background: "linear-gradient(180deg, rgba(246,220,154,.22) 0%, rgba(246,220,154,0) 100%)",
              clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)",
            }}
          />
        ))}
      </motion.div>

      {/* perspective floor grid, scrolls toward the viewer */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] [perspective:700px]">
        <div
          className="absolute bottom-0 left-1/2 h-[140%] w-[220%] overflow-hidden opacity-[.16]"
          style={{
            transform: "translateX(-50%) rotateX(72deg)",
            transformOrigin: "50% 100%",
            WebkitMaskImage: "linear-gradient(to top, #000 5%, rgba(0,0,0,0) 80%)",
            maskImage: "linear-gradient(to top, #000 5%, rgba(0,0,0,0) 80%)",
          }}
        >
          <div
            className="gd-floor absolute inset-x-0 -top-14 bottom-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(229,187,114,.9) 1px, rgba(229,187,114,0) 1px), linear-gradient(90deg, rgba(229,187,114,.9) 1px, rgba(229,187,114,0) 1px)",
              backgroundSize: "56px 56px",
            }}
          />
        </div>
      </div>

      {/* MID layer: drifting colour blobs */}
      {[
        { c: "47,154,107", a: ".36", cls: "-left-24 -top-24 h-[26rem] w-[26rem]", r: BLOBS[0], d: "0s" },
        { c: "229,187,114", a: ".22", cls: "-right-28 top-1/4 h-[30rem] w-[30rem]", r: BLOBS[1], d: "-9s" },
        { c: "47,154,107", a: ".28", cls: "-bottom-32 left-1/4 hidden h-[28rem] w-[28rem] md:block", r: BLOBS[0], d: "-17s" },
      ].map(({ c, a, cls, r, d }, i) => (
        <span
          key={i}
          className={`gd-drift absolute ${cls}`}
          style={{
            background: `radial-gradient(closest-side, rgba(${c},${a}), rgba(${c},0))`,
            borderRadius: r,
            animationDelay: d,
          }}
        />
      ))}

      {/* mist: two slow layers moving opposite ways */}
      <span
        className="gd-mist absolute -inset-x-[10%] bottom-[8%] h-[30%]"
        style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(207,225,215,.10), rgba(207,225,215,0) 65%)" }}
      />
      <span
        className="gd-mist absolute -inset-x-[10%] bottom-[22%] hidden h-[26%] md:block"
        style={{
          animationDirection: "alternate-reverse",
          animationDuration: "34s",
          background: "radial-gradient(ellipse at 50% 50%, rgba(207,225,215,.08), rgba(207,225,215,0) 65%)",
        }}
      />

      {/* NEAR layer: leaves + fireflies (moves most with the cursor) */}
      <motion.div className="absolute inset-0" style={{ x: nearX, y: nearY }}>
        {LEAVES.map(({ left, size, dur, delay, sway }, i) => (
          <span
            key={i}
            className={`gd-leaf absolute -bottom-4 bg-[#cfe0a8]/60 ${i > 3 ? "hidden md:block" : ""}`}
            style={{ left: `${left}%`, width: size, height: size * 1.6, borderRadius: "80% 0 80% 0", animationDuration: `${dur}s`, animationDelay: `${delay}s`, "--sway": `${sway}px` }}
          />
        ))}
        {FIREFLIES.map(({ left, top, size, dur, delay, fx, fy }, i) => (
          <span
            key={`f${i}`}
            className={`gd-fly absolute rounded-full bg-[#f6dc9a] ${i > 7 ? "hidden md:block" : ""}`}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              boxShadow: "0 0 10px 3px rgba(246,220,154,.55)",
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
              "--fx": `${fx}px`,
              "--fy": `${fy}px`,
            }}
          />
        ))}
      </motion.div>

      {/* soft vignette keeps edges calm and text readable */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(10,28,30,0) 55%, rgba(10,28,30,.65) 100%)" }}
      />
    </div>
  );
});

/* ============================== Figure ============================= */

const Figure = memo(function Figure({ opt, t, ta, chosen, hover, onPick, onHover, px, py }) {
  const active = chosen === opt.id;
  const hidden = Boolean(chosen) && !active;
  const focusOn = active || (!chosen && hover === opt.id);
  const dim = !chosen && hover && hover !== opt.id;
  const left = opt.side === "left";
  const x = useTransform(px, (v) => v * opt.depth);
  const y = useTransform(py, (v) => v * (opt.depth / 2));

  // Tamil script is not letter-spaced (it breaks the joined letter shapes)
  const track = (cls) => (ta ? "" : cls);

  // after choosing: the picked figure glides to the centre, the other fades away
  const pos = active ? (left ? "translate-x-[calc(50%+var(--g))]" : "translate-x-[calc(-50%-var(--g))]") : "";

  return (
    <motion.div
      initial={{ opacity: 0, x: left ? -60 : 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
      className={`flex w-full max-w-[18rem] ${left ? "justify-self-end" : "justify-self-start"}`}
    >
      <button
        type="button"
        onClick={() => onPick(opt.id)}
        onPointerEnter={() => onHover(opt.id)}
        onPointerLeave={() => onHover(null)}
        // only keyboard focus highlights; a mouse click must not leave the figure "hovered"
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover(opt.id)}
        onBlur={() => onHover(null)}
        aria-pressed={active}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : 0}
        aria-label={t.aria[opt.id]}
        className={`relative isolate flex w-full select-none flex-col items-center rounded-[2rem] transition-[transform,opacity,visibility] duration-[800ms] ease-[cubic-bezier(.2,.8,.2,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e9b95a] ${pos} ${
          active ? "scale-[1.04]" : ""
        } ${hidden ? "pointer-events-none invisible scale-90 opacity-0" : dim ? "scale-[.95] opacity-50" : "opacity-100"}`}
      >
        {/* organic backdrop shape: only transform/opacity animate (shape swaps once on hover) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[40%] -z-10 h-[88%] w-[150%] -translate-x-1/2 -translate-y-1/2"
          style={{ background: opt.blob }}
          animate={{
            borderRadius: focusOn ? BLOBS[1] : BLOBS[0],
            scale: focusOn ? 1.08 : 0.94,
            opacity: focusOn ? 0.9 : 0.55,
            rotate: focusOn ? 6 : 0,
          }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        />

        {/* growth rings when selected (CSS, 2 only) */}
        {active &&
          [0, 1].map((r) => (
            <span
              key={r}
              aria-hidden="true"
              className="gd-ring pointer-events-none absolute left-1/2 top-[40%] -z-10 aspect-square w-[82%] rounded-full border border-[#e9b95a]/45"
              style={{ animationDelay: `${r * 1.2}s` }}
            />
          ))}

        {/* figure: fixed box + object-contain = never cropped or stretched */}
        <motion.span className="relative block h-[clamp(110px,calc(100svh_-_var(--figres)),560px)] w-full" style={{ x, y }}>
          <motion.span
            className="block h-full w-full origin-bottom"
            animate={{ scale: focusOn ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 16 }}
          >
            <span className="gd-float relative block h-full w-full" style={{ animationDelay: left ? "0s" : "-3s" }}>
              {/* blurred copy = image-shaped glow. Mounted only while the figure is
                  highlighted, and only on larger screens, so phones never pay for it */}
              {focusOn && (
                <img
                  src={opt.img}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  decoding="async"
                  className="gd-glow absolute inset-0 hidden h-full w-full scale-105 object-contain object-bottom blur-xl brightness-150 saturate-150 sm:block"
                />
              )}
              <img
                src={opt.img}
                alt=""
                draggable={false}
                decoding="async"
                fetchPriority="high"
                className="relative h-full w-full object-contain object-bottom drop-shadow-[0_0_14px_rgba(255,214,130,.55)]"
              />
            </span>
          </motion.span>
          {/* cheap ground shadow instead of a drop-shadow filter on the moving image */}
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 left-1/2 h-5 w-[75%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(233,185,90,.5),transparent)]" />
        </motion.span>

        {/* label */}
        <span className="mt-4 flex w-full shrink-0 flex-col items-center">
          <span className={`${SERIF} text-2xl font-bold ${track("tracking-[0.14em]")} text-[#f1ead7] sm:text-3xl`}>{t.label[opt.id]}</span>
          <span className={`${SERIF} mt-1 max-w-[20rem] text-center text-base ${ta ? "" : "italic"} text-[#b9c9a3] sm:text-lg`}>{t.line[opt.id]}</span>
          <span
            aria-hidden="true"
            className={`mt-3 h-px w-32 origin-center bg-gradient-to-r from-transparent via-[#e9b95a] to-transparent transition-[transform,opacity] duration-700 ${focusOn ? "scale-x-100 opacity-100" : "scale-x-[.3] opacity-40"}`}
          />
          <span className={`${SANS} mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${track("tracking-[0.25em]")} text-[#e9b95a]`}>
            {active ? (
              <>
                <Check size={13} aria-hidden="true" /> {t.selected}
              </>
            ) : (
              t.select
            )}
          </span>
        </span>
      </button>
    </motion.div>
  );
});

/* ============================== Page =============================== */

export default function Gender() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const reduce = useReducedMotion();
  const timer = useRef(0);
  const [chosen, setChosen] = useState(null);
  const [hover, setHover] = useState(null);
  const [leaving, setLeaving] = useState(false);

  const ta = lang === "ta";
  const t = useMemo(() => COPY[ta ? "ta" : "en"], [ta]);
  const track = (cls) => (ta ? "" : cls);
  const leaveMs = reduce ? 0 : LEAVE_MS;

  // load fonts once via <link> (faster than a CSS @import inside a <style> tag)
  useEffect(() => {
    if (document.getElementById("lv-fonts")) return;
    const pre = document.createElement("link");
    pre.rel = "preconnect";
    pre.href = "https://fonts.gstatic.com";
    pre.crossOrigin = "";
    const link = document.createElement("link");
    link.id = "lv-fonts";
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.append(pre, link);
  }, []);

  // cursor parallax for the figures: mouse only, paused once a figure is picked
  const mx = useMotionValue(0), my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduce || chosen || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      mx.set(0);
      my.set(0);
      return undefined;
    }
    const move = (e) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, chosen, mx, my]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Paint the page itself with the theme colour: fade-out / overscroll / route change never flash white
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.backgroundColor;
    root.style.backgroundColor = BG;
    return () => {
      root.style.backgroundColor = prev;
    };
  }, []);

  const next = () => {
    if (!chosen || leaving) return;
    setLeaving(true);
    // wait for the whole fade so the route never changes mid-transition
    timer.current = setTimeout(() => navigate(`${NEXT_PAGE}?gender=${chosen}`, { state: { gender: chosen } }), leaveMs);
  };

  const reset = () => {
    setChosen(null);
    setHover(null); // otherwise one figure can stay dimmed
  };

  return (
    <main
      style={{ "--figres": ta ? "490px" : "424px", transitionDuration: `${leaveMs}ms` }}
      className={`relative isolate flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 py-4 text-[#f1ead7] transition-opacity ease-out ${leaving ? "opacity-0" : "opacity-100"}`}
    >
      {STYLE_TAG}
      <Backdrop px={px} py={py} />

      {/* brand logo: pinned top-left, zooms in/out and flips in 3D on a loop */}
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute left-4 top-4 z-10 sm:left-8 sm:top-6"
      >
        <div className="relative grid h-16 w-16 place-items-center sm:h-24 sm:w-24 [perspective:800px]">
          {/* golden halo pulsing behind the logo */}
          <span
            aria-hidden="true"
            className="gd-halo absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(233,185,90,.55),rgba(233,185,90,0))]"
          />
          <span className="gd-zoomflip relative block h-[78%] w-[78%]">
            <img
              src={logo}
              alt="Lemora Vanam"
              decoding="async"
              draggable={false}
              className="h-full w-full object-contain"
            />
          </span>
        </div>
      </motion.div>

      {/* heading */}
      <motion.header
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className="flex shrink-0 flex-col items-center text-center"
      >
        <span aria-hidden="true" className="gd-float mb-2 text-[#e9b95a] [@media(max-height:900px)]:hidden">
          <Sprout size={30} />
        </span>
        <p className={`${SANS} flex items-center gap-2 text-[11px] font-semibold tracking-[0.4em] text-[#b9c9a3]`}>
          <Leaf size={13} aria-hidden="true" /> LEMORA VANAM
        </p>
        <h1 className={`${SERIF} mt-3 text-[clamp(1.75rem,2.4vh+1.4rem,3rem)] font-bold leading-tight text-[#f1ead7]`}>{t.title}</h1>
        <p className={`${SERIF} mt-2 max-w-md text-base ${ta ? "" : "italic"} text-[#b9c9a3] sm:text-lg`}>{t.subtitle}</p>
      </motion.header>

      {/* the two figures
          --gap is the single source for the column gap; --g (half of it) drives
          the centring glide, so the two can never drift apart */}
      <div
        role="group"
        aria-label={t.group}
        className="relative mt-4 grid w-full max-w-4xl grid-cols-2 items-end gap-x-[var(--gap)] [--g:calc(var(--gap)_/_2)] [--gap:.5rem] sm:[--gap:2.5rem]"
      >
        {OPTIONS.map((opt) => (
          <Figure key={opt.id} opt={opt} t={t} ta={ta} chosen={chosen} hover={hover} onPick={setChosen} onHover={setHover} px={px} py={py} />
        ))}

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[8%] flex h-[62%] -translate-x-1/2 flex-col items-center transition-opacity duration-700 ${chosen ? "opacity-0" : "opacity-100"}`}
        >
          <span className="w-px flex-1 bg-gradient-to-b from-transparent to-[#e9b95a]/60" />
          <Leaf size={16} className="my-2 text-[#e9b95a]" />
          <span className="w-px flex-1 bg-gradient-to-t from-transparent to-[#e9b95a]/60" />
        </span>
      </div>

      {/* continue / choose again */}
      <div className="mt-4 flex min-h-[88px] shrink-0 flex-col items-center gap-3" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {chosen ? (
            <motion.div
              key={chosen}
              initial={{ opacity: 0, scale: 0.88, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.button
                type="button"
                onClick={next}
                disabled={leaving}
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`${SANS} group relative flex h-[54px] items-center gap-4 overflow-hidden rounded-full bg-gradient-to-r from-[#e9b95a] via-[#f6dc9a] to-[#d99a2b] px-8 text-[13px] font-bold ${track("tracking-[0.18em]")} text-[#1a2a1c] shadow-[0_0_28px_rgba(233,185,90,.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9b95a] sm:px-10`}
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/25 transition-transform duration-700 group-hover:translate-x-[320%]" />
                <span className="relative">{t.cont[chosen]}</span>
                <ArrowRight size={18} aria-hidden="true" className="relative transition-transform duration-300 group-hover:translate-x-1.5" />
              </motion.button>
              <button
                type="button"
                onClick={reset}
                disabled={leaving}
                className={`${SANS} flex items-center gap-1.5 text-xs font-medium text-[#b9c9a3] underline underline-offset-4 transition-colors hover:text-[#f1ead7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9b95a]`}
              >
                <RotateCcw size={12} aria-hidden="true" /> {t.again}
              </button>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`${SANS} text-[11px] font-semibold ${track("tracking-[0.3em]")} text-[#b9c9a3]/80`}
            >
              {t.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}