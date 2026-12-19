import React, { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Gift,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  BadgeCheck,
} from "lucide-react";
import dashboard from "../assets/dashboard.png";

/* =====================================================
   SETTINGS / PLACEHOLDER CONTENT
   Routes and numbers below are placeholders: swap them
   for your real routes / data.
===================================================== */

const ROUTES = {
  start: "/wellness-goals",
  products: "/product-detail",
  account: "/user-account",
  referral: "/referral",
};

const NAV = [
  { label: "Why Lemora", to: "#why" },
  { label: "How it works", to: "#how" },
  { label: "Membership", to: "#membership" },
];

const STATS = [
  { icon: Users, label: "MEMBERS", value: "10K+", hint: "Growing every day" },
  { icon: Leaf, label: "NATURAL", value: "100%", hint: "Plant-first nutrition" },
  { icon: BadgeCheck, label: "RATED", value: "4.8", hint: "By our community" },
];

const FEATURES = [
  { icon: HeartPulse, title: "Personalised Nutrition", text: "Answer a few simple questions and get products matched to your lifestyle and goals." },
  { icon: ShieldCheck, title: "Quality Assured", text: "Carefully sourced ingredients with clear labels, so you always know what you take." },
  { icon: Gift, title: "Member Rewards", text: "Earn benefits every time a friend joins using your referral code." },
  { icon: Truck, title: "Doorstep Delivery", text: "Save your address once and get your wellness essentials delivered home." },
];

const STEPS = [
  { title: "Tell us your goals", text: "A short wellness questionnaire about your age, lifestyle and needs." },
  { title: "Get your recommendation", text: "We suggest the nutrition products that fit you best." },
  { title: "Join and enjoy", text: "Activate your membership, order, and invite friends to earn rewards." },
];

/* =====================================================
   STYLES
===================================================== */

const HM_CSS = `
@keyframes hm-grow  { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes hm-growY { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes hm-spin  { to { transform: rotate(360deg) } }
@keyframes hm-rise  { 0% { transform: translateY(0); opacity: 0 } 15%,80% { opacity: .9 } 100% { transform: translateY(-105vh); opacity: 0 } }
@keyframes hm-in    { from { opacity: 0; transform: translateY(36px) scale(.96); filter: blur(8px) } to { opacity: 1; transform: none; filter: none } }
@keyframes hm-sheen { 0% { transform: translateX(-130%) skewX(-20deg) } 60%,100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes hm-float { 50% { transform: translateY(-6px) } }
@keyframes hm-wave  { from { transform: scale(.3); opacity: .9 } to { transform: scale(7); opacity: 0 } }
@keyframes hm-shimmer { from { background-position: 120% 0 } to { background-position: -120% 0 } }
@keyframes hm-d1 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes hm-d2 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes hm-d3 { 0% { transform: translate(0,0) scale(.9) } 50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }
@keyframes hm-d4 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(-18vw,16vh) scale(1.2) } 100% { transform: translate(10vw,-18vh) scale(.95) } }
@keyframes hm-blob { 0%,100% { border-radius: 60% 40% 55% 45% / 50% 60% 40% 50% } 50% { border-radius: 42% 58% 46% 54% / 58% 44% 56% 42% } }

.hm-in    { animation: hm-in .8s cubic-bezier(.2,.8,.2,1) var(--d, 0s) backwards }
.hm-draw  { transform-origin: left; animation: hm-grow 1.4s cubic-bezier(.2,.8,.2,1) .5s both }
.hm-spark { opacity: 0; animation: hm-rise linear infinite }
.hm-icon  { animation: hm-float 4s ease-in-out infinite }

/* scroll reveal */
.hm-reveal { opacity: 0; transform: translateY(36px) scale(.97); transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s) }
.hm-reveal.in { opacity: 1; transform: none }

/* open sections: hairline only */
.hm-box { position: relative; height: 100%; text-shadow: 0 1px 2px #000, 0 0 12px rgba(0,0,0,.9); font-weight: 500 }
.hm-box::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1px; pointer-events: none;
  background: linear-gradient(90deg, transparent, #fcd34d, transparent) 0 0 / 200% 100%; animation: hm-slide 5s linear infinite }
@keyframes hm-slide { to { background-position: -200% 0 } }

/* rows with pointer glow */
.hm-tile { position: relative; border-bottom: 1px solid rgba(253,230,138,.22); transition: transform .3s, border-color .3s }
.hm-tile:hover { transform: translateY(-4px); border-color: #fcd34d }
.hm-tile::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .3s;
  background: radial-gradient(200px circle at var(--mx, 50%) var(--my, 50%), rgba(253,230,138,.15), transparent 70%) }
.hm-tile:hover::after { opacity: 1 }

.hm-tilt { transform: perspective(700px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .25s ease-out; will-change: transform }

.hm-shine { position: relative; overflow: hidden }
.hm-shine::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(253,230,138,.75), transparent); animation: hm-sheen 3.2s ease-in-out infinite; pointer-events: none }

.hm-avatar { position: relative; display: inline-flex }
.hm-avatar::before { content: ""; position: absolute; inset: -5px; border-radius: 9999px;
  background: conic-gradient(from 0deg, #f2c66d, transparent 35%, #f2c66d 60%, transparent 90%);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
  animation: hm-spin 5s linear infinite }

.hm-wave { position: fixed; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 9999px; border: 1.5px solid rgba(253,230,138,.8); pointer-events: none; animation: hm-wave .9s ease-out forwards }
.hm-ring { position: fixed; left: 0; top: 0; width: 36px; height: 36px; border-radius: 9999px; border: 1px solid rgba(253,230,138,.55); box-shadow: 0 0 18px rgba(253,230,138,.25); opacity: var(--ro, 0); transform: translate3d(calc(var(--px) - 18px), calc(var(--py) - 18px), 0); transition: opacity .4s }

@media (prefers-reduced-motion: reduce) {
  .hm-in, .hm-draw, .hm-icon, .hm-box::before, .hm-shine::after, .hm-avatar::before { animation: none !important }
  .hm-reveal { opacity: 1; transform: none }
  .hm-spark, .hm-wave, .hm-ring { display: none }
  .hm-amb { animation: none !important }
  .hm-tilt { transform: none !important }
}
`;

const LABEL = "font-semibold text-[13px] tracking-[3px] text-amber-100";
const TITLE = "font-cinzel text-2xl font-bold text-[#f5e7c8] fx-text-glow";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const PRIMARY_BTN =
  `hm-shine inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 px-7 py-3.5 text-sm font-semibold tracking-[2.5px] text-[#18241c] shadow-[0_12px_28px_-12px_rgba(252,211,77,.8)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(252,211,77,.95)] active:scale-95 ${FOCUS}`;

const GHOST_BTN =
  `inline-flex items-center justify-center gap-2 rounded-full border border-amber-200/30 bg-black/30 px-5 py-3 text-[13px] tracking-[2px] text-amber-100 transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-black/50 active:scale-95 ${FOCUS}`;

/* =====================================================
   BACKDROP: image + interactive colour pattern
===================================================== */

const ORBS = [
  { left: "-10%", top: "-14%", size: 600, color: "rgba(223,183,109,.26)", anim: "hm-d1", dur: 24 },
  { left: "58%", top: "-8%", size: 560, color: "rgba(46,125,100,.36)", anim: "hm-d2", dur: 28 },
  { left: "10%", top: "56%", size: 600, color: "rgba(52,211,153,.18)", anim: "hm-d3", dur: 32, extra: true },
  { left: "62%", top: "60%", size: 520, color: "rgba(241,214,157,.18)", anim: "hm-d4", dur: 26, extra: true },
];

function Backdrop() {
  const ref = useRef(null);
  const [waves, setWaves] = useState([]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    let px = null;
    let py = null;
    let sy = 0;
    let sp = 0;

    const apply = () => {
      raf = 0;
      if (px !== null) {
        el.style.setProperty("--ro", "1");
        el.style.setProperty("--px", `${px}px`);
        el.style.setProperty("--py", `${py}px`);
        el.style.setProperty("--nx", (px / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--ny", (py / window.innerHeight - 0.5).toFixed(3));
      }
      el.style.setProperty("--sy", sy.toFixed(1));
      el.style.setProperty("--sp", sp.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      queue();
    };
    const onScroll = () => {
      sy = window.scrollY * 0.12;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      sp = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      queue();
    };
    const onDown = (e) => {
      onMove(e);
      const id = e.timeStamp + Math.random();
      setWaves((w) => [...w.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => setWaves((w) => w.filter((v) => v.id !== id)), 900);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      style={{ "--px": "50%", "--py": "30%", "--nx": 0, "--ny": 0, "--sy": 0 }}
    >
      <div className="h-full w-full animate-bg-zoom">
        <img src={dashboard} alt="" decoding="async" draggable={false} className="h-full w-full object-cover object-center" />
        <div className="absolute inset-0 lm-veil" />
      </div>

      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(calc(var(--nx) * -36px), calc(var(--ny) * -26px + var(--sy) * 1px), 0)" }}
      >
        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`hm-amb absolute will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: `radial-gradient(closest-side, ${o.color}, transparent)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate, hm-blob ${o.dur * 0.6}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: "radial-gradient(rgba(253,230,138,.9) 1.2px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          WebkitMaskImage: "radial-gradient(240px circle at var(--px) var(--py), #000, transparent 70%)",
          maskImage: "radial-gradient(240px circle at var(--px) var(--py), #000, transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(420px circle at var(--px) var(--py), rgba(241,214,157,.13), transparent 60%)" }}
      />

      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-amber-300 via-amber-100 to-emerald-300 shadow-[0_0_12px_rgba(252,211,77,.9)]"
        style={{ transform: "scaleX(var(--sp, 0))" }}
      />
      <span className="hm-ring hidden md:block" />
      {waves.map((w) => (
        <span key={w.id} className="hm-wave" style={{ left: w.x, top: w.y }} />
      ))}

      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={`s${i}`}
          className="hm-spark absolute bottom-0 h-1 w-1 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,201,77,.8)]"
          style={{
            left: `${(i * 41 + 9) % 100}%`,
            animationDuration: `${10 + (i % 5) * 3}s`,
            animationDelay: `${(i % 6) * 1.2}s`,
          }}
        />
      ))}
    </div>
  );
}

/* =====================================================
   SMALL PIECES
===================================================== */

/* fades/slides in once when scrolled into view */
function Reveal({ delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`hm-reveal min-w-0 ${className}`} style={{ "--d": `${delay}s` }} {...rest}>
      {children}
    </div>
  );
}

function Box({ className = "", children, ...rest }) {
  return (
    <div className={`hm-box ${className}`} {...rest}>
      {children}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, hint, delay }) {
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${(x * 14).toFixed(1)}deg`);
    e.currentTarget.style.setProperty("--rx", `${(-y * 14).toFixed(1)}deg`);
  };
  const onLeave = (e) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <Reveal delay={delay}>
      <Box onPointerMove={onMove} onPointerLeave={onLeave} className="hm-tilt flex flex-col items-center px-3 pt-6 text-center">
        <span className="hm-avatar">
          <span className="flex h-16 w-16 items-center justify-center rounded-full text-amber-300">
            <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
          </span>
        </span>
        <p className={`${LABEL} mt-4`}>{label}</p>
        <p className="mt-1 font-cinzel text-3xl font-bold text-[#f5e7c8] fx-text-glow">{value}</p>
        <p className="pb-4 text-sm leading-5 text-[#f1e9d6]">{hint}</p>
      </Box>
    </Reveal>
  );
}

function SectionHead({ eyebrow, title, text }) {
  return (
    <Reveal className="mb-8">
      <p className="mb-3 text-[13px] tracking-[5px] text-amber-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">✦ {eyebrow}</p>
      <h2 className="font-cinzel text-2xl font-bold leading-tight text-[#f5e7c8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)] sm:text-4xl fx-text-glow">
        {title}
      </h2>
      <span aria-hidden="true" className="hm-draw mt-4 block h-px w-40 bg-gradient-to-r from-amber-300 to-transparent" />
      {text && <p className="mt-3 max-w-2xl text-sm leading-7 text-[#e6dabd] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{text}</p>}
    </Reveal>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

function Home() {
  const navigate = useNavigate();

  // pointer effects: glow follows cursor inside rows, main buttons pull toward the cursor
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let mag = null;
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const tile = e.target.closest?.(".hm-tile");
      if (tile) {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
        tile.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
      }
      const btn = e.target.closest?.(".hm-shine");
      if (mag && mag !== btn) {
        mag.style.translate = "";
        mag = null;
      }
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
        mag = btn;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (mag) mag.style.translate = "";
    };
  }, []);

  const goTo = (to) => (e) => {
    if (to.startsWith("#")) {
      e.preventDefault();
      document.querySelector(to)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="fx relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-[#040d0b] text-[#f5e7c8]">
      <style>{HM_CSS}</style>
      <Backdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">
        {/* NAV */}
        <header className="hm-in flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="amb animate-emblem text-2xl text-amber-300">✦</span>
            <p className="text-[13px] tracking-[5px] text-amber-100">LEMORA VANAM</p>
          </div>

          <nav aria-label="Main" className="order-3 flex w-full justify-center gap-1 sm:order-none sm:w-auto">
            {NAV.map((n) => (
              <a
                key={n.to}
                href={n.to}
                onClick={goTo(n.to)}
                className={`rounded-full px-4 py-2 text-[13px] tracking-[2px] text-amber-100/80 transition hover:bg-black/30 hover:text-amber-100 ${FOCUS}`}
              >
                {n.label.toUpperCase()}
              </a>
            ))}
          </nav>

          <button type="button" onClick={() => navigate(ROUTES.account)} className={GHOST_BTN}>
            My Account
          </button>
        </header>

        {/* HERO */}
        <section className="hm-in pb-10 pt-14 sm:pt-20" style={{ "--d": ".1s" }}>
          <p
            className="mb-4 bg-clip-text text-[13px] font-semibold tracking-[6px] text-transparent"
            style={{
              backgroundImage: "linear-gradient(100deg, #e8b84a 20%, #fff3c4 45%, #e8b84a 70%)",
              backgroundSize: "220% 100%",
              WebkitBackgroundClip: "text",
              animation: "hm-shimmer 5s linear infinite",
            }}
          >
            ✦ NATURAL WELLNESS
          </p>
          <h1 className="max-w-3xl font-cinzel text-4xl font-bold leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)] sm:text-6xl fx-text-hero">
            Nourish your wellness, naturally.
          </h1>
          <span aria-hidden="true" className="hm-draw mt-5 block h-px w-56 bg-gradient-to-r from-amber-300 to-transparent" />
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#e6dabd] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-base">
            Personalised nutrition for you and your family. Tell us your goals, get a recommendation, and join a
            community that grows healthier together.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => navigate(ROUTES.start)} className={PRIMARY_BTN}>
              Get Started
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => navigate(ROUTES.products)} className={GHOST_BTN}>
              <Sparkles size={14} aria-hidden="true" />
              Explore Products
            </button>
          </div>
        </section>

        {/* STATS */}
        <div className="grid gap-4 sm:grid-cols-3">
          {STATS.map((s, i) => (
            <StatCard key={s.label} {...s} delay={i * 0.12} />
          ))}
        </div>

        {/* WHY */}
        <section id="why" className="scroll-mt-6 pt-20">
          <SectionHead
            eyebrow="WHY LEMORA"
            title="Wellness that fits your life"
            text="Simple, honest nutrition with the support of a community."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={(i % 2) * 0.1}>
                <div className="hm-tile flex items-start gap-4 px-2 py-5">
                  <span className="hm-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/40 bg-amber-300/10 text-amber-300">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className={TITLE}>{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#f1e9d6]">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="scroll-mt-6 pt-20">
          <SectionHead eyebrow="HOW IT WORKS" title="Three simple steps" />
          <ol className="relative space-y-4 pl-12">
            <span
              aria-hidden="true"
              className="absolute bottom-6 left-4 top-6 w-px origin-top bg-gradient-to-b from-emerald-300/70 via-amber-300/60 to-transparent"
              style={{ animation: "hm-growY 1.4s ease-out backwards" }}
            />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12} className="relative">
                <span className="absolute -left-12 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/60 bg-[#0b1f1b] font-cinzel text-sm font-bold text-amber-100">
                  {i + 1}
                </span>
                <div className="hm-tile px-4 py-5">
                  <h3 className={TITLE}>{s.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#f1e9d6]">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* MEMBERSHIP CTA */}
        <section id="membership" className="scroll-mt-6 pt-20">
          <Reveal>
            <Box className="flex flex-col items-center px-4 pb-4 pt-10 text-center">
              <span className="hm-avatar">
                <span className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/60 bg-[#0b1f1b] text-amber-300">
                  <Gift size={28} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </span>
              <p className={`${LABEL} mt-5`}>LEMORA PREMIUM MEMBERSHIP</p>
              <p className="mt-2 font-cinzel text-4xl font-bold text-[#f5e7c8] fx-text-hero">
                ₹999 <span className="text-base font-medium text-amber-100">/ Year</span>
              </p>
              <p className="mt-3 max-w-md text-sm leading-7 text-[#f1e9d6]">
                Member pricing, referral rewards and priority access to every new Lemora product.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => navigate(ROUTES.start)} className={PRIMARY_BTN}>
                  Join Now
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => navigate(ROUTES.referral)} className={GHOST_BTN}>
                  <Users size={14} aria-hidden="true" />
                  Invite a Friend
                </button>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 text-[13px] tracking-[2px] text-emerald-200">
                <ShieldCheck size={13} aria-hidden="true" />
                SECURE &amp; TRUSTED
              </p>
            </Box>
          </Reveal>
        </section>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-2 text-[13px] tracking-[2px] text-[#e6dabd]">
          <span>© 2026 LEMORA VANAM</span>
          <span className="text-amber-300" aria-hidden="true">✧</span>
          <span>NATURAL WELLNESS</span>
        </footer>
      </div>
    </main>
  );
}

export default memo(Home);
