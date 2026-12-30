import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import { EJSON } from "bson";

const uri = process.env.MONGODB_URI;
const preferredDb = process.env.MONGODB_DB || "rida";

if (!uri) {
  throw new Error("Missing MONGODB_URI");
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.join(process.cwd(), "backups", `dump-${stamp}`);

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
await client.connect();

try {
  await mkdir(outDir, { recursive: true });

  let dbNames = [preferredDb];
  try {
    const listed = await client.db().admin().listDatabases();
    dbNames = listed.databases
      .map((entry) => entry.name)
      .filter((name) => !["admin", "local", "config"].includes(name));
    if (!dbNames.includes(preferredDb)) dbNames.unshift(preferredDb);
  } catch {
    dbNames = [preferredDb];
  }

  const summary = [];

  for (const dbName of dbNames) {
    const db = client.db(dbName);
    const collections = await db.listCollections().toArray();
    const dbDir = path.join(outDir, dbName);
    await mkdir(dbDir, { recursive: true });

    for (const collection of collections) {
      const docs = await db.collection(collection.name).find().toArray();
      const file = path.join(dbDir, `${collection.name}.json`);
      await writeFile(file, EJSON.stringify(docs, { relaxed: false }, 2));
      summary.push({
        db: dbName,
        collection: collection.name,
        count: docs.length,
      });
    }
  }

  await writeFile(
    path.join(outDir, "summary.json"),
    JSON.stringify({ createdAt: new Date().toISOString(), summary }, null, 2),
  );

  console.log(JSON.stringify({ outDir, summary }, null, 2));
} finally {
  await client.close();
}
