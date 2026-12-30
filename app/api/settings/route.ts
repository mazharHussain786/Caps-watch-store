import { getLiveStoreSettings } from "@/lib/settings";

export async function GET() {
  return Response.json(await getLiveStoreSettings());
}
