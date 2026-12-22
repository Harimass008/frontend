import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

const NEXT_PAGE = "/dashboard";
const API_BASE = "/api";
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
@keyframes aurora   { from { background-position: 50% 50%, 50% 50% } to { background-position: 350% 50%, 350% 50% } }
@keyframes logoIn   { from { opacity: 0; transform: scale(.15) } 70% { opacity: 1; transform: scale(1.18) } to { transform: scale(1) } }
@keyframes logoZoom { 0%,100% { transform: scale(1) } 50% { transform: scale(1.12) } }
@keyframes rise     { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }

/* Aurora background, in the style of the 21st.dev aurora components */
.aurora {
  position: absolute; inset: -10px; opacity: .6; filter: blur(14px);
  background-image:
    repeating-linear-gradient(100deg, #030a08 0%, #030a08 7%, transparent 10%, transparent 12%, #030a08 16%),
    repeating-linear-gradient(100deg, #10b981 10%, #f2c66d 15%, #34d399 20%, #0f766e 25%, #d99a2b 30%);
  background-size: 300% 200%, 200% 100%;
  -webkit-mask-image: radial-gradient(ellipse at 70% 0%, #000 20%, transparent 80%);
          mask-image: radial-gradient(ellipse at 70% 0%, #000 20%, transparent 80%);
  animation: aurora 40s linear infinite;
}
.logo-in   { animation: logoIn 1.4s cubic-bezier(.2,.8,.2,1) both; }
.logo-zoom { animation: logoZoom 5s ease-in-out 1.4s infinite; filter: drop-shadow(0 8px 24px rgba(255,200,90,.45)); }
.step      { animation: rise .45s ease backwards; }

@media (prefers-reduced-motion: reduce) {
  .aurora, .logo-in, .logo-zoom, .step { animation: none; }
}
`;

const LINK = "text-amber-200 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300";

export default function User() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const [tab, setTab] = useState("login");
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    name: "", phone: "", confirmPassword: "",
    email: USE_MOCK ? MOCK.email : "",
    password: USE_MOCK ? MOCK.password : "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [caps, setCaps] = useState(false);
  const [remember, setRemember] = useState(true);

  const { title, button, path, fields } = TABS[tab];
  const key = fields[step];
  const [label, type, auto] = F[key];
  const isPw = type === "password";
  const last = step === fields.length - 1;
  const score = [data.password.length >= 8, /[a-z]/.test(data.password) && /[A-Z]/.test(data.password), /\d/.test(data.password), /[^A-Za-z0-9]/.test(data.password)].filter(Boolean).length;

  const goTo = (i) => { setStep(i); setError(""); setShowPw(false); setCaps(false); };

  const switchTab = (next) => {
    setTab(next);
    goTo(0);
    setSuccess("");
    setData((d) => ({ ...d, password: next === "login" && USE_MOCK ? MOCK.password : "", confirmPassword: "" }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setSuccess("");
    const msg = validate(key, data, tab);
    if (msg) return setError(msg);
    if (!last) return goTo(step + 1);

    const bad = fields.findIndex((f) => validate(f, data, tab));
    if (bad !== -1) {
      goTo(bad);
      return setError(validate(fields[bad], data, tab));
    }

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
    setSuccess("Success. Opening your dashboard…");
    setTimeout(() => navigate(NEXT_PAGE), 600);
  };

  return (
    <main className="fixed inset-0 isolate overflow-y-auto bg-[#030a08] text-center">
      <style>{css}</style>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="aurora" />
      </div>

      <div className="flex min-h-full items-center justify-center px-6 py-6">
        <div className="w-full max-w-md">
          <div className="logo-in mb-6 flex justify-center">
            <img src={logo} alt="Lemora Vanam logo" className="logo-zoom h-auto max-h-[24vh] w-40 object-contain sm:w-48" />
          </div>

          <h1 className="m-0 text-3xl font-bold text-[#f5e7c8] sm:text-4xl" style={{ fontFamily: "'Cinzel', serif" }}>
            {translateText(title, lang)}
          </h1>

          <form onSubmit={onSubmit} noValidate className="mt-6">
            <div key={`${tab}-${key}`} className="step">
              <label htmlFor={key} className="mb-2 block text-sm text-amber-100">
                {label}{fields.length > 1 && ` (${step + 1}/${fields.length})`}
              </label>
              <div className="relative">
                <input
                  id={key}
                  type={isPw && showPw ? "text" : type}
                  autoComplete={isPw && tab === "register" ? "new-password" : auto}
                  autoFocus={step > 0}
                  value={data[key]}
                  onChange={(e) => {
                    const v = key === "phone" ? e.target.value.replace(/[^\d+\s-]/g, "") : e.target.value;
                    setData((d) => ({ ...d, [key]: v }));
                    setError("");
                  }}
                  onKeyUp={(e) => isPw && setCaps(e.getModifierState?.("CapsLock") ?? false)}
                  aria-invalid={!!error}
                  className="h-12 w-full rounded-full border border-amber-200/30 bg-black/40 px-14 text-center text-lg text-white outline-none backdrop-blur focus:border-amber-300"
                />
                {isPw && (
                  <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-amber-200">
                    {showPw ? "Hide" : "Show"}
                  </button>
                )}
              </div>
              {tab === "register" && key === "password" && data.password && (
                <p className="mb-0 mt-2 text-sm text-amber-100">Strength: {["Weak", "Weak", "Fair", "Good", "Strong"][score]}</p>
              )}
              {isPw && caps && <p className="mb-0 mt-2 text-sm text-amber-300">Caps Lock is on</p>}
            </div>

            {error && <p role="alert" className="mb-0 mt-3 text-red-300">{error}</p>}
            {success && <p role="status" className="mb-0 mt-3 text-emerald-300">{success}</p>}

            {tab === "login" && last && (
              <label className="mt-3 inline-flex items-center gap-2 text-sm text-amber-100">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-amber-300" />
                Remember me
              </label>
            )}

            <button type="submit" disabled={busy} className="mt-5 h-12 w-full rounded-full bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] font-bold text-[#1a1305] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70">
              {busy ? "Please wait…" : last ? button : "Continue"}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {step > 0 && <button type="button" disabled={busy} onClick={() => goTo(step - 1)} className={LINK}>Previous question</button>}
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
  );
}