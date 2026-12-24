import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";
import { periksa } from "../src/domain/periksa.ts";

const cek = (langkah: unknown[]) => periksa(SkemaAlur.parse({ versi: 1, judul: "Uji", langkah }));
const kode = (langkah: unknown[]) => cek(langkah).map((t) => t.kode);

const mulai = { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "s" };
const selesai = { id: "s", jenis: "selesai", teks: "Selesai" };

describe("periksa", () => {
  it("tidak melaporkan apa pun untuk alur sehat", () => {
    expect(cek([mulai, selesai])).toEqual([]);
  });

  it("tidak menganggap loop retry sebagai masalah", () => {
    expect(
      kode([
        { ...mulai, lanjut: "q" },
        { id: "q", jenis: "pertanyaan", teks: "Lengkap?", ya: "s", tidak: "l" },
        { id: "l", jenis: "langkah", teks: "Lengkapi", lanjut: "q" },
        selesai,
      ]),
    ).toEqual([]);
  });

  it("E01: tanpa Mulai", () => {
    expect(kode([selesai])).toEqual(["E01"]);
  });

  it("E02: lebih dari satu Mulai", () => {
    expect(kode([mulai, { ...mulai, id: "m2" }, selesai])).toEqual(["E02"]);
  });

  it("E03: tanpa Selesai", () => {
    expect(kode([{ ...mulai, lanjut: "m" }])).toContain("E03");
  });

  it("E04: langkah tanpa langkah berikutnya", () => {
    const t = cek([{ ...mulai, lanjut: undefined }, selesai]);
    expect(t).toEqual([
      expect.objectContaining({ kode: "E04", langkahId: "m", pesan: "Langkah “Mulai” belum punya langkah berikutnya." }),
    ]);
  });

  it("E05: pertanyaan dengan cabang tidak lengkap", () => {
    expect(
      kode([{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: "Q?", tidak: "s" }, selesai]),
    ).toEqual(["E05"]);
  });

  it("E06: menyebut cabang mana yang rusak, tidak dobel identik", () => {
    const t = cek([
      { ...mulai, lanjut: "q" },
      { id: "q", jenis: "pertanyaan", teks: "Q?", ya: "x", tidak: "y" },
      selesai,
    ]);
    expect(t.map((x) => x.pesan)).toEqual([
      "Cabang Ya pada “Q?” mengarah ke langkah yang sudah dihapus.",
      "Cabang Tidak pada “Q?” mengarah ke langkah yang sudah dihapus.",
    ]);
  });

  it("E06: langkah biasa yang mengarah ke id yang sudah dihapus", () => {
    expect(cek([{ ...mulai, lanjut: "hantu" }, selesai]).map((x) => x.pesan)).toEqual([
      "Langkah “Mulai” mengarah ke langkah yang sudah dihapus.",
    ]);
  });

  it("E07: mengarah ke dirinya sendiri", () => {
    expect(cek([{ ...mulai, lanjut: "m" }, selesai]).map((x) => [x.kode, x.langkahId])).toEqual([
      ["E07", "m"],
    ]);
  });
});
