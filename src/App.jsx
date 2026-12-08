import { Route, Routes } from 'react-router-dom';
// import './App.css';
import User from './components/User';
import Home, { Cursor } from './components/Home';
import Dashboard from './components/Dashboard';
import Referral from './components/Referral';
import WellnessGoals from './components/WellnessGoals';
import PurchaseCode from './components/PurchaseCode';
// import AccessCodeVerification from './components/AccessCodeVerification';
import ProductDetail from './components/ProductDetail';
// import UserAccount from './components/UserAccount';
// import Admin from './components/Admin';



function App() {
  return (
    <div>
      <Cursor />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user" element={<User />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/referral" element={<Referral />} />
        <Route path="/product-detail" element={<ProductDetail />} />
        <Route path="/wellness-needs" element={<WellnessGoals />} />
        <Route path="/recommendation" element={<PurchaseCode />} />
       {/* <Route path="/access-code-verification" element={<AccessCodeVerification />} />  */}
         {/* <Route path="/account" element={<UserAccount />} />  */}
         {/* <Route path="/admin" element={<Admin />} />  */}
      </Routes>
    </div>
  );
}

export default App;
