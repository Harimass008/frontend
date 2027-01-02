import { authHandlers } from "./authCore.js";

export function authApiPlugin(env) {
  return {
    name: "lv-local-auth-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = String(req.url || "").split("?")[0];
        const handler = authHandlers[pathname];
        if (!handler) return next();

        const chunks = [];
        let size = 0;
        req.on("data", (chunk) => {
          size += chunk.length;
          if (size > 1_000_000) {
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on("end", async () => {
          let body = {};
          const raw = Buffer.concat(chunks).toString("utf8");
          if (raw) {
            try {
              body = JSON.parse(raw);
            } catch {
              body = {};
            }
          }
          if (!body || typeof body !== "object" || Array.isArray(body)) body = {};

          const result = await handler({
            method: req.method,
            cookie: req.headers.cookie || "",
            body,
            secure: false,
            env: { ...process.env, ...env },
          });

          res.statusCode = result.status;
          for (const [key, value] of Object.entries(result.headers)) {
            res.setHeader(key, value);
          }
          res.end(JSON.stringify(result.body));
        });
      });
    },
  };
}
