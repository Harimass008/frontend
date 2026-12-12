import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis"; // npm i lenis
import { motion, useScroll, useTransform, useMotionValue, useSpring, MotionConfig } from "motion/react"; // npm i motion
import background from "../assets/main.png"; // unchanged
import second from "../assets/second.png";   // unchanged
import logo from "../assets/Logo-mark.png";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Settings ============================ */
const NEXT_PAGE = "/gen"; // where the "scroll down" arrow goes
const ZOOM_MIN = 1, ZOOM_MAX = 1.12, ZOOM_TIME = "14s"; // auto zoom (same as before)
const BASE_SCALE = 1.05, ZOOM_RANGE = 0.05, PAN = 1.5, SMOOTH = 0.08; // cursor zoom (same as before)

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

// one wave: 400 wide, repeats every 100, so it can loop forever
const WAVE = "M-100 0 q25 -7 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V200 H-100 Z";

/* ===================== Hero motion (motion/react) ===================== */
const EASE = [0.2, 0.8, 0.2, 1];
const heroContainer = { hidden: {}, show: { transition: { delayChildren: 0.5, staggerChildren: 0.18 } } };
const lineVariant = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const letterVariant = {
  hidden: { y: "110%", rotateX: -90, opacity: 0 },
  show: { y: 0, rotateX: 0, opacity: 1, transition: { duration: 1, ease: EASE } },
};
const Letters = ({ text, className = "" }) => {
  const { lang } = useLang();
  const display = translateText(text, lang);
  return splitGraphemes(display).map((ch, i) => (
    <motion.span
      key={i} variants={letterVariant}
      whileHover={{ y: -10, scale: 1.06, transition: { type: "spring", stiffness: 300, damping: 14 } }}
      className={`inline-block ${className}`} style={{ transformOrigin: "50% 100%" }}
    >
      {ch}
    </motion.span>
  ));
};

const css = `
@import url("https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap");
html.lenis, html.lenis body { height: auto }
.lenis.lenis-smooth { scroll-behavior: auto !important }
.lenis.lenis-stopped { overflow: hidden }
@keyframes lv-in   { from { opacity:0; transform: translateY(40px); filter: blur(6px) } to { opacity:1; transform:none; filter:blur(0) } }
@keyframes bg-zoom { from { transform: scale(${ZOOM_MIN}) } to { transform: scale(${ZOOM_MAX}) } }
@keyframes mq      { to { transform: translateX(-50%) } }
@keyframes cue     { 0% { transform: scaleY(0) } 50%,100% { transform: scaleY(1) } 100% { opacity: 0 } }
.in   { animation: lv-in 1.2s cubic-bezier(.2,.8,.2,1) both }
.bgz  { animation: bg-zoom ${ZOOM_TIME} ease-in-out infinite alternate; will-change: transform }
.mq   { animation: mq 40s linear infinite }
.cue  { transform-origin: top; animation: cue 2s ease-in-out infinite }
.outline { -webkit-text-stroke: 1px #f2c66d; color: transparent }
.word { opacity: .15; transition: opacity .3s }
.word.on { opacity: 1 }
.step { opacity: 0; filter: blur(6px); transform: translateX(-28px); transition: opacity 1.2s cubic-bezier(.2,.8,.2,1), transform 1.2s cubic-bezier(.2,.8,.2,1), filter 1.2s ease }
.step.on { opacity: 1; filter: none; transform: none }
.step .dot { transition: background .8s, box-shadow .8s }
.step.on .dot { background: #f2c66d; box-shadow: 0 0 14px 3px rgba(242,198,109,.6) }
.step .dot { position: absolute }
.step.on .dot::after { content: ""; position: absolute; inset: -7px; border-radius: 50%; border: 1px solid #f2c66d; animation: ping 2.4s ease-out infinite }
@keyframes ping { from { transform: scale(.6); opacity: .9 } to { transform: scale(1.9); opacity: 0 } }
@keyframes rise { 0% { transform: translateY(0); opacity: 0 } 15%,80% { opacity: .9 } 100% { transform: translateY(-100vh); opacity: 0 } }
.rise { opacity: 0; animation: rise linear infinite }
@keyframes spin { to { transform: rotate(360deg) } }
@keyframes beam { from { opacity: .2 } to { opacity: 1 } }
.spin { animation: spin 26s linear infinite; will-change: transform }
.beam { animation: beam 6s ease-in-out infinite alternate; will-change: opacity }
.paused .bgz, .paused .rise, .paused .cue, .paused .spin, .paused .beam { animation-play-state: paused }
html.rv-ready [data-rv] { opacity: 0; transition: opacity 1.1s cubic-bezier(.2,.8,.2,1), transform 1.1s cubic-bezier(.2,.8,.2,1), filter 1.1s ease, clip-path 1.2s cubic-bezier(.2,.8,.2,1); transition-delay: calc(var(--i,0) * .12s) }
html.rv-ready [data-rv="up"]    { transform: perspective(900px) rotateX(-70deg); transform-origin: 50% 0; filter: blur(6px) }
html.rv-ready [data-rv="left"]  { transform: translateX(-90px); filter: blur(4px) }
html.rv-ready [data-rv="right"] { transform: translateX(90px);  filter: blur(4px) }
html.rv-ready [data-rv="mask"]  { opacity: 1; clip-path: inset(0 100% 0 0) }
html.rv-ready [data-rv="zoom"]  { opacity: 1; clip-path: circle(0% at 50% 50%) }
html.rv-ready [data-rv].on      { opacity: 1; transform: none; filter: none }
html.rv-ready [data-rv="mask"].on { clip-path: inset(-20% -20% -20% -20%) }
html.rv-ready [data-rv="zoom"].on { clip-path: circle(150% at 50% 50%) }
/* pinned life stages */
.stg { position: absolute; left: 0; top: 0; width: 100%; opacity: 0; transform: translateY(60px) rotateX(-25deg); transform-origin: top; filter: blur(8px); pointer-events: none; transition: opacity 1s cubic-bezier(.2,.8,.2,1), transform 1s cubic-bezier(.2,.8,.2,1), filter 1s ease }
.stg.on { opacity: 1; transform: none; filter: none; pointer-events: auto }
.stg.past { transform: translateY(-60px) rotateX(25deg) }
/* water level + waves */
.water { transition: transform 1.4s cubic-bezier(.45,0,.2,1) }
@keyframes wave { to { transform: translateX(-100px) } }
.wave { animation: wave 5s linear infinite }
.wave.back { animation-duration: 8s; animation-direction: reverse }
.tab { opacity: .35; transition: opacity .6s, color .6s }
.tab.on { opacity: 1; color: #f2c66d }
.gold-focus:focus-visible { outline: 2px solid #f2c66d; outline-offset: 4px; border-radius: 9999px }
@media (prefers-reduced-motion: reduce) {
  .in, .bgz, .mq, .cue, .spin, .beam { animation: none !important }
  .word { opacity: 1 }
  .step { opacity: 1; filter: none; transform: none; transition: none }
  html.rv-ready [data-rv] { opacity: 1 !important; transform: none !important; filter: none !important; clip-path: none !important; transition: none !important }
  .rise, .step.on .dot::after { display: none }
  .stg, .tab, .water { transition: none !important }
  .wave { animation: none !important }
}
`;

/* ============================== Hooks ============================== */
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => !reduced() && !matchMedia("(pointer: coarse)").matches;

// Same cursor zoom + pan as before (writes straight to the DOM)
function useCursorZoom() {
  const sectionRef = useRef(null), layerRef = useRef(null);
  useEffect(() => {
    const section = sectionRef.current, layer = layerRef.current;
    if (!section || !layer || reduced() || matchMedia("(pointer: coarse)").matches) return;
    let tx = 0, ty = 0, ts = BASE_SCALE, x = 0, y = 0, s = BASE_SCALE, raf = 0, rect = null;
    const tick = () => {
      x += (tx - x) * SMOOTH; y += (ty - y) * SMOOTH; s += (ts - s) * SMOOTH;
      layer.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${s})`;
      const done = Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001;
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const inv = () => { rect = null; };
    const move = (e) => {
      rect ||= section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      tx = -nx * PAN; ty = -ny * PAN;
      ts = BASE_SCALE + ZOOM_RANGE * (1 - Math.min(1, Math.hypot(nx, ny)));
      go();
    };
    const leave = () => { tx = 0; ty = 0; ts = BASE_SCALE; go(); };
    section.addEventListener("mousemove", move, { passive: true });
    section.addEventListener("mouseleave", leave);
    addEventListener("scroll", inv, { passive: true });
    addEventListener("resize", inv, { passive: true });
    return () => {
      section.removeEventListener("mousemove", move);
      section.removeEventListener("mouseleave", leave);
      removeEventListener("scroll", inv); removeEventListener("resize", inv);
      cancelAnimationFrame(raf);
    };
  }, []);
  return [sectionRef, layerRef];
}

// Lenis smooth scroll + anchor jumps
function useLenis() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.06, smoothWheel: true });
    let raf = 0;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      e.preventDefault();
      lenis.scrollTo(a.getAttribute("href"), { duration: 1.4 });
    };
    document.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", onClick); lenis.destroy(); };
  }, []);
}

// Elements with data-rv fade / slide / flip in once they reach the screen.
// Uses scroll position (not IntersectionObserver), so clipped elements still show.
function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("rv-ready");
    let pending = [...document.querySelectorAll("[data-rv]")];
    let ready = false;
    const check = () => {
      const vh = innerHeight;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.9 && r.bottom > 0) {
          el.classList.add("on");
          if (ready) dispatchEvent(new CustomEvent("lv-sfx", { detail: "whoosh" }));
          return false;
        }
        return true;
      });
      if (!pending.length) stop(); // everything revealed: stop listening
    };
    let timer = 0;
    const stop = () => {
      clearInterval(timer);
      removeEventListener("scroll", check);
      removeEventListener("resize", check);
    };
    check();
    ready = true;
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    timer = setInterval(check, 400); // safety net
    return () => { stop(); root.classList.remove("rv-ready"); };
  }, []);
}

// Top progress bar + headings skew a little with scroll speed
function useScrollFx(barRef) {
  useEffect(() => {
    const noMotion = reduced();
    const els = [...document.querySelectorAll("[data-skew]")];
    let last = scrollY, skew = 0, raf = 0;
    const loop = () => {
      // reads first, writes after (no layout thrash)
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const target = noMotion ? 0 : Math.max(-6, Math.min(6, (y - last) * 0.25));
      skew += (target - skew) * 0.1;
      last = y;
      if (!noMotion) els.forEach((e) => { e.style.transform = `skewY(${skew.toFixed(2)}deg)`; });
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      // keep looping only while there is still motion to settle
      raf = Math.abs(skew) > 0.01 || target !== 0 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick, { passive: true });
    kick();
    return () => { removeEventListener("scroll", kick); removeEventListener("resize", kick); cancelAnimationFrame(raf); };
  }, [barRef]);
}

// Sound effects (made with Web Audio, no files) + click burst + magnetic button
function useSfx() {
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const playRef = useRef(() => { });

  useEffect(() => {
    let ctx = null;
    const last = {};
    const ac = () => {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
      if (ctx && ctx.state === "suspended") ctx.resume();
      return ctx;
    };
    const tone = (f, d = 0.12, type = "sine", v = 0.08, to = f, delay = 0) => {
      const c = ac();
      if (!c || mutedRef.current) return;
      const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + d + 0.02);
    };
    const whoosh = () => {
      const c = ac();
      if (!c || mutedRef.current) return;
      const len = Math.floor(c.sampleRate * 0.4), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
      src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 0.35);
      g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      src.connect(bp).connect(g).connect(c.destination);
      src.start(t);
    };
    const play = (name) => {
      const now = performance.now(), gap = name === "hover" ? 120 : name === "whoosh" ? 700 : 50;
      if (now - (last[name] || 0) < gap) return;
      last[name] = now;
      if (name === "click") { tone(900, 0.07, "triangle", 0.09, 500); tone(450, 0.12, "sine", 0.06, 300, 0.03); }
      else if (name === "hover") tone(1400, 0.035, "sine", 0.025);
      else if (name === "whoosh") whoosh();
      else if (name === "chime") { tone(660, 0.5, "sine", 0.06); tone(990, 0.6, "sine", 0.04, 990, 0.08); }
    };
    playRef.current = play;

    // gold ring + petals where you click
    const burst = (x, y) => {
      if (reduced()) return;
      const ring = document.createElement("span");
      Object.assign(ring.style, { position: "fixed", left: x - 8 + "px", top: y - 8 + "px", width: "16px", height: "16px", borderRadius: "9999px", border: "1.5px solid #f2c66d", pointerEvents: "none", zIndex: "9998" });
      document.body.appendChild(ring);
      ring.animate([{ transform: "scale(.3)", opacity: 0.9 }, { transform: "scale(4.5)", opacity: 0 }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => ring.remove();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, dist = 34 + Math.random() * 16, el = document.createElement("span");
        Object.assign(el.style, { position: "fixed", left: x - 2 + "px", top: y - 5 + "px", width: "4px", height: "10px", borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", background: "linear-gradient(#fff3c4,#c58a2c)", pointerEvents: "none", zIndex: "9998" });
        document.body.appendChild(el);
        const rot = (a * 180) / Math.PI + 90;
        el.animate([{ transform: `rotate(${rot}deg) translate(0,0)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) rotate(${rot}deg) scale(.3)`, opacity: 0 }], { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => el.remove();
      }
    };

    let lastEl = null;
    const onDown = () => ac(); // browsers only allow sound after a first tap / click
    const onClick = (e) => { play("click"); burst(e.clientX, e.clientY); };
    const onOver = (e) => {
      const el = e.target.closest?.("a, button");
      if (el && el !== lastEl) play("hover");
      lastEl = el || null;
    };
    const onSfx = (e) => play(e.detail);
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onOver, { passive: true });
    addEventListener("lv-sfx", onSfx);

    // magnetic pull on [data-magnet] buttons
    const magnets = [...document.querySelectorAll("[data-magnet]")].map((el) => {
      el.style.transition = "transform .25s ease-out, color .3s, background-color .3s";
      const move = (e) => {
        if (reduced()) return;
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      };
      const out = () => { el.style.transform = ""; };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", out);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
    });

    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onOver);
      removeEventListener("lv-sfx", onSfx);
      magnets.forEach((off) => off());
      ctx && ctx.close();
    };
  }, []);

  const toggle = () => { mutedRef.current = !mutedRef.current; setMuted(mutedRef.current); };
  return [muted, toggle];
}

// Word-by-word reveal + life-stage water level (both driven by scroll)
function useScrollLinked(textRef, stackRef) {
  useEffect(() => {
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const update = () => {
      const vh = innerHeight;
      const t = textRef.current;
      if (t) {
        const r = t.getBoundingClientRect();
        const p = clamp((vh * 0.85 - r.top) / (vh * 0.6 + r.height * 0.5));
        const words = t.children;
        for (let i = 0; i < words.length; i++) words[i].classList.toggle("on", i / words.length < p * 1.05);
      }
      // pinned stages: the active stage swaps as you scroll
      const st = stackRef.current;
      if (st) {
        const prog = clamp(-st.getBoundingClientRect().top / (st.offsetHeight - vh));
        const idx = Math.min(STAGES.length - 1, Math.floor(prog * STAGES.length));
        if (st.dataset.idx === undefined) st.dataset.idx = String(idx);
        else if (st.dataset.idx !== String(idx)) { st.dataset.idx = String(idx); dispatchEvent(new CustomEvent("lv-sfx", { detail: "chime" })); }
        st.querySelectorAll(".stg").forEach((el, i) => { el.classList.toggle("on", i === idx); el.classList.toggle("past", i < idx); });
        st.querySelectorAll(".tab").forEach((el, i) => el.classList.toggle("on", i === idx));
        const c = st.querySelector("[data-count]"); if (c) c.textContent = `${((idx + 1) / STAGES.length) * 100}%`;
        const water = st.querySelector(".water"); if (water) water.style.transform = `translateY(${188 - (176 * (idx + 1)) / STAGES.length}px)`;
      }
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [textRef, stackRef]);
}

// Pauses the hero's infinite CSS animations while it is off screen
function usePauseOffscreen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/* ============================== Page =============================== */
const PAD = "px-5 md:px-12";
const MONO = "text-[11px] uppercase tracking-[0.3em]";

export default function Home() {
  const [homeRef, homeLayer] = useCursorZoom();
  const textRef = useRef(null), stackRef = useRef(null), barRef = useRef(null);
  const { lang } = useLang();
  const statement = translateText(STATEMENT, lang);
  useLenis();
  useReveal();
  const [muted, toggleSound] = useSfx();
  useScrollFx(barRef);
  useScrollLinked(textRef, stackRef);
  usePauseOffscreen(homeRef);

  // Hero scroll parallax (motion/react)
  const { scrollYProgress } = useScroll({ target: homeRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const textFade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Hero pointer effects: spotlight follows the cursor, title tilts a little
  const mx = useMotionValue(0), my = useMotionValue(0);       // -0.5 .. 0.5
  const gx = useMotionValue(0), gy = useMotionValue(0);       // px inside hero
  const glowOn = useMotionValue(0);
  const spring = { stiffness: 80, damping: 20, mass: 0.6 };
  const sx = useSpring(mx, spring), sy = useSpring(my, spring);
  const sgx = useSpring(gx, { stiffness: 120, damping: 22 }), sgy = useSpring(gy, { stiffness: 120, damping: 22 });
  const sGlow = useSpring(glowOn, { stiffness: 60, damping: 20 });
  const tiltY = useTransform(sx, [-0.5, 0.5], [7, -7]);
  const tiltX = useTransform(sy, [-0.5, 0.5], [-5, 5]);
  const shiftX = useTransform(sx, [-0.5, 0.5], [16, -16]);
  const onHeroMove = (e) => {
    if (!finePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    mx.set(px / r.width - 0.5); my.set(py / r.height - 0.5);
    gx.set(px); gy.set(py); glowOn.set(1);
  };
  const onHeroLeave = () => { mx.set(0); my.set(0); glowOn.set(0); };

  const marquee = [0, 1].flatMap((copy) =>
    ["Nourishment for every generation", "Ancient", "Mystery", "Nature"].map((w) => (
      <span key={copy + w} className="flex shrink-0 items-center gap-12 pr-12">
        <span className="font-['Cormorant_Garamond',serif] text-3xl italic text-[#fff1cf] md:text-5xl">{w}</span>
        <span className="text-[#f2c66d]">✦</span>
      </span>
    ))
  );

  return (
    <MotionConfig reducedMotion="user">
      <main className="w-full max-w-full bg-black text-[#fff1cf]" style={{ overflowX: "clip" }}>
        <style>{css}</style>
        <div ref={barRef} aria-hidden="true" className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left bg-[#f2c66d]" style={{ transform: "scaleX(0)" }} />

        {/* Header (blends with whatever is behind it) */}
        <header className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between py-5 mix-blend-difference text-white ${PAD}`}>
          <a href="#top" className={`${MONO} gold-focus`}>Lemora Vanam</a>
          <nav className={`flex gap-6 md:gap-9 ${MONO}`}>
            <a href="#why" className="hover:opacity-60">Why</a>
            <a href="#journey" className="hidden sm:block hover:opacity-60">Journey</a>
            <a href="#vision" className="hidden sm:block hover:opacity-60">Vision</a>
            <a href="#join" className="hover:opacity-60">Join</a>
            <button type="button" onClick={toggleSound} aria-pressed={!muted} aria-label="Toggle sound effects" className="gold-focus uppercase tracking-[0.3em] hover:opacity-60">Sound {muted ? "off" : "on"}</button>
          </nav>
        </header>

        {/* ===== Screen 1: hero (main.png, unchanged) ===== */}
        <section ref={homeRef} onPointerMove={onHeroMove} onPointerLeave={onHeroLeave} id="top" aria-label="Lemora Vanam" className="relative flex h-screen w-full flex-col justify-end overflow-hidden bg-black">
          {/* Background: parallax wrapper (cursor zoom layer unchanged inside) */}
          <motion.div style={{ y: bgY }} className="absolute inset-0">
            <div ref={homeLayer} className="absolute inset-0 will-change-transform" style={{ transform: `scale(${BASE_SCALE})` }}>
              <div className="bgz h-full w-full">
                <img src={background} alt="" decoding="async" fetchPriority="high" draggable={false} className="h-full w-full object-cover" />
              </div>
            </div>
          </motion.div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,10,8,.15)_45%,rgba(0,10,8,.75))]" />

          {/* Soft light beams (opacity-only animation) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="beam absolute -top-1/4 left-[12%] h-[150%] w-24 origin-top rotate-[18deg] bg-gradient-to-b from-[#ffe39a]/25 to-transparent blur-md" />
            <span className="beam absolute -top-1/4 left-[30%] h-[150%] w-14 origin-top rotate-[18deg] bg-gradient-to-b from-[#ffe39a]/15 to-transparent blur-md [animation-delay:-3s]" />
          </div>

          {/* Cursor spotlight */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-[5] -ml-[260px] -mt-[260px] h-[520px] w-[520px] rounded-full mix-blend-screen"
            style={{ x: sgx, y: sgy, opacity: sGlow, background: "radial-gradient(circle, rgba(242,198,109,.22), transparent 65%)" }}
          />

          {/* Rotating badge */}
          <motion.div
            aria-hidden="true"
            className="absolute right-5 top-24 z-10 hidden h-28 w-28 md:right-12 md:block md:h-36 md:w-36"
            initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 2.4, ease: EASE }}
          >
            <svg viewBox="0 0 120 120" className="spin h-full w-full">
              <defs><path id="lv-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
              <text fill="#f2c66d" fontSize="8" textLength="272" lengthAdjust="spacing" style={{ fontFamily: "Cinzel, serif" }}>
                <textPath href="#lv-circle" textLength="272" lengthAdjust="spacing">NOURISHMENT • EVERY GENERATION • </textPath>
              </text>
            </svg>
            <span className="absolute inset-0 grid place-items-center text-xl text-[#f2c66d]">✦</span>
          </motion.div>

          {/* Floating gold sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="rise absolute bottom-0 h-1 w-1 rounded-full bg-[#ffe39a] shadow-[0_0_8px_2px_#ffc94d]"
                style={{ left: `${(i * 53 + 7) % 100}%`, animationDuration: `${8 + (i % 5) * 2}s`, animationDelay: `${1.5 + (i % 6) * 0.8}s` }} />
            ))}
          </div>

          <motion.div style={{ y: textY, opacity: textFade }} className={`relative z-10 pb-[7vh] ${PAD}`}>
            {/* Logo: pop-in, then float + glow */}
            <div className="relative mb-6 inline-block">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[#ffc94d]/40 blur-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.25, 0.8, 0.25], scale: [0.9, 1.2, 0.9] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              />
              <motion.img
                src={logo} alt="" aria-hidden="true" draggable={false}
                className="relative h-14 w-auto md:h-20"
                initial={{ opacity: 0, scale: 0.4, rotate: -25 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, -8, 0] }}
                transition={{
                  opacity: { duration: 0.8 }, scale: { duration: 1, ease: EASE }, rotate: { duration: 1, ease: EASE },
                  y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 },
                }}
              />
            </div>

            {/* Title: letter by letter */}
            <motion.div
              className="relative overflow-hidden"
              style={{ x: shiftX, rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
            >
              <motion.h1
                variants={heroContainer} initial="hidden" animate="show"
                className="font-['Cinzel',serif] font-bold leading-[.86] tracking-[-0.03em]"
                style={{ perspective: 800 }}
              >
                <motion.span variants={lineVariant} className="block overflow-hidden pb-[0.08em] pt-[0.12em] text-[clamp(3rem,13vw,13rem)]">
                  <Letters text="LEMORA" className="bg-gradient-to-b from-[#fff3c4] via-[#e9b95a] to-[#a86f1f] bg-clip-text text-transparent" />
                </motion.span>
                <motion.span variants={lineVariant} className="outline block overflow-hidden pb-[0.08em] pt-[0.12em] text-[clamp(3rem,13vw,13rem)]">
                  <Letters text="VANAM" />
                </motion.span>
              </motion.h1>
              {/* Light streak sweeping across the title */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[12vw] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                initial={{ x: "-20vw" }} animate={{ x: "110vw" }}
                transition={{ duration: 1.6, ease: "easeInOut", delay: 3.2, repeat: 6, repeatDelay: 5 }}
              />
            </motion.div>

            {/* Gold line draw */}
            <motion.div
              className="mt-8 h-px w-full origin-left bg-[#f2c66d]/40"
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
              transition={{ duration: 1.6, delay: 1.4, ease: EASE }}
            />

            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <motion.p
                className="max-w-md font-['Cormorant_Garamond',serif] text-xl italic md:text-2xl"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 1.8, ease: EASE }}
              >
                Nourishment for Every Generation
              </motion.p>
              <motion.a
                href="#why" data-cursor="SCROLL"
                className={`gold-focus flex items-center gap-3 text-[#f2c66d] ${MONO}`}
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 2.1, ease: EASE }}
                whileHover={{ x: 6 }}
              >
                <i className="cue block h-11 w-px bg-[#f2c66d]" aria-hidden="true" /> Scroll to explore
              </motion.a>
            </div>
          </motion.div>
        </section>

        {/* Marquee */}
        <div aria-hidden="true" className="overflow-hidden border-y border-[#f2c66d]/25 bg-black py-5 whitespace-nowrap">
          <div className="mq flex w-max">{marquee}</div>
        </div>

        {/* ===== Screen 2: everything below sits on second.png (unchanged) ===== */}
        <div className="relative">
          <div aria-hidden="true" className="sticky top-0 -mb-[100vh] h-screen w-full overflow-hidden">
            <img src={second} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/40" />
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="rise absolute bottom-0 h-1 w-1 rounded-full bg-[#ffe39a] shadow-[0_0_8px_2px_#ffc94d]"
                style={{ left: `${(i * 37) % 100}%`, animationDuration: `${9 + (i % 6) * 2}s`, animationDelay: `${(i % 7) * 0.9}s` }} />
            ))}
          </div>

          {/* Statement: words light up as you scroll */}
          <section id="why" className={`relative py-[20vh] ${PAD}`}>
            <p data-rv="mask" className={`mb-8 text-[#f2c66d] ${MONO}`}>✦ About us</p>
            <p ref={textRef} className="max-w-[30em] font-['Cinzel',serif] text-[clamp(1.05rem,2.2vw,1.8rem)] font-bold leading-[1.4] tracking-[0.01em]">
              {String(statement).split(" ").map((w, i) => <span key={i} className="word">{w}{" "}</span>)}
            </p>
          </section>

          {/* Pinned stages: rising water + text that swaps as you scroll */}
          <section ref={stackRef} id="journey" className="relative h-[420vh]">
            <div className={`sticky top-0 flex h-screen flex-col justify-center ${PAD}`}>
              <p data-rv="mask" className={`text-[#f2c66d] ${MONO}`}>✦ Life stages</p>
              <div className="mt-6 grid items-center gap-6 md:mt-10 md:gap-10 md:grid-cols-[auto_1fr] md:gap-24">
                <div className="mx-auto flex flex-col items-center">
                  {/* water circle: level rises with each stage */}
                  <svg viewBox="0 0 200 200" className="h-[24vh] w-auto md:h-[42vh]" aria-hidden="true">
                    <defs>
                      <clipPath id="lv-bowl"><circle cx="100" cy="100" r="88" /></clipPath>
                      <linearGradient id="lv-water" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#f2c66d" />
                        <stop offset="1" stopColor="#8a5a17" />
                      </linearGradient>
                    </defs>
                    <circle cx="100" cy="100" r="88" fill="#000" fillOpacity="0.35" />
                    <g clipPath="url(#lv-bowl)">
                      <g className="water" style={{ transform: "translateY(144px)" }}>
                        <path className="wave back" d={WAVE} fill="#f2c66d" fillOpacity="0.35" />
                        <path className="wave" d={WAVE} fill="url(#lv-water)" />
                      </g>
                    </g>
                    <circle cx="100" cy="100" r="94" fill="none" stroke="#f2c66d" strokeOpacity="0.5" />
                  </svg>
                  {/* level under the circle */}
                  <span data-count className="outline mt-3 block font-['Cinzel',serif] text-4xl font-bold leading-none md:text-5xl">25%</span>
                </div>
                <div className="relative h-[180px] md:h-[250px]" style={{ perspective: 900 }}>
                  {STAGES.map(([k, h, p]) => (
                    <div key={k} className="stg">
                      <span className={`text-[#f2c66d] ${MONO}`}>{k.split(" / ")[1]}</span>
                      <h3 className="mt-4 font-['Cinzel',serif] text-[clamp(1.2rem,2.6vw,2.2rem)] font-bold leading-tight">{h}</h3>
                      <p className="mt-3 max-w-[40ch] font-['Cormorant_Garamond',serif] text-base italic leading-relaxed md:text-lg">{p}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className={`mt-4 md:mt-10 flex flex-wrap gap-x-8 gap-y-2 ${MONO}`} aria-hidden="true">
                {STAGES.map(([k]) => <span key={k} className="tab">{k.split(" / ")[1]}</span>)}
              </div>
            </div>
          </section>

          {/* Numbered list */}
          <section id="vision" className={`relative py-[16vh] ${PAD}`}>
            <h2 data-skew className="mb-10 origin-left font-['Cinzel',serif] text-[clamp(1.4rem,3vw,2.6rem)] font-bold leading-[.92] tracking-[-0.03em]">
              <span data-rv="up" className="block">{lang === "ta" ? (
                (() => {
                  const parts = String(translateText("Built for daily life", lang)).split(" ");
                  const last = parts.pop();
                  return <>{parts.join(" ")} <span className="outline">{last}</span></>;
                })()
              ) : (
                <>Built for <span className="outline">daily life</span></>
              )}</span>
            </h2>
            {LIST.map(([n, t], i) => (
              <div key={n} data-rv={i % 2 ? "right" : "left"} style={{ "--i": i }}><a href="#join" className={`group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 border-t border-[#f2c66d]/25 py-5 text-[clamp(.95rem,1.4vw,1.2rem)] transition-[padding,color] duration-300 hover:pl-5 hover:text-[#f2c66d] ${i === LIST.length - 1 ? "border-b" : ""}`}>
                <span className={`text-[#f2c66d] ${MONO}`}>{n}</span>
                <span className="font-['Cormorant_Garamond',serif] italic">{t}</span>
                <span aria-hidden="true" className={MONO}>→</span>
              </a></div>
            ))}
          </section>

          {/* CTA */}
          <section id="join" className={`relative pb-10 pt-[14vh] text-center ${PAD}`}>
            <div data-rv="zoom"><a href={NEXT_PAGE} data-magnet data-cursor="GO" className="gold-focus inline-block border-b-2 border-[#f2c66d] pb-2 font-['Cinzel',serif] text-[clamp(1.05rem,2.2vw,1.8rem)] font-bold leading-none transition-colors hover:text-[#f2c66d]">
              Begin Your Family Wellness ↗
            </a></div>
            <div className={`mt-[12vh] flex flex-wrap justify-between gap-3 opacity-70 ${MONO}`}>
              <span>© Lemora Vanam</span><span>Ancient • Mystery • Nature</span><a href="#top">Back to top ↑</a>
            </div>
          </section>
        </div>
      </main>
    </MotionConfig>
  );
}