"use client";

// Layar pilih produk "Pakar Tryout" di beranda: TKA (tetap di beranda) atau SNBT - UTBK (ke /snbt).
// Pilihan disimpan di cookie PRODUCT_COOKIE agar tidak muncul lagi di kunjungan berikutnya
// (beranda hanya merender komponen ini bila cookie belum ada).

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, GraduationCap, Info, MousePointerClick, School, type LucideIcon } from "lucide-react";
import { PRODUCT_COOKIE, type Product } from "@/lib/product";
import { SNBT_TOTAL } from "@/lib/snbt";
import { cn } from "@/lib/utils";

const ONE_YEAR = 60 * 60 * 24 * 365;
const INSTAGRAM_HANDLE = "muh.alimka";
const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

function rememberProduct(product: Product) {
  document.cookie = `${PRODUCT_COOKIE}=${product}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

type Option = {
  product: Product;
  icon: LucideIcon;
  name: string;
  fullName: string;
  audience: string;
  points: string[];
  cta: string;
  accent: "primary" | "cta";
};

const OPTIONS: Option[] = [
  {
    product: "tka",
    icon: School,
    name: "TKA",
    fullName: "Tes Kemampuan Akademik",
    audience: "Siswa SD/MI, SMP/MTs, SMA/MA/SMK",
    points: ["Tryout per mapel sesuai Kerangka Asesmen", "Pembahasan tiap soal", "Analisis kelemahan per subtopik"],
    cta: "Latihan TKA",
    accent: "primary",
  },
  {
    product: "snbt",
    icon: GraduationCap,
    name: "SNBT - UTBK",
    fullName: "Seleksi Nasional Berdasarkan Tes",
    audience: "Siswa SMA/MA/SMK menuju PTN",
    points: [
      `${SNBT_TOTAL.subtests} subtes: Potensi Skolastik & Literasi`,
      `${SNBT_TOTAL.questions} soal, ${SNBT_TOTAL.minutes} menit sesuai struktur resmi`,
      "Lanjutkan dari hasil latihan TKA-mu",
    ],
    cta: "Persiapan SNBT",
    accent: "cta",
  },
];

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ProductPicker() {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const firstButton = useRef<HTMLButtonElement>(null);

  function choose(product: Product) {
    rememberProduct(product);
    if (product === "snbt") router.push("/snbt");
    else setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") choose("tka");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-picker-title"
      aria-describedby="product-picker-desc"
      className="fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-br from-primary-soft via-card to-amber-50"
    >
      {/* Ornamen latar */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-cta/15 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center gap-8 px-4 py-10 sm:px-6">
        <div className="animate-in fade-in slide-in-from-bottom-2 flex flex-col items-center gap-5 text-center duration-500">
          <Image src="/brand/pakar-tryout-logo.png" alt="Pakar Tryout" width={1057} height={469} priority className="h-16 w-auto mix-blend-multiply sm:h-20" />
          <div className="flex flex-col gap-2">
            <h2 id="product-picker-title" className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Selamat datang di <span className="text-primary">Pakar</span> <span className="text-cta-hover">Tryout</span>!
            </h2>
            <p id="product-picker-desc" className="mx-auto max-w-xl text-muted-foreground">
              Tempat latihan tryout online dengan pembahasan dan analisis kelemahan, supaya belajarmu lebih terarah.
            </p>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 flex w-full flex-col gap-4 duration-700">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground">
            <MousePointerClick className="size-4 text-primary" aria-hidden />
            Pilih tes yang ingin kamu siapkan:
          </p>

          <div className="grid w-full gap-4 sm:grid-cols-2">
            {OPTIONS.map((o, i) => (
              <button
                key={o.product}
                ref={i === 0 ? firstButton : undefined}
                type="button"
                onClick={() => choose(o.product)}
                className={cn(
                  "group relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl border-2 bg-card p-6 text-left shadow-sm transition duration-200",
                  "hover:-translate-y-1 hover:shadow-xl focus-visible:-translate-y-1 focus-visible:shadow-xl focus-visible:outline-none",
                  o.accent === "primary" ? "hover:border-primary focus-visible:border-primary" : "hover:border-cta focus-visible:border-cta",
                )}
              >
                <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1.5", o.accent === "primary" ? "bg-primary" : "bg-cta")} />
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-12 shrink-0 items-center justify-center rounded-xl",
                      o.accent === "primary" ? "bg-primary-soft text-primary" : "bg-amber-50 text-cta-hover",
                    )}
                  >
                    <o.icon className="size-6" aria-hidden />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xl font-extrabold">{o.name}</span>
                    <span className="text-sm text-muted-foreground">{o.fullName}</span>
                  </span>
                </div>

                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">Untuk: {o.audience}</span>

                <ul className="flex flex-col gap-2 text-sm">
                  {o.points.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <Check className={cn("mt-0.5 size-4 shrink-0", o.accent === "primary" ? "text-primary" : "text-cta-hover")} aria-hidden />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>

                <span
                  className={cn(
                    "mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition",
                    o.accent === "primary" ? "bg-primary text-primary-foreground group-hover:bg-primary-hover" : "bg-cta text-cta-foreground group-hover:bg-cta-hover",
                  )}
                >
                  {o.cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-start gap-3 rounded-xl border bg-card/80 p-4 text-sm text-muted-foreground backdrop-blur">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p>
              <strong className="text-foreground">Bingung pilih yang mana?</strong> Pilih <strong className="text-foreground">TKA</strong> bila kamu
              menghadapi Tes Kemampuan Akademik di sekolah (SD, SMP, atau SMA). Pilih <strong className="text-foreground">SNBT - UTBK</strong> bila kamu
              siswa SMA/SMK yang bersiap masuk perguruan tinggi negeri. Pilihanmu bisa diganti kapan saja lewat menu di bagian atas.
            </p>
          </div>
        </div>

        <footer className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
          <p>
            Dikelola oleh <span className="font-semibold text-foreground">Guru @{INSTAGRAM_HANDLE}</span>
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-semibold text-foreground shadow-xs transition hover:border-pink-400 hover:text-pink-600"
          >
            <InstagramIcon className="size-4" /> Ikuti @{INSTAGRAM_HANDLE} di Instagram
          </a>
        </footer>
      </div>
    </div>
  );
}
