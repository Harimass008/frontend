import { Component, lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import AnimatedButton from "./ui/AnimatedButton";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

const BRAND = "Lemora Vanam";
const ROUTES = { back: "/wellness-needs", next: "/product-detail" };
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const GLASS = "border border-white/20 bg-white/[0.08] backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_#ffffff40,0_24px_48px_-24px_#000] sm:backdrop-blur-xl";
const NO_ISSUES = "No health issues";
const OTHER = "Other (Please Specify)";
const SKIP_WHEN_HEALTHY = ["medicineSystem", "medicationDuration", "monthlyHealthcareSpend"];
const one = (id, q, options) => ({ id, q, type: "single", options });

const QUESTIONS = [
  one("gender", "What is your gender?", ["Male", "Female", "Other"]),
  one("ageGroup", "Which age group do you belong to?", ["12–20 years", "21–30 years", "31–40 years", "41–50 years", "51–60 years", "Above 60 years"]),
  one("physicalActivity", "Do you regularly engage in physical activities or exercise?", ["Yes", "No"]),
  { id: "healthConditions", type: "multi", q: "Do you currently have any of the following health conditions?",
    options: [NO_ISSUES, "Diabetes", "High Blood Pressure (Hypertension)", "Heart Disease", "Kidney-Related Problems", "Thyroid Disorders", "Menopause-Related Issues", "Irregular Menstruation", "Nutritional or Vitamin Deficiencies", "Asthma", "Anaemia", "Obesity", "Arthritis", "Fatty Liver Disease", "Polycystic Ovary Syndrome (PCOS)", "Osteoporosis", "Breast Cancer", OTHER] },
  one("medicineSystem", "Which system of medicine do you currently follow or prefer?", ["Ayurveda", "Siddha", "Allopathy (Modern Medicine)", "Homeopathy", "Other"]),
  one("medicationDuration", "How long have you been taking medication for your health conditions?", ["Less than 1 year", "1–3 years", "3–6 years", "6–10 years", "More than 10 years", "Not currently taking any medication"]),
  one("monthlyHealthcareSpend", "Approximately how much do you spend on healthcare and medical expenses per month?", ["Below ₹1,000", "₹1,000–₹3,000", "₹3,000–₹6,000", "₹6,000–₹10,000", "More than ₹10,000"]),
  one("purchaseFor", "Who are you planning to purchase products for?", ["For personal use", "For family members", "For others"]),
];

/* ---------- form logic ---------- */
const initialAnswers = () => ({
  ...Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === "multi" ? [] : ""])),
  otherHealthConditionText: "",
});

const isAnswered = (q, a) => {
  if (q.type !== "multi") return Boolean(a[q.id]);
  const list = a[q.id];
  return list.length > 0 && (!list.includes(OTHER) || a.otherHealthConditionText.trim().length > 0);
};

const applyPick = (a, id, value) => {
  if (id !== "healthConditions") return { ...a, [id]: value };
  const list = a.healthConditions;
  if (list.includes(value)) return { ...a, [id]: list.filter((i) => i !== value) };
  return { ...a, [id]: value === NO_ISSUES ? [NO_ISSUES] : [...list.filter((i) => i !== NO_ISSUES), value] };
};

const buildPayload = (a) => {
  const payload = { ...a, otherHealthConditionText: a.healthConditions.includes(OTHER) ? a.otherHealthConditionText.trim() : "" };
  if (a.healthConditions.includes(NO_ISSUES)) SKIP_WHEN_HEALTHY.forEach((id) => (payload[id] = ""));
  return payload;
};

// Replace with your actual API request.
async function submitWellness(payload) {
  return payload;
}

function useWellnessForm() {
  const navigate = useNavigate();
  const referralCode = useLocation().state?.referralCode;
  const otherRef = useRef(null);
  const timer = useRef(null);
  const [answers, setAnswers] = useState(initialAnswers);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => () => clearTimeout(timer.current), []);

  const clear = useCallback((id) => setErrors((e) => (e[id] ? { ...e, [id]: false } : e)), []);
  const pick = useCallback((id, value) => {
    setAnswers((a) => applyPick(a, id, value));
    clear(id);
  }, [clear]);
  const setOtherText = useCallback((text) => {
    setAnswers((a) => ({ ...a, otherHealthConditionText: text }));
    clear("healthConditions");
  }, [clear]);

  const visible = QUESTIONS.filter((q) => !(answers.healthConditions.includes(NO_ISSUES) && SKIP_WHEN_HEALTHY.includes(q.id)));
  const count = visible.filter((q) => isAnswered(q, answers)).length;
  const back = () => navigate(ROUTES.back, { state: { referralCode } });

  const next = async () => {
    if (done) return;
    setSubmitError("");
    const bad = visible.filter((q) => !isAnswered(q, answers));
    setErrors(Object.fromEntries(bad.map((q) => [q.id, true])));
    if (bad.length) {
      document.getElementById(`card-${bad[0].id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (bad[0].id === "healthConditions" && answers.healthConditions.includes(OTHER)) otherRef.current?.focus({ preventScroll: true });
      return;
    }
    setDone(true);
    try {
      const payload = await submitWellness(buildPayload(answers));
      timer.current = setTimeout(() => navigate(ROUTES.next, { state: { referralCode, answers: payload } }), 900);
    } catch (error) {
      console.error("Wellness submission failed:", error);
      setDone(false);
      setSubmitError("Your answers were not sent. Press Continue to try again.");
    }
  };

  return { answers, errors, done, visible, count, otherRef, submitError, pick, setOtherText, back, next };
}

/* ---------- 3D: logo medallion + falling-leaf background ---------- */
const loadKit = () => Promise.all([import("@react-three/fiber"), import("three")]);

const leafGeometry = (THREE) => {
  const g = new THREE.PlaneGeometry(1, 2, 8, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const v = p.getY(i);
    const w = Math.max(0, Math.cos((v * Math.PI) / 2)) * (1 - 0.25 * v);
    p.setXYZ(i, u * w, v, u * u * 1.2 * w + v * v * 0.2);
  }
  g.computeVertexNormals();
  return g;
};

const LogoCanvas = lazy(async () => {
  const [{ Canvas, useFrame, useLoader }, THREE] = await loadKit();
  const blade = leafGeometry(THREE);

  function Medallion({ total, filled }) {
    const coin = useRef(null);
    const orbit = useRef(null);
    const map = useLoader(THREE.TextureLoader, logo);
    map.colorSpace = THREE.SRGBColorSpace;
    const ratio = map.image.width / map.image.height;
    const size = [1.85 * Math.min(1, ratio), 1.85 * Math.min(1, 1 / ratio)];
    useFrame(({ pointer, clock }, delta) => {
      const t = clock.elapsedTime;
      coin.current.rotation.y += (Math.sin(t * 0.7) * 0.45 + pointer.x * 0.5 - coin.current.rotation.y) * 0.06;
      coin.current.rotation.x += (-pointer.y * 0.3 - coin.current.rotation.x) * 0.06;
      coin.current.position.y = Math.sin(t * 1.2) * 0.06;
      orbit.current.rotation.z -= delta * 0.18;
    });
    return (
      <>
        <group ref={coin}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.3, 1.3, 0.22, 72]} />
            <meshStandardMaterial color="#c99a3d" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.115]}>
            <circleGeometry args={[1.17, 72]} />
            <meshStandardMaterial color="#fbf3dc" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.125]}>
            <planeGeometry args={size} />
            <meshBasicMaterial map={map} transparent toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <torusGeometry args={[1.2, 0.055, 16, 96]} />
            <meshStandardMaterial color="#f0c865" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh key={filled + "/" + total} position={[0, 0, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[1, -1, 1]}>
            <torusGeometry args={[1.48, 0.045, 12, 96, Math.max(0.001, (filled / total) * Math.PI * 2)]} />
            <meshStandardMaterial color="#a8e063" emissive="#6faa3c" emissiveIntensity={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group ref={orbit}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh key={i} geometry={blade} scale={0.2} position={[Math.cos(a) * 1.82, Math.sin(a) * 1.82, Math.sin(a * 3) * 0.3]} rotation={[0.5, 0.4, a]}>
                <meshStandardMaterial color={i % 2 ? "#5fae48" : "#2f7d46"} roughness={0.45} side={THREE.DoubleSide} />
              </mesh>
            );
          })}
        </group>
      </>
    );
  }

  return {
    default: function Scene({ active, ...props }) {
      return (
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 5.4], fov: 42 }} frameloop={active ? "always" : "never"} eventSource={document.getElementById("root")} eventPrefix="client">
          <hemisphereLight args={["#fff8e1", "#1c3a26", 1.3]} />
          <directionalLight position={[-3, 4, 5]} intensity={2.2} color="#ffe6b0" />
          <pointLight position={[3, -1, 3]} intensity={12} color="#bff0c8" />
          <Medallion {...props} />
        </Canvas>
      );
    },
  };
});

const Backdrop = lazy(async () => {
  const [{ Canvas, useFrame }, THREE] = await loadKit();
  const blade = leafGeometry(THREE);
  const seeds = (n) => Array.from({ length: n }, () => ({ x: (Math.random() - 0.5) * 18, y: Math.random() * 14, z: -Math.random() * 9, s: 0.1 + Math.random() * 0.16, v: 0.25 + Math.random() * 0.5, r: Math.random() * 6 }));
  const LEAVES = seeds(55);
  const FLIES = new Float32Array(seeds(120).flatMap((p) => [p.x, p.y - 7, p.z]));

  function Drift() {
    const leaves = useRef(null);
    const flies = useRef(null);
    const mouse = useRef(0);
    const dummy = useRef(new THREE.Object3D());
    useEffect(() => {
      const move = (e) => (mouse.current = e.clientX / window.innerWidth - 0.5);
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    }, []);
    useFrame(({ clock, camera }) => {
      const t = clock.elapsedTime;
      const d = dummy.current;
      LEAVES.forEach((p, i) => {
        d.position.set(p.x + Math.sin(t * p.v + p.r) * 0.8, 7 - ((p.y + t * p.v) % 14), p.z);
        d.rotation.set(t * p.v + p.r, t * p.v * 0.7, Math.sin(t + p.r));
        d.scale.setScalar(p.s);
        d.updateMatrix();
        leaves.current.setMatrixAt(i, d.matrix);
      });
      leaves.current.instanceMatrix.needsUpdate = true;
      flies.current.position.y = Math.sin(t * 0.3) * 0.5;
      flies.current.material.opacity = 0.55 + Math.sin(t * 2) * 0.25;
      camera.position.x += (mouse.current * 1.6 - camera.position.x) * 0.03;
      camera.position.y += (-window.scrollY * 0.0006 - camera.position.y) * 0.05;
    });
    return (
      <>
        <instancedMesh ref={leaves} args={[blade, undefined, LEAVES.length]} frustumCulled={false}>
          <meshStandardMaterial color="#6fb04a" roughness={0.5} side={THREE.DoubleSide} />
        </instancedMesh>
        <points ref={flies}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[FLIES, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#ffe58a" size={0.07} transparent depthWrite={false} />
        </points>
      </>
    );
  }

  return {
    default: function Sky() {
      return (
        <Canvas dpr={[1, 1.25]} camera={{ position: [0, 0, 7], fov: 55 }}>
          <fog attach="fog" args={["#153a28", 7, 17]} />
          <ambientLight intensity={0.9} />
          <directionalLight position={[-4, 6, 4]} intensity={2} color="#ffe2a6" />
          <Drift />
        </Canvas>
      );
    },
  };
});

const hasWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

const Fallback = () => (
  <div className="grid h-full place-items-center">
    <img src={logo} alt="" className="h-32 w-32 object-contain" />
  </div>
);

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    const { fallback = <Fallback />, children } = this.props;
    return this.state.failed ? fallback : children;
  }
}

function HeroScene(props) {
  const ref = useRef(null);
  const active = useInView(ref);
  const reduce = useReducedMotion();
  const [webgl] = useState(hasWebGL);
  return (
    <div ref={ref} aria-hidden="true" className="h-64 sm:h-96">
      {webgl && !reduce ? (
        <Boundary>
          <Suspense fallback={<Fallback />}>
            <LogoCanvas active={active} {...props} />
          </Suspense>
        </Boundary>
      ) : (
        <Fallback />
      )}
    </div>
  );
}

function BackdropLayer() {
  const reduce = useReducedMotion();
  const [webgl] = useState(hasWebGL);
  if (reduce || !webgl) return null;
  return (
    <div className="absolute inset-0">
      <Boundary fallback={null}>
        <Suspense fallback={null}>
          <Backdrop />
        </Suspense>
      </Boundary>
    </div>
  );
}

/* ---------- effects ---------- */
function LogoIntro() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem("lv-intro"); } catch { return true; }
  });
  useEffect(() => {
    const t = setTimeout(() => {
      setShow(false);
      try { sessionStorage.setItem("lv-intro", "1"); } catch { /* storage blocked */ }
    }, 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && !reduce && (
        <motion.div aria-hidden="true" exit={{ opacity: 0, scale: 1.15 }} className="fixed inset-0 z-50 grid place-items-center bg-[#07130f] [perspective:900px]">
          <motion.img src={logo} alt="" className="w-32 sm:w-40" initial={{ rotateY: -110, scale: 0.6, opacity: 0 }} animate={{ rotateY: 0, scale: 1, opacity: 1 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const BLOBS = [
  ["-left-24 top-10 bg-[#8fd46a]/30", 14],
  ["-right-24 top-1/3 bg-[#e8b84a]/30", 18],
  ["bottom-0 left-1/4 bg-[#2fbf9a]/25", 22],
];

function Aurora() {
  const reduce = useReducedMotion();
  return BLOBS.map(([cls, duration]) => (
    <motion.div key={cls} className={`absolute h-72 w-72 rounded-full blur-3xl sm:h-[28rem] sm:w-[28rem] ${cls}`}
      animate={reduce ? undefined : { x: [0, 60, -40, 0], y: [0, -50, 40, 0], scale: [1, 1.2, 0.9, 1] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut" }} />
  ));
}

function CursorGlow() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const background = useMotionTemplate`radial-gradient(360px at ${x}px ${y}px, rgb(205 242 143 / 0.12), transparent)`;
  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);
  return reduce ? null : <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10" style={{ background }} />;
}

function ShimmerHeading({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.h1 animate={reduce ? undefined : { backgroundPosition: ["100% 0", "0% 0"] }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: "linear" }}
      className="bg-[linear-gradient(110deg,#f5e7c8_40%,#cdf28f_50%,#f5e7c8_60%)] bg-[length:250%_100%] bg-clip-text font-['Cinzel',serif] text-[clamp(1.75rem,6vw,3.25rem)] font-bold leading-tight text-transparent drop-shadow-[0_3px_6px_#000a]">
      {children}
    </motion.h1>
  );
}

function RippleButton({ onClick, children, ...props }) {
  const reduce = useReducedMotion();
  const [ripples, setRipples] = useState([]);
  const handle = (e) => {
    onClick();
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.detail ? e.clientX - r.left : r.width / 2;
    const y = e.detail ? e.clientY - r.top : r.height / 2;
    const id = e.timeStamp;
    setRipples((list) => [...list, { id, x, y }]);
  };
  return (
    <motion.button {...props} onClick={handle}>
      {ripples.map((p) => (
        <motion.i key={p.id} aria-hidden="true" className="pointer-events-none absolute h-10 w-10 rounded-full bg-white/50" style={{ left: p.x - 20, top: p.y - 20 }}
          initial={{ scale: 0, opacity: 1 }} animate={{ scale: 12, opacity: 0 }} transition={{ duration: 0.6 }}
          onAnimationComplete={() => setRipples((list) => list.filter((i) => i.id !== p.id))} />
      ))}
      {children}
    </motion.button>
  );
}

function Burst() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 grid place-items-center overflow-hidden">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const far = i % 2 ? 180 : 110;
        return (
          <motion.i key={i} className={`col-start-1 row-start-1 h-3 w-3 rounded-full ${i % 3 ? "bg-[#cdf28f]" : "bg-[#ffd56b]"}`}
            initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(angle) * far, y: Math.sin(angle) * far, opacity: 0, scale: 0.3 }} transition={{ duration: 0.85, ease: "easeOut" }} />
        );
      })}
    </div>
  );
}

/* ---------- UI ---------- */
function GlassCard({ children, invalid }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0);
  const ry = useSpring(0);
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const glow = useMotionTemplate`radial-gradient(280px at ${x}px ${y}px, rgb(255 226 160 / 0.18), transparent)`;
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    x.set(px);
    y.set(py);
    ry.set((px / r.width - 0.5) * 5);
    rx.set((0.5 - py / r.height) * 5);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    x.set(-300);
    y.set(-300);
  };
  return (
    <motion.div onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={`group relative rounded-3xl p-4 sm:p-7 ${GLASS} ${invalid ? "!border-red-300" : ""}`}>
      {/* light that travels around the border only */}
      {!reduce && !invalid && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl p-[2px] opacity-0 transition-opacity [mask-composite:exclude] [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] group-focus-within:opacity-100 group-hover:opacity-100">
          <div className="absolute left-1/2 top-1/2 aspect-square w-[250%] -translate-x-1/2 -translate-y-1/2">
            <motion.div className="h-full w-full bg-[conic-gradient(transparent_0deg,#ffe29a_40deg,#8fd46a_80deg,transparent_120deg)]" animate={{ rotate: 360 }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} />
          </div>
        </div>
      )}
      <motion.i aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl" style={{ background: glow }} />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

const Question = memo(function Question({ q, index, value, otherText, answered, invalid, otherRef, onPick, onOtherText }) {
  const multi = q.type === "multi";
  return (
    <section id={`card-${q.id}`} aria-labelledby={`q-${q.id}`} className="pb-5 sm:pb-7">
      <GlassCard invalid={invalid}>
        <div className="flex gap-3">
          <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold shadow-[inset_0_2px_3px_#ffffff55,0_4px_8px_#0008] ${answered ? "bg-[radial-gradient(circle_at_35%_30%,#ffe6a3,#c48f28)] text-[#07130f]" : "bg-white/15"}`}>
            {answered ? <Check size={17} /> : index + 1}
          </span>
          <h2 id={`q-${q.id}`} className="min-w-0 flex-1 break-words pt-1 text-base font-semibold text-[#fff4d8] sm:text-lg">{q.q}</h2>
        </div>

        <div role={multi ? "group" : "radiogroup"} aria-labelledby={`q-${q.id}`} className={`mt-5 grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 sm:gap-3 ${q.options.length > 4 || q.options.length === 3 ? "lg:grid-cols-3" : ""}`}>
          {q.options.map((option) => {
            const selected = multi ? value.includes(option) : value === option;
            return (
              <RippleButton key={option} type="button" role={multi ? "checkbox" : "radio"} aria-checked={selected} onClick={() => onPick(q.id, option)} whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }}
                className={`relative flex min-h-13 items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left text-sm shadow-[inset_0_1px_0_#ffffff30] before:absolute before:inset-y-0 before:-left-1/2 before:w-1/3 before:-skew-x-12 before:bg-white/20 before:transition-all before:duration-700 hover:before:left-[130%] ${FOCUS} ${selected
                  ? "border-[#cdf28f] bg-gradient-to-br from-[#d4f29a]/95 to-[#79b643]/90 font-semibold text-[#0c2010] shadow-[0_10px_28px_-8px_#8fd46a]"
                  : "border-white/20 bg-white/[0.07] hover:border-[#ffe29a]/70 hover:bg-white/[0.14]"}`}>
                <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center border-2 ${multi ? "rounded-md" : "rounded-full"} ${selected ? "border-[#0c2010] bg-[#0c2010] text-[#d4f29a]" : "border-white/40"}`}>
                  {selected && <Check size={12} strokeWidth={4} />}
                </span>
                <span className="min-w-0 break-words">{option}</span>
              </RippleButton>
            );
          })}
        </div>

        {multi && value.includes(OTHER) && (
          <label className="mt-5 block text-sm text-stone-200">
            Please specify your other health condition.
            <input ref={otherRef} value={otherText} onChange={(e) => onOtherText(e.target.value)} maxLength={120} autoComplete="off" placeholder="Specify the health condition"
              className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-base text-[#f5e7c8] backdrop-blur outline-none focus:ring-2 focus:ring-[#e8b84a]" />
          </label>
        )}

        {invalid && <p role="alert" className="mt-4 text-sm text-red-300">Please answer this question.</p>}
      </GlassCard>
    </section>
  );
});

function StepDots({ questions, answers }) {
  return (
    <nav aria-label="Jump to question" className={`fixed right-2 top-1/2 z-20 hidden -translate-y-1/2 flex-col rounded-full p-1 lg:flex ${GLASS}`}>
      {questions.map((q, i) => (
        <button key={q.id} type="button" title={q.q} aria-label={`Question ${i + 1}: ${q.q}`}
          onClick={() => document.getElementById(`card-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
          className={`group grid h-7 w-7 place-items-center rounded-full ${FOCUS}`}>
          <span className={`h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-150 ${isAnswered(q, answers) ? "bg-[#cdf28f] shadow-[0_0_8px_#8fd46a]" : "bg-white/35"}`} />
        </button>
      ))}
    </nav>
  );
}

function ActionBar({ count, total, done, lang, onBack, onNext }) {
  const all = count === total;
  const tamil = lang === "ta";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4">
      <div className={`mx-auto max-w-2xl overflow-hidden rounded-3xl ${GLASS}`}>
        <div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} className="h-1.5 bg-black/40">
          <div className="h-full bg-gradient-to-r from-[#8fd46a] to-[#ffe29a] shadow-[0_0_12px_#ffe29a] transition-[width] duration-500" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
        </div>
        <div className="flex items-center justify-between gap-2 p-2.5 sm:gap-3 sm:p-3">
          <button type="button" onClick={onBack} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/25 px-3 text-sm hover:bg-white/10 sm:px-5 ${FOCUS}`}>
            <ArrowLeft size={16} />
            Back
          </button>
          <p aria-live="polite" className="min-w-0 flex-1 break-words text-center text-xs leading-tight text-stone-200">
            {all ? (tamil ? "அனைத்தும் தயார் ✓" : "All set ✓") : (
              <>
                <motion.span key={count} className="inline-block tabular-nums" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{count}</motion.span>
                /{total} {tamil ? "பதிலளித்தவை" : "answered"}
              </>
            )}
          </p>
          <AnimatedButton type="button" onClick={onNext} disabled={done} withArrow={false}
            className={`min-h-11 min-w-24 shrink-0 rounded-full px-4 text-xs font-bold normal-case tracking-normal disabled:cursor-wait sm:min-w-30 sm:px-5 ${FOCUS} ${all
              ? "bg-gradient-to-b from-[#ffdc83] to-[#d29d2f] text-[#07130f] shadow-[0_0_24px_#e8b84a99]"
              : "border border-[#e8b84a]/50 text-[#f5e7c8] shadow-none"}`}>
            {done ? <Check className="mx-auto" aria-label="Saved" /> : tamil ? "தொடரவும்" : "Continue"}
          </AnimatedButton>
        </div>
      </div>
    </div>
  );
}

export default function WellnessGoals() {
  const { lang } = useLang();
  const form = useWellnessForm();
  const { scrollYProgress } = useScroll();

  return (
    <main className="isolate min-h-screen overflow-x-clip pt-16 text-stone-200">
      <LogoIntro />
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-gradient-to-r from-[#8fd46a] to-[#ffe29a]" style={{ scaleX: scrollYProgress }} />
      <CursorGlow />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[linear-gradient(180deg,#5d8a72_0%,#24503a_35%,#0b2316_70%,#06140c_100%)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_0%,#ffe7a3aa,transparent_40%),repeating-conic-gradient(from_100deg_at_8%_-8%,#fff4c81f_0deg,transparent_5deg,transparent_13deg)]" />
        <Aurora />
        <BackdropLayer />
      </div>
      <StepDots questions={form.visible} answers={form.answers} />

      <div className="mx-auto w-full max-w-2xl px-3 pb-8 sm:px-6 lg:max-w-3xl 2xl:max-w-4xl">
        <section className="pb-8 text-center sm:pb-10">
          <HeroScene total={form.visible.length} filled={form.count} />
          <ShimmerHeading>{translateText("Let's Understand Your Wellness Goals.", lang)}</ShimmerHeading>
          <p className={`mx-auto mt-4 max-w-prose rounded-2xl px-4 py-3 text-sm leading-6 sm:text-[15px] sm:leading-7 ${GLASS}`}>
            Everyone has different nutritional needs. Answer a few simple questions to help us understand your lifestyle and wellness interests.
          </p>
        </section>

        {form.visible.map((question, index) => (
          <Question key={question.id} q={question} index={index} value={form.answers[question.id]}
            otherText={question.type === "multi" ? form.answers.otherHealthConditionText : ""}
            answered={isAnswered(question, form.answers)} invalid={Boolean(form.errors[question.id])}
            otherRef={form.otherRef} onPick={form.pick} onOtherText={form.setOtherText} />
        ))}

        {form.submitError && <p role="alert" className="mb-5 text-center text-sm text-red-300">{form.submitError}</p>}
      </div>

      <footer className="pb-36 text-center font-['Cinzel',serif] text-sm text-stone-400">{BRAND}</footer>

      {form.done && <Burst />}
      <ActionBar count={form.count} total={form.visible.length} done={form.done} lang={lang} onBack={form.back} onNext={form.next} />
    </main>
  );
}