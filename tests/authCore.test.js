import test from "node:test";
import assert from "node:assert/strict";
import { userLogin } from "../server/authCore.js";

test("production login reports the missing deployment secret clearly", async () => {
  const result = await userLogin({
    method: "POST",
    body: { email: "demo@lemoravanam.com", password: "Demo@1234" },
    env: { NODE_ENV: "production" },
  });

  assert.equal(result.status, 500);
  assert.match(result.body.message, /Set AUTH_SECRET in the deployment environment and redeploy/);
});

test("production login issues a session when AUTH_SECRET is configured", async () => {
  const result = await userLogin({
    method: "POST",
    body: { email: "demo@lemoravanam.com", password: "Demo@1234" },
    secure: true,
    env: { NODE_ENV: "production", AUTH_SECRET: "test-only-auth-secret" },
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.ok, true);
  assert.match(result.headers["Set-Cookie"][0], /Secure/);
});
