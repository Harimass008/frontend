import { useLayoutEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
// import './App.css';
import User from './components/User';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import Referral from './components/Referral';
import WellnessGoals from './components/WellnessGoals';
import PurchaseCode from './components/PurchaseCode';
import AccessCodeVerification from './components/AccessCodeVerification';
import ProductDetail from './components/ProductDetail';
import UserAccount from './components/UserAccount';
import Gender from './components/Gender';
import Admin from './components/Admin';
import AdminLogin, { RequireAdmin } from './components/AdminLogin';
import TopBar from './components/ui/TopBar';
import { useLang } from './i18n/context';


/* Every page should open at the top. Without this, navigating keeps the
   previous page's scroll position (e.g. after verifying a referral code the
   product page opened halfway down and hid the "referral applied" badge). */
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function SiteChrome() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { lang } = useLang();
  const showProfile = ["/dashboard", "/referral", "/wellness-needs"].includes(pathname);

  return (
    <TopBar
      showBrand={false}
      showProfile={showProfile}
      showDashboard={pathname === "/account"}
      showBack={pathname === "/referral"}
      onBackClick={() => navigate("/dashboard")}
      backLabel={lang === "ta" ? "டாஷ்போர்டு" : "Dashboard"}
      onProfileClick={() => navigate("/account")}
      className="fixed inset-x-0 top-0 z-[80] px-4 pt-2 sm:px-6"
    />
  );
}

function App() {
  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip">
      {/* <Cursor /> */}
      <ScrollToTop />
      <SiteChrome />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gen" element={<Gender />} />
        <Route path="/user" element={<User />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/referral" element={<Referral />} />
        <Route path="/wellness-needs" element={<WellnessGoals />} />
        <Route path="/product-detail" element={<ProductDetail />} />
        <Route path="/recommendation" element={<PurchaseCode />} />
        <Route path="/access-code-verification" element={<AccessCodeVerification />} /> 
        <Route path="/account" element={<UserAccount />} />
        <Route path="/adminlogin" element={<AdminLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
      </Routes>
    </div>
  );
}

export default App;
