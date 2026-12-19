import React, { memo, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import logo from "../assets/Logo-mark.png"; // logo kept as-is
import { Leaf, Sprout } from "lucide-react";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Config & Data ============================ */

const NEXT_PAGE = "/gen";

const SECTION_IDS = ["top", "why", "journey", "vision", "join"];

const NAV_ITEMS = [
  { id: "why", label: "Why", mobile: true },
  { id: "journey", label: "Journey", mobile: false },
  { id: "vision", label: "Vision", mobile: false },
  { id: "join", label: "Join", mobile: true },
];

const RAIL_ITEMS = [{ id: "top", label: "Home" }, ...NAV_ITEMS];

const STATEMENT =
  "Real wellness begins with what we eat each day. Inspired by nature and age-old wisdom, we bring pure, balanced nutrition to every home, one simple meal at a time.";

const STAGES = [
  ["01 / Little ones", "Roots of health.", "Gentle, wholesome nutrition that helps young minds and bodies grow strong."],
  ["02 / Young achievers", "Fuel for big goals.", "Clean energy for studies, sports and everything that keeps you moving."],
  ["03 / Working adults", "Balance in a busy world.", "Easy daily nutrition that fits your schedule and keeps you steady."],
  ["04 / Golden years", "Strength that lasts.", "Caring, easy-to-digest nourishment for a healthy and graceful life."],
];

const LIST = [
  ["01", "Rooted in nature, guided by tradition"],
  ["02", "Pure ingredients you can trust"],
  ["03", "Daily nutrition for every age"],
  ["04", "Made simple for the whole family"],
];

const MARQUEE_WORDS = ["Nourishment for every generation", "Ancient", "Mystery", "Nature"];

// Seamless 400px-wide wave path repeating every 100px
const WAVE = "M-100 0 q25 -7 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V200 H-100 Z";

/* ---------- Style tokens ---------- */
const PAD = "px-5 md:px-12";
const SANS = "font-['Hanken_Grotesk',system-ui,sans-serif]";
const EYEBROW = `text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.3em] ${SANS}`;
const NAV_TEXT = `text-[11px] sm:text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] md:tracking-[0.22em] ${SANS}`;
const GOLD_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72] rounded-sm";

/* ---------- Hero title theme ---------- */
// "LEMORA": letters from this index on ("RA") get the highlight. Use 4 for "RA", 5 for only "A", etc.
const LEMORA_HIGHLIGHT_FROM = 4;
// Animated colour classes live in the CSS block (lm-flow-*, lm-stroke)
const LEMORA_BASE = "lm-flow lm-flow-gold";
const LEMORA_HOT = "lm-flow lm-flow-green lm-pulse";
const VANAM_CLASS = "lm-flow lm-flow-aurora lm-stroke";
const WAVE_STAGGER = 0.45; // seconds of colour delay between neighbouring letters

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&family=Hanken+Grotesk:wght@400;500;600&display=swap";

/* ---------- 3D scene data ---------- */

// Leaves orbiting the golden orb (angle in deg, radius in px, height offset)
const ORBIT_LEAVES = Array.from({ length: 10 }, (_, i) => ({
  angle: (i / 10) * 360,
  radius: 250 + (i % 3) * 46,
  lift: ((i % 5) - 2) * 34,
  size: 18 + (i % 4) * 6,
  tilt: (i % 2 ? 1 : -1) * (20 + (i % 3) * 14),
}));

// Leaves floating at different depths (z) for mouse parallax
const DEPTH_LEAVES = [
  { x: 8, y: 22, z: -260, size: 26, depth: 10, dur: 9 },
  { x: 86, y: 18, z: -180, size: 22, depth: 16, dur: 11 },
  { x: 18, y: 58, z: 140, size: 34, depth: 38, dur: 8 },
  { x: 78, y: 52, z: 220, size: 40, depth: 52, dur: 10 },
  { x: 48, y: 12, z: -320, size: 18, depth: 8, dur: 12 },
  { x: 92, y: 70, z: 80, size: 28, depth: 28, dur: 9 },
  { x: 4, y: 76, z: 260, size: 36, depth: 56, dur: 13 },
];

const RINGS = [
  { inset: "-12%", rx: 70, ry: 0, dur: 22, o: 0.6 },
  { inset: "-26%", rx: 20, ry: 60, dur: 30, o: 0.4 },
  { inset: "-42%", rx: 100, ry: 20, dur: 38, o: 0.28 },
];

const GRID_BG =
  "linear-gradient(rgba(229,187,114,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(229,187,114,.35) 1px,transparent 1px)";

/* ============================ Motion Presets ============================ */

const EASE = [0.2, 0.8, 0.2, 1];

const heroContainer = {
  hidden: {},
  show: { transition: { delayChildren: 0.1, staggerChildren: 0.07 } },
};

const lineVariant = {
  hidden: {},
  show: { transition: { staggerChildren: 0.02 } },
};

const letterVariant = {
  hidden: { y: "110%", rotateX: -90, opacity: 0 },
  show: { y: 0, rotateX: 0, opacity: 1, transition: { duration: 1, ease: EASE } },
};

const CSS = `
@keyframes lm-grid { to { transform: translate3d(0,64px,0) } }
/* Hero scrolled out of view: freeze all CSS animations inside it */
[data-paused="true"] * { animation-play-state: paused !important }
@keyframes lm-foil { 0%,100% { background-position: 0% 50% } 50% { background-position: 100% 50% } }
@keyframes lm-bob { 0%,100% { transform: translate3d(0,0,0) } 50% { transform: translate3d(0,-14px,0) } }
.lm-grid { animation: lm-grid 3.2s linear infinite }
.lm-foil { background-size: 220% 100%; animation: lm-foil 9s ease-in-out infinite }
.lm-bob { animation: lm-bob 7s ease-in-out infinite }
.lm-3d { transform-style: preserve-3d }
@keyframes lm-pulse {
  0%,100% { filter: drop-shadow(0 0 6px rgba(61,255,176,.45)) }
  50% { filter: drop-shadow(0 0 20px rgba(61,255,176,.95)) }
}
.lm-pulse { animation: lm-pulse 3.2s ease-in-out infinite }

/* Hero title colour motion: gradient slides through each letter (staggered per letter = wave) */
@keyframes lm-flow { from { background-position: 0% 50% } to { background-position: 100% 50% } }
.lm-flow {
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: lm-flow 4.5s ease-in-out infinite alternate;
}
/* Highlighter colour family: yellow, amber, lime, mint, aqua */
.lm-flow-gold { background-image: linear-gradient(100deg,#ffd23f,#fff3a0,#c6ff3d,#ffb830,#fff3a0,#ffd23f) }
.lm-flow-green { background-image: linear-gradient(100deg,#3dffb0,#b8ff6a,#eaffd0,#34e0d0,#b8ff6a,#3dffb0) }

/* Marker band: same flowing gradient, but a plain background (no text clip) */
.lm-mark { background-size: 300% 100%; animation: lm-flow 4.5s ease-in-out infinite alternate }

/* VANAM outline cycles through the brand colours */
@keyframes lm-stroke {
  0%,100% { -webkit-text-stroke-color: #ffd23f }
  25% { -webkit-text-stroke-color: #c6ff3d }
  50% { -webkit-text-stroke-color: #3dffb0 }
  75% { -webkit-text-stroke-color: #fff3a0 }
}
.lm-stroke { animation: lm-stroke 6s linear infinite }
.lm-flow-aurora { background-image: linear-gradient(100deg,#ffd23f,#c6ff3d,#3dffb0,#34e0d0,#fff3a0,#ffb830,#ffd23f) }

/* Classes that share the same element must declare their animations together,
   otherwise the later animation shorthand overrides the earlier one. */
.lm-flow.lm-pulse { animation: lm-flow 4.5s ease-in-out infinite alternate, lm-pulse 3.2s ease-in-out infinite }
.lm-flow.lm-stroke { animation: lm-flow 4.5s ease-in-out infinite alternate, lm-stroke 6s linear infinite }

@media (prefers-reduced-motion: reduce) { .lm-grid, .lm-foil, .lm-bob, .lm-pulse, .lm-flow, .lm-mark, .lm-stroke, .lm-flow.lm-pulse, .lm-flow.lm-stroke { animation: none } }
`;

/* ============================ Custom Hooks ============================ */

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => !reduced() && !window.matchMedia("(pointer: coarse)").matches;

/* Runs fn once now, then at most once per frame on scroll/resize. Returns cleanup. */
const onFrameScroll = (fn) => {
  let raf = 0;
  const kick = () => {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        fn();
      });
  };
  fn();
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick, { passive: true });
  return () => {
    removeEventListener("scroll", kick);
    removeEventListener("resize", kick);
    cancelAnimationFrame(raf);
  };
};

function useBrandFonts() {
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
}

function useLenis() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.06, smoothWheel: true });
    let raf = 0;

    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      e.preventDefault();
      lenis.scrollTo(a.getAttribute("href"), { duration: 1.4 });
    };

    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);
}

function useScrollFx(barRef) {
  useEffect(() => {
    const noMotion = reduced();
    const els = [...document.querySelectorAll("[data-skew]")];
    let last = scrollY;
    let skew = 0;
    let raf = 0;

    const loop = () => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const target = noMotion ? 0 : Math.max(-6, Math.min(6, (y - last) * 0.25));
      skew += (target - skew) * 0.1;
      last = y;
      if (!noMotion) els.forEach((e) => (e.style.transform = `skewY(${skew.toFixed(2)}deg)`));
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      raf = Math.abs(skew) > 0.01 || target !== 0 ? requestAnimationFrame(loop) : 0;
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick, { passive: true });
    kick();

    return () => {
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [barRef]);
}

function useInteractions() {
  useEffect(() => {
    const burst = (x, y) => {
      if (reduced()) return;
      const ring = document.createElement("span");
      Object.assign(ring.style, {
        position: "fixed",
        left: `${x - 8}px`,
        top: `${y - 8}px`,
        width: "16px",
        height: "16px",
        borderRadius: "9999px",
        border: "1.5px solid #e5bb72",
        pointerEvents: "none",
        zIndex: "9998",
      });
      document.body.appendChild(ring);
      ring.animate(
        [
          { transform: "scale(.3)", opacity: 0.9 },
          { transform: "scale(4.5)", opacity: 0 },
        ],
        { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" }
      ).onfinish = () => ring.remove();

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const dist = 34 + Math.random() * 16;
        const el = document.createElement("span");
        Object.assign(el.style, {
          position: "fixed",
          left: `${x - 2}px`,
          top: `${y - 5}px`,
          width: "4px",
          height: "10px",
          borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%",
          background: "linear-gradient(#fdf0cd,#c58a2c)",
          pointerEvents: "none",
          zIndex: "9998",
        });
        document.body.appendChild(el);
        const rot = (a * 180) / Math.PI + 90;
        el.animate(
          [
            { transform: `rotate(${rot}deg) translate(0,0)`, opacity: 1 },
            {
              transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) rotate(${rot}deg) scale(.3)`,
              opacity: 0,
            },
          ],
          { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" }
        ).onfinish = () => el.remove();
      }
    };

    const onClick = (e) => burst(e.clientX, e.clientY);
    document.addEventListener("click", onClick);

    const magnets = [...document.querySelectorAll("[data-magnet]")].map((el) => {
      el.style.transition = "transform .25s ease-out, color .3s, background-color .3s";
      const move = (e) => {
        if (reduced()) return;
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      };
      const out = () => {
        el.style.transform = "";
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", out);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", out);
      };
    });

    return () => {
      document.removeEventListener("click", onClick);
      magnets.forEach((off) => off());
    };
  }, []);
}

function useActiveSection() {
  const [activeSection, setActiveSection] = useState("top");

  useEffect(() => {
    const updateActive = () => {
      const vh = window.innerHeight;
      const doc = document.documentElement;
      if (window.scrollY + vh >= doc.scrollHeight - 48) {
        setActiveSection("join");
        return;
      }
      const triggerY = vh * 0.42;
      let current = "top";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= triggerY) current = id;
      }
      setActiveSection(current);
    };

    return onFrameScroll(updateActive);
  }, []);

  return [activeSection, setActiveSection];
}

function useScrollLinked(textRef, stackRef) {
  const [wordProgress, setWordProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const update = () => {
      const vh = innerHeight;
      const t = textRef.current;
      if (t) {
        const r = t.getBoundingClientRect();
        // 1% steps: state only changes (and re-renders) when the lit words can actually change
        setWordProgress(Math.round(clamp((vh * 0.85 - r.top) / (vh * 0.6 + r.height * 0.5)) * 100) / 100);
      }
      const st = stackRef.current;
      if (st) {
        const prog = clamp(-st.getBoundingClientRect().top / (st.offsetHeight - vh));
        setStageIndex(Math.min(STAGES.length - 1, Math.floor(prog * STAGES.length)));
      }
    };

    return onFrameScroll(update);
  }, [textRef, stackRef]);

  return { wordProgress, stageIndex };
}

/* Seal that spins with scroll velocity: fast scroll = fast spin, stop = slow idle. */
function useSealSpin() {
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { stiffness: 90, damping: 28, mass: 0.5 });
  const rotate = useMotionValue(0);
  const still = useRef(false);

  useEffect(() => {
    still.current = reduced();
  }, []);

  useAnimationFrame((_, delta) => {
    if (still.current) return;
    const ms = Math.min(delta || 16, 64);
    const speed = 7 + Math.min(320, Math.abs(smooth.get()) * 0.45);
    rotate.set(rotate.get() + (speed * ms) / 1000);
  });

  return rotate;
}

/* ============================ 3D Scene ============================ */

/* Leaf shape used across the 3D scene */
function LeafShape({ size, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`block bg-gradient-to-br from-[#e6f0c4] via-[#a9c98a] to-[#4f7d52] shadow-[0_0_14px_3px_rgba(229,187,114,.3)] ${className}`}
      style={{ width: size, height: size * 1.6, borderRadius: "80% 0 80% 0" }}
    />
  );
}

/* Leaf floating at a fixed depth; shifts against the cursor (nearer = moves more). */
function DepthLeaf({ x, y, z, size, depth, dur, mx, my }) {
  const px = useTransform(mx, [-0.5, 0.5], [depth, -depth]);
  const py = useTransform(my, [-0.5, 0.5], [depth * 0.6, -depth * 0.6]);
  return (
    <motion.div
      className="lm-3d absolute"
      style={{ left: `${x}%`, top: `${y}%`, x: px, y: py, z }}
    >
      <motion.div
        className="lm-3d"
        animate={{ rotateY: [0, 360], rotateZ: [-18, 18, -18], y: [0, -18, 0] }}
        transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
      >
        <LeafShape size={size} />
      </motion.div>
    </motion.div>
  );
}

/* Golden orb with tilted rings and a ring of leaves orbiting in 3D. */
function GoldenOrb() {
  return (
    <div className="lm-3d relative h-[min(44vh,44vw)] w-[min(44vh,44vw)] min-h-[180px] min-w-[180px]">
      {/* soft glow behind the orb */}
      <span
        aria-hidden="true"
        className="absolute -inset-[30%] rounded-full bg-[radial-gradient(closest-side,rgba(229,187,114,.35),transparent)] blur-2xl"
      />

      {/* sphere */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #fff4d2 0%, #e5bb72 32%, #9c6f2b 66%, #2a1a05 100%)",
          boxShadow:
            "0 0 80px 10px rgba(229,187,114,.35), inset -24px -30px 60px rgba(0,0,0,.45)",
        }}
        animate={{ y: [0, -14, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* tilted rings */}
      {RINGS.map(({ inset, rx, ry, dur, o }, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="lm-3d absolute rounded-full border border-[#e5bb72]"
          style={{ inset, opacity: o }}
          initial={{ rotateX: rx, rotateY: ry }}
          animate={{ rotateX: rx + (i % 2 ? -360 : 360), rotateY: ry + 360 }}
          transition={{ duration: dur, repeat: Infinity, ease: "linear" }}
        />
      ))}

      {/* orbiting leaves */}
      <motion.div
        aria-hidden="true"
        className="lm-3d absolute inset-0"
        animate={{ rotateY: 360 }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
      >
        {ORBIT_LEAVES.map(({ angle, radius, lift, size, tilt }, i) => (
          <span
            key={i}
            className="lm-3d absolute left-1/2 top-1/2"
            style={{
              transform: `translate(-50%,-50%) rotateY(${angle}deg) translateZ(${radius}px) translateY(${lift}px) rotateZ(${tilt}deg)`,
            }}
          >
            <LeafShape size={size} />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* Perspective floor grid that scrolls toward the viewer. */
function GridFloor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-1/2 h-[70%] w-[220%] overflow-hidden opacity-40"
      style={{
        transform: "translateX(-50%) rotateX(74deg)",
        transformOrigin: "50% 100%",
        WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
        maskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
      }}
    >
      {/* starts 64px high so one 64px slide loops seamlessly */}
      <div
        className="lm-grid absolute inset-x-0 -top-16 bottom-0"
        style={{ backgroundImage: GRID_BG, backgroundSize: "64px 64px" }}
      />
    </div>
  );
}

/* Full hero 3D scene: replaces the old background image. */
function HeroScene({ mx, my, scrollYProgress }) {
  const spring = { stiffness: 80, damping: 20, mass: 0.6 };
  const sx = useSpring(mx, spring);
  const sy = useSpring(my, spring);

  const rotY = useTransform(sx, [-0.5, 0.5], [14, -14]);
  const rotX = useTransform([sy, scrollYProgress], ([m, s]) => m * -10 + s * 28);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ perspective: 1200 }}
    >
      {/* base atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,#16463e_0%,#0d2a2b_45%,#0a1c1e_80%)]" />

      <GridFloor />

      <motion.div
        className="lm-3d absolute inset-0"
        style={{ rotateX: rotX, rotateY: rotY, scale }}
      >
        {/* orb centered in the upper two-thirds so the title stays readable */}
        <div className="lm-3d absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2">
          <GoldenOrb />
        </div>

        {DEPTH_LEAVES.map((leaf, i) => (
          <DepthLeaf key={i} {...leaf} mx={sx} my={sy} />
        ))}
      </motion.div>

      {/* readability gradient behind hero text */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,28,30,.25),rgba(10,28,30,0)_40%,rgba(10,28,30,.85))]" />
    </div>
  );
}

/* Sticky 3D backdrop for the content sections (replaces second.png). */
function SectionBackdrop() {
  const { scrollYProgress } = useScroll();
  const rotateY = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [62, 24]);

  return (
    <div aria-hidden="true" className="sticky top-0 -mb-[100vh] h-screen w-full overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_40%,#12403a_0%,#0c2426_50%,#0a1c1e_85%)]" />

      <div
        className="absolute right-[-12vw] top-1/2 h-[min(80vh,80vw)] w-[min(80vh,80vw)] -translate-y-1/2 opacity-70"
        style={{ perspective: 1000 }}
      >
        <motion.div className="lm-3d relative h-full w-full" style={{ rotateX, rotateY }}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="absolute rounded-full border border-[#e5bb72]"
              style={{
                inset: `${i * 9}%`,
                opacity: 0.45 - i * 0.08,
                transform: `translateZ(${(i - 1.5) * 60}px)`,
              }}
            />
          ))}
          <span className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle_at_30%_28%,#fff4d2,#e5bb72_40%,#7a4f14)] shadow-[0_0_60px_8px_rgba(229,187,114,.35)]" />
        </motion.div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#0a1c1e]/90 via-[#0a1c1e]/60 to-transparent" />

      {Array.from({ length: 14 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 h-1 w-1 rounded-full bg-[#ffe39a] shadow-[0_0_8px_2px_#ffc94d]"
          style={{ left: `${(i * 37) % 100}%` }}
          animate={{ y: [0, -900], opacity: [0, 0.9, 0] }}
          transition={{
            duration: 9 + (i % 6) * 2,
            delay: (i % 7) * 0.9,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

/* Scroll-drawn botanical vine in the left margin (decorative, no layout impact). */
const VINE_PATH =
  "M62 -20 C 14 90 106 190 50 300 C 6 400 98 500 44 610 C 10 690 84 780 52 900";

const VINE_LEAVES = [
  { at: 0.15, x: 64, y: 138, rotate: 34 },
  { at: 0.29, x: 40, y: 248, rotate: -132 },
  { at: 0.43, x: 62, y: 360, rotate: 28 },
  { at: 0.57, x: 40, y: 470, rotate: -126 },
  { at: 0.71, x: 60, y: 582, rotate: 32 },
  { at: 0.85, x: 40, y: 692, rotate: -128 },
];

function VineLeaf({ progress, at, x, y, rotate }) {
  const opacity = useTransform(progress, [at - 0.05, at + 0.01], [0, 1]);
  return (
    <motion.g style={{ opacity }} transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path
        d="M0 0C9-12 26-12 34 0 24 12 8 12 0 0Z"
        fill="currentColor"
        fillOpacity=".1"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path d="M3 0H30" stroke="currentColor" strokeWidth=".6" strokeOpacity=".75" />
    </motion.g>
  );
}

function BotanicalVine() {
  const { scrollYProgress } = useScroll();
  const draw = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.5 });
  const fade = useTransform(scrollYProgress, [0, 0.02, 0.97, 1], [0, 0.6, 0.6, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity: fade }}
      className="pointer-events-none fixed inset-y-0 left-0 z-[8] hidden w-24 md:block lg:w-32"
    >
      <svg viewBox="0 0 120 900" preserveAspectRatio="none" fill="none" className="h-full w-full text-[#e5bb72]">
        <motion.path
          d={VINE_PATH}
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity=".55"
          strokeLinecap="round"
          style={{ pathLength: draw }}
        />
        {VINE_LEAVES.map((leaf) => (
          <VineLeaf key={leaf.at} progress={draw} {...leaf} />
        ))}
      </svg>
    </motion.div>
  );
}

/* ============================ Subcomponents ============================ */

function Letters({ text, className = "", highlightFrom = -1, highlightClass = "", stagger }) {
  const { lang } = useLang();
  const display = translateText(text, lang);
  // Highlight is index-based, so only apply it to the untranslated (English) text.
  const canHighlight = display === text && highlightFrom >= 0;

  return splitGraphemes(display).map((ch, i) => {
    const isHot = canHighlight && i >= highlightFrom;
    return (
      <motion.span
        key={i}
        variants={letterVariant}
        whileHover={{
          y: -10,
          scale: 1.06,
          transition: { type: "spring", stiffness: 300, damping: 14 },
        }}
        className={`inline-block origin-bottom ${isHot ? highlightClass : className}`}
        style={stagger ? { animationDelay: `${-i * stagger}s` } : undefined}
      >
        {ch}
      </motion.span>
    );
  });
}

function HomeHeader({ activeSection, onSelect }) {
  const [hoveredNav, setHoveredNav] = useState(null);
  const isHomeActive = activeSection === "top";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between py-5 [text-shadow:0_1px_4px_rgba(0,0,0,.7)] ${PAD}`}>
      <a
        href="#top"
        onClick={() => onSelect("top")}
        aria-current={isHomeActive ? "page" : undefined}
        className={`relative flex items-center gap-2.5 transition-colors duration-300 ${NAV_TEXT} ${GOLD_FOCUS} ${
          isHomeActive
            ? "text-[#e5bb72] drop-shadow-[0_0_12px_rgba(229,187,114,0.45)]"
            : "text-[#f2ecdd]/85 hover:text-[#f2ecdd]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`grid place-items-center transition-all duration-300 ${
            isHomeActive ? "text-[#e5bb72] drop-shadow-[0_0_10px_rgba(229,187,114,0.6)]" : "text-[#e5bb72]/60"
          }`}
        >
          <Leaf size={14} />
        </span>
        <span>Lemora Vanam</span>
      </a>

      <nav
        aria-label="Page sections"
        onMouseLeave={() => setHoveredNav(null)}
        className={`flex items-center gap-5 sm:gap-8 md:gap-10 ${NAV_TEXT}`}
      >
        {NAV_ITEMS.map(({ id, label, mobile }) => {
          const isActive = activeSection === id;
          const isHovered = hoveredNav === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              onMouseEnter={() => setHoveredNav(id)}
              onFocus={() => setHoveredNav(id)}
              onBlur={() => setHoveredNav(null)}
              onClick={() => onSelect(id)}
              aria-current={isActive ? "location" : undefined}
              className={`relative py-1.5 transition-colors duration-200 ${GOLD_FOCUS} ${
                mobile ? "inline-flex items-center gap-1.5" : "hidden sm:inline-flex items-center gap-1.5"
              } ${
                isActive
                  ? "text-[#e5bb72] drop-shadow-[0_0_12px_rgba(229,187,114,0.45)]"
                  : "text-[#f2ecdd]/80 hover:text-[#fff6dc]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                  isActive ? "scale-100 bg-[#e5bb72] shadow-[0_0_8px_#e5bb72]" : "scale-0 bg-transparent"
                }`}
              />
              <span>{label}</span>

              {isHovered && !isActive && (
                <motion.span
                  layoutId="home-nav-hover"
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#f2ecdd]/45"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {isActive && (
                <motion.span
                  layoutId="home-nav-active"
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#e5bb72]/40 via-[#fff0c2] to-[#e5bb72] shadow-[0_0_12px_rgba(229,187,114,0.7)]"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                />
              )}
            </a>
          );
        })}
      </nav>
    </header>
  );
}

function SectionRail({ activeSection, onSelect }) {
  return (
    <aside
      aria-label="Section progress navigation"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 md:flex"
    >
      {RAIL_ITEMS.map(({ id, label }) => {
        const isActive = activeSection === id;
        return (
          <a
            key={id}
            href={`#${id}`}
            onClick={() => onSelect(id)}
            aria-label={`Jump to ${label}`}
            aria-current={isActive ? "location" : undefined}
            className={`group relative flex items-center gap-3 py-0.5 ${GOLD_FOCUS}`}
          >
            <span
              className={`pointer-events-none hidden text-xs font-medium uppercase tracking-[0.2em] transition-all duration-200 lg:block ${
                isActive
                  ? "translate-x-0 text-[#e5bb72] opacity-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]"
                  : "translate-x-2 text-[#f2ecdd]/90 opacity-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              }`}
            >
              {label}
            </span>
            <span className="relative flex h-3.5 w-3.5 items-center justify-center">
              {isActive && (
                <motion.span
                  layoutId="home-rail-ring"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#e5bb72]"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                />
              )}
              <span
                className={`rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2 w-2 bg-[#e5bb72] shadow-[0_0_12px_#e5bb72]"
                    : "h-1.5 w-1.5 bg-[#a9c4b4]/50 group-hover:scale-125 group-hover:bg-[#e5bb72]"
                }`}
              />
            </span>
          </a>
        );
      })}
    </aside>
  );
}

function HeroSection({ homeRef }) {
  const { scrollYProgress } = useScroll({ target: homeRef, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const textFade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 80, damping: 20, mass: 0.6 });
  const tiltY = useTransform(sx, [-0.5, 0.5], [7, -7]);
  const tiltX = useTransform(sy, [-0.5, 0.5], [-5, 5]);
  const shiftX = useTransform(sx, [-0.5, 0.5], [16, -16]);
  const sealSpin = useSealSpin();
  const inView = useInView(homeRef);

  const onHeroMove = (e) => {
    if (!finePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onHeroLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      ref={homeRef}
      onPointerMove={onHeroMove}
      onPointerLeave={onHeroLeave}
      id="top"
      data-paused={!inView}
      aria-label="Lemora Vanam"
      className="relative flex h-screen w-full flex-col justify-end overflow-hidden bg-[#0a1c1e]"
    >
      {/* 3D scene (no background image) */}
      <HeroScene mx={mx} my={my} scrollYProgress={scrollYProgress} />

      {/* Rotating circular badge */}
      <motion.div
        aria-hidden="true"
        className="absolute right-5 top-24 z-10 hidden h-28 w-28 md:right-12 md:block md:h-36 md:w-36"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 2.4, ease: EASE }}
      >
        <motion.svg viewBox="0 0 120 120" className="h-full w-full will-change-transform" style={{ rotate: sealSpin }}>
          <defs>
            <path id="lv-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
          </defs>
          <text fill="#e5bb72" fontSize="8" textLength="272" lengthAdjust="spacing" className="font-['Fraunces',serif]">
            <textPath href="#lv-circle" textLength="272" lengthAdjust="spacing">
              NOURISHMENT • EVERY GENERATION •{" "}
            </textPath>
          </text>
        </motion.svg>
        <span className="absolute inset-0 grid place-items-center text-xl text-[#e5bb72]">✦</span>
      </motion.div>

      {/* Hero foreground content */}
      <motion.div style={{ y: textY, opacity: textFade }} className={`relative z-10 pb-[7vh] ${PAD}`}>
        {/* Logo: unchanged */}
        <div className="relative mb-6 inline-block">
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#ffc94d]/40 blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.25, 0.8, 0.25], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
          <motion.img
            src={logo}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="relative h-14 w-auto md:h-20"
            initial={{ opacity: 0, scale: 0.4, rotate: -25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.8 },
              scale: { duration: 1, ease: EASE },
              rotate: { duration: 1, ease: EASE },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 },
            }}
          />
        </div>

        <motion.div
          className="relative overflow-hidden"
          style={{ x: shiftX, rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
        >
          <motion.h1
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="font-['Fraunces',serif] font-bold leading-[.86] tracking-[-0.03em] [perspective:800px]"
          >
            <motion.span
              variants={lineVariant}
              className="block overflow-hidden pb-[0.08em] pt-[0.12em] text-[clamp(3rem,13vw,13rem)]"
            >
              <Letters
                text="LEMORA"
                className={LEMORA_BASE}
                highlightFrom={LEMORA_HIGHLIGHT_FROM}
                highlightClass={LEMORA_HOT}
                stagger={WAVE_STAGGER}
              />
            </motion.span>
            <motion.span
              variants={lineVariant}
              className="block overflow-hidden pb-[0.08em] pt-[0.12em] text-[clamp(3rem,13vw,13rem)] text-transparent [-webkit-text-stroke:1px_#e5bb72]"
            >
              <Letters text="VANAM" className={VANAM_CLASS} stagger={WAVE_STAGGER} />
            </motion.span>
          </motion.h1>

          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[12vw] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            initial={{ x: "-20vw" }}
            animate={{ x: "110vw" }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 3.2, repeat: 6, repeatDelay: 5 }}
          />
        </motion.div>

        <motion.div
          className="lm-flow lm-flow-aurora mt-8 h-[3px] w-full origin-left rounded-full opacity-90"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.6, delay: 1.4, ease: EASE }}
        />

        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <motion.p
            className="max-w-lg font-['Fraunces',serif] text-2xl italic text-[#f2ecdd] md:text-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 1.8, ease: EASE }}
          >
            Nourishment for Every Generation
          </motion.p>
          <motion.a
            href="#why"
            data-cursor="SCROLL"
            className={`flex items-center gap-3 text-[#e5bb72] ${EYEBROW} ${GOLD_FOCUS}`}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 2.1, ease: EASE }}
            whileHover={{ x: 6 }}
          >
            <motion.i
              aria-hidden="true"
              className="block h-11 w-px origin-top bg-[#e5bb72]"
              animate={{ scaleY: [0, 1, 1], opacity: [1, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <span>Scroll to explore</span>
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}

function MarqueeStrip() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-[#e5bb72]/25 bg-[#0a1c1e] py-5 whitespace-nowrap"
    >
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      >
        {[0, 1].flatMap((copy) =>
          MARQUEE_WORDS.map((w) => (
            <span key={copy + w} className="flex shrink-0 items-center gap-12 pr-12">
              <span className="font-['Fraunces',serif] text-3xl italic text-[#f2ecdd] md:text-5xl">{w}</span>
              <span aria-hidden="true" className="text-[#e5bb72]">
                <Leaf size={16} />
              </span>
            </span>
          ))
        )}
      </motion.div>
    </div>
  );
}

function AboutSection({ textRef, statement, wordProgress }) {
  const words = String(statement).split(" ");

  return (
    <section id="why" className={`relative py-[20vh] lg:pr-36 ${PAD}`}>
      <motion.p
        initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1, ease: EASE }}
        className={`mb-8 flex items-center gap-2 text-[#e5bb72] ${EYEBROW}`}
      >
        <Leaf size={12} aria-hidden="true" /> About us
      </motion.p>
      <p
        ref={textRef}
        className="max-w-[32em] font-['Fraunces',serif] text-[clamp(1.25rem,2.5vw,2.1rem)] font-bold leading-[1.45] tracking-[0.01em]"
      >
        {words.map((w, i) => {
          const isLit = i / words.length < wordProgress * 1.05;
          return (
            <span key={i} className={`transition-opacity duration-300 ${isLit ? "opacity-100" : "opacity-20"}`}>
              {w}{" "}
            </span>
          );
        })}
      </p>
    </section>
  );
}

function LifeStagesSection({ stackRef, stageIndex }) {
  const waterY = 188 - (176 * (stageIndex + 1)) / STAGES.length;
  const percent = `${((stageIndex + 1) / STAGES.length) * 100}%`;

  return (
    <section ref={stackRef} id="journey" className="relative h-[420vh]">
      <div className={`sticky top-0 flex h-screen flex-col justify-center lg:pr-36 ${PAD}`}>
        <motion.p
          initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
          whileInView={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease: EASE }}
          className={`flex items-center gap-2 text-[#e5bb72] ${EYEBROW}`}
        >
          <Leaf size={12} aria-hidden="true" /> Life stages
        </motion.p>

        <div className="mt-6 grid items-center gap-6 md:mt-10 md:grid-cols-[auto_1fr] md:gap-24">
          <div className="mx-auto flex flex-col items-center">
            {/* bowl floats and tilts in 3D */}
            <motion.div
              style={{ transformPerspective: 900 }}
              animate={{ rotateY: [-14, 14, -14], rotateX: [6, -4, 6] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            >
              <svg viewBox="0 0 200 200" className="h-[24vh] w-auto md:h-[42vh]" aria-hidden="true">
                <defs>
                  <clipPath id="lv-bowl">
                    <circle cx="100" cy="100" r="88" />
                  </clipPath>
                  <linearGradient id="lv-water" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#e5bb72" />
                    <stop offset="1" stopColor="#8a5a17" />
                  </linearGradient>
                </defs>
                <circle cx="100" cy="100" r="88" fill="#0a1c1e" fillOpacity="0.45" />
                <g clipPath="url(#lv-bowl)">
                  <g
                    className="transition-transform duration-[1400ms] ease-[cubic-bezier(.45,0,.2,1)]"
                    style={{ transform: `translateY(${waterY}px)` }}
                  >
                    <motion.path
                      d={WAVE}
                      fill="#e5bb72"
                      fillOpacity="0.35"
                      animate={{ x: [0, -100] }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.path
                      d={WAVE}
                      fill="url(#lv-water)"
                      animate={{ x: [-100, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                    />
                  </g>
                </g>
                <circle cx="100" cy="100" r="94" fill="none" stroke="#e5bb72" strokeOpacity="0.55" />
              </svg>
            </motion.div>
            <span className="mt-3 block font-['Fraunces',serif] text-4xl font-bold leading-none text-transparent [-webkit-text-stroke:1px_#e5bb72] md:text-5xl">
              {percent}
            </span>
          </div>

          <div className="grid min-h-[200px] [perspective:900px] md:min-h-[260px]">
            {STAGES.map(([k, h, p], i) => {
              const isOn = i === stageIndex;
              const isPast = i < stageIndex;
              return (
                <div
                  key={k}
                  className={`col-start-1 row-start-1 origin-top transition-all duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] ${
                    isOn
                      ? "pointer-events-auto translate-y-0 opacity-100 blur-none [transform:none]"
                      : isPast
                      ? "pointer-events-none -translate-y-14 opacity-0 blur-sm [transform:translateY(-60px)_rotateX(25deg)]"
                      : "pointer-events-none translate-y-14 opacity-0 blur-sm [transform:translateY(60px)_rotateX(-25deg)]"
                  }`}
                >
                  <span className={`text-[#e5bb72] ${EYEBROW}`}>{k.split(" / ")[1]}</span>
                  <h3 className="mt-4 font-['Fraunces',serif] text-[clamp(1.45rem,3vw,2.5rem)] font-bold leading-tight text-[#f2ecdd]">
                    {h}
                  </h3>
                  <p className="mt-3 max-w-[40ch] font-['Fraunces',serif] text-lg italic leading-relaxed text-[#f2ecdd]/90 md:text-xl">
                    {p}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`mt-4 flex flex-wrap gap-x-8 gap-y-2 md:mt-10 ${EYEBROW}`} aria-hidden="true">
          {STAGES.map(([k], i) => (
            <span
              key={k}
              className={`border-b pb-1 transition-all duration-500 ${
                i === stageIndex
                  ? "border-[#e5bb72]/70 text-[#e5bb72] opacity-100"
                  : "border-transparent text-[#f2ecdd] opacity-40"
              }`}
            >
              {k.split(" / ")[1]}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function VisionSection({ lang }) {
  return (
    <section id="vision" className={`relative py-[16vh] lg:pr-36 ${PAD}`}>
      <h2
        data-skew
        className="mb-10 origin-left font-['Fraunces',serif] text-[clamp(1.6rem,3.4vw,2.8rem)] font-bold leading-[.95] tracking-[-0.03em]"
      >
        <motion.span
          initial={{ opacity: 0, rotateX: -70, y: 24 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease: EASE }}
          className="block origin-top"
        >
          {lang === "ta" ? (
            (() => {
              const parts = String(translateText("Built for daily life", lang)).split(" ");
              const last = parts.pop();
              return (
                <>
                  {parts.join(" ")}{" "}
                  <span className="text-transparent [-webkit-text-stroke:1px_#e5bb72]">{last}</span>
                </>
              );
            })()
          ) : (
            <>
              Built for <span className="text-transparent [-webkit-text-stroke:1px_#e5bb72]">daily life</span>
            </>
          )}
        </motion.span>
      </h2>

      {/* rows flip up in 3D as they enter */}
      <div className="[perspective:1000px]">
        {LIST.map(([n, t], i) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, rotateX: -55, x: i % 2 ? 50 : -50 }}
            whileInView={{ opacity: 1, rotateX: 0, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
            style={{ transformOrigin: "top center" }}
          >
            <a
              href="#join"
              className={`group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 border-t border-[#e5bb72]/25 py-5 text-[clamp(1.1rem,1.6vw,1.35rem)] transition-[padding,color] duration-300 hover:pl-5 hover:text-[#e5bb72] ${
                i === LIST.length - 1 ? "border-b" : ""
              }`}
            >
              <span className={`text-[#e5bb72] ${EYEBROW}`}>{n}</span>
              <span className="font-['Fraunces',serif] italic">{t}</span>
              <span aria-hidden="true" className={EYEBROW}>
                →
              </span>
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function JoinSection() {
  return (
    <section id="join" className={`relative pb-10 pt-[14vh] text-center ${PAD}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.85, rotateX: 30 }}
        whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, ease: EASE }}
        style={{ transformPerspective: 900 }}
        className="flex flex-col items-center"
      >
        <motion.span
          aria-hidden="true"
          className="mb-5 text-[#e5bb72]"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sprout size={26} />
        </motion.span>
        <span aria-hidden="true" className="flex items-center gap-3 text-[#e5bb72]">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#e5bb72]/70 sm:w-24" />
          <Leaf size={14} />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#e5bb72]/70 sm:w-24" />
        </span>

        {/* Gold CTA */}
        <div className="relative mt-8 inline-flex max-w-[92vw] justify-center">
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[7px] rounded-full border border-[#e5bb72]/35 shadow-[0_0_22px_-6px_rgba(229,187,114,.6)]"
            animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.995, 1.012, 0.995] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 -bottom-3 h-7 rounded-[50%] bg-[radial-gradient(closest-side,rgba(229,187,114,.5),transparent)] blur-md"
          />

          <a
            href={NEXT_PAGE}
            data-magnet
            data-cursor="GO"
            className={`group relative inline-flex min-h-[58px] max-w-full items-center justify-center gap-3 overflow-hidden rounded-full py-3 pl-5 pr-4 shadow-[0_20px_44px_-18px_rgba(229,187,114,.85)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_26px_54px_-18px_rgba(229,187,114,1)] active:translate-y-0 active:shadow-[0_12px_26px_-14px_rgba(229,187,114,.7)] sm:gap-4 sm:pl-6 sm:pr-5 ${GOLD_FOCUS}`}
          >
            <span
              aria-hidden="true"
              className="lm-foil absolute inset-0 rounded-full bg-[linear-gradient(100deg,#eecb8c_0%,#e5bb72_32%,#f7dfae_52%,#d6a24d_76%,#e8c07c_100%)]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,.75),inset_0_-2px_6px_rgba(120,70,10,.32)]"
            />
            <span aria-hidden="true" className="absolute inset-[1.5px] rounded-full ring-1 ring-inset ring-[#fffbe8]/40" />

            <Leaf size={13} aria-hidden="true" className="relative shrink-0 text-[#102b28]/55" />

            <span
              className={`relative text-center text-[11px] font-semibold uppercase leading-[1.25] tracking-[0.2em] text-[#102b28] [text-shadow:0_1px_0_rgba(255,255,255,.35)] sm:text-[12px] ${SANS}`}
            >
              Begin Your Family Wellness
            </span>

            <span aria-hidden="true" className="relative h-4 w-px shrink-0 bg-[#102b28]/25" />

            <svg
              viewBox="0 0 24 12"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="relative h-3 w-6 shrink-0 text-[#102b28] transition-transform duration-300 group-hover:translate-x-1"
            >
              <path d="M1 6h19M15.5 1.5 20 6l-4.5 4.5" />
            </svg>

            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/30"
              animate={{ x: ["0%", "480%"] }}
              transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeInOut" }}
            />
          </a>
        </div>

        <p className="mt-6 font-['Fraunces',serif] text-base italic text-[#cfe1d7] sm:text-lg">
          Takes less than a minute
        </p>
      </motion.div>
      <div className={`mt-[12vh] flex flex-wrap justify-between gap-3 pb-16 text-[#f2ecdd]/75 ${EYEBROW}`}>
        <span>© Lemora Vanam</span>
        <span>Ancient • Mystery • Nature</span>
        <a href="#top" className="transition-colors hover:text-[#e5bb72]">
          Back to top ↑
        </a>
      </div>
    </section>
  );
}

/* Sections whose props rarely change: skip re-render while scroll state updates Home. */
const HeroMemo = memo(HeroSection);
const MarqueeMemo = memo(MarqueeStrip);
const BackdropMemo = memo(SectionBackdrop);
const VineMemo = memo(BotanicalVine);
const VisionMemo = memo(VisionSection);
const JoinMemo = memo(JoinSection);

/* ============================ Main Page ============================ */

export default function Home() {
  const homeRef = useRef(null);
  const textRef = useRef(null);
  const stackRef = useRef(null);
  const barRef = useRef(null);

  const { lang } = useLang();
  const statement = translateText(STATEMENT, lang);

  useLenis();
  useInteractions();
  useScrollFx(barRef);
  useBrandFonts();

  const [activeSection, setActiveSection] = useActiveSection();
  const { wordProgress, stageIndex } = useScrollLinked(textRef, stackRef);

  return (
    <MotionConfig reducedMotion="user">
      <style>{CSS}</style>
      <main className="w-full max-w-full bg-[#0a1c1e] text-[#f2ecdd] [overflow-x:clip]">
        {/* Top scroll progress hairline */}
        <div
          ref={barRef}
          aria-hidden="true"
          className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left bg-[#e5bb72]"
          style={{ transform: "scaleX(0)" }}
        />
        <HomeHeader activeSection={activeSection} onSelect={setActiveSection} />
        <SectionRail activeSection={activeSection} onSelect={setActiveSection} />
        <VineMemo />

        <HeroMemo homeRef={homeRef} />
        <MarqueeMemo />

        {/* Content sections over the 3D backdrop */}
        <div className="relative">
          <BackdropMemo />
          <AboutSection textRef={textRef} statement={statement} wordProgress={wordProgress} />
          <LifeStagesSection stackRef={stackRef} stageIndex={stageIndex} />
          <VisionMemo lang={lang} />
          <JoinMemo />
        </div>
      </main>
    </MotionConfig>
  );
}
