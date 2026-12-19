# KarirMaju

Portal informasi lowongan kerja untuk lulusan baru (fresh graduate) D3/S1, mendukung **SDG 8 — Pekerjaan Layak dan Pertumbuhan Ekonomi**.

🌐 **Website:** https://karirmaju.web.app

Proyek mata kuliah **CSF412 Pemrograman Website**, Universitas Esa Unggul.
Dosen: Dr. Fransiskus Adikara S. Kom., MMSI.

## Kelompok 1

| NIM | Nama |
|---|---|
| 20240801381 | Stedi Febrianto Kurniawan |
| 20240801304 | Mohammad Jadid |
| 20250803120 | Wahyu Agung Pratama |
| 20220801373 | Yosef Valentino |

## Fitur

- **Pengunjung:** cari dan saring lowongan (lokasi, jurusan, pengalaman, kategori), lihat detail lowongan dan profil perusahaan, baca tips karier, registrasi.
- **Pencari kerja:** login, kelola profil (jurusan & IPK), simpan lowongan, kirim lamaran, lacak status lamaran.
- **Perusahaan:** kelola lowongan, proses pelamar, kelola profil perusahaan.
- **Admin:** moderasi lowongan, verifikasi perusahaan, kelola pengguna, data master, dan tips karier.

## Teknologi

- HTML, CSS, JavaScript (tanpa framework)
- Firebase Authentication, Cloud Firestore (dengan Security Rules), Firebase Hosting

## Struktur

```
index.html          Beranda, daftar & detail lowongan, lamaran
perusahaan.html     Dashboard perusahaan
admin.html          Panel admin
setup.html          Halaman bantu setup awal Firebase
js/db.js            Modul data (window.DB) — Firebase atau mode lokal
js/firebase-config.js  Konfigurasi Firebase
firestore.rules     Aturan keamanan Firestore
laporan/            Laporan, presentasi, diagram, desain UI (SVG), video pengenalan
```

## Menjalankan secara lokal

Kosongkan konfigurasi di `js/firebase-config.js` (`window.KM_FIREBASE = {}`) agar website berjalan dalam **mode lokal** (data contoh di localStorage), lalu buka lewat server statis, misalnya:

```
py -m http.server 5500
```

Panduan Firebase dan hosting ada di `PANDUAN-FIREBASE.md` dan `PANDUAN-HOSTING.md`.
