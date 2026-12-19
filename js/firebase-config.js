/* =========================================================
   KarirMaju — Konfigurasi Firebase
   ---------------------------------------------------------
   1. Buka https://console.firebase.google.com → project kamu
   2. Project settings (ikon ⚙) → General → Your apps → Web app
   3. Salin isi objek firebaseConfig ke bawah ini.

   Selama apiKey masih kosong, website berjalan dalam MODE LOKAL
   (data contoh di browser, tanpa server). Begitu diisi, website
   otomatis memakai Firebase Authentication + Cloud Firestore.

   Nilai ini memang dibuat untuk dipasang di website dan aman
   dibagikan; keamanan data dijaga oleh firestore.rules.
   ========================================================= */
window.KM_FIREBASE = {
  apiKey: "AIzaSyDLkkQRWzDKYTlOydmTNdNSJ0z3wV1Q3us",
  authDomain: "karirmaju.firebaseapp.com",
  projectId: "karirmaju",
  storageBucket: "karirmaju.firebasestorage.app",
  messagingSenderId: "505360716198",
  appId: "1:505360716198:web:d738f95a1bc9ca60a5ff67"
};

window.KM_SETTINGS = {
  // Email admin pertama. Harus sama dengan email di firestore.rules (fungsi bootstrapAdmin).
  adminEmail: "admin@karirmaju.id",

  // Tombol "akun demo" di form Masuk dimatikan (tampilan siap publish).
  // Akun pengguna dibuat lewat setup.html (lokal) dari js/akun.local.js.
  showDemoAccounts: false,
  demoPassword: ""
};
