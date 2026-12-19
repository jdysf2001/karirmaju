# Panduan Menghubungkan KarirMaju ke Firebase

KarirMaju memakai **Firebase Authentication** untuk akun (login dengan email dan kata sandi) dan **Cloud Firestore** sebagai database. Data tampil realtime: begitu admin menyetujui lowongan, lowongan itu langsung muncul di beranda semua pengunjung tanpa perlu memuat ulang halaman.

Selama `js/firebase-config.js` masih kosong, website tetap berjalan dalam **mode lokal**. Di mode ini data contoh tersimpan di browser.

---

## 1. Buat project Firebase
1. Buka <https://console.firebase.google.com>, lalu klik **Create a project** (misalnya beri nama `karirmaju`). Google Analytics boleh dimatikan.
2. Buka **Build → Authentication → Get started**. Di tab **Sign-in method**, aktifkan **Email/Password**.
3. Buka **Build → Firestore Database → Create database**. Pilih lokasi `asia-southeast2 (Jakarta)`, lalu pilih **Start in production mode**.

## 2. Salin konfigurasi web
1. Klik ⚙ **Project settings**. Di bagian **Your apps**, klik ikon **Web (</>)** lalu daftarkan app.
2. Salin isi `firebaseConfig` ke **`js/firebase-config.js`**:
   ```js
   window.KM_FIREBASE = {
     apiKey: "AIza...",
     authDomain: "karirmaju-xxxx.firebaseapp.com",
     projectId: "karirmaju-xxxx",
     storageBucket: "karirmaju-xxxx.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```
   Nilai ini memang ditaruh di website dan aman dibagikan. Yang menjaga data adalah aturan keamanan di langkah 3.
3. Di file yang sama, ganti `adminEmail` dengan **email admin kalian sendiri**. Ganti juga `demoPassword` bila ingin.

## 3. Pasang aturan keamanan
1. Buka file **`firestore.rules`**. Di fungsi `bootstrapAdmin()`, ganti `admin@karirmaju.id` dengan email yang sama dengan `adminEmail`.
2. Di Firebase Console, buka **Firestore Database → Rules**. Hapus isinya, tempel seluruh isi `firestore.rules`, lalu klik **Publish**.

Ringkasan aturannya:

| Data | Pengunjung | Pencari kerja | Perusahaan | Admin |
|---|---|---|---|---|
| Lowongan tayang | baca | baca, simpan | baca | semua |
| Lowongan sendiri | – | – | buat (selalu *menunggu review*), edit, tutup, hapus | semua |
| Setujui / tolak / pilihan ★ | – | – | – | ✓ |
| Profil perusahaan | baca | baca | ubah data sendiri (tidak bisa memverifikasi diri) | verifikasi, tangguhkan |
| Akun pengguna | – | profil sendiri | profil sendiri | semua, blokir |
| Tips & data master | baca | baca | baca | tulis |

## 4. Jalankan website lewat server
Firebase **tidak bisa** dipakai dari file yang dibuka langsung (`file:///…`). Pilih salah satu cara berikut:
- **VS Code**: pasang ekstensi *Live Server*, lalu klik kanan `index.html` dan pilih **Open with Live Server**.
- **Python**: jalankan `python -m http.server 5500` di folder ini, lalu buka `http://localhost:5500`.
- **Firebase Hosting** (online, gratis). Lihat langkah 6.

`localhost` sudah diizinkan secara bawaan. Kalau memakai alamat lain (misalnya `127.0.0.1`), tambahkan dulu di **Authentication → Settings → Authorized domains**.

## 5. Jalankan setup (sekali saja)
Buka **`setup.html`** (misalnya `http://localhost:5500/setup.html`), lalu:
1. **Akun admin**: isi nama dan kata sandi. Akun admin dibuat dengan email `adminEmail`.
2. **Isi data contoh**: menulis 13 perusahaan, 15 lowongan, 3 tips, dan data master ke Firestore.
3. **Akun demo** (opsional): membuat akun `budi@contoh.com` (pencari kerja) dan `hr@nusantaradigital.contoh.com` (perusahaan PT Nusantara Digital) dengan kata sandi `demoPassword`.

Setelah itu buka `admin.html`. Ikon hijau di sidebar bertuliskan **"Firebase · nama-project"**.

## 6. (Opsional) Online dengan Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase use --add          # pilih project kalian
firebase deploy             # mengunggah website + firestore.rules
```
`firebase.json` sudah disiapkan. Website akan tersedia di `https://<project-id>.web.app`.

---

## Struktur database (Firestore)
```
meta/master        { categories[], majors[], levels[], modes[] }
companies/{id}     { name, city, industry, website, about, status, verified, ownerUid }
jobs/{id}          { title, companyId, kategori, level, mode, city, gajiMin, gajiMax, ipk,
                     jurusan[], desc, syarat[], applyUrl, closesAt, postedAt,
                     status: pending|active|rejected|closed, approved, rejectReason,
                     featured, views, applyClicks, savedCount }
users/{uid}        { role: seeker|company|admin, name, email, status, jurusan, ipk, companyId }
saved/{uid}        { ids: [id lowongan] }
tips/{id}          { title, lead, body, read, cta, published }
```

## Catatan keamanan
- **Akun demo**: kata sandinya tertulis di `js/firebase-config.js`, jadi siapa pun yang membuka kode halaman bisa memakainya. Setelah presentasi, ubah `showDemoAccounts` menjadi `false`. Admin tidak pernah punya tombol demo.
- **Akun admin pertama** hanya bisa dibuat dengan email yang tertulis di `firestore.rules`. Segera jalankan `setup.html` setelah aturan dipasang, supaya email itu tidak didaftarkan orang lain lebih dulu.
- Kuota gratis (paket Spark) cukup untuk tugas kuliah: 50.000 baca dan 20.000 tulis per hari.

## Masalah umum
| Pesan | Solusi |
|---|---|
| *Login email/kata sandi belum diaktifkan* | Aktifkan Authentication → Email/Password |
| *Akses ditolak oleh aturan keamanan* | Pasang `firestore.rules`, lalu periksa apakah email admin sudah sama |
| *Database sedang tidak bisa dihubungi* | Firestore belum dibuat, `projectId` salah, atau tidak ada internet |
| *Domain ini belum diizinkan* | Tambahkan domain di Authentication → Settings → Authorized domains |
| *API key Firebase tidak valid* | Salin ulang `firebaseConfig` ke `js/firebase-config.js` |
