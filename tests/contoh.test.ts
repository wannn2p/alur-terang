import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";
import { nomorkan } from "../src/domain/nomorkan.ts";
import { periksa } from "../src/domain/periksa.ts";

const contoh = [
  {
    nama: "pendaftaran pasien",
    berkas: "pendaftaran-pasien.json",
    acuan: [
      "1. Pasien datang.",
      "2. Ambil nomor antrean.",
      "3. Pasien baru? Jika ya, lanjut ke langkah 4. Jika tidak, lanjut ke langkah 5.",
      "4. Isi formulir pasien baru. Lanjut ke langkah 6.",
      "5. Tunjukkan kartu berobat. Lanjut ke langkah 6.",
      "6. Pendaftaran selesai. Akhir alur.",
    ],
  },
  {
    nama: "penerimaan siswa baru",
    berkas: "penerimaan-siswa.json",
    acuan: [
      "1. Calon siswa datang ke sekolah.",
      "2. Isi formulir pendaftaran.",
      "3. Berkas sudah lengkap? Jika ya, lanjut ke langkah 4. Jika tidak, lanjut ke langkah 5.",
      "4. Ikuti tes seleksi. Lanjut ke langkah 6.",
      "5. Lengkapi berkas yang kurang. Lanjut ke langkah 3.",
      "6. Lulus seleksi? Jika ya, lanjut ke langkah 7. Jika tidak, lanjut ke langkah 8.",
      "7. Lakukan daftar ulang. Lanjut ke langkah 9.",
      "8. Seleksi tidak berhasil. Akhir alur.",
      "9. Calon siswa resmi diterima. Akhir alur.",
    ],
  },
];

describe.each(contoh)("contoh $nama", ({ berkas, acuan }) => {
  const mentah: unknown = JSON.parse(readFileSync(new URL(`../src/contoh/${berkas}`, import.meta.url), "utf8"));

  it("lolos skema", () => {
    expect(SkemaAlur.safeParse(mentah).success).toBe(true);
  });

  it("berlabel contoh fiktif di judulnya", () => {
    expect(SkemaAlur.parse(mentah).judul).toContain("contoh fiktif");
  });

  it("lolos pemeriksa tanpa temuan apa pun", () => {
    expect(periksa(SkemaAlur.parse(mentah))).toEqual([]);
  });

  it("menghasilkan teks acuan dan semua langkahnya terhubung", () => {
    const hasil = nomorkan(SkemaAlur.parse(mentah));
    expect(hasil.every((x) => x.terhubung)).toBe(true);
    expect(hasil.map((x) => `${x.nomor}. ${x.kalimat}`)).toEqual(acuan);
  });
});
