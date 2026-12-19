# Mengisi file Figma KarirMaju: UI/UX hi-fi + prototype (± 15 menit)

File Figma kelompok (tautannya sudah ada di laporan sub-bab 3.5):
https://www.figma.com/design/EkesWrhoLauUuj5NcufKha

Desain hi-fi sudah disiapkan sebagai **18 file SVG** di folder `laporan/figma-svg/`.
SVG ini dibuat dari tampilan website KarirMaju. Setelah diimpor, teks, kotak, dan ikonnya
menjadi **layer yang bisa diedit**, bukan gambar tangkapan layar. Font: Fraunces (judul) dan
Plus Jakarta Sans (isi), keduanya tersedia di Figma.

| Desktop (1440 px) | Mobile (390 px) |
|---|---|
| D01 Beranda (halaman penuh) | M01 Beranda |
| D02 Daftar lowongan | M02 Daftar lowongan |
| D03 Detail lowongan | M03 Detail lowongan |
| D04 Detail lowongan - Skill | M04 Form lamaran |
| D05 Profil perusahaan | M05 Dashboard perusahaan |
| D06 Masuk (lamar sebelum login) | |
| D07 Form lamaran | |
| D08 Lamaran saya | |
| D09 Dashboard perusahaan | |
| D10 Pasang lowongan | |
| D11 Pelamar | |
| D12 Admin ringkasan | |
| D13 Admin moderasi | |

## 1. Siapkan halaman (panel Pages, kiri atas)
Buat tiga halaman: `1. Wireframe`, `2. UI Desktop`, `3. UI Mobile`.

## 2. Wireframe (halaman 1)
Seret semua file dari `laporan/wireframe/` ke kanvas. Pilih setiap gambar, tekan
**Ctrl+Alt+G** (Frame selection), lalu beri nama frame sesuai nama file.

## 3. Impor desain hi-fi (halaman 2 dan 3)
1. Buka halaman `2. UI Desktop`. Pilih **13 file D01–D13** di File Explorer, lalu seret
   sekaligus ke kanvas. Setiap file menjadi satu frame yang namanya sama dengan nama file.
2. Buka halaman `3. UI Mobile`, lalu seret **5 file M01–M05**.
3. Susun frame berjajar. Pilih semua frame, lalu pakai **Tidy up** (Ctrl+Alt+Shift+T).
4. Bila muncul peringatan *missing fonts*, pilih Fraunces dan Plus Jakarta Sans dari Google Fonts.
   Keduanya biasanya sudah tersedia otomatis.

## 4. Prototype
Masuk ke tab **Prototype** di panel kanan (Shift+E). Klik layer atau grup yang disebut di kolom
"Area yang diklik", lalu tarik lingkaran biru ke frame tujuan.
Atur interaksinya: **On click → Navigate to → Smart animate, 300 ms**.

Kalau tombol tujuan tidak terlihat di layar (misalnya ada di bagian bawah dialog), gambar kotak
(**R**) di atasnya, ubah *Fill* menjadi 0%, lalu tarik koneksi dari kotak itu.

**Desktop: alur pencari kerja**

| No | Dari | Area yang diklik | Ke |
|----|------|------------------|----|
| 1 | D01 Beranda | tombol "Cari lowongan" | D02 Daftar lowongan |
| 2 | D01 Beranda | baris "Junior Frontend Developer" di kartu Lowongan pilihan | D03 Detail lowongan |
| 3 | D02 Daftar lowongan | kartu lowongan pertama | D03 Detail lowongan |
| 4 | D03 Detail lowongan | tab "Skill" | D04 Detail lowongan - Skill |
| 5 | D04 Detail lowongan - Skill | tab "Deskripsi" | D03 Detail lowongan |
| 6 | D03 / D04 | tombol "Lamar sekarang" | D06 Masuk |
| 7 | D06 Masuk | tulisan "Sudah punya akun? Masuk" | D07 Form lamaran |
| 8 | D07 Form lamaran | kotak transparan di bawah dialog (tombol Kirim lamaran) | D08 Lamaran saya |
| 9 | D03, D05, D08 | tombol ✕ di pojok dialog | D01 Beranda |
| 10 | D01 Beranda | kartu perusahaan "Arunika Teknologi Nusantara" | D05 Profil perusahaan |

**Desktop: perusahaan dan admin**

| No | Dari | Area yang diklik | Ke |
|----|------|------------------|----|
| 11 | D09 Dashboard perusahaan | menu samping "Pasang lowongan" | D10 Pasang lowongan |
| 12 | D09 / D10 | menu samping "Pelamar" | D11 Pelamar |
| 13 | D10 / D11 | menu samping "Ringkasan" | D09 Dashboard perusahaan |
| 14 | D12 Admin ringkasan | menu samping "Moderasi lowongan" | D13 Admin moderasi |
| 15 | D13 Admin moderasi | menu samping "Ringkasan" | D12 Admin ringkasan |

**Mobile**

| No | Dari | Area yang diklik | Ke |
|----|------|------------------|----|
| 16 | M01 Beranda | tombol "Cari lowongan" | M02 Daftar lowongan |
| 17 | M02 Daftar lowongan | kotak transparan di atas kartu lowongan | M03 Detail lowongan |
| 18 | M03 Detail lowongan | kotak transparan di bagian bawah dialog ("Lamar sekarang") | M04 Form lamaran |
| 19 | M03 / M04 | tombol ✕ | M01 Beranda |

**Titik awal alur.** Klik kanvas kosong. Di bagian *Flows*, tekan **+** untuk membuat alur berikut:
- Flow "Pencari kerja", mulai dari **D01 Beranda**
- Flow "Perusahaan", mulai dari **D09 Dashboard perusahaan**
- Flow "Admin", mulai dari **D12 Admin ringkasan**
- Flow "Mobile", mulai dari **M01 Beranda**

Untuk frame mobile, pilih *Device*: **iPhone 14** (390 × 844).

**Uji alur.** Tekan **Present** (ikon ▶ di kanan atas), lalu jalankan alur 1 → 4 → 6 → 7 → 8.

## 5. Bagikan ke dosen
Tekan **Share**, atur *Anyone with the link* menjadi **can view**, lalu salin tautannya.
Untuk tautan prototype: tekan ▶, lalu **Share prototype**.
