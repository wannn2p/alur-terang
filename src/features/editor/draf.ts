import type { Alur, Langkah } from "../../domain/alur.ts";
import { arahBerlaku, tambahLangkah, tautkan, tujuanDi, ubahLangkah, type Alasan, type Jenis } from "../../domain/sunting.ts";

// Isi formulir. "" berarti dropdown belum dipilih (nilai <select> selalu string).
export type Draf = { jenis: Jenis; teks: string; lanjut: string; ya: string; tidak: string };

export const DRAF_KOSONG: Draf = { jenis: "langkah", teks: "", lanjut: "", ya: "", tidak: "" };

export function drafDari(l: Langkah): Draf {
  return {
    jenis: l.jenis,
    teks: l.teks,
    lanjut: tujuanDi(l, "lanjut") ?? "",
    ya: tujuanDi(l, "ya") ?? "",
    tidak: tujuanDi(l, "tidak") ?? "",
  };
}

export type HasilSimpan = { ok: true; alur: Alur; id: string } | { ok: false; alasan: Alasan };

// idLama null = tambah. Semua berhasil atau tidak sama sekali: alur asal tidak diubah.
export function simpanDraf(alur: Alur, idLama: string | null, draf: Draf): HasilSimpan {
  const awal = idLama === null ? tambahLangkah(alur, draf.jenis, draf.teks) : ubahLangkah(alur, idLama, { jenis: draf.jenis, teks: draf.teks });
  if (!awal.ok) return awal;

  const id = idLama ?? awal.alur.langkah.at(-1)!.id;
  const langkah = awal.alur.langkah.find((l) => l.id === id)!;
  let hasil = awal.alur;

  for (const arah of arahBerlaku(langkah)) {
    const tujuan = draf[arah] || undefined;
    // Yang tidak berubah dilewati, supaya tujuan putus (langkah sudah dihapus) tidak memblokir simpan.
    if (tujuan === tujuanDi(langkah, arah)) continue;
    const r = tautkan(hasil, id, arah, tujuan);
    if (!r.ok) return r;
    hasil = r.alur;
  }
  return { ok: true, alur: hasil, id };
}
