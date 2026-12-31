import { Navigate, Outlet } from "react-router-dom";
import { isSignedIn } from "../data/auth";

export default function RequireUser() {
  return isSignedIn() ? <Outlet /> : <Navigate to="/user" replace />;
}
