import { createRoutesFromElements, Route } from "react-router-dom";
import Home from "../components/Home";
import Gender from "../components/Gender";
import User from "../components/User";
import Dashboard from "../components/Dashboard";
import Referral from "../components/Referral";
import WellnessGoals from "../components/WellnessGoals";
import ProductDetail from "../components/ProductDetail";
import PurchaseCode from "../components/PurchaseCode";
import AccessCodeVerification from "../components/AccessCodeVerification";
import UserAccount from "../components/UserAccount";
import UserLayout, { PublicLayout } from "../layouts/UserLayout";
import RequireUser from "./RequireUser";

const userRoutes = createRoutesFromElements(
  <>
    <Route element={<PublicLayout />}>
      <Route index element={<Home />} />
      <Route path="gen" element={<Gender />} />
      <Route path="user" element={<User />} />
    </Route>
    <Route element={<RequireUser />}>
      <Route element={<UserLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="referral" element={<Referral />} />
        <Route path="wellness-needs" element={<WellnessGoals />} />
        <Route path="product-detail" element={<ProductDetail />} />
        <Route path="recommendation" element={<PurchaseCode />} />
        <Route path="access-code-verification" element={<AccessCodeVerification />} />
        <Route path="account" element={<UserAccount />} />
      </Route>
    </Route>
  </>,
);

export default userRoutes;
