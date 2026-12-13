"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo, TryoutLogo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const baseNav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/latihan", label: "Latihan" },
  { href: "/progres", label: "Progres" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/langganan", label: "Premium" },
  { href: "/pengaturan", label: "Pengaturan" },
];

type Props = { name: string; subtitle: string; isAdmin?: boolean; isAffiliate?: boolean; isTeacher?: boolean; showSnbt?: boolean };

/** Siswa: menu Kelas (gabung kelas guru). Guru: menu Guru (+ Afiliasi bila guru afiliasi). Akun SMA: menu SNBT - UTBK. */
function buildNav({ isAdmin, isAffiliate, isTeacher, showSnbt }: Omit<Props, "name" | "subtitle">) {
  const [dashboard, ...rest] = baseNav;
  const settings = rest.pop()!;
  const premium = rest.pop()!;
  const items = [dashboard, ...(isTeacher ? [{ href: "/guru", label: "Guru" }] : []), ...rest, ...(isTeacher ? [] : [{ href: "/kelas", label: "Kelas" }])];
  if (showSnbt) items.push({ href: "/snbt", label: "SNBT - UTBK" });
  if (isAffiliate) items.push({ href: "/afiliasi", label: "Afiliasi" });
  items.push(premium, settings);
  if (isAdmin) items.push({ href: "/admin", label: "Panel Admin" });
  return items;
}

export function StudentHeader({ name, subtitle, isAdmin, isAffiliate, isTeacher, showSnbt }: Props) {
  const pathname = usePathname();
  const navItems = buildNav({ isAdmin, isAffiliate, isTeacher, showSnbt });
  // Menu mobile terbuka untuk path tertentu saja — otomatis tertutup saat pindah halaman.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        {/* SMA (TKA + SNBT) memakai logo payung Pakar Tryout; SD/SMP tetap Pakar TKA. */}
        {showSnbt ? <TryoutLogo href="/dashboard" /> : <Logo href="/dashboard" />}
        <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground",
                  active && "bg-primary-soft text-primary hover:text-primary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="text-sm font-semibold leading-tight">{name}</div>
            <div className="text-xs text-muted-foreground">{subtitle}</div>
          </div>
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {initials}
          </span>
          <SignOutButton className="hidden md:flex" withLabel={false} />
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="flex size-10 items-center justify-center rounded-lg hover:bg-muted md:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu utama" className="flex flex-col gap-1 border-t px-4 py-3 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground",
                pathname.startsWith(item.href) && "bg-primary-soft text-primary",
              )}
            >
              {item.label}
            </Link>
          ))}
          <SignOutButton className="justify-start" />
        </nav>
      )}
    </header>
  );
}
