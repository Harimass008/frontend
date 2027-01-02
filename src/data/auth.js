import { clearJourneyGender } from "./journey";

export const USE_MOCK = true; // Forgot-password and Google test mode stay mocked; session auth is server-verified.
export const MOCK = { email: "demo@lemoravanam.com", password: "Demo@1234" };
const LEGACY_SESSION_KEY = "lemora:user-session";

async function authRequest(path, { body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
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
    const fallback = response.status === 401 ? "Invalid email or password." : "Something went wrong. Please try again.";
    const message = typeof data?.message === "string" && data.message.trim() ? data.message : fallback;
    throw new Error(message);
  }
  return data;
}

export async function registerUser(payload = {}) {
  const consents = payload.consents || {};
  return authRequest("/auth/register", {
    body: {
      full_name: String(payload.full_name ?? payload.name ?? "").trim(),
      phone: String(payload.phone ?? "").trim(),
      email: String(payload.email ?? "").trim().toLowerCase(),
      password: String(payload.password ?? ""),
      consents: {
        terms: Boolean(consents.terms ?? true),
        privacy: Boolean(consents.privacy ?? true),
        ...(typeof consents.whatsapp === "boolean" ? { whatsapp: consents.whatsapp } : {}),
      },
    },
  });
}

export async function callApi(path, body) {
  if (path === "/register") return registerUser(body);
  if (USE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 250));
    if (path === "/forgot-password") return { ok: true };
    throw new Error("This action is not available right now.");
  }
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || (response.status === 401 ? "Invalid email or password." : "Something went wrong. Please try again."));
  }
}

export function loginUser({ email, password, remember = false }) {
  return authRequest("/auth/login", { body: { email, password, remember } });
}

export function loginWithGoogle({ credential, remember = false }) {
  return authRequest("/auth/google", { body: { credential, remember } });
}

export async function checkUserSession() {
  try {
    const response = await fetch("/api/auth/session", {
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

export async function signOut() {
  try {
    await authRequest("/auth/logout", { body: {} });
  } finally {
    try { sessionStorage.removeItem(LEGACY_SESSION_KEY); } catch { /* storage can be unavailable */ }
    clearJourneyGender();
  }
}
