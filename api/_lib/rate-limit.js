import { getDb } from "./db.js";
import { hashIp } from "./auth.js";

// Many employees can share one office IP, so the POST cap is high.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_POSTS = 250;

export async function allowWishPost(ip) {
  const db = await getDb();
  const col = db.collection("post_limits");
  const key = hashIp(ip, process.env.ADMIN_SECRET);
  const now = Date.now();
  const windowStart = new Date(now - WINDOW_MS);

  await col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => {});

  const existing = await col.findOne({ key });
  if (!existing || existing.windowStart < windowStart) {
    await col.updateOne(
      { key },
      { $set: { key, count: 1, windowStart: new Date(now), expiresAt: new Date(now + WINDOW_MS) } },
      { upsert: true }
    );
    return true;
  }
  if (existing.count >= MAX_POSTS) return false;
  await col.updateOne({ key }, { $inc: { count: 1 } });
  return true;
}
