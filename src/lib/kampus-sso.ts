// "Masuk dengan akun Pakar TKA" di Kampus TKA (kampus.pakartka.com, aplikasi terpisah).
// Pakar membuat token JWT HS256 berumur pendek yang ditandatangani KAMPUS_SSO_SECRET
// (rahasia bersama, sama persis di env kedua aplikasi), lalu mengarahkan browser ke
// <KAMPUS_URL>/auth/pakar?token=…&ke=…. Kampus memverifikasi tanda tangan, aud, iss,
// exp, dan menolak jti yang sudah dipakai. Tidak ada cookie yang dibagi antar-subdomain.
// Lihat DECISIONS 2026-12-13.

import { createHmac, randomBytes } from "node:crypto";
import { safeRedirectPath } from "@/lib/redirect";

export const KAMPUS_TOKEN_TTL_SECONDS = 120;
export const KAMPUS_TOKEN_ISSUER = "pakartka";
export const KAMPUS_TOKEN_AUDIENCE = "kampus-tka";

export type KampusUser = { id: number | string; name: string; jenjang: string | null | undefined };

function base64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url");
}

/** JWT HS256 (bisa diverifikasi `jsonwebtoken.verify` di Kampus). */
export function createKampusToken(user: KampusUser, secret: string, nowMs = Date.now()) {
  if (secret.length < 32) throw new Error("KAMPUS_SSO_SECRET minimal 32 karakter");
  const iat = Math.floor(nowMs / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      iss: KAMPUS_TOKEN_ISSUER,
      aud: KAMPUS_TOKEN_AUDIENCE,
      sub: String(user.id),
      name: user.name,
      jenjang: user.jenjang ?? null,
      iat,
      exp: iat + KAMPUS_TOKEN_TTL_SECONDS,
      jti: randomBytes(16).toString("hex"),
    }),
  );
  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

/** URL tujuan di Kampus. `ke` hanya path relatif (anti open redirect); host selalu KAMPUS_URL. */
export function kampusLoginUrl(kampusUrl: string, token: string, ke: string | null | undefined) {
  const url = new URL("/auth/pakar", kampusUrl);
  url.searchParams.set("token", token);
  url.searchParams.set("ke", safeRedirectPath(ke, "/belajar"));
  return url.toString();
}
