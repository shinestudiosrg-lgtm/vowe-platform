# Vowé — Platform Undangan Pernikahan Digital

Platform undangan digital elegan, minimalis, dan responsif dengan **Next.js (App Router)** di frontend serta **Google Sheets + Google Drive + Google Apps Script** sebagai database, penyimpanan media, dan backend API.

---

## Struktur Proyek

```text
vowe-platform-main/
├── GOOGLE_APPS_SCRIPT/         # Kode backend siap salin ke Google Apps Script
│   ├── Config.gs               # Konfigurasi & header 14 sheet VOWE_DATABASE
│   ├── Setup.gs                # Setup otomatis Sheets, Drive, Admin pertama, Backup
│   ├── Security.gs             # Hash password (SHA-256+salt), session, rate limit
│   ├── Database.gs             # Layer CRUD Google Sheets berbasis ID unik
│   ├── DriveService.gs         # Upload/hapus Cover, Galeri, Musik ke Google Drive
│   ├── AuthController.gs       # Register, Login, Lupa/Reset Password, Profil
│   ├── InvitationController.gs # Dashboard, Editor Undangan, Tamu, Upgrade Paket
│   ├── PublicController.gs     # Katalog publik, Undangan (/i/[slug]), RSVP, Ucapan
│   ├── AdminController.gs      # Panel Admin, RBAC, Tema, Paket, Pembayaran, Logs
│   └── Main.gs                 # Router HTTP doGet & doPost
├── src/
│   ├── app/
│   │   ├── api/vowe/route.ts   # Proxy aman ke Google Apps Script + httpOnly Cookie
│   │   ├── i/[slug]/page.tsx   # Halaman undangan publik
│   │   ├── dashboard/          # Dashboard Pelanggan & Editor Undangan (/editor/[id])
│   │   ├── admin/              # Dashboard Admin & Super Admin
│   │   ├── themes/             # Daftar tema & detail tema (/themes/[id])
│   │   ├── pricing/            # Harga & paket (FREE & PREMIUM)
│   │   ├── login/, register/, forgot-password/, reset-password/
│   │   └── about/, faq/, contact/
│   ├── components/
│   │   ├── PublicChrome.tsx
│   │   └── VoweInvitationView.tsx
│   └── lib/
│       └── vowe-api.ts         # Modul API client terstruktur
└── .env.example
```

---

## Panduan Instalasi & Online (Ramah Pengguna HP & GitHub)

### Langkah 1 — Buat Database & Backend (Google Apps Script)
1. Buka **Google Drive** di browser HP/laptop, buat folder baru atau langsung buka **script.google.com**.
2. Klik **Proyek Baru (New Project)**, beri nama `Vowe Backend`.
3. Di menu kiri **File (+)**, buat file `.gs` sesuai isi folder `GOOGLE_APPS_SCRIPT/`:
   - `Config.gs`, `Setup.gs`, `Security.gs`, `Database.gs`, `DriveService.gs`, `AuthController.gs`, `InvitationController.gs`, `PublicController.gs`, `AdminController.gs`, dan salin isi `Main.gs` ke `Kode.gs` (atau buat `Main.gs`).
4. Simpan semua file (`Ctrl+S` / ikon disket).

### Langkah 2 — Setup Otomatis Google Sheets & Google Drive
1. Di editor Apps Script, pada dropdown fungsi di bagian atas, pilih **`setupAll`**, lalu klik **Jalankan (Run)**.
2. Saat diminta izin (*Review Permissions*), pilih akun Google Anda $\rightarrow$ *Advanced / Lanjutan* $\rightarrow$ *Go to Vowe Backend* $\rightarrow$ **Allow / Izinkan**.
3. Otomatis akan terbuat:
   - Spreadsheet **`VOWE_DATABASE`** lengkap dengan **14 sheet** (`USERS`, `CUSTOMERS`, `INVITATIONS`, `EVENTS`, `RSVP`, `WISHES`, `GUESTS`, `THEMES`, `PACKAGES`, `SUBSCRIPTIONS`, `PAYMENTS`, `MEDIA`, `SETTINGS`, `ACTIVITY_LOGS`).
   - Folder Google Drive **`VOWE_STORAGE/`** (`USERS`, `INVITATIONS/COVER`, `INVITATIONS/GALLERY`, `INVITATIONS/MUSIC`, `INVITATIONS/OTHER`, `THEMES`, `ASSETS`, `BACKUPS`).

### Langkah 3 — Buat Akun Super Admin Pertama
1. Buka file `Setup.gs` di Apps Script, lihat fungsi `createFirstAdmin(name, email, password)`.
2. Buat fungsi sementara atau ubah nilai default di baris `adminEmail` dan `adminPass` pada `createFirstAdmin`, simpan, lalu pilih **`createFirstAdmin`** di dropdown dan klik **Jalankan (Run)**.
3. Akun `super_admin` pertama langsung aktif di sheet `USERS`.

### Langkah 4 — Deploy Apps Script Sebagai Web App
1. Klik **Deploy** $\rightarrow$ **New Deployment (Deployment Baru)**.
2. Pilih jenis: **Web app**.
3. **Execute as**: `Me` (akun Anda).
4. **Who has access**: `Anyone` (Siapa saja — agar Next.js server & tamu publik bisa mengakses API).
5. Klik **Deploy**, lalu salin **Web App URL** (`https://script.google.com/macros/s/.../exec`).

### Langkah 5 — Hubungkan & Deploy Frontend ke Vercel (Dari GitHub / HP)
1. Upload proyek ini ke repository GitHub Anda.
2. Buka **vercel.com** $\rightarrow$ **Add New Project** $\rightarrow$ pilih repository GitHub Vowé.
3. Di bagian **Environment Variables**, tambahkan:
   - `APPS_SCRIPT_URL` = *(Web App URL dari Langkah 4)*
   - `APPS_SCRIPT_SECRET` = *(opsional, jika Anda mengisi `API_SECRET` di Script Properties Apps Script)*
   - `NEXT_PUBLIC_APP_URL` = *(URL Vercel Anda, misal `https://vowe-app.vercel.app`)*
4. Klik **Deploy**. Selesai — platform Vowé siap digunakan!

---

## Status Pengujian & Catatan
- **Sudah diuji secara lokal**: `tsc --noEmit` (validasi tipe TypeScript) dan `next build` (kompilasi produksi seluruh halaman publik, auth, dashboard, editor, undangan `/i/[slug]`, admin, dan API proxy `/api/vowe`).
- **Belum dapat diuji otomatis tanpa kredensial akun Google Anda**: Eksekusi langsung terhadap Google Apps Script Web App (`setupAll`, upload Drive riil, simpan RSVP riil ke `VOWE_DATABASE`) perlu dijalankan setelah Anda mengisi `APPS_SCRIPT_URL` milik Anda sendiri.
