# Panduan Cepat Google Apps Script (Vowé Backend)

1. Salin semua file `.gs` di folder ini (`Config.gs`, `Setup.gs`, `Security.gs`, `Database.gs`, `DriveService.gs`, `AuthController.gs`, `InvitationController.gs`, `PublicController.gs`, `AdminController.gs`, `Main.gs`) ke proyek Google Apps Script Anda di `script.google.com`.
2. Jalankan fungsi `setupAll()` **satu kali** untuk membuat spreadsheet `VOWE_DATABASE` (14 sheet) dan folder Drive `VOWE_STORAGE/`.
3. Jalankan fungsi `createFirstAdmin()` setelah mengganti email & password admin default di `Setup.gs`.
4. (Opsional) Masuk ke **Project Settings -> Script Properties**, tambahkan:
   - `API_SECRET`: kunci rahasia acak (samakan dengan `APPS_SCRIPT_SECRET` di Vercel).
   - `APP_URL`: URL website Anda agar fitur email Reset Password dapat mengirim link `/reset-password?token=...`.
5. Klik **Deploy -> New Deployment -> Web app** (Execute as: `Me`, Who has access: `Anyone`), lalu salin URL `/exec` ke `APPS_SCRIPT_URL`.
6. (Opsional) Pasang **Trigger** harian pada fungsi `backupDatabase()` di menu *Triggers* Apps Script agar database otomatis ter-backup ke folder `VOWE_STORAGE/BACKUPS/`.
