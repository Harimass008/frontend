import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  Download,
  FileText,
  Home,
  MapPin,
  PencilLine,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  Briefcase,
  Upload,
} from "lucide-react";
import {
  emptyAddress,
  formatAddress,
  loadAddresses,
  saveAddresses,
} from "../data/delivery";
import {
  getMemberPdf,
  listMemberPdfs,
  removeMemberPdf,
  saveMemberPdf,
} from "../data/memberDocuments";
import logo from "../assets/logo.png"; // <-- un logo file path inga mathikko

/* =====================================================
   SETTINGS / MOCK DATA
   Replace these with real API data when the backend
   endpoints are ready. Nothing here touches existing pages.
===================================================== */

const BACK_PAGE = "/dashboard";
const NEXT_PAGE = "/referral";

const MEMBER = {
  name: "Demo Member",
  email: "demo@lemoravanam.com",
  phone: "+91 98765 43210",
  memberId: "LV-2026-0421",
  initials: "DM",
  plan: "Lemora Premium Membership",
  amount: 999,
  period: "/ Year",
  joined: "12 Feb 2026",
  renews: "12 Feb 2027",
  referralCode: "LEMORA2026",
  status: "Active",
};

const ACTIVITY = [
  { title: "Membership activated", meta: "Lemora Premium • 12 Feb 2026", tone: "done" },
  { title: "Referral credited", meta: "FRIEND123", tone: "done" },
  { title: "Access code approved", meta: "Purchase code • 18 Feb 2026", tone: "done" },
  { title: "Wellness profile completed", meta: "Questionnaire • 20 Feb 2026", tone: "done" },
  { title: "Renewal reminder scheduled", meta: "Next cycle • 12 Jan 2027", tone: "pending" },
];

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "delivery", label: "Delivery" },
  { id: "documents", label: "Documents" },
  { id: "activity", label: "Activity" },
  { id: "security", label: "Security" },
];

const MAX_PDF_SIZE = 10 * 1024 * 1024;

const ADDRESS_LABELS = [
  { id: "Home", icon: Home },
  { id: "Work", icon: Briefcase },
  { id: "Other", icon: MapPin },
];

/* =====================================================
   STYLES, ANIMATION & MOTION
===================================================== */

const UA_CSS = `
@property --ua-angle { syntax: "<angle>"; inherits: false; initial-value: 0deg }

@keyframes ua-grow   { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes ua-growY  { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes ua-spin   { to { transform: rotate(360deg) } }
@keyframes ua-angle  { to { --ua-angle: 360deg } }
@keyframes ua-ring   { from { transform: scale(.4); opacity: .9 } to { transform: scale(2.6); opacity: 0 } }
@keyframes ua-in     { from { opacity: 0; transform: translateY(36px) scale(.96); filter: blur(8px) } to { opacity: 1; transform: none; filter: none } }
@keyframes ua-swap   { from { opacity: 0; transform: translateX(28px); filter: blur(4px) } to { opacity: 1; transform: none; filter: none } }
@keyframes ua-out    { to { opacity: 0; transform: translateX(60px) scale(.92); filter: blur(4px) } }
@keyframes ua-pop    { 0% { transform: scale(0) rotate(-40deg) } 70% { transform: scale(1.2) rotate(6deg) } 100% { transform: none } }
@keyframes ua-shake  { 20%,60% { transform: translateX(-7px) } 40%,80% { transform: translateX(7px) } }
@keyframes ua-sheen  { 0% { transform: translateX(-130%) skewX(-20deg) } 60%,100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes ua-float  { 50% { transform: translateY(-5px) } }
@keyframes ua-pulse  { 0% { box-shadow: 0 0 0 0 rgba(252,211,77,.55) } 100% { box-shadow: 0 0 0 10px rgba(252,211,77,0) } }

/* logo: flips in on load, then a full 360 flip every few seconds */
@keyframes ua-logo-in   { from { opacity: 0; transform: rotateY(-180deg) scale(.6) } to { opacity: 1; transform: none } }
@keyframes ua-logo-loop { 0%,75% { transform: rotateY(0) } 100% { transform: rotateY(360deg) } }

/* entrance */
.ua-in   { animation: ua-in .8s cubic-bezier(.2,.8,.2,1) var(--d, 0s) backwards }
.ua-swap { animation: ua-swap .5s cubic-bezier(.2,.8,.2,1) var(--d, 0s) backwards }
.ua-out  { animation: ua-out .35s ease-in forwards; pointer-events: none }

.ua-draw  { transform-origin: left; animation: ua-grow 1.4s cubic-bezier(.2,.8,.2,1) .5s both }

/* ---------- open sections: no panel, only a gold hairline ---------- */
.ua-box { position: relative; height: 100%; text-shadow: 0 1px 2px #000, 0 0 12px rgba(0,0,0,.9); font-weight: 500 }
.ua-box::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1px; pointer-events: none;
  background: linear-gradient(90deg, transparent, #fcd34d, transparent) 0 0 / 200% 100%; animation: ua-slide 5s linear infinite }
@keyframes ua-slide { to { background-position: -200% 0 } }

.ua-icon { animation: ua-float 4s ease-in-out infinite }

/* rows */
.ua-tile { border-bottom: 1px solid rgba(253,230,138,.22); transition: transform .3s, border-color .3s }
.ua-tile:hover { transform: translateY(-4px); border-color: #fcd34d }

/* ---------- one question at a time ---------- */
.ua-ask { width: 100%; background: transparent; border: 0; outline: none; padding: 8px 0; font-size: 28px; color: #fde68a; caret-color: #fcd34d; text-shadow: 0 1px 2px #000, 0 0 12px rgba(0,0,0,.9); font-weight: 500 }
.ua-ask::placeholder { color: rgba(245,231,200,.35) }
.ua-under { display: block; height: 2px; background: linear-gradient(90deg, #fcd34d, #34d399); transform-origin: left; animation: ua-grow .7s ease-out both }

/* chips */
.ua-chip { display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 14px; border: 1px solid rgba(253,230,138,.18); background: rgba(0,0,0,.3); padding: 11px; font-size: 14px; color: #e6dabd; cursor: pointer; transition: all .3s cubic-bezier(.2,.8,.2,1) }
.ua-chip:hover { transform: translateY(-2px); border-color: rgba(253,230,138,.55) }
input:checked + .ua-chip { background: linear-gradient(135deg, #fde68a, #f2c66d); border-color: #fde68a; color: #18241c; font-weight: 600; box-shadow: 0 10px 24px -10px rgba(252,211,77,.7) }
input:focus-visible + .ua-chip, input:focus-visible + .ua-switch { outline: 2px solid #fcd34d; outline-offset: 2px }

/* toggle switch */
.ua-switch { position: relative; width: 40px; height: 22px; flex: none; border-radius: 99px; background: rgba(0,0,0,.5); transition: background .3s }
.ua-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 99px; background: #fde68a; transition: transform .35s cubic-bezier(.3,1.6,.5,1) }
input:checked + .ua-switch { background: #f2c66d }
input:checked + .ua-switch::after { transform: translateX(18px); background: #18241c }

/* shine on main buttons */
.ua-shine { position: relative; overflow: hidden }
.ua-shine::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(253,230,138,.75), transparent); animation: ua-sheen 3.2s ease-in-out infinite; pointer-events: none }

.ua-shake { animation: ua-shake .45s ease-in-out }
.ua-pop   { display: inline-flex; animation: ua-pop .45s ease-out }
.ua-bar   { transform-origin: left; animation: ua-grow 1.2s cubic-bezier(.2,.8,.2,1) var(--d, 0s) backwards }
.ua-line  { transform-origin: top; animation: ua-growY 1.4s ease-out backwards }
.ua-pending { animation: ua-pulse 1.6s ease-out infinite }

/* rotating gold ring around the avatar */
.ua-avatar { position: relative; display: inline-flex }
.ua-avatar::before {
  content: ""; position: absolute; inset: -5px; border-radius: 9999px;
  background: conic-gradient(from 0deg, #f2c66d, transparent 35%, #f2c66d 60%, transparent 90%);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
  animation: ua-spin 5s linear infinite;
}

/* copy button ripple */
.ua-ripple { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; border-radius: 9999px; border: 1.5px solid #6ee7b7; pointer-events: none; animation: ua-ring .7s ease-out forwards }

/* backdrop: drifting colour orbs */
@keyframes ua-d1 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes ua-d2 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes ua-d3 { 0% { transform: translate(0,0) scale(.9) } 50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }
@keyframes ua-d4 { 0% { transform: translate(0,0) scale(1) } 50% { transform: translate(-18vw,16vh) scale(1.2) } 100% { transform: translate(10vw,-18vh) scale(.95) } }
@keyframes ua-blob { 0%,100% { border-radius: 60% 40% 55% 45% / 50% 60% 40% 50% } 50% { border-radius: 42% 58% 46% 54% / 58% 44% 56% 42% } }

/* hover glow that follows the pointer inside each row */
.ua-tile { position: relative }
.ua-tile::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .3s;
  background: radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), rgba(253,230,138,.15), transparent 70%) }
.ua-tile:hover::after { opacity: 1 }

/* 3D tilt on stat cards */
.ua-tilt { transform: perspective(700px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .25s ease-out; will-change: transform }

/* click waves + cursor ring */
@keyframes ua-wave { from { transform: scale(.3); opacity: .9 } to { transform: scale(7); opacity: 0 } }
.ua-wave { position: fixed; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 9999px; border: 1.5px solid rgba(253,230,138,.8); pointer-events: none; animation: ua-wave .9s ease-out forwards }
.ua-ring { position: fixed; left: 0; top: 0; width: 36px; height: 36px; border-radius: 9999px; border: 1px solid rgba(253,230,138,.55); box-shadow: 0 0 18px rgba(253,230,138,.25); opacity: var(--ro, 0); transform: translate3d(calc(var(--px) - 18px), calc(var(--py) - 18px), 0); transition: opacity .4s }

@keyframes ua-shimmer { from { background-position: 120% 0 } to { background-position: -120% 0 } }

/* backdrop: swaying light rays */
@keyframes ua-rays { 0% { opacity: .45; transform: rotate(-4deg) } 100% { opacity: .9; transform: rotate(4deg) } }
.ua-rays { left: -30%; top: -25%; width: 160%; height: 120%; transform-origin: 50% 0; background: repeating-linear-gradient(105deg, transparent 0 70px, rgba(255,226,154,.07) 70px 120px, transparent 120px 230px); -webkit-mask-image: linear-gradient(180deg, #000, transparent 70%); mask-image: linear-gradient(180deg, #000, transparent 70%); animation: ua-rays 9s ease-in-out infinite alternate }

/* scroll reveal */
.ua-reveal { opacity: 0; transform: translateY(36px) scale(.97); transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s) }
.ua-reveal.in { opacity: 1; transform: none }

@media (prefers-reduced-motion: reduce) {
  .ua-in, .ua-swap, .ua-draw, .ua-avatar::before, .ua-ripple, .ua-box::before, .ua-icon,
  .ua-shine::after, .ua-shake, .ua-pop, .ua-bar, .ua-line, .ua-pending, .ua-rays, .ua-logo, .ua-logo-img { animation: none !important }
  .ua-amb { animation: none !important }
  .ua-wave, .ua-ring { display: none }
  .ua-reveal { opacity: 1; transform: none }
  .ua-tilt { transform: none !important }
}
`;

/* =====================================================
   SHARED CLASSES
===================================================== */

const LABEL = "font-semibold text-[13px] tracking-[3px] text-amber-100";

const TITLE = "font-cinzel text-2xl font-bold text-[#f5e7c8] fx-text-glow";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const PRIMARY_BTN =
  `ua-shine inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 px-6 py-3 text-sm font-semibold tracking-[2.5px] text-[#18241c] shadow-[0_12px_28px_-12px_rgba(252,211,77,.8)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(252,211,77,.95)] active:scale-95 ${FOCUS}`;

const GHOST_BTN =
  `inline-flex items-center justify-center gap-2 rounded-full border border-amber-200/30 bg-black/30 px-4 py-2.5 text-[13px] tracking-[2px] text-amber-100 transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-black/50 hover:text-amber-100 active:scale-95 ${FOCUS}`;

const SMALL_BTN =
  `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm tracking-[1.5px] transition duration-300 hover:-translate-y-0.5 active:scale-95 ${FOCUS}`;

/* =====================================================
   BACKGROUND (hard-coded, no image)
   forest gradient, light rays, parallax hills, real 3D
   falling leaves + fireflies (canvas), orbs, pointer
   dot-grid / spotlight, cursor ring, click waves and the
   scroll progress line.
===================================================== */

const HILLS = [
  { color: "rgba(26,92,66,.55)", h: "46vh", k: -26, d: "M0 150 C160 60 300 90 460 130 C640 175 760 70 940 90 C1120 110 1260 40 1440 100 L1440 320 L0 320Z" },
  { color: "rgba(14,62,46,.75)", h: "34vh", k: -44, d: "M0 120 C140 170 300 60 480 100 C660 140 800 190 980 130 C1140 80 1300 120 1440 70 L1440 320 L0 320Z" },
  { color: "rgba(6,28,22,.95)", h: "22vh", k: -70, d: "M0 90 C180 40 320 140 520 90 C720 40 860 120 1040 80 C1220 40 1340 110 1440 60 L1440 320 L0 320Z" },
];

const ORBS = [
  { left: "-10%", top: "-14%", size: 600, color: "rgba(223,183,109,.26)", anim: "ua-d1", dur: 24 },
  { left: "58%", top: "-8%", size: 560, color: "rgba(46,125,100,.36)", anim: "ua-d2", dur: 28 },
  { left: "10%", top: "56%", size: 600, color: "rgba(52,211,153,.18)", anim: "ua-d3", dur: 32, extra: true },
  { left: "62%", top: "60%", size: 520, color: "rgba(241,214,157,.18)", anim: "ua-d4", dur: 26, extra: true },
];

/* ---------- 3D leaves + fireflies (canvas) ---------- */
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


/* ---------- Backdrop ---------- */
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
    const timers = new Set();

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
      const t = setTimeout(() => {
        timers.delete(t);
        setWaves((w) => w.filter((v) => v.id !== id));
      }, 900);
      timers.add(t);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      timers.forEach(clearTimeout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#050f0c]"
      style={{ "--px": "50%", "--py": "30%", "--nx": 0, "--ny": 0, "--sy": 0 }}
    >
      {/* forest base + sun glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#164536_0%,#0a1f1b_52%,#050f0c_100%)]" />
      <div className="absolute left-1/2 top-[-18%] h-[60vh] w-[60vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,154,.22),transparent_68%)]" />

      {/* swaying light rays */}
      <div className="ua-rays absolute" />

      {/* layered hills (parallax with the pointer) */}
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

      {/* orbs with pointer + scroll parallax */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(calc(var(--nx) * -36px), calc(var(--ny) * -26px + var(--sy) * 1px), 0)" }}
      >
        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`ua-amb absolute will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: `radial-gradient(closest-side, ${o.color}, transparent)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate, ua-blob ${o.dur * 0.6}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* real 3D leaves + fireflies */}
      <LeafScene3D />

      {/* bright dot grid revealed around the pointer */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: "radial-gradient(rgba(253,230,138,.9) 1.2px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          WebkitMaskImage: "radial-gradient(240px circle at var(--px) var(--py), #000, transparent 70%)",
          maskImage: "radial-gradient(240px circle at var(--px) var(--py), #000, transparent 70%)",
        }}
      />

      {/* pointer spotlight */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(420px circle at var(--px) var(--py), rgba(241,214,157,.13), transparent 60%)" }}
      />

      {/* scroll progress line */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-amber-300 via-amber-100 to-emerald-300 shadow-[0_0_12px_rgba(252,211,77,.9)]"
        style={{ transform: "scaleX(var(--sp, 0))" }}
      />

      {/* cursor ring (mouse only) */}
      <span className="ua-ring hidden md:block" />

      {/* click waves */}
      {waves.map((w) => (
        <span key={w.id} className="ua-wave" style={{ left: w.x, top: w.y }} />
      ))}
    </div>
  );
}

/* =====================================================
   SMALL PIECES
===================================================== */

/* Brand logo: big, top-left of the header. Flips in on load, then does a 360° flip every few seconds */
function BrandLogo() {
  return (
    <div
      className="ua-logo h-14 w-14 shrink-0 sm:h-16 sm:w-16 lg:h-20 lg:w-20"
      style={{ perspective: 800, animation: "ua-logo-in 1s cubic-bezier(.2,.8,.2,1) .15s backwards" }}
    >
      <img
        src={logo}
        alt="Lemora Vanam logo"
        draggable={false}
        decoding="async"
        className="ua-logo-img h-full w-full select-none object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,.5)]"
        style={{ transformStyle: "preserve-3d", animation: "ua-logo-loop 7s ease-in-out 3s infinite" }}
      />
    </div>
  );
}

/* fades/slides in once when scrolled into view */
function Reveal({ delay = 0, className = "", children }) {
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
    <div ref={ref} className={`ua-reveal min-w-0 ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </div>
  );
}

/* open section with scroll reveal */
function Box({ delay = 0, className = "", children, ...rest }) {
  return (
    <Reveal delay={delay}>
      <div className={`ua-box ${className}`} {...rest}>{children}</div>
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
      <span aria-hidden="true" className="ua-draw mt-4 block h-px w-40 bg-gradient-to-r from-amber-300 to-transparent" />
      {text && <p className="mt-3 max-w-2xl text-sm leading-7 text-[#e6dabd] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{text}</p>}
    </Reveal>
  );
}

function useCountUp(target, duration = 1200) {
  const [n, setN] = useState(0);

  useEffect(() => {
    let frame = 0;
    let start;
    const step = (t) => {
      start ??= t;
      const p = Math.min((t - start) / duration, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return n;
}

function ReferralCount({ total }) {
  return String(useCountUp(total)).padStart(2, "0");
}

function formatFileSize(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatUploadDate(timestamp) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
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
    <Box
      delay={delay}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="ua-tilt flex flex-col items-center px-3 pt-6 text-center"
    >
      <span className="ua-avatar">
        <span className="flex h-16 w-16 items-center justify-center rounded-full text-amber-300">
          <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
        </span>
      </span>
      <p className={`${LABEL} mt-4`}>{label}</p>
      <p className="mt-1 font-cinzel text-3xl font-bold text-[#f5e7c8] fx-text-glow">{value}</p>
      {hint && <p className="pb-4 text-sm leading-5 text-[#f1e9d6]">{hint}</p>}
    </Box>
  );
}

/* one question at a time. Enter = next */
function Ask({ steps, values, onChange, onDone, doneLabel, onCancel, children }) {
  const [at, setAt] = useState(0);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const review = at === steps.length;
  const step = steps[at];

  const submit = (e) => {
    e.preventDefault();
    if (!review) {
      const message = step.check(String(values[step.key] ?? "").trim(), values);
      if (message) {
        setError(message);
        setShake((n) => n + 1);
        return;
      }
    }
    setError("");
    if (at < steps.length - (children ? 0 : 1)) setAt(at + 1);
    else onDone();
  };

  const go = (i) => {
    setError("");
    setAt(i);
  };

  const last = at === steps.length - (children ? 0 : 1);

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      {/* progress: earlier dots can be clicked to edit */}
      <div className="flex gap-2">
        {steps.map((s, i) => (
          <button
            key={s.key}
            type="button"
            disabled={i >= at}
            onClick={() => go(i)}
            aria-label={`Edit step ${i + 1}`}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${FOCUS} ${
              i < at ? "bg-emerald-300" : i === at ? "bg-amber-300" : "bg-black/45"
            }`}
          />
        ))}
      </div>

      <div key={`q${at}`} className="ua-swap mt-8 min-h-[150px]">
        {review ? (
          children
        ) : (
          <label className="block">
            <span className={LABEL}>
              {at + 1} / {steps.length}
            </span>
            <span className="mt-2 block font-cinzel text-2xl text-[#f5e7c8]">{step.question}</span>
            <input
              autoFocus
              className="ua-ask mt-4"
              type={step.type ?? "text"}
              autoComplete={step.auto}
              inputMode={step.mode}
              maxLength={step.max}
              placeholder={step.hint}
              value={values[step.key] ?? ""}
              onChange={(e) => {
                setError("");
                onChange(step.key, e.target.value);
              }}
            />
            <span className="ua-under" />
          </label>
        )}
      </div>

      <p key={`e${shake}`} aria-live="polite" className={`min-h-5 text-sm font-medium text-red-300 ${error ? "ua-shake" : ""}`}>
        {error}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="submit" className={PRIMARY_BTN}>
          {last ? doneLabel : "Next"}
        </button>
        {at > 0 && (
          <button type="button" onClick={() => go(at - 1)} className={GHOST_BTN}>
            Back
          </button>
        )}
        <button type="button" onClick={onCancel} className={GHOST_BTN}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const need = (message) => (v) => (v ? "" : message);

const PASSWORD_STEPS = [
  { key: "current", question: "Your current password?", auto: "current-password", check: need("Please enter your current password.") },
  { key: "next", question: "Pick a new password", hint: "At least 8 characters", auto: "new-password", check: (v) => (v.length >= 8 ? "" : "Use at least 8 characters.") },
  { key: "confirm", question: "Type it once more", auto: "new-password", check: (v, all) => (v === all.next.trim() ? "" : "Passwords do not match.") },
];

const ADDRESS_STEPS = [
  { key: "name", question: "Who should we deliver to?", hint: "Full name", auto: "name", check: need("Please enter a name.") },
  { key: "phone", question: "Which number can we call?", hint: "Phone", type: "tel", auto: "tel", check: need("Please enter a phone number.") },
  { key: "line1", question: "Your house and street?", hint: "Door no, street", auto: "address-line1", check: need("Please enter house / street.") },
  { key: "line2", question: "Any landmark nearby?", hint: "Optional", auto: "address-line2", check: () => "" },
  { key: "city", question: "Which city?", hint: "City", auto: "address-level2", check: need("Please enter a city.") },
  { key: "state", question: "Which state?", hint: "State", auto: "address-level1", check: need("Please enter a state.") },
  { key: "pincode", question: "And the PIN code?", hint: "6 digits", auto: "postal-code", mode: "numeric", max: 6, check: (v) => (/^\d{6}$/.test(v) ? "" : "PIN code must be 6 digits.") },
];

function Toggle({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#f1e9d6]">
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span aria-hidden="true" className="ua-switch" />
      {children}
    </label>
  );
}

function TabButton({ id, active, children, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      data-tab={id}
      onClick={onClick}
      aria-selected={active}
      className={`relative z-10 rounded-full px-4 py-2.5 text-[13px] tracking-[2px] transition-colors duration-300 ${FOCUS} ${
        active ? "font-semibold text-[#18241c]" : "text-amber-100/80 hover:text-amber-100"
      }`}
    >
      {children}
    </button>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

function UserAccount() {
  const navigate = useNavigate();
  const copyTimer = useRef(0);
  const tabsRef = useRef(null);

  const [tab, setTab] = useState("overview");
  const [copied, setCopied] = useState(false);
  const [copyKey, setCopyKey] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [notice, setNotice] = useState("");
  const [ind, setInd] = useState(null);

  /* SECURITY */

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [resetKey, setResetKey] = useState(0);

  /* DELIVERY */

  const [addresses, setAddresses] = useState(loadAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState(() => emptyAddress(MEMBER.name, MEMBER.phone));
  const [removing, setRemoving] = useState([]);
  const [pdfDocuments, setPdfDocuments] = useState([]);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfSaving, setPdfSaving] = useState(false);
  const [pdfActionId, setPdfActionId] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [pdfNotice, setPdfNotice] = useState("");
  const [pdfDragging, setPdfDragging] = useState(false);
  const pdfInputRef = useRef(null);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // pointer effects: glow follows cursor inside rows, main buttons pull toward the cursor
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let mag = null;
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const tile = e.target.closest?.(".ua-tile");
      if (tile) {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
        tile.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
      }
      const btn = e.target.closest?.(".ua-shine");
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

  useEffect(() => {
    saveAddresses(addresses);
  }, [addresses]);

  useEffect(() => {
    let active = true;

    listMemberPdfs()
      .then((documents) => {
        if (active) setPdfDocuments(documents);
      })
      .catch((error) => {
        if (active) {
          setPdfError(error instanceof Error ? error.message : "Could not load saved PDFs.");
        }
      })
      .finally(() => {
        if (active) setPdfLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // sliding gold pill behind the active tab
  useLayoutEffect(() => {
    const place = () => {
      const el = tabsRef.current?.querySelector(`[data-tab="${tab}"]`);
      if (el) {
        setInd({
          left: el.offsetLeft,
          top: el.offsetTop,
          width: el.offsetWidth,
          height: el.offsetHeight,
        });
      }
    };
    place();
    const watcher = new ResizeObserver(place);
    watcher.observe(tabsRef.current);
    return () => watcher.disconnect();
  }, [tab]);

  const defaultAddress = useMemo(
    () => addresses.find((a) => a.isDefault) ?? addresses[0],
    [addresses],
  );

  const currentPlan = `${MEMBER.plan} • ₹${MEMBER.amount}${MEMBER.period}`;

  const copyCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(MEMBER.referralCode);
      }
    } catch {
      /* Clipboard may be blocked - the code is still visible on screen. */
    }

    setCopied(true);
    setCopyKey((k) => k + 1);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const jumpTo = (id) => {
    setTab(id);
    document.getElementById("account-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updatePassword = (key, value) => {
    setPasswords((prev) => ({ ...prev, [key]: value }));
  };

  const clearSecurity = () => {
    setPasswords({ current: "", next: "", confirm: "" });
    setNotice("");
    setResetKey((k) => k + 1);
  };

  const submitSecurity = () => {
    setNotice("Password update is ready to connect to your backend.");
  };

  /* DELIVERY HANDLERS */

  const openNewAddress = () => {
    setDraft({
      ...emptyAddress(MEMBER.name, MEMBER.phone),
      isDefault: addresses.length === 0,
    });
    setFormOpen(true);
  };

  const openEditAddress = (address) => {
    setDraft({ ...address });
    setFormOpen(true);
  };

  const closeAddressForm = () => {
    setFormOpen(false);
  };

  const updateDraft = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const saveAddress = () => {
    const id = draft.id ?? `addr-${Date.now()}`;
    const entry = {
      ...draft,
      id,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      line1: draft.line1.trim(),
      line2: (draft.line2 ?? "").trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      pincode: draft.pincode.trim(),
    };

    setAddresses((prev) => {
      let next = draft.id
        ? prev.map((a) => (a.id === id ? entry : a))
        : [...prev, entry];

      if (entry.isDefault) {
        next = next.map((a) => ({ ...a, isDefault: a.id === id }));
      } else if (!next.some((a) => a.isDefault)) {
        next = next.map((a, i) => (i === 0 ? { ...a, isDefault: true } : a));
      }

      return next;
    });

    setFormOpen(false);
    setTab("delivery");
  };

  // play the slide-out animation first, then delete
  const removeAddress = (id) => {
    setRemoving((prev) => [...prev, id]);

    setTimeout(() => {
      setAddresses((prev) => {
        const next = prev.filter((a) => a.id !== id);

        if (next.length > 0 && !next.some((a) => a.isDefault)) {
          next[0] = { ...next[0], isDefault: true };
        }

        return next;
      });
      setRemoving((prev) => prev.filter((x) => x !== id));
    }, 350);
  };

  const makeDefault = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const addPdf = async (file) => {
    if (!file) return;

    setPdfError("");
    setPdfNotice("");

    if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) {
      setPdfError("Choose a valid PDF file.");
      return;
    }

    if (file.size === 0) {
      setPdfError("This PDF is empty.");
      return;
    }

    if (file.size > MAX_PDF_SIZE) {
      setPdfError("The PDF must be 10 MB or smaller.");
      return;
    }

    try {
      if ((await file.slice(0, 5).text()) !== "%PDF-") {
        setPdfError("This file is not a valid PDF.");
        return;
      }
    } catch {
      setPdfError("Could not read this PDF file. Please try again.");
      return;
    }

    setPdfSaving(true);
    try {
      const savedDocument = await saveMemberPdf(file);
      setPdfDocuments((previous) => [savedDocument, ...previous]);
      setPdfNotice("PDF saved in this browser.");
    } catch (error) {
      setPdfError(error instanceof Error ? error.message : "Could not save this PDF.");
    } finally {
      setPdfSaving(false);
    }
  };

  const downloadPdf = async (documentInfo) => {
    setPdfError("");
    setPdfNotice("");
    setPdfActionId(documentInfo.id);

    try {
      const record = await getMemberPdf(documentInfo.id);
      if (!record?.file) throw new Error("This PDF is no longer available in local storage.");

      const url = URL.createObjectURL(record.file);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = record.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setPdfNotice("PDF download started.");
    } catch (error) {
      setPdfError(error instanceof Error ? error.message : "Could not download this PDF.");
    } finally {
      setPdfActionId("");
    }
  };

  const deletePdf = async (documentInfo) => {
    setPdfError("");
    setPdfNotice("");
    setPdfActionId(documentInfo.id);

    try {
      await removeMemberPdf(documentInfo.id);
      setPdfDocuments((previous) => previous.filter((item) => item.id !== documentInfo.id));
      setPdfNotice("PDF removed.");
    } catch (error) {
      setPdfError(error instanceof Error ? error.message : "Could not remove this PDF.");
    } finally {
      setPdfActionId("");
    }
  };

  const handlePdfDrop = (event) => {
    event.preventDefault();
    setPdfDragging(false);

    const files = Array.from(event.dataTransfer.files);
    if (files.length > 1) {
      setPdfError("Upload one PDF at a time.");
      return;
    }

    void addPdf(files[0]);
  };

  return (
    <main className="fx relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-[#040d0b] text-[#f5e7c8]">
      <style>{UA_CSS}</style>
      <Backdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
        {/* NAV */}
        <header className="ua-in flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <BrandLogo />
            <p className="text-[13px] tracking-[5px] text-amber-100">LEMORA VANAM</p>
          </div>

          <nav aria-label="Account sections" className="order-3 flex w-full flex-wrap justify-center gap-1 sm:order-none sm:w-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => jumpTo(t.id)}
                className={`rounded-full px-4 py-2 text-[13px] tracking-[2px] transition hover:bg-black/30 hover:text-amber-100 ${FOCUS} ${
                  tab === t.id ? "text-amber-100" : "text-amber-100/70"
                }`}
              >
                {t.label.toUpperCase()}
              </button>
            ))}
          </nav>

          <button type="button" onClick={() => navigate(BACK_PAGE)} className={GHOST_BTN}>
            <ArrowLeft size={14} aria-hidden="true" />
            Dashboard
          </button>
        </header>

        {/* HERO */}
        <section className="ua-in pb-10 pt-14 sm:pt-20" style={{ "--d": ".1s" }}>
          <p
            className="mb-4 bg-clip-text text-[13px] font-semibold tracking-[6px] text-transparent"
            style={{
              backgroundImage: "linear-gradient(100deg, #e8b84a 20%, #fff3c4 45%, #e8b84a 70%)",
              backgroundSize: "220% 100%",
              WebkitBackgroundClip: "text",
              animation: "ua-shimmer 5s linear infinite",
            }}
          >
            ✦ MEMBER AREA
          </p>
          <h1 className="max-w-3xl font-cinzel text-4xl font-bold leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)] sm:text-6xl fx-text-hero">
            Welcome back, {MEMBER.name.split(" ")[0]}.
          </h1>
          <span aria-hidden="true" className="ua-draw mt-5 block h-px w-56 bg-gradient-to-r from-amber-300 to-transparent" />
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#e6dabd] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-base">
            Your membership, referrals and account details in one place.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => navigate(NEXT_PAGE)} className={PRIMARY_BTN}>
              Invite a Friend
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => jumpTo("delivery")} className={GHOST_BTN}>
              <MapPin size={14} aria-hidden="true" />
              Manage Delivery
            </button>
          </div>
        </section>

        {/* STATS */}
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <StatCard
            delay={0.2}
            icon={BadgeCheck}
            label="MEMBER STATUS"
            value={MEMBER.status}
            hint={`Since ${MEMBER.joined}`}
          />
          <StatCard
            delay={0.32}
            icon={CalendarDays}
            label="RENEWAL"
            value={MEMBER.renews}
            hint="Auto-renew reminder on"
          />
          <StatCard
            delay={0.44}
            icon={Users}
            label="REFERRALS"
            value={<ReferralCount total={8} />}
            hint="2 pending approval"
          />
        </div>

        {/* MAIN GRID */}
        <section id="account-panel" className="scroll-mt-6 pt-20">
          <SectionHead
            eyebrow="YOUR ACCOUNT"
            title="Everything about your membership"
            text="Profile, delivery, documents, activity and security, all in one place."
          />
          <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
            {/* PROFILE CARD */}
            <Box delay={0.55} className="flex flex-col">
              <div className="flex flex-col items-center border-b border-amber-200/15 px-5 pb-5 pt-7 text-center">
                <span className="ua-avatar">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/60 bg-[#0b1f1b] font-cinzel text-2xl font-bold text-amber-100 fx-box-glow">
                    {MEMBER.initials}
                  </span>
                </span>

                <p className="mt-4 max-w-full truncate font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                  {MEMBER.name}
                </p>
                <p className="max-w-full truncate text-sm font-medium text-[#f1e9d6]">{MEMBER.email}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-sm tracking-[2px] text-emerald-200">
                  <Check size={10} aria-hidden="true" />
                  {MEMBER.status.toUpperCase()}
                </span>
                <p className={`${LABEL} mt-5`}>LEMORA PREMIUM MEMBERSHIP</p>
                <p className="mt-1 font-cinzel text-3xl font-bold text-[#f5e7c8] fx-text-hero">
                  ₹{MEMBER.amount} <span className="text-base font-medium text-amber-100">{MEMBER.period}</span>
                </p>
              </div>

              <dl className="space-y-2 px-5 py-4">
                {[
                  ["Member ID", MEMBER.memberId],
                  ["Phone", MEMBER.phone],
                  ["Plan", currentPlan],
                  ["Joined", MEMBER.joined],
                ].map(([label, value], i) => (
                  <div
                    key={label}
                    className="ua-swap"
                    style={{ "--d": `${0.8 + i * 0.1}s` }}
                  >
                    <div className="ua-tile flex items-start justify-between gap-4 px-4 py-3">
                      <dt className={LABEL}>{label.toUpperCase()}</dt>
                      <dd className="max-w-[62%] text-right text-sm font-medium leading-5 text-[#f1e9d6]">
                        {value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-auto p-5 pt-1">
                <p className={LABEL}>YOUR REFERRAL CODE</p>

                <div className="mt-2 flex items-stretch gap-2">
                  <span className="flex min-w-0 flex-1 items-center justify-center rounded-2xl border border-dashed border-amber-100/80 bg-black/55 px-4 py-3 font-cinzel text-base font-bold tracking-[3px] text-amber-50 drop-shadow-[0_0_8px_rgba(255,230,140,0.95)] fx-text-shimmer">
                    {MEMBER.referralCode}
                  </span>

                  <button
                    type="button"
                    onClick={copyCode}
                    aria-label="Copy referral code"
                    className={`relative flex w-12 shrink-0 items-center justify-center rounded-2xl border transition duration-300 active:scale-90 ${FOCUS} ${
                      copied
                        ? "border-emerald-300/70 bg-emerald-400/15 text-emerald-200"
                        : "border-amber-200/30 bg-black/25 text-amber-100 hover:border-amber-300/70 hover:bg-black/45"
                    }`}
                  >
                    {copied && <span key={copyKey} aria-hidden="true" className="ua-ripple" />}
                    <span key={copied ? "ok" : "copy"} className="ua-pop">
                      {copied ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </div>

                <p aria-live="polite" className="mt-2 h-4 text-sm text-[#e6dabd]">
                  {copied ? "Code copied to clipboard." : "Share this code to invite friends."}
                </p>

                <button
                  type="button"
                  onClick={() => navigate(NEXT_PAGE)}
                  className={`${PRIMARY_BTN} mt-3 w-full`}
                >
                  Invite a Friend
                </button>
              </div>
            </Box>

            {/* TABBED PANEL */}
            <Box delay={0.68}>
              <div className="flex justify-center border-b border-amber-200/15 p-4">
                <div
                  ref={tabsRef}
                  className="relative flex flex-wrap justify-center gap-1 rounded-[26px] border border-amber-200/15 bg-black/35 p-1.5"
                  role="tablist"
                  aria-label="Account sections"
                >
                  {/* sliding pill */}
                  {ind && (
                    <span
                      aria-hidden="true"
                      className="absolute z-0 rounded-full bg-gradient-to-r from-amber-200 to-amber-300 shadow-[0_0_22px_rgba(223,183,109,0.55)] transition-all duration-500 ease-[cubic-bezier(.3,1.4,.5,1)]"
                      style={ind}
                    />
                  )}

                  {TABS.map((t) => (
                    <TabButton
                      key={t.id}
                      id={t.id}
                      active={tab === t.id}
                      onClick={() => setTab(t.id)}
                    >
                      {t.label.toUpperCase()}
                    </TabButton>
                  ))}
                </div>
              </div>

              {/* key makes the content animate on every tab change */}
              <div key={`${tab}-${formOpen}`} className="ua-swap p-5 sm:p-6">
                {tab === "overview" && (
                  <div>
                    <h2 className={TITLE}>Membership Overview</h2>
                    <p className="mt-2 text-sm leading-7 text-[#f1e9d6]">
                      Your Lemora Premium membership is active. All member areas,
                      referrals and purchase code requests are available.
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {[
                        ["Profile details", "Complete", "100%"],
                        ["Wellness questionnaire", "Complete", "100%"],
                        ["Purchase code approval", "Approved", "100%"],
                        ["Referral approvals", "2 pending", "65%"],
                      ].map(([label, value, width], i) => (
                        <div key={label} className="ua-tile p-4">
                          <p className="text-sm font-medium text-[#f1e9d6]">{label}</p>
                          <p className="mt-1 font-cinzel text-base font-bold text-amber-100">
                            {value}
                          </p>
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/45">
                            <span
                              className="ua-bar block h-full rounded-full bg-gradient-to-r from-emerald-400/70 to-amber-200 shadow-[0_0_10px_rgba(223,183,109,0.6)]"
                              style={{ width, "--d": `${0.2 + i * 0.15}s` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="ua-tile mt-4 flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="ua-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/40 text-amber-300">
                          <MapPin size={15} aria-hidden="true" />
                        </span>

                        <div className="min-w-0">
                          <p className="text-sm tracking-[2px] text-amber-100">
                            DELIVERY ADDRESS
                          </p>
                          <p className="mt-1 break-words text-sm leading-5 text-[#f1e9d6]">
                            {formatAddress(defaultAddress)}
                          </p>
                        </div>
                      </div>

                      <button type="button" onClick={() => setTab("delivery")} className={GHOST_BTN}>
                        Manage
                      </button>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <button type="button" onClick={() => navigate(BACK_PAGE)} className={PRIMARY_BTN}>
                        Back to Dashboard
                      </button>
                      <button type="button" onClick={() => setTab("security")} className={GHOST_BTN}>
                        Account Security
                      </button>
                    </div>
                  </div>
                )}

                {tab === "delivery" && (
                  <div>
                    {formOpen ? (
                      <div>
                        <h2 className={TITLE}>
                          {draft.id ? "Edit Delivery Address" : "Add Delivery Address"}
                        </h2>

                        <Ask
                          steps={ADDRESS_STEPS}
                          values={draft}
                          onChange={(key, v) =>
                            updateDraft(key, key === "pincode" ? v.replace(/\D/g, "") : v)
                          }
                          onDone={saveAddress}
                          doneLabel={draft.id ? "Save Changes" : "Add Address"}
                          onCancel={closeAddressForm}
                        >
                          <p className="font-cinzel text-2xl text-[#f5e7c8]">Is this home or work?</p>
                          <div className="mt-4 grid grid-cols-3 gap-2">
                            {ADDRESS_LABELS.map(({ id, icon: Icon }) => (
                              <label key={id}>
                                <input
                                  type="radio"
                                  name="address-label"
                                  checked={draft.label === id}
                                  onChange={() => updateDraft("label", id)}
                                  className="sr-only"
                                />
                                <span className="ua-chip">
                                  <Icon size={14} aria-hidden="true" />
                                  {id}
                                </span>
                              </label>
                            ))}
                          </div>
                          <p className="my-4 text-sm leading-6 text-[#f1e9d6]">
                            {draft.name}, {draft.line1}, {draft.city}, {draft.state} - {draft.pincode}
                          </p>
                          <Toggle
                            checked={draft.isDefault}
                            onChange={(e) => updateDraft("isDefault", e.target.checked)}
                          >
                            Make this my default delivery address
                          </Toggle>
                        </Ask>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h2 className={TITLE}>Delivery Details</h2>
                            <p className="mt-1 text-sm leading-5 text-[#e6dabd]">
                              Where your Lemora products should be delivered.
                            </p>
                          </div>

                          <button type="button" onClick={openNewAddress} className={GHOST_BTN}>
                            <Plus size={13} aria-hidden="true" />
                            Add Address
                          </button>
                        </div>

                        {addresses.length === 0 ? (
                          <div className="mt-5 rounded-2xl border border-dashed border-amber-200/30 px-4 py-10 text-center">
                            <span className="ua-icon inline-block text-amber-300">
                              <MapPin size={28} aria-hidden="true" />
                            </span>
                            <p className="mt-3 font-cinzel text-base text-[#f5e7c8]">
                              No delivery address saved
                            </p>
                            <p className="mt-1 text-sm text-[#e6dabd]">
                              Add one to receive your membership kit.
                            </p>
                          </div>
                        ) : (
                          <ul className="mt-4 space-y-3">
                            {addresses.map((a, i) => (
                              <li
                                key={a.id}
                                className={removing.includes(a.id) ? "ua-out" : "ua-swap"}
                                style={{ "--d": `${i * 0.1}s` }}
                              >
                                <div className="ua-tile p-4">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-2.5 py-0.5 text-[13px] tracking-[2px] text-amber-100">
                                          {(a.label || "Address").toUpperCase()}
                                        </span>

                                        {a.isDefault && (
                                          <span className="ua-pop items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-2.5 py-0.5 text-[13px] tracking-[1.5px] text-emerald-200">
                                            <Star size={8} aria-hidden="true" />
                                            DEFAULT
                                          </span>
                                        )}
                                      </div>

                                      <p className="mt-2 text-sm text-[#e6dabd]">
                                        {a.name}
                                        <span className="text-[#e6dabd]"> • {a.phone}</span>
                                      </p>

                                      <p className="mt-1 break-words text-sm leading-5 text-[#f1e9d6]">
                                        {a.line1}
                                        {a.line2 ? `, ${a.line2}` : ""}
                                      </p>
                                      <p className="text-sm leading-5 text-[#f1e9d6]">
                                        {a.city}, {a.state} - {a.pincode}
                                      </p>
                                    </div>

                                    <span className="ua-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 text-amber-300">
                                      <MapPin size={14} aria-hidden="true" />
                                    </span>
                                  </div>

                                  <div className="mt-3 flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openEditAddress(a)}
                                      className={`${SMALL_BTN} border-amber-200/25 text-amber-100 hover:border-amber-300/70`}
                                    >
                                      <PencilLine size={11} aria-hidden="true" />
                                      EDIT
                                    </button>

                                    {!a.isDefault && (
                                      <button
                                        type="button"
                                        onClick={() => makeDefault(a.id)}
                                        className={`${SMALL_BTN} border-amber-200/25 text-[#f1e9d6] hover:border-amber-300/70`}
                                      >
                                        <Star size={11} aria-hidden="true" />
                                        SET DEFAULT
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => removeAddress(a.id)}
                                      aria-label={`Delete ${a.label} address`}
                                      className={`${SMALL_BTN} ml-auto border-red-300/25 bg-red-400/5 text-red-200/90 hover:border-red-300/70 hover:bg-red-400/15`}
                                    >
                                      <Trash2 size={11} aria-hidden="true" />
                                      DELETE
                                    </button>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {tab === "documents" && (
                  <section aria-labelledby="member-documents-title">
                    <div className="flex items-start gap-3">
                      <span className="ua-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/40 bg-amber-300/10 text-amber-300">
                        <FileText size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 id="member-documents-title" className={TITLE}>My Documents</h2>
                        <p className="mt-1 text-sm leading-6 text-[#f1e9d6]">
                          Add and manage PDF documents for your membership.
                        </p>
                      </div>
                    </div>

                    <div
                      className={`ua-tile mt-6 rounded-2xl border border-dashed p-5 text-center transition-colors sm:p-7 ${
                        pdfDragging
                          ? "border-amber-200 bg-amber-300/10"
                          : "border-amber-200/30 bg-black/20"
                      }`}
                      onDragEnter={(event) => {
                        event.preventDefault();
                        setPdfDragging(true);
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "copy";
                      }}
                      onDragLeave={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) {
                          setPdfDragging(false);
                        }
                      }}
                      onDrop={handlePdfDrop}
                    >
                      <input
                        ref={pdfInputRef}
                        className="sr-only"
                        type="file"
                        accept="application/pdf,.pdf"
                        aria-label="Choose a PDF to upload"
                        aria-describedby="pdf-upload-help"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          void addPdf(file);
                        }}
                      />
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10 text-amber-200">
                        <Upload size={20} aria-hidden="true" />
                      </span>
                      <p className="mt-4 font-cinzel text-lg font-bold text-amber-100">
                        Drag and drop a PDF here
                      </p>
                      <p id="pdf-upload-help" className="mt-2 text-sm leading-6 text-[#e6dabd]">
                        PDF files only. Maximum file size: 10 MB.
                      </p>
                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        disabled={pdfSaving}
                        className={`${PRIMARY_BTN} mt-5 disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        <Upload size={15} aria-hidden="true" />
                        {pdfSaving ? "Saving PDF..." : "Choose PDF"}
                      </button>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-[#e6dabd]/75">
                      PDFs are saved only in this browser and are not sent to a server.
                    </p>

                    {pdfError && (
                      <p role="alert" className="mt-3 rounded-xl border border-red-300/25 bg-red-400/10 px-4 py-3 text-sm text-red-100">
                        {pdfError}
                      </p>
                    )}
                    {pdfNotice && !pdfError && (
                      <p role="status" aria-live="polite" className="mt-3 rounded-xl border border-emerald-300/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
                        {pdfNotice}
                      </p>
                    )}

                    <div className="mt-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className={LABEL}>SAVED DOCUMENTS</h3>
                        <span className="text-sm text-[#e6dabd]">
                          {pdfDocuments.length} {pdfDocuments.length === 1 ? "PDF" : "PDFs"}
                        </span>
                      </div>

                      {pdfLoading ? (
                        <p role="status" className="mt-4 text-sm text-[#e6dabd]">Loading saved PDFs...</p>
                      ) : pdfDocuments.length === 0 ? (
                        <div className="ua-tile mt-3 rounded-2xl border border-amber-200/15 p-5 text-center">
                          <FileText className="mx-auto text-amber-200/70" size={24} aria-hidden="true" />
                          <p className="mt-3 text-sm font-medium text-amber-100">No PDFs uploaded yet</p>
                          <p className="mt-1 text-sm text-[#e6dabd]">Your saved PDFs will appear here.</p>
                        </div>
                      ) : (
                        <ul className="mt-3 space-y-3">
                          {pdfDocuments.map((documentInfo) => (
                            <li key={documentInfo.id} className="ua-tile flex flex-wrap items-center gap-3 rounded-2xl p-4">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
                                <FileText size={18} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="break-all text-sm font-semibold text-amber-100" title={documentInfo.name}>
                                  {documentInfo.name}
                                </p>
                                <p className="mt-1 text-xs text-[#e6dabd]">
                                  {formatFileSize(documentInfo.size)} · {formatUploadDate(documentInfo.uploadedAt)}
                                </p>
                              </div>
                              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                                <button
                                  type="button"
                                  onClick={() => void downloadPdf(documentInfo)}
                                  disabled={pdfActionId === documentInfo.id}
                                  aria-label={`Download ${documentInfo.name}`}
                                  className={`${SMALL_BTN} border-amber-200/25 text-amber-100 hover:border-amber-300/70 disabled:opacity-50`}
                                >
                                  <Download size={13} aria-hidden="true" />
                                  DOWNLOAD
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deletePdf(documentInfo)}
                                  disabled={pdfActionId === documentInfo.id}
                                  aria-label={`Remove ${documentInfo.name}`}
                                  className={`${SMALL_BTN} border-red-300/25 bg-red-400/5 text-red-100 hover:border-red-300/70 disabled:opacity-50`}
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                  REMOVE
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </section>
                )}

                {tab === "activity" && (
                  <div>
                    <h2 className={TITLE}>Recent Activity</h2>

                    <ol className="relative mt-5 space-y-3 pl-10">
                      <span
                        aria-hidden="true"
                        className="ua-line absolute bottom-4 left-3 top-4 w-px bg-gradient-to-b from-emerald-300/70 via-amber-300/60 to-transparent"
                      />
                      {ACTIVITY.map((item, i) => (
                        <li
                          key={item.title}
                          className="ua-swap relative"
                          style={{ "--d": `${i * 0.14}s` }}
                        >
                          <span
                            className={`absolute -left-10 top-1/2 -mt-3 flex h-6 w-6 items-center justify-center rounded-full border bg-[#0b1f1b] text-[13px] ${
                              item.tone === "done"
                                ? "border-emerald-300/60 text-emerald-200"
                                : "ua-pending border-amber-300/70 text-amber-100"
                            }`}
                          >
                            {item.tone === "done" ? "✓" : "•"}
                          </span>

                          <div className="ua-tile px-4 py-3">
                            <p className="text-sm text-[#e6dabd]">{item.title}</p>
                            <p className="mt-0.5 text-sm text-[#e6dabd]">{item.meta}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {tab === "security" && (
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="ua-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/40 bg-amber-300/10 text-amber-300">
                        <ShieldCheck size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className={TITLE}>Security</h2>
                        <p className="text-sm font-medium leading-5 text-[#f1e9d6]">Update your password.</p>
                      </div>
                    </div>

                    {notice ? (
                      <div className="ua-swap mt-8">
                        <p className="text-sm text-emerald-200">{notice}</p>
                        <button type="button" onClick={clearSecurity} className={`${GHOST_BTN} mt-4`}>
                          Start again
                        </button>
                      </div>
                    ) : (
                      <>
                        <Ask
                          key={resetKey}
                          steps={PASSWORD_STEPS.map((s) => ({ ...s, type: reveal ? "text" : "password" }))}
                          values={passwords}
                          onChange={updatePassword}
                          onDone={submitSecurity}
                          doneLabel="Update Password"
                          onCancel={clearSecurity}
                        />
                        <div className="mt-4">
                          <Toggle checked={reveal} onChange={(e) => setReveal(e.target.checked)}>
                            Show passwords
                          </Toggle>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </Box>
          </div>
        </section>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-2 text-[13px] tracking-[2px] text-[#e6dabd]">
          <span>© 2026 LEMORA VANAM</span>
          <span className="text-amber-300" aria-hidden="true">✧</span>
          <span>{currentPlan}</span>
        </footer>
      </div>
    </main>
  );
}

export default memo(UserAccount);