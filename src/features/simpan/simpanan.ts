import { SkemaAlur, type Alur } from "../../domain/alur.ts";

export const KUNCI = "alurterang:alur";
export const KUNCI_CADANGAN = "alurterang:alur-rusak";
export const ALUR_KOSONG: Alur = { versi: 1, judul: "Alur baru", langkah: [] };

export type GalatSimpan = "rusak" | "gagal-baca" | "gagal-simpan";
type Gudang = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

const gudangBrowser: Gudang = () => window.localStorage;

export function muat(gudang: Gudang = gudangBrowser): { alur: Alur; galat: GalatSimpan | null } {
  let mentah: string | null;
  try {
    mentah = gudang().getItem(KUNCI);
  } catch {
    return { alur: ALUR_KOSONG, galat: "gagal-baca" };
  }
  if (mentah === null) return { alur: ALUR_KOSONG, galat: null };

  try {
    return { alur: SkemaAlur.parse(JSON.parse(mentah)), galat: null };
  } catch {
    try {
      gudang().setItem(KUNCI_CADANGAN, mentah);
    } catch {
      return { alur: ALUR_KOSONG, galat: "gagal-baca" };
    }
    return { alur: ALUR_KOSONG, galat: "rusak" };
  }
}

export function simpan(alur: Alur, gudang: Gudang = gudangBrowser): boolean {
  try {
    if (alur.langkah.length === 0) gudang().removeItem(KUNCI);
    else gudang().setItem(KUNCI, JSON.stringify(alur));
    return true;
  } catch {
    return false;
  }
}
