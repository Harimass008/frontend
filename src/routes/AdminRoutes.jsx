import { createRoutesFromElements, Route } from "react-router-dom";
import Admin from "../components/Admin";
import AdminLogin, { RequireAdmin } from "../components/AdminLogin";

const adminRoutes = createRoutesFromElements(
  <>
    <Route path="/adminlogin" element={<AdminLogin />} />
    <Route path="/admin-login" element={<AdminLogin />} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
  </>,
);

export default adminRoutes;
