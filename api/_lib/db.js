import { MongoClient } from "mongodb";

let clientPromise;

export function getDbName() {
  return process.env.MONGODB_DB || "year_end_wishes";
}

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  if (!clientPromise) {
    // Serverless-friendly pool: this event is a short burst of small reads/writes.
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 20000,
      serverSelectionTimeoutMS: 5000,
    });
    clientPromise = client.connect();
  }
  const client = await clientPromise;
  return client.db(getDbName());
}

export async function wishesCollection() {
  const db = await getDb();
  return db.collection("wishes");
}
