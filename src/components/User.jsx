import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import loginBackground from "../assets/login.png";

/* ============================ Settings ============================ */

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

// Background auto zoom
const ZOOM_MIN = 1;
const ZOOM_MAX = 1.15;
const ZOOM_TIME = "10s";

// Background cursor zoom + pan
const BASE_SCALE = 1.1;
const ZOOM_RANGE = 0.1;
const PAN = 3;
const SMOOTH = 0.08;

const TILT = 7;   // card 3D tilt (deg)
const GLOW = 520; // cursor light size (px)

/* ============================== API ================================ */

async function callApi(path, body) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 900));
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
  const email = d.email.trim();
  if (tab === "forgot") return { path: "/forgot-password", body: { email } };
  if (tab === "register") {
    return { path: "/register", body: { name: d.name.trim(), email, phone: d.phone.trim(), password: d.password } };
  }
  return { path: "/login", body: { email, password: d.password, remember } };
}

/* ============================== Styles ============================= */

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* Classes used for motion control:
   .amb      = looping / ambient animation (switched off for reduced motion)
   .amb-hide = purely decorative effect (hidden for reduced motion) */
const css = `
@keyframes bg-zoom { from { transform: scale(${ZOOM_MIN}) } to { transform: scale(${ZOOM_MAX}) } }
@keyframes bg-in   { from { opacity: 0 } to { opacity: 1 } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes reveal  { from { opacity: 0; transform: translateY(40px) scale(.95) } to { opacity: 1; transform: none } }
@keyframes rise    { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes emblem-glow { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes sweep   { from { transform: translateX(-120%) } to { transform: translateX(320%) } }
@keyframes fieldIn { from { opacity: 0; transform: translateX(-18px) } to { opacity: 1; transform: none } }
@keyframes shake   { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-7px) } 40% { transform: translateX(7px) }
                     60% { transform: translateX(-4px) } 80% { transform: translateX(4px) } }
@keyframes nudge   { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-4px) } 75% { transform: translateX(4px) } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes bob     { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes letter  { from { opacity: 0; transform: translateY(18px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes twinkle { 0%,100% { opacity: 0; transform: scale(.4) } 50% { opacity: 1; transform: scale(1) } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes glowpulse { 0%,100% { box-shadow: 0 25px 80px rgba(0,0,0,.5), 0 0 0 rgba(223,183,109,0) }
                       50% { box-shadow: 0 25px 80px rgba(0,0,0,.5), 0 0 34px rgba(223,183,109,.55) } }

/* moving background orbs */
@keyframes drift1 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes drift2 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes drift3 { 0% { transform: translate(0,0) scale(.9) }  50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }
@keyframes drift4 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-18vw,18vh) scale(1.15) } 100% { transform: translate(12vw,8vh) scale(1.3) } }

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .amb { animation: none !important; }
  .amb-hide { display: none !important; }
}
`;
// Created once, so React never rebuilds it
const STYLE_TAG = <style>{css}</style>;

/* "backwards" (not "both") so the element returns to its normal style after the
   animation - otherwise the finished animation keeps overriding hover transforms. */
const rise = (delay) => ({ animation: `rise .7s ease ${delay}s backwards` });
const BG_ANIM = {
  animation: `bg-zoom ${ZOOM_TIME} ease-in-out infinite alternate, bg-in 1.2s ease backwards`,
};
const BG_LAYER_STYLE = { transform: `scale(${BASE_SCALE})` };
const GLOW_STYLE = {
  width: GLOW,
  height: GLOW,
  background: "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)",
};
const SPOTLIGHT_STYLE = {
  background: "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.13), transparent 60%)",
};

/* ============================ Static data ========================== */

// Background: dark gradient over the image + slowly drifting glow orbs
// (the last two orbs are hidden on small screens to keep phones smooth)
const BG_IMAGE = loginBackground;
const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.22)", anim: "drift1", dur: 22 },
  { left: "55%", top: "-5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
  { left: "10%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30, extra: true },
  { left: "60%", top: "58%", size: 520, color: "rgba(241,214,157,.18)", anim: "drift4", dur: 24, extra: true },
];

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
  extra: i >= 12,
}));

const SPARKLES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 29 + 8) % 96,
  top: (i * 47 + 5) % 94,
  size: 2 + (i % 3),
  dur: 2.5 + (i % 4) * 0.7,
  delay: i * 0.45,
}));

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
  login: { title: "Welcome Back", description: "Continue your journey into the ancient world.", button: "LOGIN TO ACCOUNT" },
  register: { title: "Create Account", description: "Begin your journey into a world of timeless wonders.", button: "CREATE MY ACCOUNT" },
  forgot: { title: "Forgot Password?", description: "Enter your registered email to receive a password reset link.", button: "SEND RESET LINK" },
};

const TABS = ["login", "register"];

/* ============================== Hooks ============================== */

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* One pointer loop: bg zoom/pan + card tilt + cursor light + card spotlight.
   Rects are cached (no layout reads while moving) and all writes happen in
   one requestAnimationFrame loop that stops when everything has settled. */
function usePointerFx(mainRef, bgRef, cardRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, bg = bgRef.current, card = cardRef.current, glow = glowRef.current;
    if (!main || !bg || !card || !glow) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotionQuery?.matches) return;

    const rest = { x: 0, y: 0, s: BASE_SCALE, rx: 0, ry: 0, gx: 0, gy: 0, go: 0 };
    const t = { ...rest }; // target
    const c = { ...rest }; // current
    let raf = 0, seen = false, mainRect = null, cardRect = null, mx = 0, my = 0;

    const invalidate = () => { mainRect = cardRect = null; };

    const tick = () => {
      let moving = false;
      for (const k in t) {
        const d = t[k] - c[k];
        c[k] += d * SMOOTH;
        if (Math.abs(d) > 0.002) moving = true;
      }
      bg.style.transform = `translate3d(${c.x.toFixed(3)}%, ${c.y.toFixed(3)}%, 0) scale(${c.s.toFixed(4)})`;
      card.style.transform = `perspective(1100px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      card.style.setProperty("--mx", `${mx.toFixed(0)}px`);
      card.style.setProperty("--my", `${my.toFixed(0)}px`);
      glow.style.transform = `translate3d(${(c.gx - GLOW / 2).toFixed(1)}px, ${(c.gy - GLOW / 2).toFixed(1)}px, 0)`;
      glow.style.opacity = c.go.toFixed(3);
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      mainRect ||= main.getBoundingClientRect();
      cardRect ||= card.getBoundingClientRect();
      const nx = ((e.clientX - mainRect.left) / mainRect.width - 0.5) * 2;
      const ny = ((e.clientY - mainRect.top) / mainRect.height - 0.5) * 2;
      const d = Math.min(1, Math.hypot(nx, ny));

      t.x = -nx * PAN;
      t.y = -ny * PAN;
      t.s = BASE_SCALE + ZOOM_RANGE * (1 - d);
      t.rx = -ny * TILT;
      t.ry = nx * TILT;
      t.gx = e.clientX - mainRect.left;
      t.gy = e.clientY - mainRect.top;
      t.go = 1;
      if (!seen) { c.gx = t.gx; c.gy = t.gy; seen = true; }

      mx = e.clientX - cardRect.left; // spotlight position inside the card
      my = e.clientY - cardRect.top;
      start();
    };
    const onLeave = () => { Object.assign(t, rest); seen = false; start(); };

    // The card changes size when tabs switch, so measure again when that happens
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidate) : null;
    ro?.observe(card);

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [mainRef, bgRef, cardRef, glowRef]);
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

/* ============================ Components =========================== */

const AnimatedTitle = memo(function AnimatedTitle({ text }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className="inline-block"
          style={{ animation: `letter .6s cubic-bezier(.2,.8,.2,1) ${0.3 + i * 0.045}s backwards` }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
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
            className={`rounded-full border px-2 py-0.5 text-[10px] transition-all duration-300 ${
              passed[i]
                ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                : "border-white/10 text-stone-400"
            }`}
          >
            {passed[i] ? "✓ " : ""}
            {label}
          </span>
        ))}
        <span className="ml-auto text-[10px] tracking-widest text-amber-100/70" aria-hidden="true">
          {STRENGTH_LABELS[score]}
        </span>
      </div>
    </div>
  );
});

/* Only the field that changed re-renders (stable callbacks + memo) */
const Field = memo(function Field({
  field, index, value, error, valid, showPw, capsOn, matchHint, onChange, onBlur, onTogglePw, onCaps, children,
}) {
  const isPw = field.type === "password";
  const errId = `${field.name}-err`;
  return (
    <div className="group/field" style={{ animation: `fieldIn .55s ease ${0.1 + index * 0.1}s backwards` }}>
      <label
        htmlFor={field.name}
        className="mb-2 block text-xs tracking-wider text-amber-100 transition-all duration-300 group-focus-within/field:translate-x-1 group-focus-within/field:text-amber-300"
      >
        {field.label}
      </label>

      <div className="relative">
        <input
          id={field.name}
          name={field.name}
          type={isPw && showPw ? "text" : field.type}
          inputMode={field.type === "tel" ? "tel" : undefined}
          autoComplete={field.auto}
          placeholder={field.placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          onKeyUp={isPw ? onCaps : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          style={error ? { animation: "nudge .35s ease" } : undefined}
          className={`h-12 w-full rounded-sm border bg-white/[0.06] pl-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-stone-400/60 focus:bg-white/[0.09] ${
            error
              ? "border-red-400/70 focus:border-red-300 focus:shadow-[0_0_15px_rgba(248,113,113,0.2)]"
              : "border-amber-200/30 focus:border-amber-300 focus:shadow-[0_0_15px_rgba(223,183,109,0.15)]"
          } ${isPw ? "pr-12" : "pr-10"}`}
        />

        {isPw ? (
          <button
            type="button"
            onClick={onTogglePw}
            aria-label={showPw ? "Hide password" : "Show password"}
            aria-pressed={showPw}
            className={`absolute right-3 top-1/2 -translate-y-1/2 text-amber-200/70 transition duration-300 hover:scale-110 hover:text-amber-300 ${FOCUS}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <path d="M3 3l18 18" style={{ strokeDasharray: 30, strokeDashoffset: showPw ? 30 : 0, transition: "stroke-dashoffset .3s" }} />
            </svg>
          </button>
        ) : (
          valid && (
            <span
              aria-hidden="true"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-emerald-300"
              style={{ animation: "pop .35s ease backwards" }}
            >
              ✓
            </span>
          )
        )}

        <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-gradient-to-r from-transparent via-amber-300 to-transparent transition-transform duration-500 group-focus-within/field:scale-x-100" />
      </div>

      <div aria-live="polite">
        {error && (
          <p id={errId} className="mt-1.5 text-[11px] text-red-300" style={{ animation: "rise .3s ease backwards" }}>
            {error}
          </p>
        )}
        {!error && matchHint && (
          <p className="mt-1.5 text-[11px] text-emerald-300" style={{ animation: "rise .3s ease backwards" }}>
            Passwords match
          </p>
        )}
        {isPw && capsOn && (
          <p className="mt-1.5 text-[11px] text-amber-300" style={{ animation: "rise .3s ease backwards" }}>
            Caps Lock is on
          </p>
        )}
      </div>

      {children}
    </div>
  );
});

/* ============================== Page =============================== */

export default function User() {
  const mainRef = useRef(null);
  const bgRef = useRef(null);
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const formRef = useRef(null);
  const timer = useRef(0);
  const shakeTimer = useRef(0);
  const mounted = useRef(false);
  const alive = useRef(true);
  const magnet = useMagnet();
  const navigate = useNavigate();

  usePointerFx(mainRef, bgRef, cardRef, glowRef);

  const [activeTab, setActiveTab] = useState("login");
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
  const [rip, setRip] = useState(null);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      clearTimeout(shakeTimer.current);
    };
  }, []);

  // focus the first field after switching tabs (not on first load)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    formRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [activeTab]);

  const errors = useMemo(() => {
    const out = {};
    for (const f of FIELDS[activeTab]) {
      const msg = VALIDATE[f.name](formData[f.name], activeTab, formData);
      if (msg) out[f.name] = msg;
    }
    return out;
  }, [formData, activeTab]);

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
    setTouched({});
    setSubmitted(false);
    setSuccess("");
    setStatus("idle");
    setShowPw(false);
    setApiError("");
    setFormData((d) => ({
      ...d,
      password: tab === "login" && USE_MOCK ? MOCK_LOGIN.password : "",
      confirmPassword: "",
    }));
  }, []);

  const onTabKey = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = activeTab === "login" ? "register" : "login";
    switchTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading" || status === "done") return;
    setSuccess("");
    setApiError("");
    setSubmitted(true);

    const firstBad = Object.keys(errors)[0];
    if (firstBad) {
      shake();
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }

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
    if (activeTab === "forgot") {
      setSuccess("If this email is registered, a password reset link has been sent.");
      timer.current = setTimeout(() => alive.current && setStatus("idle"), 2200);
    } else {
      setSuccess(activeTab === "register" ? "Account created. Opening your dashboard…" : "Credentials verified. Opening your dashboard…");
      // let the tick show for a moment, then open the dashboard
      timer.current = setTimeout(() => navigate(NEXT_PAGE), 1000);
    }
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  const fields = FIELDS[activeTab];
  const isTabbed = activeTab !== "forgot";

  return (
    <main
      ref={mainRef}
      className="fx relative isolate flex min-h-screen w-full max-w-full items-center justify-center overflow-hidden bg-black px-4 py-10"
    >
      {STYLE_TAG}

      {/* Background: OUTER = cursor zoom + pan, INNER = image auto zoom + drifting orbs */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden will-change-transform"
        style={BG_LAYER_STYLE}
        aria-hidden="true"
      >
        <div
          className="amb h-full w-full will-change-transform"
          style={{
            backgroundImage: `linear-gradient(rgba(5, 13, 11, 0.35), rgba(5, 13, 11, 0.55)), url(${BG_IMAGE})`,
            backgroundSize: "cover",
            backgroundPosition: "center center",
            backgroundRepeat: "no-repeat",
            ...BG_ANIM,
          }}
        />

        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`amb absolute rounded-full will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: `radial-gradient(circle, ${o.color}, transparent 68%)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </div>

      {/* lighter dark overlay so the moving background stays visible */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-black/15" />

      {/* Floating particles (play once; fewer on small screens) */}
      <div className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PARTICLES.map(({ left, dur, delay, extra }, i) => (
          <span
            key={i}
            className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform ${extra ? "hidden md:block" : ""}`}
            style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s 1 both` }}
          />
        ))}
      </div>

      {/* Soft light that follows the cursor */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0 will-change-transform"
        style={GLOW_STYLE}
      />

      {/* tilt wrapper (JS) -> bob wrapper (CSS) -> card (entry animation) */}
      <div ref={cardRef} className="mx-auto w-full min-w-0 max-w-[460px] will-change-transform">
        <div className="amb" style={{ animation: "bob 7s ease-in-out 1.5s infinite" }}>
          <div
            className="relative overflow-hidden rounded-sm p-px"
            style={{ animation: "reveal .9s cubic-bezier(.2,.8,.2,1) backwards" }}
          >
            {/* glass frame: soft gold edge instead of the rotating light */}
            <span
              aria-hidden="true"
              className="amb pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(145deg, rgba(241,214,157,.65) 0%, rgba(241,214,157,.10) 30%, rgba(241,214,157,.06) 68%, rgba(241,214,157,.55) 100%)",
              }}
            />

            <section
              className="group/card relative overflow-hidden rounded-sm bg-[linear-gradient(160deg,rgba(10,28,24,0.55)_0%,rgba(8,20,17,0.30)_45%,rgba(10,28,24,0.55)_100%)] px-6 py-9 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-10"
              style={status === "done" ? { animation: "glowpulse 1.4s ease-in-out 1" } : undefined}
            >
              {/* glass highlights + corner brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/70 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-amber-300/60"
              />
              {/* spotlight that follows the cursor inside the card */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                style={SPOTLIGHT_STYLE}
              />

              {SPARKLES.map((s, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="amb-hide pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
                  style={{
                    left: `${s.left}%`,
                    top: `${s.top}%`,
                    width: s.size,
                    height: s.size,
                    animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
                  }}
                />
              ))}

              <span
                aria-hidden="true"
                className="amb pointer-events-none absolute left-0 top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-amber-200 to-transparent [animation:sweep_4s_ease-in-out_1s_infinite]"
              />

              {/* Header */}
              <header className="relative mb-7 text-center">
                {/* emblem: rotation + a separate pulsing glow (cheaper than animating text-shadow) */}
                <span
                  aria-hidden="true"
                  className="amb relative mb-3 inline-block text-3xl text-amber-300"
                  style={{ animation: "emblem 6s ease-in-out infinite" }}
                >
                  ✦
                  <span
                    className="amb absolute inset-0 text-amber-300 blur-[6px]"
                    style={{ animation: "emblem-glow 6s ease-in-out infinite" }}
                  >
                    ✦
                  </span>
                </span>

                <p className="text-[10px] tracking-[5px] text-amber-200" style={rise(0.25)}>
                  THE ANCIENT KINGDOM
                </p>

                <h1
                  key={`t-${activeTab}`}
                  className="mt-4 font-serif text-3xl text-[#f5e7c8] sm:text-4xl fx-text-hero"
                  style={{ perspective: 600 }}
                >
                  <span className="sr-only">{CONTENT[activeTab].title}</span>
                  <span aria-hidden="true">
                    <AnimatedTitle text={CONTENT[activeTab].title} />
                  </span>
                </h1>

                <p key={`d-${activeTab}`} className="mt-3 text-xs leading-6 text-stone-300" style={rise(0.7)}>
                  {CONTENT[activeTab].description}
                </p>

                <div className="mt-6 flex items-center justify-center gap-4 text-amber-300" aria-hidden="true">
                  <span className="h-px w-16 origin-right bg-amber-300/50" style={{ animation: "grow .8s ease .6s backwards" }} />
                  <span style={{ animation: "pop .6s ease .8s backwards" }}>✧</span>
                  <span className="h-px w-16 origin-left bg-amber-300/50" style={{ animation: "grow .8s ease .6s backwards" }} />
                </div>
              </header>

              {/* Tabs with sliding indicator */}
              {isTabbed && (
                <div
                  role="tablist"
                  aria-label="Account"
                  onKeyDown={onTabKey}
                  className="relative mb-8 grid grid-cols-2 border border-amber-200/30 p-1"
                  style={rise(0.55)}
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] bg-gradient-to-r from-[#e8b84a] to-[#ffe29a] transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)]"
                    style={{ transform: activeTab === "register" ? "translateX(100%)" : "translateX(0)" }}
                  />
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      id={`tab-${tab}`}
                      role="tab"
                      aria-selected={activeTab === tab}
                      aria-controls="auth-panel"
                      tabIndex={activeTab === tab ? 0 : -1}
                      type="button"
                      onClick={() => switchTab(tab)}
                      className={`relative z-10 py-3 text-xs tracking-[2px] transition-colors duration-300 ${FOCUS} ${
                        activeTab === tab ? "font-bold text-[#1a1305]" : "text-amber-100 hover:text-white"
                      }`}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}

              {/* Form */}
              <form
                id="auth-panel"
                ref={formRef}
                role={isTabbed ? "tabpanel" : undefined}
                aria-labelledby={isTabbed ? `tab-${activeTab}` : undefined}
                onSubmit={handleSubmit}
                noValidate
                className="relative space-y-5"
                style={shaking ? { animation: "shake .45s ease" } : undefined}
              >
                {fields.map((field, i) => {
                  const name = field.name;
                  const show = touched[name] || submitted;
                  const value = formData[name];
                  return (
                    <Field
                      key={`${activeTab}-${name}`}
                      field={field}
                      index={i}
                      value={value}
                      error={show ? errors[name] : ""}
                      valid={!!value && !errors[name]}
                      showPw={showPw}
                      capsOn={capsOn}
                      matchHint={name === "confirmPassword" && !!value && !errors[name]}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      onTogglePw={togglePw}
                      onCaps={onCaps}
                    >
                      {activeTab === "register" && name === "password" && value && <Strength password={value} />}
                    </Field>
                  );
                })}

                {activeTab === "login" && (
                  <div
                    className="flex items-center justify-between"
                    style={{ animation: "fieldIn .55s ease .35s backwards" }}
                  >
                    <label className="group/check flex cursor-pointer select-none items-center gap-2 text-xs text-amber-100">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="peer sr-only"
                      />
                      <span className="flex h-4 w-4 items-center justify-center rounded-sm border border-amber-200/50 text-[10px] text-transparent transition-all duration-300 peer-checked:border-amber-300 peer-checked:bg-amber-300 peer-checked:text-[#18241c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300 group-hover/check:border-amber-300">
                        ✓
                      </span>
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => switchTab("forgot")}
                      className={`text-xs text-amber-200 transition hover:-translate-x-0.5 hover:text-white ${FOCUS}`}
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {apiError && (
                  <p
                    role="alert"
                    className="border border-red-400/40 bg-red-400/10 px-3 py-2 text-xs leading-6 text-red-200"
                    style={{ animation: "rise .3s ease backwards" }}
                  >
                    {apiError}
                  </p>
                )}

                {success && (
                  <p key={success} role="status" className="text-xs leading-6 text-green-300" style={{ animation: "pop .5s ease backwards" }}>
                    {success}
                  </p>
                )}

                {/* Submit: magnetic wrapper + glow, ripple, spinner, success tick */}
                <div
                  ref={magnet.ref}
                  onPointerMove={magnet.onPointerMove}
                  onPointerLeave={magnet.onPointerLeave}
                  className="transition-transform duration-200 ease-out"
                  style={{ transform: "translate(var(--bx, 0px), var(--by, 0px))", ...rise(0.4) }}
                >
                  <button
                    key={`b-${activeTab}`}
                    type="submit"
                    disabled={status === "loading"}
                    aria-busy={status === "loading"}
                    onPointerDown={onButtonDown}
                    className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]"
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
                      <span className="relative">{CONTENT[activeTab].button}</span>
                    ) : (
                      <span className="sr-only">{status === "loading" ? "Please wait" : "Done"}</span>
                    )}
                  </button>
                </div>
              </form>

              {/* Bottom navigation */}
              <div key={`n-${activeTab}`} className="relative mt-7 text-center text-xs text-stone-300" style={rise(0.5)}>
                {activeTab === "login" && (
                  <>
                    Don't have an account?
                    <button type="button" onClick={() => switchTab("register")} className={`ml-2 text-amber-200 underline underline-offset-4 transition hover:text-white ${FOCUS}`}>
                      Register
                    </button>
                  </>
                )}
                {activeTab === "register" && (
                  <>
                    Already have an account?
                    <button type="button" onClick={() => switchTab("login")} className={`ml-2 text-amber-200 underline underline-offset-4 transition hover:text-white ${FOCUS}`}>
                      Login
                    </button>
                  </>
                )}
                {activeTab === "forgot" && (
                  <button type="button" onClick={() => switchTab("login")} className={`text-amber-200 underline underline-offset-4 transition hover:text-white ${FOCUS}`}>
                    ← Back to Login
                  </button>
                )}
              </div>

              <footer className="relative mt-8 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70" style={rise(0.9)}>
                <span className="text-amber-300" aria-hidden="true">✧</span>
                YOUR JOURNEY BEGINS HERE
                <span className="text-amber-300" aria-hidden="true">✧</span>
              </footer>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}