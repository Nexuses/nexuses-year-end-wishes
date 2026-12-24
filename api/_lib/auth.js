import crypto from "node:crypto";

const COOKIE = "wishes_admin";

export function getAdminSecret() {
  return process.env.ADMIN_SECRET || "";
}

export function secretsMatch(given, expected) {
  const a = Buffer.from(String(given || ""), "utf8");
  const b = Buffer.from(String(expected || ""), "utf8");
  if (!expected || a.length !== b.length) {
    crypto.timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function adminCookieHeader(secret, { secure = true } = {}) {
  const token = crypto.createHmac("sha256", secret).update("wishes-admin").digest("hex");
  const parts = [
    `${COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=43200",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearAdminCookieHeader({ secure = true } = {}) {
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function readCookie(header, name) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return "";
}

export function isAdminRequest(req) {
  const secret = getAdminSecret();
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update("wishes-admin").digest("hex");
  const cookieHeader = req.headers?.cookie || req.headers?.get?.("cookie") || "";
  const got = readCookie(cookieHeader, COOKIE);
  const auth = req.headers?.authorization || req.headers?.get?.("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  return secretsMatch(got, expected) || secretsMatch(bearer, secret);
}

export function hashIp(ip, secret) {
  return crypto.createHmac("sha256", secret || "wishes").update(String(ip || "unknown")).digest("hex");
}
