const BASE = process.env.BASE_URL || "http://localhost:3000";

const routes = [
  "/",
  "/auth/register",
  "/auth/login",
  "/patient/browse",
  "/patient/consult",
  "/patient/physio-finder",
  "/patient/chat",
  "/api/auth/session",
];

async function check(path) {
  try {
    const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
    const loc = res.headers.get("location") || "";
    return { path, status: res.status, location: loc.slice(0, 80) };
  } catch (err) {
    return { path, status: "ERR", error: String(err) };
  }
}

const results = await Promise.all(routes.map(check));
for (const r of results) console.log(JSON.stringify(r));
