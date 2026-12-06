# Vowé — Digital Invitation Platform

Starter Tahap 1: landing page, autentikasi Supabase, dashboard pelanggan, dan fondasi admin.

## Persiapan
- Node.js 20.9 atau lebih baru
- Akun Supabase
- Git

## Jalankan lokal
```bash
npm install
cp .env.example .env.local
```
Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase Project Settings → API, lalu:
```bash
npm run dev
```
Buka http://localhost:3000

## Setup database
1. Buka Supabase → SQL Editor.
2. Jalankan seluruh isi `supabase/schema.sql`.
3. Di Authentication → URL Configuration, set Site URL ke URL lokal saat development (`http://localhost:3000`).
4. Untuk produksi, ganti Site URL dan tambahkan URL redirect domain produksi.

## Menjadikan akun sebagai admin
Daftar akun terlebih dahulu melalui halaman `/register`. Setelah akun muncul di Authentication → Users, salin UUID-nya.
Jalankan SQL berikut di SQL Editor:
```sql
update public.profiles set role = 'admin' where id = 'UUID-AKUN-ANDA';
```
Jangan pernah memberikan service role key ke browser atau memasukkannya ke `NEXT_PUBLIC_...`.

## GitHub
```bash
git init
git add .
git commit -m "Initial Vowe platform"
git branch -M main
git remote add origin https://github.com/USERNAME/vowe-platform.git
git push -u origin main
```

## Catatan keamanan
- RLS diaktifkan pada tabel profil.
- Role admin ditentukan di database, bukan dari input pengguna.
- Ini fondasi tahap pertama; pembayaran, editor undangan, upload media, dan manajemen tema belum diaktifkan.
