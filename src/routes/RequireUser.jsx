import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { checkUserSession } from "../data/auth";

export default function RequireUser() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    checkUserSession().then((ok) => {
      if (active) setStatus(ok ? "allowed" : "denied");
    });
    return () => { active = false; };
  }, []);

  if (status === "checking") return null;
  return status === "allowed" ? <Outlet /> : <Navigate to="/user" replace />;
}
