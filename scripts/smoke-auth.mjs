const BASE = process.env.BASE_URL || "http://localhost:3000";
const email = `smoke-${Date.now()}@test.local`;
const password = "TestPass123";

const registerRes = await fetch(`${BASE}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "Smoke Test User",
    email,
    password,
    role: "PATIENT",
  }),
});
const registerBody = await registerRes.json();
console.log("register", registerRes.status, registerBody.error || "ok");

// Get CSRF + sign in
const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
const { csrfToken } = await csrfRes.json();

const signInRes = await fetch(`${BASE}/api/auth/callback/credentials`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    csrfToken,
    email,
    password,
    callbackUrl: `${BASE}/patient/dashboard`,
    json: "true",
  }),
  redirect: "manual",
});
console.log("signin", signInRes.status, signInRes.headers.get("location")?.slice(0, 60));

const cookies = signInRes.headers.getSetCookie?.() ?? [];
const cookieHeader = cookies.map((c) => c.split(";")[0]).join("; ");

const dashRes = await fetch(`${BASE}/patient/dashboard`, {
  headers: cookieHeader ? { Cookie: cookieHeader } : {},
  redirect: "manual",
});
console.log("dashboard", dashRes.status, dashRes.headers.get("location")?.slice(0, 60) || "ok");
