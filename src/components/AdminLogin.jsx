import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { MotionConfig, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import AnimatedButton from "./ui/AnimatedButton";
import logo from "../assets/logo.png";
import { checkAdminSession, loginAdmin } from "../data/adminSession";

// Demo defaults for the login form; credentials are verified on the server.
const ADMIN_CREDENTIALS = { username: "admin", password: "admin123" };

export function RequireAdmin({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    checkAdminSession().then((ok) => {
      if (active) setStatus(ok ? "allowed" : "denied");
    });
    return () => { active = false; };
  }, []);

  if (status === "checking") return null;
  return status === "allowed" ? children : <Navigate to="/adminlogin" replace />;
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap');
@property --uf-a { syntax:'<angle>'; inherits:false; initial-value:0deg }
@keyframes uf-spin { to { --uf-a:360deg } }
@keyframes uf-fall { from { transform:translate3d(0,-10vh,0) rotate3d(1,1,0,0deg) } 50% { transform:translate3d(8vw,50vh,120px) rotate3d(1,1,1,360deg) } to { transform:translate3d(-3vw,112vh,0) rotate3d(1,1,1,720deg) } }
@keyframes uf-mist { from { transform:translateX(-12%) } to { transform:translateX(12%) } }
@keyframes uf-shoot { 0%,88% { opacity:0; transform:translate(0,0) rotate(155deg) } 90% { opacity:1 } 100% { opacity:0; transform:translate(-45vw,21vw) rotate(155deg) } }
@keyframes uf-orbit { from { transform:rotateX(72deg) rotateZ(0deg) } to { transform:rotateX(72deg) rotateZ(360deg) } }
.uf-leaf { position:absolute; top:0; width:18px; height:11px; border-radius:100% 0; animation:uf-fall linear infinite }
.uf-mist { position:absolute; left:-20%; width:140%; height:22vh; border-radius:50%; background:radial-gradient(closest-side,rgba(170,220,200,.16),transparent); animation:uf-mist ease-in-out infinite alternate }
.uf-star { position:absolute; right:12%; top:14%; width:120px; height:2px; background:linear-gradient(90deg,transparent,#fff); animation:uf-shoot 9s linear infinite; opacity:0 }
.uf-edge { position:absolute; inset:0; border-radius:3rem 0.75rem; padding:1.5px; background:conic-gradient(from var(--uf-a),transparent 0 55%,#e5bb72 72%,#fdf0cd 78%,transparent 92%); animation:uf-spin 6s linear infinite; -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude; pointer-events:none }
.uf-orbit { position:absolute; inset:-6% -14%; border-radius:50%; border:1px solid rgba(229,187,114,.35); animation:uf-orbit 9s linear infinite; pointer-events:none }
.uf-orbit::after { content:''; position:absolute; left:50%; top:-5px; width:10px; height:10px; border-radius:99px; background:#fde082; box-shadow:0 0 18px 7px rgba(253,224,130,.6) }
.uf-rip { position:absolute; width:20px; height:20px; margin:-10px; border-radius:50%; pointer-events:none; border:2px solid #fdf0cd; box-shadow:0 0 14px #e5bb72, inset 0 0 14px #e5bb72; animation:uf-rip 1.4s ease-out forwards }
@keyframes uf-rip { to { transform:scale(28); opacity:0 } }
@media (prefers-reduced-motion: reduce) { .uf-leaf,.uf-rip,.uf-star { display:none } .uf-mist,.uf-edge,.uf-orbit { animation:none } }
`;

/* A real 3D forest on canvas: the camera walks forward, the mouse looks around. */
function Forest3D({ warp }) {
  const ref = useRef(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const DEPTH = 1600;
    const rand = (a, b) => a + Math.random() * (b - a);
    let w = 0, h = 0, raf = 0, last = performance.now(), speed = 28;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };

    // trees stay off the centre line so there is a path to walk through
    const small = window.innerWidth < 768;
    const trees = Array.from({ length: small ? 60 : 110 }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * rand(230, 1100), z: rand(1, DEPTH), s: rand(0.6, 1.15),
    }));
    const flies = Array.from({ length: small ? 40 : 80 }, () => ({
      x: rand(-600, 600), y: rand(-190, 130), z: rand(1, DEPTH), p: rand(0, 6.28),
    }));

    // trees are drawn once per shade, then reused; the right side catches moonlight
    const SHADES = 8;
    const pines = Array.from({ length: SHADES }, (_, i) => {
      const near = i / (SHADES - 1);
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 400;
      const p = c.getContext("2d");
      const tone = (lift) => `rgb(${Math.round(26 - near * 24 + lift)},${Math.round(84 - near * 68 + lift * 2)},${Math.round(72 - near * 60 + lift * 2)})`;
      p.fillStyle = tone(0);
      p.fillRect(76, 300, 8, 100);
      for (let tier = 0; tier < 4; tier++) {
        const top = tier * 62;
        const bottom = 150 + tier * 62;
        const half = 38 + tier * 14;
        for (const [side, lift] of [[-1, 0], [1, 7]]) {
          p.fillStyle = tone(lift);
          p.beginPath();
          p.moveTo(80, top);
          p.quadraticCurveTo(80 + side * half * 0.35, bottom - 40, 80 + side * half, bottom);
          p.quadraticCurveTo(80 + side * half * 0.4, bottom - 18, 80, bottom - 8);
          p.fill();
        }
      }
      return c;
    });

    // pre-drawn glow, far cheaper than shadowBlur on every frame
    const glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const g = glow.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,246,190,1)");
    grad.addColorStop(0.2, "rgba(253,224,130,.7)");
    grad.addColorStop(1, "rgba(253,224,130,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);

    const draw = (t, dt) => {
      look.x += (look.tx - look.x) * 0.04;
      look.y += (look.ty - look.y) * 0.04;
      speed += ((warp.current ? 900 : 28) - speed) * 0.04;

      const focal = Math.max(w, h) * 0.55;
      const cx = w / 2 - look.x * 60;
      const cy = h * 0.56 - look.y * 30;
      ctx.clearRect(0, 0, w, h);

      const items = [...trees, ...flies];
      for (const o of items) {
        o.z -= speed * dt;
        if (o.z < 40) o.z += DEPTH;
      }
      items.sort((a, b) => b.z - a.z); // far first

      for (const o of items) {
        const k = focal / o.z;
        const x = cx + (o.x - look.x * 80) * k;
        const near = 1 - o.z / DEPTH;

        if (o.p === undefined) {
          if (o.z < 140) continue;
          const base = cy + 150 * k;
          const th = 300 * o.s * k;
          const tw = 120 * o.s * k;
          if (x + tw < 0 || x - tw > w) continue;
          // distant trees melt into the mist, near ones turn dark
          ctx.globalAlpha = Math.min(1, near * 5, (o.z - 140) / 220);
          const shade = Math.min(SHADES - 1, Math.max(0, Math.floor(near * SHADES)));
          ctx.drawImage(pines[shade], x - tw / 2, base - th, tw, th);
        } else {
          const y = cy + (o.y + Math.sin(t * 0.0012 + o.p) * 18 - look.y * 40) * k;
          const size = Math.min(46, Math.max(3, 15 * k));
          ctx.globalAlpha = Math.min(1, near * 3) * (0.55 + 0.45 * Math.sin(t * 0.003 + o.p * 3));
          ctx.drawImage(glow, x + Math.cos(t * 0.0008 + o.p) * 14 * k - size / 2, y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t) => {
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
      last = t;
      draw(t, dt);
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(0, 0);
    };
    const move = (e) => {
      look.tx = (e.clientX / w) * 2 - 1;
      look.ty = (e.clientY / h) * 2 - 1;
    };

    resize();
    window.addEventListener("resize", resize);
    if (!still) {
      window.addEventListener("pointermove", move);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [still, warp]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

function Scene({ warp }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-[#01050d] via-[#082026] to-[#12392f]">
      <span className="absolute right-[10%] top-[8%] h-20 w-20 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff,#c4d4f5_60%,#8fa6d6)] shadow-[0_0_80px_30px_rgba(205,225,255,.25)]" />
      <div className="absolute inset-x-0 top-0 h-1/2 opacity-70">
        {Array.from({ length: 40 }, (_, i) => (
          <span key={i} className="absolute h-0.5 w-0.5 rounded-full bg-white" style={{ left: `${(i * 61) % 100}%`, top: `${(i * 37) % 100}%`, opacity: 0.3 + (i % 4) * 0.2 }} />
        ))}
      </div>
      <span className="uf-star" />
      <div className="absolute inset-x-0 bottom-0 h-[44vh] bg-linear-to-b from-transparent to-[#020c0a]" />
      <Forest3D warp={warp} />
      <span className="uf-mist" style={{ bottom: "18vh", animationDuration: "22s" }} />
      <span className="uf-mist" style={{ bottom: "-4vh", animationDuration: "31s", animationDelay: "-9s" }} />
      <div className="absolute inset-0 [perspective:600px]">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="uf-leaf" style={{ left: `${(i * 83) % 100}%`, background: ["#8fbf6a", "#e5bb72", "#4f9a6b"][i % 3], animationDuration: `${11 + (i % 5) * 2}s`, animationDelay: `-${i * 1.7}s` }} />
        ))}
      </div>
    </div>
  );
}

const field = "mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-black/25 pl-4 pr-16 text-base text-white outline-none transition focus:border-[#e5bb72] focus:ring-2 focus:ring-[#e5bb72]/35";

const rise = {
  hidden: { opacity: 0, y: 24, rotateX: -50 },
  shown: { opacity: 1, y: 0, rotateX: 0 },
};

export default function AdminLogin() {
  const navigate = useNavigate();
  const still = useReducedMotion();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tries, setTries] = useState(0);
  const warp = useRef(false);
  const glass = useRef(null);
  const timer = useRef(null);

  // 3D tilt that follows the pointer over the card
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-11, 11]), { stiffness: 140, damping: 16 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [9, -9]), { stiffness: 140, damping: 16 });

  useEffect(() => () => clearTimeout(timer.current), []);

  const tilt = (e) => {
    if (still || e.pointerType === "touch") return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width - 0.5);
    py.set((e.clientY - box.top) / box.height - 0.5);
  };
  const flat = () => { px.set(0); py.set(0); };

  // Water ripple where the glass card is touched
  const ripple = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ring = document.createElement("i");
    ring.className = "uf-rip";
    ring.setAttribute("aria-hidden", "true");
    ring.style.left = `${e.clientX - box.left}px`;
    ring.style.top = `${e.clientY - box.top}px`;
    ring.onanimationend = () => ring.remove();
    glass.current?.appendChild(ring);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const { username, password } = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    setBusy(true);
    try {
      await loginAdmin({ username, password });
    } catch (err) {
      setBusy(false);
      setTries((n) => n + 1);
      return setError(err.message || "Invalid username or password.");
    }
    // success: rush into the forest, then open the admin page
    warp.current = !still;
    timer.current = setTimeout(() => navigate("/admin", { replace: true }), still ? 0 : 1300);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 isolate overflow-x-hidden overflow-y-auto text-center text-[#f2ecdd]">
        <style>{css}</style>
        <Scene warp={warp} />

        <motion.div
          animate={busy && !still ? { scale: 1.5, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: "easeIn", delay: busy ? 0.15 : 0 }}
          className="mx-auto grid min-h-full max-w-5xl grid-cols-1 content-center items-center gap-8 px-4 py-8 sm:px-6 md:grid-cols-2"
        >
          <motion.div initial={{ scale: 0.2, opacity: 0, rotateY: -180 }} animate={{ scale: 1, opacity: 1, rotateY: 0 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformPerspective: 900 }} className="flex flex-col items-center gap-3 md:gap-8">
            <div className="relative [perspective:900px]">
              <span aria-hidden="true" className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(229,187,114,.3),transparent)]" />
              <span aria-hidden="true" className="uf-orbit" />
              <motion.img src={logo} alt="Lemora Vanam logo" animate={{ y: [0, -14, 0], rotateY: [-18, 18, -18] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="relative max-h-[18vh] w-32 object-contain md:max-h-[50vh] md:w-72" />
            </div>
            <p className="text-2xl font-medium tracking-wide text-[#fdf0cd] md:text-4xl" style={{ fontFamily: "'Fraunces', serif" }}>Lemora Vanam</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3 }}
            className="mx-auto w-full min-w-0 max-w-md [perspective:1100px]"
          >
            {/* shakes on each wrong attempt without remounting the form */}
            <motion.div key="shake" animate={tries ? { x: [0, tries % 2 ? -14 : 14, tries % 2 ? 10 : -10, -6, 4, 0] } : { x: 0 }} transition={{ duration: 0.45 }}>
              <motion.div
                onPointerMove={tilt} onPointerLeave={flat} onPointerDown={ripple}
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative p-5 sm:p-9"
              >
                <div ref={glass} aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[3rem_0.75rem] border border-white/15 bg-[#0c2526]/80 shadow-[inset_0_1px_20px_rgba(255,255,255,.13),0_30px_70px_rgba(0,0,0,.6)]" />
                <span aria-hidden="true" className="uf-edge" />

                <motion.div initial="hidden" animate="shown" transition={{ staggerChildren: 0.12, delayChildren: 0.6 }} className="relative [transform-style:preserve-3d]" >
                  <motion.h1 variants={rise} className="text-3xl font-bold text-[#fdf0cd] sm:text-4xl" style={{ fontFamily: "'Fraunces', serif", z: 55, textShadow: "0 8px 18px rgba(0,0,0,.55)" }}>
                    Admin Login
                  </motion.h1>

                  <form onSubmit={submit} className="mt-6 space-y-4 text-left [transform-style:preserve-3d]">
                    <motion.label variants={rise} style={{ z: 28 }} className="block text-sm">
                      Username
                      <input name="username" type="text" defaultValue={ADMIN_CREDENTIALS.username} autoComplete="username" required className={field} />
                    </motion.label>

                    <motion.div variants={rise} style={{ z: 28 }} className="relative">
                      <label className="block text-sm">
                        Password
                        <input name="password" type={show ? "text" : "password"} defaultValue={ADMIN_CREDENTIALS.password} autoComplete="current-password" required className={field} />
                      </label>
                      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="absolute bottom-1 right-1 inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-3 text-center text-xs font-semibold leading-none text-[#e5bb72] hover:bg-white/10">
                        {show ? "Hide" : "Show"}
                      </button>
                    </motion.div>

                    {error && <p role="alert" className="rounded-xl border border-red-300/30 bg-red-500/15 px-3 py-2 text-center text-sm text-red-200">{error}</p>}

                    <motion.div variants={rise} style={{ z: 45 }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                      <AnimatedButton type="submit" disabled={busy} withArrow={false}
                        className="h-14 w-full rounded-full bg-linear-to-r from-[#d6a24d] via-[#fdf0cd] to-[#d6a24d] text-base normal-case tracking-normal text-[#102b28] shadow-[0_10px_30px_rgba(214,162,77,.35)] disabled:cursor-wait disabled:opacity-70">
                        {busy ? "Entering the forest..." : "Log in"}
                      </AnimatedButton>
                    </motion.div>
                  </form>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}