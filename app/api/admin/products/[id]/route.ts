import { requireAdminApi, unauthorized } from "@/lib/admin";
import { removeProductById, saveProduct } from "@/lib/catalog-write";
import { getAdminProduct } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  return Response.json({ product });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi())) return unauthorized();

  const { id } = await params;
  const result = await saveProduct(await request.formData(), id);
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
  await removeProductById(id);
  return Response.json({ ok: true });
}
