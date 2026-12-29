import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import logo from "../assets/logo.png";

const WELLNESS_GOALS_PATH = "/wellness-needs";
// TEMP: test codes until the backend is ready. Delete when the real API is connected.
const DEMO_CODES = ["LEMORA2026", "FRIEND123"];
const CODE_RE = /^[A-Z0-9]{4,20}$/;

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
      success: "Code verified. Opening your product page…",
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
      success: "குறியீடு சரிபார்க்கப்பட்டது. உங்கள் தயாரிப்பு பக்கத்தைத் திறக்கிறது…",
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
.vn{position:relative;min-height:100dvh;box-sizing:border-box;display:grid;grid-template-rows:42vh auto;
  background:radial-gradient(ellipse at 70% 40%,#1d5560,#0b2530 55%,#06141c);color:#f4efe0;font-family:'Anek Tamil','Nirmala UI',sans-serif}
.vn canvas{width:100%;height:100%;display:block}
.vn-tree{position:relative;min-height:0}
.vn-tree canvas{position:absolute;inset:0}
.vn-panel{padding:0 1.5rem 5rem;max-width:34rem;width:100%;box-sizing:border-box;align-self:center;justify-self:center}
.vn-brand{display:flex;align-items:center;gap:.6rem;font-weight:600;color:#ffc857}
.vn-brand img{width:40px;height:40px;object-fit:contain}
.vn h1{font:600 clamp(2.2rem,5vw,4rem)/1.1 'Fraunces','Anek Tamil',serif;margin:1rem 0 .75rem}
.vn-ta h1{font:600 clamp(1.7rem,3.5vw,2.6rem)/1.35 'Anek Tamil','Nirmala UI',sans-serif}
.vn p{margin:0;opacity:.85;line-height:1.5}
.vn label{display:block;margin:2rem 0 .25rem;color:#ffc857}
.vn input{width:100%;box-sizing:border-box;background:none;border:0;border-bottom:2px solid #ffc857;color:#fff;
  font:600 2rem 'Fraunces',serif;letter-spacing:.14em;padding:.4rem 0}
.vn input:focus-visible{outline:none;border-bottom-width:4px}
.vn input[aria-invalid]{border-color:#ff7a66}
.vn-msg{min-height:2.5rem;padding:.5rem 0;color:#8fe3a8}
.vn-msg.err{color:#ff9c8c}
.vn button{width:100%;min-height:3.5rem;border:0;border-radius:99px;background:#ffc857;color:#14241a;font:600 1.15rem 'Anek Tamil',sans-serif;cursor:pointer}
.vn button:disabled{opacity:.7;cursor:wait}
.vn :focus-visible{outline:3px solid #fff;outline-offset:3px}
.vn ol{list-style:none;padding:0;margin:2rem 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;font-size:.95rem}
.vn li{border-top:1px solid rgba(255,200,87,.5);padding-top:.6rem}
.vn li b{display:block;color:#ffc857}
@media(min-width:850px){.vn{grid-template-columns:1fr 1.2fr;grid-template-rows:1fr}.vn-panel{grid-row:1;padding:2rem 0 2rem 3rem}.vn-tree{grid-column:2;grid-row:1}}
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
      camera.position.set(0, 3.2, 11);
      camera.lookAt(0, 2.5, 0);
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
  const { lang } = useLang();
  const t = COPY[lang];

  const [code, setCode] = useState(DEMO_CODES[0]);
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
      <div className="vn-tree">
        <Tree grow={Math.min(code.length / 10, 1)} done={status === "done"} />
      </div>
      <div className="vn-panel">
        <div className="vn-brand">
        {/* <img src={logo} alt="" /> */}
        {t.brand}
        </div>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="referral-code">{t.codeLabel}</label>
          <input
            ref={inputRef}
            id="referral-code"
            className="rf-input"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
              if (notice?.error) setNotice(null);
            }}
            placeholder={t.placeholder}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            disabled={status !== "idle"}
            aria-invalid={notice?.error || undefined}
          />
          <div className={`vn-msg rf-msg ${notice?.error ? "err" : ""}`} aria-live="polite">
            {notice && t.notice[notice.key]}
          </div>
          <button type="submit" className="rf-btn" disabled={status !== "idle"}>
            {status === "idle" ? t.submit : status === "loading" ? `${t.verifying}…` : `✓ ${t.verified}`}
          </button>
        </form>
        <ol>
          {t.steps.map((s) => (
            <li key={s.title}><b>{s.title}</b>{s.text}</li>
          ))}
        </ol>
      </div>
    </main>
  );
}