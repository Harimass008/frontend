import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLang } from "../i18n/context";
import logo from "../assets/logo.png";
import { ArrowRight, Check, Gift, Leaf, LoaderCircle, Share2, Users, ShieldCheck } from "lucide-react";
import SuccessBurst from "./ui/SuccessBurst";

const WELLNESS_GOALS_PATH = "/wellness-needs";
// TEMP: test codes until the backend is ready. Delete when the real API is connected.
const DEMO_CODES = ["LEMORA2026", "FRIEND123"];
const CODE_RE = /^[A-Z0-9]{4,20}$/;
const normalizeCode = (value) => String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
const codeFromLink = (searchParams) => {
  const fromLink = normalizeCode(searchParams.get("code"));
  return CODE_RE.test(fromLink) ? fromLink : DEMO_CODES[0];
};

const COPY = {
  en: {
    brand: "Lemora Vanam",
    title: "Verify your code",
    subtitle: "Enter the referral code a friend shared with you and unlock your rewards.",
    codeLabel: "Referral code",
    placeholder: "YOUR CODE",
    submit: "Verify and continue",
    verifying: "Verifying",
    verified: "Verified",
    steps: [
      { title: "Share", text: "Send your code to friends" },
      { title: "Join", text: "They sign up with your code" },
      { title: "Reward", text: "You both receive a gift" },
    ],
    notice: {
      empty: "Type your referral code to continue.",
      format: "A code has 4 to 20 letters or numbers.",
      invalid: "This code was not found. Check it and try again.",
      success: "Code verified. Opening your wellness journey…",
      failed: "Could not verify right now. Please try again.",
    },
  },
  ta: {
    brand: "லெமோரா வனம்",
    title: "உங்கள் குறியீட்டைச் சரிபார்க்கவும்",
    subtitle: "நண்பர் பகிர்ந்த பரிந்துரைக் குறியீட்டை உள்ளிட்டு பரிசுகளைப் பெறுங்கள்.",
    codeLabel: "பரிந்துரைக் குறியீடு",
    placeholder: "குறியீடு",
    submit: "சரிபார்த்து தொடரவும்",
    verifying: "சரிபார்க்கிறது",
    verified: "சரிபார்க்கப்பட்டது",
    steps: [
      { title: "பகிருங்கள்", text: "உங்கள் குறியீட்டை நண்பர்களுக்கு அனுப்புங்கள்" },
      { title: "இணையுங்கள்", text: "அவர்கள் உங்கள் குறியீட்டுடன் பதிவு செய்கிறார்கள்" },
      { title: "பரிசு", text: "உங்கள் இருவருக்கும் பரிசு கிடைக்கும்" },
    ],
    notice: {
      empty: "தொடர உங்கள் பரிந்துரைக் குறியீட்டை உள்ளிடவும்.",
      format: "குறியீட்டில் 4 முதல் 20 எழுத்துகள் அல்லது எண்கள் இருக்க வேண்டும்.",
      invalid: "இந்தக் குறியீடு கிடைக்கவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      success: "குறியீடு சரிபார்க்கப்பட்டது. உங்கள் நல்வாழ்வுப் பயணத்தைத் திறக்கிறது…",
      failed: "இப்போது சரிபார்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    },
  },
};

async function verifyCode(code) {
  // TODO: real API call
  // const res = await fetch(`/api/referral/verify?code=${encodeURIComponent(code)}`, { credentials: "include" });
  // if (!res.ok) return false;
  // return (await res.json()).valid === true;
  await new Promise((r) => setTimeout(r, 200));
  return DEMO_CODES.includes(code);
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Anek+Tamil:wght@400;600&family=Fraunces:opsz,wght@9..144,600&display=swap");
.vn{--vn-gold:#e8cc8f;--vn-cream:#fff6df;--vn-muted:#aabead;isolation:isolate;position:relative;width:100%;max-width:100%;min-height:100svh;min-height:100dvh;overflow-x:clip;display:flex;align-items:center;padding:calc(5.5rem + env(safe-area-inset-top,0px)) max(1.25rem,env(safe-area-inset-right,0px)) calc(2.75rem + env(safe-area-inset-bottom,0px)) max(1.25rem,env(safe-area-inset-left,0px));background:radial-gradient(ellipse at 78% 35%,#294a333d,transparent 55%),radial-gradient(ellipse at 10% 92%,#1a362a52,transparent 48%),linear-gradient(125deg,#071b17,#102b23 58%,#071713);color:#f4efe0;font-family:'Anek Tamil','Nirmala UI',sans-serif}
.vn *{box-sizing:border-box;min-width:0}
.vn::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.12;background-image:radial-gradient(#d5c59e 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(90deg,transparent,#000)}
.vn-layout{position:relative;width:100%;max-width:1160px;margin:auto;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:clamp(2rem,5vw,5rem)}
.vn-panel{width:100%;padding:0}
.vn-brand{display:flex;align-items:center;gap:.75rem;font-size:.8rem;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:#ddc28b}
.vn-brand img{width:44px;height:44px;object-fit:contain}
.vn-ta .vn-brand{font-size:.86rem;letter-spacing:.05em;text-transform:none}
.vn h1{font-family:'Fraunces','Anek Tamil',serif;font-weight:600;font-size:clamp(2.4rem,4.7vw,4.5rem);line-height:1.08;letter-spacing:-.035em;margin:1.5rem 0 1rem;max-width:10ch;color:var(--vn-cream);text-wrap:balance}
.vn-ta h1{font-size:clamp(1.9rem,3.1vw,2.65rem);line-height:1.32;letter-spacing:0;max-width:100%}
.vn :where(p){margin:0;line-height:1.5}
.vn-subtitle{max-width:29rem;font-size:1rem;color:#b4c6b9;line-height:1.75;opacity:.9}
.vn-form{margin-top:1.75rem;padding:clamp(1.25rem,3vw,2rem);border:1px solid #d9c28c33;border-radius:1.5rem;background:linear-gradient(135deg,#284538aa,#102b23dd);box-shadow:0 24px 60px #0003,inset 0 1px #fff1;transition:border-color .3s ease,box-shadow .3s ease}
.vn-form:hover{border-color:#d9c28c66;box-shadow:0 24px 60px #0003,0 0 34px #e5bb7220,inset 0 1px #fff1}
.vn-form.rf-verified{border-color:#9fe0b066;box-shadow:0 24px 60px #0003,0 0 36px #8fe3a82e,inset 0 1px #fff1}
.vn label{display:block;margin:0 0 .75rem;font-size:.85rem;font-weight:600;color:#e6d7b8}
.vn-input-wrap{display:flex;align-items:center;gap:1rem;padding:0 1rem;border:1px solid #d9c28c55;border-radius:.75rem;background:#071c18;color:#d8bd83;transition:border-color .2s ease,box-shadow .2s ease}
.vn-input-wrap:focus-within{border-color:#e8cc8f;box-shadow:0 0 0 3px #e8cc8f26,0 0 22px #e8cc8f24}
.vn-input-wrap svg{flex-shrink:0}
.vn input{width:100%;min-width:0;padding:.95rem 0;border:0;background:none;color:#fff;font:600 clamp(1.05rem,2vw,1.4rem)/1.5 'Anek Tamil','Nirmala UI',sans-serif;letter-spacing:.1em}
.vn input::placeholder{color:#d8bd8355}
.vn input:focus-visible{outline:none}
.vn-input-wrap:has([aria-invalid="true"]){border-color:#ff9c8c;box-shadow:0 0 0 3px #ff9c8c1f}
.vn-msg{min-height:2.25rem;padding:.5rem 0 0;font-size:.8rem;line-height:1.5;color:#8fe3a8}
.vn-msg.err{color:#ff9c8c}
.vn-msg:not(:empty){animation:rf-msg-in .28s ease both}
.vn button{display:flex;align-items:center;justify-content:center;gap:.65rem;width:100%;min-height:3.5rem;padding:.85rem 1rem;border:0;border-radius:.75rem;background:linear-gradient(115deg,#caa76c,#f0d8a0,#d5b478);color:#14241a;font:600 1rem 'Anek Tamil',sans-serif;cursor:pointer;box-shadow:0 7px 24px #0002;transition:transform .2s,filter .2s,box-shadow .2s}
.vn button:not(:disabled):hover{transform:translateY(-2px);filter:brightness(1.08);box-shadow:0 10px 28px #0003}
.vn button:not(:disabled):active{transform:translateY(0) scale(.995)}
.vn button:disabled{opacity:.78;cursor:wait}
.vn button.rf-done{opacity:1;cursor:default;background:linear-gradient(115deg,#b8d8a8,#e7f1c8,#cddfae);color:#10261c;animation:rf-done .55s cubic-bezier(.2,.8,.2,1) both;box-shadow:0 0 0 0 #ffc85755,0 10px 30px #ffc85733}
.vn button svg{flex-shrink:0}
.vn button:not(:disabled):hover .vn-arrow{transform:translateX(3px)}
.vn-arrow{transition:transform .2s}
.vn-spinner{animation:vn-spin .85s linear infinite}
@keyframes vn-spin{to{transform:rotate(360deg)}}
@keyframes rf-done{0%{transform:scale(.97)}55%{transform:scale(1.03)}100%{transform:scale(1)}}
@keyframes rf-msg-in{from{opacity:0;transform:translateY(-4px)}}
.vn :focus-visible{outline:3px solid #fff;outline-offset:3px}
.vn-note{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.45rem;margin-top:.9rem;color:var(--vn-muted);font-size:.72rem;line-height:1.5;text-align:center}
.vn-note svg{flex-shrink:0}
.vn-visual{position:relative;min-width:0;text-align:center}
.vn-visual::before{content:"";position:absolute;inset:8% 0 18%;border:1px solid #d9c28c22;border-radius:50%;pointer-events:none}
.vn-tree{position:relative;height:clamp(280px,47vh,490px);background:radial-gradient(ellipse at 50% 70%,#b7d68b16,transparent 65%)}
.vn-tree canvas{display:block;width:100%;height:100%}
.vn-tag{display:inline-flex;align-items:center;gap:.5rem;padding:.5rem .9rem;border:1px solid #d9c28c33;border-radius:99px;background:#112c24;color:#e3cca0;font-size:.7rem;letter-spacing:.08em}
.vn-ta .vn-tag{letter-spacing:0}
.vn-caption{margin:.5rem 0;font:600 clamp(1.5rem,2.8vw,2.25rem)/1.3 'Fraunces','Anek Tamil',serif;color:#f2e6c9}
.vn-ta .vn-caption{font-family:'Anek Tamil','Nirmala UI',sans-serif;line-height:1.4}
.vn-visual-copy{max-width:23rem;margin:auto;color:var(--vn-muted);font-size:.85rem;line-height:1.65}
.vn ol{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:0;padding:1.75rem 0 0;list-style:none;border-top:1px solid #d9c28c2b}
.vn li{display:flex;align-items:flex-start;gap:.9rem;padding:0 1.5rem;color:var(--vn-muted);font-size:.8rem;line-height:1.6}
.vn li:first-child{padding-left:0}
.vn li+li{border-left:1px solid #d9c28c2b}
.vn li b{display:block;margin-bottom:.25rem;color:#e7d4ae;font-size:.95rem}
.vn-step-icon{display:grid;place-items:center;flex-shrink:0;width:42px;height:42px;border:1px solid #d9c28c33;border-radius:12px;background:#d9c28c09;color:#ddc28b}
.vn :where(p,h1,span,b){overflow-wrap:anywhere}
@keyframes vn-enter{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.vn-panel,.vn-visual{animation:vn-enter .7s ease both}
.vn-visual{animation-delay:.12s}
@media(min-width:850px){
  .vn{padding-top:calc(6.5rem + env(safe-area-inset-top,0px));padding-right:max(2rem,env(safe-area-inset-right,0px));padding-bottom:calc(4rem + env(safe-area-inset-bottom,0px));padding-left:max(2rem,env(safe-area-inset-left,0px))}
}
@media(max-width:849px){
  .vn{padding-top:calc(5.5rem + env(safe-area-inset-top,0px));padding-bottom:calc(2.5rem + env(safe-area-inset-bottom,0px))}
  .vn-layout{grid-template-columns:minmax(0,1fr);max-width:560px;gap:1.75rem}
  .vn-brand{gap:0;font-size:.74rem}
  .vn-brand img{display:none}
  .vn-brand::before{content:"";width:22px;height:1px;margin-right:.65rem;background:#ddc28b80}
  .vn h1{max-width:none;margin:1.15rem 0 .7rem;font-size:clamp(2.05rem,8.4vw,3.2rem)}
  .vn-ta h1{font-size:clamp(1.65rem,7vw,2.35rem)}
  .vn-subtitle{font-size:.94rem;line-height:1.68}
  .vn-form{margin-top:1.5rem;padding:1.25rem}
  .vn-tree{height:clamp(220px,58vw,300px)}
  .vn-visual{grid-row:2}
  .vn ol{grid-row:3;padding-top:1.4rem}
  .vn li{padding:0 .75rem;flex-direction:column;gap:.55rem}
  .vn-step-icon{width:38px;height:38px;border-radius:10px}
}
@media(max-width:560px){
  .vn ol{grid-template-columns:1fr;padding-top:1.15rem;gap:0}
  .vn li,.vn li+li{gap:.8rem;padding:.7rem 0;border-left:0;border-top:1px solid #d9c28c1f;flex-direction:row;align-items:center}
  .vn li:first-child{padding-top:.15rem;border-top:0}
  .vn li:last-child{padding-bottom:0}
  .vn li b{margin-bottom:.1rem}
  .vn li>div{text-align:left}
  .vn-tag{padding:.45rem .8rem;font-size:.66rem}
  .vn-caption{font-size:clamp(1.3rem,5.8vw,1.75rem)}
  .vn-visual-copy{font-size:.8rem}
}
@media(max-width:340px){.vn-input-wrap{gap:.65rem;padding:0 .75rem}.vn input{letter-spacing:.06em}}
@media(prefers-reduced-motion:reduce){
  .vn-panel,.vn-visual,.vn button.rf-done,.vn-msg:not(:empty),.vn-spinner{animation:none}
  .vn button,.vn-form,.vn-input-wrap,.vn-arrow{transition:none}
  .vn button:not(:disabled):hover{transform:none}
  .vn button:not(:disabled):hover .vn-arrow{transform:none}
}
`;

/* 3D tree that grows with the code. grow: 0..1, done: fruits light up. */
function Tree({ grow, done }) {
  const ref = useRef(null);
  const state = useRef({ grow, done });
  const redraw = useRef(() => {});

  useEffect(() => {
    state.current = { grow, done };
    redraw.current();
  }, [grow, done]);

  useEffect(() => {
    const canvas = ref.current;
    let dead = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      if (dead) return;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.set(0, 3.0, 9.8);
      camera.lookAt(0, 2.55, 0);
      scene.add(new THREE.HemisphereLight("#fff0cc", "#0b2530", 2.5));
      const sun = new THREE.DirectionalLight("#ffd28a", 2);
      sun.position.set(3, 6, 4);
      scene.add(sun);

      const tree = new THREE.Group();
      scene.add(tree);
      const wood = new THREE.MeshStandardMaterial({ color: "#a9713f", roughness: 0.9 });
      const leafMat = new THREE.MeshStandardMaterial({ color: "#6fcf7c", roughness: 0.6 });
      const fruitMat = new THREE.MeshStandardMaterial({ color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 0.15 });
      const stick = new THREE.CylinderGeometry(0.65, 1, 1, 7).translate(0, 0.5, 0);
      const leafGeo = new THREE.SphereGeometry(0.2, 8, 6).scale(1, 0.5, 0.15);
      const fruitGeo = new THREE.SphereGeometry(0.11, 12, 8);
      const parts = []; // [mesh, level, fullScale]
      const branch = (parent, level, len, radius) => {
        const b = new THREE.Mesh(stick, wood);
        parts.push([b, level, new THREE.Vector3(1, 1, 1)]);
        const pivot = new THREE.Group();
        parent.add(pivot);
        b.scale.set(radius, len, radius);
        parts[parts.length - 1][2].copy(b.scale);
        pivot.add(b);
        const tip = new THREE.Group();
        tip.position.y = len;
        pivot.add(tip);
        if (level < 4) {
          for (let i = 0; i < 3; i++) {
            const child = new THREE.Group();
            child.rotation.set(0, i * 2.1 + level, 0);
            const lean = new THREE.Group();
            lean.rotation.z = 0.45 + Math.random() * 0.4;
            child.add(lean);
            tip.add(child);
            branch(lean, level + 1, len * 0.72, radius * 0.6);
          }
        } else {
          for (let i = 0; i < 6; i++) {
            const fruit = i === 0 && Math.random() < 0.35;
            const m = new THREE.Mesh(fruit ? fruitGeo : leafGeo, fruit ? fruitMat : leafMat);
            m.position.set(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(0.55);
            m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
            tip.add(m);
            parts.push([m, 5, new THREE.Vector3(1, 1, 1)]);
          }
        }
      };
      branch(tree, 0, 1.8, 0.24);

      const ground = new THREE.Mesh(
        new THREE.TorusGeometry(2.2, 0.025, 8, 100),
        new THREE.MeshBasicMaterial({ color: "#ffc857" }),
      );
      ground.rotation.x = Math.PI / 2;
      scene.add(ground);

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let shown = 0;
      let turn = 0;
      const draw = (time = 0) => {
        const { grow, done } = state.current;
        const goal = done ? 6 : 2 + grow * 3.6;
        shown = still ? goal : shown + (goal - shown) * 0.05;
        parts.forEach(([m, level, full]) => {
          const k = THREE.MathUtils.clamp(shown - level, 0.001, 1);
          m.scale.copy(full);
          if (level === 5) m.scale.multiplyScalar(k);
          else m.scale.y *= k;
          m.visible = k > 0.002;
          // children start at the parent's current tip
          if (level < 5) m.parent.children[1].position.y = full.y * k;
        });
        fruitMat.emissiveIntensity = done ? 1.4 : 0.15;
        tree.rotation.y = still ? 0.5 : time * 0.00015 + turn;
        renderer.render(scene, camera);
      };
      const resize = () => {
        const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        draw();
      };
      const move = (e) => { turn = (e.clientX / window.innerWidth - 0.5) * 1.6; };
      const lost = (e) => e.preventDefault();
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      window.addEventListener("pointermove", move, { passive: true });
      canvas.addEventListener("webglcontextlost", lost);
      if (still) redraw.current = () => draw();
      else renderer.setAnimationLoop(draw);

      cleanup = () => {
        renderer.setAnimationLoop(null);
        observer.disconnect();
        window.removeEventListener("pointermove", move);
        canvas.removeEventListener("webglcontextlost", lost);
        [stick, leafGeo, fruitGeo, ground.geometry, ground.material, wood, leafMat, fruitMat, renderer]
          .forEach((o) => o.dispose());
      };
    })().catch((err) => console.warn("3D tree unavailable:", err));
    return () => { dead = true; cleanup(); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}

export default function Referral() {
  const inputRef = useRef(null);
  const timer = useRef(0);
  const alive = useRef(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { lang } = useLang();
  const t = COPY[lang] || COPY.en;
  const tamil = lang === "ta";

  const [code, setCode] = useState(() => codeFromLink(searchParams));
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [notice, setNotice] = useState(null);   // { key, error }

  useEffect(() => {
    alive.current = true;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  // runs after render, so the input is enabled again
  useEffect(() => {
    if (notice?.error) inputRef.current?.focus();
  }, [notice]);

  const fail = (key) => {
    setStatus("idle");
    setNotice({ key, error: true });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      inputRef.current?.closest(".vn-input-wrap")?.animate?.(
        [0, -10, 10, -7, 7, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 450, easing: "ease-out" },
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;
    setNotice(null);

    const c = code.trim();
    if (!c) return fail("empty");
    if (!CODE_RE.test(c)) return fail("format");

    setStatus("loading");
    try {
      const ok = await verifyCode(c);
      if (!alive.current) return;
      if (!ok) return fail("invalid");
      setStatus("done");
      setNotice({ key: "success", error: false });
      timer.current = setTimeout(
        () => navigate(WELLNESS_GOALS_PATH, { state: { referralCode: c } }),
        900,
      );
    } catch {
      if (alive.current) fail("failed");
    }
  };

  return (
    <main data-i18n-managed className={`vn ${lang === "ta" ? "vn-ta" : ""}`}>
      <style>{css}</style>
      <div className="vn-layout">
      <div className="vn-panel">
        <div className="vn-brand">
        <img src={logo} alt="" />
        {t.brand}
        </div>
        <h1>{t.title}</h1>
        <p className="vn-subtitle">{t.subtitle}</p>
        <form className={`vn-form${status === "done" ? " rf-verified" : ""}`} onSubmit={handleSubmit} noValidate aria-busy={status === "loading"}>
          <label htmlFor="referral-code">{t.codeLabel}</label>
          <div className="vn-input-wrap">
          <Gift size={21} aria-hidden="true" />
          <input
            ref={inputRef}
            id="referral-code"
            className="rf-input"
            value={code}
            onChange={(e) => {
              setCode(normalizeCode(e.target.value));
              if (notice?.error) setNotice(null);
            }}
            placeholder={t.placeholder}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            enterKeyHint="go"
            spellCheck={false}
            disabled={status !== "idle"}
            aria-invalid={notice?.error || undefined}
            aria-describedby="referral-message"
          />
          </div>
          <div id="referral-message" className={`vn-msg rf-msg ${notice?.error ? "err" : ""}`} aria-live="polite">
            {notice && t.notice[notice.key]}
          </div>
          <button type="submit" className={`rf-btn${status === "done" ? " rf-done" : ""}`} disabled={status !== "idle"} aria-busy={status === "loading"}>
            <span>{status === "idle" ? t.submit : status === "loading" ? `${t.verifying}…` : t.verified}</span>
            {status === "loading"
              ? <LoaderCircle className="vn-spinner" size={18} aria-hidden="true" />
              : status === "done"
                ? <Check size={18} aria-hidden="true" />
                : <ArrowRight className="vn-arrow" size={18} aria-hidden="true" />}
          </button>
          <p className="vn-note"><ShieldCheck size={15} aria-hidden="true" />{tamil ? "நல்வாழ்வை நோக்கிய உங்கள் அடுத்த படி" : "Your next step towards shared wellbeing"}</p>
        </form>
      </div>
      <div className="vn-visual">
        <span className="vn-tag"><Leaf size={14} aria-hidden="true" />{tamil ? "ஒன்றாக வளர்வோம்" : "ROOTED IN CONNECTION"}</span>
        <div className="vn-tree">
          <Tree grow={Math.min(code.length / 10, 1)} done={status === "done"} />
          {status === "done" && <SuccessBurst className="text-[#ffc857]" count={12} />}
        </div>
        <p className="vn-caption">{tamil ? "நல்வாழ்வு பகிரும்போது வளரும்." : "Good things grow together."}</p>
        <p className="vn-visual-copy">{tamil ? "ஒரு நண்பர். ஒரு அழைப்பு. ஆரோக்கியமான நாளை." : "One friend. One invitation. A healthier tomorrow."}</p>
      </div>
        <ol>
          {t.steps.map((s, i) => {
            const Icon = [Share2, Users, Gift][i];
            return <li key={s.title} data-reveal><span className="vn-step-icon"><Icon size={20} aria-hidden="true" /></span><div><b>{s.title}</b>{s.text}</div></li>;
          })}
        </ol>
      </div>
    </main>
  );
}
