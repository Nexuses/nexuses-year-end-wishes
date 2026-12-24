import "dotenv/config";
import compression from "compression";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import wishesHandler from "./api/wishes.js";
import loginHandler from "./api/admin/login.js";
import adminWishesHandler from "./api/admin/wishes.js";
import exportHandler from "./api/admin/export.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(compression());
app.use((req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});
app.use(express.json({ limit: "8kb" }));
app.use(express.static(path.join(__dirname, "public"), { index: "index.html", extensions: ["html"] }));

app.all("/api/wishes", (req, res) => wishesHandler(req, res));
app.post("/api/admin/login", (req, res) => loginHandler(req, res));
app.get("/api/admin/wishes", (req, res) => adminWishesHandler(req, res));
app.get("/api/admin/export", (req, res) => exportHandler(req, res));
app.get("/admin", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.listen(port, () => {
  console.log(`Wishing tree listening on http://localhost:${port}`);
});
