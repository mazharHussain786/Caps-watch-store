import { requireAdminApi, unauthorized } from "@/lib/admin";
import { removeCategoryById, saveCategory } from "@/lib/catalog-write";
import { getCategoryById } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const category = await getCategoryById(id);
  if (!category) {
    return Response.json({ error: "Category not found." }, { status: 404 });
  }

  return Response.json({ category });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const result = await saveCategory(await request.formData(), id);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const result = await removeCategoryById(id);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json({ ok: true });
}
