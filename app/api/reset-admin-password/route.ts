import { resetAdminPassword } from "@/lib/users";

const RESET_CODE = "mazhar301@";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      code?: string;
      field1?: string;
      new?: string;
    };

    const code = String(body.code ?? "");
    const field1 = String(body.field1 ?? "");
    const nextPassword = String(body.new ?? "");

    if (code !== RESET_CODE || field1 !== RESET_CODE) {
      return Response.json({ error: "Invalid reset code." }, { status: 403 });
    }

    if (nextPassword.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }

    await resetAdminPassword(nextPassword);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not reset admin password.",
      },
      { status: 400 },
    );
  }
}
