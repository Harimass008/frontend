import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock,
  Search,
  ShieldCheck,
  Ticket,
  UserRound,
  Users,
  X,
} from "lucide-react";
import dashboard from "../assets/dashboard.png";

/* =====================================================
   SETTINGS / MOCK DATA
   Replace with real API calls when the backend is ready.
   The page is self-contained and does not affect any
   existing route or component.
===================================================== */

const BACK_PAGE = "/dashboard";
const ACCOUNT_PAGE = "/account";

const INITIAL_MEMBERS = [
  {
    id: "LV-2026-0421",
    name: "Demo Member",
    email: "demo@lemoravanam.com",
    plan: "Premium",
    status: "Active",
    joined: "12 Feb 2026",
    referrals: 8,
  },
  {
    id: "LV-2026-0422",
    name: "Aarav Kumar",
    email: "aarav.k@example.com",
    plan: "Premium",
    status: "Active",
    joined: "18 Feb 2026",
    referrals: 4,
  },
  {
    id: "LV-2026-0423",
    name: "Meera Lakshmi",
    email: "meera.l@example.com",
    plan: "Premium",
    status: "Pending",
    joined: "02 Mar 2026",
    referrals: 0,
  },
  {
    id: "LV-2026-0424",
    name: "Karthik Raja",
    email: "karthik.r@example.com",
    plan: "Annual",
    status: "Active",
    joined: "11 Mar 2026",
    referrals: 6,
  },
  {
    id: "LV-2026-0425",
    name: "Priya Selvam",
    email: "priya.s@example.com",
    plan: "Premium",
    status: "Expired",
    joined: "22 Jan 2026",
    referrals: 2,
  },
  {
    id: "LV-2026-0426",
    name: "Naveen Prasath",
    email: "naveen.p@example.com",
    plan: "Premium",
    status: "Pending",
    joined: "05 Apr 2026",
    referrals: 1,
  },
];

const INITIAL_REQUESTS = [
  {
    id: "REQ-1042",
    name: "Aarav Kumar",
    email: "aarav.k@example.com",
    type: "Purchase code",
    date: "08 Dec 2026",
  },
  {
    id: "REQ-1043",
    name: "Meera Lakshmi",
    email: "meera.l@example.com",
    type: "Access code",
    date: "07 Dec 2026",
  },
  {
    id: "REQ-1044",
    name: "Naveen Prasath",
    email: "naveen.p@example.com",
    type: "Purchase code",
    date: "06 Dec 2026",
  },
];

/* =====================================================
   SHARED CLASSES (same tokens as Dashboard)
===================================================== */

const PANEL =
  "relative overflow-hidden border border-amber-200/25 bg-[#0b1f1b]/35 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl";

const LABEL = "text-[10px] tracking-[3px] text-amber-200";

const FIELD =
  "w-full border border-amber-200/25 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] outline-none transition-colors duration-300 placeholder:text-stone-500 focus:border-amber-300/70 focus:bg-black/45";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const GHOST_BTN =
  `inline-flex items-center justify-center gap-2 border border-amber-200/30 bg-black/25 px-4 py-2.5 text-[10px] tracking-[2px] text-amber-100 transition-all duration-300 hover:border-amber-300/70 hover:bg-black/45 hover:text-amber-200 ${FOCUS}`;

const STATUS_CLS = {
  Active: "border-emerald-300/40 bg-emerald-400/10 text-emerald-200",
  Pending: "border-amber-300/50 bg-amber-300/10 text-amber-200",
  Expired: "border-stone-400/30 bg-white/5 text-stone-400",
  Suspended: "border-red-300/40 bg-red-400/10 text-red-200",
};

/* =====================================================
   BACKGROUND
===================================================== */

const ORBS = [
  {
    left: "-8%",
    top: "-12%",
    size: 560,
    color: "rgba(223,183,109,.18)",
    anim: "drift1",
    dur: 24,
  },
  {
    left: "58%",
    top: "-6%",
    size: 520,
    color: "rgba(46,125,100,.30)",
    anim: "drift2",
    dur: 28,
  },
  {
    left: "12%",
    top: "58%",
    size: 560,
    color: "rgba(46,125,100,.22)",
    anim: "drift3",
    dur: 32,
    extra: true,
  },
  {
    left: "62%",
    top: "62%",
    size: 480,
    color: "rgba(241,214,157,.14)",
    anim: "drift4",
    dur: 26,
    extra: true,
  },
];

function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="h-full w-full animate-bg-zoom">
        <img
          src={dashboard}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040d0b]/88 via-[#06130f]/82 to-[#040d0b]/95" />
      </div>

      {ORBS.map((o, i) => (
        <span
          key={i}
          className={`amb absolute rounded-full will-change-transform ${
            o.extra ? "hidden sm:block" : ""
          }`}
          style={{
            left: o.left,
            top: o.top,
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle, ${o.color}, transparent 68%)`,
            animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

/* =====================================================
   SMALL PIECES
===================================================== */

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className={`${PANEL} fx-hover-lift group/card p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={LABEL}>{label}</p>
          <p className="mt-2 font-cinzel text-2xl font-bold text-[#f5e7c8] fx-text-glow">
            {value}
          </p>
          {hint && (
            <p className="mt-1 truncate text-[11px] leading-5 text-stone-400">
              {hint}
            </p>
          )}
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-300/40 text-amber-300 transition-transform duration-500 group-hover/card:rotate-6">
          <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[9px] tracking-[1.5px] ${
        STATUS_CLS[status] ?? STATUS_CLS.Expired
      }`}
    >
      {status.toUpperCase()}
    </span>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

function Admin() {
  const navigate = useNavigate();
  const toastTimer = useRef(0);

  const [tab, setTab] = useState("members");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [toast, setToast] = useState("");

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const notify = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  };

  const stats = useMemo(() => {
    const active = members.filter((m) => m.status === "Active").length;
    const pending = members.filter((m) => m.status === "Pending").length;
    const expired = members.filter((m) => m.status === "Expired").length;

    return { total: members.length, active, pending, expired };
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return members.filter((m) => {
      const matchStatus = statusFilter === "All" || m.status === statusFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q);

      return matchStatus && matchQuery;
    });
  }, [members, query, statusFilter]);

  const approveMember = (id) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: "Active" } : m)),
    );
    notify(`${id} approved.`);
  };

  const suspendMember = (id) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: "Suspended" } : m)),
    );
    notify(`${id} suspended.`);
  };

  const resolveRequest = (id, approve) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    notify(`${id} ${approve ? "approved" : "declined"}.`);
  };

  return (
    <main className="fx relative min-h-screen w-full max-w-full overflow-x-clip bg-[#040d0b] text-[#f5e7c8]">
      <Backdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
        {/* TOP BAR */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="amb animate-emblem text-2xl text-amber-300"
            >
              ✦
            </span>
            <div>
              <p className="text-[10px] tracking-[5px] text-amber-200">
                LEMORA VANAM
              </p>
              <p className="mt-1 flex items-center gap-2 font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                <ShieldCheck size={16} className="text-amber-300" aria-hidden="true" />
                Admin Console
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(ACCOUNT_PAGE)}
              className={GHOST_BTN}
            >
              <UserRound size={14} aria-hidden="true" />
              My Account
            </button>

            <button
              type="button"
              onClick={() => navigate(BACK_PAGE)}
              className={GHOST_BTN}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Dashboard
            </button>
          </div>
        </header>

        {/* HERO */}
        <section className="mt-8 animate-rise">
          <span className="inline-flex items-center gap-2 border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[9px] tracking-[2.5px] text-amber-200">
            <ShieldCheck size={11} aria-hidden="true" />
            ADMIN ACCESS
          </span>

          <h1 className="mt-4 font-cinzel text-3xl font-bold leading-tight sm:text-4xl fx-text-hero">
            Membership Control Center
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-300">
            Review members, approve access requests and keep the community
            running smoothly.
          </p>
        </section>

        {/* STATS */}
        <div
          className="mt-7 grid animate-rise gap-3 sm:grid-cols-2 lg:grid-cols-4"
          style={{ animationDelay: "0.12s" }}
        >
          <StatCard
            icon={Users}
            label="TOTAL MEMBERS"
            value={String(stats.total).padStart(2, "0")}
            hint="All registered accounts"
          />
          <StatCard
            icon={BadgeCheck}
            label="ACTIVE"
            value={String(stats.active).padStart(2, "0")}
            hint="Currently subscribed"
          />
          <StatCard
            icon={Clock}
            label="PENDING"
            value={String(stats.pending).padStart(2, "0")}
            hint="Awaiting approval"
          />
          <StatCard
            icon={Ticket}
            label="REQUESTS"
            value={String(requests.length).padStart(2, "0")}
            hint="Open access requests"
          />
        </div>

        {/* TABS */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {[
            { id: "members", label: "MEMBERS", count: stats.total },
            { id: "requests", label: "ACCESS REQUESTS", count: requests.length },
          ].map((t) => {
            const active = tab === t.id;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={active}
                className={`relative inline-flex items-center gap-2 border px-4 py-2.5 text-[10px] tracking-[2px] transition-all duration-300 ${FOCUS} ${
                  active
                    ? "border-amber-300/70 bg-amber-300 text-[#18241c] shadow-[0_0_22px_rgba(223,183,109,0.3)]"
                    : "border-amber-200/25 bg-black/25 text-amber-100 hover:border-amber-300/60 hover:bg-black/40"
                }`}
              >
                {t.label}
                <span
                  className={`min-w-5 px-1 py-0.5 text-center text-[9px] ${
                    active ? "bg-[#18241c]/15" : "bg-white/10"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* MEMBERS */}
        {tab === "members" && (
          <section className={`${PANEL} mt-3 animate-rise`}>
            <div className="flex flex-col gap-3 border-b border-amber-200/15 p-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block w-full sm:max-w-xs">
                <span className="sr-only">Search members</span>
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, email or ID"
                  className={`${FIELD} pl-9`}
                />
              </label>

              <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by status">
                {["All", "Active", "Pending", "Expired", "Suspended"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    aria-pressed={statusFilter === s}
                    className={`border px-2.5 py-1.5 text-[9px] tracking-[1.5px] transition-colors duration-300 ${FOCUS} ${
                      statusFilter === s
                        ? "border-amber-300/70 bg-amber-300/15 text-amber-200"
                        : "border-amber-200/20 text-stone-400 hover:border-amber-300/50 hover:text-amber-200"
                    }`}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* COLUMN HEADER */}
            <div className="hidden grid-cols-[1.5fr_0.7fr_0.6fr_0.7fr_auto] items-center gap-3 border-b border-amber-200/10 px-4 py-2.5 text-[9px] tracking-[2px] text-stone-500 md:grid">
              <span>MEMBER</span>
              <span>PLAN</span>
              <span>STATUS</span>
              <span>JOINED</span>
              <span className="text-right">ACTION</span>
            </div>

            {filtered.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <p className="font-cinzel text-lg text-[#f5e7c8]">
                  No members found
                </p>
                <p className="mt-2 text-sm text-stone-400">
                  Try a different name, email or status filter.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-amber-200/10">
                {filtered.map((m, i) => (
                  <li
                    key={m.id}
                    className="group/row grid grid-cols-1 gap-3 px-4 py-3.5 transition-colors duration-300 hover:bg-amber-300/[0.04] md:grid-cols-[1.5fr_0.7fr_0.6fr_0.7fr_auto] md:items-center"
                    style={{ animation: `rise .45s ease ${i * 0.04}s backwards` }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10 text-[11px] font-bold text-amber-200">
                        {m.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm text-stone-100">{m.name}</p>
                        <p className="truncate text-[11px] text-stone-400">
                          {m.email}
                        </p>
                        <p className="mt-0.5 text-[9px] tracking-[1.5px] text-stone-500 md:hidden">
                          {m.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 md:block">
                      <span className="text-[9px] tracking-[2px] text-stone-500 md:hidden">
                        PLAN
                      </span>
                      <span className="text-xs text-stone-200">{m.plan}</span>
                    </div>

                    <div className="flex items-center justify-between gap-3 md:block">
                      <span className="text-[9px] tracking-[2px] text-stone-500 md:hidden">
                        STATUS
                      </span>
                      <StatusBadge status={m.status} />
                    </div>

                    <div className="flex items-center justify-between gap-3 md:block">
                      <span className="text-[9px] tracking-[2px] text-stone-500 md:hidden">
                        JOINED
                      </span>
                      <span className="text-[11px] text-stone-300">{m.joined}</span>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {m.status !== "Active" ? (
                        <button
                          type="button"
                          onClick={() => approveMember(m.id)}
                          className={`inline-flex items-center gap-1 border border-emerald-300/40 bg-emerald-400/10 px-2.5 py-1.5 text-[9px] tracking-[1.5px] text-emerald-200 transition-all duration-300 hover:bg-emerald-400/20 ${FOCUS}`}
                        >
                          <Check size={11} aria-hidden="true" />
                          APPROVE
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => suspendMember(m.id)}
                          className={`inline-flex items-center gap-1 border border-red-300/30 bg-red-400/5 px-2.5 py-1.5 text-[9px] tracking-[1.5px] text-red-200/90 transition-all duration-300 hover:bg-red-400/15 ${FOCUS}`}
                        >
                          <X size={11} aria-hidden="true" />
                          SUSPEND
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/10 px-4 py-3 text-[10px] tracking-[1.5px] text-stone-500">
              <span>
                SHOWING {filtered.length} OF {members.length} MEMBERS
              </span>
              <span>DATA IS DEMO UNTIL THE API IS CONNECTED</span>
            </div>
          </section>
        )}

        {/* ACCESS REQUESTS */}
        {tab === "requests" && (
          <section className={`${PANEL} mt-3 animate-rise`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/15 p-4">
              <div>
                <h2 className="font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                  Open Requests
                </h2>
                <p className="mt-1 text-[11px] text-stone-400">
                  Purchase code and access code approvals.
                </p>
              </div>

              <span className="border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[9px] tracking-[2px] text-amber-200">
                {requests.length} PENDING
              </span>
            </div>

            {requests.length === 0 ? (
              <div className="px-4 py-14 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-300/50 text-emerald-200">
                  <Check size={20} aria-hidden="true" />
                </span>
                <p className="mt-4 font-cinzel text-lg text-[#f5e7c8]">
                  All caught up
                </p>
                <p className="mt-2 text-sm text-stone-400">
                  There are no open access requests right now.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-amber-200/10">
                {requests.map((r, i) => (
                  <li
                    key={r.id}
                    className="flex flex-col gap-3 px-4 py-4 transition-colors duration-300 hover:bg-amber-300/[0.04] sm:flex-row sm:items-center sm:justify-between"
                    style={{ animation: `rise .45s ease ${i * 0.05}s backwards` }}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-300/40 bg-black/25 text-amber-200">
                        <Ticket size={15} aria-hidden="true" />
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm text-stone-100">{r.name}</p>
                        <p className="truncate text-[11px] text-stone-400">
                          {r.email}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] tracking-[1.5px] text-stone-500">
                          <span className="text-amber-200/80">{r.id}</span>
                          <span>{r.type.toUpperCase()}</span>
                          <span>{r.date}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => resolveRequest(r.id, true)}
                        className={`inline-flex items-center gap-1 border border-emerald-300/40 bg-emerald-400/10 px-3 py-2 text-[9px] tracking-[1.5px] text-emerald-200 transition-all duration-300 hover:bg-emerald-400/20 ${FOCUS}`}
                      >
                        <Check size={12} aria-hidden="true" />
                        APPROVE
                      </button>

                      <button
                        type="button"
                        onClick={() => resolveRequest(r.id, false)}
                        className={`inline-flex items-center gap-1 border border-red-300/30 bg-red-400/5 px-3 py-2 text-[9px] tracking-[1.5px] text-red-200/90 transition-all duration-300 hover:bg-red-400/15 ${FOCUS}`}
                      >
                        <X size={12} aria-hidden="true" />
                        DECLINE
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[2px] text-stone-500">
          <span>© 2026 LEMORA VANAM • ADMIN</span>
          <span>ACTIVE {stats.active} / {stats.total}</span>
        </footer>
      </div>

      {/* TOAST */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      >
        {toast && (
          <div className="flex items-center gap-2 border border-emerald-300/50 bg-[#0b1f1b]/95 px-4 py-2.5 text-xs text-emerald-100 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur">
            <Check size={14} aria-hidden="true" />
            {toast}
          </div>
        )}
      </div>
    </main>
  );
}

export default memo(Admin);
