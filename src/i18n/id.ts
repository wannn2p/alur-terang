import type { Temuan } from "../domain/periksa.ts";
import type { Alasan, Arah, Jenis } from "../domain/sunting.ts";

export const teksFormulir = {
  jenis: "Jenis langkah",
  teks: "Teks langkah",
  belumDipilih: "Belum dipilih",
  dihapus: "(langkah sudah dihapus)",
  simpan: "Simpan",
  batal: "Batal",
  namaJenis: {
    mulai: "Mulai",
    langkah: "Langkah",
    pertanyaan: "Pertanyaan ya/tidak",
    selesai: "Selesai",
  } satisfies Record<Jenis, string>,
  namaArah: {
    lanjut: "Langkah berikutnya",
    ya: "Jika ya",
    tidak: "Jika tidak",
  } satisfies Record<Arah, string>,
  galat: {
    "teks-tidak-valid": "Teks wajib diisi, maksimal 120 karakter.",
    "terlalu-banyak": "Alur sudah berisi 60 langkah.",
    "tujuan-tidak-ada": "Tujuan yang dipilih sudah tidak ada.",
    "arah-tidak-berlaku": "Tujuan tidak cocok dengan jenis langkah.",
    "tidak-ada": "Langkah ini sudah tidak ada.",
  } satisfies Record<Alasan, string>,
};

export const teksEditor = {
  judulAplikasi: "AlurTerang",
  lompatDiagram: "Lompat ke diagram",
  daftar: "Daftar langkah",
  kosong: "Belum ada langkah. Tambah langkah pertama.",
  tambah: "Tambah langkah",
  tambahJudul: "Tambah langkah",
  ubah: "Ubah",
  ubahJudul: (nomor: number) => `Ubah langkah ${nomor}`,
  labelUbah: (nomor: number, teks: string) => `Ubah langkah ${nomor}: ${teks}`,
  belumTerhubung: "Belum terhubung dari Mulai",
  ditambahkan: "Langkah ditambahkan",
  diperbarui: "Langkah diperbarui",
  hapus: "Hapus",
  labelHapus: (nomor: number, teks: string) => `Hapus langkah ${nomor}: ${teks}`,
  hapusJudul: (nomor: number, teks: string) => `Hapus langkah ${nomor}: ${teks}?`,
  takDirujuk: "Tidak ada langkah lain yang menuju ke sini.",
  dirujuk: (daftar: string) => `Masih dituju oleh: ${daftar}. Tujuan tersebut akan menjadi putus.`,
  rujukan: (nomor: number, arah: string) => `langkah ${nomor} (${arah})`,
  yaHapus: "Ya, hapus",
  dihapus: "Langkah dihapus",
};

export const teksDiagram = {
  simpul: (nomor: number, jenis: string, teks: string, tujuan: string) =>
    `Langkah ${nomor}, ${jenis.toLowerCase()}: ${/[.?!]$/.test(teks) ? teks : `${teks}.`} ${tujuan}`,
  lanjutKe: (nomor: number) => `Lanjut ke langkah ${nomor}.`,
  belumLanjut: "Belum ada langkah berikutnya.",
  cabangPertanyaan: (ya: string, tidak: string) => `Jika ya, ${ya}. Jika tidak, ${tidak}.`,
  tujuanCabang: (nomor: number | undefined) => (nomor === undefined ? "belum ada tujuan" : `lanjut ke langkah ${nomor}`),
  akhirAlur: "Akhir alur.",
  garis: (dari: number, ke: number, label?: string) => `Dari langkah ${dari} ke langkah ${ke}${label ? `, jika ${label.toLowerCase()}` : ""}`,
  ya: "Ya",
  tidak: "Tidak",
  deskripsiSimpul: "Simpul alur layanan.",
  deskripsiGaris: "Penghubung antar simpul.",
  kendali: "Kendali diagram",
  perbesar: "Perbesar",
  perkecil: "Perkecil",
  paskan: "Paskan ke layar",
  jenisSingkat: { mulai: "Mulai", langkah: "Langkah", pertanyaan: "Pertanyaan", selesai: "Selesai" },
};

export const teksSimpan = {
  rusak: "Data tersimpan tidak bisa dibaca, jadi alur dimulai dari kosong.",
  "gagal-baca": "Penyimpanan browser tidak bisa diakses. Perubahan mungkin tidak tersimpan.",
  "gagal-simpan": "Perubahan terakhir gagal disimpan. Data bisa hilang saat halaman dimuat ulang.",
};

export const teksKepala = {
  judul: "Judul alur",
  judulKosong: "Judul wajib diisi. Judul sebelumnya tetap tersimpan.",
  mulaiBaru: "Mulai baru",
  konfirmasi: "Mulai alur baru?",
  peringatan: "Semua langkah dan judul akan dihapus. Tindakan ini tidak bisa dibatalkan.",
  yaMulai: "Ya, mulai baru",
  batal: "Batal",
  dimulai: "Alur baru dimulai",
};

export const teksVersi = {
  judul: "Versi teks",
  kosong: "Belum ada langkah untuk ditampilkan.",
};

export const teksPemeriksa = {
  judul: "Pemeriksaan alur",
  kosong: "Tidak ada masalah ditemukan.",
  ringkasan: (jumlah: number) => `${jumlah} temuan ditemukan.`,
  langkah: (nomor: number) => `Langkah ${nomor}`,
  tingkat: {
    galat: "Galat",
    peringatan: "Peringatan",
    info: "Info",
  } satisfies Record<Temuan["tingkat"], string>,
};
