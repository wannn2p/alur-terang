import { describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { hapusLangkah, idBaru } from "../src/domain/sunting.ts";
import { DRAF_KOSONG, drafDari, simpanDraf } from "../src/features/editor/draf.ts";

const dasar: Alur = {
  versi: 1,
  judul: "Uji",
  langkah: [
    { id: "l1", jenis: "mulai", teks: "Datang", lanjut: "l2" },
    { id: "l2", jenis: "langkah", teks: "Antre", lanjut: "l3" },
    { id: "l3", jenis: "selesai", teks: "Beres" },
  ],
};

function tanpaL3(): Alur {
  const r = hapusLangkah(dasar, "l3");
  if (!r.ok) throw new Error(r.alasan);
  return r.alur;
}

describe("idBaru", () => {
  it("tidak memakai ulang id yang masih dirujuk", () => {
    expect(idBaru(tanpaL3())).toBe("l4");
  });
});

describe("simpanDraf", () => {
  it("menambah langkah beserta tujuannya", () => {
    const r = simpanDraf(dasar, null, { ...DRAF_KOSONG, teks: "Bayar", lanjut: "l3" });
    expect(r).toMatchObject({ ok: true, id: "l4" });
    if (r.ok) expect(r.alur.langkah[3]).toMatchObject({ teks: "Bayar", lanjut: "l3" });
  });

  it("tujuan putus tidak memblokir perubahan teks", () => {
    const alur = tanpaL3();
    const r = simpanDraf(alur, "l2", { ...drafDari(alur.langkah[1]), teks: "Antre lagi" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.alur.langkah[1]).toMatchObject({ teks: "Antre lagi", lanjut: "l3" });
  });

  it("ganti jenis ke pertanyaan membuang lanjut dan memasang cabang", () => {
    const r = simpanDraf(dasar, "l2", { ...drafDari(dasar.langkah[1]), jenis: "pertanyaan", ya: "l3", tidak: "l1" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.alur.langkah[1]).toEqual({ id: "l2", jenis: "pertanyaan", teks: "Antre", ya: "l3", tidak: "l1" });
  });

  it("memilih opsi kosong menghapus tujuan", () => {
    const r = simpanDraf(dasar, "l2", { ...drafDari(dasar.langkah[1]), lanjut: "" });
    if (!r.ok) throw new Error(r.alasan);
    expect(r.alur.langkah[1]).not.toHaveProperty("lanjut");
  });

  it("menolak teks kosong", () => {
    expect(simpanDraf(dasar, null, { ...DRAF_KOSONG, teks: "  " })).toEqual({ ok: false, alasan: "teks-tidak-valid" });
  });

  it("menolak tujuan yang tidak ada tanpa mengubah alur asal", () => {
    const sebelum = structuredClone(dasar);
    const r = simpanDraf(dasar, "l2", { ...drafDari(dasar.langkah[1]), teks: "X", lanjut: "l99" });
    expect(r).toEqual({ ok: false, alasan: "tujuan-tidak-ada" });
    expect(dasar).toEqual(sebelum);
  });
});
