import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { KAMPUS_TOKEN_TTL_SECONDS, createKampusToken, kampusLoginUrl } from "./kampus-sso";

const SECRET = "x".repeat(40);

describe("createKampusToken", () => {
  it("membuat JWT HS256 bertanda tangan dengan klaim yang dibutuhkan Kampus", () => {
    const now = Date.UTC(2026, 11, 13);
    const token = createKampusToken({ id: 7, name: "Budi", jenjang: "SMP" }, SECRET, now);
    const [h, p, s] = token.split(".");
    expect(createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url")).toBe(s);
    expect(JSON.parse(Buffer.from(h, "base64url").toString())).toEqual({ alg: "HS256", typ: "JWT" });
    const payload = JSON.parse(Buffer.from(p, "base64url").toString());
    expect(payload).toMatchObject({ iss: "pakartka", aud: "kampus-tka", sub: "7", name: "Budi", jenjang: "SMP" });
    expect(payload.exp - payload.iat).toBe(KAMPUS_TOKEN_TTL_SECONDS);
    expect(payload.jti).toMatch(/^[0-9a-f]{32}$/);
    expect(payload).not.toHaveProperty("role");
  });

  it("menolak rahasia yang terlalu pendek", () => {
    expect(() => createKampusToken({ id: 1, name: "A", jenjang: null }, "pendek")).toThrow();
  });
});

describe("kampusLoginUrl", () => {
  it("selalu ke host Kampus dan hanya meneruskan path relatif", () => {
    expect(kampusLoginUrl("https://kampus.pakartka.com", "t", "/belajar/SMP-MTK")).toBe(
      "https://kampus.pakartka.com/auth/pakar?token=t&ke=%2Fbelajar%2FSMP-MTK",
    );
    for (const bad of ["https://evil.test", "//evil.test", null]) {
      expect(new URL(kampusLoginUrl("https://kampus.pakartka.com", "t", bad)).searchParams.get("ke")).toBe("/belajar");
    }
  });
});
