import crypto from "node:crypto";

const USER_COOKIE = "lv_user_session";
const ADMIN_COOKIE = "lv_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SHORT_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const DEFAULT_BACKEND_URL = "https://api-test.lunai.in/api/v1";

function isProduction(env) {
  return env.NODE_ENV === "production" || env.VERCEL_ENV === "production";
}

function secretKey(env) {
  const configured = String(env.AUTH_SECRET ?? "").trim();
  if (configured) return configured;
  if (isProduction(env)) throw new Error("AUTH_SECRET is not configured.");
  if (!globalThis.__lvDevAuthSecret) {
    globalThis.__lvDevAuthSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__lvDevAuthSecret;
}

function b64(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signToken(payload, env) {
  const body = b64(payload);
  const signature = crypto.createHmac("sha256", secretKey(env)).update(body).digest("base64url");
  return `${body}.${signature}`;
}

function verifyToken(token, role, env) {
  if (typeof token !== "string" || !token) return null;
  const segments = token.split(".");
  if (segments.length !== 2) return null;
  const [body, signature] = segments;
  const expected = crypto.createHmac("sha256", secretKey(env)).update(body).digest("base64url");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || payload.role !== role) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function safeEqual(left, right) {
  const a = crypto.createHash("sha256").update(String(left)).digest();
  const b = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(a, b);
}

function getCookie(header, name) {
  if (typeof header !== "string" || !header) return "";
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    const raw = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return "";
}

function cookieHeader(name, value, { secure = false, maxAgeSeconds } = {}) {
  const parts = [`${name}=${value}`, "Path=/", "HttpOnly", "SameSite=Strict"];
  if (typeof maxAgeSeconds === "number") parts.push(`Max-Age=${maxAgeSeconds}`);
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function clearCookieHeader(name, secure) {
  return `${cookieHeader(name, "", { secure, maxAgeSeconds: 0 })}; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

function json(status, body, setCookies = []) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (setCookies.length) headers["Set-Cookie"] = setCookies;
  return { status, headers, body };
}

function userCredentials(env) {
  return {
    email: String(env.DEMO_USER_EMAIL || "demo@lemoravanam.com").trim().toLowerCase(),
    password: String(env.DEMO_USER_PASSWORD || "Demo@1234"),
    name: "Demo Member",
  };
}

function adminCredentials(env) {
  return {
    username: String(env.ADMIN_USERNAME || "admin"),
    password: String(env.ADMIN_PASSWORD || "admin123"),
  };
}

function backendUrl(env) {
  const raw = env.VITE_BACKEND_URL || env.VITE_API_URL || env.BACKEND_URL || DEFAULT_BACKEND_URL;
  return String(raw).trim().replace(/\/+$/, "");
}

function issueSession({ role, subject, remember, secure, env, name }) {
  const ttl = remember ? SESSION_TTL_MS : SHORT_SESSION_TTL_MS;
  const now = Date.now();
  const token = signToken({ role, sub: subject, iat: now, exp: now + ttl }, env);
  const maxAgeSeconds = remember ? Math.floor(ttl / 1000) : undefined;
  return cookieHeader(name, token, { secure, maxAgeSeconds });
}

function withErrors(handler) {
  return (request) => Promise.resolve()
    .then(() => handler(request))
    .catch((error) => {
      const message = error?.message === "AUTH_SECRET is not configured."
        ? "Authentication service is not configured. Set AUTH_SECRET in the deployment environment and redeploy."
        : "Something went wrong. Please try again.";
      return json(500, { message });
    });
}

export const userLogin = withErrors(({ method, body = {}, secure, env }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const expected = userCredentials(env);
  if (!email || !password || !safeEqual(email, expected.email) || !safeEqual(password, expected.password)) {
    return json(401, { message: "Invalid email or password." });
  }
  const cookie = issueSession({
    role: "user",
    subject: expected.email,
    remember: Boolean(body.remember),
    secure,
    env,
    name: USER_COOKIE,
  });
  return json(200, { ok: true, user: { email: expected.email, name: expected.name } }, [cookie]);
});

export const userSession = withErrors(({ method, cookie, env }) => {
  if (method !== "GET") return json(405, { message: "Method not allowed." });
  const payload = verifyToken(getCookie(cookie, USER_COOKIE), "user", env);
  if (!payload) return json(401, { authenticated: false });
  return json(200, { authenticated: true, user: { email: payload.sub, name: userCredentials(env).name } });
});

export const userLogout = withErrors(({ method, secure }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });
  return json(200, { ok: true }, [clearCookieHeader(USER_COOKIE, secure)]);
});

export const userGoogle = withErrors(({ method, body = {}, secure, env }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });
  const credential = String(body.credential ?? "");
  if (credential !== "mock-credential" || isProduction(env)) {
    return json(401, { message: "Google sign-in could not be verified." });
  }
  const expected = userCredentials(env);
  const cookie = issueSession({
    role: "user",
    subject: expected.email,
    remember: Boolean(body.remember),
    secure,
    env,
    name: USER_COOKIE,
  });
  return json(200, { ok: true, user: { email: expected.email, name: expected.name } }, [cookie]);
});

export const userRegister = withErrors(async ({ method, body = {}, secure, env }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });

  let response;
  try {
    response = await fetch(`${backendUrl(env)}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return json(502, { message: "Cannot reach the server. Please try again." });
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    const message = data && typeof data === "object"
      ? data.message || data.error || data.detail
      : null;
    return json(response.status, {
      message: typeof message === "string" && message.trim() ? message : "Something went wrong. Please try again.",
    });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email) return json(200, data ?? { ok: true });
  const cookie = issueSession({
    role: "user",
    subject: email,
    remember: Boolean(body.remember),
    secure,
    env,
    name: USER_COOKIE,
  });
  return json(200, data ?? { ok: true }, [cookie]);
});

export const adminLogin = withErrors(({ method, body = {}, secure, env }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");
  const expected = adminCredentials(env);
  if (!username || !password || !safeEqual(username, expected.username) || !safeEqual(password, expected.password)) {
    return json(401, { message: "Invalid username or password." });
  }
  const cookie = issueSession({
    role: "admin",
    subject: expected.username,
    remember: false,
    secure,
    env,
    name: ADMIN_COOKIE,
  });
  return json(200, { ok: true, admin: { username: expected.username } }, [cookie]);
});

export const adminSession = withErrors(({ method, cookie, env }) => {
  if (method !== "GET") return json(405, { message: "Method not allowed." });
  const payload = verifyToken(getCookie(cookie, ADMIN_COOKIE), "admin", env);
  if (!payload) return json(401, { authenticated: false });
  return json(200, { authenticated: true, admin: { username: payload.sub } });
});

export const adminLogout = withErrors(({ method, secure }) => {
  if (method !== "POST") return json(405, { message: "Method not allowed." });
  return json(200, { ok: true }, [clearCookieHeader(ADMIN_COOKIE, secure)]);
});

export const authHandlers = {
  "/api/auth/login": userLogin,
  "/api/auth/logout": userLogout,
  "/api/auth/session": userSession,
  "/api/auth/google": userGoogle,
  "/api/auth/register": userRegister,
  "/api/admin/login": adminLogin,
  "/api/admin/logout": adminLogout,
  "/api/admin/session": adminSession,
};
