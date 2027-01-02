import { authHandlers } from "./authCore.js";

export function createAuthHandler(path) {
  const handler = authHandlers[path];
  return async function authHandler(req, res) {
    if (!handler) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ message: "Not found." }));
      return;
    }

    let body = req.body;
    if (typeof body === "string" || Buffer.isBuffer(body)) {
      try {
        body = JSON.parse(String(body));
      } catch {
        body = {};
      }
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) body = {};

    const proto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
    const secure = proto === "https";
    const result = await handler({
      method: req.method,
      cookie: req.headers?.cookie || "",
      body,
      secure,
      env: process.env,
    });

    res.statusCode = result.status;
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
    res.end(JSON.stringify(result.body));
  };
}
