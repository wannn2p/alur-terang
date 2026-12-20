import type { Alur } from "./alur.ts";

export type Temuan = {
  kode: string;
  tingkat: "galat" | "peringatan" | "info";
  pesan: string;
  langkahId?: string;
};

export function periksa(alur: Alur): Temuan[] {
  const hasil: Temuan[] = [];
  const semuaId = new Set(alur.langkah.map((l) => l.id));
  const jumlahMulai = alur.langkah.filter((l) => l.jenis === "mulai").length;
  const jumlahSelesai = alur.langkah.filter((l) => l.jenis === "selesai").length;

  if (jumlahMulai === 0) {
    hasil.push({ kode: "E01", tingkat: "galat", pesan: "Alur belum punya langkah Mulai." });
  }
  if (jumlahMulai > 1) {
    hasil.push({ kode: "E02", tingkat: "galat", pesan: "Alur hanya boleh punya satu langkah Mulai." });
  }
  if (jumlahSelesai === 0) {
    hasil.push({ kode: "E03", tingkat: "galat", pesan: "Alur belum punya langkah Selesai." });
  }

  for (const l of alur.langkah) {
    if ((l.jenis === "mulai" || l.jenis === "langkah") && !l.lanjut) {
      hasil.push({ kode: "E04", tingkat: "galat", langkahId: l.id,
        pesan: `Langkah “${l.teks}” belum punya langkah berikutnya.` });
    }
    if (l.jenis === "pertanyaan" && (!l.ya || !l.tidak)) {
      hasil.push({ kode: "E05", tingkat: "galat", langkahId: l.id,
        pesan: `Pertanyaan “${l.teks}” belum punya cabang Ya dan Tidak yang lengkap.` });
    }

    const tujuan: { arah: string; id: string | undefined }[] =
      l.jenis === "mulai" || l.jenis === "langkah" ? [{ arah: "", id: l.lanjut }]
      : l.jenis === "pertanyaan"
        ? [{ arah: "Cabang Ya", id: l.ya }, { arah: "Cabang Tidak", id: l.tidak }]
      : [];

    for (const { arah, id } of tujuan) {
      if (!id) continue; // kosong sudah dilaporkan E04/E05
      const subjek = arah ? `${arah} pada “${l.teks}”` : `Langkah “${l.teks}”`;
      if (!semuaId.has(id)) {
        hasil.push({ kode: "E06", tingkat: "galat", langkahId: l.id,
          pesan: `${subjek} mengarah ke langkah yang sudah dihapus.` });
      } else if (id === l.id) {
        hasil.push({ kode: "E07", tingkat: "galat", langkahId: l.id,
          pesan: `${subjek} mengarah ke dirinya sendiri.` });
      }
    }
  }

  return hasil;
}
