# Log Keputusan (ADR Ringkas)

Tambahkan entri baru di **atas** (terbaru dulu). Satu entri = beberapa
baris saja. Ini menggantikan penjelasan panjang di chat supaya sesi
Claude Code berikutnya tahu "kenapa" tanpa baca ulang riwayat percakapan.

Format:
```
## 2026-11-03 — Atribusi UTM, lead magnet /materi, laporan /admin/atribusi
Keputusan: utm_* ditangkap `src/proxy.ts` → cookie httpOnly `pk_attr` (first tidak ditimpa,
last diperbarui, 30 hari), disalin ke `user_attribution` di hook `user.create.after` (gagal →
diabaikan, daftar tetap jalan). Tanpa IP/perangkat (pengguna anak). Link internal membawa
utm_* (`UtmLink`) karena cookie hilang bila pengguna pindah dari browser Instagram.
Lead magnet disimpan di DB (MEDIUMBLOB ≤10 MB) seperti gambar soal; isi file di LRU memori
(kunci `id:updated_at`) + metadata TTL 15 detik. Cache disimpan di `globalThis` karena route
handler & server action dibundel terpisah oleh Next (variabel modul tidak dibagi → invalidasi
admin tidak sampai). `created_at` unduhan & atribusi ditulis dari JS (UTC), bukan DEFAULT now()
yang mengikuti zona waktu server DB — supaya sebanding dengan `users.created_at` (Better Auth).
Laporan: kohort = siswa yang daftar di rentang (WIB); Premium = order `paid` kapan pun; default
first-touch; unduhan admin tidak dihitung.
Alternatif ditolak: file di disk/public (hilang saat redeploy, tidak bisa cek sesi); pelacak
pihak ketiga (data anak, kebijakan privasi).

## 2026-11-02 — Impor soal lepas ke bank soal tanpa paket (`import-package.ts`)
Bila semua baris data `bankOnly: true`, skrip tidak membuat paket dan tidak menjalankan aturan paket —
cukup menambah soal (+ gambar SVG) ke bank soal berstatus `pending_review`. Dipakai untuk 3 soal SD
Matematika bergambar (`scripts/paket-data/sd-mtk-lepas-1.ts`: penggaris, simetri lipat, diagram batang),
sudah diimpor ke produksi: soal #1861–#1863, gambar #203–#205.

## 2026-11-02 — Paket TKA SD Matematika Paket 5 & B. Indonesia Paket 4 (data siap impor, ditulis Claude)
SD hanya 2 mata uji. Pola sama dengan SD/SMP Mat Paket 4: pembahasan menilai setiap pilihan,
pengecoh dari miskonsepsi nyata, tema tidak mengulang paket SD sebelumnya & bank. Belum diimpor
(dry run lokal OK, semua aturan & saran lolos, gambar dicek visual).
- **`sd-mtk-p5.ts`** — 3 gambar: arsiran kue lapis (pecahan senilai/penjumlahan), jajargenjang &
  segitiga pada kertas berpetak (luas), dua gelas ukur (membaca skala, konversi). Stimulus tabel
  cara pergi ke sekolah. 18 PG · 6 MCMA · 6 Kategori; L1 7 · L2 15 · L3 8.
- **`sd-bind-p4.ts`** — 2 gambar: poster bazar tukar buku (16–18 Nov 2026, Senin–Rabu) &
  infografis Isi Piringku. Bacaan gunung api, cerita lomba lari, puisi guru, fabel landak
  (151–154 kata, puisi 58). 18 PG · 6 MCMA · 6 Kategori; 10/10 subtopik × 3; mudah 6 · sulit 8.
- **`sd-bind-p5.ts`** (agar jumlah paket B. Indonesia = Matematika, 5) — 2 gambar: label kemasan susu
  (fiktif, baik digunakan sebelum 15 01 2027) & undangan pentas seni (Sabtu, 12 Des 2026). Bacaan orang
  utan, cerita kue bolu, puisi kucing, fabel burung hantu (152–160 kata, puisi 53). Komposisi sama.

## 2026-11-01 — Laporan soal: 14 soal diperbaiki di produksi, bug "Pilih level kognitif"
- Bug: "Terapkan perbaikan" (Laporan Soal) ditolak "Pilih level kognitif" untuk soal lama tanpa
  level di mapel yang memakai level (mis. PPKn #575). `updateQuestionAction` kini membolehkan
  level kosong bila soal tersimpan memang belum punya level (`57aff9f`).
- Kunci ke-14 soal benar; keluhan "jawaban benar tapi disalahkan" dicek dari jawaban tersimpan:
  pelapor menandai semua pernyataan Kategori "Benar" atau memilih sebagian kunci MCMA. Perbaikan
  hanya teks: #286 (ukuran gambar tidak lengkap → ukuran ditulis di soal), #155 (`\t` dari
  `\times` jadi TAB — satu-satunya di DB), #551 (Mr CH₄, hapus label "[Soal tambahan]"),
  #1250/#1300 (kalimat soal), pembahasan semua soal kini menilai setiap pilihan + aturan skor
  MCMA/Kategori. Laporan ditutup. #120: 49% siswa memilih E (kunci D, soal TKA 2025) — dipantau.

## 2026-10-31 — Font situs jadi serif: kelas next/font HTML ≠ CSS di build Hostinger
Gejala: setelah deploy 2026-10-31 13:15 seluruh pakartka.com tampil Times. Penyebab: HTML memakai
kelas `__variable_64a611`, CSS build yang sama mendefinisikan `--font-jakarta` di
`.__variable_f884cf` → variabel tak terdefinisi → `font-family` tidak valid → serif bawaan browser.
Build lokal konsisten (keduanya 64a611); beda hash muncul di build server (dugaan: kompilasi
server & client Hostinger tidak deterministik untuk next/font). Perbaikan: `var(--font-jakarta,
"Plus Jakarta Sans", "Plus Jakarta Sans Fallback")` di `--font-sans` — nama @font-face tidak
di-hash, jadi font tetap benar walau kelas tidak cocok. Cek setelah deploy: kelas `__variable_*`
di `<html>` harus ada di CSS `/_next/static/css/*.css`.

## 2026-10-31 — Paket TKA SD & SMP Matematika — Paket 4 (data siap impor, ditulis Claude)
Permintaan: 2–4 gambar baru per paket, pembahasan lebih rinci yang menilai **setiap pilihan**
(kenapa benar/salah; pengecoh dirancang dari miskonsepsi nyata). Format pembahasan: langkah
penyelesaian → "Cek setiap pilihan:" satu butir per opsi; Kategori: satu butir per pernyataan.
Belum diimpor (dry run lokal OK, semua aturan & saran lolos, gambar dicek visual).
- **`sd-mtk-p4.ts`** (5 opsi, gaya Paket 1): stimulus resep bolu (pecahan), dinding gudang
  (gambar: persegi panjang + segitiga, pintu), diagram batang tiket; gambar jaring-jaring kubus
  (5 rangkaian, 3 valid). 18 PG · 6 MCMA · 6 Kategori; L1 6 · L2 16 · L3 8.
- **`smp-mtk-p4.ts`** (4 opsi PG, gaya SMP Paket 3): gambar garis sejajar + transversal, segitiga
  pada koordinat (refleksi/translasi/rotasi), diagram garis penjualan. 10/10 subtopik × 3 soal;
  18 PG · 6 MCMA · 6 Kategori; L1 7 · L2 14 · L3 9. Lokal sudah punya SMP Mat Paket 1–3 → Paket 4.

## 2026-10-31 — Paket TKA SD Matematika & Bahasa Indonesia — Paket 3 (data siap impor, ditulis Claude)
Acuan: kerangka `asesmen/tka-sd.json` + pola Paket 1 (#43, #44): komposisi bentuk, gaya
pembahasan (pengecoh dijelaskan), 5 opsi untuk PG/MCMA. Tema tidak mengulang Paket 1/2 & bank.
Belum diimpor ke database mana pun (lokal: dry run OK, semua aturan & saran lolos).
- **`sd-mtk-p3.ts`**: 3 stimulus (koperasi sekolah, darmawisata, bank sampah) + 17 soal tunggal,
  tanpa gambar. 18 PG · 6 MCMA · 6 Kategori; D1 11 · D2-S1 6 · D2-S2 7 · D3 6; L1 7 · L2 14 · L3 9.
- **`sd-bind-p3.ts`**: 6 bacaan × 5 soal (angklung, celengan ayam, hutan bakau, puisi nelayan,
  cuci tangan, fabel anak bebek). Bacaan 151–154 kata (puisi 51), kalimat ≤ 10 kata.
  18 PG · 6 MCMA · 6 Kategori; 10/10 subtopik (D2-S1 4, D2-S2 2, lainnya 3); mudah 6 · sulit 8.

## 2026-10-24 — Program referal: kode per user, komisi per pembayaran, transfer manual
- Peran tidak berubah (user/premium/admin); setiap user punya kode acak 7 karakter
  (`users.referral_code`, dibuat saat daftar / lazy untuk akun lama). Pendaftar mengisi
  "Kode referal (opsional)" atau lewat `/daftar?ref=KODE` → `users.referred_by_user_id`.
  Akun Google / lupa isi: boleh isi di `/referal` ≤7 hari & sebelum bayar pertama.
- Komisi = `floor(nominal lunas × persen)`, satu baris per order (`referral_commissions.order_id`
  unik → webhook idempoten), dicatat di `applyPaymentUpdate`; termasuk perpanjangan; refund →
  `void` bila belum ditransfer. Persen di Pengaturan (`referral.commissionPercent`, default 20%),
  disimpan per baris supaya perubahan tidak mengubah komisi lama.
- Tidak ada payout otomatis: admin transfer manual lalu "Catat pembayaran" di `/admin/referal`
  (semua pending → paid, salinan rekening tujuan disimpan di `referral_payouts`).
- Nama teman di halaman siswa disamarkan ("Budi S."); admin melihat nama & kontak lengkap.

## 2026-10-26 — Kunci server action tetap + muat ulang otomatis saat error
- Log Hostinger: "Failed to find Server Action … older or newer deployment" setelah deploy. Next
  memakai kunci enkripsi sebagai salt ID action; Hostinger build dari folder bersih → kunci & semua
  ID baru tiap deploy. Solusi: env `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` tetap (WORKFLOW §3a);
  terbukti dua build bersih dengan kunci sama → ID identik.
- `app/error.tsx` + `app/global-error.tsx` (ErrorScreen): muat ulang otomatis sekali per halaman per
  menit, lalu pesan Indonesia + kode digest. Menggantikan "This page couldn't load".

## 2026-10-26 — Dukungan teks Arab (soal Bahasa Arab)
- `lib/text-direction.ts`: paragraf/sel/pilihan jawaban yang hurufnya Arab SEMUA → `dir="rtl"`;
  teks campuran (soal/pembahasan Indonesia yang mengutip Arab) tetap LTR dan tiap potongan Arab
  dibungkus `<bdi dir="rtl">` (kata **tebal** di dalam kalimat Arab ikut satu potongan).
  `dir="auto"` ditolak: pembahasan yang diawali kutipan Arab ikut terbalik.
- Font Arab self-host `public/fonts/noto-naskh-arabic.woff2` (OFL) via @font-face "Pakar Arabic"
  dengan `unicode-range` Arab + `size-adjust: 125%`, diletakkan PERTAMA di `--font-sans` — fallback
  Jakarta (Arial) juga punya glyph Arab sehingga huruf tampil kecil & sambungannya terputus.
- Gambar SVG berteks Arab: `direction="rtl"` (tanda baca & angka di sisi yang benar).

## 2026-10-26 — Autosave ujian: cadangan lokal + alasan gagal yang jelas
- Keluhan siswa "Gagal menyimpan — periksa koneksi" (25 Okt ±22.58 WIB) terjadi saat CDN Hostinger
  memblokir semua request (403). Autosave lama mengulang tanpa batas dengan pesan yang sama.
- Kini: jawaban yang belum terkirim dicadangkan di localStorage per attempt
  (`pakartka:jawaban:<attemptId>`), dipulihkan & dikirim ulang saat halaman dibuka lagi; coba ulang
  bertahap (3→30 dtk) + langsung saat online/tab aktif; setelah 3 gagal muncul tombol "Muat ulang".
  Server mengembalikan `code` (session/closed/invalid) → client berhenti mencoba & menampilkan
  jalan keluar (masuk lagi / lihat riwayat). Error lempar (jaringan, 403, versi baru setelah
  deploy) dianggap sementara.

## 2026-10-25 — Checkout gateway dipakai ulang saat siswa menekan "Bayar" lagi
- Sebelumnya setiap klik "Bayar" membuat transaksi DOKU baru → puluhan transaksi PENDING di
  dashboard DOKU (checkout dibuka lalu tidak dibayar). Kini order pending milik user dengan paket,
  nominal & metode sama, umur < 45 menit (checkout berlaku 60 menit) dipakai ulang
  (`pickReusableCheckout`, billing.createOrder). Ganti metode → checkout baru.

## 2026-10-25 — CDN Hostinger dinonaktifkan (perlindungan edge memblokir webhook DOKU)
- Gejala: semua request (browser, Googlebot, POST `/api/doku/notification`) dibalas 403 halaman
  "Checking your browser" dari `server: hcdn`, meski Level Keamanan CDN "Rendah". Penyebab: WAF
  kebijakan default deny + perlindungan edge otomatis (kemungkinan dipasang Hostinger saat Next.js
  16.3.8 rentan). Default WAF sudah diubah ke allow, tetapi edge tetap memblokir → CDN dimatikan
  (hPanel → Performa → CDN). Setelah itu semua 200 dan webhook sampai ke aplikasi.
- Jangan aktifkan CDN lagi sebelum ada pengecualian path untuk `/api/doku/notification`. Setelah
  mengaktifkan: tes `curl -X POST https://pakartka.com/api/doku/notification` harus 401 (bukan
  403), lalu cek Googlebot & satu transaksi DOKU.

## 2026-10-20 — "Perbaiki dengan AI" di Laporan Soal: usulan, bukan perubahan otomatis
Gemini (key admin, sesuai aturan key per user) menerima soal + opsi + kunci + pembahasan +
stimulus + semua laporan terbuka + catatan admin, lalu mengembalikan JSON (valid/tidak,
analisis, usulan). Output divalidasi Zod + aturan bentuk soal (`questionInput`); jumlah opsi
wajib sama. Soal yang sudah dijawab: usulan perubahan kunci dibuang & ditandai (konsisten
dengan `editLockViolation`). Penyimpanan hanya lewat `updateQuestionAction` setelah admin
meninjau/menyunting. Hanya soal bank — soal Latihan AI privat milik siswa. Batasan: AI tidak
melihat gambar soal (hanya teks).

## 2026-10-19 — DOKU sebagai satu-satunya gateway; pilih cara bayar dengan QRIS utama
DOKU Production aktif (Midtrans/Xendit tidak dilanjutkan; kode backend tetap untuk order
lama). Saat membeli, siswa memilih cara bayar: QRIS (utama, `payment_method_types: ["QRIS"]`)
atau metode lain (`[]` = semua channel aktif di akun DOKU, atau dikelompokkan dari
`DOKU_PAYMENT_METHODS`) — tanpa perlu tahu channel mana yang aktif. Notification URL dipasang
per metode di dashboard (wajib) + `override_notification_url` per transaksi. Auto-pilih
penyedia kini DOKU lebih dulu. Build dibatasi `experimental.cpus: 1` karena server build
Hostinger melaporkan 63 CPU tetapi membatasi thread (os error 11).

## 2026-10-17 — Halaman materi /tka/* dirender per kunjungan (bukan prerender + ISR)
Produksi (Hostinger) membalas 404 dari cache prerender (`x-nextjs-cache: HIT`) untuk semua
/tka/{sd,smp,sma}[/mapel], padahal build lokal + `next start` 200 (juga setelah revalidasi).
Satu-satunya rute dengan `generateStaticParams` + `dynamicParams = false` + `revalidate`;
rute force-dynamic (landing) normal. Diganti `dynamic = "force-dynamic"` + validasi slug →
`notFound()`. Biaya: 2 query hitung per kunjungan. Jangan pakai pola SSG/ISR itu lagi sebelum
diuji di produksi.

## YYYY-MM-DD — Judul singkat
Keputusan: ...
Alasan: ...
Alternatif yang ditolak: ...
```

## 2026-11-13 — Afiliasi guru menggantikan referal siswa → siswa
- Admin menambah guru lewat email di `/admin/afiliasi` (tabel `affiliates`): email sudah punya akun →
  `active`; belum → `invited`, aktif otomatis di hook `user.create.after` saat daftar (email/Google).
- Guru aktif: kode khusus (pakai `users.referral_code`), Premium gratis semua jenjang
  (`memberships.granted_by = 'affiliate'`, dicabut saat dinonaktifkan), halaman `/afiliasi` (link, QR, WA).
- Siswa dengan kode guru: diskon `affiliate.buyerDiscountPercent` (5%) hanya di pembelian pertama
  (`affiliatePromoFor` → `createOrder`). Komisi `affiliate.commissionPercent` (30%, bisa per guru) dari nominal
  dibayar setelah diskon (QRIS manual: tanpa kode unik), **sekali per siswa** — perpanjangan tidak berkomisi.
- Komisi ditahan 7 hari (`referral_commissions.available_at`), transfer manual minimal Rp50.000.
- Referal siswa → siswa dimatikan: hanya kode afiliasi aktif yang diterima saat daftar; komisi lama yang
  tercatat tetap bisa ditransfer di `/admin/referal` (Referal Siswa lama). Nama siswa disamarkan untuk guru.
## 2026-11-13 — Mayar sebagai penyedia pembayaran (menggantikan DOKU)
- Alasan: kendala di DOKU; pemilik produk memilih Mayar. Penyedia `mayar` (prefix order `PTY-`)
  ditambahkan sejajar penyedia lain; DOKU/Xendit/Midtrans tetap untuk order lama.
- Pakai **Headless API V2** (`/hl/v2`) — V1 dihentikan Mayar 1 Okt 2026. Payment request
  (`POST /payments/create`), `id` disimpan di `orders.transaction_id` karena Mayar tak punya external id;
  kode order juga dikirim di `extraData` + `description`.
- Webhook Mayar **tidak bertanda tangan** → URL webhook membawa `?token=MAYAR_WEBHOOK_TOKEN`, lalu status
  selalu diambil ulang lewat `GET /payments/{id}` (payload webhook tidak dipercaya). Payload
  `payment.received` tak terdokumentasi lengkap → order dicari dari semua id kandidat (productId, id,
  transactionId) atau `extraData.orderCode`.
- Cara bayar: QRIS (`paymentMethod: "qris"`, utama) + "Metode lain" (siswa memilih di halaman Mayar).

## 2026-10-16 — Satu akun siswa = satu perangkat (login terakhir menang)
Mencegah akun Premium dipinjamkan. `databaseHooks.session.create.after` (Better Auth)
menghapus sesi lain milik user saat login baru (email & Google); admin dikecualikan.
Tanpa cookie cache → sesi lama gugur di request berikutnya; `requireUser` mendeteksi
cookie sesi yang tidak berlaku → `/masuk?sesi=berakhir` dengan pesan penjelasan.
Alternatif ditolak: menolak login baru selama sesi lama aktif (siswa terkunci bila HP
hilang/ganti perangkat, beban admin naik).

## 2026-10-16 — Transaksi jadi menu sendiri; akses Premium dikelola di Manajemen User
- `/admin/transaksi`: antrean verifikasi (default tab menunggu, terlama dulu), pencarian
  nominal persis (`Rp27.023` → 27023) karena kode unik membuat nominal tiap order unik,
  dialog verifikasi dengan centang "dana sudah masuk" sebelum konfirmasi lunas.
- Order `pending` > 3 hari ditandai `expired` saat halaman Transaksi dibuka (lazy, tanpa
  cron); konfirmasi/sinkron belakangan tetap bisa (expired → paid diizinkan).
- Status Premium di Manajemen User = membership aktif (sebelumnya hitungan `entitlements`
  per paket, model lama). Filter akses: premium / expiring (≤7 hari) / expired / free.
  Form beri Premium via email & daftar anggota di /admin/langganan dihapus.

## 2026-10-16 — Pembayaran manual QRIS statis + kode unik + konfirmasi admin via WA
Aktivasi QRIS di DOKU tertahan sejak 9 Okt; pemilik produk ingin segera launching.
Penyedia baru `manual` (`PAYMENT_PROVIDER=manual`, prefix order `PTQ-`): nominal = harga +
kode unik 1–999 yang tidak bentrok dengan order manual lain yang menunggu (≤3 hari);
order menunggu untuk paket yang sama dipakai ulang. Kode unik & harga dasar disimpan di
`orders.last_payload` → tanpa migrasi. Bukti dikirim via wa.me (pesan formal terisi
otomatis); admin konfirmasi di /admin/langganan → `applyPaymentUpdate` yang sama dengan
webhook (idempoten, perpanjang masa aktif).
Alternatif ditolak: unggah bukti ke server (butuh storage & moderasi — WA lebih cepat untuk
launching); kode unik 2 digit (hanya 99 slot, cepat habis saat ramai).

## 2026-10-16 — Paket TKA SD Matematika & Bahasa Indonesia — Paket 2 (#56, #57, draf, ditulis Claude) + gambar SVG
SD hanya punya 2 mata uji (kerangka TKA SD). Keduanya Premium, simulasi penuh 75 menit,
30 soal baru `pending_review` — paket Premium pertama SD (Paket 1 gratis).
- **#56 Matematika** (soal #1562–#1591, stimulus #224–#229, gambar /gambar/175–180):
  pita pecahan, denah kebun berbentuk L (luas 84 m², keliling 40 m), dua jam analog
  (06.45→07.20, 7 km → 12 km/jam), susunan 9 kubus (tampak depan 5, atas 6, kanan 4),
  diagram batang buku, piktogram botol (ikon = 4, ada setengah ikon). 18 PG · 6 MCMA ·
  6 Kategori, 4/4 subtopik, L1 20% · L3 30%.
- **#57 Bahasa Indonesia** (soal #1592–#1621, stimulus #230–#235, gambar /gambar/181–184):
  siklus air, poster lomba kebersihan (2–6 Nov 2026, pengumuman Senin 9 Nov), denah taman
  kota (arah mata angin cocok dengan teks), pertumbuhan kacang hijau 4 panel; cerita pipit,
  puisi pelangi. Bacaan ±150 kata, kalimat pendek (kerangka SD 150–200). 17 PG · 6 MCMA ·
  7 Kategori, 10/10 subtopik.
`scripts/import-package.ts` kini mendukung gambar: `images: { kunci: { title, svg } }` +
`gambar` pada soal/stimulus → SVG buatan sendiri dirender ke PNG (sharp, density 192),
pratinjau disimpan saat dry run untuk diperiksa visual, lalu diunggah lewat galeri biasa
(WebP ≤1600 px; 10 gambar 12–82 KB). Semua gambar dicek visual sebelum commit (perbaikan:
label tumpang tindih, jarum jam menutupi angka, jumlah biji tidak sesuai teks).

## 2026-10-16 — Stimulus tanpa scroll sendiri; gambar menyesuaikan bentuk & dikompres per layar
Permintaan pemilik produk: panel stimulus tidak lagi dibatasi `max-h-[40/45dvh]` +
scroll dalam — bacaan tampil utuh, halaman memanjang, pilihan jawaban di bawahnya
(berlaku di ujian, latihan, pratinjau admin karena komponennya sama). Tabel teks
(`.rich-table`) mengisi lebar kolom & sel boleh terlipat; scroll samping hanya bila
benar-benar tidak muat.
Gambar: galeri sudah WebP ≤1600 px saat upload (170 gambar, maks 196 KB). Ditambah
varian saat disajikan `/gambar/<id>?w=480|800|1200` (sharp, rasio asli, tidak pernah
diperbesar, cache memori 300 varian + cache browser immutable). `QuestionImage` memakai
`<picture>` dengan sumber per media query (HP ≤640 px → 800, ≤1024 px → 1200) —
bukan `srcset` ber-deskriptor `w`, yang mengubah ukuran tampil intrinsik gambar kecil.
Uji: gambar 1600 px 105 KB → 37 KB di HP. Bentuk ditentukan dari rasio setelah dimuat:
21 gambar sangat lebar (tabel PDF, rasio 3–6) kini selebar kolom (maks 2× ukuran asli)
supaya tidak tampak gepeng/kecil di HP; gambar tinggi dibatasi ±80% layar di tengah.

## 2026-10-16 — Daftar: provinsi asal, nama sekolah, No. HP wajib
Keputusan pemilik produk: form daftar meminta **provinsi** (dropdown 38 provinsi,
disimpan sebagai nama — kode BPS & Kemendagri untuk provinsi Papua baru berbeda,
jadi nama lebih tidak ambigu), **nama sekolah** (teks bebas 3–150, spasi dirapikan),
dan **No. HP wajib** (sebelumnya opsional). Divalidasi di form (Zod) **dan** di
hook Better Auth `/sign-up/email` (tidak bisa dilewati lewat API); `/update-user`
menolak field ini (ubah lewat server action Pengaturan). Akun Google tidak
melewati form daftar → /pilih-jenjang jadi "Lengkapi profil": jenjang + provinsi
+ sekolah + No. HP sekaligus (`completeMyProfileAction`). Akun lama yang sudah
punya jenjang **tidak dipaksa** mengisi; bisa mengisi di Pengaturan. Form admin
"Tambah user": provinsi & sekolah opsional. Migrasi 0022 (tambah kolom, idempoten).
Nama sekolah sengaja teks bebas (belum ada daftar sekolah/NPSN) — rekap per sekolah
kelak perlu normalisasi.

## 2026-10-16 — Paket TKA SMP Bahasa Indonesia — Paket 2 (#55, draf, ditulis Claude)
Soal baru #1532–#1561 (`pending_review`, manual), stimulus #218–#223 (draf), Premium,
simulasi penuh 75 menit — paket Premium pertama SMP B. Indonesia (Paket 1 gratis).
6 bacaan × 5: teks informasi lebah & penyerbukan (data panen ilustratif), cerpen
"Kue Lapis untuk Nenek", berita fiktif "Perahu Pustaka di Sungai Biru", puisi
"Lampu Belajar", prosedur pertolongan mimisan, dua teks bekal vs kantin (antarteks).
Bacaan prosa ±200 kata sesuai karakteristik teks SMP di kerangka (200–250, puisi
dikecualikan). 18 PG · 6 MCMA · 6 Kategori, 11/11 subtopik, mudah 20% · sulit 30% —
semua aturan wajib & saran lolos. Tema dicek tidak kembar dengan stimulus SD/SMP di bank.

## 2026-10-16 — Xendit Invoice jadi penyedia pembayaran utama
Keputusan pemilik produk: review DOKU & Midtrans belum lolos → Xendit dipasang
sebagai penyedia ketiga dan default (`PAYMENT_PROVIDER` kosong → Xendit bila
`XENDIT_SECRET_KEY` terisi). Xendit **Invoice API** (`POST /v2/invoices`, Basic
auth secret key) = halaman bayar hosted (QRIS, VA, e-wallet, retail), pola
redirect sama dengan Midtrans Snap. Order berprefix `PTX-`; `syncOrder` & halaman
selesai menanyai penyedia pembuat order. Webhook `/api/xendit/notification`:
header `x-callback-token` dibandingkan konstan-waktu dengan
`XENDIT_CALLBACK_TOKEN` → invoice diambil ulang lewat `GET /v2/invoices?external_id=`
(sumber kebenaran) → `applyPaymentUpdate` (netral, idempoten, nominal wajib
sama). PAID/SETTLED → paid, EXPIRED → expired. Mode Test/Live mengikuti prefix
key (`xnd_development_`/`xnd_production_`); key Test diperlakukan seperti
Sandbox (hanya admin + `PAYMENT_TEST_EMAILS`). Tanpa migrasi. Diuji end-to-end
dengan server tiruan (token salah 403, payload PAID ditolak bila Xendit masih
PENDING, kirim ulang tidak menggandakan membership).
Alternatif yang ditolak: Xendit Payment Request/Sessions API (UI bayar dibangun
sendiri, lebih banyak kode); SDK `xendit-node` (dependensi besar untuk 2 endpoint).

## 2026-10-16 — Penskoran sesuai Kepmendikdasmen 56/2026
Acuan: docs/PENSKORAN-DAN-PELAPORAN-TKA.md. Migrasi 0021 (hanya menambah, idempoten).
- **Skala per jenjang**: SD/SMP 0–100, SMA 200–800 (SMK belum didukung).
  `attempts.score_scale` + `scaled_score DECIMAL(6,2)` + `scoring_config_version`
  **dibekukan saat finalize** (nilai bergantung rumus saat tes). Skor mentah
  tetap di `total_score`/`max_score` (int). Aritmetika bilangan bulat perseratus
  (BigInt), pembulatan setengah ke atas — tanpa float.
- **Rumus konversi (bukan resmi)**: regulasi tidak mempublikasikan rumusnya
  (IRT/equating). Dipilih rumus paling sederhana yang jujur: **linear**
  `nilai = batas bawah + (mentah/maksimum) × (batas atas − batas bawah)`
  (0 benar SMA = 200,00). Disimpan di `app_settings.scoring.conversion` sebagai
  titik jangkar (admin boleh menambah titik antara; ujung 0%→bawah,
  100%→atas tetap), dengan `version` naik setiap disimpan + `history` rumus
  lama; tiap attempt menyimpan `v{versi}-{skala}-{sidik jari kurva}` supaya
  asal nilai lama selalu bisa dilacak. UI selalu menyebut "simulasi latihan,
  bukan skor resmi TKA".
- **Kategori Baik/Memadai/Kurang**: ambang tidak ada di regulasi → tabel
  `achievement_thresholds` diisi admin (dua titik potong per skala, rentang
  diturunkan tanpa celah), `is_official` untuk ambang resmi kelak. **Dihitung
  saat ditampilkan** (bukan dibekukan) karena ambang bisa berubah; ambang
  kosong → "Ambang kategori belum ditetapkan", tidak menebak.
- **Predikat Istimewa per mata uji** (opsi a): frasa regulasi "di
  masing-masing mata uji" ambigu; flag per mata uji lebih informatif dan bisa
  diagregasi ke tingkat peserta bila perlu. Ambang ≥95,00 / ≥725,00 =
  konstanta (ditetapkan regulasi, `ISTIMEWA_MIN`).
- **Skor subtopik tidak diskalakan**: regulasi menskalakan nilai per mata
  uji, bukan per subtopik; `attempt_subtopic_scores` tetap poin mentah +
  persentase `decimal(5,2)` untuk diagnosa. Kosakata diagnosa diganti
  **Kuat / Cukup / Perlu Latihan** (`masteryTone`, status `kuat`) supaya tidak
  tertukar dengan kategori resmi, yang HANYA dipakai untuk nilai mata uji.
- **Durasi**: angka regulasi (SMA BIND 60, BING 50, MTK 70, pilihan 50;
  SD/SMP 75) jadi **default** paket baru, **bukan blokir**. Hanya paket
  bertanda `is_full_simulation` yang wajib sama; paket lain (drill) cukup
  peringatan. 25 paket SMA terbit + 3 draf **tidak diubah otomatis** —
  menunggu keputusan pemilik (kurangi soal, bukan tambah waktu). Jumlah soal
  tetap ketetapan pemilik (regulasi tidak mengaturnya).
- **Gap yang diketahui (ditunda, tanpa placeholder)**: jenjang SMK
  (`categories`/`users.jenjang` hanya SD/SMP/SMA, field program keahlian)
  dan mata uji pilihan ke-20 *Teori Kompetensi Kejuruan* — kerangka asesmen
  (domain/subdomain) belum terbit, sedangkan setiap soal wajib tertaut ke
  subdomain. Penanda asal butir TKA/AN juga dilewati (opsional).
- **Diterapkan di produksi (2026-10-16)** setelah backup: migrasi 0019–0021 +
  `prod:db:rescore` (10 attempt SMA). Durasi semua paket bermapel disamakan
  dengan regulasi dan ditandai simulasi penuh (SMA BIND 60, MTK 70, BING &
  pilihan 50; SD/SMP tetap 75). **B. Inggris SMA jadi 25 soal** (50 menit →
  120 dtk/soal; kurangi soal, bukan tambah waktu): satu bacaan utuh dikeluarkan
  dari paket (#38 "Why Teenagers Need Enough Sleep", #45 "Riverside Clean-Up
  Day", #46 "Nusantara Science Center", #51 "Digital Learning: A Classroom
  Revolution?", #54 "Schools Should Teach Cooking"); #16 (grup 6 soal) keluar 1
  soal per grup (#177, #182, #189, #194, #202). Soal tetap di bank. Hanya paket
  tanpa attempt yang dikurangi soalnya — halaman hasil menghitung ulang dari isi
  paket saat ini. Semua tetap 17/17 subtopik & lolos aturan; #16 masih tanpa
  soal sulit (sudah begitu sejak impor PDF).
- **Ambang internal awal** (`is_official` = false): Memadai ≥ 50% dan Baik ≥
  75% setara rumus linear → 0–100: 50,00 / 75,00; 200–800: 500,00 / 650,00.
  Sama dengan batas diagnosa (Cukup 50%, Kuat 75%) supaya tidak bertentangan.
  Ditinjau ulang bila data sudah ratusan attempt. Catatan: dengan rumus linear,
  Istimewa SMA (725) = 87,5% benar vs SD/SMP 95% — bila ingin setara, tambah
  jangkar 95% → 725 pada rumus SMA (belum dilakukan).
Alternatif yang ditolak: mengubah `total_score` jadi desimal skala (kehilangan
skor mentah); menghitung nilai skala saat tampil saja (nilai lama ikut berubah
bila rumus diganti); ambang kategori bawaan kode (menebak angka resmi).

## 2026-10-15 — Paket 6 SMA Matematika, B. Indonesia, B. Inggris (#52–#54, draf, ditulis Claude)
Semua soal baru (`generated_by` manual, `pending_review`, stimulus `draft`), diimpor
lewat `scripts/import-package.ts` (validasi impor Excel + kerangka + aturan paket;
dry run dulu, `--commit` dalam satu transaksi). Tema bacaan dipilih yang belum ada di bank.
- **#52 Matematika** (soal #1447–#1471, stimulus #201–#205): tabungan & deposito
  (deret, bunga majemuk), katering (program linear, fungsi ongkos kirim), taman
  segitiga (Pythagoras, luas, trigonometri, sudut elevasi), motif batik (transformasi,
  kesebangunan), data waktu membaca (data kelompok, peluang) + 5 soal tunggal.
  15 PG · 6 MCMA · 4 Kategori, 10/10 subtopik, L1 20% · L3 32%, 20/25 berbasis stimulus.
  Hitungan dicek skrip, 272 rumus KaTeX valid.
- **#53 B. Indonesia** (soal #1472–#1501, stimulus #206–#211): eksplanasi mikroplastik,
  cerpen "Sepatu untuk Laras", berita fiktif alat peringatan banjir, prosedur kompos
  Takakura, drama "Jala yang Robek", dua pandangan sekolah lima hari. 18 PG · 6 MCMA ·
  6 Kategori, 11/11 subtopik, mudah 20% · sulit 30%. Data survei berlabel ilustratif.
- **#54 B. Inggris** (soal #1502–#1531, stimulus #212–#217): narrative kite, explanation
  fireflies, notice robotics (fiktif), exposition cooking lessons, recount animal shelter,
  artikel + tabel motor listrik. 18 PG · 7 MCMA · 5 Kategori, 17/17 subtopik, tiap
  bacaan lintas subtopik, pembahasan berbahasa Inggris.
Ketiganya lolos semua aturan wajib & saran (dicek ulang `packageRuleReport` di produksi).

## 2026-10-15 — Masuk dengan username / No. HP; lupa sandi via WhatsApp admin
Keputusan: kolom login tunggal "Username / No. HP / Email". `hooks.before`
Better Auth di `/sign-in/email` menerjemahkan username/No. HP → email akun,
jadi rate limit, cookie & pesan error tetap jalur bawaan. Daftar: username
wajib (3–20, a-z0-9_. , minimal 1 huruf supaya tak tertukar dengan HP), No. HP
& email opsional. Tanpa email → email pengganti `u<hex>@tanpa-email.pakartka.invalid`
(`lib/identity`; disembunyikan di UI, tidak dikirimi email, tidak dikirim ke
Midtrans/DOKU). `users.phone` (bentuk `628…`) TIDAK unik — boleh nomor orang
tua untuk kakak-adik; nomor milik >1 akun ditolak saat login (`PHONE_SHARED`,
"masuk dengan username"). Username & HP hanya diubah lewat server action
(Pengaturan siswa / dialog admin); `/update-user` diblokir. Migrasi 0020
mengisi username akun lama dari depan email (kembar/pendek → `.id`).
Lupa sandi: tombol WA ke nomor admin (`app_settings.support.whatsapp`,
diatur di Pengaturan Sistem) dengan pesan terisi; admin reset → tombol
"Kirim lewat WhatsApp" ke No. HP tercatat. Aturan verifikasi: kata sandi
sementara hanya dikirim ke No. HP tercatat; akun tanpa HP diverifikasi
dulu (nama, sekolah, guru).
Alasan: siswa SD/SMP banyak yang belum punya/ingat email; SMTP belum ada.
Alternatif yang ditolak: plugin `username`/`phoneNumber` Better Auth (endpoint
login terpisah, kolom `displayUsername`, phoneNumber butuh OTP SMS berbayar);
`users.email` nullable (melawan skema Better Auth); HP unik (menolak HP
orang tua bersama). Menyusul: siswa tanpa email belum bisa menambah email
sendiri (perlu alur verifikasi email).

## 2026-10-15 — Unduh paket tes = lembar cetak browser, bukan PDF server
Keputusan: "Unduh PDF" membuka `/unduh/[id]` (layout A4 + CSS `@page`) lalu
`window.print()` → Simpan sebagai PDF. Hanya Premium (membership/admin);
akun gratis melihat tombol tapi dapat popup Premium, akses langsung ke URL
dialihkan ke `/langganan`. Kunci jawaban tidak dirender; nama pengunduh
dicetak di kaki halaman sebagai pencegah penyebaran.
Alasan: rumus KaTeX, tabel, gambar tampil persis seperti di web tanpa
headless Chrome/library PDF berat di hosting Hostinger.
Alternatif yang ditolak: generate PDF server (puppeteer/pdf-lib) — berat,
tidak tersedia di shared hosting, dan render rumus jadi rumit.

## 2026-10-14 — Submit tes tanpa revalidatePath + pengaman buka-ulang
Masalah (ditemukan load test HTTP): `submitAttemptAction` memanggil
`revalidatePath("/dashboard")` → Next me-render ulang halaman pemanggil
(/tes/[id]) di respons action → `startOrResumeAttempt` membuat attempt kosong
baru setiap submit (produksi: #378, #383, #387; satu siswa sempat mengerjakan
attempt hantu #386). Keputusan: (1) submit tanpa revalidatePath (dashboard &
riwayat force-dynamic); (2) `startOrResumeAttempt` tidak membuat attempt baru
bila paket yang sama dikumpulkan < 30 dtk lalu → halaman diarahkan ke hasil;
tombol "Kerjakan lagi" memakai `?ulang=1` untuk melewati pengaman.
Data lama: attempt kosong #378/#383/#387 masih in_progress di produksi (belum dihapus).

## 2026-10-14 — Backup database: dump Node + cron HTTP
Keputusan: `services/db-backup.ts` men-dump DB sendiri (mysql2, snapshot
konsisten, dateStrings + UTC, blob X'..', batch INSERT) → `.sql.gz` di
`BACKUP_DIR` (default ~/backups/pakartka, di luar web), rotasi `BACKUP_KEEP`.
Dipicu cron hPanel via `GET /api/cron/backup` + `Authorization: Bearer CRON_SECRET`
(timing-safe), tombol admin `/admin/backup`, atau `npm run (prod:)db:backup`.
`?email=1` mengirim salinan ke `BACKUP_EMAIL_TO` (≤18 MB). sessions/verifications
hanya struktur. Pulih: phpMyAdmin Import / `db:restore` (lokal saja).
Alasan: `mysqldump` belum tentu ada di hosting Node; dump sendiri portabel dan
teruji pulih identik. Backup di server yang sama tidak melindungi dari hilangnya
akun → salinan email/unduhan/prod:db:backup.
Alternatif yang ditolak: hanya mengandalkan backup bawaan Hostinger (jadwal &
retensi tidak terkendali); upload ke S3/Drive (butuh kredensial pihak ketiga).

## 2026-10-14 — Paket #49 SMA Matematika: mayoritas berbasis stimulus
6 gambar baru (/gambar/169–174: kandang, kubus, es krim, mercusuar, ember,
bidang koordinat) + stimulus #200 "Persiapan Pentas Seni Sekolah" (soal 1119,
1124, 1126 lintas subtopik); stimulus #145 diterbitkan. Kunci & opsi tidak
berubah, belum ada attempt. Hasil: 14/25 berbasis stimulus, semua aturan OK.

## 2026-10-13 — SEO: halaman materi TKA publik + data terstruktur
Keputusan: halaman publik `/tka/{sd,smp,sma}` dan `/tka/{jenjang}/{mapel}` (32 URL)
dibangun dari file kerangka (asesmen/*.json): mata uji, elemen/subelemen + cakupan,
bentuk soal, level kognitif, format paket (package-rules), FAQ, dan angka paket/soal
nyata dari DB (ISR 1 jam, tanpa angka bila DB tak terjangkau). JSON-LD: Organization,
WebSite, EducationalOrganization (+Offer harga Premium nyata), FAQPage, BreadcrumbList.
Landing: judul berkata kunci, canonical, kartu jenjang & footer menaut ke halaman
materi. sitemap memuat semua URL publik; robots menutup halaman akun/ujian.
`SITE_URL` fallback ke https://pakartka.com di produksi. Verifikasi Search Console
lewat env `GOOGLE_SITE_VERIFICATION`. Tanpa tahun di judul (konten evergreen).
Alternatif yang ditolak: artikel/blog tulisan bebas (butuh penulis; rawan klaim tak faktual).

## 2026-10-13 — Midtrans Snap kembali, berdampingan dengan DOKU
Keputusan pemilik produk: DOKU belum bisa menampilkan QRIS → Midtrans Snap
(redirect) dipasang lagi dan jadi penyedia utama. `PAYMENT_PROVIDER` memilih
penyedia; kosong → Midtrans bila `MIDTRANS_SERVER_KEY` terisi. Order Midtrans
berprefix `PTM-` (DOKU `WTP-`) → `syncOrder` & halaman selesai menanyai penyedia
pembuat order, jadi ganti penyedia tidak merusak order lama. Webhook
`/api/midtrans/notification`: signature SHA-512 → ambil ulang Status API →
`applyPaymentUpdate` (netral, idempoten, nominal wajib sama). Mode Sandbox:
hanya admin + `PAYMENT_TEST_EMAILS` boleh membuat order (siswa tidak bisa
mendapat Premium dari simulator). Tanpa migrasi (kolom orders sudah cukup).
Menggantikan keputusan 2026-10-07 "Midtrans dihapus".

## 2026-10-10 — Jenjang siswa dikunci, hanya admin yang mengganti
Keputusan: jenjang dipilih sekali (form daftar atau /pilih-jenjang untuk akun
tanpa jenjang). `setMyJenjangAction` hanya mengisi bila `jenjang IS NULL`;
`/api/auth/update-user` berisi `jenjang` ditolak (hooks.before Better Auth).
Pengaturan menampilkan jenjang read-only. Admin mengganti di /admin/users.
Alasan: akses Premium & paket per jenjang — ganti jenjang sendiri membuka
paket/kuota jenjang lain. (databaseHooks.user.update tidak cukup: field tetap lolos.)

## 2026-10-10 — Paket tes baru default Premium
Keputusan: `test_packages.is_premium` default true (migrasi 0019); form admin,
impor PDF, dan susun otomatis membuat paket Premium. Paket gratis = matikan
saklar "Paket premium" / toggle di daftar paket.

## 2026-10-10 — Filter Mata Pelajaran di halaman siswa
Keputusan: chip "Semua" + mapel (`SubjectFilter`) di Dashboard, Latihan,
Progres, dan Riwayat. Nilai di `?mapel=<kode subject>`; pilihan terakhir
disimpan di cookie `mapel` (dibaca server) supaya keempat halaman konsisten.
Pilihan = mapel jenjang siswa yang punya paket terbit atau pernah dikerjakan
(`server/queries/subject-filter.ts`). Filter di query: paket & riwayat tes
lewat `test_packages.subject_id`; latihan & diagnosa lewat subtopik milik mapel.
Latihan yang sedang berjalan tetap tampil walau beda mapel.
Alasan: siswa SMA punya ≥3 mapel; diagnosa campur membuat prioritas kabur.
Alternatif yang ditolak: state client saja (hilang saat pindah halaman).

## 2026-10-10 — Harga normal (coret) di paket langganan

Keputusan: kolom `plans.normal_price` (opsional, wajib > `price`, migrasi 0018).
Bila diisi: landing (kartu Premium), halaman Langganan siswa, kartu & pratinjau
admin, dan popup upgrade menampilkan harga normal dicoret + "Hemat N%"
(`discountPercent` di lib/plans.ts) + teks "Ambil harga promo hari ini!".
Harga yang dibayar tetap `price`. Catatan: harga normal sebaiknya harga yang
benar-benar berlaku/akan berlaku agar tidak menyesatkan konsumen (UU Perlindungan
Konsumen) — tidak ada hitung mundur palsu.

## 2026-10-09 — Format teks soal, stimulus & pembahasan

Keputusan: `renderRichText` (src/lib/math-html.ts) untuk teks soal, stimulus, dan
pembahasan: baris kosong = paragraf, `1.`/`1)` = list bernomor, `-`/`•`/`*` = bullet,
`| a | b |` + `|---|` = tabel, `**tebal**`; rumus disamarkan dulu agar `$$…$$` tidak
terpotong; semua teks tetap di-escape. Gaya `.rich-text` / `.rich-table` di globals.css.
Pilihan jawaban & cuplikan daftar tetap `renderMathToHtml` (inline, kini juga **tebal**).
Data: 175 pembahasan dirapikan otomatis (paragraf / bullet langkah, nomor, vonis
Benar/Salah) dengan cek isi tidak berubah (hanya spasi/baris & penanda list);
32 catatan internal impor PDF yang terlihat siswa dipindah ke docs/CATATAN_IMPOR.md.
Prompt AI kini meminta pembahasan berformat list/paragraf & tabel markdown.
Alasan: 96% pembahasan satu paragraf (152 > 350 karakter), tabel di 5 soal/stimulus
tampil mentah sebagai `|---|`.

## 2026-10-08 — Landing Gratis vs Premium & halaman admin Langganan

Keputusan:
- Landing `#paket` diganti `components/landing/plan-comparison.tsx`: kartu Gratis vs
  Premium (harga + "± Rp/hari"), contoh hasil tes gratis (pembahasan terkunci) vs
  premium (pembahasan + subtopik lemah + tombol latihan) berlabel "contoh tampilan",
  tabel perbandingan lengkap, angka nyata dari DB (paket terbit, soal terbit, paket
  Premium — angka 0 disembunyikan), CTA ganda. Klaim mengikuti aturan akses nyata
  (DECISIONS 2026-10-07). Tanpa hitung mundur/kelangkaan/testimoni karangan.
- Harga promosi (landing & popup upgrade) = paket aktif termurah dengan harga ≥
  Rp5.000 (`lib/plans.ts` `promotedPlan`, `TEST_PLAN_MAX_PRICE`). Paket di bawahnya
  dianggap paket uji: tetap bisa dibeli bila aktif, tetapi tidak dipromosikan.
- Admin Langganan: kartu statistik, paket "Sedang dijual" vs "Tidak dijual" (badge
  Baru < 7 hari, badge harga promosi, penjualan per paket, edit di tempat, tombol
  hentikan/jual lagi) terpisah dari panel "Buat paket langganan baru" dengan
  pratinjau kartu siswa.
Alasan: section lama masih menyebut "diaktifkan manual oleh admin" dan memberi
analisis ke akun gratis — tidak lagi benar; paket uji Rp1.000 sempat jadi harga
yang tampil di popup.

## 2026-10-07 — Database dev terpisah dari produksi

Keputusan: dev memakai MariaDB lokal (`.env`, `pakartka_dev`); produksi hanya lewat
`.env.prod` dan skrip eksplisit `prod:*` (migrate, seed, user:password/role, db:check).
Isi lokal dari `npm run db:dev:sync` (`src/server/db/sync-dev.ts`): salin tabel konten
saja, tujuan wajib localhost; pembuat konten → akun anonim `admin<id>@dev.local`
(id sama, FK valid); akun `admin@dev.local` dengan sandi acak sekali tampil.
Alasan: sebelumnya `npm run dev`/uji coba menulis langsung ke database produksi
(akun uji, percobaan, paket draf) — risiko data siswa & salah hapus. Data pribadi
(akun, jawaban, order, API key) tidak pernah ikut ke laptop.
Alternatif yang ditolak: database dev kedua di Hostinger (tetap remote & lambat,
kuota DB); dump penuh produksi (membawa data pribadi siswa).

## 2026-10-07 — Batas akun gratis & ajakan Premium di hasil tes

Keputusan pemilik produk. Akun gratis:
- 1 paket tes GRATIS per mata pelajaran per jenjang (paket pertama yang dicoba;
  mengulang paket itu boleh) — `queries/free-usage.ts`, dicek di
  `startOrResumeAttempt` (reason `free_quota`) dan ditampilkan di kartu paket
  ("Gratis · kuota terpakai"). Paket lama tanpa mapel tidak dihitung.
- Hasil tes: skor & kunci jawaban terlihat; pembahasan per soal, statistik
  kelemahan (tab Analisa, kartu prioritas, /progres, kartu dashboard) khusus
  Premium. Latihan Kelemahan sudah Premium sebelumnya.
- Konten terkunci TIDAK dikirim ke browser: `explanationHtml` dikosongkan di
  server; panel terkunci (`components/billing/premium-lock.tsx`) memburamkan
  CONTOH tampilan, bukan data asli.
- Popup upgrade (`upgrade-modal.tsx`) muncul ±3 dtk setelah halaman hasil
  tampil, sekali per percobaan (localStorage), isi personal (jumlah benar/salah,
  jumlah subtopik lemah) + harga paket aktif termurah. Teknik yang dipakai:
  personalisasi, loss framing ("8 soal bisa jadi poin tambahanmu"), daftar
  manfaat konkret, CTA tunggal, penghapus keraguan (QRIS, aktif otomatis, tanpa
  perpanjangan otomatis). Sengaja TIDAK memakai hitung mundur palsu,
  kelangkaan buatan, atau testimoni fiktif.
- Premium = admin, membership aktif jenjangnya, atau entitlement paket itu.

## 2026-10-07 — Paket TKA SMA Bahasa Indonesia — Paket 4 (#41, dari Buat Paket Otomatis)

Dibuat admin dengan builder baru (Gemini, 7 grup bacaan; satu panggilan
sempat mengembalikan output non-JSON lalu diulang). 29/30 soal: grup Halmahera
hanya 3 dari 4 soal lolos. Ditinjau Claude dan diperbaiki: fakta spesies
(*Semioptera wallacii* = burung bidadari Halmahera, bukan cendrawasih gagak) di
stimulus #105 + opsi #883; hubungan tokoh di stimulus #103 (Dimas kakak Nur,
Pak Ilham berpulang) agar soal #876 punya dasar; "puisi klasik" Chairil Anwar
→ penyair Angkatan '45 (#106); kunci #897 (cloud/data analitik bukan kata
serapan → digital, aplikasi, analitik); pembahasan #891 (big data/user
interface = istilah asing belum diserap); redaksi #880 & #893. Ditambah #902
(PGK Kategori Ya/Tidak, D2-S3 prediksi) di grup Halmahera. Judul diganti
"TKA SMA Bahasa Indonesia — Paket 4". Hasil: 17 PG · 7 MCMA · 6 Kategori,
11/11 subtopik, 30/30 berbasis stimulus — semua aturan lolos.
Catatan builder: batch yang hasilnya kurang dari rencana ditandai "selesai"
dengan keterangan "3 dari 4 soal lolos validasi", bukan "gagal", sehingga tombol
"Coba lagi yang gagal" tidak muncul untuk kekurangannya.

## 2026-10-07 — Paket TKA SMA Matematika — Paket 4 (#40, draf, ditulis Claude)

25 soal baru (#848–#872, `pending_review`, manual), 5 gambar baru buatan SVG →
galeri (#129 grafik $f(x)=x^2-2x-3$, #130 tandon tabung + kerucut, #131 diagram
batang penjualan, #132 segitiga ABC di bidang koordinat, #133 menara & elevasi
60° — diberi keterangan "tidak berskala"). 3 grup stimulus (usaha kue/program
linear, tandon air + gambar, penjualan koperasi + diagram). 14 PG · 6 MCMA ·
5 Kategori, 75 menit, 10/10 subtopik, L1 16% · L3 28%, mudah 16% · sulit 28%,
16/25 berbasis stimulus/gambar — semua aturan wajib & saran lolos. Semua
hitungan diverifikasi otomatis di skrip impor (gagal = batal) dan 173 teks
KaTeX dicek render.

## 2026-10-07 — Halaman hasil tes bertab & pembahasan berhalaman

Tab di query string (`?tab=ringkasan|analisa|pembahasan`) — bisa dibagikan &
tombol Kembali browser bekerja; data pembahasan (kunci) hanya dimuat saat tab
itu dibuka. Pembahasan: satu soal per halaman (`&no=<nomor asli>`), saring
benar/salah/kosong (`&filter=`), panel nomor berwarna status, stimulus ikut
tampil di soal grupnya. Navigasi pakai `scroll={false}` agar tidak lompat ke
atas. Akses paket (Gratis/Premium) diubah langsung dari daftar admin
(`setPackagePremiumAction`), tanpa membuka form paket.

## 2026-10-07 — Atur ulang kata sandi oleh admin (bukan kolom "Sandi Teks")

Permintaan: kolom kata sandi asli di Manajemen User agar admin bisa membantu
user yang lupa. Ditolak: menyimpan kata sandi dalam teks membuka akun siswa di
layanan lain (kata sandi dipakai ulang) bila DB/backup bocor; pengguna anak
sekolah. Pengganti: tombol kunci "Atur ulang kata sandi" per user →
`resetUserPasswordAction` membuat kata sandi sementara acak
(`services/password-reset.ts`, pola `ABCdefg-2345`), menyimpan HASH saja,
menghapus semua sesi user, dan menampilkan kata sandi SEKALI di dialog (tombol
Salin) untuk diberikan ke user. Akun sendiri dinonaktifkan (pakai Profil atau
`npm run user:password -- <email> --acak`, fungsi yang sama).

## 2026-10-07 — Peringatan keamanan Hostinger: next/og ImageResponse (RCE)

Aplikasi tidak memakai `next/og`/`ImageResponse` (gambar OG & ikon = PNG
statis) → tidak bisa dieksploitasi, tetapi `next` 16.3.5 ada di rentang
terdampak → naik ke 16.3.8 (patch terbaru seri 16.3, bukan 16.4).
Sekalian: `npm audit fix` non-breaking (sharp 0.35.5 — celah librsvg/SVG),
dan `compressImage` kini menolak file non-raster dari ISI file (SVG tidak
pernah sampai ke librsvg; MIME dari browser bisa dipalsukan).
Sisa temuan audit (sengaja ditunda): pdfjs-dist 5.x — SUDAH dinaikkan ke 6.4.299
(2026-10-07, render pakai parameter `canvas` + `background`, diuji render 2
halaman di Impor PDF), exceljs→uuid (exceljs tidak memakai jalur buf yang
rentan), drizzle-kit/esbuild & shadcn/braces (alat pengembangan, tidak
berjalan di server produksi).

## 2026-10-07 — Merek Pakar TKA & slogan

Nama sistem "Web Tes Premium" → **Pakar TKA** (logo dari pemilik produk).
Slogan dipilih: **"Kenali Kelemahan, Kuasai TKA."** — merangkum pembeda
produk (diagnosa per subtopik → latihan terarah), dua kata kerja berpasangan
dengan aliterasi K, pendek untuk header/metadata. Logo dibuat transparan dan
dipecah (simbol, tulisan, bertumpuk, putih) di `public/brand/`; tulisan di
header memakai gambar wordmark (bukan teks CSS) agar sama persis dengan logo.
Palet UI tidak diubah karena sudah sama (biru tua + amber).

## 2026-10-07 — Pembayaran pindah ke DOKU Checkout (QRIS), Midtrans dihapus

Keputusan pemilik produk: hanya DOKU, metode QRIS (satu QR untuk semua
e-wallet & m-banking). Integrasi: DOKU Checkout non-SNAP (halaman bayar DOKU,
`payment_method_types: ["QRIS"]`, kedaluwarsa 60 menit, `callback_url` →
`/langganan/selesai`). Signature HMAC-SHA256 (Client-Id, Request-Id,
Request-Timestamp, Request-Target, Digest SHA-256 body untuk POST). Webhook
`/api/doku/notification`: verifikasi signature dengan Request-Target = path
webhook + Client-Id harus milik kita + timestamp ≤ 24 jam; notifikasi FAILED
diabaikan (siswa bisa coba ulang di Checkout); status lalu diambil ulang dari
Check Status API `GET /orders/v1/status/{invoice}` sebelum diterapkan
(nominal harus sama, idempoten). `failed → paid` diizinkan. Env:
`DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, `DOKU_IS_PRODUCTION`. Model membership
Premium (2026-10-01) tidak berubah.
Alternatif yang ditolak: QRIS langsung di aplikasi (render QR + polling) —
lebih mulus tapi lebih banyak kode; bisa menyusul. Mempertahankan Midtrans
sebagai cadangan — ditolak pemilik produk.

## 2026-10-06 — Paket TKA SMA Bahasa Indonesia — Paket 3 (#39, draf, dari PDF)

Sumber: PDF "Soal TKA Bahasa Indonesia (Pilihan) SMA 2025" + kunci. Walau berjudul
"Pilihan", kode subtopik di PDF = SMA-BIND (wajib) & 30 soal → dimasukkan ke
Bahasa Indonesia wajib. 9 teks PDF adalah ringkasan stimulus #41–#49 (Bahasa
Indonesia Tingkat Lanjut); dipakai TEKS LENGKAPNYA (soal PDF merujuk "insangnya",
"perang sipil", "4 testimoni" yang hanya ada di teks lengkap) dan disalin jadi
stimulus baru PDF-261006-BIND-1…9 (grup stimulus tidak boleh dibagi antarmapel),
gambar tabel #68–#70 dipakai ulang. Soal #815–#844, `generated_by` import.
Optimasi: PDF 30 PG → 13 diubah jadi 7 MCMA + 6 Kategori; opsi terpotong (no. 11,
14, 20) dilengkapi; soal 30 (hilang) ditulis dari kuncinya; no. 9 opsi kunci
ditambah paragraf 4 (potensi di Indonesia); no. 17 dirujuk ke kalimat yang benar-
benar memuat "bukan hanya … melainkan juga"; no. 29 dipindah D3-S4 → D3-S2
(membandingkan ulasan dengan tabel, bukan teks fiksi). Hasil: 17 PG · 7 MCMA ·
6 Kategori, 11/11 subtopik, mudah 20% · sulit 30%, 9 grup — semua aturan lolos.
Cek ganda: tidak ada soal sama dengan paket #13/#32/#25. #826 (tabel kemiskinan) dan
#834 (tabel inflasi) semula berbagi pernyataan dengan #443/#449 (Tingkat Lanjut, paket #25)
→ pernyataan diganti data lain dari tabel yang sama.

## 2026-10-06 — Paket TKA SMA Bahasa Inggris — Paket 2 (#38, draf, ditulis Claude)

Permintaan pemilik: 50% variasi soal bank, 50% baru. 6 bacaan × 5 soal (stimulus
CL-261006-BING-1…6, soal #785–#814, `generated_by` manual, `pending_review`).
Variasi (15, `source_question_id` diisi): fabel "The Buffalo and the Sparrow" (pola
The Lion and the Mouse: #176, 178–181), infografis "Smart Ways to Cut Plastic Waste
at School" (pola Effective Study Techniques: #182–184, 186–187), eksposisi bertabel
"Why Teenagers Need Enough Sleep" (pola Money Management: #200, 201, 203–205; data
survei berlabel ilustratif). Baru (15): recount "The Last Ferry", eksplanasi
"Mangroves: Guardians of the Coast", dua teks opini "Online Learning: Two Views".
17 PG · 8 MCMA · 5 Kategori, 75 menit, 17/17 subtopik, mudah 20%, sulit 23%,
30/30 berbasis stimulus — semua aturan wajib & saran lolos. Pembahasan berbahasa
Inggris mengikuti soal bank mapel ini.

## 2026-10-06 — Buat Paket Otomatis: grup bacaan, rencana per soal, soal berdiri sendiri

- Pemicu: paket #35 (Bahasa Indonesia SMA, 30 soal AI) — 10 soal merujuk
  bacaan yang tidak ada, 0 soal berbasis stimulus, bentuk & tingkat berblok
  per subtopik, nama/tema berulang. Paket #35 + 30 soalnya dihapus (draf,
  belum dikerjakan) atas permintaan pemilik produk.
- Keputusan: mapel bahasa dibuat sebagai grup bacaan 3–5 soal; SMA lain ±50%
  grup. Bentuk & tingkat ditentukan sistem per soal (rencana), AI wajib
  mengikuti; soal di luar rencana dibuang. Soal tunggal wajib memuat bacaannya
  (prompt + validator). Retry otomatis 429/5xx, paralel 2.
- Konsekuensi: jumlah panggilan Gemini untuk 30 soal bahasa ±7 (sebelumnya
  ±12); prompt grup lebih panjang. Detail: docs/AI_GENERATION.md §11.
- Kunci Gemini terenkripsi dengan `ENCRYPTION_SECRET` server produksi → paket
  pengganti #35 dibuat admin dari web produksi setelah deploy (tidak bisa dari
  lokal).

## 2026-10-06 — Paket TKA SMA Fisika — Paket 1 (#34, draf)

- 19 soal impor PDF (#379, 381–382 grup #39, 384–385, 387–388, 390–392,
  394–399 grup #40 = 395–396, 400–402) + 6 soal tambahan (#718–#723,
  `pending_review`, pembahasan diawali "[Soal tambahan]").
- Soal tambahan: grup stimulus baru #75 "Pengamatan Fisika di Taman
  Hiburan" (lift → Newton, bom-bom car → momentum, air mancur → gerak
  lengkung; lintas subtopik) + MCMA Doppler, Kategori Carnot
  (Sesuai/Tidak Sesuai), MCMA listrik statis.
- Tidak dipakai: #380, #383, #386, #389, #393 (PG berlebih) dan grup AI #38
  (#376–378, ketiganya Pemanasan Global — memboroskan kuota subtopik).
- Hasil: 15 PG · 6 MCMA · 4 Kategori, 15/15 subtopik, 20% mudah · 28% sulit,
  L3 40%, 16/25 berbasis stimulus; semua aturan wajib lolos. Dua saran gagal
  berasal dari grup PDF #39/#40 (2 soal, satu subtopik) — dibiarkan sesuai sumber.
- Teks soal/stimulus tidak merender `**tebal**` — jangan pakai markdown tebal.

## 2026-10-06 — Filter bank soal per paket, terbitkan massal, paginasi user

- Bank Soal: param `paket=<id>` (urut sesuai nomor di paket) atau `paket=tanpa`
  (belum masuk paket mana pun). Pratinjau paket punya tautan "Soal di Bank".
- "Terbitkan semua (N)": menerbitkan semua soal non-published yang cocok
  filter aktif (abaikan filter status), lintas halaman, maks 2000, dengan
  konfirmasi. Mengisi `reviewed_by/at` dan membersihkan cache paket.
- Manajemen User: filter (q, role, jenjang, akses, status) & `hal` di query
  string (`lib/user-filters.ts`); query LIMIT 50 + COUNT, hitungan tab status
  mengikuti filter lain, statistik kartu dihitung SQL atas semua user.
  Pencarian di-debounce 350 ms; `LIKE` meng-escape `%`/`_`.

## 2026-10-06 — Paket TKA SMA Matematika — Paket 3 (#33, draf, ditulis Claude)
Pola sama dengan B. Indonesia Paket 2: 13 soal variasi soal bank (bilangan dan
konteks diganti, `source_question_id` = #152, 153, 154, 155, 156, 157, 172, 173, 175,
331, 333, 334, 339 — sumber dipilih yang tidak bergantung gambar) + 12 soal baru
dengan 3 grup stimulus (paket internet, data lama tidur, kolam taman). Soal #682–#706,
stimulus #72–#74. 15 PG + 4 MCMA + 6 Kategori, 75 menit, 10/10 subtopik, L1 12%,
L3 40%, sulit 32% — semua aturan wajib lolos; saran "mayoritas berbasis stimulus"
belum (10/25). Semua hitungan dicek ulang dan 157 rumus KaTeX valid. Catatan
tampilan: stimulus tidak merender tabel markdown — tabel ditulis sebagai baris teks.

## 2026-10-06 — Paket TKA SMA Bahasa Indonesia — Paket 2 (#32, draf, ditulis Claude)
Permintaan pemilik: 50% variasi soal bank, 50% soal baru. 6 bacaan × 5 soal (stimulus
#66–#71, soal #652–#681, `generated_by` manual). Variasi (15): 3 bacaan baru meniru pola
bacaan bank — "Uang Panaik" (pola Belis/Buwuhan), cerpen "Perahu Terakhir" (pola Roh
Meratus/Layur), "Remaja dan Jerat Gim Daring" (pola Interaksi Sosial di Era Digital) —
tiap soal meniru bentuk & indikator soal asal dan `source_question_id` diisi (#92, 97,
98, 99, 101, 103, 111–115, 117–120). Baru (15): eksplanasi penurunan muka tanah, puisi
"Di Dermaga Senja", dua teks opini ponsel di sekolah (antarteks). 18 PG + 6 MCMA +
6 Kategori, 75 menit, 11/11 subtopik, mudah 23%, sulit 20%, 6 grup × 5 — semua aturan
wajib & saran lolos. Data survei di bacaan gim berlabel ilustratif (Kota Ardana fiktif).

## 2026-10-06 — Paket TKA SMA Sosiologi — Paket 1 (#31, draf, lolos aturan)
PDF "SOAL TKA Sosiologi SMA 2025 Pilihan" 30 soal TANPA kunci (27 PG, 2 MCMA, 1 Kategori)
→ kunci & pembahasan Claude; soal #615–#651, 7 gambar dari PDF (infografis urbanisasi,
perempuan dalam politik [dipakai no. 7 & 8], grafik partisipasi, tabel informan,
tambang, jenis kelompok, hoaks). Paket butuh ≥ 10 non-PG → 7 soal tambahan Claude
("[Soal tambahan]": sifat sosiologi, agen sosialisasi, ciri masyarakat majemuk,
kesetaraan gender, bentuk akomodasi, perubahan sosial tol, sikap kritis globalisasi).
Paket #31 = 15 PG + 5 MCMA + 5 Kategori, 60 menit, 12/12 subtopik; no. 6, 10, 26
dilabeli sulit → mudah 32%, sulit 16%, L3 20%. Di bank saja (PG): no. 8, 13, 14, 15,
17, 19, 20, 22, 23, 25, 29, 30. Kunci paling bisa diperdebatkan: no. 10 (B, D — A & C
manfaat teoretis), no. 16 (E vs D), no. 25 (B), no. 15 (C arbitrase, bank).

## 2026-10-06 — Paket TKA SMA Sejarah — Paket 1 (#30, draf, lolos aturan)
PDF "SOAL TKA Sejarah SMA 2025 Pilihan" 29 halaman, 30 soal unik (Demak 0041 &
Teuku Abdul Jalil 0422 tercetak dua kali) TANPA kunci → kunci & pembahasan Claude;
soal #585–#614, 6 gambar/tabel (kapal Belanda, Tritura, relief Karmawibhangga 65,
poenale sanctie, ekonomi Demokrasi Liberal, dualisme kepemimpinan). Paket #30 =
14 PG + 6 MCMA + 5 Kategori, 60 menit, 13/16 subtopik; label no. 9, 12, 14, 23
dinaikkan ke L3 (9 & 23 sulit) → mudah 40%, sulit 16%, L3 24%. Di bank saja:
no. 2, 6, 13, 21, 24. Perbaikan PDF: Tepat/Tidak Tepat → Sesuai/Tidak Sesuai;
no. 27 tanggal Agresi II 10 → 19 Desember 1948; no. 24 pernyataan ketiga diganti
(ketiganya semula bernilai Benar); no. 25 frasa "akibat berbagai konflik" (tidak
didukung tabel) diperjelas. Kunci paling bisa diperdebatkan: no. 10 (E hama
tikus), no. 17 (E penindasan), no. 23 (A, C — Semarang melawan Jepang), no. 2 (A, C).

## 2026-10-06 — Paket TKA SMA Pendidikan Pancasila — Paket 1 (#29, draf, lolos aturan)
PDF "SOAL TKA PPKn SMA 2025 Pilihan" 29 soal (no. 21 belum ada) TANPA kunci → kunci
& pembahasan Claude; soal #555–#584 (tanpa gambar). PDF 20 PG / 9 non-PG → +1 Kategori
tambahan Claude (hoaks video suntingan & keutuhan NKRI). Paket #29 = 15 PG + 4 MCMA +
6 Kategori, 60 menit, 4/4 subtopik (kerangka PPKn hanya 1 subtopik per elemen).
Di bank saja (PG): no. 7, 18, 19, 30. Kesulitan no. 9 & 12 dinaikkan ke sulit, no. 13
ke sedang → mudah 40%, sulit 16%. Kunci paling bisa diperdebatkan: no. 9 (A
pemerataan vs D partisipasi), no. 12 (E vs C), no. 7 (D, bank), no. 8 (A, D, E),
no. 28 (B, C, E), no. 29 (A, C, E).

## 2026-10-06 — Paket TKA SMA Kimia — Paket 1 (#28, draf, lolos aturan)
PDF "SOAL TKA Kimia SMA 2025 Pilihan" 25 soal TANPA kunci → kunci & pembahasan
Claude (semua hitungan dicek ulang); soal #524–#554, 16 gambar/tabel/grafik dari PDF.
PDF 21 PG / 4 non-PG dan tanpa soal Struktur Atom & Ikatan Kimia → 6 soal tambahan
Claude ("[Soal tambahan]": ion X²⁺/Y⁻, bentuk & kepolaran molekul, ΔHc metana,
penyangga asetat, sel Zn–Cu, faktor laju CaCO₃). Paket #28 = 15 PG + 4 MCMA +
6 Kategori, 60 menit, 8/8 subtopik, L3 56%. Di bank saja (PG): no. 1, 4, 10, 17, 18, 20.
Perbaikan PDF: no. 4 R ditambahkan; no. 12 massa jenis 1 g/mL ditambahkan (kunci
1,6%); no. 10 opsi "₃O⁺" → H₃O⁺; no. 24 H₂O di kedua ruas (tidak setara) dihapus;
no. 25 "X₂⁺" → X²⁺; no. 17 "jumlah sama" → "jumlah mol sama"; no. 8 struktur
zig-zag ditulis CH₃–CH₂–CH₂–CH₃; no. 11 opsi tabel ditulis sebagai teks.
Kunci yang paling perlu dicek: no. 7 (A, B, D — S = parafin/lilin), no. 9 (B, B, S),
no. 25 (B — arah panah elektron Y → X), no. 22 (B).

## 2026-10-05 — Paket TKA SMA Geografi — Paket 1 (#27, draf, lolos aturan)
PDF "SOAL TKA Geografi SMA 2025 Pilihan" 49 halaman, 30 soal unik (soal Arjuno
250249-0328 tercetak dua kali) TANPA kunci → kunci & pembahasan Claude; soal
#494–#523, 27 gambar dipotong dari PDF (peta DSP + tabel dan ShakeMap + skala MMI
masing-masing digabung jadi satu gambar). Paket #27 = 13 PG + 4 MCMA + 8 Kategori,
60 menit, 11/11 subtopik. Di bank saja (paling ambigu): no. 8 (lokasi X), 9
(strategi Papua), 12 (Arjuno), 20 (fakta/opini Sigi), 26 (PLTS terapung).
Penyesuaian: Fakta/Opini → Ya/Tidak ("apakah fakta?"); narasi no. 19 menyebut
Pasaman Barat padahal peta/judul/koordinat Tapanuli Utara → diselaraskan.
Kunci paling bisa diperdebatkan: no. 7 (TS, S, S), no. 11 (A, C, D, E — usia
pensiun dihitung benar), no. 25 (A, B, C — petak persegi = tambak).

## 2026-10-05 — Paket TKA SMA Bahasa Inggris Tingkat Lanjut — Paket 1 (#26, draf, lolos aturan)
PDF "SOAL TKA Bahasa Inggris SMA 2025 Pilihan" (SMA-BING-L) 41 halaman; hlm. 32–41
mengulang 10 soal pertama (kode soal sama) → 30 soal unik TANPA kunci. Diimpor
#463–#493 (30 + 1 PG tambahan Claude "digital dissonance"), stimulus #54–#65.
PDF hanya punya 12 PG (paket butuh ≥13) → tambah 1 PG; 6 non-PG (no. 5, 9, 15,
20, 22, 29 — paling ambigu) ke bank dengan salinan bacaan sendiri agar 6 grup paket
tetap utuh (4–5 soal/grup). Paket #26 = 13 PG + 8 MCMA + 4 Kategori, 60 menit,
13/16 subtopik. Penyesuaian: pasangan kategori di luar yang didukung (Digital
Dissonance/Mindful, Increased Stress/Loss of Authenticity, Cause/Effect,
Argument/Explanation) dijadikan pernyataan Benar/Salah, Agree/Disagree → Ya/Tidak,
Suitable → Sesuai/Tidak Sesuai; no. 28 pilihan gambar diagram alir ditranskripsi
jadi teks; no. 30 kalimat opini yang dirujuk tidak ada di PDF → ditambahkan
("Fast fashion encourages people to buy more clothes than they actually need").
Kunci paling bisa diperdebatkan: no. 23 (A, B, C — D bertentangan angka 90%),
no. 24 (B, D, E), no. 4 (A).

## 2026-10-05 — Paket TKA SMA Bahasa Indonesia Tingkat Lanjut — Paket 1 (#25, draf, lolos aturan)
PDF "SOAL TKA Bahasa Indonesia SMA 2025 Pilihan" = mapel SMA-BIND-L. 30 soal
(label "1–4 / 27–30 OTW" di PDF hanya catatan; yang ada lengkap 30) TANPA kunci →
kunci & pembahasan Claude; soal #433–#462, stimulus #41–#53, 3 tabel dipotong
dari PDF (kemiskinan, bobot inflasi, tarif pantai; screenshot ulasan pantai
ditranskrip jadi teks). Paket #25 = 15 PG + 5 MCMA + 5 Kategori, 60 menit,
12/15 subtopik. Semua soal berbasis bacaan, sehingga paket hanya bisa dikurangi
per grup utuh — no. 24, 26, 27, 29, 30 (PG) dibuat dengan bacaan tunggal (tabel
pantai / satu wacana) agar bisa disisihkan ke bank; dua-wacana menjadi grup 2 soal.
Perbaikan PDF: no. 17 opsi D dan E identik → E diganti "Bobot Makassar lebih
tinggi daripada Palembang" (salah). Kunci yang paling bisa diperdebatkan: no. 5
(A, C, E), no. 25 (S, B, B), no. 22 (B, B, S), no. 23 (S, B, B).

## 2026-10-04 — Paket TKA SMA Ekonomi — Paket 1 (#24, draf, lolos aturan)
PDF "SOAL TKA Ekonomi SMA 2025 Pilihan" 30 soal TANPA kunci → kunci & pembahasan
Claude; soal #403–#432 (`pending_review`), 10 tabel/grafik dipotong dari PDF.
Paket #24 = 15 PG + 8 MCMA + 2 Kategori, 60 menit, 10/10 subtopik (outline DB),
sulit 16%, L3 48%. Di bank saja: no. 3, 4, 16 (PG) dan no. 11, 19 (MCMA yang
tafsirannya paling bisa diperdebatkan). Perbaikan atas PDF: no. 6 pajak Rp25 →
Rp15/unit (dengan 25 tidak ada opsi benar; dengan 15 opsi C, D, E cocok);
no. 28 diperjelas "JUMLAH (total) aset maupun kewajiban" (kunci 1, 3, 4, 5);
no. 10 kalimat menggantung dilengkapi "meningkat"; no. 19 opsi E "dengan
pengawasan" → "tanpa pengawasan". Keputusan kunci yang perlu dicek admin:
no. 2 biaya peluang = alternatif terbaik (Rp10 juta), no. 9 A, B, C, E
(stabilitas harga dihitung faktor), no. 11 A, C, E, no. 18 A, B.

## 2026-10-04 — Soal TKA Fisika SMA 2025 (impor PDF ke bank, belum dipaketkan)
PDF "SOAL TKA Fisika SMA 2025 Pilihan" berisi 24 soal (no. 6 belum ada) TANPA
kunci → kunci & pembahasan Claude. Diimpor sebagai soal #379–#402
(`pending_review`), 16 gambar dipotong dari PDF, 2 grup bacaan: "Uji Coba
Mobil" (#39, no. 3–4) dan "Percobaan Konduksi Kalor" (#40, no. 18–19; teks
alat & langkah dipindah ke stimulus). 15/15 subtopik Fisika terwakili;
komposisi 20 PG / 3 MCMA / 1 Kategori → untuk paket 25 soal (PG ≤ 15) masih
perlu ±6 soal non-PG. Penyesuaian: no. 2 di PDF tidak menyebut jarak & waktu
berangkat → ditambah "berangkat pukul 08.00, Pulau B 10 km di timur" agar kunci
(timur 8 km/jam) dapat dihitung; no. 17 pasangan Tepat/Tidak Tepat → Ya/Tidak
(pasangan yang didukung). Mikrometer no. 1 dibaca dari render 4×: luar 10,95 mm,
tebal 0,80 mm → dalam 9,35 mm. Catatan: data no. 7 (basket) tidak konsisten
secara numerik dengan premis "bola masuk" — kunci C ditetapkan dari
perbandingan relatif (bola Bisma ±0,6 m lebih rendah).

## 2026-10-03 — Landing page: kerangka asesmen, angka live, testimoni admin, FAQ
Keputusan: section "Disusun mengikuti Kerangka Asesmen TKA" (BSKAP No.
047/H/AN/2025 SD & SMP, No. 045/H/AN/2025 SMA/SMK; bentuk soal, subtopik ≥80%,
level L1–L3, aturan komposisi, pembahasan, review admin) — angka live (soal/
paket/mapel) sempat ditambah lalu dihapus atas permintaan pemilik; FAQ jujur ("bukan soal
resmi TKA"). Testimoni disimpan di `app_settings` key `landing.testimonials`
(maks 12, dikelola di Pengaturan Sistem), section tersembunyi bila kosong.
Alasan: aturan halaman — semua klaim harus faktual; testimoni karangan
menyesatkan calon pembeli (UU Perlindungan Konsumen). Angka & testimoni hanya
dari data asli; DB tidak tersedia → landing tetap tampil tanpa angka.
Alternatif yang ditolak: testimoni contoh/dummy di kode.

## 2026-10-03 — Paket TKA SMA Biologi — Paket 1 (#23, draf, lolos aturan)
PDF "SOAL TKA Biologi SMA 2025 Pilihan" berisi 27 soal (no. 25–27 belum ada)
TANPA kunci → kunci & pembahasan ditentukan Claude. Diimpor sebagai soal
#341–#370 (`pending_review`), 10 gambar/tabel dipotong dari PDF (pdfjs-dist +
@napi-rs/canvas, galeri #30–#39). Komposisi PDF 20 PG / 7 non-PG, sedangkan
mapel pilihan 25 soal & PG ≤ 15 → ditambah 3 soal Claude ("[Soal tambahan]":
pewarnaan Gram, rancangan percobaan garam–perkecambahan, interaksi ekosistem
sawah). Paket #23 = 15 PG + 10 non-PG, 60 menit, 11/11 subtopik, sebaran
L1 20% / L3 36%. Lima PG (no. 11, 21, 22, 23, 24) di bank, belum dipaketkan.
Kunci yang paling perlu dicek admin: no. 15 (PCOS) dianggap C, D, E — bayi
tabung (E) dihitung benar; no. 4 kunci E (glikolisis: fosforilasi gula);
no. 14 kunci A (vasokonstriksi → tekanan darah naik).

## 2026-10-03 — Paket #22 "Matematika SMA — Paket Otomatis 3/10/2026" dilengkapi
Paket otomatis berisi 24 soal (batch AI sebagian gagal sebelum perbaikan level
kognitif) → satu-satunya aturan wajib yang gagal: jumlah soal 25. Claude
memeriksa 12 soal AI `pending_review` (#328–#339): 12/12 kunci benar; #335
opsi D diperjelas ("Lama penggunaan … tidak mungkin sama", sebelumnya
"Jumlah jam …" ambigu) + alasan pembahasan diluruskan (x = y = 12,5 membuat
median 12). Ditambah #340 (Transformasi Geometri, PG, L3 sulit: dilatasi
luas ×k² + translasi, "[Soal tambahan]") di urutan 18 → 25 soal, PG 14,
10/10 subtopik, semua aturan wajib lolos. Saran SMA (mayoritas berbasis
stimulus, soal grup 3–5) belum terpenuhi — tidak memblokir.

## 2026-10-03 — Admin bisa membuat akun siswa
Keputusan: tombol "Tambah user" di Manajemen User (`createUserAction`): nama,
email, jenjang, kata sandi awal (diketik admin atau "Buat acak"). Akun selalu
role siswa, langsung `active`; kata sandi di-hash lewat
`(await auth.$context).password.hash` dan disimpan sebagai akun `credential`
(sama seperti daftar biasa). Kata sandi tampil sekali di layar admin setelah
dibuat (dari isian form, tidak dari DB) untuk disalin ke siswa.
Alasan: sekolah/guru sering mendaftarkan siswa sekaligus. Role admin tetap
hanya lewat `npm run user:role` (DECISIONS 2026-09-25).
Alternatif yang ditolak: `auth.api.signUpEmail` dari server action — plugin
nextCookies akan memasang sesi akun baru di browser admin.

## 2026-10-03 — Index query panas + optimasi jalur ujian (Fase 4)
Keputusan: migrasi 0016 menambah 12 index komposit sesuai pola query:
attempts (user+paket+status, user+started_at, status+submitted_at), questions
(subtopik+status, created_at), users (status, created_at), question_reports
(status+created_at), practice_sessions (user+started_at), practice_questions
(owner+subtopik), ai_generation_logs (user+purpose+created_at), orders
(created_at). Jalur ujian: autosave menggabungkan cek attempt + soal milik
paket jadi 1 query (5 → 4 query), dan detail paket tayang di-cache di memori
30 dtk (`getPackageDetailCached`, dikosongkan tiap mutasi paket/soal/stimulus).
Hasil load test 150 siswa: buka ujian p50 3,7 → 0,46 dtk, submit 9,4 → 2,0 dtk,
autosave 37 → 55/dtk, tanpa error.
Alasan: data masih kecil, jadi index ditentukan dari pola akses (bukan
EXPLAIN data nyata). Cache hanya untuk paket tayang & jalur siswa; admin
selalu membaca langsung.
Alternatif yang ditolak: `session.cookieCache` Better Auth (hemat 1–2 query
per request) — jenjang/status user yang diubah langsung di DB (pilih jenjang,
setujui pendaftar) bisa basi hingga TTL dan memicu redirect berulang.
Menyusul: Manajemen User memuat semua user tanpa paginasi (GROUP BY
entitlements) — perlu paginasi server sebelum ribuan siswa.

## 2026-10-03 — Halaman Pratinjau Paket sebelum terbit
Keputusan: satu halaman `/admin/paket-tes/[id]/pratinjau` dengan dua mode —
"Tinjau kunci & pembahasan" (ReviewCard `keyOnly` + metadata status/asal/
level/kesulitan/laporan, tombol Setujui per soal = `updateQuestionStatusAction`)
dan "Tampilan siswa" (QuestionView + StimulusPanel asli; data lewat
`toExamQuestion`, jadi kunci tidak pernah dikirim ke browser). Vonis kesiapan:
merah bila aturan wajib gagal; kuning bila ada laporan terbuka/tanpa
pembahasan; soal "menunggu tinjauan" tidak memblokir karena ikut terbit lewat
dialog Terbitkan.
Alasan: admin butuh satu tempat untuk memeriksa paket utuh seperti siswa
melihatnya sebelum launching, tanpa membuat attempt sungguhan.
Alternatif yang ditolak: admin mengerjakan tes sungguhan (`/tes/[id]`) —
membuat attempt & skor palsu di statistik.

## 2026-10-03 — Buat Paket Otomatis: target level kognitif & kesulitan
Keputusan (permintaan pemilik produk): soal AI di paket otomatis tidak boleh
L1/mudah semua. Target sebaran paket ±20/50/30 (mudah·L1/sedang·L2/sulit·L3),
dihitung bersama soal bank; cek saran baru di aturan paket (mudah ≤ 40%, sulit
≥ 15%; L1 ≤ 40%, L3 ≥ 20%). Prompt Gemini diberi ciri konkret per tingkat.
Sekaligus memperbaiki bug: batch paket otomatis untuk mapel ber-level dikirim
tanpa level kognitif sehingga selalu ditolak.
Alasan: angka 20/50/30 = asumsi wajar (TKA menekankan penalaran), bukan angka
resmi BSKAP — ubah di `QUALITY_TARGET` bila ada acuan resmi. Level & tingkat
dikopel (L1↔mudah, L3↔sulit) agar jumlah batch Gemini tetap kecil.
Alternatif yang ditolak: level/kesulitan per soal dalam satu prompt campuran
(validator & penyimpanan memakai satu level per batch).

## 2026-10-02 — Paket TKA SMP Matematika — Paket 1 (#20, draf, lolos aturan)
"30 Soal Variasi" e-ujian (semua PG, kunci & pembahasan PDF dicek Claude —
benar) diimpor sebagai soal #291–#320; 4 soal MCMA/Kategori buatan Claude
(#321–#324, pembahasan diawali "[Soal tambahan]": translasi/pencerminan,
bentuk aljabar, pola barisan, volume balok) karena gabungan PDF hanya punya
8 non-PG sedangkan PG maksimal 18. Paket #20 = 16 PG variasi + 10 soal impor
sebelumnya (8 non-PG + grup panen mangga no. 24–26) + 4 tambahan → 18 PG /
6 MCMA / 6 Kategori, 4/4 topik, 10/10 subtopik — semua aturan wajib & saran
lolos. PDF "Soal-TKA-SMP-Matematika-1" = PDF yang sudah diimpor (#255–#284),
tidak diimpor ulang. V15 (sudut berpelurus 72°) hampir sama dengan #270 —
sengaja tidak dimasukkan ke paket yang sama. V24 aslinya merujuk "diagram
garis" tanpa gambar → kalimat diubah jadi "data jumlah buku".

## 2026-10-02 — Soal TKA SMP Bahasa Indonesia: diperiksa, tidak diimpor ulang
PDF yang sama sudah diimpor lewat Impor PDF (stimulus #32–#36, soal
#210–#239, paket draf #18) — tidak diimpor ulang agar tidak dobel. Diperiksa
Claude: 30/30 kunci cocok dengan lembar kunci PDF, semua punya pembahasan.
Dipindah subtopik: #228 "tertumbuk" (bahasa kias) D1-S1 → D2-S4; #233 "jauh
lebih erat daripada biasanya" (respons emosional) D3-S1 → D3-S3 → cakupan
8/11 subtopik (wajib ≥8). Komposisi 20 PG / 5 MCMA / 5 Kategori melebihi
batas PG 18 → paket draf #18 dihapus (atas persetujuan pemilik; belum ada
attempt/entitlement) supaya 30 soalnya bisa dipakai "Buat Paket Otomatis". Catatan: opsi E
no. 22 (warna kesukaan Ibu) kurang kuat sebagai bukti keinginan Ibu atas
syal — kunci PDF dipertahankan.

## 2026-10-02 — Soal TKA SMP Matematika (impor PDF, bank saja)
Keputusan: 30 soal PDF masuk bank sebagai `pending_review` (soal #255–#284,
stimulus #37 "Hasil Panen Mangga" untuk no. 24–26), **tanpa paket draf**
supaya bisa dipakai "Buat Paket Otomatis" (soal yang sudah di paket tidak
diambil). Kunci PDF dicek ulang Claude — semua benar; pembahasan ditulis
Claude. Komposisi PDF: 22 PG / 4 MCMA / 4 Kategori → melebihi batas PG 18,
jadi tidak bisa jadi satu paket utuh. Pemetaan menurut isi, bukan judul bab
PDF: no. 5 (sisi persegi → keliling) → Pengukuran; no. 8 (keliling bentuk
aljabar) → Bentuk Aljabar; no. 22 (sifat segi empat) → Objek Geometri;
no. 29 (diagram Venn, di luar cakupan kerangka) → Data. 9/10 subtopik
terwakili (Transformasi Geometri kosong).

## 2026-10-02 — Buat paket otomatis: bank belum terpakai + AI menambal
Keputusan (pemilik produk): soal hasil impor yang tidak memenuhi aturan tetap
masuk bank; tombol "Buat Paket Otomatis" mengambil soal yang **belum masuk
paket mana pun** (tayang + menunggu tinjauan), lalu AI menambal kekurangan
per topik/subtopik/bentuk dengan memodifikasi soal bank (variasi) atau soal
baru. Rencana dipratinjau dulu sebelum token Gemini terpakai.
Alasan: tiap paket berisi soal segar; pratinjau mengontrol biaya. Batch
dijalankan dari client (3 paralel) karena satu panggilan Gemini 30–60 dtk —
satu server action panjang rawan timeout di Hostinger. Soal bergambar tidak
dijadikan sumber variasi karena AI tidak melihat gambarnya.
Alternatif yang ditolak: memakai ulang soal paket lain (hemat token tapi
paket saling tumpang-tindih); AI langsung jalan tanpa pratinjau.

## 2026-10-02 — Ganti/buat kata sandi tanpa layanan email
Keputusan: ganti kata sandi di Pengaturan (siswa) & Profil (admin) lewat
server action `changeMyPasswordAction` → `auth.api.changePassword`
(wajib kata sandi lama, opsi keluarkan perangkat lain). Akun Google-only
(tanpa baris `accounts` provider `credential`) mendapat "Buat kata sandi"
lewat `auth.api.setPassword` (server-only). Lupa kata sandi (link reset
via email) ditunda sampai SMTP diatur (WORKFLOW §10).
Alasan: ganti kata sandi tidak butuh email sehingga bisa langsung jalan;
`hasCredentialPassword` sengaja di `server/services`, bukan file
`"use server"`, supaya tidak terbuka sebagai action publik.
Alternatif yang ditolak: `authClient.changePassword` langsung dari client
— konvensi proyek: mutasi lewat server action + Zod, pesan error Indonesia.

## 2026-10-02 — Impor PDF lewat Gemini, render halaman di browser
Keputusan: PDF dirender jadi gambar di browser admin (pdf.js) lalu dikirim ke Gemini milik admin; potongan gambar juga dibuat di browser dari kotak 0–1000 yang dikembalikan Gemini, lalu diunggah ke galeri seperti unggahan biasa.
Alasan: impor PDF lewat Claude memakan ±100–250 ribu token per paket; Gemini flash jauh lebih murah dan bisa dipakai admin kapan saja. Render di browser menghindari pustaka native (canvas/poppler) yang sulit di Hostinger, dan gambar halaman memberi kotak gambar yang lebih akurat daripada mengirim PDF mentah.
Alternatif yang ditolak: kirim PDF langsung ke Gemini (kotak gambar kurang presisi & tetap butuh render untuk memotong); render di server (dependensi native).

## 2026-10-02 — Paket contoh TKA SMA Bahasa Inggris 2025 (impor PDF)
Keputusan: 25 soal PDF (5 bacaan × 5) diimpor jadi paket draf #16 (soal 176–205, gambar galeri #22–#24: infografis, ilustrasi, tabel). Aturan BING = 30 soal & PG ≥15, PDF hanya 25 soal/10 PG → ditambah 5 soal PG buatan Claude (1 per bacaan, pembahasan diawali "[Soal tambahan]"), sehingga grup jadi 6 soal (saran 3–5 tidak terpenuhi, tidak memblokir). 2 soal Kategori (Time/Self Management, Short/Long-term) diubah ke pasangan Ya/Tidak karena pasangan aslinya tidak didukung. Subtopik dipetakan menurut isi soal agar 17/17 terwakili.
Alasan: PDF tanpa kunci → kunci & pembahasan dari Claude, status `pending_review`.

## 2026-10-01 — Paket contoh TKA SMA Matematika 2025 (impor PDF)
Keputusan: 25 soal PDF diimpor jadi paket draf #15 (soal 151–175, gambar galeri #6–#21, rumus KaTeX). Q6 (barisan aritmetika) & Q24 (peluang angpao) diubah PG → PGK Kategori supaya PG 15/25. Opsi Q14 yang berupa gambar titik ditulis sebagai koordinat; opsi ke-5 Q15 terpotong di PDF → diisi "15 m". Trigonometri dipetakan ke SMA-MTK-D4-S1 (PDF menaruhnya di Geometri).
Alasan: PDF tanpa kunci; kunci & pembahasan dihitung Claude → `pending_review`. Paling perlu dicek: Q5 (komposisi fungsi, "pasti" = Dini), Q11 (dinding BCGF & ADHE), Q19 (Rp270.000 = lembar digabung).

## 2026-10-01 — Paket contoh TKA SMA Bahasa Indonesia 2025 (impor PDF)
Keputusan: 33 soal dari PDF resmi-adaptasi diimpor jadi paket draf #13 (30 soal, 9 bacaan). Dibuang 3: "makna kata diunduh" (kata tidak ada di teks Interaksi Sosial), Tari Hudoq no. 21, Belis no. 23 (D2-S1 berlebih). 10 soal PG diubah jadi PGK (5 MCMA, 5 Kategori) memakai isi opsi asli supaya rasio PG 18/30 lolos aturan. Beberapa subtopik dipetakan menurut isi soal, bukan label PDF (hubungan antarparagraf → D2-S2; kesimpulan teks nonfiksi → D3-S3).
Alasan: PDF tidak memuat kunci; kunci & pembahasan ditetapkan Claude, jadi soal berstatus `pending_review` sampai diverifikasi admin.
Alternatif yang ditolak: impor 100% PG apa adanya (paket tidak bisa terbit, 28 PG).

## 2026-10-01 — Aturan paket TKA ditegakkan sistem
Keputusan: setiap paket = 1 jenjang + 1 mata pelajaran (`test_packages.subject_id`,
migrasi 0015). Aturan di `docs/ATURAN_PAKET.md` / `lib/package-rules.ts`:
**wajib** (memblokir penerbitan, dicek ulang di server dengan data DB):
jumlah soal & durasi per mapel, PG sederhana 50–60%, semua soal dari mapel
paket; **disarankan** (peringatan): ada MCMA & Kategori, SMA mayoritas
berbasis stimulus/gambar & grup 3–5 soal. Durasi terisi otomatis & terkunci
sesuai aturan. Pasangan kategori **Ya/Tidak** ditambahkan (import: Y/T).
Cakupan materi (opsi B, dipilih pemilik produk setelah analisa): semua
**topik** wajib ≥1 soal; **subtopik wajib ≥80%** (100% disarankan); untuk
mapel < 2 soal/subtopik disarankan satu stimulus berisi subtopik berbeda.
Wajib 100% ditolak karena bertabrakan dengan grup stimulus 3–5 soal di
mapel padat (Antropologi 25 soal/17 subtopik). Mode AI grup kini bisa
multi-subtopik (`extraSubdomainCodes`, tiap soal `subtopicCode`).
Paket lama tanpa mapel tetap tampil, tetapi harus diberi mapel & memenuhi
aturan sebelum bisa diterbitkan ulang.
Alasan: permintaan pemilik produk — setiap paket harus sesuai format TKA resmi.
Alternatif yang ditolak: aturan hanya sebagai dokumen/peringatan (admin bisa
lupa); simpan aturan di DB (belum perlu diubah-ubah, cukup kode + dokumen).

## 2026-10-01 — API key Gemini divalidasi dengan tes ping, bukan format
Keputusan: tidak ada aturan format/awalan key (Google punya `AIza…` & `AQ.…`
dan bisa berubah). Saat disimpan, key di-ping ke Google
(`GET /v1beta/models?pageSize=1`, tanpa kuota generate, tidak bergantung
model). Di aplikasi hanya pengaman teknis: trim, 10–500 karakter, tanpa
spasi/baris baru/karakter tak terlihat (key dikirim sebagai header HTTP).
Error Google dibaca dari `error.details[].reason` (400 API_KEY_INVALID /
401 → key ditolak; 403 → API tidak aktif / key dibatasi; 429 → kuota).
Alasan: key asli user format `AQ.` ditolak regex lama padahal diterima Google.

## 2026-10-01 — Login Google (Better Auth social provider)
Keputusan: Google aktif hanya bila env `GOOGLE_CLIENT_ID`/`SECRET` diisi
(tombol disembunyikan bila tidak). `prompt=select_account`. Account linking
otomatis untuk Google (email terverifikasi) supaya tidak ada akun ganda.
Callback kembali ke `/masuk` yang mengarahkan sesuai role/status; akun baru
tanpa jenjang → `/pilih-jenjang`. Hook konfirmasi pendaftar berlaku sama.
Alasan: daftar lebih cepat untuk siswa; tetap memakai alur jenjang &
konfirmasi yang sudah ada.

## 2026-10-01 — Premium via Midtrans Snap (membership, bukan per paket)
Keputusan: model akses = akun gratis (paket `is_premium = false`) vs
Premium (membership per jenjang dengan masa aktif) yang membuka semua paket
premium jenjangnya + Latihan Kelemahan. Paket langganan (harga/durasi/
jenjang) diatur admin di `/admin/langganan`. Pembayaran: Midtrans Snap
**redirect** (tanpa snap.js → tanpa client key & masalah CSP). Order dibuat
di DB dulu, lalu transaksi Snap. Webhook `/api/midtrans/notification`:
verifikasi signature SHA-512, lalu **ambil ulang status dari Status API**
(payload palsu/nominal diubah tidak berpengaruh), terapkan idempoten
(unique `memberships.order_id`); status final tidak mundur. Halaman finish
`/langganan/selesai` juga menyinkronkan status (cadangan bila webhook
telat). Server Key hanya di env (`MIDTRANS_SERVER_KEY`,
`MIDTRANS_IS_PRODUCTION`). Pool MySQL: idleTimeout 10 dtk + keep-alive
(wait_timeout Hostinger 20 dtk; ECONNRESET terlihat saat uji).
Alasan: sesuai konsep user ("bayar → semua terbuka otomatis"); redirect
paling sederhana & aman.
Alternatif yang ditolak: entitlement per paket per pembelian (tidak
membuka Latihan Kelemahan, rumit saat paket baru ditambah); Snap popup
(butuh client key + skrip pihak ketiga).

## 2026-10-01 — Jenjang per akun & konfirmasi pendaftar
Keputusan: setiap siswa punya `users.jenjang` (wajib saat daftar; akun lama
dipaksa memilih di `/pilih-jenjang`). Siswa hanya melihat & bisa mengerjakan
paket jenjangnya; admin melihat semua. Jenjang bisa diganti siswa di
Pengaturan atau oleh admin. Konfirmasi pendaftar opsional lewat pengaturan
sistem (`/admin/pengaturan`): bila aktif, akun siswa baru `pending` →
`/menunggu-konfirmasi` sampai disetujui di `/admin/users`; ditolak = sesi
dihapus. Pemeriksaan ada di `requireUser` (halaman) & `getActiveSession`
(server action siswa). Pembayaran otomatis belum dibangun — rencana: payment
gateway → webhook → entitlement `granted_by = purchase` (lihat ROADMAP Fase 3).
Alasan: soal & kerangka asesmen berbeda per jenjang; sekolah/penyelenggara
perlu menyaring pendaftar.
Alternatif yang ditolak: jenjang per paket saja tanpa di akun (siswa bisa
salah pilih paket); blokir login pending di Better Auth (pesan error kurang
jelas dibanding halaman tunggu).

## 2026-09-30 — Latihan AI, laporan soal, mode grup, nama FK ≤ 64
Keputusan: (1) Latihan AI dibuat saat sesi dimulai bila bank kurang,
memakai key siswa, maks 10 soal/sesi & 10 panggilan Gemini/24 jam; soal
disimpan privat (`practice_questions`), ikut diagnosa, tidak ikut skor
resmi. (2) Laporan soal satu tabel untuk soal bank & Latihan AI; soal
Latihan AI hanya bisa dilaporkan pemiliknya. (3) Mode grup: bentuk
"campuran" hanya untuk grup; bacaan AI disimpan sebagai stimulus Draft
(kode `AI-yymmdd-xxxxx`), percobaan ulang memakai bacaan yang sama.
(4) Semua FK harus bernama ≤ 64 karakter — bila nama otomatis Drizzle
terlalu panjang, pakai `foreignKey({ name })` (migrasi 0012 sempat gagal).
(5) Gemini 3: temperature dibiarkan default model.
Alasan: sesuai AI_GENERATION.md §5–7; MariaDB tidak transaksional untuk
DDL, jadi migrasi gagal di tengah harus diselesaikan manual.
Alternatif yang ditolak: soal AI latihan di bank resmi (tanpa review →
berisiko untuk tes resmi); limit per sesi saja (kuota key siswa bisa habis).

## 2026-09-30 — AI admin: 3 mode, gambar di DB, Gemini via REST
Keputusan: generate soal admin punya 3 mode — soal baru dari subdomain,
variasi (modifikasi soal bank; subdomain ikut soal asal, soal asal +
kuncinya masuk prompt), dan dari gambar (1 gambar galeri → beberapa soal,
dikirim inline ke Gemini). Semua hasil `pending_review`. Gambar disimpan
di MariaDB (MEDIUMBLOB, dikompres WebP ≤1600 px ±≤900 KB, dedup SHA-256),
disajikan `/gambar/[id]` hanya untuk user login. Gemini dipanggil via REST
(`fetch`, tanpa SDK), model dari env `GEMINI_MODEL` (default
`gemini-3-flash-preview` sejak 2026-09-30 — gemini-2.5-flash ditutup Google
untuk pengguna baru), key milik admin sendiri dari `/pengaturan`.
Alasan: pilihan user (gambar di DB: aman dari redeploy Hostinger, ikut
backup, tanpa akun storage tambahan); REST cukup untuk 1 endpoint & tidak
menambah dependensi.
Alternatif yang ditolak: simpan file di disk hosting (hilang saat
redeploy); cloud storage (butuh akun & key tambahan); key Gemini di env
server (bertentangan dengan SRS — key per user).

## 2026-09-30 — Latihan Kelemahan bank-only: aturan sesi & pemilihan soal
Keputusan: pemilihan soal = soal bank tayang di subdomain target, belum
pernah dikerjakan dulu (acak) lalu yang paling lama; bergiliran antar
subdomain; grup stimulus utuh (boleh membawa soal subdomain lain, tidak
dipotong). Satu sesi aktif per siswa. Jawaban dinilai per soal & terkunci
setelah diperiksa. Hasil latihan ikut diagnosa (satu record per sesi per
subdomain), tidak ikut skor tes resmi. Tanpa prioritas (soal per
subdomain < 3) → pilihan awal = subdomain berakurasi terendah yang ada
soalnya.
Alasan: sesuai rancangan AI_GENERATION.md §5; kunci terkunci mencegah
"coba-coba" jawaban yang membuat diagnosa palsu.
Alternatif yang ditolak: boleh ganti jawaban setelah melihat kunci;
banyak sesi paralel (membingungkan & membebani diagnosa).

## 2026-09-30 — Hasil demo dinilai di server via cookie; stimulus di atas soal
Keputusan: `/tes/demo` (10 soal, 5 subdomain asli SMP) mengirim semua
jawaban saat dikumpulkan → divalidasi Zod → disimpan di cookie httpOnly
(`path=/tes/demo`, 1 hari) → `/tes/demo/hasil` menilai ulang di server
(kunci di `src/server/demo/demo-test.ts`) dan menampilkan skor, radar per
subdomain, rencana belajar, pembahasan, dan ajakan daftar. Panel stimulus
soal grup dipindah ke atas soal di semua ukuran layar (permintaan user).
Alasan: demo adalah alat pemasaran — pengunjung harus merasakan analisis
kelemahan; tanpa DB & tanpa akun, cookie cukup dan kunci tetap di server.
Alternatif yang ditolak: simpan attempt demo di DB (butuh user/cleanup);
kirim kunci ke client & nilai di browser (bocor kunci, skor bisa diubah).

## 2026-09-29 — Edit/hapus soal yang sudah dipakai dikunci sebagian
Keputusan: soal yang **sudah dijawab siswa** hanya boleh diubah teks,
opsi (teksnya), pembahasan, kesulitan, level — bentuk, jumlah opsi, kunci,
pasangan kategori, subdomain, stimulus dikunci; opsi di-update di tempat
(id tetap). Soal yang **hanya masuk paket** dikunci stimulus & urutan
grupnya. Hapus hanya bila belum di paket & belum dijawab (selain itu:
jadikan draft). Aturan di `question-edit-rules.ts`, dicek ulang di server.
Alasan: hasil & pembahasan dihitung ulang dari jawaban tersimpan
(`attempt_answers.response` berisi id opsi) — ganti kunci/opsi diam-diam
membuat hasil lama berubah atau rusak, tidak cocok dengan
`attempt_subtopic_scores` yang sudah tersimpan.
Alternatif yang ditolak: versioning soal (terlalu berat untuk sekarang);
bebas edit (merusak riwayat siswa).

## 2026-09-29 — Build produksi pakai webpack, bukan Turbopack
Keputusan: script `build` = `next build --webpack`; `engines.node >=20.9.0` (Next 16).
Alasan: deploy Hostinger gagal — proses anak PostCSS Turbopack mati tanpa
pesan (exit 0) saat memproses `globals.css`, kemungkinan karena batas
memori/proses di build Hostinger. Webpack menjalankan PostCSS di proses
yang sama; build lokal & CSS Tailwind hasilnya utuh. Konfigurasi Tailwind v4
(`@tailwindcss/postcss`, `@import "tailwindcss"`) sudah benar, tidak diubah.
Alternatif yang ditolak: downgrade Tailwind ke v3 (tidak menyentuh akar
masalah). `next dev` tetap Turbopack.

## 2026-09-29 — Latihan adaptif: bank dulu, soal AI tanpa review, key siswa
Keputusan: fitur "Latihan Kelemahan" per siswa (Fase 2.5,
`docs/AI_GENERATION.md`) mengambil soal subdomain lemah dari bank soal
tayang terlebih dahulu; hanya kalau stok kurang, AI membuat soal
tambahan. Soal AI untuk latihan pribadi langsung dipakai tanpa review
admin — divalidasi otomatis, berlabel "Latihan AI", disimpan terpisah
(`practice_questions`, bukan bank), tidak dihitung ke skor tes resmi, dan
bisa dilaporkan siswa. Generate memakai API key Gemini **milik siswa**;
tanpa key, latihan tetap jalan dari bank saja.
Alasan: bank yang sudah direview menjaga kualitas & menghemat kuota;
latihan tidak boleh tertahan menunggu admin; tetap konsisten dengan SRS
(tidak ada key Gemini di server). Pengecualian review hanya untuk latihan
pribadi — soal AI untuk bank resmi & tes tetap wajib review.
Alternatif yang ditolak: selalu generate AI baru (boros kuota, tanpa
review); wajib review admin untuk latihan (siswa menunggu lama); key
admin/sekolah (biaya ditanggung pengelola, bertentangan dengan SRS).
Risiko yang diterima: sebagian besar siswa SD/SMP mungkin tanpa key →
fitur harus tetap berguna bank-only; tinjau ulang opsi key admin
berkuota bila data pemakaian menunjukkan perlu.

## 2026-09-29 — Entitlement per paket, bukan toggle per user
Keputusan: akses premium diatur dari halaman edit paket
(`/admin/paket-tes/[id]`, panel "Akses Premium" — cari user, beri/cabut
akses satu per satu), bukan toggle global "premium: ya/tidak" di halaman
Manajemen User. Manajemen User hanya menampilkan ringkasan ("N paket")
per user, tautan ke halaman paket untuk mengelolanya.
Alasan: skema `entitlements` adalah relasi user↔paket (banyak-ke-banyak);
satu switch boolean per user di tabel Users tidak bisa merepresentasikan
"punya akses ke paket A tapi tidak ke paket B". Mengelola dari sisi paket
juga lebih alami: admin biasanya berpikir "siapa yang boleh mengerjakan
paket premium ini", bukan "paket premium mana yang boleh dikerjakan user
ini".
Alternatif yang ditolak: toggle boolean per user yang menyalakan/mematikan
akses ke *semua* paket premium sekaligus — terlalu kasar begitu ada lebih
dari satu paket premium dengan target berbeda (mis. premium SMP vs SMA).

## 2026-09-29 — correct/wrong/blank dihitung ulang, bukan disimpan
Keputusan: halaman hasil (`getAttemptResult`) tidak menyimpan kolom
`correct_count`/`wrong_count`/`blank_count` di tabel `attempts`. Ketiganya
dihitung ulang saat halaman dibuka, dari `attempt_answers` + `scoreAttempt()`
— fungsi murni yang sama dipakai saat finalize. Yang disimpan permanen
hanya `total_score`, `max_score`, dan ringkasan per subtopik
(`attempt_subtopic_scores`, yang punya `correct_count`/`total_count` tapi
tidak membedakan salah vs kosong).
Alasan: satu sumber kebenaran untuk logika skor — kalau `scoreAttempt()`
berubah (mis. aturan skor baru), hasil lama otomatis konsisten tanpa
migrasi data, karena tidak ada angka correct/wrong/blank yang "membeku"
di tabel. Biayanya murah (re-join beberapa baris, bukan agregasi berat).
Alternatif yang ditolak: menambah kolom count ke `attempts` saat finalize
— lebih cepat baca, tapi bisa basi kalau logika skor berubah, dan
menduplikasi data yang sudah bisa diturunkan dari `attempt_answers`.

## 2026-09-29 — Role admin tetap hanya lewat CLI, bukan tombol di UI
Keputusan: halaman Manajemen User (dibangun ulang untuk memakai data DB
sungguhan) tidak diberi kontrol ubah role di UI. Role tetap dilihat
sebagai badge saja; satu-satunya cara menjadikan seseorang admin tetap
`npm run user:role -- <email> admin` (keputusan 2026-09-25, dipertahankan).
Alasan: konsisten dengan keputusan sebelumnya — menjadikan admin adalah
tindakan sensitif yang sebaiknya butuh akses terminal/server, bukan satu
klik dari sesama admin di browser.

## 2026-09-25 — Better Auth dengan ID serial & tabel auth terpisah
Keputusan: Better Auth memakai `generateId: "serial"` (id INT
auto-increment) dan tabel `users`/`sessions`/`accounts`/`verifications`.
Password disimpan Better Auth di `accounts.password` (scrypt); kolom
`users.password_hash` dihapus. `role` adalah additionalField dengan
`input: false` — tidak bisa diisi dari form daftar; admin ditetapkan lewat
`npm run user:role` (yang juga menghapus sesi lama). Proteksi di layout
(redirect) + cek ulang di setiap server action/route admin.
Alasan: FK yang sudah ada (questions.created_by, stimuli.created_by, dst.)
sudah INT; mengikuti skema bawaan Better Auth menghindari adapter kustom.
Alternatif yang ditolak: id string bawaan Better Auth (harus mengubah semua
FK ke varchar); menyimpan hash sendiri di users (menduplikasi logika auth).

## 2026-09-25 — Aturan bentuk soal PGK & soal grup stimulus
Keputusan: (1) Penskoran semua bentuk *benar penuh atau 0* — PGK MCMA
benar bila himpunan pilihan persis sama dengan kunci; PGK Kategori benar
bila semua pernyataan sesuai kunci. (2) MCMA: 4–5 opsi, kunci 1 s.d.
(jumlah opsi − 1). (3) Kategori: 3–5 pernyataan, pasangan Benar/Salah
atau Sesuai/Tidak Sesuai. (4) Satu stimulus boleh dipakai soal lintas
subdomain; analisis tetap per subdomain soal. Jawaban disimpan sebagai
JSON `attempt_answers.response` (bukan `selected_option_id`). Enum
`single_choice` → `pg` lewat migrasi 3 langkah (0004 tambah, 0005 data,
0006 hapus nilai lama) supaya aman bila tabel sudah berisi.
Alasan: kerangka BSKAP menyerahkan penskoran PGK ke pengelola dan
menyarankan benar penuh; aturan biner paling mudah dijelaskan ke siswa
dan konsisten dengan skor 0–100 yang sudah ada. Batas jumlah kunci MCMA
mencegah soal yang bisa dijawab "pilih semua".
Alternatif yang ditolak: skor parsial proporsional (menambah kerumitan
pelaporan & bisa menguntungkan tebakan acak); kolom jawaban terpisah per
bentuk (skema lebih lebar, validasi tersebar).

## 2026-09-24 — Kerangka asesmen TKA jadi sumber hierarki konten
Keputusan: `asesmen/tka-{sd,smp,sma}.json` (transkripsi kerangka BSKAP)
menjadi sumber kebenaran. Loader `src/server/asesmen/` memvalidasi &
menormalkan (4 varian bentuk level kognitif, preset SMA). Skema DB jadi 4
tingkat: categories(jenjang) → subjects(mata uji, baru) → topics(=domain)
→ subtopics(=subdomain), semua dengan `code` unik; `questions` dapat
`cognitive_level`. Import Excel pakai `kode_subdomain` (bukan nama
topik/subtopik). Isi JSON tidak diubah — transkripsi regulasi.
Alasan: kode baku membuat import, analisis, dan prompt AI presisi tanpa
salah ketik nama; kerangka sendiri mewajibkan soal tertaut ke subdomain.
Nama tabel topics/subtopics dipertahankan + migrasi dua langkah (0002
tambah, 0003 hapus kolom lama) supaya drizzle-kit tidak meminta konfirmasi
rename interaktif dan migrasi lama yang mungkin sudah jalan tidak disentuh.
Alternatif yang ditolak: menyalin cakupan/batasan ke kolom DB (duplikasi
data, rawan tidak sinkron); rename tabel ke domains/subdomains (butuh
rename interaktif + ubah semua kode analitik tanpa manfaat fungsional).

## 2026-09-24 — UI mengikuti Stitch "Web Tes Premium", konten disesuaikan TKA
Keputusan: 10 layar proyek Stitch "Web Tes Premium Landing Page"
diimplementasikan ke kode (peta di `docs/UI_UX.md` §8). Token: Plus
Jakarta Sans, radius card 16px, warna tetap dari UI_UX §2 (amber di kode
bernama `cta`). Semua konten CPNS/SNBT/BKN, statistik pengguna, testimoni,
dan harga dari mockup Stitch dibuang; diganti copy TKA SD/SMP/SMA yang
faktual. Proyek Stitch lain (CMS sekolah, portfolio, dsb.) tidak dipakai.
Halaman tanpa DB memakai `src/lib/demo-data.ts` + banner "data contoh";
pengerjaan tes dipindah ke grup route `(exam)` tanpa navigasi situs.
Import Excel sudah berfungsi sampai tahap pratinjau (server action).
Alasan: mockup Stitch dibuat sebelum scope CPNS dihapus dan berisi angka
contoh yang akan jadi klaim palsu kalau tayang.
Alternatif yang ditolak: menyalin HTML Stitch apa adanya (Tailwind CDN,
Material Symbols, konten CPNS) — tidak konsisten dengan shadcn/lucide dan
scope proyek.

---

## 2026-09-24 — Rumus KaTeX dirender di server
Keputusan: Teks soal/opsi diubah jadi HTML di server (`renderMathToHtml`,
teks biasa di-escape) dan dikirim ke client sebagai `html`. Komponen
client `RichHtml` hanya menampilkan HTML + memuat CSS KaTeX.
Alasan: library KaTeX ±270 KB (chunk JS terbesar) tidak lagi dikirim ke
browser peserta; CSS KaTeX hanya dimuat di halaman yang memakainya.
Catatan: preview rumus live di form admin nanti boleh pakai KaTeX di
client — itu halaman admin, bukan halaman ujian.
Alternatif yang ditolak: render KaTeX di client (lebih lambat di HP
murah milik siswa).

## 2026-09-24 — Fokus TKA sekolah saja, CPNS dihapus
Keputusan: Scope produk hanya TKA siswa SD/SMP/SMA. Semua bagian CPNS
dihapus: mode skor `twk_tiu`/`tkp`, tipe soal `tkp_weighted`, kolom
`question_options.score_weight`, dan field `scoring_mode` di paket tes.
Skor tinggal satu aturan: benar +1 (atau `points_override`), salah/kosong
0. `is_correct` jadi NOT NULL default false. Hierarki konten dipakai
sebagai Jenjang → Mata pelajaran → Materi (tabel tetap `categories` →
`topics` → `subtopics`).
Alasan: permintaan pemilik produk — fokus ke satu pasar.
Catatan: menggantikan "Catatan skor" TKP/TWK di entri sebelumnya. Kolom
`questions.type` tetap ada supaya tipe soal TKA lain (mis. pilihan ganda
kompleks) bisa ditambah tanpa ubah struktur.

## 2026-09-24 — Fase 1 dikerjakan dari lapisan non-DB dulu
Keputusan: Logika skor/analitik dibuat sebagai fungsi murni yang menerima
data (bukan query DB), UI ujian menerima server action lewat props
(`saveAnswer`, `submitAttempt`). Tipe client (`src/lib/exam.ts`) sengaja
tanpa `isCorrect`/`scoreWeight`. Unit test pakai Vitest 4 (Vitest 5
bentrok peer `@types/node@20`).
Alasan: database belum tersambung; dengan pola ini, begitu tabel siap
tinggal tulis server action yang memanggil fungsi yang sudah teruji.
Catatan skor: mode TKP menganggap "benar" (`correct_count`) = memilih opsi
berbobot tertinggi; `points_override` hanya berlaku di mode `standard`
(TWK/TIU selalu +5 sesuai aturan resmi).
Alternatif yang ditolak: menunggu DB siap dulu — memblokir semua progres.

## 2026-09-21 — Scaffold pakai Next.js 16, bukan 15
Keputusan: Scaffold proyek dengan `create-next-app@latest` yang meng-install
Next.js 16.3.5 (React 19.2, Tailwind v4), bukan Next.js 15 seperti yang
tertulis di draft awal `docs/ARCHITECTURE.md`.
Alasan: Next 16 adalah rilis stabil terbaru saat scaffold dilakukan; tidak
ada kebutuhan fitur yang mengharuskan Next 15. `docs/ARCHITECTURE.md`
sudah diupdate mengikuti versi aktual.
Alternatif yang ditolak: downgrade manual ke Next 15 supaya persis sama
dengan draft dokumen awal — dilewati karena tidak ada manfaat konkret.

## 2026-09-21 — Stack awal & scope fase 1
Keputusan: Next.js + TypeScript + Tailwind/shadcn + MySQL/Drizzle,
deploy ke Hostinger Node.js hosting dari GitHub. Payment gateway di-skip
dulu, entitlement premium diisi manual oleh admin. Gemini API key
disimpan per-user (terenkripsi), tidak pakai key server global.
Alasan: sesuai paket hosting Hostinger yang dimiliki user, dan supaya
biaya AI ditanggung masing-masing user/admin, bukan menumpuk di satu
akun Gemini.
Alternatif yang ditolak: Nuxt/SvelteKit (fungsional serupa, dipilih
Next.js karena ekosistem & referensi lebih luas untuk kolaborasi ke
depan).

## 2026-11-26 — Kelas guru: kode kelas terpisah dari kode afiliasi
- Dua jenis guru: **guru mandiri** (tombol "Aktifkan akun guru" di `/guru`, `users.is_teacher`) dapat fitur
  kelas saja; **guru afiliasi** (ditambah admin) dapat kelas + Premium gratis + komisi. Admin melihat guru
  mandiri di `/admin/afiliasi` → hubungi via WA → "Jadikan afiliasi" (pakai `addAffiliate` biasa).
- Siswa terhubung ke guru **hanya** lewat kode/link kelas (`/gabung/KODE` atau menu Kelas). Kode afiliasi saat
  daftar tidak memasukkan siswa ke kelas. Gabung lewat tombol (persetujuan siswa), bukan otomatis saat link dibuka.
  Jenjang siswa harus sama dengan jenjang kelas. Siswa boleh ikut banyak kelas dan boleh keluar.
- Selama anggota, guru melihat **seluruh** hasil tes & latihan siswa (bukan hanya tugas). Nama siswa tampil
  jelas di halaman kelas (siswa yang memilih bergabung); di halaman afiliasi nama tetap disamarkan.
- Ringkasan per siswa (skor, jumlah tes/latihan, aktivitas) gratis untuk semua guru. Peta subdomain per siswa
  & "Kelemahan kelas" khusus guru Premium jenjang kelas (afiliasi otomatis Premium).
- Tugas = paket tes tayang jenjang kelas + waktu mulai (+ batas opsional). Akses tidak ditembus: paket Premium
  hanya siswa Premium, paket gratis tetap kena kuota 1 paket gratis per mapel → tugas tampil "terkunci".
  Attempt sebelum waktu mulai tidak dihitung; paketnya sendiri tetap bisa dibuka dari katalog seperti biasa.
- Alternatif ditolak: kode afiliasi = kode kelas (siswa yang hanya ingin diskon jadi terpantau tanpa persetujuan);
  role baru `teacher` di enum (guru juga perlu bisa mengerjakan soal sebagai user biasa).

## 2026-12-03 — Mayar ditolak, pembayaran kembali ke DOKU
- Pengajuan akun Mayar ditolak → DOKU Checkout (Production, aktif sejak 2026-10-19) jadi satu-satunya gateway.
- `activeProvider()` tanpa env: DOKU → Xendit → Midtrans → manual; Mayar hanya bila `PAYMENT_PROVIDER=mayar` eksplisit.
- Kode Mayar tidak dihapus: dipakai untuk sinkron order `PTY-` yang mungkin sudah dibuat saat uji.

## 2026-12-12 — Skor tryout SNBT: skala 200–1000, bobot soal 1 − p
- UTBK resmi memakai IRT dan tidak merilis skala/bobot (framework SNPMB 2026 tanpa aturan skor). Tryout kita
  hanya **estimasi**; wajib tampil "Skor estimasi, bukan skor resmi UTBK" di halaman hasil.
- Skor per subtes 200–1000; skor akhir = **rata-rata 7 subtes** (bukan jumlah), sesuai cara siswa membaca skor UTBK.
- Bobot soal = 1 − p (p = proporsi benar). Skor subtes = 200 + 800 × (Σ bobot soal benar ÷ Σ bobot semua soal).
  Soal kosong/salah = 0, tanpa nilai minus.
- Bobot awal dari label kesulitan admin (mudah/sedang/sulit) sampai soal dijawab ≥ 30 peserta; setelah itu bobot
  dikalibrasi ulang berkala dan skor tryout lama dihitung ulang (skor = turunan, bukan nilai beku).
- Struktur & durasi tryout mengikuti framework resmi (`src/lib/snbt.ts`: 160 soal, 195 menit, urutan TPS → Literasi).
- Alternatif ditolak: IRT penuh 2PL/3PL (butuh ratusan respons per soal, data belum ada); skor benar-salah polos
  (tidak mencerminkan UTBK, soal sulit dan mudah sama nilainya).

## 2026-12-13 — Login Kampus TKA memakai akun Pakar TKA (token sekali pakai, bukan cookie bersama)
- Kampus TKA (`kampus.pakartka.com`) = aplikasi terpisah (Express + SQLite, repo `kampus-tka`), publik tanpa login;
  login opsional "Masuk dengan akun Pakar TKA" hanya untuk menyimpan progres lintas perangkat.
- Alur: Kampus → `https://pakartka.com/ke-kampus?ke=/path` → (login bila perlu) → JWT HS256 berumur 120 detik
  (`src/lib/kampus-sso.ts`, klaim `iss=pakartka`, `aud=kampus-tka`, `sub`, `name`, `jenjang`, `jti`) →
  `<KAMPUS_URL>/auth/pakar?token=…&ke=…`. Kampus memverifikasi, menolak `jti` ganda, lalu membuat sesinya sendiri.
- Role tidak dikirim: admin Pakar bukan admin Kampus. `ke` selalu path relatif; host tujuan hanya dari env `KAMPUS_URL`.
- Alternatif ditolak: `crossSubDomainCookies` Better Auth (`.pakartka.com`) — semua siswa ter-logout sekali saat
  domain cookie berubah, dan cookie sesi Pakar terkirim ke setiap subdomain; menggabungkan Kampus ke repo ini
  (tulis ulang total, stack berbeda).
- Nonaktif (404) bila `KAMPUS_URL`/`KAMPUS_SSO_SECRET` kosong.
