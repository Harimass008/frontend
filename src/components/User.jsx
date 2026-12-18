import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

/* ======================================================================
   1. SETTINGS
   ====================================================================== */

// Page that opens after a successful login / signup. Change to your route.
const NEXT_PAGE = "/dashboard";

/* Backend
   Set USE_MOCK = false once your backend is ready.
   Expected endpoints (POST, JSON):
     /login            { email, password, remember }  -> 200 on valid credentials, 401 on invalid
     /register         { name, email, phone, password }
     /forgot-password  { email }
   Errors: respond with { "message": "..." } and it is shown under the form.
   The session should be an httpOnly cookie set by the server (fetch uses credentials: "include"). */
const API_BASE = "/api";
const USE_MOCK = true;
// Dev-only test account for the mock. Visible in the browser bundle - never use real credentials here.
const MOCK_LOGIN = { email: "demo@lemoravanam.com", password: "Demo@1234" };

const GLOW = 520;    // cursor light size (px)
const SMOOTH = 0.1;  // how softly the cursor light follows
const TILT_SMOOTH = 0.07; // how softly the 3D scene / card follow the mouse

const FONT_HEAD = "'Cinzel', serif";
const FONT_BODY = "'Cormorant Garamond', serif";

// Logo image (src/assets/logo.png). If it can't load, the old ✦ symbol is shown instead.
const LOGO_SRC = logo;

/* ======================================================================
   2. API
   ====================================================================== */

async function callApi(path, body) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    if (
      path === "/login" &&
      (body.email.trim().toLowerCase() !== MOCK_LOGIN.email || body.password !== MOCK_LOGIN.password)
    ) {
      throw new Error("Invalid email or password.");
    }
    return { ok: true };
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.message || (res.status === 401 ? "Invalid email or password." : "Something went wrong. Please try again.")
    );
  }
  return data;
}

// Picks the endpoint and request body for the active tab
function buildRequest(tab, d, remember) {
  const email = d.email.trim().toLowerCase();
  if (tab === "forgot") return { path: "/forgot-password", body: { email } };
  if (tab === "register") {
    return { path: "/register", body: { name: d.name.trim(), email, phone: d.phone.trim(), password: d.password } };
  }
  return { path: "/login", body: { email, password: d.password, remember } };
}

/* ======================================================================
   3. STYLES
   ====================================================================== */

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* Classes used for motion control:
   .amb      = looping / ambient animation (switched off for reduced motion, paused when the tab is hidden)
   .amb-hide = purely decorative effect (hidden for reduced motion)
   .paused   = set on <main> while the browser tab is hidden
   .p3       = keeps children in real 3D space (transform-style: preserve-3d) */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap");

/* ---- UI motion ---- */
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes reveal  { from { opacity: 0; transform: translateY(40px) scale(.95) } to { opacity: 1; transform: none } }
@keyframes leave   { to { opacity: 0; transform: translateY(-14px) scale(1.04) } }
@keyframes rise    { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes shake   { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-7px) } 40% { transform: translateX(7px) }
                     60% { transform: translateX(-4px) } 80% { transform: translateX(4px) } }
@keyframes nudge   { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-4px) } 75% { transform: translateX(4px) } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes letter  { from { opacity: 0; transform: translateY(18px) rotateX(70deg) } to { opacity: 1; transform: none } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes spin-slow { from { transform: translate(-50%,-50%) rotate(0) } to { transform: translate(-50%,-50%) rotate(360deg) } }
@keyframes step      { from { opacity: 0; transform: translateY(28px) scale(.97) } to { opacity: 1; transform: none } }
@keyframes pulse     { from { transform: translate(-50%,-50%) scale(.35); opacity: .7 } to { transform: translate(-50%,-50%) scale(1.5); opacity: 0 } }
@keyframes orbit     { from { transform: rotate(0) translateX(var(--r)) } to { transform: rotate(360deg) translateX(var(--r)) } }
@keyframes shoot     { 0% { transform: rotate(24deg) translateX(0); opacity: 0 } 3% { opacity: 1 } 14%,100% { transform: rotate(24deg) translateX(70vw); opacity: 0 } }
@keyframes portal    { from { transform: translate(-50%,-50%) scale(0); opacity: 1 } to { transform: translate(-50%,-50%) scale(14); opacity: 0 } }
@keyframes shine     { 0%,60% { transform: translateX(-120%) skewX(-20deg) } 100% { transform: translateX(420%) skewX(-20deg) } }

/* ---- logo ---- */
@keyframes logoFlip  { 0% { opacity: 0; transform: rotateY(-180deg) scale(.5) }
                       55% { opacity: 1; transform: rotateY(18deg) scale(1.1) }
                       80% { transform: rotateY(-6deg) scale(.98) }
                       100% { opacity: 1; transform: rotateY(0) scale(1) } }
@keyframes logoFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
@keyframes logoSpin  { to { transform: rotate(360deg) } }
@keyframes logoShine { 0%,45% { background-position: 0% 0 } 100% { background-position: 100% 0 } }

/* ---- 3D scene motion ---- */
@keyframes bob      { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-26px) } }
@keyframes spin3d   { from { transform: rotateX(-16deg) rotateY(0) } to { transform: rotateX(-16deg) rotateY(360deg) } }
@keyframes tumble   { from { transform: rotateX(0) rotateY(0) } to { transform: rotateX(360deg) rotateY(360deg) } }
@keyframes grid     { from { background-position: 0 0 } to { background-position: 0 64px } }
@keyframes sunpulse { 0%,100% { opacity: .7; scale: 1 } 50% { opacity: 1; scale: 1.12 } }

.rings circle { transform-origin: center; }
.rings circle:nth-child(2) { stroke-dasharray: 90 18; animation: spin 30s linear infinite reverse; }
.foot button { transition: transform .25s ease, color .25s ease; }
.foot button:hover { transform: translateY(-2px); }

/* ---- logo: centred above the title, big, flips in ---- */
.logo-stage { display: flex; justify-content: center; margin: 0 auto 14px; perspective: 800px; }
.logo-float { position: relative; display: grid; place-items: center; }
.logo-flip  { position: relative; transform-style: preserve-3d; cursor: pointer;
              animation: logoFlip 1.1s cubic-bezier(.2,.8,.2,1) both; }
.logo-img   { display: block; width: clamp(110px, 24vw, 170px); height: auto; max-height: 22vh;
              object-fit: contain; user-select: none; -webkit-user-drag: none;
              filter: drop-shadow(0 6px 18px rgba(255,200,90,.45)); }
.logo-halo  { position: absolute; inset: -18%; border-radius: 50%; z-index: -1; pointer-events: none;
              background: radial-gradient(circle, rgba(255,214,120,.38) 0%, rgba(255,200,90,.12) 45%, transparent 70%); }

/* light sweeping across the logo shape only */
.logo-flip::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,.85) 50%, transparent 58%);
  background-size: 300% 100%;
  -webkit-mask: var(--logo-mask) center / contain no-repeat;
          mask: var(--logo-mask) center / contain no-repeat;
  animation: logoShine 4.2s ease-in-out 1.6s infinite;
}
/* two dashed rings turning around the logo, each carrying a glowing dot */
.logo-orbit { position: absolute; inset: -14%; border-radius: 50%; z-index: -1; pointer-events: none;
              border: 1px dashed rgba(255,214,120,.28); }
.logo-orbit::before { content: ""; position: absolute; left: 50%; top: 0; width: 7px; height: 7px; border-radius: 50%;
              transform: translate(-50%,-50%); background: #ffe29a; box-shadow: 0 0 12px 4px rgba(255,200,90,.6); }
.logo-orbit2 { inset: -28%; border-style: dotted; border-color: rgba(255,214,120,.2); }
.logo-orbit2::before { width: 5px; height: 5px; top: 50%; left: 100%; }

/* ---- 3D scene ---- */
.scene { perspective: 1100px; perspective-origin: 50% 42%; }
.world { will-change: transform; }
.p3 { transform-style: preserve-3d; }

/* moving perspective floor */
.floor {
  position: absolute; left: -60%; width: 220%; top: 50%; height: 150%;
  transform-origin: 50% 0; transform: rotateX(72deg);
  background-image:
    linear-gradient(rgba(241,200,100,.38) 1px, transparent 1px),
    linear-gradient(90deg, rgba(241,200,100,.38) 1px, transparent 1px);
  background-size: 64px 64px;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 55%, transparent 100%);
  animation: grid 3.2s linear infinite;
}

/* glowing triangle: gold fill + dark inner cut-out = outlined triangle (flat, spins in 3D) */
.tri { position: relative; width: 110px; height: 100px; }
.tri i { position: absolute; clip-path: polygon(50% 0, 0 100%, 100% 100%); }
.tri i:nth-child(1) {
  inset: 0;
  background: linear-gradient(180deg, #fff3c4 0%, #e0a73a 55%, #9a6d1f 100%);
  opacity: .9;
  filter: drop-shadow(0 0 10px rgba(255,200,90,.5));
}
.tri i:nth-child(2) {
  inset: 26px 20px 9px;
  background: linear-gradient(180deg, rgba(10,36,29,.92), rgba(5,18,14,.96));
}

/* glass cube with glowing edges */
.cube { position: relative; width: 60px; height: 60px; }
.cube i {
  position: absolute; inset: 0;
  border: 1px solid rgba(252,211,77,.7);
  background: linear-gradient(135deg, rgba(252,211,77,.16), rgba(252,211,77,.02));
  box-shadow: inset 0 0 14px rgba(252,211,77,.25);
}
.cube i:nth-child(1) { transform: translateZ(30px); }
.cube i:nth-child(2) { transform: rotateY(90deg)  translateZ(30px); }
.cube i:nth-child(3) { transform: rotateY(180deg) translateZ(30px); }
.cube i:nth-child(4) { transform: rotateY(270deg) translateZ(30px); }
.cube i:nth-child(5) { transform: rotateX(90deg)  translateZ(30px); }
.cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(30px); }

/* gyroscope: three great circles forming a sphere */
.gyro { position: relative; width: 460px; height: 460px; }
.gyro i {
  position: absolute; inset: 0; border-radius: 50%;
  border: 1px solid rgba(252,211,77,.32);
  box-shadow: 0 0 18px rgba(252,211,77,.12), inset 0 0 18px rgba(252,211,77,.08);
}
.gyro i:nth-child(1) { transform: rotateY(0deg); }
.gyro i:nth-child(2) { transform: rotateY(60deg); }
.gyro i:nth-child(3) { transform: rotateY(120deg); }

@media (max-height: 640px) {
  .emblem, .kicker { display: none; }
  .gate h1 { margin-top: 0; }
}

/* save battery: nothing loops while the tab is hidden */
.paused .amb, .paused .amb-hide, .paused .amb-hide *, .paused .logo-flip::after { animation-play-state: paused !important }

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .amb { animation: none !important; }
  .logo-flip::after { animation: none !important; }
  .amb-hide { display: none !important; }
}
`;
// Created once, so React never rebuilds it
const STYLE_TAG = <style>{css}</style>;

/* "backwards" (not "both") so the element returns to its normal style after the
   animation - otherwise the finished animation keeps overriding hover transforms. */
const rise = (delay) => ({ animation: `rise .7s ease ${delay}s backwards` });

const GLOW_STYLE = {
  width: GLOW,
  height: GLOW,
  background: "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)",
};

// Background: deep emerald night (no image) - the 3D scene is drawn on top
const SCENE_BG = "radial-gradient(ellipse at 50% 38%, #123b2f 0%, #08201a 42%, #030a08 100%)";
const SUN_STYLE = {
  background: "radial-gradient(circle, rgba(255,214,120,.5), rgba(255,170,60,.12) 45%, transparent 70%)",
  animation: "sunpulse 8s ease-in-out infinite",
};

// Gives the heading a thick golden 3D extrusion
const TITLE_3D = {
  perspective: 600,
  fontFamily: FONT_HEAD,
  textShadow:
    "0 1px 0 #b8862b, 0 2px 0 #a27421, 0 3px 0 #8a621b, 0 4px 0 #725115, 0 10px 16px rgba(0,0,0,.65)",
};

/* ======================================================================
   4. STATIC DATA
   ====================================================================== */

// fireflies: loop forever (fewer on small screens, paused when the tab is hidden)
const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 9 + (i % 7) * 1.5,
  delay: (i % 8) * 0.9,
  extra: i >= 6,
}));

/* Floating 3D objects.
   left/top = position (%), z = depth (px, negative = further away), k = scale,
   spin / bob = seconds per rotation / float, extra = hidden on small screens */
const SOLIDS = [
  { kind: "triangle", left: "14%", top: "30%", z: -120, k: 1.25, spin: 28, bob: 7, delay: 0 },
  { kind: "triangle", left: "78%", top: "22%", z: -260, k: 1.6, spin: 36, bob: 9, delay: -3 },
  { kind: "triangle", left: "68%", top: "60%", z: 60, k: 0.7, spin: 22, bob: 6, delay: -2, extra: true },
  { kind: "triangle", left: "6%", top: "64%", z: -40, k: 0.6, spin: 24, bob: 8, delay: -5, extra: true },
  { kind: "cube", left: "86%", top: "72%", z: -80, k: 0.9, spin: 20, bob: 8, delay: -1 },
  { kind: "cube", left: "24%", top: "10%", z: -200, k: 0.7, spin: 26, bob: 10, delay: -4, extra: true },
  { kind: "cube", left: "42%", top: "80%", z: 100, k: 0.5, spin: 18, bob: 7, delay: -6, extra: true },
];

const RULES = [
  ["8+ characters", (v) => v.length >= 8],
  ["Upper & lower", (v) => /[A-Z]/.test(v) && /[a-z]/.test(v)],
  ["Number", (v) => /\d/.test(v)],
  ["Symbol", (v) => /[^A-Za-z0-9]/.test(v)],
];
const STRENGTH_COLORS = ["bg-white/10", "bg-red-400", "bg-amber-400", "bg-lime-400", "bg-emerald-400"];
const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];

const VALIDATE = {
  name: (v) => (v.trim().length < 2 ? "Enter your full name" : ""),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Enter a valid email address"),
  phone: (v) => (v.replace(/\D/g, "").length >= 10 ? "" : "Enter a valid phone number"),
  password: (v, tab) =>
    tab === "login" ? (v ? "" : "Enter your password") : v.length >= 8 ? "" : "Use at least 8 characters",
  confirmPassword: (v, _tab, d) => (v === d.password ? "" : "Passwords do not match"),
};

const FIELDS = {
  login: [
    { label: "Email Address", name: "email", type: "email", placeholder: "Enter your email", auto: "email" },
    { label: "Password", name: "password", type: "password", placeholder: "Enter your password", auto: "current-password" },
  ],
  register: [
    { label: "Full Name", name: "name", type: "text", placeholder: "Enter your full name", auto: "name" },
    { label: "Email Address", name: "email", type: "email", placeholder: "Enter your email", auto: "email" },
    { label: "Phone Number", name: "phone", type: "tel", placeholder: "Enter your phone number", auto: "tel" },
    { label: "Password", name: "password", type: "password", placeholder: "Create a password", auto: "new-password" },
    { label: "Confirm Password", name: "confirmPassword", type: "password", placeholder: "Confirm your password", auto: "new-password" },
  ],
  forgot: [
    { label: "Email Address", name: "email", type: "email", placeholder: "Enter your registered email", auto: "email" },
  ],
};

const CONTENT = {
  login: { title: "Welcome Back", description: "Continue your journey into the ancient world.", button: "ENTER THE KINGDOM" },
  register: { title: "Create Account", description: "Begin your journey into a world of timeless wonders.", button: "CREATE MY ACCOUNT" },
  forgot: { title: "Forgot Password?", description: "Enter your registered email to receive a password reset link.", button: "SEND RESET LINK" },
};

// The question asked for each field
const QUESTIONS = {
  login: { email: "Who goes there?", password: "Speak your secret word" },
  register: {
    name: "What shall we call you?",
    email: "Where can we reach you?",
    phone: "Your phone number?",
    password: "Choose a secret word",
    confirmPassword: "Say it once more",
  },
  forgot: { email: "Where shall we send the key?" },
};

/* ======================================================================
   5. HOOKS
   ====================================================================== */

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* Soft light that follows the mouse. Only transform and opacity change, and the
   animation loop stops once the light has caught up. */
function useCursorGlow(mainRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, glow = glowRef.current;
    if (!main || !glow) return;
    const rings = main.querySelector(".rings");
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotionQuery?.matches) return;

    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, seen = false;
    const tick = () => {
      x += (tx - x) * SMOOTH;
      y += (ty - y) * SMOOTH;
      glow.style.transform = `translate3d(${x - GLOW / 2}px, ${y - GLOW / 2}px, 0)`;
      if (rings) rings.style.translate = `${(main.clientWidth / 2 - x) * 0.04}px ${(main.clientHeight / 2 - y) * 0.04}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = main.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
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

/* 3D parallax: the whole scene turns a little with the mouse (depth effect) and
   the login card tilts the other way. Writes straight to the DOM, no React renders. */
function useParallax(mainRef, worldRef, tiltRef) {
  useEffect(() => {
    const main = mainRef.current, world = worldRef.current, tilt = tiltRef.current;
    if (!main || !world || !tilt) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotionQuery?.matches) return;

    let raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    const tick = () => {
      x += (tx - x) * TILT_SMOOTH;
      y += (ty - y) * TILT_SMOOTH;
      world.style.transform =
        `translate3d(${(-x * 22).toFixed(1)}px, ${(-y * 12).toFixed(1)}px, 0) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      tilt.style.transform = `rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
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
  }, [mainRef, worldRef, tiltRef]);
}

/* Shrinks the whole layout just enough to fit the screen, whatever its size.
   When a phone keyboard opens we stop shrinking and let the page scroll instead. */
function useFitScreen(mainRef, fitRef) {
  useEffect(() => {
    const main = mainRef.current, box = fitRef.current;
    if (!main || !box) return;
    let full = 0, width = 0;
    const fit = () => {
      if (width !== window.innerWidth) { width = window.innerWidth; full = 0; }
      full = Math.max(full, main.clientHeight);
      const keyboard =
        window.matchMedia("(pointer: coarse)").matches &&
        document.activeElement?.tagName === "INPUT" &&
        main.clientHeight < full * 0.75;
      main.style.overflowY = keyboard ? "auto" : "hidden";
      main.style.alignItems = keyboard ? "flex-start" : "center";
      const scale = keyboard
        ? 1
        : Math.min(1, (main.clientHeight - 16) / box.offsetHeight, main.clientWidth / box.offsetWidth);
      box.style.transform = scale < 1 ? `scale(${scale})` : "";
    };
    const ro = new ResizeObserver(fit); // also fires when the tab or error messages change the height
    ro.observe(main);
    ro.observe(box);
    return () => ro.disconnect();
  }, [mainRef, fitRef]);
}

/* Pauses every looping animation while the browser tab is hidden */
function usePauseWhenHidden(mainRef) {
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const sync = () => el.classList.toggle("paused", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [mainRef]);
}

/* Button gently follows the cursor (mouse only, off for reduced motion) */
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
   6. EFFECT HELPERS
   ====================================================================== */

/* Gold ring + petals when something succeeds */
function goldBurst(x, y) {
  if (reducedMotionQuery?.matches) return;
  const ring = document.createElement("span");
  Object.assign(ring.style, {
    position: "fixed", left: `${x - 10}px`, top: `${y - 10}px`, width: "20px", height: "20px",
    borderRadius: "9999px", border: "1.5px solid #f2c66d", pointerEvents: "none", zIndex: "9999",
  });
  document.body.appendChild(ring);
  ring.animate(
    [{ transform: "scale(.3)", opacity: 0.9 }, { transform: "scale(6)", opacity: 0 }],
    { duration: 800, easing: "cubic-bezier(.2,.8,.2,1)" }
  ).onfinish = () => ring.remove();

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dist = 70 + Math.random() * 60;
    const el = document.createElement("span");
    Object.assign(el.style, {
      position: "fixed", left: `${x - 2}px`, top: `${y - 5}px`, width: "4px", height: "10px",
      borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%",
      background: "linear-gradient(#fff3c4,#c58a2c)", pointerEvents: "none", zIndex: "9999",
    });
    document.body.appendChild(el);
    const rot = (a * 180) / Math.PI + 90;
    el.animate(
      [
        { transform: `rotate(${rot}deg) translate(0,0)`, opacity: 1 },
        { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) rotate(${rot}deg) scale(.3)`, opacity: 0 },
      ],
      { duration: 800 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.2,1)" }
    ).onfinish = () => el.remove();
  }
}

/* A tiny spark rises from the answer line on each keystroke (removes itself) */
function typeSpark(input) {
  if (reducedMotionQuery?.matches) return;
  const r = input.getBoundingClientRect();
  const spread = Math.min(r.width * 0.7, 40 + input.value.length * 12);
  const el = document.createElement("span");
  Object.assign(el.style, {
    position: "fixed", left: `${r.left + r.width / 2 + (Math.random() - 0.5) * spread}px`, top: `${r.bottom - 3}px`,
    width: "5px", height: "5px", borderRadius: "9999px", background: "#ffe29a",
    boxShadow: "0 0 10px 3px rgba(255,200,90,.7)", pointerEvents: "none", zIndex: "9999",
  });
  document.body.appendChild(el);
  el.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${(Math.random() - 0.5) * 40}px, ${-30 - Math.random() * 40}px) scale(0)`, opacity: 0 },
    ],
    { duration: 700, easing: "ease-out" }
  ).onfinish = () => el.remove();
}

/* ======================================================================
   7. COMPONENTS
   ====================================================================== */

/* ---- 3D background ---- */

// One floating, spinning solid (triangle or cube). Three nested layers:
// position/depth  ->  up-down float  ->  spin
const Solid = memo(function Solid({ kind, left, top, z, k, spin, bob, delay = 0, extra }) {
  const isCube = kind === "cube";
  return (
    <div
      className={`p3 absolute ${extra ? "hidden md:block" : ""}`}
      style={{ left, top, transform: `translateZ(${z}px) scale(${k})` }}
    >
      <div className="p3 amb" style={{ animation: `bob ${bob}s ease-in-out ${delay}s infinite` }}>
        <div
          className={`p3 amb ${isCube ? "cube" : "tri"}`}
          style={{ animation: `${isCube ? "tumble" : "spin3d"} ${spin}s linear ${delay}s infinite` }}
        >
          {Array.from({ length: isCube ? 6 : 2 }, (_, i) => <i key={i} />)}
        </div>
      </div>
    </div>
  );
});

// Whole background: emerald night, golden sun, moving floor, gyroscope and solids
const Scene3D = memo(function Scene3D({ worldRef }) {
  return (
    <div
      className="scene pointer-events-none absolute inset-0 -z-20 overflow-hidden"
      style={{ background: SCENE_BG }}
      aria-hidden="true"
    >
      {/* sun glow on the horizon */}
      <div
        className="amb absolute left-1/2 top-[34%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={SUN_STYLE}
      />

      <div ref={worldRef} className="world p3 absolute inset-0">
        <div className="floor amb" />

        {/* gyroscope sphere behind the card */}
        <div
          className="p3 absolute left-1/2 top-1/2 h-[460px] w-[460px]"
          style={{ transform: "translate3d(-50%, -50%, -300px)" }}
        >
          <div className="gyro p3 amb" style={{ animation: "tumble 55s linear infinite" }}>
            <i /><i /><i />
          </div>
        </div>

        {SOLIDS.map((s, i) => <Solid key={i} {...s} />)}
      </div>
    </div>
  );
});

/* ---- Form pieces ---- */

// Words stay together (so the title wraps nicely), letters animate in one by one
const AnimatedTitle = memo(function AnimatedTitle({ text }) {
  const { lang } = useLang();
  const display = translateText(text, lang);
  let n = 0;
  return (
    <>
      {String(display).split(" ").map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {splitGraphemes(word).map((ch) => (
              <span
                key={n}
                className="inline-block"
                style={{ animation: `letter .45s cubic-bezier(.2,.8,.2,1) ${0.08 + n++ * 0.012}s backwards` }}
              >
                {ch}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </>
  );
});

const Strength = memo(function Strength({ password }) {
  const passed = RULES.map(([, test]) => test(password));
  const score = passed.filter(Boolean).length;
  return (
    <div className="mt-2" style={{ animation: "rise .4s ease backwards" }}>
      <span className="sr-only" role="status">
        Password strength: {STRENGTH_LABELS[score] || "none"}
      </span>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`h-1 flex-1 rounded-full transition-all duration-500 ${score >= n ? STRENGTH_COLORS[score] : "bg-white/10"}`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {RULES.map(([label], i) => (
          <span
            key={label}
            className={`rounded-full border px-2 py-0.5 text-xs transition-all duration-300 ${
              passed[i]
                ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                : "border-white/10 text-stone-400"
            }`}
          >
            {passed[i] ? "✓ " : ""}
            {label}
          </span>
        ))}
        <span className="ml-auto text-xs tracking-wider text-amber-100/70" aria-hidden="true">
          {STRENGTH_LABELS[score]}
        </span>
      </div>
    </div>
  );
});

/* One large, borderless answer line */
const Answer = memo(function Answer({
  field, value, error, showPw, capsOn, matchHint, onChange, onBlur, onTogglePw, onCaps, children,
}) {
  const isPw = field.type === "password";
  const isEmail = field.type === "email";
  const errId = `${field.name}-err`;
  return (
    <div className="group/field">
      <label htmlFor={field.name} className="sr-only">{field.label}</label>
      <div className="relative">
        <input
          id={field.name}
          name={field.name}
          type={isPw && showPw ? "text" : field.type}
          inputMode={field.type === "tel" ? "tel" : undefined}
          autoComplete={field.auto}
          autoCapitalize={isEmail ? "none" : undefined}
          spellCheck={isEmail || isPw ? false : undefined}
          placeholder="type here…"
          value={value}
          onChange={onChange}
          onInput={(e) => typeSpark(e.target)}
          onBlur={onBlur}
          onKeyUp={isPw ? onCaps : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          style={error ? { animation: "nudge .35s ease" } : undefined}
          className="h-14 w-full rounded-none border-0 bg-transparent px-12 text-center text-xl text-white caret-amber-300 outline-none placeholder:text-stone-300/40 sm:text-3xl"
        />
        {isPw && (
          <button
            type="button"
            onClick={onTogglePw}
            aria-label={showPw ? "Hide password" : "Show password"}
            aria-pressed={showPw}
            className={`absolute right-1 top-1/2 -translate-y-1/2 border-0 bg-transparent text-xs tracking-wider text-amber-200/80 transition hover:text-white ${FOCUS}`}
          >
            {showPw ? "HIDE" : "SHOW"}
          </button>
        )}
        <span className={`absolute bottom-0 left-0 right-0 h-px ${error ? "bg-red-400/70" : "bg-amber-200/30"}`} />
        <span className="absolute bottom-0 left-0 right-0 h-[2px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-amber-300 to-transparent transition-transform duration-700 group-focus-within/field:scale-x-100" />
      </div>

      <div aria-live="polite" className="min-h-[1.5rem] pt-2 text-sm">
        {error ? (
          <p id={errId} className="m-0 text-red-300" style={{ animation: "rise .3s ease backwards" }}>{error}</p>
        ) : capsOn && isPw ? (
          <p className="m-0 text-amber-300">Caps Lock is on</p>
        ) : matchHint ? (
          <p className="m-0 text-emerald-300" style={{ animation: "pop .35s ease backwards" }}>✓ Passwords match</p>
        ) : null}
      </div>

      {children}
    </div>
  );
});

/* ======================================================================
   8. PAGE
   ====================================================================== */

/* Logo: flips in on load, flips again when the tab changes (login / register / forgot)
   and every time the cursor touches it. Floats gently while idle. */
const BrandLogo = memo(function BrandLogo({ tab }) {
  const [failed, setFailed] = useState(false);
  const [spin, setSpin] = useState(0);
  const [flipping, setFlipping] = useState(true);

  const reflip = () => {
    if (flipping) return;
    setFlipping(true);
    setSpin((n) => n + 1);
  };

  return (
    <div className="emblem logo-stage" onPointerEnter={reflip}>
      <div className="logo-float amb" style={{ animation: "logoFloat 5s ease-in-out 1.2s infinite" }}>
        <span aria-hidden="true" className="logo-halo amb" style={{ animation: "sunpulse 4s ease-in-out infinite" }} />
        <span aria-hidden="true" className="logo-orbit amb" style={{ animation: "logoSpin 16s linear infinite" }} />
        <span aria-hidden="true" className="logo-orbit logo-orbit2 amb" style={{ animation: "logoSpin 26s linear infinite reverse" }} />
        <div
          key={`${tab}-${spin}`}
          className="logo-flip"
          style={{ "--logo-mask": `url(${LOGO_SRC})` }}
          onAnimationEnd={(e) => e.target === e.currentTarget && setFlipping(false)}
        >
          {failed ? (
            <span aria-hidden="true" className="text-6xl text-amber-300">✦</span>
          ) : (
            <img
              src={LOGO_SRC}
              alt="Lemora Vanam logo"
              className="logo-img"
              draggable={false}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
});

export default function User() {
  /* ---- refs ---- */
  const mainRef = useRef(null);
  const glowRef = useRef(null);
  const fitRef = useRef(null);
  const worldRef = useRef(null);
  const tiltRef = useRef(null);
  const formRef = useRef(null);
  const timer = useRef(0);
  const shakeTimer = useRef(0);
  const mounted = useRef(false);
  const alive = useRef(true);
  const magnet = useMagnet();
  const navigate = useNavigate();

  useCursorGlow(mainRef, glowRef);
  useParallax(mainRef, worldRef, tiltRef);
  usePauseWhenHidden(mainRef);
  useFitScreen(mainRef, fitRef);

  /* ---- state ---- */
  const [activeTab, setActiveTab] = useState("login");
  const [step, setStep] = useState(0);
  // Demo credentials are pre-filled only while USE_MOCK is true
  const [formData, setFormData] = useState({
    name: "",
    email: USE_MOCK ? MOCK_LOGIN.email : "",
    phone: "",
    password: USE_MOCK ? MOCK_LOGIN.password : "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [success, setSuccess] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [remember, setRemember] = useState(true);
  const [shaking, setShaking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [rip, setRip] = useState(null);
  const [apiError, setApiError] = useState("");

  /* ---- lifecycle ---- */
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      clearTimeout(shakeTimer.current);
    };
  }, []);

  // focus the answer line on every new question (not on first load)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    formRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [activeTab, step]);

  /* ---- validation ---- */
  const errors = useMemo(() => {
    const out = {};
    for (const f of FIELDS[activeTab]) {
      const msg = VALIDATE[f.name](formData[f.name], activeTab, formData);
      if (msg) out[f.name] = msg;
    }
    return out;
  }, [formData, activeTab]);

  /* ---- handlers ---- */
  const handleChange = useCallback((e) => {
    const { name } = e.target;
    let { value } = e.target;
    if (name === "phone") value = value.replace(/[^\d+\s-]/g, "");
    setFormData((d) => ({ ...d, [name]: value }));
    setApiError("");
  }, []);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched((t) => (t[name] ? t : { ...t, [name]: true }));
    if (name.toLowerCase().includes("password")) setCapsOn(false); // the warning belongs to the focused field
  }, []);

  const togglePw = useCallback(() => setShowPw((v) => !v), []);
  const onCaps = useCallback((e) => setCapsOn(e.getModifierState?.("CapsLock") ?? false), []);

  const shake = useCallback(() => {
    setShaking(true);
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShaking(false), 480);
  }, []);

  const switchTab = useCallback((tab) => {
    clearTimeout(timer.current);
    setActiveTab(tab);
    setStep(0);
    setTouched({});
    setSubmitted(false);
    setSuccess("");
    setStatus("idle");
    setShowPw(false);
    setCapsOn(false);
    setLeaving(false);
    setApiError("");
    setFormData((d) => ({
      ...d,
      password: tab === "login" && USE_MOCK ? MOCK_LOGIN.password : "",
      confirmPassword: "",
    }));
  }, []);

  const goTo = (i) => {
    setStep(i);
    setSubmitted(false);
    setShowPw(false);
    setCapsOn(false);
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading" || status === "done") return;
    setSuccess("");
    setApiError("");
    const list = FIELDS[activeTab];
    const current = list[step].name;

    if (errors[current]) {
      setSubmitted(true);
      shake();
      formRef.current?.querySelector("input[id]")?.focus();
      return;
    }
    if (step < list.length - 1) {
      goTo(step + 1);
      return;
    }
    // last question: if an earlier answer is no longer valid, go back to it
    const bad = list.findIndex((f) => errors[f.name]);
    if (bad !== -1) {
      goTo(bad);
      setSubmitted(true);
      return;
    }

    // where the success burst starts (measured now, the event is gone after the await)
    const br = e.currentTarget.querySelector('button[type="submit"]')?.getBoundingClientRect();

    const { path, body } = buildRequest(activeTab, formData, remember);
    setStatus("loading");
    try {
      await callApi(path, body); // throws if the credentials are wrong / request fails
    } catch (err) {
      if (!alive.current) return;
      setStatus("idle");
      setApiError(err.message || "Something went wrong. Please try again.");
      shake();
      return; // stay on this page - never redirect on a failed verification
    }
    if (!alive.current) return;

    setStatus("done");
    if (br) goldBurst(br.left + br.width / 2, br.top + br.height / 2);

    if (activeTab === "forgot") {
      setSuccess("If this email is registered, a password reset link has been sent.");
      timer.current = setTimeout(() => alive.current && setStatus("idle"), 2200);
    } else {
      setSuccess(activeTab === "register" ? "Account created. Opening your dashboard…" : "Credentials verified. Opening your dashboard…");
      // show the tick, fade the card out, then open the dashboard
      timer.current = setTimeout(() => {
        if (!alive.current) return;
        setLeaving(true);
        timer.current = setTimeout(() => navigate(NEXT_PAGE), 250);
      }, 300);
    }
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  /* ---- derived values ---- */
  const fields = FIELDS[activeTab];
  const field = fields[step];
  const value = formData[field.name];
  const error = touched[field.name] || submitted ? errors[field.name] : "";
  const last = step === fields.length - 1;
  const question = QUESTIONS[activeTab][field.name];
  const busy = status !== "idle";

  /* ---- render ---- */
  return (
    <main
      ref={mainRef}
      className="fx fixed inset-0 isolate flex items-center justify-center overflow-hidden bg-black text-left"
    >
      {STYLE_TAG}

      {/* Background: animated 3D scene (no image) */}
      <Scene3D worldRef={worldRef} />

      {/* vignette keeps the text readable without a box */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(3,12,10,.45)_0%,rgba(0,0,0,.15)_55%,rgba(0,0,0,.6)_100%)]" />

      {/* Fireflies (loop; fewer on small screens) */}
      <div className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PARTICLES.map(({ left, dur, delay, extra }, i) => (
          <span
            key={i}
            className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] ${extra ? "hidden md:block" : ""}`}
            style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s infinite both` }}
          />
        ))}
      </div>

      {/* Shooting stars */}
      <div className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {[["8%", "5%", 2], ["22%", "55%", 6.5]].map(([top, left, delay]) => (
          <span
            key={delay}
            className="absolute h-px w-32 bg-gradient-to-r from-transparent to-amber-100 opacity-0"
            style={{ top, left, animation: `shoot 9s ease-in ${delay}s infinite` }}
          />
        ))}
      </div>

      {/* Soft light that follows the cursor */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0 transition-opacity duration-500"
        style={GLOW_STYLE}
      />

      {leaving && (
        <span
          aria-hidden="true"
          className="amb-hide pointer-events-none absolute left-1/2 top-1/2 z-10 h-40 w-40 rounded-full"
          style={{
            background: "radial-gradient(circle, #fff3c4 0%, rgba(255,200,90,.7) 35%, transparent 70%)",
            animation: "portal .6s ease-in forwards",
          }}
        />
      )}

      <div ref={fitRef} className="fit w-full max-w-xl shrink-0 px-6" style={{ perspective: 1200 }}>
        {/* tilts in 3D with the mouse (see useParallax) */}
        <div ref={tiltRef} className="tilt p3">
          <div
            className="gate relative text-center [text-shadow:0_1px_8px_rgba(0,0,0,.6)]"
            style={{ animation: leaving ? "leave .35s ease-in forwards" : "reveal .5s cubic-bezier(.2,.8,.2,1) backwards" }}
          >
            {/* slowly turning rings behind everything */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              fill="none"
              stroke="currentColor"
              className="rings amb pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[620px] max-w-none text-amber-200/15"
              style={{ transform: "translate(-50%,-50%)", animation: "spin-slow 60s linear infinite" }}
            >
              <circle cx="100" cy="100" r="96" strokeDasharray="1 6" />
              <circle cx="100" cy="100" r="84" strokeWidth=".4" />
            </svg>

            {/* two lights circling the rings */}
            {[[260, 14, "0s"], [300, 22, "-9s"]].map(([r, dur, delay]) => (
              <span
                key={r}
                aria-hidden="true"
                className="amb-hide pointer-events-none absolute left-1/2 top-1/2 -z-10 -ml-1 -mt-1 h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_14px_5px_rgba(255,200,90,.55)]"
                style={{ "--r": `${r}px`, animation: `orbit ${dur}s linear ${delay} infinite` }}
              />
            ))}

            {/* ring of light each time the question changes */}
            <span
              key={`p-${activeTab}-${step}`}
              aria-hidden="true"
              className="amb-hide pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] rounded-full border border-solid border-amber-300/60 opacity-0"
              style={{ animation: "pulse 1.1s ease-out" }}
            />

            {/* LOGO */}
            <BrandLogo tab={activeTab} />
            <p className="kicker m-0 text-xs tracking-[4px] text-amber-200 sm:text-sm" style={{ fontFamily: FONT_HEAD, ...rise(0.25) }}>
              THE ANCIENT KINGDOM · {CONTENT[activeTab].title.toUpperCase()}
            </p>

            {/* progress: one diamond per question */}
            {fields.length > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3" role="img" aria-label={`Question ${step + 1} of ${fields.length}`}>
                {fields.map((f, i) => (
                  <span
                    key={f.name}
                    className={`h-2 w-2 rotate-45 border border-solid border-amber-300 transition-all duration-500 ${
                      i <= step ? "bg-amber-300 shadow-[0_0_10px_2px_rgba(252,211,77,.55)]" : "bg-transparent opacity-40"
                    } ${i === step ? "scale-150" : ""}`}
                  />
                ))}
              </div>
            )}

            <form id="auth-panel" ref={formRef} onSubmit={handleSubmit} noValidate style={shaking ? { animation: "shake .45s ease" } : undefined}>
              {/* each question slides in on its own */}
              <div key={`${activeTab}-${step}`} style={{ animation: "step .6s cubic-bezier(.2,.8,.2,1) backwards" }}>
                <h1
                  className="mb-5 mt-6 text-[clamp(1.7rem,6vw,2.75rem)] font-bold leading-tight tracking-wide text-[#f5e7c8]"
                  style={TITLE_3D}
                >
                  <span className="sr-only">{question}</span>
                  <span aria-hidden="true">
                    <AnimatedTitle text={question} />
                  </span>
                </h1>

                {/* helps password managers match the password to the email */}
                {activeTab === "login" && field.name === "password" && (
                  <input type="email" name="username" autoComplete="username" value={formData.email} readOnly hidden />
                )}

                <Answer
                  field={field}
                  value={value}
                  error={error}
                  showPw={showPw}
                  capsOn={capsOn}
                  matchHint={field.name === "confirmPassword" && !!value && !errors.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onTogglePw={togglePw}
                  onCaps={onCaps}
                >
                  {activeTab === "register" && field.name === "password" && value && <Strength password={value} />}
                </Answer>
              </div>

              {activeTab === "login" && last && (
                <label className="mt-1 inline-flex cursor-pointer select-none items-center gap-2 text-sm text-amber-100" style={rise(0.2)}>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-amber-300" />
                  Remember me
                </label>
              )}

              {apiError && (
                <p role="alert" className="mb-0 mt-3 text-base text-red-300" style={{ animation: "rise .3s ease backwards" }}>
                  {apiError}
                </p>
              )}
              {success && (
                <p key={success} role="status" className="mb-0 mt-3 text-base text-green-300" style={{ animation: "pop .5s ease backwards" }}>
                  {success}
                </p>
              )}

              <div className="mx-auto mt-5 max-w-[300px]">
                {/* Submit: magnetic wrapper + glow, ripple, spinner, success tick */}
                <div
                  ref={magnet.ref}
                  onPointerMove={magnet.onPointerMove}
                  onPointerLeave={magnet.onPointerLeave}
                  className="submit transition-transform duration-200 ease-out"
                  style={{ transform: "translate(var(--bx, 0px), var(--by, 0px))", ...rise(0.4) }}
                >
                  <button
                    key={`b-${activeTab}`}
                    type="submit"
                    disabled={status === "loading"}
                    aria-busy={status === "loading"}
                    onPointerDown={onButtonDown}
                    className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden rounded-full border border-amber-100/70 [text-shadow:none] bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-sm font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]"
                    />

                    <span
                      aria-hidden="true"
                      className="amb-hide pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/35 blur-md"
                      style={{ animation: "shine 3.5s ease-in-out 1.5s infinite both" }}
                    />

                    {rip && (
                      <span
                        key={rip.k}
                        aria-hidden="true"
                        onAnimationEnd={clearRipple}
                        className="amb-hide pointer-events-none absolute h-72 w-72 rounded-full bg-white/60"
                        style={{ left: rip.x, top: rip.y, animation: "ripple .7s ease-out both" }}
                      />
                    )}

                    {status === "loading" && (
                      <span
                        aria-hidden="true"
                        className="relative h-5 w-5 rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]"
                        style={{ animation: "spin .7s linear infinite" }}
                      />
                    )}

                    {status === "done" && (
                      <svg
                        className="relative"
                        width="22" height="22" viewBox="0 0 24 24" fill="none"
                        stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                        aria-hidden="true"
                        style={{ animation: "pop .4s ease backwards" }}
                      >
                        <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                      </svg>
                    )}

                    {status === "idle" ? (
                      <span className="relative">{last ? CONTENT[activeTab].button : "CONTINUE →"}</span>
                    ) : (
                      <span className="sr-only">{status === "loading" ? "Please wait" : "Done"}</span>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* answers so far: tap one to change it */}
            <div className="mt-4 flex min-h-[1.75rem] flex-wrap items-center justify-center gap-2">
              {fields.slice(0, step).map((f, i) => (
                <button
                  key={f.name}
                  type="button"
                  disabled={busy}
                  onClick={() => goTo(i)}
                  aria-label={`Change ${f.label}`}
                  className={`max-w-full truncate rounded-full border border-solid border-amber-200/30 bg-black/30 px-3 py-1 text-sm text-amber-100 transition hover:-translate-y-0.5 hover:border-amber-300 ${FOCUS}`}
                  style={{ animation: "pop .4s ease backwards" }}
                >
                  {f.type === "password" ? "••••••" : formData[f.name]} ✎
                </button>
              ))}
            </div>

            <div key={`n-${activeTab}`} className="foot mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm" style={rise(0.5)}>
              {(activeTab === "login"
                ? [["register", "New here? Create account"], ["forgot", "Forgot password?"]]
                : [["login", "← Back to login"]]
              ).map(([tab, text]) => (
                <button
                  key={tab}
                  type="button"
                  disabled={status === "loading"}
                  onClick={() => switchTab(tab)}
                  className={`border-0 bg-transparent p-0 text-amber-200 underline underline-offset-4 hover:text-white ${FOCUS}`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}