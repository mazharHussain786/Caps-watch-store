import { ensureSeed, getProducts } from "@/lib/store";

export async function GET() {
  try {
    await ensureSeed();
    const products = await getProducts();
    return Response.json({ products });
  } catch (error) {
    console.error("Failed to load products:", error);
    return Response.json({ error: "Could not load products" }, { status: 500 });
  }
}
