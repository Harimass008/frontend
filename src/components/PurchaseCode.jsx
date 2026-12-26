import React, { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

const PRODUCT_NAME = "[Official Product Name]";
const PRODUCT_TYPE = "Multi-Purpose Nutritional Health Drink / Malt Powder";

const HIGHLIGHTS = [
  "Everyday nutritional convenience.",
  "Suitable for different lifestyle needs, subject to age and product suitability.",
  "Easy-to-prepare nutritional drink.",
  "Designed to complement a balanced diet.",
  "Convenient addition to daily nutrition routines.",
];

const INFO = [
  ["Ingredients", "[Add verified ingredients]"],
  ["Nutritional Information", "[Add verified nutrition facts]"],
  ["Recommended Serving", "[As per product label]"],
  ["Preparation Method", "[As per product label]"],
  ["Storage Instructions", "[As per product label]"],
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anek+Latin:wght@400;500;700;800&display=swap');
.pc { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:32px; height:100vh; height:100dvh; overflow:hidden; padding:16px 32px; background:#14603f; color:#fff; font:400 16px/1.45 'Anek Latin',system-ui,sans-serif }
.pc, .pc *, .pc *::before, .pc *::after { box-sizing:border-box }
.pc h1, .pc h2, .pc p, .pc ul, .pc ol, .pc dl, .pc dd { margin:0; padding:0; list-style:none }
.pc-left, .pc-panel { min-height:0; overflow-y:auto }
.pc-left { display:flex; flex-direction:column; gap:16px; padding:0 4px }
.pc-brand { display:flex; align-items:center; gap:8px; font-weight:800; font-size:19px }
.pc-brand img { width:56px; height:56px; object-fit:contain }
.pc h1 { font-size:clamp(28px,3.4vw,44px); line-height:1.15; font-weight:800 }
.pc h2 { font-size:22px; line-height:1.2; font-weight:800 }
.pc-input { width:100%; min-height:52px; margin-top:10px; border:2px solid transparent; border-radius:14px; background:#fff; color:#10231a; padding:0 16px; text-align:center; font:700 22px 'Anek Latin',system-ui,sans-serif; letter-spacing:.08em }
.pc-input::placeholder { font-weight:400; font-size:16px; letter-spacing:0; color:#5b6b62 }
.pc-input[aria-invalid="true"] { border-color:#ff8a8a; background:#fff0f0 }
.pc-error { margin-top:4px !important; color:#ffc2c2; font-weight:700 }
.pc-go { width:100%; min-height:52px; margin-top:10px; border:0; border-radius:99px; background:#f2a900; color:#10231a; font:800 17px 'Anek Latin',system-ui,sans-serif; cursor:pointer }
.pc-code { font-size:30px; font-weight:800; letter-spacing:.12em; color:#ffd65c; overflow-wrap:anywhere }

/* approval steps on a vine */
.pc-steps li { position:relative; padding:0 0 12px 36px }
.pc-steps li:last-child { padding-bottom:0 }
.pc-steps li::before { content:""; position:absolute; left:2px; top:2px; width:18px; height:18px; border-radius:100% 0; background:#c4e88a }
.pc-steps li:not(:last-child)::after { content:""; position:absolute; left:9px; top:22px; bottom:0; width:4px; border-radius:4px; background:#a8dc6c }
.pc-steps li.now::before { border-radius:50%; background:#f2a900 }
.pc-steps li.next::before { border-radius:50%; background:none; border:2px solid #fff }
.pc-steps li.next::after { background:#ffffff40 !important }
.pc-steps b { display:block }
.pc-small { font-size:14px; color:#e3f2e8 }

.pc-panel { background:#fff; color:#10231a; border-radius:20px; padding:24px 28px }
.pc-type { color:#14603f; font-weight:700; margin:4px 0 10px !important }
.pc-tabs { display:flex; gap:20px; margin:16px 0 8px; border-bottom:1px solid #d5e3da }
.pc-tabs button { min-height:48px; background:none; border:0; border-bottom:4px solid transparent; color:#10231a; font:500 17px 'Anek Latin',system-ui,sans-serif; cursor:pointer }
.pc-tabs button[aria-pressed="true"] { border-bottom-color:#f2a900; font-weight:800 }
.pc-list li { position:relative; padding:8px 0 8px 26px }
.pc-list li::before { content:""; position:absolute; left:0; top:13px; width:12px; height:12px; border-radius:100% 0; background:#14603f }
.pc-info div { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 16px; padding:10px 0; border-bottom:1px solid #d5e3da }
.pc-info dt { font-weight:800 }
.pc :focus-visible { outline:3px solid #f2a900; outline-offset:2px }
@media (max-height:700px) and (min-width:861px) { .pc { padding-top:8px; padding-bottom:8px } .pc-left { gap:8px } .pc-brand img { width:44px; height:44px } .pc-steps li { padding-bottom:6px } }
@media (max-width:860px) {
  .pc { grid-template-columns:minmax(0,1fr); height:auto; overflow:visible; padding:14px 16px 32px; gap:24px }
  .pc-left, .pc-panel { overflow:visible }
  .pc-panel { padding:20px }
}
/* 21st.dev-inspired: dark gradient, open panel, shimmer button, live timeline */
.pc { background:radial-gradient(60% 50% at 15% 0%, #1f8a5c77, transparent 70%), #071a12 }
.pc h1 { background:linear-gradient(90deg,#fff 35%,#c4e88a); -webkit-background-clip:text; background-clip:text; color:transparent; padding-bottom:4px }
.pc-panel { background:none; color:#fff; border-radius:0; border-left:1px solid #ffffff24 }
.pc-type { color:#c4e88a }
.pc-input { border:2px solid #ffffff2e; border-radius:99px; background:#ffffff0d; color:#fff; transition:border-color .2s, box-shadow .2s }
.pc-input::placeholder { color:#a9bdb2 }
.pc-input:focus { border-color:#f2a900; box-shadow:0 0 0 5px #f2a90033 }
.pc-input[aria-invalid="true"] { border-color:#ff8a8a; background:#ff8a8a1f }
.pc-go { background:linear-gradient(110deg,#f2a900 40%,#ffe39a 50%,#f2a900 60%) 0 0 / 250% 100%; animation:pc-shimmer 3s linear infinite }
.pc-steps li.now::before { animation:pc-ping 1.8s ease-out infinite }
.pc-tabs { display:inline-flex; gap:4px; padding:5px; border:1px solid #ffffff24; border-radius:99px }
.pc-tabs button { min-height:44px; padding:0 16px; border:0; border-radius:99px; color:#fff; font-size:15px }
.pc-tabs button[aria-pressed="true"] { background:#c4e88a; color:#071a12 }
.pc-list li::before { background:#c4e88a }
.pc-list li, .pc-info div { border-bottom:1px solid #ffffff1f }
.pc-list, .pc-info { animation:pc-in .4s ease-out both }
@keyframes pc-shimmer { from { background-position:100% 0 } to { background-position:-150% 0 } }
@keyframes pc-ping { from { box-shadow:0 0 0 0 #f2a900aa } to { box-shadow:0 0 0 12px #f2a90000 } }
@keyframes pc-in { from { opacity:0; transform:translateY(10px) } }
@media (max-width:860px) { .pc-panel { border-left:0; border-top:1px solid #ffffff24; padding:20px 0 0 } }
@media (prefers-reduced-motion: reduce) { .pc-go, .pc-steps li.now::before, .pc-list, .pc-info { animation:none } }
/* ---- centered layout: hero, horizontal steps, product below ---- */
.pc { display:block; height:auto; min-height:100vh; min-height:100dvh; overflow:visible; padding:16px 20px 48px }
.pc-left { max-width:960px; margin:0 auto; overflow:visible; align-items:center; text-align:center; gap:32px }
.pc-brand { align-self:flex-start }
.pc h1 { max-width:18ch }
.pc-left section { width:100% }
.pc-left form, .pc-left [role="status"] { max-width:440px; margin:8px auto 0 }
.pc-panel { max-width:960px; margin:48px auto 0; padding:32px 0 0; overflow:visible; border-left:0; border-top:1px solid #ffffff24; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:40px; align-items:start }
@media (min-width:701px) {
  .pc-steps { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) }
  .pc-steps li, .pc-steps li:last-child { padding:32px 12px 0 }
  .pc-steps li::before { left:calc(50% - 9px); top:0 }
  .pc-steps li:not(:last-child)::after { left:calc(50% + 16px); top:7px; bottom:auto; width:calc(100% - 32px); height:4px }
}
@media (max-width:700px) {
  .pc-steps { text-align:left }
  .pc-panel { grid-template-columns:minmax(0,1fr); gap:20px; margin-top:32px }
}
`;

/* random characters settle into the real code */
function ScrambleText({ text }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#*+";
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1100);
      const settled = Math.floor(p * text.length);
      setShown([...text].map((c, i) => (i < settled || c === " " ? c : chars[Math.floor(Math.random() * chars.length)])).join(""));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <span aria-label={text}>{shown}</span>;
}

// Drifting sunlight and rising seeds behind the purchase code page
const SEEDS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 41 + 3) % 100}%`,
  animationDuration: `${14 + (i % 4) * 4}s`,
  animationDelay: `${-i * 1.7}s`,
}));

const BG_CSS = `
.pc { isolation:isolate }
.bg-purchase { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none }
.bg-purchase b { position:absolute; width:60vmax; height:60vmax; border-radius:50%; animation:bg-drift 18s ease-in-out infinite alternate }
.bg-purchase b:nth-of-type(1) { top:-30vmax; left:-20vmax; background:radial-gradient(circle,#f2a90033,transparent 65%) }
.bg-purchase b:nth-of-type(2) { bottom:-35vmax; left:15vw; background:radial-gradient(circle,#a8dc6c33,transparent 65%); animation-delay:-9s }
.bg-purchase i { position:absolute; bottom:-20px; width:10px; height:10px; border-radius:100% 0; background:#c4e88a; opacity:.35; animation:bg-rise linear infinite }
@keyframes bg-drift { to { transform:translate(12vw,8vh) scale(1.15) } }
@keyframes bg-rise { to { transform:translate(40px,-110vh) rotate(300deg) } }
@media (prefers-reduced-motion: reduce) { .bg-purchase b { animation:none } .bg-purchase i { display:none } }
`;

function PurchaseBackground() {
  return (
    <div className="bg-purchase" aria-hidden="true">
      <style>{BG_CSS}</style>
      <b /><b />
      {SEEDS.map((style, i) => <i key={i} style={style} />)}
    </div>
  );
}

export default function PurchaseCode() {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(0);
  const input = useRef(null);
  const { lang } = useLang();

  const onSubmit = (e) => {
    e.preventDefault();
    if (code.trim()) return setSubmitted(true);
    setFailed(true);
    input.current.focus();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      input.current.animate?.([0, -10, 10, -6, 6, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 450 });
    }
  };

  return (
    <main className="pc">
      <PurchaseBackground />
      <style>{CSS}</style>

      <div className="pc-left">
        <header className="pc-brand">
          <img src={logo} alt="Lemora Vanam logo" />
          Lemora Vanam
        </header>
        <h1>{String(translateText("Your Wellness Journey Starts Here.", lang))}</h1>

        <section>
          <h2>Have a Purchase Code?</h2>
          {submitted ? (
            <div role="status">
              <p className="pc-code"><ScrambleText text={code.trim()} /></p>
              <p>Code submitted. Awaiting admin approval.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <label className="pc-small" htmlFor="purchase-code">Enter your approved purchase code below to continue.</label>
              <input ref={input} id="purchase-code" className="pc-input" value={code}
                onChange={(e) => { setCode(e.target.value); setFailed(false); }}
                aria-invalid={failed} aria-describedby={failed ? "purchase-code-error" : undefined}
                placeholder="Enter your purchase code" autoComplete="off" autoCapitalize="characters" spellCheck={false} />
              {failed && <p id="purchase-code-error" role="alert" className="pc-error">Enter your purchase code to continue.</p>}
              <button type="submit" className="pc-go">Submit purchase code</button>
            </form>
          )}
        </section>

        <section aria-labelledby="pc-status">
          <h2 id="pc-status">Your Purchase Code Is on Its Way!</h2>
          <ol className="pc-steps" style={{ marginTop: 12 }}>
            <li><b>Request received</b><span className="pc-small">Thank you for choosing Lemora Vanam.</span></li>
            <li className="now" aria-current="step"><b>Waiting for Admin Approval</b><span className="pc-small">Our team will review your details. Up to 48 Hours.</span></li>
            <li className="next"><b>Purchase code sent</b><span className="pc-small">To your registered WhatsApp number and email address, within approximately 48 hours. Please keep an eye on them.</span></li>
          </ol>
        </section>
        <p className="pc-small">Thank you for being a part of Lemora Vanam!</p>
      </div>

      <section className="pc-panel">
        <div className="pc-about">
        <h2>{PRODUCT_NAME}</h2>
        <p className="pc-type">{PRODUCT_TYPE}</p>
        <p>A convenient nutritional addition to everyday life, designed to complement different lifestyle and dietary needs.</p>
        </div>
        <div>
        <div className="pc-tabs">
          {["Product highlights", "Product information"].map((name, n) => (
            <button key={name} type="button" aria-pressed={view === n} onClick={() => setView(n)}>{name}</button>
          ))}
        </div>
        {view === 0 ? (
          <ul className="pc-list">
            {HIGHLIGHTS.map((h) => <li key={h}>{h}</li>)}
          </ul>
        ) : (
          <dl className="pc-info">
            {INFO.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        )}
        </div>
      </section>
    </main>
  );
}