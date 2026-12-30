import "server-only";

import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import type { UserRole } from "@/lib/types";

type UserDoc = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
};

async function users() {
  const db = await getDb();
  return db.collection<UserDoc>("users");
}

export async function ensureUsers() {
  const collection = await users();
  await collection.createIndex({ email: 1 }, { unique: true });

  const count = await collection.countDocuments();
  if (count > 0) return;

  const now = new Date();
  await collection.insertMany([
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

export async function findUserByEmail(email: string) {
  await ensureUsers();
  const collection = await users();
  return collection.findOne({ email: email.toLowerCase().trim() });
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  await ensureUsers();
  const collection = await users();
  const email = input.email.toLowerCase().trim();

  if (await collection.findOne({ email })) {
    throw new Error("An account with this email already exists.");
  }

  await collection.insertOne({
    name: input.name.trim(),
    email,
    passwordHash: await bcrypt.hash(input.password, 10),
    role: "user",
    createdAt: new Date(),
  });
}

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) return null;

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function resetAdminPassword(password: string) {
  await ensureUsers();
  const collection = await users();
  const result = await collection.updateMany(
    { role: "admin" },
    { $set: { passwordHash: await bcrypt.hash(password, 10) } },
  );

  if (result.matchedCount === 0) {
    throw new Error("Admin account not found.");
  }
}
