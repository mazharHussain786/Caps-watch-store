import { requireAdminApi, unauthorized } from "@/lib/admin";
import { listAdminOrders } from "@/lib/orders";

export async function GET(request: Request) {
  if (!(await requireAdminApi())) return unauthorized();

  const url = new URL(request.url);
  const data = await listAdminOrders({
    q: url.searchParams.get("q") ?? "",
    page: Number(url.searchParams.get("page") ?? "1"),
    pageSize: Number(url.searchParams.get("limit") ?? "8"),
  });

  return Response.json(data);
}
