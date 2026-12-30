import { requireAdminApi, unauthorized } from "@/lib/admin";
import { saveCategory } from "@/lib/catalog-write";
import { getAdminCategoryOptions, listAdminCategories } from "@/lib/store";

export async function GET(request: Request) {
  if (!(await requireAdminApi())) return unauthorized();

  const url = new URL(request.url);
  if (url.searchParams.get("all") === "1") {
    return Response.json({ items: await getAdminCategoryOptions() });
  }

  const data = await listAdminCategories({
    q: url.searchParams.get("q") ?? "",
    page: Number(url.searchParams.get("page") ?? "1"),
    pageSize: Number(url.searchParams.get("limit") ?? "8"),
  });

  return Response.json(data);
}

export async function POST(request: Request) {
  if (!(await requireAdminApi())) return unauthorized();

  const result = await saveCategory(await request.formData());
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json({ ok: true });
}
