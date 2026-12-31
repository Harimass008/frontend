const env = import.meta.env ?? {};

// .env has BACKEND_URL. Vite only exposes VITE_* to the browser by default,
// so keep the current backend URL as a fallback when only BACKEND_URL is set.
const configuredBaseUrl =
  env.VITE_BACKEND_URL ||
  env.VITE_API_URL ||
  env.BACKEND_URL ||
  "https://api-test.lunai.in/api/v1";

export const BACKEND_URL = String(configuredBaseUrl).trim().replace(/\/+$/, "");

function resolveBaseUrl() {
  // In local dev, use the Vite proxy so the browser never hits the backend
  // cross-origin (the API server does not return CORS headers).
  if (env.DEV && typeof window !== "undefined" && /^https?:\/\//i.test(BACKEND_URL)) {
    try {
      const path = new URL(BACKEND_URL).pathname.replace(/\/+$/, "");
      if (path) return path;
    } catch {
      /* fall back to the configured absolute URL */
    }
  }
  return BACKEND_URL;
}

export const BASE_URL = resolveBaseUrl();

function getToken() {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  } catch {
    return null;
  }
}

function buildUrl(path, params) {
  const value = String(path ?? "");
  let url = /^https?:\/\//i.test(value)
    ? value
    : `${BASE_URL}/${value.replace(/^\/+/, "")}`;

  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val === undefined || val === null) return;
      if (Array.isArray(val)) {
        val.forEach((item) => {
          if (item !== undefined && item !== null) query.append(key, String(item));
        });
      } else {
        query.append(key, String(val));
      }
    });
    const qs = query.toString();
    if (qs) url += `${url.includes("?") ? "&" : "?"}${qs}`;
  }

  return url;
}

function getErrorMessage(data, res) {
  if (data && typeof data === "object") {
    const detail = data.message ?? data.error ?? data.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
    if (Array.isArray(detail) && detail.length) {
      const messages = detail
        .map((item) => {
          if (typeof item === "string") return item;
          const msg = item?.msg ?? item?.message;
          return typeof msg === "string" ? msg.replace(/^Value error,\s*/i, "") : "";
        })
        .filter(Boolean);
      if (messages.length) return messages.join(". ");
    }
  }
  if (typeof data === "string" && data.trim() && !/^</.test(data.trim())) return data.trim();
  return `Request failed (${res.status}${res.statusText ? ` ${res.statusText}` : ""})`;
}

export async function request(
  path,
  { method = "GET", body, params, headers, credentials = "include", ...options } = {},
) {
  const token = getToken();
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const isUrlEncoded = typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams;
  const isBlob = typeof Blob !== "undefined" && body instanceof Blob;
  const isRaw = typeof body === "string" || isForm || isUrlEncoded || isBlob;
  const isJson = body !== undefined && body !== null && !isRaw;

  const requestHeaders = new Headers(headers);
  if (isJson && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers: requestHeaders,
      credentials,
      body: body === undefined || body === null ? undefined : isJson ? JSON.stringify(body) : body,
      ...options,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new Error("Cannot reach the server. Please check your connection and try again.");
  }

  const text = res.status === 204 ? "" : await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const error = new Error(getErrorMessage(data, res));
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  request,
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};

export default api;
