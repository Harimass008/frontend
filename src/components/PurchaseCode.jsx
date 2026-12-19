import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png"; // <-- un logo file path inga mathikko

/* =====================================================================
   PurchaseCode page
   Structure:  1. Settings   2. Styles   3. Hooks   4. UI parts
               5. Sections   6. Page
   No background image and no Scene3D: all 3D is pure CSS / canvas.

   Background stack (back to front):
     forest gradient > swaying light rays > drifting aurora blobs >
     mist bands > 3D leaf canvas + fireflies > pointer glow > grain > vignette
===================================================================== */

/* ============================ 1. Settings ========================== */

const PRODUCT_NAME = "[Official Product Name]";
const PRODUCT_TYPE = "Multi-Purpose Nutritional Health Drink / Malt Powder";
const TOTAL_STEPS = 7;
const CURRENT_STEP = 7;

const HIGHLIGHTS = [
  "Everyday nutritional convenience.",
  "Suitable for different lifestyle needs, subject to age and product suitability.",
  "Easy-to-prepare nutritional drink.",
  "Designed to complement a balanced diet.",
  "Convenient addition to daily nutrition routines.",
];

const INFO = [
  ["Ingredients", "[Add verified ingredients]"],
  ["Nutritional Information", "[Add verified nutrition facts]"],
  ["Recommended Serving", "[As per product label]"],
  ["Preparation Method", "[As per product label]"],
  ["Storage Instructions", "[As per product label]"],
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300";
const LABEL = "text-[11px] font-semibold tracking-[3px] text-amber-300";
const pad = (n) => String(n).padStart(2, "0");

/* ============================ 2. Styles ============================ */

const css = `
@keyframes fadeIn   { from { opacity: 0 } to { opacity: 1 } }
@keyframes wordUp   { from { opacity: 0; transform: translateY(26px) rotateX(50deg) } to { opacity: 1; transform: none } }
@keyframes barFill  { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes drawLine { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes shimmer  { 0% { transform: translateX(-130%) skewX(-20deg) } 60%,100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes shake    { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-8px) } 40% { transform: translateX(8px) } 60% { transform: translateX(-5px) } 80% { transform: translateX(5px) } }
@keyframes ripple   { to { transform: scale(4); opacity: 0 } }
@keyframes checkDraw{ to { stroke-dashoffset: 0 } }
@keyframes popIn    { 0% { transform: scale(.4); opacity: 0 } 70% { transform: scale(1.15) } 100% { transform: scale(1); opacity: 1 } }
@keyframes dotPing  { 0% { transform: scale(1); opacity: .8 } 100% { transform: scale(2.6); opacity: 0 } }

/* logo: flips in on load, then does a full 360 flip every few seconds */
@keyframes logoFlipIn   { from { opacity: 0; transform: rotateY(-180deg) scale(.6) } to { opacity: 1; transform: none } }
@keyframes logoFlipLoop { 0%,75% { transform: rotateY(0) } 100% { transform: rotateY(360deg) } }

/* 3D */
@keyframes spinY    { to { transform: rotateX(-24deg) rotateY(360deg) } }
@keyframes ringA    { to { transform: rotateX(72deg) rotateZ(360deg) } }
@keyframes ringB    { to { transform: rotateY(72deg) rotateZ(-360deg) } }
@keyframes ringC    { to { transform: rotateX(30deg) rotateY(30deg) rotateZ(360deg) } }
@keyframes bob      { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
@keyframes rays { 0% { opacity: .45; transform: rotate(-4deg) } 100% { opacity: .9; transform: rotate(4deg) } }

/* background life */
@keyframes drift { from { transform: translate3d(0,0,0) scale(1) } to { transform: translate3d(6vw,-5vh,0) scale(1.18) } }
@keyframes mist  { from { transform: translateX(-8%) } to { transform: translateX(8%) } }
@keyframes halo  { from { opacity: .55; transform: scale(.92) } to { opacity: 1; transform: scale(1.08) } }
@property --ang { syntax: "<angle>"; inherits: false; initial-value: 0deg }
@keyframes angSpin { to { --ang: 360deg } }

.pc-text { text-shadow: 0 1px 3px rgba(0,0,0,.7) }

/* scroll reveal */
.pc-reveal { opacity: 0; transform: translateY(34px) rotateX(8deg); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s) }
.pc-reveal.in { opacity: 1; transform: none }

/* title */
.pc-word { display: inline-block; opacity: 0; animation: wordUp .8s cubic-bezier(.2,.8,.2,1) both }
.pc-title-grad { background: linear-gradient(100deg, #fffaf0 15%, #ffe9a8 45%, #e8bd63 70%, #fffaf0 95%); -webkit-background-clip: text; background-clip: text; color: transparent }

/* step bar */
.pc-seg { height: 3px; border-radius: 9999px; background: rgba(245,231,200,.16); overflow: hidden }
.pc-seg > span { display: block; height: 100%; transform-origin: left; background: linear-gradient(90deg, #d9a441, #f6d98a); box-shadow: 0 0 10px rgba(246,217,138,.7); animation: barFill .6s ease both }

/* 3D emblem */
.pc-scene  { perspective: 900px; width: 220px; height: 220px; position: relative }
.pc-world  { position: absolute; inset: 0; transform-style: preserve-3d }
.pc-ring   { position: absolute; inset: 0; border-radius: 9999px; transform-style: preserve-3d }
.pc-ring.a { border: 2px solid rgba(252,211,77,.85); box-shadow: 0 0 22px rgba(252,211,77,.35), inset 0 0 18px rgba(252,211,77,.2); animation: ringA 14s linear infinite }
.pc-ring.b { inset: 22px; border: 2px dashed rgba(110,231,183,.6); animation: ringB 18s linear infinite }
.pc-ring.c { inset: 44px; border: 1.5px solid rgba(255,243,196,.7); animation: ringC 10s linear infinite }
.pc-cube   { position: absolute; left: 50%; top: 50%; width: 70px; height: 70px; margin: -35px 0 0 -35px; transform-style: preserve-3d; animation: spinY 9s linear infinite }
.pc-face   { position: absolute; inset: 0; border: 1px solid rgba(255,243,196,.8); background: linear-gradient(135deg, rgba(232,184,74,.75), rgba(255,226,154,.35)); box-shadow: inset 0 0 18px rgba(255,255,255,.25); backface-visibility: visible }
.pc-face.f1 { transform: translateZ(35px) }
.pc-face.f2 { transform: rotateY(90deg) translateZ(35px) }
.pc-face.f3 { transform: rotateY(180deg) translateZ(35px) }
.pc-face.f4 { transform: rotateY(-90deg) translateZ(35px) }
.pc-face.f5 { transform: rotateX(90deg) translateZ(35px) }
.pc-face.f6 { transform: rotateX(-90deg) translateZ(35px) }
.pc-halo   { position: absolute; inset: -32%; border-radius: 9999px; background: radial-gradient(closest-side, rgba(252,211,77,.3), rgba(52,211,153,.08) 55%, transparent); pointer-events: none; animation: halo 5s ease-in-out infinite alternate }

/* swaying light rays */
.pc-rays { left: -30%; top: -25%; width: 160%; height: 120%; transform-origin: 50% 0; background: repeating-linear-gradient(105deg, transparent 0 70px, rgba(255,226,154,.07) 70px 120px, transparent 120px 230px); -webkit-mask-image: linear-gradient(180deg, #000, transparent 70%); mask-image: linear-gradient(180deg, #000, transparent 70%); animation: rays 9s ease-in-out infinite alternate }

/* drifting colour, mist, pointer glow, grain */
.pc-blob { animation: drift 30s ease-in-out infinite alternate; will-change: transform }
.pc-mist { background: linear-gradient(90deg, transparent, rgba(200,230,210,.08), transparent); filter: blur(28px); animation: mist 28s ease-in-out infinite alternate; will-change: transform }
.pc-glow { background: radial-gradient(closest-side, rgba(252,211,77,.15), transparent); mix-blend-mode: screen; transform: translate3d(calc(var(--nx, 0) * 100vw), calc(var(--ny, 0) * 100vh), 0); transition: transform .5s ease-out; will-change: transform }
.pc-grain { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); opacity: .06; mix-blend-mode: overlay }
@media (hover: none) { .pc-glow { display: none } }

/* glass panels: readable over the moving background */
.pc-glass { position: relative; border-radius: 1.5rem; padding: 1.5rem; background: linear-gradient(160deg, rgba(10,32,26,.62), rgba(4,13,11,.5)); border: 1px solid rgba(253,230,138,.14); -webkit-backdrop-filter: blur(14px) saturate(1.2); backdrop-filter: blur(14px) saturate(1.2); box-shadow: 0 30px 60px -30px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,243,196,.08) }
@media (min-width: 640px) { .pc-glass { padding: 2rem } }
.pc-glass-spin { border-color: transparent }
.pc-glass-spin::before { content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1px; pointer-events: none;
  background: conic-gradient(from var(--ang), transparent 0 68%, rgba(252,211,77,.95) 84%, rgba(110,231,183,.8) 92%, transparent 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;
  animation: angSpin 6s linear infinite }

/* tilt card */
.pc-tilt { transform-style: preserve-3d; transition: transform .25s ease-out, border-color .4s, box-shadow .4s; will-change: transform }

/* code input */
.pc-input { width: 100%; background: transparent; border: 0; border-bottom: 2px solid rgba(253,230,138,.35); padding: 10px 0; font-family: 'Cinzel', serif; font-size: clamp(20px, 5vw, 26px); letter-spacing: 4px; color: #fde68a; caret-color: #fcd34d; outline: none; transition: border-color .3s, box-shadow .3s }
.pc-input::placeholder { font-family: system-ui, sans-serif; font-size: 15px; letter-spacing: 0; color: rgba(214,211,209,.55) }
.pc-input:focus { border-color: #fbbf24; box-shadow: 0 10px 18px -14px rgba(251,191,36,.9) }
.pc-shake { animation: shake .45s ease; border-color: #f87171 !important }

/* main button */
.pc-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease }
.pc-btn::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); animation: shimmer 3.4s ease-in-out infinite; pointer-events: none }
.pc-btn:hover { transform: translateY(-2px) translateZ(20px); box-shadow: 0 16px 32px -12px rgba(252,211,77,.9) }
.pc-btn:active { transform: scale(.98) }
.pc-ripple { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 9999px; background: rgba(255,255,255,.55); pointer-events: none; animation: ripple .65s ease-out forwards }

/* lists */
.pc-li .pc-dash { transition: width .3s ease }
@media (hover: hover) { .pc-li:hover .pc-dash { width: 1.25rem } }

.pc-line { transform-origin: left; animation: drawLine 1s ease both }
.pc-check-circle { animation: popIn .5s cubic-bezier(.2,.8,.2,1) both }
.pc-check-path { stroke-dasharray: 30; stroke-dashoffset: 30; animation: checkDraw .5s ease .35s forwards }
.pc-ping::after { content: ""; position: absolute; inset: 0; border-radius: 9999px; background: #fbbf24; animation: dotPing 1.8s ease-out infinite }

@media (max-width: 639px) { .pc-scene { width: 170px; height: 170px } .pc-cube { transform-origin: center } }

@media (prefers-reduced-motion: reduce) {
  .pc-reveal { opacity: 1; transform: none; transition: none }
  .pc-word, .pc-seg > span, .pc-line, .pc-btn::after, .pc-shake, .pc-check-circle, .pc-check-path,
  .pc-ping::after, .pc-ripple, .pc-ring, .pc-cube, .pc-rays, .pc-bob, .pc-logo, .pc-logo-img,
  .pc-blob, .pc-mist, .pc-halo, .pc-glass-spin::before { animation: none !important }
  .pc-word { opacity: 1 }
  .pc-check-path { stroke-dashoffset: 0 }
  .pc-glow { display: none }
  }
`;

/* ============================== 3. Hooks =========================== */

/* Pointer position (-0.5..0.5) written to CSS vars on a ref (no re-render) */
function usePointerParallax(ref) {
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      ref.current?.style.setProperty("--nx", x.toFixed(3));
      ref.current?.style.setProperty("--ny", y.toFixed(3));
    };
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      x = e.clientX / window.innerWidth - 0.5;
      y = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/* Thin progress line at the top: one passive listener, no re-renders */
function useScrollProgress(ref) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/* Timeouts that are all cleared on unmount */
function useTimers() {
  const timers = useRef(new Set());
  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach(clearTimeout);
      set.clear();
    };
  }, []);
  return useCallback((fn, ms) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);
}

/* ============================ 4. UI parts ========================== */

/* Fades / lifts an element in when it scrolls into view */
function Reveal({ children, delay = 0, className = "", as: Tag = "div", ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`pc-reveal ${shown ? "in" : ""} ${className}`} style={{ "--d": `${delay}s` }} {...rest}>
      {children}
    </Tag>
  );
}

/* Panel that leans very slightly toward the pointer (mouse only) */
function TiltCard({ children, className = "", max = 3 }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(1100px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`pc-tilt relative ${className}`}>
      {children}
    </div>
  );
}

/* Brand logo: big, top-left of the header. Flips in on load, then does a 360° flip every few seconds */
function Logo() {
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div
        className="pc-logo h-14 shrink-0 sm:h-16 lg:h-20"
        style={{ perspective: 800, animation: "logoFlipIn 1s cubic-bezier(.2,.8,.2,1) .15s backwards" }}
      >
        <img
          src={logo}
          alt="Lemora Vanam logo"
          draggable={false}
          decoding="async"
          className="pc-logo-img h-full w-auto max-w-[60vw] select-none object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,.5)]"
          style={{ transformStyle: "preserve-3d", animation: "logoFlipLoop 7s ease-in-out 3s infinite" }}
        />
      </div>
      <p className="text-[11px] tracking-[4px] text-amber-300">LEMORA VANAM</p>
    </div>
  );
}

function StepBar() {
  return (
    <>
      <div
        className="mt-3 flex gap-1.5"
        role="progressbar"
        aria-label="Step progress"
        aria-valuemin={0}
        aria-valuemax={TOTAL_STEPS}
        aria-valuenow={CURRENT_STEP}
      >
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div key={i} className="pc-seg flex-1">
            {i < CURRENT_STEP && <span style={{ animationDelay: `${0.2 + i * 0.08}s` }} />}
          </div>
        ))}
      </div>
      <p className="mt-2 text-right text-[11px] tabular-nums tracking-[3px] text-stone-300" aria-hidden="true">
        STEP {pad(CURRENT_STEP)} / {pad(TOTAL_STEPS)}
      </p>
    </>
  );
}

/* Pure CSS 3D emblem: spinning gold cube inside three orbiting rings, with a breathing halo */
function Emblem3D() {
  return (
    <div className="relative shrink-0" aria-hidden="true">
      <span className="pc-halo" />
      <div className="pc-bob" style={{ animation: "bob 6s ease-in-out infinite" }}>
        <div className="pc-scene" style={{ transform: "rotateY(calc(var(--nx, 0) * 28deg)) rotateX(calc(var(--ny, 0) * -22deg))", transition: "transform .3s ease-out" }}>
          <div className="pc-world">
            <span className="pc-ring a" />
            <span className="pc-ring b" />
            <span className="pc-ring c" />
            <div className="pc-cube">
              {["f1", "f2", "f3", "f4", "f5", "f6"].map((f) => (
                <span key={f} className={`pc-face ${f}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3D forest background (canvas, no libraries): leaves tumble down in perspective,
   flipping in 3D as they fall, with glowing fireflies and a light parallax that
   follows the pointer and the scroll. Pauses when the tab is hidden; one still
   frame for reduced motion. */
const LEAF_COLORS = ["96,150,84", "150,196,110", "232,184,74", "64,128,98", "198,222,140"];

const makeLeaf = (w, h, anywhere) => ({
  x: Math.random() * w,
  y: anywhere ? Math.random() * h : -60,
  z: Math.random(), /* 0 = near, 1 = far */
  size: 14 + Math.random() * 16,
  ay: Math.random() * 6.283, /* flip angle (gives the 3D turn) */
  az: Math.random() * 6.283, /* in-plane spin */
  vy: 16 + Math.random() * 22,
  vx: (Math.random() - 0.5) * 14,
  spinY: 0.6 + Math.random() * 1.4,
  spinZ: (Math.random() - 0.5) * 0.8,
  phase: Math.random() * 6.283,
  rgb: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
});

function LeafScene3D() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    let w = window.innerWidth;
    let h = window.innerHeight;
    let raf = 0;
    let last = 0;
    let t = 0;
    const small = w < 640;
    const leaves = Array.from({ length: small ? 12 : 24 }, () => makeLeaf(w, h, true)).sort((a, b) => b.z - a.z);
    const flies = Array.from({ length: small ? 10 : 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.6,
      sp: 0.15 + Math.random() * 0.3,
      ph: Math.random() * 6.283,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawLeaf = (l, scroll) => {
      const depth = 1 - l.z; /* 1 = near */
      const s = 0.45 + depth * 1.1;
      const flip = Math.cos(l.ay); /* squashes the leaf like a real 3D turn */
      const px = l.x - ptr.x * 70 * depth;
      const py = ((l.y - ptr.y * 45 * depth - scroll * (0.05 + depth * 0.2)) % (h + 120) + (h + 120)) % (h + 120) - 60;
      const size = l.size * s;
      const light = 0.35 + 0.65 * Math.abs(flip); /* brighter when facing you */
      const alpha = (0.18 + 0.5 * depth) * light;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(l.az);
      ctx.scale(Math.max(0.08, Math.abs(flip)) * size * 0.55, size);
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.bezierCurveTo(0.95, -0.5, 0.95, 0.5, 0, 1);
      ctx.bezierCurveTo(-0.95, 0.5, -0.95, -0.5, 0, -1);
      ctx.fillStyle = `rgba(${l.rgb},${alpha.toFixed(2)})`;
      ctx.fill();
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = `rgba(255,243,196,${(alpha * 0.9).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, 1);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const scroll = window.scrollY;
      leaves.forEach((l) => drawLeaf(l, scroll));

      /* fireflies */
      flies.forEach((f) => {
        const fx = (f.x + Math.sin(t * f.sp + f.ph) * 0.06) * w - ptr.x * 30;
        const fy = (f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 0.05) * h - ptr.y * 20;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.6 + f.ph));
        ctx.shadowColor = "rgba(252,211,77,0.95)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = `rgba(255,236,170,${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, f.r, 0, 6.283);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      t += dt;
      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      leaves.forEach((l) => {
        const depth = 1 - l.z;
        l.y += l.vy * (0.5 + depth) * dt;
        l.x += (l.vx + Math.sin(t * 0.7 + l.phase) * 18) * dt;
        l.ay += l.spinY * dt;
        l.az += l.spinZ * dt;
        if (l.y > h + 60) Object.assign(l, makeLeaf(w, h, false), { z: l.z });
        if (l.x > w + 60) l.x = -40;
        if (l.x < -60) l.x = w + 40;
      });
      draw();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      ptr.tx = e.clientX / window.innerWidth - 0.5;
      ptr.ty = e.clientY / window.innerHeight - 0.5;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    draw();
    if (!reduce) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    }
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

/* Background (no image): forest gradient, swaying rays, drifting aurora, mist, the 3D leaf scene,
   a glow that trails the pointer, film grain and a soft vignette to keep the edges calm */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_50%_-10%,#123a2c_0%,#08181a_55%,#040d0b_100%)]">
      <div className="pc-rays absolute" />
      <div className="pc-blob absolute -left-32 bottom-0 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(52,211,153,.2),transparent_68%)]" />
      <div
        className="pc-blob absolute -right-32 top-1/4 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(251,191,36,.16),transparent_68%)]"
        style={{ animationDuration: "36s", animationDirection: "alternate-reverse" }}
      />
      <div className="pc-mist absolute inset-x-[-10%] top-[58%] h-40" />
      <div className="pc-mist absolute inset-x-[-10%] top-[22%] h-32 opacity-70" style={{ animationDuration: "38s", animationDirection: "alternate-reverse" }} />
      <LeafScene3D />
      <div className="pc-glow absolute left-1/2 top-1/2 -ml-[15rem] -mt-[15rem] h-[30rem] w-[30rem] rounded-full" />
      <div className="pc-grain absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_55%,rgba(2,8,6,.65)_100%)]" />
    </div>
  );
}

/* Decodes random characters into the real code, then settles */
function ScrambleText({ text, duration = 1100 }) {
  const [display, setDisplay] = useState("");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#*+";

  useEffect(() => {
    if (!text) return undefined;
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length);
      setDisplay(
        text
          .split("")
          .map((ch, i) => (i < settled ? ch : ch === " " ? " " : chars[Math.floor(Math.random() * chars.length)]))
          .join("")
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);

  return <span aria-label={text}>{display}</span>;
}

/* ============================ 5. Sections ========================== */

function Hero({ words }) {
  return (
    <section className="mt-8 flex flex-col-reverse items-center gap-8 sm:flex-row sm:justify-between">
      <div className="min-w-0">
        <h1
          className="max-w-3xl font-['Cinzel',serif] text-3xl font-semibold leading-[1.18] drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)] sm:text-4xl lg:text-5xl"
          style={{ perspective: 700 }}
        >
          {words.map((w, i) => (
            <span key={i} className="pc-word pc-title-grad mr-[.28em]" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
              {w}
            </span>
          ))}
        </h1>
        <span aria-hidden="true" className="pc-line mt-5 block h-px w-48 bg-gradient-to-r from-amber-300 to-transparent" />
      </div>
      <Emblem3D />
    </section>
  );
}

function CodeCard({ code, setCode, submitted, shake, ripples, onSubmit, addRipple }) {
  return (
    <TiltCard className="pc-glass pc-glass-spin">
      <p className={LABEL}>PURCHASE CODE</p>
      <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8]">Have a Purchase Code?</h2>
      <p className="mt-2 text-sm leading-6 text-stone-200">Enter your approved purchase code below to continue.</p>

      {submitted ? (
        <div style={{ animation: "fadeIn .5s ease both" }}>
          <p className={`${LABEL} mt-7`}>SUBMITTED CODE</p>
          <p className="mt-1 break-all font-['Cinzel',serif] text-[clamp(1.35rem,4vw,1.9rem)] tracking-[6px] text-amber-200 [text-shadow:0_0_18px_rgba(252,211,77,.3)]">
            <ScrambleText text={code.trim()} />
          </p>
          <p className="mt-4 flex items-center gap-3 text-sm text-emerald-200" style={{ animation: "wordUp .6s ease both" }} role="status">
            <svg className="pc-check-circle h-9 w-9 shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.5" className="text-emerald-300" />
              <path className="pc-check-path text-emerald-300" d="M9 16.5l5 5 9-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Code submitted. Awaiting admin approval.</span>
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6">
          <label className="sr-only" htmlFor="purchase-code">Purchase code</label>
          <input
            id="purchase-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter your purchase code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className={`pc-input ${shake ? "pc-shake" : ""}`}
          />
          <button
            type="submit"
            onClick={addRipple}
            className={`pc-btn mt-7 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-6 py-3.5 text-[13px] font-bold tracking-[2px] text-[#1a1305] [text-shadow:none] shadow-[0_8px_24px_-10px_rgba(232,184,74,0.8)] sm:w-auto ${FOCUS}`}
          >
            SUBMIT PURCHASE CODE
            {ripples.map((r) => (
              <span key={r.id} className="pc-ripple" style={{ left: r.x, top: r.y }} aria-hidden="true" />
            ))}
          </button>
        </form>
      )}
    </TiltCard>
  );
}

function StatusCard() {
  return (
    <TiltCard className="pc-glass">
      <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[2px] text-emerald-200">
        <span className="pc-ping relative inline-block h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
        PENDING ADMIN APPROVAL
      </p>
      <h2 className="mt-4 font-['Cinzel',serif] text-2xl text-[#f5e7c8]">Your Purchase Code Is on Its Way!</h2>
      <p className="mt-3 text-sm leading-7 text-stone-200">Thank you for choosing Lemora Vanam.</p>
      <p className="mt-2 text-sm leading-7 text-stone-200">
        Your request is currently awaiting admin approval. Our team will review your details and send your purchase code to your
        registered WhatsApp number and email address within approximately 48 hours.
      </p>
      <p className="mt-2 text-sm leading-7 text-stone-200">Please keep an eye on your registered contact details.</p>

      <dl className="mt-6 grid gap-4 border-y border-amber-200/15 py-4 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-amber-200/15">
        <div className="sm:pr-5">
          <dt className="text-[11px] tracking-[2px] text-amber-300">STATUS</dt>
          <dd className="mt-1 text-sm text-stone-100">Waiting for Admin Approval</dd>
        </div>
        <div className="sm:pl-5">
          <dt className="text-[11px] tracking-[2px] text-amber-300">EXPECTED PROCESSING TIME</dt>
          <dd className="mt-1 text-sm text-stone-100">Up to 48 Hours</dd>
        </div>
      </dl>

      <p className="mt-6 text-center text-xs italic text-stone-300">Thank you for being a part of Lemora Vanam!</p>
    </TiltCard>
  );
}

function ProductCard() {
  return (
    <TiltCard className="pc-glass">
      <p className={LABEL}>PRODUCT NAME</p>
      <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8] sm:text-3xl">{PRODUCT_NAME}</h2>
      <p className="mt-2 text-sm tracking-[1px] text-amber-200">{PRODUCT_TYPE}</p>
      <p className="mt-4 text-sm leading-7 text-stone-200">
        A convenient nutritional addition to everyday life, designed to complement different lifestyle and dietary needs.
      </p>

      <p className={`${LABEL} mt-8`}>PRODUCT HIGHLIGHTS</p>
      <ul className="mt-4 space-y-3.5">
        {HIGHLIGHTS.map((h, i) => (
          <Reveal as="li" key={i} delay={0.08 + i * 0.07} className="pc-li flex gap-3 text-sm leading-7 text-stone-200">
            <span className="pc-dash mt-3.5 h-px w-3 shrink-0 bg-amber-300/80" aria-hidden="true" />
            <span>{h}</span>
          </Reveal>
        ))}
      </ul>

      <p className={`${LABEL} mt-8`}>PRODUCT INFORMATION</p>
      <dl className="mt-3 divide-y divide-amber-200/15 border-y border-amber-200/15">
        {INFO.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
            <dt className="text-[11px] uppercase tracking-[2px] text-amber-200/90">{k}</dt>
            <dd className="text-sm text-stone-200 sm:text-right">{v}</dd>
          </div>
        ))}
      </dl>
    </TiltCard>
  );
}

/* ============================== 6. Page ============================ */

export default function PurchaseCode() {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake] = useState(false);
  const [ripples, setRipples] = useState([]);
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const later = useTimers();
  const { lang } = useLang();
  usePointerParallax(rootRef);
  useScrollProgress(progressRef);

  const titleWords = String(translateText("Your Wellness Journey Starts Here.", lang)).split(" ");

  const addRipple = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    later(() => setRipples((prev) => prev.filter((x) => x.id !== id)), 700);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (code.trim()) {
      setSubmitted(true);
    } else {
      setShake(true);
      later(() => setShake(false), 500);
    }
  };

  return (
    <main
      ref={rootRef}
      className="pc-text relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-[#040d0b] text-slate-200"
      style={{ "--nx": 0, "--ny": 0 }}
    >
      <style>{css}</style>
      <Backdrop />

      {/* scroll progress, a thin growing vine */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5">
        <div ref={progressRef} className="h-full origin-left bg-gradient-to-r from-amber-300 to-emerald-300" style={{ transform: "scaleX(0)" }} />
      </div>

      <div className="w-full min-w-0 px-5 py-8 sm:px-8 sm:py-12 lg:px-12 xl:px-20">
        <header style={{ animation: "fadeIn .6s ease both" }}>
          <Logo />
          <StepBar />
        </header>

        <Hero words={titleWords} />

        {/* mobile: code first. desktop: product on the left, code + status on the right */}
        <div className="mt-12 grid min-w-0 items-start gap-8 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-8">
          <Reveal className="order-2 lg:order-1 lg:row-span-2">
            <ProductCard />
          </Reveal>
          <Reveal delay={0.05} className="order-1 lg:order-2">
            <CodeCard
              code={code}
              setCode={setCode}
              submitted={submitted}
              shake={shake}
              ripples={ripples}
              onSubmit={onSubmit}
              addRipple={addRipple}
            />
          </Reveal>
          <Reveal delay={0.12} className="order-3">
            <StatusCard />
          </Reveal>
        </div>
      </div>
    </main>
  );
}