# CONTEXT untuk agent

## Proyek

AlurTerang (nama kerja): aplikasi web statis yang mengubah alur layanan
menjadi diagram yang bisa dijelajahi dengan keyboard dan pembaca layar,
plus versi teks otomatis dan pemeriksa alur. Demonstrasi portofolio,
bukan produk. Stack: React, TypeScript (strict), Vite, Tailwind,
@xyflow/react, Zod. Tanpa server, tanpa database, biaya nol.

## Pembagian peran (WAJIB DIPATUHI)

Sejak 26 Des 2026 pembagian kerja berubah karena waktu pemilik terbatas.

Logika inti ditulis di chat Claude, bukan oleh agent:

- tipe dan skema Zod di src/domain/
- fungsi periksa() dan nomorkan()
- fungsi murni pengubah alur di src/domain/ (tambah, ubah, hapus langkah)
- alur data dari formulir ke state ke diagram

Agent TIDAK membuat atau mengubah logika itu atas inisiatif sendiri. Agent hanya
boleh menempel kode yang diberikan pemilik dari chat Claude, persis apa adanya,
lalu menjalankan tes dan menampilkan keluarannya.

Agent boleh mengerjakan: setup, konfigurasi, boilerplate komponen, perbaikan
lint tanpa mengubah perilaku, menjalankan tes, build, dan axe, draft README.

Tanya dulu sebelum:

- menambah, menghapus, atau memperbarui dependensi (sebut alasan dan lisensinya)
- mengubah berkas di .github/ atau CONTEXT.md
- mengubah tes yang sudah ada

Aturan kerja agent:

- Hanya ubah file yang disebut dalam perintah. Jika perlu mengubah file lain,
  berhenti dan tanyakan dulu.
- Jangan "memperbaiki", memformat ulang, atau menyederhanakan kode yang
  diminta ditempel.
- Jangan menghapus, melewati (skip), atau melemahkan tes agar lulus.
- Selalu tampilkan keluaran asli perintah (tes, git diff --stat). Jangan diringkas.
- Jangan commit, kecuali diminta.

Setelah agent mengubah sesuatu, pemilik membaca diff dan menjelaskan hasilnya
dengan kata sendiri. Agent tidak bisa menggantikan uji manual dengan NVDA atau
Narrator.

## Git dan CI

- Jangan commit atau push langsung ke main. Satu branch untuk satu topik,
  berawalan feat/, fix/, atau docs/.
- Perubahan masuk ke main lewat Pull Request, dan check "verify"
  (.github/workflows/ci.yml: tes dan build) harus lulus.

## Aturan teknis

- Logika inti berupa fungsi murni di src/domain/, tanpa import React.
- Semua teks pengguna diperlakukan sebagai teks biasa, tidak pernah HTML.
- Semua string antarmuka di src/i18n/id.ts (Bahasa Indonesia).
- Jangan ubah semantik HTML atau ARIA bawaan React Flow tanpa alasan.
- Tidak ada kunci rahasia, data nyata, atau konten kampus/instansi.
- Contoh data fiktif dan berlabel "contoh fiktif".

## Aksesibilitas

Target minimum WCAG 2.1 AA. Jangan klaim "ramah disabilitas netra";
klaim dibatasi pada apa yang benar-benar diuji.
