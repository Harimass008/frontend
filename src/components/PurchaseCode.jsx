import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, CheckCircle2, Clock3, KeyRound, Leaf, Mail, Package, Sparkles } from "lucide-react";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import AnimatedButton from "./ui/AnimatedButton";
import { validPurchaseCode } from "../data/validation";
import productJar from "../assets/product-jar.png";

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
.pc{--pc-gold:#e5c591;--pc-muted:#a9bbae;position:relative;isolation:isolate;width:100%;max-width:100%;min-height:100dvh;
  overflow-x:clip;background:#091d18;color:#f6efdf;padding:5.5rem max(1.25rem,env(safe-area-inset-left)) calc(4rem + env(safe-area-inset-bottom));
  font:400 15px/1.6 system-ui,sans-serif}
.pc,.pc *,.pc *::before,.pc *::after{box-sizing:border-box}
.pc :where(h1,h2,h3,p,ol,ul,dl,dd){margin:0;padding:0}
.pc :where(h1,h2,h3,p,button,span,dd,dt){overflow-wrap:anywhere}
.pc :where(button,input):focus-visible{outline:2px solid #f4d9a5;outline-offset:4px}
.pc-ambient{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none;
  background:radial-gradient(ellipse at 10% 25%,#68875b1f,transparent 45%),radial-gradient(ellipse at 90% 0%,#ddbf7b0f,transparent 45%)}
.pc-ambient::after{content:"";position:absolute;inset:0;background-image:radial-gradient(#d6c09440 .6px,transparent .6px);background-size:26px 26px;opacity:.17;mask-image:linear-gradient(#000,transparent)}
.pc-wrap{width:100%;max-width:1160px;margin:auto}
.pc-topline{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;padding-bottom:1.25rem;border-bottom:1px solid #d9c49924}
.pc-wordmark,.pc-eyebrow{display:flex;align-items:center;gap:.6rem;font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--pc-gold)}
.pc-wordmark{font-weight:600;letter-spacing:.14em}
.pc-topnote{display:flex;align-items:center;gap:.5rem;font-size:.75rem;color:var(--pc-muted)}
.pc-topnote i{width:6px;height:6px;border-radius:50%;background:#b9ce9c;box-shadow:0 0 10px #b9ce9c66}
.pc-hero{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);align-items:center;gap:clamp(2rem,6vw,5rem);padding:3rem 0}
.pc-hero>*{min-width:0}
.pc h1{font:500 clamp(2.4rem,4.5vw,4.4rem)/1.08 'Fraunces',Georgia,serif;letter-spacing:-.045em;margin:1.1rem 0;max-width:13ch}
.pc h1 em{font-weight:400;color:#dbc28f}
.pc-intro{max-width:29rem;color:var(--pc-muted);font-size:.95rem;line-height:1.8}
.pc-showcase{position:relative;display:grid;place-items:center;height:clamp(240px,31vw,340px);margin-top:1rem}
.pc-showcase::before{content:"";position:absolute;width:min(90%,320px);aspect-ratio:1;border-radius:50%;border:1px solid #d4c18f24;background:radial-gradient(ellipse,#91b6741a,transparent 70%)}
.pc-showcase::after{content:"";position:absolute;bottom:8%;width:65%;height:20px;border-radius:50%;background:#0007;filter:blur(12px)}
.pc-showcase img{position:relative;z-index:1;width:auto;max-width:78%;height:88%;object-fit:contain;filter:drop-shadow(0 18px 20px #0006)}
.pc-product-label{display:flex;justify-content:center;align-items:center;gap:.65rem;font-size:.65rem;letter-spacing:.17em;text-transform:uppercase;color:var(--pc-muted)}
.pc-product-label::before,.pc-product-label::after{content:"";height:1px;width:32px;background:#d4c18f33}
.pc-panel{position:relative;border:1px solid #ddc28c38;border-radius:24px;padding:clamp(1.25rem,3vw,2.25rem);
  background:linear-gradient(145deg,#294337b3,#102a22ee);box-shadow:0 25px 65px #0003,inset 0 1px #fff1;
  transition:border-color .3s ease,box-shadow .3s ease,transform .3s ease}
.pc-panel:hover{border-color:#ddc28c60;box-shadow:0 28px 75px #0004,0 0 38px #e5c59122,inset 0 1px #fff1;transform:translateY(-2px)}
.pc-panel::before{content:"";position:absolute;inset:0 20% auto;height:1px;background:linear-gradient(90deg,transparent,#ead09a88,transparent)}
.pc-icon{display:grid;place-items:center;width:48px;height:48px;border:1px solid #d9c28b44;border-radius:14px;background:#e5c5910a;color:var(--pc-gold);margin-bottom:1.5rem}
.pc h2{font:500 clamp(1.5rem,2.5vw,2rem)/1.25 'Fraunces',Georgia,serif;letter-spacing:-.025em}
.pc-card-copy{color:var(--pc-muted);font-size:.85rem;margin-top:.7rem!important}
.pc form{margin-top:1.75rem}
.pc label{display:block;font-size:.75rem;color:#e4d9c2;font-weight:600;margin-bottom:.55rem}
.pc-input-shell{display:flex;align-items:center;gap:.75rem;padding:0 1rem;background:#071b16;border:1px solid #c8c6a342;border-radius:12px;color:#c6b990;transition:border-color .2s ease,box-shadow .2s ease}
.pc-input-shell:focus-within{border-color:var(--pc-gold);box-shadow:0 0 0 3px #e5c59126,0 0 22px #e5c59124}
.pc-input-shell:has([aria-invalid="true"]){border-color:#e9a097}
.pc-input-shell svg{flex-shrink:0}
.pc-input{width:100%;min-width:0;min-height:56px;padding:.8rem 0;border:0;background:transparent;color:#fff1d1;font:600 17px/1.5 system-ui,sans-serif;letter-spacing:.08em}
.pc .pc-input:focus-visible{outline:none}
.pc-input::placeholder{font-size:14px;letter-spacing:0;font-weight:400}
.pc-error{color:#ffc0b6;font-size:.78rem;margin-top:.55rem!important;animation:pc-msg-in .25s ease both}
@keyframes pc-msg-in{from{opacity:0;transform:translateY(-4px)}}
.pc .pc-go{width:100%;min-height:54px;margin-top:1rem;border-radius:12px;background:linear-gradient(110deg,#ccac72,#f2d9a5,#d5b57d);color:#172a20;
  font-size:.85rem;text-transform:none;letter-spacing:.02em;box-shadow:0 6px 22px #0002;padding:.8rem 1rem}
.pc .pc-go>span{display:inline-flex;align-items:center;justify-content:center;gap:.5rem}
.pc-helper{display:flex;gap:.55rem;align-items:flex-start;color:var(--pc-muted);font-size:.72rem;margin-top:1rem!important}
.pc-helper svg{flex-shrink:0;margin-top:2px}
.pc-card-footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem;border-top:1px solid #e0cba323;margin-top:1.75rem;padding-top:1rem;font-size:.7rem;color:#aec0ae}
.pc-card-footer span{display:flex;align-items:center;gap:.4rem}
.pc-card-footer b{color:var(--pc-gold);font-weight:500}
.pc-success{position:relative;margin-top:1.5rem;padding:1.25rem;border:1px solid #afce9455;border-radius:12px;background:#afce940a;animation:pc-success-in .45s cubic-bezier(.2,.8,.2,1) both}
.pc-success>svg{color:#c2d6a5;margin-bottom:.75rem;transform-origin:center;animation:pc-check .55s cubic-bezier(.2,1.4,.4,1) both}
@keyframes pc-success-in{from{opacity:0;transform:translateY(10px) scale(.98)}}
@keyframes pc-check{0%{opacity:0;transform:scale(.2) rotate(-25deg)}60%{opacity:1;transform:scale(1.2) rotate(6deg)}100%{transform:scale(1) rotate(0)}}
.pc-code{font:600 1.4rem/1.5 system-ui,sans-serif;letter-spacing:.1em;color:#f1d5a0;overflow-wrap:anywhere}
.pc-success p:last-child{font-size:.85rem;color:var(--pc-muted);margin-top:.5rem}
.pc-edit{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 .25rem;background:none;border:0;color:var(--pc-gold);text-align:center;text-decoration:underline;text-underline-offset:4px;font-size:.8rem;cursor:pointer}
.pc-process{padding:2rem 0 2.5rem;border-top:1px solid #d9c49924;border-bottom:1px solid #d9c49924}
.pc-section-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.75rem}
.pc-section-head h2{font-size:1.5rem}
.pc-badge{display:inline-flex;align-items:center;gap:.45rem;border:1px solid #e5c59133;border-radius:99px;padding:.35rem .7rem;color:#d5c399;font-size:.67rem}
.pc-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.5rem;list-style:none}
.pc-steps li{display:flex;align-items:flex-start;gap:.9rem;min-width:0;transition:transform .25s ease}
.pc-steps li:hover{transform:translateY(-2px)}
.pc-step-number{flex-shrink:0;width:38px;height:38px;display:grid;place-items:center;border:1px solid #d7c1972b;border-radius:50%;font-size:.75rem;color:var(--pc-muted);transition:box-shadow .25s ease}
.pc-steps li:hover .pc-step-number{box-shadow:0 0 0 5px #e1c08a14,0 0 18px #e1c08a33}
.pc-steps .now .pc-step-number{background:#e1c08a;color:#172a20;box-shadow:0 0 0 5px #e1c08a0a}
.pc-steps .complete .pc-step-number{color:#c2d6a5;border-color:#c2d6a555}
.pc-steps b{display:block;font-size:.82rem;color:#eee3ca;font-weight:500;margin:3px 0 .4rem}
.pc-steps p{font-size:.75rem;color:var(--pc-muted);line-height:1.7}
.pc-details{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(1.5rem,5vw,4rem);padding-top:2.5rem}
.pc-details>*{min-width:0}
.pc-details h2{margin:1rem 0}
.pc-details-copy{color:var(--pc-muted);font-size:.85rem;max-width:26rem}
.pc-tabs{display:flex;gap:1.25rem;border-bottom:1px solid #d9c49924;margin-bottom:.75rem}
.pc-tabs button{position:relative;flex:1;min-width:0;display:inline-flex;align-items:center;justify-content:center;min-height:44px;background:none;border:0;border-bottom:2px solid transparent;padding:.7rem .5rem;color:var(--pc-muted);text-align:center;font:500 .8rem/1.5 inherit;cursor:pointer;transition:color .2s ease}
.pc-tabs button[aria-pressed="true"]{border-bottom-color:transparent;color:#f3dfb9}
.pc-tab-ink{position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:2px;background:var(--pc-gold)}
.pc-list{list-style:none}.pc-list li{display:flex;align-items:flex-start;gap:.65rem;padding:.7rem 0;color:#c5d0c3;font-size:.8rem;border-bottom:1px solid #d9c49914}
.pc-list svg{color:#cbb98b;flex-shrink:0;margin-top:3px}
.pc-info div{padding:.7rem 0;border-bottom:1px solid #d9c49918;font-size:.8rem}
.pc-info dt{color:#f0dfbd;margin-bottom:.2rem}.pc-info dd{color:var(--pc-muted)}
.pc-footer{text-align:center;font-size:.7rem;color:#91a796;letter-spacing:.035em;padding-top:3rem}
.pc-ta :where(h1,h2){font-family:"Noto Sans Tamil","Nirmala UI",sans-serif;line-height:1.5;letter-spacing:0}
.pc-ta h1{max-width:none;font-size:clamp(1.8rem,3vw,3rem)}
@media(max-width:760px){.pc-hero{grid-template-columns:minmax(0,1fr);gap:2rem;padding:2rem 0}.pc h1{max-width:19ch}.pc-showcase{height:240px}
 .pc-details{grid-template-columns:minmax(0,1fr);gap:1.5rem}.pc-steps{grid-template-columns:minmax(0,1fr);gap:1.25rem}
 .pc-topnote{font-size:.65rem}.pc{padding-top:5rem}}
@media(max-width:380px){.pc-panel{padding:1.1rem}.pc-topline{align-items:flex-start}.pc-showcase{height:210px}}
@media(prefers-reduced-motion:reduce){.pc-panel,.pc-input-shell,.pc-steps li,.pc-step-number,.pc-tabs button{transition:none}.pc-panel:hover,.pc-steps li:hover{transform:none}.pc-error,.pc-success,.pc-success>svg{animation:none}}
`;

export default function PurchaseCode({ onSubmitCode }) {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [view, setView] = useState(0);
  const input = useRef(null);
  const { lang } = useLang();
  const reduce = useReducedMotion();
  const tamil = lang === "ta";
  const copy = (en, ta) => tamil ? ta : en;
  const t = (text) => translateText(text, lang);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setSubmissionError("");
    if (validPurchaseCode(code)) {
      setFailed(false);
      if (!onSubmitCode) {
        setSubmissionError(copy("Code submission is currently unavailable. Please contact support.", "குறியீட்டை இப்போது சமர்ப்பிக்க முடியவில்லை. உதவிக் குழுவைத் தொடர்புகொள்ளவும்."));
        return;
      }
      setBusy(true);
      try {
        await onSubmitCode(code.trim());
        setSubmitted(true);
      } catch {
        setSubmissionError(copy("Your code could not be submitted. Please try again.", "உங்கள் குறியீட்டைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."));
      } finally {
        setBusy(false);
      }
      return;
    }
    setFailed(true);
    input.current?.focus();
    if (!reduce) input.current?.animate?.(
      [0, -10, 10, -6, 6, 0].map(x => ({ transform: `translateX(${x}px)` })),
      { duration: 450 },
    );
  };

  const steps = [
    [copy("Request received", "கோரிக்கை பெறப்பட்டது"), copy("Thank you for choosing Lemora Vanam.", "லெமோரா வனத்தைத் தேர்ந்தெடுத்ததற்கு நன்றி.")],
    [copy("Waiting for approval", "ஒப்புதலுக்காகக் காத்திருக்கிறது"), copy("Our team will review your details within approximately 48 hours.", "எங்கள் குழு சுமார் 48 மணி நேரத்திற்குள் உங்கள் விவரங்களை மதிப்பாய்வு செய்யும்.")],
    [copy("Your code arrives", "உங்கள் குறியீடு வந்தடையும்"), copy("Look out for your code on your registered WhatsApp number and email.", "உங்கள் பதிவு செய்யப்பட்ட வாட்ஸ்அப் எண் மற்றும் மின்னஞ்சலில் குறியீட்டை எதிர்பாருங்கள்.")],
  ];

  return (
    <main className={`pc ${tamil ? "pc-ta" : ""}`} data-i18n-managed>
      <style>{CSS}</style>
      <div className="pc-ambient" aria-hidden="true" />
      <div className="pc-wrap">
        <div className="pc-topline">
          <span className="pc-wordmark"><Leaf size={18} aria-hidden="true" />{copy("Lemora Vanam", "லெமோரா வனம்")}</span>
          <span className="pc-topnote"><i aria-hidden="true" />{copy("A little closer to everyday wellbeing", "தினசரி நல்வாழ்வை நோக்கி ஒரு படி")}</span>
        </div>

        <div className="pc-hero">
          <section aria-labelledby="pc-title">
            <span className="pc-eyebrow"><Sparkles size={14} aria-hidden="true" />{copy("Your next chapter", "உங்கள் அடுத்த அத்தியாயம்")}</span>
            <h1 id="pc-title">{copy("Goodness, made for ", "உங்களுக்காக உருவான ")}<em>{copy("your everyday.", "தினசரி நல்வாழ்வு.")}</em></h1>
            <p className="pc-intro">{copy("Your wellness journey starts here. Take the next step towards a thoughtful daily nutrition routine.", "உங்கள் நல்வாழ்வுப் பயணம் இங்கே தொடங்குகிறது. அன்றாட ஊட்டச்சத்து வழக்கத்தை நோக்கி அடுத்த படியை எடுங்கள்.")}</p>
            <div className="pc-showcase">
              <motion.img src={productJar} alt={copy("Lemora Vanam nutritional powder jar", "லெமோரா வனம் ஊட்டச்சத்து பொடி")} decoding="async"
                animate={reduce ? { y: 0 } : { y: [0, -9, 0] }} transition={{ duration: 6, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }} />
            </div>
            <p className="pc-product-label">{copy("A daily ritual of wellbeing", "தினசரி நல்வாழ்வுப் பழக்கம்")}</p>
          </section>

          <section className="pc-panel" aria-labelledby="pc-code-title">
            <div className="pc-icon"><KeyRound size={23} aria-hidden="true" /></div>
            <h2 id="pc-code-title">{copy("Have a purchase code?", "வாங்குதல் குறியீடு உள்ளதா?")}</h2>
            <p className="pc-card-copy">{copy("Your next step is simple. Enter your code below to submit it for approval.", "அடுத்த படி எளிதானது. ஒப்புதலுக்காக உங்கள் குறியீட்டை கீழே உள்ளிடவும்.")}</p>
            {submitted ? (
              <>
                <div className="pc-success" role="status">
                  <CheckCircle2 size={28} aria-hidden="true" />
                  <p className="pc-code">{code.trim()}</p>
                  <p>{copy("Code submitted. Awaiting admin approval.", "குறியீடு சமர்ப்பிக்கப்பட்டது. நிர்வாக ஒப்புதலுக்காகக் காத்திருக்கிறது.")}</p>
                </div>
                <button className="pc-edit" type="button" onClick={() => setSubmitted(false)}>{copy("Edit code", "குறியீட்டைத் திருத்தவும்")}</button>
              </>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <label htmlFor="purchase-code">{copy("Purchase code", "வாங்குதல் குறியீடு")}</label>
                <div className="pc-input-shell">
                  <KeyRound size={17} aria-hidden="true" />
                  <input ref={input} id="purchase-code" className="pc-input" value={code}
                    onChange={event => { setCode(event.target.value); setFailed(false); setSubmissionError(""); }}
                    disabled={busy} maxLength={32}
                    aria-invalid={failed} aria-describedby={failed ? "purchase-code-error" : "pc-input-help"}
                    placeholder={copy("Enter your purchase code", "உங்கள் குறியீட்டை உள்ளிடவும்")} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
                </div>
                {failed && <p id="purchase-code-error" className="pc-error" role="alert">{copy("Use 6–32 letters or digits, with optional single hyphens between groups.", "6–32 ஆங்கில எழுத்துகள் அல்லது எண்களை உள்ளிடவும். குழுக்களுக்கு இடையே ஒற்றை இணைப்புக்குறி பயன்படுத்தலாம்.")}</p>}
                {submissionError && <p className="pc-error" role="alert">{submissionError}</p>}
                <AnimatedButton type="submit" className="pc-go" withArrow={false} disabled={busy} aria-busy={busy}>{busy ? copy("Submitting…", "சமர்ப்பிக்கிறது…") : copy("Submit purchase code", "குறியீட்டைச் சமர்ப்பிக்கவும்")}<ArrowRight size={17} aria-hidden="true" /></AnimatedButton>
                <p id="pc-input-help" className="pc-helper"><Mail size={14} aria-hidden="true" />{copy("Use the code shared with your registered email or WhatsApp number.", "உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சல் அல்லது வாட்ஸ்அப் எண்ணுக்கு அனுப்பிய குறியீட்டைப் பயன்படுத்தவும்.")}</p>
              </form>
            )}
            <div className="pc-card-footer"><span><Clock3 size={14} aria-hidden="true" />{copy("Approval window", "ஒப்புதல் காலம்")}</span><b>{copy("Up to 48 hours", "48 மணி நேரம் வரை")}</b></div>
          </section>
        </div>

        <section className="pc-process" aria-labelledby="pc-status">
          <div className="pc-section-head" data-reveal>
            <h2 id="pc-status">{copy("What happens next", "அடுத்து என்ன நடக்கும்")}</h2>
            <span className="pc-badge"><Clock3 size={13} aria-hidden="true" />{copy("A simple, three-step journey", "எளிய மூன்று படிகள்")}</span>
          </div>
          <ol className="pc-steps">
            {steps.map(([title, text], index) => (
              <li key={index} data-reveal className={index === 0 ? "complete" : index === 1 ? "now" : ""} aria-current={index === 1 ? "step" : undefined}>
                <span className="pc-step-number" aria-hidden="true">{index === 0 ? <Check size={16} /> : `0${index + 1}`}</span>
                <div><b>{title}</b><p>{text}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="pc-details" aria-labelledby="pc-about-title">
          <div data-reveal>
            <span className="pc-eyebrow"><Package size={15} aria-hidden="true" />{copy("Meet your daily companion", "உங்கள் தினசரி துணை")}</span>
            <h2 id="pc-about-title">{copy("Nutrition for your everyday.", "உங்கள் அன்றாட ஊட்டச்சத்து.")}</h2>
            <p className="pc-details-copy">{copy("A nutritional drink / malt powder designed to complement a balanced diet and different lifestyle needs. Refer to the product label for suitability and serving details.", "சமச்சீர் உணவு மற்றும் பல்வேறு வாழ்க்கைமுறைத் தேவைகளுக்குத் துணையாக ஊட்டச்சத்து பானம் / மால்ட் பொடி. பொருத்தம் மற்றும் பரிமாறும் விவரங்களுக்கு தயாரிப்பு லேபிளைப் பார்க்கவும்.")}</p>
          </div>
          <div data-reveal>
            <div className="pc-tabs" aria-label={copy("Product details", "தயாரிப்பு விவரங்கள்")}>
              {[copy("Product highlights", "தயாரிப்பு சிறப்புகள்"), copy("Product information", "தயாரிப்பு தகவல்")].map((name, index) => (
                <button key={index} type="button" aria-pressed={view === index} aria-controls="pc-detail-content" onClick={() => setView(index)}>
                  {name}
                  {view === index && (
                    <motion.span
                      layoutId="pc-tab-ink"
                      className="pc-tab-ink"
                      transition={{ duration: reduce ? 0 : 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                    />
                  )}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                id="pc-detail-content"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}
              >
                {view === 0 ? <ul className="pc-list">{HIGHLIGHTS.map(item => <li key={item}><Leaf size={14} aria-hidden="true" /><span>{t(item)}</span></li>)}</ul>
                  : <dl className="pc-info">{INFO.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{t(value)}</dd></div>)}</dl>}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
        <footer className="pc-footer">{copy("Thank you for being a part of Lemora Vanam.", "லெமோரா வனத்தின் ஒரு பகுதியாக இருப்பதற்கு நன்றி.")}</footer>
      </div>
    </main>
  );
}
