"use client";

// Layar pilih produk "Pakar Tryout" di beranda: TKA (tetap di beranda) atau SNBT - UTBK (ke /snbt).
// Pilihan disimpan di cookie PRODUCT_COOKIE agar tidak muncul lagi di kunjungan berikutnya
// (beranda hanya merender komponen ini bila cookie belum ada).

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap, School } from "lucide-react";
import { PRODUCT_COOKIE, type Product } from "@/lib/product";

const ONE_YEAR = 60 * 60 * 24 * 365;

function rememberProduct(product: Product) {
  document.cookie = `${PRODUCT_COOKIE}=${product}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function ProductPicker() {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const firstButton = useRef<HTMLButtonElement>(null);

  function chooseTka() {
    rememberProduct("tka");
    setOpen(false);
  }

  function chooseSnbt() {
    rememberProduct("snbt");
    router.push("/snbt");
  }

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") chooseTka();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-picker-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gradient-to-b from-primary-soft to-card px-4 py-10"
    >
      <div className="flex w-full max-w-3xl flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <p id="product-picker-title" className="text-3xl font-extrabold tracking-[0.2em] text-primary sm:text-4xl">
            PAKAR TRYOUT
          </p>
          <p className="max-w-md text-muted-foreground">Mau latihan untuk tes apa? Pilih salah satu untuk mulai.</p>
        </div>

        <div className="grid w-full gap-4 sm:grid-cols-2">
          <button
            ref={firstButton}
            type="button"
            onClick={chooseTka}
            className="surface-card group flex flex-col items-start gap-3 p-6 text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <School className="size-6" aria-hidden />
            </span>
            <span className="text-xl font-extrabold">TKA</span>
            <span className="text-sm text-muted-foreground">Tes Kemampuan Akademik untuk siswa SD, SMP, dan SMA.</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Pilih TKA <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </span>
          </button>

          <button
            type="button"
            onClick={chooseSnbt}
            className="surface-card group flex flex-col items-start gap-3 p-6 text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <GraduationCap className="size-6" aria-hidden />
            </span>
            <span className="text-xl font-extrabold">SNBT - UTBK</span>
            <span className="text-sm text-muted-foreground">Persiapan tes masuk perguruan tinggi negeri untuk siswa SMA/MA/SMK.</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Pilih SNBT - UTBK <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
