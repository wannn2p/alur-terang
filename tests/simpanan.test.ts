import { describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { ALUR_KOSONG, KUNCI, KUNCI_CADANGAN, muat, simpan } from "../src/features/simpan/simpanan.ts";

function palsu() {
  const isi = new Map<string, string>();
  const gudang = () => ({
    getItem: (k: string) => isi.get(k) ?? null,
    setItem: (k: string, v: string) => void isi.set(k, v),
    removeItem: (k: string) => void isi.delete(k),
  });
  return { isi, gudang };
}

const diblokir = () => {
  throw new Error("SecurityError");
};

const alur: Alur = { versi: 1, judul: "Uji", langkah: [{ id: "l1", jenis: "mulai", teks: "Datang" }] };

describe("simpanan", () => {
  it("memuat kembali yang disimpan", () => {
    const { gudang } = palsu();
    expect(simpan(alur, gudang)).toBe(true);
    expect(muat(gudang)).toEqual({ alur, galat: null });
  });

  it("mulai kosong bila belum ada simpanan", () => {
    expect(muat(palsu().gudang)).toEqual({ alur: ALUR_KOSONG, galat: null });
  });

  it("menghapus simpanan saat alur dikosongkan", () => {
    const { isi, gudang } = palsu();
    simpan(alur, gudang);
    simpan(ALUR_KOSONG, gudang);
    expect(isi.has(KUNCI)).toBe(false);
  });

  it.each(["bukan json", '{"versi":2}'])("mencadangkan data rusak: %s", (mentah) => {
    const { isi, gudang } = palsu();
    isi.set(KUNCI, mentah);
    expect(muat(gudang)).toEqual({ alur: ALUR_KOSONG, galat: "rusak" });
    expect(isi.get(KUNCI_CADANGAN)).toBe(mentah);
    expect(isi.get(KUNCI)).toBe(mentah);
  });

  it("tidak melempar saat penyimpanan diblokir", () => {
    expect(muat(diblokir)).toEqual({ alur: ALUR_KOSONG, galat: "gagal-baca" });
    expect(simpan(alur, diblokir)).toBe(false);
  });
});
