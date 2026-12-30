import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";
import { seedCategories, seedProducts } from "../lib/seed-data.ts";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "rida";

if (!uri) {
  throw new Error("Missing MONGODB_URI");
}

const descriptions = {
  "Soft Caps":
    "Lightweight cotton namaz topi for daily salah. Soft on the head, easy to fold, and comfortable through long prayers.",
  "Hard Caps":
    "Structured prayer cap that holds its shape for Jummah and formal wear. Clean finish with a firm, refined look.",
  "Summer Mesh":
    "Breathable jali namaz topi for warm weather. Light, airy, and made for daily use in Pakistan’s heat.",
  Embroidered:
    "Gift-ready embroidered prayer cap with neat stitch work. Suitable for Jummah, Eid, and special occasions.",
  "Imama Caps":
    "Classic imama wrap for Jummah and special occasions. Soft fabric with a neat, formal finish.",
};

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
await client.connect();

try {
  const db = client.db(dbName);
  const categories = db.collection("categories");
  const products = db.collection("products");
  const users = db.collection("users");
  const settings = db.collection("settings");
  const now = new Date();

  await categories.createIndex({ slug: 1 }, { unique: true });
  await products.createIndex({ slug: 1 }, { unique: true });
  await users.createIndex({ email: 1 }, { unique: true });

  const categoryCount = await categories.countDocuments();
  if (categoryCount === 0) {
    await categories.insertMany(
      seedCategories.map((category) => ({
        ...category,
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  const productCount = await products.countDocuments();
  if (productCount === 0) {
    const categoryMap = new Map(
      seedCategories.map((category) => [category.slug, category.name]),
    );

    await products.insertMany(
      seedProducts.map((product) => ({
        slug: product.slug,
        name: product.name,
        categorySlug: product.categorySlug,
        price: product.price,
        compareAt: product.compareAt,
        badge: product.badge,
        colors: product.colors,
        images: product.images,
        description:
          descriptions[categoryMap.get(product.categorySlug)] ??
          "Premium namaz topi made for daily salah, Jummah, and gifting across Pakistan.",
        colorfulBg: product.colorfulBg,
        featured: Boolean(product.featured),
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  const userCount = await users.countDocuments();
  if (userCount === 0) {
    await users.insertMany([
      {
        name: "Admin",
        email: "admin@rida.local",
        passwordHash: await bcrypt.hash("rida-admin", 10),
        role: "admin",
        createdAt: now,
      },
      {
        name: "Customer",
        email: "user@rida.local",
        passwordHash: await bcrypt.hash("rida-user", 10),
        role: "user",
        createdAt: now,
      },
    ]);
  }

  await settings.updateOne(
    { _id: "store" },
    {
      $setOnInsert: {
        name: "Rida",
        address: "Karachi · Lahore · Islamabad",
        codText: "Cash on delivery",
        deliveryCharges: 0,
        updatedAt: now,
      },
    },
    { upsert: true },
  );

  console.log(
    JSON.stringify({
      db: dbName,
      categories: await categories.countDocuments(),
      products: await products.countDocuments(),
      users: await users.countDocuments(),
      settings: await settings.countDocuments(),
    }),
  );
} finally {
  await client.close();
}
