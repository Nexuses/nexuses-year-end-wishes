import { isAdminRequest } from "../_lib/auth.js";
import { wishesCollection } from "../_lib/db.js";
import { applyCommonHeaders } from "../_lib/http.js";
import { publicWish } from "../_lib/wishes.js";

export default async function handler(req, res) {
  applyCommonHeaders(res);
  if (!isAdminRequest(req)) {
    res.status(401).json({ error: "Admin access required." });
    return;
  }
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: "Use GET." });
    return;
  }

  try {
    const wishes = await wishesCollection();
    const docs = await wishes
      .find({}, { projection: { _id: 0, id: 1, text: 1, author: 1, createdAt: 1 } })
      .sort({ createdAt: 1 })
      .toArray();
    const payload = {
      exportedAt: new Date().toISOString(),
      count: docs.length,
      wishes: docs.map(publicWish),
    };
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="year-end-wishes.json"');
    res.status(200).send(JSON.stringify(payload, null, 2));
  } catch (err) {
    console.error("admin export error", err?.message || err);
    res.status(500).json({ error: "Could not export wishes." });
  }
}
