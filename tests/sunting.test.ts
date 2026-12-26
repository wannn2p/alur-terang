import { describe, expect, it } from "vitest";
import { SkemaAlur, type Alur } from "../src/domain/alur.ts";
import { periksa } from "../src/domain/periksa.ts";
import { hapusLangkah, idBaru, perujuk, tambahLangkah, tautkan, ubahLangkah } from "../src/domain/sunting.ts";

const buat = (langkah: unknown[]): Alur => SkemaAlur.parse({ versi: 1, judul: "Uji", langkah });

const pasien = () =>
  buat([
    { id: "m", jenis: "mulai", teks: "Pasien datang", lanjut: "q" },
    { id: "q", jenis: "pertanyaan", teks: "Pasien baru?", ya: "f", tidak: "s" },
    { id: "f", jenis: "langkah", teks: "Isi formulir", lanjut: "s" },
    { id: "s", jenis: "selesai", teks: "Selesai" },
  ]);

// Hasil yang diharapkan berhasil: gagal di sini berarti tesnya salah, bukan kodenya.
const berhasil = (hasil: ReturnType<typeof tambahLangkah>): Alur => {
  if (!hasil.ok) throw new Error(`Seharusnya berhasil, tetapi gagal: ${hasil.alasan}`);
  return hasil.alur;
};
const langkah = (alur: Alur, id: string) => alur.langkah.find((l) => l.id === id);

describe("idBaru", () => {
  it("menghasilkan id yang belum dipakai", () => {
    const alur = buat([
      { id: "l3", jenis: "mulai", teks: "A" },
      { id: "x", jenis: "selesai", teks: "B" },
    ]);
    expect(idBaru(alur)).toBe("l4");
  });
});

describe("tambahLangkah", () => {
  it("menambah di akhir dengan id baru, teks dipangkas, dan belum punya tujuan", () => {
    const alur = berhasil(tambahLangkah(pasien(), "langkah", "  Bayar biaya  "));
    expect(alur.langkah).toHaveLength(5);
    expect(alur.langkah[4]).toEqual({ id: "l5", jenis: "langkah", teks: "Bayar biaya" });
  });

  it("hasilnya tetap lolos skema", () => {
    expect(SkemaAlur.safeParse(berhasil(tambahLangkah(pasien(), "pertanyaan", "Lengkap?"))).success).toBe(true);
  });

  it("menolak teks kosong, hanya spasi, atau lebih dari 120 karakter", () => {
    for (const teks of ["", "   ", "a".repeat(121)]) {
      expect(tambahLangkah(pasien(), "langkah", teks)).toEqual({ ok: false, alasan: "teks-tidak-valid" });
    }
  });

  it("menerima langkah ke-60 dan menolak langkah ke-61", () => {
    const penuh = (n: number) => buat(Array.from({ length: n }, (_, i) => ({ id: `a${i}`, jenis: "langkah", teks: `Langkah ${i}` })));
    expect(tambahLangkah(penuh(59), "langkah", "Ke-60").ok).toBe(true);
    expect(tambahLangkah(penuh(60), "langkah", "Ke-61")).toEqual({ ok: false, alasan: "terlalu-banyak" });
  });

  it("tidak mengubah alur asli", () => {
    const asli = pasien();
    const salinan = structuredClone(asli);
    tambahLangkah(asli, "langkah", "Baru");
    expect(asli).toEqual(salinan);
  });
});

describe("ubahLangkah", () => {
  it("mengubah teks dan memangkas spasi", () => {
    const alur = berhasil(ubahLangkah(pasien(), "f", { teks: "  Isi formulir baru " }));
    expect(langkah(alur, "f")?.teks).toBe("Isi formulir baru");
  });

  it("Mulai dan Langkah saling mengganti tanpa kehilangan tujuan", () => {
    const alur = berhasil(ubahLangkah(pasien(), "f", { jenis: "mulai" }));
    expect(langkah(alur, "f")).toEqual({ id: "f", jenis: "mulai", teks: "Isi formulir", lanjut: "s" });
  });

  it("Langkah menjadi Pertanyaan: tujuan lanjut dibuang", () => {
    const alur = berhasil(ubahLangkah(pasien(), "f", { jenis: "pertanyaan" }));
    expect(langkah(alur, "f")).toEqual({ id: "f", jenis: "pertanyaan", teks: "Isi formulir" });
  });

  it("Pertanyaan menjadi Langkah: cabang ya dan tidak dibuang", () => {
    const alur = berhasil(ubahLangkah(pasien(), "q", { jenis: "langkah" }));
    expect(langkah(alur, "q")).toEqual({ id: "q", jenis: "langkah", teks: "Pasien baru?" });
  });

  it("Pertanyaan tetap Pertanyaan: cabang dipertahankan saat teks diubah", () => {
    const alur = berhasil(ubahLangkah(pasien(), "q", { teks: "Sudah terdaftar?" }));
    expect(langkah(alur, "q")).toMatchObject({ ya: "f", tidak: "s", teks: "Sudah terdaftar?" });
  });

  it("menjadi Selesai membuang semua tujuan", () => {
    const alur = berhasil(ubahLangkah(pasien(), "q", { jenis: "selesai" }));
    expect(langkah(alur, "q")).toEqual({ id: "q", jenis: "selesai", teks: "Pasien baru?" });
  });

  it("menolak id yang tidak ada dan teks yang tidak valid, tanpa mengubah alur", () => {
    const asli = pasien();
    const salinan = structuredClone(asli);
    expect(ubahLangkah(asli, "hantu", { teks: "X" })).toEqual({ ok: false, alasan: "tidak-ada" });
    expect(ubahLangkah(asli, "f", { teks: "   " })).toEqual({ ok: false, alasan: "teks-tidak-valid" });
    expect(asli).toEqual(salinan);
  });
});

describe("tautkan", () => {
  it("mengisi dan mengosongkan tujuan lanjut", () => {
    const awal = berhasil(tambahLangkah(pasien(), "langkah", "Bayar"));
    const terhubung = berhasil(tautkan(awal, "l5", "lanjut", "s"));
    expect(langkah(terhubung, "l5")).toMatchObject({ lanjut: "s" });
    const kosong = berhasil(tautkan(terhubung, "l5", "lanjut", undefined));
    expect(langkah(kosong, "l5")).toEqual({ id: "l5", jenis: "langkah", teks: "Bayar" });
  });

  it("mengubah cabang ya dan tidak pada pertanyaan", () => {
    const alur = berhasil(tautkan(berhasil(tautkan(pasien(), "q", "ya", "s")), "q", "tidak", "f"));
    expect(langkah(alur, "q")).toMatchObject({ ya: "s", tidak: "f" });
  });

  it("menolak arah yang tidak berlaku untuk jenis langkahnya", () => {
    expect(tautkan(pasien(), "f", "ya", "s")).toEqual({ ok: false, alasan: "arah-tidak-berlaku" });
    expect(tautkan(pasien(), "q", "lanjut", "s")).toEqual({ ok: false, alasan: "arah-tidak-berlaku" });
    expect(tautkan(pasien(), "s", "lanjut", "m")).toEqual({ ok: false, alasan: "arah-tidak-berlaku" });
  });

  it("menolak tujuan yang tidak ada dan id yang tidak ada", () => {
    expect(tautkan(pasien(), "f", "lanjut", "hantu")).toEqual({ ok: false, alasan: "tujuan-tidak-ada" });
    expect(tautkan(pasien(), "hantu", "lanjut", "s")).toEqual({ ok: false, alasan: "tidak-ada" });
  });

  it("membolehkan tujuan ke diri sendiri; periksa() yang menandainya (E07)", () => {
    const alur = berhasil(tautkan(pasien(), "f", "lanjut", "f"));
    expect(periksa(alur).map((t) => t.kode)).toContain("E07");
  });
});

describe("perujuk", () => {
  it("menyebut langkah yang menunjuk ke id itu beserta arahnya", () => {
    expect(perujuk(pasien(), "s")).toEqual([
      { langkahId: "q", arah: "tidak" },
      { langkahId: "f", arah: "lanjut" },
    ]);
  });

  it("kosong bila tidak ada yang menunjuk, dan mengabaikan rujukan ke diri sendiri", () => {
    expect(perujuk(pasien(), "m")).toEqual([]);
    const berputar = berhasil(tautkan(pasien(), "f", "lanjut", "f"));
    expect(perujuk(berputar, "f")).toEqual([{ langkahId: "q", arah: "ya" }]);
  });
});

describe("hapusLangkah", () => {
  it("menghapus langkah dan membiarkan rujukan; periksa() menandainya sebagai E06", () => {
    const alur = berhasil(hapusLangkah(pasien(), "f"));
    expect(alur.langkah.map((l) => l.id)).toEqual(["m", "q", "s"]);
    const e06 = periksa(alur).filter((t) => t.kode === "E06");
    expect(e06.map((t) => t.pesan)).toEqual(["Cabang Ya pada “Pasien baru?” mengarah ke langkah yang sudah dihapus."]);
  });

  it("menolak id yang tidak ada", () => {
    expect(hapusLangkah(pasien(), "hantu")).toEqual({ ok: false, alasan: "tidak-ada" });
  });

  it("menghapus langkah terakhir menghasilkan alur kosong yang masih bisa diperiksa", () => {
    const alur = berhasil(hapusLangkah(buat([{ id: "m", jenis: "mulai", teks: "Mulai" }]), "m"));
    expect(alur.langkah).toEqual([]);
    expect(periksa(alur).map((t) => t.kode)).toEqual(["E01", "E03"]);
  });
});

describe("rangkaian operasi", () => {
  it("membangun alur dari nol dan hasilnya lolos skema serta pemeriksa tanpa galat", () => {
    let alur: Alur = { versi: 1, judul: "Baru", langkah: [] };
    alur = berhasil(tambahLangkah(alur, "mulai", "Mulai")); // l1
    alur = berhasil(tambahLangkah(alur, "langkah", "Kerjakan")); // l2
    alur = berhasil(tambahLangkah(alur, "selesai", "Selesai")); // l3
    alur = berhasil(tautkan(alur, "l1", "lanjut", "l2"));
    alur = berhasil(tautkan(alur, "l2", "lanjut", "l3"));
    expect(SkemaAlur.safeParse(alur).success).toBe(true);
    expect(periksa(alur)).toEqual([]);
  });
});
