import { requireAdminApi, unauthorized } from "@/lib/admin";
import {
  getAvailableNavPages,
  getLiveNavItems,
  updateNavItems,
} from "@/lib/navbar";
import { getLiveStoreSettings, updateStoreSettings } from "@/lib/settings";
import type { NavItem } from "@/lib/types";

export async function GET() {
  if (!(await requireAdminApi())) return unauthorized();
  const [settings, navItems, availableNavPages] = await Promise.all([
    getLiveStoreSettings(),
    getLiveNavItems(),
    getAvailableNavPages(),
  ]);
  return Response.json({ ...settings, navItems, availableNavPages });
}

export async function PATCH(request: Request) {
  if (!(await requireAdminApi())) return unauthorized();

  const body = (await request.json()) as {
    name?: string;
    address?: string;
    codText?: string;
    deliveryCharges?: number;
    navItems?: NavItem[];
  };

  const hasStoreUpdate =
    typeof body.name === "string" ||
    typeof body.address === "string" ||
    typeof body.codText === "string" ||
    typeof body.deliveryCharges === "number";

  if (hasStoreUpdate) {
    const result = await updateStoreSettings({
      name: body.name,
      address: body.address,
      codText: body.codText,
      deliveryCharges: body.deliveryCharges,
    });
    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
  }

  if (Array.isArray(body.navItems)) {
    const result = await updateNavItems(body.navItems);
    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
    const [settings, availableNavPages] = await Promise.all([
      getLiveStoreSettings(),
      getAvailableNavPages(),
    ]);
    return Response.json({
      ...settings,
      navItems: result.navItems,
      availableNavPages,
    });
  }

  if (hasStoreUpdate) {
    const settings = await getLiveStoreSettings();
    return Response.json(settings);
  }

  return Response.json({ error: "Nothing to update." }, { status: 400 });
}
