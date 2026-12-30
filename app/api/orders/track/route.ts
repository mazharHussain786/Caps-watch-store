import { trackOrders } from "@/lib/orders";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";

  if (!query.trim()) {
    return Response.json(
      { error: "Enter an order ID or phone number." },
      { status: 400 },
    );
  }

  const orders = await trackOrders(query);
  return Response.json({ orders });
}
