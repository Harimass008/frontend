import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/context";
import AnimatedButton from "./ui/AnimatedButton";
import SuccessBurst from "./ui/SuccessBurst";
import { KeyRound, Leaf, ShieldCheck } from "lucide-react";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
const EMPTY_CODE = Array(CODE_LENGTH).fill("");

const resendLabel = (lang, remaining) =>
  lang === "ta"
    ? `குறியீட்டை மீண்டும் அனுப்பு${remaining > 0 ? ` (${remaining} வி)` : ""}`
    : `Resend code${remaining > 0 ? ` (${remaining}s)` : ""}`;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anek+Latin:wght@400;500;700;800&display=swap');
.av { min-height:100vh; min-height:100dvh; display:flex; flex-direction:column; align-items:center; padding:16px 20px; background:#14603f; color:#fff; text-align:center; font:400 16px/1.5 'Anek Latin',system-ui,sans-serif }
.av, .av *, .av *::before, .av *::after { box-sizing:border-box }
.av h1, .av p { margin:0; padding:0 }
.av-main { width:100%; max-width:520px; margin:auto 0; padding:0 }
.av h1 { font-size:clamp(30px,6vw,40px); font-weight:800; line-height:1.15 }
.av-help { max-width:34ch; margin:8px auto 0 !important }
.av-boxes { position:relative; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:8px; margin-top:20px }
.av-boxes::before { content:""; position:absolute; left:0; right:0; top:52px; height:6px; border-radius:6px; background:#a8dc6c }
.av-slot { display:flex; flex-direction:column; align-items:center; gap:12px }
.av-leaf { position:relative; width:44px; height:52px; overflow:visible; transform-origin:30% 100%; transform:scale(.25); opacity:.5; transition:transform .35s cubic-bezier(.3,1.5,.5,1), opacity .2s }
.av-leaf.on { transform:scale(1); opacity:1 }
.av input { width:100%; height:64px; padding:0; border:2px solid transparent; border-radius:14px; background:#fff; color:#10231a; text-align:center; font:800 30px 'Anek Latin',system-ui,sans-serif }
.av input[aria-invalid="true"] { border-color:#ff8a8a; background:#fff0f0 }
.av input:disabled { background:#c4e88a }
.av :focus-visible { outline:3px solid #f2a900; outline-offset:3px }
.av-resend { margin-top:16px !important }
.av-link { display:inline-flex; align-items:center; justify-content:center; max-width:100%; min-height:48px; padding:0 10px; background:none; border:0; color:#fff; text-align:center; vertical-align:middle; font:700 16px 'Anek Latin',system-ui,sans-serif; text-decoration:underline; text-underline-offset:4px; cursor:pointer }
.av-link:disabled { opacity:.65; text-decoration:none; cursor:not-allowed }
.av-msg { min-height:24px; font-weight:700; color:#ffe08a }
.av-msg.err { color:#ffc2c2 }
.av-done { margin-top:4px !important; color:#e4f7c4; font-weight:700; animation:av-done-in .45s cubic-bezier(.2,.8,.2,1) both }
@keyframes av-done-in { from { opacity:0; transform:translateY(8px) scale(.96) } }
.av-go { width:100%; max-width:320px; min-height:56px; margin-top:12px; border:0; border-radius:99px; background:#f2a900; color:#10231a; font:800 18px 'Anek Latin',system-ui,sans-serif; cursor:pointer }
.av-go:disabled { opacity:.7; cursor:not-allowed }
.av-foot { font-size:14px; opacity:.85 }
@media (max-width:420px) { .av { padding-left:14px; padding-right:14px } .av-boxes { gap:6px } .av input { height:56px; font-size:26px } }
@media (max-height:720px) { .av { padding-top:8px; padding-bottom:8px } .av-foot { display:none } .av-resend { margin-top:8px !important } }
/* 21st.dev-inspired: round slots, focus glow, digit pop, success pulse */
.av { background:radial-gradient(70% 45% at 50% 0%, #1f8a5c88, transparent 70%), #071a12 }
.av input { height:auto; aspect-ratio:1; border:2px solid #ffffff2e; border-radius:50%; background:#ffffff0d; color:#fff; caret-color:#f2a900; transition:border-color .2s, box-shadow .2s, transform .2s }
.av input:focus { border-color:#f2a900; box-shadow:0 0 0 5px #f2a90033, 0 0 24px #f2a90066; transform:translateY(-3px) }
.av input:not(:placeholder-shown) { border-color:#c4e88a }
.av input[aria-invalid="true"] { border-color:#ff8a8a; background:#ff8a8a1f }
.av input:disabled { background:#c4e88a; border-color:#c4e88a; color:#071a12; -webkit-text-fill-color:#071a12; opacity:1; animation:av-pulse .5s ease both }
.av-leaf.on + input:not(:disabled) { animation:av-pop .3s ease }
.av-slot:nth-child(2) input:disabled { animation-delay:.08s }
.av-slot:nth-child(3) input:disabled { animation-delay:.16s }
.av-slot:nth-child(4) input:disabled { animation-delay:.24s }
.av-slot:nth-child(5) input:disabled { animation-delay:.32s }
.av-slot:nth-child(6) input:disabled { animation-delay:.4s }
@keyframes av-pop { 50% { scale:1.15 } }
@keyframes av-pulse { 50% { scale:1.2 } }
@media (prefers-reduced-motion: reduce) { .av input, .av-done { animation:none !important; transition:none } }
@media (prefers-reduced-motion: reduce) { .av-leaf { transition:none } }
.av { isolation:isolate }
.bg-verify { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none }
.bg-verify i { position:absolute; width:6px; height:6px; border-radius:50%; background:#ffe08a; box-shadow:0 0 12px 4px #ffe08a66; opacity:0; animation:bg-fly ease-in-out infinite }
@keyframes bg-fly { 50% { opacity:.7; transform:translate(24px,-48px) } }
@media (max-width:420px) { .bg-verify i:nth-of-type(n+13) { display:none } }
@media (prefers-reduced-motion: reduce) { .bg-verify { display:none } }
/* Continue the purchase-code page's forest and warm-gold visual language. */
.av { padding:100px 20px 88px; background:radial-gradient(ellipse at 15% 20%,#284b353d,transparent 55%),linear-gradient(125deg,#071b17,#102b23 58%,#071713); color:#f4ead4; font-family:system-ui,"Nirmala UI",sans-serif; text-align:left }
.av-layout { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; gap:clamp(32px,6vw,88px); width:100%; max-width:1120px; margin:auto }
.av-intro { max-width:520px }
.av-eyebrow { display:flex; align-items:center; gap:10px; color:#ddc28b; font-size:.85rem; font-weight:600; letter-spacing:.12em }
.av-intro h1 { margin:24px 0 18px; font-family:Georgia,"Nirmala UI",serif; font-size:clamp(2rem,4.5vw,3.6rem); font-weight:500; line-height:1.15; letter-spacing:-.025em }
.av-intro>p { color:#b9c9ba; font-size:1rem; line-height:1.8; max-width:42ch }
.av-trust { display:flex; align-items:flex-start; gap:12px; margin-top:28px; color:#d9c493; font-size:.9rem; line-height:1.6 }
.av-trust svg,.av-eyebrow svg { flex-shrink:0 }
.av-main { max-width:none; margin:0; padding:clamp(20px,3vw,36px); border:1px solid #d9c28c40; border-radius:24px; background:linear-gradient(135deg,#284538aa,#102b23ee); box-shadow:0 24px 60px #0004,inset 0 1px #fff1 }
.av-key { display:grid; place-items:center; width:52px; height:52px; margin-bottom:20px; border:1px solid #ddc28b55; border-radius:14px; color:#ddc28b; background:#ddc28b0d }
.av-main h2 { margin:0; color:#fff1d1; font-family:Georgia,"Nirmala UI",serif; font-size:clamp(1.5rem,3vw,2rem); line-height:1.3; font-weight:500 }
.av-help { max-width:none; margin:12px 0 0!important; color:#bac9bb; font-size:.95rem; line-height:1.7 }
.av-boxes { gap:8px; margin-top:24px }
.av-boxes::before { background:#d9c28c55; height:2px }
.av-leaf { width:32px }
.av input { min-width:0; min-height:48px; height:clamp(48px,5vw,64px); aspect-ratio:auto; border-radius:12px; background:#071b16; border-color:#c8c6a342; color:#fff1d1; font-size:clamp(22px,3vw,30px) }
.av input:focus { border-color:#e5c591; box-shadow:0 0 0 3px #e5c59126,0 0 18px #e5c59124 }
.av-resend { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0 4px; color:#b9c9ba; font-size:.9rem; text-align:center }
.av-link { color:#efd6a1; font-family:inherit; font-size:.9rem }
.av-msg,.av-done { font-size:.9rem; line-height:1.6; text-align:center }
.av .av-go { max-width:100%; min-height:54px; border-radius:12px; padding:14px 16px; background:linear-gradient(110deg,#ccac72,#f2d9a5,#d5b57d); font:600 1rem/1.5 system-ui,"Nirmala UI",sans-serif; text-transform:none; letter-spacing:.02em; color:#172a20 }
.av-foot { display:block; margin:24px 0 0!important; text-align:center; font-size:.85rem; color:#b9c9ba }
html.lang-ta .av-intro h1,html.lang-ta .av-main h2 { font-family:"Noto Sans Tamil","Nirmala UI",sans-serif; line-height:1.5; letter-spacing:0 }
@media(max-width:760px) { .av-layout { grid-template-columns:minmax(0,1fr); max-width:540px; gap:28px } .av { padding:88px 16px 80px } .av-intro h1 { margin-top:16px } .av-trust { margin-top:16px } }
@media(max-width:360px) { .av-main { padding:16px } .av-boxes { gap:6px } }
`;

// Fireflies behind the access code page
const FLIES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 43 + 7) % 100}%`,
  top: `${(i * 29 + 11) % 100}%`,
  animationDuration: `${6 + (i % 5) * 2}s`,
  animationDelay: `${-i * 0.9}s`,
}));


// Created once, so React skips it on every countdown tick
const BACKGROUND = (
  <div className="bg-verify" aria-hidden="true">
    {FLIES.map((style, i) => <i key={i} style={style} />)}
  </div>
);

export default function AccessCodeVerification({ onVerify, onResend }) {
  /* state */
  const [code, setCode] = useState(EMPTY_CODE);
  const [remaining, setRemaining] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const inputs = useRef([]);
  const resending = useRef(false);
  const row = useRef(null);
  const { lang } = useLang();

  const notice = error || message;

  /* effects */
  useEffect(() => {
    inputs.current[0]?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (remaining === 0) return undefined;
    const timer = window.setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  /* helpers */
  const clearNotices = () => {
    setError("");
    setMessage("");
  };

  const showError = (text) => {
    setError(text);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      row.current?.animate?.(
        [0, -10, 10, -7, 7, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 500 },
      );
    }
  };

  /* input handlers */
  // typing or pasting digits; an empty value clears that box
  const updateCode = (startIndex, value) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH - startIndex);

    if (!digits) {
      setCode((current) => current.map((d, i) => (i === startIndex ? "" : d)));
      clearNotices();
      return;
    }

    setCode((current) => {
      const next = [...current];
      digits.split("").forEach((digit, offset) => {
        next[startIndex + offset] = digit;
      });
      return next;
    });
    clearNotices();
    inputs.current[Math.min(startIndex + digits.length, CODE_LENGTH - 1)]?.focus();
  };

  const handlePaste = (event, index) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    // a full code always fills from the first box, whichever box got the paste
    const startIndex = pasted.replace(/\D/g, "").length >= CODE_LENGTH ? 0 : index;
    updateCode(startIndex, pasted);
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      setCode((current) => current.map((d, i) => (i === index - 1 ? "" : d)));
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  /* actions */
  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = code.join("");

    if (value.length !== CODE_LENGTH) {
      showError("Please enter all 6 digits to continue.");
      inputs.current[code.findIndex((d) => !d)]?.focus();
      return;
    }

    if (!onVerify) {
      setMessage("Connect your verification service to validate this code.");
      return;
    }

    setIsSubmitting(true);
    clearNotices();
    try {
      await onVerify(value);
      setIsVerified(true);
    } catch (verificationError) {
      showError(verificationError.message || "We couldn't verify that code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (remaining > 0 || resending.current) return;
    if (!onResend) {
      setMessage("Connect your verification service to request a new code.");
      return;
    }

    resending.current = true;
    clearNotices();
    try {
      await onResend();
      setCode(EMPTY_CODE);
      setRemaining(RESEND_SECONDS);
      inputs.current[0]?.focus();
      setMessage("A new verification code has been sent.");
    } catch (resendError) {
      showError(resendError.message || "We couldn't resend your code. Please try again.");
    } finally {
      resending.current = false;
    }
  };

  /* render */
  return (
    <main className="av">
      {BACKGROUND}
      <style>{CSS}</style>
      <div className="av-layout">
        <section className="av-intro" aria-labelledby="av-title">
          <div className="av-eyebrow"><Leaf size={18} aria-hidden="true" />Lemora Vanam</div>
          <h1 id="av-title">{lang === "ta" ? "உங்கள் நல்வாழ்வுப் பயணத்தின் அடுத்த படி." : "Your next step towards everyday wellbeing."}</h1>
          <p>{lang === "ta" ? "உங்களுக்கு அனுப்பப்பட்ட அணுகல் குறியீட்டை உள்ளிட்டு உங்கள் பயணத்தைத் தொடரவும்." : "Enter the access code shared with you to continue your wellness journey."}</p>
          <div className="av-trust"><ShieldCheck size={22} aria-hidden="true" /><span>{lang === "ta" ? "உங்கள் குறியீட்டை யாருடனும் பகிர வேண்டாம்." : "Keep your access code private. Never share it with anyone."}</span></div>
        </section>
      <section className="av-main" aria-labelledby="av-form-title">
        <div className="av-key"><KeyRound size={24} aria-hidden="true" /></div>
        <h2 id="av-form-title">Verify your access code</h2>
        <p className="av-help">Enter the 6-digit code sent to your registered WhatsApp number and email address.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div ref={row} className="av-boxes" role="group" aria-label="6-digit verification code">
            {isVerified && <SuccessBurst className="text-[#c4e88a]" count={12} />}
            {code.map((digit, index) => (
              <div key={index} className="av-slot">
                <svg className={`av-leaf ${digit ? "on" : ""}`} viewBox="-6 -58 44 58" aria-hidden="true">
                  <path d="M0 0C-4 -26 8 -48 34 -56C38 -30 26 -8 0 0Z" fill={isVerified ? "#f2a900" : "#c4e88a"} />
                  <path d="M0 0L27 -45" stroke="#14603f" strokeWidth="2" />
                </svg>
                <input
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  aria-label={`Digit ${index + 1} of 6`}
                  aria-invalid={Boolean(error)}
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder=" "
                  // first box accepts a whole autofilled code (SMS / email autofill)
                  maxLength={index === 0 ? CODE_LENGTH : 1}
                  value={digit}
                  disabled={isVerified}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => updateCode(index, event.target.value)}
                  onPaste={(event) => handlePaste(event, index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                />
              </div>
            ))}
          </div>

          <p className="av-resend">
            Didn’t receive your code?{" "}
            <button type="button" className="av-link" onClick={handleResend} disabled={remaining > 0 || isVerified}>
              {resendLabel(lang, remaining)}
            </button>
          </p>

          {!isVerified && (
            <p role={error ? "alert" : "status"} className={`av-msg ${error ? "err" : ""}`}>{notice}</p>
          )}

          {isVerified && (
            <p role="status" className="av-done">
              Your account has been successfully verified. Welcome to Lemora Vanam!
            </p>
          )}

          <AnimatedButton type="submit" className="av-go normal-case tracking-normal shadow-none" withArrow={false} disabled={isSubmitting || isVerified}>
            {isSubmitting ? "Verifying..." : isVerified ? "Verified" : "Verify and continue"}
          </AnimatedButton>
        </form>
      </section>
      </div>

      <p className="av-foot">Secure and private, just for you</p>
    </main>
  );
}
