import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { emptyAddress, formatAddress, loadAddresses, saveAddresses } from "../data/delivery";
import { getMemberPdf, listMemberPdfs, removeMemberPdf, saveMemberPdf } from "../data/memberDocuments";
import logo from "../assets/logo.png";

const MEMBER = {
  name: "Demo Member", email: "demo@lemoravanam.com", phone: "+91 98765 43210",
  memberId: "LV-2026-0421", plan: "Lemora Premium Membership", amount: 999,
  joined: "12 Feb 2026", renews: "12 Feb 2027", code: "LEMORA2026", status: "Active",
};
const ACTIVITY = [
  ["Membership activated", "Lemora Premium, 12 Feb 2026"],
  ["Referral credited", "FRIEND123"],
  ["Access code approved", "Purchase code, 18 Feb 2026"],
  ["Wellness profile completed", "Questionnaire, 20 Feb 2026"],
  ["Renewal reminder scheduled", "Next cycle, 12 Jan 2027"],
];
const TABS = ["overview", "delivery", "documents", "activity", "security"];
const FIELDS = [["name", "Full name"], ["phone", "Phone"], ["line1", "Door no, street"], ["line2", "Landmark (optional)"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"]];

const CSS = `
@keyframes lv-aurora { from { background-position: 50% 50%, 50% 50% } to { background-position: 350% 50%, 350% 50% } }
@keyframes lv-spin { to { transform: rotate(360deg) } }
.lv-aurora { position: absolute; inset: -10%; opacity: .38; filter: blur(14px); background-size: 300% 200%;
  background-image: repeating-linear-gradient(100deg,#040d0b 0 7%,transparent 10% 12%,#040d0b 16%), repeating-linear-gradient(100deg,#10b981 10%,#fcd34d 15%,#0f766e 20%,#a3e635 25%,#10b981 30%);
  -webkit-mask-image: radial-gradient(ellipse at 80% 0%,#000 15%,transparent 75%); mask-image: radial-gradient(ellipse at 80% 0%,#000 15%,transparent 75%);
  animation: lv-aurora 60s linear infinite }
@keyframes lv-flip { 0%,70% { transform: rotateY(0) } 100% { transform: rotateY(360deg) } }
.lv-flip { animation: lv-flip 4s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .lv-flip { animation: none } }
.lv-ring { position: absolute; inset: -3px; border-radius: 50%; animation: lv-spin 6s linear infinite;
  background: conic-gradient(#fcd34d,transparent 30%,#34d399 55%,transparent 80%,#fcd34d) }
.lv-card { border: 1px solid rgba(253,230,138,.18); border-radius: 20px; background: rgba(4,20,16,.65); backdrop-filter: blur(12px); padding: 20px }
.lv-btn { border: 1px solid rgba(253,230,138,.35); border-radius: 99px; padding: 8px 18px; font-size: 14px; cursor: pointer }
.lv-btn:hover { background: rgba(252,211,77,.14) }
.lv-on, .lv-on:hover { background: #fcd34d; color: #18241c; font-weight: 600 }
.lv-input { width: 100%; border: 1px solid rgba(253,230,138,.25); border-radius: 12px; background: rgba(0,0,0,.35); padding: 10px 14px }
@property --lv-a { syntax: "<angle>"; inherits: false; initial-value: 0deg }
@keyframes lv-beam { to { --lv-a: 360deg } }
@keyframes lv-shine { to { background-position: -200% 0 } }
.lv-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(253,230,138,.09) 1px,transparent 1px), linear-gradient(90deg,rgba(253,230,138,.09) 1px,transparent 1px); background-size: 44px 44px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 20%,#000,transparent 75%); mask-image: radial-gradient(ellipse at 50% 20%,#000,transparent 75%) }
.lv-card { position: relative; transition: transform .25s }
.lv-card:hover { transform: translateY(-3px) }
.lv-card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .3s;
  background: radial-gradient(260px circle at var(--x) var(--y),rgba(252,211,77,.16),transparent 70%) }
.lv-card:hover::before { opacity: 1 }
.lv-card::after { content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1.5px; pointer-events: none;
  background: conic-gradient(from var(--lv-a),transparent 75%,#34d399,#fcd34d,transparent);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  animation: lv-beam 6s linear infinite }
.lv-btn.lv-on { background: linear-gradient(110deg,#fcd34d 40%,#fffbe6 50%,#fcd34d 60%); background-size: 200% 100%; animation: lv-shine 3s linear infinite }
.lv-title { background: linear-gradient(110deg,#f5e7c8 35%,#fcd34d 50%,#6ee7b7 65%); -webkit-background-clip: text; background-clip: text; color: transparent }
@media (prefers-reduced-motion: reduce) { .lv-aurora, .lv-ring, .lv-card::after, .lv-btn.lv-on { animation: none } .lv-card:hover { transform: none } }
`;

export default function UserAccount() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [addresses, setAddresses] = useState(loadAddresses);
  const [draft, setDraft] = useState(null);
  const [pdfs, setPdfs] = useState([]);
  const [msg, setMsg] = useState("");
  const [pass, setPass] = useState({ current: "", next: "", confirm: "" });

  useEffect(() => saveAddresses(addresses), [addresses]);
  useEffect(() => {
    listMemberPdfs().then(setPdfs).catch(() => setMsg("Could not load saved PDFs."));
  }, []);

  const open = (id) => { setTab(id); setMsg(""); setDraft(null); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(MEMBER.code); setMsg("Code copied."); }
    catch { setMsg("Copy blocked. Code: " + MEMBER.code); }
  };

  const saveAddress = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(draft.pincode)) return setMsg("PIN code must be 6 digits.");
    const id = draft.id ?? `addr-${Date.now()}`;
    const entry = { ...draft, id };
    let next = draft.id ? addresses.map((a) => (a.id === id ? entry : a)) : [...addresses, entry];
    if (entry.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === id }));
    else if (!next.some((a) => a.isDefault)) next = next.map((a, i) => ({ ...a, isDefault: i === 0 }));
    setAddresses(next);
    setDraft(null);
    setMsg("Address saved.");
  };
  const removeAddress = (id) => {
    const next = addresses.filter((a) => a.id !== id);
    if (next.length && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true };
    setAddresses(next);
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
    } catch { setMsg("Could not save this PDF."); }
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
    try {
      await removeMemberPdf(doc.id);
      setPdfs((p) => p.filter((d) => d.id !== doc.id));
      setMsg("PDF removed.");
    } catch { setMsg("Could not remove this PDF."); }
  };

  const savePassword = (e) => {
    e.preventDefault();
    if (!pass.current) return setMsg("Enter your current password.");
    if (pass.next.length < 8) return setMsg("Use at least 8 characters.");
    if (pass.next !== pass.confirm) return setMsg("Passwords do not match.");
    setPass({ current: "", next: "", confirm: "" });
    setMsg("Password update is ready to connect to your backend.");
  };

  const home = addresses.find((a) => a.isDefault) ?? addresses[0];

  return (
    <main onPointerMove={(e) => {
      const card = e.target.closest(".lv-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - r.left}px`);
      card.style.setProperty("--y", `${e.clientY - r.top}px`);
    }} className="relative isolate min-h-screen overflow-x-clip text-[#f5e7c8]">
      <style>{CSS}</style>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#040d0b]">
        <div className="lv-aurora" />
        <div className="lv-grid" />
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-5 py-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 [perspective:600px]">
              <span className="lv-ring" />
              <img src={logo} alt="Lemora Vanam logo" className="lv-flip relative h-full w-full rounded-full bg-[#071a15] object-contain p-2" />
            </div>
            <p className="tracking-[4px]">LEMORA VANAM</p>
          </div>
          <button type="button" className="lv-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
        </header>

        <div>
          <h1 className="lv-title font-cinzel text-4xl font-bold sm:text-6xl">Welcome back, {MEMBER.name.split(" ")[0]}.</h1>
          <p className="mt-2 text-[#e6dabd]">Your membership, referrals and account details in one place.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[["Member status", MEMBER.status, `Since ${MEMBER.joined}`], ["Renewal", MEMBER.renews, "Auto-renew reminder on"], ["Referrals", "08", "2 pending approval"]].map(([label, value, hint]) => (
            <div key={label} className="lv-card text-center">
              <p className="text-sm">{label}</p>
              <p className="font-cinzel text-3xl font-bold text-amber-200">{value}</p>
              <p className="text-sm">{hint}</p>
            </div>
          ))}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="lv-card space-y-3">
            <h2 className="font-cinzel text-xl font-bold">{MEMBER.name}</h2>
            <p className="break-all text-sm">{MEMBER.email}</p>
            <p className="font-cinzel text-3xl text-amber-200">₹{MEMBER.amount} <span className="text-base">/ Year</span></p>
            <p className="text-sm">{MEMBER.plan}</p>
            <p className="text-sm">Member ID: {MEMBER.memberId}<br />Phone: {MEMBER.phone}<br />Joined: {MEMBER.joined}</p>
            <p className="rounded-xl border border-dashed border-amber-200 p-3 text-center font-cinzel tracking-[3px]">{MEMBER.code}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="lv-btn" onClick={copy}>Copy code</button>
              <button type="button" className="lv-btn lv-on" onClick={() => navigate("/referral")}>Invite a Friend</button>
            </div>
          </aside>

          <section className="lv-card">
            <nav className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button key={t} type="button" className={`lv-btn capitalize ${tab === t ? "lv-on" : ""}`} onClick={() => open(t)}>{t}</button>
              ))}
            </nav>
            <p role="status" className="my-3 min-h-5 text-sm text-amber-200">{msg}</p>

            {tab === "overview" && (
              <div className="space-y-3">
                {[["Profile details", "Complete"], ["Wellness questionnaire", "Complete"], ["Purchase code approval", "Approved"], ["Referral approvals", "2 pending"]].map(([k, v]) => (
                  <p key={k} className="flex justify-between border-b border-amber-200/20 pb-2"><span>{k}</span><b>{v}</b></p>
                ))}
                <p className="text-sm">Delivery address: {home ? formatAddress(home) : "Not added yet"}</p>
              </div>
            )}

            {tab === "delivery" && (draft ? (
              <form onSubmit={saveAddress} className="grid gap-3 sm:grid-cols-2">
                {FIELDS.map(([key, label]) => (
                  <input key={key} className="lv-input" aria-label={label} placeholder={label} required={key !== "line2"}
                    value={draft[key] ?? ""} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
                ))}
                <select className="lv-input" aria-label="Address type" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })}>
                  <option>Home</option><option>Work</option><option>Other</option>
                </select>
                <label className="text-sm sm:col-span-2">
                  <input type="checkbox" checked={!!draft.isDefault} onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })} /> Make default
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="lv-btn lv-on">Save</button>
                  <button type="button" className="lv-btn" onClick={() => setDraft(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <button type="button" className="lv-btn" onClick={() => setDraft({ ...emptyAddress(MEMBER.name, MEMBER.phone), isDefault: !addresses.length })}>Add Address</button>
                {!addresses.length && <p>No delivery address saved.</p>}
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-xl border border-amber-200/20 p-4">
                    <p><b>{a.label}</b>{a.isDefault ? " (default)" : ""}</p>
                    <p className="text-sm">{formatAddress(a)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" className="lv-btn" onClick={() => setDraft({ ...a })}>Edit</button>
                      {!a.isDefault && <button type="button" className="lv-btn" onClick={() => setAddresses(addresses.map((x) => ({ ...x, isDefault: x.id === a.id })))}>Set default</button>}
                      <button type="button" className="lv-btn" onClick={() => removeAddress(a.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {tab === "documents" && (
              <div className="space-y-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addPdf(e.dataTransfer.files[0]); }}>
                <label className="block rounded-xl border border-dashed border-amber-200/50 p-6 text-center">
                  Drag and drop a PDF, or choose one (max 10 MB)
                  <input type="file" accept=".pdf,application/pdf" className="mt-3 block w-full text-sm" onChange={(e) => { addPdf(e.target.files[0]); e.target.value = ""; }} />
                </label>
                <label className="block rounded-xl border border-dashed border-emerald-300/60 p-6 text-center">
                  <b>Blood Report</b>
                  <span className="block text-sm">Upload your blood report as a PDF (max 10 MB)</span>
                  <input type="file" accept=".pdf,application/pdf" className="mt-3 block w-full text-sm" onChange={(e) => {
                    const file = e.target.files[0];
                    e.target.value = "";
                    if (file) addPdf(new File([file], `Blood Report - ${file.name}`, { type: file.type }));
                  }} />
                </label>
                <p className="text-xs">PDFs are saved only in this browser and are not sent to a server.</p>
                {pdfs.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 flex-1 break-all text-sm">{d.name}</span>
                    <button type="button" className="lv-btn" onClick={() => download(d)}>Download</button>
                    <button type="button" className="lv-btn" onClick={() => removePdf(d)}>Remove</button>
                  </div>
                ))}
              </div>
            )}

            {tab === "activity" && (
              <ol className="space-y-3 border-l border-emerald-300/50 pl-4">
                {ACTIVITY.map(([title, meta]) => (
                  <li key={title}><p>{title}</p><p className="text-sm text-[#e6dabd]">{meta}</p></li>
                ))}
              </ol>
            )}

            {tab === "security" && (
              <form onSubmit={savePassword} className="space-y-3">
                {[["current", "Current password"], ["next", "New password"], ["confirm", "Confirm new password"]].map(([key, label]) => (
                  <input key={key} type="password" className="lv-input" aria-label={label} placeholder={label}
                    value={pass[key]} onChange={(e) => setPass({ ...pass, [key]: e.target.value })} />
                ))}
                <button type="submit" className="lv-btn lv-on">Update Password</button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}