"use client";

import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/server/auth";
import { withScheme } from "@/lib/site";

// Browser: origin halaman saat ini. SSR: tanpa baseURL, Better Auth membaca env
// BETTER_AUTH_URL mentah → hostname tanpa "https://" membuat /masuk & /daftar 500
// (ERR_INVALID_URL). Jadi di server berikan URL yang sudah dinormalkan.
const baseURL =
  typeof window !== "undefined" ? window.location.origin : withScheme(process.env.BETTER_AUTH_URL) ?? withScheme(process.env.SITE_URL);

export const authClient = createAuthClient({
  baseURL,
  plugins: [inferAdditionalFields<typeof auth>()],
});
