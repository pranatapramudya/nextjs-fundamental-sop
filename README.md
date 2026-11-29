# 📚 Jurnal Belajar Fundamental Next.js (Analogi Restoran Padang)

> 🛡️ **MASTER SOP UTAMA (WAJIB BACA):** Lihat [`MASTER_SOP.md`](./MASTER_SOP.md) untuk standar resmi **Pre-Flight Keamanan, Proteksi API/Middleware, Integrasi Payment Gateway (Next.js + Mayar.id + Neon), dan Gerbang Deploy Production**.

Catatan perjalanan belajar fundamental Next.js App Router dari nol sampai paham isi dalemannya.

---

## Modul 1: Alur Next.js & Server vs Client Component (Koki vs Pelayan)

Folder latihan: [`01-alur-nextjs-restoran`](./01-alur-nextjs-restoran/)

### 1. Peran Penting:
* **👨‍🍳 Server Component (Koki di Dapur - Default):**
  - Semua file komponen di Next.js secara default adalah **Koki**.
  - **Tugas:** Ambil data dari kulkas/database, masak resep rahasia, bikin HTML matang.
  - **Keamanan:** 100% aman di dapur belakang layar. API Key, token database, atau query rahasia **TIDAK PERNAH** dikirim ke browser user.
  - **Performa:** Super enteng karena browser user tinggal nampilin hasil jadi tanpa harus mikir keras.

* **🤵 Client Component (Pelayan di Meja Depan - `'use client'`):**
  - Wajib dipanggil manual pakai mantra `"use client"` di baris paling atas.
  - **Tugas:** Melayani interaksi user langsung (klik tombol, form input, modal pop-up, state memori lokal via `useState` / `useEffect`).
  - **Keamanan:** File JavaScript-nya **DIKIRIM KE BROWSER USER**. Jangan pernah taro API Key rahasia atau password di sini karena bisa diintip via DevTools/Network!

### 2. Aturan Emas Pemasangan `'use client'`:
> **"Dorong `'use client'` sejauh mungkin ke bawah (ke daun/daun ranting pohon komponen)!"**  
> Jangan jadikan satu halaman utuh sebagai Client Component kalau yang butuh interaksi klik cuma satu tombol kecil. Cukup pisahin tombolnya jadi komponen terpisah (`TombolPesan.tsx`), sisanya biarkan Server Component (`page.tsx`) yang masak.

### 3. Aturan Modularitas UI & Anti-File Gemuk (Wajib Rapi):
> **"1 File Komponen UI Maksimal ~300–400 Baris — Jangan Bikin File Monolith!"**
* **Pecah Komponen per Bagian:** Jika sebuah halaman punya **Filter**, **List/Tabel**, **Form**, dan **Modal**, wajib dipisah ke file masing-masing di folder `_components/` atau `components/<fitur>/` (contoh: `KasirModal.tsx`, `JadwalCard.tsx`, `FilterBar.tsx`).
* **Pisahkan Helper & Types:** Fungsi format (`formatRupiah`, `formatTanggal`), konstanta, dan TypeScript `interface/type` taruh di `lib/` atau `types/`, jangan ditumpuk di file UI.
* **Business Logic Tetap di Server:** Query database (Prisma) dan mutasi tetap di `app/actions/` (`'use server'`), komponen UI hanya menerima props & memanggil action.
* **Sticky Header Rule:** Jika memakai `sticky top-0`, pembungkus luarnya wajib pakai `overflow-x-clip` (bukan `overflow-x-hidden`) agar header tetap menempel saat di-scroll di desktop, mobile, dan iOS Safari.

---

## Roadmap Belajar Selanjutnya (Kurikulum Tongkrongan):

## Modul 2: Denah Ruangan & Meja Makan (Routing di Next.js)

Folder materi: [`02-routing-denah-restoran`](./02-routing-denah-restoran/)  
Implementasi di: [`app/`](./app/)

### 1. Inti Pelajaran:
* **Folder adalah URL:** Lu bikin folder `app/kontak/page.tsx` ➡️ otomatis kebuka di `/kontak`. Tanpa perlu install library routing tambahan!
* **Pintu Masuk (`page.tsx`):** Tiap folder yang mau bisa diakses publik WAJIB punya file bernama `page.tsx`.
* **Dynamic Route (`[id]/page.tsx`):** Folder kurung siku adalah parameter dinamis (nomor meja fleksibel). Satu file bisa melayani jutaan URL dinamis (`/menu/rendang`, `/menu/ayam-pop`, dll).
* **Pintu Ajaib (`<Link>`):** Pakai `next/link` untuk navigasi kilat antar halaman tanpa reload putih layar (Single Page Experience).

---

## Modul 3: Belanja Bahan ke Pasar Induk (Data Fetching di Next.js)

Folder materi: [`03-data-fetching-pasar-induk`](./03-data-fetching-pasar-induk/)  
Implementasi di: [`app/gudang/page.tsx`](./app/gudang/page.tsx)

### 1. Inti Pelajaran:
* **No More `useEffect` & `useState` untuk Fetch Data:** Di Next.js Server Component, Koki bisa langsung ngetik `const data = await fetch(...)` di level komponen tanpa perlu hook ribet.
* **Aman 100%:** Secret API Key atau Header Authorization tetap berada di dapur server, kaga pernah bocor ke browser client.
* **Strategi Caching Gudang:**
  - `cache: 'force-cache'` ➡️ Bumbu awet/stok statis, belanja sekali simpen selamanya.
  - `cache: 'no-store'` ➡️ Ikan segar/realtime, wajib belanja ke pasar tiap ada tamu manggil.
  - `next: { revalidate: 60 }` ➡️ ISR, stok disimpen tapi di-refresh otomatis tiap 60 detik pas ada request baru.

---

## 🗺️ Kurikulum Lengkap: Zero to Fullstack Next.js Hero (Analogi Restoran Padang)

Biar lu punya pondasi baja dari **Frontend, Backend, sampai Security (Fullstack)**, kita bagi jadi **10 Fase Bertahap**:

### 🟢 TAHAP 1: FRONTEND & CORE ARCHITECTURE (Tampilan & Alur)
* **✅ Modul 1: Server vs Client Component (Koki vs Pelayan)**
  - Mental model dapur vs meja depan, aturan sakti `'use client'`.
* **✅ Modul 2: Routing & Folder Structure (Denah Ruangan & Meja Makan)**
  - Static routing, dynamic route `[id]`, layout bersama, navigasi sakti `<Link>`.
* **✅ Modul 3: Data Fetching & Caching (Belanja Bahan ke Pasar Induk)**
  - Async-await di server, hilangnya `useEffect`, strategi gudang (cache, ISR, no-store).
* **✅ Modul 4: Loading State & Suspense (Sop Sambutan Pas Masakan Dimasak)**
  - File sakti `loading.tsx`, Streaming SSR, nampilin UI instan saat koki masak lama tanpa perlu `useState(isLoading)`.
* **✅ Modul 5: Error Handling (Wajan Gosong & Makanan Basi)**
  - File sakti `error.tsx` (WAJIB Client Component) dengan tombol penyelamat `reset()`, serta tameng 404 via `not-found.tsx`.

🎉 **TAHAP 1: FRONTEND & CORE ARCHITECTURE SELESAI DITAMATKAN!** 🎉

---

### 🟡 TAHAP 2: BACKEND & DATABASE (Dapur Dalam & Gudang Stok)
* **✅ Modul 6: Server Actions & Mutasi Data (Pelanggan Nulis Bon Masuk Dapur)**
  - Fitur `'use server'`, mutasi data langsung via form HTML tanpa bikin REST API terpisah, dan auto-refresh via `revalidatePath()`.
* **✅ Modul 7: Route Handlers / REST API (`app/api/route.ts`) (Pintu Drive-Thru / Ojol)**
  - Bikin endpoint REST API standar (`GET`, `POST`, dll) dengan respon JSON mentah khusus buat dikonsumsi aplikasi mobile, webhook payment gateway, atau sistem luar.
* **✅ Modul 8: Integrasi Database Beneran (Kulkas Pendingin: SQLite CRUD Nyata)**
  - Nyambungin Next.js langsung ke database SQL permanen (`better-sqlite3`), menjalankan operasi CRUD (Create, Read, Update, Delete) langsung di Server Component & Server Actions tanpa risiko bocor password!

🎉 **TAHAP 2: BACKEND & DATABASE RESMI SELESAI DITAMATKAN!** 🎉

---

### 🔴 TAHAP 3: SECURITY, AUTH & PRODUCTION (Satpam Restoran & Sertifikasi ISO)
* **✅ Modul 9: Authentication & Middleware (Satpam di Pintu Masuk / VIP Room)**
  - File sakti `middleware.ts` yang mencegat user di pintu terdepan server sebelum sempat render halaman, pengecekan Session Cookie (`httpOnly`), dan redirect otomatis.
* **✅ Modul 10: Security & Best Practice Industri (Anti Maling, Anti Racun & Multi-Tenant Isolation)**
  - Rahasia aman via `.env.local` vs `NEXT_PUBLIC_`, Auto-Escaping anti XSS bawaan React, dan anti SQL Injection via Prepared Statements.
  - **⏱️ Praktek Modern 0 (Rate Limiting & Anti-Brute Force):** Membatasi frekuensi tembakan IP client (Token Bucket / Sliding Window) untuk menangkis bot spammer & serangan DoS dengan respon standar industri `HTTP 429 Too Many Requests`.
  - **🛡️ Praktek Modern A (Server Action Guard & Zod):** Mengamankan Server Action dari tembakan cURL liar menggunakan Auth Guard di baris pertama dan sanitasi input ketat dengan Zod schema (`HTTP 401 & 422`).
  - **🏢 Praktek Modern B (Multi-Tenant Isolation & Anti-IDOR):** Mencegah kebocoran data antar cabang/toko (IDOR) dengan mengunci query database wajib `WHERE id = ? AND tenant_id = ?`, serta pengamanan bundle rahasia via package `import 'server-only'` (`HTTP 403`).
  - **🍪 Praktek Modern C (HttpOnly Cookie vs LocalStorage):** Standar penyimpanan token sesi login yang kebal 100% dari pencurian script browser XSS (`document.cookie` ditolak).
  - **💻 Terminal Hacking Lab (`/api/security-target`):** Pengujian simulasi serangan nyata dari terminal via `curl.exe` (pembuktian penolakan beruntun: Rate Limiting 429, Tanpa Sesi 401, Payload Rusak 422, dan Ordal IDOR 403).

🎉 *** **👑 Modul 14: Meja VIP & Kasir Khusus (Multi-Role RBAC & Row-Level Security)**
    - Pemisahan kasta: Owner vs Manager vs Kasir/Mekanik.
    - Server Guard (`requireRole(['OWNER'])`) di Server Component & Server Action.
    - Row-Level Security & Anti-IDOR: data cabang terisolasi total.
    - Dokumen lengkap: [`14-rbac-meja-vip-kasir/README.md`](./14-rbac-meja-vip-kasir/README.md).

  ---  
  SELURUH 10 MODUL RESMI DITAMATKAN 100%!** 🎉  
🏆 **SELAMAT! LU RESMI JADI FULLSTACK NEXT.JS ENGINEER DENGAN PONDASI BAJA & SECURITY ENTERPRISE!** 🏆

---

## 🤖 PANDUAN DUA DUNIA: PILIH TEMPLATE AUDIT SESUAI JENIS PROJECT

Repo ini sekarang memiliki **Dua Pilar SOP Lengkap**:
1. **SOP 1: Next.js Fullstack Web (Filosofi Restoran Padang)** ➡️ Untuk project yang ada web/browser (`kasir-umkm`, `sim-trading`).
2. **SOP 2: Backend Automation & Bot (Filosofi Pabrik Robot)** ➡️ Untuk project robot, cron, scraper, dan bot (`pjtech-autonomous`, `one-sales-man`). Dokumen lengkap: [`11-backend-automation-resilience/BELAJAR.md`](./11-backend-automation-resilience/BELAJAR.md).

---

### 📋 Template Prompt 1: Untuk Web Next.js (App Router)
Gunakan untuk: `kasir-umkm`, `sim-trading`, dll.

```text
Bro, tolong buka project [NAMA_FOLDER_PROJECT]. Sebelum lu nulis atau ubah kode apa pun, jadikan repo https://github.com/pranatapramudya/nextjs-fundamental-sop sebagai STANDAR ARSITEKTUR WAJIB (SOP) kita.

Aturan mainnya:
1. Bikin branch baru dulu: git checkout -b refactor/audit-sop (jangan sentuh main).
2. Terapkan filosofi dari SOP:
   - page.tsx wajib jadi Koki (Server Component).
   - Dorong 'use client' ke komponen kecil (Client Component/Pelayan) hanya jika ada interaksi klik/input.
   - Modularitas UI: pecah komponen gemuk (>400 baris) ke sub-komponen di _components/ (Modal, Form, Card/Tabel terpisah), dan pisahkan helper/types ke lib/.
   - Data fetching di server, oper ke client via props/fallbackData.
   - Setiap rute penting wajib ada loading.tsx dan error.tsx.
3. ⚠️ SYARAT MUTLAK: JANGAN ubah UI/UX, warna, form, atau fitur bisnis [NAMA_FOLDER_PROJECT] sedikit pun! Ubah cuma arsitektur di balik layarnya biar sesuai SOP.
4. Audit dulu kodenya dan kasih tau gw apa temuan lu sebelum mulai refactor.
```

---

### 📋 Template Prompt 2: Untuk Backend Murni / Bot / Automation (Pabrik Robot)
Gunakan untuk: `pjtech-autonomous`, `one-sales-man`, `auto-apply-agent` (worker).

```text
Bro, tolong buka project [NAMA_FOLDER_PROJECT]. Ini adalah project Backend Murni / Automation Bot. Sebelum lu ubah apa pun, jadikan SOP Pabrik Robot dari repo https://github.com/pranatapramudya/nextjs-fundamental-sop (Modul 11) sebagai STANDAR ARSITEKTUR KITA.

Aturan mainnya:
1. Bikin branch baru dulu: git checkout -b refactor/audit-sop (jangan sentuh main).
2. Terapkan 4 Pilar Pabrik Robot:
   - Sentralisasi semua process.env ke src/config/env.ts dengan Booting Crash Guard.
   - Pasang try-catch ISOLATION di DALAM loop iterasi/batch (kalau 1 target gagal, target lain TETAP lanjut jalan).
   - Rapikan struktur folder 3 pilar: src/config/, src/services/, dan src/handlers/.
   - Pastikan ada rate limiter/delay dan watchdog (polling_error) biar bot gak kena blokir atau mati suri.
3. ⚠️ SYARAT MUTLAK: JANGAN ubah logika bisnis, alur pengiriman pesan, atau fungsi utama bot sedikit pun!
4. Audit kodenya dan laporkan temuan lu sebelum mulai refactor.
```

---

### 👑 Template Prompt 4: MASTER 1-SHOT (Langsung 90% Beres, UI/UX Akurat Mobile/Desktop)
Gunakan prompt ini saat lu mau langsung sekali tembak menghasilkan **fullstack MVP utuh** dengan layout presisi tinggi, responsive mobile/desktop, dan arsitektur rapi:

```text
Bro, tolong bangun project baru dari nol secara END-TO-END (target 90% production-ready):
PRODUK: [JELASKAN DETAIL PRODUK, MISAL: Aplikasi POS Kafe / Dashboard CRM / SaaS Invoice]

Jadikan repo https://github.com/pranatapramudya/nextjs-fundamental-sop sebagai ACUAN ARSITEKTUR KITA.

Berikut KONTRAK WAJIB yang harus lu selesaikan sekaligus:

1. 🎨 KONTRAK UI/UX & RESPONSIVE (PRESISI TINGGI):
   - Gunakan tema Default Clean Light Mode (Background #f8fafc, Card #ffffff dengan border #e2e8f0, Teks #0f172a, Font Plus Jakarta Sans).
   - DESKTOP (>= 1024px): Layout Sidebar fixed di kiri, Main content grid simetris 2-4 kolom, aksi cepat terlihat jelas.
   - MOBILE (< 640px): 100% thumb-friendly, navigasi bawah (bottom navigation bar) atau collapsible menu, kartu full-width 1 kolom, font adaptif clamp(), tombol aksi minimal tinggi 44px agar mudah dipencet jempol.
   - Jika memakai navbar sticky top-0, wrapper luar wajib menggunakan overflow-x-clip (bukan overflow-x-hidden) agar sticky berfungsi di iOS & mobile.
   - DILARANG menggunakan elemen mentah atau placeholder rusak. Semua form, modal, badge status, dan tabel harus rapi dan presisi.

2. 👨‍🍳 KONTRAK ARSITEKTUR NEXT.JS (KOKI VS PELAYAN):
   - page.tsx WAJIB murni Server Component (Koki) yang fetching data awal di server (Prisma/DB).
   - Dorong 'use client' ke komponen anak (Pelayan) khusus yang punya event onClick, onChange, atau state form modal.
   - MODULARITAS UI (ANTI-FILE GEMUK): Batasi 1 file komponen maksimal ~300-400 baris. Wajib pecah Modal, Form, Card/Tabel, dan Filter ke file terpisah di _components/ atau components/<fitur>/. Helper & types wajib dipisah ke lib/.
   - Buatkan file loading.tsx (skeleton shimmer yang pas dengan layout) dan error.tsx (dengan tombol reset) di rute-rute utama.
   - Form input WAJIB menggunakan Server Actions ('use server') dengan auto-refresh revalidatePath() atau router.refresh().

3. 🛡️ KONTRAK DATABASE & KEAMANAN:
   - Buatkan skema database Prisma/SQLite yang masuk akal dengan relasi CRUD lengkap.
   - Sentralisasikan semua env ke src/config/env.ts dengan Booting Crash Guard.
   - Parameter SQL wajib terproteksi (Prepared Statement).

4. 🚀 TUGAS EKSEKUSI LU:
   - Jalankan proses dari inisialisasi, setup folder, pembuatan UI responsive, koneksi Server Actions, hingga loading/error boundary.
   - Pastikan lulus type-check: npx tsc --noEmit (0 error).
   - Laporkan hasil akhir: URL rute yang bisa dibuka, dan 10% sisa yang perlu gw sambungin manual (misal API Key payment / auth asli).

Langsung eksekusi 90% aplikasi ini sekarang bro!
```
---

## 🏛️ Ekosistem Produk & Standalone Repositories

Project fundamental ini melahirkan tool arsitektur mandiri:
* **⚡ Pranajaya Architect (`pranajaya-architect`):** Engine generator PRD teknis 1-shot berbasis SOP Next.js ini telah dipisahkan menjadi standalone repository di `D:\Coding\pranajaya-architect` untuk deployment Vercel terpisah dan pengembangan SaaS independen oleh **Pranajaya Tech**.

