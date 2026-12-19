/* =========================================================
   KarirMaju — Lapisan data bersama
   Dipakai oleh index.html, perusahaan.html, admin.html, setup.html.

   Dua mode, dipilih otomatis dari js/firebase-config.js:
     • firebase → Firebase Authentication + Cloud Firestore (realtime)
     • lokal    → localStorage browser (bila firebaseConfig kosong)
   Halaman membaca data secara sinkron dari cache (DB.me(), DB.job(), …)
   setelah DB.ready selesai, dan mendengarkan DB.onChange untuk
   perubahan dari pengguna atau tab lain.

   Koleksi Firestore:
     users/{uid} · companies/{id} · jobs/{id} · saved/{uid} · tips/{id} · meta/master

   Role:
     guest    → pengunjung (tanpa akun)
     seeker   → pencari kerja
     company  → perusahaan (rekruter)
     admin    → admin KarirMaju
   ========================================================= */
(function (global) {
  'use strict';

  const KEY = 'km_db_v2';
  const SESSION_KEY = 'km_uid';
  const DAY = 86400000;
  const iso = days => new Date(Date.now() + days * DAY).toISOString();

  /* ---------- Data awal (seed) ---------- */
  function seed() {
    const companies = [
      { id:'arunika', name:'PT Arunika Teknologi Nusantara', city:'Jakarta Selatan', industry:'Teknologi',
        tagline:'Aplikasi kasir & stok untuk UMKM', size:'51–200 karyawan', founded:2018, color:'#4f46e5',
        about:'Arunika membangun aplikasi kasir, stok, dan laporan keuangan sederhana untuk lebih dari 40.000 UMKM di Indonesia. Tim produk kami kecil, lincah, dan terbiasa membimbing talenta baru.' },
      { id:'kasira', name:'PT Kasira Finansial Indonesia', city:'Jakarta Pusat', industry:'Fintech',
        tagline:'Pembayaran digital & modal usaha', size:'201–500 karyawan', founded:2017, color:'#0f766e',
        about:'Kasira menyediakan pembayaran QR, dompet usaha, dan pembiayaan modal kerja untuk pedagang kecil. Kami percaya akses keuangan yang adil membuka lapangan kerja baru.' },
      { id:'belanjaku', name:'PT Belanjaku Niaga Indonesia', city:'Bandung', industry:'E-commerce',
        tagline:'Marketplace produk lokal', size:'201–500 karyawan', founded:2016, color:'#e11d48',
        about:'Belanjaku adalah marketplace yang fokus pada produk lokal, dari fesyen hingga kerajinan. Kami membantu ribuan penjual daerah menjangkau pembeli di seluruh Indonesia.' },
      { id:'senja', name:'PT Kopi Senja Nusantara', city:'Surabaya', industry:'F&B Retail',
        tagline:'Jaringan kedai kopi lokal', size:'1.000+ karyawan', founded:2015, color:'#b45309',
        about:'Kopi Senja mengelola lebih dari 120 gerai kopi di Jawa dan Bali, bekerja sama langsung dengan petani kopi lokal. Program trainee kami sudah meluluskan 300+ kepala gerai.' },
      { id:'lintas', name:'PT Lintas Kirim Logistik', city:'Tangerang', industry:'Logistik',
        tagline:'Pengiriman & gudang e-commerce', size:'501–1.000 karyawan', founded:2014, color:'#0369a1',
        about:'Lintas Kirim melayani pengiriman paket dan pergudangan untuk ratusan toko online, dengan 18 gudang dan 60 titik transit. Kami terus berinvestasi pada teknologi rute dan data.' }
    ].map((c, i) => ({ ...c, website:'', verified:true, status:'active', createdAt: iso(-90 + i * 5) }));

    // Benefit umum per perusahaan + benefit khusus per lowongan
    const BEN = {
      arunika:   ['BPJS Kesehatan & Ketenagakerjaan', 'Asuransi kesehatan swasta', 'Laptop kerja', 'Hybrid 3 hari WFO', 'Anggaran belajar Rp3 jt/tahun'],
      kasira:    ['BPJS Kesehatan & Ketenagakerjaan', 'Asuransi kesehatan keluarga', 'Bonus kinerja tahunan', 'Makan siang di kantor', 'Program mentoring 6 bulan'],
      belanjaku: ['BPJS Kesehatan & Ketenagakerjaan', 'THR & bonus tahunan', 'Voucher belanja bulanan', 'Jam kerja fleksibel', 'Kelas pengembangan diri'],
      senja:     ['BPJS Kesehatan & Ketenagakerjaan', 'Jenjang karier jelas', 'Minuman gratis tiap shift', 'Tunjangan transport', 'Diskon karyawan 50%'],
      lintas:    ['BPJS Kesehatan & Ketenagakerjaan', 'Tunjangan makan & transport', 'Lembur dibayar', 'Mess untuk luar kota', 'Pelatihan bersertifikat']
    };

    const J = o => ({
      featured:false, rejectReason:'', status:'active', level:'Fresh graduate',
      views: 30 + ((o.id * 37) % 170), applyClicks: 4 + ((o.id * 13) % 38),
      ...o,
      postedAt: iso(-o.posted), closesAt: iso(o.closes),
      benefits: [...(o.benefits || []), ...BEN[o.companyId]].slice(0, 6),
      applyUrl: ''
    });

    const TI = ['Teknik Informatika','Sistem Informasi','Ilmu Komputer'];
    const jobs = [
      /* ---------- Arunika (teknologi) ---------- */
      J({ id:101, companyId:'arunika', title:'Junior Frontend Developer', city:'Jakarta Selatan', mode:'Hybrid', kategori:'IT', gajiMin:7, gajiMax:10, ipk:3.00, jurusan:TI, posted:1, closes:28, featured:true,
        desc:'Membangun tampilan aplikasi kasir berbasis web yang dipakai ribuan UMKM setiap hari. Kamu bekerja bersama desainer dan backend engineer untuk merilis fitur baru setiap dua minggu.',
        syarat:['S1/D3 Teknik Informatika, Sistem Informasi, atau sejenis','Memahami HTML, CSS, dan JavaScript modern','Pernah membuat proyek web (tugas kuliah, magang, atau pribadi)','Terbiasa memakai Git','Mau menerima masukan code review'],
        skills:['JavaScript','React','HTML & CSS','Git','REST API'], benefits:['Mentor senior khusus 3 bulan pertama'] }),
      J({ id:102, companyId:'arunika', title:'Junior Backend Developer', city:'Jakarta Selatan', mode:'Hybrid', kategori:'IT', gajiMin:7.5, gajiMax:11, ipk:3.00, jurusan:TI, posted:3, closes:30,
        desc:'Merancang dan merawat API untuk transaksi, stok, dan laporan penjualan. Kamu ikut menjaga performa sistem yang melayani jutaan transaksi per bulan.',
        syarat:['S1 Teknik Informatika, Ilmu Komputer, atau sejenis','Memahami dasar basis data relasional dan SQL','Pernah membuat REST API dengan Node.js, Go, atau PHP','Memahami konsep autentikasi dan keamanan dasar'],
        skills:['Node.js','SQL','REST API','Docker','Git'] }),
      J({ id:103, companyId:'arunika', title:'QA Engineer Intern', city:'Jakarta Selatan', mode:'Remote', kategori:'IT', level:'Magang', gajiMin:3, gajiMax:4, ipk:2.90, jurusan:TI, posted:5, closes:18,
        desc:'Menguji fitur aplikasi web dan Android sebelum rilis, menulis kasus uji, dan melaporkan bug dengan jelas ke tim pengembang. Magang 6 bulan dengan peluang diangkat.',
        syarat:['Mahasiswa tingkat akhir atau lulusan baru TI/SI','Teliti dan sistematis','Memahami alur pengembangan perangkat lunak','Bersedia magang penuh waktu 6 bulan'],
        skills:['Manual Testing','Test Case','Bug Reporting','Postman'], benefits:['Uang saku bulanan','Sertifikat magang'] }),
      J({ id:104, companyId:'arunika', title:'UI/UX Designer Junior', city:'Jakarta Selatan', mode:'Hybrid', kategori:'Desain', gajiMin:6, gajiMax:8.5, ipk:3.00, jurusan:['DKV','Teknik Informatika','Sistem Informasi'], posted:2, closes:25,
        desc:'Merancang alur dan tampilan aplikasi yang mudah dipahami pemilik warung dan toko. Kamu akan melakukan riset langsung ke pengguna dan menguji prototipe.',
        syarat:['S1 DKV, Informatika, atau sejenis','Memiliki portofolio desain aplikasi atau web','Mahir Figma','Mampu menjelaskan alasan di balik keputusan desain'],
        skills:['Figma','User Research','Wireframing','Prototyping','Design System'] }),
      J({ id:105, companyId:'arunika', title:'Data Analyst Trainee', city:'Jakarta Selatan', mode:'Hybrid', kategori:'Data', level:'Management Trainee', gajiMin:7, gajiMax:9.5, ipk:3.25, jurusan:['Statistika','Matematika','Sistem Informasi','Teknik Informatika'], posted:0, closes:35,
        desc:'Program trainee 12 bulan untuk mengolah data transaksi UMKM menjadi dasbor dan rekomendasi bisnis. Kamu dirotasi ke tim produk, pemasaran, dan keuangan.',
        syarat:['S1 Statistika, Matematika, SI, atau Informatika','IPK minimal 3,25','Memahami SQL dan statistik dasar','Mampu menyajikan temuan dengan bahasa sederhana'],
        skills:['SQL','Excel / Spreadsheet','Python','Looker Studio','Statistik'] }),
      J({ id:106, companyId:'arunika', title:'Technical Support Associate', city:'Jakarta Selatan', mode:'On-site', kategori:'Operasional', gajiMin:5, gajiMax:6.5, ipk:2.75, jurusan:['Teknik Informatika','Sistem Informasi','Manajemen'], posted:0, closes:30, status:'pending', views:0, applyClicks:0,
        desc:'Membantu pengguna menyelesaikan kendala aplikasi lewat chat dan telepon, serta mencatat masukan untuk tim produk.',
        syarat:['D3/S1 semua jurusan, diutamakan TI/SI','Komunikatif dan sabar','Bersedia bekerja dengan sistem shift'],
        skills:['Komunikasi','Troubleshooting','Customer Service','Google Workspace'] }),

      /* ---------- Kasira (fintech) ---------- */
      J({ id:107, companyId:'kasira', title:'Risk Analyst Trainee', city:'Jakarta Pusat', mode:'Hybrid', kategori:'Keuangan', level:'Management Trainee', gajiMin:7, gajiMax:9, ipk:3.25, jurusan:['Akuntansi','Manajemen','Ekonomi','Statistika'], posted:1, closes:30, featured:true,
        desc:'Menilai kelayakan pembiayaan modal usaha bagi pedagang kecil dengan data transaksi dan wawancara. Program 12 bulan dengan pelatihan analisis kredit bersertifikat.',
        syarat:['S1 Akuntansi, Manajemen, Ekonomi, atau Statistika','IPK minimal 3,25','Mampu membaca laporan keuangan sederhana','Teliti dan berintegritas'],
        skills:['Analisis Kredit','Excel','Laporan Keuangan','Berpikir Kritis'], benefits:['Sertifikasi manajemen risiko'] }),
      J({ id:108, companyId:'kasira', title:'Staf Akuntansi Junior', city:'Jakarta Pusat', mode:'On-site', kategori:'Keuangan', gajiMin:5.5, gajiMax:7, ipk:3.00, jurusan:['Akuntansi'], posted:4, closes:21,
        desc:'Mencatat jurnal harian, melakukan rekonsiliasi rekening, dan membantu penyusunan laporan keuangan bulanan.',
        syarat:['S1/D3 Akuntansi','Memahami siklus akuntansi dan PSAK dasar','Mahir Microsoft Excel','Teliti dan tepat waktu'],
        skills:['Akuntansi','Excel','Rekonsiliasi Bank','Jurnal Umum'] }),
      J({ id:109, companyId:'kasira', title:'Legal & Compliance Officer Junior', city:'Jakarta Pusat', mode:'Hybrid', kategori:'Administrasi', gajiMin:6, gajiMax:8, ipk:3.00, jurusan:['Hukum'], posted:6, closes:24,
        desc:'Membantu meninjau kontrak kerja sama, memantau kepatuhan terhadap regulasi keuangan, dan menyiapkan dokumen untuk regulator.',
        syarat:['S1 Hukum','Tertarik pada hukum bisnis dan teknologi finansial','Mampu menulis dokumen hukum dengan rapi','Bahasa Inggris pasif'],
        skills:['Legal Drafting','Riset Regulasi','Review Kontrak','Bahasa Inggris'] }),
      J({ id:110, companyId:'kasira', title:'Collection Officer (Desk)', city:'Jakarta Pusat', mode:'On-site', kategori:'Operasional', gajiMin:5, gajiMax:6, ipk:2.75, jurusan:['Manajemen','Ekonomi','Hukum','Administrasi Bisnis'], posted:2, closes:14,
        desc:'Menghubungi mitra pedagang yang terlambat membayar cicilan, mencari solusi pembayaran, dan mencatat hasilnya dengan rapi.',
        syarat:['D3/S1 semua jurusan bisnis','Komunikatif, sopan, dan tegas','Target-oriented','Bersedia bekerja di kantor'],
        skills:['Negosiasi','Komunikasi','CRM','Excel'], benefits:['Insentif bulanan'] }),
      J({ id:111, companyId:'kasira', title:'Mobile Developer Junior (Flutter)', city:'Jakarta Pusat', mode:'Hybrid', kategori:'IT', gajiMin:8, gajiMax:12, ipk:3.00, jurusan:TI, posted:3, closes:32,
        desc:'Mengembangkan aplikasi pembayaran untuk pedagang di Android dan iOS. Kamu bekerja di tim lintas fungsi bersama product manager dan QA.',
        syarat:['S1 Informatika atau sejenis','Pernah membuat aplikasi mobile dengan Flutter atau Kotlin','Memahami state management dan konsumsi API','Peduli pada keamanan data pengguna'],
        skills:['Flutter','Dart','REST API','Git','Firebase'] }),
      J({ id:112, companyId:'kasira', title:'Product Marketing Intern', city:'Jakarta Pusat', mode:'Hybrid', kategori:'Marketing', level:'Magang', gajiMin:3, gajiMax:4, ipk:3.00, jurusan:['Ilmu Komunikasi','Manajemen'], posted:5, closes:16,
        desc:'Membantu menyusun materi edukasi produk untuk pedagang, mengelola kampanye kecil, dan menganalisis hasilnya.',
        syarat:['Mahasiswa tingkat akhir/lulusan Komunikasi atau Manajemen','Mampu menulis dengan jelas','Aktif di media sosial','Magang minimal 4 bulan'],
        skills:['Copywriting','Canva','Riset Pasar','Media Sosial'], benefits:['Uang saku bulanan'] }),

      /* ---------- Belanjaku (e-commerce) ---------- */
      J({ id:113, companyId:'belanjaku', title:'Category Associate', city:'Bandung', mode:'On-site', kategori:'Marketing', gajiMin:5.5, gajiMax:7, ipk:3.00, jurusan:['Manajemen','Administrasi Bisnis','Ekonomi'], posted:2, closes:22,
        desc:'Mengelola satu kategori produk lokal: memilih penjual, menyusun promo, dan memantau penjualan mingguan.',
        syarat:['S1 Manajemen, Administrasi Bisnis, atau Ekonomi','Suka menganalisis angka penjualan','Komunikatif dengan mitra penjual','Mahir spreadsheet'],
        skills:['Analisis Penjualan','Excel','Negosiasi','Manajemen Promo'] }),
      J({ id:114, companyId:'belanjaku', title:'Digital Marketing Specialist Junior', city:'Bandung', mode:'Hybrid', kategori:'Marketing', gajiMin:6, gajiMax:8, ipk:3.00, jurusan:['Ilmu Komunikasi','Manajemen'], posted:1, closes:26,
        desc:'Menjalankan iklan di media sosial dan mesin pencari, menguji materi iklan, dan melaporkan hasil kampanye.',
        syarat:['S1 Komunikasi, Manajemen, atau sejenis','Memahami dasar Meta Ads atau Google Ads','Terbiasa membaca data kampanye','Kreatif dan rapi'],
        skills:['Meta Ads','Google Ads','Google Analytics','Copywriting','A/B Testing'] }),
      J({ id:115, companyId:'belanjaku', title:'Graphic Designer Junior', city:'Bandung', mode:'On-site', kategori:'Desain', gajiMin:5, gajiMax:6.5, ipk:2.90, jurusan:['DKV'], posted:7, closes:15,
        desc:'Membuat banner promo, konten media sosial, dan materi kampanye musiman untuk aplikasi dan situs.',
        syarat:['S1/D3 DKV','Memiliki portofolio','Mahir Adobe Illustrator/Photoshop atau Figma','Mampu bekerja dengan tenggat ketat'],
        skills:['Adobe Illustrator','Photoshop','Figma','Tipografi','Layout'] }),
      J({ id:116, companyId:'belanjaku', title:'Business Intelligence Analyst', city:'Bandung', mode:'Hybrid', kategori:'Data', gajiMin:7, gajiMax:9.5, ipk:3.20, jurusan:['Statistika','Sistem Informasi','Teknik Informatika','Matematika'], posted:4, closes:29,
        desc:'Membangun dasbor penjualan dan perilaku pembeli, serta membantu tim bisnis mengambil keputusan berbasis data.',
        syarat:['S1 Statistika, SI, Informatika, atau Matematika','Menguasai SQL','Pernah memakai Tableau, Power BI, atau Looker Studio','Mampu bercerita dengan data'],
        skills:['SQL','Power BI','Python','Statistik','Data Storytelling'] }),
      J({ id:117, companyId:'belanjaku', title:'Seller Operations Associate', city:'Bandung', mode:'On-site', kategori:'Operasional', gajiMin:5, gajiMax:6, ipk:2.75, jurusan:['Manajemen','Administrasi Bisnis','Teknik Industri'], posted:3, closes:20,
        desc:'Mendampingi penjual baru dari pendaftaran hingga transaksi pertama, serta menyelesaikan kendala operasional mereka.',
        syarat:['D3/S1 Manajemen, Administrasi Bisnis, atau Teknik Industri','Senang membantu orang lain','Mampu bekerja dengan target','Teliti dalam administrasi'],
        skills:['Onboarding','Komunikasi','Problem Solving','Spreadsheet'] }),
      J({ id:118, companyId:'belanjaku', title:'Content Writer Intern', city:'Bandung', mode:'Remote', kategori:'Marketing', level:'Magang', gajiMin:2.5, gajiMax:3.5, ipk:2.75, jurusan:['Ilmu Komunikasi','Sastra Inggris'], posted:8, closes:12,
        desc:'Menulis artikel blog, deskripsi produk, dan naskah video pendek tentang produk lokal pilihan.',
        syarat:['Mahasiswa tingkat akhir/lulusan Komunikasi atau Sastra','Memiliki contoh tulisan','Memahami dasar SEO','Magang 4–6 bulan'],
        skills:['Copywriting','SEO','Riset Konten','Bahasa Indonesia baku'], benefits:['Uang saku bulanan'] }),

      /* ---------- Kopi Senja (F&B retail) ---------- */
      J({ id:119, companyId:'senja', title:'Management Trainee – Store Operations', city:'Surabaya', mode:'On-site', kategori:'Operasional', level:'Management Trainee', gajiMin:6.5, gajiMax:8.5, ipk:3.00, jurusan:['Manajemen','Teknologi Pangan','Teknik Industri','Ekonomi'], posted:2, closes:34,
        desc:'Program 12 bulan untuk menjadi kepala gerai: belajar operasional, keuangan gerai, dan memimpin tim barista.',
        syarat:['S1 semua jurusan, diutamakan Manajemen/Teknologi Pangan','Aktif berorganisasi','Bersedia ditempatkan di Jawa dan Bali','Siap bekerja di akhir pekan'],
        skills:['Kepemimpinan','Manajemen Operasional','Pelayanan Pelanggan','Analisis Penjualan'], benefits:['Penempatan dengan mess'] }),
      J({ id:120, companyId:'senja', title:'Supply Chain Planner Junior', city:'Surabaya', mode:'On-site', kategori:'Operasional', gajiMin:6, gajiMax:8, ipk:3.00, jurusan:['Teknik Industri','Manajemen'], posted:5, closes:27,
        desc:'Merencanakan kebutuhan biji kopi, susu, dan kemasan untuk 120 gerai agar stok tidak kurang maupun berlebih.',
        syarat:['S1 Teknik Industri atau Manajemen','Memahami dasar perencanaan persediaan','Mahir Excel','Analitis dan teliti'],
        skills:['Inventory Planning','Excel','Forecasting','Koordinasi Pemasok'] }),
      J({ id:121, companyId:'senja', title:'HR Generalist Junior', city:'Surabaya', mode:'On-site', kategori:'SDM', gajiMin:5.5, gajiMax:7, ipk:3.00, jurusan:['Psikologi','Manajemen'], posted:3, closes:23,
        desc:'Mengurus rekrutmen barista, administrasi karyawan, dan program pelatihan untuk tim gerai.',
        syarat:['S1 Psikologi atau Manajemen SDM','Memahami dasar UU Ketenagakerjaan','Komunikatif dan dapat dipercaya','Bersedia sesekali kunjungan ke gerai'],
        skills:['Rekrutmen','Administrasi SDM','Komunikasi','Excel'] }),
      J({ id:122, companyId:'senja', title:'Quality Control Staff (Food Safety)', city:'Surabaya', mode:'On-site', kategori:'Operasional', gajiMin:5, gajiMax:6.5, ipk:2.90, jurusan:['Teknologi Pangan'], posted:6, closes:19,
        desc:'Memastikan bahan baku dan minuman memenuhi standar keamanan pangan, serta mengaudit kebersihan gerai.',
        syarat:['S1/D3 Teknologi Pangan','Memahami HACCP atau keamanan pangan dasar','Teliti dan disiplin','Bersedia bekerja shift'],
        skills:['HACCP','Uji Mutu','Audit Kebersihan','Dokumentasi'] }),
      J({ id:123, companyId:'senja', title:'Social Media Specialist', city:'Surabaya', mode:'Hybrid', kategori:'Marketing', gajiMin:5.5, gajiMax:7, ipk:2.90, jurusan:['Ilmu Komunikasi','DKV'], posted:1, closes:21,
        desc:'Mengelola Instagram dan TikTok Kopi Senja, membuat kalender konten, dan berinteraksi dengan komunitas pelanggan.',
        syarat:['S1 Komunikasi, DKV, atau sejenis','Memiliki portofolio konten','Mampu membuat video pendek','Paham tren media sosial'],
        skills:['Content Planning','Video Editing','Copywriting','Instagram & TikTok'] }),
      J({ id:124, companyId:'senja', title:'Finance & Tax Staff', city:'Surabaya', mode:'On-site', kategori:'Keuangan', gajiMin:5.5, gajiMax:7, ipk:3.00, jurusan:['Akuntansi','Perpajakan'], posted:0, closes:28, status:'pending', views:0, applyClicks:0,
        desc:'Mengelola laporan keuangan gerai dan menyiapkan pelaporan pajak bulanan perusahaan.',
        syarat:['S1/D3 Akuntansi atau Perpajakan','Memahami PPh 21, PPh 23, dan PPN','Mahir Excel','Brevet A/B menjadi nilai tambah'],
        skills:['Perpajakan','Akuntansi','e-Faktur','Excel'] }),

      /* ---------- Lintas Kirim (logistik) ---------- */
      J({ id:125, companyId:'lintas', title:'Logistics Management Trainee', city:'Tangerang', mode:'On-site', kategori:'Operasional', level:'Management Trainee', gajiMin:6.5, gajiMax:8.5, ipk:3.00, jurusan:['Teknik Industri','Manajemen'], posted:1, closes:33, featured:true,
        desc:'Program 12 bulan dengan rotasi ke gudang, transportasi, dan layanan pelanggan, disiapkan menjadi supervisor operasional.',
        syarat:['S1 Teknik Industri atau Manajemen','IPK minimal 3,00','Bersedia ditempatkan di seluruh Indonesia','Siap bekerja di lapangan'],
        skills:['Manajemen Logistik','Kepemimpinan','Problem Solving','Excel'], benefits:['Tunjangan penempatan'] }),
      J({ id:126, companyId:'lintas', title:'Warehouse Admin', city:'Tangerang', mode:'On-site', kategori:'Administrasi', gajiMin:4.8, gajiMax:5.8, ipk:2.75, jurusan:['Administrasi Bisnis','Manajemen'], posted:4, closes:16,
        desc:'Mencatat barang masuk dan keluar, mencocokkan dokumen pengiriman, dan membuat laporan stok harian.',
        syarat:['D3/S1 Administrasi Bisnis atau Manajemen','Mahir Microsoft Excel','Teliti dan rapi','Bersedia bekerja shift'],
        skills:['Administrasi','Excel','Stock Opname','WMS'] }),
      J({ id:127, companyId:'lintas', title:'Data Engineer Junior', city:'Tangerang', mode:'Hybrid', kategori:'Data', gajiMin:8, gajiMax:11, ipk:3.00, jurusan:TI, posted:2, closes:31,
        desc:'Membangun pipeline data pengiriman dari ribuan kurir agar tim operasional bisa memantau performa secara real-time.',
        syarat:['S1 Informatika atau sejenis','Menguasai SQL dan Python','Memahami konsep ETL','Tertarik pada data skala besar'],
        skills:['Python','SQL','ETL','BigQuery','Airflow'] }),
      J({ id:128, companyId:'lintas', title:'Customer Service Associate', city:'Tangerang', mode:'On-site', kategori:'Operasional', gajiMin:4.8, gajiMax:5.8, ipk:2.75, jurusan:['Ilmu Komunikasi','Manajemen','Administrasi Bisnis'], posted:3, closes:14,
        desc:'Menjawab pertanyaan pelanggan dan penjual tentang status paket lewat chat, email, dan telepon.',
        syarat:['D3/S1 semua jurusan','Komunikatif dan ramah','Mampu mengetik cepat','Bersedia bekerja shift'],
        skills:['Customer Service','Komunikasi Tertulis','Ticketing System','Empati'] }),
      J({ id:129, companyId:'lintas', title:'Recruitment Officer', city:'Tangerang', mode:'On-site', kategori:'SDM', gajiMin:5, gajiMax:6.5, ipk:3.00, jurusan:['Psikologi','Manajemen'], posted:5, closes:22,
        desc:'Merekrut kurir, staf gudang, dan admin dalam jumlah besar: memasang lowongan, menyaring kandidat, dan menjadwalkan wawancara.',
        syarat:['S1 Psikologi atau Manajemen SDM','Memahami teknik wawancara','Terorganisir dan cepat','Bersedia mengunjungi gudang'],
        skills:['Rekrutmen Massal','Interviewing','Psikotes Dasar','Excel'] }),
      J({ id:130, companyId:'lintas', title:'Fleet Operations Analyst', city:'Tangerang', mode:'Hybrid', kategori:'Data', gajiMin:6.5, gajiMax:8.5, ipk:3.00, jurusan:['Teknik Industri','Statistika'], posted:6, closes:26,
        desc:'Menganalisis rute dan pemakaian armada untuk menekan biaya kirim dan mempercepat waktu tiba paket.',
        syarat:['S1 Teknik Industri atau Statistika','Mahir Excel dan dasar SQL','Memahami optimasi rute menjadi nilai tambah','Analitis'],
        skills:['Excel','SQL','Optimasi Rute','Dashboard'] })
    ];

    const users = [
      { id:'u-admin', role:'admin', name:'Admin KarirMaju', email:'admin@karirmaju.id', status:'active', createdAt: iso(-90) },
      { id:'u-seeker', role:'seeker', name:'Budi Santoso', email:'budi@contoh.com', jurusan:'Teknik Informatika', ipk:3.40, status:'active', createdAt: iso(-20) },
      { id:'u-seeker2', role:'seeker', name:'Sari Wulandari', email:'sari@contoh.com', jurusan:'Akuntansi', ipk:3.10, status:'active', createdAt: iso(-12) },
      { id:'u-seeker3', role:'seeker', name:'Dimas Pratama', email:'dimas@contoh.com', jurusan:'', ipk:null, status:'active', createdAt: iso(-3) },
      { id:'u-c1', role:'company', name:'Nadia Prameswari', email:'arunika@karirmaju.id', companyId:'arunika', status:'active', createdAt: iso(-58) }
    ];

    const tips = [
      { id:'t1', title:'3 hal agar CV lolos sistem penyaring otomatis (ATS)', read:'3 menit', cta:'Baca tips CV', published:true,
        lead:'Gunakan kata kunci dari deskripsi lowongan dan format yang mudah dibaca mesin.',
        body:`<p>Banyak perusahaan memakai Applicant Tracking System (ATS) untuk menyaring CV sebelum dibaca manusia. Tiga langkah ini membantu CV-mu tetap terbaca.</p>
<h3>1. Pakai kata kunci dari lowongan</h3>
<p>Salin istilah penting dari bagian persyaratan, misalnya “Microsoft Excel”, “SQL”, atau “siklus akuntansi”, lalu tulis di bagian keahlian dan pengalaman yang benar-benar relevan.</p>
<h3>2. Format sederhana, satu kolom</h3>
<ul><li>Hindari tabel, kolom ganda, dan teks di dalam gambar.</li><li>Gunakan judul bagian standar: Pendidikan, Pengalaman, Keahlian.</li><li>Simpan sebagai PDF berbasis teks, bukan hasil pindai.</li></ul>
<h3>3. Nama file dan kontak yang jelas</h3>
<p>Beri nama file seperti <em>CV_NamaLengkap_Posisi.pdf</em> dan pastikan email serta nomor telepon ada di bagian atas.</p>
<p class="callout">Tips cepat: sesuaikan sedikit CV untuk setiap lowongan. Lima menit penyesuaian sering lebih berpengaruh daripada desain yang menarik.</p>` },
      { id:'t2', title:'Cara menampilkan proyek dan repositori kode di CV', read:'4 menit', cta:'Baca tips CV', published:true,
        lead:'Tulis apa yang kamu bangun, teknologinya, dan hasilnya, lalu sertakan tautan repositori.',
        body:`<p>Untuk fresh graduate, proyek adalah bukti kemampuan yang paling kuat. Tulis setiap proyek dengan pola singkat berikut.</p>
<h3>Pola tiga baris</h3>
<ol><li><strong>Apa</strong> yang kamu bangun dan untuk siapa.</li><li><strong>Teknologi</strong> yang dipakai, misalnya HTML, CSS, JavaScript, PHP, atau Firebase.</li><li><strong>Hasil</strong> yang terukur, misalnya “dipakai 40 mahasiswa” atau “waktu muat turun 50%”.</li></ol>
<h3>Rapikan repositorimu</h3>
<ul><li>Tambahkan README berisi deskripsi, tangkapan layar, dan cara menjalankan.</li><li>Sematkan 2–3 repositori terbaik di profil.</li><li>Jika ada, sertakan tautan demo yang bisa dibuka langsung.</li></ul>
<p class="callout">Proyek tugas kuliah tetap layak dicantumkan, asalkan kamu bisa menjelaskan bagian yang kamu kerjakan sendiri.</p>` },
      { id:'t3', title:'Menjawab “ceritakan tentang dirimu” dengan struktur singkat', read:'3 menit', cta:'Baca tips wawancara', published:true,
        lead:'Mulai dari latar belakang, lalu pengalaman yang relevan, dan tutup dengan alasan kamu melamar.',
        body:`<p>Pertanyaan pembuka ini menentukan kesan pertama. Jawaban yang baik berdurasi 60–90 detik dan mengikuti tiga bagian.</p>
<h3>1. Latar belakang (masa lalu)</h3>
<p>Sebutkan jurusan, kampus, dan satu hal yang membuatmu tertarik pada bidang ini.</p>
<h3>2. Pengalaman relevan (masa kini)</h3>
<p>Pilih satu atau dua pengalaman, seperti magang, proyek, atau organisasi, yang paling dekat dengan posisi yang dilamar.</p>
<h3>3. Alasan melamar (masa depan)</h3>
<p>Hubungkan tujuanmu dengan perusahaan: apa yang ingin kamu pelajari dan apa yang bisa kamu berikan.</p>
<p class="callout">Latih jawabanmu dengan suara keras dua sampai tiga kali, tetapi jangan dihafal kata per kata agar tetap terdengar alami.</p>` }
    ];

    /* Lamaran contoh (mode lokal): pelamar untuk Arunika (akun demo perusahaan)
       dan satu lamaran milik Budi di perusahaan lain (status wawancara) */
    const A = (seekerUid, name, email, phone, jurusan, ipk, jobId, status, days, letter, note = '') => {
      const j = jobs.find(x => x.id === jobId), c = companies.find(x => x.id === j.companyId);
      return { id: jobId + '_' + seekerUid, jobId, companyId: j.companyId, jobTitle: j.title, companyName: c.name,
        seekerUid, name, email, phone, jurusan, ipk, cvUrl: '', letter, status, note,
        createdAt: iso(-days), updatedAt: iso(-Math.max(0, days - 1)) };
    };
    const applications = [
      A('u-seeker3', 'Dimas Pratama', 'dimas@contoh.com', '081234567801', 'Teknik Informatika', 3.21, 101, 'sent', 1,
        'Saya lulusan baru Teknik Informatika yang terbiasa membuat situs dengan HTML, CSS, dan JavaScript. Proyek akhir saya adalah sistem informasi perpustakaan berbasis web. Saya ingin belajar langsung dari tim engineering Arunika.'),
      A('u-nadia', 'Nadia Putri', 'nadia@contoh.com', '081234567802', 'Sistem Informasi', 3.48, 101, 'reviewed', 4,
        'Selama kuliah saya aktif sebagai asisten laboratorium pemrograman web dan pernah magang 3 bulan sebagai frontend developer. Saya tertarik dengan posisi ini karena ingin memperdalam pengembangan aplikasi skala besar.'),
      A('u-seeker', 'Budi Santoso', 'budi@contoh.com', '081234567800', 'Teknik Informatika', 3.40, 116, 'interview', 6,
        'Saya tertarik pada analisis data dan sudah menyelesaikan beberapa proyek visualisasi data penjualan menggunakan Python dan SQL. Saya siap belajar melalui program trainee ini.',
        'Terima kasih. Kami mengundang Anda wawancara online pada Senin pukul 10.00 WIB. Tautan akan dikirim lewat email.')
    ];

    return {
      version: 4,
      master: {
        categories: ['IT','Data','Keuangan','Marketing','Desain','Operasional','Administrasi','SDM'],
        majors: ['Administrasi Bisnis','Akuntansi','DKV','Ekonomi','Hukum','Ilmu Komputer','Ilmu Komunikasi','Manajemen','Matematika','Perpajakan','Psikologi','Sastra Inggris','Sistem Informasi','Statistika','Teknik Industri','Teknik Informatika','Teknologi Pangan'],
        levels: ['Fresh graduate','Magang','Management Trainee'],
        modes: ['On-site','Hybrid','Remote']
      },
      companies, jobs, users, tips, applications,
      saved: { 'u-seeker': [105, 116], 'u-seeker2': [107, 108] }
    };
  }

  /* =========================================================
     KONFIGURASI & STATE
     ========================================================= */
  const CFG = global.KM_FIREBASE || {};
  const SET = Object.assign({ adminEmail:'admin@karirmaju.id', showDemoAccounts:true, demoPassword:'' }, global.KM_SETTINGS || {});
  const USE_FIREBASE = !!(CFG.apiKey && CFG.projectId);
  const SDK = 'https://www.gstatic.com/firebasejs/12.6.0/';

  // Akun demo. Mode lokal: id seed. Mode Firebase: email yang dibuat setup.html.
  const DEMO = {
    seeker:  { localId:'u-seeker', email:'budi@contoh.com', name:'Budi Santoso', jurusan:'Teknik Informatika', ipk:3.40 },
    company: { localId:'u-c1', email:'arunika@karirmaju.id', name:'Nadia Prameswari', companyId:'arunika' },
    admin:   { localId:'u-admin' }
  };

  let data = null;           // cache: semua halaman membaca dari sini secara sinkron
  let meId = null;           // uid akun aktif
  const changeFns = new Set(), errorFns = new Set();
  const emit = (info = {}) => changeFns.forEach(f => { try { f(info); } catch (e) { console.error(e); } });

  /* Pesan error Firebase dalam bahasa Indonesia */
  function errMsg(e) {
    const code = (e && (e.code || e.message)) || '';
    const map = {
      'auth/api-key-not-valid': 'API key Firebase tidak valid. Periksa isi js/firebase-config.js.',
      'auth/invalid-credential': 'Email atau kata sandi salah.',
      'auth/wrong-password': 'Email atau kata sandi salah.',
      'auth/user-not-found': 'Email belum terdaftar.',
      'auth/invalid-email': 'Format email tidak valid.',
      'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
      'auth/weak-password': 'Kata sandi terlalu lemah (minimal 6 karakter).',
      'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
      'auth/network-request-failed': 'Tidak ada koneksi internet.',
      'auth/operation-not-allowed': 'Login email/kata sandi belum diaktifkan di Firebase Console.',
      'auth/unauthorized-domain': 'Domain ini belum diizinkan di Firebase Authentication → Settings → Authorized domains.',
      'permission-denied': 'Akses ditolak oleh aturan keamanan database.',
      'unavailable': 'Database sedang tidak bisa dihubungi. Periksa koneksi internet.'
    };
    for (const k in map) if (String(code).includes(k)) return map[k];
    return 'Terjadi kesalahan: ' + (e && e.message ? e.message : code);
  }
  function fail(e) { console.error('[KarirMaju]', e); const m = errMsg(e); errorFns.forEach(f => { try { f(m); } catch (_) {} }); }

  /* =========================================================
     BACKEND LOKAL (localStorage) — dipakai bila Firebase belum diisi
     ========================================================= */
  function loadLocal() {
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    if (!data || data.version !== 4) { data = seed(); persistLocal(); }
    try { meId = localStorage.getItem(SESSION_KEY); } catch (e) { meId = null; }
    return data;
  }
  function persistLocal() { if (!USE_FIREBASE) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function setLocalSession(id) { meId = id; try { id ? localStorage.setItem(SESSION_KEY, id) : localStorage.removeItem(SESSION_KEY); } catch (e) {} }
  const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* =========================================================
     BACKEND FIREBASE (Authentication + Cloud Firestore)
     Struktur koleksi:
       meta/master        → kategori, jurusan, level, mode kerja
       companies/{id}     → profil perusahaan (+ ownerUid)
       jobs/{id}          → lowongan (+ views, applyClicks, savedCount)
       users/{uid}        → profil akun & role
       saved/{uid}        → { ids: [id lowongan tersimpan] }
       tips/{id}          → artikel tips karier
     ========================================================= */
  let fb = null;
  async function ensureFirebase() {
    if (fb) return fb;
    const [A, U, F] = await Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
    ]);
    const app = A.initializeApp(CFG);
    fb = { app, auth: U.getAuth(app), db: F.initializeFirestore(app, { ignoreUndefinedProperties: true }), A, U, F };
    return fb;
  }
  const ref = (col, id) => fb.F.doc(fb.db, col, String(id));
  const write = p => p.catch(fail);              // tulis ke server; error ditampilkan sebagai toast
  const emptyData = () => ({ version:4, master: seed().master, companies:[], jobs:[], users:[], tips:[], applications:[], saved:{} });

  /* Langganan realtime, disesuaikan dengan role akun */
  let unsubs = [];
  let jobSets = {};
  const COUNTERS = ['views', 'applyClicks', 'savedCount'];
  const sig = j => JSON.stringify(Object.keys(j).filter(k => !COUNTERS.includes(k)).sort().map(k => [k, j[k]]));

  function mergeJobs() {
    const map = new Map();
    Object.values(jobSets).forEach(list => list.forEach(j => map.set(j.id, j)));
    const before = new Map(data.jobs.map(j => [j.id, sig(j)]));
    data.jobs = [...map.values()];
    // Hanya penghitung yang berubah? (mis. "dilihat" bertambah) → halaman tidak perlu digambar ulang
    return data.jobs.length === before.size && data.jobs.every(j => before.get(j.id) === sig(j));
  }

  function subscribe(user) {
    unsubs.forEach(u => u()); unsubs = []; jobSets = {};
    const { F, db } = fb;
    const role = user ? user.role : 'guest';
    const admin = role === 'admin';
    const tasks = [];
    const listen = (kind, target, onData) => tasks.push(new Promise(resolve => {
      let first = true;
      const done = () => { if (first) { first = false; resolve(); } };
      const stop = F.onSnapshot(target, snap => {
        const info = { kind, ...(onData(snap) || {}) };
        if (first) { done(); if (slowStart) emit(info); } else emit(info);
      }, err => { fail(err); done(); });
      unsubs.push(() => { stop(); done(); });   // berhenti sebelum data pertama → jangan menggantung
    }));
    const docs = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const jobDocs = snap => snap.docs.map(d => ({ ...d.data(), id: Number(d.data().id ?? d.id) }));

    listen('master', ref('meta', 'master'), s => { if (s.exists()) data.master = s.data(); });
    listen('companies', F.collection(db, 'companies'), s => { data.companies = docs(s); });
    listen('tips', admin ? F.collection(db, 'tips') : F.query(F.collection(db, 'tips'), F.where('published', '==', true)),
      s => { data.tips = docs(s); });

    const onJobs = key => s => { jobSets[key] = jobDocs(s); return { countersOnly: mergeJobs() }; };
    if (admin) listen('jobs', F.collection(db, 'jobs'), onJobs('all'));
    else {
      listen('jobs', F.query(F.collection(db, 'jobs'), F.where('status', '==', 'active')), onJobs('public'));
      if (role === 'company' && user.companyId)
        listen('jobs', F.query(F.collection(db, 'jobs'), F.where('companyId', '==', user.companyId)), onJobs('own'));
    }

    if (admin) {
      listen('users', F.collection(db, 'users'), s => { data.users = docs(s); });
      listen('saved', F.collection(db, 'saved'), s => { data.saved = Object.fromEntries(s.docs.map(d => [d.id, d.data().ids || []])); });
    }
    if (user) {
      // Profil sendiri. Role/status berubah (mis. diblokir admin) → sesi dimuat ulang.
      listen('me', ref('users', user.id), s => {
        const now = s.exists() ? { id: s.id, ...s.data() } : null;
        if (!now || now.role !== user.role || now.status !== user.status) {
          authPromise = null;
          handleAuth(fb.auth.currentUser).then(() => emit({ kind:'me', auth:true }));
          return { kind:'reloading' };
        }
        const i = data.users.findIndex(u => u.id === now.id);
        if (i > -1) data.users[i] = now; else data.users.push(now);
      });
      if (role === 'seeker') listen('saved', ref('saved', user.id), s => { data.saved = { [user.id]: s.exists() ? (s.data().ids || []) : [] }; });

      // Lamaran: pencari kerja → miliknya; perusahaan → yang masuk ke perusahaannya; admin → semua
      const apps = F.collection(db, 'applications');
      const appQuery = admin ? apps
        : role === 'company' && user.companyId ? F.query(apps, F.where('companyId', '==', user.companyId))
        : role === 'seeker' ? F.query(apps, F.where('seekerUid', '==', user.id)) : null;
      if (appQuery) listen('applications', appQuery, s => { data.applications = docs(s); });
    }
    return Promise.all(tasks);
  }

  /* Sesi: baca profil users/{uid}, lalu langganan data sesuai role */
  let authUid, authPromise, authGen = 0;
  function handleAuth(fbUser) {
    const id = fbUser ? fbUser.uid : null;
    if (authPromise && id === authUid) return authPromise;
    authUid = id;
    const gen = ++authGen;
    authPromise = (async () => {
      let user = null;
      if (fbUser) {
        try {
          const s = await fb.F.getDoc(ref('users', fbUser.uid));
          if (s.exists()) user = { id: s.id, ...s.data() };
        } catch (e) { fail(e); }
      }
      if (gen !== authGen) return;             // sudah ada pergantian sesi yang lebih baru
      data = emptyData(); meId = user ? user.id : null;
      if (user) data.users = [user];
      await subscribe(user && user.status !== 'blocked' ? user : null);
    })();
    return authPromise;
  }

  let slowStart = false;   // true bila database lambat: data yang datang belakangan tetap ditampilkan
  async function initFirebase() {
    await ensureFirebase();
    const started = new Promise(resolve => {
      let first = true;
      fb.U.onAuthStateChanged(fb.auth, async u => {
        const p = handleAuth(u);
        if (first) { first = false; await p; resolve(); }
        else { await p; emit({ kind:'me', auth: true }); }
      });
    });
    const timeout = new Promise(resolve => setTimeout(() => resolve('timeout'), 8000));
    if (await Promise.race([started, timeout]) === 'timeout') {
      slowStart = true;
      fail({ code: 'unavailable' });
      started.then(() => emit({ kind:'all', auth: true }));
    }
  }

  /* Data contoh → Firestore (dipakai setup.html & tombol di panel admin) */
  async function seedRemote() {
    await ensureFirebase();
    const s = seed(), { F, db } = fb;
    const keepCo = new Set(s.companies.map(c => c.id)), keepJob = new Set(s.jobs.map(j => String(j.id)));
    const ops = [];
    ops.push(b => b.set(ref('meta', 'master'), s.master));
    s.companies.forEach(c => ops.push(b => b.set(ref('companies', c.id), c, { merge: true }))); // ownerUid yang sudah ada tetap
    s.jobs.forEach(j => ops.push(b => b.set(ref('jobs', j.id), { ...j, approved: j.status === 'active', savedCount: 0 })));
    s.tips.forEach(t => ops.push(b => b.set(ref('tips', t.id), t)));

    // Hapus data lama: perusahaan & lowongan di luar data contoh, lamaran & simpanan yang merujuk ke lowongan lama
    const [cos, jobs, apps, saved] = await Promise.all(['companies', 'jobs', 'applications', 'saved'].map(n => F.getDocs(F.collection(db, n))));
    cos.docs.filter(d => !keepCo.has(d.id)).forEach(d => ops.push(b => b.delete(d.ref)));
    jobs.docs.filter(d => !keepJob.has(d.id)).forEach(d => ops.push(b => b.delete(d.ref)));
    apps.docs.filter(d => !keepJob.has(String(d.data().jobId))).forEach(d => ops.push(b => b.delete(d.ref)));
    saved.docs.forEach(d => {
      const ids = d.data().ids || [], left = ids.filter(id => keepJob.has(String(id)));
      if (left.length !== ids.length) ops.push(b => b.set(d.ref, { ids: left }));
    });

    for (let i = 0; i < ops.length; i += 400) {           // batas 500 operasi per batch
      const b = F.writeBatch(db);
      ops.slice(i, i + 400).forEach(op => op(b));
      await b.commit();
    }
  }

  /* =========================================================
     API PUBLIK — dipakai index.html, perusahaan.html, admin.html
     Baca: sinkron dari cache. Tulis: cache langsung diperbarui,
     lalu dikirim ke Firebase (bila aktif).
     ========================================================= */
  const ROLE_LABEL = { guest:'Pengunjung', seeker:'Pencari kerja', company:'Perusahaan', admin:'Admin' };
  const HOME = { seeker:'index.html', company:'perusahaan.html', admin:'admin.html' };
  const db = () => data || loadLocal();
  const now = () => new Date().toISOString();

  function currentUser() {
    const u = meId && db().users.find(x => x.id === meId);
    return u && u.status !== 'blocked' ? u : null;
  }

  const DB = {
    ROLE_LABEL, HOME, SETTINGS: SET,
    mode: USE_FIREBASE ? 'firebase' : 'local',
    projectId: CFG.projectId || '',
    ready: null,
    raw: db,
    onChange(fn) { changeFns.add(fn); return () => changeFns.delete(fn); },
    onError(fn) { errorFns.add(fn); return () => errorFns.delete(fn); },
    reload() { if (!USE_FIREBASE) { data = null; loadLocal(); } return data; },
    reset() { if (USE_FIREBASE) return seedRemote(); data = seed(); persistLocal(); },
    seedRemote,
    firebase: ensureFirebase,        // untuk setup.html

    /* ---------- Sesi & akun ---------- */
    me: currentUser,
    role() { const u = currentUser(); return u ? u.role : 'guest'; },
    demoRoles() { return USE_FIREBASE ? (SET.showDemoAccounts && SET.demoPassword ? ['seeker', 'company'] : []) : ['seeker', 'company', 'admin']; },
    findUserByEmail: email => db().users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase()) || null,

    async login(email, password) {
      email = String(email).trim().toLowerCase();
      if (!USE_FIREBASE) {
        const u = DB.findUserByEmail(email);
        if (!u) return { ok:false, error:'Email belum terdaftar. Daftar dulu, atau periksa kembali ejaannya.' };
        if (u.status === 'blocked') return { ok:false, error:'Akun ini dinonaktifkan oleh admin.' };
        setLocalSession(u.id); return { ok:true, user:u };
      }
      try {
        const cred = await fb.U.signInWithEmailAndPassword(fb.auth, email, password);
        await handleAuth(cred.user);
        const u = db().users.find(x => x.id === cred.user.uid);
        if (!u) { await DB.logout(); return { ok:false, error:'Akun ini belum punya profil KarirMaju. Hubungi admin.' }; }
        if (u.status === 'blocked') { await DB.logout(); return { ok:false, error:'Akun ini dinonaktifkan oleh admin.' }; }
        return { ok:true, user:u };
      } catch (e) { return { ok:false, error: errMsg(e) }; }
    },
    async demoLogin(role) {
      if (!DB.demoRoles().includes(role)) return { ok:false, error:'Akun demo tidak tersedia.' };
      if (!USE_FIREBASE) { setLocalSession(DEMO[role].localId); return { ok:true, user: currentUser() }; }
      return DB.login(DEMO[role].email, SET.demoPassword);
    },
    async logout() {
      if (!USE_FIREBASE) { setLocalSession(null); return; }
      await fb.U.signOut(fb.auth); await handleAuth(null);
    },
    /* Ganti kata sandi akun yang sedang masuk (wajib kata sandi lama) */
    async changePassword(oldPass, newPass) {
      if (!USE_FIREBASE) return { ok:false, error:'Fitur ini aktif setelah Firebase dihubungkan.' };
      const user = fb && fb.auth.currentUser;
      if (!user) return { ok:false, error:'Silakan masuk terlebih dahulu.' };
      if (String(newPass).length < 8) return { ok:false, field:'new', error:'Kata sandi baru minimal 8 karakter.' };
      if (newPass === oldPass) return { ok:false, field:'new', error:'Kata sandi baru harus berbeda dari yang lama.' };
      try {
        const cred = fb.U.EmailAuthProvider.credential(user.email, oldPass);
        await fb.U.reauthenticateWithCredential(user, cred);
      } catch (e) {
        const c = String(e && e.code || '');
        if (/invalid-credential|wrong-password/.test(c)) return { ok:false, field:'old', error:'Kata sandi lama salah.' };
        return { ok:false, error: errMsg(e) };
      }
      try { await fb.U.updatePassword(user, newPass); return { ok:true }; }
      catch (e) { return { ok:false, field: /weak-password/.test(e && e.code) ? 'new' : '', error: errMsg(e) }; }
    },
    async resetPassword(email) {
      if (!USE_FIREBASE) return { ok:false, error:'Fitur ini aktif setelah Firebase dihubungkan.' };
      try { await fb.U.sendPasswordResetEmail(fb.auth, String(email).trim()); return { ok:true }; }
      catch (e) { return { ok:false, error: errMsg(e) }; }
    },

    async registerSeeker({ name, email, jurusan, ipk, password }) {
      email = String(email).trim().toLowerCase();
      const profile = { role:'seeker', name, email, jurusan: jurusan || '', ipk: ipk ?? null, status:'active', createdAt: now() };
      if (!USE_FIREBASE) {
        if (DB.findUserByEmail(email)) return { ok:false, error:'Email ini sudah terdaftar. Silakan masuk.' };
        const u = { id: uid('u'), ...profile }; db().users.push(u); persistLocal(); setLocalSession(u.id); return { ok:true, user:u };
      }
      try {
        const cred = await fb.U.createUserWithEmailAndPassword(fb.auth, email, password);
        await fb.F.setDoc(ref('users', cred.user.uid), profile);
        authPromise = null; await handleAuth(cred.user);
        return { ok:true, user: currentUser() };
      } catch (e) { return { ok:false, error: errMsg(e) }; }
    },
    async registerCompany({ name, email, companyName, city, industry, password }) {
      email = String(email).trim().toLowerCase();
      const company = { name: companyName, city, industry: industry || '', website:'', about:'', verified:false, status:'pending', createdAt: now() };
      if (!USE_FIREBASE) {
        if (DB.findUserByEmail(email)) return { ok:false, error:'Email ini sudah terdaftar. Silakan masuk.' };
        const c = { id: uid('c'), ...company };
        const u = { id: uid('u'), role:'company', name, email, companyId: c.id, status:'active', createdAt: now() };
        db().companies.push(c); db().users.push(u); persistLocal(); setLocalSession(u.id); return { ok:true, user:u, company:c };
      }
      try {
        const cred = await fb.U.createUserWithEmailAndPassword(fb.auth, email, password);
        const cRef = fb.F.doc(fb.F.collection(fb.db, 'companies'));
        await fb.F.setDoc(cRef, { ...company, ownerUid: cred.user.uid });
        await fb.F.setDoc(ref('users', cred.user.uid), { role:'company', name, email, companyId: cRef.id, status:'active', createdAt: now() });
        authPromise = null; await handleAuth(cred.user);
        return { ok:true, user: currentUser() };
      } catch (e) { return { ok:false, error: errMsg(e) }; }
    },
    /* ---------- Kelola akun oleh admin ---------- */
    // Membuat akun tanpa mengganti sesi admin: Firebase dipanggil lewat instance app kedua.
    // Kata sandi hanya dikirim ke Firebase Authentication dan tidak pernah disimpan di database.
    async adminCreateUser({ role, name, email, password, jurusan, ipk, companyName, city, industry }) {
      if ((currentUser() || {}).role !== 'admin') return { ok:false, error:'Hanya admin yang dapat membuat akun.' };
      email = String(email).trim().toLowerCase();
      if (DB.findUserByEmail(email)) return { ok:false, field:'email', error:'Email ini sudah terdaftar.' };
      const base = { role, name, email, status:'active', createdAt: now() };
      if (role === 'seeker') Object.assign(base, { jurusan: jurusan || '', ipk: ipk ?? null });
      const company = role === 'company' ? { name: companyName, city: city || '', industry: industry || '', website:'', about:'', verified:true, status:'active', createdAt: now() } : null;
      if (!USE_FIREBASE) {
        let c = null; if (company) { c = { id: uid('c'), ...company }; db().companies.push(c); base.companyId = c.id; }
        const u = { id: uid('u'), ...base }; db().users.push(u); persistLocal(); return { ok:true, user:u };
      }
      try {
        const app2 = fb.A.getApps().find(a => a.name === 'km-admin') || fb.A.initializeApp(CFG, 'km-admin');
        const auth2 = fb.U.getAuth(app2);
        const cred = await fb.U.createUserWithEmailAndPassword(auth2, email, password);
        const newUid = cred.user.uid; await fb.U.signOut(auth2);
        if (company) {
          const cRef = fb.F.doc(fb.F.collection(fb.db, 'companies'));
          await fb.F.setDoc(cRef, { ...company, ownerUid: newUid }); base.companyId = cRef.id;
          db().companies.push({ id: cRef.id, ...company, ownerUid: newUid });
        }
        await fb.F.setDoc(ref('users', newUid), base);
        const u = { id: newUid, ...base }; if (!db().users.some(x => x.id === newUid)) db().users.push(u); emit();
        return { ok:true, user:u };
      } catch (e) { return { ok:false, field: /email/.test(e && e.code) ? 'email' : /password/.test(e && e.code) ? 'password' : '', error: errMsg(e) }; }
    },
    // Menghapus profil akun beserta lowongan tersimpan dan lamarannya. Akun login di Firebase
    // Authentication tidak bisa dihapus dari browser; tanpa profil, akun itu tidak bisa masuk lagi.
    adminDeleteUser(id) {
      const me = currentUser();
      if (!me || me.role !== 'admin' || me.id === id) return { ok:false, error:'Akun ini tidak dapat dihapus.' };
      const apps = DB.applications().filter(a => a.seekerUid === id);
      db().users = db().users.filter(u => u.id !== id);
      if (db().saved) delete db().saved[id];
      db().applications = DB.applications().filter(a => a.seekerUid !== id);
      persistLocal();
      if (USE_FIREBASE) {
        write(fb.F.deleteDoc(ref('users', id)));
        write(fb.F.deleteDoc(ref('saved', id)));
        apps.forEach(a => write(fb.F.deleteDoc(ref('applications', a.id))));
      }
      emit();
      return { ok:true, removedApplications: apps.length };
    },
    updateUser(id, patch) {
      const u = db().users.find(x => x.id === id); if (!u) return u;
      Object.assign(u, patch); persistLocal();
      if (USE_FIREBASE) write(fb.F.updateDoc(ref('users', id), patch));
      return u;
    },

    /* ---------- Perusahaan ---------- */
    company: id => db().companies.find(c => c.id === id) || null,
    updateCompany(id, patch) {
      const c = DB.company(id); if (!c) return c;
      Object.assign(c, patch); persistLocal();
      if (USE_FIREBASE) write(fb.F.updateDoc(ref('companies', id), patch));
      return c;
    },

    /* ---------- Lowongan ---------- */
    job: id => db().jobs.find(j => j.id === Number(id)) || null,
    isExpired: j => new Date(j.closesAt) < new Date(),
    publicJobs() {
      return db().jobs.filter(j => {
        const c = DB.company(j.companyId);
        return j.status === 'active' && !DB.isExpired(j) && c && c.status === 'active';
      }).map(j => ({ ...j, company: DB.company(j.companyId).name }));
    },
    jobsOf: companyId => db().jobs.filter(j => j.companyId === companyId),
    createJob(job) {
      const id = USE_FIREBASE ? Date.now() : Math.max(0, ...db().jobs.map(j => j.id)) + 1;
      const j = { featured:false, rejectReason:'', views:0, applyClicks:0, savedCount:0, ...job, id, approved:false,
        status:'pending', postedAt: now(), applyUrl: job.applyUrl || ('https://example.com/lamar/' + id) };
      db().jobs.push(j); persistLocal();
      if (USE_FIREBASE) write(fb.F.setDoc(ref('jobs', id), j));
      return j;
    },
    updateJob(id, patch) {
      const j = DB.job(id); if (!j) return j;
      Object.assign(j, patch); persistLocal();
      if (USE_FIREBASE) write(fb.F.updateDoc(ref('jobs', id), patch));
      return j;
    },
    removeJob(id) {
      const d = db(); id = Number(id);
      d.jobs = d.jobs.filter(j => j.id !== id);
      Object.values(d.saved).forEach(a => { const i = a.indexOf(id); if (i > -1) a.splice(i, 1); });
      persistLocal();
      if (USE_FIREBASE) write(fb.F.deleteDoc(ref('jobs', id)));
    },
    track(id, field) {
      const j = DB.job(id); if (!j) return;
      j[field] = (j[field] || 0) + 1; persistLocal();
      if (USE_FIREBASE) fb.F.updateDoc(ref('jobs', id), { [field]: fb.F.increment(1) }).catch(e => console.warn('track', e));
    },
    savedCount(id) {
      if (USE_FIREBASE) { const j = DB.job(id); return j ? (j.savedCount || 0) : 0; }
      return Object.values(db().saved).filter(a => a.includes(Number(id))).length;
    },

    /* ---------- Lamaran ----------
       Satu lamaran per pencari kerja per lowongan (id = jobId_uid).
       Status: sent → reviewed → interview → accepted / rejected; pelamar bisa withdrawn */
    APP_STATUS: { sent:'Terkirim', reviewed:'Ditinjau', interview:'Wawancara', accepted:'Diterima', rejected:'Tidak lolos', withdrawn:'Dibatalkan' },
    applications: () => db().applications || (db().applications = []),
    applicationsOf: companyId => DB.applications().filter(a => a.companyId === companyId),
    myApplications: uid => DB.applications().filter(a => a.seekerUid === uid),
    applicationFor: (jobId, uid) => DB.applications().find(a => a.id === Number(jobId) + '_' + uid) || null,
    async apply({ jobId, name, phone, jurusan, ipk, cvUrl, letter }) {
      const u = currentUser(), j = DB.job(jobId);
      if (!u || u.role !== 'seeker') return { ok:false, error:'Masuk sebagai pencari kerja untuk melamar.' };
      if (!j || j.status !== 'active' || DB.isExpired(j)) return { ok:false, error:'Lowongan ini sudah tidak menerima lamaran.' };
      const id = j.id + '_' + u.id;
      const prev = DB.applicationFor(j.id, u.id);
      if (prev && prev.status !== 'withdrawn') return { ok:false, error:'Kamu sudah melamar lowongan ini.' };
      const c = DB.company(j.companyId);
      const t = now();
      const app = { id, jobId: j.id, companyId: j.companyId, jobTitle: j.title, companyName: c ? c.name : '',
        seekerUid: u.id, name, email: u.email, phone, jurusan: jurusan || '', ipk: ipk ?? null,
        cvUrl: cvUrl || '', letter, status:'sent', note:'', createdAt: t, updatedAt: t };
      if (USE_FIREBASE) {
        const { id: _omit, ...doc } = app;
        // Lamaran yang pernah dibatalkan dikirim ulang lewat update (dokumennya sudah ada)
        try { await (prev ? fb.F.updateDoc(ref('applications', id), { ...doc }) : fb.F.setDoc(ref('applications', id), doc)); }
        catch (e) { return { ok:false, error: errMsg(e) }; }
      }
      const list = DB.applications(), i = list.findIndex(a => a.id === id);
      if (i > -1) list[i] = app; else list.push(app);
      persistLocal();
      return { ok:true, application: app };
    },
    updateApplication(id, patch) {
      const a = DB.applications().find(x => x.id === id); if (!a) return a;
      Object.assign(a, patch, { updatedAt: now() }); persistLocal();
      if (USE_FIREBASE) write(fb.F.updateDoc(ref('applications', id), { ...patch, updatedAt: a.updatedAt }));
      return a;
    },

    /* ---------- Lowongan tersimpan ---------- */
    getSaved: userId => (db().saved[userId] || []).slice(),
    setSaved(userId, ids) {
      const before = new Set(DB.getSaved(userId).map(Number));
      const after = [...new Set(ids.map(Number))];
      db().saved[userId] = after; persistLocal();
      if (!USE_FIREBASE) return;
      write(fb.F.setDoc(ref('saved', userId), { ids: after }));
      // Jaga penghitung "disimpan" di lowongan (dipakai dashboard perusahaan)
      const afterSet = new Set(after);
      after.filter(id => !before.has(id)).forEach(id => fb.F.updateDoc(ref('jobs', id), { savedCount: fb.F.increment(1) }).catch(() => {}));
      [...before].filter(id => !afterSet.has(id)).forEach(id => fb.F.updateDoc(ref('jobs', id), { savedCount: fb.F.increment(-1) }).catch(() => {}));
    },

    /* ---------- Data master & tips ---------- */
    master: () => db().master,
    setMaster(key, list) {
      db().master[key] = list; persistLocal();
      if (USE_FIREBASE) write(fb.F.setDoc(ref('meta', 'master'), { [key]: list }, { merge: true }));
    },
    tips: () => db().tips,
    saveTip(tip) {
      const list = db().tips;
      let t;
      if (tip.id && (t = list.find(x => x.id === tip.id))) Object.assign(t, tip);
      else { t = { ...tip, id: uid('t') }; list.push(t); }
      persistLocal();
      if (USE_FIREBASE) write(fb.F.setDoc(ref('tips', t.id), t, { merge: true }));
    },
    removeTip(id) {
      db().tips = db().tips.filter(t => t.id !== id); persistLocal();
      if (USE_FIREBASE) write(fb.F.deleteDoc(ref('tips', id)));
    },

    /* ---------- Statistik admin ---------- */
    stats() {
      const d = db();
      return {
        jobsActive: d.jobs.filter(j => j.status === 'active' && !DB.isExpired(j)).length,
        jobsPending: d.jobs.filter(j => j.status === 'pending').length,
        companies: d.companies.length,
        companiesPending: d.companies.filter(c => c.status === 'pending').length,
        seekers: d.users.filter(u => u.role === 'seeker').length,
        views: d.jobs.reduce((s, j) => s + (j.views || 0), 0),
        applyClicks: d.jobs.reduce((s, j) => s + (j.applyClicks || 0), 0),
        applications: (d.applications || []).filter(a => a.status !== 'withdrawn').length
      };
    }
  };

  /* Mulai: halaman menunggu DB.ready sebelum membaca data */
  if (USE_FIREBASE) DB.ready = initFirebase().catch(e => { fail(e); data = data || emptyData(); });
  else {
    loadLocal(); DB.ready = Promise.resolve();
    // Mode lokal: perubahan dari tab lain (mis. admin menyetujui lowongan) ikut tampil
    global.addEventListener('storage', e => {
      if (e.key !== KEY && e.key !== SESSION_KEY) return;
      data = null; loadLocal();
      emit({ kind: e.key === KEY ? 'all' : 'me', auth: e.key === SESSION_KEY });
    });
  }

  global.DB = DB;
})(window);
