import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";
import { nomorkan } from "../src/domain/nomorkan.ts";

const buat = (langkah: unknown[]) => SkemaAlur.parse({ versi: 1, judul: "Uji", langkah });
const teks = (langkah: unknown[]) => nomorkan(buat(langkah)).map((x) => `${x.nomor}. ${x.kalimat}`);

describe("nomorkan", () => {
  const pasien = [
    { id: "datang", jenis: "mulai", teks: "Pasien datang", lanjut: "antre" },
    { id: "antre", jenis: "langkah", teks: "Ambil nomor antrean", lanjut: "baru" },
    { id: "baru", jenis: "pertanyaan", teks: "Pasien baru?", ya: "form", tidak: "kartu" },
    { id: "form", jenis: "langkah", teks: "Isi formulir pasien baru", lanjut: "selesai" },
    { id: "kartu", jenis: "langkah", teks: "Tunjukkan kartu berobat", lanjut: "selesai" },
    { id: "selesai", jenis: "selesai", teks: "Pendaftaran selesai" },
  ];

  it("menghasilkan teks acuan untuk contoh pendaftaran pasien", () => {
    expect(teks(pasien)).toEqual([
      "1. Pasien datang.",
      "2. Ambil nomor antrean.",
      "3. Pasien baru? Jika ya, lanjut ke langkah 4. Jika tidak, lanjut ke langkah 5.",
      "4. Isi formulir pasien baru. Lanjut ke langkah 6.",
      "5. Tunjukkan kartu berobat. Lanjut ke langkah 6.",
      "6. Pendaftaran selesai. Akhir alur.",
    ]);
  });

  it("menomori langkah tak terjangkau belakangan dan menandainya terpisah", () => {
    const hasil = nomorkan(buat([...pasien, { id: "lepas", jenis: "langkah", teks: "Langkah lepas", lanjut: "selesai" }]));
    expect(hasil.map((x) => x.terhubung)).toEqual([true, true, true, true, true, true, false]);
    expect(hasil[6]?.kalimat).toBe("Langkah lepas. Lanjut ke langkah 6.");
  });

  it("menyebut tujuan saat alur kembali ke langkah yang sudah bernomor (loop)", () => {
    expect(
      teks([
        { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "q" },
        { id: "q", jenis: "pertanyaan", teks: "Berkas lengkap?", ya: "s", tidak: "l" },
        { id: "l", jenis: "langkah", teks: "Lengkapi berkas", lanjut: "q" },
        { id: "s", jenis: "selesai", teks: "Selesai" },
      ]),
    ).toEqual(["1. Mulai.", "2. Berkas lengkap? Jika ya, lanjut ke langkah 3. Jika tidak, lanjut ke langkah 4.", "3. Selesai. Akhir alur.", "4. Lengkapi berkas. Lanjut ke langkah 2."]);
  });

  it("mengakui langkah tanpa tujuan atau dengan tujuan yang sudah dihapus", () => {
    expect(
      teks([
        { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "a" },
        { id: "a", jenis: "langkah", teks: "Buntu" },
      ]),
    ).toEqual(["1. Mulai.", "2. Buntu. Belum ada langkah berikutnya."]);

    expect(teks([{ id: "m", jenis: "mulai", teks: "Mulai", lanjut: "hantu" }])).toEqual(["1. Mulai. Belum ada langkah berikutnya."]);
  });

  it("menulis 'belum ada tujuan' untuk cabang pertanyaan yang rusak", () => {
    expect(
      teks([
        { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "q" },
        { id: "q", jenis: "pertanyaan", teks: "Siap?", ya: "hantu" },
      ])[1],
    ).toBe("2. Siap? Jika ya, belum ada tujuan. Jika tidak, belum ada tujuan.");
  });

  it("tidak menambah titik bila teks sudah berakhir tanda baca", () => {
    expect(teks([{ id: "m", jenis: "mulai", teks: "Sudah selesai!", lanjut: "hantu" }])[0]).toBe("1. Sudah selesai! Belum ada langkah berikutnya.");
  });

  it("menomori semua langkah sebagai terpisah bila tidak ada Mulai", () => {
    const hasil = nomorkan(
      buat([
        { id: "a", jenis: "langkah", teks: "A", lanjut: "b" },
        { id: "b", jenis: "selesai", teks: "B" },
      ]),
    );
    expect(hasil.map((x) => [x.nomor, x.terhubung])).toEqual([
      [1, false],
      [2, false],
    ]);
  });
});
