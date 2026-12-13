# Alur Kerja — Git, VS Code, Deploy Hostinger

## 1. Setup awal (sekali saja)

1. Ekstrak folder proyek ini, buka dengan VS Code (`code .`).
2. Install ekstensi yang disarankan (VS Code akan menawarkan otomatis dari
   `.vscode/extensions.json`).
3. Buka terminal di VS Code, jalankan Claude Code (`claude`) di root
   folder ini — dia akan membaca `CLAUDE.md` otomatis.
4. Minta Claude Code melakukan scaffold Fase 0 di `docs/ROADMAP.md`.
5. Setelah proyek Next.js ter-scaffold, `git init`, buat repo baru di
   GitHub, lalu:
   ```bash
   git remote add origin <url-repo-github-anda>
   git add .
   git commit -m "chore: setup awal proyek"
   git branch -M main
   git push -u origin main
   ```

## 2. Branch

- `main` — selalu bisa di-deploy, ini yang tersambung ke Hostinger.
- `dev` — tempat kerja harian. Selesai satu fitur → merge/PR ke `main`.

Untuk solo development, boleh langsung commit ke `main` di tahap awal
supaya sederhana, lalu mulai pakai `dev` setelah web sudah live dan
dipakai user asli (supaya tidak ada bug yang langsung tayang).

## 3. Hubungkan ke Hostinger

1. Beli domain `.com` dan aktifkan hosting Node.js di panel Hostinger.
2. Di panel Hostinger, cari menu **Git** pada layanan hosting Anda →
   hubungkan ke repo GitHub ini, pilih branch `main` sebagai sumber
   deploy otomatis.
3. Set environment variables di panel Hostinger (jangan commit `.env`):
   - `DATABASE_URL`
   - `ENCRYPTION_SECRET` (untuk enkripsi Gemini API key milik user —
     **ini bukan API key Gemini**, ini kunci enkripsi buatan Anda sendiri,
     generate sekali dengan `openssl rand -hex 32`)
   - `AUTH_SECRET` (untuk Better Auth, generate serupa)
4. Set Node.js version di panel Hostinger sesuai `.nvmrc` (22.x).
5. Set build command `npm run build`, start command sesuai output adapter
   Next.js untuk Hostinger (cek dokumentasi Hostinger untuk Next.js —
   biasanya `npm start` setelah build).
6. Setiap `git push` ke `main` akan auto-deploy.

### 3a. Kunci server action tetap (WAJIB di Hostinger)
- Variabel environment `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` = string base64 32 byte
  (`openssl rand -base64 32`), **sama untuk selamanya**, tersedia saat build & runtime.
- Alasan: Next.js membuat ID server action dari kunci ini; tanpa env, kunci dibuat baru di setiap
  build bersih Hostinger → semua ID berubah tiap deploy → siswa yang sedang membuka halaman kena
  "Failed to find Server Action" / "This page couldn't load" (log 2026-10-26). Jangan diganti
  kecuali bocor (mengganti = semua tab terbuka error sekali lagi).
- Pengaman tambahan: `app/error.tsx` & `app/global-error.tsx` memuat ulang halaman otomatis sekali.

## 4. Development harian dengan Claude Code

- Mulai sesi: cukup ketik task-nya, Claude Code akan baca `CLAUDE.md` lalu
  membuka dokumen relevan sendiri (lihat peta dokumen di `CLAUDE.md`).
- Untuk task besar (fitur baru), minta Claude Code buat rencana dulu
  (`Plan` mode kalau tersedia) sebelum eksekusi, supaya scope jelas dan
  tidak boros token karena bolak-balik.
- Setelah fitur selesai: jalankan `npm run lint` dan `npm run build`
  secara lokal dulu sebelum commit, supaya deploy ke Hostinger tidak
  gagal di tengah jalan.
- Update centang di `docs/ROADMAP.md` setiap fitur selesai.

## 5. Testing manual sebelum "go live" ke publik

- Coba alur penuh: register → login → admin buat topik/subtopik/soal →
  admin susun paket tes → student kerjakan tes sampai submit → cek hasil
  & grafik subtopik akurat.
- Coba refresh browser di tengah pengerjaan tes → pastikan timer & jawaban
  tidak hilang.
- Coba 2 akun berbeda mengerjakan tes yang sama bersamaan.
- Cek bahwa kunci jawaban tidak muncul di Network tab browser selama tes
  berlangsung (buka DevTools → cek response API soal).

## 6. Database dev (lokal) vs produksi

Sejak 2026-10-07 dev server TIDAK lagi memakai database produksi.
- `.env` → `DATABASE_URL` ke MariaDB lokal `pakartka_dev` (127.0.0.1). Semua
  `npm run dev`, `db:migrate`, `db:seed:asesmen`, `user:*` mengenai database lokal.
- `.env.prod` → salinan env produksi (DATABASE_URL Hostinger, chmod 600, ikut
  `.gitignore`). Hanya dipakai skrip `prod:*` dan sebagai sumber `db:dev:sync`.
- Dev server menampilkan peringatan bila `DATABASE_URL` mengarah ke host non-lokal.

Setup sekali (macOS): `brew install mariadb && brew services start mariadb`, lalu
`mysql -e "CREATE DATABASE pakartka_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pakartka'@'localhost' IDENTIFIED BY '<acak>'; GRANT ALL ON pakartka_dev.* TO 'pakartka'@'localhost';"`
→ isi `.env` → `npm run db:migrate` → `npm run db:dev:sync`.

`npm run db:dev:sync` — salin KONTEN produksi ke lokal (baca saja di produksi;
data lokal dihapus dulu): kerangka asesmen, bacaan, soal, opsi, pembahasan, gambar,
paket, paket langganan, pengaturan. Tidak disalin: akun/sesi, percobaan & jawaban,
latihan, order/membership, API key Gemini, laporan soal, log AI. Pembuat konten
diganti akun anonim `admin<id>@dev.local`; akun `admin@dev.local` dibuat dengan kata
sandi acak yang tampil sekali di terminal (jalankan ulang sinkron untuk sandi baru).
API key Gemini produksi tidak bisa dipakai di lokal (terenkripsi dengan
`ENCRYPTION_SECRET` produksi) — simpan key sendiri di Profil akun dev bila perlu.

Perintah ke PRODUKSI (eksplisit, membaca `.env.prod`): `npm run prod:db:check`,
`npm run prod:migrate`, `npm run prod:seed:asesmen`,
`npm run prod:user:password -- <email> [--acak]`, `npm run prod:user:role -- ...`.

## 7. Menjalankan migrasi ke MySQL Hostinger

### Langkah cepat (database baru)
1. hPanel → **Databases → MySQL Databases** → buat database + user +
   password (catat nama lengkapnya, biasanya berawalan `u123456789_`).
   phpMyAdmin hanya untuk *melihat* data — jangan buat/ubah tabel di sana.
2. hPanel → **Databases → Remote MySQL** → tambahkan IP publik komputer
   Anda (atau `%` sementara saat development, hapus lagi setelahnya).
   Catat **hostname MySQL** yang ditampilkan (bukan domain website).
3. Isi `.env.prod` (bukan `.env` — itu database lokal, lihat §6):
   `DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/NAMA_DB"` —
   karakter khusus di password wajib di-encode (`@`→`%40`, `#`→`%23`,
   `/`→`%2F`, `:`→`%3A`).
4. `npm run prod:db:check` — tes koneksi (read-only), tampilkan versi server,
   tabel, dan jumlah migrasi yang sudah jalan. Error diberi petunjuk.
5. `npm run prod:migrate` — buat semua tabel (migrasi 0000–dst).
6. `npm run prod:seed:asesmen` — isi jenjang, mata uji, domain, subdomain
   dari `asesmen/*.json`.
7. `npm run prod:db:check` lagi — pastikan tabel & migrasi tercatat.
   **Jumlah migrasi harus = jumlah file `.sql`.** Kalau kurang padahal
   tabel baru sudah ada, migrasi gagal di tengah (DDL MariaDB tidak bisa
   di-rollback): cari statement yang belum jalan, jalankan manual, lalu
   catat `sha256(isi file)` + `when` dari `meta/_journal.json` ke
   `__drizzle_migrations` (contoh: migrasi 0012, DECISIONS 2026-09-30).
   Nama constraint/FK maks 64 karakter.

Saat aplikasi nanti jalan di Node.js hosting Hostinger, `DATABASE_URL`
di environment hosting memakai host yang ditunjukkan hPanel untuk
koneksi dari server yang sama (bukan host remote).

Ada dua cara, pilih salah satu dan **konsisten pakai itu terus**:

**A. `npm run prod:migrate` (disarankan, kalau bisa)**
- Aktifkan **Remote MySQL** di hPanel Hostinger (Databases → Remote MySQL),
  whitelist IP Anda, lalu jalankan `npm run prod:migrate` dari komputer Anda
  (memakai `DATABASE_URL` di `.env.prod`).
- Kelebihan: Drizzle otomatis mencatat migrasi mana yang sudah jalan di
  tabel `__drizzle_migrations`, jadi migrasi berikutnya tidak bentrok.

**B. Copy-paste manual ke phpMyAdmin (kalau Remote MySQL tidak tersedia)**
- File di `src/server/db/migrations/000x_*.sql` mengandung penanda
  `--> statement-breakpoint` di antara statement — ini bukan SQL valid,
  cuma dipakai oleh `drizzle-kit migrate` untuk memecah file jadi
  beberapa statement. Kalau dipaste apa adanya ke phpMyAdmin, akan error
  `#1064 ... near '--> statement-breakpoint'`.
- Hapus dulu semua baris `--> statement-breakpoint` sebelum paste ke tab
  SQL phpMyAdmin, misalnya:
  ```bash
  sed 's/-->[[:space:]]*statement-breakpoint//g' src/server/db/migrations/0000_xxx.sql
  ```
- **Penting**: karena dijalankan manual, tabel `__drizzle_migrations`
  tidak otomatis terisi. Kalau nanti `npm run prod:migrate` dijalankan ke
  database yang sama, dia akan mencoba `CREATE TABLE` yang sudah ada lagi
  dan gagal. Kalau sudah mulai pakai cara manual, tetap pakai cara manual
  untuk migrasi selanjutnya juga (generate SQL-nya, bersihkan penanda,
  paste ke phpMyAdmin).

## 8e. Pembayaran Mayar (Premium) — TIDAK DIPAKAI (pengajuan Mayar ditolak, 2026-12-03)

> Penyedia aktif kembali **DOKU** (lihat §8 DOKU). Langkah di bawah hanya arsip.

1. Sandbox dulu: daftar di https://web.mayar.io → Integration → API Keys → buat key **Read & Write**.
2. Env hPanel: `PAYMENT_PROVIDER=mayar`, `MAYAR_API_KEY=<key>`, `MAYAR_SANDBOX=true`,
   `MAYAR_WEBHOOK_TOKEN=<acak panjang, mis. hasil openssl rand -hex 24>`. Redeploy.
3. /admin/langganan → kartu Mayar → **Tes koneksi Mayar**; salin **URL Webhook** (sudah berisi
   `?token=`) ke dashboard Mayar → Integration → Webhook → Save → Test.
4. Uji beli Premium sebagai admin (mode sandbox hanya admin & `PAYMENT_TEST_EMAILS`), bayar di
   halaman Mayar sandbox → Premium aktif & order `PTY-…` lunas di /admin/transaksi. Cek juga tombol
   cek status di /langganan/selesai.
5. Produksi: buat key di https://web.mayar.id, ganti `MAYAR_API_KEY`, hapus `MAYAR_SANDBOX`, pasang
   ulang URL Webhook di dashboard produksi. Pastikan QRIS aktif di akun Mayar. Mengganti domain
   = buat API key baru (aturan Mayar).
6. CDN Hostinger: kalau diaktifkan lagi, kecualikan `/api/mayar/notification` (lihat DECISIONS 2026-10-25).

## 8d. Pembayaran QRIS manual + kode unik (Premium) — dipakai sejak 2026-10-16

Sementara QRIS payment gateway (DOKU/Xendit) belum aktif. Tidak butuh migrasi.

- hPanel → env `PAYMENT_PROVIDER=manual` → redeploy. (Opsional `NEXT_PUBLIC_ADMIN_WA`,
  default `6285191537712`; karena `NEXT_PUBLIC_`, perubahan butuh build ulang.)
- Siswa: `/langganan` → Bayar → `/langganan/bayar/[order]` (QRIS statis
  `public/pembayaran/qris-pakar-tka.jpg`, nominal = harga + kode unik 1–999) →
  "Saya sudah transfer" → WhatsApp admin dengan pesan formal (nama, provinsi, sekolah,
  akun, kode order, nominal) + lampiran bukti.
- Admin: cocokkan nominal persis di mutasi GoPay Merchant → `/admin/langganan` →
  Transaksi terbaru → **Konfirmasi lunas** (Premium langsung aktif) / **Batalkan**.
- Kembali ke gateway: ubah `PAYMENT_PROVIDER` (order manual lama tetap bisa dikonfirmasi).

## 8c. Pembayaran Xendit Invoice (Premium) — penyedia utama sejak 2026-10-16

Env `PAYMENT_PROVIDER` kosong → Xendit dipakai begitu `XENDIT_SECRET_KEY`
terisi (Midtrans §8a & DOKU §8 tetap ada; order lama tetap dicek ke penyedia
pembuatnya lewat prefix kode: `PTX-` Xendit, `PTM-` Midtrans, `WTP-` DOKU).

1. Dashboard Xendit (mode **Test**) → Settings → **API Keys** → Generate secret
   key, izin **Write** untuk Money-in/Invoices → salin (`xnd_development_…`).
   Jangan kirim ke chat.
2. Settings → **Webhooks** → salin **Verification Token**; di bagian
   **Invoices** ("Invoices paid") isi `https://pakartka.com/api/xendit/notification`
   → Test and save.
3. hPanel → env: `XENDIT_SECRET_KEY=<key>`, `XENDIT_CALLBACK_TOKEN=<token>`,
   `PAYMENT_TEST_EMAILS=<email akun siswa uji>` (opsional; admin selalu boleh),
   opsional `PAYMENT_PROVIDER=xendit`. Redeploy.
4. Admin → Langganan → **Tes koneksi Xendit** → harus "Terhubung … Key bisa
   membaca invoice".
5. Uji: admin/akun penguji → Premium → Bayar sekarang → halaman invoice Xendit
   (mode Test: tombol simulasi bayar) → kembali ke `/langganan/selesai` →
   Premium aktif. Selama key Test, siswa lain melihat "Pembayaran … segera dibuka".
6. Akun disetujui (aktivasi Live) → ulangi langkah 1–2 di mode **Live**
   (key `xnd_production_…` & token Live berbeda) → ganti kedua env → redeploy →
   tes koneksi lagi. Mode Test/Live ditentukan oleh key, tidak ada env terpisah.
7. Opsional `XENDIT_PAYMENT_METHODS=QRIS,BCA,BNI,BRI,MANDIRI,OVO,DANA,SHOPEEPAY`
   untuk membatasi metode (kosong = semua yang aktif di akun).

## 8a. Pembayaran Midtrans Snap (Premium) — alternatif (penyedia utama 2026-10-13 s.d. 2026-10-16)

Penyedia dipilih env `PAYMENT_PROVIDER` (`midtrans` / `doku`; kosong → Midtrans
bila `MIDTRANS_SERVER_KEY` terisi). DOKU (§8) tetap ada sebagai alternatif.

1. Dashboard Midtrans → Environment **Sandbox** → Pengaturan → **Akses Key** →
   salin **Server Key** (`SB-Mid-server-…`). Jangan kirim ke chat.
2. hPanel → env: `MIDTRANS_SERVER_KEY=<server key>`, `MIDTRANS_IS_PRODUCTION=false`,
   `PAYMENT_TEST_EMAILS=<email akun siswa uji>` (opsional; admin selalu boleh).
   Redeploy.
3. Pengaturan → Pembayaran → **URL notifikasi pembayaran** (kotak pertama saja):
   `https://pakartka.com/api/midtrans/notification` — isi di Sandbox **dan** Production.
4. Admin → Langganan → **Tes koneksi Midtrans** → harus "Server Key valid ✓".
5. Uji: masuk sebagai admin/akun penguji → Premium → Bayar sekarang → halaman
   Snap Sandbox → bayar lewat simulator (https://simulator.sandbox.midtrans.com)
   → kembali ke `/langganan/selesai` → Premium aktif.
   Selama Sandbox, siswa lain melihat "Pembayaran … segera dibuka" (tidak bisa
   mendapat Premium dari simulator).
6. Review bisnis disetujui → Environment **Production** → Akses Key → ganti
   `MIDTRANS_SERVER_KEY` (`Mid-server-…`) + `MIDTRANS_IS_PRODUCTION=true` → redeploy
   → tes koneksi lagi. Semua siswa bisa membayar.
7. Opsional `MIDTRANS_ENABLED_PAYMENTS=other_qris,gopay,bca_va,…` untuk membatasi metode.

## 8. Pembayaran DOKU Checkout — QRIS (Premium)

1. Daftar/masuk DOKU Back Office **Sandbox** (https://sandbox.doku.com/bo) →
   Integration → API Keys → salin **Client ID** dan **Secret Key**.
   Jangan kirim keduanya lewat chat/email — langsung isi ke env.
2. hPanel → env: `DOKU_CLIENT_ID=<client id>`, `DOKU_SECRET_KEY=<secret key>`,
   `DOKU_IS_PRODUCTION=false`, pastikan `SITE_URL=https://<domain>`.
   Hapus env lama `MIDTRANS_*` bila ada. Redeploy, lalu `npm run prod:migrate`
   (migrasi 0017 menghapus kolom `orders.snap_token`) — jalankan SETELAH kode
   baru ter-deploy.
3. Back Office → Settings → Notifications → **HTTP Notifications** (dulu: Payment Settings → Notification URL):
   `https://<domain>/api/doku/notification` (halaman kembali dikirim otomatis
   per transaksi lewat `callback_url`). Pastikan metode **QRIS** aktif di akun.
   Kolom **URL Halaman Sukses** (bila diminta): `https://<domain>/langganan/selesai`
   — tanpa nomor invoice halaman itu menampilkan transaksi terbaru siswa.
   Error **"PAYMENT CHANNEL IS INACTIVE"** = QRIS belum aktif di akun DOKU itu
   (Production butuh aktivasi/persetujuan DOKU). Sementara bisa uji dengan
   channel lain yang aktif: env `DOKU_PAYMENT_METHODS=ALL` (atau daftar kode
   dipisah koma), restart; kembalikan ke `QRIS` setelah QRIS aktif.
4. Admin → `/admin/langganan` → buat paket langganan (harga, durasi,
   jenjang). Tandai paket tes gratis (`is_premium = false`) di Paket Tes.
5. Uji: akun siswa → Premium → Bayar → halaman DOKU menampilkan QRIS →
   bayar dengan simulator Sandbox DOKU → kembali ke `/langganan/selesai` →
   Premium aktif (halaman ini juga mengecek status ke DOKU bila notifikasi telat).
6. Go-live: ganti ke Client ID & Secret Key **Production**,
   `DOKU_IS_PRODUCTION=true`, ulangi langkah 3 di Back Office Production.

### 8.1 Go-live DOKU Production — QRIS utama + metode lain (2026-10-19)

Siswa menekan "Bayar sekarang" → dialog **Pilih cara pembayaran**: QRIS (utama,
disarankan) + metode lain → diarahkan ke halaman DOKU Checkout → Premium aktif
otomatis lewat webhook. Tidak perlu migrasi.

1. **Kunci Production.** DOKU Back Office **Production** (https://dashboard.doku.com)
   → Integration → API Keys → salin Client ID (`BRN-…`) & Secret Key. Isi langsung di
   hPanel (jangan lewat chat/email/screenshot): `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`,
   `DOKU_IS_PRODUCTION=true`. Kunci Sandbox tidak berlaku di Production (dan sebaliknya).
2. **Penyedia aktif.** `PAYMENT_PROVIDER=doku` (atau hapus env itu; DOKU terpilih otomatis
   bila Live). Pastikan `PAYMENT_PROVIDER` **bukan** `manual`. `SITE_URL=https://pakartka.com`.
3. **Metode bayar.** `DOKU_PAYMENT_METHODS` kosong = QRIS + "Metode lain" (semua channel
   yang aktif di akun DOKU). Untuk daftar terpisah per jenis, isi kode channel yang
   **sudah aktif** di Back Office, mis. `QRIS,VIRTUAL_ACCOUNT_BCA,VIRTUAL_ACCOUNT_BRI,VIRTUAL_ACCOUNT_BNI,VIRTUAL_ACCOUNT_BANK_MANDIRI`
   (channel nonaktif → DOKU menolak transaksi). Cadangan QRIS manual:
   `PAYMENT_MANUAL_FALLBACK=true` (opsional). Redeploy setelah mengubah env.
4. **Notification URL (WAJIB di dashboard).** dashboard.doku.com → Settings → Payment
   Settings → **QR Payment** (dan setiap metode lain yang aktif: Virtual Account, e-Wallet,
   Cards → Payment Configuration, dst.) → tombol **CONFIGURE** → Notification URL =
   `https://pakartka.com/api/doku/notification`. Kode juga mengirim
   `additional_info.override_notification_url` di setiap transaksi, tetapi menurut DOKU
   override hanya berlaku bila Notification URL dengan path yang sama sudah terpasang di
   Back Office. Settings → Notifications → HTTP Notifications hanya log pengiriman.
5. **Cek dari admin.** Admin → Langganan & Pembayaran → kartu DOKU harus
   "terhubung — mode PRODUKSI" + "Dipakai", lalu **Tes koneksi** → "Kredensial valid ✓".
   Baris "Pilihan cara bayar untuk siswa" menampilkan QRIS (utama) + metode lain.
6. **Transaksi uji nyata** (paket termurah, akun siswa uji): bayar QRIS → kembali ke
   `/langganan/selesai` → "Pembayaran berhasil — Premium aktif" → Admin → **Transaksi**
   menampilkan order `WTP-…` **Lunas**. Cocokkan dengan Back Office DOKU → Transactions
   (invoice & nominal sama). Ulangi sekali dengan Virtual Account bila diaktifkan.
7. **Pengamanan yang sudah ada di kode** (jangan dilonggarkan): Secret Key hanya di
   server (env, tidak pernah ke browser); setiap request ke DOKU ditandatangani HMAC;
   webhook ditolak bila signature salah (401); status selalu dicek ulang ke Check Status
   API DOKU (notifikasi palsu tidak bisa mengaktifkan Premium); nominal harus sama dengan
   order; satu order hanya mengaktifkan satu membership (idempoten).
8. **Rutin:** rekonsiliasi mingguan Admin → Transaksi (Lunas) vs laporan settlement DOKU;
   ganti Secret Key di Back Office bila pernah terlihat orang lain, lalu perbarui env.

## 8b. Halaman legal (/privasi, /syarat)

Kebijakan Privasi & Syarat & Ketentuan sudah tersedia (tautan di footer & form
daftar). Isi env `CONTACT_EMAIL=<email kontak resmi>` di hPanel agar email itu
tampil sebagai kanal permintaan data/kendala pembayaran; tanpa env, halaman
menulis "kanal kontak resmi yang tercantum di situs ini". Pakai URL
`https://<domain>/privasi` & `/syarat` di Google OAuth consent screen (Branding)
dan formulir merchant DOKU. Perbarui tanggal "Berlaku sejak" bila isinya diubah.

## 9. Login & daftar dengan Google

1. https://console.cloud.google.com → buat/pilih project.
2. **APIs & Services → OAuth consent screen**: User type *External*, isi nama
   aplikasi, email dukungan, logo (opsional), domain; scope cukup default
   (email, profile, openid). Setelah siap, klik **Publish app** (mode
   *Testing* hanya bisa dipakai akun yang didaftarkan sebagai test user).
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   → *Web application*:
   - Authorized JavaScript origins: `https://<domain>`
   - Authorized redirect URIs: `https://<domain>/api/auth/callback/google`
     (harus sama persis dengan `BETTER_AUTH_URL` + path itu).
4. hPanel → env: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` → redeploy.
   Tombol "Masuk/Daftar dengan Google" muncul otomatis.
5. Perilaku: akun baru dari Google diminta memilih jenjang
   (`/pilih-jenjang`); bila konfirmasi pendaftar aktif, statusnya Menunggu.
   Email yang sudah terdaftar dengan kata sandi otomatis tersambung ke Google.

## 10. Lupa kata sandi lewat email (SMTP Hostinger)

Sudah ada di kode (2026-10-07): tautan "Lupa kata sandi?" di /masuk →
`/lupa-kata-sandi` (isi email) → email berisi tautan (berlaku 1 jam, sekali
pakai) → `/atur-ulang-kata-sandi` (kata sandi baru) → semua sesi lama dikeluarkan →
masuk lagi. Aktif otomatis begitu `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` terisi;
kalau kosong, halaman itu menyuruh menghubungi admin. Respons sama untuk email
terdaftar/tidak (tidak membocorkan siapa yang punya akun); dibatasi 3 permintaan /
15 menit per IP. Kode: `services/mailer.ts`, `sendResetPassword` di `server/auth`.

1. **Buat akun email** — hPanel → **Emails** → domain → **Email Accounts →
   Create email account**, mis. `noreply@<domain>` + kata sandi kuat. (Paket web
   Hostinger biasanya termasuk email gratis; kalau menu kosong, aktifkan dulu.)
2. **DNS anti-spam** — Emails → domain → **DNS / Connect domain**: MX, SPF
   (`v=spf1 include:_spf.mail.hostinger.com ~all`), DKIM, DMARC harus hijau.
   Nameserver Hostinger → klik **Auto-configure**; DNS di luar (Cloudflare) →
   salin record yang ditampilkan. Tunggu propagasi (bisa beberapa jam).
3. **Data SMTP** (Emails → **Connect apps & devices**): host `smtp.hostinger.com`,
   port `465` (SSL; alternatif `587`), username = alamat email lengkap, password
   = kata sandi akun email (BUKAN kata sandi hPanel).
4. **Isi env produksi** — hPanel → Websites → Node.js app → **Environment
   variables** (jangan kirim kata sandinya lewat chat):
   ```
   SMTP_HOST=smtp.hostinger.com
   SMTP_PORT=465
   SMTP_USER=noreply@<domain>
   SMTP_PASS=<kata sandi email>
   EMAIL_FROM=Pakar TKA <noreply@<domain>>
   ```
   Pastikan `BETTER_AUTH_URL=https://<domain>` (tautan di email memakai alamat
   ini — kalau masih `localhost`, tautan tidak bisa dibuka siswa). Simpan →
   **Redeploy/Restart** aplikasi (env baru dibaca saat start).
5. **Tes SMTP dari laptop (opsional)** — tambahkan 5 baris yang sama ke `.env.prod`,
   lalu `npm run prod:mail:test -- <gmail-anda>` → harus tampil "Login SMTP berhasil"
   dan email uji sampai di Gmail (cek Spam). Error 535/Invalid login → cek
   SMTP_USER (email lengkap) & SMTP_PASS. Timeout → coba `SMTP_PORT=587`.
6. **Tes di produksi** — buka `https://<domain>/masuk` → **Lupa kata sandi?** →
   isi email akun uji → buka email → klik **Atur ulang kata sandi** → isi sandi
   baru → masuk dengan sandi baru. Klik tautan yang sama lagi → harus "Tautan
   tidak berlaku".
7. **Kalau email tidak datang**: cek folder Spam; hPanel → Node.js app → log
   (`[mail] gagal kirim email reset kata sandi: …`); kuota kirim harian email
   hosting (cukup untuk reset; email massal pakai Resend/Brevo).

Lokal: tanpa SMTP di `.env` fitur ini nonaktif (normal). Akun Google-only juga bisa
memakai reset ini untuk membuat kata sandi.

## 11. Load test pengerjaan tes

`npm run loadtest -- --students=150 --package=<id paket tayang>` — simulasi N
siswa mengerjakan satu paket bersamaan dengan urutan query yang sama dengan
aplikasi (buka ujian → autosave tiap jawaban → submit + `finalizeAttempt`
asli), satu pool `db` (10 koneksi) = satu instance app. Akun uji
`loadtest+…@example.invalid` dibuat sementara dan selalu dihapus (Ctrl+C juga
membersihkan; sisa run terputus: `npm run loadtest -- --cleanup`).

- Opsi: `--answers` (default semua soal), `--think` jeda antar-jawaban ms
  (default 1500 ±50% = skenario stres ±50× siswa nyata), `--ramp` jeda mulai
  antar-siswa (default 50 ms).
- Membaca hasil: dari laptop setiap query ±40 ms (jaringan ke DB Hostinger);
  di produksi app & DB berdekatan, jadi angka absolut jauh lebih kecil. Yang
  dicari: **error** (mis. `ER_TOO_MANY_USER_CONNECTIONS`, batas
  `max_user_connections` = 75) dan **antrean pool** yang terus naik.
- Hasil 2026-10-03 (paket #13, 30 soal, setelah optimasi):

  | Siswa | Autosave/dtk | Antrean pool | Buka ujian p95 | Autosave p95 | Submit p95 | Error |
  |---|---|---|---|---|---|---|
  | 50 | 25 | 8 | 1,0 dtk | 0,3 dtk | 0,6 dtk | 0 |
  | 150 | 55 | 86 | 1,2 dtk | 1,4 dtk | 2,3 dtk | 0 |

- Perkiraan kapasitas: siswa nyata ±1 autosave / 1–2,5 menit, jadi 55/dtk
  (bahkan dengan latensi laptop) ≈ ribuan siswa bersamaan per instance. Yang
  belum diukur: CPU/memori Node di Hostinger saat render halaman — uji HTTP
  ke domain produksi (k6/autocannon) di jam sepi bila perlu.

### 11b. Load test HTTP (server sungguhan)

`scripts/load-test-http.ts` — request HTTP asli ke Next.js (render halaman,
server action autosave & submit), bukan langsung ke DB.

- Publik: `npm run prod:loadtest:http -- --base=https://pakartka.com --mode=public --concurrency=20 --duration=30`
- Ujian (akun uji `loadtest-http+…@example.invalid` dibuat di DB + cookie sesi
  ditandatangani BETTER_AUTH_SECRET, selalu dihapus):
  `npm run prod:loadtest:http -- --base=https://pakartka.com --mode=exam --students=10 --package=13 --think=3000`
  Naikkan bertahap (10 → 30 → 75). `--reopen=0` bila kode di server belum memuat
  fix 2026-10-14. Sisa run terputus: `… --cleanup`. Selalu pakai `--base`
  (BETTER_AUTH_URL di .env.prod = localhost).
- **Batas CDN Hostinger (hcdn):** lalu lintas tinggi dari **satu IP** → HTTP 403
  untuk IP itu ±20 menit. Jangan melebihi ±20 pengunjung bersamaan / ±130 req/dtk
  dari satu komputer.
- Hasil 2026-10-14 (halaman publik, satu IP):

  | Bersamaan | req/dtk | Landing p95 | /tka/* p95 | /masuk p95 | Error |
  |---|---|---|---|---|---|
  | 5 | 48 | 0,33 dtk | 0,15 dtk | 0,29 dtk | 0 |
  | 20 | 137 | 0,63 dtk | 0,14 dtk | 0,50 dtk | 0 |
  | 50 | — | — | — | — | 403 dari CDN (blokir IP ±20 mnt) |

- Uji lokal (`next start`) menemukan bug: submit tes memanggil `revalidatePath`
  → Next me-render ulang /tes/[id] → attempt kosong baru (terlihat juga di
  produksi: #378, #383, #387). Sudah diperbaiki (DECISIONS 2026-10-14).
- **Tryout massal satu sekolah (satu IP publik):** minta support Hostinger
  me-whitelist IP sekolah / longgarkan rate limit, atau mulai per kelas bergiliran.

## 12. Lupa kata sandi admin

`npm run prod:user:password -- <email>` (produksi; `user:password` = database
lokal) — mengatur kata sandi baru dari terminal
(diketik tersembunyi, minimal 8 karakter, diketik dua kali). Kata sandi di-hash
seperti daftar biasa; semua sesi lama user itu dihapus. Kata sandi lama tidak bisa
dilihat oleh siapa pun (hanya hash yang tersimpan).

Paling aman bila kata sandi ketikan tetap ditolak saat login:
`npm run prod:user:password -- <email> --acak` — sistem membuat kata sandi sementara
(mis. `KTRmnpa-4827`) dan menampilkannya SEKALI di terminal; masuk dengan itu,
lalu ganti di Profil → Ganti kata sandi.

## 13. SEO & Google Search Console

1. hPanel → env `SITE_URL=https://pakartka.com` (tanpa garis miring akhir).
2. https://search.google.com/search-console → Tambah properti **Awalan URL**
   `https://pakartka.com` → metode **Tag HTML** → salin isi `content="…"` saja →
   env `GOOGLE_SITE_VERIFICATION=<kode>` → redeploy → klik **Verifikasi**.
   (Alternatif: properti **Domain** via record TXT di DNS Hostinger.)
3. Search Console → **Sitemap** → kirim `sitemap.xml`.
4. **Inspeksi URL** → minta pengindeksan untuk `/`, `/tka/sd`, `/tka/smp`, `/tka/sma`.
5. Uji data terstruktur: https://search.google.com/test/rich-results (FAQ, breadcrumb).
6. Halaman materi otomatis ikut berubah bila `asesmen/*.json` diperbarui; angka
   paket/soal diperbarui tiap jam.

## 14. Backup database otomatis

Isi: dump SQL lengkap (struktur + data, termasuk gambar soal) → `.sql.gz`.
Tabel `sessions` & `verifications` hanya strukturnya. Admin → **Backup Database**
menampilkan status, tombol "Buat backup sekarang", dan unduhan.

**Pasang (sekali):**
1. Di Mac: `openssl rand -hex 32` → salin hasilnya.
2. hPanel → env: `CRON_SECRET=<hasil tadi>`; opsional `BACKUP_EMAIL_TO=<email>`
   (butuh SMTP §10), `BACKUP_KEEP=14`, `BACKUP_DIR` (default `~/backups/pakartka`,
   di luar folder web). Redeploy.
3. hPanel → **Lanjutan → Cron Jobs** → tipe *Custom* →
   - Harian 02:00: `curl -fsS -H "Authorization: Bearer <CRON_SECRET>" https://pakartka.com/api/cron/backup`
   - Mingguan (Minggu 03:00) + salinan email: `… /api/cron/backup?email=1`
   Bila Cron Jobs tidak tersedia di paket: pakai cron-job.org (gratis) dengan
   header `Authorization: Bearer <CRON_SECRET>`.
4. Besoknya cek Admin → Backup Database: "Backup terakhir …" berwarna hijau.

**Salinan di luar server (disarankan, berkala):** `npm run prod:db:backup` di Mac
→ file ke `~/backups/pakartka` (hanya membaca DB produksi). Atau unduh dari admin.

**Memulihkan:**
- Produksi: hPanel → Databases → phpMyAdmin → pilih DB → **Import** file `.sql.gz`
  (menimpa semua tabel; lakukan saat sepi, sebaiknya backup dulu kondisi sekarang).
- Lokal/uji: `npm run db:restore -- <file.sql.gz> [--db=<nama_db_baru>]`
  (hanya host lokal). Uji pulih 2026-10-14: checksum 28 tabel identik.


## 15. Atribusi UTM, materi (lead magnet) & API agen — deploy (2026-11-03)

Branch `feat/utm-attribution`. Migrasi 0024 (`user_attribution`) & 0025 (`lead_magnets`,
`lead_magnet_downloads`) hanya MENAMBAH tabel → aman dijalankan sebelum kode baru tayang
(kode lama tidak memakainya). Urutan:

1. Backup: `npm run prod:db:backup`.
2. Cek server DB (phpMyAdmin → SQL): `SELECT @@explicit_defaults_for_timestamp, @@max_allowed_packet;`
   - `explicit_defaults_for_timestamp` harus 1 (kolom `*_seen_at` nullable). Bila 0 → jangan
     migrasi dulu; ubah kolom jadi `timestamp NULL` di 0024.
   - `max_allowed_packet` ≥ 16777216 (file materi sampai 10 MB).
3. `npm run prod:migrate` → cek `npm run prod:db:check`.
4. hPanel → env: `AGENT_API_TOKEN=<openssl rand -hex 32>` (opsional; kosong = API mati 503).
5. Merge `feat/utm-attribution` → `main`, push (auto-deploy). Tunggu build selesai.
6. Uji: Admin → **Materi (Lead Magnet)** → buat `tips-gelombang-2` → buka
   `https://pakartka.com/materi/tips-gelombang-2?utm_source=instagram&utm_medium=dm&utm_campaign=gel2&utm_content=file`
   di jendela samaran → daftar akun uji → kembali ke materi & unduh → Admin → **Atribusi Kampanye**:
   akun muncul di `gel2`. Hapus akun uji sesudahnya.
7. API agen: `curl -H "Authorization: Bearer <AGENT_API_TOKEN>" "https://pakartka.com/api/agent/attribution?from=2026-11-01&to=2026-11-30"`.
   Batas 30 permintaan/menit per IP; token salah 10×/15 menit per IP → 429.

Link kampanye: `https://pakartka.com/materi/<slug>?utm_source=instagram&utm_medium=dm&utm_campaign=<kata-kunci>&utm_content=file`
(nilai huruf kecil, angka, `-`, `_`, maks 64 karakter; selain itu diabaikan).

## 16. Kampus TKA — login dengan akun Pakar (2026-12-13)
1. Buat rahasia bersama: `openssl rand -hex 32`.
2. hPanel → Pakar TKA → env `KAMPUS_URL=https://kampus.pakartka.com`, `KAMPUS_SSO_SECRET=<rahasia>` → redeploy.
3. Isi rahasia yang **sama persis** di env aplikasi Kampus TKA (`PAKAR_SSO_SECRET`).
4. Cek: buka `https://pakartka.com/ke-kampus` saat login → harus sampai di Kampus dalam keadaan masuk.
   404 = env belum terisi. Detail: DECISIONS 2026-12-13.
