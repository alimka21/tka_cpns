import type { Metadata } from "next";
import Link from "next/link";
import { StudentHeader } from "@/components/layout/student-header";
import { requireUser } from "@/server/auth/session";
import { teacherInfo } from "@/server/services/classroom";
import { SITE_NAME } from "@/lib/site";

// Halaman akun & admin tidak perlu diindeks mesin pencari.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser("/dashboard");
  const teacher = user.role === "admin" ? null : await teacherInfo(Number(user.id));
  const subtitle =
    user.role === "admin" ? "Admin" : teacher?.affiliateActive ? "Guru Afiliasi" : teacher?.isTeacher ? "Guru" : `Siswa · ${user.jenjang ?? "-"}`;
  const showSnbt = user.role === "admin" || user.jenjang === "SMA";
  return (
    <div className="flex flex-1 flex-col">
      <StudentHeader name={user.name} subtitle={subtitle} isAdmin={user.role === "admin"} isAffiliate={Boolean(teacher?.hasAffiliate)} isTeacher={Boolean(teacher?.isTeacher)} showSnbt={showSnbt} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">{children}</main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} {showSnbt ? "Pakar Tryout" : SITE_NAME}</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/" className="hover:text-foreground">
              Beranda
            </Link>
            <Link href="/syarat" className="hover:text-foreground">
              Syarat & Ketentuan
            </Link>
            <Link href="/privasi" className="hover:text-foreground">
              Kebijakan Privasi
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
