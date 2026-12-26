import { SkemaLangkah, type Alur, type Langkah } from "./alur.ts";

export type Jenis = Langkah["jenis"];
export type Arah = "lanjut" | "ya" | "tidak";
export type Alasan = "tidak-ada" | "terlalu-banyak" | "teks-tidak-valid" | "arah-tidak-berlaku" | "tujuan-tidak-ada";
export type Hasil = { ok: true; alur: Alur } | { ok: false; alasan: Alasan };

const BATAS_LANGKAH = 60; // sama dengan batas di SkemaAlur

// Arah tujuan yang boleh dimiliki sebuah langkah, menurut jenisnya.
export function arahBerlaku(l: Langkah): Arah[] {
  return l.jenis === "pertanyaan" ? ["ya", "tidak"] : l.jenis === "selesai" ? [] : ["lanjut"];
}

export function tujuanDi(l: Langkah, arah: Arah): string | undefined {
  if (arah === "lanjut") return "lanjut" in l ? l.lanjut : undefined;
  if (arah === "ya") return "ya" in l ? l.ya : undefined;
  return "tidak" in l ? l.tidak : undefined;
}

// Id baru yang pasti belum dipakai: l1, l2, ... (dibuat otomatis, tidak ditampilkan ke pengguna).
// Id yang masih dirujuk juga dianggap terpakai, supaya tujuan putus tidak tersambung diam-diam ke langkah baru.
export function idBaru(alur: Alur): string {
  const dipakai = new Set(alur.langkah.flatMap((l) => [l.id, ...arahBerlaku(l).map((a) => tujuanDi(l, a))]));
  let n = alur.langkah.length + 1;
  while (dipakai.has(`l${n}`)) n++;
  return `l${n}`;
}

// Langkah baru belum punya tujuan; tujuan dipilih lewat tautkan().
export function tambahLangkah(alur: Alur, jenis: Jenis, teks: string): Hasil {
  if (alur.langkah.length >= BATAS_LANGKAH) return { ok: false, alasan: "terlalu-banyak" };
  const baru = SkemaLangkah.safeParse({ id: idBaru(alur), jenis, teks });
  if (!baru.success) return { ok: false, alasan: "teks-tidak-valid" };
  return { ok: true, alur: { ...alur, langkah: [...alur.langkah, baru.data] } };
}

// Mengganti jenis membuang tujuan yang tidak berlaku lagi untuk jenis baru.
// Mulai dan Langkah sama-sama memakai "lanjut", jadi tujuannya ikut terbawa.
function bentukUlang(lama: Langkah, jenis: Jenis, teks: string): Record<string, unknown> {
  const dasar = { id: lama.id, jenis, teks };
  if (jenis === "mulai" || jenis === "langkah") {
    return "lanjut" in lama && lama.lanjut ? { ...dasar, lanjut: lama.lanjut } : dasar;
  }
  if (jenis === "pertanyaan" && "ya" in lama) {
    return { ...dasar, ...(lama.ya ? { ya: lama.ya } : {}), ...(lama.tidak ? { tidak: lama.tidak } : {}) };
  }
  return dasar;
}

export function ubahLangkah(alur: Alur, id: string, perubahan: { jenis?: Jenis; teks?: string }): Hasil {
  const lama = alur.langkah.find((l) => l.id === id);
  if (!lama) return { ok: false, alasan: "tidak-ada" };
  const baru = SkemaLangkah.safeParse(bentukUlang(lama, perubahan.jenis ?? lama.jenis, perubahan.teks ?? lama.teks));
  if (!baru.success) return { ok: false, alasan: "teks-tidak-valid" };
  return { ok: true, alur: { ...alur, langkah: alur.langkah.map((l) => (l.id === id ? baru.data : l)) } };
}

// tujuan undefined = mengosongkan tujuan. Tujuan harus langkah yang ada (F-02).
export function tautkan(alur: Alur, id: string, arah: Arah, tujuan: string | undefined): Hasil {
  const lama = alur.langkah.find((l) => l.id === id);
  if (!lama) return { ok: false, alasan: "tidak-ada" };
  if (!arahBerlaku(lama).includes(arah)) return { ok: false, alasan: "arah-tidak-berlaku" };
  if (tujuan !== undefined && !alur.langkah.some((l) => l.id === tujuan)) {
    return { ok: false, alasan: "tujuan-tidak-ada" };
  }
  const salinan: Record<string, unknown> = { ...lama };
  if (tujuan === undefined) delete salinan[arah];
  else salinan[arah] = tujuan;
  const baru = SkemaLangkah.safeParse(salinan);
  if (!baru.success) return { ok: false, alasan: "arah-tidak-berlaku" };
  return { ok: true, alur: { ...alur, langkah: alur.langkah.map((l) => (l.id === id ? baru.data : l)) } };
}

// Langkah lain yang menunjuk ke id ini; dipakai untuk pesan konfirmasi sebelum menghapus.
export function perujuk(alur: Alur, id: string): { langkahId: string; arah: Arah }[] {
  const hasil: { langkahId: string; arah: Arah }[] = [];
  for (const l of alur.langkah) {
    if (l.id === id) continue;
    for (const arah of arahBerlaku(l)) {
      if (tujuanDi(l, arah) === id) hasil.push({ langkahId: l.id, arah });
    }
  }
  return hasil;
}

// Rujukan ke langkah yang dihapus sengaja dibiarkan: periksa() menandainya sebagai E06.
export function hapusLangkah(alur: Alur, id: string): Hasil {
  if (!alur.langkah.some((l) => l.id === id)) return { ok: false, alasan: "tidak-ada" };
  return { ok: true, alur: { ...alur, langkah: alur.langkah.filter((l) => l.id !== id) } };
}
