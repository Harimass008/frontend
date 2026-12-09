import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  MapPin,
  PencilLine,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import dashboard from "../assets/dashboard.png";
import {
  emptyAddress,
  formatAddress,
  loadAddresses,
  saveAddresses,
} from "../data/delivery";

/* =====================================================
   SETTINGS / MOCK DATA
   Replace these with real API data when the backend
   endpoints are ready. Nothing here touches existing pages.
===================================================== */

const BACK_PAGE = "/dashboard";
const NEXT_PAGE = "/referral";

const MEMBER = {
  name: "Demo Member",
  email: "demo@lemoravanam.com",
  phone: "+91 98765 43210",
  memberId: "LV-2026-0421",
  initials: "DM",
  plan: "Lemora Premium Membership",
  amount: 999,
  period: "/ Year",
  joined: "12 Feb 2026",
  renews: "12 Feb 2027",
  referralCode: "LEMORA2026",
  status: "Active",
};

const ACTIVITY = [
  {
    title: "Membership activated",
    meta: "Lemora Premium • 12 Feb 2026",
    tone: "done",
  },
  {
    title: "Referral reward credited",
    meta: "FRIEND123 • 240 points",
    tone: "done",
  },
  {
    title: "Access code approved",
    meta: "Purchase code • 18 Feb 2026",
    tone: "done",
  },
  {
    title: "Wellness profile completed",
    meta: "Questionnaire • 20 Feb 2026",
    tone: "done",
  },
  {
    title: "Renewal reminder scheduled",
    meta: "Next cycle • 12 Jan 2027",
    tone: "pending",
  },
];

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "delivery", label: "Delivery" },
  { id: "activity", label: "Activity" },
  { id: "security", label: "Security" },
];

/* =====================================================
   SHARED CLASSES (same tokens as Dashboard)
===================================================== */

const PANEL =
  "relative overflow-hidden border border-amber-200/25 bg-[#0b1f1b]/35 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl";

const LABEL = "text-[10px] tracking-[3px] text-amber-200";

const FIELD =
  "w-full border border-amber-200/25 bg-black/30 px-4 py-3 text-sm text-[#f5e7c8] outline-none transition-colors duration-300 placeholder:text-stone-500 focus:border-amber-300/70 focus:bg-black/45";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const PRIMARY_BTN =
  `group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden border border-amber-300/70 bg-amber-300 px-6 py-3 text-[11px] font-semibold tracking-[2.5px] text-[#18241c] transition-all duration-300 hover:bg-amber-200 hover:shadow-[0_0_26px_rgba(223,183,109,0.35)] ${FOCUS}`;

const GHOST_BTN =
  `inline-flex items-center justify-center gap-2 border border-amber-200/30 bg-black/25 px-4 py-2.5 text-[10px] tracking-[2px] text-amber-100 transition-all duration-300 hover:border-amber-300/70 hover:bg-black/45 hover:text-amber-200 ${FOCUS}`;

/* =====================================================
   BACKGROUND
===================================================== */

const ORBS = [
  {
    left: "-8%",
    top: "-12%",
    size: 560,
    color: "rgba(223,183,109,.20)",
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
    color: "rgba(46,125,100,.24)",
    anim: "drift3",
    dur: 32,
    extra: true,
  },
  {
    left: "62%",
    top: "62%",
    size: 480,
    color: "rgba(241,214,157,.16)",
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#040d0b]/85 via-[#06130f]/80 to-[#040d0b]/95" />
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
          <p className="mt-2 truncate font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-[11px] leading-5 text-stone-400">{hint}</p>
          )}
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-300/40 text-amber-300 transition-transform duration-500 group-hover/card:rotate-6">
          <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative px-4 py-3 text-[10px] tracking-[2.5px] transition-colors duration-300 ${FOCUS} ${
        active ? "text-[#18241c]" : "text-amber-100/80 hover:text-amber-200"
      }`}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-amber-300 shadow-[0_0_20px_rgba(223,183,109,0.35)]"
        />
      )}
      {children}
    </button>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

function UserAccount() {
  const navigate = useNavigate();
  const copyTimer = useRef(0);

  const [tab, setTab] = useState("overview");
  const [copied, setCopied] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [notice, setNotice] = useState("");

  /* DELIVERY */

  const [addresses, setAddresses] = useState(loadAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState(() =>
    emptyAddress(MEMBER.name, MEMBER.phone),
  );
  const [formError, setFormError] = useState("");

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  useEffect(() => {
    saveAddresses(addresses);
  }, [addresses]);

  const defaultAddress = useMemo(
    () => addresses.find((a) => a.isDefault) ?? addresses[0],
    [addresses],
  );

  const currentPlan = useMemo(
    () => `${MEMBER.plan} • ₹${MEMBER.amount}${MEMBER.period}`,
    [],
  );

  const copyCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(MEMBER.referralCode);
      }
    } catch {
      /* Clipboard may be blocked - the code is still visible on screen. */
    }

    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const submitSecurity = (e) => {
    e.preventDefault();
    setNotice("Password update is ready to connect to your backend.");
  };

  /* DELIVERY HANDLERS */

  const openNewAddress = () => {
    setDraft({
      ...emptyAddress(MEMBER.name, MEMBER.phone),
      isDefault: addresses.length === 0,
    });
    setFormError("");
    setFormOpen(true);
  };

  const openEditAddress = (address) => {
    setDraft({ ...address });
    setFormError("");
    setFormOpen(true);
  };

  const closeAddressForm = () => {
    setFormOpen(false);
    setFormError("");
  };

  const updateDraft = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const saveAddress = (e) => {
    e.preventDefault();

    const required = ["name", "phone", "line1", "city", "state", "pincode"];
    const missing = required.some((key) => !String(draft[key] ?? "").trim());

    if (missing) {
      setFormError("Please fill all required fields.");
      return;
    }

    if (!/^\d{6}$/.test(draft.pincode.trim())) {
      setFormError("PIN code must be 6 digits.");
      return;
    }

    const id = draft.id ?? `addr-${Date.now()}`;
    const entry = {
      ...draft,
      id,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      pincode: draft.pincode.trim(),
    };

    setAddresses((prev) => {
      let next = draft.id
        ? prev.map((a) => (a.id === id ? entry : a))
        : [...prev, entry];

      if (entry.isDefault) {
        next = next.map((a) => ({ ...a, isDefault: a.id === id }));
      } else if (!next.some((a) => a.isDefault)) {
        next = next.map((a, i) => (i === 0 ? { ...a, isDefault: true } : a));
      }

      return next;
    });

    setFormOpen(false);
    setFormError("");
    setTab("delivery");
  };

  const removeAddress = (id) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);

      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }

      return next;
    });
  };

  const makeDefault = (id) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id })),
    );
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
              <p className="mt-1 font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                My Account
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
          <h1 className="font-cinzel text-3xl font-bold leading-tight sm:text-4xl fx-text-hero">
            Welcome back, {MEMBER.name.split(" ")[0]}.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-300">
            Your membership, referral rewards and account details in one place.
          </p>
        </section>

        {/* STATS */}
        <div
          className="mt-7 grid animate-rise gap-3 sm:grid-cols-2 lg:grid-cols-4"
          style={{ animationDelay: "0.12s" }}
        >
          <StatCard
            icon={BadgeCheck}
            label="MEMBER STATUS"
            value={MEMBER.status}
            hint={`Since ${MEMBER.joined}`}
          />
          <StatCard
            icon={CalendarDays}
            label="RENEWAL"
            value={MEMBER.renews}
            hint="Auto-renew reminder on"
          />
          <StatCard
            icon={Sparkles}
            label="REWARD POINTS"
            value="1,240"
            hint="+240 this month"
          />
          <StatCard
            icon={Users}
            label="REFERRALS"
            value="08"
            hint="2 pending approval"
          />
        </div>

        {/* MAIN GRID */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          {/* PROFILE CARD */}
          <section
            className={`${PANEL} flex animate-slide-in flex-col`}
            style={{ animationDelay: "0.2s" }}
          >
            <span
              aria-hidden="true"
              className="amb pointer-events-none absolute left-0 top-0 h-px w-1/3 animate-sweep bg-gradient-to-r from-transparent via-amber-200 to-transparent"
            />

            <div className="flex items-center gap-4 border-b border-amber-200/15 p-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-amber-300/60 bg-amber-300/10 font-cinzel text-xl font-bold text-amber-200 fx-box-glow">
                {MEMBER.initials}
              </span>

              <div className="min-w-0">
                <p className="truncate font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                  {MEMBER.name}
                </p>
                <p className="truncate text-xs text-stone-300">{MEMBER.email}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 border border-emerald-300/30 bg-emerald-400/10 px-2 py-0.5 text-[9px] tracking-[2px] text-emerald-200">
                  <Check size={10} aria-hidden="true" />
                  {MEMBER.status.toUpperCase()}
                </span>
              </div>
            </div>

            <dl className="divide-y divide-amber-200/10 px-5">
              {[
                ["Member ID", MEMBER.memberId],
                ["Phone", MEMBER.phone],
                ["Plan", currentPlan],
                ["Joined", MEMBER.joined],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-4 py-3.5"
                >
                  <dt className={LABEL}>{label.toUpperCase()}</dt>
                  <dd className="max-w-[62%] text-right text-xs leading-5 text-stone-200">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-auto p-5">
              <p className={LABEL}>YOUR REFERRAL CODE</p>

              <div className="mt-2 flex items-stretch gap-2">
                <span className="flex min-w-0 flex-1 items-center border border-amber-200/25 bg-black/35 px-4 py-3 font-cinzel text-base font-bold tracking-[3px] text-amber-200 fx-text-shimmer">
                  {MEMBER.referralCode}
                </span>

                <button
                  type="button"
                  onClick={copyCode}
                  aria-label="Copy referral code"
                  className={`flex w-12 shrink-0 items-center justify-center border transition-all duration-300 ${FOCUS} ${
                    copied
                      ? "border-emerald-300/70 bg-emerald-400/15 text-emerald-200"
                      : "border-amber-200/30 bg-black/25 text-amber-200 hover:border-amber-300/70 hover:bg-black/45"
                  }`}
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>
              </div>

              <p aria-live="polite" className="mt-2 h-4 text-[11px] text-stone-400">
                {copied ? "Code copied to clipboard." : "Share this code to earn rewards."}
              </p>

              <button
                type="button"
                onClick={() => navigate(NEXT_PAGE)}
                className={`${PRIMARY_BTN} mt-3 w-full`}
              >
                Invite a Friend
              </button>
            </div>
          </section>

          {/* TABBED PANEL */}
          <section
            className={`${PANEL} animate-slide-in`}
            style={{ animationDelay: "0.3s" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/15 p-4">
              <div className="flex flex-wrap gap-1" role="tablist" aria-label="Account sections">
                {TABS.map((t) => (
                  <TabButton
                    key={t.id}
                    active={tab === t.id}
                    onClick={() => setTab(t.id)}
                  >
                    {t.label.toUpperCase()}
                  </TabButton>
                ))}
              </div>

              <span className="hidden text-[9px] tracking-[2px] text-stone-500 sm:block">
                {MEMBER.memberId}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {tab === "overview" && (
                <div className="animate-rise">
                  <h2 className="font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
                    Membership Overview
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-stone-300">
                    Your Lemora Premium membership is active. All member areas,
                    referral rewards and purchase code requests are available.
                  </p>

                  <div className="mt-5 space-y-3">
                    {[
                      ["Profile details", "Complete", "100%"],
                      ["Wellness questionnaire", "Complete", "100%"],
                      ["Purchase code approval", "Approved", "100%"],
                      ["Referral rewards", "2 pending", "65%"],
                    ].map(([label, value, width]) => (
                      <div key={label}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-stone-200">{label}</span>
                          <span className="text-amber-200">{value}</span>
                        </div>
                        <div className="mt-1.5 h-1 w-full overflow-hidden bg-white/10">
                          <span
                            className="block h-full bg-gradient-to-r from-amber-300/60 to-amber-200"
                            style={{ width }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-start justify-between gap-3 border border-amber-200/15 bg-black/25 p-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <MapPin
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-amber-300"
                      />

                      <div className="min-w-0">
                        <p className="text-[9px] tracking-[2px] text-amber-200">
                          DELIVERY ADDRESS
                        </p>
                        <p className="mt-1 break-words text-[11px] leading-5 text-stone-300">
                          {formatAddress(defaultAddress)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTab("delivery")}
                      className={`shrink-0 text-[10px] tracking-[1.5px] text-amber-200 underline underline-offset-4 transition-colors duration-300 hover:text-white ${FOCUS}`}
                    >
                      Manage
                    </button>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(BACK_PAGE)}
                      className={PRIMARY_BTN}
                    >
                      Back to Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("security")}
                      className={GHOST_BTN}
                    >
                      Account Security
                    </button>
                  </div>
                </div>
              )}

              {tab === "delivery" && (
                <div className="animate-rise">
                  {formOpen ? (
                    <form onSubmit={saveAddress}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
                            {draft.id ? "Edit Delivery Address" : "Add Delivery Address"}
                          </h2>
                          <p className="mt-1 text-[11px] leading-5 text-stone-400">
                            Used for product deliveries and membership kits.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={closeAddressForm}
                          className={`text-[10px] tracking-[1.5px] text-stone-400 underline underline-offset-4 transition-colors duration-300 hover:text-amber-200 ${FOCUS}`}
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label className="block">
                          <span className={LABEL}>FULL NAME *</span>
                          <input
                            type="text"
                            autoComplete="name"
                            value={draft.name}
                            onChange={(e) => updateDraft("name", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block">
                          <span className={LABEL}>PHONE *</span>
                          <input
                            type="tel"
                            autoComplete="tel"
                            value={draft.phone}
                            onChange={(e) => updateDraft("phone", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className={LABEL}>ADDRESS LINE 1 *</span>
                          <input
                            type="text"
                            autoComplete="address-line1"
                            placeholder="House / street"
                            value={draft.line1}
                            onChange={(e) => updateDraft("line1", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className={LABEL}>ADDRESS LINE 2</span>
                          <input
                            type="text"
                            autoComplete="address-line2"
                            placeholder="Area / landmark (optional)"
                            value={draft.line2}
                            onChange={(e) => updateDraft("line2", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block">
                          <span className={LABEL}>CITY *</span>
                          <input
                            type="text"
                            autoComplete="address-level2"
                            value={draft.city}
                            onChange={(e) => updateDraft("city", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block">
                          <span className={LABEL}>STATE *</span>
                          <input
                            type="text"
                            autoComplete="address-level1"
                            value={draft.state}
                            onChange={(e) => updateDraft("state", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block">
                          <span className={LABEL}>PIN CODE *</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            maxLength={6}
                            placeholder="6 digits"
                            value={draft.pincode}
                            onChange={(e) =>
                              updateDraft(
                                "pincode",
                                e.target.value.replace(/\D/g, "").slice(0, 6),
                              )
                            }
                            className={`${FIELD} mt-1.5`}
                          />
                        </label>

                        <label className="block">
                          <span className={LABEL}>ADDRESS LABEL</span>
                          <select
                            value={draft.label}
                            onChange={(e) => updateDraft("label", e.target.value)}
                            className={`${FIELD} mt-1.5`}
                          >
                            <option value="Home">Home</option>
                            <option value="Work">Work</option>
                            <option value="Other">Other</option>
                          </select>
                        </label>
                      </div>

                      <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-stone-300">
                        <input
                          type="checkbox"
                          checked={draft.isDefault}
                          onChange={(e) =>
                            updateDraft("isDefault", e.target.checked)
                          }
                          className="h-3.5 w-3.5 accent-amber-300"
                        />
                        Make this my default delivery address
                      </label>

                      <p
                        aria-live="polite"
                        className="mt-2 min-h-4 text-[11px] text-red-300"
                      >
                        {formError}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="submit" className={PRIMARY_BTN}>
                          {draft.id ? "Save Changes" : "Add Address"}
                        </button>
                        <button
                          type="button"
                          onClick={closeAddressForm}
                          className={GHOST_BTN}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
                            Delivery Details
                          </h2>
                          <p className="mt-1 text-[11px] leading-5 text-stone-400">
                            Where your Lemora products should be delivered.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={openNewAddress}
                          className={GHOST_BTN}
                        >
                          <Plus size={13} aria-hidden="true" />
                          Add Address
                        </button>
                      </div>

                      {addresses.length === 0 ? (
                        <div className="mt-5 border border-dashed border-amber-200/25 px-4 py-10 text-center">
                          <MapPin
                            size={22}
                            aria-hidden="true"
                            className="mx-auto text-amber-300"
                          />
                          <p className="mt-3 font-cinzel text-base text-[#f5e7c8]">
                            No delivery address saved
                          </p>
                          <p className="mt-1 text-[11px] text-stone-400">
                            Add one to receive your membership kit.
                          </p>
                        </div>
                      ) : (
                        <ul className="mt-4 space-y-3">
                          {addresses.map((a) => (
                            <li
                              key={a.id}
                              className="border border-amber-200/20 bg-black/25 p-4 transition-colors duration-300 hover:border-amber-300/50 hover:bg-black/35"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="border border-amber-300/40 bg-amber-300/10 px-2 py-0.5 text-[8px] tracking-[2px] text-amber-200">
                                      {(a.label || "Address").toUpperCase()}
                                    </span>

                                    {a.isDefault && (
                                      <span className="inline-flex items-center gap-1 border border-emerald-300/40 bg-emerald-400/10 px-2 py-0.5 text-[8px] tracking-[1.5px] text-emerald-200">
                                        <Star size={8} aria-hidden="true" />
                                        DEFAULT
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-2 text-sm text-stone-100">
                                    {a.name}
                                    <span className="text-stone-400">
                                      {" "}
                                      • {a.phone}
                                    </span>
                                  </p>

                                  <p className="mt-1 break-words text-[11px] leading-5 text-stone-300">
                                    {a.line1}
                                    {a.line2 ? `, ${a.line2}` : ""}
                                  </p>
                                  <p className="text-[11px] leading-5 text-stone-300">
                                    {a.city}, {a.state} - {a.pincode}
                                  </p>
                                </div>

                                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-amber-300/30 text-amber-300">
                                  <MapPin size={14} aria-hidden="true" />
                                </span>
                              </div>

                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditAddress(a)}
                                  className={`inline-flex items-center gap-1.5 border border-amber-200/25 bg-black/25 px-2.5 py-1.5 text-[9px] tracking-[1.5px] text-amber-100 transition-colors duration-300 hover:border-amber-300/60 hover:text-amber-200 ${FOCUS}`}
                                >
                                  <PencilLine size={11} aria-hidden="true" />
                                  EDIT
                                </button>

                                {!a.isDefault && (
                                  <button
                                    type="button"
                                    onClick={() => makeDefault(a.id)}
                                    className={`inline-flex items-center gap-1.5 border border-amber-200/25 bg-black/25 px-2.5 py-1.5 text-[9px] tracking-[1.5px] text-stone-300 transition-colors duration-300 hover:border-amber-300/60 hover:text-amber-200 ${FOCUS}`}
                                  >
                                    <Star size={11} aria-hidden="true" />
                                    SET DEFAULT
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => removeAddress(a.id)}
                                  aria-label={`Delete ${a.label} address`}
                                  className={`ml-auto inline-flex items-center gap-1.5 border border-red-300/25 bg-red-400/5 px-2.5 py-1.5 text-[9px] tracking-[1.5px] text-red-200/90 transition-colors duration-300 hover:border-red-300/60 hover:bg-red-400/10 ${FOCUS}`}
                                >
                                  <Trash2 size={11} aria-hidden="true" />
                                  DELETE
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {tab === "activity" && (
                <div className="animate-rise">
                  <h2 className="font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
                    Recent Activity
                  </h2>

                  <ol className="mt-4 space-y-2.5">
                    {ACTIVITY.map((item, i) => (
                      <li
                        key={item.title}
                        className="group/item flex items-start gap-3 border border-amber-200/15 bg-black/25 px-4 py-3 transition-all duration-300 hover:translate-x-1 hover:border-amber-300/50 hover:bg-black/40"
                        style={{ animationDelay: `${i * 0.06}s` }}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                            item.tone === "done"
                              ? "border-emerald-300/50 text-emerald-200"
                              : "border-amber-300/50 text-amber-200"
                          }`}
                        >
                          {item.tone === "done" ? "✓" : "•"}
                        </span>

                        <div className="min-w-0">
                          <p className="text-sm text-stone-100">{item.title}</p>
                          <p className="mt-0.5 text-[11px] text-stone-400">
                            {item.meta}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {tab === "security" && (
                <form onSubmit={submitSecurity} className="animate-rise">
                  <h2 className="font-cinzel text-xl font-bold text-[#f5e7c8] fx-text-glow">
                    Security
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-stone-300">
                    Update your password. This form is ready to connect to your
                    backend endpoint.
                  </p>

                  <div className="mt-4 space-y-3">
                    <label className="block">
                      <span className={LABEL}>CURRENT PASSWORD</span>
                      <input
                        type={reveal ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        className={`${FIELD} mt-1.5`}
                      />
                    </label>

                    <label className="block">
                      <span className={LABEL}>NEW PASSWORD</span>
                      <input
                        type={reveal ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        className={`${FIELD} mt-1.5`}
                      />
                    </label>

                    <label className="block">
                      <span className={LABEL}>CONFIRM NEW PASSWORD</span>
                      <input
                        type={reveal ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        className={`${FIELD} mt-1.5`}
                      />
                    </label>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-stone-300">
                    <input
                      type="checkbox"
                      checked={reveal}
                      onChange={(e) => setReveal(e.target.checked)}
                      className="h-3.5 w-3.5 accent-amber-300"
                    />
                    Show passwords
                  </label>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="submit" className={PRIMARY_BTN}>
                      Update Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotice("")}
                      className={GHOST_BTN}
                    >
                      Clear
                    </button>
                  </div>

                  <p aria-live="polite" className="mt-3 min-h-4 text-[11px] text-emerald-200">
                    {notice}
                  </p>
                </form>
              )}
            </div>
          </section>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[2px] text-stone-500">
          <span>© 2026 LEMORA VANAM</span>
          <span>{currentPlan}</span>
        </footer>
      </div>
    </main>
  );
}

export default memo(UserAccount);
