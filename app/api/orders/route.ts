import { createOrder } from "@/lib/orders";
import type { CartOrderItem } from "@/lib/cart";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      city?: string;
      address?: string;
      items?: CartOrderItem[];
    };

    const result = await createOrder({
      name: String(body.name ?? ""),
      phone: String(body.phone ?? ""),
      city: String(body.city ?? ""),
      address: String(body.address ?? ""),
      items: Array.isArray(body.items) ? body.items : [],
    });

    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }

    return Response.json({ order: result.order });
  } catch (error) {
    console.error("Failed to place order:", error);
    return Response.json({ error: "Could not place order." }, { status: 500 });
  }
}
