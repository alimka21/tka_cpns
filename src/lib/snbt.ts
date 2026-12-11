// Kerangka UTBK-SNBT (sumber: Framework UTBK SNPMB, https://snpmb.id/fr/ — edisi 2026).
// Dipakai halaman publik /snbt. Ubah di sini bila SNPMB merilis framework baru.

export const SNBT_SOURCE_URL = "https://snpmb.id/fr/";

export type SnbtSubtest = {
  code: string;
  name: string;
  questions: number;
  minutes: number;
  description: string;
  /** Komponen/materi yang diukur, ringkas. */
  scope: string[];
};

export type SnbtGroup = { name: string; description: string; subtests: SnbtSubtest[] };

export const SNBT_GROUPS: SnbtGroup[] = [
  {
    name: "Tes Potensi Skolastik",
    description: "Mengukur kemampuan kognitif yang dibutuhkan untuk sukses di perguruan tinggi: bernalar, memahami, dan menulis.",
    subtests: [
      {
        code: "PU",
        name: "Penalaran Umum",
        questions: 30,
        minutes: 30,
        description: "Memecahkan masalah baru yang tidak bisa diselesaikan hanya dengan kebiasaan yang sudah dipelajari.",
        scope: ["Penalaran induktif (10 soal, 10 menit)", "Penalaran deduktif (10 soal, 10 menit)", "Penalaran kuantitatif (10 soal, 10 menit)"],
      },
      {
        code: "PPU",
        name: "Pengetahuan dan Pemahaman Umum",
        questions: 20,
        minutes: 15,
        description: "Pengetahuan leksikal, informasi, dan pengetahuan umum dalam konteks sosial budaya Indonesia serta perkembangan bahasa.",
        scope: ["Pertanyaan singkat", "Bacaan pendek dengan satu pertanyaan", "Bacaan panjang dengan beberapa pertanyaan"],
      },
      {
        code: "PBM",
        name: "Pemahaman Bacaan dan Menulis",
        questions: 20,
        minutes: 25,
        description: "Memilih, menata, dan memperbaiki gagasan dalam tulisan.",
        scope: [
          "Pemilihan gagasan: judul, diksi, pelengkap kalimat & paragraf",
          "Penataan gagasan: kalimat inti, tanda baca, urutan & penempatan kalimat",
          "Perbaikan gagasan: kata serapan, ejaan, kata mubazir, kalimat efektif",
        ],
      },
      {
        code: "PK",
        name: "Pengetahuan Kuantitatif",
        questions: 20,
        minutes: 20,
        description: "Memahami pola, menganalisis informasi, dan memilih strategi — bukan sekadar menghafal rumus.",
        scope: ["Bilangan", "Aljabar", "Geometri dan pengukuran", "Analisis data", "Peluang"],
      },
    ],
  },
  {
    name: "Tes Literasi",
    description: "Mengukur kemampuan menemukan, memahami, menilai, dan merefleksikan informasi dari teks dan masalah sehari-hari.",
    subtests: [
      {
        code: "LBI",
        name: "Literasi dalam Bahasa Indonesia",
        questions: 30,
        minutes: 42.5,
        description: "Literasi ilmu pengetahuan dalam teks berbahasa Indonesia.",
        scope: ["Teks saintek (kimia, fisika, biologi)", "Teks sosial humaniora (ekonomi, sejarah, sosiogeografi)", "Teks personal (apresiasi sastra)"],
      },
      {
        code: "LBE",
        name: "Literasi dalam Bahasa Inggris",
        questions: 20,
        minutes: 20,
        description: "Literasi ilmu pengetahuan dalam teks berbahasa Inggris — bukan semata ujian tata bahasa Inggris.",
        scope: ["Teks saintek", "Teks sosial humaniora", "Teks personal"],
      },
      {
        code: "PM",
        name: "Penalaran Matematika",
        questions: 20,
        minutes: 42.5,
        description: "Merumuskan, menggunakan, serta menafsirkan dan mengevaluasi matematika untuk memecahkan masalah.",
        scope: ["Konteks pribadi", "Konteks pekerjaan", "Konteks sosial", "Konteks ilmiah"],
      },
    ],
  },
];

const all = SNBT_GROUPS.flatMap((g) => g.subtests);
export const SNBT_TOTAL = {
  subtests: all.length,
  questions: all.reduce((n, s) => n + s.questions, 0),
  minutes: all.reduce((n, s) => n + s.minutes, 0),
};

/** Mapel TKA SMA → subtes SNBT yang paling dekat (untuk diagnosa awal dari hasil TKA). */
export const TKA_TO_SNBT: { tka: string; snbt: string[] }[] = [
  { tka: "Matematika", snbt: ["Pengetahuan Kuantitatif", "Penalaran Matematika"] },
  { tka: "Bahasa Indonesia", snbt: ["Literasi dalam Bahasa Indonesia", "Pemahaman Bacaan dan Menulis"] },
  { tka: "Bahasa Inggris", snbt: ["Literasi dalam Bahasa Inggris"] },
];

export function formatMinutes(m: number) {
  return m.toLocaleString("id-ID", { maximumFractionDigits: 1 });
}
