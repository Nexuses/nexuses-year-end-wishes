import { wishesCollection } from "./_lib/db.js";
import { parseWishInput, publicWish } from "./_lib/wishes.js";
import { allowWishPost } from "./_lib/rate-limit.js";
import { applyCommonHeaders, clientIp, readJson } from "./_lib/http.js";

export default async function handler(req, res) {
  applyCommonHeaders(res);

  try {
    if (req.method === "GET") {
      const wishes = await wishesCollection();
      const docs = await wishes
        .find({}, { projection: { _id: 0, id: 1, text: 1, author: 1, createdAt: 1 } })
        .sort({ createdAt: 1 })
        .toArray();
      res.status(200).json({
        message: "Hang a wish for 2027.",
        wishes: docs.map(publicWish),
      });
      return;
    }

    if (req.method === "POST") {
      const allowed = await allowWishPost(clientIp(req));
      if (!allowed) {
        res.status(429).json({ error: "Too many wishes from this network. Please wait a few minutes." });
        return;
      }

      let body;
      try {
        body = await readJson(req);
      } catch {
        res.status(400).json({ error: "Send a JSON wish." });
        return;
      }

      const parsed = parseWishInput(body);
      if (parsed.error) {
        res.status(400).json({ error: parsed.error });
        return;
      }

      const wishes = await wishesCollection();
      const existing = await wishes.findOne({ id: parsed.wish.id }, { projection: { _id: 1 } });
      if (existing) {
        res.status(200).json({ ok: true });
        return;
      }

      await wishes.insertOne({
        id: parsed.wish.id,
        text: parsed.wish.text,
        author: parsed.wish.author,
        createdAt: parsed.wish.createdAt,
      });
      res.status(201).json({ ok: true });
      return;
    }

    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Use GET or POST." });
  } catch (err) {
    console.error("wishes api error", err?.message || err);
    res.status(500).json({ error: "The wishes service is unavailable." });
  }
}
