import { requireAdminApi, unauthorized } from "@/lib/admin";
import { getAdminOrder, isOrderStatus, updateOrderStatus } from "@/lib/orders";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) {
    return Response.json({ error: "Order not found." }, { status: 404 });
  }

  return Response.json({ order });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const body = (await request.json()) as { status?: string };
  const status = String(body.status ?? "");

  if (!isOrderStatus(status)) {
    return Response.json({ error: "Choose a valid status." }, { status: 400 });
  }

  const result = await updateOrderStatus(id, status);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 404 });
  }

  return Response.json({ order: result.order });
}
