import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientCache: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var __mongoDbCache: Db | undefined;
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME ?? "onlinemanipalsecond";

if (!uri) {
  throw new Error(
    "[mongodb] Missing env var MONGODB_URI. Add it to .env.local in the project root."
  );
}

let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "production") {
  clientPromise = new MongoClient(uri).connect();
} else {
  if (!global.__mongoClientCache) {
    global.__mongoClientCache = new MongoClient(uri).connect();
  }
  clientPromise = global.__mongoClientCache;
}

export async function getDb(): Promise<Db> {
  if (global.__mongoDbCache) return global.__mongoDbCache;
  const client = await clientPromise;
  const db = client.db(dbName);
  if (process.env.NODE_ENV !== "production") global.__mongoDbCache = db;
  return db;
}

export { clientPromise, dbName };
