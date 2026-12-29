import logo from "../../assets/Logo-mark.png";
import profilePhoto from "../../assets/profile.png";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

const BrandText = "Lemora Vanam";

export default function TopBar({
  // Core
  showBrand = true,
  // Optional slots
  showProfile = false,
  showDashboard = false,
  showBack = false,
  onBackClick,
  backLabel = "Back",
  // Profile
  onProfileClick,
  // Layout
  className = "",
}) {
  return (
    <header className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" aria-label="Lemora Vanam home" className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72]">
          <img
            src={logo}
            alt=""
            className="h-16 w-16 object-contain"
          />
        </Link>
        {showBrand && (
          <span className="truncate text-sm font-semibold text-[#e5bb72]">
            {BrandText}
          </span>
        )}
        {showDashboard && (
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-black/30 px-4 text-sm font-semibold text-amber-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72]"
          >
            Dashboard
          </Link>
        )}
        {showBack && (
          <button
            type="button"
            onClick={onBackClick}
            className="inline-flex min-h-10 items-center gap-1 rounded-full border border-white/15 bg-black/30 px-3 text-sm text-amber-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {backLabel}
          </button>
        )}
      </div>
      {showProfile && (
        <motion.button
          type="button"
          onClick={onProfileClick}
          aria-label="Open profile"
          title="Open profile"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-0 bg-transparent transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72]"
        >
          <img src={profilePhoto} alt="" className="h-full w-full rounded-full object-cover" />
        </motion.button>
      )}
    </header>
  );
}