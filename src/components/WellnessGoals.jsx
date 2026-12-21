import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";
import logo from "../assets/logo.png"; // <-- un logo file path inga mathikko

/* ============================ Settings ============================ */

const BACK_PAGE = "/wellness-needs"; // "Back" opens this page
const NEXT_PAGE = "/product-detail"; // "Continue" opens this page

/* "No health issues" select panna: indha 3 questions hide aagum */
const NO_ISSUES = "No health issues";
const SKIP_WHEN_HEALTHY = ["medicineSystem", "medicationDuration", "monthlyHealthcareSpend"];

/* type: "single" = one answer, "multi" = many answers */
const QUESTIONS = [
  { id: "gender", q: "What is your gender?", type: "single", options: ["Male", "Female", "Other"] },
  {
    id: "ageGroup",
    q: "Which age group do you belong to?",
    type: "single",
    options: ["12–20 years", "21–30 years", "31–40 years", "41–50 years", "51–60 years", "Above 60 years"],
  },
  {
    id: "physicalActivity",
    q: "Do you regularly engage in physical activities or exercise?",
    type: "single",
    options: ["Yes", "No"],
  },
  {
    id: "healthConditions",
    q: "Do you currently have any of the following health conditions?",
    type: "multi",
    options: [
      "No health issues",
      "Diabetes",
      "High Blood Pressure (Hypertension)",
      "Heart Disease",
      "Kidney-Related Problems",
      "Thyroid Disorders",
      "Menopause-Related Issues",
      "Irregular Menstruation",
      "Nutritional or Vitamin Deficiencies",
      "Asthma",
      "Anaemia",
      "Obesity",
      "Arthritis",
      "Fatty Liver Disease",
      "Polycystic Ovary Syndrome (PCOS)",
      "Osteoporosis",
      "Breast Cancer",
      "Other (Please Specify)",
    ],
  },
  {
    id: "medicineSystem",
    q: "Which system of medicine do you currently follow or prefer?",
    type: "single",
    options: ["Ayurveda", "Siddha", "Allopathy (Modern Medicine)", "Homeopathy", "Other"],
  },
  {
    id: "medicationDuration",
    q: "How long have you been taking medication for your health conditions?",
    type: "single",
    options: ["Less than 1 year", "1–3 years", "3–6 years", "6–10 years", "More than 10 years", "Not currently taking any medication"],
  },
  {
    id: "monthlyHealthcareSpend",
    q: "Approximately how much do you spend on healthcare and medical expenses per month?",
    type: "single",
    options: ["Below ₹1,000", "₹1,000–₹3,000", "₹3,000–₹6,000", "₹6,000–₹10,000", "More than ₹10,000"],
  },
  {
    id: "purchaseFor",
    q: "Who are you planning to purchase products for?",
    type: "single",
    options: ["For personal use", "For family members", "For others"],
  },
];

/* ============================== Styles ============================= */

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* .amb = looping / ambient animation (off for reduced motion)
   .amb-hide = decorative effect (hidden for reduced motion) */
const css = `
@keyframes rise    { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes emblem-glow { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.06) } 100% { opacity: 1; transform: scale(1) } }
@keyframes letter  { from { opacity: 0; transform: translateY(20px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes shake   { 0%,100% { transform: translateX(0) } 20%,60% { transform: translateX(-6px) } 40%,80% { transform: translateX(6px) } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes slidedown { from { opacity: 0; transform: translateY(-8px); max-height: 0 } to { opacity: 1; transform: none; max-height: 120px } }
@keyframes q-spring { 0% { opacity: .4; transform: translateX(28px) scale(.985) } 60% { transform: translateX(-4px) scale(1.004) } 100% { opacity: 1; transform: none } }
@keyframes ember { 0% { opacity: 0; transform: translate3d(0,0,0) scale(.5) } 15% { opacity: 1 } 100% { opacity: 0; transform: translate3d(var(--ex, 0), var(--ey, -60px), 0) scale(1.05) } }
@keyframes sweep { from { transform: translateX(-120%) skewX(-20deg) } to { transform: translateX(260%) skewX(-20deg) } }
@keyframes halo  { 0% { box-shadow: 0 0 0 0 rgba(232,184,74,.55) } 100% { box-shadow: 0 0 0 14px rgba(232,184,74,0) } }
@keyframes nodepulse { 0%,100% { box-shadow: 0 0 0 0 rgba(241,214,157,.35) } 50% { box-shadow: 0 0 0 8px rgba(241,214,157,0) } }
@keyframes seg { 0% { transform: scaleX(0) } 100% { transform: scaleX(1) } }
@keyframes float-y { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }

/* logo: flips in on load, then does a full 360 flip every few seconds */
@keyframes logo-flip-in   { from { opacity: 0; transform: rotateY(-180deg) scale(.6) } to { opacity: 1; transform: none } }
@keyframes logo-flip-loop { 0%,75% { transform: rotateY(0) } 100% { transform: rotateY(360deg) } }

/* backdrop */
@keyframes drift1 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes drift2 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes drift3 { 0% { transform: translate(0,0) scale(.9) }  50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }
@keyframes blob   { 0%,100% { border-radius: 60% 40% 55% 45% / 50% 60% 40% 50% } 50% { border-radius: 42% 58% 46% 54% / 58% 44% 56% 42% } }
@keyframes rays { 0% { opacity: .45; transform: rotate(-4deg) } 100% { opacity: .9; transform: rotate(4deg) } }
@keyframes shimmer { from { background-position: 120% 0 } to { background-position: -120% 0 } }
@keyframes ringspin { to { transform: rotate(360deg) } }

/* swaying light rays */
.pc-rays { left: -30%; top: -25%; width: 160%; height: 120%; transform-origin: 50% 0; background: repeating-linear-gradient(105deg, transparent 0 70px, rgba(255,226,154,.07) 70px 120px, transparent 120px 230px); -webkit-mask-image: linear-gradient(180deg, #000, transparent 70%); mask-image: linear-gradient(180deg, #000, transparent 70%); animation: rays 9s ease-in-out infinite alternate }

/* scroll reveal */
.reveal { opacity: 0; transform: translateY(40px) scale(.97); filter: blur(6px); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1), filter .8s ease; transition-delay: var(--d, 0s); }
.reveal.in { opacity: 1; transform: none; filter: blur(0); }

/* gold text glow for headings */
.fx-text-hero { text-shadow: 0 0 34px rgba(232,184,74,.28), 0 2px 18px rgba(0,0,0,.5); }
.fx-text-glow { text-shadow: 0 0 16px rgba(232,184,74,.18); }

/* chips: soft gold sheen on hover */
.chip-sheen::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, rgba(255,235,170,.28) 50%, transparent 70%); transform: translateX(-120%); transition: transform .7s ease; pointer-events: none; }
.chip-sheen:hover::after { transform: translateX(120%); }

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .reveal { opacity: 1; transform: none; filter: none; }
  .amb { animation: none !important; }
  .amb-hide { display: none !important; }
}
`;
const STYLE_TAG = <style>{css}</style>;

const rise = (delay) => ({ animation: `rise .8s ease ${delay}s backwards` });

/* ============================ Static data ========================== */

const HILLS = [
  { color: "rgba(26,92,66,.55)", h: "46vh", k: -26, d: "M0 150 C160 60 300 90 460 130 C640 175 760 70 940 90 C1120 110 1260 40 1440 100 L1440 320 L0 320Z" },
  { color: "rgba(14,62,46,.75)", h: "34vh", k: -44, d: "M0 120 C140 170 300 60 480 100 C660 140 800 190 980 130 C1140 80 1300 120 1440 70 L1440 320 L0 320Z" },
  { color: "rgba(6,28,22,.95)", h: "22vh", k: -70, d: "M0 90 C180 40 320 140 520 90 C720 40 860 120 1040 80 C1220 40 1340 110 1440 60 L1440 320 L0 320Z" },
];

const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(92,128,84,.5)", anim: "drift1", dur: 22 },
  { left: "55%", top: "5%", size: 560, color: "rgba(233,185,90,.26)", anim: "drift2", dur: 26, gold: true },
  { left: "20%", top: "55%", size: 600, color: "rgba(46,125,100,.3)", anim: "drift3", dur: 30, extra: true },
];

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* ============================== Hooks ============================== */

/* Adds the "in" class when the element scrolls into view (once) */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ============================ Components =========================== */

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

function LeafScene3D({ progress = 0 }) {
  const ref = useRef(null);
  const progRef = useRef(progress);
  progRef.current = progress;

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
        const pulse = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.6 + f.ph))) * (0.6 + 0.6 * progRef.current);
        ctx.shadowColor = "rgba(252,211,77,0.95)";
        ctx.shadowBlur = 12 + progRef.current * 12;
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

/* Backdrop: forest gradient + drifting orbs, pointer spotlight,
   dot grid, parallax, gold glow that grows with progress, floating leaves */
function Backdrop({ progress }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotionQuery?.matches) return undefined;
    let raf = 0;
    let px = null;
    let py = null;
    let sy = 0;

    const apply = () => {
      raf = 0;
      if (px !== null) {
        el.style.setProperty("--px", `${px}px`);
        el.style.setProperty("--py", `${py}px`);
        el.style.setProperty("--nx", (px / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--ny", (py / window.innerHeight - 0.5).toFixed(3));
      }
      el.style.setProperty("--sy", sy.toFixed(1));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      queue();
    };
    const onScroll = () => {
      sy = window.scrollY * 0.12;
      queue();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#07130f]"
      style={{ "--px": "50%", "--py": "30%", "--nx": 0, "--ny": 0, "--sy": 0 }}
      aria-hidden="true"
    >
      {/* forest base: deep green gradient + soft sun glow at the top */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#164536_0%,#0a1f1b_52%,#050f0c_100%)]" />
      <div className="absolute left-1/2 top-[-18%] h-[60vh] w-[60vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,154,.22),transparent_68%)]" />

      {/* layered hills: 3 depths that slide with the pointer */}
      {HILLS.map((hill, i) => (
        <div
          key={i}
          className="absolute -left-[6%] bottom-0 w-[112%] will-change-transform"
          style={{ height: hill.h, transform: `translate3d(calc(var(--nx) * ${hill.k}px), 0, 0)` }}
        >
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="h-full w-full">
            <path d={hill.d} fill={hill.color} />
          </svg>
        </div>
      ))}

      {/* swaying light rays */}
      <div className="pc-rays amb absolute" />

      {/* orbs with parallax */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(calc(var(--nx) * -34px), calc(var(--ny) * -24px + var(--sy) * 1px), 0)" }}
      >
        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`amb absolute will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: `radial-gradient(closest-side, ${o.color}, transparent)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate, blob ${o.dur * 0.6}s ease-in-out infinite`,
              opacity: o.gold ? 0.45 + progress * 0.55 : 1,
              transition: "opacity 1s ease",
            }}
          />
        ))}
      </div>

      {/* slowly turning dashed ring */}
      <span
        className="amb absolute -right-40 top-[18%] hidden h-[34rem] w-[34rem] rounded-full border border-dashed border-amber-200/15 md:block"
        style={{ animation: "ringspin 90s linear infinite" }}
      />

      {/* dot grid revealed around the pointer */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: "radial-gradient(rgba(241,214,157,.55) 1px, transparent 1.2px)",
          backgroundSize: "28px 28px",
          WebkitMaskImage: "radial-gradient(260px circle at var(--px) var(--py), #000, transparent 70%)",
          maskImage: "radial-gradient(260px circle at var(--px) var(--py), #000, transparent 70%)",
        }}
      />

      {/* pointer spotlight */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(420px circle at var(--px) var(--py), rgba(241,214,157,.12), transparent 60%)" }}
      />

      {/* real 3D leaves + fireflies (glow grows with progress) */}
      <LeafScene3D progress={progress} />
    </div>
  );
}

function Reveal({ delay = 0, className = "", children }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </div>
  );
}

/* Brand logo: flips in on page load, then does a full 360° flip every few seconds */
function BrandLogo() {
  return (
    <div
      className="mx-auto mb-5 h-20 w-20 sm:mx-0 sm:h-24 sm:w-24 lg:h-28 lg:w-28"
      style={{ perspective: 800, animation: "logo-flip-in 1s cubic-bezier(.2,.8,.2,1) .15s backwards" }}
    >
      <img
        src={logo}
        alt="Lemora Vanam logo"
        draggable={false}
        decoding="async"
        className="amb h-full w-full select-none object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,.5)]"
        style={{ transformStyle: "preserve-3d", animation: "logo-flip-loop 7s ease-in-out 3s infinite" }}
      />
    </div>
  );
}

const AnimatedText = memo(function AnimatedText({ text, start = 0.05 }) {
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
              <span
                key={ci}
                className="inline-block"
                style={{ animation: `letter .45s cubic-bezier(.2,.8,.2,1) ${(start + n++ * 0.012).toFixed(3)}s backwards` }}
              >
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

/* One answer chip: spring pop + halo ring when picked, sheen on hover */
const Chip = memo(function Chip({ label, selected, onClick, role }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={`chip-sheen group/chip relative overflow-hidden rounded-full border px-4 py-2 text-[13px] transition-all duration-300 hover:-translate-y-0.5 active:scale-95 ${FOCUS} ${selected
          ? "border-amber-300 bg-gradient-to-r from-[#e8b84a] to-[#ffe29a] font-semibold text-[#1a1305] shadow-[0_0_18px_rgba(232,184,74,0.45)]"
          : "border-amber-200/25 bg-white/[0.05] text-stone-200 hover:border-amber-300/70 hover:bg-amber-300/10 hover:text-amber-100"
        }`}
      style={selected ? { animation: "pop .35s ease, halo .7s ease-out" } : undefined}
    >
      <span
        aria-hidden="true"
        className={`inline-block overflow-hidden align-middle transition-all duration-300 ${selected ? "mr-1.5 w-3 opacity-100" : "mr-0 w-0 opacity-0"}`}
      >
        ✓
      </span>
      <span className="align-middle">{label}</span>
    </button>
  );
});

/* Golden ember burst when the form is submitted */
function EmberBurst() {
  if (reducedMotionQuery?.matches) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const radius = 56 + (i % 5) * 24;
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.75)]"
            style={{
              "--ex": `${Math.cos(angle) * radius}px`,
              "--ey": `${Math.sin(angle) * radius * 0.7 - 46}px`,
              animation: `ember ${900 + (i % 4) * 180}ms cubic-bezier(.15,.7,.3,1) ${i * 18}ms both`,
            }}
          />
        );
      })}
    </div>
  );
}

/* Question row: a rail on the left (numbered node + line that fills gold when answered)
   and a glass card on the right with a pointer spotlight. */
function QuestionCard({ id, index, total, question, answered, invalid, delay, children }) {
  const ref = useRef(null);
  const onMove = useCallback((e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
    el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${(-py * 3).toFixed(2)}deg) rotateY(${(px * 3).toFixed(2)}deg)`;
  }, []);
  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = "";
  }, []);
  const last = index === total - 1;

  return (
    <Reveal delay={delay}>
      <div className="flex gap-3 sm:gap-4">
        {/* rail */}
        <div className="flex w-9 shrink-0 flex-col items-center" aria-hidden="true">
          <span
            className={`relative z-10 grid h-9 w-9 place-items-center rounded-full border text-[12px] font-semibold transition-all duration-500 ${answered
                ? "border-amber-200 bg-gradient-to-br from-[#e8b84a] to-[#ffe29a] text-[#1a1305] shadow-[0_0_18px_rgba(232,184,74,.55)]"
                : invalid
                  ? "border-red-400/80 bg-red-950/40 text-red-200"
                  : "amb border-amber-200/30 bg-[#0c201c]/70 text-amber-100/80"
              }`}
            style={!answered && !invalid ? { animation: "nodepulse 3.2s ease-in-out infinite" } : answered ? { animation: "pop .45s ease" } : undefined}
          >
            {answered ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .45s ease backwards" }} />
              </svg>
            ) : (
              index + 1
            )}
          </span>
          {!last && (
            <span className="relative mt-1 w-px flex-1 bg-amber-200/15">
              <span
                className={`absolute inset-0 origin-top bg-gradient-to-b from-amber-300 to-amber-300/30 transition-transform duration-700 ease-out ${answered ? "scale-y-100" : "scale-y-0"}`}
              />
            </span>
          )}
        </div>

        {/* card */}
        <section
          ref={ref}
          id={`card-${id}`}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          aria-labelledby={`q-${id}`}
          className={`group/q relative mb-4 min-w-0 flex-1 scroll-mt-24 overflow-hidden rounded-2xl border bg-[#0c201c]/45 p-5 backdrop-blur-lg transition-[border-color,box-shadow,transform] duration-300 ${invalid
              ? "border-red-400/70"
              : answered
                ? "border-amber-300/50 shadow-[0_8px_34px_rgba(223,183,109,0.14)]"
                : "border-amber-200/15 hover:border-amber-300/40"
            }`}
          style={invalid ? { animation: "q-spring .5s cubic-bezier(.2,.8,.2,1), shake .45s ease .5s" } : undefined}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/q:opacity-100"
            style={{
              background: "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.12), transparent 60%)",
            }}
          />
          {/* gold corner glow when answered */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-amber-300/25 blur-2xl transition-opacity duration-700 ${answered ? "opacity-100" : "opacity-0"}`}
          />

          <div className="relative">
            <h2 id={`q-${id}`} className="font-['Cinzel',serif] text-[15px] font-bold leading-6 text-[#f5e7c8] fx-text-glow">
              {question}
            </h2>
            <div className="mt-4">{children}</div>
            {invalid && (
              <p role="alert" className="mt-3 text-xs text-red-300" style={{ animation: "pop .4s ease" }}>
                Please answer this question.
              </p>
            )}
          </div>
        </section>
      </div>
    </Reveal>
  );
}

/* ============================== Page =============================== */

export default function WellnessGoals() {
  const otherHealthConditionRef = useRef(null);
  const doneTimer = useRef(0);
  const alive = useRef(true);
  const navigate = useNavigate();
  const { state } = useLocation();
  const { lang } = useLang();
  const referralCode = state?.referralCode; // sent from the earlier pages

  const [answers, setAnswers] = useState({
    gender: "",
    ageGroup: "",
    physicalActivity: "",
    healthConditions: [],
    otherHealthConditionText: "",
    medicineSystem: "",
    medicationDuration: "",
    monthlyHealthcareSpend: "",
    purchaseFor: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | done
  const [rip, setRip] = useState(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(doneTimer.current);
    };
  }, []);

  const clearError = (id) => setErrors((prev) => (prev[id] ? { ...prev, [id]: false } : prev));

  /* No auto-scroll after answering */
  const setSingle = (id, value) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    clearError(id);
  };

  const toggleMulti = (id, value) => {
    const wasOn = answers[id].includes(value);
    const isHealth = id === "healthConditions";

    setAnswers((a) => {
      let list = a[id];
      if (wasOn) list = list.filter((v) => v !== value);
      else if (isHealth && value === NO_ISSUES) list = [NO_ISSUES]; // clears all other options
      else if (isHealth) list = [...list.filter((v) => v !== NO_ISSUES), value]; // removes "No health issues"
      else list = [...list, value];
      return { ...a, [id]: list };
    });
    clearError(id);
  };

  const isAnswered = (q) => {
    if (q.type === "multi") {
      if (answers[q.id].length === 0) return false;
      if (q.id === "healthConditions" && answers[q.id].includes("Other (Please Specify)")) {
        return answers.otherHealthConditionText.trim().length > 0;
      }
      return true;
    }
    return Boolean(answers[q.id]);
  };

  /* "No health issues" -> hide the 3 medical questions */
  const noIssues = answers.healthConditions.includes(NO_ISSUES);
  const visibleQuestions = QUESTIONS.filter((q) => !(noIssues && SKIP_WHEN_HEALTHY.includes(q.id)));

  const answeredCount = visibleQuestions.filter(isAnswered).length;
  const progress = (answeredCount / visibleQuestions.length) * 100;
  const allAnswered = answeredCount === visibleQuestions.length;

  const handleContinue = () => {
    if (status !== "idle") return;

    const next = {};
    visibleQuestions.forEach((q) => { if (!isAnswered(q)) next[q.id] = true; });
    setErrors(next);

    const firstBad = visibleQuestions.find((q) => next[q.id]);
    if (firstBad) {
      document.getElementById(`card-${firstBad.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstBad.id === "healthConditions" && answers.healthConditions.includes("Other (Please Specify)")) {
        otherHealthConditionRef.current?.focus();
      }
      return;
    }

    const payload = {
      ...answers,
      otherHealthConditionText: answers.healthConditions.includes("Other (Please Specify)")
        ? answers.otherHealthConditionText.trim()
        : "",
    };
    // skipped questions -> empty answers
    if (noIssues) SKIP_WHEN_HEALTHY.forEach((id) => { payload[id] = ""; });
    // TODO: send `payload` to your API here
    // await fetch("/api/wellness", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });

    setStatus("done");
    doneTimer.current = setTimeout(() => {
      if (alive.current) navigate(NEXT_PAGE, { state: { referralCode, answers: payload } });
    }, 900);
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  const hint = allAnswered
    ? lang === "ta" ? "அனைத்தும் தயார் ✓" : "All set. Ready when you are ✓"
    : lang === "ta" ? "அனைத்து கேள்விகளுக்கும் பதிலளிக்கவும்" : "Answer every question to continue";

  return (
    <main className="fx relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-[#07130f] text-stone-200">
      {STYLE_TAG}

      {/* Background image + interactive effects */}
      <Backdrop progress={answeredCount / visibleQuestions.length} />

      {/* glowing progress line at the top */}
      <div
        className="fixed inset-x-0 top-0 z-30 h-[3px] bg-amber-200/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={visibleQuestions.length}
        aria-valuenow={answeredCount}
        aria-label="Questions answered"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-amber-300 via-[#fff3c4] to-amber-300 shadow-[0_0_12px_rgba(241,214,157,0.9)] transition-[width] duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="relative mx-auto w-full min-w-0 max-w-2xl px-5 pb-40 pt-14">
        {/* Heading */}
        <header className="mb-10 text-center sm:text-left">
          <BrandLogo />

          <p
            className="amb mb-4 bg-clip-text text-[10px] font-semibold tracking-[6px] text-transparent"
            style={{
              backgroundImage: "linear-gradient(100deg, #e8b84a 20%, #fff3c4 45%, #e8b84a 70%)",
              backgroundSize: "220% 100%",
              WebkitBackgroundClip: "text",
              animation: "rise .8s ease .1s backwards, shimmer 5s linear 1s infinite",
            }}
          >
            LEMORA VANAM
          </p>
          <span
            aria-hidden="true"
            className="amb relative mb-3 inline-block text-3xl text-amber-300"
            style={{ animation: "emblem 6s ease-in-out infinite" }}
          >
            ✦
            <span className="amb absolute inset-0 text-amber-300 blur-[6px]" style={{ animation: "emblem-glow 6s ease-in-out infinite" }}>
              ✦
            </span>
          </span>

          <h1 className="font-['Cinzel',serif] text-3xl font-bold leading-tight text-[#f5e7c8] sm:text-4xl fx-text-hero" style={{ perspective: 700 }}>
            <span className="sr-only">Let's Understand Your Wellness Goals.</span>
            <span aria-hidden="true">
              <AnimatedText text="Let's Understand Your Wellness Goals." />
            </span>
          </h1>

          <p className="mt-4 text-sm leading-7 text-stone-300" style={rise(1.3)}>
            Everyone has different nutritional needs. Answer a few simple questions to help us understand your lifestyle
            and wellness interests.
          </p>

          <div className="mt-6 flex items-center justify-center gap-4 text-amber-300 sm:justify-start" aria-hidden="true">
            <span className="h-px w-16 origin-left bg-amber-300/50" style={{ animation: "grow .8s ease 1.4s backwards" }} />
            <span className="amb inline-block" style={{ animation: "pop .6s ease 1.6s backwards, float-y 4s ease-in-out 2.2s infinite" }}>✧</span>
          </div>
        </header>

        {/* Questions */}
        <div>
          {visibleQuestions.map((q, i) => (
            <QuestionCard
              key={q.id}
              id={q.id}
              index={i}
              total={visibleQuestions.length}
              question={q.q}
              answered={isAnswered(q)}
              invalid={Boolean(errors[q.id])}
              delay={0.05}
            >
              {q.type === "single" && (
                <div role="radiogroup" aria-labelledby={`q-${q.id}`} className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <Chip key={opt} role="radio" label={opt} selected={answers[q.id] === opt} onClick={() => setSingle(q.id, opt)} />
                  ))}
                </div>
              )}

              {q.type === "multi" && (
                <>
                  <div role="group" aria-labelledby={`q-${q.id}`} className="flex flex-wrap gap-2">
                    {q.options.map((opt) => (
                      <Chip key={opt} role="checkbox" label={opt} selected={answers[q.id].includes(opt)} onClick={() => toggleMulti(q.id, opt)} />
                    ))}
                  </div>

                  {q.id === "healthConditions" && answers.healthConditions.includes("Other (Please Specify)") && (
                    <div className="overflow-hidden" style={{ animation: "slidedown .4s ease backwards" }}>
                      <label htmlFor="other-health-condition" className="mb-2 mt-4 block text-[11px] text-stone-400">
                        Please specify your other health condition.
                      </label>
                      <input
                        ref={otherHealthConditionRef}
                        id="other-health-condition"
                        type="text"
                        value={answers.otherHealthConditionText}
                        onChange={(e) => {
                          setAnswers((a) => ({ ...a, otherHealthConditionText: e.target.value }));
                          clearError("healthConditions");
                        }}
                        placeholder="Specify the health condition"
                        maxLength={120}
                        autoComplete="off"
                        className="w-full rounded-xl border border-amber-200/25 bg-white/[0.06] px-4 py-2.5 text-sm text-[#f5e7c8] outline-none transition-all duration-300 placeholder:text-stone-500 hover:border-amber-300/60 focus:border-amber-300 focus:shadow-[0_0_18px_rgba(223,183,109,0.2)]"
                      />
                    </div>
                  )}
                </>
              )}
            </QuestionCard>
          ))}
        </div>

        <footer className="mt-8 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70">
          <span className="text-amber-300" aria-hidden="true">✧</span>
          LEMORA VANAM
          <span className="text-amber-300" aria-hidden="true">✧</span>
        </footer>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-200/15 bg-[#07130f]/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-5 py-3">
          <button
            type="button"
            onClick={() => navigate(BACK_PAGE, { state: { referralCode } })}
            className={`group h-12 shrink-0 rounded-full border border-amber-200/30 px-5 text-xs font-medium text-amber-100 transition hover:bg-amber-300/10 active:scale-95 ${FOCUS}`}
          >
            <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true">←</span> Back
          </button>

          {/* segmented progress (no numbers) */}
          <div className="hidden min-w-0 flex-1 flex-col items-center gap-1.5 sm:flex" aria-live="polite">
            <div className="flex w-full max-w-[220px] gap-1.5" aria-hidden="true">
              {visibleQuestions.map((q) => (
                <span key={q.id} className="h-1 flex-1 overflow-hidden rounded-full bg-amber-200/15">
                  <span
                    className="block h-full origin-left rounded-full bg-gradient-to-r from-amber-300 to-[#fff3c4] shadow-[0_0_8px_rgba(241,214,157,.8)] transition-transform duration-500"
                    style={{ transform: isAnswered(q) ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </span>
              ))}
            </div>
            <p className="truncate text-center text-[11px] text-stone-400">{hint}</p>
          </div>

          <div className="relative ml-auto flex-1 sm:flex-none">
            <button
              type="button"
              onClick={handleContinue}
              onPointerDown={onButtonDown}
              disabled={status === "done"}
              className={`group relative flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-xs font-bold tracking-[1.5px] transition-all duration-300 active:scale-[0.97] disabled:cursor-wait sm:min-w-[190px] ${FOCUS} ${allAnswered
                  ? "bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#e8b84a] text-[#1a1305] shadow-[0_6px_22px_rgba(232,184,74,0.45)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(255,200,90,0.55)]"
                  : "border border-amber-300/40 bg-amber-300/10 text-amber-100 hover:bg-amber-300/20"
                }`}
              style={allAnswered && status === "idle" ? { animation: "pop .45s ease, halo 1.6s ease-out .4s 2" } : undefined}
            >
              {/* light sweep when ready */}
              {allAnswered && status === "idle" && (
                <span
                  aria-hidden="true"
                  className="amb-hide pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  style={{ animation: "sweep 2.6s ease-in-out 0.6s infinite" }}
                />
              )}

              {rip && (
                <span
                  key={rip.k}
                  aria-hidden="true"
                  onAnimationEnd={clearRipple}
                  className="amb-hide pointer-events-none absolute h-64 w-64 rounded-full bg-white/50"
                  style={{ left: rip.x, top: rip.y, animation: "ripple .7s ease-out both" }}
                />
              )}

              {status === "done" ? (
                <>
                  <svg
                    className="relative"
                    width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ animation: "pop .4s ease backwards" }}
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                  </svg>
                  <span className="sr-only">Saved</span>
                </>
              ) : (
                <>
                  <span className="relative">CONTINUE</span>
                  <span className="relative transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
                </>
              )}
            </button>
            {status === "done" && <EmberBurst />}
          </div>
        </div>
      </div>
    </main>
  );
}