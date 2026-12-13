// Jembatan login ke Kampus TKA: https://pakartka.com/ke-kampus?ke=/belajar/...
// Belum login → /masuk (lalu kembali ke sini). Sudah login & akun aktif → token
// sekali pakai → redirect ke <KAMPUS_URL>/auth/pakar. Nonaktif bila env kosong.

import { NextResponse, type NextRequest } from "next/server";
import { createKampusToken, kampusLoginUrl } from "@/lib/kampus-sso";
import { safeRedirectPath } from "@/lib/redirect";
import { requireUser } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const kampusUrl = process.env.KAMPUS_URL?.trim();
  const secret = process.env.KAMPUS_SSO_SECRET?.trim();
  if (!kampusUrl || !secret) return new NextResponse("Not found", { status: 404 });

  const ke = safeRedirectPath(request.nextUrl.searchParams.get("ke"), "/belajar");
  const session = await requireUser(`/ke-kampus?ke=${encodeURIComponent(ke)}`);
  const token = createKampusToken(
    { id: session.user.id, name: session.user.name, jenjang: session.user.jenjang },
    secret,
  );
  const response = NextResponse.redirect(kampusLoginUrl(kampusUrl, token, ke), 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
