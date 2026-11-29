# 🛡️ MASTER SOP FUNDAMENTAL NEXT.JS — PRANAJAYATECH (v1.0)

Dokumen ini adalah **Standar Operasional Prosedur (SOP) Resmi v1.0** untuk seluruh proyek web fullstack berbasis **Next.js App Router + Prisma + PostgreSQL (Neon) + Mayar.id + Object Storage (Cloudinary/R2)**.

> **Catatan Repo:**
> - **Master SOP Utama:** `D:\Coding\nextjs-fundamental-sop` (rujukan standar arsitektur, keamanan, payment gateway, operasional lanjutan, dan deploy).
> - **Workspace Latihan:** `D:\Coding\latihan-fundamental-prana` (tempat praktik modul `01`–`14`).
> - **Template Referensi Siap Pakai:** Lihat folder [`templates/`](./templates/) dan [`lib/rate-limit.ts`](./lib/rate-limit.ts).

---

## BAB A — Pre-Flight Checklist & Keamanan Dasar

1. **Proteksi `.env*` & Larangan Paparan Secret Key:**
   - Wajib mendaftarkan `.env*` di `.gitignore` dan memastikan tidak ada file `.env` / `.env.local` yang ter-track di Git (`git ls-files ".env*"` harus kosong).
   - **Dilarang keras** memakai prefix `NEXT_PUBLIC_` untuk *secret key*, *API key*, *database URL*, atau *webhook secret*. Prefix `NEXT_PUBLIC_` hanya untuk konfigurasi publik non-sensitif.
2. **Penguncian Versi Runtime Node.js:**
   - Wajib mengunci versi runtime Node.js di `package.json` melalui field:
     ```json
     "engines": {
       "node": ">=20.0.0"
     }
     ```
3. **Kebersihan Dependensi Legacy:**
   - Wajib membersihkan seluruh dependensi/paket *legacy* yang tidak dipakai (misalnya sisa SDK auth lama, package eksperimental usang, atau `transpilePackages` yang tidak relevan) agar *bundling* ringan, cepat, dan bebas konflik.
4. **Penyimpanan Media di Object Storage (Bukan Database):**
   - Media (foto profil, bukti bayar, *live selfie* absensi staf) **dilarang** disimpan dalam bentuk binary/base64 di dalam database.
   - Wajib diunggah ke **Object Storage** (Cloudinary / Cloudflare R2) dan hanya menyimpan **string URL**-nya di database.

---

## BAB B — Proteksi Route, Middleware & API

1. **Validasi Sesi & Role di Baris Awal API Sensitif:**
   - Setiap *endpoint* API sensitif — terutama `/api/export`, `/api/admin/*`, serta seluruh endpoint mutasi data — **wajib** memvalidasi `getSession()` + pengecekan *role* di **baris paling awal** sebelum menjalankan query database apa pun:
     ```ts
     const session = await getSession();
     if (!session || !['SUPER_ADMIN', 'ADMIN', 'OWNER'].includes(session.role)) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
     }
     ```
2. **Validasi Integritas Sesi & Hak Akses Role di Middleware:**
   - Middleware (`middleware.ts` / `proxy.ts`) wajib memvalidasi integritas sesi/token dan hak akses *role* per rute, **bukan** sekadar mengecek keberadaan cookie secara mentah.

---

## BAB C — SOP Integrasi Payment Gateway (Next.js + Mayar.id + Neon)

1. **Kalkulasi Harga 100% di Backend (Anti-Manipulasi):**
   - Frontend hanya mengirim `package_id` / `product_id` dan `user_id` (atau diambil dari sesi); **nominal wajib diambil server langsung dari database Neon** sebelum membuat invoice ke Mayar.id.
2. **Reuse Pending Invoice:**
   - Kembalikan `paymentUrl` yang masih aktif jika user mengulang checkout saat transaksi untuk item yang sama masih berstatus `PENDING` (anti-invoice ganda).
3. **Keamanan Credentials:**
   - `MAYAR_API_KEY` dan `MAYAR_WEBHOOK_SECRET` khusus berada di server environment variables (tanpa `NEXT_PUBLIC_`), divalidasi terpusat di `lib/config/env.ts` (lihat [`templates/env.ts`](./templates/env.ts)).
4. **Validasi Lunas Wajib via Webhook:**
   - Status `PAID` hanya boleh diubah dari endpoint backend `/api/webhooks/mayar` setelah verifikasi signature / `x-callback-token` resmi dari Mayar.id — **jangan pernah** mengubah status menjadi `PAID` dari halaman *redirect* frontend.
   - Tangani juga status `EXPIRED` dan `FAILED` secara eksplisit.
5. **Idempotency & Atomic Transaction:**
   - Cek status transaksi terlebih dahulu; jika sudah `PAID`, segera kembalikan HTTP `200 OK` tanpa memotong kuota/stok dan tanpa mengirim ulang notifikasi.
   - Gunakan `prisma.$transaction` dengan kondisi atomik (`where: { id, status: { not: 'PAID' } }`) agar kuota/stok tidak terpotong dua kali dan notifikasi tidak terkirim berulang (lihat [`templates/webhook-mayar-route.ts`](./templates/webhook-mayar-route.ts)).
6. **Manual Override & Fallback Bukti Bayar:**
   - Sediakan upload bukti bayar (`PENDING_VERIFICATION`) ke *object storage* + tombol **`MARK_AS_PAID (Manual Override)`** khusus **Super Admin** yang wajib mencatat **ID Admin** dan ***timestamp*** verifikasi.

---

## BAB D — Standar Operasional Lanjutan (Auth, Timezone & Database)

1. **Rate Limiting & Hashing:**
   - Wajib memasang *rate limiter* pada endpoint login (maksimal **5 percobaan gagal per 5 menit** per IP/identitas) menggunakan [`lib/rate-limit.ts`](./lib/rate-limit.ts) (atau Upstash Redis di skala besar).
   - Wajib menyimpan PIN/password dalam bentuk *hash* (`bcrypt` / `argon2`), **bukan** *plain text*.
2. **Standar Zona Waktu WIB (`Asia/Jakarta`):**
   - Seluruh kalkulasi jadwal kelas, *timestamp* absensi staf/member, laporan harian/bulanan, dan eksekusi *cron job* otomatis wajib dikonversi secara eksplisit ke **`Asia/Jakarta` (WIB)** karena server Vercel dan database Neon berjalan di UTC.
3. **Proteksi Endpoint Cron:**
   - Semua endpoint `/api/cron/*` wajib memvalidasi header otorisasi di baris awal:
     ```ts
     const authHeader = req.headers.get('authorization');
     if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
     }
     ```
4. **Prisma Singleton & Migrasi Aman:**
   - Wajib memakai pola global singleton di `lib/prisma.ts` (lihat [`templates/prisma.ts`](./templates/prisma.ts)) untuk mencegah *connection pool exhausted* di Neon PostgreSQL saat hot-reload maupun serverless invocation.
   - Wajib memakai migrasi terstruktur (`prisma migrate`) saat database sudah berisi data produksi (dilarang `--force-reset` di produksi).

---

## BAB E — Gerbang Wajib Sebelum Deploy Production

1. **Verifikasi Lokal Wajib Lulus (`Exit Code 0`):**
   - Wajib lulus `npx tsc --noEmit` (**0 error TypeScript**) dan `npm run build` di lokal hingga **`exit code 0`** sebelum melakukan `git push` ke repository *production*.
