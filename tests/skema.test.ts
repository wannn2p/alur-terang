import { describe, expect, it } from "vitest";
import { SkemaAlur } from "../src/domain/alur.ts";

const mulai = { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "s" };
const selesai = { id: "s", jenis: "selesai", teks: "Selesai" };
const alur = (ubah: Record<string, unknown> = {}) => ({
  versi: 1,
  judul: "Uji",
  langkah: [mulai, selesai],
  ...ubah,
});
const diterima = (data: unknown) => SkemaAlur.safeParse(data).success;

const langkahDenganTeks = (t: string) => alur({ langkah: [{ ...mulai, teks: t }, selesai] });
const langkahDenganId = (i: string) => alur({ langkah: [{ ...mulai, id: i, lanjut: undefined }, selesai] });
const banyakLangkah = (n: number) =>
  alur({
    langkah: Array.from({ length: n }, (_, i) => ({ id: `l${i}`, jenis: "langkah", teks: `Langkah ${i}` })),
  });

describe("SkemaAlur: bentuk dasar", () => {
  it("menerima alur sah", () => {
    expect(diterima(alur())).toBe(true);
  });

  it("menolak versi selain 1", () => {
    expect(diterima(alur({ versi: 2 }))).toBe(false);
  });

  it("menolak kunci yang tidak dikenal", () => {
    expect(diterima(alur({ rahasia: "x" }))).toBe(false);
    expect(diterima(alur({ langkah: [{ ...mulai, warna: "merah" }, selesai] }))).toBe(false);
  });

  it("menolak jenis langkah yang tidak dikenal", () => {
    expect(diterima(alur({ langkah: [{ id: "x", jenis: "loop", teks: "X" }] }))).toBe(false);
  });
});

describe("SkemaAlur: batas panjang", () => {
  it.each([
    ["judul 100 karakter", alur({ judul: "a".repeat(100) }), true],
    ["judul 101 karakter", alur({ judul: "a".repeat(101) }), false],
    ["judul kosong", alur({ judul: "" }), false],
    ["deskripsi 300 karakter", alur({ deskripsi: "a".repeat(300) }), true],
    ["deskripsi 301 karakter", alur({ deskripsi: "a".repeat(301) }), false],
    ["teks langkah 120 karakter", langkahDenganTeks("a".repeat(120)), true],
    ["teks langkah 121 karakter", langkahDenganTeks("a".repeat(121)), false],
    ["teks langkah kosong", langkahDenganTeks(""), false],
    ["teks langkah hanya spasi", langkahDenganTeks("    "), false],
    ["judul hanya spasi", alur({ judul: "   " }), false],
    ["id 50 karakter", langkahDenganId("a".repeat(50)), true],
    ["id 51 karakter", langkahDenganId("a".repeat(51)), false],
    ["id kosong", langkahDenganId(""), false],
    ["60 langkah", banyakLangkah(60), true],
    ["61 langkah", banyakLangkah(61), false],
    ["0 langkah", alur({ langkah: [] }), false],
  ])("%s", (_nama, data, diharapkan) => {
    expect(diterima(data)).toBe(diharapkan);
  });
});

describe("SkemaAlur: id unik", () => {
  it("menolak id langkah yang kembar", () => {
    const hasil = SkemaAlur.safeParse(alur({ langkah: [mulai, { ...selesai, id: "m" }] }));
    expect(hasil.success).toBe(false);
    if (!hasil.success) expect(hasil.error.issues[0]?.path).toEqual(["langkah"]);
  });
});

describe("SkemaAlur: kolom tujuan per jenis", () => {
  it("selesai tidak boleh punya lanjut, ya, atau tidak", () => {
    for (const kolom of ["lanjut", "ya", "tidak"]) {
      expect(diterima(alur({ langkah: [mulai, { ...selesai, [kolom]: "m" }] }))).toBe(false);
    }
  });

  it("pertanyaan tidak boleh punya lanjut", () => {
    const q = { id: "q", jenis: "pertanyaan", teks: "Q?", ya: "s", tidak: "s", lanjut: "s" };
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: "q" }, q, selesai] }))).toBe(false);
  });

  it("mulai dan langkah tidak boleh punya ya atau tidak", () => {
    expect(diterima(alur({ langkah: [{ ...mulai, ya: "s" }, selesai] }))).toBe(false);
    const biasa = { id: "b", jenis: "langkah", teks: "B", lanjut: "s", tidak: "s" };
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: "b" }, biasa, selesai] }))).toBe(false);
  });

  it("menolak tujuan berupa string kosong", () => {
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: "" }, selesai] }))).toBe(false);
  });
});

describe("SkemaAlur: batas dengan periksa()", () => {
  it("tidak mewajibkan Mulai atau Selesai (itu tugas periksa)", () => {
    expect(diterima(alur({ langkah: [selesai] }))).toBe(true);
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: undefined }] }))).toBe(true);
  });

  it("membolehkan tujuan hilang atau menunjuk id yang tidak ada (itu tugas periksa)", () => {
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: "hantu" }, selesai] }))).toBe(true);
    const q = { id: "q", jenis: "pertanyaan", teks: "Q?", ya: "s" };
    expect(diterima(alur({ langkah: [{ ...mulai, lanjut: "q" }, q, selesai] }))).toBe(true);
  });
});
