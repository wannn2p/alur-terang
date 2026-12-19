import { SkemaAlur } from "../src/domain/alur.ts";
import { nomorkan } from "../src/domain/nomorkan.ts";

const alur = SkemaAlur.parse({
  versi: 1,
  judul: "Pendaftaran",
  langkah: [
    { id: "datang", jenis: "mulai", teks: "Pasien datang", lanjut: "antre" },
    { id: "antre", jenis: "langkah", teks: "Ambil nomor antrean", lanjut: "baru" },
    { id: "baru", jenis: "pertanyaan", teks: "Pasien baru?", ya: "form", tidak: "kartu" },
    { id: "form", jenis: "langkah", teks: "Isi formulir pasien baru", lanjut: "selesai" },
    { id: "kartu", jenis: "langkah", teks: "Tunjukkan kartu berobat", lanjut: "selesai" },
    { id: "selesai", jenis: "selesai", teks: "Pendaftaran selesai" },
    { id: "lepas", jenis: "langkah", teks: "Langkah lepas", lanjut: "selesai" },
  ],
});

const acuan = [
  "1. Pasien datang.",
  "2. Ambil nomor antrean.",
  "3. Pasien baru? Jika ya, lanjut ke langkah 4. Jika tidak, lanjut ke langkah 5.",
  "4. Isi formulir pasien baru. Lanjut ke langkah 6.",
  "5. Tunjukkan kartu berobat. Lanjut ke langkah 6.",
  "6. Pendaftaran selesai. Akhir alur.",
];

const hasil = nomorkan(alur);
const terhubung = hasil.filter((x) => x.terhubung).map((x) => `${x.nomor}. ${x.kalimat}`);
const terpisah = hasil.filter((x) => !x.terhubung).map((x) => `${x.nomor}. ${x.kalimat}`);

console.log(JSON.stringify(terhubung) === JSON.stringify(acuan));
console.log(terpisah);
