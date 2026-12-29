import React, { useEffect, useState } from "react";
import { emptyAddress, formatAddress, loadAddresses, saveAddresses } from "../data/delivery";
import { getMemberPdf, listMemberPdfs, removeMemberPdf, saveMemberPdf } from "../data/memberDocuments";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap');
.lv { --ink:#10231a; --leaf:var(--bg); --white:#fff; --red:#a8243a; --line:#d8cfc7; --soft:#5d5148;
  isolation:isolate; display:grid; grid-template-columns:minmax(300px,390px) minmax(0,1fr); min-height:100vh; height:100vh; height:100dvh; overflow:hidden; background:var(--bg); color:#fff; font:400 16px/1.55 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif }
.lv *, .lv *::before, .lv *::after { box-sizing:border-box }
.lv h1, .lv h2, .lv p, .lv ol { margin:0; padding:0 }
.lv h1, .lv h2 { line-height:1.15; font-weight:800 }
.lv h1 { font-size:36px }
.lv-side { display:flex; flex-direction:column; min-height:0; overflow-y:auto; padding:76px 24px 16px }
.lv-top { display:flex; justify-content:space-between; align-items:center; gap:12px; padding-bottom:12px }
.lv-vine { display:block; flex:1 1 0; min-height:260px; width:100%; height:auto; margin:8px 0; fill:#fff }
.lv-stem { stroke-dasharray:1 1; animation:lv-grow 2s ease-in-out both }
.lv-pop { animation:lv-pop .4s ease-out both }
@keyframes lv-grow { from { stroke-dashoffset:1 } to { stroke-dashoffset:0 } }
@keyframes lv-pop { from { opacity:0 } to { opacity:1 } }

.lv-code { font-size:24px; font-weight:800; letter-spacing:.08em; color:var(--sun); margin:0 0 8px !important }
.lv-soil { display:flex; flex-direction:column; min-width:0; min-height:0; padding:88px 24px 24px; color:var(--white) }
.lv-panel { flex:1; min-height:0; overflow-y:auto; margin-top:12px; border-radius:20px; padding:20px 28px; background:var(--white); color:var(--ink) }
.lv-nav { flex:none; display:flex; justify-content:space-between; gap:8px; overflow-x:auto }
.lv-nav button { flex:none; min-height:56px; padding:0 6px; background:none; border:0; border-bottom:4px solid transparent; color:var(--white); font:500 20px 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif; text-transform:capitalize; cursor:pointer }
.lv-nav button[aria-current="page"] { border-bottom-color:var(--sun); font-weight:800 }
.lv-panel h2 { font-size:28px; text-transform:capitalize }
.lv-msg { min-height:25px; margin:4px 0 12px !important; font-weight:700; color:var(--leaf) }

.lv-btn { min-height:48px; padding:0 20px; border-radius:99px; border:2px solid var(--ink); background:transparent; color:var(--ink); font:700 15px 'Figtree','Noto Sans Tamil','Nirmala UI','Latha',system-ui,sans-serif; cursor:pointer }
.lv-btn:hover { text-decoration:underline }
.lv-top .lv-btn { color:var(--white); border-color:var(--white) }
.lv-btn.lv-primary { background:var(--leaf); border-color:var(--leaf); color:var(--white) }
.lv-btn.lv-danger { border-color:transparent; color:var(--red) }
.lv-btn.lv-ghost { color:#fff; border-color:#fff }
.lv-btn.lv-sun { background:var(--sun); border-color:var(--sun); color:var(--ink) }
.lv :focus-visible { outline:3px solid var(--sun); outline-offset:2px }

.lv-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 16px; padding:8px 0; border-top:1px solid var(--line) }
.lv-actions { display:flex; flex-wrap:wrap; gap:8px }
.lv-note { color:var(--soft); font-size:14px }
.lv-ok { color:var(--leaf); font-weight:700 }
.lv-wait { color:#8a5a00; font-weight:700 }
.lv-subhead { font-weight:800; margin-top:20px !important }
.lv-form { display:grid; gap:12px; grid-template-columns:1fr 1fr }
.lv-form.lv-narrow { grid-template-columns:1fr; max-width:380px }
.lv-field { display:grid; gap:4px; font-weight:500 }
.lv-field input, .lv-field select { width:100%; min-height:48px; border:2px solid var(--line); border-radius:10px; padding:0 12px; background:var(--white); color:var(--ink); font:inherit }
.lv-check { display:flex; align-items:center; gap:10px; min-height:48px }
.lv-check input { width:20px; height:20px; accent-color:var(--leaf) }
.lv-wide { grid-column:1/-1 }
.lv-drops { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px }
.lv-drop { display:block; border:2px dashed var(--line); border-radius:14px; padding:16px; cursor:pointer }
.lv-drop b { display:block }
.lv-drop input { width:100%; margin-top:10px }
.lv-file { flex:1; min-width:180px; overflow-wrap:anywhere }
.lv-timeline { list-style:none }
.lv-timeline li { border-left:4px solid var(--leaf); padding-left:14px; margin-bottom:16px }
.lv-member-info { margin-top:16px !important; padding-top:12px; border-top:2px solid var(--leaf) }
.lv-member-info p { overflow-wrap:anywhere }
@media (max-width:700px) {
  .lv-form, .lv-drops { grid-template-columns:1fr }
  .lv-nav { gap:18px }
}
@media (max-width:860px) {
  .lv { display:block; height:auto; overflow:visible }
  .lv-side { overflow:visible }
  .lv-vine { height:420px; min-height:0; flex:none }
  .lv-soil { padding:12px 16px 40px }
  .lv-panel { overflow:visible; padding:18px }
}
/* ---- glass + aurora look ---- */
.lv { --ink:#f1f5f9; --line:rgba(255,255,255,.14); --soft:#a8b3bd; --red:#fda4af; --leaf:var(--mid) }
.lv h1 { background:linear-gradient(90deg,#fff 30%,var(--mid)); -webkit-background-clip:text; background-clip:text; color:transparent; padding-bottom:4px }
.lv-panel { background:radial-gradient(420px circle at var(--mx,50%) var(--my,0px), color-mix(in srgb, var(--mid) 14%, transparent), transparent 70%), rgba(255,255,255,.05); border:1px solid var(--line); -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); box-shadow:0 24px 60px rgba(0,0,0,.45) }
.lv-nav { align-self:flex-start; max-width:100%; justify-content:flex-start; gap:4px; padding:5px; border:1px solid var(--line); border-radius:99px; background:rgba(255,255,255,.05) }
.lv-nav button { min-height:44px; padding:0 16px; border:0; border-radius:99px; font-size:16px }
.lv-nav button[aria-current="page"] { background:var(--mid); color:var(--bg) }
.lv-row { margin-bottom:8px; padding:12px 16px; border:1px solid var(--line); border-radius:14px; background:rgba(255,255,255,.04); transition:border-color .2s, transform .2s }
.lv-row:hover { border-color:var(--mid); transform:translateY(-2px) }
.lv-btn.lv-primary, .lv-btn.lv-sun { color:var(--bg) }
.lv-wait { color:var(--sun) }
.lv-field input, .lv-field select { background:rgba(255,255,255,.06) }
.lv-field select option { color:#111 }
.lv-drop { background:rgba(255,255,255,.03) }
.lv-drop:hover { border-color:var(--mid) }
.lv-code { display:inline-block; align-self:flex-start; padding:6px 16px; border:1px dashed var(--sun); border-radius:12px }
.bg-account { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; background-image:radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px); background-size:24px 24px }
.bg-account i { position:absolute; width:55vmax; height:55vmax; border-radius:50%; opacity:.35; background:radial-gradient(circle, var(--glow), transparent 65%); animation:bg-aurora 16s ease-in-out infinite alternate }
.bg-account i:nth-of-type(1) { top:-25vmax; left:-15vmax }
.bg-account i:nth-of-type(2) { bottom:-30vmax; right:-10vmax; background:radial-gradient(circle, var(--mid), transparent 65%); opacity:.22; animation-delay:-8s }
@keyframes bg-aurora { to { transform:translate(10vw,8vh) scale(1.2) } }
/* ---- stat cards, membership card, entrance motion ---- */
.lv-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; margin-bottom:14px }
.lv-stat { padding:14px 16px; border:1px solid var(--line); border-radius:16px; background:linear-gradient(150deg, color-mix(in srgb, var(--mid) 16%, transparent), transparent 70%) }
.lv-stat b { display:block; font-size:30px; line-height:1.1; color:var(--lite) }
.lv-stat span { font-size:13px; color:var(--soft) }
@property --beam { syntax:'<angle>'; inherits:false; initial-value:0deg }
.lv-card { flex:none; padding:16px; margin-bottom:4px; border:1px solid transparent; border-radius:18px; background:linear-gradient(var(--bg),var(--bg)) padding-box, conic-gradient(from var(--beam), var(--line) 70%, var(--mid), var(--sun), var(--line)) border-box; animation:lv-beam 5s linear infinite }
.lv-card small { display:block; margin-bottom:6px; color:var(--soft) }
.lv-panel > :not(h2):not(.lv-msg) { animation:lv-in .4s ease-out both }
.lv-btn { transition:transform .15s, box-shadow .2s }
.lv-btn:hover { transform:translateY(-1px); box-shadow:0 6px 18px color-mix(in srgb, var(--mid) 30%, transparent) }
@keyframes lv-beam { to { --beam:360deg } }
@keyframes lv-in { from { opacity:0; transform:translateY(10px) } }
@media (max-width:1100px) { .lv-stats { grid-template-columns:1fr 1fr } }
@media (prefers-reduced-motion: reduce) { .lv-card, .lv-panel > * { animation:none !important } .lv-btn { transition:none } }
@media (prefers-reduced-motion: reduce) { .lv-stem, .lv-pop, .bg-account i { animation:none } .lv-row { transition:none } .lv-row:hover { transform:none } }
/* ---- open layout: no boxes ---- */
.lv-panel { background:none; border:0; border-radius:0; box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; padding:20px 4px }
.lv-panel h2 { font-size:44px; font-weight:400; letter-spacing:-.02em }
.lv-nav { gap:28px; padding:0; border:0; border-radius:0; background:none }
.lv-nav button { padding:0; border-radius:0; border-bottom:2px solid transparent }
.lv-nav button[aria-current="page"] { background:none; color:#fff; border-bottom-color:var(--mid) }
.lv-row { margin:0; padding:14px 0; border:0; border-bottom:1px solid var(--line); border-radius:0; background:none }
.lv-row:hover { transform:none; border-color:var(--mid) }
.lv-stats { display:flex; flex-wrap:wrap; justify-content:space-around; gap:16px; margin-bottom:20px }
.lv-stat { display:flex; flex-direction:column; align-items:center; justify-content:center; width:112px; height:112px; padding:8px; text-align:center; border:0; border-radius:50%; background:radial-gradient(circle, color-mix(in srgb, var(--mid) 24%, transparent), transparent 70%) }
.lv-card { padding:0; border:0; border-radius:0; background:none; animation:none; text-align:center }
.lv-card .lv-code { align-self:center; padding:0 0 4px; border:0; border-bottom:2px dashed var(--sun); border-radius:0 }
.lv-card .lv-actions { justify-content:center }
.lv-field input, .lv-field select { padding:0; border:0; border-bottom:2px solid var(--line); border-radius:0; background:none }
.lv-drop { border:0; border-left:3px solid var(--mid); border-radius:0; background:none }
/* ---- small-screen fit ---- */
@media (max-width:700px) {
  .lv-nav { flex-wrap:wrap; justify-content:flex-start; gap:0 16px; max-width:100%; overflow:visible }
  .lv-nav button { padding:0 2px; font-size:15px; white-space:nowrap }
}
@media (max-width:480px) {
  .lv-side { padding:76px 16px 16px }
  .lv-top { flex-wrap:wrap; gap:8px }
  .lv-top .lv-btn { min-height:40px; padding:0 12px; font-size:13px }
  .lv-vine { height:260px }
}
/* ---- full width and height ---- */
html, body, #root { margin:0; padding:0; width:100%; max-width:none; min-height:100% }
body { display:block }
#root { text-align:left }
.lv { width:100% }
@media (min-width:861px) { .lv-vine { min-height:200px } }
/* ---- force full screen width ---- */
html, body { overflow-x:hidden }
.lv { width:100vw; max-width:100vw; margin-left:calc(50% - 50vw); flex:none }
/* ---- hide scrollbars, scrolling still works ---- */
html, body, .lv-side, .lv-panel { scrollbar-width:none }
html::-webkit-scrollbar, body::-webkit-scrollbar, .lv-side::-webkit-scrollbar, .lv-panel::-webkit-scrollbar { display:none }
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
const TABS = ["overview", "delivery", "documents", "activity", "security"];
const FIELDS = [["name", "Full name"], ["phone", "Phone"], ["line1", "Door no, street"], ["line2", "Landmark (optional)"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"]];

function loadActivity() {
  const fallback = ACTIVITY.map(([title, meta], index) => ({ id: `seed-${index}`, title, meta }));
  try {
    const saved = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

// Near-black base with glowing accents
const THEME = { "--bg": "#06110d", "--lite": "#bbf7d0", "--mid": "#34d399", "--sun": "#fbbf24", "--glow": "#0d9488" };

// The membership year as a vine: one leaf per completed month, the sun dot is today
function Vine({ progress, daysLeft }) {
  const at = (p) => [70 + Math.sin(p * 9) * 18, 20 + p * 520];
  const path = (to) => Array.from({ length: 81 }, (_, i) => at((i / 80) * to).join(" ")).join(" L ");
  const months = Math.floor(progress * 12 + 0.001);
  const [tx, ty] = at(progress);
  const [rx, ry] = at(1);
  const [mx, my] = at(334 / 365);
  const note = daysLeft ? `${daysLeft} days left` : "Renewal due";
  return (
    <svg className="lv-vine" viewBox="0 0 320 580"
      role="img" aria-label={`Joined February 2026. Today: ${note}. Renews ${MEMBER.renews}.`}>
      <path d={`M ${path(1)}`} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      <path className="lv-stem" d={`M ${path(progress)}`} pathLength="1" fill="none" style={{ stroke: "var(--mid)" }} strokeWidth="9" strokeLinecap="round" />
      {Array.from({ length: months }, (_, i) => {
        const [x, y] = at((i + 0.7) / 12);
        const side = i % 2 ? -1 : 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${side * 80}) scale(.8)`}>
            <g className="lv-pop" style={{ animationDelay: `${i * 160}ms` }}>
              <path d="M0 0C-4 -26 8 -48 34 -56C38 -30 26 -8 0 0Z" style={{ fill: i % 3 ? "var(--mid)" : "var(--lite)" }} />
              <path d="M0 0L27 -45" style={{ stroke: "var(--bg)" }} strokeWidth="1.5" />
            </g>
          </g>
        );
      })}
      <circle cx={tx} cy={ty} r="14" style={{ fill: "var(--sun)" }} />
      <circle cx={mx} cy={my} r="5" style={{ fill: "var(--bg)" }} stroke="#fff" strokeWidth="2" />
      <circle cx={rx} cy={ry} r="9" fill="#fff" stroke="#fff" strokeWidth="2" />
      <text x="140" y="32" fontSize="18" fontWeight="800">February</text>
      <text x="140" y="54" fontSize="13">Joined, code approved,</text>
      <text x="140" y="72" fontSize="13">questionnaire done</text>
      <text x="140" y={Math.min(470, Math.max(110, ty))} fontSize="18" fontWeight="800">Today</text>
      <text x="140" y={Math.min(492, Math.max(132, ty + 22))} fontSize="14">{note}</text>
      <text x="140" y="540" fontSize="16" fontWeight="800">Renews {MEMBER.renews}</text>
      <text x="140" y="560" fontSize="13">Reminder on 12 Jan</text>
    </svg>
  );
}

// Aurora glow and dot grid behind the page
const BACKGROUND = (
  <div className="bg-account" aria-hidden="true"><i /><i /></div>
);

// Soft spotlight that follows the pointer across the panel
const spotlight = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
};

export default function UserAccount() {
  const [tab, setTab] = useState("overview");
  const [addresses, setAddresses] = useState(loadAddresses);
  const [draft, setDraft] = useState(null);
  const [pdfs, setPdfs] = useState([]);
  const [activity, setActivity] = useState(loadActivity);
  const [msg, setMsg] = useState("");
  const [now] = useState(Date.now);
  const [invite, setInvite] = useState(false);
  const [refCode, setRefCode] = useState(
    () => new URLSearchParams(window.location.search).get("code") ?? ""
  );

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
  // const applyCode = (e) => {
  //   e.preventDefault();
  //   const value = refCode.trim().toUpperCase();
  //   if (!/^[A-Z0-9]{6,20}$/.test(value)) return setMsg("Enter a valid referral code.");
  //   if (value === MEMBER.code) return setMsg("You cannot use your own code.");
  //   setMsg(`Referral code ${value} entered.`);
  //   recordActivity("Referral code entered", value);
  //   setRefCode("");
  // };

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
      <style>{CSS}</style>
      <div className="lv-side">
        <h1>Vanakkam, {MEMBER.name.split(" ")[0]}</h1>
        <Vine progress={progress} daysLeft={daysLeft} />
        <div className="lv-card">
          <small>{MEMBER.plan}</small>
          <p className="lv-code">{MEMBER.code}</p>
          <div className="lv-actions">
            <button type="button" className="lv-btn lv-ghost" onClick={copy}>Copy code</button>
            <button type="button" className="lv-btn lv-sun" aria-expanded={invite} onClick={() => setInvite(!invite)}>Invite a friend</button>
          </div>
          {invite && (
            <div className="lv-actions" style={{ marginTop: 10 }}>
              <button type="button" className="lv-btn lv-ghost" onClick={copyInvite}>Copy invite</button>
              <button type="button" className="lv-btn lv-ghost" onClick={shareInvite}>Share</button>
            </div>
          )}
        </div>
      </div>

      <div className="lv-soil">
        <nav className="lv-nav" aria-label="Account sections">
          {TABS.map((t) => (
            <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => open(t)}>{t}</button>
          ))}
        </nav>

        <section className="lv-panel" onPointerMove={spotlight}>
          <h2>{tab}</h2>
          <p role="status" className="lv-msg">{msg}</p>

          {tab === "overview" && (
            <div>
              {/* <form onSubmit={applyCode} className="lv-form lv-narrow" style={{ marginBottom: 20 }}>
                <label className="lv-field">Referral code
                  <input value={refCode} onChange={(e) => setRefCode(e.target.value)} placeholder="Enter referral code" />
                </label>
                <button type="submit" className="lv-btn lv-primary">Apply code</button>
              </form> */}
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
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addBloodReport(e.dataTransfer.files[0]); }}>
              <div className="lv-drops" style={{ gridTemplateColumns: "1fr" }}>
                <label className="lv-drop lv-blood">
                  <b>Blood report</b>
                  <span className="lv-note">Drag and drop your blood report PDF, or choose one (max 10 MB)</span>
                  <input type="file" accept=".pdf,application/pdf" onChange={(e) => {
                    const file = e.target.files[0];
                    e.target.value = "";
                    addBloodReport(file);
                  }} />
                </label>
              </div>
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

          {tab === "overview" && (
            <div className="lv-member-info">
              <p><b>{MEMBER.name}</b>, {MEMBER.email}, {MEMBER.phone}</p>
              <p>{MEMBER.plan}, ₹{MEMBER.amount} per year. Status: {MEMBER.status}</p>
              <p>Member ID {MEMBER.memberId}, joined {MEMBER.joined}. 8 referrals, 2 pending approval.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}