import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123",
};

const AUTH_KEY = "lv_admin_auth";
const LOGIN_PATH = "/adminlogin";
const ADMIN_PATH = "/admin";

export const isAdminLoggedIn = () => {
  try { return sessionStorage.getItem(AUTH_KEY) === "1"; } catch { return false; }
};

/** Wrap your admin routes: <Route path="/admin/*" element={<RequireAdmin><AdminLayout/></RequireAdmin>} /> */
export function RequireAdmin({ children }) {
  return isAdminLoggedIn() ? children : <Navigate to={LOGIN_PATH} replace />;
}

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b83d]";

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Figtree:wght@400;500;600&display=swap');

.al-root{--canopy:#051a16;--jasmine:#f4efe3;--gold:#f5b83d;font-family:'Figtree',system-ui,sans-serif;color:var(--jasmine)}
.al-serif{font-family:'Fraunces',Georgia,'Times New Roman',serif;font-variation-settings:"SOFT" 100}
.al-gold{background:linear-gradient(100deg,#f5b83d 0%,#ffe29a 45%,#f5b83d 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:al-shine 6s linear infinite}
@keyframes al-shine{to{background-position:-200% 0}}

/* ---------- background layers ---------- */
.al-blob{position:absolute;border-radius:9999px;background:radial-gradient(closest-side,var(--c),transparent);will-change:transform;animation:al-drift 26s ease-in-out infinite alternate}
@keyframes al-drift{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(7vw,-6vh,0) scale(1.18)}}

.al-aurora{position:absolute;left:-25%;top:-35%;width:150%;height:85%;background:conic-gradient(from 180deg at 50% 100%,transparent 0deg,rgba(91,199,155,.38) 60deg,rgba(245,184,61,.2) 110deg,transparent 170deg);filter:blur(60px);opacity:.65;will-change:transform;animation:al-aur 18s ease-in-out infinite alternate}
@keyframes al-aur{from{transform:translateX(-6%) skewX(-8deg)}to{transform:translateX(6%) skewX(8deg)}}

.al-beam{position:absolute;top:-25%;left:var(--x);width:var(--w);height:170%;transform-origin:50% 0;background:linear-gradient(to bottom,rgba(255,226,154,.18),rgba(255,226,154,0) 72%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 50%,transparent);mask-image:linear-gradient(90deg,transparent,#000 50%,transparent);will-change:transform,opacity;animation:al-sway var(--t) ease-in-out infinite alternate}
@keyframes al-sway{from{opacity:.35;transform:rotate(calc(var(--r) - 4deg))}to{opacity:1;transform:rotate(calc(var(--r) + 4deg))}}

.al-mist{position:absolute;left:0;bottom:var(--b);width:200%;height:var(--h);background-image:radial-gradient(ellipse 40% 50% at 25% 60%,rgba(244,239,227,.10),transparent 70%),radial-gradient(ellipse 30% 45% at 75% 45%,rgba(91,199,155,.10),transparent 70%);background-size:50% 100%;background-repeat:repeat-x;will-change:transform;animation:al-mist var(--t) linear infinite}
@keyframes al-mist{to{transform:translate3d(-50%,0,0)}}

.al-scan{position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(to bottom,transparent,rgba(255,226,154,.06),transparent);will-change:transform;animation:al-scan 9s linear infinite}
@keyframes al-scan{to{transform:translateY(430%)}}

.al-grain{position:absolute;inset:0;opacity:.08;mix-blend-mode:overlay}

/* ---------- NEW 3D: perspective floor grid ---------- */
.al-floor-wrap{position:absolute;left:0;right:0;bottom:0;height:55%;perspective:520px;overflow:hidden}
.al-floor{position:absolute;left:-60%;right:-60%;bottom:-10%;height:120%;transform-origin:50% 100%;transform:rotateX(66deg);background-image:linear-gradient(rgba(245,184,61,.26) 1px,transparent 1px),linear-gradient(90deg,rgba(91,199,155,.24) 1px,transparent 1px);background-size:60px 60px;-webkit-mask-image:linear-gradient(to top,#000 5%,transparent 80%);mask-image:linear-gradient(to top,#000 5%,transparent 80%);will-change:background-position;animation:al-grid 3.2s linear infinite}
@keyframes al-grid{from{background-position:0 0,0 0}to{background-position:0 60px,0 0}}

/* ---------- NEW 3D: gyroscope rings ---------- */
.al-gyro{position:absolute;left:50%;top:50%;width:0;height:0;perspective:1100px}
.al-gyro-ring{position:absolute;left:0;top:0;width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:9999px;border:1px solid var(--bc);box-shadow:0 0 28px var(--bc),inset 0 0 28px var(--bc);will-change:transform}
.al-gyro-ring::after{content:"";position:absolute;top:-4px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:9999px;background:#ffe29a;box-shadow:0 0 14px 4px rgba(245,184,61,.7)}
.al-gx{animation:al-gx var(--t) linear infinite}
.al-gy{animation:al-gy var(--t) linear infinite}
.al-gz{animation:al-gz var(--t) linear infinite reverse}
@keyframes al-gx{from{transform:rotateY(62deg) rotateX(0deg)}to{transform:rotateY(62deg) rotateX(360deg)}}
@keyframes al-gy{from{transform:rotateX(62deg) rotateY(0deg)}to{transform:rotateX(62deg) rotateY(360deg)}}
@keyframes al-gz{from{transform:rotateX(75deg) rotateZ(0deg)}to{transform:rotateX(75deg) rotateZ(360deg)}}

/* ---------- NEW 3D: rising crystal shards ---------- */
.al-shard-stage{position:absolute;inset:0;perspective:900px;perspective-origin:50% 40%;overflow:hidden}
.al-shard{position:absolute;left:var(--x);bottom:-10vh;width:var(--s);height:var(--s);transform-style:preserve-3d;will-change:transform;animation:al-up var(--t) linear var(--d) infinite}
@keyframes al-up{from{transform:translate3d(0,0,var(--z))}to{transform:translate3d(var(--sw),-120vh,var(--z))}}
.al-shard i{display:block;width:100%;height:100%;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(135deg,var(--c1),var(--c2));opacity:var(--o);animation:al-spinY var(--f) linear infinite}
@keyframes al-spinY{from{transform:rotateZ(20deg) rotateY(0deg)}to{transform:rotateZ(20deg) rotateY(360deg)}}

/* ---------- entrance / feedback ---------- */
.al-rise{opacity:0;transform:translateY(18px);animation:al-rise .8s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes al-rise{to{opacity:1;transform:none}}
.al-fade{opacity:0;animation:al-fade .9s ease forwards}
@keyframes al-fade{to{opacity:1}}
.al-pop{opacity:0;transform:translateY(24px) scale(.96);animation:al-pop .9s cubic-bezier(.2,.8,.2,1) .05s forwards}
@keyframes al-pop{to{opacity:1;transform:none}}
.al-shake{animation:al-shake .42s ease}
@keyframes al-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}50%{transform:translateX(7px)}75%{transform:translateX(-3px)}}
@keyframes al-turn{to{transform:rotate(360deg)}}

/* ---------- login card (fixed, precise size) ---------- */
.al-card{position:relative;width:100%;max-width:360px;border-radius:22px;padding:1px;overflow:hidden;isolation:isolate;box-shadow:0 30px 80px -20px rgba(0,0,0,.7),0 0 60px -10px rgba(245,184,61,.18)}
.al-card::before{content:"";position:absolute;inset:-70%;z-index:-2;background:conic-gradient(from 0deg,transparent 0 62%,rgba(91,199,155,.9) 78%,#ffe29a 88%,#f5b83d 94%,transparent 100%);animation:al-turn 7s linear infinite}
.al-card-in{position:relative;border-radius:21px;padding:1.75rem 1.5rem 1.25rem;background:linear-gradient(160deg,rgba(10,44,36,.88),rgba(5,26,22,.9));-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%)}
.al-card-in::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(280px circle at var(--mx,50%) var(--my,-30%),rgba(255,226,154,.15),transparent 65%)}

.al-field{position:relative}
.al-emblem{animation:al-float 5s ease-in-out infinite}
@keyframes al-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.al-input{width:100%;border:1px solid rgba(244,239,227,.14);border-radius:12px;background:rgba(244,239,227,.05);padding:.72rem 3.2rem .72rem 2.5rem;color:#f4efe3;font-size:.9rem;outline:none;transition:border-color .25s,box-shadow .25s,background .25s}
.al-input::placeholder{color:rgba(244,239,227,.32)}
.al-input:focus{border-color:rgba(245,184,61,.85);background:rgba(244,239,227,.08);box-shadow:0 0 0 3px rgba(245,184,61,.14)}
.al-input:-webkit-autofill{-webkit-text-fill-color:#f4efe3;transition:background-color 9999s ease-out}
.al-btn{position:relative;overflow:hidden;isolation:isolate}
.al-btn::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);transform:translateX(-130%);transition:transform .7s ease}
.al-btn:hover:not(:disabled)::before{transform:translateX(130%)}
.al-pulse{animation:al-pulse 2.2s ease-in-out infinite}
@keyframes al-pulse{0%,100%{box-shadow:0 0 0 0 rgba(91,199,155,.55)}50%{box-shadow:0 0 0 7px rgba(91,199,155,0)}}
.al-breathe{animation:al-breathe 9s ease-in-out infinite alternate}
@keyframes al-breathe{from{opacity:.45}to{opacity:.8}}

/* ---------- logo (same style as user page) ---------- */
.al-logo-stage{display:flex;justify-content:center;margin:0 auto 6px;perspective:800px}
.al-logo-float{position:relative;display:grid;place-items:center}
.al-logo-flip{position:relative;transform-style:preserve-3d;cursor:pointer;animation:al-logoFlip 1.1s cubic-bezier(.2,.8,.2,1) both}
.al-logo-img{display:block;width:clamp(84px,18vw,120px);height:auto;max-height:16vh;object-fit:contain;user-select:none;-webkit-user-drag:none;filter:drop-shadow(0 6px 18px rgba(255,200,90,.45))}
.al-logo-halo{position:absolute;inset:-18%;border-radius:50%;z-index:-1;pointer-events:none;background:radial-gradient(circle,rgba(255,214,120,.38) 0%,rgba(255,200,90,.12) 45%,transparent 70%);animation:al-sunpulse 4s ease-in-out infinite}
.al-logo-flip::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.85) 50%,transparent 58%);background-size:300% 100%;-webkit-mask:var(--al-logo-mask) center/contain no-repeat;mask:var(--al-logo-mask) center/contain no-repeat;animation:al-logoShine 4.2s ease-in-out 1.6s infinite}
.al-logo-orbit{position:absolute;inset:-14%;border-radius:50%;z-index:-1;pointer-events:none;border:1px dashed rgba(255,214,120,.28);animation:al-logoSpin 16s linear infinite}
.al-logo-orbit::before{content:"";position:absolute;left:50%;top:0;width:7px;height:7px;border-radius:50%;transform:translate(-50%,-50%);background:#ffe29a;box-shadow:0 0 12px 4px rgba(255,200,90,.6)}
.al-logo-orbit2{inset:-28%;border-style:dotted;border-color:rgba(255,214,120,.2);animation:al-logoSpin 26s linear infinite reverse}
.al-logo-orbit2::before{width:5px;height:5px;top:50%;left:100%}
@keyframes al-logoFlip{0%{opacity:0;transform:rotateY(-180deg) scale(.5)}55%{opacity:1;transform:rotateY(18deg) scale(1.1)}80%{transform:rotateY(-6deg) scale(.98)}100%{opacity:1;transform:rotateY(0) scale(1)}}
@keyframes al-logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes al-logoSpin{to{transform:rotate(360deg)}}
@keyframes al-logoShine{0%,45%{background-position:0% 0}100%{background-position:100% 0}}
@keyframes al-sunpulse{0%,100%{opacity:.7;scale:1}50%{opacity:1;scale:1.12}}


/* ---------- interactive form ---------- */
.al-par{position:absolute;inset:0;will-change:transform;transform:translate3d(calc(var(--px,0) * var(--k,10) * -1px),calc(var(--py,0) * var(--k,10) * 1px),0)}
.al-ico{position:absolute;left:.9rem;top:50%;z-index:1;display:flex;transform:translateY(-50%);color:rgba(245,184,61,.7);pointer-events:none;transition:color .25s,transform .25s}
.al-field:focus-within .al-ico{color:#ffe29a;transform:translateY(-50%) scale(1.18)}
.al-field label{position:absolute;left:2.5rem;top:50%;transform:translateY(-50%);font-size:.9rem;color:rgba(244,239,227,.45);pointer-events:none;transform-origin:left center;transition:top .2s ease,left .2s ease,transform .2s ease,color .2s ease,background .2s}
.al-input:focus ~ label,.al-input:not(:placeholder-shown) ~ label{top:0;left:.8rem;padding:0 .4rem;border-radius:4px;background:#0a2b23;color:#f5b83d;transform:translateY(-50%) scale(.8)}
.al-btn::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(90px circle at var(--bx,50%) var(--by,50%),rgba(255,255,255,.5),transparent 60%)}
.al-btn:hover:not(:disabled)::after{opacity:1}
.al-check path{stroke-dasharray:24;stroke-dashoffset:24;animation:al-draw .5s ease .1s forwards}
@keyframes al-draw{to{stroke-dashoffset:0}}
.al-unlock{animation:al-unlock .85s cubic-bezier(.5,0,.2,1) forwards}
@keyframes al-unlock{0%{transform:scale(1)}30%{transform:scale(.97)}100%{transform:scale(1.1);opacity:0;filter:blur(4px)}}
.al-granted .al-gyro-ring{animation-duration:5s !important}
.al-granted .al-shard{animation-duration:7s !important}
.al-granted .al-floor{animation-duration:.7s !important}

@media (prefers-reduced-motion:reduce){
  .al-blob,.al-aurora,.al-beam,.al-mist,.al-scan,.al-floor,.al-gyro-ring,.al-shard,.al-shard i,.al-card::before,.al-gold,.al-pop,.al-rise,.al-fade,.al-shake,.al-btn::before,.al-pulse,.al-breathe,.al-emblem,.al-unlock,.al-check path,.al-logo-flip,.al-logo-float,.al-logo-halo,.al-logo-orbit,.al-logo-flip::after{animation:none !important;transition:none !important}
  .al-pop,.al-rise,.al-fade,.al-logo-flip{opacity:1;transform:none}
  .al-check path{stroke-dashoffset:0}
}
`;

const BEAMS = [
  { x: "18%", w: "9rem", r: -14, t: 16 },
  { x: "72%", w: "14rem", r: 18, t: 20 },
  { x: "86%", w: "7rem", r: 10, t: 24 },
];
const MISTS = [
  { b: "-6%", h: "34%", t: 90 },
  { b: "8%", h: "22%", t: 140 },
];
const GYROS = [
  { cls: "al-gx", d: "min(88vmin, 700px)", t: 34, bc: "rgba(245,184,61,.26)" },
  { cls: "al-gy", d: "min(70vmin, 560px)", t: 26, bc: "rgba(91,199,155,.26)" },
  { cls: "al-gz", d: "min(54vmin, 430px)", t: 20, bc: "rgba(255,226,154,.24)" },
];
const SHARD_TONES = [["#2e9e72","#8fe3b8"],["#1f7a58","#5bc79b"],["#f5b83d","#ffe29a"],["#ec6f86","#ffb3c1"]];
const SHARDS = Array.from({ length: 12 }, (_, i) => {
  const z = ((i % 4) - 1.5) * 200;
  const [c1, c2] = SHARD_TONES[i % SHARD_TONES.length];
  const t = 26 - z / 40;
  return {
    x: `${(i * 41 + 9) % 96}vw`,
    z: `${z}px`,
    s: `${12 + (i % 3) * 6 + (z > 0 ? 6 : 0)}px`,
    o: z < 0 ? 0.5 : 0.85,
    t: `${t}s`,
    d: `${-((i * 5) % Math.round(t))}s`,
    sw: `${((i % 5) - 2) * 5}vw`,
    f: `${6 + (i % 4) * 2}s`,
    c1, c2,
  };
});

function usePointerFx(rootRef, tiltRef, cardRef) {
  useEffect(() => {
    const root = rootRef.current, tilt = tiltRef.current, card = cardRef.current;
    if (!root || !tilt || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || !window.matchMedia?.("(hover: hover)").matches) return undefined;
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      tilt.style.transform = `perspective(1000px) rotateX(${(cy * 7).toFixed(2)}deg) rotateY(${(cx * 7).toFixed(2)}deg)`;
      root.style.setProperty("--px", cx.toFixed(3));
      root.style.setProperty("--py", cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = -(e.clientY / window.innerHeight - 0.5) * 2;
      if (card) { const r = card.getBoundingClientRect(); card.style.setProperty("--mx", `${e.clientX - r.left}px`); card.style.setProperty("--my", `${e.clientY - r.top}px`); }
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => { window.removeEventListener("pointermove", onMove); document.removeEventListener("mouseleave", onLeave); if (raf) cancelAnimationFrame(raf); };
  }, [rootRef, tiltRef, cardRef]);
}

function useFireflyField(canvasRef) {
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ctx = el.getContext("2d");
    if (!ctx) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const COUNT = (navigator.hardwareConcurrency || 4) <= 4 ? 18 : 34;
    const REACH = 140;
    const rnd = (a,b)=>a+Math.random()*(b-a);
    const ptr = {x:-9999,y:-9999};
    let w=0,h=0,raf=0,last=0;
    const resize=()=>{ w=window.innerWidth; h=window.innerHeight; el.width=w*dpr; el.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); };
    resize();
    const flies = Array.from({length:COUNT},()=>({x:rnd(0,w),y:rnd(0,h),vx:0,vy:0,r:rnd(1.2,2.6),p:rnd(0,6.28),s:rnd(0.4,1)}));
    const loop=(now)=>{ const dt=Math.min((now-last)/1000,0.05); last=now; const damp=Math.pow(0.96,dt*60); ctx.clearRect(0,0,w,h);
      for(const f of flies){ f.p+=dt*f.s; f.vx+=Math.sin(f.p)*26*dt; f.vy-=34*f.s*dt; const dx=f.x-ptr.x, dy=f.y-ptr.y, d2=dx*dx+dy*dy; if(d2<REACH*REACH){ const d=Math.sqrt(d2)||1; const k=(1-d/REACH)*1100*dt; f.vx+=(dx/d)*k; f.vy+=(dy/d)*k; } f.vx*=damp; f.vy*=damp; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.y<-10){f.y=h+10; f.x=rnd(0,w);} if(f.x<-10) f.x=w+10; if(f.x>w+10) f.x=-10;
        const tw=0.35+0.65*(0.5+0.5*Math.sin(f.p*2.3)); ctx.fillStyle="#f5b83d"; ctx.globalAlpha=0.14*tw; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*5,0,6.2832); ctx.fill(); ctx.fillStyle="#ffe29a"; ctx.globalAlpha=0.9*tw; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.2832); ctx.fill(); }
      ctx.globalAlpha=1; raf=requestAnimationFrame(loop); };
    const start=()=>{ if(!raf){ last=performance.now(); raf=requestAnimationFrame(loop);} };
    const stop=()=>{ cancelAnimationFrame(raf); raf=0; };
    const onVis=()=> (document.hidden?stop():start());
    const onMove=(e)=>{ ptr.x=e.clientX; ptr.y=e.clientY; };
    const onLeave=()=>{ ptr.x=-9999; ptr.y=-9999; };
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, {passive:true});
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return ()=>{ stop(); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); document.removeEventListener("mouseleave", onLeave); document.removeEventListener("visibilitychange", onVis); };
  }, [canvasRef]);
}

const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);
const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

const BrandLogo = memo(function BrandLogo() {
  const [failed, setFailed] = useState(false);
  const [spin, setSpin] = useState(0);
  const [flipping, setFlipping] = useState(true);

  const reflip = () => {
    if (flipping) return;
    setFlipping(true);
    setSpin((n) => n + 1);
  };

  return (
    <div className="al-logo-stage" onPointerEnter={reflip}>
      <div className="al-logo-float" style={{ animation: "al-logoFloat 5s ease-in-out 1.2s infinite" }}>
        <span aria-hidden="true" className="al-logo-halo" />
        <span aria-hidden="true" className="al-logo-orbit" />
        <span aria-hidden="true" className="al-logo-orbit al-logo-orbit2" />
        <div
          key={spin}
          className="al-logo-flip"
          style={{ "--al-logo-mask": `url(${logo})` }}
          onAnimationEnd={(e) => e.target === e.currentTarget && setFlipping(false)}
        >
          {failed ? (
            <span aria-hidden="true" className="text-5xl text-amber-300">✦</span>
          ) : (
            <img
              src={logo}
              alt="Lemora Vanam logo"
              className="al-logo-img"
              draggable={false}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
});

export default function AdminLogin() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const tiltRef = useRef(null);
  const cardRef = useRef(null);
  const fliesRef = useRef(null);

  const [username, setUsername] = useState(ADMIN_CREDENTIALS.username);
  const [password, setPassword] = useState(ADMIN_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [caps, setCaps] = useState(false);

  usePointerFx(rootRef, tiltRef, cardRef);
  useFireflyField(fliesRef);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (status !== "idle") return;
    setStatus("loading");
    setError("");
    window.setTimeout(() => {
      if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        setStatus("granted");
        try { sessionStorage.setItem(AUTH_KEY, "1"); } catch { /* ignore */ }
        window.setTimeout(() => navigate(ADMIN_PATH, { replace: true }), 850);
      } else {
        setStatus("idle");
        setError("Invalid username or password.");
        setShake(true);
        window.setTimeout(() => setShake(false), 500);
      }
    }, 900);
  }, [navigate, password, status, username]);

  return (
    <div ref={rootRef} className={`al-root relative min-h-[100svh] overflow-hidden bg-[#051a16] ${status === "granted" ? "al-granted" : ""}`}>
      <style>{CSS}</style>

      {/* ---------- background ---------- */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#051a16]">
        <div className="absolute -inset-[6%]" style={{ background: "radial-gradient(120% 90% at 75% 15%, #0f3d31 0%, #07241e 48%, #051a16 100%)" }} />
        <div className="al-breathe absolute inset-0 bg-[#0c4a3a] opacity-60 mix-blend-soft-light" />
        <div className="al-aurora" />
        <div className="al-blob -left-[8%] top-[12%] h-[34rem] w-[34rem]" style={{ "--c": "rgba(15,107,82,.55)", animationDuration: "31s" }} />
        <div className="al-blob -bottom-[12%] right-[-6%] h-[30rem] w-[30rem]" style={{ "--c": "rgba(245,184,61,.24)", animationDuration: "37s", animationDirection: "alternate-reverse" }} />
        {BEAMS.map((b) => <div key={b.x} className="al-beam" style={{ "--x": b.x, "--w": b.w, "--r": `${b.r}deg`, "--t": `${b.t}s` }} />)}
        {MISTS.map((m, i) => <div key={i} className="al-mist" style={{ "--b": m.b, "--h": m.h, "--t": `${m.t}s` }} />)}

        {/* 3D: moving perspective floor */}
        <div className="al-par" style={{ "--k": 12 }}>
          <div className="al-floor-wrap"><div className="al-floor" /></div>
        </div>

        {/* 3D: gyroscope rings */}
        <div className="al-par" style={{ "--k": 28 }}>
          <div className="al-gyro">
            {GYROS.map((g, i) => (
              <div key={i} className={`al-gyro-ring ${g.cls}`} style={{ "--d": g.d, "--t": `${g.t}s`, "--bc": g.bc }} />
            ))}
          </div>
        </div>

        {/* 3D: rising crystal shards */}
        <div className="al-par" style={{ "--k": 50 }}>
          <div className="al-shard-stage">
            {SHARDS.map((p, i) => (
              <span key={i} className="al-shard" style={{ "--x": p.x, "--z": p.z, "--s": p.s, "--o": p.o, "--t": p.t, "--d": p.d, "--sw": p.sw, "--f": p.f, "--c1": p.c1, "--c2": p.c2 }}>
                <i />
              </span>
            ))}
          </div>
        </div>

        <canvas ref={fliesRef} className="absolute inset-0 h-full w-full" />
        <div className="al-scan" />
        <div className="al-grain" style={{ backgroundImage: NOISE }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 0%, rgba(5,26,22,.35) 45%, rgba(5,26,22,.82) 100%)" }} />
      </div>

      {/* ---------- login box ---------- */}
      <main className="relative z-10 flex min-h-[100svh] items-center justify-center px-4 py-10">
        <div ref={tiltRef} className="w-full max-w-[360px] will-change-transform">
          <div className={shake ? "al-shake" : status === "granted" ? "al-unlock" : ""}>
            
            <div ref={cardRef} className="al-card al-pop">
              <div className="al-card-in">
                <header className="text-center">
                  <BrandLogo />
                  
                  <p className="al-rise mt-4 text-[10px] uppercase tracking-[0.32em] text-[#f5b83d]/90" style={{ animationDelay: ".16s" }}>
                    Lemora Vanam
                  </p>
                  <h1 className="al-rise al-serif mt-1 text-[1.75rem] font-semibold leading-tight tracking-tight" style={{ animationDelay: ".22s" }}>
                    Admin <span className="al-gold">Login</span>
                  </h1>
                  <p className="al-fade mt-1.5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#8fe3b8]" style={{ animationDelay: ".3s" }}>
                    <span className="al-pulse h-1.5 w-1.5 rounded-full bg-[#5bc79b]" />
                    Secure access
                  </p>
                </header>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="al-rise al-field" style={{ animationDelay: ".3s" }}>
                    <span className="al-ico"><UserIcon /></span>
                    <input id="username" name="username" type="text" required autoComplete="username" placeholder=" " value={username} onChange={(e) => setUsername(e.target.value)} className="al-input" />
                    <label htmlFor="username">Username</label>
                  </div>

                  <div className="al-rise al-field" style={{ animationDelay: ".37s" }}>
                    <span className="al-ico"><LockIcon /></span>
                    <input
                      id="password" name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder=" "
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={(e) => setCaps(!!e.getModifierState?.("CapsLock"))}
                      onBlur={() => setCaps(false)}
                      className="al-input"
                    />
                    <label htmlFor="password">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className={`absolute right-2 top-1/2 z-[1] -translate-y-1/2 rounded-md px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#f4efe3]/55 transition hover:text-[#f5b83d] ${FOCUS}`}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {caps && (
                    <p className="al-fade -mt-1 flex items-center gap-2 text-[11px] text-[#ffe29a]" style={{ animationDelay: "0s" }}>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f5b83d]" /> Caps Lock is on
                    </p>
                  )}

                  {error && (
                    <p role="alert" className="al-fade rounded-lg border border-[#ec6f86]/40 bg-[#ec6f86]/10 px-3 py-2 text-xs text-[#ffd7de]" style={{ animationDelay: "0s" }}>
                      {error}
                    </p>
                  )}

                  <div className="al-rise pt-1" style={{ animationDelay: ".44s" }}>
                    <button
                      type="submit"
                      disabled={status !== "idle"}
                      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--bx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--by", `${e.clientY - r.top}px`); }}
                      className={`al-btn group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold tracking-[0.06em] transition duration-300 disabled:cursor-wait ${
                        status === "granted"
                          ? "bg-[#5bc79b] text-[#051a16] shadow-[0_8px_24px_rgba(91,199,155,.35)]"
                          : "bg-[#f5b83d] text-[#051a16] shadow-[0_8px_24px_rgba(245,184,61,.28)] hover:-translate-y-0.5 hover:bg-[#ffe29a] active:translate-y-0 active:scale-[.98]"
                      } ${FOCUS}`}
                    >
                      {status === "loading" && <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-[#051a16]/25 border-t-[#051a16]" style={{ animation: "al-turn .8s linear infinite" }} />}
                      {status === "idle" && <>Login <span className="transition-transform duration-300 group-hover:translate-x-1"><ArrowIcon /></span></>}
                      {status === "loading" && "Validating..."}
                      {status === "granted" && (
                        <>
                          <svg className="al-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                          Access Granted
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <p className="al-fade mt-4 text-center text-[10px] tracking-[0.08em] text-[#f4efe3]/30" style={{ animationDelay: ".55s" }}>
                  Lemora Vanam &middot; Admin Control Center
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}