import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import AnimatedButton from "./ui/AnimatedButton";

// Client-side check only: anyone can read or bypass this. Move it to your server.
const ADMIN_CREDENTIALS = { username: "admin", password: "admin123" };
const AUTH_KEY = "lv_admin_auth";

export const isAdminLoggedIn = () => {
  try { return sessionStorage.getItem(AUTH_KEY) === "1"; } catch { return false; }
};

export function RequireAdmin({ children }) {
  return isAdminLoggedIn() ? children : <Navigate to="/adminlogin" replace />;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@600&family=Figtree:wght@400;500;600&display=swap');
.ul-root{font-family:'Figtree',system-ui,sans-serif;color:#f4efe3;background:radial-gradient(120% 90% at 50% 0%,#14503c,#08261e 55%,#051a16)}
.ul-serif{font-family:'Fraunces',Georgia,serif}

/* flowing vine lines + cursor spotlight */
.ul-lines{position:absolute;inset:0;width:100%;height:100%}
.ul-lines path{fill:none;stroke-linecap:round}
.ul-run{stroke-dasharray:180 820;animation:ul-run var(--t) linear var(--d) infinite}
@keyframes ul-run{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
.ul-dots{position:absolute;inset:0;background-image:radial-gradient(rgba(244,239,227,.14) 1px,transparent 1px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse at 50% 50%,#000,transparent 75%);mask-image:radial-gradient(ellipse at 50% 50%,#000,transparent 75%)}
.ul-spot{position:absolute;inset:0;background:radial-gradient(420px circle at var(--mx,50%) var(--my,20%),rgba(245,184,61,.2),transparent 65%)}

/* falling lemon leaves */
.ul-leaf{position:absolute;top:-8%;width:var(--s);height:var(--s);border-radius:100% 0 100% 0;background:linear-gradient(135deg,#8fe3b8,#2e9e72);opacity:.55;animation:ul-fall var(--t) linear var(--d) infinite}
@keyframes ul-fall{to{transform:translate3d(8vw,118vh,0) rotate(540deg)}}

/* logo: same motion as admin page */
.ul-logo{position:relative;width:max-content;margin:0 auto;perspective:800px;animation:ul-float 5s ease-in-out 1.2s infinite}
@keyframes ul-float{50%{transform:translateY(-6px)}}
.ul-flip{position:relative;animation:ul-flip 1.1s cubic-bezier(.2,.8,.2,1) both}
@keyframes ul-flip{0%{opacity:0;transform:rotateY(-180deg) scale(.5)}55%{opacity:1;transform:rotateY(18deg) scale(1.1)}80%{transform:rotateY(-6deg) scale(.98)}100%{transform:none}}
.ul-flip img{display:block;width:clamp(84px,18vw,120px);max-height:16vh;object-fit:contain;filter:drop-shadow(0 6px 18px rgba(255,200,90,.45))}
.ul-flip::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.85) 50%,transparent 58%);background-size:300% 100%;-webkit-mask:var(--mask) center/contain no-repeat;mask:var(--mask) center/contain no-repeat;animation:ul-shine 4.2s ease-in-out 1.6s infinite}
@keyframes ul-shine{0%,45%{background-position:0 0}100%{background-position:100% 0}}
.ul-halo,.ul-orbit{position:absolute;inset:-18%;border-radius:50%;z-index:-1;pointer-events:none}
.ul-halo{background:radial-gradient(circle,rgba(255,214,120,.38),transparent 70%)}
.ul-orbit{border:1px dashed rgba(255,214,120,.28);animation:ul-spin 16s linear infinite}
.ul-orbit::before{content:"";position:absolute;left:50%;top:-4px;width:7px;height:7px;border-radius:50%;background:#ffe29a;box-shadow:0 0 12px 4px rgba(255,200,90,.6)}
@keyframes ul-spin{to{transform:rotate(360deg)}}

.ul-card{isolation:isolate;border:1px solid rgba(244,239,227,.14);background:rgba(5,26,22,.6);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 30px 80px -20px rgba(0,0,0,.7)}
.ul-input{width:100%;margin-top:6px;border:1px solid rgba(244,239,227,.18);border-radius:12px;background:rgba(244,239,227,.06);padding:.75rem .9rem;outline:none}
.ul-input:focus{border-color:#f5b83d;box-shadow:0 0 0 3px rgba(245,184,61,.2)}

@media (prefers-reduced-motion:reduce){.ul-root *,.ul-root *::after{animation:none!important}.ul-leaf,.ul-run{display:none}}
`;

const LINES = Array.from({ length: 14 }, (_, i) => ({
  d: `M-100 ${80 + i * 34} C 260 ${-60 + i * 46}, 520 ${620 - i * 18}, 820 ${300 + i * 24} S 1250 ${40 + i * 40}, 1540 ${160 + i * 38}`,
  color: i % 2 ? "#f5b83d" : "#8fe3b8",
  style: { "--t": `${9 + (i % 5) * 2}s`, "--d": `${-i * 1.7}s` },
}));

const LEAVES = Array.from({ length: 10 }, (_, i) => ({
  left: `${(i * 37 + 5) % 95}%`,
  "--s": `${10 + (i % 3) * 5}px`,
  "--t": `${14 + (i % 4) * 4}s`,
  "--d": `${-i * 2.3}s`,
}));

export default function AdminLogin() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const { username, password } = Object.fromEntries(new FormData(e.currentTarget));
    if (username !== ADMIN_CREDENTIALS.username || password !== ADMIN_CREDENTIALS.password) {
      return setError("Invalid username or password.");
    }
    setError("");
    setBusy(true);
    try { sessionStorage.setItem(AUTH_KEY, "1"); } catch { /* ignore */ }
    navigate("/admin", { replace: true });
  };

  return (
    <main
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="ul-root relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-10">
      <style>{CSS}</style>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ul-dots" />
        <svg className="ul-lines" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">
          {LINES.map((l) => (
            <g key={l.d} stroke={l.color}>
              <path d={l.d} strokeOpacity=".12" />
              <path d={l.d} pathLength="1000" strokeWidth="1.6" strokeOpacity=".75" className="ul-run" style={l.style} />
            </g>
          ))}
        </svg>
        <div className="ul-spot" />
        {LEAVES.map((style, i) => <span key={i} className="ul-leaf" style={style} />)}
      </div>

      <section className="ul-card relative w-full max-w-[360px] rounded-3xl px-6 py-8">
        <div className="ul-logo">
          <span aria-hidden="true" className="ul-halo" />
          <span aria-hidden="true" className="ul-orbit" />
          <div className="ul-flip" style={{ "--mask": `url(${logo})` }}>
            <img src={logo} alt="Lemora Vanam logo" />
          </div>
        </div>

        <h1 className="ul-serif mt-6 text-center text-3xl">Admin Login</h1>

        <form onSubmit={submit} className="mt-6 space-y-4 text-sm">
          <label className="block">
            Username
            <input className="ul-input" name="username" type="text" defaultValue={ADMIN_CREDENTIALS.username} autoComplete="username" required />
          </label>
          <div className="relative">
            <label className="block">
              Password
              <input className="ul-input pr-16" name="password" defaultValue={ADMIN_CREDENTIALS.password} type={show ? "text" : "password"} autoComplete="current-password" required />
            </label>
            <button type="button" onClick={() => setShow(!show)} className="absolute bottom-3 right-3 text-xs text-[#f5b83d]">
              {show ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p role="alert" className="text-[#ffd7de]">{error}</p>}

          <AnimatedButton type="submit" disabled={busy} withArrow={false} className="h-12 w-full rounded-xl bg-[#f5b83d] text-sm normal-case tracking-normal text-[#051a16] shadow-none disabled:cursor-wait disabled:opacity-70">
            {busy ? "Logging in..." : "Log in"}
          </AnimatedButton>
        </form>
      </section>
    </main>
  );
}