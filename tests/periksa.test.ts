import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";
import { periksa } from "../src/domain/periksa.ts";

const cek = (langkah: unknown[]) => periksa(SkemaAlur.parse({ versi: 1, judul: "Uji", langkah }));
const kode = (langkah: unknown[]) => cek(langkah).map((t) => t.kode);
// Hanya temuan berkode tertentu: satu kesalahan bisa memicu aturan lain sebagai akibat.
const hanya = (langkah: unknown[], k: string) => cek(langkah).filter((t) => t.kode === k);

const mulai = { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "s" };
const selesai = { id: "s", jenis: "selesai", teks: "Selesai" };

describe("periksa: alur sehat", () => {
  it("tidak melaporkan apa pun untuk alur sederhana", () => {
    expect(cek([mulai, selesai])).toEqual([]);
  });

  it("tidak menganggap loop retry yang punya jalan keluar sebagai masalah", () => {
    expect(kode([{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: "Lengkap?", ya: "s", tidak: "l" }, { id: "l", jenis: "langkah", teks: "Lengkapi", lanjut: "q" }, selesai])).toEqual([]);
  });

  it("contoh pendaftaran pasien lolos tanpa temuan apa pun", () => {
    const mentah: unknown = JSON.parse(readFileSync(new URL("../src/contoh/pendaftaran-pasien.json", import.meta.url), "utf8"));
    expect(periksa(SkemaAlur.parse(mentah))).toEqual([]);
  });
});

describe("periksa: galat (E01-E07)", () => {
  it("E01: tanpa Mulai", () => {
    expect(kode([selesai])).toEqual(["E01"]);
  });

  it("E02: lebih dari satu Mulai", () => {
    expect(kode([mulai, { ...mulai, id: "m2", teks: "Mulai lagi" }, selesai])).toEqual(["E02"]);
  });

  it("E03: tanpa Selesai", () => {
    expect(kode([{ ...mulai, lanjut: "m" }])).toContain("E03");
  });

  it("E04: langkah tanpa langkah berikutnya", () => {
    expect(hanya([{ ...mulai, lanjut: undefined }, selesai], "E04")).toEqual([expect.objectContaining({ langkahId: "m", pesan: "Langkah “Mulai” belum punya langkah berikutnya." })]);
  });

  it("E05: pertanyaan dengan cabang tidak lengkap", () => {
    const alur = [{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: "Q?", tidak: "s" }, selesai];
    expect(hanya(alur, "E05").map((t) => t.langkahId)).toEqual(["q"]);
  });

  it("E06: menyebut cabang mana yang rusak, tidak dobel identik", () => {
    const alur = [{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: "Q?", ya: "x", tidak: "y" }, selesai];
    expect(hanya(alur, "E06").map((t) => t.pesan)).toEqual(["Cabang Ya pada “Q?” mengarah ke langkah yang sudah dihapus.", "Cabang Tidak pada “Q?” mengarah ke langkah yang sudah dihapus."]);
  });

  it("E06: langkah biasa yang mengarah ke id yang sudah dihapus", () => {
    expect(hanya([{ ...mulai, lanjut: "hantu" }, selesai], "E06").map((t) => t.pesan)).toEqual(["Langkah “Mulai” mengarah ke langkah yang sudah dihapus."]);
  });

  it("E07: mengarah ke dirinya sendiri", () => {
    expect(hanya([{ ...mulai, lanjut: "m" }, selesai], "E07").map((t) => t.langkahId)).toEqual(["m"]);
  });
});

describe("periksa: peringatan (W01-W04)", () => {
  it("W01: langkah yang tidak terjangkau dari Mulai", () => {
    const alur = [mulai, selesai, { id: "x", jenis: "langkah", teks: "Langkah lepas", lanjut: "s" }];
    expect(hanya(alur, "W01").map((t) => t.langkahId)).toEqual(["x"]);
  });

  it("W01 tidak muncul bila tidak ada Mulai (E01 sudah cukup)", () => {
    expect(hanya([selesai], "W01")).toEqual([]);
  });

  it("W02: dua langkah berputar tanpa jalan ke Selesai", () => {
    const alur = [{ ...mulai, lanjut: "a" }, { id: "a", jenis: "langkah", teks: "Langkah A", lanjut: "b" }, { id: "b", jenis: "langkah", teks: "Langkah B", lanjut: "a" }, selesai];
    expect(hanya(alur, "W02").map((t) => t.langkahId)).toEqual(["a", "b"]);
  });

  it("W02 tidak muncul untuk loop ke diri sendiri (itu E07)", () => {
    expect(hanya([{ ...mulai, lanjut: "m" }, selesai], "W02")).toEqual([]);
  });

  const pertanyaan = (ya: string, tidak: string) => [{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: "Siap?", ya, tidak }, selesai];

  it("W03: Ya dan Tidak menuju tujuan yang sama", () => {
    expect(cek(pertanyaan("s", "s")).map((t) => [t.kode, t.tingkat])).toEqual([["W03", "peringatan"]]);
  });

  it("W03 tidak muncul bila cabang berbeda", () => {
    expect(kode(pertanyaan("s", "m"))).not.toContain("W03");
  });

  const dengan = (teksA: string, teksB: string) => [{ ...mulai, teks: teksA, lanjut: "b" }, { id: "b", jenis: "langkah", teks: teksB, lanjut: "s" }, selesai];

  it("W04: menandai kedua langkah yang berteks sama", () => {
    const t = cek(dengan("Periksa berkas", "Periksa berkas"));
    expect(t.map((x) => [x.kode, x.langkahId])).toEqual([
      ["W04", "m"],
      ["W04", "b"],
    ]);
  });

  it("W04: huruf besar dan kecil dianggap sama", () => {
    expect(kode(dengan("Periksa berkas", "periksa BERKAS"))).toEqual(["W04", "W04"]);
  });

  it("W04 tidak muncul bila teks berbeda", () => {
    expect(kode(dengan("Periksa berkas", "Serahkan berkas"))).toEqual([]);
  });
});

describe("periksa: info (I01-I02)", () => {
  it("I01: teks 81 karakter ditandai, 80 karakter tidak", () => {
    expect(kode([{ ...mulai, teks: "a".repeat(81) }, selesai])).toEqual(["I01"]);
    expect(kode([{ ...mulai, teks: "a".repeat(80) }, selesai])).toEqual([]);
  });

  const tanya = (teksQ: string) => [{ ...mulai, lanjut: "q" }, { id: "q", jenis: "pertanyaan", teks: teksQ, ya: "s", tidak: "m" }, selesai];

  it("I02: pertanyaan tanpa tanda tanya ditandai", () => {
    expect(cek(tanya("Siap")).map((t) => [t.kode, t.tingkat])).toEqual([["I02", "info"]]);
  });

  it("I02 tidak muncul bila berakhir tanda tanya", () => {
    expect(kode(tanya("Siap?"))).toEqual([]);
  });
});
