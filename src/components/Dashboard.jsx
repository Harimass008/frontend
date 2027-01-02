import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import AnimatedButton from "./ui/AnimatedButton";

/* ============================ Settings ============================ */

const PLAN = { name: "Lemora Premium Membership", amount: 999, period: "one-time" };
const REFERRAL_PAGE = "/referral";
const VERIFY_PAGE = "/wellness-needs";

const BENEFITS = [
  "Access to product information",
  "Personalized wellness questionnaire",
  "Nutrition-related product guidance",
  "Member account access",
  "Purchase code access after approval",
];

const TERMS = [
  "Membership details and validity",
  "Payment confirmation conditions",
  "Subscription terms",
  "Refund and cancellation policy",
  "Purchase code approval process",
  "Privacy and user information policy",
];

/* Same palette as WellnessGoals: forest #07130f, card #0e211b, gold #e8b84a, cream #f5e7c8 */
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const CSS = `
@keyframes logo-in { from { opacity: 0; transform: rotateY(-180deg) } to { opacity: 1; transform: none } }
.db-card { animation: db-glow 5s ease-in-out infinite; transition: transform .3s ease, border-color .3s ease; }
.db-card:hover { transform: translateY(-3px); border-color: rgba(232,184,74,.55); }
.db-item { transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
.db-item:hover { transform: translateX(6px); border-color: rgba(232,184,74,.55); box-shadow: 0 8px 24px rgba(0,0,0,.25), 0 0 20px rgba(232,184,74,.12); }
.db-agree { transition: border-color .2s ease, box-shadow .2s ease; }
.db-agree:focus-within { box-shadow: 0 0 0 3px rgba(232,184,74,.22), 0 0 20px rgba(232,184,74,.16); }
.db-error { animation: db-error-in .25s ease both; }
@keyframes db-error-in { from { opacity: 0; transform: translateY(-4px); } }
.db-price { background: linear-gradient(100deg, #e8b84a 30%, #fff3c4 50%, #e8b84a 70%); background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: db-shine 5s linear infinite; }
@keyframes db-glow { 0%, 100% { box-shadow: 0 0 20px rgba(232,184,74,.12) } 50% { box-shadow: 0 0 45px rgba(232,184,74,.3) } }
@keyframes db-shine { from { background-position: 120% 0 } to { background-position: -130% 0 } }
.tr-branch { stroke-dasharray: 1; animation: tr-draw .7s ease-out both; }
.tr-pop { transform-box: fill-box; transform-origin: center; animation: tr-pop .6s cubic-bezier(.2,1.4,.4,1) both; }
.tr-sway { transform-origin: 600px 800px; animation: tr-sway 9s ease-in-out 3s infinite alternate; }
@keyframes tr-draw { from { stroke-dashoffset: 1; opacity: 0 } 5% { opacity: 1 } to { stroke-dashoffset: 0 } }
@keyframes tr-pop { from { opacity: 0; transform: scale(0) } to { opacity: 1; transform: scale(1) } }
@keyframes tr-sway { from { transform: rotate(-.6deg) } to { transform: rotate(.6deg) } }
@media (prefers-reduced-motion: reduce) {
  .logo-in, .db-card, .db-price, .tr-branch, .tr-pop, .tr-sway, .db-error { animation: none !important }
  .db-card, .db-item, .db-agree { transition: none !important }
  .db-card:hover, .db-item:hover { transform: none !important; }
}
.db-grid { padding-top: calc(4rem + max(1rem, env(safe-area-inset-top, 0px)) + 1rem); }
@media (min-width: 640px) {
  .db-grid { padding-top: calc(4rem + max(1.5rem, env(safe-area-inset-top, 0px)) + 1rem); }
}
`;

/* ================== Dashboard background: living tree ================== */

/* The tree is generated once: each branch splits into two smaller ones. */
const BRANCHES = [], LEAVES = [], FRUITS = [];
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // same tree on every load
(function grow(x, y, angle, length, level) {
  const x2 = x + Math.cos(angle) * length;
  const y2 = y + Math.sin(angle) * length;
  const bend = (rand() - 0.5) * length * 0.3;
  BRANCHES.push({ d: `M${x} ${y}Q${(x + x2) / 2 + bend} ${(y + y2) / 2} ${x2} ${y2}`, width: level * level * 0.55, delay: (7 - level) * 0.28 });
  if (level <= 3) {
    for (let i = 0; i < 4; i++) {
      LEAVES.push({ x: x2 + (rand() - 0.5) * 70, y: y2 + (rand() - 0.5) * 60, turn: rand() * 360, delay: 1.6 + rand() * 1.4, light: rand() > 0.7 });
    }
  }
  if (level === 2 && rand() > 0.45) FRUITS.push({ x: x2, y: y2 + 14, delay: rand() * 0.9 });
  if (level === 1) return;
  grow(x2, y2, angle - 0.35 - rand() * 0.3, length * (0.72 + rand() * 0.1), level - 1);
  grow(x2, y2, angle + 0.35 + rand() * 0.3, length * (0.72 + rand() * 0.1), level - 1);
})(600, 800, -Math.PI / 2, 210, 7);

function DashboardBackground({ bloom }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#1a5140_0%,#0b261f_50%,#05100d_100%)]">
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
        <g className="tr-sway">
          {BRANCHES.map((b, i) => (
            <path key={i} d={b.d} pathLength="1" fill="none" stroke="#8a6a3a" strokeOpacity=".55" strokeWidth={b.width} strokeLinecap="round" className="tr-branch" style={{ animationDelay: `${b.delay}s` }} />
          ))}
          {LEAVES.map((l, i) => (
            <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.turn})`}>
              <path d="M0-11Q9 0 0 11Q-9 0 0-11Z" fill={l.light ? "#a9cf6f" : "#3f7d52"} fillOpacity=".6" className="tr-pop" style={{ animationDelay: `${l.delay}s` }} />
            </g>
          ))}
          {/* lemons appear when the terms are accepted */}
          {bloom && FRUITS.map((f, i) => (
            <g key={i} transform={`translate(${f.x} ${f.y})`}>
              <g className="tr-pop" style={{ animationDelay: `${f.delay}s` }}>
                <circle r="22" fill="#ffd95e" fillOpacity=".18" />
                <ellipse rx="8" ry="11" fill="#ffd95e" />
              </g>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/* ============================== Page =============================== */

export default function Dashboard() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const timer = useRef(0);
  const agreeRef = useRef(null);
  const [agreed, setAgreed] = useState(false);
  const [needAgree, setNeedAgree] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading

  useEffect(() => {
    window.scrollTo(0, 0);
    return () => clearTimeout(timer.current);
  }, []);

  const handleProceed = () => {
    if (status !== "idle") return;
    if (!agreed) {
      setNeedAgree(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        agreeRef.current?.animate?.(
          [0, -10, 10, -7, 7, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
          { duration: 450, easing: "ease-out" },
        );
      }
      return;
    }
    // Replace with your actual payment API; navigate only after payment succeeds.
    setStatus("loading");
    timer.current = setTimeout(() => navigate(VERIFY_PAGE), 600);
  };

  const buttonText =
    status === "loading" ? "Please wait…" : `Pay ₹${PLAN.amount.toLocaleString("en-IN")}`;

  return (
    <main className="dashboard-main isolate relative min-h-screen w-full overflow-x-clip text-stone-200">
      <DashboardBackground bloom={agreed} />
      <style>{CSS}</style>

      <div className="db-grid mx-auto grid min-h-screen w-full max-w-6xl items-center gap-8 px-4 pb-8 sm:px-6 lg:grid-cols-2 lg:gap-16">
        {/* LEFT: what you get */}
        <section className="min-w-0">
          <h1 className="mt-16 max-w-md font-cinzel text-[30px] font-bold leading-tight text-[#f5e7c8] sm:text-4xl xl:text-5xl">
            {translateText("Become a Part of Lemora Vanam", lang)}
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-7 text-stone-300">
            Join our wellness community and take the next step towards a more informed approach to everyday nutrition.
          </p>

          <h2 className="mt-6 text-base font-semibold text-[#f5e7c8]">Your membership includes</h2>
          <ul className="mt-3 space-y-2.5">
            {BENEFITS.map((text) => (
              <li key={text} data-reveal className="db-item flex items-start gap-3 rounded-xl border border-white/10 bg-[#0e211b]/70 px-3.5 py-2.5 text-sm leading-6">
                <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e8b84a]/15 text-xs text-[#e8b84a]">✓</span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        {/* RIGHT: plan and payment */}
        <section className="db-card min-w-0 rounded-3xl border border-[#e8b84a]/30 bg-[#0e211b] p-5 sm:p-8">
          <h2 className="text-base font-semibold text-[#f5e7c8]">{PLAN.name}</h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="db-price font-cinzel text-5xl font-bold">₹{PLAN.amount.toLocaleString("en-IN")}</span>
            <span className="text-sm text-stone-400">{PLAN.period}</span>
          </p>

          <div className="mt-6 border-t border-white/10 pt-5">
            <h3 className="text-sm font-semibold text-[#f5e7c8]">Payment terms and conditions</h3>
            <p className="mt-1 text-xs leading-5 text-stone-400">
              Please review the membership and payment conditions before proceeding.
            </p>
            <ul className="mt-3 grid list-disc gap-x-8 gap-y-1.5 pl-4 text-xs leading-5 marker:text-[#e8b84a] sm:grid-cols-2">
              {TERMS.map((text) => <li key={text}>{text}</li>)}
            </ul>
          </div>

          <label ref={agreeRef} className={`db-agree mt-6 flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${needAgree ? "border-red-400" : "border-white/10"}`}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                if (e.target.checked) setNeedAgree(false);
              }}
              aria-invalid={needAgree}
              aria-describedby={needAgree ? "agree-err" : undefined}
              className="h-5 w-5 shrink-0 accent-[#e8b84a]"
            />
            I have read and agree to the Terms &amp; Conditions.
          </label>
          {needAgree && (
            <p id="agree-err" role="alert" className="db-error mt-2 text-sm text-red-300">Accept the Terms &amp; Conditions to continue.</p>
          )}

          <AnimatedButton
            type="button"
            onClick={handleProceed}
            disabled={status !== "idle"}
            aria-busy={status === "loading"}
            withArrow={false}
            className={`mt-4 h-14 w-full rounded-full bg-[#e8b84a] text-base font-bold normal-case tracking-normal text-[#1a1305] shadow-none disabled:cursor-default ${FOCUS}`}
          >
            {buttonText}
          </AnimatedButton>

          <button
            type="button"
            onClick={() => navigate(REFERRAL_PAGE)}
            className={`mx-auto mt-3 flex min-h-11 w-fit max-w-full items-center justify-center rounded-full px-4 text-center text-sm text-[#ffe9b0] underline underline-offset-4 ${FOCUS}`}
          >
            Enter referral code
          </button>

          <p className="mt-2 text-center text-xs text-stone-400">1 year access, member account, approval-based codes</p>
        </section>
      </div>
    </main>
  );
}