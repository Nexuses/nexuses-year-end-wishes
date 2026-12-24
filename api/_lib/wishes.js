const MAX_TEXT = 220;
const MAX_AUTHOR = 40;
const ID_RE = /^[a-zA-Z0-9_-]{6,64}$/;

export function publicWish(doc) {
  return {
    id: String(doc.id),
    text: String(doc.text),
    author: String(doc.author || "Anonymous"),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
  };
}

export function parseWishInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Send a JSON wish." };
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) return { error: "Write a wish first." };
  if (text.length > MAX_TEXT) return { error: "That wish is too long." };

  let author = typeof body.author === "string" ? body.author.trim() : "";
  if (!author || author.toLowerCase() === "anonymous") {
    author = "Anonymous";
  }
  if (author.length > MAX_AUTHOR) {
    author = author.slice(0, MAX_AUTHOR);
  }

  let id = typeof body.id === "string" ? body.id.trim() : "";
  if (id && !ID_RE.test(id)) {
    return { error: "That wish could not be saved." };
  }
  if (!id) {
    id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }

  let createdAt = new Date();
  if (typeof body.createdAt === "number" && Number.isFinite(body.createdAt)) {
    const fromClient = new Date(body.createdAt);
    if (!Number.isNaN(fromClient.getTime())) createdAt = fromClient;
  } else if (typeof body.createdAt === "string" && body.createdAt.trim()) {
    const fromClient = new Date(body.createdAt);
    if (!Number.isNaN(fromClient.getTime())) createdAt = fromClient;
  }

  return {
    wish: { id, text, author, createdAt },
  };
}
