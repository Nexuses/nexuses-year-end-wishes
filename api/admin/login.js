import { adminCookieHeader, getAdminSecret, secretsMatch } from "../_lib/auth.js";
import { applyCommonHeaders, readJson } from "../_lib/http.js";

export default async function handler(req, res) {
  applyCommonHeaders(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Use POST." });
    return;
  }

  const secret = getAdminSecret();
  if (!secret) {
    res.status(500).json({ error: "Admin access is not configured." });
    return;
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    res.status(400).json({ error: "Enter the admin code." });
    return;
  }

  if (!secretsMatch(body?.code, secret)) {
    res.status(401).json({ error: "That code is not valid." });
    return;
  }

  const secure = String(req.headers["x-forwarded-proto"] || "").includes("https");
  res.setHeader("Set-Cookie", adminCookieHeader(secret, { secure }));
  res.status(200).json({ ok: true });
}
