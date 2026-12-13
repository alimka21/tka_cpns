import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Brain, ClipboardList, Clock, ExternalLink, FileQuestion, Target, TrendingUp } from "lucide-react";
import { Breadcrumbs, FaqList } from "@/components/landing/materi-parts";
import { PublicFooter, PublicHeader } from "@/components/landing/public-shell";
import { UtmLink } from "@/components/landing/utm-link";
import { breadcrumbLd, faqLd, JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { formatMinutes, SNBT_GROUPS, SNBT_SOURCE_URL, SNBT_TOTAL, TKA_TO_SNBT } from "@/lib/snbt";
import { getSession } from "@/server/auth/session";

// Dirender per kunjungan (sama seperti landing & /tka): CTA bergantung pada sesi.
export const dynamic = "force-dynamic";

const PATH = "/snbt";
const title = "Persiapan UTBK-SNBT untuk Siswa SMA/SMK — Struktur Tes & Latihan";
const description = `Struktur UTBK-SNBT terbaru: ${SNBT_TOTAL.subtests} subtes, ${SNBT_TOTAL.questions} soal, ${SNBT_TOTAL.minutes} menit. Tes Potensi Skolastik dan Tes Literasi dijelaskan per subtes. Lanjutkan dari hasil TKA-mu menuju PTN impian.`;

export const metadata: Metadata = { title, description, alternates: { canonical: PATH }, openGraph: { title, description, url: PATH } };

const faqs = [
  {
    q: "Apa itu UTBK-SNBT?",
    a: "UTBK (Ujian Tulis Berbasis Komputer) adalah tes yang dipakai pada jalur SNBT (Seleksi Nasional Berdasarkan Tes) untuk masuk perguruan tinggi negeri. Penyelenggaranya SNPMB.",
  },
  {
    q: "Apa saja subtes UTBK-SNBT?",
    a: `Ada ${SNBT_TOTAL.subtests} subtes dalam dua kelompok. Tes Potensi Skolastik: Penalaran Umum, Pengetahuan dan Pemahaman Umum, Pemahaman Bacaan dan Menulis, serta Pengetahuan Kuantitatif. Tes Literasi: Literasi dalam Bahasa Indonesia, Literasi dalam Bahasa Inggris, dan Penalaran Matematika.`,
  },
  {
    q: "Berapa jumlah soal dan durasi UTBK-SNBT?",
    a: `Total ${SNBT_TOTAL.questions} soal dalam ${SNBT_TOTAL.minutes} menit, tanpa waktu istirahat. Rincian per subtes ada di halaman ini.`,
  },
  {
    q: "Apa bedanya UTBK-SNBT dengan TKA?",
    a: "TKA mengukur capaian akademik per mata pelajaran sesuai kurikulum. UTBK-SNBT lebih menekankan penalaran dan literasi, termasuk subtes seperti Penalaran Umum yang tidak diajarkan sebagai mapel di sekolah.",
  },
  {
    q: `Apakah hasil TKA saya di ${SITE_NAME} berguna untuk persiapan SNBT?`,
    a: "Berguna sebagai titik awal. Kelemahan Matematika, Bahasa Indonesia, dan Bahasa Inggris dari latihan TKA berkaitan erat dengan subtes Pengetahuan Kuantitatif, Penalaran Matematika, dan subtes literasi.",
  },
];

const PLAN = [
  { icon: Target, title: "Mulai dari hasil TKA-mu", text: "Kelemahan per subtopik dari latihan TKA jadi titik awal, jadi kamu tidak mulai dari nol." },
  { icon: Brain, title: "Kuasai subtes baru", text: "Penalaran Umum, PPU, dan PBM tidak ada di mapel sekolah. Latih polanya sejak awal." },
  { icon: ClipboardList, title: "Tryout sesuai format", text: `${SNBT_TOTAL.subtests} subtes ber-timer persis seperti struktur resmi: ${SNBT_TOTAL.questions} soal, ${SNBT_TOTAL.minutes} menit.` },
  { icon: TrendingUp, title: "Pantau progres per subtes", text: "Lihat subtes mana yang naik dan mana yang perlu dikejar sebelum hari ujian." },
];

export default async function SnbtPage() {
  const session = await getSession();
  const isSma = session?.user.jenjang === "SMA" || session?.user.role === "admin";
  const crumbs = [{ name: "Beranda", href: "/" }, { name: "SNBT - UTBK" }];

  return (
    <div className="flex flex-1 flex-col bg-card">
      <JsonLd data={breadcrumbLd([{ name: "Beranda", url: absoluteUrl("/") }, { name: "SNBT - UTBK", url: absoluteUrl(PATH) }])} />
      <JsonLd data={faqLd(faqs)} />
      <PublicHeader brand="utbk" />
      <main className="flex-1">
        <section className="bg-gradient-to-b from-primary-soft to-card">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-12 sm:px-6 lg:py-16">
            <Breadcrumbs items={crumbs} />
            <Badge variant="secondary" className="w-fit">
              Khusus siswa SMA/MA/SMK
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Sudah TKA? Lanjut taklukkan <span className="text-primary">UTBK-SNBT</span>
            </h1>
            <p className="max-w-3xl text-lg text-muted-foreground">
              UTBK-SNBT adalah jalur tes masuk perguruan tinggi negeri. Kenali struktur tesnya, lalu siapkan diri dari kelemahan yang sudah
              terpetakan saat latihan TKA.
            </p>
            <ul className="flex flex-wrap gap-3 text-sm">
              <li className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-semibold">
                <ClipboardList className="size-4 text-primary" aria-hidden /> {SNBT_TOTAL.subtests} subtes
              </li>
              <li className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-semibold">
                <FileQuestion className="size-4 text-primary" aria-hidden /> {SNBT_TOTAL.questions} soal
              </li>
              <li className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-semibold">
                <Clock className="size-4 text-primary" aria-hidden /> {SNBT_TOTAL.minutes} menit tanpa istirahat
              </li>
            </ul>
            <div className="flex flex-col gap-3 sm:flex-row">
              {session ? (
                <Button size="lg" variant="cta" nativeButton={false} render={<Link href="/dashboard" />}>
                  {isSma ? "Lanjut latihan di Dashboard" : "Kembali ke Dashboard"} <ArrowRight aria-hidden />
                </Button>
              ) : (
                <Button size="lg" variant="cta" nativeButton={false} render={<UtmLink href="/daftar" />}>
                  Daftar Gratis sebagai Siswa SMA <ArrowRight aria-hidden />
                </Button>
              )}
              <Button size="lg" variant="outline" nativeButton={false} render={<a href="#struktur" />}>
                Lihat struktur tes
              </Button>
            </div>
          </div>
        </section>

        <div className="mx-auto flex w-full max-w-5xl flex-col gap-14 px-4 py-12 sm:px-6">
          <section id="struktur" aria-labelledby="h-struktur" className="flex scroll-mt-24 flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2 id="h-struktur" className="text-2xl font-extrabold tracking-tight">
                Struktur UTBK-SNBT
              </h2>
              <p className="text-sm text-muted-foreground">
                Sumber:{" "}
                <a href={SNBT_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                  Framework UTBK resmi SNPMB <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </p>
            </div>
            {SNBT_GROUPS.map((g) => (
              <div key={g.name} className="flex flex-col gap-4">
                <div>
                  <h3 className="text-xl font-bold">{g.name}</h3>
                  <p className="text-sm text-muted-foreground">{g.description}</p>
                </div>
                <ul className="grid gap-4 md:grid-cols-2">
                  {g.subtests.map((s) => (
                    <li key={s.code} className="surface-card flex flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-lg font-bold">{s.name}</h4>
                        <Badge variant="secondary">{s.code}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                        {s.scope.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="mt-auto flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden /> {s.questions} soal · {formatMinutes(s.minutes)} menit
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section aria-labelledby="h-tka" className="flex flex-col gap-5">
            <h2 id="h-tka" className="text-2xl font-extrabold tracking-tight">
              Hasil TKA-mu jadi modal awal
            </h2>
            <p className="max-w-3xl text-muted-foreground">
              Materi TKA SMA beririsan dengan beberapa subtes SNBT. Kelemahan yang sudah terpetakan saat latihan TKA bisa langsung kamu kejar.
            </p>
            <ul className="grid gap-4 md:grid-cols-3">
              {TKA_TO_SNBT.map((m) => (
                <li key={m.tka} className="surface-card flex flex-col gap-2 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">TKA {m.tka}</span>
                  <ArrowRight className="size-4 rotate-90 text-primary" aria-hidden />
                  <span className="font-bold">{m.snbt.join(" & ")}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="h-rencana" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="h-rencana" className="text-2xl font-extrabold tracking-tight">
                Persiapan SNBT di {SITE_NAME}
              </h2>
              <Badge variant="warning">Segera hadir</Badge>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {PLAN.map((p) => (
                <li key={p.title} className="surface-card flex gap-4 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <p.icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-bold">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="h-faq" className="flex flex-col gap-5">
            <h2 id="h-faq" className="text-2xl font-extrabold tracking-tight">
              Pertanyaan seputar UTBK-SNBT
            </h2>
            <FaqList faqs={faqs} />
          </section>
        </div>
      </main>
      <PublicFooter brand="utbk" />
    </div>
  );
}
