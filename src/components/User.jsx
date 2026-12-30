import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import AnimatedButton from "./ui/AnimatedButton";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

const NEXT_PAGE = "/dashboard";
const API_BASE = "/api";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const USE_MOCK = true; // set false once the backend is ready
const MOCK = { email: "demo@lemoravanam.com", password: "Demo@1234" }; // dev only

async function callApi(path, body) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    if (path === "/login" && (body.email !== MOCK.email || body.password !== MOCK.password))
      throw new Error("Invalid email or password.");
    return;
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
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || (res.status === 401 ? "Invalid email or password." : "Something went wrong. Please try again."));
  }
}

// name: [label, type, autocomplete]
const F = {
  name: ["Full Name", "text", "name"],
  email: ["Email Address", "email", "email"],
  phone: ["Phone Number", "tel", "tel"],
  password: ["Password", "password", "current-password"],
  confirmPassword: ["Confirm Password", "password", "new-password"],
};

const TABS = {
  login: { title: "Welcome Back", button: "Enter the Kingdom", path: "/login", fields: ["email", "password"] },
  register: { title: "Create Account", button: "Create My Account", path: "/register", fields: ["name", "email", "phone", "password", "confirmPassword"] },
  forgot: { title: "Forgot Password?", button: "Send Reset Link", path: "/forgot-password", fields: ["email"] },
};

function validate(key, d, tab) {
  const v = d[key];
  if (key === "name") return v.trim().length < 2 ? "Enter your full name" : "";
  if (key === "email") return /^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Enter a valid email address";
  if (key === "phone") return v.replace(/\D/g, "").length >= 10 ? "" : "Enter a valid phone number";
  if (key === "confirmPassword") return v === d.password ? "" : "Passwords do not match";
  if (tab === "login") return v ? "" : "Enter your password";
  return v.length >= 8 ? "" : "Use at least 8 characters";
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap');
@keyframes uf-fall { from { translate: 0 -10vh; rotate: 0deg } 50% { translate: 8vw 50vh } to { translate: -3vw 112vh; rotate: 540deg } }
@keyframes uf-glow { 50% { opacity: .15; translate: 18px -26px } }
.uf-leaf { position:absolute; top:0; width:18px; height:11px; border-radius:100% 0; animation: uf-fall linear infinite }
.uf-fly  { position:absolute; width:5px; height:5px; border-radius:99px; background:#fde082; box-shadow:0 0 14px 4px rgba(253,224,130,.6); animation: uf-glow 5s ease-in-out infinite }
.uf-rip { position:absolute; width:20px; height:20px; margin:-10px; border-radius:50%; pointer-events:none; border:2px solid #fdf0cd; box-shadow:0 0 14px #e5bb72, inset 0 0 14px #e5bb72; animation: uf-rip 1.4s ease-out forwards }
@keyframes uf-rip { to { transform:scale(28); opacity:0 } }
@media (prefers-reduced-motion: reduce) { .uf-leaf, .uf-rip { display:none } .uf-fly { animation:none } }
`;

// Water ripple where the glass card is touched
const ripple = (e) => {
  const card = e.currentTarget;
  const box = card.getBoundingClientRect();
  const ring = document.createElement("i");
  ring.className = "uf-rip";
  ring.setAttribute("aria-hidden", "true");
  ring.style.left = `${e.clientX - box.left}px`;
  ring.style.top = `${e.clientY - box.top}px`;
  ring.onanimationend = () => ring.remove();
  card.appendChild(ring);
};

const LINK = "text-[#e5bb72] underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-[#e5bb72] disabled:opacity-60";

/* moonlit forest: hills, fireflies and falling leaves */
function Forest() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-[#020812] to-[#12392f]">
      <span className="absolute right-[10%] top-[8%] h-20 w-20 rounded-full bg-[#dde8ff] shadow-[0_0_80px_30px_rgba(205,225,255,.25)]" />
      <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[45vh] w-full">
        <path fill="#14433a" d="M0 170 Q200 90 420 160 T820 140 T1200 130 V300 H0Z" />
        {[40, 130, 210, 330, 470, 560, 700, 790, 900, 1010, 1090, 1170].map((x, i) => (
          <path key={x} fill="#0b2c27" d={`M${x} ${110 + (i % 3) * 30} l34 110 h-68Z`} />
        ))}
        <path fill="#041713" d="M0 240 Q300 180 600 245 T1200 225 V300 H0Z" />
      </svg>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={`l${i}`} className="uf-leaf" style={{ left: `${(i * 83) % 100}%`, background: ["#8fbf6a", "#e5bb72", "#4f9a6b"][i % 3], animationDuration: `${11 + (i % 5) * 2}s`, animationDelay: `-${i * 1.7}s` }} />
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <span key={`f${i}`} className="uf-fly" style={{ left: `${(i * 57) % 100}%`, top: `${40 + ((i * 29) % 55)}%`, animationDelay: `-${i * 0.6}s` }} />
      ))}
    </div>
  );
}

/* "or" divider + Google's official button */
function GoogleAuth({ tab, lang, disabled, onCredential, onError }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);

  // Google's button needs a pixel width (max 400), so follow the card's width
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.min(400, Math.floor(entry.contentRect.width))));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  // No client ID: test button in dev, nothing in production
  if (!GOOGLE_CLIENT_ID && !import.meta.env.DEV) return null;

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3 text-sm text-[#f2ecdd]/70">
        <span className="h-px flex-1 bg-[#e5bb72]/30" />
        or
        <span className="h-px flex-1 bg-[#e5bb72]/30" />
      </div>
      <div ref={box} inert={disabled} className={`mt-4 flex min-h-11 justify-center [color-scheme:light] ${disabled ? "opacity-60" : ""}`}>
        {!GOOGLE_CLIENT_ID ? (
          <button type="button" onClick={() => onCredential("mock-credential")} className="h-11 w-full rounded-full border border-[#e5bb72]/50 text-sm">
            Google sign-in (test mode)
          </button>
        ) : (
          width > 0 && (
            <GoogleOAuthProvider key={lang} clientId={GOOGLE_CLIENT_ID} locale={lang}>
              <GoogleLogin
                onSuccess={(res) => onCredential(res.credential)}
                onError={() => onError("Google sign-in failed. Please try again.")}
                text={tab === "register" ? "signup_with" : "signin_with"}
                theme="filled_black"
                shape="pill"
                size="large"
                width={width}
              />
            </GoogleOAuthProvider>
          )
        )}
      </div>
    </div>
  );
}

export default function User() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const [tab, setTab] = useState("login");
  const [data, setData] = useState({
    name: "", phone: "", confirmPassword: "",
    email: USE_MOCK ? MOCK.email : "",
    password: USE_MOCK ? MOCK.password : "",
  });
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState({});
  const [caps, setCaps] = useState(false);
  const [remember, setRemember] = useState(true);

  const { title, button, path, fields } = TABS[tab];
  const score = [data.password.length >= 8, /[a-z]/.test(data.password) && /[A-Z]/.test(data.password), /\d/.test(data.password), /[^A-Za-z0-9]/.test(data.password)].filter(Boolean).length;

  const switchTab = (next) => {
    setTab(next);
    setError("");
    setErrors({});
    setShowPw({});
    setCaps(false);
    setSuccess("");
    setData((d) => ({ ...d, password: next === "login" && USE_MOCK ? MOCK.password : "", confirmPassword: "" }));
  };

  const openDashboard = () => {
    setSuccess("Success. Opening your dashboard…");
    setTimeout(() => navigate(NEXT_PAGE), 600);
  };

  const onGoogle = async (credential) => {
    if (busy) return;
    setSuccess("");
    setError("");
    setErrors({});
    setBusy(true);
    try {
      await callApi("/auth/google", { credential, remember });
    } catch (err) {
      setBusy(false);
      return setError(err.message);
    }
    openDashboard();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setSuccess("");
    setError("");

    const found = Object.fromEntries(fields.map((f) => [f, validate(f, data, tab)]).filter(([, msg]) => msg));
    setErrors(found);
    const bad = Object.keys(found)[0];
    if (bad) return e.currentTarget.elements.namedItem(bad)?.focus();

    const email = data.email.trim().toLowerCase();
    const body =
      tab === "login" ? { email, password: data.password, remember }
      : tab === "register" ? { name: data.name.trim(), email, phone: data.phone.trim(), password: data.password }
      : { email };

    setBusy(true);
    try {
      await callApi(path, body);
    } catch (err) {
      setBusy(false);
      return setError(err.message);
    }
    if (tab === "forgot") {
      setBusy(false);
      return setSuccess("If this email is registered, a password reset link has been sent.");
    }
    openDashboard();
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 isolate overflow-y-auto text-center text-[#f2ecdd]">
        <style>{css}</style>
        <Forest />

        <div className="mx-auto grid min-h-full max-w-5xl grid-cols-1 content-center items-center gap-8 px-4 py-8 sm:px-6 md:grid-cols-2">
          <motion.div initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }} className="flex justify-center">
            <motion.img src={logo} alt="Lemora Vanam logo" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="max-h-[22vh] w-40 object-contain drop-shadow-[0_0_30px_rgba(229,187,114,.55)] md:max-h-[50vh] md:w-72" />
          </motion.div>

          <div onPointerDown={ripple} className="relative mx-auto w-full min-w-0 max-w-md overflow-hidden rounded-[3rem_0.75rem] border border-white/25 bg-white/10 p-5 shadow-[inset_0_1px_20px_rgba(255,255,255,.13),0_20px_50px_rgba(0,0,0,.5)] backdrop-blur-xl sm:p-9">
            <h1 className="break-words text-3xl font-bold text-[#fdf0cd] sm:text-4xl" style={{ fontFamily: "'Fraunces', serif" }}>
              {translateText(title, lang)}
            </h1>

            <form onSubmit={onSubmit} noValidate className="mt-6">
              <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 text-left">
                {fields.map((key) => {
                  const [label, type, auto] = F[key];
                  const isPw = type === "password";
                  return (
                    <div key={key}>
                      <label htmlFor={key} className="block text-sm">{label}</label>
                      <div className="relative">
                        <input
                          id={key}
                          name={key}
                          type={isPw && showPw[key] ? "text" : type}
                          autoComplete={isPw && tab === "register" ? "new-password" : auto}
                          value={data[key]}
                          onChange={(e) => {
                            const v = key === "phone" ? e.target.value.replace(/[^\d+\s-]/g, "") : e.target.value;
                            setData((d) => ({ ...d, [key]: v }));
                            setErrors((x) => ({ ...x, [key]: "" }));
                            setError("");
                          }}
                          onKeyUp={(e) => isPw && setCaps(e.getModifierState?.("CapsLock") ?? false)}
                          aria-invalid={!!errors[key]}
                          aria-describedby={errors[key] ? `${key}-error` : undefined}
                          className="h-11 w-full border-b-2 border-[#e5bb72]/40 bg-transparent pr-12 text-lg text-white outline-none transition-colors focus:border-[#e5bb72] aria-invalid:border-red-300"
                        />
                        {isPw && (
                          <button type="button" onClick={() => setShowPw((s) => ({ ...s, [key]: !s[key] }))} className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-[#e5bb72]">
                            {showPw[key] ? "Hide" : "Show"}
                          </button>
                        )}
                      </div>
                      {errors[key] && <p id={`${key}-error`} role="alert" className="mt-1 text-sm text-red-300">{errors[key]}</p>}
                      {tab === "register" && key === "password" && data.password && (
                        <p className="mt-1 text-sm">Strength: {["Weak", "Weak", "Fair", "Good", "Strong"][score]}</p>
                      )}
                    </div>
                  );
                })}
              </motion.div>
              {caps && <p className="mt-2 text-sm text-amber-300">Caps Lock is on</p>}

              {error && <p role="alert" className="mt-3 text-red-300">{error}</p>}
              {success && <p role="status" className="mt-3 text-emerald-300">{success}</p>}

              {tab === "login" && (
                <label className="mt-3 inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#e5bb72]" />
                  Remember me
                </label>
              )}

              <AnimatedButton type="submit" disabled={busy} withArrow={false}
                className="mt-6 h-14 w-full rounded-full bg-linear-to-r from-[#d6a24d] via-[#fdf0cd] to-[#d6a24d] text-base normal-case tracking-normal text-[#102b28] shadow-none disabled:cursor-wait disabled:opacity-70">
                {busy ? "Please wait…" : button}
              </AnimatedButton>
            </form>

            {/* google login */}

            {tab !== "forgot" && <GoogleAuth tab={tab} lang={lang} disabled={busy} onCredential={onGoogle} onError={setError} />}

            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {tab === "login" ? (
                <>
                  <button type="button" disabled={busy} onClick={() => switchTab("register")} className={LINK}>New here? Create account</button>
                  <button type="button" disabled={busy} onClick={() => switchTab("forgot")} className={LINK}>Forgot password?</button>
                </>
              ) : (
                <button type="button" disabled={busy} onClick={() => switchTab("login")} className={LINK}>Back to login</button>
              )}
            </div>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}