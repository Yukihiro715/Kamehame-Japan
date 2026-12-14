import { recoverEmail } from "@/lib/email-recovery";

export async function POST(request: Request) {
  try {
    const { env } = await import("cloudflare:workers");
    return await recoverEmail(request, env);
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
