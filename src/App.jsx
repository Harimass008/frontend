import { useLayoutEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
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

function App() {
  return (
    <div>
      {/* <Cursor /> */}
      <ScrollToTop />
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
