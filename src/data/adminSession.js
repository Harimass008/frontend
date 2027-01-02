const LEGACY_ADMIN_KEY = "lv_admin_auth";

async function adminRequest(path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }
  const isJson = (response.headers.get("content-type") || "").includes("application/json");
  const data = await response.json().catch(() => ({}));
  if (!isJson) {
    throw new Error("Authentication service is not available right now.");
  }
  if (!response.ok) {
    const fallback = response.status === 401 ? "Invalid username or password." : "Something went wrong. Please try again.";
    const message = typeof data?.message === "string" && data.message.trim() ? data.message : fallback;
    throw new Error(message);
  }
  return data;
}

export function loginAdmin({ username, password }) {
  return adminRequest("/admin/login", { username, password });
}

export async function checkAdminSession() {
  try {
    const response = await fetch("/api/admin/session", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return false;
    const data = await response.json().catch(() => ({}));
    return data?.authenticated === true;
  } catch {
    return false;
  }
}

export async function logoutAdmin() {
  try {
    await adminRequest("/admin/logout", {});
  } finally {
    try { sessionStorage.removeItem(LEGACY_ADMIN_KEY); } catch { /* ignore */ }
  }
}
