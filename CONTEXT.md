# CONTEXT untuk agent

## Proyek

AlurTerang (nama kerja): aplikasi web statis yang mengubah alur layanan
menjadi diagram yang bisa dijelajahi dengan keyboard dan pembaca layar,
plus versi teks otomatis dan pemeriksa alur. Demonstrasi portofolio,
bukan produk. Stack: React, TypeScript (strict), Vite, Tailwind,
@xyflow/react, Zod. Tanpa server, tanpa database, biaya nol.

## Pembagian peran (WAJIB DIPATUHI)

Pemilik menulis SENDIRI, agent TIDAK boleh menulis atau menyarankan
solusi penuh untuk:

- tipe dan skema Zod di src/domain/
- fungsi periksa() dan nomorkan()
- alur data dari formulir ke state ke diagram

Untuk bagian itu, agent hanya boleh menjelaskan konsep, memberi
petunjuk, dan me-review kode yang sudah ditulis pemilik.

Agent boleh mengerjakan: setup, konfigurasi, boilerplate komponen,
perbaikan lint, menjalankan tes dan axe, draft README.

Agent tidak bisa menggantikan uji manual dengan NVDA atau Narrator.

## Aturan teknis

- Logika inti berupa fungsi murni di src/domain/, tanpa import React.
- Semua teks pengguna diperlakukan sebagai teks biasa, tidak pernah HTML.
- Semua string antarmuka di src/i18n/id.ts (Bahasa Indonesia).
- Jangan tambah dependensi tanpa menyebut alasan dan lisensinya.
- Jangan ubah semantik HTML atau ARIA bawaan React Flow tanpa alasan.
- Tidak ada kunci rahasia, data nyata, atau konten kampus/instansi.
- Contoh data fiktif dan berlabel "contoh fiktif".
- Jangan commit atau push langsung ke main. Selalu buat branch dengan awalan feat/, fix/,atau docs/, dan satu branch untuk satu topik.

## Aksesibilitas

Target minimum WCAG 2.1 AA. Jangan klaim "ramah disabilitas netra";
klaim dibatasi pada apa yang benar-benar diuji.
