import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Leaf, LockKeyhole, Mail, Phone, Sparkles, UserRound } from "lucide-react";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/Logo-mark.png";
import { validateSignupField as validate } from "../data/validation";
import { callApi, loginUser, loginWithGoogle, MOCK, USE_MOCK } from "../data/auth";

const NEXT_PAGE = "/dashboard";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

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

// All visual styles are scoped here so this component is a drop-in replacement.
const css = `
.uf-shell {
  --uf-gold: #edc989; --uf-cream: #fff7e6; --uf-muted: #c7d6c9;
  --uf-edge: #edc98935; --uf-surface: #112c24;
  --uf-gutter: clamp(.875rem, 3.2vw, 2.5rem);
  --uf-top: calc(4.4rem + env(safe-area-inset-top, 0px));
  --uf-bottom: calc(4.25rem + env(safe-area-inset-bottom, 0px));
  --uf-viewport: 100vh;
  position: relative; isolation: isolate; block-size: auto;
  min-inline-size: 0; inline-size: 100%; max-inline-size: 100%;
  min-block-size: var(--uf-viewport); color: var(--uf-cream);
  background: #071810; color-scheme: dark;
}
/* Fallback for older browsers; dynamic vh tracks mobile address bar changes.
   Content is never constrained to viewport height, including while typing. */
@supports (height:100svh) { .uf-shell { --uf-viewport:100svh; } }
@supports (height:100dvh) { .uf-shell { --uf-viewport:100dvh; } }
.uf-shell *, .uf-shell *::before, .uf-shell *::after { box-sizing:border-box; }
.uf-shell :where(input,button,a) { scroll-margin-block:var(--uf-top) var(--uf-bottom); }
.uf-shell :where(h1,h2,p,label,button) { overflow-wrap:break-word; }
.uf-bg { position: absolute; inset: 0; z-index:-1; overflow:hidden; pointer-events:none;
  background: radial-gradient(ellipse at 12% 30%, #496b42 0, transparent 35%),
    radial-gradient(ellipse at 90% 18%, #a57d3933, transparent 36%),
    linear-gradient(145deg,#122f23 0,#091d17 43%,#040d0b 100%); }
.uf-bg::before { content:""; position:absolute; inset:0; opacity:.23;
  background-image: linear-gradient(90deg,#f5e9ce12 1px,transparent 1px),
    linear-gradient(#f5e9ce12 1px,transparent 1px); background-size: 64px 64px;
  mask-image:linear-gradient(to bottom,transparent,#000 32%,transparent 94%); }
.uf-bg::after { content:""; position:absolute; inset:auto -10% -30% -10%; height:70%;
  background:radial-gradient(ellipse at center,#99bf562b,transparent 65%); }
.uf-layout {
  inline-size:100%; min-inline-size:0; block-size:auto;
  min-block-size:var(--uf-viewport); max-inline-size:74rem;
  padding-block:var(--uf-top) var(--uf-bottom);
  padding-inline:max(var(--uf-gutter),env(safe-area-inset-left,0px))
                 max(var(--uf-gutter),env(safe-area-inset-right,0px));
  margin-inline:auto; display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  gap:clamp(1.25rem,3.7vw,3.5rem); align-items:center; }
.uf-layout > * { min-inline-size:0; }
.uf-brand { min-width:0; text-align:center; align-self:center; }
.uf-kicker { display:inline-flex; align-items:center; gap:.55rem; color:var(--uf-gold);
  font-size:.74rem; letter-spacing:.18em; text-transform:uppercase; }
.uf-brand h2 { margin:.35rem 0 .65rem; font-family:Cinzel,Georgia,serif;
  font-size:clamp(1.65rem,3.65vw,3.1rem); line-height:1.18; letter-spacing:.035em; }
.uf-brand p { max-width:31rem; margin:0 auto; color:var(--uf-muted); font-size:clamp(.92rem,1.4vw,1.1rem); line-height:1.7; }
.uf-stage { position:relative; width:min(100%, 25rem, 46vh); width:min(100%, 25rem, 46svh); aspect-ratio:1; margin:0 auto .55rem;
  display:grid; place-items:center; perspective:1000px; touch-action:pan-y; }
.uf-3d { position:relative; width:88%; aspect-ratio:1; display:grid; place-items:center;
  transform-style:preserve-3d; }
.uf-halo { position:absolute; width:88%; height:88%; border-radius:50%; background:radial-gradient(circle,#efcf8040,transparent 67%);
  transform:translateZ(-45px); pointer-events:none; }
.uf-orbit { position:absolute; width:92%; height:92%; border:1px solid #edc98966; border-radius:50%;
  transform:rotateX(58deg) rotateZ(-28deg) translateZ(-16px); box-shadow:0 0 28px #edc98922; }
.uf-orbit--outer { width:104%; height:104%; border-color:#b7d09f35; transform:rotateY(57deg) rotateZ(28deg) translateZ(6px); }
.uf-orbit--inner { width:72%; height:72%; border-style:dashed; border-color:#ead4aa40; transform:rotateX(18deg) rotateZ(35deg) translateZ(12px); }
.uf-medallion { position:relative; transform:translateZ(40px); width:64%; aspect-ratio:1; border-radius:50%;
  display:grid; place-items:center; background:radial-gradient(circle at 35% 20%,#365542,#0c2019 70%);
  border:1px solid #f8d7937a; box-shadow:inset 0 0 32px #edc98919,0 24px 60px #0009,0 0 36px #f0d49325; }
.uf-medallion img { width:76%; height:76%; object-fit:contain; filter:drop-shadow(0 0 15px #e5bb7250); }
.uf-orb { position:absolute; width:clamp(8px,2vw,15px); aspect-ratio:1; border-radius:50%;
  background:#f5d792; box-shadow:0 0 14px #f3c86e; animation:uf-float 6s ease-in-out infinite; }
.uf-orb:nth-of-type(1){left:8%;top:44%;animation-delay:-1s;}
.uf-orb:nth-of-type(2){right:12%;top:26%;animation-delay:-3s;}
.uf-orb:nth-of-type(3){right:30%;bottom:8%;animation-delay:-2s;width:8px;}
@keyframes uf-float { 0%,100%{transform:translate3d(0,-5px,45px);opacity:.7} 50%{transform:translate3d(0,8px,45px);opacity:1} }
.uf-divider { display:flex; align-items:center; justify-content:center; gap:.7rem; color:#dacfab; font-size:.72rem;
  letter-spacing:.1em; margin-top:1.1rem; }
.uf-divider::before,.uf-divider::after {content:"";height:1px;width:2.1rem;background:#edc98945;}
.uf-panel { position:relative; min-inline-size:0; inline-size:100%; max-inline-size:34rem;
  block-size:auto; margin-inline:auto; scroll-margin-block:var(--uf-top) var(--uf-bottom);
  border-radius:clamp(1.15rem,2.2vw,1.8rem); padding:clamp(1rem,2.4vw,2rem);
  border:1px solid #edc9894a; background:linear-gradient(150deg,#1c3a2fee,#0c211bee);
  box-shadow:0 30px 65px #0006,inset 0 1px 0 #fff1; }
.uf-panel::before {content:"";position:absolute;inset:0 16% auto;height:1px;
  background:linear-gradient(90deg,transparent,#edc989c9,transparent); pointer-events:none;}
.uf-panel-header { text-align:left; margin-bottom:clamp(.85rem,1.7vw,1.2rem); }
.uf-badge {display:inline-flex;align-items:center;gap:.45rem;color:var(--uf-gold);font-size:.78rem;
  background:#edc98912;border:1px solid var(--uf-edge);border-radius:99px;padding:.35rem .7rem; }
.uf-panel-header h1 {margin:.9rem 0 .45rem; font-family:Cinzel,Georgia,serif; line-height:1.18;
  font-size:clamp(1.6rem,3vw,2.45rem); color:var(--uf-cream);font-weight:600;overflow-wrap:anywhere;}
.uf-description {margin:0;color:var(--uf-muted);font-size:.93rem;line-height:1.6;}
.uf-fields {display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(.75rem,1.35vw,1rem);text-align:left;min-width:0;}
.uf-field {min-width:0;}
.uf-label {display:block;font-size:.88rem;font-weight:600;color:#f9efdc;margin-bottom:.42rem;}
.uf-input-wrap {position:relative;display:flex;align-items:center;min-width:0;}
.uf-input-icon {position:absolute;left:.9rem;pointer-events:none;color:#dfc480;}
.uf-input {width:100%;min-width:0;min-height:max(48px,2.9rem);border:1px solid #dec99840;border-radius:.85rem;
  background:#071913bf;color:#fff7e6;padding:.65rem .9rem .65rem 2.75rem;
  font:inherit;font-size:16px;line-height:1.45;transition:border-color .18s,box-shadow .18s,background .18s;}
.uf-input--password {padding-right:3.3rem;}
.uf-input:focus {outline:none;border-color:var(--uf-gold);box-shadow:0 0 0 3px #edc98922;background:#0b2018;}
.uf-input[aria-invalid="true"] {border-color:#fba7ab;}
.uf-input:disabled {opacity:.74;}
.uf-toggle {position:absolute;right:.4rem;display:grid;place-items:center;justify-content:center;width:44px;min-height:44px;
  border-radius:.65rem;color:var(--uf-gold);background:transparent;cursor:pointer;}
.uf-toggle:hover {background:#edc98912;}
.uf-field-error,.uf-caps {margin:.42rem 0 0;color:#ffc3c3;font-size:.8rem;line-height:1.5;overflow-wrap:anywhere;}
.uf-caps {color:#f4d795;}
.uf-strength {display:flex;gap:.35rem;margin:.55rem 0 .3rem;}
.uf-strength span {height:4px;flex:1;background:#adc3a52a;border-radius:20px;}
.uf-strength span[data-filled="true"] {background:linear-gradient(90deg,#bd9e57,#edc989);}
.uf-strength-text {color:var(--uf-muted);font-size:.78rem;}
.uf-options {display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-top:.8rem;}
.uf-checkbox-label {display:inline-flex;align-items:center;gap:.6rem;min-height:44px;text-align:left;font-size:.86rem;color:var(--uf-muted);cursor:pointer;}
.uf-checkbox-label input {accent-color:var(--uf-gold);width:1.05rem;height:1.05rem;flex-shrink:0;}
.uf-status {margin:1rem 0 0;display:flex;align-items:flex-start;gap:.55rem;padding:.65rem .8rem;
  border-radius:.75rem;font-size:.86rem;line-height:1.5;overflow-wrap:anywhere;}
.uf-status--error {color:#ffc8c8;background:#702c302e;border:1px solid #ee99984d;}
.uf-status--success {color:#c6f6cc;background:#326b4133;border:1px solid #9fe3b04d;}
.uf-status svg {flex-shrink:0;margin-top:2px;}
.uf-submit {display:flex;align-items:center;justify-content:center;gap:.65rem;width:100%;min-height:max(48px,2.95rem);
  margin-top:1rem;padding:.7rem 1rem;border-radius:.9rem;border:1px solid #f7dba0;
  color:#14281c;font-weight:700;line-height:1.4;background:linear-gradient(115deg,#d7ad64,#ffe7b6,#d6a85d);
  box-shadow:0 8px 22px #edc98921;cursor:pointer;transition:filter .18s,box-shadow .18s;overflow-wrap:anywhere;}
.uf-submit:hover {filter:brightness(1.06);box-shadow:0 12px 30px #edc98934;}
.uf-submit:disabled {opacity:.7;cursor:wait;}
.uf-submit svg {flex-shrink:0;}
.uf-footer {display:flex;justify-content:center;flex-wrap:wrap;gap:.35rem .8rem;margin-top:.8rem;text-align:center;}
.uf-link {color:#edc989;min-height:44px;padding:0 .25rem;background:none;cursor:pointer;font-size:.86rem;line-height:1.4;
  display:inline-flex;align-items:center;justify-content:center;gap:.45rem;text-align:center;text-decoration:underline;text-underline-offset:4px;}
.uf-link:hover {color:#fff5dc;} .uf-link:disabled {opacity:.55;cursor:not-allowed;}
.uf-shell :where(button,input):focus-visible {outline:2px solid #f6dba7;outline-offset:3px;}
.uf-google {margin-top:1rem;} .uf-google-separator {display:flex;align-items:center;gap:.75rem;font-size:.8rem;color:var(--uf-muted);}
.uf-google-separator::before,.uf-google-separator::after {content:"";height:1px;background:#edc98936;flex:1;}
.uf-google-box {display:flex;min-width:0;max-width:100%;justify-content:center;min-height:44px;margin-top:.65rem;color-scheme:light;}
.uf-google-test {display:inline-flex;width:100%;min-height:44px;align-items:center;justify-content:center;padding:0 1rem;border:1px solid var(--uf-edge);color:var(--uf-cream);border-radius:.8rem;background:#fff1;text-align:center;cursor:pointer;}
.uf-google-box[aria-disabled="true"]{opacity:.6;}
.uf-shell[data-paused="true"] .uf-orb {animation-play-state:paused;}
html.lang-ta .uf-shell :is(h1,h2,p,button,label,small,span) {font-family:"Noto Sans Tamil","Nirmala UI",sans-serif;letter-spacing:normal;line-height:1.55;}
/* Large layout: reduce registration height without visual/keyboard reordering. */
@media(min-width:1200px) {
 .uf-shell[data-auth-tab="register"] .uf-fields {
   grid-template-columns:repeat(2,minmax(0,1fr));
 }
 .uf-shell[data-auth-tab="register"] .uf-field[data-field="phone"] {grid-column:1/-1;}
}
/* Tablet and phone: compact horizontal brand above the complete form. */
@media(max-width:860px) {
 .uf-shell {--uf-top:calc(4.05rem + env(safe-area-inset-top,0px));--uf-bottom:calc(6.5rem + env(safe-area-inset-bottom,0px));}
 .uf-layout {grid-template-columns:minmax(0,1fr);gap:clamp(.85rem,2.9vw,1.5rem);
   max-inline-size:35rem;align-content:safe center;}
 .uf-brand {display:grid;grid-template-columns:minmax(0,clamp(4.55rem,22vw,7.6rem)) minmax(0,1fr);
   grid-template-rows:auto auto auto;column-gap:clamp(.65rem,3vw,1rem);row-gap:.22rem;
   text-align:left;align-items:center;}
 .uf-stage {grid-column:1;grid-row:1/4;width:100%;margin:0;}
 .uf-kicker,.uf-brand h2,.uf-brand p {grid-column:2;margin:0;min-width:0;}
 .uf-kicker {font-size:.7rem;letter-spacing:.05em;gap:.3rem;}
 .uf-brand h2 {font-size:clamp(1.15rem,4.4vw,1.95rem);line-height:1.2;}
 .uf-brand p {font-size:clamp(.77rem,2.6vw,.94rem);line-height:1.45;}
 .uf-divider {display:none;}
 .uf-panel {max-inline-size:100%; padding:clamp(1rem,3.6vw,1.6rem);}
 .uf-panel-header h1 {font-size:clamp(1.5rem,5.8vw,2rem);}
}
/* Narrow phones: avoid row squeeze around the password eye/Google button. */
@media(max-width:380px) {
 .uf-shell {--uf-gutter:.75rem;}
 .uf-layout {gap:.85rem;}
 .uf-panel {padding:.95rem;border-radius:1rem;}
 .uf-panel-header h1 {font-size:1.45rem;}
 .uf-options {column-gap:.45rem;row-gap:0;}
 .uf-brand h2 {font-size:1.1rem;}
 .uf-brand p {font-size:.78rem;}
 .uf-orb {display:none;}
 .uf-field-error,.uf-status {overflow-wrap:anywhere;}
}
@media(max-height:540px) {
 .uf-shell {--uf-bottom:calc(6.5rem + env(safe-area-inset-bottom,0px));}
}
/* Short desktop/laptop screens: smaller visual and spacing; no hard max-height. */
@media(max-height:760px) and (min-width:861px) {
 .uf-shell {--uf-top:calc(4rem + env(safe-area-inset-top,0px));}
 .uf-layout {gap:clamp(1rem,3vw,2.5rem);}
 .uf-panel {padding:clamp(1rem,1.65vw,1.5rem);}
 .uf-stage {width:min(100%,17rem,40vh);width:min(100%,17rem,40svh);}
 .uf-brand h2 {font-size:clamp(1.5rem,3.15vw,2.5rem);}
 .uf-fields {gap:.72rem;}
 .uf-panel-header {margin-bottom:.8rem;}
}
@media(max-height:620px) and (min-width:861px) {
 .uf-layout {align-items:start;}
 .uf-brand {align-self:start;}
 .uf-panel {margin-block:0;}
}
/* Phone/tablet landscape: use available width, allow ordinary page scrolling. */
@media(orientation:landscape) and (min-width:600px) and (max-width:860px) and (max-height:540px) {
 .uf-layout {max-inline-size:66rem;grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);
   align-content:start;align-items:start;gap:1rem;}
 .uf-brand {display:block;text-align:center;align-self:start;}
 .uf-stage {width:min(100%,8rem,34vh);margin:0 auto .35rem;}
 .uf-brand h2 {margin:.2rem 0;font-size:clamp(1.2rem,3vw,1.65rem);}
 .uf-panel {padding:1rem;max-inline-size:28rem;}
}
@media(max-height:660px) and (max-width:599px) {
 .uf-layout {align-content:start;gap:.7rem;}
 .uf-brand {grid-template-columns:minmax(0,4.3rem) minmax(0,1fr);}
 .uf-panel-header {margin-bottom:.75rem;}
 .uf-panel-header h1 {margin:.5rem 0 .3rem;}
 .uf-fields {gap:.7rem;}
}
@media(prefers-reduced-motion:reduce) {
 .uf-shell *, .uf-shell *::before,.uf-shell *::after {animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important;}
 .uf-3d { transform:none!important; }
}
`;

const VISUAL_COPY = {
  brand: ["Ancient wisdom. Everyday wellness.", "பழமையான ஞானம். தினசரி நல்வாழ்வு."],
  brandBody: ["Begin a simple journey towards family wellbeing.", "குடும்ப நல்வாழ்வை நோக்கிய எளிய பயணத்தைத் தொடங்குங்கள்."],
  badge: ["Your wellness journey", "உங்கள் நல்வாழ்வுப் பயணம்"],
  or: ["or continue with", "அல்லது இதன் மூலம் தொடரவும்"],
  googleTest: ["Google sign-in (test mode)", "Google உள்நுழைவு (சோதனை முறை)"],
};
const DESCRIPTIONS = {
  login: "Continue your journey into the ancient world.",
  register: "Begin your journey into a world of timeless wonders.",
  forgot: "Enter your registered email to receive a password reset link.",
};
const FIELD_ICONS = {name:UserRound,email:Mail,phone:Phone,password:LockKeyhole,confirmPassword:LockKeyhole};
const rise = {
  hidden: { opacity: 0, y: 24, rotateX: -50 },
  shown: { opacity: 1, y: 0, rotateX: 0 },
};

function AuthScene({ lang, reduce, paused }) {
  const rx=useMotionValue(0), ry=useMotionValue(0);
  const rotateX=useSpring(rx,{stiffness:140,damping:23});
  const rotateY=useSpring(ry,{stiffness:140,damping:23});
  const reset=()=>{rx.set(0);ry.set(0);};
  useEffect(()=>{ if(reduce||paused){rx.set(0);ry.set(0);} },[reduce,paused,rx,ry]);
  const move=(e)=>{
    if(reduce||paused||e.pointerType!=="mouse")return;
    const rect=e.currentTarget.getBoundingClientRect();
    rx.set(-((e.clientY-rect.top)/rect.height-.5)*15);
    ry.set(((e.clientX-rect.left)/rect.width-.5)*15);
  };
  const copy = (key) => VISUAL_COPY[key][lang === "ta" ? 1 : 0];
  return (
    <motion.aside className="uf-brand" initial={reduce?false:{scale:.2,opacity:0,rotateY:-180}}
      animate={{scale:1,opacity:1,rotateY:0}} transition={{duration:reduce?0:1.6,ease:[.2,.8,.2,1]}}
      style={{transformPerspective:900}}>
      <div className="uf-stage" onPointerMove={move} onPointerLeave={reset} aria-hidden="true">
        <motion.div className="uf-3d" style={{rotateX,rotateY}}>
          <div className="uf-halo"/>
          <div className="uf-orbit"/>
          <div className="uf-orbit uf-orbit--outer"/>
          <div className="uf-orbit uf-orbit--inner"/>
          <div className="uf-medallion"><motion.img src={logo} alt="" draggable="false" width="220" height="220"
            animate={reduce||paused?{y:0,rotateY:0}:{y:[0,-14,0],rotateY:[-18,18,-18]}}
            transition={reduce||paused?{duration:0}:{duration:7,repeat:Infinity,ease:"easeInOut"}}/></div>
          <span className="uf-orb"/><span className="uf-orb"/><span className="uf-orb"/>
        </motion.div>
      </div>
      <div className="uf-kicker"><Leaf size={15} aria-hidden="true"/> Lemora Vanam</div>
      <h2>{copy("brand")}</h2>
      <p>{copy("brandBody")}</p>
      <div className="uf-divider" aria-hidden="true"><Sparkles size={14}/><Leaf size={14}/></div>
    </motion.aside>
  );
}

/* "or" divider + Google's official button */
function GoogleAuth({ tab, lang, disabled, onCredential, onError }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);

  // Google's button needs a pixel width (max 400), so follow the card's width
  useEffect(() => {
    const element = box.current;
    if (!element) return;

    const setMeasuredWidth = () => setWidth(Math.max(0, Math.min(400, Math.floor(element.clientWidth))));
    setMeasuredWidth();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", setMeasuredWidth);
      return () => window.removeEventListener("resize", setMeasuredWidth);
    }
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(0, Math.min(400, Math.floor(entry.contentRect.width)))));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  // No client ID: test button in dev, nothing in production
  if (!GOOGLE_CLIENT_ID && !import.meta.env.DEV) return null;

  return (
    <div className="uf-google">
      <div className="uf-google-separator">{VISUAL_COPY.or[lang === "ta" ? 1 : 0]}</div>
      <div ref={box} inert={disabled} aria-disabled={disabled} className="uf-google-box">
        {!GOOGLE_CLIENT_ID ? (
          <button type="button" onClick={() => onCredential("mock-credential")} className="uf-google-test" disabled={disabled}>
            {VISUAL_COPY.googleTest[lang === "ta" ? 1 : 0]}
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
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(() => document.hidden);
  const timer = useRef(null);
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {document.removeEventListener("visibilitychange", onVisibility); clearTimeout(timer.current);};
  }, []);
  const t = (text) => translateText(text, lang);
  const copy = (key) => VISUAL_COPY[key][lang === "ta" ? 1 : 0];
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
  const [entering, setEntering] = useState(false);
  const [tries, setTries] = useState(0);
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 140, damping: 16 });
  const rotateY = useSpring(ry, { stiffness: 140, damping: 16 });
  const flat = () => { rx.set(0); ry.set(0); };
  const tilt = (e) => {
    if (reduce || paused || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    rx.set(((e.clientY - box.top) / box.height - .5) * -18);
    ry.set(((e.clientX - box.left) / box.width - .5) * 22);
  };
  useEffect(() => {
    if (reduce || paused) { rx.set(0); ry.set(0); }
  }, [reduce, paused, rx, ry]);

  const { title, button, path, fields } = TABS[tab];
  const score = [data.password.length >= 8, /[a-z]/.test(data.password) && /[A-Z]/.test(data.password), /\d/.test(data.password), /[^A-Za-z0-9]/.test(data.password)].filter(Boolean).length;

  const switchTab = (next) => {
    setTab(next);
    setError("");
    setErrors({});
    setShowPw({});
    setCaps(false);
    setSuccess("");
    setTries(0);
    setData((d) => ({ ...d, password: next === "login" && USE_MOCK ? MOCK.password : "", confirmPassword: "" }));
  };

  const openDashboard = () => {
    setSuccess("Success. Opening your dashboard…");
    flat();
    setEntering(true);
    timer.current = setTimeout(() => navigate(NEXT_PAGE), reduce ? 0 : 1250);
  };

  const onGoogle = async (credential) => {
    if (busy) return;
    setSuccess("");
    setError("");
    setErrors({});
    setBusy(true);
    try {
      await loginWithGoogle({ credential, remember });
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
    if (bad) {
      setTries(n => n + 1);
      return e.currentTarget.elements.namedItem(bad)?.focus();
    }

    const email = data.email.trim().toLowerCase();
    const body =
      tab === "login" ? { email, password: data.password, remember }
      : tab === "register" ? { name: data.name.trim(), email, phone: data.phone.trim(), password: data.password }
      : { email };

    setBusy(true);
    try {
      if (tab === "login") await loginUser({ email, password: data.password, remember });
      else await callApi(path, body);
    } catch (err) {
      setBusy(false);
      setTries(n => n + 1);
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
      <main className="uf-shell" data-auth-tab={tab} data-paused={paused} data-i18n-managed>
        <style>{css}</style>
        <div className="uf-bg" aria-hidden="true"/>
        <motion.div className="uf-layout"
          style={{transformOrigin:"50% 50%"}}
          animate={entering&&!reduce?{scale:1.5,opacity:0}:{scale:1,opacity:1}}
          transition={{duration:reduce?0:1.1,ease:"easeIn",delay:entering&&!reduce?.15:0}}
          inert={entering}>
          <AuthScene lang={lang} reduce={reduce} paused={paused}/>
          <motion.section className="uf-panel" aria-labelledby="uf-title"
            onPointerMove={tilt} onPointerLeave={flat} onPointerCancel={flat}
            style={{rotateX,rotateY,transformPerspective:1100}}
            initial={reduce?false:{opacity:0,y:60}}
            animate={{opacity:1,y:0,x:!reduce&&tries?[0,tries%2?-14:14,tries%2?10:-10,-6,4,0]:0}}
            transition={{duration:reduce?0:.9,delay:reduce?0:.3,x:{duration:reduce?0:.45,delay:0}}}>
            <header className="uf-panel-header">
              <span className="uf-badge"><Leaf size={14} aria-hidden="true"/> {copy("badge")}</span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={tab} initial={{opacity:0,y:reduce?0:6}} animate={{opacity:1,y:0}}
                  exit={{opacity:0,y:reduce?0:-5}} transition={{duration:reduce?0:.16}}>
                  <h1 id="uf-title">{t(title)}</h1>
                  <p className="uf-description">{t(DESCRIPTIONS[tab])}</p>
                </motion.div>
              </AnimatePresence>
            </header>

            <form onSubmit={onSubmit} noValidate aria-busy={busy}>
              <motion.div key={tab} className="uf-fields" initial={reduce?false:"hidden"}
                animate="shown" transition={{staggerChildren:reduce?0:.12,delayChildren:reduce?0:.6}}>
                {fields.map((key) => {
                  const [label,type,auto]=F[key], isPw=type==="password";
                  const Icon=FIELD_ICONS[key];
                  return (
                    <motion.div key={key} className="uf-field" data-field={key} variants={rise}
                      transition={{duration:reduce?0:.45}}>
                      <label htmlFor={key} className="uf-label">{t(label)}</label>
                      <div className="uf-input-wrap">
                        <Icon size={18} className="uf-input-icon" aria-hidden="true"/>
                        <input
                          id={key}
                          name={key}
                          type={isPw&&showPw[key]?"text":type}
                          autoComplete={isPw&&tab==="register"?"new-password":auto}
                          value={data[key]}
                          disabled={busy}
                          required
                          onChange={(e)=>{
                            const v=key==="phone"?e.target.value.replace(/[^\d+\s-]/g,""):e.target.value;
                            setData(d=>({...d,[key]:v}));
                            setErrors(x=>({...x,[key]:""}));
                            setError("");
                          }}
                          onKeyUp={e=>isPw&&setCaps(e.getModifierState?.("CapsLock")??false)}
                          onBlur={()=>isPw&&setCaps(false)}
                          aria-invalid={!!errors[key]}
                          aria-describedby={errors[key]?`${key}-error`:undefined}
                          className={`uf-input ${isPw?"uf-input--password":""}`}
                        />
                        {isPw&&(
                          <button type="button" className="uf-toggle" disabled={busy}
                            onClick={()=>setShowPw(v=>({...v,[key]:!v[key]}))}
                            aria-pressed={!!showPw[key]} aria-label={t(showPw[key]?"Hide password":"Show password")}>
                            {showPw[key]?<EyeOff size={18} aria-hidden="true"/>:<Eye size={18} aria-hidden="true"/>}
                          </button>
                        )}
                      </div>
                      {errors[key]&&<p id={`${key}-error`} className="uf-field-error" role="alert">{t(errors[key])}</p>}
                      {tab==="register"&&key==="password"&&data.password&&(
                        <div>
                          <div className="uf-strength" aria-hidden="true">
                            {[1,2,3,4].map(n=><span key={n} data-filled={score>=n}/>)}
                          </div>
                          <p className="uf-strength-text">{t("Password strength:")} {t(["Weak","Weak","Fair","Good","Strong"][score])}</p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>
              {caps&&<p role="status" className="uf-caps">{t("Caps Lock is on")}</p>}

              {tab==="login"&&(
                <div className="uf-options">
                  <label className="uf-checkbox-label">
                    <input type="checkbox" checked={remember} disabled={busy} onChange={e=>setRemember(e.target.checked)}/>
                    {t("Remember me")}
                  </label>
                  <button type="button" disabled={busy} onClick={()=>switchTab("forgot")} className="uf-link">{t("Forgot password?")}</button>
                </div>
              )}

              {error&&<p role="alert" className="uf-status uf-status--error">{t(error)}</p>}
              {success&&<p role="status" className="uf-status uf-status--success"><CheckCircle2 size={19} aria-hidden="true"/>{t(success)}</p>}

              <motion.button type="submit" disabled={busy} className="uf-submit"
                whileHover={reduce||busy?undefined:{scale:1.04}} whileTap={reduce||busy?undefined:{scale:.96}}
                transition={{type:"spring",stiffness:380,damping:25}}>
                <span>{busy?t("Please wait")+"…":(lang==="ta"?t(button.toUpperCase()):button)}</span>
                <ArrowRight size={18} aria-hidden="true"/>
              </motion.button>
            </form>

            {tab!=="forgot"&&<GoogleAuth tab={tab} lang={lang} disabled={busy} onCredential={onGoogle} onError={setError}/>}
            <footer className="uf-footer">
              {tab==="login" ? (
                <button type="button" disabled={busy} onClick={()=>switchTab("register")} className="uf-link">{t("New here? Create account")}</button>
              ) : (
                <button type="button" disabled={busy} onClick={()=>switchTab("login")} className="uf-link"><ArrowLeft size={15} aria-hidden="true"/>{t("← Back to login").replace(/^←\s*/,"")}</button>
              )}
            </footer>
          </motion.section>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
