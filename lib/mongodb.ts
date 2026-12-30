import "server-only";

import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

function getMongoUri() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }

  return uri;
}

function getMongoDbName() {
  return process.env.MONGODB_DB || "rida";
}

function createClientPromise() {
  const client = new MongoClient(getMongoUri(), {
    serverSelectionTimeoutMS: 5000,
  });

  return client.connect().catch(async (error) => {
    globalForMongo._mongoClientPromise = undefined;
    await client.close().catch(() => undefined);
    throw error;
  });
}

export function getMongoClient() {
  if (!globalForMongo._mongoClientPromise) {
    globalForMongo._mongoClientPromise = createClientPromise();
  }

  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(getMongoDbName());
}

export async function pingMongo() {
  const client = await getMongoClient();
  await client.db("admin").command({ ping: 1 });

  return {
    ok: true as const,
    db: getMongoDbName(),
  };
}
