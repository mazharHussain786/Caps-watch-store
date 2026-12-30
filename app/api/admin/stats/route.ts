import { requireAdminApi, unauthorized } from "@/lib/admin";
import { countOrders } from "@/lib/orders";
import { getAdminStats } from "@/lib/store";

export async function GET() {
  if (!(await requireAdminApi())) return unauthorized();
  const [stats, orderCount] = await Promise.all([
    getAdminStats(),
    countOrders(),
  ]);
  return Response.json({ ...stats, orderCount });
}
