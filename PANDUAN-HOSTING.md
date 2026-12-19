# Panduan Hosting KarirMaju (Firebase Hosting + Database Firebase)

Hasil akhirnya: website online di alamat seperti `https://karirmaju-xxxx.web.app`. Akun tersimpan di **Firebase Authentication**, dan data (lowongan, perusahaan, lamaran) tersimpan di **Cloud Firestore**. Semuanya gratis memakai paket **Spark**.

> **Catatan penting: Firebase tidak memakai MySQL.**
> Database Firebase adalah **Cloud Firestore**. Firestore adalah database NoSQL yang menyimpan data dalam bentuk *koleksi* dan *dokumen*, bukan tabel SQL. KarirMaju sudah dibuat untuk Firestore.
> Untuk laporan atau presentasi, sebut databasenya **Cloud Firestore (NoSQL)**, bukan MySQL.

Perkiraan waktu: 30–45 menit.

---

## Langkah 0 — Yang perlu disiapkan
- Akun **Google** (Gmail).
- Folder website KarirMaju, yaitu folder yang berisi `index.html`, `admin.html`, `perusahaan.html`, `setup.html`, `firebase.json`, `firestore.rules`, dan folder `js/` dan `css/`.
- Koneksi internet.

---

## Langkah 1 — Buat project Firebase
1. Buka <https://console.firebase.google.com>, lalu klik **Create a project** (atau **Add project**).
2. Isi nama project, misalnya `karirmaju`. Firebase akan menambahkan kode unik, misalnya `karirmaju-a1b2c`. Inilah **Project ID** kalian.
3. Google Analytics boleh **dimatikan**. Klik **Create project** dan tunggu sampai selesai.

## Langkah 2 — Aktifkan login (Authentication)
1. Di menu kiri, buka **Build → Authentication → Get started**.
2. Buka tab **Sign-in method**, pilih **Email/Password**, aktifkan tombol pertama, lalu klik **Save**.

## Langkah 3 — Buat database (Cloud Firestore)
1. Di menu kiri, buka **Build → Firestore Database → Create database**.
2. Pilih lokasi **`asia-southeast2 (Jakarta)`**. Lokasi tidak bisa diubah setelah dibuat.
3. Pilih **Start in production mode**, lalu klik **Create**.
4. Buka tab **Rules**, hapus semua isinya, lalu tempel **seluruh isi file `firestore.rules`**. Klik **Publish**.
   *(Langkah ini juga bisa dilakukan otomatis di Langkah 8.)*

## Langkah 4 — Hubungkan website ke project
1. Klik ⚙ **Project settings**. Di bagian **Your apps**, klik ikon **Web `</>`**.
2. Isi nickname `karirmaju-web`. **Jangan** centang "Also set up Firebase Hosting". Hosting kita siapkan sendiri di Langkah 7–9. Klik **Register app**.
3. Salin isi `firebaseConfig` yang muncul, lalu tempel ke file **`js/firebase-config.js`**:
   ```js
   window.KM_FIREBASE = {
     apiKey: "AIza...",
     authDomain: "karirmaju-a1b2c.firebaseapp.com",
     projectId: "karirmaju-a1b2c",
     storageBucket: "karirmaju-a1b2c.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```
4. Di file yang sama, ganti `adminEmail` dengan **email admin kalian sendiri**.
5. Buka **`firestore.rules`**. Di fungsi `bootstrapAdmin()`, ganti `admin@karirmaju.id` dengan **email yang sama**. Kalau rules sudah di-publish di Langkah 3, publish ulang.

> `apiKey` di sini memang dipasang di website dan **aman dilihat publik**. Yang melindungi data adalah `firestore.rules`.

## Langkah 5 — Install Node.js (sekali saja)
Firebase CLI, yaitu alat untuk mengunggah website, membutuhkan Node.js. **Node.js belum terpasang di komputer ini.**
1. Unduh versi **LTS** dari <https://nodejs.org>, lalu install dengan pilihan bawaan (Next → Next → Install).
2. **Tutup lalu buka lagi** PowerShell atau terminal VS Code, kemudian cek:
   ```powershell
   node -v
   npm -v
   ```
   Kalau keduanya menampilkan nomor versi, Node.js sudah siap.

## Langkah 6 — Install Firebase CLI dan login
```powershell
npm install -g firebase-tools
```
```powershell
firebase login
```
Browser akan terbuka. Pilih akun Google yang sama dengan pemilik project, lalu klik **Allow**.

> **Error "running scripts is disabled on this system"?** Jalankan perintah ini sekali, lalu ulangi perintah tadi:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```
> Cara lain: ketik `firebase.cmd` sebagai pengganti `firebase`.

## Langkah 7 — Hubungkan folder ke project
Buka terminal **di folder website** (folder yang berisi `firebase.json`):
```powershell
cd C:\Users\ASUS\Videos
```
```powershell
firebase use --add
```
Pilih project kalian dari daftar, lalu beri alias `default`. Perintah ini membuat file `.firebaserc`.

> **Tidak perlu** menjalankan `firebase init`. File `firebase.json` sudah disiapkan dan berisi pengaturan berikut:
> - folder `.` (folder ini) yang diunggah
> - file yang tidak ikut diunggah: panduan `.md`, `firebase.json`, `firestore.rules`, dan file tersembunyi
> - JS, CSS, dan HTML selalu diperiksa ulang oleh browser, jadi pengunjung langsung mendapat versi terbaru setelah update

## Langkah 8 — Unggah website
```powershell
firebase deploy
```
Perintah ini mengunggah website **dan** aturan `firestore.rules` sekaligus. Kalau berhasil, akan muncul:
```
✔  Deploy complete!
Hosting URL: https://karirmaju-a1b2c.web.app
```
Domain `*.web.app` dan `*.firebaseapp.com` otomatis diizinkan untuk login, jadi tidak perlu diatur lagi.

## Langkah 9 — Isi database (sekali saja)
1. Buka **`https://<project-id>.web.app/setup.html`**.
2. **Akun admin**: isi nama dan kata sandi (minimal 8 karakter), lalu klik **Buat / masuk akun admin**.
3. **Isi data contoh**: membuat 13 perusahaan, 15 lowongan, 3 tips, dan data master.
4. **Buat akun demo** (opsional):
   - `budi@contoh.com` (pencari kerja)
   - `hr@nusantaradigital.contoh.com` (perusahaan)

   Kata sandinya adalah `demoPassword` di `js/firebase-config.js`.
5. Buka `admin.html`. Di sidebar harus ada titik hijau bertuliskan **"Firebase · <project-id>"**.

Periksa juga di Firebase Console → **Firestore Database → Data**. Koleksi `companies`, `jobs`, `tips`, `users`, dan `meta` harus sudah muncul.

## Langkah 10 — Uji keempat role
| Role | Cara uji |
|---|---|
| Pengunjung | Buka beranda tanpa login, lalu cari dan filter lowongan |
| Pencari kerja | Masuk dengan akun demo **Pencari kerja**, tekan **Lamar**, lalu kirim lamaran |
| Perusahaan | Masuk dengan akun demo **Perusahaan** → menu **Pelamar**: lamaran Budi sudah masuk. Ubah statusnya menjadi *Wawancara* |
| Admin | Masuk dengan email admin → **Moderasi lowongan**: setujui lowongan yang menunggu |

Untuk mencoba fitur realtime, buka beranda di HP dan dashboard di laptop. Perubahan dari satu perangkat langsung muncul di perangkat lain.

---

## Memperbarui website setelah ada perubahan
Edit file seperti biasa, lalu jalankan:
```powershell
firebase deploy --only hosting
```
Kalau yang diubah hanya `firestore.rules`:
```powershell
firebase deploy --only firestore:rules
```
Kalau ingin kembali ke versi sebelumnya: buka Firebase Console → **Hosting → Release history → Rollback**.

## Sebelum dan sesudah presentasi
- Setelah setup selesai, `setup.html` boleh dihapus, lalu `firebase deploy --only hosting` lagi.
- Setelah presentasi, ubah `showDemoAccounts: false` di `js/firebase-config.js`, lalu deploy ulang. Kata sandi akun demo terlihat oleh siapa pun yang membuka kode halaman.
- Mau domain sendiri (misalnya `karirmaju.my.id`)? Buka **Hosting → Add custom domain** dan ikuti petunjuk pengaturan DNS.

## Batas paket gratis (Spark)
Batas ini cukup untuk tugas kuliah dan presentasi.

| Layanan | Kuota gratis |
|---|---|
| Hosting | 10 GB penyimpanan, ±360 MB transfer per hari |
| Firestore | 1 GB data, 50.000 baca, 20.000 tulis, dan 20.000 hapus per hari |
| Authentication (email) | Gratis |

## Masalah umum
| Masalah | Solusi |
|---|---|
| `firebase : The term 'firebase' is not recognized` | Node.js atau Firebase CLI belum terpasang. Ulangi Langkah 5–6 dan buka ulang terminal |
| `running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Error: No project active` | Jalankan `firebase use --add` di folder website |
| Deploy rules gagal: *database does not exist* | Buat Firestore dulu (Langkah 3) |
| Sidebar menulis "Mode lokal" | `js/firebase-config.js` belum diisi atau belum di-deploy ulang |
| *Akses ditolak oleh aturan keamanan* saat setup | Email di `firestore.rules` berbeda dengan `adminEmail` |
| *Login email/kata sandi belum diaktifkan* | Ulangi Langkah 2 |
| Perubahan belum tampil | Deploy ulang, lalu tekan Ctrl+F5 di browser |
