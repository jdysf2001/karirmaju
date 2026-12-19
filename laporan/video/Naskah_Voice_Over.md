# Naskah Voice Over — Video Pengenalan KarirMaju

Suara: Microsoft Edge neural TTS id-ID-ArdiNeural · Musik: instrumental prosedural (dibuat sendiri, bebas hak cipta) · Sumber data: BPS, rilis 5 November 2025 (TPT Agustus 2025 = 4,85%).

## Scene 1 — Opening & Branding

Selamat datang di KarirMaju, portal informasi lowongan kerja bagi lulusan baru D3 dan S1, yang dirancang untuk membantu Anda menemukan pekerjaan yang sesuai dengan jurusan.

## Scene 2 — Background & Purpose

Menurut Badan Pusat Statistik, tingkat pengangguran terbuka Indonesia pada Agustus 2025 mencapai 4,85%. Bagi lulusan baru, tantangannya semakin terasa. Informasi lowongan tersebar di banyak tempat, syarat jurusan dan IPK sering tidak jelas, dan status lamaran sulit dipantau. KarirMaju hadir untuk menjawab masalah tersebut. Lowongan dari perusahaan terverifikasi dihimpun dalam satu tempat, syaratnya ditampilkan secara terstruktur, dan lamaran dapat dikirim serta dipantau langsung di dalam website. Platform ini mendukung SDG 8, yaitu pekerjaan layak dan pertumbuhan ekonomi.

## Scene 3 — Website Introduction & Walkthrough

Mari kita lihat website KarirMaju secara langsung. Halaman utama menampilkan ajakan untuk mencari lowongan, ringkasan jumlah lowongan, dan lowongan pilihan. Di bawahnya terdapat daftar perusahaan yang sedang merekrut. Pada bagian lowongan, pengguna dapat mencari dengan kata kunci, serta menyaring berdasarkan lokasi, jurusan, tingkat pengalaman, dan kategori. Setiap kartu lowongan menampilkan gaji, IPK minimal, dan jurusan yang diterima. Ketika kartu diklik, detail lowongan muncul dengan tab deskripsi, persyaratan, skill, dan benefit. Website juga menyediakan tips karier dan tanya jawab. Untuk melamar, pengguna masuk melalui halaman login, atau mendaftar akun baru sebagai pencari kerja maupun perusahaan.

## Scene 4 — System Architecture

Dari sisi teknis, KarirMaju dibangun sebagai aplikasi web tanpa server sendiri. Pada lapisan presentasi, antarmuka dibuat dengan HTML, CSS, dan JavaScript, lalu dilayani melalui Firebase Hosting dengan koneksi HTTPS. Lapisan aplikasi berjalan di browser. Satu modul data mengatur proses bisnis seperti pencarian, lamaran, dan moderasi, serta memanggil Firebase Authentication untuk login. Data disimpan di Cloud Firestore dan diperbarui secara realtime, sementara setiap baca dan tulis diperiksa oleh Security Rules berdasarkan peran pengguna. Layanan eksternal yang digunakan hanyalah Google Fonts untuk tipografi, dan CDN Firebase untuk memuat SDK.

## Scene 5 — Use Case Diagram

Interaksi pengguna digambarkan melalui use case diagram, dengan empat aktor. Pengunjung dapat mencari lowongan, melihat detail lowongan dan profil perusahaan, membaca tips karier, serta melakukan registrasi. Pencari kerja mewarisi semua kemampuan pengunjung, ditambah login, mengelola profil jurusan dan IPK, menyimpan lowongan, mengirim lamaran, serta melacak status lamaran. Mengirim lamaran merupakan perluasan dari melihat detail lowongan. Perusahaan dapat mengelola lowongan, memproses pelamar, dan mengubah profil perusahaan. Admin memoderasi lowongan, memverifikasi perusahaan, serta mengelola pengguna, data master, dan tips karier.

## Scene 6 — Demonstrasi Alur Penggunaan

Sekarang, mari kita simulasikan alur penggunaan. Seorang lulusan Teknik Informatika membuka KarirMaju dan masuk ke akunnya. Ia menyaring lowongan sesuai jurusannya, lalu membuka detail lowongan yang menarik. Setelah menekan tombol lamar, ia mengisi nomor telepon dan surat lamaran, kemudian mengirimkannya. Sistem menyimpan lamaran tersebut dan menampilkannya di menu Lamaran saya. Di sisi lain, perusahaan langsung melihat pelamar baru di dashboard dan dapat memperbarui statusnya.

## Scene 7 — Closing & Call to Action

KarirMaju. Informasi kerja yang jelas, untuk langkah karier pertama Anda. Kunjungi dan coba sekarang di karirmaju.web.app.

