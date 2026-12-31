import { api } from "../api/api.js";
import { clearJourneyGender } from "./journey";

export const USE_MOCK = true; // Login/forgot/google/logout are still mocked; register uses the backend.
export const MOCK = { email: "demo@lemoravanam.com", password: "Demo@1234" };
const SESSION_KEY = "lemora:user-session";

export async function registerUser(payload = {}) {
  const consents = payload.consents || {};
  return api.post("/auth/register", {
    full_name: String(payload.full_name ?? payload.name ?? "").trim(),
    phone: String(payload.phone ?? "").trim(),
    email: String(payload.email ?? "").trim().toLowerCase(),
    password: String(payload.password ?? ""),
    consents: {
      terms: Boolean(consents.terms ?? true),
      privacy: Boolean(consents.privacy ?? true),
      ...(typeof consents.whatsapp === "boolean" ? { whatsapp: consents.whatsapp } : {}),
    },
  });
}

export async function callApi(path, body) {
  if (path === "/register") return registerUser(body);
  if (USE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 250));
    if (path === "/login" && (body.email !== MOCK.email || body.password !== MOCK.password))
      throw new Error("Invalid email or password.");
    return;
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

export function markSignedIn() {
  try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* storage can be unavailable */ }
}

export function isSignedIn() {
  try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; }
}

export async function signOut() {
  // Revoke the server cookie before leaving when a backend is enabled.
  await callApi("/logout", {});
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* storage can be unavailable */ }
  clearJourneyGender();
}
