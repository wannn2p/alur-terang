import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";
import { nomorkan } from "../src/domain/nomorkan.ts";

const mentah: unknown = JSON.parse(readFileSync(new URL("../src/contoh/pendaftaran-pasien.json", import.meta.url), "utf8"));

describe("contoh pendaftaran pasien", () => {
  it("lolos skema", () => {
    expect(SkemaAlur.safeParse(mentah).success).toBe(true);
  });

  it("berlabel contoh fiktif di judulnya", () => {
    expect(SkemaAlur.parse(mentah).judul).toContain("contoh fiktif");
  });

  it("menghasilkan teks acuan dan semua langkahnya terhubung", () => {
    const hasil = nomorkan(SkemaAlur.parse(mentah));
    expect(hasil.every((x) => x.terhubung)).toBe(true);
    expect(hasil.map((x) => `${x.nomor}. ${x.kalimat}`)).toEqual([
      "1. Pasien datang.",
      "2. Ambil nomor antrean.",
      "3. Pasien baru? Jika ya, lanjut ke langkah 4. Jika tidak, lanjut ke langkah 5.",
      "4. Isi formulir pasien baru. Lanjut ke langkah 6.",
      "5. Tunjukkan kartu berobat. Lanjut ke langkah 6.",
      "6. Pendaftaran selesai. Akhir alur.",
    ]);
  });
});
