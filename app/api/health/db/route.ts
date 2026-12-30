import { pingMongo } from "@/lib/mongodb";

export async function GET() {
  try {
    const result = await pingMongo();
    return Response.json(result);
  } catch (error) {
    console.error("MongoDB health check failed:", error);
    return Response.json(
      { ok: false, error: "MongoDB connection failed" },
      { status: 500 },
    );
  }
}
