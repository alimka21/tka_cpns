# Roadmap — Pakar TKA (dulu Web Tes Premium)

## Status saat ini

**Scope: TKA sekolah saja (SD/SMP/SMA), CPNS dihapus 2026-09-24.**

**Ringkasan per 2026-10-22 (baca ini dulu):**
- **2026-12-13: Jembatan login Kampus TKA** — `/ke-kampus` membuat token sekali pakai untuk
  `kampus.pakartka.com` (`src/lib/kampus-sso.ts`, DECISIONS 2026-12-13, WORKFLOW §16). Sisi Kampus dikerjakan
  di repo `kampus-tka` (`INSTRUKSI-PUBLIK-DAN-LOGIN-PAKAR.md`).
- **2026-12-13: Layar pilih produk "PAKAR TRYOUT"** (branch `feat/snbt`) — beranda `/` menampilkan pilihan
  TKA (tetap di beranda) atau SNBT - UTBK (ke `/snbt`) bagi pengunjung tanpa cookie `pt_product`
  (`src/components/landing/product-picker.tsx`, `src/lib/product.ts`); pilihan diingat 1 tahun.
- **2026-12-11: Halaman SNBT - UTBK** (branch `feat/snbt`) — `/snbt` publik (struktur 7 subtes dari
  Framework UTBK SNPMB di `src/lib/snbt.ts`, pemetaan TKA → SNBT, FAQ), link di navbar & footer publik,
  sitemap, menu + kartu dashboard khusus akun SMA (dan admin). Fitur latihan/tryout SNBT belum ada
  (ditandai "Segera hadir").
- **2026-11-26: Kelas Guru** (branch `feat/kelas-guru`) — `/guru` (aktifkan akun guru, buat kelas),
  `/guru/kelas/[id]` (siswa, tugas paket tes, kelemahan kelas, pengaturan), `/guru/kelas/[id]/siswa/[userId]`,
  `/kelas` (siswa gabung pakai kode), `/gabung/[kode]`, daftar "Guru terdaftar" di `/admin/afiliasi`
  (DECISIONS 2026-11-26). Deploy: **wajib `npm run prod:migrate` (0027)**.
- **2026-11-13: Afiliasi Guru** (branch `feat/afiliasi-guru`) — `/admin/afiliasi`, `/afiliasi`, diskon 5% & komisi
  30% pembelian pertama, referal siswa dimatikan (DECISIONS). Deploy: **wajib `npm run prod:migrate` (0026)**.
- **2026-12-03: Mayar ditolak → kembali fokus DOKU.** Auto-pilih penyedia kini DOKU → Xendit → Midtrans
  (Mayar dikeluarkan). Produksi: set `PAYMENT_PROVIDER=doku` (atau hapus env itu) + hapus env `MAYAR_*` di hPanel, redeploy.
- **2026-11-13: Mayar dipasang** (`PAYMENT_PROVIDER=mayar`, Headless API V2) menggantikan DOKU
  karena kendala DOKU. Menunggu pemilik produk: isi env Mayar (sandbox dulu), pasang URL webhook, uji
  transaksi, lalu key produksi — WORKFLOW §8e. Kode DOKU tetap untuk order lama.
- Pembayaran: **DOKU Checkout Production aktif** — QRIS utama + metode lain, Premium aktif
  otomatis via webhook; uji transaksi nyata berhasil 2026-10-19. Xendit/Midtrans tidak dipakai
  (kode backend dibiarkan untuk order lama). QRIS manual = cadangan opsional
  (`PAYMENT_MANUAL_FALLBACK=true`).
- **Menunggu tindakan pemilik produk:**
  1. Deploy kode terbaru (termasuk fix 500 halaman hasil, `24066a3`) lalu **`npm run prod:migrate`
     (migrasi 0023 — program referal; tanpa ini daftar/masuk error 500)**.
  2. Impor paket draf ke produksi (data di `scripts/paket-data/`): SD Matematika &
     B. Indonesia Paket 3, SD Matematika Paket 4, SD Matematika Paket 5 & B. Indonesia Paket 4–5, SMP Matematika & B. Indonesia Paket 3, SMA Matematika/B. Indonesia/B. Inggris Paket 7 —
     `npx tsx --env-file=.env.prod scripts/import-package.ts <file> --commit`.
  3. `npm run prod:db:clean-descriptions -- --apply` (deskripsi paket tanpa nama AI).
  4. Tinjau & terbitkan paket draf di Admin → Paket Tes (#43, #44, #52–#57 bila belum).
- **Belum diuji dengan layanan asli:** Generate AI / Latihan AI / Perbaiki dengan AI dengan key
  Gemini asli; batch AI di Buat Paket Otomatis; email backup via SMTP asli; uji beban alur
  ujian ke produksi (WORKFLOW §11b, perlu izin).

**2026-11-03 (branch `feat/utm-attribution`, belum di-merge):** Fase 1 atribusi UTM — `src/proxy.ts` → cookie `pk_attr`
(first/last, 30 hari), tabel `user_attribution` (migrasi 0024, **belum dijalankan**), link CTA publik & /daftar↔/masuk
membawa utm_*, petunjuk browser in-app Instagram/Facebook di form auth, kalimat cookie atribusi di /privasi.
Migrasi 0024 sudah di DB lokal. Fase 2 lead magnet — `/materi/[slug]` (+ `/unduh` cek sesi & catat unduhan,
`/pratinjau` cache publik), file di DB (MEDIUMBLOB ≤10 MB) + LRU memori `id:updated_at`, admin `/admin/materi`
(migrasi 0025 sudah di DB lokal). Fase 3 laporan `/admin/atribusi` (per kampanye first/last + per materi,
tanpa migrasi). Fase 4 API agen `GET /api/agent/attribution` (Bearer `AGENT_API_TOKEN`, agregat saja, rate limit).
**Produksi: belum** — langkah deploy di WORKFLOW §15 (backup → cek server DB → `prod:migrate` 0024+0025 → env → merge).

**2026-11-10:** paket SMP B. Indonesia Paket 4 (6 stimulus × 5 soal, 3 gambar: infografis hemat air, diagram bank
sampah, poster festival literasi) & SMP Matematika Paket 5 (4 gambar: grafik biaya kirim, segitiga KLM, denah taman,
diagram lingkaran) — 30 soal baru masing-masing, semua aturan & saran lolos, pembahasan per pilihan — di
`scripts/paket-data/smp-{bind-p4,mtk-p5}.ts`. Produksi (draf, tinggal ditinjau & diterbitkan): Matematika Paket 5 = #68, B. Indonesia Paket 4 = #69. SMP Matematika Paket 4 diimpor ulang 2026-11-10 sebagai #70 dengan kode stimulus `SMP-MTK-P4B-*` (paket lama sudah tidak ada, tetapi stimulus `SMP-MTK-P4-*` dan mungkin soalnya masih tertinggal di bank soal produksi — cek duplikat).

**2026-11-02:** paket SD Matematika Paket 5 (3 gambar), SD B. Indonesia Paket 4 & 5 (2 gambar masing-masing) — 30 soal
baru masing-masing, pembahasan per pilihan — di `scripts/paket-data/sd-{mtk-p5,bind-p4,bind-p5}.ts`, **belum diimpor**.

**2026-10-31 (2):** paket SD & SMP Matematika — Paket 4 (30 soal baru masing-masing, 3 gambar SVG
baru, pembahasan menilai setiap pilihan) di `scripts/paket-data/{sd,smp}-mtk-p4.ts`, **belum diimpor**.

**2026-10-31:** paket SD Matematika & B. Indonesia — Paket 3 (30 soal baru masing-masing, tanpa gambar,
semua aturan & saran lolos) di `scripts/paket-data/sd-*-p3.ts`, **belum diimpor ke produksi**.

**2026-10-26:** autosave ujian tahan gangguan (cadangan lokal), pakai-ulang checkout DOKU, fix halaman
Kelola paket (soal > 500 terbaru), dukungan teks Arab (RTL + font). Paket baru siap impor:
`sma-barb-p1.ts` (Bahasa Arab SMA Paket 1 — bank soal belum punya soal Arab sama sekali).

**2026-10-25:** Next.js 16.3.8 → 16.4.3 (celah RCE `use cache`, RCE optimasi gambar SVG, DoS Server
Actions) & zod 4.6.7 — **perlu deploy**. CDN Hostinger **dinonaktifkan** karena perlindungan edge
memblokir semua pengunjung + webhook DOKU (DECISIONS 2026-10-25); cek order DOKU yang tertahan.
Paket 8 Matematika SMA (tema kebakaran hutan) siap impor: `scripts/paket-data/sma-mtk-p8.ts`.

**2026-10-24:** program referal — kode unik per user, kolom kode di form daftar + `/daftar?ref=`,
halaman siswa `/referal` (kode, link, bagikan WA, teman terdaftar, komisi, rekening), admin
`/admin/referal` (pendaftar/pembeli/komisi per pemberi kode, catat transfer manual, atur persen).
Komisi 20% per pembayaran lunas (DECISIONS 2026-10-24). Migrasi 0023.

**Fase 1 + 1.5 selesai 2026-09-29:** alur inti produk sekarang nyata
end-to-end — admin bisa import/tambah soal → terbitkan → susun paket tes
(`/admin/paket-tes`, termasuk soal grup stimulus utuh & berurutan) →
terbitkan paket → siswa mengerjakan tes sungguhan (`/tes/[packageId]`,
timer server, autosave, resume, auto-expire) → submit → skor & analisis
per subtopik tersimpan & tampil di `/hasil/[attemptId]` dari data asli →
riwayat & subtopik terlemah di dashboard siswa dari data asli → dashboard
admin (stat, grafik 7 hari, percobaan terbaru) dari data asli. Akses
premium diatur per paket (cari user → beri/cabut akses) di halaman edit
paket, bukan toggle per user. Diuji end-to-end di DB Hostinger (skrip
manual, dibersihkan setelahnya): daftar → jadi admin → import 5 soal +
1 stimulus → terbitkan → buat & terbitkan paket → siswa daftar →
kerjakan tes (semua bentuk soal + grup stimulus) → submit → lihat hasil
→ beri/cabut akses premium — semua lolos. Migrasi `0009_paket_tes_attempt`
sudah dijalankan (tabel test_packages, test_package_questions,
entitlements, attempts, attempt_answers, attempt_subtopic_scores).
Menyusul 2026-09-29: halaman pembahasan `/hasil/[attemptId]/pembahasan`,
edit/hapus soal `/admin/soal/[id]` + pratinjau KaTeX. **Fase 1 lengkap.**
Fase 2.5 langkah 4 (diagnosa, `/progres`, `/riwayat`) juga selesai —
berikutnya: latihan kelemahan bank-only (tabel practice_sessions).
Riwayat & diagnosa kini ikut menghitung attempt `expired` (waktu habis).
**2026-10-03 (5):** landing page — section kerangka asesmen + angka live,
testimoni (diisi admin di Pengaturan Sistem, tersembunyi bila kosong), FAQ.
**2026-10-03 (4):** admin bisa membuat akun siswa (Manajemen User → Tambah user).
**2026-10-03 (3):** Fase 4 — load test (`npm run loadtest`) & index query
panas (migrasi 0016 SUDAH dijalankan), cache detail paket di jalur ujian.
**2026-10-03 (2):** halaman Pratinjau Paket (tombol "Pratinjau" di daftar
Paket Tes & halaman Kelola) — cek kesiapan terbit, tinjau kunci/pembahasan,
setujui per soal, dan tampilan siswa.
**2026-10-03:** Buat Paket Otomatis kini menargetkan sebaran level/kesulitan
(±20/50/30, bukan L1/mudah semua) + cek saran kualitas di aturan paket; bug
level kognitif kosong (batch Matematika ditolak) diperbaiki.
**2026-10-02 (2):** Buat Paket Otomatis (`/admin/paket-tes/otomatis`): soal
bank belum terpakai + AI menambal kekurangan (pratinjau dulu, batch paralel)
→ paket draf. Diuji pratinjau & pembuatan dari bank; batch AI belum diuji
dengan key Gemini asli.
**2026-10-02:** ganti kata sandi (Pengaturan siswa & Profil admin, opsi
keluarkan perangkat lain; akun Google-only bisa "Buat kata sandi"); diuji
di browser. Berikutnya: lupa kata sandi via SMTP Hostinger (WORKFLOW §10).
**2026-10-01 (5):** cakupan subtopik paket wajib ≥80% (opsi B) + saran
grup multi-subtopik; Generate AI soal grup bisa lintas subtopik.
**2026-10-01 (4):** aturan paket TKA ditegakkan (docs/ATURAN_PAKET.md):
paket punya mapel, jumlah soal/durasi/rasio PG dicek, terbit diblokir bila
belum sesuai. Pasangan kategori Ya/Tidak. Migrasi 0015 sudah dijalankan.
**2026-10-21:** fix 500 di semua halaman hasil tes (`/hasil/...`) — ikon tombol "Kerjakan lagi" dikirim sebagai fungsi dari Server Component ke Client Component (build lolos, render gagal). Aturan pencegahan ditambahkan di CLAUDE.md.
**2026-10-20 (2):** pop-up konfirmasi sebelum mulai tes ("Mulai Tes" & "Kerjakan lagi"): judul, jumlah soal, durasi, Lanjutkan/Batal.
**2026-10-20:** Laporan Soal → **Perbaiki dengan AI** (soal bank): catatan admin + laporan siswa → Gemini (key admin) memberi analisis & usulan sebelum/sesudah yang bisa disunting → Terapkan (lewat updateQuestionAction; kunci soal yang sudah dijawab tetap terkunci) + opsi tutup laporan.
**2026-10-19 (5):** paket draf SMA Matematika, B. Indonesia, B. Inggris — Paket 7 (80 soal baru, 9 gambar SVG baru; semua aturan & saran OK) di `scripts/paket-data/sma-*-p7.ts`, **belum diimpor ke produksi**.
**2026-10-19 (4):** fokus DOKU — kartu Xendit & Midtrans dihapus dari admin, DOKU didahulukan saat `PAYMENT_PROVIDER` kosong, FAQ landing & halaman Privasi/Syarat menyebut DOKU (berlaku 19 Oktober 2026).
**2026-10-19 (3):** build Hostinger gagal "os error 11" (63 worker) → `next.config.ts` `experimental.cpus: 1`, `workerThreads: false`.
**2026-10-19 (2):** Notification URL DOKU wajib di dashboard (Settings → Payment Settings → QR Payment & metode lain → CONFIGURE) + `additional_info.override_notification_url` di setiap transaksi (WORKFLOW §8.1).
**2026-10-19:** beli Premium → dialog **pilih cara bayar**: QRIS DOKU (utama) + metode lain (VA/e-wallet sesuai channel aktif atau `DOKU_PAYMENT_METHODS`); QRIS manual cadangan opsional. Panduan go-live & pengamanan DOKU di WORKFLOW §8.1.
**2026-10-18:** konfirmasi sebelum keluar (admin & siswa); tombol "Unduh PDF" merah berlabel di kartu paket; popup ajakan Premium setelah tes dihapus; halaman materi `/tka/*` dirender per kunjungan (sebelumnya 404 di produksi, DECISIONS 2026-10-17).
**2026-10-17 (2):** paket draf SMP Matematika & B. Indonesia — Paket 3 (30 soal paket + 10 soal khusus bank masing-masing, 15 gambar SVG) di `scripts/paket-data/smp-*-p3.ts`, **belum diimpor ke produksi**. Skrip impor mendukung `bankOnly`, `createdByEmail`, `--created-by`.
**2026-10-17:** QRIS manual otomatis dipakai bila belum ada gateway Live (tanpa env); petunjuk "Cara bayar" di /langganan. Filter siswa: kartu mata pelajaran (jumlah paket & tes selesai) + jenis paket Gratis/Premium dalam satu panel (`?akses=`). Deskripsi paket dibersihkan dari nama AI — **produksi: `npm run prod:db:clean-descriptions -- --apply`**.
**2026-10-16 (8):** satu akun siswa hanya aktif di satu perangkat — login baru mengeluarkan perangkat lain (admin bebas); perangkat lama melihat pesan di /masuk.
**2026-10-16 (7):** menu admin **Transaksi** baru (`/admin/transaksi`: tab Perlu verifikasi/Lunas/Kedaluwarsa, cari nominal kode unik, dialog Verifikasi + kabari siswa via WA, rekap pendapatan hari/bulan, badge sidebar; order menunggu > 3 hari otomatis kedaluwarsa). **Manajemen User** kini kolom Langganan dari membership (Premium aktif/segera berakhir/kedaluwarsa/Gratis, beri/perpanjang/cabut per baris). Halaman Langganan hanya paket & penyedia.
**2026-10-16 (6):** pembayaran **QRIS manual + kode unik** (`PAYMENT_PROVIDER=manual`): siswa scan QRIS GoPay Merchant, transfer harga + kode unik, kirim bukti via WhatsApp admin; admin klik Konfirmasi lunas di /admin/langganan. Tanpa migrasi — set env lalu redeploy (WORKFLOW §8d).
**2026-10-16 (5):** paket draf SD Matematika (#56) & SD Bahasa Indonesia (#57) — Paket 2, Premium, 30 soal + 6 dan 4 gambar baru; tinggal ditinjau & diterbitkan admin. Skrip impor paket kini bisa membuat gambar dari SVG.
**2026-10-16 (4):** daftar meminta provinsi (dropdown), nama sekolah, No. HP wajib; akun Google melengkapinya di /pilih-jenjang. **Produksi: setelah deploy jalankan `npm run prod:migrate` (migrasi 0022).**
**2026-10-16 (3):** paket draf #55 TKA SMP Bahasa Indonesia — Paket 2 (30 soal baru `pending_review`, Premium, simulasi penuh) di produksi; tinggal ditinjau & diterbitkan admin.
**2026-10-16 (2):** Xendit Invoice jadi penyedia pembayaran utama (DOKU & Midtrans tetap sebagai cadangan). Siapkan key Test + Verification Token + URL webhook sesuai WORKFLOW §8c, lalu redeploy & uji; ganti ke key Live setelah akun Xendit diaktivasi.
**2026-10-16:** penskoran sesuai Kepmendikdasmen 56/2026 (docs/PENSKORAN-DAN-PELAPORAN-TKA.md): nilai skala per jenjang (0–100 SD/SMP, 200–800 SMA, 2 desimal, dibekukan + versi rumus), kategori Baik/Memadai/Kurang dari ambang admin (kosong = tidak ditampilkan), predikat Istimewa per mata uji, rumus konversi di Pengaturan Sistem, diagnosa subtopik jadi Kuat/Cukup/Perlu Latihan, durasi regulasi = default + paket "Simulasi penuh". Produksi sudah: migrasi 0019–0021, rescore 10 attempt, durasi regulasi + simulasi penuh di 33 paket, B. Inggris SMA 25 soal (6 paket), ambang internal 50%/75%. **Tinggal deploy kode** (kode lama masih menganggap durasi 75 wajib saat edit paket), lalu jalankan `npm run prod:db:rescore` sekali lagi untuk attempt yang selesai sebelum deploy. Ditunda: SMK & mata uji ke-20.
**2026-10-15 (3):** paket draf SMA Matematika/B. Indonesia/B. Inggris — Paket 6 (#52–#54, 85 soal baru `pending_review`) di produksi; tinggal ditinjau & diterbitkan admin. Skrip baru `scripts/import-package.ts` untuk impor paket dari file data (dry run → `--commit`).
**2026-10-15 (2):** masuk dengan username / No. HP / email (satu kolom), daftar tanpa email (username wajib, HP opsional), lupa kata sandi → tombol WhatsApp admin (nomor diatur di Pengaturan Sistem), admin reset → kirim sandi sementara via WA ke No. HP tercatat, ubah username/HP di Pengaturan & Manajemen User. Migrasi 0020 (backfill username akun lama) — jalankan `npm run prod:migrate` setelah deploy, lalu isi No. WA admin.
**2026-10-15:** unduh paket tes (PDF) — tombol unduh di kartu paket dashboard; Premium → lembar cetak A4 `/unduh/[id]` (kop + petunjuk, tanpa sampul & tanpa kunci, nama pengunduh di kaki halaman); akun gratis → popup ajakan Premium. Perbaikan `db:dev:sync` (kolom JSON).
**2026-10-14:** paket #49 SMA Matematika kini 14/25 berbasis stimulus (6 gambar + stimulus grup baru) — semua aturan & saran OK. Backup otomatis database (WORKFLOW §14).
**2026-10-13 (2):** SEO — halaman materi publik `/tka/[jenjang]/[mapel]` dari kerangka asesmen, JSON-LD, sitemap 32 URL, metadata & canonical. Langkah Search Console: WORKFLOW §13.
**2026-10-13:** Midtrans Snap dipasang lagi (penyedia utama, DOKU tetap alternatif via `PAYMENT_PROVIDER`); mode Sandbox hanya admin/`PAYMENT_TEST_EMAILS`. Langkah env & dashboard: WORKFLOW §8a.
**2026-10-10 (3):** paket tes baru default Premium (migrasi 0019 — `npm run prod:migrate`); jenjang siswa dikunci (pilih sekali saat daftar, ganti hanya oleh admin).
**2026-10-10 (2):** filter Mata Pelajaran ("Semua" + mapel) di Dashboard, Latihan, Progres, Riwayat — `?mapel=` + cookie, konsisten antarhalaman.
**2026-10-10:** harga normal (coret) + "Hemat N%" + "Ambil harga promo hari ini!" di landing, Langganan siswa, popup upgrade & admin (kolom `plans.normal_price`, migrasi 0018 — jalankan `npm run prod:migrate` setelah deploy).
**2026-10-09 (5):** landing page dirender setiap kunjungan (`force-dynamic`): angka paket terbit, paket Premium, dan soal terbit berpembahasan di bank selalu real-time (sebelumnya cache 5 menit & hanya menghitung soal di dalam paket).
**2026-10-09 (4):** paket #50 TKA SMA Bahasa Indonesia — Paket 5 & #51 TKA SMA Bahasa Inggris — Paket 5 (draf, 30 soal baru masing-masing, tema digitalisasi pembelajaran, kebakaran hutan, musim hujan, sampah plastik; 4 gambar /gambar/165–168); semua aturan wajib & saran OK.
**2026-10-09 (3):** tampilan teks soal/stimulus/pembahasan berformat (paragraf, list bernomor & bullet, tabel, tebal) + 175 pembahasan dirapikan + 32 catatan impor dipindah dari pembahasan ke docs/CATATAN_IMPOR.md + petunjuk format di form soal admin & prompt AI (DECISIONS 2026-10-09).
**2026-10-09 (2):** pengayaan bank SMA putaran 2 (tanpa paket, `pending_review`, soal #1287–#1386 = 100 soal, 4 gambar /gambar/161–164): B. Indonesia 30 (cerpen, drama, puisi, teks informasi), B. Inggris 50 (narrative realistis/fantasi, legenda, fabel, report, news, exposition, perbandingan, prosedur, email), Matematika 20. Stimulus berkode `BK-261009B-*`.
**2026-10-09:** pengayaan bank mapel wajib (tanpa paket, `pending_review`, soal #1138–#1286 = 149 soal, 8 gambar baru /gambar/153–160): SD B. Indonesia 50 + Matematika 15, SMP B. Indonesia 35 + Matematika 10, SMA B. Indonesia 5 + B. Inggris 30 + Matematika 4. Kini setiap subtopik mapel wajib punya ≥ 8 soal (Matematika SD/SMA ≥ 10). Teks mengikuti kerangka per jenjang (panjang & kalimat dicek skrip). Stimulus berkode `BK-261009-*`.
**2026-10-08 (5):** paket #48 TKA SMP Matematika — Paket 2 (30 soal, 4 gambar /gambar/146–149) & #49 TKA SMA Matematika — Paket 5 (25 soal, 3 gambar /gambar/150–152): draf, soal `pending_review`, variasi kompetensi dari referensi admin (konteks/angka/gambar/pembahasan baru — referensi asli ber-copyright tidak disalin). Semua aturan wajib OK; SMA belum memenuhi saran "mayoritas berbasis stimulus" (5/25).
**2026-10-08 (4):** paket #47 TKA SMP Bahasa Indonesia — Paket 1 (draf, 30 soal baru `pending_review`, 6 stimulus × 5 soal, 4 gambar /gambar/142–145: infografis hoaks, artikel + diagram ekskul, poster lomba puisi, denah desa wisata; cerpen alur campuran sudut pandang orang ketiga + puisi). Teks informasi/fiksi 204–212 kata, kalimat ≤ 9 kata (kerangka SMP); 11/11 subtopik; semua aturan OK.
**2026-10-08 (3):** paket #46 TKA SMA Bahasa Inggris — Paket 4 (draf, 30 soal baru `pending_review`, 6 stimulus × 5 soal, 4 gambar baru /gambar/138–141: brosur museum, grafik garis 2 sumbu, label obat, peta jalur taman); semua aturan wajib & saran OK.
**2026-10-08 (2):** landing Gratis vs Premium baru (harga dari DB, contoh hasil tes, tabel lengkap, FAQ bayar QRIS) + admin Langganan baru (statistik, paket dijual/tidak dijual/baru terpisah dari panel buat paket + pratinjau); paket < Rp5.000 tidak dipromosikan (DECISIONS 2026-10-08).
**2026-10-08:** paket #45 TKA SMA Bahasa Inggris — Paket 3 (draf, 30 soal baru `pending_review`, 6 stimulus × 5 soal, 4 gambar baru /gambar/134–137: poster, diagram batang, infografis prosedur, iklan lowongan); semua aturan wajib & saran OK.
**2026-10-07 (8):** paket SD pertama (draf, semua soal baru, `pending_review`): #43 TKA SD Matematika — Paket 1 (30 soal, 3 stimulus), #44 TKA SD Bahasa Indonesia — Paket 1 (6 bacaan × 5 soal); semua aturan paket OK. Tinggal ditinjau & diterbitkan admin.
**2026-10-07 (7):** "Lupa kata sandi" via email (nodemailer 10 + SMTP Hostinger, `/lupa-kata-sandi` → `/atur-ulang-kata-sandi`), `npm run mail:test`/`prod:mail:test`; diuji ujung-ke-ujung dengan SMTP tiruan. Migrasi 0017 produksi: sudah (18/18).
**2026-10-07 (6):** builder "Lengkapi soal yang kurang" (batch kurang → AI menambah ke bacaan yang sama); pdfjs-dist 6.4.299; **database dev dipisah dari produksi**: `.env` = MariaDB lokal `pakartka_dev`, `.env.prod` = Hostinger, `npm run db:dev:sync` (konten saja, tanpa data siswa), perintah produksi `prod:*` (WORKFLOW §6). Migrasi 0017 produksi → `npm run prod:migrate`.
**2026-10-07 (5):** batas akun gratis (1 paket/mapel/jenjang; pembahasan & statistik kelemahan dikunci, kunci jawaban tetap) + popup upgrade di hasil tes + halaman "paket terkunci" (DECISIONS 2026-10-07).
**2026-10-07 (4):** halaman /privasi & /syarat (UU PDP, QRIS DOKU, tanpa perpanjangan otomatis, kebijakan refund) + tautan di footer & form daftar; env CONTACT_EMAIL.
**2026-10-07 (3):** admin pilih Gratis|Premium langsung di daftar Paket Tes
(+ saring akses); dashboard siswa saring Gratis/Premium + banner paket
terkunci; halaman hasil tes jadi 3 tab (Ringkasan · Analisa Kemampuan · Soal &
Pembahasan, satu soal per halaman dengan panel nomor berwarna). Rute lama
/hasil/[id]/pembahasan dialihkan ke tab. Bug lama diperbaiki: reportTargetOf
dipanggil dari server (error di pembahasan & hasil latihan), key ganda &
hydration mismatch di radar.
**2026-10-07 (2):** rebrand → **Pakar TKA**, slogan "Kenali Kelemahan,
Kuasai TKA." — logo di header/footer/auth/ujian, favicon, ikon, manifest,
gambar pratinjau tautan (UI_UX §0). Grafik tren per subdomain di /progres.
**2026-10-07:** pembayaran pindah ke **DOKU Checkout (QRIS)**, Midtrans
dihapus. Diuji dengan server DOKU tiruan (signature diverifikasi, alur beli →
notifikasi → Premium aktif, notifikasi palsu ditolak). Migrasi 0017 (hapus
`orders.snap_token`) BELUM dijalankan — jalankan saat deploy (WORKFLOW §8).
**2026-10-01 (3):** login/daftar dengan Google (aktif setelah env
GOOGLE_CLIENT_ID/SECRET diisi; langkah di WORKFLOW §9).
**2026-10-01 (2):** Fase 3 pembayaran Midtrans selesai (diuji dengan
server Midtrans tiruan; belum dengan key Sandbox asli). Migrasi 0014
sudah dijalankan. Pool MySQL diberi pengaman koneksi idle.
**2026-10-01:** jenjang wajib per akun (paket & latihan disaring per
jenjang), konfirmasi pendaftar opsional (`/admin/pengaturan`,
`/admin/users` dengan tab status, setujui/tolak, ubah jenjang), halaman
Pengaturan di tengah. Migrasi 0013 sudah dijalankan. Akun lama akan diminta
memilih jenjang saat login berikutnya. Berikutnya: Fase 3 pembayaran.
**2026-09-30 (4):** model default `gemini-3-flash-preview`; mode AI soal
grup (bacaan); Latihan AI siswa saat bank kurang; Laporkan soal + antrean
`/admin/laporan`; stimulus bisa diedit & diterbitkan. Migrasi 0012 sudah
dijalankan (sempat gagal di FK bernama > 64 karakter — lihat DECISIONS).
**Fase 2 & 2.5 selesai** (belum diuji dengan key Gemini asli).
**2026-09-30 (3):** Fase 2 (AI admin) selesai: key Gemini per user,
generate soal baru / variasi / dari gambar, galeri gambar di DB, bank
soal berjenjang. Migrasi 0011 sudah dijalankan. Belum diuji dengan key
Gemini asli. Berikutnya: Fase 2.5 langkah 6 (soal AI latihan siswa saat
bank kurang) & 7 (laporkan soal).
**2026-09-30 (2):** Latihan Kelemahan bank-only selesai (Fase 2.5
langkah 5) + migrasi 0010 dijalankan. Berikutnya: Fase 2 (key Gemini
siswa di Pengaturan + client Gemini) lalu langkah 6 (soal AI saat bank
kurang).
**2026-09-30:** demo publik `/tes/demo` jadi 10 soal + halaman hasil
`/tes/demo/hasil` (skor, radar subdomain, rencana belajar, pembahasan, CTA
daftar); pop-up tengah saat mengumpulkan tes; panel stimulus di atas soal.

**Database 2026-09-25:** tersambung ke Hostinger (MariaDB 11.8, via
Remote MySQL; `npm run db:check`). Migrasi 0000–0006 **sudah
dijalankan**, seed kerangka asesmen sudah masuk (3 jenjang, 26 mata uji,
97 domain, 268 subdomain).

**Auth 2026-09-25:** Better Auth (email/password) terpasang — tabel
`sessions`/`accounts`/`verifications`, `users` tanpa `password_hash`
(password di `accounts.password`), id INT serial, role via
`npm run user:role -- <email> admin`. `/dashboard`, `/pengaturan`,
`/hasil` wajib login; `/admin/*` wajib admin; action import & template
cek admin. Migrasi 0007–0008 sudah dijalankan; alur daftar → masuk →
keluar, blokir siswa dari /admin, salah password, `?next`, dan open
redirect sudah diuji end-to-end di DB asli (akun uji dihapus lagi).
**Simpan soal 2026-09-26:** form Tambah Soal, form Stimulus, dan
konfirmasi import Excel menyimpan ke DB (draft) lewat server action
(`src/server/actions/questions.ts`, `confirmQuestionImport`); Bank Soal
& halaman Stimulus membaca DB (`src/server/queries/question-bank.ts`);
tombol Terbitkan/Jadikan draft. Kolom JSON pakai `jsonText` (aman untuk
MariaDB). **Belum diuji end-to-end di DB** — koneksi dari laptop sering
ditolak karena IP seluler berganti-ganti (lihat WORKFLOW §6/§7).
Migrasi `0001_*` (hapus `score_weight`/`tkp_weighted`) sudah dijalankan
bersama migrasi lain (lihat status Database di atas).

**Optimasi 2026-09-24:** rumus KaTeX dirender di server
(`math-render.ts` → `ExamQuestion.html`), metadata SEO + `robots.txt`/
`sitemap.xml` (butuh env `SITE_URL`), halaman akun/admin `noindex`,
header keamanan di `next.config.ts`, font Geist diperbaiki.

**Fase 1.5 2026-09-25:** 1.5a–1.5d selesai (bagian tanpa DB) — skema &
validasi 3 bentuk soal + stimulus, skor benar-penuh, UI ujian per bentuk
+ panel stimulus, import Excel multi-bentuk (`bentuk_soal`, kunci ganda,
`kategori`, `kode_stimulus` + sheet Stimulus), form soal `/admin/soal/baru`,
kelola stimulus `/admin/soal/stimulus`, logika paket soal grup utuh.
Migrasi 0002–0006 sudah dijalankan (2026-09-25). Sisa Fase 1.5: 1.5e (AI) dan
bagian yang menunggu DB (simpan soal/stimulus, UI susun paket).

**Kerangka asesmen 2026-09-24:** `asesmen/*.json` jadi sumber hierarki
konten (lihat `asesmen/README.md`). Migrasi `0002`/`0003` (tabel
`subjects`, kolom `code`, `cognitive_level`) + seed
`npm run db:seed:asesmen` sudah dijalankan ke DB (2026-09-25).
Import Excel kini pakai `kode_subdomain`; konteks prompt AI siap di
`src/server/asesmen/generation-context.ts`.

**UI 2026-09-24:** semua halaman dibangun ulang sesuai layar Stitch
"Web Tes Premium" (peta layar → file di `docs/UI_UX.md` §8): landing,
masuk/daftar (validasi Zod, belum ada sesi), dashboard siswa, pengerjaan
tes (grup route `(exam)`), hasil & analisis (`/hasil/demo`, radar chart),
admin dashboard/user/bank soal/import. Data contoh di
`src/lib/demo-data.ts` — hapus bertahap saat query DB siap. Import Excel
sudah jalan sampai pratinjau (`src/server/actions/question-import.ts`).

**Fase 1 — MVP, bagian non-database selesai.** Logika skor
(`src/server/services/scoring.ts`), agregasi subtopik/topik
(`analytics.ts`), skema Zod (`src/lib/validation/`), parser & template
Excel import (`question-import.ts`), dan komponen UI ujian
(`src/components/tes/`: timer server-side, navigasi, ragu-ragu, autosave,
KaTeX) sudah jadi + unit test (`npm test`, Vitest). Pratinjau UI ujian di
`/tes/demo` (data contoh, hapus setelah attempt pakai DB).
**Tertunda (butuh DB):** koneksi MySQL, auth, semua CRUD admin, attempt
asli, halaman hasil. Git remote/deploy juga belum.

_Update baris ini setiap sesi kerja selesai, supaya sesi Claude Code
berikutnya langsung tahu posisi tanpa baca ulang riwayat chat._

## Fase 0 — Setup proyek (sekarang)

- [x] `npx create-next-app` (TypeScript, App Router, Tailwind, ESLint)
- [x] Install shadcn/ui, Drizzle ORM + Drizzle Kit, Zod, Better Auth
- [x] Koneksi ke MySQL Hostinger (env `DATABASE_URL`) — MariaDB 11.8
      via Remote MySQL, cek dengan `npm run db:check`
- [x] Setup Git + repo GitHub (`origin` sudah diatur ke
      `github.com/alimka21/tka_cpns`)
- [x] Push awal, sambungkan Hostinger auto-deploy dari `main` (deploy berhasil 2026-09-29)
      - Build produksi pakai `next build --webpack` (Turbopack crash di
        PostCSS saat build Hostinger — lihat DECISIONS 2026-09-29).
        Node 22 di hPanel; env: DATABASE_URL, BETTER_AUTH_SECRET,
        BETTER_AUTH_URL, ENCRYPTION_SECRET, SITE_URL.

## Fase 1 — MVP fungsional

- [x] Auth: register/login, role student/admin — Better Auth, teruji
      end-to-end di DB Hostinger
- [x] Skema Drizzle: users, categories, topics, subtopics, questions,
      question_options, question_explanations, test_packages,
      test_package_questions, entitlements, attempts, attempt_answers,
      attempt_subtopic_scores — semua tabel Fase 1 sudah ada & termigrasi
- [x] Admin: kategori/topik/subtopik — diganti seed dari kerangka asesmen
      (`npm run db:seed:asesmen`) + penjelajah read-only `/admin/topik`
- [x] Admin: CRUD soal manual (dengan KaTeX preview) — tambah,
      `/admin/soal/[id]` edit & hapus, pratinjau langsung di form; soal
      yang sudah dijawab/masuk paket dikunci sebagian
      (`editLockViolation`, DECISIONS 2026-09-29)
- [x] Admin: import soal via Excel (template + validasi + preview)
      — selesai: template, validasi, pratinjau, simpan draft ke DB
- [x] Admin: susun paket tes (pilih soal, atur durasi & poin per soal)
      — `/admin/paket-tes/baru` & `/admin/paket-tes/[id]`, soal grup
      stimulus otomatis ikut utuh, validasi urutan di server; daftar
      paket bisa difilter jenjang & mapel (`?jenjang=&mapel=`)
- [x] Admin: terbitkan paket beserta soal yang belum tayang sekaligus
      (konfirmasi di daftar Paket Tes, satu transaksi)
- [x] Admin: Impor PDF dengan Gemini (`/admin/soal/import-pdf`) — PDF
      (termasuk scan) → bacaan, soal, kunci, potongan gambar → pratinjau →
      simpan `pending_review` + paket draf (docs/AI_GENERATION.md §10)
- [x] Admin: Buat Paket Otomatis — bank belum terpakai + AI menambal
      kekurangan per subtopik/bentuk (docs/AI_GENERATION.md §11)
- [x] Admin: Pratinjau Paket `/admin/paket-tes/[id]/pratinjau` (2026-10-03):
      kesiapan terbit (aturan wajib + saran + soal belum tayang/tanpa
      pembahasan/dilaporkan), mode "Tinjau kunci & pembahasan" (filter,
      setujui per soal, edit soal) & mode "Tampilan siswa" (komponen ujian
      asli, tanpa kunci, jawaban tidak disimpan)
- [x] Bank Soal: filter per paket (`?paket=<id>` / `tanpa`) + tombol "Terbitkan semua" sesuai filter (2026-10-06)
- [x] Admin: entitlement manual (kasih akses paket premium ke user) —
      per paket di `/admin/paket-tes/[id]` (cari user → beri/cabut akses)
- [x] Student: lihat daftar paket tes (gratis/premium, lock kalau belum
      punya entitlement) — dashboard, `listPackagesForStudent`
- [x] Student: kerjakan tes — timer server-side, autosave jawaban,
      navigasi soal, submit — `/tes/[packageId]`, resume attempt
      in_progress, auto-expire attempt yang ditinggal tanpa submit
- [x] Finalize attempt: hitung skor, simpan ringkasan subtopik —
      `finalizeAttempt` (transaksi: attempts + attempt_subtopic_scores),
      dipanggil dari submit siswa & dari auto-expire
- [x] Student: halaman hasil — skor total + grafik per subtopik + riwayat
      — `/hasil/[attemptId]` dari data asli (`getAttemptResult`); riwayat
      & subtopik terlemah di dashboard (`listStudentHistory`,
      `getWeakestSubtopicForStudent`)

## Fase 1.5 — Bentuk soal TKA lengkap & soal grup stimulus

Kerangka asesmen (`asesmen/*.json` → `bentuk_soal`, `jenis_soal`) memakai
3 bentuk soal + soal grup; sistem saat ini baru PG tunggal.
**Urutan penting:** kerjakan 1.5a (skema) *sebelum* tabel `attempts`/
`attempt_answers` dibuat di Fase 1, supaya format jawaban tidak perlu
dimigrasi ulang. Sisanya (1.5b–e) berjalan paralel dengan Fase 1.

**Keputusan (ditetapkan 2026-09-25, lihat `docs/DECISIONS.md`):**
skor benar penuh atau 0 untuk semua bentuk; MCMA 4–5 opsi dengan 1 s.d.
(jumlah opsi − 1) kunci; Kategori 3–5 pernyataan, pasangan Benar/Salah
atau Sesuai/Tidak Sesuai; stimulus boleh lintas subdomain.

### 1.5a Skema & validasi (fondasi)
- [x] `questions.type` → enum `pg` | `pgk_mcma` | `pgk_kategori`
      (ganti `single_choice`, migrasi data `single_choice` → `pg`)
- [x] `questions.category_labels` (JSON, nullable) — pasangan kategori
      untuk PGK Kategori, mis. `["Benar","Salah"]`
- [x] `question_options.correct_category` (nullable) — kunci per
      pernyataan untuk PGK Kategori; `is_correct` tetap untuk PG & MCMA
- [x] Tabel `stimuli`: id, code (unique), title, content (teks/KaTeX),
      image_url, status, created_by, created_at
- [x] `questions.stimulus_id` (fk nullable) + `questions.stimulus_order`
      — `jenis_soal` = grup bila `stimulus_id` terisi
- [x] `attempt_answers.response` (JSON) menggantikan
      `selected_option_id` — format dikunci di Zod `answerResponse` &
      `docs/DATABASE.md` (`{type,optionId}` | `{type,optionIds}` |
      `{type,answers:[{optionId,category}]}`); tabelnya dibuat bersama
      attempts di Fase 1
- [x] Zod: `questionInput` jadi discriminated union per bentuk (aturan
      jumlah opsi/kunci di atas) + `stimulusInput` + `answerResponse`
- [x] Update `docs/DATABASE.md` (skema + aturan skor per bentuk)

### 1.5b Penskoran & analitik
- [x] `scoring.ts`: `scoreQuestion` per bentuk; opsi/pernyataan yang
      bukan milik soal tetap diabaikan (anti manipulasi payload)
- [x] Definisi "terjawab": PG 1 opsi; MCMA ≥1 opsi; Kategori semua
      pernyataan terisi (sebagian terisi = `partial`: dihitung dijawab
      untuk statistik kosong, skor 0; UI menandainya "belum lengkap")
- [x] `analytics.ts` tidak berubah (tetap per subdomain) — tambah test
      untuk soal grup yang subdomainnya berbeda-beda
- [x] Unit test tiap bentuk: benar penuh, sebagian, salah, kosong,
      payload manipulasi

### 1.5c UI pengerjaan tes
- [x] `ExamQuestion` & `ExamAnswerState` membawa `type`,
      `categoryLabels`, `stimulus` — tetap **tanpa** kunci jawaban
- [x] `QuestionView` per bentuk: radio (PG), checkbox + petunjuk
      "jawaban benar bisa lebih dari satu" (MCMA), tabel pernyataan × kategori
      dengan radio per baris (Kategori; di HP jadi kartu per pernyataan)
- [x] Panel stimulus: desktop split (stimulus kiri, scroll sendiri;
      soal kanan), HP bagian "Baca stimulus" yang bisa dilipat
- [x] Navigator menandai soal satu grup (label stimulus) dan status
      "belum lengkap" untuk Kategori yang baru sebagian terisi
- [x] Autosave & `saveAnswer` memakai payload `response` baru
- [x] `/tes/demo`: contoh 1 soal tiap bentuk + 1 grup stimulus 2 soal
- [x] Halaman hasil/pembahasan: tampilkan kunci per bentuk (setelah
      attempt selesai saja) — `/hasil/[attemptId]/pembahasan`
      (`getAttemptReview`), filter semua/salah/kosong/benar, stimulus
      grup, tabel kunci PGK Kategori

### 1.5d Admin & import
- [x] Form soal manual: pilih bentuk → field menyesuaikan (kunci tunggal
      / kunci ganda / kategori per pernyataan), pilih stimulus opsional
      — `/admin/soal/baru`, validasi aktif; simpan menunggu DB
- [x] Kelola stimulus: daftar, buat, lihat soal yang memakainya —
      `/admin/soal/stimulus` (data contoh); edit & simpan menunggu DB
- [x] Bank soal: badge bentuk & penanda grup stimulus, filter per bentuk
- [x] Susun paket tes: soal grup masuk utuh & berurutan (tidak bisa
      diambil sebagian) — logika `completeGroups` & `validatePackageOrder`
      + UI `/admin/paket-tes`
- [x] Import Excel: kolom `bentuk_soal` (pg/pgk_mcma/pgk_kategori),
      `kunci` multi (`A,C` untuk MCMA; `B,S,B` untuk Kategori),
      `kategori` (`Benar/Salah` | `Sesuai/Tidak Sesuai`),
      `kode_stimulus` + sheet "Stimulus" (kode, judul, teks)
- [x] Template & petunjuk import diperbarui + test parser per bentuk

### 1.5e AI (menyambung Fase 2)
- [x] `buildGenerationContext`/`buildAiPrompt` menerima bentuk soal +
      format output JSON per bentuk + mode grup (1 stimulus + N soal)
- [x] Skema Zod output AI per bentuk (`services/ai-questions.ts`)

## Fase 2 — AI generate soal

Rancangan: `docs/AI_GENERATION.md` (Jalur A + fondasi §2–3).

- [x] Halaman pengaturan: simpan Gemini API key user (terenkripsi) —
      `/pengaturan`, diuji ke Gemini dulu, AES-256-GCM (`crypto.ts`)
- [x] Server action generate soal by subdomain/jumlah/kesulitan/level —
      `/admin/soal/generate-ai`, 3 mode: **soal baru**, **variasi soal**
      (modifikasi soal bank, tombol "Variasi AI"), **dari gambar**
      (beberapa soal dari 1 gambar galeri, Gemini multimodal)
- [x] Generate AI untuk semua bentuk soal (PG, PGK MCMA, PGK Kategori)
      — soal grup berbasis stimulus: mode "Soal grup (bacaan)" (AI tulis
      bacaan baru → stimulus Draft, atau tambah soal ke stimulus yang ada;
      bentuk campuran)
- [x] Validasi output AI dengan Zod per soal (+ opsi ganda, KaTeX,
      duplikat bank), retry sekali untuk kekurangannya
- [x] Admin: antrian review soal AI — hasil `pending_review`; antrean di
      halaman Generate AI & filter Bank Soal (sumber AI); approve =
      Terbitkan, edit = `/admin/soal/[id]`, reject = hapus
- [x] Galeri gambar soal `/admin/soal/gambar` (unggah banyak, disimpan di
      DB terkompres WebP, disajikan `/gambar/[id]`), pemilih gambar di
      form soal
- [x] Bank soal berjenjang: jenjang → mapel → topik → subtopik dengan
      hitungan per level, filter & paginasi di server
- [x] Uji dengan API key Gemini asli di produksi — 2026-10-07: 40 panggilan sukses
      (109 soal), paket otomatis #41 dari builder grup bacaan

## Fase 2.5 — Diagnosa & latihan adaptif per siswa

Rancangan lengkap: `docs/AI_GENERATION.md` (Jalur B, urutan kerja §8).
Keputusan: bank dulu → AI menambal; soal AI latihan langsung dipakai
(label "Latihan AI", bukan skor resmi); key Gemini milik siswa.

- [x] Service `diagnose()` (akurasi per subdomain, bobot data terbaru,
      status & prioritas) + unit test — `services/diagnosis.ts`, jendela
      ±20 soal terbaru, min 3 soal; dipakai juga kartu prioritas dashboard
- [x] Halaman `/progres` (peta kemampuan, tren, ringkasan kalimat) &
      `/riwayat` (filter jenjang) — `queries/progress.ts`. Tren per
      subdomain: grafik mini di tiap baris peta + grafik "Tren per
      subdomain" (akurasi per tes/latihan + akurasi berjalan, batas 50/75%,
      pemilih subdomain) — 2026-10-07.
- [x] Tabel `practice_sessions` & `practice_session_items`; latihan
      kelemahan **bank-only** dengan pembahasan langsung per soal —
      `/latihan` (pilih ≤3 subdomain, 5–20 soal), `/latihan/[id]`,
      `/latihan/[id]/hasil` (perubahan diagnosa sebelum → sesudah);
      riwayat latihan di `/riwayat?jenis=latihan`. Migrasi 0010 sudah
      dijalankan ke DB (2026-09-30)
- [x] Tabel `practice_questions` + generate AI saat bank kurang (key
      siswa), label "Latihan AI", batas 10 panggilan / 24 jam —
      `services/practice-ai.ts`; kesulitan & level ikut akurasi siswa
- [x] Laporkan soal (siswa) + antrian laporan (admin) — tombol
      "Laporkan soal" di pembahasan tes & latihan (soal bank maupun
      Latihan AI), `/admin/laporan` dengan badge jumlah di menu

## Fase 3 — Monetisasi

- [x] Payment gateway: **DOKU Checkout, QRIS saja** (redirect, menggantikan
      Midtrans 2026-10-07) — `services/doku.ts` + `doku-core.ts`, webhook
      `/api/doku/notification` (signature HMAC + cek ulang Check Status API)
- [x] Alur checkout → Premium aktif otomatis (`memberships`, bukan
      entitlement per paket): `/langganan` → bayar → webhook →
      `applyDokuStatus` (idempoten, perpanjang masa aktif)
- [x] Halaman riwayat transaksi user (`/langganan`) & admin
      (`/admin/langganan`: paket langganan, anggota, beri/cabut manual)
- [x] Gating: akun gratis = paket `is_premium=false`; Premium = semua paket
      premium jenjangnya + Latihan Kelemahan
- [x] Midtrans Snap dipasang lagi berdampingan DOKU (`PAYMENT_PROVIDER`) — 2026-10-13;
      uji Sandbox asli oleh admin berhasil (QRIS via simulator → Premium aktif)
- [x] ~~Midtrans Production~~ — tidak dilanjutkan; DOKU dipakai (2026-10-19)
- [x] DOKU Production aktif: QRIS utama + metode lain, webhook + override notification URL,
      uji transaksi nyata berhasil (2026-10-19, WORKFLOW §8.1)
- [x] Pilih cara bayar saat membeli Premium (QRIS utama) — 2026-10-19
- [x] Menu admin Transaksi (verifikasi, rekap pendapatan) & kelola Premium per user — 2026-10-16
- [x] Pembayaran QRIS manual + kode unik + konfirmasi admin (2026-10-16) — dipakai sampai gateway aktif
- [ ] Email/WA notifikasi pembayaran otomatis ke siswa (opsional; kini hanya tombol
      "Kabari via WhatsApp" manual di Transaksi untuk QRIS manual)
- [ ] Rekonsiliasi pembayaran DOKU vs Transaksi (otomatis/laporan) — saat ini manual (WORKFLOW §8.1 langkah 8)
- [x] Ganti kata sandi di Pengaturan/Profil (+ "Buat kata sandi" untuk akun Google-only) — 2026-10-02
- [x] Admin: atur ulang kata sandi user (kata sandi sementara tampil sekali, hanya hash disimpan) — 2026-10-07
- [x] Lupa kata sandi (link reset via email, 1 jam, sekali pakai) — 2026-10-07; aktif setelah env SMTP diisi di hPanel (WORKFLOW §10)

## Fase 4 — Pengerasan (sebelum ramai dipakai)

- [x] Load test alur pengerjaan tes bersamaan — `npm run loadtest` (2026-10-03;
      150 siswa stres tanpa error, WORKFLOW §11). Uji HTTP publik ke produksi 2026-10-14 (20 bersamaan / 137 req/dtk tanpa error; batas = CDN per IP). Belum: uji HTTP alur ujian ke produksi (perlu izin user, WORKFLOW §11b)
- [x] Review index database & query lambat — migrasi 0016 (12 index) + cache
      detail paket + autosave 1 query lebih sedikit (DECISIONS 2026-10-03)
- [x] Manajemen User: filter, tab status, statistik & paginasi (50/hal) di server via query string (2026-10-06)
- [x] Satu akun siswa = satu perangkat (anti pinjam akun) — 2026-10-16
- [ ] Uji HTTP alur ujian ke produksi (WORKFLOW §11b, perlu izin pemilik produk)
- [ ] Smoke test otomatis halaman utama setelah build (mencegah 500 seperti 2026-10-21)
- [ ] Rencana migrasi ke VPS Hostinger kalau trafik naik (catatan: build Hostinger dibatasi thread, lihat 2026-10-19 (3))
- [x] Backup otomatis database — 2026-10-14: `/api/cron/backup` (cron hPanel) + `/admin/backup` + `prod:db:backup`; aktif setelah env CRON_SECRET & cron dipasang (WORKFLOW §14). Email salinan belum diuji dengan SMTP asli

## Prinsip urutan kerja

Kerjakan fase secara berurutan. Jangan mulai Fase 2 (AI) sebelum alur
pengerjaan tes & skor di Fase 1 benar-benar teruji — fitur AI tidak ada
gunanya kalau alur ujian intinya belum solid.
