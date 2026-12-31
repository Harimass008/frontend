import { Outlet, useLocation, useNavigate } from "react-router-dom";
import TopBar from "../components/ui/TopBar";
import { useLang } from "../i18n/context";

/* Public pages keep the logo-only top bar. */
export function PublicLayout() {
  return (
    <>
      <TopBar
        showBrand={false}
        className="fixed inset-x-0 top-0 z-[80] px-4 pt-2 sm:px-6"
      />
      <Outlet />
    </>
  );
}

/* All post-login pages share the profile top bar. */
export default function UserLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { lang } = useLang();

  return (
    <>
      <TopBar
        showBrand={false}
        showProfile
        showDashboard={pathname === "/account"}
        showBack={pathname === "/referral"}
        onBackClick={() => navigate("/dashboard")}
        backLabel={lang === "ta" ? "டாஷ்போர்டு" : "Dashboard"}
        className="fixed inset-x-0 top-0 z-[80] px-4 pt-2 sm:px-6"
      />
      <Outlet />
    </>
  );
}
