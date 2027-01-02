import React, { memo, useDeferredValue, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Ban, Check, Clock, Hourglass, LogOut, Search, ShieldCheck, Ticket, X } from "lucide-react";
import logo from "../assets/logo.png"; // unga logo path
import { logoutAdmin } from "../data/adminSession";

const member = (n, name, email, plan, status, joined, referrals) =>
  ({ id: `LV-2026-0${n}`, name, email, plan, status, joined, referrals });

const INITIAL_MEMBERS = [
  member(421, "Demo Member", "demo@lemoravanam.com", "Premium", "Active", "12 Feb 2026", 8),
  member(422, "Aarav Kumar", "aarav.k@example.com", "Premium", "Active", "18 Feb 2026", 4),
  member(423, "Meera Lakshmi", "meera.l@example.com", "Premium", "Pending", "02 Mar 2026", 0),
  member(424, "Karthik Raja", "karthik.r@example.com", "Annual", "Active", "11 Mar 2026", 6),
  member(425, "Priya Selvam", "priya.s@example.com", "Premium", "Expired", "22 Jan 2026", 2),
  member(426, "Naveen Prasath", "naveen.p@example.com", "Premium", "Pending", "05 Apr 2026", 1),
];

const INITIAL_REQUESTS = [
  { id: "REQ-1042", name: "Aarav Kumar", email: "aarav.k@example.com", type: "Purchase code", date: "08 Dec 2026" },
  { id: "REQ-1043", name: "Meera Lakshmi", email: "meera.l@example.com", type: "Access code", date: "07 Dec 2026" },
  { id: "REQ-1044", name: "Naveen Prasath", email: "naveen.p@example.com", type: "Purchase code", date: "06 Dec 2026" },
];

const TONE = {
  Active: { color: "#5bc79b", icon: Check },
  Pending: { color: "#f5b83d", icon: Clock },
  Expired: { color: "#8c9a94", icon: Hourglass },
  Suspended: { color: "#ec6f86", icon: Ban },
};
const STATUSES = Object.keys(TONE);

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=Figtree:wght@400;500;600&display=swap');
.av-root{font-family:'Figtree',system-ui,sans-serif}
.av-serif{font-family:'Fraunces',Georgia,serif}
.av-aurora{position:absolute;inset:-30%;filter:blur(60px);opacity:.55;background:conic-gradient(from 0deg at 60% 40%,transparent,#0f6b52,transparent 30%,#f5b83d55,transparent 55%,#5bc79b66,transparent 80%);animation:av-turn 40s linear infinite}
@keyframes av-turn{to{transform:rotate(360deg)}}
.av-grid{position:absolute;inset:0;background-image:linear-gradient(#f4efe310 1px,transparent 1px),linear-gradient(90deg,#f4efe310 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(70% 60% at 60% 30%,#000,transparent);mask-image:radial-gradient(70% 60% at 60% 30%,#000,transparent)}
.av-path{stroke-dasharray:.45 .55;animation:av-flow var(--t) linear infinite}
@keyframes av-flow{to{stroke-dashoffset:-1}}
.av-logo{position:absolute;left:60%;top:50%;width:min(46vw,30rem);translate:-50% -50%;opacity:.09;animation:av-zoom 12s ease-in-out infinite alternate}
@keyframes av-zoom{from{scale:.9}to{scale:1.08}}
.av-in{animation:av-in .5s ease both}
@keyframes av-in{from{opacity:0;transform:translateY(12px)}}
@media (prefers-reduced-motion:reduce){.av-aurora,.av-path,.av-logo,.av-in{animation:none}}
`;

const PATHS = [1, -1].flatMap((side) =>
  Array.from({ length: 16 }, (_, i) => {
    const x = i * 14 * side, y = i * 16;
    return {
      key: `${side}-${i}`,
      d: `M${-380 - x} ${-190 + y}C${-310 - x} ${216 - y} ${150 - x} ${340 - y} ${616 - x} ${470 - y}`,
      o: 0.08 + i * 0.025,
      w: 0.5 + i * 0.07,
      t: 18 + ((i * 7) % 13),
      c: side > 0 ? "#f5b83d" : "#5bc79b",
    };
  }),
);

const Backdrop = memo(function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#051a16]">
      <div className="av-aurora" />
      <div className="av-grid" />
      <svg viewBox="0 0 696 316" preserveAspectRatio="xMidYMid slice" fill="none" className="absolute inset-0 h-full w-full">
        {PATHS.map((p) => (
          <path key={p.key} d={p.d} pathLength="1" stroke={p.c} strokeOpacity={p.o} strokeWidth={p.w} className="av-path" style={{ "--t": `${p.t}s` }} />
        ))}
      </svg>
      <img src={logo} alt="" className="av-logo" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#051a16]/80 to-[#051a16]/25" />
    </div>
  );
});

const card = "rounded-2xl border border-[#f4efe3]/15 bg-[#051a16]/70 backdrop-blur-sm";
const btn = "inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-center text-xs leading-none transition hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5b83d]";

export default function AdminConsole() {
  const navigate = useNavigate();
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const timer = useRef(0);
  const q = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2800);
  };

  const setStatus = (id, status) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    notify(`${status === "Active" ? "Activated" : "Suspended"} ${id}`);
  };

  const resolve = (req, approved) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    if (approved) {
      setMembers((prev) => prev.map((m) => (m.email === req.email ? { ...m, status: "Active" } : m)));
    }
    notify(approved ? `Approved ${req.id} for ${req.name}` : `Declined ${req.id}`);
  };

  const count = (s) => members.filter((m) => m.status === s).length;
  const shown = members.filter(
    (m) => (filter === "All" || m.status === filter) && `${m.name} ${m.email} ${m.id}`.toLowerCase().includes(q),
  );
  const stats = [
    ["Active", count("Active")],
    ["Pending", count("Pending")],
    ["Queue", requests.length],
    ["Referrals", members.reduce((sum, m) => sum + m.referrals, 0)],
  ];

  // status dial segments
  const totalMembers = members.length || 1;
  const dial = STATUSES.map((s, index) => {
    const from = STATUSES.slice(0, index).reduce((sum, prev) => sum + (count(prev) / totalMembers) * 100, 0);
    const to = from + (count(s) / totalMembers) * 100;
    return `${TONE[s].color} ${from}% ${to}%`;
  }).join(",");

  const current = requests[0];

  return (
    <div className="av-root relative isolate min-h-screen text-[#f4efe3] lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <style>{CSS}</style>
      <Backdrop />

      <aside className="space-y-7 border-b border-[#f4efe3]/15 p-6 pt-16 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={async () => {
              try {
                await logoutAdmin();
                navigate("/adminlogin", { replace: true });
              } catch (err) {
                notify(err.message || "Could not log out. Please try again.");
              }
            }}
            className={`${btn} border-[#f5b83d]/50 text-[#f5b83d]`}
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div>
            <p className="flex items-center gap-1 text-xs text-[#f5b83d]">
              <ShieldCheck className="h-3.5 w-3.5" /> Lemora Vanam
            </p>
            <h2 className="av-serif text-xl">Garden Gate</h2>
          </div>
        </div>

        <button type="button" onClick={() => setFilter("All")} className="mx-auto block rounded-full p-2" style={{ width: "11rem", height: "11rem", background: `conic-gradient(${dial})` }}>
          <span className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#051a16]">
            <span className="av-serif text-4xl">{filter === "All" ? members.length : count(filter)}</span>
            <span className="text-xs text-[#f5b83d]">{filter === "All" ? "all members" : "reset filter"}</span>
          </span>
        </button>

        <ul className="space-y-1">
          {STATUSES.map((s) => {
            const Icon = TONE[s].icon;
            return (
              <li key={s}>
                <button type="button" aria-pressed={filter === s} onClick={() => setFilter(filter === s ? "All" : s)} className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f4efe3]/10 ${filter === s ? "bg-[#f4efe3]/15" : ""}`}>
                  <Icon className="h-4 w-4" style={{ color: TONE[s].color }} />
                  {s}
                  <span className="ml-auto text-xs">{count(s)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-[#f5b83d]">Queue open · {requests.length} pending</p>
      </aside>

      <main className="mx-auto w-full max-w-5xl space-y-10 p-6 lg:p-12">
        <h1 className="av-serif av-in text-4xl sm:text-5xl">
          Membership control <span className="text-[#f5b83d]">center</span>
        </h1>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className={`${card} av-in p-4`}>
              <p className="text-xs text-[#f4efe3]/60">{label}</p>
              <p className="av-serif mt-3 text-3xl">{value}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <h2 className="av-serif text-2xl">Access Queue</h2>
          {current ? (
            <div key={current.id} className={`${card} av-in flex flex-wrap items-center justify-between gap-4 p-5`}>
              <div>
                <p className="flex items-center gap-2 text-xs text-[#f5b83d]">
                  <Ticket className="h-4 w-4" /> {current.id} · {current.type} · {current.date}
                </p>
                <h3 className="av-serif mt-2 text-xl">{current.name}</h3>
                <p className="text-xs text-[#f4efe3]/65">{current.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => resolve(current, true)} className={`${btn} border-[#f5b83d] bg-[#f5b83d] font-semibold text-[#051a16]`}>
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button type="button" onClick={() => resolve(current, false)} className={`${btn} border-[#ec6f86]/50 text-rose-200`}>
                  <X className="h-3.5 w-3.5" /> Decline
                </button>
              </div>
            </div>
          ) : (
            <p className={`${card} p-6 text-sm`}>All access requests have been cleared.</p>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="av-serif text-2xl">Members</h2>
            <label className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 opacity-50" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, or ID..." className="w-full rounded-full border border-[#f4efe3]/20 bg-[#051a16]/70 py-2 pl-9 pr-4 text-sm" />
            </label>
          </div>

          {shown.map((m) => {
            const Icon = TONE[m.status].icon;
            return (
              <article key={m.id} className={`${card} av-in flex flex-wrap items-center gap-4 p-4 transition hover:border-[#f5b83d]/60`}>
                <div className="min-w-0 flex-1 basis-52">
                  <p className="break-words text-sm font-medium">{m.name}</p>
                  <p className="break-words text-xs text-[#f4efe3]/55">{m.id} · {m.email}</p>
                </div>
                <span className="text-xs">{m.plan}</span>
                <span className="flex w-24 items-center gap-1.5 text-xs" style={{ color: TONE[m.status].color }}>
                  <Icon className="h-3.5 w-3.5" /> {m.status}
                </span>
                <span className="text-xs">{m.referrals} referrals</span>
                <div className="flex flex-wrap gap-2">
                  {m.status !== "Active" && (
                    <button type="button" onClick={() => setStatus(m.id, "Active")} className={`${btn} border-[#5bc79b]/50 text-emerald-200`}>
                      <Check className="h-3.5 w-3.5" /> Activate
                    </button>
                  )}
                  {m.status !== "Suspended" && (
                    <button type="button" onClick={() => setStatus(m.id, "Suspended")} className={`${btn} border-[#ec6f86]/50 text-rose-200`}>
                      <Ban className="h-3.5 w-3.5" /> Suspend
                    </button>
                  )}
                </div>
              </article>
            );
          })}
          {shown.length === 0 && <p className="py-8 text-center text-sm">No members match that filter.</p>}
        </section>
      </main>

      {toast && (
        <div role="status" className="av-in fixed bottom-20 right-4 z-50 max-w-[calc(100vw-2rem)] rounded-full border border-[#f5b83d]/50 bg-[#051a16] px-4 py-2.5 text-center text-xs sm:right-6">
          {toast}
        </div>
      )}
    </div>
  );
}