import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { googleLogout } from "@react-oauth/google";
import { signOut } from "../data/auth";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import { emptyAddress, formatAddress, loadAddresses, saveAddresses } from "../data/delivery";
import { getMemberPdf, listMemberPdfs, removeMemberPdf, saveMemberPdf } from "../data/memberDocuments";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap');
html, body, #root { margin:0; padding:0; width:100%; max-width:none; min-height:100% }
html, body { overflow-x:hidden; scrollbar-width:none }
html::-webkit-scrollbar, body::-webkit-scrollbar { display:none }
body { display:block }
#root { text-align:left }

.lv { --ink:#f1f5f9; --line:rgba(255,255,255,.14); --soft:#a8b3bd; --red:#fda4af;
  isolation:isolate; width:100%; max-width:100%; min-height:100vh; min-height:100dvh; padding:calc(4rem + max(1rem, env(safe-area-inset-top, 0px)) + 1rem) 24px 40px; background:var(--bg); color:#fff; font:400 16px/1.55 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif }
.lv *, .lv *::before, .lv *::after { box-sizing:border-box }
.lv h1, .lv h2, .lv p, .lv ol { margin:0; padding:0 }
.lv h1, .lv h2 { line-height:1.15 }
.lv-wrap { max-width:960px; margin:0 auto }
.lv h1 { font-size:36px; font-weight:800; margin-bottom:20px; padding-bottom:4px; background:linear-gradient(90deg,#fff 30%,var(--mid)); -webkit-background-clip:text; background-clip:text; color:transparent }

.lv-nav { display:flex; flex-wrap:wrap; gap:0 28px }
.lv-nav button { position:relative; display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 2px; background:none; border:0; border-bottom:2px solid transparent; color:#fff; text-align:center; font:500 16px 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif; text-transform:capitalize; cursor:pointer }
.lv-nav button[aria-current="page"] { border-bottom-color:transparent; font-weight:800 }
.lv-tab-ink { position:absolute; left:0; right:0; bottom:0; height:2px; border-radius:2px; background:var(--mid) }
.lv-panel { padding:20px 4px; color:var(--ink) }
.lv-panel h2 { font-size:44px; font-weight:400; letter-spacing:-.02em; text-transform:capitalize }
.lv-msg { min-height:25px; margin:4px 0 12px !important; font-weight:700; color:var(--mid) }

.lv-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; max-width:100%; min-height:48px; padding:8px 20px; border-radius:99px; border:2px solid var(--ink); background:transparent; color:var(--ink); text-align:center; line-height:1.3; font:700 15px 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif; cursor:pointer; transition:transform .15s, box-shadow .2s }
.lv-btn:hover { text-decoration:underline; transform:translateY(-1px); box-shadow:0 6px 18px color-mix(in srgb, var(--mid) 30%, transparent) }
.lv-btn.lv-primary { background:var(--mid); border-color:var(--mid); color:var(--bg) }
.lv-btn.lv-sun { background:var(--sun); border-color:var(--sun); color:var(--bg) }
.lv-btn.lv-danger { border-color:transparent; color:var(--red) }
.lv :focus-visible { outline:3px solid var(--sun); outline-offset:2px }

.lv-referral { text-align:center; padding:12px 0 }
.lv-referral .lv-actions { justify-content:center }

.lv-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 16px; padding:14px 0; border-bottom:1px solid var(--line) }
.lv-row:hover { border-color:var(--mid) }
.lv-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px }
.lv-note { color:var(--soft); font-size:14px }
.lv-ok { color:var(--mid); font-weight:700 }
.lv-wait { color:var(--sun); font-weight:700 }
.lv-subhead { font-weight:800; margin-top:20px !important }
.lv-form { display:grid; gap:12px; grid-template-columns:1fr 1fr }
.lv-field { display:grid; gap:4px; font-weight:500 }
.lv-field input, .lv-field select { width:100%; min-height:48px; padding:0; border:0; border-bottom:2px solid var(--line); background:none; color:var(--ink); font:inherit }
.lv-field select option { color:#111 }
.lv-check { display:flex; align-items:center; gap:10px; min-height:48px }
.lv-check input { width:20px; height:20px; accent-color:var(--mid) }
.lv-wide { grid-column:1/-1 }
.lv-drop { display:flex; flex-direction:column; align-items:center; gap:8px; margin-bottom:12px; padding:32px 16px; text-align:center; border:2px dashed var(--mid); border-radius:20px; background:color-mix(in srgb, var(--mid) 12%, transparent); cursor:pointer; transition:background .2s, transform .2s, box-shadow .2s }
.lv-drop:hover, .lv-drop.lv-over { background:color-mix(in srgb, var(--mid) 24%, transparent); box-shadow:0 0 30px color-mix(in srgb, var(--mid) 18%, transparent) }
.lv-drop.lv-over { border-style:solid; border-color:var(--sun); transform:scale(1.02) }
.lv-drop svg { color:var(--mid) }
.lv-drop b { font-size:22px }
.lv-pick { display:inline-flex; align-items:center; justify-content:center; min-height:48px; padding:0 28px; border-radius:99px; background:var(--sun); color:var(--bg); text-align:center; font-weight:800 }
.lv-drop input { position:absolute; width:1px; height:1px; opacity:0 }
.lv-drop:focus-within { outline:3px solid var(--sun); outline-offset:2px }
.lv-file { flex:1; min-width:180px; overflow-wrap:anywhere }
.lv-timeline { list-style:none }
.lv-timeline li { border-left:4px solid var(--mid); padding-left:14px; margin-bottom:16px }
.lv-member-info { margin-top:16px !important; padding-top:12px; border-top:2px solid var(--mid) }
.lv-member-info p { overflow-wrap:anywhere }

.lv-stats { display:flex; flex-wrap:wrap; justify-content:space-around; gap:16px; margin-bottom:20px }
.lv-stat { display:flex; flex-direction:column; align-items:center; justify-content:center; width:112px; height:112px; padding:8px; text-align:center; border-radius:50%; background:radial-gradient(circle, color-mix(in srgb, var(--mid) 24%, transparent), transparent 70%) }
.lv-stat b { font-size:30px; line-height:1.1; color:var(--lite) }
.lv-stat span { font-size:13px; color:var(--soft) }

.bg-account { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; background-image:radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px); background-size:24px 24px }
.bg-account i { position:absolute; width:55vmax; height:55vmax; border-radius:50%; opacity:.35; background:radial-gradient(circle, var(--glow), transparent 65%); animation:bg-aurora 16s ease-in-out infinite alternate }
.bg-account i:nth-of-type(1) { top:-25vmax; left:-15vmax }
.bg-account i:nth-of-type(2) { bottom:-30vmax; right:-10vmax; background:radial-gradient(circle, var(--mid), transparent 65%); opacity:.22; animation-delay:-8s }
@keyframes bg-aurora { to { transform:translate(10vw,8vh) scale(1.2) } }

/* 3D motion */
.lv-panel { transform-origin:left center; animation:lv-swing .55s cubic-bezier(.2,.8,.2,1) backwards }
@keyframes lv-swing { from { opacity:0; transform:perspective(1200px) rotateY(-14deg) translateX(40px) } }
.lv-row, .lv-timeline li { animation:lv-rise .5s ease-out backwards; transition:transform .2s, border-color .2s }
.lv-row:nth-of-type(2), .lv-timeline li:nth-child(2) { animation-delay:.08s }
.lv-row:nth-of-type(3), .lv-timeline li:nth-child(3) { animation-delay:.16s }
.lv-row:nth-of-type(4), .lv-timeline li:nth-child(4) { animation-delay:.24s }
.lv-row:nth-of-type(n+5), .lv-timeline li:nth-child(n+5) { animation-delay:.32s }
@keyframes lv-rise { from { opacity:0; transform:perspective(700px) rotateX(-55deg) translateY(18px) } }
.lv-row:hover, .lv-timeline li:hover { transform:perspective(700px) translateZ(18px) }
.lv-stat { position:relative; animation:lv-float 4s ease-in-out infinite alternate }
.lv-stat:nth-child(even) { animation-delay:-2s }
.lv-stat::before { content:""; position:absolute; inset:-4px; border-radius:50%; border:2px solid transparent; border-top-color:var(--mid); border-bottom-color:var(--sun); animation:lv-orbit 6s linear infinite }
@keyframes lv-float { from { transform:translateY(-5px) } to { transform:translateY(5px) } }
@keyframes lv-orbit { from { transform:perspective(400px) rotateX(65deg) rotateZ(0) } to { transform:perspective(400px) rotateX(65deg) rotateZ(360deg) } }
.lv-nav button { transition:transform .2s }
.lv-nav button:hover { transform:translateY(-3px) }
.lv-btn:active { transform:scale(.94) }

/* water ripple glass */
.lv-panel { position:relative; overflow:hidden; margin-top:16px; padding:20px 24px; border:1px solid rgba(255,255,255,.27); border-radius:24px; background:rgba(255,255,255,.07); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); box-shadow:inset 0 1px 20px rgba(255,255,255,.13), 0 20px 50px rgba(0,0,0,.5); transition:border-color .3s ease, box-shadow .3s ease }
.lv-panel:hover { border-color:rgba(255,255,255,.36); box-shadow:inset 0 1px 20px rgba(255,255,255,.16), 0 24px 60px rgba(0,0,0,.55), 0 0 34px color-mix(in srgb, var(--mid) 16%, transparent) }
.lv-rip { position:absolute; width:20px; height:20px; margin:-10px; border-radius:50%; pointer-events:none; border:2px solid var(--lite); box-shadow:0 0 14px var(--mid), inset 0 0 14px var(--mid); animation:lv-rip 1.4s ease-out forwards }
@keyframes lv-rip { to { transform:scale(28); opacity:0 } }
@media (prefers-reduced-motion: reduce) { .lv-rip { display:none } }

@media (max-width:700px) {
  .lv-form { grid-template-columns:1fr }
  .lv-nav { gap:0 16px }
  .lv-nav button { font-size:15px }
}
@media (max-width:480px) { .lv { padding:calc(4rem + max(1rem, env(safe-area-inset-top, 0px)) + 1rem) 16px 32px } }
@media (min-width:640px) { .lv { padding-top:calc(4rem + max(1.5rem, env(safe-area-inset-top, 0px)) + 1rem) } }
@media (prefers-reduced-motion: reduce) { .bg-account i, .lv-panel, .lv-row, .lv-timeline li, .lv-stat, .lv-stat::before { animation:none } .lv-btn, .lv-row, .lv-nav button, .lv-panel, .lv-drop { transition:none } .lv-row:hover, .lv-timeline li:hover, .lv-nav button:hover { transform:none } }
`;

const MEMBER = {
  name: "Demo Member", email: "demo@lemoravanam.com", phone: "+91 98765 43210",
  memberId: "LV-2026-0421", plan: "Lemora Premium Membership", amount: 999,
  joined: "12 Feb 2026", renews: "12 Feb 2027", code: "LEMORA2026", status: "Active",
};
// Same dates as MEMBER.joined / MEMBER.renews (months are 0-based)
const TERM_START = new Date(2026, 1, 12);
const TERM_END = new Date(2027, 1, 12);

const ACTIVITY = [
  ["Membership activated", "Lemora Premium, 12 Feb 2026"],
  ["Referral credited", "FRIEND123"],
  ["Access code approved", "Purchase code, 18 Feb 2026"],
  ["Wellness profile completed", "Questionnaire, 20 Feb 2026"],
  ["Renewal reminder scheduled", "Next cycle, 12 Jan 2027"],
];
const ACTIVITY_STORAGE_KEY = "lemora:member-activity";
const TABS = ["overview", "referral", "delivery", "documents", "activity", "security"];
const FIELDS = [["name", "Full name"], ["phone", "Phone"], ["line1", "Door no, street"], ["line2", "Landmark (optional)"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"]];

function loadActivity() {
  const fallback = ACTIVITY.map(([title, meta], index) => ({ id: `seed-${index}`, title, meta }));
  try {
    const saved = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item === "object" && !Array.isArray(item))
      : fallback;
  } catch {
    return fallback;
  }
}

// Near-black base with glowing accents
const THEME = { "--bg": "#06110d", "--lite": "#bbf7d0", "--mid": "#34d399", "--sun": "#fbbf24", "--glow": "#0d9488" };

// Aurora glow and dot grid behind the page
const BACKGROUND = (
  <div className="bg-account" aria-hidden="true"><i /><i /></div>
);

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Dotted 3D globe behind the page: spins slowly and leans towards the pointer
function Globe3D() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const N = 700;
    const dots = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    const aim = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let spin = 0;
    let pulse = 0;
    let frame = 0;

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      cur.x += (aim.x - cur.x) * 0.05;
      cur.y += (aim.y - cur.y) * 0.05;
      const ry = spin + cur.x * 1.2;
      const rx = cur.y * 0.8;
      const R = Math.min(w, h) * 0.46 * (1 + pulse * 0.25);
      pulse *= 0.93;
      for (const [x, y, z] of dots) {
        const x1 = x * Math.cos(ry) + z * Math.sin(ry);
        const z1 = z * Math.cos(ry) - x * Math.sin(ry);
        const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = z1 * Math.cos(rx) + y * Math.sin(rx);
        const s = 3 / (3 - z2); // perspective
        ctx.globalAlpha = 0.1 + ((z2 + 1) / 2) * 0.5;
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(w * 0.78 + x1 * R * s, h * 0.55 + y1 * R * s, 1.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = ctx.fillStyle = "#fbbf24";
      [-0.45, 0.6].forEach((lean, i) => {
        ctx.save();
        ctx.translate(w * 0.78, h * 0.55);
        ctx.rotate(lean + cur.x * 0.5);
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.35, R * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        const t = spin * (i ? -4 : 3);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(Math.cos(t) * R * 1.35, Math.sin(t) * R * 0.38, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (!still()) { spin += 0.0025; frame = requestAnimationFrame(draw); }
    };
    const move = (e) => {
      if (still()) return;
      aim.x = e.clientX / window.innerWidth - 0.5;
      aim.y = e.clientY / window.innerHeight - 0.5;
    };
    const burst = () => { if (!still()) pulse = 1; };
    const redraw = () => { cancelAnimationFrame(frame); draw(); };
    draw();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", burst);
    window.addEventListener("resize", redraw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", burst);
      window.removeEventListener("resize", redraw);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -1, pointerEvents: "none" }} />;
}

const CARD_CSS = `
.mc { display:block; width:min(360px,100%); aspect-ratio:1.6; margin:0 auto 20px; padding:0; border:0; background:none; perspective:900px; cursor:pointer; color:#fff; font:inherit }
.mc-body { position:relative; display:block; width:100%; height:100%; transform-style:preserve-3d; transition:transform .25s ease-out }
.mc-face { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; padding:22px; border-radius:18px; border:1px solid rgba(255,255,255,.2); background:linear-gradient(135deg,#0f3d2e,#06110d 70%); box-shadow:0 24px 50px rgba(0,0,0,.5); backface-visibility:hidden; -webkit-backface-visibility:hidden; transform-style:preserve-3d }
.mc-back { transform:rotateY(180deg) }
.mc { animation:mc-float 5s ease-in-out infinite alternate }
.mc-face::after { content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; background:radial-gradient(circle at var(--gx,30%) var(--gy,20%), rgba(255,255,255,.28), rgba(52,211,153,.12) 30%, transparent 60%) }
@keyframes mc-float { to { transform:translateY(-10px) } }
.mc-face b { font-size:26px; letter-spacing:.08em; color:#fbbf24; transform:translateZ(40px) }
@media (prefers-reduced-motion: reduce) { .mc { animation:none } .mc-body { transition:none } }
`;

// Membership card: tilts with the pointer, flips on click
function MemberCard3D({ name, plan, code, memberId, renews }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const move = (e) => {
    if (still()) return;
    const b = e.currentTarget.getBoundingClientRect();
    const gx = ((e.clientX - b.left) / b.width) * 100;
    e.currentTarget.style.setProperty("--gx", `${flipped ? 100 - gx : gx}%`);
    e.currentTarget.style.setProperty("--gy", `${((e.clientY - b.top) / b.height) * 100}%`);
    setTilt({
      x: ((e.clientY - b.top) / b.height - 0.5) * -20,
      y: ((e.clientX - b.left) / b.width - 0.5) * 24,
    });
  };
  return (
    <button type="button" className="mc" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}
      onPointerMove={move} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <style>{CARD_CSS}</style>
      <span className="mc-body" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y + (flipped ? 180 : 0)}deg)` }}>
        <span className="mc-face" aria-hidden={flipped}>
          <span>{plan}</span><b>{code}</b><span>{name}</span>
        </span>
        <span className="mc-face mc-back" aria-hidden={!flipped}>
          <span>Member ID</span><b>{memberId}</b><span>Renews {renews}</span>
        </span>
      </span>
    </button>
  );
}

// Water ripple where the glass panel is touched
const ripple = (e) => {
  const panel = e.currentTarget;
  const box = panel.getBoundingClientRect();
  const ring = document.createElement("i");
  ring.className = "lv-rip";
  ring.setAttribute("aria-hidden", "true");
  ring.style.left = `${e.clientX - box.left}px`;
  ring.style.top = `${e.clientY - box.top}px`;
  ring.onanimationend = () => ring.remove();
  panel.appendChild(ring);
};

export default function UserAccount() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const t = (text) => translateText(text, lang);
  const [loggingOut, setLoggingOut] = useState(false);
  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      googleLogout();
      navigate("/user", { replace: true });
    } catch {
      setMsg("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  };
  const [tab, setTab] = useState("overview");
  const [addresses, setAddresses] = useState(loadAddresses);
  const [draft, setDraft] = useState(null);
  const [pdfs, setPdfs] = useState([]);
  const [activity, setActivity] = useState(loadActivity);
  const [msg, setMsg] = useState("");
  const [dragging, setDragging] = useState(false);
  const [now] = useState(Date.now);
  const reduce = useReducedMotion();

  useEffect(() => {
    listMemberPdfs().then(setPdfs).catch(() => setMsg("Could not load saved PDFs."));
  }, []);

  const open = (id) => { setTab(id); setMsg(""); setDraft(null); };
  const updateAddresses = (next, successMessage) => {
    setAddresses(next);
    setMsg(saveAddresses(next) ? successMessage : "Address updated for this session, but could not be saved in this browser.");
  };
  const recordActivity = (title, meta) => {
    const next = [{ id: `activity-${Date.now()}-${Math.random()}`, title, meta, at: Date.now() }, ...activity].slice(0, 50);
    try {
      window.localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      setMsg("Activity could not be saved in this browser.");
    }
    setActivity(next);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(MEMBER.code); setMsg("Code copied."); }
    catch { setMsg("Copy blocked. Code: " + MEMBER.code); }
  };

  const inviteBase = import.meta.env.VITE_REFER_INVITE || `${window.location.origin}/referral?code=`;
  const inviteLink = `${inviteBase}${encodeURIComponent(MEMBER.code)}`;
  const inviteText = `Join Lemora Vanam! Enter my referral code ${MEMBER.code}`;
  const copyInvite = async () => {
    try { await navigator.clipboard.writeText(`${inviteText}\n${inviteLink}`); setMsg("Invite copied."); }
    catch { setMsg("Copy blocked. Link: " + inviteLink); }
  };
  const shareInvite = async () => {
    if (!navigator.share) return copyInvite();
    try { await navigator.share({ title: "Lemora Vanam", text: inviteText, url: inviteLink }); }
    catch (err) { if (err.name !== "AbortError") copyInvite(); }
  };

  const saveAddress = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(draft.pincode)) return setMsg("PIN code must be 6 digits.");
    const id = draft.id ?? `addr-${Date.now()}`;
    const entry = { ...draft, id };
    let next = draft.id ? addresses.map((a) => (a.id === id ? entry : a)) : [...addresses, entry];
    if (entry.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === id }));
    else if (!next.some((a) => a.isDefault)) next = next.map((a, i) => ({ ...a, isDefault: i === 0 }));
    updateAddresses(next, draft.id ? "Address updated." : "Address saved.");
    setDraft(null);
    recordActivity(draft.id ? "Delivery address updated" : "Delivery address added", `${draft.label} address`);
  };
  const removeAddress = (id) => {
    if (!window.confirm("Delete this address?")) return;
    const next = addresses.filter((a) => a.id !== id);
    if (next.length && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true };
    updateAddresses(next, "Address deleted.");
    recordActivity("Delivery address deleted", "An address was removed");
  };

  const addPdf = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf") || file.size === 0) return setMsg("Choose a valid PDF file.");
    if (file.size > 10 * 1024 * 1024) return setMsg("The PDF must be 10 MB or smaller.");
    try {
      if ((await file.slice(0, 5).text()) !== "%PDF-") return setMsg("This file is not a valid PDF.");
      const saved = await saveMemberPdf(file);
      setPdfs((p) => [saved, ...p]);
      setMsg("PDF saved in this browser.");
      recordActivity("Document saved", saved.name);
    } catch { setMsg("Could not save this PDF."); }
  };
  const addBloodReport = (file) => {
    if (file) addPdf(new File([file], `Blood Report - ${file.name}`, { type: file.type }));
  };
  const download = async (doc) => {
    try {
      const record = await getMemberPdf(doc.id);
      const url = URL.createObjectURL(record.file);
      const link = document.createElement("a");
      link.href = url;
      link.download = record.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setMsg("Could not download this PDF."); }
  };
  const removePdf = async (doc) => {
    if (!window.confirm(`Remove ${doc.name}?`)) return;
    try {
      await removeMemberPdf(doc.id);
      setPdfs((p) => p.filter((d) => d.id !== doc.id));
      setMsg("PDF removed.");
      recordActivity("Document removed", doc.name);
    } catch { setMsg("Could not remove this PDF."); }
  };

  const home = addresses.find((a) => a.isDefault) ?? addresses[0];
  const progress = Math.min(1, Math.max(0, (now - TERM_START) / (TERM_END - TERM_START)));
  const daysLeft = Math.max(0, Math.ceil((TERM_END - now) / 86400000));

  return (
    <main className="lv" style={THEME}>
      {BACKGROUND}
      <Globe3D />
      <style>{CSS}</style>
      <div className="lv-wrap">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1>Vanakkam, {MEMBER.name.split(" ")[0]}</h1>
          <button type="button" className="lv-btn" onClick={logout} disabled={loggingOut} aria-busy={loggingOut}>
            {t(loggingOut ? "Logging out…" : "Log out")}
          </button>
        </div>
        <nav className="lv-nav" aria-label="Account sections">
          {TABS.map((t) => (
            <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => open(t)}>
              {t}
              {tab === t && (
                <motion.span
                  layoutId="lv-tab-ink"
                  className="lv-tab-ink"
                  transition={{ duration: reduce ? 0 : 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                />
              )}
            </button>
          ))}
        </nav>

        <section className="lv-panel" key={tab} onPointerDown={ripple}>
          <h2>{tab}</h2>
          <p role="status" className="lv-msg">{msg}</p>

          {tab === "overview" && (
            <div>
              <div className="lv-stats">
                {[[daysLeft, "Days left"], [`${Math.round(progress * 100)}%`, "Year completed"], [8, "Referrals"], [pdfs.length, "Saved PDFs"]].map(([value, label]) => (
                  <div key={label} className="lv-stat"><b>{value}</b><span>{label}</span></div>
                ))}
              </div>
              {[["Profile details", "Complete"], ["Wellness questionnaire", "Complete"], ["Purchase code approval", "Approved"], ["Referral approvals", "2 pending"]].map(([k, v]) => (
                <div key={k} className="lv-row"><span>{k}</span><span className={v.includes("pending") ? "lv-wait" : "lv-ok"}>{v}</span></div>
              ))}
              <p className="lv-subhead">Delivery address</p>
              <p style={{ marginTop: 8 }}>{home ? formatAddress(home) : "Not added yet"}</p>
              <button type="button" className="lv-btn" style={{ marginTop: 12 }} onClick={() => open("delivery")}>Manage addresses</button>
              <div className="lv-member-info">
                <p><b>{MEMBER.name}</b>, {MEMBER.email}, {MEMBER.phone}</p>
                <p>{MEMBER.plan}, ₹{MEMBER.amount} one-time. Status: {MEMBER.status}</p>
                <p>Member ID {MEMBER.memberId}, joined {MEMBER.joined}. 8 referrals, 2 pending approval.</p>
              </div>
            </div>
          )}

          {tab === "referral" && (
            <div className="lv-referral">
              <p className="lv-note" style={{ marginBottom: 16 }}>Tap the card to flip it.</p>
              <MemberCard3D name={MEMBER.name} plan={MEMBER.plan} code={MEMBER.code} memberId={MEMBER.memberId} renews={MEMBER.renews} />
              <div className="lv-actions">
                <button type="button" className="lv-btn" onClick={copy}>Copy code</button>
                <button type="button" className="lv-btn" onClick={copyInvite}>Copy invite</button>
                <button type="button" className="lv-btn lv-sun" onClick={shareInvite}>Share with a friend</button>
              </div>
              <p className="lv-note" style={{ marginTop: 20 }}>8 referrals, 2 pending approval.</p>
            </div>
          )}

          {tab === "delivery" && (draft ? (
            <form onSubmit={saveAddress} className="lv-form">
              {FIELDS.map(([key, label]) => (
                <label key={key} className="lv-field">{label}
                  <input required={key !== "line2"}
                    type={key === "phone" ? "tel" : "text"}
                    inputMode={key === "pincode" ? "numeric" : undefined}
                    maxLength={key === "pincode" ? 6 : undefined}
                    value={draft[key] ?? ""} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
                </label>
              ))}
              <label className="lv-field">Address type
                <select value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })}>
                  <option>Home</option><option>Work</option><option>Other</option>
                </select>
              </label>
              <label className="lv-check lv-wide">
                <input type="checkbox" checked={!!draft.isDefault} onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })} /> Make default
              </label>
              <div className="lv-actions lv-wide">
                <button type="submit" className="lv-btn lv-primary">Save address</button>
                <button type="button" className="lv-btn" onClick={() => setDraft(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <div>
              {!addresses.length && <p>No delivery address yet. Add one to receive your orders.</p>}
              {addresses.map((a) => (
                <div key={a.id} className="lv-row">
                  <div className="lv-file">
                    <p><b>{a.label}</b> {a.isDefault && <span className="lv-ok">(default)</span>}</p>
                    <p className="lv-note">{formatAddress(a)}</p>
                  </div>
                  <div className="lv-actions">
                    <button type="button" className="lv-btn" onClick={() => setDraft({ ...a })}>Edit</button>
                    {!a.isDefault && <button type="button" className="lv-btn" onClick={() => {
                      updateAddresses(addresses.map((x) => ({ ...x, isDefault: x.id === a.id })), "Default address updated.");
                      recordActivity("Default delivery address changed", `${a.label} address`);
                    }}>Set default</button>}
                    <button type="button" className="lv-btn lv-danger" onClick={() => removeAddress(a.id)}>Delete</button>
                  </div>
                </div>
              ))}
              <button type="button" className="lv-btn lv-primary" style={{ marginTop: 20 }}
                onClick={() => setDraft({ ...emptyAddress(MEMBER.name, MEMBER.phone), isDefault: !addresses.length })}>Add address</button>
            </div>
          ))}

          {tab === "documents" && (
            <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
              onDrop={(e) => { e.preventDefault(); setDragging(false); addBloodReport(e.dataTransfer.files[0]); }}>
              <label className={dragging ? "lv-drop lv-over" : "lv-drop"}>
                <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                </svg>
                <b>{dragging ? "Drop the PDF here" : "Upload your blood report"}</b>
                <span className="lv-note">Drag and drop it here, or</span>
                <span className="lv-pick">Choose PDF file</span>
                <span className="lv-note">PDF only, max 10 MB</span>
                <input type="file" accept=".pdf,application/pdf" onChange={(e) => {
                  const file = e.target.files[0];
                  e.target.value = "";
                  addBloodReport(file);
                }} />
              </label>
              <p className="lv-note" style={{ marginBottom: 20 }}>PDFs are saved only in this browser and are not sent to a server.</p>
              {pdfs.map((d) => (
                <div key={d.id} className="lv-row">
                  <span className="lv-file">{d.name}</span>
                  <div className="lv-actions">
                    <button type="button" className="lv-btn" onClick={() => download(d)}>Download</button>
                    <button type="button" className="lv-btn lv-danger" onClick={() => removePdf(d)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "activity" && (
            <ol className="lv-timeline">
              {activity.map((entry) => (
                <li key={entry.id}><p><b>{entry.title}</b></p><p className="lv-note">{entry.meta}{entry.at ? ` · ${new Date(entry.at).toLocaleString()}` : ""}</p></li>
              ))}
            </ol>
          )}

          {tab === "security" && (
            <p role="status">Password changes are unavailable in demo mode. Connect the account to a backend to securely update your password; no password has been changed.</p>
          )}
        </section>
      </div>
    </main>
  );
}
