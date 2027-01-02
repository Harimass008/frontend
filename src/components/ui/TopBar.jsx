import logo from "../../assets/Logo-mark.png";
import profilePhoto from "../../assets/profile.png";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

const BrandText = "Lemora Vanam";
const MotionLink = motion.create(Link);

export default function TopBar({
  // Core
  showBrand = true,
  // Optional slots
  showProfile = false,
  showDashboard = false,
  showBack = false,
  onBackClick,
  backLabel = "Back",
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
            width="64"
            height="64"
            decoding="async"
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
            className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-white/20 bg-black/30 px-4 text-center text-sm font-semibold text-amber-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72]"
          >
            Dashboard
          </Link>
        )}
        {showBack && (
          <button
            type="button"
            onClick={onBackClick}
            className="inline-flex min-h-11 min-w-0 max-w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/30 px-2 text-center text-sm text-amber-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72] sm:px-4"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="truncate">{backLabel}</span>
          </button>
        )}
      </div>
      {showProfile && (
        <MotionLink
          to="/account"
          aria-label="Open profile"
          title="Open profile"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="block h-16 w-16 shrink-0 overflow-hidden rounded-full border-0 bg-transparent transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5bb72]"
        >
          <img
            src={profilePhoto}
            alt=""
            width="192"
            height="288"
            decoding="async"
            loading="eager"
            className="h-full w-full rounded-full object-cover object-center [image-rendering:auto]"
          />
        </MotionLink>
      )}
    </header>
  );
}