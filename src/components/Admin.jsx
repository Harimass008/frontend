/* =====================================================================
   LEMORA VANAM · ADMIN CONSOLE  (single-file component · no bg image)
   ===================================================================== */
import React, { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Ban, Check, Clock, Hourglass, Search, ShieldCheck, Ticket, UserRound, X } from "lucide-react";

/* 2. CONFIG & MOCK DATA -------------------------------------------- */
const BACK_PAGE = "/dashboard";
const ACCOUNT_PAGE = "/account";
const STATUSES = ["Active", "Pending", "Expired", "Suspended"];
const HEADLINE = "Membership control center";

const INITIAL_MEMBERS = [
  { id: "LV-2026-0421", name: "Demo Member", email: "demo@lemoravanam.com", plan: "Premium", status: "Active", joined: "12 Feb 2026", referrals: 8 },
  { id: "LV-2026-0422", name: "Aarav Kumar", email: "aarav.k@example.com", plan: "Premium", status: "Active", joined: "18 Feb 2026", referrals: 4 },
  { id: "LV-2026-0423", name: "Meera Lakshmi", email: "meera.l@example.com", plan: "Premium", status: "Pending", joined: "02 Mar 2026", referrals: 0 },
  { id: "LV-2026-0424", name: "Karthik Raja", email: "karthik.r@example.com", plan: "Annual", status: "Active", joined: "11 Mar 2026", referrals: 6 },
  { id: "LV-2026-0425", name: "Priya Selvam", email: "priya.s@example.com", plan: "Premium", status: "Expired", joined: "22 Jan 2026", referrals: 2 },
  { id: "LV-2026-0426", name: "Naveen Prasath", email: "naveen.p@example.com", plan: "Premium", status: "Pending", joined: "05 Apr 2026", referrals: 1 },
];

const INITIAL_REQUESTS = [
  { id: "REQ-1042", name: "Aarav Kumar", email: "aarav.k@example.com", type: "Purchase code", date: "08 Dec 2026" },
  { id: "REQ-1043", name: "Meera Lakshmi", email: "meera.l@example.com", type: "Access code", date: "07 Dec 2026" },
  { id: "REQ-1044", name: "Naveen Prasath", email: "naveen.p@example.com", type: "Purchase code", date: "06 Dec 2026" },
];

/* 3. PALETTE & STATUS TONES ---------------------------------------- */
const PALETTE = {
  canopy: "#051a16",
  jasmine: "#f4efe3",
  marigold: "#f5b83d",
  fern: "#5bc79b",
  hibiscus: "#ec6f86",
  ash: "#8c9a94",
};

const STATUS_TONE = {
  Active: { color: PALETTE.fern, text: "text-emerald-200", icon: Check },
  Pending: { color: PALETTE.marigold, text: "text-amber-200", icon: Clock },
  Expired: { color: PALETTE.ash, text: "text-stone-400", icon: Hourglass },
  Suspended: { color: PALETTE.hibiscus, text: "text-rose-200", icon: Ban },
};

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b83d]";

/* 4. STYLES -------------------------------------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Figtree:wght@400;500;600&display=swap');

.av-root{--canopy:${PALETTE.canopy};--jasmine:${PALETTE.jasmine};--gold:${PALETTE.marigold};font-family:'Figtree',system-ui,sans-serif}
.av-serif{font-family:'Fraunces',Georgia,'Times New Roman',serif;font-variation-settings:"SOFT" 100}
.av-rail{scrollbar-width:none}.av-rail::-webkit-scrollbar{display:none}
.av-gold{background:linear-gradient(100deg,#f5b83d 0%,#ffe29a 45%,#f5b83d 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.av-word{display:inline-block;transform:translateY(105%);animation:av-word .9s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes av-word{to{transform:none}}
.av-dial{opacity:0;animation:av-dial 1.3s cubic-bezier(.2,.8,.2,1) .35s forwards}
@keyframes av-dial{from{opacity:0;transform:rotate(-50deg) scale(.86)}to{opacity:1;transform:none}}
.av-fade{opacity:0;animation:av-fade .8s ease forwards}
@keyframes av-fade{to{opacity:1}}
@keyframes av-spin{to{transform:rotate(360deg)}}
.av-spin{transform-box:fill-box;transform-origin:center;animation:av-spin 70s linear infinite}
.av-reveal{opacity:0;transform:translateY(14px);transition:opacity .6s cubic-bezier(.2,.7,.2,1),transform .6s cubic-bezier(.2,.7,.2,1)}
.av-reveal.av-in{opacity:1;transform:none}
.av-row{position:relative;isolation:isolate}
.av-row::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--gold);transform:scaleX(0);transform-origin:left;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.av-row:hover::after,.av-row:focus-within::after{transform:scaleX(1)}
.av-name{transition:transform .45s cubic-bezier(.2,.7,.2,1),color .3s}
.av-row:hover .av-name,.av-row:focus-within .av-name{transform:translateX(6px);color:var(--gold)}
.av-avatar{transition:transform .45s cubic-bezier(.2,.7,.2,1),box-shadow .45s}
.av-row:hover .av-avatar,.av-row:focus-within .av-avatar{transform:scale(1.08);box-shadow:0 0 0 5px rgba(245,184,61,.15)}
.av-flash-go::before,.av-flash-stop::before{content:"";position:absolute;inset:0 -14px;z-index:-1;border-radius:12px;pointer-events:none;animation:av-flash 1s ease-out forwards}
.av-flash-go::before{background:linear-gradient(90deg,rgba(91,199,155,.28),transparent 75%)}
.av-flash-stop::before{background:linear-gradient(90deg,rgba(236,111,134,.26),transparent 75%)}
@keyframes av-flash{from{opacity:1;transform:scaleX(.15);transform-origin:left}to{opacity:0;transform:scaleX(1);transform-origin:left}}
.av-pill .av-lbl{max-width:5.5rem;opacity:1;transition:max-width .45s cubic-bezier(.2,.7,.2,1),opacity .3s,margin .45s}
@container (min-width:40rem){
  .av-pill .av-lbl{max-width:0;opacity:0;margin-left:-.25rem}
  .av-pill:hover .av-lbl,.av-pill:focus-visible .av-lbl{max-width:5.5rem;opacity:1;margin-left:0}
}
.av-pill:active{transform:scale(.94)}
.av-ledger,.av-stats{container-type:inline-size}
.av-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:.75rem}
.av-head{display:none}
.av-cell{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-width:0}
.av-val{text-align:right;min-width:0}
.av-bar{margin-left:auto}
.av-act{display:flex}
@container (min-width:40rem){
  .av-cols{grid-template-columns:minmax(0,1.9fr) minmax(5.5rem,.8fr) minmax(6.5rem,.9fr) minmax(6rem,.8fr) 7.5rem;gap:1.25rem;align-items:center}
  .av-head{display:grid}
  .av-cell{display:block}
  .av-val{text-align:left}
  .av-bar{margin-left:0}
  .av-mlab{display:none}
  .av-act{justify-content:flex-end}
}
.av-stats{position:relative}
.av-stats::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(20rem 12rem at var(--mx,50%) var(--my,50%),rgba(245,184,61,.14),transparent 70%)}
.av-stats:hover::before{opacity:1}
.av-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.av-stat{display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;min-height:9rem;padding:1.1rem 1rem 1.1rem 1.25rem;border-left:1px solid rgba(244,239,227,.1)}
.av-stat:nth-child(n+3){border-top:1px solid rgba(244,239,227,.1)}
@container (min-width:44rem){
  .av-stat-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
  .av-stat:nth-child(n+3){border-top:0}
}
.av-meter{transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.av-ticket{--stub:11rem}
@media (min-width:640px){
  .av-ticket{
    -webkit-mask:radial-gradient(circle 14px at calc(100% - var(--stub)) 0,#0000 97%,#000),radial-gradient(circle 14px at calc(100% - var(--stub)) 100%,#0000 97%,#000);
    -webkit-mask-composite:source-in;
    mask:radial-gradient(circle 14px at calc(100% - var(--stub)) 0,#0000 97%,#000),radial-gradient(circle 14px at calc(100% - var(--stub)) 100%,#0000 97%,#000);
    mask-composite:intersect;
  }
}
.av-swap{animation:av-swap .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes av-swap{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
.av-out{animation:av-out .32s ease forwards}
@keyframes av-out{to{opacity:0;transform:translateX(-30px)}}
.av-arc{transition:stroke-dasharray .8s cubic-bezier(.2,.7,.2,1),stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1),stroke-width .3s,opacity .3s;pointer-events:stroke;cursor:pointer}
.av-arc:hover{stroke-width:9}
.av-toast{animation:av-toast .45s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes av-toast{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
.av-pulse{animation:av-pulse 2s ease-in-out infinite}
@keyframes av-pulse{0%,100%{box-shadow:0 0 0 0 rgba(245,184,61,.55)}50%{box-shadow:0 0 0 6px rgba(245,184,61,0)}}
.av-blob{position:absolute;border-radius:9999px;background:radial-gradient(closest-side,var(--c),transparent);will-change:transform;animation:av-drift 28s ease-in-out infinite alternate}
@keyframes av-drift{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(7vw,-6vh,0) scale(1.18)}}
.av-beam{position:absolute;top:-25%;left:var(--x);width:var(--w);height:170%;transform-origin:50% 0;background:linear-gradient(to bottom,rgba(255,226,154,.20),rgba(255,226,154,0) 72%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 50%,transparent);mask-image:linear-gradient(90deg,transparent,#000 50%,transparent);will-change:transform,opacity;animation:av-sway var(--t) ease-in-out infinite alternate}
@keyframes av-sway{from{opacity:.35;transform:rotate(calc(var(--r) - 4deg))}to{opacity:1;transform:rotate(calc(var(--r) + 4deg))}}
.av-glow{transition:opacity .8s ease;will-change:transform}
.av-stage{position:absolute;inset:0;perspective:900px;perspective-origin:50% 38%}
.av-world{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.av-petal{position:absolute;top:0;left:0;transform-style:preserve-3d;will-change:transform;animation:av-fall var(--t) linear var(--d) infinite}
@keyframes av-fall{from{transform:translate3d(var(--x),-14vh,var(--z))}to{transform:translate3d(calc(var(--x) + var(--sw)),114vh,var(--z))}}
.av-petal i{position:relative;display:block;width:var(--s);height:calc(var(--s) * 1.5);border-radius:100% 0 100% 0;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:inset 0 0 7px rgba(255,255,255,.28);opacity:var(--o);animation:av-flip var(--f) linear infinite}
.av-petal i::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(to top right,transparent calc(50% - .6px),rgba(255,255,255,.32) 50%,transparent calc(50% + .6px))}
@keyframes av-flip{from{transform:rotate3d(var(--ax),var(--ay),.3,0deg)}to{transform:rotate3d(var(--ax),var(--ay),.3,360deg)}}
.av-fronds{position:absolute;right:-2vw;bottom:-3vh;width:clamp(20rem,42vw,36rem);height:auto;overflow:visible;opacity:.62;transform:translateZ(-120px)}
.av-fronds ellipse{fill:rgba(46,158,114,.5);stroke:rgba(143,227,184,.28);stroke-width:.6}
.av-frond{transform-box:fill-box;transform-origin:50% 100%;will-change:transform;animation:av-frond var(--t) ease-in-out var(--d) infinite alternate}
@keyframes av-frond{from{transform:rotate(-3.5deg)}to{transform:rotate(4deg)}}
@media (max-width:640px){.av-petal:nth-child(n+8){display:none}}
.av-dapple{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);border-radius:9999px;mix-blend-mode:screen;background:radial-gradient(closest-side,rgba(255,236,170,.30),rgba(255,226,154,.08) 60%,transparent);will-change:transform,opacity;animation:av-dapple var(--t) ease-in-out var(--d) infinite alternate}
@keyframes av-dapple{from{opacity:.12;transform:translate3d(0,0,0) scale(.85)}to{opacity:.8;transform:translate3d(3vw,2vh,0) scale(1.15)}}
.av-mist{position:absolute;left:0;bottom:var(--b);width:200%;height:var(--h);background-image:radial-gradient(ellipse 40% 50% at 25% 60%,rgba(244,239,227,.12),transparent 70%),radial-gradient(ellipse 30% 45% at 75% 45%,rgba(91,199,155,.12),transparent 70%);background-size:50% 100%;background-repeat:repeat-x;will-change:transform;animation:av-mist var(--t) linear infinite}
@keyframes av-mist{to{transform:translate3d(-50%,0,0)}}
.av-pollen{position:absolute;bottom:-6vh;left:var(--x);width:var(--s);height:var(--s);border-radius:9999px;background:radial-gradient(circle,rgba(255,236,170,.95),rgba(245,184,61,.35) 55%,transparent 72%);will-change:transform,opacity;animation:av-pollen var(--t) linear var(--d) infinite}
@keyframes av-pollen{0%{transform:translate3d(0,0,0);opacity:0}10%{opacity:.9}30%{transform:translate3d(calc(var(--dx) * .6),-35vh,0)}55%{transform:translate3d(calc(var(--dx) * -.4),-65vh,0)}80%{transform:translate3d(calc(var(--dx) * .9),-95vh,0);opacity:.8}100%{transform:translate3d(calc(var(--dx) * .2),-118vh,0);opacity:0}}
@media (max-width:640px){.av-pollen-wrap .av-pollen:nth-child(2n){display:none}}
.av-fly{position:absolute;left:0;top:0;width:var(--s);margin-top:var(--oy);opacity:0;will-change:transform,opacity;animation:av-flypath var(--t) ease-in-out var(--d) infinite}
@keyframes av-flypath{
  0%{opacity:0;transform:translate3d(-10vw,72vh,0) rotate(18deg)}
  5%{opacity:1}
  18%{transform:translate3d(18vw,55vh,0) rotate(-12deg)}
  36%{transform:translate3d(38vw,66vh,0) rotate(20deg)}
  54%{transform:translate3d(60vw,38vh,0) rotate(-22deg)}
  74%{transform:translate3d(82vw,46vh,0) rotate(14deg)}
  95%{opacity:1}
  100%{opacity:0;transform:translate3d(112vw,22vh,0) rotate(-10deg)}
}
.av-wing{transform-box:fill-box;transform-origin:50% 50%;animation:av-flap .32s ease-in-out infinite alternate}
@keyframes av-flap{from{transform:scaleY(1)}to{transform:scaleY(.2)}}
.av-blade{position:absolute;bottom:0;left:var(--x);width:var(--w);height:var(--h);background:linear-gradient(to top,#0a3a2c,#1f7a58 65%,#5bc79b);clip-path:polygon(50% 0,100% 100%,0 100%);transform-origin:50% 100%;opacity:var(--o);will-change:transform;animation:av-grass var(--t) ease-in-out var(--d) infinite alternate}
@keyframes av-grass{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
@media (max-width:640px){.av-blade:nth-child(2n){display:none}}
.av-breathe{animation:av-breathe 9s ease-in-out infinite alternate}
@keyframes av-breathe{from{opacity:.45}to{opacity:.78}}
@media (prefers-reduced-motion:reduce){
  .av-mist,.av-breathe,.av-dapple,.av-frond,.av-blade,.av-blob,.av-beam,.av-word,.av-dial,.av-fade,.av-swap,.av-out,.av-toast,.av-pulse,.av-spin,.av-flash-go::before,.av-flash-stop::before{animation:none}
  .av-pollen,.av-fly,.av-petal,.av-glow{display:none}
  .av-word,.av-dial,.av-fade{opacity:1;transform:none}
  .av-reveal{opacity:1;transform:none;transition:none}
  .av-arc,.av-row::after,.av-name,.av-avatar,.av-pill .av-lbl,.av-meter,.av-stats::before{transition:none}
}
`;

/* 5. UTILITIES & HOOKS --------------------------------------------- */
const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let sharedObserver;
const observed = new WeakMap();

function observeOnce(el, onSeen) {
  if (typeof IntersectionObserver === "undefined") {
    onSeen();
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const cb = observed.get(e.target);
          observed.delete(e.target);
          sharedObserver.unobserve(e.target);
          cb?.();
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
  }
  observed.set(el, onSeen);
  sharedObserver.observe(el);
  return () => {
    observed.delete(el);
    sharedObserver.unobserve(el);
  };
}

function useCountUp(target) {
  const [value, setValue] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = target;
      setValue(target);
      return undefined;
    }
    const start = performance.now();
    const origin = currentRef.current;
    let raf = 0;
    const step = (now) => {
      const p = Math.min((now - start) / 800, 1);
      const next = Math.round(origin + (target - origin) * (1 - Math.pow(1 - p, 3)));
      currentRef.current = next;
      setValue(next);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return value;
}

function useScrollFx({ progress, bg, scrim, ticks }) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const calm = prefersReducedMotion();
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      if (scrim.current) scrim.current.style.opacity = String(0.08 + Math.min(y / 700, 1) * 0.5);
      if (!calm && bg.current) bg.current.style.transform = `translate3d(0,${-Math.min(y * 0.06, 60)}px,0)`;
      if (!calm && ticks.current) ticks.current.style.transform = `rotate(${y * 0.06}deg)`;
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
  }, [progress, bg, scrim, ticks]);
}

function usePointerGlow(glow) {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia?.("(hover: hover)").matches) return undefined;
    let raf = 0, x = 0, y = 0;
    const apply = () => {
      raf = 0;
      if (!glow.current) return;
      glow.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      glow.current.style.opacity = "1";
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [glow]);
}

const BEAMS = [
  { x: "52%", w: "9rem", r: 16, t: 15 },
  { x: "68%", w: "14rem", r: 22, t: 19 },
  { x: "84%", w: "7rem", r: 12, t: 23 },
];
const MISTS = [
  { b: "-6%", h: "38%", t: 90 },
  { b: "6%", h: "26%", t: 140 },
];
const DAPPLES = [
  { x: "8%", y: "6%", s: "22rem", t: 17, d: 0 },
  { x: "34%", y: "-4%", s: "16rem", t: 21, d: -6 },
  { x: "58%", y: "10%", s: "24rem", t: 25, d: -3 },
  { x: "78%", y: "2%", s: "18rem", t: 19, d: -9 },
  { x: "22%", y: "40%", s: "14rem", t: 23, d: -12 },
  { x: "66%", y: "48%", s: "20rem", t: 27, d: -4 },
  { x: "88%", y: "62%", s: "15rem", t: 20, d: -8 },
];
const POLLEN = Array.from({ length: 16 }, (_, i) => ({
  x: `${(i * 41 + 11) % 98}vw`,
  s: `${4 + (i % 4) * 2}px`,
  t: `${24 + (i % 6) * 4}s`,
  d: `${-((i * 7) % 24)}s`,
  dx: `${((i % 5) - 2) * 5}vw`,
}));
const BUTTERFLIES = [
  { s: "34px", oy: "0vh", t: 46, d: -8, c1: "#f5b83d" },
  { s: "26px", oy: "-14vh", t: 62, d: -30, c1: "#ec6f86" },
];
const BLADES = Array.from({ length: 56 }, (_, i) => ({
  x: `${(i / 56) * 100}vw`,
  w: `${9 + ((i * 7) % 8)}px`,
  h: `${2 + ((i * 37) % 7) * 0.9}rem`,
  t: `${3.6 + (i % 5) * 0.8}s`,
  d: `${-((i % 7) * 0.7)}s`,
  o: 0.35 + ((i * 13) % 5) * 0.08,
}));
const FERNS = [
  { x: 60, r: -24, s: 0.95, t: 8, d: 0 },
  { x: 140, r: -9, s: 1.25, t: 10, d: -3 },
  { x: 225, r: 7, s: 1.1, t: 9, d: -5 },
  { x: 305, r: 22, s: 0.9, t: 11, d: -2 },
];
const FERN_LEAVES = Array.from({ length: 9 }, (_, i) => {
  const t = (i + 1) / 10;
  const x = 50 + 12 * (1 - t) * t;
  const y = (1 - t) ** 2 * 200 + 2 * (1 - t) * t * 110 + t * t * 10;
  const len = 32 - t * 20;
  return [-50, -130].map((a) => {
    const rad = (a * Math.PI) / 180;
    return {
      cx: x + (Math.cos(rad) * len) / 2,
      cy: y + (Math.sin(rad) * len) / 2,
      rx: len / 2,
      ry: len * 0.2,
      a,
    };
  });
}).flat();
const PETAL_TONES = [
  ["#2e9e72", "#8fe3b8"],
  ["#1f7a58", "#5bc79b"],
  ["#6bb04a", "#c5e88a"],
  ["#f5b83d", "#ffe29a"],
  ["#ec6f86", "#ffb3c1"],
  ["#2e9e72", "#c5e88a"],
];
const PETALS = Array.from({ length: 12 }, (_, i) => {
  const z = ((i % 5) - 2) * 170;
  const [c1, c2] = PETAL_TONES[i % PETAL_TONES.length];
  const t = 26 - z / 40;
  return {
    x: `${(i * 53 + 7) % 100}vw`,
    z: `${z}px`,
    s: `${10 + (i % 4) * 4 + (z > 0 ? 6 : 0)}px`,
    o: z < 0 ? 0.65 : 0.9,
    t: `${t}s`,
    d: `${-((i * 7) % Math.round(t))}s`,
    sw: `${((i % 7) - 3) * 6}vw`,
    f: `${5 + (i % 5) * 2}s`,
    ax: ((i % 3) + 1) / 2,
    ay: ((i % 4) + 1) / 3,
    c1,
    c2,
  };
});

function usePointerTilt(world) {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia?.("(hover: hover)").matches) return undefined;
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (world.current) world.current.style.transform = `rotateX(${cy.toFixed(3)}deg) rotateY(${cx.toFixed(3)}deg)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 8;
      ty = -(e.clientY / window.innerHeight - 0.5) * 6;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [world]);
}

function useFireflyField(canvasRef) {
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || prefersReducedMotion()) return undefined;
    const ctx = el.getContext("2d");
    if (!ctx) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const COUNT = (navigator.hardwareConcurrency || 4) <= 4 ? 22 : 40;
    const REACH = 150;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const ptr = { x: -9999, y: -9999 };
    const sparks = [];
    const rings = [];
    let w = 0, h = 0, raf = 0, last = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flies = Array.from({ length: COUNT }, () => ({
      x: rnd(0, w), y: rnd(0, h), vx: 0, vy: 0, r: rnd(1.2, 2.8), p: rnd(0, 6.28), s: rnd(0.4, 1),
    }));

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const damp = Math.pow(0.96, dt * 60);
      ctx.clearRect(0, 0, w, h);

      for (const f of flies) {
        f.p += dt * f.s;
        f.vx += Math.sin(f.p) * 30 * dt;
        f.vy -= 40 * f.s * dt;
        const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH) {
          const d = Math.sqrt(d2) || 1;
          const k = (1 - d / REACH) * 1400 * dt;
          f.vx += (dx / d) * k;
          f.vy += (dy / d) * k;
        }
        f.vx *= damp; f.vy *= damp;
        f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.y < -10) { f.y = h + 10; f.x = rnd(0, w); }
        if (f.x < -10) f.x = w + 10;
        if (f.x > w + 10) f.x = -10;

        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f.p * 2.3));
        ctx.fillStyle = "#f5b83d"; ctx.globalAlpha = 0.14 * tw;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 5, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "#ffe29a"; ctx.globalAlpha = 0.9 * tw;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }

      ctx.fillStyle = "#ffe29a";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt * 1.4;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.vx *= damp; s.vy *= damp;
        s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = s.life;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, 6.2832); ctx.fill();
      }

      ctx.strokeStyle = "#f5b83d"; ctx.lineWidth = 1.5;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += dt * 1.6;
        if (r.t >= 1) { rings.splice(i, 1); continue; }
        ctx.globalAlpha = (1 - r.t) * 0.6;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.t * 90, 0, 6.2832); ctx.stroke();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());
    const onMove = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; };
    const onLeave = () => { ptr.x = -9999; ptr.y = -9999; };
    const onDown = (e) => {
      if (!e.isPrimary) return;
      rings.push({ x: e.clientX, y: e.clientY, t: 0 });
      for (let i = 0; i < 12 && sparks.length < 120; i++) {
        const a = rnd(0, 6.2832), v = rnd(80, 220);
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
      }
    };

    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [canvasRef]);
}

const initials = (name) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

/* 6. PIECES --------------------------------------------------------- */
const Backdrop = memo(function Backdrop({ bgRef, scrimRef, glowRef, worldRef, fliesRef }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#051a16]">
      <div
        ref={bgRef}
        className="absolute -inset-[6%] will-change-transform"
        style={{
          background:
            "radial-gradient(120% 90% at 75% 15%, #0f3d31 0%, #07241e 48%, #051a16 100%)",
        }}
      />
      <div className="av-breathe absolute inset-0 bg-[#0c4a3a] opacity-60 mix-blend-soft-light" />
      {DAPPLES.map((d, i) => (
        <div key={i} className="av-dapple" style={{ "--x": d.x, "--y": d.y, "--s": d.s, "--t": `${d.t}s`, "--d": `${d.d}s` }} />
      ))}
      <div
        className="absolute inset-0 mix-blend-soft-light"
        style={{ background: "radial-gradient(90% 70% at 100% 100%, rgba(245,184,61,.5), transparent 60%)" }}
      />
      <div className="av-blob -left-[8%] top-[12%] h-[34rem] w-[34rem]" style={{ "--c": "rgba(15,107,82,.55)", animationDuration: "31s" }} />
      <div className="av-blob -bottom-[12%] right-[-6%] h-[30rem] w-[30rem]" style={{ "--c": "rgba(245,184,61,.28)", animationDuration: "37s", animationDirection: "alternate-reverse" }} />
      {BEAMS.map((b) => (
        <div key={b.x} className="av-beam" style={{ "--x": b.x, "--w": b.w, "--r": `${b.r}deg`, "--t": `${b.t}s` }} />
      ))}
      {MISTS.map((m) => (
        <div key={m.b} className="av-mist" style={{ "--b": m.b, "--h": m.h, "--t": `${m.t}s` }} />
      ))}
      <div className="av-pollen-wrap absolute inset-0">
        {POLLEN.map((b, i) => (
          <span key={i} className="av-pollen" style={{ "--x": b.x, "--s": b.s, "--t": b.t, "--d": b.d, "--dx": b.dx }} />
        ))}
      </div>
      {BUTTERFLIES.map((b, i) => (
        <span key={i} className="av-fly" style={{ "--s": b.s, "--oy": b.oy, "--t": `${b.t}s`, "--d": `${b.d}s` }}>
          <svg viewBox="0 0 30 30" className="block w-full">
            <g className="av-wing">
              <ellipse cx="13" cy="9" rx="6.5" ry="5.2" fill={b.c1} transform="rotate(-18 13 9)" />
              <ellipse cx="13" cy="21" rx="6.5" ry="5.2" fill={b.c1} transform="rotate(18 13 21)" />
            </g>
            <ellipse cx="15" cy="15" rx="8" ry="1.3" fill="#2a1a05" />
            <path d="M22 14.5 Q26 11 28 12 M22 15.5 Q26 19 28 18" stroke="#2a1a05" fill="none" strokeWidth=".6" />
          </svg>
        </span>
      ))}
      <canvas ref={fliesRef} className="absolute inset-0 h-full w-full" />
      <div className="av-stage">
        <div ref={worldRef} className="av-world">
          <svg viewBox="0 0 380 220" className="av-fronds">
            {FERNS.map((f, i) => (
              <g key={i} transform={`translate(${f.x} 220) rotate(${f.r}) scale(${f.s}) translate(-50 -200)`}>
                <g className="av-frond" style={{ "--t": `${f.t}s`, "--d": `${f.d}s` }}>
                  <path d="M50 200 Q56 110 50 10" fill="none" stroke="rgba(143,227,184,.42)" strokeWidth="1.6" />
                  {FERN_LEAVES.map((l, j) => (
                    <ellipse key={j} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} transform={`rotate(${l.a} ${l.cx} ${l.cy})`} />
                  ))}
                </g>
              </g>
            ))}
          </svg>
          {PETALS.map((p, i) => (
            <span
              key={i}
              className="av-petal"
              style={{
                "--x": p.x, "--z": p.z, "--s": p.s, "--o": p.o, "--t": p.t, "--d": p.d,
                "--sw": p.sw, "--f": p.f, "--ax": p.ax, "--ay": p.ay, "--c1": p.c1, "--c2": p.c2,
              }}
            >
              <i />
            </span>
          ))}
        </div>
      </div>
      {BLADES.map((b, i) => (
        <span key={i} className="av-blade" style={{ "--x": b.x, "--w": b.w, "--h": b.h, "--t": b.t, "--d": b.d, "--o": b.o }} />
      ))}
      <div
        ref={glowRef}
        className="av-glow -ml-[22rem] -mt-[22rem] h-[44rem] w-[44rem] rounded-full opacity-0"
        style={{ background: "radial-gradient(circle, rgba(245,184,61,.11), transparent 65%)" }}
      />
      <div ref={scrimRef} className="absolute inset-0 bg-[#051a16]" style={{ opacity: 0.08 }} />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(5,26,22,.90) 0%, rgba(5,26,22,.74) 38%, rgba(5,26,22,.36) 100%)",
        }}
      />
    </div>
  );
});

const StatusDial = memo(function StatusDial({ counts, total, activeFilter, onSelect, ticksRef }) {
  const r = 74;
  const circ = 2 * Math.PI * r;
  const segments = useMemo(() => {
    let offset = 0;
    return STATUSES.map((status) => {
      const count = counts[status] || 0;
      const len = total > 0 ? (count / total) * circ : 0;
      const seg = { status, count, len, offset };
      offset += len;
      return seg;
    });
  }, [counts, total, circ]);

  return (
    <div className="av-dial relative mx-auto flex h-56 w-56 items-center justify-center">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90 overflow-visible">
        <g ref={ticksRef} style={{ transformOrigin: "100px 100px" }}>
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="rgba(244,239,227,.14)"
            strokeWidth="1"
            strokeDasharray="2 7"
            className="av-spin"
          />
        </g>
        <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(244,239,227,.1)" strokeWidth="7" />
        {segments.map(({ status, count, len, offset }) => {
          const dimmed = activeFilter !== "All" && activeFilter !== status;
          return (
            <circle
              key={status}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={STATUS_TONE[status].color}
              strokeWidth={activeFilter === status ? 9.5 : 7}
              strokeDasharray={`${Math.max(len - 3, 0)} ${circ}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
              opacity={dimmed ? 0.25 : count === 0 ? 0.12 : 0.95}
              className="av-arc"
              onClick={() => onSelect(activeFilter === status ? "All" : status)}
            >
              <title>{`${status}: ${count}`}</title>
            </circle>
          );
        })}
      </svg>
      <button
        type="button"
        onClick={() => onSelect("All")}
        className={`absolute inset-8 flex flex-col items-center justify-center rounded-full text-center transition hover:bg-[#f4efe3]/5 ${FOCUS}`}
      >
        <span className="text-[10px] uppercase tracking-[0.22em] text-[#f4efe3]/55">
          {activeFilter === "All" ? "Total" : activeFilter}
        </span>
        <span className="av-serif mt-0.5 text-4xl font-semibold tabular-nums text-[#f4efe3]">
          {activeFilter === "All" ? total : counts[activeFilter] || 0}
        </span>
        <span className="mt-1 text-[11px] text-[#f5b83d]">
          {activeFilter === "All" ? "all members" : "reset filter"}
        </span>
      </button>
    </div>
  );
});

const Rail = memo(function Rail({ counts, total, activeFilter, onSelect, pendingRequests, onBack, onAccount, ticksRef }) {
  return (
    <aside className="av-rail flex flex-col justify-between gap-8 border-b border-[#f4efe3]/12 px-6 py-8 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-8">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#f4efe3]/75 transition hover:text-[#f5b83d] ${FOCUS}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={onAccount}
            className={`inline-flex items-center gap-1.5 text-xs text-[#f4efe3]/70 transition hover:text-[#f4efe3] ${FOCUS}`}
          >
            <UserRound className="h-3.5 w-3.5" />
            Account
          </button>
        </div>

        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#f5b83d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Lemora Vanam
          </p>
          <h2 className="av-serif text-xl text-[#f4efe3]">Garden Gate</h2>
        </div>

        <StatusDial counts={counts} total={total} activeFilter={activeFilter} onSelect={onSelect} ticksRef={ticksRef} />

        <ul className="space-y-1.5">
          {STATUSES.map((status) => {
            const { color, text, icon: Icon } = STATUS_TONE[status];
            const selected = activeFilter === status;
            return (
              <li key={status}>
                <button
                  type="button"
                  onClick={() => onSelect(selected ? "All" : status)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                    selected ? "bg-[#f4efe3]/12 text-[#f4efe3]" : "text-[#f4efe3]/75 hover:bg-[#f4efe3]/6"
                  } ${FOCUS}`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                    <Icon className={`h-3.5 w-3.5 ${text}`} />
                    <span>{status}</span>
                  </span>
                  <span className="tabular-nums text-xs text-[#f4efe3]/70">{counts[status] || 0}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-[#f4efe3]/12 pt-5 text-xs text-[#f4efe3]/65">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <span className="av-pulse h-2 w-2 rounded-full bg-[#f5b83d]" />
            Queue open
          </span>
          <span className="tabular-nums text-[#f5b83d]">{pendingRequests} pending</span>
        </div>
      </div>
    </aside>
  );
});

const MemberRow = memo(function MemberRow({ member, flash, onToggleSuspend, onActivate }) {
  const rowRef = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!rowRef.current) return undefined;
    return observeOnce(rowRef.current, () => setShown(true));
  }, []);

  const tone = STATUS_TONE[member.status] || STATUS_TONE.Pending;
  const Icon = tone.icon;
  const flashClass = flash === "go" ? "av-flash-go" : flash === "stop" ? "av-flash-stop" : "";

  return (
    <article
      ref={rowRef}
      className={`av-reveal av-row border-b border-[#f4efe3]/10 py-4 ${shown ? "av-in" : ""} ${flashClass}`}
    >
      <div className="av-cols">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="av-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f4efe3]/20 bg-[#f4efe3]/8 text-xs font-semibold text-[#f5b83d]">
            {initials(member.name)}
          </div>
          <div className="min-w-0">
            <p className="av-name truncate text-sm font-medium text-[#f4efe3]">{member.name}</p>
            <p className="truncate text-xs text-[#f4efe3]/55">
              {member.id} · {member.email}
            </p>
          </div>
        </div>

        <div className="av-cell text-xs">
          <span className="av-mlab text-[#f4efe3]/50">Plan</span>
          <span className="av-val text-[#f4efe3]/85">{member.plan}</span>
        </div>

        <div className="av-cell text-xs">
          <span className="av-mlab text-[#f4efe3]/50">Status</span>
          <span className={`av-val inline-flex items-center gap-1.5 font-medium ${tone.text}`}>
            <Icon className="h-3.5 w-3.5" />
            {member.status}
          </span>
        </div>

        <div className="av-cell text-xs">
          <span className="av-mlab text-[#f4efe3]/50">Referrals</span>
          <span className="av-val tabular-nums text-[#f4efe3]/80">{member.referrals}</span>
        </div>

        <div className="av-act items-center gap-2">
          {member.status !== "Active" && (
            <button
              type="button"
              onClick={() => onActivate(member.id)}
              className={`av-pill inline-flex h-8 items-center gap-1.5 rounded-full border border-[#5bc79b]/40 bg-[#5bc79b]/12 px-2.5 text-xs text-emerald-200 transition hover:bg-[#5bc79b]/25 ${FOCUS}`}
              title={`Activate ${member.name}`}
            >
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span className="av-lbl overflow-hidden whitespace-nowrap">Activate</span>
            </button>
          )}
          {member.status !== "Suspended" && (
            <button
              type="button"
              onClick={() => onToggleSuspend(member.id)}
              className={`av-pill inline-flex h-8 items-center gap-1.5 rounded-full border border-[#ec6f86]/40 bg-[#ec6f86]/12 px-2.5 text-xs text-rose-200 transition hover:bg-[#ec6f86]/25 ${FOCUS}`}
              title={`Suspend ${member.name}`}
            >
              <Ban className="h-3.5 w-3.5 shrink-0" />
              <span className="av-lbl overflow-hidden whitespace-nowrap">Suspend</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
});

const RequestQueue = memo(function RequestQueue({ requests, exitingId, onApprove, onReject }) {
  const current = requests[0];

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#f4efe3]/12 bg-[#f4efe3]/[0.03] px-6 py-8 text-sm text-[#f4efe3]/65">
        All access requests have been cleared.
      </div>
    );
  }

  return (
    <div
      key={current.id}
      className={`av-ticket av-swap flex flex-col justify-between gap-5 rounded-2xl border border-[#f4efe3]/15 bg-[#092922]/85 sm:flex-row sm:items-stretch ${
        exitingId === current.id ? "av-out" : ""
      }`}
    >
      <div className="flex-1 space-y-2 px-6 py-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#f5b83d]">
          <Ticket className="h-3.5 w-3.5" />
          <span className="uppercase tracking-[0.18em]">{current.id}</span>
          <span className="text-[#f4efe3]/35">·</span>
          <span className="text-[#f4efe3]/70">{current.type}</span>
          <span className="text-[#f4efe3]/35">·</span>
          <span className="text-[#f4efe3]/55">{current.date}</span>
        </div>
        <h3 className="av-serif text-xl text-[#f4efe3]">{current.name}</h3>
        <p className="text-xs text-[#f4efe3]/65">{current.email}</p>
        <p className="pt-1 text-[11px] text-[#f4efe3]/45">
          {requests.length} {requests.length === 1 ? "ticket" : "tickets"} remaining in queue
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-dashed border-[#f4efe3]/18 px-6 py-4 sm:w-[11rem] sm:flex-col sm:justify-center sm:border-l sm:border-t-0">
        <button
          type="button"
          onClick={() => onApprove(current)}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#f5b83d] px-4 py-2 text-xs font-semibold text-[#051a16] transition hover:bg-[#ffe29a] ${FOCUS}`}
        >
          <Check className="h-3.5 w-3.5" />
          Approve
        </button>
        <button
          type="button"
          onClick={() => onReject(current)}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#f4efe3]/20 px-4 py-2 text-xs text-[#f4efe3]/80 transition hover:border-[#ec6f86]/60 hover:text-rose-200 ${FOCUS}`}
        >
          <X className="h-3.5 w-3.5" />
          Decline
        </button>
      </div>
    </div>
  );
});

const Toast = memo(function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="av-toast fixed bottom-6 right-6 z-50 rounded-full border border-[#f5b83d]/40 bg-[#051a16]/95 px-4 py-2.5 text-xs font-medium text-[#f4efe3] shadow-xl"
    >
      {message}
    </div>
  );
});

/* 7. ADMIN PAGE ---------------------------------------------------- */
export default function AdminConsole() {
  const navigate = useNavigate();
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [exitingId, setExitingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [flashes, setFlashes] = useState({});
  const [toast, setToast] = useState("");

  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const progressRef = useRef(null);
  const bgRef = useRef(null);
  const scrimRef = useRef(null);
  const ticksRef = useRef(null);
  const glowRef = useRef(null);
  const worldRef = useRef(null);
  const fliesRef = useRef(null);
  const statsRef = useRef(null);
  const toastTimer = useRef(0);

  useScrollFx({ progress: progressRef, bg: bgRef, scrim: scrimRef, ticks: ticksRef });
  usePointerGlow(glowRef);
  usePointerTilt(worldRef);
  useFireflyField(fliesRef);

  const notify = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const flashMember = useCallback((id, mode) => {
    setFlashes((prev) => ({ ...prev, [id]: mode }));
    window.setTimeout(() => {
      setFlashes((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 1000);
  }, []);

  const counts = useMemo(() => {
    const acc = { Active: 0, Pending: 0, Expired: 0, Suspended: 0 };
    for (const m of members) acc[m.status] = (acc[m.status] || 0) + 1;
    return acc;
  }, [members]);

  const totalReferrals = useMemo(() => members.reduce((sum, m) => sum + m.referrals, 0), [members]);

  const activeCount = useCountUp(counts.Active || 0);
  const pendingCount = useCountUp(counts.Pending || 0);
  const queueCount = useCountUp(requests.length);
  const referralCount = useCountUp(totalReferrals);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (statusFilter !== "All" && m.status !== statusFilter) return false;
      if (!deferredQuery) return true;
      return (
        m.name.toLowerCase().includes(deferredQuery) ||
        m.email.toLowerCase().includes(deferredQuery) ||
        m.id.toLowerCase().includes(deferredQuery)
      );
    });
  }, [members, statusFilter, deferredQuery]);

  const handleActivate = useCallback(
    (id) => {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status: "Active" } : m)));
      flashMember(id, "go");
      notify(`Activated ${id}`);
    },
    [flashMember, notify],
  );

  const handleSuspend = useCallback(
    (id) => {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status: "Suspended" } : m)));
      flashMember(id, "stop");
      notify(`Suspended ${id}`);
    },
    [flashMember, notify],
  );

  const resolveRequest = useCallback(
    (req, approved) => {
      setExitingId(req.id);
      window.setTimeout(() => {
        setRequests((prev) => prev.filter((r) => r.id !== req.id));
        setExitingId(null);
        if (approved) {
          setMembers((prev) =>
            prev.map((m) => (m.email.toLowerCase() === req.email.toLowerCase() ? { ...m, status: "Active" } : m)),
          );
          notify(`Approved ${req.id} for ${req.name}`);
        } else {
          notify(`Declined ${req.id}`);
        }
      }, 320);
    },
    [notify],
  );

  const handleStatsPointer = useCallback((e) => {
    const el = statsRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const headlineWords = HEADLINE.split(" ");
  const lastWord = headlineWords.pop();

  return (
    <div className="av-root relative min-h-screen text-[#f4efe3]">
      <style>{CSS}</style>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed left-0 top-0 z-40 h-[2px] w-full origin-left bg-[#f5b83d]"
        style={{ transform: "scaleX(0)" }}
      />

      <Backdrop
        bgRef={bgRef}
        scrimRef={scrimRef}
        glowRef={glowRef}
        worldRef={worldRef}
        fliesRef={fliesRef}
      />

      <div className="grid min-h-screen lg:grid-cols-[19rem_minmax(0,1fr)]">
        <Rail
          counts={counts}
          total={members.length}
          activeFilter={statusFilter}
          onSelect={setStatusFilter}
          pendingRequests={requests.length}
          onBack={() => navigate(BACK_PAGE)}
          onAccount={() => navigate(ACCOUNT_PAGE)}
          ticksRef={ticksRef}
        />

        <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-10 lg:px-12 lg:py-14">
          <header className="space-y-4">
            <p className="av-fade text-xs uppercase tracking-[0.24em] text-[#f4efe3]/55">Operations Ledger</p>
            <h1 className="av-serif text-4xl font-normal tracking-tight sm:text-5xl">
              {headlineWords.map((word, i) => (
                <span key={word} className="mr-3 inline-block overflow-hidden align-bottom">
                  <span className="av-word" style={{ animationDelay: `${i * 90}ms` }}>
                    {word}
                  </span>
                </span>
              ))}
              <span className="inline-block overflow-hidden align-bottom">
                <span className="av-word av-gold" style={{ animationDelay: `${headlineWords.length * 90}ms` }}>
                  {lastWord}
                </span>
              </span>
            </h1>
          </header>

          <section
            ref={statsRef}
            onPointerMove={handleStatsPointer}
            className="av-stats rounded-2xl border border-[#f4efe3]/12 bg-[#051a16]/55"
          >
            <div className="av-stat-grid">
              {[
                { label: "Active", value: activeCount, color: PALETTE.fern },
                { label: "Pending", value: pendingCount, color: PALETTE.marigold },
                { label: "Queue", value: queueCount, color: "#ffe29a" },
                { label: "Referrals", value: referralCount, color: "#8fe3b8" },
              ].map((s, idx) => (
                <div key={s.label} className={`av-stat ${idx === 0 ? "border-l-0" : ""}`}>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#f4efe3]/55">{s.label}</span>
                  <div className="flex items-end justify-between gap-3">
                    <span className="av-serif text-3xl tabular-nums text-[#f4efe3]">{s.value}</span>
                    <span className="av-meter h-1.5 w-12 rounded-full" style={{ backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="av-serif text-2xl text-[#f4efe3]">Access Queue</h2>
              <span className="text-xs text-[#f4efe3]/55">One ticket at a time</span>
            </div>
            <RequestQueue
              requests={requests}
              exitingId={exitingId}
              onApprove={(req) => resolveRequest(req, true)}
              onReject={(req) => resolveRequest(req, false)}
            />
          </section>

          <section className="av-ledger space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h2 className="av-serif text-2xl text-[#f4efe3]">Members</h2>
              <label className="relative block w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#f4efe3]/45" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, email, or ID..."
                  className={`w-full rounded-full border border-[#f4efe3]/15 bg-[#051a16]/65 py-2 pl-10 pr-4 text-sm text-[#f4efe3] placeholder:text-[#f4efe3]/40 ${FOCUS}`}
                />
              </label>
            </div>

            <div className="av-cols av-head border-b border-[#f4efe3]/15 pb-3 text-[11px] uppercase tracking-[0.18em] text-[#f4efe3]/45">
              <span>Member</span>
              <span>Plan</span>
              <span>Status</span>
              <span>Referrals</span>
              <span className="text-right">Action</span>
            </div>

            <div>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    flash={flashes[member.id]}
                    onActivate={handleActivate}
                    onToggleSuspend={handleSuspend}
                  />
                ))
              ) : (
                <p className="py-10 text-center text-sm text-[#f4efe3]/55">No members match that filter.</p>
              )}
            </div>
          </section>
        </main>
      </div>

      <Toast message={toast} />
    </div>
  );
}